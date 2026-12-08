/* 기차 배달부 V3 · R3 「큰 나무 작은 나무」 판 ③ 숲 만들기 잔치 — Big · Small · Tree · Pond 넷이 다시 나온다 + 문장 하나(역설계 v1 · 2장 R3 「끝 잔치」).
 * 빈 들판에 어린 싹 넷과 연못 하나. 부탁 여덟(낱말마다 두 번), 화면에는 한 번에 둘만 나온다:
 *   짝 ① Big · Small(아래 큰 그림 둘) — 말은 문장으로 "The big tree, please!" / "The small tree, please!"(자료 trainq_v2.js R3 의 문장 그대로).
 *        → 다음 싹이 그 크기의 나무로 쑥 자란다(Big 은 쿵 하고 커지고, Small 은 조그맣게 자라 삐약). 넷이 다 자라면 숲.
 *   짝 ② Tree · Pond(무대의 숲과 연못) — "Tree!" 는 자란 나무들이 흔들려 새가 날아오르고, "Pond!" 는 개구리가 첨벙.
 * 틀린 것을 누르면 그것이 제 이름을 말하며 제 일을 잠깐 한다(싹이 그 크기로 자랐다 돌아간다) — 싹은 그대로 남는다.
 * 끝 = 숲의 나무들이 통통 뛰고 새들이 날고 개구리가 뛴다(더 누를 것 없이 도장).
 * 무대 · 물건은 ./r3kit.js, 판의 흐름은 engine/v3.js 의 createPlay2(pairs).
 * 확인용: ?auto=right | wrong · &until=ask:3 · &until=ask:0:act&hold=1.2 · ?mute · ?fresh */
import { sfx, chirp, tone } from '../../engine/sound.js';
import { createPlay2 } from '../../engine/v3.js?v=5';
import { createR3Stage, R3, WORDS3, ART3, THREE } from './r3kit.js?v=1';

const T = { SPOTS: [[-2.7, -1.5], [-1.45, -0.55], [-0.35, -1.7], [0.7, -0.75]], POND: [2.35, 0.35], PK: 0.72, GOGO: [-0.35, 1.5], SPROUT: 0.13, BIG: 1.0, SMALL: 0.42, FROG: [0.1, 1.05],
  LINE: { big: 'The big tree, please!', small: 'The small tree, please!' } };      // 문장 = 자료(handoff trainq_v2.js · R3)의 것
const St = await createR3Stage(), { stage, gogo, s, fx } = St, v3 = new THREE.Vector3();
gogo.place(T.GOGO[0], T.GOGO[1], 0); gogo.lookAt(stage.camera.position);
const trees = T.SPOTS.map(([x, z]) => Object.assign(St.tree(x, z, T.SPROUT), { grown: '' })), pond = St.pond(T.POND[0], T.POND[1], T.PK), birds = [St.bird(1.1), St.bird(0.95)], frog = St.frog(1.0);
const frogHome = new THREE.Vector3(T.POND[0] + T.FROG[0], 0, T.POND[1] + T.FROG[1]); frog.position.copy(frogHome); frog.rotation.y = 0.25;
const nextSprout = () => trees.find(t => !t.grown), grownTrees = () => trees.filter(t => t.grown), forestAt = out => out.set(-0.95, 1.15, -1.1);

async function grow(w, c) {
  const t = nextSprout() || trees[trees.length - 1], keepIt = c.phase !== 'wrong' && !t.grown, to = w === 'big' ? T.BIG : T.SMALL;
  gogo.lookAt(v3.set(t.x, 1.2, t.z)); gogo.setMood('wow', 2);
  if (w === 'big') { gogo.act('blow', { mood: 'wow' }); await P.wait(0.35); t.S.to = to; sfx.spark(true); fx.spark(v3.set(t.x, 1.2, t.z), '#ffd766', 20, 0.45, 1.8); await P.wait(0.6); stage.shake(0.1); sfx.thud(2.0); chirp('big', 0.8); }
  else { t.S.to = to; sfx.spark(false); fx.spark(v3.set(t.x, 0.5, t.z), '#9fd0ff', 14, 0.25, 1.2); await P.wait(0.5); chirp('small', 1.6); tone(2400, 3000, 0.07, { type: 'triangle', g: 0.06 }); tone(2600, 3200, 0.07, { type: 'triangle', g: 0.06, at: 0.12 }); }
  await P.wait(0.5);
  if (keepIt) { t.grown = w; t.hop = 1; } else if (!t.grown) { t.S.to = T.SPROUT; sfx.spark(false); await P.wait(0.4); } else { t.S.to = t.grown === 'big' ? T.BIG : T.SMALL; await P.wait(0.3); }      // 틀린 누름 · 싹이 다 자란 뒤: 잠깐 보이고 돌아간다
  gogo.lookAt(stage.camera.position);
}
async function treeAct() {
  const g = grownTrees().length ? grownTrees() : trees; gogo.lookAt(forestAt(v3)); gogo.setMood('wow', 2); for (const t of g) t.sway = 1; sfx.tick(); tone(300, 220, 0.25, { type: 'triangle', g: 0.05 }); await P.wait(0.3);
  birds.forEach((b, i) => { const t = g[i % g.length], c = t.crown(new THREE.Vector3()); b.g.visible = true; P.tw(1.2 + i * 0.2, u => { b.flap = 1; b.g.position.set(c.x + u * (3 + i), c.y + 0.4 + u * 3 + Math.sin(u * 9 + i) * 0.1, c.z); b.g.rotation.y = 1.3; }).then(() => { b.g.visible = false; b.flap = 0; }); });
  tone(1900, 2500, 0.09, { type: 'triangle', g: 0.07 }); tone(2200, 2800, 0.09, { type: 'triangle', g: 0.07, at: 0.14 }); await P.wait(1.0); gogo.lookAt(stage.camera.position);
}
async function pondAct() {
  gogo.lookAt(pond.at(v3)); gogo.setMood('wow', 2); chirp('joy', 1.9); const a = frogHome.clone(), b = new THREE.Vector3(T.POND[0], -0.05, T.POND[1]);
  await P.tw(0.5, u => { frog.position.lerpVectors(a, b, u); frog.position.y = Math.sin(u * Math.PI) * 1.1; frog.rotation.x = -u * 1.2; });
  frog.visible = false; frog.rotation.x = 0; St.splash(T.POND[0], T.POND[1], 28); pond.wave = 1; sfx.thud(0.9); tone(700, 200, 0.3, { type: 'sine', g: 0.08 }); stage.shake(0.04); await P.wait(0.7);
  frog.visible = true; await P.tw(0.45, u => { frog.position.lerpVectors(b, a, u); frog.position.y = Math.sin(u * Math.PI) * 0.8; }); frog.position.copy(a); gogo.lookAt(stage.camera.position);
}
const R = () => Math.min(innerWidth, innerHeight) * 0.2;
const P = createPlay2({ id: 'R3c', slot: 3, words: ['big', 'small', 'tree', 'pond'], pairs: [['big', 'small'], ['tree', 'pond']], W: WORDS3, stage, gogo, home: './index.html', next: null,
  targets: { big: { art: ART3.big }, small: { art: ART3.small }, tree: { at: () => forestAt(v3), r: R }, pond: { at: () => pond.at(v3).setY(0.3), r: R } },
  line: w => T.LINE[w] || null, wrongLine: w => WORDS3[w].text + '!',
  from: () => stage.screenOf(v3.set(s.pos.x + 0.3, 1.0, s.pos.z)),
  act: (w, c) => w === 'big' || w === 'small' ? grow(w, c) : w === 'tree' ? treeAct() : pondAct(),
  async party() { for (const t of trees) { t.hop = 1; sfx.ping(1); await P.wait(0.12); } await treeAct(); },
  async finale() { await pondAct(); for (const t of trees) { t.hop = 1; fx.spark(v3.set(t.x, 0.8, t.z), '#ffe38a', 10, 0.2, 1.6); } gogo.act('hopDance', { mood: 'joy', hold: 1.0 }); await P.wait(0.9); },
});
function step(dt) {
  const pt = P.pulse('tree'); for (const t of trees) St.stepTree(t, dt, P.clock, t.grown ? pt : 0); St.stepPond(pond, dt, P.clock, P.pulse('pond')); for (const b of birds) St.stepBird(b, P.clock); St.stepBase(dt);
}
P.loop(stage, step);
