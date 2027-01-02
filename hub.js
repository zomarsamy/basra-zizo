/* © 2026 Omar Samy. All rights reserved. Basra Zizo (بصرة زيزو). Unauthorized copying or republishing is prohibited. */
'use strict';
/* قلب اللعبة: الغرف والأدوار والطابور والدعوات. مستقل عن مكان التشغيل (Cloudflare أو Node)،
   بياخد أي socket فيه send() و close() و readyState، والـ adapter هو اللي بيربط الأحداث. */
const G = require('./web/game.js');

function createHub(Acc, opts) {
  const count = (opts && opts.count) || (() => {});
  const rooms = new Map(), conns = new Set();
  const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const REACTIONS = ['👍', '😂', '😮', '👏', '🔥', '😅', '👎', '🤪', '🤦', '🖕'];
  /* فلتر شات بسيط: بيستبدل الشتايم الواضحة بـ *** (بعد توحيد الحروف وشيل التشكيل والتكرار) */
  const normTok = (w) => w.toLowerCase().replace(/[\u064b-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/(.)\1{2,}/g, '$1').replace(/[^\p{L}\p{N}]/gu, '');
  const BAD_STEM = ['شرموط', 'متناك', 'منيوك', 'كسمك', 'كسام', 'معرص', 'ديوث', 'قحبه', 'fuck', 'bitch', 'asshole', 'motherf', 'nigg', 'cunt'];
  const BAD_EXACT = new Set(['خول', 'عرص', 'كس', 'زب', 'shit', 'dick', 'pussy', 'whore', 'slut']);
  function maskBad(text) {
    return text.split(/(\s+)/).map((w) => { const n = normTok(w); return n && (BAD_EXACT.has(n) || BAD_STEM.some((b) => n.indexOf(b) >= 0)) ? '***' : w; }).join('');
  }

  const randInt = (n) => {
    const b = new Uint32Array(1), lim = 4294967296 - (4294967296 % n);
    do { crypto.getRandomValues(b); } while (b[0] >= lim);
    return b[0] % n;
  };
  const send = (ws, o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
  const TURN_SECONDS = (typeof process !== "undefined" && process.env && +process.env.TURN_SECONDS) || 30, AUTO_MS = 5000, SECS_OK = [15, 20, 30, 45, 60, 90, 120];
  const pickSecs = (m) => (m.notimer || m.secs === 0) ? 0 : (SECS_OK.includes(+m.secs) ? +m.secs : TURN_SECONDS); // مؤقت الدور ثابت لكل اللعب الأونلاين
  function cleanName(s) {
    s = String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 24);
    return s || 'لاعب';
  }
  const seatName = (ws, n) => (ws.user ? ws.user.username : cleanName(n));
  function newCode() {
    for (;;) {
      let c = ''; for (let i = 0; i < 4; i++) c += CODE_CHARS[randInt(CODE_CHARS.length)];
      if (!rooms.has(c)) return c;
    }
  }

  const rulesOf = (room) => G.rules(room.variant);
  const pickVar = (m) => (m && m.variant === 'classic' ? 'classic' : 'zizo');
  function viewFor(room, seat) {
    const g = room.g, o = 1 - seat;
    const v = {
      t: 'state', code: room.code, you: seat, variant: room.variant || 'zizo', carry: room.g ? room.g.carry || 0 : 0,
      names: room.seats.map((s) => (s ? s.name : null)), avatars: room.seats.map((s) => (s && s.avatar) || ''),
      online: room.seats.map((s) => !!(s && (s.bot || s.ws))),
      bot: !!room.bot, pub: !!room.public, timer: room.timer, target: room.target, remain: room.deadline ? Math.max(0, room.deadline - Date.now()) : 0,
      status: g ? g.status : 'waiting', gameNo: room.gameNo, rev: g ? g.rev : 0,
      turn: g ? g.turn : 0, floor: g ? g.floor : [], hand: g ? g.hands[seat] : [],
      oppCount: g ? g.hands[o].length : 0, deck: g ? g.deck.length : 0,
      capt: g ? g.capt : [0, 0], sum: g ? g.sum : [0, 0], basra: g ? g.basra : [0, 0], total: g ? g.total : [0, 0],
      last: g ? g.last : null, starter: g ? g.starter : 0, matchOver: !!room.matchOver, tour: !!room.tour, rematch: room.rematch || [false, false],
      auto: !!(g && g.status === 'done' && room.target > 0 && !room.matchOver),
      autos: room.seats.map((s) => !!(s && s.auto)), watchers: room.watchers ? room.watchers.size : 0
    };
    v.commit = room.commit || '';
    if (g && g.status === 'done') { v.scores = rulesOf(room).scoresOf(g); v.endTake = g.endTake || null; if (room.proof) { v.proof = room.proof; v.moves = room.moves || []; } }
    return v;
  }
  /* المتفرّج بيشوف الأرض والأسماء والنتيجة، من غير كروت أي لاعب */
  function specView(room) {
    const v = viewFor(room, 0), g = room.g;
    v.spec = true; v.hand = []; v.oppCount = g ? g.hands[1].length : 0; v.myCount = g ? g.hands[0].length : 0; v.remain = room.deadline ? Math.max(0, room.deadline - Date.now()) : 0;
    return v;
  }
  function broadcast(room) {
    room.seats.forEach((s, i) => { if (s && s.ws) send(s.ws, viewFor(room, i)); });
    if (room.watchers && room.watchers.size) { const sv = specView(room); room.watchers.forEach((w) => send(w, sv)); }
  }

  function clearTimers(room) {
    clearTimeout(room.turnTimer); clearTimeout(room.botTimer); clearTimeout(room.autoTimer);
    room.turnTimer = null; room.botTimer = null; room.deadline = 0;
  }
  function afterMove(room) {
    clearTimers(room);
    const g = room.g;
    if (g && g.status === 'playing') {
      const seat = g.turn, s = room.seats[seat];
      if (s && (s.bot || s.auto)) {
        room.botTimer = setTimeout(() => botMove(room), 900 + randInt(900));
      } else if (room.timer > 0) {
        room.deadline = Date.now() + room.timer * 1000;
        room.turnTimer = setTimeout(() => autoPlay(room, seat), room.timer * 1000 + 300);
      }
    }
    broadcast(room);
  }
  const track = (uid, name, kind, text) => { try { if (uid && opts && opts.track) opts.track(uid, name, kind, text); } catch (e) { /* تجاهل */ } };
  const vOf = (v) => (v === 'classic' ? 'classic' : 'zizo');
  const seasonAdd = (uid, name, avatar, delta, hide, variant) => { try { if (uid && opts && opts.season) opts.season(uid, name, avatar, delta, !!hide, vOf(variant)); } catch (e) { /* تجاهل */ } };
  function startGame(room) {
    room.gameNo++; if (room.seats[0] && room.seats[1]) count('games');
    const total = room.g && !room.matchOver ? room.g.total : [0, 0];
    const keep = room.g && room.g.status === 'done' && !room.matchOver;
    room.matchOver = false; room.rematch = [false, false];
    if (!keep) room.pointsDone = false;
    /* خلط عادل: البذرة بتتولّد عشوائي، وبصمتها (commit) بتتبعت أول الجولة، والبذرة نفسها بتتكشف آخر الجولة */
    const sb = new Uint8Array(16); crypto.getRandomValues(sb);
    const seed = Array.from(sb, (x) => ('0' + x.toString(16)).slice(-2)).join('');
    room.proof = { variant: room.variant || 'zizo', seed, kind: keep ? 'next' : 'fresh', prevFloor: keep ? room.g.floor.slice() : [], carry: keep && room.target > 0 ? (room.g.nextCarry || 0) : 0, starter: room.starter, gameNo: room.gameNo, total: total.slice() };
    room.commit = G.sha256hex(seed); room.moves = [];
    room.g = G.dealFromProof(room.proof);
    afterMove(room);
  }
  const turnPushLog = new Map();
  function doPlay(room, seat, card, sel) {
    const g = room.g;
    if (!g || g.status !== 'playing' || g.turn !== seat) return false;
    if (!Number.isInteger(card) || g.hands[seat].indexOf(card) < 0) return false;
    const clean = Array.isArray(sel) ? sel.filter((x) => Number.isInteger(x)).slice(0, 54) : [];
    const next = rulesOf(room).applyPlay(g, seat, card, clean);
    if (!next) return false;
    room.g = next; if (room.moves) room.moves.push([seat, card, clean]);
    if (next.status === 'done' && room.target > 0) {
      const t = next.total;
      room.matchOver = Math.max(t[0], t[1]) >= room.target && t[0] !== t[1];
    }
    if (next.status === 'done') { recordGame(room, next); awardMatch(room, next); if (room.tour && room.matchOver) tourMatchEnd(room, next); }
    afterMove(room);
    /* اللاعب اللي عليه الدور مقفل التطبيق (مفيش اتصال): نبعتله إشعار، مرة كل 45 ثانية بحد أقصى */
    if (next.status === 'playing' && opts && opts.push) {
      const ns = room.seats[next.turn], me = room.seats[1 - next.turn];
      if (ns && !ns.bot && ns.uid && !ns.ws && me && !me.bot) {
        const now = Date.now();
        if (now - (turnPushLog.get(ns.uid) || 0) > 45000) { turnPushLog.set(ns.uid, now); try { opts.push(ns.uid, { title: 'بصرة زيزو', body: 'دورك في اللعب مع ' + me.name + ' 🃏', url: '/?r=' + room.code }); } catch (e) { /* تجاهل */ } }
      }
    }
    if (next.status === 'done' && room.target > 0 && !room.matchOver) {
      /* الهدف لسه ما اتحققش: الجولة الجاية تبدأ لوحدها، ورق الأرض زي ما هو */
      room.autoTimer = setTimeout(() => {
        if (room.g !== next) return;
        room.starter = 1 - room.starter; startGame(room);
      }, AUTO_MS);
    }
    return true;
  }
  /* نقاط الماتش: الفايز +50 والخاسر -20 (بس بين لاعبين حقيقيين بحسابات مختلفة، وبحد 3 ماتشات في الساعة لنفس الاتنين) */
  const WIN_PTS = 50, LOSE_PTS = 20, pairLog = new Map(), cpuLog = new Map();
  function awardMatch(room, g) {
    if (room.pointsDone) return;
    if (room.target > 0 && !room.matchOver) return;
    room.pointsDone = true;
    const a = room.seats[0], b = room.seats[1];
    if (!a || !b || a.bot || b.bot || !a.uid || !b.uid || a.uid === b.uid) return;
    const t = room.target > 0 ? g.total : rulesOf(room).scoresOf(g).sc;
    if (t[0] === t[1]) return;
    const key = [a.uid, b.uid].sort().join('|'), now = Date.now();
    const log = (pairLog.get(key) || []).filter((x) => now - x < 3600000);
    if (log.length >= 3) return;
    log.push(now); pairLog.set(key, log);
    const w = t[0] > t[1] ? 0 : 1;
    [w, 1 - w].forEach((i) => {
      const delta = i === w ? WIN_PTS : -LOSE_PTS;
      Acc.addPoints(room.seats[i].uid, delta).then((total) => {
        const s = room.seats[i]; if (total != null && s) seasonAdd(s.uid, s.name, s.avatar, delta, s.ws && s.ws.user && s.ws.user.hide, room.variant);
        if (total != null && s && s.ws) send(s.ws, { t: 'points', delta: delta, total: total });
      });
    });
  }
  /* نقاط الفوز على الكمبيوتر: +5، بحد 10 مرات في اليوم وفاصل 20 ثانية */
  function awardCpu(ws, variant) {
    if (!ws.user) return;
    const now = Date.now(), day = Math.floor(now / 86400000), e = cpuLog.get(ws.user.id) || { day: day, n: 0, last: 0 };
    if (e.day !== day) { e.day = day; e.n = 0; }
    if (e.n >= 10 || now - e.last < 20000) return;
    e.n++; e.last = now; cpuLog.set(ws.user.id, e);
    Acc.addPoints(ws.user.id, 5).then((total) => { if (total != null) seasonAdd(ws.user.id, ws.user.username, ws.user.avatar, 5, ws.user.hide, variant); if (total != null) send(ws, { t: 'points', delta: 5, total: total }); });
  }
  /* ---------- بطولة 4 لاعبين: نصف نهائي (1×2 و 3×4) ثم نهائي، كل ماتش لحد 50 نقطة ---------- */
  const tours = new Map(), TOUR_TARGET = 50;
  const tpub = (T, idx) => ({
    t: 'tstate', code: T.code, stage: T.stage, you: idx, champ: T.champ,
    players: T.players.map((p) => ({ name: p.name, avatar: p.avatar || '' })),
    semis: T.semis.map((s) => ({ a: s.a, b: s.b, w: s.w })), final: T.final ? { a: T.final.a, b: T.final.b, w: T.final.w } : null
  });
  function tourPush(T) { T.players.forEach((p, i) => { if (p.ws) send(p.ws, tpub(T, i)); }); }
  function tourRoom(T, a, b, key) {
    const mk = (i) => { const p = T.players[i]; return { token: p.token, name: p.name, uid: p.uid, avatar: p.avatar || '', ws: null }; };
    const r = {
      code: newCode(), seats: [mk(a), mk(b)], g: null, gameNo: 0, starter: 0, timer: TURN_SECONDS, target: TOUR_TARGET, variant: 'zizo', bot: false, matchOver: false,
      touched: Date.now(), deadline: 0, turnTimer: null, botTimer: null, tour: { T, key, idx: [a, b] }
    };
    rooms.set(r.code, r);
    [a, b].forEach((pi, seat) => { const ws = T.players[pi].ws; if (ws && ws.readyState === 1) attach(ws, r, seat); });
    startGame(r);
    return r;
  }
  function tourStart(T) {
    T.stage = 'semi';
    T.semis = [{ a: 0, b: 1, w: null }, { a: 2, b: 3, w: null }];
    T.semis.forEach((s, i) => tourRoom(T, s.a, s.b, 's' + i));
    tourPush(T);
  }
  function tourMatchEnd(room, g) {
    const { T, key, idx } = room.tour;
    const w = idx[g.total[0] > g.total[1] ? 0 : 1];
    if (key === 'f') { T.final.w = w; T.champ = w; T.stage = 'done'; setTimeout(() => tours.delete(T.code), 3600 * 1000); tourPush(T); return; }
    T.semis[+key[1]].w = w;
    if (T.semis.every((s) => s.w != null)) {
      T.stage = 'final'; T.final = { a: T.semis[0].w, b: T.semis[1].w, w: null };
      setTimeout(() => { if (T.stage === 'final') tourRoom(T, T.final.a, T.final.b, 'f'); }, 6000);
    }
    tourPush(T);
  }
  function tourPlayer(ws, m) {
    if (typeof m.token !== 'string' || m.token.length < 8 || m.token.length > 64) return null;
    return { ws, token: m.token, name: seatName(ws, m.name), uid: ws.user ? ws.user.id : null, avatar: ws.user ? ws.user.avatar : '' };
  }
  function tourHandle(ws, m) {
    if (m.t === 'tcreate') {
      if (opts && opts.allow && !opts.allow(ws, 'room', 60, 60000)) { send(ws, { t: 'err', code: 'busy' }); return; }
      if (tours.size > 300) { send(ws, { t: 'err', code: 'busy' }); return; }
      const p = tourPlayer(ws, m); if (!p) return;
      const T = { code: newCode(), players: [p], stage: 'lobby', semis: [], final: null, champ: null };
      tours.set(T.code, T); ws.tour = T; tourPush(T); return;
    }
    if (m.t === 'tjoin') {
      const T = tours.get(String(m.code || '').toUpperCase().trim());
      if (!T) { send(ws, { t: 'err', code: 'notfound' }); return; }
      const p = tourPlayer(ws, m); if (!p) return;
      const i = T.players.findIndex((x) => x.token === p.token);
      if (i >= 0) { T.players[i].ws = ws; ws.tour = T; tourPush(T); return; }
      if (T.stage !== 'lobby' || T.players.length >= 4) { send(ws, { t: 'err', code: 'full' }); return; }
      T.players.push(p); ws.tour = T; count('tournaments_joined');
      if (T.players.length === 4) tourStart(T); else tourPush(T);
      return;
    }
    if (m.t === 'tleave' && ws.tour) {
      const T = ws.tour; ws.tour = null;
      if (T.stage === 'lobby') { T.players = T.players.filter((p) => p.ws !== ws); if (!T.players.length) tours.delete(T.code); else tourPush(T); }
      return;
    }
  }
  /* الحظر: كل سوكيت بيحتفظ بقايمة معرّفات اللي حظرهم، ومش بيوصله منهم شات ولا إيموجي ولا دعوات */
  const blockedBy = (ws, seatObj) => !!(ws && ws.blocked && seatObj && seatObj.uid && ws.blocked.has(seatObj.uid));
  /* مكافأة تحدي اليوم: +10 مرة في اليوم */
  const dailyLog = new Map();
  function awardDaily(ws, variant) {
    if (!ws.user) return;
    const day = Math.floor(Date.now() / 86400000);
    if (dailyLog.get(ws.user.id) === day) return;
    dailyLog.set(ws.user.id, day);
    Acc.addPoints(ws.user.id, 10).then((total) => { if (total != null) seasonAdd(ws.user.id, ws.user.username, ws.user.avatar, 10, ws.user.hide, variant); if (total != null) send(ws, { t: 'points', delta: 10, total: total }); });
  }
  /* تسجيل نتيجة اللعبة لأصحاب الحسابات (مرة واحدة لكل لعبة، وبس لو اللاعبين اتنين بشر مختلفين) */
  function recordGame(room, g) {
    const a = room.seats[0], b = room.seats[1];
    if (!a || !b || a.bot || b.bot || !a.uid || !b.uid || a.uid === b.uid) return;
    if (room.recorded === room.gameNo) return;
    room.recorded = room.gameNo;
    const sc = rulesOf(room).scoresOf(g).sc;
    [0, 1].forEach((i) => {
      const me = sc[i], op = sc[1 - i];
      const outc = me > op ? 'win' : me < op ? 'loss' : 'tie';
      Acc.recordResult(room.seats[i].uid, { outcome: outc, basras: g.basra[i] });
      try { if (opts && opts.gameStat) opts.gameStat(room.seats[i].uid, vOf(room.variant), outc, g.basra[i]); } catch (e) { /* تجاهل */ }
      track(room.seats[i].uid, room.seats[i].name, 'game', (me > op ? 'كسب' : me < op ? 'خسر' : 'تعادل') + ' ضد ' + room.seats[1 - i].name + ' (' + me + '-' + op + ')');
    });
  }
  function botMove(room) {
    const g = room.g; if (!g || g.status !== 'playing') return;
    const seat = g.turn; const sx = room.seats[seat]; if (!sx || !(sx.bot || sx.auto)) return;
    const h = rulesOf(room).botFor(g.floor, g.hands[seat], 'normal');
    doPlay(room, seat, h.card, h.take);
  }
  function autoPlay(room, seat) {
    const g = room.g; if (!g || g.status !== 'playing' || g.turn !== seat) return;
    const sx = room.seats[seat];
    const mode = sx && !sx.bot ? (sx.to || 'smart') : 'min';
    if (sx && !sx.bot) { sx.missed = (sx.missed || 0) + 1; if (mode === 'auto' || sx.missed >= 2) sx.auto = true; } /* 'auto': الكمبيوتر يكمّل مكانه من أول مرة؛ غير كده بعد غياب دورين */
    const R = rulesOf(room);
    if (mode !== 'min') { const h = R.botFor(g.floor, g.hands[seat], 'normal'); doPlay(room, seat, h.card, h.take); return; }
    let low = g.hands[seat][0];
    g.hands[seat].forEach((c) => { if (R.VAL(c) < R.VAL(low)) low = c; });
    /* في الكوتشينة الأكل إجباري: لو أقل كارت لازم ياكل، بنلعب أحسن لعبة بدل ما الدور يتعلّق */
    if (!doPlay(room, seat, low, [])) { const h = R.hintFor(g.floor, g.hands[seat]); doPlay(room, seat, h.card, h.take); }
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

    if (m.t === 'cpuwin') { awardCpu(ws, m.v); return; }
    if (m.t === 'daily') { awardDaily(ws, m.v); return; }
    if (m.t === 'auth') {
      Acc.verify(m.jwt).then((u) => {
        if (ws.user) online.delete(ws.user.id);
        ws.user = u || null;
        if (u) online.set(u.id, ws);
        if (u && opts && opts.isBanned && opts.isBanned(u.id)) { ws.user = null; online.delete(u.id); send(ws, { t: 'banned' }); try { ws.close(); } catch (e) { /* تجاهل */ } return; }
        if (u) track(u.id, u.username, 'login', 'دخل اللعبة');
        send(ws, u ? { t: 'authed', id: u.id, username: u.username, avatar: u.avatar } : { t: 'autherr' });
      }).catch(() => { send(ws, { t: 'autherr' }); });
      return;
    }
    if (m.t === 'tcreate' || m.t === 'tjoin' || m.t === 'tleave') { tourHandle(ws, m); return; }
    if (m.t === 'pushsub') {
      const s = m.sub;
      if (ws.user && opts && opts.savePush && s && typeof s.endpoint === 'string' && s.endpoint.startsWith('https://') && s.endpoint.length < 600 && s.keys && typeof s.keys.auth === 'string' && typeof s.keys.p256dh === 'string') {
        opts.savePush(ws.user.id, { endpoint: s.endpoint, expirationTime: null, keys: { auth: s.keys.auth, p256dh: s.keys.p256dh } });
        send(ws, { t: 'pushok' });
      }
      return;
    }
    if (m.t === 'blocklist') { ws.blocked = new Set((Array.isArray(m.ids) ? m.ids : []).filter((x) => typeof x === 'string' && x.length < 64).slice(0, 200)); return; }
    if ((m.t === 'block' || m.t === 'report') && ws.ctx.room) {
      const room = ws.ctx.room, o = room.seats[1 - ws.ctx.seat];
      if (!o || o.bot) return;
      if (m.t === 'report') {
        const key = room.code + ':' + (o.uid || o.name); ws.reported = ws.reported || new Set();
        if (!ws.reported.has(key) && ws.reported.size < 20) {
          ws.reported.add(key); count('reports');
          track(ws.user && ws.user.id, ws.user && ws.user.username, 'report', 'بلّغ عن ' + o.name); track(o.uid, o.name, 'report', 'اتبلّغ عنه من ' + (ws.user ? ws.user.username : 'ضيف'));
          if (opts && opts.logEvent) opts.logEvent('reports', { by: ws.user ? ws.user.username : 'ضيف', byId: ws.user ? ws.user.id : null, against: o.name, againstId: o.uid || null, code: room.code });
        }
        send(ws, { t: 'reported' }); return;
      }
      if (!o.uid || !ws.user) { send(ws, { t: 'blockerr' }); return; }
      (ws.blocked = ws.blocked || new Set()).add(o.uid);
      track(ws.user.id, ws.user.username, 'block', 'حظر ' + o.name); track(o.uid, o.name, 'block', 'اتحظر من ' + ws.user.username);
      if (opts && opts.logEvent) opts.logEvent('blocks', { by: ws.user.username, byId: ws.user.id, against: o.name, againstId: o.uid });
      send(ws, { t: 'blocked', uid: o.uid, name: o.name }); return;
    }
    if (m.t === 'presence') {
      const ids = Array.isArray(m.ids) ? m.ids.slice(0, 100) : [];
      send(ws, { t: 'presence', online: ids.filter((id) => online.has(id)) });
      return;
    }
    if (m.t === 'invite') {
      const target = online.get(m.to);
      if (ws.user && !target && opts && opts.push && ws.ctx.room && ws.ctx.room.code === m.code && !ws.ctx.room.seats[1] && typeof m.to === 'string' && m.to.length < 64) {
        opts.push(m.to, { title: 'بصرة زيزو', body: ws.user.username + ' بيدعوك للعب 🃏', url: '/?r=' + m.code }); return;
      }
      if (!ws.user || !target || !ws.ctx.room || ws.ctx.room.code !== m.code || ws.ctx.room.seats[1]) return;
      if (blockedBy(target, { uid: ws.user.id })) return;
      send(target, { t: 'invite', from: ws.user.username, code: m.code });
      return;
    }
    if (m.t === 'queue') {
      if (opts && opts.allow && !opts.allow(ws, 'room', 60, 60000)) { send(ws, { t: 'err', code: 'busy' }); return; }
      if (typeof m.token !== 'string' || m.token.length < 8 || m.token.length > 64) return;
      dequeue(ws);
      const vr = pickVar(m);
      const i = queue.findIndex((q) => q.variant === vr && q.ws.readyState === 1 && q.token !== m.token && !(ws.user && q.ws.user && ws.user.id === q.ws.user.id) && !blockedBy(ws, { uid: q.ws.user && q.ws.user.id }) && !blockedBy(q.ws, { uid: ws.user && ws.user.id }));
      if (i < 0) { queue.push({ ws, token: m.token, name: seatName(ws, m.name), secs: pickSecs(m), variant: vr }); send(ws, { t: 'queued' }); return; }
      const o = queue.splice(i, 1)[0];
      const r = {
        code: newCode(), seats: [{ token: o.token, name: o.name, uid: o.ws.user ? o.ws.user.id : null, avatar: o.ws.user ? o.ws.user.avatar : '', ws: null },
          { token: m.token, name: seatName(ws, m.name), uid: ws.user ? ws.user.id : null, avatar: ws.user ? ws.user.avatar : '', ws: null }],
        g: null, gameNo: 0, starter: 0, timer: o.secs === pickSecs(m) ? o.secs : TURN_SECONDS, target: 0, variant: vr, bot: false, matchOver: false, touched: Date.now(), deadline: 0, turnTimer: null, botTimer: null
      };
      rooms.set(r.code, r); attach(o.ws, r, 0); attach(ws, r, 1); startGame(r);
      return;
    }
    if (m.t === 'unqueue') { dequeue(ws); return; }
    if (m.t === 'watch') {
      const r = rooms.get(String(m.code || '').toUpperCase().trim());
      if (!r || !r.seats[1] || !r.g) { send(ws, { t: 'err', code: 'notfound' }); return; }
      if (r.watchers && r.watchers.size >= 30) { send(ws, { t: 'err', code: 'full' }); return; }
      unwatch(ws);
      (r.watchers = r.watchers || new Set()).add(ws); ws.watching = r;
      send(ws, specView(r)); broadcast(r); return;
    }
    if (m.t === 'leave') {
      if (ws.watching) { unwatch(ws); return; }
      const { room, seat } = ws.ctx || {};
      if (room && seat != null && room.seats[seat] && room.seats[seat].ws === ws) { room.seats[seat].ws = null; room.touched = Date.now(); broadcast(room); }
      ws.ctx = { room: null, seat: null }; return;
    }

    if (m.t === 'setpublic') {
      const r = ws.ctx.room;
      if (!r || ws.ctx.seat !== 0 || r.seats[1] || r.bot || r.tour || r.g) return;
      r.public = !!m.on; broadcast(r); return;
    }
    if (m.t === 'board') {
      if (!ws.user || !opts || !opts.board) return;
      const per = m.period === 'year' ? 'year' : 'month', bv = vOf(m.v);
      Promise.resolve(opts.board(per, bv)).then((rows) => send(ws, { t: 'board', period: per, v: bv, rows: rows || [], champ: (opts.champ && opts.champ(per, bv)) || null })).catch(() => {});
      return;
    }
    if (m.t === 'mystats') {
      if (!ws.user || !opts || !opts.myStats) return;
      Promise.resolve(opts.myStats(ws.user.id)).then((o) => send(ws, { t: 'mystats', s: o || {} })).catch(() => {});
      return;
    }
    if (m.t === 'lobby') {
      const list = [];
      rooms.forEach((r) => {
        if (list.length >= 30 || !r.public || r.seats[1] || r.bot || r.tour || r.g) return;
        const s0 = r.seats[0]; if (!s0 || !s0.ws) return;
        if (blockedBy(ws, s0) || (ws.user && s0.ws.blocked && s0.ws.blocked.has(ws.user.id))) return;
        list.push({ variant: r.variant || 'zizo', code: r.code, name: s0.name, avatar: s0.avatar || '', target: r.target, notimer: r.timer === 0, secs: r.timer });
      });
      send(ws, { t: 'lobby', rooms: list }); return;
    }
    if (m.t === 'create') {
      if (opts && opts.allow && !opts.allow(ws, 'room', 60, 60000)) { send(ws, { t: 'err', code: 'busy' }); return; }
      if (typeof m.token !== 'string' || m.token.length < 8 || m.token.length > 64) return;
      if (rooms.size > 2000) { send(ws, { t: 'err', code: 'busy' }); return; }
      const r = {
        code: newCode(), seats: [{ token: m.token, name: seatName(ws, m.name), uid: ws.user ? ws.user.id : null, avatar: ws.user ? ws.user.avatar : '', ws: null }, null],
        g: null, gameNo: 0, starter: 0, timer: pickSecs(m), variant: pickVar(m),
        target: Number.isInteger(m.target) && m.target >= 10 && m.target <= 500 ? m.target : 0, bot: !!m.bot, matchOver: false, touched: Date.now(),
        deadline: 0, turnTimer: null, botTimer: null
      };
      rooms.set(r.code, r); if (ws.user) track(ws.user.id, ws.user.username, 'room', 'فتح غرفة ' + r.code);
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
      r.seats[1] = { token: m.token, name: seatName(ws, m.name), uid: ws.user ? ws.user.id : null, avatar: ws.user ? ws.user.avatar : '', ws: null };
      attach(ws, r, 1); if (ws.user) track(ws.user.id, ws.user.username, 'room', 'دخل غرفة ' + r.code);
      startGame(r);
      return;
    }

    if (!room) return;
    room.touched = now;

    if (m.t === 'topref') { const sx = room.seats[seat]; if (sx && ['smart', 'auto', 'min'].includes(m.v)) sx.to = m.v; return; }
    if (m.t === 'autopilot') {
      const sx = room.seats[seat]; if (!sx) return;
      sx.auto = !!m.on; sx.missed = 0;
      if (sx.auto && room.g && room.g.status === 'playing' && room.g.turn === seat) afterMove(room); else broadcast(room);
      return;
    }
    if (m.t === 'play') { if (room.seats[seat]) room.seats[seat].missed = 0; doPlay(room, seat, m.card, m.sel); return; }
    if (m.t === 'newgame') {
      if (room.tour) return;
      if (!room.g || room.g.status !== 'done') return;
      const oth = room.seats[1 - seat];
      if (oth && !oth.bot) { /* العب تاني بموافقة الاتنين */
        room.rematch = room.rematch || [false, false]; room.rematch[seat] = true;
        if (!room.rematch[1 - seat]) { broadcast(room); return; }
      }
      room.starter = 1 - room.starter;
      startGame(room); return;
    }
    if (m.t === 'react') {
      if (!REACTIONS.includes(m.e)) return;
      const o = room.seats[1 - seat];
      if (o && o.ws && !blockedBy(o.ws, room.seats[seat])) send(o.ws, { t: 'react', from: seat, e: m.e });
      return;
    }
    if (m.t === 'chat') {
      const text = String(m.text || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 120);
      if (!text) return;
      const msg = { t: 'chat', from: seat, text: maskBad(text), ts: now };
      room.seats.forEach((s, i) => { if (s && s.ws && (i === seat || !blockedBy(s.ws, room.seats[seat]))) send(s.ws, msg); });
    }
  }


  function connect(ws) { ws.ctx = { room: null, seat: null }; count('visits'); conns.add(ws); }
  function message(ws, raw) {
    if (typeof raw !== 'string' || raw.length > 4096) return;
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    try { handle(ws, m); } catch (e) { console.error('handler error', e); }
  }
  function unwatch(ws) { const r = ws.watching; ws.watching = null; if (r && r.watchers) { r.watchers.delete(ws); broadcast(r); } }
  function close(ws) {
    conns.delete(ws); unwatch(ws);
    dequeue(ws);
    if (ws.tour && ws.tour.stage === 'lobby') tourHandle(ws, { t: 'tleave' });
    if (ws.user && online.get(ws.user.id) === ws) online.delete(ws.user.id);
    const { room, seat } = ws.ctx || {};
    if (room && seat != null && room.seats[seat] && room.seats[seat].ws === ws) {
      room.seats[seat].ws = null; room.touched = Date.now(); broadcast(room);
    }
  }
  /* تنضيف الغرف اللي محدش فيها من 3 ساعات */
  function sweep() {
    const limit = Date.now() - 3 * 3600 * 1000;
    for (const [code, r] of rooms) {
      const live = r.seats.some((s) => s && s.ws);
      if (!live && r.touched < limit) { clearTimers(r); rooms.delete(code); }
    }
  }
  /* صورة لحظية للأدمن: مين أونلاين وبيعمل إيه (أسماء اللاعبين المسجّلين بس، والضيوف بيتعدّوا من غير أسماء) */
  function snapshot() {
    const people = [], inRoom = new Set();
    let guests = 0;
    conns.forEach((ws) => {
      const r = ws.ctx && ws.ctx.room, seat = ws.ctx ? ws.ctx.seat : null;
      const inq = queue.some((q) => q.ws === ws);
      const state = r ? (r.seats[0] && r.seats[1] ? (r.tour ? 'tour' : 'playing') : 'waiting') : inq ? 'queue' : ws.tour ? 'tour-lobby' : 'idle';
      if (!ws.user) { guests++; if (r) inRoom.add(ws); return; }
      const opp = r && seat != null ? r.seats[1 - seat] : null;
      people.push({ uid: ws.user.id, name: ws.user.username, avatar: ws.user.avatar || '', state: state, code: r ? r.code : '', vs: opp ? (opp.bot ? '🤖' : opp.name) : '' });
    });
    const active = [...rooms.values()].filter((r) => r.seats[0] && r.seats[1] && r.g && r.g.status === 'playing' && !r.bot).length;
    const live = [...rooms.values()].filter((r) => r.seats[0] && r.seats[1] && r.g && r.g.status === 'playing' && !r.bot).map((r) => ({ code: r.code, a: r.seats[0].name, b: r.seats[1].name, sa: r.g.total[0], sb: r.g.total[1], watchers: r.watchers ? r.watchers.size : 0 }));
    return { rooms: live, connections: conns.size, guests: guests, loggedIn: people.length, people: people, activeRooms: active, queue: queue.length, tournaments: tours.size };
  }
  function kick(uid) { const w = online.get(uid); if (w) { send(w, { t: 'banned' }); try { w.close(); } catch (e) { /* تجاهل */ } } }
  return { connect, message, close, sweep, snapshot, kick };
}

module.exports = { createHub };
