# Decision 001: scan all open tasks every minute

Date: 2026-03-02
Status: accepted

## Context
We must find tasks that are due in the next 24 hours.
Today we have about 400,000 open tasks (see estimate.js).

## Options
- A: scan every open task once a minute.
- B: keep the tasks in a list sorted by due time.
- C: a message queue with worker processes.

## Decision
Option A.

## Why
- We measured it: one scan of 400,000 tasks takes about
  0.1 second. That is less than 1% of one CPU core.
- It has no extra code and no extra servers (constraint C-3).
- Option B is faster to read, but slower to write and it needs
  more code. We do not need that speed today.

## What we give up
- The scan time grows with the number of tasks.

## Look at this decision again when
- one scan takes more than 5 seconds, or
- we have more than 10 million open tasks.
