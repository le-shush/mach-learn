// worlds/m0.js — Mach 0 · First win.
// Every lesson follows the nine-step template in docs/METHOD.md.
// Facts in the lore cards and every link were checked against the linked sources:
//   0.1 on 2026-12-12 · 0.2 and 0.3 on 2026-12-14.
// Code budget: 0.2 teaches names (=) and lists ([ ], len); 0.3 teaches the for loop and range.
// The arithmetic signs - and / get lens entries too, since the exercises use them.
(function () {
  'use strict';
  const E = window.E, $ = E.$;

  /* ====================================================================
     Lab 0.1 — chill or party? A two-input classifier trained by clicking.
     The model is logistic regression: two weights and a bias.
     ==================================================================== */
  const T = {
    chill: { en: 'chill', es: 'chill' }, party: { en: 'party', es: 'fiesta' }, test: { en: 'test', es: 'probar' },
    modes: { en: 'What a click on the chart does', es: 'Qué hace un clic en la gráfica' },
    aria: { en: 'Tracks plotted by tempo and energy. Squares are chill examples, triangles are party examples, the line is where the model switches from one label to the other.', es: 'Canciones ubicadas por tempo y energía. Los cuadros son ejemplos chill, los triángulos son ejemplos de fiesta y la línea es donde el modelo cambia de una etiqueta a la otra.' },
    lg_line: { en: 'where the model changes its mind', es: 'donde el modelo cambia de opinión' }, lg_new: { en: 'new track', es: 'canción nueva' },
    x: { en: 'tempo (BPM)', es: 'tempo (BPM)' }, y: { en: 'energy', es: 'energía' },
    side0: { en: 'model answers chill', es: 'el modelo responde chill' }, side1: { en: 'model answers party', es: 'el modelo responde fiesta' },
    train: { en: 'Train', es: 'Entrenar' }, again: { en: 'Train again', es: 'Entrenar otra vez' }, fill: { en: 'Add 12 examples for me', es: 'Agrega 12 ejemplos por mí' },
    rand: { en: 'Test a random track', es: 'Probar una canción al azar' }, reset: { en: 'Reset', es: 'Reiniciar' },
    t_n: { en: 'examples', es: 'ejemplos' }, t_acc: { en: 'gets right', es: 'acierta' },
    t_w: { en: 'the model’s three knobs: w₁ · w₂ · b', es: 'las tres perillas del modelo: w₁ · w₂ · b' }, t_guess: { en: 'its guess for the new track', es: 'su respuesta para la canción nueva' },
    sure: { en: '{0} · {1}% sure', es: '{0} · {1}% de seguridad' }, ex: { en: '{0} example', es: 'ejemplo {0}' },
    hint_add: { en: 'A click on the chart adds a {0} track.', es: 'Un clic en la gráfica agrega una canción {0}.' },
    hint_test: { en: 'A click on the chart asks the model about a new track at that spot.', es: 'Un clic en la gráfica le pregunta al modelo por una canción nueva en ese punto.' },
    hint_busy: { en: 'Training: the model is moving its line…', es: 'Entrenando: el modelo está moviendo su línea…' },
    empty: { en: 'click anywhere in here to place your first track', es: 'haz clic aquí, donde quieras, para poner tu primera canción' },
    c_bl: { en: 'slower · quieter', es: 'más lenta · más suave' }, c_tr: { en: 'faster · louder', es: 'más rápida · más fuerte' },
    goal: { en: 'goal', es: 'meta' },
    g1: { en: 'add 6 chill and 6 party tracks', es: 'agrega 6 canciones chill y 6 de fiesta' },
    g2: { en: 'train until it gets 90% of them right', es: 'entrena hasta que acierte el 90%' },
    g3: { en: 'test a track it has never seen', es: 'prueba una canción que nunca ha visto' },
    stuck: { en: 'Stuck at {0}%. Your examples overlap, so no straight line separates them. Add clearer examples and train again, or reset.', es: 'Atorado en {0}%. Tus ejemplos se traslapan y ninguna recta los separa. Agrega ejemplos más claros y entrena otra vez, o reinicia.' },
    more: { en: 'Goal reached. Now try to break it: put a party track deep in the chill corner and train again. Watch the line and the accuracy.', es: 'Meta lograda. Ahora intenta romperlo: pon una canción de fiesta en plena esquina chill y entrena otra vez. Mira la línea y el porcentaje.' }
  };
  const t = (k, a, b) => { let s = E.t(T[k]); if (a != null) s = s.split('{0}').join(a); if (b != null) s = s.split('{1}').join(b); return s; };

  function chillLab(root, api) {
    const X0 = 60, X1 = 180, Y0 = 0, Y1 = 10, rnd = (a, b) => a + Math.random() * (b - a);
    const M = api.mem.lab || (api.mem.lab = { pts: [], w: [rnd(-2, 2), rnd(-2, 2), rnd(-0.5, 0.5)], trained: false, mode: 0, test: null, tested: false, busy: false });
    // Inputs are rescaled to −0.5…0.5 so tempo (60–180) does not drown out energy (0–10).
    const u = (x) => (x - X0) / (X1 - X0) - 0.5, v = (y) => (y - Y0) / (Y1 - Y0) - 0.5, sig = (z) => 1 / (1 + Math.exp(-z));
    const score = (x, y) => M.w[0] * u(x) + M.w[1] * v(y) + M.w[2], prob = (x, y) => sig(score(x, y));
    const count = (c) => M.pts.filter((p) => p.c === c).length;
    const acc = () => (M.pts.length ? M.pts.filter((p) => (prob(p.x, p.y) >= 0.5) === (p.c === 1)).length / M.pts.length : null);
    const enough = () => count(0) >= 6 && count(1) >= 6, fit = () => M.trained && enough() && acc() >= 0.9;
    const b = E.chartBase(), S1 = b.s1, S2 = b.s2, mark = (c, ch) => '<span style="color:' + c + '">' + ch + '</span> ';
    const sw = (c) => '<i class="sw" style="background:' + c + '"></i> ';

    root.innerHTML = '<div class="lab"><div class="a1">' +
      '<div class="labbar"><div class="seg" role="group" aria-label="' + t('modes') + '"><button data-m="0">' + mark(S2, '■') + '+ ' + t('chill') + '</button><button data-m="1">' + mark(S1, '▲') + '+ ' + t('party') + '</button><button data-m="2">◆ ' + t('test') + '</button></div></div>' +
      '<p class="clickhint" role="status"></p><div class="chart tall" role="img" aria-label="' + t('aria') + '"></div>' +
      '<p class="lgd"><span>' + mark(S2, '■') + t('chill') + '</span><span>' + mark(S1, '▲') + t('party') + '</span><span>' + mark(b.text, '◆') + t('lg_new') + '</span><span>' + mark(E.css('--amber'), '━') + t('lg_line') + '</span><span>' + sw(S2) + t('side0') + '</span><span>' + sw(S1) + t('side1') + '</span></p></div>' +
      '<div class="side"><div class="btns wrapb"><button class="btn" data-train></button><button class="btn ghost" data-fill>' + t('fill') + '</button><button class="btn ghost" data-rand>' + t('rand') + '</button><button class="btn ghost" data-reset>' + t('reset') + '</button></div>' +
      '<div class="tiles"><div class="tile"><span>' + t('t_n') + '</span><b data-n></b></div><div class="tile"><span>' + t('t_acc') + '</span><b data-acc></b></div>' +
      '<div class="tile wide"><span>' + t('t_w') + '</span><b data-w></b></div><div class="tile wide"><span>' + t('t_guess') + '</span><b data-guess></b></div></div>' +
      '<div class="goal" role="status"></div></div></div>';
    const chart = E.chart($('.chart', root));

    // Cut the plot rectangle with the line score = 0: returns the part where fn ≥ 0 and the two cut points.
    function clip(fn) {
      const sq = [[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]], poly = [], cut = [];
      for (let i = 0; i < 4; i++) {
        const a = sq[i], c = sq[(i + 1) % 4], fa = fn(a), fc = fn(c);
        if (fa >= 0) poly.push(a);
        if ((fa >= 0) !== (fc >= 0)) { const k = fa / (fa - fc), p = [a[0] + k * (c[0] - a[0]), a[1] + k * (c[1] - a[1])]; poly.push(p); cut.push(p); }
      }
      return { poly, cut };
    }
    const guess = () => { if (!M.test) return null; const p = prob(M.test.x, M.test.y); return { c: p >= 0.5 ? 1 : 0, pct: Math.round(Math.max(p, 1 - p) * 100) }; };

    function draw() {
      const party = clip((p) => score(p[0], p[1])), chill = clip((p) => -score(p[0], p[1])), g = guess(), amber = E.css('--amber');
      const region = (r, col) => ({ type: 'custom', silent: true, z: 0, clip: true, data: [[X0, Y0]], renderItem: (pa, a) =>
        r.poly.length < 3 ? { type: 'group', children: [] } : { type: 'polygon', shape: { points: r.poly.map((p) => a.coord(p)) }, style: { fill: col, opacity: M.trained ? 0.14 : 0.05 } } });
      const dots = (c, sym, size, col) => ({ type: 'scatter', data: M.pts.filter((p) => p.c === c).map((p) => [p.x, p.y]), symbol: sym, symbolSize: size, itemStyle: { color: col, borderColor: b.bg, borderWidth: 2 }, z: 3, cursor: 'crosshair' });
      chart.setOption(Object.assign({}, b.opt, {
        animation: false, grid: { left: 40, right: 16, top: 30, bottom: 44 },
        graphic: [
          { type: 'text', silent: true, left: 50, bottom: 54, style: { text: t('c_bl'), fill: E.css('--mute'), font: '11px ' + b.mono } },
          { type: 'text', silent: true, right: 26, top: 38, style: { text: t('c_tr'), fill: E.css('--mute'), font: '11px ' + b.mono } }
        ].concat(M.pts.length ? [] : [{ type: 'text', silent: true, left: 'center', top: 'middle', style: { text: t('empty'), fill: b.dim, font: '13px ' + b.mono } }]),
        xAxis: Object.assign(b.ax(t('x')), { min: X0, max: X1, interval: 20, nameLocation: 'middle', nameGap: 26 }),
        yAxis: Object.assign(b.ax(t('y')), { min: Y0, max: Y1, interval: 2, nameGap: 10 }),
        tooltip: Object.assign({}, b.opt.tooltip, { trigger: 'item', formatter: (p) => p.seriesIndex === 5 ? E.tipBox([t('lg_new'), p.value[0] + ' BPM · ' + t('y') + ' ' + p.value[1], g ? t('sure', t(g.c ? 'party' : 'chill'), g.pct) : '']) : E.tipBox([t('ex', t(p.seriesIndex === 4 ? 'party' : 'chill')), p.value[0] + ' BPM · ' + t('y') + ' ' + p.value[1]]) }),
        series: [
          region(chill, S2), region(party, S1),
          { type: 'line', data: party.cut.length === 2 ? party.cut : [], showSymbol: false, silent: true, clip: true, z: 2, lineStyle: { color: M.trained ? amber : b.dim, width: 2, type: M.trained ? 'solid' : [4, 4] } },
          dots(0, 'rect', 11, S2), dots(1, 'triangle', 13, S1),
          { type: 'scatter', data: M.test ? [[M.test.x, M.test.y]] : [], symbol: 'diamond', symbolSize: 18, itemStyle: { color: b.text, borderColor: b.bg, borderWidth: 2 }, z: 5,
            label: { show: true, position: M.test && M.test.y > 8.6 ? 'bottom' : 'top', distance: 8, formatter: () => (g ? t(g.c ? 'party' : 'chill') + ' ' + g.pct + '%' : '?'), color: b.text, fontFamily: b.mono, fontSize: 12, fontWeight: 700, backgroundColor: b.bg, padding: [2, 5] } }
        ]
      }), true);
    }

    function panel() {
      const a = acc(), g = guess(), g1 = enough(), g2 = fit(), g3 = g2 && M.tested;
      $('[data-n]', root).innerHTML = mark(S2, '■') + count(0) + ' &nbsp;' + mark(S1, '▲') + count(1);
      $('[data-acc]', root).textContent = a == null ? '–' : Math.round(a * 100) + '%';
      $('[data-w]', root).textContent = M.w.map((x) => E.f(x, 1)).join(' · ');
      $('[data-guess]', root).textContent = g ? t('sure', t(g.c ? 'party' : 'chill'), g.pct) : '–';
      const tb = $('[data-train]', root); tb.textContent = t(M.trained ? 'again' : 'train'); tb.disabled = M.busy || count(0) < 2 || count(1) < 2;
      // Say what a click does right now, and point at the control to use next.
      $('.clickhint', root).innerHTML = M.busy ? t('hint_busy') : M.mode === 2 ? t('hint_test') : t('hint_add', M.mode === 1 ? mark(S1, '▲') + t('party') : mark(S2, '■') + t('chill'));
      tb.classList.toggle('nudge', !M.busy && !M.trained && g1);
      $('[data-m="2"]', root).classList.toggle('nudge', !M.busy && g2 && !M.tested && M.mode !== 2);
      $('[data-rand]', root).disabled = !M.trained || M.busy;
      E.$$('[data-m]', root).forEach((x) => { x.setAttribute('aria-pressed', +x.dataset.m === M.mode ? 'true' : 'false'); if (x.dataset.m === '2') x.disabled = !M.trained; });
      const box = (ok) => (ok ? '[x] ' : '[ ] '), el = $('.goal', root), stuck = M.trained && !M.busy && g1 && a < 0.9;
      el.className = 'goal' + (g3 || api.done ? ' ok' : stuck ? ' bad' : '');
      el.innerHTML = '&gt; ' + t('goal') + '<ul><li class="' + (g1 ? 'ok' : '') + '">' + box(g1) + t('g1') + '</li><li class="' + (g2 ? 'ok' : '') + '">' + box(g2) + t('g2') + '</li><li class="' + (g3 ? 'ok' : '') + '">' + box(g3) + t('g3') + '</li></ul>' +
        (stuck ? '<p>' + t('stuck', Math.round(a * 100)) + '</p>' : g3 || api.done ? '<p>' + t('more') + '</p>' : '');
      if (g3) api.goal();
    }
    const update = () => { draw(); panel(); };

    // One step of gradient descent on the log loss: nudge each knob against its share of the error.
    function gd() {
      let g1 = 0, g2 = 0, gb = 0; const n = M.pts.length, lr = 4;
      M.pts.forEach((p) => { const e = prob(p.x, p.y) - p.c; g1 += e * u(p.x); g2 += e * v(p.y); gb += e; });
      M.w[0] -= (lr * g1) / n; M.w[1] -= (lr * g2) / n; M.w[2] -= (lr * gb) / n;
    }
    function train() {
      if (M.busy || count(0) < 2 || count(1) < 2) return;
      M.busy = true; const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; let i = 0;
      const finish = () => { M.busy = false; M.trained = true; if (fit() && M.mode !== 2) M.mode = 2; update(); };
      const tick = () => {
        if (!root.isConnected) { M.busy = false; return; }
        const k = reduce ? 720 : 1 + Math.floor(i / 6); for (let j = 0; j < k; j++) gd();
        i++; update();
        if (!reduce && i < 90) requestAnimationFrame(tick); else finish();
      };
      panel(); requestAnimationFrame(tick);
    }
    function place(x, y) {
      if (M.busy) return;
      if (M.mode === 2) { if (!M.trained) return; M.test = { x, y }; if (fit()) M.tested = true; } else M.pts.push({ x, y, c: M.mode });
      update();
    }
    chart.getZr().on('click', (e) => {
      const px = [e.offsetX, e.offsetY]; if (!chart.containPixel({ gridIndex: 0 }, px)) return;
      const d = chart.convertFromPixel({ gridIndex: 0 }, px); place(Math.round(d[0]), Math.round(d[1] * 10) / 10);
    });
    root.addEventListener('click', (e) => {
      const m = e.target.closest('[data-m]'); if (m && !m.disabled) { M.mode = +m.dataset.m; panel(); return; }
      if (e.target.closest('[data-train]')) return train();
      if (e.target.closest('[data-fill]')) { if (M.busy) return; for (let i = 0; i < 6; i++) { M.pts.push({ x: Math.round(rnd(68, 106)), y: Math.round(rnd(1, 4.6) * 10) / 10, c: 0 }); M.pts.push({ x: Math.round(rnd(122, 168)), y: Math.round(rnd(5.6, 9.4) * 10) / 10, c: 1 }); } return update(); }
      if (e.target.closest('[data-rand]')) { M.mode = 2; return place(Math.round(rnd(X0 + 4, X1 - 4)), Math.round(rnd(0.4, 9.6) * 10) / 10); }
      if (e.target.closest('[data-reset]')) { if (M.busy) return; Object.assign(M, { pts: [], w: [rnd(-2, 2), rnd(-2, 2), rnd(-0.5, 0.5)], trained: false, mode: 0, test: null, tested: false }); update(); }
    });
    $('.chart', root).style.cursor = 'crosshair';
    update();
  }

  // Figure for the deep step: the logistic curve.
  function sigmoidFig(el) {
    const c = E.chart(el), b = E.chartBase(), d = [];
    for (let z = -6; z <= 6.001; z += 0.25) d.push([+z.toFixed(2), 1 / (1 + Math.exp(-z))]);
    const lab = (txt, pos) => ({ show: true, formatter: txt, position: pos, distance: 8, color: b.text, fontFamily: b.mono, fontSize: 12 });
    c.setOption(Object.assign({}, b.opt, {
      grid: { left: 44, right: 18, top: 16, bottom: 40 },
      xAxis: Object.assign(b.ax('z'), { min: -6, max: 6, interval: 2, nameLocation: 'middle', nameGap: 22 }),
      yAxis: Object.assign(b.ax(''), { min: 0, max: 1, interval: 0.25 }),
      tooltip: Object.assign({}, b.opt.tooltip, { trigger: 'axis', axisPointer: { type: 'line', lineStyle: { color: b.line2, type: 'solid' } }, formatter: (ps) => E.tipBox(['z = ' + E.f(ps[0].value[0]), 'σ(z) = ' + E.f(ps[0].value[1], 3)]) }),
      series: [{ type: 'line', data: d, showSymbol: false, lineStyle: { color: b.s1, width: 2 }, itemStyle: { color: b.s1 },
        markLine: { silent: true, symbol: 'none', lineStyle: { color: b.dim, type: [6, 4], width: 1.5 }, label: { formatter: '0.5', color: b.text, fontFamily: b.mono, fontSize: 11, position: 'insideStartTop' }, data: [{ yAxis: 0.5 }] },
        markPoint: { silent: true, symbol: 'rect', symbolSize: 9, itemStyle: { color: b.s1, borderColor: b.bg, borderWidth: 2 }, data: [{ coord: [0, 0.5], label: Object.assign(lab('z = 0', 'bottom'), { backgroundColor: b.bg, padding: [2, 5] }) }, { coord: [4.5, 1 / (1 + Math.exp(-4.5))], symbolSize: 1, label: lab('σ(z)', 'bottom') }] } }]
    }));
  }

  /* ====================================================================
     Lesson 0.1 — What a model is
     ==================================================================== */
  const CODE = 'def model(x, w, b):\n    return w * x + b\n\nprint(model(2, 3, 1))';
  E.lesson({
    id: 'm0-1', mins: 18,
    title: { en: 'What a model is', es: 'Qué es un modelo' },

    hook: {
      en: 'Nobody will tell this program what makes a track “chill” or “party”. You will show it twelve examples and it will work out a rule by itself. What exactly does it end up knowing?',
      es: 'Nadie le va a decir a este programa qué hace que una canción sea “chill” o “de fiesta”. Le vas a enseñar doce ejemplos y va a sacar una regla por su cuenta. ¿Qué es exactamente lo que termina sabiendo?'
    },

    predict: {
      q: { en: 'After seeing 12 labelled tracks, the model gets a track it has never seen. What will it do?', es: 'Después de ver 12 canciones etiquetadas, el modelo recibe una canción que nunca ha visto. ¿Qué va a hacer?' },
      o: [
        { en: 'Nothing useful. It only knows the 12 tracks it was shown.', es: 'Nada útil. Solo conoce las 12 canciones que le enseñaron.' },
        { en: 'Give its best guess, and say how sure it is.', es: 'Dar su mejor respuesta y decir qué tan seguro está.' },
        { en: 'Get it right every time, because it found the rule.', es: 'Acertar siempre, porque ya encontró la regla.' }
      ],
      a: 1,
      after: {
        en: 'The model gave a label and a confidence for a track it had never seen. Nobody typed a rule: it drew its own line from your examples. Close to that line its confidence falls toward 50%, so it can be wrong.',
        es: 'El modelo dio una etiqueta y un nivel de seguridad para una canción que nunca había visto. Nadie escribió una regla: trazó su propia línea a partir de tus ejemplos. Cerca de esa línea su seguridad baja hacia 50%, así que puede equivocarse.'
      }
    },

    play: {
      intro: {
        en: 'Each track is two numbers: tempo and energy. Click the chart to place chill tracks and party tracks where you think they belong, then press Train and watch the line move.',
        es: 'Cada canción son dos números: tempo y energía. Haz clic en la gráfica para poner canciones chill y de fiesta donde creas que van; luego presiona Entrenar y mira cómo se mueve la línea.'
      },
      how: [
        { en: 'Choose what a click adds with the buttons above the chart: ■ chill or ▲ party.', es: 'Elige qué agrega un clic con los botones de arriba de la gráfica: ■ chill o ▲ fiesta.' },
        { en: 'Click anywhere on the chart to place a track. Further right is a faster tempo; further up is more energy. “Add 12 examples for me” places them for you.', es: 'Haz clic en cualquier parte de la gráfica para poner una canción. Más a la derecha es un tempo más rápido; más arriba es más energía. “Agrega 12 ejemplos por mí” las pone por ti.' },
        { en: 'Press Train. The model moves its line until your two groups sit on opposite sides.', es: 'Presiona Entrenar. El modelo mueve su línea hasta que tus dos grupos quedan en lados opuestos.' },
        { en: 'Switch to ◆ test and click the chart: the model labels that new track and says how sure it is. Reset starts over.', es: 'Cambia a ◆ probar y haz clic en la gráfica: el modelo etiqueta esa canción nueva y dice qué tan seguro está. Reiniciar empieza de cero.' }
      ],
      mount: chillLab
    },

    name: {
      key: {
        en: 'A <b>model</b> is a function with adjustable numbers inside. Numbers that describe something go in; a guess comes out. <b>Training</b> adjusts the inner numbers until the guesses match the examples.',
        es: 'Un <b>modelo</b> (model) es una función con números ajustables por dentro. Entran números que describen algo; sale una respuesta tentativa. El <b>entrenamiento</b> (training) ajusta los números internos hasta que las respuestas coinciden con los ejemplos.'
      },
      easy: {
        en: 'Picture a machine with three dials. Tracks go in one side, a label comes out the other. At first the dials sit anywhere and the labels are nonsense. Training nudges the dials, a little at a time, until the labels match your examples. After that you can throw the examples away: the dials are the model.',
        es: 'Imagina una máquina con tres perillas. Por un lado entran canciones y por el otro sale una etiqueta. Al principio las perillas están en cualquier posición y las etiquetas no tienen sentido. El entrenamiento mueve las perillas, poquito a poco, hasta que las etiquetas coinciden con tus ejemplos. Después puedes tirar los ejemplos: las perillas son el modelo.'
      },
      formula: 'ŷ = f(x; θ)', tex: '\\hat{y} = f(x;\\,\\theta)',
      legend: [
        ['x', { en: 'the input: the numbers that describe one track (tempo, energy)', es: 'la entrada (input): los números que describen una canción (tempo, energía)' }],
        ['ŷ', { en: '“y hat”, the model’s guess: chill or party, with a confidence', es: '“y gorro”, la respuesta del modelo: chill o fiesta, con un nivel de seguridad' }],
        ['f', { en: 'the model: the rule that turns x into ŷ', es: 'el modelo: la regla que convierte x en ŷ' }],
        ['θ', { en: '“theta”, the parameters: the adjustable numbers inside f. Here there are three, the knobs you watched move', es: '“theta”, los parámetros (parameters): los números ajustables dentro de f. Aquí son tres, las perillas que viste moverse' }]
      ],
      warn: {
        en: 'Thinking the model stores your examples and looks them up. It keeps only its parameters. Delete the twelve tracks after training and it answers exactly the same.',
        es: 'Creer que el modelo guarda tus ejemplos y los consulta. Solo conserva sus parámetros. Borra las doce canciones después de entrenar y responde exactamente igual.'
      }
    },

    check: [
      { id: 'c1',
        q: { en: 'After training, what does this model keep?', es: 'Después de entrenar, ¿qué conserva este modelo?' },
        o: [
          { en: 'The 12 tracks, to compare new ones against', es: 'Las 12 canciones, para comparar las nuevas contra ellas' },
          { en: 'Three numbers: two weights and a bias', es: 'Tres números: dos pesos (weights) y un sesgo (bias)' },
          { en: 'A rule someone wrote, like “over 120 BPM is party”', es: 'Una regla que alguien escribió, como “más de 120 BPM es fiesta”' }
        ], a: 1,
        w: { en: 'Training boiled twelve examples down to three parameters. Those three numbers are the whole model.', es: 'El entrenamiento redujo doce ejemplos a tres parámetros. Esos tres números son todo el modelo.' },
        n: [{ en: 'It looks at them only while training. Afterwards the examples can be deleted.', es: 'Solo las mira mientras entrena. Después los ejemplos se pueden borrar.' }, null, { en: 'Nobody wrote a rule. The numbers were found from the examples.', es: 'Nadie escribió una regla. Los números salieron de los ejemplos.' }] },
      { id: 'c2',
        q: { en: 'The model gets all 12 examples right. A new track lands almost on the line. What do you expect?', es: 'El modelo acierta los 12 ejemplos. Una canción nueva cae casi sobre la línea. ¿Qué esperas?' },
        o: [
          { en: 'A confident answer, since it scored 100%', es: 'Una respuesta segura, porque sacó 100%' },
          { en: 'A guess close to 50%, which may be wrong', es: 'Una respuesta cercana a 50%, que puede estar mal' },
          { en: 'No answer, because the track was not among the examples', es: 'Ninguna respuesta, porque la canción no estaba entre los ejemplos' }
        ], a: 1,
        w: { en: 'On the line the two sides balance, so confidence falls toward 50%. A perfect score on the examples it saw promises nothing about new ones.', es: 'Sobre la línea los dos lados se equilibran, así que la seguridad baja hacia 50%. Acertar todos los ejemplos que vio no promete nada sobre los nuevos.' },
        n: [{ en: 'The 100% describes the examples it trained on. It says little about a new track.', es: 'El 100% describe los ejemplos con los que entrenó. Dice poco sobre una canción nueva.' }, null, { en: 'A model always answers. That is the point of it, and also the risk.', es: 'Un modelo siempre responde. Esa es su gracia, y también su riesgo.' }] },
      { id: 'c3',
        q: { en: 'Which of these is a model, in the machine learning sense?', es: '¿Cuál de estos es un modelo, en el sentido de machine learning?' },
        o: [
          { en: 'A spreadsheet listing your 12 tracks and their labels', es: 'Una hoja de cálculo con tus 12 canciones y sus etiquetas' },
          { en: 'A function from tempo and energy to a label, whose inner numbers were set from examples', es: 'Una función que va de tempo y energía a una etiqueta, cuyos números internos se fijaron a partir de ejemplos' },
          { en: 'A line of code you typed: if tempo is above 120, say party', es: 'Una línea de código que tú escribiste: si el tempo pasa de 120, di fiesta' }
        ], a: 1,
        w: { en: 'The last option is a function too, but a person chose its number. In machine learning the numbers come from data.', es: 'La última opción también es una función, pero su número lo eligió una persona. En machine learning los números salen de los datos.' },
        n: [{ en: 'That is data. A model is what you get after learning from it.', es: 'Eso son datos. Un modelo es lo que obtienes después de aprender de ellos.' }, null, { en: 'Close: it is a function. But you picked the 120 yourself, so nothing was learned.', es: 'Casi: sí es una función. Pero el 120 lo escogiste tú, así que no se aprendió nada.' }] }
    ],

    do: {
      intro: {
        en: 'The same idea in four lines of Python, with one input instead of two. New today: <code>def</code> builds a function and <code>return</code> hands back its result.',
        es: 'La misma idea en cuatro líneas de Python, con una entrada en vez de dos. Nuevo hoy: <code>def</code> construye una función y <code>return</code> entrega su resultado.'
      },
      lens: {
        model: { t: 'model', d: { en: 'The name we gave our function. Any name works; this one says what it is.', es: 'El nombre que le dimos a nuestra función. Cualquier nombre sirve; este dice lo que es.' } },
        x: { t: 'x', d: { en: 'The input: the number that describes the thing we ask about.', es: 'La entrada: el número que describe aquello por lo que preguntamos.' } },
        w: { t: 'w', d: { en: 'A weight: how strongly the input pushes the result. One of the model’s parameters.', es: 'Un peso (weight): con cuánta fuerza la entrada empuja el resultado. Uno de los parámetros del modelo.' } },
        b: { t: 'b', d: { en: 'The bias: a head start added whatever the input is. The other parameter.', es: 'El sesgo (bias): una ventaja que se suma sin importar la entrada. El otro parámetro.' } }
      },
      steps: [
        { kind: 'predict', title: { en: 'read it, then predict', es: 'léelo y predice' }, code: CODE, ops: ['*', '+'],
          q: { id: 'p1', q: { en: 'What does the last line print?', es: '¿Qué imprime la última línea?' },
            o: ['5', '6', '7', '231'], a: 2,
            w: { en: 'x = 2, w = 3, b = 1. The function returns 3 × 2 + 1 = 7, and print shows it.', es: 'x = 2, w = 3, b = 1. La función devuelve 3 × 2 + 1 = 7, y print lo muestra.' },
            n: [{ en: 'That is 2 + 3. The weight multiplies the input: w * x.', es: 'Eso es 2 + 3. El peso multiplica a la entrada: w * x.' }, { en: 'That is 3 × 2. The bias b still has to be added.', es: 'Eso es 3 × 2. Todavía falta sumar el sesgo b.' }, null, { en: 'print shows the value the function returns: a single number.', es: 'print muestra el valor que devuelve la función: un solo número.' }] },
          runNote: { en: 'Optional: run it and check.', es: 'Opcional: córrelo y comprueba.' } },
        { kind: 'edit', title: { en: 'change one value', es: 'cambia un valor' }, code: CODE,
          task: { en: 'Change one number in the last line so the program prints 10. There is more than one way.', es: 'Cambia un número de la última línea para que el programa imprima 10. Hay más de una forma.' },
          check: (out, code) => {
            const last = out.trim().split('\n').pop() || '';
            if (!/def\s+model\(\s*x\s*,\s*w\s*,\s*b\s*\)\s*:\s*\n\s+return\s+w\s*\*\s*x\s*\+\s*b/.test(code) || !/print\(\s*model\(/.test(code)) return { en: 'Leave the function as it is. Change only a number inside model(…) on the last line.', es: 'Deja la función como está. Cambia solo un número dentro de model(…) en la última línea.' };
            if (/^10(\.0+)?$/.test(last)) return true;
            return { en: 'It printed ' + (E.esc(last) || 'nothing') + '. w × x + b has to come out as 10.', es: 'Imprimió ' + (E.esc(last) || 'nada') + '. w × x + b tiene que dar 10.' };
          },
          done: { en: 'You just did by hand what training does: change a number until the output is the one you want. Training does it automatically, thousands of times.', es: 'Acabas de hacer a mano lo que hace el entrenamiento: cambiar un número hasta que la salida es la que quieres. El entrenamiento lo hace solo, miles de veces.' } }
      ]
    },

    deep: {
      mins: 5,
      body: [
        { h: { en: 'the maths', es: 'las matemáticas' } },
        { p: { en: 'The model in the lab does two things. First it computes a score, z: each input times its weight, plus the bias.', es: 'El modelo del laboratorio hace dos cosas. Primero calcula un puntaje, z: cada entrada por su peso, más el sesgo.' } },
        { formula: 'z = w₁·x₁ + w₂·x₂ + b', tex: 'z = w_1 x_1 + w_2 x_2 + b', legend: [
          ['x₁, x₂', { en: 'tempo and energy, rescaled so both run from −0.5 to 0.5', es: 'tempo y energía, reescalados para que ambos vayan de −0.5 a 0.5' }],
          ['w₁, w₂', { en: 'the weights: how much each input counts', es: 'los pesos: cuánto cuenta cada entrada' }],
          ['b', { en: 'the bias: slides the line away from the centre', es: 'el sesgo: desplaza la línea lejos del centro' }],
          ['z', { en: 'the score: positive on the party side, negative on the chill side', es: 'el puntaje: positivo del lado fiesta, negativo del lado chill' }]
        ] },
        { p: { en: 'Then it squashes z into a number between 0 and 1 with the logistic function, written σ (sigma). That number is read as the probability of “party”.', es: 'Luego aplasta z a un número entre 0 y 1 con la función logística, que se escribe σ (sigma). Ese número se lee como la probabilidad de “fiesta”.' } },
        { formula: 'ŷ = σ(z) = 1 / (1 + e<sup>−z</sup>)', tex: '\\hat{y} = \\sigma(z) = \\frac{1}{1 + e^{-z}}', legend: [
          ['σ', { en: 'sigma, the logistic function', es: 'sigma, la función logística' }],
          ['e', { en: 'Euler’s number, about 2.718', es: 'el número de Euler, cerca de 2.718' }],
          ['ŷ', { en: 'the probability of party; above 0.5 the model says party', es: 'la probabilidad de fiesta; arriba de 0.5 el modelo dice fiesta' }]
        ] },
        { fig: sigmoidFig, aria: { en: 'The logistic curve: sigma of z rises from 0 to 1 and equals 0.5 at z = 0', es: 'La curva logística: sigma de z sube de 0 a 1 y vale 0.5 en z = 0' },
          cap: { en: 'σ(z). Very negative scores go to 0, very positive scores go to 1, and z = 0 gives exactly 0.5.', es: 'σ(z). Los puntajes muy negativos van a 0, los muy positivos van a 1, y z = 0 da exactamente 0.5.' } },
        { p: { en: 'The dividing line in the lab is the set of points where z = 0, where the model is exactly 50/50. Because z is a weighted sum, that set is always a straight line. This model has a name: <b>logistic regression</b>.', es: 'La línea divisoria del laboratorio es el conjunto de puntos donde z = 0, donde el modelo está exactamente 50/50. Como z es una suma ponderada, ese conjunto siempre es una recta. Este modelo tiene nombre: <b>regresión logística</b> (logistic regression).' } },
        { h: { en: 'in a real library', es: 'en una librería real' } },
        { p: { en: 'You will rarely write this by hand. In scikit-learn, the standard Python library for classic machine learning, the whole lab is three lines:', es: 'Casi nunca vas a escribir esto a mano. En scikit-learn, la librería estándar de Python para machine learning clásico, todo el laboratorio son tres líneas:' } },
        { code: 'from sklearn.linear_model import LogisticRegression\n\nclf = LogisticRegression()\nclf.fit(X, y)                    # training: finds w1, w2 and b\nclf.predict_proba([[128, 7]])    # a new track: [P(chill), P(party)]',
          lens: {
            'import': { t: 'from … import …', d: { en: 'Brings in code someone else wrote. Here: the LogisticRegression model from the sklearn library.', es: 'Trae código que escribió alguien más. Aquí: el modelo LogisticRegression de la librería sklearn.' } },
            clf: { t: 'clf', d: { en: 'Our model. “clf” is the usual short name for a classifier.', es: 'Nuestro modelo. “clf” es la abreviatura usual de clasificador (classifier).' } },
            fit: { t: '.fit(X, y)', d: { en: 'Trains the model: adjusts its parameters to the examples.', es: 'Entrena el modelo: ajusta sus parámetros a los ejemplos.' } },
            predict_proba: { t: '.predict_proba(…)', d: { en: 'Asks the trained model for the probability of each label.', es: 'Le pide al modelo entrenado la probabilidad de cada etiqueta.' } },
            X: { t: 'X', d: { en: 'The examples: one row per track, one column per input (tempo, energy).', es: 'Los ejemplos: una fila por canción, una columna por entrada (tempo, energía).' } },
            y: { t: 'y', d: { en: 'The labels: 0 for chill, 1 for party, one per row of X.', es: 'Las etiquetas: 0 para chill, 1 para fiesta, una por cada fila de X.' } }
          } },
        { h: { en: 'where it breaks', es: 'dónde se rompe' } },
        { p: { en: 'One straight line is all this model can draw. Put the chill tracks in a ring around the party tracks and no setting of three knobs separates them: accuracy stays stuck however long you train. The fix is more knobs arranged in layers, which is a neural network (Mach 2). The inputs matter as well: two tracks with the same tempo and energy look identical to this model, however different they sound.', es: 'Una sola recta es todo lo que este modelo puede trazar. Pon las canciones chill en un anillo alrededor de las de fiesta y ninguna posición de tres perillas las separa: el porcentaje se queda atorado por más que entrenes. La solución son más perillas organizadas en capas, que es una red neuronal (Mach 2). Las entradas también importan: dos canciones con el mismo tempo y energía son idénticas para este modelo, por distinto que suenen.' } },
        { h: { en: 'read the source', es: 'lee la fuente' } },
        { src: [
          { t: 'Google · Machine Learning Crash Course · Logistic regression', u: 'https://developers.google.com/machine-learning/crash-course/logistic-regression', n: { en: 'free, about 35 minutes', es: 'gratis, unos 35 minutos' } },
          { t: 'scikit-learn · LogisticRegression', u: 'https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html', n: { en: 'the reference page for the code above', es: 'la página de referencia del código de arriba' } },
          { t: 'Géron · Hands-On Machine Learning with Scikit-Learn and PyTorch · ch. 4 “Training Models”', u: 'https://www.oreilly.com/library/view/hands-on-machine-learning/9798341607972/ch04.html', n: { en: 'book; the full treatment', es: 'libro; el tratamiento completo' } }
        ] }
      ],
      check: [
        { id: 'd1',
          q: { en: 'For one track the model outputs σ(z) = 0.5. Where is that track on the chart?', es: 'Para una canción el modelo da σ(z) = 0.5. ¿Dónde está esa canción en la gráfica?' },
          o: [{ en: 'Exactly on the dividing line', es: 'Justo sobre la línea divisoria' }, { en: 'Deep in the party side', es: 'Muy adentro del lado fiesta' }, { en: 'Deep in the chill side', es: 'Muy adentro del lado chill' }], a: 0,
          w: { en: 'σ(z) = 0.5 only when z = 0, and z = 0 is the definition of the line.', es: 'σ(z) = 0.5 solo cuando z = 0, y z = 0 es la definición de la línea.' },
          n: [null, { en: 'Deep in the party side z is large and positive, so σ(z) is close to 1.', es: 'Muy adentro del lado fiesta z es grande y positivo, así que σ(z) queda cerca de 1.' }, { en: 'Deep in the chill side z is large and negative, so σ(z) is close to 0.', es: 'Muy adentro del lado chill z es grande y negativo, así que σ(z) queda cerca de 0.' }] },
        { id: 'd2',
          q: { en: 'Chill tracks form a ring around a cluster of party tracks. You train this model for much longer. What happens?', es: 'Las canciones chill forman un anillo alrededor de un grupo de canciones de fiesta. Entrenas este modelo mucho más tiempo. ¿Qué pasa?' },
          o: [{ en: 'It slowly bends the line into a circle', es: 'Poco a poco dobla la línea hasta hacerla un círculo' }, { en: 'Accuracy stays stuck: a straight line cannot fence in a cluster', es: 'El porcentaje se queda atorado: una recta no puede cercar un grupo' }, { en: 'It reaches 100%; it only needed more steps', es: 'Llega a 100%; solo le faltaban pasos' }], a: 1,
          w: { en: 'z is a weighted sum, so the boundary is straight for every possible setting of the knobs. More training changes where the line sits, never its shape.', es: 'z es una suma ponderada, así que la frontera es recta para cualquier posición de las perillas. Entrenar más cambia dónde queda la línea, nunca su forma.' },
          n: [{ en: 'The line can move and tilt. It cannot bend: its shape is fixed by the formula for z.', es: 'La línea puede moverse e inclinarse. No puede doblarse: su forma la fija la fórmula de z.' }, null, { en: 'More steps find the best straight line, and here the best straight line is still not good enough.', es: 'Más pasos encuentran la mejor recta, y aquí la mejor recta sigue sin alcanzar.' }] }
      ]
    },

    lore: [
      { id: 'samuel', yr: '1959', u: 'https://en.wikipedia.org/wiki/Arthur_Samuel_(computer_scientist)',
        t: { en: 'Arthur Samuel, working at IBM, coined the term “machine learning”. His example was a program that learned to play checkers by itself, instead of being told the winning moves.', es: 'Arthur Samuel, que trabajaba en IBM, acuñó el término “machine learning”. Su ejemplo era un programa que aprendía a jugar damas por sí mismo, en vez de que le dijeran las jugadas ganadoras.' } },
      { id: 'verhulst', yr: '1838', u: 'https://en.wikipedia.org/wiki/Logistic_function',
        t: { en: 'The model turns its score into a confidence with an S-shaped curve far older than computers. Pierre François Verhulst introduced it between 1838 and 1847 to describe how a population grows, and named it “logistic” in 1844.', es: 'El modelo convierte su puntaje en un nivel de seguridad con una curva en forma de S mucho más vieja que las computadoras. Pierre François Verhulst la introdujo entre 1838 y 1847 para describir cómo crece una población, y la llamó “logística” en 1844.' } }
    ],

    wrap: {
      q: { en: 'In one line, in your own words: what is a model?', es: 'En una línea, con tus palabras: ¿qué es un modelo?' },
      line: { en: 'A model is a function with adjustable numbers; training sets those numbers from examples, so it can answer for cases it has never seen.', es: 'Un modelo es una función con números ajustables; el entrenamiento fija esos números a partir de ejemplos, para que pueda responder ante casos que nunca ha visto.' }
    }
  });
  /* ====================================================================
     Labs 0.2 and 0.3 share one picture: a Python list drawn as a crate of tracks.
     ==================================================================== */
  const TEMPOS = [92, 104, 128, 140, 136], ENERGY = [3, 5, 8, 9, 5];
  const mk = (D) => (k, a, b, c) => { let s = E.t(D[k]); [a, b, c].forEach((v, i) => { if (v != null) s = s.split('{' + i + '}').join(v); }); return s; };
  // o.idx(k) = what to print under cell k · o.on = cell that is loaded · o.pt = cell being pointed at · o.ptName = name tag under it · o.extra = an empty slot past the end
  function crateHtml(name, vals, o) {
    o = o || {}; const n = vals.length + (o.extra ? 1 : 0);
    const cell = (v, k) => '<div class="cell' + (o.on === k ? ' on' : '') + (o.pt === k ? ' pt' : '') + (k >= vals.length ? ' void' : '') + '"><b>' + v + '</b><span class="idx">' + (o.idx ? o.idx(k) : k) + '</span></div>';
    let ptr = ''; for (let k = 0; k < n; k++) ptr += '<span>' + (o.pt === k ? '▲ ' + (o.ptName || '') : '') + '</span>';
    return '<div class="crate" role="img" aria-label="' + E.esc(name + ' = [' + vals.join(', ') + ']') + '"><span class="tag">' + name + '</span><div class="cwrap">' +
      (vals.length || o.extra ? '<div class="cells">' + vals.map(cell).join('') + (o.extra ? cell('·', vals.length) : '') + '</div>' : '<div class="cells none">[ ] · ' + E.esc(o.none || '') + '</div>') +
      '<div class="ptrs" aria-hidden="true">' + ptr + '</div></div></div>';
  }

  /* ====================================================================
     Lab 0.2 — the crate and the deck. Every button writes one line of Python:
     read a track by its position, then move the name bpm to a new value.
     ==================================================================== */
  const T2 = {
    pos: { en: 'position', es: 'posición' }, dec: { en: 'one position less', es: 'una posición menos' }, inc: { en: 'one position more', es: 'una posición más' },
    load: { en: 'Load', es: 'Cargar' }, reset: { en: 'Reset', es: 'Reiniciar' },
    deck: { en: 'the deck', es: 'la tornamesa' }, deck0: { en: 'empty · press Load to put a track on it', es: 'vacía · presiona Cargar para ponerle una canción' }, bpmu: { en: 'beats per minute', es: 'beats por minuto' },
    log: { en: 'your program so far', es: 'tu programa hasta ahora' }, mem: { en: 'names and the values they sit on', es: 'nombres y los valores donde están pegados' }, none: { en: 'no value yet', es: 'sin valor todavía' },
    hint: { en: 'Load will run <code>bpm = tempos[{0}]</code>: read position {0} of the crate and stick the name bpm on that tempo.', es: 'Cargar va a correr <code>bpm = tempos[{0}]</code>: leer la posición {0} de la caja y pegarle el nombre bpm a ese tempo.' },
    said0: { en: 'Nothing has run yet. Which position do you think holds the first track?', es: 'Todavía no corre nada. ¿En qué posición crees que está la primera canción?' },
    s_first: { en: '<code>tempos[0]</code> gave {1}: the first track. Python counts positions from 0.', es: '<code>tempos[0]</code> dio {1}: la primera canción. Python cuenta las posiciones desde 0.' },
    s_second: { en: '<code>tempos[1]</code> gave {1}: the second track, not the first. Python did exactly what the line says. Which position holds the first one?', es: '<code>tempos[1]</code> dio {1}: la segunda canción, no la primera. Python hizo exactamente lo que dice la línea. ¿En qué posición está la primera?' },
    s_last: { en: '<code>tempos[{0}]</code> gave {1}: the last track. Five tracks, positions 0 to 4.', es: '<code>tempos[{0}]</code> dio {1}: la última canción. Cinco canciones, posiciones de 0 a 4.' },
    s_any: { en: '<code>tempos[{0}]</code> gave {1}. The name bpm now sits on {1}.', es: '<code>tempos[{0}]</code> dio {1}. El nombre bpm ahora está pegado a {1}.' },
    s_neg: { en: '<code>tempos[{0}]</code> gave {1}. A negative position counts back from the end: −1 is the last track.', es: '<code>tempos[{0}]</code> dio {1}. Una posición negativa cuenta desde el final: −1 es la última canción.' },
    s_range: { en: '<span class="pyerr">IndexError: list index out of range</span>There is no position {0}. Five tracks use positions 0 to {1}. A real program stops at this line.', es: '<span class="pyerr">IndexError: list index out of range</span>No existe la posición {0}. Cinco canciones usan las posiciones de 0 a {1}. Un programa real se detiene en esta línea.' },
    s_noname: { en: '<span class="pyerr">NameError: name \'bpm\' is not defined</span>Nothing carries the name bpm yet, so Python cannot work out bpm + 4. Load a track first.', es: '<span class="pyerr">NameError: name \'bpm\' is not defined</span>Nada lleva el nombre bpm todavía, así que Python no puede calcular bpm + 4. Primero carga una canción.' },
    s_bump: { en: 'Python worked out the right side first: {0} = {1}. Then it moved the name bpm onto {1}.', es: 'Python calculó primero el lado derecho: {0} = {1}. Después movió el nombre bpm a {1}.' },
    s_match: { en: '{0} = {1}. bpm now matches the second track. Look at the crate: it did not change. Only the label bpm moved.', es: '{0} = {1}. bpm ya coincide con la segunda canción. Mira la caja: no cambió. Solo se movió la etiqueta bpm.' },
    goal: { en: 'goal', es: 'meta' },
    g1: { en: 'put the first track of the crate on the deck', es: 'pon en la tornamesa la primera canción de la caja' },
    g2: { en: 'change bpm, 4 at a time, until it matches the second track ({0})', es: 'cambia bpm, de 4 en 4, hasta que coincida con la segunda canción ({0})' },
    g3: { en: 'put the last track on the deck', es: 'pon en la tornamesa la última canción' },
    more: { en: 'Goal reached. Now try to break it: set the position to 5 and press Load. Then try −1. Read what Python answers each time.', es: 'Meta lograda. Ahora intenta romperlo: pon la posición en 5 y presiona Cargar. Luego prueba con −1. Lee lo que responde Python cada vez.' }
  };
  const t2 = mk(T2);
  const LENS2 = {
    tempos: { t: 'tempos', d: { en: 'The name of the whole crate: one list holding five tempos.', es: 'El nombre de toda la caja: una lista con cinco tempos.' } },
    bpm: { t: 'bpm', d: { en: 'The name on the deck. It sits on whichever value was assigned to it last.', es: 'El nombre de la tornamesa. Está pegado al último valor que se le asignó.' } }
  };

  function crateLab(root, api) {
    const L = TEMPOS, n = L.length, fresh = () => ({ pos: 1, bpm: null, on: null, log: [], seen: {}, loads: 0, g1: false, g2: false, g3: false, said: null });
    const M = api.mem.lab || (api.mem.lab = fresh());
    root.innerHTML = '<div class="lab"><div class="a1"><p class="clickhint" role="status"></p><div data-crate></div>' +
      '<div class="deck"><span class="tag">bpm</span><b data-bpm></b><span class="small">' + t2('deck') + '</span></div>' +
      '<div class="labbar"><span class="stepper" role="group" aria-label="' + t2('pos') + '"><span>' + t2('pos') + '</span><button data-dec aria-label="' + t2('dec') + '">−</button><code data-pos></code><button data-inc aria-label="' + t2('inc') + '">+</button></span>' +
      '<button class="btn" data-load></button></div>' +
      '<div class="labbar"><button class="btn ghost" data-bump="4">bpm = bpm + 4</button><button class="btn ghost" data-bump="-4">bpm = bpm - 4</button><button class="btn ghost" data-reset>' + t2('reset') + '</button></div>' +
      '<p class="said" role="status"></p></div>' +
      '<div class="side"><div><p class="dh">' + t2('log') + '</p><div data-log></div></div>' +
      '<div><p class="dh">' + t2('mem') + '</p><dl class="memt"><dt><span class="tag">tempos</span></dt><dd>[' + L.join(', ') + ']</dd><dt><span class="tag">bpm</span></dt><dd data-mem></dd></dl></div>' +
      '<div class="goal" role="status"></div></div></div>';
    const q = (s) => $(s, root), pad = (line) => line + ' '.repeat(Math.max(2, 20 - line.length)) + '# ';

    function update() {
      const all = M.g1 && M.g2 && M.g3, shown = M.loads > 0, inside = M.pos >= 0 && M.pos < n;
      q('[data-crate]').innerHTML = crateHtml('tempos', L, { on: M.on, pt: shown && (inside || M.pos === n) ? M.pos : null, extra: shown && M.pos === n,
        idx: (k) => (k >= n ? k : M.g1 || M.seen[k] ? k : '?') });
      q('[data-bpm]').className = M.bpm == null ? 'none' : ''; q('[data-bpm]').textContent = M.bpm == null ? t2('deck0') : M.bpm;
      q('[data-pos]').textContent = String(M.pos).replace('-', '−');
      q('[data-load]').innerHTML = t2('load') + ' · bpm = tempos[' + M.pos + ']';
      q('.clickhint').innerHTML = t2('hint', M.pos);
      const sd = q('.said'); sd.className = 'said' + (M.said && M.said.bad ? ' bad' : ''); sd.innerHTML = M.said ? t2(M.said.k, M.said.a, M.said.b) : t2('said0');
      const lg = q('[data-log]'); lg.innerHTML = ''; const pre = E.code(['tempos = [' + L.join(', ') + ']'].concat(M.log).join('\n'), { lens: LENS2, ops: ['=', '+', '-', '['] }); lg.appendChild(pre); pre.scrollTop = pre.scrollHeight;
      const mm = q('[data-mem]'); mm.className = M.bpm == null ? 'none' : ''; mm.textContent = M.bpm == null ? t2('none') : M.bpm;
      // Point at the control to use next.
      const up = q('[data-bump="4"]'), dn = q('[data-bump="-4"]'), guide = !api.done, tune = guide && M.g1 && !M.g2 && M.bpm != null;
      q('[data-load]').classList.toggle('nudge', guide && (!M.loads || (!M.g1 && M.pos === 0) || (M.g1 && M.g2 && !M.g3 && M.pos === n - 1)));
      q('.stepper').classList.toggle('nudge', guide && ((M.loads > 0 && !M.g1 && M.pos !== 0) || (M.g1 && M.g2 && !M.g3 && M.pos !== n - 1)));
      up.classList.toggle('nudge', tune && M.bpm < L[1]); dn.classList.toggle('nudge', tune && M.bpm > L[1]);
      const box = (ok) => (ok ? '[x] ' : '[ ] '), el = q('.goal'), li = (ok, s) => '<li class="' + (ok ? 'ok' : '') + '">' + box(ok) + s + '</li>';
      el.className = 'goal' + (all || api.done ? ' ok' : '');
      el.innerHTML = '&gt; ' + t2('goal') + '<ul>' + li(M.g1, t2('g1')) + li(M.g2, t2('g2', L[1])) + li(M.g3, t2('g3')) + '</ul>' + (all || api.done ? '<p>' + t2('more') + '</p>' : '');
      if (all) api.goal();
    }
    function load() {
      const p = M.pos, line = 'bpm = tempos[' + p + ']';
      if (p >= n || p < -n) { M.log.push(pad(line) + 'IndexError'); M.said = { k: 's_range', a: p, b: n - 1, bad: true }; return update(); }
      const k = p < 0 ? n + p : p, was1 = !M.g1 && p === 1;
      M.bpm = L[k]; M.on = k; M.loads++; if (p >= 0) M.seen[k] = true; M.log.push(pad(line) + L[k]);
      if (k === 0) M.g1 = true; if (k === n - 1) M.g3 = true;
      M.said = { k: p < 0 ? 's_neg' : k === 0 ? 's_first' : k === n - 1 ? 's_last' : was1 ? 's_second' : 's_any', a: p, b: L[k] };
      update();
    }
    function bump(d) {
      const line = 'bpm = bpm ' + (d > 0 ? '+ ' : '- ') + Math.abs(d);
      if (M.bpm == null) { M.log.push(pad(line) + 'NameError'); M.said = { k: 's_noname', bad: true }; return update(); }
      const old = M.bpm; M.bpm = old + d; M.on = null; M.log.push(pad(line) + M.bpm);
      const hit = M.bpm === L[1]; if (hit) M.g2 = true;
      M.said = { k: hit ? 's_match' : 's_bump', a: old + (d > 0 ? ' + ' : ' − ') + Math.abs(d), b: M.bpm };
      update();
    }
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-dec')) { M.pos = Math.max(-1, M.pos - 1); return update(); }
      if (b.hasAttribute('data-inc')) { M.pos = Math.min(n, M.pos + 1); return update(); }
      if (b.hasAttribute('data-load')) return load();
      if (b.dataset.bump) return bump(+b.dataset.bump);
      if (b.hasAttribute('data-reset')) { Object.assign(M, fresh()); update(); }
    });
    update();
  }

  // Figure for the deep step of 0.2: one list, numbered from the start and from the end.
  function rulerFig(el) {
    el.classList.add('fig'); const L = TEMPOS, n = L.length, row = (cls, lab, f) => '<span class="lab0">' + lab + '</span>' + L.map((v, k) => '<span class="' + cls + '">' + f(v, k) + '</span>').join('');
    el.innerHTML = '<div class="ruler">' + row('p', E.t({ en: 'from the start', es: 'desde el inicio' }), (v, k) => k) + row('v', 'tempos', (v) => v) + row('m', E.t({ en: 'from the end', es: 'desde el final' }), (v, k) => '−' + (n - k)) + '</div>';
  }

  /* ====================================================================
     Lab 0.3 — step through a loop. The learner picks the line inside the loop, runs the
     program one line at a time, and later hands the same loop, packed into a function,
     a different list.
     ==================================================================== */
  const T3 = {
    tabs: { en: 'Which program', es: 'Qué programa' }, tab0: { en: '1 · the loop', es: '1 · el ciclo' }, tab1: { en: '2 · as a function', es: '2 · como función' },
    body: { en: 'The line inside the loop', es: 'La línea de adentro del ciclo' }, arg: { en: 'The list handed to the function', es: 'La lista que se le pasa a la función' },
    pick: { en: 'line inside the loop:', es: 'línea de adentro del ciclo:' }, hand: { en: 'list to hand over:', es: 'lista que le pasas:' },
    step: { en: 'Step', es: 'Paso' }, run: { en: 'Run', es: 'Correr' }, rew: { en: 'Rewind', es: 'Regresar' },
    empty: { en: 'an empty list: no tracks', es: 'una lista vacía: sin canciones' },
    t_cur: { en: 'holds right now', es: 'guarda ahora' }, t_out: { en: 'what print showed', es: 'lo que mostró print' },
    th_p: { en: 'pass', es: 'vuelta' }, th_t: { en: 'total after', es: 'total después' }, tr0: { en: 'no pass has run yet', es: 'todavía no corre ninguna vuelta' },
    trace: { en: 'every pass of the loop', es: 'cada vuelta del ciclo' },
    h_pick: { en: 'Pick the line that goes inside the loop. The program cannot run with a blank.', es: 'Elige la línea que va adentro del ciclo. El programa no puede correr con un hueco.' },
    h_ready: { en: 'Ready. Run plays the whole program. Step runs one line and stops.', es: 'Listo. Correr reproduce todo el programa. Paso corre una línea y se detiene.' },
    n_start: { en: 'Line 1 ran: the name total now sits on 0.', es: 'Corrió la línea 1: el nombre total ahora está pegado a 0.' },
    n_take: { en: 'Pass {0}: the name {2} moves to the next track, {1}.', es: 'Vuelta {0}: el nombre {2} se mueve a la siguiente canción, {1}.' },
    n_b0: { en: 'total = t: total drops what it had ({0}) and takes {1}.', es: 'total = t: total suelta lo que tenía ({0}) y toma {1}.' },
    n_b1: { en: 'Right side first: {0} + {1} = {2}. Then total moves to {2}.', es: 'Primero el lado derecho: {0} + {1} = {2}. Después total se mueve a {2}.' },
    n_b2: { en: 'Right side first: {0} + 1 = {2}. The track itself is ignored.', es: 'Primero el lado derecho: {0} + 1 = {2}. La canción misma se ignora.' },
    n_print: { en: 'The loop is over after {0} passes. print is not indented, so it runs once: {1}.', es: 'El ciclo terminó después de {0} vueltas. print no tiene sangría, así que corre una vez: {1}.' },
    n_call: { en: 'The last line calls add_up and hands it {0}. Inside the function that list is called xs.', es: 'La última línea llama a add_up y le pasa {0}. Adentro de la función esa lista se llama xs.' },
    n_fn0: { en: 'Inside add_up: total starts at 0.', es: 'Adentro de add_up: total empieza en 0.' },
    n_ret: { en: 'return hands {0} back to the line that called the function.', es: 'return le entrega {0} a la línea que llamó a la función.' },
    n_ret0: { en: 'xs is empty, so the line inside the loop never ran. return hands back 0.', es: 'xs está vacía, así que la línea de adentro del ciclo nunca corrió. return entrega 0.' },
    n_fnp: { en: 'add_up({0}) became {1}, and print shows it. Same function, any list.', es: 'add_up({0}) se convirtió en {1}, y print lo muestra. La misma función, cualquier lista.' },
    goal: { en: 'goal', es: 'meta' },
    g1: { en: 'make the loop end with the sum of the five tempos: {0}', es: 'haz que el ciclo termine con la suma de los cinco tempos: {0}' },
    g2: { en: 'swap one line so the same loop counts the tracks: {0}', es: 'cambia una línea para que el mismo ciclo cuente las canciones: {0}' },
    g3: { en: 'in tab 2, use the function to add up energy: {0}', es: 'en la pestaña 2, usa la función para sumar energy: {0}' },
    more: { en: 'Goal reached. Now try to break it: in tab 2, hand the function the empty list [] and step through it. How many times does the line inside the loop run?', es: 'Meta lograda. Ahora intenta romperlo: en la pestaña 2, pásale a la función la lista vacía [] y avanza paso a paso. ¿Cuántas veces corre la línea de adentro del ciclo?' }
  };
  const t3 = mk(T3);
  const BODY = ['total = t', 'total = total + t', 'total = total + 1'], ARGS = { tempos: TEMPOS, energy: ENERGY, '[]': [] };
  const sum = (a) => a.reduce((x, y) => x + y, 0);

  function loopLab(root, api) {
    const M = api.mem.lab || (api.mem.lab = { mode: 0, body: -1, arg: 'tempos', k: -1, busy: false, g1: false, g2: false, g3: false });
    M.busy = false;
    const open2 = () => (M.g1 && M.g2) || api.done;
    const seg = (label, attr, items, cls) => '<div class="seg ' + (cls || '') + '" role="group" aria-label="' + label + '">' + items.map((x, i) => '<button data-' + attr + '="' + (x.v != null ? x.v : i) + '">' + x.t + '</button>').join('') + '</div>';
    root.innerHTML = '<div class="lab"><div class="a1">' +
      '<div class="labbar">' + seg(t3('tabs'), 'mode', [{ t: t3('tab0') }, { t: t3('tab1') }]) + '</div>' +
      '<p class="clickhint" role="status"></p><div data-crate></div><div data-prog></div>' +
      '<div class="labbar" data-pickb><span class="small">' + t3('pick') + '</span>' + seg(t3('body'), 'body', BODY.map((x) => ({ t: x })), 'codes') + '</div>' +
      '<div class="labbar" data-picka><span class="small">' + t3('hand') + '</span>' + seg(t3('arg'), 'arg', Object.keys(ARGS).map((x) => ({ t: x, v: x })), 'codes') + '</div>' +
      '<div class="btns wrapb"><button class="btn" data-run>' + t3('run') + '</button><button class="btn ghost" data-step>' + t3('step') + '</button><button class="btn ghost" data-rew>' + t3('rew') + '</button></div></div>' +
      '<div class="side"><div class="tiles"><div class="tile"><span><code data-curn></code> ' + t3('t_cur') + '</span><b data-cur></b></div><div class="tile"><span><code>total</code></span><b data-total></b></div>' +
      '<div class="tile wide"><span>' + t3('t_out') + '</span><b data-out></b></div></div>' +
      '<div><p class="dh">' + t3('trace') + '</p><table class="trace"><thead><tr><th>' + t3('th_p') + '</th><th data-thn></th><th>' + t3('th_t') + '</th></tr></thead><tbody></tbody></table></div>' +
      '<div class="goal" role="status"></div></div></div>';
    const q = (s) => $(s, root), list = () => (M.mode ? ARGS[M.arg] : TEMPOS), vn = () => (M.mode ? 'x' : 't');
    const lines = () => (M.mode
      ? ['def add_up(xs):', '    total = 0', '    for x in xs:', '        total = total + x', '    return total', '', 'print(add_up(' + M.arg + '))']
      : ['total = 0', 'for t in tempos:', '    ' + (M.body < 0 ? '____' : BODY[M.body]), 'print(total)']);

    // The whole run, worked out ahead: one entry per line that executes.
    function steps() {
      const S = [], L = list(), rows = [], add = (ln, o) => S.push(Object.assign({ ln, rows: rows.slice(), cur: null, total: null }, o)); let total = 0;
      const loop = (lnFor, lnBody) => L.forEach((v, k) => {
        add(lnFor, { cur: k, total, note: ['n_take', k + 1, v, vn()] });
        const old = total; total = M.mode || M.body === 1 ? total + v : M.body === 0 ? v : total + 1; rows.push([k + 1, v, total]);
        add(lnBody, { cur: k, total, note: [M.mode || M.body === 1 ? 'n_b1' : M.body === 0 ? 'n_b0' : 'n_b2', old, v, total] });
      });
      if (M.mode) {
        add(6, { note: ['n_call', M.arg] }); add(1, { total: 0, note: ['n_fn0'] }); loop(2, 3);
        add(4, { total, note: [L.length ? 'n_ret' : 'n_ret0', total] }); add(6, { total, out: total, end: true, note: ['n_fnp', M.arg, total] });
      } else { add(0, { total: 0, note: ['n_start'] }); loop(1, 2); add(3, { total, out: total, end: true, note: ['n_print', L.length, total] }); }
      return S;
    }
    const ready = () => M.mode === 1 || M.body >= 0;

    function update() {
      const S = ready() ? steps() : [], s = M.k >= 0 ? S[M.k] : null, L = list(), ended = !!(s && s.end), all = M.g1 && M.g2 && M.g3, o2 = open2();
      E.$$('[data-mode]', root).forEach((b) => { b.setAttribute('aria-pressed', String(+b.dataset.mode === M.mode)); if (b.dataset.mode === '1') { b.disabled = !o2; b.classList.toggle('nudge', !api.done && o2 && !M.g3 && M.mode === 0 && !M.busy); } });
      q('.clickhint').innerHTML = s ? t3(s.note[0], s.note[1], s.note[2], s.note[3]) : t3(ready() ? 'h_ready' : 'h_pick');
      q('[data-crate]').innerHTML = crateHtml(M.mode ? M.arg === '[]' ? 'xs' : M.arg : 'tempos', L, { pt: s ? s.cur : null, ptName: vn(), none: t3('empty') });
      const pre = E.el('<pre class="code prog"></pre>');
      pre.innerHTML = lines().map((ln, i) => '<span class="ln' + (s && s.ln === i ? ' on' : '') + '">' + (ln ? E.code(ln).innerHTML : '') + '</span>').join('');
      const host = q('[data-prog]'); host.innerHTML = ''; host.appendChild(pre);
      q('[data-pickb]').style.display = M.mode === 1 ? 'none' : ''; q('[data-picka]').style.display = M.mode === 0 ? 'none' : '';
      E.$$('[data-body]', root).forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.body === M.body)));
      E.$$('[data-arg]', root).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.arg === M.arg)));
      q('[data-curn]').textContent = vn(); q('[data-thn]').textContent = vn();
      q('[data-cur]').textContent = s && s.cur != null ? L[s.cur] : '–'; q('[data-total]').textContent = s && s.total != null ? s.total : '–'; q('[data-out]').textContent = s && s.out != null ? s.out : '–';
      q('.trace tbody').innerHTML = s && s.rows.length ? s.rows.map((r) => '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>').join('') : '<tr><td class="none" colspan="3">' + t3('tr0') + '</td></tr>';
      // Controls, and the one to use next.
      const run = q('[data-run]'), stp = q('[data-step]'), idle = !M.busy && M.k < 0;
      run.disabled = stp.disabled = M.busy || !ready() || ended; q('[data-rew]').disabled = M.k < 0;
      // Before a run: choose a line (or a list), then Run. After a run with goals left: choose again.
      const want = api.done || M.busy ? null : M.mode === 0 ? (M.g1 && M.g2 ? null : 'body') : (M.g3 ? null : 'arg');
      const chosen = M.mode === 0 ? M.body >= 0 : M.arg === 'energy';
      q('[data-pickb] .seg').classList.toggle('nudge', want === 'body' && (ended || (idle && !chosen)));
      q('[data-picka] .seg').classList.toggle('nudge', want === 'arg' && (ended || (idle && !chosen)));
      run.classList.toggle('nudge', !!want && idle && chosen);
      const box = (ok) => (ok ? '[x] ' : '[ ] '), el = q('.goal'), li = (ok, x) => '<li class="' + (ok ? 'ok' : '') + '">' + box(ok) + x + '</li>';
      el.className = 'goal' + (all || api.done ? ' ok' : '');
      el.innerHTML = '&gt; ' + t3('goal') + '<ul>' + li(M.g1, t3('g1', sum(TEMPOS))) + li(M.g2, t3('g2', TEMPOS.length)) + li(M.g3, t3('g3', sum(ENERGY))) + '</ul>' + (all || api.done ? '<p>' + t3('more') + '</p>' : '');
      if (all) api.goal();
    }
    function advance() {
      const S = steps(); if (M.k >= S.length - 1) return false;
      M.k++;
      if (S[M.k].end) { if (M.mode === 0 && M.body === 1) M.g1 = true; if (M.mode === 0 && M.body === 2) M.g2 = true; if (M.mode === 1 && M.arg === 'energy') M.g3 = true; }
      return !S[M.k].end;
    }
    function play() {
      if (M.busy || !ready()) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { while (advance()) { /* straight to the end */ } return update(); }
      M.busy = true; const run = M.run = (M.run || 0) + 1;
      const tick = () => {
        if (!root.isConnected || M.run !== run) { M.busy = false; return; }
        const more = advance(); if (!more) M.busy = false; update();
        if (more) setTimeout(tick, 430);
      };
      tick();
    }
    const rewind = () => { M.k = -1; M.busy = false; M.run = (M.run || 0) + 1; };
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.mode != null) { if (+b.dataset.mode !== M.mode) { M.mode = +b.dataset.mode; rewind(); update(); } return; }
      if (b.dataset.body != null) { M.body = +b.dataset.body; rewind(); return update(); }
      if (b.dataset.arg != null) { M.arg = b.dataset.arg; rewind(); return update(); }
      if (b.hasAttribute('data-run')) return play();
      if (b.hasAttribute('data-step')) { if (ready() && !M.busy) { advance(); update(); } return; }
      if (b.hasAttribute('data-rew')) { rewind(); update(); }
    });
    update();
  }

  // Figure for the deep step of 0.3: the running total after each pass of the loop.
  function totalFig(el) {
    const c = E.chart(el), b = E.chartBase(), d = [[0, 0]]; let tot = 0; TEMPOS.forEach((v, k) => { tot += v; d.push([k + 1, tot]); });
    c.setOption(Object.assign({}, b.opt, {
      grid: { left: 48, right: 22, top: 18, bottom: 40 },
      xAxis: Object.assign(b.ax(E.t({ en: 'passes of the loop', es: 'vueltas del ciclo' })), { min: 0, max: TEMPOS.length, interval: 1, nameLocation: 'middle', nameGap: 22 }),
      yAxis: Object.assign(b.ax('total'), { min: 0, max: 700, interval: 175 }),
      tooltip: Object.assign({}, b.opt.tooltip, { trigger: 'axis', axisPointer: { type: 'line', lineStyle: { color: b.line2, type: 'solid' } },
        formatter: (ps) => E.tipBox([E.t({ en: 'after pass ', es: 'después de la vuelta ' }) + ps[0].value[0], 'total = ' + ps[0].value[1]]) }),
      series: [{ type: 'line', step: 'end', data: d, symbol: 'rect', symbolSize: 8, lineStyle: { color: b.s1, width: 2 }, itemStyle: { color: b.s1, borderColor: b.bg, borderWidth: 2 },
        label: { show: true, position: 'top', distance: 6, color: b.text, fontFamily: b.mono, fontSize: 11, formatter: (p) => p.value[1] } }]
    }));
  }

  /* ====================================================================
     Lesson 0.2 — Python: names and lists
     New code: names (=) and lists ([ ] to build and to read, len to count).
     ==================================================================== */
  const C2 = 'tempos = [92, 104, 128, 140]\nbpm = tempos[1]\nbpm = bpm + 8\nprint(bpm)';
  const lastLine = (out) => out.trim().split('\n').pop() || '';
  E.lesson({
    id: 'm0-2', mins: 20,
    title: { en: 'Python: names and lists', es: 'Python: nombres y listas' },

    hook: {
      en: 'In lesson 0.1 a track was two numbers. A real dataset has thousands of tracks, and every one of those numbers has to be found again later. How does a program keep ten thousand numbers in order, and pick out any one of them, without inventing ten thousand names?',
      es: 'En la lección 0.1 una canción eran dos números. Un conjunto de datos real tiene miles de canciones, y cada uno de esos números se tiene que poder encontrar después. ¿Cómo mantiene un programa diez mil números en orden, y saca cualquiera de ellos, sin inventar diez mil nombres?'
    },

    predict: {
      q: { en: 'A crate holds five tracks in a row. Their tempos are 92, 104, 128, 140 and 136, and the whole row is called tempos. You ask Python for <code>tempos[1]</code>. What do you get?', es: 'Una caja tiene cinco canciones en fila. Sus tempos son 92, 104, 128, 140 y 136, y toda la fila se llama tempos. Le pides a Python <code>tempos[1]</code>. ¿Qué te da?' },
      o: [
        { en: '92 · the first track in the row', es: '92 · la primera canción de la fila' },
        { en: '104 · the second track in the row', es: '104 · la segunda canción de la fila' },
        { en: 'It varies · a row of values has no fixed order', es: 'Depende · una fila de valores no tiene un orden fijo' }
      ],
      a: 1,
      after: {
        en: '<code>tempos[1]</code> gave 104, the second track. Python counts positions from 0, so the first track is <code>tempos[0]</code> and the last of five is <code>tempos[4]</code>. The order never changes by itself, and asking for a position that does not exist stops the program.',
        es: '<code>tempos[1]</code> dio 104, la segunda canción. Python cuenta las posiciones desde 0, así que la primera canción es <code>tempos[0]</code> y la última de cinco es <code>tempos[4]</code>. El orden nunca cambia solo, y pedir una posición que no existe detiene el programa.'
      }
    },

    play: {
      intro: {
        en: 'This crate is a Python list called tempos: five tempos in a row, under one name. The deck holds one tempo at a time, under the name bpm. Get the right tempo onto the deck using only lines of Python. Each button writes one line for you.',
        es: 'Esta caja es una lista de Python llamada tempos: cinco tempos en fila, con un solo nombre. La tornamesa guarda un tempo a la vez, con el nombre bpm. Pon el tempo correcto en la tornamesa usando solo líneas de Python. Cada botón escribe una línea por ti.'
      },
      how: [
        { en: 'The − and + buttons change the number between the square brackets: which position of the crate you are asking for.', es: 'Los botones − y + cambian el número entre los corchetes: qué posición de la caja estás pidiendo.' },
        { en: 'Load runs the line written on it. It reads that position and sticks the name bpm on the tempo it finds. Watch which track lights up.', es: 'Cargar corre la línea que tiene escrita. Lee esa posición y le pega el nombre bpm al tempo que encuentra. Fíjate cuál canción se ilumina.' },
        { en: 'The buttons bpm = bpm + 4 and bpm = bpm - 4 move the name bpm to a new value, four beats away.', es: 'Los botones bpm = bpm + 4 y bpm = bpm - 4 mueven el nombre bpm a un valor nuevo, a cuatro beats de distancia.' },
        { en: 'Every press adds a line to “your program so far”, with its result after the #. Reset empties the deck and the program.', es: 'Cada clic agrega una línea a “tu programa hasta ahora”, con su resultado después del #. Reiniciar vacía la tornamesa y el programa.' }
      ],
      mount: crateLab
    },

    name: {
      key: {
        en: 'A <b>name</b> is a label stuck on a value, and <code>=</code> is the act of sticking it: <code>bpm = 92</code>. A <b>list</b> is a row of values under one name, and each value is reached by its position, called its <b>index</b>, counted from 0.',
        es: 'Un <b>nombre</b> (name) es una etiqueta pegada a un valor, y <code>=</code> es la acción de pegarla: <code>bpm = 92</code>. Una <b>lista</b> (list) es una fila de valores con un solo nombre, y a cada valor se llega por su posición, llamada <b>índice</b> (index), contada desde 0.'
      },
      easy: {
        en: 'Think of a row of lockers at a gym. The whole row has one sign above it: tempos. Each locker holds one number, and the lockers are numbered from 0, so the first one is locker 0. A name like bpm is a sticky note. You can peel it off one number and stick it on another, and the number it left behind does not change.',
        es: 'Piensa en una fila de casilleros en un gimnasio. Toda la fila tiene un letrero arriba: tempos. Cada casillero guarda un número, y los casilleros están numerados desde 0, así que el primero es el casillero 0. Un nombre como bpm es una nota adhesiva. La puedes despegar de un número y pegarla en otro, y el número que dejó atrás no cambia.'
      },
      formula: 'x = [x₀, x₁, …, xₙ₋₁]', tex: 'x = [\\,x_0,\\; x_1,\\; \\dots,\\; x_{n-1}\\,]',
      legend: [
        ['x', { en: 'the list: one name for the whole row. In maths a row of numbers like this is called a vector', es: 'la lista: un nombre para toda la fila. En matemáticas, una fila de números así se llama vector' }],
        ['x₀', { en: 'the first item. In Python: <code>x[0]</code>', es: 'el primer elemento. En Python: <code>x[0]</code>' }],
        ['…', { en: 'the items in between, in order', es: 'los elementos de en medio, en orden' }],
        ['n', { en: 'how many items the list has. In Python: <code>len(x)</code>', es: 'cuántos elementos tiene la lista. En Python: <code>len(x)</code>' }],
        ['xₙ₋₁', { en: 'the last item. The count started at 0, so the last position is n − 1', es: 'el último elemento. La cuenta empezó en 0, así que la última posición es n − 1' }]
      ],
      warn: {
        en: 'Reading <code>=</code> as “equals”. <code>bpm = bpm + 4</code> is not an equation to solve. It is an order: work out the right side first, then move the label bpm onto the result.',
        es: 'Leer <code>=</code> como “es igual a”. <code>bpm = bpm + 4</code> no es una ecuación que haya que resolver. Es una orden: calcula primero el lado derecho y después mueve la etiqueta bpm al resultado.'
      }
    },

    check: [
      { id: 'c1',
        q: { en: '<code>crate = [60, 70, 80, 90]</code>. Which line prints 80?', es: '<code>crate = [60, 70, 80, 90]</code>. ¿Cuál línea imprime 80?' },
        o: ['print(crate[3])', 'print(crate[2])', 'print(crate(2))'], a: 1,
        w: { en: 'Positions run 0, 1, 2, 3. The third item, 80, sits at position 2.', es: 'Las posiciones van 0, 1, 2, 3. El tercer elemento, 80, está en la posición 2.' },
        n: [{ en: 'That counts from 1. Position 3 is the fourth item, 90.', es: 'Eso es contar desde 1. La posición 3 es el cuarto elemento, 90.' }, null, { en: 'Round brackets call a function. Reading from a list takes square brackets.', es: 'Los paréntesis llaman a una función. Para leer de una lista van corchetes.' }] },
      { id: 'c2',
        q: { en: 'A program runs <code>bpm = 120</code> and then <code>bpm = bpm + 5</code>. What is true after the second line?', es: 'Un programa corre <code>bpm = 120</code> y luego <code>bpm = bpm + 5</code>. ¿Qué es cierto después de la segunda línea?' },
        o: [
          { en: 'Python reports an error: no number equals itself plus 5', es: 'Python marca un error: ningún número es igual a sí mismo más 5' },
          { en: 'The name bpm now sits on 125', es: 'El nombre bpm ahora está pegado a 125' },
          { en: 'bpm is still 120: the second line only compared two things', es: 'bpm sigue en 120: la segunda línea solo comparó dos cosas' }
        ], a: 1,
        w: { en: 'The right side is worked out first, 120 + 5, and then the label moves to the result.', es: 'Primero se calcula el lado derecho, 120 + 5, y después la etiqueta se mueve al resultado.' },
        n: [{ en: 'That reads = as an equation. In Python a single = is an order to assign.', es: 'Eso es leer = como una ecuación. En Python un solo = es una orden de asignar.' }, null, { en: 'A single = never compares. It always assigns.', es: 'Un solo = nunca compara. Siempre asigna.' }] },
      { id: 'c3',
        q: { en: '<code>tempos = [92, 104, 128]</code>. What happens when Python runs <code>tempos[len(tempos)]</code>?', es: '<code>tempos = [92, 104, 128]</code>. ¿Qué pasa cuando Python corre <code>tempos[len(tempos)]</code>?' },
        o: [
          { en: 'It gives 128, the last item', es: 'Da 128, el último elemento' },
          { en: 'It stops with an IndexError', es: 'Se detiene con un IndexError' },
          { en: 'It gives 3, the number of items', es: 'Da 3, el número de elementos' }
        ], a: 1,
        w: { en: 'len(tempos) is 3, and three items use positions 0, 1 and 2. Position 3 does not exist. The last item is tempos[len(tempos) - 1].', es: 'len(tempos) es 3, y tres elementos usan las posiciones 0, 1 y 2. La posición 3 no existe. El último elemento es tempos[len(tempos) - 1].' },
        n: [{ en: 'The last item is at position 2. len gives 3, one past the end.', es: 'El último elemento está en la posición 2. len da 3, uno después del final.' }, null, { en: 'len(tempos) alone gives 3. Here that 3 is used as a position, inside the brackets.', es: 'len(tempos) solo da 3. Aquí ese 3 se usa como posición, adentro de los corchetes.' }] }
    ],

    do: {
      intro: {
        en: 'Now you type it. New today: <code>=</code> sticks a name on a value (programmers call such a name a <b>variable</b>), and square brackets build a list and read one item from it. <code>len()</code> counts the items.',
        es: 'Ahora lo escribes tú. Nuevo hoy: <code>=</code> le pega un nombre a un valor (a ese nombre los programadores le dicen <b>variable</b>), y los corchetes construyen una lista y leen un elemento de ella. <code>len()</code> cuenta los elementos.'
      },
      lens: {
        tempos: { t: 'tempos', d: { en: 'A name for a whole list of tempos.', es: 'Un nombre para toda una lista de tempos.' } },
        bpm: { t: 'bpm', d: { en: 'A name for one number. It sits on whichever value was assigned last.', es: 'Un nombre para un solo número. Está pegado al último valor que se le asignó.' } },
        last: { t: 'last', d: { en: 'A name we chose for the last tempo. Any name works; this one says what it holds.', es: 'Un nombre que elegimos para el último tempo. Cualquier nombre sirve; este dice lo que guarda.' } }
      },
      steps: [
        { kind: 'predict', title: { en: 'read it, then predict', es: 'léelo y predice' }, code: C2, ops: ['=', '[', '+'],
          q: { id: 'p1', q: { en: 'What does the last line print?', es: '¿Qué imprime la última línea?' },
            o: ['100', '104', '112', '136'], a: 2,
            w: { en: 'tempos[1] is 104, the second item. Then bpm moves to 104 + 8 = 112.', es: 'tempos[1] es 104, el segundo elemento. Luego bpm se mueve a 104 + 8 = 112.' },
            n: [{ en: 'That starts from 92, which is tempos[0]. Position 1 is the second item.', es: 'Eso parte de 92, que es tempos[0]. La posición 1 es el segundo elemento.' }, { en: 'That skips the third line. bpm = bpm + 8 moves the name to a new value.', es: 'Eso se salta la tercera línea. bpm = bpm + 8 mueve el nombre a un valor nuevo.' }, null, { en: 'That starts from 128, which is tempos[2].', es: 'Eso parte de 128, que es tempos[2].' }] },
          runNote: { en: 'Optional: run it and check.', es: 'Opcional: córrelo y comprueba.' } },
        { kind: 'edit', title: { en: 'change one value', es: 'cambia un valor' }, code: C2,
          task: { en: 'Change one number so the program prints 148. Leave the list as it is. There is more than one way.', es: 'Cambia un número para que el programa imprima 148. Deja la lista como está. Hay más de una forma.' },
          check: (out, code) => {
            if (!/tempos\s*=\s*\[\s*92\s*,\s*104\s*,\s*128\s*,\s*140\s*\]/.test(code)) return { en: 'Leave the first line as it is: the list stays [92, 104, 128, 140]. Change a number in the second or third line.', es: 'Deja la primera línea como está: la lista sigue siendo [92, 104, 128, 140]. Cambia un número de la segunda o la tercera línea.' };
            const last = lastLine(out); if (/^148(\.0+)?$/.test(last)) return true;
            return { en: 'It printed ' + (E.esc(last) || 'nothing') + '. Pick a different position, or add a different amount, until it prints 148.', es: 'Imprimió ' + (E.esc(last) || 'nada') + '. Elige otra posición, o suma otra cantidad, hasta que imprima 148.' };
          },
          done: { en: 'Two routes work: read position 3 (140 + 8), or keep position 1 and add 44. The same result can come from different lines.', es: 'Sirven dos caminos: leer la posición 3 (140 + 8), o dejar la posición 1 y sumar 44. El mismo resultado puede salir de líneas distintas.' } },
        { kind: 'edit', title: { en: 'fill the blank', es: 'llena el hueco' }, code: 'tempos = [92, 104, 128, 140, 136, 118, 99]\nlast = tempos[____]\nprint(last)',
          task: { en: 'Replace the ____ so the program prints the last tempo of the list. Harder version: do it without counting the items yourself.', es: 'Reemplaza el ____ para que el programa imprima el último tempo de la lista. Versión difícil: hazlo sin contar tú los elementos.' },
          check: (out, code) => {
            if (/____/.test(code)) return { en: 'The blank is still there. Put a position between the square brackets.', es: 'El hueco sigue ahí. Pon una posición entre los corchetes.' };
            if (lastLine(out) !== '99') return { en: 'It printed ' + (E.esc(lastLine(out)) || 'nothing') + '. The last tempo is 99. Seven items use positions 0 to 6.', es: 'Imprimió ' + (E.esc(lastLine(out)) || 'nada') + '. El último tempo es 99. Siete elementos usan las posiciones de 0 a 6.' };
            return true;
          },
          done: { en: 'Three answers work: 6, len(tempos) - 1, and -1. The last two keep working when the list grows, which is why real code uses them.', es: 'Sirven tres respuestas: 6, len(tempos) - 1 y -1. Las dos últimas siguen funcionando cuando la lista crece, por eso el código real las usa.' } },
        { kind: 'edit', title: { en: 'write three lines', es: 'escribe tres líneas' }, code: '# 1. make a list called energy with exactly three numbers\n\n# 2. print how many items it has\n\n# 3. print its first item\n',
          task: { en: 'Write one line under each comment. Lines that start with # are notes for people; Python skips them.', es: 'Escribe una línea debajo de cada comentario. Las líneas que empiezan con # son notas para personas; Python se las salta.' },
          check: (out, code) => {
            const src = code.replace(/#[^\n]*/g, ''), ls = out.trim().split('\n').map((x) => x.trim()).filter(Boolean);
            if (!/energy\s*=\s*\[/.test(src)) return { en: 'Start with the list: energy = [ … ] with three numbers between the square brackets, separated by commas.', es: 'Empieza por la lista: energy = [ … ] con tres números entre los corchetes, separados por comas.' };
            if (!/len\(\s*energy\s*\)/.test(src)) return { en: 'For step 2, let Python count: print(len(energy)).', es: 'Para el paso 2, deja que Python cuente: print(len(energy)).' };
            if (!/energy\[\s*0\s*\]/.test(src)) return { en: 'For step 3, read the first item by its position. Which position is first?', es: 'Para el paso 3, lee el primer elemento por su posición. ¿Cuál posición es la primera?' };
            if (ls.length < 2) return { en: 'The program should print two lines: the count, then the first item. Wrap both in print( ).', es: 'El programa debe imprimir dos líneas: la cuenta y luego el primer elemento. Pon las dos dentro de print( ).' };
            if (ls[0] !== '3') return { en: 'The first line it prints should be the count, 3. It printed ' + E.esc(ls[0]) + '. Give the list exactly three numbers, and print the count before the first item.', es: 'La primera línea que imprime debe ser la cuenta, 3. Imprimió ' + E.esc(ls[0]) + '. Dale a la lista exactamente tres números, e imprime la cuenta antes del primer elemento.' };
            return true;
          },
          done: { en: 'You built a list, measured it and read from it. That is how every dataset in this course gets handled: thousands of numbers, one name.', es: 'Construiste una lista, la mediste y leíste de ella. Así se maneja cada conjunto de datos de este curso: miles de números, un solo nombre.' } }
      ]
    },

    deep: {
      mins: 5,
      body: [
        { h: { en: 'the maths', es: 'las matemáticas' } },
        { p: { en: 'One list holds one row of numbers. A dataset has many tracks, and each track has several numbers. The usual way to hold it is a list of lists: one inner list per track. In maths this table is called a <b>matrix</b> and gets a capital letter.', es: 'Una lista guarda una fila de números. Un conjunto de datos tiene muchas canciones, y cada canción tiene varios números. La forma usual de guardarlo es una lista de listas: una lista interior por canción. En matemáticas esta tabla se llama <b>matriz</b> (matrix) y se escribe con mayúscula.' } },
        { formula: 'X = [[92, 3], [128, 7], [140, 9]]   ·   X[i][j] = row i, column j', tex: 'X = \\begin{bmatrix} 92 & 3 \\\\ 128 & 7 \\\\ 140 & 9 \\end{bmatrix} \\qquad X_{ij} = \\text{row } i,\\ \\text{column } j', legend: [
          ['X', { en: 'the table: one row per track, one column per measurement (here tempo, then energy)', es: 'la tabla: una fila por canción, una columna por medida (aquí tempo y luego energía)' }],
          ['i', { en: 'the row index, counted from 0: which track', es: 'el índice de fila, contado desde 0: cuál canción' }],
          ['j', { en: 'the column index, counted from 0: which measurement', es: 'el índice de columna, contado desde 0: cuál medida' }],
          ['Xᵢⱼ', { en: 'one number. <code>X[1][0]</code> is 128: second track, first measurement', es: 'un solo número. <code>X[1][0]</code> es 128: segunda canción, primera medida' }]
        ] },
        { p: { en: 'This is the X from the three lines of scikit-learn in lesson 0.1: every row an example, every column an input. Reading a formula in a paper, a subscript is almost always an index into a list like these.', es: 'Esta es la X de las tres líneas de scikit-learn de la lección 0.1: cada fila un ejemplo, cada columna una entrada. Cuando leas una fórmula en un artículo, un subíndice casi siempre es un índice de una lista como estas.' } },
        { fig: rulerFig, aria: { en: 'The list tempos with each position numbered twice: 0 to 4 from the start, and minus 5 to minus 1 from the end', es: 'La lista tempos con cada posición numerada dos veces: de 0 a 4 desde el inicio, y de menos 5 a menos 1 desde el final' },
          cap: { en: 'The same five tracks, numbered both ways. Positive positions count from the start, beginning at 0. Negative positions count from the end, beginning at −1.', es: 'Las mismas cinco canciones, numeradas de las dos formas. Las posiciones positivas cuentan desde el inicio y empiezan en 0. Las negativas cuentan desde el final y empiezan en −1.' } },
        { h: { en: 'in a real library', es: 'en una librería real' } },
        { p: { en: 'Lists of lists get slow and clumsy with real data. NumPy, the standard Python library for numerical work, has its own table type, the <b>array</b>. It keeps the indexing you just learned and adds a <b>shape</b>: how many rows and how many columns.', es: 'Las listas de listas se vuelven lentas y torpes con datos reales. NumPy, la librería estándar de Python para trabajo numérico, tiene su propio tipo de tabla, el <b>arreglo</b> (array). Conserva los índices que acabas de aprender y agrega una <b>forma</b> (shape): cuántas filas y cuántas columnas.' } },
        { code: 'import numpy as np\n\nX = np.array([[92, 3], [128, 7], [140, 9]])\nprint(X.shape)     # (3, 2): three tracks, two numbers each\nprint(X[1, 0])     # 128: row 1, column 0\nprint(X[:, 0])     # [ 92 128 140]: every row, column 0',
          lens: {
            'import': { t: 'import … as …', d: { en: 'Brings in a library and gives it a short name. “np” is the usual one for NumPy.', es: 'Trae una librería y le pone un nombre corto. “np” es el usual para NumPy.' } },
            np: { t: 'np', d: { en: 'The NumPy library, under its usual short name.', es: 'La librería NumPy, con su nombre corto usual.' } },
            array: { t: 'np.array(…)', d: { en: 'Turns a list of lists into a NumPy array: a table of numbers built for fast maths.', es: 'Convierte una lista de listas en un arreglo de NumPy: una tabla de números hecha para matemáticas rápidas.' } },
            shape: { t: '.shape', d: { en: 'The size of the table: (rows, columns).', es: 'El tamaño de la tabla: (filas, columnas).' } },
            X: { t: 'X', d: { en: 'The dataset: one row per track, one column per measurement.', es: 'El conjunto de datos: una fila por canción, una columna por medida.' } }
          } },
        { h: { en: 'where it breaks', es: 'dónde se rompe' } },
        { p: { en: 'A single = never copies a list. After <code>b = a</code> there is still one list, now with two labels on it. Change it through b, and a shows the change too:', es: 'Un solo = nunca copia una lista. Después de <code>b = a</code> sigue habiendo una sola lista, ahora con dos etiquetas. Cámbiala por medio de b, y a también muestra el cambio:' } },
        { code: 'a = [92, 104, 128]\nb = a              # a second label on the same list\nb[0] = 60\nprint(a[0])        # 60: a changed too' },
        { p: { en: 'When you want a separate list, ask for one: <code>b = a.copy()</code>. The other classic is the IndexError from the lab: position <code>len(x)</code> does not exist, because the count started at 0.', es: 'Cuando quieras una lista aparte, pídela: <code>b = a.copy()</code>. El otro clásico es el IndexError del laboratorio: la posición <code>len(x)</code> no existe, porque la cuenta empezó en 0.' } },
        { h: { en: 'read the source', es: 'lee la fuente' } },
        { src: [
          { t: 'The Python Tutorial · 3.1.3 Lists', u: 'https://docs.python.org/3/tutorial/introduction.html#lists', n: { en: 'free, about 10 minutes', es: 'gratis, unos 10 minutos' } },
          { t: 'NumPy: the absolute basics for beginners', u: 'https://numpy.org/doc/stable/user/absolute_beginners.html', n: { en: 'arrays, shape and indexing', es: 'arreglos, forma e índices' } },
          { t: 'Python FAQ · Why did changing list ‘y’ also change list ‘x’?', u: 'https://docs.python.org/3/faq/programming.html#why-did-changing-list-y-also-change-list-x', n: { en: 'two labels, one list', es: 'dos etiquetas, una lista' } }
        ] }
      ],
      check: [
        { id: 'd1',
          q: { en: '<code>a = [1, 2, 3]</code>, then <code>b = a</code>, then <code>b[0] = 9</code>. What does <code>print(a[0])</code> show?', es: '<code>a = [1, 2, 3]</code>, luego <code>b = a</code>, luego <code>b[0] = 9</code>. ¿Qué muestra <code>print(a[0])</code>?' },
          o: [{ en: '1 · b is a copy, so a is untouched', es: '1 · b es una copia, así que a queda intacta' }, { en: '9 · a and b are two labels on one list', es: '9 · a y b son dos etiquetas de una sola lista' }, { en: 'An error · a list cannot have two names', es: 'Un error · una lista no puede tener dos nombres' }], a: 1,
          w: { en: 'b = a moves no data. It sticks a second label on the same list, so a change made through either name shows up through both.', es: 'b = a no mueve datos. Le pega una segunda etiqueta a la misma lista, así que un cambio hecho con cualquiera de los nombres se ve con los dos.' },
          n: [{ en: 'A single = never copies a list. A copy has to be asked for: a.copy().', es: 'Un solo = nunca copia una lista. La copia se tiene que pedir: a.copy().' }, null, { en: 'A value can carry as many names as you like.', es: 'Un valor puede llevar todos los nombres que quieras.' }] },
        { id: 'd2',
          q: { en: '<code>X = [[92, 3], [128, 7], [140, 9]]</code>. Which expression gives 9?', es: '<code>X = [[92, 3], [128, 7], [140, 9]]</code>. ¿Cuál expresión da 9?' },
          o: ['X[3][2]', 'X[2][1]', 'X[1][2]'], a: 1,
          w: { en: 'Row first, then column, both from 0. The third track is row 2, and its second number is column 1.', es: 'Primero la fila y luego la columna, las dos desde 0. La tercera canción es la fila 2, y su segundo número es la columna 1.' },
          n: [{ en: 'That counts from 1. There is no row 3: three rows use 0, 1 and 2.', es: 'Eso es contar desde 1. No hay fila 3: tres filas usan 0, 1 y 2.' }, null, { en: 'That swaps the two. X[1] is the second track, [128, 7], and it has no position 2.', es: 'Eso los intercambia. X[1] es la segunda canción, [128, 7], y no tiene posición 2.' }] }
      ]
    },

    lore: [
      { id: 'btoc', yr: '1969', u: 'https://www.hillelwayne.com/post/equals-as-assignment/',
        t: { en: 'Why does Python write assignment with a plain = sign? ALGOL 60 had kept = for equality and written assignment as :=. Around 1969 Ken Thompson merged everything into a single = in his language B, mostly because it was shorter to type, and added == for “is equal to”. C inherited both from B, and Python writes them the same way.', es: '¿Por qué Python escribe la asignación con un simple signo =? ALGOL 60 había reservado = para la igualdad y escribía la asignación como :=. Alrededor de 1969, Ken Thompson lo juntó todo en un solo = en su lenguaje B, sobre todo porque era más corto de teclear, y agregó == para “es igual a”. C heredó los dos de B, y Python los escribe igual.' } },
      { id: 'ewd831', yr: '1982', u: 'https://www.cs.utexas.edu/~EWD/transcriptions/EWD08xx/EWD831.html',
        t: { en: 'On 11 August 1982 Edsger Dijkstra wrote a short note titled “Why numbering should start at zero”. His argument: number the items from 0 and each index tells you how many items come before it. The first item has none in front of it, so it gets 0.', es: 'El 11 de agosto de 1982, Edsger Dijkstra escribió una nota corta titulada “Why numbering should start at zero”. Su argumento: numera los elementos desde 0 y cada índice te dice cuántos elementos hay antes de él. El primero no tiene ninguno adelante, así que le toca el 0.' } },
      { id: 'python', yr: '1989', u: 'https://docs.python.org/3/faq/general.html#why-is-it-called-python',
        t: { en: 'Guido van Rossum started writing Python during the Christmas holidays of 1989. The name has nothing to do with snakes: he was reading scripts from the BBC comedy series “Monty Python’s Flying Circus” and wanted something short, unique and slightly mysterious.', es: 'Guido van Rossum empezó a escribir Python durante las vacaciones de Navidad de 1989. El nombre no tiene nada que ver con serpientes: estaba leyendo guiones de la serie cómica de la BBC “Monty Python’s Flying Circus” y quería algo corto, único y un poco misterioso.' } }
    ],

    wrap: {
      q: { en: 'In one line, in your own words: what is a name, and what is a list?', es: 'En una línea, con tus palabras: ¿qué es un nombre y qué es una lista?' },
      line: { en: 'A name is a label stuck on a value, and = moves the label; a list is a row of values under one name, each reached by its position, counted from 0.', es: 'Un nombre es una etiqueta pegada a un valor, y = mueve la etiqueta; una lista es una fila de valores con un solo nombre, y a cada uno se llega por su posición, contada desde 0.' }
    }
  });

  /* ====================================================================
     Lesson 0.3 — Python: loops and functions
     New code: for … in … (a loop over a list) and range(n). def and return come from 0.1.
     ==================================================================== */
  const C3 = 'def add_up(xs):\n    total = 0\n    for x in xs:\n        total = total + x\n    return total\n\nprint(add_up([2, 3, 5]))';
  const C3M = 'def mean(xs):\n    total = 0\n    for x in xs:\n        total = total + x\n    return total / ____\n\nprint(mean([92, 104, 128, 140, 136]))\nprint(mean([10, 20]))';
  const outLines = (out) => out.trim().split('\n').map((x) => x.trim()).filter(Boolean);
  E.lesson({
    id: 'm0-3', mins: 20,
    title: { en: 'Python: loops and functions', es: 'Python: ciclos y funciones' },

    hook: {
      en: 'Training the model in lesson 0.1 took hundreds of tiny adjustments, and each one looked at every track. Nobody typed those steps one by one. How do you tell a computer “do this for every track” when you do not even know how many tracks there will be?',
      es: 'Entrenar el modelo de la lección 0.1 tomó cientos de ajustes diminutos, y cada uno revisó todas las canciones. Nadie escribió esos pasos uno por uno. ¿Cómo le dices a una computadora “haz esto con cada canción” cuando ni siquiera sabes cuántas canciones va a haber?'
    },

    predict: {
      q: { en: 'A machine walks along a crate of three tracks: 92, 104, 128. A name called total starts at 0. At each track the machine runs one line, <code>total = total + t</code>, where t is that track’s tempo. What is total when it finishes?', es: 'Una máquina recorre una caja de tres canciones: 92, 104, 128. Un nombre llamado total empieza en 0. En cada canción la máquina corre una línea, <code>total = total + t</code>, donde t es el tempo de esa canción. ¿Cuánto vale total cuando termina?' },
      o: [
        { en: '128 · each pass replaces total with the current track', es: '128 · cada vuelta reemplaza total con la canción actual' },
        { en: '324 · each pass adds to what was already there', es: '324 · cada vuelta le suma a lo que ya había' },
        { en: '0 · whatever happens inside the loop stays inside it', es: '0 · lo que pasa adentro del ciclo se queda adentro' }
      ],
      a: 1,
      after: {
        en: 'The line inside the loop ran once per track, and the name total carried its value from one pass to the next, so it ended at the sum. The line decides what the loop computes: <code>total = t</code> keeps only the last track, and <code>total = total + 1</code> counts them.',
        es: 'La línea de adentro del ciclo corrió una vez por canción, y el nombre total llevó su valor de una vuelta a la siguiente, así que terminó en la suma. La línea decide qué calcula el ciclo: <code>total = t</code> se queda solo con la última canción, y <code>total = total + 1</code> las cuenta.'
      }
    },

    play: {
      intro: {
        en: 'The same crate as last time, and a four-line program that walks along it. One line is missing: the line inside the loop. Pick it, run the program, and watch what total does on every pass.',
        es: 'La misma caja de la vez pasada, y un programa de cuatro líneas que la recorre. Falta una línea: la de adentro del ciclo. Elígela, corre el programa y mira qué hace total en cada vuelta.'
      },
      how: [
        { en: 'Pick the line that goes inside the loop with the three buttons under the program.', es: 'Elige la línea que va adentro del ciclo con los tres botones de abajo del programa.' },
        { en: 'Run plays the program to the end. Step runs one line and stops. The highlighted line is the one that just ran, and the sentence above the crate says what it did.', es: 'Correr reproduce el programa hasta el final. Paso corre una línea y se detiene. La línea resaltada es la que acaba de correr, y la frase de arriba de la caja dice qué hizo.' },
        { en: 'The table on the right keeps one row per pass: which track t was holding, and where total ended up. Rewind goes back to the start.', es: 'La tabla de la derecha guarda una fila por vuelta: qué canción tenía t y dónde quedó total. Regresar vuelve al inicio.' },
        { en: 'When the first two goals are ticked, tab 2 opens: the same loop packed into a function. There you choose which list to hand it.', es: 'Cuando las dos primeras metas estén palomeadas, se abre la pestaña 2: el mismo ciclo empacado en una función. Ahí eliges qué lista pasarle.' }
      ],
      mount: loopLab
    },

    name: {
      key: {
        en: 'A <b>loop</b> runs the same indented lines once for each item of a list, in order. A <b>function</b> gives a block of lines a name, so the same work can run again on other data.',
        es: 'Un <b>ciclo</b> (loop) corre las mismas líneas con sangría una vez por cada elemento de una lista, en orden. Una <b>función</b> (function) le pone nombre a un bloque de líneas, para que el mismo trabajo pueda correr otra vez con otros datos.'
      },
      easy: {
        en: 'A loop is the instruction “for each egg in the carton, crack it into the bowl”. You say it once and it works for six eggs or for thirty. The bowl is like total: it keeps what the earlier eggs left in it. A function is the recipe card with a name on top, “omelette”. Hand it any carton and it does the whole job.',
        es: 'Un ciclo es la instrucción “por cada huevo del cartón, rómpelo en el tazón”. La dices una vez y sirve para seis huevos o para treinta. El tazón es como total: conserva lo que dejaron los huevos anteriores. Una función es la tarjeta de receta con un nombre arriba, “omelette”. Le das cualquier cartón y hace todo el trabajo.'
      },
      formula: 'total = Σ xᵢ   for i = 0 … n−1', tex: '\\text{total} = \\sum_{i=0}^{n-1} x_i',
      legend: [
        ['Σ', { en: 'capital sigma: “add up what follows, once for each value of i”, so x₀ + x₁ + … + xₙ₋₁. It is a for loop written in maths', es: 'sigma mayúscula: “suma lo que sigue, una vez por cada valor de i”, o sea x₀ + x₁ + … + xₙ₋₁. Es un ciclo for escrito en matemáticas' }],
        ['i', { en: 'the counter: the position of the current item, from 0 up to n − 1', es: 'el contador: la posición del elemento actual, de 0 hasta n − 1' }],
        ['n', { en: 'how many items the list has: <code>len(x)</code>', es: 'cuántos elementos tiene la lista: <code>len(x)</code>' }],
        ['xᵢ', { en: 'the item at position i: <code>x[i]</code>', es: 'el elemento en la posición i: <code>x[i]</code>' }],
        ['total', { en: 'the running result. It starts at 0 and grows on every pass', es: 'el resultado acumulado. Empieza en 0 y crece en cada vuelta' }]
      ],
      warn: {
        en: 'Getting the indentation wrong. Indented lines belong to the loop and run on every pass. A line back at the left margin runs once, after the loop has finished. Indent <code>print(total)</code> by mistake and it prints on every pass.',
        es: 'Equivocarse con la sangría. Las líneas con sangría pertenecen al ciclo y corren en cada vuelta. Una línea de regreso en el margen izquierdo corre una sola vez, cuando el ciclo ya terminó. Si le pones sangría a <code>print(total)</code> por error, imprime en cada vuelta.'
      }
    },

    check: [
      { id: 'c1',
        q: { en: 'A loop goes over a list of 3 items. Its indented part is one print. Below the loop, back at the left margin, sits one more print. How many lines does the program print?', es: 'Un ciclo recorre una lista de 3 elementos. Su parte con sangría es un print. Abajo del ciclo, de regreso en el margen izquierdo, hay un print más. ¿Cuántas líneas imprime el programa?' },
        o: ['2', '4', '6'], a: 1,
        w: { en: 'The indented print runs once per item: 3 lines. The one at the margin runs once, after the loop: 1 more.', es: 'El print con sangría corre una vez por elemento: 3 líneas. El del margen corre una vez, después del ciclo: 1 más.' },
        n: [{ en: 'That runs each print once. The indented one repeats for every item.', es: 'Eso corre cada print una vez. El que tiene sangría se repite por cada elemento.' }, null, { en: 'That repeats both prints. Only the indented one belongs to the loop.', es: 'Eso repite los dos print. Solo el que tiene sangría pertenece al ciclo.' }] },
      { id: 'c2',
        q: { en: 'total starts at 0. A loop goes over <code>[4, 9, 2]</code> and the line inside it is <code>total = t</code>. What does total hold after the loop?', es: 'total empieza en 0. Un ciclo recorre <code>[4, 9, 2]</code> y la línea de adentro es <code>total = t</code>. ¿Qué guarda total después del ciclo?' },
        o: ['15', '2', '0'], a: 1,
        w: { en: 'Each pass moves total onto the current item and drops the old value. After the last pass it sits on the last item.', es: 'Cada vuelta mueve total al elemento actual y suelta el valor anterior. Después de la última vuelta queda en el último elemento.' },
        n: [{ en: 'That would need total = total + t. Here nothing is added to the old value.', es: 'Para eso haría falta total = total + t. Aquí no se le suma nada al valor anterior.' }, null, { en: 'The line did run, three times. A name changed inside a loop keeps its new value afterwards.', es: 'La línea sí corrió, tres veces. Un nombre que cambia adentro de un ciclo conserva su nuevo valor después.' }] },
      { id: 'c3',
        q: { en: 'You wrote <code>def add_up(xs):</code> with a loop inside, and tested it on one list. Now you need the sum of a different list. What do you do?', es: 'Escribiste <code>def add_up(xs):</code> con un ciclo adentro y la probaste con una lista. Ahora necesitas la suma de otra lista. ¿Qué haces?' },
        o: [
          { en: 'Copy the loop and change the list’s name inside the copy', es: 'Copiar el ciclo y cambiar el nombre de la lista adentro de la copia' },
          { en: 'Call add_up again, with the other list between the brackets', es: 'Llamar a add_up otra vez, con la otra lista entre los paréntesis' },
          { en: 'Edit the def line, because xs is tied to the first list', es: 'Editar la línea del def, porque xs quedó atado a la primera lista' }
        ], a: 1,
        w: { en: 'xs is a name that exists only while the function runs. On each call it is stuck on whichever list was handed over.', es: 'xs es un nombre que solo existe mientras corre la función. En cada llamada se le pega a la lista que le hayan pasado.' },
        n: [{ en: 'It would work, and it is exactly the copying that functions exist to avoid.', es: 'Funcionaría, y es justo el copiado que las funciones existen para evitar.' }, null, { en: 'xs is tied to nothing. It takes a new list on every call.', es: 'xs no está atado a nada. Toma una lista nueva en cada llamada.' }] }
    ],

    do: {
      intro: {
        en: 'New today: <code>for … in …:</code> runs the indented lines once per item, and <code>range(n)</code> hands out the numbers 0 to n − 1 for when you only need to repeat something n times. <code>def</code> and <code>return</code> you met in lesson 0.1.',
        es: 'Nuevo hoy: <code>for … in …:</code> corre las líneas con sangría una vez por elemento, y <code>range(n)</code> reparte los números de 0 a n − 1 para cuando solo necesitas repetir algo n veces. <code>def</code> y <code>return</code> ya los viste en la lección 0.1.'
      },
      lens: {
        add_up: { t: 'add_up', d: { en: 'The name we gave our function. It adds up whatever list it is handed.', es: 'El nombre que le dimos a nuestra función. Suma la lista que le pasen.' } },
        mean: { t: 'mean', d: { en: 'Our function for the average: the sum divided by the number of items.', es: 'Nuestra función para el promedio: la suma dividida entre el número de elementos.' } },
        xs: { t: 'xs', d: { en: 'The function’s input: the list it was handed. The name exists only inside the function.', es: 'La entrada de la función: la lista que le pasaron. El nombre solo existe adentro de la función.' } },
        x: { t: 'x', d: { en: 'The loop’s name for the current item. It moves to the next item on every pass.', es: 'El nombre que el ciclo le da al elemento actual. Se mueve al siguiente elemento en cada vuelta.' } },
        total: { t: 'total', d: { en: 'The running result. It keeps its value from one pass to the next.', es: 'El resultado acumulado. Conserva su valor de una vuelta a la siguiente.' } },
        bpm: { t: 'bpm', d: { en: 'A tempo that changes a little on every pass.', es: 'Un tempo que cambia un poco en cada vuelta.' } },
        step: { t: 'step', d: { en: 'The loop’s counter: 0, 1, 2, … It is not used inside the loop; it only makes the loop repeat.', es: 'El contador del ciclo: 0, 1, 2, … No se usa adentro del ciclo; solo hace que se repita.' } }
      },
      steps: [
        { kind: 'predict', title: { en: 'read it, then predict', es: 'léelo y predice' }, code: C3, ops: ['=', '+', '['],
          q: { id: 'p1', q: { en: 'What does the last line print?', es: '¿Qué imprime la última línea?' },
            o: ['5', '10', '0', '[2, 3, 5]'], a: 1,
            w: { en: 'The loop makes three passes: 0 + 2 = 2, then 2 + 3 = 5, then 5 + 5 = 10. return hands 10 to print.', es: 'El ciclo da tres vueltas: 0 + 2 = 2, luego 2 + 3 = 5, luego 5 + 5 = 10. return le entrega 10 a print.' },
            n: [{ en: 'That is only the last item. total keeps what the earlier passes added.', es: 'Ese es solo el último elemento. total conserva lo que sumaron las vueltas anteriores.' }, null, { en: 'total starts at 0, but the line inside the loop changes it on every pass.', es: 'total empieza en 0, pero la línea de adentro del ciclo lo cambia en cada vuelta.' }, { en: 'print shows what the function returns: one number, the total.', es: 'print muestra lo que devuelve la función: un solo número, el total.' }] },
          runNote: { en: 'Optional: run it and check.', es: 'Opcional: córrelo y comprueba.' } },
        { kind: 'edit', title: { en: 'change one value', es: 'cambia un valor' }, code: C3,
          task: { en: 'Change the list in the last line so the program prints 100. Use at least three numbers. Leave the function alone.', es: 'Cambia la lista de la última línea para que el programa imprima 100. Usa por lo menos tres números. No toques la función.' },
          check: (out, code) => {
            const m = code.match(/add_up\(\s*\[([^\]]*)\]\s*\)/);
            if (!/def\s+add_up\(\s*xs\s*\)\s*:\s*\n\s+total\s*=\s*0\s*\n\s+for\s+x\s+in\s+xs\s*:\s*\n\s+total\s*=\s*total\s*\+\s*x\s*\n\s+return\s+total/.test(code) || !m) return { en: 'Leave the function as it is. Change only the numbers between the square brackets in the last line.', es: 'Deja la función como está. Cambia solo los números entre los corchetes de la última línea.' };
            if (m[1].split(',').filter((x) => x.trim()).length < 3) return { en: 'Use at least three numbers in the list, so the loop has work to do.', es: 'Usa por lo menos tres números en la lista, para que el ciclo tenga trabajo.' };
            const last = outLines(out).pop() || ''; if (/^100(\.0+)?$/.test(last)) return true;
            return { en: 'It printed ' + (E.esc(last) || 'nothing') + '. The numbers in the list have to add up to 100.', es: 'Imprimió ' + (E.esc(last) || 'nada') + '. Los números de la lista tienen que sumar 100.' };
          },
          done: { en: 'The function never changed. You gave it different data and it did the same work. That is the whole point of a function.', es: 'La función nunca cambió. Le diste otros datos e hizo el mismo trabajo. Para eso sirve una función.' } },
        { kind: 'edit', title: { en: 'fill the blank', es: 'llena el hueco' }, code: C3M,
          task: { en: 'The mean (the average) is the sum divided by how many items there are. Replace the ____ so both lines print the right mean: 120.0 and 15.0.', es: 'La media (el promedio) es la suma dividida entre cuántos elementos hay. Reemplaza el ____ para que las dos líneas impriman la media correcta: 120.0 y 15.0.' },
          check: (out, code) => {
            const ls = outLines(out), num = (s) => Math.abs(parseFloat(s));
            if (/____/.test(code)) return { en: 'The blank is still there. What do you divide the total by?', es: 'El hueco sigue ahí. ¿Entre qué divides el total?' };
            if (ls.length < 2) return { en: 'Keep both print lines at the bottom: the program should print two numbers.', es: 'Deja las dos líneas de print del final: el programa debe imprimir dos números.' };
            if (num(ls[0]) === 120 && num(ls[1]) !== 15) return { en: 'Right for five tracks, wrong for two: it printed ' + E.esc(ls[1]) + ' instead of 15.0. Do not type the count yourself. Let Python count the list: len(xs).', es: 'Bien para cinco canciones, mal para dos: imprimió ' + E.esc(ls[1]) + ' en vez de 15.0. No escribas tú la cuenta. Deja que Python cuente la lista: len(xs).' };
            if (num(ls[0]) !== 120 || num(ls[1]) !== 15) return { en: 'It printed ' + E.esc(ls[0]) + ' and ' + E.esc(ls[1]) + '. Divide the total by the number of items in xs.', es: 'Imprimió ' + E.esc(ls[0]) + ' y ' + E.esc(ls[1]) + '. Divide el total entre el número de elementos de xs.' };
            return true;
          },
          done: { en: 'mean() now works for a list of any length. The decimal point appears because / always answers with a decimal number.', es: 'mean() ya funciona con una lista de cualquier largo. El punto decimal aparece porque / siempre responde con un número decimal.' } },
        { kind: 'edit', title: { en: 'write the missing line', es: 'escribe la línea que falta' }, code: 'bpm = 100\nfor step in range(5):\n    print(bpm)',
          task: { en: 'Run it once: it prints 100 five times, because bpm never moves. Add one line inside the loop, above the print and indented the same way, so the program prints 104, 108, 112, 116 and 120.', es: 'Córrelo una vez: imprime 100 cinco veces, porque bpm nunca se mueve. Agrega una línea adentro del ciclo, arriba del print y con la misma sangría, para que el programa imprima 104, 108, 112, 116 y 120.' },
          check: (out, code) => {
            const ls = outLines(out), src = code.replace(/#[^\n]*/g, '');
            if (!/for\s+\w+\s+in\s+range\(\s*5\s*\)\s*:/.test(src)) return { en: 'Keep the line for step in range(5): as it is. It is what makes the lines below it repeat five times.', es: 'Deja la línea for step in range(5): como está. Es la que hace que las líneas de abajo se repitan cinco veces.' };
            if (ls.join(',') === '104,108,112,116,120') return true;
            if (ls.length === 1) return { en: 'It printed once: ' + E.esc(ls[0]) + '. The print has to stay indented, so it belongs to the loop and runs on every pass.', es: 'Imprimió una sola vez: ' + E.esc(ls[0]) + '. El print tiene que seguir con sangría, para que pertenezca al ciclo y corra en cada vuelta.' };
            if (ls.join(',') === '100,104,108,112,116') return { en: 'Close: it prints before it adds. Put the new line above the print.', es: 'Casi: imprime antes de sumar. Pon la línea nueva arriba del print.' };
            if (ls.length === 5 && ls.every((x) => x === ls[0])) return { en: 'It printed ' + E.esc(ls[0]) + ' five times. The name bpm has to move on every pass, so the new line goes inside the loop: bpm = bpm + 4.', es: 'Imprimió ' + E.esc(ls[0]) + ' cinco veces. El nombre bpm se tiene que mover en cada vuelta, así que la línea nueva va adentro del ciclo: bpm = bpm + 4.' };
            return { en: 'It printed ' + (E.esc(ls.join(', ')) || 'nothing') + '. One new line is needed inside the loop, above the print: bpm = bpm + 4.', es: 'Imprimió ' + (E.esc(ls.join(', ')) || 'nada') + '. Hace falta una línea nueva adentro del ciclo, arriba del print: bpm = bpm + 4.' };
          },
          done: { en: 'A number nudged a little on every pass of a loop: this is the shape of every training run. In Mach 1 the number will be a weight, and the nudge will come from the data.', es: 'Un número que se mueve un poco en cada vuelta de un ciclo: esta es la forma de todo entrenamiento. En Mach 1 el número va a ser un peso, y el empujón va a salir de los datos.' } }
      ]
    },

    deep: {
      mins: 5,
      body: [
        { h: { en: 'the maths', es: 'las matemáticas' } },
        { p: { en: 'Read Σ as “for”. The formula below says: start at 0, add every item, then divide by how many there are. It is the mean() you completed in the code step, in one line of maths.', es: 'Lee Σ como “for”. La fórmula de abajo dice: empieza en 0, suma cada elemento y luego divide entre cuántos hay. Es la función mean() que completaste en el paso de código, en una línea de matemáticas.' } },
        { formula: 'x̄ = (x₀ + x₁ + … + xₙ₋₁) / n', tex: '\\bar{x} = \\frac{1}{n}\\sum_{i=0}^{n-1} x_i', legend: [
          ['x̄', { en: '“x bar”, the mean of the list', es: '“x barra”, la media de la lista' }],
          ['Σ', { en: 'add up what follows, once for each i from 0 to n − 1', es: 'suma lo que sigue, una vez por cada i de 0 a n − 1' }],
          ['xᵢ', { en: 'the item at position i', es: 'el elemento en la posición i' }],
          ['n', { en: 'the number of items', es: 'el número de elementos' }]
        ] },
        { p: { en: 'Many formulas in machine learning have this shape. The loss you will meet in Mach 1 is a mean of errors: one Σ, so one loop.', es: 'Muchas fórmulas de machine learning tienen esta forma. La loss que vas a conocer en Mach 1 es una media de errores: una Σ, o sea un ciclo.' } },
        { fig: totalFig, aria: { en: 'The running total after each pass of the loop over the five tempos: 0, 92, 196, 324, 464, 600', es: 'El total acumulado después de cada vuelta del ciclo sobre los cinco tempos: 0, 92, 196, 324, 464, 600' },
          cap: { en: 'The name total after each pass. It never starts over: every pass picks up where the last one stopped. A training run draws the same kind of staircase, going down: the error after each step.', es: 'El nombre total después de cada vuelta. Nunca vuelve a empezar: cada vuelta retoma donde se quedó la anterior. Un entrenamiento dibuja el mismo tipo de escalera, hacia abajo: el error después de cada paso.' } },
        { h: { en: 'in a real library', es: 'en una librería real' } },
        { p: { en: 'Training a neural network in PyTorch is two loops, one inside the other. The outer one repeats the whole dataset several times. The inner one walks through it a batch (a handful of examples) at a time and adjusts the model after each one.', es: 'Entrenar una red neuronal en PyTorch son dos ciclos, uno adentro del otro. El de afuera repite todo el conjunto de datos varias veces. El de adentro lo recorre por batches (puñados de ejemplos) y ajusta el modelo después de cada uno.' } },
        { code: 'for epoch in range(10):              # 10 trips through the whole dataset\n    for X, y in loader:              # one batch at a time\n        pred = model(X)              # the model\'s guesses\n        loss = loss_fn(pred, y)      # how wrong they are\n        loss.backward()              # who is to blame\n        optimizer.step()             # nudge every weight\n        optimizer.zero_grad()        # clear the notes for the next batch',
          lens: {
            epoch: { t: 'epoch', d: { en: 'One full trip through the dataset. Here the name is just the loop’s counter.', es: 'Una vuelta completa al conjunto de datos. Aquí el nombre es solo el contador del ciclo.' } },
            loader: { t: 'loader', d: { en: 'Hands out the dataset one batch at a time. The for loop takes the batches in order.', es: 'Reparte el conjunto de datos por batches. El ciclo for toma los batches en orden.' } },
            X: { t: 'X', d: { en: 'The inputs of one batch: a table, one row per example.', es: 'Las entradas de un batch: una tabla, una fila por ejemplo.' } },
            y: { t: 'y', d: { en: 'The right answers for that batch.', es: 'Las respuestas correctas de ese batch.' } },
            model: { t: 'model(X)', d: { en: 'Calls the model like any function: inputs go in, guesses come out.', es: 'Llama al modelo como a cualquier función: entran las entradas y salen sus respuestas.' } },
            loss_fn: { t: 'loss_fn(pred, y)', d: { en: 'A function that measures how far the guesses are from the right answers. Mach 1.', es: 'Una función que mide qué tan lejos están las respuestas de las correctas. Mach 1.' } },
            backward: { t: '.backward()', d: { en: 'Works out how much each weight contributed to the error. Mach 2.', es: 'Calcula cuánto contribuyó cada peso al error. Mach 2.' } },
            zero_grad: { t: '.zero_grad()', d: { en: 'Clears what backward() computed, so the next batch starts clean.', es: 'Borra lo que calculó backward(), para que el siguiente batch empiece limpio.' } }
          } },
        { p: { en: 'Seven lines, and you can already read the two of them that matter most. Each of the others gets its own lesson, and you will write this loop yourself in Mach 2.', es: 'Siete líneas, y ya puedes leer las dos que más importan. Cada una de las otras tiene su propia lección, y este ciclo lo vas a escribir tú en Mach 2.' } },
        { h: { en: 'where it breaks', es: 'dónde se rompe' } },
        { p: { en: 'Hand mean() an empty list and the loop runs zero times. total stays 0, len(xs) is 0, and the division stops the program with a ZeroDivisionError. A loop that might get nothing needs a plan for nothing.', es: 'Pásale a mean() una lista vacía y el ciclo corre cero veces. total se queda en 0, len(xs) es 0, y la división detiene el programa con un ZeroDivisionError. Un ciclo que puede recibir nada necesita un plan para nada.' } },
        { p: { en: 'The other limit is speed. A Python loop handles one item at a time, and with millions of numbers that gets slow. NumPy and PyTorch run the same loop inside the library, in compiled code. You write <code>x.mean()</code> and never see the for. It is still there.', es: 'El otro límite es la velocidad. Un ciclo de Python atiende un elemento a la vez, y con millones de números eso se vuelve lento. NumPy y PyTorch corren el mismo ciclo adentro de la librería, en código compilado. Tú escribes <code>x.mean()</code> y nunca ves el for. Ahí sigue.' } },
        { h: { en: 'read the source', es: 'lee la fuente' } },
        { src: [
          { t: 'The Python Tutorial · 4.2 for Statements', u: 'https://docs.python.org/3/tutorial/controlflow.html#for-statements', n: { en: 'free; 4.3 covers range() and 4.8 functions', es: 'gratis; 4.3 cubre range() y 4.8 las funciones' } },
          { t: 'PyTorch Tutorials · Optimizing Model Parameters', u: 'https://docs.pytorch.org/tutorials/beginner/basics/optimization_tutorial.html', n: { en: 'the training loop above, in full', es: 'el ciclo de entrenamiento de arriba, completo' } },
          { t: 'NumPy · What is NumPy?', u: 'https://numpy.org/doc/stable/user/whatisnumpy.html', n: { en: 'why the hidden loop is fast', es: 'por qué el ciclo escondido es rápido' } }
        ] }
      ],
      check: [
        { id: 'd1',
          q: { en: 'mean(xs) adds up xs in a loop and returns <code>total / len(xs)</code>. What happens with <code>mean([])</code>?', es: 'mean(xs) suma xs en un ciclo y devuelve <code>total / len(xs)</code>. ¿Qué pasa con <code>mean([])</code>?' },
          o: [{ en: 'It returns 0, because nothing was added', es: 'Devuelve 0, porque no se sumó nada' }, { en: 'It stops with a ZeroDivisionError', es: 'Se detiene con un ZeroDivisionError' }, { en: 'The loop stops the program, because it has nothing to walk through', es: 'El ciclo detiene el programa, porque no tiene nada que recorrer' }], a: 1,
          w: { en: 'A loop over an empty list is fine: it runs zero times and total stays 0. The trouble is the next line, 0 / 0.', es: 'Un ciclo sobre una lista vacía no tiene problema: corre cero veces y total se queda en 0. El problema es la línea siguiente, 0 / 0.' },
          n: [{ en: 'total is 0, but it still gets divided by len(xs), which is also 0.', es: 'total es 0, pero todavía se divide entre len(xs), que también es 0.' }, null, { en: 'An empty loop is not an error. It simply makes no passes.', es: 'Un ciclo vacío no es un error. Simplemente no da ninguna vuelta.' }] },
        { id: 'd2',
          q: { en: 'An outer loop runs <code>for epoch in range(3)</code>. Inside it, an inner loop goes over 4 batches and nudges the weights once per batch. How many nudges in total?', es: 'Un ciclo exterior corre <code>for epoch in range(3)</code>. Adentro, un ciclo interior recorre 4 batches y ajusta los pesos una vez por batch. ¿Cuántos ajustes hay en total?' },
          o: ['7', '12', '4'], a: 1,
          w: { en: 'The inner loop makes its 4 passes again on each of the 3 outer passes: 3 × 4.', es: 'El ciclo interior da sus 4 vueltas otra vez en cada una de las 3 vueltas exteriores: 3 × 4.' },
          n: [{ en: 'Nested loops multiply. They would add only if one ran after the other.', es: 'Los ciclos anidados se multiplican. Solo se sumarían si uno corriera después del otro.' }, null, { en: 'That is one epoch. The outer loop repeats it three times.', es: 'Eso es un solo epoch. El ciclo exterior lo repite tres veces.' }] }
      ]
    },

    lore: [
      { id: 'sigma', yr: '1755', u: 'https://arxiv.org/pdf/1207.0152',
        t: { en: 'The Σ sign for “add all of these up” was introduced by Leonhard Euler in 1755, in his book Institutiones calculi differentialis. Two centuries later the for loop did the same job for programs.', es: 'El signo Σ para “suma todo esto” lo introdujo Leonhard Euler en 1755, en su libro Institutiones calculi differentialis. Dos siglos después, el ciclo for hizo el mismo trabajo para los programas.' } },
      { id: 'lovelace', yr: '1843', u: 'https://en.wikipedia.org/wiki/Note_G',
        t: { en: 'In 1843 Ada Lovelace published notes on Charles Babbage’s Analytical Engine, a computer that was designed and never built. One note points out that a group of instructions can be run again and again without being written out each time: the idea behind every loop. Her last note, G, is a full program for computing Bernoulli numbers.', es: 'En 1843, Ada Lovelace publicó notas sobre la Máquina Analítica de Charles Babbage, una computadora que se diseñó y nunca se construyó. Una nota señala que un grupo de instrucciones se puede correr una y otra vez sin escribirlo cada vez: la idea detrás de todo ciclo. Su última nota, la G, es un programa completo para calcular números de Bernoulli.' } },
      { id: 'wheeler', yr: '1951', u: 'https://en.wikipedia.org/wiki/David_Wheeler_(computer_scientist)',
        t: { en: 'Functions began as “subroutines”. Maurice Wilkes, David Wheeler and Stanley Gill are credited with inventing them around 1951 for the EDSAC computer in Cambridge, and they described the idea that year in the first book on programming. The instruction that jumped into a subroutine became known as the Wheeler Jump.', es: 'Las funciones empezaron como “subrutinas”. A Maurice Wilkes, David Wheeler y Stanley Gill se les atribuye haberlas inventado alrededor de 1951 para la computadora EDSAC, en Cambridge, y ese año describieron la idea en el primer libro de programación. La instrucción que saltaba a una subrutina se conoció como el Wheeler Jump.' } }
    ],

    wrap: {
      q: { en: 'In one line, in your own words: what does a loop do, and why put it inside a function?', es: 'En una línea, con tus palabras: ¿qué hace un ciclo y para qué meterlo en una función?' },
      line: { en: 'A loop runs the same lines once per item while a name carries the running result; a function gives that work a name, so it can run again on any data.', es: 'Un ciclo corre las mismas líneas una vez por elemento mientras un nombre lleva el resultado acumulado; una función le pone nombre a ese trabajo, para que pueda correr otra vez con cualquier dato.' }
    }
  });
})();
