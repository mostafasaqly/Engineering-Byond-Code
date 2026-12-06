// Big O is about growth: what happens when the input doubles?

// O(n * n): compare every pair.
function hasDuplicateSlow(list) {
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      if (list[i] === list[j]) return true;
    }
  }
  return false;
}

// O(n): one pass with a Set.
function hasDuplicateFast(list) {
  const seen = new Set();

  for (const item of list) {
    if (seen.has(item)) return true;
    seen.add(item);
  }

  return false;
}


function time(run) {
  const start = performance.now();
  run();
  return performance.now() - start;
}


console.log('     n   pairs O(n*n)     Set O(n)   growth');

let before = 0;

for (const n of [10_000, 20_000, 40_000, 80_000]) {
  const list = Array.from(
    { length: n },
    (_, i) => i
  ); // no duplicate

  const slow = time(() => hasDuplicateSlow(list));

  const fast = time(() => hasDuplicateFast(list));

  const growth = before
    ? `x${(slow / before).toFixed(1)}`
    : '';

  console.log(
    String(n).padStart(6),
    `${slow.toFixed(1).padStart(9)} ms`,
    `${fast.toFixed(2).padStart(9)} ms  `,
    growth
  );

  before = slow;
}




// O(log n): binary search halves the list at every step.
// The list is 0, 1, 2 ... n-1, so the value at i is i.
function searchSteps(n, target) {
  let low = 0;
  let high = n - 1;
  let steps = 0;

  while (low <= high) {
    steps++;

    const middle = Math.floor((low + high) / 2);

    if (middle === target) return steps;

    if (middle < target) low = middle + 1;
    else high = middle - 1;
  }

  return steps;
}

console.log(
  '\nBinary search, steps for a value that is not there:'
);

for (const n of [1_000, 1_000_000, 1_000_000_000]) {
  const steps = searchSteps(n, n);

  console.log(
    `${n.toLocaleString('en').padStart(14)} items: ${steps}`
  );
}