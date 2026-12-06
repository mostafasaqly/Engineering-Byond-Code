// This file runs in a new process, with its own memory.
process.on('message', (counter) => {
  counter.value++; // changes only the copy in this process
  process.send({ pid: process.pid, value: counter.value });
});


