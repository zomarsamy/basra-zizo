'use strict';
/* سيرفر بصرة زيزو: ملفات الموقع + غرف اللعب عبر WebSocket */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');
const G = require('./public/game.js');
const Acc = require('./accounts.js');

const PUB = path.join(__dirname, 'public');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon'
};

/* الملفات بتتحمّل في الذاكرة مرة واحدة وتتضغط (gzip)، وبعدها الرد فوري مع ETag */
const zlib = require('zlib');
const files = new Map();
(function load(dir, base) {
  for (const n of fs.readdirSync(dir)) {
    const p = path.join(dir, n), url = base + n;
    if (fs.statSync(p).isDirectory()) { load(p, url + '/'); continue; }
    const body = fs.readFileSync(p), ext = path.extname(n), text = /\.(html|js|css|json|webmanifest|svg|txt|xml)$/.test(n);
    files.set(url, {
      body, gz: text ? zlib.gzipSync(body, { level: 9 }) : null, type: MIME[ext] || 'application/octet-stream',
      etag: '"' + crypto.createHash('sha1').update(body).digest('hex').slice(0, 16) + '"',
      cache: /^\/icons\//.test(url) ? 'public, max-age=86400' : 'no-cache'
    });
  }
})(PUB, '/');
const SEC = {
  'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'x-frame-options': 'DENY',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()'
};

const server = http.createServer((req, res) => {
  let u = '/';
  try { u = decodeURIComponent((req.url || '/').split('?')[0]); } catch (e) { /* خليها / */ }
  if (u === '/healthz') { res.writeHead(200, { 'cache-control': 'no-store' }); res.end('ok'); return; }
  if (u === '/config.json') { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-cache' }); res.end(JSON.stringify(Acc.config)); return; }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end(); return; }
  if (u === '/') u = '/index.html';
  let f = files.get(u);
  if (!f && !path.extname(u)) f = files.get('/index.html'); // الصفحات الغريبة ترجع للصفحة الرئيسية
  if (!f) { res.writeHead(404, SEC); res.end('Not found'); return; }
  const h = Object.assign({ 'content-type': f.type, etag: f.etag, 'cache-control': f.cache, vary: 'accept-encoding' }, SEC);
  if (req.headers['if-none-match'] === f.etag) { res.writeHead(304, h); res.end(); return; }
  let body = f.body;
  if (f.gz && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) { body = f.gz; h['content-encoding'] = 'gzip'; }
  h['content-length'] = body.length;
  res.writeHead(200, h);
  res.end(req.method === 'HEAD' ? undefined : body);
});

const wss = new WebSocketServer({ server, maxPayload: 4096 });
const rooms = new Map();
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const REACTIONS = ['👍', '😂', '😮', '👏', '🔥', '😅'];

const randInt = (n) => crypto.randomInt(n);
const send = (ws, o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
function cleanName(s) {
  s = String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 14);
  return s || 'لاعب';
}
const seatName = (ws, n) => (ws.user ? ws.user.username : cleanName(n));
function newCode() {
  for (;;) {
    let c = ''; for (let i = 0; i < 4; i++) c += CODE_CHARS[randInt(CODE_CHARS.length)];
    if (!rooms.has(c)) return c;
  }
}

function viewFor(room, seat) {
  const g = room.g, o = 1 - seat;
  const v = {
    t: 'state', code: room.code, you: seat,
    names: room.seats.map((s) => (s ? s.name : null)),
    online: room.seats.map((s) => !!(s && (s.bot || s.ws))),
    bot: !!room.bot, timer: room.timer, target: room.target, remain: room.deadline ? Math.max(0, room.deadline - Date.now()) : 0,
    status: g ? g.status : 'waiting', gameNo: room.gameNo, rev: g ? g.rev : 0,
    turn: g ? g.turn : 0, floor: g ? g.floor : [], hand: g ? g.hands[seat] : [],
    oppCount: g ? g.hands[o].length : 0, deck: g ? g.deck.length : 0,
    capt: g ? g.capt : [0, 0], basra: g ? g.basra : [0, 0], total: g ? g.total : [0, 0],
    last: g ? g.last : null, starter: g ? g.starter : 0, matchOver: !!room.matchOver
  };
  if (g && g.status === 'done') v.scores = G.scoresOf(g);
  return v;
}
function broadcast(room) {
  room.seats.forEach((s, i) => { if (s && s.ws) send(s.ws, viewFor(room, i)); });
}

function clearTimers(room) {
  clearTimeout(room.turnTimer); clearTimeout(room.botTimer);
  room.turnTimer = null; room.botTimer = null; room.deadline = 0;
}
function afterMove(room) {
  clearTimers(room);
  const g = room.g;
  if (g && g.status === 'playing') {
    const seat = g.turn, s = room.seats[seat];
    if (s && s.bot) {
      room.botTimer = setTimeout(() => botMove(room), 900 + randInt(900));
    } else if (room.timer > 0) {
      room.deadline = Date.now() + room.timer * 1000;
      room.turnTimer = setTimeout(() => autoPlay(room, seat), room.timer * 1000 + 300);
    }
  }
  broadcast(room);
}
function startGame(room) {
  room.gameNo++;
  const total = room.g && !room.matchOver ? room.g.total : [0, 0];
  room.matchOver = false;
  room.g = G.freshGame(room.starter, room.gameNo, total, randInt);
  afterMove(room);
}
function doPlay(room, seat, card, sel) {
  const g = room.g;
  if (!g || g.status !== 'playing' || g.turn !== seat) return false;
  if (!Number.isInteger(card) || g.hands[seat].indexOf(card) < 0) return false;
  const clean = Array.isArray(sel) ? sel.filter((x) => Number.isInteger(x)).slice(0, 52) : [];
  const next = G.applyPlay(g, seat, card, clean);
  if (!next) return false;
  room.g = next;
  if (next.status === 'done' && room.target > 0) {
    const t = next.total;
    room.matchOver = Math.max(t[0], t[1]) >= room.target && t[0] !== t[1];
  }
  if (next.status === 'done') recordGame(room, next);
  afterMove(room);
  return true;
}
/* تسجيل نتيجة اللعبة لأصحاب الحسابات (مرة واحدة لكل لعبة، وبس لو اللاعبين اتنين بشر مختلفين) */
function recordGame(room, g) {
  const a = room.seats[0], b = room.seats[1];
  if (!a || !b || a.bot || b.bot || !a.uid || !b.uid || a.uid === b.uid) return;
  if (room.recorded === room.gameNo) return;
  room.recorded = room.gameNo;
  const sc = G.scoresOf(g).sc;
  [0, 1].forEach((i) => {
    const me = sc[i], op = sc[1 - i];
    Acc.recordResult(room.seats[i].uid, { outcome: me > op ? 'win' : me < op ? 'loss' : 'tie', basras: g.basra[i] });
  });
}
function botMove(room) {
  const g = room.g; if (!g || g.status !== 'playing') return;
  const seat = g.turn; if (!room.seats[seat] || !room.seats[seat].bot) return;
  const h = G.hintFor(g.floor, g.hands[seat]);
  doPlay(room, seat, h.card, h.take);
}
function autoPlay(room, seat) {
  const g = room.g; if (!g || g.status !== 'playing' || g.turn !== seat) return;
  let low = g.hands[seat][0];
  g.hands[seat].forEach((c) => { if (G.VAL(c) < G.VAL(low)) low = c; });
  doPlay(room, seat, low, []);
}

function attach(ws, room, seat) {
  const old = room.seats[seat].ws;
  if (old && old !== ws) { old.ctx = { room: null, seat: null }; try { old.close(); } catch (e) { /* تجاهل */ } }
  room.seats[seat].ws = ws;
  ws.ctx = { room, seat };
  room.touched = Date.now();
}

const online = new Map(), queue = [];
function dequeue(ws) { const i = queue.findIndex((q) => q.ws === ws); if (i >= 0) queue.splice(i, 1); }

function handle(ws, m) {
  if (!m || typeof m !== 'object') return;
  const now = Date.now();
  if (now - (ws.lastMsg || 0) < 60 && m.t !== 'ping') return;
  ws.lastMsg = now;
  const { room, seat } = ws.ctx || {};

  if (m.t === 'ping') return;

  if (m.t === 'auth') {
    Acc.verify(m.jwt).then((u) => {
      if (ws.user) online.delete(ws.user.id);
      ws.user = u || null;
      if (u) online.set(u.id, ws);
      send(ws, u ? { t: 'authed', id: u.id, username: u.username } : { t: 'autherr' });
    });
    return;
  }
  if (m.t === 'presence') {
    const ids = Array.isArray(m.ids) ? m.ids.slice(0, 100) : [];
    send(ws, { t: 'presence', online: ids.filter((id) => online.has(id)) });
    return;
  }
  if (m.t === 'invite') {
    const target = online.get(m.to);
    if (!ws.user || !target || !ws.ctx.room || ws.ctx.room.code !== m.code || ws.ctx.room.seats[1]) return;
    send(target, { t: 'invite', from: ws.user.username, code: m.code });
    return;
  }
  if (m.t === 'queue') {
    if (typeof m.token !== 'string' || m.token.length < 8 || m.token.length > 64) return;
    dequeue(ws);
    const i = queue.findIndex((q) => q.ws.readyState === 1 && q.token !== m.token && !(ws.user && q.ws.user && ws.user.id === q.ws.user.id));
    if (i < 0) { queue.push({ ws, token: m.token, name: seatName(ws, m.name) }); send(ws, { t: 'queued' }); return; }
    const o = queue.splice(i, 1)[0];
    const r = {
      code: newCode(), seats: [{ token: o.token, name: o.name, uid: o.ws.user ? o.ws.user.id : null, ws: null },
        { token: m.token, name: seatName(ws, m.name), uid: ws.user ? ws.user.id : null, ws: null }],
      g: null, gameNo: 0, starter: 0, timer: 0, target: 0, bot: false, matchOver: false, touched: Date.now(), deadline: 0, turnTimer: null, botTimer: null
    };
    rooms.set(r.code, r); attach(o.ws, r, 0); attach(ws, r, 1); startGame(r);
    return;
  }
  if (m.t === 'unqueue') { dequeue(ws); return; }

  if (m.t === 'create') {
    if (typeof m.token !== 'string' || m.token.length < 8 || m.token.length > 64) return;
    if (rooms.size > 2000) { send(ws, { t: 'err', code: 'busy' }); return; }
    const r = {
      code: newCode(), seats: [{ token: m.token, name: seatName(ws, m.name), uid: ws.user ? ws.user.id : null, ws: null }, null],
      g: null, gameNo: 0, starter: 0, timer: [0, 30, 60].includes(m.timer) ? m.timer : 0,
      target: m.target === 100 ? 100 : 0, bot: !!m.bot, matchOver: false, touched: Date.now(),
      deadline: 0, turnTimer: null, botTimer: null
    };
    rooms.set(r.code, r);
    attach(ws, r, 0);
    if (r.bot) { r.seats[1] = { bot: true, name: 'الكمبيوتر', ws: null }; startGame(r); }
    else broadcast(r);
    return;
  }

  if (m.t === 'join') {
    const r = rooms.get(String(m.code || '').toUpperCase().trim());
    if (!r) { send(ws, { t: 'err', code: 'notfound' }); return; }
    if (typeof m.token !== 'string' || m.token.length < 8 || m.token.length > 64) return;
    let s = r.seats.findIndex((x) => x && x.token === m.token);
    if (s >= 0) {
      if (m.name) r.seats[s].name = cleanName(m.name);
      attach(ws, r, s); broadcast(r); return;
    }
    if (r.seats[1] || r.bot) { send(ws, { t: 'err', code: 'full' }); return; }
    r.seats[1] = { token: m.token, name: seatName(ws, m.name), uid: ws.user ? ws.user.id : null, ws: null };
    attach(ws, r, 1);
    startGame(r);
    return;
  }

  if (!room) return;
  room.touched = now;

  if (m.t === 'play') { doPlay(room, seat, m.card, m.sel); return; }
  if (m.t === 'newgame') {
    if (!room.g || room.g.status !== 'done') return;
    room.starter = 1 - room.starter;
    startGame(room); return;
  }
  if (m.t === 'react') {
    if (!REACTIONS.includes(m.e)) return;
    const o = room.seats[1 - seat];
    if (o && o.ws) send(o.ws, { t: 'react', from: seat, e: m.e });
    return;
  }
  if (m.t === 'chat') {
    const text = String(m.text || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 120);
    if (!text) return;
    const msg = { t: 'chat', from: seat, text, ts: now };
    room.seats.forEach((s) => { if (s && s.ws) send(s.ws, msg); });
  }
}

wss.on('connection', (ws) => {
  ws.ctx = { room: null, seat: null };
  ws.on('message', (raw) => {
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    try { handle(ws, m); } catch (e) { console.error('handler error', e); }
  });
  ws.on('close', () => {
    dequeue(ws);
    if (ws.user && online.get(ws.user.id) === ws) online.delete(ws.user.id);
    const { room, seat } = ws.ctx || {};
    if (room && seat != null && room.seats[seat] && room.seats[seat].ws === ws) {
      room.seats[seat].ws = null; room.touched = Date.now(); broadcast(room);
    }
  });
});

// تنضيف الغرف اللي محدش فيها من ٣ ساعات
setInterval(() => {
  const limit = Date.now() - 3 * 3600 * 1000;
  for (const [code, r] of rooms) {
    const live = r.seats.some((s) => s && s.ws);
    if (!live && r.touched < limit) { clearTimers(r); rooms.delete(code); }
  }
}, 10 * 60 * 1000);

server.listen(process.env.PORT || 3000, () => console.log('Basra Zizo is up'));
