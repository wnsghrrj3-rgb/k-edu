/* 기차 배달부 V3 · R3 「큰 나무 작은 나무」 판 ② Tree · Pond (역설계 v1 · 2장 R3 — 판 틀은 다섯 구역 V3 설계 v1 · 1장).
 * 풀밭에 나무 한 그루와 연못 하나. 누를 것은 무대의 그 둘이다(왼쪽 나무 · 오른쪽 연못 — 누를 차례면 들썩인다).
 *   Tree → 나무가 흔들려 사과가 톡 떨어지고 새가 날아오른다
 *   Pond → 개구리가 첨벙 뛰어들고 물이 튄다
 * 맞으면: Tree 는 떨어진 사과가 고고의 바구니에 하나씩 담기고, Pond 는 연못에 연잎이 하나씩 뜬다. 끝 잔치 = 바구니의 사과와 연잎이 통통 뛴다.
 * 무대 · 물건은 ./r3kit.js, 판의 흐름은 engine/v3.js 의 createPlay2.
 * 확인용: ?auto=right | wrong · &until=ask:3 · &until=try:0:act&hold=1.2 · ?mute · ?fresh */
import { sfx, chirp, tone } from '../../engine/sound.js';
import { createPlay2 } from '../../engine/v3.js?v=5';
import { createR3Stage, R3, WORDS3, THREE } from './r3kit.js?v=1';

const T = { TREE: [-1.9, -0.9], POND: [1.75, 0.1], GOGO: [-0.15, -1.9], BASKET: [0.0, -0.75], FROG: [0.55, 0.65], K: 1.05, PK: 0.82,
  LILY: [[0.45, -0.3], [-0.5, 0.2], [0.1, 0.45], [-0.15, -0.5], [0.6, 0.25], [-0.6, -0.25]] };
const St = await createR3Stage(), { K, stage, gogo, s, fx } = St, { cyl, grp } = K, v3 = new THREE.Vector3();
gogo.place(T.GOGO[0], T.GOGO[1], 0); gogo.lookAt(stage.camera.position);
const tree = St.tree(T.TREE[0], T.TREE[1], T.K), pond = St.pond(T.POND[0], T.POND[1], T.PK), bird = St.bird(), frog = St.frog(), drop = St.apple(1.25);
const frogHome = new THREE.Vector3(T.POND[0] + T.FROG[0] - 1.9, 0, T.POND[1] + T.FROG[1]); frog.position.copy(frogHome); frog.rotation.y = 0.35;
// 고고의 바구니(사과가 담긴다)
const basket = grp([T.BASKET[0], 0, T.BASKET[1]]); cyl(0.42, 0.32, 0.34, '#c8935a', [0, 0.17, 0], basket, 18); cyl(0.44, 0.44, 0.05, '#a8703c', [0, 0.35, 0], basket, 18); cyl(0.36, 0.36, 0.03, '#7a4a25', [0, 0.33, 0], basket, 18);
const got = [], lilies = [];
async function keep(n, w) {
  if (w === 'tree') { const a = St.apple(1.05), k = got.length, to = new THREE.Vector3(T.BASKET[0] + ((k % 3) - 1) * 0.2, 0.36 + Math.floor(k / 3) * 0.16, T.BASKET[1] + (k % 2 ? 0.08 : -0.06)), from = drop.position.clone(); a.visible = true; drop.visible = false; got.push({ g: a, y: to.y, hop: 0 });
    await P.tw(0.45, u => { a.position.lerpVectors(from, to, u); a.position.y += Math.sin(u * Math.PI) * 0.9; }); sfx.pop(); }
  else { const l = St.lily(0.85), k = lilies.length, p = T.LILY[k % T.LILY.length]; l.position.set(T.POND[0] + p[0] * T.PK, 0.16, T.POND[1] + p[1] * T.PK); l.rotation.y = k * 1.3; l.visible = true; lilies.push({ g: l, hop: 0 }); sfx.ping(2); await P.tw(0.35, u => l.scale.setScalar(0.85 * (u + Math.sin(u * Math.PI) * 0.3))); }
}
async function treeAct() {
  gogo.lookAt(tree.crown(v3)); gogo.setMood('wow', 2.2); tree.sway = 1; sfx.tick(); tone(300, 220, 0.25, { type: 'triangle', g: 0.05 }); await P.wait(0.35);        // 나무가 흔들린다
  bird.g.visible = true; const c = tree.crown(new THREE.Vector3());                                                                                              // 새가 날아오른다
  P.tw(1.3, u => { bird.flap = 1; bird.g.position.set(c.x + u * 3.4, c.y + 0.5 + u * 3.2 + Math.sin(u * 9) * 0.1, c.z); bird.g.rotation.y = 1.3; }).then(() => { bird.g.visible = false; bird.flap = 0; });
  tone(1900, 2500, 0.09, { type: 'triangle', g: 0.07 }); tone(2200, 2800, 0.09, { type: 'triangle', g: 0.07, at: 0.14 });
  drop.visible = true; const x = c.x + 0.55, z = c.z + 0.75;                                                                                                    // 사과가 톡 떨어진다
  await P.tw(0.5, u => drop.position.set(x, c.y * (1 - u * u) + 0.0, z)); sfx.thud(0.6); stage.shake(0.03);
  await P.tw(0.35, u => drop.position.set(x + u * 0.15, Math.abs(Math.sin(u * Math.PI)) * 0.28, z)); gogo.lookAt(stage.camera.position); await P.wait(0.25);
}
async function pondAct() {
  gogo.lookAt(pond.at(v3)); gogo.setMood('wow', 2.2); chirp('joy', 1.9); const a = frogHome.clone(), b = new THREE.Vector3(T.POND[0], -0.05, T.POND[1]);              // 개구리가 뛰어든다
  await P.tw(0.2, u => frog.scale.set(1.1 * (1 + u * 0.15), 1.1 * (1 - u * 0.3), 1.1 * (1 + u * 0.15)));
  await P.tw(0.5, u => { frog.scale.setScalar(1.1); frog.position.lerpVectors(a, b, u); frog.position.y = Math.sin(u * Math.PI) * 1.15; frog.rotation.x = -u * 1.2; });
  frog.visible = false; frog.rotation.x = 0; St.splash(T.POND[0], T.POND[1], 30); pond.wave = 1; sfx.thud(0.9); tone(700, 200, 0.3, { type: 'sine', g: 0.08 }); stage.shake(0.04); await P.wait(0.75);
  frog.visible = true; frog.position.set(b.x, -0.12, b.z); await P.tw(0.3, u => { frog.position.y = -0.12 + u * 0.2; }); await P.wait(0.3);                      // 쏙 고개를 내민다
  await P.tw(0.45, u => { frog.position.lerpVectors(b, a, u); frog.position.y = Math.sin(u * Math.PI) * 0.8; }); frog.position.copy(a); gogo.lookAt(stage.camera.position);
}
const P = createPlay2({ id: 'R3b', slot: 2, words: ['tree', 'pond'], W: WORDS3, stage, gogo, home: './index.html', next: './r3-3.html',
  targets: { tree: { at: () => tree.crown(v3).setY(R3.CROWN * T.K * 0.8), r: () => Math.min(innerWidth, innerHeight) * 0.19 }, pond: { at: () => pond.at(v3).setY(0.3), r: () => Math.min(innerWidth, innerHeight) * 0.19 } },
  from: () => stage.screenOf(v3.set(s.pos.x + 0.3, 1.0, s.pos.z)),
  act: w => w === 'tree' ? treeAct() : pondAct(),
  gain: (n, w) => keep(n, w),
  async party() { for (const x of [...got, ...lilies]) { x.hop = 1; sfx.ping(1); await P.wait(0.1); } gogo.act('hopDance', { mood: 'joy', hold: 1.0 }); await P.wait(0.5); },
  async finale() { for (const x of [...got, ...lilies]) x.hop = 1; St.splash(T.POND[0], T.POND[1], 16); gogo.act('jump', { mood: 'joy' }); await P.wait(0.8); },
});
function step(dt) {
  St.stepTree(tree, dt, P.clock, P.pulse('tree')); St.stepPond(pond, dt, P.clock, P.pulse('pond')); St.stepBird(bird, P.clock);
  for (const x of got) { if (x.hop > 0) x.hop = Math.max(0, x.hop - dt * 1.6); x.g.position.y = x.y + Math.abs(Math.sin(x.hop * Math.PI * 3)) * 0.18 * x.hop; }
  for (const x of lilies) { if (x.hop > 0) x.hop = Math.max(0, x.hop - dt * 1.6); x.g.position.y = 0.16 + Math.abs(Math.sin(x.hop * Math.PI * 3)) * 0.14 * x.hop + Math.sin(P.clock * 1.6 + x.g.rotation.y) * 0.01; }
  St.stepBase(dt);
}
P.loop(stage, step);
