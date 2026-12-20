(function () {
  'use strict';

  if (window.RoUtilityChecks) return;
  const { el, onFrame, request } = window.RoUtilityUI;
  const { lt } = window.RoUtilityI18n;

  const PROGRAMS = { 1200769: 'Official Group of Roblox', 4199740: 'Roblox Video Star', 2868472: 'Roblox Intern', 12051064: 'Community Feedback Program', 309577991: 'Community Safety Council' };
  const BAR = { verified: { visits: 10000000, followers: 10000 }, other: { visits: 100000000, followers: 0 } };
  const KNOWN = { 261: 'staff', 3525918505: 'known' };
  const COLOR = { gold: '#F5B700', grey: '#8A94A3' };
  const MARKS_KEY = 'routilityCheckMarks';
  const PROGRAMS_KEY = 'routilityCheckPrograms';
  const DAY = 24 * 60 * 60 * 1000;
  const SLOTS = '.avatar-name-container, .player-search-card-name, .routility-search-title';
  const TILE_ROWS = '[data-testid="friends-carousel-tile-labels"] > div:first-child';
  const STAR_GROUP = '4199740';
  const STAR_SPOTS = [
    ['#friends-web-app li.avatar-card, .routility-friends-grid li.avatar-card, li.routility-rf-card', '.avatar-name-container'],
    ['article.player-search-card', '.player-search-card-name'],
    ['.routility-classic-people .friend, .routility-modern-friend', '.routility-friend-name-row'],
  ];

  let opts = null;
  let path = '';
  let marks = null;
  let groupMark;
  let groupFor = '';
  const holdIds = new Set();
  let holdUntil = 0;
  let holdTimer = 0;
  let observer = null;
  let programs = null;
  let stars = null;
  const starHits = new Set();
  let groupLists = null;
  let saveTimer = 0;
  const waiting = new Map();
  let flushTimer = 0;
  const imgs = new Map();

  const svg = (fill) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28" fill="none"><g clip-path="url(#c)"><rect x="5.88818" width="22.89" height="22.89" transform="rotate(15 5.88818 0)" fill="${fill}"/><path fill-rule="evenodd" clip-rule="evenodd" d="M20.543 8.7508L20.549 8.7568C21.15 9.3578 21.15 10.3318 20.549 10.9328L11.817 19.6648L7.45 15.2968C6.85 14.6958 6.85 13.7218 7.45 13.1218L7.457 13.1148C8.058 12.5138 9.031 12.5138 9.633 13.1148L11.817 15.2998L18.367 8.7508C18.968 8.1498 19.942 8.1498 20.543 8.7508Z" fill="white"/></g><defs><clipPath id="c"><rect width="28" height="28" fill="white"/></clipPath></defs></svg>`);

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
        return null;
      }
    }
    throw new Error('busy');
  }

  function tip(m) {
    if (m.r === 'roblox') return lt('Official: run by Roblox');
    if (m.r === 'admin') return lt('Official: Roblox admin');
    if (m.r === 'program') return lt('Protected: {program}', { program: PROGRAMS[m.v] || '' });
    if (m.r === 'game') return lt('Protected: owns {game}', { game: m.v });
    if (m.r === 'known' || m.r === 'followers' || m.r === 'name') return lt('Protected account');
    if (m.r === 'staff') return lt('Protected: former Roblox staff');
    if (m.r === 'licensed') return lt('Licensed: an official brand community on Roblox');
    return '';
  }

  function listed(m) {
    return m && m.k === 'gold' ? null : shown(m);
  }

  function shown(m) {
    if (!m || !m.k) return null;
    if (m.k === 'gold' && !opts.gold) return null;
    if (m.k === 'grey' && !opts.grey) return null;
    return m;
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
    waiting.delete(id);
    save();
    if (observer) paint();
  }

  function loadPrograms() {
    if (programs) return programs;
    programs = (async () => {
      const st = (await store(PROGRAMS_KEY))[PROGRAMS_KEY];
      if (st && Date.now() - st.at < DAY / 2 && st.ids && st.stars) return st;
      const ids = {};
      const stars = {};
      for (const gid of Object.keys(PROGRAMS)) {
        let cursor = '';
        for (let page = 0; page < 30; page++) {
          const d = await json(`https://groups.roblox.com/v1/groups/${gid}/users?limit=100&sortOrder=Asc${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`);
          if (!d || !Array.isArray(d.data)) break;
          for (const u of d.data) {
            if (!u.user) continue;
            if (!ids[u.user.userId]) ids[u.user.userId] = gid;
            if (gid === STAR_GROUP) stars[u.user.userId] = 1;
          }
          cursor = d.nextPageCursor;
          if (!cursor) break;
        }
      }
      const out = { at: Date.now(), ids, stars };
      chrome.storage.local.set({ [PROGRAMS_KEY]: out });
      return out;
    })().catch(() => {
      setTimeout(() => { programs = null; }, 60000);
      return { ids: {}, stars: {} };
    });
    return programs;
  }

  const top = (pages, bar) => {
    let best = null;
    for (const p of pages) for (const g of (p && p.data) || []) if (!best || (g.placeVisits || 0) > (best.placeVisits || 0)) best = g;
    return best && best.placeVisits >= bar ? { k: 'gold', r: 'game', v: best.name, deep: 1 } : null;
  };

  function ownGames(id, bar) {
    return json(`https://games.roblox.com/v2/users/${id}/games?accessFilter=2&limit=50&sortOrder=Desc`).then(p => top([p], bar), () => null);
  }

  async function groupGames(id, rolesP, bar) {
    const roles = await (rolesP || json(`https://groups.roblox.com/v2/users/${id}/groups/roles`));
    const owned = ((roles && roles.data) || []).filter(g => g.role && g.role.rank === 255).sort((a, b) => (b.group.memberCount || 0) - (a.group.memberCount || 0)).map(g => g.group.id).slice(0, 5);
    return top(await Promise.all(owned.map(g => json(`https://games.roblox.com/v2/groups/${g}/gamesV2?accessFilter=2&limit=50&sortOrder=Desc`).catch(() => null))), bar);
  }

  function followers(id, bar) {
    return json(`https://friends.roblox.com/v1/users/${id}/followers/count`).then(d => d && d.count >= bar ? { k: 'gold', r: 'followers', v: d.count, deep: 1 } : null, () => null);
  }

  function first(list) {
    return new Promise(resolve => {
      let left = list.length;
      const done = () => { if (--left === 0) resolve({ k: '', deep: 1 }); };
      for (const p of list) p.then(m => (m ? resolve(m) : done()), done);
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
      groupGames(id, rolesP, bar.visits).catch(() => null),
      bar.followers ? followers(id, bar.followers) : Promise.resolve(null),
    ]);
  }

  async function pageUser(id) {
    if (KNOWN[id]) return setMark(id, { k: 'gold', r: KNOWN[id], deep: 1 });
    if (marks[id] && Date.now() - marks[id].at < DAY && marks[id].deep) return;
    if (waiting.get(id)?.asked) return;
    waiting.set(id, { asked: true });
    const rolesP = json(`https://groups.roblox.com/v2/users/${id}/groups/roles`).catch(() => null);
    const official = id === '1' ? Promise.resolve({ k: 'grey', r: 'roblox', deep: 1 }) : request({ type: 'robloxAdmins', ids: [id] }, r => r && Array.isArray(r.admins)).then(r => r && r.admins.map(String).includes(id) ? { k: 'grey', r: 'admin', deep: 1 } : null, () => null);
    const program = rolesP.then(r => {
      const g = ((r && r.data) || []).find(x => PROGRAMS[x.group.id]);
      return g ? { k: 'gold', r: 'program', v: String(g.group.id), deep: 1 } : null;
    });
    const big = json(`https://users.roblox.com/v1/users/${id}`).catch(() => null).then(u => userCheck(id, rolesP, u)).then(m => m.k ? m : null);
    const m = await first([official, program.then(async g => g && !(await official) ? g : null), big.then(async b => b && !(await official) && !(await program) ? b : null)]);
    setMark(id, m);
  }

  async function flush() {
    flushTimer = 0;
    const batch = [...waiting.entries()].filter(([, w]) => !w.asked).slice(0, 100);
    if (!batch.length) return;
    batch.forEach(([, w]) => { w.asked = true; });
    const ids = batch.map(([id]) => id);
    const [prog, admins] = await Promise.all([
      loadPrograms().then(p => p.ids),
      request({ type: 'robloxAdmins', ids }, r => r && Array.isArray(r.admins)).catch(() => null),
    ]);
    if (!admins) {
      ids.forEach(id => waiting.delete(id));
      return;
    }
    const staff = new Set(admins.admins.map(String));
    for (const [id] of batch) {
      if (id === '1') setMark(id, { k: 'grey', r: 'roblox', deep: 1 });
      else if (staff.has(id)) setMark(id, { k: 'grey', r: 'admin', deep: 1 });
      else if (KNOWN[id]) setMark(id, { k: 'gold', r: KNOWN[id], deep: 1 });
      else if (prog[id]) setMark(id, { k: 'gold', r: 'program', v: prog[id], deep: 1 });
      else setMark(id, { k: '' });
    }
    if (waiting.size) flushTimer = setTimeout(flush, 50);
  }

  function markFor(id, full) {
    const m = marks[id];
    if (m && Date.now() - m.at < DAY && (m.deep || !full)) return m;
    if (waiting.has(id)) return undefined;
    waiting.set(id, { asked: false });
    if (!flushTimer) flushTimer = setTimeout(flush, 50);
    return undefined;
  }

  function userOf(node) {
    const header = node.closest('.routility-classic .profile-header, .routility-classic .header-title, .routility-name-badges') || (document.querySelector('#profile-header-title-container-name')?.parentElement?.contains(node) ? node : null);
    const page = path.match(/^\/users\/(\d+)\/profile\/?$/i);
    if (header && page) return page[1];
    const read = (a) => { const m = a && (a.getAttribute('href') || '').match(/\/users\/(\d+)\//); return m ? m[1] : ''; };
    const own = read(node.closest('a[href*="/users/"]'));
    if (own) return own;
    const card = node.closest('.avatar-name-container, .player-search-card-name, .friend-tile-verified-badge, .profile-header-details-owner-name, li, article');
    return card ? read(card.querySelector('a[href*="/users/"]')) || ((card.dataset.testid || '').match(/^player-card-(\d+)$/) || [])[1] || '' : '';
  }

  function tag(node, m) {
    const kind = 'routility-check-' + m.k;
    if (node.classList.contains(kind) && node.dataset.rtTip === tip(m)) return;
    node.classList.remove('routility-check-gold', 'routility-check-grey');
    node.classList.add('routility-check', kind);
    node.dataset.rtTip = tip(m);
    node.setAttribute('aria-label', node.dataset.rtTip);
  }

  function tipOnPlate(row, plate, m) {
    const tipText = row.dataset.rtTip;
    delete row.dataset.rtTip;
    row.removeAttribute('aria-label');
    for (const part of [plate, plate.nextElementSibling]) {
      if (!part || !part.matches('.icon-filled-verified-backplate, .icon-filled-verified-check')) continue;
      if (m && tipText) part.dataset.rtTip = tipText;
      else delete part.dataset.rtTip;
    }
  }

  function hold(node, on) {
    node.classList.toggle('routility-check-pending', !!on);
    node.classList.toggle('routility-check-ready', !on);
  }

  function release() {
    holdUntil = 0;
    holdIds.clear();
    document.documentElement.classList.remove('routility-check-hold');
    document.querySelectorAll('.routility-check-pending').forEach(n => hold(n, false));
  }

  function waitingOn(id, m) {
    return m === undefined && holdIds.has(id) && Date.now() < holdUntil;
  }

  function untag(node) {
    if (!node.classList.contains('routility-check')) return;
    node.classList.remove('routility-check', 'routility-check-gold', 'routility-check-grey');
    delete node.dataset.rtTip;
  }

  function recolor(img, m) {
    if (!img.dataset.rtSrc) img.dataset.rtSrc = img.getAttribute('src') || '';
    const want = m ? svg(COLOR[m.k]) : img.dataset.rtSrc;
    if (img.getAttribute('src') !== want) img.setAttribute('src', want);
    if (m) img.alt = img.title = tip(m);
  }

  function madeImg(m) {
    const made = el('span', 'routility-injected routility-check-made routility-check-img');
    const pic = el('img');
    pic.alt = '';
    pic.src = svg(COLOR[m.k]);
    made.appendChild(pic);
    tag(made, m);
    return made;
  }

  function madeFont(m, size = 'large') {
    const made = el('span', 'routility-injected routility-check-made relative flex items-center justify-center shrink-0');
    made.append(
      el('span', `grow-0 shrink-0 basis-auto icon icon-filled-verified-backplate size-[var(--icon-size-${size})] content-system-emphasis`),
      el('span', `grow-0 shrink-0 basis-auto icon icon-filled-verified-check size-[var(--icon-size-${size})] absolute`),
    );
    made.lastElementChild.style.color = 'white';
    tag(made, m);
    return made;
  }

  function place(box, m, made, after) {
    let own = box.querySelector(':scope > .routility-check-made');
    if (!m) return own?.remove();
    if (own) return tag(own, m);
    own = made(m);
    if (after) after.after(own);
    else box.insertBefore(own, box.querySelector(':scope > .routility-user-badge, :scope > .icon-regular-roblox-plus, :scope > span:not(.routility-injected)'));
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
    const check = box.querySelector(':scope > .routility-check-made');
    if (check) check.after(icon);
    else box.insertBefore(icon, box.querySelector(':scope > .routility-user-badge, :scope > .routility-name-holder'));
  }

  function paintGroup(name) {
    const m = shown(groupMark);
    const img = name.querySelector('[data-rblx-verified-badge-icon] img');
    if (img) {
      name.querySelector(':scope > .routility-check-made')?.remove();
      recolor(img, m);
      const wrap = img.closest('[data-rblx-verified-badge-icon]');
      if (m) tag(wrap, m);
      else untag(wrap);
      return;
    }
    place(name, m, madeImg);
  }

  function run() {
    if (!opts) return;
    for (const plate of document.querySelectorAll('.icon-filled-verified-backplate')) {
      const host = plate.parentElement;
      if (host.classList.contains('routility-check-made')) continue;
      const id = userOf(host);
      if (!id) continue;
      const raw = markFor(id);
      hold(host, waitingOn(id, raw));
      const m = listed(raw);
      if (m) tag(host, m);
      else untag(host);
      if (host.classList.contains('routility-name-badges')) tipOnPlate(host, plate, m);
    }
    const groupName = document.querySelector('.profile-header-details-community-name');
    for (const img of document.querySelectorAll('[data-rblx-verified-badge-icon] img')) {
      if (groupName && groupName.contains(img)) continue;
      const wrap = img.closest('[data-rblx-verified-badge-icon]');
      const id = userOf(wrap);
      if (!id) continue;
      const raw = markFor(id);
      hold(wrap, waitingOn(id, raw));
      const m = listed(raw);
      recolor(img, m);
      if (m) tag(wrap, m);
      else untag(wrap);
    }
    for (const box of document.querySelectorAll(SLOTS)) {
      if (box.querySelector('[data-rblx-verified-badge-icon], .icon-filled-verified-backplate')) {
        box.querySelector(':scope > .routility-check-made')?.remove();
        continue;
      }
      const id = userOf(box);
      if (!id) continue;
      place(box, listed(markFor(id)), madeImg, box.querySelector(':scope > a, :scope > .routility-search-name'));
    }
    for (const row of document.querySelectorAll(TILE_ROWS)) {
      if (row.querySelector(':scope > .friend-tile-verified-badge')) {
        row.querySelector(':scope > .routility-check-made')?.remove();
        continue;
      }
      const id = userOf(row);
      if (!id) continue;
      place(row, listed(markFor(id)), (m) => madeFont(m, 'medium'), row.querySelector(':scope > .text-truncate-end'));
    }
    const page = path.match(/^\/users\/(\d+)\/profile\/?$/i);
    if (page) {
      const classic = document.querySelector('.routility-classic .routility-name-badges');
      const name = document.querySelector('#profile-header-title-container-name');
      for (const scope of [classic, name && name.parentElement]) {
        if (!scope) continue;
        const raw = markFor(page[1], true);
        const blue = [...scope.querySelectorAll('.icon-filled-verified-backplate')].filter(p => !p.closest('.routility-check-made')).map(p => {
          let n = p;
          while (n.parentElement !== scope) n = n.parentElement;
          return n;
        });
        placeProtected(scope, raw && raw.k === 'gold' && opts.gold ? raw : null, blue[blue.length - 1] || (scope === classic ? null : name));
        if (blue.length) {
          scope.querySelector(':scope > .routility-check-made')?.remove();
          placeAdmin(scope, false);
          continue;
        }
        const m = listed(raw);
        if (scope === classic) place(scope, m, madeFont);
        else place(scope, m, madeFont, name);
        placeAdmin(scope, !!raw && raw.k === 'grey' && !scope.querySelector('.icon-filled-tilt:not(.routility-admin-made)'));
      }
    }
    if (groupName) {
      const wrap = groupName.querySelector('[data-rblx-verified-badge-icon]');
      if (wrap) hold(wrap, groupMark === undefined && Date.now() < holdUntil);
      if (groupMark !== undefined) paintGroup(groupName);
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
    const name = document.querySelector('#profile-header-title-container-name');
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
    if (marks && (opts.gold || opts.grey)) run();
    runStars();
  }

  const paint = onFrame(draw);

  async function loadGroup(id) {
    groupFor = id;
    groupMark = undefined;
    if (!groupLists) groupLists = request({ type: 'checkGroups' }, r => r === null || (r && Array.isArray(r.official))).then(r => r || (groupLists = null));
    const listsP = groupLists;
    const info = await json(`https://groups.roblox.com/v1/groups/${id}`).catch(() => null);
    const owner = info && info.owner ? String(info.owner.userId) : '';
    if (owner && owner !== '1' && groupFor === id) holdIds.add(owner);
    if (owner === '1') groupMark = { k: 'grey', r: 'roblox' };
    else {
      const g = await listsP;
      groupMark = g && g.official.includes(id) ? { k: 'grey', r: 'roblox' } : g && g.licensed.includes(id) ? { k: 'gold', r: 'licensed' } : null;
    }
    if (groupFor === id) paint();
  }

  function teardown() {
    clearTimeout(holdTimer);
    release();
    groupFor = '';
    groupMark = undefined;
  }

  async function setup(p, settings) {
    path = p;
    opts = { gold: settings.goldCheck !== false, grey: settings.greyCheck !== false, star: settings.starCreator !== false };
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
      loadPrograms().then(p => { stars = p.stars || {}; paint(); });
    }
    if (!opts.gold && !opts.grey) {
      document.querySelectorAll('.routility-check-made').forEach(n => n.remove());
      document.querySelectorAll('.routility-check').forEach(untag);
      document.querySelectorAll('img[data-rt-src]').forEach(img => recolor(img, null));
      release();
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
    const group = path.match(/^\/(?:communities|groups)\/(\d+)(?:\/|$)/i);
    const page = path.match(/^\/users\/(\d+)\/profile\/?$/i);
    holdIds.clear();
    if (page) holdIds.add(page[1]);
    holdUntil = Date.now() + 4000;
    document.documentElement.classList.add('routility-check-hold');
    clearTimeout(holdTimer);
    holdTimer = setTimeout(() => { release(); paint(); }, 4000);
    if (!marks) marks = (await store(MARKS_KEY))[MARKS_KEY] || {};
    if (page) pageUser(page[1]);
    if (group) loadGroup(group[1]);
    if (!observer) {
      observer = new MutationObserver(paint);
      observer.observe(document.body, { childList: true, subtree: true });
    }
    paint();
  }

  if (document.documentElement.classList.contains('routility-check-hold')) holdTimer = setTimeout(release, 4000);

  window.RoUtilityChecks = { setup, teardown };
})();
