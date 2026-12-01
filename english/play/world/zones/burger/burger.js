/* 몬스터 식당 · 세상에서 가장 큰 햄버거 — 통합 설계서 §13 「햄버거」(L1-5-2).
 * 하는 일은 하나: 재료를 집어 도마 위에 실제로 쌓는다. 가운데가 어긋나면 미끄러지고 무너진다. 몬스터가 한입에 먹는다.
 * 정답 · 점수 · 시간제한 · 설명 글 없음. 영어는 집을 때 재료 이름(Bread · Meat · Cheese · Tomato · Lettuce), 몬스터의 "More!" · "Big!" · "Yummy!".
 * 확인용 주소: ?mute · ?auto=명령,…(put:재료:어긋남 · eat:몬스터 · step:초) → 끝나면 제목에 상태.
 * ── 2판(학습설계 v1 · 3장 · 자료 data/learn.js 의 acts.burger.r2 — 판이 2 일 때만 만들고 · 받고 · 돈다. 1판은 그대로):
 *   도착하는 것 = 모모의 「주문 방울」(assets/burger_r2.glb). 모모가 손가락 하나를 들고 주문한 수만큼 까딱이며(공통 클립 count), 방울에 흐린 빵이 그 수만큼 뜬다 — 한 장 얹을 때마다 하나씩 노릇하게 채워지며
 *   모모가 센다("One!" · "Two!" · "Three!"). 쌓은 높이가 모모의 눈높이를 넘으면 "Tall!". 숫자 글씨는 없다(빵의 개수 · 손짓 · 영어 낱말뿐).
 *   방울을 누르면(누르기 한 번) 재료 하나가 제 발로 도마에 올라간다 — 끌어 얹어도 똑같이 센다. 주문을 안 따라도 아무 일 없다.
 *   첫 해 보이기(engine/first.js): 들어가서 1초 뒤 모모가 주문하고 → 토토가 한 장 얹어 보이고(One!) → 방울에 빛 고리. 부탁(engine/ask.js 의 createCue — 모모가 조른다): 자료의 "One, please!" …
 *   판: ladder.round('burger')(?round=2 · ?fake=act:burger:2). 2판 확인 명령: enter · tapRing · press:order|momo|toto · ask:번호 · acts:수. summary 에 round · r2 가 더해진다. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createStage, AUTO, Q, clamp, rand } from '../../engine/stage.js?v=1';
import { sfx, chirp, tone, unlock, setMuted, isMuted } from '../../engine/sound.js?v=1';
import { createVoice } from '../../engine/voice.js?v=1';
import { createSparks } from '../../engine/fx.js?v=1';
import { createBrain } from '../../engine/brain.js?v=1';
import { createLearn } from '../../engine/learn.js?v=81';
import { runAuto } from '../../engine/auto.js?v=1';
import { createActor } from '../../engine/actor.js?v=1';
import { ladder, HOME } from '../../engine/ladder.js?v=1';
import { LEARN } from '../../data/learn.js';

// ───────────────────────── 수치(준호가 만져 보고 바꾼다) ─────────────────────────
const T = {
  KIND: {   // 이름 · 모형 · 두께 · 너비 · 붙드는 힘(작을수록 미끄럽다) · 재료 자리(가로)
    bun: { name: 'Bread', mesh: 'bun_bottom', h: 0.17, w: 0.86, grip: 0.92, at: -3.75 }, meat: { name: 'Meat', mesh: 'patty', h: 0.13, w: 0.83, grip: 0.86, at: -2.6 },
    cheese: { name: 'Cheese', mesh: 'cheese', h: 0.045, w: 0.8, grip: 0.8, at: -1.5 }, tomato: { name: 'Tomato', mesh: 'tomato', h: 0.08, w: 0.77, grip: 0.55, at: 1.5 },
    lettuce: { name: 'Lettuce', mesh: 'lettuce', h: 0.06, w: 0.94, grip: 0.62, at: 2.6 }, top: { name: 'Bread', mesh: 'bun_top', h: 0.3, w: 0.87, grip: 0.9, at: 3.75 },
  },
  Z: 0.55, BOARD_W: 1.36, BOARD_H: 0.08,    // 재료가 움직이는 면의 깊이 · 도마 너비 · 두께
  SEAT: { momo: -2.2, toto: 2.2 }, ROW_Z: -0.5, STAND_Y: -0.15, SCALE: { momo: 1.12, toto: 1.0 }, PITCH: { momo: 0.78, toto: 1.14 },
  FOLLOW: 26, LIFT_PX: 30, THROW: 0.8, THROW_MAX: 9, GRAVITY: 13, PICK_PX: 64,
  LAND: 0.9,                                // 받치는 것과 이만큼(너비 합의 반의 비율) 겹쳐야 얹힌다
  SLIP: 0.05,                               // 미끄러운 재료 위에 얹히면 어긋난 쪽으로 더 밀리는 정도
  SWAY_K: 26, SWAY_C: 2.2, SWAY_PUSH: 1.6, SWAY_MAX: 0.3,   // 쌓은 것이 휘청이는 용수철: 세기 · 잦아듦 · 얹을 때 미는 힘 · 이보다 기울면 무너진다
  MORE_AT: 3, BIG_AT: 8,                    // 이만큼 쌓이면 "More!" · "Big!"
  SNEAK: 10,                                // 쌓아 두고 가만있으면 모모가 하나 집어 먹기까지(초)
  EAT_R: 0.34, RESPAWN: 0.5, LOOSE_FOR: 2.2,
  LIFT_FROM: 1.5, LIFT_K: 0.7,              // 이 높이를 넘으면 카메라가 따라 올라간다 · 그 정도
  CAM: { AIM: [0, 1.1, 0], TILT: 14, FOV: 30, HALF_W: 4.6, MIN_DIST: 9 },
};
const MNAME = { momo: 'Momo', toto: 'Toto' };
// 2판의 수치(자료에 없는 것 — 구도 · 연출의 때). 낱말 · 부탁 문장은 자료(LEARN.acts.burger.r2), 부탁의 때는 자료(LAB.ask)
const T2 = {
  SEQ: [2, 3, 1],                           // 모모가 주문하는 수의 차례(되풀이)
  ARRIVE: 0.15, ORDER_AT: 1.0, NEXT: 1.6, DONE_SHOW: 1.3,   // 방울이 톡 나오는 때 · 첫 주문 · 주문을 다 채운 뒤 다음 주문까지 · 다 채운 방울을 보여 주는 시간(초)
  BEAT: 0.42, HOLD: 0.35,                   // 손을 한 번 드는 박자 · 마지막에 든 채 머무는 시간
  BUBBLE: [-1.42, 1.82, -0.2], BIG: 1.15, TILT: 0.5, SLOT_DX: 0.44, SLOT_Y: -0.02, SLOT_Z: 0.17, SLOT_BIG: 1.0,   // 방울의 자리 · 빵을 아이 쪽으로 눕히는 각 · 빵 사이 · 방울 안에서의 자리 · 크기
  HIT: [0.95, 0.56], RING_R: 0.7, PULSE: 2.6,   // 누를 수 있는 반 너비 · 반 높이 · 빛 고리 반지름 · 통통 뛰는 사이(초)
  HOP: 0.5, HOP_ARC: 0.75, HOP_OFF: 0.04,   // 재료가 제 발로 도마에 올라가는 시간 · 포물선 높이 · 번갈아 어긋나는 정도
  CYCLE: ['meat', 'tomato', 'meat', 'cheese', 'lettuce'], DEMO_MAX: 4,   // 제 발로 올라가는 차례(맨 아래는 빵) · 이만큼 쌓였으면 해 보이기는 손짓만
  EYE: 0.78, EYE_Z: 0.21, TALL_BACK: 0.12,  // 모모의 눈높이(몸 크기의 배수) · 눈이 앞으로 나온 정도 · 이만큼 내려가야 "Tall!" 을 다시 낸다
  SETTLE: 1.0,                              // 부탁("Two, please!"): 그 수만큼 얹고 이만큼(초) 손을 멈추면 들어준 것(더 얹으면 아니다)
  AFTER: 0.55,                              // 같은 순간에 다른 말(More! · Big!)이 나왔으면 이만큼 뒤에 센다(글씨가 겹치지 않게)
  MIME_HOLD: 3, SELF_MAX: 10, PLEAD: 2.5, SAY_UP: 0.5,   // Tall 을 몸으로 보이는 시간 · 제 손으로 쌓을 때 가장 많이 얹는 수 · 조르는 몸짓의 길이 · 부탁 글이 방울 위로 뜨는 높이
};

// ───────────────────────── 무대 ─────────────────────────
const canvas = document.getElementById('c'), sndEl = document.getElementById('snd'); if (AUTO) document.body.classList.add('auto');
const stage = createStage({ canvas, sky: ['#fff0dc', '#ffe0c2', '#f6c9a2'], cam: T.CAM, hemi: ['#fff6ec', '#e6b98f', 0.7], exposure: 0.92 }), { scene, camera } = stage;
const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshStandardMaterial({ color: '#ffc9a3', roughness: 1 })); wall.position.set(0, 8, -1.76); wall.receiveShadow = true; scene.add(wall);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 12).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#d99a6c', roughness: 1 })); ground.position.set(0, -2.5, 2); ground.receiveShadow = true; scene.add(ground);
const load = n => new GLTFLoader().loadAsync(new URL(`../../assets/${n}.glb?v=1`, import.meta.url).href), [kit, pack] = await Promise.all([load('food'), load('burger')]), part = {};
for (const g of [kit, pack]) g.scene.traverse(o => { if (o.isMesh) { part[o.name] = o; o.castShadow = o.name !== 'kitchen'; o.receiveShadow = true; } });
scene.add(part.kitchen); part.board.position.set(0, T.BOARD_H, T.Z); scene.add(part.board);
let R = null, demoSay = false;      // 2판(없으면 null) · 지금 나오는 낱말이 몬스터가 해 보이며 낸 것인가(아이가 한 일이 아니다)
const fx = createSparks(scene, 260), learn = createLearn({ zone: 'world-restaurant', cell: 'L1-5-2' }), v3 = new THREE.Vector3(), vWord = new THREE.Vector3(), seen = new Set(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -T.Z);
const voice = createVoice({ el: document.getElementById('word'), screenOf: stage.screenOf, onSaid: (w, by, name) => learn.note(w, { skill: name ? 'listen' : 'move', input: 'drag', game: 'big-burger', ...(demoSay ? { mine: false } : {}) }) });
const ROUND = ladder.round('burger'), R2 = ROUND >= 2 ? LEARN.acts.burger.r2 : null; ladder.visit('burger');   // 판(1 · 2) · 자료의 2판(1판이면 null) · 온 날을 적는다(부탁 없는 활동의 2판은 온 날 수로 열린다)
const M = {};
for (const name of ['momo', 'toto']) {
  const actor = await createActor(scene, { model: name }), s = actor.state; actor.root.traverse(o => { if (o.isMesh) o.receiveShadow = !o.name.startsWith('GogoEyes'); });
  actor.place(T.SEAT[name], T.ROW_Z, 0); s.y = T.STAND_Y; s.size = s.sizeTo = T.SCALE[name]; actor.lookAt(camera.position);
  M[name] = { name, actor, s, brain: createBrain(actor), k: T.PITCH[name], mouth: new THREE.Vector3(), mp: new THREE.Vector3(), ate: 0 };
}
const monsters = Object.values(M), toto = M.toto, momo = M.momo, say = (m, kind) => chirp(kind, m.k * m.s.size ** -0.9), head = m => vWord.set(m.s.pos.x, m.s.y + 1.1 * m.s.size, m.s.pos.z);

// 재료: 자리마다 하나씩 놓여 있고, 집어 가면 새로 나온다
const pieces = [], stack = [], BASE = T.BOARD_H, sway = { a: 0, v: 0 }; let clock = 0, touched = 0;
function spawn(kind) {
  const K = T.KIND[kind], obj = part[K.mesh].clone(); scene.add(obj); const dish = part.plate.clone(); if (!spawn.dish) spawn.dish = {}; if (!spawn.dish[kind]) { dish.position.set(K.at, 0, T.Z); dish.scale.setScalar(1.15); scene.add(dish); spawn.dish[kind] = dish; }
  const p = { kind, K, obj, x: K.at, y: 0.09 + K.h / 2, a: 0, vx: 0, vy: 0, va: 0, state: 'tray', pop: 0.01, popV: 6, t: 0, sx: 0, into: null }; pieces.push(p); return p;
}
for (const k in T.KIND) spawn(k);
const topY = () => BASE + stack.reduce((a, p) => a + p.K.h, 0), top = p => vWord.set(p.x, p.y + p.K.h / 2 + 0.16, T.Z);
/** 무너진다: from 번째부터 위의 것이 dir 쪽으로 쏟아진다. */
function topple(from, dir) {
  const fall = stack.splice(from); if (!fall.length) return; seen.add('topple'); sfx.splat(); stage.shake(0.04); sway.v += dir * 1.5;
  fall.forEach((p, i) => { p.state = 'loose'; p.vx = dir * (1.2 + rand(0, 1.6) + 0.22 * i); p.vy = rand(0.8, 2.6); p.va = -dir * rand(2, 6); p.t = T.LOOSE_FOR; });
  for (const m of monsters) if (!m.brain.busy) m.brain.run(async tok => { m.actor.setMood('wow', 0.8); say(m, 'wow'); m.actor.act('surprise'); await m.brain.wait(tok, 0.9); if (m === toto) { m.actor.act('jump', { mood: 'joy' }); say(m, 'joy'); await m.brain.wait(tok, 0.8); } });
}
/** 쌓인 것이 버티는지 본다: 어느 층이든 그 위의 무게 가운데가 받침 밖으로 나가면 거기서부터 무너진다. */
function settle() {
  for (let i = -1; i < stack.length - 1; i++) {
    let m = 0, c = 0; for (let j = i + 1; j < stack.length; j++) { const w = stack[j].K.w * stack[j].K.h; m += w; c += stack[j].sx * w; } c /= m;
    const center = i < 0 ? 0 : stack[i].sx, half = (i < 0 ? T.BOARD_W / 2 : stack[i].K.w / 2 * stack[i].K.grip);
    if (Math.abs(c - center) > half) { topple(i + 1, Math.sign(c - center)); return false; }
  }
  return true;
}
function land(p) {
  const under = stack[stack.length - 1], ux = under ? under.sx : 0; p.state = 'stack'; p.sx = p.x; if (under) p.sx += Math.sign(p.x - ux || 1) * T.SLIP * (1 - under.K.grip) * 4 * Math.min(1, Math.abs(p.x - ux) / 0.2);   // 미끄러운 것 위에서는 더 밀린다
  stack.push(p); p.popV = -3; sway.v += (p.sx - ux) * T.SWAY_PUSH * (1 + stack.length * 0.12); sfx.bounce(0.5); touched = clock; fx.spark(v3.set(p.x, p.y, T.Z), '#fff3c0', 4, 0.2, 0.6);
  if (!settle()) return; const n = stack.length;
  if (n >= T.BIG_AT && !land.big) { land.big = true; seen.add('big'); voice.word('Big!', () => head(toto), { cls: 'big', by: 'toto', pitch: clamp(1.15 * toto.k, 0.3, 2) }); cheer(toto, 3); }
  else if (n >= T.MORE_AT && p.kind !== 'top') { if (voice.word('More!', () => head(toto), { cls: 'shout', by: 'toto', pitch: clamp(1.15 * toto.k, 0.3, 2) })) cheer(toto, 1); }
  if (p.kind === 'top' && n >= 3) gulp(toto, 0.9);                                    // 뚜껑 빵을 덮으면 토토가 한입에
  if (R) R.landed(p);
}
function cheer(m, claps) { if (m.brain.busy) return; m.brain.run(async tok => { m.actor.setMood('want', 1.2); m.actor.pose('reach', 1); for (let i = 0; i < claps * 2; i++) { tone(900, 500, 0.05, { g: 0.1 }); await m.brain.wait(tok, 0.16); } m.actor.pose('reach', 0); say(m, 'want'); await m.brain.wait(tok, 0.3); }); }
/** 한입에: 위에서부터 하나씩 입으로 빨려 들어간다. 먹은 만큼 잠깐 통통해진다. */
function gulp(m, after = 0) {
  if (!stack.length || m.gulping) return; m.gulping = true; seen.add('gulp'); land.big = false;
  m.brain.run(async tok => {
    await m.brain.wait(tok, after); m.actor.setMood('want', 9); m.actor.pose('lean', 1); say(m, 'want'); await m.brain.wait(tok, 0.35);
    while (stack.length) { const p = stack.pop(); p.state = 'eat'; p.into = m; p.t = 0; m.ate++; m.s.sizeTo = Math.min(T.SCALE[m.name] * 1.5, m.s.sizeTo + 0.035); m.s.sizeV += 0.5; sfx.munch(1); await m.brain.wait(tok, 0.13); }
    m.actor.pose('lean', 0); for (let i = 0; i < 4; i++) { m.actor.setMood(i % 2 ? 'chewB' : 'chewA', 0.3); await m.brain.wait(tok, 0.15); } sfx.gulp();
    voice.word('Yummy!', () => head(m), { cls: 'yum', by: m.name, pitch: clamp(1.15 * m.k, 0.3, 2) }); m.actor.act('jump', { mood: 'joy' }); say(m, 'yum'); await m.brain.wait(tok, 0.9);
    tone(140, 70, 0.45, { type: 'sawtooth', g: 0.12 }); m.s.sizeV -= 1.2; m.actor.setMood('smile', 1.5); await m.brain.wait(tok, 1.2); m.s.sizeTo = T.SCALE[m.name]; m.gulping = false; touched = clock;
  });
}
/** 가만두면 모모가 맨 위의 것을 슬쩍 집어 먹는다. */
function sneak() { const p = stack.pop(); if (!p) return; seen.add('sneak'); touched = clock; momo.brain.run(async tok => { momo.actor.pose('reach', 1); momo.actor.setMood('want', 0.6); await momo.brain.wait(tok, 0.3); p.state = 'eat'; p.into = momo; p.t = 0; sfx.munch(2); await momo.brain.wait(tok, 0.5); momo.actor.pose('reach', 0);
  voice.word('Yummy!', () => head(momo), { cls: 'yum', by: 'momo', pitch: clamp(1.15 * momo.k, 0.3, 2) }); momo.actor.act('jump', { mood: 'joy' }); say(momo, 'yum'); if (!toto.brain.busy) { toto.actor.setMood('pout', 1.6); toto.actor.lookAt(head(momo)); } await momo.brain.wait(tok, 0.9); }); }

// ───────────────────────── 손 ─────────────────────────
const P = { down: false, x: 0, y: 0, piece: null };
function pieceAt(x, y) { let best = null, bd = T.PICK_PX; for (const p of pieces) { if (p.state === 'eat' || (p.state === 'stack' && p !== stack[stack.length - 1])) continue; const c = stage.screenOf(v3.set(p.x, p.y, T.Z)), d = Math.hypot(c.x - x, c.y - y); if (d < bd) { bd = d; best = p; } } return best; }   // 쌓인 것은 맨 위만 집을 수 있다
function monsterAt(x, y) { for (const m of monsters) { const c = stage.screenOf(v3.set(m.s.pos.x, m.s.y + 0.6 * m.s.size, m.s.pos.z)); if (Math.hypot(c.x - x, c.y - y) < T.PICK_PX * 1.5 * m.s.size) return m; } return null; }
function grab(p) { if (p.state === 'tray') { p.left = T.RESPAWN; } else if (p.state === 'stack') stack.pop(); P.piece = p; p.state = 'held'; p.vx = p.vy = p.va = 0; p.popV = 4; touched = clock; sfx.grab(); voice.word(p.K.name, () => top(p), { name: true, by: p.kind }); }
function letGo() { const p = P.piece; if (!p) return; P.piece = null; if (p.state !== 'held') return; p.state = 'fly'; const sp = Math.hypot(p.vx, p.vy) * T.THROW, k = sp > T.THROW_MAX ? T.THROW_MAX / sp : 1; p.vx *= T.THROW * k; p.vy *= T.THROW * k; p.va = clamp(-p.vx * 1.2, -6, 6) * (Math.abs(p.vx) > 2 ? 1 : 0); }
function tapMonster(m) { if (stack.length && !m.gulping) { gulp(m); return; } voice.word(MNAME[m.name], () => head(m), { name: true, by: m.name }); if (!m.brain.busy) m.brain.run(async tok => { m.actor.act('surprise', { mood: 'joy' }); say(m, 'joy'); await m.brain.wait(tok, 0.9); }); }
function down(x, y) { P.down = true; P.x = x; P.y = y; unlock(); if (R) R.touch(); const p = pieceAt(x, y); if (p) { grab(p); return; } if (R && R.tap(x, y)) return; const m = monsterAt(x, y); if (m) tapMonster(m); }
canvas.addEventListener('pointerdown', e => { try { canvas.setPointerCapture(e.pointerId); } catch (_) {} down(e.clientX, e.clientY); });
canvas.addEventListener('pointermove', e => { P.x = e.clientX; P.y = e.clientY; });
const up = () => { P.down = false; letGo(); }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
sndEl.classList.toggle('off', isMuted()); sndEl.addEventListener('click', () => { setMuted(!isMuted()); sndEl.classList.toggle('off', isMuted()); });
document.getElementById('again').addEventListener('click', () => voice.again());

// ───────────────────────── 매 장면 ─────────────────────────
function stepPiece(p, dt) {
  const K = p.K, floor = 0.02 + K.h / 2;
  if (p.left > 0 && (p.left -= dt) <= 0) { spawn(p.kind); sfx.pop(); }
  if (p.state === 'held') {
    if (stage.worldOn(plane, P.x, P.y - T.LIFT_PX, v3)) { const k = 1 - Math.exp(-T.FOLLOW * dt), nx = p.x + (clamp(v3.x, -4.5, 4.5) - p.x) * k, ny = p.y + (Math.max(floor, v3.y) - p.y) * k; p.vx += ((nx - p.x) / dt - p.vx) * 0.35; p.vy += ((ny - p.y) / dt - p.vy) * 0.35; p.x = nx; p.y = ny; p.a += (clamp(-p.vx * 0.05, -0.4, 0.4) - p.a) * Math.min(1, 10 * dt); }
  } else if (p.state === 'fly' || p.state === 'loose') {
    p.vy -= T.GRAVITY * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
    if (p.state === 'fly' && p.vy <= 0) {                                              // 내려오다가 받침(맨 위 재료나 도마)에 얹힌다
      const under = stack[stack.length - 1], ux = under ? under.sx : 0, uw = under ? under.K.w : T.BOARD_W, ty = topY();
      if (p.y - K.h / 2 <= ty && p.y > ty - 0.25 && Math.abs(p.x - ux) < (uw + K.w) / 2 * T.LAND * (under ? 1 : 0.75)) { p.y = ty + K.h / 2; p.a = 0; p.vx = p.vy = p.va = 0; land(p); return draw(p, dt); }
    }
    if (p.y < floor) { p.y = floor; const hit = -p.vy; if (hit > 1.6) { p.vy = hit * 0.35; p.vx *= 0.7; sfx.bounce(hit / 8); } else { p.vy = 0; p.vx *= Math.max(0, 1 - (p.kind === 'tomato' ? 1.2 : 5) * dt); p.va = p.kind === 'tomato' ? -p.vx / 0.38 : p.va * Math.max(0, 1 - 8 * dt); if (p.state === 'fly') { p.state = 'loose'; p.t = T.LOOSE_FOR; } } }   // 토마토는 데굴데굴 굴러간다
    if (p.state === 'loose') { for (const m of monsters) if (!m.gulping && Math.hypot(p.x - m.mp.x, p.y - m.mp.y) < T.EAT_R * m.s.size && p.y > 0.3) { p.state = 'eat'; p.into = m; p.t = 0; seen.add('catch'); sfx.munch(1); m.actor.setMood('joy', 0.8); return draw(p, dt); }   // 쏟아지는 것을 받아먹는다
      if ((p.t -= dt) <= 0 || Math.abs(p.x) > 5.2) { p.state = 'eat'; p.into = null; p.t = 0; } }
  } else if (p.state === 'stack') { const i = stack.indexOf(p); let y = BASE; for (let j = 0; j < i; j++) y += stack[j].K.h; p.y = y + K.h / 2; p.x = p.sx + sway.a * (p.y - BASE); p.a = -sway.a * 0.9; }
  else if (p.state === 'eat') { p.t += dt; const k = clamp(p.t / 0.16, 0, 1); if (p.into) p.obj.position.lerp(p.into.mouth, k); p.obj.scale.setScalar(Math.max(0.01, 1 - k)); if (k >= 1) { scene.remove(p.obj); pieces.splice(pieces.indexOf(p), 1); } return; }
  draw(p, dt);
}
function draw(p, dt) { p.popV += (160 * (1 - p.pop) - 13 * p.popV) * dt; p.pop += p.popV * dt; p.obj.position.set(p.x, p.y, T.Z); p.obj.rotation.set(0, p.kind === 'cheese' ? 0.6 : 0, p.a); p.obj.scale.setScalar(Math.max(0.01, p.pop) * (p.state === 'held' ? 1.08 : 1)); }
function step(dt) {
  clock += dt; if (R) R.tick(dt);
  sway.v += (-T.SWAY_K * sway.a - T.SWAY_C * sway.v) * dt; sway.a += sway.v * dt;                 // 쌓은 것이 휘청인다 — 너무 기울면 위쪽이 쏟아진다
  if (Math.abs(sway.a) > T.SWAY_MAX / Math.max(1, stack.length / 5) && stack.length >= 3) { topple(Math.ceil(stack.length / 3), Math.sign(sway.a)); sway.v *= 0.3; }
  for (const p of [...pieces]) stepPiece(p, dt);
  for (const m of monsters) { const { actor, s } = m; s.y = T.STAND_Y; m.mouth.set(s.pos.x, s.y + 0.6 * s.size, s.pos.z + 0.31 * s.size); const sc = stage.screenOf(m.mouth); stage.worldOn(plane, sc.x, sc.y, m.mp);
    if (!m.brain.busy) actor.lookAt(P.piece ? v3.set(P.piece.x, P.piece.y, T.Z) : stack.length ? v3.set(stack[stack.length - 1].x, topY(), T.Z) : camera.position);
    m.brain.tick(dt); actor.update(dt); }
  if (stack.length && !P.piece && !momo.brain.busy && !toto.gulping && clock - touched > T.SNEAK) sneak();
  stage.st.lift = Math.max(0, topY() - T.LIFT_FROM) * T.LIFT_K; voice.tick(dt); fx.tick(dt);
}

// ───────────────────────── 2판 — 모모가 손으로 수를 보이며 주문한다(판이 2 일 때만) ─────────────────────────
if (R2) {
  const errors = []; addEventListener('error', e => errors.push('error: ' + (e.message || e))); addEventListener('unhandledrejection', e => errors.push('rejection: ' + (e.reason && e.reason.message || e.reason)));
  const [{ createCue }, { createFirst }, { LAB }, pack2] = await Promise.all([import('../../engine/ask.js?v=81'), import('../../engine/first.js?v=1'), import('../../data/lab.js'), load('burger_r2')]);      // 2판의 부품 · 모형은 2판일 때만 받는다
  const part2 = {}; pack2.scene.traverse(o => { if (o.isMesh) part2[o.name] = o; });
  const cap = w => w.charAt(0).toUpperCase() + w.slice(1), toks = q => String(q).toLowerCase().replace(/[!?,.]/g, '').split(/\s+/).filter(Boolean);
  const W2 = Object.fromEntries(R2.words.map(x => [x.w, cap(x.w) + '!'])), HIGH = 'tall', NUMS = R2.words.map(x => x.w).filter(w => w !== HIGH);      // 낱말의 글은 자료에서(첫 글자만 크게) · 높이의 낱말 · 세는 낱말(자료의 차례 = 하나 · 둘 · 셋)
  if (!W2[HIGH]) errors.push('자료에 없는 2판 낱말: ' + HIGH);
  const NOFIRST = Q.has('nofirst'), log = [], vA = new THREE.Vector3(), vB = new THREE.Vector3(), vE = new THREE.Vector3(), vRing = new THREE.Vector3(), mk = momo.k, wait = (tok, t) => momo.brain.wait(tok, t);
  // ── 도착한 것: 주문 방울(모모 머리 위 — 늘 떠 있다). 안에 흐린 빵이 주문한 수만큼, 얹을 때마다 노릇한 빵으로 채워진다. 말로 조를 때 · 주문 사이에는 작은 햄버거 하나
  const B = new THREE.Group(); B.position.set(...T2.BUBBLE); B.scale.setScalar(0.001); scene.add(B);
  part2.bubble.material = part2.bubble.material.clone(); part2.bubble.material.emissive = new THREE.Color('#ffe2cc'); part2.bubble.material.emissiveIntensity = 0.1; B.add(part2.bubble);
  const slots = NUMS.map(() => { const g = new THREE.Group(), ghost = part2.slot.clone(), bun = part2.token.clone(); g.add(ghost, bun); g.rotation.x = T2.TILT; g.position.set(0, T2.SLOT_Y, T2.SLOT_Z); g.scale.setScalar(0.001); bun.scale.setScalar(0.001); B.add(g); return { g, bun, k: 0, v: 0, f: 0, fv: 0, on: false, full: false }; });
  const mini = new THREE.Group(); mini.add(part2.mini); mini.rotation.x = T2.TILT * 0.6; mini.position.set(0, T2.SLOT_Y, T2.SLOT_Z + 0.06); B.add(mini);
  const Bs = { k: 0, v: 0, t: 0, mk: 0, mv: 0, pulse: T2.PULSE, came: false };
  // ── 주문: mode = none(주문 사이) · order(모모의 주문 — 수가 보인다) · ask(말로 조르는 중 — 수는 귀로) · self(모모가 제 손으로). n = 주문한 수 · base = 주문할 때 쌓여 있던 수 · k = 그 뒤로 얹은 수
  const O = { mode: 'none', n: 0, base: 0, k: 0, changeT: -99, shown: false, revT: 0, doneT: -1, nextAt: T2.ORDER_AT, i: 0, a: null, pleadT: 0 };
  const boardTop = out => out.set(stack.length ? stack[stack.length - 1].sx : 0, topY() + 0.2, T.Z);
  /** 모모가 손가락을 들고 n 번 까딱인다(공통 클립 count — 까딱할 때마다 방울에 빵 자리가 하나씩 뜬다. n 번째 까딱에서 손을 든 채 멈췄다 내린다).
   *  count 클립이 없으면 손을 n 번 든다(oneMore). 까딱의 때는 클립의 tick(자료 gogo_clips.json), 없으면 T2.BEAT 간격. */
  const CNT = momo.actor.acts.count && momo.actor.info.count && momo.actor.info.count.tick, cntA = momo.actor.acts.count;
  const beatAt = i => CNT && CNT[i] != null ? CNT[i] : i * T2.BEAT;
  const gesture = n => { if (momo.brain.busy || momo.gulping) return; momo.brain.run(async tok => {
    momo.actor.lookAt(camera.position);
    if (CNT && n <= CNT.length) {
      momo.actor.act('count', { mood: 'want', hold: T2.HOLD + 0.4 }); const stop = CNT[n - 1] + 0.18; await wait(tok, stop);
      if (n < CNT.length) { cntA.paused = true; await wait(tok, T2.HOLD + 0.25); cntA.paused = false; if (momo.s.act && momo.s.act.name === 'count') momo.s.act = null; }
      else await wait(tok, Math.max(0, momo.actor.info.count.dur - stop));
    } else for (let i = 0; i < n; i++) { momo.actor.act('oneMore', { mood: 'want', hold: i === n - 1 ? T2.HOLD : 0 }); await wait(tok, T2.BEAT); }
    say(momo, 'want'); await wait(tok, T2.HOLD); }); };
  function order(n) { Object.assign(O, { mode: 'order', n, base: stack.length, k: 0, shown: true, revT: clock, doneT: -1, a: null }); for (const s of slots) s.on = false; log.push('order:' + n); gesture(n); }
  function endOrder() { Object.assign(O, { mode: 'none', n: 0, shown: false, doneT: -1, a: null, nextAt: clock + T2.NEXT }); }
  /** 새 낱말 — 자료의 이름(one · two · three · tall)으로만 부른다. demo = 몬스터가 해 보이며 낸 것. 같은 순간에 다른 말(More! · Big!)이 나왔으면 조금 뒤에 낸다. */
  const says = []; let saidN = 0;
  const say2 = (k, p, demo) => { if (!W2[k]) { errors.push('자료에 없는 2판 낱말: ' + k); return; } says.push({ k, p, demo, t: voice.said.length > saidN || says.length ? T2.AFTER : 0 }); pump(0); };
  function pump(dt) {
    const q = says[0]; if (!q || (q.t -= dt) > 0) return; says.shift(); demoSay = q.demo;
    const ok = voice.word(W2[q.k], () => top(q.p), { cls: q.k === HIGH ? 'big' : 'shout', by: 'momo', pitch: clamp(1.15 * mk, 0.3, 2) }); demoSay = false;
    if (ok && q.demo) R.shownAt = clock; if (says[0]) says[0].t = Math.max(says[0].t, T2.AFTER);
  }
  /** 재료 하나가 제 발로 도마 위(쌓인 것의 맨 위)로 폴짝 올라간다. 맨 아래는 빵, 그다음은 차례대로. 접시가 다 비어 있으면 아무 일도 없다(null). */
  const hops = [], trayOf = kind => pieces.find(q => q.kind === kind && q.state === 'tray' && q.pop > 0.8); let ci = 0, zig = 1;
  function serve(demo) {
    let p = !stack.length && !hops.length ? trayOf('bun') : null;
    for (let i = 0; i < T2.CYCLE.length && !p; i++) { p = trayOf(T2.CYCLE[(ci + i) % T2.CYCLE.length]); if (p) ci = (ci + i + 1) % T2.CYCLE.length; }
    if (!p) return null; p.state = 'hop'; p.left = T.RESPAWN; p.demo = !!demo; p.popV = 4; zig = -zig; hops.push({ p, t: 0, x0: p.x, y0: p.y, off: zig * T2.HOP_OFF }); sfx.whoosh(); touched = clock; return p;
  }
  function stepHops(dt) {
    for (const h of [...hops]) {
      const p = h.p; if (p.state !== 'hop') { hops.splice(hops.indexOf(h), 1); continue; }                 // 날아가는 것을 아이가 낚아챘다
      h.t += dt; const k = clamp(h.t / T2.HOP, 0, 1), e = k * k * (3 - 2 * k), under = stack[stack.length - 1], tx = (under ? under.sx : 0) + h.off, ty = topY() + p.K.h / 2;
      p.x = h.x0 + (tx - h.x0) * e; p.y = h.y0 + (ty - h.y0) * k + T2.HOP_ARC * 4 * k * (1 - k); p.a = -Math.sign(tx - h.x0) * 0.5 * Math.sin(k * Math.PI);
      if (k >= 1) { hops.splice(hops.indexOf(h), 1); p.x = tx; p.y = ty; p.a = 0; p.vx = p.vy = p.va = 0; land(p); }
    }
  }
  /** 토토가 한 장 얹어 보인다(해 보이기 — 아이가 한 일이 아니다). */
  const toss = () => { if (toto.brain.busy || toto.gulping) { serve(true); return; } toto.brain.run(async tok => { toto.actor.pose('reach', 1); toto.actor.setMood('joy', 0.9); await toto.brain.wait(tok, 0.25); serve(true); await toto.brain.wait(tok, 0.45); toto.actor.pose('reach', 0); }); };
  const slotAt = (i, out) => out.set((i - (O.n - 1) / 2) * T2.SLOT_DX, T2.SLOT_Y, T2.SLOT_Z).multiplyScalar(B.scale.x).add(B.position);
  /** 주문한 수를 다 채웠다: 방울의 빵이 반짝이고 모모가 좋아한다. 조금 있다 다음 주문. */
  function fulfil() {
    O.doneT = clock; sfx.spark(true); log.push('full:' + O.n); for (let i = 0; i < O.n; i++) fx.spark(slotAt(i, vA), '#ffe9a0', 6, 0.12, 0.8);
    if (!momo.brain.busy && !momo.gulping) momo.brain.run(async tok => { await wait(tok, 0.4); momo.actor.act('cheer', { mood: 'joy' }); say(momo, 'joy'); await wait(tok, 1.1); });
  }
  /** 쌓은 것이 모모의 눈높이를 넘었다. */
  function tallNow(p, demo) {
    R.tall = true; seen.add('tall'); say2(HIGH, p, demo); sfx.spark(true); for (let y = BASE; y < topY(); y += 0.1) fx.spark(vA.set(p.sx, y, T.Z + 0.3), '#fff3b0', 2, 0.16, 0.5, { up: true });
    if (!momo.brain.busy && !momo.gulping) momo.brain.run(async tok => { momo.actor.lookAt(boardTop(vB)); momo.actor.act('reachHigh', { mood: 'wow', hold: 0.5 }); say(momo, 'wow'); await wait(tok, 1.2); });
  }

  // ── 첫 해 보이기(engine/first.js): 모모가 주문한 뒤 토토가 한 장 얹어 보이고(낱말이 나온다) → 방울에 빛 고리. 손을 쉬면 한 장 더(많이 쌓였으면 모모가 손짓만 다시)
  const first = createFirst({ scene, stage, cfg: LAB.firstTouch, brain: momo.brain, holding: () => P.down, moving: () => false, off: NOFIRST });
  const firstSt = { first: {
    show() {
      R.showT = clock;
      if (O.mode === 'order' && O.doneT < 0 && stack.length < T2.DEMO_MAX && !toto.gulping) { toss(); momo.brain.run(async tok => { momo.actor.setMood('want', 1.2); momo.actor.lookAt(boardTop(vB)); await wait(tok, T2.HOP + 0.6); }); }
      else if (O.mode === 'order' && O.doneT < 0) gesture(O.n);
    },
    ready: () => R.shownAt > R.showT,
    ring: () => vRing.copy(B.position).setZ(B.position.z + 0.25),
    r: () => T2.RING_R,
  } };

  // ── 부탁(engine/ask.js 의 createCue 를 engine/act.js 의 req 꼴 그대로): 모모가 쉴 때 조른다. 문장은 자료(R2.asks), 때와 도움은 자료(LAB.ask)
  const hintAt = g => (LAB.ask.hints.find(h => h.give === g) || {}).at, askHints = [{ at: 0, give: 'say' }, { at: hintAt('gaze'), give: 'point' }, { at: hintAt('show'), give: 'show' }, { at: hintAt('drop'), give: 'self' }];
  const req = createCue({ stage, actor: momo.actor, brain: momo.brain, voice, learn, hints: askHints, words: LAB.words, cfg: { minActs: LAB.ask.minActs, heardAtLeast: LAB.ask.heardAtLeast, gap: LAB.ask.every, idleMax: 1e9 }, muted: isMuted,
    voiceK: () => mk * momo.s.size ** -0.9, head: out => out.copy(B.position).setY(B.position.y + T2.SAY_UP) });      // 부탁의 글은 방울 위에 뜬다(방울 안의 그림을 가리지 않게)
  // 들어준 것으로 보는 조건: 세는 부탁 = 조른 뒤로 꼭 그 수만큼 얹고 손을 멈췄다(put=낱말) · 높이 부탁 = 쌓은 것이 모모의 눈높이를 넘었다(high=tall)
  const asks = R2.asks.map(q => { const w = toks(q)[0], n = NUMS.indexOf(w) + 1; if (!W2[w]) { errors.push('2판 부탁을 놀이가 모른다: ' + q); return null; }
    return { say: q, thing: n ? 'order' : 'stack', want: (n ? 'put=' : 'high=') + w, words: [w], n, game: HOME[w] && HOME[w] !== 'burger' ? 'ask-cross' : 'ask' }; }).filter(Boolean);
  const askSt = a => ({
    read: key => key === 'high' ? (R.tall ? HIGH : '') : key === 'put' ? (O.mode === 'ask' && O.a === a && O.k >= 1 && O.k <= NUMS.length && clock - O.changeT >= T2.SETTLE ? NUMS[O.k - 1] : '') : '',
    at: out => boardTop(out),
    /** 조르기 시작: 방울에서 수가 사라지고 작은 햄버거만 뜬다(몇 장인지는 귀로 알아들어야 한다). 여기서부터 얹은 수를 센다. */
    begin(q) { Object.assign(O, { mode: 'ask', a: q, n: q.n, base: stack.length, k: 0, changeT: clock, shown: false, doneT: -1, pleadT: T2.PLEAD }); if (!momo.brain.busy) momo.actor.act('ask'); },
    /** 몸으로 흉내: 수 = 손을 그만큼 들고 방울에 빵 자리가 그 수만큼 뜬다 · Tall = 발돋움해 팔을 높이 뻗는다(낱말은 내지 않는다). */
    mime(w, on) {
      if (w === HIGH) { if (on) momo.actor.act('reachHigh', { mood: 'wow', hold: T2.MIME_HOLD }); else if (momo.s.act && momo.s.act.name === 'reachHigh') momo.s.act = null; }
      else if (on && O.mode === 'ask') { O.shown = true; O.revT = clock; for (const s of slots) s.on = false; gesture(O.n); }
    },
    /** 끝까지 안 들어주면 모모가 제 손으로 그만큼 얹고(세면서) 웃는다. */
    self(q) {
      log.push('self:' + q.say); if (momo.gulping) return;                                 // 먹는 중이면 그냥 잊는다
      Object.assign(O, { mode: 'self', a: null, n: q.n, base: stack.length, k: 0, shown: !!q.n, doneT: -1 });
      momo.brain.run(async tok => {
        chirp('giggle', mk); momo.actor.pose('reach', 1); await wait(tok, 0.3);
        if (q.n) for (let i = 0; i < q.n; i++) { serve(true); await wait(tok, T2.HOP + 0.3); } else for (let i = 0; i < T2.SELF_MAX && !R.tall; i++) { serve(true); await wait(tok, T2.HOP + 0.15); }
        momo.actor.pose('reach', 0); momo.actor.act('cheer', { mood: 'joy' }); say(momo, 'joy'); await wait(tok, 1.2);
      });
    },
    done(q, lv) { log.push('done:' + q.say + ':' + lv); if (!momo.brain.busy && !momo.gulping) momo.brain.run(async tok => { momo.actor.act('cheer', { mood: 'joy' }); await wait(tok, 1.2); }); },
  });
  const RQ = { t: 0, last: null, off: Q.has('noask') };
  function askLoop(dt) {
    RQ.t += dt; if (RQ.off || req.active || momo.brain.busy || momo.gulping || P.down || O.mode === 'self' || hops.length) return;
    if (RQ.t < LAB.ask.firstAfter || (first.F.acts < LAB.firstTouch.untilActs && !NOFIRST) || req.K.idle < LAB.ask.idle) return;
    let best = null, br = 9; for (const a of asks) { if (a === RQ.last || learn.count(a.words[0]) < LAB.ask.heardAtLeast || (!a.n && R.tall)) continue; const r = ladder.rung(a.words[0]); if (r < br) { br = r; best = a; } }      // 덜 자란 낱말부터 · 두 번 넘게 들은 낱말만 · 이미 높으면 Tall 은 조르지 않는다
    if (!best) return; if (req.fire(best, askSt(best))) RQ.last = best; else RQ.t = LAB.ask.firstAfter - 4;
  }

  const spots = { order: () => vA.copy(B.position) }; for (const m of monsters) spots[m.name] = () => vA.set(m.s.pos.x, m.s.y + 0.6 * m.s.size, m.s.pos.z);
  const pressAt = async (x, y, tick) => { down(x, y); for (let i = 0; i < 3; i++) await tick(); up(); };
  R = { errors, first, req, asks, O, hops, tall: false, eyeY: 9, showT: 0, shownAt: -1,
    /** 아이가 화면을 건드렸다. */
    touch() { first.touch(); req.touch(); },
    /** 주문 방울을 눌렀나 — 눌렀으면 재료 하나가 제 발로 올라간다(방울이 꿀렁). */
    tap(x, y) {
      if (!Bs.came) return false; const c = stage.screenOf(B.position), e = stage.screenOf(vA.copy(B.position).add(vB.set(T2.HIT[0], T2.HIT[1], 0)));
      if (Math.abs(x - c.x) > Math.abs(e.x - c.x) || Math.abs(y - c.y) > Math.abs(e.y - c.y)) return false;
      Bs.v -= 5; if (!serve(false)) sfx.tick(); return true;
    },
    /** 재료 하나가 쌓였다(끌어 얹었든 제 발로 올라갔든). 주문 뒤로 얹은 수를 센다 — 그 수의 낱말이 얹은 것 위에 뜬다. */
    landed(p) {
      const demo = !!p.demo; p.demo = false; if (!demo) { first.act(); req.act(); }
      O.base = Math.min(O.base, stack.length - 1); const k = stack.length - O.base, lim = (O.mode === 'order' && O.doneT < 0) || O.mode === 'self' ? O.n : O.mode === 'ask' && O.n ? NUMS.length : 0;
      if (k >= 1 && k <= lim) {
        say2(NUMS[k - 1], p, demo); tone(660 + 110 * k, 880 + 110 * k, 0.09, { type: 'triangle', g: 0.1 }); if (!momo.brain.busy && !momo.gulping) momo.actor.act('oneMore', { mood: 'joy' });      // 모모가 손을 들어 센다
        if (O.mode === 'order' && k === O.n) fulfil();
      }
      if (!R.tall && topY() > R.eyeY) tallNow(p, demo);
    },
    tick(dt) {
      saidN = voice.said.length; pump(dt); stepHops(dt);
      // 얹은 수(쌓인 것이 먹히거나 무너지면 처음부터 다시 센다)
      O.base = Math.min(O.base, stack.length); const k = stack.length - O.base; if (k !== O.k) { O.k = k; O.changeT = clock; }
      // 모모의 눈높이(아이 눈에 보이는 대로 — 재료가 쌓이는 면에 비춘 높이)
      v3.set(momo.s.pos.x, T.STAND_Y + T2.EYE * T.SCALE.momo, momo.s.pos.z + T2.EYE_Z * T.SCALE.momo); const sc = stage.screenOf(v3); if (stage.worldOn(plane, sc.x, sc.y, vE)) R.eyeY = vE.y;
      if (R.tall && topY() < R.eyeY - T2.TALL_BACK) R.tall = false;
      // 주문의 차례
      if (O.mode === 'ask' && !req.active) endOrder(); else if (O.mode === 'self' && !momo.brain.busy) endOrder(); else if (O.mode === 'order' && O.doneT >= 0 && clock - O.doneT > T2.DONE_SHOW) endOrder();
      if (O.mode === 'none' && clock >= O.nextAt && !req.active && !momo.gulping) order(T2.SEQ[O.i++ % T2.SEQ.length]);
      if (cntA && cntA.paused && !(momo.s.act && momo.s.act.name === 'count')) cntA.paused = false;      // 까딱이다 끊겼으면 멈춘 손을 풀어 둔다
      if (O.pleadT > 0 && ((O.pleadT -= dt) <= 0 || !req.active || P.piece) && momo.s.act && momo.s.act.name === 'ask') { momo.s.act = null; O.pleadT = 0; }
      first.tick(dt, firstSt); askLoop(dt); req.tick(dt);
      // 방울: 톡 튀어나오고 · 숨 쉬듯 떠 있고 · 주문이 남아 있으면 가끔 통통
      if (!Bs.came && clock >= T2.ARRIVE) { Bs.came = true; sfx.pop(); fx.spark(B.position, '#fff3c4', 12, 0.5, 1); }
      Bs.t += dt; Bs.v += (130 * ((Bs.came ? 1 : 0) - Bs.k) - 13 * Bs.v) * dt; Bs.k = Math.max(0.001, Bs.k + Bs.v * dt);
      if (O.mode === 'order' && O.doneT < 0 && (Bs.pulse -= dt) <= 0) { Bs.pulse = T2.PULSE; Bs.v += 1.6; }
      { const bk = Bs.k * T2.BIG; B.scale.set(bk * (1 + 0.012 * Math.sin(Bs.t * 2.3)), bk * (1 - 0.012 * Math.sin(Bs.t * 2.3)), bk); } B.position.y = T2.BUBBLE[1] + Math.sin(Bs.t * 1.7) * 0.025;
      slots.forEach((s, i) => {
        const vis = O.shown && i < O.n && clock >= O.revT + (O.mode === 'self' ? i * T2.BEAT : beatAt(i)), full = vis && i < O.k; if (vis && !s.on) { s.on = true; if (O.mode !== 'self') tone(520 + 90 * i, 640 + 90 * i, 0.07, { type: 'triangle', g: 0.09 }); } if (!vis) s.on = false;
        if (full && !s.full) s.fv += 7; s.full = full;
        s.v += (150 * ((vis ? 1 : 0) - s.k) - 14 * s.v) * dt; s.k = Math.max(0.001, s.k + s.v * dt); s.fv += (170 * ((full ? 1 : 0) - s.f) - 13 * s.fv) * dt; s.f = Math.max(0.001, s.f + s.fv * dt);
        if (vis) s.g.position.x = (i - (O.n - 1) / 2) * T2.SLOT_DX; s.g.scale.setScalar(s.k * T2.SLOT_BIG); s.bun.scale.setScalar(s.f); s.g.rotation.z = full ? Math.sin(Bs.t * 3 + i) * 0.06 : 0;
      });
      const showMini = !O.shown; Bs.mv += (130 * ((showMini ? 1 : 0) - Bs.mk) - 14 * Bs.mv) * dt; Bs.mk = Math.max(0.001, Bs.mk + Bs.mv * dt); mini.scale.setScalar(Bs.mk * 1.15); mini.rotation.y = Math.sin(Bs.t * 1.3) * 0.5;
    },
    summary: () => ({ arrived: ['order'], order: O.mode + (O.n ? ':' + O.n : '') + ' k' + O.k, tall: R.tall, eye: +R.eyeY.toFixed(2), first: first.summary(), req: req.summary(), log }),
    auto: {
      enter: () => first.enter(),
      tapRing: async (a, b, tick) => { const p = first.ringScreen(); if (!p) { errors.push('tapRing: 빛 고리가 없다'); return; } await pressAt(p.x, p.y, tick); },
      press: async (a, b, tick) => { const f = spots[a]; if (!f) { errors.push('press: 모르는 곳 ' + a); return; } const p = stage.screenOf(f()); await pressAt(p.x, p.y, tick); },
      ask: a => { const q = asks[+a || 0]; if (!q) { errors.push('ask: 없는 부탁 ' + a); return; } req.force(q, askSt(q)); },
      acts: a => { for (let i = 0; i < (+a || 4); i++) { first.act(); req.act(); } },
    },
  };
  first.enter();
}
// ───────────────────────── 돌리기 ─────────────────────────
const summary = () => ({ ...(R ? { round: ROUND } : {}), stack: stack.map(p => p.kind + (p.sx >= 0 ? '+' : '') + p.sx.toFixed(2)), height: +topY().toFixed(2), sway: +sway.a.toFixed(2), pieces: pieces.length, monsters: Object.fromEntries(monsters.map(m => [m.name, `${m.s.mood} ate${m.ate} size${m.s.size.toFixed(2)}`])),
  said: voice.said, seen: [...seen], learned: learn.log.length, ...(R ? { r2: R.summary() } : {}), errors: [...(R ? R.errors : []), ...monsters.flatMap(m => m.brain.errors)] });
window.__lab = { T, M, pieces, stack, step, summary, stage, grab, letGo, P, sway };
const put = (x, y) => { const c = stage.screenOf(v3.set(x, y, T.Z)); P.x = c.x; P.y = c.y + T.LIFT_PX; };
if (AUTO) runAuto(stage, { step, summary, commands: {
  put: async (a, b, tick) => { let p; for (let i = 0; i < 90 && !(p = pieces.find(q => q.kind === a && q.state === 'tray' && q.pop > 0.8)); i++) await tick(); grab(p); const x1 = +(b || 0), y1 = topY() + 0.55;
    for (let i = 1; i <= 16; i++) { put(p.K.at + (x1 - p.K.at) * i / 16, 0.3 + (y1 + 0.5 - 0.3) * Math.sin(Math.PI / 2 * i / 16)); await tick(); } for (let i = 1; i <= 8; i++) { put(x1, y1 + 0.5 - 0.5 * i / 8); await tick(); } for (let i = 0; i < 8; i++) await tick(); p.vx = p.vy = 0; letGo(); for (let i = 0; i < 40; i++) await tick(); },
  eat: a => tapMonster(M[a]),
  ...(R ? R.auto : {}),
} }); else { stage.play(step); document.title = 'READY ' + document.title; }
