/* 기차 배달부 V3 · R3 「큰 나무 작은 나무」 판 ① Big · Small (역설계 v1 · 2장 R3 — 판 틀은 다섯 구역 V3 설계 v1 · 1장).
 * 같은 나무 하나가 커졌다 작아졌다 한다:
 *   Big   → 고고가 숨을 불어넣어 나무가 풍선처럼 기차보다 커진다(쿵 하고 땅이 울린다 · 새가 꼭대기에 앉는다)
 *   Small → 쪼르륵 줄어 고고 손바닥에 올라간다(삐약 소리)
 * 손 = 아래 큰 그림 둘(큰 나무 · 작은 나무). 맞으면 그 크기의 나무가 철길 앞에 한 그루씩 남는다. 끝 잔치 = 남은 나무들이 통통 뛴다.
 * 무대 · 물건은 ./r3kit.js, 판의 흐름은 engine/v3.js 의 createPlay2.
 * 확인용: ?auto=right | wrong · &until=ask:3 · &until=try:0:act&hold=1.2 · ?mute · ?fresh */
import { sfx, chirp, tone } from '../../engine/sound.js';
import { createPlay2 } from '../../engine/v3.js?v=5';
import { createR3Stage, R3, WORDS3, ART3, THREE } from './r3kit.js?v=1';

const T = { TREE: [0.95, -0.4], GOGO: [-1.55, -0.2], BIG: 1.6, SMALL: 0.2, ROW: { X0: -2.4, DX: 1.25, Z: -3.1, BIG: 0.62, SMALL: 0.26 } };
const St = await createR3Stage(), { stage, gogo, s, fx } = St, v3 = new THREE.Vector3();
gogo.place(T.GOGO[0], T.GOGO[1], 0); gogo.lookAt(stage.camera.position);
const tree = St.tree(T.TREE[0], T.TREE[1], 1), bird = St.bird(), row = [];
const hand = out => out.set(s.pos.x + 0.48, 0.78, s.pos.z + 0.35);                            // 고고의 손바닥(작아진 나무가 올라앉는 자리)
function keep(n, w) { const t = St.tree(T.ROW.X0 + (n - 1) * T.ROW.DX, T.ROW.Z, 0.01); t.S.to = w === 'big' ? T.ROW.BIG : T.ROW.SMALL; row.push(t); sfx.pop(); fx.spark(v3.set(t.x, 0.5, t.z), '#ffe38a', 14, 0.15, 1.4); return P.wait(0.4); }

async function big() {
  gogo.lookAt(tree.crown(v3)); gogo.act('blow', { mood: 'wow' }); chirp('big', 0.8); await P.wait(0.45);          // 고고가 숨을 불어넣는다
  tree.S.to = T.BIG; sfx.spark(true); fx.spark(tree.crown(v3), '#ffd766', 22, 0.5, 1.8); await P.wait(0.7);
  stage.shake(0.12); sfx.thud(2.2); gogo.setMood('wow', 2.5); gogo.lookAt(v3.set(T.TREE[0], 3.4, T.TREE[1]));
  bird.g.visible = true; const x0 = 5.6, y0 = 5.4, top = R3.TREE_H * T.BIG * 0.93;                                 // 새가 날아와 꼭대기에 앉는다
  await P.tw(0.9, u => { const e = u * u * (3 - 2 * u); bird.g.position.set(x0 + (T.TREE[0] - x0) * e, y0 + (top - y0) * e + Math.sin(u * Math.PI) * 0.4, T.TREE[1]); bird.g.rotation.y = -1.2 * (1 - e); bird.flap = 1 - e * 0.9; });
  bird.flap = 0; tone(1800, 2400, 0.09, { type: 'triangle', g: 0.07 }); tone(2100, 2700, 0.09, { type: 'triangle', g: 0.07, at: 0.14 }); await P.wait(0.6);
  tree.S.to = 1; sfx.spark(false); gogo.lookAt(stage.camera.position);
  await P.tw(0.7, u => { bird.flap = 1; bird.g.position.set(T.TREE[0] - u * 5.5, top + u * 2.4, T.TREE[1]); bird.g.rotation.y = -1.3; }); bird.g.visible = false; bird.flap = 0;
}
async function small() {
  tree.S.to = T.SMALL; sfx.spark(false); fx.spark(tree.crown(v3), '#9fd0ff', 18, 0.3, 1.2); gogo.setMood('wow', 2.5); gogo.lookAt(v3.set(T.TREE[0], 0.2, T.TREE[1])); await P.wait(0.55);
  gogo.act('reachHigh', { hold: 0.2 }); tree.free = true; const a = tree.g.position.clone(), b = hand(new THREE.Vector3());                 // 쪼르륵 — 고고 손바닥으로 올라간다
  await P.tw(0.55, u => { const e = u * u * (3 - 2 * u); tree.g.position.lerpVectors(a, b, e); tree.g.position.y += Math.sin(u * Math.PI) * 0.6; });
  chirp('small', 1.6); tone(2400, 3000, 0.07, { type: 'triangle', g: 0.06 }); tone(2600, 3200, 0.07, { type: 'triangle', g: 0.06, at: 0.12 }); gogo.setMood('joy', 1.6); gogo.lookAt(b);
  await P.tw(0.9, u => { tree.g.position.set(b.x, b.y + Math.abs(Math.sin(u * Math.PI * 3)) * 0.08, b.z); });
  tree.S.to = 1; sfx.spark(true); gogo.lookAt(stage.camera.position);
  await P.tw(0.5, u => { const e = u * u * (3 - 2 * u); tree.g.position.lerpVectors(b, a, e); tree.g.position.y += Math.sin(u * Math.PI) * 0.5; }); tree.g.position.copy(a); tree.free = false;
}
const P = createPlay2({ id: 'R3a', slot: 1, words: ['big', 'small'], W: WORDS3, stage, gogo, home: './index.html', next: './r3-2.html',
  targets: { big: { art: ART3.big }, small: { art: ART3.small } },
  from: () => stage.screenOf(v3.set(s.pos.x + 0.3, 1.0, s.pos.z)),
  act: w => w === 'big' ? big() : small(),
  gain: (n, w) => keep(n, w),
  async party() { for (const t of row) { t.hop = 1; sfx.ping(1); await P.wait(0.12); } gogo.act('hopDance', { mood: 'joy', hold: 1.0 }); await P.wait(0.5); },
  async finale() { for (const t of row) { t.hop = 1; fx.spark(v3.set(t.x, 0.6, t.z), '#ffe38a', 10, 0.2, 1.6); } gogo.act('jump', { mood: 'joy' }); await P.wait(0.8); },
});
function step(dt) {
  St.stepTree(tree, dt, P.clock);
  for (const t of row) St.stepTree(t, dt, P.clock); St.stepBird(bird, P.clock); St.stepBase(dt);
}
P.loop(stage, step);
