'use strict';
/* تشغيل محلي بس (Node): ملفات الموقع + WebSocket على /ws. النشر الفعلي على Cloudflare (src/worker.js). */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');
const { createAccounts } = require('./accounts.js');
const { createHub } = require('./hub.js');

const PUB = path.join(__dirname, 'public');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.txt': 'text/plain'
};
const acc = createAccounts(process.env);
const hub = createHub(acc);

const server = http.createServer((req, res) => {
  let u = '/';
  try { u = decodeURIComponent((req.url || '/').split('?')[0]); } catch (e) { /* خليها / */ }
  if (u === '/config.json') { res.writeHead(200, { 'content-type': MIME['.json'] }); res.end(JSON.stringify(acc.config)); return; }
  if (u === '/healthz') { res.end('ok'); return; }
  const f = path.normalize(path.join(PUB, u === '/' ? '/index.html' : u));
  if (!f.startsWith(PUB)) { res.writeHead(403); res.end(); return; }
  fs.readFile(f, (e, d) => {
    if (e) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache' });
    res.end(d);
  });
});

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 4096 });
wss.on('connection', (ws) => {
  hub.connect(ws);
  ws.on('message', (raw) => hub.message(ws, raw.toString()));
  ws.on('close', () => hub.close(ws));
});
setInterval(hub.sweep, 10 * 60 * 1000);
server.listen(process.env.PORT || 3000, () => console.log('Basra Zizo (local) is up'));
