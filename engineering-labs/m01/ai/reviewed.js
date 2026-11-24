// The AI draft after our review. Each fix has a finding number
// from REVIEW.md.
const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const MAX_LINES = 20;

export function buildReminders(tasks, users, now) {
  const nowMs = now.getTime();

  // Finding 3: one pass over the tasks, grouped by user.
  // Finding 5: remember the ids that we have seen.
  const seen = new Set();
  const byUser = new Map();
  for (const task of tasks) {
    if (task.done || seen.has(task.id)) continue;
    const diff = new Date(task.dueAt).getTime() - nowMs;
    // Finding 1: after now, and up to 24 hours (included).
    if (!(diff > 0 && diff <= DAY_MS)) continue;
    seen.add(task.id);
    if (!byUser.has(task.userId)) byUser.set(task.userId, []);
    byUser.get(task.userId).push({ title: task.title, diff });
  }

  const reminders = [];
  for (const user of users) {
    const list = byUser.get(user.id);
    if (!list) continue;
    // Finding 2: sort our own small list, not the input.
    list.sort((a, b) => a.diff - b.diff);

    let text = `Hi ${user.name}, due soon:`;
    // Finding 4: at most 20 lines.
    for (const { title, diff } of list.slice(0, MAX_LINES)) {
      const hours = Math.round(diff / HOUR_MS);
      // Finding 6: never say "in 0 h".
      const left = hours < 1 ? 'in less than 1 h' : `in ${hours} h`;
      text += `\n- ${title} (${left})`;
    }
    if (list.length > MAX_LINES) {
      text += `\n... and ${list.length - MAX_LINES} more`;
    }
    reminders.push({ userId: user.id, to: user.email, text });
  }
  return reminders;
}
