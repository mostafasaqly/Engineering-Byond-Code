// Concurrency: many tasks make progress in the same period.
// Parallelism: many tasks run at the same instant, on many cores.
import { Worker } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { countPrimes } from './primes.js';

async function timed(label, run) {
  const start = performance.now();
  await run();
  const ms = performance.now() - start;
  console.log(`  ${label.padEnd(28)} ${ms.toFixed(0).padStart(5)} ms`);
}


console.log('1. Four I/O tasks (each waits 200 ms for a "database")');

const query = () => new Promise((done) => setTimeout(done, 200));

await timed('one after the other', async () => {
  for (let i = 0; i < 4; i++) await query();
});

await timed('together (Promise.all)', () =>
  Promise.all([query(), query(), query(), query()]));



console.log('\n2. Four CPU tasks (count primes below 2,000,000)');

const LIMIT = 2_000_000;

const inWorker = () => new Promise((done) => {
  const file = new URL('./cpu-worker.js', import.meta.url);
  new Worker(file, { workerData: LIMIT }).once('message', done);
});


await timed('one after the other', async () => {
  for (let i = 0; i < 4; i++) countPrimes(LIMIT);
});


await timed('Promise.all, one thread', () =>
  Promise.all([1, 2, 3, 4].map(async () => countPrimes(LIMIT))));

await timed('four worker threads', () =>
  Promise.all([inWorker(), inWorker(), inWorker(), inWorker()]));


console.log(`\nCPU cores on this computer: ${availableParallelism()}`);