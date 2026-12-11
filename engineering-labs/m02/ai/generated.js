export function topUsers(users, tasks, limit = 5) {
  const result = [];
  for (const user of users) {
    const done = tasks.filter((t) => t.userId === user.id && t.done);
    result.push({ name: user.name, done: done.length });
    result.sort((a, b) => b.done - a.done);
  }
  return result.slice(0, limit);
}
export async function importTasks(titles, save) {
  const stats = { saved: 0 };
  await Promise.all(titles.map(async (title) => {
    const count = stats.saved;
    await save({ title });
    stats.saved = count + 1;
  }));
  return stats;
}


export function countTasks(task) {
  let count = 1;
  for (const child of task.subtasks) {
    count += countTasks(child);
  }
  return count;
}
