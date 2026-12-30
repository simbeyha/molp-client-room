/* MOLP CLIENT ROOM — Web Audio API synthesized SFX (no audio files) */
(function () {
  'use strict';
  const MCR = window.MCR;

  const SFX = {
    ctx: null,
    bus: null,
    lastPreset: null,

    unlock() {
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return false;
          this.ctx = new AC();
          this.bus = this.ctx.createGain();
          this.bus.gain.value = 0.5;
          this.bus.connect(this.ctx.destination);
        }
        if (this.ctx.state === 'suspended') {
          const p = this.ctx.resume();
          if (p && p.catch) p.catch(function () {});
        }
        return true;
      } catch (e) { return false; }
    },

    tone(freq, startOffset, dur, opts) {
      if (!this.ctx || !this.bus) return;
      try {
        const o = opts || {};
        const t0 = this.ctx.currentTime + (startOffset || 0);
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = o.type || 'sine';
        osc.frequency.setValueAtTime(freq, t0);
        if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t0 + dur);
        const peak = (o.gain == null ? 0.25 : o.gain);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(peak, t0 + Math.min(0.02, dur * 0.2));
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(g); g.connect(this.bus);
        osc.start(t0);
        osc.stop(t0 + dur + 0.03);
      } catch (e) { /* silent */ }
    },

    play(preset, muted) {
      if (muted || !preset || preset === 'none') return;
      if (!this.ctx) this.unlock();
      if (!this.ctx || !this.bus) return;
      if (this.ctx.state === 'suspended') {
        const p = this.ctx.resume();
        if (p && p.catch) p.catch(function () {});
      }
      try {
        this.lastPreset = preset;
        if (preset === 'chime') {
          this.tone(659.25, 0, 0.55, { type: 'sine', gain: 0.22 });
          this.tone(987.77, 0.16, 0.75, { type: 'sine', gain: 0.2 });
        } else if (preset === 'ringtone') {
          for (let r = 0; r < 3; r++) {
            const o = r * 0.72;
            this.tone(880, o, 0.28, { type: 'triangle', gain: 0.2 });
            this.tone(660, o + 0.3, 0.28, { type: 'triangle', gain: 0.2 });
          }
        } else if (preset === 'notify') {
          this.tone(1046.5, 0, 0.18, { type: 'triangle', gain: 0.22 });
          this.tone(1318.5, 0.13, 0.3, { type: 'triangle', gain: 0.2 });
        } else if (preset === 'message') {
          this.tone(740, 0, 0.12, { type: 'sine', gain: 0.22 });
          this.tone(988, 0.11, 0.2, { type: 'sine', gain: 0.2 });
        } else if (preset === 'stamp') {
          this.tone(140, 0, 0.16, { type: 'sine', gain: 0.5, to: 60 });
          this.tone(1800, 0, 0.03, { type: 'square', gain: 0.08 });
        } else if (preset === 'success') {
          this.tone(523.25, 0, 0.22, { type: 'sine', gain: 0.2 });
          this.tone(659.25, 0.13, 0.22, { type: 'sine', gain: 0.2 });
          this.tone(783.99, 0.26, 0.5, { type: 'sine', gain: 0.22 });
        } else if (preset === 'click') {
          this.tone(1200, 0, 0.05, { type: 'square', gain: 0.08 });
        }
      } catch (e) { /* fail silently */ }
    },

    stop() {
      // short scheduled tones are finite; nothing long-running to cut here
      this.lastPreset = null;
    }
  };

  MCR.SFX = SFX;
})();
