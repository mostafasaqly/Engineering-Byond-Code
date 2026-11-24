import { NOW, tasks, users } from './data.js';
import { buildReminders } from './reminders.js';
import { deliverAll } from './deliver.js';
import { sendEmail } from './send.js';

// Give Lina a due task, so that all three users get an email.
const all = [...tasks, {
  id: 7, userId: 3, title: 'Renew the domain', done: false,
  dueAt: '2026-03-02T18:00:00Z',
}];
const reminders = buildReminders(all, users, NOW);
const day = NOW.toISOString().slice(0, 10);

console.log('Run 1:', await deliverAll(reminders, sendEmail, day));

// The job crashed and we start it again. Is it safe?
console.log('Run 2:', await deliverAll(reminders, sendEmail, day));
