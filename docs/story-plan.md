# Trie Hard: one story, a murder (outline agreed 2026-12-13, NOT BUILT)

Pick-up file for a fresh session. Live state: `main` has the noir redesign (Phases 1 and 2 of
`docs/noir-plan.md`) with the old three-case story in `story.js`. This outline replaces that story;
nothing below is built yet.

## What Alex decided (2026-12-13)

- **One story, not three cases.** "For visuals to be consistent and read like a story." One cast and
  a few places that recur, so each character's reference image is made once and reused every beat.
- **A murder, and less PG** than the first draft.
- **The problems: all LeetCode medium to hard, really creative, rising in difficulty** chapter by
  chapter, so the hardest problem is the climax.
- The outline below was accepted as is ("fine"), including the twist that Ruby is the Root.

## The assistant's calls (open to Alex's correction)

- **How dark:** two murders, blood on the keys, a hanging, a beating, a gunfight. Ruby and Hardy
  sleep together off-panel. Nothing explicit, because the page sits on alextong.me, which recruiters
  see.
- **Every chapter stays open,** so someone practicing can jump straight to a hard problem. (Say so if
  chapters should lock in order like a game instead.)
- **One spot color: red,** on Ruby's dress. It replaces the per-case spot colors.

## The Root

**Setup:** 2 a.m. Eddie Kane, the piano player at the Blue Note, is shot dead at the keys, his last
chord still ringing. Eddie kept the books for half the city's crooks in his head. Ruby, the singer and
Eddie's lover, hires Hardy to find who did it.

**Cast** (five, one reference each):
- **Hardy:** private eye, narrator, face always in shadow under the hat.
- **Ruby:** the singer, red dress. Red is the only color in the comic.
- **Eddie Kane:** the dead man; photos and flashbacks.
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

## Next

1. **Write all 13 panels** (scene line + narration, first person, Hardy) for Alex to rewrite. Fiction,
   not his voice, so the vault voice guide doesn't apply.
2. **Design the four problems** to match the panels: LeetCode medium to hard, creative, each harder
   than the last, each part foreshadowed by the panel before it. Decide which existing problems stay:
   Tiny Database fits Chapter 2 (torn-out bets = rolled-back transactions) and Package Manager fits
   Chapter 3 (chain of command = dependencies); Chapters 1 and 4 are new. Chord Namer has no chapter.
   New problems follow README "Adding a problem" (oracle, a fast solution, and speed tests aimed at
   real wrong answers in `tools/gen_tests.py`).
3. **App changes:** the case list becomes a chapter list, one spot color, and the finale becomes
   Chapter 4's closing panel. Update `.claude/judge-check.mjs` to match.
