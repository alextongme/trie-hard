# Oracle: easy to check by eye, slow on purpose. Each begin() saves a full copy
# of the store, and count() looks at every value. It is also the named wrong
# answer for Part 2's speed test: scanning on every count is too slow.


class Database:
    def __init__(self):
        self.data = {}
        self.saved = []  # one full copy of the store per open transaction

    def set(self, key, value):
        self.data[key] = value

    def get(self, key):
        return self.data.get(key)

    def delete(self, key):
        self.data.pop(key, None)

    def count(self, value):
        return sum(1 for v in self.data.values() if v == value)

    def begin(self):
        self.saved.append(dict(self.data))

    def rollback(self):
        if not self.saved:
            return False
        self.data = self.saved.pop()
        return True

    def commit(self):
        if not self.saved:
            return False
        # The current state now counts as the enclosing transaction's state.
        self.saved.pop()
        return True
