import http from 'node:http';
import { once } from 'node:events';
import { createHash } from 'node:crypto';

const tasks = [{ id: 1, title: 'Write the report' }];
const server = http.createServer(async (request, response) => {
  const send = (status, body, headers = {}) => {
    response.writeHead(status, {
      'Content-Type': 'application/json', ...headers });
    response.end(body === undefined ? '' : JSON.stringify(body));
  };

  if (request.url !== '/tasks') return send(404, { error: 'Not found' });
  if (request.method === 'GET') {
    const etag = `"${createHash('sha1')
      .update(JSON.stringify(tasks)).digest('hex').slice(0, 8)}"`;

    if (request.headers['if-none-match'] === etag) {
      return send(304, undefined, { ETag: etag });
    }

    return send(200, tasks, { ETag: etag, 'Cache-Control': 'no-cache' });
  }
  if (request.method === 'POST') {
    let body = '';
    for await (const chunk of request) body += chunk;
    const task = { id: tasks.length + 1, ...JSON.parse(body) };
    tasks.push(task);
    return send(201, task, { Location: `/tasks/${task.id}` });
  }
  send(405, { error: 'Method not allowed' }, { Allow: 'GET, POST' });
});

server.listen(0);
await once(server, 'listening');
const base = `http://localhost:${server.address().port}`;
async function show(label, path, options) {
  const response = await fetch(base + path, options);
  const body = await response.text();
  console.log(`${label}\n  ${response.status} ${response.statusText}`,
    body ? `  ${body}` : '  (no body)');
  return response;
}


const first = await show('GET /tasks', '/tasks');
const etag = first.headers.get('etag');
console.log('  ETag:', etag);

await show('GET /tasks again, with If-None-Match', '/tasks', {
  headers: { 'If-None-Match': etag } });


const created = await show('POST /tasks', '/tasks', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ title: 'Review the design' }),
});
console.log('  Location:', created.headers.get('location'));

await show('GET /tasks with the old ETag', '/tasks', {
  headers: { 'If-None-Match': etag } });



const wrong = await show('DELETE /tasks', '/tasks', { method: 'DELETE' });
console.log('  Allow:', wrong.headers.get('allow'));

await show('GET /users', '/users');
server.close();
