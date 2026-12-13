window.DRILLS = window.DRILLS || [];
window.DRILLS.push({
  id: 'lru-cache',
  title: 'Least Recently Used Cache',
  difficulty: 'Medium',
  tags: ['design', 'hash map', 'linked list'],
  entry: 'run_cache',
  compare: 'json',
  timeLimitMs: 5000,
  description: `Build a cache that holds at most \`capacity\` keys. When it is full and a new key arrives, it throws out the key that was used least recently. Both reading a key and writing it count as using it.

- \`LRUCache(capacity)\` makes an empty cache. \`capacity\` is at least 1.
- \`get(key)\` returns the key's value, or \`-1\` if the key isn't in the cache.
- \`put(key, value)\` stores the value. If the key is new and the cache is full, first remove the least recently used key.

Both methods must take O(1) time on average.

## Examples

~~~
cache = LRUCache(2)
cache.put(1, 10)
cache.put(2, 20)
cache.get(1)        # 10   (1 is now the most recently used)
cache.put(3, 30)    # full, so 2 goes: it was used least recently
cache.get(2)        # -1
cache.put(1, 11)    # 1 is already here: update it, evict nothing
cache.get(1)        # 11
~~~

Each test replays a list of calls: one list names the calls, the other holds their arguments, and the answer is what each call returned (\`null\` for the constructor and for \`put\`).

## Clarifications

- Keys and values are integers, and values are never negative.
- \`put\` on a key that is already in the cache updates its value and makes it the most recently used. It never evicts anything.
- A \`get\` that misses changes nothing.

## Tests

**Run samples** (⌘↩) runs three short call lists. **Run all tests** (⇧⌘↩) adds edge cases (capacity 1, an update when full, misses, a key evicted and then put back), 30 random call lists checked against a brute-force cache, and a stress test of 300,000 calls on a cache of 10,000 keys, which a cache that scans a list on every call can't finish in 5 seconds.

\`run_cache\` at the bottom of the starter is the test harness. It is hidden from the editor, and you don't need to change it.

## Interview follow-ups

- Why is Python's \`OrderedDict\` O(1) here?
  > It is a dict plus a doubly linked list of its keys. The dict finds a key's list node in O(1), and because each node knows both neighbours, unlinking it and adding it back at the end is O(1) too. \`move_to_end(key)\` and \`popitem(last=False)\` are exactly the two operations an LRU cache needs.
- Build it without \`OrderedDict\`.
  > Do the same thing by hand: a dict from key to node, and a doubly linked list with two dummy nodes, \`head\` and \`tail\`, so an empty list is never a special case. On \`get\`, unlink the node and insert it just before \`tail\`. On a \`put\` of a new key when full, unlink the node just after \`head\` and delete its key from the dict, which is why each node stores its key.
  >
  > A plain \`dict\` also works in Python 3.7+, because it keeps insertion order: \`d[k] = d.pop(k)\` moves a key to the end, and \`next(iter(d))\` is the oldest key.
- Several threads share the cache. What goes wrong?
  > Every call changes the order, even \`get\`, so every call is a write. A check followed by an update (is the key here? then move it; is the cache full? then evict) can interleave with another thread's, which can evict the wrong key or delete one twice. The simple fix is one lock around each method. Under heavy load, split the cache into shards by hashing the key, each shard with its own lock.
`,
  starter: `class LRUCache:
    def __init__(self, capacity: int):
        # TODO
        pass

    def get(self, key: int) -> int:
        # TODO
        return -1

    def put(self, key: int, value: int) -> None:
        # TODO
        pass


# ----------------------------------------------------------------------
# Test harness: replays a list of calls. You don't need to change it.
def run_cache(ops, args):
    if ops == "stress":
        return _stress(*args)
    out, cache = [], None
    for op, a in zip(ops, args):
        if op == "LRUCache":
            cache = LRUCache(*a)
            out.append(None)
        else:
            out.append(getattr(cache, op)(*a))
    return out


def _stress(capacity, calls, seed):
    import random
    rng = random.Random(seed)
    cache = LRUCache(capacity)
    fingerprint = 0
    for i in range(calls):
        key = rng.randrange(capacity * 2)
        if rng.random() < 0.5:
            cache.put(key, i)
        else:
            fingerprint = (fingerprint * 31 + cache.get(key) + 2) % 1000000007
    return fingerprint
`,
});
