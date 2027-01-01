(function () {
  'use strict';

  const { lt } = window.RoUtilityI18n;
  const KEY = 'routilityChatSize';
  const WKEY = 'routilityChatWindowSize';
  const WIN = { w: 720, h: 560 };
  const BASE_W = 260;
  const BASE_H = 360;
  const START = { w: 367, h: 603 };
  const LIST_W = 286;

  let size = null;
  let wsize = null;
  let style = null;
  let layer = null;
  let on = false;
  let drag = null;
  let queued = false;

  function clamp(w, h) {
    const maxW = Math.max(BASE_W, Math.min(720, innerWidth - LIST_W - 48));
    const maxH = Math.max(BASE_H, innerHeight - 72);
    return { w: Math.round(Math.min(maxW, Math.max(BASE_W, w))), h: Math.round(Math.min(maxH, Math.max(BASE_H, h))) };
  }

  function clampWin(w, h) {
    const maxW = Math.max(WIN.w, innerWidth - 32);
    const maxH = Math.max(WIN.h, innerHeight - 72);
    return { w: Math.round(Math.min(maxW, Math.max(WIN.w, w))), h: Math.round(Math.min(maxH, Math.max(WIN.h, h))) };
  }

  function winNode() {
    const w = document.querySelector(':is(#chat-container, .react-chat-root) .react-chat-window');
    return w && !w.classList.contains('react-chat-window-single-pane') && !w.classList.contains('react-chat-window-expanded') ? w : null;
  }

  function winEl() {
    const w = winNode();
    return w && w.getBoundingClientRect().width > 0 ? w : null;
  }

  function css() {
    if (!style) {
      style = document.createElement('style');
      style.id = 'routility-chat-size';
      (document.head || document.documentElement).appendChild(style);
    }
    if (!on) { style.textContent = ''; return; }
    const cur = size || START;
    const s = clamp(cur.w, cur.h);
    const ws = wsize && clampWin(wsize.w, wsize.h);
    style.textContent = (ws ? `
:is(#chat-container, .react-chat-root) .react-chat-window:not(.react-chat-window-single-pane):not(.react-chat-window-expanded) { width: ${ws.w}px !important; height: ${ws.h}px !important; }
` : '') + `
:is(#chat-container, .react-chat-root) { --rt-chat-w: ${s.w}px; --rt-chat-h: ${s.h}px; }
:is(#chat-container, .react-chat-root) .react-chat-dialog-shell:not(.react-chat-window *) { width: ${s.w}px !important; }
:is(#chat-container, .react-chat-root) .react-chat-dialog-shell.height-\\[360px\\]:not(.react-chat-window *),
:is(#chat-container, .react-chat-root) .routility-bot-shell:not(.routility-bot-collapsed) { height: ${s.h}px !important; }
.react-chat-root > section.height-\\[360px\\] { height: ${s.h}px !important; }
`;
  }

  function shellNodes() {
    return [...document.querySelectorAll(':is(#chat-container, .react-chat-root) .react-chat-dialog-shell')].filter(s => (s.classList.contains('height-[360px]') || (s.classList.contains('routility-bot-shell') && !s.classList.contains('routility-bot-collapsed') && !s.classList.contains('routility-bot-pane'))));
  }

  const shells = () => shellNodes().filter(s => s.getBoundingClientRect().width > 0);

  let measuring = false;
  let again = false;

  function place() {
    queued = false;
    if (!layer) return;
    if (measuring) { again = true; return; }
    const win = on && winNode();
    const els = on ? (win ? [win] : []).concat(shellNodes()) : [];
    if (!els.length) { draw([], null); return; }
    measuring = true;
    const io = new IntersectionObserver((entries) => {
      io.disconnect();
      measuring = false;
      const rects = new Map(entries.map(e => [e.target, e.boundingClientRect]));
      draw(els.filter(s => rects.get(s)?.width > 0).map(s => [s, rects.get(s)]), win);
      if (again) { again = false; schedule(); }
    });
    els.forEach(s => io.observe(s));
  }

  function draw(list, win) {
    while (layer.children.length > list.length) layer.lastChild.remove();
    list.forEach(([s, r], i) => {
      let g = layer.children[i];
      if (!g) {
        g = document.createElement('div');
        g.className = 'routility-chat-grip';
        g.dataset.rtTip = lt('Drag to resize, Double-click to reset');
        g.setAttribute('aria-hidden', 'true');
        g.addEventListener('pointerdown', start);
        g.addEventListener('dblclick', reset);
        layer.appendChild(g);
      }
      g.dataset.kind = s === win ? 'win' : 'shell';
      g.style.left = r.left - 4 + 'px';
      g.style.top = r.top - 4 + 'px';
    });
  }

  let settle = 0;

  function schedule() {
    clearTimeout(settle);
    settle = setTimeout(() => requestAnimationFrame(place), 350);
    if (queued) return;
    queued = true;
    requestAnimationFrame(place);
  }

  function start(e) {
    if (e.button !== 0) return;
    e.preventDefault();
    const win = e.currentTarget.dataset.kind === 'win';
    const s = win ? winEl() : shells()[0];
    const r = s ? s.getBoundingClientRect() : win ? { width: WIN.w, height: WIN.h } : { width: START.w, height: START.h };
    drag = { x: e.clientX, y: e.clientY, w: r.width, h: r.height, id: e.pointerId, el: e.currentTarget, win };
    delete drag.el.dataset.rtTip;
    drag.el.setPointerCapture(e.pointerId);
    document.documentElement.classList.add('routility-chat-dragging');
    drag.el.addEventListener('pointermove', move);
    drag.el.addEventListener('pointerup', end);
    drag.el.addEventListener('pointercancel', end);
  }

  function move(e) {
    if (!drag) return;
    if (drag.win) wsize = clampWin(drag.w + (drag.x - e.clientX), drag.h + (drag.y - e.clientY));
    else size = clamp(drag.w + (drag.x - e.clientX), drag.h + (drag.y - e.clientY));
    css();
    schedule();
  }

  function end() {
    if (!drag) return;
    drag.el.removeEventListener('pointermove', move);
    drag.el.removeEventListener('pointerup', end);
    drag.el.removeEventListener('pointercancel', end);
    drag.el.dataset.rtTip = lt('Drag to resize, Double-click to reset');
    const win = drag.win;
    drag = null;
    document.documentElement.classList.remove('routility-chat-dragging');
    if (win) {
      if (wsize && wsize.w === WIN.w && wsize.h === WIN.h) wsize = null;
      chrome.storage.local.set({ [WKEY]: wsize });
    } else {
      if (size && size.w === START.w && size.h === START.h) size = null;
      chrome.storage.local.set({ [KEY]: size });
    }
    schedule();
  }

  function reset(e) {
    if (e.currentTarget.dataset.kind === 'win') {
      wsize = null;
      chrome.storage.local.set({ [WKEY]: null });
    } else {
      size = null;
      chrome.storage.local.set({ [KEY]: null });
    }
    css();
    schedule();
  }

  function setOn(v) {
    on = v;
    css();
    if (on && !layer) {
      layer = document.createElement('div');
      layer.className = 'routility-chat-grips routility-injected';
      document.documentElement.appendChild(layer);
    }
    schedule();
  }

  chrome.storage.local.get([KEY, WKEY, 'routilitySettings'], (st) => {
    size = st[KEY] || null;
    wsize = st[WKEY] || null;
    setOn((st.routilitySettings || {}).chatResize !== false);
    const watch = () => {
      const host = document.querySelector('#chat-container, .react-chat-root');
      if (!host) { setTimeout(watch, 1000); return; }
      new MutationObserver(schedule).observe(host, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
      schedule();
    };
    watch();
    addEventListener('resize', () => { css(); schedule(); });
  });

  chrome.storage.onChanged.addListener((ch, area) => {
    if (area !== 'local') return;
    if (ch.routilitySettings) setOn((ch.routilitySettings.newValue || {}).chatResize !== false);
    if (ch[KEY] && !drag) { size = ch[KEY].newValue || null; css(); schedule(); }
    if (ch[WKEY] && !drag) { wsize = ch[WKEY].newValue || null; css(); schedule(); }
  });
})();
