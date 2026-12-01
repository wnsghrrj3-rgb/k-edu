/* 모험 기차 · T2 「왼쪽? 오른쪽?」(Left · Right) — 새 구역 넷 설계 v1 · 부록 B-T2(L1-8-2 · 묶음 7-2), 주인공은 몬스터 고고.
 * 한낮의 갈림길 많은 숲과 강. 위에서 비스듬히 내려다본다 — 지붕 없는 작은 기차가 화면 아래에서 위로 가고, 갈림길이 다가온다. 기차는 늘 화면 아래 가운데에 있고 숲이 밑으로 흘러간다.
 * 숲은 벽돌처럼 쌓인 조각(node)으로 깔린다: 조각마다 곧은 길 하나가 올라와 둘로 갈라지고, 갈라진 길은 윗줄 조각의 곧은 길이 된다(갈림길의 그물). 기차가 가는 조각의 곧은 길 둘레가 「닿는 곳」이다.
 * 화면의 왼쪽을 누르면 선로가 왼쪽으로 철컥 "Left!", 오른쪽을 누르면 "Right!"(갈라진 길을 바로 눌러도 된다 · 옆으로 쓸어도 된다). 낱말은 선로가 놓이는 순간에 난다.
 *   Left · Right 가 화면에서 가장 큰 변화다: 노란 선로 혀와 큰 화살이 그쪽으로 넘어가고, 그쪽 길에 갈매기 표가 줄지어 켜지고, 기차와 온 숲이 그쪽으로 꺾인다.
 * 첫 손길: 기차가 숲 역을 천천히 지나고 앞에 길이 갈라진다(왼쪽 멀리 폭포 · 오른쪽 멀리 풍선 들판) → 고고가 팔을 뻗는다 → 철컥 "Left!" → 오른쪽 길에 빛 고리 → 누르기 한 번 "Right!".
 * 될까 말까: 갈림길이 다가오는 동안 정한다. 안 정하면 놓인 대로 간다. 틀린 길은 없다 — 닿는 곳 여섯(숲 역 · 폭포 · 풍선 들판 · 사과밭 역 · 흔들다리 · 버섯 숲)마다 다른 일이 기다린다.
 * 발견 거리 여섯: waterfall(폭포 아래 — 흠뻑 · 무지개) · balloons(맨 뒤 칸이 둥실) · loop(같은 쪽으로 세 번 — 제자리 · 눈이 뱅글) · orchard(사과가 통통 · 고고가 받아먹는다) · bridge(판자 실로폰 · 물고기) · lastMoment(바로 앞에서 놓으면 휘청).
 * 낱말 · 부탁 · 수치(SPEED · FORK_SEE · FORK_EVERY · SWITCH · ENDS)는 자료(data/zones.js 의 acts.T2)에서만 읽는다. 아래 T 는 자료에 없는 것(구도 · 자리 · 연출의 때)이다.
 * 놀이의 때는 전부 dt 로 잰다. 닿은 곳의 일은 step 이 읽는 상태로 돌아간다(고고의 일 brain.run 은 해 보이기 · 부탁을 제 손으로 하기뿐 — 끊겨도 남는 것이 없다). 소리는 전부 합성(임시).
 * 자동 확인 명령: left · right · until:fork(다음 갈림길이 보일 때까지) · until:forkNear(바로 앞까지) · until:arrive(다음 닿는 곳까지)  (+ 껍데기의 enter · tapRing · press:left|right|train|duck|apple · tap · cue · acts · step)
 * 2판(학습설계 v1 · 자료 data/learn.js 의 acts.T2.r2 — 판이 2 일 때만 받고(assets/fork_r2.glb) · 만들고 · 돈다. 1판은 한 글자도 달라지지 않는다. 닿는 곳 여섯 · T.NEXT · 발견 거리는 그대로):
 *   갈림길마다 양쪽 길가에 그림 푯말이 통 솟는다(그 길이 닿는 곳의 그림 — 집 · 폭포 · 풍선 · 사과 · 다리 · 굴). 놓인 쪽 푯말이 조금 커진다. 버섯 숲 앞 철길에 굴 언덕이 얹힌다(새 닿는 곳이 아니다).
 *   오른쪽 위(♪ 단추 아래)에 작은 그림 지도: 닿는 곳 여섯이 회색으로 있다가 가 보면 제 빛깔로 칠해지고, 지나온 길이 금빛 선으로 그려진다(글 · 수 없음 · 누르는 곳이 아니다).
 *   "Turn!" — 선로를 바꾸려고 누르는 순간 고고가(놓인 쪽과 다른 쪽을 누를 때 · 아이든 고고든). "Bridge" · "Tunnel" — 그 그림 푯말을 만질 때(이름) · 고른 길로 다리 · 굴에 닿을 때(외침 — 아무도 안 고르고 흘러간 길이면 말 없음).
 *   첫 손길(2판): 고고가 팔을 뻗어 선로를 바꾼다 "Turn!" → "Left!" → 빛 고리가 반대쪽 그림 푯말에 · 누르면 "Turn!" → "Right!".
 *   새 부탁은 세상이 먼저 낸다(cue — 갈림길이 보일 때): "Bridge, please!"(다리로 가는 갈림길) · "Tunnel, please!"(굴로 가는 갈림길) · "Turn!"(어느 갈림길이든 — 지금과 다른 쪽) 과 1판의 Left · Right 가운데 사다리 칸이 낮은 쪽을 먼저(같으면 새 낱말).
 *   확인 명령(2판): cue2:0("Bridge, please!") · cue2:1("Tunnel, please!") · cue2:2("Turn!") — 지금 다가오는 갈림길에 맞는 길이 있어야 한다 · press:signL|signR(그림 푯말) */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createAct } from '../../engine/act.js?v=81';
import { createCritter } from '../../engine/critter.js?v=81';
import { sfx, tone, hiss } from '../../engine/sound.js';
import { clamp, rand } from '../../engine/stage.js';

// ───────────────────────── 수치(자료에 없는 것 — 구도 · 자리 · 연출의 때) ─────────────────────────
const T = {
  CAM: { AIM: [0, 0.4, -1.4], TILT: 44, FOV: 40, HALF_W: 9.6, MIN_DIST: 16.5 }, TALL: { Z: -4.0, HALF_W: 5.6 },   // 위에서 비스듬히 — 기차는 화면 아래, 앞길이 화면 위로 멀리
  SKY: ['#eef8dc', '#cfe9b8', '#bfe0a4'], HEMI: ['#ffffff', '#b9dc8e', 1.0], SUN: { color: '#fff6dc', power: 2.9, pos: [3.5, 11, 4.5], box: [-8, 8, 8, -8] }, EXPOSURE: 0.95,
  GROUND: '#80c957', FOG: [1.75, 3.3],                                                // 땅빛 · 먼 숲이 공기 빛(자료 look)에 잠기는 거리(카메라 거리의 배수)
  DX: 4.6, LB: 5.0,                                                                    // 갈림길이 옆으로 벌어지는 너비 · 벌어지는 데 걸리는 길이(모형 make_fork.py 와 같다)
  START: -7.4, ARRIVE: -8.6, ZONE: [-8.6, -3.4], SLOW: 0.55, ACC: 1.6, NEAR: 1.5,      // 처음 자리 · 닿았다고 보는 곳 · 천천히 지나는 구간(갈림길까지 남은 거리) · 그때의 빠르기 · 바로 앞
  AHEAD: 27, AHEAD_TALL: 36, BEHIND: 9, XW: 13.5,                                       // 숲을 까는 범위
  OFF: [0, 1.95, 3.42], CAB: [-0.66, 0.62, 0], CHIMNEY: [0.82, 2.05, 0], SEAT_Y: 0.6,   // 칸이 기관차 뒤로 떨어진 길이 · 기관실에서 고고 자리 · 굴뚝 · 손님 자리 높이
  CAR: { K: 70, D: 7, ROLL: 0.085, LAT: 0.02, JOLT: 3.2 },                              // 쏠림 용수철 · 굽잇길에서 기우는 정도 · 휘청
  SW: { ANG: 0.3, LEVER: 0.62, K: 260, D: 17, STAND: [1.8, 0, 1.25], POST: [0, 0, -2.2], ARROW_Y: 2.0, TILT: -0.5, CHEV: [1.25, 2.15, 3.05, 3.95] },   // 선로 혀 · 손잡이 · 화살 · 갈매기 표 자리
  HEAD: 0.22, LOOK: 1.4, LOOK_SEC: 1.0, POINT: 1.15, FWD: 3.05, WAVE: 2.6, IDLE: 9,               // 고고: 보통 보는 쪽(아이 쪽) · 갈림길에서 양쪽을 번갈아 보는 각과 박자 · 가리키는 초 · 가리킬 때 보는 쪽(앞 — 아이와 같은 쪽을 보고 서야 왼팔이 화면의 왼쪽이다) · 처음 손 흔들기 · 가만둘 때
  WATCH: { home: 1.2, waterfall: 2.8, balloons: 3.4, orchard: 2.7, bridge: 2.6, woods: 1.6 }, LURCH: 0.5, CAM_LEAN: 0.75, CAM_SEC: 1.2, RING_S: 2.5, RING_R: 0.95, WORD_S: 2.9, PUFFS: 22, CHUFF: 0.62, CUE_GAP: 17,
  NEXT: { home: ['waterfall', 'balloons'], waterfall: ['woods', 'orchard'], balloons: ['bridge', 'woods'], woods: ['home', 'home'], orchard: ['balloons', 'home'], bridge: ['home', 'waterfall'] },   // 닿는 곳 여섯이 이어진 꼴(왼 · 오)
  MODEL: { home: 'pHome', waterfall: 'pWaterfall', balloons: 'pBalloons', orchard: 'pOrchard', bridge: 'pBridge', woods: 'pWoods', grove: 'pGrove' },
  FALL: { Z: 7.3, TOP: 3.1, N: 10, W: 0.95, SHAKE: 0.9, BOW: [0, 0, 4.2], BOW_K: 1.3, BOW_SEC: 2.6 },             // 폭포: 물줄기 자리 · 젖은 뒤 터는 때 · 무지개 자리
  BAL: { PEGS: [[-1.5, 8.6], [1.5, 8.2], [-1.7, 7.0], [1.6, 6.0], [-1.5, 5.3], [1.5, 4.2], [-1.6, 3.7], [-3.3, 6.4], [-3.9, 4.6], [3.9, 4.9], [-3.0, 8.4], [2.7, 3.5]], COLS: ['#ff6b5e', '#ffb44a', '#ffe45c', '#7fd66a', '#5cb8f2', '#a98be6', '#ff8fb8'], HOOK: 4, FAN: [[-1.1, 0.9], [-0.52, 1.3], [0.52, 1.3], [1.1, 0.9]], LIFT: 1.3, POP_AT: -2.7, POP_GAP: 0.24 },
  APPLE: { TREES: [[-2.7, 8.0], [-2.9, 4.6], [3.7, 8.5]], AT: [[0.35, 2.35, 0.55], [0.98, 1.95, -0.2], [0.8, 1.5, 0.5], [-0.15, 1.25, 0.98]], ROOF: [2.95, 1.97, 5.85], G: 9, CARGO: [[0.25, 0.1], [-0.25, -0.12], [0.02, 0.22], [-0.3, 0.18]] },
  BRIDGE: { Z0: 8.3, GAP: 0.47, N: 10, Y: 0.125, NOTES: [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760], COLS: ['#ff8a7a', '#ffab66', '#ffd45c', '#d6e36a', '#8fdc86', '#6fd3c0', '#7cc4f2', '#93a8f0', '#b79bea', '#e59ad6'], FISH: [[-2.7, 6.1, 1], [2.8, 5.4, -1], [-2.0, 7.5, 1]] },
  SHROOM: [[-1.9, 8.3, 1.0], [1.95, 7.3, 1.25], [-2.1, 6.2, 0.85], [2.0, 5.2, 1.1], [-1.8, 4.3, 0.95], [3.4, 6.4, 1.35]],
  RABBIT: [1.75, 0.3, 6.1], TAP: { APPLE: 34, PET: 34, BAL: 36 },
};
// 2판의 수치(자료에 없는 것 — 판이 2 일 때만 쓴다)
const T2 = {
  SIGN: { X: 3.6, Z: -2.0, S: 1.55, BOARD_Y: 1.5, TILT: -0.55, ON: 1.1, POP: [9, 5], BOB: 0.05, R: 0.62 },   // 그림 푯말: 길가 자리(조각 안) · 크기 · 판 가운데 높이 · 카메라 쪽으로 눕힘 · 놓인 쪽의 크기 · 솟는 용수철 · 통통 · 누르는 반지름(길이 단위)
  ICON: { home: 'iHome', waterfall: 'iFall', balloons: 'iBalloon', orchard: 'iApple', bridge: 'iBridge', woods: 'iTunnel' }, WORD: { bridge: 'bridge', woods: 'tunnel' },   // 닿는 곳 → 그림 · 그 그림의 낱말(푯말을 만질 때)
  TUN: { Z: 8.4, IN: 9.4, OUT: 7.4, TOP: 3.3 }, TURN_GAP: 1.0, RING_R: 0.85, TAP: 40, OLD: 2.4,   // 굴: 언덕 가운데 · 입구 · 출구(조각 안 z) · 글씨 높이 / "Turn!" 되풀이 막는 초 / 빛 고리 / 누르는 최소 반지름(px) / 지난 푯말이 줄어드는 빠르기
  MAP: { W: 'clamp(118px, 17vmin, 176px)', TOP: 'calc(70px + env(safe-area-inset-top,0px))', RIGHT: 'calc(14px + env(safe-area-inset-right,0px))',
    AT: { woods: [50, 11], orchard: [26, 33], bridge: [74, 33], waterfall: [18, 62], balloons: [82, 62], home: [50, 82] } },   // 그림 지도(오른쪽 위 ♪ 아래): 너비 · 자리 · 닿는 곳의 자리(100 × 96)
};
let N2 = null;                                                                          // 2판(판이 2 일 때만 — 1판이면 null 이고 아래의 2판 것은 하나도 돌지 않는다)
const C = await createAct('T2', { cam: T.CAM, sky: T.SKY, hemi: T.HEMI, sun: T.SUN, exposure: T.EXPOSURE, home: [0, 0.66, T.HEAD], game: 'train-left-right', sparks: 260, cueGap: T.CUE_GAP });
const { scene, stage, gogo, s, seen, cue, brain, fx, P } = C, D = C.T, V3 = THREE.Vector3, v1 = new V3(), v2 = new V3(), v3 = new V3(), v4 = new V3();
const sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t, ex = (k, dt) => 1 - Math.exp(-k * dt), UP = new V3(0, 1, 0);
const LEG = D.FORK_EVERY, STR = LEG - T.LB, SIDE = { left: -1, right: 1 }, NAME = b => b < 0 ? 'left' : 'right';
scene.fog = new THREE.Fog(T.SKY[1], 20, 36);
if (Object.keys(T.NEXT).length !== D.ENDS) C.errors.push('닿는 곳의 수가 자료(ENDS)와 다르다: ' + Object.keys(T.NEXT).length);

// ───────────────────────── 모형 ─────────────────────────
const pack = (await new GLTFLoader().loadAsync(new URL('../../assets/fork.glb?v=1', import.meta.url).href)).scene;
const mk = (name, cast = false) => { const src = pack.getObjectByName(name); if (!src) throw new Error('모형에 없다: ' + name); const o = src.clone(); o.traverse(m => { if (m.isMesh) { m.castShadow = cast; m.receiveShadow = true; } }); return o; };
const tinted = (name, color, cast = false) => { const o = mk(name, cast); o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.set(color); } }); return o; };
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: T.GROUND, roughness: 1 })); g.position.y = -0.012; g.receiveShadow = true; scene.add(g); }
const world = new THREE.Group(); scene.add(world);                                     // 숲 전체 — 기차가 간 만큼 밑으로 흘린다(기차는 제자리)

// 놀이의 상태(step 이 읽는 값)
const R = {
  t: 0, s: T.START, x: 0, v: D.SPEED * T.SLOW, node: null, type: 'home', arrived: true, arrivals: 0, hist: [], path: [], visits: { home: 1 },
  sw: 'right', swTo: 'right', swT: 0, swSame: false, swNear: false, kid: 0, kidFork: '', sawFork: '', lookT: 0, setI: 0,
  pointT: 0, pointSide: 1, pointK: 0, busyT: 0, mime: null, wave: T.WAVE, idle: 0, gLean: 0, lurchT: 0, lurchSide: 0, wetT: -1, upT: 0, dizzyT: 0,
  chuff: 0, viewKey: '', hw: T.CAM.HALF_W, camT: 0, camX: 0, ahead: T.AHEAD, laid: -99, pk: null, swiped: false,
};

// 기차: 기관차 + 칸 둘. 칸마다 옆으로 쏠리는 용수철(roll · lat) · 풍선에 뜨는 높이(lift)
const cars = ['loco2', 'coachY', 'coachM'].map((n, i) => { const g = new THREE.Group(), body = new THREE.Group(); body.add(mk(n, true)); g.add(body); scene.add(g); return { g, body, off: T.OFF[i], roll: 0, rollV: 0, lat: 0, latV: 0, lift: 0, liftV: 0, liftTo: 0, bob: 0, bobV: 0, yaw: 0 }; });
const hat = mk('hat', true); hat.matrixAutoUpdate = false; scene.add(hat);
const puffGeo = new THREE.SphereGeometry(1, 14, 10);
const puffs = Array.from({ length: T.PUFFS }, () => { const m = new THREE.Mesh(puffGeo, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: '#9aa3b5', emissiveIntensity: 0.45, fog: false })); m.visible = false; world.add(m); return { m, life: 0, max: 1, v: new V3(), s0: 0.14, s1: 0.4 }; }); let puffI = 0;
/** 김 한 덩이 — 숲에 남는다(숲과 같이 뒤로 흘러간다). p = 세계 자리. */
function puff(p, o = {}) { const q = puffs[puffI]; puffI = (puffI + 1) % puffs.length; q.life = q.max = o.life ?? 1.6; q.m.position.copy(p).sub(world.position); q.v.set(rand(-0.15, 0.15), o.vy ?? 1.1, rand(-0.1, 0.1)); q.s0 = o.s0 ?? 0.14; q.s1 = o.s1 ?? 0.42; q.m.scale.setScalar(q.s0); q.m.visible = true; }

// ───────────────────────── 길: 갈림길의 그물 ─────────────────────────
const bend = u => sm(u), bendD = u => (u <= 0 || u >= 1) ? 0 : 6 * u * (1 - u);
/** 기차가 지나온(가고 있는) 길의 가로 자리 · 기울기. s = 간 거리. */
const px = q => { for (let i = R.hist.length - 1; i >= 0; i--) { const h = R.hist[i]; if (q >= h.S) return h.X + h.b * T.DX * bend((q - h.S) / T.LB); } return R.hist.length ? R.hist[0].X : R.node.X; };
const pdx = q => { for (let i = R.hist.length - 1; i >= 0; i--) { const h = R.hist[i]; if (q >= h.S) return h.b * T.DX * bendD((q - h.S) / T.LB) / T.LB; } return 0; };
const nodes = new Map(), typeAt = new Map(), keyOf = (ix, n) => ix + '|' + n;
function getNode(ix, n) {
  let nd = nodes.get(keyOf(ix, n)); if (nd) return nd;
  nd = { ix, n, key: keyOf(ix, n), X: ix * T.DX, S: n * LEG, g: new THREE.Group(), place: null }; nd.g.position.set(nd.X, 0, -nd.S);
  const m = mk('node'); if ((ix * 7 + n * 13) & 1) m.scale.x = -1; nd.g.add(m); world.add(nd.g); nodes.set(nd.key, nd); return nd;
}
function dropNode(nd) { const pl = nd.place; if (pl && PL[pl.type] && PL[pl.type].drop) PL[pl.type].drop(pl); world.remove(nd.g); nodes.delete(nd.key); }
/** 조각 안의 자리 → 세계 자리. */
const toWorld = (nd, x, y, z, out) => out.set(nd.X + x - R.x, y, z - (nd.S - R.s));
/** 그 조각의 갈림길에서 b 쪽 길 위, 갈라진 점에서 q 만큼 간 곳(세계 자리). */
const branchAt = (nd, b, q, out, y = 0.2) => toWorld(nd, b * T.DX * bend(q / T.LB), y, -q, out);
const forkDist = () => R.node.S - R.s, sLoc = () => R.s - R.node.S;
function setPlace(nd, type) {
  const g = mk(T.MODEL[type]); if (type === 'grove' && ((nd.ix * 5 + nd.n * 3) & 1)) g.scale.x = -1;
  const pl = { type, nd, g, t: 0, on: false, pop: R.t < 0.2 ? 1 : 0, popV: 0 }; nd.g.add(g); nd.place = pl; if (PL[type] && PL[type].init) PL[type].init(pl);
}
/** 숲을 깐다: 보이는 범위의 조각을 만들고(닿는 곳은 기차가 갈 수 있는 줄까지만 채운다), 지나간 것을 치운다. */
function lay() {
  const n0 = Math.ceil((R.s - T.BEHIND - T.LB) / LEG), n1 = Math.floor((R.s + R.ahead + STR) / LEG), i0 = Math.ceil((R.x - T.XW) / T.DX), i1 = Math.floor((R.x + T.XW) / T.DX);
  for (let n = n0; n <= n1; n++) for (let ix = i0; ix <= i1; ix++) { if ((((ix - n) % 2) + 2) % 2) continue; const nd = getNode(ix, n); if (!nd.place && n <= R.node.n + 1) setPlace(nd, typeAt.get(nd.key) || 'grove'); }
  for (const nd of [...nodes.values()]) if (nd !== R.node && (nd.S + T.LB < R.s - T.BEHIND - 1 || nd.S - STR > R.s + R.ahead + 2 || Math.abs(nd.X - R.x) > T.XW + T.DX + 1)) dropNode(nd);
  R.laid = R.s;
}
/** 기차가 갈 조각이 정해졌다: 그 너머 두 곳이 무엇인지 적어 둔다. */
function heading(nd, type) { R.node = nd; R.type = type; typeAt.set(nd.key, type); T.NEXT[type].forEach((t, i) => typeAt.set(keyOf(nd.ix + (i ? 1 : -1), nd.n + 1), t)); if (typeAt.size > 60) for (const k of typeAt.keys()) { if (+k.split('|')[1] < nd.n - 3) typeAt.delete(k); } }

heading(getNode(0, 0), 'home');

// ───────────────────────── 선로 바꾸기: 혀 · 손잡이 · 화살 · 갈매기 표(두 벌 — 다가오는 갈림길과 막 지난 갈림길) ─────────────────────────
const chevMat = () => new THREE.MeshStandardMaterial({ color: '#ffd23c', emissive: '#ff9a00', emissiveIntensity: 0.6, roughness: 0.6 });
const sets = [0, 1].map(() => {
  const g = new THREE.Group(), points = mk('points'), stand = mk('stand'), lever = mk('lever2'), post = mk('signPost'), tilt = new THREE.Group(), arrow = mk('arrow'), chev = { left: [], right: [] }, mats = { left: chevMat(), right: chevMat() };
  stand.position.set(...T.SW.STAND); lever.position.set(T.SW.STAND[0], 0.2, T.SW.STAND[2]); post.position.set(...T.SW.POST); tilt.position.set(T.SW.POST[0], T.SW.ARROW_Y, T.SW.POST[2] + 0.12); tilt.rotation.x = T.SW.TILT; arrow.scale.setScalar(1.25); tilt.add(arrow); g.add(points, stand, lever, post, tilt);
  for (const side of ['left', 'right']) for (const q of T.SW.CHEV) { const m = mk('chev'), b = SIDE[side]; m.traverse(o => { if (o.isMesh) { o.material = mats[side]; o.receiveShadow = false; } }); m.position.set(b * T.DX * bend(q / T.LB), 0.16, -q); m.rotation.y = -Math.atan(b * T.DX * bendD(q / T.LB) / T.LB); m.scale.setScalar(0.001); g.add(m); chev[side].push({ m, k: 0 }); }
  return { g, points, lever, arrow, chev, mats, nd: null };
});
const W = { lev: 1, levV: 0, pts: 1, ptsV: 0, kick: 0, jig: 0, lit: 0 };                 // 손잡이 · 화살(누른 쪽으로 바로) / 혀(철컥 놓인 쪽으로) — −1 왼쪽 ~ +1 오른쪽
const attach = nd => { R.setI ^= 1; const st = sets[R.setI]; st.nd = nd; nd.g.add(st.g); drawSet(st, 0); };
function drawSet(st, dt) {
  st.points.rotation.y = -(W.pts + Math.sin(R.t * 40) * W.jig * 0.5) * T.SW.ANG; st.lever.rotation.z = -W.lev * T.SW.LEVER; st.lever.scale.setScalar(1 + 0.25 * W.kick); st.arrow.rotation.z = (1 - W.lev) / 2 * Math.PI; st.arrow.scale.setScalar(1.25 * (1 + 0.3 * W.kick));
  for (const side of ['left', 'right']) { const on = R.sw === side; st.chev[side].forEach((c, i) => { c.k += ((on ? 1 : 0) - c.k) * ex(on ? 14 - i * 2.2 : 18, dt || 1); const pulse = on ? 1 + 0.22 * Math.max(0, Math.sin(R.t * 6 - i * 0.9)) : 1; c.m.scale.setScalar(Math.max(0.001, c.k * 1.5 * pulse)); c.m.position.y = 0.16 + 0.1 * W.lit * c.k; }); st.mats[side].emissiveIntensity = 0.45 + 0.3 * Math.max(0, Math.sin(R.t * 6)) + 0.8 * W.lit; }
}
const wordAt = side => { const nd = R.node, b = SIDE[side]; return () => { branchAt(nd, b, T.WORD_S, v4, 1.1); if (v4.z > -2.6 || v4.z < -11.5) v4.set(b * 3.1, 1.1, -6.2); return v4; }; };
/** 선로를 그쪽으로 놓는다: 손잡이와 화살은 바로 움직이고, D.SWITCH 초 뒤에 혀가 철컥 놓이며 낱말이 난다. by = 'kid' | 'gogo' */
function throwTo(side, by) {
  if (N2) turn2(side, by);
  R.swSame = R.sw === side && R.swT <= 0; R.swTo = side; R.swT = D.SWITCH; W.kick = 1; sfx.tick(); tone(300, 420, 0.08, { type: 'square', g: 0.03 });
  R.swNear = forkDist() < T.NEAR && forkDist() > 0; R.swKid = by === 'kid';
}
function commit() {
  const side = R.swTo, b = SIDE[side]; R.sw = side; R.swT = 0; R.camT = T.CAM_SEC; W.ptsV += (R.swSame ? -b : b) * 9; W.jig = R.swSame ? 1 : 0.35; W.lit = 1;
  sfx.clink(); tone(190, 80, 0.13, { g: 0.22 }); tone(2400, 1700, 0.05, { type: 'square', g: 0.03, at: 0.02 });                       // 철컥
  C.shout(side, wordAt(side)); branchAt(R.node, b, 0.9, v1, 0.3); if (v1.z < 0 && v1.z > -14) fx.spark(v1, '#ffe07a', 10, 0.25, 1.6);
  if (R.swNear) lurch(b); R.swNear = false;
}
/** 갈림길 바로 앞에서 놓였다: 기차가 휘청 꺾이고 손님들이 한쪽으로 쏠렸다 웃는다. */
function lurch(b) {
  R.lurchT = T.LURCH; R.lurchSide = b; cars.forEach((c, i) => { c.rollV += b * T.CAR.JOLT * (1 + i * 0.25); c.latV += b * 1.6; }); stage.shake(0.07); sfx.thud(1.1); tone(1900, 1200, 0.2, { type: 'sawtooth', g: 0.03 });
  for (const p of riders) { p.slideV += b * 3.4; p.c.squash(0.35); p.c.flap(0.6); p.c.mood('wow'); } gogo.setMood('fluster', T.LURCH); gogo.pose('fluster', 1); C.say('oops');
}
function laugh() { for (const [i, p] of riders.entries()) { p.c.hop(0.3, 0.3 + i * 0.05); p.c.flap(0.5); p.c.mood('joy'); p.moodT = 1.6; p.c.peep && p.c.peep(0.5); } for (let i = 0; i < 4; i++) tone(820 - (i % 2) * 130, 930 - (i % 2) * 130, 0.07, { type: 'triangle', g: 0.08, at: i * 0.09 }); gogo.pose('fluster', 0); gogo.setMood('joy', 1.2); C.say('giggle'); if (R.swKid) seen.add('lastMoment'); }
function point(side, sec = T.POINT) { R.pointT = sec; R.pointSide = SIDE[side]; gogo.act(side === 'left' ? 'pointLeft' : 'pointRight'); }
/** 아이(또는 확인 명령)가 판을 넘겨받는다: 고고가 하던 일을 끊는다. */
function takeOver() { if (brain.busy) brain.stop(); F1.done = true; R.mime = null; R.idle = 0; R.wave = 0; }
function kidPick(side) { takeOver(); R.kid++; R.kidFork = R.node.key; throwTo(side, 'kid'); point(side, 0.95); gogo.setMood('joy', 0.6); C.act(); }

// ───────────────────────── 손님 · 역 토끼 ─────────────────────────
const riders = [];                                                                      // { c, car, seat:[앞뒤, 옆], slide, slideV, moodT }
for (const [kind, size, car, sx] of [['duck', 0.95, 1, 0.26], ['rabbit', 0.85, 1, -0.3], ['duck', 0.8, 2, 0.0]]) riders.push({ c: await createCritter(scene, kind, { size }), car, sx, slide: 0, slideV: 0, moodT: 0 });
const rabbits = [await createCritter(scene, 'rabbit', { size: 1.0 }), await createCritter(scene, 'rabbit', { size: 0.9 })]; rabbits.forEach(c => { c.root.visible = false; c.busy = false; });
const quack = (n = 2, k = 1) => { for (let i = 0; i < n; i++) tone(560 * k, 330 * k, 0.11, { type: 'sawtooth', g: 0.06, at: i * 0.15 }); };

// ───────────────────────── 닿는 곳마다의 일(PL) — init(만들 때) · arrive(닿았을 때) · step(매 장면) · drop(치울 때) ─────────────────────────
const strGeo = new THREE.CylinderGeometry(0.012, 0.012, 1, 4).translate(0, 0.5, 0), strMat = new THREE.MeshStandardMaterial({ color: '#fff6e0', roughness: 1 });
const cargo = [];                                                                       // 칸에 실린 사과 { m, car, at:[앞뒤, 옆], hop }
const carZ = (pl, i) => cars[i].off - (R.s - pl.nd.S);                                  // 그 칸이 조각 안에서 있는 z
const mine = pl => pl.nd === R.node;                                                    // 기차가 지금 지나는 곳인가
const PL = {
  home: {
    init(pl) { const c = rabbits.find(r => !r.busy); if (c) { c.busy = true; c.root.visible = true; pl.rabbit = c; c.mood('joy'); } pl.hi = 0.6; },
    arrive(pl) {
      for (let i = 0; i < 3; i++) { tone(1320, 1320, 0.5, { type: 'triangle', g: 0.06, at: i * 0.34 }); tone(2640, 2640, 0.3, { type: 'triangle', g: 0.02, at: i * 0.34 }); } pl.hi = 0.05; fx.spark(toWorld(pl.nd, 2.24, 1.9, 8.2, v1), '#ffe9a0', 10, 0.2, 1.3);
      if (R.path.length >= 3 && R.path.slice(-3).every(k => k === R.path[R.path.length - 1])) { seen.add('loop'); R.dizzyT = 2.6; gogo.setMood('dizzy', 2.6); gogo.pose('sway', 1); C.say('dizzy'); for (const p of riders) { p.c.squash(0.25); p.c.mood('wow'); p.moodT = 1.5; } }
      else { gogo.setMood('joy', 1.2); R.wave = 1.6; C.say('joy'); }
    },
    step(pl, dt) { const c = pl.rabbit; if (!c) return; toWorld(pl.nd, ...T.RABBIT, v1); c.state.pos.set(v1.x, 0, v1.z); c.state.y = v1.y; c.state.heading = Math.atan2(-v1.x, 0.8 - v1.z); c.lookAt(v2.set(0, 1.2, 0)); if ((pl.hi -= dt) <= 0) { pl.hi = mine(pl) && R.arrived ? 0.75 : 2.6; c.hop(0.35, 0.34); c.flap(0.5); } c.update(dt); },
    drop(pl) { if (pl.rabbit) { pl.rabbit.busy = false; pl.rabbit.root.visible = false; } },
  },
  waterfall: {
    init(pl) {
      pl.drops = Array.from({ length: T.FALL.N }, (_, i) => { const m = new THREE.Mesh(puffGeo, dropMat); m.scale.set(0.11, 0.55, 0.07); pl.g.add(m); return { m, x: lerp(-T.FALL.W, T.FALL.W, i / (T.FALL.N - 1)) + rand(-0.05, 0.05), ph: rand(0, 1), k: rand(0.85, 1.2) }; });
      pl.foam = Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(puffGeo, foamMat); pl.g.add(m); return { m, x: lerp(-0.9, 0.9, i / 4), ph: i * 0.37 }; });
      pl.bow = mk('rainbow'); pl.bow.position.set(...T.FALL.BOW); pl.bow.scale.setScalar(0.001); pl.bow.traverse(o => { o.receiveShadow = false; }); pl.g.add(pl.bow); pl.bowK = 0; pl.bowV = 0; pl.bowTo = 0; pl.wet = [false, false, false]; pl.hissT = 0;
    },
    arrive(pl) { gogo.setMood('wow', 1.0); C.say('wow'); },
    step(pl, dt) {
      const F = T.FALL; for (const d of pl.drops) { const u = (R.t * 1.25 * d.k + d.ph) % 1; d.m.position.set(d.x, F.TOP - u * u * (F.TOP - 0.25), F.Z + 0.04 * Math.sin(d.ph * 9)); d.m.scale.y = 0.3 + 0.5 * u; }
      for (const f of pl.foam) { const u = (R.t * 1.6 + f.ph) % 1; f.m.position.set(f.x, 0.12 + 0.2 * u, F.Z + 0.12); f.m.scale.setScalar(0.12 + 0.2 * Math.sin(Math.PI * u)); }
      if (pl.bowT > 0 && (pl.bowT -= dt) <= 0) pl.bowTo = 0;                               // 무지개는 떴다가 스르르 진다(다가오는 갈림길을 오래 가리지 않게)
      pl.bowV += (60 * (pl.bowTo - pl.bowK) - (pl.bowTo ? 7 : 14) * pl.bowV) * dt; pl.bowK += pl.bowV * dt; pl.bow.scale.set(T.FALL.BOW_K, Math.max(0.001, pl.bowK * T.FALL.BOW_K), T.FALL.BOW_K); pl.bow.visible = pl.bowK > 0.01;
      if (!mine(pl)) return;
      const d0 = Math.abs(carZ(pl, 0) - F.Z); if (d0 < 6 && (pl.hissT -= dt) <= 0) { pl.hissT = 0.22; hiss(0.3, { g: 0.05 * (1 - d0 / 6), f: 1500, q: 0.5 }); }
      cars.forEach((c, i) => { const z = carZ(pl, i); if (Math.abs(z - F.Z) < 0.75 && Math.random() < dt * 30) fx.spark(v1.set(c.g.position.x + rand(-0.4, 0.4), 1.1 + rand(0, 0.5), c.g.position.z + rand(-0.5, 0.5)), '#d8f1ff', 2, 0.2, 1.4);
        if (!pl.wet[i] && z <= F.Z) { pl.wet[i] = true; c.bobV -= 1.4; sfx.splat(); if (i === 0) { R.wetT = 0; gogo.setMood('sour', F.SHAKE); gogo.pose('hands', 0); C.say('oops'); } for (const p of riders) if (p.car === i) { p.c.squash(0.45); p.c.flap(0.9); p.c.mood('wow'); p.moodT = 1.2; quack(1, 1.3); } } });
    },
  },
  balloons: {
    init(pl) { pl.bal = T.BAL.PEGS.map(([x, z], i) => { const col = T.BAL.COLS[i % T.BAL.COLS.length], m = tinted('balloon', col), str = new THREE.Mesh(strGeo, strMat); m.traverse(o => { o.receiveShadow = false; }); pl.g.add(m, str); return { m, str, x, z, col, h: 1.25 + (i * 0.37 % 1) * 0.9, ph: i * 1.7, st: 'peg', p: new V3(), wait: 0, slot: 0 }; }); pl.hooks = 0; pl.popT = -1; },
    arrive(pl) { gogo.setMood('wow', 1.4); C.say('wow'); R.upT = 3.2; let n = 0; for (const b of [...pl.bal].sort((a, c) => Math.abs(a.z - 8.6) + Math.abs(a.x) - Math.abs(c.z - 8.6) - Math.abs(c.x))) { if (b.st !== 'peg' || n >= T.BAL.HOOK) continue; b.st = 'fly'; b.wait = 0.15 + n * 0.2; b.slot = n++; pl.g.remove(b.m, b.str); scene.add(b.m, b.str); toWorld(pl.nd, b.x, b.h, b.z, b.p); } },
    hookAt(b, out) { const c = cars[2]; return out.set(c.g.position.x + T.BAL.FAN[b.slot][0] * 0.4, c.g.position.y + T.SEAT_Y + 0.38, c.g.position.z + ((b.slot % 2) - 0.5) * 0.7); },
    pop(pl, b) { b.st = 'gone'; b.m.updateWorldMatrix(true, false); b.m.visible = b.str.visible = false; scene.remove(b.m, b.str); tone(900, 240, 0.07, { type: 'square', g: 0.09 }); hiss(0.05, { g: 0.12, f: 2600, q: 0.7 }); fx.spark(b.m.getWorldPosition(v1).setY(v1.y + 0.5), b.col, 12, 0.2, 2.2); },
    step(pl, dt) {
      const B = T.BAL; let hooked = 0;
      for (const b of pl.bal) {
        if (b.st === 'gone') continue; const bob = Math.sin(R.t * 1.7 + b.ph) * 0.07;
        if (b.st === 'peg') { b.m.position.set(b.x + Math.sin(R.t * 1.1 + b.ph) * 0.1, b.h + bob, b.z); b.m.rotation.z = Math.sin(R.t * 1.1 + b.ph) * 0.12; b.str.position.set(b.x, 0.34, b.z); v1.set(b.m.position.x - b.x, b.m.position.y - 0.34, 0); b.str.scale.y = v1.length(); b.str.quaternion.setFromUnitVectors(UP, v1.normalize()); continue; }
        PL.balloons.hookAt(b, v2); const top = v3.set(cars[2].g.position.x + T.BAL.FAN[b.slot][0], v2.y + T.BAL.FAN[b.slot][1] + bob, cars[2].g.position.z + 0.25);      // 부채꼴로 벌어져 뜬다(가운데를 비워 고고가 가리지 않게)
        if (b.st === 'fly') { if ((b.wait -= dt) > 0) top.copy(b.p); else { b.p.lerp(top, ex(3.6, dt)); if (b.p.distanceTo(top) < 0.3) { b.st = 'hook'; pl.hooks++; sfx.pop(); cars[2].bobV += 0.8; } } }
        else { b.p.lerp(top, ex(9, dt)); hooked++; }
        b.m.position.copy(b.p); b.m.rotation.z = -T.BAL.FAN[b.slot][0] * 0.3; b.str.position.copy(v2); v1.subVectors(b.p, v2); b.str.scale.y = Math.max(0.01, v1.length()); b.str.quaternion.setFromUnitVectors(UP, v1.normalize());
      }
      const c = cars[2]; if (hooked >= 3 && pl.popT < 0) { c.liftTo = B.LIFT; if (c.lift > 0.55 && !pl.up) { pl.up = true; seen.add('balloons'); C.say('joy'); gogo.act('cheer'); gogo.setMood('joy', 1.6); for (const p of riders) if (p.car === 2) { p.c.flap(2.5); p.c.mood('joy'); p.moodT = 3; quack(3, 1.5); } } }
      if (pl.popT < 0 && pl.hooks > 0 && (!mine(pl) || sLoc() > B.POP_AT)) pl.popT = 0.01;                                              // 들판을 벗어나면 하나씩 뽁 — 칸이 내려앉는다
      if (pl.popT >= 0) { pl.popT -= dt; if (pl.popT <= 0) { const b = pl.bal.find(k => k.st === 'hook' || k.st === 'fly'); if (b) { PL.balloons.pop(pl, b); pl.popT = B.POP_GAP; } if (!pl.bal.some(k => k.st === 'hook' || k.st === 'fly')) { pl.popT = -1; pl.hooks = 0; c.liftTo = 0; pl.landing = true; } else if (pl.bal.filter(k => k.st === 'hook').length < 3) c.liftTo = 0.35; } }
      if (pl.landing && c.lift < 0.04) { pl.landing = false; c.bobV -= 1.6; sfx.thud(0.9); sfx.bounce(0.6); for (const p of riders) if (p.car === 2) { p.c.squash(0.5); p.c.mood('joy'); } }
    },
    drop(pl) { for (const b of pl.bal) if (b.st === 'hook' || b.st === 'fly') { b.m.visible = b.str.visible = false; scene.remove(b.m, b.str); b.st = 'gone'; } if (pl.hooks || pl.landing) cars[2].liftTo = 0; },
  },
  orchard: {
    init(pl) { pl.apples = []; T.APPLE.TREES.forEach(([tx, tz], ti) => T.APPLE.AT.forEach(([ax, ay, az], i) => { const m = mk('apple'), sg = tx < 0 ? 1 : -1; m.scale.setScalar(1.35); const a = { m, home: new V3(tx + sg * ax, ay, tz + az), p: new V3(), v: new V3(), st: 'tree', ph: ti * 2 + i * 1.3, t: 0, n: 0 }; a.p.copy(a.home); m.position.copy(a.p); pl.g.add(m); pl.apples.push(a); })); pl.shake = 0; pl.plan = null; },
    arrive(pl) {
      pl.shake = 1; gogo.setMood('want', 1.6); C.say('want'); hiss(0.4, { g: 0.05, f: 2600, q: 0.6 });
      const tree = pl.apples.filter(a => a.st === 'tree'), right = tree.filter(a => a.home.x > 0), left = tree.filter(a => a.home.x < 0);
      pl.plan = [[0.25, right[0], 'roof'], [0.55, right[1], 'roof'], [0.7, left[0], 'car1'], [1.05, left[1], 'car2'], [1.35, left[2] || right[2], 'gogo'], [1.9, left[3], 'car1']].filter(k => k[1]); pl.at = 0;
    },
    /** 사과 하나를 떨어뜨린다. to = 'roof'(역 지붕에 통통) · 'car1' · 'car2'(칸에 실린다) · 'gogo'(받아먹는다) · 'ground' */
    drop1(pl, a, to) {
      if (a.st !== 'tree') return; a.st = to === 'roof' || to === 'ground' ? 'fall' : 'fly'; a.to = to; a.t = 0; a.n = 0; a.v.set(to === 'roof' ? (T.APPLE.ROOF[0] - a.home.x) / 0.55 : rand(-0.4, 0.4), to === 'roof' ? 1.7 : 1.2, to === 'roof' ? (T.APPLE.ROOF[2] - a.home.z) / 0.55 : rand(0.2, 0.7)); sfx.pop();
      if (a.st === 'fly') { pl.g.remove(a.m); scene.add(a.m); toWorld(pl.nd, a.p.x, a.p.y, a.p.z, a.p); a.from = a.p.clone(); a.dur = to === 'gogo' ? 0.62 : 0.6; if (to === 'gogo') gogo.act('catchMouth'); }
    },
    step(pl, dt) {
      const A = T.APPLE; pl.shake *= Math.exp(-1.6 * dt);
      if (pl.plan && mine(pl)) { pl.at += dt; while (pl.plan.length && pl.at >= pl.plan[0][0]) { const [, a, to] = pl.plan.shift(); PL.orchard.drop1(pl, a, to); } }
      for (const a of pl.apples) {
        if (a.st === 'tree') { a.m.position.set(a.home.x + Math.sin(R.t * 17 + a.ph) * 0.07 * pl.shake, a.home.y + Math.sin(R.t * 2 + a.ph) * 0.015, a.home.z); a.m.rotation.z = Math.sin(R.t * 2.2 + a.ph) * 0.15 + Math.sin(R.t * 19 + a.ph) * 0.4 * pl.shake; }
        else if (a.st === 'fall') {                                                    // 조각 안에서 떨어진다: 지붕(또는 땅)에 통통 튀다 멎는다
          a.v.y -= A.G * dt; a.p.addScaledVector(a.v, dt); a.m.rotation.x += dt * 5; const roofY = a.to === 'roof' && a.n < 2 && Math.abs(a.p.x - 3.2) < 0.97 && Math.abs(a.p.z - 5.5) < 0.8 ? A.ROOF[1] - Math.abs(a.p.x - 3.2) * 0.74 : (Math.abs(a.p.x - 2.9) < 1.3 && Math.abs(a.p.z - 5.3) < 1.15 ? 0.4 : 0.14);
          if (a.p.y < roofY && a.v.y < 0) { a.p.y = roofY; a.n++; if (roofY > 1) { a.v.y = 2.7 - a.n * 0.5; a.v.x = -0.75 - a.n * 0.5; a.v.z = 0.5 + a.n * 0.4; tone(a.n === 1 ? 392 : 523, a.n === 1 ? 380 : 500, 0.12, { type: 'triangle', g: 0.13 }); tone(150, 90, 0.06, { g: 0.1 }); } else if (a.v.y < -1.4) { a.v.y *= -0.42; a.v.x *= 0.5; a.v.z *= 0.5; sfx.bounce(0.4); } else { a.st = 'rest'; a.v.set(0, 0, 0); } }
          a.m.position.copy(a.p);
        } else if (a.st === 'fly') {                                                   // 세계에서 날아간다: 달리는 칸(또는 고고의 입)으로
          a.t += dt; const u = clamp(a.t / a.dur, 0, 1), to = a.to === 'gogo' ? C.head(v2).add(v3.set(0, -0.42, 0.3)) : cargoAt(a.to === 'car1' ? 1 : 2, cargo.filter(k => k.car === (a.to === 'car1' ? 1 : 2)).length, v2);
          a.from.z += R.v * dt; a.p.lerpVectors(a.from, to, u); a.p.y += 4 * u * (1 - u) * 1.3; a.m.position.copy(a.p); a.m.rotation.x += dt * 7;
          if (u >= 1) { if (a.to === 'gogo') { a.st = 'gone'; scene.remove(a.m); sfx.munch(3); pl.chew = 1.3; seen.add('orchard'); fx.spark(C.head(v1), '#fff3b0', 10, 0.25, 1.4); } else { const car = a.to === 'car1' ? 1 : 2, n = cargo.filter(k => k.car === car).length; a.st = 'cargo'; if (n >= A.CARGO.length) { const old = cargo.splice(cargo.findIndex(k => k.car === car), 1)[0]; scene.remove(old.m); cargo.filter(k => k.car === car).forEach((k, i) => { k.i = i; }); } cargo.push({ m: a.m, car, i: Math.min(n, A.CARGO.length - 1), hop: 0.5, hopV: 0 }); cars[car].bobV -= 0.7; tone(330, 300, 0.1, { type: 'triangle', g: 0.12 }); sfx.bounce(0.5); for (const p of riders) if (p.car === car) { p.c.hop(0.25, 0.3); p.c.mood('joy'); p.moodT = 1; } } }
        }
      }
      if (pl.chew > 0) { pl.chew -= dt; gogo.setMood(Math.sin(pl.chew * 16) > 0 ? 'chewA' : 'chewB', 0.15); if (pl.chew <= 0) { gogo.setMood('joy', 1.2); C.say('yum'); } }
    },
    drop(pl) { for (const a of pl.apples) if (a.st === 'fly') { scene.remove(a.m); a.st = 'gone'; } },
  },
  bridge: {
    init(pl) { const B = T.BRIDGE; pl.planks = Array.from({ length: B.N }, (_, i) => { const m = tinted('plank', B.COLS[i]); m.position.set(0, B.Y, B.Z0 - i * B.GAP); pl.g.add(m); return { m, z: B.Z0 - i * B.GAP, y: 0, v: 0, hit: [false, false, false], lit: 0 }; }); pl.rung = 0; pl.fish = B.FISH.map(([x, z, dir]) => { const m = mk('fish'); m.visible = false; m.scale.setScalar(1.5); pl.g.add(m); return { m, x, z, dir, t: -1 }; }); pl.next = 0; },
    arrive(pl) { gogo.setMood('wow', 1.0); C.say('hm'); },
    step(pl, dt) {
      const B = T.BRIDGE, on = mine(pl);
      pl.planks.forEach((k, i) => {
        if (on) cars.forEach((c, ci) => { if (!k.hit[ci] && carZ(pl, ci) - 0.45 <= k.z) { k.hit[ci] = true; k.v -= ci ? 1.3 : 2.2; c.bobV += ci ? 0.5 : 0.7; if (ci === 0) { k.lit = 1; pl.rung++; tone(B.NOTES[i], B.NOTES[i], 0.5, { type: 'triangle', g: 0.14 }); tone(B.NOTES[i] * 3, B.NOTES[i] * 3, 0.12, { type: 'sine', g: 0.04 }); fx.spark(toWorld(pl.nd, rand(-0.9, 0.9), 0.3, k.z, v1), B.COLS[i], 3, 0.15, 1.2);
          if (pl.next < pl.fish.length && pl.rung >= 2 + pl.next * 3) pl.fish[pl.next++].t = 0; } else tone(180 + ci * 30, 120, 0.05, { g: 0.07 }); } });
        k.v += (-150 * k.y - 9 * k.v) * dt; k.y += k.v * dt; k.lit *= Math.exp(-4 * dt); k.m.position.y = B.Y + k.y; k.m.rotation.z = k.v * 0.02; k.m.scale.setScalar(1 + 0.08 * k.lit);
      });
      for (const f of pl.fish) { if (f.t < 0) continue; const t0 = f.t; f.t += dt; const u = f.t / 1.05; if (t0 === 0) { sfx.splat(); fx.spark(toWorld(pl.nd, f.x, 0.2, f.z, v1), '#e4f6ff', 10, 0.2, 2.0); }
        if (u >= 1) { f.t = -1; f.m.visible = false; fx.spark(toWorld(pl.nd, f.x + f.dir * 1.5, 0.2, f.z, v1), '#e4f6ff', 8, 0.2, 1.6); hiss(0.1, { g: 0.08, f: 1200, q: 0.6 }); continue; }
        f.m.visible = true; f.m.position.set(f.x + f.dir * 1.5 * u, 0.1 + 4 * u * (1 - u) * 1.7, f.z); f.m.rotation.set(0, f.dir > 0 ? 0 : Math.PI, (1 - 2 * u) * 1.15); if (u > 0.4 && pl.rung >= 3 && !pl.done) { pl.done = true; seen.add('bridge'); gogo.setMood('joy', 1.2); C.say('joy'); } }
    },
  },
  woods: {
    init(pl) { pl.sh = T.SHROOM.map(([x, z, k], i) => { const m = mk('shroom'); m.position.set(x, 0, z); m.scale.setScalar(k); pl.g.add(m); return { m, x, z, k, a: 0, v: 0, hit: false, i }; }); },
    arrive(pl) { gogo.setMood('wow', 1.4); C.say('wow'); },
    step(pl, dt) { const on = mine(pl); for (const q of pl.sh) { if (on && !q.hit && carZ(pl, 0) <= q.z + 0.8) { q.hit = true; q.v += 7; tone(440 * 1.1225 ** (q.i * 2), 460 * 1.1225 ** (q.i * 2), 0.16, { type: 'sine', g: 0.11 }); fx.spark(toWorld(pl.nd, q.x, 1.0 * q.k, q.z, v1), q.i % 2 ? '#fff3b0' : '#ffd0e4', 9, 0.3, 0.7, { up: true, life: [0.8, 1.6] }); } q.v += (-120 * q.a - 7 * q.v) * dt; q.a += q.v * dt; q.m.scale.set(q.k * (1 - 0.35 * q.a), q.k * (1 + 0.5 * q.a), q.k * (1 - 0.35 * q.a)); } },
  },
};
const dropMat = new THREE.MeshStandardMaterial({ color: '#eaf8ff', roughness: 0.5, emissive: '#7fc4ea', emissiveIntensity: 0.55 }), foamMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: '#bcdcec', emissiveIntensity: 0.5 });
/** 칸에 실린 사과의 자리(세계). */
function cargoAt(car, i, out) { const A = T.APPLE.CARGO[Math.min(i, T.APPLE.CARGO.length - 1)]; return cars[car].body.localToWorld(out.set(A[0], T.SEAT_Y + 0.14, A[1])); }

// ───────────────────────── 고고: 모자 · 자리 ─────────────────────────
function placeCars(dt) {
  cars.forEach((c, i) => {
    const q = R.s - c.off, th = Math.atan(pdx(q)), acc = (pdx(q + 0.15) - pdx(q - 0.15)) / 0.3 * R.v * R.v;
    c.rollV += (T.CAR.K * (-acc * T.CAR.ROLL - c.roll) - T.CAR.D * c.rollV) * dt; c.roll += c.rollV * dt; c.latV += (-90 * c.lat - 9 * c.latV) * dt; c.lat += c.latV * dt;
    c.liftV += (26 * (c.liftTo - c.lift) - 5.5 * c.liftV) * dt; c.lift = Math.max(0, c.lift + c.liftV * dt); c.bobV += (-180 * c.bob - 11 * c.bobV) * dt; c.bob += c.bobV * dt; c.yaw = th;
    const fl = sm(c.lift / 0.6); c.g.position.set(px(q) - R.x + c.lat * T.CAR.LAT * 5 * Math.cos(th), c.lift + Math.max(-0.05, c.bob * 0.06), c.off + c.lat * 0.02); c.g.rotation.y = Math.PI / 2 - th;
    c.body.rotation.x = c.roll + fl * Math.sin(R.t * 1.9) * 0.1; c.body.rotation.z = fl * (0.16 + Math.sin(R.t * 1.3) * 0.05) - c.bob * 0.04; c.g.updateMatrixWorld(true);
  });
}
placeCars(0.016); cars[0].body.localToWorld(v1.set(...T.CAB)); gogo.place(v1.x, v1.z, T.HEAD); s.y = v1.y; gogo.update(0.016);
gogo.root.updateMatrixWorld(true);
const ray = new THREE.Raycaster(), skin = Object.values(gogo.meshes), headBone = gogo.bones.head;
const hitL = (x, y, z, dx, dy, dz) => { ray.set(gogo.root.localToWorld(v1.set(x, y, z)), v2.set(dx, dy, dz).transformDirection(gogo.root.matrixWorld)); const h = ray.intersectObjects(skin, false)[0]; return h ? h.point.clone() : null; };
const topP = hitL(0, 3, 0.02, 0, -1, 0) || gogo.root.localToWorld(new V3(0, 0.9, 0)), headInv = new THREE.Matrix4().copy(headBone.matrixWorld).invert();
const hatM = new THREE.Matrix4().compose(topP.clone().add(new V3(0, -0.035, 0)), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.1, s.heading, 0.06, 'YXZ')), new V3(1, 1, 1)).premultiply(headInv);   // 머리뼈에서 본 모자 자리
const hasClip = n => !!(gogo.acts && gogo.acts[n]);

// ───────────────────────── 갈림길을 지난다 · 닿는다 · 부탁 ─────────────────────────
const askOf = side => C.A.asks.find(a => a.words[0] === side);
const cueSt = a => { const side = a.words[0]; return { read: k => k === 'switch' ? R.sw : undefined, at: out => { branchAt(R.node, SIDE[side], T.RING_S, out); if (out.z < -11.5 || out.z > -2) out.set(SIDE[side] * 3, 0.3, -6); return out; }, mime: (w, on) => { R.mime = on ? side : null; if (on) point(side, 1.6); },
  self: () => brain.run(async tok => { gogo.setMood('fluster', 0.8); point(side, 1.0); await brain.wait(tok, 0.3); throwTo(side, 'gogo'); await brain.wait(tok, 0.5); }) }; };
function pass() {
  const nd = R.node; if (R.swT > 0) commit(); const b = SIDE[R.sw]; R.hist.push({ S: nd.S, X: nd.X, b }); if (R.hist.length > 4) R.hist.shift(); R.path.push(b < 0 ? 'L' : 'R'); if (R.path.length > 12) R.path.shift();
  if (cue.active) cue.end('late'); R.mime = null; if (N2) N2.chose = R.kidFork === nd.key || N2.gogoFork === nd.key;
  const next = getNode(nd.ix + b, nd.n + 1), type = typeAt.get(next.key) || 'woods'; heading(next, type); R.arrived = false; attach(next); lay();
  tone(170, 90, 0.1, { g: 0.2 }); tone(150, 80, 0.1, { g: 0.16, at: 0.16 }); cars.forEach((c, i) => { c.bobV += 0.6; });
  if (R.visits[type]) { gogo.act('yawn'); gogo.setMood('stuffy', 1.6); C.say('hm'); } else { gogo.setMood('wow', 1.3); C.say('wow'); for (const p of riders) p.c.hop(0.2, 0.3); }      // 또 가는 길이면 하품 · 처음 가는 길이면 눈이 커진다
}
function arrive() { const pl = R.node.place; R.arrived = true; R.arrivals++; R.visits[R.type] = (R.visits[R.type] || 0) + 1; R.busyT = T.WATCH[R.type] || 1; if (pl) { pl.on = true; if (PL[pl.type] && PL[pl.type].arrive) PL[pl.type].arrive(pl); } }

// ───────────────────────── 첫 손길 ─────────────────────────
const F1 = {
  done: false,
  /** 고고가 해 보인다: 팔을 쭉 뻗는다 → 선로가 철컥 → "Left!"(다음에는 반대쪽). 아이가 이미 고른 갈림길이면 가리키기만 한다(아이의 길을 바꾸지 않는다). */
  show(n) {
    F1.done = false; R.wave = 0;
    brain.run(async tok => {
      if (R.kidFork === R.node.key || forkDist() < T.NEAR + 0.6) { point(R.sw); await brain.wait(tok, 0.8); F1.done = true; return; }
      const side = R.sw === 'left' ? 'right' : 'left'; point(side, 1.3); gogo.setMood('joy', 1.2); C.say('hm'); await brain.wait(tok, 0.45); throwTo(side, 'gogo'); await brain.until(tok, () => R.swT <= 0, 1); await brain.wait(tok, 0.1); F1.done = true; await brain.wait(tok, 0.6);
    });
  },
  ready: () => F1.done,
  ring() { const b = R.swTo === 'left' ? 1 : -1; if (N2) return signAt(b, v1); branchAt(R.node, b, T.RING_S, v1, 0.25); if (v1.z < -11 || v1.z > -2.2) v1.set(b * 2.9, 0.25, -6.4); return v1; },      // 2판: 반대쪽 그림 푯말
  r: () => N2 ? T2.RING_R : T.RING_R,
};

// ───────────────────────── 화면에 담는 범위 · 누른 곳 ─────────────────────────
function view() {
  const tall = innerHeight > innerWidth, key = tall + '|' + innerWidth + '|' + innerHeight; if (key === R.viewKey) return; R.viewKey = key;
  stage.aim.z = tall ? T.TALL.Z : T.CAM.AIM[2]; R.hw = tall ? T.TALL.HALF_W : T.CAM.HALF_W; R.camX = 0; stage.focus(0, T.CAM.AIM[1], R.hw, true); R.ahead = tall ? T.AHEAD_TALL : T.AHEAD;
  const d = stage.camera.position.distanceTo(stage.aim); scene.fog.near = d * T.FOG[0]; scene.fog.far = d * T.FOG[1]; R.laid = -99;
}
const ground = new THREE.Plane(new V3(0, 1, 0), 0);
const ppu = () => { const a = stage.screenOf(v1.set(0, 0.8, 0)), b = stage.screenOf(v2.set(1, 0.8, 0)); return Math.abs(b.x - a.x); };
const nearPx = (p, x, y) => { const q = stage.screenOf(p); return Math.hypot(q.x - x, q.y - y); };
/** 누른 곳이 어느 쪽 길인가: 다가오는 갈림길의 갈라진 길 위를 눌렀으면 그 길, 아니면 화면의 왼쪽 반 · 오른쪽 반. */
function sideAt(x, y) {
  const p = stage.worldOn(ground, x, y, v3), d = forkDist();
  if (p && d < 13) { let dl = 99, dr = 99; for (let q = 0.9; q <= 7.5; q += 0.6) { dl = Math.min(dl, branchAt(R.node, -1, q, v1, 0).distanceTo(p)); dr = Math.min(dr, branchAt(R.node, 1, q, v1, 0).distanceTo(p)); } if (Math.min(dl, dr) < 1.5 && Math.abs(dl - dr) > 0.4) return dl < dr ? 'left' : 'right'; }
  return x < innerWidth / 2 ? 'left' : 'right';
}
function pick(x, y) {
  const u = ppu();
  for (const nd of nodes.values()) { const pl = nd.place; if (!pl) continue;
    if (pl.type === 'orchard') for (const a of pl.apples) if ((a.st === 'tree' || a.st === 'rest') && nearPx(a.m.getWorldPosition(v4), x, y) < Math.max(T.TAP.APPLE, 0.3 * u)) return { kind: 'apple', a, pl };
    if (pl.type === 'balloons') for (const b of pl.bal) if (b.st === 'peg' && nearPx(b.m.getWorldPosition(v4).setY(b.h + 0.5), x, y) < Math.max(T.TAP.BAL, 0.36 * u)) return { kind: 'balloon', b, pl };
    if (pl.type === 'home' && pl.rabbit && nearPx(pl.rabbit.head(v4).setY(v4.y - 0.3), x, y) < Math.max(T.TAP.PET, 0.4 * u)) return { kind: 'pet', c: pl.rabbit }; }
  for (const k of cargo) if (nearPx(k.m.position, x, y) < Math.max(T.TAP.APPLE * 0.8, 0.22 * u)) return { kind: 'cargo', k };
  for (const p of riders) if (nearPx(v4.set(p.c.state.pos.x, p.c.state.y + 0.3 * p.c.state.size, p.c.state.pos.z), x, y) < Math.max(T.TAP.PET, 0.36 * p.c.state.size * u)) return { kind: 'pet', c: p.c };
  if (N2) { const k = signHit(x, y, u); if (k) return k; }
  { const nd = sets[R.setI].nd; if (nd && forkDist() < 13 && (nearPx(toWorld(nd, T.SW.STAND[0] + SIDE[R.swTo] * 0.5, 0.9, T.SW.STAND[2], v4), x, y) < Math.max(T.TAP.PET, 0.55 * u) || nearPx(toWorld(nd, T.SW.POST[0], T.SW.ARROW_Y + 0.1, T.SW.POST[2], v4), x, y) < Math.max(T.TAP.PET, 0.8 * u))) return { kind: 'side', side: R.swTo === 'left' ? 'right' : 'left' }; }      // 손잡이 · 화살을 누르면 반대쪽으로 넘어간다
  for (let i = 0; i < cars.length; i++) { const c = cars[i]; if (nearPx(v4.set(c.g.position.x, c.g.position.y + 0.8, c.g.position.z), x, y) < (i ? 0.78 : 0.95) * u || (!i && nearPx(v4.set(c.g.position.x, 1.2, c.g.position.z - 0.75), x, y) < 0.7 * u)) return { kind: 'train', i }; }
  return { kind: 'side', side: sideAt(x, y) };
}
function tapTrain(i) { const c = cars[i]; C.name('train', () => v4.set(c.g.position.x, c.g.position.y + 1.7, c.g.position.z), { by: 'train' }); c.bobV += 1.6; cars.forEach(k => { k.rollV += rand(-0.6, 0.6); }); sfx.clink(); if (!i) { tone(880, 870, 0.3, { type: 'square', g: 0.045 }); tone(1174, 1160, 0.3, { type: 'square', g: 0.035 }); cars[0].body.localToWorld(v1.set(0.3, 1.9, 0)); for (let k = 0; k < 3; k++) puff(v1, { s0: 0.07, s1: 0.26, vy: 2.2, life: 0.8 }); } for (const p of riders) if (p.car === i) p.c.hop(0.22, 0.26); gogo.setMood('joy', 0.7); }
function tapPet(c) { c.hop(0.4, 0.32); c.flap(0.5); c.mood('joy'); c.peep && c.peep(0.4); quack(2, 1.5 / Math.sqrt(c.state.size)); }
function tapApple(pk) { const a = pk.a; C.name('apple', () => a.m.getWorldPosition(v4).setY(v4.y + 0.25), { by: 'apple' }); if (a.st === 'tree') { pk.pl.shake = Math.max(pk.pl.shake, 0.5); PL.orchard.drop1(pk.pl, a, 'ground'); } else { a.st = 'fall'; a.to = 'ground'; a.v.set(rand(-0.5, 0.5), 2.6, rand(-0.3, 0.5)); sfx.bounce(0.5); } }

// ───────────────────────── 놀이 ─────────────────────────
attach(R.node); view(); lay();
const play = {
  first: F1,
  step(dt) {
    R.t += dt; R.idle += dt; view();
    // 1) 간다: 닿은 곳은 천천히 지난다. 갈림길을 지나면 놓인 쪽으로 꺾인다
    const loc = sLoc(), slow = loc >= T.ZONE[0] && loc <= T.ZONE[1]; R.v += clamp(D.SPEED * (slow ? T.SLOW : 1) - R.v, -T.ACC * dt, T.ACC * dt);
    R.s += R.v * dt / Math.hypot(1, pdx(R.s)); if (R.swT > 0 && (R.swT -= dt) <= 0) commit();
    if (R.s >= R.node.S) pass(); R.x = px(R.s);
    if (!R.arrived && sLoc() >= T.ARRIVE) arrive();
    world.position.set(-R.x, 0, R.s); if (Math.abs(R.s - R.laid) > 1.5) lay();
    // 2) 갈림길이 보인다: 세상이 먼저 낸 일 — 고고가 외친다(부탁의 문턱을 넘었을 때만. 길은 그래도 놓인 대로 간다)
    const fd = forkDist(), sight = fd < D.FORK_SEE;
    if (sight && R.sawFork !== R.node.key) { R.sawFork = R.node.key; R.lookT = 0; const a = askOf(R.sw === 'left' ? 'right' : 'left'); if (a && R.kidFork !== R.node.key && (N2 ? fire2(a) : cue.fire(a, cueSt(a)))) gogo.setMood('talk', 0.6); }
    // 3) 선로의 것들
    const to = SIDE[R.swTo], pt = SIDE[R.sw]; W.levV += (T.SW.K * (to - W.lev) - T.SW.D * W.levV) * dt; W.lev += W.levV * dt; W.ptsV += (T.SW.K * 2 * (pt - W.pts) - T.SW.D * 1.6 * W.ptsV) * dt; W.pts += W.ptsV * dt;
    W.kick *= Math.exp(-7 * dt); W.jig *= Math.exp(-7 * dt); W.lit *= Math.exp(-3 * dt); drawSet(sets[R.setI], dt);
    { const old = sets[R.setI ^ 1]; for (const side of ['left', 'right']) for (const c of old.chev[side]) if (c.k > 0.001) { c.k *= Math.exp(-5 * dt); c.m.scale.setScalar(Math.max(0.001, c.k * 1.5)); } if (old.nd && old.arrow.scale.x > 0.5) old.arrow.scale.multiplyScalar(Math.exp(-2.2 * dt)); }      // 막 지난 갈림길: 갈매기 표가 꺼지고 화살이 작아진다(화면 아래로 올 때 크게 가리지 않게)
    { if (R.camT > 0) R.camT -= dt; const cx = R.swT > 0 || R.camT > 0 ? SIDE[R.swTo] * T.CAM_LEAN * (innerHeight > innerWidth ? 0.6 : 1) : 0; if (cx !== R.camX) { R.camX = cx; stage.focus(cx, T.CAM.AIM[1], R.hw); } }      // 놓은 쪽으로 화면이 살짝 쏠렸다 돌아온다
    // 4) 기차 · 손님 · 실린 사과
    placeCars(dt);
    for (const p of riders) { const c = cars[p.car]; p.slideV += (-60 * p.slide - 7 * p.slideV + c.rollV * 2.5) * dt; p.slide = clamp(p.slide + p.slideV * dt, -0.3, 0.3); c.body.localToWorld(v1.set(p.sx, T.SEAT_Y, p.slide)); p.c.state.pos.set(v1.x, 0, v1.z); p.c.state.y = v1.y; p.c.state.heading = 0.25 - c.yaw * 0.6 + p.slide; if (p.moodT > 0 && (p.moodT -= dt) <= 0) p.c.mood('idle'); p.c.update(dt); }
    for (const k of cargo) { k.hopV += (-140 * k.hop - 8 * k.hopV) * dt; k.hop += k.hopV * dt; cargoAt(k.car, k.i, k.m.position); k.m.position.y += Math.max(0, k.hop) * 0.5; k.m.rotation.set(0, k.i * 1.3, cars[k.car].roll * 2); }
    // 5) 숲: 닿는 곳마다의 일 · 솟아오르기
    for (const nd of nodes.values()) { const pl = nd.place; if (!pl) continue; pl.t += dt; if (pl.pop < 0.999) { pl.popV += (90 * (1 - pl.pop) - 12 * pl.popV) * dt; pl.pop += pl.popV * dt; pl.g.scale.y = Math.max(0.01, pl.pop); } const h = PL[pl.type]; if (h && h.step) h.step(pl, dt); }
    // 6) 김: 가는 만큼 칙칙폭폭
    R.chuff += R.v * dt; if (R.chuff >= T.CHUFF) { R.chuff -= T.CHUFF; cars[0].body.localToWorld(v1.set(...T.CHIMNEY)); if (!N2 || !N2.inTun) puff(v1, { s1: 0.34 + 0.1 * R.v / D.SPEED }); hiss(0.07, { g: 0.035, f: 800 + 300 * R.v / D.SPEED, q: 0.8 }); }
    for (const q of puffs) { if (q.life <= 0) continue; q.life -= dt; q.m.position.addScaledVector(q.v, dt); q.v.y *= Math.exp(-0.8 * dt); const u = 1 - q.life / q.max, k = lerp(q.s0, q.s1, Math.min(1, u * 2.2) ** 0.6) * sm((1 - u) / 0.35); q.m.scale.setScalar(Math.max(k, 0.001)); if (q.life <= 0) q.m.visible = false; }
    // 7) 휘청 → 웃음 · 젖음 → 털기 · 눈이 뱅글
    if (R.lurchT > 0 && (R.lurchT -= dt) <= 0) laugh();
    if (R.wetT >= 0) { const t0 = R.wetT; R.wetT += dt; if (R.wetT < T.FALL.SHAKE + 0.5 && Math.random() < dt * 26) fx.spark(C.head(v1).add(v2.set(rand(-0.3, 0.3), -0.2, rand(-0.2, 0.3))), '#bfe6ff', 1, 0.05, 0.5);
      if (t0 < T.FALL.SHAKE && R.wetT >= T.FALL.SHAKE) { gogo.act('shake'); gogo.setMood('joy', 1.4); C.say('dizzy'); fx.spark(C.head(v1), '#d8f1ff', 26, 0.35, 2.6); const pl = R.node.place; if (pl && pl.type === 'waterfall') { pl.bowTo = 1; pl.bowT = T.FALL.BOW_SEC; seen.add('waterfall'); sfx.spark(true); } for (const p of riders) { p.c.flap(0.8); p.c.mood('joy'); p.moodT = 1.5; } }
      if (R.wetT > T.FALL.SHAKE + 1.2) R.wetT = -1; }
    if (R.dizzyT > 0) { R.dizzyT -= dt; if (Math.random() < dt * 14) fx.spark(C.head(v1).add(v2.set(Math.cos(R.t * 7) * 0.45, 0.15, Math.sin(R.t * 7) * 0.45)), '#fff2a0', 1, 0.03, 0.2); if (R.dizzyT <= 0) { gogo.pose('sway', 0); gogo.setMood('joy', 1); } }
    // 8) 고고: 기관실에 타고 아이 쪽을 본다. 갈림길이 보이면 양쪽을 번갈아 보고, 고르면 그쪽을 가리킨다. 굽잇길에서는 바깥으로 쏠린다
    cars[0].body.localToWorld(v1.set(...T.CAB)); s.pos.x = v1.x; s.pos.z = v1.z; s.y = v1.y; s.target = null; s.faceTo = null;
    if (R.pointT > 0) R.pointT -= dt; if (R.upT > 0) R.upT -= dt; if (R.busyT > 0) R.busyT -= dt; if (R.wave > 0) R.wave -= dt; R.pointK += ((R.pointT > 0 ? 1 : 0) - R.pointK) * ex(12, dt);
    const looking = sight && fd > 0.5 && R.wave <= 0 && R.kidFork !== R.node.key && R.pointT <= 0 && !brain.busy && !cue.active && R.busyT <= 0 && R.wetT < 0 && R.dizzyT <= 0;
    let hTo = T.HEAD - cars[0].yaw * 0.5; if (R.pointT > 0.12) { hTo = R.pointSide * T.FWD; gogo.lookAt(branchAt(R.node, R.pointSide, 3.5, v2, 0.6)); }
    else if (looking) { R.lookT += dt; const sd = Math.floor(R.lookT / T.LOOK_SEC) % 2 ? 1 : -1; hTo = sd * T.LOOK; gogo.lookAt(branchAt(R.node, sd, 3.5, v2, 0.6)); }
    else if (R.upT > 0 && cars[2].lift > 0.2) gogo.lookAt(v2.set(cars[2].g.position.x, cars[2].lift + 2.2, cars[2].g.position.z));
    else if (!brain.busy || R.pointT > 0) gogo.lookAt(C.camera.position);
    s.heading += (hTo - s.heading) * ex(R.pointT > 0.12 ? 11 : looking ? 5 : 7, dt); R.gLean += (clamp(cars[0].roll * 3.2 + cars[0].lat * 0.4, -1, 1) - R.gLean) * ex(10, dt);
    // 가만두면: 손을 흔들거나 기적을 한 번(낱말 없음)
    if (R.idle > T.IDLE && !brain.busy && !cue.active && !sight && !C.first.F.on) { R.idle = 0; if (Math.random() < 0.5) { R.wave = 1.6; C.say('hm'); } else { tone(880, 870, 0.25, { type: 'square', g: 0.04 }); gogo.act('look'); } }
    if (N2) step2(dt);
  },
  after(dt) {
    // 뼈에 붙는 것: 바람에 눕는 더듬이 · 손 흔들기 · 가리키는 팔(동작 클립 pointLeft · pointRight 가 없을 때만 — 제 왼팔 = 앞을 보고 섰을 때 화면의 왼쪽) · 쏠리는 몸 · 모자
    const h = s.heading, wind = clamp(R.v / D.SPEED, 0, 1.4) * 24;
    for (const n of ['ant1_L', 'ant1_R', 'ant2_L', 'ant2_R']) gogo.nudge(n, Math.cos(h) * wind * (n[3] === '2' ? 0.7 : 1), 0, Math.sin(h) * wind * (n[3] === '2' ? 0.7 : 1));
    if (Math.abs(R.gLean) > 0.01) { gogo.nudge('hips', 0, 0, -R.gLean * 15 * Math.cos(h)); gogo.nudge('head', 0, 0, -R.gLean * 8 * Math.cos(h)); }
    const pk = R.pointK * (hasClip(R.pointSide < 0 ? 'pointLeft' : 'pointRight') ? 0 : 1);
    if (pk > 0.02) { const arm = R.pointSide < 0 ? 'L' : 'R', sg = R.pointSide < 0 ? 1 : -1; gogo.nudge('arm_' + arm, -8 * pk, 0, sg * (84 + Math.sin(R.t * 13) * 5) * pk); gogo.nudge('fore_' + arm, 0, 0, sg * 6 * pk); gogo.nudge('belly', 0, 0, sg * -5 * pk); gogo.nudge('head', 0, sg * 16 * pk, 0); }
    const wv = clamp(R.wave / 0.25, 0, 1) * (!s.act && pk < 0.05 ? 1 : 0); if (wv > 0.02) { gogo.nudge('arm_R', -25 * wv, 0, (-105 + Math.sin(R.t * 11) * 22) * wv); gogo.nudge('fore_R', 0, 0, Math.sin(R.t * 11 + 1) * 20 * wv); }
    gogo.root.updateMatrixWorld(true); hat.matrix.multiplyMatrices(headBone.matrixWorld, hatM); hat.matrixWorldNeedsUpdate = true;
  },
  onDown(e) {
    R.idle = 0; R.swiped = false; const pk = R.pk = pick(e.clientX, e.clientY);
    if (pk.kind === 'sign') tapSign(pk);
    else if (pk.kind === 'side') { kidPick(pk.side); const p = stage.worldOn(ground, e.clientX, e.clientY, v1); if (p) fx.spark(p.setY(0.2), '#fff6c8', 6, 0.12, 0.9); }
    else if (pk.kind === 'train') { cars[pk.i].bobV += 0.5; sfx.tick(); } else if (pk.kind === 'pet') pk.c.squash(0.25); else sfx.tick();
  },
  onMove(e) {                                                                          // 옆으로 쓸어도 그쪽 길(둘째 길 — 몰라도 된다)
    const dx = e.clientX - P.x0; if (R.swiped || !R.pk || Math.abs(dx) < Math.max(46, innerWidth * 0.06) || Math.abs(dx) < Math.abs(e.clientY - P.y0) * 1.2) return;
    R.swiped = true; const side = dx < 0 ? 'left' : 'right'; if (R.pk.kind !== 'side' || R.swTo !== side) kidPick(side); R.pk = { kind: 'swipe' };
  },
  onUp() {
    const pk = R.pk; R.pk = null; R.idle = 0; if (!pk || !C.isTap()) return;
    if (pk.kind === 'train') { takeOver(); tapTrain(pk.i); C.act(); } else if (pk.kind === 'pet') { tapPet(pk.c); C.act(); } else if (pk.kind === 'apple') { tapApple(pk); C.act(); }
    else if (pk.kind === 'cargo') { C.name('apple', () => v4.copy(pk.k.m.position).setY(pk.k.m.position.y + 0.3), { by: 'apple' }); pk.k.hopV += 5; sfx.bounce(0.5); C.act(); }
    else if (pk.kind === 'balloon') { PL.balloons.pop(pk.pl, pk.b); C.act(); }
  },
  spots: {
    left: () => F1side(-1), right: () => F1side(1), lever: () => toWorld(R.node, T.SW.STAND[0] + SIDE[R.swTo] * 0.5, 0.9, T.SW.STAND[2], new V3()), train: () => new V3(cars[0].g.position.x, 1.5, cars[0].g.position.z - 0.5), duck: () => v4.set(riders[0].c.state.pos.x, riders[0].c.state.y + 0.3, riders[0].c.state.pos.z).clone(),
    apple: () => { for (const nd of nodes.values()) if (nd.place && nd.place.type === 'orchard') { const a = nd.place.apples.find(k => k.st === 'tree'); if (a) return a.m.getWorldPosition(new V3()); } return new V3(0, 0, -5); },
  },
  cueSt,
  /** 다음 묶음이 쓸 수 있게: 부탁의 want 왼쪽 값(switch = 지금 선로가 놓인 쪽) · 가리킬 곳 · 몸짓 · 제 손으로 — cue 의 st 와 같은 꼴 */
  askSt: { read: k => k === 'switch' ? R.sw : undefined, at: (name, out) => branchAt(R.node, SIDE[name] || 1, T.RING_S, out), mime: (w, on) => { if (on && SIDE[w]) point(w, 1.6); }, self: a => cueSt(a).self() },
  auto: {
    left: () => kidPick('left'), right: () => kidPick('right'),
    /** fork = 다음 갈림길이 보일 때까지(이미 보이는 갈림길은 지나 보낸다) · forkNear = 다가오는 갈림길 바로 앞까지 · arrive = 다음 닿는 곳에 닿을 때까지 */
    until: async (a, b, tick) => {
      const k0 = R.node.key, n0 = R.arrivals, was = forkDist() < D.FORK_SEE;
      const ok = a === 'fork' ? () => forkDist() < D.FORK_SEE - 0.05 && (!was || R.node.key !== k0) : a === 'forkNear' ? () => forkDist() < T.NEAR - 0.1 : a === 'arrive' ? () => R.arrivals > n0 : null;
      if (!ok) { C.errors.push('until: 모르는 것 ' + a); return; }
      for (let i = 0; i < 3000; i++) { if (ok()) return; await tick(); } C.errors.push('until: ' + a + ' 가 오지 않는다');
    },
    /** 화면을 옆으로 쓴다(둘째 길 확인용): swipe:left | swipe:right — 진짜 손가락과 같은 길(캔버스의 포인터 일) */
    swipe: async (a, b, tick) => { const x0 = innerWidth * 0.5, y0 = innerHeight * 0.3, d = (a === 'left' ? -1 : 1) * innerWidth * 0.2, ev = (type, k) => C.canvas.dispatchEvent(new PointerEvent(type, { clientX: x0 + d * k, clientY: y0, pointerId: 1, bubbles: true })); ev('pointerdown', 0); for (let i = 1; i <= 8; i++) { ev('pointermove', i / 8); await tick(); } ev('pointerup', 1); },
  },
  summary: () => ({ switch: R.sw, swTo: R.swTo, to: R.type, node: R.node.key, path: R.path.join(''), s: +R.s.toFixed(1), fork: +forkDist().toFixed(1), speed: +R.v.toFixed(2), arrivals: R.arrivals, visits: R.visits, lift: +cars[2].lift.toFixed(2), cargo: cargo.length, kid: R.kid, nodes: nodes.size, ...(N2 ? { r2: sum2() } : {}) }),
};
function F1side(b) { const p = branchAt(R.node, b, T.RING_S, new V3(), 0.25); if (p.z < -11 || p.z > -2.2) p.set(b * 2.9, 0.25, -6.4); return p; }

// ───────────────────────── 2판: 그림 푯말 · 굴 · 그림 지도 · 새 낱말 · 새 부탁(판이 2 일 때만) ─────────────────────────
/** 그림 푯말 한 벌(왼쪽 · 오른쪽) — 두 벌을 번갈아 다가오는 갈림길에 세운다(지난 것은 줄어든다). */
function makePair() {
  const p = { nd: null, t: 0, old: 1, b: {} };
  for (const side of ['left', 'right']) {
    const g = new THREE.Group(), tilt = new THREE.Group(), post = N2.mk('post2', true), board = N2.mk('board'), icons = {};
    tilt.position.y = T2.SIGN.BOARD_Y; tilt.rotation.x = T2.SIGN.TILT; tilt.add(board); g.add(post, tilt);
    for (const [type, n] of Object.entries(T2.ICON)) { const ic = N2.mk(n); ic.visible = false; tilt.add(ic); icons[type] = ic; }
    g.scale.setScalar(0.001); p.b[side] = { side, g, tilt, icons, type: '', k: 0, kV: 0, kick: 0, on: 0 };
  }
  return p;
}
/** 다가오는 갈림길(R.node)에 푯말을 세운다: 왼쪽 · 오른쪽 길이 닿는 곳의 그림. */
function plantSigns() {
  N2.pi ^= 1; const p = N2.pairs[N2.pi], nd = R.node; p.nd = nd; p.t = 0; p.old = 1;
  T.NEXT[R.type].forEach((type, i) => { const side = i ? 'right' : 'left', b = p.b[side]; b.type = type; for (const [k, ic] of Object.entries(b.icons)) ic.visible = k === type; b.g.position.set(SIDE[side] * T2.SIGN.X, 0, T2.SIGN.Z); b.k = 0; b.kV = 0; b.kick = 0; nd.g.add(b.g); });
  N2.node = nd;
}
const curPair = () => N2.pairs[N2.pi];
/** 다가오는 갈림길의 그 쪽 그림 푯말 판 가운데(세계 자리). */
function signAt(b, out) { const p = curPair(); return toWorld(p.nd, b * T2.SIGN.X, T2.SIGN.BOARD_Y * T2.SIGN.S, T2.SIGN.Z, out); }
function signHit(x, y, u) {
  const p = curPair(); if (!p.nd || forkDist() > 13 || forkDist() < 0) return null;
  for (const side of ['left', 'right']) if (nearPx(signAt(SIDE[side], v4), x, y) < Math.max(T2.TAP, T2.SIGN.R * T2.SIGN.S * u)) return { kind: 'sign', side, type: p.b[side].type };
  return null;
}
/** 그림 푯말을 눌렀다: 통 튀고, 다리 · 굴 그림이면 그 이름 → 그쪽으로 선로를 놓는다(이름을 말했으면 "Turn!" 은 거른다 — 한꺼번에 세 마디가 되지 않게). */
function tapSign(pk) {
  const b = curPair().b[pk.side]; b.kick = 1; sfx.tick(); const w = T2.WORD[pk.type];
  if (w) { C.name(w, () => signAt(SIDE[pk.side], v4).setY(v4.y + 0.95 * T2.SIGN.S), { by: 'sign', gap: 0.6 }); N2.hush = true; }
  kidPick(pk.side); N2.hush = false;
}
/** 선로를 바꾸려고 눌렀다(아이든 고고든): 놓인 쪽과 다른 쪽이면 고고가 "Turn!" · 그쪽 푯말이 통. */
function turn2(side, by) {
  if (by === 'gogo') N2.gogoFork = R.node.key;
  const p = curPair(); if (p.nd === R.node) p.b[side].kick = 1;
  if (side !== R.swTo && !N2.hush) { C.shout('turn', null, { gap: T2.TURN_GAP }); N2.said.turn++; }
}
// 새 부탁(cue): 자료 R2.asks 의 문장 · 들어준 것으로 보는 때 = 그 길로 선로가 놓였다(switch = 그쪽)
const say2 = re => C.R2.asks.find(x => re.test(x));
/** 지금 다가오는 갈림길에서 그 부탁을 만든다(맞는 길이 없으면 null). k = 0 Bridge · 1 Tunnel · 2 Turn */
function ask2(k) {
  const nx = T.NEXT[R.type], other = R.sw === 'left' ? 'right' : 'left';
  const side = k === 2 ? other : (i => i < 0 ? null : (i ? 'right' : 'left'))(nx.indexOf(k ? 'woods' : 'bridge'));
  const say = say2([/^Bridge/, /^Tunnel/, /^Turn/][k]); if (!side || !say) return null;
  return { say, cue: '갈림길이 보인다', want: 'switch=' + side, words: [['bridge', 'tunnel', 'turn'][k]], side, r2: true };
}
const cueSt2 = a => ({ read: k => k === 'switch' ? R.sw : undefined, at: out => signAt(SIDE[a.side], out), mime: (w, on) => { R.mime = on ? a.side : null; if (on) { point(a.side, 1.6); curPair().b[a.side].kick = 1; } },
  self: () => brain.run(async tok => { gogo.setMood('fluster', 0.8); point(a.side, 1.0); await brain.wait(tok, 0.3); throwTo(a.side, 'gogo'); await brain.wait(tok, 0.5); }) });
/** 갈림길이 보인다: 1판의 부탁(a — Left · Right)과 2판의 부탁 가운데 사다리 칸이 낮은 쪽을 먼저(같으면 새 낱말). 조를 수 없으면 다음 것. */
function fire2(a) {
  const L = [0, 1, 2].map(ask2).filter(q => q && q.side !== R.sw);
  L.push(a); L.sort((p, q) => C.ladder.rung(p.words[0]) - C.ladder.rung(q.words[0]));
  for (const q of L) if (cue.fire(q, q.r2 ? cueSt2(q) : cueSt(q))) return true; return false;
}
/** 굴 언덕을 버섯 숲 조각에 얹는다(그 조각이 솟을 때 같이 솟는다). */
function addTunnel(pl) { const t = N2.mk('tunnel'); t.position.z = T2.TUN.Z; pl.g.add(t); pl.tun = t; pl.inT = false; }
// 그림 지도(DOM — 이 페이지 안의 요소. 글 · 수 없음 · 누르는 곳이 아니다)
const ICON_SVG = {
  home: '<path d="M-7 0 L0 -7 L7 0 Z" fill="#ef6b4a"/><rect x="-5" y="0" width="10" height="7" fill="#fdf3dc"/><rect x="-3.5" y="2" width="3" height="5" fill="#2e9aa6"/>',
  waterfall: '<path d="M-7 7 V-5 Q0 -9 7 -5 V7 H4 V-2 H-4 V7 Z" fill="#a9a49c"/><rect x="-3.2" y="-2" width="6.4" height="8" fill="#5cb8f2"/><path d="M-3 0 V5 M0 -1 V6 M3 0 V5" stroke="#d6f2ff" stroke-width="1"/><ellipse cx="0" cy="6.5" rx="5" ry="1.6" fill="#fff"/>',
  balloons: '<path d="M-3 3 L-1 9 M3 2 L1 9" stroke="#3b3848" stroke-width=".8"/><ellipse cx="-3" cy="-2" rx="4" ry="4.8" fill="#ff6b5e"/><ellipse cx="3.5" cy="-3" rx="3.6" ry="4.4" fill="#ffe45c"/>',
  orchard: '<circle cx="0" cy="1.5" r="6" fill="#e8402f"/><path d="M0 -4 L.6 -7" stroke="#8a5c38" stroke-width="1.4"/><ellipse cx="3" cy="-5.6" rx="2.8" ry="1.3" fill="#5cb357"/><circle cx="-2" cy="-.5" r="1.2" fill="#fff" opacity=".7"/>',
  bridge: '<rect x="-8" y="3" width="16" height="4" fill="#5cb8f2"/><path d="M-7 -1 Q0 4 7 -1" stroke="#b97c48" stroke-width="3.4" fill="none"/><path d="M-7 -5 V2 M7 -5 V2" stroke="#a9713f" stroke-width="1.6"/>',
  woods: '<path d="M-8 7 Q-8 -5 0 -5 Q8 -5 8 7 Z" fill="#7cc35a"/><path d="M-2.6 7 V2 Q0 -1 2.6 2 V7 Z" fill="#241f2c"/><rect x="-.6" y="-8" width="1.4" height="3" fill="#f6ecd8"/><path d="M-3.4 -7 Q0 -11 3.6 -7 Z" fill="#ef5a48"/>',
};
function makeMap() {
  const el = document.createElement('div'); el.id = 'map2';
  el.style.cssText = `position:fixed;z-index:4;right:${T2.MAP.RIGHT};top:${T2.MAP.TOP};width:${T2.MAP.W};pointer-events:none;filter:drop-shadow(0 3px 6px rgba(40,60,20,.25))`;
  const A = T2.MAP.AT, edges = []; for (const [a, two] of Object.entries(T.NEXT)) for (const b of two) if (a !== b && !edges.some(e => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a))) edges.push([a, b]);
  const ln = ([a, b]) => `<line data-e="${a}|${b}" x1="${A[a][0]}" y1="${A[a][1]}" x2="${A[b][0]}" y2="${A[b][1]}" stroke="#e8a62c" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="0.1 5.2" opacity="0"/>`;
  const spot = ([k, [x, y]]) => `<g data-p="${k}" transform="translate(${x} ${y})"><circle r="11.5" fill="#fffaf0" stroke="#d9c184" stroke-width="1.4"/><g class="ic" transform="scale(.95)">${ICON_SVG[k]}</g></g>`;
  el.innerHTML = `<svg viewBox="-2 -2 104 100" style="display:block;width:100%;height:auto"><rect x="-1" y="-1" width="102" height="98" rx="16" fill="#f7efd6" opacity=".9" stroke="#c9a96a" stroke-width="1.6"/>${edges.map(ln).join('')}${Object.entries(A).map(spot).join('')}<g id="map2here"><circle r="13.5" fill="none" stroke="#ffcf4a" stroke-width="2.6"/></g></svg>`;
  document.body.appendChild(el);
  return { el, edges, here: el.querySelector('#map2here'), spot: k => el.querySelector(`[data-p="${k}"]`), line: (a, b) => el.querySelector(`[data-e="${a}|${b}"]`) || el.querySelector(`[data-e="${b}|${a}"]`) };
}
/** 지도를 칠한다: 가 본 곳은 제 빛깔(처음 칠해질 때 통) · 아직이면 회색으로 옅게 · 지금 가는 곳에 금빛 고리 · 지나온 길은 금빛 점선. */
function paintMap(dt) {
  const M = N2.map; M.t = (M.t || 0) + dt;
  for (const k of Object.keys(T2.MAP.AT)) { const g = M.spot(k), on = !!R.visits[k], ic = g.querySelector('.ic'); if (g.dataset.on !== String(on)) { g.dataset.on = String(on); g.dataset.pop = on ? '1' : '0'; ic.style.filter = on ? '' : 'grayscale(1)'; ic.style.opacity = on ? '1' : '0.32'; g.querySelector('circle').setAttribute('fill', on ? '#ffffff' : '#fffaf0'); }
    let pop = +g.dataset.pop || 0; if (pop > 0) { pop = Math.max(0, pop - dt * 1.8); g.dataset.pop = pop.toFixed(3); } const sc = 1 + 0.45 * Math.sin(Math.PI * Math.min(1, (1 - pop) * 1.0)) * (pop > 0 ? 1 : 0);
    g.setAttribute('transform', `translate(${T2.MAP.AT[k][0]} ${T2.MAP.AT[k][1]}) scale(${sc.toFixed(3)})`); }
  for (const e of N2.trod) { const l = M.line(e[0], e[1]); if (l && l.getAttribute('opacity') !== '1') l.setAttribute('opacity', '1'); }
  const [x, y] = T2.MAP.AT[R.type] || T2.MAP.AT.home, k = 1 + 0.12 * Math.sin(M.t * 5); M.here.setAttribute('transform', `translate(${x} ${y}) scale(${k.toFixed(3)})`);
}
function step2(dt) {
  if (N2.node !== R.node) plantSigns();
  // 푯말: 통 솟는다 · 통통 · 놓인 쪽이 조금 크다 · 지난 갈림길의 것은 줄어든다
  const [K, D2] = T2.SIGN.POP;
  for (const [pi, p] of N2.pairs.entries()) { if (!p.nd) continue; const cur = pi === N2.pi; p.t += dt; if (!cur) p.old = Math.max(0, p.old - dt * T2.OLD);
    for (const b of Object.values(p.b)) { b.kV += (K * K * (1 - b.k) - 2 * D2 * b.kV) * dt; b.k += b.kV * dt; b.kick *= Math.exp(-6 * dt); b.on += ((cur && R.swTo === b.side ? 1 : 0) - b.on) * ex(8, dt);
      const s = T2.SIGN.S * Math.max(0.001, b.k) * (1 + (T2.SIGN.ON - 1) * b.on) * (cur ? 1 : p.old); b.g.scale.set(s * (1 + 0.1 * b.kick), s * (1 + 0.12 * b.kick * Math.sin(p.t * 30)), s);
      b.tilt.position.y = T2.SIGN.BOARD_Y + T2.SIGN.BOB * Math.sin(p.t * 3.2 + SIDE[b.side] * 1.3); b.tilt.rotation.z = 0.08 * b.kick * Math.sin(p.t * 24); b.g.visible = s > 0.002; } }
  // 굴: 버섯 숲 조각마다 · 기관차가 입구에 닿으면 "Tunnel!"(고른 길로 왔을 때만) · 소리는 늘
  for (const nd of nodes.values()) { const pl = nd.place; if (pl && pl.type === 'woods' && !pl.tun) addTunnel(pl); }
  const pl = R.node.place; N2.inTun = !!(pl && pl.tun && carZ(pl, 0) - T.CHIMNEY[0] < T2.TUN.IN + 0.1 && carZ(pl, 0) - T.CHIMNEY[0] > T2.TUN.OUT - 0.4);      // 굴뚝이 굴 안이면 김을 뿜지 않는다(언덕 위로 솟지 않게)
  if (pl && pl.tun && !pl.inT && carZ(pl, 0) <= T2.TUN.IN) { pl.inT = true; hiss(0.6, { g: 0.06, f: 500, q: 0.6 }); tone(220, 160, 0.4, { type: 'sine', g: 0.08 }); if (N2.chose) { C.shout('tunnel', () => toWorld(pl.nd, 0, T2.TUN.TOP, T2.TUN.IN, v4)); N2.said.tunnel++; gogo.setMood('wow', 1.2); } }
  if (pl && pl.type === 'bridge' && !pl.said2 && carZ(pl, 0) <= T.BRIDGE.Z0 + 0.3) { pl.said2 = true; if (N2.chose) { C.shout('bridge', () => toWorld(pl.nd, 0, 1.6, T.BRIDGE.Z0 - 1.2, v4)); N2.said.bridge++; } }
  // 지도: 닿을 때마다 칠한다
  if (R.arrivals !== N2.arr) { N2.arr = R.arrivals; if (N2.from && N2.from !== R.type) N2.trod.push([N2.from, R.type]); N2.from = R.type; }
  paintMap(dt);
}
const sum2 = () => ({ arrived: ['signs', 'map', 'tunnel'], signs: curPair().nd ? T.NEXT[R.type].join('|') : '', painted: Object.keys(R.visits).filter(k => R.visits[k]), trod: N2.trod.length, tunnels: [...nodes.values()].filter(nd => nd.place && nd.place.tun).length, turn: N2.said.turn, bridge: N2.said.bridge, tunnel: N2.said.tunnel });
if (C.round >= 2 && C.R2) {
  const q = (await new GLTFLoader().loadAsync(new URL('../../assets/fork_r2.glb?v=1', import.meta.url).href)).scene;
  N2 = { mk: (name, cast = false) => { const src = q.getObjectByName(name); if (!src) throw new Error('2판 모형에 없다: ' + name); const o = src.clone(); o.traverse(m => { if (m.isMesh) { m.castShadow = cast; m.receiveShadow = true; } }); return o; },
    pairs: [], pi: 1, node: null, chose: false, gogoFork: '', hush: false, said: { turn: 0, bridge: 0, tunnel: 0 }, trod: [], from: R.type, arr: R.arrivals, map: null };
  N2.pairs = [makePair(), makePair()]; N2.map = makeMap(); plantSigns(); paintMap(0);
  play.spots.signL = () => signAt(-1, new V3()); play.spots.signR = () => signAt(1, new V3());
  play.auto.cue2 = a => { const q2 = ask2(+a || 0); if (!q2) { C.errors.push('cue2: 이 갈림길에 맞는 길이 없다 ' + a); return; } cue.force(q2, cueSt2(q2)); };
}
stage.st.onResize = () => { R.viewKey = ''; };
C.start(play);
