// IndexedDB 읽기와 쓰기. 묶음(sets), 사진(photos), 설정·진행·초안(kv)을 한 DB 에 둔다.
// 서버로 보내는 요청은 없다. builtin.json 은 같은 폴더 안 파일이다.
(function () {
  var DB_NAME = 'kedu-special';
  var DB_VER = 1;
  var dbPromise = null;

  var DEFAULT_SETTINGS = { view: 'both', speak: 'tap', motion: false, theme: 'default' };

  function open() {
    if (!dbPromise) {
      dbPromise = new Promise(function (resolve, reject) {
        var req = indexedDB.open(DB_NAME, DB_VER);
        req.onupgradeneeded = function () {
          var db = req.result;
          if (!db.objectStoreNames.contains('sets')) db.createObjectStore('sets', { keyPath: 'id' });
          if (!db.objectStoreNames.contains('photos')) db.createObjectStore('photos');
          if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
        };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
      });
    }
    return dbPromise;
  }

  // fn(store) 가 요청을 돌려주면 그 결과를, 트랜잭션이 끝난 뒤 돌려준다.
  function run(storeName, mode, fn) {
    return open().then(function (db) {
      return new Promise(function (resolve, reject) {
        var t = db.transaction(storeName, mode);
        var out;
        var r = fn(t.objectStore(storeName));
        if (r) r.onsuccess = function () { out = r.result; };
        t.oncomplete = function () { resolve(out); };
        t.onerror = function () { reject(t.error); };
        t.onabort = function () { reject(t.error); };
      });
    });
  }

  function get(s, k) { return run(s, 'readonly', function (st) { return st.get(k); }); }
  function all(s) { return run(s, 'readonly', function (st) { return st.getAll(); }); }
  function keys(s) { return run(s, 'readonly', function (st) { return st.getAllKeys(); }); }
  function del(s, k) { return run(s, 'readwrite', function (st) { return st.delete(k); }); }
  function putKV(k, v) { return run('kv', 'readwrite', function (st) { return st.put(v, k); }); }
  function putSet(set) { return run('sets', 'readwrite', function (st) { return st.put(set); }); }

  function uid(prefix) {
    return prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  // 기본 묶음은 열 때마다 builtin.json 의 것으로 맞춘다(고칠 수 없으므로 덮어써도 된다).
  var readyPromise = null;
  function ready() {
    if (!readyPromise) {
      readyPromise = fetch('data/builtin.json', { cache: 'no-cache' })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (list) {
          return Promise.all(list.map(function (s) {
            s.builtin = true;
            s.updated = 0;
            return putSet(s);
          }));
        })
        .catch(function () { /* 연결이 없어도 이미 넣어 둔 묶음으로 동작 */ })
        .then(function () { return open(); });
    }
    return readyPromise;
  }

  // ---- 설정 ----
  var channel = ('BroadcastChannel' in window) ? new BroadcastChannel('kedu-special') : null;

  function getSettings() {
    return get('kv', 'settings').then(function (s) {
      return Object.assign({}, DEFAULT_SETTINGS, s || {});
    });
  }
  function saveSettings(s) {
    return putKV('settings', s).then(function () {
      if (channel) channel.postMessage({ type: 'settings', settings: s });
    });
  }
  function onSettings(cb) {
    if (channel) channel.addEventListener('message', function (e) {
      if (e.data && e.data.type === 'settings') cb(Object.assign({}, DEFAULT_SETTINGS, e.data.settings));
    });
  }

  // ---- 사진 ----
  var urlCache = {};
  function putPhoto(blob) {
    var key = uid('p');
    return run('photos', 'readwrite', function (st) { return st.put(blob, key); }).then(function () { return key; });
  }
  function photoURL(key) {
    if (!key) return Promise.resolve(null);
    if (urlCache[key]) return Promise.resolve(urlCache[key]);
    return get('photos', key).then(function (blob) {
      if (!blob) return null;
      urlCache[key] = URL.createObjectURL(blob);
      return urlCache[key];
    });
  }
  // 어느 묶음이나 초안에서도 쓰지 않는 사진을 지운다.
  function gcPhotos() {
    return Promise.all([all('sets'), get('kv', 'draft'), keys('photos')]).then(function (r) {
      var used = {};
      r[0].concat(r[1] ? [r[1]] : []).forEach(function (s) {
        (s.cards || []).forEach(function (c) { if (c.photo) used[c.photo] = true; });
      });
      return Promise.all(r[2].filter(function (k) { return !used[k]; }).map(function (k) { return del('photos', k); }));
    });
  }

  // ---- 묶음 ----
  function listSets() {
    return ready().then(function () { return all('sets'); }).then(function (list) {
      // 기본 묶음 먼저, 그다음 최근에 고친 것부터
      return list.sort(function (a, b) {
        if (!!b.builtin !== !!a.builtin) return a.builtin ? -1 : 1;
        return (b.updated || 0) - (a.updated || 0);
      });
    });
  }
  function getSet(id) { return ready().then(function () { return get('sets', id); }); }
  function saveSet(set) {
    set.updated = Date.now();
    return putSet(set);
  }
  function deleteSet(id) {
    return del('sets', id).then(function () { return del('kv', 'progress:' + id); }).then(gcPhotos);
  }

  window.Store = {
    ready: ready,
    uid: uid,
    getSettings: getSettings,
    saveSettings: saveSettings,
    onSettings: onSettings,
    putPhoto: putPhoto,
    photoURL: photoURL,
    gcPhotos: gcPhotos,
    listSets: listSets,
    getSet: getSet,
    saveSet: saveSet,
    deleteSet: deleteSet,
    getKV: function (k) { return get('kv', k); },
    putKV: putKV,
    delKV: function (k) { return del('kv', k); },
    DEFAULT_SETTINGS: DEFAULT_SETTINGS
  };
})();
