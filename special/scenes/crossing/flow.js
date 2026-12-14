// 횡단보도의 여덟 단계. 틀림이 없다.
//   1 멈추기 → 2 신호등 보기 → 3 기다리기 → 4 초록 불 보기 → 5 왼쪽 보기 → 6 오른쪽 보기 → 7 건너기 → 8 다 건넘 → 끝
// 지키는 것: 빨간 불에는 어떤 방법으로도 아이가 길로 나서지 않는다(쉬운 누르기에서도). 왼쪽과 오른쪽을 본 뒤에만 건널 수 있다.
//           걷는 사람 신호는 차가 모두 멈춤선 앞에 선 뒤에만 초록이 된다. 건너는 동안에는 누를 수 있는 것이 없다. 차는 급하게 서지 않는다.
// 아이 옆에는 어른이 있다: 손을 잡고 같이(수준 층 1) 또는 한 걸음 뒤에서(2 · 3) 같이 건넌다.
// 도움은 네 단계: 기다림 → 밝힘 → 발자국(보는 단계는 눈길 점)과 짧은 말 → 본보기 친구.
import * as THREE from 'three';
import { HINT } from './guide_data.js?v=1';

export const TARGET = [null, 'feet', 'signal', null, 'signal', 'left', 'right', 'xwalk', 'far', null];

export function createFlow(c, opt = {}) {
  const { B, scene, X, cars, actors, play, cam, S, setPed, haloTex, setGhost } = c;
  const XW = X.xwalk, LN = X.lanes, RZ = X.road.z, R = X.road, SIG = X.signal_far.red;
  const F = { step: 1, busy: false, idle: 0, hint: 0, nudge: 0, left: 1, phase: 'go', ped: 'red', pressedOnRed: 0, lookedLeft: false, lookedRight: false, raise: 0, fraise: 0,
    waitSec: opt.wait || 5, level: 0, stuck: false, t: 0, grip: 0, gripWant: !!opt.grip, choose: null, chose: '', blinkDay: !!opt.blink, redSec: 14, done: false };
  const subs = [], emit = (ev, a) => subs.forEach((f) => f(ev, a));
  const go = (n) => { F.step = n; F.busy = false; F.idle = 0; F.hint = 0; F.level = 0; F.stuck = false; clearHelp(); if (n > 8) F.done = true; emit('step', n); if (n > 8) emit('end'); };
  const STOP_SEC = 6, BLINK_SEC = 9;
  const hold = () => (opt.hold ? opt.hold() : 0);

  // ── 아이
  const kid = { x: X.kid_start[0], y: X.kid_start[1], yaw: -Math.PI / 2, want: -Math.PI / 2, path: null, face: null, done: null };
  const turn = (from, to, max) => { let d = (to - from) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return from + Math.max(-max, Math.min(max, d)); };
  const zOf = (y) => (y > R.y0 && y < R.y1 ? RZ : 0);
  const fwd = (yaw) => [Math.sin(yaw), -Math.cos(yaw)], leftOf = (yaw) => [Math.cos(yaw), Math.sin(yaw)];
  function walk(pts, face, done) { kid.path = pts.slice(); kid.face = face; kid.done = done; play(actors.kid, 'walk', 0.25); }
  // 길을 따라 한 걸음(고른 빠르기. 뛰지 않는다). who = kid · 친구
  function stepAlong(who, actor, dt) {
    if (who.path) {
      let d = 0.82 * S.pace * dt;
      while (d > 0 && who.path) { const [tx, ty] = who.path[0], dx = tx - who.x, dy = ty - who.y, L = Math.hypot(dx, dy);
        if (L <= d) { who.x = tx; who.y = ty; d -= L; who.path.shift(); if (!who.path.length) { who.path = null; play(actor, 'idle', 0.4); if (who.face != null) who.want = who.face; const f = who.done; who.done = null; if (f) f(); } }
        else { who.x += dx / L * d; who.y += dy / L * d; who.want = Math.atan2(dx, -dy); d = 0; } }
    }
    who.yaw = turn(who.yaw, who.want, dt * 4);
    if (actor) { actor.holder.position.copy(B(who.x, who.y, zOf(who.y))); actor.holder.rotation.y = who.yaw; }
  }

  // ── 옆의 어른. 아이의 왼쪽에 선다. 손을 잡을 때는 나란히, 아니면 한 걸음 뒤
  const ad = { x: 0, y: 0, yaw: kid.yaw, want: kid.yaw, moving: false, fix: null };
  const adSpot = () => { if (ad.fix) return ad.fix; const f = fwd(kid.yaw), l = leftOf(kid.yaw), L = F.gripWant ? 0.46 : 0.34, back = F.gripWant ? 0.02 : 0.72; return [kid.x + l[0] * L - f[0] * back, kid.y + l[1] * L - f[1] * back]; };
  { const p = adSpot(); ad.x = p[0]; ad.y = p[1]; }
  function moveAdult(dt) {
    const a = actors.customer; if (!a) return;
    const [tx, ty] = adSpot(), dx = tx - ad.x, dy = ty - ad.y, D = Math.hypot(dx, dy);
    ad.moving = ad.moving ? D > 0.03 : D > 0.12;
    if (ad.moving) { const st = Math.min(D, 1.2 * S.pace * dt); ad.x += dx / D * st; ad.y += dy / D * st; if (D > 0.1) ad.want = Math.atan2(dx, -dy); } else ad.want = ad.fix ? ad.fix[2] : kid.yaw;
    play(a, ad.moving ? 'walk' : 'idle', 0.3);
    ad.yaw = turn(ad.yaw, ad.want, dt * 4); a.holder.position.copy(B(ad.x, ad.y, zOf(ad.y))); a.holder.rotation.y = ad.yaw;
    const near = D < 0.3 && Math.abs(turn(ad.yaw, kid.yaw, 9) - ad.yaw) < 0.5;
    F.grip += ((F.gripWant && near ? 1 : 0) - F.grip) * Math.min(1, dt * 3);
  }

  // ── 카메라 자리. 왼쪽 · 오른쪽 보기는 인도 끝, 아이의 눈 자리에서(신호등 기둥과 가로수가 멈춘 차와 멈춤선을 가리지 않는 자리)
  const [fx, fy] = X.feet, mid = (R.y0 + R.y1) / 2, rw = R.y1 - R.y0;
  const EYE = [fx, R.y0 + 0.15, 1.6];
  const VIEW = {
    ga: { pos: [5.2, -15.0, 2.7], look: [1.8, -11.4, 0.6] },      // 처음: 아이와 어른의 뒤 오른쪽 위에서. 노란 줄까지 가는 길(발자국)이 사람에 가리지 않는다
    na: { pos: X.cam_na, look: X.cam_na_look },
    signal: { pos: X.cam_na, look: [SIG[0] + 0.1, SIG[1], 2.68], zoom: 0.26 },
    left: { pos: EYE, look: [LN.near.stop - 2.0, LN.near.y + 0.3, 0.7] }, right: { pos: EYE, look: [LN.far.stop + 2.2, LN.far.y - 0.3, 0.7] },
    ba: { pos: [3.3, -1.55, 1.7], look: [-0.5, -4.7, 0.88] },      // 끝: 건너편 인도 안쪽에서, 건너온 아이와 어른을 앞에서 본다(뒤로 지나온 길이 보인다)
  };
  const view = (n) => { const v = VIEW[n]; cam.to.pos.copy(B(...v.pos)); cam.to.look.copy(B(...v.look)); cam.to.zoom = v.zoom || 1; cam.follow = null; F.view = n; };
  let timer = 0, after = null;
  const later = (sec, f) => { timer = sec / (S.calm ? 1 : Math.max(0.7, S.pace)); after = f; };

  // ── 누르는 곳(안 보이는 덩어리)과, 눌러야 할 곳을 알리는 은은한 빛
  const hits = [], glows = {};
  const hit = (name, x0, x1, y0, y1, z0, z1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, z1 - z0, y1 - y0), new THREE.MeshBasicMaterial({ visible: false })); m.position.copy(B((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); m.name = name; scene.add(m); hits.push(m); };
  const glow = (name, x, y, z, w, h, up) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: haloTex, color: 0xffdf9a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); if (!up) m.rotation.x = -Math.PI / 2; m.position.copy(B(x, y, z)); m.renderOrder = 7; scene.add(m); glows[name] = m; };
  hit('feet', fx - 1.0, fx + 1.0, fy - 0.8, fy + 0.75, 0, 0.3); glow('feet', fx, fy, 0.02, 2.0, 2.0);
  hit('signal', SIG[0] - 0.9, SIG[0] + 1.0, SIG[1] - 0.3, SIG[1] + 0.5, 1.6, 3.7); glow('signal', SIG[0] + 0.08, SIG[1] - 0.25, 2.68, 3.0, 3.4, true);
  hit('left', -40, XW.x0 - 0.2, R.y0, R.y1, RZ, 2.4); glow('left', XW.x0 - 2.9, mid, RZ + 0.03, 6.5, rw * 1.5);
  hit('right', XW.x1 + 0.2, 40, R.y0, R.y1, RZ, 2.4); glow('right', XW.x1 + 2.9, mid, RZ + 0.03, 6.5, rw * 1.5);
  hit('xwalk', XW.x0, XW.x1, R.y0, R.y1, RZ, RZ + 0.08); glow('xwalk', (XW.x0 + XW.x1) / 2, mid, RZ + 0.03, (XW.x1 - XW.x0) * 1.7, rw * 1.6);
  hit('far', XW.x0 - 0.9, XW.x1 + 0.9, R.far, -0.4, 0, 0.1); glow('far', (XW.x0 + XW.x1) / 2, R.far + 1.2, 0.03, 6.5, 4.2);
  // 멈춘 차 앞의 표시: 멈춤선 위의 은은한 빛(왼쪽 · 오른쪽을 살필 때 켜진다)
  const stopGlow = [LN.near, LN.far].map((ln) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 4.6), new THREE.MeshBasicMaterial({ map: haloTex, color: 0xfff0c0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.copy(B(ln.stop, ln.y, RZ + 0.035)); m.renderOrder = 7; scene.add(m); return m; });
  let stopShow = 0, pulse = { name: '', k: 0 };

  // ── 도움 셋째 단계의 표시: 걷는 단계는 바닥의 발자국, 보는 단계는 눈길을 잇는 점
  const footTex = (() => { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 96; const g = cv.getContext('2d'); for (const [c, d] of [['rgba(255,255,255,0.95)', 3.5], ['rgba(255,196,70,1)', 0]]) { g.fillStyle = c; g.beginPath(); g.ellipse(32, 36, 17 + d, 27 + d, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(32, 78, 12 + d, 13 + d, 0, 0, 7); g.fill(); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const dotTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'); g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.arc(32, 32, 30, 0, 7); g.fill(); g.fillStyle = 'rgba(255,205,90,1)'; g.beginPath(); g.arc(32, 32, 23, 0, 7); g.fill(); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const feet = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.3), new THREE.MeshBasicMaterial({ map: footTex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.visible = false; m.renderOrder = 8; scene.add(m); return m; });
  const dots = Array.from({ length: 7 }, () => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, transparent: true, opacity: 0, depthWrite: false, depthTest: false, toneMapped: false })); m.visible = false; m.renderOrder = 9; scene.add(m); return m; });
  const MK = { want: 0, k: 0 };
  function footsTo(x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), n = Math.min(feet.length, Math.max(1, Math.floor(L / 0.44))), a = Math.atan2(-dx, dy);
    feet.forEach((m, i) => { m.visible = i < n; if (i >= n) return; const t = (i + 1) * 0.44, s = i % 2 ? 0.11 : -0.11, x = x0 + dx / L * t + (dy / L) * s, y = y0 + dy / L * t - (dx / L) * s; m.position.copy(B(x, y, zOf(y) + 0.02)); m.rotation.set(-Math.PI / 2, 0, a); });
    dots.forEach((m) => { m.visible = false; }); MK.want = 1;
  }
  function dotsTo(p0, p1) {
    dots.forEach((m, i) => { const t = 0.16 + i * 0.14; m.visible = true; m.position.copy(B(p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t, p0[2] + (p1[2] - p0[2]) * t)); const s = 0.1 + 0.035 * i * Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / 8; m.scale.set(s, s, 1); });
    feet.forEach((m) => { m.visible = false; }); MK.want = 1;
  }
  // 그 단계에서 겨냥할 곳(장면 속 한 점)
  const AIM = { feet: [fx, fy, 0.05], signal: [SIG[0] + 0.1, SIG[1] - 0.2, 2.68], left: [LN.near.stop - 1.2, LN.near.y, 0.7], right: [LN.far.stop + 1.2, LN.far.y, 0.7], xwalk: [fx, mid, RZ], far: [X.kid_far[0], X.kid_far[1], 0.05] };
  function marks(n) {
    if (n === 1) footsTo(kid.x, kid.y, fx, fy); else if (n === 7) footsTo(kid.x, kid.y, fx, R.y1 - 0.42); else if (n === 8) footsTo(kid.x, kid.y, X.kid_far[0], X.kid_far[1]);
    else if (TARGET[n]) dotsTo([kid.x, kid.y, 1.02], AIM[TARGET[n]]);
  }

  // ── 본보기 친구(도움 넷째 단계): 아이 옆에 비치는 친구가 나타나 그 일을 먼저 해 보인다
  const fr = { on: false, x: 0, y: 0, yaw: 0, want: 0, path: null, face: null, done: null, op: 0, phase: '', t: 0 };
  function startFriend() {
    const a = actors.friend; if (!a) return; const n = F.step, l = leftOf(kid.yaw), t = AIM[TARGET[n]];
    Object.assign(fr, { on: true, x: kid.x - l[0] * 0.5, y: kid.y - l[1] * 0.5, yaw: kid.yaw, want: kid.yaw, path: null, face: null, done: null, op: 0, phase: 'in', t: 0 }); play(a, 'idle', 0);
    fr.plan = n === 1 ? { path: [[1.9, -12.6], [fx, fy]], face: Math.PI } : n === 7 ? { path: [[fr.x, R.y0 + 3.2]], face: Math.PI, raise: true } : n === 8 ? { path: [[fr.x, X.kid_far[1]]], face: Math.PI } : { look: Math.atan2(t[0] - fr.x, -(t[1] - fr.y)) };
  }
  function friendTick(dt) {
    const a = actors.friend; if (!a || !fr.on) { F.fraise += (0 - F.fraise) * Math.min(1, dt * 3); return; }
    fr.t += dt;
    if (fr.phase === 'in') { fr.op = Math.min(1, fr.op + dt * 1.5); if (fr.op >= 1) { fr.phase = 'do'; fr.t = 0; const p = fr.plan; if (p.path) { fr.path = p.path.slice(); fr.face = p.face; fr.done = () => { fr.phase = 'stay'; fr.t = 0; }; play(a, 'walk', 0.25); } else { fr.want = p.look; pulse = { name: TARGET[F.step], k: 1 }; } } }
    else if (fr.phase === 'do' && !fr.plan.path && fr.t > 3) { fr.phase = 'out'; }
    else if (fr.phase === 'stay' && fr.t > 1) fr.phase = 'out';
    else if (fr.phase === 'out') { fr.op = Math.max(0, fr.op - dt * 1.5); if (fr.op <= 0) { fr.on = false; setGhost(0); F.level = 2; F.idle = F.waitSec * 2.2 + hold(); return; } }
    F.fraise += ((fr.plan.raise && fr.phase === 'do' ? 1 : 0) - F.fraise) * Math.min(1, dt * 2.5);
    stepAlong(fr, a, dt); setGhost(fr.op);
  }
  function clearHelp() { MK.want = 0; if (fr.on) { fr.on = false; setGhost(0); } }

  // ── 차. 빨간 불 동안 지나가고, 남은 시간이 얼마 없으면 멈춤선 앞에 선다.
  // 처음에는 멀리서 느리게: 첫 차는 길 끝에서 보이기 시작하고, 아이 쪽 차선으로는 한동안 지나가지 않는다
  const LOOP = 32, V0 = 5.2, DEC = 2.2, V_CALM = 3.0;
  const fleet = [['car1', LN.near, -31], ['car4', LN.near, 22], ['car2', LN.far, 10], ['car3', LN.far, -30]].map(([name, lane, u]) => ({ name, lane, u, v: V_CALM, d: X.cars[name], o: cars[name] })).filter((k) => k.o);
  function moveCars(dt) {
    const k0 = Math.max(0, Math.min(1, (F.t - 10) / 8)), vmax = (V_CALM + (V0 - V_CALM) * k0 * k0 * (3 - 2 * k0)) * (0.6 + 0.4 * S.pace);
    for (const k of fleet) {
      const us = k.lane.stop * k.lane.dir - 0.45, front = k.u + k.d.front; let lim = vmax;
      if (F.phase !== 'go' && front <= us + 0.02) lim = Math.min(lim, Math.sqrt(2 * DEC * Math.max(0, us - front)));        // 멈춤선 앞에서 부드럽게 선다
      for (const o of fleet) if (o !== k && o.lane === k.lane && o.u > k.u) lim = Math.min(lim, Math.sqrt(2 * DEC * Math.max(0, o.u + o.d.rear - front - 1.7)));
      k.v = lim < k.v ? lim : Math.min(lim, k.v + 1.4 * dt); if (k.v < 0.02) k.v = 0;
      k.u += k.v * dt; if (k.u + k.d.rear > LOOP) k.u -= LOOP * 2;
      k.o.position.copy(B(k.u * k.lane.dir, k.lane.y, RZ)); k.o.rotation.y = k.lane.dir > 0 ? 0 : Math.PI;
      if (k.v > 0) for (const w of k.o.userData.wheels || []) w.rotation.z -= k.v * dt / k.d.r;      // 바퀴가 굴러간다
    }
  }
  // 모든 차가 멈춤선 앞에 서 있거나 아직 멀리 있고, 횡단보도 위와 그 둘레에 차가 없다
  function roadClear() {
    for (const ln of [LN.near, LN.far]) {
      const us = ln.stop * ln.dir, mine = fleet.filter((k) => k.lane === ln); let stopped = false;
      for (const k of mine) { const front = k.u + k.d.front; if (front > us + 0.05 && k.u + k.d.rear < us + 14) return false; if (front <= us + 0.05 && k.v === 0 && us - front < 1.2) stopped = true; }
      if (!stopped) return false;
    }
    return true;
  }
  // 그 차선에서 멈춤선 앞에 선 맨 앞 차
  const stoppedCar = (ln) => { let best = null; for (const k of fleet) if (k.lane === ln && k.v === 0 && (!best || k.u > best.u) && k.u + k.d.front <= ln.stop * ln.dir + 0.05) best = k; return best; };
  // 차 소리의 크기(0~1): 움직이는 차가 가까울수록. 소리를 낼지는 main.js 가 연출 설정을 보고 정한다
  const carNoise = () => { let n = 0; for (const k of fleet) n = Math.max(n, (k.v / V0) * Math.max(0, 1 - Math.hypot(k.u * k.lane.dir - kid.x, k.lane.y - kid.y) / 42)); return n; };
  // 아이에게서 가장 가까운 「움직이는」 차까지의 거리(검사용)
  const nearestCar = () => { let d = 1e9; for (const k of fleet) { const cx = k.u * k.lane.dir, dx = Math.max(0, Math.abs(cx - kid.x) - k.d.len / 2), dy = Math.max(0, Math.abs(k.lane.y - kid.y) - k.d.width / 2); if (k.v > 0) d = Math.min(d, Math.hypot(dx, dy)); } return d; };
  const nearLaneCar = () => { let d = 1e9; for (const k of fleet) if (k.lane === LN.near) d = Math.min(d, Math.abs(k.u * k.lane.dir - kid.x) - k.d.len / 2); return d; };

  // 깜빡이던 초록 불이 꺼지고 빨간 불로: 차가 다시 지나간다. 다음 초록 불을 기다린다(3단계부터 다시)
  function toRed() { F.ped = 'red'; F.left = 1; F.phase = 'go'; F.redSec = 10; F.blinkDay = false; F.lookedLeft = F.lookedRight = false; if (F.choose === 'ask') { F.chose = F.chose || 'late'; F.choose = null; emit('choose', false); } if (F.step !== 3) go(3); }

  function act(name) {
    if (F.busy || F.step > 8 || F.choose === 'ask' || name !== TARGET[F.step]) return false;
    if (F.step === 7 && (F.ped !== 'green' || !F.lookedLeft || !F.lookedRight || !roadClear())) return false;
    F.busy = true; F.idle = 0; clearHelp();
    if (F.step === 1) { view('na'); walk([[1.7, -12.95], [fx, fy]], Math.PI, () => go(2)); }
    else if (F.step === 2) { view('signal'); later(3.0, () => { view('na'); later(1.2, () => { F.left = 1; go(3); }); }); }
    else if (F.step === 4) { view('signal'); F.bright = 1; later(2.6, () => { view('na'); later(1.0, () => go(5)); }); }
    else if (F.step === 5) { view('left'); later(4.2, () => { F.lookedLeft = true; view('na'); later(1.2, () => go(6)); }); }
    else if (F.step === 6) { view('right'); later(4.2, () => { F.lookedRight = true; view('na'); later(1.2, () => { if (F.blinkDay) { F.ped = 'blink'; F.left = 0.5; F.choose = 'ask'; } go(7); if (F.choose) emit('choose', true); }); }); }
    else if (F.step === 7) { cam.follow = kid; walk([[fx, R.y1 - 0.42]], Math.PI, () => go(8)); }
    else if (F.step === 8) { walk([[X.kid_far[0], X.kid_far[1]]], Math.PI, () => { ad.fix = [X.kid_far[0] - 0.47, X.kid_far[1] - 0.02, Math.PI]; view('ba'); go(9); }); }
    return true;
  }
  // 기다리는 동안이나 아직 건널 수 없을 때 누름: 틀림이 아니다. 발밑과 불빛이 밝아질 뿐이다
  function poke() { if (F.ped === 'red') F.pressedOnRed++; F.nudge = 1; if (F.step === 3 && opt.say) opt.say(HINT[3]); return 'wait'; }
  // 화면의 한 점을 눌렀을 때. names = 그 점 아래에 있는 누르는 곳들, easy = 쉬운 누르기(어디를 눌러도 지금 일이 나아간다)
  function tap(names, easy = false) {
    if (F.step > 8 || F.busy || F.choose === 'ask') return null;
    const t = TARGET[F.step];
    if (!t) return poke();                                                             // 3 기다리기: 눌러도 넘어가지 않는다
    if (easy || names.includes(t)) return act(t) ? t : poke();
    if (names.includes('xwalk') && F.step <= 6) poke();                                // 아직 건널 때가 아니다
    F.idle = Math.max(F.idle, F.waitSec + hold() + 0.01);                              // 다른 곳을 누르면 누를 곳이 밝아질 뿐이다
    return 'other';
  }
  // 살펴보고 정하기(수준 층 3): 초록 불이 깜빡일 때 그림 둘에서 고른다. 「기다리기」면 다음 초록 불을 기다리고, 「건너기」면 아이는 움직이지 않고 불과 막대가 밝아진다
  function choose(k) {
    if (F.choose !== 'ask') return false;
    if (k === 'wait') { F.chose = F.chose === 'cross' ? 'cross-wait' : 'wait'; F.choose = null; emit('choose', false); go(3); return true; }
    F.chose = 'cross'; F.nudge = 1; return false;
  }

  function tick(dt) {
    F.t += dt;
    if (timer > 0) { timer -= dt; if (timer <= 0 && after) { const f = after; after = null; f(); } }
    // 3 기다리기: 막대가 줄어들고, 다 줄어들고 차가 모두 서면 초록 불
    if (F.step === 3 && F.ped === 'red') {
      F.left = Math.max(0, F.left - dt / F.redSec);
      if (F.left * F.redSec <= STOP_SEC) F.phase = 'stop';
      if (F.left <= 0 && roadClear()) { F.ped = 'green'; F.left = 1; if (opt.fx) opt.fx('green'); go(4); }
    }
    if (F.ped === 'blink') { F.left = Math.max(0, F.left - dt * 0.5 / BLINK_SEC); if (F.left <= 0) toRed(); }
    moveCars(dt); stepAlong(kid, actors.kid, dt); moveAdult(dt); friendTick(dt);
    const blink = F.ped === 'blink' ? 0.5 - 0.5 * Math.cos(F.t * Math.PI * 2 * (S.calm ? 0.5 : 0.8)) : 0;      // 번쩍이지 않고 천천히 밝아졌다 어두워진다
    setPed(F.ped === 'red' ? 'red' : 'green', F.left, (F.step === 4 && F.busy) || (F.ped === 'blink' && F.nudge > 0) ? 1 : 0, F.nudge, blink);
    // 도움: 기다림 → 밝힘 → 발자국과 짧은 말 → 본보기 친구
    if (!F.busy && TARGET[F.step] && !F.choose && !fr.on) {
      F.idle += dt; const W = F.waitSec, t = F.idle - hold(), lv = t > W * 3 ? 3 : t > W * 2 ? 2 : t > W ? 1 : 0; F.stuck = F.idle > W;
      if (lv > F.level) { F.level = lv; emit('help', lv); if (lv === 2) { marks(F.step); if (opt.say) opt.say(HINT[F.step]); } if (lv === 3) startFriend(); }
    }
    F.hint += ((!F.busy && F.level >= 1 ? 1 : 0) - F.hint) * Math.min(1, dt * 1.3);
    F.nudge = Math.max(0, F.nudge - dt / 2.4); pulse.k = Math.max(0, pulse.k - dt / 2.6);
    MK.k += (MK.want - MK.k) * Math.min(1, dt * 3);
    for (const m of feet) m.material.opacity = MK.k * 0.95; for (const m of dots) m.material.opacity = MK.k * 0.9;
    const nud = Math.sin(Math.min(1, F.nudge) * Math.PI) * 0.6;
    for (const [n, m] of Object.entries(glows)) {
      let a = n === TARGET[F.step] ? F.hint * 0.5 : 0;
      if (n === 'feet' && F.step >= 2 && F.step <= 7) a = Math.max(a, nud);
      if (n === 'signal' && F.ped === 'blink') a = Math.max(a, nud);
      if (n === pulse.name) a = Math.max(a, Math.sin(Math.min(1, pulse.k) * Math.PI) * 0.7);
      m.material.opacity += (a - m.material.opacity) * Math.min(1, dt * 4);
    }
    const looking = F.busy && (F.step === 5 || F.step === 6); stopShow += ((looking ? 1 : 0) - stopShow) * Math.min(1, dt * 1.2);
    stopGlow.forEach((m) => { m.material.opacity = stopShow * 0.5; });
    // 건널 때 손을 든다
    F.raise += ((F.step === 7 && F.busy ? 1 : 0) - F.raise) * Math.min(1, dt * 2.5);
    if (cam.follow) { cam.to.pos.copy(B(kid.x + 1.3, Math.max(kid.y - 3.5, X.cam_na[1]), 2.45)); cam.to.look.copy(B(kid.x + 0.25, kid.y + 5.0, 0.55)); cam.to.zoom = 1; }
  }
  stepAlong(kid, actors.kid, 0); moveAdult(0); ad.yaw = kid.yaw;
  view('ga'); cam.pos.copy(cam.to.pos); cam.look.copy(cam.to.look);
  return { tick, tap, act, choose, hits, kid, ad, fr, fleet, state: F, on: (f) => subs.push(f), roadClear, stoppedCar, carNoise, nearestCar, nearLaneCar, LN, AIM, noAO: dots,
    // 확인용: 지금 눌러야 할 곳 안의 한 점(왼쪽 · 오른쪽은 처음 화면에 보이는 횡단보도 바로 옆 찻길)
    tapNow: () => { const t = TARGET[F.step]; return t === 'left' ? [XW.x0 - 1.3, LN.near.y, RZ + 0.05] : t === 'right' ? [XW.x1 + 1.3, LN.far.y, RZ + 0.05] : AIM[t] || null; },
    point(name) { pulse = { name, k: 1 }; }, hold(on = true) { F.gripWant = on; }, view,
    // 물어보기 「차가 와요?」: 그쪽을 본다(그 단계의 일을 한 것이 된다)
    lookNow() { return act(TARGET[F.step]); } };
}
