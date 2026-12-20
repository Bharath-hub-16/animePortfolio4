import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { networkInterfaces } from 'node:os';
import { extname } from 'node:path';

// Localhost stays private. Only the explicit mobile command listens on the LAN.
const mobile = process.argv.includes('--mobile');
let host = '127.0.0.1';
if (mobile) {
  const adapters = Object.entries(networkInterfaces());
  const isWifi = name => /wi-?fi|wlan|wireless/i.test(name);
  adapters.sort(([a], [b]) => Number(isWifi(b)) - Number(isWifi(a)));
  const privateIP = /^(?:192\.168\.|10\.|172\.(?:1[6-9]|2\d|3[01])\.)/;
  const lan = adapters.flatMap(([, addresses]) => addresses)
    .find(net => net.family === 'IPv4' && !net.internal && privateIP.test(net.address));
  if (!lan) {
    console.error('Connect to the same private Wi-Fi as your phone and run npm run mobile again.');
    process.exit(1);
  }
  host = lan.address;
}

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8'
};

const server = createServer(async (request, response) => {
  const path = request.url.split('?')[0];
  const file = path === '/' ? '/index.html' : path;

  // Only serve the portfolio and its assets, never the surrounding workspace.
  if (/^\/(index\.html|style\.css|main\.js|assets\/(?:[\w-]+\/)*[\w.-]+)$/.test(file)) {
    try {
      const data = await readFile(new URL('.' + file, import.meta.url));
      response.writeHead(200, {
        'Content-Type': types[extname(file)] || 'application/octet-stream',
        'Cache-Control': 'no-store'
      });
      response.end(data);
      return;
    } catch (error) {
      if (error.code !== 'ENOENT') console.error(error.message);
    }
  }
  response.writeHead(404).end('Not found');
});

let port = 4174;
server.on('error', error => {
  if (error.code !== 'EADDRINUSE' || port >= 4194) throw error;
  server.listen(++port, host);
});
server.on('listening', () => {
  if (mobile) {
    console.log(`Open on a phone using the same Wi-Fi: http://${host}:${port}/`);
    console.log('Devices on this network can access the portfolio and résumé while this command runs.');
  } else {
    console.log(`Portfolio running at http://localhost:${port}/`);
  }
  console.log('Press Ctrl+C to stop.');
});
server.listen(port, host);
