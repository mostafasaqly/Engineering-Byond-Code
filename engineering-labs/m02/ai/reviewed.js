export function topUsers(users, tasks, limit = 5) {
  const doneByUser = new Map();

  for (const task of tasks) {
    if (!task.done) continue;
    doneByUser.set(task.userId, (doneByUser.get(task.userId) ?? 0) + 1);
  }
  return users
    .map((user) => ({
      name: user.name, done: doneByUser.get(user.id) ?? 0 }))
    .sort((a, b) => b.done - a.done)
    .slice(0, limit);
}

export async function importTasks(titles, save) {
  const stats = { saved: 0 };
  await Promise.all(titles.map(async (title) => {
    await save({ title });
    stats.saved++;
  }));
  return stats;
}

export function countTasks(task) {
  let count = 0;
  const todo = [task];

  while (todo.length) {
    const current = todo.pop();
    count++;
    todo.push(...current.subtasks);
  }

  return count;
}
