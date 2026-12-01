/* 마을 · 고고의 부탁 수레 + 정원 자리 + 「오늘 가 볼 집」 — 묶음 8-0(학습설계 v1 · 4장 · 자료 data/learn.js 의 review · sitting · T).
 * 수레: 마을에 들어왔을 때 오늘 다시 만날 낱말이 있고(ladder.cart) 오늘 수레를 아직 안 봤으면, 고고가 작은 수레를 끌고 와 손짓한다(글 없음 · 수레에 빛 고리).
 *   누르면 부탁 LEARN.T.CART 개가 차례로 — 수레에서 그 낱말의 물건이 퐁 튀어나오고 고고가 그 낱말을 말한다. 그 물건을 누르면 들어준 것.
 *   골라 듣기(mode 'pick')는 비슷한 둘이 같이 나온다. 다른 것을 누르면 그것이 통통 튀고 고고가 킥킥 — 부탁은 살아 있다(틀렸다는 표시 없음).
 *   CART_HINT 초 뒤 고고가 맞는 것을 가리킨다(그 뒤에 누르면 「도움받아」) · CART_SELF 초 뒤에는 고고가 제 손으로 집어 들고 웃는다(적지 않는다 — 다음 날 다시 실린다).
 *   셋을 다 들어줬으면 씨앗 주머니가 정원 자리로 날아가 거기가 반짝인다(수 · 모으는 것 없음). 하나라도 고고가 했으면 주머니 없이 수레를 끌고 나간다.
 *   누르지 않고 집으로 가도 되고, 수레가 도는 동안에도 집은 그대로 눌린다(길을 막지 않는다).
 * 정원 자리: 마을 오른쪽 비탈의 작은 뜰(assets/cart.glb 의 garden). 누르면 ../garden/ 으로. 오늘 자란 낱말이 있으면 반짝인다.
 * 오늘 가 볼 집: 집 일곱 가운데 요즘 가장 덜 간 놀이의 집이 다른 집보다 눈에 띄게 빛난다(ladder.least). 길은 막지 않는다.
 * 지킨 것: 아이 화면에 수 · 글(영어 낱말 말고) 없음 · 저장은 ladder 만(이 파일은 저장소를 만지지 않는다) · 기록은 learn.note 로만 · 때는 전부 dt · 소리는 합성.
 * 낱말의 글은 자료에서(LAB.words → ZONES.words → 첫 글자만 크게). 수레의 수치는 LEARN.T. 여기 T 는 자료에 없는 구도 · 자리 · 연출의 때뿐이다.
 * 쓰는 법(intro.js): const C = await createCart({ … });  C.tick(dt) · C.down(x, y)(먹었으면 true) · C.enter(집 이름) · C.commands(누르기 함수) · C.summary() */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { AUTO, clamp } from '../../engine/stage.js?v=1';
import { sfx, tone } from '../../engine/sound.js?v=1';
import { ladder } from '../../engine/ladder.js';
import { createCritter } from '../../engine/critter.js';
import { LEARN } from '../../data/learn.js';
import { LAB } from '../../data/lab.js';
import { ZONES } from '../../data/zones.js';

// ───────────────────────── 낱말을 그리는 법(한곳에) ─────────────────────────
// 낱말: { what 무엇으로 그리나(아래 MAKE 의 이름), pair 골라 듣기에서 같이 나오는 짝(낱말), tint 색(flat = 제 색을 덮는다), size 크기 배수, live 살아 있는 몸짓 }. 여기 없는 낱말(mix · look · find · yummy …)은 싣지 않는다.
const DRAW = {
  apple: { what: 'apple', pair: 'lemon' }, cup: { what: 'cup', pair: 'box' }, ball: { what: 'ball', pair: 'apple' }, chair: { what: 'chair', pair: 'box' },
  duck: { what: 'duck', pair: 'rabbit' }, rabbit: { what: 'rabbit', pair: 'duck' }, cat: { what: 'cat', pair: 'dog' }, dog: { what: 'dog', pair: 'cat' },
  drum: { what: 'drum', pair: 'bell' }, bell: { what: 'bell', pair: 'drum' }, horn: { what: 'horn', pair: 'drum' }, box: { what: 'box', pair: 'cup' }, train: { what: 'train', pair: 'toy' }, toy: { what: 'toy', pair: 'train' },
  cake: { what: 'cake', pair: 'bread' }, bread: { what: 'bread', pair: 'cake' }, milk: { what: 'milk', pair: 'egg' }, egg: { what: 'egg', pair: 'milk' }, cheese: { what: 'cheese', pair: 'lemon' }, lemon: { what: 'lemon', pair: 'cheese' },
  red: { what: 'bottle', tint: '#f0483c', pair: 'blue' }, blue: { what: 'bottle', tint: '#3f8fe8', pair: 'red' }, yellow: { what: 'bottle', tint: '#ffd92e', pair: 'purple' }, pink: { what: 'bottle', tint: '#ff8fc0', pair: 'green' },
  purple: { what: 'bottle', tint: '#9a5fe0', pair: 'yellow' }, orange: { what: 'bottle', tint: '#ff9a2e', pair: 'blue' }, green: { what: 'bottle', tint: '#4fc25a', pair: 'pink' },
  big: { what: 'apple', size: 1.5, pair: 'small' }, small: { what: 'apple', size: 0.52, pair: 'big' },                     // 큰 사과 · 작은 사과
  hot: { what: 'cup', live: 'steam', tint: '#f26a4c', flat: true, pair: 'cold' }, cold: { what: 'cup', live: 'frost', pair: 'hot' },   // 김 나는 컵 · 얼음 든 컵
  loud: { what: 'horn', live: 'blare', size: 1.15, pair: 'quiet' }, quiet: { what: 'bell', live: 'hush', size: 0.6, pair: 'loud' },   // 나팔 · 작은 종
  fast: { what: 'rabbit', live: 'dash', pair: 'slow' }, slow: { what: 'snail', live: 'creep', pair: 'fast' },                   // 토끼 · 달팽이
  up: { what: 'box', live: 'float', pair: 'down' }, down: { what: 'anvil', live: 'sink', pair: 'up' },                          // 풍선 달린 상자 · 모루
};
// 무엇: from = 'lab'(assets/lab.glb 의 물건 — intro.js 가 이미 받았다) | 'own'(assets/cart.glb) | 'critter'(assets/<동물>.glb · engine/critter.js). k = 크기 · y = 바닥 맞춤 · h = 다 큰 키(누르는 자리 · 낱말이 뜨는 높이)
const MAKE = {
  apple: { from: 'lab', k: 0.62, h: 0.42 }, cup: { from: 'lab', k: 0.56, h: 0.36 }, ball: { from: 'lab', k: 0.72, y: 0.27, h: 0.4 }, chair: { from: 'lab', k: 0.46, h: 0.44 },
  duck: { from: 'critter', k: 0.8, h: 0.42 }, rabbit: { from: 'critter', k: 0.58, h: 0.46 }, cat: { from: 'critter', k: 0.72, h: 0.42 }, dog: { from: 'critter', k: 0.8, h: 0.42 },
  bottle: { from: 'own', k: 0.92, h: 0.46, with: 'bottle_liq' }, drum: { from: 'own', k: 1.05, h: 0.4 }, bell: { from: 'own', k: 1, h: 0.46 }, horn: { from: 'own', k: 1, h: 0.44 }, box: { from: 'own', k: 1, h: 0.32 },
  anvil: { from: 'own', k: 1.1, h: 0.32 }, train: { from: 'own', k: 0.95, h: 0.38 }, toy: { from: 'own', k: 1, h: 0.4 }, cake: { from: 'own', k: 1.1, h: 0.34 }, milk: { from: 'own', k: 1, h: 0.42 }, egg: { from: 'own', k: 1.15, h: 0.38 },
  bread: { from: 'own', k: 1.1, h: 0.3 }, cheese: { from: 'own', k: 1.1, h: 0.26 }, lemon: { from: 'own', k: 1.15, h: 0.34 }, snail: { from: 'own', k: 1.1, h: 0.4 },
};
/** 수레가 그 낱말을 낼 수 있나(ladder.cart 에 넘긴다). 골라 듣기는 짝도 그릴 수 있어야 한다. */
export const can = (w, n, mode) => !!DRAW[w] && (mode !== 'pick' || !!DRAW[DRAW[w].pair]);
/** 낱말의 글(자료에서). */
const textOf = w => (LAB.words[w] || ZONES.words[w] || {}).text || w[0].toUpperCase() + w.slice(1);
const clsOf = w => (LAB.words[w] || {}).cls || 'shout';

// ───────────────────────── 수치(자료에 없는 것 — 구도 · 자리 · 연출의 때) ─────────────────────────
const T = {
  FROM: [4.3, 0.95], GOGO: [6.55, 1.05], TRAIL: 0.98,        // 고고가 떠나는 자리(화면 왼쪽 밖) · 수레를 세우고 서는 자리 · 수레가 고고 뒤로 따라오는 거리
  SPOT: [[8.55, 1.18]], SPOTS: [[8.25, 1.2], [9.1, 1.2]],    // 물건이 놓이는 자리(하나일 때 · 둘일 때) — 고고 오른쪽 앞 풀밭
  VIEW: [9.1, 2.05, 4.6],                                    // 수레가 와 있는 동안 카메라가 보는 곳(마을보다 조금 아래 — 앞 풀밭이 보이게)
  COME_AFTER: 0.5, BECKON: 3.6, BECKON_FEW: 3, BECKON_SLOW: 2.5,   // 마을에 들어와 수레가 떠나기까지 · 기다리며 손짓하는 사이(초) · 이만큼 손짓한 뒤에는 사이를 이 배수로 늘린다(조르지 않게)
  POP: 0.55, POP_H: 0.85, SAY_AT: 0.4,                       // 물건이 튀어나와 놓이기까지 · 그 높이 · 고고가 낱말을 말하는 때
  TAKE: 0.42, GRAB_AT: 0.9, GRAB: 1.5, HINT_TURN: 0.5,                       // 물건이 고고에게 날아가는 시간 · 제 손으로 할 때 집기까지 · 집어 들고 웃는 시간 · 가리킬 때 그쪽으로 돌아서는 몫(다 돌면 얼굴이 안 보인다)
  POUCH_AT: 0.35, POUCH_FLY: 1.7, POUCH_H: 2.3, LEAVE_AFTER: 1.6, WAVE: 1.3,   // 주머니가 나오기까지 · 날아가는 시간 · 높이 · 반짝인 뒤 떠나기까지 · 손 흔드는 시간
  RING_R: 0.56, RING_Y: 0.46, TAP_MIN: 46, CART_R: 0.6,      // 빛 고리의 반지름 · 높이 · 누르는 반지름의 바닥(픽셀) · 수레의 누르는 반지름
  ITEM: 1.12, TALL: 1.35,                                    // 물건의 크기 · 세로 화면에서 더 키우는 배수(마을이 멀어져 작게 보인다)
  GARDEN: [12.05, 0.45, 0], GARDEN_R: 0.72, GARDEN_URL: '../garden/index.html',   // 정원 자리(make_cart.py 의 GARDEN 과 맞춘다 — T.PLACE 에 넣지 않는다) · 누르는 반지름 · 가는 주소
  TWINKLE: 1.3, GREW: 9, GLOW: 7, LOOK_EVERY: 3,                            // 정원의 여느 반짝임(초에 몇 알 — 집 하나와 같게) · 오늘 자란 것이 있을 때 · 주머니가 닿은 뒤 반짝이는 시간
  TODAY: { RATE: 11, SPREAD: 0.55, HALO: 2.5, DIM: 0.25 },   // 오늘 가 볼 집: 반짝임(초에 몇 알) · 퍼짐 · 빛 무리의 크기 · 수레가 와 있는 동안 줄이는 몫
  ACTS: { lab: ['size', 'float', 'potion', 'frost'], restaurant: ['restaurant'], burger: ['burger'], train: ['T1', 'T2'], detective: ['D1', 'D2'], music: ['M1', 'M2'], field: ['B1', 'B2'] },   // 집마다 그 구역의 활동들
  SELF_VISIT: ['restaurant', 'burger'],                      // 제 페이지가 「왔다」를 적지 않는 집 — 누를 때 여기서 적는다(끝 보고 「엔진에 끼울 것」)
};
const L = LEARN.T;

/** ctx = { stage, scene, camera, gogo, brain, voice, learn, fx, part(lab.glb 의 물체들), phase()(지금 장면), head()(고고 머리 위), say(종류)(고고 목소리), go(주소), places(T.PLACE), view(T.VIEW.village), errors } */
export async function createCart(ctx) {
  const { stage, scene, camera, gogo, brain, voice, learn, fx } = ctx, s = gogo.state, v3 = new THREE.Vector3(), v3b = new THREE.Vector3(), tall = () => innerWidth < innerHeight;
  const own = {}; { const g = await new GLTFLoader().loadAsync(new URL('../../assets/cart.glb?v=1', import.meta.url).href); g.scene.traverse(o => { if (o.isMesh) { own[o.name] = o; o.castShadow = o.receiveShadow = true; } }); }
  scene.add(own.garden);
  // ── 수레
  const cartG = new THREE.Group(), body = own.cart, wheels = []; cartG.add(body); cartG.visible = false; scene.add(cartG);
  for (const [x, z] of [[0.27, 0.33], [-0.27, 0.33], [0.27, -0.33], [-0.27, -0.33]]) { const w = own.cart_wheel.clone(); w.position.set(x, 0.16, z); cartG.add(w); wheels.push(w); }
  const pouch = own.pouch; pouch.visible = false; scene.add(pouch);
  // ── 빛 고리(engine/first.js 의 고리와 같은 꼴 · 색과 뛰는 빠르기는 자료 LAB.firstTouch.ring)
  const RING = LAB.firstTouch.ring, mkRing = (a, b, op) => { const m = new THREE.Mesh(new THREE.RingGeometry(a, b, 48), new THREE.MeshBasicMaterial({ color: RING.color, transparent: true, opacity: op, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); m.renderOrder = 20; m.visible = false; scene.add(m); return m; };
  const ring = mkRing(0.86, 1, 0.95), wave = mkRing(0.94, 1, 0.6);
  // ── 오늘 가 볼 집의 빛 무리
  const hc = document.createElement('canvas'); hc.width = hc.height = 128; { const x = hc.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,244,190,.95)'); gr.addColorStop(0.4, 'rgba(255,226,130,.45)'); gr.addColorStop(1, 'rgba(255,220,120,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); }
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(hc), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); halo.visible = false; scene.add(halo);

  const C = { state: 'none', vt: 0, checked: false, loading: null, loaded: false, list: [], i: 0, done: [], pouch: false, ask: null, items: [], leash: false, want: false, beckon: 1.2, beckons: 0, wob: 0, wobV: 0, ringT: 0, t: 0, glow: 0, pouchT: -1, endT: -1, came: false,
    pos: new THREE.Vector3(T.FROM[0] - T.TRAIL, 0, T.FROM[1]), yaw: 0, today: null, todayAt: -1, garden: false, clock: 0 };
  const cartTop = out => out.set(C.pos.x - 0.05, 0.62, C.pos.z), holdAt = out => out.set(s.pos.x, s.y + 1.32 * s.size, s.pos.z + 0.12), gardenAt = out => out.set(...T.GARDEN);
  const near = (p, x, y, r) => { const c = stage.screenOf(p); return Math.hypot(c.x - x, c.y - y) < r; };
  /** 세계의 반지름 r 이 그 자리에서 화면 몇 픽셀인가(누르는 반지름 — 바닥은 T.TAP_MIN). */
  const pa = new THREE.Vector3(), pb = new THREE.Vector3(), px = (p, r) => { const a = stage.screenOf(p), b = stage.screenOf(pb.copy(p).add(pa.set(1, 0, 0).applyQuaternion(camera.quaternion).multiplyScalar(r))); return Math.max(T.TAP_MIN, Math.hypot(a.x - b.x, a.y - b.y) * 1.25); };
  const calmAct = () => { if (s.act && s.act.loop) s.act = null; };

  // ───────────────────────── 물건 ─────────────────────────
  const tinted = (mesh, hex, flat) => { const m = mesh.clone(); m.material = mesh.material.clone(); m.material.color.set(hex); if (flat) m.material.vertexColors = false; return m; };
  /** 그 낱말의 물건 하나를 만든다(자리 · 납작 용수철 · 살아 있는 몸짓). */
  async function build(w) {
    const d = DRAW[w], mk = MAKE[d.what], holder = new THREE.Group(), inner = new THREE.Group(), it = { w, holder, inner, live: d.live || '', h: mk.h * (d.size || 1) * T.ITEM, k: mk.k * (d.size || 1) * T.ITEM, pos: new THREE.Vector3(), from: new THREE.Vector3(), to: new THREE.Vector3(), st: 'gone', on: false, t: 0, sq: 0, sqV: 0, y: 0, yV: 0, grow: 0, clock: 0, critter: null, extra: null, lift: 0, liveT: 0, right: false };
    holder.add(inner); inner.scale.setScalar(it.k);
    if (mk.from === 'critter') { it.critter = await createCritter(inner, d.what, { size: 1 }); it.critter.place(0, 0, 0); if (d.live === 'dash') it.critter.setGait('run'); }
    else { const src = mk.from === 'lab' ? ctx.part[d.what] : own[d.what], m = d.tint && !mk.with ? tinted(src, d.tint, d.flat) : src.clone(); m.position.set(0, mk.y || 0, 0); m.rotation.set(0, 0, 0); m.scale.setScalar(1); m.visible = true; m.castShadow = true; inner.add(m);
      if (mk.with) inner.add(tinted(own[mk.with], d.tint || '#ffffff'));
      if (d.live === 'steam') { it.extra = own.steam.clone(); it.extra.position.set(0, 0.6, 0); it.extra.castShadow = false; inner.add(it.extra); } else if (d.live === 'frost') { it.extra = own.ice.clone(); it.extra.position.set(0, 0.56, 0); it.extra.scale.setScalar(1.7); inner.add(it.extra); }
      else if (d.live === 'float') { it.extra = own.balloons.clone(); it.extra.position.set(0, 0.3, 0); inner.add(it.extra); it.h += 0.55; } }
    holder.visible = false; scene.add(holder); return it;
  }
  const kick = (it, a) => { it.sqV -= a; };
  /** 물건의 한 장면: 날아오기 · 놓여 있기 · 고고에게 가기 · 들려 있기 · 수레로 돌아가기. */
  function stepItem(it, dt) {
    it.t += dt; it.clock += dt; const K = tall() ? T.TALL : 1;
    it.sqV += (-150 * it.sq - 11 * it.sqV) * dt; it.sq += it.sqV * dt;
    if (it.st === 'fly' || it.st === 'take' || it.st === 'back') {
      const dur = it.st === 'fly' ? T.POP : T.TAKE, u = clamp(it.t / dur, 0, 1), e = u * u * (3 - 2 * u); if (it.st === 'take') holdAt(it.to); else if (it.st === 'back') cartTop(it.to);
      it.pos.lerpVectors(it.from, it.to, e); it.pos.y += (it.st === 'fly' ? T.POP_H : 0.35) * 4 * u * (1 - u); it.grow = it.st === 'back' ? 1 - e : it.st === 'fly' ? Math.min(1, 0.25 + u * 1.2) : 1;
      if (u >= 1) { if (it.st === 'fly') { it.st = 'rest'; kick(it, it.live === 'sink' ? 5 : 2.6); sfx.bounce(it.live === 'sink' ? 1 : 0.4); if (it.live === 'sink') { stage.shake(0.05); sfx.thud(1.6); } fx.spark(it.pos, '#f7ebd5', it.live === 'sink' ? 10 : 4, 0.12, 0.6); }
        else if (it.st === 'take') { it.st = 'held'; kick(it, 2); } else { it.st = 'gone'; it.holder.visible = false; } }
    } else if (it.st === 'rest') { it.yV -= 14 * dt; it.y += it.yV * dt; if (it.y <= 0) { if (it.yV < -1) { kick(it, 2.2); sfx.bounce(0.35); } it.y = 0; it.yV = 0; } it.pos.copy(it.to); it.pos.y += it.y; it.grow = 1; }
    else if (it.st === 'held') { holdAt(it.pos); it.pos.y += 0.03 * Math.sin(it.clock * 6); it.grow = 1; }
    // 살아 있는 몸짓(낱말의 뜻이 한눈에)
    const t = it.clock, I = it.inner, rest = it.st === 'rest'; let ox = 0, oy = 0, rz = 0, sx = 1;
    if (it.live === 'dash') ox = rest ? 0.13 * Math.sin(t * 10) : 0; else if (it.live === 'creep') { ox = rest ? 0.05 * Math.sin(t * 0.7) : 0; sx = 1 + 0.07 * Math.sin(t * 1.4); }
    else if (it.live === 'hush') rz = 0.1 * Math.sin(t * 1.8); else if (it.live === 'frost') ox = 0.008 * Math.sin(t * 38);
    else if (it.live === 'float') { it.lift += ((rest || it.st === 'held' ? 0.5 : 0) - it.lift) * (1 - Math.exp(-3 * dt)); oy = it.lift + 0.05 * Math.sin(t * 2.1); rz = 0.07 * Math.sin(t * 1.3); if (it.extra) it.extra.rotation.z = 0.12 * Math.sin(t * 1.7); }
    else if (it.live === 'blare') { if (rest && (it.liveT -= dt) <= 0) { it.liveT = 1.5; kick(it, -3.2); tone(300, 280, 0.2, { type: 'sawtooth', g: 0.07 }); fx.spark(v3.copy(it.pos).setY(it.pos.y + it.h), '#ffd766', 7, 0.08, 1.8, { life: [0.25, 0.45] }); } }
    else if (it.live === 'steam') { if (it.extra) { const u = (t * 0.6) % 1; it.extra.position.y = 0.6 + 0.3 * u; it.extra.scale.setScalar(1.2 + 0.7 * u); it.extra.rotation.y = t * 1.5; } if (rest && (it.liveT -= dt) <= 0) { it.liveT = 0.25; fx.spark(v3.copy(it.pos).setY(it.pos.y + it.h + 0.1), '#ffffff', 1, 0.06, 0.4, { up: true }); } }
    if (it.live === 'frost' && rest && (it.liveT -= dt) <= 0) { it.liveT = 0.5; fx.spark(v3.copy(it.pos).setY(it.pos.y + it.h * 0.8), '#cfeefa', 1, 0.14, 0.3); }
    if (it.live === 'hush' && rest && (it.liveT -= dt) <= 0) { it.liveT = 1.5; tone(1900, 1850, 0.18, { type: 'triangle', g: 0.018 }); }
    if (it.critter) it.critter.update(dt);
    I.position.set(ox, oy, 0); I.rotation.z = rz; I.scale.set(it.k * sx * K, it.k * K, it.k * K);
    const g = Math.max(0.001, it.grow); it.holder.position.copy(it.pos); it.holder.scale.set(g * (1 - it.sq * 0.5), g * (1 + it.sq), g * (1 - it.sq * 0.5)); it.holder.visible = it.st !== 'gone';
  }
  const mid = (it, out) => out.copy(it.pos).setY(it.pos.y + (it.live === 'float' ? it.lift : 0) + it.h * 0.5 * (tall() ? T.TALL : 1));
  const send = (it, st) => { if (it.st === 'gone') return; it.st = st; it.t = 0; it.from.copy(it.pos); it.y = it.yV = 0; };
  const clearItems = () => { for (const it of C.items) if (it.st !== 'gone' && it.st !== 'back') send(it, 'back'); };

  // ───────────────────────── 부탁의 차례 ─────────────────────────
  /** 수레가 낼 낱말과 그 모형을 미리 챙긴다(동물 모형은 그때 받는다). */
  function plan() {
    C.checked = true; C.list = ladder.cartSeen() ? [] : ladder.cart(can); if (!C.list.length) return Promise.resolve();
    const all = []; for (const x of C.list) { all.push(x.w); if (x.mode === 'pick') all.push(DRAW[x.w].pair); }
    return (C.loading = Promise.all(all.map(build)).then(its => { let k = 0; for (const x of C.list) { x.items = [its[k++]]; x.items[0].right = true; if (x.mode === 'pick') x.items.push(its[k++]); } C.loaded = true; }).catch(e => { console.error(e); ctx.errors.push('수레: ' + (e && e.message || e)); C.list = []; }));
  }
  function come() { C.state = 'coming'; C.came = true; C.done = []; C.pouch = false; C.want = false; C.beckons = 0; cartG.visible = true; C.pos.set(s.pos.x - T.TRAIL, 0, s.pos.z); C.leash = true; stage.focus(...T.VIEW); gogo.goTo(...T.GOGO); gogo.setMood('smile', 3); }
  function begin() { if (C.state !== 'waiting') return; C.state = 'ask'; C.i = 0; ring.visible = wave.visible = false; kickCart(1.6); sfx.spark(true); startAsk(); }
  const kickCart = a => { C.wobV += a; };
  function startAsk() {
    clearItems(); if (C.i >= C.list.length) return finish();
    const x = C.list[C.i], flip = x.mode === 'pick' && (AUTO ? C.i % 2 === 1 : Math.random() < 0.5), spots = x.items.length > 1 ? T.SPOTS : T.SPOT;
    C.ask = { w: x.w, mode: x.mode, t: -T.SAY_AT, said: false, hinted: false, result: null, after: 0, right: x.items[0] }; C.items = x.items; C.state = 'ask';
    x.items.forEach((it, j) => { const sp = spots[flip ? 1 - j : j] || spots[0]; cartTop(it.from); it.pos.copy(it.from); it.to.set(sp[0], 0, sp[1]); it.on = true; it.st = 'fly'; it.t = -j * 0.12; it.sq = it.sqV = 0; it.grow = 0.25; }); sfx.pop(); kickCart(1.2);
    if (Math.hypot(s.pos.x - T.GOGO[0], s.pos.z - T.GOGO[1]) > 0.2) gogo.goTo(...T.GOGO); else s.faceTo = 0; gogo.lookAt(camera.position);
  }
  /** 고고가 그 낱말을 말한다(부탁 — 적지 않는다: voice.phrase 는 기록을 부르지 않는다). */
  function speak() { const a = C.ask; a.said = true; a.t = 0; voice.phrase(textOf(a.w) + '!', ctx.head, { by: 'gogo', cls: clsOf(a.w), show: 1.6 }); ctx.say('please'); s.faceTo = 0; gogo.setMood('ask', L.CART_HINT); if (!s.target) gogo.act('ask'); }
  function resolve(result) {
    const a = C.ask; if (!a || a.result) return; a.result = result; C.done.push(a.w + ':' + result); calmAct(); gogo.pose('poke', 0);
    for (const it of C.items) if (!it.right) send(it, 'back');
    if (result === 'self') { a.after = T.GRAB + L.CART_GAP; a.selfT = 0; gogo.lookAt(a.right.pos); gogo.goTo(a.right.to.x - 0.5, a.right.to.z - 0.22); }      // 고고가 제 손으로 — 적지 않는다(다음 날 다시 실린다)
    else { a.after = L.CART_GAP; send(a.right, 'take'); learn.note(textOf(a.w), { skill: 'listen', outcome: result, input: 'touch', game: a.mode === 'pick' ? 'ask-pick' : 'cart' });
      voice.word(textOf(a.w), () => mid(a.right, v3b).setY(v3b.y + a.right.h * 0.6), { name: true, by: 'cart', quiet: true, gap: 0.3 }); sfx.spark(true); fx.spark(mid(a.right, v3), '#ffe9a8', 14, 0.25, 1.5);
      gogo.lookAt(camera.position); s.faceTo = 0; gogo.act('cheer', { mood: 'joy' }); ctx.say('joy'); }
  }
  function finish() {
    C.ask = null; C.items = []; ladder.cartSeen(true); gogo.lookAt(camera.position); s.faceTo = 0;
    if (C.done.length && C.done.every(d => !d.endsWith(':self'))) { C.state = 'pouch'; C.pouch = true; C.pouchT = -T.POUCH_AT; gogo.act('cheer', { mood: 'joy' }); ctx.say('joy'); }
    else { C.state = 'wave'; C.endT = T.WAVE; gogo.act('cheer', { mood: 'smile' }); ctx.say('yum'); }
  }
  function leave() { C.state = 'leaving'; C.leash = false; pouch.visible = false; gogo.goTo(...T.GOGO); }

  // ───────────────────────── 손 ─────────────────────────
  /** 마을에서 화면을 눌렀다. 수레 · 물건 · 정원 자리가 먹었으면 true(아니면 집의 차례). 날아가는 · 고고가 든 물건을 눌러도 여기서 먹는다(뒤의 집으로 새지 않게 — 기차 집 앞을 지나간다). */
  function down(x, y) {
    if (ctx.phase() !== 'village') return false;
    if (C.came && C.state !== 'gone') {
      const a = C.ask; let hit = null, bd = 1e9;
      for (const it of C.items) if (it.st !== 'gone') { const c = stage.screenOf(mid(it, v3)), d = Math.hypot(c.x - x, c.y - y); if (d < px(v3, it.h * 0.75 * (tall() ? T.TALL : 1)) && d < bd) { bd = d; hit = it; } }
      if (hit) {
        if (a && a.said && !a.result && hit.st === 'rest') { if (hit.right) resolve(a.hinted ? 'assisted' : 'independent'); else { hit.yV = 3.4; kick(hit, 2.4); sfx.bounce(0.5); gogo.setMood('joy', 0.7); s.sizeV += 0.9; ctx.say('giggle'); } }      // 다른 것 — 통통 튀고 고고가 킥킥(부탁은 살아 있다)
        else { kick(hit, 1.6); sfx.tick(); }
        return true;
      }
      if (near(v3.set(C.pos.x, T.RING_Y, C.pos.z), x, y, px(v3, T.CART_R))) { kickCart(2.2); sfx.tick(); if (C.state === 'waiting') begin(); else if (C.state === 'coming') C.want = true; return true; }
    }
    if (near(gardenAt(v3), x, y, px(v3, T.GARDEN_R))) { sfx.spark(true); fx.spark(gardenAt(v3), '#d8ffb0', 16, 0.4, 1.4); ctx.go(T.GARDEN_URL); return true; }
    return false;
  }

  // ───────────────────────── 오늘 가 볼 집 ─────────────────────────
  /** 요즘 가장 덜 간 놀이의 집. 구역은 그 활동들 가운데 가장 최근에 간 날로 견준다(ladder.least 로 덜 간 것을 하나씩 덜어 내면 남는 것이 가장 최근 것). */
  function todayHouse() {
    const rep = {}; for (const [z, acts] of Object.entries(T.ACTS)) { const ids = [...acts]; while (ids.length > 1) { const k = ids.indexOf(ladder.least(ids)); ids.splice(k < 0 ? 0 : k, 1); } rep[ids[0]] = z; }
    return rep[ladder.least(Object.keys(rep))] || null;
  }

  // ───────────────────────── 매 장면 ─────────────────────────
  function tick(dt) {
    if (ctx.phase() !== 'village') return; C.vt += dt; C.clock += dt;
    // 정원 자리: 여느 반짝임 · 오늘 자란 것이 있으면 더 · 주머니가 닿은 뒤
    if (C.todayAt < 0 || C.vt - C.todayAt > T.LOOK_EVERY) { C.today = todayHouse(); C.garden = Object.keys(ladder.grewToday()).length > 0; C.todayAt = C.vt; } if (C.glow > 0) C.glow -= dt;      // 오늘 자란 낱말 · 오늘 가 볼 집은 가끔 다시 본다
    const gr = C.glow > 0 ? T.GREW * 2 : C.garden ? T.GREW : T.TWINKLE; if (Math.random() < dt * gr) fx.spark(v3.set(T.GARDEN[0] + (Math.random() - 0.5) * 1.2, T.GARDEN[1] + Math.random() * 0.4, T.GARDEN[2] + (Math.random() - 0.5) * 0.5), gr > T.TWINKLE && Math.random() < 0.5 ? '#c9ffa0' : '#ffe9a8', 1, 0.1, 0.5, { up: true });
    // 오늘 가 볼 집: 빛 무리 + 반짝임(수레가 와 있는 동안은 잦아든다 — 수레 먼저, 그다음 집)
    const p = C.today && ctx.places[C.today]; if (p) { const busy = C.came && C.state !== 'gone', k = busy ? T.TODAY.DIM : 1; halo.visible = true; halo.position.set(p[0], p[1] + 0.15, p[2]); halo.scale.setScalar(T.TODAY.HALO * (1 + 0.09 * Math.sin(C.clock * 3.2))); halo.material.opacity += ((0.62 + 0.2 * Math.sin(C.clock * 3.2)) * k - halo.material.opacity) * Math.min(1, 3 * dt);
      if (Math.random() < dt * T.TODAY.RATE * k) fx.spark(v3.set(p[0] + (Math.random() - 0.5) * 2 * T.TODAY.SPREAD, p[1] + (Math.random() - 0.3) * 1.1, p[2] + 0.3), Math.random() < 0.5 ? '#fff6c0' : '#ffd766', 1, 0.08, 0.6, { up: true, life: [0.5, 1.1] }); } else halo.visible = false;
    // 수레가 올까: 마을에 들어와 고고가 한가해지면 오늘 실을 낱말을 챙긴다
    if (C.state === 'none') { if (!C.checked && C.vt >= T.COME_AFTER && !brain.busy) plan(); if (C.checked && C.loaded && C.list.length && !brain.busy) come(); if (C.state === 'none') return; }
    if (C.state === 'gone') return;
    // 수레의 몸: 끌채에 매여 고고를 따라온다(바퀴가 구른다) · 눌리면 들썩
    if (C.leash) { const dx = s.pos.x - C.pos.x, dz = s.pos.z - C.pos.z, d = Math.hypot(dx, dz) || 1, nx = s.pos.x - dx / d * T.TRAIL, nz = s.pos.z - dz / d * T.TRAIL, mv = Math.hypot(nx - C.pos.x, nz - C.pos.z) * Math.sign((nx - C.pos.x) * dx + (nz - C.pos.z) * dz || 1);
      C.pos.x = nx; C.pos.z = nz; C.yaw = Math.atan2(-dz, dx); for (const w of wheels) w.rotation.z -= mv / 0.16; }
    C.wobV += (-120 * C.wob - 9 * C.wobV) * dt; C.wob += C.wobV * dt; cartG.position.set(C.pos.x, Math.max(0, C.wob) * 0.06, C.pos.z); cartG.rotation.set(0, C.yaw, C.wob * 0.09); cartG.scale.set(1 - C.wob * 0.03, 1 + C.wob * 0.06, 1 - C.wob * 0.03);
    if (C.state === 'coming') { if (!s.target) { C.state = 'waiting'; C.leash = false; s.faceTo = 0; gogo.lookAt(camera.position); C.beckon = 0.5; C.ringT = 0; if (C.want) begin(); } }
    else if (C.state === 'waiting') {                                                                                          // 손짓 + 빛 고리(누르지 않고 집으로 가도 된다)
      if ((C.beckon -= dt) <= 0) { C.beckon = T.BECKON * (++C.beckons > T.BECKON_FEW ? T.BECKON_SLOW : 1); gogo.act('pointRight', { mood: 'ask' }); ctx.say('please'); kickCart(0.9); }
      C.ringT += dt; const u = (C.ringT % RING.pulse) / RING.pulse, br = 1 + 0.1 * Math.sin(u * Math.PI * 2), r = T.RING_R; v3.set(C.pos.x, T.RING_Y, C.pos.z);
      ring.visible = wave.visible = true; ring.position.copy(v3); wave.position.copy(v3); ring.quaternion.copy(camera.quaternion); wave.quaternion.copy(camera.quaternion); ring.scale.setScalar(r * br); ring.material.opacity = 0.75 + 0.2 * Math.sin(u * Math.PI * 2); wave.scale.setScalar(r * (1 + 0.55 * u)); wave.material.opacity = 0.55 * (1 - u);
    } else if (C.state === 'ask') {
      const a = C.ask; a.t += dt;
      if (!a.said) { if (a.t >= 0) speak(); }
      else if (!a.result) {
        if (!a.hinted && a.t >= L.CART_HINT) { a.hinted = true; calmAct(); const it = a.right; gogo.lookAt(mid(it, v3)); s.faceTo = Math.atan2(it.to.x - s.pos.x, it.to.z - s.pos.z) * T.HINT_TURN; gogo.pose('poke', 1); gogo.setMood('ask', L.CART_SELF - L.CART_HINT); ctx.say('want'); kick(it, 1.5); }   // 고고가 맞는 것을 바라보고 가리킨다 — 여기부터 「도움받아」
        if (a.t >= L.CART_SELF) resolve('self');
      } else {
        if (a.result === 'self' && a.selfT >= 0) { a.selfT += dt; if (a.selfT >= T.GRAB_AT && a.right.st === 'rest') { send(a.right, 'take'); gogo.stop(); s.faceTo = 0; gogo.lookAt(camera.position); gogo.act('jump', { mood: 'joy' }); ctx.say('giggle'); sfx.grab(); a.selfT = -1; } }
        if ((a.after -= dt) <= 0) { C.i++; startAsk(); }
      }
    } else if (C.state === 'pouch') {                                                                                          // 씨앗 주머니가 정원 자리로 날아가 거기가 반짝인다
      C.pouchT += dt; const u = clamp(C.pouchT / T.POUCH_FLY, 0, 1);
      if (C.pouchT >= 0 && u < 1) { if (!pouch.visible) { pouch.visible = true; sfx.pop(); kickCart(1.4); } const e = u * u * (3 - 2 * u); cartTop(v3); gardenAt(v3b); pouch.position.lerpVectors(v3, v3b, e); pouch.position.y += T.POUCH_H * 4 * u * (1 - u); pouch.rotation.z = -u * Math.PI * 4; pouch.scale.setScalar((tall() ? 2.1 : 1.6) * Math.min(1, 0.3 + u * 3));
        if (Math.random() < dt * 30) fx.spark(pouch.position, '#fff2a8', 1, 0.05, 0.3); }
      else if (u >= 1 && pouch.visible) { pouch.visible = false; C.glow = T.GLOW; C.endT = T.LEAVE_AFTER; sfx.spark(true); fx.spark(gardenAt(v3), '#d8ffb0', 26, 0.45, 1.6); fx.spark(gardenAt(v3), '#ffe9a8', 16, 0.35, 1.2, { up: true }); }
      else if (C.endT > 0 && (C.endT -= dt) <= 0) leave();
    } else if (C.state === 'wave') { if ((C.endT -= dt) <= 0) leave(); }
    else if (C.state === 'leaving') {                                                                                          // 끌채 자리로 돌아가 수레를 밀고 나간다
      if (!C.leash) { if (!s.target) { if (Math.hypot(s.pos.x - T.GOGO[0], s.pos.z - T.GOGO[1]) < 0.2) { C.leash = true; gogo.goTo(...T.FROM); } else gogo.goTo(...T.GOGO); } }
      else if (!s.target) { C.state = 'gone'; C.leash = false; cartG.visible = false; s.faceTo = 0; gogo.lookAt(camera.position); stage.focus(...ctx.view); }
    }
    for (const x of C.list) if (x.items) for (const it of x.items) if (it.on && it.st !== 'gone') stepItem(it, dt);
  }

  // ───────────────────────── 자동 확인 ─────────────────────────
  const scr = p => { const c = stage.screenOf(p); return Math.round(c.x / innerWidth * 100) + '%,' + Math.round(c.y / innerHeight * 100) + '%'; };
  let asked = null;
  /** intro.js 의 auto 에 더할 명령. tap(x, y) = 마을에서 화면을 누르는 함수(수레 → 정원 → 집의 차례 그대로). */
  const commands = tap => {
    const live = () => C.ask && C.ask.said && !C.ask.result && C.ask.right.st === 'rest', at = p => { const c = stage.screenOf(p); tap(c.x, c.y); };
    const waitFor = async (cond, tick, n = 1500) => { for (let i = 0; i < n && !cond(); i++) { if (C.loading && !C.loaded) await C.loading; await tick(); } return cond(); };
    return {
      /** 수레를 누른다(오는 중이면 다 올 때까지 기다린다). 수레가 없으면 errors. */
      cart: async (a, b, tick) => { await waitFor(() => C.checked, tick, 400); if (C.list.length) await waitFor(() => C.state !== 'none' && C.state !== 'coming', tick); if (C.state !== 'waiting') { ctx.errors.push('수레가 없다(' + C.state + ')'); return; } at(v3.set(C.pos.x, T.RING_Y, C.pos.z)); },
      /** 지금 부탁의 맞는 것을 누른다. */
      give: async (a, b, tick) => { if (!await waitFor(live, tick)) { ctx.errors.push('부탁이 없다(' + C.state + ')'); return; } at(mid(C.ask.right, v3)); },
      /** 골라 듣기에서 다른 것을 누른다. */
      wrong: async (a, b, tick) => { if (!await waitFor(live, tick)) { ctx.errors.push('부탁이 없다(' + C.state + ')'); return; } const it = C.items.find(i => !i.right); if (!it) { ctx.errors.push('골라 듣기가 아니다(' + C.ask.w + ')'); return; } at(mid(it, v3)); },
      /** 정원 자리가 화면 어디인지(누르지는 않는다) · 오늘 가 볼 집. */
      garden: () => { asked = { garden: scr(gardenAt(v3)), today: todayHouse(), glow: C.garden || C.glow > 0 }; },
      /** 마구 누르기: 수레 · 물건 둘 · 고고를 n 번 돌아가며(한 장면에 한 번). */
      mash: async (a, b, tick) => { for (let i = 0; i < (+a || 12); i++) { const it = C.items[i % 2] || C.items[0]; if (i % 3 === 0 || !it) at(v3.set(C.pos.x, T.RING_Y, C.pos.z)); else at(mid(it, v3)); await tick(); } },
      /** 오늘을 n 일 뒤로(수레가 다음 날 다시 온다 — 사다리가 오르는 것을 한 번에 보려고). */
      day: a => { ladder.shiftDay(+a || 1); if (C.state === 'gone' || C.state === 'none') { C.state = 'none'; C.checked = C.loaded = false; C.loading = null; C.list = []; C.vt = 0; C.todayAt = -1; } },
    };
  };
  /** 수레가 있을 때만 { cart, rungs } — 없으면 빈 것(마을의 summary 가 전과 같게). garden 명령을 불렀으면 그 자리도. */
  const summary = () => ({ ...(C.came ? { cart: { state: C.state, list: C.list.map(x => x.w + ':' + x.mode), now: C.ask && !C.ask.result ? C.ask.w : '', done: C.done, pouch: C.pouch }, rungs: ladder.summary().rungs } : {}), ...(asked || {}) });
  /** 집을 눌렀다(들어가기 직전) — 제 페이지가 「왔다」를 적지 않는 집은 여기서 적는다. */
  const enter = k => { if (T.SELF_VISIT.includes(k)) ladder.visit(k); };
  if (ctx.phase() === 'village') await plan();                 // 바로 마을에서 시작했으면 모형까지 챙겨 둔다(자동 확인이 늘 같은 때에 돌게)
  return { T, C, DRAW, tick, down, enter, commands, summary };
}
