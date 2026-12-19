-- ============================================================================
--  라온성은교회 교적부 · Supabase 스키마 (PostgreSQL + RLS)
--  ---------------------------------------------------------------------------
--  사용법
--    1. https://supabase.com 에서 새 프로젝트(무료)를 만듭니다.
--    2. 왼쪽 메뉴 > SQL Editor 에 이 파일 전체를 붙여넣고 [Run] 합니다.
--       (여러 번 실행해도 안전하도록 작성했습니다.)
--    3. Project Settings > API 에서 Project URL 과 anon public key 를 복사해
--       config.js 에 넣습니다.
--    4. 교역자(관리자) 계정으로 회원가입한 뒤, 맨 아래 [첫 관리자 지정] 주석을
--       풀어 이메일을 바꿔 실행하면 그 계정이 교역자가 됩니다.
--
--  보안 원칙
--    · 일반 성도(authenticated, role='member')
--        - 자기 교적(members.user_id = auth.uid())은 전체를 읽고/쓰기 가능
--        - 다른 성도 정보는 member_directory 뷰를 통해서만, '전체 공개'로
--          허용된 항목만 볼 수 있음 (비공개 항목은 NULL 로 가려짐)
--        - 승인 전(is_approved = false) 교적은 다른 사람에게 보이지 않음
--        - 심방 기록(visitations) · 주일 출석(attendance)은 접근 불가
--        - is_approved, user_id 는 스스로 바꿀 수 없음 (트리거가 되돌림)
--    · 교역자(profiles.role = 'admin')
--        - 모든 테이블을 읽고/쓰기 가능 (비공개 항목 포함)
--        - 다른 교인의 profiles.role 을 'admin' ↔ 'member' 로 바꿀 수 있음
--          (단, 본인 권한과 마지막 남은 관리자의 권한은 해제 불가 — profiles_guard)
--        - 교회 설정(church_settings: 교회 이름·부제·초대 문구·부서·직분 목록) 관리
--    · 비로그인(anon) : 모든 테이블/뷰 접근 불가
--    · 공지사항(notices)
--        - 로그인한 교인(authenticated)은 모두 읽기 가능
--        - 작성·수정·삭제는 교역자(관리자)만 가능
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 0) 공통 확장
-- ----------------------------------------------------------------------------
create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1) profiles : 로그인 계정의 이름과 권한 (member | admin)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  email        text,
  display_name text,
  role         text not null default 'member' check (role in ('member', 'admin')),
  created_at   timestamptz not null default now()
);

-- 현재 로그인 사용자가 교역자(관리자)인지 확인하는 함수 (RLS 정책에서 사용)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- 회원가입(auth.users insert) 시 profiles 자동 생성
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), split_part(coalesce(new.email, ''), '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 본인은 이름(display_name)만 바꿀 수 있고, 권한(role)은 관리자만 바꿀 수 있음
--   · 관리자라도 자기 자신의 권한 해제 · 마지막 남은 관리자 해제는 불가 (앱 ‘설정’ 탭 + DB 이중 가드)
--   · SQL Editor 처럼 로그인 사용자가 없는 컨텍스트[auth.uid() is null]에서는 그대로 허용
create or replace function public.profiles_guard()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return new;
  end if;

  if not public.is_admin() then
    new.role  := old.role;
    new.email := old.email;
    new.id    := old.id;
    return new;
  end if;

  -- 관리자라도 마지막 남은 교역자(관리자)의 권한은 해제할 수 없음
  if old.role = 'admin' and new.role is distinct from 'admin' then
    if not exists (select 1 from public.profiles where role = 'admin' and id <> old.id) then
      raise exception '마지막 교역자(관리자)의 권한은 해제할 수 없어요.' using errcode = 'check_violation';
    end if;
  end if;

  -- 관리자라도 본인 계정의 권한은 바꿀 수 없음
  if new.role is distinct from old.role and old.id = auth.uid() then
    raise exception '본인 계정의 권한은 바꿀 수 없어요.' using errcode = 'check_violation';
  end if;

  new.email := old.email;
  new.id    := old.id;
  return new;
end;
$$;

drop trigger if exists profiles_guard on public.profiles;
create trigger profiles_guard
  before update on public.profiles
  for each row execute function public.profiles_guard();

alter table public.profiles enable row level security;

drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_insert_self" on public.profiles;
create policy "profiles_insert_self" on public.profiles
  for insert to authenticated
  with check (id = auth.uid());

drop policy if exists "profiles_update" on public.profiles;
create policy "profiles_update" on public.profiles
  for update to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

revoke all on public.profiles from anon;

-- ----------------------------------------------------------------------------
-- 2) members : 교적 (성도 한 사람 = 한 행)
--    *_public = true  → 전체 교인 공개 (교인 수첩에 보임)
--    *_public = false → 교역자만 보기 (교인 수첩에서 가려짐)
-- ----------------------------------------------------------------------------
create table if not exists public.members (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid unique references auth.users(id) on delete set null,
  name            text not null check (char_length(btrim(name)) between 1 and 40),
  position        text not null default '성도'
                  check (char_length(btrim(position)) > 0),
  department      text not null default '장년부'
                  check (char_length(btrim(department)) > 0),
  phone           text,
  birth_date      date,
  birth_calendar  text not null default '양력' check (birth_calendar in ('양력', '음력')),
  address         text,
  family          text,
  photo_url       text,
  faith_status    text check (faith_status in ('세례', '유아세례', '입교', '미완료')),
  registered_date date,
  prayer_request  text,

  phone_public    boolean not null default false,
  birth_public    boolean not null default false,
  address_public  boolean not null default false,
  family_public   boolean not null default false,
  prayer_public   boolean not null default true,
  faith_public    boolean not null default true,
  photo_public    boolean not null default true,

  is_approved     boolean not null default false,   -- 교역자 승인 여부 (자기 등록은 false 로 시작)
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists members_department_idx on public.members (department);
create index if not exists members_user_id_idx   on public.members (user_id);

-- updated_at 자동 갱신 + 일반 성도는 is_approved / user_id / created_at 을 못 바꿈
-- (auth.uid() is null 인 SQL Editor·서버 키 컨텍스트에서는 그대로 허용)
create or replace function public.members_guard()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.updated_at := now();
  if tg_op = 'UPDATE' and auth.uid() is not null and not public.is_admin() then
    new.is_approved := old.is_approved;
    new.user_id     := old.user_id;
    new.created_at  := old.created_at;
  end if;
  return new;
end;
$$;

drop trigger if exists members_guard on public.members;
create trigger members_guard
  before insert or update on public.members
  for each row execute function public.members_guard();

alter table public.members enable row level security;

-- 읽기 : 본인 교적 또는 교역자
drop policy if exists "members_select_own_or_admin" on public.members;
create policy "members_select_own_or_admin" on public.members
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- 쓰기(insert) : 본인은 승인 대기(false) 상태로만 등록 가능, 교역자는 자유롭게 등록
drop policy if exists "members_insert_self_or_admin" on public.members;
create policy "members_insert_self_or_admin" on public.members
  for insert to authenticated
  with check (
    (user_id = auth.uid() and is_approved = false)
    or public.is_admin()
  );

-- 수정 : 본인 교적 또는 교역자 (본인이 승인 상태를 바꾸려 해도 위 트리거가 되돌림)
drop policy if exists "members_update_own_or_admin" on public.members;
create policy "members_update_own_or_admin" on public.members
  for update to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- 삭제 : 교역자만
drop policy if exists "members_delete_admin" on public.members;
create policy "members_delete_admin" on public.members
  for delete to authenticated
  using (public.is_admin());

revoke all on public.members from anon;

-- ----------------------------------------------------------------------------
-- 2-1) member_directory : 일반 성도가 보는 '교인 수첩' 전용 뷰
--    - 승인된 교적(is_approved = true)만 노출
--    - 항목별로 공개(true)일 때만 값을 내보내고, 비공개(false)면 NULL 로 가림
--    - 뷰는 소유자(postgres) 권한으로 실행되므로, 아래 뷰 정의를 그대로
--      유지하는 한 다른 사람의 비공개 값은 어떤 요청으로도 꺼낼 수 없습니다.
-- ----------------------------------------------------------------------------
create or replace view public.member_directory
with (security_barrier = true)
as
select
  m.id,
  m.name,
  m.position,
  m.department,
  case when m.photo_public   then m.photo_url       end as photo_url,
  case when m.phone_public   then m.phone           end as phone,
  case when m.birth_public   then m.birth_date      end as birth_date,
  case when m.birth_public   then m.birth_calendar  end as birth_calendar,
  case when m.address_public then m.address         end as address,
  case when m.family_public  then m.family          end as family,
  case when m.prayer_public  then m.prayer_request  end as prayer_request,
  case when m.faith_public   then m.faith_status    end as faith_status,
  case when m.faith_public   then m.registered_date end as registered_date,
  m.phone_public, m.birth_public, m.address_public, m.family_public,
  m.prayer_public, m.faith_public, m.photo_public,
  m.updated_at
from public.members m
where m.is_approved = true;

revoke all on public.member_directory from anon;
revoke all on public.member_directory from authenticated;
grant select on public.member_directory to authenticated;

-- ----------------------------------------------------------------------------
-- 3) visitations : 심방 기록 (철저히 교역자 전용)
--    member_name 은 기록 당시 이름을 따로 저장해, 교적이 삭제되어도
--    심방 기록은 남도록 했습니다.
-- ----------------------------------------------------------------------------
create table if not exists public.visitations (
  id               uuid primary key default gen_random_uuid(),
  member_id        uuid references public.members(id) on delete set null,
  member_name      text not null,
  visit_date       date not null default current_date,
  visitor          text not null,
  visit_type       text not null default '가정심방'
                   check (visit_type in ('가정심방', '병원심방', '면담·상담', '새가족', '기타')),
  content          text not null,
  follow_up_prayer text,
  created_by       uuid default auth.uid() references auth.users(id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists visitations_member_idx on public.visitations (member_id);
create index if not exists visitations_date_idx   on public.visitations (visit_date desc);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists visitations_touch on public.visitations;
create trigger visitations_touch
  before update on public.visitations
  for each row execute function public.touch_updated_at();

alter table public.visitations enable row level security;

-- 교역자만 읽기/쓰기/삭제 가능 (일반 성도는 선택 자체가 불가)
drop policy if exists "visitations_admin_all" on public.visitations;
create policy "visitations_admin_all" on public.visitations
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

revoke all on public.visitations from anon;

-- ----------------------------------------------------------------------------
-- 4) attendance : 주일 출석 체크 (교역자 전용)
--    (service_date, member_id) 한 쌍에 출석/결석 한 건만 존재 (upsert)
-- ----------------------------------------------------------------------------
create table if not exists public.attendance (
  id           uuid primary key default gen_random_uuid(),
  service_date date not null,
  department   text not null
               check (char_length(btrim(department)) > 0),
  member_id    uuid not null references public.members(id) on delete cascade,
  status       text not null default 'present' check (status in ('present', 'absent')),
  recorded_by  uuid default auth.uid() references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (service_date, member_id)
);

create index if not exists attendance_date_idx   on public.attendance (service_date);
create index if not exists attendance_member_idx on public.attendance (member_id);

-- 부서 목록은 관리자 ‘설정’에서 자유롭게 바꿀 수 있어야 하므로,
-- 기존 DB에 남아 있는 고정 목록 CHECK 제약을 ‘비어 있지 않음’ CHECK 로 교체한다.
-- (members.position · members.department · attendance.department 공통)
alter table public.attendance drop constraint if exists attendance_department_check;
alter table public.attendance add constraint attendance_department_check check (char_length(btrim(department)) > 0);
alter table public.members drop constraint if exists members_department_check;
alter table public.members add constraint members_department_check check (char_length(btrim(department)) > 0);
alter table public.members drop constraint if exists members_position_check;
alter table public.members add constraint members_position_check check (char_length(btrim(position)) > 0);

drop trigger if exists attendance_touch on public.attendance;
create trigger attendance_touch
  before update on public.attendance
  for each row execute function public.touch_updated_at();

alter table public.attendance enable row level security;

drop policy if exists "attendance_admin_all" on public.attendance;
create policy "attendance_admin_all" on public.attendance
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

revoke all on public.attendance from anon;

-- ----------------------------------------------------------------------------
-- 4-1) church_settings : 교회 기본 안내 · 부서 목록 · 직분 목록 (단일 행 id = 1)
--    · 관리자 ‘설정’ 탭에서 교회 이름·부제·초대 안내 문구와 부서·직분 목록을 관리
--    · 로그인한 교인(authenticated)은 읽기만 가능, INSERT/UPDATE 는 교역자(관리자)만 가능
--    · 부서·직분의 실제 사용 값은 members.department · members.position · attendance.department
--      에 저장되며, 이름을 바꾸면 관리자 앱이 해당 교인·출석 행도 함께 갱신한다.
-- ----------------------------------------------------------------------------
create table if not exists public.church_settings (
  id             integer primary key default 1 check (id = 1),
  church_name    text not null default '라온성은교회'
                 check (char_length(btrim(church_name)) between 1 and 60),
  subtitle       text not null default '우리 교회 교인들의 따뜻한 교적부'
                 check (char_length(subtitle) <= 160),
  invite_message text not null default '우리 교회 교적부가 열렸어요! 아래 주소로 들어가 회원가입한 뒤 ‘내 교적’에 정보를 입력해 주세요. 교역자 승인 후 교인 수첩에 보여요.'
                 check (char_length(invite_message) <= 1000),
  departments    text[] not null default array['유년부', '중고등부', '청년부', '남전도회', '여전도회', '장년부', '새가족', '교역자'],
  positions      text[] not null default array['성도', '집사', '안수집사', '권사', '장로', '전도사', '목사'],
  updated_at     timestamptz not null default now(),
  constraint church_settings_departments_check check (
    coalesce(array_length(departments, 1), 0) between 1 and 30
    and array_position(departments, null) is null
    and not ('' = any (departments))
  ),
  constraint church_settings_positions_check check (
    coalesce(array_length(positions, 1), 0) between 1 and 30
    and array_position(positions, null) is null
    and not ('' = any (positions))
  )
);

-- 초기 기본값 시드 — 이미 행이 있으면 그대로 둔다(관리자가 바꾼 값 보존, 멱등)
insert into public.church_settings (id, church_name, subtitle, invite_message, departments, positions)
values (
  1,
  '라온성은교회',
  '우리 교회 교인들의 따뜻한 교적부',
  '우리 교회 교적부가 열렸어요! 아래 주소로 들어가 회원가입한 뒤 ‘내 교적’에 정보를 입력해 주세요. 교역자 승인 후 교인 수첩에 보여요.',
  array['유년부', '중고등부', '청년부', '남전도회', '여전도회', '장년부', '새가족', '교역자'],
  array['성도', '집사', '안수집사', '권사', '장로', '전도사', '목사']
)
on conflict (id) do nothing;

drop trigger if exists church_settings_touch on public.church_settings;
create trigger church_settings_touch
  before update on public.church_settings
  for each row execute function public.touch_updated_at();

alter table public.church_settings enable row level security;

drop policy if exists "church_settings_select" on public.church_settings;
create policy "church_settings_select" on public.church_settings
  for select to authenticated
  using (true);

drop policy if exists "church_settings_insert_admin" on public.church_settings;
create policy "church_settings_insert_admin" on public.church_settings
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists "church_settings_update_admin" on public.church_settings;
create policy "church_settings_update_admin" on public.church_settings
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

revoke all on public.church_settings from anon;

-- ----------------------------------------------------------------------------
-- 4-2) notices : 교회 공지사항 (교인 수첩 1줄 공지 바 · 공지 모달)
--    · 로그인한 교인(authenticated)은 모두 읽기 가능
--    · 작성(INSERT)·수정(UPDATE)·삭제(DELETE)는 교역자(관리자)만 가능
-- ----------------------------------------------------------------------------
create table if not exists public.notices (
  id         uuid primary key default gen_random_uuid(),
  title      text not null,
  body       text not null,
  is_pinned  boolean not null default false,
  author_id  uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists notices_pinned_created_idx on public.notices (is_pinned desc, created_at desc);

drop trigger if exists notices_touch on public.notices;
create trigger notices_touch
  before update on public.notices
  for each row execute function public.touch_updated_at();

alter table public.notices enable row level security;

drop policy if exists "notices_select_authenticated" on public.notices;
create policy "notices_select_authenticated" on public.notices
  for select to authenticated
  using (auth.uid() is not null);

drop policy if exists "notices_insert_admin" on public.notices;
create policy "notices_insert_admin" on public.notices
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists "notices_update_admin" on public.notices;
create policy "notices_update_admin" on public.notices
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "notices_delete_admin" on public.notices;
create policy "notices_delete_admin" on public.notices
  for delete to authenticated
  using (public.is_admin());

revoke all on public.notices from anon;

-- ----------------------------------------------------------------------------
-- 5) Storage : 프로필 사진 버킷 'member-photos' (공개 읽기 버킷)
--    - 로그인한 사람은 누구나 읽기 가능 (사진 주소를 아는 사람은 볼 수 있음)
--    - 업로드/수정/삭제는 자기 폴더(<auth.uid()>/...) 안에서만, 교역자는 전체 가능
--    ※ Storage 정책 생성 권한이 없다는 오류가 나면, Supabase Dashboard >
--       Storage 에서 'member-photos' 버킷을 Public 으로 직접 만들어 주세요.
--       (앱은 버킷이 없어도 사진을 작은 데이터로 대체 저장합니다.)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('member-photos', 'member-photos', true)
on conflict (id) do update set public = true;

drop policy if exists "member_photos_read" on storage.objects;
create policy "member_photos_read" on storage.objects
  for select to authenticated
  using (bucket_id = 'member-photos');

drop policy if exists "member_photos_insert_own" on storage.objects;
create policy "member_photos_insert_own" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'member-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "member_photos_update_own" on storage.objects;
create policy "member_photos_update_own" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'member-photos'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );

drop policy if exists "member_photos_delete_own" on storage.objects;
create policy "member_photos_delete_own" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'member-photos'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );

-- ============================================================================
-- [첫 관리자(교역자) 지정]
--   아래 주석을 풀고, 담임 목사님·교역자 계정의 가입 이메일로 바꿔 실행하세요.
--   (계정으로 회원가입을 먼저 한 뒤 실행해야 합니다.)
-- ============================================================================
-- update public.profiles set role = 'admin' where email = 'pastor@example.com';

-- 관리자 확인용 조회
-- select id, email, display_name, role from public.profiles order by created_at;
