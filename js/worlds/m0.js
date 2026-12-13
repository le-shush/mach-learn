// worlds/m0.js — Mach 0 · First win.
// Lesson 0.1 follows the nine-step template in docs/METHOD.md. Facts in the lore cards
// were checked against the linked sources on 2026-12-12.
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
})();
