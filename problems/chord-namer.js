window.DRILLS = window.DRILLS || [];
window.DRILLS.push({
  id: 'chord-namer',
  title: 'Chord Namer',
  difficulty: 'Medium',
  tags: ['hash map', 'modular arithmetic', 'music'],
  entry: 'name_chord',
  compare: 'json',
  timeLimitMs: 5000,
  description: `Given the notes of a chord, return its name. You don't need to know any music: everything you need is on this page.

Music has 12 pitches, numbered 0 to 11. Five of them have two spellings:

| Pitch | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Spelling | C | C# or Db | D | D# or Eb | E | F | F# or Gb | G | G# or Ab | A | A# or Bb | B |

The *interval* from note x up to note y is \`(pitch(y) - pitch(x)) % 12\`. A chord has a *root*, and its *quality* is the set of intervals from the root up to each of its notes (0 for the root itself). The name is the root's spelling followed by the quality's suffix.

\`name_chord(notes)\` gets a list of spellings and returns the chord's name, or \`"unknown"\` if no rule in the current part fits. Spell the root the way it first appears in \`notes\`.

## Interview follow-ups

- What's the fastest way to name a chord, and how much memory does it take?
  > There are only 12 roots × 9 qualities = 108 chords. Build a dict once, from each chord's set of pitches (a \`frozenset\`) to its root and quality. Naming a chord is then one set build and one lookup. The two symmetric qualities map one set to several roots, so store a list and pick the bass when there's more than one.
- Add the major sixth: intervals 0 4 7 9, suffix \`6\`. What goes wrong?
  > C6 is C E G A, and Am7 is A C E G: the same four pitches. Every sixth chord is also a minor seventh, so the root is no longer unique and the rule that only symmetric chords are ambiguous breaks. You need a tie-break, and the usual one is to prefer the reading whose root is in the bass: C E G A is C6, A C E G is Am7, and with E or G in the bass you have to pick a convention.
- A musician says C# F G# is misspelled. Why, and how would you spell it properly?
  > In written music each chord tone uses its own letter: the third is two letters above the root and the fifth four letters above. C#'s third is a kind of E, so the chord is C# E# G#, even though E# sounds the same as F. To spell a chord, walk the letters from the root (C, E, G for any C chord), then add sharps or flats to each letter until it lands on the right pitch.
`,
  parts: [
    {
      title: 'Triads',
      description: `Each chord has three notes, all different pitches, and the first note is the root.

| Quality | Intervals | Suffix | Example |
|---|---|---|---|
| major | 0 4 7 | (none) | C E G → \`C\` |
| minor | 0 3 7 | \`m\` | A C E → \`Am\` |
| diminished | 0 3 6 | \`dim\` | B D F → \`Bdim\` |
| augmented | 0 4 8 | \`aug\` | C E G# → \`Caug\` |

Only the root's place is fixed: the other two notes can come in either order.

## Examples

~~~
name_chord(["C", "E", "G"])      # "C"
name_chord(["Eb", "Bb", "Gb"])   # "Ebm": Gb is 3 above Eb, Bb is 7 above
name_chord(["C", "D", "E"])      # "unknown"
~~~

## Clarifications

- Keep the root's spelling: \`["Db", "F", "Ab"]\` is \`"Db"\` and \`["C#", "F", "G#"]\` is \`"C#"\`.

## Tests

**Run samples** (⌘↩) runs the three examples. **Run all tests** (⇧⌘↩) adds every quality in sharp and flat spellings, chords that match nothing, and 25 random chords checked against a brute-force namer.
`,
    },
    {
      title: 'Sevenths',
      description: `Two changes. The first note is still the root.

1. Notes can repeat, in either spelling: \`["C", "E", "G", "C"]\` is still C major. Count distinct pitches, not notes.
2. Four-pitch chords:

| Quality | Intervals | Suffix | Example |
|---|---|---|---|
| dominant seventh | 0 4 7 10 | \`7\` | G B D F → \`G7\` |
| major seventh | 0 4 7 11 | \`maj7\` | C E G B → \`Cmaj7\` |
| minor seventh | 0 3 7 10 | \`m7\` | D F A C → \`Dm7\` |
| half-diminished | 0 3 6 10 | \`m7b5\` | B D F A → \`Bm7b5\` |
| diminished seventh | 0 3 6 9 | \`dim7\` | B D F Ab → \`Bdim7\` |

## Examples

~~~
name_chord(["G", "B", "D", "F"])        # "G7"
name_chord(["A", "E", "C", "A", "E"])   # "Am"
name_chord(["Db", "C#", "F", "Ab"])     # "Db": Db and C# are one pitch
name_chord(["C", "E"])                  # "unknown"
~~~

## Clarifications

- The list has at least one note and can be any length.
- Fewer than three distinct pitches, or more than four, is always \`"unknown"\`.

## Tests

**Run samples** runs the four examples. **Run all tests** runs Part 1's tests again, then every seventh, doubled notes, one-note and five-pitch inputs, and 25 random chords.
`,
    },
    {
      title: 'Inversions',
      description: `Now the notes come in any order, and the first note is the *bass*, the lowest one played. It doesn't have to be the root.

Find the root: the note that makes the chord match one of the nine qualities. If the bass isn't the root, add a slash and the bass's spelling. C major with E in the bass is \`"C/E"\`.

Two qualities are symmetric. An augmented triad and a diminished seventh are built from equal steps, so every one of their notes works as the root. For those two, the bass is the root, so they never get a slash. Every other quality has exactly one possible root.

## Examples

~~~
name_chord(["E", "G", "C"])        # "C/E"
name_chord(["F", "G", "B", "D"])   # "G7/F"
name_chord(["G#", "C", "E"])       # "G#aug": symmetric, so the bass is the root
name_chord(["A", "C", "E", "G"])   # "Am7"
name_chord(["C", "A", "E", "G"])   # "Am7/C"
~~~

## Clarifications

- The root is still spelled the way it first appears in \`notes\`: \`["F", "Db", "Ab", "C#"]\` is \`"Db/F"\`.

## Tests

**Run samples** runs the five examples. **Run all tests** runs Parts 1 and 2 again, then every quality in every inversion, a root spelled two ways, symmetric chords, and 30 random chords.
`,
    },
  ],
  starter: `def name_chord(notes: list[str]) -> str:
    # TODO
    return "unknown"
`,
});
