/* MOLP CLIENT ROOM — shared helpers, modal, toast */
(function () {
  'use strict';
  const MCR = (window.MCR = window.MCR || {});
  const U = (MCR.U = {});

  U.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  U.uid = function (p) {
    return (p || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  };
  U.$ = function (sel, root) { return (root || document).querySelector(sel); };
  U.$$ = function (sel, root) { return Array.from((root || document).querySelectorAll(sel)); };
  U.pad = function (n) { return String(n).padStart(2, '0'); };
  U.fmtMMSS = function (sec) {
    sec = Math.max(0, Math.ceil(sec));
    return U.pad(Math.floor(sec / 60)) + ':' + U.pad(sec % 60);
  };
  U.nowStamp = function () {
    const d = new Date();
    return d.getFullYear() + '-' + U.pad(d.getMonth() + 1) + '-' + U.pad(d.getDate()) + ' ' + U.pad(d.getHours()) + ':' + U.pad(d.getMinutes());
  };
  U.nowClock = function () {
    const d = new Date();
    return U.pad(d.getHours()) + ':' + U.pad(d.getMinutes()) + ':' + U.pad(d.getSeconds());
  };
  U.todayISO = function () {
    const d = new Date();
    return d.getFullYear() + '-' + U.pad(d.getMonth() + 1) + '-' + U.pad(d.getDate());
  };
  U.debounce = function (fn, ms) {
    let t;
    return function () {
      const ctx = this, args = arguments;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, ms);
    };
  };
  U.lines = function (s) {
    return String(s == null ? '' : s).split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean);
  };
  U.initials = function (name) {
    const s = String(name || '?').trim();
    return s ? s.slice(0, 1).toUpperCase() : '?';
  };
  U.fill = function (s) { return String(s == null ? '' : s).trim().length > 0; };

  U.toast = function (msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(U._toastT);
    U._toastT = setTimeout(function () { t.classList.remove('show'); }, 2200);
  };

  U.isTyping = function () {
    const a = document.activeElement;
    if (!a) return false;
    const tag = (a.tagName || '').toUpperCase();
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || a.isContentEditable === true;
  };

  U.download = function (filename, text, mime) {
    const blob = new Blob([text], { type: mime || 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1200);
  };

  U.readImageFile = function (file, maxDim) {
    return new Promise(function (resolve) {
      if (!file) return resolve(null);
      const fr = new FileReader();
      fr.onerror = function () { resolve(null); };
      fr.onload = function () {
        const img = new Image();
        img.onload = function () {
          try {
            let w = img.naturalWidth || 1, h = img.naturalHeight || 1;
            const m = maxDim || 360;
            if (w > m || h > m) { const k = Math.min(m / w, m / h); w = Math.max(1, Math.round(w * k)); h = Math.max(1, Math.round(h * k)); }
            const cv = document.createElement('canvas');
            cv.width = w; cv.height = h;
            cv.getContext('2d').drawImage(img, 0, 0, w, h);
            resolve(cv.toDataURL('image/jpeg', 0.82));
          } catch (e) { resolve(fr.result); }
        };
        img.onerror = function () { resolve(fr.result); };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  };

  /* ---------------- Modal ---------------- */
  U.openModal = function (opts) {
    const root = document.getElementById('modalRoot');
    const actions = opts.actions || [];
    root.innerHTML =
      '<div class="modal-backdrop" data-close="1"></div>' +
      '<div class="modal-box' + (opts.wide ? ' wide' : '') + '" role="dialog" aria-modal="true">' +
        '<div class="modal-head">' +
          '<div class="modal-kicker">MOLP CLIENT ROOM</div>' +
          '<h2>' + U.esc(opts.title || '') + '</h2>' +
          '<button class="modal-x" data-close="1" aria-label="닫기">&times;</button>' +
        '</div>' +
        '<div class="modal-body">' + (opts.body || '') + '</div>' +
        '<div class="modal-foot">' +
          actions.map(function (a) {
            return '<button type="button" class="btn ' + (a.cls || '') + '" data-modal-action="' + U.esc(a.id) + '">' + U.esc(a.label) + '</button>';
          }).join('') +
        '</div>' +
      '</div>';
    root.hidden = false;
    let viaAction = false;
    function close() {
      root.hidden = true;
      root.innerHTML = '';
      document.removeEventListener('keydown', onKey, true);
      if (!viaAction && typeof opts.onClose === 'function') opts.onClose();
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); close(); }
    }
    document.addEventListener('keydown', onKey, true);
    U.$$('[data-close]', root).forEach(function (el) { el.addEventListener('click', close); });
    actions.forEach(function (a) {
      const b = root.querySelector('[data-modal-action="' + a.id + '"]');
      if (!b) return;
      b.addEventListener('click', function () {
        viaAction = true;
        if (typeof a.onClick === 'function') {
          const r = a.onClick(root, close);
          if (r === false) { viaAction = false; return; }
        }
        close();
      });
    });
    const box = root.querySelector('.modal-box');
    if (opts.onOpen) opts.onOpen(box, close);
    return { root: box, close: close };
  };

  U.confirm = function (opts) {
    return new Promise(function (resolve) {
      let done = false;
      function finish(v) { if (!done) { done = true; resolve(v); } }
      U.openModal({
        title: opts.title || '확인',
        body: '<p class="modal-msg">' + U.esc(opts.message || '') + '</p>',
        onClose: function () { finish(false); },
        actions: [
          { id: 'cancel', label: opts.cancel || '취소', onClick: function () { finish(false); } },
          { id: 'ok', label: opts.ok || '확인', cls: opts.danger ? 'danger' : 'primary', onClick: function () { finish(true); } }
        ]
      });
    });
  };

  /* A4 / print helper: fills #printArea and calls window.print() */
  U.printHTML = function (html) {
    const area = document.getElementById('printArea');
    area.innerHTML = html;
    try { window.print(); } catch (e) { /* ignore */ }
  };
})();
