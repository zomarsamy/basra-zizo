/* Cloudflare Worker: بيقدّم الموقع (الملفات الثابتة) وبيوصّل اللاعبين بالـ Hub عبر WebSocket */
import { DurableObject } from 'cloudflare:workers';
import { createAccounts } from '../accounts.js';
import { createHub } from '../hub.js';

/* كل الغرف واللاعبين في Durable Object واحد، لأن الطابور والدعوات محتاجة حالة مشتركة */
export class Hub extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.usage = {};
    ctx.blockConcurrencyWhile(async () => { this.usage = (await ctx.storage.get('usage')) || {}; });
    this.hub = createHub(createAccounts(env), { count: (k) => this.count(k) });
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

  fetch() {
    const [client, server] = Object.values(new WebSocketPair());
    server.accept();
    this.hub.connect(server);
    server.addEventListener('message', (e) => this.hub.message(server, typeof e.data === 'string' ? e.data : ''));
    const end = () => this.hub.close(server);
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
    if (pathname === '/config.json') return Response.json(createAccounts(env).config, { headers: { 'cache-control': 'no-cache' } });
    if (pathname === '/api/diag') return Response.json(await createAccounts(env).diag(), { headers: { 'cache-control': 'no-store' } });
    if (pathname === '/api/usage') return Response.json(await env.HUB.get(env.HUB.idFromName('main')).getUsage(), { headers: { 'cache-control': 'no-store' } });
    if (pathname === '/healthz') return new Response('ok', { headers: { 'cache-control': 'no-store' } });
    return env.ASSETS.fetch(request);
  }
};
