# Right answer, built differently from merged.py so one bug can't hide in both:
# no merged coverage. unaccounted() keeps, for each person, the starts in order
# and the furthest end reached by any sighting up to each one. liars() tracks
# the sighting that reaches furthest and its place.

from bisect import bisect_right


class Timeline:
    def __init__(self):
        self.rows = {}       # name -> list of (start, end, place), sorted when needed
        self.unsorted = set()
        self.reach = {}      # name -> (starts, furthest end so far)

    def saw(self, name, place, start, end):
        self.rows.setdefault(name, []).append((start, end, place))
        self.unsorted.add(name)
        self.reach.pop(name, None)

    def _sorted(self, name):
        rows = self.rows.get(name, [])
        if name in self.unsorted:
            rows.sort()
            self.unsorted.discard(name)
        return rows

    def alibi(self, name):
        open_runs, out = {}, []
        for s, e, p in self._sorted(name):
            run = open_runs.get(p)
            if run and s <= run[2]:
                run[2] = max(run[2], e)
            else:
                run = [p, s, e]
                open_runs[p] = run
                out.append(run)
        out.sort(key=lambda r: (r[1], r[0]))
        return out

    def unaccounted(self, t):
        out = []
        for name in self.rows:
            if name not in self.reach:
                starts, far, best = [], [], -1
                for s, e, _ in self._sorted(name):
                    best = max(best, e)
                    starts.append(s)
                    far.append(best)
                self.reach[name] = (starts, far)
            starts, far = self.reach[name]
            i = bisect_right(starts, t) - 1
            if i < 0 or far[i] <= t:
                out.append(name)
        return sorted(out)

    def liars(self):
        out = []
        for name in self.rows:
            far_end, far_place = -1, None
            for s, e, p in self._sorted(name):
                if p != far_place and s < far_end:
                    out.append(name)
                    break
                if e > far_end:
                    far_end, far_place = e, p
        return sorted(out)
