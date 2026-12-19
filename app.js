/* ============================================================================
 *  라온성은교회 교적부 · app.js
 *  ---------------------------------------------------------------------------
 *  · 설정(config.js)에 Supabase URL / Anon Key 가 있으면
 *      Supabase Auth + PostgreSQL(RLS) 로 실제 동작
 *  · 비어 있으면
 *      브라우저 localStorage '미리보기 데모 모드'로 성도 화면 / 교역자 화면 전환
 * ========================================================================== */

/* ------------------------------------------------------------------ 설정 */
const CFG = Object.assign({
  SUPABASE_URL: '',
  SUPABASE_ANON_KEY: '',
  CHURCH: {
    name: '라온성은교회',
    denomination: '대한예수교장로회 합동',
    seniorPastor: '김남일 목사',
    address: '충남 천안시 서북구 성정2동',
    website: 'https://www.rosechurch.kr'
  }
}, window.RAON_CONFIG || {});

// 교회 설정(church_settings) 기본값 — 관리자 ‘설정’ 탭에서 바꾸면 DB·데모 저장소에 저장된다.
const DEFAULT_SETTINGS = {
  church_name: '라온성은교회',
  subtitle: '우리 교회 교인들의 따뜻한 교적부',
  invite_message: '우리 교회 교적부가 열렸어요! 아래 주소로 들어가 회원가입한 뒤 ‘내 교적’에 정보를 입력해 주세요. 교역자 승인 후 교인 수첩에 보여요.',
  departments: ['유년부', '중고등부', '청년부', '남전도회', '여전도회', '장년부', '새가족', '교역자'],
  positions: ['성도', '집사', '안수집사', '권사', '장로', '전도사', '목사']
};
const FAITH_OPTIONS = ['세례', '유아세례', '입교', '미완료'];
const VISIT_TYPES = ['가정심방', '병원심방', '면담·상담', '새가족', '기타'];
const VIS_FIELDS = [
  { flag: 'phone_public', label: '연락처' },
  { flag: 'birth_public', label: '생년월일' },
  { flag: 'address_public', label: '주소' },
  { flag: 'family_public', label: '가족관계' },
  { flag: 'prayer_public', label: '기도제목' },
  { flag: 'faith_public', label: '신앙·등록 정보' },
  { flag: 'photo_public', label: '프로필 사진' }
];
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
const DEMO_KEY = 'raon_directory_demo_v1';

const MEMBER_NAV = [
  { id: 'directory', label: '교인 수첩', short: '수첩', icon: 'book' },
  { id: 'me', label: '내 교적', short: '내 교적', icon: 'user' }
];
const ADMIN_NAV = [
  { id: 'directory', label: '교인 수첩', short: '수첩', icon: 'book' },
  { id: 'members', label: '교인 관리', short: '교인', icon: 'users' },
  { id: 'visitations', label: '심방 기록', short: '심방', icon: 'heart' },
  { id: 'attendance', label: '주일 출석', short: '출석', icon: 'check-square' },
  { id: 'me', label: '내 교적', short: '내 교적', icon: 'user' },
  { id: 'settings', label: '설정', short: '설정', icon: 'settings' }
];

/* ------------------------------------------------------------------ 아이콘 */
const ICONS = {
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
  'check-square': '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  cake: '<path d="M4 20h16v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2z"/><path d="M4 16c1.5 1.5 3 1.5 4 0s2.5-1.5 4 0 2.5 1.5 4 0 2.5-1.5 4 0"/><path d="M12 9V5"/><circle cx="12" cy="3.4" r="1.1"/>',
  pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>',
  edit: '<path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
  trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  'chevron-right': '<path d="M9 18l6-6-6-6"/>',
  chart: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  alert: '<path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>',
  camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  refresh: '<path d="M23 4v6h-6"/><path d="M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10"/><path d="M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 6L2 7"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  'arrow-up': '<path d="M12 19V5"/><path d="M5 12l7-7 7 7"/>',
  'arrow-down': '<path d="M12 5v14"/><path d="M19 12l-7 7-7-7"/>',
  megaphone: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8"/><path d="M7 3v5h8"/>'
};

function icon(name, cls = '') {
  return `<svg class="ic${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

// 상단 헤더의 교회 배지 — 실제 교회 외관 어반스케치(정사각 크롭)
const LOGO_BADGE = `<img class="logo" src="assets/church-sketch.jpg" alt="" width="44" height="44" decoding="async">`;

/* ------------------------------------------------------------------ 유틸 */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function pad2(n) { return String(n).padStart(2, '0'); }
function isoOf(d) { return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
function addDaysISO(iso, delta) { const d = parseISO(iso); d.setDate(d.getDate() + delta); return isoOf(d); }
function todayISO() { return isoOf(new Date()); }
function lastSundayISO(base = new Date()) {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  d.setDate(d.getDate() - d.getDay());
  return isoOf(d);
}
function parseISO(s) {
  const [y, m, d] = String(s || '').split('-').map(Number);
  return new Date(y || 1970, (m || 1) - 1, d || 1);
}
function fmtDot(iso) { return iso ? String(iso).slice(0, 10).replace(/-/g, '.') : ''; }
function fmtBirth(iso, cal) {
  if (!iso) return '';
  const [y, m, d] = String(iso).split('-');
  return `${y}.${m}.${d} (${cal === '음력' ? '음력' : '양력'})`;
}
function fmtDateKo(iso) {
  if (!iso) return '';
  const dt = parseISO(iso);
  return `${dt.getFullYear()}년 ${dt.getMonth() + 1}월 ${dt.getDate()}일 ${WEEKDAYS[dt.getDay()]}요일`;
}
function initialOf(name) {
  const n = String(name || '').trim();
  return n ? n.slice(0, 1) : '?';
}
function blankMember() {
  const ps = positions();
  const ds = departments();
  return {
    id: null, user_id: null, name: '',
    position: ps.includes('성도') ? '성도' : ps[0],
    department: ds.includes('장년부') ? '장년부' : ds[0],
    phone: '', birth_date: '', birth_calendar: '양력', address: '', family: '',
    photo_url: null, faith_status: '', registered_date: '', prayer_request: '',
    phone_public: false, birth_public: false, address_public: false, family_public: false,
    prayer_public: true, faith_public: true, photo_public: true, is_approved: false
  };
}
function isSupabaseConfigured() {
  const u = String(CFG.SUPABASE_URL || '').trim();
  const k = String(CFG.SUPABASE_ANON_KEY || '').trim();
  return /^https?:\/\//.test(u) && k.length > 20;
}

/* ------------------------------------------------------------------ 교회 설정 */
function normalizeSettings(raw) {
  const s = Object.assign({}, DEFAULT_SETTINGS, raw || {});
  if (!Array.isArray(s.departments) || s.departments.length === 0) s.departments = DEFAULT_SETTINGS.departments.slice();
  if (!Array.isArray(s.positions) || s.positions.length === 0) s.positions = DEFAULT_SETTINGS.positions.slice();
  s.departments = s.departments.map((x) => String(x));
  s.positions = s.positions.map((x) => String(x));
  s.church_name = String(s.church_name || '').trim() || DEFAULT_SETTINGS.church_name;
  s.subtitle = String(s.subtitle || '').trim() || CFG.CHURCH.name + ' 교적부';
  s.invite_message = String(s.invite_message || '').trim() || DEFAULT_SETTINGS.invite_message;
  return s;
}
function departments() {
  const list = state.settings && Array.isArray(state.settings.departments) ? state.settings.departments : null;
  return list && list.length ? list : DEFAULT_SETTINGS.departments;
}
function positions() {
  const list = state.settings && Array.isArray(state.settings.positions) ? state.settings.positions : null;
  return list && list.length ? list : DEFAULT_SETTINGS.positions;
}
function churchName() { return (state.settings && state.settings.church_name) || CFG.CHURCH.name; }
function churchSubtitle() { return (state.settings && state.settings.subtitle) || DEFAULT_SETTINGS.subtitle; }
function inviteMessage() { return (state.settings && state.settings.invite_message) || DEFAULT_SETTINGS.invite_message; }
function applyDocumentTitle() {
  try { document.title = `${churchName()} 교적부`; } catch (e) { /* ignore */ }
}

function friendly(err) {
  const msg = (err && (err.message || err.error_description || err.msg)) || String(err || '');
  const map = [
    [/Invalid login credentials/i, '이메일 또는 비밀번호가 맞지 않아요.'],
    [/Email not confirmed/i, '이메일 인증을 먼저 완료해 주세요. 받은편지함을 확인해 주세요.'],
    [/User already registered|already been registered/i, '이미 가입된 이메일이에요. 로그인해 주세요.'],
    [/Password should be at least|password.*6 characters/i, '비밀번호는 6자 이상으로 정해 주세요.'],
    [/For security purposes|rate limit|too many/i, '잠시 후 다시 시도해 주세요.'],
    [/Failed to fetch|NetworkError|Load failed|Network request failed/i, '인터넷 연결을 확인해 주세요.'],
    [/JWT expired|not authenticated|Auth session missing|로그인이 만료/i, '로그인이 만료되었어요. 다시 로그인해 주세요.'],
    [/duplicate key|members_user_id_key/i, '이미 내 교적이 있어요. 화면을 새로고침해 주세요.'],
    [/permission denied|row-level security/i, '권한이 없어요.'],
    [/본인 계정의 권한/, '본인 계정의 권한은 바꿀 수 없어요.'],
    [/마지막 교역자|마지막 관리자/, '마지막 교역자(관리자)의 권한은 해제할 수 없어요.'],
    [/Invalid capture group|mismatching/i, '인터넷 연결을 확인해 주세요.']
  ];
  for (const [re, ko] of map) if (re.test(msg)) return ko;
  return msg || '알 수 없는 오류가 발생했어요.';
}

/* ------------------------------------------------------------------ 상태 */
const state = {
  ready: false,
  fatal: null,
  isDemo: true,
  store: null,
  session: null,
  role: null,          // 'member' | 'admin'
  tab: null,
  authView: 'login',   // login | signup | forgot | recovery

  myMember: null,
  directory: [],
  members: [],         // admin: 전체 교적
  visitations: [],     // admin
  attendanceRows: [],  // admin — 출석 체크(선택한 날짜)
  attendanceDate: lastSundayISO(),
  attendanceDept: '장년부',
  attendanceView: 'check',   // 'check' | 'stats' — 주일 출석 탭 안의 세그먼트 전환
  attendancePeriod: '4w',    // '4w' | '8w' | 'month' | 'all' — 출석 통계 기간
  attRangeRows: [],          // admin — 출석 통계용 기간 내 attendance 행
  attStatsQ: '',             // 통계 성도 검색어
  attStatsDept: '전체',
  attStatsSort: 'rate-asc',

  dirQ: '', dirDept: '전체',
  admQ: '', admDept: '전체', admPos: '전체',
  visQ: '',

  meDraft: null,
  adminDraft: null,
  adminEditId: null,

  settings: null,      // 교회 설정 (church_settings) — 이름·부제·초대 문구·부서·직분
  notices: [],         // 공지사항 (notices) — 로그인한 성도·교역자 모두 조회, 작성·수정·삭제는 교역자만
  noticeOpen: new Set(), // 공지 모달에서 펼쳐 둔 공지 id
  profiles: [],        // 관리자: 전체 사용자(profiles) — 권한 관리
  deptDraft: null,     // [{ old, name }] 부서 목록 편집본
  posDraft: null,      // [{ old, name }] 직분 목록 편집본
  setQ: '',            // 권한 관리 검색어
  modalTrigger: null,  // 모달을 연 요소 — 닫을 때 이곳으로 포커스를 돌려놓는다
  familyBack: null     // 동명이인 선택 모달에서 ‘이전 교적’으로 돌아갈 곳 { mode, id }
};

/* ------------------------------------------------------------------ 데모 저장소 */
class DemoStore {
  constructor() {
    this.mode = 'demo';
    this.key = DEMO_KEY;
    this.data = this._load();
  }
  _load() {
    try {
      const raw = localStorage.getItem(this.key);
      if (raw) {
        const d = JSON.parse(raw);
        if (d && d.version === 1 && Array.isArray(d.members)) {
          // 예전 데모 데이터(localStorage)에는 설정·사용자 목록이 없을 수 있어 새 샘플에서 채워 넣는다.
          let dirty = false;
          if (!d.settings || !Array.isArray(d.settings.departments)) { d.settings = window.buildRaonDemoData().settings; dirty = true; }
          if (!Array.isArray(d.profiles)) { d.profiles = window.buildRaonDemoData().profiles; dirty = true; }
          if (!Array.isArray(d.notices)) { d.notices = window.buildRaonDemoData().notices; dirty = true; }
          if (dirty) { try { localStorage.setItem(this.key, JSON.stringify(d)); } catch (e) { /* ignore */ } }
          return d;
        }
      }
    } catch (e) { /* ignore */ }
    const seeded = window.buildRaonDemoData();
    seeded.version = 1;
    try { localStorage.setItem(this.key, JSON.stringify(seeded)); } catch (e) { /* ignore */ }
    return seeded;
  }
  _save() {
    try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch (e) { /* ignore */ }
  }
  reset() {
    this.data = window.buildRaonDemoData();
    this.data.version = 1;
    this._save();
  }
  async getSession() {
    const isAdmin = this.data.role === 'admin';
    const uid = isAdmin ? 'demo-admin' : 'demo-member';
    const me = this.data.members.find((m) => m.user_id === uid);
    const prof = (this.data.profiles || []).find((p) => p.id === uid);
    return {
      user: {
        id: uid,
        email: isAdmin ? 'pastor@demo.local' : 'member@demo.local',
        name: me ? me.name : (prof ? prof.display_name : (isAdmin ? '김남일' : '김은혜'))
      },
      role: isAdmin ? 'admin' : 'member'
    };
  }
  async setRole(role) { this.data.role = role === 'admin' ? 'admin' : 'member'; this._save(); }
  _demoUid() { return this.data.role === 'admin' ? 'demo-admin' : 'demo-member'; }

  async getSettings() {
    return normalizeSettings(clone(this.data.settings || {}));
  }
  async saveSettings(patch) {
    this.data.settings = normalizeSettings(Object.assign({}, this.data.settings || {}, patch));
    this._save();
    return clone(this.data.settings);
  }
  async saveDepartments(names, renames) {
    for (const [from, to] of (renames || [])) {
      this.data.members.forEach((m) => { if (m.department === from) m.department = to; });
      this.data.attendance.forEach((a) => { if (a.department === from) a.department = to; });
    }
    this.data.settings = normalizeSettings(Object.assign({}, this.data.settings || {}, { departments: names.slice() }));
    this._save();
    return clone(this.data.settings);
  }
  async savePositions(names, renames) {
    for (const [from, to] of (renames || [])) {
      this.data.members.forEach((m) => { if (m.position === from) m.position = to; });
    }
    this.data.settings = normalizeSettings(Object.assign({}, this.data.settings || {}, { positions: names.slice() }));
    this._save();
    return clone(this.data.settings);
  }
  async listProfiles() {
    return clone(this.data.profiles || []);
  }
  async setProfileRole(id, role) {
    const profiles = this.data.profiles || [];
    const p = profiles.find((x) => x.id === id);
    if (!p) throw new Error('사용자를 찾을 수 없어요.');
    const next = role === 'admin' ? 'admin' : 'member';
    if (p.role === 'admin' && next !== 'admin') {
      if (p.id === this._demoUid()) throw new Error('본인 계정의 권한은 바꿀 수 없어요.');
      if (!profiles.some((x) => x.role === 'admin' && x.id !== p.id)) throw new Error('마지막 교역자(관리자)의 권한은 해제할 수 없어요.');
    }
    p.role = next;
    this._save();
    return clone(p);
  }
  async listNotices() {
    return (this.data.notices || []).slice()
      .sort((a, b) => Number(!!b.is_pinned) - Number(!!a.is_pinned)
        || String(b.created_at || '').localeCompare(String(a.created_at || '')))
      .map(clone);
  }
  async createNotice(payload) {
    const now = new Date().toISOString();
    const n = Object.assign({ id: 'n-' + Math.random().toString(36).slice(2, 10), author_id: this._demoUid(), created_at: now, updated_at: now }, payload);
    this.data.notices = this.data.notices || [];
    this.data.notices.push(n);
    this._save();
    return clone(n);
  }
  async updateNotice(id, payload) {
    const n = (this.data.notices || []).find((x) => x.id === id);
    if (!n) throw new Error('공지를 찾을 수 없어요.');
    Object.assign(n, payload, { updated_at: new Date().toISOString() });
    this._save();
    return clone(n);
  }
  async deleteNotice(id) {
    this.data.notices = (this.data.notices || []).filter((x) => x.id !== id);
    this._save();
  }
  async signOut() { /* 데모에서는 사용하지 않음 */ }

  async getMyMember() {
    const s = await this.getSession();
    const m = this.data.members.find((x) => x.user_id === s.user.id);
    return m ? clone(m) : null;
  }
  async saveMyMember(payload) {
    const s = await this.getSession();
    const now = new Date().toISOString();
    let m = this.data.members.find((x) => x.user_id === s.user.id);
    if (m) {
      Object.assign(m, payload, { updated_at: now });
    } else {
      m = Object.assign(blankMember(), payload, {
        id: 'm-' + Math.random().toString(36).slice(2, 10),
        user_id: s.user.id,
        is_approved: this.data.role === 'admin',
        created_at: now, updated_at: now
      });
      this.data.members.push(m);
    }
    this._save();
    return clone(m);
  }
  _mask(m) {
    return {
      id: m.id, name: m.name, position: m.position, department: m.department,
      photo_url: m.photo_public ? m.photo_url : null,
      phone: m.phone_public ? m.phone : null,
      birth_date: m.birth_public ? m.birth_date : null,
      birth_calendar: m.birth_public ? m.birth_calendar : null,
      address: m.address_public ? m.address : null,
      family: m.family_public ? m.family : null,
      prayer_request: m.prayer_public ? m.prayer_request : null,
      faith_status: m.faith_public ? m.faith_status : null,
      registered_date: m.faith_public ? m.registered_date : null,
      phone_public: m.phone_public, birth_public: m.birth_public,
      address_public: m.address_public, family_public: m.family_public,
      prayer_public: m.prayer_public, faith_public: m.faith_public, photo_public: m.photo_public,
      updated_at: m.updated_at
    };
  }
  async listDirectory() {
    return this.data.members.filter((m) => m.is_approved).map((m) => this._mask(m));
  }
  async listAllMembers() {
    return this.data.members.map((m) => clone(m));
  }
  async createMember(payload) {
    const now = new Date().toISOString();
    const m = Object.assign(blankMember(), payload, {
      id: 'm-' + Math.random().toString(36).slice(2, 10),
      is_approved: true, created_at: now, updated_at: now
    });
    this.data.members.push(m);
    this._save();
    return clone(m);
  }
  async updateMember(id, payload) {
    const m = this.data.members.find((x) => x.id === id);
    if (!m) throw new Error('교적을 찾을 수 없어요.');
    Object.assign(m, payload, { updated_at: new Date().toISOString() });
    this._save();
    return clone(m);
  }
  async approveMember(id) {
    const m = this.data.members.find((x) => x.id === id);
    if (!m) throw new Error('교적을 찾을 수 없어요.');
    m.is_approved = true;
    m.updated_at = new Date().toISOString();
    this._save();
  }
  async deleteMember(id) {
    this.data.members = this.data.members.filter((x) => x.id !== id);
    this.data.attendance = this.data.attendance.filter((a) => a.member_id !== id);
    this.data.visitations.forEach((v) => { if (v.member_id === id) v.member_id = null; });
    this._save();
  }
  async listVisitations() {
    return this.data.visitations
      .slice()
      .sort((a, b) => String(b.visit_date).localeCompare(String(a.visit_date)) || String(b.created_at).localeCompare(String(a.created_at)))
      .map(clone);
  }
  async createVisitation(payload) {
    const now = new Date().toISOString();
    const v = Object.assign({ id: 'v-' + Math.random().toString(36).slice(2, 10), created_by: 'demo-admin', created_at: now, updated_at: now }, payload);
    this.data.visitations.push(v);
    this._save();
    return clone(v);
  }
  async updateVisitation(id, payload) {
    const v = this.data.visitations.find((x) => x.id === id);
    if (!v) throw new Error('심방 기록을 찾을 수 없어요.');
    Object.assign(v, payload, { updated_at: new Date().toISOString() });
    this._save();
    return clone(v);
  }
  async deleteVisitation(id) {
    this.data.visitations = this.data.visitations.filter((x) => x.id !== id);
    this._save();
  }
  async listAttendance(date) {
    return this.data.attendance.filter((a) => a.service_date === date).map(clone);
  }
  async listAttendanceRange(from, to) {
    return this.data.attendance
      .filter((a) => (!from || a.service_date >= from) && (!to || a.service_date <= to))
      .map(clone);
  }
  async setAttendance(date, member, status) {
    this.data.attendance = this.data.attendance.filter((a) => !(a.service_date === date && a.member_id === member.id));
    if (status) {
      this.data.attendance.push({
        id: 'a-' + Math.random().toString(36).slice(2, 10),
        service_date: date, department: member.department, member_id: member.id,
        status, recorded_by: 'demo-admin',
        created_at: new Date().toISOString(), updated_at: new Date().toISOString()
      });
    }
    this._save();
  }
}

/* ------------------------------------------------------------------ Supabase 저장소 */
let _sbClient = null;
async function getSupabase() {
  if (_sbClient) return _sbClient;
  const mod = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  _sbClient = mod.createClient(String(CFG.SUPABASE_URL).trim(), String(CFG.SUPABASE_ANON_KEY).trim(), {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  return _sbClient;
}

function dataUrlToBlob(dataUrl) {
  const [head, b64] = dataUrl.split(',');
  const mime = (head.match(/:(.*?);/) || [])[1] || 'image/jpeg';
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

class SupabaseStore {
  constructor(client) { this.mode = 'supabase'; this.sb = client; }

  async getSession() {
    const { data } = await this.sb.auth.getSession();
    const session = data && data.session;
    if (!session) return null;
    const u = session.user;
    let prof = null;
    try {
      const r = await this.sb.from('profiles').select('id,email,display_name,role').eq('id', u.id).maybeSingle();
      prof = r.data;
      if (!prof) {
        const fallbackName = (u.user_metadata && u.user_metadata.display_name) || String(u.email || '').split('@')[0];
        await this.sb.from('profiles').upsert({ id: u.id, email: u.email, display_name: fallbackName, role: 'member' });
        prof = { role: 'member', display_name: fallbackName };
      }
    } catch (e) { prof = prof || { role: 'member', display_name: String(u.email || '').split('@')[0] }; }
    return {
      user: { id: u.id, email: u.email, name: prof.display_name || u.email },
      role: prof.role === 'admin' ? 'admin' : 'member'
    };
  }

  async signIn(email, password) {
    const { error } = await this.sb.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }
  async signUp(email, password, name) {
    const { data, error } = await this.sb.auth.signUp({
      email, password,
      options: { data: { display_name: name }, emailRedirectTo: location.origin + location.pathname }
    });
    if (error) throw error;
    return data;
  }
  async signOut() { await this.sb.auth.signOut(); }
  async resetPassword(email) {
    const { error } = await this.sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
    if (error) throw error;
  }
  async updatePassword(password) {
    const { error } = await this.sb.auth.updateUser({ password });
    if (error) throw error;
  }

  async _uploadPhoto(dataUrl, memberId) {
    try {
      const { data } = await this.sb.auth.getUser();
      const uid = data && data.user ? data.user.id : null;
      if (!uid) throw new Error('no user');
      const blob = dataUrlToBlob(dataUrl);
      const path = `${uid}/${memberId || 'new'}-${Date.now()}.jpg`;
      const up = await this.sb.storage.from('member-photos').upload(path, blob, { contentType: 'image/jpeg', upsert: true });
      if (up.error) throw up.error;
      const pub = this.sb.storage.from('member-photos').getPublicUrl(path);
      return pub.data.publicUrl;
    } catch (e) {
      console.warn('[교적부] 사진 저장소 업로드 실패 → 데이터로 대체 저장:', e && e.message);
      return dataUrl;
    }
  }

  async getMyMember() {
    const { data: auth } = await this.sb.auth.getUser();
    const u = auth && auth.user;
    if (!u) return null;
    const { data, error } = await this.sb.from('members').select('*').eq('user_id', u.id).maybeSingle();
    if (error) throw error;
    return data || null;
  }
  async saveMyMember(payload) {
    const { data: auth } = await this.sb.auth.getUser();
    const u = auth && auth.user;
    if (!u) throw new Error('로그인이 만료되었어요. 다시 로그인해 주세요.');
    const existing = await this.getMyMember();
    let photo = payload.photo_url || null;
    if (photo && String(photo).startsWith('data:')) photo = await this._uploadPhoto(photo, existing ? existing.id : 'me');
    const row = Object.assign({}, payload, { photo_url: photo });
    if (existing) {
      const { data, error } = await this.sb.from('members').update(row).eq('id', existing.id).select().single();
      if (error) throw error;
      return data;
    }
    const { data, error } = await this.sb.from('members').insert(Object.assign({}, row, { user_id: u.id, is_approved: false })).select().single();
    if (error) throw error;
    return data;
  }
  async listDirectory() {
    const { data, error } = await this.sb.from('member_directory').select('*');
    if (error) throw error;
    return data || [];
  }
  async listAllMembers() {
    const { data, error } = await this.sb.from('members').select('*');
    if (error) throw error;
    return data || [];
  }
  async createMember(payload) {
    let photo = payload.photo_url || null;
    if (photo && String(photo).startsWith('data:')) photo = await this._uploadPhoto(photo, 'admin');
    const row = Object.assign({}, payload, { photo_url: photo, is_approved: true });
    const { data, error } = await this.sb.from('members').insert(row).select().single();
    if (error) throw error;
    return data;
  }
  async updateMember(id, payload) {
    let photo = payload.photo_url || null;
    if (photo && String(photo).startsWith('data:')) photo = await this._uploadPhoto(photo, id);
    const row = Object.assign({}, payload, { photo_url: photo });
    const { data, error } = await this.sb.from('members').update(row).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }
  async approveMember(id) {
    const { error } = await this.sb.from('members').update({ is_approved: true }).eq('id', id);
    if (error) throw error;
  }
  async deleteMember(id) {
    const { error } = await this.sb.from('members').delete().eq('id', id);
    if (error) throw error;
  }
  async listVisitations() {
    const { data, error } = await this.sb.from('visitations').select('*').order('visit_date', { ascending: false }).order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }
  async createVisitation(payload) {
    const { data, error } = await this.sb.from('visitations').insert(payload).select().single();
    if (error) throw error;
    return data;
  }
  async updateVisitation(id, payload) {
    const { data, error } = await this.sb.from('visitations').update(payload).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }
  async deleteVisitation(id) {
    const { error } = await this.sb.from('visitations').delete().eq('id', id);
    if (error) throw error;
  }
  async listAttendance(date) {
    const { data, error } = await this.sb.from('attendance').select('*').eq('service_date', date);
    if (error) throw error;
    return data || [];
  }
  async listAttendanceRange(from, to) {
    let q = this.sb.from('attendance').select('*');
    if (from) q = q.gte('service_date', from);
    if (to) q = q.lte('service_date', to);
    const { data, error } = await q;
    if (error) throw error;
    return data || [];
  }
  async setAttendance(date, member, status) {
    if (!status) {
      const { error } = await this.sb.from('attendance').delete().eq('service_date', date).eq('member_id', member.id);
      if (error) throw error;
      return;
    }
    const { error } = await this.sb.from('attendance').upsert(
      { service_date: date, department: member.department, member_id: member.id, status },
      { onConflict: 'service_date,member_id' }
    );
    if (error) throw error;
  }

  // --- 관리자 설정: church_settings (단일 행 id=1) · profiles 권한 · 부서/직분 이름 반영 ---
  async getSettings() {
    const { data, error } = await this.sb.from('church_settings').select('*').eq('id', 1).maybeSingle();
    if (error) throw error;
    return data || null;
  }
  async saveSettings(patch) {
    const { data, error } = await this.sb.from('church_settings').update(patch).eq('id', 1).select().single();
    if (error) throw error;
    return data;
  }
  async listProfiles() {
    const { data, error } = await this.sb.from('profiles').select('id,email,display_name,role,created_at').order('created_at', { ascending: true });
    if (error) throw error;
    return data || [];
  }
  async setProfileRole(id, role) {
    const { data, error } = await this.sb.from('profiles').update({ role }).eq('id', id).select('id,email,display_name,role,created_at').single();
    if (error) throw error;
    return data;
  }
  async saveDepartments(names, renames) {
    for (const [from, to] of (renames || [])) {
      const a = await this.sb.from('members').update({ department: to }).eq('department', from);
      if (a.error) throw a.error;
      const b = await this.sb.from('attendance').update({ department: to }).eq('department', from);
      if (b.error) throw b.error;
    }
    const { data, error } = await this.sb.from('church_settings').update({ departments: names }).eq('id', 1).select().single();
    if (error) throw error;
    return data;
  }
  async savePositions(names, renames) {
    for (const [from, to] of (renames || [])) {
      const r = await this.sb.from('members').update({ position: to }).eq('position', from);
      if (r.error) throw r.error;
    }
    const { data, error } = await this.sb.from('church_settings').update({ positions: names }).eq('id', 1).select().single();
    if (error) throw error;
    return data;
  }

  // --- 공지사항: notices (로그인한 교인 모두 읽기 · 교역자만 작성·수정·삭제) ---
  async listNotices() {
    const { data, error } = await this.sb.from('notices').select('*')
      .order('is_pinned', { ascending: false })
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }
  async createNotice(payload) {
    const { data: auth } = await this.sb.auth.getUser();
    const uid = auth && auth.user ? auth.user.id : null;
    const row = Object.assign({}, payload, { author_id: uid });
    const { data, error } = await this.sb.from('notices').insert(row).select().single();
    if (error) throw error;
    return data;
  }
  async updateNotice(id, payload) {
    const { data, error } = await this.sb.from('notices').update(payload).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }
  async deleteNotice(id) {
    const { error } = await this.sb.from('notices').delete().eq('id', id);
    if (error) throw error;
  }
}

/* ------------------------------------------------------------------ 알림 / 모달 */
let confirmResolver = null;

function toast(msg, kind = '') {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  el.textContent = msg;
  root.appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 260); }, 2500);
}

function openModal(html) {
  const root = document.getElementById('modal-root');
  const wasOpen = !!root.innerHTML;
  if (!wasOpen) {
    // 새로 연 모달이면 모달을 연 요소를 기억한다. 모달 안에서 다른 교적으로 바꿔 열 때는 처음 연 곳을 그대로 둔다.
    const ae = document.activeElement;
    state.modalTrigger = (ae && ae !== document.body && ae.closest && !ae.closest('#modal-root')) ? ae : null;
  }
  root.innerHTML = html;
  document.body.classList.add('modal-open');
  const dlg = root.querySelector('.modal');
  if (dlg) {
    if (!dlg.hasAttribute('tabindex')) dlg.setAttribute('tabindex', '-1');
    try { dlg.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  }
}
function closeModal() {
  document.getElementById('modal-root').innerHTML = '';
  document.body.classList.remove('modal-open');
  if (confirmResolver) { const r = confirmResolver; confirmResolver = null; r(false); }
  const trig = state.modalTrigger;
  state.modalTrigger = null;
  state.familyBack = null;
  if (trig && document.contains(trig) && typeof trig.focus === 'function') {
    try { trig.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  }
}

function confirmDialog({ title, message, confirmLabel = '확인', danger = false }) {
  return new Promise((resolve) => {
    confirmResolver = resolve;
    openModal(`<div class="modal-overlay">
      <div class="modal modal-sm" role="alertdialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-head"><h2 class="modal-title" id="modal-title">${esc(title)}</h2></div>
        <div class="modal-body"><p class="confirm-msg">${message}</p></div>
        <div class="modal-foot">
          <button type="button" class="btn btn-ghost btn-grow" data-action="confirm-cancel">취소</button>
          <button type="button" class="btn ${danger ? 'btn-danger-solid' : 'btn-primary'} btn-grow" data-action="confirm-ok">${esc(confirmLabel)}</button>
        </div>
      </div>
    </div>`);
  });
}
function resolveConfirm(val) {
  const r = confirmResolver;
  confirmResolver = null;
  document.getElementById('modal-root').innerHTML = '';
  document.body.classList.remove('modal-open');
  if (r) r(val);
}

function setBusy(btn, busy, label = '처리 중…') {
  if (!btn) return;
  if (busy) {
    if (!btn.dataset.orig) btn.dataset.orig = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner" aria-hidden="true"></span>${esc(label)}`;
  } else {
    btn.disabled = false;
    if (btn.dataset.orig) { btn.innerHTML = btn.dataset.orig; delete btn.dataset.orig; }
  }
}
function formError(form, msg) {
  const el = form ? form.querySelector('.form-error') : null;
  if (el) { el.textContent = msg; el.hidden = false; try { el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {} }
  else toast(msg, 'error');
}

/* ------------------------------------------------------------------ 사진 처리 */
function fileToSquareDataUrl(file, size = 480, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        const out = Math.min(size, 480);
        const canvas = document.createElement('canvas');
        canvas.width = out; canvas.height = out;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, out, out);
        ctx.drawImage(img, sx, sy, side, side, 0, 0, out, out);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/jpeg', quality));
      } catch (e) { URL.revokeObjectURL(url); reject(new Error('사진을 정리하지 못했어요.')); }
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('사진을 읽을 수 없어요. 다른 사진을 골라 주세요.')); };
    img.src = url;
  });
}

/* ------------------------------------------------------------------ 공통 조각 */
function avatarInner(m) {
  if (m && m.photo_url) {
    return `<img src="${esc(m.photo_url)}" alt="${esc(m.name || '')} 프로필 사진">`;
  }
  return `<span class="avatar-initial" aria-hidden="true">${esc(initialOf(m && m.name))}</span>`;
}

function visCtrl(flag, scope) {
  const d = scope === 'admin' ? state.adminDraft : state.meDraft;
  const pub = !!(d && d[flag]);
  return `<div class="vis" role="group" aria-label="공개 범위">
    <button type="button" class="vis-btn pub${pub ? ' on' : ''}" data-action="vis" data-scope="${scope}" data-flag="${flag}" data-val="1" aria-pressed="${pub}">${icon('globe')}전체 교인 공개</button>
    <button type="button" class="vis-btn priv${pub ? '' : ' on'}" data-action="vis" data-scope="${scope}" data-flag="${flag}" data-val="0" aria-pressed="${!pub}">${icon('lock')}교역자만 보기</button>
  </div>`;
}

function photoActionsHtml(d, scope) {
  const p = scope === 'admin' ? 'af' : 'f';
  return `<div class="photo-btns">
      <button type="button" class="btn btn-soft btn-sm" data-action="pick-photo" data-scope="${scope}">${icon('camera')} ${d.photo_url ? '사진 바꾸기' : '사진 등록'}</button>
      ${d.photo_url ? `<button type="button" class="btn btn-ghost btn-sm" data-action="remove-photo" data-scope="${scope}">삭제</button>` : ''}
      <input type="file" id="${p}-photo-input" accept="image/*" hidden>
    </div>
    <p class="hint">얼굴이 잘 보이는 사진이면 좋아요. 정사각형으로 자동 정리돼요.</p>
    <div class="photo-vis">${visCtrl('photo_public', scope)}</div>`;
}

function refreshPhotoRow(scope) {
  const d = scope === 'admin' ? state.adminDraft : state.meDraft;
  const p = scope === 'admin' ? 'af' : 'f';
  const prev = document.getElementById(`${p}-photo-preview`);
  if (prev) {
    prev.innerHTML = avatarInner(d);
    const row = prev.closest('.photo-row');
    const actions = row ? row.querySelector('.photo-actions') : null;
    if (actions) actions.innerHTML = photoActionsHtml(d, scope);
  }
}

function memberFormHtml(d, scope) {
  const p = scope === 'admin' ? 'af' : 'f';
  const sel = (list, cur) => list.map((v) => `<option value="${esc(v)}"${cur === v ? ' selected' : ''}>${esc(v)}</option>`).join('');
  return `
  <section class="form-card">
    <h2 class="sec-title"><span class="sec-no">1</span> 기본 정보</h2>
    <div class="photo-row">
      <div class="avatar lg" id="${p}-photo-preview">${avatarInner(d)}</div>
      <div class="photo-actions">${photoActionsHtml(d, scope)}</div>
    </div>
    <div class="field-grid">
      <div class="field">
        <label class="field-label" for="${p}-name">이름 <em class="req">필수</em></label>
        <input class="input" id="${p}-name" type="text" maxlength="20" value="${esc(d.name || '')}" placeholder="예: 김은혜" autocomplete="name">
      </div>
      <div class="field">
        <label class="field-label" for="${p}-position">직분</label>
        <select class="select" id="${p}-position">${sel(positions(), d.position || '성도')}</select>
      </div>
      <div class="field">
        <label class="field-label" for="${p}-department">부서</label>
        <select class="select" id="${p}-department">${sel(departments(), d.department || '장년부')}</select>
      </div>
    </div>
  </section>

  <section class="form-card">
    <h2 class="sec-title"><span class="sec-no">2</span> 연락처 · 개인 정보</h2>
    <p class="sec-desc">항목마다 <b>전체 교인 공개</b> 또는 <b>교역자만 보기</b>를 직접 골라요.</p>
    <div class="field">
      <div class="field-head"><label class="field-label" for="${p}-phone">연락처</label>${visCtrl('phone_public', scope)}</div>
      <input class="input" id="${p}-phone" type="tel" inputmode="tel" value="${esc(d.phone || '')}" placeholder="010-0000-0000" autocomplete="tel">
    </div>
    <div class="field">
      <div class="field-head"><span class="field-label" id="${p}-birth-label">생년월일</span>${visCtrl('birth_public', scope)}</div>
      <div class="two-col">
        <input class="input" id="${p}-birth" type="date" value="${esc(d.birth_date || '')}" aria-labelledby="${p}-birth-label" max="2100-12-31">
        <select class="select" id="${p}-cal" aria-label="양력 또는 음력">${sel(['양력', '음력'], d.birth_calendar || '양력')}</select>
      </div>
    </div>
    <div class="field">
      <div class="field-head"><label class="field-label" for="${p}-address">주소</label>${visCtrl('address_public', scope)}</div>
      <input class="input" id="${p}-address" type="text" value="${esc(d.address || '')}" placeholder="예: 충남 천안시 서북구 성정동" autocomplete="street-address">
    </div>
    <div class="field">
      <div class="field-head"><label class="field-label" for="${p}-family">가족관계</label>${visCtrl('family_public', scope)}</div>
      <input class="input" id="${p}-family" type="text" value="${esc(d.family || '')}" placeholder="예: 배우자 김OO, 자녀 2명">
    </div>
  </section>

  <section class="form-card">
    <h2 class="sec-title"><span class="sec-no">3</span> 신앙 · 등록 정보</h2>
    <div class="field">
      <div class="field-head"><span class="field-label">세례 · 입교와 등록일</span>${visCtrl('faith_public', scope)}</div>
      <div class="two-col">
        <div class="subfield">
          <label class="sub-label" for="${p}-faith">세례/입교</label>
          <select class="select" id="${p}-faith"><option value="">선택 안 함</option>${FAITH_OPTIONS.map((v) => `<option value="${esc(v)}"${(d.faith_status || '') === v ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select>
        </div>
        <div class="subfield">
          <label class="sub-label" for="${p}-reg">교회 등록일</label>
          <input class="input" id="${p}-reg" type="date" value="${esc(d.registered_date || '')}">
        </div>
      </div>
    </div>
  </section>

  <section class="form-card">
    <h2 class="sec-title"><span class="sec-no">4</span> 기도제목</h2>
    <div class="field">
      <div class="field-head"><label class="field-label" for="${p}-prayer">함께 기도해 주셨으면 하는 제목</label>${visCtrl('prayer_public', scope)}</div>
      <textarea class="textarea" id="${p}-prayer" rows="4" placeholder="예: 새 학기 공부와 마음의 평안을 위해">${esc(d.prayer_request || '')}</textarea>
    </div>
  </section>`;
}

function readMemberForm(scope) {
  const p = scope === 'admin' ? 'af' : 'f';
  const draft = scope === 'admin' ? state.adminDraft : state.meDraft;
  const v = (id) => { const el = document.getElementById(`${p}-${id}`); return el ? el.value : ''; };
  return {
    name: v('name').trim(),
    position: v('position'),
    department: v('department'),
    phone: v('phone').trim() || null,
    birth_date: v('birth') || null,
    birth_calendar: v('cal') || '양력',
    address: v('address').trim() || null,
    family: v('family').trim() || null,
    faith_status: v('faith') || null,
    registered_date: v('reg') || null,
    prayer_request: v('prayer').trim() || null,
    photo_url: draft.photo_url || null,
    phone_public: !!draft.phone_public,
    birth_public: !!draft.birth_public,
    address_public: !!draft.address_public,
    family_public: !!draft.family_public,
    prayer_public: !!draft.prayer_public,
    faith_public: !!draft.faith_public,
    photo_public: !!draft.photo_public
  };
}

/* ------------------------------------------------------------------ 셸 */
function navItems() { return state.role === 'admin' ? ADMIN_NAV : MEMBER_NAV; }
function isTabValid(tab) { return navItems().some((n) => n.id === tab); }
function defaultTab() {
  if (state.role === 'admin') return 'directory';
  return state.myMember ? 'directory' : 'me';
}

function headerHtml() {
  const s = state.session;
  const isAdmin = state.role === 'admin';
  return `<header class="topbar">
    <div class="topbar-inner">
      <div class="brand">
        ${LOGO_BADGE}
        <div class="brand-text">
          <span class="brand-church">${esc(churchName())}</span>
          <span class="brand-title">교적부</span>
        </div>
      </div>
      <div class="topbar-right">
        <div class="userbox">
          <div class="avatar sm" aria-hidden="true"><span class="avatar-initial">${esc(initialOf(s.user.name))}</span></div>
          <div class="userbox-text">
            <span class="userbox-name">${esc(s.user.name)}</span>
            <span class="userbox-role ${isAdmin ? 'admin' : 'member'}">${isAdmin ? '교역자' : '교인'}</span>
          </div>
          ${state.isDemo ? '' : `<button type="button" class="iconbtn" data-action="logout" aria-label="로그아웃" title="로그아웃">${icon('logout')}</button>`}
        </div>
      </div>
    </div>
  </header>`;
}

function demoBarHtml() {
  return `<div class="demo-bar" role="region" aria-label="미리보기 데모 모드 안내">
    <div class="demo-bar-in">
      <span class="demo-tag"><span class="demo-dot" aria-hidden="true"></span><span class="demo-tag-full">미리보기 </span>데모 모드</span>
      <div class="demo-switch" role="group" aria-label="데모 화면 전환">
        <button type="button" class="${state.role === 'member' ? 'on' : ''}" data-action="demo-role" data-role="member" aria-pressed="${state.role === 'member'}">성도 화면</button>
        <button type="button" class="${state.role === 'admin' ? 'on' : ''}" data-action="demo-role" data-role="admin" aria-pressed="${state.role === 'admin'}">교역자 화면</button>
      </div>
      <button type="button" class="demo-reset" data-action="demo-reset">${icon('refresh')}처음으로</button>
      <span class="demo-note">샘플 데이터로 체험 중 · Supabase를 연결하면 실제 교회 데이터로 저장돼요</span>
    </div>
  </div>`;
}

function tabbarHtml() {
  return `<nav class="tabbar" aria-label="주요 메뉴">
    ${navItems().map((it) => `<button type="button" class="tab${state.tab === it.id ? ' active' : ''}" data-action="tab" data-tab="${it.id}"${state.tab === it.id ? ' aria-current="page"' : ''}>
      ${icon(it.icon)}<span class="tab-label"><span class="tab-long">${it.label}</span><span class="tab-short">${it.short}</span></span>
    </button>`).join('')}
  </nav>`;
}

/* ------------------------------------------------------------------ 인증 화면 */
function authField(label, inputHtml, hint = '') {
  return `<div class="field"><label class="field-label">${label}</label>${inputHtml}${hint ? `<p class="hint">${hint}</p>` : ''}</div>`;
}

function authHtml() {
  const v = state.authView;
  const isTabbed = v === 'login' || v === 'signup';
  let fields = '';
  if (v === 'login' || v === 'signup') {
    if (v === 'signup') {
      fields += authField('이름', `<input class="input" id="auth-name" name="name" type="text" autocomplete="name" placeholder="예: 김은혜" maxlength="20">`);
    }
    fields += authField('이메일', `<input class="input" id="auth-email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="example@email.com">`);
    fields += authField('비밀번호', `<input class="input" id="auth-pw" name="password" type="password" autocomplete="${v === 'signup' ? 'new-password' : 'current-password'}" placeholder="6자 이상">`);
    if (v === 'signup') fields += `<p class="hint">가입 후 <b>교역자 승인</b>을 거치면 교인 수첩에 내 카드가 보여요.</p>`;
  } else if (v === 'forgot') {
    fields += authField('가입한 이메일', `<input class="input" id="auth-email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="example@email.com">`, '비밀번호 재설정 링크를 이메일로 보내 드려요.');
  } else if (v === 'recovery') {
    fields += authField('새 비밀번호', `<input class="input" id="auth-pw" name="password" type="password" autocomplete="new-password" placeholder="6자 이상">`);
    fields += authField('새 비밀번호 확인', `<input class="input" id="auth-pw2" name="password2" type="password" autocomplete="new-password" placeholder="한 번 더 입력해 주세요">`);
  }
  const submitLabel = v === 'signup' ? '가입하기' : v === 'forgot' ? '재설정 링크 받기' : v === 'recovery' ? '비밀번호 바꾸기' : '로그인';
  const subtitle = v === 'forgot' ? '가입한 이메일을 알려 주시면 재설정 링크를 보내 드려요.' : v === 'recovery' ? '새로 사용할 비밀번호를 정해 주세요.' : churchSubtitle();

  return `<main class="auth-main" id="view" tabindex="-1">
  <div class="auth-wrap">
    <div class="auth-card auth-card-photo">
      <div class="auth-hero">
        <img class="auth-hero-photo" src="assets/church-welcome.jpg" alt="라온성은교회 건물 외관 — 하늘 아래 십자가와 ‘라온성은교회’ 현판이 보이는 예배당" width="976" height="440" fetchpriority="high" decoding="async">
      </div>
      <div class="auth-brand">
        <h1 class="auth-title">${esc(churchName())} 교적부</h1>
        <p class="auth-sub">${esc(subtitle)}</p>
      </div>
      ${isTabbed ? `<div class="auth-tabs" role="tablist">
        <button type="button" role="tab" class="${v === 'login' ? 'on' : ''}" data-action="auth-view" data-view="login" aria-selected="${v === 'login'}">로그인</button>
        <button type="button" role="tab" class="${v === 'signup' ? 'on' : ''}" data-action="auth-view" data-view="signup" aria-selected="${v === 'signup'}">회원가입</button>
      </div>` : ''}
      <form id="auth-form" class="auth-form" novalidate autocomplete="on">
        <div class="form-error" id="auth-error" role="alert" hidden></div>
        ${fields}
        <button type="submit" class="btn btn-primary btn-block btn-lg">${submitLabel}</button>
      </form>
      ${v === 'login' ? `<div class="auth-links"><button type="button" class="linkbtn" data-action="auth-view" data-view="forgot">비밀번호를 잊으셨나요?</button></div>` : ''}
      ${(v === 'forgot' || v === 'recovery') ? `<div class="auth-links"><button type="button" class="linkbtn" data-action="auth-view" data-view="login">← 로그인으로 돌아가기</button></div>` : ''}
      <div class="auth-note">${icon('shield')}<span>교인만 이용하는 비공개 공간이에요. 교적 정보는 교인과 교역자에게만 보여요.</span></div>
    </div>
    <p class="auth-foot">${esc(CFG.CHURCH.denomination)} · ${esc(churchName())}</p>
  </div>
  </main>`;
}

/* ------------------------------------------------------------------ 앱 렌더 */
function renderApp() {
  const app = document.getElementById('app');
  if (!state.ready) {
    app.innerHTML = `<div class="boot-screen"><div class="boot-logo"><img src="icons/icon-192.png" alt="" width="72" height="72"></div><p class="boot-text">교적부를 불러오는 중…</p></div>`;
    return;
  }
  if (state.fatal) {
    app.innerHTML = `<div class="fatal-screen">
      <div class="boot-logo"><img src="icons/icon-192.png" alt="" width="72" height="72"></div>
      <h1>교적부를 열지 못했어요</h1>
      <p>${esc(state.fatal)}</p>
      <p class="hint">인터넷 연결과 config.js 의 Supabase 설정을 확인해 주세요.</p>
      <button type="button" class="btn btn-primary" data-action="retry-boot">다시 시도</button>
    </div>`;
    return;
  }
  if (!state.session) {
    app.innerHTML = authHtml();
    return;
  }
  app.innerHTML = `${headerHtml()}
    ${state.isDemo ? demoBarHtml() : ''}
    <main class="main" id="view" tabindex="-1"><div class="views" id="view-inner"></div></main>
    ${tabbarHtml()}`;
  renderView();
}

function renderView() {
  const inner = document.getElementById('view-inner');
  if (!inner) return;
  if (state.tab === 'directory') {
    inner.innerHTML = directoryHtml();
    updateDirList();
  } else if (state.tab === 'me') {
    ensureMeDraft();
    inner.innerHTML = meHtml();
    const form = document.getElementById('me-form');
    if (form) form.addEventListener('submit', saveMe);
  } else if (state.tab === 'members') {
    inner.innerHTML = adminMembersHtml();
    updateAdminList();
  } else if (state.tab === 'visitations') {
    inner.innerHTML = visitationsHtml();
    updateVisList();
  } else if (state.tab === 'attendance') {
    inner.innerHTML = attendanceHtml();
    if (state.attendanceView === 'stats') updateAttPeople();
    else updateAttendanceUI();
  } else if (state.tab === 'settings' && state.role === 'admin') {
    inner.innerHTML = settingsHtml();
    updateSettingsProfileList();
  }
}

/* ------------------------------------------------------------------ 공지사항 (1줄 공지 바 · 공지 모달) */
function sortedNotices() {
  return (state.notices || []).slice().sort((a, b) =>
    Number(!!b.is_pinned) - Number(!!a.is_pinned)
    || String(b.created_at || '').localeCompare(String(a.created_at || '')));
}
function fmtNoticeDate(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  if (isNaN(d.getTime())) return fmtDot(String(ts).slice(0, 10));
  return `${d.getFullYear()}.${pad2(d.getMonth() + 1)}.${pad2(d.getDate())}`;
}
async function reloadNotices() {
  try { state.notices = await state.store.listNotices(); }
  catch (err) { console.warn('[교적부] 공지를 불러오지 못했어요:', err && err.message); state.notices = []; }
}

// 교인 수첩 맨 위의 얇은 1줄 공지 바 — 가장 최근 고정 공지 또는 최신 공지 1건만 보여 준다.
function noticeBarHtml() {
  const list = sortedNotices();
  const isAdmin = state.role === 'admin';
  if (!list.length) {
    if (!isAdmin) return '';
    return `<button type="button" class="notice-bar notice-bar-new" data-action="notice-new" aria-haspopup="dialog">
      <span class="notice-bar-ic" aria-hidden="true">${icon('plus')}</span>
      <span class="notice-bar-text">새 공지 올리기</span>
      <span class="notice-bar-more">작성${icon('chevron-right')}</span>
    </button>`;
  }
  const n = list[0];
  return `<button type="button" class="notice-bar${n.is_pinned ? ' pinned' : ''}" data-action="open-notices" aria-haspopup="dialog">
    <span class="notice-bar-ic" aria-hidden="true">${icon('megaphone')}</span>
    <span class="notice-bar-text">${n.is_pinned ? '<span class="notice-bar-pin">고정</span>' : ''}${esc(n.title)}</span>
    <span class="notice-bar-more">전체 보기${icon('chevron-right')}</span>
  </button>`;
}

function noticeItemHtml(n) {
  const isAdmin = state.role === 'admin';
  const open = state.noticeOpen.has(n.id);
  const updated = n.updated_at && n.created_at && String(n.updated_at) !== String(n.created_at);
  return `<details class="notice-item${n.is_pinned ? ' pinned' : ''}" data-notice-id="${esc(n.id)}"${open ? ' open' : ''}>
    <summary class="notice-summary">
      <span class="notice-sum-title">${n.is_pinned ? '<span class="badge pin">고정</span>' : ''}<span class="notice-sum-text">${esc(n.title)}</span></span>
      <span class="notice-sum-sub"><span class="notice-date">${esc(fmtNoticeDate(n.created_at))}</span>${icon('chevron-right', 'notice-chev')}</span>
    </summary>
    <div class="notice-detail">
      <p class="notice-body-text">${esc(n.body)}</p>
      <div class="notice-meta">작성일 ${esc(fmtNoticeDate(n.created_at))}${updated ? ` · 수정 ${esc(fmtNoticeDate(n.updated_at))}` : ''}</div>
      ${isAdmin ? `<div class="notice-admin-row">
        <button type="button" class="btn btn-ghost btn-sm" data-action="notice-pin" data-id="${esc(n.id)}">${icon('pin')}${n.is_pinned ? '고정 해제' : '상단 고정'}</button>
        <button type="button" class="btn btn-soft btn-sm" data-action="notice-edit" data-id="${esc(n.id)}">${icon('edit')}수정</button>
        <button type="button" class="btn btn-danger btn-sm" data-action="notice-delete" data-id="${esc(n.id)}">${icon('trash')}삭제</button>
      </div>` : ''}
    </div>
  </details>`;
}

function openNoticesModal() {
  const isAdmin = state.role === 'admin';
  const list = sortedNotices();
  if (!state.noticeOpen.size && list.length) state.noticeOpen.add(list[0].id);
  openModal(`<div class="modal-overlay">
    <div class="modal modal-tall notices-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-head">
        <h2 class="modal-title" id="modal-title">공지사항</h2>
        <div class="modal-head-tools">
          ${isAdmin ? `<button type="button" class="btn btn-primary btn-sm" data-action="notice-new">${icon('plus')}공지 작성</button>` : ''}
          <button type="button" class="iconbtn" data-action="close-modal" aria-label="닫기">${icon('x')}</button>
        </div>
      </div>
      <div class="modal-body">
        ${list.length ? `<div class="notice-list">${list.map(noticeItemHtml).join('')}</div>` : `<div class="empty notice-empty">
          <div class="empty-ic">${icon('megaphone')}</div>
          <h3 class="notice-empty-title">등록된 공지가 없어요</h3>
          <p>${isAdmin ? '‘공지 작성’을 눌러 성도님께 전할 공지를 올려 보세요.' : '교역자 선생님께서 공지를 올리면 이곳에 보여요.'}</p>
        </div>`}
      </div>
      <div class="modal-foot"><button type="button" class="btn btn-ghost btn-block" data-action="close-modal">닫기</button></div>
    </div>
  </div>`);
}

function openNoticeForm(id) {
  if (state.role !== 'admin') return;
  const n = id ? (state.notices || []).find((x) => x.id === id) : null;
  openModal(`<div class="modal-overlay">
    <div class="modal modal-tall" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-head">
        <h2 class="modal-title" id="modal-title">${n ? '공지 수정' : '새 공지 작성'}</h2>
        <button type="button" class="iconbtn" data-action="close-modal" aria-label="닫기">${icon('x')}</button>
      </div>
      <form id="notice-form" class="modal-form" data-id="${n ? esc(n.id) : ''}" novalidate autocomplete="off">
        <div class="modal-body">
          <div class="form-error" role="alert" hidden></div>
          <div class="field">
            <label class="field-label" for="nf-title">제목 <em class="req">필수</em></label>
            <input class="input" id="nf-title" type="text" maxlength="80" placeholder="예: 이번 주일 오후 2시 찬양예배 안내" value="${esc(n ? n.title : '')}">
          </div>
          <div class="field">
            <label class="field-label" for="nf-body">내용 <em class="req">필수</em></label>
            <textarea class="textarea" id="nf-body" rows="7" maxlength="2000" placeholder="성도님께 전할 내용을 적어 주세요.">${esc(n ? n.body : '')}</textarea>
          </div>
          <label class="check-row" for="nf-pin">
            <input type="checkbox" id="nf-pin"${n && n.is_pinned ? ' checked' : ''}>
            <span class="check-row-text"><b>상단 고정</b><span class="hint">공지 목록과 교인 수첩 맨 위에 가장 먼저 보여요.</span></span>
          </label>
        </div>
        <div class="modal-foot">
          <button type="button" class="btn btn-ghost btn-grow" data-action="close-modal">취소</button>
          <button type="submit" class="btn btn-primary btn-grow">${n ? '수정 저장' : '공지 올리기'}</button>
        </div>
      </form>
    </div>
  </div>`);
  const form = document.getElementById('notice-form');
  if (form) form.addEventListener('submit', saveNotice);
}

async function saveNotice(ev) {
  ev.preventDefault();
  const form = ev.target;
  const errEl = form.querySelector('.form-error');
  if (errEl) errEl.hidden = true;
  const id = form.dataset.id || null;
  const title = document.getElementById('nf-title').value.trim();
  const body = document.getElementById('nf-body').value.trim();
  const isPinned = !!document.getElementById('nf-pin').checked;
  if (!title) { formError(form, '공지 제목을 입력해 주세요.'); return; }
  if (!body) { formError(form, '공지 내용을 입력해 주세요.'); return; }
  const btn = form.querySelector('button[type="submit"]');
  setBusy(btn, true, '저장 중…');
  try {
    const saved = id
      ? await state.store.updateNotice(id, { title, body, is_pinned: isPinned })
      : await state.store.createNotice({ title, body, is_pinned: isPinned });
    await reloadNotices();
    const openId = saved && saved.id ? saved.id : (id || '');
    state.noticeOpen = new Set(openId ? [openId] : []);
    if (state.tab === 'directory') renderView(); else renderApp();
    openNoticesModal();
    toast(id ? '공지를 수정했어요.' : '공지를 올렸어요.', 'ok');
  } catch (err) {
    setBusy(btn, false);
    formError(form, '저장하지 못했어요: ' + friendly(err));
  }
}

async function toggleNoticePin(id) {
  const n = (state.notices || []).find((x) => x.id === id);
  if (!n) return;
  const next = !n.is_pinned;
  const btn = document.querySelector(`[data-action="notice-pin"][data-id="${id}"]`);
  setBusy(btn, true, '저장 중…');
  try {
    await state.store.updateNotice(id, { is_pinned: next });
    await reloadNotices();
    state.noticeOpen.add(id);
    if (state.tab === 'directory') renderView(); else renderApp();
    openNoticesModal();
    toast(next ? '공지를 상단에 고정했어요.' : '상단 고정을 해제했어요.', 'ok');
  } catch (err) {
    setBusy(btn, false);
    toast('바꾸지 못했어요: ' + friendly(err), 'error');
  }
}

async function deleteNoticeFlow(id) {
  const n = (state.notices || []).find((x) => x.id === id);
  if (!n) return;
  const ok = await confirmDialog({
    title: '공지를 삭제할까요?',
    message: `<b>${esc(n.title)}</b> 공지를 삭제해요. 되돌릴 수 없어요.`,
    confirmLabel: '삭제',
    danger: true
  });
  if (!ok) { openNoticesModal(); return; }
  try {
    await state.store.deleteNotice(id);
    state.noticeOpen.delete(id);
    await reloadNotices();
    if (state.tab === 'directory') renderView(); else renderApp();
    openNoticesModal();
    toast('공지를 삭제했어요.');
  } catch (err) {
    openNoticesModal();
    toast('삭제하지 못했어요: ' + friendly(err), 'error');
  }
}

/* ------------------------------------------------------------------ 교인 수첩 */
function directoryHtml() {
  const depts = ['전체'].concat(departments());
  return `
  <div class="page-head page-head-dir">
    <div class="page-head-main">
      <h1 class="page-title">교인 수첩</h1>
      <p class="page-sub">${state.role === 'admin'
        ? '성도들이 보는 화면 그대로예요. ‘교역자만 보기’ 항목은 <b>교인 관리</b>에서 볼 수 있어요.'
        : esc(churchSubtitle())}</p>
    </div>
  </div>
  ${noticeBarHtml()}
  <div class="toolbar card-lite">
    <div class="searchbox">${icon('search')}<input class="input" id="dir-q" type="search" placeholder="이름, 부서, 직분, 기도제목으로 찾기" value="${esc(state.dirQ)}" aria-label="교인 검색" autocomplete="off"></div>
    <div class="chips" id="dir-chips" role="group" aria-label="부서 선택">
      ${depts.map((dp) => `<button type="button" class="chip${state.dirDept === dp ? ' active' : ''}" data-action="dir-dept" data-dept="${esc(dp)}" aria-pressed="${state.dirDept === dp}">${esc(dp)}</button>`).join('')}
    </div>
  </div>
  <div class="list-meta" id="dir-meta"></div>
  <div id="dir-list" class="dir-grid"></div>`;
}

function filteredDirectory() {
  const q = state.dirQ.trim().toLowerCase();
  return state.directory.filter((m) => {
    if (state.dirDept !== '전체' && m.department !== state.dirDept) return false;
    if (!q) return true;
    const hay = [m.name, m.position, m.department, m.phone, m.address, m.family, m.prayer_request].filter(Boolean).join(' ').toLowerCase();
    return hay.includes(q);
  }).sort((a, b) => departments().indexOf(a.department) - departments().indexOf(b.department)
    || positions().indexOf(a.position) - positions().indexOf(b.position)
    || String(a.name).localeCompare(String(b.name), 'ko'));
}

/* ------------------------------------------------------------------ 가족관계 이름 링크 */
// 가족관계 문자열(예: "배우자(박미라) 자녀(최선우)") 안에서 등록된 교인 이름을 찾아
// 그 교인의 상세 모달로 바로 이동하는 버튼으로 바꾼다. 교적에 없는 이름은 일반 텍스트로 남긴다.
const FAMILY_PARTICLES = ['에게서', '한테서', '에게', '한테', '께서', '부터', '까지', '보다', '처럼', '같이', '하고', '이랑', '께', '와', '과', '은', '는', '이', '가', '을', '를', '의', '에', '도', '만', '님', '씨', '네', '랑'];

function myMemberId() { return (state.myMember && state.myMember.id) || ''; }

function isFamilyWordChar(ch) {
  return !!ch && /[0-9A-Za-z\u3131-\u318E\uAC00-\uD7A3]/.test(ch);
}

// 성도 화면(공개)은 승인된 교인 수첩 목록, 교역자 상세는 전체 교적 목록에서 찾는다.
function familyCandidates(mode) {
  return mode === 'admin' ? (state.members || []) : (state.directory || []);
}

// 이름이 낱말 경계에서 정확히 나타나는 위치만 찾는다(긴 이름 우선, 괄호·조사 허용).
function findFamilyNameHits(text, names) {
  const sorted = names.slice().sort((a, b) => b.length - a.length);
  const hits = [];
  let i = 0;
  while (i < text.length) {
    let hit = null;
    for (const name of sorted) {
      if (!name || name.length < 2 || !text.startsWith(name, i)) continue;
      if (i > 0 && isFamilyWordChar(text[i - 1])) continue;
      const end = i + name.length;
      let ok = end >= text.length || !isFamilyWordChar(text[end]);
      if (!ok) {
        // 이름 뒤에 붙은 조사(한두 개까지: ‘박미라와’, ‘하준이는’)는 이름에 포함하지 않고 통과시킨다.
        let pos = end;
        for (let step = 0; step < 2 && !ok; step++) {
          let moved = false;
          for (const p of FAMILY_PARTICLES) {
            if (!text.startsWith(p, pos)) continue;
            pos += p.length;
            moved = true;
            if (pos >= text.length || !isFamilyWordChar(text[pos])) ok = true;
            break;
          }
          if (!moved) break;
        }
      }
      if (!ok) continue;
      hit = { name, start: i, end };
      break;
    }
    if (hit) { hits.push(hit); i = hit.end; }
    else i += 1;
  }
  return hits;
}

function familyHtml(family, opts = {}) {
  const text = String(family == null ? '' : family);
  if (!text) return '';
  const mode = opts.mode === 'admin' ? 'admin' : 'public';
  const selfId = opts.selfId != null ? opts.selfId : myMemberId();
  const byName = new Map();
  for (const m of familyCandidates(mode)) {
    if (!m || !m.name) continue;
    if (selfId && m.id === selfId) continue; // 본인은 제외
    const nm = String(m.name).trim();
    if (nm.length < 2) continue;
    if (!byName.has(nm)) byName.set(nm, []);
    byName.get(nm).push(m);
  }
  const hits = findFamilyNameHits(text, Array.from(byName.keys()));
  if (!hits.length) return esc(text);
  let html = '';
  let cursor = 0;
  for (const hit of hits) {
    const list = byName.get(hit.name) || [];
    html += esc(text.slice(cursor, hit.start));
    if (list.length === 1) {
      html += `<button type="button" class="fam-link" data-action="open-family-member" data-mode="${mode}" data-id="${esc(list[0].id)}" aria-label="${esc(hit.name)} 교적 보기">${esc(hit.name)}${icon('chevron-right')}</button>`;
    } else if (list.length > 1) {
      html += `<button type="button" class="fam-link multi" data-action="pick-family-member" data-mode="${mode}" data-name="${esc(hit.name)}" data-self="${esc(selfId)}" aria-label="${esc(hit.name)} 같은 이름 ${list.length}명 중 선택">${esc(hit.name)}<span class="fam-count" aria-hidden="true">${list.length}</span></button>`;
    } else {
      html += esc(hit.name);
    }
    cursor = hit.end;
  }
  html += esc(text.slice(cursor));
  return html;
}

function openFamilyPicker(name, mode, selfId) {
  const wmode = mode === 'admin' ? 'admin' : 'public';
  const sid = selfId != null ? selfId : myMemberId();
  const list = familyCandidates(wmode).filter((m) => m && String(m.name || '').trim() === name && (!sid || m.id !== sid));
  if (!list.length) { toast('해당 이름의 교적을 찾을 수 없어요.', 'error'); return; }
  if (list.length === 1) { if (wmode === 'admin') openAdminModal(list[0].id); else openPublicModal(list[0].id); return; }
  const prev = document.querySelector('#modal-root .modal');
  state.familyBack = (prev && prev.dataset.memberId) ? { mode: prev.dataset.mode === 'admin' ? 'admin' : 'public', id: prev.dataset.memberId } : null;
  const rowsHtml = list.map((m) => `<button type="button" class="fampick-row" data-action="open-family-member" data-mode="${wmode}" data-id="${esc(m.id)}" aria-label="${esc(m.name)} ${esc(m.department)} ${esc(m.position)} 교적 보기">
      <span class="avatar sm">${avatarInner(m)}</span>
      <span class="fampick-main">
        <span class="fampick-name">${esc(m.name)}${wmode === 'admin' && m.is_approved === false ? '<span class="status wait small">승인 대기</span>' : ''}</span>
        <span class="mcard-meta"><span class="badge pos">${esc(m.position)}</span><span class="badge dept">${esc(m.department)}</span></span>
      </span>
      ${icon('chevron-right', 'fampick-go')}
    </button>`).join('');
  openModal(`<div class="modal-overlay">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-head">
        <h2 class="modal-title" id="modal-title">같은 이름의 교인</h2>
        <button type="button" class="iconbtn" data-action="close-modal" aria-label="닫기">${icon('x')}</button>
      </div>
      <div class="modal-body">
        <p class="hint">‘${esc(name)}’ 이름의 교인이 <b>${list.length}명</b> 있어요. 찾는 분을 선택하면 교적이 열려요.</p>
        <div class="fampick-list">${rowsHtml}</div>
      </div>
      <div class="modal-foot modal-foot-wrap">
        ${state.familyBack ? `<button type="button" class="btn btn-ghost btn-sm" data-action="family-back">${icon('chevron-right', 'back-ic')}이전 교적</button>` : ''}
        <button type="button" class="btn btn-ghost btn-sm" data-action="close-modal">닫기</button>
      </div>
    </div>
  </div>`);
}

function directoryCard(m) {
  const rows = [];
  const row = (ic, html) => `<div class="mrow">${icon(ic)}<span>${html}</span></div>`;
  // 카드 전체(article)를 누르면 상세 모달이 열리고, 키보드 포커스는 머리 부분 버튼(.mcard-open)이 맡는다.
  // 카드 안의 가족 이름 버튼은 각자 data-action="open-family-member" 로 그 가족의 교적을 연다.
  if (m.phone) rows.push(row('phone', `<span class="tel-text">${esc(m.phone)}</span>`));
  if (m.birth_date) rows.push(row('cake', esc(fmtBirth(m.birth_date, m.birth_calendar))));
  if (m.address) rows.push(row('pin', esc(m.address)));
  if (m.family) rows.push(row('users', familyHtml(m.family, { mode: 'public' })));
  const faith = [m.faith_status, m.registered_date ? '등록 ' + fmtDot(m.registered_date) : ''].filter(Boolean).join(' · ');
  if (faith) rows.push(row('shield', esc(faith)));
  const hasBody = rows.length || m.prayer_request;
  return `<article class="mcard" data-action="open-public" data-id="${esc(m.id)}">
    <button type="button" class="mcard-head mcard-open" data-action="open-public" data-id="${esc(m.id)}" aria-label="${esc(m.name)} 교적 자세히 보기">
      <span class="avatar">${avatarInner(m)}</span>
      <span class="mcard-title">
        <span class="mcard-name">${esc(m.name)}</span>
        <span class="mcard-meta"><span class="badge pos">${esc(m.position)}</span><span class="badge dept">${esc(m.department)}</span></span>
      </span>
    </button>
    ${rows.length ? `<div class="mcard-rows">${rows.join('')}</div>` : ''}
    ${m.prayer_request ? `<div class="prayer-quote">${icon('heart')}<div><span class="pq-label">기도제목</span><p>${esc(m.prayer_request)}</p></div></div>` : ''}
    ${!hasBody ? `<div class="muted-note">아직 공개한 정보가 없어요</div>` : ''}
  </article>`;
}

function updateDirList() {
  const list = document.getElementById('dir-list');
  if (!list) return;
  const meta = document.getElementById('dir-meta');
  if (state.directory.length === 0) {
    if (meta) meta.innerHTML = '';
    const cta = state.role === 'admin'
      ? `<button type="button" class="btn btn-primary" data-action="admin-new">${icon('plus')}첫 교인 등록하기</button>`
      : `<button type="button" class="btn btn-primary" data-action="go-me">${icon('user')}내 교적 등록하기</button>`;
    list.innerHTML = `<div class="empty card-lite">
      <div class="empty-ic">${icon('book')}</div>
      <h2>아직 등록된 교인이 없어요</h2>
      <p>첫 교적이 등록되면 이곳에 우리 교회 가족이 보이기 시작해요.</p>
      ${cta}
    </div>`;
    return;
  }
  const items = filteredDirectory();
  if (meta) meta.innerHTML = `<span>전체 <b>${state.directory.length}</b>명</span><span>지금 보이는 교인 <b>${items.length}</b>명</span>`;
  if (items.length === 0) {
    list.innerHTML = `<div class="empty card-lite">
      <div class="empty-ic">${icon('search')}</div>
      <h2>검색 결과가 없어요</h2>
      <p>다른 이름이나 부서로 찾아보세요.</p>
      <button type="button" class="btn btn-ghost" data-action="dir-clear">검색 비우기</button>
    </div>`;
    return;
  }
  list.innerHTML = items.map(directoryCard).join('');
}

function detailRow(ic, label, valueHtml) {
  return `<div class="drow"><span class="drow-ic">${icon(ic)}</span><div class="drow-body"><div class="drow-label">${label}</div><div class="drow-val">${valueHtml}</div></div></div>`;
}

/* 연락처 버튼 세트(전화·문자·번호 복사) — tel:/sms: 는 하이픈·공백을 뺀 숫자만 쓴다. */
function phoneDigits(v) {
  return String(v == null ? '' : v).replace(/[^0-9]/g, '');
}

function contactActionsHtml(phone) {
  const raw = String(phone == null ? '' : phone).trim();
  const digits = phoneDigits(raw);
  if (!digits) return '';
  return `<div class="contact-actions" role="group" aria-label="연락처 바로 연결">
    <a class="btn btn-primary contact-btn" href="tel:${digits}" aria-label="${esc(raw)}로 전화 걸기">${icon('phone')}<span>전화</span></a>
    <a class="btn btn-navy contact-btn" href="sms:${digits}" aria-label="${esc(raw)}로 문자 보내기">${icon('message')}<span>문자</span></a>
    <button type="button" class="btn btn-ghost contact-btn" data-action="copy-phone" data-phone="${esc(raw)}" aria-label="${esc(raw)} 전화번호 복사">${icon('copy')}<span>번호 복사</span></button>
  </div>`;
}

async function copyText(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (err) { /* 아래 execCommand 폴백으로 이어서 시도 */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch (err) {
    return false;
  }
}

async function copyPhone(btn) {
  const phone = btn && btn.dataset ? btn.dataset.phone : '';
  if (!phone) return;
  const ok = await copyText(phone);
  if (ok) toast('전화번호를 복사했어요.', 'ok');
  else toast('복사가 안 되면 번호를 길게 눌러 직접 복사해 주세요.', 'error');
}

function publicDetailHtml(m) {
  const rows = [];
  if (m.phone) rows.push(detailRow('phone', '연락처', `<span class="tel-text">${esc(m.phone)}</span>`));
  if (m.birth_date) rows.push(detailRow('cake', '생년월일', esc(fmtBirth(m.birth_date, m.birth_calendar))));
  if (m.address) rows.push(detailRow('pin', '주소', esc(m.address)));
  if (m.family) rows.push(detailRow('users', '가족관계', familyHtml(m.family, { mode: 'public' })));
  const faith = [m.faith_status, m.registered_date ? '등록 ' + fmtDot(m.registered_date) : ''].filter(Boolean).join(' · ');
  if (faith) rows.push(detailRow('shield', '신앙 · 등록', esc(faith)));
  return `${rows.length ? `<div class="drows">${rows.join('')}</div>` : ''}
    ${m.prayer_request ? `<div class="prayer-quote big">${icon('heart')}<div><span class="pq-label">기도제목</span><p>${esc(m.prayer_request)}</p></div></div>` : ''}
    ${!rows.length && !m.prayer_request ? `<p class="empty-note">아직 공개로 설정한 정보가 없어요.</p>` : ''}
    <p class="dnote">${icon('lock')}<span>‘교역자만 보기’로 설정한 항목은 여기에 보이지 않아요.</span></p>`;
}

function openPublicModal(id) {
  const m = state.directory.find((x) => x.id === id);
  if (!m) return;
  openModal(`<div class="modal-overlay">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" data-member-id="${esc(m.id)}" data-mode="public">
      <div class="modal-head">
        <h2 class="modal-title" id="modal-title">교적 카드</h2>
        <button type="button" class="iconbtn" data-action="close-modal" aria-label="닫기">${icon('x')}</button>
      </div>
      <div class="modal-body">
        <div class="dhead">
          <div class="avatar xl">${avatarInner(m)}</div>
          <div>
            <div class="dhead-name">${esc(m.name)}</div>
            <div class="mcard-meta"><span class="badge pos">${esc(m.position)}</span><span class="badge dept">${esc(m.department)}</span></div>
          </div>
        </div>
        ${m.phone ? contactActionsHtml(m.phone) : ''}
        ${publicDetailHtml(m)}
      </div>
      <div class="modal-foot"><button type="button" class="btn btn-ghost btn-block" data-action="close-modal">닫기</button></div>
    </div>
  </div>`);
}

/* ------------------------------------------------------------------ 내 교적 */
function ensureMeDraft() {
  if (!state.meDraft) state.meDraft = state.myMember ? clone(state.myMember) : blankMember();
}

function meHtml() {
  const m = state.myMember;
  const d = state.meDraft;
  const who = state.session.user.name;
  const head = m ? `
    <div class="page-head">
      <div>
        <h1 class="page-title">내 교적</h1>
        <p class="page-sub">내 정보를 직접 입력하고, 항목마다 공개 범위를 골라요.</p>
      </div>
    </div>
    <div class="me-hero card">
      <div class="avatar lg">${avatarInner(m)}</div>
      <div class="me-hero-text">
        <div class="me-name">${esc(m.name)}</div>
        <div class="mcard-meta"><span class="badge pos">${esc(m.position)}</span><span class="badge dept">${esc(m.department)}</span></div>
        <div class="me-status">${m.is_approved
          ? `<span class="status ok">${icon('check')}교인 수첩에 공개 중</span>`
          : `<span class="status wait">${icon('clock')}교역자 승인 대기 중</span>`}</div>
      </div>
    </div>
    ${!m.is_approved ? `<div class="notice wait">${icon('clock')}<div><b>아직 승인 전이에요.</b><br>교역자가 승인하면 교인 수첩에 내 카드가 나타나요. 그동안에도 내 교적은 자유롭게 고칠 수 있어요.</div></div>` : ''}
  ` : `
    <div class="page-head">
      <div>
        <h1 class="page-title">내 교적</h1>
        <p class="page-sub">우리 교회 가족이 되어 주셔서 감사해요.</p>
      </div>
    </div>
    <div class="welcome card">
      <div class="welcome-ic">${icon('user')}</div>
      <h2>아직 내 교적이 없어요</h2>
      <p>${esc(who)} 님의 정보를 아래에 입력해 주세요. <b>저장하면 교역자 승인 후</b> 교인 수첩에 보여요.</p>
    </div>
  `;
  return `${head}
    <form id="me-form" class="me-form" novalidate autocomplete="off">
      <div class="form-error" role="alert" hidden></div>
      ${memberFormHtml(d, 'me')}
      <div class="notice privacy">${icon('shield')}<div><b>교역자 열람 안내</b><br>‘교역자만 보기’로 고른 항목은 다른 성도에게 보이지 않아요. 다만 목사님·교역자(관리자)는 심방과 돌봄을 위해 비공개 항목도 열람할 수 있어요. 공개 범위는 언제든 바꿀 수 있어요.</div></div>
      <div class="save-bar"><button type="submit" class="btn btn-primary btn-save">${m ? '내 교적 저장하기' : '내 교적 등록하기'}</button></div>
    </form>`;
}

async function saveMe(ev) {
  ev.preventDefault();
  const form = ev.target;
  const errEl = form.querySelector('.form-error');
  if (errEl) errEl.hidden = true;
  const payload = readMemberForm('me');
  if (!payload.name) { formError(form, '이름을 입력해 주세요.'); const el = document.getElementById('f-name'); if (el) el.focus(); return; }
  const firstTime = !state.myMember;
  const btn = form.querySelector('button[type="submit"]');
  setBusy(btn, true, '저장 중…');
  try {
    const saved = await state.store.saveMyMember(payload);
    state.myMember = clone(saved);
    state.meDraft = clone(saved);
    state.directory = await state.store.listDirectory();
    if (state.role === 'admin') state.members = await state.store.listAllMembers();
    renderApp();
    if (firstTime) toast('교적을 등록했어요! 교역자 승인 후 교인 수첩에 보여요.', 'ok');
    else toast('내 교적을 저장했어요.', 'ok');
  } catch (err) {
    setBusy(btn, false);
    formError(form, '저장하지 못했어요: ' + friendly(err));
  }
}

/* ------------------------------------------------------------------ 교인 관리 (교역자) */
function adminMembersHtml() {
  const all = state.members || [];
  const pending = all.filter((m) => !m.is_approved);
  const approved = all.filter((m) => m.is_approved);
  return `
  <div class="page-head">
    <div>
      <h1 class="page-title">교인 관리</h1>
      <p class="page-sub">교적 전체를 열람·등록·수정할 수 있어요. 비공개 항목도 교역자는 볼 수 있어요.</p>
    </div>
    <div class="head-actions">
      <button type="button" class="btn btn-ghost btn-head" data-action="invite-info">${icon('link')}성도 초대 안내</button>
      <button type="button" class="btn btn-primary btn-head" data-action="admin-new">${icon('plus')}새 교인 등록</button>
    </div>
  </div>
  <div class="stat-row">
    <div class="stat card-lite"><span class="stat-num">${all.length}</span><span class="stat-label">전체 교적</span></div>
    <div class="stat card-lite"><span class="stat-num">${approved.length}</span><span class="stat-label">승인됨</span></div>
    <div class="stat card-lite${pending.length ? ' warn' : ''}"><span class="stat-num">${pending.length}</span><span class="stat-label">승인 대기</span></div>
  </div>
  ${pending.length ? `<section class="pending-box card">
    <h2 class="sec-title">${icon('clock')}승인 대기 중 <span class="count-badge">${pending.length}</span></h2>
    <p class="sec-desc">성도가 직접 등록한 교적이에요. 승인하면 교인 수첩에 보여요.</p>
    <div class="pending-list">${pending.map(pendingRow).join('')}</div>
  </section>` : ''}
  <div class="toolbar card-lite">
    <div class="searchbox">${icon('search')}<input class="input" id="adm-q" type="search" placeholder="이름, 연락처, 주소, 기도제목으로 찾기" value="${esc(state.admQ)}" aria-label="교인 검색" autocomplete="off"></div>
    <div class="chips" id="adm-chips" role="group" aria-label="부서 선택">
      ${['전체'].concat(departments()).map((dp) => `<button type="button" class="chip${state.admDept === dp ? ' active' : ''}" data-action="adm-dept" data-dept="${esc(dp)}" aria-pressed="${state.admDept === dp}">${esc(dp)}</button>`).join('')}
    </div>
    <div class="filter-row">
      <label class="sr-only" for="adm-pos">직분</label>
      <select class="select select-sm" id="adm-pos">${['전체'].concat(positions()).map((p) => `<option value="${esc(p)}"${state.admPos === p ? ' selected' : ''}>${p === '전체' ? '직분 전체' : esc(p)}</option>`).join('')}</select>
      <span class="list-count" id="adm-meta"></span>
    </div>
  </div>
  <div id="adm-list" class="alist"></div>`;
}

function pendingRow(m) {
  return `<div class="prow">
    <div class="avatar sm">${avatarInner(m)}</div>
    <div class="prow-info">
      <div class="prow-name">${esc(m.name)} <span class="badge dept">${esc(m.department)}</span> <span class="badge pos">${esc(m.position)}</span></div>
      <div class="prow-sub">${esc(m.phone || '연락처 없음')}${m.registered_date ? ' · 등록 ' + fmtDot(m.registered_date) : ''}</div>
    </div>
    <div class="prow-actions">
      <button type="button" class="btn btn-primary btn-sm" data-action="admin-approve" data-id="${esc(m.id)}">${icon('check')}승인</button>
      <button type="button" class="btn btn-ghost btn-sm" data-action="admin-open" data-id="${esc(m.id)}">보기</button>
    </div>
  </div>`;
}

function filteredAdmin() {
  const q = state.admQ.trim().toLowerCase();
  return (state.members || []).filter((m) => {
    if (!m.is_approved) return false;
    if (state.admDept !== '전체' && m.department !== state.admDept) return false;
    if (state.admPos !== '전체' && m.position !== state.admPos) return false;
    if (!q) return true;
    const hay = [m.name, m.position, m.department, m.phone, m.address, m.family, m.prayer_request, m.birth_date].filter(Boolean).join(' ').toLowerCase();
    return hay.includes(q);
  }).sort((a, b) => departments().indexOf(a.department) - departments().indexOf(b.department)
    || positions().indexOf(a.position) - positions().indexOf(b.position)
    || String(a.name).localeCompare(String(b.name), 'ko'));
}

function adminRow(m) {
  const hidden = VIS_FIELDS.filter((f) => !m[f.flag]).length;
  const pub = VIS_FIELDS.length - hidden;
  return `<button type="button" class="arow" data-action="admin-open" data-id="${esc(m.id)}">
    <div class="avatar">${avatarInner(m)}</div>
    <div class="arow-main">
      <div class="arow-name">${esc(m.name)} <span class="badge pos">${esc(m.position)}</span> <span class="badge dept">${esc(m.department)}</span></div>
      <div class="arow-sub">${esc(m.phone || '연락처 없음')}</div>
      <div class="arow-tags"><span class="tag pub">${icon('globe')}공개 ${pub}</span><span class="tag priv">${icon('lock')}비공개 ${hidden}</span></div>
    </div>
    ${icon('chevron-right', 'arow-go')}
  </button>`;
}

function updateAdminList() {
  const list = document.getElementById('adm-list');
  if (!list) return;
  const meta = document.getElementById('adm-meta');
  const items = filteredAdmin();
  if (meta) meta.textContent = `${items.length}명 보임`;
  if (items.length === 0) {
    list.innerHTML = `<div class="empty card-lite">
      <div class="empty-ic">${icon('users')}</div>
      <h2>${(state.members || []).some((m) => m.is_approved) ? '조건에 맞는 교인이 없어요' : '아직 등록된 교인이 없어요'}</h2>
      <p>${(state.members || []).some((m) => m.is_approved) ? '검색어나 필터를 바꿔 보세요.' : '‘새 교인 등록’으로 첫 교적을 만들어 보세요.'}</p>
    </div>`;
    return;
  }
  list.innerHTML = items.map(adminRow).join('');
}

function visBadge(pub) {
  return `<span class="vis-tag ${pub ? 'pub' : 'priv'}">${pub ? icon('globe') + '전체 공개' : icon('lock') + '교역자만'}</span>`;
}
function adminFieldRow(ic, label, value, isPublic, valueHtml) {
  return `<div class="adrow">
    <span class="drow-ic">${icon(ic)}</span>
    <div class="drow-body">
      <div class="adrow-top"><span class="drow-label">${label}</span>${visBadge(isPublic)}</div>
      <div class="drow-val">${valueHtml || (value ? esc(value) : '<span class="unset">미입력</span>')}</div>
    </div>
  </div>`;
}
function adminDetailHtml(m) {
  const birth = m.birth_date ? fmtBirth(m.birth_date, m.birth_calendar) : '';
  const faith = [m.faith_status, m.registered_date ? '등록 ' + fmtDot(m.registered_date) : ''].filter(Boolean).join(' · ');
  return `
    <div class="drows">
      ${adminFieldRow('phone', '연락처', m.phone, m.phone_public)}
      ${adminFieldRow('cake', '생년월일', birth, m.birth_public)}
      ${adminFieldRow('pin', '주소', m.address, m.address_public)}
      ${adminFieldRow('users', '가족관계', m.family, m.family_public, familyHtml(m.family, { mode: 'admin' }))}
      ${adminFieldRow('shield', '신앙 · 등록', faith, m.faith_public)}
      ${adminFieldRow('heart', '기도제목', m.prayer_request, m.prayer_public)}
    </div>
    <p class="dnote">${icon('lock')}<span>여기 보이는 비공개 항목은 교역자(관리자)만 볼 수 있어요. 성도 화면·교인 수첩에는 보이지 않아요.</span></p>`;
}

function openInviteModal() {
  const url = location.origin + location.pathname;
  const msg = `[${churchName()} 교적부]\n${inviteMessage()}\n${url}`;
  openModal(`<div class="modal-overlay">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-head">
        <h2 class="modal-title" id="modal-title">성도 초대 안내</h2>
        <button type="button" class="iconbtn" data-action="close-modal" aria-label="닫기">${icon('x')}</button>
      </div>
      <div class="modal-body">
        <div class="invite-welcome">
          <img class="invite-photo" src="assets/church-welcome.jpg" alt="라온성은교회 건물 외관" width="84" height="62" decoding="async">
          <div class="invite-welcome-text">
            <b>라온성은교회 교적부</b>
            <span>성도님께 아래 주소와 안내 문구를 그대로 보내 드려요.</span>
          </div>
        </div>
        <div class="notice privacy">${icon('link')}<div><b>이렇게 안내해 주세요</b><br>성도님께 주소를 보내 드리면, 성도님이 직접 회원가입하고 <b>내 교적</b>에 정보와 기도제목을 입력할 수 있어요. 입력한 교적은 <b>교역자 승인</b> 후 교인 수첩에 보여요.</div></div>
        ${state.isDemo ? `<div class="notice wait">${icon('clock')}<div>지금은 미리보기(데모) 주소예요. Supabase와 GitHub Pages를 연결한 뒤에는 실제 배포 주소를 알려 주세요.</div></div>` : ''}
        <div class="field">
          <label class="field-label" for="invite-url">교적부 주소</label>
          <div class="copy-row">
            <input class="input" id="invite-url" type="text" readonly value="${esc(url)}">
            <button type="button" class="btn btn-soft" data-action="copy-field" data-target="invite-url">${icon('copy')}복사</button>
          </div>
        </div>
        <div class="field">
          <label class="field-label" for="invite-msg">함께 보낼 안내 문구</label>
          <textarea class="textarea" id="invite-msg" rows="5" readonly>${esc(msg)}</textarea>
          <button type="button" class="btn btn-ghost btn-sm" data-action="copy-field" data-target="invite-msg">${icon('copy')}문구 복사</button>
        </div>
        <p class="hint">카카오톡·문자에 붙여넣어 보내시면 돼요. 성도님이 가입할 때 이메일 인증이 켜져 있으면 받은편지함의 확인 메일을 눌러야 해요.</p>
      </div>
      <div class="modal-foot"><button type="button" class="btn btn-ghost btn-block" data-action="close-modal">닫기</button></div>
    </div>
  </div>`);
}

async function copyField(id) {
  const el = document.getElementById(id);
  if (!el) return;
  try {
    await navigator.clipboard.writeText(el.value);
    toast('복사했어요. 붙여넣어 보내 주세요.', 'ok');
  } catch (err) {
    try { el.focus(); el.select(); const ok = document.execCommand('copy'); toast(ok ? '복사했어요.' : '복사가 안 되면 길게 눌러 직접 복사해 주세요.'); }
    catch (e2) { toast('복사가 안 되면 길게 눌러 직접 복사해 주세요.'); }
  }
}

function openAdminModal(id) {
  const m = (state.members || []).find((x) => x.id === id);
  if (!m) return;
  openModal(`<div class="modal-overlay">
    <div class="modal modal-tall" role="dialog" aria-modal="true" aria-labelledby="modal-title" data-member-id="${esc(m.id)}" data-mode="admin">
      <div class="modal-head">
        <h2 class="modal-title" id="modal-title">교적 상세</h2>
        <button type="button" class="iconbtn" data-action="close-modal" aria-label="닫기">${icon('x')}</button>
      </div>
      <div class="modal-body">
        <div class="dhead">
          <div class="avatar xl">${avatarInner(m)}${m.photo_url && !m.photo_public ? '<span class="avatar-lock" title="사진 비공개">' + icon('lock') + '</span>' : ''}</div>
          <div>
            <div class="dhead-name">${esc(m.name)} ${m.is_approved ? '' : '<span class="status wait small">' + icon('clock') + '승인 대기</span>'}</div>
            <div class="mcard-meta"><span class="badge pos">${esc(m.position)}</span><span class="badge dept">${esc(m.department)}</span></div>
          </div>
        </div>
        ${m.is_approved ? '' : `<div class="notice wait">${icon('clock')}<div><b>성도가 직접 등록한 교적이에요.</b><br>승인하면 교인 수첩에 보여요.</div></div>`}
        ${m.phone ? contactActionsHtml(m.phone) : ''}
        ${adminDetailHtml(m)}
      </div>
      <div class="modal-foot modal-foot-wrap">
        ${m.is_approved ? '' : `<button type="button" class="btn btn-primary btn-sm" data-action="admin-approve" data-id="${esc(m.id)}">${icon('check')}승인</button>`}
        <button type="button" class="btn btn-ghost btn-sm" data-action="vis-new" data-member-id="${esc(m.id)}">${icon('heart')}심방 기록</button>
        <button type="button" class="btn btn-soft btn-sm" data-action="admin-edit" data-id="${esc(m.id)}">${icon('edit')}수정</button>
        <button type="button" class="btn btn-danger btn-sm" data-action="admin-delete" data-id="${esc(m.id)}">${icon('trash')}삭제</button>
      </div>
    </div>
  </div>`);
}

function openAdminForm(id) {
  const m = id ? (state.members || []).find((x) => x.id === id) : null;
  state.adminDraft = m ? clone(m) : blankMember();
  state.adminEditId = m ? m.id : null;
  openModal(`<div class="modal-overlay">
    <div class="modal modal-tall" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-head">
        <h2 class="modal-title" id="modal-title">${m ? '교적 수정' : '새 교인 등록'}</h2>
        <button type="button" class="iconbtn" data-action="close-modal" aria-label="닫기">${icon('x')}</button>
      </div>
      <form id="admin-form" class="modal-form" novalidate autocomplete="off">
        <div class="modal-body">
          <div class="form-error" role="alert" hidden></div>
          ${m ? '' : `<p class="hint">교역자가 직접 등록한 교적은 바로 승인 상태가 돼요.</p>`}
          ${memberFormHtml(state.adminDraft, 'admin')}
        </div>
        <div class="modal-foot">
          <button type="button" class="btn btn-ghost btn-grow" data-action="close-modal">취소</button>
          <button type="submit" class="btn btn-primary btn-grow">${m ? '수정 저장' : '교인 등록'}</button>
        </div>
      </form>
    </div>
  </div>`);
  const form = document.getElementById('admin-form');
  if (form) form.addEventListener('submit', saveAdminForm);
}

async function saveAdminForm(ev) {
  ev.preventDefault();
  const form = ev.target;
  const errEl = form.querySelector('.form-error');
  if (errEl) errEl.hidden = true;
  const payload = readMemberForm('admin');
  if (!payload.name) { formError(form, '이름을 입력해 주세요.'); return; }
  const id = state.adminEditId;
  const btn = form.querySelector('button[type="submit"]');
  setBusy(btn, true, '저장 중…');
  try {
    if (id) await state.store.updateMember(id, payload);
    else await state.store.createMember(payload);
    closeModal();
    await refreshAdminData();
    renderView();
    toast(id ? '교적을 수정했어요.' : `${payload.name} 님의 교적을 등록했어요.`, 'ok');
  } catch (err) {
    setBusy(btn, false);
    formError(form, '저장하지 못했어요: ' + friendly(err));
  }
}

async function approveMemberFlow(id) {
  const m = (state.members || []).find((x) => x.id === id);
  if (!m) return;
  const btn = document.querySelector(`[data-action="admin-approve"][data-id="${id}"]`);
  setBusy(btn, true, '승인 중…');
  try {
    await state.store.approveMember(id);
    await refreshAdminData();
    closeModal();
    renderView();
    toast(`${m.name} 님의 교적을 승인했어요. 이제 교인 수첩에 보여요.`, 'ok');
  } catch (err) {
    setBusy(btn, false);
    toast('승인하지 못했어요: ' + friendly(err), 'error');
  }
}

async function deleteMemberFlow(id) {
  const m = (state.members || []).find((x) => x.id === id);
  if (!m) return;
  const ok = await confirmDialog({
    title: '교적을 삭제할까요?',
    message: `<b>${esc(m.name)}</b> 님의 교적을 삭제해요. 출석 기록도 함께 사라지고, 심방 기록은 이름만 남아요. 되돌릴 수 없어요.`,
    confirmLabel: '삭제',
    danger: true
  });
  if (!ok) return;
  try {
    await state.store.deleteMember(id);
    await refreshAdminData();
    renderView();
    toast('교적을 삭제했어요.');
  } catch (err) {
    toast('삭제하지 못했어요: ' + friendly(err), 'error');
  }
}

/* ------------------------------------------------------------------ 심방 기록 */
function visitationsHtml() {
  return `
  <div class="page-head">
    <div>
      <h1 class="page-title">심방 기록</h1>
      <p class="page-sub">심방 내용과 후속 기도제목을 기록해요.</p>
    </div>
    <button type="button" class="btn btn-primary btn-head" data-action="vis-new">${icon('plus')}새 심방 기록</button>
  </div>
  <div class="notice lock">${icon('lock')}<div><b>교역자 전용 기록이에요.</b><br>심방 기록은 일반 성도 화면에 표시되지 않고, 데이터베이스에서도 교역자만 열람할 수 있도록 잠겨 있어요.</div></div>
  <div class="toolbar card-lite">
    <div class="searchbox">${icon('search')}<input class="input" id="vis-q" type="search" placeholder="성도 이름, 심방자, 내용으로 찾기" value="${esc(state.visQ)}" aria-label="심방 기록 검색" autocomplete="off"></div>
  </div>
  <div id="vis-list" class="vlist"></div>`;
}

function filteredVisitations() {
  const q = state.visQ.trim().toLowerCase();
  return (state.visitations || []).filter((v) => {
    if (!q) return true;
    const hay = [v.member_name, v.visitor, v.visit_type, v.content, v.follow_up_prayer, v.visit_date].filter(Boolean).join(' ').toLowerCase();
    return hay.includes(q);
  });
}

function visitationCard(v) {
  const [y, m, d] = String(v.visit_date || '').split('-');
  return `<article class="vcard card">
    <div class="vcard-top">
      <div class="vdate"><span class="vdate-md">${esc(m)}.${esc(d)}</span><span class="vdate-y">${esc(y)}</span></div>
      <div class="vhead">
        <div class="vmember">${esc(v.member_name)}</div>
        <div class="vmeta"><span class="badge pos">${esc(v.visit_type)}</span><span class="vby">${icon('user')}심방자 ${esc(v.visitor)}</span></div>
      </div>
      <div class="vactions">
        <button type="button" class="iconbtn sm" data-action="vis-edit" data-id="${esc(v.id)}" aria-label="심방 기록 수정">${icon('edit')}</button>
        <button type="button" class="iconbtn sm danger" data-action="vis-delete" data-id="${esc(v.id)}" aria-label="심방 기록 삭제">${icon('trash')}</button>
      </div>
    </div>
    <p class="vcontent">${esc(v.content)}</p>
    ${v.follow_up_prayer ? `<div class="prayer-quote">${icon('heart')}<div><span class="pq-label">후속 기도제목</span><p>${esc(v.follow_up_prayer)}</p></div></div>` : ''}
  </article>`;
}

function updateVisList() {
  const list = document.getElementById('vis-list');
  if (!list) return;
  const all = state.visitations || [];
  if (all.length === 0) {
    list.innerHTML = `<div class="empty card-lite">
      <div class="empty-ic">${icon('heart')}</div>
      <h2>아직 심방 기록이 없어요</h2>
      <p>첫 심방을 기록해 보세요. 날짜·심방자·내용과 후속 기도제목을 남길 수 있어요.</p>
      <button type="button" class="btn btn-primary" data-action="vis-new">${icon('plus')}새 심방 기록</button>
    </div>`;
    return;
  }
  const items = filteredVisitations();
  if (items.length === 0) {
    list.innerHTML = `<div class="empty card-lite"><div class="empty-ic">${icon('search')}</div><h2>검색 결과가 없어요</h2><p>다른 이름이나 내용으로 찾아보세요.</p></div>`;
    return;
  }
  list.innerHTML = items.map(visitationCard).join('');
}

function openVisitationForm(opts = {}) {
  const v = opts.visit || null;
  const members = (state.members || []).slice().sort((a, b) => departments().indexOf(a.department) - departments().indexOf(b.department)
    || String(a.name).localeCompare(String(b.name), 'ko'));
  const presetId = opts.memberId || (v ? v.member_id : '');
  const lastVisitor = (() => { try { return localStorage.getItem('raon_last_visitor') || ''; } catch (e) { return ''; } })();
  const defaultVisitor = v ? v.visitor : (lastVisitor || (state.myMember ? state.myMember.name : state.session.user.name));
  const keepOption = v && !v.member_id ? `<option value="__keep" selected>${esc(v.member_name)} (삭제된 교적)</option>` : '';
  const options = `<option value="">성도를 선택하세요</option>${keepOption}` + members.map((m) => `<option value="${esc(m.id)}"${presetId === m.id ? ' selected' : ''}>${esc(m.name)} · ${esc(m.department)} · ${esc(m.position)}</option>`).join('');
  openModal(`<div class="modal-overlay">
    <div class="modal modal-tall" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-head">
        <h2 class="modal-title" id="modal-title">${v ? '심방 기록 수정' : '새 심방 기록'}</h2>
        <button type="button" class="iconbtn" data-action="close-modal" aria-label="닫기">${icon('x')}</button>
      </div>
      <form id="vis-form" class="modal-form" data-id="${v ? esc(v.id) : ''}" data-keep-name="${v && !v.member_id ? esc(v.member_name) : ''}" novalidate>
        <div class="modal-body">
          <div class="form-error" role="alert" hidden></div>
          <div class="field">
            <label class="field-label" for="vf-member">대상 성도 <em class="req">필수</em></label>
            <select class="select" id="vf-member">${options}</select>
          </div>
          <div class="two-col">
            <div class="field">
              <label class="field-label" for="vf-date">심방 날짜 <em class="req">필수</em></label>
              <input class="input" id="vf-date" type="date" value="${esc(v ? v.visit_date : todayISO())}">
            </div>
            <div class="field">
              <label class="field-label" for="vf-type">심방 유형</label>
              <select class="select" id="vf-type">${VISIT_TYPES.map((t) => `<option value="${esc(t)}"${(v ? v.visit_type : '가정심방') === t ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>
            </div>
          </div>
          <div class="field">
            <label class="field-label" for="vf-visitor">심방자 <em class="req">필수</em></label>
            <input class="input" id="vf-visitor" type="text" value="${esc(defaultVisitor)}" placeholder="예: 김남일 목사" maxlength="30">
          </div>
          <div class="field">
            <label class="field-label" for="vf-content">심방 내용 <em class="req">필수</em></label>
            <textarea class="textarea" id="vf-content" rows="5" placeholder="나눈 이야기, 함께 기도한 내용, 필요한 돌봄을 적어 주세요">${esc(v ? v.content : '')}</textarea>
          </div>
          <div class="field">
            <label class="field-label" for="vf-prayer">후속 기도제목</label>
            <textarea class="textarea" id="vf-prayer" rows="3" placeholder="다음 심방까지 이어서 기도할 제목">${esc(v ? (v.follow_up_prayer || '') : '')}</textarea>
          </div>
        </div>
        <div class="modal-foot">
          <button type="button" class="btn btn-ghost btn-grow" data-action="close-modal">취소</button>
          <button type="submit" class="btn btn-primary btn-grow">${v ? '수정 저장' : '기록 저장'}</button>
        </div>
      </form>
    </div>
  </div>`);
  const form = document.getElementById('vis-form');
  if (form) form.addEventListener('submit', saveVisitation);
}

async function saveVisitation(ev) {
  ev.preventDefault();
  const form = ev.target;
  const errEl = form.querySelector('.form-error');
  if (errEl) errEl.hidden = true;
  const id = form.dataset.id || null;
  const memberId = document.getElementById('vf-member').value;
  const date = document.getElementById('vf-date').value;
  const visitor = document.getElementById('vf-visitor').value.trim();
  const type = document.getElementById('vf-type').value;
  const content = document.getElementById('vf-content').value.trim();
  const follow = document.getElementById('vf-prayer').value.trim();
  if (!memberId) { formError(form, '대상 성도를 선택해 주세요.'); return; }
  if (!date) { formError(form, '심방 날짜를 골라 주세요.'); return; }
  if (!visitor) { formError(form, '심방자 이름을 적어 주세요.'); return; }
  if (!content) { formError(form, '심방 내용을 적어 주세요.'); return; }
  let member = null;
  if (memberId === '__keep') member = { id: null, name: form.dataset.keepName || '' };
  else member = (state.members || []).find((x) => x.id === memberId) || null;
  const payload = {
    member_id: member ? member.id : null,
    member_name: member ? member.name : '',
    visit_date: date,
    visitor,
    visit_type: type,
    content,
    follow_up_prayer: follow || null
  };
  const btn = form.querySelector('button[type="submit"]');
  setBusy(btn, true, '저장 중…');
  try {
    if (id) await state.store.updateVisitation(id, payload);
    else await state.store.createVisitation(payload);
    try { localStorage.setItem('raon_last_visitor', visitor); } catch (e) { /* ignore */ }
    closeModal();
    await refreshAdminData();
    if (state.tab !== 'visitations') state.tab = 'visitations';
    renderApp();
    toast(id ? '심방 기록을 수정했어요.' : '심방 기록을 저장했어요.', 'ok');
  } catch (err) {
    setBusy(btn, false);
    formError(form, '저장하지 못했어요: ' + friendly(err));
  }
}

async function deleteVisitationFlow(id) {
  const v = (state.visitations || []).find((x) => x.id === id);
  if (!v) return;
  const ok = await confirmDialog({
    title: '심방 기록을 삭제할까요?',
    message: `<b>${esc(v.member_name)}</b> 님의 ${esc(fmtDot(v.visit_date))} 심방 기록을 삭제해요. 되돌릴 수 없어요.`,
    confirmLabel: '삭제',
    danger: true
  });
  if (!ok) return;
  try {
    await state.store.deleteVisitation(id);
    await refreshAdminData();
    renderView();
    toast('심방 기록을 삭제했어요.');
  } catch (err) {
    toast('삭제하지 못했어요: ' + friendly(err), 'error');
  }
}

/* ------------------------------------------------------------------ 주일 출석 */
function approvedMembers() { return (state.members || []).filter((m) => m.is_approved); }
function attendanceDepts() {
  const ms = approvedMembers();
  return departments().filter((dp) => ms.some((m) => m.department === dp));
}
function attStatusOf(memberId) {
  const r = (state.attendanceRows || []).find((x) => x.member_id === memberId);
  return r ? r.status : null;
}

/* --- 출석 통계 (기간별 추이·부서 평균·연속 결석·성도별 현황) --- */
const ATT_PERIODS = [
  { id: '4w', label: '최근 4주' },
  { id: '8w', label: '최근 8주' },
  { id: 'month', label: '이번 달' },
  { id: 'all', label: '전체' }
];
// 선택한 기간의 범위(YYYY-MM-DD). '전체'는 { from: '', to: '' }
function attPeriodRange(period) {
  const today = todayISO();
  const lastSun = lastSundayISO();
  if (period === '8w') return { from: addDaysISO(lastSun, -49), to: today };
  if (period === 'month') {
    const d = new Date();
    return { from: isoOf(new Date(d.getFullYear(), d.getMonth(), 1)), to: today };
  }
  if (period === 'all') return { from: '', to: '' };
  return { from: addDaysISO(lastSun, -21), to: today };
}
// 통계는 한 번에 조회하되, ‘이번 달’처럼 짧은 기간을 골라도 연속 결석(최근 4주 기준)을 볼 수 있게 최소 최근 4주는 함께 가져온다.
function attQueryWindow(period) {
  const r = attPeriodRange(period);
  if (period === 'all') return { from: '', to: '' };
  const streakFrom = addDaysISO(lastSundayISO(), -21);
  return { from: (r.from && r.from < streakFrom) ? r.from : streakFrom, to: r.to };
}
async function loadAttRange() {
  const q = attQueryWindow(state.attendancePeriod);
  try {
    state.attRangeRows = await state.store.listAttendanceRange(q.from, q.to);
  } catch (err) {
    state.attRangeRows = [];
    toast('출석 통계를 불러오지 못했어요: ' + friendly(err), 'error');
  }
}

function attStatsModel() {
  const period = ATT_PERIODS.some((p) => p.id === state.attendancePeriod) ? state.attendancePeriod : '4w';
  const range = attPeriodRange(period);
  const ms = approvedMembers();
  const idSet = new Set(ms.map((m) => m.id));
  const rowsAll = (state.attRangeRows || []).filter((r) => r && r.service_date && idSet.has(r.member_id));
  const inRange = rowsAll.filter((r) => (!range.from || r.service_date >= range.from) && (!range.to || r.service_date <= range.to));

  const statusMap = {};   // 날짜 → { memberId: status }
  const memberRec = {};   // memberId → { 날짜: status } (기간 내)
  const allRec = {};      // memberId → { 날짜: status } (조회 범위 전체 — 연속 결석 계산용)
  inRange.forEach((r) => {
    if (!statusMap[r.service_date]) statusMap[r.service_date] = {};
    statusMap[r.service_date][r.member_id] = r.status;
    if (!memberRec[r.member_id]) memberRec[r.member_id] = {};
    memberRec[r.member_id][r.service_date] = r.status;
  });
  rowsAll.forEach((r) => {
    if (!allRec[r.member_id]) allRec[r.member_id] = {};
    allRec[r.member_id][r.service_date] = r.status;
  });

  const dates = Object.keys(statusMap).sort(); // 오래된 주일 → 최신 주일
  const total = ms.length;

  const weeks = dates.map((date) => {
    const st = statusMap[date] || {};
    let present = 0, absent = 0;
    ms.forEach((m) => { if (st[m.id] === 'present') present += 1; else if (st[m.id] === 'absent') absent += 1; });
    const raw = total ? (present / total) * 100 : 0;
    return { date, present, absent, unchecked: Math.max(0, total - present - absent), total, raw, pct: Math.round(raw) };
  });

  const avgRaw = weeks.length ? weeks.reduce((a, w) => a + w.raw, 0) / weeks.length : 0;
  const totalPresent = weeks.reduce((a, w) => a + w.present, 0);
  const totalSlots = weeks.length * total;

  // 부서별 기간 평균: 부서 기록이 있는 주일마다의 출석률(출석 ÷ 해당 부서 재적)을 평균
  const depts = departments().filter((dp) => ms.some((m) => m.department === dp));
  const deptStats = depts.map((dp) => {
    const list = ms.filter((m) => m.department === dp);
    const deptDates = dates.filter((d) => list.some((m) => statusMap[d] && statusMap[d][m.id]));
    const sum = deptDates.reduce((acc, d) => {
      const p = list.filter((m) => statusMap[d][m.id] === 'present').length;
      return acc + (list.length ? (p / list.length) * 100 : 0);
    }, 0);
    const raw = deptDates.length ? sum / deptDates.length : 0;
    return { dp, total: list.length, weeks: deptDates.length, raw, pct: Math.round(raw) };
  }).sort((a, b) => b.raw - a.raw || departments().indexOf(a.dp) - departments().indexOf(b.dp));

  const people = ms.map((m) => {
    const rec = memberRec[m.id] || {};
    let present = 0, absent = 0;
    dates.forEach((d) => { if (rec[d] === 'present') present += 1; else if (rec[d] === 'absent') absent += 1; });
    const unchecked = Math.max(0, dates.length - present - absent);
    const raw = dates.length ? present / dates.length : 0;
    const recAll = allRec[m.id] || {};
    const desc = Object.keys(recAll).sort().reverse();
    let streak = 0;
    let lastPresent = '';
    desc.forEach((d) => { if (!lastPresent && recAll[d] === 'present') lastPresent = d; });
    for (const d of desc) { if (recAll[d] === 'absent') streak += 1; else break; }
    return { m, present, absent, unchecked, raw, pct: Math.round(raw * 100), hasRec: present + absent > 0, streak, lastPresent };
  });
  const need = people.filter((p) => p.streak >= 2)
    .sort((a, b) => b.streak - a.streak || departments().indexOf(a.m.department) - departments().indexOf(b.m.department) || String(a.m.name).localeCompare(String(b.m.name), 'ko'));

  return { period, range, dates, weeks, avgRaw, avgPct: Math.round(avgRaw), totalPresent, totalSlots, total, deptStats, people, need };
}

function attDateShort(iso) {
  const d = parseISO(iso);
  return `${d.getMonth() + 1}.${pad2(d.getDate())}`;
}
function attDateWeekday(iso) {
  const d = parseISO(iso);
  return WEEKDAYS[d.getDay()];
}

function attSegHtml() {
  const v = state.attendanceView === 'stats' ? 'stats' : 'check';
  const seg = (id, ic, label) => `<button type="button" role="tab" id="att-tab-${id}" class="att-seg-btn${v === id ? ' on' : ''}" data-action="att-view" data-view="${id}" aria-selected="${v === id}">${icon(ic)}<span>${label}</span></button>`;
  return `<div class="att-seg" role="tablist" aria-label="주일 출석 화면 전환">${seg('check', 'check-square', '출석 체크')}${seg('stats', 'chart', '출석 통계')}</div>`;
}

function attStatsHtml() {
  const model = attStatsModel();
  const period = model.period;
  const range = model.range;
  const periodBtns = ATT_PERIODS.map((p) => `<button type="button" class="att-period-btn${period === p.id ? ' on' : ''}" data-action="att-period" data-period="${p.id}" aria-pressed="${period === p.id}">${p.label}</button>`).join('');
  const rangeText = model.dates.length
    ? ((range.from && range.to)
      ? `${fmtDot(range.from)} ~ ${fmtDot(range.to)}`
      : `${fmtDot(model.dates[0])} ~ ${fmtDot(model.dates[model.dates.length - 1])}`)
    : '기록 없음';
  const periodBar = `<div class="att-stats-filter card-lite">
    <div class="att-periods" role="group" aria-label="통계 기간 선택">${periodBtns}</div>
    <span class="att-range-text" id="att-range-text">${esc(rangeText)} · 기록 있는 주일 <b>${model.dates.length}</b>회</span>
  </div>`;

  if (model.dates.length === 0) {
    return `${periodBar}
    <div class="empty card-lite">
      <div class="empty-ic">${icon('chart')}</div>
      <h2>선택한 기간에 출석 기록이 없어요</h2>
      <p>‘출석 체크’에서 예배 날짜와 부서의 출석을 기록하면 여기에 주일별 추이와 성도별 현황이 나타나요.</p>
      <button type="button" class="btn btn-primary" data-action="att-view" data-view="check">${icon('check-square')}출석 체크하러 가기</button>
    </div>`;
  }

  const hero = `<div class="att-total att-stats-hero" id="att-stats-summary">
    <span class="att-total-num">${model.avgPct}<small>% 평균 출석률</small></span>
    <span class="att-total-meta">주일 <b>${model.dates.length}</b>회<span class="dot">·</span>출석 <b>${model.totalPresent}</b> / ${model.totalSlots}명<span class="dot">·</span>심방 필요 <b>${model.need.length}</b>명</span>
  </div>`;

  const weekRows = model.weeks.map((w) => {
    const d = parseISO(w.date);
    const aria = `${d.getMonth() + 1}월 ${d.getDate()}일 주일 출석률 ${w.pct}%, 출석 ${w.present}명, 재적 ${w.total}명`;
    return `<div class="att-week-row" data-week="${esc(w.date)}">
      <div class="att-week-top">
        <span class="att-week-date">${esc(attDateShort(w.date))} <small>(${esc(attDateWeekday(w.date))})</small></span>
        <span class="att-week-num"><b>${w.present}</b> / ${w.total}명 <span class="dot">·</span> <b>${w.pct}%</b></span>
      </div>
      <div class="att-week-bar" role="img" aria-label="${esc(aria)}"><i style="width:${Math.max(0, Math.min(100, w.pct))}%"></i></div>
      <span class="att-week-extra">결석 ${w.absent} · 미체크 ${w.unchecked}</span>
    </div>`;
  }).join('');
  const weekSection = `<section class="card att-stats-card" aria-labelledby="att-week-title">
    <h2 class="sec-title" id="att-week-title">${icon('chart')}주일별 출석 추이</h2>
    <p class="sec-desc">기록이 있는 주일을 오래된 날부터 차례로 비교해요.</p>
    <div class="att-weeks" id="att-weeks">${weekRows}</div>
    <p class="att-note">출석률 = 출석 인원 ÷ 재적 인원 (재적은 현재 승인된 교인 기준 · 미체크 포함)</p>
  </section>`;

  const deptRows = model.deptStats.map((d) => {
    const noRec = d.weeks === 0;
    const label = noRec ? `${d.dp} 평균 출석률 기록 없음` : `${d.dp} 평균 출석률 ${d.pct}%`;
    return `<div class="att-avg-row" data-dept="${esc(d.dp)}">
      <div class="att-avg-top">
        <span class="att-avg-dept">${esc(d.dp)} <small>${d.total}명</small></span>
        <span class="att-avg-pct">${noRec ? '기록 없음' : `${d.pct}%`}</span>
      </div>
      <div class="att-avg-bar" role="img" aria-label="${esc(label)}"><i style="width:${noRec ? 0 : Math.max(0, Math.min(100, d.pct))}%"></i></div>
    </div>`;
  }).join('');
  const deptSection = `<section class="card att-stats-card" aria-labelledby="att-avg-title">
    <h2 class="sec-title" id="att-avg-title">${icon('users')}부서별 기간 평균 출석률</h2>
    <p class="sec-desc">선택한 기간 동안 각 부서의 주일별 출석률 평균이에요.</p>
    <div class="att-avg-list" id="att-dept-avg">${deptRows}</div>
  </section>`;

  const needRows = model.need.map((p) => `<button type="button" class="att-need-row" data-action="admin-open" data-id="${esc(p.m.id)}" aria-label="${esc(p.m.name)} ${esc(p.m.department)}, ${p.streak}주 연속 결석 — 교적 상세 보기">
      <div class="avatar sm">${avatarInner(p.m)}</div>
      <div class="att-need-main">
        <div class="att-need-name">${esc(p.m.name)} <span class="badge dept">${esc(p.m.department)}</span></div>
        <div class="att-need-sub">${p.streak}주 연속 결석${p.lastPresent ? ` · 마지막 출석 ${fmtDot(p.lastPresent)}` : ' · 최근 출석 기록 없음'}</div>
      </div>
      <span class="att-need-badge">${icon('alert')}심방 필요</span>
      ${icon('chevron-right', 'att-need-go')}
    </button>`).join('');
  const needSection = `<section class="card att-stats-card att-need-card" aria-labelledby="att-need-title">
    <h2 class="sec-title" id="att-need-title">${icon('heart')}심방 필요 <span class="count-badge">${model.need.length}</span></h2>
    <p class="sec-desc">최근 기록 기준 <b>2주 이상 연속 결석</b>한 성도예요. 이름을 누르면 교적 상세에서 전화·문자·심방 기록으로 이어져요.</p>
    ${model.need.length ? `<div class="att-need-list" id="att-need-list">${needRows}</div>` : `<p class="empty-note">2주 이상 연속 결석한 성도가 없어요.</p>`}
  </section>`;

  const depts = ['전체'].concat(attendanceDepts());
  if (state.attStatsDept !== '전체' && !depts.includes(state.attStatsDept)) state.attStatsDept = '전체';
  if (!['rate-asc', 'rate-desc', 'absent-desc', 'name'].includes(state.attStatsSort)) state.attStatsSort = 'rate-asc';
  const sortOpt = (v, label) => `<option value="${v}"${state.attStatsSort === v ? ' selected' : ''}>${label}</option>`;
  const peopleSection = `<section class="card att-stats-card" aria-labelledby="att-people-title">
    <h2 class="sec-title" id="att-people-title">${icon('user')}성도별 출석 현황</h2>
    <p class="sec-desc">이름을 누르면 교적 상세(전화·문자·심방 기록)가 열려요. 출석률은 기간 내 기록 있는 주일 수 기준이에요.</p>
    <div class="att-people-tools">
      <div class="searchbox">${icon('search')}<input class="input" id="att-stats-q" type="search" placeholder="이름, 부서, 직분으로 찾기" value="${esc(state.attStatsQ)}" aria-label="성도 검색" autocomplete="off"></div>
      <div class="att-people-row">
        <label class="sr-only" for="att-stats-sort">정렬 기준</label>
        <select class="select select-sm att-sort" id="att-stats-sort">${sortOpt('rate-asc', '출석률 낮은 순')}${sortOpt('rate-desc', '출석률 높은 순')}${sortOpt('absent-desc', '결석 많은 순')}${sortOpt('name', '이름순')}</select>
        <span class="list-count" id="att-people-meta"></span>
      </div>
      <div class="chips" id="att-stats-chips" role="group" aria-label="부서 필터">
        ${depts.map((dp) => `<button type="button" class="chip${state.attStatsDept === dp ? ' active' : ''}" data-action="att-stats-dept" data-dept="${esc(dp)}" aria-pressed="${state.attStatsDept === dp}">${esc(dp)}</button>`).join('')}
      </div>
    </div>
    <div id="att-people" class="att-people"></div>
  </section>`;

  return `${periodBar}${hero}${weekSection}${deptSection}${needSection}${peopleSection}`;
}

function attPeopleFiltered(model) {
  const q = String(state.attStatsQ || '').trim().toLowerCase();
  const list = model.people.filter((p) => {
    if (state.attStatsDept !== '전체' && p.m.department !== state.attStatsDept) return false;
    if (!q) return true;
    return [p.m.name, p.m.department, p.m.position].filter(Boolean).join(' ').toLowerCase().includes(q);
  });
  const cmpName = (a, b) => String(a.m.name).localeCompare(String(b.m.name), 'ko');
  const cmpDept = (a, b) => departments().indexOf(a.m.department) - departments().indexOf(b.m.department);
  const sort = state.attStatsSort;
  if (sort === 'rate-desc') list.sort((a, b) => b.raw - a.raw || b.present - a.present || cmpDept(a, b) || cmpName(a, b));
  else if (sort === 'absent-desc') list.sort((a, b) => b.absent - a.absent || a.raw - b.raw || cmpDept(a, b) || cmpName(a, b));
  else if (sort === 'name') list.sort((a, b) => cmpDept(a, b) || cmpName(a, b));
  else list.sort((a, b) => a.raw - b.raw || b.streak - a.streak || cmpDept(a, b) || cmpName(a, b));
  return list;
}

function attPersonRow(p) {
  const rateText = p.hasRec ? `${p.pct}%` : '—';
  return `<button type="button" class="att-person" data-action="admin-open" data-id="${esc(p.m.id)}" aria-label="${esc(p.m.name)} ${esc(p.m.department)} 출석 현황 — 출석 ${p.present}회, 결석 ${p.absent}회, 출석률 ${p.hasRec ? p.pct + '%' : '기록 없음'}. 교적 상세 보기">
    <div class="avatar sm">${avatarInner(p.m)}</div>
    <div class="att-person-main">
      <div class="att-person-name">${esc(p.m.name)}${p.streak >= 2 ? ` <span class="att-need-mini">${icon('alert')}심방 필요</span>` : ''}</div>
      <div class="att-person-meta"><span class="badge dept">${esc(p.m.department)}</span><span class="att-person-count">출석 ${p.present} · 결석 ${p.absent}${p.unchecked ? ` · 미체크 ${p.unchecked}` : ''}</span></div>
    </div>
    <div class="att-person-rate">
      <span class="att-person-pct">${rateText}</span>
      <span class="att-person-bar" aria-hidden="true"><i style="width:${p.hasRec ? Math.max(0, Math.min(100, p.pct)) : 0}%"></i></span>
    </div>
    ${icon('chevron-right', 'att-person-go')}
  </button>`;
}

function updateAttPeople() {
  const listEl = document.getElementById('att-people');
  if (!listEl) return;
  const model = attStatsModel();
  const items = attPeopleFiltered(model);
  const meta = document.getElementById('att-people-meta');
  if (meta) meta.textContent = `${items.length}명 보임`;
  if (!items.length) {
    listEl.innerHTML = `<p class="empty-note">조건에 맞는 성도가 없어요.</p>`;
    return;
  }
  listEl.innerHTML = items.map(attPersonRow).join('');
}

function attendanceHtml() {
  const view = state.attendanceView === 'stats' ? 'stats' : 'check';
  const depts = attendanceDepts();
  if (state.attendanceDept && depts.includes(state.attendanceDept) === false && depts.length) state.attendanceDept = depts[0];
  const head = `
  <div class="page-head">
    <div>
      <h1 class="page-title">주일 출석</h1>
      <p class="page-sub">${view === 'stats'
        ? '주일별 출석 추이와 부서별 평균, 연속 결석한 성도를 한눈에 살펴봐요.'
        : '날짜와 부서를 고르고, 이름을 눌러 간편하게 출석을 체크해요.'}</p>
    </div>
  </div>
  ${attSegHtml()}`;
  if (view === 'stats') return `${head}
  <div id="att-panel-stats" role="tabpanel" aria-labelledby="att-tab-stats" class="att-panel">${attStatsHtml()}</div>`;
  return `${head}
  <div id="att-panel-check" role="tabpanel" aria-labelledby="att-tab-check" class="att-panel">
  <div class="att-date card-lite">
    <div class="att-date-main">
      <span class="att-date-ic">${icon('calendar')}</span>
      <div><div class="att-date-label">예배 날짜</div><div class="att-date-big" id="att-date-big">${esc(fmtDateKo(state.attendanceDate))}</div></div>
    </div>
    <div class="att-date-ctrl">
      <input class="input date-input" type="date" id="att-date" value="${esc(state.attendanceDate)}" aria-label="예배 날짜 선택">
      <button type="button" class="btn btn-ghost btn-sm" data-action="att-last-sunday">최근 주일</button>
    </div>
  </div>
  ${depts.length === 0 ? `<div class="empty card-lite">
      <div class="empty-ic">${icon('check-square')}</div>
      <h2>출석 체크할 교인이 없어요</h2>
      <p>먼저 ‘교인 관리’에서 교인을 등록해 주세요.</p>
    </div>` : `
  <div class="att-total" id="att-total"></div>
  <div class="att-summary" id="att-summary" role="group" aria-label="부서별 출석률"></div>
  <section class="card att-dept-card" id="att-dept-card">
    <div class="att-dept-head">
      <h2 class="sec-title" id="att-dept-title"></h2>
      <button type="button" class="btn btn-soft btn-sm" data-action="att-all">${icon('check')}전원 출석</button>
    </div>
    <div id="att-dept-list" class="att-list"></div>
    <p class="att-note">출석률 = 출석 인원 ÷ 재적 인원 (미체크 포함)</p>
  </section>`}
  </div>`;
}

function updateAttendanceUI() {
  const summary = document.getElementById('att-summary');
  if (!summary) return;
  const depts = attendanceDepts();
  const ms = approvedMembers();
  const stats = depts.map((dp) => {
    const list = ms.filter((m) => m.department === dp);
    const present = list.filter((m) => attStatusOf(m.id) === 'present').length;
    const absent = list.filter((m) => attStatusOf(m.id) === 'absent').length;
    return { dp, total: list.length, present, absent, pct: list.length ? Math.round((present / list.length) * 100) : 0 };
  });
  const totalAll = stats.reduce((a, s) => a + s.total, 0);
  const presentAll = stats.reduce((a, s) => a + s.present, 0);
  const absentAll = stats.reduce((a, s) => a + s.absent, 0);
  const totalEl = document.getElementById('att-total');
  if (totalEl) {
    totalEl.innerHTML = `<span class="att-total-num">${presentAll}<small> / ${totalAll}명</small></span>
      <span class="att-total-meta">전체 출석률 <b>${totalAll ? Math.round((presentAll / totalAll) * 100) : 0}%</b><span class="dot">·</span>결석 ${absentAll}<span class="dot">·</span>미체크 ${totalAll - presentAll - absentAll}</span>`;
  }
  if (state.attendanceDept && !depts.includes(state.attendanceDept)) state.attendanceDept = depts[0];
  summary.innerHTML = stats.map((s) => `<button type="button" class="att-stat${state.attendanceDept === s.dp ? ' active' : ''}" data-action="att-dept" data-dept="${esc(s.dp)}" aria-pressed="${state.attendanceDept === s.dp}">
      <span class="att-stat-dept">${esc(s.dp)}</span>
      <span class="att-stat-num">${s.present}<small> / ${s.total}명</small></span>
      <span class="att-bar"><i style="width:${s.pct}%"></i></span>
      <span class="att-stat-pct">${s.pct}%</span>
    </button>`).join('');
  const dp = state.attendanceDept;
  const st = stats.find((x) => x.dp === dp) || { present: 0, absent: 0, total: 0 };
  const title = document.getElementById('att-dept-title');
  if (title) title.innerHTML = `${esc(dp)} 출석 체크 <span class="att-dept-count">출석 ${st.present} · 결석 ${st.absent} · 미체크 ${st.total - st.present - st.absent}</span>`;
  const listEl = document.getElementById('att-dept-list');
  if (!listEl) return;
  const list = ms.filter((m) => m.department === dp).sort((a, b) => positions().indexOf(a.position) - positions().indexOf(b.position) || String(a.name).localeCompare(String(b.name), 'ko'));
  if (list.length === 0) { listEl.innerHTML = `<p class="empty-note">이 부서에는 등록된 교인이 없어요.</p>`; return; }
  listEl.innerHTML = list.map((m) => {
    const s = attStatusOf(m.id);
    return `<div class="att-row${s ? ' ' + s : ''}">
      <div class="avatar sm">${avatarInner(m)}</div>
      <div class="att-name"><span class="att-name-text">${esc(m.name)}</span><span class="badge pos">${esc(m.position)}</span>${s ? `<span class="att-state ${s}">${s === 'present' ? '출석' : '결석'}</span>` : ''}</div>
      <div class="att-btns">
        <button type="button" class="att-btn present${s === 'present' ? ' on' : ''}" data-action="att-status" data-status="present" data-id="${esc(m.id)}" aria-pressed="${s === 'present'}" aria-label="${esc(m.name)} 출석">${icon('check')}출석</button>
        <button type="button" class="att-btn absent${s === 'absent' ? ' on' : ''}" data-action="att-status" data-status="absent" data-id="${esc(m.id)}" aria-pressed="${s === 'absent'}" aria-label="${esc(m.name)} 결석">${icon('x')}결석</button>
      </div>
    </div>`;
  }).join('');
}

async function setAttStatus(memberId, status) {
  const m = (state.members || []).find((x) => x.id === memberId);
  if (!m) return;
  const cur = attStatusOf(memberId);
  const next = cur === status ? null : status;
  try {
    await state.store.setAttendance(state.attendanceDate, m, next);
    state.attendanceRows = (state.attendanceRows || []).filter((x) => x.member_id !== memberId);
    if (next) state.attendanceRows.push({ service_date: state.attendanceDate, department: m.department, member_id: memberId, status: next });
    updateAttendanceUI();
  } catch (err) {
    toast('출석 체크를 저장하지 못했어요: ' + friendly(err), 'error');
  }
}

async function markAllPresent() {
  const dp = state.attendanceDept;
  const list = approvedMembers().filter((m) => m.department === dp);
  if (!list.length) return;
  const btn = document.querySelector('[data-action="att-all"]');
  setBusy(btn, true, '저장 중…');
  try {
    const toMark = list.filter((m) => attStatusOf(m.id) !== 'present');
    for (const m of toMark) await state.store.setAttendance(state.attendanceDate, m, 'present');
    state.attendanceRows = await state.store.listAttendance(state.attendanceDate);
    updateAttendanceUI();
    toast(`${dp} ${toMark.length}명을 출석으로 표시했어요.`, 'ok');
  } catch (err) {
    toast('저장하지 못했어요: ' + friendly(err), 'error');
  }
  const again = document.querySelector('[data-action="att-all"]');
  if (again) setBusy(again, false);
}

async function reloadAttendance() {
  try {
    state.attendanceRows = await state.store.listAttendance(state.attendanceDate);
  } catch (err) {
    state.attendanceRows = [];
    toast('출석 기록을 불러오지 못했어요: ' + friendly(err), 'error');
  }
}

/* ------------------------------------------------------------------ 교역자 설정 */
function ensureSettingsDrafts() {
  if (!state.settings) state.settings = normalizeSettings(null);
  if (!state.deptDraft) state.deptDraft = departments().map((n) => ({ old: n, name: n }));
  if (!state.posDraft) state.posDraft = positions().map((n) => ({ old: n, name: n }));
}

async function reloadSettings() {
  try {
    state.settings = normalizeSettings(await state.store.getSettings());
  } catch (err) {
    console.warn('[교적부] 교회 설정을 불러오지 못해 기본값을 사용합니다:', err && err.message);
    state.settings = normalizeSettings(state.settings);
  }
  applyDocumentTitle();
}

function draftRowsHtml(kind, list, withReorder) {
  const isDept = kind === 'dept';
  const label = isDept ? '부서' : '직분';
  if (!list.length) return `<p class="empty-note">${label}가 없어요. 아래에서 추가해 주세요.</p>`;
  return list.map((it, i) => {
    const used = it.old ? (state.members || []).filter((m) => (isDept ? m.department : m.position) === it.old).length : 0;
    return `<div class="edit-row" data-row-kind="${kind}" data-row-idx="${i}">
      <span class="edit-row-no" aria-hidden="true">${i + 1}</span>
      <input class="input" type="text" maxlength="20" value="${esc(it.name)}" data-draft="${kind}" data-idx="${i}" id="set-${kind}-${i}" aria-label="${label} 이름 ${i + 1}">
      ${used ? `<span class="edit-row-count">교인 ${used}명</span>` : ''}
      ${withReorder ? `<div class="edit-row-btns">
        <button type="button" class="iconbtn edit-btn" data-action="set-${kind}-up" data-idx="${i}" aria-label="${esc(it.name || label)} 위로 옮기기"${i === 0 ? ' disabled' : ''}>${icon('arrow-up')}</button>
        <button type="button" class="iconbtn edit-btn" data-action="set-${kind}-down" data-idx="${i}" aria-label="${esc(it.name || label)} 아래로 옮기기"${i === list.length - 1 ? ' disabled' : ''}>${icon('arrow-down')}</button>
      </div>` : ''}
      <button type="button" class="iconbtn edit-btn danger" data-action="set-${kind}-del" data-idx="${i}" aria-label="${esc(it.name || label)} 목록에서 빼기">${icon('trash')}</button>
    </div>`;
  }).join('');
}

function settingsHtml() {
  ensureSettingsDrafts();
  const s = state.settings;
  const adminCount = (state.profiles || []).filter((p) => p.role === 'admin').length;
  return `
  <div class="page-head">
    <div>
      <h1 class="page-title">설정</h1>
      <p class="page-sub">교회 기본 안내와 부서·직분 목록을 관리하고, 교역자(관리자) 권한을 주고받아요.</p>
    </div>
  </div>
  <div class="notice lock">${icon('lock')}<div><b>교역자 전용 설정이에요.</b><br>여기서 바꾼 내용은 모든 성도 화면과 데이터베이스에 바로 반영돼요.</div></div>

  <section class="card settings-card" aria-labelledby="set-info-title">
    <h2 class="sec-title" id="set-info-title">${icon('edit')}교회 기본 안내</h2>
    <p class="sec-desc">앱 화면과 성도 초대 안내에 쓰이는 문구예요.</p>
    <form id="set-info-form" class="settings-form" novalidate autocomplete="off">
      <div class="form-error" role="alert" hidden></div>
      <div class="field">
        <label class="field-label" for="set-church-name">교회 이름 <em class="req">필수</em></label>
        <input class="input" id="set-church-name" type="text" maxlength="40" value="${esc(s.church_name)}">
      </div>
      <div class="field">
        <label class="field-label" for="set-subtitle">부제 · 한 줄 소개</label>
        <input class="input" id="set-subtitle" type="text" maxlength="80" value="${esc(s.subtitle)}">
      </div>
      <div class="field">
        <label class="field-label" for="set-invite-msg">초대 안내 문구</label>
        <textarea class="textarea" id="set-invite-msg" rows="3" maxlength="400">${esc(s.invite_message)}</textarea>
        <p class="hint">성도 초대 안내의 ‘함께 보낼 안내 문구’로 쓰여요. 교적부 주소는 자동으로 붙어요.</p>
      </div>
      <div class="settings-actions">
        <button type="submit" class="btn btn-primary">${icon('save')}안내 문구 저장</button>
      </div>
    </form>
  </section>

  <section class="card settings-card" aria-labelledby="set-profiles-title">
    <h2 class="sec-title" id="set-profiles-title">${icon('shield')}교역자(관리자) 권한 관리</h2>
    <p class="sec-desc">교역자로 지정하면 교인 관리·심방 기록·주일 출석·설정 메뉴와 비공개 교적 정보를 볼 수 있어요. 지금 교역자 <b>${adminCount}</b>명 · 본인 권한과 마지막 교역자 권한은 해제할 수 없어요.</p>
    <div class="searchbox">${icon('search')}<input class="input" id="set-pq" type="search" placeholder="이름, 이메일로 찾기" value="${esc(state.setQ)}" aria-label="사용자 검색" autocomplete="off"></div>
    <div id="set-profiles" class="plist"></div>
  </section>

  <section class="card settings-card" aria-labelledby="set-dept-title">
    <h2 class="sec-title" id="set-dept-title">${icon('users')}부서 목록</h2>
    <p class="sec-desc">이름을 바꾸면 소속 교인과 출석 기록에도 함께 반영돼요. 화살표로 순서를 바꾸고, 저장을 누르면 모든 화면에 적용돼요.</p>
    <div id="set-dept-list" class="edit-list">${draftRowsHtml('dept', state.deptDraft, true)}</div>
    <div class="add-row">
      <label class="sr-only" for="set-dept-new">새 부서 이름</label>
      <input class="input" id="set-dept-new" type="text" maxlength="20" placeholder="새 부서 이름 (예: 청소년부)">
      <button type="button" class="btn btn-soft" data-action="set-dept-add">${icon('plus')}추가</button>
    </div>
    <div class="settings-actions">
      <button type="button" class="btn btn-primary" data-action="set-dept-save">${icon('save')}부서 목록 저장</button>
    </div>
  </section>

  <section class="card settings-card" aria-labelledby="set-pos-title">
    <h2 class="sec-title" id="set-pos-title">${icon('user')}직분 목록</h2>
    <p class="sec-desc">이름을 바꾸면 해당 직분 교인의 교적에도 함께 반영돼요. 저장을 누르면 내 교적·교인 관리에 적용돼요.</p>
    <div id="set-pos-list" class="edit-list">${draftRowsHtml('pos', state.posDraft, false)}</div>
    <div class="add-row">
      <label class="sr-only" for="set-pos-new">새 직분 이름</label>
      <input class="input" id="set-pos-new" type="text" maxlength="20" placeholder="새 직분 이름 (예: 협동집사)">
      <button type="button" class="btn btn-soft" data-action="set-pos-add">${icon('plus')}추가</button>
    </div>
    <div class="settings-actions">
      <button type="button" class="btn btn-primary" data-action="set-pos-save">${icon('save')}직분 목록 저장</button>
    </div>
  </section>`;
}

function filteredProfiles() {
  const q = (state.setQ || '').trim().toLowerCase();
  return (state.profiles || []).filter((p) => {
    if (!q) return true;
    const hay = [p.display_name, p.email, p.role === 'admin' ? '교역자' : '교인'].filter(Boolean).join(' ').toLowerCase();
    return hay.includes(q);
  }).sort((a, b) => (b.role === 'admin') - (a.role === 'admin')
    || String(a.display_name || a.email || '').localeCompare(String(b.display_name || b.email || ''), 'ko'));
}

function profileRow(p) {
  const me = !!(state.session && state.session.user && state.session.user.id === p.id);
  const isAdmin = p.role === 'admin';
  const adminCount = (state.profiles || []).filter((x) => x.role === 'admin').length;
  let action = '';
  if (me) {
    action = `<span class="badge self">본인 · 변경 불가</span>`;
  } else if (isAdmin) {
    action = `<button type="button" class="btn btn-ghost btn-sm" data-action="set-role" data-id="${esc(p.id)}" data-role="member" data-name="${esc(p.display_name || p.email || '')}"${adminCount <= 1 ? ' disabled' : ''}>교역자 해제</button>`;
  } else {
    action = `<button type="button" class="btn btn-soft btn-sm" data-action="set-role" data-id="${esc(p.id)}" data-role="admin" data-name="${esc(p.display_name || p.email || '')}">${icon('shield')}교역자 지정</button>`;
  }
  return `<div class="prow profile-row" data-profile-id="${esc(p.id)}">
    <div class="avatar sm" aria-hidden="true"><span class="avatar-initial">${esc(initialOf(p.display_name || p.email))}</span></div>
    <div class="prow-info">
      <div class="prow-name">${esc(p.display_name || '이름 없음')} <span class="badge ${isAdmin ? 'pos' : 'dept'}">${isAdmin ? '교역자' : '교인'}</span></div>
      <div class="prow-sub">${esc(p.email || '이메일 없음')}</div>
    </div>
    <div class="prow-actions">${action}</div>
  </div>`;
}

function updateSettingsProfileList() {
  const list = document.getElementById('set-profiles');
  if (!list) return;
  const items = filteredProfiles();
  if (!items.length) {
    list.innerHTML = `<p class="empty-note">${(state.profiles || []).length ? '검색 결과가 없어요.' : '가입한 사용자가 없어요.'}</p>`;
    return;
  }
  list.innerHTML = items.map(profileRow).join('');
}

function setDraftList(kind) { return kind === 'dept' ? state.deptDraft : state.posDraft; }

function renderDraftList(kind) {
  const el = document.getElementById(kind === 'dept' ? 'set-dept-list' : 'set-pos-list');
  if (el) el.innerHTML = draftRowsHtml(kind, setDraftList(kind), kind === 'dept');
}

function addDraftItem(kind) {
  const label = kind === 'dept' ? '부서' : '직분';
  const input = document.getElementById(kind === 'dept' ? 'set-dept-new' : 'set-pos-new');
  if (!input) return;
  const name = input.value.trim();
  if (!name) { toast(`${label} 이름을 입력해 주세요.`, 'error'); input.focus(); return; }
  const list = setDraftList(kind);
  if (list.some((it) => String(it.name).trim() === name)) { toast(`이미 있는 ${label} 이름이에요.`, 'error'); input.focus(); return; }
  list.push({ old: null, name });
  input.value = '';
  renderDraftList(kind);
  input.focus();
  toast(`${label} ‘${name}’을(를) 목록에 더했어요. 저장을 눌러 반영해 주세요.`);
}

function removeDraftItem(kind, idx) {
  const label = kind === 'dept' ? '부서' : '직분';
  const list = setDraftList(kind);
  const it = list && list[idx];
  if (!it) return;
  if (list.length <= 1) { toast(`${label}는 최소 1개 이상 있어야 해요.`, 'error'); return; }
  if (it.old) {
    const field = kind === 'dept' ? 'department' : 'position';
    const used = (state.members || []).filter((m) => m[field] === it.old).length;
    if (used) { toast(`‘${it.old}’ ${label}에 소속된 교인이 ${used}명 있어 삭제할 수 없어요. 먼저 교인 관리에서 소속을 바꿔 주세요.`, 'error'); return; }
  }
  list.splice(idx, 1);
  renderDraftList(kind);
}

function moveDraftItem(kind, idx, dir) {
  const list = setDraftList(kind);
  const to = idx + dir;
  if (!list || to < 0 || to >= list.length) return;
  const tmp = list[idx]; list[idx] = list[to]; list[to] = tmp;
  renderDraftList(kind);
  const after = document.querySelector(`[data-action="set-${kind}-${dir < 0 ? 'up' : 'down'}"][data-idx="${to}"]`);
  const other = document.querySelector(`[data-action="set-${kind}-${dir < 0 ? 'down' : 'up'}"][data-idx="${to}"]`);
  const focusEl = after && !after.disabled ? after : (other && !other.disabled ? other : null);
  if (focusEl) { try { focusEl.focus(); } catch (e) { /* ignore */ } }
}

async function saveDraftList(kind) {
  const isDept = kind === 'dept';
  const label = isDept ? '부서' : '직분';
  const draft = setDraftList(kind) || [];
  const savedList = isDept ? departments() : positions();
  const names = draft.map((d) => String(d.name || '').trim());
  let msg = '';
  if (names.length === 0) msg = `${label}는 최소 1개 이상이어야 해요.`;
  else if (names.some((n) => !n)) msg = `${label} 이름을 비울 수 없어요.`;
  else if (new Set(names).size !== names.length) msg = `같은 이름의 ${label}가 두 번 들어 있어요.`;
  else {
    const field = isDept ? 'department' : 'position';
    for (const oldName of savedList) {
      if (draft.some((d) => d.old === oldName)) continue;
      const used = (state.members || []).filter((m) => m[field] === oldName).length;
      if (used) { msg = `‘${oldName}’ ${label}에 소속된 교인이 ${used}명 있어 삭제할 수 없어요.`; break; }
    }
  }
  if (msg) { toast(msg, 'error'); return; }
  const renames = draft.filter((d) => d.old && d.old !== String(d.name).trim()).map((d) => [d.old, String(d.name).trim()]);
  const btn = document.querySelector(`[data-action="set-${kind}-save"]`);
  setBusy(btn, true, '저장 중…');
  try {
    if (isDept) await state.store.saveDepartments(names, renames);
    else await state.store.savePositions(names, renames);
    await reloadSettings();
    state.deptDraft = null;
    state.posDraft = null;
    if (isDept) {
      if (state.dirDept !== '전체' && !departments().includes(state.dirDept)) state.dirDept = '전체';
      if (state.admDept !== '전체' && !departments().includes(state.admDept)) state.admDept = '전체';
      if (!departments().includes(state.attendanceDept)) state.attendanceDept = departments()[0];
    } else if (state.admPos !== '전체' && !positions().includes(state.admPos)) {
      state.admPos = '전체';
    }
    if (state.role === 'admin') {
      state.myMember = await state.store.getMyMember();
      state.directory = await state.store.listDirectory();
      state.members = await state.store.listAllMembers();
      state.attendanceRows = await state.store.listAttendance(state.attendanceDate);
    }
    renderApp();
    toast(`${label} 목록을 저장했어요.`, 'ok');
  } catch (err) {
    setBusy(document.querySelector(`[data-action="set-${kind}-save"]`), false);
    toast('저장하지 못했어요: ' + friendly(err), 'error');
  }
}

async function saveChurchInfo(ev) {
  ev.preventDefault();
  const form = ev.target;
  const errEl = form.querySelector('.form-error');
  if (errEl) errEl.hidden = true;
  const nameEl = document.getElementById('set-church-name');
  const subEl = document.getElementById('set-subtitle');
  const msgEl = document.getElementById('set-invite-msg');
  const church_name = nameEl ? nameEl.value.trim() : '';
  const subtitle = subEl ? subEl.value.trim() : '';
  const invite_message = msgEl ? msgEl.value.trim() : '';
  if (!church_name) { formError(form, '교회 이름을 입력해 주세요.'); if (nameEl) nameEl.focus(); return; }
  const btn = form.querySelector('button[type="submit"]');
  setBusy(btn, true, '저장 중…');
  try {
    const patch = {
      church_name,
      subtitle: subtitle || DEFAULT_SETTINGS.subtitle,
      invite_message: invite_message || DEFAULT_SETTINGS.invite_message
    };
    const saved = await state.store.saveSettings(patch);
    state.settings = normalizeSettings(Object.assign({}, state.settings, patch, saved || {}));
    applyDocumentTitle();
    renderApp();
    toast('교회 기본 안내를 저장했어요.', 'ok');
  } catch (err) {
    setBusy(btn, false);
    formError(form, '저장하지 못했어요: ' + friendly(err));
  }
}

async function changeProfileRole(btn) {
  const id = btn.dataset.id;
  const next = btn.dataset.role === 'admin' ? 'admin' : 'member';
  const name = btn.dataset.name || '이 사용자';
  const p = (state.profiles || []).find((x) => x.id === id);
  if (!p) return;
  if (state.session && state.session.user && state.session.user.id === id) {
    toast('본인 계정의 권한은 바꿀 수 없어요.', 'error');
    return;
  }
  const ok = await confirmDialog(next === 'admin' ? {
    title: '교역자 권한을 줄까요?',
    message: `<b>${esc(name)}</b> 님을 교역자(관리자)로 지정해요. 교인 관리·심방 기록·주일 출석·설정 메뉴와 비공개 교적 정보를 볼 수 있게 돼요.`,
    confirmLabel: '교역자 지정'
  } : {
    title: '교역자 권한을 해제할까요?',
    message: `<b>${esc(name)}</b> 님의 교역자 권한을 해제해요. 이제 교인 화면(교인 수첩·내 교적)만 볼 수 있어요.`,
    confirmLabel: '권한 해제',
    danger: true
  });
  if (!ok) return;
  setBusy(document.querySelector(`[data-action="set-role"][data-id="${id}"]`), true, '저장 중…');
  try {
    await state.store.setProfileRole(id, next);
    state.profiles = await state.store.listProfiles();
    renderView();
    toast(next === 'admin' ? `${name} 님을 교역자로 지정했어요.` : `${name} 님의 교역자 권한을 해제했어요.`, 'ok');
  } catch (err) {
    setBusy(document.querySelector(`[data-action="set-role"][data-id="${id}"]`), false);
    toast('권한을 바꾸지 못했어요: ' + friendly(err), 'error');
  }
}

/* ------------------------------------------------------------------ 데이터 로드 */
async function loadData() {
  await reloadSettings();
  await reloadNotices();
  state.myMember = await state.store.getMyMember();
  state.directory = await state.store.listDirectory();
  if (state.role === 'admin') {
    state.members = await state.store.listAllMembers();
    state.visitations = await state.store.listVisitations();
    state.attendanceRows = await state.store.listAttendance(state.attendanceDate);
    try { state.profiles = await state.store.listProfiles(); } catch (err) { console.warn('[교적부] 사용자 목록을 불러오지 못했어요:', err && err.message); state.profiles = []; }
  } else {
    state.members = [];
    state.visitations = [];
    state.attendanceRows = [];
    state.profiles = [];
  }
  state.meDraft = null;
  state.deptDraft = null;
  state.posDraft = null;
  if (!state.tab || !isTabValid(state.tab)) state.tab = defaultTab();
}

async function refreshAdminData() {
  state.myMember = await state.store.getMyMember();
  state.directory = await state.store.listDirectory();
  if (state.role === 'admin') {
    state.members = await state.store.listAllMembers();
    state.visitations = await state.store.listVisitations();
    try { state.profiles = await state.store.listProfiles(); } catch (err) { /* ignore */ }
  }
  state.meDraft = null;
}

async function switchTab(tab) {
  if (!isTabValid(tab)) return;
  if (state.tab === tab) { try { window.scrollTo({ top: 0 }); } catch (e) {} return; }
  state.tab = tab;
  if (tab === 'me') state.meDraft = state.myMember ? clone(state.myMember) : blankMember();
  if (tab === 'attendance' && state.role === 'admin') {
    await reloadAttendance();
    if (state.attendanceView === 'stats') await loadAttRange();
  }
  if (tab === 'settings' && state.role === 'admin') {
    await reloadSettings();
    try { state.profiles = await state.store.listProfiles(); } catch (err) { /* ignore */ }
    state.deptDraft = null;
    state.posDraft = null;
    state.setQ = '';
  }
  renderApp();
  try { window.scrollTo({ top: 0 }); } catch (e) {}
}

async function afterSignIn() {
  state.session = await state.store.getSession();
  if (!state.session) { state.role = null; state.tab = null; renderApp(); return; }
  state.role = state.session.role;
  state.tab = null;
  state.meDraft = null;
  await loadData();
  renderApp();
}

async function switchDemoRole(role) {
  if (!state.isDemo || state.role === role) return;
  await state.store.setRole(role);
  state.session = await state.store.getSession();
  state.role = state.session.role;
  state.tab = null;
  state.meDraft = null;
  state.noticeOpen = new Set();
  await loadData();
  renderApp();
  try { window.scrollTo({ top: 0 }); } catch (e) {}
  toast(role === 'admin' ? '교역자(관리자) 화면으로 전환했어요.' : '성도 화면으로 전환했어요.');
}

async function resetDemo() {
  const ok = await confirmDialog({
    title: '샘플 데이터를 처음 상태로 되돌릴까요?',
    message: '데모 모드에서 바꾼 내용이 모두 사라지고 처음 샘플 데이터로 돌아가요.',
    confirmLabel: '처음으로',
    danger: true
  });
  if (!ok) return;
  state.store.reset();
  state.session = await state.store.getSession();
  state.role = state.session.role;
  state.tab = null;
  state.dirQ = ''; state.dirDept = '전체';
  state.admQ = ''; state.admDept = '전체'; state.admPos = '전체';
  state.visQ = '';
  state.setQ = '';
  state.attendanceDate = lastSundayISO();
  state.attendanceDept = '장년부';
  state.attendanceView = 'check';
  state.attendancePeriod = '4w';
  state.attRangeRows = [];
  state.attStatsQ = '';
  state.attStatsDept = '전체';
  state.attStatsSort = 'rate-asc';
  state.settings = null;
  state.profiles = [];
  state.deptDraft = null;
  state.posDraft = null;
  state.noticeOpen = new Set();
  await loadData();
  renderApp();
  toast('샘플 데이터를 처음 상태로 되돌렸어요.');
}

async function doLogout() {
  const ok = await confirmDialog({ title: '로그아웃할까요?', message: '다음에 다시 로그인하면 그대로 이어서 사용할 수 있어요.', confirmLabel: '로그아웃' });
  if (!ok) return;
  try { await state.store.signOut(); } catch (e) { /* ignore */ }
  state.session = null; state.role = null; state.tab = null; state.myMember = null; state.meDraft = null; state.authView = 'login';
  state.notices = []; state.noticeOpen = new Set();
  renderApp();
}

/* ------------------------------------------------------------------ 인증 제출 */
async function handleAuthSubmit(ev) {
  ev.preventDefault();
  const form = ev.target;
  const v = state.authView;
  const errEl = document.getElementById('auth-error');
  const showErr = (msg) => { if (errEl) { errEl.textContent = msg; errEl.hidden = false; } };
  const val = (id) => { const el = document.getElementById(id); return el ? el.value : ''; };
  const btn = form.querySelector('button[type="submit"]');
  try {
    if (v === 'login') {
      const email = val('auth-email').trim();
      const pw = val('auth-pw');
      if (!email || !pw) return showErr('이메일과 비밀번호를 입력해 주세요.');
      setBusy(btn, true, '로그인 중…');
      await state.store.signIn(email, pw);
      await afterSignIn();
    } else if (v === 'signup') {
      const name = val('auth-name').trim();
      const email = val('auth-email').trim();
      const pw = val('auth-pw');
      if (!name) return showErr('이름을 입력해 주세요.');
      if (!email) return showErr('이메일을 입력해 주세요.');
      if (pw.length < 6) return showErr('비밀번호는 6자 이상으로 정해 주세요.');
      setBusy(btn, true, '가입 중…');
      const res = await state.store.signUp(email, pw, name);
      if (res && res.session) { await afterSignIn(); toast('가입을 환영해요! 내 교적에서 정보를 입력해 주세요.', 'ok'); }
      else { state.authView = 'login'; renderApp(); toast('가입 확인 이메일을 보냈어요. 이메일 인증 후 로그인해 주세요.'); }
    } else if (v === 'forgot') {
      const email = val('auth-email').trim();
      if (!email) return showErr('이메일을 입력해 주세요.');
      setBusy(btn, true, '보내는 중…');
      await state.store.resetPassword(email);
      state.authView = 'login';
      renderApp();
      toast('비밀번호 재설정 링크를 이메일로 보냈어요.');
    } else if (v === 'recovery') {
      const pw = val('auth-pw');
      const pw2 = val('auth-pw2');
      if (pw.length < 6) return showErr('비밀번호는 6자 이상으로 정해 주세요.');
      if (pw !== pw2) return showErr('두 비밀번호가 서로 달라요.');
      setBusy(btn, true, '바꾸는 중…');
      await state.store.updatePassword(pw);
      state.authView = 'login';
      await afterSignIn();
      toast('비밀번호를 바꿨어요.', 'ok');
    }
  } catch (err) {
    setBusy(btn, false);
    showErr(friendly(err));
  }
}

/* ------------------------------------------------------------------ 이벤트 */
function onOverlayClick() {
  if (confirmResolver) { resolveConfirm(false); return; }
  closeModal();
}

function onVisClick(btn) {
  const scope = btn.dataset.scope;
  const flag = btn.dataset.flag;
  const val = btn.dataset.val === '1';
  const d = scope === 'admin' ? state.adminDraft : state.meDraft;
  if (!d) return;
  d[flag] = val;
  const group = btn.closest('.vis');
  if (!group) return;
  $$('.vis-btn', group).forEach((b) => {
    const on = (b.dataset.val === '1') === !!d[flag];
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
  });
}

async function handleAction(target, ev) {
  const action = target.dataset.action;
  switch (action) {
    case 'tab': await switchTab(target.dataset.tab); break;
    case 'go-me': await switchTab('me'); break;
    case 'demo-role': await switchDemoRole(target.dataset.role); break;
    case 'demo-reset': await resetDemo(); break;
    case 'logout': await doLogout(); break;
    case 'retry-boot': await boot(); break;
    case 'close-modal': closeModal(); break;
    case 'confirm-ok': resolveConfirm(true); break;
    case 'confirm-cancel': resolveConfirm(false); break;

    case 'open-notices': openNoticesModal(); break;
    case 'notice-new': openNoticeForm(null); break;
    case 'notice-edit': if (target.dataset.id) openNoticeForm(target.dataset.id); break;
    case 'notice-pin': await toggleNoticePin(target.dataset.id); break;
    case 'notice-delete': await deleteNoticeFlow(target.dataset.id); break;

    case 'auth-view':
      state.authView = target.dataset.view;
      renderApp();
      break;

    case 'dir-dept':
      state.dirDept = target.dataset.dept;
      $$('#dir-chips .chip').forEach((c) => { const on = c.dataset.dept === state.dirDept; c.classList.toggle('active', on); c.setAttribute('aria-pressed', String(on)); });
      updateDirList();
      break;
    case 'dir-clear':
      state.dirQ = ''; state.dirDept = '전체';
      renderView();
      break;
    case 'open-public':
      openPublicModal(target.dataset.id);
      break;
    case 'open-family-member': {
      const id = target.dataset.id || '';
      const mode = target.dataset.mode === 'admin' ? 'admin' : 'public';
      const exists = mode === 'admin' ? (state.members || []).some((m) => m.id === id) : (state.directory || []).some((m) => m.id === id);
      if (!exists) { toast('해당 교적을 찾을 수 없어요.', 'error'); break; }
      if (mode === 'admin') openAdminModal(id); else openPublicModal(id);
      break;
    }
    case 'pick-family-member':
      openFamilyPicker(target.dataset.name || '', target.dataset.mode === 'admin' ? 'admin' : 'public', target.dataset.self != null ? target.dataset.self : undefined);
      break;
    case 'family-back': {
      const back = state.familyBack;
      state.familyBack = null;
      if (back && back.id) {
        if (back.mode === 'admin') openAdminModal(back.id); else openPublicModal(back.id);
      }
      break;
    }

    case 'vis':
      onVisClick(target);
      break;
    case 'pick-photo': {
      const scope = target.dataset.scope === 'admin' ? 'admin' : 'me';
      const input = document.getElementById(scope === 'admin' ? 'af-photo-input' : 'f-photo-input');
      if (input) input.click();
      break;
    }
    case 'remove-photo': {
      const scope = target.dataset.scope === 'admin' ? 'admin' : 'me';
      const d = scope === 'admin' ? state.adminDraft : state.meDraft;
      if (d) d.photo_url = null;
      refreshPhotoRow(scope);
      break;
    }

    case 'adm-dept':
      state.admDept = target.dataset.dept;
      $$('#adm-chips .chip').forEach((c) => { const on = c.dataset.dept === state.admDept; c.classList.toggle('active', on); c.setAttribute('aria-pressed', String(on)); });
      updateAdminList();
      break;
    case 'admin-new':
      closeModal();
      openAdminForm(null);
      break;
    case 'invite-info':
      closeModal();
      openInviteModal();
      break;
    case 'copy-field':
      await copyField(target.dataset.target);
      break;
    case 'copy-phone':
      await copyPhone(target);
      break;
    case 'admin-open':
      closeModal();
      openAdminModal(target.dataset.id);
      break;
    case 'admin-edit':
      closeModal();
      openAdminForm(target.dataset.id);
      break;
    case 'admin-approve':
      await approveMemberFlow(target.dataset.id);
      break;
    case 'admin-delete':
      await deleteMemberFlow(target.dataset.id);
      break;

    case 'set-role':
      await changeProfileRole(target);
      break;
    case 'set-dept-add':
      addDraftItem('dept');
      break;
    case 'set-dept-del':
      removeDraftItem('dept', Number(target.dataset.idx));
      break;
    case 'set-dept-up':
      moveDraftItem('dept', Number(target.dataset.idx), -1);
      break;
    case 'set-dept-down':
      moveDraftItem('dept', Number(target.dataset.idx), 1);
      break;
    case 'set-dept-save':
      await saveDraftList('dept');
      break;
    case 'set-pos-add':
      addDraftItem('pos');
      break;
    case 'set-pos-del':
      removeDraftItem('pos', Number(target.dataset.idx));
      break;
    case 'set-pos-save':
      await saveDraftList('pos');
      break;

    case 'vis-new':
      closeModal();
      openVisitationForm({ memberId: target.dataset.memberId || '' });
      break;
    case 'vis-edit': {
      const v = (state.visitations || []).find((x) => x.id === target.dataset.id);
      if (v) openVisitationForm({ visit: v });
      break;
    }
    case 'vis-delete':
      await deleteVisitationFlow(target.dataset.id);
      break;

    case 'att-dept':
      state.attendanceDept = target.dataset.dept;
      updateAttendanceUI();
      break;
    case 'att-view': {
      const view = target.dataset.view === 'stats' ? 'stats' : 'check';
      if (state.attendanceView === view) break;
      state.attendanceView = view;
      if (view === 'stats') await loadAttRange();
      else await reloadAttendance();
      renderView();
      try { window.scrollTo({ top: 0 }); } catch (e) { /* ignore */ }
      break;
    }
    case 'att-period': {
      const period = target.dataset.period || '4w';
      if (state.attendancePeriod === period) break;
      state.attendancePeriod = period;
      await loadAttRange();
      renderView();
      break;
    }
    case 'att-stats-dept':
      state.attStatsDept = target.dataset.dept;
      $$('#att-stats-chips .chip').forEach((c) => { const on = c.dataset.dept === state.attStatsDept; c.classList.toggle('active', on); c.setAttribute('aria-pressed', String(on)); });
      updateAttPeople();
      break;
    case 'att-status':
      await setAttStatus(target.dataset.id, target.dataset.status);
      break;
    case 'att-all':
      await markAllPresent();
      break;
    case 'att-last-sunday':
      state.attendanceDate = lastSundayISO();
      await reloadAttendance();
      renderView();
      break;
    default:
      break;
  }
}

document.addEventListener('click', (e) => {
  const el = e.target;
  if (!el || !el.closest) return;
  if (el.classList && el.classList.contains('modal-overlay')) { onOverlayClick(); return; }
  if (el.closest('a.tel')) return; // 전화 걸기 링크는 그대로 동작
  const target = el.closest('[data-action]');
  if (!target) return;
  const tag = (target.tagName || '').toLowerCase();
  if ((tag === 'article' || target.getAttribute('role') === 'button') && e.target !== target && e.target.closest('button, a')) return;
  handleAction(target, e).catch((err) => { console.error(err); toast(friendly(err), 'error'); });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const root = document.getElementById('modal-root');
    if (root && root.innerHTML) { if (confirmResolver) resolveConfirm(false); else closeModal(); }
    return;
  }
  if (e.key === 'Enter' || e.key === ' ') {
    const t = e.target;
    if (e.key === 'Enter' && t && (t.id === 'set-dept-new' || t.id === 'set-pos-new')) {
      e.preventDefault();
      addDraftItem(t.id === 'set-dept-new' ? 'dept' : 'pos');
      return;
    }
    if (t && t.getAttribute && t.getAttribute('role') === 'button' && t.dataset && t.dataset.action) {
      e.preventDefault();
      handleAction(t, e).catch((err) => { console.error(err); });
    }
  }
});

document.addEventListener('toggle', (e) => {
  const t = e.target;
  if (!t || !t.matches || !t.matches('details.notice-item')) return;
  const id = t.dataset.noticeId;
  if (!id) return;
  if (t.open) state.noticeOpen.add(id); else state.noticeOpen.delete(id);
}, true);

document.addEventListener('input', (e) => {
  const t = e.target;
  if (!t) return;
  if (t.dataset && t.dataset.draft) {
    const list = setDraftList(t.dataset.draft);
    const it = list && list[Number(t.dataset.idx)];
    if (it) it.name = t.value;
    return;
  }
  if (!t.id) return;
  if (t.id === 'dir-q') { state.dirQ = t.value; updateDirList(); }
  else if (t.id === 'adm-q') { state.admQ = t.value; updateAdminList(); }
  else if (t.id === 'vis-q') { state.visQ = t.value; updateVisList(); }
  else if (t.id === 'set-pq') { state.setQ = t.value; updateSettingsProfileList(); }
  else if (t.id === 'att-stats-q') { state.attStatsQ = t.value; updateAttPeople(); }
});

document.addEventListener('change', async (e) => {
  const t = e.target;
  if (!t) return;
  if (t.id === 'f-photo-input' || t.id === 'af-photo-input') {
    const scope = t.id === 'af-photo-input' ? 'admin' : 'me';
    const file = t.files && t.files[0];
    if (!file) return;
    if (!file.type || !file.type.startsWith('image/')) { toast('이미지 파일만 올릴 수 있어요.', 'error'); t.value = ''; return; }
    try {
      const dataUrl = await fileToSquareDataUrl(file, 480, 0.82);
      const d = scope === 'admin' ? state.adminDraft : state.meDraft;
      if (d) d.photo_url = dataUrl;
      refreshPhotoRow(scope);
      toast('사진을 준비했어요. 저장을 누르면 반영돼요.');
    } catch (err) {
      toast(err && err.message ? err.message : '사진을 불러오지 못했어요.', 'error');
    }
    t.value = '';
  } else if (t.id === 'adm-pos') {
    state.admPos = t.value;
    updateAdminList();
  } else if (t.id === 'att-date') {
    if (!t.value) return;
    state.attendanceDate = t.value;
    await reloadAttendance();
    renderView();
  } else if (t.id === 'att-stats-sort') {
    state.attStatsSort = t.value;
    updateAttPeople();
  }
});

document.addEventListener('submit', (e) => {
  if (!e.target) return;
  if (e.target.id === 'auth-form') handleAuthSubmit(e);
  else if (e.target.id === 'set-info-form') saveChurchInfo(e);
});

/* ------------------------------------------------------------------ 서비스 워커 */
function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol !== 'https:') return;
  const doReg = () => navigator.serviceWorker.register('./sw.js').catch(() => {});
  if (document.readyState === 'complete') doReg();
  else window.addEventListener('load', doReg, { once: true });
}

/* ------------------------------------------------------------------ 시작 */
async function boot() {
  state.ready = false;
  state.fatal = null;
  state.isDemo = !isSupabaseConfigured();
  try {
    if (!state.isDemo) {
      const sb = await getSupabase();
      state.store = new SupabaseStore(sb);
      sb.auth.onAuthStateChange((event) => {
        if (event === 'PASSWORD_RECOVERY') {
          state.authView = 'recovery';
          if (state.ready) renderApp();
        } else if (event === 'SIGNED_OUT') {
          state.session = null; state.role = null; state.tab = null; state.myMember = null;
          if (state.ready) renderApp();
        }
      });
      state.session = await state.store.getSession();
      if (state.session) {
        state.role = state.session.role;
        state.tab = null;
        await loadData();
      }
    } else {
      state.store = new DemoStore();
      state.session = await state.store.getSession();
      state.role = state.session.role;
      state.tab = null;
      await loadData();
    }
  } catch (err) {
    console.error(err);
    state.fatal = friendly(err);
  }
  state.ready = true;
  renderApp();
  registerServiceWorker();
}

boot();
