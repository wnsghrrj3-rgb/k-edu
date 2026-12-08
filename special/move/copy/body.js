// 몸 인식: 케이모션(../../../kmotion/kmotion.js)의 몸 인식을 쓴다. 쓰는 값은 어깨 · 팔꿈치 · 손목 · 엉덩이의 위치뿐이다.
// 영상은 이 기기 안에서만 읽는다. 저장하지도 보내지도 않는다. 아이의 얼굴과 영상은 화면에 띄우지 않는다(캔버스를 화면에 붙이지 않는다).
//
//   const body = createBody();   await body.start();   body.stop();
//   body.seen                아이가 보이는가
//   body.pose                주인공의 팔이 그대로 따라갈 몸짓 { L: { u, f }, R: { u, f }, squat, lean }
//   body.level               { up, open, push, squat, clap, wave } 0…1. 그 아이가 움직일 수 있는 범위 안에서 잰다
//   body.events              이번 장에 일어난 일 ['clap' | 'stand' | 'pushed']
//   body.waving · body.name(가장 가까운 몸짓. 알 수 없어도 가장 가까운 것으로 받는다) · body.moving(움직이고 있는가)
//   body.feed(관절 33개, 시각 ms)   인식 결과를 넣는 곳(확인할 때는 지어낸 관절을 넣는다 → puppet())
import { gesture } from './actors.js?v=1';

const ENGINE = new URL('../../../kmotion/kmotion.js', import.meta.url).href;
const MODELS = new URL('../../../kmotion/vendor/models/', import.meta.url).href;
const c01 = (x) => Math.min(1, Math.max(0, x));
const nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

function loadEngine() {
  if (window.KMotion) return Promise.resolve();
  return new Promise((ok, no) => { const el = document.createElement('script'); el.src = ENGINE; el.onload = () => ok(); el.onerror = () => no(new Error('engine')); document.head.append(el); });
}

export function createBody() {
  const REST = gesture('up', 0);
  const B = {
    seen: false, pose: { L: { ...REST.L }, R: { ...REST.R }, squat: 0, lean: 0 }, level: { up: 0, open: 0, push: 0, squat: 0, clap: 0, wave: 0 }, events: [], waving: false, name: null, moving: 0, on: false, error: null, source: null,
    start, stop, feed, tick,
  };
  // 그 아이의 범위: 처음 몇 번의 움직임에서 가장 크게 한 것을 1 로 삼는다(팔을 어깨까지만 드는 아이도 끝까지 간다)
  const range = { up: 0.3, open: 0.3, push: 0.3, squat: 0.3 }, FLOOR = { up: 0.30, open: 0.30, push: 0.30, squat: 0.30 };
  const fit = (n, raw, dt) => { if (raw > range[n]) range[n] += (raw - range[n]) * Math.min(1, dt * 3); else range[n] = Math.max(FLOOR[n], range[n] - 0.004 * dt); return c01(raw / (range[n] * 0.92)); };
  const st = { last: 0, lastSeen: -1e9, scale: 0, len: { ua: 0.62, fa: 0.58 }, base: null, clapApart: true, clapT: -1e9, sq: false, pushArmed: true, wave: [{ x: null, dir: 0, turns: [] }, { x: null, dir: 0, turns: [] }], waveT: -1e9, prevW: null, ev: [] };
  let km = null, video = null, canvas = null, busy = false;

  // 관절(거울 캔버스의 픽셀 좌표. 아이의 오른손이 오른쪽에 보인다) → 몸짓과 값
  function feed(p, t) {
    const dt = Math.min(0.2, Math.max(0.001, (t - st.last) / 1000)); st.last = t;
    const ok = p && p[11] && p[12] && Math.min(p[11].v ?? 1, p[12].v ?? 1) > 0.4;
    if (!ok) return;
    st.lastSeen = t; B.seen = true;
    const SL = p[11], SR = p[12], sw = Math.abs(SR.x - SL.x); if (sw < 4) return;
    st.scale = st.scale ? st.scale + (sw - st.scale) * Math.min(1, dt * 1.5) : sw; const sc = st.scale, W = 640;
    const vis = (q) => q && (q.v ?? 1) > 0.3, L = B.level;
    const arm = {}; let moving = 0;
    for (const [sd, s, si, ei, wi] of [['L', -1, 11, 13, 15], ['R', 1, 12, 14, 16]]) {
      const S = p[si], E = p[ei], Wr = p[wi], a = { ok: vis(E) && vis(Wr) }; arm[sd] = a; if (!a.ok) continue;
      // 위팔 · 아래팔의 방향: 화면에서 본 길이가 짧아진 만큼 앞으로 뻗은 것이다
      const ux = s * (E.x - S.x) / sc, uy = -(E.y - S.y) / sc, ul = Math.hypot(ux, uy); st.len.ua = Math.min(1.0, Math.max(st.len.ua - 0.002 * dt, ul));
      const fx = s * (Wr.x - E.x) / sc, fy = -(Wr.y - E.y) / sc, fl = Math.hypot(fx, fy); st.len.fa = Math.min(1.0, Math.max(st.len.fa - 0.002 * dt, fl));
      const uz = Math.sqrt(Math.max(0, st.len.ua * st.len.ua - ul * ul)), fz = Math.sqrt(Math.max(0, st.len.fa * st.len.fa - fl * fl));
      B.pose[sd] = { u: nrm([ux, uy, uz * 0.9]), f: nrm([fx, fy, fz * 0.9]) };
      a.up = (S.y - Wr.y) / sc; a.out = s * (Wr.x - S.x) / sc; a.ext = Math.hypot(Wr.x - S.x, Wr.y - S.y) / sc; a.z = ((S.z ?? 0) - (Wr.z ?? 0)) * W / sc; a.above = Wr.y < E.y; a.x = Wr.x / sc; a.y = Wr.y / sc;
    }
    const arms = [arm.L, arm.R].filter((a) => a.ok), lenient = (f) => { if (!arms.length) return 0; const v = arms.map(f), mx = Math.max(...v), mean = v.reduce((x, y) => x + y, 0) / v.length; return arms.length === 2 ? 0.5 * (mx + mean) : mx * 0.8; };
    // 두 팔 높이 들기: 손목이 어깨 위로 조금만 올라가도 든 것이다
    const rawUp = lenient((a) => c01((a.up - 0.08) / 0.95));
    // 두 팔 옆으로 벌리기: 손목이 어깨 바깥으로 나간 만큼(높이 든 것은 빼고)
    const rawOpen = lenient((a) => c01((a.out - 0.42) / 0.85) * (1 - c01((a.up - 0.45) / 0.5)));
    // 두 손 앞으로 밀기: 손이 가슴 높이에서 몸 앞으로 나온 만큼(팔이 화면에서 짧아 보인다)
    const apart = arms.length === 2 ? Math.hypot(arm.L.x - arm.R.x, arm.L.y - arm.R.y) : 0;      // 손뼉(두 손이 붙는다)과 가르려고: 미는 손은 어깨너비쯤 떨어져 있다
    const rawPush = arms.length === 2 && apart > 0.6 && t - st.clapT > 1500 ? Math.min(...arms.map((a) => (Math.abs(a.up) < 0.55 && Math.abs(a.out) < 0.75 ? Math.max(c01((a.z - 0.35) / 0.75), 0.7 * c01((1.25 - a.ext) / 0.6)) : 0))) : 0;
    L.up = fit('up', rawUp, dt); L.push = c01(rawPush / 0.85); L.open = fit('open', rawOpen * (1 - c01(L.push * 2 - 0.6)), dt);
    st.pushHold = L.push > 0.55 ? (st.pushHold || 0) + dt : 0;
    if (st.pushHold > 0.25 && st.pushArmed) { st.pushArmed = false; st.ev.push('pushed'); } if (L.push < 0.25) st.pushArmed = true;
    // 손뼉: 두 손목이 가까워졌다 멀어지는 것(소리는 듣지 않는다)
    if (arms.length === 2) { const d = Math.hypot(arm.L.x - arm.R.x, arm.L.y - arm.R.y), front = arm.L.up > -1.15 && arm.R.up > -1.15;
      if (d < 0.55 && front && st.clapApart) { st.clapApart = false; st.clapT = t; st.ev.push('clap'); } if (d > 0.80) st.clapApart = true; }
    L.clap = t - st.clapT < 1600 ? 1 : 0;
    // 손 흔들기: 손목이 팔꿈치보다 위에서 옆으로 왔다 갔다 한다
    let waving = false; [arm.L, arm.R].forEach((a, i) => { const w = st.wave[i]; if (!a.ok || !a.above || a.up < -0.35) { w.x = null; w.turns.length = 0; return; }
      if (w.x == null) { w.x = a.x; w.dir = 0; return; } const dx = a.x - w.x; if (Math.abs(dx) > 0.10) { const dir = Math.sign(dx); if (w.dir && dir !== w.dir) w.turns.push(t); w.dir = dir; w.x = a.x; }
      while (w.turns.length && t - w.turns[0] > 1900) w.turns.shift(); if (w.turns.length >= 2) waving = true; });
    if (waving) st.waveT = t; B.waving = t - st.waveT < 900; L.wave = B.waving ? 1 : 0;
    // 앉았다 일어서기: 어깨가 서 있을 때보다 내려간 만큼
    const shY = (SL.y + SR.y) / 2 / sc; if (st.base == null) st.base = shY; st.base = Math.min(shY, st.base + 0.03 * dt);
    const rawSq = c01((shY - st.base - 0.10) / 0.55); L.squat = fit('squat', rawSq, dt); B.pose.squat = L.squat; B.pose.lean = 0.3 * L.squat;
    if (L.squat > 0.6) st.sq = true; if (st.sq && L.squat < 0.22) { st.sq = false; st.ev.push('stand'); }
    // 움직이고 있는가(무슨 몸짓인지 몰라도 아무 일도 일어나지 않는 일은 없게)
    const wn = arms.map((a) => [a.x, a.y]); if (st.prevW && st.prevW.length === wn.length) { for (let i = 0; i < wn.length; i++) moving += Math.hypot(wn[i][0] - st.prevW[i][0], wn[i][1] - st.prevW[i][1]) / dt; } st.prevW = wn;
    B.moving += (moving - B.moving) * Math.min(1, dt * 6);
    // 가장 가까운 몸짓
    const cand = [['wave', L.wave * 0.9], ['clap', L.clap * 0.85], ['squat', L.squat], ['push', L.push], ['up', L.up], ['open', L.open]].sort((a, b) => b[1] - a[1]);
    B.name = cand[0][1] > 0.32 ? cand[0][0] : null;
  }
  // 장마다 한 번: 이번 장의 일들을 내놓고, 아이가 안 보이면 조용히 놓는다
  function tick(now = performance.now()) {
    B.events = st.ev; st.ev = [];
    if (B.seen && now - st.lastSeen > 700) { B.seen = false; B.name = null; B.waving = false; B.moving = 0; for (const k in B.level) B.level[k] = 0; st.base = null; st.prevW = null; }
  }

  async function start() {
    if (km || busy) return B.on; busy = true; B.error = null;
    try {
      await loadEngine();
      video = document.createElement('video'); video.muted = true; video.playsInline = true; video.setAttribute('playsinline', '');
      Object.assign(video.style, { position: 'fixed', width: '2px', height: '2px', opacity: '0', pointerEvents: 'none', left: '0', top: '0' }); document.body.append(video);
      canvas = document.createElement('canvas'); canvas.width = 640; canvas.height = 480;        // 화면에 붙이지 않는다
      km = window.KMotion.create({ video, canvas, modes: ['pose'], activity: 'copy', modelBase: MODELS, rangeButton: false });
      km.onFrame = (f) => { if (f.fresh !== false) feed(f.pose, f.t ?? performance.now()); };
      await km.start(); B.on = true; B.source = km.modelSource;
    } catch (e) { B.error = (e && e.message) || 'camera'; try { km && km.stop(); } catch (_) {} km = null; if (video) { video.remove(); video = null; } B.on = false; }
    busy = false; return B.on;
  }
  function stop() { if (km) { try { km.stop(); } catch (_) {} km = null; } if (video) { video.remove(); video = null; } B.on = false; B.seen = false; }
  return B;
}

// 확인용: 몸짓에서 관절을 지어낸다(인식 → 주인공의 팔까지 한 바퀴를 화면 없이 돌려 본다)
export function puppet(name, a = 1, t = 0, opt = {}) {
  const P = gesture(name, a, t, opt), sc = opt.scale || 90, cx = 320, shY = 200 + (P.squat || 0) * (opt.drop ?? 0.6) * sc, p = [];
  for (let i = 0; i < 33; i++) p.push({ x: cx, y: shY, z: 0, v: 0 });
  const put = (i, x, y, z = 0) => { p[i] = { x, y, z, v: 1 }; };
  for (const [sd, s, si, ei, wi] of [['L', -1, 11, 13, 15], ['R', 1, 12, 14, 16]]) {
    const sx = cx + s * sc / 2, ua = (opt.reach ?? 1) * 0.62 * sc, fa = (opt.reach ?? 1) * 0.58 * sc, A = P[sd];
    put(si, sx, shY); const ex = sx + s * A.u[0] * ua, ey = shY - A.u[1] * ua, ez = -A.u[2] * ua / 640; put(ei, ex, ey, ez); put(wi, ex + s * A.f[0] * fa, ey - A.f[1] * fa, ez - A.f[2] * fa / 640);
  }
  put(23, cx - sc * 0.3, shY + sc * 1.3); put(24, cx + sc * 0.3, shY + sc * 1.3);
  return p;
}
