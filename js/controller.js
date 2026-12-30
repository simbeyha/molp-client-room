/* MOLP CLIENT ROOM — playback controller / cue state machine (STAGE + SCREEN) */
(function () {
  'use strict';
  const MCR = window.MCR;
  const U = MCR.U;

  const Play = {
    status: 'idle', // idle | pending | active | call-incoming | call-active | call-ended | declined
    index: null,
    selectedIndex: 0,
    cue: null,
    pendingLeftMs: 0,
    holdLeftMs: 0,
    callSec: 0,
    revealText: '',
    messagesShown: [],
    msgTyping: false,
    firedCount: 0,
    activeCount: 0,
    seq: 0,
    timers: [],
    ticker: null,
    subs: new Set(),
    _pendingUntil: 0,
    _holdUntil: 0,
    _callStart: 0,
    _callAutoEndAt: 0,
    _twFull: null,
    _twStart: 0,
    _twCharMs: 35,
    _twDone: false,
    _lastCallSec: -1,

    project() { return MCR.Store.active(); },
    cues() {
      const p = this.project();
      return (p && p.cues) || [];
    },
    stageCfg() {
      const p = this.project();
      return (p && p.stage) || { ratio: '16:9', watermark: true, muted: false };
    },

    subscribe(fn) { this.subs.add(fn); return () => this.subs.delete(fn); },

    clearTimers() {
      this.timers.forEach(function (t) { clearTimeout(t); });
      this.timers = [];
      if (this.ticker) { clearInterval(this.ticker); this.ticker = null; }
    },

    startTicker() {
      if (this.ticker) return;
      const self = this;
      this.ticker = setInterval(function () { self._tick(); }, 60);
    },

    snapshot() {
      return {
        seq: this.seq, status: this.status, index: this.index, selectedIndex: this.selectedIndex,
        cueId: this.cue ? this.cue.id : null, pendingLeftMs: this.pendingLeftMs, holdLeftMs: this.holdLeftMs,
        callSec: this.callSec, revealLen: this.revealText.length, messagesShown: this.messagesShown.length,
        msgTyping: this.msgTyping, firedCount: this.firedCount, activeCount: this.activeCount
      };
    },

    buildDescriptor() {
      const p = this.project();
      const cfg = this.stageCfg();
      const cue = this.cue;
      return {
        status: this.status,
        index: this.index,
        seq: this.seq,
        cue: cue ? {
          id: cue.id, type: cue.type, key: cue.key || '', name: cue.name || '', sender: cue.sender || '',
          senderRole: cue.senderRole || '', title: cue.title || '', body: cue.body || '', avatar: cue.avatar || null,
          animation: cue.animation || 'fade', delay: Number(cue.delay) || 0, hold: Number(cue.hold) || 0,
          typingSpeed: Number(cue.typingSpeed) || 35, sfx: cue.sfx || 'none',
          autoClose: !!cue.autoClose, chain: !!cue.chain
        } : null,
        text: this.revealText,
        messages: this.messagesShown.slice(),
        msgTyping: this.msgTyping,
        callSec: this.callSec,
        ratio: cfg.ratio || '16:9',
        watermark: cfg.watermark !== false,
        project: p ? { id: p.id, no: p.no, name: p.name, tagline: p.tagline || '', color: p.brandColor || '#A52E32', ceo: p.ceo || '' } : null,
        ts: Date.now()
      };
    },

    emit(broadcast) {
      this.seq++;
      const snap = this.snapshot();
      this.subs.forEach(function (fn) { try { fn(snap); } catch (e) { /* ignore */ } });
      if (broadcast !== false) this.broadcastNow();
    },

    broadcastNow() {
      if (MCR.Bus) MCR.Bus.post({ type: 'screen-descriptor', desc: this.buildDescriptor() });
    },

    /* ---------------- firing ---------------- */
    fireByIndex(index) {
      const list = this.cues();
      if (!list.length || index == null || index < 0 || index >= list.length) {
        U.toast('실행할 큐가 없습니다.');
        return false;
      }
      this.clearTimers();
      const cue = list[index];
      this.index = index;
      this.selectedIndex = index;
      this.cue = cue;
      this.firedCount++;
      this.revealText = '';
      this.messagesShown = [];
      this.msgTyping = false;
      this.holdLeftMs = 0;
      this.callSec = 0;
      this._lastCallSec = -1;
      this._twFull = null;
      this._twDone = false;
      this._holdUntil = 0;
      this._callAutoEndAt = 0;
      const delayMs = Math.max(0, (Number(cue.delay) || 0) * 1000);
      if (delayMs > 0) {
        this.status = 'pending';
        this.pendingLeftMs = delayMs;
        this._pendingUntil = performance.now() + delayMs;
        this.startTicker();
        this.emit(true);
        const self = this;
        this.timers.push(setTimeout(function () {
          if (self.status === 'pending' && self.index === index) self.beginCue();
        }, delayMs));
      } else {
        this.pendingLeftMs = 0;
        this.beginCue();
      }
      return true;
    },

    fireByKey(key) {
      const k = String(key).toLowerCase();
      const list = this.cues();
      const i = list.findIndex(function (c) { return String(c.key || '').toLowerCase() === k; });
      if (i < 0) { U.toast('단축키 ' + String(key).toUpperCase() + ' 에 연결된 큐가 없습니다.'); return false; }
      return this.fireByIndex(i);
    },

    beginCue() {
      const cue = this.cue;
      if (!cue) return;
      const cfg = this.stageCfg();
      this.pendingLeftMs = 0;
      MCR.SFX.play(cue.sfx, cfg.muted);

      if (cue.type === 'call') {
        this.status = 'call-incoming';
        this.callSec = 0;
        this.emit(true);
        return;
      }
      this.status = 'active';
      this.activeCount++;

      if (cue.type === 'blackout') {
        this.revealText = '';
        this.startHold();
        this.emit(true);
        return;
      }
      if (cue.type === 'message') {
        const lines = U.lines(cue.body);
        this._msgLines = lines;
        this.messagesShown = [];
        if (!lines.length) {
          this.msgTyping = false;
          this.startHold();
          this.emit(true);
          return;
        }
        this._msgStartTyping(0);
        return;
      }
      const full = String(cue.body || '');
      if (cue.animation === 'typewriter' && full.length > 0) {
        this.revealText = '';
        this._twFull = full;
        this._twStart = performance.now();
        this._twCharMs = Math.max(8, Number(cue.typingSpeed) || 35);
        this._twDone = false;
        this.startTicker();
        this.emit(true);
      } else {
        this.revealText = full;
        this.startHold();
        this.emit(true);
      }
    },

    _msgStartTyping(i) {
      const self = this;
      const line = this._msgLines[i];
      const cue = this.cue;
      const ms = Math.min(4000, Math.max(450, String(line).length * Math.max(10, Number(cue.typingSpeed) || 35)));
      this.msgTyping = true;
      this.emit(true);
      this.timers.push(setTimeout(function () {
        if (self.status !== 'active' || !self.cue) return;
        self.messagesShown.push(line);
        self.msgTyping = false;
        if (i + 1 < self._msgLines.length) {
          self.emit(true);
          self.timers.push(setTimeout(function () {
            if (self.status === 'active' && self.cue) self._msgStartTyping(i + 1);
          }, 420));
        } else {
          self.startHold();
          self.emit(true);
        }
      }, ms));
    },

    startHold() {
      const cue = this.cue;
      if (!cue) return;
      const holdMs = Math.max(0, Number(cue.hold) || 0) * 1000;
      if (cue.autoClose && holdMs > 0) {
        this._holdUntil = performance.now() + holdMs;
        this.holdLeftMs = holdMs;
        this.startTicker();
      } else {
        this._holdUntil = 0;
        this.holdLeftMs = 0;
      }
    },

    _tick() {
      const now = performance.now();
      if (this.status === 'pending') {
        this.pendingLeftMs = Math.max(0, this._pendingUntil - now);
        this.emit(false);
        return;
      }
      if (this.status === 'active') {
        if (this._twFull != null && !this._twDone) {
          const n = Math.min(this._twFull.length, Math.floor((now - this._twStart) / this._twCharMs));
          const txt = this._twFull.slice(0, n);
          if (txt !== this.revealText) {
            this.revealText = txt;
            this.emit(true);
          }
          if (n >= this._twFull.length) {
            this._twDone = true;
            this.startHold();
          }
          return;
        }
        if (this._holdUntil) {
          if (now >= this._holdUntil) {
            this._holdUntil = 0;
            this.holdLeftMs = 0;
            this._finishHold();
            return;
          }
          this.holdLeftMs = Math.max(0, this._holdUntil - now);
          this.emit(false);
        }
        return;
      }
      if (this.status === 'call-active') {
        const sec = Math.floor((now - this._callStart) / 1000);
        if (this._callAutoEndAt && now >= this._callAutoEndAt) {
          this._callAutoEndAt = 0;
          this.endCall();
          return;
        }
        if (sec !== this._lastCallSec) {
          this._lastCallSec = sec;
          this.callSec = sec;
          this.emit(true);
        }
      }
    },

    _finishHold() {
      const cue = this.cue;
      if (cue && cue.chain) this.next();
      else this.stop();
    },

    /* ---------------- transport ---------------- */
    next() {
      const list = this.cues();
      let target;
      if (this.index != null) target = this.index + 1;
      else target = this.selectedIndex || 0;
      if (target >= list.length) { this.stop(); return; }
      this.fireByIndex(target);
    },

    replay() {
      const i = this.index != null ? this.index : (this.selectedIndex || 0);
      this.fireByIndex(i);
    },

    stop() {
      this.clearTimers();
      this.status = 'idle';
      this.index = null;
      this.cue = null;
      this.pendingLeftMs = 0;
      this.holdLeftMs = 0;
      this.callSec = 0;
      this.revealText = '';
      this.messagesShown = [];
      this.msgTyping = false;
      this._holdUntil = 0;
      this._callAutoEndAt = 0;
      this._twFull = null;
      this._twDone = false;
      MCR.SFX.stop();
      this.emit(true);
    },

    cancel() {
      // cancels a pending delay / ringing call / declined state, or stops an active cue
      this.stop();
    },

    reset() {
      this.stop();
      this.selectedIndex = 0;
      this.emit(true);
    },

    acceptCall() {
      if (this.status !== 'call-incoming') return;
      MCR.SFX.stop();
      this.status = 'call-active';
      this._callStart = performance.now();
      this.callSec = 0;
      this._lastCallSec = 0;
      const holdMs = Math.max(0, Number(this.cue && this.cue.hold) || 0) * 1000;
      this._callAutoEndAt = holdMs > 0 ? performance.now() + holdMs : 0;
      this.startTicker();
      this.emit(true);
    },

    declineCall() {
      if (this.status !== 'call-incoming') return;
      const self = this;
      MCR.SFX.stop();
      this.status = 'declined';
      this.emit(true);
      this.timers.push(setTimeout(function () {
        if (self.status === 'declined') self.stop();
      }, 1400));
    },

    endCall() {
      if (this.status !== 'call-active') return;
      const self = this;
      const cue = this.cue;
      this.clearTimers();
      this.status = 'call-ended';
      this.emit(true);
      this.timers.push(setTimeout(function () {
        if (self.status !== 'call-ended') return;
        if (cue && cue.chain) self.next();
        else self.stop();
      }, 1100));
    },

    select(index) {
      const list = this.cues();
      if (index < 0 || index >= list.length) return;
      this.selectedIndex = index;
      this.emit(false);
    },

    onProjectChange() {
      if (this.status !== 'idle') this.stop();
      this.selectedIndex = 0;
      this.index = null;
      this.cue = null;
      this.emit(true);
    },

    refreshDescriptor() {
      this.emit(true);
    },

    command(action, payload) {
      payload = payload || {};
      switch (action) {
        case 'fire':
          if (payload.key != null) this.fireByKey(payload.key);
          else this.fireByIndex(Number(payload.index) || 0);
          break;
        case 'select': this.select(Number(payload.index) || 0); break;
        case 'next': this.next(); break;
        case 'replay': this.replay(); break;
        case 'stop': this.stop(); break;
        case 'cancel': this.cancel(); break;
        case 'reset': this.reset(); break;
        case 'accept-call': this.acceptCall(); break;
        case 'decline-call': this.declineCall(); break;
        case 'end-call': this.endCall(); break;
        case 'settings': this.refreshDescriptor(); break;
      }
    }
  };

  MCR.Play = Play;
})();
