/* 꼬마 탐정 마을 · D2 「누구 발자국일까?」(Look · Find) — 네 구역 설계 v1 부록 B-D2 · 자료 data/zones.js 의 acts.D2 (묶음 7-2). 주인공은 몬스터 고고.
 * 장소: 눈 쌓인 밤 마당 · 밤(손전등 빛만 환하다). 위에서 비스듬히 — 넓은 눈밭 한가운데 고고가 손전등을 들고 서 있고, 둘레에 덤불 둘 · 얼음 연못 · 개집 · 눈더미 · 눈사람 · 부엉이 나무.
 * 놀이(찾기): 눈밭 아무 데나 누르면 손전등의 둥근 빛이 그리로 간다(끌면 따라온다). 오리 · 고양이 · 강아지가 발자국을 남기고 숨는다 — 숨은 것은 보이지 않고 눈 두 개만 반짝인다.
 *   빛이 발자국 · 반짝이는 눈에 처음 닿으면 "Look!" · 빛이 숨은 동물에 닿으면 튀어나온다 "Find!" + 그 이름("Duck" · "Cat" · "Dog"). 발자국은 세 가지(물갈퀴 · 작고 둥근 발 · 큰 발톱 발).
 *   찾은 동물은 저마다 논다(오리는 고고에게 와서 쓰다듬긴다 / 연못에서는 얼음 구멍에서 퐁 · 고양이는 빛 동그라미를 덮친다 · 강아지는 눈을 파 뼈다귀를 꺼내고 눈을 고고에게 끼얹는다).
 *   한참 놀면 어둠 속으로 쏙 사라지고, 새 발자국이 톡톡 찍히며 다른 데로 숨는다(어둠 속을 걷는 동안은 보이지 않는다 — 그때 빛에 걸려도 "Find!").
 * 첫 손길(engine/first.js): 빛 속에 물갈퀴 발자국 한 줄 · 덤불에서 눈 두 개 → 고고가 빛으로 발자국을 따라간다 "Look!" → 덤불 → 오리가 꽥 "Find!" "Duck" →
 *   새 발자국이 톡톡 찍히고 고고가 손전등을 내민다 → 빛 고리는 새 발자국의 첫 자국.
 * 고고: 빛이 가는 쪽으로 몸을 돌리고 손전등 든 팔이 따라간다 · 덤불이 바스락거리면 움찔 · 찾으면 깜짝 놀랐다 웃는다 · 동물마다 다른 반응 · 가만두면 제 그림자를 보고 놀란다.
 * 낱말 · 부탁 · 수치(LIGHT_R · FOLLOW · PRINT_GAP · FOUND_PAD · ANIMALS)는 자료에서만 읽는다. 자료에 없는 수치는 아래 T. 소리는 전부 합성(임시).
 * 부탁: "Look!"(세상의 일 — 새 발자국이 찍혔다)은 cue 로 낸다. "Find the cat!" …(thing 이 있는 부탁)은 조르지 않고, 다음 묶음이 쓰게 play.askSt 만 내놓는다(found · light 는 아이가 방금 한 일 — 2초 뒤 비운다).
 * 자동 확인 명령: light:곳(cat · dog · duck · tree · snowman · empty · bushL · bushR · pond · doghouse · drift) · sweep(빛을 빙 돌린다) · follow:동물(발자국을 처음부터 끝까지 따라간다)
 *   · drag:x0:y0:x1:y1(화면에서 끈다) · press:이름(print · bushL · bushR · pond · doghouse · drift · tree · snowman · empty · duck · cat · dog · gogo) */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createAct } from '../../engine/act.js?v=81';
import { clamp } from '../../engine/stage.js';
import { sfx, tone, hiss } from '../../engine/sound.js';
import { createCritter } from '../../engine/critter.js?v=81';

// ───────────────────────── 수치(자료에 없어 여기 둔 것 — 준호가 만져 보고 바꾼다) ─────────────────────────
const T = {
  CAM: { AIM: [0, 0.2, -1.35], TILT: 46, FOV: 30, HALF_W: 5.2, MIN_DIST: 9 }, CAM_TALL: { AIM: [0, 2.5, -1.35], TILT: 62, HALF_W: 4.6 },   // 구도(가로 · 세로) — 위에서 비스듬히
  SKY: ['#0e1430', '#2c3a66', '#1a2550'], HEMI: ['#7f97e6', '#2c3a66', 0.25], MOON: { color: '#93a8f0', power: 0.22, pos: [-5, 9, 3] }, ENV: 0.04, EXPOSURE: 1.05,   // 공기 색은 자료 look(#2c3a66)
  LAMP: { color: '#ffe2a6', power: 3.3, up: 6.2, back: 0.3, soft: 0.3 },   // 손전등의 빛(위에서 내리꽂는 둥근 빛 하나 — 그림자도 이것만): 색 · 세기 · 빛이 나오는 높이 · 고고 쪽으로 당긴 몫 · 가장자리 번짐
  SPILL: ['#ffd9a0', 2.6, 3.2, 1.3],               // 고고 둘레로 새는 빛: 색 · 세기 · 닿는 거리 · 줄어드는 꼴
  HOME: [-0.1, -1.3, 0], BOUNDS: { X: 5, Z0: -4.6, Z1: 2.4 }, YARD: { X: 5.3, Z0: -5.0, Z1: 2.6 },   // 고고가 서는 곳 · 빛이 갈 수 있는 범위
  LIGHT0: [-1.2, 0.3], EMPTY: [1.3, -0.3], OWL: [3.35, 1.85, -3.1], TREE: [4.2, -3.3], SNOWMAN: [-0.9, -3.9],      // 처음 빛이 놓인 곳 · 빈 눈밭 · 부엉이 가지 · 나무 · 눈사람(tools/make_tracks.py 와 같다)
  TURN_MAX: 1.5, TURN: 7, ARM: 0.85,                   // 고고가 빛 쪽으로 도는 끝(등을 다 보이지 않게) · 도는 빠르기 · 손전등 든 팔을 뻗는 세기
  TRACE: 3.0, BEAT: 0.2, HAND_AFTER: 0.5, HAND: 2.6,   // 해 보이기: 빛이 발자국을 따라가는 빠르기 · 뜸 · 찾은 뒤 내밀기까지 · 내밀고 있는 초
  NEXT_AFTER: 0.5, SNEAK_GAP: 5, SNEAK: 1.7, OUT_SEC: 10, LEAVE: 0.45,   // 찾은 뒤 새 발자국이 찍히기 시작할 때까지 · 숨으러 가는 일 사이 · 어둠 속을 걷는 빠르기 · 나와서 노는 초 · 쏙 사라지는 초
  POP: 0.45, POND_POP: 0.85, POND_H: 1.7, NAME_AFTER: 0.85, WANT_KEEP: 2,   // 튀어나오는 초 · 얼음 구멍에서 솟는 초와 높이 · "Find!" 뒤 이름까지 · 부탁이 읽는 「방금 한 일」이 남아 있는 초
  RUSTLE: 3.4, EYE_GAP: 0.11, EYE_R: 0.065,            // 숨은 곳이 바스락거리는 사이 · 반짝이는 두 눈의 사이 · 크기
  PRINT_S: { duck: 1.25, cat: 1.3, dog: 1.2 }, PRINT_MAX: 40,
  CAT: { NEAR: 0.45, CROUCH: 0.22, LEAP: 0.4, RUN: 3.6, FAR: 2.2, SWEEP_MIN: 1.0 }, DUCK: { WALK: 1.1 },
  DIG: 1.5, FLING_AT: 0.95, FLING: 0.6, CAP_KEEP: 1.3,  // 강아지: 눈 파는 초 · 눈덩이를 차 올리는 때 · 날아가는 초 · 고고가 눈을 쓰고 있는 초
  FIREFLY_AFTER: 4.5, FIREFLIES: 14, FIRE_GROW: 0.4, FIRE_SEC: 9, FIRE_JUMPS: 4,   // 빛을 이만큼 한곳에 두면 반딧불이 모인다 · 마리 수 · 빛이 커지는 몫 · 머물다 흩어지는 초 · 고고가 잡으려 뛰는 횟수
  OWL_OPEN: 0.35, OWL_SPIN: 0.9, OWL_SLEEP: 3.5,       // 부엉이: 눈을 뜨는 초 · 고개 한 바퀴 · 빛이 떠난 뒤 다시 조는 때
  HAT_HOLD: 0.25, HAT_KEEP: 9, IDLE: 10, SWEEP: { R: 1.2, W: 2.2, SEC: 3.2 },   // 눈사람을 이만큼 비추면 모자 소동 · 고고가 모자를 쓰고 있는 초 · 가만두면 혼자 노는 때 · 확인용 sweep(반지름 · 도는 빠르기 · 초)
  PEEK_U: 0.9,                                          // 다시 해 보이기(두 번째부터): 빛이 발자국을 이만큼만 따라가다 멈추고 고고가 아이 쪽을 돌아본다(찾기까지 가지 않는다 — 묶음 8-1)
};
// 2판(학습설계 v1 · 자료 data/learn.js 의 acts.D2.r2 — 판이 2 일 때만 쓴다): 속이 빈 통나무가 와 있다 — 큰 토끼 · 작은 토끼가 크고 작은 발자국을 섞어 찍으며 통나무로 숨고, 아기 부엉이는 통나무 등의 옹이 구멍에 숨는다
const T2 = {
  LOG: [-0.15, 0.8, 0.52], LOG_L: 1.5, LOG_R: 0.44, KNOT_X: 0.38,      // 통나무: 바닥 가운데 x · z · 돈 각(입구가 왼쪽 앞을 본다) · 길이 · 반지름 · 옹이 구멍(tools/make_tracks_r2.py 와 같다)
  STARTS: [[-2.35, 0.3], [-2.0, -1.0], [-2.3, 1.75]], LIGHT0: [-1.6, 0.85],   // 토끼 발자국이 시작되는 곳(돌아가며) · 2판에서 처음 빛이 놓인 곳(발자국과 통나무 입구가 함께 빛 속에)
  SIZE: { big: 1.4, small: 0.85 }, PRINT: { big: 1.3, small: 0.72 }, SIDE: 0.17, LAG: 0.14,   // 토끼 몸 크기 · 발자국 크기 · 큰 발자국과 작은 발자국이 벌어진 폭 · 작은 발자국이 뒤처진 몫
  FOL_PAD: 0.42, FOL_N: 3, FOL_AHEAD: 0.6,              // 빛 가운데가 이만큼 안을 지나면(가려는 곳도 이만큼 + AHEAD 안일 때) 그 자국을 「따라갔다」 · 이보다 많은 자국을 따라가면 "Follow!"(자료: 세 자국 넘게)
  POP: 0.5, HERE_AT: 0.9, HERE_GAP: 0.35, HERE_HOLD: 1.1,   // 통나무에서 튀어나오는 초 · 내려앉고 손을 들기까지("Here!") · 작은 토끼 · 부엉이가 따라 드는 사이 · 손을 들고 있는 초
  OUT_SEC: 9, LEAVE: 0.45, SNEAK: 1.6, R1_AFTER: 5,     // 나와서 노는 초 · 쏙 사라지는 초 · 어둠 속을 걷는 빠르기 · 토끼를 찾은 뒤 1판 동물들이 나오기 시작할 때까지
  OWL_SIZE: 0.75, RUSTLE: 3.1, GLINT: 1.7, DID_SEC: 2, // 아기 부엉이 크기 · 통나무가 들썩이는 사이 · 눈 얹은 통나무가 반짝이는 사이 · 부탁이 읽는 「방금 한 일」이 남아 있는 초
};

const C = await createAct('D2', { cam: T.CAM, sky: T.SKY, hemi: T.HEMI, sun: { color: T.MOON.color, power: T.MOON.power, pos: T.MOON.pos }, exposure: T.EXPOSURE, home: T.HOME, bounds: T.BOUNDS, game: 'detective-tracks', sparks: 260,
  onEnd: () => { G.hold = true; },
  bed: { bell: false, now: 'wind', layers: { wind: (dt, w, mem) => { if ((mem.t -= dt) <= 0) { hiss(1.6, { g: 0.012 * w, f: 420 + 160 * Math.sin(mem.n = (mem.n || 0) + 1), q: 0.7, bus: true }); mem.t = 1.2; } } } } });
const { scene, stage, camera, gogo, s, brain, seen, fx, first } = C, A = C.A, D = C.T, V = (x, y, z) => new THREE.Vector3(x, y, z);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), ease = k => k * k * (3 - 2 * k), v1 = V(0, 0, 0), v2 = V(0, 0, 0), v3 = V(0, 0, 0), v4 = V(0, 0, 0);
if (A.asks.filter(a => a.thing).length !== D.ANIMALS) C.errors.push('동물의 수가 자료와 다르다');

// ───────────────────────── 빛(밤 — 손전등의 둥근 빛만 환하다) ─────────────────────────
scene.environmentIntensity = T.ENV; stage.sun.castShadow = false;
const lamp = new THREE.SpotLight(T.LAMP.color, T.LAMP.power, 0, 0.25, T.LAMP.soft, 0); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.camera.near = 1.5; lamp.shadow.camera.far = 16; lamp.shadow.bias = -0.0015; lamp.shadow.normalBias = 0.03; lamp.shadow.radius = 5;
scene.add(lamp, lamp.target);
const spill = new THREE.PointLight(T.SPILL[0], T.SPILL[1], T.SPILL[2], T.SPILL[3]); scene.add(spill);      // 손전등에서 새는 빛(고고 둘레만 어슴푸레 — 점 빛은 이것 하나)
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, ...o });

// ───────────────────────── 모형 ─────────────────────────
const glb = await new GLTFLoader().loadAsync(new URL('../../assets/tracks.glb?v=1', import.meta.url).href), ob = {};
scene.add(glb.scene); glb.scene.traverse(o => { ob[o.name] = o; if (o.isMesh) { o.receiveShadow = true; o.castShadow = /^(bush|tree|doghouse|drift|snowman|hat|bone|snowcap|snowball)/.test(o.name); } });
ob.window.material = basic('#ffcf7a'); ob.torchLens.material = basic('#fff6cf'); ob.torch.traverse(o => { o.castShadow = false; o.receiveShadow = false; });
for (const n of ['hat', 'bone', 'snowcap', 'snowball', 'torch']) scene.attach(ob[n]);
for (const n of ['bone', 'snowcap', 'snowball']) ob[n].scale.setScalar(0.001); for (const n of ['printDuck', 'printCat', 'printDog']) ob[n].visible = false;
const hatHome = { p: ob.hat.position.clone(), q: ob.hat.quaternion.clone() };
// 손전등 렌즈의 빛 번짐(그림 한 장) · 반짝이는 눈 · 반딧불 — 어둠 속에서도 제 빛으로 보이는 것들
const glowC = document.createElement('canvas'); glowC.width = glowC.height = 64; { const x = glowC.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,244,200,.95)'); g.addColorStop(0.35, 'rgba(255,226,150,.4)'); g.addColorStop(1, 'rgba(255,210,110,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
const glowT = new THREE.CanvasTexture(glowC), glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); glow.scale.setScalar(0.55); scene.add(glow);
// 고고의 그림자(가만둘 때의 장난 — 눈 위에 눕는 그림 한 장)
const shC = document.createElement('canvas'); shC.width = 128; shC.height = 256; { const x = shC.getContext('2d'); x.fillStyle = '#16204a'; x.beginPath(); x.ellipse(64, 176, 46, 66, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(64, 96, 34, 34, 0, 0, 7); x.fill();
  x.lineWidth = 9; x.strokeStyle = '#16204a'; x.lineCap = 'round'; for (const [a, b, c, d] of [[50, 70, 34, 22], [64, 64, 64, 14], [78, 70, 94, 22]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); x.beginPath(); x.arc(c, d, 8, 0, 7); x.fill(); }
  for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(64 + sx * 38, 150); x.lineTo(64 + sx * 62, 108); x.stroke(); } }
const shade = new THREE.Mesh(new THREE.PlaneGeometry(1, 2).translate(0, 1, 0).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shC), transparent: true, opacity: 0, depthWrite: false })); shade.position.y = 0.02; shade.visible = false; scene.add(shade);

// ───────────────────────── 숨는 곳 · 동물 ─────────────────────────
// at = 빛이 닿으면 찾는 자리 · door = 발자국이 끝나는 곳 · eye = 눈이 반짝이는 자리(side = 두 눈이 벌어지는 쪽) · front = 튀어나와 내려앉는 곳 · h = 누를 때의 높이
const SP = {
  bushL:    { at: [-3.5, -0.7],  door: [-3.45, -0.1],  eye: [-3.5, 0.47, -0.05],  front: [-2.85, 0.5],  h: 0.5 },
  bushR:    { at: [3.6, -1.7],   door: [3.5, -1.1],    eye: [3.6, 0.47, -1.05],   front: [2.95, -0.55], h: 0.5 },
  pond:     { at: [2.6, 0.5],    door: [2.18, 0.3],    eye: [2.6, 0.1, 0.55],     front: [2.0, 0.85],   h: 0.05 },
  doghouse: { at: [-2.69, -3.3], door: [-2.6, -3.05],  eye: [-2.67, 0.3, -3.27],  front: [-2.25, -2.45], h: 0.5, side: [0.94, -0.342] },
  drift:    { at: [0.9, -3.6],   door: [0.9, -3.15],   eye: [0.9, 0.66, -3.5],    front: [0.8, -2.7],   h: 0.4 },
};
const SH = {}; for (const k in SP) SH[k] = { x: 0, v: 0 };                                                    // 숨은 곳의 흔들림(용수철)
// 동물마다: 몸 크기 · 숨는 곳의 차례 · 처음 발자국이 시작되는 곳 · 발자국의 좌우 벌어짐
const DEF = {
  duck: { size: 1.35, prefs: ['pond', 'bushL', 'bushR'],     start: [-0.7, 0.55], foot: 0.085, toe: 0.22, canon: ['pond', [0.4, -0.5]] },
  cat:  { size: 1.4,  prefs: ['bushR', 'drift', 'bushL'],    start: [1.3, -0.9],  foot: 0.035, toe: 0,    canon: ['bushR', [1.3, -0.9]] },
  dog:  { size: 1.45, prefs: ['doghouse', 'drift', 'bushR'], start: [-1.0, -2.3], foot: 0.08,  toe: 0.05, canon: ['doghouse', [-0.9, -1.75]] },
};
const KIND = A.asks.filter(a => a.thing).map(a => a.thing).sort((a, b) => ['duck', 'cat', 'dog'].indexOf(a) - ['duck', 'cat', 'dog'].indexOf(b));      // 자료의 동물 셋(오리 → 고양이 → 강아지 차례로 나온다)
const ASK_LOOK = A.asks.find(a => a.cue), printMat = new THREE.MeshStandardMaterial({ color: '#7a7f9c', roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), eyeGeo = new THREE.SphereGeometry(T.EYE_R, 10, 8);
const AN = {}, AL = [];
for (const k of KIND) {
  const def = DEF[k]; if (!def) { C.errors.push('모르는 동물: ' + k); continue; }
  const c = await createCritter(scene, k, { size: def.size }), mesh = new THREE.InstancedMesh(ob['print' + k[0].toUpperCase() + k.slice(1)].geometry, printMat, T.PRINT_MAX); mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.count = 0; scene.add(mesh);
  const eyes = [0, 1].map(() => { const m = new THREE.Mesh(eyeGeo, basic(k === 'cat' ? '#d9ff8a' : '#fff0a0')); m.visible = false; scene.add(m); return m; });
  const a = { k, c, def, state: 'away', spot: null, t: 0, mode: '', mt: 0, variant: k, pos: V(0, 0, 0), y: 0, vis: 0, visV: 0, show: 0, outT: 0, moved: 0, u: 0, next: null, rIn: T.RUSTLE * (0.5 + 0.3 * AL.length), rN: 0, blink: 0, wide: 0,
    from: V(0, 0, 0), to: V(0, 0, 0), popD: T.POP, popH: 0.5, trail: { pts: [], n: 0, looked: false, fading: false, fade: 1, len: 0 }, mesh, eyes };
  c.root.visible = false; AN[k] = a; AL.push(a);
}
const owl = await createCritter(scene, 'owl', { size: 1.25 }); owl.place(T.OWL[0], T.OWL[2], -0.5); owl.state.y = T.OWL[1]; owl.mood('sleep');
const O = { st: 'sleep', t: 0, spin: 0, away: 0 };
// 반딧불(작은 빛 알갱이 한 무리)
const flies = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 6, 5), basic('#f2ff9a'), T.FIREFLIES); flies.frustumCulled = false; scene.add(flies);
const FF = { on: false, k: 0, t: 0, jumpIn: 0, age: 0, jumps: 0, spent: false }, mat4 = new THREE.Matrix4(), quat = new THREE.Quaternion(), eul = new THREE.Euler(), scl = V(1, 1, 1);

// ───────────────────────── 2판: 통나무 · 토끼 둘 · 아기 부엉이(판이 2 일 때만 만들고 받는다) ─────────────────────────
/** 통나무 자리(입구 쪽이 -x)를 마당 좌표로. */
const lw = (lx, lz, y, out) => { const c = Math.cos(T2.LOG[2]), sn = Math.sin(T2.LOG[2]); return out.set(T2.LOG[0] + lx * c + lz * sn, y, T2.LOG[1] - lx * sn + lz * c); };
let N = null, asks2 = null; const W2 = new Set(), FOL = new WeakMap();
const OPEN = lw(-T2.LOG_L / 2, 0, 0, V(0, 0, 0)), DOOR = lw(-T2.LOG_L / 2 - 0.32, 0, 0, V(0, 0, 0)), KNOT = lw(T2.KNOT_X, 0, 2 * T2.LOG_R, V(0, 0, 0));
if (C.round >= 2 && C.R2) {
  for (const w of ['follow', 'here']) { if (C.R2.words.some(x => x.w === w)) W2.add(w); else C.errors.push('2판 낱말이 자료에 없다: ' + w); }
  const g2 = await new GLTFLoader().loadAsync(new URL('../../assets/tracks_r2.glb?v=1', import.meta.url).href), q = {};
  g2.scene.traverse(o => { q[o.name] = o; });
  const log = q.log; log.position.set(T2.LOG[0], 0, T2.LOG[1]); log.rotation.y = T2.LOG[2]; log.castShadow = true; log.receiveShadow = true; log.material.side = THREE.DoubleSide; scene.add(log);
  const mk = () => { const m = new THREE.InstancedMesh(q.printRabbit.geometry, printMat, T.PRINT_MAX); m.receiveShadow = true; m.frustumCulled = false; m.count = 0; scene.add(m); return m; };
  const rb = []; for (const kind of ['big', 'small']) { const c = await createCritter(scene, 'rabbit', { size: T2.SIZE[kind] }); c.root.visible = false; rb.push({ c, kind, pos: V(DOOR.x, 0, DOOR.z), vis: 0, visV: 0, show: 0, raise: 0, raiseT: 0, from: V(0, 0, 0), to: V(0, 0, 0), hopIn: 1 + rb.length }); }
  const ow = await createCritter(scene, 'owl', { size: T2.OWL_SIZE }); ow.root.visible = false;
  DEF.duck.start = [1.0, -1.2];                                                                 // 2판: 오리가 처음 숨으러 가는 길이 통나무를 지나지 않게(연못 옆에서 시작)
  // 숨은 것의 반짝이는 눈: 큰 토끼 · 작은 토끼(통나무 입구 속) · 아기 부엉이(옹이 구멍 속)
  const eye = (lx, lz, y, k, col) => { const m = new THREE.Mesh(eyeGeo, basic(col)); m.visible = false; scene.add(m); return { m, p: lw(lx, lz, y, V(0, 0, 0)), k }; };
  const ex = -T2.LOG_L / 2 + 0.03, eyes = [eye(ex, -0.16, 0.5, 1, '#fff0a0'), eye(ex, -0.02, 0.5, 1, '#fff0a0'), eye(ex, 0.12, 0.3, 0.7, '#fff0a0'), eye(ex, 0.21, 0.3, 0.7, '#fff0a0'),
    eye(T2.KNOT_X - 0.035, 0.02, 2 * T2.LOG_R + 0.05, 0.6, '#ffd84a'), eye(T2.KNOT_X + 0.035, 0.02, 2 * T2.LOG_R + 0.05, 0.6, '#ffd84a')];
  N = { log, rb, ow, eyes, mb: mk(), ms: mk(), st: 'hid', t: 0, by: '', here: 0, si: 0, plans: 0, wu: 0, wpos: V(0, 0, 0), trace: null, nameT: -1, did: '', didT: 0, sh: { x: 0, v: 0 }, rIn: 1.2, gIn: 0.6, blink: 0,
    owl: { vis: 0, visV: 0, show: 0, rise: 0, raise: 0, raiseT: 0 }, tr: { pts: [], path: [], n: 0, len: 0, fading: false, fade: 1 }, finds: 0, follows: 0, heres: 0 };
  // 2판의 새 부탁(자료 r2.asks 의 문장) — 들어준 것으로 보는 것은 「아이가 방금 한 일」(did — T2.DID_SEC 뒤 비운다). 낱말을 그 때(자료)에 아직 두 번 못 들었으면 조르지 않는다(can.낱말)
  asks2 = [...W2].map(w => ({ say: C.R2.asks.find(x => x.toLowerCase().replace(/[^a-z ]/g, '').trim() === w), thing: 'rabbit', want: 'did=' + w, words: [w], need: 'can.' + w, k: w })).filter(a => a.say);
}

// ───────────────────────── 상태 ─────────────────────────
const L = { x: T.LIGHT0[0], y: 0, z: T.LIGHT0[1], tx: T.LIGHT0[0], ty: 0, tz: T.LIGHT0[1], by: null, still: 0, k: 1 };      // 빛이 닿은 곳 · 가려는 곳 · 누가 비추나('kid' · 'gogo') · 가만히 있은 초 · 커진 몫
const G = { hold: true, hand: 0, handIn: -1, mime: null, grope: 0, flinch: 0, cap: 0, capV: 0, capT: 0, fell: 0 };           // 고고: 손전등을 겨누는 중인가 · 내밀기 · 흉내 · 머리 더듬기 · 움찔 · 눈 뭉치
const H = { mode: 'snowman', t: 0, hold: 0, keep: 0, flyIn: -1, wig: 0, wigV: 0, p0: V(0, 0, 0), q0: new THREE.Quaternion() };   // 탐정 모자: 눈사람 → 날아감 → 고고 → 돌아감
const R = { clock: 0, idle: 0, idleN: 0, finds: 0, started: false, sneakIn: 0, demo: false, shown: false, trace: null, sweep: null, drag: false, lastBy: {}, nameQ: null, found: '', foundT: 0, lightT: 0, cueA: null,
  ball: { t: -1, a: V(0, 0, 0) }, bone: { a: null, k: 0, kv: 0 }, shadow: { k: 0, to: 0 }, seed: 11 };
const rnd = () => (R.seed = (R.seed * 1664525 + 1013904223) >>> 0) / 4294967296;
const headBone = gogo.bones.head, handBone = gogo.bones.hand_R || gogo.bones.fore_R, headQ0 = new THREE.Quaternion(), headUp = V(0, 0.3, 0);
gogo.update(1 / 60); gogo.root.updateMatrixWorld(true); headBone.getWorldQuaternion(headQ0).invert(); headBone.getWorldPosition(v1); headUp.set(0, Math.max(0.12, s.y + 0.98 * s.size - v1.y), 0);      // 머리 뼈에서 정수리까지(모자 · 눈 뭉치가 얹히는 곳)
/** 고고의 정수리(뼈를 따라간다 — 넘어져도 붙어 있다). out = 자리, q = 기울기 */
function crown(out, q) { headBone.getWorldQuaternion(quat).multiply(headQ0); if (q) q.copy(quat); return headBone.getWorldPosition(out).add(v4.copy(headUp).applyQuaternion(quat)); }

// ── 소리(전부 합성 · 임시)
const snd = {
  crunch: () => { hiss(0.07, { g: 0.1, f: 1500, q: 1.3 }); tone(170, 110, 0.05, { g: 0.05 }); }, rustle: () => { hiss(0.28, { g: 0.07, f: 4200, q: 0.8 }); hiss(0.2, { g: 0.05, f: 3100, q: 0.9, at: 0.13 }); },
  duck: () => { for (const at of [0, 0.17]) tone(540, 370, 0.13, { type: 'sawtooth', g: 0.085, at }); }, cat: () => { tone(640, 960, 0.17, { type: 'triangle', g: 0.12 }); tone(960, 540, 0.32, { type: 'triangle', g: 0.12, at: 0.17 }); },
  dog: () => { for (const at of [0, 0.2]) tone(270, 150, 0.11, { type: 'square', g: 0.075, at }); }, owl: () => { tone(345, 305, 0.26, { g: 0.13 }); tone(305, 285, 0.42, { g: 0.13, at: 0.36 }); },
  plop: () => { tone(260, 720, 0.16, { g: 0.2 }); hiss(0.3, { g: 0.1, f: 1800, q: 0.7, at: 0.05 }); }, dig: () => hiss(0.1, { g: 0.11, f: 900 + 500 * rnd(), q: 0.9 }), click: () => tone(1200, 900, 0.035, { g: 0.05 }),
};

// ───────────────────────── 발자국 ─────────────────────────
/** from 에서 그 숨는 곳 앞까지의 발자국 길(자료 PRINT_GAP 마다 한 자국 · 왼발 오른발이 번갈아 · 살짝 휜다). */
function planTrail(a, from, spot) {
  const tr = a.trail, to = SP[spot].door, dx = to[0] - from[0], dz = to[1] - from[1], len = Math.hypot(dx, dz) || 1, n = Math.min(T.PRINT_MAX - 1, Math.max(3, Math.round(len / D.PRINT_GAP))), px = -dz / len, pz = dx / len, bend = (AL.indexOf(a) % 2 ? -1 : 1) * Math.min(0.45, len * 0.12);
  tr.pts = []; tr.n = 0; tr.looked = false; tr.fading = false; tr.fade = 1; tr.len = 0;
  for (let i = 0; i <= n; i++) { const t = i / n, side = i % 2 ? 1 : -1, w = Math.sin(Math.PI * t) * bend + side * a.def.foot, c = Math.cos(Math.PI * t) * bend * Math.PI / len;
    tr.pts.push({ x: from[0] + dx * t + px * w, z: from[1] + dz * t + pz * w, yaw: Math.atan2(dx + px * c * len, dz + pz * c * len) + side * a.def.toe, age: 9 }); }
  for (let i = 1; i <= n; i++) tr.len += Math.hypot(tr.pts[i].x - tr.pts[i - 1].x, tr.pts[i].z - tr.pts[i - 1].z);
}
/** 발자국 하나가 찍힌다(톡 — 눈 부스러기 · 뽀드득). */
function stamp(a, quiet) { const tr = a.trail, p = tr.pts[tr.n]; if (!p) return; p.age = quiet ? 9 : 0; tr.n++; if (!quiet) { snd.crunch(); fx.spark(v1.set(p.x, 0.05, p.z), '#dfe8ff', 3, 0.06, 0.7, { life: [0.25, 0.45] }); } }
function stepPrints(dt) {
  for (const a of AL) { const tr = a.trail, m = a.mesh, sz = T.PRINT_S[a.k] || 1;
    if (tr.fading) { tr.fade -= dt / 1.4; if (tr.fade <= 0) { tr.fade = 0; tr.n = 0; tr.fading = false; tr.pts = []; } }
    for (let i = 0; i < tr.n; i++) { const p = tr.pts[i]; p.age += dt; const k = sz * tr.fade * (1 + 0.7 * Math.exp(-11 * p.age)); mat4.compose(v1.set(p.x, 0.012, p.z), quat.setFromEuler(eul.set(0, p.yaw, 0)), scl.set(k, 1, k)); m.setMatrixAt(i, mat4); }
    m.count = tr.n; m.instanceMatrix.needsUpdate = true; }
}
/** 길 위의 거리 u 인 곳(out) — 어둠 속을 걷는 동물 · 발자국을 따라가는 빛. */
function alongTrail(tr, u, out) {
  const P = tr.pts; if (!P.length) return out.set(0, 0, 0); let i = 1; for (; i < P.length; i++) { const d = Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z); if (u <= d || i === P.length - 1) { const k = clamp(u / (d || 1), 0, 1); return out.set(P[i - 1].x + (P[i].x - P[i - 1].x) * k, 0, P[i - 1].z + (P[i].z - P[i - 1].z) * k); } u -= d; }
  return out.set(P[0].x, 0, P[0].z);
}

// ───────────────────────── 낱말(자료의 이름으로만) ─────────────────────────
/** 핵심 낱말. 방금 같은 낱말을 다른 것이 냈으면 0.6초만 지나도 말한다(규칙 4). */
function core(w, by, where) { const gap = R.lastBy[w] && R.lastBy[w] !== by ? 0.6 : undefined; R.lastBy[w] = by; return C.shout(w, where, { by, gap }); }
const placeOf = (a, out) => a.state === 'hid' ? out.set(SP[a.spot].eye[0], SP[a.spot].eye[1] + 0.25, SP[a.spot].eye[2]) : out.set(a.pos.x, a.y + 0.3, a.pos.z);

// ───────────────────────── 빛이 닿은 것 ─────────────────────────
const near = (x, z, p, r) => Math.hypot(x - p[0], z - p[1]) <= r;
function sense() {
  if (!L.by || L.y > 0.8) return; const who = L.by, r = D.LIGHT_R * L.k;
  for (const a of AL) {
    if (a.state !== 'hid' && a.state !== 'sneak') continue;
    const p = a.state === 'hid' ? SP[a.spot].at : [a.pos.x, a.pos.z];
    if (near(L.x, L.z, p, D.FOUND_PAD)) { found(a, who); continue; }
    const tr = a.trail, will = near(L.tx, L.tz, p, D.FOUND_PAD); let hit = null;
    if (a.state === 'hid' && near(L.x, L.z, p, r) && near(L.tx, L.tz, p, r)) hit = SP[a.spot].eye;                               // 반짝이는 눈 · 흔들리는 덤불
    for (let i = 0; i < tr.n && !hit; i++) { const q = tr.pts[i]; if (Math.hypot(L.x - q.x, L.z - q.z) <= r && Math.hypot(L.tx - q.x, L.tz - q.z) <= r) hit = [q.x, 0.1, q.z]; }
    if (!hit) continue; if (who === 'kid') R.lightT = T.WANT_KEEP;
    if (!tr.looked && !will) { tr.looked = true; const h = V(hit[0], hit[1] + 0.2, hit[2]); core('look', who === 'gogo' ? 'gogo' : 'light', h); fx.spark(h, '#fff3c4', 8, 0.18, 1.1); sfx.ping(1.2); a.wide = 0.6; if (!brain.busy) gogo.setMood('wow', 0.7); }
  }
}
/** 찾았다: 낱말(자료 says 의 그 때) → 동물이 튀어나와 저마다 논다. who = 'kid' · 'gogo'. */
function found(a, who) {
  const was = a.state, sp = SP[a.spot], tr = a.trail, c = a.c; tr.fading = true; a.state = 'pop'; a.t = 0; a.outT = 0; a.mode = ''; a.mt = 0; a.moved = 0; a.show = 1; a.vis = Math.max(a.vis, 0.35); R.finds++; R.sneakIn = R.started ? Math.max(R.sneakIn, T.NEXT_AFTER) : T.NEXT_AFTER; R.started = true; R.idle = 0;
  a.variant = a.k === 'duck' && a.spot === 'pond' && was === 'hid' ? 'pond' : a.k; a.popD = a.variant === 'pond' ? T.POND_POP : T.POP; a.popH = a.variant === 'pond' ? T.POND_H : 0.55;
  if (was === 'hid') { a.pos.set(sp.eye[0], 0, sp.eye[2]); a.to.set(sp.front[0], 0, sp.front[1]); SH[a.spot].v += 9; } else a.to.copy(a.pos);
  a.from.copy(a.pos); c.state.heading = Math.atan2(s.pos.x - a.to.x, s.pos.z - a.to.z) * 0.6; c.mood('wow'); c.flap(0.7); c.peep(0.4); c.hop(a.popH, a.popD); snd[a.k](); if (a.variant === 'pond') snd.plop(); else sfx.pop();
  core('find', who === 'gogo' ? 'gogo' : a.k, () => placeOf(a, v3).setY(a.y + a.c.state.lift + 0.75)); R.nameQ = { a, t: T.NAME_AFTER };
  fx.spark(v1.set(a.pos.x, 0.4, a.pos.z), a.variant === 'pond' ? '#bfe3f2' : '#ffffff', 18, 0.25, 2.0); fx.spark(v1, '#ffe9a8', 10, 0.2, 1.6);
  if (who === 'kid') { R.found = a.k; R.foundT = T.WANT_KEEP; } else { R.shown = true; G.handIn = T.HAND_AFTER; }
  if (R.cueA === a) { R.cueA = null; if (C.cue.now === ASK_LOOK) C.cue.end('late'); }
  if (R.trace && R.trace.a === a && was === 'hid') { L.tx = (sp.at[0] + a.to.x) / 2; L.tz = (sp.at[1] + a.to.z) / 2; }      /* 발자국을 따라온 빛은 튀어나온 동물까지 마저 간다 */
  R.demo = false; R.trace = null;
  if (a.variant === 'pond') run(async tok => {                                                  // 얼음 구멍에서 퐁 — 고고가 뒤로 벌렁
    const fall = gogo.acts.fallBack ? 'fallBack' : 'fall'; gogo.lookAt(a.pos); gogo.act(fall, { lock: true, mood: 'wow' }); C.say('wow'); await brain.wait(tok, 0.45); seen.add('pondDuck'); sfx.thud(1.2); stage.shake(0.03); fx.spark(v1.set(s.pos.x, 0.1, s.pos.z), '#ffffff', 14, 0.35, 1.6);
    await brain.wait(tok, gogo.info[fall].dur - 0.45); gogo.setMood('joy', 1.2); C.say('giggle'); await brain.wait(tok, 0.6);
  }, false);
  else run(async tok => {                                                                       // 깜짝 놀랐다 웃는다
    gogo.lookAt(a.pos); if (gogo.acts.flinch) gogo.act('flinch', { mood: 'wow' }); else gogo.setMood('wow', 0.6); C.say('wow'); G.flinch = 0.35; await brain.wait(tok, 0.55); gogo.setMood('joy', 1.1); C.say('joy'); await brain.wait(tok, 0.7);
  });
}

// ───────────────────────── 동물 ─────────────────────────
/** 다음에 숨을 곳: 제 차례표에서 지금 곳 다음부터, 비어 있는 곳. */
function nextSpot(a) { const pf = a.def.prefs, i0 = pf.indexOf(a.spot); for (let i = 1; i <= pf.length; i++) { const k = pf[(i0 + i + pf.length) % pf.length]; if (k !== a.spot && !AL.some(b => b !== a && (b.spot === k || b.next === k) && b.state !== 'away')) return k; } return null; }
/** 어둠 속으로 숨으러 간다(보이지 않는다 — 발자국만 톡톡 찍힌다). */
function startSneak(a, from, spot) {
  planTrail(a, from, spot); a.state = 'sneak'; a.spot = spot; a.next = null; a.t = 0; a.u = 0; a.show = 0; a.pos.set(a.trail.pts[0].x, 0, a.trail.pts[0].z); stamp(a);
  R.cueA = a; if (ASK_LOOK) C.cue.fire(ASK_LOOK, cueSt(ASK_LOOK));                              // 세상의 일: 새 발자국이 찍혔다 → "Look!"(조를 수 있는 때만)
}
function hideAt(a, spot, from) { planTrail(a, from, spot); while (a.trail.n < a.trail.pts.length) stamp(a, true); a.state = 'hid'; a.spot = spot; a.next = null; a.t = 0; a.show = 0; a.vis = 0; a.rIn = T.RUSTLE * 0.6; a.pos.set(SP[spot].at[0], 0, SP[spot].at[1]); }
function rustle(a) {
  SH[a.spot].v += 5; snd.rustle(); a.blink = 0.3; a.wide = 0.5; a.rN++; fx.spark(v1.set(SP[a.spot].eye[0], SP[a.spot].eye[1] + 0.3, SP[a.spot].eye[2]), '#ffffff', 4, 0.3, 0.8, { life: [0.3, 0.6] });
  if (!brain.busy && G.hold && a.rN % 2 === 1) { G.flinch = 0.4; gogo.setMood('fluster', 0.7); if (gogo.acts.flinch && (!s.act || s.act.name === 'holdLight')) gogo.act('flinch'); C.say('hm'); }      // 고고가 움찔
}
/** 걸어서 옮긴다. 닿으면 true. */
function walkTo(a, x, z, sp, dt, gait = 'walk') {
  const dx = x - a.pos.x, dz = z - a.pos.z, d = Math.hypot(dx, dz), st = a.c.state; if (d < 0.06) { a.c.setGait('idle'); st.v = 0; return true; }
  const m = Math.min(d, sp * dt); a.pos.x += dx / d * m; a.pos.z += dz / d * m; st.heading += wrap(Math.atan2(dx, dz) - st.heading) * Math.min(1, 10 * dt); a.c.setGait(gait); st.v = sp; return false;
}
function stepAnimal(a, dt) {
  a.t += dt; a.mt += dt; const c = a.c, st = c.state, tr = a.trail; let dig = 0;
  if (a.state === 'hid') { if ((a.rIn -= dt) <= 0) { rustle(a); a.rIn = T.RUSTLE + 0.9 * AL.indexOf(a); } }
  else if (a.state === 'sneak') {                                                               // 길을 따라 걷는다 — 지나간 자리에 발자국
    a.u += T.SNEAK * dt; alongTrail(tr, a.u, a.pos); let acc = 0;
    for (let i = 1; i < tr.pts.length && tr.n < tr.pts.length; i++) { acc += Math.hypot(tr.pts[i].x - tr.pts[i - 1].x, tr.pts[i].z - tr.pts[i - 1].z); if (i >= tr.n && a.u >= acc) stamp(a); }
    if (a.u >= tr.len) { a.state = 'hid'; a.t = 0; a.rIn = 0.25; a.pos.set(SP[a.spot].at[0], 0, SP[a.spot].at[1]); }
  } else if (a.state === 'pop') {                                                               // 튀어나와 앞에 내려앉는다
    const k = clamp(a.t / a.popD, 0, 1); a.pos.lerpVectors(a.from, a.to, a.variant === 'pond' ? ease(clamp(k * 1.6 - 0.3, 0, 1)) : k);
    if (k >= 1) { a.state = 'out'; a.t = 0; a.mt = 0; a.mode = a.variant === 'duck' ? 'toGogo' : a.variant === 'dog' ? 'dig' : a.variant === 'cat' ? 'sit' : 'idle'; c.mood('joy'); c.squash(0.25); fx.spark(v1.set(a.pos.x, 0.08, a.pos.z), '#ffffff', 8, 0.2, 1.1);
      if (a.variant === 'dog') st.heading = Math.atan2(a.pos.x - s.pos.x, a.pos.z - s.pos.z); }                                                         // 강아지는 고고에게 엉덩이를 돌리고 판다
  } else if (a.state === 'out') {
    a.outT += dt;
    if (a.mode === 'toGogo') {                                                                  // 오리: 고고 곁으로 뒤뚱뒤뚱 → 쓰다듬긴다
      const side = a.pos.x < s.pos.x ? -1 : 1; if (walkTo(a, s.pos.x + side * 0.72, s.pos.z + 0.42, T.DUCK.WALK, dt)) { a.mode = 'pat'; a.mt = 0; }
    } else if (a.mode === 'pat') {
      c.lookAt(C.head(v1)); if (!brain.busy && G.hold) { a.mode = 'idle'; a.mt = 0; run(async tok => { await brain.face(tok, clamp(Math.atan2(a.pos.x - s.pos.x, a.pos.z - s.pos.z), -T.TURN_MAX, T.TURN_MAX)); gogo.lookAt(a.pos); gogo.act('pat', { mood: 'smile' }); await brain.wait(tok, 0.4); c.mood('joy'); c.hop(0.25, 0.3); c.flap(0.5); snd.duck(); await brain.wait(tok, 0.7); }, false); }
      else if (a.mt > 3) a.mode = 'idle';
    } else if (a.mode === 'dig') {                                                              // 강아지: 눈을 파헤친다 → 눈덩이가 고고에게 → 뼈다귀
      dig = 1; if (Math.floor(a.mt * 11) !== Math.floor((a.mt - dt) * 11)) { snd.dig(); v1.set(a.pos.x - Math.sin(st.heading) * 0.35, 0.15, a.pos.z - Math.cos(st.heading) * 0.35); fx.spark(v1, '#ffffff', 5, 0.12, 2.2, { life: [0.3, 0.6] }); }
      if (a.mt >= T.FLING_AT && R.ball.t < 0 && !a.flung) { a.flung = true; R.ball.t = 0; R.ball.a.set(a.pos.x, 0.25, a.pos.z); sfx.whoosh(); }
      if (a.mt >= T.DIG) { a.mode = 'bone'; a.mt = 0; a.flung = false; R.bone.a = a; R.bone.kv = 7; c.mood('joy'); c.hop(0.3, 0.3); snd.dog(); }
    } else if (a.mode === 'bone') { st.heading += wrap(Math.atan2(s.pos.x - a.pos.x, s.pos.z - a.pos.z) * 0.5 - st.heading) * Math.min(1, 6 * dt); if (a.mt > 0.8) { a.mode = 'idle'; a.mt = 0; } }
    else if (a.variant === 'cat' && a.mode !== 'idle') stepCat(a, dt);
    else { c.setGait('idle'); st.v = 0; c.lookAt(v1.set(L.x, 0.2, L.z)); if (a.variant === 'cat' && a.outT < T.OUT_SEC + 6) a.mode = 'sit'; }
  } else if (a.state === 'leave') {                                                             // 쏙 — 어둠 속으로
    a.show = 0; if (a.t >= T.LEAVE) { if (R.bone.a === a) R.bone.a = null; startSneak(a, [a.pos.x, a.pos.z], a.next); }
  }
  // 보이는 몫(용수철) · 자리
  a.visV += (150 * (a.show - a.vis) - 17 * a.visV) * dt; a.vis = clamp(a.vis + a.visV * dt, 0, 1.25); c.root.visible = a.vis > 0.03; st.size = a.def.size * Math.max(0.001, a.vis); st.pos.x = a.pos.x; st.pos.z = a.pos.z; st.y = a.y;
  if (!c.root.visible) return; c.update(dt);
  if (dig) { const w = Math.sin(a.mt * 34); c.parts.body && (c.parts.body.rotation.x += 0.5); c.parts.head && (c.parts.head.rotation.x += 0.45); if (c.parts.armL) { c.parts.armL.rotation.x += -0.9 + 0.8 * w; c.parts.armR.rotation.x += -0.9 - 0.8 * w; } c.parts.tail && (c.parts.tail.rotation.y += 0.6 * Math.sin(a.mt * 22)); }      // 파는 몸짓(다음 장면에 저절로 되돌아온다)
}
/** 고양이: 빛 동그라미를 잡으려고 웅크렸다 덮친다. 빛이 달아나면 따라가 또 덮친다. */
function stepCat(a, dt) {
  const c = a.c, st = c.state, dx = L.x - a.pos.x, dz = L.z - a.pos.z, d = Math.hypot(dx, dz), CT = T.CAT, lit = L.y < 0.8;
  if (a.mode === 'sit') { c.setGait('idle'); st.v = 0; c.lookAt(v1.set(L.x, 0.1, L.z)); if (lit && d > CT.NEAR && a.mt > 0.25) { a.mode = d > CT.FAR ? 'run' : 'crouch'; a.mt = 0; } }
  else if (a.mode === 'run') { if (walkTo(a, L.x, L.z, CT.RUN, dt, 'run') || d < CT.FAR * 0.7 || !lit) { a.mode = 'crouch'; a.mt = 0; } }
  else if (a.mode === 'crouch') { c.setGait('idle'); st.v = 0; st.heading += wrap(Math.atan2(dx, dz) - st.heading) * Math.min(1, 14 * dt); c.squash(0.22); c.parts.tail && (c.parts.tail.rotation.y += 0.5 * Math.sin(a.mt * 40));
    if (a.mt >= CT.CROUCH) { a.mode = 'leap'; a.mt = 0; a.from.copy(a.pos); c.hop(0.55, CT.LEAP); c.mood('wow'); sfx.whoosh(); } }
  else if (a.mode === 'leap') { const k = clamp(a.mt / CT.LEAP, 0, 1); a.pos.x = a.from.x + (L.x - a.from.x) * k; a.pos.z = a.from.z + (L.z - a.from.z) * k; if (d > 0.1) st.heading += wrap(Math.atan2(dx, dz) - st.heading) * Math.min(1, 14 * dt);
    if (k >= 1) { a.mode = 'sit'; a.mt = 0; c.mood('joy'); c.squash(0.3); fx.spark(v1.set(a.pos.x, 0.08, a.pos.z), '#ffffff', 7, 0.2, 1.2); sfx.bounce(0.5); if (a.moved >= CT.SWEEP_MIN) { seen.add('catPounce'); if (!brain.busy) { gogo.setMood('joy', 0.8); } } } }
}
/** 숨으러 갈 차례를 정한다(한 번에 하나 · 처음에는 누군가를 찾은 뒤부터). */
function direct(dt) {
  if (!R.started || AL.some(a => a.state === 'sneak' || a.state === 'leave') || (R.sneakIn -= dt) > 0) return;
  const a = AL.find(a => a.state === 'away') || AL.filter(a => a.state === 'out' && a.outT >= T.OUT_SEC && (a.mode === 'idle' || a.mode === 'sit')).sort((p, q) => q.outT - p.outT)[0]; if (!a) return;
  const spot = a.state === 'away' ? a.def.prefs[0] : nextSpot(a); if (!spot) return; R.sneakIn = T.SNEAK_GAP;
  if (a.state === 'away') startSneak(a, a.def.start, spot); else { a.state = 'leave'; a.t = 0; a.next = spot; a.c.hop(0.3, 0.3); a.c.flap(0.4); sfx.whoosh(); fx.spark(v1.set(a.pos.x, 0.2, a.pos.z), '#c9d6ff', 10, 0.25, 1.2); }
}

// ───────────────────────── 고고 ─────────────────────────
/** 고고의 일 하나. aim = 그 동안에도 손전등을 빛 쪽으로 겨누나(넘어지거나 쓰다듬을 때는 false). */
function run(fn, aim = true) { brain.run(async tok => { G.hold = aim; try { await fn(tok); } finally { if (brain.B.tok === tok) G.hold = true; } }); }
/** 해 보이기: 숨은 동물의 발자국을 빛으로 따라간다 → "Look!" → 숨은 곳 → "Find!" + 이름. 그 뒤 새 발자국이 찍히고(direct) 고고가 손전등을 내민다(G.hand). */
function demo(n = 0) {
  if (N && demo2(n)) return;                                                                    // 2판: 해 보이기는 새 것(토끼 발자국 · 통나무)부터
  const a = AL.find(a => a.state === 'hid' && a.trail.n > 0 && !a.trail.fading) || AL.find(a => a.state === 'hid');
  R.shown = false; R.demo = true; L.by = 'gogo'; FF.on = false;
  run(async tok => {
    if (!a) { for (const p of [[-2, 0.6], [1.8, -0.4]]) { L.tx = p[0]; L.tz = p[1]; L.ty = 0; await brain.wait(tok, 0.9); } R.shown = true; R.demo = false; return; }      // 숨은 동물이 없으면 눈밭을 둘러본다(낱말 없음)
    const p = a.trail.pts[0] || { x: SP[a.spot].door[0], z: SP[a.spot].door[1] }; L.tx = p.x; L.tz = p.z; L.ty = 0; gogo.setMood('wow', 0.8); C.say('hm');
    await brain.until(tok, () => Math.hypot(L.x - p.x, L.z - p.z) < 0.25, 1.5); await brain.wait(tok, T.BEAT);
    if (n > 0) { R.trace = { a, u: 0, by: 'gogo', stop: Math.min(T.PEEK_U, Math.max(0, a.trail.len - D.FOUND_PAD - 0.5)) }; await brain.until(tok, () => !R.trace, 4); peekBack(); return; }   // 다시 해 보이기: 조금 따라가다 멈춘다
    R.trace = { a, u: 0, by: 'gogo' }; await brain.until(tok, () => a.state !== 'hid', 9); R.demo = false;
  });
}
/** 다시 해 보이기의 끝: 빛을 발자국 위에 둔 채 아이 쪽을 돌아보며 손전등을 내민다(찾는 것은 아이 몫). */
function peekBack() { R.trace = null; if (N) N.trace = null; R.demo = false; R.shown = true; G.handIn = 0.05; L.by = null; }      // 남은 빛은 아무것도 찾지 않는다(고고가 혼자 찾아 버리지 않게)
/** 발자국을 따라가는 빛(해 보이기 · 확인용 follow · 고고가 제 손으로). 끝에 닿으면 숨은 곳을 비춘다. */
function stepTrace(dt) {
  const tc = R.trace; if (!tc) return; const a = tc.a, tr = a.trail; if (a.state !== 'hid' && a.state !== 'sneak') { R.trace = null; return; }
  tc.u += T.TRACE * dt; if (tc.stop != null && tc.u >= tc.stop) { R.trace = null; return; } L.by = tc.by; L.ty = 0;
  if (tc.u < tr.len && tr.pts.length) { alongTrail(tr, tc.u, v1); L.tx = v1.x; L.tz = v1.z; } else { const p = a.state === 'hid' ? SP[a.spot].at : [a.pos.x, a.pos.z]; L.tx = p[0]; L.tz = p[1]; }
}
function stepGogo(dt) {
  if (G.handIn >= 0 && (G.handIn -= dt) < 0) G.hand = T.HAND; if (G.hand > 0) G.hand -= dt; G.flinch = Math.max(0, G.flinch - dt); G.grope = Math.max(0, G.grope - dt);
  if (G.capT > 0 && (G.capT -= dt) <= 0) G.capOff = true;
  const free = G.hold && !s.target && !(s.act && s.act.lock), hand = G.hand > 0 && !brain.busy && L.by !== 'kid';
  if (free) {
    const want = hand ? 0 : clamp(Math.atan2(L.x - s.pos.x, L.z - s.pos.z), -T.TURN_MAX, T.TURN_MAX); s.faceTo = null; s.heading += wrap(want - s.heading) * (1 - Math.exp(-T.TURN * dt));
    const clip = !!gogo.acts.holdLight && !hand; if (clip && !s.act) gogo.act('holdLight'); if (!clip && s.act && s.act.name === 'holdLight') s.act = null;
    if (!C.cue.active) gogo.pose('poke', clip || hand ? 0 : T.ARM); gogo.pose('reach', hand ? 0.9 : 0); gogo.pose('lean', G.flinch > 0 ? -0.7 : G.mime ? 0.8 : 0);
    if (!brain.busy) { const cq = C.cue.active ? ringAt() : null; if (hand) gogo.lookAt(camera.position); else if (R.mimeLook) gogo.lookAt(R.mimeLook); else if (cq) gogo.lookAt(cq); else gogo.lookAt(v1.set(L.x, L.y + 0.7, L.z)); if (hand) gogo.setMood('smile', 0.3); }
  } else { gogo.pose('poke', 0); gogo.pose('reach', 0); if (s.act && s.act.name === 'holdLight') s.act = null; }
  // 가만둘 때: 제 그림자를 보고 놀란다(낱말 없음)
  if (!brain.busy && !FF.on && !C.P.down && !C.cue.active) { R.idle += dt; if (R.idle >= T.IDLE) shadowPlay(); } else if (brain.busy) R.idle = 0;
}
function shadowPlay() {
  R.idle = 0; R.idleN++; const side = R.idleN % 2 ? -1 : 1, by0 = L.by, x0 = L.tx, z0 = L.tz, y0 = L.ty;
  run(async tok => {
    L.by = null; L.tx = clamp(s.pos.x + side * 1.25, -T.YARD.X, T.YARD.X); L.tz = s.pos.z + 0.35; L.ty = 0; R.shadow.side = side; await brain.wait(tok, 0.5); R.shadow.to = 1; await brain.face(tok, -side * 1.15); gogo.lookAt(v1.set(s.pos.x - side * 2, 0, s.pos.z + 0.4));      /* 빛은 한쪽에 · 그림자는 반대쪽에 길게 — 그쪽으로 돌아본다 */
    await brain.wait(tok, 0.5); if (gogo.acts.flinch) gogo.act('flinch', { mood: 'fluster' }); else gogo.act('surprise', { mood: 'fluster' }); gogo.pose('lean', -0.8); C.say('wow'); R.shadow.jolt = 1; await brain.wait(tok, 0.9); gogo.pose('lean', 0);
    gogo.act('cheer', { mood: 'joy' }); C.say('giggle'); R.shadow.jolt = 1; await brain.wait(tok, 1.1); R.shadow.to = 0; L.tx = x0; L.tz = z0; L.ty = y0; await brain.wait(tok, 0.5); if (L.by === null) L.by = by0;      /* 빛은 있던 자리로 돌아간다(돌아가는 길에 닿은 것은 아이가 비춘 것이 아니다) */
  }, false);
}
/** 눈사람이 고고의 모자를 쓰고 있다 → 고고가 제 머리를 더듬는다 → 모자가 고고 머리로 날아온다. */
function hatPlay() {
  H.hold = 0; H.wigV += 7; sfx.spark(true);
  run(async tok => {
    gogo.lookAt(v1.set(T.SNOWMAN[0], 1.6, T.SNOWMAN[1])); await brain.face(tok, clamp(Math.atan2(T.SNOWMAN[0] - s.pos.x, T.SNOWMAN[1] - s.pos.z), -0.45, 0.45)); gogo.act('surprise', { mood: 'wow' }); C.say('wow'); await brain.wait(tok, 0.45); gogo.lookAt(camera.position);      /* 머리를 더듬는 모습이 보이게 앞을 본 채로 */
    G.grope = 1.5; gogo.setMood('fluster', 1.5); C.say('hm'); await brain.wait(tok, 0.55); seen.add('snowmanHat'); await brain.wait(tok, 0.75);
    if (H.mode === 'snowman') { H.mode = 'fly'; H.t = 0; H.to = 'gogo'; H.p0.copy(ob.hat.position); H.q0.copy(ob.hat.quaternion); sfx.whoosh(); } await brain.wait(tok, 0.6); gogo.act('cheer', { mood: 'joy' }); C.say('joy'); await brain.wait(tok, 0.9);
  }, false);
}

// ───────────────────────── 누르기 ─────────────────────────
const sph = new THREE.Sphere(), hitP = V(0, 0, 0), ground = new THREE.Plane(V(0, 1, 0), 0);
/** 화면의 한 점이 무엇을 눌렀나 → { id, x, y, z }(빛이 갈 곳). 숨는 곳 · 나무 · 눈사람을 누르면 그 한가운데로 간다(위에서 내려다봐서 땅을 누른 자리가 어긋나지 않게). */
function pick(x, y, groundOnly) {
  const ray = stage.rayAt(x, y); let best = null, bd = 1e9;
  const tryS = (id, cx, cy, cz, r, to) => { sph.center.set(cx, cy, cz); sph.radius = r; const p = ray.intersectSphere(sph, hitP); if (p) { const d = p.distanceTo(ray.origin); if (d < bd) { bd = d; best = { id, x: to[0], y: to[1], z: to[2] }; } } };
  if (!groundOnly) {
    tryS('gogo', s.pos.x, s.y + 0.55 * s.size, s.pos.z, 0.5 * s.size, [s.pos.x, 0, s.pos.z]);
    for (const k in SP) { const p = SP[k]; tryS(k, p.at[0], p.h, p.at[1], k === 'pond' ? 0.45 : 0.7, [p.at[0], 0, p.at[1]]); }
    tryS('tree', T.OWL[0], T.OWL[1] + 0.2, T.OWL[2], 0.75, T.OWL); tryS('tree', T.TREE[0], 1.0, T.TREE[1], 0.6, T.OWL); tryS('snowman', T.SNOWMAN[0], 0.9, T.SNOWMAN[1], 0.75, [T.SNOWMAN[0], 0, T.SNOWMAN[1]]);
    for (const a of AL) if (a.vis > 0.6 && (a.state === 'out' || a.state === 'pop')) tryS(a.k, a.pos.x, a.y + 0.38, a.pos.z, 0.5, [a.pos.x, 0, a.pos.z]);
    if (N) { tryS('log', T2.LOG[0], T2.LOG_R, T2.LOG[1], 0.85, [OPEN.x, 0, OPEN.z]); if (N.owl.vis > 0.6) tryS('owlet', KNOT.x, KNOT.y + 0.3, KNOT.z, 0.36, [OPEN.x, 0, OPEN.z]);      // 2판: 통나무 · 아기 부엉이 · 나와 있는 토끼
      for (const r of N.rb) if (r.vis > 0.6 && N.st === 'out') tryS(r.kind === 'big' ? 'rbig' : 'rsmall', r.pos.x, 0.3 * T2.SIZE[r.kind], r.pos.z, 0.34 * T2.SIZE[r.kind] + 0.1, [r.pos.x, 0, r.pos.z]); }
  }
  if (best) return best; const p = ray.intersectPlane(ground, hitP); if (!p) return null;
  if (N && !groundOnly) { const q = near2(p.x, p.z); if (q) return { id: 'rtrail', x: q.x, y: 0, z: q.z, u: q.u }; }      // 2판: 토끼 발자국을 누르면 빛이 그 줄을 따라간다
  return { id: null, x: p.x, y: 0, z: p.z };
}
/** 아이의 빛이 그리로 간다. */
function kidLight(x, y, z) {
  x = clamp(x, -T.YARD.X, T.YARD.X); z = clamp(z, T.YARD.Z0, T.YARD.Z1); const d = Math.hypot(x - L.tx, z - L.tz); for (const a of AL) if (a.state === 'out') a.moved += d;
  if (R.demo) { brain.stop(); R.demo = false; R.shown = true; G.hold = true; if (s.act && !s.act.lock) s.act = null; } R.trace = null; R.sweep = null; G.hand = 0; G.handIn = -1; if (N) N.trace = null;
  L.tx = x; L.ty = y; L.tz = z; L.by = 'kid'; if (d > 0.05) L.still = 0; R.idle = 0;
}
function tapAnimal(a) { C.name(a.k, () => a.c.head(v3)); a.c.hop(0.3, 0.3); a.c.flap(0.5); a.c.peep(0.35); snd[a.k](); }

// ───────────────────────── 매 장면 ─────────────────────────
function stepLight(dt) {
  const sw = R.sweep; if (sw) { sw.t += dt; const an = sw.a0 + sw.t * T.SWEEP.W; kidLight(sw.cx + Math.cos(an) * T.SWEEP.R, 0, sw.cz + Math.sin(an) * T.SWEEP.R); R.sweep = sw.t < T.SWEEP.SEC ? sw : null; }
  const k = 1 - Math.exp(-D.FOLLOW * dt), mx = (L.tx - L.x) * k, mz = (L.tz - L.z) * k; L.x += mx; L.z += mz; L.y += (L.ty - L.y) * k;
  if (Math.hypot(L.tx - L.x, L.tz - L.z) < 0.05) L.still += dt; else L.still = 0;
  // 반딧불: 아이가 빛을 한곳에 오래 두면 모여들어 빛이 커진다
  if (L.still === 0) FF.spent = false; if (FF.on && (FF.age += dt) >= T.FIRE_SEC) FF.spent = true;                                 /* 한참 머물면 흩어진다(빛을 옮기면 다시 모일 수 있다) */
  const on = L.by === 'kid' && L.still >= T.FIREFLY_AFTER && L.y < 0.8 && !R.demo && !FF.spent; if (on && !FF.on) { FF.on = true; FF.jumpIn = 1.1; FF.age = 0; FF.jumps = 0; sfx.spark(true); } if (!on) FF.on = false;
  FF.k += ((FF.on ? 1 : 0) - FF.k) * Math.min(1, (FF.on ? 1.6 : 4) * dt); FF.t += dt; L.k += (1 + T.FIRE_GROW * FF.k - L.k) * Math.min(1, 5 * dt);
  for (let i = 0; i < T.FIREFLIES; i++) { const f = (i * 0.618) % 1, an = i * 2.4 + FF.t * (0.9 + f) * (i % 2 ? 1 : -1), rr = (0.3 + 0.8 * f) * (1 + 3.5 * (1 - FF.k)) * L.k, sc = FF.k < 0.03 ? 0.001 : (0.7 + 0.5 * Math.sin(FF.t * 6 + i)) * Math.min(1, FF.k * 2);
    mat4.compose(v1.set(L.x + Math.cos(an) * rr, 0.45 + 0.35 * Math.sin(FF.t * 2.1 + i * 1.7) + 0.4 * f, L.z + Math.sin(an) * rr), quat.identity(), scl.setScalar(sc)); flies.setMatrixAt(i, mat4); }
  flies.instanceMatrix.needsUpdate = true; flies.visible = FF.k > 0.03;
  if (FF.on && FF.k > 0.6 && !brain.busy && FF.jumps < T.FIRE_JUMPS && (FF.jumpIn -= dt) <= 0) { FF.jumpIn = 0.35; FF.jumps++; run(async tok => { gogo.act('reachJump', { mood: 'joy' }); C.say('giggle'); await brain.wait(tok, 0.45); seen.add('fireflies'); await brain.wait(tok, 0.6); }); }
  // 둥근 빛: 닿은 곳 위에서 내리꽂는다(고고 쪽으로 조금 당겨서 — 그림자가 고고 반대쪽으로 진다)
  const gx = clamp(s.pos.x - L.x, -3, 3) * T.LAMP.back, gz = clamp(s.pos.z - L.z, -3, 3) * T.LAMP.back; lamp.position.set(L.x + gx, L.y + T.LAMP.up, L.z + gz + 0.6); lamp.target.position.set(L.x, L.y, L.z);
  lamp.angle = Math.atan2(D.LIGHT_R * L.k, lamp.position.distanceTo(lamp.target.position)) * (1 + T.LAMP.soft * 0.5);
}
function stepWorld(dt) {
  // 숨은 곳의 흔들림 · 반짝이는 눈
  for (const k in SH) { const q = SH[k], o = ob[k]; q.v += (-150 * q.x - 9 * q.v) * dt; q.x += q.v * dt; if (k === 'pond') continue; if (k === 'doghouse') { o.position.y = Math.abs(q.x) * 0.25; o.rotation.z = q.x * 0.12; } else { o.rotation.z = q.x * 0.35; o.scale.set(1 + q.x * 0.12, 1 - q.x * 0.1, 1 + q.x * 0.12); } }
  for (const a of AL) { const on = a.state === 'hid', sp = on ? SP[a.spot] : null; a.blink -= dt; a.wide = Math.max(0, a.wide - dt); if (on && a.blink < -2.4 - (AL.indexOf(a) % 3) * 0.7) a.blink = 0.14;
    for (let i = 0; i < 2; i++) { const e = a.eyes[i]; e.visible = on; if (!on) continue; const w = 1 + 0.5 * Math.min(1, a.wide * 3), bob = a.spot === 'pond' ? 0.015 * Math.sin(R.clock * 2.4) : 0; const sd = sp.side || [1, 0], g = (i ? 1 : -1) * T.EYE_GAP; e.position.set(sp.eye[0] + sd[0] * g + SH[a.spot].x * 0.2, sp.eye[1] + bob, sp.eye[2] + sd[1] * g); e.scale.set(w, a.blink > 0 ? 0.12 : w * (0.9 + 0.1 * Math.sin(R.clock * 9 + i)), w); } }
  // "Find!" 뒤의 이름
  if (R.nameQ && (R.nameQ.t -= dt) <= 0) { const a = R.nameQ.a; R.nameQ = null; if (a.state === 'pop' || a.state === 'out') C.name(a.k, () => a.c.head(v3)); }
  if (R.foundT > 0 && (R.foundT -= dt) <= 0) R.found = ''; if (R.lightT > 0) R.lightT -= dt;
  // 부엉이: 빛이 닿으면 눈을 번쩍 → 끔벅 → 고개 한 바퀴
  const lit = L.by && L.y > 1.2 && Math.hypot(L.x - T.OWL[0], L.z - T.OWL[2]) < 1.0; O.t += dt; O.away = lit ? 0 : O.away + dt;
  if (O.st === 'sleep' && lit) { O.st = 'open'; O.t = 0; owl.mood('wow'); owl.squash(0.2); snd.owl(); }
  else if (O.st === 'open' && O.t >= T.OWL_OPEN) { O.st = 'blink'; O.t = 0; owl.mood('sleep'); }
  else if (O.st === 'blink' && O.t >= 0.22) { O.st = 'spin'; O.t = 0; owl.mood('idle'); sfx.whoosh(); }
  else if (O.st === 'spin' && O.t >= T.OWL_SPIN) { O.st = 'awake'; O.t = 0; seen.add('owl'); owl.flap(0.5); snd.owl(); if (!brain.busy) { gogo.setMood('wow', 0.9); C.say('wow'); } }
  else if (O.st === 'awake' && O.away >= T.OWL_SLEEP) { O.st = 'sleep'; owl.mood('sleep'); }
  owl.lookAt(O.st === 'awake' ? v1.set(L.x, L.y, L.z) : null); owl.update(dt); if (O.st === 'spin' && owl.parts.head) owl.parts.head.rotation.y += Math.PI * 2 * ease(clamp(O.t / T.OWL_SPIN, 0, 1));
  // 눈사람의 모자
  if (H.mode === 'snowman' && L.by === 'kid' && L.y < 0.8 && Math.hypot(L.x - T.SNOWMAN[0], L.z - T.SNOWMAN[1]) < 0.9 && !brain.busy) { if ((H.hold += dt) >= T.HAT_HOLD) hatPlay(); } else H.hold = 0;
  if (H.mode === 'gogo' && (H.keep -= dt) <= 0 && !brain.busy) { H.mode = 'fly'; H.t = 0; H.to = 'snowman'; H.p0.copy(ob.hat.position); H.q0.copy(ob.hat.quaternion); sfx.whoosh(); }
  H.wigV += (-120 * H.wig - 8 * H.wigV) * dt; H.wig += H.wigV * dt;
  // 날아가는 눈덩이 → 고고가 눈을 뒤집어쓴다
  const b = R.ball; if (b.t >= 0) { b.t += dt; const k = clamp(b.t / T.FLING, 0, 1); crown(v2); ob.snowball.position.lerpVectors(b.a, v2, k); ob.snowball.position.y += 1.5 * 4 * k * (1 - k); ob.snowball.rotation.x += 9 * dt; ob.snowball.scale.setScalar(0.9);
    if (k >= 1) { b.t = -1; ob.snowball.scale.setScalar(0.001); G.capV = 9; G.capOn = true; G.capOff = false; G.capT = T.CAP_KEEP; seen.add('dogDig'); sfx.splat(); fx.spark(v2, '#ffffff', 22, 0.3, 1.8); stage.shake(0.02);
      run(async tok => { gogo.act('surprise', { mood: 'stuffy' }); C.say('oops'); gogo.pose('fluster', 1); await brain.wait(tok, T.CAP_KEEP); gogo.pose('fluster', 0); gogo.act('shake', { mood: 'dizzy' }); await brain.wait(tok, 0.35); G.capOff = true; await brain.wait(tok, 0.65); gogo.setMood('joy', 1); C.say('giggle'); }, false); } }
  if (G.capOff && G.capOn) { G.capOn = false; G.capOff = false; crown(v2); fx.spark(v2, '#ffffff', 16, 0.3, 1.6); }
  G.capV += (140 * ((G.capOn ? 1 : 0) - G.cap) - 13 * G.capV) * dt; G.cap = Math.max(0, G.cap + G.capV * dt);
  const bo = R.bone; bo.kv += (130 * ((bo.a ? 1 : 0) - bo.k) - 12 * bo.kv) * dt; bo.k = Math.max(0, bo.k + bo.kv * dt);
  const sd = R.shadow; sd.k += (sd.to - sd.k) * Math.min(1, 5 * dt); sd.jolt = Math.max(0, (sd.jolt || 0) - dt * 2.2);
}
const play = {
  first: {
    /** n 번째 해 보이기(반딧불이 모여 있으면 빛을 빼앗지 않는다). */
    show(n) { if (FF.on) { R.shown = true; return; } demo(n); },
    ready: () => R.shown && !!ringAny(), ring: () => ringAny(), r: () => (N && N.st === 'out' && ring2() ? 0.55 : 0.42),
  },
  step(dt) { R.clock += dt; stepTrace(dt); if (N) trace2(dt); stepLight(dt); sense(); if (N) step2(dt); direct(dt); for (const a of AL) stepAnimal(a, dt); stepPrints(dt); stepWorld(dt); stepGogo(dt); },
  /** 고고가 움직인 뒤: 손에 든 손전등 · 빛줄기 · 머리에 얹힌 것(모자 · 눈 뭉치) · 머리 더듬기 · 뼈다귀 · 그림자. */
  after(dt) {
    if (G.grope > 0) { const k = clamp(G.grope * 4, 0, 1) * clamp((1.5 - G.grope) * 5, 0, 1), w = Math.sin(R.clock * 17) * 9; for (const [n, sd] of [['L', 1], ['R', -1]]) { gogo.nudge('arm_' + n, (-118 + w * sd) * k, 0, sd * 34 * k); gogo.nudge('fore_' + n, -74 * k, 0, 0); } gogo.nudge('head', 9 * k); gogo.root.updateMatrixWorld(true); }
    handBone.getWorldPosition(v1); ob.torch.position.copy(v1); v2.set(L.x, L.y, L.z); const hand = G.hand > 0 && !brain.busy && L.by !== 'kid'; if (hand) v2.copy(camera.position); ob.torch.lookAt(v2);
    v3.subVectors(v2, v1).normalize(); glow.position.copy(v1).addScaledVector(v3, 0.24); spill.position.set(s.pos.x + v3.x * 0.5, s.y + 1.25, s.pos.z + v3.z * 0.5 + 0.55); glow.scale.setScalar(0.5 + 0.06 * Math.sin(R.clock * 13));
    // 모자
    const hat = ob.hat; if (H.mode === 'snowman') { hat.position.copy(hatHome.p); hat.quaternion.copy(hatHome.q); hat.rotateZ(H.wig * 0.5); hat.position.y += Math.abs(H.wig) * 0.12; }
    else if (H.mode === 'gogo') { crown(hat.position, hat.quaternion).y -= 0.03; }
    else { H.t += dt; const k = clamp(H.t / 0.6, 0, 1), to = H.to === 'gogo' ? crown(v2, quat) : (quat.copy(hatHome.q), v2.copy(hatHome.p)); hat.position.lerpVectors(H.p0, to, ease(k)); hat.position.y += 1.3 * 4 * k * (1 - k); hat.quaternion.slerpQuaternions(H.q0, quat, k); hat.rotateY(k * Math.PI * 4);
      if (k >= 1) { H.mode = H.to; H.keep = T.HAT_KEEP; H.wigV += 6; sfx.pop(); } }
    // 눈 뭉치(머리 위) · 뼈다귀(강아지 입)
    const cap = ob.snowcap; if (G.cap > 0.02) { crown(cap.position, cap.quaternion).y -= 0.06; cap.scale.set(G.cap * 1.05, Math.max(0.001, G.cap * (2 - Math.min(1.25, G.cap))), G.cap * 1.05); } else cap.scale.setScalar(0.001);
    const bo = R.bone, bn = ob.bone; if (bo.a && bo.k > 0.02 && bo.a.c.root.visible) { const st = bo.a.c.state, hd = st.heading; bn.position.set(bo.a.pos.x + Math.sin(hd) * 0.3 * st.size, (0.34 * Math.min(1, bo.k) + st.lift / Math.max(st.size, 0.01) * 0.6) * st.size, bo.a.pos.z + Math.cos(hd) * 0.3 * st.size); bn.rotation.set(0, hd, 0.12); bn.scale.setScalar(Math.max(0.001, bo.k * st.size)); } else bn.scale.setScalar(0.001);
    // 그림자 장난
    const sd = R.shadow; shade.visible = sd.k > 0.02; if (shade.visible) { const side = sd.side || 1; shade.position.set(s.pos.x + side * 0.1, 0.02, s.pos.z); shade.rotation.y = side * 1.75; shade.scale.set(1.5 + 0.25 * sd.jolt, 1, (1.3 + 0.25 * sd.jolt) * sd.k); shade.material.opacity = 0.62 * sd.k; }
  },
  onDown(e) {
    const h = pick(e.clientX, e.clientY); if (!h) return; R.idle = 0; C.act();
    if (h.id === 'gogo') { if (!brain.B.hop && !(s.act && s.act.lock) && (!brain.busy || R.demo)) { gogo.act('jump', { mood: 'joy' }); C.say('giggle'); } return; }
    if (AN[h.id]) tapAnimal(AN[h.id]); else if (h.id === 'tree' && O.st === 'awake') { owl.hop(0.2, 0.3); owl.flap(0.5); snd.owl(); } else if (N) tap2(h);
    snd.click(); R.drag = true; kidLight(h.x, h.y, h.z); if (N && h.id === 'rtrail') N.trace = { u: h.u, by: 'kid' };
  },
  onMove(e) { if (!R.drag || C.isTap()) return; const h = pick(e.clientX, e.clientY, true); if (h) kidLight(h.x, 0, h.z); },
  onUp() { R.drag = false; },
  spots: { print: () => ringAt() || V(T.EMPTY[0], 0, T.EMPTY[1]), tree: () => V(...T.OWL), snowman: () => V(T.SNOWMAN[0], 0.9, T.SNOWMAN[1]), empty: () => V(T.EMPTY[0], 0, T.EMPTY[1]), gogo: () => V(s.pos.x, s.y + 0.55, s.pos.z),
    ...Object.fromEntries(Object.keys(SP).map(k => [k, () => V(SP[k].at[0], SP[k].h, SP[k].at[1])])), ...Object.fromEntries(Object.keys(DEF).map(k => [k, () => whereIs(AN[k])])),
    ...(N ? { log: () => V(T2.LOG[0], T2.LOG_R, T2.LOG[1]), rtrail: () => { const p = N.tr.pts[0]; return p ? V(p.x, 0.02, p.z) : OPEN.clone(); }, rbig: () => V(N.rb[0].pos.x, 0.3 * T2.SIZE.big, N.rb[0].pos.z), rsmall: () => V(N.rb[1].pos.x, 0.3 * T2.SIZE.small, N.rb[1].pos.z) } : {}) },
  cueSt: a => cueSt(a),
  /** 껍데기(engine/act.js)가 thing 있는 부탁("Find the cat!" · 2판 "Follow!" · "Here!")을 쉴 때 조르며 쓰는 것 — cue 의 st 와 같은 꼴. */
  askSt: {
    read: k => k === 'found' ? R.found : k === 'light' ? (R.lightT > 0 ? 'clue' : '') : N ? read2(k) : undefined,
    at: (name, out = V(0, 0, 0)) => AN[name] ? out.copy(whereIs(AN[name])) : N && name === 'rabbit' ? out.copy(where2()) : out.set(L.x, 0.2, L.z),
    mime: (word, on) => N && W2.has(word) ? mime2(word, on) : mime(word, on), self: ask => N && asks2.includes(ask) ? self2(ask) : selfDo(ask),
    ...(N ? { begin: ask => begin2(ask) } : {}),
  },
  ...(asks2 ? { asks2 } : {}),
  auto: {
    /** 빛을 그곳에 비춘다(아이가 누른 것과 같다). 동물 이름이면 그 동물을 제 자리에 숨겨 놓고 비춘다. 고고의 해 보이기는 끊는다. */
    light(a) { tidy(); let p; if (AN[a]) { settle(AN[a]); p = SP[AN[a].spot].at; p = [p[0], 0, p[1]]; } else if (SP[a]) p = [SP[a].at[0], 0, SP[a].at[1]]; else if (a === 'tree') p = T.OWL; else if (a === 'snowman') p = [T.SNOWMAN[0], 0, T.SNOWMAN[1]]; else if (a === 'empty') p = [T.EMPTY[0], 0, T.EMPTY[1]]; else { C.errors.push('light: 모르는 곳 ' + a); return; }
      kidLight(p[0], p[1], p[2]); C.act(); },
    /** 빛을 빙 돌린다(끌기). */
    sweep() { const d = Math.hypot(L.tx, L.tz + 1) || 1, cx = L.tx - L.tx / d * 1.5, cz = L.tz - (L.tz + 1) / d * 1.5; R.sweep = { t: 0, cx, cz, a0: Math.atan2(L.tz - cz, L.tx - cx) }; C.act(); },
    /** 화면의 한 곳에서 다른 곳으로 끈다(가로 · 세로 0~1 — 진짜 손가락과 같은 길). drag:x0:y0:x1:y1 */
    async drag(a, b, tick, c, d) { const ev = (t, x, y) => C.canvas.dispatchEvent(new PointerEvent(t, { clientX: x * innerWidth, clientY: y * innerHeight, pointerId: 1, bubbles: true })); ev('pointerdown', +a, +b); await tick();
      for (let i = 1; i <= 24; i++) { ev('pointermove', +a + (+c - a) * i / 24, +b + (+d - b) * i / 24); await tick(); } ev('pointerup', +c, +d); await tick(); },
    /** 그 동물의 발자국을 첫 자국부터 끝까지 빛으로 따라간다(찾을 때까지). */
    async follow(a, b, tick) { const an = AN[a]; if (!an) { C.errors.push('follow: 모르는 동물 ' + a); return; } tidy(); settle(an); const p = an.trail.pts[0]; kidLight(p.x, 0, p.z); C.act(); for (let i = 0; i < 12; i++) await tick();
      R.trace = { a: an, u: 0, by: 'kid' }; for (let i = 0; i < 600 && (an.state === 'hid' || an.state === 'sneak'); i++) await tick(); if (an.state === 'hid') C.errors.push('follow: 못 찾았다 ' + a); R.trace = null; },
  },
  summary: () => ({ light: { x: +L.x.toFixed(2), y: +L.y.toFixed(2), z: +L.z.toFixed(2), by: L.by || '', k: +L.k.toFixed(2) }, want: { found: R.found, light: R.lightT > 0 ? 'clue' : '' }, finds: R.finds, hat: H.mode, owl: O.st, flies: +FF.k.toFixed(2), cap: +G.cap.toFixed(2),
    animals: Object.fromEntries(AL.map(a => [a.k, a.state + (a.spot ? '@' + a.spot : '') + (a.mode ? ':' + a.mode : '') + ' ' + a.pos.x.toFixed(1) + ',' + a.pos.z.toFixed(1) + ' p' + a.trail.n + (a.trail.looked ? 'L' : '')])), critters: AL.map(a => a.k + (a.c.ready ? '' : '(임시)')).join(' ') + ' owl' + (owl.ready ? '' : '(임시)'),
    clips: ['holdLight', 'flinch', 'fallBack'].filter(n => gogo.acts[n]).join(' '),
    ...(N ? { r2: { arrived: ['log', 'rabbit', 'owl'], rabbits: N.st + ' p' + N.tr.n + (N.tr.fading ? 'F' : ''), owl: +N.owl.vis.toFixed(2), did: N.didT > 0 ? N.did : '', finds: N.finds, follows: N.follows, heres: N.heres, at: N.rb.map(r => r.pos.x.toFixed(1) + ',' + r.pos.z.toFixed(1) + (r.c.root.visible ? '' : '(x)')).join(' ') } } : {}) }),
};
/** 빛 고리가 뛸 곳: 아직 빛이 닿지 않은 새 발자국의 첫 자국(없으면 숨은 동물의 첫 자국). */
function ringAt() { const a = AL.find(a => (a.state === 'sneak' || a.state === 'hid') && a.trail.n > 0 && !a.trail.looked && !a.trail.fading) || AL.find(a => a.state === 'hid' && a.trail.n > 0 && !a.trail.fading); return a ? V(a.trail.pts[0].x, 0.06, a.trail.pts[0].z) : null; }
const whereIs = a => a.state === 'hid' || a.state === 'away' ? V(SP[a.spot || a.def.prefs[0]].at[0], SP[a.spot || a.def.prefs[0]].h, SP[a.spot || a.def.prefs[0]].at[1]) : V(a.pos.x, a.y + 0.3, a.pos.z);
// ── 부탁이 읽는 것(cue "Look!" · 다음 묶음의 "Find the …!")
function cueSt(ask) { return { read: play.askSt.read, at: out => { if (ask && ask.thing && AN[ask.thing]) return out.copy(whereIs(AN[ask.thing])); const p = ringAt(); return p ? out.copy(p) : out.set(L.x, 0.1, L.z); }, mime: (w, on) => mime(w, on), self: a => selfDo(a) }; }
/** 고고가 그 낱말을 몸으로 흉내 낸다: look = 몸을 숙여 발자국을 들여다본다 · find = 몸을 숙여 숨은 곳을 본다. */
function mime(word, on) { G.mime = on ? word : null; R.mimeLook = null; if (on) { const a = word === 'find' ? AL.find(a => a.state === 'hid') : null, p = a ? placeOf(a, V(0, 0, 0)) : ringAt(); R.mimeLook = p; if (p) gogo.setMood('wow', 1.2); } }
/** 고고가 제 손으로 한다: 제 빛으로 발자국을 비춘다(Look) · 발자국을 끝까지 따라가 찾는다(Find). */
function selfDo(ask) { mime(null, false); const w = ask.words[0], a = ask.thing ? AN[ask.thing] : (R.cueA || AL.find(a => a.state === 'hid' && a.trail.n)); if (!a) return; L.by = 'gogo'; FF.on = false;
  if (w === 'find' && (a.state === 'hid' || a.state === 'sneak')) R.trace = { a, u: 0, by: 'gogo' }; else if (a.trail.pts[0]) { L.tx = a.trail.pts[0].x; L.tz = a.trail.pts[0].z; L.ty = 0; } }
// ── 확인용: 판을 정돈한다
function tidy() { brain.stop(); R.demo = false; R.trace = null; if (N) N.trace = null; R.sweep = null; G.hold = true; G.hand = 0; G.handIn = -1; G.grope = 0; G.mime = null; R.mimeLook = null; R.shadow.to = 0; R.shown = true; if (s.act) s.act = null; s.y = 0; R.idle = 0; }
/** 그 동물을 제 자리(오리 = 연못 · 고양이 = 덤불 · 강아지 = 개집)에 숨기고 발자국을 다 찍어 둔다. 그 자리에 다른 동물이 있으면 비킨다. */
function settle(a) { const [spot, from] = a.def.canon; if (a.state === 'hid' && a.spot === spot && a.trail.n && !a.trail.fading) return; for (const b of AL) if (b !== a && b.spot === spot && b.state !== 'out' && b.state !== 'pop') { b.state = 'away'; b.spot = null; b.show = 0; b.trail.n = 0; b.trail.pts = []; }
  if (R.bone.a === a) R.bone.a = null; hideAt(a, spot, from); }

// ───────────────────────── 2판의 놀이(N 이 있을 때만 불린다) ─────────────────────────
/** 빛 고리: 나와 있는 큰 토끼(누르면 손을 든다 "Here!") · 아직 따라가지 않은 토끼 발자국의 첫 자국. */
function ring2() {
  if (N.st === 'out' && N.rb[0].vis > 0.6) return V(N.rb[0].pos.x, 0.3 * T2.SIZE.big, N.rb[0].pos.z);
  const tr = N.tr; if ((N.st === 'hid' || N.st === 'sneak') && tr.n && !tr.fading) { const f = FOL.get(tr.pts); if (!f || !f.said) return V(tr.pts[0].x, 0.06, tr.pts[0].z); }
  return null;
}
const ringAny = () => (N && ring2()) || ringAt();
const where2 = () => N.st === 'out' || N.st === 'pop' ? V(N.rb[0].pos.x, 0.4, N.rb[0].pos.z) : N.st === 'sneak' ? V(N.wpos.x, 0.2, N.wpos.z) : V(OPEN.x, T2.LOG_R, OPEN.z);
const squeak = () => { tone(1150, 1500, 0.06, { type: 'triangle', g: 0.07 }); tone(1300, 1700, 0.06, { type: 'triangle', g: 0.07, at: 0.09 }); };
/** 토끼 둘의 발자국 길: from 에서 통나무 입구 앞까지 — 자료 PRINT_GAP 마다 큰 자국 하나 · 작은 자국 하나가 나란히(작은 것이 조금 뒤처진다 · 살짝 휜다). */
function plan2(from) {
  const tr = N.tr, dx = DOOR.x - from[0], dz = DOOR.z - from[1], len = Math.hypot(dx, dz) || 1, n = Math.min(T.PRINT_MAX / 2 - 1, Math.max(3, Math.round(len / D.PRINT_GAP))), px = -dz / len, pz = dx / len, bend = (N.plans++ % 2 ? -1 : 1) * Math.min(0.4, len * 0.12);
  tr.path = []; tr.pts = []; tr.n = 0; tr.fading = false; tr.fade = 1; tr.len = 0;
  for (let i = 0; i <= n; i++) { const t = i / n, w = Math.sin(Math.PI * t) * bend, c = Math.cos(Math.PI * t) * bend * Math.PI / len, x = from[0] + dx * t + px * w, z = from[1] + dz * t + pz * w, yaw = Math.atan2(dx + px * c * len, dz + pz * c * len);
    if (i) tr.len += Math.hypot(x - tr.path[i - 1].x, z - tr.path[i - 1].z); const u = tr.len, fx_ = Math.sin(yaw), fz = Math.cos(yaw), sx = fz, sz = -fx_;
    tr.path.push({ x, z, u }); tr.pts.push({ x: x + sx * T2.SIDE, z: z + sz * T2.SIDE, yaw, u, kind: 'big', age: 9 }, { x: x - sx * T2.SIDE - fx_ * T2.LAG, z: z - sz * T2.SIDE - fz * T2.LAG, yaw, u, kind: 'small', age: 9 }); }
}
function stamp2(quiet) { const tr = N.tr, p = tr.pts[tr.n]; if (!p) return; p.age = quiet ? 9 : 0; tr.n++; if (!quiet && p.kind === 'big') { snd.crunch(); fx.spark(v1.set(p.x, 0.05, p.z), '#dfe8ff', 3, 0.06, 0.7, { life: [0.25, 0.45] }); } }
/** 통나무에 숨어 있다(발자국은 다 찍혀 있다). */
function hide2(from) { plan2(from); while (N.tr.n < N.tr.pts.length) stamp2(true); N.st = 'hid'; N.t = 0; for (const r of N.rb) { r.show = 0; r.vis = 0; } N.owl.show = 0; N.owl.vis = 0; }
/** 어둠 속으로 숨으러 간다(보이지 않는다 — 크고 작은 발자국만 톡톡). */
function sneak2(from) { plan2(from); N.st = 'sneak'; N.t = 0; N.wu = 0; N.wpos.set(N.tr.path[0].x, 0, N.tr.path[0].z); stamp2(); stamp2(); }
function leave2() { N.st = 'leave'; N.t = 0; for (const r of N.rb) { r.show = 0; r.c.hop(0.3, 0.3); } N.owl.show = 0; sfx.whoosh(); fx.spark(v1.set(OPEN.x, 0.3, OPEN.z), '#c9d6ff', 10, 0.25, 1.2); }
/** 「방금 아이가 한 일」(부탁이 읽는다). */
function did2(w) { N.did = w; N.didT = T2.DID_SEC; }
function read2(k) {
  if (k === 'did') return N.didT > 0 ? N.did : '';
  if (k.startsWith('can.')) { const w = k.slice(4); return W2.has(w) && C.learn.count(C.text(w)) >= C.LAB.ask.heardAtLeast; }      // 그 낱말을 자료의 때에 두 번 들었나(못 들었으면 껍데기가 조르지 못한다 — 다른 부탁을 막지 않게 미리 거른다)
  return undefined;
}
/** 찾은 것이 손을 든다 → "Here!"(자료: 찾은 동물이 손을 드는 순간). why = 'found'(찾자마자) · 'kid'(아이가 눌렀다) · 'self'(고고 대신). */
function raise(r, why) {
  r.raiseT = T2.HERE_HOLD; r.c.mood('joy'); r.c.peep(0.3); squeak(); N.heres++;
  core('here', why === 'kid' ? 'tap' : 'rabbit', () => r.c.head(v3)); if (why === 'kid' || (why === 'found' && N.by === 'kid')) did2('here');
  fx.spark(r.c.head(v2), '#fff3c4', 6, 0.15, 1.0);
}
/** 찾았다(빛이 통나무 입구 · 걷고 있는 토끼에 닿았다): "Find!" → 토끼 둘이 튀어나오고 아기 부엉이가 옹이 구멍에서 쏙 → "Rabbit" → 손을 든다 "Here!". */
function found2(who) {
  const was = N.st, tr = N.tr; if (s.act && s.act.name === 'beckon') s.act = null; tr.fading = true; N.trace = null; N.st = 'pop'; N.t = 0; N.by = who; N.here = 0; N.finds++; R.idle = 0;
  N.rb.forEach((r, i) => { if (was === 'hid') { lw(-T2.LOG_L / 2 + 0.1, 0, 0, r.from); lw(-T2.LOG_L / 2 - 0.6 + 0.08 * i, i ? 0.4 : -0.3, 0, r.to); } else { r.from.copy(N.wpos); r.to.set(N.wpos.x + (i ? 0.35 : -0.35), 0, N.wpos.z + 0.3); }
    r.pos.copy(r.from); r.show = 1; r.vis = Math.max(r.vis, 0.35); r.c.state.heading = 0.3 - 0.6 * i; r.c.mood('wow'); r.c.peep(0.4); r.c.hop(i ? 0.8 : 0.6, T2.POP); });
  if (was === 'hid') { N.owl.show = 1; N.owl.rise = 0; N.ow.hop(0.4, T2.POP); N.ow.mood('wow'); snd.owl(); }
  N.sh.v += 9; sfx.pop(); squeak(); fx.spark(v1.set(OPEN.x, 0.4, OPEN.z), '#ffffff', 18, 0.25, 2.0); fx.spark(v1, '#ffe9a8', 10, 0.2, 1.6);
  core('find', who === 'gogo' ? 'gogo' : 'rabbit', () => N.rb[0].c.head(v3)); N.nameT = T.NAME_AFTER;
  R.started = true; R.sneakIn = Math.max(R.sneakIn, T2.R1_AFTER);                              // 1판 동물들은 조금 뒤에 나오기 시작한다(새 것이 먼저)
  if (who === 'gogo') { R.shown = true; G.handIn = T.HAND_AFTER; } R.demo = false;
  run(async tok => { gogo.lookAt(OPEN); if (gogo.acts.flinch) gogo.act('flinch', { mood: 'wow' }); else gogo.setMood('wow', 0.6); C.say('wow'); G.flinch = 0.35; await brain.wait(tok, 0.55); gogo.setMood('joy', 1.1); C.say('joy'); await brain.wait(tok, 0.7); });
}
/** 해 보이기(2판): 첫 번은 토끼 발자국을 끝까지 따라가 "Follow!" → 통나무 → 찾는다. 두 번째부터는 조금 따라가다 멈추고 돌아본다. 토끼가 숨어 있지 않으면 false(1판처럼). */
function demo2(n) {
  if (!(N.st === 'hid' || N.st === 'sneak') || !N.tr.n || N.tr.fading) return false;
  const short = n > 0; R.shown = false; R.demo = true; L.by = 'gogo'; FF.on = false;
  run(async tok => {
    const p = N.tr.pts[0]; L.tx = p.x; L.tz = p.z; L.ty = 0; gogo.setMood('wow', 0.8); C.say('hm');
    await brain.until(tok, () => Math.hypot(L.x - p.x, L.z - p.z) < 0.3, 1.5); await brain.wait(tok, T.BEAT);
    N.trace = { u: 0, by: 'gogo', ...(short ? { stop: Math.min(T.PEEK_U, N.tr.len * 0.4), quiet: true } : {}) };
    if (short) { await brain.until(tok, () => !N.trace, 4); peekBack(); return; }
    if (gogo.acts.beckon) gogo.act('beckon', { mood: 'smile' }); await brain.until(tok, () => N.st !== 'hid' && N.st !== 'sneak', 9); R.demo = false;
  });
  return true;
}
/** 토끼 발자국을 따라가는 빛(아이가 발자국을 눌렀을 때 · 해 보이기 · 고고가 제 손으로). 끝에 닿으면 통나무 입구를 비춘다. */
function trace2(dt) {
  const tc = N.trace; if (!tc) return; if (N.st !== 'hid' && N.st !== 'sneak') { N.trace = null; return; }
  tc.u += T.TRACE * dt; if (tc.stop != null && tc.u >= tc.stop) { N.trace = null; return; } L.by = tc.by; L.ty = 0;
  const end = N.st === 'hid' ? N.tr.len : Math.min(N.tr.len, N.wu);
  if (tc.u < end) { alongTrail({ pts: N.tr.path }, tc.u, v1); L.tx = v1.x; L.tz = v1.z; } else if (N.st === 'hid') { L.tx = OPEN.x; L.tz = OPEN.z; } else { L.tx = N.wpos.x; L.tz = N.wpos.z; }
}
/** 발자국 줄을 따라가는 빛 — 빛 가운데가 지나간 자국이 세 자국을 넘으면 "Follow!"(2판에서는 1판 동물의 발자국도). 다시 해 보이기는 세지 않는다. */
function follow2() {
  if (L.by === 'gogo' && !R.trace && !N.trace) return;                                          // 고고의 빛은 발자국을 따라갈 때만 센다(자국으로 다가가는 길 · 머문 빛은 세지 않는다)
  const lists = [[N.tr, 'rabbit']]; for (const a of AL) if (a.state === 'hid' || a.state === 'sneak') lists.push([a.trail, a.k]);
  for (const [tr] of lists) {
    if (!tr.n || tr.fading) continue; let f = FOL.get(tr.pts); if (!f) FOL.set(tr.pts, f = { hit: new Set(), said: false }); if (f.said) continue;
    let last = -1; for (let i = 0; i < tr.n; i++) { const p = tr.pts[i]; if (Math.hypot(L.x - p.x, L.z - p.z) <= T2.FOL_PAD && Math.hypot(L.tx - p.x, L.tz - p.z) <= T2.FOL_PAD + T2.FOL_AHEAD) { f.hit.add(i); last = i; } }      // 가려는 곳도 그 자국 가까이(멀리 가는 길에 스쳐 지나간 빛은 따라간 것이 아니다)
    if (f.hit.size > T2.FOL_N && last >= 0) { f.said = true; N.follows++; const p = tr.pts[last], h = V(p.x, 0.35, p.z); core('follow', L.by === 'gogo' ? 'gogo' : 'light', h); fx.spark(h, '#fff3c4', 8, 0.18, 1.1); sfx.ping(1.4); if (L.by === 'kid') did2('follow'); }
  }
}
function sense2() {
  if (!L.by || L.y > 0.8) return; const quiet = (N.trace && N.trace.quiet) || (R.trace && R.trace.stop != null);
  if (!quiet) follow2();
  if (quiet) return; const at = (p, r) => Math.hypot(L.x - p.x, L.z - p.z) <= r && Math.hypot(L.tx - p.x, L.tz - p.z) <= r + 0.3;      // 빛이 그곳으로 가서 머무는 것(지나가는 빛은 찾지 않는다)
  if (N.st === 'hid' && at(OPEN, D.FOUND_PAD + 0.1)) found2(L.by); else if (N.st === 'sneak' && at(N.wpos, D.FOUND_PAD * 0.7)) found2(L.by);
}
/** 누른 것(2판): 나와 있는 토끼 → 손을 든다 "Here!" · 아기 부엉이 → 날개를 든다(소리만) · 통나무 → 들썩. */
function tap2(h) {
  if (h.id === 'rbig' || h.id === 'rsmall') { const r = N.rb[h.id === 'rbig' ? 0 : 1]; raise(r, 'kid'); r.c.hop(0.25, 0.3); }
  else if (h.id === 'owlet') { N.owl.raiseT = T2.HERE_HOLD; N.ow.flap(0.5); snd.owl(); } else if (h.id === 'log') { N.sh.v += 5; sfx.tick(); }
}
/** 발자국 가까이를 눌렀나 → 그 자국(빛이 그 줄을 따라가기 시작할 곳). */
function near2(x, z) {
  const tr = N.tr; if (!(N.st === 'hid' || N.st === 'sneak') || tr.fading) return null; let best = null, bd = 0.42;
  for (let i = 0; i < tr.n; i++) { const p = tr.pts[i], d = Math.hypot(x - p.x, z - p.z); if (d < bd) { bd = d; best = p; } }
  return best ? { x: best.x, z: best.z, u: best.u } : null;
}
/** 부탁(2판)이 시작됐다: "Follow!" 인데 따라갈 새 발자국이 없으면 토끼가 새로 숨으러 간다. */
function begin2(ask) {
  if (!asks2.includes(ask)) return; N.did = ''; N.didT = 0;
  if (ask.k === 'follow') { const f = FOL.get(N.tr.pts), fresh = (N.st === 'hid' || N.st === 'sneak') && N.tr.n && !N.tr.fading && !(f && f.said); if (fresh) return;
    if (N.st === 'hid' || N.st === 'sneak') { N.si = (N.si + 1) % T2.STARTS.length; sneak2(T2.STARTS[N.si]); } else if (N.st !== 'leave') leave2(); }
}
/** 고고가 그 낱말을 몸으로: follow = 따라오라는 손짓(beckon)을 하며 발자국을 본다 · here = 팔을 높이 뻗으며 통나무(토끼)를 본다. */
function mime2(word, on) {
  G.mime = on ? word : null; R.mimeLook = null; if (s.act && s.act.name === 'beckon') s.act = null; if (!on) return;
  R.mimeLook = word === 'follow' ? (ring2() || where2()) : where2(); gogo.setMood('wow', 1.2); if (!brain.busy) gogo.act(word === 'follow' ? 'beckon' : 'reachHigh', { mood: 'smile' });
}
/** 고고가 제 손으로(부탁을 못 들어줬을 때): 발자국을 따라가 찾는다 · 통나무를 비춘다 — 나와 있으면 큰 토끼가 스스로 손을 든다. 틀렸다는 표시 없음. */
function self2(ask) {
  mime2(ask.k, false); L.by = 'gogo'; FF.on = false;
  if (N.st !== 'hid' && N.st !== 'sneak') { if (ask.k === 'here' && N.st === 'out') raise(N.rb[0], 'self'); return; }
  if (ask.k === 'follow' && N.tr.n) N.trace = { u: 0, by: 'gogo' }; else { L.tx = OPEN.x; L.tz = OPEN.z; L.ty = 0; }
  run(async tok => { gogo.setMood('smile', 1); C.say('giggle'); await brain.wait(tok, 0.6); });
}
function step2(dt) {
  N.t += dt; if (N.didT > 0 && (N.didT -= dt) <= 0) N.did = ''; sense2();
  const tr = N.tr, held = C.req.active && C.req.now && C.req.now.thing === 'rabbit';
  if (N.st === 'hid') { if ((N.rIn -= dt) <= 0) { N.rIn = T2.RUSTLE; N.sh.v += 4; snd.rustle(); N.blink = 0.3; fx.spark(v1.set(OPEN.x, 0.6, OPEN.z), '#ffffff', 4, 0.3, 0.8, { life: [0.3, 0.6] }); }
    if ((N.gIn -= dt) <= 0) { N.gIn = T2.GLINT; lw(-0.4 + 0.8 * rnd(), 0, 2 * T2.LOG_R + 0.12, v1); fx.spark(v1, '#ffffff', 3, 0.1, 0.5, { life: [0.4, 0.8] }); } }       // 새 것: 눈 얹은 통나무가 반짝 · 들썩
  else if (N.st === 'sneak') { N.wu += T2.SNEAK * dt; alongTrail({ pts: tr.path }, N.wu, N.wpos); while (tr.n < tr.pts.length && tr.pts[tr.n].u <= N.wu) stamp2(); if (N.wu >= tr.len) { while (tr.n < tr.pts.length) stamp2(); N.st = 'hid'; N.t = 0; N.rIn = 0.3; } }
  else if (N.st === 'pop') { if (N.t >= T2.POP) { N.st = 'out'; N.t = 0; for (const r of N.rb) { r.c.mood('joy'); r.c.squash(0.25); } fx.spark(v1.set(OPEN.x, 0.08, OPEN.z), '#ffffff', 8, 0.2, 1.1); } }
  else if (N.st === 'out') {
    if (N.here === 0 && N.t >= T2.HERE_AT) { N.here = 1; raise(N.rb[0], 'found'); }
    if (N.here === 1 && N.t >= T2.HERE_AT + T2.HERE_GAP) { N.here = 2; N.rb[1].raiseT = T2.HERE_HOLD; N.rb[1].c.peep(0.3); squeak(); if (N.owl.vis > 0.3) { N.owl.raiseT = T2.HERE_HOLD; snd.owl(); } }
    for (const r of N.rb) if ((r.hopIn -= dt) <= 0) { r.hopIn = 2.2 + r.kind.length * 0.3; r.c.hop(r.kind === 'small' ? 0.35 : 0.2, 0.32); }
    if (N.t >= T2.OUT_SEC && !held) leave2();
  } else if (N.st === 'leave') { if (N.t >= T2.LEAVE) { N.si = (N.si + 1) % T2.STARTS.length; sneak2(T2.STARTS[N.si]); } }
  if (N.nameT > 0 && (N.nameT -= dt) <= 0 && (N.st === 'pop' || N.st === 'out')) C.name('rabbit', () => N.rb[0].c.head(v3));
  // 토끼 둘: 보이는 몫(용수철) · 자리 · 손 들기(뼈대 없는 조각 — 다음 장면에 저절로 되돌아온다)
  for (const r of N.rb) { const c = r.c, st = c.state; r.visV += (150 * (r.show - r.vis) - 17 * r.visV) * dt; r.vis = clamp(r.vis + r.visV * dt, 0, 1.25); c.root.visible = r.vis > 0.03; st.size = T2.SIZE[r.kind] * Math.max(0.001, r.vis);
    if (N.st === 'pop') r.pos.lerpVectors(r.from, r.to, clamp(N.t / T2.POP, 0, 1)); st.pos.x = r.pos.x; st.pos.z = r.pos.z; st.y = 0; if (!c.root.visible) continue;
    if (N.st === 'out') { st.heading += wrap(Math.atan2(camera.position.x - r.pos.x, camera.position.z - r.pos.z) * 0.5 - st.heading) * Math.min(1, 5 * dt); c.lookAt(camera.position); } c.setGait('idle'); st.v = 0; c.update(dt);      // 나와 있을 때는 아이(화면) 쪽을 본다
    r.raiseT = Math.max(0, r.raiseT - dt); r.raise += ((r.raiseT > 0 ? 1 : 0) - r.raise) * Math.min(1, 12 * dt); if (r.raise > 0.01 && c.parts.armR) { c.parts.armR.rotation.x = -2.8 * r.raise; c.parts.armR.rotation.z = -0.35 * r.raise; } }
  // 아기 부엉이: 옹이 구멍에서 쏙 올라와 앉는다
  const o = N.owl, ow = N.ow; o.visV += (150 * (o.show - o.vis) - 17 * o.visV) * dt; o.vis = clamp(o.vis + o.visV * dt, 0, 1.25); o.rise += (o.show - o.rise) * Math.min(1, 7 * dt); ow.root.visible = o.vis > 0.03; ow.state.size = T2.OWL_SIZE * Math.max(0.001, o.vis);
  ow.state.pos.x = KNOT.x; ow.state.pos.z = KNOT.z; ow.state.y = KNOT.y - 0.3 + 0.3 * o.rise; ow.state.heading = 0.2;
  if (ow.root.visible) { ow.lookAt(L.by ? v1.set(L.x, 0.3, L.z) : null); ow.update(dt); o.raiseT = Math.max(0, o.raiseT - dt); o.raise += ((o.raiseT > 0 ? 1 : 0) - o.raise) * Math.min(1, 12 * dt); if (o.raise > 0.01 && ow.parts.wingR) ow.parts.wingR.rotation.z = -1.9 * o.raise; }
  // 크고 작은 발자국
  if (tr.fading) { tr.fade -= dt / 1.4; if (tr.fade <= 0) { tr.fade = 0; tr.n = 0; tr.fading = false; tr.pts = []; tr.path = []; tr.len = 0; } }
  let nb = 0, ns = 0; for (let i = 0; i < tr.n; i++) { const p = tr.pts[i]; p.age += dt; const k = T2.PRINT[p.kind] * tr.fade * (1 + 0.7 * Math.exp(-11 * p.age)); mat4.compose(v1.set(p.x, 0.012, p.z), quat.setFromEuler(eul.set(0, p.yaw, 0)), scl.set(k, 1, k)); if (p.kind === 'big') N.mb.setMatrixAt(nb++, mat4); else N.ms.setMatrixAt(ns++, mat4); }
  N.mb.count = nb; N.ms.count = ns; N.mb.instanceMatrix.needsUpdate = true; N.ms.instanceMatrix.needsUpdate = true;
  // 통나무가 들썩(용수철) · 숨은 것의 눈
  const q = N.sh; q.v += (-150 * q.x - 9 * q.v) * dt; q.x += q.v * dt; N.log.rotation.z = q.x * 0.06; N.log.scale.set(1 + q.x * 0.05, 1 - q.x * 0.05, 1 + q.x * 0.05); N.blink -= dt;
  const on = N.st === 'hid'; N.eyes.forEach((e, i) => { e.m.visible = on; if (!on) return; const w = e.k * (i < 4 ? 1 : 0.9), shut = N.blink > 0 && i < 4 || (i >= 4 && Math.sin(R.clock * 0.9) > 0.97); e.m.position.copy(e.p); e.m.position.x += q.x * 0.02; e.m.scale.set(w, shut ? 0.12 * w : w * (0.9 + 0.1 * Math.sin(R.clock * 9 + i)), w); });
}

// ───────────────────────── 시작 ─────────────────────────
if (!N) hideAt(AN[KIND[0]], 'bushL', DEF[KIND[0]].start);                                      // 이미 벌어진 일: 빛 속에 발자국 한 줄 · 덤불에서 눈 두 개
else { hide2(T2.STARTS[0]); L.x = L.tx = T2.LIGHT0[0]; L.z = L.tz = T2.LIGHT0[1]; }               // 2판: 통나무로 이어지는 크고 작은 발자국 · 입구에서 눈 네 개(1판 동물들은 토끼를 찾은 뒤에 나온다)
stepLight(0.001); stepPrints(0.001); if (N) step2(0.001);
// 세로 화면에서는 더 위에서 내려다본다(마당이 다 들어오게)
const fit = () => stage.view(innerWidth < innerHeight ? T.CAM_TALL : T.CAM, 5, true); stage.st.onResize = fit; fit();
C.start(play);
