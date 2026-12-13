# Wrong answer for Part 2's speed test: readings() is plain backtracking. It
# only finds out at the end of a path that the path was a dead end, so a
# message with many ways to start and none to finish takes exponential time.


class Decoder:
    def __init__(self):
        self.book = {}  # code -> words

    def learn(self, word, notes):
        self.book.setdefault(notes, []).append(word)

    def read(self, message):
        n = len(message)
        ok = [False] * n + [True]
        for i in range(n - 1, -1, -1):
            ok[i] = any(message.startswith(code, i) and ok[i + len(code)] for code in self.book)
        return ok[0]

    def readings(self, message):
        out, path = [], []

        def go(i):
            if i == len(message):
                out.append(" ".join(path))
                return
            for code, words in self.book.items():
                if message.startswith(code, i):
                    for word in words:
                        path.append(word)
                        go(i + len(code))
                        path.pop()

        go(0)
        return sorted(out)
