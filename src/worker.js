/* Cloudflare Worker: بيقدّم الموقع (الملفات الثابتة) وبيوصّل اللاعبين بالـ Hub عبر WebSocket */
import { DurableObject } from 'cloudflare:workers';
import { createAccounts } from '../accounts.js';
import { createHub } from '../hub.js';

/* كل الغرف واللاعبين في Durable Object واحد، لأن الطابور والدعوات محتاجة حالة مشتركة */
export class Hub extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.hub = createHub(createAccounts(env));
    this.sweeper = setInterval(() => this.hub.sweep(), 10 * 60 * 1000);
  }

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
    if (pathname === '/healthz') return new Response('ok', { headers: { 'cache-control': 'no-store' } });
    return env.ASSETS.fetch(request);
  }
};
