/* 공통 엔진 · 작은 동물 — 오리 · 토끼(새 구역 넷 설계 4장: 고고와 같은 솜씨의 둥근 몸 + 그 동물의 표지 하나. 뒤뚱 · 깡충 같은 단순한 움직임만).
 * 모형은 assets/<종류>.glb(tools/make_critters.py 가 빚는다). 뼈대 없이 덩어리 몇 개를 코드가 움직인다 — 여럿(오리 가족)을 세워도 가볍다.
 * 약속(놀이가 기대는 것 — 바꾸지 않는다):
 *   const c = await createCritter(scene, 'duck' | 'rabbit', { size })        같은 종류를 여럿 만들면 모형은 한 번만 받는다
 *   c.root(Group) · c.state = { pos:Vector3(x · z 만), y(땅에서 뜬 높이), heading(0 = +z 쪽을 본다 · 고고와 같다), size, gait, v(지금 빠르기), air(공중인가) }
 *   c.place(x, z, heading) · c.setGait('idle' | 'walk' | 'run')   walk = 오리는 뒤뚱뒤뚱 · 토끼는 깡충깡충, run = 더 빠르고 크게
 *   c.hop(높이, 걸리는 초)(제자리 · 가면서 한 번 폴짝) · c.squash(세기)(납작해졌다 펴진다 — 놀람 · 내려앉음) · c.mood('idle' | 'joy' | 'wow' | 'sleep')(눈)
 *   c.lookAt(Vector3 | null)(고개 · 눈길) · c.flap(초)(오리 날개 · 토끼 귀를 파닥인다) · c.head(out)(머리 위 자리 — 낱말이 뜰 곳) · c.update(dt)
 * 자리를 옮기는 것(pos)은 놀이가 한다. 이 부품은 그 자리에서 몸이 어떻게 움직이는지만 맡는다(걸음마다 뒤뚱 · 통통).
 *
 * 덧붙인 것(약속에 더한 것 — 안 써도 된다):
 *   state.v 가 0.01 보다 크면 걸음 빠르기를 거기에 맞춘다(없으면 gait 기본값) · state.lift(지금 발이 땅에서 뜬 높이 — 폴짝 + 토끼의 깡충 · 세계 단위) · state.air 는 hop() 으로 뜬 동안만 참
 *   hop(높이, 초): 높이는 제 몸 크기 기준(size 를 곱해 뜬다). 처음 14% 는 웅크리고, 「초」가 끝나는 때에 내려앉는다(그때 납작)
 *   c.peep(초)(오리가 부리를 벌린다 · 토끼는 고개를 까딱 — 소리를 낼 때) · c.parts(이름 → 물체: body · head · beak … — 머리에 모자를 씌울 때 parts.head 에 붙인다) · c.ready(진짜 모형이 섰나) · c.remove()
 * 움직임(전부 update(dt) 의 dt 로만 흐른다 · 무작위는 마리마다 정해진 씨앗):
 *   idle 숨 쉬기 · 깜박임 · 가끔 고개 갸웃 · 꼬리 까딱(토끼는 귀 까딱) / 오리 walk 뒤뚱뒤뚱(몸이 좌우로 기울고 발이 번갈아 · 고개가 앞뒤로) · run 날개를 파닥이며 허둥지둥
 * 묶음 7-2 에 더한 종류: cat · dog · owl(tools/make_critters2.py) · cow · chicken · pig(tools/make_barnyard.py) — 표의 like 로 뒤뚱(duck) · 깡충(rabbit) 가운데 하나를 닮는다.
 *   뒤뚱 쪽 덧몸짓(표에 ear · arm · swish 가 있을 때만): 귀가 뒤늦게 따라옴(늘어진 귀는 달리면 펄럭) · 앞발을 발과 엇갈려 저음 · 꼬리 살랑 · jaw 조각이 있으면 peep 에 입이 열림(강아지)
 *   토끼 walk 깡충깡충(웅크렸다 펴며 통통) · run 길게 쭉쭉 · 귀가 뒤로 눕는다 / 귀 · 꼬리 · 날개는 용수철로 뒤늦게 따라온다 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// 덧수치(뒤뚱 쪽 동물만 · 없으면 그 몸짓이 없다): ear { k 세기, hang 늘어진 귀인가 } 귀가 뒤늦게 따라온다 · arm 걸을 때 앞발을 젓는 세기 · swish 가만있을 때 꼬리를 살랑이는 세기
// 수치: h 키(낱말이 뜨는 높이의 바탕) · cy 몸 가운데 높이 · eye 눈높이 · walk/run { f 한 바퀴/초(오리 = 두 걸음 · 토끼 = 한 번 깡충), len 한 바퀴에 가는 길이(제 몸 크기 기준) } · sway 좌우 기울기 · bob 통통 높이
export const CRITTER = { VER: 3,
  duck:   { h: 0.5,  cy: 0.17, eye: 0.39, walk: { f: 1.45, len: 0.30 }, run: { f: 3.1, len: 0.46 }, fMin: 0.8, fMax: 4.4, sway: 0.21, bob: 0.016, step: 2.9 },
  cow:     { like: 'duck', h: 0.80, cy: 0.24, eye: 0.60, walk: { f: 1.15, len: 0.36 }, run: { f: 2.5, len: 0.52 }, fMin: 0.7, fMax: 3.6, sway: 0.15, bob: 0.014, step: 2.4, ear: { k: 0.35 }, arm: 0.5, swish: 0.28 },
  chicken: { like: 'duck', h: 0.56, cy: 0.17, eye: 0.40, walk: { f: 1.7,  len: 0.28 }, run: { f: 3.4, len: 0.44 }, fMin: 0.9, fMax: 4.8, sway: 0.15, bob: 0.018, step: 3.1 },
  pig:     { like: 'duck', h: 0.60, cy: 0.20, eye: 0.48, walk: { f: 1.35, len: 0.32 }, run: { f: 2.9, len: 0.48 }, fMin: 0.8, fMax: 4.0, sway: 0.18, bob: 0.015, step: 2.7, ear: { k: 0.30 }, arm: 0.55 },
  cat:    { like: 'duck', h: 0.57, cy: 0.17, eye: 0.40, walk: { f: 1.6,  len: 0.30 }, run: { f: 3.3, len: 0.50 }, fMin: 0.8, fMax: 4.6, sway: 0.09, bob: 0.014, step: 2.9, ear: { k: 0.28 }, arm: 0.55, swish: 0.20 },
  dog:    { like: 'duck', h: 0.50, cy: 0.17, eye: 0.40, walk: { f: 1.7,  len: 0.30 }, run: { f: 3.4, len: 0.50 }, fMin: 0.8, fMax: 4.6, sway: 0.13, bob: 0.024, step: 2.9, ear: { k: 0.75, hang: true }, arm: 0.6 },
  owl:    { like: 'duck', h: 0.55, cy: 0.17, eye: 0.40, walk: { f: 1.35, len: 0.26 }, run: { f: 3.0, len: 0.40 }, fMin: 0.8, fMax: 4.2, sway: 0.24, bob: 0.012, step: 2.9, ear: { k: 0.30 } },
  rabbit: { h: 0.75, cy: 0.17, eye: 0.40, walk: { f: 1.9,  len: 0.34 }, run: { f: 2.8, len: 0.62 }, fMin: 1.2, fMax: 4.0, sway: 0.04, bob: 0.14,  step: 1.9 } };
const T = { SQ_K: 90, SQ_C: 9,                       // 납작 용수철: 세기 · 잦아듦
  HOP_PRE: 0.14, HOP_CROUCH: 0.16, HOP_LAND: 2.0,    // 폴짝: 웅크리는 몫 · 웅크리는 깊이 · 내려앉을 때 납작해지는 세기
  BLINK: 0.2, EYE_SHUT: 0.16,                        // 깜박임 길이(초) · 이보다 감기면 눈 대신 금을 보인다
  EAR_K: [135, 115], EAR_C: [6.2, 5.4],              // 귀 용수철(왼 · 오른이 조금 달라 따로 논다)
  WING_K: 170, WING_C: 9, TAIL_K: 120, TAIL_C: 6 };
const packs = {}, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, frac = x => x - Math.floor(x), TAU = Math.PI * 2;
const load = kind => packs[kind] || (packs[kind] = new GLTFLoader().loadAsync(new URL(`../assets/${kind}.glb?v=${CRITTER.VER}`, import.meta.url).href).then(g => g.scene).catch(() => null));
const SHADOW = new Set(['body', 'head', 'earL', 'earR', 'wingL', 'wingR', 'tail', 'footL', 'footR']);   // 그림자는 큰 조각만
const PUPIL_S2 = Math.sin(36 * Math.PI / 180) ** 2, PUPIL_C = Math.cos(36 * Math.PI / 180);                // 눈동자 껍질의 반 각(make_critters.py 와 같다)
let born = 0;
/** 모형을 못 받았을 때 서는 둥근 덩어리(임시). */
function blob(kind) {
  const g = new THREE.Group(), m = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }), b = (r, c, x, y, z) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), m(c)); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  if (kind === 'duck') { b(0.22, '#ffd85e', 0, 0.22, 0); b(0.15, '#ffd85e', 0, 0.46, 0.1); b(0.06, '#f08a3c', 0, 0.44, 0.25).scale.set(1, 0.5, 1.2); } else { b(0.22, '#f4efe6', 0, 0.24, 0); b(0.16, '#f4efe6', 0, 0.5, 0.06); for (const sx of [-1, 1]) b(0.06, '#f4efe6', sx * 0.07, 0.78, 0.02).scale.set(0.8, 2.6, 0.5); }
  return g;
}
const spring = (s, to, k, c, dt) => { s.v += (k * (to - s.x) - c * s.v) * dt; s.x += s.v * dt; return s.x; };

export async function createCritter(scene, kind = 'duck', o = {}) {
  const src = await load(kind), model = src ? src.clone(true) : blob(kind), root = new THREE.Group(), tilt = new THREE.Group(), K = CRITTER[kind] || CRITTER.duck, duck = (K.like || kind) !== 'rabbit';      // like = 몸놀림을 닮을 종류('duck' 뒤뚱 · 'rabbit' 깡충) — 새 동물은 표에 한 줄만 더한다
  tilt.position.y = K.cy; model.position.y = -K.cy; tilt.add(model); root.add(tilt); scene.add(root);          // root(자리 · 크기 · 납작) › tilt(몸 가운데를 축으로 숙임) › 모형
  const parts = {}, rest = {}, none = new THREE.Object3D();
  model.traverse(m => { if (m.isMesh) { m.castShadow = !src || SHADOW.has(m.name); m.receiveShadow = false; } if (m.name) { parts[m.name] = m; rest[m.name] = m.position.clone(); } });
  const P = n => parts[n] || none, R0 = n => rest[n] || none.position;
  const body = P('body'), head = P('head'), tail = P('tail'), eyes = ['L', 'R'].map(n => ({ eye: P('eye' + n), pupil: P('pupil' + n), shut: P('shut' + n), joy: P('joy' + n) }));
  const feet = [P('footL'), P('footR')], f0 = [R0('footL'), R0('footR')], sideOf = [1, -1];
  const wings = [P('wingL'), P('wingR')], ears = [P('earL'), P('earR')], arms = [P('armL'), P('armR')], beak = P('beak'), jaw = P('jaw');
  let seed = (++born * 7919 + (duck ? 13 : 71)) % 233280; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;   // 마리마다 정해진 무작위(깜박임 · 갸웃의 때)
  const S = { pos: new THREE.Vector3(), y: 0, heading: 0, size: o.size ?? 1, gait: 'idle', v: 0, air: false, lift: 0, ph: 0, sq: 0, sqV: 0, flap: 0, mood: 'idle', lookAt: null, clock: rnd() * 10 };
  const I = { wk: 0, rn: 0, hopT: -1, hopH: 0, hopD: 0.4, flapT: 0, flapD: 0, peepT: 0, peepD: 0, yaw: 0, pit: 0, tilt: 0, tiltTo: 0, tiltIn: 1.5 + rnd() * 3, wagIn: 1 + rnd() * 3, wag: 0,
    blinkIn: 0.8 + rnd() * 3, blink: -1, eo: 1, es: 1, pk: 1, droop: 0, joy: 0, wow: 0, jaw: 0, arm: 0, py: 0, yv: 0, ph0: 0, yr: 0, first: true,
    ear: [{ x: 0, v: 0 }, { x: 0, v: 0 }], earZ: [{ x: 0, v: 0 }, { x: 0, v: 0 }], wing: [{ x: 0, v: 0 }, { x: 0, v: 0 }], tailX: { x: 0, v: 0 }, tailY: { x: 0, v: 0 }, nod: { x: 0, v: 0 } };

  function update(dt) {
    if (!(dt > 0)) return; dt = Math.min(dt, 0.05); S.clock += dt; const t = S.clock, ease = r => 1 - Math.exp(-r * dt);
    // 1) 걸음: 걷는 만큼(wk) · 달리는 만큼(rn)이 부드럽게 오르내리고, 한 바퀴의 자리(ph)가 빠르기에 맞춰 흐른다
    const moving = S.gait === 'walk' || S.gait === 'run' ? 1 : 0; if (moving && I.wk < 0.02) S.ph = 0;                       // 서 있다 떠날 때는 첫걸음부터
    I.wk += (moving - I.wk) * ease(9); I.rn += ((S.gait === 'run' ? 1 : 0) - I.rn) * ease(7); const wk = I.wk, rn = I.rn * wk;
    let f = K.walk.f + (K.run.f - K.walk.f) * I.rn; if (S.v > 0.01) f = clamp(S.v / (Math.max(S.size, 0.05) * (K.walk.len + (K.run.len - K.walk.len) * I.rn)), K.fMin, K.fMax);
    if (wk > 0.02) S.ph += dt * f; const a = S.ph * TAU, sa = Math.sin(a);
    // 2) 기분 · 덧몸짓의 세기
    const sleep = S.mood === 'sleep', joy = S.mood === 'joy', wow = S.mood === 'wow';
    I.droop += ((sleep ? 1 : 0) - I.droop) * ease(3); I.joy += ((joy ? 1 : 0) - I.joy) * ease(8); I.wow += ((wow ? 1 : 0) - I.wow) * ease(12);
    let flapE = 0; if (S.flap > 0) { I.flapT += dt; S.flap = Math.max(0, I.flapD - I.flapT); flapE = clamp(Math.min(I.flapT / 0.08, S.flap / 0.16), 0, 1); }
    let peepE = 0; if (I.peepD > 0) { I.peepT += dt; if (I.peepT >= I.peepD) I.peepD = 0; else peepE = Math.sin(Math.PI * I.peepT / I.peepD); }
    // 3) 폴짝 한 번: 웅크림 → 뜀(길쭉) → 내려앉으며 납작
    let lift = 0, airE = 0, sqAdd = (1 - wk) * (0.011 * Math.sin(t * 2.3) * (1 - I.droop) + I.droop * (0.05 + 0.022 * Math.sin(t * 1.3)));   // 숨 쉬기(잘 때는 느리고 깊게)
    if (I.hopT >= 0) {
      I.hopT += dt; const u = I.hopT / I.hopD;
      if (u >= 1) { I.hopT = -1; S.sqV += T.HOP_LAND + 3 * Math.min(I.hopH, 0.6); }
      else if (u < T.HOP_PRE) sqAdd += T.HOP_CROUCH * Math.sin(u / T.HOP_PRE * Math.PI / 2);
      else { const q = (u - T.HOP_PRE) / (1 - T.HOP_PRE); lift = I.hopH * 4 * q * (1 - q); airE = Math.sin(Math.PI * q); sqAdd += T.HOP_CROUCH * (1 - sst(0, 0.22, q)) - 0.12 * airE; }
    }
    S.air = lift > 0.02;
    // 4) 토끼의 깡충: 한 바퀴 = 땅에서 웅크림 → 공중(길쭉 · 고개를 들었다 숙임)
    let gLift = 0, gAir = 0, gPitch = 0;
    if (!duck && wk > 0.001) {
      const u = frac(S.ph), g = 0.42 - 0.12 * I.rn;
      if (u < g) sqAdd += wk * (0.105 + 0.03 * I.rn) * Math.sin(Math.PI * u / g);
      else { const q = (u - g) / (1 - g); gAir = wk * Math.sin(Math.PI * q); gLift = wk * (K.bob - 0.045 * I.rn) * 4 * q * (1 - q); sqAdd -= wk * 0.08 * Math.sin(Math.PI * q); gPitch = -wk * (0.15 + 0.05 * I.rn) * Math.sin(TAU * q); }
    }
    const air = Math.max(airE, gAir);
    // 5) 납작 용수철 → 뿌리(자리 · 크기)
    S.sqV += (-T.SQ_K * S.sq - T.SQ_C * S.sqV) * dt; S.sq = clamp(S.sq + S.sqV * dt, -0.4, 0.5); const sq = clamp(S.sq + sqAdd, -0.4, 0.55), long = duck ? 0 : 0.16 * rn * gAir;
    S.lift = (lift + gLift) * S.size; root.position.set(S.pos.x, S.y + S.lift, S.pos.z); root.rotation.set(0, S.heading, 0);
    root.scale.set(S.size * (1 + sq * 0.5), S.size * (1 - sq) * (1 - long * 0.4), S.size * (1 + sq * 0.5) * (1 + long)); tilt.rotation.x = gPitch - (duck ? 0 : 0.10 * airE);
    // 6) 몸통: 오리는 디딘 발 쪽으로 기울며 뒤뚱 · 달릴 때는 앞으로 숙인다
    const bob = duck ? wk * K.bob * (0.5 - 0.5 * Math.cos(2 * a)) * (1 + 0.6 * I.rn) : 0, roll = duck ? -wk * K.sway * sa * (1 - 0.25 * I.rn) : 0, lean = rn * (duck ? 0.20 : 0.22), b0 = R0('body');
    body.position.set(b0.x - (duck ? roll * 0.06 : 0), b0.y + bob, b0.z); body.rotation.set(lean, duck ? wk * 0.11 * sa : 0, roll);
    // 몸이 위아래로 움직이는 빠르기 · 돌아서는 빠르기 → 귀 · 꼬리 · 날개가 뒤늦게 따라오는 힘
    const yNow = lift + gLift + bob - sq * 0.3; if (I.first) { I.py = yNow; I.ph0 = S.heading; I.first = false; }
    I.yv += (clamp((yNow - I.py) / dt, -4, 4) - I.yv) * ease(28); I.py = yNow;
    let dh = S.heading - I.ph0; dh -= Math.round(dh / TAU) * TAU; I.yr += (clamp(dh / dt, -8, 8) - I.yr) * ease(20); I.ph0 = S.heading; const yv = I.yv;
    // 7) 고개: 눈길 따라가기 · 가끔 갸웃 · 걸음에 맞춘 끄덕임
    let yawTo = 0, pitTo = 0, yawRaw = 0;
    if (S.lookAt && !sleep) { const dx = S.lookAt.x - S.pos.x, dz = S.lookAt.z - S.pos.z, dy = S.lookAt.y - (S.y + K.eye * S.size), flat = Math.hypot(dx, dz);
      if (flat > 0.05 || Math.abs(dy) > 0.05) { yawRaw = Math.atan2(dx, dz) - S.heading; yawRaw -= Math.round(yawRaw / TAU) * TAU; yawTo = clamp(yawRaw, -1.15, 1.15); pitTo = clamp(-Math.atan2(dy, Math.max(flat, 0.05)), -0.55, 0.5); } }
    I.yaw += (yawTo - I.yaw) * ease(8); I.pit += (pitTo - I.pit) * ease(8);
    if (wk < 0.1 && S.mood === 'idle' && !S.lookAt) { I.tiltIn -= dt; if (I.tiltIn <= 0) { if (I.tiltTo) { I.tiltTo = 0; I.tiltIn = 2.4 + rnd() * 3.2; } else { I.tiltTo = (rnd() < 0.5 ? -1 : 1) * (0.2 + rnd() * 0.1); I.tiltIn = 0.9 + rnd() * 0.8; } } } else I.tiltTo = 0;
    I.tilt += (I.tiltTo - I.tilt) * ease(6.5); const nod = spring(I.nod, clamp(-yv * 0.05, -0.16, 0.16), 110, 9, dt), h0 = R0('head');
    head.rotation.set(I.pit + 0.34 * I.droop + nod - lean * 0.75 - gPitch * 0.7 - 0.14 * peepE - 0.10 * I.wow + (duck ? wk * 0.07 * Math.sin(2 * a + 0.5) : 0), I.yaw - (duck ? wk * 0.10 * sa : 0), I.tilt - roll * 0.75 + I.joy * 0.07 * Math.sin(t * 9));
    head.position.set(h0.x, h0.y, h0.z + (duck ? wk * 0.014 * Math.cos(2 * a) : 0));
    // 8) 눈: 깜박임 · 감은 눈(잠 ◡ · 웃음 ◠) · 놀란 눈(커지고 눈동자는 작아진다) · 눈길
    let lid = 1; if (I.blink >= 0) { I.blink += dt; const c = I.blink / T.BLINK; if (c >= 1) I.blink = -1; else lid = c < 0.35 ? 1 - c / 0.35 : c < 0.5 ? 0 : (c - 0.5) / 0.5; } else if (!sleep && !joy) { I.blinkIn -= dt; if (I.blinkIn <= 0) { I.blink = 0; I.blinkIn = 2.2 + rnd() * 3.6; } }
    I.eo += ((sleep || joy ? 0 : 1) - I.eo) * ease(18); I.es += ((wow ? 1.2 : 1) - I.es) * ease(14); I.pk += ((wow ? 0.76 : 1) - I.pk) * ease(14);
    const open = Math.min(I.eo, lid), shut = open < T.EYE_SHUT, gx = clamp((pitTo - I.pit) * 0.7, -0.25, 0.25), gy = clamp((yawTo - I.yaw) * 0.7 + (yawRaw - yawTo) * 0.5, -0.38, 0.38), kz = Math.sqrt(1 - I.pk * I.pk * PUPIL_S2) / PUPIL_C;
    for (const e of eyes) { e.eye.visible = !shut; e.shut.visible = shut && !joy; e.joy.visible = shut && joy; e.eye.scale.set(I.es, I.es * Math.max(open, 0.1), I.es); e.pupil.scale.set(I.pk, I.pk, kz); e.pupil.rotation.set(gx, gy, 0); }
    // 9) 꼬리 · 날개 · 귀 · 부리 · 앞발 · 발
    if (wk < 0.1 && !sleep) { I.wagIn -= dt; if (I.wagIn <= 0) { I.wag = 0.55; I.wagIn = 2.6 + rnd() * 3.4; if (!duck || K.ear) I.ear[rnd() < 0.5 ? 0 : 1].v += 5.5; } }      // 가끔 꼬리 까딱(토끼는 한쪽 귀도 까딱)
    if (I.wag > 0) I.wag -= dt;
    const wagE = Math.max(clamp(I.wag / 0.15, 0, 1) * clamp((0.55 - I.wag) / 0.1, 0, 1), I.joy), wag = wagE * 0.5 * Math.sin(t * TAU * 5.2);
    tail.rotation.set(spring(I.tailX, clamp(yv * 0.22, -0.5, 0.5) - 0.18 * I.joy + 0.25 * I.droop, T.TAIL_K, T.TAIL_C, dt), spring(I.tailY, clamp(-I.yr * 0.10, -0.6, 0.6) - (duck ? wk * 0.30 * sa : 0), T.TAIL_K, T.TAIL_C, dt) + wag, K.swish ? K.swish * Math.sin(t * 1.9) * (1 - I.droop) * (1 - 0.6 * wk) : 0);
    if (duck) {
      const beat = Math.max(flapE, rn), wave = t * TAU * (8.5 + 1.5 * I.rn);
      for (let i = 0; i < 2; i++) {
        const th = spring(I.wing[i], wk * 0.10 * Math.max(0, sideOf[i] * -sa) + clamp(-yv * 0.32, -0.05, 0.9) + 0.45 * airE + 0.5 * I.wow + 0.22 * I.joy, T.WING_K, T.WING_C, dt) + beat * (0.78 + 0.5 * Math.sin(wave + i * 0.5));
        wings[i].rotation.set(-0.15 * th, -sideOf[i] * 0.35 * th, sideOf[i] * th);
      }
      I.jaw += (Math.max(wow ? 0.5 : 0, 0.55 * peepE, 0.34 * airE, flapE * 0.34 * (0.5 + 0.5 * Math.sin(t * TAU * 5.5)), rn * 0.26 * (0.5 + 0.5 * Math.sin(t * TAU * 4.6))) - I.jaw) * ease(22); jaw.rotation.x = I.jaw; beak.rotation.x = -0.22 * I.jaw;
      const st = (0.070 + 0.04 * I.rn) * wk, up = (0.030 + 0.018 * I.rn) * wk;                                       // 발: 디딘 발은 땅에 붙어 뒤로 밀리고, 뗀 발은 들려 앞으로 간다
      for (let i = 0; i < 2; i++) {
        const u = frac(S.ph + i * 0.5); let z, y = 0, rx = 0;
        if (u < 0.5) z = st * (0.5 - 2 * u); else { const q = (u - 0.5) * 2; z = st * (q * q * (3 - 2 * q) - 0.5); y = up * Math.sin(Math.PI * q); rx = 0.55 * wk * Math.sin(Math.PI * q); }
        feet[i].position.set(f0[i].x, f0[i].y + y, f0[i].z + z); feet[i].rotation.set(rx + 0.6 * airE, 0, 0);
      }
      if (K.ear) {                                                                                                   // 귀(고양이 세모 귀 · 강아지 늘어진 귀 · 부엉이 귀깃): 몸을 뒤늦게 따라온다. 늘어진 귀는 도는 쪽이 거꾸로다
        const E = K.ear, hang = E.hang ? -1 : 1, wave = t * TAU * 6.5;
        for (let i = 0; i < 2; i++) {
          const x = spring(I.ear[i], -(0.9 * rn + (E.hang ? 0.2 : 1.1) * I.droop) + 0.15 * I.wow + clamp(-yv * 0.30, -0.85, 0.32), T.EAR_K[i], T.EAR_C[i], dt) + flapE * (-0.22 + 0.5 * Math.sin(wave + i * Math.PI));
          const z = spring(I.earZ[i], clamp(I.yr * 0.07, -0.5, 0.5) * hang - sideOf[i] * hang * ((E.hang ? 0 : 0.30) * I.droop + clamp(Math.abs(yv) * (E.hang ? 0.26 : 0.06), 0, E.hang ? 0.8 : 0.25) + 0.12 * I.joy * (0.5 + 0.5 * Math.sin(t * 7 + i * 2)) + (E.hang ? 0.5 : -0.05) * I.wow + (E.hang ? 0.35 * rn : 0)), T.EAR_K[i], T.EAR_C[i], dt);
          ears[i].rotation.set(E.k * hang * x, 0, E.k * z);
        }
      }
      if (K.arm) {                                                                                                   // 앞발: 걸을 때 발과 엇갈려 젓고 · 놀라면 번쩍 든다
        I.arm += ((-0.5 * airE - (wow ? 0.85 : 0) + 0.2 * I.droop - 0.5 * I.joy * (0.5 + 0.5 * Math.sin(t * 9))) - I.arm) * ease(16);
        for (let i = 0; i < 2; i++) arms[i].rotation.set(I.arm - sideOf[i] * K.arm * wk * sa * (1 + 0.4 * I.rn), 0, sideOf[i] * 0.25 * I.wow);
      }
    } else {
      const wave = t * TAU * 6.5;
      for (let i = 0; i < 2; i++) {
        const back = -(0.04 + 1.05 * rn + 1.25 * I.droop) + 0.06 * I.wow + clamp(-yv * 0.30, -0.85, 0.32);
        const x = clamp(spring(I.ear[i], back, T.EAR_K[i], T.EAR_C[i], dt) + flapE * (-0.22 + 0.5 * Math.sin(wave + i * Math.PI)), -1.6, 0.6);   // 파닥임은 용수철을 거치지 않고 바로(두 귀가 번갈아)
        const z = spring(I.earZ[i], clamp(I.yr * 0.07, -0.5, 0.5) - sideOf[i] * (0.30 * I.droop + clamp(Math.abs(yv) * 0.06, 0, 0.25) + 0.12 * I.joy * (0.5 + 0.5 * Math.sin(t * 7 + i * 2)) - 0.05 * I.wow), T.EAR_K[i], T.EAR_C[i], dt);
        ears[i].rotation.set(x, 0, z - sideOf[i] * flapE * 0.22 * (0.5 + 0.5 * Math.sin(wave + i * Math.PI)));
      }
      I.arm += ((-0.75 * air - 0.30 * rn - (wow ? 0.85 : 0) + 0.2 * I.droop - 0.5 * I.joy * (0.5 + 0.5 * Math.sin(t * 9))) - I.arm) * ease(16);
      for (let i = 0; i < 2; i++) { arms[i].rotation.set(I.arm, 0, sideOf[i] * 0.25 * I.wow); feet[i].position.set(f0[i].x, f0[i].y + 0.015 * air, f0[i].z - 0.035 * air); feet[i].rotation.set(0.85 * air, 0, 0); }   // 공중에서는 앞발을 내밀고 뒷발이 뒤로 처진다
    }
  }
  const api = { kind, root, body: model, parts, state: S, update, ready: !!src,
    place(x, z, heading = S.heading) { S.pos.set(x, 0, z); S.heading = heading; I.first = true; }, setGait(g) { S.gait = g; },
    hop(h = 0.35, d = 0.4) { if (I.hopT < 0) { I.hopT = 0; I.hopH = h; I.hopD = Math.max(0.05, d); } }, squash(a = 0.25) { S.sq = Math.max(S.sq, a); },
    mood(m) { if (m === S.mood) return; S.mood = m; if (m === 'wow') S.sqV -= 2.2; else if (m === 'joy') S.sqV -= 1.4; },                                                    // 놀라면 쭉 늘어났다 돌아온다
    lookAt(v) { S.lookAt = v ? (S.lookAt || new THREE.Vector3()).copy(v) : null; }, flap(sec = 0.6) { S.flap = sec; I.flapD = sec; I.flapT = 0; }, peep(sec = 0.35) { I.peepD = sec; I.peepT = 0; },
    head: out => out.set(S.pos.x, S.y + S.lift + (K.h + 0.12) * S.size, S.pos.z), remove() { scene.remove(root); } };
  update(1 / 60); return api;
}
