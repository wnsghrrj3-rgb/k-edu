/* 정원 — 마을 뒤 언덕의 작은 뜰(학습설계 v1 · 2장 · 묶음 8-0). 낱말 하나 = 식물 한 포기.
 * 사다리의 칸(engine/ladder.js)이 식물의 모습이다: 1 씨앗 → 2 새싹 → 3 꽃봉오리 → 4 꽃 → 5 열매. 칸이 0 인 낱말은 자리도 없다.
 * 아이 화면에는 수 · 막대 · 등급이 없다 — 식물이 자랄 뿐이다. 정답 · 점수 · 설명 글 없음.
 * 일어나는 일: 들어오면 고고가 물뿌리개로 물을 주고 있다. 오늘 자란 낱말(ladder.grewToday)은 자라기 전 모습으로 서 있다가
 *   고고가 물을 주면 하나씩 쑥 자란다. 자란 것이 없으면 고고는 물을 주며 돌아다닌다.
 *   식물을 누르면 통통 흔들리고 그 낱말이 뜨고 들린다(기록하지 않는다 — 정원에서 누른 것은 배움의 증거가 아니다). 빈 땅을 누르면 고고가 걸어간다. 옆으로 끌면 뜰을 둘러본다.
 * 저장: 이 파일은 저장소를 만지지 않는다(읽는 것도 ladder 를 거친다). 사다리에 먹이는 것은 확인 명령 rec 뿐이다.
 * 자리: 같은 활동(HOME[w])에서 배운 낱말은 한 두둑에 모인다(이름들은 '이름' 두둑). 두둑은 만난 차례로 가운데부터 채운다.
 * 확인용 주소: ?mute · ?fake=big:2,small:3 · ?fake=all:4 · ?auto=명령,…
 *   rec:낱말:종류[:결과](= ladder.feed — 종류 heard · listen · pick · cross · sentence) · day:n(오늘을 n 일 뒤로) · water(고고가 자랄 것에 물을 준다) · enter(막 들어온 것처럼 — 오늘 자란 것이 자라기 전 모습으로 돌아가 저절로 자란다)
 *   touch:낱말 · tap:가로:세로(0~1) · pan:칸(-1~1) · step:초
 *   → 제목에 plants({ 낱말: 지금 보이는 모습 1~5 }) · rungs · grew · said · stored · errors */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createStage, AUTO, Q, clamp, rand } from '../../engine/stage.js';
import { sfx, chirp, tone, hiss, unlock, setMuted, isMuted } from '../../engine/sound.js';
import { createVoice } from '../../engine/voice.js';
import { createSparks } from '../../engine/fx.js';
import { createBrain } from '../../engine/brain.js';
import { runAuto } from '../../engine/auto.js';
import { createActor } from '../../engine/actor.js';
import { ladder, HOME } from '../../engine/ladder.js';
import { LEARN } from '../../data/learn.js';
import { LAB } from '../../data/lab.js';
import { ZONES } from '../../data/zones.js';

// ───────────────────────── 수치(자료에 없는 것 — 구도 · 자리 · 연출의 때) ─────────────────────────
const T = {
  CAM: { AIM: [0, 0.55, -1.0], TILT: 31, FOV: 30, HALF_W: 4.8, MIN_DIST: 9.5 },
  HW: { MIN: 2.5, WIDE: 4.8, TALL: 2.7, PAD: 1.5 },        // 가로로 담는 반 너비: 포기가 적을 때 · 가로 화면 · 세로 화면의 끝 · 포기 바깥으로 두는 여유
  DEPTH: { NEAR: [-0.05, 1.65], FAR: -9.2, TALL: 1.1 },      // 화면 아래 끝에 닿는 땅(z): 가운데 줄만 쓸 때 · 앞줄까지 쓸 때 · 화면 위 끝에 닿아야 하는 땅(문의 아치까지 보이게) · 세로 화면에서 아래에 더 두는 여유(가장자리 단추에 포기가 가리지 않게)
  PAN: 5,                                                  // 카메라가 옆으로 따라가는 빠르기(1/초)
  BED: { ROWS: [-0.95, 0.8, -2.7], PITCH: 2.7, DX: 0.5, DZ: 0.5, PER: 8,                                   // 두둑: 줄의 깊이(가운데 · 앞 · 뒤) · 칸 사이 · 포기 사이 · 한 두둑의 포기 수
    SLOTS: [[0, 0], [1, 0], [-1, 0], [0, 1], [1, 1], [-1, 1], [0, 2], [1, 2], [-1, 2], [2, 0], [-2, 0], [2, 1], [-2, 1], [2, 2], [-2, 2], [3, 0], [-3, 0], [3, 1], [-3, 1], [3, 2], [-3, 2]],   // 두둑을 놓는 차례 [가로 칸, 줄] — 가운데 줄의 가운데부터(적을 때는 한 줄에 모인다)
    SLOTS_TALL: [[0, 0], [0, 1], [0, 2], [1, 0], [-1, 0], [1, 1], [-1, 1], [1, 2], [-1, 2], [2, 0], [-2, 0], [2, 1], [-2, 1], [2, 2], [-2, 2], [3, 0], [-3, 0], [3, 1], [-3, 1], [3, 2], [-3, 2]] },   // 세로 화면: 가운데 칸을 앞뒤로 먼저 채운다(좁은 화면에 적은 포기가 한눈에 — 돌리면 다시 놓는다)
  LANES: [1.72, -0.07, -1.82, -3.42],                      // 고고가 다니는 고랑(앞마당 · 앞줄 뒤 · 가운데 줄 뒤 · 뒷줄 뒤)
  STAND: 0.32,                                             // 물을 줄 때 포기 뒤 고랑에서 옆으로 살짝 비켜 서는 거리(얼굴은 아이 쪽 — 포기를 가리지 않는다)
  PLANT: 1.3, MOUND: 1.3,                                  // 식물 · 두둑의 크기
  GROW: { K: 130, C: 9.5, FROM: 0.12, KICK: 3.6, OLD: 0.16, GAP: 0.62 },   // 자랄 때의 용수철(세기 · 잦아듦 · 처음 크기 · 처음 빠르기) · 앞 모습이 꺼지는 시간 · 두 칸을 자랄 때 사이
  BOUNCE: { K: 190, C: 9, TAP: 3.4, WATER: 1.5 },          // 통통: 용수철 · 누를 때 · 물 맞을 때의 세기
  SWAY: [1.5, 0.045, 1.05, 0.028, 0.018],                  // 숨 쉬듯 흔들림: 옆 빠르기 · 각 · 앞뒤 빠르기 · 각 · 키가 늘었다 주는 정도
  POUR: { SEC: 1.0, GROW_AT: 0.5, RATE: 46, FLY: 0.42, TILT: 0.8, FIRST: 1.3 },   // 물 주기: 길이 · 이만큼 지나 자란다 · 초당 물방울 · 물방울이 날아가는 시간 · 물뿌리개 기울기 · 들어왔을 때 이미 붓고 있는 길이
    ROAM: [1.6, 3.4],                                        // 자랄 것이 없을 때 다음 포기로 가기까지 쉬는 사이
  WALK_MAX: 3.2, HOP: 0.55, LEAP: [1.1, 2.4, 0.46],        // 한 번 걷는 데 기다리는 끝 · 두둑을 뛰어넘는 시간 · 멀면 폴짝폴짝 간다(이보다 멀 때 · 한 번에 가는 거리 · 걸리는 시간)
  PICK_PX: 46, DRAG_PX: 12, LOOK: 2.2,                     // 포기를 누른 것으로 치는 거리(화면) · 이만큼 끌면 둘러보기 · 고고가 누른 포기를 보는 시간
  FENCE: { X: 10.4, Z: -3.75 },                            // tools/make_garden.py 와 맞춘다
  SKY: ['#a9dcf7', '#d9f0f4', '#fff0c8'], FOG: ['#eef3cf', 17, 58],      // 하늘 · 아침 안개
  // 낱말을 처음 배운 활동마다 꽃의 색과 꼴(0 데이지 · 1 튤립 · 2 수국 공 · 3 별꽃). 이름들은 낱말마다 옅은 색을 돌려 쓴다.
  LOOK_OF: { size: ['#ff8a4c', 0], float: ['#74bdff', 3], potion: ['#e07bff', 2], frost: ['#9be6f5', 1], restaurant: ['#ffd23f', 0], burger: ['#ff6f91', 1], T1: ['#f4483f', 2], T2: ['#3fc4b2', 0],
    D1: ['#9a7cf0', 3], D2: ['#5f80ee', 1], M1: ['#ff9ed2', 2], M2: ['#c9b3ff', 0], B1: ['#ffb03f', 3], B2: ['#ff5fa8', 0] },
  COLOR_WORD: { 'c-red': '#f4483f', 'c-blue': '#5f9bff', 'c-yellow': '#ffd23f', 'c-pink': '#ff8fc0', 'c-purple': '#a77cf0', 'c-orange': '#ff9a3c', 'c-green': '#7fd36a', 'c-brown': '#b07a4a', 'c-white': '#ffffff' },   // 색 낱말의 포기는 그 색으로 핀다(「Red」가 보라 꽃 위에 뜨지 않게 — 꼴은 활동의 것)
  NAME_LOOKS: ['#ffffff', '#ffe9a8', '#ffd0dc', '#d6ecff', '#e6d8ff', '#d9f5c2'],
};
const STAGES = { 1: ['seed'], 2: ['sprout'], 3: ['bud_g', 'bud_c'], 4: ['flower_g', 'flower_y', 'fl#_c'], 5: ['fruit_g', 'fruit_c'] };   // 모습마다 찍는 조각(fl#_c = 그 포기의 꽃 꼴)
const PARTS = ['mound', 'seed', 'sprout', 'bud_g', 'bud_c', 'flower_g', 'flower_y', 'fl0_c', 'fl1_c', 'fl2_c', 'fl3_c', 'fruit_g', 'fruit_c'], MAX = 128;

// ───────────────────────── 무대 ─────────────────────────
const canvas = document.getElementById('c'), sndEl = document.getElementById('snd'); if (AUTO) document.body.classList.add('auto');
const stage = createStage({ canvas, sky: T.SKY, cam: T.CAM, hemi: ['#fff3dc', '#a9cf7c', 1.0], sun: { color: '#ffe6b8', power: 2.7, pos: [-5.5, 8, 5.5], box: [-11, 11, 7, -7] }, exposure: 1.0 }), { scene, camera } = stage;
scene.fog = new THREE.Fog(T.FOG[0], T.FOG[1], T.FOG[2]);
const pack = await new GLTFLoader().loadAsync(new URL('../../assets/garden.glb?v=1', import.meta.url).href), part = {};
pack.scene.traverse(o => { if (o.isMesh) part[o.name] = o; });
part.garden.receiveShadow = true; scene.add(part.garden);
const canObj = part.can; canObj.castShadow = true; canObj.rotation.order = 'YXZ'; scene.add(canObj);
const inst = {}; { const zero = new THREE.Matrix4().makeScale(0, 0, 0), white = new THREE.Color('#fff');
  for (const n of PARTS) { const m = new THREE.InstancedMesh(part[n].geometry, part[n].material, MAX); m.frustumCulled = false; m.receiveShadow = n === 'mound'; for (let i = 0; i < MAX; i++) { m.setMatrixAt(i, zero); if (n.endsWith('_c')) m.setColorAt(i, white); } scene.add(m); inst[n] = m; } }
const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.024, 6, 5), new THREE.MeshBasicMaterial({ color: '#8fd6ff' }), 64), DR = Array.from({ length: 64 }, () => ({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3() })); drops.frustumCulled = false; scene.add(drops);
const gogo = await createActor(scene, { model: 'gogo' }), s = gogo.state; gogo.root.traverse(o => { if (o.isMesh) o.receiveShadow = !o.name.startsWith('GogoEyes'); });
const fx = createSparks(scene, 300), v3 = new THREE.Vector3(), v3b = new THREE.Vector3(), vWord = new THREE.Vector3(), vLook = new THREE.Vector3(), errors = [];
const voice = createVoice({ el: document.getElementById('word'), screenOf: stage.screenOf });            // onSaid 를 달지 않는다 — 정원에서 들은 낱말은 기록하지 않는다
const brain = createBrain(gogo, { bounds: { X: T.FENCE.X - 0.8, Z0: T.FENCE.Z + 0.6, Z1: 2.5 }, onEnd: () => { G.lookT = 0; gogo.lookAt(camera.position); } }), { run, wait, until, face } = brain;
const say = kind => chirp(kind, 1), handBone = gogo.bones.hand_R || gogo.bones.fore_R, ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const G = { clock: 0, x: 0, to: 0, az: T.CAM.AIM[2], azTo: T.CAM.AIM[2], hw: T.HW.MIN, hwTo: T.HW.MIN, lim: [0, 0], userT: 0, pourT: 0, pourAt: new THREE.Vector3(), pourAcc: 0, tilt: 0, water: !AUTO, waterIn: 0, roam: 0, roamN: 0, lookT: 0, touched: [], watered: 0, drop: 0, first: 0, tall: innerWidth < innerHeight };

// ───────────────────────── 식물 ─────────────────────────
const plants = [], plantOf = {}, beds = [], bedOf = {};
const textOf = w => (LAB.words[w] && LAB.words[w].text) || (ZONES.words[w] && ZONES.words[w].text) || w[0].toUpperCase() + w.slice(1);      // 낱말의 글: 자료에서, 없으면 첫 글자만 크게
const hash = w => { let h = 7; for (const c of w) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };
/** 그 낱말의 포기를 만든다(자리는 만난 차례로 — 같은 활동의 낱말은 한 두둑에). shown = 지금 보이는 모습(0 = 아직 안 보인다). */
function addPlant(w, shown) {
  if (plantOf[w] || plants.length >= MAX) return plantOf[w]; const home = HOME[w] || 'name', B = T.BED;
  let bed = bedOf[home]; if (!bed || bed.n >= B.PER) { const k = beds.length; if (k >= B.SLOTS.length) return null; bed = bedOf[home] = { k, x: 0, z: 0, row: 0, n: 0, home }; beds.push(bed); placeBed(bed); }
  const k = bed.n++, c = [1, 2, 0, 3][k % 4], back = k >= 4, h = hash(w), look = T.LOOK_OF[home], ox = (c - 1.5) * B.DX + (back ? B.DX / 4 : -B.DX / 4), oz = back ? -B.DZ / 2 : B.DZ / 2;
  const p = { w, i: plants.length, bed, ox, oz, x: bed.x + ox, z: bed.z + oz, shown, from: 0, old: 0, k: 1, kv: 0, mk: shown ? 1 : 0, mv: 0, b: 0, bv: 0, l: 0, lv: 0,
    ph: (h % 628) / 100, yaw: ((h % 61) / 60 - 0.5) * 0.5, size: T.PLANT * (0.93 + (h % 16) / 100), shape: look ? look[1] : h % 4, color: new THREE.Color(T.COLOR_WORD[(LAB.words[w] || {}).cls] || (look ? look[0] : T.NAME_LOOKS[h % T.NAME_LOOKS.length])) };
  p.color.multiplyScalar(0.94 + (h % 13) / 100);
  for (const n of PARTS) if (n.endsWith('_c')) { inst[n].setColorAt(p.i, p.color); inst[n].instanceColor.needsUpdate = true; }
  plants.push(p); plantOf[w] = p; reframe(); return p;
}
/** 두둑의 자리(가로 · 세로 화면마다 놓는 차례가 다르다). */
function placeBed(bed) { const sl = (G.tall ? T.BED.SLOTS_TALL : T.BED.SLOTS)[bed.k]; bed.x = sl[0] * T.BED.PITCH; bed.row = sl[1]; bed.z = T.BED.ROWS[sl[1]]; }
/** 화면을 돌리면 두둑을 다시 놓는다(포기는 제 두둑을 따라간다). */
function relayout() { for (const b of beds) placeBed(b); for (const p of plants) { p.x = p.bed.x + p.ox; p.z = p.bed.z + p.oz; } }
const partsOf = (p, st) => (STAGES[st] || []).map(n => n.replace('#', p.shape));
const M4 = new THREE.Matrix4(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0), qq = new THREE.Quaternion(), ee = new THREE.Euler(0, 0, 0, 'YXZ'), sc = new THREE.Vector3(), ps = new THREE.Vector3();
const hide = (p, st) => { for (const n of partsOf(p, st)) inst[n].setMatrixAt(p.i, ZERO); };
const top = (p, out) => out.set(p.x, (p.shown >= 4 ? 0.62 : p.shown === 3 ? 0.5 : p.shown === 2 ? 0.26 : 0.2) * p.size, p.z + 0.04);
/** 한 칸 자란다: 앞 모습은 납작하게 꺼지고 새 모습이 용수철로 쑥 올라온다. */
function grow(p, n) {
  if (p.old > 0) hide(p, p.from); p.from = p.shown; p.old = p.from ? 1 : 0; p.shown = n; p.k = T.GROW.FROM; p.kv = T.GROW.KICK; p.bv += 1.2;
  sfx.spark(true); tone(520 + n * 90, 780 + n * 110, 0.16, { type: 'triangle', g: 0.1, at: 0.05 }); fx.spark(top(p, v3), n >= 5 ? '#fff3b0' : '#eaffc2', n >= 5 ? 22 : 12, 0.14, 1.3);
}
function stepPlants(dt) {
  const c = G.clock, S = T.SWAY, GR = T.GROW, BO = T.BOUNCE;
  for (const p of plants) {
    p.mv += (150 * ((p.shown ? 1 : 0) - p.mk) - 13 * p.mv) * dt; p.mk += p.mv * dt;
    if (p.mk > 0.001 || p.shown) { ps.set(p.x, 0, p.z); qq.identity(); sc.set(T.MOUND * p.mk, T.MOUND * Math.max(0.01, p.mk * (1 - p.b * 0.3)), T.MOUND * p.mk); inst.mound.setMatrixAt(p.i, M4.compose(ps, qq, sc)); }
    if (!p.shown) continue;
    p.kv += (GR.K * (1 - p.k) - GR.C * p.kv) * dt; p.k += p.kv * dt; p.bv += (-BO.K * p.b - BO.C * p.bv) * dt; p.b += p.bv * dt; p.lv += (-BO.K * 0.6 * p.l - BO.C * 0.7 * p.lv) * dt; p.l += p.lv * dt;
    const tall = p.shown >= 3 ? 1 : 0.45, br = 1 + S[4] * Math.sin(c * 2.1 + p.ph);
    ee.set(Math.sin(c * S[2] + p.ph * 1.7) * S[3] * tall, p.yaw, Math.sin(c * S[0] + p.ph) * S[1] * tall + p.l); qq.setFromEuler(ee); ps.set(p.x, 0.045 * T.MOUND * p.mk, p.z);
    const k = Math.max(0.01, p.k), ky = k * br * (1 + p.b * 0.55 + (p.kv > 0 ? p.kv * 0.03 : 0)), kx = k * (1 - p.b * 0.3) / Math.sqrt(br);
    sc.set(p.size * kx, p.size * Math.max(0.01, ky), p.size * kx); M4.compose(ps, qq, sc); for (const n of partsOf(p, p.shown)) inst[n].setMatrixAt(p.i, M4);
    if (p.old > 0) { p.old -= dt / GR.OLD; if (p.old <= 0) hide(p, p.from); else { sc.set(p.size * (1 + 0.25 * (1 - p.old)), p.size * p.old * p.old, p.size * (1 + 0.25 * (1 - p.old))); M4.compose(ps, qq, sc); for (const n of partsOf(p, p.from)) inst[n].setMatrixAt(p.i, M4); } }
    if (p.shown === 5 && Math.random() < dt * 0.55) fx.spark(v3.set(p.x + rand(-0.08, 0.08), 0.66 * p.size, p.z + 0.1), '#fff6c2', 1, 0.05, 0.25, { up: true, life: [0.5, 0.9] });   // 열매가 반짝인다
  }
  for (const n of PARTS) inst[n].instanceMatrix.needsUpdate = true;
}
/** 사다리와 맞춘다: 만난 낱말(칸 1 넘게)의 포기를 만든다. first = 들어올 때(오늘 자란 것은 자라기 전 모습으로 세운다). */
function sync(first) {
  const grew = first ? ladder.grewToday() : null;
  for (const [w, n] of ladder.words()) if (n >= 1 && !plantOf[w]) addPlant(w, first ? (w in grew ? Math.min(grew[w], n) : n) : 0);
}
/** 자랄 것 가운데 고고에게 가장 가까운 포기. */
const pending = () => { let best = null, bd = 1e9; for (const p of plants) if (p.shown < ladder.rung(p.w)) { const d = Math.abs(p.x - s.pos.x) + Math.abs(p.z - s.pos.z); if (d < bd) { bd = d; best = p; } } return best; };

// ───────────────────────── 구도(포기가 적으면 다가가고, 많으면 옆으로 끌어 본다) ─────────────────────────
function reframe() {
  if (innerWidth < 2 || innerHeight < 2) return;                          // 아직 크기가 없는 화면(가려진 탭)에서는 재지 않는다
  const tall = innerWidth < innerHeight; if (tall !== G.tall) { G.tall = tall; relayout(); }
  let a = 1e9, b = -1e9; for (const p of plants) { a = Math.min(a, p.x); b = Math.max(b, p.x); } if (!plants.length) { a = -0.6; b = 0.6; }
  const C = T.CAM, t = C.TILT * Math.PI / 180, h = C.FOV * Math.PI / 360, asp = innerWidth / innerHeight, near = T.DEPTH.NEAR[beds.some(b => b.row === 1) ? 1 : 0] + (asp < 1 ? T.DEPTH.TALL : 0); G.near = near;
  const dMin = ((near - T.DEPTH.FAR) / (1 / Math.tan(t - h) - 1 / Math.tan(t + h)) - C.AIM[1]) / Math.sin(t), floor = dMin * Math.tan(h) * asp;      // 깊이를 다 담으려면 이만큼은 물러나야 한다
  const need = (b - a) / 2 + T.HW.PAD, max = Math.max(floor, innerWidth < innerHeight ? T.HW.TALL : T.HW.WIDE), mid = (a + b) / 2; G.hwTo = clamp(need, Math.max(T.HW.MIN, floor), max);
  G.lim = need > max ? [a - T.HW.PAD + max, b + T.HW.PAD - max] : [mid, mid]; G.to = clamp(G.to, G.lim[0], G.lim[1]);
  const d = Math.max(C.MIN_DIST * G.hwTo / C.HALF_W, G.hwTo / (Math.tan(h) * asp)); G.azTo = near - d * Math.cos(t) + (C.AIM[1] + d * Math.sin(t)) / Math.tan(t + h);      // 화면 아래 끝이 near 에 닿게 보는 곳을 맞춘다
}
stage.st.onResize = reframe;
function stepCam(dt, now) { const k = now || !isFinite(G.hw + G.az + G.x) ? 1 : 1 - Math.exp(-T.PAN * dt); if (k === 1) { G.x = G.to; G.hw = G.hwTo; G.az = G.azTo; } G.x += (G.to - G.x) * k; G.hw += (G.hwTo - G.hw) * k; G.az += (G.azTo - G.az) * k; stage.aim.z = G.az; stage.focus(G.x, T.CAM.AIM[1], G.hw, true); }
const follow = x => { if (G.userT <= 0) G.to = clamp(x, G.lim[0], G.lim[1]); };

// ───────────────────────── 고고의 일 ─────────────────────────
const behind = z => T.LANES.find(l => l < z) ?? T.LANES[T.LANES.length - 1];      // 그 포기 뒤의 고랑(고고는 뒤에 서서 아이 쪽을 보고 물을 준다)
const lane = z => T.LANES.reduce((a, b) => Math.abs(b - z) < Math.abs(a - z) ? b : a);
/** 그 자리로 간다: 고랑을 따라 가고, 다른 고랑으로 건너갈 때는 두둑을 폴짝 뛰어넘는다(식물을 밟지 않는다). */
async function moveTo(tok, x, z) {
  const L = lane(z); let cur = lane(s.pos.z); x = clamp(x, -brain_X, brain_X);
  if (cur !== L) { await walkTo(tok, x, s.pos.z);
    while (cur !== L) { const i = T.LANES.indexOf(cur), nx = T.LANES[i + Math.sign(T.LANES.indexOf(L) - i)];
      brain.hop(s.pos.x, nx, 0, 'ground', T.HOP); sfx.whoosh(); await until(tok, () => !brain.B.hop, 1.6); cur = nx; } }
  await walkTo(tok, x, L);
}
const brain_X = T.FENCE.X - 0.8;
async function walkTo(tok, x, z) {
  for (let d = Math.hypot(x - s.pos.x, z - s.pos.z), n = 0; d > T.LEAP[0] && n < 12; d = Math.hypot(x - s.pos.x, z - s.pos.z), n++) { const k = Math.min(T.LEAP[1], d) / d; brain.hop(s.pos.x + (x - s.pos.x) * k, s.pos.z + (z - s.pos.z) * k, 0, 'ground', T.LEAP[2]); await until(tok, () => !brain.B.hop, 1.5); }
  if (Math.hypot(x - s.pos.x, z - s.pos.z) < 0.08) return; gogo.goTo(x, z); await until(tok, () => !s.target, T.WALK_MAX); s.target = null; }
/** 포기 옆 고랑에 비켜 선다(카메라에서 포기가 가려지지 않게 옆으로). */
async function goNear(tok, x, z) {
  const side = s.pos.x >= x ? 1 : -1, L = behind(z); await moveTo(tok, x + side * T.STAND, L);
  await face(tok, Math.atan2(x - s.pos.x, z - s.pos.z));
}
/** 물을 붓는다(sec 초). 물방울은 매 장면이 낸다 — 일이 끊겨도 남은 물만 떨어지고 끝난다. */
function pour(x, y, z, sec) { G.pourT = sec; G.pourAt.set(x, y, z); hiss(sec * 0.8, { g: 0.035, f: 3400, q: 0.8 }); }
/** 자랄 것에 물을 준다: 하나씩 찾아가 붓고, 그 포기가 한 칸씩 쑥 자란다. */
function waterAll() {
  run(async tok => {
    for (let p = pending(); p; p = pending()) {
      follow(p.x); gogo.setMood('smile', 2); await goNear(tok, p.x, p.z); gogo.lookAt(v3.set(p.x, 0.3, p.z));
      const lead = G.first || T.POUR.GROW_AT; G.first = 0;                                    // 들어왔을 때의 첫 포기는 자라기 전 모습을 잠깐 보여 준다
      pour(p.x, 0.25, p.z, lead + T.POUR.SEC - T.POUR.GROW_AT + T.GROW.GAP * Math.max(0, ladder.rung(p.w) - p.shown - 1)); await wait(tok, lead);
      while (p.shown < ladder.rung(p.w)) { grow(p, p.shown + 1); G.watered++; await wait(tok, T.GROW.GAP); }
      gogo.act(p.shown >= 4 ? 'cheer' : 'surprise', { mood: 'joy' }); say(p.shown >= 4 ? 'joy' : 'wow'); await wait(tok, 0.75);
    }
    G.roam = rand(...T.ROAM);
  });
}
/** 자랄 것이 없을 때: 아무 포기에나(없으면 풀밭에) 물을 준다. now = 걸어가지 않고 그 자리에서(들어왔을 때 이미 붓고 있다). */
function tend(now) {
  const all = plants.filter(p => p.shown), seen = all.filter(p => Math.abs(p.x - G.x) < G.hw - 0.6), live = seen.length ? seen : all, p = live.length ? live[(G.roamN++ * 7 + 3) % live.length] : null,      // 화면에 보이는 포기 가운데서 고른다(카메라는 따라가지 않는다 — 아이가 보던 곳을 그대로 둔다)
    x = p ? p.x : [-1.3, 1.2, 0.2][G.roamN % 3], z = p ? p.z : [-1.0, -0.6, -1.3][G.roamN++ % 3];
  if (now) stand(x, z);
  run(async tok => {
    if (!now) await goNear(tok, x, z);
    gogo.lookAt(v3.set(x, 0.3, z)); gogo.setMood('smile', 2); pour(x, p ? 0.25 : 0.03, z, now ? T.POUR.FIRST : T.POUR.SEC); await wait(tok, T.POUR.FLY + 0.15); if (p) p.bv += T.BOUNCE.WATER; await wait(tok, (now ? T.POUR.FIRST : T.POUR.SEC) - T.POUR.FLY + 0.2);
    if (!now && G.roamN % 3 === 0) { await face(tok, 0); gogo.act('look'); await wait(tok, 1.2); }
    G.roam = rand(...T.ROAM);
  });
}
const stand = (x, z) => { const L = behind(z); gogo.place(x + T.STAND, L, Math.atan2(-T.STAND, z - L)); s.target = null; s.faceTo = null; };
/** 막 들어왔다: 오늘 자란 포기는 자라기 전 모습으로 서 있고, 고고는 이미 그 곁에서 물을 주고 있다(곧 하나씩 자란다). 자란 것이 없으면 아무 포기에나 물을 주고 있다. */
function enter() {
  const grew = ladder.grewToday(); brain.stop(); G.pourT = 0;
  for (const p of plants) { const n = ladder.rung(p.w), was = p.w in grew ? Math.min(grew[p.w], n) : n; if (p.shown === was) continue;
    hide(p, p.shown); if (p.old > 0) hide(p, p.from); p.old = 0; p.shown = was; p.k = 1; p.kv = 0; if (!was) { p.mk = p.mv = 0; inst.mound.setMatrixAt(p.i, ZERO); } }
  const p0 = pending();
  if (p0) { stand(p0.x, p0.z); gogo.lookAt(v3.set(p0.x, 0.3, p0.z)); G.water = true; G.waterIn = 0; G.first = T.POUR.FIRST; G.userT = 0; follow(p0.x); stepCam(0, true); } else tend(true);
}
function pet() { run(async tok => { gogo.act('jump', { mood: 'joy' }); say('joy'); s.sizeV += 1.0; fx.spark(v3.set(s.pos.x, 1.1, s.pos.z), '#ffc4d6', 8, 0.25, 0.9); await wait(tok, 0.9); G.roam = rand(...T.ROAM); }); }

// ───────────────────────── 손 ─────────────────────────
const P = { down: false, x: 0, y: 0, x0: 0, y0: 0, moved: 0, to0: 0, wpp: 0, hit: false };
/** 그 포기를 눌렀다: 통통 흔들리고 낱말이 뜨고 들린다. 고고가 그쪽을 본다. */
function touch(p) {
  p.bv += T.BOUNCE.TAP; p.lv += (p.i % 2 ? 1 : -1) * 2.2; tone(560, 840, 0.09, { type: 'triangle', g: 0.09 }); fx.spark(top(p, v3), '#fff3b0', 5, 0.1, 0.8); G.touched.push(p.w);
  const d = LAB.words[p.w]; voice.word(textOf(p.w), () => top(p, vWord), { name: true, quiet: true, by: 'plant', cls: (d && d.cls) || 'name' });
  vLook.set(p.x, 0.35, p.z); G.lookT = T.LOOK; gogo.lookAt(vLook); if (!brain.busy) gogo.setMood('smile', 1.5);
}
function plantAt(x, y) { let best = null, bd = 1e9; for (const p of plants) { if (!p.shown) continue; const c = stage.screenOf(v3.set(p.x, (p.shown >= 3 ? 0.36 : 0.14) * p.size, p.z)), r = Math.max(T.PICK_PX, innerHeight * 0.05 * (T.HW.WIDE / G.hw)), d = Math.hypot(c.x - x, c.y - y); if (d < r && d < bd) { bd = d; best = p; } } return best; }
function down(x, y) {
  P.down = true; P.x = P.x0 = x; P.y = P.y0 = y; P.moved = 0; P.to0 = G.to; P.hit = false; unlock();
  const a = stage.worldOn(ground, x, y, v3) ? v3.x : 0, b = stage.worldOn(ground, x + 100, y, v3b) ? v3b.x : 0; P.wpp = (b - a) / 100;
  const p = plantAt(x, y); if (p) { P.hit = true; touch(p); return; }
  const c = stage.screenOf(v3.set(s.pos.x, s.y + 0.55, s.pos.z)); if (Math.hypot(c.x - x, c.y - y) < Math.max(70, innerHeight * 0.08)) { P.hit = true; pet(); }
}
function move(x, y) { P.x = x; P.y = y; if (!P.down) return; P.moved = Math.max(P.moved, Math.hypot(x - P.x0, y - P.y0)); if (P.moved > T.DRAG_PX && G.lim[1] > G.lim[0]) { G.userT = 5; G.to = clamp(P.to0 - (x - P.x0) * P.wpp, G.lim[0], G.lim[1]); } }
function up() {
  if (!P.down) return; P.down = false; if (P.hit || P.moved > T.DRAG_PX) return;
  if (stage.worldOn(ground, P.x, P.y, v3) && v3.z > T.FENCE.Z + 0.2 && v3.z < 3 && Math.abs(v3.x) < T.FENCE.X) { const x = v3.x, z = Math.min(v3.z, G.near - 0.45); fx.spark(v3.setY(0.05), '#fff3b0', 4, 0.08, 0.5); run(async tok => { await moveTo(tok, x, z); await face(tok, 0); G.roam = rand(...T.ROAM) + 1.5; }); }   // 빈 땅 → 고고가 걸어간다
}
canvas.addEventListener('pointerdown', e => { try { canvas.setPointerCapture(e.pointerId); } catch (_) {} down(e.clientX, e.clientY); });
canvas.addEventListener('pointermove', e => move(e.clientX, e.clientY)); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
sndEl.classList.toggle('off', isMuted()); sndEl.addEventListener('click', () => { setMuted(!isMuted()); sndEl.classList.toggle('off', isMuted()); });
document.getElementById('again').addEventListener('click', () => voice.again());

// ───────────────────────── 매 장면 ─────────────────────────
function stepWater(dt) {
  const pouring = G.pourT > 0; if (pouring) G.pourT -= dt; G.tilt += ((pouring ? T.POUR.TILT : 0) - G.tilt) * Math.min(1, 9 * dt); gogo.pose('poke', pouring ? 1 : 0);
  // 물뿌리개는 고고의 오른손에 들려 있다(손을 따라 흔들린다)
  gogo.root.updateMatrixWorld(true); handBone.getWorldPosition(v3); canObj.position.copy(v3); canObj.position.y -= 0.02 * s.size; canObj.rotation.set(G.tilt, s.heading + 0.25 * (1 - G.tilt), 0); canObj.scale.setScalar(s.size * 1.2); canObj.updateMatrixWorld(true);
  if (pouring && G.tilt > T.POUR.TILT * 0.55) { G.pourAcc += dt * T.POUR.RATE; canObj.localToWorld(v3.set(0, -0.01, 0.39));
    while (G.pourAcc >= 1) { G.pourAcc -= 1; const d = DR[G.drop = (G.drop + 1) % DR.length], f = T.POUR.FLY * rand(0.85, 1.15); d.life = f; d.p.copy(v3);
      d.v.set((G.pourAt.x + rand(-0.09, 0.09) - v3.x) / f, (G.pourAt.y - v3.y) / f + 4.9 * f, (G.pourAt.z + rand(-0.09, 0.09) - v3.z) / f); } }
  for (let i = 0; i < DR.length; i++) { const d = DR[i]; if (d.life > 0) { d.life -= dt; d.v.y -= 9.8 * dt; d.p.addScaledVector(d.v, dt); if (d.life <= 0 && Math.random() < 0.3) fx.spark(d.p, '#d7f1ff', 1, 0.03, 0.5, { life: [0.2, 0.35] }); }
    M4.makeTranslation(d.p.x, d.life > 0 ? d.p.y : -9, d.p.z); drops.setMatrixAt(i, M4); }
  drops.instanceMatrix.needsUpdate = true;
}
function step(dt) {
  G.clock += dt; brain.tick(dt); if (G.userT > 0 && !P.down) G.userT -= dt;
  if (G.lookT > 0 && (G.lookT -= dt) <= 0 && !brain.busy) gogo.lookAt(camera.position);
  // 할 일 고르기: 자랄 것이 있으면 물을 주러 가고(들어온 지 조금 뒤 — 확인 중에는 water 명령으로), 없으면 돌아다니며 물을 준다
  if (!brain.busy && !brain.B.hop && !P.down) { if (G.water && pending()) { if ((G.waterIn -= dt) <= 0) waterAll(); } else if ((G.roam -= dt) <= 0) tend(false); }
  gogo.update(dt); stepWater(dt); stepPlants(dt); stepCam(dt); voice.tick(dt); fx.tick(dt);
}
gogo.on('step', () => sfx.thud(0.6));

// ───────────────────────── 돌리기 ─────────────────────────
sync(true); reframe(); G.x = G.to = clamp(0, G.lim[0], G.lim[1]); G.hw = G.hwTo; G.az = G.azTo; stepCam(0, true);
enter();                                                               // 들어오면 고고가 이미 물을 주고 있다
const summary = () => ({ plants: Object.fromEntries(plants.filter(p => p.shown).map(p => [p.w, p.shown])), rungs: ladder.summary().rungs, grew: ladder.grewToday(), said: voice.said, touched: G.touched, watered: G.watered, pending: plants.filter(p => p.shown < ladder.rung(p.w)).map(p => p.w),
  beds: beds.map(b => b.home + ':' + b.n), gogo: { x: +s.pos.x.toFixed(2), z: +s.pos.z.toFixed(2), mood: s.mood, busy: brain.busy }, cam: { x: +G.x.toFixed(2), hw: +G.hw.toFixed(2), lim: G.lim.map(v => +v.toFixed(2)) }, stored: ladder.stored(), errors: [...errors, ...brain.errors] });
if (LEARN.ladder.length !== 5) errors.push('자료의 사다리가 다섯 칸이 아니다 — 식물의 모습을 다시 맞춰야 한다');
window.__garden = { T, G, plants, plantOf, gogo, step, summary, stage, ladder };
const pressAt = async (x, y, tick) => { down(x, y); for (let i = 0; i < 3; i++) await tick(); up(); };
if (AUTO) runAuto(stage, { step, summary, settle: 20, commands: {
  /** 사다리에 증거 하나(= ladder.feed). 결과를 안 적으면 heard 는 attempted, 그 밖은 independent. */
  rec: (a, b, tick, c) => { const kind = b || 'heard'; if (!['heard', 'listen', 'pick', 'cross', 'sentence'].includes(kind)) { errors.push('rec: 모르는 종류 ' + kind); return; } ladder.feed(a, kind, c || (kind === 'heard' ? 'attempted' : 'independent')); sync(false); },
  day: a => ladder.shiftDay(+a || 1),
  /** 고고가 자랄 것에 물을 준다(평소엔 들어오면 저절로). */
  water: () => { G.water = true; G.waterIn = 0; if (pending()) waterAll(); },
  enter: () => enter(),
  touch: async (a, b, tick) => { const p = plantOf[a]; if (!p || !p.shown) { errors.push('touch: 그 낱말의 포기가 없다 ' + a); return; } G.to = clamp(p.x, G.lim[0], G.lim[1]); stepCam(0, true); const c = stage.screenOf(v3.set(p.x, (p.shown >= 3 ? 0.36 : 0.14) * p.size, p.z)); await pressAt(c.x, c.y, tick); },
  tap: async (a, b, tick) => { await pressAt(+a * innerWidth, +b * innerHeight, tick); },
  /** 뜰을 옆으로 끌어 본다(-1 왼쪽 끝 ~ 1 오른쪽 끝). */
  pan: async (a, b, tick) => { const x0 = innerWidth / 2, y = innerHeight * 0.9; down(x0, y); const want = G.lim[0] + (G.lim[1] - G.lim[0]) * (+a + 1) / 2, dx = P.wpp ? (P.to0 - want) / P.wpp : 0; for (let i = 1; i <= 12; i++) { move(x0 + dx * i / 12, y); await tick(); } up(); for (let i = 0; i < 50; i++) await tick(); },
} }); else { stage.play(step); document.title = 'READY ' + document.title; }
