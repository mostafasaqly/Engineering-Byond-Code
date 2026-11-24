// The whole feature in one run: check, build, deliver, report.
import { NOW, tasks, users } from './data.js';
import { checkTasks } from './validate.js';
import { buildReminders } from './reminders.js';
import { deliverAll } from './deliver.js';
import { sendEmail } from './send.js';

const start = performance.now();
const day = NOW.toISOString().slice(0, 10);

const { valid, problems } = checkTasks(tasks);
const reminders = buildReminders(valid, users, NOW);
const report = await deliverAll(reminders, sendEmail, day);

console.log(`Reminder run for ${day}`);
console.log(`Tasks read:      ${tasks.length}`);
console.log(`Bad tasks:       ${problems.length}`);
console.log(`Emails to send:  ${reminders.length}`);
console.log(`Sent:            ${report.sent.length}`);
console.log(`Failed:          ${report.failed.length}`);
console.log(`Time:            ${(performance.now() - start)
  .toFixed(0)} ms`);

for (const reminder of reminders) {
  console.log(`\nTo: ${reminder.to}\n${reminder.text}`);
}
// A job must tell the system that it failed.
if (report.failed.length) process.exitCode = 1;
