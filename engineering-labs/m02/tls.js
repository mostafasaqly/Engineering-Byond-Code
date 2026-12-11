// MSYS_NO_PATHCONV=1 openssl req -x509 -newkey rsa:2048 -nodes -days 30 \
//   -keyout m02/certs/key.pem \
//   -out m02/certs/cert.pem \
//   -subj "/CN=localhost" \
//   -addext "subjectAltName=DNS:localhost"

import https from 'node:https';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';

const key = readFileSync('m02/certs/key.pem');
const cert = readFileSync('m02/certs/cert.pem');

const server = https.createServer({ key, cert }, (request, response) => {
  response.end('secret tasks');
});

server.listen(0);
await once(server, 'listening');
const port = server.address().port;

function get(options) {
  return new Promise((resolve) => {
    https.get({ host: 'localhost', port, ...options }, (response) => {
      const socket = response.socket;
      const info = {
        protocol: socket.getProtocol(),
        cipher: socket.getCipher().name,
        subject: socket.getPeerCertificate().subject.CN,
        validTo: socket.getPeerCertificate().valid_to,
      };
      response.resume();
      response.on('end', () => resolve(info));
    }).on('error', (error) => resolve({ error: error.code }));
  });
}


console.log('1. The client does not know who signed the certificate');
console.log(' ', await get({ agent: false }));
console.log('\n2. The client trusts our certificate (ca)');
console.log(' ', await get({ agent: false, ca: cert }));

console.log('\n3. The certificate is for "localhost", not for 127.0.0.1');
console.log(' ', await get({ agent: false, ca: cert, host: '127.0.0.1' }));

server.close();
