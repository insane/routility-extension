(function () {
  'use strict';

  if (location.hostname !== 'www.roblox.com') return;
  const { el, onFrame } = window.RoUtilityUI;
  const { lt } = window.RoUtilityI18n;
  const FLAG = 'routilityVerifiedOnly';
  let on = false;
  let observer = null;

  const onCatalog = () => /^\/catalog\/?$/i.test(location.pathname);
  const active = () => {
    try { return localStorage.getItem(FLAG) === '1'; } catch { return false; }
  };
  const setActive = (v) => {
    try { if (v) localStorage.setItem(FLAG, '1'); else localStorage.removeItem(FLAG); } catch {}
  };

  function paint(btn) {
    const v = active();
    btn.classList.toggle('selected', v);
    btn.classList.toggle('btn-primary-md', v);
    btn.classList.toggle('btn-secondary-md', !v);
    btn.setAttribute('aria-pressed', String(v));
  }

  function place() {
    const bar = document.querySelector('.catalog-search-options-top-bar');
    const mine = document.querySelector('.routility-verified-filter');
    if (!on || !onCatalog() || !bar) {
      if (mine && (!on || !onCatalog())) mine.remove();
      return;
    }
    if (mine && mine.parentElement === bar && bar.lastElementChild === mine) return paint(mine.firstElementChild);
    const box = mine || el('div', 'routility-injected routility-verified-filter');
    if (!mine) {
      const btn = el('button', 'filter-select btn-secondary-md btn-min-width');
      btn.type = 'button';
      btn.appendChild(el('span', 'filter-display-text', lt('Verified')));
      btn.addEventListener('click', () => {
        setActive(!active());
        paint(btn);
        location.reload();
      });
      box.appendChild(btn);
    }
    bar.appendChild(box);
    paint(box.firstElementChild);
  }

  function start() {
    if (observer) return;
    observer = new MutationObserver(onFrame(place));
    observer.observe(document.querySelector('#content') || document.body, { childList: true, subtree: true });
    place();
  }

  const apply = (settings) => {
    on = (settings || {}).catalogVerified !== false;
    if (!on) setActive(false);
    if (on) start();
    place();
  };

  chrome.storage.local.get('routilitySettings', (st) => apply(st.routilitySettings));
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.routilitySettings) apply(changes.routilitySettings.newValue);
  });
})();
