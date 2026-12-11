import dns from 'node:dns/promises';
import { readFileSync } from 'node:fs';

console.log('1. The lookup your programs use (hosts file, then DNS)');
const local = await dns.lookup('localhost', { all: true });
console.log('  localhost ->', local.map((a) => a.address).join(', '));


if (process.platform !== 'win32') {
  const line = readFileSync('/etc/hosts', 'utf8')
    .split('\n').find((l) => /\slocalhost/.test(l));
  console.log('  from /etc/hosts:', line.trim().replace(/\s+/g, ' '));
}


console.log('\n2. A name that does not exist');
try {
  await dns.lookup('no-such-host.invalid');
} catch (error) {
  console.log(' ', error.code, '- the name has no address');
}


console.log('\n3. A real name, asked from a DNS server');
const servers = dns.getServers();
console.log('  DNS servers of this computer:', servers.join(', '));


for (const name of ['example.com', 'nodejs.org']) {
  const start = performance.now();
  try {
    const addresses = await dns.resolve4(name, { ttl: true });
    const ms = (performance.now() - start).toFixed(0);
    const { address, ttl } = addresses[0];
    console.log(`  ${name} -> ${address} (cache for ${ttl} s,`,
      `answer in ${ms} ms)`);
  } catch (error) {
    console.log(`  ${name}: ${error.code} (no DNS access here)`);
  }
}
