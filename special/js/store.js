// IndexedDB 읽기와 쓰기. 묶음(sets), 사진(photos), 프로필·진행·초안(kv)을 한 DB 에 둔다.
// 서버로 보내는 요청은 없다. builtin.json 은 같은 폴더 안 파일이다.
//
// kv 열쇠
//   profiles                    [{ id, name, view, speak, motion, theme }]
//   currentProfile              지금 고른 프로필 id
//   progress:<프로필>:<묶음>      일과표 진행 { ver, order, done, changed }
//   draft                       만들기 화면의 초안
//   settings, progress:<묶음>    1차 판의 기기당 설정·진행 → 처음 열 때 '기본' 프로필로 옮긴다
(function () {
  var DB_NAME = 'kedu-special';
  var DB_VER = 1;
  var dbPromise = null;

  // 프로필 하나가 가지는 설정. 3차에서 영역별 설정이 더해졌다(없는 값은 이 기본값으로 채운다).
  var DEFAULT_SETTINGS = {
    view: 'both', speak: 'tap', motion: false, theme: 'default',
    // 마음: 기분 카드 수(2·4·6), 2·4 일 때 보일 기분, 몸과 주변 버튼, 아이 표정 사진 { 기분: 사진 열쇠 }
    moodCount: 6, moodCards: ['good', 'okay', 'upset', 'angry'], bodyCards: false, moodPhotos: {},
    // 진정 방법: 고른 카드 id, 교사가 더한 카드, 기본 카드의 사진 바꾸기 { 카드: 사진 열쇠 }
    calmCards: [], calmCustom: [], calmPhotos: {},
    // 고르기 · 쉬기 · 생각 · 몸
    choiceCount: 3, restMotion: true, restScene: 'water', restSpeed: 'slow', restDim: false, matchCount: 3,
    moveRange: 'mid', moveSensitivity: 'mid', moveMirror: false
  };
  var SETTING_KEYS = Object.keys(DEFAULT_SETTINGS);
  var KINDS = ['steps', 'schedule', 'story', 'choice', 'social'];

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

  function pickSettings(o) {
    var s = {};
    SETTING_KEYS.forEach(function (k) {
      var v = (o && o[k] != null) ? o[k] : DEFAULT_SETTINGS[k];
      s[k] = (v && typeof v === 'object') ? JSON.parse(JSON.stringify(v)) : v;
    });
    return s;
  }

  // 1차 판의 기기당 설정과 진행을 '기본' 프로필로 옮긴다. 이미 프로필이 있으면 아무것도 안 한다.
  function migrate() {
    return get('kv', 'profiles').then(function (ps) {
      if (ps && ps.length) return;
      return Promise.all([get('kv', 'settings'), keys('kv')]).then(function (r) {
        var base = Object.assign({ id: 'default', name: '기본' }, pickSettings(r[0]));
        var jobs = [];
        r[1].forEach(function (k) {
          if (typeof k === 'string' && /^progress:[^:]+$/.test(k)) {
            jobs.push(get('kv', k).then(function (v) {
              return putKV('progress:default:' + k.slice('progress:'.length), v);
            }).then(function () { return del('kv', k); }));
          }
        });
        // 옛 'settings' 는 지우지 않고 남겨 둔다(되돌릴 때 쓸 수 있게)
        return Promise.all(jobs).then(function () {
          return putKV('profiles', [base]);
        }).then(function () { return putKV('currentProfile', 'default'); });
      });
    });
  }

  // 기본 묶음은 열 때마다 builtin.json 의 것으로 맞춘다(고칠 수 없으므로 덮어써도 된다).
  var readyPromise = null;
  function ready() {
    if (!readyPromise) {
      readyPromise = fetch('data/builtin.json', { cache: 'no-cache' })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (list) {
          return Promise.all(list.map(function (s, i) {
            s.builtin = true;
            s.updated = 0;
            s.order = i; // 기본 묶음은 파일에 적힌 차례대로 보인다
            return putSet(s);
          }));
        })
        .catch(function () { /* 연결이 없어도 이미 넣어 둔 묶음으로 동작 */ })
        .then(migrate)
        .then(function () { return open(); });
    }
    return readyPromise;
  }

  // ---- 프로필 ----
  var channel = ('BroadcastChannel' in window) ? new BroadcastChannel('kedu-special') : null;
  function tell(msg) { if (channel) channel.postMessage(msg); }

  function listProfiles() {
    return ready().then(function () { return get('kv', 'profiles'); }).then(function (ps) { return ps || []; });
  }
  function currentProfile() {
    return Promise.all([listProfiles(), get('kv', 'currentProfile')]).then(function (r) {
      var ps = r[0];
      return ps.find(function (p) { return p.id === r[1]; }) || ps[0];
    });
  }
  function setCurrentProfile(id) {
    return putKV('currentProfile', id).then(function () { tell({ type: 'profile', id: id }); });
  }
  function updateProfile(id, patch) {
    return listProfiles().then(function (ps) {
      var p = ps.find(function (x) { return x.id === id; });
      if (!p) return null;
      Object.assign(p, patch);
      return putKV('profiles', ps).then(function () { return p; });
    });
  }
  function addProfile(name) {
    return listProfiles().then(function (ps) {
      var p = Object.assign({ id: uid('pf'), name: name }, DEFAULT_SETTINGS);
      ps.push(p);
      return putKV('profiles', ps).then(function () { return p; });
    });
  }
  function deleteProfile(id) {
    return Promise.all([listProfiles(), get('kv', 'currentProfile'), keys('kv')]).then(function (r) {
      var ps = r[0].filter(function (p) { return p.id !== id; });
      if (!ps.length) return null; // 마지막 하나는 지우지 않는다
      var jobs = [putKV('profiles', ps)];
      r[2].forEach(function (k) {
        if (typeof k === 'string' && k.indexOf('progress:' + id + ':') === 0) jobs.push(del('kv', k));
      });
      if (r[1] === id) jobs.push(setCurrentProfile(ps[0].id));
      return Promise.all(jobs).then(function () { return ps[0]; });
    });
  }

  // 아이 화면이 쓰는 설정 = 지금 프로필의 설정
  function getSettings() {
    return currentProfile().then(function (p) { return Object.assign(pickSettings(p), { profile: p.id, name: p.name }); });
  }
  function saveSettings(s) {
    return currentProfile().then(function (p) {
      var patch = {};
      SETTING_KEYS.forEach(function (k) { if (s[k] !== undefined) patch[k] = s[k]; });
      return updateProfile(p.id, patch);
    }).then(function (p) {
      tell({ type: 'settings', settings: Object.assign(pickSettings(p), { profile: p.id, name: p.name }) });
    });
  }
  function onSettings(cb) {
    if (channel) channel.addEventListener('message', function (e) {
      if (e.data && e.data.type === 'settings') cb(Object.assign({}, DEFAULT_SETTINGS, e.data.settings));
    });
  }
  function onProfile(cb) {
    if (channel) channel.addEventListener('message', function (e) {
      if (e.data && e.data.type === 'profile') cb(e.data.id);
    });
  }
  // 일과표 진행은 프로필마다 따로
  function progressKey(setId) {
    return currentProfile().then(function (p) { return 'progress:' + p.id + ':' + setId; });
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
    return Promise.all([all('sets'), get('kv', 'draft'), keys('photos'), get('kv', 'profiles')]).then(function (r) {
      var used = {};
      r[0].concat(r[1] ? [r[1]] : []).forEach(function (s) {
        (s.cards || []).forEach(function (c) { if (c.photo) used[c.photo] = true; });
        // 사회 상황 연습은 장면(nodes)에 사진이 있을 수 있다
        Object.keys(s.nodes || {}).forEach(function (n) { if (s.nodes[n].photo) used[s.nodes[n].photo] = true; });
      });
      // 프로필의 표정 사진 · 진정 방법 사진
      (r[3] || []).forEach(function (p) {
        Object.keys(p.moodPhotos || {}).forEach(function (k) { used[p.moodPhotos[k]] = true; });
        Object.keys(p.calmPhotos || {}).forEach(function (k) { used[p.calmPhotos[k]] = true; });
        (p.calmCustom || []).forEach(function (c) { if (c.photo) used[c.photo] = true; });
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
        if (a.builtin) return (a.order || 0) - (b.order || 0);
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
    return del('sets', id).then(function () { return keys('kv'); }).then(function (ks) {
      // 모든 프로필의 진행을 같이 지운다
      return Promise.all(ks.filter(function (k) {
        return typeof k === 'string' && /^progress:/.test(k) && k.slice(-(id.length + 1)) === ':' + id;
      }).map(function (k) { return del('kv', k); }));
    }).then(gcPhotos);
  }

  // ---- 파일로 내보내기와 가져오기 ----
  var FORMAT = 'kedu-special-set';

  function blobToDataURL(blob) {
    return new Promise(function (resolve, reject) {
      var fr = new FileReader();
      fr.onload = function () { resolve(fr.result); };
      fr.onerror = function () { reject(fr.error); };
      fr.readAsDataURL(blob);
    });
  }
  // data: 주소를 Blob 으로(네트워크를 거치지 않게 직접 푼다)
  function dataURLToBlob(url) {
    var m = /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=\s]+)$/.exec(url || '');
    if (!m) return null;
    var bin = atob(m[2].replace(/\s/g, ''));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: m[1] });
  }

  // 묶음 하나를 파일에 담을 꼴로. withPhotos 가 false 면 사진을 빼고(카드의 photo 를 비움).
  function exportSet(id, withPhotos) {
    return getSet(id).then(function (set) {
      if (!set) throw new Error('없는 묶음');
      var s = JSON.parse(JSON.stringify(set));
      delete s.updated;
      delete s.order;
      s.builtin = false;
      var photos = {};
      // 사회 상황 연습은 cards 대신 nodes(장면)를 가진다
      var items = (s.cards || []).concat(s.nodes ? Object.keys(s.nodes).map(function (k) { return s.nodes[k]; }) : []);
      return Promise.all(items.map(function (c) {
        if (!c.photo) return null;
        if (!withPhotos) { c.photo = null; return null; }
        return get('photos', c.photo).then(function (b) {
          if (!b) { c.photo = null; return null; }
          return blobToDataURL(b).then(function (u) { photos[c.photo] = u; });
        });
      })).then(function () {
        return { format: FORMAT, version: 1, exported: new Date().toISOString(), set: s, photos: photos };
      });
    });
  }

  function cleanText(v, max) { return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B-\u001F]/g, '').slice(0, max); }

  // 파일에서 읽은 것을 묶음으로 넣는다. 같은 id 가 있으면 새 id 의 복사본으로.
  function importData(obj) {
    var src = obj && obj.set;
    var isSocial = src && src.kind === 'social';
    var okShape = isSocial ? validNodes(src) : (src && Array.isArray(src.cards) && src.cards.length);
    if (!obj || obj.format !== FORMAT || !src || KINDS.indexOf(src.kind) < 0 || !okShape) {
      return Promise.reject(new Error('케이에듀 묶음 파일이 아닙니다.'));
    }
    var photos = (obj.photos && typeof obj.photos === 'object') ? obj.photos : {};
    var known = window.symbolInfo || function () { return true; };
    var srcId = /^[A-Za-z0-9_-]{1,60}$/.test(String(src.id || '')) ? String(src.id) : '';
    return ready().then(function () { return srcId ? get('sets', srcId) : null; }).then(function (existing) {
      var set = {
        id: (!srcId || existing) ? uid('set') : srcId,
        kind: src.kind,
        title: cleanText(src.title, 60).trim() || '가져온 묶음',
        builtin: false,
        cards: []
      };
      if (existing) set.title += ' (복사)';
      if (set.kind === 'choice') {
        set.question = cleanText(src.question || src.title, 60).trim() || set.title;
        set.noneCard = src.noneCard !== false;
      }
      if (isSocial) return importNodes(src, set, photos, known);
      var seen = {};
      var i = 0;
      function nextCard() {
        if (i >= src.cards.length || i >= 200) return Promise.resolve();
        var c = src.cards[i++] || {};
        var id = /^[A-Za-z0-9_-]{1,40}$/.test(String(c.id || '')) && !seen[c.id] ? String(c.id) : uid('c');
        seen[id] = true;
        var card = {
          id: id,
          text: cleanText(c.text, 200),
          symbol: (typeof c.symbol === 'string' && known(c.symbol)) ? c.symbol : null,
          photo: null
        };
        var blob = c.photo ? dataURLToBlob(photos[c.photo]) : null;
        var p = blob ? putPhoto(blob).then(function (k) { card.photo = k; }) : Promise.resolve();
        return p.then(function () { set.cards.push(card); return nextCard(); });
      }
      return nextCard().then(function () { return saveSet(set); }).then(function () { return set; });
    });
  }

  // 사회 상황 연습 파일 검사: 시작 장면이 있고, 모든 갈래가 있는 장면을 가리킨다
  function validNodes(src) {
    var n = src.nodes;
    if (!n || typeof n !== 'object' || Array.isArray(n)) return false;
    var ids = Object.keys(n);
    if (!ids.length || ids.length > 60 || !n[src.start]) return false;
    return ids.every(function (k) {
      var x = n[k];
      if (!x || typeof x !== 'object' || !/^[A-Za-z0-9_-]{1,40}$/.test(k)) return false;
      if (x.next != null && !n[x.next]) return false;
      if (x.choices != null) {
        if (!Array.isArray(x.choices) || x.choices.length > 6) return false;
        if (!x.choices.every(function (c) { return c && n[c.next]; })) return false;
      }
      return true;
    });
  }
  function importNodes(src, set, photos, known) {
    delete set.cards;
    set.start = String(src.start);
    set.nodes = {};
    var ids = Object.keys(src.nodes), i = 0;
    function nextNode() {
      if (i >= ids.length) return Promise.resolve();
      var k = ids[i++], x = src.nodes[k];
      var node = {
        text: cleanText(x.text, 200),
        symbol: (typeof x.symbol === 'string' && known(x.symbol)) ? x.symbol : null,
        photo: null
      };
      if (Array.isArray(x.choices) && x.choices.length) {
        node.choices = x.choices.map(function (c) { return { text: cleanText(c.text, 60), next: String(c.next) }; });
      } else if (x.next != null) node.next = String(x.next);
      set.nodes[k] = node;
      var blob = x.photo ? dataURLToBlob(photos[x.photo]) : null;
      return (blob ? putPhoto(blob).then(function (key) { node.photo = key; }) : Promise.resolve()).then(nextNode);
    }
    return nextNode().then(function () { return saveSet(set); }).then(function () { return set; });
  }

  window.Store = {
    ready: ready,
    uid: uid,
    KINDS: KINDS,
    getSettings: getSettings,
    saveSettings: saveSettings,
    onSettings: onSettings,
    onProfile: onProfile,
    listProfiles: listProfiles,
    currentProfile: currentProfile,
    setCurrentProfile: setCurrentProfile,
    updateProfile: updateProfile,
    addProfile: addProfile,
    deleteProfile: deleteProfile,
    progressKey: progressKey,
    putPhoto: putPhoto,
    photoURL: photoURL,
    gcPhotos: gcPhotos,
    listSets: listSets,
    getSet: getSet,
    saveSet: saveSet,
    deleteSet: deleteSet,
    exportSet: exportSet,
    importData: importData,
    getKV: function (k) { return ready().then(function () { return get('kv', k); }); },
    putKV: putKV,
    delKV: function (k) { return del('kv', k); },
    DEFAULT_SETTINGS: DEFAULT_SETTINGS
  };
})();
