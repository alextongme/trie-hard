/* Trie Hard — a small LeetCode-style practice page that runs Python in the browser.
 * Problems register themselves on window.DRILLS (see problems/*.js).
 * Your Python runs on Pyodide (CPython compiled to WebAssembly) inside a Web
 * Worker built from a Blob, so it works from a plain file:// page. Each test has
 * a time limit; a hung test gets the worker killed and the runtime reloaded.
 */
(function () {
  'use strict';

  const PROBLEMS = window.DRILLS || [];
  const CASES = window.CASES || {};
  const $ = (sel) => document.querySelector(sel);
  const caseOf = (p) => (p && CASES[p.id]) || null;
  const isPhone = () => window.matchMedia('(max-width: 759px)').matches;

  // ---------- persistence ----------
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); }
      catch (_) { return fallback; }
    },
    set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* private mode etc. */ } },
    del(key) { try { localStorage.removeItem(key); } catch (_) {} },
  };
  const codeKey = (p) => `drill:code:${p.id}`;
  const solvedKey = (p) => `drill:solved:${p.id}`;
  const unlockedKey = (p) => `drill:unlocked:${p.id}`;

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
        setRuntimeStatus(`Python ${m.python} · Pyodide ${m.pyodide}`, 'ready');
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
    saveTimer = setTimeout(() => { if (current) store.set(codeKey(current), getCode()); }, 300);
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

  function renderCompanyFilter() {
    const box = $('#company-filter');
    if (!box) return;
    const companies = [...new Set(PROBLEMS.map((p) => p.company).filter(Boolean))].sort();
    if (companies.length < 2) { box.hidden = true; return; }
    const selected = store.get('drill:company', '');
    box.innerHTML = ['', ...companies].map((c) =>
      `<button type="button" class="${c === selected ? 'active' : ''}" data-company="${escapeHtml(c)}">${c ? escapeHtml(c) : 'All'}</button>`
    ).join('');
    box.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      store.set('drill:company', b.dataset.company);
      renderSidebar();
    }));
  }

  function renderSidebar() {
    renderCompanyFilter();
    const ul = $('#problem-list');
    ul.innerHTML = '';
    const company = store.get('drill:company', '');
    const words = $('#problem-search').value.toLowerCase().split(/\s+/).filter(Boolean);
    const haystack = (p) => [p.title, p.id, p.company, p.difficulty, ...(p.tags || [])].join(' ').toLowerCase();
    const shown = PROBLEMS.filter((p) => (!company || p.company === company) && words.every((w) => haystack(p).includes(w)));
    if (!shown.length) ul.innerHTML = '<li class="empty muted">No matching problems.</li>';
    shown.forEach((p) => {
      const li = document.createElement('li');
      li.dataset.id = p.id;
      const active = current && current.id === p.id;
      if (active) li.classList.add('active');
      const solved = store.get(solvedKey(p), false);
      const c = caseOf(p);
      const parts = partsOf(p) && `${partsOf(p).length} parts`;
      const sub = c ? [p.title, parts] : [p.company, p.difficulty, parts];
      li.innerHTML =
        `<button type="button" class="case-row"${active ? ' aria-current="true"' : ''}>` +
        (c ? `<span class="c-num">Case ${c.number}</span> ` : '') +
        `<span class="c-name">${escapeHtml(c ? c.name : p.title)}</span> ` +
        `<span class="c-sub">${sub.filter(Boolean).map(escapeHtml).join(' · ')}</span>` +
        (c && solved ? ' <span class="c-closed">Closed</span>' : '') +
        `</button>` +
        `<button type="button" class="done-toggle${solved ? ' on' : ''}" aria-pressed="${solved}" aria-label="Done: ${escapeHtml(p.title)}" title="${solved ? 'Done. Click to undo' : 'Mark done'}">✓</button>`;
      li.querySelector('.done-toggle').addEventListener('click', () => {
        if (solved) store.del(solvedKey(p)); else store.set(solvedKey(p), true);
        renderSidebar();
      });
      li.querySelector('.case-row').addEventListener('click', () => selectProblem(p.id));
      ul.appendChild(li);
    });
    renderPicker();
  }

  // Phones: a <select> in the top bar stands in for the sidebar.
  function renderPicker() {
    const picker = $('#case-picker');
    if (!picker) return;
    picker.innerHTML = PROBLEMS.map((p) => {
      const c = caseOf(p);
      const label = c ? `Case ${c.number} · ${c.name}` : p.title;
      return `<option value="${escapeHtml(p.id)}"${current && current.id === p.id ? ' selected' : ''}>${escapeHtml(label)}</option>`;
    }).join('');
  }

  // Phones: three panes (Case, Code, Evidence), one at a time.
  function setPane(name) {
    document.body.dataset.pane = name;
    document.querySelectorAll('#phone-tabs button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pane === name)));
    if (name === 'code' && cm) cm.refresh();
  }

  function selectProblem(id) {
    const p = PROBLEMS.find((x) => x.id === id) || PROBLEMS[0];
    if (!p) return;
    cancelRun();
    current = p;
    location.hash = p.id;
    store.set('drill:last', p.id);

    currentPart = unlockedOf(p);
    const desc = $('#case-body');
    const c = caseOf(p);
    const kicker = c ? [`Case ${c.number}`, p.title, p.difficulty] : [p.company, p.difficulty, partsOf(p) && `${partsOf(p).length} parts`];
    desc.innerHTML =
      `<header class="case-head"><h1 id="problem-title">${escapeHtml(c ? c.name : p.title)}</h1>` +
      `<div class="case-kicker">${kicker.filter(Boolean).map(escapeHtml).join(' · ')}</div>` +
      ((p.tags || []).length ? `<div class="case-tags">${p.tags.map(escapeHtml).join(' · ')}</div>` : '') +
      `</header>` + renderMarkdown(p.description || '');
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

    renderSidebar();
  }

  function renderChips() {
    // Difficulty and tags live in the case header; the toolbar keeps only the part.
    const parts = partsOf(current);
    $('#problem-chips').innerHTML = parts ? `<span class="chip part">Part ${currentPart} of ${parts.length}</span>` : '';
  }

  const padlock = (n) =>
    `<svg class="padlock" role="img" aria-label="Locked: pass Part ${n} first" viewBox="0 0 16 16">` +
    `<path fill="currentColor" d="M4 7V5a4 4 0 0 1 8 0v2h1.5v8h-11V7H4zm2 0h4V5a2 2 0 0 0-4 0v2z"/></svg>`;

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
      if (fresh) refreshTabs();
      return;
    }
    if (parts) summary.insertAdjacentText('beforeend', ` · all ${parts.length} parts solved`);
    store.set(solvedKey(current), true);
    renderSidebar();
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
    if (!current || !pyReady || activeRun) return;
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

  // ---------- timer ----------
  let timerStart = null, timerAccum = 0, timerTick = null;
  function fmtTime(ms) {
    const s = Math.floor(ms / 1000);
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    const mm = String(m).padStart(2, '0'), ss = String(sec).padStart(2, '0');
    return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
  }
  function timerRender() { $('#timer-display').textContent = fmtTime(timerAccum + (timerStart ? Date.now() - timerStart : 0)); }
  function timerToggle() {
    if (timerStart) { timerAccum += Date.now() - timerStart; timerStart = null; clearInterval(timerTick); $('#timer-toggle').textContent = 'Start'; $('#timer-display').classList.remove('running'); }
    else { timerStart = Date.now(); timerTick = setInterval(timerRender, 500); $('#timer-toggle').textContent = 'Pause'; $('#timer-display').classList.add('running'); }
    timerRender();
  }
  function timerReset() { if (timerStart) timerToggle(); timerAccum = 0; timerRender(); }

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

  // ---------- boot ----------
  function boot() {
    makeEditor();
    makeGutter();
    $('#btn-run').addEventListener('click', runSamples);
    $('#btn-run-all').addEventListener('click', runAll);
    $('#btn-reset').addEventListener('click', resetCode);
    $('#timer-toggle').addEventListener('click', timerToggle);
    $('#timer-reset').addEventListener('click', timerReset);
    $('#problem-search').addEventListener('input', renderSidebar);
    $('#search-box').hidden = PROBLEMS.length < 6;
    $('#case-picker').addEventListener('change', (e) => { selectProblem(e.target.value); setPane('case'); });
    document.querySelectorAll('#phone-tabs button').forEach((b) => b.addEventListener('click', () => setPane(b.dataset.pane)));
    setPane('case');
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); e.shiftKey ? runAll() : runSamples(); }
    });
    window.addEventListener('hashchange', () => { const id = location.hash.slice(1); if (id && current && id !== current.id) selectProblem(id); });

    createWorker(); // starts downloading Pyodide right away

    if (!PROBLEMS.length) {
      $('#case-body').innerHTML = '<p class="muted">No problems registered. Add one in <code>problems/</code> and a &lt;script&gt; tag in index.html.</p>';
      return;
    }
    selectProblem(location.hash.slice(1) || store.get('drill:last', PROBLEMS[0].id));
  }

  boot();
})();
