// Send every reminder. One failure must not stop the others.
const sentLog = new Set(); // in a real system: a database table

export async function deliverAll(reminders, send, day,
  { attempts = 3 } = {}) {
  const report = { sent: [], skipped: [], failed: [] };

  for (const reminder of reminders) {
    // Do not send the same reminder twice on the same day.
    const key = `${reminder.userId}:${day}`;
    if (sentLog.has(key)) {
      report.skipped.push(reminder.to);
      continue;
    }

    for (let attempt = 1; attempt <= attempts; attempt++) {
      try {
        await send(reminder.to, reminder.text);
        sentLog.add(key);
        report.sent.push(`${reminder.to} (try ${attempt})`);
        break;
      } catch (error) {
        const last = attempt === attempts || error.permanent;
        if (!last) continue; // temporary: try again
        report.failed.push(`${reminder.to}: ${error.message}`);
        break;
      }
    }
  }
  return report;
}
