// The same job with different data structures.
import { measure } from './timer.js';

const N = 100_000;

const users = Array.from({ length: N }, (_, i) => ({
  id: i,
  email: `user${i}@example.com`,
}));

const wanted = Array.from(
  { length: 2000 },
  (_, i) => (i * 37) % N
);

console.log('1. Find 2,000 users by id');

measure('Array.find', () =>
  wanted.map((id) =>
    users.find((user) => user.id === id)
  )
);

const byId = new Map(
  users.map((user) => [user.id, user])
);

measure('Map.get', () =>
  wanted.map((id) => byId.get(id))
);

console.log('\n2. Is this email already used? (2,000 checks)');

const emails = users.map((user) => user.email);

const emailSet = new Set(emails);

const tries = wanted.map(
  (id) => `user${id}@example.com`
);

measure('Array.includes', () =>
  tries.filter((email) =>
    emails.includes(email)
  ).length
);

measure('Set.has', () =>
  tries.filter((email) =>
    emailSet.has(email)
  ).length
);



console.log('\n3. A queue: take 50,000 jobs from the front');

const jobs = Array.from(
  { length: N },
  (_, i) => i
);

measure('Array.shift', () => {
  const queue = [...jobs];

  for (let i = 0; i < 50_000; i++) {
    queue.shift();
  }
});

measure('Index pointer', () => {
  const queue = [...jobs];
  let head = 0;

  for (let i = 0; i < 50_000; i++) {
    head++;
  }

  return queue[head];
});