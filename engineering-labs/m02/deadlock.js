import { Mutex } from './mutex.js';

const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const accounts = {
  A: { balance: 100, mutex: new Mutex() },
  B: { balance: 100, mutex: new Mutex() },
};
async function transfer(first, second, from, to, amount) {
  const releaseFirst = await accounts[first].mutex.lock();
  await wait(10);
  const releaseSecond = await accounts[second].mutex.lock();
  accounts[from].balance -= amount;
  accounts[to].balance += amount;
  releaseSecond();
  releaseFirst();
  return `${from} -> ${to} done`;
}

const timeout = (ms) => wait(ms).then(() => 'STUCK (no answer)');

console.log('1. Each transfer locks "from" first, then "to"');
console.log(await Promise.race([
  Promise.all([
    transfer('A', 'B', 'A', 'B', 10),
    transfer('B', 'A', 'B', 'A', 20),
  ]),
  timeout(500),
]));


accounts.A.mutex = new Mutex();
accounts.B.mutex = new Mutex();

function safeTransfer(from, to, amount) {
  const [first, second] = [from, to].sort();
  return transfer(first, second, from, to, amount);
}
console.log(await Promise.race([
  Promise.all([safeTransfer('A', 'B', 10), safeTransfer('B', 'A', 20)]),
  timeout(500),
]));
console.log('  balances:', accounts.A.balance, accounts.B.balance);
process.exit(0);
