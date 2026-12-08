// 횡단보도의 여덟 단계. 누르는 곳은 장면 속 물체이고, 틀림이 없다.
//   1 멈추기 → 2 신호 찾기 → 3 기다리기 → 4 초록불 알아보기 → 5 왼쪽 보기 → 6 오른쪽 보기 → 7 건너기 → 8 올라서기 → 끝
// 지키는 것: 빨간불에는 어떤 방법으로도 아이가 길로 나서지 않는다. 왼쪽과 오른쪽을 본 뒤에만 횡단보도가 열린다.
//           걷는 사람 신호는 차가 모두 멈춤선 앞에 선 뒤에만 초록이 된다. 건너는 동안에는 누를 수 있는 것이 없다.
import * as THREE from 'three';

export const TARGET = [null, 'feet', 'signal', null, 'signal', 'left', 'right', 'xwalk', 'far', null];

export function createFlow(c) {
  const { B, scene, X, cars, actors, play, cam, S, setPed, haloTex } = c;
  const XW = X.xwalk, LN = X.lanes, RZ = X.road.z, R = X.road, SIG = X.signal_far.red;
  const F = { step: 1, busy: false, idle: 0, hint: 0, nudge: 0, left: 1, phase: 'go', ped: 'red', pressedOnRed: 0, lookedLeft: false, lookedRight: false, raise: 0, wait: 3.5 };
  const subs = [], emit = () => subs.forEach((f) => f(F.step));
  const go = (n) => { F.step = n; F.busy = false; F.idle = 0; F.hint = 0; emit(); };
  const RED_SEC = 14, STOP_SEC = 6;

  // ── 아이
  const kid = { x: X.kid_start[0], y: X.kid_start[1], yaw: -Math.PI / 2, want: -Math.PI / 2, path: null, face: null, done: null };
  const turn = (from, to, max) => { let d = (to - from) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return from + Math.max(-max, Math.min(max, d)); };
  function walk(pts, face, done) { kid.path = pts.slice(); kid.face = face; kid.done = done; play(actors.kid, 'walk', 0.25); }
  function moveKid(dt) {
    if (kid.path) {
      let d = 0.82 * S.pace * dt;                      // 고른 빠르기. 뛰지 않는다
      while (d > 0 && kid.path) { const [tx, ty] = kid.path[0], dx = tx - kid.x, dy = ty - kid.y, L = Math.hypot(dx, dy);
        if (L <= d) { kid.x = tx; kid.y = ty; d -= L; kid.path.shift(); if (!kid.path.length) { kid.path = null; play(actors.kid, 'idle', 0.4); if (kid.face != null) kid.want = kid.face; const f = kid.done; kid.done = null; if (f) f(); } }
        else { kid.x += dx / L * d; kid.y += dy / L * d; kid.want = Math.atan2(dx, -dy); d = 0; } }
    }
    kid.yaw = turn(kid.yaw, kid.want, dt * 4);
    if (actors.kid) { actors.kid.holder.position.copy(B(kid.x, kid.y, kid.y > R.y0 && kid.y < R.y1 ? RZ : 0)); actors.kid.holder.rotation.y = kid.yaw; }
  }

  // ── 카메라 자리
  const VIEW = {
    ga: { pos: X.cam_ga, look: X.cam_ga_look }, na: { pos: X.cam_na, look: X.cam_na_look },
    signal: { pos: X.cam_na, look: [SIG[0] + 0.1, SIG[1], 2.68], zoom: 0.26 },
    left: { pos: X.cam_side, look: X.cam_look_left }, right: { pos: X.cam_side, look: X.cam_look_right },
    ba: { pos: X.cam_ba, look: X.cam_ba_look },
  };
  const view = (n) => { const v = VIEW[n]; cam.to.pos.copy(B(...v.pos)); cam.to.look.copy(B(...v.look)); cam.to.zoom = v.zoom || 1; cam.follow = null; };
  let timer = 0, after = null;
  const later = (sec, f) => { timer = sec / (S.calm ? 1 : Math.max(0.7, S.pace)); after = f; };

  // ── 누르는 곳(안 보이는 덩어리)과, 눌러야 할 곳을 알리는 은은한 빛
  const hits = [], glows = {};
  const hit = (name, x0, x1, y0, y1, z0, z1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, z1 - z0, y1 - y0), new THREE.MeshBasicMaterial({ visible: false })); m.position.copy(B((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); m.name = name; scene.add(m); hits.push(m); };
  const glow = (name, x, y, z, w, h, up) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: haloTex, color: 0xffdf9a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); if (!up) m.rotation.x = -Math.PI / 2; m.position.copy(B(x, y, z)); m.renderOrder = 7; scene.add(m); glows[name] = m; };
  const [fx, fy] = X.feet, mid = (R.y0 + R.y1) / 2, rw = R.y1 - R.y0;
  hit('feet', fx - 1.0, fx + 1.0, fy - 0.8, fy + 0.75, 0, 0.3); glow('feet', fx, fy, 0.02, 2.0, 2.0);
  hit('signal', SIG[0] - 0.9, SIG[0] + 1.0, SIG[1] - 0.3, SIG[1] + 0.5, 1.6, 3.7); glow('signal', SIG[0] + 0.08, SIG[1] - 0.25, 2.68, 3.0, 3.4, true);
  hit('left', -40, XW.x0 - 0.2, R.y0, R.y1, RZ, 2.4); glow('left', XW.x0 - 2.9, mid, RZ + 0.03, 6.5, rw * 1.5);
  hit('right', XW.x1 + 0.2, 40, R.y0, R.y1, RZ, 2.4); glow('right', XW.x1 + 2.9, mid, RZ + 0.03, 6.5, rw * 1.5);
  hit('xwalk', XW.x0, XW.x1, R.y0, R.y1, RZ, RZ + 0.08); glow('xwalk', (XW.x0 + XW.x1) / 2, mid, RZ + 0.03, (XW.x1 - XW.x0) * 1.7, rw * 1.6);
  hit('far', XW.x0 - 0.9, XW.x1 + 0.9, R.far, -0.4, 0, 0.1); glow('far', (XW.x0 + XW.x1) / 2, R.far + 1.2, 0.03, 6.5, 4.2);
  // 멈춘 차 앞의 표시: 멈춤선 위의 은은한 빛(왼쪽 · 오른쪽을 살필 때 켜진다)
  const stopGlow = [LN.near, LN.far].map((ln) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 4.6), new THREE.MeshBasicMaterial({ map: haloTex, color: 0xfff0c0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.copy(B(ln.stop, ln.y, RZ + 0.035)); m.renderOrder = 7; scene.add(m); return m; });
  let stopShow = 0;

  // ── 차. 빨간불 동안 지나가고, 남은 시간이 얼마 없으면 멈춤선 앞에 선다
  const LOOP = 32, V0 = 5.2, DEC = 2.2;
  const fleet = [['car1', LN.near, -9], ['car4', LN.near, -25], ['car2', LN.far, -13], ['car3', LN.far, -29]].map(([name, lane, u]) => ({ name, lane, u, v: V0, d: X.cars[name], o: cars[name] })).filter((k) => k.o);
  function moveCars(dt) {
    const vmax = V0 * (0.6 + 0.4 * S.pace);
    for (const k of fleet) {
      const us = k.lane.stop * k.lane.dir - 0.45, front = k.u + k.d.front; let lim = vmax;
      if (F.phase !== 'go' && front <= us + 0.02) lim = Math.min(lim, Math.sqrt(2 * DEC * Math.max(0, us - front)));        // 멈춤선 앞에서 부드럽게 선다
      for (const o of fleet) if (o !== k && o.lane === k.lane && o.u > k.u) lim = Math.min(lim, Math.sqrt(2 * DEC * Math.max(0, o.u + o.d.rear - front - 1.7)));
      k.v = lim < k.v ? lim : Math.min(lim, k.v + 1.4 * dt); if (k.v < 0.02) k.v = 0;
      k.u += k.v * dt; if (k.u + k.d.rear > LOOP) k.u -= LOOP * 2;
      k.o.position.copy(B(k.u * k.lane.dir, k.lane.y, RZ)); k.o.rotation.y = k.lane.dir > 0 ? 0 : Math.PI;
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

  function act(name) {
    if (F.busy || F.step > 8 || name !== TARGET[F.step]) return false;
    F.busy = true; F.idle = 0;
    if (F.step === 1) { view('na'); walk([[1.7, -12.95], [fx, fy]], Math.PI, () => go(2)); }
    else if (F.step === 2) { view('signal'); later(3.0, () => { view('na'); later(1.2, () => { F.left = 1; go(3); }); }); }
    else if (F.step === 4) { view('signal'); F.bright = 1; later(2.6, () => { view('na'); later(1.0, () => go(5)); }); }
    else if (F.step === 5) { view('left'); later(4.2, () => { F.lookedLeft = true; view('na'); later(1.2, () => go(6)); }); }
    else if (F.step === 6) { view('right'); later(4.2, () => { F.lookedRight = true; view('na'); later(1.2, () => go(7)); }); }
    else if (F.step === 7) {
      if (F.ped !== 'green' || !F.lookedLeft || !F.lookedRight || !roadClear()) { F.busy = false; return false; }
      cam.follow = kid; walk([[fx, R.y1 - 0.42]], Math.PI, () => go(8));
    }
    else if (F.step === 8) { walk([[X.kid_far[0], X.kid_far[1]]], 0, () => { view('ba'); go(9); }); }
    return true;
  }
  // 화면의 한 점을 눌렀을 때. names = 그 점 아래에 있는 누르는 곳들
  function tap(names) {
    const t = TARGET[F.step];
    if (t && names.includes(t)) return act(t) ? t : null;
    if (F.step <= 6 && !F.busy && names.includes('xwalk')) { if (F.ped === 'red') F.pressedOnRed++; F.nudge = 1; return 'wait'; }   // 틀림이 아니다. 발자국과 신호등이 밝아질 뿐이다
    return null;
  }

  function tick(dt) {
    if (timer > 0) { timer -= dt; if (timer <= 0 && after) { const f = after; after = null; f(); } }
    // 3 기다리기: 막대가 줄어들고, 다 줄어들고 차가 모두 서면 초록불
    if (F.step === 3) {
      F.left = Math.max(0, F.left - dt / RED_SEC);
      if (F.left * RED_SEC <= STOP_SEC) F.phase = 'stop';
      if (F.left <= 0 && roadClear()) { F.ped = 'green'; F.left = 1; go(4); }
    }
    moveCars(dt); moveKid(dt);
    setPed(F.ped, F.left, F.step === 4 && F.busy ? 1 : 0, F.nudge);
    // 도움: 기다려도 누르지 않으면 눌러야 할 곳이 천천히 밝아진 채로 있다(깜빡이지 않는다)
    if (!F.busy && TARGET[F.step]) F.idle += dt;
    F.hint += ((!F.busy && F.idle > F.wait ? 1 : 0) - F.hint) * Math.min(1, dt * 1.3);
    F.nudge = Math.max(0, F.nudge - dt / 2.4);
    for (const [n, m] of Object.entries(glows)) { let a = n === TARGET[F.step] ? F.hint * 0.5 : 0; if (n === 'feet' && F.step >= 2 && F.step <= 6) a = Math.max(a, Math.sin(Math.min(1, F.nudge) * Math.PI) * 0.6); m.material.opacity += (a - m.material.opacity) * Math.min(1, dt * 4); }
    const looking = F.busy && (F.step === 5 || F.step === 6); stopShow += ((looking ? 1 : 0) - stopShow) * Math.min(1, dt * 1.2);
    stopGlow.forEach((m) => { m.material.opacity = stopShow * 0.5; });
    // 건널 때 손을 든다
    F.raise += ((F.step === 7 && F.busy ? 1 : 0) - F.raise) * Math.min(1, dt * 2.5);
    if (cam.follow) { cam.to.pos.copy(B(kid.x + 1.3, Math.max(kid.y - 3.5, X.cam_na[1]), 2.45)); cam.to.look.copy(B(kid.x + 0.25, kid.y + 5.0, 0.55)); cam.to.zoom = 1; }
  }
  if (actors.kid) { actors.kid.holder.position.copy(B(kid.x, kid.y, 0)); actors.kid.holder.rotation.y = kid.yaw; }
  view('ga'); cam.pos.copy(cam.to.pos); cam.look.copy(cam.to.look);
  return { tick, tap, act, hits, kid, state: F, on: (f) => subs.push(f), roadClear };
}
