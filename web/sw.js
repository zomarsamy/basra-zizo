const CACHE = '__CACHE__';
const ASSETS = __ASSETS__;
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname === '/healthz') return;
  /* ملفات /a/ ليها hash في اسمها يعني ما بتتغيرش: نقراها من الكاش على طول من غير شبكة */
  if (u.pathname.indexOf('/a/') === 0) {
    e.respondWith(caches.match(r).then((m) => m || fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(r, cp)); } return res; })));
    return;
  }
  /* شبكة أولًا، لكن لو النت بطيء (أكتر من 3 ثواني) نعرض النسخة المحفوظة على طول */
  const net = fetch(r).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(r, copy)); }
    return res;
  });
  const slow = new Promise((resolve) => setTimeout(() => caches.match(r).then((m) => resolve(m || null)), 3000));
  e.respondWith(Promise.race([net.catch(() => null), slow]).then((res) => res || net).catch(() => caches.match(r).then((m) => m || caches.match('/'))));
});

self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data.json(); } catch (x) { /* تجاهل */ }
  e.waitUntil(self.registration.showNotification(d.title || 'بصرة زيزو', { body: d.body || '', icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', data: { url: d.url || '/' }, dir: 'rtl', lang: 'ar' }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
    for (const c of cs) { if ('focus' in c) { c.navigate(url); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
