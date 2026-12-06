// This file runs in a new thread, inside the same process.
import { parentPort, workerData, threadId } from 'node:worker_threads';

// A normal object arrives as a copy: the parent sees nothing.
workerData.copy.value++;

// Shared memory: the parent sees the change.
const shared = new Int32Array(workerData.shared);

shared[0]++;

parentPort.postMessage({ pid: process.pid, threadId });