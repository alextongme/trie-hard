# Oracle: try every note as the root and compare its intervals with each quality.

PITCH = {
    "C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6,
    "Gb": 6, "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11,
}
QUALITIES = [
    ("", {0, 4, 7}), ("m", {0, 3, 7}), ("dim", {0, 3, 6}), ("aug", {0, 4, 8}),
    ("7", {0, 4, 7, 10}), ("maj7", {0, 4, 7, 11}), ("m7", {0, 3, 7, 10}),
    ("m7b5", {0, 3, 6, 10}), ("dim7", {0, 3, 6, 9}),
]
SYMMETRIC = {"aug", "dim7"}


def name_chord(notes):
    pitches = {PITCH[n] for n in notes}
    for note in notes:  # in input order, so the first match is the root's first spelling
        intervals = {(p - PITCH[note]) % 12 for p in pitches}
        for suffix, quality in QUALITIES:
            if intervals == quality:
                bass = notes[0]
                root = bass if suffix in SYMMETRIC else note
                name = root + suffix
                if PITCH[root] != PITCH[bass]:
                    name += "/" + bass
                return name
    return "unknown"
