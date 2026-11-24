// Check any implementation against the spec.
// Usage: node m01/ai/check.js m01/ai/generated.js
import { pathToFileURL } from 'node:url';

const file = process.argv[2] ?? 'm01/ai/generated.js';
const { buildReminders } = await import(pathToFileURL(file));

const NOW = new Date('2026-03-02T09:00:00Z');
const HOUR = 3_600_000;
const users = [{ id: 1, name: 'Sara', email: 'sara@example.com' }];
const at = (ms) => new Date(NOW.getTime() + ms).toISOString();
const task = (id, ms, extra = {}) => ({
  id, userId: 1, title: `Task ${id}`,
  dueAt: at(ms), done: false, ...extra,
});
const build = (tasks) => buildReminders(tasks, users, NOW);

const checks = {
  'due in 6 hours is included': () =>
    build([task(1, 6 * HOUR)]).length === 1,
  'done and overdue are not included': () =>
    build([task(1, HOUR, { done: true }), task(2, -HOUR)])
      .length === 0,
  'due first is the first line': () => {
    const text = build([task(1, 9 * HOUR), task(2, HOUR)])[0].text;
    return text.indexOf('Task 2') < text.indexOf('Task 1');
  },
  'due exactly now is not included': () =>
    build([task(1, 0)]).length === 0,
  'due in exactly 24 hours is included': () =>
    build([task(1, 24 * HOUR)]).length === 1,
  'a bad date is skipped': () =>
    build([task(1, HOUR, { dueAt: 'soon' }), task(2, HOUR)])
      .length === 1,
  'an unknown user is skipped': () =>
    build([task(1, HOUR, { userId: 99 })]).length === 0,
  'the same task twice gives one line': () =>
    build([task(1, HOUR), task(1, HOUR)])[0]
      .text.match(/Task 1/g).length === 1,
  'at most 20 lines, then a count': () => {
    const many = Array.from({ length: 25 }, (_, i) => task(i, HOUR));
    return build(many)[0].text.endsWith('... and 5 more');
  },
  'the input is not changed': () => {
    const input = [task(1, 9 * HOUR), task(2, HOUR)];
    build(input);
    return input[0].id === 1;
  },
  // A tenth of NFR-1, so that a slow draft still finishes.
  '10,000 tasks in under 50 ms': () => {
    const manyUsers = Array.from({ length: 2_000 }, (_, i) => ({
      id: i, name: `User ${i}`, email: `u${i}@example.com`,
    }));
    const manyTasks = Array.from({ length: 10_000 }, (_, i) => ({
      id: i, userId: i % 2_000, title: `Task ${i}`, done: false,
      dueAt: at(((i % 96) + 1) * HOUR),
    }));
    const start = performance.now();
    buildReminders(manyTasks, manyUsers, NOW);
    const ms = performance.now() - start;
    return ms < 50 || `${Math.round(ms)} ms`;
  },
};

let passed = 0;
for (const [name, check] of Object.entries(checks)) {
  let result;
  try { result = check(); } catch (error) { result = error.message; }
  if (result === true) passed++;
  const note = typeof result === 'string' ? ` (${result})` : '';
  console.log(`${result === true ? 'PASS' : 'FAIL'}  ${name}${note}`);
}
console.log(`\n${file}: ${passed} of ${Object.keys(checks).length}`);
