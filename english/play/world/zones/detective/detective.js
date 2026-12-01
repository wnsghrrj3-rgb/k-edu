/* 꼬마 탐정 마을 · D1 「어디 숨었지?」(In · On · Under) — 네 구역 설계 v1 부록 B-D1 · 자료 data/zones.js 의 acts.D1 (묶음 7-1). 주인공은 몬스터 고고.
 * 장소: 고고의 다락방 · 비 오는 오후(둥근 창에 빗줄기 · 방 안은 노란 등불). 방 안 정면 — 침대 · 장난감 상자 · 탁자가 나란히, 그 뒤에 서랍장과 커튼 달린 둥근 창.
 * 놀이(찾기): 태엽 장난감 쥐가 계속 달아나 숨는다. 숨는 곳은 다섯(자료 asks 의 want — box.in · bed.under · bed.on · table.on · table.under).
 *   숨은 곳에는 단서가 보인다 — 꼬리가 삐져나오거나(밑) · 상자가 들썩이거나(안) · 이불이 불룩하거나 · 찻잔이 덜그럭(위). 자료 T.CLUE_AFTER 뒤부터 T.WIGGLE_EVERY 마다.
 * 누르기 한 번: 상자 → 뚜껑이 열린다("In!" — 안에서 쥐가 튀어나오는 순간) · 침대 → 이불이 들린다("Under!" / "On!") · 탁자 → 등불이 환해지고 찻잔이 걷는다("On!") / 식탁보가 들린다("Under!").
 *   침대 · 탁자는 위쪽 반을 누르면 위, 아래쪽 반을 누르면 밑. 쥐가 그 가구에 있으면(달려 들어가는 중이어도) 어디를 눌러도 그 자리를 찾아 준다. 찾으면 쥐는 다음 곳으로 달아난다.
 *   비어 있으면 그 가구의 이름("Box" · "Bed" · "Table")이 뜨고 고고가 같이 들여다본다(틀렸다는 표시 없음). 서랍에서는 양말이 튀어나온다("In!").
 * 첫 손길(engine/first.js): 쥐가 방을 뱅뱅 돌다 상자로 쏙 → 고고가 뚜껑을 연다 "In!" → 쥐가 침대 밑으로, 고고가 그쪽을 가리키며 까치발 → 빛 고리는 쥐가 숨은(숨으러 가는) 곳.
 * 고고: 쥐를 눈으로 좇는다 · 빈 데를 열면 같이 들여다본다 · 찾으면 두 팔 번쩍 → 따라가다 미끄러진다 · 세 번 찾으면 제가 이불 속에 숨는다(더듬이만) · 가만두면 숨은 곳을 가리키거나 침대 밑을 보다 머리를 쿵.
 * 낱말 · 부탁 · 수치(RUN · CLUE_AFTER · WIGGLE_EVERY · HIDE_SPOTS)는 자료에서만 읽는다. 자료에 없는 수치는 아래 T. 소리는 전부 합성(임시).
 * 부탁("Under the bed!" …): 묶음 8-1 부터 껍데기(engine/act.js)가 쉴 때 조른다 — play.askSt 의 read('open') = 아이가 방금(T2.DID_SEC 안에) 누른 곳(box.in · bed.under …).
 *   못 들어주면 고고가 걸어가 제 손으로 열고 킥킥 웃는다. 마지막으로 연 곳(open)은 전처럼 summary 에.
 * 2판(학습설계 v1 · 자료 data/learn.js 의 acts.D1.r2 — 판이 2 일 때만 만들고 받는다 · assets/detective_r2.glb): 「옷장과 큰 화분」이 와 있다.
 *   화분(왼쪽 앞): 쥐가 화분 뒤에도 숨는다 — 꼬리가 화분 옆으로 삐져나오고 잎이 바스락. 누르면 잎이 벌어지고 화분이 기울며 "Behind!".
 *   옷장(왼쪽 뒤 벽): 누르면 문이 활짝 열린다 "Open!"(쥐가 안에 있었으면 튀어나온다) — 열린 채로 있다가 한 번 더 누르면 닫힌다 "Close!".
 *   첫 손길: 쥐가 깔개를 돌다 화분 뒤로 쏙 → 고고가 화분 뒤를 들여다본다 "Behind!" → 쥐가 옷장 속으로 → 빛 고리는 옷장 → 누르면 "Open!".
 *   새 부탁(자료 r2.asks — 셋 다 상자): "Behind the box!" = 조르는 순간 쥐가 상자 뒤로 숨는다 → 상자를 누르면 찾는다(did=behind.box) ·
 *     "Open the box!" = 상자를 연다(did=open.box · 닫혀 있을 때만) · "Close the box!" = 고고가 뚜껑을 열어 둔 채 조른다 → 상자를 누르면 닫힌다(did=close.box).
 *   1판의 놀이 · 낱말 · 발견 거리 · 숨는 곳 다섯은 그대로 다 된다(숨는 차례의 첫 바퀴에 화분 · 옷장이 앞에 붙는다).
 * 자동 확인 명령: hide:자리(box · bed.under · bed.on · table.on · table.under · 2판 plant.behind · wardrobe.in · box.behind) · open:자리(위 + drawer · curtain) · find(쥐가 숨은 곳을 연다) · findGogo ·
 *   press:이름(box · bed · bedTop · table · tableUnder · drawer · curtain · mouse · gogo · 2판 plant · wardrobe) · ask:번호(0~4 자료의 물건 부탁 · 2판 5~7) */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createAct } from '../../engine/act.js?v=81';
import { clamp } from '../../engine/stage.js';
import { sfx, tone, hiss } from '../../engine/sound.js';

// ───────────────────────── 수치(자료에 없어 여기 둔 것 — 준호가 만져 보고 바꾼다) ─────────────────────────
const T = {
  CAM: { AIM: [0, 1.5, 0], TILT: 9, FOV: 30, HALF_W: 3.95, MIN_DIST: 8 }, CAM_TALL: { AIM: [0, 2.0, 0], TILT: 9, HALF_W: 3.5 },   // 구도(가로 · 세로)
  SKY: ['#6f4c33', '#e9d2a6', '#a8804f'], HEMI: ['#ffe2b4', '#8c6a48', 0.6], SUN: { color: '#ffd9a4', power: 1.7, pos: [3.5, 7, 6], box: [-6, 6, 6, -4] }, EXPOSURE: 1.0,   // 공기 색은 자료 look(#e9d2a6)
  LAMP: [14, 9, 8], LAMP_ON: 1.8,                      // 등불(점 빛 하나): 평소 세기 · 탁자를 눌렀을 때 더해지는 세기 · 닿는 거리 / 환한 채로 있는 초
  HOME: [-0.86, -0.25, 0], BOUNDS: { X: 3.5, Z0: -0.25, Z1: 1.7 },
  BED: [-2.25, -0.75], BOX: [0, -0.6], TABLE: [2.3, -0.75], DRESSER: [1.03, -1.82], WIN: [0, 2.6, -2.17, 0.66],   // 가구 자리(tools/make_detective.py 와 같다)
  STAND: { box: [-0.86, -0.25], bed: [-0.95, -0.2], table: [1.3, -0.2] }, TURN_MAX: 1.35,      // 고고가 그 가구를 열 때 서는 곳
  INTRO: 1.3, DIVE: 0.35, POP: 0.42, ENTER: 0.36,      // 처음에 뱅뱅 도는 초 · 상자로 달려가는 초 · 튀어나오는 초 · 숨을 곳으로 쏙 들어가는 초
  LEGS_AFTER: 5.5, LEG_H: 0.26, BOX_WALK: 0.55,        // 쥐가 든 상자를 이만큼 안 열면 다리가 돋는다 · 다리 길이 · 걷는 빠르기
  CUP_WALK: 1.25, DOOR_HOLD: 1.3, PEND: 3,             // 찻잔이 걸어가는 초 · 연 것이 열려 있는 초 · 달려오는 쥐를 기다려 주는 초
  FINDS_HIDE: 3, GOGO_WAIT: { finds: 9, thunder: 3.2 }, // 아이가 이만큼 찾으면 고고가 숨는다 · 못 찾으면 이만큼 뒤에 스스로 나온다
  BEAT: 0.3, REACH: 0.35, HAND: 2.6, IDLE: 9,          // 해 보이기: 뜸 · 손을 뻗는 초 · 가리키고 있는 초 / 가만두면 고고가 혼자 노는 때
  BOLT_IN: 0.35, RAIN: 22, SEED: 7,
};
// 2판의 수치(자료에 없어 여기 둔 것). DID_SEC 는 1판 부탁에도 쓴다(아이가 방금 누른 곳을 이만큼 기억한다).
const T2 = { WARD: [-1.45, -1.9], PLANT: [-2.65, 0.5], DOOR_OPEN: 1.9,             // 옷장 · 화분 자리(tools/make_detective_r2.py 의 크기와 맞춘다) · 옷장 문이 열리는 각(라디안)
  STAND: { plant: [-1.55, 0.1], wardrobe: [-0.95, -0.22] },                         // 고고가 그것을 열 때 서는 곳
  ORDER: ['plant.behind', 'wardrobe.in', 'box.in', 'bed.under', 'table.on', 'bed.on', 'table.under'],   // 2판에서 달아나는 차례의 첫 바퀴(새 것 둘이 먼저)
  GLINT: 2.6, DID_SEC: 2, STAY: 1e9 };                                              // 새 것을 아직 안 만졌으면 이만큼마다 반짝 · 방금 한 일을 기억하는 초 · 「열린 채로」의 표시

const C = await createAct('D1', { cam: T.CAM, sky: T.SKY, hemi: T.HEMI, sun: T.SUN, exposure: T.EXPOSURE, home: T.HOME, bounds: T.BOUNDS, game: 'detective-hide', sparks: 220, onLand: h => landed(h),
  bed: { bell: false, now: 'rain', layers: { rain: (dt, w, mem) => { if ((mem.t -= dt) <= 0) { hiss(0.5, { g: 0.018 * w, f: 3200, q: 0.5, bus: true }); mem.t = 0.33; } } } } });
const { scene, stage, gogo, s, brain, seen, fx, first } = C, A = C.A, V = (x, y, z) => new THREE.Vector3(x, y, z);

// ───────────────────────── 모형 ─────────────────────────
const glb = await new GLTFLoader().loadAsync(new URL('../../assets/detective.glb?v=1', import.meta.url).href), ob = {};
scene.add(glb.scene); glb.scene.traverse(o => { ob[o.name] = o; if (o.isMesh) { o.receiveShadow = true; o.castShadow = /^(bed|blanket|box|table|cloth|dresser|drawer|mouse|cup|lamp$|sock|dust)/.test(o.name); } });
ob.shell.material = ob.shell.material.clone(); ob.shell.material.side = THREE.FrontSide;                       // 방 껍데기는 안쪽만(세로 화면에서 카메라가 지붕 밖에 있어도 안이 보인다)
for (const n of ['curtainL', 'curtainR', 'clothSkirt']) { ob[n].material = ob[n].material.clone(); ob[n].material.side = THREE.DoubleSide; }
ob.glass.material = ob.glass.material.clone(); ob.glass.material.emissive = new THREE.Color('#cfe2f2'); ob.glass.material.emissiveIntensity = 0.12;
ob.lampBulb.material = new THREE.MeshBasicMaterial({ color: '#fff3bf' }); ob.table.material = ob.table.material.clone(); ob.table.material.emissive = new THREE.Color('#ffc766'); ob.table.material.emissiveIntensity = 0;
const lampLight = new THREE.PointLight('#ffcf85', T.LAMP[0], T.LAMP[2], 1.6); ob.lamp.add(lampLight); lampLight.position.set(0, -0.86, 0);
// 전구의 빛 번짐(그림 한 장 — 투명한 것은 이것 하나)
const glowC = document.createElement('canvas'); glowC.width = glowC.height = 64; { const x = glowC.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,236,170,.9)'); g.addColorStop(0.4, 'rgba(255,214,120,.35)'); g.addColorStop(1, 'rgba(255,200,90,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(glowC), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); glow.position.set(0, -0.86, 0); glow.scale.setScalar(0.9); ob.lamp.add(glow);
for (const n of ['sock', 'dust']) scene.attach(ob[n]); ob.sock.scale.setScalar(0.001); ob.dust.scale.setScalar(0.001); ob.gogoAnt.scale.setScalar(0.001); ob.lump.scale.setScalar(0.001);
for (const n of ['boxLegsA', 'boxLegsB']) ob[n].visible = false;
const drawerZ = ob.drawer.position.z, cupHome = ob.cup.position.clone();
// 빗줄기: 창 유리 앞에서 비스듬히 흘러내리는 가는 줄(한 번에 그리는 무리 하나)
const rain = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.014, 0.2), new THREE.MeshBasicMaterial({ color: '#eef5fb' }), T.RAIN), rainP = Array.from({ length: T.RAIN }, (_, i) => ({ x: ((i * 0.618) % 1) * 2 - 1, y: ((i * 0.381) % 1) * 2 - 1, v: 1.3 + (i % 5) * 0.22 })), rainM = new THREE.Matrix4();
rain.frustumCulled = false; scene.add(rain);

// ───────────────────────── 2판: 옷장과 큰 화분(판이 2 일 때만 받는다) ─────────────────────────
let N = null;
if (C.round >= 2 && C.R2) {
  const g2 = await new GLTFLoader().loadAsync(new URL('../../assets/detective_r2.glb?v=1', import.meta.url).href), q = {};
  g2.scene.traverse(o => { q[o.name] = o; if (o.isMesh) { o.castShadow = o.name === 'wardrobe' || o.name === 'plant' || o.name === 'plantLeaves'; o.receiveShadow = true; } });
  q.wardrobe.position.set(T2.WARD[0], 0, T2.WARD[1]); q.plant.position.set(T2.PLANT[0], 0, T2.PLANT[1]); q.plant.rotation.y = 0.35; scene.add(q.wardrobe, q.plant);
  ob.wardrobe = q.wardrobe; ob.plant = q.plant;                                                  // 눌렀을 때 납작해졌다 펴지기(SQ)가 이름으로 집는다
  N = { wardL: q.wardL, wardR: q.wardR, clothes: q.clothes, leaves: q.plantLeaves, leaf: 0, leafV: 0, part: 0, tilt: 0, tiltV: 0, clothV: 0, cloth: 0, lidStay: false, glint: 1.2, used: { wardrobe: 0, plant: 0 } };
}

// ───────────────────────── 상태 ─────────────────────────
// 숨는 곳 다섯 = 자료의 부탁이 바라는 상태(open=bed.under …). 낱말(in · on · under)과 가구(box · bed · table)도 자료에서 온다.
const SP = {}; for (const a of A.asks) SP[a.want.split('=')[1]] = { furn: a.thing, word: a.words[0] };
const ORDER = ['box.in', 'bed.under', 'table.on', 'bed.on', 'table.under'].filter(k => SP[k]);                 // 달아나는 차례의 첫 바퀴(In → Under → On → On → Under — 누르기만으로 세 낱말이 다 돈다)
if (ORDER.length !== C.T.HIDE_SPOTS) C.errors.push('숨는 곳의 수가 자료와 다르다: ' + ORDER.length);
const DOOR_OF = { 'box.in': 'lid', 'bed.on': 'top', 'bed.under': 'skirt', 'table.under': 'cloth', drawer: 'drawer', curtain: 'curtain' };
const D = {}; for (const k of ['lid', 'top', 'skirt', 'cloth', 'drawer', 'curtain']) D[k] = { x: 0, v: 0, to: 0, hold: 0 };   // 열리는 것들(0 닫힘 ~ 1 열림 · 용수철)
const SQ = {}; for (const k of ['box', 'bed', 'table', 'dresser']) SQ[k] = { x: 0, v: 0 };                                     // 눌렸을 때 납작해졌다 펴지기
const HOP_IN = { 'box.in': 1, 'bed.on': 1, 'table.on': 1 };      // 폴짝 뛰어 들어가는 곳(나머지는 바닥으로 스르르)
// 2판: 숨는 곳 둘(화분 뒤 · 옷장 안)과 부탁에만 쓰는 상자 뒤 — 낱말은 자료 r2.words 의 이름(behind · open). 옷장 문 · 고고가 서는 곳도 더한다.
if (N) { const r2w = new Set(C.R2.words.map(x => x.w)), add = (id, furn, word) => { if (r2w.has(word)) SP[id] = { furn, word }; else C.errors.push('2판 낱말이 자료에 없다: ' + word); };
  add('plant.behind', 'plant', 'behind'); add('wardrobe.in', 'wardrobe', 'open'); add('box.behind', 'box', 'behind');
  DOOR_OF['wardrobe.in'] = 'ward'; D.ward = { x: 0, v: 0, to: 0, hold: 0 }; SQ.plant = { x: 0, v: 0 }; SQ.wardrobe = { x: 0, v: 0 }; HOP_IN['wardrobe.in'] = 1; Object.assign(T.STAND, T2.STAND); }
const ORD = N ? T2.ORDER.filter(k => SP[k]) : ORDER;                                                                           // 달아나는 차례(1판이면 ORDER 그대로)
const M = { state: 'circle', spot: ORD[0], from: null, t: 0, pos: V(-0.25, 0, 1.5), a: V(0, 0, 0), b: V(0, 0, 0), yaw: 0, ang: 0, dur: 1, wig: 0, tail: 0, tailV: 0, scale: 1, vis: true, clue: 0, tailUp: 0, hop: 0, hopV: 0, idx: 0 };
const B = { x: T.BOX[0], z: T.BOX[1], y: 0, vy: 0, legs: 0, legsV: 0, legsOn: false, home: false, ph: 0, wp: 0, tilt: 0 };   // 상자(다리가 돋으면 걸어 다닌다)
const G = { hid: false, plan: null, cause: null, t: 0, ant: 0, antV: 0, shake: 0 };                                          // 고고가 이불 속에 숨기
const R = { clock: 0, idle: 0, idleN: 0, finds: 0, open: '', pend: null, shown: false, lastBy: {}, lamp: 0, lampK: 0, lampA: 0, lampV: 0, bolt: -1, flash: -1, lump: 0, lumpV: 0, lumpX: 0, lumpXV: 0,
  cup: { x: 0, y: 0, vy: 0, t: -1 }, sock: { st: 'in', t: 0, a: V(0, 0, 0) }, dust: { st: 'in', t: 0, a: V(0, 0, 0), b: V(0, 0, 0) }, glance: 0, seed: T.SEED,
  didOpen: '', didT: 0, did: '', didT2: 0 };      // 부탁이 읽는 「아이가 방금 한 일」: 누른 곳(1판 부탁 open=…) · 2판의 한 일(did=behind.box · open.box · close.box) — T2.DID_SEC 뒤에 비운다
const rnd = () => (R.seed = (R.seed * 1664525 + 1013904223) >>> 0) / 4294967296;
const v1 = V(0, 0, 0), v2 = V(0, 0, 0), v3 = V(0, 0, 0), ease = k => k * k * (3 - 2 * k), furnOf = id => (SP[id] ? SP[id].furn : id);
const hemi0 = stage.hemi.intensity;
/** 고고가 그 점을 보려고 돌아설 각 — 아이에게 등을 보이지 않게 옆모습까지만 돈다. */
const turnTo = p => clamp(Math.atan2(p.x - s.pos.x, p.z - s.pos.z), -T.TURN_MAX, T.TURN_MAX);

// ── 자리들
const boxAt = (out, dy = 0) => out.set(B.x, B.y + T.LEG_H * B.legs + dy, B.z);
/** 쥐가 그 자리에 숨어 있을 때의 자리(k = 단서가 나온 정도 0~1 — 밑에 숨었을 때 꼬리가 삐져나오게 뒤로 물러난다). */
function hidAt(id, out, k = 0) {
  if (id === 'box.in') return boxAt(out, 0.22);
  if (id === 'bed.under') return out.set(T.BED[0] + 0.35, 0, T.BED[1] + 0.02 + 0.33 * k);
  if (id === 'bed.on') return out.set(T.BED[0] + 0.35 + R.lumpX, 0.62, T.BED[1]);
  if (id === 'table.on') { ob.cup.getWorldPosition(out); out.y += 0.05; out.z -= 0.1; return out; }
  if (id === 'plant.behind') return out.set(T2.PLANT[0] + 0.02 + 0.12 * k, 0, T2.PLANT[1] - 0.42);      // 2판: 화분 뒤(꼬리가 오른쪽으로 삐져나온다)
  if (id === 'wardrobe.in') return out.set(T2.WARD[0], 0.16, T2.WARD[1]);                                 // 2판: 옷장 안 바닥
  if (id === 'box.behind') return out.set(B.x + 0.22 + 0.1 * k, 0, B.z - 0.62);                           // 2판(부탁): 상자 뒤
  return out.set(T.TABLE[0], 0, T.TABLE[1] - 0.05 + 0.33 * k);
}
/** 그 자리 앞의 마룻바닥(쥐가 달려와서 들어가고, 튀어나와 내려앉는 곳). */
function frontAt(id, out) {
  if (id === 'box.in') return out.set(B.x + 0.05, 0, B.z + 0.75);
  if (id === 'bed.under') return out.set(T.BED[0] + 0.35, 0, T.BED[1] + 1.0);
  if (id === 'bed.on') return out.set(T.BED[0] + 0.6, 0, T.BED[1] + 1.05);
  if (id === 'table.on') return out.set(T.TABLE[0] - 0.4, 0, T.TABLE[1] + 1.0);
  if (id === 'plant.behind') return out.set(T2.PLANT[0] + 0.6, 0, T2.PLANT[1] + 0.1);
  if (id === 'wardrobe.in') return out.set(T2.WARD[0] + 0.62, 0, T2.WARD[1] + 0.62);
  if (id === 'box.behind') return out.set(B.x + 0.78, 0, B.z - 0.25);
  return out.set(T.TABLE[0], 0, T.TABLE[1] + 0.95);
}
/** 그 자리를 가리키는 점(빛 고리 · 낱말이 뜨는 곳 · 고고가 보는 곳). */
function spotAt(id, out = V(0, 0, 0)) {
  if (id === 'box.in' || id === 'box') return boxAt(out, 0.5);
  if (id === 'bed.under') return out.set(T.BED[0] + 0.35, 0.3, T.BED[1] + 0.58);
  if (id === 'bed.on') return out.set(T.BED[0] + 0.35, 0.82, T.BED[1]);
  if (id === 'table.on') { ob.cup.getWorldPosition(out); out.y += 0.16; return out; }
  if (id === 'table.under') return out.set(T.TABLE[0], 0.42, T.TABLE[1] + 0.52);
  if (id === 'drawer') return out.set(T.DRESSER[0], 0.92, T.DRESSER[1] + 0.35);
  if (id === 'curtain') return out.set(T.WIN[0], T.WIN[1], T.WIN[2]);
  if (id === 'plant.behind' || id === 'plant') return out.set(T2.PLANT[0], 0.78, T2.PLANT[1]);
  if (id === 'wardrobe.in' || id === 'wardrobe') return out.set(T2.WARD[0], 1.3, T2.WARD[1] + 0.3);
  if (id === 'box.behind') return out.set(B.x + 0.38, 0.72 + T.LEG_H * B.legs, B.z - 0.35);
  return out.set(0, 1, 0);
}
/** 숨어 있을 때 쥐가 보는 쪽: 뒤에 숨으면 옆을 보고 꼬리가 옆으로 삐져나온다(그 밖에는 안쪽을 보고 꼬리가 아이 쪽). */
const hideYaw = id => (id === 'plant.behind' || id === 'box.behind' ? -Math.PI / 2 : Math.PI);
/** 2판 부탁의 물건 자리(고고가 보고 가리키는 곳). */
function thingAt(thing, out) {
  if (thing === 'bed') return out.set(T.BED[0] + 0.35, 0.75, T.BED[1]);
  if (thing === 'table') return out.set(T.TABLE[0], 1.0, T.TABLE[1]);
  return spotAt(thing, out);
}

// ───────────────────────── 낱말(자료의 이름으로만) ─────────────────────────
/** 핵심 낱말. 방금 같은 낱말을 다른 물건이 냈으면 0.6초만 지나도 말한다(규칙 4). */
function core(w, id, who) { const by = furnOf(id), gap = R.lastBy[w] && R.lastBy[w] !== by ? 0.6 : undefined; R.lastBy[w] = by; C.shout(w, () => spotAt(id, v3), { by: who === 'gogo' ? 'gogo' : by, gap }); }

// ───────────────────────── 쥐 ─────────────────────────
/** 다음에 숨을 곳: 첫 바퀴는 정해 둔 차례, 그 뒤는 섞는다(같은 가구로는 가지 않는다 · 고고가 침대에 숨으면 침대도 뺀다). */
function nextSpot(from) {
  const ok = k => k !== from && SP[k].furn !== SP[from].furn && !((G.hid || G.plan) && SP[k].furn === 'bed');
  if (M.idx < ORD.length) { for (let i = 0; i < ORD.length; i++) { const k = ORD[(ORD.indexOf(from) + 1 + i) % ORD.length]; if (ok(k)) { M.idx++; return k; } } }
  const list = ORD.filter(ok); return list[Math.floor(rnd() * list.length)] || ORD[0];
}
/** 2판(부탁): 쥐를 그 자리로 보낸다 — 숨어 있었으면 소리 없이 튀어나와(낱말 없음 — 아무도 찾지 않았다) 달려간다. */
function sendTo(spot) {
  if (M.spot === spot && (M.state === 'hid' || M.state === 'in' || M.state === 'run')) return;
  if (M.state === 'hid') { const from = M.spot, k = DOOR_OF[from]; M.from = from; hidAt(from, M.a, 1); M.pos.copy(M.a); frontAt(from, M.b); M.state = 'pop'; M.t = 0; M.vis = true; sfx.pop(); if (k) { D[k].to = 1; if (D[k].hold < 1e8) D[k].hold = T.DOOR_HOLD; } }
  else if (M.state === 'run' || M.state === 'in') { M.state = 'run'; M.t = 0; M.a.copy(M.pos); M.pos.y = 0; }
  M.spot = spot; M.dur = C.T.RUN; M.idx = Math.max(M.idx, 1);
}
function flee(from, viaCup) { M.from = from; M.spot = nextSpot(from); M.t = 0; M.vis = true; hidAt(from, M.a, 1); M.pos.copy(M.a); frontAt(from, M.b); M.b.x += (rnd() - 0.5) * 0.3; M.state = viaCup ? 'cup' : 'pop'; M.dur = C.T.RUN; if (viaCup) { R.cup.t = 0; } else sfx.pop(); }
function arrive() {
  M.state = 'hid'; M.t = 0; M.wig = 0; M.from = null; M.vis = !(M.spot === 'box.in' || M.spot === 'bed.on' || M.spot === 'wardrobe.in'); sfx.tick();
  if (M.spot === 'box.in') { B.vy = 2.0; D.lid.v -= 3; } else if (M.spot === 'bed.on') { R.lumpV += 6; } else if (M.spot === 'table.on') { R.cup.vy = 1.4; sfx.clink(); }
  else if (DOOR_OF[M.spot]) D[DOOR_OF[M.spot]].v += 2.5; else if (N) { if (M.spot === 'plant.behind') N.leafV += 5; else B.vy = 1.2; }
  if (R.pend && R.pend.id === M.spot) { const p = R.pend; R.pend = null; found(M.spot, p.who); }
}
/** 단서 한 번: 꼬리가 까딱 · 상자가 들썩 · 이불이 꿈틀 · 찻잔이 덜그럭. */
function wiggle() {
  const id = M.spot; R.glance = 0.9;
  if (id === 'box.in') { B.vy = B.legs > 0.5 ? 0 : 2.4; D.lid.v += 5; B.tilt = 0.12; tone(180, 120, 0.08, { g: 0.12 }); }
  else if (id === 'bed.on') { R.lumpXV += (rnd() > 0.5 ? 1 : -1) * 2.2; R.lumpV += 5; sfx.tick(); }
  else if (id === 'table.on') { R.cup.vy = 1.7; sfx.clink(); M.tailV += 8; }
  else if (N && id === 'wardrobe.in') { D.ward.v += 4; tone(170, 110, 0.08, { g: 0.1 }); }                       // 2판: 옷장 문이 덜컥
  else if (N && !DOOR_OF[id]) { M.tailV += (rnd() > 0.5 ? 10 : -10); if (id === 'plant.behind') { N.leafV += 4; hiss(0.12, { g: 0.05, f: 2600, q: 0.8 }); } else B.tilt = 0.06; sfx.tick(); }   // 2판: 화분 잎이 바스락 · 상자가 까딱
  else { M.tailV += (rnd() > 0.5 ? 10 : -10); D[DOOR_OF[id]].v += 1.4; sfx.tick(); }
}
function stepMouse(dt) {
  M.t += dt; let speed = 0;
  if (M.state === 'circle') {                                                                    // 들어갔을 때: 깔개 둘레를 뱅뱅 돈다
    M.ang += 4.4 * dt; M.pos.set(-0.25 + Math.cos(M.ang) * 1.25, 0, 0.95 + Math.sin(M.ang) * 0.5); M.yaw = Math.atan2(-Math.sin(M.ang) * 1.25, Math.cos(M.ang) * 0.5); speed = 5;
    if (R.clock >= T.INTRO) { M.state = 'run'; M.t = 0; M.dur = T.DIVE; M.a.copy(M.pos); }
  } else if (M.state === 'cup') {                                                                // 찻잔이 쥐를 태운 채 덜그럭 걸어간다 → 쥐가 튀어나온다
    hidAt('table.on', M.pos); if (M.t >= T.CUP_WALK) { M.a.copy(M.pos); M.state = 'pop'; M.t = 0; R.cup.t = -1; sfx.pop(); }
  } else if (M.state === 'pop') {                                                                // 숨은 곳에서 튀어나와 앞 마루에 내려앉는다
    const k = clamp(M.t / T.POP, 0, 1); M.pos.lerpVectors(M.a, M.b, k); M.pos.y += 0.75 * 4 * k * (1 - k); M.yaw += 15 * dt; M.scale += (1 - M.scale) * Math.min(1, 14 * dt); speed = 6;
    if (k >= 1) { M.state = 'run'; M.t = 0; M.a.copy(M.pos); M.pos.y = 0; }
  } else if (M.state === 'run') {                                                                // 다음 곳 앞까지 달린다(자료 T.RUN 초)
    const k = clamp(M.t / M.dur, 0, 1), e = ease(k); frontAt(M.spot, M.b); v1.copy(M.pos); M.pos.lerpVectors(M.a, M.b, e); M.pos.y = 0; M.pos.x += Math.sin(k * Math.PI) * Math.sin(M.t * 9) * 0.12;
    v2.subVectors(M.pos, v1); if (v2.lengthSq() > 1e-7) M.yaw = Math.atan2(v2.x, v2.z); speed = 7; M.scale += (1 - M.scale) * Math.min(1, 14 * dt);
    if (Math.floor(M.t * 14) !== Math.floor((M.t - dt) * 14)) sfx.tick();
    if (k >= 1) { M.state = 'in'; M.t = 0; M.a.copy(M.pos); if (M.spot === 'box.in') { D.lid.to = 0.75; D.lid.hold = T.ENTER + 0.1; if (N) N.lidStay = false; } else if (M.spot === 'bed.on') D.top.v += 4;
      else if (M.spot === 'wardrobe.in') { D.ward.to = Math.max(D.ward.to, 0.7); D.ward.hold = T.ENTER + 0.15; }   // 2판: 옷장 문을 밀고 들어가 닫는다(열려 있었어도)
      else if (DOOR_OF[M.spot]) D[DOOR_OF[M.spot]].v += 4; else if (N && M.spot === 'plant.behind') N.leafV += 3; }
  } else if (M.state === 'in') {                                                                 // 쏙 들어간다
    const k = clamp(M.t / T.ENTER, 0, 1); hidAt(M.spot, M.b, 0); M.pos.lerpVectors(M.a, M.b, HOP_IN[M.spot] ? k : ease(k)); if (HOP_IN[M.spot]) M.pos.y += (0.45 + 0.3 * M.b.y) * 4 * k * (1 - k);
    M.yaw = HOP_IN[M.spot] ? M.yaw + 12 * dt : hideYaw(M.spot); if (M.spot === 'table.on') M.scale = 1 - 0.5 * k; speed = 6;
    if (k >= 1) arrive();
  } else {                                                                                       // 숨어 있다: 자료 T.CLUE_AFTER 뒤부터 단서 · T.WIGGLE_EVERY 마다 까딱
    const k = 0.4 + 0.6 * ease(clamp((M.t - C.T.CLUE_AFTER) / 0.5, 0, 1)); M.clue = k;   /* 들어가자마자 꼬리 끝이 조금 보이고, CLUE_AFTER 뒤에 다 삐져나온다 */ hidAt(M.spot, M.pos, k); M.yaw = hideYaw(M.spot); if (M.spot === 'table.on') M.scale = 0.5;
    if (M.t >= C.T.CLUE_AFTER && (M.wig -= dt) <= 0) { wiggle(); M.wig = C.T.WIGGLE_EVERY; }
    if (M.spot === 'box.in' && M.t >= T.LEGS_AFTER && !B.legsOn) { B.legsOn = true; B.home = false; B.wp = 0; seen.add('boxLegs'); sfx.spark(true); }
  }
  M.hopV += (-90 * M.hop - 9 * M.hopV) * dt; M.hop += M.hopV * dt; M.tailV += (-70 * M.tail - 5 * M.tailV) * dt; M.tail += M.tailV * dt;
  const mo = ob.mouse, inCup = M.spot === 'table.on' && (M.state === 'hid') || M.state === 'cup';
  mo.visible = M.vis; mo.position.copy(M.pos); mo.position.y += Math.max(0, M.hop) * 0.3; mo.rotation.set(inCup ? Math.PI / 2 : 0, inCup ? 0 : M.yaw, 0); mo.scale.setScalar(M.scale);
  ob.mouseWheels.rotation.x += speed * 3 * dt; ob.mouseKey.rotation.y += (5 + speed * 2) * dt; ob.mouseTail.rotation.y = M.tail + (speed ? Math.sin(R.clock * 22) * 0.35 : 0); const under = M.state === 'hid' && !HOP_IN[M.spot]; M.tailUp += ((under ? 1.2 * M.clue : 0) - M.tailUp) * Math.min(1, 10 * dt); ob.mouseTail.rotation.x = inCup ? -0.5 : M.tailUp;   /* 밑에 숨으면 꼬리가 자락 앞으로 삐져나와 위로 말린다(정면에서 잘 보이게) */
}

// ───────────────────────── 여는 일 ─────────────────────────
function press(f) { if (SQ[f]) SQ[f].v -= 7; }
function doorOpen(id, hold = T.DOOR_HOLD) {
  const k = DOOR_OF[id];
  if (k === 'ward') { D.ward.to = 1; D.ward.hold = T2.STAY; D.ward.v += 3; N.clothV += 3; tone(210, 150, 0.22, { type: 'sawtooth', g: 0.035 }); }   // 2판: 옷장은 열린 채로 있다(한 번 더 누르면 닫힌다)
  else if (k) { D[k].to = 1; D[k].hold = hold; if (k === 'lid') tone(260, 180, 0.16, { type: 'sawtooth', g: 0.04 }); else sfx.whoosh(); }
  else if (id === 'table.on') { R.lamp = T.LAMP_ON; R.lampV += 2.2; R.cup.vy = Math.max(R.cup.vy, 1.2); sfx.ping(1); }
  else if (N && id === 'plant.behind') { N.part = 1.3; N.leafV += 6; N.tiltV -= 2.5; hiss(0.25, { g: 0.07, f: 2200, q: 0.7 }); }   // 2판: 잎이 벌어지고 화분이 뒤로 기운다
}
/** 2판에서 아이(또는 고고)가 한 일을 부탁이 읽게 적어 둔다(T2.DID_SEC 뒤에 비운다). */
const did = w => { R.did = w; R.didT2 = T2.DID_SEC; };
/** 2판: 열려 있는 옷장 · (부탁으로 열어 둔) 상자를 누르면 닫힌다 — "Close!"(다시 닫히는 순간). 닫았으면 true. */
function shut(id, f, who) {
  if (f === 'wardrobe' && D.ward.hold > 1e8) { D.ward.to = 0; D.ward.hold = 0; D.ward.v -= 2; N.clothV -= 2; press('wardrobe'); R.open = id; R.idle = 0; core('close', id, who); sfx.thud(0.6); return true; }
  if (f === 'box' && N.lidStay) { N.lidStay = false; D.lid.to = 0; D.lid.hold = 0; press('box'); R.open = 'box.in'; R.idle = 0; core('close', 'box.in', who); sfx.thud(0.7); B.vy = 1.0; if (who === 'kid') did('close.box'); return true; }
  return false;
}
/** 한 곳을 연다. id = 숨는 곳(box.in …) · drawer · curtain. who = 'kid'(아이) · 'gogo'(해 보이기). */
function open(id, who = 'kid') {
  if (id === 'box') id = 'box.in'; const f = furnOf(id);
  if (who === 'kid') { R.didOpen = id; R.didT = T2.DID_SEC; if (N && N.used[f] === 0) N.used[f] = 1; }   // 부탁이 읽는 「방금 누른 곳」(쥐를 찾아 준 자리가 아니라 누른 자리)
  if (f === 'bed' && G.hid) { R.open = id; press(f); comeOut(who); return; }
  if (N && shut(id, f, who)) return;
  if (SP[id] && SP[M.spot].furn === f && M.state !== 'circle') id = M.spot;                    // 쥐가 그 가구에 있으면(들어가는 중이어도) 어디를 눌러도 그 자리를 찾아 준다
  R.open = id; press(f === 'drawer' ? 'dresser' : f); R.idle = 0;
  if (id === 'curtain') return curtain();
  doorOpen(id);
  if (N && id === 'box.in' && who === 'kid') did('open.box');
  if (id === 'drawer') return drawer();
  if (M.spot === id && M.state === 'hid') return found(id, who);
  if (M.spot === id) { R.pend = { id, who, t: T.PEND }; const k = DOOR_OF[id]; if (k) { if (D[k].hold < 1e8) D[k].hold = T.PEND; } else if (id === 'table.on') R.lamp = T.PEND; return; }   // 쥐가 그리로 달려오는 중 — 열어 둔 채 기다린다
  if (M.from === id) return;                                                                   // 방금 거기서 튀어나오는 중
  empty(id, who);
}
/** 찾았다: 낱말(자료 says 의 그 때) → 쥐가 튀어나와 다음 곳으로 달아난다. */
function found(id, who) {
  core(SP[id].word, id, who); spotAt(id, v1); fx.spark(v1, '#ffe9a8', 16, 0.18, 1.7); C.say('wow');
  const k = DOOR_OF[id]; if (k) { D[k].to = 1; D[k].hold = k === 'ward' ? T2.STAY : T.DOOR_HOLD; }
  if (N && id === 'plant.behind') { N.part = 1.3; N.tiltV -= 4; } else if (N && id === 'box.behind') { B.vy = 2.4; B.tilt = 0.14; if (who === 'kid') did('behind.box'); }   // 2판: 화분이 기우뚱 · 상자가 들썩
  if (who === 'gogo') R.shown = true; else { R.finds++; if (R.finds % T.FINDS_HIDE === 0 && !G.hid) { G.plan = 'hide'; G.cause = 'finds'; } }
  if (id === 'table.on') seen.add('onTop'); if (id === 'box.in' && B.legsOn) B.home = true;
  flee(id, id === 'table.on');
  if (who !== 'gogo') brain.run(async tok => {                                                  // 두 팔 번쩍 → 따라가다 미끄러진다(세 번째면 제가 숨으러 간다)
    gogo.lookAt(M.pos); gogo.act('cheer', { mood: 'joy' }); C.say('joy'); await brain.wait(tok, 0.75); if (G.plan) return;
    frontAt(M.spot, v1); const dx = clamp(s.pos.x + (v1.x - s.pos.x) * 0.55, -T.BOUNDS.X, T.BOUNDS.X); gogo.setMood('wow', 1); gogo.goTo(dx, 0.9); await brain.wait(tok, 0.75);
    gogo.stop(); gogo.act('slip', { lock: true, mood: 'fluster' }); sfx.whoosh(); await brain.wait(tok, 0.5); sfx.thud(1); stage.shake(0.02); await brain.wait(tok, 0.9); gogo.setMood('smile', 1.2);
  });
}
/** 비어 있다: 그 가구의 이름이 뜨고 고고가 같이 들여다본다(고개를 젓지 않는다). */
function empty(id, who) {
  const f = furnOf(id); spotAt(id, v1);
  if (f === 'wardrobe') core('open', id, who); else if (f !== 'plant') C.name(f, () => spotAt(id, v3));      // 2판: 빈 옷장도 문이 열리는 순간 "Open!" · 화분은 이름이 자료에 없어 잎 소리만
  const dusty = id === 'bed.under' && R.dust.st === 'in';
  if (dusty) { R.dust.st = 'out'; R.dust.t = 0; R.dust.a.set(T.BED[0] + 0.3, 0.16, T.BED[1]); R.dust.b.set(clamp(s.pos.x - 0.6, -3.0, -1.2), 0.16, clamp(s.pos.z + 0.3, 0.3, 1.2)); }
  if (who === 'gogo') return;
  brain.run(async tok => {
    const st = T.STAND[f], far = Math.hypot(s.pos.x - st[0], s.pos.z - st[1]); gogo.lookAt(spotAt(id, v2)); C.say('hm');
    if (!dusty && far > 0.4 && far < 2.6) await brain.walk(tok, f === 'box' ? B.x - 0.86 : st[0], st[1]);
    await brain.face(tok, turnTo(dusty ? R.dust.b : v2)); if (f === 'plant') gogo.act('peekBehind'); else gogo.pose('lean', 0.9); gogo.setMood('wow', 0.9); if (dusty) gogo.lookAt(R.dust.b);
    if (dusty) { await brain.until(tok, () => R.dust.st === 'sneeze', 2); gogo.pose('lean', 0); gogo.act('sneeze', { mood: 'sour' }); await brain.wait(tok, 0.45); hiss(0.2, { g: 0.12, f: 2400, q: 0.7 }); tone(900, 500, 0.12, { g: 0.1 }); R.dust.st = 'back'; R.dust.t = 0; seen.add('dustSneeze'); fx.spark(R.dust.b, '#d8cfe0', 10, 0.2, 1.2, { up: true }); await brain.wait(tok, 0.7); }
    else await brain.wait(tok, 1.0);
    gogo.setMood('smile', 1.2);
  });
}
/** 서랍: 늘 비어 있다 — 양말이 용수철처럼 튀어나와("In!" — 서랍 안에서 무언가 나오는 순간) 고고 얼굴에 붙는다. */
function drawer() { if (R.sock.st === 'in') { R.sock.st = 'wait'; R.sock.t = 0; } gogo.lookAt(spotAt('drawer', v1)); }
function stepSock(dt) {
  const k = R.sock, so = ob.sock; k.t += dt; spotAt('drawer', v1); v1.z -= 0.2; v2.set(s.pos.x + Math.sin(s.heading) * 0.34, s.y + 0.74 * s.size, s.pos.z + Math.cos(s.heading) * 0.34);      // 서랍 속 · 고고의 얼굴 앞
  if (k.st === 'in') { so.scale.setScalar(0.001); return; }
  if (k.st === 'wait') { so.scale.setScalar(0.001); if (D.drawer.x > 0.7) { k.st = 'fly'; k.t = 0; C.shout('in', () => spotAt('drawer', v3), { by: 'drawer', gap: 0.6 }); tone(300, 900, 0.18, { type: 'triangle', g: 0.12 }); D.drawer.hold = 3.6; brain.run(async tok => { gogo.act('surprise', { mood: 'wow' }); await brain.wait(tok, 0.5); }); } return; }
  so.scale.setScalar(Math.min(1.25, so.scale.x + 9 * dt));
  if (k.st === 'fly') { const u = clamp(k.t / 0.5, 0, 1); so.position.lerpVectors(v1, v2, u); so.position.y += 0.9 * 4 * u * (1 - u); so.rotation.set(0, 0, k.t * 16);
    if (u >= 1) { k.st = 'stick'; k.t = 0; seen.add('sockSpring'); sfx.splat(); brain.run(async tok => { gogo.pose('fluster', 1); gogo.setMood('stuffy', 1.5); C.say('oops'); await brain.wait(tok, 1.5); gogo.pose('fluster', 0); gogo.act('shake', { mood: 'dizzy' }); await brain.wait(tok, 0.9); gogo.setMood('smile', 1); }); } }
  else if (k.st === 'stick') { so.position.copy(v2); so.rotation.set(0.2, s.heading, Math.sin(k.t * 20) * 0.12 - 0.5); if (k.t > 1.5 || !s.busy && k.t > 0.4) { k.st = 'back'; k.t = 0; k.a.copy(so.position); } }
  else if (k.st === 'back') { const u = clamp(k.t / 0.55, 0, 1); so.position.lerpVectors(k.a, v1, u); so.position.y += 0.7 * 4 * u * (1 - u); so.rotation.z = -k.t * 14; if (u >= 1) { k.st = 'in'; D.drawer.hold = 0.15; sfx.tick(); } }
}
function stepDust(dt) {
  const k = R.dust, du = ob.dust; k.t += dt;
  if (k.st === 'in') { du.scale.setScalar(0.001); return; }
  const u = ease(clamp(k.t / 0.8, 0, 1)); du.scale.setScalar(Math.min(1.5, du.scale.x + 6 * dt));
  if (k.st === 'out') { du.position.lerpVectors(k.a, k.b, u); du.rotation.x = u * 9; du.position.y = 0.2 + Math.abs(Math.sin(u * 9)) * 0.08; if (u >= 1) { k.st = 'sneeze'; k.t = 0; } }
  else if (k.st === 'sneeze') { du.position.y = 0.2 + Math.abs(Math.sin(k.t * 7)) * 0.05; if (k.t > 2.5) { k.st = 'back'; k.t = 0; } }
  else { du.position.lerpVectors(k.b, k.a, u); du.rotation.x = -u * 14; du.position.y = 0.2 + 0.35 * Math.sin(u * Math.PI); if (u >= 1) k.st = 'in'; }
}
/** 커튼: 누를 때마다 열리고 닫힌다. 열리면 번개가 번쩍 — 고고가 깜짝 놀라 이불 속으로 들어간다. */
function curtain() { D.curtain.to = D.curtain.to > 0.5 ? 0 : 1; sfx.whoosh(); if (D.curtain.to === 1) R.bolt = T.BOLT_IN; gogo.lookAt(spotAt('curtain', v1)); }
function thunder() {
  R.flash = 0; stage.shake(0.06); hiss(0.9, { g: 0.2, f: 220, q: 0.4 }); tone(70, 40, 0.8, { g: 0.3 });
  if (G.hid) { G.antV += 9; G.shake = 1; return; }
  G.plan = 'hide'; G.cause = 'thunder'; brain.run(async tok => { gogo.act('surprise', { mood: 'fluster' }); C.say('wow'); await brain.wait(tok, 0.4); });
}

// ───────────────────────── 고고가 숨기 ─────────────────────────
const BED_IN = [T.BED[0] + 0.3, T.BED[1] + 0.05];
async function hideTask(tok) {
  const far = Math.hypot(s.pos.x - BED_IN[0], s.pos.z - BED_IN[1]); gogo.setMood(G.cause === 'thunder' ? 'fluster' : 'smile', 3);
  if (far > 2.4) { await brain.walk(tok, T.BED[0] + 1.6, 0.35); }
  brain.hop(BED_IN[0], BED_IN[1], 0.62, 'bed', 0.5); if (G.cause !== 'thunder') C.say('giggle'); await brain.until(tok, () => G.hid, 2);
}
function landed(h) {
  if (h.where === 'bed') {                                                                     // 이불 속으로 쏙 — 더듬이만 삐져나온다
    G.hid = true; G.t = 0; G.plan = null; G.antV = 8; G.shake = G.cause === 'thunder' ? 1 : 0; gogo.root.visible = false; D.top.v += 5; R.lumpV += 6; SQ.bed.v -= 6; sfx.whoosh(); if (G.cause === 'thunder') seen.add('curtain');
    if (M.spot === 'bed.on' && M.state === 'hid') flee('bed.on');                              // 이불 속에 있던 쥐는 놀라 달아난다(낱말 없음 — 아무도 찾지 않았다)
  } else if (h.where === 'out') { gogo.act('cheer', { mood: 'joy' }); C.say('joy'); }
}
/** 고고가 이불에서 나온다("Peekaboo!" — 숨었다 나올 때). who = 찾은 사람('kid' · 'gogo') 또는 'self'(스스로). */
function comeOut(who) {
  if (!G.hid) return; G.hid = false; G.t = 0; gogo.root.visible = true; s.pos.set(BED_IN[0], 0, BED_IN[1]); s.y = 0.62; brain.stop(); brain.hop(T.BED[0] + 0.9, 0.55, 0, 'out', 0.5);
  D.top.to = 1; D.top.hold = 0.7; sfx.pop(); C.shout('peekaboo', null, { by: 'gogo' }); gogo.setMood('joy', 1.5); if (G.cause === 'finds') seen.add('gogoHides'); v1.set(BED_IN[0], 1.2, BED_IN[1]); fx.spark(v1, '#ffe9a8', 18, 0.25, 1.8);
}

// ───────────────────────── 고고의 일(해 보이기 · 가만둘 때) ─────────────────────────
/** 쥐가 숨은 곳을 고고가 열어 보인다 → 달아난 쪽을 가리키며 까치발(내밀기). */
async function gogoFind(tok) {
  if (G.hid) { comeOut('self'); return; }
  if (N && !G.plan && M.state !== 'hid') { const f0 = furnOf(M.spot), st0 = T.STAND[f0]; gogo.lookAt(spotAt(M.spot, v2)); await brain.walk(tok, f0 === 'box' ? B.x - 0.86 : st0[0], st0[1]); }   // 2판: 쥐가 숨으러 가는 쪽으로 미리 걸어간다(새 것이 멀다)
  await brain.until(tok, () => M.state === 'hid' && !G.plan, 6); await brain.wait(tok, N ? 0.05 : T.BEAT);
  const id = M.spot, f = furnOf(id), st = T.STAND[f], sx = f === 'box' ? B.x - 0.86 : st[0]; gogo.lookAt(spotAt(id, v2));
  if (Math.hypot(s.pos.x - sx, s.pos.z - st[1]) > 0.4) await brain.walk(tok, sx, st[1]);
  spotAt(id, v2); await brain.face(tok, turnTo(v2));
  gogo.act(f === 'box' ? (id === 'box.behind' ? 'peekBehind' : 'openLid') : f === 'plant' ? 'peekBehind' : f === 'wardrobe' ? 'reachHigh' : 'liftBlanket'); gogo.pose('reach', f === 'plant' ? 0 : 0.6); await brain.wait(tok, T.REACH);
  if (M.state !== 'hid') return; open(M.spot, 'gogo'); gogo.pose('reach', 0); await brain.wait(tok, 0.3);
  gogo.act('cheer', { mood: 'joy' }); gogo.lookAt(M.pos); await brain.wait(tok, 0.8);
  await brain.until(tok, () => M.state === 'in' || M.state === 'hid', 4);
  spotAt(M.spot, v2); await brain.face(tok, turnTo(v2)); gogo.lookAt(v2); gogo.act('tiptoe'); gogo.pose('poke', 1); gogo.setMood('wow', T.HAND);
  await brain.wait(tok, T.HAND); s.act = null;
}
function idlePlay() {
  R.idle = 0; R.idleN++; const bonk = R.idleN % 2 === 0 && M.spot !== 'bed.under';
  brain.run(async tok => {
    if (!bonk) {                                                                               // 숨은 곳으로 살금살금 가서 가리킨다(짐작의 도움)
      const f = furnOf(M.spot), st = T.STAND[f]; await brain.walk(tok, f === 'box' ? B.x - 0.86 : st[0], st[1]); spotAt(M.spot, v2); await brain.face(tok, turnTo(v2));
      gogo.lookAt(v2); gogo.act('tiptoe'); gogo.pose('poke', 1); C.say('hm'); await brain.wait(tok, 1.8); s.act = null;
    } else {                                                                                   // 침대 밑을 들여다보다 머리를 쿵
      await brain.walk(tok, T.STAND.bed[0], T.STAND.bed[1]); await brain.face(tok, -Math.PI / 2); doorOpen('bed.under', 1.5); gogo.act('peek'); gogo.pose('lean', 1); await brain.wait(tok, 1.3);
      s.act = null; gogo.pose('lean', 0); gogo.act('surprise', { mood: 'dizzy', hold: 0.6 }); sfx.thud(1.2); stage.shake(0.035); SQ.bed.v -= 8; fx.spark(C.head(v1), '#fff3a8', 10, 0.2, 1.5); C.say('oops'); await brain.wait(tok, 1.4); gogo.setMood('smile', 1);
    }
  });
}

// ───────────────────────── 누르기 ─────────────────────────
const box3 = new THREE.Box3(), sph = new THREE.Sphere(), hitP = V(0, 0, 0);
/** 화면의 한 점이 무엇을 눌렀나(가장 가까운 것 · 보이는 쥐가 먼저). */
function pick(x, y) {
  const ray = stage.rayAt(x, y); let best = null, bd = 1e9;
  const tryBox = (id, x0, x1, y0, y1, z0, z1) => { box3.min.set(x0, y0, z0); box3.max.set(x1, y1, z1); const p = ray.intersectBox(box3, hitP); if (p) { const d = p.distanceTo(ray.origin); if (d < bd) { bd = d; best = id; } } };
  const trySph = (id, c, r) => { sph.center.copy(c); sph.radius = r; const p = ray.intersectSphere(sph, hitP); if (p) { const d = p.distanceTo(ray.origin); if (d < bd) { bd = d; best = id; } return !!p; } return false; };
  const bx = T.BED, tb = T.TABLE, dr = T.DRESSER;
  tryBox('box.in', B.x - 0.58, B.x + 0.58, 0, 0.9 + T.LEG_H * B.legs, B.z - 0.45, B.z + 0.45);
  tryBox('bed.under', bx[0] - 1.15, bx[0] + 1.15, 0, 0.5, bx[1] - 0.6, bx[1] + 0.6); tryBox('bed.on', bx[0] - 1.15, bx[0] + 1.15, 0.5, 1.4, bx[1] - 0.6, bx[1] + 0.6);
  tryBox('table.under', tb[0] - 0.82, tb[0] + 0.82, 0, 0.72, tb[1] - 0.52, tb[1] + 0.52); tryBox('table.on', tb[0] - 0.82, tb[0] + 0.82, 0.72, 1.45, tb[1] - 0.52, tb[1] + 0.52);
  ob.lampBulb.getWorldPosition(v1); trySph('table.on', v1, 0.45);
  tryBox('drawer', dr[0] - 0.55, dr[0] + 0.55, 0, 1.6, dr[1] - 0.32, dr[1] + 0.4); tryBox('curtain', T.WIN[0] - 1.0, T.WIN[0] + 1.0, T.WIN[1] - 0.8, T.WIN[1] + 0.9, T.WIN[2] - 0.1, T.WIN[2] + 0.2);
  if (N) {                                                                                       // 2판: 화분 · 옷장. 침대 위(bed.on)의 상자는 높아서 뒤의 옷장 문 아래쪽을 가린다 — 침대보다 높은 곳을 눌렀으면 옷장
    const P2 = T2.PLANT, Wd = T2.WARD; tryBox('plant.behind', P2[0] - 0.45, P2[0] + 0.45, 0, 1.35, P2[1] - 0.4, P2[1] + 0.4);
    if (best === 'bed.on') { box3.min.set(Wd[0] - 0.52, 0, Wd[1] - 0.27); box3.max.set(Wd[0] + 0.52, 2.05, Wd[1] + 0.3); if (ray.intersectBox(box3, hitP)) { box3.min.set(bx[0] - 1.15, 0.5, bx[1] - 0.6); box3.max.set(bx[0] + 1.15, 1.4, bx[1] + 0.6); const p = ray.intersectBox(box3, hitP); if (p && p.y > 0.92) best = 'wardrobe.in'; } }
    else tryBox('wardrobe.in', Wd[0] - 0.52, Wd[0] + 0.52, 0, 2.05, Wd[1] - 0.27, Wd[1] + 0.3);
  }
  if (!G.hid) { v1.set(s.pos.x, s.y + 0.55 * s.size, s.pos.z); trySph('gogo', v1, 0.46 * s.size); }
  if (M.vis && M.state !== 'hid' && M.state !== 'cup') { v1.copy(M.pos); v1.y += 0.2;                // 보이는 쥐가 먼저 — 다만 숨으러 들어가는 가구 앞에서 겹쳐 눌렸으면 그 가구를 연 것으로 친다
    if (ray.distanceToPoint(v1) < 0.42 && !(best && SP[best] && SP[best].furn === SP[M.spot].furn && (M.state === 'in' || M.state === 'run' && M.t > M.dur * 0.5))) return 'mouse'; }
  return best;
}
function tap(id) {
  if (!id) return; R.idle = 0;
  if (id === 'mouse') { C.name('toy', () => v3.copy(M.pos).setY(M.pos.y + 0.45)); M.hopV += 9; M.tailV += 12; sfx.ping(1.4); }
  else if (id === 'gogo') { if (!brain.B.hop && !(s.act && s.act.lock)) { gogo.act('jump', { mood: 'joy' }); C.say('giggle'); } }
  else open(id, 'kid');
  C.act();
}

// ───────────────────────── 매 장면 ─────────────────────────
const spring = (o, k, c, dt) => { o.v += (k * (o.to - o.x) - c * o.v) * dt; o.x += o.v * dt; };
/** 2판: 옷장 문 · 걸린 옷 · 화분 잎(바스락 · 벌어짐)과 기울기 · 아직 안 만진 새 것이 통통 반짝(「도착」이 눈에 띄게). */
function stepNew(dt) {
  const w = Math.max(0, D.ward.x); N.wardL.rotation.y = -T2.DOOR_OPEN * w; N.wardR.rotation.y = T2.DOOR_OPEN * w;
  N.clothV += (-30 * N.cloth - 2.5 * N.clothV) * dt; N.cloth += N.clothV * dt; N.clothes.rotation.z = N.cloth * 0.12;
  N.leafV += (-60 * N.leaf - 4 * N.leafV) * dt; N.leaf += N.leafV * dt; N.part = Math.max(0, N.part - dt); N.pk = (N.pk || 0) + ((N.part > 0 ? 1 : 0) - (N.pk || 0)) * Math.min(1, 9 * dt);
  N.leaves.rotation.z = N.leaf * 0.06; N.leaves.rotation.x = N.leaf * 0.04 - 0.25 * N.pk; N.leaves.scale.set(1 + 0.32 * N.pk, 1 - 0.14 * N.pk, 1 + 0.32 * N.pk);
  N.tiltV += (-90 * N.tilt - 8 * N.tiltV) * dt; N.tilt += N.tiltV * dt; ob.plant.rotation.x = N.tilt * 0.1;
  if ((N.glint -= dt) <= 0) { N.glint = T2.GLINT; for (const f of ['wardrobe', 'plant']) if (!N.used[f]) { if (f === 'wardrobe') v1.set(T2.WARD[0], 1.75, T2.WARD[1] + 0.35); else v1.set(T2.PLANT[0], 1.15, T2.PLANT[1]); fx.spark(v1, '#fff3b0', 10, 0.16, 1.3); SQ[f].v -= 4; } }
}
function stepWorld(dt) {
  // 열리는 것들
  if (N && N.lidStay) { D.lid.to = 1; D.lid.hold = 1; }                                       // 2판: 부탁("Close the box!")으로 열어 둔 뚜껑은 닫힐 때까지 열려 있다
  for (const k in D) { const d = D[k]; if (d.hold > 0 && (d.hold -= dt) <= 0 && k !== 'curtain') d.to = 0; spring(d, 150, 15, dt); if (d.x < -0.08) { d.x = -0.08; d.v = Math.abs(d.v) * 0.3; } }
  ob.boxLid.rotation.x = -1.25 * Math.max(0, D.lid.x); ob.blanketTop.rotation.x = -0.62 * Math.max(-0.05, D.top.x); ob.blanketSkirt.rotation.x = -1.3 * Math.max(0, D.skirt.x); ob.clothSkirt.rotation.x = -1.25 * Math.max(0, D.cloth.x);
  ob.drawer.position.z = drawerZ + 0.36 * Math.max(0, D.drawer.x); const cs = 1 - 0.7 * clamp(D.curtain.x, 0, 1.05); ob.curtainL.scale.x = cs; ob.curtainR.scale.x = cs;
  for (const k in SQ) { const q = SQ[k]; q.v += (-170 * q.x - 13 * q.v) * dt; q.x += q.v * dt; if (k !== 'box') ob[k].scale.set(1 - q.x * 0.035, 1 + q.x * 0.07, 1 - q.x * 0.035); }
  if (N) stepNew(dt);
  // 상자: 들썩 · 다리 · 걷기
  B.vy -= 14 * dt; B.y += B.vy * dt; if (B.y < 0) { B.y = 0; if (B.vy < -1) tone(140, 90, 0.06, { g: 0.1 }); B.vy = 0; } B.tilt *= Math.exp(-6 * dt);
  B.legsV += (120 * ((B.legsOn ? 1 : 0) - B.legs) - 11 * B.legsV) * dt; B.legs = Math.max(0, B.legs + B.legsV * dt); let walking = false;
  if (B.legsOn && B.legs > 0.8) {
    const WP = [[0.75, 0.55], [-0.2, 1.05], [0.35, 0.2]], w = B.home ? T.BOX : WP[B.wp % WP.length], dx = w[0] - B.x, dz = w[1] - B.z, d = Math.hypot(dx, dz), sp = T.BOX_WALK * (B.home ? 2.2 : 1);
    if (d < 0.05) { if (B.home) { B.legsOn = false; B.x = w[0]; B.z = w[1]; } else B.wp++; } else { B.x += dx / d * Math.min(d, sp * dt); B.z += dz / d * Math.min(d, sp * dt); walking = true; B.ph += dt * 9; if (Math.floor(B.ph / Math.PI) !== Math.floor((B.ph - dt * 9) / Math.PI)) tone(200, 150, 0.04, { g: 0.06 }); }
  }
  ob.box.position.set(B.x, B.y + T.LEG_H * B.legs, B.z); ob.box.rotation.z = Math.sin(R.clock * 30) * B.tilt + (walking ? Math.sin(B.ph) * 0.06 : 0); ob.box.scale.set(1 - SQ.box.x * 0.035, 1 + SQ.box.x * 0.07, 1 - SQ.box.x * 0.035);
  for (const [n, sg] of [['boxLegsA', 1], ['boxLegsB', -1]]) { ob[n].visible = B.legs > 0.03; ob[n].scale.y = Math.max(0.03, B.legs); ob[n].rotation.x = walking ? Math.sin(B.ph) * 0.45 * sg : 0; }
  // 이불 속 불룩(쥐 · 고고) · 더듬이
  const lumpTo = G.hid ? 1.9 : (M.spot === 'bed.on' && M.state === 'hid' ? 1 : 0); R.lumpV += (130 * (lumpTo - R.lump) - 12 * R.lumpV) * dt; R.lump = Math.max(0, R.lump + R.lumpV * dt); R.lumpXV += (-40 * R.lumpX - 5 * R.lumpXV) * dt; R.lumpX += R.lumpXV * dt;
  const tremble = G.hid && G.shake > 0 ? Math.sin(R.clock * 38) * 0.02 : 0; ob.lump.scale.set(Math.max(0.001, R.lump * (G.hid ? 0.85 : 1)), Math.max(0.001, R.lump * (1 + tremble * 4)), Math.max(0.001, R.lump * (G.hid ? 0.8 : 1))); ob.lump.position.x = (G.hid ? 0.3 : 0.35 + R.lumpX) + tremble;
  G.antV += (110 * ((G.hid ? 1 : 0) - G.ant) - 9 * G.antV) * dt; G.ant = Math.max(0, G.ant + G.antV * dt); ob.gogoAnt.scale.setScalar(Math.max(0.001, G.ant * 1.15)); ob.gogoAnt.rotation.z = Math.sin(R.clock * (G.shake > 0 ? 34 : 5)) * (G.shake > 0 ? 0.1 : 0.07);
  if (G.hid) { G.t += dt; G.shake = Math.max(0, G.shake - dt * 0.4); if (Math.floor(G.t / 2.2) !== Math.floor((G.t - dt) / 2.2)) { G.antV += 6; C.say('giggle'); } if (G.t > T.GOGO_WAIT[G.cause || 'finds']) comeOut('self'); }
  else if (G.plan && !brain.busy && !brain.B.hop) brain.run(hideTask);                         // 숨으러 가던 길이 끊겼으면 다시 간다
  // 찻잔(덜그럭 · 걸어가기) · 등불
  const cu = R.cup; cu.vy -= 16 * dt; cu.y += cu.vy * dt; if (cu.y < 0) { cu.y = 0; cu.vy = 0; } const cx = cu.t >= 0 ? 0.62 * ease(clamp((cu.t += dt) / T.CUP_WALK, 0, 1)) : 0; cu.x += (cx - cu.x) * Math.min(1, 7 * dt);
  if (cu.t >= 0 && Math.floor(cu.t * 7) !== Math.floor((cu.t - dt) * 7)) { cu.vy = 1.1; sfx.clink(); }
  ob.cup.position.set(cupHome.x + cu.x, cupHome.y + cu.y, cupHome.z); ob.cup.rotation.z = cu.t >= 0 ? Math.sin(cu.t * 22) * 0.16 : cu.y * 1.2;
  if (R.lamp > 0) R.lamp -= dt; R.lampK += ((R.lamp > 0 ? 1 : 0) - R.lampK) * Math.min(1, 9 * dt); R.lampV += (-9 * R.lampA - 0.9 * R.lampV) * dt; R.lampA += R.lampV * dt; ob.lamp.rotation.z = R.lampA * 0.22;
  const flick = 1 + 0.03 * Math.sin(R.clock * 11) * Math.sin(R.clock * 3.7); lampLight.intensity = (T.LAMP[0] + T.LAMP[1] * R.lampK) * flick; ob.lampBulb.scale.setScalar(1 + 0.3 * R.lampK); glow.scale.setScalar((0.9 + 0.7 * R.lampK) * flick); ob.table.material.emissiveIntensity = 0.14 * R.lampK;
  // 번개 · 빗줄기
  if (R.bolt > 0 && (R.bolt -= dt) <= 0) thunder();
  let f = 0; if (R.flash >= 0) { R.flash += dt; const t = R.flash; f = t < 0.1 ? 1 : t < 0.2 ? 0.15 : t < 0.34 ? 0.8 : Math.max(0, 0.8 - (t - 0.34) * 2.2); if (t > 0.8) R.flash = -1; }
  stage.hemi.intensity = hemi0 + 2.4 * f; ob.glass.material.emissiveIntensity = 0.12 + 2.8 * f;
  for (let i = 0; i < T.RAIN; i++) { const p = rainP[i]; p.y -= p.v * dt / T.WIN[3]; p.x -= 0.25 * p.v * dt / T.WIN[3]; if (p.y < -1) { p.y += 2; p.x = ((p.x + 1.37) % 2 + 2) % 2 - 1; }
    const inside = p.x * p.x + p.y * p.y < 0.86; rainM.makeRotationZ(-0.24); rainM.setPosition(T.WIN[0] + p.x * T.WIN[3], inside ? T.WIN[1] + p.y * T.WIN[3] : -50, T.WIN[2] + 0.02); rain.setMatrixAt(i, rainM); }
  rain.instanceMatrix.needsUpdate = true;
}
function stepGogo(dt) {
  if (R.pend && (R.pend.t -= dt) <= 0) R.pend = null;
  R.glance -= dt; if (R.didT > 0 && (R.didT -= dt) <= 0) R.didOpen = ''; if (R.didT2 > 0 && (R.didT2 -= dt) <= 0) R.did = '';
  if (!brain.busy && !G.hid) {                                                                 // 쥐가 보이면 눈으로 좇고, 단서가 까딱이면 그쪽을 흘끗 본다
    if (C.req.active) { if (R.reqAt) gogo.lookAt(R.reqAt); }                                     // 조르는 중: 그 물건을 본다
    else if (M.vis && M.state !== 'hid') gogo.lookAt(M.pos); else if (R.glance > 0) gogo.lookAt(spotAt(M.spot, v1)); else gogo.lookAt(C.camera.position);
    R.idle += dt; if (R.idle >= T.IDLE && M.state === 'hid' && !G.plan && !C.P.down && !C.req.active) idlePlay();      // 고고가 조르는 중이면 혼자 놀러 가지 않는다
  } else R.idle = 0;
}

// ───────────────────────── 쉴 때 조르는 부탁(껍데기 engine/act.js 가 때를 맞춘다 — 자료 LAB.ask) ─────────────────────────
const MIME = { under: 'peek', on: 'reachHigh', in: 'openLid', behind: 'peekBehind', open: 'openLid', close: 'pat' };   // 몸짓 도움: 그 낱말을 고고가 몸으로
/** 몸짓 도움(16초): 그 물건 쪽으로 돌아서서 낱말을 몸으로 흉내 낸다(밑 = 고개 숙여 들여다보기 · 위 = 높이 뻗기 · 안 · 열기 = 뚜껑 열기 · 뒤 = 뒤를 들여다보기 · 닫기 = 톡톡). */
function mime(w, on) {
  if (!on) { gogo.pose('lean', 0); if (s.act && s.act.name === MIME[w]) s.act = null; return; }
  if (brain.busy || G.hid) return; const a = C.req.now;
  brain.run(async tok => { if (a) { thingAt(a.thing, v2); await brain.face(tok, turnTo(v2)); gogo.lookAt(v2); } gogo.act(MIME[w] || 'look'); if (w === 'under') gogo.pose('lean', 0.9); await brain.wait(tok, 1.8); gogo.pose('lean', 0); if (s.act && s.act.name === MIME[w]) s.act = null; });
}
/** 못 들어주면(22초): 고고가 그리로 걸어가 제 손으로 하고 킥킥 웃는다(틀렸다는 표시 없음). */
function selfDo(a) {
  const k = a.want.split('=')[1], f = a.thing; if (G.hid) return;
  brain.run(async tok => {
    const st = T.STAND[f] || T.STAND.box, sx = f === 'box' ? B.x - 0.86 : st[0];
    if (Math.hypot(s.pos.x - sx, s.pos.z - st[1]) > 0.4) await brain.walk(tok, sx, st[1]);
    thingAt(f, v2); await brain.face(tok, turnTo(v2)); gogo.lookAt(v2);
    if (k === 'close.box') { gogo.act('pat'); await brain.wait(tok, 0.45); if (N && N.lidStay) shut('box.in', 'box', 'gogo'); }
    else if (k === 'behind.box') { gogo.act('peekBehind'); await brain.wait(tok, 0.7); if (M.spot === 'box.behind' && M.state === 'hid') found('box.behind', 'gogo'); }
    else { const id = k === 'open.box' ? 'box.in' : k; gogo.act(f === 'box' ? 'openLid' : 'liftBlanket'); gogo.pose('reach', 0.6); await brain.wait(tok, T.REACH); gogo.pose('reach', 0); open(id, 'gogo'); if (k === 'open.box') C.shout('open', () => spotAt('box', v3), { by: 'gogo', gap: 0.6 }); }
    await brain.wait(tok, 0.5); gogo.setMood('joy', 1.4); C.say('giggle'); await brain.wait(tok, 1.0);
  });
}
const askSt = {
  /** open = 아이가 방금 누른 곳(1판 부탁 open=bed.under …) · did = 2판에서 방금 한 일(behind.box · open.box · close.box) · lid = 상자 뚜껑(open · shut). */
  read: k => (k === 'open' ? (R.didT > 0 ? R.didOpen : '') : k === 'did' ? (R.didT2 > 0 ? R.did : '') : k === 'lid' ? (N && N.lidStay ? 'open' : 'shut') : undefined),
  at: (thing, out) => { thingAt(thing, out); (R.reqAt || (R.reqAt = V(0, 0, 0))).copy(out); return out; },
  mime, self: selfDo,
  /** 2판 부탁이 시작될 때: "Behind the box!" → 쥐가 상자 뒤로 숨으러 간다 · "Close the box!" → 고고가 뚜껑을 열어 둔다(쥐가 상자에 있었으면 먼저 달아난다). */
  begin: a => {
    if (!N) return;
    if (a.want === 'did=behind.box') sendTo('box.behind');
    else if (a.want === 'did=close.box' && !N.lidStay) { if (SP[M.spot].furn === 'box') sendTo(nextSpot(M.spot)); N.lidStay = true; D.lid.v += 3; tone(260, 180, 0.16, { type: 'sawtooth', g: 0.04 }); }
  },
  /** 들어줬다 — "Open the box!" 는 상자가 열린 순간의 낱말을 고고가 기뻐하며 한 번(상자는 열릴 때 1판의 이름 · In 을 낸다). */
  done: a => { if (N && a.want === 'did=open.box') C.shout('open', () => spotAt('box', v3), { by: 'gogo', gap: 0.6 }); },
};
/** 2판의 새 부탁 — 문장은 자료(r2.asks)에서, 들어준 것으로 보는 것은 「방금 아이가 한 일」. */
const asks2 = N ? [['behind', 'did=behind.box'], ['open', 'did=open.box', 'lid=shut'], ['close', 'did=close.box']].map(([w, want, need]) => ({ say: C.R2.asks.find(q => q.toLowerCase().startsWith(w)), thing: 'box', want, words: [w, 'box'], ...(need ? { need } : {}) })).filter(a => a.say) : null;

function tidy() { brain.stop(); if (G.hid) { G.hid = false; gogo.root.visible = true; s.y = 0; gogo.place(T.HOME[0], T.HOME[1], 0); } G.plan = null; R.pend = null; s.act = null; for (const k in D) { D[k].to = 0; D[k].hold = 0; } if (N) N.lidStay = false; }
const until = async (cond, tick, what) => { for (let i = 0; i < 900; i++) { if (cond()) return true; await tick(); } C.errors.push('until: ' + what); return false; };
const play = {
  first: {
    /** n 번째 해 보이기: 쥐가 숨은 곳을 고고가 연다(첫 번째는 상자 — "In!") → 달아난 쪽을 가리키며 까치발. */
    show() { R.shown = false; brain.run(gogoFind); },
    ready: () => R.shown, ring: () => spotAt(M.spot, v3.set(0, 0, 0)).clone(), r: () => 0.5,
  },
  step(dt) { R.clock += dt; stepMouse(dt); stepWorld(dt); stepSock(dt); stepDust(dt); stepGogo(dt); },
  onDown(e) { tap(pick(e.clientX, e.clientY)); },
  spots: { box: () => spotAt('box.in'), bed: () => spotAt('bed.under'), bedTop: () => V(T.BED[0] + 0.4, 0.85, T.BED[1]), table: () => V(T.TABLE[0] + 0.15, 1.0, T.TABLE[1]), tableUnder: () => spotAt('table.under'),
    drawer: () => spotAt('drawer'), curtain: () => spotAt('curtain'), mouse: () => M.pos.clone().setY(M.pos.y + 0.2), gogo: () => V(s.pos.x, s.y + 0.55, s.pos.z),
    ...(N ? { plant: () => spotAt('plant'), wardrobe: () => V(T2.WARD[0] + 0.12, 1.45, T2.WARD[1] + 0.3) } : {}) },
  askSt, ...(asks2 ? { asks2 } : {}),
  auto: {
    /** 쥐를 그 자리에 숨긴다(고고의 일을 끊고 판을 정돈한 뒤). */
    hide(a) { const id = a === 'box' ? 'box.in' : a; if (!SP[id]) { C.errors.push('hide: 모르는 자리 ' + a); return; } tidy(); M.state = 'hid'; M.spot = id; M.from = null; M.t = 0; M.wig = 0; M.scale = id === 'table.on' ? 0.5 : 1; M.vis = !(id === 'box.in' || id === 'bed.on' || id === 'wardrobe.in'); M.idx = Math.max(M.idx, 1);
      B.legsOn = false; B.x = T.BOX[0]; B.z = T.BOX[1]; R.idle = 0; C.act(); },
    /** 그 자리를 연다(아이가 누른 것과 같은 길). */
    open(a) { const id = a === 'box' ? 'box.in' : a; if (!SP[id] && !DOOR_OF[id]) { C.errors.push('open: 모르는 자리 ' + a); return; } open(id, 'kid'); C.act(); },
    /** 쥐가 지금 숨은 곳을 열어 찾는다(달아나는 중이면 숨을 때까지 기다린다). */
    async find(a, b, tick) { if (await until(() => M.state === 'hid' && !G.hid, tick, '쥐가 숨지 않는다')) { open(M.spot, 'kid'); C.act(); } },
    /** 숨은 고고를 찾는다(숨을 때까지 기다린다). */
    async findGogo(a, b, tick) { if (await until(() => G.hid, tick, '고고가 숨지 않는다')) { open('bed.on', 'kid'); C.act(); } },
    /** drag:가로0:세로0:가로1:세로1(화면의 0~1) — 진짜 손가락처럼 눌러서 끌다 놓는다(끊김 검사 — 누른 곳은 누르는 순간 열린다). */
    async drag(a, b, tick, c, d) { const ev = (n, x, y) => C.canvas.dispatchEvent(new PointerEvent(n, { clientX: x * innerWidth, clientY: y * innerHeight, pointerId: 1, bubbles: true })); ev('pointerdown', +a, +b); for (let i = 1; i <= 24; i++) { ev('pointermove', +a + (+c - +a) * i / 24, +b + (+d - +b) * i / 24); await tick(); } ev('pointerup', +c, +d); },
  },
  summary: () => ({ open: R.open, finds: R.finds, mouse: { state: M.state, spot: M.spot, x: +M.pos.x.toFixed(2), y: +M.pos.y.toFixed(2), z: +M.pos.z.toFixed(2) }, box: { legs: +B.legs.toFixed(2), x: +B.x.toFixed(2), z: +B.z.toFixed(2) }, gogoHid: G.hid,
    doors: Object.fromEntries(Object.entries(D).map(([k, d]) => [k, +d.x.toFixed(2)])), lamp: +R.lampK.toFixed(2), sock: R.sock.st, dust: R.dust.st,
    ...(N ? { r2: { arrived: ['wardrobe', 'plant'], ward: D.ward.hold > 1e8 ? 'open' : 'shut', lid: N.lidStay ? 'open' : 'shut', did: R.did, used: { ...N.used } } } : {}) }),
};
// 세로 화면에서는 조금 더 다가가 위를 본다(가구 셋이 다 들어오는 만큼만)
const fit = () => stage.view(innerWidth < innerHeight ? T.CAM_TALL : T.CAM, 5, true); stage.st.onResize = fit; fit();
C.start(play);
