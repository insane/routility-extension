(function () {
  'use strict';

  const { el } = window.RoUtilityUI;
  const { lt } = window.RoUtilityI18n;
  const STATE_LAYER = 'absolute inset-[0] transition-colors group-hover/interactable:bg-[var(--color-state-hover)] group-active/interactable:bg-[var(--color-state-press)] group-disabled/interactable:bg-none';
  const entries = [];
  let closeNow = () => {};
  let names = null;

  const userId = () => (location.pathname.match(/\/users\/(\d+)\/profile\/?$/) || [])[1] || '';

  function button(label, onClick, main) {
    const btn = el('button', 'foundation-web-button relative clip group/interactable focus-visible:outline-focus disabled:outline-none cursor-pointer flex items-center justify-center stroke-none padding-y-none select-none radius-medium text-label-medium height-800 padding-x-medium ' + (main ? 'bg-action-emphasis content-action-emphasis' : 'bg-action-standard content-action-standard'));
    btn.type = 'button';
    const layer = el('div', STATE_LAYER);
    layer.setAttribute('aria-hidden', 'true');
    btn.label = el('span', 'padding-y-xsmall text-truncate-end text-no-wrap', label);
    btn.append(layer, btn.label);
    btn.addEventListener('click', onClick);
    return btn;
  }

  function displayName() {
    if (!names) {
      names = fetch(`https://users.roblox.com/v1/users/${userId()}`, { credentials: 'include' }).then(r => (r.ok ? r.json() : null)).then(d => (d && (d.displayName || d.name)) || '').catch(() => '');
    }
    return names;
  }

  function setHash(hash) {
    history.replaceState(history.state, '', location.pathname + location.search + (hash ? '#' + hash : ''));
  }

  function open(titleText, subText, extra) {
    closeNow();
    const before = document.activeElement;
    const backdrop = el('div', 'routility-modal-backdrop routility-injected');
    const box = el('div', 'routility-modal routility-col-modal ' + (extra || ''));
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', titleText);
    const head = el('div', 'routility-modal-head');
    const tb = el('div', 'routility-clean-titlebox');
    const title = el('h2', 'routility-modal-title', titleText);
    const sub = el('span', 'text-body-medium content-muted', subText);
    tb.append(title, sub);
    const actions = el('div', 'routility-col-actions');
    const close = el('button', 'routility-modal-icon routility-modal-close');
    close.type = 'button';
    close.setAttribute('aria-label', lt('Close'));
    close.appendChild(el('span', 'icon icon-regular-x'));
    head.append(tb, actions, close);
    const body = el('div', 'routility-modal-body routility-col-body');
    box.append(head, body);
    backdrop.appendChild(box);
    document.body.appendChild(backdrop);
    document.documentElement.classList.add('routility-modal-open');
    const win = { box, body, title, sub, actions, onClose: null, onKey: null, open: true };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        return win.close();
      }
      if (win.onKey) win.onKey(e);
    };
    win.close = () => {
      if (!win.open) return;
      win.open = false;
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('keyup', onKey, true);
      if (win.onClose) win.onClose();
      backdrop.remove();
      document.documentElement.classList.remove('routility-modal-open');
      setHash('');
      closeNow = () => {};
      if (before && before.isConnected) before.focus({ preventScroll: true });
    };
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('keyup', onKey, true);
    close.addEventListener('click', win.close);
    backdrop.addEventListener('mousedown', (e) => { if (e.target === backdrop) win.close(); });
    closeNow = win.close;
    close.focus({ preventScroll: true });
    return win;
  }

  async function copyLink(btn, hash) {
    let ok = true;
    try { await navigator.clipboard.writeText(`https://www.roblox.com/users/${userId()}/profile#${hash}`); } catch { ok = false; }
    btn.label.textContent = ok ? lt('Copied') : lt('Couldn’t copy');
    setTimeout(() => { btn.label.textContent = lt('Copy Link'); }, 1600);
  }

  function place() {
    if (!userId()) return;
    const row = document.querySelector('.routility-value-row[data-state="ready"]');
    const on = entries.filter(e => e.on());
    let box = document.querySelector('.routility-col-buttons');
    if (!row || !on.length) return box && box.remove();
    if (box && row.lastElementChild === box && box.childElementCount === on.length) return;
    if (box) box.remove();
    box = el('span', 'routility-injected routility-col-buttons');
    for (const e of on) {
      const btn = el('button', 'relative clip group/interactable focus-visible:outline-focus cursor-pointer radius-circle bg-shift-300 content-emphasis stroke-none routility-col-icon');
      btn.type = 'button';
      btn.setAttribute('aria-label', lt(e.label));
      btn.dataset.rtTip = lt(e.label);
      const layer = el('div', STATE_LAYER);
      layer.setAttribute('aria-hidden', 'true');
      btn.append(layer, el('span', 'icon ' + e.icon));
      btn.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); e.open(''); });
      box.appendChild(btn);
    }
    row.appendChild(box);
  }

  function add(entry) {
    entries.push(entry);
    if (entries.length > 1) return;
    let queued = false;
    const watch = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; place(); });
    });
    watch.observe(document.body, { childList: true, subtree: true });
    place();
  }

  function fromHash(entry) {
    const m = location.hash.match(/^#(?:!?#|!\/?)?([a-z-]+)(?:=([\w.-]*))?$/);
    if (m && m[1] === entry.hash && entry.on()) entry.open(m[2] || '');
  }

  window.RoUtilityWindow = { userId, displayName, open, button, copyLink, setHash, add, place, fromHash };
})();
