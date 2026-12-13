# Right answer, built differently from undo_log.py so the two can check each
# other: every write appends (key, old value) to the open transaction's list,
# and a rollback replays the list backwards.


class Database:
    def __init__(self):
        self.data = {}
        self.counts = {}
        self.changes = []

    def _put(self, key, value):
        if key in self.data:
            old = self.data.pop(key)
            self.counts[old] -= 1
        if value is not None:
            self.data[key] = value
            self.counts[value] = self.counts.get(value, 0) + 1

    def set(self, key, value):
        if self.changes:
            self.changes[-1].append((key, self.data.get(key)))
        self._put(key, value)

    def get(self, key):
        return self.data.get(key)

    def delete(self, key):
        if key in self.data:
            if self.changes:
                self.changes[-1].append((key, self.data[key]))
            self._put(key, None)

    def count(self, value):
        return self.counts.get(value, 0)

    def begin(self):
        self.changes.append([])

    def rollback(self):
        if not self.changes:
            return False
        for key, old in reversed(self.changes.pop()):
            self._put(key, old)
        return True

    def commit(self):
        if not self.changes:
            return False
        done = self.changes.pop()
        if self.changes:
            self.changes[-1].extend(done)
        return True
