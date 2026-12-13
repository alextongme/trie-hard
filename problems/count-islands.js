window.DRILLS = window.DRILLS || [];
window.DRILLS.push({
  id: 'count-islands',
  title: 'Count the Islands',
  difficulty: 'Medium',
  tags: ['graph', 'grid', 'breadth-first search'],
  entry: 'count_islands',
  compare: 'json',
  timeLimitMs: 5000,
  description: `A map is a grid of \`0\`s (water) and \`1\`s (land). An island is a group of land cells joined up, down, left or right. Cells that only touch at a corner are not joined.

Return how many islands the map has.

## Examples

~~~
count_islands([[1, 1, 0],
               [0, 1, 0],
               [0, 0, 1]])        ->  2
count_islands([[1, 0, 1, 0, 1]])  ->  3
count_islands([[0, 0], [0, 0]])   ->  0
~~~

## Clarifications

- The grid can be empty (\`[]\`). Otherwise every row has the same length.
- The grid can be up to 300 × 300.
- You may change the grid.

## Tests

**Run samples** (⌘↩) runs the three examples. **Run all tests** (⇧⌘↩) adds edge cases (empty grid, one cell, all land, a checkerboard, a ring of land around a lake), 30 random maps checked against a second, independent count, a random 300 × 300 map, and one island shaped like a snake, 150 × 150, that winds back and forth for about 11,000 cells.

## Interview follow-ups

- What does your solution cost?
  > Every cell is visited a constant number of times, so time is O(rows × cols). The search's stack or queue can hold O(rows × cols) cells in the worst case.
- A recursive depth-first search fails the snake test. Why?
  > Python stops recursion at about 1,000 nested calls by default (\`sys.getrecursionlimit()\`), and walking the snake goes about 11,000 calls deep, so it raises \`RecursionError\`. Raising the limit only moves the problem: in the browser the call stack runs out instead. Use an explicit stack (a list you push to and pop from) or a breadth-first search with \`collections.deque\`.
- Land appears one cell at a time, and after each cell you need the island count. What changes?
  > Use union-find (disjoint sets). Each new land cell starts as its own island, adding 1 to the count; then merge it with each land neighbour, taking 1 off for every merge that joins two different sets. With path compression and union by size, each step is close to O(1).
`,
  starter: `def count_islands(grid: list[list[int]]) -> int:
    # TODO
    return 0
`,
});
