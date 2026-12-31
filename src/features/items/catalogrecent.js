(function () {
  'use strict';

  if (location.hostname !== 'www.roblox.com') return;
  const { LT, lt, locale, ready: words } = window.RoUtilityI18n;
  const SORT = '99';
  const LINES = {
    went_limited: LT('Went limited, {time}'),
    back_on_sale: LT('Back on sale, {time}'),
    on_sale: LT('On sale, {time}'),
  };
  const updates = new Map();
  let on = true;
  let state = '';
  let observer = null;

  const settings = new Promise((resolve) => {
    chrome.storage.local.get('routilitySettings', (s) => {
      on = ((s && s.routilitySettings) || {}).catalogRecent !== false;
      resolve();
    });
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.routilitySettings) {
      on = (changes.routilitySettings.newValue || {}).catalogRecent !== false;
      paint();
    }
  });

  function picked() {
    if (!/^\/catalog\/?$/i.test(RoUtilityPath())) return '';
    return [...new URLSearchParams(location.search)].find(([k, v]) => /^sorttype$/i.test(k) && v === SORT)?.[0] || '';
  }

  const active = () => on && !!picked();

  settings.then(() => {
    const key = !on && picked();
    if (!key) return;
    const u = new URL(location.href);
    u.searchParams.delete(key);
    history.replaceState(history.state, '', u.href);
  });

  function ago(at) {
    const s = Math.max(60, Math.floor(Date.now() / 1000 - at));
    const [, unit, size] = [[3600, 'minute', 60], [86400, 'hour', 3600], [604800, 'day', 86400], [2592000, 'week', 604800], [31536000, 'month', 2592000], [Infinity, 'year', 31536000]].find(([lim]) => s < lim);
    return new Intl.RelativeTimeFormat(locale(), { numeric: 'always' }).format(-Math.floor(s / size), unit);
  }

  function hitOf(card) {
    const m = (card.querySelector('a[href*="/catalog/"], a[href*="/bundles/"]')?.getAttribute('href') || '').match(/\/(catalog|bundles)\/(\d+)/);
    return m ? updates.get((m[1] === 'bundles' ? 'bundle' : 'asset') + m[2]) : null;
  }

  function put(node, text) {
    if (node.textContent !== text) node.textContent = text;
  }

  function paintCards(live) {
    for (const card of document.querySelectorAll('.catalog-item-container')) {
      const line = card.querySelector('.routility-card-recent');
      const name = live && card.querySelector('.item-card-name-link');
      const hit = name && hitOf(card);
      if (!hit) {
        line?.remove();
        continue;
      }
      const text = lt(LINES[hit.reason], { time: ago(hit.at) });
      const node = line || document.createElement('div');
      if (!line) node.className = 'routility-injected routility-card-recent';
      put(node, text);
      if (node.title !== text) node.title = text;
      if (name.nextElementSibling !== node) name.after(node);
    }
  }

  function paintNote(live) {
    const results = document.querySelector('.catalog-results > #results');
    let note = document.querySelector('.routility-catalog-recent-note');
    if (!live || state !== 'fail' || !results) {
      note?.remove();
      return;
    }
    if (!note) {
      note = document.createElement('div');
      note.className = 'routility-injected routility-catalog-recent-note text-secondary';
      note.setAttribute('role', 'status');
    }
    put(note, lt('Recent updates couldn’t load, so this is Roblox’s normal list.'));
    if (results.previousElementSibling !== note) results.before(note);
  }

  function paintEmpty(live) {
    const box = document.querySelector('.catalog-results > #results > .section-content-off');
    const text = box && box.firstChild;
    if (!text || text.nodeType !== 3) return;
    const mine = lt('No recent updates here');
    if (live && state === 'empty') {
      if (text.nodeValue === mine) return;
      box.dataset.rtEmpty = text.nodeValue;
      text.nodeValue = mine;
    } else if (box.dataset.rtEmpty) {
      if (text.nodeValue === mine) text.nodeValue = box.dataset.rtEmpty;
      delete box.dataset.rtEmpty;
    }
  }

  function paint() {
    if (!observer) return;
    const live = active();
    paintCards(live);
    paintNote(live);
    paintEmpty(live);
  }

  function watch() {
    if (observer) return;
    observer = new MutationObserver(paint);
    observer.observe(document.querySelector('#content') || document.documentElement, { childList: true, subtree: true });
  }

  const asked = new Set();
  window.addEventListener('message', async (e) => {
    if (e.source !== window || !e.data || typeof e.data.type !== 'string') return;
    if (e.data.type === 'routility-recent-state') {
      state = String(e.data.state || '');
      paint();
      return;
    }
    const { type, id } = e.data;
    if ((type !== 'routility-recent-sort' && type !== 'routility-recent') || typeof id !== 'string' || asked.has(id)) return;
    asked.add(id);
    const reply = (data) => window.postMessage(Object.assign({ type: type + '-done', id }, data), location.origin);
    await settings;
    if (!on) return reply({ on: false });
    if (type === 'routility-recent-sort') {
      await words;
      return reply({ on: true, name: lt('Recently Updated') });
    }
    let list = null;
    try { list = await chrome.runtime.sendMessage({ type: 'recentUpdates' }); } catch {}
    if (Array.isArray(list)) {
      updates.clear();
      for (const x of list) updates.set(x.kind + x.id, x);
    }
    watch();
    reply({ on: true, items: Array.isArray(list) ? list.map(x => ({ id: x.id, kind: x.kind })) : null });
  });
})();
