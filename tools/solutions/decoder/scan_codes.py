# Wrong answer for Part 3's speed test: no trie. At every position it checks
# every code in the codebook against the message, so 50,000 codes times 300
# positions is too slow.


class Decoder:
    def __init__(self):
        self.book = []  # (code, word)

    def learn(self, word, notes):
        self.book.append((notes, word))

    def _fits(self, message):
        n = len(message)
        fits = [[] for _ in range(n)]
        for i in range(n):
            for code, word in self.book:
                if i + len(code) <= n and all(m == "?" or m == c for m, c in zip(message[i:], code)):
                    fits[i].append((i + len(code), word))
        return fits

    def _ok(self, fits, n):
        ok = [False] * n + [True]
        for i in range(n - 1, -1, -1):
            ok[i] = any(ok[j] for j, _ in fits[i])
        return ok

    def read(self, message):
        return self._ok(self._fits(message), len(message))[0]

    def readings(self, message):
        n = len(message)
        fits = self._fits(message)
        ok = self._ok(fits, n)
        out, path = [], []

        def go(i):
            if i == n:
                out.append(" ".join(path))
                return
            for j, word in fits[i]:
                if ok[j]:
                    path.append(word)
                    go(j)
                    path.pop()

        if ok[0]:
            go(0)
        return sorted(out)
