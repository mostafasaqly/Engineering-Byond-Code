// A first draft in the style of an AI coding assistant.
// (Written for this course. It looks fine. Is it?)

/**
 * Builds reminder emails for tasks due in the next 24 hours.
 * @param {Array} tasks - The list of tasks
 * @param {Array} users - The list of users
 * @param {Date} now - The current time
 * @returns {Array} The reminders to send
 */
export function buildReminders(tasks, users, now) {
  const reminders = [];
  const DAY_MS = 24 * 60 * 60 * 1000;

  // Sort the tasks so the earliest due task comes first
  tasks.sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt));

  for (const user of users) {
    // Get this user's open tasks that are due soon
    const userTasks = tasks.filter((task) => {
      const diff = new Date(task.dueAt) - now;
      return task.userId === user.id && !task.done &&
        diff >= 0 && diff < DAY_MS;
    });

    if (userTasks.length > 0) {
      let text = `Hi ${user.name}, due soon:`;
      for (const task of userTasks) {
        const hours = Math.round((new Date(task.dueAt) - now) / 3600000);
        text += `\n- ${task.title} (in ${hours} h)`;
      }
      reminders.push({ userId: user.id, to: user.email, text });
    }
  }

  return reminders;
}
