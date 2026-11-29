(function () {
  'use strict';

  if (location.hostname !== 'www.roblox.com') return;
  const { onFrame } = window.RoUtilityUI;
  const { lt } = window.RoUtilityI18n;
  const PATH = /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?users\/(\d+)\/profile/i;
  let on = false;
  let observer = null;
  let current = null;

  function me() {
    return document.querySelector('meta[name="user-data"]')?.dataset.userid || '';
  }

  async function status(userId) {
    const csrf = document.querySelector('meta[name="csrf-token"]')?.dataset.token || '';
    try {
      const r = await fetch('https://apis.roblox.com/profile-platform-api/v1/profiles/get', { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json', 'x-csrf-token': csrf }, body: JSON.stringify({ profileId: String(userId), profileType: 'User', components: [{ component: 'UserProfileHeader' }] }) });
      if (!r.ok) return null;
      const d = await r.json();
      return d?.components?.UserProfileHeader?.viewerRelationship?.trustedFriendStatus || null;
    } catch {
      return null;
    }
  }

  function buttons() {
    return [...document.querySelectorAll('.user-profile-header-info button[id^="user-profile-header-AddTrusted"]')];
  }

  function release() {
    const list = document.querySelectorAll('.routility-trusted-off');
    for (const b of list) b.classList.remove('routility-trusted-off');
    if (list.length) window.dispatchEvent(new Event('routility-trusted-change'));
  }

  function paint() {
    const m = location.pathname.match(PATH);
    if (!on || !m || m[1] === me()) return release();
    const blocked = !!(current && current.userId === m[1] && current.status === 'NotEligible');
    for (const b of buttons()) {
      const hide = blocked || b.disabled || b.getAttribute('aria-disabled') === 'true';
      if (b.classList.contains('routility-trusted-off') !== hide) {
        b.classList.toggle('routility-trusted-off', hide);
        window.dispatchEvent(new Event('routility-trusted-change'));
      }
    }
  }

  async function load() {
    const m = location.pathname.match(PATH);
    if (!on || !m || m[1] === me()) {
      current = null;
      return paint();
    }
    if (current && current.userId === m[1]) return paint();
    if (!buttons().length) return;
    const mine = current = { userId: m[1], status: null };
    const st = await status(m[1]);
    if (current !== mine) return;
    mine.status = st;
    paint();
  }

  function start() {
    if (observer) return;
    observer = new MutationObserver(onFrame(load));
    observer.observe(document.querySelector('#content') || document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled'] });
    load();
  }

  chrome.storage.local.get('routilitySettings', (st) => {
    on = (st.routilitySettings || {}).profileTrusted !== false;
    if (on) start();
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes.routilitySettings) return;
    on = (changes.routilitySettings.newValue || {}).profileTrusted !== false;
    if (on) start();
    else paint();
  });
})();
