# Wrong answer for Part 1's speed test: each new sighting walks every run built
# so far for that person, so n sightings cost O(n^2).


class Timeline:
    def __init__(self):
        self.runs = {}  # name -> list of [place, start, end], merged as sightings arrive

    def saw(self, name, place, start, end):
        keep = []
        for run in self.runs.get(name, []):
            if run[0] == place and run[1] <= end and start <= run[2]:
                start, end = min(start, run[1]), max(end, run[2])
            else:
                keep.append(run)
        keep.append([place, start, end])
        self.runs[name] = keep

    def alibi(self, name):
        return sorted((list(r) for r in self.runs.get(name, [])), key=lambda r: (r[1], r[0]))
