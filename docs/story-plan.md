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
   Eddie Kane played the Blue Note for eleven years and died there, at the keys, with his last chord
   still ringing. Ruby found me before the cops found him. Red dress, dry eyes, a roll of cash. "He
   died at ten past two," she says, like she read it off a clock. "Somebody in this club did it. Find
   out who was where."
2. **part-2** · *The Blue Note. 3 a.m.*
   Everybody in the Blue Note has an alibi, and every alibi is a slice of the clock. The bartender was
   pouring from one to two. The drummer was in the alley from ten to two till half past. Sal was in
   his office all night, he says. I lay the slices side by side and look for the minutes nobody
   covers. Ruby I don't write down. She's the client.
3. **part-3** · *The coat check. 4 a.m.*
   The coat-check girl finds a stub: Sal's coat went out at 1:52 and came back at 2:14. Sal swears he
   never left his office. Somebody was in two places at once tonight, and somebody is lying about the
   clock. Ruby reads the stub over my shoulder and says "Sal" before I do.

### Chapter 2: The Cooked Books (Sal's gym; the cooked ledger, Medium; Tiny Database fits)

Parts (Tiny Database as it stands): 1 get and set · 2 count · 3 transactions.

4. **open** · *Sal's Gym, Ninth Street. 11 p.m.*
   Sal Moretti owns the Blue Note and a boxing gym, and Eddie kept the books for both in his head. Now
   Eddie's head has a hole in it. All that's left is a paper ledger behind the heavy bag. Before I
   read Sal's book, I start one of my own: every name, every bet, and a way to scratch one out.
5. **part-2** · *My office. Midnight.*
   Ruby comes up my stairs with a bottle and a theory. "Don't read the bets, detective. Count them.
   Count who's betting on the bum." She stays to help me count. She doesn't leave till morning, and
   before she sleeps she sets my alarm for six, like she already knows where I'll be at six.
6. **part-3** · *Sal's Gym. 6 a.m.*
   I go to lean on Sal at six. Sal is hanging from the ring ropes, and his ledger is on the canvas
   under his shoes. Four hundred bets on the bum, every one written in and torn out before the ink
   was dry. Somebody kept opening this book and changing their mind. Sal didn't change his mind about
   the rope. Somebody changed it for him.

### Chapter 3: Pier Nine (the docks; climb the chain of command, Hard; Package Manager fits)

Parts (Package Manager as it stands): 1 install · 2 remove · 3 cycles.

7. **open** · *Pier Nine. 2 a.m.*
   Sal's money didn't stay in the gym. It left from Pier Nine, in crates nobody signs for. Except
   somebody always signs. Every crate has a man, and every man has a boss. You don't get to a boss
   without going through his men first, in order.
8. **part-2** · *The end of the dock.*
   Vic finds me before I find his boss. He's the kind of big that blocks out the moon. Between punches
   he explains the pier: pull a boss, and the men who only answered to him walk. "Pull one somebody
   still needs, and the whole pier comes for you." He's whistling Ruby's closing number when he rolls
   me into the water.
9. **part-3** · *Under Pier Nine. 4 a.m.*
   I come up under the pilings with a mouthful of harbor and Vic's manifest still in my coat. The
   chain doesn't end. Vic answers to Lou, Lou answers to the ship, and the ship answers to Vic, drawn
   in a circle so nobody is ever on top. Somebody is. In Null Harbor nobody says his name. They call
   him the Root.

### Chapter 4: The Root (the Calder roof; decode the message with a trie, Hard)

Parts (placeholder): 1 split the notes into words · 2 every way to split them · 3 fill in the notes
the blood hides.

10. **open** · *The Blue Note. Closed for mourning.*
    Eddie didn't die quiet. His last chord is still on the stand in his own hand: a row of notes, no
    spaces, no bar lines. Notes for letters. Eddie taught one person to read his shorthand, and she
    asks me for the page, "for the funeral." I keep it. Somewhere in here is a name.
11. **part-2** · *My office. Rain.*
    The notes split more ways than a dead man's money. Cut them here and it's a street; cut them there
    and it's a threat. Every cut makes a different sentence, and only one is a confession. I write
    them all down. Eddie was careful. He'd have made sure only one of them made sense.
12. **part-3** · *The Blue Note. The piano.*
    The last bar is under the blood. Eddie bled on three keys, and the notes under them could be
    anything. I sit at his piano with the lights off and try every key the blood could hide, one name
    at a time, until only one name fits.
13. **closed** · *The roof of the Calder Hotel. Rain.*
    R-U-B-Y. I never wrote her down. She's waiting on the Calder roof in the red dress, like she knew
    I'd read it tonight. "Eddie was going to sing, detective. In this town, only one of us sings." Two
    shots in the rain, and the red dress goes over the edge. In the morning there's no body on the
    street. *To be continued.*

### The tells (so a rewrite doesn't lose them)

| Panel | Tell | Pays off |
|---|---|---|
| 1 | Ruby knows the time of death to the minute | she was there at 2:10 |
| 2 | Hardy never writes Ruby into the timeline | 13: "I never wrote her down" |
| 3 | Ruby names Sal before Hardy does | she's framing Sal |
| 5 | Ruby keeps Hardy in bed and sets his alarm for six | Vic hangs Sal while she's Hardy's alibi |
| 8 | Vic whistles Ruby's closing number | Vic is her muscle |
| 10 | Ruby wants Eddie's page, and she can read his shorthand | she knows it names her |
| 12 | the blood on the keys from panel 1 hides the last notes | the Chapter 4 Part 3 problem |

## Next

1. ~~**Write all 13 panels**~~ Drafted above (2026-12-13); waiting on Alex's rewrite.
2. **Design the four problems** to match the panels: LeetCode medium to hard, creative, each harder
   than the last, each part foreshadowed by the panel before it. Decide which existing problems stay:
   Tiny Database fits Chapter 2 (torn-out bets = rolled-back transactions) and Package Manager fits
   Chapter 3 (chain of command = dependencies); Chapters 1 and 4 are new. Chord Namer has no chapter.
   New problems follow README "Adding a problem" (oracle, a fast solution, and speed tests aimed at
   real wrong answers in `tools/gen_tests.py`).
3. **App changes:** the case list becomes a chapter list, one spot color, and the finale becomes
   Chapter 4's closing panel. Update `.claude/judge-check.mjs` to match.
