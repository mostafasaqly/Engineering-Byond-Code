# Review of ai/generated.js

Evidence: `node m01/ai/check.js m01/ai/generated.js` gives 5 of 11.

| # | Finding | Evidence | Severity |
|---|---|---|---|
| 1 | Wrong borders: `diff >= 0` and `diff < DAY_MS` | 2 checks fail | High: wrong emails |
| 2 | `tasks.sort()` changes the caller's array | check fails | High: hidden side effect |
| 3 | For each user it filters all tasks | 10,000 tasks take seconds | High: breaks NFR-1 |
| 4 | No limit of 20 lines | check fails | Medium |
| 5 | The same task id can appear twice | check fails | Medium |
| 6 | "in 0 h" for a task due in 20 minutes | read the code | Low |

## What was good
- Clear names and comments. Correct for the simple cases.
- It did not send emails and it did not read the clock.

## What we learned
- The draft passed every "happy path" check. All the
  problems were at the borders, in the limits and in the speed.
- The brief had the border rule. The draft still got it wrong.
  A brief does not replace a check.

## Decision
Fix the draft (reviewed.js) and keep the check in the project.
