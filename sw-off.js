// 本館を離れた道具の Service Worker を消す。/<道具>/sw.js の要求にこのファイルを返すと、前に開いた端末の古い仕組みがこれに入れ替わり、取っておいた頁と自分を消す
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  const prefix = new URL(self.registration.scope).pathname.split('/')[1] + '-';
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith(prefix)).map((k) => caches.delete(k)))).then(() => self.registration.unregister()));
});
