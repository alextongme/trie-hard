# Right answer: each person's sightings sit unsorted in a list. The first
# question after a change sorts them once and builds everything the questions
# need: the alibi, the merged coverage for binary search, and the liar flag.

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
        return sorted(name for name in self.rows if self._build(name)[3])
