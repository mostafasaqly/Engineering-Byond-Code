import net from 'node:net';
import http from 'node:http';
import { once } from 'node:events';

console.log('1. TCP is a stream, not a list of messages');
const chunks = [];
const server = net.createServer((socket) => {
  socket.on('data', (chunk) => chunks.push(chunk.toString()));
});
server.listen(0);
await once(server, 'listening');
const { port } = server.address();
console.log('  server listens on 127.0.0.1, port', port);


const client = net.connect(port, '127.0.0.1');
await once(client, 'connect');
client.write('add task;');
client.write('list tasks;');
client.end('bye;');
await once(client, 'close');
server.close();


console.log('  the client wrote 3 times, the server got',
  chunks.length, 'chunk(s):', chunks);

const messages = chunks.join('').split(';').filter(Boolean);
console.log('  split at ";":', messages);


console.log('\n2. HTTP is text on top of TCP');
const web = http.createServer((request, response) => {
  response.setHeader('Content-Type', 'application/json');
  response.end(JSON.stringify({ path: request.url }));
});
web.listen(0);
await once(web, 'listening');


const raw = net.connect(web.address().port, '127.0.0.1');
raw.write('GET /tasks HTTP/1.1\r\n');
raw.write('Host: localhost\r\n');
raw.write('Connection: close\r\n');
raw.write('\r\n');


let answer = '';
raw.on('data', (chunk) => { answer += chunk; });
await once(raw, 'close');
web.close();

for (const line of answer.split('\r\n')) {
  if (!line.startsWith('Date:')) console.log('  |', line);
}
