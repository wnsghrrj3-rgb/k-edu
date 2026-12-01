/* 기차 배달부 — 기차 「의뢰」 시험판(묶음 Q1 · 설계 handoff kedu/영어_플레이_원더랜드_기차의뢰_시험판_v1.md).
 * 준호 12-01: 「내용이 부실 · 몇 번 눌러 보고 끝 · 뭘 배우는지 모르겠고 귀여움뿐」 → 「누르면 들린다」를 「듣고 해야 풀린다」로 바꾼 시험판.
 * 손님이 타면서 내릴 곳을 영어로 말한다("Red house, please!"). 기차를 몰아 맞는 곳 앞에 세우면 손님이 내린다.
 *   틀린 곳 → 손님이 고개를 젓고 다시 말한다("No! Red house!") · 지나침 → "Oh no!" 하고 길이 한 바퀴 돌아 다시 온다. 잃는 것은 없다.
 * 한 판 = 손님 다섯(1단계는 셋). 판 끝에 장부(데려다준 손님 · 내린 곳 · 그 말 · 도장) → 기차에 칸이 늘고 다음 판. 잘하면 다음 단계.
 * 단계: 1 House(그림 늘) · 2 색 집 넷(그림 3초) · 3 나무 · 연못 · 농장(그림 없음) · 4 손님 둘을 한꺼번에 · 5 문장("Stop at the red house, please.").
 * 지금 기차(zones/train/)는 건드리지 않았다 — 모형(train.glb · field.glb)과 공통 엔진(무대 · 고고 · 동물 · 목소리 · 길 · 기록)만 빌려 쓴다.
 * 시험판이라 낱말 · 단계는 이 파일 맨 위에 둔다(통하면 자료 data/ 로 옮긴다). 판 사이의 기록(단계 · 칸)은 아직 남기지 않는다 — 들어올 때마다 1단계부터(?stage=N 으로 바로).
 * 확인용: ?stage=1~5 · ?skip(오늘의 말 건너뛰기) · ?test(돌리지 않고 window.__q 로 장면을 넘긴다) · ?mute */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createStage, Q, clamp, rand } from '../../engine/stage.js';
import { createActor } from '../../engine/actor.js';
import { createCritter } from '../../engine/critter.js?v=81';
import { createVoice } from '../../engine/voice.js';
import { createTrack } from '../../engine/track.js?v=1';
import { createLearn } from '../../engine/learn.js';
import { sfx, tone, hiss, unlock, isMuted, setMuted } from '../../engine/sound.js';

// ───────────────────────── 내릴 곳과 단계(시험판 — 통하면 자료로) ─────────────────────────
const C1 = { red: '#E8574E', blue: '#4E9BE8', yellow: '#FFD24A', green: '#6CC070' };
const PLACES = {
  house:        { say: 'House',          np: 'the house',        label: 'house',        make: () => house(C1.red) },
  house_red:    { say: 'Red house',      np: 'the red house',    label: 'red house',    make: () => house(C1.red) },
  house_blue:   { say: 'Blue house',     np: 'the blue house',   label: 'blue house',   make: () => house(C1.blue) },
  house_yellow: { say: 'Yellow house',   np: 'the yellow house', label: 'yellow house', make: () => house(C1.yellow) },
  house_green:  { say: 'Green house',    np: 'the green house',  label: 'green house',  make: () => house(C1.green) },
  tree_big:     { say: 'The big tree',   np: 'the big tree',     label: 'big tree',     make: () => fieldObj('tree', 1.45) },
  tree_small:   { say: 'The small tree', np: 'the small tree',   label: 'small tree',   make: () => fieldObj('tree', 0.62) },
  pond:         { say: 'The pond',       np: 'the pond',         label: 'pond',         make: () => pond() },
  farm:         { say: 'The farm',       np: 'the farm',         label: 'farm',         make: () => farm() },
  mill:         { say: 'The mill',       np: 'the mill',         label: 'mill',         make: () => fieldObj('mill', 0.72) },
};
const HOUSES = ['house_red', 'house_blue', 'house_yellow', 'house_green'];
const STAGES = {
  1: { n: 3, seats: 1, stops: ['house', 'mill'], targets: ['house'], pic: 'always', text: true },
  2: { n: 5, seats: 1, stops: HOUSES, targets: HOUSES, pic: 'brief', text: true },
  3: { n: 5, seats: 1, stops: ['tree_big', 'tree_small', 'pond', 'farm', 'house_red'], targets: ['tree_big', 'tree_small', 'pond', 'farm'], pic: 'none', text: false },
  4: { n: 6, seats: 2, stops: ['house_red', 'house_blue', 'house_yellow', 'tree_big', 'pond', 'farm'], targets: ['house_red', 'house_blue', 'house_yellow', 'tree_big', 'pond', 'farm'], pic: 'none', text: false },
  5: { n: 5, seats: 1, stops: ['house_red', 'house_blue', 'house_green', 'tree_small', 'pond', 'farm'], targets: ['house_red', 'house_blue', 'house_green', 'tree_small', 'pond', 'farm'], pic: 'none', text: false, sentence: true },
};
const ask = (st, p) => st.sentence ? (Math.random() < 0.5 ? `Stop at ${p.np}, please.` : `Go to ${p.np}, please.`) : `${p.say}, please!`;
const RIDERS = [{ kind: 'duck', pitch: 1.55, size: 1.6 }, { kind: 'rabbit', pitch: 1.35, size: 1.5 }, { kind: 'cat', pitch: 1.25, size: 1.5 }, { kind: 'dog', pitch: 0.95, size: 1.55 }, { kind: 'pig', pitch: 0.8, size: 1.5 }, { kind: 'chicken', pitch: 1.45, size: 1.5 }];

// ───────────────────────── 수치(구도 · 자리 · 때) ─────────────────────────
const T = {
  CAM: { AIM: [2.0, 1.6, -1.2], TILT: 15, FOV: 30, HALF_W: 8.4, MIN_DIST: 12 },          // 옆에서 조금 내려다본다 — 앞에서 다가오는 내릴 곳이 보이게 기차는 왼쪽에
  SKY: ['#8ccbee', '#bfe3f2', '#e9f6de'], HEMI: ['#ffffff', '#bfe0a2', 0.95], SUN: { color: '#fff2cf', power: 2.7, pos: [5, 9, 8], box: [-12, 14, 8, -7] }, EXPOSURE: 1.0,
  RAIL: 0.14, FRONT: 1.6, CAB: [-0.88, 0.7, 0.06], HEAD: 0.45,
  LEVER: { AT: [0.0, 0.84, 0.68], STOP: -14, GO: 40 }, CHIMNEY: [0.95, 2.3, 0],
  WHEEL: { BIG: [-0.55, 0.35], SMALL: 1.02, R: 0.4, r: 0.24, Z: 0.56 },
  COACH: { X0: -2.42, GAP: 1.9, SEAT_Y: 0.78, SEATS: [0.4, -0.4], MAX: 3 },
  SPEED: 2.6, ACCEL: 1.3, BRAKE: 2.8,
  LEN: 8, AHEAD: 24, BEHIND: 16, GAP: 7.5, ST_GAP: 11, FIRST: 9, OFF_Z: -3.4,
  WIN: [-4.6, -0.4], AT: -2.4, PASSED: -6.2,     // 내릴 곳이 낮은 칸 뒤에 오면 「그 앞에 섰다」 · 칸 한가운데 · 이만큼 뒤로 가면 지나쳤다
  WAIT_DX: 0.4, WAIT_Z: -1.3, ATTACH_X: 0.6, LOST_X: -8,  // 역에서 기다리는 자리 · 이보다 앞에 있는 역에 다음 손님을 세운다 · 이만큼 뒤로 간 역의 손님은 다음 역으로
  PIC_BRIEF: 3, PIC_HELP: 2.6, RING_IDLE: 1.4, GHOST: 5,
  HOP: 0.6, BOOK_AFTER: 2.2, UP_AT: 0.6,                     // 손님이 뛰어오르는 초 · 마지막 손님 뒤 장부까지 · 다음 단계로 가는 몫(혼자 해낸 손님의 비율)
  PUFFS: 22, FLAGS: 9,
};

// ───────────────────────── 무대 ─────────────────────────
const canvas = document.getElementById('c'), TEST = Q.has('test');
const stage = createStage({ canvas, sky: T.SKY, cam: T.CAM, hemi: T.HEMI, sun: T.SUN, exposure: T.EXPOSURE }), { scene, camera } = stage;
const V3 = THREE.Vector3, v1 = new V3(), v2 = new V3();
const errors = []; addEventListener('error', e => errors.push(String(e.message || e)));
const L = new GLTFLoader(), load = f => L.loadAsync(new URL('../../assets/' + f, import.meta.url).href).then(g => g.scene);
const [pack, field] = await Promise.all([load('train.glb?v=1'), load('field.glb')]);
const cloneOf = (src, name, cast = false) => { const s = src.getObjectByName(name); if (!s) throw new Error('모형에 없다: ' + name); const o = s.clone(); o.traverse(m => { if (m.isMesh) { m.castShadow = cast; m.receiveShadow = true; } }); return o; };
const mk = (name, cast) => cloneOf(pack, name, cast);
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, flatShading: true, ...o });

function house(color) {
  const g = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 1.2), mat(color)); body.position.y = 0.61; g.add(body);
  const sh = new THREE.Shape(); sh.moveTo(-0.92, 0); sh.lineTo(0.92, 0); sh.lineTo(0, 0.78); sh.closePath();
  const roofG = new THREE.ExtrudeGeometry(sh, { depth: 1.42, bevelEnabled: false }); roofG.translate(0, 0, -0.71); const roof = new THREE.Mesh(roofG, mat('#8a5a44')); roof.position.y = 1.16; g.add(roof);
  const ch = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.42, 0.2), mat('#9c6b52')); ch.position.set(0.45, 1.62, -0.2); g.add(ch);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.64, 0.05), mat('#fff3e0')); door.position.set(0, 0.38, 0.61); g.add(door);
  const lit = []; for (const x of [-0.5, 0.5]) { const m = mat('#bfe3ff', { emissive: '#ffd27a', emissiveIntensity: 0 }), w = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.05), m); w.position.set(x, 0.78, 0.61); g.add(w); lit.push(m); }
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.4, 0.06, 24), mat('#9bd36f')); pad.position.y = 0.03; g.add(pad);
  g.userData.lit = lit; g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return g;
}
function pond() {
  const g = new THREE.Group(), sand = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.35, 0.05, 30), mat('#d9c79b')); sand.scale.z = 0.72; sand.position.y = 0.03; g.add(sand);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.05, 30), mat('#5fb6e8', { roughness: 0.25, metalness: 0.1, flatShading: false })); water.scale.z = 0.7; water.position.y = 0.06; g.add(water);
  for (const [x, z] of [[-0.45, 0.15], [0.35, -0.2], [0.6, 0.25]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.02, 12), mat('#6cc070')); p.position.set(x, 0.1, z); g.add(p); }
  for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.7 + i % 3 * 0.15, 5), mat('#6b8f3a')); r.position.set(-1.0 + i * 0.07, 0.38, -0.55 + (i % 2) * 0.1); g.add(r); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 6), mat('#7a4e2c')); t.position.set(r.position.x, r.position.y + 0.38 + i % 3 * 0.07, r.position.z); g.add(t); }
  g.traverse(m => { if (m.isMesh) m.receiveShadow = true; }); g.userData.lit = []; return g;
}
function farm() { const g = new THREE.Group(), b = cloneOf(field, 'barn', true); b.scale.setScalar(0.62); g.add(b); const h = cloneOf(field, 'haypile', true); h.scale.setScalar(0.5); h.position.set(1.25, 0, 0.45); g.add(h); g.userData.lit = []; return g; }
function fieldObj(name, k) { const g = new THREE.Group(), o = cloneOf(field, name, true); o.scale.setScalar(k); g.add(o); g.userData.lit = []; return g; }

// 그림 카드(말풍선 · 오늘의 말 · 장부): 내릴 곳과 손님을 작은 그림으로 미리 찍어 둔다
const PIC = {}, FACE = {};
{
  const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(240, 180); r.outputColorSpace = THREE.SRGBColorSpace;
  const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight('#ffffff', '#c9b9a0', 2.2)); const d = new THREE.DirectionalLight('#fff', 2.2); d.position.set(3, 6, 6); sc.add(d);
  const cam = new THREE.PerspectiveCamera(30, 4 / 3, 0.1, 100), shoot = (o, tilt = 0.35, pad = 1.25) => {
    sc.add(o); const b = new THREE.Box3().setFromObject(o), c = b.getCenter(new V3()), s = b.getSize(new V3()), rad = Math.max(s.x, s.y * 1.33, s.z) * pad;
    cam.position.set(c.x + rad * 0.35, c.y + rad * tilt, c.z + rad * 1.9); cam.lookAt(c); r.render(sc, cam); sc.remove(o); return r.domElement.toDataURL();
  };
  for (const [k, p] of Object.entries(PLACES)) PIC[k] = shoot(p.make());
  for (const R of RIDERS) { const c = await createCritter(sc, R.kind, { size: 1 }); c.update(1 / 60); sc.remove(c.root); FACE[R.kind] = shoot(c.root, 0.15, 1.05); }
  r.dispose();
}

// 기차: 기관차 + 칸(판마다 늘어난다)
const train = new THREE.Group(), cars = [], wheels = []; scene.add(train);
const addWheel = (g, name, r, x, z) => { const w = mk(name, true); w.position.set(x, T.RAIL + r, z); g.add(w); wheels.push({ w, r }); };
const loco = new THREE.Group(); train.add(loco); loco.add(mk('loco', true)); cars.push({ g: loco, x: 0 });
for (const z of [T.WHEEL.Z, -T.WHEEL.Z]) { for (const x of T.WHEEL.BIG) addWheel(loco, 'wheelBig', T.WHEEL.R, x, z); addWheel(loco, 'wheelSmall', T.WHEEL.r, T.WHEEL.SMALL, z); }
loco.add(mk('rod', true));
const lever = mk('lever', true); lever.position.set(...T.LEVER.AT); loco.add(lever);
function addCoach() { const i = cars.length - 1; if (i >= T.COACH.MAX) return false; const g = new THREE.Group(), x = T.COACH.X0 - T.COACH.GAP * i; g.add(mk('coach' + 'ABC'[i], true)); for (const z of [T.WHEEL.Z, -T.WHEEL.Z]) for (const wx of [-0.5, 0.5]) addWheel(g, 'wheelSmall', T.WHEEL.r, wx, z); g.position.x = x; train.add(g); cars.push({ g, x }); return true; }
addCoach();
const flags = [];                                                                       // 손님의 선물: 기관차 지붕 위 깃발 줄
function addFlag(color) {
  if (flags.length >= T.FLAGS) return; const i = flags.length, sh = new THREE.Shape(); sh.moveTo(-0.11, 0); sh.lineTo(0.11, 0); sh.lineTo(0, -0.24); sh.closePath();
  const f = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat(color, { side: THREE.DoubleSide })); f.position.set(-1.45 + i * 0.3, 2.12 + Math.sin(i * 0.9) * 0.03, 0.02); loco.add(f); flags.push(f); f.scale.setScalar(0.01);
}
const puffs = Array.from({ length: T.PUFFS }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), mat('#ffffff', { emissive: '#8f98ad', emissiveIntensity: 0.4, flatShading: false })); m.visible = false; scene.add(m); return { m, life: 0, v: new V3() }; }); let puffI = 0;
const puff = (big = 1) => { const p = puffs[puffI++ % puffs.length]; p.life = 1.6; p.m.position.set(T.CHIMNEY[0], T.CHIMNEY[1], T.CHIMNEY[2]); p.v.set(rand(-0.6, -0.2) - R.v * 0.35, 1.2, rand(-0.1, 0.1)); p.m.scale.setScalar(0.15 * big); p.m.visible = true; };
const clouds = [[-14, 7.2, -24, 1.5], [-3, 8.6, -27, 1.9], [7, 6.6, -23, 1.3], [17, 8.0, -26, 1.7]].map(([x, y, z, k]) => { const m = mk('cloud'); m.position.set(x, y, z); m.scale.setScalar(k); scene.add(m); return m; });
{ const under = new THREE.Mesh(new THREE.PlaneGeometry(160, 60).rotateX(-Math.PI / 2), mat('#8ccf62', { flatShading: false })); under.position.set(0, -0.2, 3); scene.add(under); }

const gogo = await createActor(scene, { model: 'gogo' }), s = gogo.state; gogo.place(T.CAB[0], T.CAB[2], T.HEAD);
const voice = createVoice({ el: document.getElementById('word'), screenOf: stage.screenOf, onSaid: () => {} });
const learn = createLearn({ zone: 'world-train', cell: 'L1-8-1' });
const gogoHead = () => v2.set(s.pos.x, s.y + 1.3, s.pos.z);

// ───────────────────────── 상태 ─────────────────────────
const R = { v: 0, to: 0, wheelA: 0, chuff: 0, idle: 0, busy: 0, stage: clamp(+(Q.get('stage') || 1), 1, 5), round: 0, done: 0, list: [], cycle: [], ci: 0, playing: false, over: false, town: [], ghostT: 0, leverA: T.LEVER.STOP };
const ST = () => STAGES[R.stage];
const track = createTrack({ scene, origin: [T.FRONT, 0, 0], axis: [1, 0, 0], LEN: T.LEN, tiles: [mk('tileA'), mk('tileB')], AHEAD: T.AHEAD, BEHIND: T.BEHIND, every: T.GAP, first: T.FIRST,
  plan: (at, n, tr) => { const kind = R.cycle[R.ci++ % R.cycle.length]; spawn(kind, at); if (kind === 'station') tr.planAt(at + T.ST_GAP); } });
const wxOf = it => T.FRONT + it.s - track.x;
function spawn(kind, at) {
  if (kind === 'station') { const g = new THREE.Group(), st = mk('station'); st.scale.setScalar(0.6); g.add(st); return track.add('station', at, g, { off: new V3(0, 0, T.OFF_Z + 0.6) }); }
  const o = PLACES[kind].make(); o.scale.multiplyScalar(1.2); o.rotation.y = rand(-0.15, 0.15); return track.add('place', at, o, { key: kind, off: new V3(0, 0, T.OFF_Z) });
}
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// 손님: 한 판에 n 명. 동물은 미리 만들어 두고 돌려 쓴다.
const pool = {}; for (const r of RIDERS) { const c = await createCritter(scene, r.kind, { size: r.size }); c.root.visible = false; pool[r.kind] = c; }
const facesEl = document.getElementById('faces'), ringEl = document.getElementById('ring');
function newRound() {
  const st = ST(); R.round++; R.done = 0; R.cycle = ['station', ...shuffle(st.stops)]; R.ci = 1;
  const kinds = shuffle(RIDERS), order = []; while (order.length < st.n) { const s2 = shuffle(st.targets); if (order.length && s2[0] === order[order.length - 1] && s2.length > 1) s2.push(s2.shift()); order.push(...s2); } R.list = [];   // 내릴 곳이 골고루 나오게(같은 곳이 잇달아 나오지 않게)
  for (let i = 0; i < st.n; i++) { const t = order[i], rd = kinds[i % kinds.length];
    R.list.push({ i, rd, c: null, key: t, p: PLACES[t], line: ask(st, PLACES[t]), st: 'pending', helped: false, it: null, passed: new Set(), bub: null, picT: 0, seat: 0, jump: null }); }
  facesEl.innerHTML = ''; for (const q of R.list) { const e = document.createElement('i'); e.style.backgroundImage = `url(${FACE[q.rd.kind]})`; facesEl.appendChild(e); q.face = e; }
  // 기차가 지금 선 자리에 역을 하나 둔다(판의 첫 손님이 기다린다)
  const st0 = spawn('station', track.x + (T.AT - T.FRONT) + 0.6); attach(st0);
}
const riders = () => R.list.filter(q => q.st === 'ride' || q.st === 'board'), waiting = () => R.list.filter(q => q.st === 'wait'), pending = () => R.list.filter(q => q.st === 'pending');
function attach(it) {                                                                     // 역에 다음 손님(들)을 세운다
  const room = ST().seats - riders().length - waiting().length; if (room <= 0 || riders().length) return;
  pending().slice(0, room).forEach((q, k) => { if (!q.c) { q.c = pool[q.rd.kind]; } q.st = 'wait'; q.it = it; q.dx = T.WAIT_DX + k * 0.8; q.c.root.visible = true; q.c.setGait('idle'); q.c.mood('idle'); });
}

// 말풍선(손님마다)
function bubbleFor(q) {
  if (q.bub) return q.bub; const b = document.createElement('div'); b.className = 'bubble'; b.innerHTML = '<img alt=""><span></span>'; document.body.appendChild(b);
  b.addEventListener('pointerdown', e => { e.stopPropagation(); replay(q); }); q.bub = b; return b;
}
function showBubble(q) {
  const st = ST(), b = bubbleFor(q); b.querySelector('img').src = PIC[q.key]; b.querySelector('span').textContent = st.text ? q.line : '♪ ♪';
  b.style.display = 'flex'; q.picT = st.pic === 'always' ? 1e9 : st.pic === 'brief' ? T.PIC_BRIEF : 0; b.classList.toggle('nopic', q.picT <= 0);
}
const say = (q, text, o = {}) => voice.phrase(text, () => q.c.head(v1).add(v2.set(0, 0.25, 0)), { by: q.rd.kind, pitch: q.rd.pitch, rate: o.rate, cls: 'ask', show: 2.2 });
function request(q) { say(q, q.line); showBubble(q); q.c.peep(0.6); q.c.hop(0.25, 0.35); gogo.lookAt(q.c.head(v1)); }
function help(q, picFor = T.PIC_HELP) { q.helped = true; q.picT = Math.max(q.picT, picFor); if (q.bub) q.bub.classList.remove('nopic'); }
function replay(q) { if (q.st !== 'ride') return; say(q, q.line, { rate: 0.75 }); help(q); q.c.peep(0.5); }

// 뛰기(손님이 타고 내릴 때)
function jump(q, to, dur, h, done) { const p = q.c.state.pos; q.jump = { from: new V3(p.x, q.c.state.y || 0, p.z), to, t: 0, dur, h, done }; q.c.hop(h * 0.6, dur); }
const seatAt = (q, out) => out.set(train.position.x + cars[1].x + T.COACH.SEATS[q.seat], T.COACH.SEAT_Y, 0);

// ───────────────────────── 몰기 ─────────────────────────
function go(on) {
  if (R.over || !R.playing) return;
  if (on) { if (R.busy > 0) { gogo.act('shrug'); return; } if (R.to > 0) return; R.to = T.SPEED; voice.word('Go!', gogoHead, { by: 'gogo', cls: 'shout' }); tone(300, 520, 0.18, { type: 'triangle', g: 0.1 }); gogo.act('pullLever'); learn.note('go', { skill: 'move', mine: true, game: 'train-deliver' }); puff(1.4); }
  else { if (R.to === 0) return; R.to = 0; gogo.act('pullLever'); hiss(0.5, { g: 0.08, f: 3000 }); }
}
function onStopped() {
  voice.word('Stop!', gogoHead, { by: 'gogo', cls: 'shout' }); learn.note('stop', { skill: 'move', mine: true, game: 'train-deliver' }); stage.shake(0.04);
  let best = null, bd = 9; for (const it of track.items) { if (it.kind !== 'place' && it.kind !== 'station') continue; const x = wxOf(it); if (x < T.WIN[0] || x > T.WIN[1]) continue; const d = Math.abs(x - T.AT); if (d < bd) { bd = d; best = it; } }
  const rs = riders().filter(q => q.st === 'ride');
  if (best && best.kind === 'station') { const w = waiting().filter(q => q.it === best); if (w.length) board(w); else if (rs.length) wrong(rs[0]); return; }
  if (!best) { if (rs.length) { rs[0].c.lookAt(null); rs[0].c.peep(0.3); } return; }
  const hit = rs.find(q => q.key === best.key);
  if (hit) deliver(hit, best); else if (rs.length) wrong(rs[0], best);
}
function board(list) {
  R.busy++; let k = 0;
  list.forEach((q, j) => { q.seat = j % 2; });
  for (const q of list) { q.st = 'board'; const delay = k++ * 1.9;
    setT(delay, () => { seatAt(q, v1); jump(q, v1.clone(), T.HOP, 0.7, () => { q.st = 'ride'; q.face.classList.add('now'); request(q); }); sfx.grab(); }); }
  setT(list.length * 1.9 + 0.6, () => { R.busy--; });
}
function wrong(q, it) {
  q.c.mood('wow'); q.c.squash(0.4); gogo.act('shrug'); help(q);
  const p = q.p; say(q, ST().sentence ? `No! ${p.np.charAt(0).toUpperCase() + p.np.slice(1)}!` : `No! ${p.say}!`); tone(330, 250, 0.22, { type: 'triangle', g: 0.07 });
  if (it && it.obj) it.obj.position.y += 0;                                                // 틀린 곳은 그대로 — 손님이 고개를 젓는다
  q.shake = 0.9;
}
function deliver(q, it) {
  R.busy++; q.st = 'off'; const at = track.where(it, new V3()).add(v2.set(0, 0, 1.15));
  q.c.mood('joy'); gogo.setMood('joy', 1.6); gogo.act('cheer'); sfx.spark(true); say(q, 'Thank you!');
  learn.note(q.p.label, { skill: 'listen', outcome: q.helped ? 'assisted' : 'independent', game: ST().sentence ? 'ask-sentence' : 'ask', input: 'touch' });
  if (q.bub) q.bub.style.display = 'none';
  setT(0.7, () => jump(q, at, T.HOP, 0.8, () => {
    q.c.setGait('walk'); q.walkTo = track.where(it, new V3()).add(v2.set(0, 0, 0.45)); q.it = it;
    const lit = it.obj && it.obj.userData.lit; if (lit) lit.forEach(m => { m.emissiveIntensity = 1.2; }); addFlag(it.key.startsWith('house') ? (C1[it.key.split('_')[1]] || C1.red) : ['#ffd24a', '#f7a0c0', '#6cc070', '#9b6ad4'][flags.length % 4]);
    tone(523, 523, 0.12, { type: 'triangle', g: 0.09 }); tone(659, 659, 0.12, { type: 'triangle', g: 0.09, at: 0.12 }); tone(784, 784, 0.2, { type: 'triangle', g: 0.09, at: 0.24 });
    setT(1.1, () => { q.c.root.visible = false; q.st = 'done'; q.face.classList.remove('now'); q.face.classList.add('on'); R.done++; R.busy--; if (!R.town.includes(q.key)) R.town.push(q.key);
      if (R.done >= R.list.length) setT(T.BOOK_AFTER, openBook); });
  }));
}

// 때 맞춰 하기(놀이의 시계로 — ?test 에서도 같게)
const timers = []; let clock = 0; const setT = (d, f) => timers.push({ at: clock + d, f });

// ───────────────────────── 오늘의 말 · 장부 ─────────────────────────
const todayEl = document.getElementById('today'), bookEl = document.getElementById('book');
function openToday() {
  R.playing = false; const keys = [...new Set(R.list.map(q => q.key))], box = todayEl.querySelector('.cards'); box.innerHTML = '';
  const cards = keys.map(k => { const c = document.createElement('div'); c.className = 'card'; c.innerHTML = `<img src="${PIC[k]}" alt=""><b>${PLACES[k].label}</b>`; c.addEventListener('pointerdown', () => { unlock(); voice.speak(PLACES[k].label); lit(c); }); box.appendChild(c); return c; });
  const lit = c => { cards.forEach(x => x.classList.remove('lit')); c.classList.add('lit'); };
  todayEl.classList.add('on'); cards.forEach((c, i) => setT(0.6 + i * 1.5, () => { lit(c); voice.speak(PLACES[keys[i]].label); }));
}
todayEl.querySelector('.go').addEventListener('pointerdown', e => { e.stopPropagation(); unlock(); startPlay(); });
function startPlay() { todayEl.classList.remove('on'); R.playing = true; R.over = false; const w = waiting(); if (w.length) setT(0.4, () => board(w)); }
function openBook() {
  R.playing = false; R.over = true; R.to = 0; const box = bookEl.querySelector('.cards'); box.innerHTML = '';
  R.list.forEach((q, i) => { const c = document.createElement('div'); c.className = 'card'; c.innerHTML = `<i class="who" style="background-image:url(${FACE[q.rd.kind]})"></i><img src="${PIC[q.key]}" alt=""><b>${q.p.label}</b><i class="stamp ${q.helped ? 'silver' : 'gold'}"></i>`;
    c.addEventListener('pointerdown', () => { unlock(); voice.speak(q.line, q.rd.pitch); }); box.appendChild(c);
    setT(0.8 + i * 1.6, () => { c.classList.add('lit'); c.querySelector('.stamp').classList.add('in'); voice.speak(q.p.label); tone(q.helped ? 600 : 880, q.helped ? 600 : 1100, 0.15, { type: 'triangle', g: 0.08 }); setT(1.2, () => c.classList.remove('lit')); }); });
  const town = bookEl.querySelector('.town'); town.innerHTML = ''; for (const k of R.town) { const e = document.createElement('i'); e.style.backgroundImage = `url(${PIC[k]})`; town.appendChild(e); }
  bookEl.classList.add('on'); R.list.forEach(q => { if (q.bub) q.bub.remove(); q.bub = null; });
}
bookEl.querySelector('.go').addEventListener('pointerdown', e => { e.stopPropagation(); unlock(); nextRound(); });
function nextRound() {
  const solo = R.list.filter(q => !q.helped).length / R.list.length; R.lastSolo = solo;
  if (solo >= T.UP_AT && R.stage < 5) R.stage++;
  addCoach();
  bookEl.classList.remove('on'); newRound(); openToday();
}

// ───────────────────────── 손 ─────────────────────────
canvas.addEventListener('pointerdown', () => { unlock(); R.idle = 0; R.ghostT = 0; if (!R.playing) return; go(!(R.to > 0)); });
document.getElementById('again').addEventListener('click', () => { const q = riders().find(x => x.st === 'ride'); if (q) replay(q); else voice.again(); });
{ const el = document.getElementById('snd'); el.classList.toggle('off', isMuted()); el.addEventListener('click', () => { setMuted(!isMuted()); el.classList.toggle('off', isMuted()); }); }

// ───────────────────────── 매 장면 ─────────────────────────
function step(dt) {
  clock += dt; for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= clock) { const t = timers.splice(i, 1)[0]; t.f(); }
  const vPrev = R.v; R.v += clamp(R.to - R.v, -T.BRAKE * dt, T.ACCEL * dt); if (R.to === 0 && R.v < 0.02) R.v = 0;
  if (vPrev > 0 && R.v === 0 && R.playing) onStopped();
  track.advance(R.v * dt); track.tick(); R.idle += dt;
  // 바퀴 · 레버 · 김 · 구름
  for (const w of wheels) w.w.rotation.z -= R.v * dt / w.r;
  R.leverA += ((R.to > 0 ? T.LEVER.GO : T.LEVER.STOP) - R.leverA) * (1 - Math.exp(-12 * dt)); lever.rotation.z = R.leverA * Math.PI / 180;
  R.chuff += R.v * dt; if (R.chuff > 0.9) { R.chuff = 0; puff(); tone(140, 90, 0.07, { g: 0.05 }); } else if (R.v === 0 && Math.random() < dt * 0.6) puff(0.7);
  for (const p of puffs) if (p.life > 0) { p.life -= dt; p.m.position.addScaledVector(p.v, dt); p.m.scale.multiplyScalar(1 + dt * 0.9); if (p.life <= 0) p.m.visible = false; }
  for (const c of clouds) { c.position.x -= R.v * dt * 0.14; if (c.position.x < -26) c.position.x += 52; }
  train.position.y = R.v > 0.1 ? Math.abs(Math.sin(clock * 9)) * 0.012 : 0;
  // 고고는 기관실에
  s.pos.x = T.CAB[0]; s.pos.z = T.CAB[2]; s.y = T.CAB[1] + train.position.y; s.target = null;
  // 역: 기다리는 손님이 없으면 다가오는 역에 다음 손님을 세운다 · 놓친 역의 손님은 다음 역으로
  if (R.playing && !riders().length && !waiting().length && pending().length) { const it = track.items.find(x => x.kind === 'station' && wxOf(x) > T.ATTACH_X); if (it) attach(it); }
  for (const q of R.list) {
    if (!q.c) continue; const c = q.c;
    if (q.jump) { const j = q.jump; j.t += dt; const u = clamp(j.t / j.dur, 0, 1); c.state.pos.set(j.from.x + (j.to.x - j.from.x) * u, 0, j.from.z + (j.to.z - j.from.z) * u); c.state.y = j.from.y + (j.to.y - j.from.y) * u + j.h * 4 * u * (1 - u); if (u >= 1) { q.jump = null; if (j.done) j.done(); } }
    else if (q.st === 'wait') { if (q.it.gone || wxOf(q.it) < T.LOST_X) { q.st = 'pending'; c.root.visible = false; q.it = null; continue; } track.where(q.it, v1); c.state.pos.set(v1.x + q.dx, 0, T.WAIT_Z); c.state.y = 0; c.state.heading = 0; const x = wxOf(q.it); if (x < T.ATTACH_X && x > T.WIN[0] && Math.random() < dt * 0.8) c.hop(0.3, 0.35); }
    else if (q.st === 'ride') {
      seatAt(q, v1); c.state.pos.set(v1.x, 0, v1.z); c.state.y = v1.y + train.position.y; c.state.heading = q.shake > 0 ? Math.sin(clock * 22) * 0.5 : 0; if (q.shake > 0) q.shake -= dt;
      // 지나침: 내릴 곳이 기차 뒤로 넘어갔다 → "Oh no!" · 길이 한 바퀴 돌아 다시 온다
      for (const it of track.items) if (it.kind === 'place' && it.key === q.key && !q.passed.has(it) && wxOf(it) < T.PASSED && (it.px ?? 99) >= T.PASSED && R.v > 0) { q.passed.add(it); help(q); say(q, 'Oh no!'); c.mood('wow'); gogo.setMood('fluster', 1.2); tone(400, 200, 0.3, { type: 'triangle', g: 0.07 }); }
      // 1 · 2단계: 내릴 곳이 창밖에 오면 손님이 몸을 내밀고 가리킨다
      if (R.stage <= 2) { const it = track.items.find(x => x.kind === 'place' && x.key === q.key && wxOf(x) > T.WIN[0] && wxOf(x) < T.WIN[1] + 2.5); if (it) { c.lookAt(track.where(it, v1)); if (Math.random() < dt * 1.5) c.hop(0.2, 0.3); } else c.lookAt(null); }
    } else if (q.st === 'off' && q.walkTo) { const p = c.state.pos, d = q.walkTo.clone().sub(p); d.y = 0; const L2 = d.length(); if (L2 > 0.05) { p.addScaledVector(d, Math.min(1, dt * 1.6 / L2)); c.state.heading = Math.atan2(d.x, d.z); } }
    if (q.bub && q.bub.style.display !== 'none') { if (q.picT > 0) { q.picT -= dt; if (q.picT <= 0) q.bub.classList.add('nopic'); } const p = stage.screenOf(c.head(v1).add(v2.set(0, 0.35, 0))); q.bub.style.left = clamp(p.x, 120, innerWidth - 160) + 'px'; q.bub.style.top = Math.max(150, p.y) + 'px'; }
    c.update(dt);
  }
  for (const it of track.items) it.px = wxOf(it);                                     // 지난 장면의 자리(지나침은 선을 넘는 순간에만)
  for (const f of flags) if (f.scale.x < 1) f.scale.setScalar(Math.min(1, f.scale.x + dt * 3));
  // 빛 고리: 할 일을 모를 때 — 서 있고 손님이 탔는데 손이 쉬면 레버에 / 1단계에서 내릴 곳이 창밖이면 레버에
  const rideQ = riders().find(q => q.st === 'ride'), atTarget = rideQ && R.v > 0 && track.items.some(x => x.kind === 'place' && x.key === rideQ.key && wxOf(x) > T.WIN[0] && wxOf(x) < T.WIN[1]);
  const ringOn = R.playing && R.busy === 0 && ((R.v === 0 && rideQ && R.idle > T.RING_IDLE) || (R.stage === 1 && atTarget) || (R.v === 0 && !rideQ && R.idle > T.RING_IDLE * 2 && !waiting().some(q => wxOf(q.it) > T.WIN[0] && wxOf(q.it) < T.WIN[1])));
  ringEl.style.display = ringOn ? 'block' : 'none'; if (ringOn) { lever.getWorldPosition(v1); v1.y += 0.45; const p = stage.screenOf(v1); ringEl.style.left = p.x + 'px'; ringEl.style.top = p.y + 'px'; }
  gogo.update(dt); voice.tick(dt);
}

// ───────────────────────── 시작 ─────────────────────────
newRound();
if (Q.has('skip')) startPlay(); else openToday();
const summary = () => ({ stage: R.stage, round: R.round, done: R.done, n: R.list.length, v: +R.v.toFixed(2), to: R.to, busy: R.busy, playing: R.playing, over: R.over, coaches: cars.length - 1, flags: flags.length,
  list: R.list.map(q => ({ who: q.rd.kind, key: q.key, line: q.line, st: q.st, helped: q.helped })), items: track.items.map(it => (it.key || it.kind) + '@' + wxOf(it).toFixed(1)), said: voice.said.slice(-12), errors });
window.__q = {
  R, summary, go, track, wxOf, attach, pending, waiting, riders,
  /** 장면을 sec 초만큼 넘긴다(?test). */
  adv(sec, dt = 1 / 30) { for (let t = 0; t < sec; t += dt) { step(dt); stage.tick(dt); } stage.render(); return summary(); },
  /** 맞는(또는 틀린) 곳이 창밖에 올 때까지 달리고 선다. which = 'target' | 'wrong' | 'station' */
  async runTo(which, max = 60) {
    const q = riders().find(x => x.st === 'ride'), want = it => which === 'station' ? it.kind === 'station' : it.kind === 'place' && (which === 'target' ? q && it.key === q.key : q && it.key !== q.key);
    go(true); for (let t = 0; t < max; t += 1 / 30) { step(1 / 30); const it = track.items.find(x => want(x) && wxOf(x) > T.AT && wxOf(x) < T.AT + 1.2); if (it && R.v > 1) { go(false); break; } }
    return this.adv(3);
  },
};
if (TEST) { stage.render(); document.title = 'READY ' + document.title; } else { stage.play(dt => { step(dt); }); document.title = 'READY ' + document.title; }
