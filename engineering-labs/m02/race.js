import { Worker } from 'node:worker_threads';
import { Mutex } from './mutex.js';

const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const db = { balance: 100 };
const read = async () => { await wait(5); return db.balance; };
const write = async (value) => { await wait(5); db.balance = value; };
async function withdraw(amount) {
  const balance = await read();
  if (balance < amount) return 'refused';
  await write(balance - amount);
  return 'ok';
}
console.log('1. Two withdrawals of 80 at the same time');
let results = await Promise.all([withdraw(80), withdraw(80)]);
console.log('  results:', results, ' balance:', db.balance);
console.log('  the bank paid 160, but the balance went down by 80');


console.log('\n2. The same code, one at a time (mutex)');
db.balance = 100;
const mutex = new Mutex();
results = await Promise.all([
  mutex.run(() => withdraw(80)),
  mutex.run(() => withdraw(80)),
]);
console.log('  results:', results, ' balance:', db.balance);


const code = `
  const { workerData } = require('node:worker_threads');
  const counter = new Int32Array(workerData.buffer);
  for (let i = 0; i < 5000000; i++) {
    if (workerData.atomic) Atomics.add(counter, 0, 1);
    else counter[0] = counter[0] + 1;
  }`;
async function count(atomic) {
  const buffer = new SharedArrayBuffer(4);
  const done = [1, 2].map(() => new Promise((resolve) => {
    new Worker(code, { eval: true, workerData: { buffer, atomic } })
      .once('exit', resolve);
  }));
  await Promise.all(done);
  return new Int32Array(buffer)[0].toLocaleString('en');
}
console.log('  counter[0] + 1  :', await count(false), '(wanted 10,000,000)');
console.log('  Atomics.add     :', await count(true));
