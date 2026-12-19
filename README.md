# ⛪ 라온성은교회 교적부 (웹앱)

목사님·교역자와 성도가 폰/PC 브라우저에서 함께 쓰는 **교회 교인 교적부**입니다.
성도는 내 정보와 기도제목을 직접 입력하고 항목마다 공개 범위를 고르며,
교역자(관리자)는 교인 관리·승인, 심방 기록, 주일 출석 체크·출석 통계와 함께 **설정 탭**(교회 기본 안내·부서/직분 목록·교역자 권한)을 관리합니다.
교인 수첩 맨 위의 **1줄 공지 바**를 누르면 공지사항 모달이 열리고, 교역자는 공지를 작성·수정·상단 고정·삭제할 수 있습니다.

- **정적 웹앱** (HTML/CSS/JS, 빌드 없음) → GitHub Pages 무료 호스팅
- **Supabase** (Auth + PostgreSQL + RLS) 연결 시 실제 클라우드 DB로 동작
- Supabase를 아직 연결하지 않아도 **미리보기 데모 모드**(localStorage + 샘플 데이터)로 모든 기능을 바로 체험

---

## 1. 폴더 구성

| 파일 | 설명 |
|---|---|
| `index.html` | 앱 껍데기 (앱 아이콘·PWA 메타 포함) |
| `style.css` | 크림·로즈·네이비 테마, 모바일 우선 반응형 |
| `app.js` | 앱 전체 로직 (데모 저장소 · Supabase 저장소 · 화면 · 폼) |
| `config.js` | **Supabase URL / Anon Key** 입력하는 곳 (비워 두면 데모 모드) |
| `demo-data.js` | 데모 모드에서만 쓰는 샘플 교인 18명·심방 4건·출석 4주·공지 2건 |
| `supabase_schema.sql` | 테이블 6개 + 뷰 1개 + RLS 정책 + 트리거 + 사진 저장소 |
| `manifest.webmanifest`, `sw.js` | 홈 화면에 추가(PWA) · 오프라인 캐시 (캐시 이름 `raon-directory-v11`) |
| `icons/` | 앱 아이콘 (192·512·apple-touch·favicon) — 실제 교회 외관 어반스케치 기반 |
| `assets/` | 실제 교회 사진·어반스케치 최적화 이미지 — `church-welcome.jpg`(건물 외관, 로그인 배너·초대 안내) · `church-sketch.jpg`(외관 어반스케치, 헤더 로고 배지) · `church-sanctuary.jpg`(예배당 내부, 화면 미사용 예비 자산) |

---

## 2. 바로 미리보기 (데모 모드)

`config.js`의 `SUPABASE_URL`·`SUPABASE_ANON_KEY`가 비어 있으면 자동으로 데모 모드로 열립니다.
(브라우저 `file://`로 직접 열면 모듈 스크립트가 막히므로, 간단한 정적 서버로 여세요.)

```bash
# 이 폴더에서
python3 -m http.server 8080
# → 브라우저에서 http://localhost:8080
```

- 상단 **미리보기 데모 모드** 바에서 `성도 화면` ↔ `교역자 화면`을 오가며 모든 기능을 체험할 수 있습니다.
- 바꾼 내용은 이 브라우저의 `localStorage`에 저장되고, `처음으로`를 누르면 샘플이 초기화됩니다.
- 데모 샘플: 성도 18명(승인 대기 1명 포함) · 심방 기록 4건 · 최근 네 주일 출석 기록(출석 통계용 샘플 포함) · 부서 8개(`유년부`·`중고등부`·`청년부`·`남전도회`·`여전도회`·`장년부`·`새가족`·`교역자`) · 직분 7개 · 사용자 5명(교역자 1명)
- 성도 화면의 ‘나’는 **김은혜** 성도, 교역자 화면의 ‘나’는 **김남일 목사**로 설정되어 있습니다.

---

## 3. 실제 서비스 연결 (Supabase + GitHub Pages, 모두 무료)

### 3-1. Supabase 프로젝트 만들기
1. <https://supabase.com> 가입 → **New project**
2. 이름(예: `raon-directory`), 비밀번호(DB 비밀번호, 따로 보관), 지역은 가까운 곳(예: Tokyo / Seoul) 선택
3. 프로젝트가 준비되면 왼쪽 **SQL Editor** → **New query**

### 3-2. 스키마 실행
`supabase_schema.sql` 전체를 복사해 붙여넣고 **Run** 하세요. (여러 번 실행해도 안전합니다.)
- 테이블 `profiles`, `members`, `visitations`, `attendance`, `church_settings`(교회 설정 단일 행 id=1)
- 교인 수첩용 뷰 `member_directory` (비공개 항목 자동 가림)
- 모든 테이블 **RLS(행 수준 보안)** 정책, 트리거, 사진 저장소 버킷 `member-photos`
- `members.department`·`members.position`·`attendance.department`는 관리자 설정 탭에서 목록을 바꿀 수 있도록 ‘비어 있지 않음’ CHECK만 겁니다.

### 3-3. config.js 채우기
Supabase **Project Settings → API** 에서 복사:

```js
// config.js
window.RAON_CONFIG = {
  SUPABASE_URL: 'https://xxxxxxxxxxxx.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIs...(anon / public key)',
  ...
};
```
- `anon` 키는 공개되어도 안전한 키입니다(권한은 DB의 RLS가 강제).
- **`service_role` 키는 절대 넣지 마세요.**

### 3-4. 로그인(Authentication) 설정
- Supabase **Authentication → Providers → Email** 활성화(기본 켜짐).
- **Confirm email**: 교인들이 이메일 인증을 거치게 하려면 켜고(권장), 교회 내부에서 바로 쓰려면 끌 수 있습니다.
- **Authentication → URL Configuration**
  - `Site URL`: 배포 주소 (예: `https://skyhun1028-star.github.io/raon-directory/`)
  - `Redirect URLs`: 같은 주소 + `**` (비밀번호 재설정·가입 확인 링크용)

### 3-5. GitHub Pages 배포
1. GitHub에 새 저장소(예: `raon-directory`, Public)를 만들고 이 폴더의 파일을 올립니다.
   ```bash
   git init && git add . && git commit -m "feat: 라온성은교회 교적부"
   git branch -M main
   git remote add origin https://github.com/<계정>/raon-directory.git
   git push -u origin main
   ```
2. 저장소 **Settings → Pages → Build and deployment**: Source `Deploy from a branch`, Branch `main` / `/ (root)` → Save
3. 몇 분 뒤 `https://<계정>.github.io/raon-directory/` 로 열립니다.
   (기존 `skyhun1028-star.github.io` 저장소의 `raon-directory/` 폴더로 올려도 됩니다.)

### 3-6. 첫 관리자(교역자) 지정
1. 사이트에서 **회원가입**으로 교역자 계정을 먼저 만듭니다. (가입 직후에는 일반 교인 권한)
2. Supabase **SQL Editor** 에서 아래를 실행하면 그 계정이 교역자가 됩니다.
   ```sql
   update public.profiles set role = 'admin' where email = '담임목사님_이메일@example.com';
   ```
3. 다시 로그인하면 상단에 **교역자** 표시와 함께 `교인 관리 · 심방 기록 · 주일 출석 · 설정` 탭이 보입니다.
4. 추가 교역자는 관리자 화면의 **설정 → 교역자(관리자) 권한 관리**에서 가입한 사용자를 찾아 `교역자 지정`을 누르면 됩니다. (본인 권한과 마지막 남은 교역자의 권한은 앱과 DB 트리거가 모두 막습니다.)

### 3-7. (선택) 사진 저장소
`supabase_schema.sql`이 Storage 버킷 `member-photos`(공개 읽기)와 정책을 자동으로 만듭니다.
만약 Storage 정책 생성 권한 오류가 나면 **Storage → New bucket** 에서 이름 `member-photos`, **Public** 으로 직접 만드세요.
사진 저장소가 없어도 앱은 사진을 작은 이미지 데이터로 대신 저장합니다.

---

## 4. 기능 안내

### 성도(교인) 화면
| 탭 | 내용 |
|---|---|
| **교인 수첩** | 다른 성도가 ‘전체 교인 공개’로 허용한 항목만 카드로 표시. 제목 아래 **1줄 공지 바**(가장 최근 고정 공지 또는 최신 공지 1건, 말줄임)를 누르면 **공지사항 모달**이 열려 고정 우선·최신순 공지 목록과 펼침 본문(줄바꿈 유지·작성일·`고정` 배지)을 볼 수 있음(공지가 없으면 성도 화면에서는 바를 숨김). 이름·부서·직분·기도제목 검색, 부서별 필터. 카드를 누르면 상세 카드(공개 항목만)와 **전화·문자·번호 복사** 버튼(연락처가 공개된 성도만). **가족관계**에 적힌 이름이 교적에 등록된 교인이면 클릭 가능한 칩으로 보이고, 누르면 그 교인의 상세 카드로 바로 이동(미등록 이름은 일반 글자, 같은 이름이 여럿이면 선택 모달) |
| **내 교적** | 이름·직분·부서·연락처·생년월일(양력/음력)·주소·가족관계·프로필 사진·세례/입교·등록일·기도제목 입력·수정. **항목마다 `전체 교인 공개` / `교역자만 보기` 스위치** |

- 처음 가입하면 ‘내 교적’에서 정보를 입력하고, 저장하면 **교역자 승인 대기** 상태가 됩니다.
  승인되면 교인 수첩에 내 카드가 나타납니다.
- ‘내 교적’의 안내 문구: *‘교역자만 보기’로 고른 항목은 다른 성도에게 보이지 않아요. 다만 목사님·교역자(관리자)는 심방과 돌봄을 위해 비공개 항목도 열람할 수 있어요.*

### 교역자(관리자) 화면
| 탭 | 내용 |
|---|---|
| **교인 수첩** | 성도들이 보는 교인 수첩 화면을 그대로 미리 보기. 공지가 있으면 1줄 공지 바, 없으면 **`새 공지 올리기`** 1줄 바가 보이고, 공지사항 모달 상단에 **`공지 작성`** · 각 공지에 **`상단 고정/고정 해제`·`수정`·`삭제`** 버튼이 있음 |
| **교인 관리** | 전체 교적(비공개 항목 포함) 열람, 부서·직분 필터·검색, **승인 대기** 목록에서 원터치 승인, **새 교인 직접 등록**, 수정, 삭제. 각 항목에 공개/비공개 표시. 상세 모달에서 **전화·문자·번호 복사** 버튼(연락처가 등록된 성도, 비공개 연락처도 교역자는 연락 가능). **가족관계** 이름은 전체 교적(승인 대기 포함)에서 찾아 클릭 시 그 교인의 교적 상세 모달로 이동 |
| **심방 기록** | 날짜·심방자·대상 성도·유형(가정/병원/면담·상담/새가족/기타)·심방 내용·후속 기도제목 기록·수정·삭제. **철저히 교역자 전용** |
| **주일 출석** | 상단 세그먼트 **`출석 체크` \| `출석 통계`**. **출석 체크**: 날짜(기본: 가장 최근 주일)와 부서를 고르면 부서별 인원·출석률 요약, 이름 옆 **출석 / 결석** 원터치 체크, **전원 출석**, 미체크 포함 출석률 자동 계산. **출석 통계**: 기간(`최근 4주`·`최근 8주`·`이번 달`·`전체`)별 주일별 출석 추이(출석/재적·막대그래프), 부서별 기간 평균 출석률, 최근 기록 기준 **2주 이상 연속 결석** 성도 **심방 필요** 하이라이트, 성도별 출석·결석 횟수·출석률(검색·부서 필터·정렬), 성도 클릭 → 교적 상세 모달(전화·문자·심방 기록). Supabase 모드에서는 기간 내 `attendance` 행을 한 번에 조회(`gte`/`lte`) |
| **내 교적** | 교역자 본인의 교적 |
| **설정** | 교역자 전용. ① **교회 기본 안내**(교회 이름·부제/한 줄 소개·초대 안내 문구) ② **교역자(관리자) 권한 관리**(가입 사용자 검색·교역자 지정/해제, 본인·마지막 교역자 해제 불가) ③ **부서 목록**(추가·이름 수정·순서 조정·삭제, 이름을 바꾸면 소속 교인·출석 기록에 함께 반영, 소속 교인이 있으면 삭제 차단) ④ **직분 목록**(추가·이름 수정·삭제, 소속 교인이 있으면 삭제 차단). 저장하면 교인 수첩 필터·내 교적·교인 관리·주일 출석에 바로 반영 |

### 홈 화면에 추가 (폰 앱처럼)
- **iPhone(Safari)**: 공유 버튼 → *홈 화면에 추가*
- **Android(Chrome)**: 메뉴 → *홈 화면에 추가* / *앱 설치*

---

## 5. 보안 · 개인정보 보호 설계 (DB 레벨에서 강제)

| 대상 | 일반 성도(`authenticated`, role=member) | 교역자(`profiles.role='admin'`) | 비로그인(`anon`) |
|---|---|---|---|
| `profiles` | 자기 프로필만 읽기, 이름만 수정 (권한 승격 불가) | 전체. 다른 사용자의 `role`을 `admin`/`member`로 변경 가능(본인·마지막 관리자 해제는 트리거가 거부) | 차단 |
| `members` 테이블 | **자기 행만** 읽기/쓰기. `is_approved`·`user_id`는 트리거가 보호 | 전체 읽기/쓰기/삭제, 등록·승인 | 차단 |
| `member_directory` 뷰 | 승인된 교인의 **공개 항목만** (비공개 항목은 NULL로 가림) | 동일 (전체는 `members`에서) | 차단 |
| `visitations` | 접근 불가 (0행 · 쓰기 거부) | 전체 | 차단 |
| `attendance` | 접근 불가 (0행 · 쓰기 거부) | 전체 | 차단 |
| `church_settings` | 읽기만 (선택지·안내 문구 표시용) | 읽기 + 쓰기 (교회 이름·부제·초대 문구·부서·직분 목록) | 차단 |
| `notices` | 읽기만 (공지사항 목록·본문) | 읽기 + 쓰기 (공지 작성·수정·상단 고정·삭제) | 차단 |
| Storage `member-photos` | 자기 폴더(`<uid>/…`)에만 업로드 | 전체 | 읽기는 공개 URL만 |

- **신규 성도 자기 등록**은 `is_approved = false`로만 넣을 수 있고, 승인 전에는 교인 수첩에 보이지 않습니다.
- 교인 수첩 뷰(`member_directory`)는 `security_barrier` 뷰로, **뷰 정의를 바꾸지 않는 한** 다른 성도의 비공개 값을 어떤 요청으로도 꺼낼 수 없습니다.
- `supabase_schema.sql`의 `profiles_guard`·`members_guard` 트리거는 일반 성도가 스스로 승인 상태나 권한을 바꾸지 못하게 막습니다. (SQL Editor처럼 로그인 사용자가 없는 컨텍스트에서는 그대로 허용) `profiles_guard`는 관리자가 실수로 **자기 자신**이나 **마지막 남은 관리자**의 권한을 해제하지 못하게도 막습니다.
- 프로필 사진 버킷은 공개 읽기 버킷입니다(사진 주소를 아는 사람은 볼 수 있음). 사진을 비공개로 표시(`교역자만 보기`)하면 교인 수첩·뷰에서는 주소가 가려집니다.

> ⚠️ **주의**: 이 앱은 교회 내부용입니다. Supabase의 `service_role` 키나 DB 비밀번호는 `config.js`·저장소에 절대 올리지 마세요.

---

## 6. 운영 메모

- **비용**: Supabase 무료 플랜(DB 500MB · 인증 MAU 5만 · Storage 1GB)과 GitHub Pages 무료 범위 안에서 교회 규모(수백 명)는 충분합니다.
  단, Supabase 무료 프로젝트는 **7일 동안 요청이 없으면 일시정지**되니, 주 1회라도 앱을 열어 두세요(일시정지 시 대시보드에서 Restore).
- **백업**: 주기적으로 Supabase **Table Editor → Export CSV** 또는 `pg_dump`로 백업을 받아 두세요.
- **교인 명단 일괄 등록**: 기존 엑셀 명단이 생기면 CSV로 정리해 Table Editor에서 `members`에 Import 하거나, 교인 관리의 ‘새 교인 등록’으로 하나씩 넣을 수 있습니다. (필수 컬럼: `name`; 선택: `position`, `department`, `phone`, `birth_date`, `address`, `family`, `faith_status`, `registered_date`, `prayer_request`, `*_public`, `is_approved=true`)
- **파일을 고쳤을 때**: `sw.js`의 `CACHE = 'raon-directory-v11'` 버전을 `v12`처럼 올리면 폰에 캐시된 옛 화면이 갱신됩니다.
- **교회 이름·부제·부서·직분·초대 문구**: 앱의 **설정** 탭에서 바꾸면 `church_settings` 테이블에 저장됩니다. `config.js`의 `CHURCH` 값은 설정을 불러오기 전(로그인 화면)의 기본 표시에 쓰입니다.
- **앱 색·화면 문구**: `style.css`의 `:root` 색 변수에서 바꿀 수 있습니다.

### 문제 해결
| 증상 | 확인할 것 |
|---|---|
| 로그인 후 “이메일 인증을 먼저 완료해 주세요” | 받은편지함 인증 메일 클릭, 또는 Supabase Authentication에서 Confirm email 끄기 |
| 로그인했는데 교역자 메뉴가 없음 | 3-6의 `update public.profiles set role='admin' …` 실행 여부 |
| 사진이 안 올라감 | Storage에 `member-photos` 버킷이 Public으로 있는지 (없어도 데이터로 대신 저장됨) |
| GitHub Pages에서 404 | 저장소 이름·경로와 Pages 설정(main / root) 확인 |
| 데이터가 안 보임 | Supabase Project Settings의 URL·anon key가 `config.js`와 같은지, URL Configuration의 Site URL 확인 |

---

## 7. 검수 기록

제작 시 로컬 정적 서버 + headless Chromium(Playwright)으로 모바일 390×844 · 데스크톱 1440×900 화면을 실제로 조작·촬영해 검수했습니다.
스크린샷: `../raon_directory_review/screenshots/`

- 콘솔 에러 0건, 페이지 에러 0건, 가로 넘침(overflow) 0건
- axe-core 접근성 점검(모바일·데스크톱 × 5개 화면): 위반 0건
- PostgreSQL 17에 `supabase_schema.sql`을 실제 실행해 RLS·트리거·뷰 마스킹·Storage 정책 94개 항목 검증 통과
- **관리자 설정 탭(2026-12-19)**: 교회 기본 안내 저장, 교역자 권한 지정·해제(본인 해제 버튼 없음), 부서 추가·순서 변경·이름 변경(교인·출석 반영)·삭제(사용 중 차단), 직분 추가·이름 변경·삭제, 모바일 탭바 6개 한 줄 배치·터치 영역 44px 이상, axe-core 위반 0, 가로 넘침 0 — `run_check_settings.py` 63/63 통과
- 전화·문자·번호 복사 버튼 세트 34/34 항목 검증 통과(`tel:`/`sms:` 숫자 링크, 48px 터치 영역, 클립보드 복사 + 토스트, execCommand 폴백, 접근성 위반 0)
- **실제 교회 사진·어반스케치 반영(2026-12-19)**: 로그인/회원가입 상단 환영 배너(실제 건물 사진), 헤더 로고 배지·PWA 아이콘(어반스케치), 초대 안내 모달 교회 건물 사진 배너. 이미지 로드 실패 0건(404 없음), 콘솔·페이지 에러 0건, 가로 넘침 0건, axe-core 위반 0건(로그인·회원가입·비밀번호 재설정·교인 수첩·초대 안내 모달, 모바일·데스크톱), 대비 4.5:1 이상 — 상세는 `../raon_directory_review/VERIFICATION.md` 6절.
- **교인 수첩 상단 예배당 썸네일 제거(2026-12-19, `raon-directory-v6`)**: 교인 수첩 상단(`.page-head-dir`)의 작은 예배당 사진 박스와 관련 스타일(`.page-photo`)을 빼 제목·안내 문구만 깔끔하게 보이게 정리. 헤더 어반스케치 로고·로그인 배너·초대 안내 모달 사진은 그대로. 스크린샷 `mobile_01_directory_top.png`·`desktop_01_directory.png` 재촬영, 콘솔·페이지 에러 0건, 가로 넘침 0건.
- **로그인 화면 배너 겹침 배지 제거(2026-12-19, `raon-directory-v7`)**: 로그인/회원가입/비밀번호 재설정 상단 환영 배너 오른쪽 아래에 겹쳐 있던 작은 어반스케치 배지(`.auth-hero-badge`)와 관련 스타일을 제거. 큰 교회 건물 배너(`church-welcome.jpg`)와 로그인 후 상단 헤더의 어반스케치 로고(`church-sketch.jpg`)는 그대로. 스크린샷 `edge_10_auth_login.png`·`edge_11_auth_signup.png`·`edge_12_auth_forgot.png`·`edge_13_auth_desktop.png` 재촬영, 콘솔·페이지 에러 0건, 가로 넘침 0건, axe-core 위반 0건.
- **주일 출석 `출석 통계`(2026-12-19, `raon-directory-v8`)**: `주일 출석` 탭 상단 세그먼트 `출석 체크 | 출석 통계`. ① 기간 선택(`최근 4주`·`최근 8주`·`이번 달`·`전체` — Supabase 모드에서는 `attendance` 테이블을 `service_date` 범위(`gte`/`lte`)로 한 번에 조회, 스키마 변경 없음, 데모는 최근 4주 샘플 보강) ② 주일별 출석 추이(출석/재적·출석률 막대그래프) ③ 부서별 기간 평균 출석률 ④ 최근 기록 기준 2주 이상 연속 결석 성도 **`심방 필요`** 배지 하이라이트 ⑤ 성도별 출석·결석 횟수·출석률 목록(검색·부서 필터·정렬, 클릭 시 교적 상세 모달 → 전화·문자·심방 기록). `style.css`에 `.att-seg`·`.att-periods`·`.att-week-bar`·`.att-avg-bar`·`.att-need-*`·`.att-person*` 스타일 추가, `sw.js` 캐시 `raon-directory-v8`. 검증 `run_check_att_stats.py` 135/135 통과(모바일 390×844·데스크톱 1440×900, 가로 넘침 0, 터치 영역 44px 이상, axe-core 위반 0, 대비 4.5:1 이상, Supabase 모의 모드 포함), 스크린샷 `mobile_29_att_stats.png`·`desktop_09_att_stats.png`(전체 길이본 `*_full.png` 포함). 기존 회귀 6종 모두 통과.
- **가족관계 이름 클릭 → 교적 상세 이동(2026-12-19, `raon-directory-v9`)**: 교인 수첩 카드·성도 상세 모달(교적 카드)·교역자 교적 상세 모달의 **가족관계** 문자열에서 등록된 교인 이름을 찾아 클릭 가능한 칩(`.fam-link`, `data-action="open-family-member"`)으로 표시. 괄호 `(박미라)`·한국어 조사(`박미라와`)·긴 이름 우선·낱말 경계를 지켜 매칭하고, 교적에 없는 이름(미등록 자녀 등)은 일반 글자로 둠. 본인(로그인한 성도) 이름은 제외, 승인 전 교인은 성도 화면에서 일반 글자·교역자 상세에서만 링크. 같은 이름이 여러 명이면 선택 모달(`pick-family-member` → 부서·직분으로 구분, `이전 교적`으로 되돌아가기). 공개 화면은 승인된 교인 수첩 목록, 교역자 상세는 전체 교적 목록에서 찾음. 칩을 누르면 모달이 그 교적으로 바로 교체되고 포커스는 새 대화상자로 이동, ESC·×·바깥 클릭으로 닫으면 원래 자리로 포커스 복귀. 교인 수첩 카드는 `<article>` + 안쪽 키보드 버튼(`.mcard-open`) 구조로 바꿔 카드 안 가족 칩과 중첩 버튼 없이 동작. `style.css`에 `.fam-link`·`.fam-count`·`.fampick-*`·`.mcard-open` 추가, `sw.js` 캐시 `raon-directory-v9`. 검증 `run_check_family_link.py` 128/128 통과(모바일 390×844·데스크톱 1440×900, 가로 넘침 0, 콘솔/페이지 에러 0, axe-core 위반 0, 대비 4.5:1 이상 — 최저 5.93:1, 파싱 엣지·동명이인·XSS·승인 대기 구분 포함), 스크린샷 `mobile_30_family_link.png`(공개 모달)·`mobile_31_family_picker.png`(동명이인 선택)·`mobile_32_admin_family_link.png`(교역자 상세)·`desktop_10_family_link.png`. 기존 회귀 `run_check.py`·`run_check2.py`·`run_check3.py`·`run_check4.py`·`run_check5.py`·`run_check_att_stats.py`·`run_check_depts.py`·`run_check_settings.py` 모두 통과.
- **교인 수첩 1줄 공지 바·공지 모달(2026-12-19, `raon-directory-v11`)**: 하단 탭은 늘리지 않고(성도 2·교역자 6) `교인 수첩` 헤더 바로 아래·검색창 위에 얇은 1줄 공지 바(`.notice-bar`, 44px, 말줄임 1줄)를 둠. 가장 최근 고정 공지 또는 최신 공지 1건을 `고정` 배지와 함께 보여 주고 `전체 보기`를 누르면 공지사항 모달이 열림 — 고정 우선 → 최신순, `<details>` 펼침/접기, 본문 줄바꿈 유지(`pre-wrap`), 작성일·`고정` 배지. 공지가 없으면 성도 화면은 바를 숨기고 교역자 화면에만 `새 공지 올리기` 바를 보임(누르면 작성 폼). 교역자(`role==='admin'`)에게만 모달 상단 `공지 작성`, 각 공지에 `상단 고정/고정 해제`·`수정`·`삭제`(확인 모달) 버튼. `notices` 테이블(id·title·body·is_pinned·author_id·created_at·updated_at, `touch_updated_at` 트리거) + RLS(로그인 교인 모두 SELECT, 교역자만 INSERT/UPDATE/DELETE, anon 차단)를 `supabase_schema.sql`과 실제 DB에 반영. 데모 모드 `demo-data.js`에 샘플 공지 2건(고정 1·일반 1). `sw.js` 캐시 `raon-directory-v11`. 검증 `run_check_notices.py` 91/91 · `run_check_notices_supabase.py` 21/21 · `pg_test.sh` 117/117 통과, 기존 회귀 모두 통과. 스크린샷 `mobile_33_notice_bar.png`·`mobile_34_notices_modal.png`·`mobile_35_notice_form.png`·`mobile_36_notices_admin_modal.png`·`mobile_37_notice_bar_admin_empty.png`·`desktop_09_notices_modal.png`.
