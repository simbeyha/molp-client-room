/* MOLP CLIENT ROOM — STAGE (dark broadcast control room) UI */
(function () {
  'use strict';
  const MCR = window.MCR;
  const U = MCR.U;
  const esc = U.esc;

  const Stage = {
    inited: false,
    preview: null,
    _editorIdx: -1,
    _editorCueId: null,
    _dragFrom: null,
    _lastPlay: -2,
    _lastSel: -1,

    init() {
      if (this.inited) return;
      this.inited = true;
      const host = document.getElementById('previewHost');
      this.preview = MCR.createScreenView(host, { interactive: false, slate: true });
      this.preview.viewport.style.pointerEvents = 'none';

      // Transport
      document.getElementById('btnRun').addEventListener('click', () => MCR.Play.fireByIndex(MCR.Play.selectedIndex));
      document.getElementById('btnStop').addEventListener('click', () => MCR.Play.stop());
      document.getElementById('btnReplay').addEventListener('click', () => MCR.Play.replay());
      document.getElementById('btnNext').addEventListener('click', () => MCR.Play.next());
      document.getElementById('btnCancel').addEventListener('click', () => MCR.Play.cancel());
      document.getElementById('btnReset').addEventListener('click', () => MCR.Play.reset());

      // Stage settings
      document.getElementById('ratioSwitch').addEventListener('click', (e) => {
        const b = e.target.closest('[data-ratio]');
        if (!b) return;
        const p = MCR.Store.active();
        if (!p) return;
        p.stage = p.stage || { ratio: '16:9', watermark: true, muted: false };
        p.stage.ratio = b.dataset.ratio;
        MCR.Store.saveProject(p);
        this.renderSettings();
        MCR.Play.refreshDescriptor();
      });
      document.getElementById('wmToggle').addEventListener('click', () => {
        const p = MCR.Store.active();
        if (!p) return;
        p.stage.watermark = !(p.stage.watermark !== false);
        MCR.Store.saveProject(p);
        this.renderSettings();
        MCR.Play.refreshDescriptor();
      });
      document.getElementById('muteToggle').addEventListener('click', () => {
        const p = MCR.Store.active();
        if (!p) return;
        p.stage.muted = !p.stage.muted;
        MCR.Store.saveProject(p);
        this.renderSettings();
      });
      document.getElementById('stageFsBtn').addEventListener('click', () => MCR.toggleFullscreen());

      // Cue list clicks & DnD
      const list = document.getElementById('cueList');
      list.addEventListener('click', (e) => {
        const mv = e.target.closest('[data-move]');
        if (mv) {
          e.stopPropagation();
          const i = Number(mv.dataset.i);
          const dir = mv.dataset.move === 'up' ? -1 : 1;
          const to = i + dir;
          const cues = MCR.Play.cues();
          if (to < 0 || to >= cues.length) return;
          this.moveCue(i, to);
          return;
        }
        const item = e.target.closest('.cue-item');
        if (!item) return;
        const i = Number(item.dataset.i);
        MCR.Play.select(i);
      });
      list.addEventListener('dragstart', (e) => {
        const it = e.target.closest('.cue-item');
        if (!it) return;
        this._dragFrom = Number(it.dataset.i);
        it.classList.add('dragging');
        try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(this._dragFrom)); } catch (_) {}
      });
      list.addEventListener('dragover', (e) => {
        if (this._dragFrom == null) return;
        e.preventDefault();
        try { e.dataTransfer.dropEffect = 'move'; } catch (_) {}
        const it = e.target.closest('.cue-item');
        U.$$('.cue-item', list).forEach(function (x) { x.classList.remove('drop-target'); });
        if (it && Number(it.dataset.i) !== this._dragFrom) it.classList.add('drop-target');
      });
      list.addEventListener('drop', (e) => {
        e.preventDefault();
        const from = this._dragFrom;
        this._dragFrom = null;
        const it = e.target.closest('.cue-item');
        if (from == null || !it) return;
        const to = Number(it.dataset.i);
        if (from !== to) this.moveCue(from, to);
        else this.renderAll();
      });
      list.addEventListener('dragend', () => {
        this._dragFrom = null;
        U.$$('.cue-item', list).forEach(function (x) { x.classList.remove('dragging', 'drop-target'); });
      });

      document.getElementById('cueAddBtn').addEventListener('click', () => {
        const p = MCR.Store.active();
        if (!p) return;
        const type = document.getElementById('cueAddType').value;
        const used = new Set((p.cues || []).map(function (c) { return String(c.key || ''); }));
        let key = '';
        for (let i = 1; i <= 9; i++) { if (!used.has(String(i))) { key = String(i); break; } }
        if (!key) {
          const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
          for (let i = 0; i < letters.length; i++) { if (!used.has(letters[i])) { key = letters[i]; break; } }
        }
        const cue = MCR.buildCueForType(type, p, key);
        p.cues = p.cues || [];
        p.cues.push(cue);
        MCR.Store.saveProject(p);
        MCR.Play.select(p.cues.length - 1);
        this.renderAll();
        U.toast('큐를 추가했습니다 — ' + MCR.CUE_TYPES[type].ko);
      });

      document.getElementById('queueStrip').addEventListener('click', (e) => {
        const it = e.target.closest('[data-qi]');
        if (!it) return;
        MCR.Play.select(Number(it.dataset.qi));
      });

      // Cue editor delegation
      const ed = document.getElementById('cueEditor');
      ed.addEventListener('input', (e) => this.onEditorChange(e));
      ed.addEventListener('change', (e) => {
        if (e.target && e.target.id === 'edAvatarInput') {
          const f = e.target.files && e.target.files[0];
          if (f) this.handleAvatarFile(f);
          return;
        }
        this.onEditorChange(e);
      });
      ed.addEventListener('click', (e) => this.onEditorClick(e));

      MCR.Play.subscribe((snap) => this.onState(snap));
    },

    moveCue(from, to) {
      const p = MCR.Store.active();
      if (!p) return;
      const cues = p.cues;
      const selId = (cues[MCR.Play.selectedIndex] || cues[0] || {}).id;
      const moved = cues.splice(from, 1)[0];
      cues.splice(to, 0, moved);
      const newSel = cues.findIndex(function (c) { return c.id === selId; });
      if (newSel >= 0) MCR.Play.selectedIndex = newSel;
      if (MCR.Play.index != null) {
        const playingId = MCR.Play.cue && MCR.Play.cue.id;
        const pi = cues.findIndex(function (c) { return c.id === playingId; });
        if (pi >= 0) MCR.Play.index = pi;
      }
      MCR.Store.saveProject(p);
      this.renderAll();
    },

    selectedCue() {
      const cues = MCR.Play.cues();
      return cues[MCR.Play.selectedIndex] || null;
    },

    renderSettings() {
      const p = MCR.Store.active();
      const st = (p && p.stage) || { ratio: '16:9', watermark: true, muted: false };
      U.$$('#ratioSwitch [data-ratio]').forEach(function (b) {
        b.classList.toggle('on', b.dataset.ratio === (st.ratio || '16:9'));
      });
      const wm = document.getElementById('wmToggle');
      wm.textContent = '가상 의뢰 배지 ' + (st.watermark !== false ? 'ON' : 'OFF');
      wm.classList.toggle('on', st.watermark !== false);
      const mt = document.getElementById('muteToggle');
      mt.textContent = 'SFX ' + (st.muted ? 'MUTE' : 'ON');
      mt.classList.toggle('on', !st.muted);
    },

    renderCueList() {
      const p = MCR.Store.active();
      const list = document.getElementById('cueList');
      const cues = (p && p.cues) || [];
      document.getElementById('cueCount').textContent = String(cues.length).padStart(2, '0');
      list.innerHTML = cues.map(function (c, i) {
        const t = MCR.CUE_TYPES[c.type] || { ko: c.type, en: '' };
        return '<div class="cue-item' + (i === MCR.Play.selectedIndex ? ' sel' : '') + (i === MCR.Play.index ? ' playing' : '') + '" data-i="' + i + '" draggable="true">' +
          '<span class="cue-key">' + esc(c.key || '·') + '</span>' +
          '<div class="cue-info">' +
            '<div class="cue-name">' + esc(c.name || t.ko) + '</div>' +
            '<div class="cue-meta">' + esc(t.en) + ' · D ' + (Number(c.delay) || 0) + 's · H ' + (Number(c.hold) || 0) + 's</div>' +
          '</div>' +
          '<span class="cue-play-dot" aria-hidden="true"></span>' +
          '<div class="cue-move">' +
            '<button type="button" data-move="up" data-i="' + i + '" aria-label="위로" title="위로">↑</button>' +
            '<button type="button" data-move="down" data-i="' + i + '" aria-label="아래로" title="아래로">↓</button>' +
          '</div>' +
        '</div>';
      }).join('');
      this._lastPlay = MCR.Play.index == null ? -2 : MCR.Play.index;
      this._lastSel = MCR.Play.selectedIndex;
    },

    renderQueue() {
      const p = MCR.Store.active();
      const cues = (p && p.cues) || [];
      const cur = MCR.Play.index == null ? -1 : MCR.Play.index;
      const strip = document.getElementById('queueStrip');
      strip.innerHTML = cues.map(function (c, i) {
        return '<div class="q-item' + (i === cur ? ' now' : '') + (i < cur ? ' done' : '') + '" data-qi="' + i + '">' +
          '<span class="q-num">' + U.pad(i + 1) + '</span>' +
          '<span class="q-key">' + esc(c.key || '·') + '</span>' +
          '<span class="q-name">' + esc(c.name || (MCR.CUE_TYPES[c.type] || {}).ko || '') + '</span>' +
        '</div>';
      }).join('<span class="q-arrow">→</span>');
    },

    renderShortcuts() {
      const p = MCR.Store.active();
      const cues = (p && p.cues) || [];
      const map = document.getElementById('shortcutMap');
      let html = '<div class="sc-global">' +
        '<span class="sc-chip"><kbd>Space</kbd>다음 연출</span>' +
        '<span class="sc-chip"><kbd>R</kbd>다시 재생</span>' +
        '<span class="sc-chip"><kbd>Esc</kbd>연출 중지</span>' +
        '<span class="sc-chip"><kbd>F</kbd>전체 화면</span>' +
        '</div><div class="sc-cues">';
      html += cues.map(function (c, i) {
        return '<button type="button" class="sc-cue-chip' + (i === MCR.Play.selectedIndex ? ' sel' : '') + '" data-sc-select="' + i + '">' +
          '<kbd>' + esc(c.key || '·') + '</kbd>' + esc(c.name || (MCR.CUE_TYPES[c.type] || {}).ko || '') + '</button>';
      }).join('');
      html += '</div>';
      map.innerHTML = html;
    },

    renderEditor() {
      const ed = document.getElementById('cueEditor');
      const p = MCR.Store.active();
      const cues = (p && p.cues) || [];
      const i = Math.min(Math.max(0, MCR.Play.selectedIndex), Math.max(0, cues.length - 1));
      const c = cues[i];
      this._editorIdx = MCR.Play.selectedIndex;
      if (!c) {
        this._editorCueId = null;
        ed.innerHTML = '<div class="pane-title">CUE EDITOR</div><div class="ed-empty">선택된 큐가 없습니다. 왼쪽에서 큐를 추가하세요.</div>';
        return;
      }
      this._editorCueId = c.id;
      const t = MCR.CUE_TYPES[c.type] || { ko: c.type, en: '' };
      const typeOpts = MCR.CUE_TYPE_ORDER.map(function (k) {
        return '<option value="' + k + '"' + (k === c.type ? ' selected' : '') + '>' + MCR.CUE_TYPES[k].ko + '</option>';
      }).join('');
      const animOpts = MCR.ANIMATIONS.map(function (a) {
        return '<option value="' + a[0] + '"' + (a[0] === (c.animation || 'fade') ? ' selected' : '') + '>' + a[1] + '</option>';
      }).join('');
      const sfxOpts = MCR.SFX_PRESETS.map(function (s) {
        return '<option value="' + s[0] + '"' + (s[0] === (c.sfx || 'none') ? ' selected' : '') + '>' + s[1] + '</option>';
      }).join('');
      const avatarPrev = c.avatar
        ? '<img src="' + esc(c.avatar) + '" alt="">'
        : '<span>' + esc(U.initials(c.sender || c.name || 'C')) + '</span>';

      ed.innerHTML =
        '<div class="ed-head"><div class="pane-title">CUE EDITOR</div><div class="ed-idx">' + U.pad(i + 1) + ' · ' + esc(t.en) + '</div></div>' +
        '<div class="ed-scroll">' +
          '<label class="ed-field"><span>큐 이름</span><input type="text" data-cf="name" value="' + esc(c.name || '') + '"></label>' +
          '<div class="ed-row">' +
            '<label class="ed-field sm"><span>단축키</span><input type="text" data-cf="key" maxlength="1" value="' + esc(c.key || '') + '"></label>' +
            '<label class="ed-field"><span>유형</span><select data-cf="type">' + typeOpts + '</select></label>' +
          '</div>' +
          '<label class="ed-field"><span>발신자</span><input type="text" data-cf="sender" value="' + esc(c.sender || '') + '"></label>' +
          '<label class="ed-field"><span>발신자 소개</span><input type="text" data-cf="senderRole" value="' + esc(c.senderRole || '') + '"></label>' +
          '<label class="ed-field"><span>제목</span><input type="text" data-cf="title" value="' + esc(c.title || '') + '"></label>' +
          '<label class="ed-field"><span>메시지 본문 <em>(메시지 큐는 줄바꿈 = 메시지 1건)</em></span><textarea data-cf="body" rows="4">' + esc(c.body || '') + '</textarea></label>' +
          '<div class="ed-field"><span>프로필 이미지</span>' +
            '<div class="ed-avatar">' +
              '<div class="ed-avatar-prev" data-avatar-prev>' + avatarPrev + '</div>' +
              '<div class="ed-avatar-btns">' +
                '<button type="button" class="mini-btn" id="edAvatarPick">이미지 선택</button>' +
                '<button type="button" class="mini-btn" id="edAvatarClear"' + (c.avatar ? '' : ' disabled') + '>삭제</button>' +
              '</div>' +
              '<input type="file" id="edAvatarInput" accept="image/*" hidden>' +
            '</div>' +
          '</div>' +
          '<div class="ed-row">' +
            '<label class="ed-field"><span>등장 애니메이션</span><select data-cf="animation">' + animOpts + '</select></label>' +
            '<label class="ed-field"><span>SFX</span><select data-cf="sfx">' + sfxOpts + '</select></label>' +
          '</div>' +
          '<div class="ed-row3">' +
            '<label class="ed-field sm"><span>지연(초)</span><input type="number" data-cf="delay" min="0" max="300" step="0.5" value="' + (Number(c.delay) || 0) + '"></label>' +
            '<label class="ed-field sm"><span>유지(초)</span><input type="number" data-cf="hold" min="0" max="600" step="0.5" value="' + (Number(c.hold) || 0) + '"></label>' +
            '<label class="ed-field sm"><span>타이핑(ms)</span><input type="number" data-cf="typingSpeed" min="5" max="300" step="5" value="' + (Number(c.typingSpeed) || 35) + '"></label>' +
          '</div>' +
          '<div class="ed-checks">' +
            '<label class="chk"><input type="checkbox" data-cf="autoClose"' + (c.autoClose ? ' checked' : '') + '><span>유지 시간 후 자동 닫기</span></label>' +
            '<label class="chk"><input type="checkbox" data-cf="chain"' + (c.chain ? ' checked' : '') + '><span>다음 큐로 자동 연결</span></label>' +
          '</div>' +
          '<div class="ed-actions">' +
            '<button type="button" class="t-btn primary" id="edRun">이 큐 실행</button>' +
            '<button type="button" class="t-btn" id="edDup">복제</button>' +
            '<button type="button" class="t-btn danger" id="edDel">삭제</button>' +
          '</div>' +
          '<div class="ed-hint">전화 큐는 유지 시간이 0보다 크면 통화가 자동 종료된 뒤 다음 큐로 연결됩니다. 키보드 단축키는 입력창 밖에서만 동작합니다.</div>' +
        '</div>';
    },

    onEditorChange(e) {
      const t = e.target;
      const field = t.dataset && t.dataset.cf;
      if (!field) return;
      const p = MCR.Store.active();
      const cues = (p && p.cues) || [];
      const c = cues[MCR.Play.selectedIndex];
      if (!c) return;
      let value;
      if (t.type === 'checkbox') value = t.checked;
      else if (t.type === 'number') value = Math.max(0, Number(t.value) || 0);
      else if (field === 'key') value = String(t.value || '').trim().slice(0, 1).toUpperCase();
      else value = t.value;
      c[field] = value;
      MCR.Store.saveProject(p);
      if (field === 'key') t.value = value;
      // refresh lists without touching the editor (keeps focus)
      const selItem = U.$('.cue-item.sel .cue-meta');
      const typeChanged = field === 'type';
      if (typeChanged) {
        this.renderCueList();
        this.renderQueue();
        this.renderShortcuts();
        const idx = U.$('.ed-idx');
        if (idx) idx.textContent = U.pad(MCR.Play.selectedIndex + 1) + ' · ' + (MCR.CUE_TYPES[c.type] || {}).en;
      } else {
        const item = U.$('.cue-item[data-i="' + MCR.Play.selectedIndex + '"]');
        if (item) {
          const tt = MCR.CUE_TYPES[c.type] || { ko: c.type, en: '' };
          item.querySelector('.cue-name').textContent = c.name || tt.ko;
          item.querySelector('.cue-key').textContent = c.key || '·';
          item.querySelector('.cue-meta').textContent = tt.en + ' · D ' + (Number(c.delay) || 0) + 's · H ' + (Number(c.hold) || 0) + 's';
        }
        this.renderQueue();
        this.renderShortcuts();
      }
      if (field === 'avatar' || field === 'animation' || field === 'delay' || field === 'hold') {
        // preview updates when relevant
        if (MCR.Play.status === 'idle') MCR.Play.emit(false);
      }
    },

    onEditorClick(e) {
      const p = MCR.Store.active();
      const cues = (p && p.cues) || [];
      const i = MCR.Play.selectedIndex;
      const c = cues[i];
      if (!c) return;
      if (e.target.closest('#edRun')) { MCR.Play.fireByIndex(i); return; }
      if (e.target.closest('#edDup')) {
        const copy = JSON.parse(JSON.stringify(c));
        copy.id = U.uid('cue');
        copy.name = (c.name || 'CUE') + ' COPY';
        copy.key = '';
        cues.splice(i + 1, 0, copy);
        MCR.Store.saveProject(p);
        MCR.Play.select(i + 1);
        this.renderAll();
        U.toast('큐를 복제했습니다.');
        return;
      }
      if (e.target.closest('#edDel')) {
        U.confirm({ title: '큐 삭제', message: '‘' + (c.name || '큐') + '’ 큐를 삭제할까요?', ok: '삭제', danger: true }).then((ok) => {
          if (!ok) return;
          const pp = MCR.Store.active();
          if (!pp) return;
          pp.cues.splice(MCR.Play.selectedIndex, 1);
          if (MCR.Play.status !== 'idle') MCR.Play.stop();
          MCR.Play.selectedIndex = Math.max(0, Math.min(MCR.Play.selectedIndex, pp.cues.length - 1));
          MCR.Store.saveProject(pp);
          this.renderAll();
        });
        return;
      }
      if (e.target.closest('#edAvatarPick')) {
        const inp = document.getElementById('edAvatarInput');
        if (inp) inp.click();
        return;
      }
      if (e.target.closest('#edAvatarClear')) {
        c.avatar = null;
        MCR.Store.saveProject(p);
        this.renderEditor();
        return;
      }
      if (e.target.id === 'edAvatarInput') return;
    },

    handleAvatarFile(file) {
      const p = MCR.Store.active();
      const c = p && p.cues[MCR.Play.selectedIndex];
      if (!c) return;
      U.readImageFile(file, 256).then((data) => {
        if (!data) return;
        c.avatar = data;
        MCR.Store.saveProject(p);
        this.renderEditor();
        this.renderQueue();
        U.toast('프로필 이미지를 적용했습니다.');
      });
    },

    renderAll() {
      this.renderSettings();
      this.renderCueList();
      this.renderQueue();
      this.renderShortcuts();
      this.renderEditor();
      this.onState(MCR.Play.snapshot());
    },

    show() {
      this.renderAll();
    },

    onState(snap) {
      const p = MCR.Store.active();
      const cues = (p && p.cues) || [];
      const cue = snap.status !== 'idle' && snap.index != null ? cues[snap.index] : null;

      // status header
      const head = document.getElementById('stageLayout');
      if (head) head.setAttribute('data-status', snap.status);
      const st = document.getElementById('stageStatus');
      const sub = document.getElementById('stageStatusSub');
      const labelMap = {
        idle: 'STANDBY', pending: 'STANDBY', active: 'ON AIR', 'call-incoming': 'INCOMING CALL',
        'call-active': 'ON AIR · CALL', 'call-ended': 'CALL ENDED', declined: 'DECLINED'
      };
      st.textContent = labelMap[snap.status] || 'STANDBY';
      let subText = 'READY';
      if (snap.status === 'pending') subText = (cue ? cue.name : '') + ' — ' + (snap.pendingLeftMs / 1000).toFixed(1) + 's 후 실행';
      else if (snap.status === 'active') subText = cue ? cue.name : '';
      else if (snap.status === 'call-incoming') subText = (cue ? (cue.sender || cue.name) : '') + ' · 전화 수신 중';
      else if (snap.status === 'call-active') subText = '통화 중 · ' + U.fmtMMSS(snap.callSec);
      else if (snap.status === 'call-ended') subText = '통화 종료 — 다음 큐로 연결';
      else if (snap.status === 'declined') subText = '통화 거절됨';
      sub.textContent = subText;

      // big timer
      const tl = document.getElementById('timerLabel');
      const td = document.getElementById('timerDigits');
      const tsub = document.getElementById('timerSub');
      let tlText = 'STANDBY', tdText = '00:00', tsText = '실행 대기';
      if (snap.status === 'pending') { tlText = 'STANDBY · 실행까지'; tdText = U.fmtMMSS(snap.pendingLeftMs / 1000); tsText = '지연 카운트다운'; }
      else if (snap.status === 'active' && snap.holdLeftMs > 0) { tlText = 'ON AIR · 유지 시간'; tdText = U.fmtMMSS(snap.holdLeftMs / 1000); tsText = '자동 닫기까지'; }
      else if (snap.status === 'active') { tlText = 'ON AIR · 수동 종료'; tdText = '00:00'; tsText = 'STOP / 다음 큐 대기'; }
      else if (snap.status === 'call-incoming') { tlText = 'INCOMING CALL'; tdText = '00:00'; tsText = 'SCREEN에서 전화 받기 대기'; }
      else if (snap.status === 'call-active') { tlText = 'LIVE CALL'; tdText = U.fmtMMSS(snap.callSec); tsText = '통화 타이머'; }
      else if (snap.status === 'call-ended') { tlText = 'CALL ENDED'; tdText = '00:00'; tsText = '체인 연결 중'; }
      else if (snap.status === 'declined') { tlText = 'DECLINED'; tdText = '00:00'; tsText = '통화 거절'; }
      tl.textContent = tlText; td.textContent = tdText; tsub.textContent = tsText;

      // buttons
      document.getElementById('btnStop').disabled = snap.status === 'idle';
      document.getElementById('btnCancel').disabled = !(snap.status === 'pending' || snap.status === 'call-incoming' || snap.status === 'declined' || snap.status === 'call-ended');
      document.getElementById('btnRun').disabled = !cues.length;
      document.getElementById('btnReplay').disabled = !cues.length;
      document.getElementById('btnNext').disabled = !cues.length;

      // highlight classes only (avoid killing clicks / focus)
      const list = document.getElementById('cueList');
      const playIdx = snap.status === 'idle' ? -1 : snap.index;
      if (playIdx !== this._lastPlay || snap.selectedIndex !== this._lastSel) {
        U.$$('.cue-item', list).forEach(function (el) {
          const i = Number(el.dataset.i);
          el.classList.toggle('sel', i === snap.selectedIndex);
          el.classList.toggle('playing', i === playIdx);
        });
        U.$$('#shortcutMap .sc-cue-chip').forEach(function (el) {
          el.classList.toggle('sel', Number(el.dataset.scSelect) === snap.selectedIndex);
        });
        U.$$('#queueStrip .q-item').forEach(function (el) {
          const i = Number(el.dataset.qi);
          el.classList.toggle('now', i === playIdx);
          el.classList.toggle('done', playIdx >= 0 && i < playIdx);
        });
        this._lastPlay = playIdx;
        this._lastSel = snap.selectedIndex;
      }

      // editor follows selection changes
      const curCue = cues[snap.selectedIndex];
      if (snap.selectedIndex !== this._editorIdx || (curCue && curCue.id !== this._editorCueId && snap.selectedIndex !== this._editorIdx)) {
        this.renderEditor();
      }

      // live miniature preview
      if (this.preview) this.preview.render(MCR.Play.buildDescriptor());
    }
  };

  MCR.Stage = Stage;
})();
