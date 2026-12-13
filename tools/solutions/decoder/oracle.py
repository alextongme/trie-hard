# Oracle: easy to check by eye, slow on purpose. It keeps every (word, code)
# pair in a list and, at each position, checks every code against the message
# note by note, where "?" fits any note. readings() tries every split,
# remembering each position's readings, and read() asks whether there are any.


class Decoder:
    def __init__(self):
        self.book = []  # (word, code)

    def learn(self, word, notes):
        self.book.append((word, notes))

    def _fits(self, code, message, i):
        piece = message[i:i + len(code)]
        return len(piece) == len(code) and all(m in ("?", c) for m, c in zip(piece, code))

    def readings(self, message):
        memo = {len(message): [[]]}

        def rest(i):
            if i not in memo:
                memo[i] = [[word] + more for word, code in self.book if self._fits(code, message, i)
                           for more in rest(i + len(code))]
            return memo[i]

        return sorted(" ".join(r) for r in rest(0))

    def read(self, message):
        return len(self.readings(message)) > 0
