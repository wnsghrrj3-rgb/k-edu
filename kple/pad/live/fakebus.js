/* 반 전체 한 판 — 가짜 방(시험용). 진짜 Supabase 대신 쓰는 가짜 채널 버스다. 진짜 케이플 코어(kple-core.js)가 이 위에서 그대로 돈다.
 * 평소 화면은 이 파일을 싣지 않는다. 싣는 때는 셋뿐이다:
 *   ① 화면 없는 시험(kple/pad/tests/live.test.mjs) · 초당 메시지 세기(tools/flow.mjs)
 *   ② 칠판의 ?fake=28 (창 안에서 가짜 태블릿 28대가 점수를 올린다 — 사진 찍기 · 눈으로 보기)
 *   ③ 로컬에서 창 여럿으로 돌려 보기(live/tools/local_room.mjs — 창 사이는 BroadcastChannel 로 잇는다)
 * 코어가 쓰는 것만 흉내 낸다: db.channel(이름).on('broadcast', {event}, fn) · send · subscribe(fn) · unsubscribe · db.removeChannel.
 * 진짜와 같게 지키는 것: 자기가 보낸 것은 자기에게 안 온다 · 구독(SUBSCRIBED)하기 전에 보낸 것은 아무도 못 받는다(early 로 센다). */
(function (g) {
  if (g.PadFakeBus) return;
  /** 창 하나 안의 버스. opt = { latency(ms), timer(fn, ms) — 가짜 시계를 쓰려면 준다, onSend(payload, 받는 수) } */
  function create(opt) {
    opt = opt || {};
    var lat = opt.latency == null ? 20 : opt.latency, timer = opt.timer || function (f, ms) { return g.setTimeout(f, ms); };
    var rooms = {}, stats = { sent: 0, delivered: 0, early: 0 }, bus = { stats: stats, onSend: opt.onSend || null, rooms: rooms };
    function client() {
      var db = {
        channel: function (name) {
          var ch = { name: name, joined: false, dead: false, cbs: [], statusCb: null };
          ch.on = function (type, f, cb) { if (type === 'broadcast') ch.cbs.push({ event: f && f.event, cb: cb }); return ch; };
          ch.send = function (m) {
            if (!ch.joined) { stats.early++; return Promise.resolve('error'); }
            var list = (rooms[name] || []).filter(function (o) { return o !== ch && o.joined; }), raw = JSON.stringify(m.payload);
            stats.sent++; stats.delivered += list.length; if (bus.onSend) bus.onSend(m.payload, list.length, ch);
            timer(function () { list.forEach(function (o) { if (!o.joined) return; o.cbs.forEach(function (c) { if (c.event === m.event) { try { c.cb({ event: m.event, payload: JSON.parse(raw) }); } catch (e) { console.error('[가짜 방]', e); } } }); }); }, lat);   // 메시지 하나에 타이머 하나(받는 기기마다 따로 걸면 가짜 태블릿 28대에서 타이머가 밀린다)
            return Promise.resolve('ok');
          };
          ch.subscribe = function (cb) { ch.statusCb = cb; timer(function () { if (ch.dead) return; ch.joined = true; (rooms[name] = rooms[name] || []).push(ch); if (cb) cb('SUBSCRIBED'); }, lat); return ch; };
          ch.unsubscribe = function () { ch.dead = true; ch.joined = false; var l = rooms[name] || [], i = l.indexOf(ch); if (i >= 0) l.splice(i, 1); return Promise.resolve('ok'); };
          /* 시험이 쓰는 것: 끊김(아무것도 못 받고 못 보낸다) → 다시 붙음(코어가 SUBSCRIBED 를 다시 받아 join 을 다시 쏜다) */
          ch.drop = function () { ch.joined = false; var l = rooms[name] || [], i = l.indexOf(ch); if (i >= 0) l.splice(i, 1); if (ch.statusCb) ch.statusCb('CHANNEL_ERROR'); };
          ch.back = function () { if (ch.dead || ch.joined) return; ch.joined = true; (rooms[name] = rooms[name] || []).push(ch); if (ch.statusCb) ch.statusCb('SUBSCRIBED'); };
          db.last = ch; return ch;
        },
        removeChannel: function (ch) { if (ch && ch.unsubscribe) ch.unsubscribe(); },
        auth: { getSession: function () { return Promise.resolve({ data: { session: null } }); } }
      };
      return db;
    }
    bus.client = client;
    /** fn 을 도는 동안만 getKeduDb 가 가짜 방을 돌려주게 한다(코어는 host()/join() 안에서 곧바로 db 를 집는다). */
    bus.shadow = function (fn, db) { var had = Object.prototype.hasOwnProperty.call(g, 'getKeduDb'), real = g.getKeduDb, c = db || client(); g.getKeduDb = function () { return c; }; try { return fn(c); } finally { if (had || real) g.getKeduDb = real; else { try { delete g.getKeduDb; } catch (e) { g.getKeduDb = undefined; } } } };
    return bus;
  }
  /** 창 사이를 잇는 가짜 방(같은 브라우저 · 같은 주소의 창끼리). window.supabase 자리에 앉는다 — 로컬에서 진짜 화면 여럿을 돌려 볼 때만. */
  function installAcrossWindows() {
    function client() {
      return {
        channel: function (name) {
          var bc = new BroadcastChannel('padfake:' + name), ch = { cbs: [], joined: false };
          bc.onmessage = function (e) { if (!ch.joined) return; var m = e.data; ch.cbs.forEach(function (c) { if (c.event === m.event) c.cb({ event: m.event, payload: m.payload }); }); };
          ch.on = function (type, f, cb) { if (type === 'broadcast') ch.cbs.push({ event: f && f.event, cb: cb }); return ch; };
          ch.send = function (m) { if (!ch.joined) { g.__padFakeEarly = (g.__padFakeEarly || 0) + 1; return Promise.resolve('error'); } g.__padFakeSent = (g.__padFakeSent || 0) + 1; bc.postMessage({ event: m.event, payload: m.payload }); return Promise.resolve('ok'); };
          ch.subscribe = function (cb) { g.setTimeout(function () { ch.joined = true; if (cb) cb('SUBSCRIBED'); }, 30); return ch; };
          ch.unsubscribe = function () { ch.joined = false; try { bc.close(); } catch (e) {} return Promise.resolve('ok'); };
          return ch;
        },
        removeChannel: function (ch) { if (ch && ch.unsubscribe) ch.unsubscribe(); },
        auth: { getSession: function () { return Promise.resolve({ data: { session: null } }); } }
      };
    }
    var one = null; g.supabase = { createClient: function () { return one || (one = client()); } }; g.__padFakeSupabase = true;
  }
  g.PadFakeBus = { create: create, installAcrossWindows: installAcrossWindows };
})(typeof window !== 'undefined' ? window : globalThis);
