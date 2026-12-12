// diag.js — #diag: what works where this copy of the app is running.
// A support page, not part of the course. It tests storage, the Python engines,
// the hosts the labs will need, and lists anything the browser's security policy blocked.
(function () {
  'use strict';
  const E = window.E, $ = E.$;
  const blocked = [];
  document.addEventListener('securitypolicyviolation', (e) => { const s = e.violatedDirective + ' ← ' + (e.blockedURI || '').slice(0, 70); if (blocked.indexOf(s) < 0) blocked.push(s); });
  const within = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('no answer after ' + ms / 1000 + ' s')), ms))]);
  const script = (src) => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('script blocked or missing')); document.head.appendChild(s); });

  E.views.diag = (root) => {
    root.innerHTML = '<div class="page"><h1><span class="arcade" data-text="Diagnostics">Diagnostics</span></h1><p class="lead">What works where this copy of the app is running.</p><pre class="out" id="dg" style="white-space:pre-wrap"></pre></div>';
    const rows = [], box = $('#dg', root);
    const paint = () => { box.textContent = rows.map((r) => (r.s === 'ok' ? '[ok] ' : r.s === 'no' ? '[NO] ' : '[..] ') + r.n + (r.d ? ': ' + r.d : '')).join('\n') + (blocked.length ? '\n\nblocked by the security policy:\n' + blocked.join('\n') : ''); };
    const row = (n) => { const r = { n, s: '..', d: '' }; rows.push(r); paint(); return (ok, d) => { r.s = ok ? 'ok' : 'no'; r.d = d == null ? '' : String(d).slice(0, 110); paint(); }; };
    const test = async (n, fn) => { const done = row(n); try { done(true, await fn()); } catch (e) { done(false, e && e.message ? e.message : e); } };
    let framed = true; try { framed = window.top !== window.self; } catch (e) { framed = true; }

    test('where', async () => location.origin + (framed ? ' · inside a frame' : ' · top level') + ' · claude runtime ' + (window.claude && window.claude.use ? 'yes' : 'no'));
    test('browser storage', async () => { localStorage.setItem('machlearn.diag', '1'); const v = localStorage.getItem('machlearn.diag'); localStorage.removeItem('machlearn.diag'); if (v !== '1') throw new Error('not kept'); return 'works'; });
    test('eval (needed by the light Python engine)', async () => String(new Function('return 6 * 7')()));
    test('WebAssembly (needed by full Python and by models)', async () => { await WebAssembly.compile(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0])); return 'compiles'; });
    test('service worker (offline copy)', async () => { if (!('serviceWorker' in navigator)) throw new Error('not available here'); return 'available'; });
    test('camera allowed by the frame', async () => { if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('no camera API'); const fp = document.featurePolicy || document.permissionsPolicy; if (fp && fp.allowsFeature && !fp.allowsFeature('camera')) throw new Error('refused by the frame'); return 'API present'; });
    const reach = (n, url) => test('reach ' + n, async () => { const r = await within(fetch(url, { cache: 'no-store' }), 8000); return 'HTTP ' + r.status; });
    reach('GitHub API', 'https://api.github.com/zen');
    reach('Hugging Face (ready-made models)', 'https://huggingface.co/api/models/Xenova/all-MiniLM-L6-v2');
    reach('jsDelivr npm (Pyodide files)', 'https://cdn.jsdelivr.net/npm/pyodide@314.0.8/pyodide-lock.json');
    reach('jsDelivr pyodide path', 'https://cdn.jsdelivr.net/pyodide/v0.29.5/full/pyodide-lock.json');
    test('light Python (Skulpt)', async () => {
      if (!window.Sk) { await within(script('https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/skulpt.min.js'), 15000); await within(script('https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/skulpt-stdlib.js'), 15000); }
      let out = ''; window.Sk.configure({ output: (s) => { out += s; }, __future__: window.Sk.python3 });
      await within(window.Sk.misceval.asyncToPromise(() => window.Sk.importMainWithBody('<stdin>', false, 'print(6 * 7)', true)), 8000); return 'print(6 * 7) → ' + out.trim();
    });
    (async () => {
      await test('full Python (Pyodide, npm path)', async () => { await within(script('https://cdn.jsdelivr.net/npm/pyodide@314.0.8/pyodide.js'), 15000); const py = await within(window.loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/npm/pyodide@314.0.8/' }), 25000); return 'Python ' + py.runPython('import sys; sys.version.split()[0]'); });
      await test('full Python (Pyodide, pyodide path)', async () => { await within(script('https://cdn.jsdelivr.net/pyodide/v0.29.5/full/pyodide.js'), 15000); const py = await within(window.loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.29.5/full/' }), 25000); return 'Python ' + py.runPython('import sys; sys.version.split()[0]'); });
    })();
  };
})();
