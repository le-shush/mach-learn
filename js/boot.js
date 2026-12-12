// boot.js — router. Pages are plain hashes: #title #map #review #codex #gym #settings and lesson ids (#m0-1).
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
  if (E.store.configured()) E.store.pull();
})();
