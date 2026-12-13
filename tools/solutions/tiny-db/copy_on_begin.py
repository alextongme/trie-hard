# Wrong answer for Part 3's speed test: right results and an O(1) count, but
# begin() copies the whole store and the counter.
from collections import Counter


class Database:
    def __init__(self):
        self.data = {}
        self.counts = Counter()
        self.saved = []

    def set(self, key, value):
        if key in self.data:
            self.counts[self.data[key]] -= 1
        self.data[key] = value
        self.counts[value] += 1

    def get(self, key):
        return self.data.get(key)

    def delete(self, key):
        if key in self.data:
            self.counts[self.data.pop(key)] -= 1

    def count(self, value):
        return self.counts[value]

    def begin(self):
        self.saved.append((dict(self.data), Counter(self.counts)))

    def rollback(self):
        if not self.saved:
            return False
        self.data, self.counts = self.saved.pop()
        return True

    def commit(self):
        if not self.saved:
            return False
        self.saved.pop()
        return True
