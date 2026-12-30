(function () {
  'use strict';

  if (location.hostname !== 'www.roblox.com') return;
  const { el, onFrame, formatNumber } = window.RoUtilityUI;
  const { lt } = window.RoUtilityI18n;
  const API = 'https://catalog.roblox.com/v1/catalog/items/details';
  const FRESH = 60000;
  const cache = new Map();
  const asking = new Set();
  let on = false;
  let observer = null;
  let timer = 0;
  let fails = 0;
  let retryAt = 0;

  const onCatalog = () => /^\/catalog\/?$/i.test(RoUtilityPath());

  function cardKey(card) {
    if (!card.querySelector('.item-card-thumb-container > [class*="icon-limited"]')) return null;
    const m = (card.querySelector('a[href*="/catalog/"], a[href*="/bundles/"]')?.getAttribute('href') || '').match(/\/(catalog|bundles)\/(\d+)/);
    return m ? (m[1] === 'bundles' ? 'Bundle:' : 'Asset:') + m[2] : null;
  }

  function stockOf(d) {
    const left = Number(d.unitsAvailableForConsumption);
    const total = Number(d.totalQuantity);
    if (!(d.itemRestrictions || []).includes('Collectible') || !(total > 0) || !(left > 0)) return null;
    return { left, total };
  }

  async function ask() {
    timer = 0;
    if (!on || !onCatalog()) return;
    const now = Date.now();
    const want = [];
    for (const card of document.querySelectorAll('.catalog-item-container')) {
      const key = cardKey(card);
      const hit = key && cache.get(key);
      if (key && !asking.has(key) && (!hit || now - hit.t > FRESH) && !want.includes(key)) want.push(key);
    }
    for (let i = 0; i < want.length; i += 100) {
      const part = want.slice(i, i + 100);
      part.forEach(k => asking.add(k));
      let ok = false;
      try {
        const res = await fetch(API, { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items: part.map(k => ({ itemType: k.split(':')[0], id: Number(k.split(':')[1]) })) }) });
        const data = res.ok ? (await res.json()).data || [] : null;
        if (data) {
          ok = true;
          const t = Date.now();
          part.forEach(k => cache.set(k, { t, stock: null }));
          for (const d of data) cache.set((d.itemType === 'Bundle' ? 'Bundle:' : 'Asset:') + d.id, { t, stock: stockOf(d) });
        }
      } catch {}
      part.forEach(k => asking.delete(k));
      fails = ok ? 0 : fails + 1;
      retryAt = ok ? 0 : Date.now() + Math.min(60000, 2000 * 2 ** fails);
      paint();
      if (!ok) break;
    }
  }

  function brief(n) {
    return n >= 1e6 ? `${Math.floor(n / 1e5) / 10}M` : formatNumber(n);
  }

  function paint() {
    if (!on || !onCatalog()) {
      document.querySelectorAll('.routility-card-copies').forEach(n => n.remove());
      return;
    }
    let missing = false;
    for (const card of document.querySelectorAll('.catalog-item-container')) {
      const host = card.querySelector('.item-card-thumb-container');
      if (!host) continue;
      const key = cardKey(card);
      const hit = key && cache.get(key);
      if (key && !hit) missing = true;
      const stock = hit && hit.stock;
      const text = stock ? lt('{left}/{total} left', { left: brief(stock.left), total: brief(stock.total) }) : '';
      let tag = host.querySelector(':scope > .routility-card-copies');
      if (tag && tag.dataset.text === text) continue;
      tag?.remove();
      if (!text) continue;
      tag = el('span', 'routility-injected routility-card-copies');
      tag.dataset.text = text;
      const badge = el('span', 'foundation-web-badge inline-flex items-center radius-circle padding-x-small routility-card-tag routility-card-tag-copies');
      badge.appendChild(el('span', 'text-no-wrap', text));
      tag.appendChild(badge);
      host.appendChild(tag);
    }
    if (missing && !timer) timer = setTimeout(ask, Math.max(150, retryAt - Date.now()));
  }

  function start() {
    if (observer) return;
    observer = new MutationObserver(onFrame(paint));
    observer.observe(document.querySelector('#content') || document.body, { childList: true, subtree: true });
    paint();
  }

  chrome.storage.local.get('routilitySettings', (st) => {
    on = (st.routilitySettings || {}).catalogCopies !== false;
    if (on) start();
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes.routilitySettings) return;
    on = (changes.routilitySettings.newValue || {}).catalogCopies !== false;
    if (on) start();
    paint();
  });
})();
