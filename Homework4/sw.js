// (술)자리 서비스 워커: '만나자!' 알림만 맡는다. 파일을 캐시하지 않는다 (늘 최신 화면).
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data ? e.data.text() : '' }; }
  const title = d.title || '(술)자리';
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || '친구가 만나재요! 지금 자리에 앉아 있어요',
    tag: d.tag || 'suljari-meet',
    renotify: true,
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    data: { open: d.open || '' },
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const open = e.notification.data?.open || '';
  const want = open.startsWith(self.registration.scope) ? open : self.registration.scope; // 이 앱 밖의 주소는 열지 않는다
  e.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const same = list.find((c) => c.url.startsWith(self.registration.scope));
    if (same) { await same.focus(); return; }
    await self.clients.openWindow(want);
  })());
});
