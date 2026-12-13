window.DRILLS = window.DRILLS || [];
window.DRILLS.push({
  id: 'timeline',
  title: 'Timeline',
  difficulty: 'Medium',
  tags: ['intervals', 'binary search', 'sorting', 'design'],
  entry: 'run_tl',
  compare: 'json',
  timeLimitMs: 5000,
  description: `You're rebuilding the night a man died, from what the witnesses saw: who was where, and when. It comes in three parts, one \`Timeline\` class: each part adds to the code that passed the one before.

Times are whole minutes after midnight, so 2:10 a.m. is \`130\`. A sighting from \`start\` to \`end\` covers every minute \`t\` with \`start <= t < end\`: it covers its first minute but not its last.

Each test replays a list of calls: one list names the calls, the other holds their arguments, and the answer is what each call returned (\`null\` for the constructor and for calls that return nothing).

## Interview follow-ups

- What do \`saw\` and \`unaccounted\` cost in your design, and when would you change it?
  > A common design keeps each person's sightings in a list, sorts and merges them the first time a question needs them after a change, and keeps the result until the next sighting. Then \`saw\` is O(1), and a question costs O(people × log k) for k sightings per person, plus a rebuild after a change. If sightings and questions alternate one by one, every question rebuilds, so a sorted structure that takes inserts (a balanced tree, or a sorted list that inserts in place) is better there.
- \`unaccounted\` is asked for one minute at a time. What if the question were a range: who has any gap between \`a\` and \`b\`?
  > With each person's coverage merged and sorted, find the run that holds \`a\` by binary search. The person has no gap in the range only if that one run covers all of it, from \`a\` up to \`b\`. That is still O(log k) per person.
- How do you know \`liars\` can't miss someone, when you only compare each sighting with one earlier one?
  > Merge each place's sightings first, so two runs at the same place never overlap. Sort all runs by start. If a run starts before the furthest end reached so far, it overlaps the run that reached that end, and that run can't be at the same place, so the person is a liar. If no run ever starts before the furthest end so far, no two runs overlap at all.
- Thousands of witnesses report at once, from different machines. What changes?
  > Each sighting only touches one person's record, so the records can be split across machines by name, and each machine answers for its own people. A question about one minute asks every machine and merges the sorted answers.
`,
  parts: [
    {
      title: 'Who was where',
      description: `Build \`Timeline\` with two methods:

- \`saw(name, place, start, end)\` records that \`name\` was seen at \`place\` from minute \`start\` to minute \`end\`. It returns nothing.
- \`alibi(name)\` returns where \`name\` was, as a list of \`[place, start, end]\`. Sightings of the same person at the **same place** that overlap or touch are merged into one. The list is sorted by \`start\`, and two entries that start at the same minute are sorted by \`place\`. Someone who was never seen has an empty alibi.

## Example

~~~
tl = Timeline()
tl.saw("Mickey", "bar", 60, 90)
tl.saw("Mickey", "bar", 90, 120)     # touches the last one: merged
tl.saw("Dutch", "stage", 0, 110)
tl.saw("Dutch", "alley", 110, 150)   # another place: kept apart
tl.alibi("Mickey")   # [["bar", 60, 120]]
tl.alibi("Dutch")    # [["stage", 0, 110], ["alley", 110, 150]]
tl.alibi("Ruby")     # []: nobody saw her
~~~

## Clarifications

- Names and places are non-empty strings, and both are case-sensitive.
- \`0 <= start < end <= 1,000,000,000\`.
- Sightings arrive in any order, and a later sighting can join two runs into one.
- Merging only ever joins sightings at the same place. Sightings at different places stay separate even if their times overlap.

## Tests

**Run samples** (⌘↩) runs two call lists. **Run all tests** (⇧⌘↩) adds edge cases (a sighting that joins two runs, one inside another, the same sighting twice, sightings out of order), 20 random call lists checked against a simple reference, and a speed test: 50,000 sightings of one man. Merging each new sighting into a list by walking the whole list can't finish it in 5 seconds.
`,
    },
    {
      title: 'Unaccounted for',
      description: `Add \`unaccounted(t)\`: everyone who has been seen at least once but has no sighting, at any place, that covers minute \`t\`. Return their names sorted.

The question gets asked for minute after minute, so it must not look at every sighting each time.

## Example

~~~
tl = Timeline()
tl.saw("Mickey", "bar", 60, 120)
tl.saw("Dutch", "alley", 110, 150)
tl.saw("Sal", "office", 0, 100)
tl.saw("Sal", "office", 140, 180)
tl.unaccounted(130)   # ["Mickey", "Sal"]
tl.unaccounted(115)   # ["Sal"]
tl.unaccounted(100)   # ["Dutch", "Sal"]: Sal's first sighting covers up to minute 99
tl.unaccounted(140)   # ["Mickey"]
~~~

## Clarifications

- Someone who was never seen is never in the list.
- Any sighting covers a minute, whatever its place.
- Sightings and questions can come in any order: a new sighting counts for every later question.

## Tests

**Run samples** runs Part 2's example. **Run all tests** runs Part 1's tests again, then Part 2's edge cases (a minute that a sighting starts or ends on, a sighting added between questions, minutes before and after everything), 20 random call lists, and a speed test: 20 people seen 2,500 times each, then 20,000 questions. Checking every sighting for every question can't finish it in 5 seconds.
`,
    },
    {
      title: 'Two places at once',
      description: `Add \`liars()\`: everyone who was seen at two **different** places at overlapping times, that is, at two places during the same minute. Return their names sorted.

## Example

~~~
tl = Timeline()
tl.saw("Sal", "office", 0, 180)          # "in my office all night"
tl.saw("Sal", "coat check", 112, 134)    # his coat says otherwise
tl.saw("Dutch", "stage", 0, 110)
tl.saw("Dutch", "alley", 110, 150)       # touching is not overlapping
tl.saw("Mickey", "bar", 60, 120)
tl.saw("Mickey", "bar", 100, 130)        # one place twice is no lie
tl.liars()   # ["Sal"]
~~~

## Clarifications

- Two sightings overlap when some minute is covered by both. \`[0, 110)\` and \`[110, 150)\` don't overlap.
- Sightings at the same place never make anyone a liar, however they overlap.
- A sighting added later can make someone a liar, so \`liars\` reflects every sighting so far.

## Tests

**Run samples** runs the example. **Run all tests** runs Parts 1 and 2 again, then Part 3's edge cases (a long sighting that hides behind short ones, one place inside another, a lie added late), 20 random call lists, and a speed test: three people seen 20,000 times each, one of them a liar. Comparing every pair of a person's sightings can't finish it in 5 seconds.
`,
    },
  ],
  starter: `class Timeline:
    def __init__(self):
        # TODO
        pass

    def saw(self, name: str, place: str, start: int, end: int) -> None:
        # TODO
        pass

    def alibi(self, name: str) -> list[list]:
        # TODO
        return []


# ----------------------------------------------------------------------
# Test harness: replays a list of calls. You don't need to change it.
def run_tl(ops, args):
    if ops == "speed":
        return _speed(*args)
    out, tl = [], None
    for op, a in zip(ops, args):
        if op == "Timeline":
            tl = Timeline(*a)
            out.append(None)
        else:
            out.append(getattr(tl, op)(*a))
    return out


def _checksum(items):
    h = 0
    for item in items:
        for c in str(item):
            h = (h * 131 + ord(c)) % 1000000007
        h = (h * 131 + 7) % 1000000007
    return h


def _speed(kind, seed):
    import random
    rng = random.Random(seed)
    tl = Timeline()
    if kind == "alibi":
        slots = list(range(50000))
        rng.shuffle(slots)
        for i in slots:
            tl.saw("Sal", "bar" if i % 3 == 0 else "office", i * 10, i * 10 + rng.randint(1, 10))
        got = tl.alibi("Sal")
        return {"runs": len(got), "first": got[:2], "last": got[-2:], "checksum": _checksum(got)}
    if kind == "unaccounted":
        names = ["p%02d" % k for k in range(20)]
        places = ["bar", "office", "alley", "stage", "street"]
        for _ in range(2500):
            for name in names:
                start = rng.randrange(1000000)
                tl.saw(name, rng.choice(places), start, start + rng.randint(1, 300))
        answers = [tl.unaccounted(rng.randrange(1000000)) for _ in range(20000)]
        return {"questions": len(answers), "names": sum(len(a) for a in answers), "checksum": _checksum(answers)}
    rows = []
    for i in range(20000):
        rows.append(("Sal", "office", i, 2000000 - i))
        rows.append(("Dutch", "alley" if i % 2 == 0 else "stage", i * 10, i * 10 + 10))
        rows.append(("Mickey", "bar", i * 10, i * 10 + 5))
    rows.append(("Mickey", "alley", 199992, 199994))
    rng.shuffle(rows)
    for row in rows:
        tl.saw(*row)
    return {"liars": tl.liars(), "sal": tl.alibi("Sal"), "dutch": len(tl.alibi("Dutch"))}
`,
});
