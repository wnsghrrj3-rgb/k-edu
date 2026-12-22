/* 반 전체 한 판(현황판) — 케이플 코어 위에 얹는 게임 'pad_live'. 코어(kple-core.js)는 고치지 않는다: Kple.register 로 얹을 뿐이다.
 * 화면을 그리지 않는다(칠판은 board.js · 놀이 쪽 겹침 화면은 kple-live.js 가 그린다). 여기는 오가는 것과 판의 흐름만 안다.
 *
 * 오가는 것 (설계 5장 — 코어의 answer · state 에 그대로 싣는다)
 *   태블릿 → 칠판  answer { t:'hi', g, num }            들어올 때(모둠 번호 · 내 번호). 이름은 「3모둠 2번」
 *                  answer { t:'s', score, r }           점수 — 바뀔 때만 · 1초에 한 번을 넘지 않게(마지막 값만)
 *                  answer { t:'done', score, r }        한 판이 끝남과 마지막 점수
 *                  answer { t:'alive', score, r }       살아 있음(10초마다)
 *   칠판 → 태블릿  state  { ph, r, game, goal, len, n, left, rk[], av[] }   단계가 바뀔 때 + 2초마다 + 누가 들어올 때(늦은 입장)
 *                  ph = wait(기다림) · count(셋 둘 하나) · run(달림) · end(끝)   left = 「몇 초 남음」(받은 때부터 센다)
 *                  rk[모둠-1] = 지금 등수(사람 없는 모둠은 0) · av[모둠-1] = 모둠 평균
 * 코어의 규칙: def.host / def.join 본문에서는 sendState / answer 를 부르지 않는다(구독 전이다). 여기서는 구독됐다는 신호(SUBSCRIBED)를 받은 뒤에만 보낸다. */
(function (g) {
  if (g.PadLive) return;
  var GAME = 'pad_live';
  /* 시간 값은 이 한 곳 */
  var T = { TICK: 2000,      // 칠판이 단계를 다시 알리는 간격
            REPORT: 1000,    // 점수 보고는 이 간격보다 잦지 않게
            ALIVE: 10000,    // 살아 있음
            LATE: 5000,      // 달리기가 시작되고 이만큼 지나 들어온 아이는 그 판 모둠 평균의 나누는 수에 넣지 않는다(점수는 보탠다)
            STALE: 25000,    // 이만큼 소식이 없으면 점이 흐려진다(점수는 남는다)
            COUNT: 3,        // 셋 · 둘 · 하나(초)
            GRACE: 2500,     // 끝난 뒤 이만큼은 마지막 점수를 받는다
            RESYNC: 150,     // 여럿이 한꺼번에 들어올 때 다시 알림을 한 번으로 모은다
            PULSE: 200,      // 칠판이 시간을 살피는 간격
            OVER: 1.25,      // 결승선을 넘은 배가 더 나아갈 수 있는 끝(결승 점수의 몇 배)
            MAXN: 8, MAXNUM: 6 };
  var clock = { now: function () { return g.Date.now(); }, later: function (f, ms) { return g.setTimeout(f, ms); }, every: function (f, ms) { return g.setInterval(f, ms); }, stop: function (id) { g.clearTimeout(id); g.clearInterval(id); } };
  /* 모둠 빛깔 여덟(칠판의 깃발 · 태블릿 맨 위 띠가 같이 쓴다) */
  var COLORS = ['#e8523f', '#f08a24', '#f2c21b', '#4fb848', '#17a79a', '#3f8fe0', '#8a5bd6', '#e668a6'];
  var nameOf = function (grp, num) { return grp + '모둠 ' + num + '번'; };
  var parseName = function (s) { var m = /^(\d+)모둠 (\d+)번/.exec(String(s || '')); return m ? { g: +m[1], num: +m[2] } : null; };
  var clampN = function (n) { n = Math.round(+n) || 7; return Math.max(2, Math.min(T.MAXN, n)); };
  var num = function (v) { v = Number(v); return isFinite(v) ? Math.max(0, Math.min(1e7, v)) : 0; };
  var r1 = function (v) { return Math.round(v * 10) / 10; };

  /* ── 칠판 쪽 ─────────────────────────────────────────────────────────
   * config = { game(놀이 열쇠), goal(결승 점수), len(초), n(모둠 수), view:{ ready(), phase(S), change() } }
   * ctx.live = { S, start(), stop(), again({game,goal,len,n}), groups(), order(), total(), top(k), people(), close() } */
  function hostDef(ctx) {
    var cfg = ctx.config || {}, view = cfg.view || {};
    var S = { ph: 'wait', r: 1, game: cfg.game || '', goal: Math.max(1, +cfg.goal || 100), len: Math.max(1, +cfg.len || 60), n: clampN(cfg.n), members: {}, cross: [], up: false, goAt: 0, endAt: 0, grace: 0, endedAt: 0 };
    var pulse = null, soonT = null, sentAt = 0;
    function say(k, a) { if (typeof view[k] === 'function') { try { view[k](a); } catch (e) { console.error('[pad_live] 화면', e); } } }
    function member(name, make) {
      var m = S.members[name];
      if (!m && make) { var p = parseName(name); if (!p || p.g < 1 || p.g > S.n || p.num < 1) return null; m = S.members[name] = { name: name, g: p.g, num: p.num, score: 0, done: false, seen: clock.now(), gone: false, late: S.ph === 'run' && clock.now() - (S.endAt - S.len * 1000) > T.LATE }; }
      return m;
    }
    function people() { return Object.keys(S.members).map(function (k) { return S.members[k]; }); }
    /** 모둠마다: 사람 수 · 살아 있는 수 · 합 · 평균 · 결승까지 온 몫(0~) · 결승선을 넘은 차례(없으면 -1) · 등수(사람 없으면 0) */
    function groups() {
      var now = clock.now(), out = [], i;
      for (i = 1; i <= S.n; i++) out.push({ g: i, count: 0, live: 0, div: 0, sum: 0, avg: 0, frac: 0, crossed: S.cross.indexOf(i), place: 0, list: [] });
      /* 평균의 나누는 수 = 지금 이 판을 하고 있는 사람: 나간 자리 · 꺼진 태블릿은 점수를 낸 적이 있을 때만, 늦게 온 아이는 빼고(점수는 합에 보탠다) */
      people().forEach(function (m) { var G = out[m.g - 1]; if (!G) return; var here = !m.gone && now - m.seen < T.STALE; if (!here && !m.score) return; G.count++; G.sum += m.score; G.list.push(m); if (here) G.live++; if (!m.late) G.div++; });
      out.forEach(function (G) { G.avg = G.count ? G.sum / (G.div || G.count) : 0; G.frac = G.avg / S.goal; G.list.sort(function (a, b) { return a.num - b.num; }); });
      order(out).forEach(function (G, k) { G.place = k + 1; });
      return out;
    }
    /** 들어온 차례: 결승선을 넘은 모둠이 넘은 차례대로, 그 뒤는 평균이 높은 차례. 사람 없는 모둠은 뺀다. */
    function order(G) {
      return (G || groups()).filter(function (x) { return x.count > 0; }).sort(function (a, b) {
        if (a.crossed >= 0 || b.crossed >= 0) { if (a.crossed < 0) return 1; if (b.crossed < 0) return -1; return a.crossed - b.crossed; }
        return b.avg - a.avg || a.g - b.g;
      });
    }
    function total() { return people().reduce(function (s, m) { return s + m.score; }, 0); }
    /** 점수 높은 k 명(0점은 넣지 않는다). 낮은 쪽은 어디에도 내주지 않는다. */
    function top(k) { return people().filter(function (m) { return m.score > 0; }).sort(function (a, b) { return b.score - a.score || a.g - b.g || a.num - b.num; }).slice(0, k || 5).map(function (m) { return { name: m.name, g: m.g, num: m.num, score: m.score }; }); }
    function left() { var now = clock.now(); if (S.ph === 'count') return Math.max(0, (S.goAt - now) / 1000); if (S.ph === 'run') return Math.max(0, (S.endAt - now) / 1000); return 0; }
    function send() {
      if (!S.up) return;
      var G = groups(); sentAt = clock.now();
      ctx.sendState({ ph: S.ph, r: S.r, game: S.game, goal: S.goal, len: S.len, n: S.n, left: Math.round(left() * 100) / 100, rk: G.map(function (x) { return x.place; }), av: G.map(function (x) { return r1(x.avg); }) });
    }
    function soon() { if (soonT) return; soonT = clock.later(function () { soonT = null; send(); }, T.RESYNC); }
    function phase(ph) { S.ph = ph; send(); say('phase', S); }
    function crossing() { groups().forEach(function (G) { if (G.count && G.avg >= S.goal && S.cross.indexOf(G.g) < 0) S.cross.push(G.g); }); }
    function run() { S.endAt = clock.now() + S.len * 1000; phase('run'); }
    function end() { if (S.ph === 'end') return; S.endedAt = clock.now(); S.grace = S.endedAt + T.GRACE; phase('end'); }
    function allDone() { var now = clock.now(), here = people().filter(function (m) { return !m.gone && now - m.seen < T.STALE; }); return here.length > 0 && here.every(function (m) { return m.done; }); }
    function beat() { var now = clock.now(); if (S.ph === 'count' && now >= S.goAt) run(); else if (S.ph === 'run' && (now >= S.endAt || allDone())) end(); }
    /** 시간을 살핀다: 셋 둘 하나가 끝났나 · 한 판이 끝났나 · 단계를 다시 알릴 때(2초)가 됐나. 타이머가 부르고, 칠판 화면도 장면마다 부른다(타이머가 밀려도 판이 늦지 않게) */
    function pump() { beat(); if (S.up && clock.now() - sentAt >= T.TICK) send(); }

    ctx.on('status', function (st) {
      if (st !== 'SUBSCRIBED') { S.up = false; say('link', false); return; }
      var first = !pulse; S.up = true;
      if (first) pulse = clock.every(pump, T.PULSE);
      send(); say(first ? 'ready' : 'link', true);
    });
    ctx.on('join', function (p) { var m = member(p.name, true); if (m) { m.seen = clock.now(); m.gone = false; } soon(); say('change'); });
    ctx.on('bye', function (p) { var m = member(p.name, false); if (m) m.gone = true; say('change'); });
    ctx.on('answer', function (p) {
      var m = member(p.name, true); if (!m) return;
      m.seen = clock.now(); m.gone = false;
      if (p.t === 'hi') { var gg = Math.round(+p.g), nn = Math.round(+p.num); if (gg >= 1 && gg <= S.n && nn >= 1) { m.g = gg; m.num = nn; } }
      else if ((p.t === 's' || p.t === 'done' || p.t === 'alive') && p.r === S.r && (S.ph === 'run' || (S.ph === 'end' && clock.now() <= S.grace))) {
        m.score = Math.max(m.score, num(p.score));          // 한 판 안에서는 점수가 내려가지 않는다(화면을 새로 열어도 받은 점수는 남는다)
        if (p.t === 'done') m.done = true;
        if (S.ph === 'run') crossing();
      }
      say('change');
    });

    ctx.live = {
      S: S, T: T, groups: groups, order: order, total: total, top: top, people: people, left: left, pump: pump,
      /** 「시작」 → 셋 · 둘 · 하나 → 달림 */
      start: function () { if (S.ph !== 'wait') return false; people().forEach(function (m) { m.score = 0; m.done = false; m.late = false; }); S.cross = []; S.goAt = clock.now() + T.COUNT * 1000; phase('count'); return true; },
      /** 「그만」 */
      stop: function () { if (S.ph === 'run' || S.ph === 'count') end(); },
      /** 「한 판 더」(방은 그대로). 놀이 · 길이 · 모둠 수를 바꿔서 다시 기다림으로 */
      again: function (o) { o = o || {}; S.r++; if (o.game) S.game = o.game; if (o.goal) S.goal = Math.max(1, +o.goal); if (o.len) S.len = Math.max(1, +o.len); if (o.n) S.n = clampN(o.n);
        Object.keys(S.members).forEach(function (k) { var m = S.members[k]; if (m.g > S.n || m.gone || clock.now() - m.seen >= T.STALE) delete S.members[k]; else { m.score = 0; m.done = false; m.late = false; } });   /* 나간 자리는 판이 바뀔 때 비운다 */ S.cross = []; phase('wait'); },
      close: function () { clock.stop(pulse); clock.stop(soonT); pulse = soonT = null; S.up = false; ctx.close(); }
    };
  }

  /* ── 태블릿 쪽 ───────────────────────────────────────────────────────
   * PadLive.tablet(방코드, 모둠, 번호, hooks, { uid }) → { report(점수), done(점수), leave(), close(), L }
   * hooks = { state(s) · wait(s) · count({left}) · start({left,len}) · time({left,len}) · end({score, played}) · rank({place, gap, n}) · link(붙었나) · name(이름) } */
  var pending = null;
  function joinDef(ctx) { var f = pending; pending = null; if (f) f(ctx); }
  function tablet(code, grp, me, hooks, opt) {
    hooks = hooks || {}; opt = opt || {};
    var L = { r: 0, ph: null, score: 0, sent: null, sentDone: false, done: false, started: 0, ended: 0, lastSend: -1e12, up: false, said: false, state: null, endAt: 0, goAt: 0 };
    var ctx = null, sendT = null, goT = null, aliveT = null;
    function h(k, a) { if (typeof hooks[k] === 'function') { try { hooks[k](a); } catch (e) { console.error('[pad_live] 화면', e); } } }
    function flush() {
      sendT = null; if (!L.up) return;
      if (L.sent === null && !L.score && !L.done) return;                                // 아직 낸 점수가 없으면(막 들어왔을 때) 0점을 따로 알리지 않는다
      if (L.done ? (L.sentDone && L.sent === L.score) : L.sent === L.score) return;      // 바뀐 것이 없으면 안 보낸다
      L.lastSend = clock.now(); L.sent = L.score; if (L.done) L.sentDone = true;
      ctx.answer({ t: L.done ? 'done' : 's', score: L.score, r: L.r });
    }
    /** 1초에 한 번을 넘지 않게 — 넘치면 기다렸다가 그때의 마지막 값만 보낸다 */
    function push() { if (!L.up || sendT) return; var wait = L.lastSend + T.REPORT - clock.now(); if (wait <= 0) flush(); else sendT = clock.later(flush, wait); }
    function go() { clock.stop(goT); goT = null; if (L.started === L.r) return; L.started = L.r; var len = (L.state && L.state.len) || 60; if (!L.endAt) L.endAt = clock.now() + len * 1000; h('start', { left: Math.max(0, (L.endAt - clock.now()) / 1000), len: len }); }
    function finish() { if (L.ended === L.r) return; L.ended = L.r; var played = L.started === L.r; if (played && !L.done) { L.done = true; push(); } h('end', { score: L.score, played: played }); }
    function rank(s) { var rk = s.rk || [], av = s.av || [], place = rk[grp - 1] || 0, gap = 0, i; if (place > 1) for (i = 0; i < rk.length; i++) if (rk[i] === place - 1) gap = Math.max(0, r1((av[i] || 0) - (av[grp - 1] || 0)));
      return { place: place, gap: gap, n: rk.filter(function (x) { return x > 0; }).length, avg: av[grp - 1] || 0, ph: s.ph }; }
    function onState(s) {
      L.state = s; L.up = true; h('state', s);
      if (!L.said) { L.said = true; setTimeout(function () { ctx.answer({ t: 'hi', g: grp, num: me }); }, 200 + Math.random() * 2300); }   /* 한꺼번에 들어올 때 1초에 몰리지 않게 흩는다(Supabase 무료 한도 1초 100개) */
      var fresh = s.r !== L.r;
      if (fresh) { L.r = s.r; L.score = 0; L.sent = null; L.done = false; L.sentDone = false; L.endAt = 0; clock.stop(goT); goT = null; clock.stop(sendT); sendT = null; }
      var prev = fresh ? null : L.ph; L.ph = s.ph;
      if (s.ph === 'wait') { if (prev !== 'wait') h('wait', s); }
      else if (s.ph === 'count') { if (L.started !== L.r && !goT) { var ms = Math.max(0, s.left * 1000); L.goAt = clock.now() + ms; L.endAt = L.goAt + s.len * 1000; goT = clock.later(go, ms); h('count', { left: s.left }); } }
      else if (s.ph === 'run') { L.endAt = clock.now() + s.left * 1000; if (L.started !== L.r) go(); h('time', { left: s.left, len: s.len }); }
      else if (s.ph === 'end') finish();
      h('rank', rank(s));
    }
    pending = function (c) {
      ctx = c;
      c.on('state', onState);
      c.on('name', function (e) { h('name', e.name); });
      c.on('status', function (st) { if (st === 'SUBSCRIBED') { L.said = false; L.up = true; h('link', true); push(); } else { L.up = false; h('link', false); } });
    };
    ctx = g.Kple.join(code, nameOf(grp, me), { game: GAME, uid: opt.uid });
    aliveT = clock.every(function () { if (!L.up || !L.said || clock.now() - L.lastSend < T.REPORT) return; L.lastSend = clock.now(); L.sent = L.score; ctx.answer({ t: 'alive', score: L.score, r: L.r }); }, T.ALIVE);
    return {
      L: L, ctx: ctx, name: function () { return ctx.name; },
      /** 점수가 바뀔 때. 달리는 중이 아니면 버린다 */
      report: function (score) { if (L.started !== L.r || L.done || L.ph === 'end') return; L.score = num(score); push(); },
      /** 한 판이 끝났을 때 */
      done: function (score) { if (L.started !== L.r || L.done) return; if (score != null) L.score = num(score); L.done = true; L.ended = L.r; push(); h('end', { score: L.score, played: true, early: true }); },
      leave: function () { clock.stop(aliveT); clock.stop(sendT); clock.stop(goT); try { ctx.leave(); } catch (e) {} },
      close: function () { clock.stop(aliveT); clock.stop(sendT); clock.stop(goT); try { ctx.close(); } catch (e) {} }
    };
  }

  g.PadLive = { GAME: GAME, T: T, COLORS: COLORS, nameOf: nameOf, parseName: parseName, clampN: clampN,
    /** 방을 연다(칠판). 돌려주는 ctx.roomCode = 방코드 · ctx.live = 칠판이 부르는 것 */
    host: function (config, roomCode) { return g.Kple.host(GAME, { config: config, roomCode: roomCode }); },
    tablet: tablet };
  if (g.Kple) g.Kple.register(GAME, { host: hostDef, join: joinDef });
  else console.error('[pad_live] 케이플 코어가 먼저 실려야 해요');
})(typeof window !== 'undefined' ? window : globalThis);
