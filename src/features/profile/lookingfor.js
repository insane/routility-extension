(function () {
  'use strict';

  const { el, formatNumber, formatUSD, request, valueTag, shows } = window.RoUtilityUI;
  const { lt, ltn, LT } = window.RoUtilityI18n;
  const W = window.RoUtilityWindow;
  const showing = shows('Profile');
  const HASH = 'looking-for';
  let settings = {};
  let data = null;
  let asked = false;

  function tile(item) {
    const a = el('a', 'routility-dream-tile routility-lf-tile');
    a.href = `https://www.roblox.com/catalog/${encodeURIComponent(item.id)}`;
    a.target = '_blank';
    a.rel = 'noopener';
    const pic = el('span', 'routility-dream-thumb');
    if (item.thumb) {
      const img = el('img');
      img.alt = '';
      img.loading = 'lazy';
      img.src = item.thumb;
      pic.appendChild(img);
    }
    const cap = el('span', 'routility-dream-cap');
    cap.appendChild(el('span', 'text-label-medium content-emphasis text-overflow', item.name));
    if (showing.value && item.value > 0) cap.appendChild(valueTag(item.value, { tip: false }));
    else if (showing.rap && item.rap > 0) {
      const rap = el('span', 'routility-tm-num');
      rap.append(el('span', 'icon-robux-16x16'), document.createTextNode(formatNumber(item.rap)));
      cap.appendChild(rap);
    }
    if (showing.usd && item.usd > 0) cap.appendChild(el('span', 'text-body-small content-muted', formatUSD(item.usd)));
    a.append(pic, cap);
    return a;
  }

  async function open() {
    if (!data) return;
    const win = W.open(lt('Looking For'), '', 'routility-lf-modal');
    W.setHash(HASH);
    W.displayName().then((name) => { if (win.open && name) win.sub.textContent = lt('What {name} wants in trades', { name }); });
    if (data.tags.length) {
      const row = el('div', 'routility-lf-tags');
      row.append(...data.tags.map(t => window.RoUtilityAds.tag(t)).filter(Boolean));
      win.body.appendChild(row);
    }
    if (data.items.length) {
      const grid = el('div', 'routility-dream-grid');
      grid.append(...data.items.map(tile));
      win.body.appendChild(grid);
    }
    const left = data.total - data.items.length;
    if (left > 0) win.body.appendChild(el('p', 'text-body-medium content-muted margin-none', ltn(left, '{n} more item on routility.io', '{n} more items on routility.io', { n: formatNumber(left) })));
  }

  const entry = { hash: HASH, icon: 'icon-regular-magnifying-glass', label: LT('Looking For'), on: () => settings.lookingFor !== false && !!data, open };

  function load() {
    if (asked || settings.lookingFor === false) return;
    asked = true;
    request({ type: 'playerWants', id: W.userId() }, r => r !== undefined).then((r) => {
      if (!r || !(r.items.length || r.tags.length)) return;
      data = r;
      W.place();
      W.fromHash(entry);
    });
  }

  if (!W.userId()) return;
  chrome.storage.local.get('routilitySettings', (st) => {
    settings = st.routilitySettings || {};
    W.add(entry);
    load();
  });
  chrome.storage.onChanged.addListener((c, area) => {
    if (area !== 'local' || !c.routilitySettings) return;
    settings = c.routilitySettings.newValue || {};
    load();
    W.place();
  });
})();
