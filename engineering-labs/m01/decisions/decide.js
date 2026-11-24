// A decision matrix. It does not decide for you.
// It makes your reasons visible, so that others can disagree.

// What matters, and how much (the weights add up to 10).
const criteria = {
  simple: 4,     // easy to build, read and debug
  fastEnough: 2, // meets NFR-1 at today's size
  growth: 2,     // still works at 10 times the data
  cost: 2,       // no new servers or services to run
};

// Scores from 1 (bad) to 5 (good). Use measurements if you can.
const options = {
  'A: scan every minute': {
    simple: 5, fastEnough: 5, growth: 3, cost: 5 },
  'B: sorted list in memory': {
    simple: 3, fastEnough: 5, growth: 4, cost: 4 },
  'C: message queue + workers': {
    simple: 1, fastEnough: 5, growth: 5, cost: 1 },
};

function rank(weights) {
  const totals = Object.entries(options).map(([name, scores]) => {
    let total = 0;
    for (const [key, weight] of Object.entries(weights)) {
      total += scores[key] * weight;
    }
    return { name, total };
  });
  return totals.sort((a, b) => b.total - a.total);
}

console.log('Score out of 50:');
for (const { name, total } of rank(criteria)) {
  console.log(`${String(total).padStart(3)}  ${name}`);
}

// Sensitivity: does the winner change if growth matters most?
const growthFirst = { ...criteria, simple: 2, growth: 4 };
const [winner] = rank(growthFirst);
console.log('If growth matters most, the winner is:');
console.log(`${String(winner.total).padStart(3)}  ${winner.name}`);
