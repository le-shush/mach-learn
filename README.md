# Mach Learn

A hands-on course on building and training machine learning models, played like a game.
Eleven worlds, Mach 0 to Mach 10: what a model is, neural networks from scratch, vision,
transformers, multimodal, generative media, LLMs in practice, sound, shipping. English
and Spanish.

Every lesson takes about twenty minutes and follows the same nine steps: a hook, a
prediction, a lab you play with, the idea named, a check, a few lines of Python, an
optional deep dive, a bit of history, and a one-line wrap. Questions come back days
later in a mixed review.

**Status:** pilot. The app shell and lessons 0.1 to 0.3 are built. See [`PROGRESS.md`](PROGRESS.md).

## Run it

The site is published from this repo with GitHub Pages, at `https://<owner>.github.io/mach-learn/`.
It is a static site with no build step, so any web server works too:

```
python3 -m http.server 8000      # then open http://localhost:8000
```

## Install it

Opened at its own address, the site can be installed like an app: the browser's install
button on a computer, "Add to Home Screen" on a phone. Its pages then work offline.

## Saving

Progress is kept in the browser. To keep it safe from a cleared cache, and to carry it
between devices, connect a private GitHub repository in **Settings**: the app then
reads and writes one file, `progress.json`, through GitHub's API. The access token is
typed there, stays in that browser, and is sent only to GitHub. Create a fine-grained
token limited to that one repository with "Contents: read and write".

## How it is made

- [`docs/METHOD.md`](docs/METHOD.md): the learning method and the evidence behind it,
  the lesson template, the roadmap, the sources, the look, the architecture.
- [`CLAUDE.md`](CLAUDE.md): the rules every lesson is built by.

## Credits

- Charts: [Apache ECharts](https://echarts.apache.org) (Apache-2.0), in `vendor/`.
- Fonts: Press Start 2P, JetBrains Mono, IBM Plex Sans (SIL Open Font License 1.1), in `fonts/`.
- Python in the browser: [Skulpt](https://skulpt.org) (MIT), loaded from jsDelivr on first use.
- Math typesetting: [KaTeX](https://katex.org) (MIT), loaded from jsDelivr on first use.
