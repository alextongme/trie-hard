# Right answer: a value counter for O(1) count, and one undo log per open
# transaction that records each key's value before the transaction first
# touched it.
from collections import Counter

MISSING = object()


class Database:
    def __init__(self):
        self.data = {}
        self.counts = Counter()
        self.logs = []

    def _write(self, key, value):
        old = self.data.get(key, MISSING)
        if self.logs and key not in self.logs[-1]:
            self.logs[-1][key] = old
        if old is not MISSING:
            self.counts[old] -= 1
        if value is MISSING:
            self.data.pop(key, None)
        else:
            self.data[key] = value
            self.counts[value] += 1

    def set(self, key, value):
        self._write(key, value)

    def get(self, key):
        return self.data.get(key)

    def delete(self, key):
        if key in self.data:
            self._write(key, MISSING)

    def count(self, value):
        return self.counts[value]

    def begin(self):
        self.logs.append({})

    def rollback(self):
        if not self.logs:
            return False
        log = self.logs.pop()
        for key, old in log.items():
            cur = self.data.get(key, MISSING)
            if cur is not MISSING:
                self.counts[cur] -= 1
            if old is MISSING:
                self.data.pop(key, None)
            else:
                self.data[key] = old
                self.counts[old] += 1
        return True

    def commit(self):
        if not self.logs:
            return False
        log = self.logs.pop()
        if self.logs:
            outer = self.logs[-1]
            for key, old in log.items():
                outer.setdefault(key, old)
        return True
