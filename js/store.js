// store.js — progress. The browser holds a working copy so the app runs offline.
// The real record lives outside the browser, in one of two places depending on where
// the app runs:
//   · opened from its own web address or installed as an app → a private GitHub repo
//   · opened as a page inside Claude → that page's own database, under the viewer's account
// Lessons only ever talk to E.store, so another back end can be added here later.
(function () {
  'use strict';
  const E = window.E, KEY = 'machlearn.v1', TKEY = 'machlearn.token', API = 'https://api.github.com';

  // Browser storage can throw (private windows, embedded previews). Fall back to memory.
  const mem = {};
  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return k in mem ? mem[k] : null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { mem[k] = v; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { delete mem[k]; } }
  };

  const blank = () => ({
    v: 1, updated: null, xp: 0,
    lang: (navigator.language || 'en').slice(0, 2) === 'es' ? 'es' : 'en', easy: true, lens: true, crt: false,
    math: 'both', mathAsked: false,   // how formulas are shown: 'typeset' | 'line' | 'both'; asked once, at the first formula
    lessons: {},   // id → {step, done, doneAt, stars, a:{answers}, xp:{key:points}}
    bank: {},      // question id → {l:lesson id, box, due, late}
    sessions: [],  // [{d:'YYYY-MM-DD', xp}] one entry per day with a finished lesson or review
    codex: [],     // lore card ids
    seen: [],      // Code Lens entries met in a lesson
    gh: { owner: '', repo: '', path: 'progress.json' }
  });
  const fill = (s) => { const b = blank(); for (const k in b) if (s[k] == null) s[k] = b[k]; s.gh = Object.assign(b.gh, s.gh); return s; };

  let state;
  try { state = fill(JSON.parse(ls.get(KEY)) || {}); } catch (e) { state = blank(); }
  E.state = state; E.lang = state.lang;

  // What travels to the repo: progress and preferences, never the connection details.
  const SYNCED = ['v', 'updated', 'xp', 'lang', 'easy', 'lens', 'crt', 'math', 'mathAsked', 'lessons', 'bank', 'sessions', 'codex', 'seen'];
  const PREFS = ['lang', 'easy', 'lens', 'crt', 'math', 'mathAsked'];
  const pick = (s) => { const o = {}; SYNCED.forEach((k) => (o[k] = s[k])); return o; };

  // Two copies of the progress never overwrite each other: they are merged, and the
  // merge only ever keeps the further-along side of each piece.
  function merge(a, b) {
    const out = pick(a);
    if (!a.updated) PREFS.forEach((k) => { if (b[k] != null) out[k] = b[k]; }); // a fresh browser takes the saved preferences
    out.xp = Math.max(a.xp || 0, b.xp || 0);
    out.lessons = {};
    new Set(Object.keys(a.lessons || {}).concat(Object.keys(b.lessons || {}))).forEach((id) => {
      const x = (a.lessons || {})[id], y = (b.lessons || {})[id];
      if (!x || !y) { out.lessons[id] = x || y; return; }
      const lead = (y.done && !x.done) || (!!y.done === !!x.done && (y.step || 0) > (x.step || 0)) ? y : x, other = lead === x ? y : x;
      out.lessons[id] = Object.assign({}, lead, {
        stars: Math.max(x.stars || 0, y.stars || 0), doneAt: x.doneAt && y.doneAt ? (x.doneAt < y.doneAt ? x.doneAt : y.doneAt) : x.doneAt || y.doneAt,
        a: Object.assign({}, other.a, lead.a), xp: Object.assign({}, other.xp, lead.xp)
      });
    });
    out.bank = Object.assign({}, b.bank);
    for (const q in a.bank || {}) { const x = a.bank[q], y = out.bank[q]; if (!y || (x.t || '') >= (y.t || '')) out.bank[q] = x; }
    const days = {};
    (b.sessions || []).concat(a.sessions || []).forEach((s) => { if (!days[s.d] || s.xp > days[s.d].xp) days[s.d] = s; });
    out.sessions = Object.keys(days).sort().map((d) => days[d]);
    out.codex = Array.from(new Set((b.codex || []).concat(a.codex || [])));
    out.seen = Array.from(new Set((b.seen || []).concat(a.seen || [])));
    out.updated = (a.updated || '') > (b.updated || '') ? a.updated : b.updated;
    return out;
  }

  // Take in a copy from outside. Lesson screens hold references into `state`, so the objects are
  // only replaced when the merge really changed something, and then the screen is redrawn.
  function adopt(remote) {
    const mine = JSON.stringify(pick(state)), merged = merge(state, fill(remote));
    if (JSON.stringify(merged) === mine) return false;
    Object.assign(state, merged); E.lang = state.lang; ls.set(KEY, JSON.stringify(state));
    if (store.onMerged) store.onMerged();
    return true;
  }

  const b64e = (s) => { const b = new TextEncoder().encode(s); let o = ''; for (let i = 0; i < b.length; i += 0x8000) o += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(o); };
  const b64d = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), (c) => c.charCodeAt(0)));

  const store = (E.store = {
    status: 'off', last: null, sha: null, dirty: false, listeners: [], timer: null, onMerged: null,
    kind: null,                                            // 'github' | 'claude' | null (browser only)
    inClaude: !!(window.claude && window.claude.use),      // running as a page inside Claude
    token() { return ls.get(TKEY) || ''; },
    setToken(t) { if (t) ls.set(TKEY, t.trim()); else ls.del(TKEY); },
    github() { const g = state.gh; return !store.inClaude && !!(g.owner && g.repo && store.token()); },
    configured() { return store.kind === 'claude' || store.github(); },
    on(fn) { store.listeners.push(fn); },
    set(status) { store.status = status; store.listeners.forEach((fn) => fn(status)); },

    // Write the working copy. push=true also queues a save to the repo.
    save(push) {
      state.updated = new Date().toISOString();
      ls.set(KEY, JSON.stringify(state));
      if (push && store.configured()) { store.dirty = true; clearTimeout(store.timer); store.timer = setTimeout(() => store.push(), store.kind === 'claude' ? 1500 : 4000); }
    },
    savePrefs() { ls.set(KEY, JSON.stringify(state)); },

    url() { const g = state.gh; return API + '/repos/' + encodeURIComponent(g.owner) + '/' + encodeURIComponent(g.repo) + '/contents/' + g.path.split('/').map(encodeURIComponent).join('/'); },
    headers() { return { Authorization: 'Bearer ' + store.token(), Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }; },
    fail(res) { store.set(!res ? (navigator.onLine === false ? 'offline' : 'err') : res.status === 401 || res.status === 403 ? 'auth' : res.status === 404 ? 'nf' : 'err'); return false; },

    // Read the repo copy and merge it into this browser's copy. Returns true when in step.
    async pull() {
      if (store.kind === 'claude') return claudePush();   // the live listener already keeps this copy merged
      if (!store.github()) { store.set('off'); return false; }
      store.kind = 'github'; store.set('busy');
      let res;
      try { res = await fetch(store.url(), { headers: store.headers(), cache: 'no-store' }); } catch (e) { return store.fail(null); }
      if (res.status === 404) {
        // Either the file is not there yet (fine: create it) or the repo/token is wrong.
        let repo; try { repo = await fetch(store.url().split('/contents/')[0], { headers: store.headers(), cache: 'no-store' }); } catch (e) { return store.fail(null); }
        if (!repo.ok) return store.fail(repo);
        store.sha = null; return store.push();
      }
      if (!res.ok) return store.fail(res);
      let remote;
      try { const j = await res.json(); store.sha = j.sha; remote = JSON.parse(b64d(j.content)); } catch (e) { remote = null; }
      if (remote && remote.v === 1) {
        const before = JSON.stringify(pick(remote));
        adopt(remote);
        if (JSON.stringify(pick(state)) !== before) return store.push();
      } else return store.push();
      store.dirty = false; store.last = new Date(); store.set('ok'); return true;
    },

    // Write this browser's copy to the repo. If the repo copy moved on, merge and retry once.
    async push(retried) {
      clearTimeout(store.timer);
      if (store.kind === 'claude') return claudePush();
      if (!store.github()) { store.set('off'); return false; }
      store.set('busy');
      const body = { message: 'progress: ' + E.day() + ' · ' + state.xp + ' XP', content: b64e(JSON.stringify(pick(state), null, 1) + '\n') };
      if (store.sha) body.sha = store.sha;
      let res;
      try { res = await fetch(store.url(), { method: 'PUT', headers: Object.assign({ 'Content-Type': 'application/json' }, store.headers()), body: JSON.stringify(body) }); } catch (e) { store.dirty = true; return store.fail(null); }
      if ((res.status === 409 || res.status === 422) && !retried) {
        try { const g = await fetch(store.url(), { headers: store.headers(), cache: 'no-store' }); if (g.ok) { const j = await g.json(); store.sha = j.sha; const remote = JSON.parse(b64d(j.content)); if (remote && remote.v === 1) adopt(remote); } } catch (e) { /* fall through to the retry */ }
        return store.push(true);
      }
      if (!res.ok) { store.dirty = true; return store.fail(res); }
      try { store.sha = (await res.json()).content.sha; } catch (e) { store.sha = null; }
      store.dirty = false; store.last = new Date(); store.set('ok'); return true;
    },

    exportText() { return JSON.stringify(pick(state), null, 1) + '\n'; },
    // Merge two progress records the way the app does (a's preferences win). Used by tools/merge_progress.js.
    merge(a, b) { return merge(fill(a), fill(b)); },
    importText(text) {
      let o; try { o = JSON.parse(text); } catch (e) { return false; }
      if (!o || o.v !== 1 || typeof o.lessons !== 'object') return false;
      adopt(o); store.save(true); return true;
    },
    // Erase everything, here and in the repo. The one place where a copy is overwritten instead of merged.
    async reset() {
      const keep = { gh: state.gh }; PREFS.forEach((k) => { keep[k] = state[k]; });
      for (const k in state) delete state[k];
      Object.assign(state, blank(), keep); store.save(false);
      if (store.kind === 'claude') { try { const body = pick(state); await C.doc.set(JSON.parse(JSON.stringify(body))); C.remote = canon(body); store.set('ok'); } catch (e) { store.set('err'); } }
      else if (store.configured()) await store.push();
    },
    // Called once at start-up: connect to whichever outside record this copy of the app can reach.
    start() { if (store.inClaude) claudeStart(); else if (store.github()) store.pull(); }
  });

  /* ---------- back end: the page's own database inside Claude ----------
     One document per viewer, in that viewer's private area. A live listener merges in
     progress made on other devices; writes go out one at a time and only when something changed. */
  const C = { doc: null, confirmed: false, writing: false, again: false, dead: false, remote: null };
  const canon = (v) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.keys(x).sort().reduce((o, key) => { o[key] = x[key]; return o; }, {}) : x));
  async function claudeStart() {
    let db = null, id = null;
    try { const user = await window.claude.use('user'); db = await window.claude.use('db'); id = user ? await user.id() : null; } catch (e) { db = null; }
    if (!db || !id) return;                       // not offered in this view: the browser copy is all there is
    C.doc = db.doc('data/users/' + id + '/progress'); store.kind = 'claude'; store.set('busy');
    const slow = setTimeout(() => { if (!C.confirmed) store.set('offline'); }, 10000);
    C.doc.onSnapshot((snap) => {
      const remote = snap.exists ? snap.data() : null;
      if (remote && remote.v === 1) {
        C.remote = canon(pick(remote));
        adopt(JSON.parse(JSON.stringify(remote)));   // snapshots are frozen: work on a copy
      }
      // Until the database itself has answered, an empty result proves nothing: do not write over it.
      if (!snap.metadata || !snap.metadata.fromCache) { clearTimeout(slow); C.confirmed = true; claudePush(); }
    }, () => { clearTimeout(slow); C.dead = true; store.set('err'); });
  }
  async function claudePush() {
    if (!C.doc || C.dead) return false;
    if (!C.confirmed) { store.dirty = true; return false; }
    if (C.writing) { C.again = true; return false; }
    const body = pick(state), txt = canon(body);
    if (!state.updated || txt === C.remote) { store.dirty = false; if (state.updated) store.last = store.last || new Date(); store.set('ok'); return true; }
    C.writing = true; store.set('busy');
    try { await C.doc.set(JSON.parse(JSON.stringify(body))); C.remote = txt; store.dirty = false; store.last = new Date(); store.set('ok'); }
    catch (e) { store.dirty = true; store.set('err'); }
    C.writing = false; if (C.again) { C.again = false; claudePush(); }
    return true;
  }
  window.addEventListener('online', () => { if (store.dirty) store.push(); });

  /* ---------- lesson progress, XP, sessions ---------- */
  E.prog = (id) => state.lessons[id] || (state.lessons[id] = { step: 0, done: false, stars: 0, a: {}, xp: {} });
  E.peek = (id) => state.lessons[id] || { step: 0, done: false, stars: 0, a: {}, xp: {} };
  const today = () => { const d = E.day(); let s = state.sessions.find((x) => x.d === d); return s || null; };
  const addXp = (n) => { state.xp += n; const s = today(); if (s) s.xp += n; else state.pend = (state.pend || 0) + n; };
  // XP is paid once per piece of evidence: replaying a lesson pays nothing.
  E.award = (id, key, n) => { const p = E.prog(id); if (p.xp[key]) return 0; p.xp[key] = n; addXp(n); return n; };
  E.awardReview = (n) => addXp(n);
  // A session = a day on which a lesson or a review was finished.
  E.logSession = () => { const d = E.day(); if (!today()) { state.sessions.push({ d, xp: state.pend || 0 }); } delete state.pend; };

  // Weekly streak with slack: consecutive weeks (Mon–Sun) with 4 or more sessions. Two weak weeks are forgiven.
  const monday = (day) => { const [y, m, d] = day.split('-').map(Number); const dt = new Date(y, m - 1, d); return E.addDays(day, -((dt.getDay() + 6) % 7)); };
  E.week = () => {
    const per = {}; state.sessions.forEach((s) => { const w = monday(s.d); per[w] = (per[w] || 0) + 1; });
    const now = monday(E.day()), first = state.sessions.length ? monday(state.sessions[0].d) : now;
    let streak = 0, freezes = 2, gap = 0;
    for (let w = E.addDays(now, -7); w >= first; w = E.addDays(w, -7)) {
      if ((per[w] || 0) >= 4) { streak++; freezes -= gap; gap = 0; } else if (++gap > freezes) break;
    }
    if ((per[now] || 0) >= 4) streak++;
    return { count: per[now] || 0, streak };
  };
})();
