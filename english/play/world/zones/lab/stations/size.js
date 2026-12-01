/* 마법 연구소 · 자리 ① 커졌다 작아졌다 (Big / Small) — 통합 설계서 §11 「거대 조림이」(L1-3-1), 주인공은 몬스터 고고.
 * 하는 일은 하나: 마법 지팡이를 대고 위로 끌면 커지고 아래로 끌면 작아진다(고고 · 사과 · 컵 · 의자 · 공).
 * 영어는 크기가 문턱을 넘는 순간의 "Big!" / "Small!" 과, 만졌을 때 나오는 그것의 이름. 그리고 고고의 부탁 여섯("Big apple!" …).
 * 본판 lab.js 에 있던 놀이를 그대로 옮긴 것이다(연구소 설계 v1 · 묶음 3-0) — 놀이는 바꾸지 않았다. 무대 · 물건 · 고고 · 입력은 껍데기(lab.js)가 쥐고 여기는 이 자리의 일만 한다.
 * 첫 손길(설계 v1.1): 들어가면 고고가 제 몸을 살짝 키웠다 줄였다 하고 → 물건 하나를 키워 보이고("Big!") → 지팡이를 앞에 내민다. 물건을 **누르기만 해도** 한 번 커지고, 다시 누르면 작아진다.
 * 자동 확인 명령: lock:이름 · drag:크기 · release · tap:x:z
 *
 * 2판(학습설계 v1 · 묶음 8-1 — 자료 data/learn.js 의 acts.size.r2): 1판 낱말(big · small)이 모두 새싹이면 **지팡이에 깃털이 하나 달려 있다**(assets/size_r2.glb).
 *   깃털의 일은 하나: 옆으로 늘이고 줄인다 → "Long!" / "Short!"(옆 길이가 문턱을 넘는 순간 — 자료 r2.words 의 때). 1판의 것(별 = 위아래 = Big · Small)은 그대로 다 된다.
 *   · 누르기 한 번: **깃털(지팡이)을 누르면** 깃털이 방금 만진 것(없으면 의자부터)으로 날아가 한 번 늘인다 → "Long!" · 다시 누르면 줄인다 → "Short!"
 *   · 둘째 층: 물건 · 고고에 대고 **옆으로 끌면** 손을 따라 길어지고 짧아진다(위아래로 끌면 1판 그대로 커지고 작아진다 — 처음 움직인 쪽으로 정해진다).
 *   · 첫 해 보이기가 깃털이다: 들어가면 고고가 깃털 지팡이를 들고 옆으로 출렁이고 → 사과를 늘여 보이고("Long!") → 지팡이를 내밀면 빛 고리가 깃털에 뜬다.
 *   · 부탁 둘(자료 r2.asks): "Long chair!"(의자의 옆 길이 ≥ 문턱) · "Short Gogo!"(고고의 옆 길이 ≤ 문턱). 길이는 이 자리의 것이다 — 자리를 떠나면 제 길이로 돌아온다.
 *   판이 1 이면 아래 2판 마디(createR2)는 만들어지지도 돌지도 않는다(모형도 받지 않는다).
 * 골라 듣기(사다리 3칸의 본보기 — 판과 상관없이 big 이 새싹(2칸)일 때만): 고고가 "Big apple!" 을 조르면 **사과가 하나 더 굴러 들어와** 큰 사과와 작은 사과 둘이 된다.
 *   큰 것을 누르면 들어준 것(기록의 놀이 이름 'ask-pick' → 사다리의 pick). 작은 것을 누르면 고고가 킥킥 웃고 부탁은 살아 있다. 틀렸다는 표시 없음. 끝나면 굴러 나간다.
 * 2판 · 골라 듣기의 자동 확인 명령: feather(깃털을 누른다) · pull:이름:길이(대고 옆으로 끈다) · len:이름:길이(바로 그 길이로) · pick:big|small(두 사과 가운데 하나를 누른다) */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clamp, rand } from '../../../engine/stage.js?v=2';
import { sfx } from '../../../engine/sound.js?v=2';
import { stepThing, centerOf, topOf, pxRadius, pickAt, createThing } from '../../../engine/things.js?v=2';
import { ladder } from '../../../engine/ladder.js';

// ───────────────────────── 수치(준호가 만져 보고 바꾼다) ─────────────────────────
export const T = {
  SIZE_MIN: 0.45, SIZE_MAX: 1.8,            // 크기 범위
  BIG_AT: 1.35, SMALL_AT: 0.7, REARM: 0.12,  // "Big!" · "Small!" 문턱 · 다시 말하려면 문턱에서 이만큼 돌아와야 한다
  DRAG_FULL: 0.42,                           // 화면 높이의 이만큼 끌면 가장 작은 크기에서 가장 큰 크기까지 간다
  RELEASE_KICK: 1.6,                         // 놓는 순간 한 번 더 출렁이게 미는 힘
  HOME: [0, 0.3],                            // 고고가 서 있는 자리
  PLACE: { chair: [-2.55, -0.45], apple: [-1.2, -0.35], cup: [1.15, -0.35], ball: [2.45, -0.15], jar: [3.28, 0.92] },
  WAND_Z: 1.05, WAND_TIP: [-0.3, 0.72],      // 든 지팡이가 떠 있는 깊이 · 손가락에서 별까지(가로, 세로)
  WAND_FOLLOW: 26, WAND_BACK: 0.45,          // 지팡이가 손을 따라오는 빠르기 · 놓은 뒤 꽂이로 돌아가기까지(초)
  BREAK_PAD: 110,                            // 옆으로 이만큼(픽셀) 벗어나면 풀린다
  FULL_BIG: 1.68, FULL_SMALL: 0.52, DIZZY_SWEEP: 1.6,   // 다 컸다 · 다 작아졌다고 보는 크기 · 한쪽 끝을 떠나 이 시간(초) 안에 반대쪽 끝에 닿으면 어지럽다
  IDLE_POKE: 10,                             // 가만두면 혼자 물건을 건드려 보기까지(초)
  CUP_STAY: 9, PERCH_STAY: 6, CUP_UP: 5,     // 컵 안에 · 사과 위에 머무는 시간 · 쓰러진 컵이 일어나기까지
  SHAKE: 0.05,
  OTHER_GAP: 0.6,                            // 같은 낱말이라도 다른 물건의 것이면 이만큼만 지나면 말한다(고고가 해 보인 직후 아이가 다른 것을 키웠을 때 조용하지 않게 — 같은 물건은 2.5초 그대로)
  TAP_PX: 10, TAP_BIG: 1.6, TAP_SMALL: 0.55, TAP_SEC: 0.4,   // 이만큼(픽셀)도 안 끌고 떼면 「누르기」: 한 번에 이 크기로(커짐 → 작아짐 → 커짐 …) · 걸리는 시간
  PRE: 1.6, PRE_AMP: 0.15, OFFER: [0.25, 0.95, 1.0],        // 들어가면 고고가 제 몸을 키웠다 줄였다 하는 시간 · 폭 · 해 보인 뒤 지팡이를 내미는 자리(고고 옆 · 높이 · 깊이)
  FURN: 4.5, FURN_DROP: 1.6,                 // 자리를 떠나면 지팡이 꽂이가 실험대 속으로 들어가는 빠르기 · 깊이
};

// ───────────────────────── 2판 · 골라 듣기의 수치(자료에 없는 것 — 준호가 만져 보고 바꾼다) ─────────────────────────
export const T2 = {
  LEN_MIN: 0.45, LEN_MAX: 1.8,               // 옆 길이의 범위(크기와 같게)
  LONG_AT: 1.35, SHORT_AT: 0.7, REARM: 0.12, // "Long!" · "Short!" 문턱(자료 r2.words 의 때: 1.35 를 넘는 순간 · 0.7 아래로 내려가는 순간) · 다시 말하려면 이만큼 돌아와야 한다
  DRAG_FULL: 0.42, AXIS: 1.15,               // 화면 짧은 변의 이만큼 옆으로 끌면 가장 짧은 데서 가장 긴 데까지 · 옆으로 간 거리가 위아래의 이 배를 넘으면 「옆으로 끌기」(깃털의 일)
  TAP_LONG: 1.6, TAP_SHORT: 0.55, TAP_SEC: 0.5,   // 깃털을 누르면 한 번에 이 길이로(길어짐 → 짧아짐 → …) · 걸리는 시간
  K: 110, C: 9, KICK: 1.6, THIN: 0.22, JELLY: 0.06,   // 길이 용수철(세기 · 잦아듦) · 놓는 순간 출렁 · 길어지면 그만큼 가늘어지는 정도(국수처럼) · 출렁일 때 덧붙는 찌그러짐
  FEATHER: [-0.32, 0.12, 0.05], RING_R: 0.42, HIT_PX: 70,   // 깃털의 가운데(지팡이 별에서 — 빛 고리와 누르는 자리) · 빛 고리 반지름 · 깃털을 눌렀다고 보는 거리(픽셀)
  SWEEP: 0.26, OVER: [0.42, 0.25],            // 깃털로 쓸 때 지팡이가 좌우로 오가는 폭 · 그 물건 위로 뜨는 높이 · 앞으로 나오는 깊이
  OFFER_X: 1.0,                               // 해 보인 뒤 지팡이를 내미는 자리(고고 옆으로 이만큼 — 깃털과 빛 고리가 고고 얼굴을 가리지 않게 1판보다 멀리)
  PRE_AMP: 0.18, PRE_DX: 0.55, PRE_DY: 0.45, POP: 1.5,       // 들어가면 고고가 옆으로 출렁이는 폭(문턱을 넘지 않게) · 그때 지팡이를 1판보다 이만큼 더 옆 · 위에 든다(깃털이 고고 머리와 컵을 가리지 않게) · 쓰기 전에 깃털이 통통거리는 빠르기(초에 몇 번)
  MIME: { long: 1.2, short: 0.82 },           // 몸으로 흉내: 고고의 몸이 살짝 늘어난다 · 움츠러든다(보이기만 — 부탁이 읽는 길이는 그대로)
  PICK: { DX: 0.8, Z: 0.55, FROM: [-4.7, 0.98], IN: 1.15, OUT: 0.95, TURNS: 2, STAY: 3.4, GONE: 1.0, FORGET: 2.0, MUTE: 1.5 },   // 골라 듣기: 둘째 사과가 설 자리(사과 옆 · 앞줄) · 굴러 들어오는 곳 · 드나드는 시간 · 구르는 바퀴 수 · 들어준 뒤 · 잊은 뒤 머무는 시간 · 「고른 것」을 잊기까지 · 크기를 맞추는 동안 낱말을 내지 않는 시간
};
/** 2판의 모형(깃털). 판이 2 일 때만 받는다 — 1판은 아무것도 받지 않는다. 못 받으면 깃털 없이 놀이만 돈다. */
const R2_GLB = ladder.round('size') >= 2 ? await new GLTFLoader().loadAsync(new URL('../../../assets/size_r2.glb?v=1', import.meta.url).href).catch(e => { console.error('size_r2.glb 를 받지 못함', e); return null; }) : null;

/** C = 껍데기가 넘기는 것: { stage, scene, camera, part, gogo, brain, things, GOGO, targets, fx, voice, seen, P(손가락), BENCH, LAB, ask, name(물건), say(고고 목소리), tapBench(x, z) } */
export function createSize(C) {
  const { stage, scene, camera, part, gogo, brain, things, GOGO, targets, fx, voice, seen, P, BENCH, LAB, name, say } = C, s = gogo.state;
  const B = brain.B, { run, wait, until, walk, face, hop } = brain, cup = things.cup, apple = things.apple, ball = things.ball;
  const v3 = new THREE.Vector3(), v3b = new THREE.Vector3(), vWord = new THREE.Vector3(), W_BIG = LAB.words.big, W_SMALL = LAB.words.small;
  const jar = part.jar; jar.position.set(T.PLACE.jar[0], 0, T.PLACE.jar[1]); scene.add(jar);
  const wandRest = new THREE.Vector3(T.PLACE.jar[0] - 0.05, 0.9, T.PLACE.jar[1]);
  const W = { obj: part.wand, state: 'rest', pos: wandRest.clone(), to: wandRest.clone(), lock: null, anchorY: 0, s0: 1, back: 0, tilt: 0.12, lastPing: 1, vis: 1, here: true };
  W.obj.material = W.obj.material.clone(); W.obj.material.emissive = new THREE.Color('#ffd766'); W.obj.material.emissiveIntensity = 0.25; scene.add(W.obj);

  // ───────────────────────── 고고가 하고 싶은 일 ─────────────────────────
  const L = { lastTo: 1, tBig: -99, tSmall: -99, dizzy: false, fallT: -1, dir: 0, dirT: 0, watch: 0, clock: 0, pre: C.nofirst ? 0 : T.PRE, lastBy: {} }, K = { x0: 0, y0: 0, drag: false }, vRing = new THREE.Vector3();
  const cupY = () => Math.max(0.07 * cup.size, cup.h * cup.size + 0.03 - 0.74 * s.size);      // 컵 안에서 눈이 테두리 위로 나오는 높이
  async function toBench(tok) {
    if (B.hop) await until(tok, () => !B.hop); if (B.where === 'bench') return;
    const t = B.where === 'cup' ? cup : apple; hop(t.x + 0.25, clamp(t.z + t.r * t.size + 0.42 * s.size + 0.15, BENCH.Z0, BENCH.Z1), 0, 'bench'); await until(tok, () => !B.hop);
  }
  C.toBench = toBench;
  async function approach(tok, t) { const side = s.pos.x >= t.x ? 1 : -1; await walk(tok, t.x + side * (t.r * t.size + 0.4 * s.size + 0.14), t.z + 0.5); await face(tok, Math.atan2(t.x - s.pos.x, t.z - s.pos.z)); }
  function nudge(t, hard = 1) { t.tvx += rand(-1, 1) * 3 * hard; t.tvz += (Math.random() < 0.5 ? -1 : 1) * 5 * hard; if (t.ball) t.vx += (Math.random() < 0.5 ? -1 : 1) * 0.8 * hard; if (t === cup) sfx.clink(); else sfx.tick(); }
  function fallNow() { gogo.act('fall', { lock: true }); gogo.setMood('wow', 0.5); L.fallT = 0; say('oops'); }

  /** 고고를 놓은 뒤: 크면 쿵쿵 걷고, 작으면 종종거리다 컵에 들어가고, 끝에서 끝으로 갔으면 어지럽다. */
  async function afterSelf(tok) {
    if (L.dizzy) { L.dizzy = false; seen.add('dizzy'); gogo.setMood('dizzy', 3.2); gogo.pose('sway', 1); say('dizzy'); await wait(tok, 3); gogo.pose('sway', 0); gogo.setMood('smile', 1.2); await wait(tok, 0.8); }
    if (B.where !== 'bench') { if (B.where === 'cup') await wait(tok, T.CUP_STAY); await toBench(tok); return; }
    if (s.sizeTo > T.BIG_AT) { gogo.setMood('joy', 1); say('big'); await wait(tok, 0.5); const x = s.pos.x > 0 ? -1.7 : 1.7; await walk(tok, x, 0.6); await wait(tok, 0.3); await walk(tok, -x * 0.35, 0.5); gogo.setMood('smile', 1.5); await face(tok, 0); }
    else if (s.sizeTo < T.SMALL_AT) { gogo.setMood('fluster', 0.7); say('small'); await walk(tok, s.pos.x + (s.pos.x > 0.4 ? -0.9 : 0.9), 0.65); await intoCup(tok); }
    else { gogo.act('jump', { mood: 'joy' }); say('joy'); await wait(tok, 0.9); }
  }
  async function intoCup(tok) {
    if (cup.state !== 'up' || cup.size < 0.8 || s.sizeTo * 0.36 > cup.size * 0.31) { await face(tok, 0); return; }
    await walk(tok, cup.x - 0.1, cup.z + cup.r * cup.size + 0.34); hop(cup.x, cup.z, cupY(), 'cup'); await until(tok, () => !B.hop);
    seen.add('cupHide'); gogo.act('peek', { mood: 'smile' }); say('joy'); sfx.clink(); await wait(tok, T.CUP_STAY); await toBench(tok);
  }
  /** 물건을 놓은 뒤: 다가가서 올려다보거나 내려다본다. 큰 사과에는 올라타고, 작은 의자에는 앉으려다 넘어진다. */
  async function afterThing(tok, t) {
    await toBench(tok);
    if (t.state === 'gone' || t.state === 'roll' || t.state === 'drop') return;
    if (t.size > T.BIG_AT) {
      await approach(tok, t); gogo.lookAt(topOf(t, v3)); gogo.setMood('wow', 1.6); say('wow'); await wait(tok, 1.2);
      if (t === apple && s.size < T.SMALL_AT) { hop(t.x, t.z, t.h * t.size * 0.93, 'apple', 0.7); await until(tok, () => !B.hop); seen.add('appleClimb'); gogo.act('jump', { mood: 'joy' }); say('joy'); await wait(tok, 0.9); gogo.setMood('smile', T.PERCH_STAY); gogo.lookAt(camera.position); await wait(tok, T.PERCH_STAY); await toBench(tok); }
      else gogo.setMood('smile', 1);
    } else if (t.size < T.SMALL_AT) {
      await approach(tok, t); gogo.lookAt(centerOf(t, v3)); gogo.setMood('smile', 1.5); say('hm'); await wait(tok, 0.9);
      if (t.name === 'chair' && s.size >= T.SMALL_AT) { await walk(tok, t.x, t.z + t.r * t.size + 0.34 * s.size); await face(tok, 0); await wait(tok, 0.25); seen.add('sitFall'); fallNow(); t.vy = 2.2; nudge(t, 1.5); await wait(tok, 2.7); gogo.setMood('smile', 1.2); }
      else { gogo.pose('poke', 1); await wait(tok, 0.35); nudge(t); await wait(tok, 0.35); gogo.pose('poke', 0); }
    } else { gogo.lookAt(centerOf(t, v3)); gogo.setMood('smile', 0.9); await wait(tok, 0.8); }
  }
  /** 심심하면 혼자 물건 하나를 건드려 본다. */
  async function poke(tok) {
    const pool = Object.values(things).filter(t => (t.state === 'home' || t.state === 'up') && t.size > 0.6 && t.size < 1.5); if (!pool.length) return;
    const t = pool[Math.floor(Math.random() * pool.length)]; await toBench(tok); await approach(tok, t); gogo.lookAt(centerOf(t, v3)); gogo.pose('poke', 1); await wait(tok, 0.35); nudge(t); seen.add('poke'); name(t); await wait(tok, 0.4); gogo.pose('poke', 0);
    gogo.setMood('smile', 1.2); await wait(tok, 0.7); await walk(tok, rand(-0.6, 0.7), rand(0.3, 0.6)); await face(tok, 0);
  }
  function topple(dir) { cup.state = 'down'; cup.dir = dir; cup.t = T.CUP_UP; cup.tvx += 4; sfx.clink(); seen.add('cupKnock'); gogo.setMood('wow', 1.1); say('wow'); stage.shake(T.SHAKE * 0.6); }

  // ── 물건마다 다른 버릇: 큰 공은 굴러떨어지고, 컵은 쓰러졌다 일어난다(크기가 지닌 버릇이라 다른 자리에서도 그대로 산다)
  ball.live = dt => {
    const t = ball, rr = t.r * t.size; t.floor = t.state === 'fall' ? -2.5 : 0;
    if (t.state === 'home') { if (t.big && (t.t -= dt) <= 0) { t.state = 'roll'; seen.add('ballOff'); L.watch = 2.5; gogo.setMood('wow', 1.4); say('wow'); } else t.vx += (-(t.x - t.home.x) * 3 - t.vx * 1.6) * dt; }
    else if (t.state === 'roll') { t.vx += (t.x >= 0 ? 1 : -1) * 2.6 * dt; if (Math.abs(t.x) > BENCH.EDGE + rr * 0.3) { t.state = 'fall'; t.floor = -2.5; t.vy = 0.01; t.t = 2.6; } }
    else if (t.state === 'fall') { if ((t.t -= dt) <= 0) { t.state = 'drop'; t.floor = 0; t.size = t.to = 1; t.v = 0; t.big = false; t.x = t.home.x; t.vx = 0; t.y = 3.2; t.vy = -0.01; fx.spark(v3.set(t.home.x, 1, t.home.z), '#9b8ad4', 16, 0.3, 1.4); sfx.spark(true); } }
    else if (t.state === 'drop' && t.y === 0 && t.vy === 0) t.state = 'home';
    t.x += t.vx * dt; t.roll -= t.vx * dt / Math.max(rr, 0.05);
  };
  cup.live = dt => {
    const t = cup;
    if (t.state === 'down') { t.lean += (Math.PI / 2 * t.dir - t.lean) * Math.min(1, 9 * dt); if ((t.t -= dt) <= 0 && Math.hypot(s.pos.x - t.x, s.pos.z - t.z) > t.r * t.size + 0.5 * s.size) { t.state = 'up'; t.vy = 2.6; t.y = 0.01; sfx.pop(); } }
    else t.lean += (0 - t.lean) * Math.min(1, 10 * dt);
  };
  cup.pose = ob => { ob.rotation.set(cup.tx * 0.12, 0, cup.tz * 0.12 - cup.lean); if (Math.abs(cup.lean) > 0.01) ob.position.y += Math.sin(Math.abs(cup.lean)) * cup.r * cup.size * 0.9; };

  // ───────────────────────── 손(지팡이) ─────────────────────────
  const wandPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -T.WAND_Z);
  function setTo(t, sz) { sz = clamp(sz, T.SIZE_MIN, T.SIZE_MAX); if (Math.abs(Math.log(sz / W.lastPing)) > 0.07) { W.lastPing = sz; sfx.ping(sz); } t.to = sz; }
  function lockOn(t, y) { if (X) X.onLock(t); W.lock = t; W.anchorY = y; W.s0 = t.to; W.lastPing = t.to; B.idle = 0; sfx.tick(); name(t); if (t === GOGO) { L.lastTo = t.to; L.dir = 0; brain.stop(); gogo.stop(); s.busy = true; } }
  function dragBy(y) {
    const t = W.lock, span = Math.log(T.SIZE_MAX / T.SIZE_MIN), raw = Math.log(W.s0) + (W.anchorY - y) / (innerHeight * T.DRAG_FULL) * span, ls = clamp(raw, Math.log(T.SIZE_MIN), Math.log(T.SIZE_MAX));
    if (ls !== raw) { W.anchorY = y; W.s0 = Math.exp(ls); }                         // 끝에 닿은 채 더 끌면 그 자리에서 다시 잰다(돌아서면 바로 반응)
    setTo(t, Math.exp(ls));
  }
  function release() {
    const t = W.lock; if (!t) return; W.lock = null; sfx.pop(); C.ask.act();
    if (t === GOGO) { s.sizeV += Math.sign(t.to - 1 || 1) * T.RELEASE_KICK * 0.5; run(afterSelf); } else { t.v += Math.sign(t.to - 1 || 1) * T.RELEASE_KICK; run(tok => afterThing(tok, t)); }
  }
  /** 누르기 한 번: 지팡이가 붙은 채 한 걸음에 커진다(이미 크면 작아진다). 끝나면 놓은 것과 같다. */
  function tapStep(t) { W.tap = { t, from: t.to, to: t.to < T.BIG_AT ? T.TAP_BIG : T.TAP_SMALL, k: 0 }; }
  const endPre = () => { if (L.pre > 0) { L.pre = 0; GOGO.to = 1; } W.demo = null; if (W.tap) { W.tap = null; release(); } if (X) X.endPre(); };
  function onDown(e) {
    endPre(); K.x0 = e.clientX; K.y0 = e.clientY; K.drag = false; K.onWand = false;
    if (PK.on && pkDown(e)) return;                                                                                                                            // 골라 듣기: 두 사과 가운데 하나를 눌렀다
    const tip = stage.screenOf(W.pos), t = pickAt(stage, targets, e.clientX, e.clientY);
    if ((W.state !== 'held' && Math.hypot(tip.x - e.clientX, tip.y - e.clientY + 40) < 70) || (X && !W.lock && X.hit(e))) { W.state = 'held'; P.mode = 'wand'; sfx.tick(); B.idle = 0; K.onWand = true; }       // 지팡이를 집는다
    else if (t) { W.state = 'held'; P.mode = 'wand'; lockOn(t, e.clientY); }                                                                                   // 대상을 바로 누르면 지팡이가 날아온다
    else { P.mode = 'walk'; if (stage.worldOn(C.benchPlane, e.clientX, e.clientY, v3)) C.tapBench(v3.x, v3.z); }
  }
  function onMove(e) {
    if (!K.drag && Math.hypot(e.clientX - K.x0, e.clientY - K.y0) > T.TAP_PX) K.drag = true;
    if (P.mode === 'wand') {
      if (W.lock && X && X.move(e)) return;                                             // 2판: 옆으로 끄는 중이면 깃털의 일(길이)
      if (W.lock) { dragBy(e.clientY); const c = stage.screenOf(centerOf(W.lock, v3)); if (Math.abs(c.x - e.clientX) > pxRadius(stage, W.lock) + T.BREAK_PAD || W.lock.state === 'gone') release(); }
      else { const tip = stage.screenOf(W.pos), t = pickAt(stage, targets, tip.x, tip.y) || pickAt(stage, targets, e.clientX, e.clientY); if (t) lockOn(t, e.clientY); }
    } else if (P.mode === 'walk' && stage.worldOn(C.benchPlane, e.clientX, e.clientY, v3) && s.target && B.where === 'bench') gogo.goTo(clamp(v3.x, -BENCH.X, BENCH.X), clamp(v3.z, BENCH.Z0, BENCH.Z1));
  }
  function onUp() { if (P.mode === 'wand' && X && X.up()) return; if (P.mode === 'wand') { if (W.lock && !K.drag) tapStep(W.lock); else { release(); W.state = 'back'; W.back = T.WAND_BACK; } } }

  // ───────────────────────── 매 장면 ─────────────────────────
  function crossing(t) {
    if (PK.mute > 0 && t === apple) { t.big = t.size > T.BIG_AT; t.small = t.size < T.SMALL_AT; return; }      // 골라 듣기가 두 사과의 크기를 맞추는 동안에는 낱말을 내지 않는다(답을 미리 말하면 안 된다)
    const sz = t.size, mine = t === GOGO, gapFor = w => { const g = L.lastBy[w] && L.lastBy[w] !== t.name ? T.OTHER_GAP : undefined; L.lastBy[w] = t.name; return g; }, o = { by: t.name, pitch: mine ? clamp(1.25 - (sz - 1) * 0.9, 0.3, 2) : undefined, rate: mine && sz > 1.2 ? 0.8 : undefined };   // 고고의 한마디는 고고 목소리(클수록 낮게)
    if (!t.big && sz > T.BIG_AT) { t.big = true; voice.word(W_BIG.text + '!', () => topOf(t, vWord), { ...o, cls: W_BIG.cls, gap: gapFor('big') }); sfx.spark(false); fx.spark(topOf(t, v3), '#ffcc70', 18, 0.3 * sz, 1.6); if (t === ball) t.t = 0.5; } else if (t.big && sz < T.BIG_AT - T.REARM) t.big = false;
    if (!t.small && sz < T.SMALL_AT) { t.small = true; voice.word(W_SMALL.text + '!', () => topOf(t, vWord), { ...o, cls: W_SMALL.cls, gap: gapFor('small') }); sfx.spark(true); fx.spark(topOf(t, v3), '#83c9ea', 14, 0.2, 1.2); } else if (t.small && sz > T.SMALL_AT + T.REARM) t.small = false;
  }
  function step(dt) {
    L.clock += dt; const gs = s.size, clock = L.clock;
    // 첫 손길: 들어가면 고고가 지팡이 곁에서 제 몸을 살짝 키웠다 줄였다 하고 있다(문턱은 넘지 않는다 — 낱말 없음)
    if (L.pre > 0 && !W.lock) { L.pre -= dt; GOGO.to = L.pre > 0 ? 1 + T.PRE_AMP * Math.sin((T.PRE - L.pre) * 7) : 1; W.state = 'demo'; W.to.set(s.pos.x + 0.55, 1.15 + 0.1 * Math.sin(clock * 6), s.pos.z + 0.35); if (Math.random() < dt * 25) fx.spark(W.pos, '#ffe9a8', 1, 0.1, 0.5); }
    for (const k of ['tap', 'demo']) { const a = W[k]; if (!a) continue; a.k = Math.min(1, a.k + dt / T.TAP_SEC); const e = a.k * a.k * (3 - 2 * a.k); setTo(a.t, a.from + (a.to - a.from) * e); if (a.k >= 1) { W[k] = null; if (k === 'tap') { release(); W.state = 'back'; W.back = T.WAND_BACK; } } }
    // 지팡이: 든 동안에는 손가락 위쪽에 별이 오게 따라온다. 놓으면 잠깐 있다가 꽂이로 돌아간다.
    if (W.state === 'held' && stage.worldOn(wandPlane, P.x, P.y, v3)) W.to.set(v3.x + T.WAND_TIP[0], v3.y + T.WAND_TIP[1], T.WAND_Z);
    else if (W.state === 'back' && (W.back -= dt) <= 0) { W.to.copy(wandRest); if (W.pos.distanceTo(wandRest) < 0.03) W.state = 'rest'; }
    const kw = 1 - Math.exp(-(W.state === 'held' ? T.WAND_FOLLOW : 7) * dt), dx = (W.to.x - W.pos.x) * kw; W.pos.lerp(W.to, kw);
    W.tilt += ((W.state === 'held' ? 0.42 : 0.12) - dx * 4 - W.tilt) * Math.min(1, 12 * dt); W.obj.position.copy(W.pos); W.obj.rotation.set(0, clock * (W.lock ? 5 : 1.2), 0); W.obj.rotation.z = W.tilt; W.obj.rotation.order = 'ZXY';
    if (W.state === 'rest') W.obj.position.y += Math.sin(clock * 2.2) * 0.035;
    W.obj.material.emissiveIntensity = W.lock ? 0.9 : 0.3 + 0.2 * Math.sin(clock * 3);
    if (Math.random() < dt * (W.lock ? 60 : W.state === 'rest' ? 3 : 10)) fx.spark(W.pos, '#ffe9a8', 1, 0.12, 0.5);
    if (W.lock) { const c = centerOf(W.lock, v3), k = Math.random(); fx.spark(v3b.copy(W.pos).lerp(c, k), k < 0.5 ? '#ffd766' : '#c9b8ff', 1, 0.05, 0.3); if (W.lock.state === 'gone' || W.lock.state === 'fall') release(); }

    for (const t of Object.values(things)) { t.lit = W.lock === t || !!(W.demo && W.demo.t === t); stepThing(t, dt); crossing(t); }
    crossing(GOGO);

    // 지팡이가 고고에게 닿아 있는 동안: 커지면 놀라서 제 손을 내려다보고, 작아지면 허둥댄다
    if (W.lock === GOGO) {
      const d = s.sizeTo - L.lastTo; L.lastTo = s.sizeTo;                                // 손이 끄는 쪽(용수철이 출렁이는 것은 치지 않는다)
      if (Math.abs(d) > 0.001) { L.dir = Math.sign(d); L.dirT = d > 0 ? 1.3 : 0.5; } else if ((L.dirT -= dt) <= 0) L.dir = 0;   // 커진 뒤에는 한동안 손을 들여다본다
      gogo.pose('hands', L.dir > 0 ? 1 : 0); gogo.pose('fluster', L.dir < 0 ? 1 : 0); if (L.dir > 0) gogo.setMood('wow', 0.4); else if (L.dir < 0) gogo.setMood('fluster', 0.4);
      if (L.dir > 0) gogo.lookAt(v3.set(s.pos.x + Math.sin(s.heading) * 0.55 * gs, s.y + 0.5 * gs, s.pos.z + Math.cos(s.heading) * 0.55 * gs)); else gogo.lookAt(W.pos);
    } else if (W.state === 'held') gogo.lookAt(W.pos);                                    // 지팡이를 눈으로 따라간다
    else if (L.watch > 0) { L.watch -= dt; gogo.lookAt(centerOf(ball, v3)); if (L.watch <= 0 && !B.tok) gogo.lookAt(camera.position); }
    // 끝에서 끝으로: 다 키웠다가 단숨에 다 줄이면(또는 그 반대) 어지럽다. tBig · tSmall = 그 끝에 마지막으로 있던 때
    if (gs > T.FULL_BIG) { if (clock - L.tSmall < T.DIZZY_SWEEP) { L.dizzy = true; L.tSmall = -99; } L.tBig = clock; }
    if (gs < T.FULL_SMALL) { if (clock - L.tBig < T.DIZZY_SWEEP) { L.dizzy = true; L.tBig = -99; } L.tSmall = clock; }
    if (L.fallT >= 0) { const was = L.fallT; L.fallT += dt; if (was < 0.5 && L.fallT >= 0.5) { gogo.setMood('dizzy', 1.5); sfx.thud(gs); stage.shake(T.SHAKE * gs * 0.5); } if (L.fallT > 2.5) L.fallT = -1; }

    perch();
    // 부딪힘: 큰 고고가 걷다가 컵을 쓰러뜨린다 · 공은 차이고 · 사과와 의자는 비켜 간다
    if (B.where === 'bench' && !B.hop) for (const t of Object.values(things)) {
      if (t.y > 0.3 || t.state === 'fall' || t.state === 'gone') continue; const ddx = s.pos.x - t.x, ddz = s.pos.z - t.z, d = Math.hypot(ddx, ddz) || 0.001, need = (t === cup && gs > T.BIG_AT ? 0.42 : 0.3) * gs + t.r * t.size * 0.85;   // 큰 고고는 컵 곁을 지나기만 해도 건드린다
      if (d >= need) continue;
      if (t === cup && t.state === 'up' && gs > T.BIG_AT && s.v > 0.05) topple(ddx > 0 ? 1 : -1); else if (t.ball) t.vx -= ddx / d * 3 * dt * 8;
      if (!(t === cup && t.state === 'down')) { s.pos.x += ddx / d * (need - d); s.pos.z = clamp(s.pos.z + ddz / d * (need - d), BENCH.Z0, BENCH.Z1); }
    }
    // 심심하면 혼자 건드려 본다(조르는 중에는 하지 않는다)
    if (!B.tok && !W.lock && W.state !== 'held' && !s.moving && !s.act && B.where === 'bench' && !C.ask.active) { B.idle += dt; if (B.idle > T.IDLE_POKE) run(poke); } else if (W.lock || s.moving) B.idle = 0;
    if (X) X.step(dt);
    pkStep(dt);
  }
  /** 컵 안 · 사과 위에 있는 동안 그 물건에 붙어 있는다(다른 자리로 옮겨 가는 중에도). */
  function perch() {
    if (B.where === 'cup') { s.pos.x = cup.x; s.pos.z = cup.z; s.y = cupY(); s.target = null;
      if (cup.state !== 'up' || cup.size < 0.75 || s.sizeTo * 0.36 > cup.size * 0.34) { const grew = s.sizeTo * 0.36 > cup.size * 0.34; seen.add('cupPop'); run(async tok => { await toBench(tok); if (grew && cup.state === 'up') topple(-1); gogo.setMood('wow', 1); if (W.lock !== GOGO) await afterSelf(tok); }); if (W.lock === GOGO) s.busy = true; } }
    if (B.where === 'apple') { s.pos.x = apple.x; s.pos.z = apple.z; s.y = apple.h * apple.size * 0.93; s.target = null; if (apple.size < T.BIG_AT - 0.2 || s.sizeTo > 0.95) run(async tok => { await toBench(tok); gogo.setMood('wow', 0.8); }); }
  }
  /** 이 자리에 없을 때도 도는 일: 지팡이 꽂이가 실험대 속으로 들어가고 나온다. */
  function bg(dt) { bg1(dt); if (X) X.frame(dt); }
  function bg1(dt) {
    const to = W.here ? 1 : 0; if (W.vis === to) return; W.vis += clamp(to - W.vis, -T.FURN * dt, T.FURN * dt); const d = (1 - W.vis * W.vis * (3 - 2 * W.vis)) * T.FURN_DROP;
    jar.position.y = -d; jar.visible = W.obj.visible = W.vis > 0.02; if (!W.here || W.state === 'rest') { W.pos.set(wandRest.x, wandRest.y - d, wandRest.z); W.to.copy(W.pos); W.obj.position.copy(W.pos); } if (W.vis === 1) { W.to.copy(wandRest); }
  }
  // 발소리: 클수록 묵직하고, 큰 고고가 걸으면 실험대가 흔들려 물건이 들썩인다(크기가 지닌 버릇 — 어느 자리에서나)
  gogo.on('step', (side, gait) => {
    const gs = s.size; if (gait === 'scurry') { sfx.tick(); return; } sfx.thud(gs);
    if (gait === 'heavy') { stage.shake(T.SHAKE * gs / 1.8); for (const t of Object.values(things)) if (t.y === 0 && t.state !== 'down') { t.vy = 0.9; t.y = 0.001; t.tvz += rand(-2, 2); } fx.spark(v3.set(s.pos.x, 0.05, s.pos.z), '#f7ebd5', 5, 0.3, 0.6); }
  });

  // ───────────────────────── 첫 손길 ─────────────────────────
  const usable = t => (t.state === 'home' || t.state === 'up') && t.y < 0.05 && t.size > 0.8 && t.size < 1.25;
  const first = {
    /** n 번째 해 보이기: 물건 하나에 지팡이를 대고 키워 보인다(홀수 번째는 줄여 보인다) → 제 크기로 돌려놓고 → 지팡이를 아이 쪽으로 내민다. */
    show(n) {
      if (X) { if (n % 2 === 0) return X.show(n >> 1); n = (n - 1) >> 1; X.ringF = false; }      // 2판: 첫 해 보이기는 깃털(짝수 번째) — 사이사이에 1판의 해 보이기
      const order = ['apple', 'ball', 'cup', 'chair'].map(k => things[k]), t = [...order.slice(n % 4), ...order.slice(0, n % 4)].find(usable); first.done = false; if (!t) return;
      run(async tok => {
        L.pre = 0; GOGO.to = 1; await toBench(tok); await approach(tok, t); gogo.lookAt(centerOf(t, v3)); gogo.pose('reach', 1); W.state = 'demo'; topOf(t, W.to); W.to.y += 0.3; W.to.z += 0.25;
        await wait(tok, 0.3); first.t = t; first.done = false; W.demo = { t, from: t.to, to: n % 2 ? T.TAP_SMALL : T.TAP_BIG, k: 0 }; await until(tok, () => !W.demo, 2); first.done = true;
        gogo.pose('reach', 0); gogo.setMood(n % 2 ? 'smile' : 'wow', 1.3); say(n % 2 ? 'hm' : 'wow'); gogo.lookAt(topOf(t, v3)); await wait(tok, 1.3);
        W.demo = { t, from: t.to, to: 1, k: 0 }; await until(tok, () => !W.demo, 2);
        await face(tok, 0); gogo.pose('reach', 1); gogo.lookAt(camera.position); gogo.setMood('smile', 1.6); W.to.set(clamp(s.pos.x + T.OFFER[0], -2.6, 2.6), T.OFFER[1], T.OFFER[2]); await wait(tok, 0.9); gogo.pose('reach', 0);
      });
    },
    /** 빛 고리: 방금 해 보인 것이 아닌, 제 크기의 물건 하나(의자부터). */
    pick: () => ['chair', 'cup', 'ball', 'apple'].map(k => things[k]).find(t => usable(t) && t !== first.t) || null,
    ring() { if (X && X.ringF) return X.featherAt(vRing); const t = first.pick(); return t ? centerOf(t, vRing) : null; },
    r() { if (X && X.ringF) return T2.RING_R; const t = first.pick(); return t ? Math.max(t.r, t.h * 0.5) * t.size + 0.14 : 0.4; },
    ready: () => first.done, t: null, done: false,
  };
  const by = n => n === 'gogo' ? GOGO : things[n];
  /** 확인용: 화면의 한 점을 한 번 누른다(진짜 손가락과 같은 길 — 껍데기의 pressAt 과 같다). */
  const pressAt = async (x, y, tick, hold = 3) => { P.down = true; P.x = x; P.y = y; C.ask.touch(); if (C.first) C.first.touch(); onDown({ clientX: x, clientY: y }); for (let i = 0; i < hold; i++) await tick(); P.down = false; onUp(); P.mode = null; };

  // ───────────────────────── 2판: 깃털 — 옆으로 늘이고 줄인다(Long · Short). 판이 1 이면 X = null(아무것도 만들지 않는다) ─────────────────────────
  const R2D = C.R2 ? C.R2('size') : null, X = R2D ? createR2(R2D) : null;
  function createR2(D) {
    const WD = C.WORDS, [wLong, wShort] = D.words.map(x => x.w), LEN = {}, ents = [], vF = new THREE.Vector3(), AXZ = new THREE.Vector3(0, 0, 1);
    /** 옆 길이를 지니는 것 다섯(물건 넷 + 고고). 세계의 가로로만 늘어나게 겉에 한 겹(holder)을 씌운다 — 구르는 공 · 쓰러진 컵 · 돌아선 고고도 가로로 늘어난다. */
    const ent = (name, t, obj) => { const holder = new THREE.Group(); (obj.parent || scene).add(holder); holder.add(obj); const e = { name, t, holder, v: 1, to: 1, vel: 0, long: false, short: false }; LEN[name] = e; ents.push(e); };
    for (const n of ['chair', 'apple', 'cup', 'ball']) ent(n, things[n], things[n].obj); ent('gogo', GOGO, gogo.root);
    const of = t => LEN[t.name];
    // 도착한 것: 깃털(지팡이를 따라다닌다 — 지팡이처럼 뱅글뱅글 돌지는 않고 팔랑인다)
    const FG = new THREE.Group(); let fm = null; if (R2_GLB) R2_GLB.scene.traverse(o => { if (o.isMesh && o.name === 'feather') fm = o; });
    if (fm) { fm.material = fm.material.clone(); fm.material.emissive = new THREE.Color('#2fd0c0'); fm.material.emissiveIntensity = 0.06; fm.castShadow = true; fm.position.set(0, 0, 0); FG.add(fm); } scene.add(FG);
    const S2 = { clock: 0, pop: 0, popV: 0, used: 0, pre: false, tap: null, demo: null, axis: null, x0: 0, y0: 0, ax: 0, l0: 1, ping: 1, last: null, mime: 1, mimeTo: 1, off: 0, lastBy: {}, dir: 0, dirT: 0, lastTo: 1 };
    const featherAt = out => out.set(T2.FEATHER[0], T2.FEATHER[1], T2.FEATHER[2]).applyAxisAngle(AXZ, FG.rotation.z).add(W.obj.position);
    const hit = e => { if (!W.obj.visible) return false; const c = stage.screenOf(featherAt(vF)); return Math.hypot(c.x - e.clientX, c.y - e.clientY) < T2.HIT_PX; };
    const over = (t, out) => { topOf(t, out); out.y += T2.OVER[0]; out.z += T2.OVER[1]; return out; };
    function setLen(e, v) { v = clamp(v, T2.LEN_MIN, T2.LEN_MAX); if (Math.abs(Math.log(v / S2.ping)) > 0.07) { S2.ping = v; sfx.ping(v); } e.to = v; }
    /** 놓았다(끌던 손을 뗐다 · 깃털의 한 번이 끝났다): 한 번 더 출렁이고 고고가 반응한다. */
    function releaseLen(e) { sfx.pop(); C.ask.act(); e.vel += Math.sign(e.to - 1 || 1) * T2.KICK; run(tok => afterLen(tok, e)); }
    async function afterLen(tok, e) {
      const t = e.t;
      if (t === GOGO) {
        if (B.where !== 'bench') { if (B.where === 'cup') await wait(tok, T.CUP_STAY); await toBench(tok); return; }
        if (e.to > T2.LONG_AT) { gogo.setMood('wow', 1.2); say('wow'); if (gogo.acts.stretchWide) gogo.act('stretchWide'); else gogo.pose('reach', 1); await wait(tok, 1.1); gogo.pose('reach', 0); gogo.setMood('joy', 1.2); await walk(tok, s.pos.x > 0 ? -1.1 : 1.1, 0.55); await face(tok, 0); }      // 국수처럼 늘어난 채 걸어 본다
        else if (e.to < T2.SHORT_AT) { gogo.setMood('fluster', 0.8); say('small'); gogo.pose('hands', 1); await wait(tok, 1.0); gogo.pose('hands', 0); gogo.setMood('smile', 1.2); await face(tok, 0); }
        else { gogo.act('jump', { mood: 'joy' }); say('joy'); await wait(tok, 0.9); }
        return;
      }
      await toBench(tok); if (t.state !== 'home' && t.state !== 'up') return;
      const side = s.pos.x >= t.x ? 1 : -1; await walk(tok, t.x + side * (t.r * t.size * Math.max(1, e.to) + 0.4 * s.size + 0.14), t.z + 0.5); await face(tok, Math.atan2(t.x - s.pos.x, t.z - s.pos.z)); gogo.lookAt(centerOf(t, v3));
      if (e.to > T2.LONG_AT) { gogo.setMood('wow', 1.5); say('wow'); if (gogo.acts.stretchWide) gogo.act('stretchWide'); else gogo.pose('reach', 1); await wait(tok, 1.2); gogo.pose('reach', 0); gogo.setMood('smile', 1); }      // 두 팔을 벌려 재 본다
      else if (e.to < T2.SHORT_AT) { gogo.setMood('smile', 1.5); say('hm'); gogo.pose('poke', 1); await wait(tok, 0.35); nudge(t); await wait(tok, 0.35); gogo.pose('poke', 0); }
      else { gogo.setMood('smile', 0.9); await wait(tok, 0.8); }
    }
    /** 깃털을 눌렀다: 깃털이 방금 만진 것(없으면 제 길이인 것 — 의자부터)으로 날아가 한 번 늘인다. 이미 길면 줄인다. */
    function featherTap() {
      const can = t => t === GOGO ? B.where === 'bench' && L.fallT < 0 && !B.hop : (t.state === 'home' || t.state === 'up') && t.y < 0.05;
      let t = S2.last && can(S2.last) ? S2.last : null; if (!t) t = ['chair', 'apple', 'cup', 'ball'].map(k => things[k]).find(q => can(q) && q !== first.t) || null;
      S2.popV += 5; sfx.tick(); B.idle = 0; S2.used++; fx.spark(featherAt(v3), '#7ff0dc', 8, 0.2, 0.9);
      if (!t) { W.state = 'back'; W.back = T.WAND_BACK; return; }
      S2.last = t; const e = of(t); W.state = 'feather'; name(t); S2.ping = e.to; if (t === GOGO) { brain.stop(); gogo.stop(); s.busy = true; }
      S2.tap = { e, from: e.to, to: e.to < T2.LONG_AT ? T2.TAP_LONG : T2.TAP_SHORT, k: 0, fly: 0.5 };
    }
    /** 대고 끄는 중: 처음 움직인 쪽이 옆이면 깃털의 일(길이)이다 — true 를 주면 1판의 위아래 끌기는 돌지 않는다. */
    function move(ev) {
      if (!S2.axis) { const dx = Math.abs(ev.clientX - S2.x0), dy = Math.abs(ev.clientY - S2.y0); if (Math.max(dx, dy) <= T.TAP_PX) return false; S2.axis = dx > dy * T2.AXIS ? 'x' : 'y'; if (S2.axis === 'x') { S2.ax = ev.clientX; S2.l0 = of(W.lock).to; S2.ping = S2.l0; S2.lastTo = S2.l0; S2.used++; } }
      if (S2.axis !== 'x') return false;
      const e = of(W.lock), span = Math.log(T2.LEN_MAX / T2.LEN_MIN), raw = Math.log(S2.l0) + (ev.clientX - S2.ax) / (Math.min(innerWidth, innerHeight) * T2.DRAG_FULL) * span, ls = clamp(raw, Math.log(T2.LEN_MIN), Math.log(T2.LEN_MAX));
      if (ls !== raw) { S2.ax = ev.clientX; S2.l0 = Math.exp(ls); }                    // 끝에 닿은 채 더 끌면 그 자리에서 다시 잰다
      setLen(e, Math.exp(ls)); if (W.lock.state === 'gone') release(); return true;
    }
    /** 손을 뗐다: 옆으로 끌던 중이면 길이를 놓고, 깃털(지팡이)을 끌지 않고 눌렀다 뗀 것이면 깃털의 한 번. true 를 주면 1판의 onUp 은 돌지 않는다. */
    function up() {
      if (W.lock && S2.axis === 'x') { const e = of(W.lock); W.lock = null; S2.axis = null; releaseLen(e); W.state = 'back'; W.back = T.WAND_BACK; return true; }
      if (!W.lock && !K.drag && K.onWand) { featherTap(); return true; }
      return false;
    }
    /** n 번째 깃털 해 보이기: 물건 하나를 깃털로 쓸어 늘여 보인다(홀수 번째는 줄여 보인다) → 제 길이로 돌려놓고 → 지팡이를 내민다(빛 고리는 깃털에). */
    function show(m) {
      const order = ['apple', 'ball', 'cup', 'chair'].map(k => things[k]), ok = t => usable(t) && Math.abs(of(t).to - 1) < 0.2, t = [...order.slice(m % 4), ...order.slice(0, m % 4)].find(ok); first.done = false; api.ringF = true; if (!t) return;
      run(async tok => {
        L.pre = 0; GOGO.to = 1; await toBench(tok); await approach(tok, t); gogo.lookAt(centerOf(t, v3)); gogo.pose('reach', 1); W.state = 'demo'; over(t, W.to);
        await wait(tok, 0.3); first.t = t; first.done = false; S2.ping = of(t).to; S2.demo = { e: of(t), from: of(t).to, to: m % 2 ? T2.TAP_SHORT : T2.TAP_LONG, k: 0, fly: 0 }; await until(tok, () => !S2.demo, 2); first.done = true;
        gogo.pose('reach', 0); gogo.setMood(m % 2 ? 'smile' : 'wow', 1.3); say(m % 2 ? 'hm' : 'wow'); gogo.lookAt(topOf(t, v3)); await wait(tok, 1.3);
        S2.demo = { e: of(t), from: of(t).to, to: 1, k: 0, fly: 0 }; await until(tok, () => !S2.demo, 2);
        await face(tok, 0); gogo.pose('reach', 1); gogo.lookAt(camera.position); gogo.setMood('smile', 1.6); W.to.set(clamp(s.pos.x + T2.OFFER_X, -2.6, 2.6), T.OFFER[1], T.OFFER[2]); await wait(tok, 0.9); gogo.pose('reach', 0);
      });
    }
    /** 이 자리에 있는 동안 매 장면(1판의 step 뒤에). */
    function step(dt) {
      // 들어가면 고고가 깃털 지팡이 곁에서 옆으로 살짝 출렁인다(1판의 「키웠다 줄였다」 대신 — 문턱은 넘지 않는다 · 낱말 없음)
      if (L.pre > 0 && !W.lock) { GOGO.to = 1; LEN.gogo.to = 1 + T2.PRE_AMP * Math.sin((T.PRE - L.pre) * 7); S2.pre = true; }
      else if (S2.pre) { S2.pre = false; if (!(S2.tap && S2.tap.e === LEN.gogo) && W.lock !== GOGO) LEN.gogo.to = 1; }
      S2.off += ((S2.pre ? T2.PRE_DX : 0) - S2.off) * Math.min(1, 7 * dt); if (Math.abs(S2.off) > 0.002) { W.obj.position.x += S2.off; W.obj.position.y += S2.off / T2.PRE_DX * T2.PRE_DY; }      // 그동안 지팡이를 옆으로 비켜 든다(보이는 자리만 — 1판의 step 이 W.to 를 다시 정하므로 그려지는 자리에 더한다 · 깃털 · 빛 고리는 이 자리를 따른다)
      for (const k of ['tap', 'demo']) {
        const a = S2[k]; if (!a) continue; over(a.e.t, W.to);
        if (a.fly > 0) { a.fly -= dt; W.pos.lerp(W.to, 1 - Math.exp(-9 * dt)); if (W.pos.distanceTo(W.to) > 0.45 && a.fly > 0) continue; a.fly = 0; }      // 깃털이 그 물건까지 날아간 뒤에 쓴다
        a.k = Math.min(1, a.k + dt / T2.TAP_SEC); const q = a.k * a.k * (3 - 2 * a.k); setLen(a.e, a.from + (a.to - a.from) * q); W.to.x += Math.sin(a.k * Math.PI * 4) * T2.SWEEP;
        if (a.k >= 1) { S2[k] = null; if (k === 'tap') { releaseLen(a.e); W.state = 'back'; W.back = T.WAND_BACK; } }
      }
      // 낱말: 옆 길이가 문턱을 넘는 순간에 한 번(자료 r2.words 의 때)
      for (const e of ents) {
        const t = e.t, mine = t === GOGO, top = () => topOf(t, vWord), gapFor = w => { const g = S2.lastBy[w] && S2.lastBy[w] !== e.name ? T.OTHER_GAP : undefined; S2.lastBy[w] = e.name; return g; };
        const o = { by: e.name, pitch: mine ? clamp(1.25 - (s.size - 1) * 0.9, 0.3, 2) : undefined, rate: mine && e.v > 1.2 ? 0.8 : undefined };
        if (!e.long && e.v > T2.LONG_AT) { e.long = true; voice.word(WD[wLong].text + '!', top, { ...o, cls: WD[wLong].cls, gap: gapFor(wLong) }); sfx.spark(false); fx.spark(topOf(t, v3), '#7ff0dc', 18, 0.3 * e.v, 1.6); } else if (e.long && e.v < T2.LONG_AT - T2.REARM) e.long = false;
        if (!e.short && e.v < T2.SHORT_AT) { e.short = true; voice.word(WD[wShort].text + '!', top, { ...o, cls: WD[wShort].cls, gap: gapFor(wShort) }); sfx.spark(true); fx.spark(topOf(t, v3), '#c9b8ff', 14, 0.2, 1.2); } else if (e.short && e.v > T2.SHORT_AT + T2.REARM) e.short = false;
      }
      // 깃털이 고고에게 닿아 옆으로 끌리는 동안: 늘어나면 놀라서 제 손을 보고, 줄어들면 허둥댄다
      if (W.lock === GOGO && S2.axis === 'x') {
        const d = LEN.gogo.to - S2.lastTo; S2.lastTo = LEN.gogo.to; if (Math.abs(d) > 0.001) { S2.dir = Math.sign(d); S2.dirT = 0.6; } else if ((S2.dirT -= dt) <= 0) S2.dir = 0;
        gogo.pose('hands', S2.dir > 0 ? 1 : 0); gogo.pose('fluster', S2.dir < 0 ? 1 : 0); if (S2.dir > 0) gogo.setMood('wow', 0.4); else if (S2.dir < 0) gogo.setMood('fluster', 0.4);
      }
    }
    /** 어느 자리에 있든 매 장면: 길이 용수철 → 겉 겹에 입힌다 · 깃털이 지팡이를 따라간다. */
    function frame(dt) {
      S2.clock += dt; S2.mime += (S2.mimeTo - S2.mime) * Math.min(1, 6 * dt);
      for (const e of ents) {
        e.vel += (T2.K * (e.to - e.v) - T2.C * e.vel) * dt; e.v = Math.max(0.2, e.v + e.vel * dt);
        const t = e.t, l = e.v * (t === GOGO ? S2.mime : 1), h = e.holder;
        if (Math.abs(l - 1) < 0.002 && Math.abs(e.vel) < 0.01) { if (h.scale.x !== 1 || h.scale.y !== 1) { h.scale.set(1, 1, 1); h.position.set(0, 0, 0); } continue; }
        const j = clamp(e.vel / Math.max(e.v, 0.3) * T2.JELLY, -0.18, 0.18), k = (l > 1 ? l ** -T2.THIN : 1) * (1 - j * 0.5), sx = l * (1 + j * 0.3);      // 길어지면 가늘어진다(국수처럼 — 짧아질 때는 키가 그대로다: 커지면 「짧다」로 안 읽힌다) · 출렁
        h.scale.set(sx, k, k); h.position.set(t.x * (1 - sx), t.y * (1 - k), t.z * (1 - k));                                             // 그것이 선 자리를 가운데로
      }
      FG.visible = W.obj.visible && !!fm; if (!FG.visible) return;
      S2.popV += (140 * (1 - S2.pop) - 11 * S2.popV) * dt; S2.pop = Math.max(0, S2.pop + S2.popV * dt);
      const work = !!(S2.tap || S2.demo) || (!!W.lock && S2.axis === 'x'), fresh = S2.used ? 0 : 1, beat = Math.max(0, Math.sin(S2.clock * Math.PI * 2 * T2.POP)) ** 6;      // 아직 안 써 봤으면 통통거린다
      FG.position.copy(W.obj.position); FG.scale.setScalar(S2.pop * (1 + 0.13 * fresh * beat));
      FG.rotation.set(0, Math.sin(S2.clock * 1.9) * 0.22, W.tilt * 0.7 + Math.sin(S2.clock * (work ? 17 : 3.1)) * (work ? 0.16 : 0.06));
      fm.material.emissiveIntensity = work ? 0.55 : 0.06 + 0.04 * Math.sin(S2.clock * 3) + 0.3 * fresh * beat;
      if (W.here && Math.random() < dt * (work ? 50 : 4)) fx.spark(featherAt(v3), Math.random() < 0.5 ? '#7ff0dc' : '#fff3c4', 1, 0.14, 0.6);
    }
    const thingIn = say => ['chair', 'apple', 'cup', 'ball', 'gogo'].find(n => say.toLowerCase().includes(n)), wordIn = say => say.toLowerCase().includes(wLong) ? wLong : wShort;
    const api = {
      ringF: false, featherAt, hit, move, up, show, step, frame, S: S2, LEN,
      /** 부탁 둘(문장은 자료 r2.asks — 물건과 낱말은 문장에서 읽는다): 긴 쪽은 옆 길이 ≥ 문턱 · 짧은 쪽은 ≤ 문턱. */
      asks: D.asks.map(say => { const w = wordIn(say), n = thingIn(say); return { say, thing: n, want: w === wLong ? 'len>=' + T2.LONG_AT : 'len<=' + T2.SHORT_AT, words: [w, n] }; }),
      len: n => LEN[n] ? LEN[n].v : 1,
      onLock(t) { S2.x0 = P.x; S2.y0 = P.y; S2.axis = null; S2.last = t; },
      endPre() { S2.demo = null; if (S2.tap) { const e = S2.tap.e; S2.tap = null; releaseLen(e); W.state = 'back'; W.back = T.WAND_BACK; } },
      enter() { S2.pop = 0.3; S2.popV = 0; },
      /** 자리를 떠난다: 길이는 이 자리의 것 — 다 제 길이로 돌아온다. */
      leave() { S2.demo = null; S2.tap = null; S2.axis = null; S2.mimeTo = 1; for (const e of ents) e.to = 1; },
      busy: () => !!S2.tap || W.state === 'feather',
      /** 몸으로 흉내: Long = 두 팔을 옆으로 쭉 벌리며 몸이 살짝 늘어난다 · Short = 두 손을 모으고 몸이 움츠러든다. 2판 낱말이 아니면 false(1판이 맡는다). */
      mime(word, on) {
        if (word !== wLong && word !== wShort) return false; if (!on) { S2.mimeTo = 1; gogo.pose('reach', 0); gogo.pose('hands', 0); return true; }
        if (word === wLong) { S2.mimeTo = T2.MIME.long; if (gogo.acts.stretchWide) gogo.act('stretchWide', { hold: 1.6 }); else gogo.pose('reach', 1); gogo.setMood('wow', 4); say('big'); } else { S2.mimeTo = T2.MIME.short; gogo.pose('hands', 1); gogo.setMood('smile', 4); say('small'); }
        return true;
      },
      summary: () => ({ round: 2, r2: { arrived: fm ? ['feather'] : [], used: S2.used, len: ents.map(e => e.name + ' ' + e.v.toFixed(2)).join(' · ') } }),
      auto: {
        /** 깃털을 한 번 누른다(진짜 손가락과 같은 길). */
        feather: async (a, b, tick) => { const c = stage.screenOf(featherAt(vF)); await pressAt(c.x, c.y, tick); },
        /** 그것에 대고 옆으로 끌어 그 길이로 만든다(진짜 손가락과 같은 길 — onDown · onMove · onUp). */
        pull: async (a, b, tick) => {
          const t = by(a), c = stage.screenOf(centerOf(t, v3)), x0 = c.x, y0 = c.y, px = Math.log(+b / of(t).to) / Math.log(T2.LEN_MAX / T2.LEN_MIN) * Math.min(innerWidth, innerHeight) * T2.DRAG_FULL, lead = 14 * Math.sign(px || 1);
          P.down = true; P.x = x0; P.y = y0; C.ask.touch(); if (C.first) C.first.touch(); onDown({ clientX: x0, clientY: y0 }); await tick();
          for (let i = 0; i <= 30; i++) { P.x = x0 + lead + px * i / 30; onMove({ clientX: P.x, clientY: y0 }); await tick(); }
          P.down = false; onUp(); P.mode = null;
        },
        /** 바로 그 길이로(끊김 검사 · 화면 찍기용). */
        len: (a, b) => { const e = LEN[a]; e.to = e.v = +b; e.vel = 0; },
      },
    };
    return api;
  }

  // ───────────────────────── 골라 듣기(사다리 3칸의 본보기): "Big apple!" — 사과가 하나 더 굴러 들어와 큰 것 · 작은 것 둘이 된다 ─────────────────────────
  const KP = T2.PICK, askBig = LAB.stations.size.asks.find(a => a.thing === 'apple' && a.words[0] === 'big');
  const pickAsk = { say: askBig.say, thing: 'apple', want: 'picked=big', words: ['big', 'apple'], game: 'ask-pick' };       // 문장은 자료의 것 · 들어준 것 = 큰 사과를 눌렀다
  const asks1 = LAB.stations.size.asks, asks2 = X ? [...asks1, ...X.asks] : asks1, asksP = [...asks2, pickAsk];
  const PK = { on: false, n: 0, picked: '', pickT: 0, t2: null, phase: '', k: 0, mute: 0, out: 0, xa: 0, xb: 0, za: 0, zb: 0, log: [] };
  const pkBig = () => apple.size >= PK.t2.size ? apple : PK.t2;
  /** 부탁이 시작됐다: 둘째 사과가 굴러 들어온다. 있던 사과가 이미 크거나 작으면 새 사과가 그 반대, 제 크기면 번갈아(첫 번째는 있던 사과가 커진다). */
  function pkBegin() {
    if (!PK.t2) { const m = apple.mesh.clone(); m.position.set(0, -apple.h * 0.5, 0); PK.t2 = createThing(scene, m, { name: 'apple', x: 0, z: 0, r: apple.h * 0.5, h: apple.h, ball: true }); PK.t2.onBounce = v => sfx.bounce(v / 6); }
    const t2 = PK.t2, newBig = apple.size > T.BIG_AT ? false : apple.size < T.SMALL_AT ? true : PK.n % 2 === 1;
    PK.n++; PK.on = true; PK.picked = ''; PK.pickT = 0; PK.mute = KP.MUTE; PK.log.push(newBig ? 'new-big' : 'old-big');
    apple.to = newBig ? Math.min(apple.to, T.TAP_SMALL) : Math.max(apple.to, T.TAP_BIG);
    t2.size = t2.to = newBig ? T.TAP_BIG : T.TAP_SMALL; t2.v = 0; t2.y = 0; t2.vy = 0; t2.obj.visible = true;
    PK.xa = KP.FROM[0]; PK.za = KP.FROM[1]; PK.xb = clamp(apple.x + KP.DX, -BENCH.X, BENCH.X); PK.zb = KP.Z; t2.x = PK.xa; t2.z = PK.za; PK.phase = 'in'; PK.k = 0; sfx.whoosh();
  }
  /** 두 사과 가운데 하나를 눌렀나(눌렀으면 true — 1판의 누르기는 돌지 않는다). 큰 것이면 들어준 것, 작은 것이면 고고가 킥킥 웃는다(부탁은 살아 있다). */
  function pkDown(e) {
    if (!PK.on || PK.phase === 'out' || !PK.t2) return false; const t = pickAt(stage, [apple, PK.t2], e.clientX, e.clientY); if (!t) return false;
    const ok = t === pkBig(); PK.picked = ok ? 'big' : 'small'; PK.pickT = KP.FORGET; PK.log.push('pick:' + PK.picked); P.mode = null; B.idle = 0;
    if (t.y < 0.05) { t.vy = 2.4; t.y = 0.001; } t.tvx += rand(-1, 1) * 3; sfx.tick(); fx.spark(topOf(t, v3), '#ffe9a8', 10, 0.25, 1.2);
    if (!ok) { gogo.setMood('smile', 1.2); say('giggle'); }
    return true;
  }
  /** 고고가 바라볼 곳 · 따라 말할 낱말이 뜰 곳: 고르기 전에는 두 사과의 가운데(눈길로 답을 알려 주지 않는다), 큰 것을 고른 뒤에는 그 사과 위. */
  function pkTop(out) { const t2 = PK.t2; if (!t2 || !t2.obj.visible) return topOf(apple, out); if (PK.picked === 'big') return topOf(pkBig(), out); topOf(apple, out); return out.lerp(topOf(t2, v3b), 0.5); }
  function pkStep(dt) {
    if (PK.mute > 0) PK.mute -= dt;
    if (PK.pickT > 0 && (PK.pickT -= dt) <= 0) PK.picked = '';
    const cur = C.ask.A.cur, mine = !!cur && cur.a === pickAsk; if (mine && !PK.on) pkBegin();
    const t2 = PK.t2; if (!t2 || !t2.obj.visible) return;
    if (PK.on && !mine) { PK.on = false; PK.out = PK.picked === 'big' ? KP.STAY : KP.GONE; }                            // 부탁이 끝났다(들어줬다 · 잊었다) → 조금 있다가 굴러 나간다
    if (!PK.on && PK.phase !== 'out' && (PK.out -= dt) <= 0) { PK.phase = 'out'; PK.k = 0; PK.xa = t2.x; PK.za = t2.z; PK.xb = KP.FROM[0]; PK.zb = KP.FROM[1]; sfx.whoosh(); }
    if (PK.phase === 'in' || PK.phase === 'out') {
      const inn = PK.phase === 'in'; PK.k = Math.min(1, PK.k + dt / (inn ? KP.IN : KP.OUT)); const e = inn ? 1 - (1 - PK.k) ** 3 : PK.k * PK.k;
      t2.x = PK.xa + (PK.xb - PK.xa) * e; t2.z = PK.za + (PK.zb - PK.za) * e; t2.roll = (inn ? 1 - e : e) * KP.TURNS * Math.PI * 2;
      if (PK.k >= 1) { if (inn) { PK.phase = 'stay'; t2.vy = 1.6; t2.y = 0.001; } else { PK.phase = ''; t2.obj.visible = false; return; } }
    }
    t2.lit = false; stepThing(t2, dt);
    if (B.where === 'bench' && !B.hop && PK.phase === 'stay') {                                                           // 고고는 둘째 사과도 비켜 간다
      const ddx = s.pos.x - t2.x, ddz = s.pos.z - t2.z, d = Math.hypot(ddx, ddz) || 0.001, need = 0.3 * s.size + t2.r * t2.size * 0.85;
      if (d < need) { s.pos.x += ddx / d * (need - d); s.pos.z = clamp(s.pos.z + ddz / d * (need - d), BENCH.Z0, BENCH.Z1); }
    }
  }
  function pkLeave() { PK.on = false; PK.phase = ''; PK.picked = ''; PK.pickT = 0; PK.mute = 0; if (PK.t2) PK.t2.obj.visible = false; }
  return {
    first,
    id: 'size', title: LAB.stations.size.title, T, W, L, place: { ...T.PLACE, gogo: T.HOME },
    /** 부탁: 1판 여섯(자료) + 2판이면 둘(자료 r2.asks) + big 이 새싹(사다리 2칸)인 동안에는 골라 듣기 하나. */
    get asks() { return C.ladder && C.ladder.rung('big') === 2 ? asksP : asks2; },
    /** 부탁이 읽는 상태: 1판의 것(크기 · 그 밖) + 옆 길이(len — 2판) + 골라 듣기에서 방금 고른 것(picked). */
    read: (n, k) => { if (k === 'picked') return PK.picked; if (k === 'len') return X ? X.len(n) : 1; const t = by(n); return !t ? undefined : k === 'size' ? t.size : t[k]; },
    top: (n, out) => PK.on && n === 'apple' ? pkTop(out) : by(n) ? topOf(by(n), out) : out.set(s.pos.x, 1.2, s.pos.z),
    wiggle: n => { const t = things[n]; if (t) { for (const q of PK.on && n === 'apple' ? [t, PK.t2] : [t]) { q.tvx += rand(-1, 1) * 3; q.tvz += (Math.random() < 0.5 ? -1 : 1) * 6; if (q.y === 0) { q.vy = 1.6; q.y = 0.001; } } } else if (n === 'gogo' && !brain.busy) gogo.setMood('wow', 0.8); },
    step, bg, perch, onDown, onMove, onUp, lockOn, setTo, release,
    enter() { W.here = true; if (!C.nofirst) L.pre = T.PRE; if (X) X.enter(); },
    /** 자리를 떠난다: 든 지팡이는 놓고, 컵 안 · 사과 위의 고고는 내려온다. */
    leave() { endPre(); if (W.lock) release(); W.state = 'rest'; W.here = false; P.mode = null; if (B.where !== 'bench') run(toBench); if (X) X.leave(); pkLeave(); },
    /** 조르면 안 되는 때: 컵 안 · 사과 위 · 넘어지는 중 · 지팡이가 닿아 있는 중. */
    busy: () => B.where !== 'bench' || L.fallT >= 0 || !!W.lock || !!B.hop || !!(X && X.busy()),
    /** 몸으로 흉내: Big = 두 팔을 번쩍 벌리며 펄쩍 · Small = 두 손을 모으고 몸을 옹송그린다. */
    mime(word, on) { if (X && X.mime(word, on)) return; if (!on) { gogo.pose('hands', 0); gogo.pose('lean', 0); return; } if (word === 'big') { gogo.act('surprise', { hold: 1.6, mood: 'wow' }); say('big'); } else { gogo.pose('hands', 1); gogo.pose('lean', 1); gogo.setMood('smile', 4); say('small'); } },
    summary: () => ({ wand: W.state, ...(X ? X.summary() : null), pick: PK.n ? { asked: PK.n, picked: PK.picked, two: !!(PK.t2 && PK.t2.obj.visible), log: PK.log, rung: C.ladder.rung('big'), p: (C.ladder.of('big') || {}).p, listed: C.ladder.rung('big') === 2 } : undefined }),
    auto: {
      lock: a => { const t = by(a), c = stage.screenOf(centerOf(t, v3)); P.x = c.x; P.y = c.y; P.down = true; P.mode = 'wand'; W.state = 'held'; C.ask.touch(); lockOn(t, c.y); },
      drag: async (a, b, tick) => { const s0 = W.lock.to; for (let i = 1; i <= 36; i++) { setTo(W.lock, s0 + (+a - s0) * i / 36); P.y -= (+a - s0) * 3; await tick(); } },
      release: () => { P.down = false; P.mode = null; release(); W.state = 'back'; W.back = T.WAND_BACK; },
      tap: (a, b) => C.tapBench(+a, +b),
      /** 골라 듣기: 두 사과 가운데 큰 것(big) · 작은 것(small)을 누른다(진짜 손가락과 같은 길). */
      pick: async (a, b, tick) => { if (!PK.t2) { brain.errors.push('pick: no second apple'); return; } const big = apple.size >= PK.t2.size ? apple : PK.t2, t = a === 'small' ? (big === apple ? PK.t2 : apple) : big, c = stage.screenOf(centerOf(t, v3)); await pressAt(c.x, c.y, tick); },
      ...(X ? X.auto : null),
    },
    at: n => { const c = stage.screenOf(n === 'wand' ? W.pos : centerOf(by(n), v3)); return [c.x, c.y + (n === 'wand' ? 40 : 0)]; },
  };
}
