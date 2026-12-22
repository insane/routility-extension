(function () {
  'use strict';

  if (location.hostname !== 'www.roblox.com') return;
  const { el, json, formatNumber } = window.RoUtilityUI;
  const { lt, ltn } = window.RoUtilityI18n;
  const BADGE_CAP = 100000;
  const PERSONALITY = {
    Simulation: 'The Upgrader',
    'Obby & Platformer': 'The Climber',
    Survival: 'The Survivor',
    Social: 'The Socialite',
    Action: 'The Brawler',
    Shooter: 'The Sharpshooter',
    'Roleplay & Avatar Sim': 'The Storyteller',
    'Party & Casual': 'The Party Starter',
    Adventure: 'The Explorer',
    RPG: 'The Adventurer',
    Strategy: 'The Strategist',
    Puzzle: 'The Puzzle Solver',
    Shopping: 'The Trendsetter',
    'Sports & Racing': 'The Competitor',
    Entertainment: 'The Fan',
    Education: 'The Learner',
    'Utility & Other': 'The Tinkerer',
  };
  const LOGO_URL = chrome.runtime.getURL('assets/icons/logo.png');
  const ROBUX_PATH = 'M19.78 4.897A4.369 4.369 0 0122 8.69v6.62a4.37 4.37 0 01-2.22 3.792l-5.812 3.311a4.487 4.487 0 01-4.437 0l-5.813-3.31A4.37 4.37 0 011.5 15.31V8.69c0-1.565.846-3.011 2.218-3.793l5.813-3.31a4.487 4.487 0 014.437 0l5.813 3.31zM10.31 3.09L4.648 6.313a2.836 2.836 0 00-1.44 2.463v6.448c0 1.015.548 1.954 1.44 2.463l5.66 3.223c.892.508 1.99.508 2.882 0l5.66-3.223a2.838 2.838 0 001.442-2.463V8.776c0-1.017-.55-1.955-1.441-2.463L13.19 3.09a2.914 2.914 0 00-2.882 0zm2.624 1.801l4.466 2.543a2.33 2.33 0 011.184 2.024v5.087a2.33 2.33 0 01-1.184 2.023l-4.466 2.544a2.394 2.394 0 01-2.367 0L6.1 16.568a2.33 2.33 0 01-1.183-2.023V9.458c0-.835.451-1.606 1.183-2.024l4.466-2.543a2.394 2.394 0 012.367 0zM9.188 14.53h5.124V9.473H9.189v5.057z';

  const GLYPHS = {
    trades: 'M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4',
    friends: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.3a3.5 3.5 0 0 1 0 6.6M18 14.3c2.2.8 3.5 2.9 3.5 5.7',
    badge: 'M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z',
    games: 'M4 7h16v10H4zM8 10v4M6 12h4M15 11h.01M17 13h.01',
    days: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  };

  function loadImg(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function button(label, primary) {
    const b = el('button', 'foundation-web-button relative clip group/interactable focus-visible:outline-focus cursor-pointer flex items-center justify-center stroke-none select-none radius-medium text-label-medium height-1000 padding-x-medium ' + (primary ? 'bg-action-emphasis content-action-emphasis' : 'bg-action-standard content-action-standard'));
    b.type = 'button';
    const layer = el('div', 'absolute inset-[0] transition-colors group-hover/interactable:bg-[var(--color-state-hover)] group-active/interactable:bg-[var(--color-state-press)]');
    layer.setAttribute('aria-hidden', 'true');
    b.label = el('span', 'text-no-wrap', label);
    b.append(layer, b.label);
    return b;
  }


  function wrappedYear(now = new Date()) {
    return now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
  }

  function scanBadges(me, onTick) {
    const scan = { count: 0, perPlace: new Map(), done: false, capped: false, partial: false };
    const seen = new Set();
    let met = false;
    let stopped = false;
    const walk = async (order) => {
      let cursor = '';
      for (;;) {
        if (stopped || met) return;
        if (scan.count >= BADGE_CAP) { scan.capped = true; return; }
        const d = await json(`https://badges.roblox.com/v1/users/${me}/badges?limit=100&sortOrder=${order}${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`);
        if (stopped) return;
        if (!d || !Array.isArray(d.data)) { scan.partial = true; return; }
        for (const b of d.data) {
          if (seen.has(b.id)) { met = true; continue; }
          seen.add(b.id);
          scan.count++;
          const place = b.awarder && b.awarder.id;
          if (place) scan.perPlace.set(String(place), (scan.perPlace.get(String(place)) || 0) + 1);
        }
        onTick(scan);
        cursor = d.nextPageCursor || '';
        if (!cursor) { ended = true; return; }
      }
    };
    let ended = false;
    scan.job = Promise.all([walk('Desc'), walk('Asc')]).then(() => {
      if (met || ended) scan.partial = false;
      scan.done = true;
      onTick(scan);
      return scan;
    });
    scan.stop = () => { stopped = true; };
    return scan;
  }

  async function pool(items, size, fn) {
    let next = 0;
    await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        await fn(items[i], i);
      }
    }));
  }

  async function gamesInfo(universes) {
    const info = {};
    for (let i = 0; i < universes.length; i += 50) {
      const ids = universes.slice(i, i + 50).join(',');
      const [g, icons] = await Promise.all([
        json(`https://games.roblox.com/v1/games?universeIds=${ids}`),
        json(`https://thumbnails.roblox.com/v1/games/icons?universeIds=${ids}&returnPolicy=PlaceHolder&size=150x150&format=Png&isCircular=false`),
      ]);
      for (const x of (g && g.data) || []) info[String(x.id)] = { name: x.name, genre: x.genre_l1 || '' };
      for (const x of (icons && icons.data) || []) if (info[String(x.targetId)]) info[String(x.targetId)].icon = x.imageUrl;
    }
    return info;
  }

  async function badgeStory(scan, played) {
    const ranked = [...scan.perPlace.entries()].sort((a, b) => b[1] - a[1]).slice(0, 40);
    const perUni = new Map();
    await pool(ranked, 6, async ([place, n]) => {
      const r = await json(`https://apis.roblox.com/universes/v1/places/${place}/universe`);
      const uni = r && r.universeId ? String(r.universeId) : null;
      if (uni) perUni.set(uni, (perUni.get(uni) || 0) + n);
    });
    const minutes = new Map(played.map(t => [String(t.uni), t.min]));
    const all = [...new Set([...perUni.keys(), ...minutes.keys()])];
    const info = all.length ? await gamesInfo(all) : {};
    const top = [...perUni.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([uni, n]) => ({ uni, n, name: (info[uni] && info[uni].name) || lt('Experience'), icon: info[uni] && info[uni].icon }));
    const weight = new Map();
    for (const uni of all) {
      const genre = info[uni] && info[uni].genre;
      if (!genre) continue;
      weight.set(genre, (weight.get(genre) || 0) + (perUni.get(uni) || 0) + (minutes.get(uni) || 0) / 30);
    }
    const total = [...weight.values()].reduce((a, b) => a + b, 0);
    const genres = total ? [...weight.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([genre, w]) => ({ genre, pct: Math.round(w / total * 100) })) : [];
    const title = genres.length ? PERSONALITY[genres[0].genre] || 'The All-Rounder' : '';
    return { top, genres, title };
  }

  async function tradesThisYear(year) {
    const from = new Date(year, 0, 1).getTime();
    const to = new Date(year + 1, 0, 1).getTime();
    let cursor = '';
    let n = 0;
    for (let page = 0; page < 10; page++) {
      const d = await json(`https://trades.roblox.com/v1/trades/completed?limit=100&sortOrder=Desc${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`);
      if (!d || !Array.isArray(d.data)) return page ? { n, more: true } : null;
      for (const t of d.data) {
        const at = new Date(t.created).getTime();
        if (at < from) return { n, more: false };
        if (at < to) n++;
      }
      cursor = d.nextPageCursor || '';
      if (!cursor) return { n, more: false };
    }
    return { n, more: true };
  }

  async function gather(me, year = wrappedYear()) {
    const key = 'routilityPlaytime:' + me;
    const [st, user, head, friends, totals, trades] = await Promise.all([
      chrome.storage.local.get(key),
      json(`https://users.roblox.com/v1/users/${me}`),
      json(`https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${me}&size=150x150&format=Png&isCircular=true`),
      json(`https://friends.roblox.com/v1/users/${me}/friends/count`),
      json(`https://economy.roblox.com/v2/users/${me}/transaction-totals?timeFrame=Year&transactionType=summary`),
      tradesThisYear(year),
    ]);
    if (!user) return null;
    const days = ((st[key] || {}).days) || {};
    const per = new Map();
    let total = 0;
    let first = '';
    for (const [day, games] of Object.entries(days)) {
      if (!day.startsWith(year + '-')) continue;
      if (!first || day < first) first = day;
      for (const [uni, min] of Object.entries(games)) {
        per.set(uni, (per.get(uni) || 0) + min);
        total += min;
      }
    }
    const top = [...per.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
    const info = {};
    if (top.length) {
      const ids = top.map(t => t[0]).join(',');
      const [g, icons] = await Promise.all([
        json(`https://games.roblox.com/v1/games?universeIds=${ids}`),
        json(`https://thumbnails.roblox.com/v1/games/icons?universeIds=${ids}&returnPolicy=PlaceHolder&size=150x150&format=Png&isCircular=false`),
      ]);
      for (const x of (g && g.data) || []) info[String(x.id)] = { name: x.name };
      for (const x of (icons && icons.data) || []) if (info[String(x.targetId)]) info[String(x.targetId)].icon = x.imageUrl;
    }
    return {
      year,
      user: { name: user.name || '', display: user.displayName || user.name || '', head: head && head.data && head.data[0] && head.data[0].imageUrl, created: user.created || '' },
      minutes: total,
      games: per.size,
      first,
      top: top.map(([uni, min]) => ({ uni, min, name: (info[uni] && info[uni].name) || lt('Experience'), icon: info[uni] && info[uni].icon })),
      spent: totals && Number.isFinite(totals.purchasesTotal) ? Math.abs(totals.purchasesTotal) : null,
      trades,
      friends: friends && Number.isFinite(friends.count) ? friends.count : null,
    };
  }

  async function draw(d) {
    const shown = d.top.slice(0, 3);
    const [logo, face, ...icons] = await Promise.all([loadImg(LOGO_URL), loadImg(d.user.head), ...shown.map(t => loadImg(t.icon))]);
    const dark = !document.body.classList.contains('light-theme');
    const C = dark
      ? { bg: '#121215', tile: '#202228', track: '#2c2f36', text: '#f7f7f8', muted: '#a3a6ad', accent: '#5cb2ff', glow: 'rgba(51,95,255,0.30)', line: 'rgba(255,255,255,0.10)' }
      : { bg: '#ffffff', tile: '#f0f1f4', track: '#e1e3e8', text: '#202227', muted: '#666a72', accent: '#0a72c2', glow: 'rgba(51,95,255,0.16)', line: 'rgba(0,0,0,0.10)' };
    const W = 540;
    const PAD = 32;
    const scale = 2;
    const MAXH = 1100;
    const cv = document.createElement('canvas');
    cv.width = W * scale;
    cv.height = MAXH * scale;
    const g = cv.getContext('2d');
    g.scale(scale, scale);
    g.fillStyle = C.bg;
    g.fillRect(0, 0, W, MAXH);
    const glow = g.createRadialGradient(W - 60, 20, 10, W - 60, 20, 420);
    glow.addColorStop(0, C.glow);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, W, MAXH);
    const font = (w, s) => `${w} ${s}px "Builder Sans", "Gotham SSm", Arial, sans-serif`;
    const text = (s, x, y, f, color, align = 'left') => {
      g.font = f;
      g.fillStyle = color;
      g.textAlign = align;
      g.fillText(s, x, y);
      return g.measureText(s).width;
    };
    const fit = (s, max, f) => {
      g.font = f;
      if (g.measureText(s).width <= max) return s;
      let t = s;
      while (t.length > 1 && g.measureText(t + '…').width > max) t = t.slice(0, -1);
      return t + '…';
    };
    const wrap = (s, max, f) => {
      g.font = f;
      const lines = [''];
      for (const { segment, isWordLike } of new Intl.Segmenter(undefined, { granularity: 'word' }).segment(s)) {
        const last = lines[lines.length - 1];
        if (last && isWordLike && g.measureText(last + segment).width > max) lines.push(segment);
        else lines[lines.length - 1] = last + segment;
      }
      return lines;
    };
    const round = (x, y, w, h, r) => {
      g.beginPath();
      g.moveTo(x + r, y);
      g.arcTo(x + w, y, x + w, y + h, r);
      g.arcTo(x + w, y + h, x, y + h, r);
      g.arcTo(x, y + h, x, y, r);
      g.arcTo(x, y, x + w, y, r);
      g.closePath();
    };
    const hours = (min) => {
      if (min < 60) return lt('{n}m', { n: Math.round(min) });
      const h = Math.floor(min / 60);
      return lt('{h}h {m}m', { h: formatNumber(h), m: Math.round(min % 60) });
    };
    const compact = (n) => (n >= 100000 ? new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 }).format(n) : formatNumber(n));
    const glyph = (kind, x, y, size, color) => {
      g.save();
      g.translate(x, y);
      g.scale(size / 24, size / 24);
      if (kind === 'robux') {
        g.fillStyle = color;
        g.fill(new Path2D(ROBUX_PATH));
      } else {
        g.strokeStyle = color;
        g.lineWidth = 2;
        g.lineCap = 'round';
        g.lineJoin = 'round';
        g.stroke(new Path2D(GLYPHS[kind] || GLYPHS.friends));
      }
      g.restore();
    };

    let y = PAD + 18;
    if (logo) g.drawImage(logo, PAD, y - 16, 20, 20);
    text('RoUtility', PAD + 28, y, font(800, 16), C.text);
    const tag = lt('{year} Wrapped', { year: d.year });
    g.font = font(700, 13);
    const tagW = g.measureText(tag).width + 24;
    round(W - PAD - tagW, y - 18, tagW, 26, 13);
    g.fillStyle = C.glow;
    g.fill();
    text(tag, W - PAD - tagW / 2, y, font(700, 13), C.accent, 'center');

    y += 30;
    g.beginPath();
    g.arc(PAD + 34, y + 34, 35, 0, Math.PI * 2);
    g.fillStyle = C.accent;
    g.fill();
    g.beginPath();
    g.arc(PAD + 34, y + 34, 32.5, 0, Math.PI * 2);
    g.fillStyle = C.tile;
    g.fill();
    if (face) {
      g.save();
      g.beginPath();
      g.arc(PAD + 34, y + 34, 32, 0, Math.PI * 2);
      g.clip();
      g.drawImage(face, PAD + 2, y + 2, 64, 64);
      g.restore();
    }
    text(fit(d.user.display, W - PAD * 2 - 92, font(700, 22)), PAD + 86, y + 32, font(700, 22), C.text);
    text('@' + d.user.name, PAD + 86, y + 54, font(500, 15), C.muted);
    if (d.story && d.story.title) {
      const t = lt(d.story.title);
      g.font = font(700, 13);
      const tw = Math.min(g.measureText(t).width + 24, W - PAD * 2 - 86);
      round(PAD + 86, y + 64, tw, 24, 12);
      g.fillStyle = C.glow;
      g.fill();
      text(fit(t, tw - 24, font(700, 13)), PAD + 86 + 12, y + 81, font(700, 13), C.accent);
    }

    y += d.story && d.story.title ? 150 : 132;
    const inHours = d.minutes >= 60;
    const num = formatNumber(Math.round(inHours ? d.minutes / 60 : d.minutes));
    const nw = text(num, PAD, y, font(800, 68), C.accent);
    text(inHours ? lt('hours') : lt('minutes'), PAD + nw + 12, y, font(800, 30), C.text);
    y += 32;
    text(lt('played across {n} experiences', { n: formatNumber(d.games) }), PAD, y, font(500, 17), C.muted);
    if (d.first && d.first > d.year + '-01-07') {
      y += 22;
      const since = new Date(d.first + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      text(lt('Tracked since {date}', { date: since }), PAD, y, font(500, 13), C.muted);
    }

    y += 42;
    text(lt('Most Played'), PAD, y, font(700, 15), C.text);
    y += 14;
    const ICON = 56;
    const ROW = ICON + 14;
    if (!shown.length) {
      const lines = wrap(lt('Play anything with Roblox open in your browser and your top games show up here.'), W - PAD * 2, font(500, 14));
      lines.forEach((line, i) => text(line, PAD, y + 28 + i * 20, font(500, 14), C.muted));
      y += 28 + lines.length * 20;
    }
    const most = shown.length ? shown[0].min : 1;
    shown.forEach((t, i) => {
      const top = y + i * ROW;
      round(PAD, top, ICON, ICON, 12);
      g.fillStyle = C.tile;
      g.fill();
      if (icons[i]) {
        g.save();
        round(PAD, top, ICON, ICON, 12);
        g.clip();
        g.drawImage(icons[i], PAD, top, ICON, ICON);
        g.restore();
      }
      const tx = PAD + ICON + 16;
      const tw = W - PAD - tx;
      const time = hours(t.min);
      g.font = font(600, 14);
      const timeW = g.measureText(time).width;
      text(String(i + 1), tx, top + 24, font(800, 16), C.accent);
      text(fit(t.name, tw - timeW - 40, font(700, 16)), tx + 22, top + 24, font(700, 16), C.text);
      text(time, W - PAD, top + 24, font(600, 14), C.muted, 'right');
      round(tx, top + 36, tw, 6, 3);
      g.fillStyle = C.track;
      g.fill();
      round(tx, top + 36, Math.max(6, tw * t.min / most), 6, 3);
      g.fillStyle = C.accent;
      g.fill();
    });
    if (shown.length) y += shown.length * ROW;
    y += 10;

    const tiles = [];
    if (d.badges) {
      tiles.push(
        { icon: 'badge', label: lt('Badges'), sub: lt('All time'), value: compact(d.badges.count) + (d.badges.more ? '+' : '') },
        { icon: 'games', label: lt('Games Played'), sub: lt('From your badges'), value: compact(d.badges.places) + (d.badges.more ? '+' : '') },
        { icon: 'days', label: lt('Days on Roblox'), sub: d.days == null ? '' : lt('Since {date}', { date: d.joined }), value: d.days == null ? '-' : compact(d.days) },
      );
    }
    tiles.push(
      { icon: 'robux', label: lt('Robux Spent'), sub: lt('Past 12 months'), value: d.spent == null ? '-' : compact(d.spent) },
      { icon: 'trades', label: lt('Trades'), sub: d.year === new Date().getFullYear() ? lt('This year') : String(d.year), value: d.trades ? compact(d.trades.n) + (d.trades.more ? '+' : '') : '-' },
      { icon: 'friends', label: lt('Friends'), sub: lt('Right now'), value: d.friends == null ? '-' : compact(d.friends) },
    );
    const GAP = 12;
    const TW = (W - PAD * 2 - GAP * 2) / 3;
    const TH = 112;
    tiles.forEach((t, i) => {
      if (i && i % 3 === 0) y += TH + GAP;
      const x = PAD + (i % 3) * (TW + GAP);
      round(x, y, TW, TH, 14);
      g.fillStyle = C.tile;
      g.fill();
      glyph(t.icon, x + 14, y + 14, 20, C.accent);
      text(fit(t.value, TW - 28, font(800, 24)), x + 14, y + 64, font(800, 24), C.text);
      text(fit(t.label, TW - 28, font(700, 13)), x + 14, y + 86, font(700, 13), C.text);
      text(fit(t.sub, TW - 28, font(500, 12)), x + 14, y + 102, font(500, 12), C.muted);
    });
    y += TH + 26;

    g.fillStyle = C.line;
    g.fillRect(PAD, y, W - PAD * 2, 1);
    y += 26;
    text(new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }), PAD, y, font(600, 12), C.muted);
    text('routility.io', W - PAD, y, font(600, 12), C.muted, 'right');
    const H = Math.ceil(y + PAD - 6);
    const out = document.createElement('canvas');
    out.width = W * scale;
    out.height = H * scale;
    out.getContext('2d').drawImage(cv, 0, 0);
    return out;
  }

  function slideBase(kicker) {
    const card = el('div', 'routility-wr-card');
    card.appendChild(el('div', 'routility-wr-kicker', kicker));
    return card;
  }

  function bigLine(card, number, unit) {
    const line = el('div', 'routility-wr-big');
    const num = el('span', 'routility-wr-num', number);
    line.appendChild(num);
    if (unit) line.appendChild(el('span', 'routility-wr-unit', unit));
    card.appendChild(line);
    return num;
  }

  function gameList(rows, value) {
    const list = el('ol', 'routility-wr-list');
    const most = rows.length ? value(rows[0]).n : 1;
    rows.forEach((r, i) => {
      const li = el('li', 'routility-wr-row');
      const icon = el('span', 'routility-wr-icon');
      if (r.icon) {
        const img = el('img');
        img.src = r.icon;
        img.alt = '';
        icon.appendChild(img);
      }
      const body = el('div', 'routility-wr-row-body');
      const top = el('div', 'routility-wr-row-top');
      top.append(el('span', 'routility-wr-rank', String(i + 1)), el('span', 'routility-wr-name', r.name), el('span', 'routility-wr-val', value(r).label));
      const bar = el('span', 'routility-wr-bar');
      const fill = el('span', 'routility-wr-fill');
      fill.style.width = Math.max(4, value(r).n / most * 100) + '%';
      bar.appendChild(fill);
      body.append(top, bar);
      li.append(icon, body);
      list.appendChild(li);
    });
    return list;
  }

  function playtime(min) {
    if (min < 60) return lt('{n}m', { n: Math.round(min) });
    return lt('{h}h {m}m', { h: formatNumber(Math.floor(min / 60)), m: Math.round(min % 60) });
  }

  async function open(me) {
    document.querySelector('.routility-wrapped-backdrop')?.remove();
    const year = wrappedYear();
    const past = year !== new Date().getFullYear();
    const backdrop = el('div', 'routility-modal-backdrop routility-injected routility-wrapped-backdrop');
    const modal = el('div', 'routility-modal routility-wrapped-modal');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'routility-wrapped-title');
    const head = el('div', 'routility-modal-head');
    const title = el('h2', 'routility-modal-title', lt('{year} Wrapped', { year }));
    title.id = 'routility-wrapped-title';
    const closeBtn = el('button', 'routility-modal-icon routility-modal-close');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', lt('Close'));
    closeBtn.appendChild(el('span', 'icon icon-regular-x'));
    head.append(title, closeBtn);
    const stage = el('div', 'routility-wr-stage');
    const loading = el('div', 'routility-wr-card routility-wr-loading');
    for (const cls of ['routility-wr-sk-kicker', 'routility-wr-sk-lead', 'routility-wr-sk-num', 'routility-wr-sk-sub']) loading.appendChild(el('span', 'routility-sk ' + cls));
    stage.appendChild(loading);
    const foot = el('div', 'routility-wrapped-actions routility-wr-foot');
    const dots = el('div', 'routility-wr-dots');
    const back = button(lt('Back'));
    const next = button(lt('Next'), true);
    const copy = button(lt('Copy Image'), true);
    const save = button(lt('Download'));
    back.hidden = next.hidden = copy.hidden = save.hidden = true;
    foot.append(dots, back, next, save, copy);
    modal.append(head, stage, foot);
    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);
    document.documentElement.classList.add('routility-modal-open');
    let alive = true;
    let scan = null;
    const shut = () => {
      alive = false;
      scan?.stop();
      backdrop.remove();
      document.documentElement.classList.remove('routility-modal-open');
      document.removeEventListener('keydown', onKey, true);
    };
    let go = () => {};
    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); shut(); }
      else if (e.key === 'ArrowRight') { e.stopPropagation(); go(1); }
      else if (e.key === 'ArrowLeft') { e.stopPropagation(); go(-1); }
    };
    document.addEventListener('keydown', onKey, true);
    closeBtn.addEventListener('click', shut);
    backdrop.addEventListener('mousedown', (e) => { if (e.target === backdrop) shut(); });

    const data = await gather(me, year).catch(() => null);
    if (!alive) return;
    if (!data) {
      stage.textContent = '';
      const card = el('div', 'routility-wr-card routility-wr-final');
      const again = button(lt('Try Again'));
      again.addEventListener('click', () => {
        shut();
        open(me);
      });
      card.append(el('p', 'routility-wr-sub', lt('Couldn’t load your year. Try again in a moment.')), again);
      stage.appendChild(card);
      return;
    }
    const joined = data.user.created ? new Date(data.user.created) : null;
    data.days = joined ? Math.max(0, Math.floor((Date.now() - joined.getTime()) / 86400000)) : null;
    data.joined = joined ? joined.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '';
    let shown = 0;
    let story = null;
    let storyJob = null;
    const live = new Set();
    let at = 0;
    const badgesFailed = () => scan.done && scan.partial && !scan.count;
    const tick = () => {
      if (!alive) return;
      for (const f of live) f();
    };
    scan = scanBadges(me, tick);
    scan.job.then(() => {
      if (!alive) return;
      data.badges = badgesFailed() ? null : { count: scan.count, places: scan.perPlace.size, more: scan.capped || scan.partial };
      storyJob = badgeStory(scan, data.top).catch(() => ({ top: [], genres: [], title: '' })).then((x) => {
        story = data.story = x;
        if (alive && at >= 2) render();
        return x;
      });
      if (at >= 2) render();
    });

    const counter = (num, unit) => {
      let shownN = 0;
      const step = () => {
        const target = scan.count;
        if (shownN < target) shownN = Math.min(target, shownN + Math.max(1, Math.ceil((target - shownN) / 8)));
        num.textContent = badgesFailed() ? '-' : formatNumber(shownN) + (scan.done && (scan.capped || scan.partial) ? '+' : '');
        unit.textContent = ltn(shownN, 'badge', 'badges');
        if (alive && num.isConnected && (shownN < target || !scan.done)) setTimeout(step, 30);
      };
      setTimeout(step, 0);
    };

    const waiting = (card, words) => {
      card.appendChild(el('span', 'routility-sk routility-wr-sk'));
      card.appendChild(el('p', 'routility-wr-sub', words));
    };

    const slides = [
      () => {
        const card = slideBase(lt('It all started'));
        card.appendChild(el('p', 'routility-wr-lead', lt('You’ve been on Roblox for')));
        bigLine(card, data.days == null ? '-' : formatNumber(data.days), ltn(data.days || 0, 'day', 'days'));
        if (data.joined) card.appendChild(el('p', 'routility-wr-sub', lt('You joined on {date}.', { date: data.joined })));
        return card;
      },
      () => {
        const card = slideBase(lt('Your Roblox in numbers'));
        card.appendChild(el('p', 'routility-wr-lead', lt('You’ve earned')));
        const num = bigLine(card, '0', '');
        counter(num, num.nextSibling || num.parentElement.appendChild(el('span', 'routility-wr-unit')));
        const sub = el('p', 'routility-wr-sub');
        card.appendChild(sub);
        const paint = () => {
          if (!scan.done) sub.textContent = lt('Counting your badges…');
          else if (badgesFailed()) sub.textContent = lt('Couldn’t load your badges right now. Try again in a minute.');
          else if (!scan.count) sub.textContent = lt('No badges yet. Play a few games and come back!');
          else sub.textContent = ltn(scan.perPlace.size, 'across {n} game', 'across {n} games', { n: formatNumber(scan.perPlace.size) }) + (scan.capped ? ' ' + lt('(we stopped counting at {n})', { n: formatNumber(BADGE_CAP) }) : '');
        };
        paint();
        live.add(paint);
        return card;
      },
      () => {
        const card = slideBase(data.top.length ? (past ? lt('Most Played') : lt('Most played this year')) : lt('Your top games'));
        if (data.top.length) {
          card.appendChild(gameList(data.top, r => ({ n: r.min, label: playtime(r.min) })));
          card.appendChild(el('p', 'routility-wr-sub', lt('Tracked by RoUtility while you play.')));
        } else if (!story) waiting(card, lt('Counting your badges…'));
        else if (story.top.length) {
          card.appendChild(gameList(story.top, r => ({ n: r.n, label: ltn(r.n, '{n} badge', '{n} badges', { n: formatNumber(r.n) }) })));
          card.appendChild(el('p', 'routility-wr-sub', lt('Ranked by the badges you earned in each.')));
        } else card.appendChild(el('p', 'routility-wr-sub', lt('Play anything with Roblox open in your browser and your top games show up here.')));
        return card;
      },
      () => {
        const card = slideBase(lt('Your Roblox personality'));
        if (!story) { waiting(card, lt('Working it out from your games…')); return card; }
        if (!story.title) { card.appendChild(el('p', 'routility-wr-sub', lt('Play a few more games and we’ll work out your personality.'))); return card; }
        card.appendChild(el('div', 'routility-wr-title', lt(story.title)));
        card.appendChild(el('p', 'routility-wr-sub', lt('Most of your games are {genre}.', { genre: story.genres[0].genre })));
        const list = el('ul', 'routility-wr-genres');
        for (const gn of story.genres) {
          const li = el('li', 'routility-wr-genre');
          const top = el('div', 'routility-wr-row-top');
          top.append(el('span', 'routility-wr-name', gn.genre), el('span', 'routility-wr-val', gn.pct + '%'));
          const bar = el('span', 'routility-wr-bar');
          const fill = el('span', 'routility-wr-fill');
          fill.style.width = Math.max(4, gn.pct) + '%';
          bar.appendChild(fill);
          li.append(top, bar);
          list.appendChild(li);
        }
        card.appendChild(list);
        return card;
      },
      () => {
        const card = slideBase(lt('Your {year}', { year }));
        const grid = el('div', 'routility-wr-tiles');
        const tile = (value, label, sub) => {
          const t = el('div', 'routility-wr-tile');
          t.append(el('span', 'routility-wr-tile-num', value), el('span', 'routility-wr-tile-label', label));
          if (sub) t.appendChild(el('span', 'text-body-small content-muted', sub));
          grid.appendChild(t);
        };
        tile(data.minutes >= 60 ? formatNumber(Math.round(data.minutes / 60)) : formatNumber(Math.round(data.minutes)), data.minutes >= 60 ? lt('Hours Played') : lt('Minutes Played'));
        tile(data.spent == null ? '-' : formatNumber(data.spent), lt('Robux Spent'), lt('Past 12 months'));
        tile(data.trades ? formatNumber(data.trades.n) + (data.trades.more ? '+' : '') : '-', lt('Trades'));
        tile(data.friends == null ? '-' : formatNumber(data.friends), lt('Friends'));
        card.appendChild(grid);
        return card;
      },
      () => {
        const card = el('div', 'routility-wr-card routility-wr-final');
        if (!scan.done || !story) {
          waiting(card, lt('Finishing your card…'));
          return card;
        }
        const img = el('img', 'routility-wrapped-img');
        img.alt = lt('{year} Wrapped', { year });
        card.appendChild(img);
        draw(data).then((canvas) => {
          if (!alive || !img.isConnected) return;
          img.src = canvas.toDataURL('image/png');
          finalCanvas = canvas;
          copy.disabled = save.disabled = false;
        });
        return card;
      },
    ];
    let finalCanvas = null;

    const render = () => {
      if (!alive) return;
      live.clear();
      const last = at === slides.length - 1;
      if (!last) finalCanvas = null;
      const card = slides[at]();
      if (at !== shown) card.classList.add(at > shown ? 'routility-wr-in-next' : 'routility-wr-in-back');
      shown = at;
      stage.replaceChildren(card);
      dots.replaceChildren(...slides.map((_, i) => el('span', 'routility-wr-dot' + (i === at ? ' routility-wr-dot-on' : ''))));
      back.hidden = false;
      back.disabled = at === 0;
      next.hidden = last;
      copy.hidden = save.hidden = !last;
      if (last && !finalCanvas) copy.disabled = save.disabled = true;
    };
    go = (dir) => {
      const to = Math.max(0, Math.min(slides.length - 1, at + dir));
      if (to === at) return;
      at = to;
      render();
    };
    back.addEventListener('click', () => go(-1));
    next.addEventListener('click', () => go(1));
    stage.addEventListener('click', (e) => { if (!e.target.closest('a, button') && at < slides.length - 1) go(1); });
    render();

    const flash = (b, words) => {
      const was = b.label.textContent;
      b.label.textContent = words;
      setTimeout(() => { b.label.textContent = was; }, 1600);
    };
    copy.addEventListener('click', () => {
      if (!finalCanvas) return;
      const canvas = finalCanvas;
      const blob = new Promise((resolve, reject) => canvas.toBlob(x => (x ? resolve(x) : reject(new Error('blob'))), 'image/png'));
      navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]).then(() => flash(copy, lt('Copied!')), () => flash(copy, lt('Couldn’t Copy')));
    });
    save.addEventListener('click', () => {
      if (!finalCanvas) return;
      const a = el('a');
      a.href = finalCanvas.toDataURL('image/png');
      a.download = `roblox-wrapped-${year}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    });
  }

  window.RoUtilityWrapped = { open, gather, draw, year: wrappedYear };
})();
