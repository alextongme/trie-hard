# Right answer, built differently from the oracle: all 12 roots x 9 qualities
# precomputed into a dict keyed by the chord's set of pitches.

SPELLINGS = ["C", "C# Db", "D", "D# Eb", "E", "F", "F# Gb", "G", "G# Ab", "A", "A# Bb", "B"]
PITCH = {name: i for i, names in enumerate(SPELLINGS) for name in names.split()}
QUALITIES = {
    "": (0, 4, 7), "m": (0, 3, 7), "dim": (0, 3, 6), "aug": (0, 4, 8),
    "7": (0, 4, 7, 10), "maj7": (0, 4, 7, 11), "m7": (0, 3, 7, 10),
    "m7b5": (0, 3, 6, 10), "dim7": (0, 3, 6, 9),
}
CHORDS = {}
for root in range(12):
    for suffix, steps in QUALITIES.items():
        CHORDS.setdefault(frozenset((root + s) % 12 for s in steps), []).append((root, suffix))


def name_chord(notes):
    found = CHORDS.get(frozenset(PITCH[n] for n in notes))
    if not found:
        return "unknown"
    bass = notes[0]
    if len(found) > 1:  # symmetric: every note is a root, so take the bass
        return bass + found[0][1]
    root, suffix = found[0]
    spelled = next(n for n in notes if PITCH[n] == root)
    return spelled + suffix + ("" if root == PITCH[bass] else "/" + bass)
