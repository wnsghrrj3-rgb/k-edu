/* 반 전체 한 판 — 가짜 태블릿들(시험용). 칠판을 ?fake=28 로 열었을 때만 실린다: 창 안의 가짜 방(fakebus.js)에 스스로 점수를 올리는 태블릿 28대를 붙인다.
 * 사진 찍기 · 눈으로 보기 · 검수에 쓴다. 진짜 방(Supabase)에는 아무것도 보내지 않는다. 오가는 것은 진짜와 같은 층(PadLive.tablet)으로 보낸다. */
(function (g) {
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /** 가짜 태블릿 count 대를 모둠 n 개에 고르게 앉힌다. 돌려주는 것 = { bots, stop() } */
  function fill(bus, code, o) {
    var R = rng(o.seed || 7), n = o.n, bots = [], gf = [], i;
    for (i = 0; i < n; i++) gf.push(.5 + R() * .75);                         // 모둠마다 빠르기가 다르다
    for (i = 0; i < o.count; i++) (function (k) {
      var grp = k % n + 1, me = Math.floor(k / n) + 1, skill = gf[grp - 1] * (.7 + R() * .6), bot = { grp: grp, me: me, score: 0, want: 0, t: null, tab: null };
      g.setTimeout(function () {
        bot.tab = bus.shadow(function () { return g.PadLive.tablet(code, grp, me, {
          start: function (a) { var goal = bot.tab.L.state.goal || 100, len = bot.tab.L.state.len || 60, unit = goal >= 60 ? 10 : 1, rate = goal * skill * 1.02 / len, last = Date.now();
            clearInterval(bot.t); bot.score = 0; bot.want = 0;
            bot.t = g.setInterval(function () { var now = Date.now(); bot.want += rate * (now - last) / 1000 * (.4 + R() * 1.2); last = now; var s = Math.floor(bot.want / unit) * unit; if (s !== bot.score) { bot.score = s; bot.tab.report(s); } }, 350 + Math.floor(R() * 300)); },
          end: function () { clearInterval(bot.t); bot.t = null; }
        }, { uid: 'FAKE' + k }); });
      }, 80 + k * 45);
      bots.push(bot);
    })(i);
    return { bots: bots, stop: function () { bots.forEach(function (b) { clearInterval(b.t); if (b.tab) b.tab.close(); }); } };
  }
  g.PadFake = { fill: fill };
})(window);
