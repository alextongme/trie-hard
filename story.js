/* The story. Each problem is a case and each part a chapter; a beat plays when a part unlocks.
 *
 * Beats per case: open (first visit), part-2 and part-3 (when that part unlocks), closed (last part
 * passes). The finale plays once every case here is closed.
 *
 * still and video start as null, which shows the designed text panel (the scene line over rain).
 * To add art: put the file at media/<case-id>/<beat>.webp (or .mp4; the finale is media/finale/open.*)
 * and set the path on that beat. Nothing else changes: the frame is 16:9 either way.
 * Preview any beat without touching progress: index.html?beat=tiny-db/part-2 (or ?beat=finale).
 *
 * A problem with no entry here still works: it plays as a plain case file with no panels.
 */
window.CASES = {
  'tiny-db': {
    number: 1, name: 'The Cooked Books', spot: '#FF2A1F',
    beats: {
      open: {
        scene: 'Sal’s Gym, Ninth Street. 11 p.m.',
        text: 'Sal Moretti runs a boxing gym and a betting book, and only one of them makes money. Tonight his best fighter goes down in the fourth. Before I read Sal’s ledger, I start one of my own: every name, every bet, and a way to scratch one out.',
        still: null, video: null,
      },
      'part-2': {
        scene: 'My office. Midnight.',
        text: 'Ruby does Sal’s numbers. Ruby also does a red dress like it’s a crime, and in this town it might be. She leans on my desk and lets me look. “Don’t read the bets, detective. Count them. Count who’s betting on the bum.”',
        still: null, video: null,
      },
      'part-3': {
        scene: 'My office. 3 a.m.',
        text: 'Four hundred bets on the bum, and every one is gone by morning. Somebody opens the book, writes, and tears the page out before the ink dries. Ruby says she doesn’t know who. Her lipstick on my glass says she does.',
        still: null, video: null,
      },
      closed: {
        scene: 'Union Station. The last train.',
        text: 'Every torn page leads back to one pen. Sal goes down in the first. Ruby leaves on the midnight train with my umbrella and most of my good sense.',
        still: null, video: null,
      },
    },
  },
  'package-manager': {
    number: 2, name: 'Pier Nine', spot: '#FF8A1F',
    beats: {
      open: {
        scene: 'Pier Nine. 2 a.m.',
        text: 'Crates come off the boats at Pier Nine and nobody signs for them. Every crate needs a man, and every man needs a boss. You don’t get to the boss without going through his men first, in order.',
        still: null, video: null,
      },
      'part-2': {
        scene: 'The night ferry.',
        text: 'Marisol runs the night ferry and laughs like she’s already been paid. She tells me how to take the ring apart. Pull a boss, and the muscle that only worked for him walks too. “Pull one somebody still needs, sugar, and the whole pier comes for you.”',
        still: null, video: null,
      },
      'part-3': {
        scene: 'The harbormaster’s office. 4 a.m.',
        text: 'Then the paper stops making sense. Vic answers to Lou, and Lou answers to Vic. A circle with no top, drawn that way so nobody ever takes the fall. Nobody signs that kind of paper in this town again.',
        still: null, video: null,
      },
      closed: {
        scene: 'The ferry, lights off.',
        text: 'The circle breaks where the money crosses. Pier Nine goes quiet. Marisol’s ferry leaves with its lights off, and I’m on it.',
        still: null, video: null,
      },
    },
  },
  'chord-namer': {
    number: 3, name: 'The Blue Note', spot: '#4D82FF',
    beats: {
      open: {
        scene: 'The Blue Note. Last set.',
        text: 'The piano player at the Blue Note died at the keys with his last chord still ringing. Lila sings there, in a blue dress that brings its own spotlight. She swears he was talking to her, and the chords were the words.',
        still: null, video: null,
      },
      'part-2': {
        scene: 'The Blue Note. After hours.',
        text: 'Three notes were the easy part. Lila hums the second set: four notes, darker, some of them doubled. “He only played sevenths when he was scared.” She stands close enough that I can taste the gin.',
        still: null, video: null,
      },
      'part-3': {
        scene: 'The dead man’s piano.',
        text: 'The last page of his music is upside down. The lowest note isn’t the root anymore. He hid the name in the bass line.',
        still: null, video: null,
      },
      closed: {
        scene: 'Outside the Blue Note. Rain.',
        text: 'The bass line spells a name, and it isn’t Lila’s. She kisses me once, for the trouble, and she’s gone before the record stops.',
        still: null, video: null,
      },
    },
  },
};

window.FINALE = {
  name: 'The Root',
  scene: 'The top of the tree. Midnight.',
  text: 'One pen, one pier, one piano. Every line I pulled runs up the same tree to the same man at the top. In Null Harbor they call him the Root. Tonight I pay him a visit. To be continued.',
  still: null, video: null,
};
