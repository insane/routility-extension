(function () {
  'use strict';

  if (location.hostname !== 'www.roblox.com') return;
  const { el, onFrame } = window.RoUtilityUI;
  const { lt, LT } = window.RoUtilityI18n;
  const CHECK = 'https://auth.roblox.com/v1/usernames/validate';
  const COUNT = 10;
  const seen = new Set();
  let style = 'all';
  let word = '';

  const words = (s) => s.split(' ');
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  const TYPES = words('lua null heap stack byte void async raw ptr hex mutex kernel buffer proxy opcode vtable const enum struct union meta weak atomic inline thread upvalue');
  const PARTS = words('Class Frame Table State Dump Pool Index Scope Hook Handle Closure Thunk Trait Slice Stub Cast Alloc Flag Ref Loop Shift Mask Node');
  const CORE = words('sys mem lib std proc ioctl mmap vm elf dyn pthread libc malloc realloc jit gc kern');
  const CALLS = words('call cpy map alloc init trap fork exec poll sync stat dump join seg ret env heap ptr free spawn');
  const PACK = words('z lz bz gz vz xz qz kz');
  const TOOLS = words('hash pack dump enc dec tar fs mem ld asm sum');
  const HARD = words('ql zl vl kv zv qr vr xr zr xl kr gr');
  const VOWEL = words('i a e o u');
  const MID = words('x z q v k l r n');
  const LAST = words('x z q k n r v');
  const HOW = words('highly barely rarely badly quietly hardly deeply openly falsely newly sorely');
  const WHAT = words('wanted seen missed feared human awake known famous rich gone bothered needed sane online hated honest');
  const JOB = words('unpaid retired divorced certified former tired wanted licensed suspicious freelance');
  const WHO = words('wizard intern goose villain toaster landlord uncle pigeon lawyer raccoon dentist goblin duck');

  const STYLES = [['all', LT('All')], ['code', LT('Code')], ['system', LT('System')], ['short', LT('Short')], ['phrases', LT('Phrases')]];
  const MAKERS = {
    code: () => {
      const a = pick(TYPES);
      const b = pick(PARTS);
      return a === b.toLowerCase() ? '' : a + b;
    },
    system: () => {
      if (Math.random() < 0.3) return pick(PACK) + pick(TOOLS);
      const a = pick(CORE);
      const b = pick(CALLS);
      return a.endsWith(b) ? '' : a + b;
    },
    short: () => pick(HARD) + pick(VOWEL) + pick(MID) + pick(VOWEL) + pick(LAST),
    phrases: () => (Math.random() < 0.6 ? pick(HOW) + pick(WHAT) : pick(JOB) + pick(WHO)),
  };

  const BEFORE = words('blame fear miss ask whois outrank forgive ignore envy not only almost never pure rarely unpaid retired wanted former certified freelance beware');
  const AFTER = words('wasright wasleft isgone istired isonline isbored lied left owesme says didit isback forgot');
  const cap = (w) => w[0].toUpperCase() + w.slice(1);
  const EXTRA = words('x z q v xo zy iq yx ix ov ez');
  const SWAP = { c: 'k', s: 'z', i: 'y', k: 'q', y: 'i', z: 's' };

  function twist(w) {
    const n = Math.floor(Math.random() * 5);
    if (n === 0) return w + pick(EXTRA);
    if (n === 1) return pick(HARD)[0] + w;
    const at = 1 + Math.floor(Math.random() * (w.length - 1));
    if (n === 2) return w.slice(0, at + 1) + w.slice(at);
    if (n === 3) return /[aeiou]/.test(w[at]) ? w.slice(0, at) + w.slice(at + 1) + pick(EXTRA) : w + w[w.length - 1];
    return [...w].map(c => SWAP[c] || c).join('') + (Math.random() < 0.5 ? pick(EXTRA) : '');
  }

  const AROUND = {
    code: () => (Math.random() < 0.65 ? word + pick(PARTS) : pick(TYPES) + cap(word)),
    system: () => {
      const w = word.toLowerCase();
      return Math.random() < 0.5 ? pick(CORE) + w : w + pick(Math.random() < 0.5 ? CALLS : TOOLS);
    },
    short: () => (Math.random() < 0.5 ? twist(word.toLowerCase()) : twist(twist(word.toLowerCase()))),
    phrases: () => (Math.random() < 0.75 ? pick(BEFORE) + word.toLowerCase() : word.toLowerCase() + pick(AFTER)),
  };

  const make = () => {
    const from = word ? AROUND : MAKERS;
    return from[style === 'all' ? pick(Object.keys(from)) : style]();
  };

  function batch(size) {
    const out = [];
    for (let i = 0; i < size * 40 && out.length < size; i++) {
      const name = make();
      const key = name.toLowerCase();
      if (name.length < 4 || name.length > (word ? 20 : 17) || /(.)\1\1/.test(name) || seen.has(key)) continue;
      seen.add(key);
      out.push(name);
    }
    return out;
  }

  async function open(name) {
    try {
      const r = await fetch(`${CHECK}?request.username=${name}&request.context=UsernameChange`, { credentials: 'include' });
      if (!r.ok) return null;
      return (await r.json()).code === 0;
    } catch {
      return null;
    }
  }

  async function find() {
    const good = [];
    for (let round = 0; round < 4 && good.length < COUNT; round++) {
      let names = batch(24);
      if (!names.length) {
        if (word) break;
        seen.clear();
        names = batch(24);
      }
      const res = await Promise.all(names.map(open));
      if (res.every(x => x === null)) return good.length ? good : null;
      good.push(...names.filter((n, i) => res[i]));
      if (good.length > COUNT) good.sort(() => Math.random() - 0.5);
    }
    return good.slice(0, COUNT);
  }

  function fill(input, name) {
    input.value = name;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  }

  function build(input) {
    const box = el('div', 'routility-injected routility-ni');
    const head = el('div', 'routility-ni-head');
    const again = el('button', 'routility-ni-again', lt('Shuffle'));
    again.type = 'button';
    head.append(el('span', 'routility-ni-title', lt('Username Ideas')), again);
    const tabs = el('div', 'routility-ni-tabs');
    const list = el('div', 'routility-ni-list');
    list.setAttribute('aria-live', 'polite');
    box.append(head, tabs, list);
    const own = el('input', 'routility-ni-word');
    own.type = 'text';
    own.maxLength = 18;
    own.autocomplete = 'off';
    own.spellcheck = false;
    own.value = word;
    own.placeholder = lt('Your word, or leave empty');
    own.setAttribute('aria-label', own.placeholder);
    box.insertBefore(own, tabs);
    let run = 0;
    let wait = 0;

    const mark = () => list.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.textContent === input.value)));

    const more = el('button', 'routility-ni-more', lt('Show More'));
    more.type = 'button';
    more.hidden = true;
    box.appendChild(more);

    const row = (name) => {
      const b = el('button', 'routility-ni-name', name);
      b.type = 'button';
      b.addEventListener('click', () => {
        fill(input, name);
        mark();
      });
      return b;
    };

    const load = async (add) => {
      const id = ++run;
      const waiting = Array.from({ length: COUNT }, () => el('span', 'routility-ni-sk'));
      list.setAttribute('aria-busy', 'true');
      list.querySelector('.routility-ni-note')?.remove();
      if (add) {
        list.querySelectorAll('.routility-ni-sk').forEach(n => n.remove());
        list.append(...waiting);
        list.scrollTop = list.scrollHeight;
      } else {
        seen.clear();
        list.replaceChildren(...waiting);
        list.scrollTop = 0;
      }
      more.disabled = true;
      const names = await find();
      if (id !== run || !box.isConnected) return;
      list.removeAttribute('aria-busy');
      waiting.forEach(n => n.remove());
      more.disabled = false;
      more.hidden = !names || !names.length;
      if (names && names.length) list.append(...names.map(row));
      else list.appendChild(el('span', 'routility-ni-note', names && word ? lt('Nothing free with that word. Try another style or word.') : lt('Couldn’t check names right now. Try again in a minute.')));
      mark();
    };

    for (const [key, label] of STYLES) {
      const b = el('button', 'routility-ni-tab', lt(label));
      b.type = 'button';
      b.setAttribute('aria-pressed', String(key === style));
      b.addEventListener('click', () => {
        if (style === key) return;
        style = key;
        tabs.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        load();
      });
      tabs.appendChild(b);
    }
    own.addEventListener('input', () => {
      const next = own.value.replace(/[^A-Za-z0-9]/g, '');
      if (next !== own.value) own.value = next;
      if (next === word || next.length === 1) return;
      word = next;
      clearTimeout(wait);
      run++;
      wait = setTimeout(load, 450);
    });
    again.addEventListener('click', () => load());
    more.addEventListener('click', () => load(true));
    input.addEventListener('input', mark);
    return { box, load };
  }

  function place() {
    const input = document.getElementById('desired-username-text-box');
    const field = input && input.closest('[data-testid="text-input-wrapper"]');
    if (!field || field.parentElement.querySelector('.routility-ni')) return;
    word = '';
    const { box, load } = build(input);
    field.after(box);
    load();
  }

  chrome.storage.local.get('routilitySettings', (st) => {
    if ((st.routilitySettings || {}).usernameIdeas === false) return;
    new MutationObserver(onFrame(place)).observe(document.documentElement, { childList: true, subtree: true });
    place();
  });
})();
