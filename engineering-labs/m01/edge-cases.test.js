// Edge cases: the inputs at the borders, and the strange ones.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildReminders } from './reminders.js';

const NOW = new Date('2026-03-02T09:00:00Z');

const users = [
  { id: 1, name: 'Sara', email: 'sara@example.com' }
];

const at = (ms) =>
  new Date(NOW.getTime() + ms).toISOString();

const HOUR = 3_600_000;

const task = (id, ms, extra = {}) => ({
  id,
  userId: 1,
  title: `Task ${id}`,
  dueAt: at(ms),
  done: false,
  ...extra,
});

const build = (tasks) =>
  buildReminders(tasks, users, NOW);


test('empty list: no reminders, no error', () => {
  assert.deepEqual(build([]), []);
});

test('border: due exactly now is not "before due"', () => {
  assert.equal(build([task(1, 0)]).length, 0);
});

test('border: due in exactly 24 hours is included', () => {
  assert.equal(build([task(1, 24 * HOUR)]).length, 1);
});

test('border: one millisecond after 24 hours is not', () => {
  assert.equal(build([task(1, 24 * HOUR + 1)]).length, 0);
});

test('small value: due in 20 minutes does not say "0 h"', () => {
  const text = build([task(1, 20 * 60_000)])[0].text;

  assert.match(text, /in less than 1 h/);
});

test('duplicate: the same task twice gives one line', () => {
  const text = build([
    task(1, HOUR),
    task(1, HOUR)
  ])[0].text;

  assert.equal(text.match(/Task 1/g).length, 1);
});

test('missing user: skipped, the other users still work', () => {
  const orphan = task(2, HOUR, { userId: 99 });

  const reminders = build([
    orphan,
    task(1, HOUR)
  ]);

  assert.deepEqual(
    reminders.map((r) => r.userId),
    [1]
  );
});