/* ملف انتقالي: نسخ قديمة من الموقع (عالقة في كاش الموبايل) كانت بتطلب الملف ده. بنمسح الكاش والـ service worker ونعمل تحديث مرة واحدة. */
(function () {
  try {
    if (sessionStorage.getItem('bz-heal')) return;
    sessionStorage.setItem('bz-heal', '1');
  } catch (e) { /* تجاهل */ }
  var jobs = [];
  if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); }));
  if (window.caches) jobs.push(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }));
  Promise.all(jobs).catch(function () {}).then(function () { location.reload(); });
})();
