# Mach Learn — build guide

Read this file, `docs/METHOD.md` and `PROGRESS.md` before changing anything. This file
is the working procedure; `docs/METHOD.md` is the reasoning behind it.

## What this repo is

A static web app: a hands-on, gamified course on building and training ML models, in
English and Spanish. No build step, no framework, no server. `index.html` loads plain
scripts in order; everything hangs off one namespace, `window.E`.

```
index.html
css/app.css          look and feel (tokens at the top) · css/fonts.css · fonts/
vendor/              ECharts, served locally so the shell works offline
js/sprites.js        pixel art (hawk PNGs as base64, icon grids)
js/core.js           helpers, E.t / E.s (two languages), interface strings (E.S)
js/store.js          progress: browser copy + outside record (GitHub repo or Claude page database), merge, XP, streak
js/lens/python.js    Code Lens entries (also the content of the Python gym)
js/course.js         roadmap (E.machs), lesson registry (E.lesson), review bank
js/ui.js             toast, charts, E.code, E.py (Python via Skulpt), E.formula (KaTeX), E.quiz
js/boom.js           sonic boom
js/worlds/mN.js      lessons and labs of Mach N
js/views.js          screens: top bar, title, map, lesson renderer, review, codex, gym, settings
js/boot.js           router, service worker registration
js/diag.js           #diag: what works where this copy is running
sw.js · manifest.webmanifest · icons/    what makes the site installable and usable offline
tools/claude_copy.sh assembles the copy that is published as a page inside Claude
tools/merge_progress.js  merges two progress records the way the app does
tools/smoke.py       opens every page in a headless browser, fails on console errors
```

## Rules that do not bend

1. **This repo is public.** No personal data about any learner, no progress files, no
   access tokens, no private notes. Learner progress and working notes live in the
   private data repo. The GitHub token is typed by the learner into Settings and stays
   in that browser's storage (`machlearn.token`); never write it anywhere else.
2. **Every lesson uses the nine-step template** below. Do not add, drop or reorder steps.
3. **Every string the learner reads is `{en, es}`.** Technical terms stay in English in
   both languages, with the Spanish gloss on first use: `pesos (weights)`. Code,
   variable names and code comments are English only. Spanish is Mexican, informal "tú".
4. **Facts are checked before they ship.** Lore cards, dates, names, numbers and every
   link are verified against a source during the session that writes them. Record the
   date in the world file's header comment. If a fact cannot be verified, leave it out.
5. **Original explanations and visuals.** Teach from the sources listed in
   `docs/METHOD.md` §4; never copy their text, figures or exercises.
6. **Code budget:** at most two new code concepts per lesson, each with a Code Lens
   entry in `js/lens/python.js`.
7. **XP only for evidence:** lab goal reached, first-try answers, code that runs, the
   learner's own summary. Never for opening or reading something.
8. **No build step, no new dependency** without a line in `PROGRESS.md` saying why.
   Large libraries load on demand from `cdn.jsdelivr.net/npm/` (as Skulpt does).

## Lesson shape

A lesson is one call to `E.lesson({...})` in `js/worlds/mN.js`, plus its entry in
`E.machs` (`js/course.js`). Lesson `m0-1` is the reference implementation.

```js
E.lesson({
  id: 'm1-3', mins: 18,                       // id must match js/course.js
  title: {en, es},
  hook: {en, es},                             // 1. a question that creates curiosity. No answer yet.
  predict: { q, o: [{en,es} ×3], a: index,    // 2. a guess about the KEY idea, before any teaching.
             after: {en, es} },               //    shown after the lab: what actually happened.
  play: { intro: {en, es},                    // 3. goal-directed lab. One clear goal, checkable by code.
          how: [{en,es} ×2–4],                //    how to use the lab, one control per step (shown above it).
          mount(root, api) {} },              //    call api.goal() once when the goal is met (+20 XP).
                                              //    api.mem survives re-renders; api.done = goal met before.
  name: { key, easy,                          // 4. the idea in two sentences; easy-mode analogy;
          formula: 'html', tex: 'LaTeX',      //    the formula TWICE: on one line, and as LaTeX;
          legend: [['x', {en,es}], …],        //    EVERY symbol defined; common error.
          warn },
  check: [ { id: 'c1', q, o: [..], a,         // 5. exactly 3 questions on this lesson's idea.
             w: why-right,                    //    w explains the right answer;
             n: [why-not per wrong option] }  //    n explains each wrong option (null for the right one).
           ×3 ],
  do: { intro, lens: {name: {t, d}},          // 6. code ladder: read → predict → change one value →
        steps: [                              //    fill a blank → write a few lines.
          { kind: 'predict', title, code, ops: ['*'], q: {id,q,o,a,w,n}, runNote },
          { kind: 'edit', title, task, code, check(out, code) → true | {en,es}, done } ] },
                                              //    `edit` covers three rungs: change a value, fill a `____`
                                              //    blank, write lines under `#` comments. Apart from an unfilled
                                              //    blank, starter code must run without an error, and `check`
                                              //    answers each expected mistake with its own hint.
  deep: { mins: 5,                            // 7. optional, bankable. 300–500 words, in this order:
          body: [ {h}, {p}, {formula, tex, legend},// the maths (symbols defined) · ONE figure ·
                  {fig(el), aria, cap},       //    real library code · where it breaks ·
                  {code, lens}, {src: [{t,u,n}]} ],  // read the source (verified links).
          check: [q ×2] },                    //    two harder questions.
  lore: [ { id, yr: '1959', t: {en,es}, u } ],// 8. 1–3 verified cards ABOUT THIS CONCEPT, with source link.
  wrap: { q, line }                           // 9. learner writes one line; then sees ours.
});
```

Timing targets: hook 30 s · predict 30 s · play 3–4 min · name 2 min · check 2 min ·
do 3–5 min · deep 4–6 min · lore 1 min · wrap 1 min. A lesson is 17–22 minutes.

XP per lesson (paid automatically by the renderer): lab 20 · each check question first
try 10 · code 10 · each deep question first try 10 · wrap 10.

### Writing rules

- Plain words, short sentences, one idea per sentence. Define every term the first time.
- The predict question targets the single idea the lesson exists to teach. Wrong
  options are real misconceptions, never jokes.
- The lab has one goal the code can verify, shown as a checklist. After the goal, offer
  one "now try to break it" prompt.
- "Name it" comes after the lab, never before: experience first, vocabulary second.
- Lore sits after the check and is about the concept itself (how it came to be, who,
  when). No trivia unrelated to the idea.
- Easy mode is an analogy from everyday life, three to five sentences.
- Never give the answer to a check question inside its own wording.

### Formulas

Every formula is written twice: `formula` (one line, as you would type it in code; HTML
allowed for a superscript) and `tex` (LaTeX, typeset by KaTeX). The learner chooses in
Settings whether to see math notation, the one-line version, or both; the question is
asked once, under the first formula they meet. Draw formulas only with
`E.formula(line, tex, legend)`, never with your own markup, so the choice applies everywhere.

### Labs and charts

- A learner must never have to guess how a lab works (pilot feedback). Every lab has:
  `play.how`, two to four steps naming the control each one uses; a line above the chart
  that says what a click does right now and changes with the mode; a hint inside an
  empty chart; and the `.nudge` class on the control to use next.
- Say in plain words what each axis means for the thing being plotted ("further right
  is a faster tempo"), in `how` or as faint labels in the plot's corners.
- A lab without a chart (0.2 and 0.3 are built from buttons that each write one line of
  Python) follows the same rules: the line above it says what the main button will do
  right now, the empty state says how to start, and the next control carries `.nudge`.
  No nudges once `api.done` is true. Show the Python each press produces, and show real
  Python error names (`IndexError`, `NameError`) when the learner causes one.
- `crateHtml(name, values, opts)` in `js/worlds/m0.js` draws a list as a row of numbered
  cells with a name tag. Reuse it whenever a lesson shows a list.

- Mount into the element you are given; keep state in `api.mem`; stop any animation
  when `root.isConnected` is false; respect `prefers-reduced-motion`.
- Mach 1–2 labs compute everything in plain JS so each number can be shown. From
  Mach 3, TensorFlow.js for training and Transformers.js for ready-made models, loaded
  on demand.
- Charts: `const c = E.chart(el), b = E.chartBase()`. Use `b.ax(name)` for axes, `b.s1`
  (amber) and `b.s2` (cyan) for the two data series, square or triangle markers, thin
  lines, dotted grid, monospace labels, terminal-style tooltips via `E.tipBox`. Never
  two y-axes. Series must differ by shape as well as colour. A legend or direct labels
  whenever there are two or more series. Text is never set in a series colour.
- Every lab works by keyboard: any action possible by clicking the chart also has a button.

### Code

- `E.code(src, {lens, ops})` renders a highlighted block. Keywords and built-ins get
  Code Lens automatically when they have an entry in `js/lens/python.js`; pass
  `lens: {name: {t, d}}` for lesson-specific names and `ops: ['=', '*']` to underline operators.
- `E.py.run(code)` runs Python in the browser with Skulpt and resolves `{out, err}`. A run is
  stopped after 5 seconds. Skulpt covers the core language (functions, loops, lists, dicts,
  classes, f-strings, `math`, `random`); it has no NumPy, and a few error messages are
  worded differently from CPython. Test every exercise and every expected mistake in it.
  `check(out, code)` gets the printed output and the learner's code.

## Procedure for a new lesson or world

1. Read `PROGRESS.md` (what is built) and the roadmap row in `docs/METHOD.md` §3. Read
   the learner's notes: the `note` and `wrap` fields of each finished lesson in their
   progress record, and `log/feedback.md` in the private data repo. Copy new notes into
   that log, and bring the two progress records in step with
   `node tools/merge_progress.js <record inside Claude> <progress.json from the repo>`.
2. Research the lessons against the sources in §4; verify every fact and link you will use.
3. Write the lesson(s) with the template. Add lens entries, lore, bank questions.
4. Test: `python3 tools/smoke.py`, then play the lesson start to finish in a headless
   browser at 1280 px and 390 px, in both languages, and look at the screenshots.
5. Update `PROGRESS.md`. Commit with a message that says what the learner gets.

## Two homes, one code base

The app runs at its own web address (installable, offline, everything allowed) and as a
page inside Claude (an artifact: no setup, but no camera and no calls to other sites).
`docs/METHOD.md` §6 has the comparison. Rules that follow from it:

- A lesson that needs the camera, a microphone, or a file from another site (model
  weights, datasets) must say so and offer a fallback or a clear "open the installed app"
  message when `E.store.inClaude` is true. Photos can always come from a file picker.
- Libraries load with a `<script>` from `cdn.jsdelivr.net/npm/` or `cdnjs.cloudflare.com`.
  Never `fetch()` another site without checking `#diag` first.
- Page addresses are plain words (`#map`, `#m0-1`). Never use `#settings`, `#sidebar`,
  `#customize`, `#upgrade`, `#downloads` or `#comment-…`: Claude reserves them.
- To publish the Claude copy: `sh tools/claude_copy.sh <folder>`, then publish that
  folder's files to the existing artifact. It swaps this repo's own fonts and chart
  library for the same versions on allowed CDNs. The artifact declares `db` and `user`.

## Saving, in one paragraph

`E.store` keeps a working copy in browser storage and merges it with one outside record:
`progress.json` in a private GitHub repo (through GitHub's Contents API, token typed in
Settings) when the app runs at its own address, or one document in the page's own
database (`data/users/<id>/progress`) when it runs inside Claude. Copies are merged,
never overwritten (the further-along side of each lesson wins), so two devices or a
wiped browser cannot lose progress. Screens hold references into `E.state`; `store.js`
only replaces those objects when a merge changed something, and then redraws the screen.
Keep it that way.
