// 인터넷이 끊겨도 화면이 열리도록 폴더 안 파일을 기기에 담아 둔다.
// 연결되어 있으면 늘 새것을 먼저 받아 보여 주고(올린 판이 바로 보이게), 끊겼거나 3초 넘게 늦으면 담아 둔 것을 보여 준다.
var CACHE = 'kedu-special-v12';
var SLOW_MS = 3000;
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
  // 브라우저의 옛 사본을 거치지 않고 새로 받아 담는다
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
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
      var net = fetch(req, { cache: 'no-cache' }).then(function (res) {
        if (res && res.ok) c.put(key, res.clone());
        return res;
      });
      if (!hit) return net;
      // 새것이 오면 새것, 끊겼거나 너무 늦으면 담아 둔 것
      return new Promise(function (resolve) {
        var done = false;
        var t = setTimeout(function () { if (!done) { done = true; resolve(hit); } }, SLOW_MS);
        net.then(function (res) {
          if (done) return;
          done = true; clearTimeout(t);
          resolve(res && res.ok ? res : hit);
        }, function () {
          if (done) return;
          done = true; clearTimeout(t);
          resolve(hit);
        });
      });
    });
  }));
});
