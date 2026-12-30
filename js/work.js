/* MOLP CLIENT ROOM — WORK mode (editorial project workspace) */
(function () {
  'use strict';
  const MCR = window.MCR;
  const U = MCR.U;
  const esc = U.esc;

  const MENUS = [
    { id: 'inbox', no: '01', ko: '의뢰함', en: 'INBOX' },
    { id: 'documents', no: '02', ko: '브랜드 문서', en: 'DOCUMENTS' },
    { id: 'messages', no: '03', ko: '고객사 메시지', en: 'MESSAGES' },
    { id: 'requirements', no: '04', ko: '요구사항', en: 'REQUIREMENTS' },
    { id: 'research', no: '05', ko: '리서치', en: 'RESEARCH' },
    { id: 'proposal', no: '06', ko: '기획안', en: 'PROPOSAL' },
    { id: 'production', no: '07', ko: '제작실', en: 'PRODUCTION' },
    { id: 'delivery', no: '08', ko: '최종 납품', en: 'DELIVERY' }
  ];

  function setPath(obj, path, value) {
    const parts = path.split('.');
    let o = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      const k = parts[i];
      if (o[k] == null) o[k] = /^\d+$/.test(parts[i + 1]) ? [] : {};
      o = o[k];
    }
    o[parts[parts.length - 1]] = value;
  }

  function addMinutes(stamp, mins) {
    const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(stamp || '');
    const d = m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) : new Date();
    d.setMinutes(d.getMinutes() + mins);
    return d.getFullYear() + '-' + U.pad(d.getMonth() + 1) + '-' + U.pad(d.getDate()) + ' ' + U.pad(d.getHours()) + ':' + U.pad(d.getMinutes());
  }

  const Work = {
    inited: false,
    filter: 'all',
    docView: 'edit',
    researchFilter: '전체',
    prodFilter: '전체',
    proposalViewId: null,
    editingMsgId: null,
    msgSender: 'client',

    init() {
      if (this.inited) return;
      this.inited = true;
      const self = this;

      document.getElementById('sidebar').addEventListener('click', function (e) {
        const f = e.target.closest('[data-filter]');
        if (f) { self.filter = f.dataset.filter; self.renderSidebar(); return; }
        if (e.target.closest('#btnNewProject')) { self.openNewProjectModal(); return; }
        const pi = e.target.closest('.proj-item');
        if (pi) {
          if (pi.dataset.pid === MCR.Store.activeId()) return;
          MCR.Store.setActive(pi.dataset.pid);
          MCR.Play.onProjectChange();
          self.resetSectionState();
          self.renderAll();
          if (MCR.App) MCR.App.onProjectSwitched();
          return;
        }
        const mi = e.target.closest('.menu-item');
        if (mi) {
          MCR.Store.setSection(mi.dataset.sec);
          self.resetSectionState();
          self.renderMenu();
          self.renderCenter();
          return;
        }
      });

      const center = document.getElementById('center');
      center.addEventListener('click', function (e) { self.onCenterClick(e); });
      center.addEventListener('input', function (e) { self.onCenterInput(e); });
      center.addEventListener('change', function (e) { self.onCenterChange(e); });

      const right = document.getElementById('rightPane');
      right.addEventListener('click', function (e) {
        const stageBtn = e.target.closest('[data-stage]');
        if (stageBtn) {
          const p = MCR.Store.active();
          if (!p) return;
          p.status = Number(stageBtn.dataset.stage);
          MCR.Store.saveProject(p);
          self.renderRight();
          self.renderSidebar();
          U.toast('상태: ' + MCR.STAGES[p.status]);
          return;
        }
        const link = e.target.closest('[data-sec-link]');
        if (link) {
          MCR.Store.setSection(link.dataset.secLink);
          self.resetSectionState();
          self.renderMenu();
          self.renderCenter();
        }
      });
      right.addEventListener('change', function (e) {
        const t = e.target;
        if (t.dataset && t.dataset.path === 'status') {
          const p = MCR.Store.active();
          if (!p) return;
          p.status = Number(t.value);
          MCR.Store.saveProject(p);
          self.renderRight();
          self.renderSidebar();
        }
      });
    },

    resetSectionState() {
      this.docView = 'edit';
      this.proposalViewId = null;
      this.editingMsgId = null;
      this.msgSender = 'client';
    },

    /* ---------------- shell rendering ---------------- */
    renderAll() {
      this.renderSidebar();
      this.renderMenu();
      this.renderCenter();
      this.renderRight();
      if (MCR.App) MCR.App.renderTopProject();
    },

    renderSidebar() {
      const Store = MCR.Store;
      const self = this;
      const list = Store.list().filter(function (e) {
        if (self.filter === 'active') return !e.archived;
        if (self.filter === 'archived') return !!e.archived;
        return true;
      });
      const activeId = Store.activeId();
      const counts = {
        all: Store.list().length,
        active: Store.list().filter(function (e) { return !e.archived; }).length,
        archived: Store.list().filter(function (e) { return !!e.archived; }).length
      };
      const html =
        '<div class="sb-head"><div class="sb-kicker">PROJECTS</div><div class="sb-title">프로젝트</div></div>' +
        '<div class="sb-filters">' +
          '<button data-filter="all" class="' + (this.filter === 'all' ? 'on' : '') + '">전체 <span>' + counts.all + '</span></button>' +
          '<button data-filter="active" class="' + (this.filter === 'active' ? 'on' : '') + '">진행 중 <span>' + counts.active + '</span></button>' +
          '<button data-filter="archived" class="' + (this.filter === 'archived' ? 'on' : '') + '">보관 <span>' + counts.archived + '</span></button>' +
        '</div>' +
        '<div class="proj-list">' +
          (list.map(function (e) {
            const st = MCR.STAGES[e.status] || '';
            return '<button type="button" class="proj-item' + (e.id === activeId ? ' active' : '') + '" data-pid="' + esc(e.id) + '">' +
              '<span class="proj-dot" style="background:' + esc(e.color || '#191919') + '"></span>' +
              '<span class="proj-main">' +
                '<span class="proj-no">' + esc(e.no) + (e.fictional ? ' · 가상' : '') + (e.archived ? ' · 보관' : '') + '</span>' +
                '<span class="proj-name">' + esc(e.name) + '</span>' +
                '<span class="proj-stage">' + esc(st) + '</span>' +
              '</span>' +
            '</button>';
          }).join('') || '<div class="sb-empty">프로젝트가 없습니다.</div>') +
        '</div>' +
        '<button type="button" id="btnNewProject" class="sb-new">+ 새 프로젝트</button>';
      document.getElementById('sbProjects').innerHTML = html;
    },

    renderMenu() {
      const sel = MCR.Store.meta.activeSection || 'inbox';
      const html = '<div class="sb-head sb-menu-head"><div class="sb-kicker">WORKSPACE</div><div class="sb-title">메뉴</div></div>' +
        '<nav class="menu-list">' +
        MENUS.map(function (m) {
          return '<button type="button" class="menu-item' + (m.id === sel ? ' active' : '') + '" data-sec="' + m.id + '">' +
            '<span class="menu-no">' + m.no + '</span>' +
            '<span class="menu-ko">' + m.ko + '</span>' +
            '<span class="menu-en">' + m.en + '</span>' +
          '</button>';
        }).join('') +
        '</nav>';
      const el = document.getElementById('menuBlock');
      if (el) el.innerHTML = html;
    },

    secHead(no, en, ko, sub, actions) {
      return '<header class="sec-head">' +
        '<div class="sec-top"><div class="sec-kicker">' + no + ' / ' + en + '</div><div class="sec-actions">' + (actions || '') + '</div></div>' +
        '<h1 class="sec-title">' + ko + '</h1>' +
        '<div class="sec-sub">' + (sub || '') + '</div>' +
      '</header>';
    },

    renderCenter() {
      const p = MCR.Store.active();
      const center = document.getElementById('center');
      if (!p) {
        center.innerHTML = '<div class="work-empty"><div class="sec-kicker">MOLP CLIENT ROOM</div><h1 class="sec-title">프로젝트가 없습니다</h1><p>새 프로젝트를 접수해 작업을 시작하세요.</p><button type="button" class="btn primary" id="emptyNewProject">+ 새 프로젝트</button></div>';
        const b = document.getElementById('emptyNewProject');
        if (b) b.addEventListener('click', () => this.openNewProjectModal());
        return;
      }
      const sec = MCR.Store.meta.activeSection || 'inbox';
      let html = '';
      switch (sec) {
        case 'inbox': html = this.renderInbox(p); break;
        case 'documents': html = this.renderDocuments(p); break;
        case 'messages': html = this.renderMessages(p); break;
        case 'requirements': html = this.renderRequirements(p); break;
        case 'research': html = this.renderResearch(p); break;
        case 'proposal': html = this.renderProposal(p); break;
        case 'production': html = this.renderProduction(p); break;
        case 'delivery': html = this.renderDelivery(p); break;
        default: html = this.renderInbox(p);
      }
      center.innerHTML = '<div class="sec-wrap">' + html + '</div>';
      center.scrollTop = 0;
      this.autoGrowAll(center);
    },

    autoGrow(el) {
      if (!el || el.tagName !== 'TEXTAREA') return;
      el.style.height = 'auto';
      el.style.height = Math.max(el.scrollHeight + 2, 34) + 'px';
    },
    autoGrowAll(root) {
      U.$$('textarea', root || document).forEach(function (el) {
        if (el.closest('.modal-box')) return;
        if (el.id === 'msgBulkInput' || el.id === 'msgText') return;
        if (el.style.resize === 'none' || el.closest('.doc-block') || el.closest('.prop-block')) this.autoGrow(el);
      }, this);
    },

    renderRight() {
      const p = MCR.Store.active();
      const rp = document.getElementById('rightPane');
      if (!p) { rp.innerHTML = ''; return; }
      const docFilled = MCR.DOC_SECTIONS.filter(function (s) { return U.fill(p.docs.sections[s[0]]); }).length;
      const reqConf = p.requirements.filter(function (r) { return r.confirmed; }).length;
      const propFilled = MCR.PROPOSAL_SECTIONS.filter(function (s) { return U.fill(p.proposal.sections[s[0]]); }).length;
      const prodDone = p.production.filter(function (d) { return d.status === '완료'; }).length;
      const versions = p.proposal.versions || [];
      const lastVer = versions.length ? versions[versions.length - 1] : null;
      const actions = [
        { sec: 'documents', label: '브랜드 문서 작성', meta: docFilled + '/12 섹션', done: docFilled === 12 },
        { sec: 'requirements', label: '요구사항 확정', meta: reqConf + '/12 항목', done: reqConf === 12 },
        { sec: 'messages', label: '고객사 메시지 구성', meta: p.messages.length + '건', done: p.messages.length >= 3 },
        { sec: 'research', label: '리서치 노트 정리', meta: p.research.length + '건', done: p.research.length >= 3 },
        { sec: 'proposal', label: '기획안 작성', meta: propFilled + '/11 섹션', done: propFilled === 11 },
        { sec: 'proposal', label: '기획안 버전 저장', meta: lastVer ? lastVer.name : '저장된 버전 없음', done: versions.length > 0 },
        { sec: 'production', label: '제작물 완료', meta: prodDone + '/' + p.production.length, done: p.production.length > 0 && prodDone === p.production.length },
        { sec: 'delivery', label: '납품 개요 확인', meta: prodDone > 0 ? '납품 준비됨' : '완료 제작물 없음', done: prodDone > 0 }
      ];
      const html =
        '<div class="rp-head">' +
          '<div class="rp-kicker">CURRENT PROJECT</div>' +
          '<div class="rp-no">' + esc(p.no) + (p.fictional ? ' · <span class="fict-mark">가상 의뢰</span>' : '') + '</div>' +
          '<h2 class="rp-name">' + esc(p.name) + '</h2>' +
          '<div class="rp-tag">' + esc(p.tagline || '') + '</div>' +
        '</div>' +
        '<div class="rp-block">' +
          '<div class="rp-label">STATUS</div>' +
          '<select class="rp-status" data-path="status" data-type="num">' +
            MCR.STAGES.map(function (s, i) { return '<option value="' + i + '"' + (i === p.status ? ' selected' : '') + '>' + String(i + 1).padStart(2, '0') + ' · ' + s + '</option>'; }).join('') +
          '</select>' +
        '</div>' +
        '<div class="rp-block">' +
          '<div class="rp-label">PIPELINE <span>' + (p.status + 1) + '/9</span></div>' +
          '<ol class="pipeline">' +
            MCR.STAGES.map(function (s, i) {
              const cls = i < p.status ? 'done' : (i === p.status ? 'now' : '');
              return '<li class="pipe ' + cls + '"><button type="button" data-stage="' + i + '">' +
                '<span class="pipe-no">' + U.pad(i + 1) + '</span>' +
                '<span class="pipe-name">' + s + '</span>' +
                '<span class="pipe-mark">' + (i < p.status ? '✓' : (i === p.status ? '●' : '')) + '</span>' +
              '</button></li>';
            }).join('') +
          '</ol>' +
        '</div>' +
        '<div class="rp-block">' +
          '<div class="rp-label">NEXT ACTIONS</div>' +
          '<div class="next-list">' +
            actions.map(function (a) {
              return '<button type="button" class="next-item' + (a.done ? ' done' : '') + '" data-sec-link="' + a.sec + '">' +
                '<span class="nx-box">' + (a.done ? '✓' : '') + '</span>' +
                '<span class="nx-label">' + a.label + '</span>' +
                '<span class="nx-meta">' + esc(a.meta) + '</span>' +
                '<span class="nx-arrow">→</span>' +
              '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="rp-block">' +
          '<div class="rp-label">DETAILS</div>' +
          '<div class="rp-meta">' +
            '<div><span>시작</span><b>' + esc(p.startDate || '—') + '</b></div>' +
            '<div><span>납기</span><b>' + esc(p.dueDate || '—') + '</b></div>' +
            '<div><span>예산</span><b>' + esc(p.budget || '—') + '</b></div>' +
            '<div><span>업종</span><b>' + esc(p.industry || '—') + '</b></div>' +
          '</div>' +
        '</div>';
      rp.innerHTML = html;
    },

    /* ---------------- INBOX ---------------- */
    renderInbox(p) {
      const logo = p.logo ? '<img src="' + esc(p.logo) + '" alt="logo">' : '<span>' + esc(U.initials(p.name)) + '</span>';
      return this.secHead('01', 'INBOX', '의뢰함',
        '새 프로젝트의 의뢰 내용과 기본 정보를 접수하고 정리합니다.',
        '<button type="button" class="btn" data-act="proj-export">현재 프로젝트 JSON</button>') +
        '<div class="inbox-grid">' +
          '<section class="panel">' +
            '<div class="panel-title">PROJECT SHEET</div>' +
            '<div class="form-grid">' +
              '<label class="f"><span>프로젝트 번호</span><input data-path="no" value="' + esc(p.no) + '"></label>' +
              '<label class="f"><span>브랜드명</span><input data-path="name" value="' + esc(p.name) + '"></label>' +
              '<label class="f"><span>업종</span><input data-path="industry" value="' + esc(p.industry) + '" placeholder="예: 향수 브랜드"></label>' +
              '<label class="f"><span>대표 · 창업자</span><input data-path="ceo" value="' + esc(p.ceo) + '"></label>' +
              '<label class="f span2"><span>제품 · 서비스</span><input data-path="product" value="' + esc(p.product) + '"></label>' +
              '<label class="f"><span>시작일</span><input type="date" data-path="startDate" value="' + esc(p.startDate) + '"></label>' +
              '<label class="f"><span>납기일</span><input type="date" data-path="dueDate" value="' + esc(p.dueDate) + '"></label>' +
              '<label class="f"><span>예산</span><input data-path="budget" value="' + esc(p.budget) + '"></label>' +
              '<label class="f"><span>브랜드 컬러</span><div class="color-field"><input type="color" data-path="brandColor" value="' + esc(p.brandColor || '#191919') + '"><input class="color-hex" data-path="brandColor" value="' + esc(p.brandColor || '#191919') + '"></div></label>' +
              '<label class="f span2"><span>한 줄 태그라인</span><input data-path="tagline" value="' + esc(p.tagline || '') + '"></label>' +
            '</div>' +
            '<div class="logo-row">' +
              '<div class="logo-prev">' + logo + '</div>' +
              '<div class="logo-info"><div class="panel-title">LOGO IMAGE</div>' +
                '<div class="logo-btns"><button type="button" class="mini-btn" data-act="proj-logo-pick">이미지 업로드</button>' +
                '<button type="button" class="mini-btn" data-act="proj-logo-clear"' + (p.logo ? '' : ' disabled') + '>삭제</button></div>' +
                '<input type="file" id="projLogoInput" accept="image/*" hidden>' +
              '</div>' +
            '</div>' +
            '<label class="chk"><input type="checkbox" data-path="fictional"' + (p.fictional !== false ? ' checked' : '') + '><span>가상 프로젝트로 표시 (FICTIONAL · 가상 의뢰)</span></label>' +
          '</section>' +
          '<section class="panel">' +
            '<div class="panel-title">CLIENT REQUEST</div>' +
            '<label class="f"><span>의뢰 요약</span><textarea data-path="requestSummary" rows="6" placeholder="고객사가 처음 보내온 의뢰 내용">' + esc(p.requestSummary || '') + '</textarea></label>' +
            '<div class="panel-title" style="margin-top:20px">CLIENT CONTACT</div>' +
            '<label class="f"><span>고객사 담당자</span><input data-path="clientProfile.name" value="' + esc(p.clientProfile.name || '') + '"></label>' +
            '<label class="f"><span>직함 · 소개</span><input data-path="clientProfile.role" value="' + esc(p.clientProfile.role || '') + '"></label>' +
            '<div class="meta-lines">' +
              '<div><span>접수</span><b>' + esc(p.createdAt || '—') + '</b></div>' +
              '<div><span>최근 수정</span><b>' + esc(p.updatedAt || '—') + '</b></div>' +
            '</div>' +
            '<div class="danger-row">' +
              '<button type="button" class="btn" data-act="proj-duplicate">프로젝트 복제</button>' +
              '<button type="button" class="btn" data-act="proj-archive">' + (p.archived ? '보관 해제' : '보관하기') + '</button>' +
              '<button type="button" class="btn danger" data-act="proj-delete">프로젝트 삭제</button>' +
            '</div>' +
          '</section>' +
        '</div>';
    },

    /* ---------------- DOCUMENTS ---------------- */
    renderDocuments(p) {
      const filled = MCR.DOC_SECTIONS.filter(function (s) { return U.fill(p.docs.sections[s[0]]); }).length;
      const head = this.secHead('02', 'DOCUMENTS', '브랜드 문서',
        '12개 섹션으로 브랜드의 맥락을 정리합니다. AI 대화 원문을 붙여넣어 자동 정리할 수 있습니다.',
        '<button type="button" class="btn' + (this.docView === 'edit' ? ' on' : '') + '" data-act="doc-view-edit">편집</button>' +
        '<button type="button" class="btn' + (this.docView === 'a4' ? ' on' : '') + '" data-act="doc-view-a4">A4 미리보기</button>' +
        '<button type="button" class="btn primary" data-act="doc-print">A4 인쇄 / PDF 저장</button>');
      if (this.docView === 'a4') {
        return head +
          '<div class="doc-progress">A4 DOCUMENT PREVIEW · 작성 완료 <b>' + filled + '</b>/12</div>' +
          '<div class="a4-desk">' + this.buildBrandDocA4(p) + '</div>';
      }
      return head +
        '<div class="doc-progress">작성 완료 <b>' + filled + '</b>/12 섹션</div>' +
        '<section class="panel raw-panel">' +
          '<div class="panel-title">AI CONVERSATION PASTE <span>‘브랜드 기본 정보’ 같은 섹션 제목을 찾아 아래 12개 섹션에 자동으로 나눠 담습니다.</span></div>' +
          '<textarea data-path="docs.raw" rows="4" placeholder="AI와 나눈 대화 원문을 붙여넣으세요. 예)&#10;# 브랜드 기본 정보&#10;내용...&#10;# 창업자의 이야기&#10;내용...">' + esc(p.docs.raw || '') + '</textarea>' +
          '<div class="raw-actions"><button type="button" class="btn primary" data-act="doc-apply-raw">문서에 적용</button><span class="hint">원문은 그대로 보관됩니다.</span></div>' +
        '</section>' +
        '<div class="doc-sections">' +
          MCR.DOC_SECTIONS.map(function (s, i) {
            const val = p.docs.sections[s[0]] || '';
            return '<div class="doc-block' + (U.fill(val) ? ' filled' : '') + '" data-doc-block="' + s[0] + '">' +
              '<div class="doc-block-head"><span class="doc-num">' + U.pad(i + 1) + '</span><h3>' + s[1] + '</h3><span class="doc-dot" aria-hidden="true"></span></div>' +
              '<textarea data-path="docs.sections.' + s[0] + '" rows="3" placeholder="' + esc(s[1]) + ' 내용을 작성하세요">' + esc(val) + '</textarea>' +
            '</div>';
          }).join('') +
        '</div>';
    },

    buildBrandDocA4(p) {
      const sections = MCR.DOC_SECTIONS.map(function (s, i) {
        const txt = String((p.docs.sections && p.docs.sections[s[0]]) || '').trim();
        if (!txt) return '';
        const paras = txt.split(/\n+/).map(function (par) { return '<p>' + esc(par) + '</p>'; }).join('');
        return '<section class="a4-sec"><div class="a4-sec-no">' + U.pad(i + 1) + '</div><div class="a4-sec-body"><h2>' + esc(s[1]) + '</h2>' + paras + '</div></section>';
      }).join('');
      return '<div class="a4-sheet" data-a4="brand-doc">' +
        '<div class="a4-masthead"><div class="a4-ml">MOLP STUDIO — BRAND DOCUMENT</div><div class="a4-mr">' + esc(p.no) + ' · ' + esc(U.todayISO()) + '</div></div>' +
        '<div class="a4-titleblock">' +
          '<div class="a4-kicker">' + esc(p.industry || '') + (p.ceo ? ' · ' + esc(p.ceo) : '') + '</div>' +
          '<h1>' + esc(p.name) + '</h1>' +
          '<div class="a4-tagline">' + esc(p.tagline || '') + '</div>' +
        '</div>' +
        '<div class="a4-meta">' +
          '<div><span>CLIENT</span><b>' + esc(p.no) + '</b></div>' +
          '<div><span>INDUSTRY</span><b>' + esc(p.industry || '—') + '</b></div>' +
          '<div><span>FOUNDER</span><b>' + esc(p.ceo || '—') + '</b></div>' +
          '<div><span>PROJECT</span><b>' + esc(p.startDate || '—') + ' — ' + esc(p.dueDate || '—') + '</b></div>' +
        '</div>' +
        '<div class="a4-sections">' + (sections || '<p class="a4-empty">작성된 브랜드 문서 내용이 없습니다.</p>') + '</div>' +
        '<div class="a4-foot"><span>MOLP CLIENT ROOM</span><span>가상 의뢰 · FICTIONAL CLIENT BRIEF</span><span>' + esc(p.no) + ' · ' + esc(p.name) + '</span></div>' +
      '</div>';
    },

    applyDocRaw(p) {
      const raw = String(p.docs.raw || '');
      if (!raw.trim()) { U.toast('붙여넣은 원문이 없습니다.'); return; }
      function norm(s) { return String(s || '').replace(/^[\s#>#\-*\d.\u2460-\u2473\[\]()]+/, '').replace(/[\s:：·—–-]+/g, '').toLowerCase(); }
      const names = MCR.DOC_SECTIONS.map(function (s) { return { key: s[0], label: s[1], norm: norm(s[1]) }; });
      const lines = raw.split(/\r?\n/);
      const buckets = {};
      let current = null;
      let preamble = [];
      lines.forEach(function (line) {
        const l = line.trim();
        if (!l) { if (current) buckets[current].push(''); return; }
        const isHeadingish = /^#{1,4}\s/.test(l) || /^[\[【]?[\d]{1,2}[.\])\]]?\s*/.test(l) || l.length <= 22;
        let matched = null;
        if (isHeadingish) {
          const nl = norm(l);
          if (nl) {
            for (let i = 0; i < names.length; i++) {
              if (nl === names[i].norm || (l.length <= 22 && (nl.indexOf(names[i].norm) >= 0 || names[i].norm.indexOf(nl) >= 0) && nl.length >= 3)) { matched = names[i].key; break; }
            }
            // handle "01 브랜드 기본 정보" style where prefix digits remain after norm
            if (!matched) {
              for (let i = 0; i < names.length; i++) {
                if (l.length <= 24 && nl.indexOf(names[i].norm) >= 0) { matched = names[i].key; break; }
              }
            }
          }
        }
        if (matched) {
          current = matched;
          if (!buckets[current]) buckets[current] = [];
        } else if (current) {
          buckets[current].push(line);
        } else {
          preamble.push(line);
        }
      });
      let applied = 0;
      const appliedKeys = [];
      Object.keys(buckets).forEach(function (k) {
        const txt = buckets[k].join('\n').trim();
        if (txt) { p.docs.sections[k] = txt; applied++; appliedKeys.push(k); }
      });
      const pre = preamble.join('\n').trim();
      if (pre) {
        if (applied === 0) {
          p.docs.sections.basic = (p.docs.sections.basic ? p.docs.sections.basic + '\n' : '') + pre;
          applied = 1; appliedKeys.push('basic');
        } else if (!buckets.basic) {
          p.docs.sections.basic = (p.docs.sections.basic ? p.docs.sections.basic + '\n' : '') + pre;
          appliedKeys.push('basic(pre)');
        }
      }
      MCR.Store.saveProject(p);
      this.renderCenter();
      this.renderRight();
      if (applied === 0) U.toast('섹션 제목을 찾지 못했습니다. ‘브랜드 기본 정보’ 같은 제목을 넣어 주세요.');
      else U.toast(applied + '개 섹션에 적용했습니다.');
    },

    /* ---------------- MESSAGES ---------------- */
    renderMessages(p) {
      const prof = p.clientProfile || { name: '', role: '', avatar: null };
      const msgs = p.messages || [];
      const unread = msgs.filter(function (m) { return !m.read; }).length;
      const nClient = msgs.filter(function (m) { return m.sender === 'client'; }).length;
      const avatar = prof.avatar ? '<img src="' + esc(prof.avatar) + '" alt="">' : '<span>' + esc(U.initials(prof.name || p.name)) + '</span>';
      const defaultName = this.msgSender === 'client' ? (prof.name || '고객사') : 'MOLP';
      return this.secHead('03', 'MESSAGES', '고객사 메시지',
        '촬영 연출에 쓰이는 고객사 메시지 시퀀스를 만들고 순서를 조정합니다.',
        '<span class="count-chip">고객사 ' + nClient + ' · MOLP ' + (msgs.length - nClient) + ' · 안읽음 ' + unread + '</span>') +
        '<section class="panel msg-profile">' +
          '<div class="mp-avatar">' + avatar + '</div>' +
          '<div class="mp-fields">' +
            '<label class="f"><span>고객사 이름</span><input data-path="clientProfile.name" value="' + esc(prof.name || '') + '"></label>' +
            '<label class="f"><span>직함 · 소개</span><input data-path="clientProfile.role" value="' + esc(prof.role || '') + '"></label>' +
          '</div>' +
          '<div class="mp-actions">' +
            '<button type="button" class="mini-btn" data-act="msg-avatar-pick">프로필 이미지</button>' +
            '<button type="button" class="mini-btn" data-act="msg-avatar-clear"' + (prof.avatar ? '' : ' disabled') + '>삭제</button>' +
            '<input type="file" id="msgAvatarInput" accept="image/*" hidden>' +
          '</div>' +
        '</section>' +
        '<section class="panel bulk-panel">' +
          '<div class="panel-title">BULK PASTE <span>‘발신자: 내용’ 형식 또는 한 줄에 한 메시지로 붙여넣으세요.</span></div>' +
          '<textarea id="msgBulkInput" rows="3" placeholder="한서윤: 안녕하세요, 캠페인 관련해 연락드립니다.&#10;MOLP: 반갑습니다. 편하게 말씀 주세요."></textarea>' +
          '<div class="raw-actions"><button type="button" class="btn primary" data-act="msg-bulk-apply">일괄 추가</button></div>' +
        '</section>' +
        '<section class="panel msg-composer">' +
          '<div class="panel-title">NEW MESSAGE</div>' +
          '<div class="composer-row">' +
            '<div class="seg" id="msgSenderSeg">' +
              '<button type="button" data-act="msg-sender-client" class="' + (this.msgSender === 'client' ? 'on' : '') + '">고객사</button>' +
              '<button type="button" data-act="msg-sender-molp" class="' + (this.msgSender === 'molp' ? 'on' : '') + '">MOLP</button>' +
            '</div>' +
            '<input id="msgName" type="text" value="' + esc(defaultName) + '" placeholder="발신자 이름">' +
            '<input id="msgAt" type="text" value="' + esc(U.nowStamp()) + '" placeholder="YYYY-MM-DD HH:MM">' +
          '</div>' +
          '<textarea id="msgText" rows="2" placeholder="메시지 내용을 입력하세요"></textarea>' +
          '<div class="raw-actions"><button type="button" class="btn primary" data-act="msg-add">메시지 추가</button></div>' +
        '</section>' +
        '<div class="msg-list">' +
          (msgs.map(function (m, i) {
            const editing = this.editingMsgId === m.id;
            return '<div class="msg-row ' + (m.sender === 'client' ? 'from-client' : 'from-molp') + (m.read ? '' : ' unread') + '" data-mid="' + esc(m.id) + '">' +
              '<div class="msg-rownum">' + U.pad(i + 1) + '</div>' +
              '<div class="msg-rowmain">' +
                '<div class="msg-rowmeta">' +
                  '<span class="msg-sender-tag ' + m.sender + '">' + (m.sender === 'client' ? '고객사' : 'MOLP') + '</span>' +
                  '<b>' + esc(m.name || '') + '</b>' +
                  '<span class="msg-at">' + esc(m.at || '') + '</span>' +
                  '<button type="button" class="pill ' + (m.read ? 'read' : 'unread') + '" data-act="msg-read-toggle" data-id="' + esc(m.id) + '">' + (m.read ? '읽음' : '안읽음') + '</button>' +
                '</div>' +
                (editing
                  ? '<textarea class="msg-editarea" rows="2">' + esc(m.text) + '</textarea>' +
                    '<div class="msg-edit-actions"><button type="button" class="mini-btn primary" data-act="msg-edit-save" data-id="' + esc(m.id) + '">저장</button><button type="button" class="mini-btn" data-act="msg-edit-cancel">취소</button></div>'
                  : '<div class="msg-rowtext">' + esc(m.text) + '</div>') +
              '</div>' +
              '<div class="msg-rowtools">' +
                '<button type="button" data-act="msg-up" data-id="' + esc(m.id) + '" title="위로" aria-label="위로"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
                '<button type="button" data-act="msg-down" data-id="' + esc(m.id) + '" title="아래로" aria-label="아래로"' + (i === msgs.length - 1 ? ' disabled' : '') + '>↓</button>' +
                (!editing ? '<button type="button" data-act="msg-edit" data-id="' + esc(m.id) + '">수정</button>' : '') +
                '<button type="button" class="danger" data-act="msg-del" data-id="' + esc(m.id) + '">삭제</button>' +
              '</div>' +
            '</div>';
          }, this).join('') || '<div class="empty">아직 메시지가 없습니다. 위에서 추가하거나 일괄 붙여넣기로 시작하세요.</div>') +
        '</div>';
    },

    msgFind(id) { return (MCR.Store.active().messages || []).find(function (m) { return m.id === id; }); },

    applyBulkMessages() {
      const p = MCR.Store.active();
      const ta = document.getElementById('msgBulkInput');
      const raw = ta ? ta.value : '';
      const lines = raw.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
      if (!lines.length) { U.toast('붙여넣은 메시지가 없습니다.'); return; }
      const clientName = (p.clientProfile && p.clientProfile.name) || '고객사';
      let base = U.nowStamp();
      let added = 0;
      lines.forEach(function (line, idx) {
        let sender = null, name = null, text = null;
        const m = /^([^:：]{1,16})\s*[:：]\s*(.+)$/.exec(line);
        if (m) {
          const who = m[1].trim();
          if (/^(고객|고객사|클라이언트|client|상대|의뢰인)$/i.test(who)) { sender = 'client'; name = clientName; text = m[2].trim(); }
          else if (/^(molp|몰프|나|제작자|me|reply|스튜디오)$/i.test(who)) { sender = 'molp'; name = 'MOLP'; text = m[2].trim(); }
          else if (/molp/i.test(who)) { sender = 'molp'; name = 'MOLP'; text = m[2].trim(); }
          else { sender = 'client'; name = who; text = m[2].trim(); }
        } else {
          sender = idx % 2 === 0 ? 'client' : 'molp';
          name = sender === 'client' ? clientName : 'MOLP';
          text = line;
        }
        p.messages.push({ id: U.uid('msg'), sender: sender, name: name, text: text, at: addMinutes(base, idx * 2), read: sender === 'molp' });
        added++;
      });
      MCR.Store.saveProject(p);
      this.renderCenter();
      this.renderRight();
      U.toast(added + '건의 메시지를 추가했습니다.');
    },

    /* ---------------- REQUIREMENTS ---------------- */
    renderRequirements(p) {
      const conf = p.requirements.filter(function (r) { return r.confirmed; }).length;
      return this.secHead('04', 'REQUIREMENTS', '요구사항',
        '12개 항목의 합의 내용과 확정 여부를 관리합니다. 항목을 누르면 확정 상태가 바뀝니다.',
        '<span class="count-chip">확정 ' + conf + ' / 12</span>') +
        '<div class="req-list">' +
          p.requirements.map(function (r, i) {
            return '<div class="req-row' + (r.confirmed ? ' ok' : '') + '">' +
              '<div class="req-no">' + U.pad(i + 1) + '</div>' +
              '<div class="req-main">' +
                '<div class="req-label">' + esc(r.label) + '</div>' +
                '<input class="req-value" data-path="requirements.' + i + '.value" value="' + esc(r.value) + '" placeholder="합의된 내용">' +
                '<input class="req-note" data-path="requirements.' + i + '.note" value="' + esc(r.note || '') + '" placeholder="' + (r.confirmed ? '메모' : '메모 · 확인이 필요한 사항') + '">' +
              '</div>' +
              '<button type="button" class="req-toggle' + (r.confirmed ? ' ok' : '') + '" data-act="req-toggle" data-i="' + i + '">' + (r.confirmed ? '확정 ✓' : '미확정') + '</button>' +
            '</div>';
          }).join('') +
        '</div>';
    },

    /* ---------------- RESEARCH ---------------- */
    renderResearch(p) {
      const filter = this.researchFilter;
      const counts = {};
      MCR.RESEARCH_CATS.forEach(function (c) { counts[c] = 0; });
      p.research.forEach(function (r) { if (counts[r.category] != null) counts[r.category]++; });
      const list = p.research.filter(function (r) { return filter === '전체' || r.category === filter; });
      return this.secHead('05', 'RESEARCH', '리서치',
        '7개 분류로 조사와 해석, 적용 방법을 기록합니다.',
        '<button type="button" class="btn primary" data-act="research-add">+ 리서치 추가</button>') +
        '<div class="filter-tabs">' +
          '<button type="button" class="' + (filter === '전체' ? 'on' : '') + '" data-act="research-filter" data-cat="전체">전체 <span>' + p.research.length + '</span></button>' +
          MCR.RESEARCH_CATS.map(function (c) {
            return '<button type="button" class="' + (filter === c ? 'on' : '') + '" data-act="research-filter" data-cat="' + esc(c) + '">' + esc(c) + ' <span>' + counts[c] + '</span></button>';
          }).join('') +
        '</div>' +
        '<div class="research-list">' +
          (list.map(function (r) {
            return '<article class="research-card" data-rid="' + esc(r.id) + '">' +
              '<div class="rc-head">' +
                '<span class="rc-cat">' + esc(r.category) + '</span>' +
                '<span class="rc-title">' + esc(r.title) + '</span>' +
                '<div class="rc-tools"><button type="button" data-act="research-edit" data-id="' + esc(r.id) + '">수정</button><button type="button" class="danger" data-act="research-del" data-id="' + esc(r.id) + '">삭제</button></div>' +
              '</div>' +
              (r.url ? '<a class="rc-url" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' + esc(r.url) + '</a>' : '') +
              (r.summary ? '<div class="rc-block"><span>SUMMARY · 요약</span><p>' + esc(r.summary) + '</p></div>' : '') +
              (r.insight ? '<div class="rc-block"><span>INTERPRETATION · 나의 해석</span><p>' + esc(r.insight) + '</p></div>' : '') +
              (r.application ? '<div class="rc-block"><span>APPLICATION · 적용 방법</span><p>' + esc(r.application) + '</p></div>' : '') +
            '</article>';
          }).join('') || '<div class="empty">이 분류의 리서치가 없습니다. ‘+ 리서치 추가’로 기록을 시작하세요.</div>') +
        '</div>';
    },

    openResearchModal(existing) {
      const p = MCR.Store.active();
      const r = existing || {
        category: this.researchFilter !== '전체' ? this.researchFilter : MCR.RESEARCH_CATS[0],
        title: '', url: '', summary: '', insight: '', application: ''
      };
      const self = this;
      U.openModal({
        title: existing ? '리서치 수정' : '리서치 추가',
        wide: true,
        body: '<div class="modal-form">' +
          '<label class="f"><span>분류</span><select id="rsCat">' + MCR.RESEARCH_CATS.map(function (c) { return '<option' + (c === r.category ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select></label>' +
          '<label class="f"><span>제목 *</span><input id="rsTitle" value="' + esc(r.title) + '"></label>' +
          '<label class="f span2"><span>출처 URL</span><input id="rsUrl" value="' + esc(r.url || '') + '" placeholder="https://"></label>' +
          '<label class="f span2"><span>요약</span><textarea id="rsSummary" rows="2">' + esc(r.summary || '') + '</textarea></label>' +
          '<label class="f span2"><span>나의 해석</span><textarea id="rsInsight" rows="2">' + esc(r.insight || '') + '</textarea></label>' +
          '<label class="f span2"><span>적용 방법</span><textarea id="rsApplication" rows="2">' + esc(r.application || '') + '</textarea></label>' +
        '</div>',
        actions: [
          { id: 'cancel', label: '취소' },
          { id: 'save', label: '저장', cls: 'primary', onClick: function (root) {
            const title = root.querySelector('#rsTitle').value.trim();
            if (!title) { U.toast('제목을 입력하세요.'); root.querySelector('#rsTitle').focus(); return false; }
            const data = {
              category: root.querySelector('#rsCat').value,
              title: title,
              url: root.querySelector('#rsUrl').value.trim(),
              summary: root.querySelector('#rsSummary').value.trim(),
              insight: root.querySelector('#rsInsight').value.trim(),
              application: root.querySelector('#rsApplication').value.trim()
            };
            if (existing) Object.assign(existing, data);
            else p.research.push(Object.assign({ id: U.uid('rs') }, data));
            MCR.Store.saveProject(p);
            self.renderCenter(); self.renderRight();
            U.toast(existing ? '리서치를 수정했습니다.' : '리서치를 추가했습니다.');
          } }
        ]
      });
    },

    /* ---------------- PROPOSAL ---------------- */
    renderProposal(p) {
      const filled = MCR.PROPOSAL_SECTIONS.filter(function (s) { return U.fill(p.proposal.sections[s[0]]); }).length;
      const versions = p.proposal.versions || [];
      const viewing = this.proposalViewId ? versions.find(function (v) { return v.id === this.proposalViewId; }, this) : null;
      let main;
      if (viewing) {
        main = '<div class="prop-readonly" data-readonly-version="' + esc(viewing.name) + '">' +
          '<div class="ro-banner">' +
            '<div class="ro-banner-info"><span class="ro-tag">READ-ONLY · 읽기 전용</span><b>' + esc(viewing.name) + '</b><span class="ro-date">' + esc(viewing.savedAt) + '</span></div>' +
            '<div class="ro-actions"><button type="button" class="btn primary" data-act="prop-restore" data-id="' + esc(viewing.id) + '">현재 기획안으로 복원</button><button type="button" class="btn" data-act="prop-close-view">닫기</button></div>' +
          '</div>' +
          MCR.PROPOSAL_SECTIONS.map(function (s, i) {
            const txt = (viewing.sections && viewing.sections[s[0]]) || '';
            return '<div class="ro-block"><div class="ro-no">' + U.pad(i + 1) + '</div><div class="ro-body"><h3>' + s[1] + '</h3><p>' + (txt ? esc(txt).replace(/\n/g, '<br>') : '<em>—</em>') + '</p></div></div>';
          }).join('') +
        '</div>';
      } else {
        main = '<div class="prop-editor">' +
          MCR.PROPOSAL_SECTIONS.map(function (s, i) {
            const val = p.proposal.sections[s[0]] || '';
            return '<div class="prop-block' + (U.fill(val) ? ' filled' : '') + '">' +
              '<div class="doc-block-head"><span class="doc-num">' + U.pad(i + 1) + '</span><h3>' + s[1] + '</h3><span class="doc-dot" aria-hidden="true"></span></div>' +
              '<textarea data-path="proposal.sections.' + s[0] + '" rows="3" placeholder="' + esc(s[1]) + ' 내용을 작성하세요">' + esc(val) + '</textarea>' +
            '</div>';
          }).join('') +
        '</div>';
      }
      return this.secHead('06', 'PROPOSAL', '기획안',
        '11개 섹션으로 캠페인 기획을 정리하고, 버전 스냅샷을 저장·복원합니다.',
        '<span class="count-chip">작성 ' + filled + ' / 11 섹션</span>') +
        '<div class="prop-layout">' +
          '<div class="prop-main">' + main + '</div>' +
          '<aside class="prop-side">' +
            '<div class="panel-title">VERSION HISTORY <span>' + versions.length + '</span></div>' +
            '<div class="ver-save">' +
              '<input id="propVerName" placeholder="예: v' + (versions.length + 1) + ' — 2차 수정안">' +
              '<button type="button" class="btn primary" data-act="prop-snapshot">스냅샷 저장</button>' +
            '</div>' +
            '<div class="ver-list">' +
              (versions.slice().reverse().map(function (v) {
                return '<div class="ver-item' + (viewing && viewing.id === v.id ? ' on' : '') + '" data-vid="' + esc(v.id) + '">' +
                  '<div class="ver-info"><b>' + esc(v.name) + '</b><span>' + esc(v.savedAt) + '</span></div>' +
                  '<div class="ver-actions">' +
                    '<button type="button" data-act="prop-view" data-id="' + esc(v.id) + '">보기</button>' +
                    '<button type="button" data-act="prop-restore" data-id="' + esc(v.id) + '">복원</button>' +
                    '<button type="button" class="danger" data-act="prop-ver-del" data-id="' + esc(v.id) + '">삭제</button>' +
                  '</div>' +
                '</div>';
              }).join('') || '<div class="empty sm">저장된 버전이 없습니다.<br>현재 기획안을 스냅샷으로 저장해 보세요.</div>') +
            '</div>' +
          '</aside>' +
        '</div>';
    },

    saveProposalSnapshot() {
      const p = MCR.Store.active();
      const inp = document.getElementById('propVerName');
      const versions = p.proposal.versions;
      const name = (inp && inp.value.trim()) || ('v' + (versions.length + 1) + ' — ' + U.nowStamp());
      versions.push({ id: U.uid('ver'), name: name, savedAt: U.nowStamp(), sections: MCR.proposalCopy(p.proposal.sections) });
      MCR.Store.saveProject(p);
      this.renderCenter();
      this.renderRight();
      U.toast('기획안 스냅샷을 저장했습니다 — ' + name);
    },

    /* ---------------- PRODUCTION ---------------- */
    renderProduction(p) {
      const filter = this.prodFilter;
      const counts = { '전체': p.production.length };
      MCR.PROD_CATS.forEach(function (c) { counts[c] = 0; });
      p.production.forEach(function (d) { if (counts[d.category] != null) counts[d.category]++; });
      const list = p.production.map(function (d, i) { return { d: d, i: i }; }).filter(function (x) { return filter === '전체' || x.d.category === filter; });
      return this.secHead('07', 'PRODUCTION', '제작실',
        'VIDEO · INTERACTIVE · PHYSICAL 제작물의 상태, 체크리스트, 이미지, 결과물 링크를 관리합니다.',
        '<button type="button" class="btn primary" data-act="prod-add">+ 제작물 추가</button>') +
        '<div class="filter-tabs">' +
          ['전체'].concat(MCR.PROD_CATS).map(function (c) {
            return '<button type="button" class="' + (filter === c ? 'on' : '') + '" data-act="prod-filter" data-cat="' + c + '">' + c + ' <span>' + (counts[c] || 0) + '</span></button>';
          }).join('') +
        '</div>' +
        '<div class="prod-grid">' +
          (list.map(function (x) {
            const d = x.d, i = x.i;
            const done = d.checklist.filter(function (c) { return c.done; }).length;
            const stCls = d.status === '완료' ? 'done' : (d.status === '제작 중' ? 'wip' : 'todo');
            return '<article class="prod-card" data-pid="' + esc(d.id) + '">' +
              '<div class="pc-head">' +
                '<span class="pc-cat cat-' + esc(d.category) + '">' + esc(d.category) + '</span>' +
                '<select class="pc-status st-' + stCls + '" data-path="production.' + i + '.status" data-rerender="1">' +
                  MCR.PROD_STATUS.map(function (s) { return '<option' + (s === d.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') +
                '</select>' +
                '<button type="button" class="pc-del danger" data-act="prod-del" data-i="' + i + '">삭제</button>' +
              '</div>' +
              '<input class="pc-title" data-path="production.' + i + '.title" value="' + esc(d.title) + '" placeholder="제작물 제목">' +
              '<div class="pc-image' + (d.image ? ' has-img' : '') + '">' +
                (d.image
                  ? '<img src="' + esc(d.image) + '" alt="제작물 이미지"><button type="button" class="mini-btn" data-act="prod-img-clear" data-i="' + i + '">이미지 삭제</button>'
                  : '<button type="button" class="mini-btn" data-act="prod-img-pick" data-i="' + i + '">+ 이미지 업로드</button>') +
                '<input type="file" accept="image/*" hidden data-prod-file="' + i + '">' +
              '</div>' +
              '<div class="pc-checks">' +
                '<div class="panel-title">CHECKLIST <span>' + done + ' / ' + d.checklist.length + '</span></div>' +
                d.checklist.map(function (c, j) {
                  return '<div class="check-row' + (c.done ? ' done' : '') + '">' +
                    '<button type="button" class="check-box' + (c.done ? ' on' : '') + '" data-act="prod-check-toggle" data-i="' + i + '" data-j="' + j + '" aria-label="체크">' + (c.done ? '✓' : '') + '</button>' +
                    '<input data-path="production.' + i + '.checklist.' + j + '.text" value="' + esc(c.text) + '">' +
                    '<button type="button" class="check-del" data-act="prod-check-del" data-i="' + i + '" data-j="' + j + '" aria-label="체크 항목 삭제">×</button>' +
                  '</div>';
                }).join('') +
                '<div class="check-add"><input class="check-new" data-check-new="' + i + '" placeholder="새 체크 항목"><button type="button" class="mini-btn" data-act="prod-check-add" data-i="' + i + '">추가</button></div>' +
              '</div>' +
              '<label class="f"><span>메모</span><textarea data-path="production.' + i + '.notes" rows="2">' + esc(d.notes || '') + '</textarea></label>' +
              '<label class="f"><span>결과물 URL</span><div class="url-row"><input data-path="production.' + i + '.resultUrl" value="' + esc(d.resultUrl || '') + '" placeholder="https://"><a class="url-open' + (d.resultUrl ? '' : ' off') + '" href="' + esc(d.resultUrl || '#') + '" target="_blank" rel="noopener noreferrer">열기 ↗</a></div></label>' +
            '</article>';
          }).join('') || '<div class="empty">이 분류의 제작물이 없습니다. ‘+ 제작물 추가’로 시작하세요.</div>') +
        '</div>';
    },

    openProductionModal() {
      const p = MCR.Store.active();
      const self = this;
      U.openModal({
        title: '제작물 추가',
        body: '<div class="modal-form">' +
          '<label class="f"><span>분류</span><select id="pdCat">' + MCR.PROD_CATS.map(function (c) { return '<option>' + c + '</option>'; }).join('') + '</select></label>' +
          '<label class="f span2"><span>제목 *</span><input id="pdTitle" placeholder="예: 릴스 03 — 여운"></label>' +
        '</div>',
        actions: [
          { id: 'cancel', label: '취소' },
          { id: 'save', label: '추가', cls: 'primary', onClick: function (root) {
            const title = root.querySelector('#pdTitle').value.trim();
            if (!title) { U.toast('제목을 입력하세요.'); root.querySelector('#pdTitle').focus(); return false; }
            p.production.push({ id: U.uid('pd'), category: root.querySelector('#pdCat').value, title: title, status: '진행 전', checklist: [], notes: '', image: null, resultUrl: '' });
            MCR.Store.saveProject(p);
            self.renderCenter(); self.renderRight();
            U.toast('제작물을 추가했습니다.');
          } }
        ]
      });
    },

    openNewProjectModal() {
      const self = this;
      U.openModal({
        title: '새 프로젝트 의뢰 접수',
        wide: true,
        body: '<div class="modal-form">' +
          '<label class="f"><span>브랜드명 *</span><input id="npName" placeholder="예: COMPANY"></label>' +
          '<label class="f"><span>업종</span><input id="npIndustry" placeholder="예: 향수 브랜드"></label>' +
          '<label class="f"><span>대표 · 창업자</span><input id="npCeo"></label>' +
          '<label class="f"><span>시작일</span><input type="date" id="npStart" value="' + U.todayISO() + '"></label>' +
          '<label class="f"><span>납기일</span><input type="date" id="npDue"></label>' +
          '<label class="f"><span>예산</span><input id="npBudget" placeholder="예: 3,000,000원"></label>' +
          '<label class="f span2"><span>제품 · 서비스</span><input id="npProduct"></label>' +
          '<label class="f"><span>브랜드 컬러</span><input type="color" id="npColor" value="#191919"></label>' +
          '<label class="f"><span>한 줄 태그라인</span><input id="npTagline"></label>' +
          '<label class="f span2"><span>의뢰 요약</span><textarea id="npSummary" rows="3"></textarea></label>' +
        '</div>',
        actions: [
          { id: 'cancel', label: '취소' },
          { id: 'create', label: '프로젝트 생성', cls: 'primary', onClick: function (root) {
            const name = root.querySelector('#npName').value.trim();
            if (!name) { U.toast('브랜드명을 입력하세요.'); root.querySelector('#npName').focus(); return false; }
            const p = MCR.Store.createProject({
              name: name,
              industry: root.querySelector('#npIndustry').value.trim(),
              ceo: root.querySelector('#npCeo').value.trim(),
              product: root.querySelector('#npProduct').value.trim(),
              startDate: root.querySelector('#npStart').value,
              dueDate: root.querySelector('#npDue').value,
              budget: root.querySelector('#npBudget').value.trim(),
              brandColor: root.querySelector('#npColor').value,
              tagline: root.querySelector('#npTagline').value.trim(),
              requestSummary: root.querySelector('#npSummary').value.trim()
            });
            MCR.Play.onProjectChange();
            self.resetSectionState();
            self.renderAll();
            if (MCR.App) MCR.App.onProjectSwitched();
            U.toast('새 프로젝트를 생성했습니다 — ' + p.no);
          } }
        ]
      });
      setTimeout(function () { const el = document.getElementById('npName'); if (el) el.focus(); }, 40);
    },

    /* ---------------- DELIVERY ---------------- */
    renderDelivery(p) {
      const completed = p.production.filter(function (d) { return d.status === '완료'; });
      const groups = MCR.PROD_CATS.map(function (cat) {
        return { cat: cat, items: completed.filter(function (d) { return d.category === cat; }) };
      }).filter(function (g) { return g.items.length; });
      const prop = p.proposal.sections;
      const versions = p.proposal.versions || [];
      const lastVer = versions.length ? versions[versions.length - 1] : null;
      const doneCount = completed.length;
      const wipCount = p.production.filter(function (d) { return d.status === '제작 중'; }).length;
      const todoCount = p.production.filter(function (d) { return d.status === '진행 전'; }).length;
      return this.secHead('08', 'DELIVERY', '최종 납품',
        '완료된 제작물과 기획안 요약을 모아 최종 납품 개요를 만들고 인쇄합니다.',
        '<button type="button" class="btn primary" data-act="delivery-print">납품 개요 인쇄 / PDF 저장</button>') +
        '<div class="delivery-sheet">' +
          '<div class="dlv-head">' +
            '<div class="dlv-kicker">FINAL DELIVERY — ' + esc(p.no) + '</div>' +
            '<h2>' + esc(p.name) + '</h2>' +
            '<div class="dlv-sub">' + esc(p.tagline || '') + '</div>' +
            '<div class="dlv-meta-row"><span>' + esc(p.industry || '—') + '</span><span>' + esc(p.ceo || '—') + '</span><span>납기 ' + esc(p.dueDate || '—') + '</span><span>예산 ' + esc(p.budget || '—') + '</span></div>' +
          '</div>' +
          '<section class="dlv-section">' +
            '<div class="panel-title">COMPLETED DELIVERABLES <span>완료 ' + doneCount + ' · 제작 중 ' + wipCount + ' · 진행 전 ' + todoCount + '</span></div>' +
            (groups.length
              ? groups.map(function (g) {
                  return '<div class="dlv-group"><div class="dlv-cat">' + g.cat + '</div>' +
                    g.items.map(function (d) {
                      const done = d.checklist.filter(function (c) { return c.done; }).length;
                      return '<div class="dlv-item"><b>' + esc(d.title) + '</b><span>체크리스트 ' + done + '/' + d.checklist.length + '</span>' +
                        (d.resultUrl ? '<a href="' + esc(d.resultUrl) + '" target="_blank" rel="noopener noreferrer">결과물 ↗</a>' : '') + '</div>';
                    }).join('') + '</div>';
                }).join('')
              : '<div class="empty sm">완료 표시된 제작물이 없습니다 — 제작실에서 상태를 ‘완료’로 바꾸면 이곳에 반영됩니다.</div>') +
          '</section>' +
          '<section class="dlv-section">' +
            '<div class="panel-title">ACTIVE PROPOSAL SUMMARY ' + (lastVer ? '<span>최신 버전: ' + esc(lastVer.name) + ' (' + esc(lastVer.savedAt) + ')</span>' : '<span>저장된 버전 없음</span>') + '</div>' +
            '<div class="dlv-prop">' +
              '<div><span>핵심 질문</span><p>' + esc(prop.question || '—') + '</p></div>' +
              '<div><span>캠페인 콘셉트</span><p>' + esc(prop.concept || '—') + '</p></div>' +
              '<div><span>스토리텔링</span><p>' + esc(prop.story || '—') + '</p></div>' +
              '<div><span>기대 효과</span><p>' + esc(prop.effect || '—') + '</p></div>' +
            '</div>' +
          '</section>' +
          '<section class="dlv-section">' +
            '<div class="panel-title">DELIVERY MESSAGE</div>' +
            '<textarea data-path="delivery.note" rows="3" placeholder="고객사에 전달할 납품 메시지">' + esc(p.delivery.note || '') + '</textarea>' +
            '<div class="dlv-actions"><button type="button" class="btn" data-act="delivery-set-status">프로젝트 상태를 ‘납품’으로</button></div>' +
          '</section>' +
        '</div>';
    },

    buildDeliveryA4(p) {
      const completed = p.production.filter(function (d) { return d.status === '완료'; });
      const groups = MCR.PROD_CATS.map(function (cat) {
        return { cat: cat, items: completed.filter(function (d) { return d.category === cat; }) };
      }).filter(function (g) { return g.items.length; });
      const prop = p.proposal.sections;
      return '<div class="a4-sheet" data-a4="delivery">' +
        '<div class="a4-masthead"><div class="a4-ml">MOLP STUDIO — FINAL DELIVERY</div><div class="a4-mr">' + esc(p.no) + ' · ' + esc(U.todayISO()) + '</div></div>' +
        '<div class="a4-titleblock"><div class="a4-kicker">' + esc(p.industry || '') + ' · ' + esc(p.ceo || '') + '</div><h1>' + esc(p.name) + '</h1><div class="a4-tagline">' + esc(p.tagline || '') + '</div></div>' +
        '<div class="a4-meta" style="margin-bottom:18px"><div><span>CLIENT</span><b>' + esc(p.no) + '</b></div><div><span>PROJECT</span><b>' + esc(p.startDate || '—') + ' — ' + esc(p.dueDate || '—') + '</b></div><div><span>BUDGET</span><b>' + esc(p.budget || '—') + '</b></div><div><span>STATUS</span><b>' + esc(MCR.STAGES[p.status] || '') + '</b></div></div>' +
        '<div class="a4-dlv-block"><h2>COMPLETED DELIVERABLES</h2>' +
          (groups.length ? groups.map(function (g) {
            return '<div class="a4-dlv-group"><h3>' + g.cat + '</h3>' + g.items.map(function (d) {
              const done = d.checklist.filter(function (c) { return c.done; }).length;
              return '<div class="a4-dlv-item"><b>' + esc(d.title) + '</b><span>체크리스트 ' + done + '/' + d.checklist.length + '</span>' + (d.notes ? '<p>' + esc(d.notes) + '</p>' : '') + '</div>';
            }).join('') + '</div>';
          }).join('') : '<p>완료된 제작물이 없습니다.</p>') +
        '</div>' +
        '<div class="a4-dlv-block"><h2>PROPOSAL SUMMARY</h2>' +
          '<p><b>핵심 질문.</b> ' + esc(prop.question || '—') + '</p>' +
          '<p><b>캠페인 콘셉트.</b> ' + esc(prop.concept || '—') + '</p>' +
          '<p><b>스토리텔링.</b> ' + esc(prop.story || '—') + '</p>' +
          '<p><b>기대 효과.</b> ' + esc(prop.effect || '—') + '</p>' +
        '</div>' +
        '<div class="a4-dlv-block"><h2>DELIVERY MESSAGE</h2><p>' + esc(p.delivery.note || '—') + '</p></div>' +
        '<div class="a4-foot"><span>MOLP CLIENT ROOM</span><span>가상 의뢰 · FICTIONAL CLIENT BRIEF</span><span>' + esc(p.no) + ' · ' + esc(p.name) + '</span></div>' +
      '</div>';
    },

    /* ---------------- delegated events ---------------- */
    setModelFromInput(t) {
      const p = MCR.Store.active();
      if (!p) return null;
      const path = t.dataset.path;
      if (!path) return null;
      let value;
      if (t.type === 'checkbox') value = !!t.checked;
      else if (t.dataset.type === 'num') value = Number(t.value) || 0;
      else value = t.value;
      setPath(p, path, value);
      MCR.Store.saveProject(p);
      if (path === 'brandColor') {
        U.$$('#center [data-path="brandColor"]').forEach(function (el) { if (el !== t) el.value = value; });
      }
      this.renderRight();
      this.renderSidebar();
      if (MCR.App) MCR.App.renderTopProject();
      return { p: p, path: path, value: value };
    },

    onCenterInput(e) {
      const t = e.target;
      if (!t.dataset || !t.dataset.path) return;
      if (t.tagName === 'SELECT' || t.type === 'checkbox' || t.type === 'file') return;
      const res = this.setModelFromInput(t);
      if (!res) return;
      if (t.closest('.doc-block') || t.closest('.prop-block')) this.autoGrow(t);
      if (res.path.indexOf('docs.sections.') === 0) {
        const key = res.path.split('.')[2];
        const block = U.$('.doc-block[data-doc-block="' + key + '"]');
        if (block) block.classList.toggle('filled', U.fill(res.value));
      }
      if (res.path.indexOf('proposal.sections.') === 0) {
        const ta = t.closest('.prop-block');
        if (ta) ta.classList.toggle('filled', U.fill(res.value));
      }
      if (res.path.indexOf('production.') === 0 && res.path.indexOf('.resultUrl') > 0) {
        const card = t.closest('.prod-card');
        const link = card && card.querySelector('.url-open');
        if (link) {
          const url = String(res.value || '').trim();
          link.href = url || '#';
          link.classList.toggle('off', !url);
        }
      }
    },

    onCenterChange(e) {
      const t = e.target;
      // profile images (logo / client avatar)
      if (t.type === 'file' && t.id === 'projLogoInput') {
        const f = t.files && t.files[0];
        if (f) this.handleProfileImage(f, 'logo');
        return;
      }
      if (t.type === 'file' && t.id === 'msgAvatarInput') {
        const f = t.files && t.files[0];
        if (f) this.handleProfileImage(f, 'msg-avatar');
        return;
      }
      // production image file inputs
      if (t.dataset && t.dataset.prodFile != null && t.type === 'file') {
        const i = Number(t.dataset.prodFile);
        const file = t.files && t.files[0];
        const p = MCR.Store.active();
        if (!file || !p || !p.production[i]) return;
        U.readImageFile(file, 720).then((data) => {
          if (!data) return;
          p.production[i].image = data;
          MCR.Store.saveProject(p);
          this.renderCenter();
          U.toast('이미지를 적용했습니다.');
        });
        return;
      }
      if (!t.dataset || !t.dataset.path) return;
      if (t.tagName === 'SELECT' || t.type === 'checkbox' || t.type === 'date' || t.type === 'color') {
        const res = this.setModelFromInput(t);
        if (!res) return;
        if (t.dataset.rerender === '1') {
          this.renderCenter();
        }
        if (res.path === 'fictional') {
          this.renderRight();
        }
      }
    },

    onCenterClick(e) {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const act = btn.dataset.act;
      const p = MCR.Store.active();
      const self = this;
      if (!p && act !== 'new-project') return;

      switch (act) {
        /* INBOX */
        case 'proj-export': {
          const payload = MCR.Store.exportProject(p.id);
          U.download('molp-' + (p.name || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-project.json', JSON.stringify(payload, null, 2));
          U.toast('현재 프로젝트 JSON을 내보냈습니다.');
          break;
        }
        case 'proj-logo-pick': { const inp = document.getElementById('projLogoInput'); if (inp) inp.click(); break; }
        case 'proj-logo-clear': { p.logo = null; MCR.Store.saveProject(p); this.renderCenter(); U.toast('로고를 삭제했습니다.'); break; }
        case 'proj-duplicate': {
          const copy = MCR.Store.duplicateProject(p.id);
          MCR.Play.onProjectChange();
          this.resetSectionState();
          this.renderAll();
          if (MCR.App) MCR.App.onProjectSwitched();
          U.toast('프로젝트를 복제했습니다 — ' + (copy ? copy.no : ''));
          break;
        }
        case 'proj-archive': {
          MCR.Store.setArchived(p.id, !p.archived);
          this.renderAll();
          U.toast(p.archived ? '프로젝트를 보관했습니다.' : '보관을 해제했습니다.');
          break;
        }
        case 'proj-delete': {
          U.confirm({ title: '프로젝트 삭제', message: '‘' + p.no + ' ' + p.name + '’ 프로젝트와 모든 문서·메시지·기획안·제작물을 삭제합니다. 되돌릴 수 없습니다.', ok: '삭제', danger: true }).then(function (ok) {
            if (!ok) return;
            MCR.Store.deleteProject(p.id);
            MCR.Play.onProjectChange();
            self.resetSectionState();
            self.renderAll();
            if (MCR.App) MCR.App.onProjectSwitched();
            U.toast('프로젝트를 삭제했습니다.');
          });
          break;
        }

        /* DOCUMENTS */
        case 'doc-view-edit': this.docView = 'edit'; this.renderCenter(); break;
        case 'doc-view-a4': this.docView = 'a4'; this.renderCenter(); break;
        case 'doc-print': U.printHTML(this.buildBrandDocA4(p)); break;
        case 'doc-apply-raw': this.applyDocRaw(p); break;

        /* MESSAGES */
        case 'msg-avatar-pick': { const inp = document.getElementById('msgAvatarInput'); if (inp) inp.click(); break; }
        case 'msg-avatar-clear': { p.clientProfile.avatar = null; MCR.Store.saveProject(p); this.renderCenter(); break; }
        case 'msg-sender-client': this.msgSender = 'client'; this.renderCenter(); break;
        case 'msg-sender-molp': this.msgSender = 'molp'; this.renderCenter(); break;
        case 'msg-add': {
          const nameEl = document.getElementById('msgName');
          const atEl = document.getElementById('msgAt');
          const textEl = document.getElementById('msgText');
          const text = textEl ? textEl.value.trim() : '';
          if (!text) { U.toast('메시지 내용을 입력하세요.'); if (textEl) textEl.focus(); break; }
          const sender = this.msgSender;
          const name = (nameEl && nameEl.value.trim()) || (sender === 'client' ? (p.clientProfile.name || '고객사') : 'MOLP');
          p.messages.push({ id: U.uid('msg'), sender: sender, name: name, text: text, at: (atEl && atEl.value.trim()) || U.nowStamp(), read: sender === 'molp' });
          MCR.Store.saveProject(p);
          this.renderCenter();
          this.renderRight();
          U.toast('메시지를 추가했습니다.');
          break;
        }
        case 'msg-bulk-apply': this.applyBulkMessages(); break;
        case 'msg-read-toggle': { const m = this.msgFind(btn.dataset.id); if (m) { m.read = !m.read; MCR.Store.saveProject(p); this.renderCenter(); } break; }
        case 'msg-up': case 'msg-down': {
          const i = p.messages.findIndex(function (x) { return x.id === btn.dataset.id; });
          const j = act === 'msg-up' ? i - 1 : i + 1;
          if (i < 0 || j < 0 || j >= p.messages.length) break;
          const tmp = p.messages[i]; p.messages[i] = p.messages[j]; p.messages[j] = tmp;
          MCR.Store.saveProject(p);
          this.renderCenter();
          break;
        }
        case 'msg-edit': this.editingMsgId = btn.dataset.id; this.renderCenter(); {
          const ta = U.$('.msg-editarea');
          if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
          break;
        }
        case 'msg-edit-cancel': this.editingMsgId = null; this.renderCenter(); break;
        case 'msg-edit-save': {
          const m = this.msgFind(btn.dataset.id);
          const ta = U.$('.msg-editarea');
          if (m && ta && ta.value.trim()) { m.text = ta.value.trim(); MCR.Store.saveProject(p); }
          this.editingMsgId = null;
          this.renderCenter();
          U.toast('메시지를 수정했습니다.');
          break;
        }
        case 'msg-del': {
          const i = p.messages.findIndex(function (x) { return x.id === btn.dataset.id; });
          if (i >= 0) { p.messages.splice(i, 1); MCR.Store.saveProject(p); this.renderCenter(); this.renderRight(); U.toast('메시지를 삭제했습니다.'); }
          break;
        }

        /* REQUIREMENTS */
        case 'req-toggle': {
          const i = Number(btn.dataset.i);
          if (p.requirements[i]) {
            p.requirements[i].confirmed = !p.requirements[i].confirmed;
            MCR.Store.saveProject(p);
            this.renderCenter();
            this.renderRight();
          }
          break;
        }

        /* RESEARCH */
        case 'research-add': this.openResearchModal(null); break;
        case 'research-filter': this.researchFilter = btn.dataset.cat; this.renderCenter(); break;
        case 'research-edit': {
          const r = p.research.find(function (x) { return x.id === btn.dataset.id; });
          if (r) this.openResearchModal(r);
          break;
        }
        case 'research-del': {
          const i = p.research.findIndex(function (x) { return x.id === btn.dataset.id; });
          if (i >= 0) { p.research.splice(i, 1); MCR.Store.saveProject(p); this.renderCenter(); this.renderRight(); U.toast('리서치를 삭제했습니다.'); }
          break;
        }

        /* PROPOSAL */
        case 'prop-snapshot': this.saveProposalSnapshot(); break;
        case 'prop-view': this.proposalViewId = btn.dataset.id; this.renderCenter(); break;
        case 'prop-close-view': this.proposalViewId = null; this.renderCenter(); break;
        case 'prop-restore': {
          const v = (p.proposal.versions || []).find(function (x) { return x.id === btn.dataset.id; });
          if (!v) break;
          U.confirm({ title: '기획안 복원', message: '‘' + v.name + '’ 버전의 내용으로 현재 기획안 11개 섹션을 덮어씁니다. 현재 내용은 새 스냅샷을 저장하지 않으면 사라집니다.', ok: '복원', danger: true }).then(function (ok) {
            if (!ok) return;
            const pp = MCR.Store.active();
            if (!pp) return;
            pp.proposal.sections = MCR.proposalCopy(v.sections);
            MCR.Store.saveProject(pp);
            self.proposalViewId = null;
            self.renderCenter();
            self.renderRight();
            U.toast('‘' + v.name + '’ 버전을 현재 기획안으로 복원했습니다.');
          });
          break;
        }
        case 'prop-ver-del': {
          const i = p.proposal.versions.findIndex(function (x) { return x.id === btn.dataset.id; });
          if (i >= 0) {
            if (this.proposalViewId === btn.dataset.id) this.proposalViewId = null;
            const nm = p.proposal.versions[i].name;
            p.proposal.versions.splice(i, 1);
            MCR.Store.saveProject(p);
            this.renderCenter();
            this.renderRight();
            U.toast('버전 ‘' + nm + '’을 삭제했습니다.');
          }
          break;
        }

        /* PRODUCTION */
        case 'prod-add': this.openProductionModal(); break;
        case 'prod-filter': this.prodFilter = btn.dataset.cat; this.renderCenter(); break;
        case 'prod-del': {
          const i = Number(btn.dataset.i);
          if (p.production[i]) {
            p.production.splice(i, 1);
            MCR.Store.saveProject(p);
            this.renderCenter();
            this.renderRight();
            U.toast('제작물을 삭제했습니다.');
          }
          break;
        }
        case 'prod-check-toggle': {
          const i = Number(btn.dataset.i), j = Number(btn.dataset.j);
          const c = p.production[i] && p.production[i].checklist[j];
          if (c) { c.done = !c.done; MCR.Store.saveProject(p); this.renderCenter(); this.renderRight(); }
          break;
        }
        case 'prod-check-del': {
          const i = Number(btn.dataset.i), j = Number(btn.dataset.j);
          if (p.production[i]) {
            p.production[i].checklist.splice(j, 1);
            MCR.Store.saveProject(p);
            this.renderCenter();
          }
          break;
        }
        case 'prod-check-add': {
          const i = Number(btn.dataset.i);
          const inp = U.$('.check-new[data-check-new="' + i + '"]');
          const txt = inp ? inp.value.trim() : '';
          if (!txt || !p.production[i]) break;
          p.production[i].checklist.push({ id: U.uid('c'), text: txt, done: false });
          MCR.Store.saveProject(p);
          this.renderCenter();
          break;
        }
        case 'prod-img-pick': {
          const i = Number(btn.dataset.i);
          const inp = U.$('[data-prod-file="' + i + '"]');
          if (inp) inp.click();
          break;
        }
        case 'prod-img-clear': {
          const i = Number(btn.dataset.i);
          if (p.production[i]) { p.production[i].image = null; MCR.Store.saveProject(p); this.renderCenter(); }
          break;
        }

        /* DELIVERY */
        case 'delivery-print': U.printHTML(this.buildDeliveryA4(p)); break;
        case 'delivery-set-status': {
          p.status = 8;
          MCR.Store.saveProject(p);
          this.renderRight();
          this.renderSidebar();
          this.renderCenter();
          U.toast('프로젝트 상태를 ‘납품’으로 변경했습니다.');
          break;
        }
      }
    },

    handleProfileImage(file, kind) {
      const p = MCR.Store.active();
      if (!p) return;
      if (kind === 'logo') {
        U.readImageFile(file, 360).then((data) => {
          if (!data) return;
          p.logo = data;
          MCR.Store.saveProject(p);
          this.renderCenter();
          U.toast('로고를 적용했습니다.');
        });
      } else if (kind === 'msg-avatar') {
        U.readImageFile(file, 256).then((data) => {
          if (!data) return;
          p.clientProfile.avatar = data;
          MCR.Store.saveProject(p);
          this.renderCenter();
          U.toast('프로필 이미지를 적용했습니다.');
        });
      }
    }
  };

  MCR.Work = Work;
})();
