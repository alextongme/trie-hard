window.DRILLS = window.DRILLS || [];
window.DRILLS.push({
  id: 'merge-intervals',
  title: 'Merge Booked Time Ranges',
  difficulty: 'Medium',
  tags: ['array', 'sorting', 'intervals'],
  entry: 'merge',
  compare: 'json',
  timeLimitMs: 5000,
  description: `A meeting room's calendar is a list of bookings. Each booking is \`[start, end]\` in minutes, with \`start <= end\`. Bookings can overlap, and they come in no particular order.

Return the room's busy time as the fewest ranges that cover exactly the same minutes, sorted by start. Bookings that touch, like \`[1, 3]\` and \`[3, 5]\`, become one range, \`[1, 5]\`.

## Examples

~~~
merge([[1, 3], [2, 6], [8, 10], [15, 18]])  ->  [[1, 6], [8, 10], [15, 18]]
merge([[4, 5], [1, 4]])                      ->  [[1, 5]]
merge([[1, 10], [2, 3], [4, 5]])             ->  [[1, 10]]
~~~

## Clarifications

- The list can be empty: return \`[]\`.
- Times are integers and can be zero or negative.
- A zero-length booking like \`[7, 7]\` is still a booking.
- \`[1, 2]\` and \`[3, 4]\` don't touch, so they stay apart.
- You may sort or change the input list.

## Tests

**Run samples** (⌘↩) runs the three examples. **Run all tests** (⇧⌘↩) adds edge cases (empty, one booking, zero-length, nested, duplicates, chains of touching bookings, negative times), 30 random calendars checked against a brute-force answer, and one calendar of 20,000 bookings against the 5-second limit.

## Interview follow-ups

- What does your solution cost?
  > Sorting is O(n log n) and the pass after it is O(n), so O(n log n) overall. The output takes O(n) space, plus whatever the sort uses.
- Bookings arrive one at a time, and after each one you need the current busy ranges. What changes?
  > Keep the merged ranges in a structure sorted by start, such as a balanced search tree (in Python, \`SortedList\` from the sortedcontainers package). A new booking finds its neighbours by binary search, absorbs every range it overlaps, and goes in. Each range is absorbed at most once, so the total work stays O(n log n) across all n bookings.
- How would you list the free gaps between 9:00 and 17:00?
  > Merge first, then clip each range to the working day. Walk the merged list: the space between one range's end and the next range's start is free, and so is the space before the first range and after the last.
`,
  starter: `def merge(intervals: list[list[int]]) -> list[list[int]]:
    # TODO
    return []
`,
});
