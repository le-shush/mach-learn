# Progress

Build status of the course. Updated at the end of every build session.

## Built

| Piece | Status |
|---|---|
| App shell: title, flight map, lesson renderer (nine steps), review, codex, Python gym, settings | done · 2026-12-12 |
| Two languages (EN/ES), easy mode, Code Lens, CRT overlay | done |
| Saving at the app's own address: browser copy + private GitHub repo, merge on conflict, backup file, reset | done · tested against a stand-in for the GitHub API; first real connection still to do |
| Saving inside Claude: the page's own database, one private document per viewer, live merge between devices | done · 2026-12-12 · confirmed with real progress written from one device and read on another |
| Installable app: manifest, icons, offline copy (service worker) | done · 2026-12-12 · tested on localhost, including an offline reload |
| The app's own address: GitHub Pages, published from `main` on every push | switched on 2026-12-13 |
| Spaced review (1, 3, 7, 21, 60 days), mixed across lessons | done |
| XP, stars, weekly streak with two forgiven weeks | done · third star waits for the first boss lab |
| Sonic boom on completing a Mach | done · fires when every lesson of a Mach is done |
| Python in the browser (Skulpt 1.2.0 from jsDelivr) | done · confirmed running inside the Claude page |
| `#diag`: what works where this copy is running | done |
| Formulas in math notation, on one line, or both (KaTeX 0.19.1 from jsDelivr), chosen by the learner | done · 2026-12-13 |
| Lab guidance: how-to steps, live click hint, empty-chart hint, nudge on the next control | done · 2026-12-13 · in every lab; required |
| Python gym: 14 entries in six groups (lists, `-` and `/` added with lessons 0.2 and 0.3) | done |

## Lessons

| Lesson | Status |
|---|---|
| 0.1 What a model is | built · 2026-12-12 |
| 0.2 Python: names and lists | built · 2026-12-14 |
| 0.3 Python: loops and functions | built · 2026-12-14 |
| 0.4 Teach it to see | next |
| 0.5 A taste of what is coming | next |
| 0.6 Set up your Mac | next |
| Mach 0 boss lab: classifier from the webcam | after 0.6 |
| 1.1 – 1.3 | pilot scope, after Mach 0 |

## Open decisions ⚑

- A licence for this repo's own code and lesson text.
- Hosted database for when the app is shared with other learners (see `docs/METHOD.md` §6).
- Electives after Mach 10: tables and forecasting, recommenders, speech and music, reinforcement learning.

## Known limits

- Python is Skulpt, not CPython: core language only, no NumPy, some error messages worded
  differently. A run is stopped after 5 seconds.
- Inside Claude the page cannot use the camera or contact other sites (GitHub, model
  hosts). Lessons that need those run only in the installed app.
- Progress kept in GitHub and progress kept inside Claude are two separate records.
- Progress saved to GitHub is last-merged, not live: two devices open at the same time
  see each other's progress after the next save or reload.
- The pilot gets adjusted once after a week of real use; the lesson template is then
  frozen as v1.0.

## Log

- 2026-12-14 (later) — Lessons 0.2 and 0.3, built with the first pilot feedback applied
  from the start. Both labs have no chart: the learner presses buttons that each write one
  line of Python. 0.2: a crate (a list) and a deck (a name); reading by position, the
  IndexError, moving a name with `bpm = bpm + 4`. 0.3: a four-line program stepped one line
  at a time, with the line inside the loop chosen by the learner, then the same loop packed
  into a function and handed other lists. Each lab has the how-to steps, a line that says
  what the main button will do right now, a hint in the empty state and a nudge on the
  next control. Formulas are written both ways (a list as a vector, a table as a matrix,
  Σ as a loop, the mean). The code ladders have four rungs: predict, change a value, fill
  a blank, write lines. Played start to finish at 1280 px in English and 390 px in
  Spanish, including 30 expected mistakes in the exercises, keyboard-only lab control and
  reduced motion; no console errors; 90 of 90 XP reachable in each. Lore facts and all
  links checked that day (Dijkstra's EWD 831; Thompson's `=` in B; Python's start and
  name; Euler's Σ; Lovelace's notes; Wilkes, Wheeler and Gill's subroutine). Code boxes
  now open tall enough to show their whole program. No new dependency.

- 2026-12-14 — The site showed a blank page for a few hours: it was answering with empty
  files (the stylesheet and one script arrived with no content), while the files in this
  repo were intact. Publishing again restored them. Cause not established. The offline
  copy (`sw.js`, cache v2) now never keeps or serves an empty file and falls back to the
  last good copy.

- 2026-12-13 (later) — First pilot feedback, lesson 0.1 finished. Three changes: the lab
  now explains itself (how-to steps, a line saying what a click does, a hint in the empty
  chart, a nudge on the next control); formulas can be shown in math notation, on one
  line, or both, and the learner is asked once; the note box at the end of a lesson has
  no length limit and saves while typing. New dependency: KaTeX, loaded on demand, because
  hand-written markup cannot typeset stacked fractions reliably. Saving to GitHub confirmed
  for reading against the real API.

- 2026-12-13 — GitHub Pages switched on for this repo (source: `main`, root). Settings now links straight to GitHub's token page.

- 2026-12-12 (later) — Python froze inside the Claude page: the full CPython build could
  not download its files there and its loader never gave up. Replaced by Skulpt. Added
  `#diag`, saving to the page's own database inside Claude, and the installable-app
  files. Fixed a bug where a merge that changed nothing still replaced the progress
  objects, so later steps were written to a copy that was never saved.

- 2026-12-12 — Shell and lesson 0.1. Played start to finish in a headless browser at
  1280 px and 390 px, English and Spanish, with no console errors. Lore facts
  (Samuel 1959; Verhulst 1838–1847) and the three source links checked that day.
