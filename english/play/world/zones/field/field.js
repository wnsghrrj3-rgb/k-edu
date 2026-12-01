/* 농장 운동장 · B1 「폴짝! 달려!」(Jump · Run · Walk) — 몸으로 하는 놀이(새 구역 넷 설계 부록 B-B1 · 자료 data/zones.js 의 acts.B1).
 * 바람 부는 오전의 농장 울타리 길을 옆에서 본다. 고고는 화면 왼쪽 1/3 쯤 제자리에서 걷고 세상이 뒤로 흘러간다(engine/track.js). 토끼가 옆에서 같이 간다.
 * 손: 고고를 누르면 뛴다 "Jump!"(발이 떨어지는 순간) · 길 앞쪽을 누르면 거기(깃발)까지 달린다 "Run!" · 다 달리면 다시 걷는다 "Walk!"(들어갔을 때도 한 번). 누르고 있으면 계속 달린다.
 * 될까 말까: 낮은 울타리 · 웅덩이 · 굴러오는 건초 · 오리 가족이 차례로 다가온다. 안 뛰면 걸려서 데굴데굴 굴러 건초 더미에 꽂히거나 첨벙 빠진다 — 벌이 아니라 우스운 일이고 바로 일어나 간다.
 * 세상이 먼저 내는 부탁(cue): 걸릴 것이 다가오면 "Jump!" · 토끼가 앞서 달려 나가면 "Run!" · 달리는데 오리 가족이 앞에 가면 "Walk!".
 * 낱말 · 부탁 · 빠르기는 자료에서만 온다(C.shout('jump') · C.T.WALK …). 여기 T 는 자료에 없는 것(구도 · 자리 · 연출의 때)이다.
 * 고고의 상태는 R 하나(step 이 읽는다). 해 보이기(brain.run)는 R 을 바꾸는 단추만 누른다 — 끊겨도 막다른 상태가 남지 않는다.
 * 확인: ?auto=until:fence|puddle|ducks|hay · run · jump · walk (+ 공통 enter · tapRing · press:gogo|rabbit|road|back · cue:번호 · acts:수 · step:초) · ?nofirst · ?mute
 * 2판(학습설계 v1 · 자료 data/learn.js 의 acts.B1.r2 — 판이 2 일 때만 받고 · 만들고 · 돈다. 1판은 한 글자도 달라지지 않는다): 길에 실개울 징검돌 · 그루터기 의자 · 낮은 굴이 다가온다(tools/make_field_r2.py).
 *   들어가면 첫 화면에 셋이 「퐁」 솟아 와 있다(반짝 · 통통). 징검돌이 가까울 때 고고(또는 돌)를 누르면 한 발로 콩콩 건넌다 "Hop!"(첫 발이 뜰 때) — 안 누르면 첫 돌에서 휘청, 발이 물에 빠져 턴다(낱말 없음).
 *   그루터기를 누르면 고고가 걸어가 앉는다 "Sit!"(엉덩이가 닿는 순간) · 앉은 고고를 누르면 일어난다 "Stand!"(일어서는 순간) — 그대로 두면 한참 뒤 저 혼자 일어난다. 낮은 굴에는 토끼가 쏙 들어갔다 귀부터 내밀고 나온다.
 *   첫 손길(2판): 고고가 징검돌을 콩콩 건넌다 "Hop!" → 그루터기 앞에서 손바닥으로 가리키며 기다린다 → 빛 고리가 그루터기에 · 누르면 앉는다 "Sit!". (손을 쉬면 다음 해 보이기는 1판의 Run · Jump 와 번갈아)
 *   새 부탁은 쉴 때 조른다(play.asks2 + askSt — 문장은 자료 R2.asks): "Hop!"(고고가 징검돌 앞에서 기다린다 · did=hop) · "Sit!"(그루터기 앞에서 · pose=sit) · "Stand!"(앉아 있을 때만 · pose=stand). 확인 명령(2판): press:stump · press:stones */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createAct } from '../../engine/act.js?v=81';
import { createTrack } from '../../engine/track.js?v=1';
import { createCritter } from '../../engine/critter.js?v=81';
import { sfx, tone, hiss, chirp } from '../../engine/sound.js';
import { clamp } from '../../engine/stage.js';

// ───────────────────────── 수치(자료에 없는 것) ─────────────────────────
const T = {
  CAM: { TILT: 7, FOV: 30, MIN_DIST: 9, WIDE: { AIM: [2.0, 1.35, 0], HALF_W: 4.6 }, TALL: { AIM: [1.0, 1.75, 0], HALF_W: 2.6 } },   // 가로 · 세로 화면의 구도(고고는 x = 0 — 화면 왼쪽 1/3 쯤). 기차보다 가깝고 낮다
  SKY: ['#cdeedd', '#a9d98f', '#8fcd74'], HEMI: ['#f4ffe4', '#7fb85c', 0.62], SUN: { color: '#fff1cc', power: 2.6, pos: [-4.5, 9, 7], box: [-7, 9, 6.5, -5] }, EXPOSURE: 0.9,
  GOGO: 1.25,                                    // 고고의 몸 크기 — 걸음 클립이 자료의 빠르기(WALK 1.0 · RUN 2.6)에서 발이 미끄러지지 않으면서 너무 종종거리지 않게(「스스로 정한 것」)
  LEN: 8, AHEAD: 14, BEHIND: 10, HILLS: 40, CLOUDS: 46, HILLS_X: -14, CLOUDS_X: -22, CLOUDS_Z: -36,   // 땅 조각 길이 · 앞뒤로 놓는 거리 · 먼 언덕과 구름이 되풀이되는 길이(tools/make_field.py 와 맞춘다)
  G: 15, CROUCH: 0.1, LEAP: 1.9, ACCEL: 5, DECEL: 4.5,   // 뛰기: 떨어지는 세기 · 누르고 발이 떨어지기까지 · 뛰는 동안 앞으로 나아가는 가장 느린 빠르기 / 빠르기가 붙고 줄어드는 정도
  JUMP_CLIP: { jumpOver: [0.28, 0.70, 1.0], jump: [0.22, 0.60, 0.84] },   // 뛰기 클립의 때: 발이 떨어짐 · 내려앉음 · 끝(클립의 배속을 공중에 떠 있는 시간에 맞춘다)
  HIT: 0.22, CLEAR: { fence: 0.24, puddle: 0.1, hay: 0.42 },             // 걸리는 거리 · 그때 이만큼 떠 있으면 넘은 것
  FIRST_AT: 2.2, SEQ: ['fence', 'puddle', 'fence', 'hay', 'ducks', 'fence', 'puddle', 'hay'],   // 첫 울타리의 자리 · 그 뒤 차례(OBSTACLE_EVERY 마다)
  FENCE_YAW: 0.62, PILE_AT: 2.9, PILE_Z: -0.9, ROLL: 1.5, STUCK: 1.15, STUCK_Y: -0.24, SHY: 0.95,   // 울타리가 비스듬히 선 각 · 건초 더미(울타리 뒤 거리 · 깊이) · 구르는 초 · 꽂혀 있는 초 · 꽂힌 깊이 · 머쓱한 초
  PUDDLE: [0.25, 1.45, 1.55, 1.95, 2.8],        // 웅덩이: 토끼가 웃기 시작 · 고고가 몸을 턴다 · 토끼가 뛰어든다 · 토끼 첨벙 · 다시 간다(초)
  HAY_V: 1.3, HAY_R: 0.4, BOWLED: 2.3,          // 건초가 굴러오는 빠르기 · 반지름 · 건초에 치여 넘어져 있는 초
  DUCK_V: 0.4, DUCKS: [[0, 0.62], [0.5, 0.62], [1.0, 0.62], [1.65, 1.0]], DUCK_Z: 0.15, LINE_JOIN: 0.8, LINE_QUACK: 1.0, LINE_SEC: 3.4,   // 오리 가족: 빠르기 · [앞으로 떨어진 거리, 크기] · 줄에 붙는 거리 · 돌아보는 때 · 같이 걷는 초
  RABBIT: 1.15, RABBIT_Z: 0.85, LEAD: 1.3, CLOSE: 0.45, DASH_LEAD: 3.5, DASH_UP: 1.6, DASH_WAIT: 7, DASH_FIRST: 16, DASH_EVERY: 27, STARTLE: 0.8, RROLL: 0.9, HIDE: -1.05,   // 토끼: 크기 · 깊이 · 평소 앞선 거리 · 달리는 고고가 따라붙는 빠르기 · 앞서 달려 나가는 일
  RUN_MIN: 3, RUN_SELF: 6, RUN_DEMO: 4.5,       // 달리기: 가까운 데를 눌러도 이만큼은 달린다 · 고고가 제 손으로 · 해 보일 때 달리는 거리
  BARN_K: 1.25, BARN_Z: -4.4, VANE_Y: 3.05, REACH: 1.2, MILL_Z: -6.6, MILL_K: 1.2, TREE_Z: -3.3, LAUNDRY_Z: -2.6, SCN_EVERY: 7, BARN_FIRST: 6.9,   // 뒤의 것들(헛간 · 풍차 · 나무 · 빨랫줄)의 깊이와 사이 · 풍향계 높이 · 고고의 손끝 높이(몸 크기 1)
  BIG: { D: [0.8, 4.2], APEX: [1.25, 2.9] },    // 달리다 뛸 때 풍향계에 닿게 맞춰 줄 수 있는 범위(나아갈 거리 · 솟을 높이)
  SNIFF_AFTER: 13, SNIFF: 2.6, PUFF: 1.3, CUE_GAP: 10,   // 가만두면 꽃 냄새를 맡기까지 · 맡는 초 · 볼을 부풀리는 초 · 부탁 사이
  RING_R: 0.64, WIND: 1,
};
const HALF = Math.PI / 2;
// 2판의 수치(자료에 없는 것 — 판이 2 일 때만 쓴다)
const T2 = {
  BROOK0: 2.7, STUMP0: 5.7, FIRST_AT: 9.5, POP0: [0.35, 0.6, 0.85],      // 2판 첫 화면: 실개울 · 그루터기의 자리(길 위 거리) · 그 뒤 첫 걸릴 것 · 셋이 솟는 때(실개울 · 굴 · 그루터기)
  SEQ: ['fence', 'puddle', 'brook', 'hay', 'stump', 'ducks', 'fence', 'brook', 'puddle', 'stump', 'hay'],   // 2판 길의 차례(1판의 것 사이에 실개울 · 그루터기)
  STONES: [-0.5, 0, 0.5], BK: 1.2, HOP_START: 1.2, HOP_END: 1.2, HOP_D: 0.6, HOP_T: 0.5, HOP_H: 0.26, HOP_REACH: 5.5,   // 징검돌(실개울 가운데에서 — 모형 자리) · 실개울 크기(모형의 몇 배) · 이만큼 앞에서 뛰기 시작해 · 지나서 끝 · 한 발 · 한 번의 초(hopOne 클립과 같다) · 높이 · 누르면 받아 주는 거리
  WOB: [0.35, 0.9, 1.5], DID: 2.2,                                       // 안 누르면: 발이 빠짐 · 턴다 · 다시 간다(초) / 「방금 한 발로 건넜다」로 치는 초(부탁의 want)
  STUMP_Z: -0.5, K: 1.25, SEAT: 0.55, SEAT_DZ: 0.14, FRONT: 0.62, SIT_WALK: 2.0, SIT_REACH: 2.6, TURN: 0.25, SIT_DOWN: 0.42, STAND_UP: 0.42, STAND_SAY: 0.2, SIT_MAX: 9, SIT_HEAD: 0.25,   // 그루터기 깊이 · 크기(그루터기 · 굴 — 모형의 몇 배) · 앉는 면(make_field_r2.py 의 SEAT × K) · 앉은 고고의 깊이 · 그 앞에 서는 깊이 · 걸어가는 빠르기 · 누르면 바로 가는 거리 · 돌아서기 · 앉기(sit 클립의 down) · 일어서기 · "Stand!" · 저 혼자 일어나기까지 · 앉아서 보는 쪽
  BURROW: [-1.35, -1.05], BUR: [0.35, 1.3, 1.75, 2.15],                    // 굴(그루터기에서 길 위 거리 · 깊이) · 토끼: 들어감 · 귀만 · 튀어나옴 · 다시 감(초)
  SHOW_AT: 6.2, WAIT_BROOK: 1.55, WAIT_STUMP: 1.3, ASK_AT: [3.2, 3.6], DEMO_AT: [2.6, 5.4],   // 이 거리 안에 오면 솟는다 · 부탁 · 해 보이기 때 고고가 서서 기다리는 거리 · 부탁 때 없으면 놓는 거리 · 해 보이기 때 없으면 놓는 거리
  TAP: 0.6, RING_R: 0.55,                                                // 그루터기를 누를 곳의 반지름(길 1 = 화면의 그만큼) · 빛 고리
};

// ───────────────────────── 무대 ─────────────────────────
const C = await createAct('B1', { cam: { AIM: T.CAM.WIDE.AIM, TILT: T.CAM.TILT, FOV: T.CAM.FOV, HALF_W: T.CAM.WIDE.HALF_W, MIN_DIST: T.CAM.MIN_DIST }, sky: T.SKY, hemi: T.HEMI, sun: T.SUN, exposure: T.EXPOSURE,
  home: [0, 0, HALF], game: 'field-jump-run', cueGap: T.CUE_GAP, onEnd: () => {} });
const { stage, scene, camera, gogo, s, brain, fx, seen, P, cue, voice } = C, D = C.T, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const fit = () => { const v = innerWidth < innerHeight ? T.CAM.TALL : T.CAM.WIDE; stage.view({ AIM: v.AIM, HALF_W: v.HALF_W, TILT: T.CAM.TILT }, 5, true); };
stage.st.onResize = fit; fit();
s.size = s.sizeTo = T.GOGO;
const has = n => !!gogo.acts[n], rise = z => z > -2 ? 0 : 0.045 * (-z - 2) ** 1.45;

// ── 모형(tools/make_field.py)
const glb = await new GLTFLoader().loadAsync(new URL('../../assets/field.glb?v=1', import.meta.url).href), part = {};
for (const o of [...glb.scene.children]) { part[o.name] = o; o.traverse(m => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = false; } }); }
const wind = { t: { value: 0 }, k: { value: 1 } };
/** 바람 재질: 땅에서 높을수록 한쪽(-x)으로 쓸리고 잔떨림이 얹힌다(풀 · 꽃 · 밀 이삭). */
function windMat(src) {
  const m = src.clone(); m.onBeforeCompile = sh => { sh.uniforms.uT = wind.t; sh.uniforms.uK = wind.k;
    sh.vertexShader = 'uniform float uT;\nuniform float uK;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float wy = max(0.0, position.y - 0.02 - 0.045 * pow(max(0.0, -position.z - 2.0), 1.45));\n float wg = 0.65 + 0.35 * sin(uT * 1.1 + position.x * 0.5 + position.z * 0.3);\n transformed.x -= uK * wg * wy * (0.34 + 0.5 * wy) + 0.05 * wy * sin(uT * 6.0 + position.x * 5.0 + position.z * 3.0);'); };
  return m;
}
const grassMat = windMat(part.grassA.material); part.grassA.material = part.grassB.material = grassMat;
for (const k of ['tileA', 'tileB']) part[k].receiveShadow = true;
const tiles = [['tileA', 'grassA'], ['tileB', 'grassB']].map(([a, b]) => new THREE.Group().add(part[a], part[b]));
const flat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
// 먼 언덕 · 구름: 두 벌을 이어 놓고 간 거리만큼 민다(구름은 바람에 저 혼자도 흐른다)
const hills = [0, 1].map(j => { const h = part.hills.clone(); scene.add(h); return h; }), clouds = [0, 1].map(j => { const c = part.clouds.clone(); c.material = flat; scene.add(c); return c; });
// 바람에 날리는 잎(작은 조각 몇 장)
const leaves = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.05), new THREE.MeshBasicMaterial({ color: ['#f6f0c0', '#cfe98a', '#ffffff'][i % 3], side: THREE.DoubleSide })); scene.add(m); return { m, x: -4 + i * 1.6, y: 0.6 + (i * 0.37) % 2.4, z: -1.2 + (i * 0.71) % 3, v: 2.2 + (i % 4) * 0.5, ph: i * 1.7 }; });
// 2판(판이 2 일 때만 — 1판이면 null 이고 아래의 2판 것은 하나도 돌지 않는다)
let N2 = null;
if (C.round >= 2 && C.R2) {
  const q = {}; for (const o of (await new GLTFLoader().loadAsync(new URL('../../assets/field_r2.glb?v=1', import.meta.url).href)).scene.children) q[o.name] = o;
  const ask2 = (re, thing, want, need) => { const say = C.R2.asks.find(x => re.test(x)); return say ? { say, thing, want, need, words: [re.source.slice(1).toLowerCase()] } : null; };
  N2 = { q, seq: 0, pose: 'stand', did: '', didT: 0, wait: null, wantHop: null, wantSit: null, hop: null, sit: null, mime: null, ringOn: null, ringIs: null, headTo: null, walkV: 0, said: { hop: 0, sit: 0, stand: 0 },
    hopAsk: ask2(/^Hop/, 'stones', 'did=hop', 'calm'), sitAsk: ask2(/^Sit/, 'stump', 'pose=sit', 'calm'), standAsk: ask2(/^Stand/, 'gogo', 'pose=stand', 'pose=sit') };
}

// ───────────────────────── 길 · 뒤의 것들 ─────────────────────────
const R = { gait: 'walk', v: D.WALK, mode: 'go', t: 0, y: 0, vy: 0, air: false, crouch: -1, big: false, landT: 0, leapV: 0, vaneIt: null, pause: 0, hold: false, flag: null, wantRun: 0,
  z: 0, x: 0, head: HALF, mud: 0, mime: null, quiet: false, demo: false, entered: false, idle: 0, seq: 0, force: null, scnAt: 0, scnN: 0, dashAt: T.DASH_FIRST, look: 0, lookI: 0, line: null, pit: null, jumpClip: null, pileIt: null, ant: 0, clock: 0 };
const anim = { vanes: [], blades: [], cloths: [] }, OBS = ['fence', 'puddle', 'hay', 'ducks'];
const track = createTrack({ scene, origin: [0, 0, 0], axis: [1, 0, 0], LEN: T.LEN, tiles, AHEAD: T.AHEAD, BEHIND: T.BEHIND, every: D.OBSTACLE_EVERY, first: N2 ? T2.FIRST_AT : T.FIRST_AT, plan: (at, n) => { if (N2) return plan2(at); const k = R.force || T.SEQ[R.seq++ % T.SEQ.length]; R.force = null; obstacle(k, at); } });
const drop = (arr, x) => { const i = arr.indexOf(x); if (i >= 0) arr.splice(i, 1); };
/** 뒤의 것 하나를 길 옆에 세운다(헛간 · 풍차 · 나무 · 빨랫줄). */
function scenery(kind, at) {
  const g = new THREE.Group(), data = {}; let z = 0;
  if (kind === 'barn') { const v = part.vane.clone(); g.add(part.barn.clone(), v); g.scale.setScalar(T.BARN_K); z = T.BARN_Z; data.vane = { o: v, w: 0 }; anim.vanes.push(data.vane); }
  else if (kind === 'mill') { const b = part.blades.clone(); g.add(part.mill.clone(), b); g.scale.setScalar(T.MILL_K); z = T.MILL_Z; data.blade = b; anim.blades.push(b); }
  else if (kind === 'laundry') { g.add(part.laundry.clone()); data.cloths = [0, 1, 2, 3].map(i => { const c = part['cloth' + i].clone(); c.material = clothMat; g.add(c); return { o: c, a: 0, w: 0, ph: i * 1.3 + at }; }); anim.cloths.push(...data.cloths); z = T.LAUNDRY_Z; }
  else { g.add(part.tree.clone()); z = T.TREE_Z - (R.scnN % 2) * 1.5; g.scale.setScalar(1 + (R.scnN % 3) * 0.12); }
  return track.add(kind, at, g, { off: V(0, rise(z), z), ...data, onGone: it => { if (it.vane) drop(anim.vanes, it.vane); if (it.blade) drop(anim.blades, it.blade); if (it.cloths) for (const c of it.cloths) drop(anim.cloths, c); } });
}
const clothMat = part.cloth0.material.clone(); clothMat.side = THREE.DoubleSide;
function layScenery() { const SC = ['mill', 'laundry', 'barn', 'tree', 'mill', 'tree', 'barn', 'laundry']; while (track.x + T.AHEAD + 4 >= R.scnAt) { scenery(SC[R.scnN % SC.length], R.scnAt); R.scnN++; R.scnAt += T.SCN_EVERY; } }
// 첫 화면: 뒤에 나무, 고고 뒤에 빨랫줄, 오른쪽에 헛간, 멀리 풍차가 보인다
scenery('tree', -4.2); scenery('laundry', 1.9); scenery('barn', T.BARN_FIRST); scenery('mill', 12.6); R.scnN = 3; R.scnAt = 19;

// ── 걸릴 것들
const flagObj = part.flag.clone(); flagObj.scale.setScalar(1.25);
function obstacle(kind, at) {
  if (kind === 'fence') { const f = part.fence.clone(); f.rotation.y = T.FENCE_YAW; f.castShadow = true; const it = track.add('fence', at, f, { off: V(0, 0, 0.25), kick: 0, kickV: 0 }); it.pile = track.add('pile', at + T.PILE_AT, part.haypile.clone(), { off: V(0, 0, T.PILE_Z), sq: 0, sqV: 0 }); return it; }
  if (kind === 'puddle') { const p = part.puddle.clone(); p.receiveShadow = true; return track.add('puddle', at, p, { off: V(0, 0.005, 0.3) }); }
  if (kind === 'hay') { const h = part.hay.clone(); h.castShadow = true; return track.add('hay', at, h, { off: V(0, T.HAY_R, 0.2), vy: 0, rider: false, roll: 0 }); }
  if (kind === 'ducks') { for (const it of [...track.items]) if (it.kind === 'ducks') track.remove(it); for (const d of ducks) { d.root.visible = true; d.z = T.DUCK_Z; d.state.heading = HALF; d.setGait('walk'); d.side = 0; } return track.add('ducks', at, null, { phase: 'walk', t: 0, onGone: () => { for (const d of ducks) d.root.visible = false; } }); }
}
const obsAhead = (kinds = OBS) => { let best = null; for (const it of track.items) { if (it.done || !kinds.includes(it.kind)) continue; const d = track.dist(it); if (d >= -0.3 && (!best || d < track.dist(best))) best = it; } return best; };
function clearObstacles() { for (const it of [...track.items]) if ((OBS.includes(it.kind) && !it.done) || (it.kind === 'pile' && track.dist(it) > 0.5 && it !== R.pileIt)) track.remove(it); }

// ── 토끼 · 오리 가족
const rabbit = await createCritter(scene, 'rabbit', { size: T.RABBIT }), Rb = { mode: 'pace', lead: T.LEAD, z: T.RABBIT_Z, t: 0, roll: 0, raced: false, head: HALF, y: 0, hayIt: null, hopIn: 0 };
rabbit.place(Rb.lead, Rb.z, HALF); rabbit.setGait('walk');
const ducks = []; for (const [dx, size] of T.DUCKS) { const d = await createCritter(scene, 'duck', { size }); d.dx = dx; d.z = T.DUCK_Z; d.side = 0; d.root.visible = false; ducks.push(d); }
const vA = V(), vB = V(), vC = V(), planeZ = new THREE.Plane(V(0, 0, 1), 0);
const gogoMid = (out = vA) => out.set(s.pos.x, s.y + 0.62 * s.size, s.pos.z), feet = (out = vB) => out.set(s.pos.x, 0.05, s.pos.z);
const quack = (k = 1) => { tone(520 * k, 380 * k, 0.09, { type: 'sawtooth', g: 0.07 }); tone(480 * k, 340 * k, 0.11, { type: 'sawtooth', g: 0.07, at: 0.13 }); };
const dust = (p, n = 5) => fx.spark(p, '#e9d3a6', n, 0.12, 0.6, { life: [0.25, 0.5] });

// ───────────────────────── 고고가 하는 일(단추) ─────────────────────────
const going = () => R.mode === 'go' || R.mode === 'line';
/** 달린다(dist = 거기까지 · 없으면 누르고 있는 동안). "Run!" 은 걷다가 달리기 시작하는 순간에. */
function setRun(dist) {
  if (!going()) { R.wantRun = dist || T.RUN_MIN; return false; }
  if (R.mode === 'line') leaveLine(true);
  if (dist) { if (R.flag) track.remove(R.flag); R.flag = track.add('flag', track.x + dist, flagObj, { off: V(0, 0, 0.45), sway: 0 }); fx.spark(vC.set(dist, 0.3, 0.45), '#fff3b0', 6, 0.1, 0.8); }
  R.pause = 0; if (R.gait === 'run') return true;
  R.gait = 'run'; C.shout('run'); chirp('wow', 1); hiss(0.2, { g: 0.05, f: 700, q: 0.6 }); dust(feet(), 6); return true;
}
/** 다시 걷는다. "Walk!" 는 달리다 걷기 시작하는 순간에. */
function setWalk() { R.hold = false; R.wantRun = 0; if (R.flag) { track.remove(R.flag); R.flag = null; } if (R.gait !== 'run') return false; R.gait = 'walk'; if (s.act && s.act.name === 'run') s.act = null; C.shout('walk'); dust(feet(), 3); return true; }
/** 뛴다(웅크렸다가 CROUCH 초 뒤에 발이 떨어진다 — "Jump!" 는 그때). */
function jump() {
  if (!going() || R.air || R.crouch >= 0) { if (!going()) { R.ant = 1; chirp('hm', 1); } return false; }
  if (R.mode === 'line') leaveLine(false);
  R.pause = 0; R.crouch = 0; R.big = R.gait === 'run' && R.v > D.RUN * 0.7; R.jumpClip = has('jumpOver') ? 'jumpOver' : 'jump';
  const ph = T.JUMP_CLIP[R.jumpClip]; gogo.act(R.jumpClip, { hold: 4 }); gogo.acts[R.jumpClip].timeScale = ph[0] / T.CROUCH; s.sizeV -= 0.7; return true;
}
function liftOff() {
  R.crouch = -1; R.air = true; R.vy = D.JUMP_V * (R.big ? D.RUN_JUMP : 1); R.leapV = Math.max(R.v, T.LEAP); R.vaneIt = null;
  if (R.big) {                                                        // 달리다 뛰면 훨씬 멀리 높이 — 헛간이 다가와 있으면 풍향계에 닿게 맞춘다
    const it = track.ahead('barn', 2);
    if (it) { track.where(it, vA); vA.y += T.VANE_Y * T.BARN_K; const k = camera.position.z / (camera.position.z - vA.z), x0 = camera.position.x + (vA.x - camera.position.x) * k, y0 = camera.position.y + (vA.y - camera.position.y) * k, apex = y0 - T.REACH * s.size, dd = x0 / k;
      if (dd >= T.BIG.D[0] && dd <= T.BIG.D[1] && apex >= T.BIG.APEX[0] && apex <= T.BIG.APEX[1]) { R.vy = Math.sqrt(2 * T.G * apex); R.leapV = clamp(dd / (R.vy / T.G), 1.2, 6); R.v = R.leapV; R.vaneIt = it; } }
  }
  const ph = T.JUMP_CLIP[R.jumpClip]; gogo.acts[R.jumpClip].timeScale = (ph[1] - ph[0]) / (2 * R.vy / T.G);
  C.shout('jump', R.big ? () => vC.set(s.pos.x + 1.5, s.y + 0.9 * s.size, s.pos.z) : null); tone(300, 760, 0.16, { type: 'triangle', g: 0.14 }); dust(feet(), R.big ? 8 : 5); gogo.setMood(R.big ? 'wow' : 'joy', 0.7);
}
function land() {
  R.air = false; R.y = 0; R.vy = 0; s.sizeV -= R.big ? 2.2 : 1.5; R.landT = 0.25; dust(feet(), R.big ? 10 : 6); sfx.thud(R.big ? 1.2 : 0.7); if (R.big) stage.shake(0.035);
  const ph = T.JUMP_CLIP[R.jumpClip], a = gogo.acts[R.jumpClip]; if (s.act && s.act.name === R.jumpClip) { a.timeScale = 1.4; s.act.t = s.act.dur - (ph[2] - ph[1]) / 1.4; }
  R.big = false; R.vaneIt = null;
}
function leaveLine(scare) {
  const it = R.line; R.line = null; R.mode = 'go'; if (s.act && s.act.name === 'waddle') s.act = null; gogo.pose('sway', 0);
  if (it && !it.done) { it.done = true; it.phase = scare ? 'scatter' : 'aside'; it.t = 0; if (scare) { quack(1.2); for (const d of ducks) { d.flap(1); d.hop(0.4, 0.4); } } }
}

// ───────────────────────── 걸렸다 — 우스운 일 ─────────────────────────
function trip(it) {
  it.done = true; if (cue.now && cue.now.words[0] === 'jump') cue.end('late'); R.crouch = -1; R.air = false; R.y = 0; R.vy = 0; R.pause = 0; R.idle = Math.min(R.idle, 5);
  if (it.kind === 'fence') {                                          // 걸려서 데굴데굴 세 바퀴 → 건초 더미에 꽂힌다
    R.mode = 'tumble'; R.t = 0; R.pileIt = it.pile && !it.pile.gone ? it.pile : null; it.kickV = 9; gogo.act(has('tumbleRoll') ? 'tumbleRoll' : 'fall', { lock: true }); gogo.setMood('fluster', T.ROLL);
    sfx.thud(1); chirp('oops', 1); stage.shake(0.05); dust(feet(), 8);
  } else if (it.kind === 'puddle') {                                  // 첨벙 — 진흙투성이
    R.mode = 'puddle'; R.t = 0; R.pit = it; R.v = 0; R.mud = 1; gogo.act('slip', { lock: true }); gogo.setMood('wow', 1.2); sfx.splat(); chirp('oops', 1); splash(feet(), 16);
    Rb.mode = 'laugh'; Rb.t = 0;
  } else {                                                            // 굴러온 건초에 치여 벌렁
    R.mode = 'bowled'; R.t = 0; R.v = 0; it.vy = 4.2; gogo.act('fall', { lock: true }); gogo.setMood('dizzy', 1.6); sfx.thud(1.2); chirp('oops', 1); stage.shake(0.05); seen.add('hayBump');
  }
}
// 진흙 얼룩: 몸에 붙은 갈색 덩이 몇 개(웅덩이에 빠지면 커지고, 몸을 털면 떨어진다)
gogo.root.updateMatrixWorld(true);
const mudBlobs = [[0.0, 0.4, 0.3, 'belly'], [0.19, 0.58, 0.24, 'belly'], [-0.2, 0.5, 0.23, 'belly'], [0.28, 0.4, 0.04, 'belly'], [-0.28, 0.36, -0.04, 'belly'], [0.1, 0.78, 0.26, 'head'], [-0.15, 0.84, 0.2, 'head'], [0.0, 0.32, -0.3, 'belly']].map(([x, y, z, bone], i) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.055 + (i % 3) * 0.018, 8, 6), new THREE.MeshStandardMaterial({ color: '#6b4a2f', roughness: 0.6 })); m.position.set(x, y, z).multiplyScalar(s.size); m.scale.set(1, 1, 0.45); m.lookAt(0, y * s.size, 0); gogo.root.localToWorld(m.position);
  m.quaternion.premultiply(gogo.root.quaternion); scene.add(m); gogo.bones[bone].attach(m); m.userData.s = m.scale.clone(); m.visible = false; return m; });
const splash = (p, n) => { fx.spark(p, '#8cc6e6', n, 0.2, 1.7, { life: [0.4, 0.8] }); fx.spark(p, '#8a6444', Math.ceil(n * 0.6), 0.2, 1.4, { life: [0.4, 0.7] }); };
const hayBits = (p, n) => fx.spark(p, '#f2cf6b', n, 0.3, 1.6, { life: [0.5, 1.0] });

// ───────────────────────── 세상이 먼저 내는 부탁 ─────────────────────────
const ASK = { jump: C.A.asks.find(a => a.words[0] === 'jump'), run: C.A.asks.find(a => a.words[0] === 'run'), walk: C.A.asks.find(a => a.words[0] === 'walk') };
const cueSt = a => { const w = a.words[0]; return {
  read: k => k === 'air' ? (R.air ? 1 : 0) : k === 'gait' ? R.gait : undefined,
  at: out => { if (w === 'run') return out.set(Rb.lead, 0.5, Rb.z); const it = obsAhead(w === 'walk' ? ['ducks'] : ['fence', 'puddle', 'hay']); return it ? track.where(it, out).setY(0.4) : out.set(4, 0.4, 0); },
  mime: (word, on) => { R.mime = on ? word : null; },
  self: () => { if (w === 'jump') jump(); else if (w === 'run') setRun(T.RUN_SELF); else setWalk(); seen.add('self'); } }; };

// ───────────────────────── 매 장면 ─────────────────────────
gogo.on('step', () => { if (R.mode !== 'go' || R.air) return; if (R.gait === 'run') { tone(150, 90, 0.05, { g: 0.1 }); dust(feet(), 1); } else tone(120, 80, 0.04, { g: 0.05 }); });
function step(dt) {
  R.clock += dt; R.idle += dt; wind.t.value += dt; const gust = 0.75 + 0.3 * Math.sin(R.clock * 0.7) + 0.15 * Math.sin(R.clock * 1.9 + 1); wind.k.value = gust * T.WIND;
  if (!R.entered && R.clock > 0.25) { R.entered = true; C.shout('walk'); }                          // 들어갔을 때 한 번
  if ((R.windT = (R.windT || 2) - dt) <= 0) { R.windT = 3.5 + 2 * Math.sin(R.clock); hiss(1.1, { g: 0.025, f: 420, q: 0.5 }); }

  // ── 고고: 달리기의 끝 · 미뤄 둔 달리기 · 웅크림 · 공중
  if (going() && R.wantRun) { const d = R.wantRun; R.wantRun = 0; setRun(d); }
  if (R.flag && track.dist(R.flag) < 0.15) { fx.spark(track.where(R.flag, vA).setY(0.5), '#fff3b0', 8, 0.15, 1); sfx.ping(1); track.remove(R.flag); R.flag = null; }
  if (R.gait === 'run' && going() && !R.flag && !R.hold && !R.air && R.crouch < 0) setWalk();
  if (R.crouch >= 0 && (R.crouch += dt) >= T.CROUCH) liftOff();
  if (R.air) {
    const up = R.vy > 0; R.vy -= T.G * dt; R.y += R.vy * dt;
    if (up && R.vy <= 0 && R.vaneIt && !R.vaneIt.gone) { const vn = R.vaneIt.vane; vn.w = 26; track.where(R.vaneIt, vA); vA.y += T.VANE_Y * T.BARN_K; fx.spark(vA, '#ffe58a', 14, 0.25, 1.6); sfx.clink(); sfx.spark(true); seen.add('bigJump'); gogo.setMood('joy', 1.2); chirp('joy', 1); }
    if (R.y <= 0 && R.vy < 0) land();
  }
  if (R.landT > 0) R.landT -= dt;
  if (R.jumpClip && !R.air && R.crouch < 0 && R.landT <= 0 && !(s.act && s.act.name === R.jumpClip)) { gogo.acts[R.jumpClip].timeScale = 1; R.jumpClip = null; }

  // ── 걸려 넘어진 뒤의 차례(때는 R.t 로)
  let want = R.gait === 'run' ? D.RUN : D.WALK, zTo = 0, xTo = 0, yTo = null;
  if (R.mode === 'tumble') {
    R.t += dt; const left = Math.max(T.ROLL - R.t, 0.04), dp = R.pileIt && !R.pileIt.gone ? track.dist(R.pileIt) : 1.6 * left; R.v = clamp(dp / left, 0.2, 4.5); want = R.v; zTo = T.PILE_Z * clamp(R.t / T.ROLL, 0, 1);
    if (Math.floor(R.t / 0.5) !== Math.floor((R.t - dt) / 0.5)) { tone(110, 60, 0.09, { g: 0.2 }); dust(feet(), 3); }
    if (R.t >= T.ROLL) { R.mode = 'stuck'; R.t = 0; R.v = 0; s.act = null; seen.add('tumble'); if (R.pileIt) { R.pileIt.sqV = 5; hayBits(track.where(R.pileIt, vA).setY(0.8), 22); } sfx.whoosh(); sfx.thud(0.8); stage.shake(0.04); gogo.setMood('dizzy', T.STUCK); }
  } else if (R.mode === 'stuck') {                                    // 건초 더미에 꽂혔다 — 더듬이만 나온다
    R.t += dt; want = 0; R.v = 0; zTo = T.PILE_Z; yTo = T.STUCK_Y * s.size; xTo = R.pileIt && !R.pileIt.gone ? track.dist(R.pileIt) : 0; R.ant = 1;
    if (R.t >= T.STUCK) { R.mode = 'pop'; R.t = 0; R.vy = 5.2; R.y = yTo; if (R.pileIt) { R.pileIt.sqV = -4; hayBits(track.where(R.pileIt, vA).setY(1), 16); } tone(260, 620, 0.14, { type: 'triangle', g: 0.13 }); chirp('wow', 1); }
  } else if (R.mode === 'pop') {                                      // 쏙 빠져나와 머쓱하게 웃는다
    R.t += dt; want = 0; R.v = 0; R.vy -= T.G * dt; R.y += R.vy * dt; zTo = R.vy > 0 ? T.PILE_Z : 0; xTo = R.vy > 0 && R.pileIt && !R.pileIt.gone ? track.dist(R.pileIt) : 0;
    if (R.y <= 0 && R.vy < 0) { R.y = 0; R.vy = 0; R.mode = 'go'; R.pileIt = null; R.pause = T.SHY; s.sizeV -= 1.2; gogo.act('shake'); gogo.setMood('smile', 1.6); chirp('giggle', 1); hayBits(gogoMid(), 10); }
  } else if (R.mode === 'puddle') {
    const t0 = R.t; R.t += dt; want = 0; R.v = 0; xTo = R.pit && !R.pit.gone ? track.dist(R.pit) : 0; zTo = 0.2; const at = k => t0 < T.PUDDLE[k] && R.t >= T.PUDDLE[k];
    if (at(1)) { gogo.act('shake', { lock: true }); splash(gogoMid(), 14); sfx.fizz(); gogo.setMood('smile', 1.4); }
    if (R.t > T.PUDDLE[1] + 0.2) R.mud = Math.max(0.3, R.mud - dt * 1.0);
    if (R.t >= T.PUDDLE[4]) { R.mode = 'go'; R.pit = null; s.act = null; }
  } else if (R.mode === 'bowled') { R.t += dt; want = 0; R.v = 0; if (R.t >= T.BOWLED) { R.mode = 'go'; gogo.setMood('smile', 1.2); chirp('giggle', 1); } }
  else if (R.mode === 'sniff') {                                      // 가만두면 길가 꽃 냄새를 맡는다
    const t0 = R.t; R.t += dt; want = 0; zTo = 0.75; gogo.pose('lean', 1); if (t0 < 1.3 && R.t >= 1.3) { gogo.act('sneeze'); fx.spark(vA.set(0.3, 0.45, 1.7), '#ffe27a', 10, 0.15, 0.9, { up: true }); chirp('small', 1); }
    if (R.t >= T.SNIFF) { R.mode = 'go'; R.idle = 0; gogo.pose('lean', 0); }
  } else if (R.mode === 'line') {                                     // 오리 가족 맨 뒤에 붙어 오리 걸음
    const it = R.line; if (!it || it.gone) leaveLine(false); else { const t0 = it.t; it.t += dt; want = T.DUCK_V; xTo = 0; if (!s.act && has('waddle')) gogo.act('waddle'); if (!has('waddle')) gogo.pose('sway', 1);
      if (t0 < T.LINE_QUACK && it.t >= T.LINE_QUACK) { seen.add('duckLine'); quack(1); quack(1.5); for (const d of ducks) { d.state.heading = -HALF * 0.55; d.flap(0.8); d.hop(0.18, 0.3); d.mood('joy'); } gogo.setMood('joy', 1.2); }
      if (t0 < T.LINE_QUACK + 0.9 && it.t >= T.LINE_QUACK + 0.9) for (const d of ducks) d.state.heading = HALF;
      if (it.t >= T.LINE_SEC) leaveLine(false); }
  }
  if (N2 && (R.mode === 'hop' || R.mode === 'wobble' || R.mode === 'sit')) { const o = mode2(dt); want = o.want; zTo = o.zTo; xTo = o.xTo; yTo = o.yTo; }   // 2판: 한 발로 건너기 · 휘청 · 앉기
  if (R.mode === 'go') {
    if (R.pause > 0) { R.pause -= dt; want = 0; }
    if (R.air || R.crouch >= 0) want = Math.max(want, R.leapV || T.LEAP);
    if (R.air && R.vaneIt) want = R.v = R.leapV;
    if (R.mime === 'run') gogo.pose('lean', 0.7); else if (R.mime === 'walk') gogo.pose('sway', 0.8);
  }
  if (N2 && R.mode === 'go') want = wait2(want);                                                    // 2판: 징검돌 · 그루터기 앞에서 서서 기다린다(부탁 · 해 보이기)
  if (R.mode === 'go' || R.mode === 'line' || R.mode === 'sniff') R.v += clamp(want - R.v, -T.DECEL * dt, T.ACCEL * dt);
  track.advance(R.v * dt); track.tick(); layScenery();

  // ── 다가오는 것들
  for (const it of track.items) {
    const d = track.dist(it);
    if (it.kind === 'fence') { it.kickV += (-60 * it.kick - 7 * it.kickV) * dt; it.kick += it.kickV * dt; it.obj.rotation.z = -it.kick * 0.5; }
    else if (it.kind === 'pile') { it.sqV += (-80 * it.sq - 8 * it.sqV) * dt; it.sq += it.sqV * dt; it.obj.scale.set(1 + it.sq * 0.12, 1 - it.sq * 0.12, 1 + it.sq * 0.12); }
    else if (it.kind === 'flag') { it.obj.rotation.z = 0.12 * Math.sin(R.clock * 7) * wind.k.value - 0.1; }
    else if (it.kind === 'hay') {
      if (d < D.SEE_AHEAD) it.go = true; if (it.go) { it.s -= T.HAY_V * dt; it.roll += T.HAY_V / T.HAY_R * dt; } it.obj.rotation.z = it.roll; it.vy -= 12 * dt; it.off.y = Math.max(T.HAY_R, it.off.y + it.vy * dt); if (it.off.y <= T.HAY_R && it.vy < 0) it.vy = it.vy < -1.5 ? -it.vy * 0.35 : 0;
      if (!it.done && d < 5 && Rb.mode === 'pace') { Rb.mode = 'hide'; Rb.hayIt = it; rabbit.flap(0.5); rabbit.mood('wow'); }
      if (it.done && it.jumped && !it.rider && Rb.mode === 'hide' && d < Rb.lead + 0.35) { it.rider = true; Rb.mode = 'ride'; Rb.t = 0; seen.add('hayRoll'); rabbit.squash(0.3); rabbit.flap(1.2); chirp('wow', 1.7); sfx.bounce(0.8); gogo.setMood('joy', 1.2); }
    } else if (it.kind === 'ducks') ducksTick(it, d, dt);
    if (it.done || !OBS.includes(it.kind) || it.kind === 'ducks') continue;
    if (!it.cued && d < D.SEE_AHEAD && R.mode === 'go') { it.cued = true; cue.fire(ASK.jump, cueSt(ASK.jump)); }
    if (!it.rhop && Rb.mode !== 'hide' && Rb.mode !== 'ride' && d - Rb.lead < 0.5 + (it.kind === 'hay' ? 0.5 : 0) && d - Rb.lead > -0.3) { it.rhop = true; rabbit.hop(it.kind === 'hay' ? 0.8 : 0.55, 0.5); }
    if (d < T.HIT && going()) { if (R.y > T.CLEAR[it.kind] || (R.air && R.vy > 0)) { it.done = true; it.jumped = true; if (cue.now && cue.now.words[0] === 'jump') cue.end('late'); } else trip(it); }
    else if (d < T.HIT) it.done = true;
  }
  if (N2) items2(dt);

  // ── 가만두면: 두리번거리다 꽃 냄새를 맡는다 · 토끼가 앞서 달려 나가는 일
  const near = obsAhead(), nearD = near ? track.dist(near) : 99;
  if (R.mode === 'go' && R.gait === 'walk' && !R.air && R.crouch < 0 && R.pause <= 0 && R.idle > T.SNIFF_AFTER && nearD > 5.5 && Rb.mode === 'pace' && !brain.busy && !cue.active && !(N2 && (C.req.active || N2.wait))) { R.mode = 'sniff'; R.t = 0; gogo.setMood('smile', T.SNIFF); }
  if (track.x >= R.dashAt) { if (R.mode === 'go' && R.gait === 'walk' && Rb.mode === 'pace' && nearD > 4.5 && !R.demo) { R.dashAt += T.DASH_EVERY; rabbitDash(); } else R.dashAt += 2; }
  rabbitTick(dt);

  // ── 고고의 몸을 놓는다(제자리에서 걷고, 걸음 클립의 배속은 길의 빠르기에 맞춘다)
  const k = 1 - Math.exp(-7 * dt); R.z += (zTo - R.z) * k; R.x += (xTo - R.x) * (R.mode === 'go' ? k : 1 - Math.exp(-14 * dt)); if (yTo !== null) R.y += (yTo - R.y) * (1 - Math.exp(-16 * dt)); else if (!R.air && R.mode !== 'pop') R.y += (0 - R.y) * k;
  R.head += ((R.mode === 'sniff' ? HALF - 1.0 : N2 && N2.headTo !== null ? N2.headTo : HALF) - R.head) * k;
  s.pos.set(R.x, 0, R.z); s.y = R.y + (R.mime === 'jump' && !R.air ? Math.abs(Math.sin(R.clock * 9)) * 0.1 : 0) + (N2 && N2.mime === 'hop' && R.mode === 'go' ? Math.max(0, -Math.sin(R.clock * Math.PI * 2 / T2.HOP_T)) * 0.12 : 0); s.heading = R.head; s.target = null; s.faceTo = null;
  const moving = (R.mode === 'go' || R.mode === 'line') && !R.air;
  s.v = moving ? R.v * Math.exp(9 * Math.min(dt, 0.05)) : 0;
  if (N2 && N2.walkV) s.v = N2.walkV * Math.exp(9 * Math.min(dt, 0.05));                         // 2판: 그루터기로 걸어간다(길은 서 있다)
  if (R.mode === 'go' && R.gait === 'run' && !R.air && R.crouch < 0 && R.pause <= 0) {
    if (has('run')) { if (!s.act) gogo.act('run'); const i = gogo.info.run; gogo.acts.run.timeScale = i.stride ? R.v / (i.stride / i.dur * s.size) : R.v / D.RUN; } else { s.v = Math.min(s.v, 3 * 0.504 * s.size); }
    gogo.pose('lean', has('run') ? 0.25 : 1);
  } else { if (s.act && s.act.name === 'run') s.act = null; if (R.mode === 'go' && R.mime !== 'run') gogo.pose('lean', R.air && R.big ? 0.6 : 0); }
  if (R.mode === 'line' && has('waddle') && s.act && s.act.name === 'waddle') { const i = gogo.info.waddle; gogo.acts.waddle.timeScale = R.v / (i.stride / i.dur * s.size); }
  if (R.mode === 'go' && R.mime !== 'walk') gogo.pose('sway', 0);
  if (R.mud > 0 || mudBlobs[0].visible) { if (R.mode !== 'puddle') R.mud = Math.max(0, R.mud - dt * 0.3); gogo.tint('#5a3a1e', R.mud * 0.35); for (const m of mudBlobs) { m.visible = R.mud > 0.02; m.scale.copy(m.userData.s).multiplyScalar(clamp(R.mud * 1.3, 0, 1)); } }
  // 눈길: 걸을 때는 두리번거린다(앞 · 토끼 · 아이 · 뒤의 것) / 걸릴 것이 가까우면 그것을 본다
  if (!brain.busy && !cue.active && !(N2 && C.req.active)) { if ((R.look -= dt) <= 0) { R.look = 2.2 + (R.lookI % 3) * 0.6; R.lookI++; }
    const li = R.lookI % 4; if (near && nearD < 4 && R.mode === 'go') gogo.lookAt(track.where(near, vA).setY(0.4)); else if (Rb.lead > 2.4) gogo.lookAt(vA.set(Rb.lead, 0.5, Rb.z)); else if (li === 1) gogo.lookAt(vA.set(Rb.lead, 0.5, Rb.z)); else if (li === 2) gogo.lookAt(camera.position); else if (li === 3) gogo.lookAt(vA.set(4, 2.2, -4)); else gogo.lookAt(null); }

  // ── 바람: 풍차 · 풍향계 · 빨래 · 구름 · 잎
  for (const b of anim.blades) b.rotation.z += dt * (1.1 + 0.9 * gust);
  for (const v of anim.vanes) { v.w *= Math.exp(-1.6 * dt); v.o.rotation.y += v.w * dt; if (v.w < 1) { const a = v.o.rotation.y % (Math.PI * 2); v.o.rotation.y = a + (0.35 * Math.sin(R.clock * 2.3) * gust - a) * (1 - Math.exp(-3 * dt)); } }
  for (const c of anim.cloths) { const to = -(0.5 + 0.45 * Math.sin(R.clock * 2.6 + c.ph) + 0.12 * Math.sin(R.clock * 7 + c.ph * 2)) * gust; c.w += (40 * (to - c.a) - 6 * c.w) * dt; c.a += c.w * dt; c.o.rotation.z = c.a; }
  for (let j = 0; j < 2; j++) { hills[j].position.x = T.HILLS_X - (track.x % T.HILLS) + j * T.HILLS; clouds[j].position.set(T.CLOUDS_X - ((track.x * 0.6 + R.clock * 0.9) % T.CLOUDS) + j * T.CLOUDS, 0, T.CLOUDS_Z); }
  for (const l of leaves) { l.x -= (l.v * gust + R.v) * dt; if (l.x < -5) { l.x += 16; l.y = 0.5 + ((l.y * 7.3) % 2.6); } l.m.position.set(l.x, l.y + 0.25 * Math.sin(R.clock * 2 + l.ph), l.z); l.m.rotation.set(R.clock * 5 + l.ph, R.clock * 3, l.ph); }
}

/** 토끼가 앞서 달려 나간다(세상의 일) — "Run!" 을 조른다. */
function rabbitDash() { if (Rb.mode !== 'pace') return; Rb.mode = 'dash'; Rb.t = 0; Rb.puffed = false; rabbit.flap(0.5); chirp('giggle', 1.7); cue.fire(ASK.run, cueSt(ASK.run)); }
function rabbitTick(dt) {
  const st = rabbit.state, to = (x, rate) => { Rb.lead += clamp(x - Rb.lead, -rate * dt, rate * dt); }; Rb.t += dt; let gait = R.v > 0.15 ? (R.gait === 'run' && R.mode === 'go' ? 'run' : 'walk') : 'idle', head = HALF, zTo = T.RABBIT_Z, yTo = 0; Rb.roll = 0;
  const running = R.mode === 'go' && R.gait === 'run' && R.v > D.WALK * 1.3;
  if (R.gait !== 'run') Rb.raced = false;
  if (Rb.mode === 'pace') {
    if (running && !Rb.raced && !R.demo && Rb.lead > 0) { to(0, T.CLOSE); if (Rb.lead < 0.12) startle(); } else { const dk = track.ahead('ducks'), lead = dk && track.dist(dk) < 3.5 ? track.dist(dk) + 2.5 : T.LEAD; to(lead, Rb.lead < lead ? 1.1 : 0.7); }
    if (Rb.lead < T.LEAD - 0.3 && !running) gait = 'run';
  } else if (Rb.mode === 'dash') {                                    // 앞서 달려 나가 돌아보며 약 올린다
    if (running) { to(R.demo ? 1.15 : 0, 1.2); gait = 'run'; if (Rb.lead < 0.12) startle(); }
    else { to(T.DASH_LEAD, T.DASH_UP); gait = Rb.lead < T.DASH_LEAD - 0.1 ? 'run' : 'walk'; if (Rb.lead > T.DASH_LEAD - 0.2) { head = -HALF * 0.7; if (Math.floor(Rb.t / 0.9) !== Math.floor((Rb.t - dt) / 0.9)) { rabbit.hop(0.25, 0.3); rabbit.flap(0.4); } }
      if (!Rb.puffed && Rb.lead > 2.6 && R.mode === 'go' && !R.air && R.crouch < 0) { Rb.puffed = true; const ob = obsAhead(); if (!ob || track.dist(ob) > 4) { R.pause = T.PUFF; gogo.act('puff'); } gogo.setMood('pout', 1.6); chirp('hm', 1); }     // 토끼가 앞서면 볼을 부풀린다
      if (Rb.t > T.DASH_WAIT) { Rb.mode = 'pace'; if (cue.now === ASK.run) cue.end('late'); } }
  } else if (Rb.mode === 'startle') {                                 // 따라잡혔다 — 귀를 접고 더 빨리 달리다
    Rb.lead += 2.3 * dt; gait = 'run'; if (Rb.t >= T.STARTLE) { Rb.mode = 'roll'; Rb.t = 0; seen.add('race'); rabbit.squash(0.35); sfx.bounce(0.7); chirp('oops', 1.7); gogo.setMood('joy', 1.4); chirp('giggle', 1); }
  } else if (Rb.mode === 'roll') {                                    // 제 발에 걸려 데굴데굴
    const u = clamp(Rb.t / T.RROLL, 0, 1); Rb.lead += (1.6 * (1 - u) - R.v) * dt; Rb.roll = u * Math.PI * 4; gait = 'idle'; yTo = 0.12 * Math.abs(Math.sin(u * Math.PI * 4));
    if (Math.floor(Rb.t / 0.3) !== Math.floor((Rb.t - dt) / 0.3)) dust(vA.set(Rb.lead, 0.1, Rb.z), 3);
    if (u >= 1) { Rb.mode = 'dizzy'; Rb.t = 0; rabbit.squash(0.3); rabbit.mood('wow'); }
  } else if (Rb.mode === 'dizzy') { Rb.lead -= R.v * dt; gait = 'idle'; if (Rb.t > 0.7 || Rb.lead < -3) { Rb.mode = 'pace'; Rb.raced = true; rabbit.flap(0.6); rabbit.mood('idle'); } }
  else if (Rb.mode === 'laugh') {                                     // 웅덩이에 빠진 고고를 보고 깔깔 웃다가 저도 빠진다
    const px = R.pit && !R.pit.gone ? track.dist(R.pit) : 0, t0 = Rb.t - dt; gait = 'idle';
    if (Rb.t < T.PUDDLE[2]) { to(px + 0.95, 1.6); head = -HALF; if (Rb.t > T.PUDDLE[0] && Math.floor(Rb.t / 0.32) !== Math.floor(t0 / 0.32)) { rabbit.hop(0.22, 0.26); rabbit.flap(0.3); chirp('giggle', 1.8); } }
    else { head = -HALF; zTo = 0.45; to(px + 0.42, 2.2); if (t0 < T.PUDDLE[2]) rabbit.hop(0.5, T.PUDDLE[3] - T.PUDDLE[2]);
      if (t0 < T.PUDDLE[3] && Rb.t >= T.PUDDLE[3]) { seen.add('puddle'); rabbit.squash(0.5); rabbit.mood('wow'); splash(vA.set(Rb.lead, 0.1, 0.45), 14); sfx.splat(); chirp('oops', 1.8); gogo.setMood('joy', 1); chirp('giggle', 1); }
      if (Rb.t >= T.PUDDLE[3]) yTo = -0.06;
      if (R.mode !== 'puddle') { Rb.mode = 'pace'; rabbit.flap(0.8); rabbit.mood('idle'); } }
  } else if (Rb.mode === 'hide') {                                    // 건초가 굴러오면 고고 뒤로 숨는다
    to(T.HIDE, 2.4); gait = R.v > 0.15 ? 'run' : 'idle'; if (!Rb.hayIt || Rb.hayIt.gone || (Rb.hayIt.done && !Rb.hayIt.jumped) || track.dist(Rb.hayIt) < T.HIDE - 0.6) { if (Rb.hayIt && !Rb.hayIt.gone && !Rb.hayIt.jumped) rabbit.hop(0.8, 0.5); Rb.mode = 'pace'; Rb.hayIt = null; rabbit.mood('idle'); }
  } else if (Rb.mode === 'ride') {                                    // 건초에 실려 굴러가며 그 위에서 통통 뛴다
    const it = Rb.hayIt; gait = 'idle'; if (!it || it.gone || track.dist(it) < -5.5) { Rb.mode = 'pace'; Rb.hayIt = null; Rb.lead = -4.5; rabbit.mood('idle'); } else { Rb.lead = track.dist(it); zTo = it.off.z; Rb.z = zTo; yTo = it.off.y + T.HAY_R - 0.04; Rb.y = yTo; head = HALF; if (!st.air && st.hopT < 0) { rabbit.hop(0.42, 0.34); if (Rb.lead > -3) sfx.bounce(0.5); } }
  } else if (Rb.mode === 'burrow' || Rb.mode === 'perch') { const o = rabbit2(dt); gait = o.gait; head = o.head; zTo = o.zTo; yTo = o.yTo; }   // 2판: 굴에 들어갔다 나온다 · 앉은 고고 옆에 앉는다
  Rb.z += (zTo - Rb.z) * (1 - Math.exp(-6 * dt)); Rb.y += (yTo - Rb.y) * (1 - Math.exp(-14 * dt)); Rb.head += (head - Rb.head) * (1 - Math.exp(-10 * dt));
  st.pos.set(Rb.lead, 0, Rb.z); st.y = Rb.y; st.heading = Rb.head; rabbit.setGait(gait); rabbit.update(dt);
  if (Rb.roll) { rabbit.root.quaternion.setFromAxisAngle(vC.set(0, 0, 1), -Rb.roll).multiply(qYaw); rabbit.root.position.y += 0.26 * st.size * (1 - Math.cos(Rb.roll)); }
}
const qYaw = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), HALF);
function startle() { Rb.mode = 'startle'; Rb.t = 0; rabbit.flap(1.0); rabbit.squash(0.3); rabbit.mood('wow'); rabbit.hop(0.3, 0.25); chirp('wow', 1.8); if (cue.now === ASK.run) cue.end('late'); }

/** 오리 가족: 줄지어 뒤뚱뒤뚱 간다. 걷는 고고가 뒤에 붙으면 같이 걷고(duckLine), 달려들면 놀라 흩어진다. */
function ducksTick(it, d, dt) {
  if (it.phase === 'walk') { const go = d < D.SEE_AHEAD; if (go) it.s += T.DUCK_V * dt; for (const k of ducks) k.setGait(go ? 'walk' : 'idle');
    if (!it.cued && d < D.SEE_AHEAD && R.mode === 'go' && R.gait === 'run') it.cued = cue.fire(ASK.walk, cueSt(ASK.walk));
    if (d < T.LINE_JOIN && R.mode === 'go' && !R.air && R.crouch < 0) { if (R.gait === 'walk') { R.mode = 'line'; R.line = it; it.t = 0; R.pause = 0; } else { it.done = true; it.phase = 'scatter'; it.t = 0; quack(1.2); quack(1.6); seen.add('duckScatter'); gogo.setMood('fluster', 1); chirp('oops', 1); if (cue.now === ASK.walk) cue.end('late'); for (const k of ducks) { k.flap(1.2); k.hop(0.5, 0.45); k.mood('wow'); } } }
    else if (d < -0.4 && !it.done) { it.done = true; it.phase = 'aside'; it.t = 0; }
  } else { it.t += dt; if (R.line === it) return; }
  ducks.forEach((k, i) => {
    const side = it.phase === 'walk' ? 0 : it.phase === 'scatter' ? (i % 2 ? 1.05 : -0.6) : 1.0; k.side += (side - k.side) * (1 - Math.exp(-(it.phase === 'scatter' ? 7 : 2.5) * dt));
    const moving = Math.abs(side - k.side) > 0.08; if (it.phase !== 'walk') k.setGait(moving ? (it.phase === 'scatter' ? 'run' : 'walk') : 'idle'); if (it.phase !== 'walk' && !moving) { k.state.heading += (0.5 - k.state.heading) * (1 - Math.exp(-5 * dt)); if (Math.floor(it.t / 1.3 + i * 0.3) !== Math.floor((it.t - dt) / 1.3 + i * 0.3)) k.flap(0.5); }
    k.state.pos.set(d + k.dx, 0, T.DUCK_Z + k.side); k.update(dt);
  });
}

// ───────────────────────── 손 ─────────────────────────
const px = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function onDown(e) {
  const p = { x: e.clientX, y: e.clientY }, unit = px(stage.screenOf(vA.set(0, 0, 0)), stage.screenOf(vB.set(1, 0, 0))); R.idle = 0;
  if (R.demo) { brain.stop(); R.demo = false; }
  if (R.mode === 'sniff') { R.mode = 'go'; gogo.pose('lean', 0); }
  if (N2 && down2(p, unit)) return;                                                                                                  // 2판: 그루터기 · 징검돌 · 앉은 고고
  if (px(p, stage.screenOf(gogoMid())) < 0.72 * s.size * unit) { jump(); C.act(); return; }                                   // 고고 → 뛴다
  if (px(p, stage.screenOf(rabbit.head(vA).setY(rabbit.state.y + 0.4))) < 0.5 * unit) { C.name('rabbit', () => rabbit.head(vB)); rabbit.hop(0.4, 0.35); rabbit.flap(0.7); rabbit.mood('joy'); chirp('giggle', 1.7); C.act(); return; }
  for (const k of ducks) if (k.root.visible && px(p, stage.screenOf(k.head(vA).setY(0.3 * k.state.size))) < 0.4 * unit) { k.hop(0.3, 0.3); k.flap(0.7); quack(1 / k.state.size ** 0.5); return; }
  const w = stage.worldOn(planeZ, p.x, p.y, vA);
  if (w && w.x > 0.7) { R.hold = true; setRun(Math.max(w.x, T.RUN_MIN)); C.act(); }                                             // 길 앞쪽 → 거기까지 달린다
  else { gogo.lookAt(vB.set(-3, 1, 0)); chirp('hm', 1); dust(vB.set(w ? Math.max(w.x, -3) : -1, 0.1, 0.3), 3); }
}
function onUp() { R.hold = false; }

// ───────────────────────── 첫 손길 ─────────────────────────
const F = { ok: false };
const first = {
  /** 토끼가 울타리를 폴짝 넘는다 → 고고가 따라 넘는다 "Jump!" → 토끼가 앞서 달려 나간다 → 고고가 달린다 "Run!" → 다시 걸으며 아이를 본다. (짝수 번째는 달리기부터) */
  show(n) {
    F.ok = false; if (R.quiet) { F.ok = true; return; }
    if (N2 && show2(n)) return;                                       // 2판: 새 것(징검돌 → 그루터기)을 먼저 해 보인다
    brain.run(async tok => {
      R.demo = true; const near = () => { const it = obsAhead(['fence', 'puddle', 'hay']); return it && track.dist(it) < (T.CROUCH + 0.3) * (Math.max(R.v, T.LEAP) + (it.kind === 'hay' ? T.HAY_V : 0)); };
      const doJump = async () => { await brain.until(tok, () => going() && !R.air && (near() || !obsAhead(['fence', 'puddle', 'hay']) || track.dist(obsAhead(['fence', 'puddle', 'hay'])) > 5), 9); if (going()) jump(); await brain.until(tok, () => R.air, 0.6); await brain.until(tok, () => !R.air, 2); };
      const doRun = async () => { await brain.until(tok, going, 6); if (Rb.mode === 'pace') { Rb.mode = 'dash'; Rb.t = 0; Rb.puffed = true; rabbit.flap(0.5); } await brain.wait(tok, 0.55); setRun(T.RUN_DEMO); };
      if (n % 2 === 0) { await doJump(); F.ok = true; await brain.wait(tok, 0.5); await doRun(); } else { await doRun(); await brain.wait(tok, 0.9); await doJump(); F.ok = true; }
      await brain.until(tok, () => R.gait === 'walk' && going(), 6); gogo.lookAt(camera.position); R.demo = false; await brain.wait(tok, 0.6);
    });
  },
  ready: () => F.ok, ring: () => (N2 && ring2()) || (going() || R.mode === 'sniff' ? gogoMid(vC) : null), r: () => N2 && N2.ringIs === 'stump' ? T2.RING_R : T.RING_R * s.size,
};

// ───────────────────────── 자동 확인 ─────────────────────────
function tidy() { R.quiet = true; if (R.demo) { brain.stop(); R.demo = false; } R.dashAt = Math.max(R.dashAt, track.x + 60); if (R.mode === 'sniff') R.mode = 'go'; R.idle = 0; }
const arrived = it => it.kind === 'ducks' ? track.dist(it) < 1.5 : track.dist(it) < (T.CROUCH + 0.3) * (Math.max(R.v, T.LEAP) + (it.kind === 'hay' ? T.HAY_V : 0));
const auto = {
  /** 다음에 올 것을 그것으로 정하고 다가올 때까지 흘린다(그 뒤 아무것도 안 하면 걸린다). */
  until: async (a, b, tick) => {
    tidy(); if (!OBS.includes(a)) { C.errors.push('until: 모르는 것 ' + a); return; }
    const cur = obsAhead(); if (!cur || cur.kind !== a) { clearObstacles(); R.force = a; track.planAt(track.x + 7.5); }
    for (let i = 0; i < 3000; i++) { const it = obsAhead([a]); if (it && arrived(it)) return; await tick(); }
    C.errors.push('until: ' + a + ' 가 오지 않는다');
  },
  run: () => { tidy(); const it = obsAhead(); if (it && track.dist(it) < 12) { clearObstacles(); track.planAt(track.x + 12); } R.hold = true; setRun(0); C.act(); },
  jump: () => { tidy(); jump(); C.act(); },
  walk: () => { tidy(); setWalk(); C.act(); },
};
const play = { first, step, onDown, onUp, cueSt, auto,
  after() { if (R.ant > 0.01 || (R.gait === 'run' && R.mode === 'go')) { const a = R.mode === 'stuck' ? 24 * Math.sin(R.clock * 17) : -30 * clamp(R.v / D.RUN, 0, 1); for (const n of ['L', 'R']) { gogo.nudge('ant1_' + n, a, 0, R.mode === 'stuck' ? 14 * Math.cos(R.clock * 13) : 0); gogo.nudge('ant2_' + n, a * 0.8); } R.ant *= 0.9; } },   // 달리면 더듬이가 뒤로 눕는다 · 꽂히면 더듬이만 파닥인다
  spots: { gogo: () => gogoMid(V()), rabbit: () => rabbit.head(V()).setY(rabbit.state.y + 0.4), road: () => V(4.2, 0.05, 0.3), back: () => V(-1.6, 0.05, 0.3) },
  summary: () => ({ gait: R.gait, air: R.air ? 1 : 0, mode: R.mode, v: +R.v.toFixed(2), rabbit: Rb.mode + '@' + Rb.lead.toFixed(1), track: track.summary(), ...(N2 ? { r2: sum2() } : {}) }),
};

// ───────────────────────── 2판(판이 2 일 때만 부른다) ─────────────────────────
const w2a = V(), w2b = V();
const brookAhead = () => { let best = null; for (const it of track.items) { if (it.kind !== 'brook' || it.done) continue; const d = track.dist(it); if (d >= -0.5 && (!best || d < track.dist(best))) best = it; } return best; };
const stumpAhead = () => { let best = null; for (const it of track.items) { if (it.kind !== 'stump' || it.used || !it.popped) continue; const d = track.dist(it); if (d >= -0.3 && (!best || d < track.dist(best))) best = it; } return best; };
const stumpTop = (it, out) => track.where(it, out).setY(T2.SEAT + 0.04);
/** 그 물건을 눌렀나(그루터기 = 앉는 면 가운데 · 실개울 = 물 가운데). */
function hit2(p, it, unit) { const q = stage.screenOf(it.kind === 'stump' ? track.where(it, w2b).setY(T2.SEAT * 0.6) : track.where(it, w2b).setY(0.06)); return px(p, q) < Math.max(34, (it.kind === 'stump' ? T2.TAP : 0.9) * unit); }
/** 길에 2판의 것을 놓는다 — 실개울(징검돌 셋) · 그루터기(+ 그 앞의 낮은 굴). 처음에는 납작하게 숨어 있다가 다가오면(또는 popAt 에) 「퐁」 솟는다. */
function add2(kind, at, popAt = null) {
  const base = (k = T2.K) => ({ r2: true, k, g: 0, gv: 0, popped: false, sq: 0, sqV: 0 }), hush = o => { o.traverse(m => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = true; } }); o.scale.setScalar(0.001); return o; };
  if (kind === 'brook') { const g = new THREE.Group(); g.add(N2.q.brook.clone()); T2.STONES.forEach((x, i) => { const o = N2.q['stone' + i].clone(); o.position.set(x, 0, 0); g.add(o); }); return track.add('brook', at, hush(g), { ...base(T2.BK), popAt, off: V(0, 0.004, 0) }); }
  const it = track.add('stump', at, hush(N2.q.stump.clone()), { ...base(), popAt: popAt === null ? null : popAt, off: V(0, 0, T2.STUMP_Z) });
  it.burrow = track.add('burrow', at + T2.BURROW[0], hush(N2.q.burrow.clone()), { ...base(), popAt: popAt === null ? null : popAt - 0.25, off: V(0, 0, T2.BURROW[1]) });
  return it;
}
function plan2(at) { const k = R.force || T2.SEQ[N2.seq++ % T2.SEQ.length]; R.force = null; if (k === 'brook' || k === 'stump') add2(k, at); else obstacle(k, at); }
/** 앞의 L 안을 비운다(걸릴 것 · 아직 안 쓴 2판의 것) — 해 보이기 · 부탁이 제 것을 놓기 전에. */
function clearAhead(L) {
  for (const it of [...track.items]) { const d = track.dist(it); if (d < -0.3 || d > L || (it.kind === 'ducks' && R.line === it) || (N2.sit && N2.sit.it === it)) continue;
    if ((OBS.includes(it.kind) && !it.done) || (it.kind === 'pile' && it !== R.pileIt) || (it.r2 && !it.used)) track.remove(it); }
  if (track.nextAt < track.x + L + 2) track.planAt(track.x + L + 2);
}
/** 부탁 때: 그 물건이 앞에 알맞게 있으면 그것, 없으면 앞에 놓는다. */
function ensure2(kind) {
  const near = kind === 'brook' ? T2.WAIT_BROOK : T2.WAIT_STUMP;
  for (const it of track.items) { if (it.kind !== kind || it.done || it.used) continue; const d = track.dist(it); if (d > near - 0.1 && d < 7) return it; }
  const at = kind === 'brook' ? T2.ASK_AT[0] : T2.ASK_AT[1]; clearAhead(at + 2.5); return add2(kind, track.x + at);
}
/** 해 보이기 때: 앞의 실개울과 그 뒤 그루터기(없으면 놓는다). */
function group2() {
  let b = null, st = null;
  for (const it of track.items) { const d = track.dist(it); if (it.kind === 'brook' && !it.done && d > T2.HOP_START + 0.2 && d < 6.5 && (!b || d < track.dist(b))) b = it; }
  if (!b) { clearAhead(T2.DEMO_AT[1] + 2); return [add2('brook', track.x + T2.DEMO_AT[0]), add2('stump', track.x + T2.DEMO_AT[1])]; }
  for (const it of track.items) { const d = track.dist(it) - track.dist(b); if (it.kind === 'stump' && !it.used && d > 1 && d < 5 && (!st || d < track.dist(st) - track.dist(b))) st = it; }
  return [b, st || add2('stump', b.s + T2.DEMO_AT[1] - T2.DEMO_AT[0])];
}
/** 한 발로 콩콩 건넌다(징검돌마다 한 번 — "Hop!" 은 첫 발이 뜰 때). b 가 없으면 길 위에서 세 번. */
function startHop(b) {
  if (R.mode === 'line') leaveLine(false);
  const d = b ? track.dist(b) : T2.HOP_START, n = b ? Math.max(1, Math.round((d + T2.HOP_END) / T2.HOP_D)) : 3;
  if (b) b.done = true; N2.wantHop = null; if (N2.wait && N2.wait.it === b) N2.wait = null;
  if (R.flag) { track.remove(R.flag); R.flag = null; } R.hold = false; R.wantRun = 0; R.gait = 'walk'; if (s.act && s.act.name === 'run') s.act = null;
  R.mode = 'hop'; R.t = 0; R.v = 0; R.pause = 0; N2.hop = { n, b, said: false, dist: b ? (d + T2.HOP_END) / n : T2.HOP_D }; gogo.act('hopOne'); gogo.setMood('joy', 2); return true;
}
/** 그루터기로 걸어가 앉는다(지금 못 가면 갈 수 있을 때). */
function startSit(st) {
  if (!going() || R.air || R.crouch >= 0) { N2.wantSit = st; return false; }
  if (R.mode === 'line') leaveLine(false);
  if (R.flag) { track.remove(R.flag); R.flag = null; } R.hold = false; R.wantRun = 0; R.gait = 'walk'; if (s.act && s.act.name === 'run') s.act = null;
  N2.wantSit = null; N2.wait = null; N2.ringOn = null; st.used = true; R.mode = 'sit'; R.t = 0; R.v = 0; R.pause = 0;
  N2.sit = { it: st, ph: 'walk', t: 0, x0: R.x, z0: R.z, said2: false, standNext: false }; gogo.setMood('smile', 1.5); return true;
}
/** 일어선다(앉는 중이면 앉고 나서 바로). */
function stand2() { const S2 = N2.sit; if (R.mode !== 'sit' || !S2 || S2.ph === 'up') return false; if (S2.ph !== 'seat') { S2.standNext = true; return true; } S2.ph = 'up'; S2.t = 0; S2.said2 = false; gogo.act('standUp'); return true; }
function endSit() { const S2 = N2.sit; R.mode = 'go'; R.y = 0; R.pause = 0.25; N2.headTo = null; N2.walkV = 0; N2.pose = 'stand'; if (S2 && S2.it) S2.it.done = true; N2.sit = null; if (s.act && s.act.name === 'sit') s.act = null; }
/** 2판의 고고 차례(step 이 부른다 — 때는 R.t 로). */
function mode2(dt) {
  const o = { want: 0, zTo: 0, xTo: 0, yTo: null }; R.t += dt; N2.walkV = 0;
  if (R.mode === 'hop') {
    const h = N2.hop, P = T2.HOP_T, c0 = Math.floor((R.t - dt) / P), cyc = Math.floor(R.t / P), u = (R.t / P) % 1;
    if (cyc > c0) { tone(520 + 70 * c0, 380, 0.06, { type: 'triangle', g: 0.08 }); s.sizeV -= 0.5; if (h.b && c0 < h.n - 1) fx.spark(vA.set(0, 0.12, 0), '#d7eefa', 5, 0.1, 0.9, { life: [0.25, 0.45] }); else dust(feet(), 3); }   // 돌에 내려앉음
    if (cyc >= h.n) { R.mode = 'go'; R.y = 0; R.v = D.WALK * 0.5; if (s.act && s.act.name === 'hopOne') s.act = null; gogo.setMood('smile', 1.2); N2.hop = null; o.want = D.WALK; return o; }
    const air = u >= 0.5, a = (u - 0.5) / 0.5;
    if (air && !h.said) { h.said = true; C.shout('hop'); N2.said.hop++; N2.did = 'hop'; N2.didT = T2.DID; tone(420, 820, 0.12, { type: 'triangle', g: 0.1 }); }
    R.y = air ? T2.HOP_H * s.size * Math.sin(Math.PI * a) : 0; R.v = air ? h.dist / (P * 0.5) : 0; o.want = R.v; o.yTo = R.y;
  } else if (R.mode === 'wobble') {                                   // 안 누르고 걸어 들어갔다 — 첫 돌에서 휘청, 발이 물에 빠져 턴다
    const t0 = R.t - dt, at = k => t0 < T2.WOB[k] && R.t >= T2.WOB[k]; R.v = 0; gogo.pose('fluster', R.t < T2.WOB[1] ? 1 : 0);
    if (at(0)) { splash(feet(), 10); sfx.splat(); gogo.setMood('wow', 1); chirp('oops', 1); s.sizeV -= 0.8; }
    if (at(1)) { gogo.act('shake'); gogo.setMood('smile', 1.2); chirp('giggle', 1); }
    if (R.t >= T2.WOB[2]) { R.mode = 'go'; gogo.pose('fluster', 0); }
  } else if (R.mode === 'sit') {
    const S2 = N2.sit, it = S2 && S2.it; R.v = 0; if (!it || it.gone) { endSit(); return o; } S2.t += dt;
    const sx = track.dist(it), sz = T2.STUMP_Z + T2.SEAT_DZ, zf = T2.STUMP_Z + T2.FRONT, sm2 = u => u * u * (3 - 2 * u);      // 앉는 자리 · 그루터기 바로 앞(서 있는 자리 — 발이 그루터기에 박히지 않게)
    if (S2.ph === 'walk') { const dd = Math.hypot(sx - S2.x0, zf - S2.z0), dur = clamp(dd / T2.SIT_WALK, 0.3, 1.4), u = clamp(S2.t / dur, 0, 1), e = sm2(u); R.x = S2.x0 + (sx - S2.x0) * e; R.z = S2.z0 + (zf - S2.z0) * e; N2.headTo = HALF; N2.walkV = u < 1 ? dd / dur : 0; if (u >= 1) { S2.ph = 'turn'; S2.t = 0; } }
    else if (S2.ph === 'turn') { N2.headTo = T2.SIT_HEAD; if (S2.t >= T2.TURN) { S2.ph = 'down'; S2.t = 0; gogo.act('sit', { hold: 999 }); } }
    else if (S2.ph === 'down') { const u = clamp(S2.t / T2.SIT_DOWN, 0, 1); R.y = T2.SEAT * sm2(u); R.z = zf + (sz - zf) * sm2(clamp(u * 1.3, 0, 1));
      if (u >= 1) { S2.ph = 'seat'; S2.t = 0; N2.pose = 'sit'; N2.said.sit++; C.shout('sit'); it.sqV = -5; dust(vA.set(R.x, 0.05, R.z + 0.3), 6); sfx.thud(0.5); gogo.setMood('joy', 1.4); if (S2.standNext) stand2(); } }     // 엉덩이가 닿는 순간 "Sit!"
    else if (S2.ph === 'seat') { R.y = T2.SEAT; if (S2.t > T2.SIT_MAX && !C.req.active && !brain.busy && !cue.active) stand2(); }
    else if (S2.ph === 'up') { const u = clamp((S2.t - 0.08) / T2.STAND_UP, 0, 1); R.y = T2.SEAT * (1 - sm2(u)); R.z = sz + (zf - sz) * sm2(clamp(u * 1.3, 0, 1));
      if (!S2.said2 && S2.t >= T2.STAND_SAY) { S2.said2 = true; N2.pose = 'stand'; N2.said.stand++; C.shout('stand'); gogo.setMood('joy', 1.2); chirp('wow', 1); }                       // 일어서는 순간 "Stand!"
      if (S2.t >= T2.STAND_UP + 0.2) endSit(); }
    o.xTo = R.x; o.zTo = R.z; o.yTo = R.y;
  }
  return o;
}
/** 서서 기다리는 고고(부탁 · 해 보이기): 그 물건까지 남은 만큼만 간다. 아이가 누르면 기다림은 풀린다. */
function wait2(want) {
  const w = N2.wait; if (!w) return want; const it = w.it;
  if (!it || it.gone || it.done || it.used) { N2.wait = null; return want; }
  if (N2.wantHop === it || N2.wantSit === it) return want;
  const left = track.dist(it) - w.at; return left <= 0.03 ? 0 : Math.min(want, Math.max(0.3, left * 1.5));
}
/** 매 장면(다가오는 것 다음): 솟기 · 징검돌에 닿음 · 그루터기 · 토끼. */
function items2(dt) {
  for (const it of track.items) { if (!it.r2) continue;
    if (!it.popped && (it.popAt !== null ? R.clock >= it.popAt : track.dist(it) < T2.SHOW_AT)) { it.popped = true; it.gv = 7; fx.spark(track.where(it, vA).setY(0.35), '#fff3b0', 12, 0.3, 1.1, { life: [0.4, 0.8] }); tone(660, 990, 0.08, { type: 'triangle', g: 0.05 }); }
    if (it.popped) { it.gv += (140 * (1 - it.g) - 10 * it.gv) * dt; it.g += it.gv * dt; }
    if (it.kind === 'stump') { it.sqV += (-90 * it.sq - 9 * it.sqV) * dt; it.sq += it.sqV * dt; }
    const g = Math.max(0.001, it.g), q = it.sq; it.obj.scale.set(g * it.k * (1 + q * 0.1), g * it.k * (1 - q * 0.14), g * it.k * (1 + q * 0.1));
    if (it.kind === 'brook' && !it.rhop && (Rb.mode === 'pace' || Rb.mode === 'dash') && Math.abs(track.dist(it) - Rb.lead) < 0.75) { it.rhop = true; rabbit.hop(0.42, 0.6); }
    if (it.kind === 'burrow' && !it.dived && it.popped && Rb.mode === 'pace' && R.mode !== 'sit' && Math.abs(track.dist(it) - Rb.lead) < 0.25) { it.dived = true; Rb.mode = 'burrow'; Rb.t = 0; Rb.bur = it; rabbit.hop(0.35, 0.35); chirp('giggle', 1.7); }
  }
  // 징검돌에 닿았다: 눌러 뒀으면 한 발로 · 아니면 휘청(걷다가만)
  const b = brookAhead();
  if (b && track.dist(b) <= T2.HOP_START + 0.02) {
    if (going() && !R.air && R.crouch < 0) { if (N2.wantHop === b) startHop(b); else if (!(N2.wait && N2.wait.it === b)) { b.done = true; if (R.mode === 'go' && R.gait === 'walk') { R.mode = 'wobble'; R.t = 0; R.v = 0; } } }
    else if (R.air || track.dist(b) < 0) b.done = true;
  }
  if (N2.wantHop && (N2.wantHop.gone || N2.wantHop.done)) N2.wantHop = null;
  const st = N2.wantSit; if (st) { if (st.gone || st.used || track.dist(st) < -0.3) N2.wantSit = null; else if (going() && !R.air && R.crouch < 0 && track.dist(st) <= T2.SIT_REACH) startSit(st); }
  if (R.mode === 'sit' && N2.sit && N2.sit.ph === 'seat' && Rb.mode === 'pace') Rb.mode = 'perch';
  if (N2.didT > 0 && (N2.didT -= dt) <= 0) N2.did = '';
}
/** 2판의 토끼: 굴에 쏙 들어갔다 귀부터 내밀고 튀어나온다 · 앉은 고고 옆에 와 앉는다. */
function rabbit2(dt) {
  const o = { gait: 'idle', head: HALF, zTo: T.RABBIT_Z, yTo: 0 };
  if (Rb.mode === 'burrow') {
    const it = Rb.bur, t = Rb.t, t0 = t - dt, B = T2.BUR; if (!it || it.gone) { Rb.mode = 'pace'; return o; }
    const bx = track.dist(it); Rb.lead += (bx - Rb.lead) * (1 - Math.exp(-10 * dt)); o.zTo = T2.BURROW[1] - 0.05;
    o.yTo = t < B[0] ? 0 : t < B[1] ? -0.75 : t < B[2] ? -0.45 : 0; o.head = t < B[0] ? HALF : 0;
    if (t0 < B[0] && t >= B[0]) { dust(vA.set(bx, 0.15, T2.BURROW[1] + 0.35), 5); sfx.bounce(0.5); if (R.mode === 'go' && !brain.busy) { gogo.act('peekBehind'); gogo.lookAt(vA.set(bx, 0.2, T2.BURROW[1])); } }
    if (t0 < B[2] && t >= B[2]) { rabbit.hop(0.45, 0.35); rabbit.flap(1); rabbit.mood('joy'); chirp('wow', 1.8); dust(vA.set(bx, 0.2, T2.BURROW[1] + 0.35), 6); seen.add('burrowPeek'); gogo.setMood('joy', 1.2); }
    if (t >= B[3]) { Rb.mode = 'pace'; Rb.bur = null; rabbit.mood('idle'); }
  } else if (Rb.mode === 'perch') {
    const S2 = N2.sit; if (!S2 || R.mode !== 'sit') { Rb.mode = 'pace'; return o; }
    const tx = track.dist(S2.it) + 0.75, far = Math.abs(tx - Rb.lead) > 0.05; Rb.lead += clamp(tx - Rb.lead, -1.6 * dt, 1.6 * dt);
    o.zTo = T2.STUMP_Z + 0.5; o.gait = far ? 'walk' : 'idle'; o.head = far ? (tx > Rb.lead ? HALF : -HALF) : -0.6;
  }
  return o;
}
/** 2판의 손: 앉은 고고(일어난다) · 그루터기(앉는다) · 징검돌이 가까울 때 고고나 돌(한 발로 건넌다). 2판의 것이 아니면 false(1판의 손으로). */
function down2(p, unit) {
  N2.wait = null; if (N2.wantHop && N2.wantHop === N2.demoHop) N2.wantHop = null; N2.demoHop = null;      // 아이가 손을 대면 해 보이기가 걸어 둔 기다림 · 한 발 뛰기는 거둔다(아이의 손이 먼저)
  const hitG = px(p, stage.screenOf(gogoMid(w2a))) < 0.72 * s.size * unit;
  if (R.mode === 'sit') {
    if (px(p, stage.screenOf(rabbit.head(w2a).setY(rabbit.state.y + 0.4))) < 0.5 * unit) return false;
    const it = N2.sit.it, hitS = it && hit2(p, it, unit), w = stage.worldOn(planeZ, p.x, p.y, w2a);
    stand2(); if (!hitG && !hitS && w && w.x > R.x + 0.7) R.wantRun = Math.max(w.x, T.RUN_MIN); C.act(); return true;      // 길 앞쪽을 눌렀으면 일어나서 거기까지 달린다
  }
  for (const it of track.items) if (it.kind === 'stump' && !it.used && it.popped && track.dist(it) > -0.3 && hit2(p, it, unit)) {
    it.sqV = 4; tone(700, 900, 0.05, { type: 'triangle', g: 0.06 });
    if (track.dist(it) <= T2.SIT_REACH && startSit(it)) {} else { N2.wantSit = it; gogo.lookAt(stumpTop(it, w2b)); chirp('wow', 1); s.sizeV -= 0.6; }
    C.act(); return true;
  }
  if (R.mode === 'hop' || R.mode === 'wobble') return false;
  const b = brookAhead(), ob = obsAhead();
  if (b && b.popped && track.dist(b) <= T2.HOP_REACH && (!ob || track.dist(ob) > track.dist(b)) && going() && !R.air && R.crouch < 0 && (hitG || hit2(p, b, unit))) {
    if (track.dist(b) <= T2.HOP_START + 0.02) startHop(b); else { N2.wantHop = b; gogo.setMood('joy', 0.8); s.sizeV -= 0.6; chirp('wow', 1); R.pause = 0; }
    C.act(); return true;
  }
  return false;
}
/** 2판의 해 보이기: 앉아 있으면 일어선다 "Stand!" · 짝수 번째는 징검돌 "Hop!" → 그루터기 앞에서 기다린다(빛 고리 = 그루터기) · 홀수 번째는 1판의 것(false). */
function show2(n) {
  N2.ringOn = null;
  if (R.mode === 'sit') { brain.run(async tok => { R.demo = true; await brain.wait(tok, 0.4); stand2(); await brain.until(tok, () => N2.pose === 'stand', 3); F.ok = true; await brain.until(tok, () => R.mode === 'go', 2); gogo.lookAt(camera.position); R.demo = false; }); return true; }
  if (n % 2 === 1) return false;
  brain.run(async tok => {
    R.demo = true; const [b, st] = group2(); N2.wantHop = N2.demoHop = b; const h0 = N2.said.hop;
    await brain.until(tok, () => N2.said.hop > h0, 8); F.ok = true; N2.ringOn = st;
    await brain.until(tok, () => R.mode === 'go', 3);
    if (st && !st.gone && !st.used) { N2.wait = { it: st, at: T2.WAIT_STUMP }; await brain.until(tok, () => !N2.wait || (R.v < 0.05 && track.dist(st) - T2.WAIT_STUMP < 0.12), 6);
      if (N2.wait) { gogo.lookAt(stumpTop(st, w2b)); gogo.act('palmWait'); await brain.wait(tok, 0.9); gogo.lookAt(camera.position); } }
    R.demo = false;
  });
  return true;
}
function ring2() {
  N2.ringIs = null;
  if (R.mode === 'sit' && N2.sit && N2.sit.ph === 'seat') return gogoMid(vC);
  const st = N2.ringOn; if (st && !st.gone && !st.used && track.dist(st) > -0.3 && track.dist(st) < T2.SHOW_AT) { N2.ringIs = 'stump'; return stumpTop(st, vC); }
  return null;
}
/** 확인 명령이 1판의 것을 돌리기 전에: 2판의 기다림 · 앉기 · 길의 2판 것을 치운다(1판의 발견 거리가 2판에서도 그대로 되게). */
function tidy2() {
  N2.wait = null; N2.wantHop = null; N2.wantSit = null; N2.mime = null; N2.ringOn = null;
  if (R.mode === 'sit') endSit();
  if (R.mode === 'hop' || R.mode === 'wobble') { R.mode = 'go'; R.y = 0; N2.hop = null; gogo.pose('fluster', 0); }
  if (s.act && /^(hopOne|sit|standUp)$/.test(s.act.name)) s.act = null;
  if (Rb.mode === 'burrow' || Rb.mode === 'perch') Rb.mode = 'pace';
  for (const it of [...track.items]) if (it.r2 && track.dist(it) > -2 && track.dist(it) < 16) track.remove(it);
}
const sum2 = () => ({ arrived: ['stones', 'stump', 'burrow'], pose: N2.pose, did: N2.did, hop: N2.said.hop, sit: N2.said.sit, stand: N2.said.stand, wait: N2.wait ? N2.wait.it.kind : '', items: track.items.filter(it => it.r2).map(it => it.kind + '@' + track.dist(it).toFixed(1)) });
const calm2 = () => { const ob = obsAhead(); return R.mode === 'go' && R.gait === 'walk' && !R.air && R.crouch < 0 && !N2.wantHop && !N2.wantSit && (!ob || track.dist(ob) > 5); };
if (N2) {
  const b0 = add2('brook', T2.BROOK0, T2.POP0[0]); add2('stump', T2.STUMP0, T2.POP0[2]); if (!C.nofirst) N2.wait = { it: b0, at: T2.WAIT_BROOK };   // 첫 손길이 켜져 있으면 고고가 실개울 앞에서 해 보이기를 기다린다 ·                                                  // 들어가면 이미 와 있다(첫 화면에서 차례로 솟는다)
  for (const k of ['until', 'run', 'jump', 'walk']) { const f = auto[k]; auto[k] = (a, b, tick) => { tidy2(); return f(a, b, tick); }; }
  play.asks2 = [N2.hopAsk, N2.sitAsk, N2.standAsk].filter(Boolean);
  play.askSt = {
    read: k => k === 'did' ? N2.did : k === 'pose' ? N2.pose : k === 'calm' ? calm2() : undefined,
    at: (thing, out) => { if (thing === 'stones') { const b = brookAhead(); return b ? track.where(b, out).setY(0.3) : gogoMid(out); } if (thing === 'stump') { const st = stumpAhead(); return st ? stumpTop(st, out) : gogoMid(out); } return gogoMid(out); },
    mime: (w, on) => { N2.mime = on ? w : null; if (on) { if (w === 'hop') gogo.act('hopOne'); else if (w === 'sit') gogo.act('sit', { hold: 0.3 }); else gogo.act('reachHigh'); } else if (s.act && R.mode !== 'hop' && R.mode !== 'sit' && /^(hopOne|sit)$/.test(s.act.name)) s.act = null; },
    self: a => { N2.wait = null; const w = a.words[0]; seen.add('self');
      if (w === 'hop') { const b = brookAhead(); if (b && track.dist(b) <= T2.HOP_START + 0.6 && going()) startHop(b); else if (b && track.dist(b) <= T2.HOP_REACH) N2.wantHop = b; else if (going()) startHop(null); }
      else if (w === 'sit') { const st = stumpAhead(); if (st && track.dist(st) <= T2.SIT_REACH + 1) startSit(st); else { gogo.act('shrug'); gogo.setMood('smile', 1.2); } }
      else stand2(); },
    begin: a => { const w = a.words[0]; if (w === 'hop') N2.wait = { it: ensure2('brook'), at: T2.WAIT_BROOK }; else if (w === 'sit') N2.wait = { it: ensure2('stump'), at: T2.WAIT_STUMP }; },
    done: () => { N2.wait = null; },
  };
  play.spots.stump = () => { const st = stumpAhead(); return st ? track.where(st, V()).setY(T2.SEAT * 0.6) : (R.mode === 'sit' && N2.sit ? track.where(N2.sit.it, V()).setY(T2.SEAT * 0.6) : V(0, -60, 0)); };
  play.spots.stones = () => { const b = brookAhead(); return b ? track.where(b, V()).setY(0.06) : V(0, -60, 0); };
  /** 확인용(끊김 검사): drag:가는곳:놓는곳 — 진짜 손가락처럼 캔버스에 누르고 · 끌고 · 뗀다. */
  auto.drag = async (a, b, tick) => { const f = play.spots[a], g = play.spots[b]; if (!f || !g) { C.errors.push('drag: 모르는 곳 ' + a + ' ' + b); return; }
    const p = { ...stage.screenOf(f()) }, q = { ...stage.screenOf(g()) }, ev = (k, x, y) => stage.st && C.canvas.dispatchEvent(new PointerEvent(k, { clientX: x, clientY: y, pointerId: 7, bubbles: true }));
    ev('pointerdown', p.x, p.y); for (let i = 1; i <= 12; i++) { await tick(); ev('pointermove', p.x + (q.x - p.x) * i / 12, p.y + (q.y - p.y) * i / 12); } ev('pointerup', q.x, q.y); };
}
layScenery();
C.start(play);
