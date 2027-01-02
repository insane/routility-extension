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

  const cap = (w) => w[0].toUpperCase() + w.slice(1);
  const DOING = words('chasing folding saving painting stealing counting losing finding borrowing missing keeping trading');
  const EDGE = words('ever never infra inner semi after under');
  const GLOW = words('bloom dusk haze hush lull drift spark glow frost shade tide');
  const START = words('kr vr zr tr dr br v z k n l r m');
  const VOWEL = words('a e i o');
  const MID = words('v x z l r n s');
  const END = words('ix yn is en ra el ith ae ris ne len');
  const TYPES = words('lua null heap stack byte void async raw hex kernel buffer proxy pixel atomic inline');
  const PARTS = words('Frame State Dump Pool Index Scope Hook Handle Slice Stub Cast Flag Loop Shift Mask Node');
  const CORE = words('sys mem lib std proc vm dyn jit kern');
  const CALLS = words('call cpy map alloc init trap fork poll sync stat dump seg heap spawn');

  const STYLES = [['all', LT('All')], ['chill', LT('Chill')], ['funny', LT('Funny')], ['cute', LT('Cute')], ['short', LT('Short')], ['code', LT('Code')]];
  const KINDS = STYLES.slice(1).map(x => x[0]);
  const PICKED = {
    chill: words('afterthefog afterthelasttrain almostasleepnow asleepbyten awakepastthree backbydusk backbyoctober beyondthepier borrowedseptember borrowedsummer channelfourstatic coldcoffeehours coldteahours creditsonmute dooroffthelatch driftingpastjuly duringthecredits emptypoolhours endlesstuesday fivepasttwilight fogonthelake fogonthepier fogontherails goneuntilspring halfasleepagain halfpastdusk lakesidehours lasttrainnorth lasttrainout lateraugust lightsoffearly lightsoutearly lostbyoctober lowtidehours middleseatmoon midnightexit mondayonmute moonatlowtide moononmute mostlyovercast nearlysunday nightbushome nightbusnorth notquitedawn offseasonbeach offseasontown oldcassettes oneamthoughts outpastdusk overcastagain overcastmostly pastthelakes pastthelighthouse pastthepines poolinwinter porchlighthours porchlightson quarterpastdusk quietafterten rainatlowtide rainonmute rainonthepier rainontherails saltandfog secondhandmoon secondhandsunset slowtrainhome slowtrainnorth snowonmute snowontherails stormonmute sundayonmute threestopsaway windowleftopen windowseatonly winteronmute'),
    funny: words('askmygoose askthepigeon backpainmain blametheintern blamethepigeon blamethetoaster burntthesalad coldpizzaexpert deliverygoose famousinmyhouse famousinohio famousinpoland gooseinthevents gooseonduty gooseontrial goosewitharesume grandmacarriedme grandmacarries grandmaonmain grandpaisranked gregsalawyer hiredbymistake itwasntgreg kneesofglass lasagnaincident legallyagoose moderatelyfamous mydadlaggedout mygrandmacarries mygrandmahacks mylawyerisaduck mymomisranked mypigeonsaidno myraccoonsaidno mytoasterquit napsforaliving notgregagain notmyraccoon paidinbread paidinfries paidinnuggets paidinsoup pigeoninthevents pizzaatmidnight pressedthebutton promotedbymistake raccooninthevents raccoononpayroll raccoonsinacoat raccoonwithajob sorrymycatdidit soupincident stolefromlunch thefridgeincident thelampsawit threegeeseinacoat uncleofthewifi whobrokethewifi whogavehimadmin wholetmedrive wifidownstairs willworkforfries workingforbread wrongserverlol'),
    cute: words('bearinpajamas blanketfortbear blanketfortbunny blanketfortkitty bunnyinasweater bunnyinmittens cocoaandcuddles cocoaandnaps cocoawithbunnies cocoawithmochi cowinasweater cowwithbows ducklingparade ducklingpicnic ducklingwithabow frogwithabow goodnightmochi goodnightotter goodnightplushie hugsandnaps kitteninasweater lambinasweater lambinmittens lambinsocks mittenweather mochiinmittens mochiwithabow mushroominasweater napsandhugs naptimewithbunny naptimewithmochi ottersleepover pancakesandnaps penguininascarf penguininmittens plushieparade plushiepicnic plushiesleepover sleepyottersocks teawithducklings teawithotters tinybunnysocks tinyducksocks tinyottersocks toastinasweater'),
    code: words('branchmiss busywait cr3write epollwait fiberlocal futexwait gcobjects gcpause heapwalk hwbreak jmpback luaupval lz4frame memfence opclosure opgettable opsettable protoinfo simdlane spinwait stderrlog stdinout tvalues waitpid waitpids ymmword zlibdeflate zstdstream'),
  };
  const MAKERS = {
    short: () => (Math.random() < 0.5 ? pick(START) : '') + pick(VOWEL) + pick(MID) + pick(VOWEL) + (Math.random() < 0.5 ? pick(MID) : '') + pick(END),
    code: () => (Math.random() < 0.5 ? pick(TYPES) + pick(PARTS) : pick(CORE) + pick(CALLS)),
  };

  function idea(kind) {
    const left = (PICKED[kind] || []).filter(x => !seen.has(x));
    if (left.length && (!MAKERS[kind] || Math.random() < 0.5)) return pick(left);
    return MAKERS[kind] ? MAKERS[kind]() : '';
  }

  const BEFORE = words('blame ask forgive ignore beware dontask definitelynot sorry whoinvited whohired notmy goodluck wheres askabout');
  const AFTER = words('wasright isafk istired isbored lied owesme didit forgot saidno wasframed onpayroll laggedout incident needsanap');
  const LITTLE = words('tiny sleepy cozy snuggly dozy hugging lil');
  const TREAT = words('bean paws puff crumbs mittens naps bun socks');
  const EXTRA = words('x z q v xo zy iq yx ix ov ez');
  const FIRST = words('q z v k g x');
  const SWAP = { c: 'k', s: 'z', i: 'y', k: 'q', y: 'i', z: 's' };

  function twist(w) {
    const n = Math.floor(Math.random() * 5);
    if (n === 0) return w + pick(EXTRA);
    if (n === 1) return pick(FIRST) + w;
    const at = 1 + Math.floor(Math.random() * (w.length - 1));
    if (n === 2) return w.slice(0, at + 1) + w.slice(at);
    if (n === 3) return /[aeiou]/.test(w[at]) ? w.slice(0, at) + w.slice(at + 1) + pick(EXTRA) : w + w[w.length - 1];
    return [...w].map(c => SWAP[c] || c).join('') + (Math.random() < 0.5 ? pick(EXTRA) : '');
  }

  const AROUND = {
    chill: (w) => (Math.random() < 0.6 ? pick(Math.random() < 0.6 ? DOING : EDGE) + w : w + pick(GLOW)),
    funny: (w) => (Math.random() < 0.6 ? pick(BEFORE) + w : w + pick(AFTER)),
    cute: (w) => (Math.random() < 0.5 ? pick(LITTLE) + w : w + pick(TREAT)),
    short: (w) => (Math.random() < 0.5 ? twist(w) : twist(twist(w))),
    code: (w) => {
      const n = Math.random();
      if (n < 0.4) return word + pick(PARTS);
      return n < 0.7 ? pick(TYPES) + cap(word) : pick(CORE) + w;
    },
  };

  function batch(size) {
    const out = [];
    for (let i = 0; i < size * 40 && out.length < size; i++) {
      const kind = style === 'all' ? KINDS[i % KINDS.length] : style;
      const name = word ? AROUND[kind](word.toLowerCase()) : idea(kind);
      const key = name.toLowerCase();
      if (name.length < 4 || name.length > (kind === 'short' && !word ? 7 : 20) || /(.)\1\1/.test(key) || seen.has(key)) continue;
      seen.add(key);
      out.push({ name, kind });
    }
    return out;
  }

  function mix(good) {
    const groups = KINDS.map(k => good.filter(x => x.kind === k)).filter(g => g.length);
    const out = [];
    for (let i = 0; out.length < COUNT && groups.some(g => i < g.length); i++) {
      for (const g of groups) if (i < g.length && out.length < COUNT) out.push(g[i].name);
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
    for (let round = 0; round < 4 && mix(good).length < COUNT; round++) {
      const names = batch(24);
      if (!names.length) break;
      const res = await Promise.all(names.map(x => open(x.name)));
      if (res.every(x => x === null)) return good.length ? mix(good) : null;
      good.push(...names.filter((n, i) => res[i]));
    }
    const shown = mix(good);
    good.forEach(x => { if (!shown.includes(x.name)) seen.delete(x.name.toLowerCase()); });
    return shown;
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
      more.hidden = !names || names.length < (word ? 1 : COUNT);
      if (names && names.length) list.append(...names.map(row));
      else if (!names || !list.childElementCount) list.appendChild(el('span', 'routility-ni-note', names && word ? lt('Nothing free with that word. Try another style or word.') : lt('Couldn’t check names right now. Try again in a minute.')));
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

  let on = false;

  function place() {
    if (!on) return;
    const input = document.getElementById('desired-username-text-box');
    const field = input && input.closest('[data-testid="text-input-wrapper"]');
    if (!field || field.parentElement.querySelector('.routility-ni')) return;
    word = '';
    const { box, load } = build(input);
    field.after(box);
    load();
  }

  const watch = new MutationObserver(onFrame(place));

  function setOn(next) {
    if (on === next) return;
    on = next;
    if (on) {
      watch.observe(document.documentElement, { childList: true, subtree: true });
      place();
    } else {
      watch.disconnect();
      document.querySelector('.routility-ni')?.remove();
    }
  }

  chrome.storage.local.get('routilitySettings', (st) => setOn((st.routilitySettings || {}).usernameIdeas !== false));
  chrome.storage.onChanged.addListener((ch, area) => {
    if (area === 'local' && ch.routilitySettings) setOn((ch.routilitySettings.newValue || {}).usernameIdeas !== false);
  });
})();
