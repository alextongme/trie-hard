/* Trie Hard — a small LeetCode-style practice page that runs Python in the browser.
 * Problems register themselves on window.DRILLS (see problems/*.js).
 * Your Python runs on Pyodide (CPython compiled to WebAssembly) inside a Web
 * Worker built from a Blob, so it works from a plain file:// page. Each test has
 * a time limit; a hung test gets the worker killed and the runtime reloaded.
 */
(function () {
  'use strict';

  const PROBLEMS = window.DRILLS || [];
  const STORY = window.CHAPTERS || {};
  const $ = (sel) => document.querySelector(sel);
  const chapterOf = (p) => (p && STORY[p.id]) || null;
  const isPhone = () => window.matchMedia('(max-width: 759px)').matches;

  // ---------- persistence ----------
  const store = {
    locked: false, // true while a ?beat= preview is open: nothing is written
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); }
      catch (_) { return fallback; }
    },
    set(key, value) { if (store.locked) return; try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* private mode etc. */ } },
    del(key) { if (store.locked) return; try { localStorage.removeItem(key); } catch (_) {} },
  };
  const codeKey = (p) => `drill:code:${p.id}`;
  const solvedKey = (p) => `drill:solved:${p.id}`;
  const unlockedKey = (p) => `drill:unlocked:${p.id}`;
  // The Root replaced an earlier story whose panels used drill:seen:, so its own panels still play once.
  const seenKey = (id, beat) => `drill:seen-root:${id}:${beat}`;

  // ---------- chapters (story.js) ----------
  // The problems with a chapter in story.js, in story order. A chapter opens when every chapter
  // before it is solved, and a solved chapter stays open.
  const CHAPTERS = PROBLEMS.filter(chapterOf).sort((a, b) => chapterOf(a).number - chapterOf(b).number);
  const isSolved = (p) => store.get(solvedKey(p), false);
  const isOpen = (p) => { const i = CHAPTERS.indexOf(p); return i >= 0 && CHAPTERS.slice(0, i).every(isSolved); };
  const frontier = () => CHAPTERS.find((p) => !isSolved(p)) || CHAPTERS[CHAPTERS.length - 1];

  // ---------- parts ----------
  // A problem can come in parts. Part k+1 unlocks when Run all passes on part k, and it runs
  // against the same code, so each part is a follow-up to the one before. Tests carry `part`.
  const partsOf = (p) => (Array.isArray(p.parts) && p.parts.length ? p.parts : null);
  const unlockedOf = (p) => {
    const parts = partsOf(p);
    return parts ? Math.min(parts.length, Math.max(1, store.get(unlockedKey(p), 1))) : 1;
  };
  const partOfTest = (t) => t.part || 1;

  // ---------- hidden test harness ----------
  // A starter can end with a "# ----- / # Test harness" block. The editor shows only what comes
  // before it; the block is appended again at run time, after the user's code, so tracebacks
  // keep their line numbers.
  const HARNESS_RE = /^# -{10,}[ \t]*$/m;
  function splitStarter(starter) {
    const m = HARNESS_RE.exec(starter || '');
    if (!m) return { stub: starter || '', harness: '' };
    return { stub: starter.slice(0, m.index).replace(/\s+$/, '') + '\n', harness: starter.slice(m.index) };
  }
  const stubOf = (p) => splitStarter(p.starter).stub;
  const harnessOf = (p) => splitStarter(p.starter).harness;
  // Code saved before the harness was hidden still carries it; strip it once on load.
  function withoutHarness(p, code) {
    const h = harnessOf(p);
    const i = h && code ? code.indexOf(h) : -1;
    return i < 0 ? code : (code.slice(0, i) + code.slice(i + h.length)).replace(/\s+$/, '') + '\n';
  }
  const runnable = (p, code) => (harnessOf(p) ? code.replace(/\s+$/, '') + '\n\n\n' + harnessOf(p) : code);

  // ---------- comparators & formatters (per problem.compare) ----------
  const normalizeCanvas = (s) =>
    String(s).split('\n').map((l) => l.replace(/\s+$/, '')).join('\n').replace(/\n+$/, '');

  const COMPARE = {
    json: (expected, actual) => JSON.stringify(expected) === JSON.stringify(actual),
    canvasList: (expected, actual) =>
      Array.isArray(actual) && actual.length === expected.length &&
      expected.every((e, i) => normalizeCanvas(e) === normalizeCanvas(actual[i])),
  };

  const FORMAT = {
    json: (v) => JSON.stringify(v, null, 2),
    canvasList: (v) => {
      if (!Array.isArray(v)) return 'not a list: ' + JSON.stringify(v);
      if (v.length === 0) return '(empty list — nothing was printed)';
      return v.map((c, i) => `[${i}]\n` + String(c).split('\n').map((r) => '|' + r + '|').join('\n')).join('\n');
    },
  };

  const formatInput = (input) =>
    input.map((arg) => (typeof arg === 'string' ? (arg === '' ? '(empty string)' : arg) : JSON.stringify(arg, null, 2))).join('\n---\n');

  // ---------- worker (this function's source is stringified into a Blob) ----------
  function workerMain() {
    const PYODIDE_BASE = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';

    // Python-side harness: loads the solution, runs one test at a time, captures
    // prints and tracebacks, and hands JSON back to JS.
    const HARNESS = String.raw`
import contextlib, io, json, linecache, sys, time, traceback

_drill_fn = None

def _drill_format_exc(e):
    tb = e.__traceback__
    while tb is not None and tb.tb_frame.f_code.co_filename != "solution.py":
        tb = tb.tb_next
    if tb is None:
        return "".join(traceback.format_exception_only(type(e), e)).rstrip()
    return "".join(traceback.format_exception(type(e), e, tb)).rstrip()

def _drill_load(code, entry):
    global _drill_fn
    _drill_fn = None
    # register the source so tracebacks can show the offending line
    linecache.cache["solution.py"] = (len(code), None, code.splitlines(True), "solution.py")
    try:
        ns = {"__name__": "__drill__"}
        exec(compile(code, "solution.py", "exec"), ns)
    except BaseException as e:
        return json.dumps({"ok": False, "error": _drill_format_exc(e)})
    fn = ns.get(entry)
    if not callable(fn):
        return json.dumps({"ok": False, "error": "No function named %s was found. Keep the starter signature." % entry})
    _drill_fn = fn
    return json.dumps({"ok": True})

def _drill_default(o):
    if isinstance(o, (set, frozenset)):
        try:
            return sorted(o)
        except TypeError:
            return list(o)
    return repr(o)

def _drill_run_one(args_json):
    args = json.loads(args_json)
    buf = io.StringIO()
    t0 = time.perf_counter()
    try:
        with contextlib.redirect_stdout(buf), contextlib.redirect_stderr(buf):
            result = _drill_fn(*args)
        payload = {"ok": True, "result": result}
    except BaseException as e:
        payload = {"ok": False, "error": _drill_format_exc(e)}
    payload["ms"] = (time.perf_counter() - t0) * 1000
    payload["logs"] = buf.getvalue()
    try:
        return json.dumps(payload, default=_drill_default, allow_nan=False)
    except Exception:
        payload["result"] = repr(payload.get("result"))
        return json.dumps(payload, default=_drill_default)
`;

    let pyodide = null;
    const ready = (async () => {
      try {
        importScripts(PYODIDE_BASE + 'pyodide.js');
        pyodide = await loadPyodide({ indexURL: PYODIDE_BASE });
        pyodide.runPython(HARNESS);
        const python = pyodide.runPython('import sys; "%d.%d.%d" % sys.version_info[:3]');
        self.postMessage({ type: 'ready', python, pyodide: pyodide.version });
        return true;
      } catch (err) {
        self.postMessage({ type: 'init-error', message: String((err && err.message) || err) });
        return false;
      }
    })();

    self.onmessage = async (e) => {
      if (!(await ready)) return;
      const { code, entry, tests } = e.data;
      const load = pyodide.globals.get('_drill_load');
      const runOne = pyodide.globals.get('_drill_run_one');
      try {
        const loaded = JSON.parse(load(code, entry));
        if (!loaded.ok) { self.postMessage({ type: 'fatal', message: loaded.error }); return; }
        for (let i = 0; i < tests.length; i++) {
          self.postMessage({ type: 'start', index: i });
          const out = JSON.parse(runOne(JSON.stringify(tests[i].input)));
          self.postMessage({
            type: 'result', index: i, ms: out.ms,
            actual: out.ok ? out.result : undefined,
            error: out.ok ? undefined : out.error,
            logs: out.logs ? [out.logs.replace(/\n$/, '')] : [],
          });
        }
        self.postMessage({ type: 'done' });
      } catch (err) {
        self.postMessage({ type: 'fatal', message: String((err && err.message) || err) });
      } finally {
        load.destroy(); runOne.destroy();
      }
    };
  }

  // ---------- runtime lifecycle ----------
  let worker = null;
  let pyReady = false;
  let activeRun = null;
  let timeoutId = null;

  function setRuntimeStatus(text, cls) {
    const el = $('#runtime-status');
    el.textContent = text;
    el.className = 'lang' + (cls ? ' ' + cls : '');
  }

  function refreshButtons() {
    const enabled = pyReady && !activeRun;
    $('#btn-run').disabled = !enabled;
    $('#btn-run-all').disabled = !enabled;
  }

  function createWorker() {
    const blob = new Blob(['(' + workerMain.toString() + ')();'], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    worker = new Worker(url);
    URL.revokeObjectURL(url);
    pyReady = false;
    setRuntimeStatus('Loading Python…');
    refreshButtons();

    worker.onmessage = (e) => {
      const m = e.data;
      if (m.type === 'ready') {
        pyReady = true;
        $('#py-loading').hidden = true;
        setRuntimeStatus('Python ready', 'ready');
        $('#runtime-status').title = `Python ${m.python} · Pyodide ${m.pyodide}`;
        refreshButtons();
      } else if (m.type === 'init-error') {
        setRuntimeStatus('Python failed to load', 'error');
        $('#py-loading').hidden = true;
        const s = $('#results-summary');
        s.className = 'fail';
        s.textContent = `Couldn't load the Python runtime from the CDN — are you online? (${m.message})`;
      } else if (activeRun) {
        activeRun.handle(m);
      }
    };
    worker.onerror = (e) => {
      if (activeRun) activeRun.fail(e.message || 'Worker error');
      else setRuntimeStatus('Python failed to load', 'error');
    };
  }

  function restartWorker() {
    if (worker) worker.terminate();
    worker = null;
    clearTimeout(timeoutId);
    activeRun = null;
    createWorker();
  }

  function cancelRun() {
    if (activeRun) restartWorker(); // the only way to stop running Python is to kill the worker
  }

  function runTests(problem, code, tests, onUpdate) {
    const limit = problem.timeLimitMs || 5000;
    const compare = COMPARE[problem.compare] || COMPARE.json;
    const results = tests.map(() => ({ status: 'pending' }));
    const finish = () => { clearTimeout(timeoutId); activeRun = null; onUpdate(results, true); };

    activeRun = {
      handle(m) {
        if (m.type === 'fatal') {
          results.forEach((r) => { r.status = 'error'; r.error = m.message; });
          finish();
        } else if (m.type === 'start') {
          results[m.index].status = 'running';
          clearTimeout(timeoutId);
          timeoutId = setTimeout(() => {
            results[m.index] = { status: 'timeout', ms: limit, error: `Time limit exceeded (${limit} ms). Infinite loop?` };
            results.forEach((r, i) => { if (i > m.index) r.status = 'skipped'; });
            activeRun = null;
            onUpdate(results, true);
            restartWorker(); // Python is stuck; reload the runtime
          }, limit);
          onUpdate(results, false);
        } else if (m.type === 'result') {
          clearTimeout(timeoutId);
          const r = results[m.index];
          r.ms = m.ms; r.logs = m.logs;
          if (m.error) { r.status = 'error'; r.error = m.error; }
          else { r.actual = m.actual; r.status = compare(tests[m.index].expected, m.actual) ? 'pass' : 'fail'; }
          onUpdate(results, false);
        } else if (m.type === 'done') {
          finish();
        }
      },
      fail(message) {
        results.forEach((r) => { if (r.status === 'pending' || r.status === 'running') { r.status = 'error'; r.error = message; } });
        finish();
      },
    };
    worker.postMessage({ code, entry: problem.entry, tests: tests.map((t) => ({ input: t.input })) });
  }

  // ---------- editor ----------
  let cm = null;
  const textarea = $('#editor');

  function getCode() { return cm ? cm.getValue() : textarea.value; }
  function setCode(code) { if (cm) cm.setValue(code); else textarea.value = code; }

  // Tab indents inside the editor. Esc then Tab (or Shift-Tab) leaves it: Esc adds a key map that
  // unbinds Tab, so the browser moves focus. (Returning CodeMirror.Pass wouldn't do: the default key
  // map binds Tab too.) Any other key, or leaving the editor, takes the map off again.
  const LEAVE = { Tab: false, 'Shift-Tab': false };
  let escaped = false;
  const arm = () => { if (!escaped) { escaped = true; cm.addKeyMap(LEAVE); } };
  const disarm = () => { if (escaped) { escaped = false; cm.removeKeyMap(LEAVE); } };

  function makeEditor() {
    if (window.CodeMirror) {
      cm = CodeMirror.fromTextArea(textarea, {
        mode: 'python',
        theme: 'noir',
        lineNumbers: true,
        indentUnit: 4,
        tabSize: 4,
        indentWithTabs: false,
        autoCloseBrackets: true,
        matchBrackets: true,
        extraKeys: {
          'Cmd-/': 'toggleComment', 'Ctrl-/': 'toggleComment',
          Esc: arm,
          Tab: 'indentMore', 'Shift-Tab': 'indentLess',
          'Cmd-Enter': runSamples, 'Ctrl-Enter': runSamples,
          'Shift-Cmd-Enter': runAll, 'Shift-Ctrl-Enter': runAll,
        },
      });
      cm.on('change', scheduleSave);
      cm.on('keydown', (_, e) => { if (e.key !== 'Escape' && e.key !== 'Tab') disarm(); });
      cm.on('blur', disarm);
    } else {
      // Offline fallback: plain textarea with Tab → four spaces.
      textarea.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
          e.preventDefault();
          const s = textarea.selectionStart, en = textarea.selectionEnd;
          textarea.value = textarea.value.slice(0, s) + '    ' + textarea.value.slice(en);
          textarea.selectionStart = textarea.selectionEnd = s + 4;
          scheduleSave();
        }
      });
      textarea.addEventListener('input', scheduleSave);
    }
  }

  let saveTimer = null;
  function scheduleSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      if (!current) return;
      const code = getCode();
      if (code !== store.get(codeKey(current), stubOf(current))) store.set(codeKey(current), code);
    }, 300);
  }

  // ---------- rendering ----------
  let current = null;
  let currentPart = 1;

  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function renderMarkdown(md) {
    if (window.marked) {
      try { return marked.parse(md, { gfm: true, breaks: false }); } catch (_) { /* fall through */ }
    }
    return '<pre style="white-space:pre-wrap">' + escapeHtml(md) + '</pre>';
  }

  // Easier reading: colour the code examples, and fold the reference sections (how the
  // tests work, follow-ups) so the first screen is just the problem. Only blocks that contain a
  // call are coloured; ASCII grids would read as Python comments.
  const FOLDED = /^(clarifications|tests|interview follow-ups|follow-ups to talk through)$/i;
  const CALL_LINE = /^\s*[A-Za-z_][\w.]*\(/m;
  function tidyDescription(root) {
    root.querySelectorAll('a[href^="http"]').forEach((a) => { a.target = '_blank'; a.rel = 'noopener'; });
    if (window.CodeMirror && CodeMirror.runMode) {
      root.querySelectorAll('pre > code').forEach((code) => {
        const text = code.textContent;
        if (!CALL_LINE.test(text)) return;
        code.textContent = '';
        CodeMirror.runMode(text, 'python', code);
        code.parentElement.classList.add('cm-s-noir');
      });
    }
    root.querySelectorAll('h2').forEach((h) => {
      if (!FOLDED.test(h.textContent.trim())) return;
      const box = document.createElement('details');
      box.className = 'fold';
      const summary = document.createElement('summary');
      summary.textContent = h.textContent;
      box.appendChild(summary);
      let next = h.nextElementSibling;
      while (next && next.tagName !== 'H2') { const after = next.nextElementSibling; box.appendChild(next); next = after; }
      h.replaceWith(box);
    });
    // A follow-up's answer is a blockquote nested under its bullet; hide it behind its own toggle.
    root.querySelectorAll('li > blockquote').forEach((quote) => {
      const answer = document.createElement('details');
      answer.className = 'answer';
      const summary = document.createElement('summary');
      summary.textContent = 'Show answer';
      answer.appendChild(summary);
      answer.addEventListener('toggle', () => { summary.textContent = answer.open ? 'Hide answer' : 'Show answer'; });
      quote.replaceWith(answer);
      while (quote.firstChild) answer.appendChild(quote.firstChild);
    });
  }

  function testsFor(problem) {
    return problem.tests || (window.DRILL_TESTS && window.DRILL_TESTS[problem.id]) || [];
  }

  // Run samples: this part's sample tests. Run all: every test of this part and the parts before it.
  function testsToRun(problem, which, part) {
    const all = testsFor(problem);
    if (!partsOf(problem)) return which === 'all' ? all : all.filter((t) => !t.hidden);
    return which === 'all'
      ? all.filter((t) => partOfTest(t) <= part)
      : all.filter((t) => partOfTest(t) === part && !t.hidden);
  }

  const lockIcon = (label) =>
    `<svg class="padlock" role="img" aria-label="${label}" viewBox="0 0 16 16">` +
    `<path fill="currentColor" d="M4 7V5a4 4 0 0 1 8 0v2h1.5v8h-11V7H4zm2 0h4V5a2 2 0 0 0-4 0v2z"/></svg>`;

  // The top bar: one group per chapter, a label that opens it and one square per panel. A square
  // fills once its panel is earned, and a click replays it. A locked chapter shows a padlock.
  function renderTopbar() {
    const nav = $('#chapters');
    nav.innerHTML = CHAPTERS.map((p) => {
      const c = chapterOf(p), open = isOpen(p), here = current === p;
      const label = open
        ? `<button type="button" class="ch-label" data-id="${p.id}"${here ? ' aria-current="page"' : ''} title="${escapeHtml(c.name)}">` +
          `<span class="ch-word">Ch </span>${c.number}</button>`
        : `<button type="button" class="ch-label" disabled title="Solve Chapter ${c.number - 1} to unlock">` +
          `<span class="ch-word">Ch </span>${c.number}${lockIcon(`Locked: solve Chapter ${c.number - 1} first`)}</button>`;
      const squares = beatsOf(p).map((b) => {
        if (!open || !earned(p, b)) return '<span class="sq" aria-hidden="true"></span>';
        const scene = escapeHtml(c.beats[b].scene);
        return `<button type="button" class="sq on" data-id="${p.id}" data-beat="${b}" title="${scene}" ` +
          `aria-label="Replay Chapter ${c.number}, ${beatName(b)}: ${scene}"></button>`;
      }).join('');
      return `<div class="chapter${here ? ' here' : ''}" role="group" aria-label="Chapter ${c.number}${open ? ': ' + escapeHtml(c.name) : ''}">` +
        `${label}<span class="squares">${squares}</span></div>`;
    }).join('');
    nav.querySelectorAll('.ch-label[data-id]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.id !== current.id) selectProblem(b.dataset.id);
    }));
    nav.querySelectorAll('.sq[data-beat]').forEach((s) => s.addEventListener('click', () =>
      playBeat(CHAPTERS.find((p) => p.id === s.dataset.id), s.dataset.beat)));
  }

  // Phones: three panes (Case, Code, Evidence), one at a time.
  function setPane(name) {
    document.body.dataset.pane = name;
    document.querySelectorAll('#phone-tabs button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pane === name)));
    if (name === 'code' && cm) cm.refresh();
  }

  // A locked chapter doesn't open: the visitor lands on the first unsolved one instead. A ?beat=
  // preview opens its chapter, locked or not.
  function selectProblem(id, how = {}) {
    let p = CHAPTERS.find((x) => x.id === id);
    if (!p || (!how.preview && !isOpen(p))) p = frontier();
    if (!p) return;
    cancelRun();
    current = p;
    location.hash = p.id;
    store.set('drill:last', p.id);

    currentPart = unlockedOf(p);
    const desc = $('#case-body');
    const c = chapterOf(p);
    const kicker = [`Chapter ${c.number}`, p.title, p.difficulty];
    desc.innerHTML =
      `<header class="case-head"><div class="stamp" hidden>Closed</div><h1 id="problem-title">${escapeHtml(c.name)}</h1>` +
      `<div class="case-kicker">${kicker.map(escapeHtml).join(' · ')}</div>` +
      `<button type="button" class="replay">&#9654; Replay scene</button>` +
      `</header>` + renderMarkdown(p.description || '');
    desc.querySelector('.replay').addEventListener('click', () => playBeat(current, sceneBeat()));
    tidyDescription(desc);
    if (partsOf(p)) {
      // The part tabs go after the shared prompt and before its folded sections.
      const box = document.createElement('div');
      box.id = 'parts';
      desc.insertBefore(box, desc.querySelector(':scope > details.fold'));
    }
    renderPart();
    $('#description').scrollTop = 0;

    setCode(withoutHarness(p, store.get(codeKey(p), stubOf(p))));
    $('#harness-note').textContent = harnessOf(p) ? `· test harness (${p.entry}) runs hidden below your code` : '';
    if (cm) { cm.clearHistory(); cm.focus(); }

    renderStory();
    if (!store.locked && !store.get(seenKey(p.id, 'open'), false)) playBeat(p, 'open');
  }

  function renderChips() {
    // Difficulty lives in the case header; the toolbar keeps only the part.
    // Tags are never shown: naming the technique gives the problem away.
    const parts = partsOf(current);
    $('#problem-chips').innerHTML = parts ? `<span class="chip part">Part ${currentPart} of ${parts.length}</span>` : '';
  }

  const padlock = (n) => lockIcon(`Locked: pass Part ${n} first`);

  // Tabs plus the current part's text. A locked part shows a padlock, and its text isn't rendered.
  function renderPart() {
    renderChips();
    resetResults();
    const parts = partsOf(current);
    const box = $('#parts');
    if (!parts || !box) return;
    const unlocked = unlockedOf(current);
    const tabs = parts.map((part, i) => {
      const n = i + 1;
      if (n > unlocked) {
        return `<button type="button" role="tab" disabled aria-selected="false" title="Pass Part ${n - 1} to unlock">` +
          `Part ${n}${padlock(n - 1)}</button>`;
      }
      return `<button type="button" role="tab" data-part="${n}" aria-selected="${n === currentPart}"` +
        `${n === currentPart ? ' class="active"' : ''}>Part ${n} · ${escapeHtml(part.title)}</button>`;
    }).join('');
    box.innerHTML = `<div class="part-tabs" role="tablist">${tabs}</div><div class="part-body"></div>`;
    const body = box.querySelector('.part-body');
    body.innerHTML = renderMarkdown(parts[currentPart - 1].description || '');
    tidyDescription(body);
    box.querySelectorAll('button[data-part]').forEach((b) =>
      b.addEventListener('click', () => selectPart(Number(b.dataset.part))));
  }

  function selectPart(n) {
    if (!current || !partsOf(current) || n < 1 || n > unlockedOf(current)) return;
    cancelRun();
    currentPart = n;
    renderPart();
    const box = $('#parts');
    if (box) $('#description').scrollTop = Math.max(0, box.offsetTop - $('#description').offsetTop - 12);
  }

  function resetResults() {
    const tests = testsFor(current);
    const parts = partsOf(current);
    const samples = testsToRun(current, 'samples', currentPart).length;
    const all = testsToRun(current, 'all', currentPart).length;
    const s = $('#results-summary');
    s.className = 'muted';
    if (parts) {
      const earlier = currentPart > 1 ? `, including Part${currentPart > 2 ? 's 1–' + (currentPart - 1) : ' 1'} again` : '';
      s.textContent = `${samples} sample test${samples === 1 ? '' : 's'} for Part ${currentPart}. Run all runs ${all}${earlier}.`;
    } else {
      s.textContent = `${samples} sample test${samples === 1 ? '' : 's'}, ${tests.length - samples} extra. Run the samples to see results here.`;
    }
    $('#results-list').innerHTML = '';
  }

  function diffBlock(expectedStr, actualStr) {
    const a = expectedStr.split('\n'), b = actualStr.split('\n');
    const n = Math.max(a.length, b.length);
    const left = [], right = [];
    for (let i = 0; i < n; i++) {
      const la = a[i] === undefined ? '' : a[i], lb = b[i] === undefined ? '' : b[i];
      const same = la.replace(/\s+$/, '') === lb.replace(/\s+$/, '');
      left.push(`<span class="line${same ? '' : ' diff'}">${escapeHtml(la)}</span>`);
      right.push(`<span class="line${same ? '' : ' diff'}">${escapeHtml(lb)}</span>`);
    }
    return `<div class="cols"><div><h4>Expected</h4><pre>${left.join('\n')}</pre></div><div><h4>Your output</h4><pre>${right.join('\n')}</pre></div></div>`;
  }

  function renderResults(tests, results, done, which, part) {
    const fmt = FORMAT[current.compare] || FORMAT.json;
    const parts = partsOf(current);
    const list = $('#results-list');
    const passed = results.filter((r) => r.status === 'pass').length;
    const finished = results.filter((r) => !['pending', 'running'].includes(r.status)).length;
    const totalMs = results.reduce((s, r) => s + (r.ms || 0), 0);

    const summary = $('#results-summary');
    if (!done) {
      summary.className = 'muted';
      summary.textContent = `Running… ${finished}/${results.length}`;
    } else if (passed === results.length) {
      summary.className = 'pass';
      summary.textContent = `✓ ${passed}/${results.length} passed · ${totalMs.toFixed(1)} ms`;
    } else {
      summary.className = 'fail';
      summary.textContent = `✗ ${passed}/${results.length} passed · ${totalMs.toFixed(1)} ms`;
    }

    list.innerHTML = results.map((r, i) => {
      const t = tests[i];
      const label = { pass: 'PASS', fail: 'FAIL', error: 'ERROR', timeout: 'TIMEOUT', running: 'RUN…', pending: '·', skipped: 'SKIP' }[r.status];
      const open = ['fail', 'error', 'timeout'].includes(r.status) ? ' open' : '';
      let body = '';
      if (r.status !== 'pending' && r.status !== 'running' && r.status !== 'skipped') {
        body += `<h4>Input</h4><pre>${escapeHtml(formatInput(t.input))}</pre>`;
        if (r.error) body += `<h4>Error</h4><pre class="error">${escapeHtml(r.error)}</pre>`;
        if (r.status === 'fail' || r.status === 'pass') body += diffBlock(fmt(t.expected), fmt(r.actual));
        if (r.logs && r.logs.length) body += `<h4>print() output</h4><pre>${escapeHtml(r.logs.join('\n'))}</pre>`;
      }
      const name = parts && partOfTest(t) < part ? `Part ${partOfTest(t)} · ${t.name}` : t.name;
      return `<details class="test${open ? ' bad' : ''}"${open}>
        <summary><span class="badge ${r.status}">${label}</span><span class="t-name">${escapeHtml(name)}</span>${t.hidden ? '<span class="t-hidden">extra</span>' : ''}<span class="t-ms">${r.ms != null ? r.ms.toFixed(1) + ' ms' : ''}</span></summary>
        ${body ? `<div class="body">${body}</div>` : ''}
      </details>`;
    }).join('');

    if (!done || passed !== results.length || which !== 'all') return;
    if (parts && part < parts.length) {
      // Passing Run all on a part unlocks the next one.
      const next = part + 1;
      const fresh = unlockedOf(current) < next;
      if (fresh) store.set(unlockedKey(current), next);
      summary.insertAdjacentHTML('beforeend',
        ` <button type="button" class="primary next-part">${fresh ? `Part ${next} unlocked` : `Go to Part ${next}`} →</button>`);
      summary.querySelector('.next-part').addEventListener('click', () => selectPart(next));
      if (fresh) {
        refreshTabs();
        renderStory();
        if (!store.get(seenKey(current.id, `part-${next}`), false)) playBeat(current, `part-${next}`, { unlock: true });
      }
      return;
    }
    if (parts) summary.insertAdjacentText('beforeend', ` · all ${parts.length} parts solved`);
    const fresh = !isSolved(current);
    store.set(solvedKey(current), true);
    chapterSolved(current, fresh);
  }

  // Unlock the next tab in place, without re-rendering the part text or clearing the results.
  function refreshTabs() {
    const unlocked = unlockedOf(current);
    const parts = partsOf(current);
    document.querySelectorAll('#parts .part-tabs button').forEach((b, i) => {
      const n = i + 1;
      if (n > unlocked || b.dataset.part) return;
      b.disabled = false;
      b.removeAttribute('title');
      b.dataset.part = String(n);
      b.textContent = `Part ${n} · ${parts[i].title}`;
      b.addEventListener('click', () => selectPart(n));
    });
  }

  function run(which) {
    if (!current || !pyReady || activeRun || $('#story').open) return;
    primeMusic();
    store.set(codeKey(current), getCode());
    const part = currentPart;
    const tests = testsToRun(current, which, part);
    if (!tests.length) { $('#results-summary').textContent = 'This problem has no tests.'; return; }
    if (isPhone() && document.body.dataset.pane === 'code') setPane('evidence');
    runTests(current, runnable(current, getCode()), tests, (results, done) => {
      renderResults(tests, results, done, which, part);
      refreshButtons();
    });
    refreshButtons();
  }
  function runSamples() { run('samples'); }
  function runAll() { run('all'); }

  // ---------- reset (two clicks, no confirm() dialog) ----------
  let resetArmed = null;
  function resetCode() {
    const btn = $('#btn-reset');
    if (resetArmed) {
      clearTimeout(resetArmed); resetArmed = null;
      btn.textContent = 'Reset code';
      setCode(stubOf(current));
      store.del(codeKey(current));
      if (cm) cm.focus();
      return;
    }
    btn.textContent = 'Click again to reset';
    resetArmed = setTimeout(() => { resetArmed = null; btn.textContent = 'Reset code'; }, 3000);
  }

  // ---------- resizable gutter ----------
  function makeGutter() {
    const gutter = $('#gutter'), desc = $('#description');
    let dragging = false;
    gutter.addEventListener('mousedown', (e) => { dragging = true; gutter.classList.add('dragging'); e.preventDefault(); });
    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      const left = $('#workspace').getBoundingClientRect().left;
      desc.style.flexBasis = Math.max(300, e.clientX - left) + 'px';
      if (cm) cm.refresh();
    });
    window.addEventListener('mouseup', () => { dragging = false; gutter.classList.remove('dragging'); });
  }

  // ---------- story (story.js: each chapter is a problem, and each part unlock plays a panel) ----------
  // A beat plays once: open when the chapter first opens, part-k when part k unlocks, and closed when
  // the last chapter's last part passes. The top bar replays earned beats.
  const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const partCount = (p) => (partsOf(p) || []).length || 1;

  function beatsOf(p) {
    const c = chapterOf(p);
    const middle = Array.from({ length: partCount(p) - 1 }, (_, i) => `part-${i + 2}`);
    return ['open', ...middle, 'closed'].filter((b) => c.beats && c.beats[b]);
  }
  function earned(p, beat) {
    if (beat === 'open') return true;
    if (beat === 'closed') return isSolved(p);
    return unlockedOf(p) >= Number(beat.slice(5));
  }
  // The case file's Replay button plays the scene for the part on screen; Part 1's is the opening.
  const sceneBeat = () => {
    const b = `part-${currentPart}`;
    return currentPart > 1 && chapterOf(current).beats[b] ? b : 'open';
  };
  const beatName = (beat) => (beat === 'open' ? 'the opening' : beat === 'closed' ? 'the ending' : `Part ${beat.slice(5)}`);
  const beatAction = (beat) => (beat === 'open' ? 'Open the file' : beat === 'closed' ? 'Close the file' : `Read Part ${beat.slice(5)}`);

  // The top bar and the stamp.
  function renderStory() {
    renderTopbar();
    const stamp = $('#case-body .stamp');
    if (stamp) stamp.hidden = !isSolved(current);
  }

  // The last part passed: the stamp slams onto the case file. The last chapter then plays its ending;
  // any other chapter, solved for the first time, hands over to the next: its opening panel, then the
  // chapter itself.
  function chapterSolved(p, fresh) {
    renderStory();
    const stamp = $('#case-body .stamp');
    if (fresh && stamp) {
      $('#description').scrollTop = 0;
      if (!reduceMotion()) { stamp.classList.remove('slam'); void stamp.offsetWidth; stamp.classList.add('slam'); }
    }
    const next = CHAPTERS[CHAPTERS.indexOf(p) + 1];
    const play = () => {
      if (!next) { if (!store.get(seenKey(p.id, 'closed'), false)) playBeat(p, 'closed'); }
      else if (fresh) playBeat(next, 'open', { then: () => selectProblem(next.id) }) || selectProblem(next.id);
    };
    if (fresh && !reduceMotion()) setTimeout(play, 450); else play();
  }

  // Opens a beat's panel; false if there's no such beat or a panel is already open.
  function playBeat(p, beat, how = {}) {
    const c = chapterOf(p);
    const entry = c && c.beats && c.beats[beat];
    if (!entry || $('#story').open) return false;
    store.set(seenKey(p.id, beat), true);
    const part = beat.startsWith('part-') ? Number(beat.slice(5)) : 0;
    openPanel(entry, {
      action: beatAction(beat),
      onClose(acted) {
        if (how.preview) { store.locked = false; return; }
        if (how.then) { how.then(); return; }
        if (part && current === p) {
          if (acted) {
            selectPart(part);
            const tab = document.querySelector(`#parts button[data-part="${part}"]`);
            if (tab) tab.focus();
          } else if (how.unlock) {
            const next = document.querySelector('#results-summary .next-part');
            if (next) next.focus();
          }
          if (acted || how.unlock) scrambleTab(part);
        }
      },
    });
    return true;
  }

  // ?beat=timeline/part-2 opens that panel straight away, locked or not. Nothing is stored until it closes.
  function previewBeat() {
    const want = new URLSearchParams(location.search).get('beat');
    if (!want) return null;
    const [id, beat] = want.split('/');
    const p = CHAPTERS.find((x) => x.id === id);
    return p && chapterOf(p).beats[beat] ? { p, beat } : null;
  }

  // ---------- the panel (a native <dialog>) ----------
  let panel = null;  // the open panel's options
  let typing = null; // the caption being typed

  function openPanel(entry, opts) {
    const dialog = $('#story');
    if (dialog.open) return;
    panel = opts;
    const frame = dialog.querySelector('.story-frame');
    const fill = entry.video ? 'video' : entry.still ? 'still' : 'text';
    frame.dataset.fill = fill;
    $('#story-scene').textContent = entry.scene || '';
    const img = dialog.querySelector('.story-still');
    img.hidden = fill !== 'still';
    if (fill === 'still') img.src = entry.still;
    const video = dialog.querySelector('.story-video');
    video.hidden = fill !== 'video';
    if (fill === 'video') {
      if (entry.still) video.poster = entry.still; else video.removeAttribute('poster');
      video.src = entry.video;
    }
    const text = entry.text || '';
    dialog.querySelector('.story-ghost').textContent = text;
    $('#story-full').textContent = text;
    $('#story-action').textContent = opts.action;
    dialog.returnValue = '';
    dialog.showModal();
    startMusic();
    if (fill === 'video' && !reduceMotion()) video.play().catch(() => {});
    typeCaption(text);
  }

  // The narration types out like a report (after Magic UI's Typing Animation, MIT). Skip, or a click
  // on the caption, finishes it. Reduced motion: the full text at once.
  function typeCaption(text) {
    const typed = $('#story .story-typed');
    const skip = $('#story-skip');
    let i = 0, timer = null;
    const finish = () => {
      clearTimeout(timer);
      typing = null;
      typed.textContent = text;
      skip.style.visibility = 'hidden';
      $('#story-action').focus();
    };
    typed.textContent = '';
    skip.style.visibility = '';
    if (reduceMotion() || !text) { finish(); return; }
    const tick = () => {
      i += 1;
      typed.textContent = text.slice(0, i);
      if (i >= text.length) finish(); else timer = setTimeout(tick, /[.,:;!?]/.test(text[i - 1]) ? 110 : 22);
    };
    timer = setTimeout(tick, 300);
    typing = { finish, stop: () => { clearTimeout(timer); typing = null; } };
  }

  // Rain for the text panel and the title card: long white streaks falling straight down, placed at random once.
  function makeRain(rain) {
    let html = '';
    for (let i = 0; i < 90; i++) {
      const h = 50 + Math.random() * 170;
      html += `<i style="left:${(Math.random() * 100).toFixed(2)}%;--h:${h.toFixed(0)}px;--o:${(0.3 + Math.random() * 0.6).toFixed(2)};` +
        `--d:${(0.45 + Math.random() * 0.5).toFixed(2)}s;--delay:-${(Math.random() * 1).toFixed(2)}s"></i>`;
    }
    rain.innerHTML = html;
  }

  // The unlocked tab's title decrypts, left to right over 800ms (after Magic UI's Hyper Text, MIT).
  function scrambleTab(n) {
    const b = document.querySelector(`#parts button[data-part="${n}"]`);
    if (!b || reduceMotion()) return;
    const final = b.textContent;
    const head = `Part ${n} · `;
    const title = final.slice(head.length);
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const start = performance.now();
    b.setAttribute('aria-label', final);
    b.style.width = b.offsetWidth + 'px';
    b.classList.add('scrambling');
    const frame = (now) => {
      const t = Math.min(1, (now - start) / 800);
      const fixed = Math.floor(t * title.length);
      b.textContent = head + [...title].map((ch, i) => (i < fixed || ch === ' ' ? ch : letters[Math.floor(Math.random() * 26)])).join('');
      if (t < 1) { requestAnimationFrame(frame); return; }
      b.textContent = final;
      b.removeAttribute('aria-label');
      b.style.width = '';
      b.classList.remove('scrambling');
    };
    requestAnimationFrame(frame);
  }

  // ---------- music (cut scenes only) ----------
  // "Night on the Docks - Sax" by Kevin MacLeod (incompetech.com), CC BY 4.0, trimmed and levelled.
  // It fades in while a panel is open, fades out when it closes, and picks up where it left off.
  // Browsers block sound until the visitor clicks or types. A run primes it, since the unlock panel
  // opens when the tests finish, outside that click; a click or key in a blocked panel starts it.
  const MUSIC_VOLUME = 0.35;
  const music = { on: store.get('drill:music', true), want: false, primed: false, fade: 0 };
  const musicEl = () => $('#story-music');

  function fadeMusic(to, ms, then) {
    const el = musicEl();
    cancelAnimationFrame(music.fade);
    const from = el.volume, start = performance.now();
    const step = (now) => {
      // A frame's timestamp can be a little before start, and volume throws outside 0..1.
      const t = Math.max(0, Math.min(1, (now - start) / ms));
      el.volume = Math.max(0, Math.min(1, from + (to - from) * t));
      if (t < 1) music.fade = requestAnimationFrame(step); else if (then) then();
    };
    music.fade = requestAnimationFrame(step);
  }
  function startMusic() {
    music.want = true;
    const el = musicEl();
    if (!music.on) return;
    if (!el.paused) { fadeMusic(MUSIC_VOLUME, 1500); return; }
    el.volume = 0;
    el.play().then(() => { if (music.want && music.on) fadeMusic(MUSIC_VOLUME, 1500); }).catch(() => {});
  }
  function quietMusic(ms) {
    const el = musicEl();
    if (el.paused) return;
    fadeMusic(0, ms, () => { if (!(music.want && music.on)) el.pause(); });
  }
  function stopMusic() { music.want = false; quietMusic(700); }
  function primeMusic() {
    const el = musicEl();
    if (music.primed || !music.on || !el.paused) return;
    music.primed = true;
    el.muted = true;
    el.volume = 0;
    el.play().then(() => { if (!music.want) el.pause(); }, () => { music.primed = false; })
      .finally(() => { el.muted = false; });
  }
  function showMusic() {
    $('#story-sound').setAttribute('aria-pressed', String(music.on));
  }
  function toggleMusic() {
    music.on = !music.on;
    store.set('drill:music', music.on);
    showMusic();
    if (music.on) { if (music.want) startMusic(); } else quietMusic(250);
  }

  function wireStory() {
    const dialog = $('#story');
    makeRain(dialog.querySelector('.story-rain'));
    showMusic();
    $('#story-sound').addEventListener('click', toggleMusic);
    const retry = () => { if (music.want && music.on && musicEl().paused) startMusic(); };
    dialog.addEventListener('pointerdown', retry);
    dialog.addEventListener('keydown', retry);
    $('#story-skip').addEventListener('click', () => { if (typing) typing.finish(); });
    dialog.querySelector('.story-caption').addEventListener('click', () => { if (typing) typing.finish(); });
    $('#story-action').addEventListener('click', () => dialog.close('action'));
    dialog.addEventListener('close', () => {
      if (typing) typing.stop();
      dialog.querySelector('.story-video').pause();
      stopMusic();
      const opts = panel;
      panel = null;
      if (opts && opts.onClose) opts.onClose(dialog.returnValue === 'action');
    });
  }

  // ---------- the title card (INTRO in story.js) ----------
  // Once, on the first visit, before Chapter 1's opening; anyone who has seen that opening never
  // gets it. Its one button is the way in (Escape does the same). The button's click primes the
  // music, so the opening that follows can play it. ?beat=intro shows the card and stores nothing.
  const INTRO = window.INTRO || null;
  const introDue = () => !!INTRO && !store.get('drill:intro', false) && !store.get(seenKey(CHAPTERS[0].id, 'open'), false);

  function showIntro(then) {
    const dialog = $('#intro');
    dialog.querySelector('.intro-kicker').textContent = INTRO.kicker || '';
    $('#intro-title').textContent = INTRO.title || '';
    $('#intro-body').innerHTML = (INTRO.lines || []).map((line) => `<p>${escapeHtml(line)}</p>`).join('');
    dialog.querySelector('.intro-sound').textContent = INTRO.sound || '';
    $('#intro-ready').textContent = INTRO.button || 'Start';
    makeRain(dialog.querySelector('.story-rain'));
    $('#intro-ready').addEventListener('click', () => { primeMusic(); dialog.close(); }, { once: true });
    dialog.addEventListener('close', () => { store.set('drill:intro', true); then(); }, { once: true });
    dialog.showModal();
    // Focus the button without scrolling to it: on a short phone the card has to start at its title.
    $('#intro-ready').focus({ preventScroll: true });
    dialog.scrollTop = 0;
  }

  // ---------- boot ----------
  function boot() {
    makeEditor();
    makeGutter();
    $('#btn-run').addEventListener('click', runSamples);
    $('#btn-run-all').addEventListener('click', runAll);
    $('#btn-reset').addEventListener('click', resetCode);
    document.querySelectorAll('#phone-tabs button').forEach((b) => b.addEventListener('click', () => setPane(b.dataset.pane)));
    setPane('case');
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); e.shiftKey ? runAll() : runSamples(); }
    });
    // A hash naming a locked chapter puts the hash back instead of opening it.
    window.addEventListener('hashchange', () => {
      const id = location.hash.slice(1);
      if (!id || !current || id === current.id) return;
      const p = CHAPTERS.find((x) => x.id === id);
      if (p && isOpen(p)) selectProblem(id); else location.hash = current.id;
    });

    createWorker(); // starts downloading Pyodide right away
    wireStory();

    if (!CHAPTERS.length) {
      $('#case-body').innerHTML = '<p class="muted">No chapters. Add a problem in <code>problems/</code>, its &lt;script&gt; tags in index.html, and its chapter in story.js.</p>';
      return;
    }
    const preview = previewBeat();
    const land = () => selectProblem(location.hash.slice(1) || store.get('drill:last', ''));
    if (preview) {
      store.locked = true;
      selectProblem(preview.p.id, { preview: true });
      playBeat(preview.p, preview.beat, { preview: true });
    } else if (INTRO && new URLSearchParams(location.search).get('beat') === 'intro') {
      store.locked = true;
      land();
      showIntro(() => { store.locked = false; });
    } else if (introDue()) {
      showIntro(land);
    } else {
      land();
    }
  }

  boot();
})();
