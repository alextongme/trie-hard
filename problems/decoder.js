window.DRILLS = window.DRILLS || [];
window.DRILLS.push({
  id: 'decoder',
  title: 'Decoder',
  difficulty: 'Hard',
  tags: ['trie', 'dynamic programming', 'backtracking', 'design'],
  entry: 'run_dec',
  compare: 'json',
  timeLimitMs: 5000,
  description: `A dead piano player wrote his last message in notes. In his shorthand every word is a short run of notes, its **code**, and the message is all the codes written one after another, with no spaces. You're writing the decoder. Three parts, one \`Decoder\` class: each part adds to the code that passed the one before.

Notes are the letters \`A\` to \`G\`, one letter per note.

Each test replays a list of calls: one list names the calls, the other holds their arguments, and the answer is what each call returned (\`null\` for the constructor and for calls that return nothing).

## Interview follow-ups

- Why keep the codes in a trie rather than a set?
  > With a set, each position tries every code length and hashes a slice for each: up to L slices of up to L notes, so O(L²) per position for codes up to L notes long. A trie walks forward from the position one note at a time and stops at the first note no code continues with, so a position costs O(L) at most and usually far less. With \`?\` the gap is wider: a set can't look up a slice with unknown notes without trying all seven notes for each of them, while a trie only branches where some code actually goes on.
- What does \`readings\` cost?
  > Walking the trie from every position finds every place a code fits: O(n × the nodes one walk visits). Then mark the positions from which the rest of the message can still be read, working back from the end. A search that only steps onto marked positions never hits a dead end, so every step leads to at least one reading, and listing them costs O(the total length of the output). Without that marking, a message with no readings at all can still have exponentially many dead paths.
- How many readings can a message have, and how would you return only the count?
  > Exponentially many: a message of n \`A\`s with codes \`A\` and \`AA\` has the (n+1)th Fibonacci number of readings. To count them, run the same pass from the end with sums instead of lists: the count at a position is the sum of the counts at every position a code reaches from it. Usually modulo a large prime, since the numbers grow fast.
- The notes arrive one at a time, and after each one you have to say whether the message so far can be read. What changes?
  > Store the codes reversed in a trie. When a note arrives, walk that trie backwards through the notes before it. If a code ends at position i and the message up to i could be read, so can the message up to the new note. Each note costs O(L), however long the message gets.
`,
  parts: [
    {
      title: 'Split the notes',
      description: `Build \`Decoder\` with two methods:

- \`learn(word, notes)\` adds a word to the codebook: \`word\` is written as the code \`notes\`. It returns nothing.
- \`read(message)\` returns \`True\` if the whole message splits into codes from the codebook, one after another, with no notes left over, and \`False\` otherwise.

## Example

~~~
d = Decoder()
d.learn("EDDIE", "CEG")
d.learn("KNEW", "AF")
d.learn("THE", "D")
d.learn("ROOT", "BBE")
d.learn("RUBY", "AC")
d.read("CEGAFDBBE")   # True: EDDIE KNEW THE ROOT
d.read("CEGAF")       # True: EDDIE KNEW
d.read("CEGA")        # False: no code is "A" on its own
~~~

The longest code that fits isn't always the right one to take:

~~~
d = Decoder()
d.learn("GUN", "AB")
d.learn("GUNS", "ABC")
d.learn("CASH", "CD")
d.read("ABCD")        # True: GUN CASH. Taking GUNS first leaves "D", a dead end
~~~

## Clarifications

- Words are 1 to 12 capital letters. A code is 1 to 12 notes, and a message is 1 to 2,000 notes.
- Each word is learned at most once, but two words can share a code.
- \`learn\` can come after \`read\`: a new code counts for every later call.

## Tests

**Run samples** (⌘↩) runs the two examples. **Run all tests** (⇧⌘↩) adds edge cases (an empty codebook, a code that starts a longer code, a word learned after a read), 20 random call lists checked against a simple reference, and a speed test: 200 notes that almost decode. Trying every split without remembering which positions are dead ends can't finish it in 5 seconds.
`,
    },
    {
      title: 'Every reading',
      description: `Add \`readings(message)\`: every way to read the whole message, sorted. A reading is its words in order, joined by single spaces.

## Example

~~~
d = Decoder()
d.learn("MEET", "AB")
d.learn("ME", "A")
d.learn("BEAT", "BC")
d.learn("AT", "C")
d.learn("NINE", "D")
d.readings("ABCD")    # ["ME BEAT NINE", "MEET AT NINE"]
d.readings("DB")      # []: no code is "B" on its own
~~~

## Clarifications

- Two words with the same code give two different readings.
- Sort the readings as Python sorts strings, so \`"ME BEAT NINE"\` comes before \`"MEET AT NINE"\`: a space sorts before any letter.
- No test has a message with more than 2,000 readings. A message can still have a huge number of partial readings that go nowhere.

## Tests

**Run samples** runs Part 2's example. **Run all tests** runs Part 1's tests again, then Part 2's edge cases (two words with one code, a word that starts a longer word, a dead end in the middle), 20 random call lists, and a speed test: 81 notes with over a trillion ways to start and no way to finish. A search that only finds out at the last note that a path was a dead end can't finish it in 5 seconds.
`,
    },
    {
      title: 'The blood',
      description: `Some notes are under the blood. In a message, \`?\` is a note nobody can read: it could be any of \`A\` to \`G\`. \`read\` and \`readings\` must now accept messages with \`?\` in them. A reading counts if some choice of notes for the \`?\`s makes it fit.

## Example

~~~
d = Decoder()
d.learn("THE", "D")
d.learn("ROOT", "BBE")
d.learn("ROAD", "BBF")
d.learn("IS", "G")
d.learn("NEAR", "AC")
d.readings("DBB?GAC")   # ["THE ROAD IS NEAR", "THE ROOT IS NEAR"]
d.readings("?G")        # ["IS IS", "THE IS"]
d.read("BB?A")          # False: whatever the blood hides, no code is "A" on its own
~~~

## Clarifications

- \`?\` appears only in messages, never in codes.
- A reading fixes what each \`?\` was, so the same reading never comes from two choices. List it once.
- The 2,000-reading promise still holds.

## Tests

**Run samples** runs the example. **Run all tests** runs Parts 1 and 2 again, then Part 3's edge cases (a message that is all blood, blood at either end, blood inside one long code, blood that fits nothing), 20 random call lists, and a speed test: a codebook of 50,000 words and a 300-note message with 25 notes under blood. Trying every way to fill in the blood can't finish it in 5 seconds, and neither can checking every code at every position.
`,
    },
  ],
  starter: `class Decoder:
    def __init__(self):
        # TODO
        pass

    def learn(self, word: str, notes: str) -> None:
        # TODO
        pass

    def read(self, message: str) -> bool:
        # TODO
        return False


# ----------------------------------------------------------------------
# Test harness: replays a list of calls. You don't need to change it.
def run_dec(ops, args):
    if ops == "speed":
        return _speed(*args)
    out, d = [], None
    for op, a in zip(ops, args):
        if op == "Decoder":
            d = Decoder(*a)
            out.append(None)
        else:
            out.append(getattr(d, op)(*a))
    return out


def _checksum(items):
    h = 0
    for item in items:
        for c in str(item):
            h = (h * 131 + ord(c)) % 1000000007
        h = (h * 131 + 7) % 1000000007
    return h


def _word(k):
    s = ""
    for _ in range(4):
        s = chr(65 + k % 26) + s
        k //= 26
    return s


def _speed(kind, seed):
    import random
    rng = random.Random(seed)
    d = Decoder()
    if kind == "almost":
        d.learn("ONE", "A")
        d.learn("TWO", "AA")
        d.learn("THREE", "AAA")
        return [d.read("A" * 200 + "B"), d.read("A" * 200), d.read("B" + "A" * 200)]
    if kind == "dead end":
        d.learn("ME", "A")
        d.learn("BE", "B")
        d.learn("MEET", "AB")
        dead = d.readings("AB" * 40 + "C")
        ten = d.readings("AB" * 10)
        return {"dead": len(dead), "ten": len(ten), "first": ten[:2], "last": ten[-1:], "checksum": _checksum(ten)}
    codes = []
    for k in range(50000):
        code = "".join(rng.choice("ABCDEFG") for _ in range(rng.randint(8, 12)))
        codes.append(code)
        d.learn(_word(k), code)
    notes = list("".join(rng.choice(codes) for _ in range(30)))
    for i in rng.sample(range(len(notes)), 25):
        notes[i] = "?"
    message = "".join(notes)
    got = d.readings(message)
    return {"notes": len(message), "readable": d.read(message), "cut": d.read(message[:-3]),
            "readings": len(got), "first": got[:1], "checksum": _checksum(got)}
`,
});
