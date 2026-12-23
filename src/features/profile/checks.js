(function () {
  'use strict';

  if (window.RoUtilityChecks) return;
  const { el, onFrame, request } = window.RoUtilityUI;
  const { lt } = window.RoUtilityI18n;

  const PROGRAMS = { 1200769: 'Official Group of Roblox', 4199740: 'Roblox Video Star', 2868472: 'Roblox Intern', 12051064: 'Community Feedback Program', 309577991: 'Community Safety Council' };
  const BAR = { verified: { visits: 10000000, followers: 10000 }, other: { visits: 100000000, followers: 0 } };
  const KNOWN = { 261: 'staff', 3525918505: 'known' };
  const MARKS_KEY = 'routilityCheckMarks';
  const PROGRAMS_KEY = 'routilityCheckPrograms';
  const DAY = 24 * 60 * 60 * 1000;
  const STAR_GROUP = '4199740';
  const STAR_SPOTS = [
    ['#friends-web-app li.avatar-card, .routility-friends-grid li.avatar-card, li.routility-rf-card', '.avatar-name-container'],
    ['article.player-search-card', '.player-search-card-name'],
    ['.routility-classic-people .friend, .routility-modern-friend', '.routility-friend-name-row'],
  ];

  let opts = null;
  let path = '';
  let marks = null;
  let observer = null;
  let programs = null;
  let stars = null;
  const starHits = new Set();
  let saveTimer = 0;
  let asking = '';

  const store = (keys) => new Promise(r => chrome.storage.local.get(keys, r));

  async function json(url) {
    for (let i = 0; i < 4; i++) {
      try {
        const r = await fetch(url, { credentials: 'include' });
        if (r.status === 429 || r.status >= 500) {
          await new Promise(res => setTimeout(res, 1500 * 2 ** i));
          continue;
        }
        return r.ok ? await r.json() : null;
      } catch {
        break;
      }
    }
    throw new Error('busy');
  }

  function tip(m) {
    if (m.r === 'program') return lt('Protected: {program}', { program: PROGRAMS[m.v] || '' });
    if (m.r === 'game') return lt('Protected: owns {game}', { game: m.v });
    if (m.r === 'known' || m.r === 'followers' || m.r === 'name') return lt('Protected account');
    if (m.r === 'staff') return lt('Protected: former Roblox staff');
    return '';
  }

  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      const ids = Object.keys(marks);
      if (ids.length > 3000) ids.sort((a, b) => marks[a].at - marks[b].at).slice(0, ids.length - 3000).forEach(id => delete marks[id]);
      chrome.storage.local.set({ [MARKS_KEY]: marks });
    }, 800);
  }

  function setMark(id, m) {
    marks[id] = Object.assign({ at: Date.now() }, m);
    if (asking === id) asking = '';
    save();
    if (observer) paint();
  }

  function loadPrograms() {
    if (programs) return programs;
    programs = (async () => {
      const st = (await store(PROGRAMS_KEY))[PROGRAMS_KEY];
      if (st && Date.now() - st.at < DAY / 2 && st.stars) return st;
      const stars = {};
      let cursor = '';
      let whole = false;
      for (let page = 0; page < 30; page++) {
        const d = await json(`https://groups.roblox.com/v1/groups/${STAR_GROUP}/users?limit=100&sortOrder=Asc${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`).catch(() => null);
        if (!d || !Array.isArray(d.data)) break;
        for (const u of d.data) if (u.user) stars[u.user.userId] = 1;
        cursor = d.nextPageCursor;
        whole = !cursor || page === 29;
        if (!cursor) break;
      }
      if (!whole) {
        setTimeout(() => { programs = null; }, 60000);
        return { stars, partial: true };
      }
      const out = { at: Date.now(), stars };
      chrome.storage.local.set({ [PROGRAMS_KEY]: out });
      return out;
    })().catch(() => {
      setTimeout(() => { programs = null; }, 60000);
      return { stars: {}, partial: true };
    });
    return programs;
  }

  const top = (pages, bar) => {
    let best = null;
    for (const p of pages) for (const g of (p && p.data) || []) if (!best || (g.placeVisits || 0) > (best.placeVisits || 0)) best = g;
    return best && best.placeVisits >= bar ? { k: 'gold', r: 'game', v: best.name, deep: 1 } : null;
  };

  function ownGames(id, bar) {
    return json(`https://games.roblox.com/v2/users/${id}/games?accessFilter=2&limit=50&sortOrder=Desc`).then(p => top([p], bar));
  }

  async function groupGames(id, rolesP, bar) {
    const roles = await (rolesP || json(`https://groups.roblox.com/v2/users/${id}/groups/roles`));
    const owned = ((roles && roles.data) || []).filter(g => g.role && g.role.rank === 255).sort((a, b) => (b.group.memberCount || 0) - (a.group.memberCount || 0)).map(g => g.group.id).slice(0, 5);
    const pages = await Promise.allSettled(owned.map(g => json(`https://games.roblox.com/v2/groups/${g}/gamesV2?accessFilter=2&limit=50&sortOrder=Desc`)));
    const best = top(pages.map(p => p.value), bar);
    if (!best && pages.some(p => p.status === 'rejected')) throw new Error('busy');
    return best;
  }

  function followers(id, bar) {
    return json(`https://friends.roblox.com/v1/users/${id}/followers/count`).then(d => d && d.count >= bar ? { k: 'gold', r: 'followers', v: d.count, deep: 1 } : null);
  }

  function first(list) {
    return new Promise((resolve, reject) => {
      let left = list.length;
      let failed = false;
      const done = () => {
        if (--left > 0) return;
        if (failed) reject(new Error('busy'));
        else resolve({ k: '', deep: 1 });
      };
      for (const p of list) p.then(m => (m ? resolve(m) : done()), () => { failed = true; done(); });
    });
  }

  async function nameAsk(me, value) {
    for (let i = 0; i < 3; i++) {
      const r = await fetch(`https://users.roblox.com/v1/users/${me}/display-names/validate?displayName=${encodeURIComponent(value)}`, { credentials: 'include' });
      if (r.status === 429 || r.status >= 500) {
        await new Promise(res => setTimeout(res, 1500 * 2 ** i));
        continue;
      }
      const j = await r.json().catch(() => null);
      if (r.ok) return 0;
      const code = j && j.errors && j.errors[0] && j.errors[0].code;
      return typeof code === 'number' ? code : null;
    }
    return null;
  }

  async function nameTest(name) {
    const me = document.querySelector('meta[name="user-data"]')?.dataset.userid;
    if (!me || !name || name.length > 20) return null;
    try {
      const full = await nameAsk(me, name);
      if (full === null) return null;
      if (full !== 4) return false;
      const near = await nameAsk(me, name.length < 20 ? name + '7' : name.slice(0, 19) + '7');
      return near === null ? null : near === 0;
    } catch {
      return null;
    }
  }

  async function userCheck(id, rolesP, user) {
    const named = await nameTest(user && user.name);
    if (named) return { k: 'gold', r: 'name', deep: 1 };
    if (named === false) return { k: '', deep: 1 };
    return deepCheck(id, rolesP, !!(user && user.hasVerifiedBadge));
  }

  function deepCheck(id, rolesP, verified) {
    const bar = verified ? BAR.verified : BAR.other;
    return first([
      ownGames(id, bar.visits),
      groupGames(id, rolesP, bar.visits),
      bar.followers ? followers(id, bar.followers) : Promise.resolve(null),
    ]);
  }

  async function pageUser(id) {
    if (KNOWN[id]) return setMark(id, { k: 'gold', r: KNOWN[id], deep: 1 });
    if (marks[id] && Date.now() - marks[id].at < DAY && marks[id].deep) return;
    if (asking === id) return;
    asking = id;
    const rolesP = json(`https://groups.roblox.com/v2/users/${id}/groups/roles`);
    const official = id === '1' ? Promise.resolve({ k: 'grey', r: 'roblox', deep: 1 }) : request({ type: 'robloxAdmins', ids: [id] }, r => r && Array.isArray(r.admins)).then((r) => {
      if (!r || !Array.isArray(r.admins)) throw new Error('busy');
      return r.admins.map(String).includes(id) ? { k: 'grey', r: 'admin', deep: 1 } : null;
    });
    const isOfficial = official.catch(() => null);
    const program = rolesP.then(r => {
      const g = ((r && r.data) || []).find(x => PROGRAMS[x.group.id]);
      return g ? { k: 'gold', r: 'program', v: String(g.group.id), deep: 1 } : null;
    });
    const inProgram = program.catch(() => null);
    const big = json(`https://users.roblox.com/v1/users/${id}`).then(u => userCheck(id, rolesP, u)).then(m => m.k ? m : null);
    let m = null;
    try {
      m = await first([official, program.then(async g => g && !(await isOfficial) ? g : null), big.then(async b => b && !(await isOfficial) && !(await inProgram) ? b : null)]);
    } catch {
      if (asking === id) asking = '';
      return;
    }
    setMark(id, m);
  }

  function userOf(node) {
    const read = (a) => { const m = a && (a.getAttribute('href') || '').match(/\/users\/(\d+)\//); return m ? m[1] : ''; };
    const own = read(node.closest('a[href*="/users/"]'));
    if (own) return own;
    const card = node.closest('.avatar-name-container, .player-search-card-name, li, article');
    return card ? read(card.querySelector('a[href*="/users/"]')) || ((card.dataset.testid || '').match(/^player-card-(\d+)$/) || [])[1] || '' : '';
  }

  function placeProtected(box, m, after) {
    let own = box.querySelector(':scope > .routility-protected');
    if (!m) return own?.remove();
    if (!own) {
      own = el('span', 'routility-injected routility-protected grow-0 shrink-0 basis-auto icon icon-regular-shield-check size-[var(--icon-size-large)] content-system-contrast');
      own.setAttribute('role', 'img');
    }
    if (own.dataset.rtTip !== tip(m)) {
      own.dataset.rtTip = tip(m);
      own.setAttribute('aria-label', own.dataset.rtTip);
    }
    if (after) {
      if (after.nextElementSibling !== own) after.after(own);
    } else if (own.parentElement !== box) box.insertBefore(own, box.querySelector(':scope > .routility-user-badge, :scope > .routility-name-holder'));
  }

  function placeAdmin(box, on) {
    const own = box.querySelector(':scope > .routility-admin-made');
    if (!on) return own?.remove();
    if (own) return;
    const icon = el('span', 'routility-injected routility-admin-made grow-0 shrink-0 basis-auto icon icon-filled-tilt size-[var(--icon-size-large)] content-system-contrast');
    icon.setAttribute('role', 'img');
    icon.setAttribute('aria-label', lt('Roblox admin'));
    const shield = box.querySelector(':scope > .routility-protected');
    if (shield) shield.after(icon);
    else box.insertBefore(icon, box.querySelector(':scope > .routility-user-badge, :scope > .routility-name-holder'));
  }

  function profileName() {
    const name = document.querySelector('#profile-header-title-container-name');
    return name && name.textContent.trim() ? name : null;
  }

  function run() {
    const page = path.match(/^\/users\/(\d+)\/profile\/?$/i);
    if (!page) return;
    const m = marks[page[1]];
    const raw = m && Date.now() - m.at < DAY && m.deep ? m : null;
    const classic = document.querySelector('.routility-classic .routility-name-badges');
    const name = profileName();
    for (const scope of [classic, name && name.parentElement]) {
      if (!scope) continue;
      const blue = [...scope.querySelectorAll('.icon-filled-verified-backplate')].map(p => {
        let n = p;
        while (n.parentElement !== scope) n = n.parentElement;
        return n;
      });
      placeProtected(scope, raw && raw.k === 'gold' && opts.gold ? raw : null, blue[blue.length - 1] || (scope === classic ? null : name));
      placeAdmin(scope, opts.admin && !blue.length && !!raw && raw.k === 'grey' && !scope.querySelector('.icon-filled-tilt:not(.routility-admin-made)'));
    }
  }

  function starMark() {
    const b = el('span', 'routility-injected routility-star-badge');
    b.setAttribute('role', 'img');
    b.setAttribute('aria-label', lt('Roblox Star Creator'));
    b.dataset.rtTip = lt('Roblox Star Creator');
    return b;
  }

  function starBox(box, on) {
    if (!box) return;
    const mark = box.querySelector(':scope > .routility-star-badge');
    if (!on) return mark?.remove();
    const before = box.querySelector(':scope > .routility-user-badge');
    if (mark && (before ? mark.nextElementSibling === before : mark === box.lastElementChild)) return;
    box.insertBefore(mark || starMark(), before);
  }

  function runStars() {
    if (!opts.star) return;
    const isStar = (id) => starHits.has(id) || !!(stars && stars[id]);
    for (const [card, slot] of STAR_SPOTS) {
      for (const li of document.querySelectorAll(card)) {
        const box = li.querySelector(slot);
        const id = box && userOf(box);
        if (id && (stars || starHits.has(id))) starBox(box, isStar(id));
      }
    }
    const me = document.querySelector('meta[name="user-data"]')?.dataset.userid;
    if (me && (stars || starHits.has(me))) {
      const on = isStar(me);
      starBox(document.querySelector('.age-bracket-label > a'), on);
      for (const a of document.querySelectorAll(`nav a[href*="/users/${me}/profile"]`)) starBox(a.querySelector('span.flex.gap-xsmall.items-center'), on);
    }
    const page = path.match(/^\/users\/(\d+)\/profile\/?$/i);
    if (!page) return;
    if (!stars && !starHits.has(page[1])) return;
    const on = isStar(page[1]);
    const classic = document.querySelector('.routility-classic .routility-name-badges');
    if (classic) starBox(classic, on);
    const name = profileName();
    if (name && name.parentElement) {
      const box = [...name.parentElement.children].find(c => c !== name && !c.classList.contains('routility-star-badge') && (c.classList.contains('routility-name-holder') || !c.classList.contains('routility-injected')));
      if (box) {
        name.parentElement.querySelector(':scope > .routility-star-badge')?.remove();
        starBox(box, on);
      } else if (on && !name.parentElement.querySelector(':scope > .routility-star-badge')) name.after(starMark());
      else if (!on) name.parentElement.querySelector(':scope > .routility-star-badge')?.remove();
    }
  }

  function draw() {
    if (!opts) return;
    if (marks && (opts.gold || opts.admin)) run();
    runStars();
  }

  const paint = onFrame(draw);

  function teardown() {
    asking = '';
  }

  async function setup(p, settings) {
    path = p;
    opts = { gold: settings.goldCheck !== false, admin: settings.adminBadge !== false, star: settings.starCreator !== false };
    const starPage = path.match(/^\/users\/(\d+)\/profile\/?$/i);
    if (!opts.star) document.querySelectorAll('.routility-star-badge').forEach(n => n.remove());
    else if (!stars) {
      if (starPage) {
        const id = starPage[1];
        json(`https://groups.roblox.com/v2/users/${id}/groups/roles`).then(r => {
          if (((r && r.data) || []).some(x => String(x.group.id) === STAR_GROUP)) {
            starHits.add(id);
            paint();
          }
        }, () => {});
      }
      loadPrograms().then((p) => {
        if (p.partial) Object.keys(p.stars).forEach(id => starHits.add(id));
        else stars = p.stars || {};
        paint();
      });
    }
    if (!opts.gold) document.querySelectorAll('.routility-protected').forEach(n => n.remove());
    if (!opts.admin) document.querySelectorAll('.routility-admin-made').forEach(n => n.remove());
    if (!opts.gold && !opts.admin) {
      if (!opts.star) {
        observer?.disconnect();
        observer = null;
        return;
      }
      if (!observer) {
        observer = new MutationObserver(paint);
        observer.observe(document.body, { childList: true, subtree: true });
      }
      paint();
      return;
    }
    const page = path.match(/^\/users\/(\d+)\/profile\/?$/i);
    if (!marks) marks = (await store(MARKS_KEY))[MARKS_KEY] || {};
    if (page) pageUser(page[1]);
    if (!observer) {
      observer = new MutationObserver(paint);
      observer.observe(document.body, { childList: true, subtree: true });
    }
    paint();
  }

  window.RoUtilityChecks = { setup, teardown };
})();
