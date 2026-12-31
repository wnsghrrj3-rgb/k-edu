/* 학교 업무 앱 — 설치용 서비스 워커. 화면은 늘 서버에서 새로 받고(오래된 화면이 남지 않게), 받을 수 없을 때만 알려 준다. */
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(function () {
    return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>연결 확인</title><body style="font-family:sans-serif;padding:40px;line-height:1.7"><h1 style="font-size:22px">인터넷 연결을 확인해 주세요</h1><p>연결되면 이 화면을 새로 고치면 됩니다.</p></body>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }));
});
/* 메신저 알림을 누르면 그 대화를 연다(bell.js 가 앱이 열려 있는 동안 띄운 알림). */
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || '/school/msg/';
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(function (L) {
    for (var i = 0; i < L.length; i++) if (L[i].url.indexOf('/school/msg/') > 0) return L[i].focus().then(function (c) { return c.navigate ? c.navigate(url) : c; });
    return self.clients.openWindow(url);
  }));
});
