import { fork } from 'node:child_process';
import { Worker, threadId } from 'node:worker_threads';

console.log(`Main: process ${process.pid}, thread ${threadId}`);


console.log('\n1. A child process: separate memory');

const counter = { value: 1 };

const child = fork(new URL('./child.js', import.meta.url));

child.send(counter);



const fromChild = await new Promise((done) => child.once('message', done));

child.kill();

console.log('  the child is another process:',
  fromChild.pid !== process.pid);

console.log('  value in the child:', fromChild.value);

console.log('  value in the parent:', counter.value);


console.log('\n2. A worker thread: same process');

const sharedBuffer = new SharedArrayBuffer(4);

const shared = new Int32Array(sharedBuffer);

shared[0] = 1;

const copy = { value: 1 };



const worker = new Worker(new URL('./worker.js', import.meta.url), {
  workerData: { copy, shared: sharedBuffer },
});



const fromWorker = await new Promise((done) => worker.once('message', done));

console.log('  the worker is in the same process:',
  fromWorker.pid === process.pid);

console.log('  the worker has another thread id:', fromWorker.threadId);

console.log('  normal object in the parent:', copy.value);

console.log('  shared memory in the parent:', shared[0]);