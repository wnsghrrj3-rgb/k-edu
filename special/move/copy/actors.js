// 두 아이: 편의점 조각의 아이 모델(scenes/store/assets/people.glb 의 kid)을 그대로 가져다 쓴다. 새로 만들지 않는다.
// 이 조각에 필요한 몸짓만 여기서 더한다. 숨쉬기는 모델에 든 움직임(kid_idle)이고, 팔 · 다리 · 고개는 그 위에 뼈를 겨누어 얹는다.
//
//   const cast = await loadCast();              // 모델을 한 번 읽는다
//   const a = cast.make({ top: 0x…, … });       // 아이 한 명(색만 다르다)
//   a.place(x, y, z, yaw)  · a.lookAt(vec3 | null)
//   a.target = pose                             // 몸짓(아래 gesture() 가 만든다). 매 장 조금씩 따라간다
//   a.tick(dt, t)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
const D = Math.PI / 180;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const mix3 = (a, b, k) => { const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k, l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
// 몸의 앞면에서 본 팔의 각(0 = 아래, 90 = 옆, 180 = 위)을 방향으로. [바깥, 위, 앞]
const side = (deg, fwd = 0) => { const a = deg * D, c = Math.sqrt(Math.max(0, 1 - fwd * fwd)); return [Math.sin(a) * c, -Math.cos(a) * c, fwd]; };

// ── 몸짓. 팔 하나는 { u: 위팔의 방향, f: 아래팔의 방향 }. 방향은 그 아이 몸의 [바깥, 위, 앞].
export const GESTURES = ['up', 'open', 'clap', 'wave', 'squat', 'push'];
const REST = { u: side(11, 0.03), f: mix3(side(8, 0.2), side(8, 0.2), 0) };
const restPose = (t = 0, ph = 0) => { const b = 0.012 * Math.sin(t * 0.9 + ph); return { L: { u: side(11 + b * 60, 0.03), f: side(8 + b * 40, 0.2) }, R: { u: side(11 - b * 40, 0.03), f: side(8 - b * 60, 0.2) }, squat: 0, lean: 0 }; };
//   gesture(name, a, t, opt)   a = 0(가만히) … 1(다 한 모습). t = 흐르는 시간(손뼉 · 손 흔들기의 박자). opt.arm = 'L' | 'R'(손 흔드는 팔)
export function gesture(name, a = 1, t = 0, opt = {}) {
  const P = restPose(t, opt.ph || 0); a = clamp01(a);
  const both = (u, f) => { P.L = { u, f }; P.R = { u, f }; };
  if (name === 'up') { const k = ease(a); both(side(11 + 143 * k, 0.03 + 0.07 * Math.sin(Math.PI * k)), side(8 + 150 * k, 0.2 * (1 - k) + 0.04)); }
  else if (name === 'open') { const k = ease(a); both(side(11 + 82 * k, 0.03), side(8 + 87 * k, 0.2 * (1 - k) + 0.04)); }
  else if (name === 'push') {
    const ready = { u: [0.30, -0.90, -0.30], f: [-0.10, 0.42, 0.90] }, out = { u: [0.10, -0.10, 0.99], f: [0.03, 0.03, 1.0] };
    const k1 = ease(a / 0.4), k2 = ease((a - 0.4) / 0.6);
    both(mix3(mix3(REST.u, ready.u, k1), out.u, k2), mix3(mix3(REST.f, ready.f, k1), out.f, k2)); P.lean = 0.10 * k2;
  } else if (name === 'clap') {
    const k = ease(a), beat = opt.beat ?? (0.5 + 0.5 * Math.cos(t * Math.PI * 2 / (opt.period || 1.5)));       // 1 = 두 손이 닿음
    const c = ease(beat), u = mix3([0.42, -0.80, 0.42], [0.31, -0.82, 0.49], c), f = mix3([-0.22, 0.36, 0.90], [-0.79, 0.30, 0.53], c);
    both(mix3(REST.u, u, k), mix3(REST.f, f, k));
  } else if (name === 'wave') {
    const k = ease(a), s = Math.sin(t * Math.PI * 2 / (opt.period || 1.3)), arm = opt.arm === 'L' ? 'L' : 'R';
    P[arm] = { u: mix3(REST.u, [0.80, 0.22, 0.26], k), f: mix3(REST.f, [0.22 + 0.42 * s, 0.90, 0.20], k) };
  } else if (name === 'squat') {
    const k = ease(a); P.squat = k; P.lean = 0.30 * k; both(mix3(REST.u, [0.20, -0.72, 0.62], k), mix3(REST.f, [0.02, -0.30, 0.95], k));
  }
  else if (name === 'hold') { const k = ease(a); both(mix3(REST.u, [0.20, -0.66, 0.62], k), mix3(REST.f, [-0.30, 0.10, 0.95], k)); P.lean = 0.08 * k; }
  // 감정 온도계와 의사소통판의 그림에 쓰는 몸짓
  else if (name === 't2') both([0.16, -0.86, 0.34], [-0.62, -0.28, 0.74]);
  else if (name === 't3' || name === 'no') both([0.20, -0.74, 0.58], [-0.84, 0.46, 0.28]);
  else if (name === 't4') both([0.62, 0.30, 0.62], [-0.72, 0.66, -0.20]);
  else if (name === 't5') { both([0.62, 0.30, 0.62], [-0.72, 0.66, -0.20]); P.squat = 0.8; P.lean = 0.3; }
  else if (name === 'more') both([0.31, -0.82, 0.49], [-0.79, 0.30, 0.53]);
  else if (name === 'stop') { P.R = { u: [0.22, -0.30, 0.92], f: [0.04, 0.62, 0.78] }; }
  else if (name === 'help') { P.R = { u: side(150, 0.08), f: side(165, 0.05) }; }
  // 멈춰요(move/stop)에서 쓰는 몸짓: 제자리 걷기(팔을 번갈아 흔들고 무릎을 번갈아 든다) · 손 내밀기(한 손을 옆으로)
  else if (name === 'walk') { const k = ease(a), ph = t * Math.PI * 2 / (opt.period || 1.5), sw = Math.sin(ph) * k; P.L = { u: side(11, 0.03 + 0.42 * sw), f: side(8, 0.24 + 0.36 * sw) }; P.R = { u: side(11, 0.03 - 0.42 * sw), f: side(8, 0.24 - 0.36 * sw) }; P.march = k; P.marchPh = ph; }
  else if (name === 'handout') { const k = ease(a); P.R = { u: mix3(REST.u, side(58, 0.16), k), f: mix3(REST.f, side(66, 0.2), k) }; }
  else if (name === 'sit') { const k = ease(a); P.sit = k; both(mix3(REST.u, [0.26, -0.80, 0.50], k), mix3(REST.f, [0.02, -0.42, 0.90], k)); }
  return P;
}
export const rest = restPose;

const BONES = ['hips', 'spine', 'chest', 'neck', 'head', 'shoulder.L', 'upperarm.L', 'forearm.L', 'hand.L', 'shoulder.R', 'upperarm.R', 'forearm.R', 'hand.R', 'thigh.L', 'shin.L', 'foot.L', 'thigh.R', 'shin.R', 'foot.R'];

export async function loadCast(url = new URL('../../scenes/store/assets/people.glb', import.meta.url).href) {
  const gltf = await new GLTFLoader().loadAsync(url);
  const src = gltf.scene.getObjectByName('kid'); if (!src) throw new Error('kid');
  const idle = gltf.animations.find((c) => c.name === 'kid_idle');
  return { make: (look) => makeActor(src, idle, look) };
}

function makeActor(src, idle, look = {}) {
  const root = SkeletonUtils.clone(src); root.position.set(0, 0, 0);
  const holder = new THREE.Group(); holder.add(root);
  // 색만 바꾼다(재질은 아이마다 따로 가진다)
  const mats = new Map();
  root.traverse((o) => {
    if (!o.isMesh) return; o.frustumCulled = false;
    const one = (m) => { if (!mats.has(m)) { const c = m.clone(); const key = (m.name || '').replace(/^kid_/, ''); if (look[key] != null) c.color.set(look[key]); mats.set(m, c); } return mats.get(m); };
    o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material);
  });
  const B = {};
  for (const n of BONES) { const re = new RegExp('^' + n.replace('.', '[.]?') + '(_[0-9]+)?$'); root.traverse((o) => { if (!B[n] && o.isBone && re.test(o.name)) B[n] = o; }); }
  const mixer = new THREE.AnimationMixer(root); if (idle) mixer.clipAction(idle).play();
  // 세워 둔 모습(움직임을 얹기 전)의 뼈 값. 팔과 다리는 매 장 여기서부터 겨눈다
  holder.updateMatrixWorld(true);
  const bind = {}, bindW = {};
  for (const n of BONES) { bind[n] = B[n].quaternion.clone(); bindW[n] = B[n].getWorldQuaternion(new THREE.Quaternion()); }
  const hipY = B.hips.position.y, L1 = B['shin.L'].position.length(), L2 = B['foot.L'].position.length();

  const A = {
    holder, root, bones: B, mixer, mats: [...mats.values()], yaw: 0, fwd: V(0, 0, 1), right: V(-1, 0, 0),
    target: restPose(), cur: restPose(), follow: 0.09, gaze: null, gazeNow: { yaw: 0, pitch: 0 }, phase: Math.random() * 6, pace: 1,
    place(x, y, z, yaw) { holder.position.set(x, y, z); holder.rotation.y = yaw; A.yaw = yaw; A.fwd.set(Math.sin(yaw), 0, Math.cos(yaw)); A.right.crossVectors(A.fwd, UP); holder.updateMatrixWorld(true); },
    lookAt(p) { A.gaze = p; },
    // 몸의 [바깥, 위, 앞]을 세상의 방향으로
    dir(d, s, out = V()) { return out.set(0, 0, 0).addScaledVector(A.right, d[0] * s).addScaledVector(UP, d[1]).addScaledVector(A.fwd, d[2]).normalize(); },
    hand(sd, out = V()) { const h = B['hand.' + sd]; h.updateWorldMatrix(true, false); const e = h.matrixWorld.elements; return out.setFromMatrixPosition(h.matrixWorld).add(V(e[4], e[5], e[6]).normalize().multiplyScalar(0.06)); },
    chest(out = V()) { B.chest.updateWorldMatrix(true, false); return out.setFromMatrixPosition(B.chest.matrixWorld); },
    tick,
  };

  const pb = V(), pc = V(), dq = new THREE.Quaternion(), wq = new THREE.Quaternion(), pq = new THREE.Quaternion(), tv = V(), q1 = new THREE.Quaternion(), e1 = new THREE.Euler();
  function aim(b, ch, dir) {
    b.updateWorldMatrix(true, true);
    pb.setFromMatrixPosition(b.matrixWorld); pc.setFromMatrixPosition(ch.matrixWorld).sub(pb).normalize();
    dq.setFromUnitVectors(pc, dir); b.getWorldQuaternion(wq).premultiply(dq); b.parent.getWorldQuaternion(pq).invert().multiply(wq); b.quaternion.copy(pq); b.updateWorldMatrix(false, true);
  }
  function tick(dt, t) {
    for (const n of BONES) B[n].quaternion.copy(bind[n]);      // 움직임에 값이 없는 뼈(정강이 등)가 앞 장의 모습으로 남지 않게
    mixer.update(dt * A.pace);
    // 몸짓을 조금씩 따라간다(끊기지 않게, 그러나 늦지 않게)
    const k = A.follow <= 0 ? 1 : 1 - Math.exp(-dt / A.follow), C = A.cur, T = A.target;
    for (const sd of ['L', 'R']) { C[sd].u = mix3(C[sd].u, T[sd].u, k); C[sd].f = mix3(C[sd].f, T[sd].f, k); }
    C.squat += ((T.squat || 0) - C.squat) * k; C.lean += ((T.lean || 0) - C.lean) * k; C.sit = (C.sit || 0) + ((T.sit || 0) - (C.sit || 0)) * k;
    // 앉기: 골반을 내리고, 무릎을 앞으로 굽히고, 발은 땅에 그대로
    const sq = clamp01(C.squat), al = sq * 68 * D, be = sq * 27 * D;      // 넓적다리는 앞으로, 정강이는 조금 앞으로 기울고, 엉덩이는 뒤로 빠진다
    B.hips.position.y -= L1 * (1 - Math.cos(al)) + L2 * (1 - Math.cos(be)); B.hips.position.z -= L1 * Math.sin(al) - L2 * Math.sin(be);
    // 풀밭에 앉기: 엉덩이를 땅에 대고 무릎을 세운다
    const si = clamp01(C.sit || 0);
    if (si > 0.002) { const td = mix3([0, -1, 0], [0.22, 0.34, 0.90], si), sd2 = mix3([0, -1, 0], [-0.10, -0.80, 0.58], si);
      B.hips.position.y -= L1 * (1 + td[1]) + L2 * (1 + sd2[1]) - 0.02 * si; B.hips.position.z -= 0.5 * (L1 * td[2] + L2 * sd2[2]);
      for (const [sd, s] of [['L', -1], ['R', 1]]) { const th = B['thigh.' + sd], sh = B['shin.' + sd], ft = B['foot.' + sd];
        aim(th, sh, A.dir(td, s, tv)); aim(sh, ft, A.dir(sd2, s, tv)); holder.getWorldQuaternion(q1).multiply(bindW['foot.' + sd]); sh.getWorldQuaternion(pq).invert().multiply(q1); ft.quaternion.copy(pq); } }
    if (C.lean > 0.002) aim(B.spine, B.chest, tv.copy(UP).multiplyScalar(Math.cos(C.lean * 1.3)).addScaledVector(A.fwd, Math.sin(C.lean * 1.3)).normalize());
    if (sq > 0.002) for (const [sd, s] of [['L', -1], ['R', 1]]) {
      const th = B['thigh.' + sd], sh = B['shin.' + sd], ft = B['foot.' + sd], o = 0.16 * Math.sin(al);
      aim(th, sh, A.dir([o, -Math.cos(al), Math.sin(al)], s, tv)); aim(sh, ft, A.dir([-o * L1 / L2, -Math.cos(be), -Math.sin(be)], s, tv));
      holder.getWorldQuaternion(q1).multiply(bindW['foot.' + sd]); sh.getWorldQuaternion(pq).invert().multiply(q1); ft.quaternion.copy(pq);
    }
    // 제자리 걷기: 무릎을 번갈아 든다(발은 땅과 나란히). 몸짓이 주는 값(march)이나 밖에서 준 값(A.marchK: 아이의 움직임) 가운데 큰 쪽
    C.march = (C.march || 0) + ((T.march || 0) - (C.march || 0)) * k; const mk = Math.max(C.march, A.marchK || 0); A.mph = (A.mph || 0) + dt * Math.PI * 2 / 1.5;
    if (mk > 0.002 && sq < 0.05 && si < 0.05) { const ph = T.marchPh != null && C.march >= (A.marchK || 0) ? T.marchPh : A.mph;
      for (const [sd, s, o] of [['L', -1, Math.PI], ['R', 1, 0]]) { const lift = Math.max(0, Math.sin(ph + o)) * mk; if (lift < 0.002) continue; const th = B['thigh.' + sd], sh = B['shin.' + sd], ft = B['foot.' + sd], al2 = lift * 46 * D, be2 = lift * 34 * D;
        aim(th, sh, A.dir([0, -Math.cos(al2), Math.sin(al2)], s, tv)); aim(sh, ft, A.dir([0, -Math.cos(be2), -Math.sin(be2)], s, tv)); holder.getWorldQuaternion(q1).multiply(bindW['foot.' + sd]); sh.getWorldQuaternion(pq).invert().multiply(q1); ft.quaternion.copy(pq); } }
    // 팔: 세워 둔 모습에서부터 겨눈다
    for (const [sd, s] of [['L', -1], ['R', 1]]) {
      const so = B['shoulder.' + sd], ua = B['upperarm.' + sd], fa = B['forearm.' + sd], ha = B['hand.' + sd], p = C[sd];
      so.quaternion.copy(bind['shoulder.' + sd]); ua.quaternion.copy(bind['upperarm.' + sd]); fa.quaternion.copy(bind['forearm.' + sd]); ha.quaternion.copy(bind['hand.' + sd]);
      aim(so, ua, A.dir([1, 0.05 + 0.50 * Math.max(0, p.u[1]) - 0.04, 0.02 + 0.22 * Math.max(0, p.u[2])], s, tv));
      aim(ua, fa, A.dir(p.u, s, tv)); aim(fa, ha, A.dir(p.f, s, tv));
    }
    // 고개: 보는 곳으로 천천히
    let gy = 0, gp = 0;
    if (A.gaze) { B.head.updateWorldMatrix(true, false); tv.setFromMatrixPosition(B.head.matrixWorld); tv.subVectors(A.gaze, tv); const f = tv.dot(A.fwd), l = -tv.dot(A.right), h = Math.hypot(f, l) || 1; gy = Math.max(-1.0, Math.min(1.0, Math.atan2(l, f))); gp = Math.max(-0.4, Math.min(0.45, -Math.atan2(tv.y, h))); }
    const gk = 1 - Math.exp(-dt / 0.45); A.gazeNow.yaw += (gy - A.gazeNow.yaw) * gk; A.gazeNow.pitch += (gp - A.gazeNow.pitch) * gk;
    for (const [n, w] of [['neck', 0.4], ['head', 0.6]]) { q1.setFromEuler(e1.set(A.gazeNow.pitch * w, A.gazeNow.yaw * w, 0, 'YXZ')); B[n].quaternion.multiply(q1); }
    holder.updateMatrixWorld(true);
  }
  return A;
}

// ── 몸짓을 해 보이는 사람(친구, 그리고 카드를 눌렀을 때의 주인공). 느리고 크고 또렷하게, 시작하기 전에 잠깐 가만히 선다.
//   p.do('up', { still, dur })  →  가만히 → 천천히 몸짓 → 한 채로 있는다     p.release()  →  천천히 내린다
//   p.tick(dt) 뒤에 p.pose(몸짓) · p.level{ up, open, push, squat, clap, wave } · p.events['clap' | 'stand' | 'pushed'] · p.name · p.a
export function createPerformer(opt = {}) {
  const P = { name: null, a: 0, to: 0, dur: 1.8, still: 0, t: 0, ph: 0, next: null, events: [], level: { up: 0, open: 0, push: 0, squat: 0, clap: 0, wave: 0 }, pose: restPose(), arm: opt.arm || 'R', phase: opt.ph || 0, slow: 1, waving: false, reps: 0, holdT: 0 };
  P.do = (name, o = {}) => { if (P.name === name && P.to === 1) return; const job = { name, still: o.still ?? 0.7, dur: o.dur ?? 1.8, amount: o.amount ?? 1 }; if (P.name && P.a > 0.02 && P.name !== name) { P.to = 0; P.next = job; } else start(job); };
  function start(j) { P.name = j.name; P.to = j.amount; P.dur = j.dur; P.still = P.a > 0.02 ? 0 : j.still; P.ph = 0; P.reps = 0; P.holdT = 0; P.next = null; }
  P.release = (dur) => { P.to = 0; P.next = null; if (dur) P.dur = dur; };
  P.set = (name, a) => { P.name = name; P.a = P.to = a; P.still = 0; P.next = null; };      // 값을 바로 넣는다(따라 하는 친구)
  P.tick = (dt) => {
    P.t += dt; P.events.length = 0; const sl = P.slow;
    if (P.still > 0) P.still -= dt; else if (P.name) { const d = dt / (P.dur * sl); P.a = P.a < P.to ? Math.min(P.to, P.a + d) : Math.max(P.to, P.a - d * 1.15); }
    if (P.name && P.a <= 0 && P.to === 0) { P.name = null; if (P.next) start(P.next); }
    const L = P.level; L.up = L.open = L.push = L.squat = L.clap = L.wave = 0; P.waving = false; let pose;
    const full = P.a >= 0.98; if (full) P.holdT += dt;
    if (P.name === 'clap') { let beat = 0; if (P.a > 0.9) { const before = P.ph; P.ph += dt / (1.7 * sl); beat = 0.5 - 0.5 * Math.cos(P.ph * Math.PI * 2); if (Math.floor(P.ph + 0.5) > Math.floor(before + 0.5)) { P.events.push('clap'); P.reps++; } } L.clap = P.a; pose = gesture('clap', P.a, 0, { beat }); }
    else if (P.name === 'wave') { if (P.a > 0.8) { P.ph += dt / sl; P.waving = true; } L.wave = P.a; pose = gesture('wave', P.a, P.ph, { arm: P.arm, period: 1.5 }); }
    else if (P.name === 'squat') { let dep = 0; if (P.a > 0.9) { const before = P.ph; P.ph += dt / (4.4 * sl); const f = P.ph - Math.floor(P.ph); dep = f < 0.34 ? ease(f / 0.34) : f < 0.46 ? 1 : f < 0.80 ? 1 - ease((f - 0.46) / 0.34) : 0; if (f >= 0.80 && before - Math.floor(before) < 0.80 && Math.floor(before) === Math.floor(P.ph)) { P.events.push('stand'); P.reps++; } } L.squat = dep; pose = gesture('squat', dep); }
    else if (P.name) { if (P.name in L) L[P.name] = P.a; pose = gesture(P.name, P.a, P.t); if (P.name === 'push' && full && P.holdT - dt < 0.01) P.events.push('pushed'); }
    else pose = restPose(P.t, P.phase);
    P.pose = pose; return pose;
  };
  return P;
}
