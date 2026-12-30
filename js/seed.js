/* MOLP CLIENT ROOM — constants & 4 fictional sample projects */
(function () {
  'use strict';
  const MCR = window.MCR;
  const U = MCR.U;

  MCR.STAGES = ['의뢰 접수', '브랜드 조사', '고객사 미팅', '요구사항 확정', '리서치', '기획', '피드백', '제작', '납품'];

  MCR.DOC_SECTIONS = [
    ['basic', '브랜드 기본 정보'],
    ['story', '창업자의 이야기'],
    ['origin', '브랜드 설립 배경'],
    ['philosophy', '브랜드 철학과 가치관'],
    ['persona', '브랜드의 성격'],
    ['audience', '주요 고객층'],
    ['products', '판매 제품 및 서비스'],
    ['promotion', '현재 홍보 방식'],
    ['problems', '현재 겪고 있는 문제'],
    ['purpose', '이번 의뢰의 목적'],
    ['desired', '원하는 마케팅 방향'],
    ['avoid', '지양하는 마케팅 방향']
  ];

  MCR.REQ_ITEMS = [
    ['method', '원하는 마케팅 방식'],
    ['target', '핵심 홍보 대상'],
    ['audience', '타깃 고객'],
    ['kpi', '기대 성과 및 KPI'],
    ['budget', '예산'],
    ['operating', '운영 기간'],
    ['production', '제작 기간'],
    ['deliverables', '제작물 목록'],
    ['scope', '제작 범위'],
    ['revisions', '수정 가능 횟수'],
    ['assets', '제공 가능한 자료'],
    ['constraints', '제약사항']
  ];

  MCR.RESEARCH_CATS = ['브랜드 분석', '제품 분석', '소비자 심리', '행동과학', '마케팅 이론', '레퍼런스', '제작자의 관찰과 사유'];

  MCR.PROPOSAL_SECTIONS = [
    ['question', '프로젝트의 핵심 질문'],
    ['problem', '문제 정의'],
    ['lens', '제작자의 시선'],
    ['concept', '캠페인 콘셉트'],
    ['story', '스토리텔링'],
    ['video', '홍보 영상 기획'],
    ['web', '참여형 웹 콘텐츠'],
    ['physical', '오프라인 및 실물 콘텐츠'],
    ['theory', '적용한 이론'],
    ['effect', '기대 효과'],
    ['schedule', '제작 일정']
  ];

  MCR.CUE_TYPES = {
    call: { ko: '전화 수신', en: 'INCOMING CALL' },
    email: { ko: '신규 이메일 도착', en: 'NEW EMAIL' },
    message: { ko: '고객사 메시지 수신', en: 'CLIENT MESSAGE' },
    document: { ko: '브랜드 문서 도착', en: 'BRAND DOCUMENT' },
    feedback: { ko: '수정 및 피드백 요청', en: 'REVISION REQUEST' },
    approval: { ko: '기획안 승인', en: 'PROPOSAL APPROVED' },
    delivery: { ko: '최종 납품 완료', en: 'FINAL DELIVERY' },
    opening: { ko: '프로젝트 오프닝', en: 'PROJECT OPENING' },
    blackout: { ko: '검은 화면 전환', en: 'BLACKOUT' }
  };

  MCR.CUE_TYPE_ORDER = ['call', 'email', 'message', 'document', 'feedback', 'approval', 'delivery', 'opening', 'blackout'];
  MCR.SFX_PRESETS = [['ringtone', 'RINGTONE'], ['chime', 'CHIME'], ['notify', 'NOTIFY'], ['message', 'MESSAGE'], ['stamp', 'STAMP'], ['success', 'SUCCESS'], ['none', 'NONE']];
  MCR.ANIMATIONS = [['fade', 'FADE'], ['slide-up', 'SLIDE UP'], ['stamp', 'STAMP'], ['typewriter', 'TYPEWRITER'], ['none', 'NONE']];
  MCR.PROD_CATS = ['VIDEO', 'INTERACTIVE', 'PHYSICAL'];
  MCR.PROD_STATUS = ['진행 전', '제작 중', '완료'];

  function mkCue(o) {
    return Object.assign({
      id: U.uid('cue'), key: '', type: 'document', name: '', sender: '', senderRole: '', title: '', body: '',
      avatar: null, animation: 'fade', delay: 0, hold: 0, typingSpeed: 35, sfx: 'chime', autoClose: false, chain: false
    }, o);
  }

  MCR.buildCueForType = function (type, project, key) {
    const p = project || { name: 'PROJECT', ceo: '대표', tagline: '' };
    const ceo = p.ceo || '대표';
    const base = { id: U.uid('cue'), key: key || '', type: type };
    if (type === 'call') return mkCue(Object.assign(base, { name: '전화 수신', sender: ceo, senderRole: p.name + ' 대표', title: '새로운 프로젝트 의뢰', body: p.name + ' 프로젝트 문의', animation: 'fade', delay: 3, hold: 0, sfx: 'ringtone', autoClose: false, chain: true }));
    if (type === 'email') return mkCue(Object.assign(base, { name: '신규 이메일 도착', sender: ceo + ' (' + p.name + ')', title: p.name + ' 캠페인 의뢰', body: '안녕하세요, ' + ceo + '입니다.\n' + p.name + '의 ' + (p.tagline || '캠페인') + ' 건으로 연락드립니다.\n자세한 내용은 브랜드 문서와 함께 전달드릴게요.', animation: 'slide-up', delay: 0, hold: 5, sfx: 'notify', autoClose: true }));
    if (type === 'message') return mkCue(Object.assign(base, { name: '고객사 메시지 수신', sender: ceo, senderRole: p.name + ' 대표', body: '안녕하세요! ' + p.name + ' ' + ceo + '입니다.\n' + (p.tagline || '캠페인') + ' 건으로 연락드렸어요.\n혹시 이번 주에 짧게 통화 가능하실까요?', animation: 'fade', delay: 0, hold: 4, typingSpeed: 38, sfx: 'message', autoClose: true }));
    if (type === 'document') return mkCue(Object.assign(base, { name: '브랜드 문서 도착', sender: p.name, title: p.name + ' 브랜드 문서', body: (p.tagline || '브랜드 문서') + '\n브랜드 문서가 도착했습니다.', animation: 'stamp', delay: 0, hold: 6, sfx: 'stamp', autoClose: true }));
    if (type === 'feedback') return mkCue(Object.assign(base, { name: '수정 및 피드백 요청', sender: ceo, title: '기획안 1차 피드백', body: '첫 번째 수정 사항을 정리해 드립니다.\n전체 흐름은 좋습니다. 세부 표현만 다듬어 주세요.', animation: 'slide-up', delay: 0, hold: 6, sfx: 'notify', autoClose: true }));
    if (type === 'approval') return mkCue(Object.assign(base, { name: '기획안 승인', sender: ceo, title: p.name + ' 기획안 승인', body: '방향 좋습니다. 이대로 제작 진행해 주세요.', animation: 'stamp', delay: 0, hold: 6, sfx: 'success', autoClose: true }));
    if (type === 'delivery') return mkCue(Object.assign(base, { name: '최종 납품 완료', sender: 'MOLP STUDIO', title: p.name + ' 캠페인 최종 납품', body: '모든 제작물을 전달드립니다.\n함께해 주셔서 감사합니다.', animation: 'fade', delay: 0, hold: 8, sfx: 'chime', autoClose: true }));
    if (type === 'opening') return mkCue(Object.assign(base, { name: '프로젝트 오프닝', sender: '', title: p.name, body: p.tagline || '', animation: 'fade', delay: 0, hold: 6, sfx: 'chime', autoClose: true }));
    if (type === 'blackout') return mkCue(Object.assign(base, { name: '검은 화면 전환', title: '', body: '', animation: 'none', delay: 0, hold: 0, sfx: 'none', autoClose: false }));
    return mkCue(Object.assign(base, { name: '커스텀 큐' }));
  };

  function buildCues(project, overridesByType) {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
    return MCR.CUE_TYPE_ORDER.map(function (type, i) {
      const c = MCR.buildCueForType(type, project, keys[i]);
      if (overridesByType && overridesByType[type]) Object.assign(c, overridesByType[type]);
      return c;
    });
  }

  function docsFrom(obj) {
    const out = { sections: {}, raw: obj.raw || '' };
    MCR.DOC_SECTIONS.forEach(function (s) { out.sections[s[0]] = (obj.sections && obj.sections[s[0]]) || ''; });
    return out;
  }
  function reqFrom(list) {
    const map = {};
    (list || []).forEach(function (r) { map[r[0]] = r; });
    return MCR.REQ_ITEMS.map(function (ri) {
      const r = map[ri[0]] || [];
      return { id: ri[0], label: ri[1], value: r[1] || '', confirmed: !!r[2], note: r[3] || '' };
    });
  }
  function proposalFrom(sections) {
    const out = {};
    MCR.PROPOSAL_SECTIONS.forEach(function (s) { out[s[0]] = (sections && sections[s[0]]) || ''; });
    return out;
  }
  function proposalCopy(sections) {
    const out = {};
    MCR.PROPOSAL_SECTIONS.forEach(function (s) { out[s[0]] = (sections && sections[s[0]]) || ''; });
    return out;
  }
  MCR.proposalCopy = proposalCopy;

  /* =========================================================
     CLIENT 001 — UNSEEN
     ========================================================= */
  const unseen = {
    id: 'p_unseen', no: 'CLIENT 001', name: 'UNSEEN', industry: '향수 브랜드', ceo: '한서윤',
    product: '시그니처 퍼퓸 컬렉션 「ORDRE 01–04」', startDate: '2026-11-02', dueDate: '2026-12-18',
    budget: '4,800,000원', status: 7, brandColor: '#6B5B4E', logo: null, fictional: true,
    tagline: '향의 순서를 하나의 이야기로 표현하는 캠페인',
    requestSummary: '신규 퍼퓸 컬렉션 「ORDRE」의 출시에 맞춰, 향을 시간의 순서로 경험하게 만드는 캠페인을 의뢰드립니다. 인스타그램 릴스 3편과 향별 이야기를 담은 웹 콘텐츠, 오프라인 카드 패키지를 생각하고 있습니다.',
    clientProfile: { name: '한서윤', role: 'UNSEEN 대표 · 조향사', avatar: null },
    docs: docsFrom({
      raw: '# 브랜드 기본 정보\nUNSEEN은 서울의 독립 향수 스튜디오다. 향의 이름이 아니라 향의 순서를 판매한다.\n\n# 창업자의 이야기\n한서윤 대표는 조향 수업에서 같은 향도 먼저 맡느냐 나중에 맡느냐에 따라 다른 기억이 된다는 것을 알게 됐다.\n\n# 이번 의뢰의 목적\n「ORDRE」 런칭에 맞춰 향의 순서를 경험하게 하는 캠페인을 만든다.',
      sections: {
        basic: 'UNSEEN은 2024년 서울에 문을 연 독립 향수 스튜디오다. 향수 이름이 아니라 ‘향의 순서’를 판매한다는 문장을 내세우며, 컬렉션 「ORDRE」를 중심으로 운영되고 있다.',
        story: '창업자 한서윤은 조향 수업을 듣던 시절, 같은 향이라도 먼저 맡느냐 나중에 맡느냐에 따라 전혀 다른 기억이 된다는 사실을 알게 됐다. 그날의 기록이 「ORDRE」의 출발점이 됐다.',
        origin: '대형 브랜드의 향수 광고가 늘 향을 설명하는 데 머문다는 점에서 출발했다. 설명을 줄이고 경험의 순서를 설계하면 향이 더 오래 남는다고 믿었다.',
        philosophy: '“향은 설명되는 것이 아니라, 기억되는 것이다.” 제품보다 경험의 순서를 먼저 설계한다.',
        persona: '조용하고 정확하다. 과장하지 않지만 디테일에 집착한다. 오래 남는 한 문장을 위해 여러 번 고쳐 쓴다.',
        audience: '25–38세, 자기만의 취향을 기록하는 사람들. 향수를 냄새가 아니라 태도로 소비하는 고객층.',
        products: '시그니처 퍼퓸 「ORDRE 01–04」(50ml), 디스커버리 세트(4×5ml), 리필 파우치.',
        promotion: '인스타그램 @unseen.ordre, 매장 시향 테이블, 소수의 향 블로거 협업.',
        problems: '브랜드 설명이 길어질수록 첫 경험이 흐려진다. ‘순서’라는 핵심 개념이 이미지로 전달되지 않으면 결국 또 하나의 향수로 보인다.',
        purpose: '「ORDRE」 런칭에 맞춰, 향의 순서를 한눈에 경험하는 캠페인과 릴스 3편, 웹 콘텐츠, 패키지 카드를 제작한다.',
        desired: '설명보다 시간으로 보여 주는 영상. 서두르지 않는 호흡의 숏폼. 질감이 살아 있는 인쇄물.',
        avoid: '원료를 나열하는 향수 광고 문법, 과한 그라데이션과 글로우 효과, ‘특별한 하루’ 같은 상투적 카피.'
      }
    }),
    messages: [
      { id: 'm_u1', sender: 'client', name: '한서윤', text: '안녕하세요, UNSEEN 한서윤입니다. 캠페인 관련해서 몇 가지 먼저 여쭤보고 싶어요.', at: '2026-11-04 10:12', read: true },
      { id: 'm_u2', sender: 'molp', name: 'MOLP', text: '안녕하세요 한서윤 대표님. MOLP입니다. 편하게 말씀 주세요.', at: '2026-11-04 10:18', read: true },
      { id: 'm_u3', sender: 'client', name: '한서윤', text: '릴스 3편이 따로 노는 느낌이 아니라 이어지는 느낌이었으면 해요.', at: '2026-11-04 10:24', read: true },
      { id: 'm_u4', sender: 'client', name: '한서윤', text: '그리고 향 이름이 아니라 순서로만 표기했으면 좋겠어요. 01, 02, 03, 04처럼요.', at: '2026-11-05 09:41', read: false },
      { id: 'm_u5', sender: 'molp', name: 'MOLP', text: '확인했습니다. 연작 구조로 설계하고, 이름 대신 순서 표기를 기본으로 잡겠습니다.', at: '2026-11-05 09:50', read: true }
    ],
    requirements: reqFrom([
      ['method', '인스타그램 릴스 3편 + 브랜드 웹 콘텐츠 1종 + 오프라인 카드 패키지', true, ''],
      ['target', '25–38세 취향 소비자', true, ''],
      ['audience', '자기 취향을 기록하는 도시 거주자', true, ''],
      ['kpi', '릴스 저장 수 1,000회, 웹 평균 체류 90초', true, ''],
      ['budget', '4,800,000원 (VAT 별도)', true, ''],
      ['operating', '2026-11-02 – 2026-12-18', true, ''],
      ['production', '6주 (촬영 2일 포함)', true, ''],
      ['deliverables', '릴스 3편(15–20초), 웹 콘텐츠 1종, 리플릿 카드 4종', true, ''],
      ['scope', '기획·촬영·편집·웹 퍼블리싱·인쇄 감리', false, '촬영 모델 섭외 포함 여부 확인 필요'],
      ['revisions', '2회 (단계별 1회)', false, '문서 수정 횟수 포함인지 대표님께 재확인'],
      ['assets', '제품 사진, 매장 사진, 조향 노트 원문', true, ''],
      ['constraints', '제품 로고 임의 변형 금지, 향료 원료 표기 범위 준수', false, '원료 표기 기준본 요청 중']
    ]),
    research: [
      { id: 'r_u1', category: '브랜드 분석', title: 'UNSEEN 기존 인스타그램 톤 분석', url: 'https://www.instagram.com/', summary: '게시물 대부분이 향 단독 클로즈업과 짧은 문장 한 줄로 구성되어 있다. 색은 저채도, 여백이 넓다.', insight: '브랜드는 이미 ‘조용한 문장’의 문법을 갖고 있다. 캠페인은 이 문법을 깨지 않고 시간의 축을 더해야 한다.', application: '릴스 전체에 한 화면 한 문장 원칙을 적용하고, 자막은 최대 두 줄로 제한한다.' },
      { id: 'r_u2', category: '소비자 심리', title: '계열 위치 효과(Serial Position Effect)', url: 'https://en.wikipedia.org/wiki/Serial-position_effect', summary: '목록의 처음과 마지막 항목이 중간 항목보다 더 잘 기억된다.', insight: '네 개의 향 중 첫 향과 마지막 향이 브랜드 전체의 인상을 결정한다.', application: '릴스 1편에 01을, 마지막 편의 마무리에 04를 배치해 ‘처음과 끝’을 기억의 축으로 삼는다.' },
      { id: 'r_u3', category: '행동과학', title: '피크–엔드 법칙(Peak–End Rule)', url: 'https://en.wikipedia.org/wiki/Peak%E2%80%93end_rule', summary: '경험은 가장 강렬한 순간과 마지막 순간을 중심으로 기억된다.', insight: '향의 ‘마지막 잔향’이 캠페인의 기억을 지배한다.', application: '각 릴스의 마지막 3초를 정지 화면과 잔향 컷으로 고정한다.' },
      { id: 'r_u4', category: '마케팅 이론', title: '경험 경제(Experience Economy)', url: 'https://hbr.org/1998/07/welcome-to-the-experience-economy', summary: '상품과 서비스를 넘어 경험을 설계할 때 고객은 더 높은 가치를 부여한다.', insight: '향수는 상품이 아니라 ‘경험의 순서’로 판매될 때 가격 이상의 의미가 된다.', application: '제품 스펙 대신 경험의 단계를 콘텐츠의 뼈대로 사용한다.' },
      { id: 'r_u5', category: '제작자의 관찰과 사유', title: '시향 테이블의 침묵', url: '', summary: '매장에서 고객은 향을 맡기 전보다 맡은 직후에 더 오래 머문다. 말은 줄어들고 손의 움직임이 늘어난다.', insight: '향의 경험은 언어보다 ‘멈춤’으로 표현된다.', application: '릴스에 의도적인 정지 구간과 느린 전환을 넣는다.' }
    ],
    proposal: {
      sections: proposalFrom({
        question: '향을 팔 것인가, 순서를 기억하게 할 것인가.',
        problem: '「ORDRE」의 핵심은 향의 순서인데, 기존 채널은 향을 하나씩 이름으로 소개하는 데 머물러 있다. 그래서 고객은 네 개의 향을 ‘네 개의 제품’으로만 기억한다.',
        lens: '제작자는 향수를 정보가 아니라 시간의 편집으로 본다. 향의 경험은 멈춤과 전환의 리듬으로 전달된다고 본다.',
        concept: '「네 번의 숨」 — 첫 호흡부터 마지막 잔향까지, 네 개의 순간을 차례로 겪게 하는 연작 캠페인.',
        story: '01 호흡 · 02 잔상 · 03 온도 · 04 여운. 네 개의 장을 세 편의 릴스와 한 장의 웹 콘텐츠로 압축한다.',
        video: '릴스 3편 — 각 15–20초. 현장음 중심, 화면 전환 시 숫자 01→04 모션, 마지막 3초는 정지 화면과 카피.',
        web: '스크롤에 따라 향의 단계가 드러나는 원 페이지 웹 콘텐츠. 스크롤 속도가 곧 호흡 속도가 되도록 설계한다.',
        physical: '리플릿 카드 4종 — 앞면에는 숫자만, 뒷면에는 짧은 문장. 네 장을 겹치면 하나의 문장이 완성되는 구성.',
        theory: '피크–엔드 법칙(경험의 마지막이 기억을 결정), 계열 위치 효과(처음과 끝의 기억), 경험 경제(경험 설계로서의 향).',
        effect: '저장–재방문–구매로 이어지는 기억의 경로를 만든다. 런칭 4주 내 저장 1,000회, 웹 평균 체류 90초를 목표로 한다.',
        schedule: 'W1 리서치·기획 / W2 촬영 / W3 릴스 편집·웹 퍼블리싱 / W4 인쇄 감리 / W5–W6 피드백·납품'
      }),
      versions: [
        {
          id: 'v_u1', name: 'v1 — 첫 드래프트', savedAt: '2026-11-18 16:20',
          sections: proposalFrom({
            question: '향을 어떻게 ‘순서’로 느끼게 할 것인가.',
            problem: '「ORDRE」는 향의 순서를 판매하지만, 채널에서는 각 향이 개별 제품처럼 소개되고 있다.',
            lens: '향은 정보가 아니라 시간의 편집으로 전달된다.',
            concept: '「향의 순서」 — 네 개의 향을 하나의 흐름으로 겪게 하는 연작.',
            story: '01에서 04까지 차례로 이어지는 네 개의 장면.',
            video: '릴스 3편 — 각 15초, 숫자 모션과 잔향 컷.',
            web: '스크롤에 따라 향이 바뀌는 원 페이지.',
            physical: '향 카드 4종.',
            theory: '피크–엔드 법칙, 경험 경제.',
            effect: '런칭 인지 확대와 저장 수 증가.',
            schedule: '6주 — 기획 1주, 촬영 1주, 제작 3주, 납품 1주.'
          })
        }
      ]
    },
    production: [
      { id: 'pd_u1', category: 'VIDEO', title: '릴스 01 — 첫 호흡', status: '완료', checklist: [{ id: 'c1', text: '대본 확정', done: true }, { id: 'c2', text: '촬영', done: true }, { id: 'c3', text: '편집', done: true }, { id: 'c4', text: '자막·색보정', done: false }], notes: '첫 컷은 시향 테이블 클로즈업. 15초 버전 우선 완성.', image: null, resultUrl: 'https://example.com/unseen/reel-01' },
      { id: 'pd_u2', category: 'VIDEO', title: '릴스 02 — 잔상', status: '제작 중', checklist: [{ id: 'c1', text: '대본 확정', done: true }, { id: 'c2', text: '촬영', done: false }, { id: 'c3', text: '편집', done: false }], notes: '마지막 컷을 향 대신 ‘손’으로 바꾸는 피드백 반영.', image: null, resultUrl: '' },
      { id: 'pd_u3', category: 'INTERACTIVE', title: '스크롤 웹 콘텐츠 「네 번의 숨」', status: '제작 중', checklist: [{ id: 'c1', text: '와이어프레임', done: true }, { id: 'c2', text: '타이포그래피', done: true }, { id: 'c3', text: '스크롤 인터랙션', done: false }, { id: 'c4', text: '모바일 검수', done: false }], notes: '스크롤 속도에 비례해 문장이 드러나는 연출.', image: null, resultUrl: 'https://example.com/unseen/ordre' },
      { id: 'pd_u4', category: 'PHYSICAL', title: '리플릿 카드 4종', status: '진행 전', checklist: [{ id: 'c1', text: '문장 다듬기', done: false }, { id: 'c2', text: '용지·인쇄 감리', done: false }, { id: 'c3', text: '패키지 조립 테스트', done: false }], notes: '네 장을 겹치면 한 문장이 완성되는 구성. 뒷면 문장 두 줄 이내.', image: null, resultUrl: '' }
    ],
    delivery: { note: '릴스 3편 · 웹 콘텐츠 1종 · 리플릿 카드 4종을 최종 납품합니다. 원본 파일과 인쇄 감리 내역을 함께 전달드립니다.' },
    cues: buildCues({ name: 'UNSEEN', ceo: '한서윤', tagline: '향의 순서를 하나의 이야기로' }, {
      call: { sender: '한서윤', senderRole: 'UNSEEN 대표 · 조향사', title: '새로운 프로젝트 의뢰', body: 'UNSEEN 런칭 캠페인 문의', delay: 3, hold: 0, sfx: 'ringtone', animation: 'fade', autoClose: false, chain: true },
      email: { sender: '한서윤 (UNSEEN)', title: 'UNSEEN 런칭 캠페인 의뢰', body: '안녕하세요, UNSEEN 한서윤입니다.\n신규 컬렉션 「ORDRE」의 런칭 캠페인을 MOLP와 함께하고 싶어 연락드렸습니다.\n향의 순서를 하나의 이야기로 경험하게 하는 릴스 3편을 생각하고 있습니다.\n자세한 내용은 브랜드 문서와 함께 전달드릴게요.', delay: 0, hold: 5, sfx: 'notify', animation: 'slide-up', autoClose: true },
      message: { sender: '한서윤', senderRole: 'UNSEEN 대표', body: '대표님, 안녕하세요! UNSEEN의 한서윤입니다.\n신규 컬렉션 「ORDRE」 런칭 캠페인을 함께하고 싶어 연락드렸어요.\n릴스 3편과 웹 콘텐츠, 오프라인 카드까지 생각하고 있습니다.\n혹시 이번 주에 짧게 통화 가능하실까요?', delay: 0, hold: 4, typingSpeed: 38, sfx: 'message', animation: 'fade', autoClose: true },
      document: { sender: 'UNSEEN', title: 'UNSEEN 브랜드 문서', body: '조용하고 정확한 브랜드.\n향을 설명하지 않고, 순서로 기억하게 한다.\n25–38세, 취향을 기록하는 고객.\n키워드 — 순서, 잔향, 호흡, 기록.', delay: 0, hold: 6, sfx: 'stamp', animation: 'stamp', autoClose: true },
      feedback: { sender: '한서윤', title: '기획안 1차 피드백', body: '릴스 2편의 마지막 컷을 향이 아닌 ‘손’으로 바꿔 주세요.\n01~04 숫자 모션은 조금 더 느리게, 호흡처럼.\n카드 뒷면 문장은 두 줄 이내로 다듬어 주세요.', delay: 0, hold: 6, sfx: 'notify', animation: 'slide-up', autoClose: true },
      approval: { sender: '한서윤', title: '「네 번의 숨」 기획안 승인', body: '방향 좋습니다. 이대로 제작 진행해 주세요.', delay: 0, hold: 6, sfx: 'success', animation: 'stamp', autoClose: true },
      delivery: { sender: 'MOLP STUDIO', title: 'UNSEEN 런칭 캠페인 최종 납품', body: '릴스 3편 · 웹 콘텐츠 1종 · 리플릿 카드 4종\n6주간의 제작을 마칩니다.', delay: 0, hold: 8, sfx: 'chime', animation: 'fade', autoClose: true },
      opening: { title: 'UNSEEN', body: '향의 순서를 하나의 이야기로', delay: 0, hold: 6, sfx: 'chime', animation: 'fade', autoClose: true },
      blackout: { delay: 0, hold: 0, autoClose: false }
    }),
    stage: { ratio: '16:9', watermark: true, muted: false }
  };

  /* =========================================================
     CLIENT 002 — MARGIN
     ========================================================= */
  const margin = {
    id: 'p_margin', no: 'CLIENT 002', name: 'MARGIN', industry: '출판 브랜드', ceo: '윤재후',
    product: '독립출판·번역 에세이 시리즈 「여백 문고」', startDate: '2026-11-16', dueDate: '2027-01-08',
    budget: '3,600,000원', status: 5, brandColor: '#7A2E2E', logo: null, fictional: true,
    tagline: '책을 다른 사람의 세계로 들어가는 문으로 표현하는 캠페인',
    requestSummary: '「여백 문고」 신간 3종 출간에 맞춰, 책을 ‘다른 사람의 세계로 들어가는 문’으로 보여 주는 캠페인을 의뢰드립니다. 북트레일러 2편과 온라인 서점 랜딩, 북마크 세트를 구상하고 있습니다.',
    clientProfile: { name: '윤재후', role: 'MARGIN 편집장', avatar: null },
    docs: docsFrom({
      raw: '',
      sections: {
        basic: 'MARGIN은 번역 에세이와 독립출판을 중심으로 하는 작은 출판사다. “책은 남의 방에 들어가는 문”이라는 문장을 브랜드 문장으로 쓴다.',
        story: '편집자 윤재후는 서점에서 우연히 펼친 한 문장 때문에 번역가의 길로 들어섰다. 그 문장이 있던 페이지의 여백을 아직도 기억한다.',
        origin: '책 소개가 줄거리 요약에 머무는 동안, 아무도 책의 ‘문턱’을 말해 주지 않는다는 불만에서 시작했다.',
        philosophy: '“좋은 책은 설명이 아니라 초대로 기억된다.”',
        persona: '느리고 신중하다. 유머를 아끼지만 결정적인 순간에 쓴다.',
        audience: '20–40세, 서점을 산책하듯 돌아다니고 책의 판형과 종이까지 살피는 독자.',
        products: '「여백 문고」 시리즈(신간 3종), 정기구독 ‘문간 우편’, 북마크·책갈피 소품.',
        promotion: '출간 소식 뉴스레터, 독립서점 3곳의 진열, 인스타그램 계정.',
        problems: '신간이 나올 때마다 독자에게 닿기 전에 ‘요약’만 남는다. 브랜드가 가진 ‘문’이라는 이미지가 아직 시각화되지 않았다.',
        purpose: '「여백 문고」 신간 3종을 ‘다른 사람의 세계로 들어가는 문’으로 감각하게 하는 캠페인 제작.',
        desired: '책의 첫 문장과 종이의 질감이 살아 있는 영상. 독자가 직접 문을 여는 듯한 웹 경험.',
        avoid: '베스트셀러 마케팅 문법, ‘인생 책’ 같은 과장 카피, 가짜 독자 후기.'
      }
    }),
    messages: [
      { id: 'm_m1', sender: 'client', name: '윤재후', text: '안녕하세요, MARGIN 윤재후입니다. 신간 3종 캠페인 건으로 연락드립니다.', at: '2026-11-18 14:02', read: true },
      { id: 'm_m2', sender: 'molp', name: 'MOLP', text: '반갑습니다 편집장님. 브랜드 문서 잘 읽었습니다. ‘문’이라는 문장이 인상적이었습니다.', at: '2026-11-18 14:15', read: true },
      { id: 'm_m3', sender: 'client', name: '윤재후', text: '북트레일러는 2편이면 좋겠고, 한 편은 꼭 종이를 만지는 손이 나왔으면 합니다.', at: '2026-11-19 10:30', read: false },
      { id: 'm_m4', sender: 'client', name: '윤재후', text: '랜딩 페이지에서는 책의 첫 문장을 직접 ‘열어’ 보는 느낌이면 합니다.', at: '2026-11-19 10:33', read: false }
    ],
    requirements: reqFrom([
      ['method', '북트레일러 2편 + 온라인 랜딩 1종 + 북마크 세트', true, ''],
      ['target', '독립서점 방문 독자, 뉴스레터 구독자', true, ''],
      ['audience', '20–40세, 책의 물성을 즐기는 독자', true, ''],
      ['kpi', '랜딩 방문 3,000, 뉴스레터 클릭률 8%', true, ''],
      ['budget', '3,600,000원', true, ''],
      ['operating', '2026-11-16 – 2027-01-08', true, ''],
      ['production', '7주 (촬영 1일)', true, ''],
      ['deliverables', '북트레일러 2편(40–60초), 랜딩 1종, 북마크 3종', true, ''],
      ['scope', '기획·촬영·편집·웹 퍼블리싱·인쇄 감리', false, '인쇄 물량 별도 견적 필요'],
      ['revisions', '2회', true, ''],
      ['assets', '신간 3종 원고 첫 문장, 표지 시안, 종이 샘플', true, ''],
      ['constraints', '원서 저작권 표기 준수, 인용 분량 제한', false, '인용 허락 범위 확인 중']
    ]),
    research: [
      { id: 'r_m1', category: '브랜드 분석', title: 'MARGIN 뉴스레터 오프닝 문장 분석', url: '', summary: '뉴스레터는 늘 인사 없이 한 문장으로 시작한다. 독자를 바로 책 속으로 들여보내는 형식이다.', insight: '브랜드는 이미 ‘문턱’을 언어로 만들고 있다.', application: '캠페인 카피도 인사 없이 첫 문장으로 시작한다.' },
      { id: 'r_m2', category: '행동과학', title: '문턱 효과(Foot-in-the-door)', url: 'https://en.wikipedia.org/wiki/Foot-in-the-door_technique', summary: '작은 요청을 수락한 사람은 더 큰 요청도 수락할 가능성이 높다.', insight: '첫 문장을 읽게 하는 것이 책 구매보다 앞선 단계다.', application: '랜딩의 첫 화면에서 첫 문장 한 줄만 보여 주고, 클릭으로 페이지를 열게 한다.' },
      { id: 'r_m3', category: '레퍼런스', title: '서점 진열 연출 사례 조사', url: '', summary: '문 손잡이 모양 팝업과 책 표지를 문처럼 세운 진열 사례를 조사했다.', insight: '문이라는 은유는 오프라인에서도 즉시 이해된다.', application: '북마크를 문 손잡이 형태로 제작한다.' }
    ],
    proposal: {
      sections: proposalFrom({
        question: '책을 권하는 것인가, 문을 열어 주는 것인가.',
        problem: '신간 3종이 나올 때마다 요약과 추천사만 앞세워져, MARGIN이 가진 ‘문’의 이미지가 독자에게 닿지 않는다.',
        lens: '제작자는 책의 첫 문장을 ‘문 손잡이’로 본다. 독자가 손을 얹는 순간 캠페인이 시작된다.',
        concept: '「문을 여는 세 가지 방법」 — 손, 문장, 여백으로 세 권의 책에 들어가는 캠페인.',
        story: '문 손잡이(손) → 첫 문장(문장) → 페이지 사이 여백(여백). 각각이 한 권의 책과 맞물린다.',
        video: '북트레일러 2편. 1편 ‘손’은 종이 질감 클로즈업, 2편 ‘문장’은 첫 문장 타이포그래피 모션. 40–60초.',
        web: '랜딩 첫 화면에 첫 문장 한 줄만. 클릭하면 책의 세계가 열리며 세 권이 차례로 소개된다.',
        physical: '문 손잡이 형태 북마크 3종. 책에 끼우면 표지가 문처럼 보이는 구성.',
        theory: '문턱 효과(작은 요청의 연쇄), 전이 효과(은유의 일관성), 게슈탈트 폐합(여백을 독자가 채우게 하기).',
        effect: '랜딩 방문 3,000, 뉴스레터 클릭률 8%. 신간 3종의 ‘첫 문장’ 인지 확산.',
        schedule: 'W1 리서치·기획 / W2 촬영 / W3 트레일러 편집·랜딩 / W4 북마크 제작 / W5–W7 피드백·납품'
      }),
      versions: []
    },
    production: [
      { id: 'pd_m1', category: 'VIDEO', title: '북트레일러 1 — 손', status: '제작 중', checklist: [{ id: 'c1', text: '대본 확정', done: true }, { id: 'c2', text: '촬영', done: false }, { id: 'c3', text: '편집', done: false }], notes: '종이 질감 클로즈업. 45초 목표.', image: null, resultUrl: '' },
      { id: 'pd_m2', category: 'INTERACTIVE', title: '랜딩 「문을 여는 세 가지 방법」', status: '진행 전', checklist: [{ id: 'c1', text: '와이어프레임', done: false }, { id: 'c2', text: '타이포그래피', done: false }], notes: '첫 문장 클릭으로 열리는 구조.', image: null, resultUrl: '' },
      { id: 'pd_m3', category: 'PHYSICAL', title: '문 손잡이 북마크 3종', status: '진행 전', checklist: [{ id: 'c1', text: '형태 시안', done: false }, { id: 'c2', text: '인쇄 감리', done: false }], notes: '금속 도금 대신 두꺼운 지관으로.', image: null, resultUrl: '' }
    ],
    delivery: { note: '북트레일러 2편, 랜딩 1종, 북마크 3종을 납품합니다.' },
    cues: buildCues({ name: 'MARGIN', ceo: '윤재후', tagline: '책은 다른 사람의 세계로 들어가는 문' }, {
      call: { sender: '윤재후', senderRole: 'MARGIN 편집장', title: '새로운 프로젝트 의뢰', body: '여백 문고 신간 캠페인 문의', delay: 3, hold: 0, sfx: 'ringtone', autoClose: false, chain: true },
      email: { sender: '윤재후 (MARGIN)', title: '여백 문고 신간 3종 캠페인 의뢰', body: '안녕하세요, MARGIN 윤재후입니다.\n신간 3종 출간에 맞춘 캠페인을 함께하고 싶어 연락드렸습니다.\n책을 ‘다른 사람의 세계로 들어가는 문’으로 보여 주고 싶습니다.', delay: 0, hold: 5, sfx: 'notify', animation: 'slide-up', autoClose: true },
      message: { sender: '윤재후', senderRole: 'MARGIN 편집장', body: '편집장 윤재후입니다.\n신간 3종 캠페인 건으로 연락드렸어요.\n북트레일러 2편과 랜딩, 북마크 세트를 생각하고 있습니다.\n이야기 나눌 시간 괜찮으실까요?', delay: 0, hold: 4, typingSpeed: 38, sfx: 'message', autoClose: true },
      document: { sender: 'MARGIN', title: 'MARGIN 브랜드 문서', body: '느리고 신중한 출판사.\n책은 남의 방에 들어가는 문.\n20–40세, 책의 물성을 즐기는 독자.\n키워드 — 문, 여백, 첫 문장.', delay: 0, hold: 6, sfx: 'stamp', animation: 'stamp', autoClose: true },
      feedback: { sender: '윤재후', title: '기획안 1차 피드백', body: '랜딩 첫 화면 문장을 두 후보 중 짧은 쪽으로.\n북마크는 지관으로 제작해 주세요.\n트레일러 2편의 마지막 컷을 여백으로.', delay: 0, hold: 6, sfx: 'notify', animation: 'slide-up', autoClose: true },
      approval: { sender: '윤재후', title: '「문을 여는 세 가지 방법」 기획안 승인', body: '좋습니다. 이대로 제작 부탁드립니다.', delay: 0, hold: 6, sfx: 'success', animation: 'stamp', autoClose: true },
      delivery: { sender: 'MOLP STUDIO', title: 'MARGIN 신간 캠페인 최종 납품', body: '북트레일러 2편 · 랜딩 1종 · 북마크 3종', delay: 0, hold: 8, sfx: 'chime', autoClose: true },
      opening: { title: 'MARGIN', body: '책을 다른 사람의 세계로 들어가는 문으로', delay: 0, hold: 6, sfx: 'chime', autoClose: true },
      blackout: { delay: 0, hold: 0, autoClose: false }
    }),
    stage: { ratio: '16:9', watermark: true, muted: false }
  };

  /* =========================================================
     CLIENT 003 — ANOTHER TABLE
     ========================================================= */
  const table = {
    id: 'p_table', no: 'CLIENT 003', name: 'ANOTHER TABLE', industry: '소셜 다이닝', ceo: '문세아',
    product: '모르는 사람과 한 상을 함께하는 소셜 다이닝 시리즈 「낯선 식탁」', startDate: '2026-10-12', dueDate: '2026-12-05',
    budget: '6,200,000원', status: 4, brandColor: '#3F5B4A', logo: null, fictional: true,
    tagline: 'AI의 시선으로 인간의 만남을 표현하는 캠페인',
    requestSummary: '소셜 다이닝 「낯선 식탁」의 시즌 2를 알리는 캠페인을 의뢰드립니다. 사람들이 처음 만나 한 끼를 나누는 과정을 AI의 시선으로 관찰하는 다큐형 콘텐츠와 참여형 웹, 테이블 매트를 제작하고 싶습니다.',
    clientProfile: { name: '문세아', role: 'ANOTHER TABLE 대표', avatar: null },
    docs: docsFrom({
      raw: '',
      sections: {
        basic: 'ANOTHER TABLE은 모르는 사람 여섯 명이 한 상을 함께하는 소셜 다이닝을 기획하는 팀이다. “낯선 사람이 가장 정직해지는 자리”를 만든다.',
        story: '문세아는 유학 시절 혼자 앉은 식당에서 옆 테이블의 대화를 들으며, 낯선 사람과의 한 끼가 얼마나 많은 것을 바꾸는지 경험했다.',
        origin: '온라인이 아니라 ‘같은 식탁’에서 다시 연결되고 싶다는 생각에서 첫 dinner를 열었다.',
        philosophy: '“낯설음은 어색함이 아니라 가능성이다.”',
        persona: '따뜻하지만 관찰적이다. 사람들 사이의 침묵을 기록하고 의미를 찾는다.',
        audience: '23–35세, 새로운 사람을 만나고 싶지만 가벼운 네트워킹은 피하고 싶은 도시 거주자.',
        products: '소셜 다이닝 「낯선 식탁」 시즌 2 (월 2회), 시즌 패스, 오프라인 테이블 매트.',
        promotion: '인스타그램 후기 카드, 참가자 초대, 지역 커뮤니티 협업.',
        problems: '‘소셜 다이닝’이라는 카테고리 자체가 낯설어서, 참여 후기가 있어도 시작하기까지의 심리적 문턱이 높다.',
        purpose: '시즌 2 모집을 위한 캠페인 — 인간의 만남을 AI의 시선으로 관찰하는 다큐 콘텐츠와 참여형 웹 제작.',
        desired: '과장된 웃음 없이, 낯선 사람들이 서서히 풀리는 과정을 담은 관찰형 영상. 참여 신청을 고민하게 만드는 웹.',
        avoid: '친목 모임처럼 보이는 연출, ‘인싸’ 밈, 가짜 리액션.'
      }
    }),
    messages: [
      { id: 'm_t1', sender: 'client', name: '문세아', text: '안녕하세요, ANOTHER TABLE 문세아입니다. 시즌 2 캠페인을 같이 하고 싶습니다.', at: '2026-10-13 11:05', read: true },
      { id: 'm_t2', sender: 'molp', name: 'MOLP', text: '안녕하세요! ‘AI의 시선’이라는 발상이 흥미롭습니다. 어떤 의미인지 더 듣고 싶습니다.', at: '2026-10-13 11:20', read: true },
      { id: 'm_t3', sender: 'client', name: '문세아', text: '사람이 사람을 관찰하는 대신, 알고리즘이 처음 보는 사람들을 어떻게 이해하는지 보여 주고 싶어요.', at: '2026-10-13 11:28', read: true },
      { id: 'm_t4', sender: 'client', name: '문세아', text: '참여형 웹에서는 “AI가 예측한 나의 식탁” 같은 재미도 있었으면 합니다.', at: '2026-10-14 09:12', read: true },
      { id: 'm_t5', sender: 'molp', name: 'MOLP', text: '관찰 카메라의 시선과 AI가 던지는 짧은 질문을 겹쳐 보여 주는 방향으로 기획해 보겠습니다.', at: '2026-10-14 09:40', read: true }
    ],
    requirements: reqFrom([
      ['method', '다큐형 영상 2편 + 참여형 웹 1종 + 테이블 매트 제작', true, ''],
      ['target', '처음 만나는 사람과의 식사를 기록해 보는 기획', true, ''],
      ['audience', '23–35세 도시 거주자, 가벼운 네트워킹에 지친 사람', true, ''],
      ['kpi', '시즌 2 신청 300명, 웹 참여 1,500회', true, ''],
      ['budget', '6,200,000원', true, ''],
      ['operating', '2026-10-12 – 2026-12-05', true, ''],
      ['production', '8주 (촬영 3회)', true, ''],
      ['deliverables', '다큐 영상 2편(3–5분), 참여형 웹 1종, 테이블 매트 30장', true, ''],
      ['scope', '기획·촬영·편집·웹 퍼블리싱·매트 디자인', false, '참가자 초상권 동의서 범위 확인 필요'],
      ['revisions', '2회', true, ''],
      ['assets', 'dinner 현장 사진, 참가자 익명 인터뷰 텍스트', true, ''],
      ['constraints', '참가자 얼굴 노출 최소화, 개인정보 비식별 처리', true, '']
    ]),
    research: [
      { id: 'r_t1', category: '제작자의 관찰과 사유', title: '첫 10분의 침묵', url: '', summary: '지난 dinner 촬영 기록을 보면, 여섯 명이 앉은 뒤 첫 10분은 대화보다 시선과 접시 소리가 더 많다.', insight: '만남의 본질은 침묵이 풀리는 순간에 있다.', application: '다큐 영상의 전반부를 대화 없이 소리와 시선만으로 구성한다.' },
      { id: 'r_t2', category: '마케팅 이론', title: '난관 모델(Parasocial & Social proof in groups)', url: '', summary: '낯선 집단에서 사람들은 다른 사람의 행동을 관찰하며 안전을 판단한다.', insight: '참여 후기의 ‘분위기’보다 ‘행동의 순서’가 안전 신호가 된다.', application: '웹에서 한 끼의 진행 순서를 단계별로 보여 준다.' },
      { id: 'r_t3', category: '레퍼런스', title: '관찰형 다큐의 카메라 문법', url: '', summary: '고정 카메라와 핸드헬드의 교차, 그리고 ‘AI 시점’을 위한 초광각 전장 샷 사례를 조사했다.', insight: 'AI의 시선은 사람의 시선과 다른 높이와 화각으로 표현할 수 있다.', application: '천장 부착 초광각 컷을 AI 시점으로 사용한다.' }
    ],
    proposal: {
      sections: proposalFrom({
        question: 'AI는 낯선 사람들의 한 끼를 어떻게 이해할까.',
        problem: '소셜 다이닝은 후기로만 알려지고, 처음 참여하려는 사람에게 ‘어떤 일이 벌어지는지’ 과정은 보이지 않는다.',
        lens: '제작자는 만남을 ‘사건’이 아니라 ‘온도의 변화’로 본다. AI의 시선은 그 온도를 숫자와 문장으로 관찰한다.',
        concept: '「THE OTHER SIDE OF THE TABLE」 — AI가 여섯 명의 저녁을 관찰하고, 그 관찰이 사람의 대화로 되돌아오는 캠페인.',
        story: '1부 ‘관찰’ — AI가 낯선 사람들을 설명한다. 2부 ‘오해’ — 설명이 틀린 순간을 보여 준다. 3부 ‘만남’ — 대화가 시작된다.',
        video: '다큐 영상 2편. 천장 초광각 컷, 식탁 위 접시 소리, AI의 문장 자막이 화면을 관통한다.',
        web: '참여형 웹 「AI가 예측한 나의 식탁」 — 몇 가지 질문에 답하면 AI가 나의 저녁 짝을 예측하고, 시즌 2 신청으로 이어진다.',
        physical: '테이블 매트 30장. 매트 위에 식기 배치와 대화 질문이 인쇄되어 있다.',
        theory: '사회적 증거, 난관 모델, 서사 전이(Narrative Transportation).',
        effect: '시즌 2 신청 300명, 웹 참여 1,500회. ‘낯선 식탁’의 참여 문턱을 낮춘다.',
        schedule: 'W1–2 리서치·기획 / W3–5 촬영 / W6 편집·웹 / W7 매트 디자인 / W8 피드백·납품'
      }),
      versions: []
    },
    production: [
      { id: 'pd_t1', category: 'VIDEO', title: '다큐 1부 — 관찰', status: '제작 중', checklist: [{ id: 'c1', text: '촬영', done: true }, { id: 'c2', text: '참가자 동의서', done: true }, { id: 'c3', text: '편집', done: false }, { id: 'c4', text: 'AI 자막 디자인', done: false }], notes: '첫 10분 침묵을 소리로 버티는 구성.', image: null, resultUrl: '' },
      { id: 'pd_t2', category: 'INTERACTIVE', title: '참여형 웹 「AI가 예측한 나의 식탁」', status: '진행 전', checklist: [{ id: 'c1', text: '질문 설계', done: false }, { id: 'c2', text: '결과 카드 디자인', done: false }, { id: 'c3', text: '신청 연동', done: false }], notes: '질문 6개 → 예측 카드 → 신청 폼.', image: null, resultUrl: '' },
      { id: 'pd_t3', category: 'PHYSICAL', title: '테이블 매트 30장', status: '진행 전', checklist: [{ id: 'c1', text: '문구 인쇄안', done: false }, { id: 'c2', text: '내구성 테스트', done: false }], notes: '대화 질문 6개가 코스터 위치에 인쇄.', image: null, resultUrl: '' }
    ],
    delivery: { note: '다큐 영상 2편, 참여형 웹 1종, 테이블 매트 30장을 납품합니다.' },
    cues: buildCues({ name: 'ANOTHER TABLE', ceo: '문세아', tagline: 'AI의 시선으로 인간의 만남을 표현' }, {
      call: { sender: '문세아', senderRole: 'ANOTHER TABLE 대표', title: '새로운 프로젝트 의뢰', body: '시즌 2 캠페인 문의', delay: 3, hold: 0, sfx: 'ringtone', autoClose: false, chain: true },
      email: { sender: '문세아 (ANOTHER TABLE)', title: '낯선 식탁 시즌 2 캠페인 의뢰', body: '안녕하세요, ANOTHER TABLE 문세아입니다.\n시즌 2 모집을 위한 캠페인을 함께하고 싶습니다.\nAI의 시선으로 사람들의 만남을 표현하고 싶어요.', delay: 0, hold: 5, sfx: 'notify', animation: 'slide-up', autoClose: true },
      message: { sender: '문세아', senderRole: 'ANOTHER TABLE 대표', body: '문세아입니다.\n시즌 2 캠페인을 함께하고 싶어 연락드렸어요.\nAI가 처음 보는 사람들을 어떻게 설명하는지 보여 주고 싶습니다.\n이야기 나눌 수 있을까요?', delay: 0, hold: 4, typingSpeed: 38, sfx: 'message', autoClose: true },
      document: { sender: 'ANOTHER TABLE', title: 'ANOTHER TABLE 브랜드 문서', body: '모르는 사람 여섯 명의 한 상.\n낯설음은 가능성이다.\n23–35세 도시 거주자.\n키워드 — 관찰, 침묵, 온도, 만남.', delay: 0, hold: 6, sfx: 'stamp', animation: 'stamp', autoClose: true },
      feedback: { sender: '문세아', title: '기획안 1차 피드백', body: 'AI 자막은 반말 대신 관찰 기록처럼.\n참가자 얼굴 노출을 줄이고 손과 접시를 중심으로.\n웹 예측 결과 카드에 질문 하나 더.', delay: 0, hold: 6, sfx: 'notify', animation: 'slide-up', autoClose: true },
      approval: { sender: '문세아', title: '기획안 승인', body: '방향에 동의합니다. 제작 진행해 주세요.', delay: 0, hold: 6, sfx: 'success', animation: 'stamp', autoClose: true },
      delivery: { sender: 'MOLP STUDIO', title: 'ANOTHER TABLE 시즌 2 납품', body: '다큐 2편 · 참여형 웹 1종 · 테이블 매트 30장', delay: 0, hold: 8, sfx: 'chime', autoClose: true },
      opening: { title: 'ANOTHER TABLE', body: 'AI의 시선으로 인간의 만남을', delay: 0, hold: 6, sfx: 'chime', autoClose: true },
      blackout: { delay: 0, hold: 0, autoClose: false }
    }),
    stage: { ratio: '16:9', watermark: true, muted: false }
  };

  /* =========================================================
     CLIENT 004 — PAUSE
     ========================================================= */
  const pause = {
    id: 'p_pause', no: 'CLIENT 004', name: 'PAUSE', industry: '카페 브랜드', ceo: '오하람',
    product: '동네 카페 「PAUSE」 시그니처 메뉴와 공간', startDate: '2026-12-01', dueDate: '2027-01-22',
    budget: '2,900,000원', status: 2, brandColor: '#B07A2A', logo: null, fictional: true,
    tagline: '작은 캐릭터를 통해 공간의 쉼을 표현하는 캠페인',
    requestSummary: '동네 카페 PAUSE의 공간과 시그니처 메뉴를 알리는 캠페인을 의뢰드립니다. 작은 캐릭터가 공간 곳곳을 돌아다니는 짧은 애니메이션과 스티커, 매장 안내물을 생각하고 있습니다.',
    clientProfile: { name: '오하람', role: 'PAUSE 사장', avatar: null },
    docs: docsFrom({
      raw: '',
      sections: {
        basic: 'PAUSE는 2023년 동네 골목에 문을 연 작은 카페다. “잠시 멈추고 숨을 고르는 곳”을 표방한다.',
        story: '오하람 사장은 바쁜 회사 생활을 접고, 하루에 한 번은 멈출 수 있는 공간을 만들고 싶었다. 첫 손님은 매일 오후 세 시에 오는 할머니였다.',
        origin: '“카페가 너무 많지만, 멈출 수 있는 곳은 없다”는 생각에서 시작했다.',
        philosophy: '“쉼은 아무것도 안 하는 것이 아니라, 잠시 멈추는 것이다.”',
        persona: '다정하고 느긋하다. 작은 장난과 손글씨에서 유머가 묻어난다.',
        audience: '골목 주변 주민, 재택근무자, 혼자만의 시간이 필요한 사람들.',
        products: '시그니처 메뉴 「멈춤 라떼」「쉼표 티」, 베이글, 계절 메뉴.',
        promotion: '매장 앞 손글씨 보드, 단골의 입소문, 인스타그램.',
        problems: '멀리서 보면 그냥 동네 카페다. ‘쉼’이라는 차별점이 브랜드 캐릭터로 아직 자리 잡지 않았다.',
        purpose: 'PAUSE의 ‘쉼’을 작은 캐릭터로 시각화해, 공간과 메뉴를 알리는 캠페인 제작.',
        desired: '따뜻하고 느린 애니메이션, 만졌을 때 질감이 좋은 실물 스티커와 안내물.',
        avoid: '자극적인 색과 폰트, ‘성수’ 감성 모방, 가격 강조.'
      }
    }),
    messages: [
      { id: 'm_p1', sender: 'client', name: '오하람', text: '안녕하세요! 골목 카페 PAUSE의 오하람입니다. 저희 카페 캠페인을 맡아 주실 수 있을까요?', at: '2026-12-02 15:20', read: true },
      { id: 'm_p2', sender: 'molp', name: 'MOLP', text: '안녕하세요 사장님. PAUSE 브랜드 문서 잘 받았습니다. ‘멈춤’이라는 말이 좋습니다.', at: '2026-12-02 15:32', read: true },
      { id: 'm_p3', sender: 'client', name: '오하람', text: '작은 캐릭터가 매장 안을 돌아다니는 짧은 애니메이션을 상상하고 있어요.', at: '2026-12-03 09:15', read: false }
    ],
    requirements: reqFrom([
      ['method', '애니메이션 2편 + 스티커·안내물 제작', false, '매장 앞 보드 포함 여부 협의 중'],
      ['target', '골목 반경 1km 주민과 재택근무자', true, ''],
      ['audience', '혼자만의 시간이 필요한 사람', true, ''],
      ['kpi', '매장 방문 객수 20% 증가, 인스타 저장 500회', false, ''],
      ['budget', '2,900,000원', true, ''],
      ['operating', '2026-12-01 – 2027-01-22', true, ''],
      ['production', '6주', false, ''],
      ['deliverables', '애니메이션 2편(15초), 스티커 3종, 안내물 2종', false, ''],
      ['scope', '기획·애니메이션·인쇄 디자인', false, ''],
      ['revisions', '2회', false, ''],
      ['assets', '매장 사진, 메뉴 사진, 사장님 손글씨 이미지', true, ''],
      ['constraints', '원두 산지 표기 준수, 캐릭터 상표 가능성 검토', false, '유사 캐릭터 검색 필요']
    ]),
    research: [
      { id: 'r_p1', category: '제작자의 관찰과 사유', title: '오후 세 시의 PAUSE', url: '', summary: '매장 방문 기록을 보면 오후 세 시 전후로 손님의 체류 시간이 가장 길다. 창가 자리에 햇빛이 들어오는 시간이다.', insight: '‘쉼’은 시간과 빛으로 기억된다.', application: '애니메이션의 배경 시간을 오후 세 시로 고정하고 창가 빛을 모티프로 사용한다.' },
      { id: 'r_p2', category: '브랜드 분석', title: '동네 카페 브랜드의 캐릭터 사례 조사', url: '', summary: '작은 캐릭터가 공간의 안내 역할을 겸하면 브랜드 기억이 높아지는 사례가 많다.', insight: '캐릭터는 장식이 아니라 공간의 ‘안내자’가 될 수 있다.', application: '캐릭터가 메뉴판·화장실·자리 안내를 담당하는 스토리로 구성한다.' }
    ],
    proposal: {
      sections: proposalFrom({
        question: '멈춤을 어떻게 귀엽게 보여 줄 것인가.',
        problem: 'PAUSE의 ‘쉼’은 좋은 말이지만, 시각적 상징이 없어 지나가는 사람에게 전달되지 않는다.',
        lens: '제작자는 쉼을 ‘작은 무빙’의 부재로 본다. 멈춘 캐릭터가 오히려 멈춤을 상기시킨다.',
        concept: '「멈춤이 돌아다니는 방법」 — 작은 캐릭터 ‘모’가 카페 구석구석을 느리게 돌아다니는 캠페인.',
        story: '문 앞 → 창가 자리 → 메뉴 → 다시 문 앞. 한 바퀴를 도는 동안 시간도 천천히 흐른다.',
        video: '애니메이션 2편, 각 15초. 1편 ‘문 앞’, 2편 ‘창가’. 종이 질감의 배경과 프레임 드롭아웃 애니메이션.',
        web: '',
        physical: '스티커 3종(디지털 인쇄), 안내물 2종(메뉴판·자리 안내). 따뜻한 미색 용지.',
        theory: '만복이론(갸라만), 베이비 스키마(둥근 형태의 친밀감), 호모 헤마(첫 면 효과).',
        effect: '매장 방문 객수 20% 증가, 인스타 저장 500회. ‘멈춤 캐릭터’라는 인지 자산 형성.',
        schedule: 'W1 기획 / W2 애니메이션 / W3 스티커·안내물 / W4 인쇄 / W5–W6 피드백·납품'
      }),
      versions: []
    },
    production: [
      { id: 'pd_p1', category: 'VIDEO', title: '애니메이션 1 — 문 앞', status: '진행 전', checklist: [{ id: 'c1', text: '캐릭터 시안', done: false }, { id: 'c2', text: '스토리보드', done: false }], notes: '', image: null, resultUrl: '' },
      { id: 'pd_p2', category: 'PHYSICAL', title: '스티커 3종', status: '진행 전', checklist: [{ id: 'c1', text: '캐릭터 확정', done: false }], notes: '', image: null, resultUrl: '' }
    ],
    delivery: { note: '' },
    cues: buildCues({ name: 'PAUSE', ceo: '오하람', tagline: '작은 캐릭터를 통해 공간의 쉼을 표현' }, {
      call: { sender: '오하람', senderRole: 'PAUSE 사장', title: '새로운 프로젝트 의뢰', body: 'PAUSE 카페 캠페인 문의', delay: 3, hold: 0, sfx: 'ringtone', autoClose: false, chain: true },
      email: { sender: '오하람 (PAUSE)', title: 'PAUSE 카페 캠페인 의뢰', body: '안녕하세요, PAUSE 오하람입니다.\n동네 카페 PAUSE의 공간과 메뉴를 알리는 캠페인을 함께하고 싶습니다.\n작은 캐릭터가 돌아다니는 애니메이션을 상상하고 있어요.', delay: 0, hold: 5, sfx: 'notify', animation: 'slide-up', autoClose: true },
      message: { sender: '오하람', senderRole: 'PAUSE 사장', body: '사장 오하람입니다!\nPAUSE 캠페인 건으로 연락드렸어요.\n작은 캐릭터와 스티커를 생각하고 있습니다.\n이야기 나눠 주실 수 있을까요?', delay: 0, hold: 4, typingSpeed: 38, sfx: 'message', autoClose: true },
      document: { sender: 'PAUSE', title: 'PAUSE 브랜드 문서', body: '동네 골목의 작은 카페.\n잠시 멈추고 숨을 고르는 곳.\n골목 주민과 재택근무자.\n키워드 — 멈춤, 창가, 손글씨, 쉼표.', delay: 0, hold: 6, sfx: 'stamp', animation: 'stamp', autoClose: true },
      feedback: { sender: '오하람', title: '기획안 1차 피드백', body: '캐릭터가 조금 더 느리게 움직였으면 좋겠어요.\n스티커는 미색 용지로.\n메뉴판은 손글씨를 살려 주세요.', delay: 0, hold: 6, sfx: 'notify', animation: 'slide-up', autoClose: true },
      approval: { sender: '오하람', title: '기획안 승인', body: '너무 좋아요! 이대로 진행해 주세요.', delay: 0, hold: 6, sfx: 'success', animation: 'stamp', autoClose: true },
      delivery: { sender: 'MOLP STUDIO', title: 'PAUSE 캠페인 최종 납품', body: '애니메이션 2편 · 스티커 3종 · 안내물 2종', delay: 0, hold: 8, sfx: 'chime', autoClose: true },
      opening: { title: 'PAUSE', body: '잠시 멈추고 숨을 고르는 곳', delay: 0, hold: 6, sfx: 'chime', autoClose: true },
      blackout: { delay: 0, hold: 0, autoClose: false }
    }),
    stage: { ratio: '16:9', watermark: true, muted: false }
  };

  function finalize(p) {
    p.createdAt = p.createdAt || '2026-11-01 09:00';
    p.updatedAt = p.updatedAt || '2026-12-28 18:00';
    if (!p.stage) p.stage = { ratio: '16:9', watermark: true, muted: false };
    if (!p.delivery) p.delivery = { note: '' };
    return p;
  }

  MCR.SEED_PROJECTS = [unseen, margin, table, pause].map(finalize);
  MCR.SEED_META = { version: 1, activeProjectId: 'p_unseen', activeSection: 'inbox', activeMode: 'work', savedAt: '2026-12-28 18:00' };

  MCR.buildBlankProject = function (fields, no) {
    const f = fields || {};
    const p = {
      id: U.uid('p'), no: no || 'CLIENT 005', name: f.name || '새 프로젝트', industry: f.industry || '', ceo: f.ceo || '',
      product: f.product || '', startDate: f.startDate || U.todayISO(), dueDate: f.dueDate || '', budget: f.budget || '',
      status: 0, brandColor: f.brandColor || '#191919', logo: null, fictional: true,
      tagline: f.tagline || '', requestSummary: f.requestSummary || '',
      clientProfile: { name: f.ceo || '', role: (f.name || '') + ' 대표', avatar: null },
      docs: docsFrom({}), messages: [], requirements: reqFrom([]), research: [],
      proposal: { sections: proposalFrom({}), versions: [] }, production: [],
      delivery: { note: '' }, cues: [], stage: { ratio: '16:9', watermark: true, muted: false },
      createdAt: U.nowStamp(), updatedAt: U.nowStamp()
    };
    p.cues = buildCues(p, null);
    return p;
  };
})();
