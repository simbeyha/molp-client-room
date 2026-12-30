/* MOLP CLIENT ROOM — cross-window bus: BroadcastChannel + localStorage fallback */
(function () {
  'use strict';
  const MCR = window.MCR;
  const U = MCR.U;

  const Bus = {
    CHANNEL: 'molp-client-room',
    LS_KEY: 'mcr_bus',
    id: U.uid('win'),
    bc: null,
    handlers: [],
    seen: new Set(),
    inited: false,
    useBC: false,
    useLS: false,
    log: [],

    init() {
      if (this.inited) return;
      this.inited = true;
      try {
        if (typeof BroadcastChannel === 'function') {
          this.bc = new BroadcastChannel(this.CHANNEL);
          this.bc.onmessage = (e) => { this.useBC = true; this._recv(e.data, 'bc'); };
          this.useBC = true;
        }
      } catch (e) { this.bc = null; this.useBC = false; }
      try {
        window.addEventListener('storage', (e) => {
          if (e.key !== this.LS_KEY || !e.newValue) return;
          try { this.useLS = true; this._recv(JSON.parse(e.newValue), 'ls'); } catch (_) { /* ignore */ }
        });
        this.useLS = true;
      } catch (e) { this.useLS = false; }
    },

    post(msg) {
      const m = Object.assign({ _id: U.uid('m'), origin: this.id, ts: Date.now() }, msg);
      try { if (this.bc) this.bc.postMessage(m); } catch (e) { /* ignore */ }
      try { localStorage.setItem(this.LS_KEY, JSON.stringify(m)); } catch (e) { /* ignore */ }
      return m._id;
    },

    _recv(m, via) {
      if (!m || typeof m !== 'object' || m.origin === this.id) return;
      if (m._id) {
        if (this.seen.has(m._id)) return;
        this.seen.add(m._id);
        if (this.seen.size > 400) {
          const first = this.seen.values().next().value;
          this.seen.delete(first);
        }
      }
      this.log.push({ via: via, type: m.type, ts: Date.now() });
      if (this.log.length > 100) this.log.shift();
      this.handlers.forEach(function (fn) { try { fn(m, via); } catch (e) { /* ignore */ } });
    },

    on(fn) { this.handlers.push(fn); }
  };

  MCR.Bus = Bus;
})();
