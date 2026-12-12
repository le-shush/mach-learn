# Progress

Build status of the course. Updated at the end of every build session.

## Built

| Piece | Status |
|---|---|
| App shell: title, flight map, lesson renderer (nine steps), review, codex, Python gym, settings | done · 2026-12-12 |
| Two languages (EN/ES), easy mode, Code Lens, CRT overlay | done |
| Saving: browser copy + private GitHub repo, merge on conflict, backup file, reset | done · tested against a stand-in for the GitHub API; first real connection still to do |
| Spaced review (1, 3, 7, 21, 60 days), mixed across lessons | done |
| XP, stars, weekly streak with two forgiven weeks | done · third star waits for the first boss lab |
| Sonic boom on completing a Mach | done · fires when every lesson of a Mach is done |
| Python in the browser (Pyodide 314.0.8 from jsDelivr) | done · tested with a local copy of the same package |

## Lessons

| Lesson | Status |
|---|---|
| 0.1 What a model is | built · 2026-12-12 |
| 0.2 Python: names and lists | next |
| 0.3 Python: loops and functions | next |
| 0.4 Teach it to see | next |
| 0.5 A taste of what is coming | next |
| 0.6 Set up your Mac | next |
| Mach 0 boss lab: classifier from the webcam | after 0.6 |
| 1.1 – 1.3 | pilot scope, after Mach 0 |

## Open decisions ⚑

- Where the app is served from (GitHub Pages on this repo is the plan; not switched on yet).
- A licence for this repo's own code and lesson text.
- Hosted database for when the app is shared with other learners (see `docs/METHOD.md` §6).
- Electives after Mach 10: tables and forecasting, recommenders, speech and music, reinforcement learning.

## Known limits

- Python cells run on the page's main thread: an endless loop freezes the tab. Fix when
  exercises get longer: move Pyodide to a worker with a time limit.
- The first Python run downloads about 10 MB and needs a connection. Everything else
  works offline once the page is loaded.
- Progress saved to GitHub is last-merged, not live: two devices open at the same time
  see each other's progress after the next save or reload.
- The pilot gets adjusted once after a week of real use; the lesson template is then
  frozen as v1.0.

## Log

- 2026-12-12 — Shell and lesson 0.1. Played start to finish in a headless browser at
  1280 px and 390 px, English and Spanish, with no console errors. Lore facts
  (Samuel 1959; Verhulst 1838–1847) and the three source links checked that day.
