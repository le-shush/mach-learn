# Mach Learn — method, roadmap and architecture

A bite-size, gamified, experiment-first course on how to build and train ML models
(vision, language, multimodal, generative media, sound), delivered as an interactive
web app. The app is built one world at a time; this document is the fixed frame every
lesson follows, so that lesson 90 is built with the same logic as lesson 1.

**Fixed decisions:** bilingual (ES/EN) · 25-minute sessions, 4–5 a week · Python taught
inside the course with Code Lens · Multimodal and Generative media are core worlds ·
every lesson has a simple version and a deep version · history and fun facts as
collectible "lore" · retro terminal + pixel-art look · progress saved outside the browser.

Status: **v0.3, pilot**. Items marked ⚑ still need a decision. The frame gets locked as
v1.0 after the pilot proves the lesson template works. Build status lives in
[`PROGRESS.md`](../PROGRESS.md).

---

## 1. Engine

The shell is a small study-guide engine: vanilla JavaScript, ECharts for charts, no
build step, served as static files. One namespace (`window.E`), one JS file per world,
a hash router, an "easy mode" toggle, sliders and tiles wired to charts, formulas with
every symbol defined, quizzes that feed a shared review bank.

---

## 2. Learning method

### 2.1 Evidence audit of the design

Verdicts: **Strong** = meta-analyses agree · **Good** = supported, with a condition ·
**Plausible** = reasonable, not checked against a study today · **Judgment** = a design call.

| Design choice | Verdict | What the research says | What it changes |
|---|---|---|---|
| Quizzes with instant feedback + spaced review | Strong | Practice testing and distributed practice are the two techniques rated "high utility" across ages and materials ([Dunlosky et al. 2013](https://www.psychologicalscience.org/journals/pspi/1529100612453266/)). Retrieval practice also helps students with ADHD, though it does not make up for shallow first contact ([Minear et al. 2023](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2023.1186566/full)) | Kept. First contact must be deep (next rows) |
| Do first, name later | Good | Problem-solving before instruction beat instruction-first in a meta-analysis of 53 studies (g = 0.36) ([Sinha & Kapur 2021](https://doi.org/10.3102/00346543211019105)). But guidance that novices need becomes a drag for experts (expertise reversal: [Kalyuga 2007](https://doi.org/10.1007/s10648-007-9054-3)), and giving novices help matters more than withholding it from experts ([Tetzlaff et al., meta-analysis](https://d-nb.info/1398457086/34)) | Play always has a concrete goal and a scaffold, and the explanation follows immediately. No open-ended exploring of brand-new material |
| One idea per lesson, learner-paced | Good | Learner-paced segments improve retention and transfer (small to medium) and lower cognitive load; 56 studies ([Rey et al. 2019](https://doi.org/10.1007/s10648-018-9456-4)) | Kept |
| Predict before reveal | Good | Guessing before learning helps memory for the thing you guessed about (g = 0.54) but barely spreads to other material ([prequestion meta-analysis 2024](https://doi.org/10.3758/s13423-023-02353-8); [Brod 2021](https://doi.org/10.3758/s13423-021-01904-1)) | The prediction must target the lesson's key idea, never a side detail |
| Hook that makes you curious | Good | Curiosity states improve memory for the answer and for unrelated material met while curious, via the midbrain–hippocampus dopamine circuit ([Gruber et al. 2014](https://doi.org/10.1016/j.neuron.2014.08.060)) | Hook + Predict open every lesson. This is the sound version of "fire up dopamine" |
| Everything visible, interactive | Good | Visuals help, but anything interesting and irrelevant placed in the lesson lowers learning (seductive details; 58 studies) ([Sundararajan & Adesope 2020](https://doi.org/10.1007/s10648-020-09522-4)) | Charts show only the quantities being taught. Retro styling may not add clutter or motion near a chart |
| History and fun facts | Good, if placed right | Same seductive-details finding: off-topic trivia inside the explanation hurts. Details that are about the idea itself do not count as off-topic | Lore is about the concept (who, when, why it exists, why the name), sits after the check, never inside Play or Name it |
| Simple version first, depth after | Good | Guidance should fade as knowledge grows (expertise reversal, above) | Go deep comes after the check. Later worlds carry less scaffolding |
| Mixed review (interleaving) | Good | Mixing topics in practice beats blocking them (g = 0.42), most for telling visual categories apart; weak for plain text ([Brunmair & Richter 2019](https://doi.org/10.1037/bul0000209)) | Review queue mixes worlds; "which curve is which problem" drills are always mixed |
| Immediate, frequent feedback | Good | People with ADHD choose small-now over large-later more often (small-to-medium effect across 37 comparisons) ([Marx et al. 2021](https://eprints.soton.ac.uk/420008)) | Every step gives a visible result within seconds; no reward is deferred to the end of a world |
| XP, stars, streaks | Good, modest | Gamification gives small-to-medium learning gains ([Sailer & Homner 2020](https://link.springer.com/article/10.1007/s10648-019-09498-w)). Expected tangible rewards undermine intrinsic motivation, while positive feedback raises it (d ≈ 0.3); 128 studies ([Deci, Koestner & Ryan 1999](https://pubmed.ncbi.nlm.nih.gov/10589297/)) | XP is feedback on mastery only. Nothing is earned for time spent or for just showing up |
| Type a one-line summary | Good | Self-explanation is rated "moderate utility" (Dunlosky et al. 2013) | Kept, short |
| Variables always defined · own data · real artifacts · just-in-time math | Plausible | Consistent with cognitive-load and motivation theory; not checked against a specific study today | Kept; watch the logs |
| Weekly streak with slack, no daily streak | Judgment | No direct study; follows from the reward findings above | Kept |

**Overall:** the structure holds. Five things changed because of the audit: Play is
goal-directed, predictions target the key idea, lore sits after the check, review is
interleaved, and XP rewards mastery only.

**Limits:** almost all of this is behavioural research on students without ADHD. The
brain-level evidence explains mechanisms (curiosity, reward timing) and does not
prove a lesson design. Research on adult learners with ADHD is thin, so the app
logs what works for each learner and the design gets adjusted.

### 2.2 Design principles

1. **Do first, name later**, with a goal and a scaffold.
2. **One idea per lesson.**
3. **Predict before reveal**, on the key idea.
4. **Everything visible**, nothing decorative near the data.
5. **Simple first, then deep.** Both in every lesson.
6. **Variables and code tokens always defined.**
7. **Your own data as soon as possible.**
8. **Real artifacts**: every world ends with a model you keep.
9. **Just-in-time math.**
10. **Feedback within seconds.**
11. **Review is spaced and mixed.**
12. **Never punish a missed day.**

### 2.3 Lesson template (fixed for every lesson)

| Step | Time | What happens | Component |
|---|---|---|---|
| 1. Hook | 30 s | A concrete question from real work | `E.hook` |
| 2. Predict | 30 s | Commit to a guess about the key idea | `E.predict` |
| 3. Play | 3–4 min | Knobs + live chart, with a goal to hit | `E.knobs`, `E.lab` |
| 4. Name it | 2 min | The idea in 3 sentences, easy version, formula with legend, common error | `E.key`, `E.kid`, `E.formula`, `E.warn` |
| 5. Check | 2 min | 3 retrieval questions, instant feedback with the why | `E.quiz` |
| 6. Do | 3–5 min | Micro-lab in real code (code ladder: read → predict → tweak → fill → write) | `E.code`, `E.py`, `E.drill` |
| 7. Go deep | 4–6 min | The full-complexity version (below) + 2 harder questions | `E.deep` |
| 8. Lore | 1 min | 1–3 crumbs: origin, people, naming, a fun fact. Collected into the Codex | `E.lore` |
| 9. Wrap | 1 min | One-line summary in your own words; XP; teaser | `E.wrap` |

Total 17–22 minutes: one lesson per 25-minute session, after a short review.

**Go deep** is not a textbook chapter. Fixed shape, 300–500 words:
- the real math, every symbol defined;
- one figure;
- how it looks in real library code;
- where it breaks, and what practitioners actually do;
- "read the source": the exact chapter, lecture or paper.

On a low-energy day Go deep can be banked for later: the lesson closes at ★ and the
deep part waits in a queue. It is required for ★★★.

Each lesson also adds: 3–5 questions to the review bank, 1 cheat-sheet row,
1 intuition card, glossary entries, lore cards.

### 2.4 Session ritual (25 minutes, 4–5 times a week)

1. Review queue, 2–3 min: 5 old questions, spaced (1, 3, 7, 21 days) and mixed across worlds.
2. One lesson.
3. Log, 30 s: what clicked, what did not.

### 2.5 Game layer

- **Mach levels:** worlds are Mach 0 to Mach 10; each boss lab is "breaking the barrier".
- **Skill map** as home screen: lessons as nodes, locked / open / mastered.
- **XP for evidence of learning only**: first-try correct answers on delayed review, labs done, boss labs passed.
- **Stars per lesson**: ★ completed · ★★ review passed after 7 days · ★★★ deep part done and used in a boss lab.
- **Codex**: lore cards fill in a timeline of how ML came to be; the collection is the reward.
- **Weekly streak with slack**: weeks with ≥4 sessions, plus 2 freezes.
- **Side quests**: glitch hunts (why is this training run broken?), math refreshers, paper-in-5-minutes.
- **No leaderboard** solo. When shared: co-op challenges, not rankings.

### 2.6 What we measure

Per lesson: time, first-try accuracy, delayed-review accuracy, lab done, deep part
done or banked, the one-line summary. The log is read before building each new module.

### 2.7 Python track and Code Lens

Assumed starting point: the learner can read a little code but is not fluent in Python or JavaScript. Goal:
read and modify ML code with confidence, then write small pieces alone.

- **Code ladder in every lesson:** read → predict the output → change one value → fill a blank → write a few lines.
- **Code budget:** at most two new code concepts per lesson.
- **Code Lens (switch in the top bar):** hover or tap any token in a code block to see
  what it is and what it does. One data file per language: Python, then terminal commands, then JavaScript.
- **Python gym:** every term, command and structure met so far, grouped by theme, each with a runnable example.
- **Drills:** predict the output, find the bug, fill the blank; run in the browser; feed the review queue.
- **Mach 0 carries the basics:** variables, lists, loops, functions, imports, notebooks.

### 2.8 Two languages

- ES/EN switch; every lesson written in both.
- Technical terms stay in English in both versions, with the Spanish gloss on first use and on hover.
- Code, variable names and code comments in English only.

---

## 3. Roadmap

Eleven worlds, about 100 lessons and 11 boss labs. At one lesson per session, 4–5
sessions a week, roughly 7–8 months (my estimate; to correct after Mach 1).

| Mach | World | Lessons (one idea each) | Boss lab |
|---|---|---|---|
| **0** | First win | What a model is · train an image classifier in the browser · taste of what is coming: search photos by text and generate an image with ready-made models · Python basics · Mac setup | Classifier trained from your webcam |
| **1** | What learning is | Data as numbers · a model is a function with knobs · loss · gradient descent by hand · learning rate · train/validation/test · overfitting | Fit a real dataset; explain every curve |
| **2** | Neural networks from scratch | Neuron · activation · layers · forward pass · backprop as "who is to blame" · tiny autograd engine · tensors · the PyTorch training loop | Digit recognizer you can draw on |
| **3** | Training craft | Batches · optimizers · initialization · normalization · regularization · reading loss curves · metrics · debugging checklist · tracking experiments | Diagnose and fix 5 broken runs |
| **4** | Vision | Images as tensors · convolution · CNNs · augmentation · transfer learning · detection and segmentation overview · vision transformers | Shot-type classifier on your own footage frames |
| **5** | Sequences and Transformers | Tokens · embeddings · next-token prediction · attention · the transformer block · positional info · sampling · build a tiny GPT | Tiny GPT trained on your own text |
| **6** | Multimodal | One space for images and text · contrastive training · zero-shot classification · semantic search over images and video · captioning · vision-language models | Search engine for your own footage: type a description, get the shots |
| **7** | Generative media | Generating as sampling · autoencoders and latent space · diffusion: from noise to image · the denoiser · text conditioning and guidance · latent diffusion · fine-tuning a style · video and audio generation overview | Fine-tune an image model on a visual style of yours and generate a consistent set |
| **8** | LLMs in practice | Pretraining vs fine-tuning · context and prompts · quantization · running local (Ollama, MLX) · LoRA · evaluation · retrieval vs fine-tuning · tool use | LoRA fine-tune of a small model to your writing style, running locally |
| **9** | Sound | Waveform and sampling · FFT · spectrogram and mel · audio as image · audio classification · speech recognition models · audio embeddings | Speech/music/silence detector or instrument tagger on your own audio |
| **10** | Ship it | Building datasets · labeling · export formats · running models in the browser · model cards and licenses · responsible use | Capstone: a tool for your own workflow |

**Why Multimodal and Generative media sit at Mach 6–7 and not earlier:** a model that
links images and text is an image encoder (Mach 4) plus a text encoder (Mach 5)
trained together, and text-to-image generation adds a denoiser built from the same
vision pieces. Placed right after those two worlds they are the first things you
build with the full toolkit, and Mach 0 already lets you play with both.

Side quests: vectors and matrices · derivatives and the chain rule · probability basics.

Electives after the core ⚑: tables and forecasting · recommenders · speech and music
(transcription, voice, stem separation) · reinforcement learning.

---

## 4. Sources

Rule: lessons teach from primary sources, use original explanations and visuals, and link
every lesson to where the idea comes from. Each lesson's facts are checked against at
least two sources. Nothing is copied from books or courses.

### Spine (teaching order)

| Source | Use | Mach |
|---|---|---|
| [Karpathy, Neural Networks: Zero to Hero](https://karpathy.ai/zero-to-hero.html) | Building from scratch, backprop → GPT | 2, 5 |
| [fast.ai, Practical Deep Learning for Coders](https://course.fast.ai/) (2022 edition) | Train first, theory after | 0, 4 |
| [Hugging Face Learn](https://huggingface.co/learn): LLM, Audio, Community Computer Vision, Diffusion and smol courses | Applied track per modality | 4, 6–9 |
| [3Blue1Brown, Neural Networks](https://www.3blue1brown.com/topics/neural-networks) * | Visual intuition | 1, 2, 5 |
| [Google ML Crash Course](https://developers.google.com/machine-learning/crash-course) * | Classic ML concepts, metrics | 1, 3 |
| [The Python Tutorial](https://docs.python.org/3/tutorial/) * and [PyTorch tutorials](https://pytorch.org/tutorials/) * | Python track, API usage | 0–3 |

### Depth (feeds the Go deep step)

| Source | Use | Mach |
|---|---|---|
| Géron, [Hands-On Machine Learning with Scikit-Learn and PyTorch](https://www.oreilly.com/library/view/hands-on-machine-learning/9798341607972/) (O'Reilly, Oct 2025) | Main book reference; the PyTorch edition of the classic O'Reilly book | 1–5 |
| [Stanford CS231n](https://cs231n.stanford.edu) * | Vision and backprop in depth | 2–4, 6 |
| Stanford CS336 (Language Modeling from Scratch) * | Transformers and LLM internals | 5, 8 |
| Prince, [Understanding Deep Learning](https://udlbook.github.io/udlbook/) * (free) | Clear math with figures | 1–7 |
| [Dive into Deep Learning](https://d2l.ai) * | Runnable reference | all |
| Alammar & Grootendorst, Hands-On Large Language Models (O'Reilly, 2024) · Huyen, AI Engineering (O'Reilly) | LLMs in practice | 5, 8 |
| Raschka, [Build a Large Language Model (From Scratch)](https://github.com/rasbt/LLMs-from-scratch) * | Second view on the transformer build | 5, 8 |
| Original papers: Attention Is All You Need · CLIP · DDPM and Latent Diffusion · LoRA · Whisper * | The primary source for each idea; also lore | 5–9 |
| [mlx-lm](https://github.com/ml-explore/mlx-lm) | Fine-tuning on the MacBook | 8 |
| [web.dev: client-side AI stack](https://web.dev/learn/ai/client-side) | Models in the browser | 10, app |

### Visual references for our own explainers

[TensorFlow Playground](https://playground.tensorflow.org) * · [CNN Explainer](https://poloclub.github.io/cnn-explainer/) * ·
[Transformer Explainer](https://poloclub.github.io/transformer-explainer/) * · [Distill](https://distill.pub) * ·
[Illustrated Transformer](https://jalammar.github.io/illustrated-transformer/) *

\* Listed from prior knowledge; link and current state not re-verified today. Verified when each world is built.

---

## 5. Look and feel

**Concept:** an amber-phosphor terminal crossed with a pixel-art RPG. Sleek and
quiet; the retro part lives in colour, type and line, never in clutter.

| Element | Spec |
|---|---|
| Palette | Near-black background · amber phosphor as the main ink · warm yellow for highlights · orange for accents · phosphor green for "correct / running" · red-orange for errors · one cool colour (cyan) reserved for a second data series |
| Type | Pixel font for HUD, titles and badges only · monospace for code, labels and numbers · body text in a clean, readable face at normal size. Long text is never set in a pixel font |
| UI | Terminal-window panels with 1px borders · box-drawing dividers · prompt-style navigation (`> next`) with a blinking cursor · HUD bar with Mach level, XP and streak |
| Pixel art | 16×16 and 32×32 sprites for worlds, badges, lore cards and the skill map |
| Motion | Short and functional (typing reveal, level-up). Respects "reduce motion" |

**Charts: old-computer look, modern clarity**

- Dark plot area, dotted graph-paper grid, thin crisp lines, square "pixel" markers.
- No gradients, shadows or 3D.
- Monospace tick labels; series labelled directly on the line instead of a legend.
- Series differ by dash pattern and marker shape as well as colour, so they read without colour.
- Tooltips styled as terminal readouts.
- Everything modern stays: hover values, zoom, responsive layout, exact axes.
- Optional faint glow / scanline overlay behind a switch, off by default on charts and never over text you have to read.

---

## 6. Saving progress

Browser storage alone is fragile: clearing the cache erases it. Design: the browser
holds a working copy so the app runs offline, and the real record lives elsewhere.

| Option | Survives cache wipe | Setup | Works for other users later | Notes |
|---|---|---|---|---|
| Browser storage only | No | None | Per device only | Rejected as the main store |
| Export/import a JSON file by hand | Yes | None | Yes, manual | Kept as a backup button |
| **Private GitHub repo (recommended now)** | Yes | One access token, pasted once per browser | No (each user would need a repo) | Versioned history; the progress log can be read when building the next module |
| Hosted database with sign-in (Supabase or Firebase) | Yes | New account, sign-in screen | Yes | Callable straight from a static page |
| MongoDB Atlas or MariaDB | Yes | Account + a small server API (for example a Vercel function) | Yes | Atlas's Data API, which let a static page talk to it directly, was shut down on 30 Sep 2025, so a server layer is required |

**Plan**

- **Now (single learner):** at the end of each session the app commits
  `progress.json` and the session log to a private repo (`mach-learn-data`) through
  GitHub's API, using a fine-grained token limited to that one repo. The app repo
  stays public so GitHub Pages can serve it. If the cache is wiped you paste the
  token again and everything comes back.
- **When the app is shared:** switch to a hosted database with accounts. All saving
  goes through one module (`E.store`) with interchangeable back ends, so the switch
  touches one file. Which database to use is decided then ⚑.
- **Offline:** changes queue in the browser and sync when the connection returns.

Confirmed at pilot: the page reads and writes `progress.json` through GitHub's Contents API with a fine-grained token that the learner pastes into Settings. The token stays in that browser and is never written to either repo.

**Two homes, found at pilot.** The same code runs in two places, and each saves differently:

| | Installed web app (own address) | Page inside Claude (artifact) |
|---|---|---|
| Opens on | any browser, computer or phone; installable, works offline | Claude on the web, desktop and phone |
| Progress is kept in | the private GitHub repo (token pasted once per device) | the page's own database, under the viewer's Claude account; no setup |
| Camera, ready-made models, calls to other sites | yes | no: the page may not contact other sites or use the camera |
| Python in the browser | yes | yes (the light engine) |

The two records cannot see each other. They are merged by hand (Settings → backup file) or
during a build session. Lessons that need the camera or a downloaded model only run in the
installed app. `#diag` shows what works in the copy that is open.

---

## 7. App architecture

### 7.1 Stack

- **Shell:** the study-guide engine from section 1 (vanilla JS, ECharts, no build, static hosting).
- **Mach 1–2 labs:** our own tiny autograd engine in JS, every number inspectable.
- **Mach 3+ browser labs:** TensorFlow.js for in-browser training; Transformers.js for
  ready-made models (including the Mach 0 tasters). Loaded only where needed.
- **Python in the browser:** Skulpt, a Python interpreter written in JavaScript (about 1 MB, instant, stops endless loops, runs in both homes). It covers the core language and has no NumPy. Pyodide (full CPython) was the first choice and was dropped at pilot: a page inside Claude cannot download its files. Anything that needs NumPy or PyTorch runs in the Mac labs.
- **Mac labs:** `labs/` notebooks (PyTorch on the Apple GPU, MLX for LLM fine-tuning).
- **Languages:** every string stored as `{es, en}`.
- **Saving:** `E.store` with back ends: browser cache, GitHub repo, later a database.

### 7.2 Components added to `core.js`

| Component | Purpose |
|---|---|
| `E.hook`, `E.predict`, `E.wrap` | Lesson steps 1, 2, 9 |
| `E.lab` | Live training panel: start/pause/step, loss chart, weights view, goal check |
| `E.net` | Network drawing with live weights and activations |
| `E.code`, `E.py`, `E.drill` | Code blocks with Code Lens, Mac cells with output check, drills |
| `E.deep` | Go deep block with its fixed shape and "bank for later" |
| `E.lore`, `E.codex` | Lore cards and the collected timeline |
| `E.store`, `E.review`, `E.map`, `E.boss` | Saving, spaced + mixed review, skill map, boss labs |
| `E.t` | Picks the ES or EN string |

### 7.3 Repos

```
mach-learn/            (public, static site)
  index.html
  css/app.css  css/fonts.css  fonts/  vendor/echarts.min.js
  js/sprites.js  core.js  store.js  ui.js  boom.js  course.js  views.js  boot.js
  js/lens/python.js            Code Lens entries, one file per language
  js/worlds/m0.js … m10.js     one file per world, lessons registered with E.lesson()
  labs/                        notebooks for the Mac labs (from Mach 2)
  docs/METHOD.md   PROGRESS.md   CLAUDE.md
mach-learn-data/       (private)
  progress.json
```

### 7.4 How each module gets built

1. Read `docs/`, `PROGRESS.md`, `CLAUDE.md` and the saved progress log.
2. Research the world's lessons against the sources; note anything that changed.
3. Build lessons with the fixed template; add bank questions, deep blocks, lore, glossary.
4. Test in a browser; the learner plays it; the log feeds the next module.

The step-by-step rules for writing a lesson file are in [`CLAUDE.md`](../CLAUDE.md).

