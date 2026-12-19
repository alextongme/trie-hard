/* The story: The Root, one murder in four chapters. Each chapter is one problem, and each of its parts
 * plays a panel when it unlocks.
 *
 * DRAFT: the panel text is the assistant's draft from docs/story-plan.md, until Alex's rewrite.
 *
 * Chapters open in order (number): a chapter opens when every chapter before it is solved, and a
 * solved chapter stays open. Beats per chapter: open (the chapter opens), part-2 and part-3 (that part
 * unlocks). Only the last chapter has closed (its last part passes); the others end on the stamp, and
 * the next chapter's opening carries the story on.
 *
 * Each still is an SVG drawn by tools/gen_panels.mjs. A beat with still and video both null shows the
 * designed text panel (the scene line over rain).
 * To change art: put the file at media/<chapter-id>/<beat>.svg (or .webp, .mp4) and set the path on that beat.
 * Nothing else changes: the frame is 16:9 either way.
 * Preview any beat, locked or not, without touching progress: index.html?beat=timeline/part-2.
 */

/* The title card: shown once, on the first visit, before Chapter 1's opening. No skip: its one button
 * is the way in, and that click is also what lets the music play. Preview it: index.html?beat=intro.
 *
 * DRAFT: the assistant's wording, until Alex's rewrite.
 */
window.INTRO = {
  kicker: 'Trie Hard · a case in four chapters',
  title: 'The Root',
  lines: [
    'A piano player is dead at the Blue Note. Every clue in his murder is a problem you solve in Python.',
    'You’re about to take the case. It will test your nerve and what you know about data structures and algorithms.',
    'Are you ready?',
  ],
  sound: 'Turn your volume up.',
  button: 'I’m ready',
};

window.CHAPTERS = {
  timeline: {
    number: 1, name: 'Blood on the Keys',
    beats: {
      open: {
        scene: 'The Blue Note. 2 a.m.',
        text: 'Eddie Kane played the Blue Note for eleven years. Tonight somebody broke all ten of his fingers, then put a bullet in him. Ruby finds me at my desk at half past two, three drinks past sober. Red dress, dry eyes, a roll of cash bigger than what I owe Sal. “He died at ten past two,” she says, like she was watching the clock. “Find out who was where.”',
        still: 'media/timeline/open.svg', video: null,
      },
      'part-2': {
        scene: 'The Blue Note. 3 a.m.',
        text: 'The cops took an envelope from Sal and called it a robbery, so the clock is mine. Every alibi is a slice of it. The bartender was pouring from one to two. The drummer was in the alley with a needle from ten to two till half past. Sal was in his office all night, he says. I lay the slices side by side and look for the minutes nobody covers. Ruby I don’t write down. She’s paying.',
        still: 'media/timeline/part-2.svg', video: null,
      },
      'part-3': {
        scene: 'The coat check. 4 a.m.',
        text: 'The coat-check takes my forty bucks. She finds a stub: Sal’s coat went out at 1:52 and came back at 2:14, heavier on one side. Sal swears he never left his office. Somebody was in two places at once tonight. Ruby reads the stub over my shoulder and says “Sal” before I do.',
        still: 'media/timeline/part-3.svg', video: null,
      },
    },
  },
  'tiny-db': {
    number: 2, name: 'The Cooked Books',
    beats: {
      open: {
        scene: 'Sal’s Gym, Ninth Street. 11 p.m.',
        text: 'Sal Moretti owns the Blue Note, a boxing gym, and four thousand dollars of me. Eddie kept Sal’s books in his head, and now Eddie’s head has a hole in it. All that’s left is a paper ledger behind the heavy bag. My name is on page six. Before I read Sal’s book, I start one of my own: every name, every bet, and a way to scratch one out. I know whose name I’d start with.',
        still: 'media/tiny-db/open.svg', video: null,
      },
      'part-2': {
        scene: 'My office. Midnight.',
        text: 'Ruby comes up my stairs with a bottle and her shoes in her hand. “Don’t read the bets, detective. Count who’s betting on the bum.” We count. Then we stop counting, and neither of us pretends it’s about the case. Somewhere in the dark I tell her I’ll lean on Sal at six. She’s asleep when I go, or she’s good at looking it.',
        still: 'media/tiny-db/part-2.svg', video: null,
      },
      'part-3': {
        scene: 'Sal’s Gym. 6 a.m.',
        text: 'Somebody got there first. Sal is hanging from the ring ropes with his hands still taped; he went down swinging. His shoes are on the canvas under him, next to the ledger. Four hundred bets on the bum, every one written in and torn out before the ink was dry. Somebody kept opening this book and changing their mind. I told one person I’d be here at six.',
        still: 'media/tiny-db/part-3.svg', video: null,
      },
    },
  },
  'package-manager': {
    number: 3, name: 'Pier Nine',
    beats: {
      open: {
        scene: 'Pier Nine. 2 a.m.',
        text: 'Sal’s money goes out at Pier Nine and comes back as drugs, the kind that kept Eddie’s hands steady through the last set. Ruby swore he was clean. Nobody signs for the crates, except somebody always signs. Every crate has a man, and every man has a boss. You don’t get to a boss without going through his men first, in order.',
        still: 'media/package-manager/open.svg', video: null,
      },
      'part-2': {
        scene: 'The end of the dock.',
        text: 'Vic finds me before I find his boss. He’s the kind of big that blocks out the moon. He takes my right hand first, the one I write with, and explains the pier while he works: pull a boss, and the men who only answered to him walk. “Pull one somebody still needs, and the whole pier comes for you.” He’s whistling Ruby’s closing number when he rolls me into the water.',
        still: 'media/package-manager/part-2.svg', video: null,
      },
      'part-3': {
        scene: 'Under Pier Nine. 4 a.m.',
        text: 'I come up under the pilings with a mouthful of harbor, three broken fingers, and Vic’s manifest still in my coat. The chain doesn’t end. Vic answers to Lou, Lou answers to the ship, and the ship answers to Vic, drawn in a circle so nobody’s ever on top. Somebody is. In Null Harbor nobody says his name. They call him the Root.',
        still: 'media/package-manager/part-3.svg', video: null,
      },
    },
  },
  decoder: {
    number: 4, name: 'The Root',
    beats: {
      open: {
        scene: 'The Blue Note. Closed for mourning.',
        text: 'Eddie didn’t die quiet. His last chord is still on the stand in his own hand: a row of notes, no spaces, no bar lines. Notes for letters. Eddie taught one person to read his shorthand. She asks me for the page “for the funeral,” her eyes still dry. I keep it. Somewhere in here is a name.',
        still: 'media/decoder/open.svg', video: null,
      },
      'part-2': {
        scene: 'My office. Rain.',
        text: 'The notes split more ways than a dead man’s money. Cut them here and it’s a street; cut them there and it’s a threat. Every cut makes a different sentence, and only one of them is a confession. I write them all down left-handed, with a fifth of rye for the fingers. Eddie was careful. He’d have made sure only one of them made sense.',
        still: 'media/decoder/part-2.svg', video: null,
      },
      'part-3': {
        scene: 'The Blue Note. The piano.',
        text: 'The last bar is under the blood. Eddie bled on three keys, and the notes under them could be anything. I sit at a dead man’s piano with the lights off and his blood under my good hand, trying every key it could hide, one name at a time, until only one name fits.',
        still: 'media/decoder/part-3.svg', video: null,
      },
      closed: {
        scene: 'The roof of the Calder Hotel. Rain.',
        text: 'R-U-B-Y. I never wrote her down. She’s on the Calder roof in the red dress, like she knew I’d read it tonight. “Eddie was going to sing to the feds, detective. In this town, only one of us sings.” She opens her purse. I don’t wait to find out what’s in it. The red dress goes over the edge. In the morning there’s no body on the street. To be continued.',
        still: 'media/decoder/closed.svg', video: null,
      },
    },
  },
};
