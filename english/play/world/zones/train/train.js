/* 모험 기차 · T1 「출발! 멈춰!」(Go · Stop) — 새 구역 넷 설계 v1 · 부록 B-T1(L1-8-1 · 묶음 7-1), 주인공은 몬스터 고고.
 * 맑은 아침의 기차역과 들판 철길. 옆에서 본다 — 작은 증기 기차가 화면 가운데에 있고 들판이 뒤로 흘러간다(engine/track.js). 기차는 왼쪽에서 오른쪽으로 간다.
 * 고고는 기관사 모자를 쓰고 기관실에 타고 있다. 큼직한 레버(노란 손잡이)를 누르면 가고("Go!" — 움직이기 시작하는 순간), 다시 누르면 선다("Stop!" — 다 선 순간).
 *   Stop 이 화면에서 가장 큰 변화다: 끼익 — 기차가 앞으로 쏠렸다 돌아오고 들판 · 구름 · 김이 한꺼번에 선다. Go 는 칙칙 김을 뿜으며 바퀴가 돌고 온 세상이 흐른다.
 * 첫 손길: 역에 선 기차가 칙칙 김을 뿜고 고고가 창밖으로 손을 흔든다(오리 손님이 타고 있다) → 고고가 레버를 당겨 해 보인다(Go → Stop) → 레버에 빛 고리 → 누르기 한 번.
 * 될까 말까: 철길(건널목)에 오리 가족이 나타난다. 고고가 창밖으로 몸을 내밀고 가리키며 "Stop!"(세상이 먼저 일을 내는 부탁 — cue). 제때 서면 오리들이 건너고 막내가 기차에 올라탄다(duckRide),
 *   못 서면 기차가 스스로 끼익 서고 깃털이 날리고 고고 모자가 날아가 어미 오리가 쓴다(lateStop — 나쁜 일은 없다. 모자는 돌아온다). 길이 비면 "Go!" 부탁.
 * 발견 거리 여섯: duckRide · lateStop · station(역에 맞춰 서면 몬스터 손님이 타고 칸이 하나 늘어난다) · whistle(기적 끈 — 전깃줄의 새들이 날아오른다) · tunnel(깜깜 — 눈들만 반짝 · 나오면 검댕) · longStop(오래 서 있으면 고고가 내려 들꽃을 꽂는다).
 * 손이 하는 일: 누르기(레버 · 기관차 아무 데나 = 가고 서기 / 기적 끈 = "Choo choo!" / 오리 = "Duck" / 칸 = "Train"). 둘째 층: 레버를 옆으로 끌면 빠르기를 고른다 · 끈을 아래로 당겨도 기적.
 * 낱말 · 부탁 · 수치(SPEED · ACCEL · BRAKE · SEE_AHEAD · CUE_GAP · SELF_STOP)는 자료(data/zones.js 의 acts.T1)에서만 읽는다. 아래 T 는 자료에 없는 것(구도 · 자리 · 연출의 때)이다.
 * 놀이의 때는 전부 dt 로 잰다. 고고의 일(brain.run)은 끊겨도 되게 — 세상의 일(오리 · 역 · 터널)은 step 이 읽는 상태로 돌아간다. 소리는 전부 합성(임시).
 * 자동 확인 명령: go · stop · until:ducks|station|tunnel(다음에 올 것을 그것으로 정하고 보일 때까지 흘린다) · whistle  (+ 껍데기의 enter · tapRing · press:lever|cord|loco|coach|duck · tap · cue · acts · step)
 * 2판(학습설계 v1 · 자료 data/learn.js 의 acts.T1.r2 — 판이 2 일 때만 받고 · 만들고 · 돈다. 1판은 한 글자도 달라지지 않는다): 레버 뒤에 눈금판(빨강 = 선다 · 초록 = 간다)이 붙고, 철길 옆에 신호등이 선다
 *   (처음 서 있는 곳 앞에 하나 · 오리 건널목마다 하나). 신호등은 앞 건널목에 오리가 있는 동안 빨강이고, 누르면 잠깐 빨강이 된다(다시 누르거나 기차가 떠나면 초록).
 *   "Wait!" — 신호등이 빨간 동안 기차가 서 있으면 고고가 손바닥을 내밀며(palmWait · 다 선 순간 또는 신호등이 빨개진 순간에 한 번). "Ready!" — 역에서 손님이 다 타고 문이 닫히는 순간 고고가(reachHigh).
 *   첫 손길(2판): 고고가 빨간 신호등 앞에서 "Wait!" → 신호등이 초록 → 빛 고리가 신호등에 · 누르면 빨강 → "Wait!". (손을 쉬면 다음 해 보이기는 1판의 Go · Stop — 둘씩 번갈아)
 *   새 부탁은 세상이 먼저 낸다(cue): 오리 건널목이 보이면 "Stop!" 대신 "Wait!"(want speed=0), 손님이 다 타면 "Go!" 대신 "Ready!"(want speed>0) — 사다리 칸이 낮은 쪽을 먼저(같으면 새 낱말).
 *   확인 명령(2판): cue2:0("Wait!") · cue2:1("Ready!") · press:signal */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createAct } from '../../engine/act.js?v=81';
import { createTrack } from '../../engine/track.js?v=1';
import { createCritter } from '../../engine/critter.js?v=81';
import { createActor } from '../../engine/actor.js';
import { sfx, tone, hiss } from '../../engine/sound.js';
import { clamp, rand } from '../../engine/stage.js';

// ───────────────────────── 수치(자료에 없는 것 — 구도 · 자리 · 연출의 때) ─────────────────────────
const T = {
  CAM: { AIM: [0.3, 1.75, 0], TILT: 5, FOV: 30, HALF_W: 4.4, MIN_DIST: 9 }, AIM_TALL: 2.9,          // 옆에서 — 조금만 내려다본다(하늘이 화면의 삼분의 일)
  SKY: ['#8ccbee', '#bfe3f2', '#e9f6de'], HEMI: ['#ffffff', '#bfe0a2', 0.95], SUN: { color: '#fff2cf', power: 2.7, pos: [5, 9, 8], box: [-11, 13, 8, -7] }, EXPOSURE: 1.0,
  VIEW: { PAD_L: 0.55, AHEAD: 3.0, AHEAD_TALL: 2.2, SEE: 7.4, SEE_TALL: 6.6, KEEP_L: -3.7, KEEP_L_TALL: -2.2 },   // 화면에 담는 범위: 맨 뒤 칸 뒤 여유 · 기차 앞으로 보이는 거리 · 앞에 일이 났을 때 더 보이는 여유 · 그때 왼쪽에 남기는 곳
  UNDER: '#8ccf62',
  RAIL: 0.14, FRONT: 1.6,                                                             // 레일 윗면 높이 · 기관차 맨 앞(길의 거리를 재는 곳)
  CAB: [-0.88, 0.7, 0.06], LEAN_Z: 0.1, HEAD_STOP: 0.5, HEAD_RUN: 0.9, HEAD_LEAN: 0.4,   // 기관실에서 고고가 서는 자리 · 창밖으로 내미는 만큼 · 보는 쪽(서 있을 때 · 달릴 때 · 내밀 때)
  LEVER: { AT: [0.0, 0.84, 0.68], STOP: -14, GO0: 18, GO1: 54, LEN: 0.86, R: 0.5, GEAR0: 0.5, GEAR1: 1.6, OFF: 0.18 },   // 레버: 밑동 자리 · 선 각 · 가는 각(느리게 ~ 빠르게, 도) · 빛 고리 반지름 · 끌어서 고르는 빠르기 배수 · 이보다 뒤로 끌면 선다
  CORD: [-1.62, 2.08, 0.5], CORD_LEN: 0.72,                                           // 기적 끈이 달린 곳 · 손잡이까지
  WHEEL: { BIG: [-0.55, 0.35], SMALL: 1.02, R: 0.4, r: 0.24, Z: 0.56, PIN: 0.22 },
  CHIMNEY: [0.95, 2.3, 0], WHISTLE: [-0.12, 2.0, 0],
  COACH: { X0: -2.42, GAP: 1.9, Y: 0.58, SEAT_Y: 0.78, SEATS: [0.45, 0.0, -0.45], MAX: 3, IN: 0.9 },   // 칸: 첫 칸 가운데 · 칸 사이 · 바닥 · 오리 자리 · 많아야 · 새 칸이 굴러와 붙는 초
  CAR: { K: 120, D: 9, M: 6.5, PITCH: 0.55, KICK: 1.1 },                              // 쏠림 용수철: 세기 · 잦아듦 · 빨라지고 느려질 때 밀리는 정도 · 기관차가 숙는 정도 · 다 선 순간 되튐
  FREEZE: 0.7, SHAKE: 0.05,                                                           // 다 선 순간 김 · 새가 굳는 초 · 화면 흔들림
  PUFFS: 26, CHUFF: 4, IDLE_PUFF: 0.55,                                                // 김 덩이 수 · 바퀴 한 바퀴에 칙칙 몇 번 · 서 있을 때 김 사이(초)
  AHEAD: 17, BEHIND: 15, LEN: 8, EVERY: 20, FIRST: 15, SPAWN: 12,                     // 길: 앞 · 뒤로 까는 거리 · 조각 길이 · 일 사이 거리 · 첫 일 · until 이 놓는 거리
  SEQ: ['ducks', 'station', 'ducks', 'tunnel'], GAP: { ducks: 20, station: 34, tunnel: 26 },   // 길에 나오는 차례 · 그 뒤 다음 것까지
  DUCK: { MAMA: 1.8, KID: 1.1, RIDER: 1.05, NOTICE: 5, GATHER: 2.2, RUN: 1.0, WALK: 1.7, HOP: 0.45, LINE: [[0, 0.5], [0.08, -0.25], [-0.08, -0.85], [0.06, -1.4]], CLEAR_Z: 1.3, OFF_Z: 9 },   // 오리: 크기 · 기차를 알아보는 거리 · 모이는 거리 · 달려오는 초 · 걷는 빠르기 · 한 번 뛰는 초 · 줄 선 자리
  LATE: { HAT: 0.85, CROSS: 1.7, BACK_Z: 1.6, HAT_BACK: 0.7, FEATHERS: 9 },           // 못 섰을 때: 모자가 날아가는 초 · 건너기 시작 · 모자를 돌려줄 때 · 돌아오는 초 · 깃털 수
  ST: { LEN: 10, ANCHOR: 14, OK: [1.15, 9.15], DOOR: [4.06, 0.42, -1.835], SPOT: [4.85, 0.42, -1.4], GUEST: 0.8, HOP: 0.4, MODELS: ['momo', 'bobo', 'toto'] },   // 역: 승강장 길이 · 맞춰 섰다고 보는 범위(닻까지 거리) · 문 · 손님 자리 · 손님 크기
  TUN: { LEN: 8, IN: [0.6, 2.6], OUT: [8.0, 9.8], SEEN: 0.75, SOOT: 1.3, DONE: 10.5 },   // 터널: 길이 · 어두워지는 구간(앞머리가 들어간 거리) · 밝아지는 구간 · 검댕을 터는 때
  LONG_STOP: 5, FLOWERS: [[0.62, 1.56, 0.28], [0.1, 1.56, 0.28], [-0.2, 1.6, 0.22], [1.2, 1.5, 0.3], [0.38, 1.62, 0.2]],   // 이만큼 서 있으면 꽃을 꽂는다 · 꽃 자리(기관차)
  IDLE_COAL: 9, WAVE: 2.4,                                                            // 가만두면 석탄 한 삽까지(초) · 처음 손 흔드는 초
  POLE_Z: -3.7, WIRE_Y0: 3.0, WIRE_SAG: 0.32, FLOCK: [-2.2, 5.8], FLOCK_WRAP: 16, BIRDS: 4,   // 전깃줄(모형과 같은 식) · 새 떼 자리 · 돌아오는 거리
  CLOUDS: [[-14, 7.2, -24, 1.5], [-3, 8.6, -27, 1.9], [7, 6.6, -23, 1.3], [17, 8.0, -26, 1.7], [-22, 12.5, -27, 2.2], [3, 14, -27, 2.4], [12, 18, -27, 2.6]], CLOUD_K: 0.14, CLOUD_WRAP: 26,
  TAP: { DUCK: 30, CORD: 34, LEVER: 40 },                                             // 누를 곳의 가장 작은 반지름(픽셀)
};
// 2판의 수치(자료에 없는 것 — 판이 2 일 때만 쓴다)
const T2 = {
  SIG: { R: 1.86, G: 1.42, LENS_Z: 0.13 },                       // 신호등 등 자리(빨강 · 초록 높이 · 렌즈 앞) — make_train_r2.py 와 같다
  START: [1.3, -1.15], START_RED: 4,                              // 처음 서 있는 곳의 신호등: 기관차 앞에서 길 위 거리 · 철길 뒤로 비킨 곳 / 첫 손길이 켜져 있으면 빨강으로 시작하는 초
  CROSS: [0.95, -1.25], NOTCH: -0.05,                             // 오리 건널목의 신호등(건널목 가운데에서) · 눈금판(레버 밑동에서 뒤로)
  RED: 3.0, WAIT_AFTER: 0.8, TAP_ARM: 0.25, READY_AT: 0.45, GO_CUE: 1.3,   // 눌러서 빨강인 초 · 다 서고 "Wait!" 까지 · 눌러 빨개지고 "Wait!" 까지 · 문이 닫히고 "Ready!" 까지 · 그 뒤 부탁까지
  TAP: 44, RING_R: 0.55, SIZE: 1.2,                                           // 신호등을 누를 곳의 가장 작은 반지름(픽셀) · 빛 고리 · 신호등 크기(모형의 몇 배)
};
const C = await createAct('T1', { cam: T.CAM, sky: T.SKY, hemi: T.HEMI, sun: T.SUN, exposure: T.EXPOSURE, home: [T.CAB[0], T.CAB[2], T.HEAD_STOP], game: 'train-go-stop', sparks: 200 });
const { scene, stage, gogo, s, seen, cue, brain, fx, P } = C, D = C.T, V3 = THREE.Vector3, v1 = new V3(), v2 = new V3(), v3 = new V3();
const sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t, RAD = Math.PI / 180;

// ───────────────────────── 모형 ─────────────────────────
const pack = (await new GLTFLoader().loadAsync(new URL('../../assets/train.glb?v=1', import.meta.url).href)).scene;
const mk = (name, cast = false) => { const src = pack.getObjectByName(name); if (!src) throw new Error('모형에 없다: ' + name); const o = src.clone(); o.traverse(m => { if (m.isMesh) { m.castShadow = cast; m.receiveShadow = true; } }); return o; };
const both = o => { o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.side = THREE.DoubleSide; } }); return o; };

// 기차: 기관차(바퀴 · 막대 · 레버 · 끈) + 칸. 칸마다 쏠림 용수철이 있다(cars[i].off).
const train = new THREE.Group(), cars = [], wheels = []; scene.add(train);
const addWheel = (g, name, r, x, z, car) => { const w = mk(name, true); w.position.set(x, T.RAIL + r, z); g.add(w); wheels.push({ w, r, car }); return w; };
const locoG = new THREE.Group(); train.add(locoG); locoG.add(mk('loco', true)); cars.push({ g: locoG, x: 0, off: 0, vel: 0, slide: 0 });
for (const z of [T.WHEEL.Z, -T.WHEEL.Z]) { for (const x of T.WHEEL.BIG) addWheel(locoG, 'wheelBig', T.WHEEL.R, x, z, cars[0]); addWheel(locoG, 'wheelSmall', T.WHEEL.r, T.WHEEL.SMALL, z, cars[0]); }
const rod = mk('rod', true); locoG.add(rod);
const lever = mk('lever', true); lever.position.set(...T.LEVER.AT); locoG.add(lever);
const cord = mk('cord'); cord.position.set(...T.CORD); locoG.add(cord);
function addCoach(slide = 0) {
  const i = cars.length - 1, g = new THREE.Group(), car = { g, x: T.COACH.X0 - T.COACH.GAP * i, off: 0, vel: 0, slide, in: 0 }; g.add(mk('coach' + 'ABC'[i], true));
  for (const z of [T.WHEEL.Z, -T.WHEEL.Z]) for (const x of [-0.5, 0.5]) addWheel(g, 'wheelSmall', T.WHEEL.r, x, z, car);
  train.add(g); cars.push(car); return car;
}
addCoach();
const carX = i => cars[i].x + cars[i].off + cars[i].slide;
let N2 = null;                                                                        // 2판(판이 2 일 때만 — 1판이면 null 이고 아래의 2판 것은 하나도 돌지 않는다)
if (C.round >= 2 && C.R2) {
  const q = {}; for (const o of (await new GLTFLoader().loadAsync(new URL('../../assets/train_r2.glb?v=1', import.meta.url).href)).scene.children) q[o.name] = o;
  const notch = q.notch.clone(); notch.position.set(T.LEVER.AT[0], T.LEVER.AT[1], T.LEVER.AT[2] + T2.NOTCH); locoG.add(notch);
  const ask2 = (re, cueTxt, want) => { const say = C.R2.asks.find(x => re.test(x)); return say ? { say, cue: cueTxt, want, words: [re.source.slice(1).toLowerCase()] } : null; };
  N2 = { q, notch, sigs: [], arm: -1, readyT: -1, goCueT: -1, t: 0, ringOn: 'lever', ringSig: null, said: { wait: 0, ready: 0 },
    waitAsk: ask2(/^Wait/, '신호등이 빨갛다 — 앞 건널목에 오리가 있다', 'speed=0'), readyAsk: ask2(/^Ready/, '손님이 다 타고 문이 닫혔다', 'speed>0') };
}
const hat = mk('hat', true); hat.matrixAutoUpdate = false; scene.add(hat);

// 김 덩이(하얀 공 — 투명 재질 없이 커졌다 작아진다) · 깃털 · 꽃 · 나비
const puffGeo = new THREE.SphereGeometry(1, 16, 12);
const puffs = Array.from({ length: T.PUFFS }, () => { const m = new THREE.Mesh(puffGeo, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: '#8f98ad', emissiveIntensity: 0.5 })); m.visible = false; scene.add(m); return { m, life: 0, max: 1, v: new V3(), s0: 0.16, s1: 0.5 }; }); let puffI = 0;
function puff(x, y, z, o = {}) { const p = puffs[puffI]; puffI = (puffI + 1) % puffs.length; p.life = p.max = o.life ?? 1.7; p.m.position.set(x, y, z); p.v.set(o.vx ?? rand(-0.1, 0.1), o.vy ?? 1.3, o.vz ?? rand(-0.08, 0.08)); p.s0 = o.s0 ?? 0.15; p.s1 = o.s1 ?? 0.48; p.m.material.color.set(o.color || '#ffffff'); p.m.material.emissiveIntensity = o.color ? 0 : 0.5; p.m.scale.setScalar(p.s0); p.m.visible = true; }
const feathers = Array.from({ length: 12 }, () => { const m = both(mk('feather')); m.visible = false; scene.add(m); return { m, life: 0, v: new V3(), ph: 0 }; }); let featherI = 0;
function feather(p) { const f = feathers[featherI]; featherI = (featherI + 1) % feathers.length; f.life = rand(1.6, 2.6); f.m.position.copy(p); f.v.set(rand(-1.6, 1.6), rand(1.6, 3.4), rand(-0.6, 1.2)); f.ph = rand(0, 6); f.m.visible = true; }
const flowers = [], handFlower = mk('flower', true); handFlower.visible = false; scene.add(handFlower);
const bfly = { g: new THREE.Group(), wl: both(mk('bwing')), wr: both(mk('bwing')), on: false, t: 0, p: new V3(7, 3.2, 2) }; bfly.wr.scale.x = -1; bfly.g.add(bfly.wl, bfly.wr); bfly.g.visible = false; scene.add(bfly.g);

// 구름(기차가 갈 때만 천천히 흐른다) · 전깃줄의 새
const clouds = T.CLOUDS.map(([x, y, z, k]) => { const m = mk('cloud'); m.traverse(o => { o.receiveShadow = false; }); m.position.set(x, y, z); m.scale.setScalar(k); scene.add(m); return m; });
const flocks = T.FLOCK.map(at => ({ s: at })), birds = [];
for (let f = 0; f < flocks.length; f++) for (let i = 0; i < T.BIRDS; i++) {
  const g = new THREE.Group(), wl = both(mk('wing')), wr = both(mk('wing')); g.add(mk('bird')); wl.position.set(0.07, 0.13, 0); wr.position.set(-0.07, 0.13, 0); wr.scale.x = -1; g.add(wl, wr); g.scale.setScalar(1.25); scene.add(g);
  birds.push({ g, wl, wr, f, off: (i - (T.BIRDS - 1) / 2) * 0.36 + (i % 2) * 0.05, st: 'sit', t: 0, p: new V3(), v: new V3(), ph: f * 2.1 + i * 1.3 });
}
const wireY = sAbs => { const u = ((sAbs % T.LEN) + T.LEN) % T.LEN; return T.WIRE_Y0 + T.WIRE_SAG * (1 - Math.abs(u - 4) / 4) ** 2 + 0.045; };

// 터널의 어둠(화면을 덮는 판 — 이 페이지 안의 요소) · 어둠 속에서 반짝이는 눈들
const darkEl = document.createElement('div'); darkEl.style.cssText = 'position:fixed;inset:0;z-index:3;pointer-events:none;opacity:0;overflow:hidden;background:radial-gradient(ellipse at 50% 55%,#1d1733 0,#0b0914 75%)'; document.body.appendChild(darkEl);
function mkEyes(size, color = '#fff') {
  const e = document.createElement('div'); e.style.cssText = `position:absolute;display:flex;gap:${size * 0.16}px;transform:translate(-50%,-50%);will-change:transform`;
  for (let i = 0; i < 2; i++) { const w = document.createElement('i'), b = document.createElement('b'); w.style.cssText = `display:block;position:relative;width:${size}px;height:${size}px;border-radius:50%;background:${color};box-shadow:0 0 ${size * 0.6}px rgba(255,255,220,.55)`; b.style.cssText = 'position:absolute;width:46%;height:46%;border-radius:50%;background:#15102a;left:40%;top:30%'; w.appendChild(b); e.appendChild(w); }
  darkEl.appendChild(e); return { e, size, blink: rand(0.5, 3), shut: 0, x: 0, y: 0 };
}
const eyes = { gogo: mkEyes(30), riders: [mkEyes(15, '#fff6c8'), mkEyes(13, '#fff6c8'), mkEyes(13, '#fff6c8'), mkEyes(22), mkEyes(22)], wild: [[0.14, 0.2, 20], [0.82, 0.16, 26], [0.6, 0.8, 16], [0.9, 0.62, 22], [0.3, 0.86, 18], [0.45, 0.14, 14]].map(([x, y, sz]) => Object.assign(mkEyes(sz, '#ffe98a'), { x, y })) };

// 길: 들판 조각 둘을 번갈아 깐다. 일(오리 · 역 · 터널)은 plan 이 차례로 놓는다.
const R = {
  v: 0, to: 0, gear: 1, brake: D.BRAKE, braking: false, self: false, stand: 0, idle: 0, kid: 0, t: 0, freeze: 0, chuff: 0, idlePuff: 0.3, wheelA: 0,
  ride: true, leanOut: 0, leanK: 0, lean: 0, leanV: 0, wave: T.WAVE, hold: 0, carry: false, coal: -1, coalIdle: 0, longDone: false,
  lever: { a: T.LEVER.STOP, v: 0, kick: 0 }, cordPull: 0, cordV: 0, cordFired: false, pk: null, drag: false,
  seq: 0, force: null, dark: 0, soot: 0, sootT: -1, viewKey: '', aheadView: false, bob: 0, blockT: 0,
};
const track = createTrack({ scene, origin: [T.FRONT, 0, 0], axis: [1, 0, 0], LEN: T.LEN, tiles: [mk('tileA'), mk('tileB')], AHEAD: T.AHEAD, BEHIND: T.BEHIND, every: T.EVERY, first: T.FIRST,
  plan: (at, n, tr) => { let kind = R.force; if (kind) { if (T.SEQ[R.seq % T.SEQ.length] === kind) R.seq++; } else kind = T.SEQ[R.seq++ % T.SEQ.length]; R.force = null; spawn[kind](at); tr.planAt(at + T.GAP[kind]); } });
{ const under = new THREE.Mesh(new THREE.PlaneGeometry(140, 60).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: T.UNDER, roughness: 1 })); under.position.set(0, -0.2, 3); scene.add(under); }   // 조각 이음매의 실틈으로 하늘이 비치지 않게 밑에 깐 풀빛 판
const wx = sAbs => T.FRONT + sAbs - track.x;                                          // 길 위의 거리 → 세계의 x

// ───────────────────────── 손님들: 오리 · 몬스터 ─────────────────────────
const mama = await createCritter(scene, 'duck', { size: T.DUCK.MAMA }), kids = [], riders = [];       // riders = 칸에 탄 오리 { c, seat, busy }
for (let i = 0; i < 3; i++) kids.push(await createCritter(scene, 'duck', { size: T.DUCK.KID }));
const hide = c => { c.root.visible = false; c.setGait('idle'); }; hide(mama); kids.forEach(hide);
riders.push({ c: await createCritter(scene, 'duck', { size: T.DUCK.RIDER }), seat: 0, busy: false });
const moreKid = () => createCritter(scene, 'duck', { size: T.DUCK.KID }).then(c => { hide(c); kids.push(c); });
const putC = (c, p) => { c.state.pos.set(p.x, 0, p.z); c.state.y = p.y; };
const seatPos = (r, out) => out.set(carX(1) + T.COACH.SEATS[r.seat], T.COACH.SEAT_Y, 0.04);
const quack = (n = 2, k = 1) => { for (let i = 0; i < n; i++) tone(560 * k, 330 * k, 0.11, { type: 'sawtooth', g: 0.07, at: i * 0.15 }); };
const guests = [];                                                                    // 몬스터 손님 { a(캐릭터), suit, st: 'home' | 'wait' | 'hop' | 'ride', car }
async function loadGuest(model) { const a = await createActor(scene, { model }), suit = mk('suitcase', true); a.state.size = a.state.sizeTo = T.ST.GUEST; a.root.visible = false; suit.visible = false; scene.add(suit); guests.push({ a, suit, st: 'home', car: 0, p: new V3() }); }
await loadGuest(T.ST.MODELS[0]); await loadGuest(T.ST.MODELS[1]); loadGuest(T.ST.MODELS[2]).catch(e => C.errors.push('손님 모형: ' + e.message));   // 둘은 먼저(칸 둘에 하나씩), 셋째는 놀이가 시작된 뒤에 온다
const putG = (g, p, heading) => { g.p.copy(p); g.a.state.pos.set(p.x, 0, p.z); g.a.state.y = p.y; g.a.state.target = null; if (heading != null) g.a.state.heading = heading; };

// 폴짝 옮겨 가기(오리 · 손님 · 모자) — 장면마다 자리를 정해 준다. 끊겨도 남는 것이 없다(끝나면 제 자리 규칙이 다시 맡는다).
const jumps = [];
const jump = (from, to, dur, h, set, done) => jumps.push({ from: from.clone(), to, dur, h, set, done, t: 0, p: new V3() });
function stepJumps(dt) { for (let i = jumps.length - 1; i >= 0; i--) { const j = jumps[i]; j.t += dt; const u = clamp(j.t / j.dur, 0, 1); j.p.lerpVectors(j.from, j.to(v3), u); j.p.y += j.h * 4 * u * (1 - u); j.set(j.p); if (u >= 1) { jumps.splice(i, 1); if (j.done) j.done(); } } }

// ───────────────────────── 고고: 모자 · 검댕 · 자리 ─────────────────────────
gogo.root.updateMatrixWorld(true);
const ray = new THREE.Raycaster(), skin = Object.values(gogo.meshes), headBone = gogo.bones.head, handBone = gogo.bones.hand_R || gogo.bones.fore_R;
const hitL = (x, y, z, dx, dy, dz, eyesToo = true) => { ray.set(gogo.root.localToWorld(v1.set(x, y, z)), v2.set(dx, dy, dz).transformDirection(gogo.root.matrixWorld)); const h = ray.intersectObjects(skin, false).find(k => eyesToo || !k.object.name.startsWith('GogoEyes')); return h ? h.point.clone() : null; };
const topP = hitL(0, 3, 0.02, 0, -1, 0) || gogo.root.localToWorld(new V3(0, 0.9, 0)), headInv = new THREE.Matrix4().copy(headBone.matrixWorld).invert();
const hatM = new THREE.Matrix4().compose(topP.clone().add(new V3(0, -0.035, 0)), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.1, s.heading, 0.06, 'YXZ')), new V3(1, 1, 1)).premultiply(headInv);   // 머리뼈에서 본 모자 자리
const H = { mode: 'head', t: 0, dur: 1, p0: new V3(), q0: new THREE.Quaternion(), to: null, next: 'head', done: null, m: new THREE.Matrix4(), p: new V3(), q: new THREE.Quaternion(), sc: new V3(1, 1, 1), tmp: new THREE.Matrix4(), e: new THREE.Euler() };
const sootMat = new THREE.MeshStandardMaterial({ color: '#3b3742', roughness: 1 }), soot = [];
for (const [x, y] of [[-0.2, 0.5], [0.21, 0.44], [0.03, 0.8], [0.14, 0.26], [-0.1, 0.3], [-0.27, 0.7], [0.26, 0.68], [-0.02, 0.48], [0.1, 0.9], [-0.16, 0.86]]) { const p = hitL(x, y, 2, 0, 0, -1, false); if (!p) continue; const m = new THREE.Mesh(puffGeo, sootMat); headBone.add(m); m.position.copy(headBone.worldToLocal(p)); headBone.getWorldScale(v1); m.userData.k = rand(0.04, 0.068) / v1.x; m.scale.setScalar(0); soot.push(m); }
const leverTop = (out = new V3()) => { const a = R.lever.a * RAD; return out.set(T.LEVER.AT[0] + cars[0].off + Math.sin(a) * T.LEVER.LEN, T.LEVER.AT[1] + Math.cos(a) * T.LEVER.LEN, T.LEVER.AT[2]); };
const cordEnd = (out = new V3()) => out.set(T.CORD[0] + cars[0].off, T.CORD[1] - T.CORD_LEN - R.cordPull * 0.25, T.CORD[2]);
const wordAt = () => v3.set(0.35 + cars[0].off, 2.75, 0.4), cabAt = out => out.set(T.CAB[0] + cars[0].off, T.CAB[1], T.CAB[2] + T.LEAN_Z * R.leanK);

// ───────────────────────── 가고 서기 ─────────────────────────
const stopAsk = C.A.asks.find(a => a.words[0] === 'stop'), goAsk = C.A.asks.find(a => a.words[0] === 'go');
const ducksNow = () => track.items.find(it => it.kind === 'ducks' && (it.phase === 'ride' || it.phase === 'late') && !it.clear);
/** 오리가 바로 앞 철길에 있다 — 떠날 수 없다. */
const blocked = () => !!ducksNow();
function setGo(on) {
  if ((R.to > 0) === on) return false;
  if (on) { if (N2) for (const e of N2.sigs) e.redT = 0; const fromRest = R.v < 0.3; R.to = D.SPEED * R.gear; R.braking = false; R.self = false; R.brake = D.BRAKE; R.longDone = false; R.freeze = 0; if (fromRest) { C.shout('go', wordAt, { gap: 0.6 }); for (let i = 0; i < 3; i++) puff(T.CHIMNEY[0] + (i - 1) * 0.16, T.CHIMNEY[1] + i * 0.1, (i - 1) * 0.1, { s1: 0.34 + i * 0.05, vy: 1.5 + i * 0.3, vx: (i - 1) * 0.5 }); hiss(0.3, { g: 0.09, f: 1200, q: 0.7 }); gogo.setMood('joy', 0.9); } }
  else { R.to = 0; R.braking = true; tone(2100, 1300, 0.45, { type: 'sawtooth', g: 0.035 }); hiss(0.4, { g: 0.07, f: 3200, q: 2 }); for (const x of T.WHEEL.BIG) fx.spark(v1.set(x + 0.2, T.RAIL + 0.05, T.WHEEL.Z + 0.1), '#ffd98a', 5, 0.08, 1.6); }
  return true;
}
/** 다 선 순간: "Stop!" — 기차가 앞으로 쏠렸다 돌아오고, 김 · 새 · 구름이 한꺼번에 굳는다. */
function onStopped() {
  C.shout('stop', wordAt, { gap: 0.6 }); for (const c of cars) c.vel -= T.CAR.KICK; R.leanV += 9; R.freeze = T.FREEZE; stage.shake(R.self ? T.SHAKE * 2 : T.SHAKE); sfx.thud(1.2); hiss(0.5, { g: 0.06, f: 700, q: 0.6, at: 0.1 });
  for (const r of riders) if (!r.busy) { r.c.squash(0.3); r.c.flap(0.5); } for (const g of guests) if (g.st === 'ride') g.a.setMood('wow', 0.7);
  gogo.setMood(R.self ? 'fluster' : 'wow', 0.8); if (N2) N2.arm = T2.WAIT_AFTER;
}
/** 아이(또는 확인 명령)가 판을 넘겨받는다: 고고가 하던 일을 끊고 제자리로. */
function takeOver() { brain.stop(); R.ride = true; R.carry = false; handFlower.visible = false; F1.done = true; if (s.act && s.act.loop) s.act = null; R.idle = 0; R.coalIdle = 0; R.coal = -1; }
function nope() { R.blockT = 0.5; cars[0].vel += 0.7; quack(3, 1.1); const it = ducksNow(); if (it) for (const m of it.fam) { m.c.hop(0.25, 0.3); m.c.flap(0.4); } gogo.setMood('fluster', 0.7); gogo.pose('fluster', 1); }
function kidGo(on) { R.kid++; takeOver(); R.gear = 1; if (on && blocked()) nope(); else if (setGo(on)) gogo.act('pullLever'); R.lever.kick = 1; C.act(); }
/** 고고가 레버를 당긴다(해 보이기 · 부탁을 제 손으로). */
async function pull(tok, on) { gogo.act('pullLever'); await brain.wait(tok, 0.25); R.gear = 1; if (!(on && blocked())) setGo(on); R.lever.kick = 1; await brain.wait(tok, 0.2); }
function whistle() {
  R.cordV += 9; tone(880, 870, 0.55, { type: 'square', g: 0.05 }); tone(1174, 1160, 0.55, { type: 'square', g: 0.04 }); tone(880, 860, 0.3, { type: 'square', g: 0.05, at: 0.62 });
  for (let i = 0; i < 4; i++) puff(T.WHISTLE[0] + cars[0].off, T.WHISTLE[1] + i * 0.1, 0, { s0: 0.08, s1: 0.3, vy: 2.6, life: 0.9 });
  C.shout('choo', () => v3.set(T.WHISTLE[0] + cars[0].off, 2.9, 0.3)); let flew = 0;
  for (const b of birds) if (b.st === 'sit') { const q = stage.screenOf(b.g.position); if (q.x > -40 && q.x < innerWidth + 40) { b.st = 'fly'; b.t = 0; b.v.set(rand(-0.9, 1.9), rand(1.1, 2.1), rand(-0.6, 0.9)); b.p.copy(b.g.position); flew++; } }
  if (flew) { seen.add('whistle'); for (let i = 0; i < 3; i++) tone(2300 + i * 260, 2900 + i * 200, 0.07, { type: 'triangle', g: 0.04, at: 0.1 + i * 0.07 }); }
  for (const r of riders) if (!r.busy) r.c.hop(0.3, 0.35); gogo.setMood('joy', 0.8);
}

// ───────────────────────── 세상의 일: 오리 가족 · 역 · 터널 ─────────────────────────
const spawn = {
  ducks(at) {
    const fam = [mama, ...kids.splice(0, 3)].map((c, i) => ({ c, ox: T.DUCK.LINE[i][0], oz: T.DUCK.LINE[i][1], y: 0, air: false, p: new V3() }));
    for (const m of fam) { m.c.root.visible = true; m.c.setGait('idle'); m.c.state.heading = -0.5; }
    const ob = mk('crossing'), it = track.add('ducks', at, ob, { stay: true, s0: at, phase: 'wait', t: 0, fam, clear: false, noticed: false, rider: null, hatBack: false }); if (N2) addSig(it, T2.CROSS[0], T2.CROSS[1], ob);
  },
  station(at) {
    const g = new THREE.Group(), door = mk('sdoor'); g.add(mk('station')); door.position.set(...T.ST.DOOR); g.add(door);
    const plat = track.add('platform', at, g, { stay: true, done: true, door, open: 0, openTo: 0 });
    track.add('station', at + T.ST.ANCHOR, null, { stay: true, s0: at, plat, phase: 'far', t: 0, guest: null });
  },
  tunnel(at) { track.add('tunnel', at, mk('tunnel'), { stay: true, s0: at, phase: 'far', in: false, out: false }); },
};
{ const g = new THREE.Group(), door = mk('sdoor'); g.add(mk('station')); door.position.set(...T.ST.DOOR); g.add(door); track.add('platform', -9.3, g, { stay: true, done: true, door, open: 0, openTo: 0 }); }   // 처음 서 있는 역
const famPos = (it, m, out) => out.set(wx(it.s) + m.ox, m.y, m.oz);
function freeDucks(it) { for (const m of it.fam) { hide(m.c); if (m.c !== mama) kids.push(m.c); } it.fam = []; }
function dropItem(it) { if (it.kind === 'ducks') freeDucks(it); if (it.kind === 'station') { const g = it.guest; if (g && g.st !== 'ride') { g.st = 'home'; g.a.root.visible = false; g.suit.visible = false; } track.remove(it.plat); } track.remove(it); }
/** 고고가 앞의 것을 알아본다: 창밖으로 몸을 내밀고 가리킨다(그 일이 끝날 때까지 — 그동안은 혼자 해 보이기를 하지 않는다). */
function watch(it, mood = 'wow') {
  F1.done = true; R.leanOut = 1; C.say(mood === 'wow' ? 'wow' : 'joy');
  brain.run(async tok => { gogo.act('leanOut'); gogo.setMood(mood, 1.2); if (it.kind !== 'station') gogo.pose('poke', 1); await brain.until(tok, () => it.done || it.gone || (it.kind === 'ducks' && it.phase !== 'wait'), 60); gogo.pose('poke', 0); if (s.act && s.act.loop) s.act = null; await brain.until(tok, () => it.done || it.gone, 60); });
}
const stopish = a => a === stopAsk || (N2 && a === N2.waitAsk), goish = a => a === goAsk || (N2 && a === N2.readyAsk);
const cueSt = a => ({ read: k => k === 'speed' ? R.to : undefined, at: out => { const it = track.ahead('ducks', 3); return stopish(a) && it ? out.set(wx(it.s), 0.5, 0) : leverTop(out); }, mime: (w, on) => { gogo.pose(stopish(a) ? 'reach' : 'poke', on ? 1 : 0); if (on && N2 && (a === N2.waitAsk || a === N2.readyAsk)) gogo.act(a === N2.waitAsk ? 'palmWait' : 'beckon'); },
  self: () => brain.run(async tok => { gogo.setMood('fluster', 1); await pull(tok, goish(a)); }) });
/** 2판: 1판의 부탁(Stop · Go)과 2판의 부탁(Wait · Ready) 가운데 사다리 칸이 낮은 쪽을 먼저 조른다(같으면 새 낱말). 조를 수 없으면 다른 쪽. */
function fire2(a) { const b = a === stopAsk ? N2.waitAsk : N2.readyAsk; if (!b) return cue.fire(a, cueSt(a)); const L = [b, a]; if (C.ladder.rung(b.words[0]) > C.ladder.rung(a.words[0])) L.reverse(); for (const q of L) if (cue.fire(q, cueSt(q))) return true; return false; }
function tipHat() { gogo.act('tipHat'); gogo.setMood('joy', 1.4); if (H.mode === 'head') { H.mode = 'tip'; H.t = 0; } }

function stepDucks(it, dt) {
  const d = track.dist(it), K = T.DUCK; it.t += dt;
  if (it.phase === 'wait') {
    if (Math.floor(it.t / 0.7) !== Math.floor((it.t - dt) / 0.7)) it.fam[Math.floor(it.t / 0.7) % it.fam.length].c.hop(0.12, 0.25);          // 철길 위에서 꼼지락
    if (!it.noticed && d < K.NOTICE) { it.noticed = true; quack(2); for (const m of it.fam) { m.c.state.heading = -Math.PI / 2; m.c.flap(0.6); m.c.hop(0.2, 0.3); } }
    if (R.v > 0.05 && d < D.SELF_STOP) {                                                // 못 섰다: 기차가 스스로 끼익 — 깃털이 날리고 모자가 날아간다
      it.phase = 'late'; it.t = 0; cue.end('late'); R.self = true; R.brake = Math.max(D.BRAKE, R.v * R.v / (2 * Math.max(0.2, d - 0.15))); setGo(false); quack(4, 1.2);
      for (const m of it.fam) { m.c.hop(0.9, 0.6); m.c.flap(1.0); m.c.squash(0.3); m.back = 0.75; } for (let i = 0; i < T.LATE.FEATHERS; i++) feather(famPos(it, it.fam[i % it.fam.length], v1).add(v2.set(0, 0.5, 0)));
      hatFly(() => it.fam.length ? mama.head(v3).add(v2.set(0, -0.2 * K.MAMA, 0.02)) : v3.set(wx(it.s), 0.8, 0), T.LATE.HAT, 1.5, 'duck', () => { seen.add('lateStop'); mama.hop(0.25, 0.3); quack(1, 0.8); gogo.setMood('fluster', 1.2); gogo.pose('fluster', 1); });
    } else if (R.v === 0 && d >= 0 && d <= D.SEE_AHEAD + 0.5) {                          // 제때 섰다: 오리들이 달려와 줄지어 건너고 막내가 올라탄다
      it.phase = 'ride'; it.t = 0; it.run = Math.max(0, d - K.GATHER); it.runT = sm(it.run / 4.5) * K.RUN; it.s1 = it.s - it.run; it.s0r = it.s; quack(3);
      for (const m of it.fam) { m.c.hop(0.35, 0.3); m.c.flap(0.7); }
    }
  } else if (it.phase === 'ride') {
    const t0 = 0.3, tA = t0 + it.runT;
    if (it.t >= t0 && it.t < tA) { it.s = lerp(it.s0r, it.s1, sm((it.t - t0) / it.runT)); for (const m of it.fam) { m.c.setGait('run'); m.c.state.heading = -Math.PI / 2; } }
    if (it.t >= tA && !it.cross) {
      it.cross = true; it.s = it.s1; const m = it.fam.length > 2 ? it.fam.pop() : null;                               // 막내(줄의 끝)가 기차로
      if (m) {
        const full = riders.length >= T.COACH.SEATS.length, r = { c: m.c, seat: full ? 1 : riders.length, busy: true }; it.rider = r; m.c.setGait('idle'); m.c.state.heading = -Math.PI / 2; m.c.flap(1.6); quack(1, 1.5);
        const land = () => { r.c.squash(0.3); sfx.bounce(0.5); }, from = famPos(it, m, new V3());
        jump(from, o => o.set(1.05 + cars[0].off, 1.7, 0.1), K.HOP, 1.0, p => putC(r.c, p), () => { land(); jump(r.c.state.pos.clone().setY(r.c.state.y), o => o.set(T.CAB[0] + cars[0].off, 2.3, 0.1), K.HOP, 0.5, p => putC(r.c, p), () => { land();
          if (full) { const old = riders.splice(1, 1)[0]; old.busy = true; old.c.flap(1); jump(seatPos(old, new V3()), o => o.set(carX(1) - 0.2, 0, 2.6), 0.5, 0.8, p => putC(old.c, p), () => { old.c.setGait('walk'); old.c.state.heading = 0; old.leave = true; leavers.push(old); }); }
          jump(r.c.state.pos.clone().setY(r.c.state.y), o => seatPos(r, o), K.HOP, 0.5, p => putC(r.c, p), () => { land(); r.busy = false; r.c.state.heading = 0.35; riders.splice(Math.min(r.seat, riders.length), 0, r); riders.forEach((k, i) => { k.seat = i; }); seen.add('duckRide'); quack(2, 1.4); C.say('joy'); tipHat(); fx.spark(seatPos(r, v1).add(v2.set(0, 0.5, 0.4)), '#fff3b0', 12, 0.25, 1.4); moreKid(); it.landed = true; }); }); });
      } else it.landed = true;
    }
    if (it.cross) crossing(it, dt);
    if (it.clear && it.landed && !it.done) finish(it);
  } else if (it.phase === 'late') {
    for (const m of it.fam) if (m.back > 0) { const k = Math.min(m.back, dt * 2.5); m.back -= k; m.ox += k; }
    if (it.t >= T.LATE.CROSS) crossing(it, dt);
    if (!it.hatBack && H.mode === 'duck' && it.fam.length && it.fam[0].oz > T.LATE.BACK_Z) { it.hatBack = true; mama.hop(0.45, 0.4); mama.flap(0.6); quack(2); hatFly(null, T.LATE.HAT_BACK, 1.2, 'head', () => { gogo.setMood('joy', 1.2); gogo.pose('fluster', 0); C.say('joy'); it.hatHome = true; }); }
    if (it.clear && it.hatHome && !it.done) finish(it);
  }
  for (const m of it.fam) if (!m.gone) putC(m.c, famPos(it, m, m.p));
}
const leavers = [];                                                                    // 칸에서 내려 걸어 나가는 오리
function crossing(it, dt) {                                                           // 줄지어 카메라 쪽으로 건너간다
  let clear = true; for (const m of it.fam) { if (m.gone) continue; m.c.setGait('walk'); m.c.state.heading = 0; m.oz += T.DUCK.WALK * dt; if (m.oz < T.DUCK.CLEAR_Z) clear = false; if (m.oz > T.DUCK.OFF_Z) { m.gone = true; m.c.root.visible = false; } }
  it.clear = clear;
}
function finish(it) { it.done = true; R.leanOut = 0; if (N2 && it.boarded) { N2.readyT = T2.READY_AT; return; } if (R.to === 0 && it.kind !== 'tunnel') (N2 ? fire2(goAsk) : cue.fire(goAsk, cueSt(goAsk))); }

function stepStation(it, dt) {
  const d = track.dist(it), S = T.ST, plat = it.plat; it.t += dt; plat.open += clamp(plat.openTo - plat.open, -dt * 3, dt * 3); plat.door.rotation.y = -1.9 * sm(plat.open);
  const spot = out => out.set(wx(it.s0) + S.SPOT[0], S.SPOT[1], S.SPOT[2]);
  if (it.phase === 'far' && track.x > it.s0 - D.SEE_AHEAD) {                              // 역이 보인다: 문이 열리고 손님이 짐을 들고 나온다
    it.phase = 'open'; plat.openTo = 1; sfx.door(); for (let i = 0; i < 2; i++) tone(1320, 1320, 0.5, { type: 'triangle', g: 0.06, at: 0.2 + i * 0.4 });
    const room = cars.length - 1 < T.COACH.MAX || [2, 3].some(i => i < cars.length && !guests.some(g => g.st === 'ride' && g.car === i)), g = room ? guests.find(k => k.st === 'home') : null;
    if (g) { it.guest = g; g.st = 'hop'; g.a.root.visible = true; g.suit.visible = true; putG(g, spot(v1).add(v2.set(-0.4, 0, -0.75)), 0.2); jump(g.p, o => spot(o), 0.4, 0.3, p => putG(g, p), () => { g.st = 'wait'; g.a.act('cheer'); g.a.setMood('joy', 2); }); }
    watch(it, 'joy');
  } else if (it.phase === 'open') {
    if (R.v === 0 && d >= S.OK[0] && d <= S.OK[1]) {                                    // 맞춰 섰다: (칸이 하나 굴러와 붙고) 손님이 탄다 — 탈 자리가 없으면 먼저 탄 손님이 내린다
      it.phase = 'board'; it.t = 0; const g = it.guest;
      if (g && g.st === 'wait') {
        let car = [2, 3].find(i => i < cars.length && !guests.some(k => k.st === 'ride' && k.car === i));
        if (!car) { car = cars.length; addCoach(-13); }
        g.st = 'hop'; g.car = car; it.boardT = 0.35;
      } else if (!g) { const off = guests.find(k => k.st === 'ride'); if (off) { off.st = 'hop'; it.guest = off; off.a.setMood('joy', 2); jump(off.p, o => spot(o).add(v2.set(0.5, 0, 0)), 0.5, 0.9, p => putG(off, p), () => { off.st = 'wait'; off.a.act('cheer'); sfx.bounce(0.5); finish(it); }); } else finish(it); }
      else finish(it);
    } else if (d < S.OK[0] - 0.2) { it.phase = 'passed'; it.done = true; R.leanOut = 0; plat.openTo = 0; if (it.guest && it.guest.st === 'wait') { it.guest.a.act('shrug'); it.guest.a.setMood('wow', 1.5); } }
  } else if (it.phase === 'board' && it.boardT != null && it.t >= it.boardT) {
    it.boardT = null; const g = it.guest, seat = o => o.set(carX(g.car) - 0.1, T.COACH.SEAT_Y, 0.02), m0 = new V3((g.p.x + cars[g.car].x) / 2, S.SPOT[1], -1.2);
    g.a.setMood('joy', 2);
    jump(g.p, o => o.copy(m0), S.HOP, 0.5, p => putG(g, p, 0.3), () => { sfx.bounce(0.4); jump(g.p, seat, S.HOP + 0.1, 1.0, p => putG(g, p, 0.3), () => { g.st = 'ride'; g.a.act('cheer'); sfx.bounce(0.7); sfx.clink(); cars[g.car].vel -= 0.8; seen.add('station'); C.say('joy'); tipHat(); fx.spark(seat(v1).add(v2.set(0, 0.8, 0.5)), '#fff3b0', 14, 0.3, 1.5); plat.openTo = 0; it.boarded = true; finish(it); }); });
  }
  if (it.guest && it.guest.st === 'wait') putG(it.guest, spot(v1).add(v2.set(it.phase === 'board' ? 0.5 : 0, 0, 0)));
}
function stepTunnel(it) {
  const pen = track.x - it.s, U = T.TUN, k = sm((pen - U.IN[0]) / (U.IN[1] - U.IN[0])) * (1 - sm((pen - U.OUT[0]) / (U.OUT[1] - U.OUT[0]))); R.dark = Math.max(R.dark, k);
  if (it.phase === 'far' && pen > -D.SEE_AHEAD) { it.phase = 'near'; watch(it, 'wow'); }
  if (!it.in && k >= U.SEEN) { it.in = true; seen.add('tunnel'); tone(140, 90, 0.8, { g: 0.12 }); }
  if (it.in && !it.out && pen > U.OUT[0] && k < 0.5) { it.out = true; R.soot = 1; R.sootT = 0; gogo.setMood('dizzy', T.TUN.SOOT); C.say('oops'); }
  if (pen > U.DONE && !it.done) { it.done = true; R.leanOut = 0; }
}

// ───────────────────────── 모자 ─────────────────────────
/** 모자가 날아간다. to = 닿을 곳을 주는 함수(null 이면 고고 머리로). next = 닿은 뒤의 상태('duck' · 'head'). */
function hatFly(to, dur, h, next, done) { hat.matrix.decompose(H.p0, H.q0, H.sc); H.mode = 'fly'; H.t = 0; H.dur = dur; H.h = h; H.to = to; H.next = next; H.done = done; }
function stepHat(dt) {
  H.m.multiplyMatrices(headBone.matrixWorld, hatM);
  if (H.mode === 'head') hat.matrix.copy(H.m);
  else if (H.mode === 'tip') { H.t += dt; const u = clamp(H.t / 1.1, 0, 1), k = Math.sin(Math.PI * u); hat.matrix.copy(H.m).multiply(H.tmp.makeTranslation(0.05 * k, 0.34 * k, 0.12 * k)).multiply(H.tmp.makeRotationX(0.7 * k)); if (u >= 1) H.mode = 'head'; }
  else if (H.mode === 'duck') { mama.head(H.p).add(v2.set(0, -0.2 * T.DUCK.MAMA, 0.02)); hat.matrix.compose(H.p, H.q.setFromEuler(H.e.set(-0.15, mama.state.heading, 0.12)), v2.set(1, 1, 1)); }
  else if (H.mode === 'fly') {
    H.t += dt; const u = clamp(H.t / H.dur, 0, 1); let target; if (H.to) target = H.to(); else { H.m.decompose(v3, H.q, v2); target = v3; }
    H.p.lerpVectors(H.p0, target, u); H.p.y += H.h * 4 * u * (1 - u); H.q.setFromEuler(H.e.set(u * 9, u * 5, 0.3 * (1 - u))); hat.matrix.compose(H.p, H.q, v2.set(1, 1, 1));
    if (u >= 1) { H.mode = H.next; const f = H.done; H.done = null; if (f) f(); }
  }
  hat.matrixWorldNeedsUpdate = true;
}

// ───────────────────────── 첫 손길 · 가만둘 때 ─────────────────────────
const F1 = {
  done: false,
  /** 고고가 해 보인다: 레버를 당긴다 → 달린다 "Go!" → 조금 가다 다시 당긴다 → 끼익 "Stop!" (달리던 중이면 먼저 세웠다가 다시 간다). */
  show(n) {
    F1.done = false; R.wave = 0;
    if (N2) { const e = n % 2 === 0 && R.to === 0 && R.v === 0 && !blocked() ? N2.sigs.find(onScreen) : null; N2.ringOn = e ? 'sig' : 'lever'; N2.ringSig = e; if (e) { showSig(e); return; } }
    brain.run(async tok => {
      if (R.to === 0) { if (blocked()) { F1.done = true; return; } await pull(tok, true); await brain.wait(tok, n % 2 ? 1.6 : 0.8); await pull(tok, false); await brain.until(tok, () => R.v === 0, 3); }
      else { await pull(tok, false); await brain.until(tok, () => R.v === 0, 3); await brain.wait(tok, 1.0); if (!blocked()) await pull(tok, true); await brain.wait(tok, 0.5); }
      F1.done = true; gogo.lookAt(C.camera.position);
    });
  },
  ready: () => F1.done, ring: () => N2 && N2.ringOn === 'sig' && N2.ringSig && !N2.ringSig.it.gone ? sigPos(N2.ringSig, T2.SIG.R, v1) : leverTop(v1), r: () => N2 && N2.ringOn === 'sig' ? T2.RING_R : T.LEVER.R,
};
/** 오래 서 있으면: 고고가 내려 들꽃을 꺾어 기차에 꽂고, 나비가 따라 탄다. */
function longStop() {
  R.longDone = true;
  brain.run(async tok => {
    R.ride = false; gogo.setMood('smile', 4); brain.hop(0.45, 1.95, 0, 'ground', 0.5); await brain.until(tok, () => !brain.B.hop, 2);
    gogo.pose('hands', 1); await brain.wait(tok, 0.3); R.carry = true; handFlower.visible = true; sfx.pop(); await brain.wait(tok, 0.35); gogo.pose('hands', 0);
    await brain.walk(tok, 0.5, 1.25); await brain.face(tok, Math.PI); gogo.act('reachJump'); await brain.wait(tok, 0.45);
    R.carry = false; handFlower.visible = false; const at = T.FLOWERS[flowers.length % T.FLOWERS.length], f = mk('flower', true); f.position.set(...at); f.rotation.set(0.25, 0, rand(-0.3, 0.3)); f.scale.setScalar(0.01); f.userData.k = 0; locoG.add(f); flowers.push(f); if (flowers.length > T.FLOWERS.length) locoG.remove(flowers.shift());
    seen.add('longStop'); sfx.spark(true); C.say('joy'); gogo.setMood('joy', 1.5); bfly.on = true; bfly.g.visible = true; await brain.wait(tok, 0.6);
    brain.hop(T.CAB[0] + cars[0].off, T.CAB[2], T.CAB[1], 'cab', 0.5); await brain.until(tok, () => !brain.B.hop, 2); R.ride = true;
  });
}

// ───────────────────────── 화면에 담는 범위 · 누른 곳 ─────────────────────────
function view() {
  const tall = innerHeight > innerWidth, V = T.VIEW, n = cars.length - 1, ev = R.aheadView;
  let L = cars[n].x - 0.85 - V.PAD_L, Rr = T.FRONT + (ev ? (tall ? V.SEE_TALL : V.SEE) : tall ? V.AHEAD_TALL : V.AHEAD); if (ev) L = Math.max(L, tall ? V.KEEP_L_TALL : V.KEEP_L); else if (tall) L = Math.max(L, -5.2);
  const key = tall + '|' + n + '|' + ev + '|' + innerWidth; if (key !== R.viewKey) { stage.focus((L + Rr) / 2, tall ? T.AIM_TALL : T.CAM.AIM[1], (Rr - L) / 2, R.viewKey === ''); R.viewKey = key; }
}
const ppu = () => { const a = stage.screenOf(v1.set(0, 1, 0.5)), b = stage.screenOf(v2.set(1, 1, 0.5)); return Math.abs(b.x - a.x); };
const nearPx = (p, x, y) => { const q = stage.screenOf(p); return Math.hypot(q.x - x, q.y - y); };
const inBox = (x, y, x0, y0, x1, y1, z) => { const a = stage.screenOf(v1.set(x0, y0, z)), b = stage.screenOf(v2.set(x1, y1, z)); return x >= Math.min(a.x, b.x) && x <= Math.max(a.x, b.x) && y >= Math.min(a.y, b.y) && y <= Math.max(a.y, b.y); };
function pick(x, y) {
  const u = ppu(), ducks = [...riders.map(r => r.c), ...track.items.filter(it => it.kind === 'ducks').flatMap(it => it.fam.filter(m => !m.gone).map(m => m.c)), ...leavers.map(r => r.c)];
  if (nearPx(cordEnd(v3), x, y) < Math.max(T.TAP.CORD * 0.8, 0.22 * u) || nearPx(cordEnd(v3).add(v2.set(0, 0.35, 0)), x, y) < Math.max(T.TAP.CORD * 0.6, 0.18 * u)) return { kind: 'cord' };
  for (const c of ducks) if (c.root.visible && nearPx(v3.set(c.state.pos.x, c.state.y + 0.3 * c.state.size, c.state.pos.z), x, y) < Math.max(T.TAP.DUCK, 0.36 * c.state.size * u)) return { kind: 'duck', c };
  if (N2) for (const e of N2.sigs) if (sigHit(e, x, y, u)) return { kind: 'sig', e };
  if (nearPx(leverTop(v3), x, y) < Math.max(T.TAP.LEVER, 0.36 * u) || nearPx(leverTop(v3).lerp(v2.set(T.LEVER.AT[0] + cars[0].off, T.LEVER.AT[1], T.LEVER.AT[2]), 0.5), x, y) < Math.max(T.TAP.LEVER * 0.7, 0.25 * u)) return { kind: 'lever' };
  if (inBox(x, y, -1.5 + cars[0].off, 0, 1.75 + cars[0].off, 2.5, 0.55)) return { kind: 'loco' };
  for (let i = 1; i < cars.length; i++) if (inBox(x, y, carX(i) - 0.95, 0.1, carX(i) + 0.95, 1.75, 0.55)) return { kind: 'coach', i };
  return null;
}
function tapDuck(c) { C.name('duck', () => c.head(v3), { by: 'duck' }); c.hop(0.35, 0.32); c.flap(0.5); quack(2, 1.6 / Math.sqrt(c.state.size)); }
function tapCoach(i) { C.name('train', () => v3.set(carX(i), 1.6, 0.5), { by: 'train' }); cars[i].vel += 1.0; R.bob = 1; sfx.clink(); for (const r of riders) if (!r.busy && i === 1) r.c.hop(0.2, 0.25); for (const g of guests) if (g.st === 'ride' && g.car === i) g.a.setMood('joy', 0.8); }

// ───────────────────────── 놀이 ─────────────────────────
const play = {
  first: F1,
  step(dt) {
    R.t += dt; R.idle += dt; R.coalIdle += dt;
    // 1) 빠르기 → 길
    const vPrev = R.v; R.v += clamp(R.to - R.v, -R.brake * dt, D.ACCEL * dt); if (R.to === 0 && R.v < 0.02) R.v = 0; const acc = (R.v - vPrev) / dt;
    track.advance(R.v * dt); track.tick();
    if (R.braking && R.v === 0) { R.braking = false; onStopped(); R.self = false; R.brake = D.BRAKE; }
    R.stand = R.v === 0 ? R.stand + dt : 0; if (R.freeze > 0) R.freeze -= dt; if (R.blockT > 0 && (R.blockT -= dt) <= 0) gogo.pose('fluster', 0);
    // 2) 세상의 일
    R.dark = 0; let ahead = false, busyEv = false;
    for (let i = track.items.length - 1; i >= 0; i--) {
      const it = track.items[i]; if (!it || it.gone) continue; const d = track.dist(it);
      if (it.kind === 'ducks') { if (!it.watched && d < D.SEE_AHEAD && it.phase === 'wait') { it.watched = true; watch(it, 'wow'); if (R.to > 0 && (N2 ? fire2(stopAsk) : cue.fire(stopAsk, cueSt(stopAsk)))) gogo.setMood('talk', 0.6); } stepDucks(it, dt); if (!it.done && d < D.SEE_AHEAD + 1 && d > -1) { busyEv = true; ahead = ahead || d > 3.2; } if (d < -T.BEHIND && it.fam.every(m => m.gone)) dropItem(it); else if (it.done && it.fam.length && it.fam.every(m => m.gone)) freeDucks(it); }
      else if (it.kind === 'station') { stepStation(it, dt); if (!it.done && it.phase !== 'far') busyEv = true; if (d < -T.BEHIND - 4) dropItem(it); }
      else if (it.kind === 'tunnel') { stepTunnel(it); if (!it.done && d < D.SEE_AHEAD) { busyEv = true; ahead = ahead || d > 0.5; } if (d < -T.BEHIND - T.TUN.LEN - 2) dropItem(it); }
      else if (it.kind === 'platform' && d < -T.BEHIND - T.ST.LEN - 2 && !track.items.some(k => k.plat === it)) track.remove(it);
    }
    R.aheadView = ahead; if (!busyEv) R.leanOut = 0;
    // 3) 기차: 칸마다 쏠림 용수철(앞 칸을 따라간다) · 바퀴 · 막대 · 레버 · 끈
    for (let i = 0; i < cars.length; i++) {
      const c = cars[i], to = i ? cars[i - 1].off : 0; c.vel += (T.CAR.K * (to - c.off) - T.CAR.D * c.vel - (i ? 0 : T.CAR.M * acc)) * dt; c.off += c.vel * dt;
      if (c.slide < 0) { c.in += dt / T.COACH.IN; const k = clamp(c.in, 0, 1); c.slide = -13 * (1 - k) ** 2; if (k >= 1) { c.slide = 0; for (let j = 0; j < i; j++) cars[j].vel += 1.2 * (1 - j * 0.3); c.vel -= 0.6; sfx.clink(); sfx.thud(0.8); R.viewKey = 'x'; } }
      c.g.position.set(c.x + c.off + c.slide, i ? 0 : Math.abs(c.off) * 0.1, 0); c.g.rotation.z = i ? -c.off * 0.25 : -c.off * (c.off > 0 ? T.CAR.PITCH : T.CAR.PITCH * 0.45);
    }
    R.bob *= Math.exp(-6 * dt); R.wheelA -= R.v * dt / T.WHEEL.R;
    for (const w of wheels) w.w.rotation.z -= (R.v * dt + (w.car.slide < 0 ? 13 * dt : 0)) / w.r;
    rod.position.set((T.WHEEL.BIG[0] + T.WHEEL.BIG[1]) / 2 + Math.cos(R.wheelA) * T.WHEEL.PIN, T.RAIL + T.WHEEL.R + Math.sin(R.wheelA) * T.WHEEL.PIN, T.WHEEL.Z + 0.12);
    const L = R.lever, aTo = R.to > 0 ? lerp(T.LEVER.GO0, T.LEVER.GO1, clamp((R.gear - T.LEVER.GEAR0) / (T.LEVER.GEAR1 - T.LEVER.GEAR0), 0, 1)) : T.LEVER.STOP;
    if (R.drag) { L.a = R.dragA; L.v = 0; } else { L.v += (160 * (aTo - L.a) - 13 * L.v) * dt; L.a += L.v * dt; }
    L.kick *= Math.exp(-8 * dt); const wig = C.first.F.on ? Math.sin(R.t * 7) * 5 : 0; lever.rotation.z = -(L.a + wig) * RAD; lever.scale.setScalar(1 + 0.22 * L.kick);
    R.cordV += (-140 * R.cordPull - 10 * R.cordV) * dt; if (!(R.pk && R.pk.kind === 'cord' && P.down)) R.cordPull += R.cordV * dt; cord.scale.y = 1 + R.cordPull * 0.3; cord.rotation.z = R.cordPull * 0.1 + Math.sin(R.t * 2.1) * 0.03 * (R.v / D.SPEED) - cars[0].off * 0.6;
    // 4) 김: 달리면 바퀴에 맞춰 칙칙폭폭, 서 있으면 느릿느릿. 다 선 순간에는 공중에서 굳는다.
    const cx = T.CHIMNEY[0] + cars[0].off;
    if (R.v > 0.05) { R.chuff += R.v * dt / (Math.PI * 2 * T.WHEEL.R / T.CHUFF); if (R.chuff >= 1) { R.chuff -= 1; puff(cx, T.CHIMNEY[1], 0, { vy: 1.5, s1: 0.3 + 0.1 * R.v / D.SPEED }); puff(cx + rand(-0.1, 0.1), T.CHIMNEY[1] + 0.12, rand(-0.12, 0.12), { vy: 1.25, s0: 0.1, s1: 0.2, life: 1.3 }); hiss(0.08, { g: 0.05, f: 800 + 300 * (R.v / D.SPEED), q: 0.8 }); } }
    else if (R.freeze <= 0 && (R.idlePuff -= dt) <= 0) { R.idlePuff = T.IDLE_PUFF; puff(cx + rand(-0.04, 0.04), T.CHIMNEY[1], rand(-0.05, 0.05), { vy: 0.95, s0: 0.1, s1: rand(0.17, 0.26), life: 1.5 }); hiss(0.12, { g: 0.02, f: 600, q: 0.6 }); }
    const hold = R.freeze > 0;
    for (const p of puffs) { if (p.life <= 0) continue; if (!hold) { p.life -= dt; p.m.position.addScaledVector(p.v, dt); p.m.position.x -= R.v * dt * 0.92; p.v.y *= Math.exp(-0.7 * dt); } else p.m.position.y += Math.sin(R.t * 40 + p.max * 9) * 0.002;
      const u = 1 - p.life / p.max, k = lerp(p.s0, p.s1, Math.min(1, u * 2.2) ** 0.6) * sm((1 - u) / 0.35); p.m.scale.setScalar(Math.max(k, 0.001)); if (p.life <= 0) p.m.visible = false; }
    for (const c of clouds) { c.position.x -= R.v * dt * T.CLOUD_K; if (c.position.x < -T.CLOUD_WRAP) c.position.x += T.CLOUD_WRAP * 2; }
    // 5) 전깃줄의 새 · 깃털 · 꽃 · 나비
    for (const f of flocks) if (wx(f.s) < -T.FLOCK_WRAP / 2 - 1.5) f.s += T.FLOCK_WRAP;
    for (const b of birds) {
      const f = flocks[b.f], sAbs = f.s + b.off, seat = v1.set(wx(sAbs), wireY(sAbs), T.POLE_Z); b.ph += dt; b.t += dt; let flap = 0;
      if (b.st === 'sit') { b.g.position.copy(seat); b.g.position.y += hold ? 0 : Math.max(0, Math.sin(b.ph * 1.7)) ** 12 * 0.05; b.g.rotation.y = Math.sin(b.ph * 0.6) * 0.4; b.g.visible = true; }
      else if (b.st === 'fly') { b.p.addScaledVector(b.v, dt); b.p.x -= R.v * dt * 0.5; b.v.y += 1.2 * dt; b.g.position.copy(b.p); b.g.rotation.y = Math.atan2(b.v.x, b.v.z); flap = 1; if (b.t > 2.6) { b.st = 'away'; b.g.visible = false; } }
      else if (b.st === 'away') { if (b.t > 6.5) { b.st = 'back'; b.t = 0; b.g.visible = true; } }
      else if (b.st === 'back') { const u = sm(b.t / 1.3); b.g.position.copy(seat).add(v2.set(2.2 * (1 - u), 3.2 * (1 - u) ** 1.5, 0)); b.g.rotation.y = -1.2 * (1 - u); flap = 1 - u * 0.5; if (u >= 1) b.st = 'sit'; }
      const w = flap ? Math.sin(b.ph * 34) * 1.0 * flap : -1.35; b.wl.rotation.z = w; b.wr.rotation.z = -w;
    }
    for (const f of feathers) { if (f.life <= 0) continue; f.life -= dt; f.ph += dt; f.v.y = Math.max(-0.7, f.v.y - 4.5 * dt); f.v.x *= Math.exp(-1.6 * dt); f.v.z *= Math.exp(-1.6 * dt); f.m.position.addScaledVector(f.v, dt); f.m.position.x += Math.sin(f.ph * 5) * 0.5 * dt; f.m.rotation.set(Math.sin(f.ph * 4) * 0.9, f.ph * 2, Math.cos(f.ph * 5) * 0.7); if (f.m.position.y < 0.04 || f.life <= 0) { f.life = 0; f.m.visible = false; } }
    for (const f of flowers) { f.userData.k += (1 - f.userData.k) * (1 - Math.exp(-9 * dt)); f.scale.setScalar(1.5 * f.userData.k); f.rotation.x = 0.25 - cars[0].vel * 0.06 + Math.sin(R.t * 3 + f.position.x * 4) * 0.05 * (1 + R.v); }
    if (bfly.on && flowers.length) { bfly.t += dt; const f = flowers[flowers.length - 1], k = 1 - Math.exp(-1.6 * dt); v1.set(f.position.x + cars[0].off + Math.sin(bfly.t * 1.7) * 0.3, f.position.y + 0.55 + Math.sin(bfly.t * 2.9) * 0.14, f.position.z + 0.15 + Math.cos(bfly.t * 1.3) * 0.25); bfly.p.lerp(v1, k); bfly.g.position.copy(bfly.p); bfly.g.rotation.y = Math.sin(bfly.t * 0.9) * 0.8; const w = Math.sin(bfly.t * 22) * 1.1; bfly.wl.rotation.z = w; bfly.wr.rotation.z = -w; }
    // 6) 탄 손님들 · 뛰는 것들
    for (const r of riders) { if (!r.busy) { putC(r.c, seatPos(r, v1)); r.c.state.y += Math.abs(cars[1].off) * 0.3 + R.bob * 0.05; r.c.state.heading = 0.35; } r.c.update(dt); }
    for (let i = leavers.length - 1; i >= 0; i--) { const r = leavers[i]; r.c.state.pos.z += T.DUCK.WALK * dt; r.c.state.pos.x -= R.v * dt; r.c.update(dt); if (r.c.state.pos.z > T.DUCK.OFF_Z) { hide(r.c); kids.push(r.c); leavers.splice(i, 1); } }
    stepJumps(dt);
    for (const it of track.items) if (it.kind === 'ducks') for (const m of it.fam) if (!m.gone) m.c.update(dt);
    for (const g of guests) { if (g.st === 'home') continue; if (g.st === 'ride') putG(g, v1.set(carX(g.car) - 0.1, T.COACH.SEAT_Y + Math.abs(cars[g.car].off) * 0.3, 0.02), 0.3); g.a.lookAt(g.st === 'ride' ? C.camera.position : v2.set(s.pos.x, 1.4, 0.5)); g.a.update(dt); if (g.st === 'ride') g.suit.position.set(g.p.x + 0.58, T.COACH.Y + 0.2, -0.12); else g.suit.position.set(g.p.x + 0.5 * T.ST.GUEST, g.p.y, g.p.z + 0.3); }
    // 7) 고고: 기관실에 타고 있다(내렸을 때는 brain 이 옮긴다). 달리면 앞을 보고, 서면 아이를 본다.
    if (R.ride) { const k = 1 - Math.exp(-16 * dt); R.leanK += (R.leanOut - R.leanK) * (1 - Math.exp(-6 * dt)); cabAt(v1); s.pos.x += (v1.x - s.pos.x) * k; s.pos.z += (v1.z - s.pos.z) * k; s.y += (v1.y + (R.v > 0.1 ? Math.abs(Math.sin(R.wheelA * 2)) * 0.012 : 0) - s.y) * k; s.target = null; s.faceTo = null;
      const hTo = R.leanK > 0.3 ? T.HEAD_LEAN : R.v > 0.3 ? T.HEAD_RUN : T.HEAD_STOP; s.heading += (hTo - s.heading) * (1 - Math.exp(-7 * dt));
      if (!brain.busy && !cue.active) gogo.lookAt(R.v > 0.3 ? v2.set(9, 1.6, 3) : C.camera.position); else if (R.leanK > 0.3) { const it = track.ahead(null, 2); if (it) gogo.lookAt(v2.set(wx(it.s0 ?? it.s), 0.8, 0)); } }
    R.leanV += (-70 * R.lean - 8 * R.leanV) * dt; R.lean += R.leanV * dt; gogo.pose('lean', clamp(R.lean + R.leanK * 0.5, -1, 1.4));
    if (R.wave > 0) R.wave -= dt; R.hold += ((R.v > 0.5 * D.SPEED && R.ride && H.mode === 'head' ? 1 : 0) - R.hold) * (1 - Math.exp(-6 * dt));
    // 가만두면: 석탄을 한 삽 넣고 땀을 닦는다(낱말 없음)
    if (R.coal < 0 && R.coalIdle > T.IDLE_COAL && R.idle > T.IDLE_COAL && R.ride && !brain.busy && !cue.active && !busyEv && !C.first.F.on) { R.coal = 0; R.coalIdle = 0; gogo.act('pat'); }
    if (R.coal >= 0) { const t0 = R.coal; R.coal += dt; if (t0 < 0.5 && R.coal >= 0.5) { puff(cx, T.CHIMNEY[1], 0, { vy: 2.0, s1: 0.6, color: '#ffb46a', life: 1.0 }); sfx.thud(0.6); fx.spark(v1.set(T.CAB[0] + 0.3 + cars[0].off, 1.0, 0.3), '#ff9a3c', 6, 0.1, 1.2); } if (t0 < 1.2 && R.coal >= 1.2) { gogo.act('fan'); gogo.setMood('stuffy', 0.9); C.say('hm'); } if (R.coal >= 2.1) { R.coal = -1; if (s.act && s.act.loop) s.act = null; } }
    // 오래 서 있으면 꽃
    if (!R.longDone && R.kid > 0 && R.stand >= T.LONG_STOP && R.idle >= 2 && R.ride && !brain.busy && !cue.active && !busyEv && !P.down) longStop();
    // 검댕: 터널을 나오면 얼굴이 까맣다 → 조금 뒤 털어 낸다
    if (R.sootT >= 0) { const t0 = R.sootT; R.sootT += dt; if (t0 < T.TUN.SOOT && R.sootT >= T.TUN.SOOT) { gogo.act('shake'); gogo.setMood('sour', 0.8); C.say('dizzy'); for (let i = 0; i < 5; i++) puff(s.pos.x + rand(-0.3, 0.3), s.y + 0.7 + rand(-0.2, 0.2), s.pos.z + 0.4, { color: '#4a4552', s0: 0.05, s1: 0.2, vy: 0.8, vx: rand(-1, 1), life: 0.8 }); } if (R.sootT > T.TUN.SOOT) R.soot = Math.max(0, R.soot - dt * 1.8); if (R.soot <= 0) { R.sootT = -1; gogo.setMood('joy', 1); } }
    for (const m of soot) { const k = m.userData.k * sm(R.soot); m.scale.set(k, k, k); }
    // 8) 화면: 담는 범위 · 터널의 어둠과 눈들
    view();
    const dk = R.dark; if (dk !== R.darkWas) { R.darkWas = dk; darkEl.style.opacity = dk.toFixed(3); } stage.hemi.intensity = T.HEMI[2] * (1 - 0.6 * dk); stage.sun.intensity = T.SUN.power * (1 - 0.8 * dk);
    if (dk > 0.02) {
      const u = ppu(), show = sm((dk - 0.55) / 0.4), setE = (E, x, y, k = 1) => { if ((E.blink -= dt) <= 0) { E.blink = rand(1.2, 3.4); E.shut = 0.16; } if (E.shut > 0) E.shut -= dt; E.e.style.left = x + 'px'; E.e.style.top = y + 'px'; E.e.style.opacity = show; E.e.style.transform = `translate(-50%,-50%) scale(${k},${E.shut > 0 ? 0.12 * k : k})`; };
      let q = stage.screenOf(v1.set(s.pos.x, s.y + 0.66, s.pos.z + 0.3)); setE(eyes.gogo, q.x, q.y, u / 105);
      eyes.riders.forEach((E, i) => { const r = i < 3 ? riders[i] : null, g = i >= 3 ? guests.find(k => k.st === 'ride' && k.car === i - 1) : null; if (r && !r.busy) { r.c.head(v1); q = stage.screenOf(v1.setY(v1.y - 0.2)); setE(E, q.x, q.y, u / 105); } else if (g) { q = stage.screenOf(v1.set(g.p.x, g.p.y + 0.55, 0.3)); setE(E, q.x, q.y, u / 105); } else E.e.style.opacity = 0; });
      for (const E of eyes.wild) { E.x -= R.v * dt * 0.035; if (E.x < -0.08) E.x += 1.16; setE(E, E.x * innerWidth, E.y * innerHeight); }
    }
    if (N2) step2(dt);
  },
  after(dt) {
    // 뼈에 붙는 것: 달릴 때 모자를 잡은 팔 · 바람에 눕는 더듬이 · 손 흔들기 · 모자 · 손에 든 꽃
    const h = s.heading, wind = R.ride ? clamp(R.v / D.SPEED, 0, 1.6) * 34 : 0;
    if (wind > 0.5) for (const n of ['ant1_L', 'ant1_R', 'ant2_L', 'ant2_R']) gogo.nudge(n, -Math.sin(h) * wind * (n[3] === '2' ? 0.7 : 1), 0, Math.cos(h) * wind * (n[3] === '2' ? 0.7 : 1));
    if (R.hold > 0.02 && !(s.act && !s.act.loop)) { gogo.nudge('arm_R', -20 * R.hold, 0, -135 * R.hold); gogo.nudge('fore_R', 0, 0, -35 * R.hold); }
    const wv = clamp(R.wave / 0.25, 0, 1) * (R.ride && !s.act ? 1 : 0); if (wv > 0.02) { gogo.nudge('arm_R', -25 * wv, 0, (-105 + Math.sin(R.t * 11) * 22) * wv); gogo.nudge('fore_R', 0, 0, Math.sin(R.t * 11 + 1) * 20 * wv); }
    gogo.root.updateMatrixWorld(true); stepHat(dt);
    if (R.carry && handBone) { handBone.getWorldPosition(handFlower.position); handFlower.position.y -= 0.05; handFlower.scale.setScalar(1.5); }
  },
  onDown(e) {
    R.idle = 0; R.coalIdle = 0; R.pk = pick(e.clientX, e.clientY); R.drag = false; R.cordFired = false; const k = R.pk && R.pk.kind;
    if (k === 'lever' || k === 'loco') { R.lever.kick = 1; cars[0].vel += 0.25; sfx.tick(); } else if (k === 'cord') { R.cordPull = 0.5; sfx.tick(); } else if (k === 'duck') R.pk.c.squash(0.25); else if (k === 'coach') { cars[R.pk.i].vel += 0.3; sfx.tick(); }
    else if (k === 'sig') { R.pk.e.kick = 0.6; sfx.tick(); }
    else { const p = stage.worldOn(ground, e.clientX, e.clientY, v1); if (p) fx.spark(p.setY(0.15), '#ffffff', 5, 0.1, 0.8); }
  },
  onMove(e) {
    const k = R.pk && R.pk.kind; if (!k || P.moved <= 12) return;
    if (k === 'lever') {                                                              // 둘째 층: 레버를 끌어 빠르기를 고른다(뒤로 끝까지 끌면 선다)
      const pv = stage.screenOf(v1.set(T.LEVER.AT[0] + cars[0].off, T.LEVER.AT[1], T.LEVER.AT[2])), a = clamp(Math.atan2(e.clientX - pv.x, pv.y - e.clientY) / RAD, T.LEVER.STOP, T.LEVER.GO1), g = (a - T.LEVER.GO0) / (T.LEVER.GO1 - T.LEVER.GO0);
      if (!R.drag) { R.drag = true; takeOver(); } R.dragA = a;
      if (g < -T.LEVER.OFF) setGo(false); else if (!blocked()) { R.gear = lerp(T.LEVER.GEAR0, T.LEVER.GEAR1, clamp(g, 0, 1)); if (R.to > 0) R.to = D.SPEED * R.gear; else setGo(true); }
    } else if (k === 'cord') { R.cordPull = clamp((e.clientY - P.y0) / (0.5 * ppu()), 0, 1.4); if (!R.cordFired && R.cordPull > 0.6) { R.cordFired = true; whistle(); } }
  },
  onUp() {
    const pk = R.pk, k = pk && pk.kind; R.pk = null; R.idle = 0;
    if (R.drag) { R.drag = false; R.kid++; C.act(); return; }
    if (k === 'cord') { if (!R.cordFired) whistle(); R.kid++; C.act(); return; }
    if (!C.isTap() || !k) return;
    if (k === 'lever' || k === 'loco') kidGo(R.to === 0); else if (k === 'duck') { tapDuck(pk.c); C.act(); } else if (k === 'coach') { tapCoach(pk.i); C.act(); } else if (k === 'sig') tapSig(pk.e);
  },
  spots: { lever: () => leverTop(new V3()), cord: () => cordEnd(new V3()), loco: () => new V3(0.6 + cars[0].off, 1.2, 0.5), coach: () => new V3(carX(1) - 0.6, 0.55, 0.55), duck: () => riders[0].c.head(new V3()).add(v2.set(0, -0.25, 0)) },
  cueSt,
  auto: {
    go: () => kidGo(true), stop: () => kidGo(false),
    /** 2판 확인용: 조건을 보지 않고 2판의 새 부탁을 cue 로 외친다(0 = "Wait!" · 1 = "Ready!"). */
    cue2: a => { const q = N2 && [N2.waitAsk, N2.readyAsk][+a || 0]; if (!q) { C.errors.push('cue2: 없는 부탁 ' + a); return; } cue.force(q, cueSt(q)); }, whistle: () => { takeOver(); whistle(); R.kid++; C.act(); },
    /** 둘째 층 확인용 — 이름 붙은 곳(spots)을 잡고 화면에서 (b, c) 만큼(기차 길이 단위) 끌다 놓는다. 진짜 손가락과 같은 길(캔버스의 포인터 일). */
    drag: async (a, b, tick, c) => {
      const f = play.spots[a]; if (!f) { C.errors.push('drag: 모르는 곳 ' + a); return; } const p = stage.screenOf(f()), u = ppu(), ev = (type, k) => C.canvas.dispatchEvent(new PointerEvent(type, { clientX: p.x + (+b || 0) * u * k, clientY: p.y + (+c || 0) * u * k, pointerId: 1, bubbles: true }));
      ev('pointerdown', 0); for (let i = 1; i <= 12; i++) { ev('pointermove', i / 12); await tick(); } ev('pointerup', 1);
    },
    /** 다음에 올 것을 a 로 정하고(아직 멀리 있는 것은 치운다) 그것이 보일 때까지 흘린다. */
    until: async (a, b, tick) => {
      if (!spawn[a]) { C.errors.push('until: 모르는 것 ' + a); return; }
      for (const it of [...track.items]) if (!it.done && !it.gone && track.dist(it.s0 != null ? { s: it.s0 } : it) > D.SEE_AHEAD) dropItem(it);
      R.force = a; track.planAt(track.x + T.SPAWN);
      for (let i = 0; i < 3000; i++) { const it = track.ahead(a); if (it && track.dist(it) < D.SEE_AHEAD - 0.5) return; await tick(); }
      C.errors.push('until: ' + a + ' 가 오지 않는다');
    },
  },
  summary: () => ({ speed: +R.v.toFixed(2), to: +R.to.toFixed(2), coaches: cars.length - 1, ducks: riders.length, guests: guests.filter(g => g.st === 'ride').length, hat: H.mode, dark: +R.dark.toFixed(2), soot: +R.soot.toFixed(2), flowers: flowers.length, lever: Math.round(R.lever.a), track: track.summary(), ...(N2 ? { r2: sum2() } : {}) }),
};
const ground = new THREE.Plane(new V3(0, 1, 0), 0);

// ───────────────────────── 2판: 신호등(판이 2 일 때만) ─────────────────────────
const LAMP = { r: ['#ff4a32', '#ff2410', '#4a2a2c'], g: ['#5dff8a', '#14e050', '#24382c'] };       // 켠 빛깔 · 빛 · 끈 빛깔
const glowTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); })();      // 켠 등 둘레의 빛무리(판이 2 일 때만 만든다)
/** 신호등 하나: it = 길 위의 것(처음 자리의 신호등 · 오리 건널목) · (ox, oz) = 거기서 비킨 곳 · parent = 붙일 모형(건널목 — 없으면 길에 따로 놓는다). */
function addSig(it, ox, oz, parent) {
  const g = new THREE.Group(), body = N2.q.signal.clone(); body.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); g.add(body);
  const lamp = (y, c) => { const l = N2.q.lamp.clone(); l.traverse(m => { if (m.isMesh) m.material = new THREE.MeshStandardMaterial({ color: c[2], roughness: 0.25, emissive: c[1], emissiveIntensity: 0, toneMapped: false }); }); l.position.set(0, y, T2.SIG.LENS_Z); g.add(l);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: c[1], transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); halo.position.set(0, y, T2.SIG.LENS_Z + 0.12); halo.scale.setScalar(0.75); halo.visible = false; g.add(halo); l.userData.halo = halo; return l; };
  const e = { g, it, ox, oz, duck: it.kind === 'ducks', lr: lamp(T2.SIG.R, LAMP.r), lg: lamp(T2.SIG.G, LAMP.g), red: false, redT: 0, said: false, kick: 0, pt: 0 };
  if (parent) { g.position.set(ox, 0, oz); parent.add(g); }
  N2.sigs.push(e); return e;
}
const lit = (l, c, on, k = 1) => { l.traverse(m => { if (m.isMesh) { m.material.color.set(on ? c[0] : c[2]); m.material.emissiveIntensity = on ? k : 0; } }); const h = l.userData.halo; h.visible = on; h.material.opacity = on ? 0.35 + 0.25 * (k - 1) : 0; };
const sigPos = (e, y, out = new V3()) => out.set(wx(e.it.s) + e.ox, y * T2.SIZE, e.oz);      // y = 모형의 높이(크기를 곱한다)
const onScreen = e => { const q = stage.screenOf(sigPos(e, (T2.SIG.R + T2.SIG.G) / 2, v2)); return q.x > 24 && q.x < innerWidth - 24 && q.y > 0 && q.y < innerHeight; };
const sigHit = (e, x, y, u) => nearPx(sigPos(e, (T2.SIG.R + T2.SIG.G) / 2, v3), x, y) < Math.max(T2.TAP, 0.45 * u) || inBox(x, y, wx(e.it.s) + e.ox - 0.22, 0, wx(e.it.s) + e.ox + 0.22, 2.2 * T2.SIZE, e.oz);
/** "Wait!" — 고고가 손바닥을 내민다. */
function sayWait() { gogo.act('palmWait'); gogo.setMood('wow', 0.8); C.shout('wait'); N2.said.wait++; }
/** 다 섰거나 신호등이 빨개진 뒤: 기차가 서 있고 화면 안의 신호등이 빨간데 아직 말 안 했으면 "Wait!" 한 번. */
function waitNow() { if (R.v !== 0 || R.to !== 0) return; const e = N2.sigs.find(k => k.red && !k.said && onScreen(k)); if (e) { e.said = true; sayWait(); } }
/** 신호등을 눌렀다: 오리가 건너는 중이면 그대로 빨강(종만) · 빨강이면 초록 · 초록이면 잠깐 빨강(서 있으면 "Wait!"). */
function tapSig(e) {
  e.kick = 1; R.idle = 0;
  if (e.duck && !e.it.clear && e.it.fam.length) { tone(1320, 1320, 0.12, { type: 'triangle', g: 0.06 }); if (!e.said) N2.arm = T2.TAP_ARM; }
  else if (e.red) e.redT = 0;
  else { e.redT = T2.RED; N2.arm = T2.TAP_ARM; }
  C.act();
}
/** 첫 손길(2판): 고고가 빨간 신호등 앞에서 "Wait!" → 신호등이 초록 → 빛 고리가 신호등에. */
function showSig(e) {
  brain.run(async tok => {
    gogo.lookAt(sigPos(e, T2.SIG.R)); await brain.wait(tok, 0.25);
    if (!e.red) { e.redT = T2.RED + 2; await brain.wait(tok, 0.45); }
    e.said = true; sayWait(); await brain.wait(tok, 1.3);
    e.redT = 0; await brain.wait(tok, 0.3); gogo.setMood('joy', 1);
    F1.done = true; gogo.lookAt(C.camera.position);
  });
}
function step2(dt) {
  N2.t += dt;
  for (let i = N2.sigs.length - 1; i >= 0; i--) {
    const e = N2.sigs[i]; if (e.it.gone) { N2.sigs.splice(i, 1); continue; }
    if (e.redT > 0) e.redT -= dt;
    const red = e.redT > 0 || (e.duck && !e.it.clear && e.it.fam.length > 0);
    if (red !== e.red) { e.red = red; e.kick = 1; if (red) { tone(1320, 1320, 0.12, { type: 'triangle', g: 0.06 }); tone(1320, 1320, 0.12, { type: 'triangle', g: 0.06, at: 0.28 }); } else { e.said = false; tone(880, 1320, 0.18, { type: 'sine', g: 0.05 }); } }
    e.pt += dt; e.kick *= Math.exp(-7 * dt); const up = e.pt > 3 ? 1 : 1 - Math.cos(e.pt * 9) * Math.exp(-e.pt * 5), sq = 0.1 * e.kick * Math.sin(e.pt * 30);      // 들어올 때 땅에서 통 솟는다 · 누르면 출렁
    e.g.scale.set(T2.SIZE * (1 + 0.08 * e.kick), T2.SIZE * Math.max(0.01, up * (1 + sq)), T2.SIZE * (1 + 0.08 * e.kick));
    lit(e.lr, LAMP.r, red, 1.3 + 0.7 * Math.abs(Math.sin(N2.t * 4.5))); lit(e.lg, LAMP.g, !red, 1.1);
  }
  if (N2.arm >= 0 && (N2.arm -= dt) < 0) waitNow();
  if (N2.readyT >= 0 && (N2.readyT -= dt) < 0) { gogo.act('reachHigh'); gogo.setMood('joy', 1); C.shout('ready', wordAt); N2.said.ready++; N2.goCueT = T2.GO_CUE; }      // 손님이 다 타고 문이 닫혔다 — "Ready!"
  if (N2.goCueT >= 0 && (N2.goCueT -= dt) < 0 && R.to === 0) fire2(goAsk);
}
const sum2 = () => { const e = N2.sigs.find(onScreen) || N2.sigs[0]; return { arrived: ['signal', 'notch'], signal: e ? (e.red ? 'red' : 'green') : '', signals: N2.sigs.length, wait: N2.said.wait, ready: N2.said.ready }; };
if (N2) { const hold = new THREE.Group(), e0 = track.add('signal', T2.START[0], hold, { done: true }), e = addSig(e0, 0, T2.START[1], hold); e.redT = C.nofirst ? 0 : T2.START_RED;      // 처음 서 있는 곳 앞의 신호등(지나가면 길이 치운다)
  play.spots.signal = () => { const k = N2.sigs.find(onScreen) || N2.sigs[0]; return k ? sigPos(k, (T2.SIG.R + T2.SIG.G) / 2) : new V3(0, -60, 0); }; }      // 신호등이 없으면 화면 밖(누르면 아무 일도 없다)
stage.st.onResize = () => { R.viewKey = R.viewKey === '' ? '' : 'r'; };
C.start(play);
