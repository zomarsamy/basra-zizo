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
    this.usage = {}; this.logs = { reports: [], blocks: [] }; this.bans = {};
    ctx.blockConcurrencyWhile(async () => {
      this.usage = (await ctx.storage.get('usage')) || {};
      this.logs = (await ctx.storage.get('logs')) || this.logs;
      this.bans = (await ctx.storage.get('bans')) || {};
    });
    this.acc = createAccounts(env);
    this.hub = createHub(this.acc, {
      count: (k) => this.count(k),
      isBanned: (uid) => !!this.bans[uid],
      logEvent: (kind, rec) => this.logEvent(kind, rec),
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
  getUsage() { return this.usage; }
  logEvent(kind, rec) {
    const a = this.logs[kind] = this.logs[kind] || [];
    a.unshift(Object.assign({ at: Date.now() }, rec)); if (a.length > 200) a.length = 200;
    this.ctx.storage.put('logs', this.logs);
  }
  async adminView() { return { usage: this.usage, live: this.hub.snapshot(), db: await this.acc.adminStats(), reports: this.logs.reports || [], blocks: this.logs.blocks || [], errors: this.logs.errors || [], bans: Object.entries(this.bans).map(([uid, b]) => Object.assign({ uid }, b)), at: Date.now() }; }
  /* أفعال الأدمن: حظر/فك حظر حساب، طرد فوري، مسح البلاغات */
  async adminAct(a) {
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

  fetch() {
    const [client, server] = Object.values(new WebSocketPair());
    server.accept();
    this.hub.connect(server);
    /* أي خطأ في معالجة رسالة بيتسجّل بدل ما يطلع كخطأ غير معالَج ويوقع الاتصال */
    server.addEventListener('message', (e) => { try { this.hub.message(server, typeof e.data === 'string' ? e.data : ''); } catch (err) { console.warn('hub.message failed', String(err)); this.logEvent('errors', { where: 'message', msg: String(err && err.stack || err).slice(0, 500) }); } });
    const end = () => { try { this.hub.close(server); } catch (err) { console.warn('hub.close failed', String(err)); this.logEvent('errors', { where: 'close', msg: String(err && err.stack || err).slice(0, 500) }); } };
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
      if (request.method === 'POST') { let body = {}; try { body = await request.json(); } catch (e) { /* تجاهل */ } return Response.json(await stub.adminAct(body)); }
      return Response.json(await stub.adminView(), { headers: { 'cache-control': 'no-store' } });
    }
    if (pathname === '/healthz') return new Response('ok', { headers: { 'cache-control': 'no-store' } });
    return env.ASSETS.fetch(request);
  }
};
