// Run with: node --expose-gc m02/memory.js
// --expose-gc lets us ask the garbage collector to run now.

const MB = 1024 * 1024;

const heap = () => {
  gc();
  return process.memoryUsage().heapUsed;
};

const show = (label, bytes) =>
  console.log(
    `${label.padEnd(38)} ${(bytes / MB).toFixed(1)} MB`
  );


console.log('1. The same one million numbers, two ways');

let base = heap();

let objects = Array.from(
  { length: 1e6 },
  (_, i) => ({ value: i })
);

show('Array of objects { value }', heap() - base);

base = process.memoryUsage().arrayBuffers;

let typed = new Float64Array(1e6);

show(
  'Float64Array',
  process.memoryUsage().arrayBuffers - base
);


console.log('\n2. Garbage collection: memory comes back');

base = heap();

objects = null; // nothing points to the objects now

show('After objects = null', heap() - base);


console.log('\n3. A leak: a cache that only grows');

const cache = new Map();

// One cached page: about 8 KB of data.
const page = (id) => ({
  id,
  rows: new Array(1000).fill(id)
});

base = heap();

for (let id = 0; id < 5000; id++) {
  cache.set(id, page(id));
}

show(
  'Cache without a limit, 5,000 pages',
  heap() - base
);


console.log('\n4. The fix: a limit (drop the oldest entry)');

const LIMIT = 100;
const small = new Map();

base = heap();

for (let id = 0; id < 5000; id++) {
  small.set(id, page(id));

  if (small.size > LIMIT) {
    small.delete(small.keys().next().value);
  }
}

show(
  `Cache with a limit of ${LIMIT}`,
  heap() - base
);

console.log(
  'Entries:',
  cache.size,
  'and',
  small.size,
  typed.length
);