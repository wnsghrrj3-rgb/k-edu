// 인터넷이 끊겨도 화면이 열리도록 폴더 안 파일을 기기에 담아 둔다.
// 먼저 담아 둔 것을 보여 주고, 연결되어 있으면 뒤에서 새것으로 바꿔 둔다.
var CACHE = 'kedu-special-v10';
// 기본 그림 목록은 js/symbols.js 한 곳에서 가져온다
self.window = self;
importScripts('js/symbols.js');
var FILES = [
  './', 'index.html', 'steps.html', 'schedule.html', 'make.html', 'print.html', 'story.html', 'rest.html', 'profiles.html',
  'feelings.html', 'calm.html', 'choice.html', 'social.html', 'match.html', 'sort.html',
  'js/rest.js', 'js/rest-sound.js', 'js/think.js',
  'css/special.css',
  'js/store.js', 'js/speak.js', 'js/symbols.js', 'js/ui.js', 'js/stepper.js', 'js/areas.js',
  'js/cards.js', 'js/pick.js', 'js/pf-mind.js', 'js/pf-more.js',
  'data/builtin.json'
].concat(self.SYMBOLS.map(function (s) { return 'img/symbols/' + s.name + '.svg'; }));

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('kedu-special-') === 0 && k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  var url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  // ?id=… 가 붙어도 같은 파일로 담고 꺼낸다
  var key = url.origin + url.pathname;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(key).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok) c.put(key, res.clone());
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    });
  }));
});
