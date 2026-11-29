import { measure } from './timer.js';

const N = 100_000;

const users = Array.from({ length: N }, (_, i) => ({
  id: i,
  email: `user${i}@example.com`,
}));

const wanted = Array.from(
  { length: 2_000 },
  (_, i) => (i * 7919) % N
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

console.log('\n2. Check 2,000 emails: are they known?');

const emails = users.map((user) => user.email);

const tries = wanted.map(
  (id) => `user${id}@example.com`
);

measure('Array.includes', () =>
  tries.filter((email) =>
    emails.includes(email)
  ).length
);

const emailSet = new Set(emails);

measure('Set.has', () =>
  tries.filter((email) =>
    emailSet.has(email)
  ).length
);

console.log(
  '\n3. Take 50,000 jobs from the front of a queue'
);

const jobs = () =>
  Array.from({ length: 100_000 }, (_, i) => i);

const queue1 = jobs();

measure('Array.shift', () => {
  for (let i = 0; i < 50_000; i++) {
    queue1.shift();
  }
});

const queue2 = jobs();

let head = 0;

measure('index (head++)', () => {
  for (let i = 0; i < 50_000; i++) {
    queue2[head++];
  }
});