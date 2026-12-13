// core.js — the E namespace: helpers, the two languages, pixel sprites.
(function () {
  'use strict';
  const E = (window.E = {});

  E.$ = (s, r) => (r || document).querySelector(s);
  E.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  E.css = (k) => getComputedStyle(document.documentElement).getPropertyValue(k).trim();
  E.esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  E.el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

  // Numbers shown to the learner: fixed decimals, a real minus sign, no "-0.00".
  E.f = (v, d = 2) => {
    if (!isFinite(v) || Math.abs(v) > 99999) return '∞';
    const s = v.toFixed(d);
    return (s.replace(/0|\.|-/g, '') === '' ? s.replace('-', '') : s).replace('-', '−');
  };

  // Days are local calendar days written YYYY-MM-DD, so they sort as text.
  E.day = (d) => { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  E.addDays = (day, n) => { const [y, m, d] = day.split('-').map(Number); return E.day(new Date(y, m - 1, d + n)); };
  E.daysBetween = (a, b) => { const p = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); }; return Math.round((p(b) - p(a)) / 864e5); };

  /* ---------- two languages ---------- */
  // Every piece of content is {en, es}. E.t picks the one for the current language.
  E.lang = 'en';
  E.t = (x) => (x == null ? '' : typeof x === 'string' ? x : x[E.lang] != null ? x[E.lang] : x.en);

  // Interface strings. Lesson content lives in js/worlds/.
  E.S = {
    nav_map: { en: 'map', es: 'mapa' }, nav_review: { en: 'review', es: 'repaso' }, nav_codex: { en: 'codex', es: 'códice' },
    nav_gym: { en: 'python', es: 'python' }, nav_settings: { en: 'settings', es: 'ajustes' },
    lessons: { en: 'lessons in this Mach', es: 'lecciones de este Mach' }, weeks: { en: 'wk', es: 'sem' },
    crt: { en: 'CRT scanlines', es: 'líneas de CRT' },
    set_view_help: { en: 'Easy mode adds a plain-words version to every “name it” step. Code Lens explains any underlined word in a code block.', es: 'El modo fácil agrega una versión en palabras simples a cada paso “ponle nombre”. Code Lens explica cualquier palabra subrayada en un bloque de código.' },
    sync_off_s: { en: 'this browser', es: 'este navegador' }, sync_ok_s: { en: 'GitHub', es: 'GitHub' }, sync_busy_s: { en: 'saving…', es: 'guardando…' }, sync_offline_s: { en: 'offline', es: 'sin conexión' },
    sync_auth_s: { en: 'token rejected', es: 'token rechazado' }, sync_nf_s: { en: 'repo not found', es: 'repo no encontrado' }, sync_err_s: { en: 'not saved to GitHub', es: 'sin guardar en GitHub' },
    easy: { en: 'easy mode', es: 'modo fácil' }, lens: { en: 'code lens', es: 'code lens' },
    tag: { en: 'Train your own models, one Mach at a time.', es: 'Entrena tus propios modelos, un Mach a la vez.' },
    start: { en: 'PRESS START', es: 'PULSA START' }, cont: { en: 'CONTINUE', es: 'CONTINUAR' },
    boomtest: { en: 'Test the sonic boom', es: 'Probar el estampido sónico' },
    tfoot: { en: 'Mach {0} · lesson {1} of {2} · {3} XP', es: 'Mach {0} · lección {1} de {2} · {3} XP' },
    tfoot_review: { en: '{0} review questions are due first', es: 'Primero hay {0} preguntas de repaso pendientes' },
    tfoot_done: { en: 'Every lesson built so far is done · {0} XP', es: 'Ya terminaste todas las lecciones construidas · {0} XP' },
    week_goal: { en: 'this week: {0} of 4 sessions', es: 'esta semana: {0} de 4 sesiones' },
    streak_t: { en: 'Weeks in a row with 4 or more sessions. This week: {0} of 4.', es: 'Semanas seguidas con 4 sesiones o más. Esta semana: {0} de 4.' },
    steps: [
      { en: 'hook', es: 'gancho' }, { en: 'predict', es: 'predice' }, { en: 'play', es: 'juega' }, { en: 'name it', es: 'ponle nombre' },
      { en: 'check', es: 'comprueba' }, { en: 'do', es: 'hazlo' }, { en: 'go deep', es: 'a fondo' }, { en: 'lore', es: 'lore' }, { en: 'wrap', es: 'cierre' }
    ],
    b_continue: { en: 'Continue', es: 'Continuar' }, b_predict: { en: 'Make your prediction', es: 'Haz tu predicción' },
    locked_in: { en: 'locked in', es: 'registrada' },
    you_predicted: { en: 'You predicted: “{0}” Test it below.', es: 'Tu predicción: “{0}” Compruébala abajo.' },
    pred_vs: { en: 'Your prediction', es: 'Tu predicción' }, pred_what: { en: 'What happened', es: 'Qué pasó' },
    pred_hit: { en: 'Good call.', es: 'Bien visto.' }, pred_miss: { en: 'Not what happened, and that is useful: a wrong guess you check sticks better than a right answer you were handed.', es: 'No fue lo que pasó, y eso sirve: una predicción equivocada que compruebas se te queda mejor que una respuesta correcta que te regalan.' },
    goal_done: { en: 'goal reached · +{0} XP', es: 'meta lograda · +{0} XP' },
    key_h: { en: 'key idea', es: 'idea clave' }, easy_h: { en: 'easy mode', es: 'modo fácil' }, warn_h: { en: 'common error', es: 'error común' },
    q_of: { en: '{0}/{1}', es: '{0}/{1}' }, right: { en: 'Correct.', es: 'Correcto.' }, wrong: { en: 'Not this one.', es: 'Esta no.' },
    try_again: { en: 'Try another option.', es: 'Prueba otra opción.' }, b_next: { en: 'Next question', es: 'Siguiente pregunta' },
    first_try: { en: 'first try · +{0} XP', es: 'a la primera · +{0} XP' },
    lens_hint: { en: 'hover or tap any underlined word', es: 'pasa el cursor o toca las palabras subrayadas' },
    b_run: { en: 'Run', es: 'Correr' }, b_reset_code: { en: 'Reset code', es: 'Restaurar código' }, running: { en: 'running…', es: 'corriendo…' },
    py_loading: { en: 'Loading Python (about 1 MB, first time only)…', es: 'Cargando Python (cerca de 1 MB, solo la primera vez)…' },
    py_fail: { en: 'Python could not load. Check your connection and run it again.', es: 'No se pudo cargar Python. Revisa tu conexión y vuelve a correrlo.' },
    b_skip: { en: 'Skip this step for now', es: 'Saltar este paso por ahora' },
    out_h: { en: 'output', es: 'salida' }, out_empty: { en: '(nothing printed yet)', es: '(todavía no imprime nada)' },
    do_ok: { en: 'That is it.', es: 'Eso es.' }, do_no: { en: 'Not yet.', es: 'Todavía no.' },
    do_xp: { en: 'code done · +{0} XP', es: 'código listo · +{0} XP' },
    deep_r: { en: '{0} min · optional', es: '{0} min · opcional' },
    deep_ask: { en: 'The full version: the real maths, real library code, and where this idea breaks. Needed for the third star. You can read it now or bank it and come back.', es: 'La versión completa: las matemáticas reales, código de una librería real y dónde se rompe esta idea. Hace falta para la tercera estrella. Puedes leerla ahora o guardarla y volver después.' },
    b_deep_now: { en: 'Read it now', es: 'Leerla ahora' }, b_deep_bank: { en: 'Bank it for later', es: 'Guardarla para después' },
    deep_banked: { en: 'banked', es: 'guardada' }, deep_done: { en: 'done', es: 'hecha' },
    src_h: { en: 'read the source', es: 'lee la fuente' },
    lore_r: { en: '{0} added to the codex', es: '{0} al códice' }, card: { en: 'card', es: 'carta' }, cards: { en: 'cards', es: 'cartas' },
    wrap_ph: { en: 'One line, your own words', es: 'Una línea, con tus palabras' }, b_save_line: { en: 'Save my line', es: 'Guardar mi línea' },
    wrap_short: { en: 'Write a full sentence (at least 12 characters).', es: 'Escribe una oración completa (al menos 12 caracteres).' },
    wrap_yours: { en: 'yours', es: 'la tuya' }, wrap_ours: { en: 'ours', es: 'la nuestra' },
    b_finish: { en: 'Finish lesson', es: 'Terminar lección' },
    done_h: { en: 'Lesson complete', es: 'Lección completa' },
    done_xp: { en: '{0} XP earned in this lesson (of {1})', es: '{0} XP ganados en esta lección (de {1})' },
    done_review: { en: 'Its {0} questions come back in tomorrow’s review.', es: 'Sus {0} preguntas regresan en el repaso de mañana.' },
    done_deep: { en: 'The deep part is banked. Reading it later still counts.', es: 'La parte a fondo quedó guardada. Leerla después también cuenta.' },
    b_next_lesson: { en: 'Next lesson', es: 'Siguiente lección' }, b_to_map: { en: 'Back to the map', es: 'Volver al mapa' },
    next_soon: { en: 'Next up: {0}. It is not built yet.', es: 'Sigue: {0}. Todavía no está construida.' },
    st_next: { en: 'next: {0}', es: 'sigue: {0}' }, st_done: { en: 'lesson complete', es: 'lección completa' },
    est: { en: 'about {0} min', es: 'unos {0} min' },
    map_h: { en: 'Flight map', es: 'Mapa de vuelo' },
    map_lead: { en: 'Eleven worlds, Mach 0 to Mach 10. Each ends with a boss lab: a model you build and keep.', es: 'Once mundos, de Mach 0 a Mach 10. Cada uno termina con un boss lab: un modelo que construyes y te quedas.' },
    soon: { en: 'not built yet', es: 'aún no construida' }, locked: { en: 'locked', es: 'bloqueada' }, open: { en: 'open', es: 'abierta' }, inprog: { en: 'step {0}/9', es: 'paso {0}/9' },
    boss: { en: 'boss lab', es: 'boss lab' },
    stars_help: { en: '★ lesson completed · ★★ its questions passed in review a week later · ★★★ deep part done and used in the boss lab', es: '★ lección completa · ★★ sus preguntas aprobadas en el repaso una semana después · ★★★ parte a fondo hecha y usada en el boss lab' },
    rev_h: { en: 'Review', es: 'Repaso' },
    rev_lead: { en: 'Old questions, mixed across lessons, spaced further apart each time you get them right.', es: 'Preguntas anteriores, mezcladas entre lecciones y cada vez más espaciadas cuando las aciertas.' },
    rev_none: { en: 'Nothing is due today. Questions arrive the day after you finish a lesson.', es: 'Hoy no hay nada pendiente. Las preguntas llegan al día siguiente de terminar una lección.' },
    rev_next: { en: 'Next ones due: {0}.', es: 'Las siguientes vencen: {0}.' },
    rev_done: { en: 'Review done: {0} of {1} on the first try · +{2} XP', es: 'Repaso listo: {0} de {1} a la primera · +{2} XP' },
    rev_from: { en: 'from {0}', es: 'de {0}' },
    codex_h: { en: 'Codex', es: 'Códice' },
    codex_lead: { en: 'How machine learning came to be, one card per lesson step. Cards are checked against sources before they ship.', es: 'Cómo nació el machine learning, una carta por paso de lección. Cada carta se verifica con fuentes antes de publicarse.' },
    codex_none: { en: 'No cards yet. They appear at step 8 of each lesson.', es: 'Todavía no hay cartas. Aparecen en el paso 8 de cada lección.' },
    codex_count: { en: '{0} of {1} cards found', es: '{0} de {1} cartas encontradas' },
    gym_h: { en: 'Python gym', es: 'Gimnasio de Python' },
    gym_lead: { en: 'Every Python word the lessons have used so far. The same notes appear when you hover code with Code Lens on.', es: 'Todas las palabras de Python que han usado las lecciones hasta ahora. Las mismas notas aparecen al pasar el cursor por el código con Code Lens activado.' },
    gym_seen: { en: 'met in a lesson', es: 'ya la viste' }, gym_new: { en: 'coming up', es: 'por venir' },
    set_h: { en: 'Settings', es: 'Ajustes' },
    set_lang: { en: 'Language', es: 'Idioma' }, set_view: { en: 'Display', es: 'Pantalla' },
    set_save_h: { en: 'Saving', es: 'Guardado' },
    set_save_lead: { en: 'Progress is always kept in this browser. Connect a private GitHub repo and it is also saved there, so clearing the browser or changing computer loses nothing.', es: 'El progreso siempre se guarda en este navegador. Si conectas un repositorio privado de GitHub también se guarda ahí, así que borrar el navegador o cambiar de computadora no pierde nada.' },
    set_owner: { en: 'GitHub user or organisation', es: 'Usuario u organización de GitHub' }, set_repo: { en: 'Private repository', es: 'Repositorio privado' },
    set_path: { en: 'File', es: 'Archivo' }, set_token: { en: 'Access token (stays in this browser, never sent anywhere but GitHub)', es: 'Token de acceso (se queda en este navegador; solo se envía a GitHub)' },
    set_token_help: { en: 'Create it at <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">github.com/settings/personal-access-tokens/new</a> (GitHub → Settings → Developer settings → Fine-grained tokens). Repository access: only the private repo. Permissions: Contents, read and write. Nothing else. The same token works on every device.', es: 'Créalo en <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">github.com/settings/personal-access-tokens/new</a> (GitHub → Settings → Developer settings → Fine-grained tokens). Repository access: solo el repositorio privado. Permissions: Contents, read and write. Nada más. El mismo token sirve en todos tus dispositivos.' },
    set_token_saved: { en: 'a token is saved in this browser', es: 'hay un token guardado en este navegador' },
    b_connect: { en: 'Save and connect', es: 'Guardar y conectar' }, b_sync: { en: 'Sync now', es: 'Sincronizar ahora' }, b_forget: { en: 'Forget token', es: 'Olvidar token' },
    set_file_h: { en: 'Backup file', es: 'Archivo de respaldo' },
    b_export: { en: 'Download progress', es: 'Descargar progreso' }, b_import: { en: 'Load a progress file', es: 'Cargar un archivo de progreso' },
    b_copy: { en: 'Copy progress as text', es: 'Copiar progreso como texto' }, copied: { en: 'progress copied', es: 'progreso copiado' },
    copy_help: { en: 'If the download is blocked where you are viewing this, copy the text and paste it into a file ending in .json. That file loads back with the last button.', es: 'Si la descarga está bloqueada donde estás viendo esto, copia el texto y pégalo en un archivo que termine en .json. Ese archivo se vuelve a cargar con el último botón.' },
    import_ok: { en: 'progress file merged', es: 'archivo de progreso combinado' }, import_bad: { en: 'That file is not a Mach Learn progress file.', es: 'Ese archivo no es un progreso de Mach Learn.' },
    set_reset_h: { en: 'Start over', es: 'Empezar de cero' }, b_reset: { en: 'Erase all progress', es: 'Borrar todo el progreso' },
    b_reset2: { en: 'Yes, erase it here and in the connected repo', es: 'Sí, bórralo aquí y en el repositorio conectado' }, reset_ok: { en: 'progress erased', es: 'progreso borrado' },
    sync_off: { en: 'saved in this browser only', es: 'guardado solo en este navegador' }, sync_ok: { en: 'saved to GitHub', es: 'guardado en GitHub' },
    sync_busy: { en: 'saving…', es: 'guardando…' }, sync_offline: { en: 'offline · will sync later', es: 'sin conexión · se sincroniza después' },
    sync_auth: { en: 'GitHub rejected the token', es: 'GitHub rechazó el token' }, sync_nf: { en: 'repository not found', es: 'no se encontró el repositorio' },
    sync_err: { en: 'could not reach GitHub', es: 'no se pudo conectar con GitHub' },
    sync_ok_c: { en: 'saved in Claude', es: 'guardado en Claude' }, sync_ok_c_s: { en: 'Claude', es: 'Claude' },
    sync_err_c: { en: 'could not save to Claude', es: 'no se pudo guardar en Claude' }, sync_err_c_s: { en: 'not saved', es: 'sin guardar' },
    set_save_claude: { en: 'This copy runs inside Claude. Progress is saved to this page’s own storage under your Claude account, so it survives a cleared browser and follows you to any device where you open this page in Claude.', es: 'Esta copia corre dentro de Claude. El progreso se guarda en el almacenamiento propio de esta página, bajo tu cuenta de Claude, así que sobrevive a un navegador borrado y te sigue a cualquier dispositivo donde abras esta página en Claude.' },
    set_save_claude_gh: { en: 'A page inside Claude is not allowed to contact GitHub, so saving to a repository only works from the app’s own web address.', es: 'Una página dentro de Claude no tiene permitido conectarse a GitHub, así que guardar en un repositorio solo funciona desde la dirección web propia de la app.' },
    set_app_h: { en: 'Install as an app', es: 'Instalar como app' }, b_install: { en: 'Install', es: 'Instalar' },
    set_app_t: { en: 'On a computer, use the install button of your browser: in Chrome and Edge it sits in the address bar; in Safari it is File → Add to Dock. On a phone, open the share or ⋮ menu and choose “Add to Home Screen”. The app then opens in its own window and its pages work offline; progress is saved to GitHub when you are back online.', es: 'En computadora, usa el botón de instalar de tu navegador: en Chrome y Edge está en la barra de direcciones; en Safari es Archivo → Agregar al Dock. En el teléfono, abre el menú de compartir o ⋮ y elige “Agregar a pantalla de inicio”. La app abre en su propia ventana y sus páginas funcionan sin conexión; el progreso se guarda en GitHub cuando vuelves a tener internet.' },
    math_q: { en: 'Show formulas as', es: 'Mostrar las fórmulas como' },
    math_typeset: { en: 'math notation', es: 'notación matemática' }, math_line: { en: 'one line, like code', es: 'una línea, como código' }, math_both: { en: 'both', es: 'ambas' },
    math_help: { en: 'Change it any time in Settings → Formulas.', es: 'Cámbialo cuando quieras en Ajustes → Fórmulas.' },
    math_line_label: { en: 'on one line', es: 'en una línea' },
    set_math: { en: 'Formulas', es: 'Fórmulas' },
    set_math_help: { en: 'Math notation is how a textbook writes it, with fractions stacked. One line is how you would type it in code. Every formula in the course follows this choice.', es: 'La notación matemática es como la escribe un libro de texto, con las fracciones apiladas. Una línea es como la escribirías en código. Todas las fórmulas del curso siguen esta elección.' },
    how_h: { en: 'how this lab works', es: 'cómo funciona este laboratorio' },
    note_saved: { en: 'saved', es: 'guardado' },
    miss: { en: 'Still missing: {0}', es: 'Todavía falta: {0}' }, miss_token: { en: 'Access token', es: 'Token de acceso' },
    sync_last: { en: 'last saved {0}', es: 'último guardado {0}' },
    nf_h: { en: 'Nothing here', es: 'Aquí no hay nada' }, nf_t: { en: 'That page does not exist.', es: 'Esa página no existe.' },
    boom_sub: { en: 'SOUND BARRIER BROKEN', es: 'BARRERA DEL SONIDO ROTA' }
  };
  E.s = function (key) { let s = E.t(E.S[key]); for (let i = 1; i < arguments.length; i++) s = s.split('{' + (i - 1) + '}').join(arguments[i]); return s; };

  /* ---------- pixel sprites ---------- */
  E.px = (rows, color, size) => {
    const h = rows.length, w = rows[0].length; let r = '';
    rows.forEach((row, y) => { for (let x = 0; x < w; x++) if (row[x] === '#') r += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>'; });
    return '<svg class="px" viewBox="0 0 ' + w + ' ' + h + '" width="' + w * size + '" height="' + h * size + '" fill="' + color + '" aria-hidden="true">' + r + '</svg>';
  };
  E.spr = (name, color, size) => E.px(SPRITES.grid[name], color || 'currentColor', size || 2);
  E.hawkSrc = (kind) => 'data:image/png;base64,' + SPRITES[kind].b64;
  E.hawk = (kind, k) => { const s = SPRITES[kind]; return '<img class="pximg" alt="" width="' + s.w * k + '" height="' + s.h * k + '" src="' + E.hawkSrc(kind) + '">'; };
  E.stars = (n, size) => [0, 1, 2].map((i) => E.spr('star', E.css(i < n ? '--amber' : '--line2'), size || 2)).join(' ');
})();
