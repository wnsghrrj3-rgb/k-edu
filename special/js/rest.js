// 감각 휴식: 목표도 끝도 없는 화면. 캔버스로 그린다.
// 지키는 것: 갑자기 나타나거나 빨라지는 것 없음 · 모든 변화는 1초 이상 · 채도 낮은 색 · 번쩍임·점수·모으기·단계 없음.
// 기기 '동작 줄이기'나 프로필 '쉬는 화면 움직임 끔'이면 정지 그림과 느린 색 변화만.
(function () {
  var cv = document.getElementById('restCanvas');
  var ctx = cv.getContext('2d');
  var W = 0, H = 0, DPR = 1;
  var reduce = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;

  var SPEED = { slow: 1, slower: 0.45, stop: 0 };
  var st = {
    scene: 'water', speedName: 'slow', speed: 1, speedTarget: 1, dim: false,
    still: false, raf: 0, stillTimer: 0, last: 0, t: 0
  };

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  // 0 → 1 로 천천히(1.2초) 나타나고, life 끝 2초 동안 천천히 사라지는 투명도
  function lifeAlpha(age, life, fadeIn) {
    fadeIn = fadeIn || 1.2;
    var a = clamp(age / fadeIn, 0, 1);
    if (life) a *= clamp((life - age) / 2, 0, 1);
    return a;
  }

  // ---------------- 장면: 물결 ----------------
  var water = {
    ripples: [],
    init: function () { this.ripples = []; },
    tap: function (x, y) { if (this.ripples.length < 20) this.ripples.push({ x: x, y: y, age: 0 }); },
    update: function (dt) {
      for (var i = this.ripples.length - 1; i >= 0; i--) {
        var r = this.ripples[i];
        r.age += dt;
        if (r.age > 10) this.ripples.splice(i, 1);
      }
    },
    draw: function (t) {
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#A9BCC6');
      g.addColorStop(1, '#8BA2AE');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      // 잔잔한 물결 선(아주 천천히 흐름)
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255,255,255,0.13)';
      for (var i = 0; i < 6; i++) {
        var y0 = H * (0.15 + i * 0.14);
        ctx.beginPath();
        for (var x = 0; x <= W; x += 16) {
          var y = y0 + Math.sin(x * 0.012 + t * 0.25 + i * 1.7) * 7;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      // 누른 자리의 잔물결: 천천히 퍼지며 천천히 사라짐
      ctx.lineWidth = 3;
      for (var j = 0; j < this.ripples.length; j++) {
        var r = this.ripples[j];
        var a = lifeAlpha(r.age, 10) * 0.42;
        for (var k = 0; k < 3; k++) {
          var rad = 10 + r.age * 26 - k * 24;
          if (rad <= 2) continue;
          ctx.strokeStyle = 'rgba(255,255,255,' + (a * (1 - k * 0.25)).toFixed(3) + ')';
          ctx.beginPath();
          ctx.ellipse(r.x, r.y, rad, rad * 0.62, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    },
    still: function () {
      this.ripples = [{ x: W * 0.35, y: H * 0.45, age: 3 }, { x: W * 0.68, y: H * 0.62, age: 5 }];
    },
    count: function () { return this.ripples.length; }
  };

  // ---------------- 장면: 물고기 ----------------
  var FISH_COLORS = ['#C9AE92', '#A9B6C6', '#B7C2A6', '#C3B0B7', '#B9B39C', '#9FB5B4'];
  var fish = {
    list: [],
    init: function () {
      this.list = [];
      for (var i = 0; i < 6; i++) {
        this.list.push({
          x: rnd(W * 0.15, W * 0.85), y: rnd(H * 0.2, H * 0.75),
          a: rnd(0, Math.PI * 2), v: 16, vt: 16, turn: 0, wander: rnd(2, 6),
          goal: null, size: rnd(22, 34) * (Math.min(W, H) / 600 + 0.4), color: FISH_COLORS[i]
        });
      }
    },
    tap: function (x, y) {
      // 누른 자리에서 가장 가까운 물고기 한 마리가 천천히 다가온다
      var best = null, bd = 1e9;
      this.list.forEach(function (f) { var d = Math.hypot(f.x - x, f.y - y); if (d < bd) { bd = d; best = f; } });
      if (best) best.goal = { x: x, y: y };
    },
    update: function (dt) {
      var self = this;
      this.list.forEach(function (f) {
        var desired = f.a;
        if (f.goal) {
          var dx = f.goal.x - f.x, dy = f.goal.y - f.y, d = Math.hypot(dx, dy);
          desired = Math.atan2(dy, dx);
          f.vt = d > 80 ? 38 : Math.max(8, d / 80 * 38);
          if (d < 24) { f.goal = null; f.vt = 14; }
        } else {
          f.wander -= dt;
          if (f.wander <= 0) { f.turn = rnd(-0.5, 0.5); f.wander = rnd(3, 7); }
          desired = f.a + f.turn;
          // 가장자리에서는 가운데로 천천히 돌아선다
          var m = 70;
          if (f.x < m || f.x > W - m || f.y < m || f.y > H - m) desired = Math.atan2(H / 2 - f.y, W / 2 - f.x);
          f.vt = 16;
        }
        var diff = Math.atan2(Math.sin(desired - f.a), Math.cos(desired - f.a));
        f.a += clamp(diff, -0.7 * dt, 0.7 * dt);       // 천천히 돌기
        f.v += clamp(f.vt - f.v, -8 * dt, 8 * dt);     // 천천히 빨라지고 느려지기
        f.x += Math.cos(f.a) * f.v * dt;
        f.y += Math.sin(f.a) * f.v * dt;
        f.x = clamp(f.x, 10, W - 10);
        f.y = clamp(f.y, 10, H - 10);
      });
      void self;
    },
    draw: function (t) {
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#9CB4B3');
      g.addColorStop(1, '#7F9997');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#A9A68F';
      ctx.fillRect(0, H * 0.9, W, H * 0.1);
      // 물풀: 아주 천천히 흔들림
      ctx.strokeStyle = '#7E9A86';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      for (var i = 0; i < 5; i++) {
        var bx = W * (0.1 + i * 0.2);
        ctx.beginPath();
        ctx.moveTo(bx, H * 0.92);
        ctx.quadraticCurveTo(bx + Math.sin(t * 0.35 + i) * 10, H * 0.78, bx + Math.sin(t * 0.35 + i + 1) * 14, H * (0.62 + (i % 2) * 0.06));
        ctx.stroke();
      }
      // 물고기: 몸통과 꼬리만(눈 없음)
      this.list.forEach(function (f) {
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.a);
        var s = f.size, wag = Math.sin(t * 2 + f.size) * 0.12;
        ctx.fillStyle = f.color;
        ctx.strokeStyle = 'rgba(60,72,80,0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-s * 0.85, 0);
        ctx.lineTo(-s * 1.45, -s * (0.45 + wag));
        ctx.lineTo(-s * 1.45, s * (0.45 - wag));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, 0, s, s * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
    },
    still: function () { if (!this.list.length) this.init(); },
    count: function () { return this.list.length; }
  };

  // ---------------- 장면: 빗방울(창문) ----------------
  var rain = {
    drops: [], spawn: 0, lights: [],
    init: function () {
      this.drops = [];
      this.spawn = 0;
      this.lights = [];
      for (var i = 0; i < 7; i++) {
        this.lights.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(40, 110) * (Math.min(W, H) / 700 + 0.5), c: i % 2 ? '216,207,192' : '192,204,214', p: rnd(0, 6) });
      }
      for (var k = 0; k < 18; k++) this.add(rnd(0, W), rnd(0, H), rnd(3, 7.5), rnd(1.5, 8));
    },
    add: function (x, y, r, age) {
      if (this.drops.length >= 80) return;
      r *= Math.max(1, Math.min(W, H) / 420);
      this.drops.push({ x: x, y: y, r: r, age: age || 0, sit: rnd(4, 14), vy: 0, slide: false, life: rnd(35, 55), trail: [] });
    },
    tap: function (x, y) { this.add(x, y, 8, 0); },
    update: function (dt) {
      this.spawn += dt * 0.7;
      while (this.spawn >= 1) { this.spawn -= 1; this.add(rnd(0, W), rnd(0, H * 0.9), rnd(3, 8), 0); }
      for (var i = this.drops.length - 1; i >= 0; i--) {
        var d = this.drops[i];
        d.age += dt;
        if (!d.slide && d.age > d.sit && d.r > 6) d.slide = true;
        if (d.slide) {
          var target = 14 + d.r * 4;
          d.vy += clamp(target - d.vy, 0, 5 * dt);    // 천천히 빨라짐(1초 넘게)
          var oy = d.y;
          d.y += d.vy * dt;
          d.x += Math.sin(d.y * 0.05) * 0.15;
          if (Math.floor(oy / 7) !== Math.floor(d.y / 7)) {
            d.trail.push({ x: d.x, y: d.y - d.r * 0.4, age: 0 });
            if (d.trail.length > 30) d.trail.shift();
          }
        }
        for (var k = d.trail.length - 1; k >= 0; k--) { d.trail[k].age += dt; if (d.trail[k].age > 5) d.trail.splice(k, 1); }
        // 화면 아래로 나가거나, 오래 맺혀 있던 방울은 2초 동안 천천히 사라진다
        if (d.y - d.r > H + 4 || (!d.slide && d.age > d.life)) this.drops.splice(i, 1);
      }
    },
    draw: function (t) {
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#B4BEC7');
      g.addColorStop(1, '#95A2AD');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      // 창밖의 흐린 불빛(아주 천천히 밝기만 바뀜)
      this.lights.forEach(function (l) {
        var a = 0.13 + Math.sin(t * 0.12 + l.p) * 0.04;
        var rg = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
        rg.addColorStop(0, 'rgba(' + l.c + ',' + a.toFixed(3) + ')');
        rg.addColorStop(1, 'rgba(' + l.c + ',0)');
        ctx.fillStyle = rg;
        ctx.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
      });
      for (var i = 0; i < this.drops.length; i++) {
        var d = this.drops[i];
        var a = lifeAlpha(d.age, d.slide ? 0 : d.life);
        for (var k = 0; k < d.trail.length; k++) {
          var p = d.trail[k];
          ctx.fillStyle = 'rgba(232,238,242,' + (a * 0.35 * (1 - p.age / 5)).toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(1, d.r * 0.32), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = 'rgba(232,238,242,' + (a * 0.55).toFixed(3) + ')';
        ctx.strokeStyle = 'rgba(88,104,118,' + (a * 0.4).toFixed(3) + ')';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(d.x, d.y, d.r, d.r * 1.12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,' + (a * 0.5).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(d.x - d.r * 0.3, d.y - d.r * 0.35, d.r * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    still: function () { if (!this.lights.length) this.init(); this.drops.forEach(function (d) { d.age = 6; d.slide = false; d.trail = []; }); },
    count: function () { return this.drops.length + this.drops.reduce(function (n, d) { return n + d.trail.length; }, 0); }
  };

  // ---------------- 장면: 모래 ----------------
  var sand = {
    tex: null, groove: null, gctx: null, down: false, lx: 0, ly: 0, fillAcc: 0, idle: 0,
    init: function () {
      this.tex = document.createElement('canvas');
      this.tex.width = cv.width; this.tex.height = cv.height;
      var x = this.tex.getContext('2d');
      x.scale(DPR, DPR);
      x.fillStyle = '#CDBFA6';
      x.fillRect(0, 0, W, H);
      var n = Math.round(W * H / 60);
      for (var i = 0; i < n; i++) {
        x.fillStyle = i % 3 === 0 ? 'rgba(180,165,138,0.55)' : (i % 3 === 1 ? 'rgba(220,210,190,0.6)' : 'rgba(160,148,124,0.35)');
        x.fillRect(Math.random() * W, Math.random() * H, 1.4, 1.4);
      }
      this.groove = document.createElement('canvas');
      this.groove.width = cv.width; this.groove.height = cv.height;
      this.gctx = this.groove.getContext('2d');
      this.gctx.scale(DPR, DPR);
      this.gctx.lineCap = 'round';
      this.gctx.lineJoin = 'round';
      this.idle = 0;
    },
    line: function (x0, y0, x1, y1) {
      var g = this.gctx;
      g.globalCompositeOperation = 'source-over';
      g.strokeStyle = 'rgba(150,134,108,0.55)';
      g.lineWidth = 24;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      g.strokeStyle = 'rgba(122,108,86,0.35)';
      g.lineWidth = 10;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      this.idle = 0;
    },
    tap: function (x, y) { this.down = true; this.lx = x; this.ly = y; this.line(x, y, x + 0.1, y); },
    move: function (x, y) { if (!this.down) return; this.line(this.lx, this.ly, x, y); this.lx = x; this.ly = y; },
    up: function () { this.down = false; },
    update: function (dt) {
      // 지나간 자리는 10초쯤에 걸쳐 천천히 메워진다
      this.fillAcc += dt;
      this.idle += dt;
      if (this.fillAcc >= 0.25) {
        var g = this.gctx;
        g.globalCompositeOperation = 'destination-out';
        g.fillStyle = 'rgba(0,0,0,' + (1 - Math.exp(-this.fillAcc / 4)).toFixed(4) + ')';
        g.fillRect(0, 0, W, H);
        g.globalCompositeOperation = 'source-over';
        this.fillAcc = 0;
      }
      // 거의 다 메워진 뒤 남는 아주 옅은 자국은 지운다(눈에 보이지 않는 정도)
      if (this.idle > 24) { this.gctx.clearRect(0, 0, W, H); this.idle = -1e9; }
    },
    draw: function () {
      ctx.drawImage(this.tex, 0, 0, W, H);
      ctx.drawImage(this.groove, 0, 0, W, H);
    },
    still: function () {
      if (!this.tex) this.init();
      this.gctx.clearRect(0, 0, W, H);
      var cx = W / 2, cy = H / 2;
      for (var r = 40; r < Math.min(W, H) * 0.45; r += 46) {
        this.gctx.strokeStyle = 'rgba(150,134,108,0.45)';
        this.gctx.lineWidth = 18;
        this.gctx.beginPath();
        this.gctx.ellipse(cx, cy, r * 1.3, r, 0, 0, Math.PI * 2);
        this.gctx.stroke();
      }
    },
    count: function () { return 0; }
  };

  var SCENES = { water: water, fish: fish, rain: rain, sand: sand };

  // ---------------- 크기 ----------------
  function resize() {
    var r = cv.getBoundingClientRect();
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, Math.round(r.width));
    H = Math.max(1, Math.round(r.height));
    cv.width = Math.round(W * DPR);
    cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    SCENES[st.scene].init();
    if (st.still) { SCENES[st.scene].still(); drawStill(); }
  }

  // ---------------- 움직이는 그림 ----------------
  function frame(now) {
    var dt = Math.min(0.1, (now - st.last) / 1000);
    st.last = now;
    // 빠르기 바꿈은 1.5초에 걸쳐 천천히
    st.speed += (st.speedTarget - st.speed) * (1 - Math.exp(-dt / 0.5));
    if (Math.abs(st.speedTarget - st.speed) < 0.002) st.speed = st.speedTarget;
    var sdt = dt * st.speed;
    st.t += sdt;
    var s = SCENES[st.scene];
    s.update(sdt);
    s.draw(st.t);
    st.raf = requestAnimationFrame(frame);
  }
  // ---------------- 정지 그림 + 느린 색 변화 ----------------
  function drawStill() {
    var s = SCENES[st.scene];
    s.draw(0);
    // 40초에 한 번 아주 옅게 따뜻해졌다가 돌아오는 색 변화
    var a = 0.05 + 0.05 * Math.sin(performance.now() / 1000 * Math.PI * 2 / 40);
    ctx.fillStyle = 'rgba(250,236,214,' + a.toFixed(3) + ')';
    ctx.fillRect(0, 0, W, H);
  }

  function start() {
    stop();
    if (st.still) {
      SCENES[st.scene].still();
      drawStill();
      st.stillTimer = setInterval(drawStill, 250);
    } else {
      st.last = performance.now();
      st.raf = requestAnimationFrame(frame);
    }
  }
  function stop() {
    cancelAnimationFrame(st.raf);
    clearInterval(st.stillTimer);
    st.raf = 0;
    st.stillTimer = 0;
  }

  // ---------------- 누르기 ----------------
  function pos(e) {
    var r = cv.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  cv.addEventListener('pointerdown', function (e) {
    if (st.still) return;
    var p = pos(e);
    try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    SCENES[st.scene].tap(p.x, p.y);
  });
  cv.addEventListener('pointermove', function (e) {
    if (st.still || !SCENES[st.scene].move) return;
    var p = pos(e);
    SCENES[st.scene].move(p.x, p.y);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) {
    cv.addEventListener(n, function () { if (SCENES[st.scene].up) SCENES[st.scene].up(); });
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else start();
  });
  if (window.ResizeObserver) new ResizeObserver(function () { resize(); }).observe(cv);
  else addEventListener('resize', resize);

  // ---------------- 바깥에서 쓰는 것 ----------------
  var switching = 0;
  window.REST = {
    setStill: function (v) { st.still = !!v; resize(); start(); },
    // 장면 바꾸기: 1초 동안 흐려졌다가 1초 동안 새 장면이 나타난다
    setScene: function (name, instant) {
      if (!SCENES[name] || (name === st.scene && !instant)) return;
      clearTimeout(switching);
      if (instant) { st.scene = name; resize(); start(); return; }
      cv.classList.add('fading');
      switching = setTimeout(function () {
        st.scene = name;
        resize();
        start();
        cv.classList.remove('fading');
      }, 1000);
    },
    setSpeed: function (name) { st.speedName = name; st.speedTarget = SPEED[name] != null ? SPEED[name] : 1; },
    setDim: function (v) { st.dim = !!v; document.body.classList.toggle('rest-dim', st.dim); },
    reduceMotion: function () { return !!(reduce && reduce.matches); },
    stats: function () {
      return { scene: st.scene, still: st.still, speed: st.speed, items: SCENES[st.scene].count(), t: st.t, running: !!(st.raf || st.stillTimer),
        // 확인용: 물고기가 누른 자리로 가고 있는지(가장 가까운 물고기와 목표 사이 거리)
        fishGoal: st.scene === 'fish' ? fish.list.filter(function (f) { return f.goal; }).map(function (f) { return Math.round(Math.hypot(f.goal.x - f.x, f.goal.y - f.y)); }) : null };
    }
  };
})();
