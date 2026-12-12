// course.js — the roadmap (Mach 0 to 10) and the lesson registry.
// A lesson listed here without a registered E.lesson() shows as "not built yet".
(function () {
  'use strict';
  const E = window.E, L = (id, en, es) => ({ id, title: { en, es } });

  E.machs = [
    { n: 0, title: { en: 'First win', es: 'Primera victoria' },
      boss: { en: 'A classifier trained from your webcam', es: 'Un clasificador entrenado con tu webcam' },
      lessons: [
        L('m0-1', 'What a model is', 'Qué es un modelo'),
        L('m0-2', 'Python: names and lists', 'Python: nombres y listas'),
        L('m0-3', 'Python: loops and functions', 'Python: ciclos y funciones'),
        L('m0-4', 'Teach it to see', 'Enséñale a ver'),
        L('m0-5', 'A taste of what is coming', 'Una probada de lo que viene'),
        L('m0-6', 'Set up your Mac', 'Prepara tu Mac')
      ] },
    { n: 1, title: { en: 'What learning is', es: 'Qué es aprender' },
      boss: { en: 'Fit a real dataset and explain every curve', es: 'Ajusta un conjunto de datos real y explica cada curva' },
      lessons: [
        L('m1-1', 'Data as numbers', 'Datos como números'),
        L('m1-2', 'A model is a function with knobs', 'Un modelo es una función con perillas'),
        L('m1-3', 'Loss: how wrong is it?', 'Loss: ¿qué tan mal está?'),
        L('m1-4', 'Gradient descent by hand', 'Descenso de gradiente a mano'),
        L('m1-5', 'The learning rate', 'El learning rate'),
        L('m1-6', 'Train, validation, test', 'Train, validation, test'),
        L('m1-7', 'Overfitting', 'Overfitting')
      ] },
    { n: 2, title: { en: 'Neural networks from scratch', es: 'Redes neuronales desde cero' }, boss: { en: 'A digit recognizer you can draw on', es: 'Un reconocedor de dígitos sobre el que puedes dibujar' }, lessons: [] },
    { n: 3, title: { en: 'Training craft', es: 'El oficio de entrenar' }, boss: { en: 'Diagnose and fix five broken training runs', es: 'Diagnostica y arregla cinco entrenamientos rotos' }, lessons: [] },
    { n: 4, title: { en: 'Vision', es: 'Visión' }, boss: { en: 'A shot-type classifier on your own footage frames', es: 'Un clasificador de tipos de plano con cuadros de tu propio material' }, lessons: [] },
    { n: 5, title: { en: 'Sequences and Transformers', es: 'Secuencias y Transformers' }, boss: { en: 'A tiny GPT trained on your own text', es: 'Un GPT diminuto entrenado con tu propio texto' }, lessons: [] },
    { n: 6, title: { en: 'Multimodal', es: 'Multimodal' }, boss: { en: 'A search engine for your own footage: type a description, get the shots', es: 'Un buscador para tu propio material: escribes una descripción y te da los planos' }, lessons: [] },
    { n: 7, title: { en: 'Generative media', es: 'Medios generativos' }, boss: { en: 'Fine-tune an image model on a visual style of yours and generate a consistent set', es: 'Haz fine-tune de un modelo de imagen con un estilo visual tuyo y genera un set consistente' }, lessons: [] },
    { n: 8, title: { en: 'LLMs in practice', es: 'LLMs en la práctica' }, boss: { en: 'A LoRA fine-tune of a small model to your writing style, running locally', es: 'Un fine-tune con LoRA de un modelo pequeño a tu estilo de escritura, corriendo en local' }, lessons: [] },
    { n: 9, title: { en: 'Sound', es: 'Sonido' }, boss: { en: 'A speech/music/silence detector or instrument tagger on your own audio', es: 'Un detector de voz/música/silencio o etiquetador de instrumentos con tu propio audio' }, lessons: [] },
    { n: 10, title: { en: 'Ship it', es: 'A producción' }, boss: { en: 'Capstone: a tool for your own workflow', es: 'Proyecto final: una herramienta para tu propio flujo de trabajo' }, lessons: [] }
  ];

  E.lessons = {};
  // Register a lesson. See CLAUDE.md for the shape every lesson must have.
  E.lesson = (def) => { E.lessons[def.id] = def; };

  E.order = () => E.machs.reduce((a, m) => a.concat(m.lessons.map((l) => Object.assign({ mach: m.n }, l))), []);
  E.built = (id) => !!E.lessons[id];
  E.machOf = (id) => E.machs.find((m) => m.lessons.some((l) => l.id === id));
  E.num = (id) => { const m = E.machOf(id); return m.n + '.' + (m.lessons.findIndex((l) => l.id === id) + 1); };
  // A lesson opens when it is built and every lesson before it is done.
  E.isOpen = (id) => { for (const l of E.order()) { if (l.id === id) return E.built(id); if (!E.peek(l.id).done) return false; } return false; };
  // The next lesson to play: the first one not done. null when everything listed is done.
  E.nextUp = () => E.order().find((l) => !E.peek(l.id).done) || null;
  E.machDone = (n) => { const m = E.machs[n]; return m.lessons.length > 0 && m.lessons.every((l) => E.peek(l.id).done); };
  E.currentMach = () => { const n = E.nextUp(); return n ? n.mach : E.machs.findIndex((m) => !m.lessons.length); };

  /* ---------- review bank ---------- */
  const BOXES = [1, 3, 7, 21, 60]; // days until a question comes back, by how many times in a row it was answered right
  E.findQ = (qid) => { const [lid, k] = qid.split(':'); const l = E.lessons[lid]; if (!l) return null; return (l.check || []).concat((l.deep && l.deep.check) || []).find((q) => q.id === k) || null; };
  E.bankAdd = (lid, q) => { const id = lid + ':' + q.id; if (!E.state.bank[id]) E.state.bank[id] = { l: lid, box: 0, due: E.addDays(E.day(), 1), t: new Date().toISOString() }; };
  E.due = () => { const d = E.day(); return Object.keys(E.state.bank).filter((id) => E.state.bank[id].due <= d && E.findQ(id)); };
  E.bankAnswer = (id, firstTry) => {
    const b = E.state.bank[id], p = E.peek(b.l), d = E.day();
    if (firstTry) { if (p.doneAt && E.daysBetween(p.doneAt, d) >= 7) b.late = true; b.box = Math.min(b.box + 1, BOXES.length - 1); } else b.box = 0;
    b.due = E.addDays(d, BOXES[b.box]); b.t = new Date().toISOString();
    // Second star: every check question of the lesson answered right, first try, a week or more after finishing it.
    const l = E.lessons[b.l];
    if (l && p.done && (l.check || []).every((q) => (E.state.bank[b.l + ':' + q.id] || {}).late)) E.prog(b.l).stars = Math.max(p.stars, 2);
  };
})();
