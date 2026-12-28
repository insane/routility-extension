(function () {
  'use strict';

  const { el, onFrame, request, json } = window.RoUtilityUI;
  const { lt } = window.RoUtilityI18n;
  const W = window.RoUtilityWindow;
  const TYPES = new Set([1, 2, 8, 11, 12, 13, 17, 18, 19, 27, 28, 29, 30, 31, 41, 42, 43, 44, 45, 46, 47, 57, 58, 64, 65, 66, 67, 68, 69, 70, 71, 72, 76, 77, 79, 88, 89, 90]);
  const LABELS = {
    'Shirt template': () => lt('Shirt template'),
    'Pants template': () => lt('Pants template'),
    'T-shirt picture': () => lt('T-shirt picture'),
    Texture: () => lt('Texture'),
    Picture: () => lt('Picture'),
    'Original picture': () => lt('Original picture'),
    Effect: () => lt('Effect'),
  };
  const flat = (f) => f.width === 1 && f.height === 1;
  let st = null;

  async function itemPicture(s) {
    const url = s.bundle
      ? `https://thumbnails.roblox.com/v1/bundles/thumbnails?bundleIds=${s.id}&size=420x420&format=Png`
      : `https://thumbnails.roblox.com/v1/assets?assetIds=${s.id}&size=420x420&format=Png`;
    const d = await json(url).catch(() => null);
    const src = d && d.data && d.data[0] && d.data[0].imageUrl;
    return typeof src === 'string' && /^https:\/\/[a-z0-9.-]+\.rbxcdn\.com\//.test(src) ? src : '';
  }

  function tile(file, name, urls, save) {
    const card = el('figure', 'routility-tpl-tile');
    const box = el('div', 'routility-tpl-pic');
    const img = el('img');
    const url = URL.createObjectURL(file.blob);
    urls.push(url);
    img.src = url;
    img.alt = LABELS[file.label]();
    box.appendChild(img);
    const foot = el('figcaption', 'routility-tpl-foot');
    const words = el('div', 'routility-tpl-words');
    if (file.part) words.appendChild(el('span', 'text-label-medium content-emphasis routility-tpl-part', file.part));
    words.appendChild(el('span', 'text-body-medium content-default', flat(file) ? lt('One flat color, no template') : `${LABELS[file.label]()}, ${file.width} x ${file.height}`));
    foot.appendChild(words);
    if (!flat(file)) foot.appendChild(W.button(lt('Save'), () => save(file, name + (file.part ? ' ' + file.part : ''))));
    card.append(box, foot);
    return card;
  }

  function skeleton() {
    const card = el('div', 'routility-tpl-tile');
    card.append(el('div', 'routility-tpl-pic routility-sk'), el('div', 'routility-sk routility-tpl-skline'));
    return card;
  }

  async function message(win, s, why, again) {
    const words = { locked: lt('Roblox doesn’t share this file'), none: lt('This item has no template'), flat: lt('One flat color, no template'), failed: lt('Couldn’t load it, try again') }[why];
    const box = el('div', 'routility-tpl-msg');
    const text = el('p', 'text-body-medium content-default', words);
    box.appendChild(text);
    if (why === 'failed') box.appendChild(W.button(lt('Try again'), again));
    win.body.replaceChildren(box);
    if (why === 'failed') return;
    const src = await itemPicture(s);
    if (!src || !win.open || !box.isConnected) return;
    const img = el('img', 'routility-tpl-thumb');
    img.src = src;
    img.alt = '';
    box.prepend(img);
  }

  async function open(s) {
    const name = document.querySelector('.item-details-info-header h1, #item-container h1')?.textContent.trim() || '';
    const win = W.open(lt('Template'), name, 'routility-tpl-modal');
    const urls = [];
    win.onClose = () => urls.forEach(u => URL.revokeObjectURL(u));
    const load = async () => {
      const wait = skeleton();
      const grid = el('div', 'routility-tpl-grid');
      grid.appendChild(wait);
      win.body.replaceChildren(grid);
      const files = [];
      const whys = new Set();
      try {
        const lib = await import(chrome.runtime.getURL('src/preview/template.js'));
        for (const part of s.parts) {
          const r = await lib.getTemplates(part.id);
          if (!win.open) return;
          if (!r.ok) { whys.add(r.why); continue; }
          for (const f of r.files) {
            if (files.some(x => x.id === f.id)) continue;
            if (part.name) f.part = part.name;
            files.push(f);
            grid.insertBefore(tile(f, name, urls, lib.saveTemplate), wait);
          }
          grid.classList.toggle('routility-tpl-many', files.length > 1);
        }
      } catch {
        whys.add('failed');
      }
      if (!win.open) return;
      wait.remove();
      if (files.some(f => !flat(f))) return;
      message(win, s, files.length ? 'flat' : whys.has('failed') ? 'failed' : whys.has('locked') ? 'locked' : 'none', load);
    };
    load();
  }

  function build(s) {
    const row = el('div', 'clearfix item-info-row-container routility-injected routility-tpl-row');
    row.appendChild(el('div', 'font-header-1 text-subheader text-label text-overflow row-label', lt('Template')));
    const value = el('span', 'font-body text');
    const link = el('a', 'text-link routility-tpl-link');
    link.href = '#';
    link.setAttribute('role', 'button');
    const icon = el('span', 'routility-tpl-icon');
    icon.setAttribute('aria-hidden', 'true');
    link.append(icon, el('span', null, lt('View and save')));
    link.addEventListener('click', (e) => { e.preventDefault(); open(s); });
    value.appendChild(link);
    row.appendChild(value);
    return row;
  }

  function place() {
    const s = st;
    const details = s && s.parts && document.querySelector('#item-details');
    if (!details || !details.querySelector(':scope > .item-info-row-container:not(.routility-injected)')) return;
    window.RoUtilityUI.rowGate(() => {
      if (st !== s || !details.isConnected) return;
      const had = details.querySelector(':scope > .routility-tpl-row');
      const last = details.querySelector(':scope > .toggle-target.item-info-row-container');
      if (had && (!last || had.nextElementSibling === last)) return;
      const row = had || build(s);
      if (last) last.before(row);
      else [...details.querySelectorAll(':scope > .item-info-row-container')].pop().after(row);
      if (!had && !document.hidden) row.classList.add('routility-reveal');
    });
  }

  function watch(s) {
    s.observer = new MutationObserver(onFrame(place));
    s.observer.observe(document.querySelector('#content') || document.body, { childList: true, subtree: true });
    place();
  }

  function setup(itemId) {
    teardown();
    const s = st = { id: String(itemId), parts: null };
    window.RoUtilityUI.rowGate.wait(Promise.race([ready(s), new Promise(r => setTimeout(r, 1200))]));
  }

  async function ready(s) {
    const key = 'routilityAssetType:' + s.id;
    let type = Number(sessionStorage.getItem(key)) || 0;
    if (!type) {
      const res = await request({ type: 'assetFile', id: s.id }, r => r && typeof r.status === 'number');
      if (st !== s) return;
      if (res && res.status === 200) {
        type = res.assetTypeId;
        try { sessionStorage.setItem(key, String(type)); } catch {}
      } else {
        const d = await json(`https://economy.roblox.com/v2/assets/${s.id}/details`).catch(() => null);
        type = Number(d && d.AssetTypeId) || 0;
      }
    }
    if (st !== s || !TYPES.has(type)) return;
    s.parts = [{ id: s.id }];
    watch(s);
  }

  async function setupBundle(bundleId) {
    teardown();
    const s = st = { id: String(bundleId), bundle: true, parts: null };
    const [d, classic] = await Promise.all([
      json(`https://catalog.roblox.com/v1/bundles/${s.id}/details`).catch(() => null),
      request({ type: 'classicFace', bundle: s.id }),
    ]);
    if (st !== s || !d) return;
    const parts = (d.items || [])
      .filter(i => i && i.type === 'Asset' && /^\d+$/.test(String(i.id)) && TYPES.has(Number(i.assetType)))
      .map(i => ({ id: String(i.id), name: String(i.name || '') }));
    if (classic && /^\d+$/.test(String(classic.face || '')) && !parts.some(p => p.id === String(classic.face))) parts.unshift({ id: String(classic.face), name: lt('Classic face') });
    if (!parts.length) return;
    s.parts = parts;
    watch(s);
  }

  function teardown() {
    if (!st) return;
    st.observer?.disconnect();
    st = null;
    document.querySelectorAll('.routility-tpl-row').forEach(n => n.remove());
    document.querySelector('.routility-tpl-modal .routility-modal-close')?.click();
  }

  window.RoUtilityItemTemplate = { setup, setupBundle, teardown };
})();
