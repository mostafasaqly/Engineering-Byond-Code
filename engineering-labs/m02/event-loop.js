// One thread runs your JavaScript. The event loop gives it work.
import { readFile } from 'node:fs/promises';
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

console.log('1. The order of work');
setTimeout(() => console.log('  3. timer'), 0);
Promise.resolve().then(() => console.log('  2. promise'));
console.log('  1. normal code');
await wait(10);


console.log('\n2. CPU work blocks everything');
let start = performance.now();

setTimeout(() => {
  const late = performance.now() - start - 10;
  console.log(`  a 10 ms timer was ${late.toFixed(0)} ms late`);
}, 10);



let x = 0;
for (let i = 0; i < 1.5e9; i++) x += i; // busy CPU, no pause

console.log(`  loop done after ${(performance.now() - start)
  .toFixed(0)} ms`);

await wait(20);



console.log('\n3. Waiting for I/O does not block');

const file = join(tmpdir(), 'big-file.txt');

writeFileSync(file, 'x'.repeat(200 * 1024 * 1024)); // 200 MB


let ticks = 0;
let ticker = setInterval(() => ticks++, 1);

start = performance.now();

await readFile(file);

clearInterval(ticker);

console.log(`  async read: ${(performance.now() - start)
  .toFixed(0)} ms, timer ticks during the read: ${ticks}`);



ticks = 0;
ticker = setInterval(() => ticks++, 1);

start = performance.now();

readFileSync(file);

console.log(`  sync read:  ${(performance.now() - start)
  .toFixed(0)} ms, timer ticks during the read: ${ticks}`);

clearInterval(ticker);

rmSync(file);