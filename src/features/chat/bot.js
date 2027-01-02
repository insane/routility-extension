(function () {
  'use strict';

  const { el, onFrame, formatUSD, shortUSD, formatNumber, itemModel, collectibles, catalogFor } = window.RoUtilityUI;
  const { lt, ltn, LT } = window.RoUtilityI18n;
  const KEY = 'routilityBot';
  const NAME = 'RoUtility';
  const AVATAR = chrome.runtime.getURL('assets/icons/bot.webp');
  const STATE_LAYER = 'absolute inset-[0] transition-colors group-hover/interactable:bg-[var(--color-state-hover)] group-active/interactable:bg-[var(--color-state-press)] group-disabled/interactable:bg-none';
  const MAX = 60;

  const OTHERS_KEY = 'routilityOtherExtensions';
  const state = { msgs: [], onboarded: false, open: false, collapsed: false, unread: false, told: [], best: {}, news: false, quiet: false };
  let others = [];
  let telling = false;
  let onboarding = false;
  let settings = {};
  let items = null;
  let features = null;
  let shell = null;
  let typing = false;
  let shown = Infinity;
  const BORN = Date.now();
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const wait = ms => new Promise(r => setTimeout(r, ms));
  const norm = s => String(s || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9$+.\s]/g, ' ').replace(/\s+/g, ' ').trim();

  function save() {
    chrome.storage.local.set({ [KEY]: { msgs: state.msgs.slice(-MAX), onboarded: state.onboarded, open: state.open, collapsed: state.collapsed, unread: state.unread, told: state.told, best: state.best, news: state.news, quiet: state.quiet } });
  }

  function robuxRate() {
    return window.RoUtilityUI.robuxRate(settings);
  }

  async function loadItems() {
    const list = await window.RoUtilityUI.request({ type: 'calcItems' }, r => Array.isArray(r));
    const next = (list || []).map(i => ({ ...i, n: norm(i.name), a: norm(i.acr), f: norm(i.name).replace(FILLER, ' ').replace(/\s+/g, ' ').trim() }));
    if (next.length) items = next;
    return next;
  }

  async function loadFeatures() {
    if (features) return features;
    const list = await window.RoUtilityUI.request({ type: 'botFeatures' }, r => Array.isArray(r));
    const next = (list || []).map(f => ({ ...f, n: norm(f.title) + (f.parentTitle ? ' ' + norm(f.parentTitle) : ''), d: norm(f.desc) + (f.parentDesc ? ' ' + norm(f.parentDesc) : '') }));
    if (next.length) features = next;
    return next;
  }

  function scoreItem(i, q) {
    if (!q) return 0;
    if (i.a && i.a === q) return 100;
    if (i.n === q || (i.f && i.f === q)) return 99;
    if (i.n.startsWith(q + ' ') || i.n.startsWith(q) || (i.f && i.f.startsWith(q))) return 80;
    const words = q.split(' ');
    const nameWords = (i.f || i.n).split(' ');
    if (words.every(w => nameWords.some(n => n.startsWith(w)))) return 70 - Math.max(0, nameWords.length - words.length);
    if (i.n.includes(q)) return 55;
    if (i.a && words.length === 1 && i.a.startsWith(q) && q.length >= 3) return 50;
    return 0;
  }

  function findItems(q, limit) {
    const hits = [];
    for (const i of items) {
      const s = scoreItem(i, q);
      if (s) hits.push([s, i]);
    }
    hits.sort((a, b) => b[0] - a[0] || (b[1].usd || 0) - (a[1].usd || 0));
    return hits.slice(0, limit || 3).map(h => ({ score: h[0], item: h[1] }));
  }

  const FILLER = /\b(whats|what is|what are|how much is|how much are|how much|is|are|the|a|an|value|values|valued|worth|price|prices|rap|of|check|show|me|tell|about|please|pls|plz|item|items|limited|limiteds|lookup|look up|find|now|currently|rn)\b/g;

  function parseSide(text) {
    const parts = text.replace(/(\d),(?=\d{3}(?!\d))/g, '$1').split(/\s*(?:\+|,|&|\band\b|\bplus\b)\s*/).map(s => s.trim()).filter(Boolean);
    const out = { items: [], robux: 0, missing: [] };
    for (let p of parts) {
      const rb = p.match(/^(?:r\$\s*)?([\d.,]+)\s*(k|m)?\s*(?:r\$|robux|rbx|bux)?$/i);
      if (rb && /robux|r\$|rbx|bux|k|m/i.test(p) && !/^\d+$/.test(p.trim())) {
        let n = Number(rb[1].replace(/,/g, ''));
        if (/k/i.test(rb[2] || '')) n *= 1000;
        if (/m/i.test(rb[2] || '')) n *= 1000000;
        if (n > 0) { out.robux += Math.round(n); continue; }
      }
      let qty = 1;
      const q1 = p.match(/^(\d{1,2})\s*x?\s+(.+)$/i) || p.match(/^(.+?)\s+x\s*(\d+)$/i);
      if (q1) {
        qty = Number(/^\d+$/.test(q1[1]) ? q1[1] : q1[2]);
        p = /^\d+$/.test(q1[1]) ? q1[2] : q1[1];
      }
      const q = norm(p).replace(FILLER, ' ').replace(/\s+/g, ' ').trim();
      const best = findItems(q, 1)[0];
      if (!best || best.score < 50) { out.missing.push(p); continue; }
      for (let k = 0; k < Math.min(qty, 10); k++) out.items.push(best.item);
    }
    return out;
  }

  function sideTotals(side) {
    const usd = side.items.reduce((t, i) => t + (i.usd || 0), 0) + side.robux * robuxRate();
    const rap = side.items.reduce((t, i) => t + (i.rap || 0), 0);
    return { usd, rap };
  }

  const COMMANDS = [
    { name: 'value', icon: 'robux', alias: ['v', 'worth', 'price'], args: LT('item'), desc: LT('See a limited in 3D with its price') },
    { name: 'trade', icon: 'hand-two-arrows-horizontal', alias: ['t', 'calc'], args: LT('give {for} get'), desc: LT('Put a trade on the scale') },
    { name: 'compare', icon: 'magnifying-glass', alias: ['c', 'vs'], args: LT('item {or} item'), desc: LT('Two limiteds, round by round') },
    { name: 'player', icon: 'person', alias: ['p', 'user', 'who'], args: LT('username'), desc: LT('A player’s rank and best limiteds') },
    { name: 'battle', icon: 'two-people', alias: ['fight', 'b'], args: LT('username'), desc: LT('Your inventory against theirs') },
    { name: 'me', icon: 'backpack', alias: ['inventory', 'inv', 'rank', 'rate', 'roast', 'flex'], args: '', desc: LT('Your trader rank and best limiteds') },
    { name: 'top', icon: 'building-store', alias: ['richest'], args: '', desc: LT('The most valuable limiteds') },
    { name: 'projected', icon: 'circle-i', alias: [], args: '', desc: LT('Limiteds with a pushed-up RAP') },
    { name: 'mystery', icon: 'gift-card', alias: ['random', 'surprise', 'r'], args: '', desc: LT('Unwrap a random limited') },
    { name: 'play', icon: 'circle-play', alias: ['game', 'games'], args: '', desc: LT('Quick limiteds games') },
    { name: '8ball', icon: 'speech-bubble-align-center', alias: ['ball', 'ask'], args: LT('question'), desc: LT('Ask the magic 8 ball') },
    { name: 'setting', icon: 'gear', alias: ['s', 'find', 'feature'], args: LT('what you want'), desc: LT('Find a RoUtility setting') },
    { name: 'higher', alias: ['hl'], args: '', desc: '', hidden: true },
    { name: 'shadow', alias: ['guess'], args: '', desc: '', hidden: true },
    { name: 'flip', alias: ['coin'], args: '', desc: '', hidden: true },
    { name: 'help', icon: 'circle-i', alias: ['commands'], args: '', desc: LT('Everything I can do') },
  ];
  const LIST_CMD = { top: 'Most Valuable', projected: 'Projected' };

  function findCommand(name) {
    const n = String(name || '').toLowerCase();
    return COMMANDS.find(c => c.name === n || c.alias.includes(n)) || null;
  }

  const argText = (c) => (c.args ? lt(c.args, { for: 'for', or: 'or' }) : '');
  const fill = (c, extra) => ({ label: '/' + c.name, act: c.args ? 'fill' : 'say', value: '/' + c.name + (c.args ? ' ' : '') + (extra || '') });

  function helpReply() {
    return { text: lt('Pick one, or drag any limited or player from Roblox into this chat.'), cards: [{ type: 'menu' }] };
  }

  function listByTitle(title, n) {
    const l = LISTS.find(x => x.title === title);
    const picks = l.pick(items).slice(0, n || 5);
    if (!picks.length) return { text: lt('Nothing is marked {title} right now.', { title: lt(title).toLowerCase() }) };
    return { text: lt('{title} right now:', { title: lt(title) }), cards: [{ type: title === 'Most Valuable' && picks.length >= 3 ? 'podium' : 'list', title, ids: picks.map(i => i.id) }] };
  }

  async function runCommand(text) {
    const m = text.match(/^\/(\S*)\s*([\s\S]*)$/);
    const c = findCommand(m[1]);
    const rest = m[2].trim();
    if (!c) {
      const h = helpReply();
      return [{ ...h, text: (m[1] ? lt('I don’t know {command}.', { command: '/' + m[1] }) + ' ' : '') + h.text }];
    }
    if (c.name === 'help') return [helpReply()];
    if (c.name === 'play') return [playReply()];
    if (c.name === '8ball') return [ballReply(rest)];
    if (c.name === 'flip') return [flipReply()];
    if (c.name === 'me') {
      const id = document.querySelector('meta[name="user-data"]')?.dataset.userid;
      return [id ? await playerReply(id, true) : { text: lt('Sign in to Roblox first.') }];
    }
    if (c.name === 'battle') {
      if (!rest) return [{ text: lt('Add a username, like {example}.', { example: '/battle builderman' }), chips: [fill(c)] }];
      return [await battleReply(rest.replace(/^@/, '').split(/\s+/)[0])];
    }
    if (c.name === 'player') {
      if (!rest) return [{ text: lt('Add a username, like {example}.', { example: '/player builderman' }), chips: [fill(c)] }];
      return [await playerReply(rest.replace(/^@/, '').split(/\s+/)[0], false)];
    }
    if (c.name === 'setting') {
      await loadFeatures();
      if (!rest) return [{ text: lt('Say what you want to change, like {example1} or {example2}.', { example1: '/setting hide robux', example2: '/setting streamer mode' }), chips: [fill(c)] }];
      const hits = searchFeatures(rest);
      const named = features.filter(f => norm(f.title).length > 3 && norm(rest).includes(norm(f.title)))[0];
      const top = named ? [{ f: named }] : hits.slice(0, 3).filter(h => h.score >= hits[0].score * 0.6);
      if (!top.length) return [{ text: lt('No setting matches “{query}”. Try other words, or open Settings.', { query: rest }), chips: [{ label: lt('Open Settings'), act: 'url', value: '/my/account#!/routility' }] }];
      return [{ text: top.length === 1 ? lt('Here it is:') : lt('These settings match:'), cards: top.map(h => ({ type: 'feature', key: h.f.key })) }];
    }
    await loadItems();
    if (c.name === 'higher') return [duel(0)];
    if (c.name === 'shadow') return [shadow(0)];
    if (c.name === 'mystery') return [mysteryReply()];
    if (LIST_CMD[c.name]) return [listByTitle(LIST_CMD[c.name], Math.min(8, Math.max(3, Number(rest) || 5)))];
    if (c.name === 'value') {
      if (!rest) return [{ text: lt('Add an item, like {example1} or {example2}.', { example1: '/value valk', example2: '/value dominus frigidus' }), chips: [fill(c)] }];
      const q = norm(rest).replace(FILLER, ' ').replace(/\s+/g, ' ').trim();
      const hits = findItems(q, 4).filter(h => h.score >= 50);
      if (hits.length && (hits[0].score >= 70 || (hits.length === 1 && hits[0].score >= 60))) {
        const top = hits[0].item;
        return [itemReply(top)];
      }
      if (hits.length) return [{ text: lt('Did you mean one of these?'), chips: hits.map(h => ({ label: h.item.name, act: 'say', value: '/value ' + h.item.name })) }];
      return [{ text: lt('No limited matches “{query}”. Values are only for limiteds.', { query: rest }) }];
    }
    if (c.name === 'compare') {
      const parts = rest.split(/\s+(?:or|vs\.?|versus)\s+|\s*,\s*/i).filter(Boolean);
      if (parts.length !== 2) return [{ text: lt('Write two items with “{or}” between them, like {example}.', { or: 'or', example: '/compare valk or blackvalk' }), chips: [fill(c)] }];
      const pick = parts.map(x => findItems(norm(x).replace(FILLER, ' ').replace(/\s+/g, ' ').trim(), 1)[0]);
      const miss = parts.filter((x, i) => !pick[i] || pick[i].score < 50);
      if (miss.length) return [{ text: lt('I couldn’t find: {items}.', { items: miss.join(', ') }) }];
      return [compareReply(pick[0].item, pick[1].item)];
    }
    if (c.name === 'trade') {
      const sides = rest.split(/\s+(?:for|vs\.?|versus|<->|->|=>)\s+/i);
      if (sides.length !== 2) return [{ text: lt('Write what you give, “{for}”, then what you get. Use + between items, like {example}.', { for: 'for', example: '/trade valk + 10k robux for dominus frigidus' }), chips: [fill(c)] }];
      const give = parseSide(sides[0]);
      const get = parseSide(sides[1]);
      if (!(give.items.length || give.robux) || !(get.items.length || get.robux)) return [{ text: lt('I couldn’t find: {items}.', { items: [...give.missing, ...get.missing].join(', ') || lt('those items') }) }];
      return [tradeReply(give, get)];
    }
    return [helpReply()];
  }

  async function userFallback(text) {
    const m = text.match(/@?([A-Za-z0-9_]{3,20})(?:'s|’s)\b/) || text.match(/^(?:how (?:much|rich) is|whats|what is)\s+@?([A-Za-z0-9_]{3,20})(?:\s+(?:worth|usd|value))?\??$/i) || text.match(/^@?([A-Za-z0-9_]{3,20})$/);
    const cand = m && m[1];
    if (!cand || /^(it|this|that|my|your|what|whats|how|who|lol|lmao|nice|bruh|cool|wow|yes|yeah|nah|nope|okay|hello|thanks|test|idk|why|when|where|cap)$/i.test(cand)) return null;
    const u = await lookupUser(cand);
    if (!u) return null;
    return [await playerReply(u.name, false)];
  }

  async function brain(raw) {
    const text = String(raw || '').trim();
    if (text.startsWith('/')) return runCommand(text);
    const t = norm(text);
    if (!t) return [];
    if (/^(hi|hey|hello|yo|sup|hii+|heya|howdy)\b/.test(t) && t.split(' ').length <= 3) {
      return [{ text: hello() + ' ' + lt('Type / to see my commands, like {example1} or {example2}.', { example1: '/value valk', example2: '/player builderman' }), chips: HOME_CHIPS }];
    }
    if (/^(help|commands|what can you do|menu|start)\b/.test(t)) return [helpReply()];
    if (/\b(look ?up|find|search|check)\b.*\b(user|player|someone|somebody|person|account|profile)\b/.test(t)) return [{ text: lt('Use {command} with their username, like {example}. I’ll show what their limiteds are worth.', { command: '/player', example: '/player builderman' }), chips: [fill(findCommand('player'))] }];
    if (/\b(settings|options|preferences)\b/.test(t) && t.split(' ').length <= 4) {
      return [{ text: lt('Here’s where every RoUtility feature lives.'), chips: [{ label: lt('Open Settings'), act: 'url', value: '/my/account#!/routility' }] }];
    }
    if (/\b(thanks|thank you|ty|thx)\b/.test(t)) return [{ text: any([lt('Anytime!'), lt('Happy to help. Remember me when you’re rich.'), lt('No problem. That’ll be one Dominus.')]) }];
    if (/^(im |i am )?bored\b|^(lets |can we |wanna |i want to )?play( (a|some))?( games?)?$|^games?$/.test(t)) return [playReply()];
    if (/^(higher or lower|higher lower)$/.test(t)) return runCommand('/higher');
    if (/^(whos that limited|guess the limited|guess the item)$/.test(t)) return runCommand('/shadow');
    if (/^(roast me|rate me|rate my (inventory|inv|account)|whats my rank|my rank)$/.test(t)) return runCommand('/me');
    if (/^(flip a coin|coin ?flip|heads or tails)$/.test(t)) return runCommand('/flip');
    if (/^(random|random (item|limited)|surprise me)$/.test(t)) return runCommand('/mystery');
    if (/^(magic )?8 ?ball\b/.test(t)) return runCommand('/8ball ' + text.replace(/^(magic\s+)?8\s?-?ball[,:]?\s*/i, ''));
    if (/^(good bot|love you|ily|w bot|best bot)$/.test(t)) return [{ text: any([lt('Stop it, you’re making my circuits blush.'), lt('You’re my favorite. Don’t tell the others.')]) }];
    if (/^(bad bot|l bot|you suck|trash bot)$/.test(t)) return [{ text: lt('Ouch. I’ll be in my corner, counting your overpays.') }];

    if (SELF.test(t)) {
      const id = document.querySelector('meta[name="user-data"]')?.dataset.userid;
      if (id) return [await playerReply(id, true)];
    }
    const who = text.match(PLAYER);
    if (who) {
      const name = who.slice(1).find(Boolean);
      if (name) return [await playerReply(name, false)];
    }

    const toggle = t.match(/^(?:can you |please )?(turn on|turn off|enable|disable|switch on|switch off|hide|show)\s+(.+)$/);
    if (toggle) {
      await loadFeatures();
      const on = /on|enable|show/.test(toggle[1]);
      const hit = searchFeatures(toggle[2])[0];
      if (hit && hit.score >= 6) return [toggleReply(hit.f, on)];
    }

    await loadItems();
    const pageId = (RoUtilityPath().match(/^\/catalog\/(\d+)/) || [])[1];
    if (pageId && /\b(this|it|this item|this one)\b/.test(t)) {
      const here = itemById(pageId);
      if (here) return [itemReply(here)];
      return [{ text: lt('This item doesn’t have a RoUtility value. Values are only for limiteds.') }];
    }
    const list = listReply(t);
    if (list) return [list];
    const either = text.replace(/\?+$/, '').replace(/^(?:which is better|whats better|what is better|which is worth more|should i get)[:,]?\s+/i, '').split(/\s+or\s+/i);
    if (either.length === 2) {
      const pick = either.map(s => findItems(norm(s).replace(FILLER, ' ').replace(/\s+/g, ' ').trim(), 1)[0]);
      if (pick.every(p => p && p.score >= 70) && pick[0].item.id !== pick[1].item.id) return [compareReply(pick[0].item, pick[1].item)];
    }
    const tradeSplit = text.split(/\s+(?:vs\.?|versus|for|<->|->|=>|⇄|↔)\s+/i);
    if (tradeSplit.length === 2 && tradeSplit[0].trim() && tradeSplit[1].trim()) {
      const give = parseSide(tradeSplit[0].replace(/^(?:is|would|should i (?:do|take|accept)|calc(?:ulate)?|trade|my)\s+/i, ''));
      const get = parseSide(tradeSplit[1].replace(/\?+$/, ''));
      if ((give.items.length || give.robux) && (get.items.length || get.robux)) return [tradeReply(give, get)];
    }

    if (items.length) {
      const sides = text.split(/\s*(?:\+|,|&)\s*/).filter(Boolean);
      if (sides.length > 1 && sides.length <= 6) {
        const found = [];
        for (const s of sides) {
          const best = findItems(norm(s).replace(FILLER, ' ').replace(/\s+/g, ' ').trim(), 1)[0];
          if (best && best.score >= 50) found.push(best.item);
        }
        if (found.length === sides.length) return [{ text: ltn(found.length, 'Those {n} together are worth {value}.', 'Those {n} together are worth {value}.', { value: formatUSD(sideTotals({ items: found, robux: 0 }).usd) }), cards: found.map(i => ({ type: 'item', id: i.id })) }];
      }
      const q = t.replace(FILLER, ' ').replace(/\s+/g, ' ').trim();
      const hits = findItems(q, 4).filter(h => h.score >= 50);
      if (hits.length && (hits[0].score >= 70 || (hits.length === 1 && hits[0].score >= 60))) {
        const top = hits[0].item;
        const others = hits.slice(1).filter(h => h.score >= hits[0].score - 5);
        return [{ ...itemReply(top), chips: others.length ? others.slice(0, 3).map(h => ({ label: h.item.name, act: 'say', value: h.item.name })) : itemReply(top).chips }];
      }
      if (hits.length && hits[0].score >= 55 && q.length >= 3) {
        return [{ text: lt('Did you mean one of these?'), chips: hits.slice(0, 4).map(h => ({ label: h.item.name, act: 'say', value: h.item.name })) }];
      }
    }

    const asUser = await userFallback(text);
    if (asUser) return asUser;

    await loadFeatures();
    const fhits = searchFeatures(text);
    const strong = fhits.length && (fhits[0].score >= 6 || features.some(f => norm(f.title).length > 5 && t.includes(norm(f.title))));
    if (strong) {
      const intent = /\b(hide|remove|disable|turn off|get rid|stop|block)\b/i.test(text) ? 'off' : /\b(show|enable|turn on|add)\b/i.test(text) ? 'on' : '';
      let ranked = fhits;
      if (intent === 'off') ranked = [...fhits].sort((a, b) => (b.score + ((settings[b.f.key] ?? b.f.def) ? 2 : 0) - (/\binstead\b/.test(b.f.d) ? 2 : 0)) - (a.score + ((settings[a.f.key] ?? a.f.def) ? 2 : 0) - (/\binstead\b/.test(a.f.d) ? 2 : 0)));
      const best = ranked[0].score;
      const named = features.filter(f => norm(f.title).length > 5 && t.includes(norm(f.title))).sort((a, b) => b.title.length - a.title.length)[0];
      const top = named ? [{ f: named }] : intent ? ranked.slice(0, 1) : ranked.slice(0, 2).filter(h => h.score >= best);
      const inverted = top.length === 1 && /^(Hide|Stop|Avoid|Collapse)\b/.test(top[0].f.title);
      const want = inverted && intent ? (intent === 'off' ? 'on' : 'off') : intent;
      const lead = top.length !== 1 ? lt('These RoUtility features match:') : intent === 'off' ? (want === 'on' ? lt('Turn on {feature} to hide it:', { feature: lt(top[0].f.title) }) : lt('Turn off {feature} to hide it:', { feature: lt(top[0].f.title) })) : lt('This sounds like what you’re after:');
      return [{ text: lead, cards: top.map(h => ({ type: 'feature', key: h.f.key, intent: want })) }];
    }

    return [{ text: lt('I’m not sure what you mean. Type / to see my commands, or tap one:'), chips: HOME_CHIPS }];
  }

  function searchFeatures(q) {
    const words = norm(q).replace(/\b(how|do|does|i|can|you|my|to|the|a|an|is|there|way|it|on|off|in|of|for|what|where|turn|enable|disable|feature|features|setting|settings|roblox|routility|get|see|want|make|let|me|from|with|and|or|when|why|who|any)\b/g, ' ').split(' ').filter(w => w.length > 1);
    if (!words.length) return [];
    const out = [];
    for (const f of features) {
      let score = 0;
      let hit = 0;
      for (const w of words) {
        const stem = w.length > 4 ? w.replace(/(ing|ers|ed|es|s)$/, '') : w;
        const alts = [stem, ...(SYNONYMS[stem] || [])];
        let best = 0;
        for (const a of alts) {
          if (f.n.split(' ').some(x => x.startsWith(a) || (x.length >= 5 && a.startsWith(x)))) best = Math.max(best, 3);
          else if (f.d.includes(a)) best = Math.max(best, 1);
          else if (f.key.toLowerCase().includes(a)) best = Math.max(best, 1);
        }
        if (best) { score += best; hit++; }
      }
      if (score) out.push({ f, score: score + (hit > 1 ? (hit - 1) * 2 : 0) });
    }
    return out.sort((a, b) => b.score - a.score);
  }

  const SYNONYMS = {
    hide: ['blur', 'hidden', 'remove'],
    blur: ['hide'],
    value: ['worth', 'usd', 'price'],
    worth: ['value'],
    price: ['value', 'usd'],
    money: ['usd', 'robux', 'dollar'],
    dollar: ['usd'],
    server: ['servers', 'region'],
    region: ['regions', 'server'],
    friend: ['friends'],
    unfriend: ['unfriended', 'no longer friends'],
    trade: ['trades', 'trading'],
    stream: ['streamer'],
    group: ['communit'],
    communit: ['group'],
    font: ['font'],
    dark: ['theme', 'classic'],
    old: ['classic'],
    alert: ['notif', 'alerts'],
    notif: ['alert'],
  };

  const SELF = /^(?:me|my (?:inventory|inv|value|worth|account|profile|stats|limiteds)|how (?:rich|much) am i(?: worth)?|what(?:s|'s|’s| is) my (?:inventory|inv|account) worth|how much is my (?:inventory|inv|account) worth|am i rich)$/;
  const PLAYER = /^(?:(?:lookup|look up|check|who is|whos|who's|how rich is|player|user|profile)?\s*@([a-z0-9_]{3,20})|(?:who is|whos|who's|how rich is|player|user)\s+([a-z0-9_]{3,20})|([a-z0-9_]{3,20})(?:'s|’s)\s+(?:inventory|inv|profile|account))\??$/i;
  const LISTS = [
    { re: /\b(most valuable|most expensive|richest|highest value|top items|top limiteds|best items|top \d+)\b/, title: LT('Most Valuable'), pick: all => all.filter(i => i.usd).sort((a, b) => b.usd - a.usd) },
    { re: /\b(projected|projecteds)\b/, title: LT('Projected'), pick: all => all.filter(i => i.projected).sort((a, b) => b.rap - a.rap) },
    { re: /\b(amazing demand|very high demand|high demand|most demanded|in demand|hyped)\b/, title: LT('Top Demand'), pick: all => all.filter(i => i.demand === 'Very High' || i.demand === 'High').sort((a, b) => (b.demand === 'Very High') - (a.demand === 'Very High') || b.usd - a.usd) },
  ];

  function listReply(t) {
    for (const l of LISTS) {
      if (!l.re.test(t)) continue;
      const rest = t.replace(new RegExp(l.re.source, 'g'), ' ').replace(FILLER, ' ').replace(/\b(what|whats|which|items|limiteds|right|today|list|top|most|\d+|are|in|on|roblox|show|give|best|any|good|ones|things|stuff|trending)\b/g, ' ').trim();
      if (rest) continue;
      const n = Math.min(8, Math.max(3, Number((t.match(/\btop (\d+)/) || [])[1]) || 5));
      const picks = l.pick(items).slice(0, n);
      if (!picks.length) return { text: lt('Nothing is marked {title} right now.', { title: lt(l.title).toLowerCase() }) };
      return { text: lt('{title} right now:', { title: lt(l.title) }), cards: [{ type: l.title === 'Most Valuable' && picks.length >= 3 ? 'podium' : 'list', title: l.title, ids: picks.map(i => i.id) }] };
    }
    return null;
  }

  const DEMANDS = [LT('Very Low'), LT('Low'), LT('Normal'), LT('High'), LT('Very High')];

  function compareReply(a, b) {
    const [hi, lo] = (a.usd || 0) >= (b.usd || 0) ? [a, b] : [b, a];
    const gap = (hi.usd || 0) - (lo.usd || 0);
    const pct = lo.usd ? Math.round((gap / lo.usd) * 100) : 0;
    let text = gap ? (pct && pct < 1000 ? lt('{item} is worth {value} more ({pct}).', { item: hi.name, value: formatUSD(gap), pct: pctText(pct) }) : lt('{item} is worth {value} more.', { item: hi.name, value: formatUSD(gap) })) : lt('They’re worth the same.');
    const d = i => DEMANDS.indexOf(i.demand);
    if (d(lo) > d(hi) && d(lo) >= 3) text += ' ' + lt('{item} has better demand though.', { item: lo.name });
    return { text, cards: [{ type: 'versus', ids: [a.id, b.id] }] };
  }

  async function lookupUser(q) {
    try {
      if (/^\d+$/.test(q)) {
        const r = await fetch(`https://users.roblox.com/v1/users/${q}`, { credentials: 'include' });
        const u = r.ok ? await r.json() : null;
        return u && u.id ? { id: String(u.id), name: u.name, display: u.displayName, verified: !!u.hasVerifiedBadge } : null;
      }
      const r = await fetch('https://users.roblox.com/v1/usernames/users', { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ usernames: [q], excludeBannedUsers: true }) });
      const u = r.ok ? ((await r.json()).data || [])[0] : null;
      return u ? { id: String(u.id), name: u.name, display: u.displayName, verified: !!u.hasVerifiedBadge } : null;
    } catch {
      return null;
    }
  }

  async function playerReply(q, self) {
    const u = await lookupUser(q);
    if (!u) return { text: lt('I couldn’t find a player named “{name}”. Check the spelling and try again.', { name: q }) };
    const [stats, heads] = await Promise.all([
      window.RoUtilityUI.request({ type: 'playerLookup', ids: [u.id] }, r => r !== undefined),
      window.RoUtilityUI.request({ type: 'getHeadshots', ids: [u.id] }, r => r && typeof r === 'object'),
    ]);
    const p = stats && stats[u.id];
    const c = { type: 'player', ...u, head: (heads || {})[u.id] || '', usd: p ? p.usd || 0 : 0, rap: p ? p.rap || 0 : 0, count: p ? p.limiteds || 0 : 0, hidden: !!(p && p.inventoryPrivate), known: !!p };
    let text;
    if (!p) text = self ? lt('I don’t have your inventory scanned yet. Open your profile and it’ll show up soon.') : lt('I don’t have {name}’s inventory scanned yet.', { name: u.display });
    else if (c.hidden) text = self ? lt('Your inventory is private, so I can’t see your limiteds. Make it public in Privacy settings and I’ll pick it up on the next scan.') : lt('{name}’s inventory is private, so I can’t see their limiteds.', { name: u.display });
    else if (!c.count) text = self ? lt('You don’t own any limiteds yet. Want to see the most valuable ones?') : lt('{name} doesn’t own any limiteds.', { name: u.display });
    else text = self ? lt('Your limiteds are worth {value}.', { value: formatUSD(c.usd) }) : lt('{name}’s limiteds are worth {value}.', { name: u.display, value: formatUSD(c.usd) });
    const ok = p && !c.hidden && c.count;
    if (ok && self) { c.self = true; text = lt(any(RANKS[tierOf(c.usd)][2])); }
    return { text, cards: [c], chips: self ? (ok ? [{ label: lt('Play a Game'), act: 'say', value: '/play' }] : p && !c.count ? [{ label: lt('Top 5'), act: 'say', value: 'top 5 most valuable' }] : undefined) : ok ? [{ label: lt('Battle Them'), act: 'say', value: '/battle ' + u.name }] : undefined };
  }

  const SEGMENT = /^(.*(?:\+|,|&|\band\b|\bfor\b|\bvs\.?|\bor\b|->)\s*|)(\d{1,2}\s*x?\s+)?([^+,&]*)$/i;

  function valueLine(i) {
    const vars = { item: i.name, value: i.usd ? formatUSD(i.usd) : '', rap: i.rap ? formatNumber(i.rap) : '' };
    if (i.usd && i.rap) return lt('{item} is worth {value} with a RAP of R$ {rap}.', vars);
    if (i.usd) return lt('{item} is worth {value}.', vars);
    if (i.rap) return lt('{item} doesn’t have a RoUtility value yet with a RAP of R$ {rap}.', vars);
    return lt('{item} doesn’t have a RoUtility value yet.', vars);
  }

  function tradeReply(give, get) {
    const a = sideTotals(give);
    const b = sideTotals(get);
    const diff = a.usd ? (b.usd - a.usd) / a.usd : 0;
    const pct = Math.round(diff * 1000) / 10;
    const verdict = Math.abs(pct) < 3 ? lt('That trade is about even in value.') : pct >= 1000 ? lt('That trade is a massive win in value.') : pct > 0 ? lt('That trade is a win, {pct} in value.', { pct: pctText(pct) }) : pct <= -90 ? lt('That trade is a massive loss in value.') : lt('That trade is a loss, {pct} in value.', { pct: pctText(pct) });
    const missing = [...give.missing, ...get.missing];
    return {
      text: verdict + quip(pct, missing.length) + (missing.length ? ' ' + lt('I couldn’t find: {items}.', { items: missing.join(', ') }) : ''),
      cards: [{ type: 'trade', give: give.items.map(i => i.id), giveRobux: give.robux, get: get.items.map(i => i.id), getRobux: get.robux }],
      chips: [...evenChips(give, get, a.usd, b.usd), { label: lt('Open in Trade Calculator'), act: 'url', value: calcLink(give, get) }],
    };
  }

  function evenChips(give, get, a, b) {
    const gap = Math.abs(a - b);
    if (!a || !b || gap / Math.max(a, b) < 0.03 || gap < 5 || (b > a && gap / a > 0.4)) return [];
    const used = new Set([...give.items, ...get.items].map(i => String(i.id)));
    const fit = (items || []).filter(i => i.usd && !i.projected && !used.has(String(i.id)) && i.usd <= gap * 1.05 && i.usd >= gap * 0.75)
      .sort((x, y) => Math.abs(gap - x.usd) - Math.abs(gap - y.usd))[0];
    if (!fit) return [];
    const pack = (x, more) => ({ ids: [...x.items.map(i => i.id), ...(more ? [fit.id] : [])], robux: x.robux });
    return [{ label: a > b ? lt('Ask for {item}', { item: fit.name }) : lt('Add {item}', { item: fit.name }), act: 'trade', give: pack(give, a < b), get: pack(get, a > b) }];
  }

  const sideOf = (x) => ({ items: (x.ids || []).map(itemById).filter(Boolean), robux: x.robux || 0, missing: [] });

  function itemReply(i) {
    return { text: valueLine(i), cards: [{ type: 'item', id: i.id }], chips: [
      { label: lt('Compare'), act: 'fill', value: `/compare ${i.name} or ` },
      { label: lt('Plan a Trade'), act: 'url', value: '/dream-item#item=' + i.id },
    ] };
  }

  const any = (list) => list[Math.floor(Math.random() * list.length)];

  function hello() {
    return any([lt('Hey!'), lt('Yo, good to see you.'), lt('Welcome back, trader.')]);
  }

  function quip(pct, unsure) {
    if (unsure || Math.abs(pct) < 3) return '';
    if (pct >= 25) return ' ' + any([lt('Accept it before they wake up.'), lt('Screenshot this one.')]);
    if (pct > 0) return ' ' + any([lt('Nice and clean.'), lt('Not bad at all.')]);
    if (pct > -25) return ' ' + any([lt('Ask for a small add.'), lt('You can do better.')]);
    return ' ' + any([lt('Your limiteds are begging you not to.'), lt('Step away from the Accept button.')]);
  }

  function playReply() {
    return { text: lt('Pick a game:'), chips: [
      { label: lt('Higher or Lower'), act: 'say', value: '/higher' },
      { label: lt('Who’s That Limited?'), act: 'say', value: '/shadow' },
      { label: lt('Flip a Coin'), act: 'say', value: '/flip' },
    ] };
  }

  const pool = () => (items || []).filter(i => i.usd >= 20 && i.thumb && !i.projected);
  const noItems = () => ({ text: lt('I can’t reach the item list right now. Try again in a moment.') });
  const rowText = (n) => any([lt('{n} in a row! Next one:', { n }), lt('Yep, that’s {n}. Next one:', { n })]);

  function duel(streak) {
    const all = pool();
    if (all.length < 10) return noItems();
    const near = streak >= 10 ? 1.4 : streak >= 5 ? 2 : 4;
    let a = null;
    let fits = [];
    for (let n = 0; n < 20 && !fits.length; n++) {
      a = any(all);
      fits = all.filter((i) => {
        const r = Math.max(i.usd, a.usd) / Math.min(i.usd, a.usd);
        return r >= 1.12 && r <= near;
      });
    }
    if (!fits.length) fits = all.filter(i => i.usd !== a.usd);
    if (!fits.length) return noItems();
    return { text: streak ? rowText(streak) : lt('Which one is worth more?'), cards: [{ type: 'duel', ids: [a.id, any(fits).id], streak }] };
  }

  function shadow(streak) {
    const all = pool().filter(i => i.usd >= 100);
    if (all.length < 10) return noItems();
    const it = any(all);
    const ids = [it.id];
    while (ids.length < 4) {
      const o = any(all);
      if (!ids.includes(o.id)) ids.splice(Math.floor(Math.random() * (ids.length + 1)), 0, o.id);
    }
    return { text: streak ? rowText(streak) : lt('Who’s that limited?'), cards: [{ type: 'shadow', id: it.id, ids, streak }] };
  }

  function answer(m, c, id) {
    if (c.pick) return;
    c.pick = String(id);
    c.right = c.type === 'duel' ? String(c.ids.map(itemById).sort((a, b) => b.usd - a.usd)[0].id) : String(c.id);
    const best = state.best[c.type] || 0;
    if (c.pick === c.right) {
      const score = c.streak + 1;
      c.record = c.record || score > best;
      if (score > best) state.best = { ...state.best, [c.type]: score };
      redraw(m);
      save();
      if (score % 5 === 0) party();
      const next = c.type === 'duel' ? duel(score) : shadow(score);
      if (next.cards) next.cards[0].record = c.record;
      botSay([next], Date.now());
      return;
    }
    redraw(m);
    save();
    const chips = [{ label: lt('Play Again'), act: 'say', value: c.type === 'duel' ? '/higher' : '/shadow' }, { label: lt('Other Games'), act: 'say', value: '/play' }];
    if (c.record && c.streak > 1) {
      party();
      botSay([{ text: lt('Nope, but {n} in a row is your new best!', { n: c.streak }), chips }], Date.now());
    } else botSay([{ text: lt('Nope. You got {n} in a row, your best is {best}.', { n: c.streak, best }), chips }], Date.now());
  }

  const RANKS = [
    [0, LT('Fresh Spawn'), [LT('Everyone starts somewhere. Yours just has a lot of room to grow.'), LT('Your inventory has great acoustics. It echoes.')]],
    [25, LT('Street Trader'), [LT('You’ve got items. Plural! It’s happening.'), LT('One good trade away from being insufferable.')]],
    [250, LT('Dealer'), [LT('People open your profile and nod slowly.'), LT('You’ve said “small add?” at least once today.')]],
    [2500, LT('Shark'), [LT('Your trade requests make people nervous.'), LT('You read demand charts for fun. We can tell.')]],
    [25000, LT('Whale'), [LT('Your inventory has its own gravity.'), LT('People send you trades just to feel something.')]],
    [250000, LT('Dominus Lord'), [LT('At this point, the economy asks you for permission.'), LT('You don’t check prices. Prices check you.')]],
  ];

  function tierOf(usd) {
    let n = 0;
    while (RANKS[n + 1] && usd >= RANKS[n + 1][0]) n++;
    return n;
  }

  const BALL = [LT('The ball says yes. Loudly.'), LT('Signs point to a small overpay.'), LT('Ask again after they add.'), LT('Outlook good. Demand even better.'), LT('Absolutely not.'), LT('Yes, but act like you don’t want it.'), LT('The ball saw the RAP and left.'), LT('My sources say it’s projected.')];
  const roll = (n, not) => { let k = Math.floor(Math.random() * n); if (k === not) k = (k + 1) % n; return k; };

  function ballReply(q) {
    if (!q) return { text: lt('Ask it something, like {example}.', { example: '/8ball should I accept?' }), chips: [fill(findCommand('8ball'))] };
    return { cards: [{ type: 'ball', n: roll(BALL.length) }] };
  }

  function flipReply() {
    return { cards: [{ type: 'coin', side: roll(2) }] };
  }

  function mysteryReply() {
    const all = pool();
    if (!all.length) return noItems();
    return { text: lt('Something’s in here. Want to see it?'), cards: [{ type: 'mystery', id: any(all).id }] };
  }

  async function battleReply(q) {
    const id = document.querySelector('meta[name="user-data"]')?.dataset.userid;
    if (!id) return { text: lt('Sign in to Roblox first.') };
    const [mine, theirs] = await Promise.all([playerReply(id, true), playerReply(q, false)]);
    const a = (mine.cards || [])[0];
    const b = (theirs.cards || [])[0];
    if (!b || !b.known || b.hidden) return theirs;
    if (!a || !a.known || a.hidden) return mine;
    if (a.id === b.id) return { text: lt('You can’t battle yourself. You’d both lose.') };
    const won = a.usd >= b.usd;
    return { text: won ? any([lt('You win. Be nice about it.'), lt('Not even close to a fair fight.')]) : any([lt('They win. We don’t talk about this one.'), lt('You lost, but you lost with style.')]), cards: [{ type: 'battle', a, b }], chips: [{ label: lt('My Rank'), act: 'say', value: '/me' }], won };
  }

  function ask(label, job) {
    push('me', { text: label });
    render();
    save();
    sayChain = sayChain.then(async () => {
      const since = Date.now();
      typing = true;
      render();
      const reply = await job().catch(() => [{ text: lt('Something went wrong on my end. Try that again in a moment.') }]);
      typing = false;
      await sayNow(reply, since);
    }).catch(() => {});
    return sayChain;
  }

  function party() {
    if (!shell || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = el('div', 'routility-bot-party');
    box.setAttribute('aria-hidden', 'true');
    for (let n = 0; n < 36; n++) {
      const p = el('span');
      p.style.cssText = `left:${Math.random() * 100}%;background:hsl(${Math.floor(Math.random() * 360)} 90% 62%);animation-delay:${(Math.random() * 0.35).toFixed(2)}s;--x:${Math.floor(Math.random() * 80 - 40)}px;--r:${Math.floor(Math.random() * 720 - 360)}deg`;
      box.appendChild(p);
    }
    shell.appendChild(box);
    setTimeout(() => box.remove(), 2400);
  }

  function calcLink(give, get) {
    const side = (x) => [...x.items.map(i => 'i' + i.id), ...(x.robux ? ['r' + x.robux] : [])].join(',');
    const n = Math.min(4, Math.max(give.items.length + (give.robux ? 1 : 0), get.items.length + (get.robux ? 1 : 0), 1));
    return `/trade-calculator#give=${side(give)}&get=${side(get)}&giveSlots=${Math.max(4, n)}`;
  }

  function pctText(p) {
    const n = Math.abs(p) >= 100 ? formatNumber(Math.round(p)) : String(p);
    return (p > 0 ? '+' : '') + n + '%';
  }

  function toggleReply(f, on) {
    const cur = settings[f.key] ?? f.def;
    if (cur === on) return { text: on ? lt('{feature} is already on.', { feature: lt(f.title) }) : lt('{feature} is already off.', { feature: lt(f.title) }), cards: [{ type: 'feature', key: f.key }] };
    return { text: on ? lt('Want me to turn on {feature}?', { feature: lt(f.title) }) : lt('Want me to turn off {feature}?', { feature: lt(f.title) }), cards: [{ type: 'feature', key: f.key }] };
  }

  const HOME_CHIPS = [
    { label: '/value', act: 'fill', value: '/value ' },
    { label: '/trade', act: 'fill', value: '/trade ' },
    { label: '/battle', act: 'fill', value: '/battle ' },
    { label: '/me', act: 'say', value: '/me' },
    { label: '/play', act: 'say', value: '/play' },
    { label: '/help', act: 'say', value: '/help' },
  ];

  function intro() {
    return { text: lt('I can check what a limited is worth, size up a trade, look up any player and find any RoUtility setting. Type / to see my commands, or tap one:'), chips: HOME_CHIPS };
  }

  const CANNED = {
    'how do i check a value?': () => [{ text: lt('Just type an item name, like “Dominus Frigidus”, “valk” or “sparkle time fedora”. I’ll show its value, RAP, demand and the last 30 days. You can also ask for the most valuable items or projecteds.'), chips: [{ label: 'valk', act: 'say', value: 'valk' }, { label: lt('Top 5'), act: 'say', value: 'top 5 most valuable' }, { label: lt('Projected'), act: 'say', value: 'projected' }] }],
    'how do i check a trade?': () => [{ text: lt('Write what you give, then “{for}”, then what you get. Use + between items. For example:', { for: 'for' }), chips: [{ label: 'valk + 10k robux for dominus frigidus', act: 'say', value: 'valk + 10k robux for dominus frigidus' }] }],
    'what can routility do?': () => [{ text: lt('A lot! Values and demand on every limited, a trade calculator, trade ads, profile and inventory values, server regions, a forum, and dozens of small fixes to Roblox. Ask me about any of it, like “server regions” or “streamer mode”.'), chips: [{ label: lt('Open Settings'), act: 'url', value: '/my/account#!/routility' }] }],
  };

  function onboard() {
    return [
      { text: me() ? lt('Hey {name}! I’m the RoUtility bot. I live here in your chat.', { name: me() }) : lt('Hey! I’m the RoUtility bot. I live here in your chat.') },
      intro(),
    ];
  }

  function tellNews() {
    if (state.news) return;
    state.news = true;
    save();
    if (state.msgs.length) botSay([{ text: lt('I got rebuilt! Limiteds show up in 3D, trades go on a scale, and you can drag any limited or player from Roblox straight into this chat. Try one:'), chips: [{ label: '/value valk', act: 'say', value: '/value valk' }, { label: lt('My Rank'), act: 'say', value: '/me' }, { label: '/mystery', act: 'say', value: '/mystery' }, { label: '/help', act: 'say', value: '/help' }] }]);
  }

  function listOf(names) {
    const lang = document.documentElement.dataset.routilityLang || 'en';
    try {
      return new Intl.ListFormat(lang === 'zh-cn' ? 'zh-CN' : lang === 'zh-tw' ? 'zh-TW' : lang, { type: 'conjunction' }).format(names);
    } catch {
      return names.join(', ');
    }
  }

  async function tellOthers() {
    if (telling || !state.onboarded || !others.length) return;
    if (others.every(n => state.told.includes(n))) return;
    telling = true;
    const st = await new Promise(r => chrome.storage.local.get(KEY, r));
    const told = new Set([...state.told, ...(((st[KEY] || {}).told) || [])]);
    const fresh = others.filter(n => !told.has(n));
    state.told = [...told, ...fresh];
    if (fresh.length) {
      save();
      await botSay([{ text: lt('Heads up: I noticed you also use {list}. When another extension already shows the same row, link or button as RoUtility, I hide RoUtility’s copy so nothing shows twice. You can still change any of it in Settings.', { list: listOf(fresh) }), chips: [{ label: lt('Open Settings'), act: 'url', value: '/my/account#!/routility' }] }]);
    }
    telling = false;
  }

  function me() {
    return document.querySelector('meta[name="user-data"]')?.dataset.displayname || document.querySelector('meta[name="user-data"]')?.dataset.name || '';
  }

  function push(from, msg) {
    state.msgs.push({ from, t: Date.now(), ...msg });
    if (state.msgs.length > MAX) state.msgs = state.msgs.slice(-MAX);
  }

  let sayChain = Promise.resolve();

  function botSay(list, since) {
    sayChain = sayChain.then(() => sayNow(list, since)).catch(() => {});
    return sayChain;
  }

  async function sayNow(list, since) {
    for (const m of list) {
      if (!since) await wait(260);
      typing = true;
      render();
      await wait(since ? Math.max(0, 250 - (Date.now() - since)) : Math.min(1400, 650 + (m.text || '').length * 7 + (m.cards || []).length * 250));
      typing = false;
      const last = state.msgs[state.msgs.length - 1];
      if (last && last.from === 'bot' && m.text && !m.cards && last.text === m.text && Date.now() - last.t < 30000) { render(); continue; }
      const { won, ...msg } = m;
      push('bot', msg);
      if (won) party();
      if (!state.open || state.collapsed) state.unread = true;
      render();
    }
    save();
  }

  async function userSay(text) {
    const clean = String(text || '').trim().slice(0, 300);
    if (!clean) return;
    push('me', { text: clean });
    render();
    save();
    const canned = CANNED[clean.toLowerCase()];
    sayChain = sayChain.then(async () => {
      const since = Date.now();
      typing = true;
      render();
      const reply = canned ? canned() : await brain(clean).catch(() => [{ text: lt('Something went wrong on my end. Try that again in a moment.') }]);
      typing = false;
      if (!reply.length) return render();
      await sayNow(reply, since);
    }).catch(() => {});
    return sayChain;
  }

  function avatar(cls) {
    const wrap = el('span', 'react-chat-avatar-headshot inline-flex shrink-0 size-800 radius-circle bg-shift-300 clip' + (cls ? ' ' + cls : ''));
    const box = el('span', 'thumbnail-2d-container float-left overflow-hidden block height-full width-full');
    const img = el('img', 'size-full height-full width-full object-cover');
    img.src = AVATAR;
    img.alt = NAME;
    box.appendChild(img);
    wrap.appendChild(box);
    return wrap;
  }

  function iconButton(icon, label, onClick) {
    const b = el('button', 'foundation-web-icon-button relative clip group/interactable focus-visible:outline-focus disabled:outline-none cursor-pointer relative flex items-center justify-center padding-none stroke-none select-none size-800 radius-circle bg-action-link');
    b.type = 'button';
    b.setAttribute('aria-label', label);
    b.dataset.rtTip = label;
    b.appendChild(el('div', STATE_LAYER));
    b.appendChild(el('span', `icon ${icon} size-500 content-emphasis`));
    b.addEventListener('click', (e) => { e.stopPropagation(); onClick(); });
    return b;
  }

  function lastPreview() {
    if (typing) return lt('Typing…');
    const last = [...state.msgs].reverse().find(m => m.text);
    if (!last) return lt('Values, trades and RoUtility help');
    return last.from === 'me' ? lt('You: {text}', { text: last.text }) : last.text;
  }

  function placeRow() {
    const list = document.querySelector(':is(#chat-container, .react-chat-root) .react-chat-thread-list');
    const off = !list && document.querySelector(':is(#chat-container, .react-chat-root) [data-testid="react-chat-disabled"]');
    if (!list && !off) return;
    let row = (list || off.parentElement).querySelector(':scope > .routility-bot-row');
    if (!row) {
      row = el('button', 'react-chat-row flex width-full shrink-0 items-center gap-medium padding-x-medium padding-y-xsmall text-left bg-none stroke-none cursor-pointer hover:bg-shift-100 routility-injected routility-bot-row');
      row.type = 'button';
      const pic = el('div', 'relative shrink-0');
      pic.appendChild(avatar());
      pic.appendChild(el('span', 'routility-bot-dot'));
      const body = el('div', 'react-chat-row-body flex min-width-none grow-1 flex-col gap-xxsmall');
      const line = el('div', 'react-chat-row-title-line flex min-width-none items-center justify-between gap-small');
      line.append(el('span', 'react-chat-row-title min-width-none grow-1 content-emphasis text-body-medium', NAME), el('span', 'shrink-0 text-caption-medium content-muted routility-bot-tag', lt('Bot')));
      body.append(line, el('span', 'react-chat-row-preview text-caption-medium text-truncate-end content-muted routility-bot-preview'));
      row.append(pic, body);
      row.addEventListener('click', () => openBot());
    }
    if (list && list.firstElementChild !== row) list.prepend(row);
    if (off && off.previousElementSibling !== row) off.before(row);
    const prev = row.querySelector('.routility-bot-preview');
    const text = lastPreview();
    if (prev.textContent !== text) prev.textContent = text;
    row.classList.toggle('routility-bot-unread', state.unread);
    row.classList.toggle('routility-bot-row-typing', typing);
    const picked = !!(state.open && list && list.closest('.react-chat-window'));
    row.classList.toggle('react-chat-row-selected', picked);
    if (picked) row.setAttribute('aria-current', 'true');
    else row.removeAttribute('aria-current');
  }

  function chatWindow() {
    return document.querySelector(':is(#chat-container, .react-chat-root) .react-chat-window');
  }

  function paneOf(win) {
    return win && win.querySelector(':scope > .react-chat-window-conversation-pane');
  }

  function paneContent(pane) {
    return pane && pane.querySelector(':scope > :not(.react-chat-window-controls):not(.routility-bot-shell)');
  }

  function dialogHost() {
    const win = chatWindow();
    if (win) {
      const pane = paneOf(win);
      return !pane || pane.hidden || win.classList.contains('react-chat-window-single-pane') ? win : pane;
    }
    const root = document.querySelector('.react-chat-root');
    return root && root.firstElementChild;
  }

  let covered = null;

  function openBot() {
    state.open = true;
    state.collapsed = false;
    state.unread = false;
    covered = paneContent(paneOf(chatWindow()));
    save();
    render();
    shell?.querySelector('textarea')?.focus();
  }

  function closeBot() {
    state.open = false;
    covered = null;
    save();
    shell?.remove();
    shell = null;
    placeRow();
  }

  document.addEventListener('click', (e) => {
    if (!state.open || !shell || !shell.classList.contains('routility-bot-pane')) return;
    const t = e.target;
    if (!t.closest || t.closest('.routility-bot-row, .routility-bot-shell')) return;
    if (t.closest(':is(#chat-container, .react-chat-root) .react-chat-window-list-pane button')) closeBot();
  }, true);

  function buildShell() {
    const s = el('section', 'react-chat-dialog-shell react-chat-top-radius flex width-[260px] pointer-events-auto flex-col overflow-hidden bg-surface-100 stroke-standard stroke-muted shadow-transient-high clip content-default routility-injected routility-bot-shell');
    s.setAttribute('aria-label', NAME);
    const head = el('div', 'react-chat-dialog-header react-chat-pane-header react-chat-top-radius flex width-full shrink-0 items-center gap-small overflow-hidden bg-surface-100 padding-x-small padding-y-small cursor-pointer');
    head.setAttribute('role', 'button');
    head.tabIndex = 0;
    head.setAttribute('aria-label', NAME);
    const main = el('div', 'react-chat-dialog-header-main flex min-width-0 grow-1 items-center gap-small overflow-hidden');
    const wrap = el('span', 'react-chat-dialog-avatar-wrap relative shrink-0');
    wrap.appendChild(avatar());
    const names = el('span', 'flex min-width-0 grow-1 flex-col');
    const titleRow = el('span', 'flex min-width-0 items-center gap-xsmall shrink-0');
    titleRow.appendChild(el('span', 'react-chat-dialog-title min-width-0 grow-1 text-title-medium content-emphasis text-truncate-end', NAME));
    names.append(titleRow, el('span', 'text-caption-small content-muted shrink-0 routility-bot-sub', lt('Values, trades and games')));
    main.append(wrap, names);
    const actions = el('div', 'react-chat-dialog-header-actions flex shrink-0 items-center gap-xsmall');
    actions.append(
      iconButton('icon-regular-gear', lt('RoUtility Settings'), () => { location.href = '/my/account#!/routility'; }),
      iconButton('icon-regular-x', lt('Close'), closeBot),
    );
    actions.lastElementChild.classList.add('routility-bot-close');
    head.append(main, actions);
    const toggle = () => {
      if (s.classList.contains('routility-bot-pane')) return;
      state.collapsed = !state.collapsed;
      if (!state.collapsed) state.unread = false;
      save();
      render();
    };
    head.addEventListener('click', toggle);
    head.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    const scroll = el('div', 'react-chat-dialog-scroll flex min-height-0 grow-1 basis-0 flex-col scroll-y bg-surface-100 routility-bot-scroll');
    const ul = el('ul', 'margin-top-auto flex flex-col gap-medium bg-surface-100 padding-bottom-medium padding-top-small routility-bot-list');
    scroll.appendChild(ul);
    const foot = el('div', 'flex items-end bg-surface-100 padding-bottom-medium padding-x-medium padding-top-small routility-bot-foot');
    const box = el('div', 'flex fill flex-col width-full gap-small react-chat-message-input width-full');
    const ta = el('textarea', 'foundation-web-text-area foundation-web-input outline-none radius-medium content-emphasis placeholder:content-muted bg-none stroke-standard stroke-contrast-alpha focus-within:stroke-system-emphasis text-body-small placeholder:text-body-small padding-x-medium padding-y-small react-chat-message-input-textarea max-height-[96px] scroll-y routility-bot-input');
    ta.rows = 1;
    ta.placeholder = lt('Type / for commands');
    ta.setAttribute('aria-label', lt('Message the RoUtility bot'));
    ta.maxLength = 300;
    const grow = () => { ta.style.height = 'auto'; ta.style.height = Math.min(96, ta.scrollHeight + 2) + 'px'; };
    const sug = el('div', 'routility-bot-suggest');
    let picks = [];
    let mode = '';
    let active = 0;
    let moved = false;
    const clear = () => { picks = []; mode = ''; active = 0; moved = false; sug.textContent = ''; };
    const mark = () => [...sug.children].forEach((b, i) => b.classList.toggle('routility-bot-suggest-on', i === active));
    const split = () => {
      const m = ta.value.match(/^(\/\S+\s+)([\s\S]*)$/);
      return m ? { head: m[1], body: m[2] } : { head: '', body: ta.value };
    };
    const accept = (pick) => {
      if (mode === 'cmd') {
        clear();
        if (!pick.args) { ta.value = ''; grow(); userSay('/' + pick.name); return; }
        ta.value = '/' + pick.name + ' ';
        grow();
        ta.focus();
        suggest();
        return;
      }
      const { head, body } = split();
      const m = body.match(SEGMENT);
      ta.value = head + (m ? m[1] + (m[2] || '') : '') + pick.name;
      clear();
      grow();
      ta.focus();
    };
    const suggest = () => {
      clear();
      const v = ta.value;
      const cm = v.match(/^\/(\S*)$/);
      if (cm) {
        const q = cm[1].toLowerCase();
        picks = COMMANDS.filter(c => !c.hidden).filter(c => c.name.startsWith(q) || (q && c.alias.some(a => a.startsWith(q))));
        mode = picks.length ? 'cmd' : '';
        for (const c of picks) {
          const b = el('button', 'routility-bot-suggest-item routility-bot-cmd');
          b.type = 'button';
          const top = el('span', 'routility-bot-cmd-top');
          top.append(el('span', 'text-caption-medium content-emphasis routility-bot-cmd-name', '/' + c.name), el('span', 'text-caption-small content-muted', argText(c)));
          const words = el('span', 'routility-bot-cmd-words');
          words.append(top, el('span', 'text-caption-small content-muted text-truncate-end routility-bot-cmd-desc', lt(c.desc)));
          b.append(cmdIcon(c), words);
          b.addEventListener('mousedown', (e) => { e.preventDefault(); accept(c); });
          sug.appendChild(b);
        }
        mark();
        return;
      }
      if (!items) return;
      const cmdName = (v.match(/^\/(\S+)\s/) || [])[1];
      const c = cmdName ? findCommand(cmdName) : null;
      if (cmdName && !(c && ['value', 'trade', 'compare'].includes(c.name))) return;
      const m = split().body.match(SEGMENT);
      const q = m ? norm(m[3]).replace(FILLER, ' ').replace(/\s+/g, ' ').trim() : '';
      if (q.length < 2 || /^[\d.,]+\s*(k|m)?\s*(robux|r\$|rbx)?$/.test(q)) return;
      picks = findItems(q, 3).filter(h => h.score >= 70 && h.item.n !== q).map(h => h.item);
      mode = picks.length ? 'item' : '';
      for (const i of picks) {
        const b = el('button', 'routility-bot-suggest-item');
        b.type = 'button';
        b.append(thumb(i, 20), el('span', 'text-caption-medium content-emphasis text-truncate-end', i.name), el('span', 'text-caption-small content-muted', i.usd ? shortUSD(i.usd) : ''));
        b.addEventListener('mousedown', (e) => { e.preventDefault(); accept(i); });
        sug.appendChild(b);
      }
      mark();
    };
    ta.addEventListener('focus', () => { if (!items) loadItems(); loadFeatures(); });
    ta.addEventListener('input', () => { grow(); suggest(); });
    ta.addEventListener('blur', clear);
    ta.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (picks.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        e.preventDefault();
        moved = true;
        active = (active + (e.key === 'ArrowDown' ? 1 : -1) + picks.length) % picks.length;
        mark();
        return;
      }
      if (picks.length && (e.key === 'Tab' || (e.key === 'Enter' && !e.shiftKey && !e.isComposing && (mode === 'cmd' || moved)))) { e.preventDefault(); accept(picks[active]); return; }
      if (e.key === 'Escape' && picks.length) { e.preventDefault(); clear(); return; }
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        const v = ta.value;
        ta.value = '';
        clear();
        grow();
        userSay(v);
      }
    });
    box.append(sug, el('div', 'routility-bot-here'), ta);
    dropZone(s);
    foot.appendChild(box);
    s.append(head, scroll, foot);
    return s;
  }

  function bubble(m) {
    const li = el('li');
    const group = el('ul', 'react-chat-message-group flex flex-col');
    const row = el('li', 'flex gap-small padding-x-medium ' + (m.from === 'me' ? 'justify-end' : 'justify-start'));
    if (m.from !== 'me') {
      const a = el('span', 'react-chat-message-avatar shrink-0');
      a.appendChild(avatar());
      row.appendChild(a);
    }
    const col = el('div', 'flex max-width-[196px] flex-col gap-xxsmall ' + (m.from === 'me' ? 'items-end' : 'items-start') + ' routility-bot-col');
    if (m.text) {
      const line = el('div', 'flex items-center gap-xsmall');
      const b = el('div', 'react-chat-message-bubble padding-x-medium padding-y-small text-body-small react-chat-message-bubble-single ' + (m.from === 'me' ? 'react-chat-message-bubble-outgoing content-action-emphasis' : 'react-chat-message-bubble-incoming content-emphasis'));
      b.appendChild(el('span', 'text-body-small routility-bot-text', m.text));
      line.appendChild(b);
      col.appendChild(line);
    }
    for (const c of m.cards || []) {
      const node = card(c, m);
      if (node) col.appendChild(node);
    }
    if (m.chips && m.chips.length) {
      const chips = el('div', 'routility-bot-chips');
      if (m.chips.length === 6 && m.chips.every(c => /^\/\S+$/.test(c.label))) chips.classList.add('routility-bot-chips-even');
      for (const c of m.chips) {
        const b = el('button', 'routility-bot-chip text-caption-medium', c.label);
        b.type = 'button';
        b.addEventListener('click', () => chip(c));
        chips.appendChild(b);
      }
      col.appendChild(chips);
    }
    row.appendChild(col);
    group.appendChild(row);
    li.appendChild(group);
    return li;
  }

  function chip(c) {
    if (c.act === 'fill') {
      const ta = shell?.querySelector('.routility-bot-input');
      if (!ta) return;
      ta.value = c.value;
      ta.focus();
      ta.setSelectionRange(ta.value.length, ta.value.length);
      ta.dispatchEvent(new Event('input'));
      return;
    }
    if (c.act === 'trade') { ask(c.label, async () => { await loadItems(); return [tradeReply(sideOf(c.give), sideOf(c.get))]; }); return; }
    if (c.act === 'say') userSay(c.value);
    else if (c.act === 'url') {
      const u = new URL(c.value, location.origin);
      if (u.pathname === RoUtilityPath() && u.hash) { location.href = u.href; location.reload(); }
      else location.href = u.href;
    }
  }

  function cmdIcon(c) {
    const box = el('span', 'routility-bot-cmd-icon');
    box.appendChild(el('span', 'icon icon-regular-' + c.icon));
    return box;
  }

  function hereNow() {
    const path = RoUtilityPath();
    const item = (path.match(/^\/catalog\/(\d+)/) || [])[1];
    if (item && items) {
      const i = itemById(item);
      if (i) return { key: 'i' + item, label: lt('Look up {name}', { name: i.name }), go: () => userSay('/value ' + i.name) };
    }
    const user = (path.match(/^\/users\/(\d+)\/profile/) || [])[1];
    const mine = document.querySelector('meta[name="user-data"]')?.dataset.userid;
    if (user && user !== mine) return { key: 'u' + user, label: lt('Look up this player'), go: () => ask(lt('Look up this player'), async () => [await playerReply(user, false)]) };
    return null;
  }

  function placeHere() {
    const box = shell.querySelector('.routility-bot-here');
    if (!items && /^\/catalog\/\d/.test(RoUtilityPath()) && !placeHere.asked) { placeHere.asked = true; loadItems().then(render); }
    const h = hereNow();
    const key = h ? h.key : '';
    if ((box.dataset.key || '') === key) return;
    box.dataset.key = key;
    box.textContent = '';
    if (!h) return;
    const b = el('button', 'routility-bot-here-btn text-caption-medium');
    b.type = 'button';
    b.append(el('span', 'icon icon-regular-magnifying-glass'), el('span', 'text-truncate-end', h.label));
    b.addEventListener('click', h.go);
    box.appendChild(b);
  }

  const LINK = /\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(catalog|bundles|users)\/(\d+)/i;
  const dragged = { link: '' };

  document.addEventListener('dragstart', (e) => {
    const a = e.target && e.target.closest && e.target.closest('a[href]');
    const near = a || (e.target.closest && e.target.closest('li, .item-card, .list-item')?.querySelector('a[href*="/catalog/"], a[href*="/bundles/"], a[href*="/users/"]'));
    const m = near && LINK.exec(near.getAttribute('href') || '');
    dragged.link = m ? m[0] : '';
    if (m && shell && !state.collapsed && !(shell.contains(e.target))) shell.classList.add('routility-bot-ready');
  }, true);
  document.addEventListener('dragend', () => { dragged.link = ''; shell?.classList.remove('routility-bot-ready', 'routility-bot-over'); }, true);

  function dropZone(s) {
    const zone = el('div', 'routility-bot-drop');
    const spot = (name, icon, label) => {
      const d = el('div', 'routility-bot-spot routility-bot-spot-' + name);
      d.append(el('span', 'icon icon-regular-' + icon), el('span', 'text-label-medium', label));
      d.addEventListener('dragenter', () => { d.classList.add('routility-bot-spot-on'); });
      d.addEventListener('dragover', () => { d.classList.add('routility-bot-spot-on'); });
      d.addEventListener('dragleave', () => { d.classList.remove('routility-bot-spot-on'); });
      d.addEventListener('drop', (e) => {
        e.preventDefault();
        e.stopPropagation();
        d.classList.remove('routility-bot-spot-on');
        s.classList.remove('routility-bot-ready', 'routility-bot-over');
        const m = LINK.exec(dragged.link) || LINK.exec(e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain') || '');
        dragged.link = '';
        if (m) dropped(name, m[1].toLowerCase(), m[2]);
      });
      return d;
    };
    const row = el('div', 'routility-bot-spots');
    row.append(spot('give', 'backpack', lt('I Give')), spot('get', 'gift-card', lt('I Get')));
    zone.append(spot('look', 'magnifying-glass', lt('Look It Up')), row);
    s.appendChild(zone);
    s.addEventListener('dragover', (e) => {
      if (!s.classList.contains('routility-bot-ready')) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    });
  }

  async function dropped(where, kind, id) {
    if (kind === 'users') { ask(lt('Look up this player'), async () => [await playerReply(id, false)]); return; }
    if (!items) await loadItems();
    const i = kind === 'bundles' ? (items || []).find(x => String(x.bundleId) === id) : itemById(id);
    if (!i) { botSay([{ text: lt('This item doesn’t have a RoUtility value. Values are only for limiteds.') }], Date.now()); return; }
    if (where === 'look') { userSay('/value ' + i.name); return; }
    const last = state.msgs[state.msgs.length - 1];
    const open = last && last.from === 'bot' && last.cards && last.cards[0] && last.cards[0].type === 'trade' && last.cards[0].build ? last : null;
    const c = open ? open.cards[0] : { type: 'trade', build: true, give: [], get: [], giveRobux: 0, getRobux: 0 };
    c.was = c.tilt || 0;
    if (c[where].length < 4) c[where] = [...c[where], i.id];
    const give = sideOf({ ids: c.give, robux: c.giveRobux });
    const get = sideOf({ ids: c.get, robux: c.getRobux });
    const full = c.give.length && c.get.length;
    const text = full ? tradeReply(give, get).text : lt('Got it. Now drop something on the other side.');
    const chips = full ? tradeReply(give, get).chips : undefined;
    if (!open) { botSay([{ text, cards: [c], chips }], Date.now()); return; }
    Object.assign(open, { text, chips, t: Date.now() });
    redraw(open);
    save();
  }

  const DAY = 86400;
  const live = (m) => !!m && Date.now() - m.t < 4000 && !calm.matches;

  function countUp(node, value, format, go) {
    node.textContent = format(value);
    if (!go || !value) return node;
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, Math.max(0, (now - t0) / 900));
      node.textContent = format(k === 1 ? value : value * (1 - Math.pow(1 - k, 4)));
      if (k < 1) requestAnimationFrame(step);
    };
    node.textContent = format(0);
    requestAnimationFrame(step);
    return node;
  }

  let stageJob = null;
  function stage(i, m, opts = {}) {
    const box = el('div', 'routility-bot-stage routility-bot-tier-' + tierOf(i.usd || 0) + (opts.dark ? ' routility-bot-dark' : ''));
    const pic = el('img', 'routility-bot-stage-pic');
    pic.src = i.thumb || '';
    pic.alt = '';
    pic.draggable = false;
    const canvas = el('canvas', 'routility-bot-stage-3d');
    canvas.setAttribute('aria-hidden', 'true');
    box.append(el('span', 'routility-bot-ring'), pic, canvas);
    let on = false;
    const load = () => {
      if (on) return;
      on = true;
      stageJob = stageJob || import(chrome.runtime.getURL('src/preview/stage.js'));
      stageJob.then(x => x.mount(canvas, {
        item: { id: String(i.id), bundle: i.bundleId ? String(i.bundleId) : '', thumb: '' },
        color: getComputedStyle(box).getPropertyValue('--tier').trim(),
        load: itemModel,
        onReady: () => box.classList.add('routility-bot-stage-on'),
      })).catch(() => { stageJob = null; });
    };
    if (m && m.t > BORN) load();
    else box.addEventListener('pointerenter', load, { once: true });
    return box;
  }

  function line(label, node) {
    const row = el('div', 'routility-bot-line');
    row.append(el('span', 'text-caption-medium content-muted', label), node);
    return row;
  }

  function moneyLines(box, d, m) {
    const show = window.RoUtilityUI.shows('Bot');
    const go = live(m);
    if (show.value && d.value > 0) {
      const v = el('span', 'routility-bot-money routility-bot-money-value');
      v.append(el('span', 'routility-val-icon'), countUp(el('span'), d.value, n => formatNumber(Math.round(n)), go));
      box.appendChild(line(lt('Value'), v));
    }
    box.appendChild(line(lt('Price'), d.usd ? countUp(el('span', 'routility-bot-money routility-bot-money-usd'), d.usd, n => '~' + formatUSD(n), go) : el('span', 'routility-bot-money', '-')));
    if (d.rap) {
      const v = el('span', 'routility-bot-money');
      v.append(el('span', 'icon icon-regular-robux size-400'), document.createTextNode(formatNumber(Math.round(d.rap))));
      box.appendChild(line('RAP', v));
    }
  }

  function fan(c, m) {
    const box = el('div', 'routility-bot-fan');
    const draw = () => {
      const top = (c.top || []).map(itemById).filter(Boolean);
      box.textContent = '';
      box.hidden = !top.length;
      top.forEach((i, n) => {
        const t = thumb(i, 46);
        t.style.setProperty('--n', n - (top.length - 1) / 2);
        window.RoUtilityUI.itemTip(t, { name: i.name, usd: Number(i.usd) || 0, rap: Number(i.rap) || 0 });
        box.appendChild(t);
      });
    };
    draw();
    if (!c.top && m && m.t > BORN) {
      box.hidden = false;
      for (let n = 0; n < 5; n++) { const t = thumb(null, 46); t.classList.add('routility-bot-spark-loading'); t.style.setProperty('--n', n - 2); box.appendChild(t); }
      Promise.all([items || loadItems(), collectibles(c.id, { pages: 15 })]).then(([, inv]) => {
        const find = catalogFor(items);
        const seen = new Map();
        for (const x of (inv && inv.items) || []) { const i = find(x); if (i) seen.set(String(i.id), i); }
        c.top = [...seen.values()].sort((x, y) => (y.usd || 0) - (x.usd || 0)).slice(0, 5).map(i => i.id);
        draw();
        save();
      }).catch(() => { c.top = []; draw(); });
    }
    return box;
  }

  function headPic(c, size) {
    const pic = el('span', 'routility-bot-thumb routility-bot-head');
    pic.style.width = pic.style.height = size + 'px';
    if (c.head) { const img = el('img'); img.src = c.head; img.alt = ''; pic.appendChild(img); }
    return pic;
  }

  function fight(left, right, rounds, m) {
    const box = el('div', 'routility-bot-card routility-bot-fight' + (live(m) ? ' routility-bot-live' : ''));
    const top = el('div', 'routility-bot-corners');
    let a = 0;
    let b = 0;
    const list = el('div', 'routility-bot-rounds');
    rounds.filter(x => x.a || x.b).forEach((x, n) => {
      const win = x.a === x.b ? 0 : (x.a > x.b) !== !!x.low ? -1 : 1;
      if (win < 0) a++;
      if (win > 0) b++;
      const max = Math.max(x.a, x.b) || 1;
      const row = el('div', 'routility-bot-round');
      row.style.setProperty('--n', n);
      const head = el('div', 'routility-bot-round-head');
      head.append(el('span', 'text-caption-medium ' + (win < 0 ? 'routility-bot-won' : 'content-muted'), x.text(x.a)), el('span', 'text-caption-small content-muted', x.label), el('span', 'text-caption-medium ' + (win > 0 ? 'routility-bot-won' : 'content-muted'), x.text(x.b)));
      const bars = el('div', 'routility-bot-vs-bars');
      for (const [v, side] of [[x.a, -1], [x.b, 1]]) {
        const bar = el('span', win === side ? 'routility-bot-vs-win' : '');
        const inner = el('span');
        inner.style.width = Math.max(4, v / max * 100) + '%';
        bar.appendChild(inner);
        bars.appendChild(bar);
      }
      row.append(head, bars);
      list.appendChild(row);
    });
    left.classList.toggle('routility-bot-champ', a > b);
    right.classList.toggle('routility-bot-champ', b > a);
    top.append(left, el('span', 'routility-bot-vs text-title-medium', 'VS'), right);
    box.append(top, list);
    return box;
  }

  function corner(href, pic, name) {
    const x = el('a', 'routility-bot-corner');
    x.href = href;
    x.draggable = false;
    x.append(pic, el('span', 'text-caption-medium content-emphasis routility-bot-item-name', name));
    return x;
  }

  function scale(c, m, give, get, pct) {
    const lean = !give && !get ? 0 : !give ? 14 : !get ? -14 : Math.max(-14, Math.min(14, pct * 0.35));
    const from = c.build && Number.isFinite(c.was) ? c.was : 0;
    c.tilt = lean;
    const box = el('div', 'routility-bot-scale');
    const go = live(m);
    box.style.setProperty('--lean', (go ? from : lean) + 'deg');
    const pan = (ids, robux, cls) => {
      const p = el('div', 'routility-bot-pan ' + cls);
      const pile = el('div', 'routility-bot-pile');
      for (const i of ids.map(itemById).filter(Boolean).slice(0, 4)) {
        const t = thumb(i, ids.length + (robux ? 1 : 0) > 2 ? 34 : ids.length + (robux ? 1 : 0) > 1 ? 36 : 48);
        window.RoUtilityUI.itemTip(t, { name: i.name, usd: Number(i.usd) || 0, rap: Number(i.rap) || 0 });
        pile.appendChild(t);
      }
      if (robux) { const t = el('span', 'routility-bot-thumb routility-bot-bux'); t.appendChild(el('span', 'icon icon-regular-robux size-400')); t.dataset.rtTip = 'R$ ' + formatNumber(robux); pile.appendChild(t); }
      p.append(pile, el('span', 'routility-bot-plate'));
      return p;
    };
    const beam = el('div', 'routility-bot-beam');
    beam.append(pan(c.give || [], c.giveRobux, 'routility-bot-pan-l'), pan(c.get || [], c.getRobux, 'routility-bot-pan-r'));
    box.append(beam, el('span', 'routility-bot-post'));
    if (go) requestAnimationFrame(() => requestAnimationFrame(() => box.style.setProperty('--lean', lean + 'deg')));
    return box;
  }

  function short(n) {
    const [d, u] = n >= 1e9 ? [1e9, 'B'] : n >= 1e6 ? [1e6, 'M'] : [1e3, 'K'];
    const t = (n / d).toFixed(n / d >= 100 ? 0 : n / d >= 10 ? 1 : 2);
    return (t.includes('.') ? t.replace(/\.?0+$/, '') : t) + u;
  }

  function itemById(id) {
    return items && items.find(i => String(i.id) === String(id));
  }

  function thumb(i, size) {
    const box = el('span', 'routility-bot-thumb');
    box.style.width = box.style.height = size + 'px';
    if (i && i.thumb) {
      const img = el('img');
      img.src = i.thumb;
      img.alt = '';
      box.appendChild(img);
    }
    return box;
  }

  function gameButton(cls, m, c, id) {
    const b = el('button', cls);
    b.type = 'button';
    b.disabled = !!c.pick;
    if (c.pick) {
      if (String(id) === c.right) b.classList.add('routility-bot-right');
      else if (String(id) === c.pick) b.classList.add('routility-bot-wrong');
    }
    b.addEventListener('click', () => answer(m, c, id));
    return b;
  }

  function streakLine(c) {
    const row = el('div', 'routility-bot-streak text-caption-small content-muted');
    row.append(el('span', null, lt('Streak: {n}', { n: c.streak })), el('span', null, lt('Best: {n}', { n: state.best[c.type] || 0 })));
    return row;
  }

  function listRow(i, n, pushed) {
    const row = el('a', 'routility-bot-rank');
    row.href = `/catalog/${i.id}`;
    const name = el('span', 'routility-bot-rank-name');
    const base = Number(i.value) || 0;
    const over = pushed && base && i.rap > base ? Math.round((i.rap / base - 1) * 100) : 0;
    name.append(el('span', 'text-label-medium content-emphasis text-truncate-end', i.name), el('span', 'text-caption-small content-muted', pushed ? 'RAP ' + short1(i.rap) : i.usd ? shortUSD(i.usd) : 'R$ ' + formatNumber(i.rap)));
    row.append(el('span', 'text-caption-medium content-muted routility-bot-rank-n', String(n)), thumb(i, 30), name);
    if (over) row.appendChild(el('span', 'text-caption-small routility-bot-over-pct', pctText(over)));
    return row;
  }

  const short1 = (n) => (n >= 1e4 ? short(n) : formatNumber(Math.round(n)));

  function card(c, m) {
    if (c.type === 'duel') {
      const pair = c.ids.map(itemById);
      if (!pair.every(Boolean)) return null;
      const box = el('div', 'routility-bot-card');
      const row = el('div', 'routility-bot-duel');
      for (const i of pair) {
        const b = gameButton('routility-bot-pick', m, c, i.id);
        b.append(thumb(i, 72), el('span', 'text-caption-medium content-emphasis routility-bot-item-name', i.name), el('span', 'text-label-medium content-emphasis', c.pick ? shortUSD(i.usd) : '$ ?'));
        row.appendChild(b);
      }
      box.append(row, streakLine(c));
      return box;
    }
    if (c.type === 'shadow') {
      const it = itemById(c.id);
      const all = c.ids.map(itemById);
      if (!it || !all.every(Boolean)) return null;
      const box = el('div', 'routility-bot-card');
      const pic = stage(it, m, { dark: !c.pick });
      const opts = el('div', 'routility-bot-options');
      for (const i of all) {
        const b = gameButton('routility-bot-option text-caption-medium content-emphasis', m, c, i.id);
        b.textContent = i.name;
        opts.appendChild(b);
      }
      box.append(pic, opts, streakLine(c));
      return box;
    }
    if (c.type === 'menu') {
      const box = el('div', 'routility-bot-card routility-bot-menu');
      for (const x of COMMANDS.filter(k => k.icon && k.name !== 'help')) {
        const b = el('button', 'routility-bot-tile');
        b.type = 'button';
        const head = el('span', 'routility-bot-tile-head');
        head.append(cmdIcon(x), el('span', 'text-label-medium content-emphasis', '/' + x.name));
        b.append(head, el('span', 'text-caption-small content-muted', lt(x.desc)));
        b.addEventListener('click', () => chip(fill(x)));
        box.appendChild(b);
      }
      return box;
    }
    if (c.type === 'ball') {
      const b = el('button', 'routility-bot-ball' + (live(m) ? ' routility-bot-shake' : ''));
      b.type = 'button';
      b.dataset.rtTip = lt('Shake Again');
      const face = el('span', 'routility-bot-ball-face');
      face.appendChild(el('span', null, lt(BALL[c.n] || BALL[0])));
      b.appendChild(face);
      b.addEventListener('click', () => {
        c.n = roll(BALL.length, c.n);
        b.classList.remove('routility-bot-shake');
        void b.offsetWidth;
        b.classList.add('routility-bot-shake');
        setTimeout(() => { face.firstChild.textContent = lt(BALL[c.n]); }, calm.matches ? 0 : 450);
        save();
      });
      return b;
    }
    if (c.type === 'coin') {
      const b = el('button', 'routility-bot-toss');
      b.type = 'button';
      b.dataset.rtTip = lt('Flip Again');
      const coin = el('span', 'routility-bot-coin');
      const face = (src, cls) => { const f = el('span', cls); const img = el('img'); img.src = src; img.alt = ''; f.appendChild(img); return f; };
      coin.append(face(AVATAR, 'routility-bot-heads'), face(chrome.runtime.getURL('assets/icons/logo.png'), 'routility-bot-tails'));
      const label = el('span', 'text-title-medium content-emphasis');
      const land = (turns) => {
        coin.style.setProperty('--turn', (turns * 360 + (c.side ? 180 : 0)) + 'deg');
        const say = () => { label.textContent = c.side ? lt('Tails!') : lt('Heads!'); };
        if (turns === 0 || calm.matches) { say(); return; }
        label.textContent = '';
        setTimeout(say, 1100);
      };
      let turns = 0;
      if (live(m)) requestAnimationFrame(() => requestAnimationFrame(() => land(turns += 5)));
      else land(0);
      b.addEventListener('click', () => { c.side = roll(2); land(turns += 5); save(); });
      b.append(coin, label);
      return b;
    }
    if (c.type === 'mystery') {
      const i = itemById(c.id);
      if (!i) return null;
      const b = el('button', 'routility-bot-card routility-bot-mystery');
      b.type = 'button';
      b.append(stage(i, m, { dark: true }), el('span', 'text-title-medium content-emphasis', '? ? ?'), el('span', 'routility-bot-chip routility-bot-chip-primary text-caption-medium', lt('Reveal')));
      b.addEventListener('click', () => {
        c.type = 'item';
        c.opened = true;
        Object.assign(m, { text: valueLine(i), t: Date.now(), chips: [{ label: lt('Another One'), act: 'say', value: '/mystery' }] });
        redraw(m);
        save();
        if (tierOf(i.usd) >= 3) party();
      });
      return b;
    }
    if (c.type === 'versus') {
      const [x, y] = c.ids.map(itemById);
      if (!x || !y) return null;
      const show = window.RoUtilityUI.shows('Bot');
      const grade = i => DEMANDS.indexOf(i.demand) + 1;
      return fight(corner('/catalog/' + x.id, thumb(x, 64), x.name), corner('/catalog/' + y.id, thumb(y, 64), y.name), [
        { label: lt('Price'), a: x.usd || 0, b: y.usd || 0, text: shortUSD },
        ...(show.value && x.value && y.value ? [{ label: lt('Value'), a: x.value, b: y.value, text: short1 }] : []),
        { label: 'RAP', a: x.rap || 0, b: y.rap || 0, text: short1 },
        ...(grade(x) && grade(y) ? [{ label: lt('Demand'), a: grade(x), b: grade(y), text: n => lt(DEMANDS[n - 1]) }] : []),
        ...(x.copies && y.copies ? [{ label: lt('Copies'), a: x.copies, b: y.copies, low: true, text: n => formatNumber(n) }] : []),
      ], m);
    }
    if (c.type === 'battle') {
      return fight(corner(`/users/${c.a.id}/profile`, headPic(c.a, 56), c.a.display || c.a.name), corner(`/users/${c.b.id}/profile`, headPic(c.b, 56), c.b.display || c.b.name), [
        { label: lt('Price'), a: c.a.usd, b: c.b.usd, text: shortUSD },
        { label: 'RAP', a: c.a.rap, b: c.b.rap, text: short1 },
        { label: lt('Limiteds'), a: c.a.count, b: c.b.count, text: n => formatNumber(n) },
      ], m);
    }
    if (c.type === 'podium') {
      const all = (c.ids || []).map(itemById).filter(Boolean);
      const box = el('div', 'routility-bot-card routility-bot-list-card' + (live(m) ? ' routility-bot-live' : ''));
      const steps = el('div', 'routility-bot-podium');
      for (const n of [1, 0, 2]) {
        const i = all[n];
        if (!i) continue;
        const x = el('a', 'routility-bot-step routility-bot-step-' + (n + 1));
        x.href = `/catalog/${i.id}`;
        x.append(thumb(i, n ? 50 : 62), el('span', 'text-caption-small content-emphasis routility-bot-item-name', i.name));
        const block = el('span', 'routility-bot-block');
        block.append(el('span', 'text-title-medium', String(n + 1)), el('span', 'text-caption-small', shortUSD(i.usd)));
        x.appendChild(block);
        steps.appendChild(x);
      }
      box.appendChild(steps);
      all.slice(3).forEach((i, n) => box.appendChild(listRow(i, n + 4)));
      return box;
    }
    if (c.type === 'item') {
      const i = itemById(c.id);
      if (!i) return null;
      const box = el('div', 'routility-bot-card routility-bot-hero routility-bot-tier routility-bot-tier-' + tierOf(i.usd || 0));
      const top = stage(i, m);
      const tags = [DEMANDS.includes(i.demand) && lt('{demand} demand', { demand: lt(i.demand) }), i.projected && lt('Projected'), i.rare && lt('Rare')].filter(Boolean);
      if (tags.length) {
        const row = el('span', 'routility-bot-tags');
        for (const t of tags) row.appendChild(el('span', 'text-caption-small', t));
        top.appendChild(row);
      }
      if (c.opened && live(m)) top.classList.add('routility-bot-burst');
      const name = el('a', 'text-title-medium content-emphasis routility-bot-item-name', i.name);
      name.href = `/catalog/${i.id}`;
      const lines = el('div', 'routility-bot-lines');
      moneyLines(lines, { value: Number(i.value) || 0, usd: Number(i.usd) || 0, rap: Number(i.rap) || 0 }, m);
      box.append(top, name, lines);
      if (i.usd) box.appendChild(spark(i.id));
      return box;
    }
    if (c.type === 'player') {
      const n = tierOf(c.usd);
      const known = c.known && !c.hidden;
      const box = el('div', 'routility-bot-card routility-bot-player' + (known && c.count ? ' routility-bot-tier routility-bot-tier-' + n : ''));
      const top = el('a', 'routility-bot-item-top');
      top.href = `/users/${c.id}/profile`;
      const names = el('div', 'routility-bot-item-names');
      const title = el('span', 'text-label-medium content-emphasis routility-bot-item-name', c.display || c.name);
      if (c.verified && window.RoUtilityUI.verifiedBadge) title.appendChild(window.RoUtilityUI.verifiedBadge());
      names.append(title, el('span', 'text-caption-small content-muted', '@' + c.name));
      top.append(headPic(c, 48), names);
      box.appendChild(top);
      if (!known || !c.count) return box;
      names.appendChild(el('span', 'text-caption-small routility-bot-rankname', lt(RANKS[n][1])));
      const lines = el('div', 'routility-bot-lines');
      moneyLines(lines, { usd: c.usd, rap: c.rap }, m);
      lines.appendChild(line(lt('Limiteds'), el('span', 'routility-bot-money', formatNumber(c.count))));
      box.append(fan(c, m), lines);
      if (c.self) {
        const next = RANKS[n + 1];
        const bar = el('div', 'routility-bot-bar');
        const inner = el('span');
        const fillTo = (next ? Math.max(4, Math.min(100, (c.usd - RANKS[n][0]) / (next[0] - RANKS[n][0]) * 100)) : 100) + '%';
        inner.style.width = live(m) ? '0%' : fillTo;
        if (live(m)) setTimeout(() => { inner.style.width = fillTo; }, 60);
        bar.appendChild(inner);
        box.append(bar, el('span', 'text-caption-small content-muted', next ? lt('{value} to {rank}', { value: shortUSD(next[0] - c.usd), rank: lt(next[1]) }) : lt('Top rank. Nowhere left to climb.')));
      }
      const row = el('div', 'routility-bot-feature-row');
      for (const [key, label, hash] of [['museum', lt('Museum'), 'museum'], ['timeMachine', lt('Time Machine'), 'time-machine']]) {
        if (settings[key] === false) continue;
        const go = el('a', 'routility-bot-chip text-caption-medium', label);
        go.href = `/users/${c.id}/profile#${hash}`;
        go.addEventListener('click', () => { if (RoUtilityPath().startsWith(`/users/${c.id}/profile`)) setTimeout(() => location.reload(), 0); });
        row.appendChild(go);
      }
      if (row.children.length) box.appendChild(row);
      return box;
    }
    if (c.type === 'list') {
      const box = el('div', 'routility-bot-card routility-bot-list-card');
      (c.ids || []).map(itemById).filter(Boolean).forEach((i, n) => box.appendChild(listRow(i, n + 1, c.title === 'Projected')));
      return box;
    }
    if (c.type === 'trade') {
      const give = (c.give || []).map(itemById).filter(Boolean);
      const get = (c.get || []).map(itemById).filter(Boolean);
      const a = sideTotals({ items: give, robux: c.giveRobux || 0 });
      const b = sideTotals({ items: get, robux: c.getRobux || 0 });
      const pct = a.usd ? Math.round(((b.usd - a.usd) / a.usd) * 1000) / 10 : 0;
      const box = el('div', 'routility-bot-card routility-bot-trade' + (live(m) ? ' routility-bot-live' : ''));
      const both = a.usd > 0 && b.usd > 0;
      const sums = el('div', 'routility-bot-sums');
      for (const [label, tot] of [[lt('You Give'), a.usd], [lt('You Get'), b.usd]]) {
        const x = el('div', 'routility-bot-sum');
        x.append(el('span', 'text-caption-small content-muted', label), countUp(el('span', 'routility-bot-money routility-bot-money-usd'), tot, n => (n ? '~' + formatUSD(n) : '-'), live(m)));
        sums.appendChild(x);
      }
      box.append(scale(c, m, a.usd, b.usd, pct), sums);
      if (!both) return box;
      const verdict = el('div', 'routility-bot-verdict text-label-medium ' + (Math.abs(pct) < 3 ? 'routility-bot-even' : pct > 0 ? 'routility-bot-win' : 'routility-bot-loss'), Math.abs(pct) < 3 ? lt('About Even') : pct >= 1000 ? lt('Massive Win') : pct > 0 ? lt('Win {pct}', { pct: pctText(pct) }) : pct <= -90 ? lt('Massive Loss') : lt('Loss {pct}', { pct: pctText(pct) }));
      box.appendChild(verdict);
      return box;
    }
    if (c.type === 'feature') {
      const f = features && features.find(x => x.key === c.key);
      if (!f) return null;
      const on = settings[f.key] ?? f.def;
      const box = el('div', 'routility-bot-card routility-bot-feature');
      const head = el('div', 'routility-bot-feature-head');
      const sw = el('button', 'routility-bot-switch' + (on ? ' routility-bot-switch-on' : ''));
      sw.type = 'button';
      sw.setAttribute('role', 'switch');
      sw.setAttribute('aria-checked', String(!!on));
      sw.setAttribute('aria-label', lt(f.title));
      sw.appendChild(el('span'));
      sw.addEventListener('click', () => { sw.classList.toggle('routility-bot-switch-on', !on); setTimeout(() => setFeature(f, !on), calm.matches ? 0 : 180); });
      head.append(el('span', 'text-label-medium content-emphasis', lt(f.title)), sw);
      const open = el('button', 'routility-bot-chip text-caption-medium', f.tabLabel ? lt('Open in {tab}', { tab: lt(f.tabLabel) }) : lt('Open Settings'));
      open.type = 'button';
      open.addEventListener('click', () => { location.href = '/my/account' + f.hash; });
      box.append(head, el('span', 'text-caption-medium content-default routility-bot-feature-desc', lt(f.desc)), open);
      return box;
    }
    return null;
  }

  const SPANS = [[30, LT('30 Days')], [365, LT('1 Year')], [0, LT('All Time')]];

  function spark(id) {
    const box = el('div', 'routility-bot-spark routility-bot-spark-loading');
    let all = [];
    let span = 0;
    const draw = () => {
      box.classList.remove('routility-bot-spark-loading', 'routility-bot-spark-up', 'routility-bot-spark-down', 'routility-bot-spark-flat');
      const cut = SPANS[span][0] ? Date.now() / 1000 - SPANS[span][0] * DAY : 0;
      let pts = all.filter(p => p.ts >= cut);
      if (pts.length < 2) pts = all.slice(-30);
      if (pts.length < 2) { box.remove(); return; }
      const lo = Math.min(...pts.map(p => p.usd));
      const hi = Math.max(...pts.map(p => p.usd));
      const t0 = pts[0].ts;
      const t1 = pts[pts.length - 1].ts;
      const W = 172;
      const H = 44;
      const xy = pts.map(p => [((p.ts - t0) / Math.max(1, t1 - t0)) * W, hi === lo ? H / 2 : H - 3 - ((p.usd - lo) / (hi - lo)) * (H - 6)]);
      const path = xy.map(([x, y]) => x.toFixed(1) + ',' + y.toFixed(1)).join(' ');
      const change = pts[0].usd ? ((pts[pts.length - 1].usd - pts[0].usd) / pts[0].usd) * 100 : 0;
      const dir = Math.abs(change) < 0.5 ? 'flat' : change > 0 ? 'up' : 'down';
      box.classList.add('routility-bot-spark-' + dir);
      const ns = 'http://www.w3.org/2000/svg';
      const make = (tag, attrs) => { const n = document.createElementNS(ns, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };
      const svg = make('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'none' });
      svg.append(make('polygon', { points: `0,${H} ${path} ${W},${H}`, class: 'routility-bot-spark-area' }), make('polyline', { points: path, class: 'routility-bot-spark-line' }));
      const plot = el('div', 'routility-bot-plot');
      const dot = el('span', 'routility-bot-spark-dot');
      plot.append(svg, dot);
      const label = el('div', 'routility-bot-spark-label');
      const left = el('button', 'text-caption-small content-muted routility-bot-span', lt(SPANS[span][1]));
      left.type = 'button';
      left.addEventListener('click', () => { span = (span + 1) % SPANS.length; draw(); });
      const right = el('span', 'text-caption-small routility-bot-spark-pct');
      const rest = () => { left.textContent = lt(SPANS[span][1]); right.textContent = dir === 'flat' ? lt('Steady') : pctText(Math.round(change * 10) / 10); dot.style.opacity = '0'; };
      rest();
      plot.addEventListener('pointermove', (e) => {
        const r = plot.getBoundingClientRect();
        const at = t0 + Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * (t1 - t0);
        let n = 0;
        pts.forEach((p, k) => { if (Math.abs(p.ts - at) < Math.abs(pts[n].ts - at)) n = k; });
        dot.style.cssText = `opacity:1;left:${xy[n][0] / W * 100}%;top:${xy[n][1] / H * 100}%`;
        left.textContent = new Date(pts[n].ts * 1000).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
        right.textContent = formatUSD(pts[n].usd);
      });
      plot.addEventListener('pointerleave', rest);
      box.replaceChildren(label, plot);
      label.append(left, right);
    };
    window.RoUtilityUI.request({ type: 'getHistory', id }, r => r && 'points' in r).then((r) => { all = (r && r.points) || []; draw(); });
    return box;
  }

  function setFeature(f, on) {
    chrome.storage.local.get('routilitySettings', (st) => {
      const next = { ...(st.routilitySettings || {}), [f.key]: on };
      chrome.storage.local.set({ routilitySettings: next }, () => {
        settings = next;
        botSay([{ text: on ? lt('Done, {feature} is on. Reload the page to see it everywhere.', { feature: lt(f.title) }) : lt('Done, {feature} is off. Reload the page to see it everywhere.', { feature: lt(f.title) }), chips: [{ label: lt('Reload'), act: 'url', value: RoUtilityPath() + location.search + location.hash }] }], Date.now());
      });
    });
  }

  function typingRow() {
    const li = el('li', 'flex items-center gap-small padding-x-medium padding-y-small routility-bot-typing-row');
    li.setAttribute('aria-hidden', 'true');
    li.appendChild(avatar());
    const b = el('div', 'react-chat-message-bubble react-chat-message-bubble-incoming flex items-center gap-xxsmall padding-x-medium padding-y-small routility-bot-typing');
    for (let k = 0; k < 3; k++) b.appendChild(el('span', 'inline-block size-[6px] radius-circle bg-system-neutral'));
    li.appendChild(b);
    return li;
  }

  const bubbles = new WeakMap();

  function redraw(m) {
    bubbles.delete(m);
    const ul = shell && shell.querySelector('.routility-bot-list');
    if (ul) ul.dataset.sig = '';
    render();
  }

  function bubbleFor(m, key) {
    const hit = bubbles.get(m);
    if (hit && hit.key === key) return hit.li;
    const li = bubble(m);
    li.addEventListener('animationend', (e) => { if (e.target === li) li.classList.remove('routility-bot-new'); });
    bubbles.set(m, { li, key });
    return li;
  }

  function render() {
    placeRow();
    const host = dialogHost();
    if (!state.open || !host) {
      if (shell && !state.open) { shell.remove(); shell = null; }
      return;
    }
    const win = chatWindow();
    if (win) {
      const now = paneContent(paneOf(win));
      if (covered && now && now !== covered) {
        closeBot();
        return;
      }
      if (!covered) covered = now;
    }
    if (!shell) shell = buildShell();
    if (shell.parentElement !== host) host.appendChild(shell);
    shell.classList.toggle('routility-bot-pane', !!win);
    shell.classList.toggle('routility-bot-whole', host === win);
    shell.classList.toggle('routility-bot-collapsed', state.collapsed && !win);
    const sub = shell.querySelector('.routility-bot-sub');
    const subText = typing ? lt('Typing…') : lt('Values, trades and games');
    if (sub.textContent !== subText) sub.textContent = subText;
    sub.classList.toggle('routility-bot-sub-typing', typing);
    placeHere();
    shell.querySelector('.react-chat-dialog-header').setAttribute('aria-expanded', String(!state.collapsed));
    const ul = shell.querySelector('.routility-bot-list');
    const lastAt = state.msgs.length ? state.msgs[state.msgs.length - 1].t : 0;
    const sig = state.msgs.length + ':' + lastAt + ':' + typing + ':' + (features ? 1 : 0) + ':' + (items ? 1 : 0) + ':' + JSON.stringify(settings).length;
    if (ul.dataset.sig !== sig) {
      ul.dataset.sig = sig;
      ul.textContent = '';
      const day = el('li', 'flex justify-center padding-x-medium');
      day.appendChild(el('span', 'text-caption-small content-muted text-center', lt('Only you can see this chat. Nothing is sent to Roblox.')));
      ul.appendChild(day);
      const key = (features ? 1 : 0) + ':' + (items ? 1 : 0) + ':' + JSON.stringify(settings);
      state.msgs.forEach((m) => {
        const li = bubbleFor(m, key);
        if (m.t > shown) li.classList.add('routility-bot-new');
        ul.appendChild(li);
      });
      shown = lastAt;
      if (typing) ul.appendChild(typingRow());
      const scroll = shell.querySelector('.routility-bot-scroll');
      requestAnimationFrame(() => { scroll.scrollTop = scroll.scrollHeight; });
    }
  }

  async function start() {
    const st = await new Promise(r => chrome.storage.local.get([KEY, 'routilitySettings', OTHERS_KEY], r));
    settings = st.routilitySettings || {};
    if (settings.chatBot === false) return;
    Object.assign(state, st[KEY] || {});
    if (!Array.isArray(state.told)) state.told = [];
    if (!state.best || typeof state.best !== 'object') state.best = {};
    others = Array.isArray(st[OTHERS_KEY]) ? st[OTHERS_KEY] : [];
    if (state.onboarded && !state.quiet) {
      state.quiet = true;
      if (!state.msgs.some(m => m.from === 'me')) state.open = false;
      save();
    }
    const needCards = state.msgs.some(m => m.cards && m.cards.length);
    if (needCards) Promise.all([loadItems(), loadFeatures()]).then(render);
    const tick = onFrame(() => {
      if (!document.querySelector('#chat-container, .react-chat-root')) return;
      render();
      if (!state.onboarded && !onboarding && document.querySelector('.react-chat-root')) {
        onboarding = true;
        chrome.storage.local.get(KEY, (fresh) => {
          if (state.onboarded || (fresh[KEY] || {}).onboarded) {
            state.onboarded = true;
            return;
          }
          state.onboarded = true;
          state.news = true;
          state.quiet = true;
          for (const m of onboard()) push('bot', m);
          state.unread = true;
          save();
          render();
        });
      }
      if (state.onboarded) {
        tellOthers();
        if (!onboarding) tellNews();
      }
    });
    new MutationObserver(tick).observe(document.body || document.documentElement, { childList: true, subtree: true });
    chrome.storage.onChanged.addListener((ch, area) => {
      if (area !== 'local') return;
      if (ch.routilitySettings) { settings = ch.routilitySettings.newValue || {}; render(); }
      if (ch[OTHERS_KEY]) { others = Array.isArray(ch[OTHERS_KEY].newValue) ? ch[OTHERS_KEY].newValue : []; tick(); }
      if (ch[KEY] && ch[KEY].newValue) {
        const v = ch[KEY].newValue;
        if (Array.isArray(v.told)) state.told = [...new Set([...state.told, ...v.told])];
        if (v.onboarded) state.onboarded = true;
        if (v.news) state.news = true;
        if (v.best) state.best = { duel: Math.max(state.best.duel || 0, v.best.duel || 0), shadow: Math.max(state.best.shadow || 0, v.best.shadow || 0) };
        const theirs = v.msgs && v.msgs.length ? v.msgs[v.msgs.length - 1].t : 0;
        const ours = state.msgs.length ? state.msgs[state.msgs.length - 1].t : 0;
        if (v.msgs && theirs !== ours && !typing) {
          Object.assign(state, { msgs: v.msgs, unread: v.unread });
          const last = v.msgs[v.msgs.length - 1];
          const cards = m => !!(m && m.cards && m.cards.length);
          if (cards(last) || (!items && v.msgs.some(cards))) Promise.all([loadItems(), loadFeatures()]).then(render);
          else render();
        }
      }
    });
    tick();
  }

  start();
})();
