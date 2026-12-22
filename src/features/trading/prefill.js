(function () {
  'use strict';

  const { el, request, pause } = window.RoUtilityUI;
  const { lt } = window.RoUtilityI18n;
  const KEY = 'routilityPrefill';
  const MAX_AGE = 120000;
  const user = (location.pathname.match(/\/users\/(\d+)\/trade\/?$/) || [])[1];
  if (!user) return;

  async function until(find, ms) {
    const end = Date.now() + ms;
    for (;;) {
      const hit = find();
      if (hit) return hit;
      if (Date.now() > end) return null;
      await pause(120);
    }
  }

  function free(panel, want) {
    const paths = [`/catalog/${want.id}`, want.bundle && `/bundles/${want.bundle}`].filter(Boolean);
    return [...panel.querySelectorAll('.trade-inventory-card')].find((card) => {
      if (card.getAttribute('aria-pressed') === 'true' || card.getAttribute('aria-disabled') === 'true') return false;
      const a = card.querySelector('a[href*="/catalog/"], a[href*="/bundles/"]');
      const path = a ? new URL(a.href).pathname : '';
      return paths.some(p => path.endsWith(p) || path.includes(p + '/'));
    });
  }

  async function box(panel) {
    const find = () => panel.querySelector('.inventory-search input');
    if (find()) return find();
    const open = panel.querySelector('.inventory-search-toggle');
    if (!open) return null;
    open.click();
    return until(find, 2000);
  }

  function type(input, value) {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function offered(at) {
    const offer = document.querySelectorAll('.trade-request-window-offer')[at];
    return offer ? offer.querySelectorAll('.trade-request-item:not(.blank-item):not(.draggable-border)').length : 0;
  }

  async function pick(at, want) {
    const panel = () => document.querySelectorAll('.trade-request-window .trade-inventory-panel')[at];
    let card = free(panel(), want);
    if (!card) {
      const input = await box(panel());
      if (!input) return false;
      type(input, want.name);
      card = await until(() => panel() && free(panel(), want), 12000);
    }
    const had = offered(at);
    if (card) {
      card.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
      if (!await until(() => offered(at) > had, 2500)) card = null;
    }
    const input = panel() && panel().querySelector('.inventory-search input');
    if (input && input.value) {
      type(input, '');
      await pause(300);
    }
    return !!card;
  }

  function say(missing) {
    const host = document.querySelector('.trade-request-window');
    if (!host) return;
    const note = el('div', 'routility-injected routility-prefill-note text-body-medium', missing.length ? lt('Couldn’t find {items}. Add the rest yourself and check everything before you send.', { items: missing.join(', ') }) : lt('Filled in from Dream Item. Check everything before you send.'));
    note.setAttribute('role', 'status');
    host.prepend(note);
  }

  async function run(job) {
    const items = await request({ type: 'calcItems' }, r => Array.isArray(r));
    const bundles = new Map((Array.isArray(items) ? items : []).map(i => [String(i.id), i.bundleId]));
    const ready = await until(() => {
      const panels = document.querySelectorAll('.trade-request-window .trade-inventory-panel');
      return panels.length > 1 && [...panels].every(p => p.querySelector('.trade-inventory-card')) && panels;
    }, 25000);
    if (!ready) return;
    const missing = [];
    for (const [at, list] of [[0, job.give], [1, job.get]]) {
      for (const want of list) {
        if (!await pick(at, { ...want, bundle: bundles.get(want.id) })) missing.push(want.name);
      }
    }
    say(missing);
  }

  chrome.storage.local.get([KEY, 'routilitySettings'], (st) => {
    const job = st[KEY];
    if (!job) return;
    if (Date.now() - job.at > MAX_AGE) return chrome.storage.local.remove(KEY);
    if (job.user !== user || (st.routilitySettings || {}).dreamItem === false) return;
    chrome.storage.local.remove(KEY);
    if (Array.isArray(job.give) && Array.isArray(job.get)) run(job);
  });
})();
