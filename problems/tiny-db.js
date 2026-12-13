window.DRILLS = window.DRILLS || [];
window.DRILLS.push({
  id: 'tiny-db',
  title: 'Tiny Database',
  difficulty: 'Medium',
  tags: ['design', 'hash map', 'transactions'],
  entry: 'run_db',
  compare: 'json',
  timeLimitMs: 5000,
  description: `You're building the storage engine of a small key-value database: string values stored under string keys. It comes in three parts, and each part adds a requirement to the same \`Database\` class, so the code that passes Part 1 is the code you extend for Part 2.

Each test replays a list of calls: one list names the calls, the other holds their arguments, and the answer is what each call returned (\`null\` for the constructor and for calls that return nothing).

## Interview follow-ups

- How does your rollback work, and what does it cost?
  > Keep an undo log for each open transaction. The first time a transaction changes a key, it records what the key held before: its old value, or a marker for "wasn't there". Rollback writes those old values back and deletes the keys that were new. That costs time in proportion to the keys the transaction touched, not the size of the database, and \`begin\` is O(1) because it only pushes an empty log.
- Why does an inner commit merge its undo log into the outer one instead of throwing it away?
  > Because the outer transaction can still roll back, and it has to undo the inner changes too. For each key in the inner log that the outer log hasn't recorded, copy the inner entry up: it holds the key's value from before either transaction touched it. If the outer log already has the key, keep the outer entry, which is older. At the top level there is nothing left to undo, so the log is dropped.
- Two clients use the database at the same time, each with its own transactions. What breaks, and what would you change?
  > Every client sees every other client's uncommitted changes, and one client's rollback can undo writes the other client was relying on. The usual fix is isolation: each transaction reads from a snapshot taken when it began, and its own writes stay private until commit. Databases do this with multiversion concurrency control (each key keeps several timestamped versions) plus a rule for two transactions that wrote the same key, such as failing the later commit.
- The process crashes. How do committed changes survive?
  > Before a commit returns, append its changes to a log file on disk and flush it (a write-ahead log). On restart, replay the log to rebuild the store. To keep startup fast, write a snapshot of the whole store now and then and start the log over after it.
`,
  parts: [
    {
      title: 'Get and set',
      description: `Build \`Database\` with three methods:

- \`set(key, value)\` stores \`value\` under \`key\`, replacing whatever was there.
- \`get(key)\` returns the value stored under \`key\`, or \`None\` if there isn't one.
- \`delete(key)\` removes \`key\`. Deleting a key that isn't there does nothing.

## Example

~~~
db = Database()
db.set("a", "10")
db.get("a")        # "10"
db.set("a", "20")
db.get("a")        # "20"
db.delete("a")
db.get("a")        # None
db.delete("zzz")   # not there: nothing happens
~~~

## Clarifications

- Keys and values are strings, and keys are case-sensitive.
- The empty string is a real value: after \`set("k", "")\`, \`get("k")\` returns \`""\`, not \`None\`.
- \`set\` and \`delete\` return nothing.

## Tests

**Run samples** (⌘↩) runs two short call lists. **Run all tests** (⇧⌘↩) adds edge cases (deleting twice, the empty string, a deleted key set again) and 20 random call lists checked against a simple reference database.
`,
    },
    {
      title: 'Count',
      description: `Add \`count(value)\`: how many keys hold exactly \`value\` right now.

Callers ask for counts far more often than they change data, so \`count\` must take O(1) time, however many keys the database holds.

## Example

~~~
db = Database()
db.set("a", "red")
db.set("b", "red")
db.set("c", "blue")
db.count("red")    # 2
db.set("b", "blue")
db.count("red")    # 1
db.count("blue")   # 2
db.delete("c")
db.count("blue")   # 1
db.count("green")  # 0
~~~

## Clarifications

- Setting a key to the value it already holds changes no count.
- A value that no key holds counts 0.

## Tests

**Run samples** runs Part 2's examples. **Run all tests** runs Part 1's tests again, then Part 2's edge cases, 20 random call lists, and a speed test that stores 50,000 keys and then makes 100,000 calls, most of them \`count\`. A \`count\` that loops over every value can't finish it in 5 seconds.
`,
    },
    {
      title: 'Transactions',
      description: `Add transactions, which can nest.

- \`begin()\` opens a new transaction inside whatever transaction is already open.
- \`rollback()\` undoes every change made since the innermost open transaction began, closes that transaction, and returns \`True\`. If no transaction is open, it returns \`False\` and changes nothing.
- \`commit()\` closes the innermost open transaction and keeps its changes, then returns \`True\`. If another transaction is still open around it, the changes now belong to that one, so rolling the outer one back undoes them too. Once the outermost transaction commits, the changes are permanent. If no transaction is open, it returns \`False\`.

\`get\` and \`count\` always see the current state, including changes no transaction has committed yet. \`count\` must stay O(1).

## Examples

~~~
db = Database()
db.set("a", "1")
db.begin()
db.set("a", "2")
db.begin()
db.delete("a")
db.get("a")        # None
db.rollback()      # True: the delete is undone
db.get("a")        # "2"
db.commit()        # True: "2" is permanent now
db.rollback()      # False: no transaction is open
db.get("a")        # "2"
~~~

An inner commit doesn't protect a change from an outer rollback:

~~~
db = Database()
db.begin()
db.set("x", "1")
db.begin()
db.set("x", "2")
db.commit()        # True: the change moves to the outer transaction
db.get("x")        # "2"
db.rollback()      # True: undoes both sets
db.get("x")        # None
~~~

## Clarifications

- A rollback puts back deleted keys and removes keys the transaction created, as well as restoring changed values.
- \`count\` must be right after a rollback too.
- \`begin\` returns nothing.

## Tests

**Run samples** runs the two examples. **Run all tests** runs Parts 1 and 2 again, then Part 3's edge cases (deep nesting, a key created and deleted in one transaction, counts across rollbacks), 20 random call lists, and a speed test: 100,000 keys, then 25,000 short transactions that change a few keys each, most of them rolled back. Copying the whole database when a transaction begins can't finish it in 5 seconds.
`,
    },
  ],
  starter: `class Database:
    def __init__(self):
        # TODO
        pass

    def set(self, key: str, value: str) -> None:
        # TODO
        pass

    def get(self, key: str) -> str | None:
        # TODO
        return None

    def delete(self, key: str) -> None:
        # TODO
        pass


# ----------------------------------------------------------------------
# Test harness: replays a list of calls. You don't need to change it.
def run_db(ops, args):
    if ops == "speed":
        return _speed(*args)
    out, db = [], None
    for op, a in zip(ops, args):
        if op == "Database":
            db = Database(*a)
            out.append(None)
        else:
            out.append(getattr(db, op)(*a))
    return out


def _speed(kind, keys, rounds, seed):
    import random
    rng = random.Random(seed)
    db = Database()
    for i in range(keys):
        db.set("k%d" % i, "v%d" % rng.randrange(100))
    fingerprint = 0

    def mix(x):
        nonlocal fingerprint
        if x is None:
            x = -1
        elif isinstance(x, str):
            x = sum(ord(c) * (i + 1) for i, c in enumerate(x))
        fingerprint = (fingerprint * 31 + x + 2) % 1000000007

    def key():
        return "k%d" % rng.randrange(keys + 100)

    def value():
        return "v%d" % rng.randrange(105)

    for _ in range(rounds):
        if kind == "count":
            r = rng.random()
            if r < 0.15:
                db.set(key(), value())
            elif r < 0.2:
                db.delete(key())
            else:
                mix(db.count(value()))
        else:
            db.begin()
            for _ in range(3):
                db.set(key(), value())
            db.delete(key())
            if rng.random() < 0.3:
                db.begin()
                db.set(key(), value())
                mix(db.rollback() if rng.random() < 0.5 else db.commit())
            probe = value()
            mix(db.count(probe))
            mix(db.get(key()))
            mix(db.commit() if rng.random() < 0.1 else db.rollback())
            mix(db.count(probe))
    return fingerprint
`,
});
