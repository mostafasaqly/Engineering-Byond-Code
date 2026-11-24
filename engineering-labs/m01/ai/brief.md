# Brief for the AI assistant

## Context
TaskFlow is a task manager. Node.js 22, ES modules, no libraries.

## Task
Write `buildReminders(tasks, users, now)` in one file.
It returns an array of `{ userId, to, text }`.

## Rules (from SPEC.md)
- One email for each user who has open tasks due in the
  next 24 hours. Due exactly now: no. Due in exactly 24 h: yes.
- Done and overdue tasks are not included.
- The task that is due first is the first line.
- At most 20 task lines, then "... and N more".
- Skip tasks with a bad date. Skip tasks of unknown users.
- The same task id twice counts once.

## Limits
- 100,000 tasks and 20,000 users in under 200 ms.
- Do not change the input arrays.

## Input example
task: { id: 1, userId: 1, title: 'Send the invoice',
        dueAt: '2026-03-02T15:00:00Z', done: false }
user: { id: 1, name: 'Sara', email: 'sara@example.com' }

## Do not
- Do not send emails. Do not read the clock: use `now`.
