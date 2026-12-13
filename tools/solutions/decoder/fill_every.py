# Wrong answer for Part 3's speed test: it tries every way to fill in the
# blood, seven notes for each "?", and reads each filled message the Part 2
# way. With 25 unknown notes that is 7^25 messages.

from itertools import product


class Decoder:
    def __init__(self):
        self.book = {}  # code -> words

    def learn(self, word, notes):
        self.book.setdefault(notes, []).append(word)

    def _ok(self, message):
        n = len(message)
        ok = [False] * n + [True]
        for i in range(n - 1, -1, -1):
            ok[i] = any(message.startswith(code, i) and ok[i + len(code)] for code in self.book)
        return ok

    def _plain(self, message):
        n = len(message)
        ok = self._ok(message)
        out, path = [], []

        def go(i):
            if i == n:
                out.append(" ".join(path))
                return
            for code, words in self.book.items():
                if message.startswith(code, i) and ok[i + len(code)]:
                    for word in words:
                        path.append(word)
                        go(i + len(code))
                        path.pop()

        if ok[0]:
            go(0)
        return out

    def _fillings(self, message):
        holes = [i for i, c in enumerate(message) if c == "?"]
        for notes in product("ABCDEFG", repeat=len(holes)):
            filled = list(message)
            for i, note in zip(holes, notes):
                filled[i] = note
            yield "".join(filled)

    def read(self, message):
        return any(self._ok(m)[0] for m in self._fillings(message))

    def readings(self, message):
        return sorted({r for m in self._fillings(message) for r in self._plain(m)})
