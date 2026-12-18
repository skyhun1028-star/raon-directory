/* ============================================================================
 *  라온성은교회 교적부 · 설정 파일
 *  ---------------------------------------------------------------------------
 *  1) 아래 SUPABASE_URL / SUPABASE_ANON_KEY 를 비워 두면
 *     '미리보기 데모 모드'(localStorage 샘플 데이터)로 모든 기능이 바로 동작합니다.
 *  2) Supabase 프로젝트를 만든 뒤 두 값을 채우면
 *     실제 로그인 + 클라우드 DB(Supabase PostgreSQL + RLS)로 전환됩니다.
 *
 *  · SUPABASE_URL      : Supabase Dashboard > Project Settings > API > Project URL
 *  · SUPABASE_ANON_KEY : 같은 화면의 anon / public key  (service_role 키는 넣지 마세요!)
 * ========================================================================== */
window.RAON_CONFIG = {
  SUPABASE_URL: 'https://uvuohkdxenqpnbsdxscr.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_W-EHA810N2nFJ6P4CM-viA_7v9AKFnF',

  CHURCH: {
    name: '라온성은교회',
    denomination: '대한예수교장로회 합동',
    seniorPastor: '김남일 목사',
    address: '충남 천안시 서북구 성정2동',
    website: 'https://www.rosechurch.kr'
  }
};
