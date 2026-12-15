/* 가리켜요: 손을 뻗어 하나를 가리키기. 설계 v3 5장.
 * 뼈대는 케이모션 풍선 터뜨리기의 복사본(../balloon/balloon.js): 손끝 인식 · 닿는 범위 · 가만히 있으면 15초 뒤 풍선이 날아가는 규칙을 그대로 쓴다.
 * 겉을 바꿨다: 밝은 하늘과 낮은 들판(움직이는 풍경 들판을 찍은 그림 한 장), 카메라 창 없음, 손이 있는 자리에 큰 손 그림 하나, 순서와 단추는 함께 쓰는 틀(../km/frame.js).
 * 규칙을 바꿨다: 단계 1 풍선 하나가 크게 다섯 번 · 단계 2 풍선 셋 아무거나(세 판) · 단계 3 색이 다른 셋 가운데 말한 색만(다섯 번. 다른 풍선에 닿으면 그 풍선은 살짝 흔들리고 알려 준 풍선이 은은히 밝아진다).
 * 터질 때: 연출이 가장 낮으면 소리 없이 스르르 작아지며 사라진다. 높을 때만 「톡」 소리와 종이 조각.
 * 누르기 방식: 풍선을 손가락으로 누른다. ?fake 확인용: 카메라 없이 SPPoint.hand(x, y) 로 손 자리를 넣는다.
 */
(function () {
  var F = window.SPFrame, opt = F.opt;
  var stage = document.getElementById('stage'), ctx = stage.getContext('2d'), W = 1280, H = 720;
  var bg = new Image(), bgOk = false; bg.onload = function () { bgOk = true; }; bg.src = 'img/field.jpg';
  function fit() { H = Math.max(560, Math.min(1100, Math.round(W * window.innerHeight / Math.max(1, window.innerWidth)))); stage.width = W; stage.height = H; }
  fit(); window.addEventListener('resize', fit);
  var CW = 480, CH = 360, DRIFT = 15, R = 68;      // DRIFT: 이만큼(초) 그대로면 풍선 하나가 조용히 날아가고 다음으로 간다
  var PAL = ['#F26D6D', '#F4B942', '#59B98C', '#4FA3D9', '#A885D8', '#F28B50'];
  var RYB = [{ k: 'red', w: '빨간', c: '#E5483B' }, { k: 'yellow', w: '노란', c: '#F2C230' }, { k: 'blue', w: '파란', c: '#3E7FD6' }];
  var S = { mode: 'touch', phase: 'idle', balloons: [], bits: [], hands: [], lead: -1, ghost: null, popped: 0, wrong: 0, drifted: 0, idle: 0, target: null, round: 0, lost: 0 };

  // ── 소리: 높은 연출에서만 작은 「톡」
  var ac = null; function audio() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (_) { ac = null; } }
  function tok() { if (!ac || opt.senseN < 2 || opt.vol <= 0) return; var t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(620, t); o.frequency.exponentialRampToValueAtTime(240, t + 0.09); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16 * opt.vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.16); }

  // ── 카메라(손끝 · 몸) — 영상은 화면에 띄우지 않는다
  var km = null, kc = null;
  function readHands(f) {
    var out = [];
    if (S.mode === 'body') { if (f.pose) { var ls = f.pose[11], rs = f.pose[12]; if (ls.v > .4 && rs.v > .4) { var mx = (ls.x + rs.x) / 2, my = (ls.y + rs.y) / 2, sw = Math.max(8, Math.hypot(ls.x - rs.x, ls.y - rs.y)), reach = sw * 2.4;
      [15, 16].forEach(function (k, i) { var p = f.pose[k]; if (!p || p.v < .4) return; var rx = Math.max(-1, Math.min(1, (p.x - mx) / reach)), ry = Math.max(-1, Math.min(1, (p.y - my) / reach)); out.push({ x: W / 2 + rx * W * .5, y: H * .55 + ry * H * .55, i: i }); }); } } }
    else if (S.mode === 'hand') f.hands.forEach(function (h, i) { var a = f.actions.hands[i]; if (!a) return; out.push({ x: a.pointer.x / CW * W, y: a.pointer.y / CH * H, i: i }); });
    setHands(out);
  }
  function setHands(list) { if (S.mode === 'touch') return; S.hands = list; if (!list.length) { S.lead = -1; return; } var keep = list.find(function (h) { return h.i === S.lead; }); if (!keep) { keep = list.slice().sort(function (a, b) { return a.y - b.y; })[0]; S.lead = keep.i; } }
  async function camera() {
    S.mode = opt.far ? 'body' : 'hand';
    if (opt.fake) return true;
    try {
      if (!km) { kc = document.createElement('canvas'); kc.width = CW; kc.height = CH;      // 화면에 붙이지 않는다
        km = KMotion.create({ video: document.getElementById('v'), canvas: kc, modes: ['hands', 'pose'], active: ['hands'], numHands: 2, numPoses: 3, ownerLock: true, activity: 'balloon', inferEvery: 1, modelBase: '/kmotion/vendor/models/', rangeButton: false });
        km.onFrame = function (f) { if (!km.mouse) readHands(f); }; }
      km.setActive('hands', S.mode === 'hand'); km.setActive('pose', S.mode === 'body');
      if (!km.running) await km.start();
      return !km.mouse;
    } catch (e) { F.note('camerr', String(e && e.message || e).slice(0, 120)); return false; }
  }
  function stopCamera() { try { if (km && km.running) km.stop(); } catch (_) {} S.hands = []; S.mode = 'touch'; }

  // ── 누르기: 손가락이 닿은 자리가 손이다
  function at(e) { var r = stage.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H, i: 0 }; }
  stage.addEventListener('pointerdown', function (e) { audio(); if (S.mode !== 'touch') return; S.tap = at(e); S.hands = [S.tap]; S.lead = 0; S.pending = S.tap; });      // 톡 누르고 바로 떼도 그 자리를 한 번은 본다
  stage.addEventListener('pointermove', function (e) { if (S.mode !== 'touch' || !S.tap) return; S.tap = at(e); S.hands = [S.tap]; });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { stage.addEventListener(n, function () { if (S.mode !== 'touch') return; S.tap = null; S.hands = []; }); });

  // ── 풍선
  function balloon(x, y, col, r, key) { var b = { x: x, y: H + 140, tx: x, ty: y, col: col, r: r || R, key: key || '', alive: true, ph: Math.random() * 6.28, pop: 0, wob: 0, glow: 0, away: false }; S.balloons.push(b); return b; }
  function pop(b) { if (b.pop) return; b.pop = 0.001; S.popped++; S.idle = 0; F.note('pop', b.key || b.col); tok();
    if (opt.senseN >= 2) for (var i = 0; i < 12; i++) { var an = Math.random() * 6.28, sp = 120 + Math.random() * 220; S.bits.push({ x: b.x, y: b.y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 60, a: 1, c: b.col }); } }
  function update(dt) {
    var live = 0;
    S.balloons.forEach(function (b) {
      if (!b.alive) return;
      b.x += (b.tx - b.x) * Math.min(1, 5 * dt); b.y += (b.ty - b.y) * Math.min(1, (b.away ? 0.9 : 3.2) * dt); b.ph += dt * 1.1; b.wob = Math.max(0, b.wob - dt * 1.4);
      b.glow += ((b.hint ? 1 : 0) - b.glow) * Math.min(1, dt * 2);
      if (b.pop) { b.pop += dt / 0.5; if (b.pop >= 1) b.alive = false; return; }      // 스르르 작아지며 사라진다
      if (b.away) { if (b.y < -b.r - 60) b.alive = false; return; }
      live++;
    });
    if (S.phase === 'play') {
      S.idle += dt;
      if (S.idle >= DRIFT) { S.idle = 0; var d = S.target && S.target.alive && !S.target.pop && !S.target.away ? S.target : S.balloons.find(function (x) { return x.alive && !x.pop && !x.away; }); if (d) { d.away = true; d.ty = -300; S.drifted++; F.note('drift', d.key || d.col); } }
      var hs = S.hands; if (S.pending) { hs = hs.concat([S.pending]); S.pending = null; }
      hs.forEach(function (h) { S.balloons.forEach(function (b) {
        if (!b.alive || b.pop || b.away || b.y > H) return; var bob = Math.sin(b.ph) * 6; if (Math.hypot(h.x - b.x, h.y - (b.y + bob)) >= b.r + 22) { if (b.touching === h.i) b.touching = null; return; }
        if (S.target && b !== S.target) { if (b.touching == null) { b.touching = h.i; b.wob = 1; S.target.hint = true; S.wrong++; F.note('other', b.key); } return; }      // 틀림이 아니다: 살짝 흔들리고, 알려 준 풍선이 은은히 밝아진다
        pop(b); }); });
    }
    S.bits.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.a -= dt * 1.5; }); S.bits = S.bits.filter(function (p) { return p.a > 0; });
    if (S.ghost) { var g = S.ghost; g.t += dt; var k = Math.min(1, g.t / g.dur), e = k * k * (3 - 2 * k); g.x = g.x0 + (g.x1 - g.x0) * e; g.y = g.y0 + (g.y1 - g.y0) * e; }
    S.lost = S.hands.length || S.mode === 'touch' ? 0 : S.lost + dt;
    return live;
  }

  // ── 그리기
  function shade(hex, k) { var n = parseInt(hex.slice(1), 16), r = (n >> 16) * k | 0, g = ((n >> 8) & 255) * k | 0, b = (n & 255) * k | 0; return 'rgb(' + r + ',' + g + ',' + b + ')'; }
  function drawBalloon(b) {
    var bob = Math.sin(b.ph) * 6, sc = b.pop ? Math.max(0, 1 - b.pop) : 1, x = b.x + Math.sin(b.wob * 14) * 9 * b.wob, y = b.y + bob, r = b.r * sc;
    ctx.save(); ctx.globalAlpha = b.pop ? Math.max(0, 1 - b.pop * b.pop) : 1;
    if (b.glow > 0.02) { var gl = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 1.7); gl.addColorStop(0, 'rgba(255,255,255,' + (0.75 * b.glow) + ')'); gl.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, r * 1.7, 0, 6.3); ctx.fill(); }
    if (!b.icon) { ctx.strokeStyle = 'rgba(70,80,90,.55)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y + r); ctx.quadraticCurveTo(x + 8, y + r + 34 * sc, x - 5, y + r + 70 * sc); ctx.stroke(); }
    ctx.shadowColor = 'rgba(31,42,48,.25)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
    var g = ctx.createRadialGradient(x - r * .35, y - r * .4, 4, x, y, r * 1.1); g.addColorStop(0, '#fff'); g.addColorStop(.22, b.col); g.addColorStop(1, shade(b.col, .72)); ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, y, r * .9, r, 0, 0, 6.3); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.fillStyle = shade(b.col, .86); ctx.beginPath(); ctx.moveTo(x - 7 * sc, y + r - 2); ctx.lineTo(x + 7 * sc, y + r - 2); ctx.lineTo(x, y + r + 9 * sc); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // 손 그림: 집게손가락 끝이 가리키는 자리다
  function drawHand(x, y, a) {
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; ctx.lineJoin = ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(31,42,48,.3)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
    ctx.beginPath(); ctx.moveTo(-13, 6); ctx.lineTo(-13, 62); ctx.quadraticCurveTo(-13, 70, -20, 66); ctx.lineTo(-34, 54); ctx.quadraticCurveTo(-44, 50, -40, 62); ctx.lineTo(-22, 96); ctx.quadraticCurveTo(-12, 112, 6, 112); ctx.lineTo(30, 112); ctx.quadraticCurveTo(52, 112, 52, 90); ctx.lineTo(52, 66); ctx.quadraticCurveTo(52, 54, 40, 54); ctx.lineTo(13, 50); ctx.lineTo(13, 6); ctx.quadraticCurveTo(13, -8, 0, -8); ctx.quadraticCurveTo(-13, -8, -13, 6); ctx.closePath();
    ctx.fillStyle = '#FFF6E9'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.strokeStyle = '#2F7F86'; ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, 6.3); ctx.fillStyle = '#2F7F86'; ctx.fill();
    ctx.restore();
  }
  function draw() {
    if (bgOk) { var s = Math.max(W / bg.width, H / bg.height), w = bg.width * s, h = bg.height * s; ctx.drawImage(bg, (W - w) / 2, H - h, w, h); } else { ctx.fillStyle = '#B9C2DE'; ctx.fillRect(0, 0, W, H); }
    S.balloons.forEach(function (b) { if (b.alive) drawBalloon(b); });
    S.bits.forEach(function (p) { ctx.globalAlpha = Math.min(1, p.a); ctx.fillStyle = p.c; ctx.fillRect(p.x - 5, p.y - 3, 10, 6); ctx.globalAlpha = 1; });
    // 위쪽 작은 그림: 지금 알려 준 색
    if (S.target && S.target.alive && S.phase === 'play') { var cx = W / 2, cy = 62; ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.shadowColor = 'rgba(31,42,48,.18)'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(cx, cy, 46, 0, 6.3); ctx.fill(); ctx.restore(); drawBalloon({ x: cx, y: cy - 4, ph: 0, r: 26, col: S.target.col, pop: 0, wob: 0, glow: 0, icon: true }); }
    if (S.ghost) drawHand(S.ghost.x, S.ghost.y, 0.9);
    var lead = S.hands.find(function (h) { return h.i === S.lead; }) || S.hands[0];
    if (lead && S.mode !== 'touch') drawHand(lead.x, lead.y, 1);      // 큰 손 그림 하나가 손을 따라다닌다(누르기에서는 제 손가락이 곧 손이다)
  }

  // ── 한 판
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var clear = function () { return F.until(function () { return !S.balloons.some(function (b) { return b.alive && !b.away && !b.pop; }); }); };
  var sweep = function () { S.balloons.forEach(function (b) { if (b.alive && !b.pop && !b.away) { b.away = true; b.ty = -300; } }); };
  async function demo() {      // 보여 주기: 손 그림이 풍선으로 가서 톡 한다
    S.phase = 'demo'; var b = balloon(W / 2, H * 0.4, PAL[3], R * 1.3); F.say('손을 뻗어 풍선을 톡.'); await F.wait(1.8);
    S.ghost = { x0: W / 2 + 170, y0: H - 40, x1: W / 2 + 8, y1: H * 0.4 + 40, x: W / 2 + 170, y: H - 40, t: 0, dur: 2.2 }; await F.wait(2.3);
    pop(b); await F.wait(0.9); S.ghost = null; S.popped = 0; await F.wait(0.5);
  }
  async function run(o) {
    audio(); if (o.touch) { S.mode = 'touch'; S.hands = []; }
    S.balloons = []; S.bits = []; S.popped = S.wrong = S.drifted = 0; S.target = null; S.round = 0;
    var off = F.each(function (dt) { update(dt); });
    try {
      if (!o.again) await demo();
      var lv = opt.level, ys = function (i) { return H * 0.42 + (i % 2) * 26; };
      if (lv !== 3) F.say('풍선을 톡.', 'guide', { keep: 3 });
      if (lv === 1) for (var i = 0; i < 5; i++) { S.round = i + 1; S.idle = 0; balloon(W / 2 + [0, -190, 170, -90, 120][i], H * 0.42, PAL[i % PAL.length], R * 1.5); S.phase = 'play'; await clear(); S.phase = 'gap'; await F.wait(1.0); }
      else if (lv === 2) for (var r = 0; r < 3; r++) { S.round = r + 1; S.idle = 0; for (var k = 0; k < 3; k++) balloon(W / 2 + (k - 1) * 290, ys(k), PAL[(r * 2 + k) % PAL.length]); S.phase = 'play'; await clear(); S.phase = 'gap'; await F.wait(1.0); }
      else { var order = shuffle([0, 1, 2]).concat(shuffle([0, 1, 2])).slice(0, 5);
        for (var n = 0; n < 5; n++) { S.round = n + 1; S.idle = 0; var cols = shuffle(RYB.slice()), tk = RYB[order[n]], made = cols.map(function (c, k2) { return balloon(W / 2 + (k2 - 1) * 290, ys(k2), c.c, R, c.k); });
          S.target = made[cols.indexOf(tk)]; await F.wait(0.9); F.say(tk.w + ' 풍선.'); S.phase = 'play';
          var t = S.target; await F.until(function () { return !t.alive || t.pop || t.away; }); S.phase = 'gap'; S.target = null; await F.wait(0.6); sweep(); F.cap(''); await F.wait(1.2); } }
    } finally { off(); S.phase = 'end'; sweep(); }
  }
  (function loop() { requestAnimationFrame(loop); if (F.resting) return; if (F.state !== 'play') update(0.016); draw(); })();

  window.SPPoint = {
    S: S, ready: new Promise(function (ok) { if (bg.complete) ok(); else { bg.addEventListener('load', ok); bg.addEventListener('error', ok); } }),
    camera: camera, seen: function () { return S.hands.length > 0; }, stopCamera: stopCamera, run: run,
    hand: function (x, y) { setHands(x == null ? [] : [{ x: x, y: y, i: 0 }]); },      // 확인용
    state: function () { var r = stage.getBoundingClientRect(), cl = function (x, y) { return [Math.round(r.left + x / W * r.width), Math.round(r.top + y / H * r.height)]; };
      var lead = S.hands.find(function (h) { return h.i === S.lead; }) || S.hands[0];
      return { front: F.state, mode: S.mode, phase: S.phase, round: S.round, popped: S.popped, wrong: S.wrong, drifted: S.drifted, target: S.target ? S.target.key : null, W: W, H: H, hand: lead ? [Math.round(lead.x), Math.round(lead.y)] : null,
        balloons: S.balloons.filter(function (b) { return b.alive && !b.pop && !b.away && b.y < H; }).map(function (b) { return { key: b.key, col: b.col, x: Math.round(b.x), y: Math.round(b.y), at: cl(b.x, b.y), target: b === S.target, glow: +b.glow.toFixed(2), wob: +b.wob.toFixed(2) }; }) }; },
  };
})();
