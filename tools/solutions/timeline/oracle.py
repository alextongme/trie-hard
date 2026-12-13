# Oracle: easy to check by eye, slow on purpose. Every sighting goes in one
# list. alibi() sorts and merges each place, unaccounted() looks at every
# sighting, and liars() compares every pair. It is also the named wrong answer
# for Part 2's speed test: looking at every sighting for every question is too
# slow.


class Timeline:
    def __init__(self):
        self.seen = []  # (name, place, start, end)

    def saw(self, name, place, start, end):
        self.seen.append((name, place, start, end))

    def alibi(self, name):
        out = []
        for place in {p for n, p, _, _ in self.seen if n == name}:
            run = None
            for s, e in sorted((s, e) for n, p, s, e in self.seen if n == name and p == place):
                if run and s <= run[2]:
                    run[2] = max(run[2], e)
                else:
                    run = [place, s, e]
                    out.append(run)
        return sorted(out, key=lambda r: (r[1], r[0]))

    def unaccounted(self, t):
        everyone = {n for n, _, _, _ in self.seen}
        covered = {n for n, _, s, e in self.seen if s <= t < e}
        return sorted(everyone - covered)

    def liars(self):
        out = set()
        for i, (n1, p1, s1, e1) in enumerate(self.seen):
            for n2, p2, s2, e2 in self.seen[i + 1:]:
                if n1 == n2 and p1 != p2 and max(s1, s2) < min(e1, e2):
                    out.add(n1)
        return sorted(out)
