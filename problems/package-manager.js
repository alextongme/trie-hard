window.DRILLS = window.DRILLS || [];
window.DRILLS.push({
  id: 'package-manager',
  title: 'Package Manager',
  difficulty: 'Hard',
  tags: ['graph', 'depth-first search', 'design'],
  entry: 'run_pm',
  compare: 'json',
  timeLimitMs: 5000,
  description: `You're writing the core of a package manager. It records which packages need which, installs a package along with everything it needs, and, later, cleans up after itself. Three parts, one \`PackageManager\` class: each part adds to the code that passed the one before.

Each test replays a list of calls: one list names the calls, the other holds their arguments, and the answer is what each call returned (\`null\` for the constructor).

## Interview follow-ups

- What does \`install\` cost, and why can't it be recursive here?
  > Each package and each dependency edge is looked at a constant number of times, so installing k new packages with e edges between them is O(k + e). A recursive search goes one call deeper for every link in a chain, and Python stops at about 1,000 nested calls, so a chain of 50,000 packages needs an explicit stack. Push a package, then its dependencies in reverse declared order so the first one comes off the stack first, and install a package the second time it comes off, after its dependencies are done.
- How does \`remove\` know nothing needs a package, without looking at every installed package?
  > Keep, for each package, a count of installed packages that depend on it. Installing a package adds one to each of its dependencies' counts, and removing it takes one off. A package can be removed when its count is 0, which is an O(1) check, so removing a package costs only the size of its own dependency list plus whatever gets cleaned up.
- Your cycle check searches from the new dependencies. When is that slow, and what would you do about it?
  > One declaration can search the whole graph below its dependencies, so declaring many packages on top of a deep graph can cost O(n) each, O(n²) overall. Real package managers usually skip the check at declaration time and detect cycles while resolving an install instead: a package seen again while its own dependencies are still being installed is a cycle, found in the same O(k + e) pass.
- Two packages need different versions of the same library. What changes?
  > The graph's nodes become (package, version) pairs and each dependency becomes a range of acceptable versions. Choosing one version per package so that every range is satisfied is a constraint problem: in general it is NP-complete, which is why tools like pip and Cargo use backtracking solvers. Some ecosystems avoid it by allowing several versions side by side, as npm does with nested \`node_modules\`.
`,
  parts: [
    {
      title: 'Install',
      description: `- \`depend(pkg, deps)\` records that \`pkg\` needs every package in the list \`deps\`, and returns \`True\`. A package that was never declared needs nothing.
- \`install(pkg)\` installs \`pkg\` and everything it needs, directly or through other packages, that isn't installed yet. It returns the packages it newly installed, in the order it installed them. A package always goes in after everything it needs: work depth-first through each package's dependencies, in the order they were declared. If \`pkg\` is already installed, return \`[]\`.
- \`installed()\` returns every installed package, in the order they were installed.

## Example

~~~
pm = PackageManager()
pm.depend("app", ["web", "db"])
pm.depend("web", ["http", "json"])
pm.depend("db", ["json"])
pm.install("db")       # ["json", "db"]
pm.install("app")      # ["http", "web", "app"]: json is there already
pm.install("web")      # []
pm.installed()         # ["json", "db", "http", "web", "app"]
~~~

## Clarifications

- Each package is declared at most once, and never after it is installed.
- \`deps\` may be empty and never repeats a name. Names are non-empty strings.
- No test in this part declares a cycle.

## Tests

**Run samples** (⌘↩) runs two call lists. **Run all tests** (⇧⌘↩) adds edge cases (undeclared packages, a diamond where two packages share a dependency, installing in pieces), 20 random call lists checked against a simple reference, and a chain of 50,000 packages, each needing the next. Installing the first must install all of them, and a recursive search runs out of stack long before the end. For the chain, the harness reports how many packages you installed, the first and last three, and a checksum of the whole list.
`,
    },
    {
      title: 'Remove',
      description: `Add \`remove(pkg)\`.

The package manager now remembers why each package is installed. A package you install by name is *explicit*. A package installed only because something needed it is *automatic*. Installing an automatic package by name makes it explicit (and returns \`[]\`, since it's already installed).

\`remove(pkg)\`:

- If \`pkg\` isn't installed, return \`[]\`.
- If any installed package depends on \`pkg\`, refuse: return \`None\` and change nothing.
- Otherwise uninstall \`pkg\`, then clean up. Go through its dependencies depth-first, in declared order, and uninstall each one that is automatic and that no installed package depends on anymore; when you uninstall one, go through its dependencies the same way before moving on. Return everything you uninstalled, \`pkg\` first, in the order you uninstalled it.

Explicit packages are never cleaned up.

## Example

~~~
pm = PackageManager()
pm.depend("app", ["web", "db"])
pm.depend("web", ["http", "json"])
pm.depend("db", ["json"])
pm.install("app")      # ["http", "json", "web", "db", "app"]
pm.install("db")       # []: db is explicit now
pm.remove("json")      # None: web and db need it
pm.remove("app")       # ["app", "web", "http"]: json stays, db still needs it
pm.remove("db")        # ["db", "json"]
pm.installed()         # []
pm.remove("app")       # []: not installed
~~~

## Clarifications

- A package installed again after it was removed goes to the end of \`installed()\`, and it is explicit or automatic according to how it was installed this time.
- Removing an explicit package by name works like any other removal.

## Tests

**Run samples** runs the example. **Run all tests** runs Part 1's tests again, then Part 2's edge cases, 20 random call lists, and a speed test: 20,000 apps that share a handful of libraries, all installed and then all removed. Checking every installed package to see whether one depends on the package being removed can't finish it in 5 seconds.
`,
    },
    {
      title: 'Cycles',
      description: `A package must never need itself, directly or through other packages. \`depend\` now refuses a declaration that would create such a cycle: it returns \`False\` and changes nothing. Otherwise it returns \`True\` as before.

## Example

~~~
pm = PackageManager()
pm.depend("a", ["b"])      # True
pm.depend("b", ["c"])      # True
pm.depend("c", ["a"])      # False: a -> b -> c -> a
pm.depend("c", ["d"])      # True: the refused declaration didn't count
pm.depend("d", ["d"])      # False: a package can't need itself
pm.install("a")            # ["d", "c", "b", "a"]
~~~

## Clarifications

- A refused declaration changes nothing, so the package can be declared again.
- Two packages needing the same third package (a diamond) is not a cycle.
- A package declared with no dependencies can't start a cycle.

## Tests

**Run samples** runs the example. **Run all tests** runs Parts 1 and 2 again, then Part 3's edge cases (long cycles, diamonds, a refused declaration followed by a good one) and 20 random call lists that mix in declarations that would close a cycle. Part 1's 50,000-package chain runs again too, so a cycle check that walks the whole graph on every \`depend\` is too slow.
`,
    },
  ],
  starter: `class PackageManager:
    def __init__(self):
        # TODO
        pass

    def depend(self, pkg: str, deps: list[str]) -> bool:
        # TODO
        return True

    def install(self, pkg: str) -> list[str]:
        # TODO
        return []

    def installed(self) -> list[str]:
        # TODO
        return []


# ----------------------------------------------------------------------
# Test harness: replays a list of calls. You don't need to change it.
def run_pm(ops, args):
    if ops == "chain":
        return _chain(*args)
    if ops == "speed":
        return _speed(*args)
    out, pm = [], None
    for op, a in zip(ops, args):
        if op == "PackageManager":
            pm = PackageManager(*a)
            out.append(None)
        else:
            out.append(getattr(pm, op)(*a))
    return out


def _checksum(names):
    h = 0
    for name in names:
        for c in str(name):
            h = (h * 131 + ord(c)) % 1000000007
        h = (h * 131 + 7) % 1000000007
    return h


def _chain(n):
    pm = PackageManager()
    for i in range(n - 1):
        pm.depend("p%d" % i, ["p%d" % (i + 1)])
    got = pm.install("p0")
    return {"installed": len(got), "first": got[:3], "last": got[-3:], "checksum": _checksum(got)}


def _speed(apps, libs, seed):
    import random
    rng = random.Random(seed)
    pm = PackageManager()
    pm.depend("core", [])
    for j in range(libs):
        pm.depend("lib%d" % j, ["core"])
    names = ["app%d" % i for i in range(apps)]
    for name in names:
        pm.depend(name, ["lib%d" % j for j in sorted(rng.sample(range(libs), 2))])
    installed = len(pm.install("lib0"))
    for name in names:
        installed += len(pm.install(name))
    rng.shuffle(names)
    removed = []
    for name in names:
        got = pm.remove(name)
        removed.extend(["(refused)"] if got is None else got)
    return {"installed": installed, "removed": len(removed), "checksum": _checksum(removed), "left": pm.installed()}
`,
});
