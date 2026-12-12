"""Smoke test: open every page of the app in a headless browser and fail on any console error.

    pip install playwright && playwright install chromium
    python3 tools/smoke.py            # run from the repo root

The app is served from memory under http://app.test/, so no web server is needed.
Requests to other hosts are blocked, which also proves the shell works offline
(Python cells load Pyodide from a CDN and are not exercised here).
"""
import asyncio, os, sys
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'http://app.test/'
TYPES = {'.js': 'application/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2', '.json': 'application/json'}


async def route(r):
    u = r.request.url
    if not u.startswith(BASE):
        return await r.abort()
    f = os.path.join(ROOT, u[len(BASE):].split('?')[0].split('#')[0] or 'index.html')
    if os.path.isfile(f):
        return await r.fulfill(path=f, content_type=TYPES.get(os.path.splitext(f)[1], 'application/octet-stream'))
    return await r.fulfill(status=404, body='not found')


async def main():
    failed = False
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for w, h in ((1280, 860), (390, 800)):
            ctx = await b.new_context(viewport={'width': w, 'height': h})
            pg = await ctx.new_page()
            errs = []
            pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
            pg.on('pageerror', lambda e: errs.append('PAGE ERROR ' + str(e)))
            await pg.route('**/*', route)
            await pg.goto(BASE)
            await pg.wait_for_timeout(500)
            lessons = await pg.evaluate('() => Object.keys(E.lessons)')
            for lang in ('en', 'es'):
                await pg.evaluate("(l) => { E.state.lang = l; E.store.savePrefs(); }", lang)
                for page in ['title', 'map', 'review', 'codex', 'gym', 'settings'] + lessons:
                    await pg.goto(BASE + '#' + page)
                    await pg.wait_for_timeout(350)
                    over = await pg.evaluate('() => document.documentElement.scrollWidth - window.innerWidth')
                    if over > 0:
                        errs.append('%s overflows sideways by %dpx' % (page, over))
            print('%dx%d: %d pages x 2 languages, %s' % (w, h, 6 + len(lessons), 'ok' if not errs else errs))
            failed = failed or bool(errs)
            await ctx.close()
        await b.close()
    sys.exit(1 if failed else 0)

asyncio.run(main())
