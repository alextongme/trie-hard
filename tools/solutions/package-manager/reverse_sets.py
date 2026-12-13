# Right answer, built differently from counts.py so the two can check each
# other: install walks a stack of dependency iterators, and each package keeps
# the set of installed packages that depend on it.


class PackageManager:
    def __init__(self):
        self.needs = {}
        self.order = {}
        self.auto = set()
        self.dependents = {}

    def _closes_cycle(self, pkg, deps):
        seen = set()
        todo = list(deps)
        while todo:
            p = todo.pop()
            if p == pkg:
                return True
            if p in seen:
                continue
            seen.add(p)
            todo.extend(self.needs.get(p, ()))
        return False

    def depend(self, pkg, deps):
        if self._closes_cycle(pkg, deps):
            return False
        self.needs[pkg] = tuple(deps)
        return True

    def install(self, pkg):
        if pkg in self.order:
            self.auto.discard(pkg)
            return []
        added = []
        path = [(pkg, iter(self.needs.get(pkg, ())))]
        while path:
            p, it = path[-1]
            nxt = next(it, None)
            if nxt is None:
                path.pop()
                if p not in self.order:
                    self.order[p] = None
                    added.append(p)
                    if p != pkg:
                        self.auto.add(p)
                    for d in self.needs.get(p, ()):
                        self.dependents.setdefault(d, set()).add(p)
            elif nxt not in self.order:
                path.append((nxt, iter(self.needs.get(nxt, ()))))
        return added

    def installed(self):
        return list(self.order)

    def remove(self, pkg):
        if pkg not in self.order:
            return []
        if self.dependents.get(pkg):
            return None
        out = []

        def uninstall(p):
            del self.order[p]
            self.auto.discard(p)
            out.append(p)
            for d in self.needs.get(p, ()):
                self.dependents[d].discard(p)

        uninstall(pkg)
        todo = list(reversed(self.needs.get(pkg, ())))
        while todo:
            d = todo.pop()
            if d in self.order and d in self.auto and not self.dependents.get(d):
                uninstall(d)
                todo.extend(reversed(self.needs.get(d, ())))
        return out
