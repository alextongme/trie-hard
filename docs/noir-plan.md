# Trie Hard v3: the noir redesign (plan, written 2026-12-13, NOT BUILT)

Pick-up file for a fresh session. Research behind it: `docs/noir-research.md`. Nothing below is built. Live state: `alextongme/trie-hard` main at
`93e6eda` (v2, the three-part problems), served at `alextong.me/trie-hard`. v2's plan is
`.claude/v2-plan.md`; its browser check is `.claude/judge-check.mjs`.

## What Alex decided (2026-12-13)

- **Theme: noir detective comic,** in the spirit of Sin City's look. Chosen over an 80s action
  theme (his maze solver already reads 80s) and a boxing gym (boxing lives on inside case 1).
- **It's a game:** solving each part moves a story forward. He will generate stills and video for
  the story beats himself.
- **"A bit of raunchiness, like Sin City, but PG enough it slides."**
- Start from the portfolio restyle guide (`alextong-brain/3-resources/portfolio-restyle-guide.md`),
  then be as creative as needed with palette, fonts and ideas.
- **Phones:** "if u think its doable, then sure." Yes, as a reading-first layout (section 5).
- Plan only for now; Alex executes later.

## The assistant's calls (open to Alex's correction)

- **The story rides on the parts that already exist.** Each problem is a case, each part a chapter.
  No new gating: Part 2 still unlocks when Part 1's Run all passes, exactly as today. The story adds
  a panel at each unlock.
- **Every case stays open.** Someone practicing for an interview can jump to any case. The reward
  for closing all three is a finale panel, not access to anything.
- **Story in the panels, plain words on the controls.** Buttons, test labels and errors keep plain
  names (Run all tests, PASS, FAIL). The noir voice lives in the story text and the chrome, never in
  a label someone has to understand under time pressure.
- **The story is optional per problem.** A problem without a story entry renders as a plain case
  file with no panels. This keeps any private copy with extra problems working.
- **The game is finished with no art at all; visuals are an upgrade, one beat at a time.** Alex
  will generate stills and video (Seedance and similar) over weeks or months. Phases 1 and 2 ship
  now with a designed text panel for every beat: a scene line, the narration, CSS rain. Each still
  or clip that arrives later fills the same 16:9 frame, so nothing moves and no other beat changes.
  Adding one is a file drop plus one line in `story.js` (section 6). Any mix works: one case fully
  drawn, another text only, a beat with a still but no clip yet. (Shipping over polishing: the art
  never holds the game.)
- **Names are placeholders Alex can change:** the city is Null Harbor, the narrator is a private eye
  called Hardy (his face always in shadow under a hat, which also keeps AI video consistent).

## 1. The look

### Rules taken from the source (research 2026-12-13, sources at the end)

1. **Full black and full white.** The comic has no shading: shapes are solid black or solid white.
   The UI allows one grey, for muted text only.
2. **Black shapes first, few lines.** Let negative space draw the object: panels are drawn by a
   change of fill (white paper against a black page), not by outlines and boxes.
3. **Spot color is rare and tied to one thing.** One spot color per case, tied to one character and
   reused on that case's primary button, stamp and active state. Nothing else gets color.
4. **Lettering is hand-made caps in the comic.** In the UI that becomes a heavy condensed display
   face for titles only, never for paragraphs.

### Palette

| Token | Hex | Use |
|---|---|---|
| `--ink` | `#000000` | the page, sidebar, editor, story panels |
| `--paper` | `#FFFFFF` | the case file (problem text) and text on black |
| `--smoke` | `#9A9A9A` | muted text on black only (7.5:1) |
| `--ash` | `#5F5F5F` | muted text on paper only (check it reaches 4.5:1) |
| `--spot` | per case | set on `body[data-case]` |

Spot colors (contrast measured 2026-12-13):

| Case | Spot | Hex | On black | On white | Tied to |
|---|---|---|---|---|---|
| 1 The Cooked Books | lipstick red | `#FF2A1F` | 5.6 | 3.75 | Ruby's dress |
| 2 Pier Nine | sodium-lamp orange | `#FF8A1F` | 8.9 | 2.4 | Marisol's scarf, the dock lamps |
| 3 The Blue Note | neon blue | `#4D82FF` | 6.0 | 3.5 | Lila's dress, the club sign |
| Finale | none | | | | pure black and white |

**Rule from those numbers:** spot-colored *text* sits only on black. On white paper the spot appears
only as a fill with black text on it (the stamp, the primary button). Black on every spot passes.
Orange on white fails, so never put spot text on the case file.

Why not yellow: the films' best-known spot color is a yellow villain. Using it would read as a copy.

### Type (all self-hosted woff2, see section 7)

| Face | Licence | Role | Why |
|---|---|---|---|
| **Big Shoulders Display** 800, 900 | OFL | case titles, the wordmark, tabs, buttons, the stamp | a condensed poster face drawn for the city of Chicago; reads like a 1940s marquee without going costume |
| **Courier Prime** 400, 700, italic | OFL | problem text and story captions | the case file is a typed report; Courier Prime was drawn to be read for pages (screenplays) |
| **IBM Plex Mono** 400, 600 | OFL | code editor, test results, inline code | clear 0/O and 1/l for debugging; keeps code distinct from the typed prose |

- Inline code in the case file is an inverted chip (white text on black) so it never blurs into the
  Courier body.
- Case file measure: max 68ch of Courier Prime at 16px, line-height 1.65.
- **Not used, on purpose:** brush faces (Permanent Marker, Knewave) look like a Halloween flyer at
  UI sizes; Bangers is too cartoon; Special Elite would be a second typewriter; the fan-made
  "Sin City" font imitates the logo and is non-commercial; the 2005 posters used Comic Sans.

### What gets deleted (don't bring back)

The blue accent `#4f8cff`, green and red pass/fail colors, the yellow "medium" chip, 6px rounded
corners (comic panels are square, radius 0 everywhere), the 🔒 emoji, the `material-darker`
CodeMirror theme, and every bare `:hover`.

## 2. Layout

### Desktop (1024px and wider)

```
┌─────────────┬──────────────────────────────┬─────────────────────────────┐
│ TRIE HARD   │ (white paper)                │ (black)                     │
│             │ [▓][▓][ ][ ]  story strip    │ Python 3.12 ready    Reset  │
│ ▌Case 1     │                              │ Run samples  [RUN ALL TESTS]│
│  The Cooked │ THE COOKED BOOKS             │─────────────────────────────│
│  Books  ✓   │ Case 1 · Tiny Database       │ 1 class Database:           │
│ Case 2      │ ┌Part 1┐┌Part 2┐┌Part 3 ⊘┐   │ 2     def __init__(self):   │
│ Case 3      │ text, examples, typed …      │                             │
│             │                              │─────────────────────────────│
│ Finale ⊘    │ ▇▇▇▇▇▇ show answer           │ Evidence                    │
│             │                              │ PASS  two short lists  1 ms │
│ rhino in gh │                              │ FAIL  empty string  ◀ white │
└─────────────┴──────────────────────────────┴─────────────────────────────┘
```

- **Sidebar (black):** wordmark, the case list, the finale row, keyboard hints, footer links.
  Search and the source filter stay in the code but hide when there are fewer than 6 problems
  (the source filter already hides below 2 sources).
- **Case file (white paper):** the story strip, the case title, folder tabs for the parts, the
  problem text. Left-aligned, ragged right.
- **Editor and Evidence (black):** toolbar, editor, results. Results heading reads "Evidence".
- Topbar goes away on desktop: the case title moves into the case file; the timer and the
  "Part 1 of 3" chip move to the editor toolbar. **Keep `#problem-chips .chip.part` with the
  text "Part k of n"** (the browser check reads it).

### The story strip

A row of small square panel slots at the top of the case file, one per beat (opening, Part 2,
Part 3, closed). Earned beats show their still if it has one, otherwise a black slot with the
beat's scene line in small white type, and replay their panel on click. Unearned beats are solid black with a padlock. This is
the progress bar, drawn as a comic page.

### The case list

Each row is a `<button>` (today it is an `<li>` with a click handler, which no keyboard can reach):
case number, case name, and the problem's plain name under it ("Tiny Database · 3 parts"). A
closed case shows a small spot-colored "Closed" mark. Keep `li[data-id]` and the `.done-toggle`
inside it (the browser check uses both).

## 3. The story

> **Replaced 2026-12-13 by `docs/story-plan.md`** (one murder story instead of three cases). The text
> below is what `story.js` holds today, until the new story ships.

### Where it lives

A new `story.js`, loaded after the problems and before `app.js`:

```js
window.CASES = {
  'tiny-db': {
    number: 1, name: 'The Cooked Books', spot: '#FF2A1F',
    beats: {
      open:     { scene: "Sal's Gym, Ninth Street. 11 p.m.", text: '…', still: null, video: null },
      'part-2': { scene: 'My office. Midnight.',             text: '…', still: null, video: null },
      'part-3': { scene: 'My office. 3 a.m.',                text: '…', still: null, video: null },
      closed:   { scene: 'Union Station. The last train.',   text: '…', still: null, video: null },
    },
  },
  // …
};
window.FINALE = { name: 'The Root', scene: 'The top of the tree. Midnight.', text: '…', still: null, video: null };
```

- **`still` and `video` start as `null` and are filled in one at a time** as the art arrives, e.g.
  `still: 'media/tiny-db/open.webp'`. `null` means the text panel.
- **The app never guesses whether a file exists.** Probing `media/…` for files that aren't there
  yet would log 13 "failed to load" errors, waste 13 requests, and fail the browser check, which
  counts console errors. The list in `story.js` is also the record of what art is done.
- **A clip without a still is allowed but plays with no poster;** add the still first (section 6).
- All 13 scene lines are in the table in section 6.

### When each beat plays

| Beat | Trigger | Shown |
|---|---|---|
| `open` | the case is opened for the first time | once, then replayable from the strip |
| `part-2`, `part-3` | Run all passes on the part before and unlocks this one (the existing unlock in `renderResults`) | right after the results render |
| `closed` | Run all passes on the last part (the existing "solved" branch) | the stamp lands on the case file, then the panel |
| finale | the third case closes | after that case's `closed` panel is dismissed |

Seen beats are stored as `drill:seen:<id>:<beat>`. Unlock and solved keys stay exactly as they are.

### The panel

- A native `<dialog>` over the whole app, black, with a 4px white frame. It is the one thing that
  floats.
- **The frame is always 16:9,** whatever fills it, and the caption box always sits under it, so
  adding art never moves anything.
- What fills the frame, best first: the video (the still as its poster), else the still, else the
  **text panel**: black, white CSS rain, the scene line large in Big Shoulders Display, and one
  thin spot-colored rule. The text panel is a finished design, not a "coming soon" box. A comic
  panel with only a caption in it is a real device in the source.
- Under the frame, the caption box (white box, black Courier Prime italic, the comic narration box)
  with the text typed out.
- Buttons: **Skip** (finishes the typing; a click anywhere in the caption does the same), then the
  action: "Read Part 2" / "Read Part 3" / "Close the file". Esc closes. Focus goes to the action
  button when typing ends, and back to the "Part k unlocked" button in the results when the dialog
  closes.
- **Reduced motion:** no typing, no rain, no autoplay. The still and the full text appear at once.
- **Preview any beat:** `index.html?beat=tiny-db/part-2` (or `?beat=finale`) opens that beat's
  panel straight away without touching progress, so a new visual can be checked without solving
  the case again. It works on the live site too; it reveals only story text, never answers.

### The stamp

"CASE CLOSED" in Big Shoulders Display 900, black text on a spot-colored block, rotated −6°, with an
ink-texture mask (an SVG noise mask, no image file). It slams once: scale 1.5 to 1 and opacity 0 to
1 over 180ms with a hard ease-out. It stays on the case file of every closed case. Reduced motion:
it is just there.

### Draft story text (first-person narration, Hardy)

Every beat foreshadows the part it unlocks. Raunch rule: innuendo, lipstick, legs, a kiss, a red
dress. Nobody undressed, no blood, no drugs beyond gin and a cigarette. These are drafts for Alex to
rewrite; fiction, not his own voice, so the vault voice guide does not apply to them.

**Case 1, The Cooked Books** (Tiny Database; red, Ruby)
- **open:** Sal Moretti runs a boxing gym and a betting book, and only one of them makes money.
  Tonight his best fighter goes down in the fourth. Before I read Sal's ledger, I start one of my
  own: every name, every bet, and a way to scratch one out.
- **part-2** (count): Ruby does Sal's numbers. Ruby also does a red dress like it's a crime, and in
  this town it might be. She leans on my desk and lets me look. "Don't read the bets, detective.
  Count them. Count who's betting on the bum."
- **part-3** (transactions): Four hundred bets on the bum, and every one is gone by morning.
  Somebody opens the book, writes, and tears the page out before the ink dries. Ruby says she
  doesn't know who. Her lipstick on my glass says she does.
- **closed:** Every torn page leads back to one pen. Sal goes down in the first. Ruby leaves on the
  midnight train with my umbrella and most of my good sense.

**Case 2, Pier Nine** (Package Manager; orange, Marisol)
- **open:** Crates come off the boats at Pier Nine and nobody signs for them. Every crate needs a
  man, and every man needs a boss. You don't get to the boss without going through his men first,
  in order.
- **part-2** (remove): Marisol runs the night ferry and laughs like she's already been paid. She
  tells me how to take the ring apart. Pull a boss, and the muscle that only worked for him walks
  too. "Pull one somebody still needs, sugar, and the whole pier comes for you."
- **part-3** (cycles): Then the paper stops making sense. Vic answers to Lou, and Lou answers to
  Vic. A circle with no top, drawn that way so nobody ever takes the fall. Nobody signs that kind
  of paper in this town again.
- **closed:** The circle breaks where the money crosses. Pier Nine goes quiet. Marisol's ferry
  leaves with its lights off, and I'm on it.

**Case 3, The Blue Note** (Chord Namer; blue, Lila)
- **open:** The piano player at the Blue Note died at the keys with his last chord still ringing.
  Lila sings there, in a blue dress that brings its own spotlight. She swears he was talking to
  her, and the chords were the words.
- **part-2** (sevenths, doubled notes): Three notes were the easy part. Lila hums the second set:
  four notes, darker, some of them doubled. "He only played sevenths when he was scared." She
  stands close enough that I can taste the gin.
- **part-3** (inversions): The last page of his music is upside down. The lowest note isn't the
  root anymore. He hid the name in the bass line.
- **closed:** The bass line spells a name, and it isn't Lila's. She kisses me once, for the
  trouble, and she's gone before the record stops.

**Finale, The Root** (all three closed; no spot color)
- One pen, one pier, one piano. Every line I pulled runs up the same tree to the same man at the
  top. In Null Harbor they call him the Root. Tonight I pay him a visit. *To be continued.*
- (The trie pun pays off here, and "to be continued" leaves room for more cases.)

## 4. Components (the /ui-ideas pass, 2026-12-13)

Already good, keep as is: the three-pane layout, the two-click Reset (no `confirm()`), the folded
Clarifications and Tests, the hidden harness note, the keyboard shortcuts.

| # | Piece (file) | Action | Source and link | Why it fits | Effort | Risk |
|---|---|---|---|---|---|---|
| 1 | Part tabs (`app.js` `renderPart`, `styles.css`) | Replace | daisyUI `tabs-lift`, MIT: https://daisyui.com/components/tab/ (copy the radial-gradient "feet" technique by hand; it uses Tailwind `@apply`) | real folder tabs on the case file, with a disabled state | M | Low: keep them `<button>`s (not radios) so `selectPart` and the check still work |
| 2 | Python loading state (`#results`) | Add | Uiverse typewriter loader by Nawsome, MIT: https://uiverse.io/Nawsome/kind-mole-87 (source read from the `uiverse-io/galaxy` repo; the page itself returned 403) | the first load waits ~10 MB of Pyodide; a typewriter fits the wait | S | None: keep `#runtime-status` and its "Python x.y.z" text |
| 3 | Story caption typing (new, panel) | Add | Magic UI Typing Animation, MIT: https://magicui.design/docs/components/typing-animation (one `setTimeout` per character; port to ~20 lines) | the narration box types out like a report | S | None: add Skip and a reduced-motion path; screen readers get the full text in a hidden span |
| 4 | Unlocked tab title (tabs) | Add, last | Magic UI Hyper Text, MIT: https://magicui.design/docs/components/hyper-text (scramble that locks in left to right over 800ms) | the new chapter's name "decrypts" as the tab unlocks | S | None. Fire after the panel closes so two motions never overlap; skip under reduced motion |
| 5 | Follow-up answers (`details.answer`) | Edit | none; hand-written | the "Answer" toggle becomes a black redaction bar on the paper ("show answer") | S | None: stays a native `<details>` |
| 6 | Stamp (new) | Add | none found on the seven sites; hand-written (section 3) | the "case closed" moment | S | None |
| 7 | Rain (panel, no art yet) | Add | technique: 1px white streaks from a repeating gradient moving down; the Uiverse rain by vishnu1100 is MIT but hard-coded to a 450px circle, so hand-write it | gives caption-only panels weather until Alex's art lands | S | None: panel only, off under reduced motion |
| 8 | Story panel frame | Leave the found ones | the Uiverse brutalist card (0xnihilism, MIT) adds a hard offset shadow; the theme has no shadows | a 4px white frame on black is enough | | |

**Pick order:** 1, then 2, then 3. Number 1 is the one to do first (the tabs carry the whole
"case file" idea).

**Looked at and dropped:** React Bits Text Type and Decrypted Text (MIT plus Commons Clause, and the
Magic UI versions do the same under plain MIT); Aceternity Spotlight and Encrypted Text (Aceternity's
own licence, not MIT, source not shown; a desk-lamp glow would be a hand-written radial gradient if
ever wanted); 21st.dev Spoiler Text (needs an API key to install, keyboard support unverified);
Uiverse flicker card (broken CSS); shadcn/ui (React base components, nothing for this theme).

**Considered and not doing:** window-blind shadows and neon flicker (decoration over a reading pane;
flicker is tiring and a seizure risk), grain, any page-load entrance. The one motion moment per
screen is the story panel.

## 5. Phones (below 760px)

- One column. A bar at the top: the wordmark and a case picker (`<select>`).
- Three tabs fixed at the bottom: **Case** (the case file and story strip), **Code** (toolbar and
  editor), **Evidence** (results). Running from the Code tab switches to Evidence.
- The panel fills the screen; the caption box sits under the media.
- Honest limit, said once in the Code tab: "Easier on a laptop." Reading the case and the story is
  the phone's job.
- The gutter (drag to resize) is hidden; it is mouse-only today anyway.

## 6. Art and video spec (for Alex)

13 beats: 4 per case and the finale. None is needed to ship. Do them in any order, stills before
clips. This table is the checklist; `story.js` is the live record.

| Beat | Scene line (the text panel shows it until art arrives) | Still | Clip |
|---|---|---|---|
| `tiny-db/open` | Sal's Gym, Ninth Street. 11 p.m. | | |
| `tiny-db/part-2` | My office. Midnight. | | |
| `tiny-db/part-3` | My office. 3 a.m. | | |
| `tiny-db/closed` | Union Station. The last train. | | |
| `package-manager/open` | Pier Nine. 2 a.m. | | |
| `package-manager/part-2` | The night ferry. | | |
| `package-manager/part-3` | The harbormaster's office. 4 a.m. | | |
| `package-manager/closed` | The ferry, lights off. | | |
| `chord-namer/open` | The Blue Note. Last set. | | |
| `chord-namer/part-2` | The Blue Note. After hours. | | |
| `chord-namer/part-3` | The dead man's piano. | | |
| `chord-namer/closed` | Outside the Blue Note. Rain. | | |
| `finale` | The top of the tree. Midnight. | | |

### Adding one visual (weeks or months from now)

1. Export it to the spec below.
2. Put it at `media/<case-id>/<beat>.webp` (or `.mp4`); the finale is `media/finale/open.*`.
3. In `story.js`, set that beat's `still:` (or `video:`) to the path. Nothing else changes.
4. Open `index.html?beat=<case-id>/<beat>` and look at it at desktop and phone width.
5. Run `node .claude/judge-check.mjs` (it fails on a path that doesn't exist), then commit and push.

A future session can do steps 2–5 from "add this still to tiny-db part 2" plus the file.

### The spec

- **Stills:** 16:9, 1600×900, WebP quality ~80, under 250 KB.
- **Clips:** 16:9, 1280×720, H.264 MP4, 5–10 s (trim longer generations), no audio track, under
  3 MB. Played once on the beat, muted, `playsinline`, `preload="none"`, the still as its poster;
  it holds on the last frame.
  Compress with:
  `ffmpeg -i in.mp4 -an -vf scale=1280:-2 -c:v libx264 -crf 26 -preset slow -movflags +faststart out.mp4`
- **Bake the black-and-white into the file; never filter it live.** Safari does not apply SVG
  filters to video (WebKit bug 184601, still open), a CSS `contrast()` filter leaves grey edges,
  and any live grayscale filter would also kill the spot color.
- **Prompt style block, pasted into every prompt:** "high-contrast black and white graphic novel,
  solid black shadows, one hard key light, no ambient fill, white rain streaks, only the [red
  dress] in color". Leave out glow words ("dreamy", "soft").
- **Consistency:** make one reference still per character first (Hardy, Ruby, Marisol, Lila, Sal),
  then use image-to-video from it. Slow or locked-off camera: fast moves smear the shadow edges.
  Hardy's face stays under the hat brim in every shot.
- **Failure modes to reject:** grey mush (the model added fill light), lighting that brightens
  mid-clip, color leaking beyond the one spot.
- **PG line for images:** suggestive, never explicit. Silhouettes, a leg on a desk, lipstick on a
  glass, a slow look over a shoulder. Fully clothed; no blood.
- **Never use:** the name "Sin City" in the app or its copy, its logo or lettering, its characters,
  a yellow-skinned villain, or a recreated panel. The style is free to use; those are not.

## 7. Build order

### Phase 1: the skin (no story yet)

1. `styles.css`: the tokens, a white case file, black everything else, radius 0, no shadows.
2. Fonts: subset (Latin) woff2 files in `fonts/`, only the weights in section 1, `@font-face` with
   `font-display: swap`. **Self-host, don't link Google Fonts:** alextong.me proxies this app under
   a CSP whose `style` list allows only cdnjs, so Google's CSS would be reported.
3. A `cm-s-noir` CodeMirror theme in `styles.css`: black background, keywords bold white, strings
   `--smoke` italic, comments darker grey italic, cursor and matched brackets in `--spot`. Drop the
   `material-darker` stylesheet link, and switch `tidyDescription`'s example colouring to
   `cm-s-noir` (code blocks on the case file are black boxes, like the inline code chips).
4. Case list rows become buttons; folder tabs (pick 1); redaction-bar answers (pick 5).
5. Results: heading "Evidence"; PASS is a white badge with black text; a failing, erroring or timed-out
   row turns fully white (a reverse silhouette) so it jumps out without a color. Keep the summary
   starting with ✓ or ✗ (the check waits on it).
6. Restyle-guide rules: every hover inside `@media (hover: hover) and (pointer: fine)` and repeated
   on `:focus-visible`; one ring, `outline: 2px solid var(--ring); outline-offset: 2px`, with
   `--ring` white on black surfaces and black on paper (set on the surface, as on alextong.me);
   the search field gets a `--spot` border plus a transparent outline for forced-colors mode.
7. The loader (pick 2) and the phone layout (section 5).
8. Footer links (restyle guide, section 2): rhino, LinkedIn, GitHub in the sidebar foot, copied byte
   for byte from `portfolio/mazeSolver`, rhino orange at rest, `--paper` on hover and focus. Trie
   Hard doesn't have them yet.

### Phase 2: the story

1. `story.js` with the section 3 text; `<script>` tag in `index.html`.
2. `app.js`: set `body[data-case]` and `--spot` in `selectProblem`; the story strip; the beat
   triggers in `selectProblem` and `renderResults`; the dialog; the stamp; the finale.
3. Picks 3, 6, 7, then 4 last.

### Phase 3: art (Alex, ongoing, weeks to months)

Not a release. Each visual ships on its own whenever it is ready, by the five steps in section 6.

### Phase 4: outward

- README: a short "The story" section, and new screenshots. Public copy says "noir comic", not
  Sin City.
- alextong.me: retake the card image (1600×874 JPEG q85, from the live app, new filename so caches
  don't serve the old one) and update the card `desc` and page description. That copy goes through
  the vault content rules (`alex-tong/CLAUDE.md`).
- Restyle guide: add a Trie Hard row to "Where each project stands" and a short log section
  (tokens, deleted on purpose, what broke).

## 8. Checks

- `node .claude/judge-check.mjs` still passes. Update one line: it looks for 🔒 in locked tab text;
  change it to check `disabled` plus the padlock's `aria-label` ("Locked: pass Part k first").
- Add to the check: the opening panel shows once per case and replays from the strip; Part 2's
  unlock opens its panel; the stamp and closed panel follow Part 3; the finale follows the third
  closed case; under `emulateMedia({ reducedMotion: 'reduce' })` nothing types and no video plays.
- Media: every `still` and `video` path in `story.js` exists on disk (the check reads `story.js` in
  Node); with no art at all, every beat opens its text panel with zero console errors; with one
  test still in place, the frame is the same size and the caption box doesn't move.
- `?beat=` opens the right panel and changes no `drill:` key in `localStorage`.
- Screenshots at 1440 and 390 wide, every case, a locked and an unlocked part, a failing run.
- A Tab walk through the whole page at both widths: every stop has the ring, nothing is unreachable.
- Count spot-colored things per screen: the primary button, the active case, the stamp. No more.
- Contrast: run the numbers for `--ash` on paper and for every spot actually used as text.

## Done means

Phases 1 and 2 pushed (Vercel deploys), and the whole story plays on `alextong.me/trie-hard` with
no art: every case, every beat, the stamps and the finale. The check passes, the alextong.me card and
the restyle guide are updated. Art follows beat by beat whenever Alex has it, with no code change
beyond one line per file.

## Sources (research 2026-12-13)

- Full black and white, no shading: https://www.fxguide.com/?p=52557
- Black shapes first, few lines: https://tim.blog/2025/10/20/frank-miller-transcript/
- Negative space and Pro White; hand lettering: https://www.pipelinecomics.com/sin-city-art/
- Spot colors tied to characters: https://en.wikipedia.org/wiki/Sin_City and
  https://www.cgw.com/Publications/CGW/2005/Volume-28-Issue-4-April-2005-/The-Devils-in-the-Details.aspx
- 2005 title sequence: https://www.artofthetitle.com/title/sin-city
- Posters set in Comic Sans: https://www.fontsinuse.com/uses/18721/sin-city-2005-film-posters
- Safari and SVG filters on video: https://bugs.webkit.org/show_bug.cgi?id=184601
- CSS threshold filter: https://dev.to/codingdudecom/simple-css-threshold-filter-3c5d
- Style vs protected expression: https://creativecommons.org/2023/03/23/the-complex-world-of-style-copyright-and-generative-ai/
- AI noir prompting (vendor guide, untested): https://hailuoai.video/knowledge/mastering-chiaroscuro-film-noir-ai-shadows
- Not verified: how the comic draws rain, glasses and bandages; the film credits typeface; any
  measured cost of CSS filters on phones.
