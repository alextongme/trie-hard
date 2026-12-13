# Right answer: an explicit stack for install, and for each package a count of
# the installed packages that depend on it, so remove checks it in O(1).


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
        stack = [(pkg, False)]
        while stack:
            p, ready = stack.pop()
            if p in self.inst:
                continue
            if ready:
                self.inst[p] = True
                new.append(p)
                for d in self.deps.get(p, ()):
                    self.users[d] = self.users.get(d, 0) + 1
            else:
                stack.append((p, True))
                stack.extend((d, False) for d in reversed(self.deps.get(p, ())))
        self.explicit.add(pkg)
        return new

    def installed(self):
        return list(self.inst)

    def _drop(self, p, gone):
        del self.inst[p]
        self.explicit.discard(p)
        gone.append(p)
        for d in self.deps.get(p, ()):
            self.users[d] -= 1

    def remove(self, pkg):
        if pkg not in self.inst:
            return []
        if self.users.get(pkg, 0):
            return None
        gone = []
        self._drop(pkg, gone)
        stack = list(reversed(self.deps.get(pkg, ())))
        while stack:
            d = stack.pop()
            if d in self.inst and d not in self.explicit and not self.users.get(d, 0):
                self._drop(d, gone)
                stack.extend(reversed(self.deps.get(d, ())))
        return gone
