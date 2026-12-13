# Trie Hard

A LeetCode-style Python practice page that runs entirely in the browser: no server, no account, no
install. **Try it: [alextong.me/trie-hard](https://alextong.me/trie-hard?utm_source=github&utm_medium=bio&utm_campaign=evergreen&utm_content=footer)**

## Why I built it

I built this to practice interview problems I found on online forums but couldn't find on LeetCode.
LeetCode only grades the problems it hosts, so I wrote the judge myself, then wrote each problem with
tests I could trust.

Those forum questions stay in my private copy. This public version ships with three classic problems
written from scratch, so you can see how it works and add your own.

## Why there's no server

The hard part of a coding-practice site is running strangers' code safely. A typical judge sends your
code to a backend that has to sandbox it, limit its CPU and memory, and stay up under load.

Here the code never leaves your machine:

- **Python is [Pyodide](https://pyodide.org)**, CPython compiled to WebAssembly, so it runs inside the
  browser's own sandbox.
- **It runs in a Web Worker**, a background thread, so a slow solution can't freeze the page. The worker
  is built from a Blob, which also lets the page work when opened straight from disk (`file://`).
- **Every test has a time limit** (5 s). A test that runs over is reported as TIMEOUT, the worker is
  terminated, and a fresh Python runtime starts. Killing the thread is the only reliable way to stop
  an infinite loop, since Python code can't be interrupted from outside its thread.
- **Answers are compared as JSON.** Tuples become lists and sets become sorted lists, so you can return
  natural Python values.
- **Design problems use a hidden harness.** A starter can end with a `# ------` block (for example, one
  that replays a list of calls on your class). The editor shows only your part, and the harness is
  appended at run time.

## How the tests are made

`tools/gen_tests.py` writes every test file. Each expected answer comes from a slow solution that is
easy to check by eye, such as a brute-force pair merge or a cache kept in a plain list, and at least one
independent fast solution must agree on every case before anything is written.

The speed tests are tuned against real wrong answers: the list-based cache passes every small test and
times out on the 300,000-call stress test, and a recursive island search passes every small map and
fails the 11,000-cell snake with `RecursionError`.

```bash
python3 tools/gen_tests.py
```

## Run it locally

Open `index.html` in a browser. The first load downloads Pyodide (~10 MB) from a CDN; after that the
browser caches it. The editor ([CodeMirror](https://codemirror.net/5/)) and the markdown renderer
([marked](https://marked.js.org)) load from cdnjs with integrity hashes.

## Adding a problem

1. Create `problems/<slug>.js`:

   ```js
   window.DRILLS = window.DRILLS || [];
   window.DRILLS.push({
     id: 'slug',
     title: 'Title',
     difficulty: 'Easy | Medium | Hard',
     tags: ['array'],
     entry: 'solve',            // the Python function the tests call
     compare: 'json',           // 'json' (deep-equal) or 'canvasList' (list[str], trailing spaces ignored)
     timeLimitMs: 5000,
     description: `markdown...`,
     starter: `def solve(a: int, b: int) -> int:\n    # TODO\n    return 0\n`,
   });
   ```

2. Add a generator to `tools/gen_tests.py` that writes `problems/<slug>.tests.js`. Each test's `input`
   is the list of positional arguments.
3. Add both `<script>` tags to `index.html`, tests first.

Descriptions fold their **Clarifications**, **Tests** and **Interview follow-ups** sections. An answer
written as a `>` blockquote under a follow-up's bullet is hidden behind an **Answer** toggle.

Code autosaves per problem in `localStorage`.

## License

MIT. See [LICENSE](LICENSE).
