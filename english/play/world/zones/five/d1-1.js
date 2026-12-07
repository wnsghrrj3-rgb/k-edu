/* 꼬마 탐정 마을 V3 · D1 「어디 숨었지?」 판 ① In · On — 찾기(다섯 구역 V3 설계 v1 · 3장 D1 · 묶음 V3Z-1).
 * 무대 = 햇볕 드는 빨래 마당(새로 지었다 — 예전 탐정 마을 화면 · detective.glb 는 쓰지 않는다. 고고 · 아기 고양이 모형과 엔진만 가져왔다).
 *   빨랫줄에 알록달록한 옷 · 양말 · 수건이 살랑, 빨래집게, 나무 울타리, 오른쪽에 집 한쪽 벽. 가운데에 뚜껑 덮인 큰 빨래 바구니 하나, 뚜껑 위에는 볼록하게 덮인 수건.
 * 낱말 · 문장은 handoff kedu/english/world/courses_v2.js 의 D1 그대로("In the box!")에서 무대가 바구니라 box 자리에 basket. 이 판은 낱말 둘만 쓴다.
 *   In → 뚜껑이 벌컥 열리고 바구니 속 빨래가 들썩, 아기 고양이가 안에서 머리를 쏙(까꿍) → 쏙 들어가고 뚜껑이 닫힌다
 *   On → 뚜껑 위에 덮인 수건이 걷히고 고양이가 (바구니 위에서) 통통 뛴다 → 수건이 도로 덮인다
 *   부탁 때는 고양이가 안 보인 채 고고가 귀띔한다("In the basket!"). 틀린 자리를 열면 고양이 대신 양말 한 짝이 나와 "In? No!" / "On? No!".
 * 손 = 숨을 곳 둘(같은 바구니의 안 · 위) — 아래 왼쪽(In: 바구니 안에서 빼꼼한 고양이 + 안으로 향한 화살) · 오른쪽(On: 뚜껑 위 볼록한 수건 + 위를 가리키는 화살)의 큰 그림 단추. 누를 차례면 무대의 뚜껑 · 수건도 들썩인다.
 * 쌓이는 것 = 찾은 아기 고양이가 고고(탐정 모자 · 돋보기) 뒤에 한 줄로 선다(여섯 · 크기와 목 리본 색이 다르다). 끝 잔치 = 따라온 고양이들이 다 같이 폴짝.
 * 판의 흐름(해 보이기 → 눌러 보기 2 → 부탁 6 → 잔치 → 도장)은 engine/v3.js 의 createPlay2, 도형 연장은 ./kit.js.
 * 확인용: zones/five/d1-1.html ?auto=right | wrong · &until=ask:3 · &until=try:0:act&hold=1.2 · ?mute · ?fresh */
import { createKit, THREE } from './kit.js?v=1';
import { sfx, chirp, tone } from '../../engine/sound.js';
import { createSparks } from '../../engine/fx.js';
import { createActor } from '../../engine/actor.js';
import { createCritter } from '../../engine/critter.js';
import { createPlay2 } from '../../engine/v3.js?v=4';

const T = { CAM: { AIM: [0, 1.6, 0], TILT: 9, FOV: 30, HALF_W: 3.8, MIN_DIST: 8.8 },
  BASKET: [0.45, 0.1], R: 0.82, RIM: 0.86,                                   // 바구니 자리 · 반지름 · 테 높이
  GOGO: [-1.75, -1.35], LINE: { X0: -3.4, X1: 3.3, Z: -2.7, H: 2.45, SAG: 0.28 },
  KIT: 1.45, Y_IN: [0.0, 0.62], OPEN: 1.95,                                 // 숨은 고양이 크기 · 안에서 올라오는 높이(숨음 → 까꿍) · 뚜껑이 열리는 각
  ROW: { X0: -2.45, DX: -0.4, Z0: -1.8, DZ: -0.18, SIZE: [0.9, 0.78, 0.98, 0.74, 0.86, 0.8], RIB: ['#ff5a7a', '#4e9be8', '#ffd24a', '#9b6ad4', '#3fbf7f', '#ff9a3c'] },
  HAT_DY: 0.36 };
const W = { in: { text: 'In' }, on: { text: 'On' } };
const BASK = (lid) => `<path d="M16 54h68l-8 34a6 6 0 0 1-6 5H30a6 6 0 0 1-6-5z" fill="#dba35a"/><path d="M19 66h62M21 77h58" stroke="#b9783a" stroke-width="4" stroke-linecap="round"/><path d="M34 56v35M50 56v36M66 56v35" stroke="#c98d48" stroke-width="3"/>${lid}<rect x="12" y="48" width="76" height="11" rx="5.500" fill="#b9783a"/>`;
const CAT = `<g><path d="M33 38 36 18 46 30zM67 38 64 18 54 30z" fill="#f2a24e"/><path d="M36.500 24 38 32 43 30zM63.500 24 62 32 57 30z" fill="#ffb6c4"/><ellipse cx="50" cy="44" rx="20" ry="17" fill="#f6b062"/><path d="M42 30h3M49 28v5M55 30h3" stroke="#d27c2c" stroke-width="2.500" stroke-linecap="round"/><circle cx="42" cy="42" r="4" fill="#2d2540"/><circle cx="58" cy="42" r="4" fill="#2d2540"/><circle cx="43.300" cy="40.600" r="1.400" fill="#fff"/><circle cx="59.300" cy="40.600" r="1.400" fill="#fff"/><path d="M48 47h4l-2 2.500z" fill="#ff7f9e"/></g>`;
const ARROW_DN = (x) => `<path transform="translate(${x} 14)" d="M-4 0h8v14h7L0 28-11 14h7z" fill="#5aa7ee"/>`;
const ART = {
  in: `<svg viewBox="0 0 100 100"><rect width="100" height="100" rx="14" fill="#dff0ff"/>${ARROW_DN(14)}${ARROW_DN(86)}${CAT}${BASK('')}</svg>`,
  on: `<svg viewBox="0 0 100 100"><rect width="100" height="100" rx="14" fill="#fff3c9"/><path d="M50 3 62 15h-7v8h-10v-8h-7z" fill="#f39a1e"/>${BASK('')}<path d="M10 49c0-4 2-6 6-6h68c4 0 6 2 6 6z" fill="#c98d48"/><path d="M22 45c0-14 12-22 28-22s28 8 28 22c0 3-56 3-56 0z" fill="#7fd6c4"/><path d="M27 35c14 3 32 3 46 0M23 42c17 3 37 3 54 0" stroke="#fff" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M38 26c1-5 5-7 6-6M62 26c-1-5-5-7-6-6" stroke="#5fb9a6" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M22 45l-3 7M30 46l-2 7M40 47l-1 6M60 47l1 6M70 46l2 7M78 45l3 7" stroke="#7fd6c4" stroke-width="3" stroke-linecap="round"/></svg>` };

// ───────────────────────── 무대: 빨래 마당 ─────────────────────────
const K = createKit({ cam: T.CAM, sky: ['#5fb6f2', '#b8e4fa', '#fff4d8'], sun: { color: '#fff0c4', power: 2.9, pos: [5, 9, 6], box: [-9, 9, 9, -6] } });
const { stage, scene, mat, box, ball, cyl, cone, disc, dome, grp } = K, v3 = new THREE.Vector3(), v4 = new THREE.Vector3();
const torus = (R, r, c, p, to, arc = Math.PI * 2) => { const m = new THREE.Mesh(new THREE.TorusGeometry(R, r, 12, 40, arc), typeof c === 'string' ? mat(c) : c); if (p) m.position.set(p[0], p[1], p[2]); m.castShadow = m.receiveShadow = true; (to || scene).add(m); return m; };
const ease = u => u * u * (3 - 2 * u);
K.hill(-7, -10, 6, '#86cc62'); K.hill(5, -11, 7.5, '#78c058'); K.hill(-1, -14, 10, '#93d470', 0.3);
{ const sun = ball(0.7, mat('#ffe680', { emissive: '#ffd24a', emissiveIntensity: 1.2 }), [-5.6, 6.2, -10]); sun.castShadow = false; }
disc(2.0, 1.25, '#f3e2b5', [T.BASKET[0], 0.012, T.BASKET[1] + 0.1]);                                                         // 바구니 둘레 마른 땅
disc(0.7, 0.45, '#e9d39f', [-1.6, 0.011, 1.3]); disc(0.55, 0.36, '#e9d39f', [-0.5, 0.011, 2.1]); disc(0.5, 0.33, '#e9d39f', [2.2, 0.011, 1.6]);   // 징검 흙자리
// 집 한쪽 벽(오른쪽 뒤): 살구빛 벽 · 둥근 창 · 꽃 상자 · 문
{ const h = grp([4.7, 0, -4.2]); box(3.4, 2.7, 1.6, '#ffc9a3', [0, 1.35, 0], h, 0.2); const roof = cone(2.6, 1.3, '#e8645a', [0, 3.3, 0], h, 4); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.62);
  box(0.9, 1.5, 0.12, '#9a5b34', [-0.75, 0.75, 0.82], h, 0.12); ball(0.05, '#ffd24a', [-0.45, 0.75, 0.9], h);
  cyl(0.38, 0.38, 0.1, '#ffffff', [0.7, 1.75, 0.82], h).rotation.x = Math.PI / 2; cyl(0.3, 0.3, 0.12, '#bfe6ff', [0.7, 1.75, 0.84], h).rotation.x = Math.PI / 2;
  box(0.9, 0.22, 0.26, '#7a4a25', [0.7, 1.28, 0.92], h, 0.06); for (const [dx, c] of [[-0.3, '#ff6f91'], [0, '#ffd24a'], [0.3, '#ff6f91']]) ball(0.09, c, [0.7 + dx, 1.45, 0.94], h); }
// 나무 울타리(뒤): 끝이 둥근 말뚝
for (let i = -7; i <= 4; i++) { const x = i * 0.56 - 0.2; box(0.24, 0.7, 0.1, '#e0b07a', [x, 0.35, -3.4]); ball(0.12, '#e0b07a', [x, 0.7, -3.4], null, [1, 0.8, 0.42]); }
box(7.0, 0.1, 0.06, '#c99560', [-0.8, 0.5, -3.46]); box(7.0, 0.1, 0.06, '#c99560', [-0.8, 0.22, -3.46]);
K.tree(-4.9, -5.2, 1.6); K.tree(1.6, -6.2, 1.3, '#5fbf6a'); K.tree(-1.8, -7.5, 1.7, '#49a556');
K.bush(-3.6, -2.9, 1.1); K.bush(3.0, -3.0, 1.2, '#6cc070'); K.bush(3.7, 0.4, 0.8, '#5cb85f');
for (const [x, z, c] of [[-3.3, 0.7, '#ff8fb4'], [-2.9, -0.4, '#ffd24a'], [2.6, -1.3, '#b58cf0'], [3.2, -0.6, '#ffffff'], [2.0, 1.0, '#ff8fb4'], [-0.9, -2.4, '#ffffff'], [1.6, -2.4, '#ffd24a']]) K.flower(x, z, c, 1.3);
for (const [x, z] of [[-2.6, 0.2], [-0.8, 1.4], [1.4, 1.5], [2.7, 0.3], [-3.1, -1.6], [0.9, -2.0], [-1.4, -2.3]]) for (let j = 0; j < 3; j++) { const b = cone(0.04, 0.22, '#5fae4a', [x + (j - 1) * 0.06, 0.1, z + (j % 2) * 0.04], null, 6); b.rotation.z = (j - 1) * 0.35; b.castShadow = false; }   // 풀 포기
const clouds = [K.cloud(-2.4, 5.0, -6, 1.4), K.cloud(2.4, 4.6, -4, 1.15), K.cloud(5.6, 5.5, -7, 1.6)];
// 빨랫줄: 기둥 둘 · 처진 줄 · 집게로 집은 옷가지(위를 축으로 살랑)
const L = T.LINE, sagY = x => { const m = (L.X0 + L.X1) / 2, h = (L.X1 - L.X0) / 2, t = (x - m) / h; return L.H - L.SAG * (1 - t * t); };
for (const x of [L.X0, L.X1]) { cyl(0.07, 0.08, L.H + 0.15, '#a8754a', [x, (L.H + 0.15) / 2, L.Z], null, 12); box(0.5, 0.08, 0.08, '#a8754a', [x, L.H, L.Z]); ball(0.08, '#ffd24a', [x, L.H + 0.18, L.Z]); }
{ const pts = []; for (let i = 0; i <= 24; i++) { const x = L.X0 + (L.X1 - L.X0) * i / 24; pts.push(new THREE.Vector3(x, sagY(x), L.Z)); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.014, 6), mat('#ffffff')); m.castShadow = true; scene.add(m); }
function sockShape(g, c, stripe, k = 1) { box(0.15 * k, 0.34 * k, 0.11 * k, c, [0, -0.17 * k, 0], g); box(0.25 * k, 0.13 * k, 0.12 * k, c, [0.06 * k, -0.33 * k, 0], g); box(0.16 * k, 0.05 * k, 0.12 * k, stripe, [0, -0.06 * k, 0], g, 0.02); box(0.16 * k, 0.05 * k, 0.12 * k, stripe, [0, -0.17 * k, 0], g, 0.02); ball(0.065 * k, stripe, [0.16 * k, -0.33 * k, 0], g, [1, 0.95, 0.95]); return g; }
const hang = [];
function peg(g, dx, c) { box(0.05, 0.13, 0.05, c, [dx, 0.0, 0.03], g, 0.015); }
function cloth(x, kind, c, c2) {
  const g = grp([x, sagY(x), L.Z]); hang.push(g);
  if (kind === 'shirt') { box(0.46, 0.5, 0.06, c, [0, -0.3, 0], g, 0.05); for (const s of [-1, 1]) { const sl = box(0.2, 0.26, 0.06, c, [s * 0.29, -0.13, 0], g, 0.04); sl.rotation.z = s * 0.9; } box(0.18, 0.06, 0.07, c2, [0, -0.06, 0.01], g, 0.025); ball(0.025, c2, [0, -0.22, 0.04], g); ball(0.025, c2, [0, -0.34, 0.04], g); peg(g, -0.16, '#ff8fb4'); peg(g, 0.16, '#ff8fb4'); }
  else if (kind === 'towel') { box(0.44, 0.66, 0.04, c, [0, -0.33, 0], g, 0.02); for (const y of [-0.5, -0.56]) box(0.45, 0.035, 0.05, c2, [0, y, 0], g, 0.012); peg(g, -0.15, '#4e9be8'); peg(g, 0.15, '#4e9be8'); }
  else if (kind === 'pants') { box(0.4, 0.16, 0.06, c, [0, -0.08, 0], g, 0.04); for (const s of [-1, 1]) box(0.18, 0.26, 0.06, c, [s * 0.11, -0.27, 0], g, 0.04); box(0.4, 0.04, 0.07, c2, [0, -0.03, 0], g, 0.015); peg(g, -0.14, '#ffd24a'); peg(g, 0.14, '#ffd24a'); }
  else if (kind === 'sock') { sockShape(grp([0, 0, 0], g), c, c2, 0.9); peg(g, 0, '#3fbf7f'); }
  else if (kind === 'dress') { const sk = cone(0.3, 0.55, c, [0, -0.36, 0], g, 24); sk.scale.z = 0.18; box(0.26, 0.22, 0.06, c, [0, -0.13, 0], g, 0.04); for (const dx of [-0.12, 0, 0.12]) ball(0.035, c2, [dx, -0.5, 0.05], g); peg(g, -0.1, '#9b6ad4'); peg(g, 0.1, '#9b6ad4'); }
  g.userData.ph = hang.length * 1.3; return g;
}
cloth(-3.0, 'towel', '#ff8fb4', '#ffffff'); cloth(-2.35, 'shirt', '#ffd24a', '#ff7a59'); cloth(-1.8, 'sock', '#4e9be8', '#ffffff'); cloth(-1.5, 'sock', '#4e9be8', '#ffffff');
cloth(-0.95, 'dress', '#b58cf0', '#ffffff'); cloth(-0.3, 'pants', '#3fbf7f', '#ffffff'); cloth(0.35, 'towel', '#ffe08a', '#ff8f6b'); cloth(1.0, 'shirt', '#7fd6f0', '#ffffff');
cloth(1.55, 'sock', '#ff7a59', '#ffd24a'); cloth(1.85, 'sock', '#ff7a59', '#ffd24a'); cloth(2.45, 'shirt', '#ff8fb4', '#ffffff'); cloth(3.0, 'towel', '#a7d97a', '#ffffff');

// ── 큰 빨래 바구니(뚜껑 · 뚜껑 위 볼록한 수건 · 안의 빨래)
const [BX, BZ] = T.BASKET, R = T.R, basket = grp([BX, 0, BZ]);
const wick = mat('#dba35a', { side: THREE.DoubleSide, roughness: 0.9 });
{ const wall = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 0.84, T.RIM, 36, 1, true), wick); wall.position.y = T.RIM / 2; wall.castShadow = wall.receiveShadow = true; basket.add(wall);
  cyl(R * 0.84, R * 0.84, 0.04, '#b9783a', [0, 0.02, 0], basket, 36);
  for (const [y, c] of [[0.13, '#c08a45'], [0.33, '#e9b870'], [0.52, '#c08a45'], [0.7, '#e9b870']]) torus(R * (0.84 + 0.16 * y / T.RIM) + 0.005, 0.034, c, [0, y, 0], basket).rotation.x = Math.PI / 2;
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, rib = cyl(0.022, 0.022, T.RIM - 0.06, '#c98d48', [Math.sin(a) * R * 0.93, T.RIM / 2, Math.cos(a) * R * 0.93], basket, 6); rib.rotation.set(Math.cos(a) * 0.16, 0, -Math.sin(a) * 0.16); }
  torus(R + 0.01, 0.06, '#b9783a', [0, T.RIM, 0], basket).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { const hd = torus(0.17, 0.04, '#b9783a', [s * (R + 0.02), T.RIM - 0.2, 0], basket, Math.PI); hd.rotation.z = -s * Math.PI / 2; }
  const sl = box(0.16, 0.34, 0.05, '#ffd24a', [0.32, T.RIM - 0.12, R + 0.02], basket, 0.04); sl.rotation.set(-0.12, 0, 0.25); }        // 테 밖으로 늘어진 소매 하나
const laundry = [[-0.3, 0.2, '#ff8fb4'], [0.28, 0.25, '#7fd6f0'], [0.02, -0.3, '#ffd24a'], [-0.35, -0.22, '#b58cf0'], [0.36, -0.2, '#a7d97a'], [0.0, 0.34, '#ffffff'], [-0.16, 0.1, '#ff7a59']].map(([x, z, c], i) => {
  const b = ball(0.2 + (i % 3) * 0.03, c, [x, T.RIM - 0.2, z], basket, [1, 0.6, 1]); b.userData.base = b.position.clone(); return b; });
const lid = grp([0, T.RIM + 0.02, -R], basket);                                                                       // 뚜껑: 뒤 테가 경첩
{ cyl(R + 0.06, R + 0.06, 0.08, '#c98d48', [0, 0.04, R], lid, 36); torus(R + 0.05, 0.035, '#b9783a', [0, 0.06, R], lid).rotation.x = Math.PI / 2; torus(R * 0.62, 0.025, '#e9b870', [0, 0.085, R], lid).rotation.x = Math.PI / 2; }
const towel = grp([0, 0.08, R], lid);                                                                                 // 볼록하게 덮인 수건(숨은 자리 「위」)
{ dome(0.5, '#7fd6c4', [0, 0, 0], towel, [1, 0.88, 1]); for (const [y, r] of [[0.16, 0.465], [0.3, 0.37]]) torus(r, 0.03, '#ffffff', [0, y, 0], towel).rotation.x = Math.PI / 2;
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; cyl(0.014, 0.014, 0.12, '#7fd6c4', [Math.sin(a) * 0.5, -0.05, Math.cos(a) * 0.5], towel, 5); } }
// 양말 한 짝(틀린 자리에서 고양이 대신 나온다)
const sock = grp([BX, 0, BZ]); { const s = sockShape(grp([0.02, 0.4, 0], sock), '#ff8fb4', '#ffffff', 1.25); s.rotation.z = 0.15; } sock.visible = false;

// ── 고고(탐정 모자 · 돋보기) · 숨은 아기 고양이 · 따라올 고양이 여섯
const gogo = await createActor(scene, { model: 'gogo' }), s = gogo.state; gogo.root.traverse(o => { if (o.isMesh) o.receiveShadow = !o.name.startsWith('GogoEyes'); });
gogo.place(T.GOGO[0], T.GOGO[1], 0.25); gogo.lookAt(stage.camera.position);
const hat = grp(); { dome(0.27, '#8a5a3a', [0, 0, 0], hat, [1, 0.72, 1.05]); cyl(0.36, 0.36, 0.03, '#8a5a3a', [0, 0.0, 0.04], hat, 32).scale.set(1, 1, 0.85); torus(0.255, 0.028, '#ffd24a', [0, 0.04, 0], hat).rotation.x = Math.PI / 2; ball(0.05, '#ffd24a', [0, 0.2, 0], hat); }
const glass = grp(); { torus(0.16, 0.032, "#ffc23a", [0, 0.24, 0], glass); const gl = cyl(0.15, 0.15, 0.01, mat('#cfefff', { transparent: true, opacity: 0.55, roughness: 0.1 }), [0, 0.24, 0], glass); gl.rotation.x = Math.PI / 2; cyl(0.025, 0.03, 0.18, '#8a5a3a', [0, 0.02, 0], glass, 10); }
const RIB = (c, col) => { const g = grp([0, 0.235, 0.0], c.root); torus(0.115, 0.022, col, [0, 0, 0], g).rotation.x = Math.PI / 2; for (const sx of [-1, 1]) ball(0.04, col, [sx * 0.04, 0.0, 0.12], g, [1, 0.7, 0.6]); ball(0.022, col, [0, 0, 0.125], g); return g; };
const hk = await createCritter(scene, 'cat', { size: T.KIT }); hk.root.visible = false; hk.place(BX, BZ, 0);
const hkRib = RIB(hk, T.ROW.RIB[0]);
const row = await Promise.all(T.ROW.SIZE.map(async (sz, i) => { const c = await createCritter(scene, 'cat', { size: sz }); RIB(c, T.ROW.RIB[i]); c.root.visible = false; return c; }));
const fx = createSparks(scene), headBone = gogo.bones.head, handBone = gogo.bones.hand_R || gogo.bones.fore_R;
const meow = (k = 1) => { tone(620 * k, 980 * k, 0.12, { type: 'triangle', g: 0.09 }); tone(980 * k, 560 * k, 0.26, { type: 'triangle', g: 0.09, at: 0.11 }); };
const A = { open: 0, lift: 0, jig: 0 };                                                                                   // 뚜껑 열림(0~1) · 수건 걷힘(0~1) · 빨래 들썩임
let gained = 0;

// ───────────────────────── 낱말의 일 ─────────────────────────
const to = (key, val, sec) => { const a = A[key]; return P.tw(sec, u => { A[key] = a + (val - a) * ease(u); }); };
const lidTop = out => out.set(BX, T.RIM + 0.12, BZ);
async function inside(wrong) {                                                                                           // In: 뚜껑이 벌컥 → 빨래가 들썩 → 까꿍(틀리면 양말)
  gogo.lookAt(v3.set(BX, 0.9, BZ)); sfx.whoosh(); await to('open', 1, 0.32); sfx.bounce(0.8);
  A.jig = 1; sfx.tick(); await P.wait(0.25);
  const who = wrong ? sock : hk.root; who.visible = true;
  if (wrong) { sock.position.set(BX, 0.1, BZ); await P.tw(0.4, u => { sock.position.y = 0.1 + ease(u) * 0.95; sock.rotation.z = Math.sin(u * 14) * 0.3; }); sfx.pop(); chirp('oops', 1.2);
    await P.tw(0.9, u => { sock.rotation.z = Math.sin(u * 20) * 0.35; sock.position.y = 1.05 + Math.abs(Math.sin(u * Math.PI * 2)) * 0.12; }); gogo.lookAt(stage.camera.position);
    await P.tw(0.35, u => { sock.position.y = 1.05 - ease(u) * 0.95; }); sock.visible = false; }
  else { hk.place(BX, BZ, 0); hk.state.y = T.Y_IN[0]; hk.mood('wow'); hk.lookAt(stage.camera.position);
    await P.tw(0.32, u => { hk.state.y = T.Y_IN[0] + (T.Y_IN[1] - T.Y_IN[0]) * ease(u); }); hk.squash(0.25); meow(1.1); hk.peep(0.4); fx.spark(v3.set(BX, T.RIM + 0.5, BZ), '#ffe38a', 14, 0.3, 1.4); gogo.setMood('wow', 1.5);
    await P.wait(0.3); hk.mood('joy'); await P.tw(0.9, u => { hk.state.y = T.Y_IN[1] + Math.sin(u * Math.PI * 3) * 0.04; }); gogo.lookAt(stage.camera.position);
    await P.tw(0.3, u => { hk.state.y = T.Y_IN[1] - (T.Y_IN[1] - T.Y_IN[0]) * ease(u); }); hk.root.visible = false; hk.mood('idle'); }
  A.jig = 0; await to('open', 0, 0.3); sfx.thud(0.8); stage.shake(0.03);
}
async function ontop(wrong) {                                                                                            // On: 수건이 걷히고 → 위에서 통통(틀리면 양말)
  gogo.lookAt(v3.set(BX, 1.2, BZ)); sfx.whoosh();
  if (!wrong) { hk.place(BX, BZ, 0); hk.state.y = T.RIM + 0.1; hk.root.visible = true; hk.mood('wow'); hk.lookAt(stage.camera.position); }
  else { sock.position.set(BX, T.RIM + 0.1, BZ); sock.rotation.z = 0; sock.visible = true; }
  await to('lift', 1, 0.45);
  if (wrong) { sfx.pop(); chirp('oops', 1.2); await P.tw(1.1, u => { sock.position.y = T.RIM + 0.1 + Math.abs(Math.sin(u * Math.PI * 2)) * 0.25; sock.rotation.z = Math.sin(u * 18) * 0.3; }); sock.rotation.z = 0; }
  else { meow(1.25); hk.mood('joy'); gogo.setMood('wow', 1.5); fx.spark(lidTop(v3).setY(T.RIM + 0.6), '#ffe38a', 14, 0.3, 1.4);
    for (let i = 0; i < 2; i++) { hk.hop(0.9, 0.45); sfx.bounce(0.6); await P.wait(0.5); } await P.wait(0.15); }
  gogo.lookAt(stage.camera.position); await to('lift', 0, 0.4); hk.root.visible = false; sock.visible = false; hk.mood('idle'); sfx.tick();
}
// 찾은 고양이가 바구니에서 폴짝 뛰어 고고 뒤 줄에 선다
const slot = (i, out) => out.set(T.ROW.X0 + i * T.ROW.DX, 0, T.ROW.Z0 + i * T.ROW.DZ);
async function follow(n) {
  const c = row[n - 1], end = slot(n - 1, new THREE.Vector3()), y0 = T.RIM + 0.12; c.root.visible = true; c.mood('joy'); c.place(BX, BZ, -1.6); c.state.y = y0; meow(1.3);
  if (n < 6) hkRib.children.forEach(m => { m.material = mat(T.ROW.RIB[n]); });                                          // 다음에 숨는 아이는 다음 리본
  await P.tw(0.7, u => { const e = ease(u); c.state.pos.set(BX + (end.x - BX) * e, 0, BZ + (end.z - BZ) * e); c.state.y = y0 * (1 - u) + Math.sin(u * Math.PI) * 0.9; c.state.heading = Math.atan2(end.x - BX, end.z - BZ); });
  c.state.y = 0; c.squash(0.3); sfx.pop(); fx.spark(v3.set(end.x, 0.3, end.z), T.ROW.RIB[n - 1], 12, 0.15, 1.3); c.state.heading = 0.5; c.mood('idle'); gained = n;
}
const P = createPlay2({ id: 'D1a', slot: 1, words: ['in', 'on'], W, stage, gogo, home: '../intro/index.html?village=1', next: null,
  targets: { in: { art: ART.in }, on: { art: ART.on } },
  line: w => w === 'in' ? 'In the basket!' : 'On the basket!',
  wrongLine: w => w === 'in' ? 'In? No!' : 'On? No!',
  from: () => stage.screenOf(v3.set(s.pos.x + 0.3, 1.0, s.pos.z)),
  act: (w, c) => w === 'in' ? inside(c.phase === 'wrong') : ontop(c.phase === 'wrong'),
  gain: n => follow(n),
  async party() { for (let i = 0; i < gained; i++) { row[i].hop(1.0, 0.5); row[i].mood('joy'); meow(1.2 + i * 0.05); await P.wait(0.1); } gogo.act('hopDance', { mood: 'joy', hold: 1.0 }); await P.wait(0.6); for (const c of row) c.hop(1.0, 0.5); await P.wait(0.6); },
  async finale() { for (const c of row) { c.hop(1.2, 0.5); fx.spark(v3.set(c.state.pos.x, 0.4, c.state.pos.z), '#ffe38a', 8, 0.15, 1.4); } gogo.act('jump', { mood: 'joy' }); await P.wait(0.8); },
});
function step(dt) {
  const t = P.clock, pIn = P.pulse('in'), pOn = P.pulse('on');
  lid.rotation.x = -T.OPEN * A.open - pIn * 0.12;                                                                         // 누를 차례면 뚜껑이 들썩(안) · 수건이 볼록볼록(위)
  towel.position.set(A.lift * 0.9, 0.08 + A.lift * 1.0 + Math.sin(A.lift * Math.PI) * 0.3, R); towel.rotation.set(0, 0, -A.lift * 0.9 + Math.sin(t * 9) * 0.12 * A.lift);
  towel.scale.set(1 - pOn * 0.05, 1 + pOn * 0.16, 1 - pOn * 0.05);
  laundry.forEach((b, i) => { const k = A.jig; b.position.set(b.userData.base.x * (1 + k * 1.1), b.userData.base.y + k * (0.18 + Math.abs(Math.sin(t * 16 + i * 1.7)) * 0.16), b.userData.base.z * (1 + k * 1.1)); });
  hang.forEach(g => { g.rotation.z = Math.sin(t * 1.7 + g.userData.ph) * 0.07; g.rotation.x = Math.sin(t * 1.3 + g.userData.ph) * 0.05 - 0.03; });
  clouds.forEach((c, i) => { c.position.x += dt * 0.05 * (i + 1); if (c.position.x > 9) c.position.x = -9; });
  for (let i = 0; i < gained; i++) { const c = row[i]; c.lookAt(v4.set(s.pos.x, 0.8, s.pos.z)); c.update(dt); }
  for (let i = gained; i < 6; i++) if (row[i].root.visible) row[i].update(dt);
  hk.update(dt); gogo.update(dt);
  if (headBone) { headBone.getWorldPosition(v3); hat.position.set(v3.x, v3.y + T.HAT_DY * s.size, v3.z); hat.rotation.set(-0.12, s.heading, 0); hat.scale.setScalar(s.size); }
  if (handBone) { handBone.getWorldPosition(v3); glass.position.copy(v3); glass.rotation.set(0, s.heading, 0.25); glass.scale.setScalar(s.size); }
  fx.tick(dt);
}
P.loop(stage, step);
