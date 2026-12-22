(function () {
  'use strict';

  const MAX_ITEMS = 4;
  const TAX = [0, 0, 0.03, 0.05, 0.07];
  const TOP = 0.2;

  function worth(item) {
    if (!item) return 0;
    const value = Number(item.value);
    return value > 0 ? value : Number(item.rap) || 0;
  }

  function sum(list) {
    return list.reduce((n, x) => n + x.worth, 0);
  }

  function shortlist(units, target, cap) {
    const seen = new Map();
    const fit = units.filter((u) => {
      if (u.worth > target * (1 + TOP) || u.worth < target / 40) return false;
      const n = seen.get(u.id) || 0;
      seen.set(u.id, n + 1);
      return n < MAX_ITEMS;
    });
    if (fit.length <= cap) return fit;
    const out = [];
    for (let i = 0; i < cap; i++) out.push(fit[Math.floor(i * fit.length / cap)]);
    return out;
  }

  function bestSet(units, target, max, cap, need = 0) {
    const list = shortlist(units, target, cap);
    const most = target * (1 + TOP) - need;
    let best = null;
    const walk = (at, total, pick) => {
      const count = pick.length + (need ? 1 : 0);
      if (pick.length && total + need >= target * (1 + TAX[Math.min(count, MAX_ITEMS)]) && (!best || total < best.total)) best = { total, pick: pick.slice() };
      if (pick.length === max) return;
      for (let i = at; i < list.length; i++) {
        const next = total + list[i].worth;
        if (next > most || (best && next >= best.total)) continue;
        if (best === null && next + need + list[i].worth * (max - pick.length - 1) < target) break;
        pick.push(list[i]);
        walk(i + 1, next, pick);
        pick.pop();
      }
    };
    if (max > 0) walk(0, 0, []);
    return best && best.pick;
  }

  function without(units, used) {
    const gone = new Set(used.map(u => u.key));
    return units.filter(u => !gone.has(u.key));
  }

  function through(units, target, middles, depth) {
    const direct = bestSet(units, target.worth, MAX_ITEMS, depth === 0 ? 60 : 26);
    if (direct) return [{ give: direct, get: target }];
    if (depth >= 2) return null;
    let best = null;
    const pool = middles.filter(m => m.worth < target.worth && m.worth > target.worth / 5 && m.id !== target.id).slice(0, depth === 0 ? 40 : 14);
    for (const mid of pool) {
      const rest = bestSet(units, target.worth, MAX_ITEMS - 1, 26, mid.worth);
      if (!rest) continue;
      const first = through(without(units, rest), mid, middles, depth + 1);
      if (!first) continue;
      const cost = sum(rest) + first.reduce((n, s) => n + sum(s.give.filter(g => !g.made)), 0) + first.length * target.worth * 0.01;
      if (!best || cost < best.cost) best = { cost, steps: [...first, { give: [...rest, { ...mid, made: true, key: 'made:' + mid.id + ':' + depth }], get: target }] };
    }
    return best && best.steps;
  }

  function fromAds(units, target, ads) {
    let best = null;
    for (const ad of ads) {
      if (ad.robux || !ad.offering.some(o => o.id === target.id) || ad.offering.length < 2) continue;
      const total = sum(ad.offering);
      const offered = new Set(ad.offering.map(o => o.id));
      const give = bestSet(units.filter(u => !offered.has(u.id)), total, ad.offering.length, 40);
      if (!give) continue;
      const loss = sum(give) - total;
      if (!best || loss < best.loss) best = { loss, steps: [{ give, get: target, extra: ad.offering.filter((o, i, all) => i !== all.findIndex(x => x.id === target.id)), ad: ad.user }] };
    }
    return best && best.steps;
  }

  function plan(target, units, middles, ads) {
    const mine = units.filter(u => u.worth > 0 && !u.hold && u.id !== target.id).sort((a, b) => b.worth - a.worth);
    const total = sum(mine);
    if (total < target.worth) return { total, short: Math.ceil(target.worth * 1.05 - total) };
    const direct = through(mine, target, [], 2);
    if (direct) return { total, steps: direct };
    const deal = fromAds(mine, target, ads);
    if (deal) return { total, steps: deal };
    const steps = through(mine, target, middles, 0);
    if (steps) return { total, steps };
    const big = mine.filter(u => u.worth > target.worth).pop();
    if (big) return { total, steps: [{ give: [big], get: target, adds: big.worth - target.worth }] };
    return { total, stuck: true };
  }

  window.RoUtilityRoute = { plan, worth };
})();
