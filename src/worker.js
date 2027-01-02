/* © 2026 Omar Samy. All rights reserved. Basra Zizo (بصرة زيزو). Unauthorized copying or republishing is prohibited. */
/* Cloudflare Worker: بيقدّم الموقع (الملفات الثابتة) وبيوصّل اللاعبين بالـ Hub عبر WebSocket */
import { DurableObject } from 'cloudflare:workers';
import { createAccounts } from '../accounts.js';
import { createHub } from '../hub.js';
import { buildPushPayload } from '@block65/webcrypto-web-push';

const ADMIN_EMAIL = 'zomarsamy@gmail.com';
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/* كل الغرف واللاعبين في Durable Object واحد، لأن الطابور والدعوات محتاجة حالة مشتركة */
export class Hub extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.season = {}; this.usage = {}; this.logs = { reports: [], blocks: [] }; this.bans = {};
    ctx.blockConcurrencyWhile(async () => {
      this.usage = (await ctx.storage.get('usage')) || {};
      this.logs = (await ctx.storage.get('logs')) || this.logs;
      this.bans = (await ctx.storage.get('bans')) || {};
      this.season = (await ctx.storage.get('season')) || {};
    });
    this.acc = createAccounts(env);
    this.hub = createHub(this.acc, {
      count: (k) => this.count(k),
      isBanned: (uid) => !!this.bans[uid],
      allow: (ws, kind, limit, windowMs) => this.ipAllow((ws && ws.ip) || 'local', kind, limit, windowMs),
      logEvent: (kind, rec) => this.logEvent(kind, rec),
      track: (uid, name, kind, text) => this.trackAct(uid, name, kind, text),
      season: (uid, name, avatar, delta, hide, v) => this.seasonAdd(uid, name, avatar, delta, hide, v),
      board: (per, v) => this.seasonTop(per, v),
      champ: (per, v) => this.seasonChamp(per, v),
      gameStat: (uid, v, outcome, basras) => this.gameStat(uid, v, outcome, basras),
      myStats: (uid) => this.ctx.storage.get('gs:' + uid),
      savePush: (uid, sub) => this.ctx.storage.put('push:' + uid, sub),
      push: (uid, data) => this.pushTo(uid, data)
    });
    this.sweeper = setInterval(() => this.hub.sweep(), 10 * 60 * 1000);
  }

  /* عدّادات استخدام بدون أي أسماء: زيارات، ألعاب، بلاغات في اليوم (آخر 30 يوم) */
  count(k) {
    const d = new Date().toISOString().slice(0, 10), u = this.usage;
    (u[d] = u[d] || {})[k] = (u[d][k] || 0) + 1;
    const keys = Object.keys(u).sort(); while (keys.length > 30) delete u[keys.shift()];
    clearTimeout(this.saveT); this.saveT = setTimeout(() => this.ctx.storage.put('usage', this.usage), 5000);
  }
  /* سجل نشاط كل لاعب (آخر 40 حدث)، بيتشاف من بروفايل اللاعب في اللوحة */
  async trackAct(uid, name, kind, text) {
    try {
      const key = 'act:' + uid, a = (await this.ctx.storage.get(key)) || { name: '', ev: [] }, now = Date.now();
      const last = a.ev[0];
      if (kind === 'login' && last && last.k === 'login' && now - last.at < 1800000) { a.last = now; await this.ctx.storage.put(key, a); return; }
      a.name = String(name || a.name || '').slice(0, 24); a.last = now;
      a.ev.unshift({ at: now, k: kind, x: String(text).slice(0, 120) }); if (a.ev.length > 40) a.ev.length = 40;
      await this.ctx.storage.put(key, a);
    } catch (e) { /* تجاهل */ }
  }
  async adminUsers(q, off) { return this.acc.adminUsers(q, off); }
  async adminUser(uid) {
    const p = await this.acc.adminUser(uid); if (!p) return null;
    const a = (await this.ctx.storage.get('act:' + uid)) || { ev: [] };
    const live = (this.hub.snapshot().people || []).find((x) => x.uid === uid) || null;
    p.activity = a.ev; p.lastSeen = a.last || 0; p.online = live ? { state: live.state, vs: live.vs || '', code: live.code || '' } : null; p.banned = !!this.bans[uid];
    return p;
  }
  /* ترتيب شهري وسنوي: النقاط بتتجمّع هنا في الـDO (من غير جداول جديدة) */
  /* مفاتيح الترتيب: لكل لعبة ترتيبها (زيزو من غير لاحقة، والكوتشينة بلاحقة :c عشان الشغل القديم يفضل شغّال) */
  seasonKeys(v) { const d = new Date().toISOString(), x = v === 'classic' ? ':c' : ''; return { month: 'm:' + d.slice(0, 7) + x, year: 'y:' + d.slice(0, 4) + x }; }
  seasonAdd(uid, name, avatar, delta, hide, v) {
    const k = this.seasonKeys(v);
    [k.month, k.year].forEach((key) => {
      const b = this.season[key] = this.season[key] || {};
      const e = b[uid] || { n: '', a: '', p: 0 };
      e.n = String(name || '').slice(0, 24); e.a = avatar || ''; e.h = hide ? 1 : 0; e.p = Math.max(0, e.p + delta); b[uid] = e;
    });
    /* بنحتفظ بآخر 3 شهور وسنتين (للعبتين) */
    const keep = Object.keys(this.season), per = (x) => x.split(':')[1];
    const months = Array.from(new Set(keep.filter((x) => x[0] === 'm').map(per))).sort(), years = Array.from(new Set(keep.filter((x) => x[0] === 'y').map(per))).sort();
    const oldM = new Set(months.slice(0, Math.max(0, months.length - 3))), oldY = new Set(years.slice(0, Math.max(0, years.length - 2)));
    keep.forEach((x) => { if ((x[0] === 'm' && oldM.has(per(x))) || (x[0] === 'y' && oldY.has(per(x)))) delete this.season[x]; });
    clearTimeout(this.seasonT); this.seasonT = setTimeout(() => this.ctx.storage.put('season', this.season), 3000);
  }
  seasonChamp(per, v) {
    const d = new Date(), x = v === 'classic' ? ':c' : ''; let key;
    if (per === 'year') key = 'y:' + (d.getUTCFullYear() - 1) + x;
    else { const m = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 1)).toISOString().slice(0, 7); key = 'm:' + m + x; }
    const b = this.season[key] || {};
    const top = Object.keys(b).map((u) => b[u]).filter((e) => e.p > 0 && !e.h).sort((x, y) => y.p - x.p || (x.n < y.n ? -1 : 1))[0];
    return top ? { username: top.n, avatar: top.a, points: top.p } : null;
  }
  seasonTop(per, v) {
    const b = this.season[this.seasonKeys(v)[per]] || {};
    return Object.keys(b).map((u) => b[u]).filter((e) => e.p > 0 && !e.h).sort((x, y) => y.p - x.p || (x.n < y.n ? -1 : 1)).slice(0, 20).map((e) => ({ username: e.n, avatar: e.a, points: e.p }));
  }
  /* إحصائيات أونلاين لكل لعبة لوحدها (في الـDO، من غير تغيير في قاعدة Supabase) */
  async gameStat(uid, v, outcome, basras) {
    try {
      const key = 'gs:' + uid, all = (await this.ctx.storage.get(key)) || {};
      const s = all[v] = Object.assign({ games: 0, wins: 0, losses: 0, ties: 0, basras: 0, streak: 0, best: 0 }, all[v]);
      s.games++; s.basras += basras || 0;
      if (outcome === 'win') { s.wins++; s.streak++; s.best = Math.max(s.best, s.streak); } else if (outcome === 'loss') { s.losses++; s.streak = 0; } else s.ties++;
      await this.ctx.storage.put(key, all);
    } catch (e) { /* تجاهل */ }
  }
  getUsage() { return this.usage; }
  logEvent(kind, rec) {
    const a = this.logs[kind] = this.logs[kind] || [];
    a.unshift(Object.assign({ at: Date.now() }, rec)); if (a.length > 200) a.length = 200;
    this.ctx.storage.put('logs', this.logs);
  }
  async adminView() { return { usage: this.usage, live: this.hub.snapshot(), db: await this.acc.adminStats(), reports: this.logs.reports || [], blocks: this.logs.blocks || [], errors: this.logs.errors || [], bans: Object.entries(this.bans).map(([uid, b]) => Object.assign({ uid }, b)), at: Date.now() }; }
  /* أفعال الأدمن: حظر/فك حظر حساب، طرد فوري، مسح البلاغات */
  async adminAct(a) {
    if ((a.act === 'ban' || a.act === 'unban') && typeof a.uid === 'string' && a.uid.length < 64) this.trackAct(a.uid, a.name, 'admin', a.act === 'ban' ? 'اتحظر من الأدمن' : 'اتفك الحظر عنه');
    if (a.act === 'ban' && typeof a.uid === 'string' && a.uid.length < 64) { this.bans[a.uid] = { name: String(a.name || '').slice(0, 24), at: Date.now() }; await this.ctx.storage.put('bans', this.bans); this.hub.kick(a.uid); }
    else if (a.act === 'unban' && typeof a.uid === 'string') { delete this.bans[a.uid]; await this.ctx.storage.put('bans', this.bans); }
    else if (a.act === 'kick' && typeof a.uid === 'string') this.hub.kick(a.uid);
    else if (a.act === 'clear' && (a.kind === 'reports' || a.kind === 'blocks' || a.kind === 'errors')) { this.logs[a.kind] = []; await this.ctx.storage.put('logs', this.logs); }
    return { ok: true };
  }

  /* مفاتيح الإشعارات (VAPID) بتتولّد أول مرة وبتتخزن جوه الـ Durable Object، من غير أي إعداد يدوي */
  async vapid() {
    let v = await this.ctx.storage.get('vapid');
    if (!v) {
      const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
      const j = await crypto.subtle.exportKey('jwk', kp.privateKey);
      const raw = new Uint8Array(65); raw[0] = 4;
      raw.set(Uint8Array.from(atob(j.x.replace(/-/g, '+').replace(/_/g, '/') + '=='.slice(0, (4 - j.x.length % 4) % 4)), (c) => c.charCodeAt(0)), 1);
      raw.set(Uint8Array.from(atob(j.y.replace(/-/g, '+').replace(/_/g, '/') + '=='.slice(0, (4 - j.y.length % 4) % 4)), (c) => c.charCodeAt(0)), 33);
      v = { publicKey: b64u(raw), privateKey: j.d, subject: 'mailto:zizo.basra@users.noreply.github.com' };
      await this.ctx.storage.put('vapid', v);
    }
    return v;
  }
  async getPublicKey() { return (await this.vapid()).publicKey; }
  async pushTo(uid, data) {
    try {
      const sub = await this.ctx.storage.get('push:' + uid); if (!sub) return;
      const init = await buildPushPayload({ data, options: { ttl: 3600, urgency: 'high' } }, sub, await this.vapid());
      const res = await fetch(sub.endpoint, init);
      if (res.status === 404 || res.status === 410) await this.ctx.storage.delete('push:' + uid);
    } catch (e) { console.warn('push failed', String(e)); this.logEvent('errors', { where: 'push', msg: String(e).slice(0, 300) }); }
  }

  /* حدود الحماية لكل IP: اتصالات متزامنة، رسائل في الدقيقة، وإنشاء غرف */
  ipAllow(ip, kind, limit, windowMs) {
    const now = Date.now(), k = kind + ':' + ip; this.rl = this.rl || new Map();
    let e = this.rl.get(k); if (!e || now - e.t > windowMs) { e = { t: now, n: 0 }; this.rl.set(k, e); }
    if (this.rl.size > 5000) { for (const [kk, v] of this.rl) if (now - v.t > 120000) this.rl.delete(kk); }
    return ++e.n <= limit;
  }
  fetch(request) {
    const ip = (request && request.headers.get('CF-Connecting-IP')) || 'local';
    this.ipConns = this.ipConns || new Map();
    if ((this.ipConns.get(ip) || 0) >= 60 || !this.ipAllow(ip, 'conn', 120, 60000)) return new Response('Too many connections', { status: 429 });
    this.ipConns.set(ip, (this.ipConns.get(ip) || 0) + 1);
    const [client, server] = Object.values(new WebSocketPair());
    server.accept();
    server.ip = ip;
    this.hub.connect(server);
    /* أي خطأ في معالجة رسالة بيتسجّل بدل ما يطلع كخطأ غير معالَج ويوقع الاتصال */
    server.addEventListener('message', (e) => { if (typeof e.data !== 'string' || e.data.length > 4096) { if (typeof e.data !== 'string' || e.data.length > 65536) { try { server.close(1009, 'too big'); } catch (er) { /* تجاهل */ } } return; } if (!this.ipAllow(ip, 'msg', 3000, 60000)) return; try { this.hub.message(server, typeof e.data === 'string' ? e.data : ''); } catch (err) { console.warn('hub.message failed', String(err)); this.logEvent('errors', { where: 'message', msg: String(err && err.stack || err).slice(0, 500) }); } });
    let ended = false;
    const end = () => { if (ended) return; ended = true; this.ipConns.set(ip, Math.max(0, (this.ipConns.get(ip) || 1) - 1)); try { this.hub.close(server); } catch (err) { console.warn('hub.close failed', String(err)); this.logEvent('errors', { where: 'close', msg: String(err && err.stack || err).slice(0, 500) }); } };
    server.addEventListener('close', end);
    server.addEventListener('error', end);
    return new Response(null, { status: 101, webSocket: client });
  }
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/ws') {
      if (request.headers.get('Upgrade') !== 'websocket') return new Response('Expected WebSocket', { status: 426 });
      /* بنقبل الاتصال بس من صفحات الموقع نفسه، عشان محدّش يستخدم السيرفر بتاعك من موقع تاني */
      const origin = request.headers.get('Origin');
      if (origin) { let ok = false; try { ok = new URL(origin).host === new URL(request.url).host; } catch (e) { /* تجاهل */ } if (!ok) return new Response('Forbidden origin', { status: 403 }); }
      return env.HUB.get(env.HUB.idFromName('main')).fetch(request);
    }
    if (pathname === '/config.json') { let push = ''; try { push = await env.HUB.get(env.HUB.idFromName('main')).getPublicKey(); } catch (e) { /* تجاهل */ } return Response.json(Object.assign({ push }, createAccounts(env).config), { headers: { 'cache-control': 'no-cache' } }); }
    if (pathname === '/api/diag') return Response.json(await createAccounts(env).diag(), { headers: { 'cache-control': 'no-store' } });
    if (pathname === '/api/admin') {
      /* لوحة الأدمن: بتتحقق من حساب جوجل المسجّل (التوكن بيتفحص عند Supabase) وإن الإيميل هو إيميل صاحب اللعبة */
      const cfg = createAccounts(env).config;
      const auth = request.headers.get('authorization') || '';
      if (!auth.startsWith('Bearer ') || !cfg.url) return new Response('forbidden', { status: 403 });
      let u = null;
      try { const r = await fetch(cfg.url + '/auth/v1/user', { headers: { apikey: cfg.key, authorization: auth } }); if (r.ok) u = await r.json(); } catch (e) { /* تجاهل */ }
      if (!u || !u.email || u.email.toLowerCase() !== ADMIN_EMAIL || !u.email_confirmed_at) return new Response('forbidden', { status: 403 });
      const stub = env.HUB.get(env.HUB.idFromName('main'));
      const sp = new URL(request.url).searchParams;
      if (sp.get('users')) return Response.json((await stub.adminUsers(sp.get('q') || '', sp.get('off'))) || { total: 0, users: [] }, { headers: { 'cache-control': 'no-store' } });
      if (sp.get('user')) { const pr = await stub.adminUser(sp.get('user')); return pr ? Response.json(pr, { headers: { 'cache-control': 'no-store' } }) : new Response('not found', { status: 404 }); }
      if (request.method === 'POST') { let body = {}; try { body = await request.json(); } catch (e) { /* تجاهل */ } return Response.json(await stub.adminAct(body)); }
      return Response.json(await stub.adminView(), { headers: { 'cache-control': 'no-store' } });
    }
    if (pathname === '/healthz') return new Response('ok', { headers: { 'cache-control': 'no-store' } });
    return env.ASSETS.fetch(request);
  }
};
