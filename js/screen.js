/* MOLP CLIENT ROOM — SCREEN renderer (used by full screen, popup and STAGE miniature preview) */
(function () {
  'use strict';
  const MCR = window.MCR;
  const U = MCR.U;
  const esc = U.esc;

  function textToHTML(s) {
    return esc(s).replace(/\n/g, '<br>');
  }

  function avatarHTML(avatar, name, cls) {
    if (avatar) return '<div class="' + (cls || 'avatar') + ' has-img"><img src="' + esc(avatar) + '" alt=""></div>';
    return '<div class="' + (cls || 'avatar') + '">' + esc(U.initials(name)) + '</div>';
  }

  function waveBars(n) {
    let html = '';
    for (let i = 0; i < n; i++) {
      const h = 18 + Math.round(62 * Math.abs(Math.sin(i * 1.7 + 1.2) * Math.cos(i * 0.43 + 0.5)));
      const dur = (0.55 + ((i * 37) % 60) / 100).toFixed(2);
      const delay = (-((i * 53) % 90) / 100).toFixed(2);
      html += '<i style="--h:' + h + '%;animation-duration:' + dur + 's;animation-delay:' + delay + 's"></i>';
    }
    return html;
  }

  function renderCall(d) {
    const cue = d.cue || {};
    const state = d.status === 'call-active' ? 'active' : (d.status === 'call-incoming' ? 'ringing' : d.status);
    const avatar = avatarHTML(cue.avatar, cue.sender || 'M', 'call-avatar');
    const from = esc(cue.sender || '') + (cue.senderRole ? ' · ' + esc(cue.senderRole) : '');
    const stateLabel = state === 'ringing' ? 'INCOMING CALL' : (state === 'active' ? 'LIVE CALL' : (state === 'declined' ? 'CALL DECLINED' : 'CALL ENDED'));
    let mid = '';
    if (state === 'active') {
      mid = '<div class="call-timer" data-call-timer>' + U.fmtMMSS(d.callSec || 0) + '</div>' +
        '<div class="waveform" data-waveform aria-hidden="true">' + waveBars(46) + '</div>';
    } else if (state === 'declined') {
      mid = '<div class="call-result">통화가 거절되었습니다</div>';
    } else if (state === 'call-ended') {
      mid = '<div class="call-result">통화가 종료되었습니다</div>';
    }
    let actions = '';
    if (state === 'ringing') {
      actions = '<button type="button" class="call-btn decline" data-scr-action="decline">거절하기</button>' +
        '<button type="button" class="call-btn accept" data-scr-action="accept">전화 받기</button>';
    } else if (state === 'active') {
      actions = '<button type="button" class="call-btn end" data-scr-action="end">통화 종료</button>';
    }
    return '<div class="sc call ' + state + '">' +
      '<div class="call-top"><span class="call-sim">SIMULATION · 가상 연출</span><span class="call-phone">MOLP CLIENT LINE</span></div>' +
      '<div class="call-center">' +
        '<div class="call-state"><i class="call-pulse"></i>' + stateLabel + '</div>' +
        avatar +
        '<h1 class="call-title">MOLP STUDIO</h1>' +
        '<div class="call-sub">AI CLIENT ASSISTANT</div>' +
        '<div class="call-reason">' + esc(cue.title || '새로운 프로젝트 의뢰') + '</div>' +
        '<div class="call-from">' + from + '</div>' +
        mid +
      '</div>' +
      '<div class="call-actions">' + actions + '</div>' +
      '<div class="call-note">가상 연출입니다 — 실제 전화가 아닙니다</div>' +
    '</div>';
  }

  function msgLineHTML(i, text, uname, isLast) {
    return '<div class="msg-line' + (isLast ? ' is-new' : '') + '" data-mi="' + i + '">' +
      '<div class="msg-meta"><b>' + uname + '</b><span>09:' + U.pad(41 + i) + '</span></div>' +
      '<div class="msg-text">' + esc(text) + '</div>' +
    '</div>';
  }
  function typingHTML(uname, show) {
    if (!show) return '';
    return '<div class="msg-line typing" data-typing="1"><div class="msg-meta"><b>' + uname + '</b><span>입력 중</span></div><div class="typing-dots" aria-label="typing"><i></i><i></i><i></i></div></div>';
  }
  function syncMessages(stream, desc) {
    const cue = desc.cue || {};
    const uname = esc(cue.sender || (desc.project && desc.project.ceo) || 'CLIENT');
    const list = desc.messages || [];
    const old = stream.querySelector('[data-typing]');
    if (old) old.remove();
    // drop lines that no longer exist (cue restarted with fewer messages)
    Array.prototype.slice.call(stream.querySelectorAll('[data-mi]')).forEach(function (el) {
      const i = Number(el.getAttribute('data-mi'));
      if (!(i < list.length)) el.remove();
    });
    list.forEach(function (m, i) {
      let el = stream.querySelector('[data-mi="' + i + '"]');
      if (!el) {
        stream.insertAdjacentHTML('beforeend', msgLineHTML(i, m, uname, true));
        el = stream.querySelector('[data-mi="' + i + '"]');
      }
      const isLast = i === list.length - 1;
      el.classList.toggle('is-new', isLast && !desc.msgTyping);
      const txt = el.querySelector('.msg-text');
      if (txt && txt.textContent !== m) txt.textContent = m;
    });
    if (desc.msgTyping) stream.insertAdjacentHTML('beforeend', typingHTML(uname, true));
  }

  function animClass(cue) {
    const a = (cue && cue.animation) || 'fade';
    return 'anim-' + a;
  }

  function renderActive(d) {
    const cue = d.cue || {};
    const txt = cue.animation === 'typewriter' ? (d.text || '') : (cue.body || '');
    const bodyHTML = textToHTML(txt);
    const typing = cue.animation === 'typewriter';
    const twCursor = typing && (d.text || '').length < (cue.body || '').length ? '<span class="tw-cursor"></span>' : '';
    const ac = animClass(cue);
    // typewriter cues expose a single text slot so ticks can update it in place
    const bodySlot = function (cls) {
      return '<div class="' + cls + '">' + (typing ? '<span data-tw>' + bodyHTML + twCursor + '</span>' : bodyHTML) + '</div>';
    };

    if (cue.type === 'opening') {
      return '<div class="sc opening ' + ac + '">' +
        '<div class="op-kicker">' + esc((d.project && d.project.no) || 'PROJECT') + ' · MOLP STUDIO · PROJECT OPENING</div>' +
        '<div class="op-rule"></div>' +
        '<h1 class="op-brand">' + esc(cue.title || (d.project && d.project.name) || '') + '</h1>' +
        '<div class="op-tag">' + esc(cue.body || (d.project && d.project.tagline) || '') + '</div>' +
        '<div class="op-foot">가상 프로젝트 · FICTIONAL PROJECT</div>' +
      '</div>';
    }
    if (cue.type === 'email') {
      return '<div class="sc email ' + ac + '">' +
        '<div class="em-head"><span class="em-tag">NEW EMAIL</span><span class="em-time">09:41</span></div>' +
        '<div class="em-field"><span>FROM</span><b>' + esc(cue.sender || '') + '</b></div>' +
        '<div class="em-field"><span>SUBJECT</span><b>' + esc(cue.title || '') + '</b></div>' +
        '<div class="em-rule"></div>' +
        bodySlot('em-body') +
        '<div class="em-foot">MOLP STUDIO — CLIENT INBOX</div>' +
      '</div>';
    }
    if (cue.type === 'document') {
      return '<div class="sc doc">' +
        '<div class="doc-sheet ' + ac + '">' +
          '<div class="doc-top"><span>BRAND DOCUMENT</span><span>' + esc((d.project && d.project.no) || '') + '</span></div>' +
          '<h2 class="doc-title">' + esc(cue.title || '') + '</h2>' +
          '<div class="doc-from">' + esc(cue.sender || '') + '</div>' +
          '<div class="doc-rule"></div>' +
          bodySlot('doc-body') +
          '<div class="doc-stamp">RECEIVED</div>' +
        '</div>' +
      '</div>';
    }
    if (cue.type === 'feedback') {
      const lines = U.lines(cue.animation === 'typewriter' ? '' : (cue.body || ''));
      const listHTML = (typing || !lines.length)
        ? bodySlot('fb-body')
        : '<ol class="fb-list">' + lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ol>';
      return '<div class="sc feedback ' + ac + '">' +
        '<div class="fb-kicker">REVISION REQUEST · 수정 및 피드백 요청</div>' +
        '<h2 class="fb-title">' + esc(cue.title || '') + '</h2>' +
        '<div class="fb-sender">FROM ' + esc(cue.sender || '') + '</div>' +
        listHTML +
        '<div class="fb-foot">MOLP STUDIO — 클라이언트 피드백</div>' +
      '</div>';
    }
    if (cue.type === 'approval') {
      return '<div class="sc approval">' +
        '<div class="ap-stamp ' + ac + '">APPROVED</div>' +
        '<div class="ap-kicker">PROPOSAL APPROVED · 기획안 승인</div>' +
        '<h2 class="ap-title">' + esc(cue.title || '') + '</h2>' +
        bodySlot('ap-body') +
        '<div class="ap-sender">' + esc(cue.sender || '') + '</div>' +
      '</div>';
    }
    if (cue.type === 'delivery') {
      return '<div class="sc delivery ' + ac + '">' +
        '<div class="dl-kicker">FINAL DELIVERY · 최종 납품</div>' +
        '<h1 class="dl-title">' + esc(cue.title || '') + '</h1>' +
        '<div class="dl-rule"></div>' +
        bodySlot('dl-body') +
        '<div class="dl-meta"><span>DELIVERED</span><span>' + esc((d.project && d.project.no) || '') + ' · MOLP STUDIO</span></div>' +
      '</div>';
    }
    if (cue.type === 'message') {
      const shown = d.messages || [];
      const uname = esc(cue.sender || (d.project && d.project.ceo) || 'CLIENT');
      const rows = shown.map(function (m, i) { return msgLineHTML(i, m, uname, (i === shown.length - 1)); }).join('');
      return '<div class="sc msgs">' +
        '<div class="msg-head">' +
          avatarHTML(cue.avatar, cue.sender || 'C', 'msg-avatar') +
          '<div class="msg-who"><div class="msg-name">' + uname + '</div><div class="msg-role">' + esc(cue.senderRole || '') + '</div></div>' +
          '<div class="msg-live"><i></i>MOLP MESSAGE</div>' +
        '</div>' +
        '<div class="msg-stream">' + rows + typingHTML(uname, d.msgTyping) + '</div>' +
      '</div>';
    }
    if (cue.type === 'blackout') {
      return '<div class="sc blackout"></div>';
    }
    return '<div class="sc generic ' + ac + '">' +
      '<div class="gn-title">' + esc(cue.title || '') + '</div>' +
      bodySlot('gn-body') +
    '</div>';
  }

  function renderStandby(d, label) {
    const mark = label || (d && d.status === 'pending' ? 'STANDBY' : '');
    return '<div class="sc standby">' + (mark ? '<div class="stby-label">' + esc(mark) + '</div>' : '') + '</div>';
  }

  function renderSlate(d) {
    const p = (d && d.project) || {};
    return '<div class="sc standby slate">' +
      '<div class="slate-inner">' +
        '<div class="slate-kicker">' + esc(p.no || 'MOLP CLIENT ROOM') + ' · SCREEN</div>' +
        '<div class="slate-name">' + esc(p.name || 'STANDBY') + '</div>' +
        '<div class="slate-rule"></div>' +
        '<div class="slate-state">STANDBY</div>' +
      '</div>' +
    '</div>';
  }
  MCR.renderSlate = renderSlate;

  MCR.renderScreenContent = function (d) {
    if (!d) return renderStandby(null, '');
    if (d.status === 'idle') return renderStandby(d, '');
    if (d.status === 'pending') return renderStandby(d, 'STANDBY');
    if (d.status === 'call-incoming' || d.status === 'call-active' || d.status === 'declined' || d.status === 'call-ended') return renderCall(d);
    if (d.status === 'active') return renderActive(d);
    return renderStandby(d, '');
  };

  /* ScreenView: manages a viewport -> frame -> content DOM */
  MCR.createScreenView = function (hostEl, opts) {
    opts = opts || {};
    const interactive = opts.interactive !== false;
    hostEl.innerHTML =
      '<div class="screen-viewport">' +
        '<div class="screen-frame r-16x9">' +
          '<div class="screen-content"></div>' +
          '<div class="screen-watermark">가상 의뢰 · FICTIONAL CLIENT BRIEF</div>' +
          (interactive ? '<button type="button" class="screen-exit-hotspot" aria-label="화면 종료"><span>EXIT · ESC</span></button>' : '') +
        '</div>' +
      '</div>';
    const viewport = hostEl.querySelector('.screen-viewport');
    const frame = hostEl.querySelector('.screen-frame');
    const content = hostEl.querySelector('.screen-content');
    const watermark = hostEl.querySelector('.screen-watermark');
    const hotspot = hostEl.querySelector('.screen-exit-hotspot');
    let ratioNow = '16:9';
    function sizeFrame() {
      const r = ratioNow === '9:16' ? 9 / 16 : 16 / 9;
      const vw = viewport.clientWidth || 1;
      const vh = viewport.clientHeight || 1;
      let w = Math.min(vw, vh * r);
      let h = w / r;
      if (h > vh) { h = vh; w = h * r; }
      w = Math.max(1, Math.round(w));
      h = Math.max(1, Math.round(h));
      frame.style.width = w + 'px';
      frame.style.height = h + 'px';
      frame.style.setProperty('--sw', w + 'px');
      frame.style.setProperty('--sh', h + 'px');
      // type unit: vertical video gets a larger typographic scale relative to its width
      const su = ratioNow === '9:16' ? Math.round(w * 2.9) : w;
      frame.style.setProperty('--su', su + 'px');
    }
    const view = {
      hostEl: hostEl, viewport: viewport, frame: frame, content: content, watermark: watermark, hotspot: hotspot,
      _sig: null, _desc: null, onAction: opts.onAction || null, onExit: opts.onExit || null, size: sizeFrame,
      setRatio(ratio) {
        const r = String(ratio || '16:9') === '9:16' ? '9:16' : '16:9';
        ratioNow = r;
        frame.classList.remove('r-16x9', 'r-9x16');
        frame.classList.add(r === '9:16' ? 'r-9x16' : 'r-16x9');
        frame.setAttribute('data-ratio', r);
        sizeFrame();
      },
      render(desc) {
        if (!desc) return;
        const st = desc.status || 'idle';
        const sameFrame = !!view._desc && desc.ratio === view._desc.ratio && (desc.watermark !== false) === (view._desc.watermark !== false);
        // a live call only ticks its timer — rebuild nothing, so CSS animations keep running
        if (sameFrame && st === 'call-active' && view._lastStatus === 'call-active' && view._desc && desc.cue && view._desc.cue && desc.cue.id === view._desc.cue.id) {
          const t = content.querySelector('[data-call-timer]');
          if (t) t.textContent = U.fmtMMSS(desc.callSec || 0);
          view._desc = desc;
          return;
        }
        // message thread: append only new messages so earlier lines keep their animation state
        if (sameFrame && st === 'active' && desc.cue && desc.cue.type === 'message' &&
            view._desc && view._desc.cue && view._desc.cue.id === desc.cue.id && view._lastStatus === 'active') {
          const stream = content.querySelector('.msg-stream');
          if (stream) {
            syncMessages(stream, desc);
            view._desc = desc;
            return;
          }
        }
        // typewriter: extend the existing text slot instead of rebuilding the scene
        if (sameFrame && st === 'active' && desc.cue && desc.cue.animation === 'typewriter' &&
            view._desc && view._desc.cue && view._desc.cue.id === desc.cue.id && view._lastStatus === 'active') {
          const slot = content.querySelector('[data-tw]');
          if (slot) {
            const full = desc.cue.body || '';
            slot.innerHTML = textToHTML(desc.text || '') + ((desc.text || '').length < full.length ? '<span class="tw-cursor"></span>' : '');
            view._desc = desc;
            return;
          }
        }
        const key = JSON.stringify({
          s: st, i: desc.index, c: desc.cue && desc.cue.id, ci: desc.cue && JSON.stringify([desc.cue.type, desc.cue.title, desc.cue.body, desc.cue.animation, desc.cue.sender, desc.cue.senderRole, desc.cue.avatar]),
          t: desc.text || '', m: desc.messages || [], ty: !!desc.msgTyping,
          r: desc.ratio, w: desc.watermark, p: desc.project && desc.project.id,
          cd: st === 'call-active' ? null : desc.callSec
        });
        if (key === view._sig) { view._desc = desc; return; }
        view._sig = key;
        view._desc = desc;
        view._lastStatus = st;
        view.setRatio(desc.ratio);
        watermark.style.display = desc.watermark === false ? 'none' : '';
        content.innerHTML = MCR.renderScreenContent(desc);
        if (opts.slate && (desc.status === 'idle' || desc.status === 'pending')) content.innerHTML = renderSlate(desc);
        frame.setAttribute('data-status', desc.status || 'idle');
      },
      reset() { view._sig = null; }
    };
    try {
      const ro = new ResizeObserver(function () { sizeFrame(); });
      ro.observe(viewport);
      view._ro = ro;
    } catch (e) { window.addEventListener('resize', sizeFrame); }
    window.addEventListener('resize', sizeFrame);
    sizeFrame();
    content.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-scr-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-scr-action');
      if (view.onAction) view.onAction(action);
    });
    if (hotspot) {
      hotspot.addEventListener('click', function () { if (view.onExit) view.onExit(); });
    }
    return view;
  };

  MCR.toggleFullscreen = function () {
    try {
      const el = document.documentElement;
      if (!document.fullscreenElement) {
        const p = el.requestFullscreen && el.requestFullscreen();
        if (p && p.catch) p.catch(function () {});
      } else {
        const p = document.exitFullscreen && document.exitFullscreen();
        if (p && p.catch) p.catch(function () {});
      }
      return true;
    } catch (e) { return false; }
  };
})();
