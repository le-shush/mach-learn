// views.js — the screens: top bar, title, map, lesson, review, codex, Python gym, settings.
(function () {
  'use strict';
  const E = window.E, $ = E.$, $$ = E.$$, esc = E.esc;
  const STEPS = ['hook', 'predict', 'play', 'name', 'check', 'do', 'deep', 'lore', 'wrap'];
  const ICON = { hook: 'flame', predict: 'i_predict', play: 'i_play', name: 'i_name', check: 'i_check', do: 'i_do', deep: 'i_deep', lore: 'i_lore', wrap: 'star' };
  const arcade = (txt, cls) => '<span class="arcade' + (cls ? ' ' + cls : '') + '" data-text="' + esc(txt) + '">' + esc(txt) + '</span>';
  const cont = (label) => E.el('<div class="cont"><button class="btn">' + label + '</button></div>');
  E.rt = {}; // per-lesson memory that survives a re-render (language switch), not a reload
  // Which message describes the save status, given where progress is being kept.
  const syncKey = () => { const st = E.store.status, c = E.store.kind === 'claude'; return c && st === 'ok' ? 'sync_ok_c' : c && (st === 'err' || st === 'auth' || st === 'nf') ? 'sync_err_c' : { off: 'sync_off', ok: 'sync_ok', busy: 'sync_busy', offline: 'sync_offline', auth: 'sync_auth', nf: 'sync_nf', err: 'sync_err' }[st]; };

  /* ---------- top bar ---------- */
  E.hud = () => {
    const s = E.state, cm = Math.max(0, E.currentMach()), m = E.machs[Math.min(cm, 10)], wk = E.week(), due = E.due().length, nx = E.nextUp(), page = (location.hash || '#title').slice(1);
    const dots = m.lessons.map((l) => '<i class="' + (E.peek(l.id).done ? 'on' : nx && nx.id === l.id ? 'now' : '') + '"></i>').join('');
    const nav = [['map', 'nav_map'], ['review', 'nav_review'], ['codex', 'nav_codex'], ['gym', 'nav_gym'], ['prefs', 'nav_settings']]
      .map(([h, k]) => '<a href="#' + h + '"' + (page === h ? ' class="on" aria-current="page"' : '') + '>' + E.s(k) + (h === 'review' && due ? '<span class="due">' + due + '</span>' : '') + '</a>').join('');
    const st = E.store.status, sk = syncKey();
    const tg = (id, on, label, title) => '<button id="' + id + '" aria-pressed="' + (on ? 'true' : 'false') + '"' + (title ? ' title="' + title + '"' : '') + '>' + label + '</button>';
    $('#hud').innerHTML =
      '<a class="brand" href="#title" aria-label="Mach Learn">' + E.spr('logo', E.css('--amber'), 2) + arcade('MACH LEARN') + '</a>' +
      '<span class="machchip">' + E.hawk('head', 3) + '<span class="lvl">MACH ' + m.n + '</span></span>' +
      (dots ? '<div class="hstat" title="' + E.s('lessons') + '"><span class="dots" role="img" aria-label="' + E.s('lessons') + ' ' + m.lessons.filter((l) => E.peek(l.id).done).length + '/' + m.lessons.length + '">' + dots + '</span></div>' : '') +
      '<div class="hstat">XP <b id="xpn">' + s.xp + '</b></div>' +
      '<div class="hstat" title="' + esc(E.s('streak_t', wk.count)) + '">' + E.spr('flame', E.css('--orange'), 2) + '<b>' + wk.streak + '</b> <span>' + E.s('weeks') + '</span></div>' +
      '<nav class="nav" aria-label="Sections">' + nav + '</nav><span class="spacer"></span>' +
      '<a class="sync ' + (st === 'ok' ? 'ok' : st === 'auth' || st === 'nf' || st === 'err' ? 'err' : '') + '" href="#prefs" title="' + esc(E.s(sk)) + '">' + (st === 'ok' ? '● ' : '○ ') + E.s(sk + '_s') + '</a>' +
      '<div class="tg" role="group" aria-label="Display">' + tg('tLang', s.lang === 'es', s.lang === 'es' ? 'ES' : 'EN', 'English / Español') + tg('tEasy', s.easy, E.s('easy')) + tg('tLens', s.lens, E.s('lens')) + '</div>';
  };
  E.applyPrefs = () => {
    const s = E.state, b = document.body.classList;
    document.documentElement.lang = s.lang; E.lang = s.lang;
    b.toggle('no-easy', !s.easy); b.toggle('lens', s.lens); b.toggle('crt', s.crt);
    ['typeset', 'line', 'both'].forEach((m) => b.toggle('math-' + m, s.math === m));
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('#hud .tg button'); if (!b) return; const s = E.state;
    if (b.id === 'tLang') s.lang = s.lang === 'es' ? 'en' : 'es';
    if (b.id === 'tEasy') s.easy = !s.easy; if (b.id === 'tLens') s.lens = !s.lens;
    E.store.savePrefs(); E.applyPrefs();
    if (b.id === 'tLang') E.render(); else E.hud();
    const again = $('#' + b.id); if (again) again.focus();
  });
  // The save status, as one line for the settings page; it is refreshed whenever the status changes.
  const syncLine = () => { const st = E.store; return '<p class="mono" id="syncmsg" role="status"><span class="' + (st.status === 'ok' ? 'okc' : st.status === 'off' || st.status === 'busy' ? 'dimc' : 'koc') + '">' + (st.status === 'ok' ? '● ' : '○ ') + E.s(syncKey()) + '</span>' + (st.last ? ' · ' + E.s('sync_last', st.last.toLocaleTimeString()) : '') + '</p>'; };
  E.store.on(() => { E.hud(); const m = $('#syncmsg'); if (m) m.outerHTML = syncLine(); });

  /* ---------- title ---------- */
  function startTarget() {
    if (E.due().length) return 'review';
    const n = E.nextUp(); return n && E.isOpen(n.id) ? n.id : 'map';
  }
  E.views = {};
  E.views.title = (root) => {
    const s = E.state, cm = E.currentMach(), nx = E.nextUp(), due = E.due().length, started = s.xp > 0 || Object.keys(s.lessons).length > 0;
    const gauge = E.machs.map((m, i) => {
      const k = E.machDone(i) ? 'done' : i === cm ? 'now' : 'lock', tag = k === 'lock' ? 'div' : 'a href="#map"';
      return '<' + tag + ' class="mt ' + k + '" role="listitem" aria-label="Mach ' + i + ' · ' + esc(E.t(m.title)) + '">' + (k === 'now' ? '<span class="mk">' + E.hawk('fly', 2) + '</span>' : '') + '<span>M' + i + '</span>' + E.spr(k === 'done' ? 'star' : k === 'now' ? 'logo' : 'lock') + '</' + tag.split(' ')[0] + '>';
    }).join('');
    let foot;
    if (due) foot = E.s('tfoot_review', due);
    else if (nx) { const m = E.machs[nx.mach]; foot = E.s('tfoot', nx.mach, m.lessons.findIndex((l) => l.id === nx.id) + 1, m.lessons.length, s.xp); }
    else foot = E.s('tfoot_done', s.xp);
    root.innerHTML = '<section class="title" aria-label="Mach Learn">' +
      [1, 2, 3].map((i) => '<span class="cl k' + i + '" aria-hidden="true">' + E.spr('cloud', E.css('--line'), [8, 5, 6][i - 1]) + '</span>').join('') +
      '<div class="tin"><div class="marquee"><div id="hawkBust"></div><h1 class="wordmark" aria-label="Mach Learn">' + arcade('MACH', 'big') + arcade('LEARN', 'mid') + '</h1></div>' +
      '<p class="tag">' + E.s('tag') + '</p><div class="gauge" role="list" aria-label="Mach 0–10">' + gauge + '</div>' +
      '<div class="tbtns"><a class="start" href="#' + startTarget() + '">' + E.s(started ? 'cont' : 'start') + '</a><button class="btn ghost" id="bBoom">' + E.s('boomtest') + '</button></div>' +
      '<p class="tfoot">' + foot + '</p><p class="tfoot">' + E.s('week_goal', E.week().count) + '</p></div><div class="runway" aria-hidden="true"></div></section>';
    const size = () => { const w = $('.wordmark', root); if (!w) return; const k = Math.max(2, Math.round((w.offsetHeight || 300) / 43)); $('#hawkBust', root).innerHTML = E.hawk('stand', k); };
    size(); E.onResize = size; if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
    $('#bBoom', root).addEventListener('click', () => E.boom(Math.max(1, cm)));
  };

  /* ---------- map ---------- */
  E.views.map = (root) => {
    const nx = E.nextUp();
    let h = '<div class="page"><h1>' + arcade(E.s('map_h')) + '</h1><p class="lead">' + E.s('map_lead') + '</p><p class="small">' + E.s('stars_help') + '</p>';
    E.machs.forEach((m) => {
      h += '<h2>MACH ' + m.n + ' · ' + E.t(m.title) + '</h2>';
      m.lessons.forEach((l, i) => {
        const p = E.peek(l.id), open = E.isOpen(l.id) || p.done, built = E.built(l.id);
        const stat = p.done ? E.stars(p.stars, 2) : !built ? E.s('soon') : open ? (p.step ? E.s('inprog', Math.min(9, p.step + 1)) : E.s('open')) : E.spr('lock', E.css('--mute'), 2) + ' ' + E.s('locked');
        const inner = '<span class="num">' + m.n + '.' + (i + 1) + '</span><span>' + E.t(l.title) + '</span><span class="st">' + stat + '</span>';
        h += open && built ? '<a class="lrow' + (nx && nx.id === l.id ? ' now' : '') + '" href="#' + l.id + '">' + inner + '</a>' : '<div class="lrow lock">' + inner + '</div>';
      });
      h += '<div class="lrow lock"><span class="num">' + E.spr('star', 'currentColor', 1) + '</span><span><span class="small">' + E.s('boss') + ' · </span>' + E.t(m.boss) + '</span><span class="st">' + E.s(m.lessons.length ? 'locked' : 'soon') + '</span></div>';
    });
    root.innerHTML = h + '</div>';
  };

  /* ---------- lesson ---------- */
  const maxXp = (L) => 20 + 10 * L.check.length + 10 + 10 * L.deep.check.length + 10;
  E.views.lesson = (root, id) => {
    const L = E.lessons[id];
    if (!L || !(E.isOpen(id) || E.peek(id).done)) { location.hash = '#map'; return; }
    const st = E.prog(id), m = E.machOf(id), mem = E.rt[id] || (E.rt[id] = {}), title = E.t(L.title), els = [];
    if (!st.started) { st.started = new Date().toISOString(); E.store.save(false); }
    root.innerHTML = '<div class="wrap"><nav class="rail" aria-label="' + esc(title) + '"><ol id="steps"></ol><small>' + E.s('est', L.mins) + '</small></nav><main>' +
      '<div class="crumb">mach ' + m.n + ' / ' + E.t(m.title).toLowerCase() + ' / ' + E.num(id) + '</div><h1>' + arcade(title) + '</h1><div id="secs"></div>' +
      '<div class="next"><span id="status"></span><span id="lstars"></span></div></main></div>';
    const secs = $('#secs', root), isDone = (i) => i < st.step;

    function rail() {
      $('#steps', root).innerHTML = STEPS.map((k, i) => { const c = isDone(i) ? 'done' : i === st.step ? 'now' : ''; return '<li class="' + c + '"' + (c === 'now' ? ' aria-current="step"' : '') + '><span class="bx"></span>' + (i <= st.step && i < 9 ? '<button data-go="' + i + '">' + (i + 1) + ' ' + E.t(E.S.steps[i]) + '</button>' : (i + 1) + ' ' + E.t(E.S.steps[i])) + '</li>'; }).join('');
      $('#status', root).innerHTML = '&gt; ' + (st.done ? E.s('st_done') : E.s('st_next', E.t(E.S.steps[Math.min(8, st.step)]))) + '<i class="cur" aria-hidden="true"></i>';
      $('#lstars', root).innerHTML = E.stars(st.stars, 2);
    }
    $('#steps', root).addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b && els[+b.dataset.go]) els[+b.dataset.go].scrollIntoView({ behavior: 'smooth', block: 'start' }); });

    function sec(i, right) {
      const k = STEPS[i], el = E.el('<section class="sec' + (isDone(i) ? ' done' : '') + '" id="s-' + k + '"><header><span class="n">[' + (i + 1) + '/9]</span><span class="ic">' + E.spr(ICON[k]) + '</span><h2>' + E.t(E.S.steps[i]) + '</h2><span class="r">' + (right || '') + '</span></header><div class="body"></div></section>');
      return { el, body: $('.body', el), right: (t) => { $('.r', el).innerHTML = t; } };
    }
    function advance(i) {
      if (st.step !== i) return;
      st.step = i + 1; E.store.save(true);
      if (els[i]) els[i].classList.add('done');
      if (i + 1 <= 8) renderStep(i + 1, true);
      rail(); E.hud();
    }
    // A Continue button that removes itself and moves to the next step.
    function addCont(s, i, label) { if (isDone(i)) return; const c = cont(label || E.s('b_continue')); s.body.appendChild(c); $('button', c).addEventListener('click', () => { c.remove(); advance(i); }); return c; }
    function refresh(i) { const fresh = B[STEPS[i]](i); els[i].replaceWith(fresh.el); els[i] = fresh.el; }
    function xpToast(key, n) { const got = E.award(id, key, n); if (got) { E.store.save(true); E.hud(); } return got; }

    const B = {
      hook(i) { const s = sec(i); s.body.innerHTML = '<p class="lead">' + E.t(L.hook) + '</p>'; addCont(s, i, E.s('b_predict')); return s; },

      predict(i) {
        const P = L.predict, s = sec(i, st.a.predict != null ? E.s('locked_in') : '');
        if (st.a.predict != null) { s.body.innerHTML = '<p class="q">' + E.t(P.q) + '</p><p class="nomb"><span class="mono dimc">&gt; </span>' + E.s('you_predicted', E.t(P.o[st.a.predict])) + '</p>'; return s; }
        s.body.innerHTML = '<p class="q">' + E.t(P.q) + '</p><div class="opts">' + P.o.map((o, k) => '<button class="opt" data-o="' + k + '">' + E.t(o) + '</button>').join('') + '</div>';
        s.body.addEventListener('click', (e) => { const b = e.target.closest('.opt'); if (!b) return; st.a.predict = +b.dataset.o; refresh(i); advance(i); });
        return s;
      },

      play(i) {
        const s = sec(i), P = L.predict;
        s.body.innerHTML = '<p>' + E.t(L.play.intro) + '</p>' + (L.play.how ? '<div class="how"><b>' + E.s('how_h') + '</b><ol>' + L.play.how.map((x) => '<li>' + E.t(x) + '</li>').join('') + '</ol></div>' : '') + '<div class="labroot"></div><div class="after"></div>';
        const after = $('.after', s.body);
        const reveal = () => {
          const hit = st.a.predict === P.a;
          after.innerHTML = '<div class="verdict' + (hit ? '' : ' no') + '"><p><b class="mono">' + E.s('pred_vs') + ':</b> “' + E.t(P.o[st.a.predict]) + '” ' + E.s(hit ? 'pred_hit' : 'pred_miss') + '</p><p class="nomb"><b class="mono">' + E.s('pred_what') + ':</b> ' + E.t(P.after) + '</p></div>';
          addCont(s, i);
        };
        const api = { mem, done: !!st.a.lab, goal() { if (st.a.lab) return; st.a.lab = true; api.done = true; const got = xpToast('lab', 20); E.store.save(true); if (got) E.toast(E.s('goal_done', got)); reveal(); } };
        setTimeout(() => { if (s.el.isConnected) L.play.mount($('.labroot', s.body), api); }, 0);
        if (st.a.lab) reveal();
        return s;
      },

      name(i) {
        const N = L.name, s = sec(i);
        s.body.innerHTML = '<p class="key">' + E.t(N.key) + '</p><div class="easy"><b>' + E.s('easy_h') + '</b><span>' + E.t(N.easy) + '</span></div>';
        s.body.appendChild(E.formula(N.formula, N.tex, N.legend));
        s.body.appendChild(E.el('<div class="warn"><b>' + E.s('warn_h') + '</b><span>' + E.t(N.warn) + '</span></div>'));
        addCont(s, i); return s;
      },

      check(i) {
        const s = sec(i), box = E.el('<div></div>'); s.body.appendChild(box);
        const saved = st.a.quiz || (st.a.quiz = {}), was = L.check.every((q) => saved[q.id]);
        E.quiz(box, L.check, { saved, xp: 10, onProgress: (k, n) => s.right(E.s('q_of', k, n)),
          onAnswer: (q, first) => { if (first) xpToast('q:' + q.id, 10); E.store.save(true); },
          onDone: () => addCont(s, i) });
        if (was) addCont(s, i);
        return s;
      },

      do(i) {
        const D = L.do, s = sec(i, E.s('lens_hint')), d = st.a.do || (st.a.do = { k: 0 });
        s.body.innerHTML = '<p>' + E.t(D.intro) + '</p><div class="dosteps"></div>';
        const host = $('.dosteps', s.body);
        const finish = () => { if (!d.skipped) { const got = xpToast('do', 10); if (got) E.toast(E.s('do_xp', got)); } addCont(s, i); };
        const next = (k) => { if (d.k === k) { d.k = k + 1; E.store.save(true); } if (k + 1 < D.steps.length) draw(k + 1); else finish(); };
        const runner = (wrap, getCode, onResult) => {
          const out = $('.out', wrap), btn = $('[data-run]', wrap);
          btn.addEventListener('click', async () => {
            btn.disabled = true; out.className = 'out'; out.textContent = E.py.ready ? E.s('running') : E.s('py_loading');
            try { const r = await E.py.run(getCode()); out.className = 'out' + (r.err ? ' err' : ''); out.textContent = (r.out + (r.err || '')).trim() || E.s('out_empty'); onResult(r); }
            catch (e) { out.className = 'out err'; out.textContent = E.s('py_fail'); onResult(null); }
            btn.disabled = false;
          });
        };
        function draw(k) {
          const S = D.steps[k], done = k < d.k, w = E.el('<div class="dostep"><p class="dh">' + (k + 1) + '/' + D.steps.length + ' · ' + E.t(S.title) + '</p></div>'); host.appendChild(w);
          if (S.kind === 'predict') {
            w.appendChild(E.code(S.code, { lens: D.lens, ops: S.ops }));
            const qb = E.el('<div class="qbox"></div>'); w.appendChild(qb);
            const saved = d.q || (d.q = {}), after = () => {
              const r = E.el('<div class="runbox"><div class="cont"><button class="btn ghost" data-run>' + E.s('b_run') + '</button><span class="small">' + E.t(S.runNote) + '</span></div><pre class="out" aria-label="' + E.s('out_h') + '">' + E.s('out_empty') + '</pre></div>');
              w.appendChild(r); runner(r, () => S.code, () => {});
              if (!done) next(k);
            };
            E.quiz(qb, [S.q], { saved, onAnswer: () => E.store.save(true), onDone: after });
            if (done) after();
          } else if (S.kind === 'edit') {
            w.appendChild(E.el('<p>' + E.t(S.task) + '</p>'));
            const box = E.el('<div class="runbox"><textarea class="codeedit" style="height:' + Math.max(150, (S.code.split('\n').length + 2) * 24 + 26) + 'px" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Python">' + esc(d['c' + k] || S.code) + '</textarea>' +
              '<div class="cont"><button class="btn" data-run>' + E.s('b_run') + '</button><button class="btn ghost" data-reset>' + E.s('b_reset_code') + '</button></div><pre class="out" aria-label="' + E.s('out_h') + '">' + E.s('out_empty') + '</pre><p class="why" role="status"></p></div>');
            w.appendChild(box);
            const ta = $('textarea', box), why = $('.why', box);
            ta.addEventListener('keydown', (e) => { if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); const a = ta.selectionStart; ta.setRangeText('    ', a, ta.selectionEnd, 'end'); } });
            $('[data-reset]', box).addEventListener('click', () => { ta.value = S.code; });
            const ok = () => { why.className = 'why on'; why.innerHTML = '<b class="okc">' + E.s('do_ok') + '</b> ' + E.t(S.done); };
            runner(box, () => ta.value, (r) => {
              if (!r) { if (!$('[data-skip]', box)) { const sk = E.el('<div class="cont"><button class="btn ghost" data-skip>' + E.s('b_skip') + '</button></div>'); box.appendChild(sk); $('button', sk).addEventListener('click', () => { sk.remove(); d.skipped = true; next(k); }); } return; }
              d['c' + k] = ta.value;
              const v = r.err ? E.S.do_err : S.check(r.out, ta.value);
              if (v === true) { ok(); if (k >= d.k) next(k); } else { why.className = 'why on'; why.innerHTML = '<b class="koc">' + E.s('do_no') + '</b> ' + E.t(v); E.store.save(false); }
            });
            if (done) ok();
          }
          if (done && k + 1 < D.steps.length) draw(k + 1);
          else if (done && k + 1 === D.steps.length && !isDone(i)) addCont(s, i);
        }
        draw(0);
        return s;
      },

      deep(i) {
        const D = L.deep, state = st.a.deep, s = sec(i, state === 'done' ? E.s('deep_done') : state === 'banked' && !mem.deepOpen ? E.s('deep_banked') : E.s('deep_r', D.mins));
        const body = () => {
          s.body.innerHTML = '';
          D.body.forEach((b) => {
            if (b.h) s.body.appendChild(E.el('<p class="dh">' + E.t(b.h) + '</p>'));
            else if (b.p) s.body.appendChild(E.el('<p>' + E.t(b.p) + '</p>'));
            else if (b.formula) s.body.appendChild(E.formula(b.formula, b.tex, b.legend));
            else if (b.fig) { const f = E.el('<div><div class="chart sm" role="img" aria-label="' + esc(E.t(b.aria)) + '"></div><p class="cap">' + E.t(b.cap) + '</p></div>'); s.body.appendChild(f); setTimeout(() => { if (f.isConnected) b.fig($('.chart', f)); }, 0); }
            else if (b.code) s.body.appendChild(E.code(b.code, { lens: b.lens }));
            else if (b.src) s.body.appendChild(E.el('<ul class="srcl">' + b.src.map((x) => '<li><a href="' + x.u + '" target="_blank" rel="noopener">' + esc(x.t) + '</a>' + (x.n ? ' · ' + E.t(x.n) : '') + '</li>').join('') + '</ul>'));
          });
          const qb = E.el('<div class="deepq"></div>'); s.body.appendChild(E.el('<p class="dh">' + E.t(E.S.steps[4]) + '</p>')); s.body.appendChild(qb);
          const saved = st.a.dquiz || (st.a.dquiz = {});
          const finish = () => { if (st.a.deep !== 'done') { st.a.deep = 'done'; if (st.done) D.check.forEach((q) => E.bankAdd(id, q)); E.store.save(true); s.right(E.s('deep_done')); } addCont(s, i); };
          E.quiz(qb, D.check, { saved, xp: 10, onAnswer: (q, first) => { if (first) xpToast('d:' + q.id, 10); E.store.save(true); }, onDone: finish });
          if (D.check.every((q) => saved[q.id])) finish();
        };
        if (state === 'done' || mem.deepOpen) body();
        else {
          s.body.innerHTML = '<p>' + E.s(state === 'banked' ? 'deep_banked_t' : 'deep_ask') + '</p><div class="cont"><button class="btn" data-now>' + E.s('b_deep_now') + '</button>' + (state === 'banked' ? '' : '<button class="btn ghost" data-bank>' + E.s('b_deep_bank') + '</button>') + '</div>';
          s.body.addEventListener('click', (e) => {
            if (e.target.closest('[data-now]')) { mem.deepOpen = true; s.right(E.s('deep_r', D.mins)); body(); }
            else if (e.target.closest('[data-bank]')) { st.a.deep = 'banked'; E.store.save(true); refresh(i); advance(i); }
          });
        }
        return s;
      },

      lore(i) {
        const s = sec(i, E.s('lore_r', L.lore.length + ' ' + E.s(L.lore.length === 1 ? 'card' : 'cards')));
        let fresh = false; L.lore.forEach((c) => { const cid = id + ':' + c.id; if (E.state.codex.indexOf(cid) < 0) { E.state.codex.push(cid); fresh = true; } });
        if (fresh) E.store.save(true);
        s.body.innerHTML = L.lore.map((c) => '<div class="lore"><span>' + E.spr('scroll', E.css('--yellow'), 5) + '</span><div><p class="yr">' + c.yr + '</p><p class="nomb">' + E.t(c.t) + '</p></div></div>').join('');
        addCont(s, i); return s;
      },

      wrap(i) {
        const W = L.wrap, s = sec(i);
        const both = () => '<p class="q">' + E.t(W.q) + '</p><dl class="legend"><dt>' + E.s('wrap_yours') + '</dt><dd>' + esc(st.a.wrap) + '</dd><dt>' + E.s('wrap_ours') + '</dt><dd>' + E.t(W.line) + '</dd></dl>';
        const fin = () => {
          if (st.done) return;
          const c = cont(E.s('b_finish')); s.body.appendChild(c);
          $('button', c).addEventListener('click', async () => {
            c.remove(); st.step = 9; st.done = true; st.doneAt = E.day(); st.stars = Math.max(st.stars, 1);
            L.check.forEach((q) => E.bankAdd(id, q)); if (st.a.deep === 'done') L.deep.check.forEach((q) => E.bankAdd(id, q));
            E.logSession(); E.store.save(false); if (E.store.configured()) E.store.push();
            s.el.classList.add('done'); rail(); E.hud(); doneBlock(true);
            if (E.machDone(m.n)) await E.boom(m.n + 1);
          });
        };
        if (st.a.wrap) { s.body.innerHTML = both(); fin(); return s; }
        s.body.innerHTML = '<p class="q">' + E.t(W.q) + '</p><div class="field"><input class="txt" type="text" maxlength="240" placeholder="' + esc(E.s('wrap_ph')) + '" aria-label="' + esc(E.t(W.q)) + '"></div><div class="cont"><button class="btn">' + E.s('b_save_line') + '</button><span class="small" role="status"></span></div>';
        const inp = $('input', s.body), go = () => {
          const v = inp.value.trim(); if (v.length < 12) { $('.small', s.body).textContent = E.s('wrap_short'); return; }
          st.a.wrap = v; xpToast('wrap', 10); E.store.save(true); s.body.innerHTML = both(); fin();
        };
        $('button', s.body).addEventListener('click', go); inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
        return s;
      }
    };

    function doneBlock(scroll) {
      const old = $('.fin', root); if (old) old.remove();
      const got = Object.keys(st.xp).reduce((a, k) => a + st.xp[k], 0), nx = E.nextUp(), nextOpen = nx && E.isOpen(nx.id);
      const el = E.el('<section class="fin" aria-label="' + esc(E.s('done_h')) + '"><h2>' + E.s('done_h') + ' ' + E.stars(st.stars, 2) + '</h2><p>' + E.s('done_xp', got, maxXp(L)) + '</p><p>' + E.s('done_review', L.check.length + (st.a.deep === 'done' ? L.deep.check.length : 0)) + (st.a.deep !== 'done' ? ' ' + E.s('done_deep') : '') + '</p>' +
        '<div class="field"><label for="note">' + E.t(E.S.note_q) + '</label><textarea class="txt" id="note" rows="5">' + esc(st.a.note || '') + '</textarea><span class="small" id="notesaved" role="status"></span></div>' +
        (nx && !nextOpen ? '<p>' + E.s('next_soon', E.num(nx.id) + ' ' + E.t(nx.title)) + '</p>' : '') +
        '<div class="cont">' + (nextOpen ? '<a class="btn" href="#' + nx.id + '">' + E.s('b_next_lesson') + '</a>' : '') + '<a class="btn' + (nextOpen ? ' ghost' : '') + '" href="#map">' + E.s('b_to_map') + '</a></div></section>');
      secs.appendChild(el);
      let noteT; const keepNote = (e) => { clearTimeout(noteT); noteT = setTimeout(() => { st.a.note = e.target.value.trim(); E.store.save(true); const m = $('#notesaved', el); if (m) m.textContent = E.s('note_saved'); }, 700); };
      $('#note', el).addEventListener('input', (e) => { const m = $('#notesaved', el); if (m) m.textContent = ''; keepNote(e); });
      if (scroll) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    function renderStep(i, scroll) {
      const s = B[STEPS[i]](i); els[i] = s.el; secs.appendChild(s.el);
      if (scroll) { s.el.scrollIntoView({ behavior: 'smooth', block: 'start' }); const f = $('button, input, textarea', s.el); if (f) f.focus({ preventScroll: true }); }
    }
    for (let i = 0; i <= Math.min(st.step, 8); i++) renderStep(i, false);
    if (st.done) doneBlock(false);
    rail();
    // Time on the lesson, counted only while the tab is visible.
    clearInterval(E.clock); E.clock = setInterval(() => { if (!document.hidden && !st.done) { st.secs = (st.secs || 0) + 5; if (st.secs % 60 === 0) E.store.save(false); } }, 5000);
  };
  E.S.do_err = { en: 'Python stopped with an error. The last line of the output says what went wrong and on which line.', es: 'Python se detuvo con un error. La última línea de la salida dice qué falló y en qué línea.' };
  E.S.deep_banked_t = { en: 'Banked. The full version waits here: the real maths, real library code, and where this idea breaks.', es: 'Guardada. La versión completa te espera aquí: las matemáticas reales, código de una librería real y dónde se rompe esta idea.' };
  E.S.note_q = { en: 'What clicked? What did not? Write as much as you like; it shapes the next lessons. (optional)', es: '¿Qué te quedó claro? ¿Qué no? Escribe todo lo que quieras; sirve para ajustar las siguientes lecciones. (opcional)' };

  /* ---------- review ---------- */
  E.views.review = (root) => {
    const due = E.due(), nx = E.nextUp(), nextBtn = '<div class="cont">' + (nx && E.isOpen(nx.id) ? '<a class="btn" href="#' + nx.id + '">' + E.num(nx.id) + ' ' + E.t(nx.title) + '</a>' : '') + '<a class="btn ghost" href="#map">' + E.s('b_to_map') + '</a></div>';
    let h = '<div class="page"><h1>' + arcade(E.s('rev_h')) + '</h1><p class="lead">' + E.s('rev_lead') + '</p>';
    if (!due.length) {
      const all = Object.keys(E.state.bank).map((k) => E.state.bank[k].due).sort();
      root.innerHTML = h + '<p>' + E.s('rev_none') + (all.length ? ' ' + E.s('rev_next', all[0]) : '') + '</p>' + nextBtn + '</div>'; return;
    }
    // Up to five, mixed across lessons.
    const pick = due.map((q) => [Math.random(), q]).sort((a, b) => a[0] - b[0]).slice(0, 5).map((x) => x[1]);
    const qs = pick.map((qid) => Object.assign({}, E.findQ(qid), { id: qid, tag: E.s('rev_from', E.num(E.state.bank[qid].l) + ' ' + E.t(E.lessons[E.state.bank[qid].l].title)) }));
    root.innerHTML = h + '<section class="sec"><header><span class="ic">' + E.spr('i_check') + '</span><h2>' + E.s('nav_review') + '</h2><span class="r"></span></header><div class="body"><div id="rq"></div></div></section><div id="rdone"></div></div>';
    let first = 0, xp = 0;
    E.quiz($('#rq', root), qs, { shuffle: true, xp: 5, onProgress: (k, n) => { $('.sec .r', root).textContent = E.s('q_of', k, n); },
      onAnswer: (q, ok) => { E.bankAnswer(q.id, ok); if (ok) { first++; xp += 5; E.awardReview(5); } E.store.save(false); E.hud(); },
      onDone: () => { E.logSession(); E.store.save(true); E.hud(); $('#rdone', root).innerHTML = '<section class="fin"><h2>' + E.s('rev_done', first, qs.length, xp) + '</h2>' + nextBtn + '</section>'; } });
  };

  /* ---------- codex ---------- */
  E.views.codex = (root) => {
    const all = []; E.order().forEach((l) => { const L = E.lessons[l.id]; if (L) L.lore.forEach((c) => all.push({ id: l.id + ':' + c.id, c, l })); });
    const found = all.filter((x) => E.state.codex.indexOf(x.id) >= 0).sort((a, b) => parseInt(a.c.yr, 10) - parseInt(b.c.yr, 10));
    root.innerHTML = '<div class="page"><h1>' + arcade(E.s('codex_h')) + '</h1><p class="lead">' + E.s('codex_lead') + '</p><p class="small">' + E.s('codex_count', found.length, all.length) + '</p>' +
      (found.length ? '<div class="cards">' + found.map((x) => '<div class="card"><p class="yr">' + x.c.yr + '</p><p>' + E.t(x.c.t) + '</p><p class="src">' + E.num(x.l.id) + ' ' + E.t(x.l.title) + (x.c.u ? ' · <a href="' + x.c.u + '" target="_blank" rel="noopener">' + E.s('src_h') + '</a>' : '') + '</p></div>').join('') + '</div>' : '<p>' + E.s('codex_none') + '</p>') + '</div>';
  };

  /* ---------- Python gym ---------- */
  E.views.gym = (root) => {
    const G = E.lensData.python, page = E.el('<div class="page"><h1>' + arcade(E.s('gym_h')) + '</h1><p class="lead">' + E.s('gym_lead') + '</p></div>');
    const seenBefore = E.state.seen.slice();
    Object.keys(E.lensGroups).forEach((g) => {
      const keys = Object.keys(G).filter((k) => G[k].g === g); if (!keys.length) return;
      page.appendChild(E.el('<h2>' + E.t(E.lensGroups[g]) + '</h2>'));
      keys.forEach((k) => {
        const d = G[k], card = E.el('<div class="card gymc"><p class="yr">' + esc(d.t) + ' <span class="small">· ' + E.s(seenBefore.indexOf(k) >= 0 ? 'gym_seen' : 'gym_new') + '</span></p><p>' + E.t(d.d) + '</p></div>');
        card.appendChild(E.code(d.ex));
        const r = E.el('<div><div class="cont"><button class="btn ghost">' + E.s('b_run') + '</button></div><pre class="out" hidden></pre></div>'); card.appendChild(r);
        $('button', r).addEventListener('click', async (e) => {
          const out = $('.out', r), b = e.currentTarget; b.disabled = true; out.hidden = false; out.className = 'out'; out.textContent = E.py.ready ? E.s('running') : E.s('py_loading');
          try { const x = await E.py.run(d.ex); out.className = 'out' + (x.err ? ' err' : ''); out.textContent = (x.out + (x.err || '')).trim(); } catch (err) { out.className = 'out err'; out.textContent = E.s('py_fail'); }
          b.disabled = false;
        });
        page.appendChild(card);
      });
    });
    E.state.seen = seenBefore; // browsing the gym does not count as meeting a word in a lesson
    root.innerHTML = ''; root.appendChild(page);
  };

  /* ---------- settings (its address is #prefs, because some hosts reserve the word settings) ---------- */
  E.views.prefs = (root) => {
    const s = E.state, g = s.gh, st = E.store, hasTok = !!st.token();
    const status = syncLine();
    root.innerHTML = '<div class="page"><h1>' + arcade(E.s('set_h')) + '</h1>' +
      '<h2>' + E.s('set_lang') + '</h2><div class="seg" role="group"><button data-lang="en" aria-pressed="' + (s.lang === 'en') + '">English</button><button data-lang="es" aria-pressed="' + (s.lang === 'es') + '">Español</button></div>' +
      '<h2>' + E.s('set_view') + '</h2><div class="tg" role="group" id="viewtg">' + [['easy', E.s('easy')], ['lens', E.s('lens')], ['crt', E.s('crt')]].map(([k, l]) => '<button data-pref="' + k + '" aria-pressed="' + !!s[k] + '">' + l + '</button>').join('') + '</div><p class="small">' + E.s('set_view_help') + '</p>' +
      '<h2>' + E.s('set_math') + '</h2><div class="seg" role="group" id="mathtg">' + E.mathChoice() + '</div><p class="small">' + E.s('set_math_help') + '</p>' +
      '<h2>' + E.s('set_save_h') + '</h2>' + (st.inClaude ? '<p>' + E.s('set_save_claude') + '</p>' + status + '<p class="small">' + E.s('set_save_claude_gh') + '</p>' : '<p>' + E.s('set_save_lead') + '</p>' + status +
      '<form id="ghf" class="field" autocomplete="off"><label for="gho">' + E.s('set_owner') + '</label><input class="txt" id="gho" value="' + esc(g.owner) + '" spellcheck="false">' +
      '<label for="ghr">' + E.s('set_repo') + '</label><input class="txt" id="ghr" value="' + esc(g.repo || 'mach-learn-data') + '" spellcheck="false">' +
      '<label for="ghp">' + E.s('set_path') + '</label><input class="txt" id="ghp" value="' + esc(g.path) + '" spellcheck="false">' +
      '<label for="ght">' + E.s('set_token') + '</label><input class="txt" id="ght" type="password" autocomplete="off" placeholder="' + (hasTok ? esc(E.s('set_token_saved')) : 'github_pat_…') + '">' +
      '<p class="small">' + E.s('set_token_help') + '</p>' +
      '<div class="cont"><button class="btn" type="submit">' + E.s('b_connect') + '</button><button class="btn ghost" type="button" id="bSync"' + (st.configured() ? '' : ' disabled') + '>' + E.s('b_sync') + '</button><button class="btn ghost" type="button" id="bForget"' + (hasTok ? '' : ' disabled') + '>' + E.s('b_forget') + '</button></div></form>' +
      '<h2>' + E.s('set_app_h') + '</h2><p>' + E.s('set_app_t') + '</p>' + (E.installPrompt ? '<div class="cont"><button class="btn" id="bInstall">' + E.s('b_install') + '</button></div>' : '')) +
      '<h2>' + E.s('set_file_h') + '</h2><div class="cont"><button class="btn ghost" id="bExp">' + E.s('b_export') + '</button><button class="btn ghost" id="bCopy">' + E.s('b_copy') + '</button><label class="btn ghost" for="imp">' + E.s('b_import') + '</label><input id="imp" type="file" accept=".json,application/json" hidden></div><p class="small">' + E.s('copy_help') + '</p><textarea class="codeedit" id="copyout" readonly hidden aria-label="progress.json"></textarea>' +
      '<h2>' + E.s('set_reset_h') + '</h2><div class="cont" id="rst"><button class="btn ghost" id="bReset">' + E.s('b_reset') + '</button></div></div>';
    $$('[data-lang]', root).forEach((b) => b.addEventListener('click', () => { s.lang = b.dataset.lang; st.savePrefs(); E.applyPrefs(); E.render(); }));
    $('#mathtg', root).addEventListener('click', (e) => { const b = e.target.closest('[data-math]'); if (!b) return; E.math.set(b.dataset.math); E.render(); });
    $('#viewtg', root).addEventListener('click', (e) => { const b = e.target.closest('[data-pref]'); if (!b) return; s[b.dataset.pref] = !s[b.dataset.pref]; st.savePrefs(); E.applyPrefs(); E.render(); });
    if ($('#ghf', root)) {
      $('#ghf', root).addEventListener('submit', async (e) => {
        e.preventDefault(); g.owner = $('#gho', root).value.trim(); g.repo = $('#ghr', root).value.trim(); g.path = $('#ghp', root).value.trim() || 'progress.json';
        const t = $('#ght', root).value.trim(); if (t) st.setToken(t); st.savePrefs();
        const missing = !g.owner ? 'set_owner' : !g.repo ? 'set_repo' : !st.token() ? 'miss_token' : null;
        await st.pull(); E.applyPrefs(); E.render();
        if (missing) E.toast(E.s('miss', E.s(missing).split(' (')[0]), true);
      });
      $('#bSync', root).addEventListener('click', async () => { await st.pull(); E.applyPrefs(); E.render(); });
      $('#bForget', root).addEventListener('click', () => { st.setToken(''); st.set('off'); E.render(); });
      if ($('#bInstall', root)) $('#bInstall', root).addEventListener('click', async () => { const p = E.installPrompt; E.installPrompt = null; try { await p.prompt(); } catch (e) { /* dismissed */ } E.render(); });
    }
    $('#bExp', root).addEventListener('click', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([st.exportText()], { type: 'application/json' })); a.download = 'mach-learn-progress-' + E.day() + '.json'; document.body.appendChild(a); a.click(); a.remove(); });
    $('#bCopy', root).addEventListener('click', () => {
      const txt = st.exportText(), show = () => { const ta = $('#copyout', root); ta.hidden = false; ta.value = txt; ta.focus(); ta.select(); };
      try { navigator.clipboard.writeText(txt).then(() => E.toast(E.s('copied')), show); } catch (e) { show(); }
    });
    $('#imp', root).addEventListener('change', (e) => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { if (st.importText(String(r.result))) { E.applyPrefs(); E.render(); E.toast(E.s('import_ok')); } else E.toast(E.s('import_bad'), true); }; r.readAsText(f); });
    $('#bReset', root).addEventListener('click', () => {
      $('#rst', root).innerHTML = '<button class="btn" id="bReset2">' + E.s('b_reset2') + '</button>';
      $('#bReset2', root).addEventListener('click', async () => { E.rt = {}; await st.reset(); E.render(); E.toast(E.s('reset_ok')); });
    });
  };
})();
