/* 몬스터 식당 · 배고픈 몬스터 — 통합 설계서 §13 「먹이 주기」(L1-5-1).
 * 하는 일은 하나: 음식을 집어 몬스터 입에 넣는다(끌어도 되고 던져도 된다). 맛마다, 몬스터마다 반응이 다르다.
 * 몬스터 넷: Momo 분홍 · 먹보 / Bobo 파랑 · 소심 / Gogo 초록 · 호기심 / Toto 노랑 · 장난꾸러기.
 * 정답 · 점수 · 시간제한 · 설명 글 없음. 영어는 집을 때 음식 이름, 먹었을 때 맛 한마디(Yummy! · Sour! · Hot!), 몬스터를 만지면 이름.
 * 확인용 주소: ?mute · ?auto=명령,…(feed:몬스터:음식 · drop:음식 · throw:음식:가로:세로 · tap:몬스터 · step:초) → 끝나면 제목에 상태.
 *
 * 2판(학습설계 v1 · 3장 · 자료 data/learn.js 의 acts.restaurant.r2) — 판이 2 일 때만 만들고 · 받고 · 돈다(아래 「2판」 마디 하나에 모았다. 1판이면 R 이 null 이고 아무것도 달라지지 않는다).
 *   도착: 조리대 가운데 앞줄에 나무 쟁반 · 아이스크림 통 · 꿀단지(assets/restaurant_r2.glb). 먹는 것 = 통에 꽂힌 콘 아이스크림(icecream) · 단지에 꽂힌 꿀 막대(honey).
 *   새 낱말(자료의 그 때에만): Sweet = 꿀 · 케이크를 먹고 볼이 발그레해질 때 / Cold = 아이스크림을 먹고 파래져 떨 때 / Full = 아이가 먹인 다섯 번째를 먹고 끄윽 할 때.
 *   손: 새 음식은 「누르기 한 번」이면 가까운 몬스터 입으로 폴짝 날아간다(끌기 · 던지기도 1판 그대로 된다). 1판 음식의 손짓은 그대로.
 *   첫 해 보이기(engine/first.js): 들어가서 1초 뒤 고고가 새 음식 하나를 먹어 보이고 → 다른 새 음식에 빛 고리. 부탁(engine/ask.js 의 createCue — 고고가 조른다): 자료의 "Sweet, please!" · "Cold, please!".
 *   판: ladder.round('restaurant')(?round=2 · ?fake=act:restaurant:2). 2판 확인 명령: enter · tapRing · press:honey|icecream|몬스터 · ask:번호 · acts:수. summary 에 round · r2 가 더해진다. */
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
import { createFirst } from '../../engine/first.js?v=1';
import { createCue } from '../../engine/ask.js?v=81';
import { LEARN } from '../../data/learn.js';
import { LAB } from '../../data/lab.js';

// ───────────────────────── 수치(준호가 만져 보고 바꾼다) ─────────────────────────
const T = {
  SEAT: { momo: -2.85, bobo: -0.95, gogo: 0.95, toto: 2.85 }, ROW_Z: -0.5, STAND_Y: -0.15,       // 몬스터 자리(가로) · 줄의 깊이 · 서 있는 단의 높이
  SCALE: { momo: 1.12, bobo: 0.92, gogo: 1.0, toto: 0.98 }, PITCH: { momo: 0.78, bobo: 1.3, gogo: 1.0, toto: 1.14 },   // 몸 크기 · 목소리 높낮이
  PLATE_X: [-3.3, -1.98, -0.66, 0.66, 1.98, 3.3], PLATE_Y: 0.03, PLATE_Z: 0.55,                    // 접시 자리
  PLANE: { N: [0, 0, 1], D: 0.55 },         // 음식이 떠다니는 면(접시 줄 위에 선 곧은 면): N·p = D
  FOLLOW: 26, LIFT_PX: 34,                  // 음식이 손을 따라오는 빠르기 · 손가락보다 이만큼 위에 뜬다
  THROW: 0.9, THROW_MAX: 11, GRAVITY: 13,   // 던질 때 손 빠르기를 얼마나 살리나 · 가장 빠른 던지기 · 떨어지는 빠르기
  BOUNCE: 0.42, WALL_X: 4.4,
  EAT_R: 0.3, WANT_R: 1.5, EAT_DWELL: 0.14, // 입에 들어갔다고 보는 거리 · 먹고 싶어 하기 시작하는 거리 · 든 음식은 입 앞에 이만큼(초) 머물러야 먹는다(스쳐 지나가면 안 먹는다)
  PICK_PX: 70,                              // 음식 · 몬스터를 집는 여유(픽셀)
  RESPAWN: 1.3, REST_BACK: 0.8,             // 먹힌 음식이 접시에 다시 나오기까지 · 떨어진 음식이 접시로 돌아가기까지(초)
  CRACK_V: 4.2,                             // 달걀이 이보다 빠르게 식탁에 부딪히면 깨진다
  HOT_FOR: 7, FIRE_AT: 0.7, FIRE_FOR: 1.1, FIRE_REACH: 1.0,   // 매운 기운이 가는 시간 · 불을 뿜기까지 · 뿜는 시간 · 불이 닿는 접시까지의 가로 거리
  FULL_AT: 6, FAT: 0.045,                   // 모모가 배부르다고 하는 개수 · 하나 먹을 때마다 통통해지는 정도
  NEGLECT: 16,                              // 다른 몬스터만 먹으면 이만큼(초) 뒤에 조른다
  CAM: { AIM: [0, 1.1, 0], TILT: 14, FOV: 30, HALF_W: 4.6, MIN_DIST: 9 },
};
const FOOD = {   // 이름 · 맛 · 반지름
  bread: { name: 'Bread', taste: 'yum', r: 0.2 }, milk: { name: 'Milk', taste: 'yum', r: 0.22, cool: true }, egg: { name: 'Egg', taste: 'yum', r: 0.17 },
  cake: { name: 'Cake', taste: 'yum', r: 0.17, best: true }, lemon: { name: 'Lemon', taste: 'sour', r: 0.17 }, pepper: { name: 'Pepper', taste: 'hot', r: 0.11 },
};
// 2판의 수치(자료에 없는 것 — 구도 · 연출의 때). 낱말 · 부탁 문장 · 부탁의 때는 자료(LEARN · LAB.ask)에서만 온다
const T2 = {
  TRAY_Z: 1.0, BIG: 1.28, TUB_X: 0.28, POT_X: -0.28, ON_TRAY: 0.058,      // 쟁반의 깊이(접시 줄 0.55 보다 앞) · 모형을 키우는 배수(새로 온 것이 한눈에 보이게) · 통과 단지의 가로 자리 · 쟁반 두께
  ICE_Y: 0.63, HONEY_Y: 0.72, FOOD_R: 0.25,                               // 통 · 단지에 꽂힌 음식의 가운데 높이 · 집는 반지름
  TAP_PX: 12, TAP_SEC: 0.45,                                              // 이 안에서 · 이 시간 안에 뗐으면 「누르기」(새 음식만 — 입으로 날아간다)
  HOP: 0.5, HOP_UP: 0.6,                                                  // 입으로 폴짝 날아가는 시간 · 솟는 높이
  COLD_FOR: 2.6, COLD_C: '#3f8fff', COLD_K: 0.55,                         // 파래져 떠는 시간 · 살빛에 번지는 색 · 세기
  SWEET_FOR: 2.8, SWEET_C: '#ff5f9a', SWEET_K: 0.05,                      // 볼이 발그레한 시간 · 살빛에 번지는 색 · 세기
  CHEEK: [0.2, 0.1, 0.3], CHEEK_R: 0.2, CHEEK_A: 0.85,                    // 볼 자리(머리뼈에서 옆 · 위 · 앞 — 몸 크기 1) · 발그레한 동그라미의 크기 · 짙기
  FULL_AT: 5, FULL_FOR: 2.2,                                              // 아이가 먹인 것이 이만큼이면 끄윽(자료: 다섯 번째) · 끄윽 하는 시간
  DID_FOR: 2,                                                             // 부탁이 「방금 먹었다」로 보는 시간(초)
  RING_R: 0.3, ARRIVE: 0.25, TWINKLE: 1.1, BOB: 0.016,                    // 빛 고리 반지름 · 들어가서 통통 튀어 오르기까지 · 반짝임 사이 · 제자리에서 까딱이는 높이
};
const SHOUT = { yum: 'Yummy!', sour: 'Sour!', hot: 'Hot!' }, CLS = { yum: 'yum', sour: 'sour', hot: 'hot' }, MNAME = { momo: 'Momo', bobo: 'Bobo', gogo: 'Gogo', toto: 'Toto' };

// ───────────────────────── 무대 ─────────────────────────
const canvas = document.getElementById('c'), sndEl = document.getElementById('snd'); if (AUTO) document.body.classList.add('auto');
const stage = createStage({ canvas, sky: ['#fff0dc', '#ffe0c2', '#f6c9a2'], cam: T.CAM, hemi: ['#fff6ec', '#e6b98f', 0.7], exposure: 0.92 }), { scene, camera } = stage;
const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), new THREE.MeshStandardMaterial({ color: '#ffc9a3', roughness: 1 })); wall.position.set(0, 3, -1.76); wall.receiveShadow = true; scene.add(wall);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 12).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#d99a6c', roughness: 1 })); ground.position.set(0, -2.5, 2); ground.receiveShadow = true; scene.add(ground);
const pack = await new GLTFLoader().loadAsync(new URL('../../assets/food.glb?v=1', import.meta.url).href), part = {};
pack.scene.traverse(o => { if (o.isMesh) { part[o.name] = o; o.castShadow = o.name !== 'kitchen'; o.receiveShadow = true; } });
scene.add(part.kitchen);
const fx = createSparks(scene, 320), learn = createLearn({ zone: 'world-restaurant', cell: 'L1-5-1' }), v3 = new THREE.Vector3(), v3b = new THREE.Vector3(), vWord = new THREE.Vector3(), seen = new Set(), errors = [];
const voice = createVoice({ el: document.getElementById('word'), screenOf: stage.screenOf, onSaid: (w, by, name) => learn.note(w, { skill: name ? 'listen' : 'move', input: 'drag', game: 'hungry-monster', ...(demoSay ? { mine: false } : {}) }) });
const ROUND = ladder.round('restaurant'), R2 = ROUND >= 2 ? LEARN.acts.restaurant.r2 : null; ladder.visit('restaurant');   // 판(1 · 2) · 자료의 2판(1판이면 null) · 온 날을 적는다(부탁 없는 활동의 2판은 온 날 수로 열린다)
let R = null, demoSay = false;      // R = 2판의 것 전부(1판이면 null) · demoSay = 지금 나오는 낱말이 고고가 해 보이며 낸 것인가(사다리 1칸에 세지 않는다)
const plane = new THREE.Plane(new THREE.Vector3(...T.PLANE.N), -T.PLANE.D), zOf = y => (T.PLANE.D - T.PLANE.N[1] * y) / T.PLANE.N[2];

// 몬스터 넷
const M = {};
for (const name of ['momo', 'bobo', 'gogo', 'toto']) {
  const actor = await createActor(scene, { model: name }), s = actor.state; actor.root.traverse(o => { if (o.isMesh) o.receiveShadow = !o.name.startsWith('GogoEyes'); });
  actor.place(T.SEAT[name], T.ROW_Z, 0); s.y = T.STAND_Y; s.size = s.sizeTo = T.SCALE[name]; actor.lookAt(camera.position);
  const brain = createBrain(actor, { bounds: { X: 4.3, Z0: T.ROW_Z, Z1: T.ROW_Z } });
  M[name] = { name, actor, s, brain, x: T.SEAT[name], k: T.PITCH[name], mem: {}, hot: 0, fire: -1, fed: 0, lastFed: 0, mouth: new THREE.Vector3(), mp: new THREE.Vector3(), eating: false, near: 0 };
}
const monsters = Object.values(M), say = (m, kind) => chirp(kind, m.k * m.s.size ** -0.9);
// 음식 여섯(접시 위)
const foods = Object.keys(FOOD).map((kind, i) => {
  const plate = part.plate.clone(); plate.position.set(T.PLATE_X[i], 0, T.PLATE_Z); scene.add(plate);
  const obj = new THREE.Group(), mesh = part[kind]; mesh.material = mesh.material.clone(); obj.add(mesh); scene.add(obj);
  const home = { x: T.PLATE_X[i], y: T.PLATE_Y + FOOD[kind].r + 0.03 };
  return { kind, ...FOOD[kind], obj, mesh, raw: mesh, home, x: home.x, y: home.y, vx: 0, vy: 0, state: 'home', rot: 0, spin: 0, pop: 1, popV: 0, t: 0, cooked: '', into: null, rest: 0 };
});
const friedMesh = part.egg_fried; friedMesh.material = friedMesh.material.clone();
const zf = f => f.r2 ? zOf(f.y) + (f.hz - zOf(f.y)) * (1 - f.zk) : zOf(f.y);      // 음식의 깊이: 1판 음식은 늘 떠다니는 면 위 · 2판 음식은 쟁반(hz)에서 집히면 그 면으로 온다(zk 0 → 1)
const top = f => vWord.set(f.x, f.y + f.r + 0.12, zf(f)), head = m => vWord.set(m.s.pos.x, m.s.y + 1.1 * m.s.size, m.s.pos.z);
function cook(f, how) {
  if (f.cooked) return; f.cooked = how; seen.add(how);
  if (how === 'fried') { f.obj.remove(f.mesh); f.mesh = friedMesh; f.obj.add(friedMesh); f.rot = 0; f.spin = 0; sfx.splat(); } else { f.mesh.material.color.set('#b98044'); sfx.fizz(); }
  f.popV = 5; fx.spark(v3.set(f.x, f.y, zOf(f.y)), how === 'fried' ? '#fff3c0' : '#ffb060', 12, 0.2, 1.2);
}
function respawn(f) { if (f.cooked === 'fried') { f.obj.remove(f.mesh); f.mesh = f.raw; f.obj.add(f.raw); } f.mesh.material.color.set('#ffffff'); f.cooked = ''; f.x = f.home.x; f.y = f.home.y; f.vx = f.vy = 0; f.rot = f.spin = 0; f.state = 'home'; f.pop = 0.01; f.popV = 6; f.obj.visible = true; if (f.r2) f.zk = 0; sfx.pop(); }

// ───────────────────────── 몬스터가 하는 일 ─────────────────────────
/** 먹는다: 우물우물 씹고, 맛에 따라(그리고 성격에 따라) 반응한다. */
function eat(m, f) {
  const demo = !!(R && f.demo); if (R) R.onEat(m, f, demo);
  f.state = 'eat'; f.into = m; f.t = 0; m.eating = true; m.fed++; m.lastFed = clock; if (!demo) for (const o of monsters) if (o !== m && clock - o.lastFed > T.NEGLECT * 0.5) o.waited = (o.waited || 0) + 1;
  const { actor, s, brain } = m, { wait, walk } = brain, taste = f.taste, known = m.mem[f.kind]; m.mem[f.kind] = taste;
  brain.run(async tok => { await react(tok); if (R) await R.after(tok, m); });          // 2판: 맛의 반응이 끝난 뒤 끄윽(Full)
  async function react(tok) {
    await wait(tok, 0.14);                                                             // 음식이 입에 들어오는 동안
    sfx.munch(3); for (let i = 0; i < 5; i++) { actor.setMood(i % 2 ? 'chewB' : 'chewA', 0.3); s.sizeV += (i % 2 ? -0.5 : 0.7); fx.spark(m.mouth, '#f3cf94', 2, 0.08, 0.7); await wait(tok, 0.15); }
    sfx.gulp(); m.eating = false;
    if (f.r2) R.gulp(m, f, demo); else voice.word(SHOUT[taste], () => head(m), { cls: CLS[taste], by: m.name, pitch: clamp(1.15 * m.k, 0.3, 2) });
    if (f.cool && m.hot > 0) { m.hot = 0; m.fire = -1; seen.add('cool'); sfx.fizz(); fx.spark(head(m), '#ffffff', 16, 0.3, 1, { up: true }); actor.setMood('smile', 1.6); say(m, 'joy'); await wait(tok, 1.2); return; }
    if (taste === 'yum') {
      const hops = m.name === 'momo' ? 3 : f.best ? 2 : 1;                             // 모모는 맛있으면 통통 튄다
      if (f.best) for (const o of monsters) if (o !== m && !o.brain.busy) { o.actor.setMood('want', 1.4); o.actor.lookAt(head(m)); }   // 케이크는 모두가 부러워한다
      if (m.name === 'gogo' && !known) { actor.setMood('wow', 0.5); say(m, 'wow'); await wait(tok, 0.45); }   // 고고는 처음 먹는 것에 눈이 커진다
      for (let i = 0; i < hops; i++) { actor.act('jump', { mood: 'joy' }); say(m, 'yum'); await wait(tok, 0.8); if (R && f.best && !i) R.blush(m, demo); }   // 2판: 케이크도 달다 — 볼이 발그레해진다
      if (m.name === 'toto' && f.best) { actor.pose('reach', 1); for (let i = 0; i < 4; i++) { sfx.tick(); tone(900, 500, 0.05, { g: 0.12 }); await wait(tok, 0.16); } actor.pose('reach', 0); seen.add('clap'); }   // 토토는 큰 것에 손뼉
      if (m.name === 'momo') { s.sizeTo = T.SCALE.momo * (1 + T.FAT * Math.min(m.fed, T.FULL_AT)); if (m.fed >= T.FULL_AT) { seen.add('burp'); actor.setMood('smile', 3); actor.pose('sway', 1); tone(140, 70, 0.45, { type: 'sawtooth', g: 0.12 }); s.sizeV -= 1.2; await wait(tok, 2.6); actor.pose('sway', 0); m.fed = 0; s.sizeTo = T.SCALE.momo; } }
    } else if (taste === 'sour') {
      actor.setMood('sour', 1.7); actor.pose('fluster', 0.6); say(m, 'yuck'); s.sizeV -= 1.0; laugh(m); await wait(tok, 0.9); actor.pose('fluster', 0);
      if (m.name === 'bobo') { actor.pose('hands', 1); seen.add('hide'); await wait(tok, 1.6); actor.pose('hands', 0); }          // 보보는 얼굴을 가린다
      else if (m.name === 'toto') { actor.act('jump', { mood: 'joy' }); say(m, 'joy'); seen.add('likesSour'); await wait(tok, 0.8); }   // 토토는 신 것을 좋아한다
      else await wait(tok, 0.6);
    } else if (taste === 'hot') {
      m.hot = T.HOT_FOR; m.fire = T.FIRE_AT; actor.setMood('hot', 2.4); say(m, 'hot'); sfx.fizz(); laugh(m); actor.pose('fluster', 1);
      await wait(tok, T.FIRE_AT + T.FIRE_FOR);
      if (m.name === 'momo') { actor.pose('fluster', 0); actor.act('jump', { mood: 'joy' }); say(m, 'yum'); seen.add('eatsAnything'); await wait(tok, 0.8); }   // 모모는 매워도 맛있다
      else { await walk(tok, m.x + 0.75, T.ROW_Z); await walk(tok, m.x - 0.75, T.ROW_Z); await walk(tok, m.x, T.ROW_Z); actor.pose('fluster', 0); await brain.face(tok, 0); }
    } else if (f.r2) await R.react(tok, m, f);
  }
}
/** 누가 시거나 매워서 쩔쩔매면 토토가 깔깔 웃는다. */
function laugh(who) { const t = M.toto; if (who === t || t.brain.busy) return; seen.add('laugh'); t.actor.lookAt(head(who)); t.brain.run(async tok => { await t.brain.wait(tok, 0.35); t.actor.act('jump', { mood: 'joy' }); say(t, 'joy'); await t.brain.wait(tok, 0.9); }); }
/** 저만 못 먹으면 조른다. */
function ask(m) { seen.add('ask'); m.waited = 0; m.lastFed = clock - T.NEGLECT * 0.4; m.brain.run(async tok => { m.actor.setMood('want', 1.6); m.actor.pose('reach', 1); say(m, 'want'); m.actor.act('jump'); await m.brain.wait(tok, 1.1); m.actor.pose('reach', 0); m.actor.setMood('pout', 1.2); await m.brain.wait(tok, 0.8); }); }
/** 몬스터를 만지면 간지러워하며 이름이 나온다. */
function tickle(m) { voice.word(MNAME[m.name], () => head(m), { name: true, by: m.name }); if (m.brain.busy) return; m.brain.run(async tok => { m.actor.act('surprise', { mood: 'joy' }); say(m, 'joy'); m.s.sizeV += 1.2; await m.brain.wait(tok, 0.9); }); }

// ───────────────────────── 손 ─────────────────────────
const P = { down: false, x: 0, y: 0, food: null, px: 0, py: 0, x0: 0, y0: 0, moved: 0, t: -99 };
function foodAt(x, y) { let best = null, bd = T.PICK_PX; for (const f of foods) { if (f.state === 'eat' || f.state === 'gone') continue; const c = stage.screenOf(v3.set(f.x, f.y, zf(f))), d = Math.hypot(c.x - x, c.y - y); if (d < bd) { bd = d; best = f; } } return best; }
function monsterAt(x, y) { let best = null, bd = 1e9; for (const m of monsters) { const c = stage.screenOf(v3.set(m.s.pos.x, m.s.y + 0.6 * m.s.size, m.s.pos.z)), d = Math.hypot(c.x - x, c.y - y); if (d < T.PICK_PX * 1.5 * m.s.size && d < bd) { bd = d; best = m; } } return best; }
function grab(f) { P.food = f; f.state = 'held'; f.vx = f.vy = 0; f.popV = 4; f.rest = 0; sfx.grab(); if (f.r2) { f.demo = false; return; } voice.word(f.name, () => top(f), { name: true, by: f.kind }); }   // 2판 음식은 이름이 자료에 없다 — 집을 때 말하지 않는다
function letGo() { const f = P.food; if (!f) return; P.food = null; if (f.state !== 'held') return; f.state = 'fly'; const sp = Math.hypot(f.vx, f.vy) * T.THROW, k = sp > T.THROW_MAX ? T.THROW_MAX / sp : 1; f.vx *= T.THROW * k; f.vy *= T.THROW * k; f.spin = clamp(-f.vx * 1.6, -9, 9); if (Math.hypot(f.vx, f.vy) > 4) sfx.whoosh(); }
function down(x, y) {
  P.down = true; P.x = P.x0 = x; P.y = P.y0 = y; P.moved = 0; P.t = clock; unlock(); if (R) R.touch();
  const f = foodAt(x, y); if (f) { grab(f); return; } const m = monsterAt(x, y); if (m) tickle(m);
}
canvas.addEventListener('pointerdown', e => { try { canvas.setPointerCapture(e.pointerId); } catch (_) {} down(e.clientX, e.clientY); });
canvas.addEventListener('pointermove', e => { P.x = e.clientX; P.y = e.clientY; if (P.down) P.moved = Math.max(P.moved, Math.hypot(P.x - P.x0, P.y - P.y0)); });
const up = () => { P.down = false; if (R && R.tapped()) return; letGo(); }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);   // 2판: 새 음식을 「누르기 한 번」이면 입으로 날아간다
sndEl.classList.toggle('off', isMuted()); sndEl.addEventListener('click', () => { setMuted(!isMuted()); sndEl.classList.toggle('off', isMuted()); });
document.getElementById('again').addEventListener('click', () => voice.again());

// ───────────────────────── 매 장면 ─────────────────────────
let clock = 0;
function stepFood(f, dt) {
  const base = T.PLATE_Y + f.r + 0.02;
  if (f.state === 'held') {
    if (stage.worldOn(plane, P.x, P.y - T.LIFT_PX, v3)) { const k = 1 - Math.exp(-T.FOLLOW * dt), nx = f.x + (clamp(v3.x, -T.WALL_X, T.WALL_X) - f.x) * k, ny = f.y + (Math.max(base, v3.y) - f.y) * k;
      f.vx += ((nx - f.x) / dt - f.vx) * 0.35; f.vy += ((ny - f.y) / dt - f.vy) * 0.35; f.x = nx; f.y = ny; f.rot += (clamp(-f.vx * 0.06, -0.5, 0.5) - f.rot) * Math.min(1, 10 * dt); }
  } else if (f.state === 'fly') {
    f.vy -= T.GRAVITY * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.spin * dt;
    if (Math.abs(f.x) > T.WALL_X) { f.x = Math.sign(f.x) * T.WALL_X; f.vx *= -0.5; }
    if (f.y < base) { f.y = base; const hit = -f.vy;
      const crack = f.kind === 'egg' && !f.cooked && hit > T.CRACK_V; if (crack) { cook(f, 'fried'); f.vx = 0; f.spin = 0; }   // 달걀은 세게 떨어지면 깨져서 프라이가 된다(튀지 않고 퍼진다)
      if (hit > 1.4 && !crack) { f.vy = hit * T.BOUNCE; f.vx *= 0.72; f.spin *= 0.6; sfx.bounce(hit / 7); } else { f.vy = 0; f.vx *= Math.max(0, 1 - 6 * dt); f.spin *= Math.max(0, 1 - 6 * dt); if ((f.rest += dt) > T.REST_BACK) { f.state = 'back'; f.t = 0; f.fx = f.x; f.fy = f.y; } } }
  } else if (f.state === 'back') {                                                                  // 접시로 폴짝 돌아간다
    f.t += dt; const k = clamp(f.t / 0.4, 0, 1); f.x = f.fx + (f.home.x - f.fx) * k; f.y = f.fy + (f.home.y - f.fy) * k + 0.5 * 4 * k * (1 - k); f.rot *= 1 - k; if (k >= 1) { f.state = 'home'; f.rest = 0; }
  } else if (f.state === 'hop') {                                                                   // 2판: 저 혼자 입으로 폴짝 날아간다(누르기 한 번 · 고고가 해 보일 때)
    f.t += dt; const k = clamp(f.t / T2.HOP, 0, 1), e = k * k * (3 - 2 * k), mo = f.into; f.x = f.fx + (mo.mp.x - f.fx) * e; f.y = f.fy + (mo.mp.y - f.fy) * e + T2.HOP_UP * 4 * k * (1 - k); f.rot = -Math.sign(mo.mp.x - f.fx) * 5 * e;
    if (k >= 1) { f.rot = 0; if (mo.eating) { f.state = 'fly'; f.vx = 0; f.vy = 1.2; f.spin = 0; f.rest = 0; } else { eat(mo, f); return; } }      // 입이 바쁘면 식탁에 떨어졌다가 제자리로 돌아간다
  } else if (f.state === 'eat') {                                                                   // 입으로 빨려 들어간다
    f.t += dt; const k = clamp(f.t / 0.14, 0, 1), mo = f.into.mouth; f.obj.position.lerp(mo, k); f.obj.scale.setScalar(Math.max(0.01, 1 - k)); if (k >= 1) { f.state = 'gone'; f.obj.visible = false; f.t = T.RESPAWN; } return;
  } else if (f.state === 'gone') { if ((f.t -= dt) <= 0) respawn(f); return; }
  f.popV += (160 * (1 - f.pop) - 13 * f.popV) * dt; f.pop += f.popV * dt;
  if (f.r2) f.zk += ((f.state === 'home' || f.state === 'back' ? 0 : 1) - f.zk) * Math.min(1, 12 * dt);
  const flat = f.cooked === 'fried'; f.obj.position.set(f.x, f.y - (flat ? f.r - 0.03 : 0), zf(f)); f.obj.rotation.set(0, 0, flat ? 0 : f.rot); f.obj.scale.setScalar(Math.max(0.01, f.pop) * (f.state === 'held' ? 1.12 : 1));
}
function stepMonster(m, dt) {
  const { actor, s } = m, sz = s.size; if (!m.brain.B.hop) s.y = T.STAND_Y;
  m.mouth.set(s.pos.x, s.y + 0.6 * sz, s.pos.z + 0.31 * sz); const sc = stage.screenOf(m.mouth); stage.worldOn(plane, sc.x, sc.y, m.mp);   // 입이 화면에서 겹쳐 보이는 「기운 면」 위의 자리
  const f = foods.find(o => o.state === 'held' || (o.state === 'fly' && o.y > 0.5)); let near = 9;
  if (f) { near = Math.hypot(f.x - m.mp.x, f.y - m.mp.y); if (!m.brain.busy) actor.lookAt(v3.set(f.x, f.y, zf(f))); }
  if (f && !m.eating && near < T.EAT_R * sz) { m.dwell = (m.dwell || 0) + dt; if ((f.state === 'fly' && (f.vy > -1.5 || Math.abs(f.vx) > 1.5)) || (f.state === 'held' && m.dwell >= T.EAT_DWELL)) { m.dwell = 0; eat(m, f); return; } } else m.dwell = 0;   // 던진 것은 받아먹고, 그냥 떨어지는 것은 받지 않는다
  if (f && !m.brain.busy && near < T.WANT_R) {                                    // 음식이 다가온다: 좋아하는 것이면 입을 벌리고, 싫었던 것이면 움찔한다
    const was = m.mem[f.kind], likes = m.name === 'momo' || was === undefined || was === 'yum' || was === 'sweet' || was === 'cold' || (m.name === 'toto' && was === 'sour') || (f.cool && m.hot > 0), k = 1 - near / T.WANT_R;
    if (likes) { actor.setMood(m.name === 'gogo' && was === undefined ? 'wow' : 'want', 0.25); actor.pose('lean', 0.9 * k); actor.pose('reach', m.name === 'momo' ? k : 0); actor.pose('hands', 0); }
    else { actor.setMood('fluster', 0.25); actor.pose('lean', -0.8 * k); actor.pose('hands', m.name === 'bobo' ? 1 : 0); seen.add('flinch'); }
    m.near = 0.3;
  } else if (m.near > 0 && (m.near -= dt) <= 0 && !m.brain.busy) { actor.pose('lean', 0); actor.pose('reach', 0); actor.pose('hands', 0); actor.lookAt(camera.position); }
  // 매운 기운: 얼굴이 빨개지고 김이 나고, 잠깐 불을 뿜어 앞 접시의 음식을 익힌다
  if (m.hot > 0) { m.hot -= dt; actor.tint('#ff3a20', clamp(m.hot / T.HOT_FOR, 0, 1) * 0.6); if (Math.random() < dt * 14) fx.spark(head(m), '#ffffff', 1, 0.2, 0.5, { up: true }); if (m.hot <= 0) actor.tint('#ffffff', 0); }
  if (m.fire > -1) { m.fire -= dt; if (m.fire <= 0 && m.fire > -T.FIRE_FOR) { seen.add('fire'); for (let i = 0; i < 3; i++) { const k = Math.random(); fx.spark(v3.copy(m.mouth).lerp(v3b.set(s.pos.x, 0.25, T.PLATE_Z), k), k < 0.5 ? '#ffd24a' : '#ff7a2a', 1, 0.07 + 0.1 * k, 0.6); }
      for (const o of foods) if (o.state === 'home' && Math.abs(o.x - s.pos.x) < T.FIRE_REACH) { if (o.kind === 'bread') cook(o, 'toast'); else if (o.kind === 'egg') cook(o, 'fried'); } }
    if (m.fire <= -T.FIRE_FOR) m.fire = -1; }
  if (!m.brain.busy && !f && (m.waited || 0) >= 3 && clock - m.lastFed > T.NEGLECT) ask(m);
  if (R) R.stepMonster(m, dt);
  m.brain.tick(dt); actor.update(dt); if (R) R.cheeks(m);
}
function step(dt) { clock += dt; if (R) R.tick(dt); for (const f of foods) stepFood(f, dt); for (const m of monsters) stepMonster(m, dt); voice.tick(dt); fx.tick(dt); }
for (const m of monsters) m.actor.on('step', () => sfx.thud(m.s.size * 0.7));

// ───────────────────────── 2판 — 아이스크림 통과 꿀단지가 조리대에 올라왔다(판이 2 일 때만) ─────────────────────────
if (R2) {
  const pack2 = await new GLTFLoader().loadAsync(new URL('../../assets/restaurant_r2.glb?v=1', import.meta.url).href), part2 = {};
  pack2.scene.traverse(o => { if (o.isMesh) { part2[o.name] = o; o.castShadow = true; o.receiveShadow = true; } });
  const cap = w => w.charAt(0).toUpperCase() + w.slice(1), toks = q => String(q).toLowerCase().replace(/[!?,.]/g, '').split(/\s+/).filter(Boolean);
  const W2 = Object.fromEntries(R2.words.map(x => [x.w, cap(x.w) + '!'])), CLS2 = { sweet: 'c-pink', cold: 'cold', full: 'yum' };      // 낱말의 글은 자료에서(첫 글자만 크게) · 글씨 빛깔
  const G = M.gogo, NOFIRST = Q.has('nofirst'), log = [], vA = new THREE.Vector3(), vRing = new THREE.Vector3();
  // ── 도착한 것: 쟁반 · 통 · 단지(제자리) + 먹는 것 둘(통과 단지에 꽂혀 있다 — 먹히면 다시 꽂힌다)
  const arrive = new THREE.Group(); arrive.position.set(0, 0, T2.TRAY_Z); scene.add(arrive);
  part2.tub.position.set(T2.TUB_X, T2.ON_TRAY, 0); part2.pot.position.set(T2.POT_X, T2.ON_TRAY, 0); arrive.add(part2.tray, part2.tub, part2.pot); for (const k of ['tray', 'tub', 'pot', 'icecream', 'honey']) part2[k].scale.setScalar(T2.BIG);
  const mk = (kind, taste, x, y, extra) => {
    const obj = new THREE.Group(), mesh = part2[kind]; mesh.material = mesh.material.clone(); obj.add(mesh); scene.add(obj);
    const f = { kind, name: '', taste, r: T2.FOOD_R, ...extra, obj, mesh, raw: mesh, home: { x, y }, x, y, vx: 0, vy: 0, state: 'home', rot: 0, spin: 0, pop: 0.01, popV: 0, t: 0, cooked: '', into: null, rest: 0, r2: true, hz: T2.TRAY_Z, zk: 0, demo: false };
    foods.push(f); return f;
  };
  const ice = mk('icecream', 'cold', T2.TUB_X, T2.ICE_Y, { cool: true }), honey = mk('honey', 'sweet', T2.POT_X, T2.HONEY_Y, {}), news = [ice, honey], foodOf2 = k => news.find(f => f.kind === k);
  // ── 발그레한 볼(머리뼈를 따라다니는 분홍 동그라미 둘)
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; { const x = cv.getContext('2d'), g = x.createRadialGradient(32, 32, 3, 32, 32, 31); g.addColorStop(0, 'rgba(255,84,138,1)'); g.addColorStop(0.55, 'rgba(255,84,138,.55)'); g.addColorStop(1, 'rgba(255,84,138,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
  const cheekTex = new THREE.CanvasTexture(cv); cheekTex.colorSpace = THREE.SRGBColorSpace;
  for (const m of monsters) {
    Object.assign(m, { cold: 0, sweet: 0, blushK: 0, ate: 0, fullDue: false, did: '', didT: -99 });      // 파래져 떠는 남은 시간 · 발그레한 남은 시간 · 볼의 짙기 · 아이가 먹인 수 · 끄윽 할 차례 · 방금 먹은 맛과 그 때
    m.ch = [1, -1].map(sd => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cheekTex, transparent: true, opacity: 0, depthWrite: false })); sp.visible = false; sp.userData.sd = sd; scene.add(sp); return sp; });
  }
  const endCold = m => { m.cold = 0; if (m.hot <= 0) m.actor.tint('#ffffff', 0); if (m.s.act && m.s.act.name === 'shiver') m.s.act = null; };
  /** 새 낱말 — 자료의 이름(sweet · cold · full)으로만 부른다. demo = 고고가 해 보이며 낸 것(아이가 한 일이 아니다). */
  const say2 = (k, m, demo) => {
    if (!W2[k]) { errors.push('자료에 없는 2판 낱말: ' + k); return; } demoSay = !!demo;
    if (voice.word(W2[k], () => head(m), { cls: CLS2[k], by: m.name, pitch: clamp(1.15 * m.k, 0.3, 2) }) && demo) R.shownAt = clock; demoSay = false;
  };
  /** 음식이 저 혼자 그 몬스터의 입으로 폴짝 날아간다. */
  const serve = (f, m, demo) => { f.state = 'hop'; f.into = m; f.t = 0; f.fx = f.x; f.fy = f.y; f.vx = f.vy = 0; f.demo = !!demo; sfx.whoosh(); if (!m.brain.busy) { m.actor.setMood('want', 0.7); m.actor.lookAt(v3.set(f.x, f.y, zf(f))); } };
  /** 누른 새 음식을 누가 먹나: 고고가 그것을 조르는 중이면 고고, 아니면 가장 가까운(입이 빈) 몬스터. */
  const who = f => { const a = req.now; if (a && a.thing === f.kind && !G.eating) return G; let best = null, bd = 1e9; for (const m of monsters) { const d = Math.abs(m.s.pos.x - f.home.x) + (m.eating ? 50 : 0); if (d < bd) { bd = d; best = m; } } return best; };

  // ── 첫 해 보이기(engine/first.js): 고고가 새 음식 하나를 먹어 보이고(낱말이 나온다) → 다른 새 음식에 빛 고리. 손을 쉬면 다른 것으로 다시
  const first = createFirst({ scene, stage, cfg: LAB.firstTouch, brain: G.brain, holding: () => P.down, moving: () => false, off: NOFIRST });
  const firstSt = { first: {
    show(n) {
      const f = n % 2 ? ice : honey; R.ringOn = n % 2 ? honey : ice; R.showT = clock;
      G.brain.run(async tok => { G.actor.lookAt(v3.set(f.x, f.y, zf(f))); G.actor.setMood('want', 1.4); G.actor.pose('reach', 1); await G.brain.wait(tok, 0.55); if (f.state === 'home' && !G.eating) serve(f, G, true); await G.brain.wait(tok, T2.HOP + 0.3); });
    },
    ready: () => R.shownAt > R.showT,
    ring: () => { const f = R.ringOn; return f && f.state === 'home' ? vRing.set(f.x, f.y, zf(f)) : null; },
    r: () => T2.RING_R,
  } };

  // ── 부탁(engine/ask.js 의 createCue 를 engine/act.js 의 req 꼴 그대로): 고고가 쉴 때 조른다. 문장은 자료(R2.asks), 때와 도움은 자료(LAB.ask)
  const hintAt = g => (LAB.ask.hints.find(h => h.give === g) || {}).at, askHints = [{ at: 0, give: 'say' }, { at: hintAt('gaze'), give: 'point' }, { at: hintAt('show'), give: 'show' }, { at: hintAt('drop'), give: 'self' }];
  const req = createCue({ stage, actor: G.actor, brain: G.brain, voice, learn, hints: askHints, words: LAB.words, cfg: { minActs: LAB.ask.minActs, heardAtLeast: LAB.ask.heardAtLeast, gap: LAB.ask.every, idleMax: 1e9 }, muted: isMuted,
    voiceK: () => G.k * G.s.size ** -0.9, head: out => out.set(G.s.pos.x, G.s.y + 1.15 * G.s.size, G.s.pos.z) });
  const THING = { sweet: 'honey', cold: 'icecream' };      // 부탁의 낱말 → 그것을 내는 새 음식. 들어준 것으로 보는 조건 = 고고가 방금(T2.DID_FOR 초 안에) 그 맛을 먹었다
  const asks = R2.asks.map(q => { const w = toks(q).find(t => THING[t]); if (!w) { errors.push('2판 부탁을 놀이가 모른다: ' + q); return null; } return { say: q, thing: THING[w], want: 'fed=' + w, words: [w], game: HOME[w] && HOME[w] !== 'restaurant' ? 'ask-cross' : 'ask' }; }).filter(Boolean);
  const askSt = a => ({
    read: k => k === 'fed' ? (clock - G.didT < T2.DID_FOR ? G.did : '') : '',
    at: out => { const f = foodOf2(a.thing); return out.set(f.x, f.y, zf(f)); },
    /** 몸으로 흉내: Cold = 파래져 떤다 · Sweet = 볼이 발그레해지며 웃는다(낱말은 내지 않는다). */
    mime(w, on) { if (w === 'cold') { if (on) { G.sweet = 0; G.cold = 9; G.actor.act('shiver'); G.actor.setMood('cold', 6); } else if (G.cold > 0) endCold(G); } else { G.sweet = on ? 9 : Math.min(G.sweet, 0.01); if (on) G.actor.setMood('smile', 6); } },
    /** 끝까지 안 들어주면 고고가 제 손으로 집어 먹고 웃는다. */
    self(q) {
      const f = foodOf2(q.thing); log.push('self:' + q.say);
      if (f.state === 'home' && !G.eating) G.brain.run(async tok => { G.actor.pose('reach', 1); chirp('giggle', G.k); await G.brain.wait(tok, 0.4); if (f.state === 'home') serve(f, G, true); await G.brain.wait(tok, T2.HOP + 0.3); });
      else G.brain.run(async tok => { G.actor.act('shrug', { mood: 'smile' }); chirp('hm', G.k); await G.brain.wait(tok, 1.1); });
    },
    done(q, lv) { log.push('done:' + q.say + ':' + lv); },
  });
  const RQ = { t: 0, last: null, off: Q.has('noask') };
  function askLoop(dt) {
    RQ.t += dt; if (RQ.off || req.active || G.brain.busy || P.down) return;
    if (RQ.t < LAB.ask.firstAfter || (first.F.acts < LAB.firstTouch.untilActs && !NOFIRST) || req.K.idle < LAB.ask.idle) return;
    let best = null, br = 9; for (const a of asks) { if (a === RQ.last) continue; const r = ladder.rung(a.words[0]); if (r < br) { br = r; best = a; } }
    if (!best) return; if (req.fire(best, askSt(best))) RQ.last = best; else RQ.t = LAB.ask.firstAfter - 4;      // 지금은 못 조른다(낱말을 덜 들었다) — 조금 있다 다시 본다
  }

  const A = { t: 0, k: 0, v: 0, popped: false, twinkle: 0, n: 0 }, spots = { honey: () => vA.set(honey.x, honey.y, zf(honey)), icecream: () => vA.set(ice.x, ice.y, zf(ice)) };
  for (const m of monsters) spots[m.name] = () => vA.set(m.s.pos.x, m.s.y + 0.6 * m.s.size, m.s.pos.z);
  const pressAt = async (x, y, tick) => { down(x, y); for (let i = 0; i < 3; i++) await tick(); up(); };
  R = { ringOn: null, showT: 0, shownAt: -1, first, req, asks, news,
    /** 아이가 화면을 건드렸다. */
    touch() { first.touch(); req.touch(); },
    /** 방금 뗀 것이 새 음식의 「누르기 한 번」이었나 — 그랬으면 입으로 보낸다. */
    tapped() { const f = P.food; if (!f || !f.r2 || f.state !== 'held' || P.moved > T2.TAP_PX || clock - P.t > T2.TAP_SEC) return false; P.food = null; serve(f, who(f), false); return true; },
    /** 음식이 입에 들어갔다. demo(고고가 해 보인 것 · 제 손으로 한 것)는 아이의 일로 세지 않는다. */
    onEat(m, f, demo) { if (m.cold > 0) endCold(m); if (demo) return; m.ate++; if (m.ate >= T2.FULL_AT) m.fullDue = true; m.did = f.taste === 'sweet' || f.best ? 'sweet' : f.taste; m.didT = clock; first.act(); req.act(); },
    /** 새 음식을 삼켰다: 아이스크림 = 파래져 떤다 "Cold!"(매운 기운도 꺼진다) · 꿀 = 볼이 발그레 "Sweet!". */
    gulp(m, f, demo) {
      if (f.taste !== 'cold') { R.blush(m, demo); return; }
      if (m.hot > 0) { m.hot = 0; m.fire = -1; seen.add('cool'); sfx.fizz(); fx.spark(head(m), '#ffffff', 16, 0.3, 1, { up: true }); }
      m.sweet = 0; m.cold = T2.COLD_FOR; m.actor.act('shiver'); m.actor.setMood('cold', T2.COLD_FOR); say(m, 'brr'); fx.spark(head(m), '#cfeeff', 14, 0.3, 1.0); say2('cold', m, demo);
    },
    /** 볼이 발그레해진다(꿀 · 케이크). */
    blush(m, demo) { if (m.cold > 0) endCold(m); m.sweet = T2.SWEET_FOR; m.actor.setMood('smile', 2.2); fx.spark(head(m), '#ffb3cf', 10, 0.3, 1.0, { up: true }); say2('sweet', m, demo); },
    /** 새 음식의 맛 반응(낱말은 gulp 에서 이미 나왔다). */
    async react(tok, m, f) {
      const { actor, brain } = m;
      if (f.taste === 'cold') { laugh(m); if (m.name === 'bobo') actor.pose('hands', 1); await brain.wait(tok, T2.COLD_FOR); actor.pose('hands', 0); }
      else { actor.pose('sway', 0.7); say(m, 'yum'); await brain.wait(tok, 1.7); actor.pose('sway', 0); }
      if (m.name === 'momo') { actor.act('jump', { mood: 'joy' }); say(m, 'yum'); await brain.wait(tok, 0.8); }      // 모모는 뭐든 맛있다
    },
    /** 맛 반응이 끝난 뒤: 아이가 먹인 것이 다섯이면 끄윽 "Full!"(반응이 끊겼으면 다음 것을 먹은 뒤에 한다). */
    async after(tok, m) {
      if (!m.fullDue) return; const { actor, s, brain } = m; actor.setMood('smile', T2.FULL_FOR); actor.pose('sway', 1); s.sizeV += 2.2; await brain.wait(tok, 0.25);
      m.fullDue = false; m.ate = 0; seen.add('full'); s.sizeV -= 1.6; tone(140, 70, 0.45, { type: 'sawtooth', g: 0.12 }); say2('full', m, false); await brain.wait(tok, T2.FULL_FOR); actor.pose('sway', 0);
    },
    /** 매 장면(몬스터마다 — update 앞): 파래져 떨기 · 발그레하기. 매운 빛(1판)이 있으면 그것이 먼저다. */
    stepMonster(m, dt) {
      const { actor } = m;
      if (m.cold > 0) { m.cold -= dt; if (m.hot <= 0) actor.tint(T2.COLD_C, clamp(m.cold / 0.5, 0, 1) * T2.COLD_K); if (Math.random() < dt * 9) fx.spark(head(m), '#dff4ff', 1, 0.25, 0.6); if (m.cold <= 0) endCold(m); }
      else if (m.sweet > 0) { m.sweet -= dt; if (m.hot <= 0) actor.tint(T2.SWEET_C, clamp(m.sweet / 0.6, 0, 1) * T2.SWEET_K); if (m.sweet <= 0 && m.hot <= 0) actor.tint('#ffffff', 0); }
      m.blushK += ((m.sweet > 0 && m.cold <= 0 ? 1 : 0) - m.blushK) * Math.min(1, 8 * dt);
    },
    /** 몬스터가 움직인 뒤: 볼의 분홍 동그라미를 머리뼈에 맞춘다. */
    cheeks(m) {
      const k = m.blushK, sz = m.s.size, h = m.s.heading, [cx, cy, cz] = T2.CHEEK; if (k > 0.02) m.actor.bones.head.getWorldPosition(vA);
      for (const sp of m.ch) { sp.visible = k > 0.02; if (!sp.visible) continue; const sd = sp.userData.sd; sp.position.set(vA.x + (Math.cos(h) * sd * cx + Math.sin(h) * cz) * sz, vA.y + cy * sz, vA.z + (-Math.sin(h) * sd * cx + Math.cos(h) * cz) * sz); sp.scale.setScalar(T2.CHEEK_R * sz * (0.8 + 0.2 * k)); sp.material.opacity = T2.CHEEK_A * k; }
    },
    /** 매 장면(음식 · 몬스터 앞): 도착해 통통 튀어 오르기 · 반짝임 · 첫 해 보이기 · 부탁. */
    tick(dt) {
      A.t += dt; if (A.t >= T2.ARRIVE) { A.v += (170 * (1 - A.k) - 11 * A.v) * dt; A.k += A.v * dt; if (!A.popped) { A.popped = true; sfx.pop(); for (const f of news) f.popV = 6; fx.spark(vA.set(0, 0.35, T2.TRAY_Z), '#fff3c4', 18, 0.5, 1.0, { up: true }); } }
      else for (const f of news) { f.pop = 0.01; f.popV = 0; }
      arrive.scale.setScalar(Math.max(0.001, A.k));
      news.forEach((f, i) => { if (f.state === 'home') f.y = f.home.y + T2.BOB * Math.sin(A.t * 3.2 + i * 2.1); });                                  // 제자리에서 살짝 까딱인다
      if ((A.twinkle += dt) >= T2.TWINKLE) { A.twinkle = 0; const f = news[A.n++ % 2]; if (f.state === 'home') fx.spark(vA.set(f.x + rand(-0.1, 0.1), f.y + 0.12, zf(f) + 0.1), '#fff3c4', 2, 0.1, 0.7, { up: true }); }
      first.tick(dt, firstSt); askLoop(dt); req.tick(dt);
    },
    summary: () => ({ arrived: news.map(f => f.kind), first: first.summary(), req: req.summary(), log, ate: Object.fromEntries(monsters.map(m => [m.name, m.ate])) }),
    /** 2판의 확인 명령(진짜 손가락과 같은 길 — down · up). */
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
const summary = () => ({ ...(R ? { round: ROUND } : {}), monsters: Object.fromEntries(monsters.map(m => [m.name, `${m.s.mood}${m.s.act ? '/' + m.s.act.name : ''} fed${m.fed} hot${m.hot > 0 ? 1 : 0} size${m.s.size.toFixed(2)} x${m.s.pos.x.toFixed(1)}`])),
  foods: Object.fromEntries(foods.map(f => [f.kind, f.state + (f.cooked ? ':' + f.cooked : '')])), said: voice.said, seen: [...seen], learned: learn.log.length, ...(R ? { r2: R.summary() } : {}), errors: [...errors, ...monsters.flatMap(m => m.brain.errors)] });
const foodOf = k => foods.find(f => f.kind === k), put = (x, y) => { const c = stage.screenOf(v3.set(x, y, zOf(y))); P.x = c.x; P.y = c.y + T.LIFT_PX; };
window.__lab = { T, M, foods, step, summary, stage, grab, letGo, P };
if (AUTO) runAuto(stage, { step, summary, commands: {
  feed: async (a, b, tick) => { const m = M[a], f = foodOf(b), HI = 2.3; for (let i = 0; i < 120 && f.state !== 'home'; i++) await tick(); grab(f);       // 다른 입을 스치지 않게 머리 위로 들어 옮긴 뒤 내린다
    for (let i = 1; i <= 10; i++) { put(f.home.x, f.home.y + (HI - f.home.y) * i / 10); await tick(); } for (let i = 1; i <= 14; i++) { put(f.home.x + (m.mp.x - f.home.x) * i / 14, HI); await tick(); }
    for (let i = 1; i <= 14 && f.state === 'held'; i++) { put(m.mp.x, HI + (m.mp.y - HI) * i / 14); await tick(); } for (let i = 0; i < 12 && f.state === 'held'; i++) await tick(); letGo(); },
  drop: async (a, b, tick) => { const f = foodOf(a); grab(f); for (let i = 1; i <= 20; i++) { put(f.home.x, f.home.y + 2.0 * i / 20); await tick(); } for (let i = 0; i < 10; i++) await tick(); f.vx = f.vy = 0; letGo(); },
  throw: async (a, b, tick) => { const f = foodOf(a); grab(f); for (let i = 0; i < 6; i++) await tick(); const [vx, vy] = b.split('_').map(Number); f.vx = vx / T.THROW; f.vy = vy / T.THROW; letGo(); },
  tap: a => tickle(M[a]),
  ...(R ? R.auto : {}),
} }); else { stage.play(step); document.title = 'READY ' + document.title; }
