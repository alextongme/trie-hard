# Right answer: the codes go in a trie. From each position, one walk down the
# trie finds every code that fits there (a "?" follows every child). A pass
# from the end marks the positions the rest of the message can be read from,
# and the search for readings only steps onto marked positions, so it never
# walks into a dead end.


class Decoder:
    def __init__(self):
        self.root = {}  # note -> child node; a node's "$" holds the words whose code ends there

    def learn(self, word, notes):
        node = self.root
        for note in notes:
            node = node.setdefault(note, {})
        node.setdefault("$", []).append(word)

    def _fits(self, message):
        """fits[i]: every (j, word) whose code is message[i:j]."""
        n = len(message)
        fits = [[] for _ in range(n)]
        for i in range(n):
            level, j = [self.root], i
            while level and j < n:
                note = message[j]
                j += 1
                if note == "?":
                    level = [child for node in level for key, child in node.items() if key != "$"]
                else:
                    level = [node[note] for node in level if note in node]
                for node in level:
                    for word in node.get("$", ()):
                        fits[i].append((j, word))
        return fits

    def _readable(self, message, fits):
        n = len(message)
        ok = [False] * n + [True]
        for i in range(n - 1, -1, -1):
            ok[i] = any(ok[j] for j, _ in fits[i])
        return ok

    def read(self, message):
        return self._readable(message, self._fits(message))[0]

    def readings(self, message):
        n = len(message)
        fits = self._fits(message)
        ok = self._readable(message, fits)
        if not ok[0]:
            return []
        out, path = [], []
        stack = [iter(fits[0])]
        while stack:
            step = next(stack[-1], None)
            if step is None:
                stack.pop()
                if path:
                    path.pop()
                continue
            j, word = step
            if not ok[j]:
                continue
            path.append(word)
            if j == n:
                out.append(" ".join(path))
                path.pop()
            else:
                stack.append(iter(fits[j]))
        return sorted(out)
