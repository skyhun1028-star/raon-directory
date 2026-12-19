/* ============================================================================
 * 라온성은교회 교적부 · 미리보기 데모용 샘플 데이터
 * ----------------------------------------------------------------------------
 * Supabase 를 아직 연결하지 않았을 때(localStorage 데모 모드)만 사용됩니다.
 * 실제 서비스에서는 이 파일의 데이터는 전혀 쓰이지 않습니다.
 * ========================================================================== */
(function () {
  'use strict';

  function pad(n) { return String(n).padStart(2, '0'); }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addDays(base, delta) {
    var d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
    d.setDate(d.getDate() + delta);
    return d;
  }
  function lastSunday(base) { return addDays(base, -base.getDay()); }
  function rid(prefix) { return prefix + '-' + Math.random().toString(36).slice(2, 10); }

  window.buildRaonDemoData = function buildRaonDemoData() {
    var now = new Date();
    var stamp = now.toISOString();
    var lastSun = iso(lastSunday(now));
    var prevSun = iso(addDays(lastSunday(now), -7));
    var prev2Sun = iso(addDays(lastSunday(now), -14));
    var prev3Sun = iso(addDays(lastSunday(now), -21));

    // 공개 범위 기본값: 연락처·생년·주소·가족관계는 '교역자만', 기도제목·신앙·사진은 '전체 공개'
    function member(o) {
      var base = {
        id: rid('m'),
        user_id: null,
        phone: null,
        birth_date: null,
        birth_calendar: '양력',
        address: null,
        family: null,
        photo_url: null,
        faith_status: null,
        registered_date: null,
        prayer_request: null,
        phone_public: false,
        birth_public: false,
        address_public: false,
        family_public: false,
        prayer_public: true,
        faith_public: true,
        photo_public: true,
        is_approved: true,
        created_at: stamp,
        updated_at: stamp
      };
      for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) base[k] = o[k];
      return base;
    }

    var members = [
      member({
        id: 'm01', user_id: 'demo-admin', name: '김남일', position: '목사', department: '교역자',
        phone: '010-555-0101', birth_date: '1969-03-12', address: '충남 천안시 서북구 성정동',
        family: '배우자 이정숙, 자녀 2명', faith_status: '세례', registered_date: '1998-04-05',
        prayer_request: '성도 한 사람 한 사람이 말씀 안에 뿌리내리고 이웃을 사랑하는 교회가 되도록'
      }),
      member({
        id: 'm02', name: '이정숙', position: '성도', department: '장년부',
        phone: '010-555-0102', phone_public: true, birth_date: '1971-08-21', birth_public: true,
        address: '충남 천안시 서북구 성정동', family: '남편 김남일, 자녀 2명',
        faith_status: '세례', registered_date: '1998-04-05',
        prayer_request: '남편의 목회와 아이들의 신앙을 위해 기도하고 있어요'
      }),
      member({
        id: 'm03', name: '박정훈', position: '장로', department: '남전도회',
        phone: '010-2200-1103', phone_public: true, birth_date: '1962-11-03',
        address: '충남 천안시 서북구 쌍용동', family: '배우자 최미경, 자녀 2명', family_public: true,
        faith_status: '세례', registered_date: '2001-03-11',
        prayer_request: '교회의 부흥과 다음 세대가 믿음 안에서 자라도록'
      }),
      member({
        id: 'm04', name: '최미경', position: '권사', department: '여전도회',
        phone: '010-2200-1104', birth_date: '1965-01-26', address: '충남 천안시 서북구 쌍용동',
        family: '배우자 박정훈, 자녀 2명', faith_status: '세례', registered_date: '2003-05-18',
        prayer_request: '홀로 계신 어머니의 건강과 평안을 위해'
      }),
      member({
        id: 'm05', name: '한상우', position: '안수집사', department: '남전도회',
        phone: '010-3300-1105', phone_public: true, birth_date: '1975-06-30',
        address: '충남 천안시 서북구 불당동', family: '배우자 오지혜, 딸 한지민', family_public: true,
        faith_status: '세례', registered_date: '2008-09-07',
        prayer_request: '허리 수술 후 회복이 순조롭고, 하루빨리 예배 자리로 돌아갈 수 있도록'
      }),
      member({
        id: 'm06', name: '오지혜', position: '집사', department: '여전도회',
        phone: '010-3300-1106', phone_public: true, birth_date: '1977-02-14',
        address: '충남 천안시 서북구 불당동', family: '남편 한상우, 딸 한지민',
        faith_status: '세례', registered_date: '2008-09-07',
        prayer_request: '가족 모두의 건강과 딸의 진로를 위해'
      }),
      member({
        id: 'm07', name: '서민준', position: '전도사', department: '교역자',
        phone: '010-4400-1107', phone_public: true, birth_date: '1994-09-15', birth_public: true,
        address: '충남 천안시 서북구 두정동', family: '부모님, 누나 1명',
        faith_status: '세례', registered_date: '2019-01-13',
        prayer_request: '청년부 공동체가 서로를 세워 주고, 지친 마음이 회복되도록'
      }),
      member({
        id: 'm08', user_id: 'demo-member', name: '김은혜', position: '성도', department: '청년부',
        phone: '010-5100-1108', phone_public: true, birth_date: '1999-04-22', birth_public: true,
        address: '충남 천안시 서북구 성정동', family: '부모님, 오빠 1명',
        faith_status: '세례', registered_date: '2012-04-08',
        prayer_request: '새 학기 공부와 마음의 평안, 그리고 좋은 이웃을 만나도록'
      }),
      member({
        id: 'm09', name: '정다은', position: '성도', department: '청년부',
        phone: '010-5100-1109', birth_date: '2001-07-08', address: '충남 천안시 서북구 백석동',
        family: '부모님, 동생 1명', faith_status: '세례', registered_date: '2015-03-01',
        prayer_request: '취업 준비에 지치지 않고, 좋은 면접 기회가 오도록'
      }),
      member({
        id: 'm10', name: '박현우', position: '성도', department: '청년부',
        phone: '010-5100-1110', phone_public: true, birth_date: '2000-12-01', birth_public: true,
        address: '충남 천안시 서북구 부성동', family: '부모님, 여동생 1명',
        faith_status: '입교', registered_date: '2016-11-06',
        prayer_request: '군 복무 기간 동안 건강하게, 믿음 안에서 지내도록'
      }),
      member({
        id: 'm11', name: '김예은', position: '성도', department: '중고등부',
        phone: '010-6100-1111', birth_date: '2011-05-17', birth_public: true,
        address: '충남 천안시 서북구 성정동', family: '부모님, 남동생 1명',
        faith_status: '유아세례', registered_date: '2013-06-02',
        prayer_request: '시험 기간에 마음이 평안하고 집중이 잘 되도록'
      }),
      member({
        id: 'm12', name: '이준서', position: '성도', department: '중고등부',
        phone: '010-6100-1112', birth_date: '2010-10-09', birth_public: true,
        address: '충남 천안시 서북구 쌍용동', family: '부모님, 누나 1명',
        faith_status: '유아세례', registered_date: '2014-03-09',
        prayer_request: '친구들과 사이좋게 지내고, 공부에 흥미를 잃지 않도록'
      }),
      member({
        id: 'm13', name: '김하준', position: '성도', department: '유년부',
        birth_date: '2018-02-25', birth_public: true, address: '충남 천안시 서북구 성정동',
        family: '부모님, 여동생 김하윤', faith_status: '유아세례', registered_date: '2019-04-14',
        prayer_request: '밝고 건강하게, 예수님을 좋아하는 아이로 자라도록'
      }),
      member({
        id: 'm14', name: '이서아', position: '성도', department: '유년부',
        birth_date: '2018-08-30', birth_public: true, address: '충남 천안시 서북구 불당동',
        family: '부모님, 오빠 1명', faith_status: '유아세례', registered_date: '2020-01-12',
        prayer_request: '독감을 이겨 내고 건강을 회복하도록'
      }),
      member({
        id: 'm15', name: '박지호', position: '성도', department: '유년부',
        birth_date: '2019-06-11', birth_public: true, address: '충남 천안시 서북구 두정동',
        family: '부모님', faith_status: '유아세례', registered_date: '2021-05-09',
        prayer_request: '유년부 친구들과 말씀을 즐겁게 배우도록'
      }),
      member({
        id: 'm16', name: '최유진', position: '성도', department: '새가족',
        phone: '010-7100-1116', phone_public: true, birth_date: '1988-01-19',
        address: '충남 천안시 서북구 백석동', family: '배우자 장민호, 자녀 1명', family_public: true,
        faith_status: '입교', registered_date: '2026-11-08',
        prayer_request: '새 교회에 잘 적응하고, 신앙이 날마다 자라도록'
      }),
      member({
        id: 'm17', name: '장민호', position: '성도', department: '새가족',
        phone: '010-7100-1117', birth_date: '1986-07-27', address: '충남 천안시 서북구 백석동',
        family: '배우자 최유진, 자녀 1명', faith_status: '미완료', registered_date: '2026-11-08',
        prayer_request: '가정이 말씀 안에서 든든히 세워지도록'
      }),
      member({
        id: 'm18', name: '김도윤', position: '성도', department: '새가족',
        phone: '010-7100-1118', birth_date: '1997-03-05', address: '충남 천안시 서북구 성정동',
        family: '부모님', faith_status: '미완료', registered_date: '2026-12-17',
        prayer_request: '교회에 첫발을 내디뎠어요. 말씀과 공동체에 잘 정착하고 싶어요',
        is_approved: false
      })
    ];

    var d = function (daysAgo) { return iso(addDays(now, -daysAgo)); };

    var visitations = [
      {
        id: 'v01', member_id: 'm05', member_name: '한상우',
        visit_date: d(9), visitor: '김남일 목사', visit_type: '가정심방',
        content: '허리 통증으로 몇 주째 예배에 함께하지 못한 성도를 가정으로 방문해 말씀과 기도를 나눔. 수술 일정을 함께 확인하고 가족 모두에게 위로를 전함.',
        follow_up_prayer: '수술 경과가 좋도록, 회복 후 기쁨으로 예배 자리로 돌아올 수 있도록',
        created_by: 'demo-admin', created_at: stamp, updated_at: stamp
      },
      {
        id: 'v02', member_id: 'm09', member_name: '정다은',
        visit_date: d(14), visitor: '서민준 전도사', visit_type: '면담·상담',
        content: '취업 준비로 마음이 지쳐 있다는 이야기를 듣고 한 시간 넘게 대화를 나눔. 청년부 공동체와 자연스럽게 연결될 수 있도록 함께 기도함.',
        follow_up_prayer: '다가오는 면접 일정에 좋은 결과가 있고, 마음에 평안이 회복되도록',
        created_by: 'demo-admin', created_at: stamp, updated_at: stamp
      },
      {
        id: 'v03', member_id: 'm16', member_name: '최유진',
        visit_date: d(20), visitor: '김남일 목사', visit_type: '새가족',
        content: '등록 후 첫 환영 방문. 신앙 배경과 가정 이야기를 나누고 새가족 교육 일정과 교회 생활을 안내함.',
        follow_up_prayer: '새가족 교육에 잘 적응하고, 배우자 민호 님도 함께 믿음의 길을 걷도록',
        created_by: 'demo-admin', created_at: stamp, updated_at: stamp
      },
      {
        id: 'v04', member_id: 'm14', member_name: '이서아',
        visit_date: d(27), visitor: '김남일 목사', visit_type: '병원심방',
        content: '독감으로 입원한 이서아 어린이를 병원에서 만나 기도함. 부모님과 함께 회복을 위해 기도하고 유년부 친구들의 안부를 전함.',
        follow_up_prayer: '완전히 회복되어 유년부 친구들과 즐겁게 만나도록',
        created_by: 'demo-admin', created_at: stamp, updated_at: stamp
      }
    ];

    var att = [];
    function mark(date, memberId, dept, status) {
      att.push({
        id: rid('a'), service_date: date, department: dept, member_id: memberId,
        status: status, recorded_by: 'demo-admin', created_at: stamp, updated_at: stamp
      });
    }
    // 지난 주일 (가장 최근 주일)
    mark(lastSun, 'm01', '교역자', 'present');
    mark(lastSun, 'm02', '장년부', 'present');
    mark(lastSun, 'm03', '남전도회', 'present');
    mark(lastSun, 'm04', '여전도회', 'absent');
    mark(lastSun, 'm05', '남전도회', 'absent');
    mark(lastSun, 'm06', '여전도회', 'present');
    mark(lastSun, 'm07', '교역자', 'present');
    mark(lastSun, 'm08', '청년부', 'present');
    mark(lastSun, 'm09', '청년부', 'present');
    mark(lastSun, 'm10', '청년부', 'present');
    mark(lastSun, 'm11', '중고등부', 'present');
    mark(lastSun, 'm12', '중고등부', 'absent');
    mark(lastSun, 'm13', '유년부', 'present');
    mark(lastSun, 'm14', '유년부', 'present');
    mark(lastSun, 'm15', '유년부', 'present');
    mark(lastSun, 'm16', '새가족', 'present');
    // m17 장민호는 일부러 체크하지 않음 (미체크 상태 시연)
    // 그 전 주일
    mark(prevSun, 'm01', '교역자', 'present');
    mark(prevSun, 'm02', '장년부', 'present');
    mark(prevSun, 'm03', '남전도회', 'present');
    mark(prevSun, 'm04', '여전도회', 'present');
    mark(prevSun, 'm05', '남전도회', 'absent');
    mark(prevSun, 'm06', '여전도회', 'present');
    mark(prevSun, 'm07', '교역자', 'present');
    mark(prevSun, 'm08', '청년부', 'absent');
    mark(prevSun, 'm09', '청년부', 'present');
    mark(prevSun, 'm10', '청년부', 'present');
    mark(prevSun, 'm11', '중고등부', 'present');
    mark(prevSun, 'm12', '중고등부', 'present');
    mark(prevSun, 'm13', '유년부', 'present');
    mark(prevSun, 'm14', '유년부', 'absent');
    mark(prevSun, 'm15', '유년부', 'present');
    mark(prevSun, 'm16', '새가족', 'present');
    mark(prevSun, 'm17', '새가족', 'absent');
    // 두 주 전 주일 — 한상우(m05)·장민호(m17) 결석
    mark(prev2Sun, 'm01', '교역자', 'present');
    mark(prev2Sun, 'm02', '장년부', 'present');
    mark(prev2Sun, 'm03', '남전도회', 'present');
    mark(prev2Sun, 'm04', '여전도회', 'present');
    mark(prev2Sun, 'm05', '남전도회', 'absent');
    mark(prev2Sun, 'm06', '여전도회', 'present');
    mark(prev2Sun, 'm07', '교역자', 'present');
    mark(prev2Sun, 'm08', '청년부', 'present');
    mark(prev2Sun, 'm09', '청년부', 'present');
    mark(prev2Sun, 'm10', '청년부', 'present');
    mark(prev2Sun, 'm11', '중고등부', 'present');
    mark(prev2Sun, 'm12', '중고등부', 'present');
    mark(prev2Sun, 'm13', '유년부', 'present');
    mark(prev2Sun, 'm14', '유년부', 'present');
    mark(prev2Sun, 'm15', '유년부', 'present');
    mark(prev2Sun, 'm16', '새가족', 'present');
    mark(prev2Sun, 'm17', '새가족', 'absent');
    // 세 주 전 주일 — 한상우(m05)·이준서(m12)·장민호(m17) 결석
    mark(prev3Sun, 'm01', '교역자', 'present');
    mark(prev3Sun, 'm02', '장년부', 'present');
    mark(prev3Sun, 'm03', '남전도회', 'present');
    mark(prev3Sun, 'm04', '여전도회', 'present');
    mark(prev3Sun, 'm05', '남전도회', 'absent');
    mark(prev3Sun, 'm06', '여전도회', 'present');
    mark(prev3Sun, 'm07', '교역자', 'present');
    mark(prev3Sun, 'm08', '청년부', 'present');
    mark(prev3Sun, 'm09', '청년부', 'present');
    mark(prev3Sun, 'm10', '청년부', 'present');
    mark(prev3Sun, 'm11', '중고등부', 'present');
    mark(prev3Sun, 'm12', '중고등부', 'absent');
    mark(prev3Sun, 'm13', '유년부', 'present');
    mark(prev3Sun, 'm14', '유년부', 'present');
    mark(prev3Sun, 'm15', '유년부', 'present');
    mark(prev3Sun, 'm16', '새가족', 'present');
    mark(prev3Sun, 'm17', '새가족', 'absent');

    // 교역자 ‘설정’ 탭에서 관리하는 교회 기본값 (실제 서비스에서는 church_settings 테이블 id=1 행)
    var settings = {
      church_name: '라온성은교회',
      subtitle: '우리 교회 교인들의 따뜻한 교적부',
      invite_message: '우리 교회 교적부가 열렸어요! 아래 주소로 들어가 회원가입한 뒤 ‘내 교적’에 정보를 입력해 주세요. 교역자 승인 후 교인 수첩에 보여요.',
      departments: ['유년부', '중고등부', '청년부', '남전도회', '여전도회', '장년부', '새가족', '교역자'],
      positions: ['성도', '집사', '안수집사', '권사', '장로', '전도사', '목사']
    };

    // 교인 수첩 1줄 공지 바·공지 모달용 샘플 공지 (실제 서비스에서는 notices 테이블)
    var notices = [
      {
        id: 'n01', title: '이번 주일 오후 2시 찬양예배 안내',
        body: '이번 주일 오후 2시에 찬양예배가 있습니다.\n성도님들의 많은 참여와 기도를 부탁드려요.\n\n· 일시: 이번 주일 오후 2시\n· 장소: 본당',
        is_pinned: true, author_id: 'demo-admin',
        created_at: addDays(now, -2).toISOString(), updated_at: addDays(now, -2).toISOString()
      },
      {
        id: 'n02', title: '유년부 성탄 발표회 준비 모임',
        body: '유년부 성탄 발표회를 준비하는 모임이 다음 주 토요일 오전 10시에 있습니다.\n학부모님과 유년부 교역자 선생님들께서는 시간을 비워 주세요.',
        is_pinned: false, author_id: 'demo-admin',
        created_at: addDays(now, -1).toISOString(), updated_at: addDays(now, -1).toISOString()
      }
    ];

    // 교역자 ‘설정’ 탭의 권한 관리용 사용자 목록 (profiles)
    var profiles = [
      { id: 'demo-admin', email: 'pastor@demo.local', display_name: '김남일', role: 'admin', created_at: stamp },
      { id: 'demo-member', email: 'member@demo.local', display_name: '김은혜', role: 'member', created_at: stamp },
      { id: 'demo-user-daeun', email: 'daeun@demo.local', display_name: '정다은', role: 'member', created_at: stamp },
      { id: 'demo-user-minjun', email: 'minjun@demo.local', display_name: '서민준', role: 'member', created_at: stamp },
      { id: 'demo-user-hyunwoo', email: 'hyunwoo@demo.local', display_name: '박현우', role: 'member', created_at: stamp }
    ];

    return {
      version: 1,
      role: 'member',
      members: members,
      visitations: visitations,
      attendance: att,
      settings: settings,
      profiles: profiles,
      notices: notices
    };
  };
})();
