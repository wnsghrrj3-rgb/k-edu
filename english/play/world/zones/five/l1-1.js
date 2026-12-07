/* 마법 연구소 V3 · L1 「커졌다 작아졌다」 판 ① Big · Small — 주문 걸기(다섯 구역 V3 설계 v1 · 3장 L1 · 묶음 V3Z-1).
 * 무대 = 연구소 앞마당의 버섯 집(새로 지었다 — 예전 연구소 방 · 실험대 · 사과 · 의자 · 컵 · 공은 쓰지 않는다. 고고 모형과 엔진만 가져왔다).
 * 낱말 · 문장은 handoff kedu/english/world/courses_v2.js 의 L1 그대로. 이 판은 낱말 둘만 쓴다.
 *   Big   → 고고의 버섯 집이 구름까지 커지고 새가 지붕에 앉는다
 *   Small → 조약돌만 하게 줄어들고 개미 가족이 이사 온다
 * 손 = 마법 단추 둘(아래 왼쪽 · 오른쪽의 큰 그림). 맞으면 변한 버섯 집이 마당 울타리 앞에 하나씩 남는다(큰 것 · 작은 것). 끝 잔치 = 남은 버섯 집들에 불이 켜지고 통통 뛴다.
 * 판의 흐름(해 보이기 → 눌러 보기 2 → 부탁 6 → 잔치 → 도장)은 engine/v3.js 의 createPlay2, 도형 연장은 ./kit.js.
 * 확인용: ?auto=right | wrong · &until=ask:3 · &until=try:0:act&hold=1.2 · ?mute · ?fresh */
import { createKit, THREE } from './kit.js?v=1';
import { sfx, chirp, tone } from '../../engine/sound.js';
import { createSparks } from '../../engine/fx.js';
import { createActor } from '../../engine/actor.js';
import { createPlay2 } from '../../engine/v3.js?v=4';

const T = { CAM: { AIM: [0, 1.75, 0], TILT: 8, FOV: 30, HALF_W: 3.8, MIN_DIST: 8.8 }, HOUSE: [0.7, -0.3], GOGO: [-2.15, -0.9], BIG: 2.1, SMALL: 0.2,
  ROW: { X0: -3.3, DX: 1.3, Z: -2.6, BIG: 0.62, SMALL: 0.24 } };
const W = { big: { text: 'Big' }, small: { text: 'Small' } };
const SHROOM = (k, y) => `<g transform="translate(50 ${y}) scale(${k})"><path d="M-13 0h26v24a4 4 0 0 1-4 4h-18a4 4 0 0 1-4-4z" fill="#fff3dc"/><path d="M-5 28V15a5 5 0 0 1 10 0v13z" fill="#a8683a"/><path d="M-30 2c0-20 13-32 30-32s30 12 30 32c0 4-60 4-60 0z" fill="#e8574e"/><circle cx="-13" cy="-12" r="5" fill="#fff"/><circle cx="8" cy="-19" r="4" fill="#fff"/><circle cx="17" cy="-5" r="3.500" fill="#fff"/></g>`;
const STAR = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-10 2.600-2.600 10 0 2.600 2.600 0 10-2.600 2.600-10 0-2.600-2.600z" fill="${c}"/>`;
const ART = { big: `<svg viewBox="0 0 100 100"><rect width="100" height="100" rx="14" fill="#fff3c9"/>${SHROOM(1.45, 52)}${STAR(12, 14, 0.8, '#ffb300')}${STAR(90, 88, 0.6, '#ffb300')}</svg>`,
  small: `<svg viewBox="0 0 100 100"><rect width="100" height="100" rx="14" fill="#dff0ff"/>${SHROOM(0.4, 52)}${STAR(22, 26, 0.6, '#5aa7ee')}${STAR(80, 74, 0.8, '#5aa7ee')}${STAR(78, 22, 0.4, '#5aa7ee')}</svg>` };

// ───────────────────────── 무대: 연구소 앞마당 ─────────────────────────
const K = createKit({ cam: T.CAM }), { stage, scene, mat, box, ball, cyl, cone, disc, dome, grp } = K, v3 = new THREE.Vector3();
K.hill(-7, -9, 6, '#80c860'); K.hill(6, -10, 7, '#74bd55'); K.hill(0, -13, 9, '#8fd16c', 0.3);
disc(2.6, 1.5, '#e9d6a6', [0.3, 0.012, 0.5]); disc(0.9, 2.2, '#e9d6a6', [0.3, 0.011, 2.4]);                           // 흙길
{ const lab = grp([-4.6, 0, -6.5]); cyl(1.3, 1.5, 4.4, '#b9a7e0', [0, 2.2, 0], lab); cone(1.75, 1.7, '#7d68c0', [0, 5.2, 0], lab); cyl(0.5, 0.5, 0.12, '#fff6c9', [0.2, 3.0, 1.34], lab).rotation.x = Math.PI / 2; box(0.7, 1.2, 0.1, '#7a4a25', [0.2, 0.6, 1.47], lab); ball(0.16, '#ffd24a', [0, 6.15, 0], lab); }   // 멀리 연구소 탑
for (let i = -6; i <= 6; i++) { box(0.2, 0.75, 0.08, '#ffffff', [i * 0.62, 0.38, -3.1]); } box(8.2, 0.09, 0.05, '#ffffff', [0, 0.52, -3.14]); box(8.2, 0.09, 0.05, '#ffffff', [0, 0.26, -3.14]);     // 울타리
K.tree(4.3, -4.2, 1.5); K.tree(-2.0, -5.2, 1.25, '#5fbf6a'); K.tree(5.8, -6.5, 1.8, '#49a556'); K.bush(3.5, -2.4, 1.2); K.bush(-3.9, -2.2, 1.0, '#6cc070');
for (const [x, z, c] of [[-3.2, 1.0, '#ff8fb4'], [-2.9, -1.3, '#ffd24a'], [2.9, 1.2, '#b58cf0'], [3.4, -0.6, '#ff8fb4'], [2.3, -1.8, '#ffffff'], [-1.0, -1.9, '#b58cf0'], [-3.6, -0.2, '#ffffff']]) K.flower(x, z, c, 1.3);
const clouds = [K.cloud(-2.6, 4.9, -5, 1.5), K.cloud(1.2, 4.35, -1.6, 1.25), K.cloud(4.6, 5.3, -6, 1.7)];
// 고고의 버섯 집(바닥 가운데가 원점)
const house = grp([T.HOUSE[0], 0, T.HOUSE[1]]), HS = K.spring(1);
function buildHouse(g, lit) { cyl(0.42, 0.5, 0.8, '#fff3dc', [0, 0.4, 0], g); dome(0.95, '#e8574e', [0, 0.72, 0], g, [1, 0.82, 1]); cyl(0.93, 0.93, 0.05, '#fbe3c4', [0, 0.72, 0], g);
  for (const [a, e, r] of [[0.5, 0.9, 0.13], [-0.7, 0.6, 0.16], [2.2, 0.8, 0.12], [-2.4, 0.55, 0.14], [1.4, 0.35, 0.11], [0, 0.3, 0.1], [3.1, 0.4, 0.13]]) ball(r, '#ffffff', [Math.sin(a) * Math.cos(e) * 0.93, 0.72 + Math.sin(e) * 0.93 * 0.82, Math.cos(a) * Math.cos(e) * 0.93], g, [1, 0.5, 1]);
  box(0.26, 0.42, 0.06, '#a8683a', [0, 0.21, 0.47], g, 0.1); ball(0.025, '#ffd24a', [0.07, 0.2, 0.51], g);
  const win = cyl(0.11, 0.11, 0.05, mat('#bfe6ff', { emissive: '#ffd27a', emissiveIntensity: lit ? 1.4 : 0 }), [0.3, 0.52, 0.36], g); win.rotation.set(Math.PI / 2, 0, -0.6); cyl(0.07, 0.07, 0.36, '#c9b8a0', [-0.42, 1.42, 0], g, 12); return win; }
buildHouse(house);
// 새(지붕에 앉는다) · 개미 가족(이사 온다)
const bird = grp([9, 9, 0]); { ball(0.2, '#4e9be8', [0, 0.2, 0], bird, [1, 0.9, 1.15]); ball(0.14, '#4e9be8', [0, 0.42, 0.12], bird); cone(0.05, 0.14, '#ffb300', [0, 0.41, 0.3], bird, 10).rotation.x = Math.PI / 2; for (const sx of [-1, 1]) { ball(0.028, '#2d2540', [sx * 0.07, 0.46, 0.22], bird); const w = ball(0.13, '#3a82cf', [sx * 0.2, 0.24, -0.02], bird, [0.35, 0.8, 1.2]); w.userData.wing = sx; } cone(0.07, 0.24, '#3a82cf', [0, 0.2, -0.3], bird, 8).rotation.x = -1.9; bird.visible = false; }
const ants = [0.56, 0.44, 0.34].map(k => { const g = grp([9, 0, 0]), m = '#3a2a2a'; for (const [z, r] of [[-0.32, 0.2], [0, 0.15], [0.28, 0.18]]) ball(r * k, m, [0, 0.24 * k, z * k], g); for (const sx of [-1, 1]) { ball(0.035 * k, '#ffffff', [sx * 0.09 * k, 0.3 * k, 0.42 * k], g); for (const z of [-0.2, 0, 0.2]) { const l = cyl(0.02 * k, 0.02 * k, 0.3 * k, m, [sx * 0.16 * k, 0.1 * k, z * k], g, 6); l.rotation.z = sx * 0.7; l.userData.leg = z * 20 + sx; } }
  box(0.3 * k, 0.24 * k, 0.3 * k, k > 0.5 ? '#ffb86b' : k > 0.4 ? '#8fd0ff' : '#ff8fb4', [0, 0.52 * k, -0.1 * k], g); g.visible = false; return g; });        // 등에 이삿짐
const gogo = await createActor(scene, { model: 'gogo' }), s = gogo.state; gogo.root.traverse(o => { if (o.isMesh) o.receiveShadow = !o.name.startsWith('GogoEyes'); });
gogo.place(T.GOGO[0], T.GOGO[1], 0); gogo.lookAt(stage.camera.position);
const fx = createSparks(scene), roof = out => out.set(T.HOUSE[0], 1.5 * HS.x, T.HOUSE[1]);
// 마당에 남는 버섯 집
const row = [];
function keep(n, w) { const g = grp([T.ROW.X0 + (n - 1) * T.ROW.DX, 0, T.ROW.Z]), k = w === 'big' ? T.ROW.BIG : T.ROW.SMALL, it = { g, k, hop: 0, win: buildHouse(g) }; g.scale.setScalar(0.01); row.push(it); sfx.pop(); fx.spark(v3.set(g.position.x, 0.5, g.position.z), '#ffe38a', 14, 0.15, 1.4); return P.tw(0.4, u => g.scale.setScalar(k * (u + Math.sin(u * Math.PI) * 0.3))); }

// ───────────────────────── 낱말의 일 ─────────────────────────
async function big() {
  HS.to = T.BIG; sfx.spark(true); fx.spark(roof(v3), '#ffd766', 24, 0.5, 1.8); gogo.setMood('wow', 3); gogo.lookAt(v3.set(T.HOUSE[0], 3.2, T.HOUSE[1])); gogo.act('surprise'); await P.wait(0.7);
  stage.shake(0.12); sfx.thud(2.2); chirp('big', 0.8);
  bird.visible = true; const x0 = 5.5, y0 = 5.2, top = 1.52 * T.BIG;                                   // 새가 날아와 지붕에 앉는다
  await P.tw(0.9, u => { const e = u * u * (3 - 2 * u); bird.position.set(x0 + (T.HOUSE[0] - x0) * e, y0 + (top - y0) * e + Math.sin(u * Math.PI) * 0.4, T.HOUSE[1]); bird.rotation.y = -1.2 * (1 - e); bird.userData.flap = 1 - e; });
  bird.userData.flap = 0; tone(1800, 2400, 0.09, { type: 'triangle', g: 0.07 }); tone(2100, 2700, 0.09, { type: 'triangle', g: 0.07, at: 0.14 }); await P.tw(0.7, u => { bird.position.y = top + Math.abs(Math.sin(u * Math.PI * 2)) * 0.1; });
  HS.to = 1; sfx.spark(false); gogo.lookAt(stage.camera.position);
  await P.tw(0.7, u => { bird.userData.flap = 1; bird.position.set(T.HOUSE[0] - u * 5.5, top + u * 2.6, T.HOUSE[1]); bird.rotation.y = -1.3; }); bird.visible = false; bird.userData.flap = 0;
}
async function small() {
  HS.to = T.SMALL; sfx.spark(false); fx.spark(roof(v3), '#9fd0ff', 18, 0.3, 1.2); gogo.setMood('wow', 2.5); gogo.lookAt(v3.set(T.HOUSE[0], 0.2, T.HOUSE[1])); chirp('small', 1.3); await P.wait(0.6);
  ants.forEach(a => { a.visible = true; a.rotation.y = -Math.PI / 2; }); sfx.tick();                    // 개미 가족이 이삿짐을 지고 온다
  await P.tw(1.3, u => ants.forEach((a, i) => { const k = Math.min(1, Math.max(0, u * 1.25 - i * 0.12)); a.position.set(4.6 + i * 0.8 + (T.HOUSE[0] + 0.55 + i * 0.75 - 4.6 - i * 0.8) * k, Math.abs(Math.sin(u * 26 + i)) * 0.03, T.HOUSE[1] + 0.35); }));
  chirp('joy', 1.8); await P.tw(0.6, u => ants.forEach((a, i) => { a.position.y = Math.abs(Math.sin(u * Math.PI * 2 + i * 0.6)) * 0.14; }));
  HS.to = 1; sfx.spark(true); gogo.lookAt(stage.camera.position);
  await P.tw(0.7, u => ants.forEach((a, i) => { a.rotation.y = Math.PI / 2; a.position.x = T.HOUSE[0] + 0.55 + i * 0.75 + u * (4.6 - T.HOUSE[0]); a.position.y = Math.abs(Math.sin(u * 20 + i)) * 0.05; })); ants.forEach(a => { a.visible = false; });
}
const P = createPlay2({ id: 'L1a', slot: 1, words: ['big', 'small'], W, stage, gogo, home: '../intro/index.html?village=1', next: null,
  targets: { big: { art: ART.big }, small: { art: ART.small } },
  from: () => stage.screenOf(v3.set(s.pos.x + 0.3, 1.0, s.pos.z)),
  act: w => w === 'big' ? big() : small(),
  gain: (n, w) => keep(n, w),
  async party() { for (const it of row) { it.win.material = mat('#fff3b0', { emissive: '#ffd27a', emissiveIntensity: 1.6 }); it.hop = 1; sfx.ping(1); await P.wait(0.12); } gogo.act('hopDance', { mood: 'joy', hold: 1.0 }); await P.wait(0.5); },
  async finale() { for (const it of row) { it.hop = 1; fx.spark(v3.set(it.g.position.x, 0.6, it.g.position.z), '#ffe38a', 10, 0.2, 1.6); } gogo.act('jump', { mood: 'joy' }); await P.wait(0.8); },
});
function step(dt) {
  const k = HS.step(dt), j = Math.max(-0.2, Math.min(0.2, HS.v / Math.max(k, 0.3) * 0.08)); house.scale.set(k * (1 - j * 0.5), k * (1 + j), k * (1 - j * 0.5));
  for (const it of row) { if (it.hop > 0) it.hop = Math.max(0, it.hop - dt * 1.6); it.g.position.y = Math.abs(Math.sin(it.hop * Math.PI * 3)) * 0.22 * it.hop; }
  if (bird.visible) for (const w of bird.children) if (w.userData.wing) w.rotation.z = w.userData.wing * (0.2 + (bird.userData.flap || 0) * Math.sin(P.clock * 28) * 0.9);
  for (const a of ants) if (a.visible) for (const l of a.children) if (l.userData.leg != null) l.rotation.x = Math.sin(P.clock * 26 + l.userData.leg) * 0.5;
  clouds.forEach((c, i) => { c.position.x += dt * 0.05 * (i + 1); if (c.position.x > 9) c.position.x = -9; });
  gogo.update(dt); fx.tick(dt);
}
P.loop(stage, step);
