/* MOLP CLIENT ROOM — bootstrap, mode switching, top bar, shortcuts, screen host */
(function () {
  'use strict';
  const MCR = window.MCR;
  const U = MCR.U;
  const Store = MCR.Store;
  const Play = MCR.Play;
  const Bus = MCR.Bus;

  const App = {
    isPopup: false,
    screenView: null,
    popupLastDesc: null,
    popupWin: null,
    _inited: false,

    init() {
      if (this._inited) return;
      this._inited = true;
      const params = new URLSearchParams(location.search);
      if (params.get('mode') === 'screen') {
        this.bootPopupScreen(params);
        return;
      }

      Bus.init();
      Store.load();
      MCR.Stage.init();
      MCR.Work.init();

      this.bindTopbar();
      this.bindBus();
      this.bindShortcuts();
      this.bindGestures();
      this.bindRestoreInput();
      this.bindBeforeUnload();

      Store.on((type) => this.onStoreEvent(type));

      // same-window SCREEN layer follows the local controller
      Play.subscribe(() => {
        if (this.isPopup) return;
        if (document.body.dataset.mode === 'screen' && this.screenView) {
          this.screenView.render(Play.buildDescriptor());
        }
      });

      MCR.Work.renderAll();
      // filming state is transient: never reopen straight into SCREEN after a reload
      const savedMode = Store.meta.activeMode;
      const mode = savedMode === 'stage' ? 'stage' : 'work';
      document.body.dataset.mode = mode === 'screen' ? 'screen' : mode;
      document.getElementById('workLayout').hidden = mode !== 'work';
      document.getElementById('stageLayout').hidden = mode !== 'stage';
      if (mode === 'screen') {
        this.enterScreen();
      } else {
        this.updateModeNav();
        if (mode === 'stage') MCR.Stage.show();
      }
      this.renderTopProject();
      this.renderAutosave('saved');
    },

    /* ---------------- top bar ---------------- */
    bindTopbar() {
      const nav = document.getElementById('modeNav');
      nav.addEventListener('click', (e) => {
        const b = e.target.closest('[data-mode]');
        if (!b) return;
        const mode = b.dataset.mode;
        if (mode === 'popup') { this.openPopupScreen(); return; }
        this.setMode(mode);
      });
      document.getElementById('btnBackup').addEventListener('click', () => {
        const payload = Store.exportAll();
        const d = new Date();
        const stamp = d.getFullYear() + U.pad(d.getMonth() + 1) + U.pad(d.getDate()) + '-' + U.pad(d.getHours()) + U.pad(d.getMinutes());
        U.download('molp-client-room-backup-' + stamp + '.json', JSON.stringify(payload, null, 2));
        U.toast('전체 작업공간을 JSON으로 백업했습니다.');
      });
      document.getElementById('btnRestore').addEventListener('click', () => {
        const inp = document.getElementById('restoreInput');
        inp.value = '';
        inp.click();
      });
    },

    bindRestoreInput() {
      const inp = document.getElementById('restoreInput');
      inp.addEventListener('change', () => {
        const f = inp.files && inp.files[0];
        if (!f) return;
        const fr = new FileReader();
        fr.onload = () => {
          let payload;
          try { payload = JSON.parse(fr.result); }
          catch (err) { U.toast('JSON 파일을 읽을 수 없습니다.'); return; }
          let msg = '';
          if (payload && payload.app === 'molp-client-room') {
            if (payload.kind === 'workspace' || payload.data) msg = '전체 작업공간을 백업 파일의 내용으로 교체합니다. 현재 프로젝트와 문서가 모두 덮어씌워집니다.';
            else if (payload.kind === 'project') msg = '백업 파일의 프로젝트를 새 프로젝트로 추가합니다.';
            else msg = '백업 파일을 복원할까요?';
          } else {
            U.toast('MOLP CLIENT ROOM 백업 파일이 아닙니다.');
            return;
          }
          U.confirm({ title: '백업 복원', message: msg, ok: '복원', danger: true }).then((ok) => {
            if (!ok) return;
            try {
              const res = Store.importPayload(payload);
              Play.onProjectChange();
              MCR.Work.resetSectionState();
              MCR.Work.renderAll();
              this.renderTopProject();
              if (document.body.dataset.mode === 'stage') MCR.Stage.show();
              if (res.mode === 'workspace') U.toast('작업공간을 복원했습니다 — 프로젝트 ' + res.count + '개');
              else U.toast('프로젝트를 복원했습니다.');
            } catch (err) {
              U.toast(err.message || '복원 중 오류가 발생했습니다.');
            }
          });
        };
        fr.readAsText(f);
      });
    },

    renderTopProject() {
      const p = Store.active();
      const el = document.getElementById('tbProj');
      const fict = document.getElementById('tbFict');
      if (el) el.textContent = p ? (p.no + ' — ' + p.name) : 'NO PROJECT';
      if (fict) fict.hidden = !(p && p.fictional !== false);
    },

    renderAutosave(state) {
      const el = document.getElementById('autosaveStatus');
      if (!el) return;
      if (state === 'saving') { el.textContent = '저장 중…'; el.dataset.state = 'saving'; }
      else if (state === 'error') { el.textContent = '저장 실패'; el.dataset.state = 'error'; }
      else { el.textContent = '자동저장됨 ' + U.nowClock(); el.dataset.state = 'saved'; }
    },

    onStoreEvent(type) {
      if (type === 'saving') this.renderAutosave('saving');
      else if (type === 'saved') this.renderAutosave('saved');
      else if (type === 'error') this.renderAutosave('error');
      if (type === 'saving' || type === 'saved' || type === 'change' || type === 'active') this.renderTopProject();
    },

    onProjectSwitched() {
      this.renderTopProject();
      if (document.body.dataset.mode === 'stage') MCR.Stage.show();
    },

    /* ---------------- modes ---------------- */
    updateModeNav() {
      const mode = document.body.dataset.mode;
      U.$$('#modeNav [data-mode]').forEach(function (b) {
        if (b.dataset.mode === 'popup') { b.classList.remove('on'); return; }
        b.classList.toggle('on', b.dataset.mode === mode);
      });
    },

    setMode(mode) {
      if (this.isPopup) return;
      if (mode === 'screen') { this.enterScreen(); return; }
      const prev = document.body.dataset.mode;
      if (prev === 'screen') {
        Play.stop();
        document.getElementById('screenLayer').hidden = true;
      }
      document.body.dataset.mode = mode;
      document.getElementById('workLayout').hidden = mode !== 'work';
      document.getElementById('stageLayout').hidden = mode !== 'stage';
      Store.setMeta({ activeMode: mode });
      this.updateModeNav();
      if (mode === 'stage') MCR.Stage.show();
      if (mode === 'work') MCR.Work.renderRight();
    },

    enterScreen() {
      const layer = document.getElementById('screenLayer');
      document.body.dataset.mode = 'screen';
      if (document.getElementById('workLayout')) document.getElementById('workLayout').hidden = true;
      if (document.getElementById('stageLayout')) document.getElementById('stageLayout').hidden = true;
      layer.hidden = false;
      if (!this.screenView) {
        this.screenView = MCR.createScreenView(layer, {
          interactive: true,
          onAction: (a) => this.screenAction(a),
          onExit: () => this.exitSameWindowScreen()
        });
      }
      this.screenView.reset();
      this.screenView.render(Play.buildDescriptor());
      Store.setMeta({ activeMode: 'screen' });
      Store.saveMetaSoon();
      this.updateModeNav();
    },

    exitSameWindowScreen() {
      Play.stop();
      document.getElementById('screenLayer').hidden = true;
      if (this.screenView) this.screenView.reset();
      document.body.dataset.mode = 'stage';
      document.getElementById('workLayout').hidden = true;
      document.getElementById('stageLayout').hidden = false;
      Store.setMeta({ activeMode: 'stage' });
      this.updateModeNav();
      MCR.Stage.show();
    },

    screenAction(action) {
      // map screen button actions -> controller commands
      const map = { accept: 'accept-call', decline: 'decline-call', end: 'end-call' };
      const cmd = map[action] || action;
      if (this.isPopup) {
        Bus.post({ type: 'command', action: cmd });
      } else {
        Play.command(cmd);
      }
    },

    openPopupScreen() {
      const p = Store.active();
      const ratio = (p && p.stage && p.stage.ratio) || '16:9';
      const u = new URL(location.href);
      u.search = '';
      u.hash = '';
      u.searchParams.set('mode', 'screen');
      if (p) u.searchParams.set('project', p.id);
      u.searchParams.set('ratio', ratio);
      let win = null;
      try { win = window.open(u.href, 'molp-screen', 'width=1280,height=720,menubar=no,toolbar=no,location=no,status=no'); }
      catch (e) { win = null; }
      if (!win) {
        U.toast('팝업이 차단되었습니다. 주소창의 팝업 허용 후 다시 누르거나, SCREEN 버튼으로 같은 창에서 실행하세요.');
        return;
      }
      this.popupWin = win;
      setTimeout(() => Play.broadcastNow(), 300);
      setTimeout(() => Play.broadcastNow(), 900);
    },

    /* ---------------- popup screen window (?mode=screen) ---------------- */
    bootPopupScreen(params) {
      this.isPopup = true;
      Bus.init();
      try { Store.load(); } catch (e) { /* ignore */ }
      document.body.classList.add('screen-only');
      document.body.dataset.mode = 'screen';
      const layer = document.getElementById('screenLayer');
      layer.hidden = false;
      const ratioParam = params.get('ratio') === '9:16' ? '9:16' : '16:9';
      this.screenView = MCR.createScreenView(layer, {
        interactive: true,
        onAction: (a) => this.screenAction(a),
        onExit: () => this.exitPopup()
      });
      const projParam = params.get('project');
      const p = projParam ? Store.getProject(projParam) : Store.active();
      this.popupLastDesc = {
        status: 'idle', index: null, cue: null, text: '', messages: [], msgTyping: false, callSec: 0,
        ratio: ratioParam, watermark: true,
        project: p ? { id: p.id, no: p.no, name: p.name, tagline: p.tagline || '', color: p.brandColor || '#A52E32', ceo: p.ceo || '' } : null,
        ts: Date.now()
      };
      this.screenView.render(this.popupLastDesc);

      Bus.on((msg) => {
        if (msg.type === 'screen-descriptor' && msg.desc) {
          const d = msg.desc;
          // never let a late message on the slower channel overwrite a newer state
          if (d.seq != null && this._lastDescSeq != null && d.seq < this._lastDescSeq) return;
          if (d.seq != null) this._lastDescSeq = d.seq;
          this.popupLastDesc = d;
          this.screenView.render(d);
        }
      });
      Bus.post({ type: 'hello', ratio: ratioParam });
      setTimeout(() => Bus.post({ type: 'hello', ratio: ratioParam }), 500);

      document.addEventListener('keydown', (e) => this.onKeyDown(e));
    },

    exitPopup() {
      const st = this.popupLastDesc ? this.popupLastDesc.status : 'idle';
      if (st !== 'idle') {
        Bus.post({ type: 'command', action: 'stop' });
      } else {
        try { window.close(); } catch (e) { /* ignore */ }
      }
    },

    bindBus() {
      Bus.on((msg) => {
        if (msg.type === 'hello') {
          Play.broadcastNow();
        } else if (msg.type === 'command') {
          Play.command(msg.action, { key: msg.key, index: msg.index });
        }
      });
    },

    /* ---------------- keyboard shortcuts ---------------- */
    bindShortcuts() {
      document.addEventListener('keydown', (e) => this.onKeyDown(e));
    },

    onKeyDown(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const modalRoot = document.getElementById('modalRoot');
      if (modalRoot && !modalRoot.hidden) return;

      const k = e.key;
      const lower = k.length === 1 ? k.toLowerCase() : k;

      if (this.isPopup) {
        const st = this.popupLastDesc ? this.popupLastDesc.status : 'idle';
        if (U.isTyping()) return;
        if (lower === 'f') { e.preventDefault(); MCR.toggleFullscreen(); return; }
        if (k === 'Escape') {
          e.preventDefault();
          if (st !== 'idle') Bus.post({ type: 'command', action: 'stop' });
          else { try { window.close(); } catch (err) { /* ignore */ } }
          return;
        }
        if (/^[1-9]$/.test(k)) { e.preventDefault(); Bus.post({ type: 'command', action: 'fire', key: k }); return; }
        if (k === ' ' || k === 'Spacebar' || e.code === 'Space') { e.preventDefault(); Bus.post({ type: 'command', action: 'next' }); return; }
        if (lower === 'r') { e.preventDefault(); Bus.post({ type: 'command', action: 'replay' }); return; }
        return;
      }

      const mode = document.body.dataset.mode;
      if (mode !== 'stage' && mode !== 'screen') return;
      if (U.isTyping()) return; // strict suppression inside inputs / textareas / selects / contenteditable

      if (k === 'Escape') {
        e.preventDefault();
        if (mode === 'screen') {
          if (Play.status !== 'idle') Play.stop();
          else this.exitSameWindowScreen();
        } else {
          if (Play.status !== 'idle') Play.stop();
        }
        return;
      }
      if (lower === 'f') { e.preventDefault(); MCR.toggleFullscreen(); return; }
      if (/^[1-9]$/.test(k)) { e.preventDefault(); Play.fireByKey(k); return; }
      if (k === ' ' || k === 'Spacebar' || e.code === 'Space') { e.preventDefault(); Play.next(); return; }
      if (lower === 'r') { e.preventDefault(); Play.replay(); return; }
    },

    /* ---------------- gestures (unlock audio) ---------------- */
    bindGestures() {
      const unlock = () => { try { MCR.SFX.unlock(); } catch (e) { /* ignore */ } };
      document.addEventListener('pointerdown', unlock, true);
      document.addEventListener('keydown', unlock, true);
    },

    bindBeforeUnload() {
      window.addEventListener('beforeunload', () => { try { Store.flush(); } catch (e) { /* ignore */ } });
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') { try { Store.flush(); } catch (e) { /* ignore */ } }
      });
    }
  };

  MCR.App = App;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => App.init());
  else App.init();
})();
