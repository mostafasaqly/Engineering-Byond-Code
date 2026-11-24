// Two designs for "find the tasks that are due soon".
// Design A: scan every task.  Design B: keep the tasks sorted.
const NOW = Date.parse('2026-03-02T09:00:00Z');
const DAY = 24 * 3_600_000;
const N = 500_000;

// Each task is due at a random time in the next 30 days.
let seed = 42;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const tasks = Array.from({ length: N }, (_, id) => ({
  id, due: NOW + Math.floor(random() * 30 * DAY),
}));

// ----- Design A: one simple array -----
const scan = (list) =>
  list.filter((t) => t.due > NOW && t.due <= NOW + DAY);

// ----- Design B: an array sorted by due time -----
const sorted = [...tasks].sort((a, b) => a.due - b.due);
// Binary search: the first position with due > time.
function firstAfter(list, time) {
  let low = 0;
  let high = list.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (list[middle].due > time) high = middle;
    else low = middle + 1;
  }
  return low;
}
const range = (list) =>
  list.slice(firstAfter(list, NOW), firstAfter(list, NOW + DAY));

function time(run, repeat = 1) {
  const start = performance.now();
  let result;
  for (let i = 0; i < repeat; i++) result = run();
  return [(performance.now() - start) / repeat, result];
}

// Reading: find the due tasks.
const [scanMs, a] = time(() => scan(tasks), 5);
const [rangeMs, b] = time(() => range(sorted), 5);

// Writing: add 2,000 new tasks.
const fresh = Array.from({ length: 2000 }, (_, i) => ({
  id: N + i, due: NOW + Math.floor(random() * 30 * DAY),
}));
const [pushMs] = time(() => { for (const t of fresh) tasks.push(t); });
const [insertMs] = time(() => {
  for (const t of fresh) sorted.splice(firstAfter(sorted, t.due), 0, t);
});

console.log(`Tasks: ${N.toLocaleString('en')}`);
console.log('Same answer from both:', a.length === b.length,
  `(${a.length} tasks)`);
console.table({
  'A: scan all': {
    'find due (ms)': +scanMs.toFixed(2),
    'add 2000 (ms)': +pushMs.toFixed(2),
    'extra code': 'none',
  },
  'B: keep sorted': {
    'find due (ms)': +rangeMs.toFixed(2),
    'add 2000 (ms)': +insertMs.toFixed(2),
    'extra code': 'binary search + sorted insert',
  },
});
