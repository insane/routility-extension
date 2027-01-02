(function () {
  'use strict';

  if (window.__routilityHydrate) return;
  window.__routilityHydrate = true;

  const PLACEMENT = 2;
  const HYDRATING = 4096;
  const HOST_ROOT = 3;

  let next = null;
  const isNext = () => {
    if (next !== null) return next;
    const found = !!(window.__next_f || document.querySelector('script[src*="/_next/"]'));
    if (found || document.readyState === 'complete') next = found;
    return found;
  };

  const mounted = (fiber) => {
    let node = fiber;
    let near = fiber;
    if (!fiber.alternate) {
      let up = node;
      do {
        node = up;
        if ((node.flags & (PLACEMENT | HYDRATING)) !== 0) near = node.return;
        up = node.return;
      } while (up);
    } else {
      while (node.return) node = node.return;
    }
    return node.tag === HOST_ROOT && near === fiber;
  };

  const done = (el) => {
    const key = Object.keys(el).find(k => k.startsWith('__reactFiber$'));
    return !!key && mounted(el[key]);
  };

  document.addEventListener('routility-hydration-check', (e) => {
    if (!isNext()) return;
    const el = e.target;
    if (el && el.nodeType === 1 && !done(el)) e.preventDefault();
  }, true);
})();
