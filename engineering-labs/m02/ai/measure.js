import { pathToFileURL } from 'node:url';

const file = process.argv[2] ?? 'm02/ai/generated.js';
const { topUsers, importTasks, countTasks } =
  await import(pathToFileURL(file));
console.log(file);

console.log('\n1. topUsers: time when the data doubles');
let before = 0;

for (const size of [1000, 2000, 4000]) {
  const users = Array.from({ length: size }, (_, i) => ({
    id: i, name: `User ${i}` }));
  const tasks = Array.from({ length: size * 10 }, (_, i) => ({
    userId: i % size, done: i % 3 === 0 }));
  const start = performance.now();
  topUsers(users, tasks);
  const ms = performance.now() - start;
  const growth = before ? `  x${(ms / before).toFixed(1)}` : '';
  console.log(`  ${String(size).padStart(5)} users:`,
    `${ms.toFixed(1).padStart(8)} ms${growth}`);
  before = ms;
}


console.log('\n2. importTasks: 100 tasks');
const titles = Array.from({ length: 100 }, (_, i) => `Task ${i}`);
const save = () => new Promise((done) => setTimeout(done, 1));
const stats = await importTasks(titles, save);
console.log(`  saved 100, the counter says ${stats.saved}`);


console.log('\n3. countTasks: a chain of 50,000 subtasks');
let chain = { subtasks: [] };
for (let i = 1; i < 50_000; i++) chain = { subtasks: [chain] };

try {
  console.log('  count:', countTasks(chain));
} catch (error) {
  console.log(`  ${error.name}: ${error.message}`);
}
