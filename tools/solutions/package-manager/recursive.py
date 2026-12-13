# Wrong answer for Part 1's chain test: the same as counts.py, but install is
# recursive, so a 50,000-package chain raises RecursionError.


class PackageManager:
    def __init__(self):
        self.deps = {}
        self.inst = {}
        self.explicit = set()
        self.users = {}

    def depend(self, pkg, deps):
        stack, seen = list(deps), set()
        while stack:
            p = stack.pop()
            if p == pkg:
                return False
            if p not in seen:
                seen.add(p)
                stack.extend(self.deps.get(p, ()))
        self.deps[pkg] = list(deps)
        return True

    def install(self, pkg):
        if pkg in self.inst:
            self.explicit.add(pkg)
            return []
        new = []

        def visit(p):
            if p in self.inst:
                return
            for d in self.deps.get(p, ()):
                visit(d)
            self.inst[p] = True
            new.append(p)
            for d in self.deps.get(p, ()):
                self.users[d] = self.users.get(d, 0) + 1

        visit(pkg)
        self.explicit.add(pkg)
        return new

    def installed(self):
        return list(self.inst)

    def remove(self, pkg):
        if pkg not in self.inst:
            return []
        if self.users.get(pkg, 0):
            return None
        gone = []

        def drop(p):
            del self.inst[p]
            self.explicit.discard(p)
            gone.append(p)
            for d in self.deps.get(p, ()):
                self.users[d] -= 1

        drop(pkg)
        stack = list(reversed(self.deps.get(pkg, ())))
        while stack:
            d = stack.pop()
            if d in self.inst and d not in self.explicit and not self.users.get(d, 0):
                drop(d)
                stack.extend(reversed(self.deps.get(d, ())))
        return gone
