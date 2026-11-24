// A fake email service that fails the way real services fail.
const calls = new Map();

export async function sendEmail(to, text) {
  const count = (calls.get(to) ?? 0) + 1;
  calls.set(to, count);

  // A temporary failure: the first two calls time out.
  if (to.startsWith('omar') && count <= 2) {
    throw new Error('SMTP timeout');
  }
  // A permanent failure: a retry will never help.
  if (to.startsWith('lina')) {
    const error = new Error('Mailbox not found');
    error.permanent = true;
    throw error;
  }
  return { ok: true };
}
