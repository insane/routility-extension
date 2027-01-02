(function () {
  'use strict';

  if (location.hostname !== 'www.roblox.com') return;
  const { lt } = window.RoUtilityI18n;
  const BANNERS = ['wide-1.webp', 'wide-2.webp', 'wide-3.webp', 'wide-4.webp'];
  const TALL = ['tall-1.webp', 'tall-2.webp', 'tall-3.webp'];
  const WIDE_PAGES = /^\/(charts|games|discover|catalog|bundles|communities|groups)(\/|$)/i;
  const TALL_PAGES = /^\/(home|charts|games|discover|catalog|bundles|communities|groups)(\/|$)/i;
  const TALL_ROOM = 184;
  const HOME = /^\/home\/?$/i;
  let on = false;
  let wide2020 = false;
  let picked = null;

  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  function ad(kind, w, h) {
    const box = document.createElement('div');
    box.className = `routility-injected routility-old-ad routility-old-ad-${kind}`;
    box.dataset.rtTip = lt('A real Roblox ad from 2016, just for the look');
    const img = new Image(w, h);
    img.alt = '';
    img.src = chrome.runtime.getURL(`assets/ads/${picked[kind]}`);
    box.append(img);
    return box;
  }

  function banner(content) {
    const old = document.querySelector('.routility-old-ad-wide');
    if (!on || !content || !WIDE_PAGES.test(RoUtilityPath())) return old?.remove();
    const beside = !!document.querySelector('.groups-list-sidebar');
    const room = (beside ? content : content.parentElement).clientWidth >= 760;
    if (!room) return old?.remove();
    let box = old;
    if (!box || box.nextElementSibling !== content) {
      old?.remove();
      box = ad('wide', 728, 90);
      content.before(box);
    }
    const left = beside ? Math.round(content.getBoundingClientRect().left - content.parentElement.getBoundingClientRect().left + (content.clientWidth - 728) / 2) + 'px' : '';
    if (box.style.marginLeft !== left) box.style.marginLeft = left;
  }

  function edge(content) {
    let level = [content];
    let right = 0;
    for (let i = 0; i < 7 && level.length; i++) {
      const wide = level.flatMap(n => [...n.children]).map(n => [n, n.getBoundingClientRect()]).filter(([, r]) => r.width > 400 && r.height > 40);
      if (!wide.length) break;
      right = Math.max(...wide.map(([, r]) => r.right));
      if (Math.min(...wide.map(([, r]) => r.width)) < 1000) break;
      level = wide.map(([n]) => n);
    }
    return right;
  }

  function tall(content) {
    const old = document.querySelector('.routility-old-ad-tall');
    if (!on || !content || !TALL_PAGES.test(RoUtilityPath())) return old?.remove();
    const main = edge(content);
    const left = Math.ceil(main) + 12;
    if (!main || document.documentElement.clientWidth - left < TALL_ROOM - 12) return old?.remove();
    const box = old || ad('tall', 160, 600);
    if (!old) document.body.append(box);
    if (box.style.left !== left + 'px') box.style.left = left + 'px';
  }

  function makeRoom() {
    document.documentElement.classList.toggle('routility-ad-room', on && wide2020 && HOME.test(RoUtilityPath()) && document.documentElement.clientWidth >= 1290);
  }

  function run() {
    makeRoom();
    if (!on && !document.querySelector('.routility-old-ad')) return;
    picked ||= { wide: pick(BANNERS), tall: pick(TALL) };
    const content = document.querySelector('.container-main #content, .container-main > .content');
    banner(content);
    tall(content);
  }

  let queued = 0;
  const tick = () => {
    if (queued) return;
    queued = setTimeout(() => {
      queued = 0;
      run();
    }, 200);
  };

  const apply = (s) => {
    on = (s.classicSite === true || s.classicSite2020 === true) && s.oldAds === true;
    wide2020 = s.classicSite2020 === true;
    makeRoom();
    tick();
  };

  chrome.storage.local.get('routilitySettings', (st) => apply(st.routilitySettings || {}));
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.routilitySettings) apply(changes.routilitySettings.newValue || {});
  });
  new MutationObserver(() => { if (on) tick(); }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('resize', () => { if (on) tick(); });
})();
