(function () {
  'use strict';

  const { lt } = window.RoUtilityI18n;
  const WEARABLE = new Set([2, 8, 11, 12, 17, 18, 19, 27, 28, 29, 30, 31, 41, 42, 43, 44, 45, 46, 47, 48, 50, 51, 52, 53, 54, 55, 56, 57, 58, 61, 64, 65, 66, 67, 68, 69, 70, 71, 72, 76, 77, 78, 79]);
  const IN_GAME = new Set([2, 8, 11, 12, 17, 18, 27, 28, 29, 30, 31, 41, 42, 43, 44, 45, 46, 47, 57, 58, 64, 65, 66, 67, 68, 69, 70, 71, 72, 76, 77, 79]);
  const GAME_PLACE = '124649447209956';
  let st = null;

  function gameJoin(s) {
    return { placeId: GAME_PLACE, launchData: JSON.stringify(s.items ? { v: 1, b: [Number(s.itemId)] } : { v: 1, a: [Number(s.itemId)] }) };
  }

  function placeGame(box, model) {
    const s = st;
    if (!s.opts.game || box.querySelector('.routility-ig-btn') || !(s.items || IN_GAME.has(s.type))) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = (model ? model.className : 'btn-control btn-control-md') + ' routility-injected routility-ig-btn';
    b.textContent = lt('Try In-Game');
    b.dataset.rtTip = lt('Opens Avatar Sandbox with this on your avatar');
    b.addEventListener('click', () => window.RoUtilityTryOn.launch(gameJoin(s)));
    box.appendChild(b);
    combine(box, b);
  }

  function combine(box, game) {
    const native = [...box.querySelectorAll(':scope > button:not(.routility-injected)')];
    if (native.length < 2 || box.querySelector('.routility-try-wrap')) return;
    const tryOn = native[0];
    const wrap = document.createElement('div');
    wrap.className = 'routility-injected routility-try-wrap';
    const main = document.createElement('button');
    main.type = 'button';
    main.className = tryOn.className + ' routility-try-btn';
    main.setAttribute('aria-haspopup', 'menu');
    main.setAttribute('aria-expanded', 'false');
    const label = document.createElement('span');
    const caret = document.createElement('span');
    caret.className = 'icon-down-16x16 routility-try-caret';
    main.append(label, caret);
    const menu = document.createElement('ul');
    menu.className = 'dropdown-menu routility-try-menu';
    menu.setAttribute('role', 'menu');
    menu.hidden = true;
    const option = (text, run) => {
      const li = document.createElement('li');
      const o = document.createElement('button');
      o.type = 'button';
      o.setAttribute('role', 'menuitem');
      o.textContent = text;
      o.addEventListener('click', () => { close(); run(); });
      li.appendChild(o);
      menu.appendChild(li);
      return o;
    };
    const onOpt = option('', () => tryOn.click());
    option(lt('Try In-Game'), () => game.click());
    const sync = () => {
      label.textContent = tryOn.textContent.trim();
      onOpt.textContent = tryOn.textContent.trim();
    };
    sync();
    new MutationObserver(sync).observe(tryOn, { childList: true, characterData: true, subtree: true });
    const outside = (e) => { if (!wrap.contains(e.target)) close(); };
    const keys = (e) => { if (e.key === 'Escape') { close(); main.focus({ preventScroll: true }); } };
    function close() {
      if (menu.hidden) return;
      menu.hidden = true;
      main.setAttribute('aria-expanded', 'false');
      document.removeEventListener('click', outside, true);
      document.removeEventListener('keydown', keys, true);
    }
    main.addEventListener('click', () => {
      if (!menu.hidden) return close();
      menu.hidden = false;
      main.setAttribute('aria-expanded', 'true');
      document.addEventListener('click', outside, true);
      document.addEventListener('keydown', keys, true);
    });
    wrap.append(main, menu);
    tryOn.classList.add('routility-try-hidden');
    game.classList.add('routility-try-hidden');
    tryOn.before(wrap);
  }

  function place() {
    const s = st;
    if (!s || !(s.type || s.items)) return;
    const box = document.querySelector('.item-details-thumbnail-container .thumbnail-button-container');
    if (!box) return;
    const model = [...box.querySelectorAll('button')].find(x => !x.classList.contains('routility-injected'));
    placeGame(box, model);
    if (!s.opts.preview || s.noFile || box.querySelector('.routility-pv-btn')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = (model ? model.className.replace(/\s*routility-try-hidden/g, '') : 'btn-control btn-control-md') + ' routility-injected routility-pv-btn';
    b.textContent = lt('Preview');
    let warmed = false;
    b.addEventListener('pointerenter', () => {
      if (warmed) return;
      warmed = true;
      Promise.all([import(chrome.runtime.getURL('src/preview/ui.js')), import(chrome.runtime.getURL('src/preview/mesh.js'))])
        .then(([ui]) => ui.warm(s.items ? { items: s.items } : { id: s.itemId, type: s.type }))
        .catch(() => {});
    });
    b.addEventListener('click', async () => {
      if (b.disabled) return;
      b.disabled = true;
      const slow = setTimeout(() => { b.textContent = lt('Loading…'); }, 250);
      try {
        const ui = await import(chrome.runtime.getURL('src/preview/ui.js'));
        await import(chrome.runtime.getURL('src/preview/mesh.js'));
        const host = document.querySelector('.item-details-thumbnail-container');
        const name = document.querySelector('.item-details-info-header h1, #item-container h1')?.textContent.trim() || '';
        if (host) ui.open(host, s.items ? { items: s.items, name } : { id: s.itemId, type: s.type, name });
        b.textContent = lt('Preview');
      } catch {
        b.textContent = lt('Preview Didn’t Load');
        setTimeout(() => { b.textContent = lt('Preview'); }, 2500);
      } finally {
        clearTimeout(slow);
        b.disabled = false;
      }
    });
    box.insertBefore(b, box.firstChild);
  }

  async function detailsType(id) {
    try {
      const r = await fetch(`https://economy.roblox.com/v2/assets/${id}/details`, { credentials: 'include' });
      const d = r.ok ? await r.json() : null;
      return Number(d && d.AssetTypeId) || 0;
    } catch {
      return 0;
    }
  }

  async function setup(itemId, opts = { preview: true, game: true }) {
    teardown();
    const s = st = { itemId: String(itemId), type: 0, opts };
    const key = 'routilityAssetType:' + s.itemId;
    let type = Number(sessionStorage.getItem(key)) || 0;
    if (!type) {
      const res = await window.RoUtilityUI.request({ type: 'assetFile', id: s.itemId }, r => r && typeof r.status === 'number');
      if (st !== s) return;
      if (res && res.status === 200) {
        type = res.assetTypeId;
        try { sessionStorage.setItem(key, String(type)); } catch {}
      } else if (opts.game) {
        type = await detailsType(s.itemId);
        if (st !== s) return;
        s.noFile = true;
      }
    }
    if (st !== s || !WEARABLE.has(type)) return;
    s.type = type;
    s.observer = new MutationObserver(window.RoUtilityUI.onFrame(place));
    s.observer.observe(document.querySelector('#content') || document.body, { childList: true, subtree: true });
    place();
  }

  async function setupBundle(bundleId, opts = { preview: true, game: true }) {
    teardown();
    const s = st = { itemId: String(bundleId), type: 0, opts };
    let d = null;
    try {
      const r = await fetch(`https://catalog.roblox.com/v1/bundles/${s.itemId}/details`, { credentials: 'include' });
      d = r.ok ? await r.json() : null;
    } catch {}
    if (st !== s || !d) return;
    const items = (d.items || [])
      .filter(i => i && i.type === 'Asset' && /^\d+$/.test(String(i.id)) && WEARABLE.has(Number(i.assetType)))
      .map(i => ({ id: String(i.id), type: Number(i.assetType), name: String(i.name || '') }));
    if (!items.length) return;
    s.items = items;
    s.observer = new MutationObserver(window.RoUtilityUI.onFrame(place));
    s.observer.observe(document.querySelector('#content') || document.body, { childList: true, subtree: true });
    place();
  }

  function teardown() {
    if (!st) return;
    st.observer?.disconnect();
    st = null;
    if (document.querySelector('.routility-pv')) import(chrome.runtime.getURL('src/preview/ui.js')).then(ui => ui.close()).catch(() => {});
    document.querySelectorAll('.routility-pv-btn, .routility-pv, .routility-ig-btn, .routility-try-wrap').forEach(n => n.remove());
    document.querySelectorAll('.routility-try-hidden').forEach(n => n.classList.remove('routility-try-hidden'));
  }

  const keepAsked = new Set();
  window.addEventListener('message', (e) => {
    if (e.source !== window || !e.data || e.data.type !== 'routility-tryon-keep' || typeof e.data.id !== 'string' || keepAsked.has(e.data.id)) return;
    const id = e.data.id;
    keepAsked.add(id);
    const type = st && st.type ? st.type : 0;
    try {
      chrome.storage.local.get('routilitySettings', (s) => {
        window.postMessage({ type: 'routility-tryon-keep-done', id, on: ((s && s.routilitySettings) || {}).tryOnKeepWorn !== false, itemType: type }, location.origin);
      });
    } catch {
      window.postMessage({ type: 'routility-tryon-keep-done', id, on: false }, location.origin);
    }
  });

  function gameItems(assets) {
    const body = (n) => (n >= 27 && n <= 31 ? 1 : 0);
    const list = assets.filter(a => IN_GAME.has(Number(a.type))).sort((x, y) => body(Number(x.type)) - body(Number(y.type)));
    const ids = [];
    for (const a of list) if (JSON.stringify({ v: 1, a: ids.concat(Number(a.id)) }).length <= 200) ids.push(Number(a.id));
    return { ids, total: list.length };
  }

  const launch = (join) => window.postMessage({ type: 'routility-try-game', placeId: join.placeId, launchData: join.launchData }, location.origin);

  window.RoUtilityTryOn = { setup, setupBundle, teardown, launch, gameItems, launchItems: (ids) => launch({ placeId: GAME_PLACE, launchData: JSON.stringify({ v: 1, a: ids }) }) };
})();
