// boot.js — router. Pages are plain hashes: #title #map #review #codex #gym #prefs and lesson ids (#m0-1).
(function () {
  'use strict';
  const E = window.E, $ = E.$;
  E.render = () => {
    E.disposeCharts(); clearInterval(E.clock); E.onResize = null;
    const h = (location.hash || '#title').slice(1) || 'title', root = $('#app');
    const view = E.views[h] && h !== 'lesson' ? h : E.order().some((l) => l.id === h) ? 'lesson' : 'nf';
    document.body.classList.toggle('v-title', view === 'title');
    E.applyPrefs(); E.hud(); root.innerHTML = '';
    if (view === 'lesson') E.views.lesson(root, h);
    else if (view === 'nf') root.innerHTML = '<div class="page"><h1><span class="arcade" data-text="' + E.s('nf_h') + '">' + E.s('nf_h') + '</span></h1><p>' + E.s('nf_t') + '</p><div class="cont"><a class="btn" href="#map">' + E.s('b_to_map') + '</a></div></div>';
    else E.views[view](root);
    window.scrollTo(0, 0);
  };
  window.addEventListener('hashchange', E.render);
  window.addEventListener('resize', () => { if (E.onResize) E.onResize(); });
  // When the repo copy brings in progress made elsewhere, redraw so the screen shows the merged state.
  E.store.onMerged = () => { E.applyPrefs(); E.render(); };
  E.render();
  E.store.start();

  // Installed-app support, only when the app is opened at its own address (never inside a frame):
  // a service worker keeps a copy of every file for offline use, and the browser's install prompt is kept for Settings.
  let framed = true; try { framed = window.top !== window.self; } catch (e) { framed = true; }
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); E.installPrompt = e; });
  if (!framed && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then((reg) => {
      const here = location.href.split('#')[0], files = performance.getEntriesByType('resource').map((r) => r.name).filter((u) => u.indexOf(location.origin) === 0);
      if (reg.active) reg.active.postMessage({ cache: [here].concat(files) });
    }).catch(() => { /* offline copy unavailable; the app still runs */ });
  }
})();
