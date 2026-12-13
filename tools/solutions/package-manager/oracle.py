# Oracle: easy to check by eye. To decide whether anything needs a package it
# looks at every installed package, which also makes it the named wrong answer
# for Part 2's speed test. It uses explicit stacks, not recursion, so it can
# handle Part 1's 50,000-package chain.


class PackageManager:
    def __init__(self):
        self.deps = {}
        self.inst = {}  # installed packages, in install order (dicts keep order)
        self.explicit = set()

    def _reaches(self, start, target):
        stack, seen = [start], set()
        while stack:
            p = stack.pop()
            if p == target:
                return True
            if p not in seen:
                seen.add(p)
                stack.extend(self.deps.get(p, []))
        return False

    def depend(self, pkg, deps):
        if any(self._reaches(d, pkg) for d in deps):
            return False
        self.deps[pkg] = list(deps)
        return True

    def install(self, pkg):
        if pkg in self.inst:
            self.explicit.add(pkg)
            return []
        new = []
        # (package, False) means "visit"; (package, True) means "its dependencies are done".
        stack = [(pkg, False)]
        while stack:
            p, ready = stack.pop()
            if p in self.inst:
                continue
            if ready:
                self.inst[p] = True
                new.append(p)
            else:
                stack.append((p, True))
                for d in reversed(self.deps.get(p, [])):
                    stack.append((d, False))
        self.explicit.add(pkg)
        return new

    def installed(self):
        return list(self.inst)

    def _needed(self, pkg):
        return any(pkg in self.deps.get(q, []) for q in self.inst)

    def remove(self, pkg):
        if pkg not in self.inst:
            return []
        if self._needed(pkg):
            return None
        gone = [pkg]
        del self.inst[pkg]
        self.explicit.discard(pkg)
        stack = list(reversed(self.deps.get(pkg, [])))
        while stack:
            d = stack.pop()
            if d in self.inst and d not in self.explicit and not self._needed(d):
                del self.inst[d]
                gone.append(d)
                stack.extend(reversed(self.deps.get(d, [])))
        return gone
