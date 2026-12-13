# Right answer, built differently from trie.py so one bug can't hide in both:
# no trie. The codes are kept sorted, so the codes that start with a given
# prefix form one range, found by binary search; a "?" tries all seven notes.
# readings() is a search from the start that remembers each position's
# readings.

from bisect import bisect_left

NOTES = "ABCDEFG"


class Decoder:
    def __init__(self):
        self.pairs = []    # (code, word)
        self.codes = None  # sorted codes, rebuilt after a learn
        self.words = None

    def learn(self, word, notes):
        self.pairs.append((notes, word))
        self.codes = None

    def _starting_at(self, message, i):
        """Every (j, word) whose code fits message[i:j]."""
        if self.codes is None:
            self.pairs.sort()
            self.codes = [c for c, _ in self.pairs]
            self.words = [w for _, w in self.pairs]
        codes, found = self.codes, []
        ranges, j = [("", 0, len(codes))], i
        while ranges and j < len(message):
            note = message[j]
            j += 1
            grown = []
            for prefix, lo, hi in ranges:
                for n in (NOTES if note == "?" else note):
                    p = prefix + n
                    a = bisect_left(codes, p, lo, hi)
                    b = bisect_left(codes, p + "~", a, hi)
                    if a < b:
                        grown.append((p, a, b))
                        k = a
                        while k < b and codes[k] == p:
                            found.append((j, self.words[k]))
                            k += 1
            ranges = grown
        return found

    def read(self, message):
        n = len(message)
        ok = [False] * n + [True]
        for i in range(n - 1, -1, -1):
            ok[i] = any(ok[j] for j, _ in self._starting_at(message, i))
        return ok[0]

    def readings(self, message):
        n = len(message)
        memo = {n: [""]}

        def rest(i):
            if i not in memo:
                memo[i] = [word + (" " + more if more else "") for j, word in self._starting_at(message, i)
                           for more in rest(j)]
            return memo[i]

        return sorted(rest(0))
