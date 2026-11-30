/* 농장 운동장 · B1 「폴짝! 달려!」(Jump · Run · Walk) — 몸으로 하는 놀이(새 구역 넷 설계 부록 B-B1 · 자료 data/zones.js 의 acts.B1).
 * 바람 부는 오전의 농장 울타리 길을 옆에서 본다. 고고는 화면 왼쪽 1/3 쯤 제자리에서 걷고 세상이 뒤로 흘러간다(engine/track.js). 토끼가 옆에서 같이 간다.
 * 손: 고고를 누르면 뛴다 "Jump!"(발이 떨어지는 순간) · 길 앞쪽을 누르면 거기(깃발)까지 달린다 "Run!" · 다 달리면 다시 걷는다 "Walk!"(들어갔을 때도 한 번). 누르고 있으면 계속 달린다.
 * 될까 말까: 낮은 울타리 · 웅덩이 · 굴러오는 건초 · 오리 가족이 차례로 다가온다. 안 뛰면 걸려서 데굴데굴 굴러 건초 더미에 꽂히거나 첨벙 빠진다 — 벌이 아니라 우스운 일이고 바로 일어나 간다.
 * 세상이 먼저 내는 부탁(cue): 걸릴 것이 다가오면 "Jump!" · 토끼가 앞서 달려 나가면 "Run!" · 달리는데 오리 가족이 앞에 가면 "Walk!".
 * 낱말 · 부탁 · 빠르기는 자료에서만 온다(C.shout('jump') · C.T.WALK …). 여기 T 는 자료에 없는 것(구도 · 자리 · 연출의 때)이다.
 * 고고의 상태는 R 하나(step 이 읽는다). 해 보이기(brain.run)는 R 을 바꾸는 단추만 누른다 — 끊겨도 막다른 상태가 남지 않는다.
 * 확인: ?auto=until:fence|puddle|ducks|hay · run · jump · walk (+ 공통 enter · tapRing · press:gogo|rabbit|road|back · cue:번호 · acts:수 · step:초) · ?nofirst · ?mute */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createAct } from '../../engine/act.js?v=1';
import { createTrack } from '../../engine/track.js?v=1';
import { createCritter } from '../../engine/critter.js?v=1';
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

// ───────────────────────── 길 · 뒤의 것들 ─────────────────────────
const R = { gait: 'walk', v: D.WALK, mode: 'go', t: 0, y: 0, vy: 0, air: false, crouch: -1, big: false, landT: 0, leapV: 0, vaneIt: null, pause: 0, hold: false, flag: null, wantRun: 0,
  z: 0, x: 0, head: HALF, mud: 0, mime: null, quiet: false, demo: false, entered: false, idle: 0, seq: 0, force: null, scnAt: 0, scnN: 0, dashAt: T.DASH_FIRST, look: 0, lookI: 0, line: null, pit: null, jumpClip: null, pileIt: null, ant: 0, clock: 0 };
const anim = { vanes: [], blades: [], cloths: [] }, OBS = ['fence', 'puddle', 'hay', 'ducks'];
const track = createTrack({ scene, origin: [0, 0, 0], axis: [1, 0, 0], LEN: T.LEN, tiles, AHEAD: T.AHEAD, BEHIND: T.BEHIND, every: D.OBSTACLE_EVERY, first: T.FIRST_AT, plan: (at, n) => { const k = R.force || T.SEQ[R.seq++ % T.SEQ.length]; R.force = null; obstacle(k, at); } });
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
  if (R.mode === 'go') {
    if (R.pause > 0) { R.pause -= dt; want = 0; }
    if (R.air || R.crouch >= 0) want = Math.max(want, R.leapV || T.LEAP);
    if (R.air && R.vaneIt) want = R.v = R.leapV;
    if (R.mime === 'run') gogo.pose('lean', 0.7); else if (R.mime === 'walk') gogo.pose('sway', 0.8);
  }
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

  // ── 가만두면: 두리번거리다 꽃 냄새를 맡는다 · 토끼가 앞서 달려 나가는 일
  const near = obsAhead(), nearD = near ? track.dist(near) : 99;
  if (R.mode === 'go' && R.gait === 'walk' && !R.air && R.crouch < 0 && R.pause <= 0 && R.idle > T.SNIFF_AFTER && nearD > 5.5 && Rb.mode === 'pace' && !brain.busy && !cue.active) { R.mode = 'sniff'; R.t = 0; gogo.setMood('smile', T.SNIFF); }
  if (track.x >= R.dashAt) { if (R.mode === 'go' && R.gait === 'walk' && Rb.mode === 'pace' && nearD > 4.5 && !R.demo) { R.dashAt += T.DASH_EVERY; rabbitDash(); } else R.dashAt += 2; }
  rabbitTick(dt);

  // ── 고고의 몸을 놓는다(제자리에서 걷고, 걸음 클립의 배속은 길의 빠르기에 맞춘다)
  const k = 1 - Math.exp(-7 * dt); R.z += (zTo - R.z) * k; R.x += (xTo - R.x) * (R.mode === 'go' ? k : 1 - Math.exp(-14 * dt)); if (yTo !== null) R.y += (yTo - R.y) * (1 - Math.exp(-16 * dt)); else if (!R.air && R.mode !== 'pop') R.y += (0 - R.y) * k;
  R.head += ((R.mode === 'sniff' ? HALF - 1.0 : HALF) - R.head) * k;
  s.pos.set(R.x, 0, R.z); s.y = R.y + (R.mime === 'jump' && !R.air ? Math.abs(Math.sin(R.clock * 9)) * 0.1 : 0); s.heading = R.head; s.target = null; s.faceTo = null;
  const moving = (R.mode === 'go' || R.mode === 'line') && !R.air;
  s.v = moving ? R.v * Math.exp(9 * Math.min(dt, 0.05)) : 0;
  if (R.mode === 'go' && R.gait === 'run' && !R.air && R.crouch < 0 && R.pause <= 0) {
    if (has('run')) { if (!s.act) gogo.act('run'); const i = gogo.info.run; gogo.acts.run.timeScale = i.stride ? R.v / (i.stride / i.dur * s.size) : R.v / D.RUN; } else { s.v = Math.min(s.v, 3 * 0.504 * s.size); }
    gogo.pose('lean', has('run') ? 0.25 : 1);
  } else { if (s.act && s.act.name === 'run') s.act = null; if (R.mode === 'go' && R.mime !== 'run') gogo.pose('lean', R.air && R.big ? 0.6 : 0); }
  if (R.mode === 'line' && has('waddle') && s.act && s.act.name === 'waddle') { const i = gogo.info.waddle; gogo.acts.waddle.timeScale = R.v / (i.stride / i.dur * s.size); }
  if (R.mode === 'go' && R.mime !== 'walk') gogo.pose('sway', 0);
  if (R.mud > 0 || mudBlobs[0].visible) { if (R.mode !== 'puddle') R.mud = Math.max(0, R.mud - dt * 0.3); gogo.tint('#5a3a1e', R.mud * 0.35); for (const m of mudBlobs) { m.visible = R.mud > 0.02; m.scale.copy(m.userData.s).multiplyScalar(clamp(R.mud * 1.3, 0, 1)); } }
  // 눈길: 걸을 때는 두리번거린다(앞 · 토끼 · 아이 · 뒤의 것) / 걸릴 것이 가까우면 그것을 본다
  if (!brain.busy && !cue.active) { if ((R.look -= dt) <= 0) { R.look = 2.2 + (R.lookI % 3) * 0.6; R.lookI++; }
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
  }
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
    brain.run(async tok => {
      R.demo = true; const near = () => { const it = obsAhead(['fence', 'puddle', 'hay']); return it && track.dist(it) < (T.CROUCH + 0.3) * (Math.max(R.v, T.LEAP) + (it.kind === 'hay' ? T.HAY_V : 0)); };
      const doJump = async () => { await brain.until(tok, () => going() && !R.air && (near() || !obsAhead(['fence', 'puddle', 'hay']) || track.dist(obsAhead(['fence', 'puddle', 'hay'])) > 5), 9); if (going()) jump(); await brain.until(tok, () => R.air, 0.6); await brain.until(tok, () => !R.air, 2); };
      const doRun = async () => { await brain.until(tok, going, 6); if (Rb.mode === 'pace') { Rb.mode = 'dash'; Rb.t = 0; Rb.puffed = true; rabbit.flap(0.5); } await brain.wait(tok, 0.55); setRun(T.RUN_DEMO); };
      if (n % 2 === 0) { await doJump(); F.ok = true; await brain.wait(tok, 0.5); await doRun(); } else { await doRun(); await brain.wait(tok, 0.9); await doJump(); F.ok = true; }
      await brain.until(tok, () => R.gait === 'walk' && going(), 6); gogo.lookAt(camera.position); R.demo = false; await brain.wait(tok, 0.6);
    });
  },
  ready: () => F.ok, ring: () => going() || R.mode === 'sniff' ? gogoMid(vC) : null, r: () => T.RING_R * s.size,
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
  summary: () => ({ gait: R.gait, air: R.air ? 1 : 0, mode: R.mode, v: +R.v.toFixed(2), rabbit: Rb.mode + '@' + Rb.lead.toFixed(1), track: track.summary() }),
};
layScenery();
C.start(play);
