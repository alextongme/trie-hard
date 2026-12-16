# Trie Hard

A LeetCode-style Python practice page that runs entirely in the browser: no server, no account, no
install. **Try it: [alextong.me/trie-hard](https://alextong.me/trie-hard?utm_source=github&utm_medium=bio&utm_campaign=evergreen&utm_content=footer)**

## Why I built it

I built this to practice interview problems I found on online forums but couldn't find on LeetCode.
LeetCode only grades the problems it hosts, so I wrote the judge myself, then wrote each problem with
tests I could trust.

Those forum questions stay in my private copy. The four problems here are my own, written from
scratch, and none of them is on LeetCode: an alibi timeline, a key-value database with transactions,
a package manager, and a decoder for a message written in notes. They are the four chapters of one
noir story, *The Root*, and they get harder as it goes.

## Problems come in parts

In an interview, solving the problem is rarely the end. The interviewer says "now what if..." and you
change the code you just wrote. Each problem here works the same way:

- **Part 2 unlocks when Part 1's full test run passes.** It adds a requirement, and it runs against
  the same code. A method that Part 2 asks for and you haven't written yet fails with a normal
  `AttributeError`.
- **Run all runs the earlier parts' tests again,** labelled `Part 1 · ...`, so a change that breaks
  something you already had shows up right away.
- **A problem counts as solved when its last part passes,** and that opens the next chapter. Unlocks
  are saved in the browser, and locked parts stay hidden until you get there.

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

`tools/gen_tests.py` writes every test file from the reference solutions in `tools/solutions/`. Each
is written exactly as you would paste it into the editor, and runs with the same hidden harness.

- **`oracle.py` gives the expected answers.** It is slow and easy to check by eye: the database
  copies itself on every `begin` and counts a value by looking at every key.
- **Fast solutions must agree with it on every test** before anything is written. They are built
  differently from each other (an undo log and a change list; dependent counts and dependent sets), so
  one bug can't hide in both.
- **Each speed test is aimed at a real wrong answer, and the generator proves it.** The wrong solution
  must pass every other test up to that part, then fail that one:

| Wrong answer | Caught by | What happens |
|---|---|---|
| Each sighting walks every run built so far | Timeline, Part 1 | 50,000 sightings of one man run past 5 s |
| `unaccounted` looks at every sighting | Timeline, Part 2 | 20,000 questions about 20 people run past 5 s |
| `liars` compares every pair of sightings | Timeline, Part 3 | 60,000 sightings run past 5 s |
| `liars` sorts, then compares each with every later overlap | Timeline, Part 3 | the same 60,000 sightings run past 5 s: Sal's 20,000 all overlap, one inside the next |
| `count` looks at every value | Tiny Database, Part 2 | 50,000 keys and 100,000 calls run past 5 s |
| `begin` copies the whole database | Tiny Database, Part 3 | 25,000 transactions on 100,000 keys run past 5 s |
| A recursive `install` | Package Manager, Part 1 | a chain of 50,000 packages raises `RecursionError` |
| `remove` checks every installed package | Package Manager, Part 2 | installing and removing 20,000 apps runs past 5 s |
| `read` tries every split without remembering dead ends | Decoder, Part 1 | 200 notes that almost decode run past 5 s |
| `readings` backtracks without marking dead ends | Decoder, Part 2 | 81 notes with over a trillion dead ends run past 5 s |
| Every way to fill in the blood is tried | Decoder, Part 3 | 25 hidden notes are 7²⁵ messages, past 5 s |
| Every code is checked at every position | Decoder, Part 3 | 50,000 codes against a 300-note message run past 5 s |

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
     description: `markdown...`,  // the shared prompt and Interview follow-ups
     parts: [                      // optional: leave it out for a one-part problem
       { title: 'Basics', description: `Part 1's markdown...` },
       { title: 'Follow-up', description: `Part 2's markdown...` },
     ],
     starter: `def solve(a: int, b: int) -> int:\n    # TODO\n    return 0\n`,
   });
   ```

2. Add reference solutions under `tools/solutions/<slug>/` (an `oracle.py` and at least one fast one)
   and a generator to `tools/gen_tests.py` that writes `problems/<slug>.tests.js`. Each test's `input`
   is the list of positional arguments, and its `part` says which part it belongs to.
3. Add both `<script>` tags to `index.html`, tests first, and give the problem a chapter in `story.js`:
   the page shows only problems that have one.

Descriptions fold their **Clarifications**, **Tests** and **Interview follow-ups** sections. An answer
written as a `>` blockquote under a follow-up's bullet is hidden behind an **Answer** toggle.

Code autosaves per problem in `localStorage`.

## Music

The story panels play "Night on the Docks - Sax" by Kevin MacLeod
([incompetech.com](https://incompetech.com)), licensed under
[Creative Commons: By Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). The file in
`media/music/` is trimmed (the quiet first 12 seconds are cut) and levelled. A **Music** button in each
panel turns it off, and the choice is saved.

## License

MIT, except `media/music/`, which is CC BY 4.0 (above). See [LICENSE](LICENSE).
