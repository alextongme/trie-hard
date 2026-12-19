# Trie Hard: one story, a murder (outline agreed 2026-12-13, mostly built on branch `root-problems`)

Pick-up file for a fresh session. Live state: `main` has the noir redesign (Phases 1 and 2 of
`docs/noir-plan.md`) with the old three-case story in `story.js`. This outline replaces that story.
Branch `root-problems` (not merged) has the four problems, the app layout, and the draft panels in
`story.js`. Still to build: the title card, the opening video, and the Chapter 2 and 3 intros.

## What Alex decided (2026-12-13)

- **One story, not three cases.** "For visuals to be consistent and read like a story." One cast and
  a few places that recur, so each character's reference image is made once and reused every beat.
- **A murder, and less PG** than the first draft.
- **The problems: all LeetCode medium to hard, really creative, rising in difficulty** chapter by
  chapter, so the hardest problem is the climax.
- The outline below was accepted as is ("fine"), including the twist that Ruby is the Root.
- **Chapters lock in order** (2026-12-13, reversing the assistant's "every chapter stays open"):
  Chapter 2 opens only when Chapter 1's last part passes. A solved chapter stays open for practice.
- **No sidebar** (2026-12-13): two panes, the problem on the left and the editor on the right, under
  one thin top bar. Same noir look, no restyle. See "The app" below.

## The assistant's calls (open to Alex's correction)

- **How dark (made edgier 2026-12-13, at Alex's ask):** dark in what people do, not graphic in what
  is shown. Everyone is dirty, Hardy most of all: he drinks, owes Sal, gets Sal killed by talking in
  bed, and shoots Ruby without waiting to see what's in her purse. Eddie's fingers are broken before
  he's shot, the crates carry drugs, the cops take Sal's envelope. Sex is frank in the narration
  and never on the page. Violence shows by what's left after it (Sal's shoes on the canvas, not his
  face). Mild swearing at most, no f-words. Nothing explicit, because the page sits on alextong.me,
  which recruiters see.
- **One spot color: red,** on Ruby's dress. It replaces the per-case spot colors.

## The Root

**Setup:** 2 a.m. Eddie Kane, the piano player at the Blue Note, has his fingers broken and is shot
dead at the keys, his last chord still ringing. Eddie kept the books for half the city's crooks in his head. Ruby, the singer and
Eddie's lover, hires Hardy to find who did it.

**Cast** (five, one reference each):
- **Hardy:** private eye, ex-cop, drinks, owes Sal $4,000. Narrator, face always in shadow under the hat.
- **Ruby:** the singer, red dress. Red is the only color in the comic.
- **Eddie Kane:** the dead man, a junkie on the quiet; photos and flashbacks.
- **Sal Moretti:** owns the Blue Note and a boxing gym; Eddie kept his books.
- **Vic:** the Root's muscle.

**Places** (four): the Blue Note, Sal's gym, Pier Nine, the roof of the Calder Hotel.

| Ch | Where | What happens | Hardy's puzzle | Level |
|---|---|---|---|---|
| 1 | The Blue Note | Blood on the keys. Everyone has an alibi; Hardy lines up who was where, minute by minute, and one alibi has a hole. | rebuild the timeline | Medium |
| 2 | Sal's gym | The hole points to Sal. Eddie's ledger shows bets written in and torn out. Before Hardy can lean on him, Sal is found hanged from the ring ropes. | the cooked ledger | Medium |
| 3 | Pier Nine | The money leaves in crates. Every crate is signed by a man, every man answers to a boss. Vic beats Hardy and leaves him in the harbor. Every chain of command ends at one name nobody says: the Root. | climb the chain of command | Hard |
| 4 | The Calder roof | Eddie's last chord was a code, notes for letters. Decoded, it names the Root: Ruby. A gun, the rain, the red dress going over the edge. In the morning there's no body on the street. *To be continued.* | decode the message with a trie | Hard |

- **The twist pays off visually:** the only color in the comic was the killer all along.
- **"The Root":** everyone in Null Harbor says "him." Ruby is the top of the tree, and Chapter 4 is a
  trie problem, which pays off the site's name.
- **Clues to plant:** Ruby is the client in Chapter 1 and the killer in Chapter 4, so her early panels
  can hide small tells for anyone who replays them.
- **About 13 panels,** the same count as the old story.

## The 13 panels (DRAFT 2026-12-13, for Alex to rewrite)

Fiction in Hardy's voice, not Alex's, so the vault voice guide doesn't apply. Each panel foreshadows
the part it unlocks. The part lines under each chapter are placeholders so the foreshadowing has
something to aim at; the real problems are step 2, and Alex picks them.

**How 13 falls out (the assistant's call):** each chapter has three parts, so three panels (`open`,
`part-2`, `part-3`) times four chapters, plus one closing panel for Chapter 4. Chapters 1 to 3 have no
closing panel of their own: the stamp lands, then the next chapter's opening panel plays, and it
carries what happened. That keeps the art budget at 13 and makes every chapter end on a hook.

### Chapter 1: Blood on the Keys (the Blue Note; rebuild the timeline, Medium)

Parts (placeholder): 1 lay out who was where · 2 find the minutes nobody covers · 3 catch the alibi
that is in two places at once.

1. **open** · *The Blue Note. 2 a.m.*
   Eddie Kane played the Blue Note for eleven years. Tonight somebody broke all ten of his fingers,
   then put a bullet in him. Ruby finds me at my desk at half past two, three
   drinks past sober. Red dress, dry eyes, a roll of cash bigger than what I owe Sal. "He died at ten
   past two," she says, like she was watching the clock. "Find out who was where."
2. **part-2** · *The Blue Note. 3 a.m.*
   The cops took an envelope from Sal and called it a robbery, so the clock is mine. Every alibi is a
   slice of it. The bartender was pouring from one to two. The drummer was in the alley with a needle
   from ten to two till half past. Sal was in his office all night, he says. I lay the slices side by
   side and look for the minutes nobody covers. Ruby I don't write down. She's paying.
3. **part-3** · *The coat check. 4 a.m.*
   The coat-check takes my forty bucks. She finds a stub: Sal's coat went out at 1:52 and came back at 2:14, heavier on one side. Sal swears he
   never left his office. Somebody was in two places at once tonight. Ruby reads the stub over my
   shoulder and says "Sal" before I do.

### Chapter 2: The Cooked Books (Sal's gym; the cooked ledger, Medium; Tiny Database fits)

Parts (Tiny Database as it stands): 1 get and set · 2 count · 3 transactions.

4. **open** · *Sal's Gym, Ninth Street. 11 p.m.*
   Sal Moretti owns the Blue Note, a boxing gym, and four thousand dollars of me. Eddie kept Sal's
   books in his head, and now Eddie's head has a hole in it. All that's left is a paper ledger behind
   the heavy bag. My name is on page six. Before I read Sal's book, I start one of my own: every name,
   every bet, and a way to scratch one out. I know whose name I'd start with.
5. **part-2** · *My office. Midnight.*
   Ruby comes up my stairs with a bottle and her shoes in her hand. "Don't read the bets, detective.
   Count who's betting on the bum." We count. Then we stop counting, and neither of us pretends it's
   about the case. Somewhere in the dark I tell her I'll lean on Sal at six. She's asleep when I go,
   or she's good at looking it.
6. **part-3** · *Sal's Gym. 6 a.m.*
   Somebody got there first. Sal is hanging from the ring ropes with his hands still taped; he went
   down swinging. His shoes are on the canvas under him, next to the ledger. Four hundred bets on the
   bum, every one written in and torn out before the ink was dry. Somebody kept opening this book and
   changing their mind. I told one person I'd be here at six.

### Chapter 3: Pier Nine (the docks; climb the chain of command, Hard; Package Manager fits)

Parts (Package Manager as it stands): 1 install · 2 remove · 3 cycles.

7. **open** · *Pier Nine. 2 a.m.*
   Sal's money goes out at Pier Nine and comes back as drugs, the kind that kept Eddie's hands steady
   through the last set. Ruby swore he was clean. Nobody signs for the crates, except somebody always
   signs. Every crate has a man, and every man has a boss. You don't get to a boss without going
   through his men first, in order.
8. **part-2** · *The end of the dock.*
   Vic finds me before I find his boss. He's the kind of big that blocks out the moon. He takes my
   right hand first, the one I write with, and explains the pier while he works: pull a boss, and the
   men who only answered to him walk. "Pull one somebody still needs, and the whole pier comes for
   you." He's whistling Ruby's closing number when he rolls me into the water.
9. **part-3** · *Under Pier Nine. 4 a.m.*
   I come up under the pilings with a mouthful of harbor, three broken fingers, and Vic's manifest
   still in my coat. The chain doesn't end. Vic answers to Lou, Lou answers to the ship, and the ship
   answers to Vic, drawn in a circle so nobody's ever on top. Somebody is. In Null Harbor nobody says
   his name. They call him the Root.

### Chapter 4: The Root (the Calder roof; decode the message with a trie, Hard)

Parts (placeholder): 1 split the notes into words · 2 every way to split them · 3 fill in the notes
the blood hides.

10. **open** · *The Blue Note. Closed for mourning.*
    Eddie didn't die quiet. His last chord is still on the stand in his own hand: a row of notes, no
    spaces, no bar lines. Notes for letters. Eddie taught one person to read his shorthand. She asks me
    for the page "for the funeral," her eyes still dry. I keep it. Somewhere in here is a name.
11. **part-2** · *My office. Rain.*
    The notes split more ways than a dead man's money. Cut them here and it's a street; cut them there
    and it's a threat. Every cut makes a different sentence, and only one of them is a confession. I
    write them all down left-handed, with a fifth of rye for the fingers. Eddie was careful. He'd have
    made sure only one of them made sense.
12. **part-3** · *The Blue Note. The piano.*
    The last bar is under the blood. Eddie bled on three keys, and the notes under them could be
    anything. I sit at a dead man's piano with the lights off and his blood under my good hand, trying
    every key it could hide, one name at a time, until only one name fits.
13. **closed** · *The roof of the Calder Hotel. Rain.*
    R-U-B-Y. I never wrote her down. She's on the Calder roof in the red dress, like she knew I'd read
    it tonight. "Eddie was going to sing to the feds, detective. In this town, only one of us sings."
    She opens her purse. I don't wait to find out what's in it. The red dress goes over the edge. In
    the morning there's no body on the street. *To be continued.*

### The tells (so a rewrite doesn't lose them)

| Panel | Tell | Pays off |
|---|---|---|
| 1 | Ruby knows the time of death to the minute | she was there at 2:10 |
| 2 | Hardy never writes Ruby into the timeline ("She's paying") | 13: "I never wrote her down" |
| 3 | Ruby names Sal before Hardy does | she's framing Sal |
| 5 | Hardy tells Ruby he'll be at Sal's at six | 6: somebody got there first, so Hardy got Sal killed |
| 7 | Ruby swore Eddie was clean | the first lie Hardy catches her in |
| 8 | Vic whistles Ruby's closing number | Vic is her muscle |
| 10 | Ruby wants Eddie's page, and she can read his shorthand | she knows it names her |
| 12 | the blood on the keys from panel 1 hides the last notes | the Chapter 4 Part 3 problem |

## The app (layout agreed 2026-12-13, built on `root-problems`)

```
TRIE HARD   Ch1 ■■■ │ Ch2 ■■■ │ Ch3 ■□□ │ Ch4 □□□□        ← alextong.me
┌─────────────────────────────┬─────────────────────────────┐
│ PIER NINE                   │ class PackageManager:       │
│ Chapter 3 · Hard            │   ...                       │
│ problem text                │                             │
│ [Part 1] [Part 2 🔒] [Part 3 🔒] │ EVIDENCE                    │
└─────────────────────────────┴─────────────────────────────┘
```

- **The sidebar goes** (`#sidebar`, 260px, and the case list in it). The problem pane and the editor
  are flex boxes, so they take the width back with no other layout change.
- **The top bar is the navigation and the progress:** the title, the 13 panel squares grouped by
  chapter, and the back link. A filled square is a panel seen; clicking it replays it. Clicking a
  chapter label opens that chapter. A locked chapter shows a lock and doesn't open. The squares reuse
  the style of today's beat strip, which moves up into the bar.
- **Locking:** a chapter is open when every chapter before it is solved. Solving a chapter lands the
  stamp, then plays the next chapter's `open` panel, then opens that chapter. Someone who solved Tiny
  Database or Package Manager before this ships keeps those solves, but sees those chapters only
  after solving the chapters before them. `?beat=` previews still ignore locks.
- **The rest of the sidebar moves:** the shortcut hints onto their buttons (`RUN SAMPLES ⌘↵`), the
  social icons to the foot of the problem pane, the Pyodide note is already in the editor header. The
  "Finale: Locked" item goes, since the finale is Chapter 4's closing panel.
- **Phones:** two screens (problem, editor) instead of three, with the bar on top.
- **The timer goes** (Alex, 2026-12-13: "i dont think we need it"): the Start/Reset stopwatch in
  the editor header, a mock-interview leftover from the first build.
- **Look:** unchanged. The only style change is the story's: red becomes the one accent, so the
  orange Run all tests button turns red.

### The opening and the clue objects (Alex's idea, 2026-12-13; title card BUILT 2026-12-19 with draft wording, clue objects NOT BUILT)

- **A title card on first visit:** you're about to embark on a journey; it tests your mind and what
  you know about data structures and algorithms; are you ready? Turn your volume up. Alex writes the
  final words. One button, "I'm ready". Return visits skip it. **Built 2026-12-19:** the words are
  `INTRO` in `story.js` (the assistant's draft until Alex rewrites it); preview with `?beat=intro`.
  Anyone who has already seen Chapter 1's opening never gets it.
- **Then Chapter 1's opening plays full screen,** before the problem shows.
- **Each problem is an object in the scene,** seen from Hardy's point of view: he finds it, looks
  closer, sees it's a code, and it becomes the problem. One object per chapter, already in the panels:

| Ch | The object | It becomes |
|---|---|---|
| 1 | the coat-check stubs and the alibi sheet | the timeline input |
| 2 | Sal's ledger | the database calls |
| 3 | Vic's manifest | the chain of command |
| 4 | Eddie's sheet music | the notes to decode |

The assistant's calls on it (open to Alex's correction):
- **The "I'm ready" click is also what lets the sound play.** Browsers block autoplay with sound until
  the visitor clicks something on the page.
- **No skipping the story** (Alex, 2026-12-13: "dont let people skip the story"): no skip link on the
  title card, no Skip on the videos, and chapters stay locked in order. The panel's Skip button only
  finishes the typing; the whole text still shows.
- **The words and numbers on the object are HTML laid over the last frame, never baked into the
  video.** AI video garbles text, and the object has to show the problem's real sample input.
- **Every clip ends on a 2 to 3 second still close-up of the object.** The app holds that frame, the
  readable text fades in over it, and it becomes the top of the problem pane.
- **Point of view means Hardy's face is never generated,** so there's no face to keep consistent
  across 13 clips, only his hands and his coat sleeve.
- **Reduced motion:** no autoplay; the still and the text appear at once.
- **A rule for step 2:** each problem's first sample input must be small enough to write on its
  object (a few stubs, one ledger page, a short manifest, one line of music).

## Next

1. ~~**Write all 13 panels**~~ Drafted above (2026-12-13); waiting on Alex's rewrite.
2. ~~**The four problems**~~ Built on `root-problems` (2026-12-13); Alex picked them:
   - **Ch 1, Timeline (Medium, new):** `saw(name, place, start, end)` and `alibi(name)` (merge each
     place's sightings) · `unaccounted(t)` (who has no sighting at minute t; binary search) ·
     `liars()` (who was in two places at overlapping times; sweep). Ruby is never in the input.
   - **Ch 2, Tiny Database (Medium, kept):** code and tests unchanged; only the intro paragraph moves
     into Sal's ledger.
   - **Ch 3, Package Manager (Hard, kept):** the same, intro moves into Vic's manifest.
   - **Ch 4, Decoder (Hard, the hardest, new):** `learn(word, notes)` and `read(message)` (word
     break) · `readings(message)` (every reading, sorted) · `?` notes the blood hides match any note
     (a trie with branching). Every reading starts at the trie's root.
   - **Chord Namer leaves the site** with the app changes (git history keeps it).
3. ~~**App changes**~~ Built on `root-problems` (2026-12-13): no sidebar, the top bar, chapters locked
   in order, red as the one spot color, no timer, Chord Namer gone, and the finale is Chapter 4's
   closing panel. Phones still have three tabs (Case, Code, Evidence).
4. **Waiting on Alex:** the panel rewrite (then replace the drafts in `story.js`), the title-card
   wording (built 2026-12-19 with a draft in `story.js` `INTRO`), and the Chapter 2 and 3 intros that
   move into Sal's ledger and Vic's manifest.
