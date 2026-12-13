# Wrong answer for Part 3's speed test: the same as merged.py, but liars()
# compares every pair of a person's sightings, O(k^2) for k sightings.

from bisect import bisect_right


class Timeline:
    def __init__(self):
        self.rows = {}   # name -> list of (start, end, place)
        self.built = {}  # name -> (alibi, starts, ends, liar); dropped when a sighting arrives

    def saw(self, name, place, start, end):
        self.rows.setdefault(name, []).append((start, end, place))
        self.built.pop(name, None)

    def _build(self, name):
        if name in self.built:
            return self.built[name]
        rows = sorted(self.rows.get(name, []))
        per_place = {}
        for s, e, p in rows:
            runs = per_place.setdefault(p, [])
            if runs and s <= runs[-1][1]:
                runs[-1][1] = max(runs[-1][1], e)
            else:
                runs.append([s, e])
        alibi = sorted(([p, s, e] for p, runs in per_place.items() for s, e in runs), key=lambda r: (r[1], r[0]))
        starts, ends = [], []  # every covered minute, any place, merged
        for s, e, _ in rows:
            if ends and s <= ends[-1]:
                ends[-1] = max(ends[-1], e)
            else:
                starts.append(s)
                ends.append(e)
        # Runs at one place never overlap each other, so any overlap left is a lie.
        liar, reach = False, -1
        for _, s, e in alibi:
            if s < reach:
                liar = True
                break
            reach = max(reach, e)
        self.built[name] = (alibi, starts, ends, liar)
        return self.built[name]

    def alibi(self, name):
        return [list(r) for r in self._build(name)[0]]

    def unaccounted(self, t):
        out = []
        for name in self.rows:
            _, starts, ends, _ = self._build(name)
            i = bisect_right(starts, t) - 1
            if i < 0 or t >= ends[i]:
                out.append(name)
        return sorted(out)

    def liars(self):
        out = []
        for name, rows in self.rows.items():
            found = False
            for i, (s1, e1, p1) in enumerate(rows):
                for s2, e2, p2 in rows[i + 1:]:
                    if p1 != p2 and max(s1, s2) < min(e1, e2):
                        found = True
                        break
                if found:
                    break
            if found:
                out.append(name)
        return sorted(out)
