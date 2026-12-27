(function () {
  'use strict';

  const { el, onFrame, request, json } = window.RoUtilityUI;
  const { lt } = window.RoUtilityI18n;
  const ICONS = new Set(['shop', 'pbr', 'glow', 'see', 'particles', 'light']);
  const NEVER = new Set([18, 24, 48, 49, 50, 51, 52, 53, 54, 55, 56, 61, 78, 92]);
  let st = null;

  function tipCard(exact, more) {
    const card = el('div', 'routility-prop-tip');
    card.appendChild(el('div', 'routility-prop-exact', exact));
    if (more) card.appendChild(el('div', 'routility-prop-more', more));
    return card;
  }

  function prop([key, words, exact, more]) {
    const node = el(exact ? 'button' : 'span', 'routility-prop');
    const icon = el('img', 'routility-prop-icon');
    icon.src = chrome.runtime.getURL(`assets/icons/props/${key}.svg`);
    icon.alt = '';
    icon.width = 20;
    icon.height = 20;
    node.append(icon, el('span', 'routility-prop-words', words));
    if (exact) {
      node.type = 'button';
      node.setAttribute('aria-label', [words, exact, more].filter(Boolean).join(', '));
      node.dataset.rtTip = [exact, more].filter(Boolean).join('\n');
      node.rtTipBuild = () => tipCard(exact, more);
      node.addEventListener('click', () => {
        node.focus({ preventScroll: true });
        window.RoUtilityUI.showTip(node);
      });
    }
    return node;
  }

  function rowAfter(details) {
    const own = details.querySelector(':scope > .routility-size-row') || details.querySelector(':scope > .routility-acquired-row') || details.querySelector(':scope > .routility-uploader-row');
    if (own) return own;
    const rows = [...details.querySelectorAll(':scope > .item-info-row-container:not(.routility-injected)')];
    const named = (name) => rows.find(r => [name, lt(name)].includes(r.querySelector('.row-label')?.textContent.trim()));
    return named('Updated') || named('Created') || rows.filter(r => r.querySelector('#type-content')).pop() || rows.filter(r => !r.querySelector('#item-details-description, .description-content')).pop() || null;
  }

  function place() {
    const s = st;
    if (!s || !s.list) return;
    const details = document.querySelector('#item-details');
    if (!details || details.querySelector('.routility-props-row')) return;
    if (!rowAfter(details)) return;
    window.RoUtilityUI.rowGate(() => {
      const after = details.isConnected && rowAfter(details);
      if (st !== s || !after || details.querySelector('.routility-props-row')) return;
      const row = el('div', 'clearfix item-info-row-container routility-injected routility-props-row');
      row.appendChild(el('div', 'font-header-1 text-subheader text-label text-overflow row-label', lt('Properties')));
      const list = el('div', 'font-body text routility-props');
      list.append(...s.list.map(prop));
      row.appendChild(list);
      after.after(row);
      if (!document.hidden) row.classList.add('routility-reveal');
    });
  }

  async function typeOf(itemId) {
    const onPage = () => Number(document.querySelector('#asset-resale-data-container')?.dataset.assetType) || 0;
    if (onPage()) return onPage();
    const d = await json(`https://economy.roblox.com/v2/assets/${itemId}/details`).catch(() => null);
    return Number(d && d.AssetTypeId) || onPage();
  }

  function setup(itemId) {
    teardown();
    const s = st = { list: null };
    const asked = typeOf(itemId).then((type) => {
      if (st !== s || !type || NEVER.has(type)) return null;
      return request({ type: 'itemProps', id: String(itemId) });
    }).then((res) => {
      if (st !== s) return;
      const list = (Array.isArray(res) ? res : []).filter(p => ICONS.has(p[0]));
      if (!list.length) return;
      s.list = list;
      s.observer = new MutationObserver(onFrame(place));
      s.observer.observe(document.querySelector('#content') || document.body, { childList: true, subtree: true });
      place();
    });
    window.RoUtilityUI.rowGate.wait(Promise.race([asked, new Promise(r => setTimeout(r, 1200))]));
  }

  function teardown() {
    st?.observer?.disconnect();
    st = null;
    document.querySelectorAll('.routility-props-row').forEach(n => n.remove());
  }

  window.RoUtilityItemProps = { setup, teardown };
})();
