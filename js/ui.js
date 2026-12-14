// ui.js — shared pieces: toast, charts, code blocks with Code Lens, Python runner, quizzes.
(function () {
  'use strict';
  const E = window.E, $ = E.$;

  /* ---------- toast ---------- */
  E.toast = (msg, bad) => {
    const old = $('.toast'); if (old) old.remove();
    const t = E.el('<div class="toast' + (bad ? ' bad' : '') + '" role="status">' + E.hawk('head', 4) + '<span>' + msg + '</span></div>');
    document.body.appendChild(t); setTimeout(() => t.remove(), 2800);
  };

  /* ---------- charts: old-computer look, modern behaviour ---------- */
  E.charts = [];
  E.chart = (el) => { const c = echarts.init(el); E.charts.push(c); return c; };
  E.disposeCharts = () => { E.charts.forEach((c) => { try { c.dispose(); } catch (e) { /* already gone */ } }); E.charts = []; };
  window.addEventListener('resize', () => E.charts.forEach((c) => { if (!c.isDisposed()) c.resize(); }));
  E.tipBox = (lines) => '<div style="font:400 12px/1.6 ' + E.css('--mono') + ';color:' + E.css('--text') + '">' + lines.join('<br>') + '</div>';
  E.chartBase = () => {
    const line = E.css('--line'), line2 = E.css('--line2'), dim = E.css('--dim'), text = E.css('--text'), mono = 'JetBrains Mono, ui-monospace, monospace';
    const ax = (name) => ({
      type: 'value', name, nameTextStyle: { color: dim, fontFamily: mono, fontSize: 12 },
      axisLine: { show: true, onZero: false, lineStyle: { color: line2 } }, axisTick: { show: true, lineStyle: { color: line2 } },
      axisLabel: { color: dim, fontFamily: mono, fontSize: 11 }, splitLine: { lineStyle: { color: line, type: [1, 4] } }
    });
    return {
      ax, mono, text, dim, line2, bg: E.css('--bg'), s1: E.css('--s1'), s2: E.css('--s2'),
      opt: { animationDuration: 250, animationDurationUpdate: 0, textStyle: { fontFamily: mono },
        tooltip: { backgroundColor: E.css('--panel2'), borderColor: E.css('--amber'), borderWidth: 1, padding: [7, 10], extraCssText: 'border-radius:0;box-shadow:none;' } }
    };
  };

  /* ---------- code blocks with Code Lens ---------- */
  const KW = new Set('def return for in if else elif while import from as True False None and or not class lambda with try except pass break continue'.split(' '));
  const BI = new Set('print range len round sum min max abs int float str list dict zip enumerate type sorted'.split(' '));
  const OPKEY = { '=': 'assign', '==': 'eq', '*': 'mul', '**': 'pow', '+': 'add', '-': 'sub', '/': 'div', ':': 'colon', '[': 'index' };
  const RX = /(#[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)|(==|!=|<=|>=|\*\*|[=+\-*\/%<>():,\[\].{}])|(\s+)/g;
  // Returns a <pre>. opt.lens = {name: {t, d:{en,es}}} adds lesson-specific words; opt.ops = ['='] underlines operators.
  E.code = (src, opt) => {
    opt = opt || {}; const local = opt.lens || {}, ops = opt.ops || [], G = E.lensData.python; let html = '', m;
    const tok = (cls, key, text) => '<span class="tok' + (cls ? ' ' + cls : '') + '" data-l="' + key + '" tabindex="0">' + E.esc(text) + '</span>';
    const seen = (k) => { if (E.state.seen.indexOf(k) < 0) E.state.seen.push(k); };
    RX.lastIndex = 0;
    while ((m = RX.exec(src))) {
      const [all, com, str, num, id, op] = m;
      if (com) html += '<span class="c">' + E.esc(com) + '</span>';
      else if (str) html += '<span class="s">' + E.esc(str) + '</span>';
      else if (num) html += '<span class="num">' + num + '</span>';
      else if (id) {
        if (local[id]) html += tok(KW.has(id) ? 'k' : BI.has(id) ? 'f' : '', id, id);
        else if (KW.has(id)) { if (G[id]) { seen(id); html += tok('k', id, id); } else html += '<span class="k">' + id + '</span>'; }
        else if (BI.has(id)) { if (G[id]) { seen(id); html += tok('f', id, id); } else html += '<span class="f">' + id + '</span>'; }
        else html += id;
      } else if (op) { const k = OPKEY[op]; if (k && G[k] && ops.indexOf(op) >= 0) { seen(k); html += tok('', k, op); } else html += E.esc(op); }
      else html += all;
    }
    const pre = E.el('<pre class="code"></pre>'); pre.innerHTML = html; pre._lens = local; return pre;
  };

  const tip = () => $('#tip');
  function showTip(el) {
    if (!document.body.classList.contains('lens')) return;
    const pre = el.closest('pre'), d = (pre && pre._lens && pre._lens[el.dataset.l]) || E.lensData.python[el.dataset.l]; if (!d) return;
    const t = tip(); t.innerHTML = '<b>' + E.esc(d.t) + '</b>' + E.t(d.d); t.style.display = 'block'; t._for = el;
    const r = el.getBoundingClientRect(), tw = t.offsetWidth, th = t.offsetHeight;
    let y = r.top - th - 8; if (y < 8) y = r.bottom + 8;
    t.style.left = Math.min(Math.max(8, r.left), window.innerWidth - tw - 8) + 'px'; t.style.top = y + 'px';
  }
  const hideTip = () => { const t = tip(); if (t) { t.style.display = 'none'; t._for = null; } };
  document.addEventListener('mouseover', (e) => { const el = e.target.closest && e.target.closest('.tok'); if (el) showTip(el); });
  document.addEventListener('mouseout', (e) => { if (e.target.closest && e.target.closest('.tok')) hideTip(); });
  document.addEventListener('focusin', (e) => { const el = e.target.closest && e.target.closest('.tok'); if (el) showTip(el); });
  document.addEventListener('focusout', (e) => { if (e.target.closest && e.target.closest('.tok')) hideTip(); });
  document.addEventListener('click', (e) => { const el = e.target.closest && e.target.closest('.tok'); if (el) showTip(el); else hideTip(); });
  // On scroll the note follows its word, and goes away once the word leaves the screen.
  window.addEventListener('scroll', () => { const t = tip(), el = t && t._for; if (!el) return; const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > window.innerHeight) hideTip(); else showTip(el); }, { passive: true });

  /* ---------- Python in the browser ----------
     Skulpt: a Python interpreter written in JavaScript. It loads as two plain scripts (about 1 MB),
     starts instantly, stops endless loops, and runs anywhere the app does, including inside a
     Claude artifact, where the full CPython build (Pyodide) cannot download its files.
     It covers the core language (functions, loops, lists, dicts, classes, f-strings, math, random).
     It has no NumPy; lessons that need it use the Mac labs. */
  const SK = 'https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/';
  const addScript = (src) => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { s.remove(); rej(new Error('network')); }; document.head.appendChild(s); });
  const within = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
  E.py = {
    ready: null,
    load() {
      if (!E.py.ready) {
        E.py.ready = within(window.Sk ? Promise.resolve() : addScript(SK + 'skulpt.min.js').then(() => addScript(SK + 'skulpt-stdlib.js')), 20000).then(() => window.Sk);
        E.py.ready.catch(() => { E.py.ready = null; });
      }
      return E.py.ready;
    },
    // Runs code in a fresh program. Resolves {out, err}; rejects only when Python itself could not load.
    async run(code) {
      const Sk = await E.py.load(); let out = '';
      Sk.configure({
        output: (s) => { out += s; }, __future__: Sk.python3, execLimit: 5000, yieldLimit: 100, killableWhile: true, killableFor: true,
        read: (f) => { if (!Sk.builtinFiles || Sk.builtinFiles.files[f] === undefined) throw new Error("File not found: '" + f + "'"); return Sk.builtinFiles.files[f]; }
      });
      try { await Sk.misceval.asyncToPromise(() => Sk.importMainWithBody('<stdin>', false, code, true)); return { out, err: null }; }
      catch (e) { return { out, err: String(e && e.toString ? e.toString() : e) }; }
    }
  };

  /* ---------- formulas: math notation, one line like code, or both ----------
     Every formula is written twice by the lesson: `line` (plain text on one line) and `tex`
     (LaTeX, typeset by KaTeX when it is needed). The learner chooses what to see; the choice
     is a class on <body>, so every formula on the page switches at once. */
  const KX = 'https://cdn.jsdelivr.net/npm/katex@0.19.1/dist/';
  E.math = {
    ready: null,
    load() {
      if (!E.math.ready) {
        if (!document.querySelector('link[data-katex]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = KX + 'katex.min.css'; l.setAttribute('data-katex', ''); document.head.appendChild(l); }
        E.math.ready = within(window.katex ? Promise.resolve() : addScript(KX + 'katex.min.js'), 20000).then(() => window.katex);
        E.math.ready.catch(() => { E.math.ready = null; document.body.classList.add('nomath'); });
      }
      return E.math.ready;
    },
    // Typeset every formula on the page that still needs it. Without the library the one-line version stays.
    typeset() {
      const todo = E.$$('.fxm[data-tex]').filter((el) => !el.firstChild);
      if (!todo.length || E.state.math === 'line') return;
      E.math.load().then((katex) => { document.body.classList.remove('nomath'); todo.forEach((el) => { if (!el.firstChild) try { katex.render(el.dataset.tex, el, { displayMode: true, throwOnError: false }); } catch (e) { /* keep the line version */ } }); }, () => {});
    },
    set(mode) { const s = E.state; s.math = mode; s.mathAsked = true; E.store.savePrefs(); E.applyPrefs(); E.$$('.fxask').forEach((x) => x.remove()); E.math.typeset(); }
  };
  const mathBtns = () => [['typeset', 'math_typeset'], ['line', 'math_line'], ['both', 'math_both']].map(([k, key]) => '<button data-math="' + k + '" aria-pressed="' + (E.state.math === k) + '">' + E.s(key) + '</button>').join('');
  E.mathChoice = mathBtns;
  // A formula block: both versions, the legend, and (once, at the first formula ever shown) the question of which to show.
  E.formula = (line, tex, legend) => {
    const el = E.el('<div class="fx"><div class="fxbox">' + (tex ? '<div class="fxm" data-tex="' + E.esc(tex) + '"></div>' : '') + '<div class="formula"><span class="fxl">' + E.s('math_line_label') + '</span>' + line + '</div></div>' +
      '<dl class="legend">' + legend.map(([a, d]) => '<dt>' + a + '</dt><dd>' + E.t(d) + '</dd>').join('') + '</dl></div>');
    if (!tex) el.classList.add('fx-line');
    if (tex && !E.state.mathAsked && !document.querySelector('.fxask')) el.appendChild(E.el('<div class="fxask"><span>' + E.s('math_q') + '</span><span class="seg" role="group" aria-label="' + E.esc(E.s('math_q')) + '">' + mathBtns() + '</span><span class="small">' + E.s('math_help') + '</span></div>'));
    setTimeout(E.math.typeset, 0);
    return el;
  };
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('.fxask [data-math]'); if (b) E.math.set(b.dataset.math); });

  /* ---------- quiz: one question at a time, wrong picks explained, first-try tracked ---------- */
  // qs: [{id, q, o:[…], a:index, w:why, n:[note per wrong option]}]
  // opt: {saved:{id:{first}}, onAnswer(q, first), onDone(), onProgress(k, n), shuffle, xp}
  E.quiz = (el, qs, opt) => {
    opt = opt || {}; const saved = opt.saved || {};
    const order = {}; qs.forEach((q) => { const p = q.o.map((_, i) => i); if (opt.shuffle) for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } order[q.id] = p; });
    let missed = false;
    const cur = () => qs.findIndex((q) => !saved[q.id]);
    function draw(justAnswered) {
      const k = cur(); let h = '';
      qs.forEach((q, i) => {
        if (!saved[q.id]) return;
        const fresh = justAnswered === q.id;
        h += '<div class="qa"><p class="q">' + E.t(q.q) + '</p><div class="opt ok">' + E.t(q.o[q.a]) + '</div><p class="why on"><b class="okc">' + E.s('right') + '</b> ' + E.t(q.w) +
          (fresh && saved[q.id].first && opt.xp ? ' <span class="xpt">' + E.s('first_try', opt.xp) + '</span>' : '') + '</p>' +
          (q.tag ? '<p class="small">' + q.tag + '</p>' : '') +
          (fresh && k >= 0 ? '<div class="cont"><button class="btn" data-next>' + E.s('b_next') + '</button></div>' : '') + '</div>';
      });
      if (k >= 0 && !justAnswered) {
        const q = qs[k];
        h += '<div class="qa live"><p class="q">' + E.t(q.q) + '</p><div class="opts">' + order[q.id].map((i) => '<button class="opt" data-o="' + i + '">' + E.t(q.o[i]) + '</button>').join('') + '</div><p class="why" role="status"></p></div>';
      }
      el.innerHTML = h;
      if (opt.onProgress) opt.onProgress(Math.min(qs.length, (k < 0 ? qs.length : k) + (justAnswered ? 0 : 1)), qs.length);
      const nx = $('[data-next]', el); if (nx) nx.focus();
    }
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-next]')) { missed = false; draw(); const f = $('.qa.live .opt', el); if (f) f.focus(); return; }
      const b = e.target.closest('.qa.live .opt'); if (!b || b.disabled) return;
      const q = qs[cur()], i = +b.dataset.o;
      if (i === q.a) {
        saved[q.id] = { first: !missed }; if (opt.onAnswer) opt.onAnswer(q, !missed);
        draw(q.id); if (cur() < 0 && opt.onDone) opt.onDone();
      } else {
        missed = true; b.classList.add('ko'); b.disabled = true;
        const why = $('.qa.live .why', el); why.className = 'why on';
        why.innerHTML = '<b class="koc">' + E.s('wrong') + '</b> ' + (q.n && q.n[i] ? E.t(q.n[i]) : E.s('try_again'));
      }
    });
    draw();
    return { redraw: () => draw() };
  };
})();
