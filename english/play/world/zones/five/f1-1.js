/* 몬스터 식당 V3 · F1 「배고픈 몬스터」 판 ① Cake · Milk — 주문 받기(다섯 구역 V3 설계 v1 · 3장 F1 · 묶음 V3Z-1).
 * 무대 = 숲속 빈터의 푸드트럭 창구(새로 지었다 — 예전 식당 화면 · food.glb · 탁자 · 사과 · 의자 · 컵은 쓰지 않는다. 고고 · 몬스터 모형과 엔진만 가져왔다).
 *   손님(momo)이 트럭의 큰 창구로 얼굴을 내밀고 주문한다("Cake, please!" · "Milk, please!" — courses_v2.js F1 의 lines). 고고는 트럭 옆에서 일하는 점원.
 * 낱말의 일(설계 3장 F1):
 *   Cake → 케이크가 입으로 날아가 덥석 → 볼이 빵빵하게 부풀어 우물우물 → 생크림 덩이 수염 → 배가 불룩, 배를 통통
 *   Milk → 우유병이 입 위에서 기울고 고개를 젖혀 꿀꺽꿀꺽(우유 줄기) → 얇은 흰 수염 → 꺼억(트림 방울)
 *   틀린 음식 → 손님이 "Milk? No!" 하고 고개를 저으며 밀어낸다 → 음식이 고고에게 날아가고 고고가 대신 먹으며 그 반응을 한다.
 * 손 = 음식 둘(아래 왼쪽 그루터기의 케이크 · 오른쪽 그루터기의 우유병 — 무대의 물건을 누른다). 먹고 나면 그 자리에 새것이 놓인다.
 * 쌓이는 것 = 배부른 손님이 트럭 옆 돗자리에 하나씩 앉는다(여섯 — 모형 셋을 크기 · 차례만 달리해 미리 만들어 숨겨 둔다).
 * 끝 잔치 = 앉은 손님들이 다 같이 들썩 → 둘을 한 번씩 더 → 다 같이 꺼억(방울).
 * 판의 흐름은 engine/v3.js 의 createPlay2, 도형 연장은 ./kit.js.
 * 확인용: ?auto=right | wrong · &until=ask:3 · &until=try:0:act&hold=1.2 · ?mute · ?fresh */
import { createKit, THREE } from './kit.js?v=1';
import { sfx, chirp, tone } from '../../engine/sound.js';
import { createSparks } from '../../engine/fx.js';
import { createActor } from '../../engine/actor.js';
import { createPlay2 } from '../../engine/v3.js?v=4';

const T = { CAM: { AIM: [0, 1.66, 0], TILT: 8, FOV: 30, HALF_W: 3.5, MIN_DIST: 8.4 },
  TRUCK: { W: 4.4, Y0: 0.45, TOP: 3.25, WIN: [-1.25, 1.25, 1.0, 3.05], FLOOR: 0.62, Z0: -2.6, Z1: -0.5 },        // 몸 너비 · 바닥 · 꼭대기 · 창구(왼 · 오 · 아래 · 위) · 뒤 · 앞
  CUST: { model: 'momo', SIZE: 1.85, X: 0, Z: -1.15 }, GOGO: { X: -2.95, Z: -1.25, HEAD: 0.4 },
  FOOD: { cake: [-2.0, 2.35], milk: [2.0, 2.35], STUMP: 0.36, R: 0.14 },                             // 그루터기 자리(x, z) · 높이 · 누름 자리 반지름(화면 짧은 변에 대한 몫)
  SEAT: { models: ['bobo', 'toto', 'momo', 'toto', 'bobo', 'momo'], sizes: [0.72, 0.66, 0.7, 0.62, 0.68, 0.64],
    at: [[2.55, -1.3, 0], [3.08, -1.4, 0], [3.62, -1.3, 0], [3.24, -2.85, 0.3], [3.84, -2.95, 0.3], [4.45, -2.85, 0.3]], DOOR: [2.0, -0.2] } };   // x · z · 앉는 높이(뒷줄은 그루터기 위)
const W = { cake: { text: 'Cake' }, milk: { text: 'Milk' } };

// ───────────────────────── 무대: 숲속 빈터의 푸드트럭 ─────────────────────────
const K = createKit({ cam: T.CAM, sky: ['#7cc6f2', '#c6e9f6', '#effae0'], ground: '#93d468' }), { stage, scene, mat, box, ball, cyl, cone, disc, dome, grp } = K;
const v3 = new THREE.Vector3(), v3b = new THREE.Vector3(), v3c = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
K.hill(-8, -11, 7, '#7fc65c'); K.hill(7, -12, 8, '#74bd55'); K.hill(0, -15, 10, '#8fd16c', 0.3);
// 숲(빈터를 둘러싼 나무들 — 뒤로 갈수록 짙다)
for (const [x, z, k, c] of [[-6.2, -6.5, 2.0, '#3f9a4f'], [-4.4, -7.6, 2.3, '#47a456'], [-2.2, -8.4, 2.1, '#3f9a4f'], [0.4, -8.8, 2.4, '#4aa858'], [2.9, -8.2, 2.2, '#3f9a4f'], [5.2, -7.4, 2.3, '#47a456'], [7.0, -6.2, 2.0, '#3f9a4f'],
  [-5.3, -4.4, 1.6, '#55b25e'], [-3.9, -2.9, 1.45, '#5fbf6a'], [5.6, -4.6, 1.7, '#55b25e'], [-7.2, -3.6, 1.8, '#4fae5a'], [7.4, -3.4, 1.7, '#4fae5a']]) K.tree(x, z, k, c);
for (const [x, z, k, c] of [[-4.3, -1.6, 1.1, '#6cc070'], [-5.2, 0.4, 1.0, '#5cb85f'], [5.0, -0.9, 1.1, '#6cc070'], [1.4, -3.6, 0.9, '#5cb85f'], [-1.6, -3.5, 0.9, '#6cc070'], [5.4, 1.0, 0.9, '#5cb85f']]) K.bush(x, z, k, c);
for (const [x, z, c] of [[-3.4, 1.2, '#ff8fb4'], [-2.6, 0.6, '#ffd24a'], [3.0, 0.5, '#b58cf0'], [3.6, 1.3, '#ff8fb4'], [-1.0, 1.4, '#ffffff'], [1.1, 1.6, '#ffd24a'], [-4.1, -0.4, '#b58cf0'], [4.6, -0.2, '#ffffff'], [0.2, 3.0, '#ff8fb4']]) K.flower(x, z, c, 1.3);
for (const [x, z, c] of [[-4.6, -2.4, '#ff6f61'], [4.9, -2.9, '#ffb347'], [-3.2, -4.0, '#ff6f61']]) { cyl(0.05, 0.07, 0.22, '#fff6e6', [x, 0.11, z]); dome(0.17, c, [x, 0.2, z], null, [1, 0.7, 1]); }   // 숲 버섯
disc(3.4, 1.9, '#e8d6a4', [0, 0.012, 0.6]); disc(1.3, 1.2, '#e8d6a4', [0, 0.011, 2.6]);                                      // 흙 마당
const clouds = [K.cloud(-3.2, 5.0, -6, 1.5), K.cloud(1.6, 5.4, -7, 1.3), K.cloud(5.0, 4.8, -5, 1.6)];
// 푸드트럭(창구가 이쪽을 본다). 창구 둘레는 조각을 맞대어 지어 속이 비어 있다 — 손님이 그 안에 선다
const TR = T.TRUCK, [wl, wr, wb, wt] = TR.WIN, PINK = '#ff8fab', MINT = '#7fd8c4', CREAM = '#fff4dc';
{ const zf = (TR.Z1 + -1.6) / 2, df = TR.Z1 + 1.6, hw = TR.W / 2;
  box(TR.W, TR.TOP - TR.Y0, TR.Z0 * -1 - 1.6, MINT, [0, (TR.Y0 + TR.TOP) / 2, (TR.Z0 - 1.6) / 2], null, 0.32);                      // 뒤 몸
  box(hw + wl, TR.TOP - TR.Y0, df, MINT, [(-hw + wl) / 2, (TR.Y0 + TR.TOP) / 2, zf], null, 0.22);                                   // 왼 기둥
  box(hw - wr, TR.TOP - TR.Y0, df, MINT, [(hw + wr) / 2, (TR.Y0 + TR.TOP) / 2, zf], null, 0.22);                                    // 오른 기둥
  box(wr - wl + 0.2, wb - TR.Y0, df, MINT, [0, (TR.Y0 + wb) / 2, zf], null, 0.14);                                                 // 창구 아래
  box(wr - wl + 0.2, TR.TOP - wt, df, MINT, [0, (wt + TR.TOP) / 2, zf], null, 0.08);                                               // 창구 위
  box(TR.W + 0.1, 0.22, 2.25, '#ffffff', [0, TR.Y0 + 0.5, -1.55], null, 0.1);                                                     // 흰 띠
  box(TR.W - 0.2, 0.32, 1.9, CREAM, [0, TR.TOP + 0.1, -1.55], null, 0.15);                                                        // 지붕
  box(wr - wl - 0.1, wt - wb, 0.06, '#9a5f45', [0, (wb + wt) / 2, -1.575]);                                                        // 창구 안 뒷벽
  for (const [x, y, c] of [[-0.85, 2.45, '#ffd24a'], [-0.55, 2.45, '#ff8fab'], [0.6, 2.45, '#7fc6ff'], [0.9, 2.45, '#ffd24a']]) { cyl(0.09, 0.09, 0.2, c, [x, y, -1.5]); ball(0.07, '#ffffff', [x, y + 0.13, -1.5]); }   // 안쪽 선반의 병
  box(wr - wl - 0.1, 0.05, 0.2, '#c98a5e', [0, 2.33, -1.52]);
  box(wr - wl + 0.5, 0.1, 0.55, '#ffe08a', [0, wb + 0.02, TR.Z1 + 0.12], null, 0.04);                                             // 창구 턱
  for (const sx of [-1, 1]) { box(0.12, wt - wb, 0.12, '#ffffff', [sx * (wr + 0.03), (wb + wt) / 2, TR.Z1 + 0.02], null, 0.05); }   // 창틀
  // 차양(분홍 · 흰 줄무늬, 앞가 둥근 물결)
  const aw = grp([0, wt + 0.12, TR.Z1]); aw.rotation.x = 0.42; const N = 8, sw = (wr - wl + 0.7) / N;
  for (let i = 0; i < N; i++) { box(sw, 0.06, 0.8, i % 2 ? '#ffffff' : '#ff6f8f', [-(wr - wl + 0.7) / 2 + sw * (i + 0.5), 0, 0.4], aw, 0.025); ball(sw / 2, i % 2 ? '#ffffff' : '#ff6f8f', [-(wr - wl + 0.7) / 2 + sw * (i + 0.5), -0.02, 0.8], aw, [1, 0.55, 0.4]); }
  // 바퀴 · 범퍼
  for (const x of [-1.45, 1.45]) { const w = cyl(0.38, 0.38, 0.26, '#3b3550', [x, 0.38, TR.Z1 + 0.05]); w.rotation.x = Math.PI / 2; const h = cyl(0.18, 0.18, 0.28, '#ffd24a', [x, 0.38, TR.Z1 + 0.06]); h.rotation.x = Math.PI / 2; ball(0.07, '#ffffff', [x, 0.38, TR.Z1 + 0.2]); dome(0.5, PINK, [x, TR.Y0 + 0.02, TR.Z1 + 0.02], null, [1, 0.55, 0.32]); }
  for (const sx of [-1, 1]) { ball(0.13, '#fff3b0', [sx * (hw - 0.05), 0.75, TR.Z1 + 0.04], null, [1, 1, 0.5]).material = mat('#fff3b0', { emissive: '#ffd27a', emissiveIntensity: 0.6 }); }   // 앞뒤 등
  // 간판(글자 없음): 창구 양옆 기둥의 동그란 판 — 왼쪽은 우유 방울, 오른쪽은 컵케이크
  const badge = grp([-hw + 0.48, 2.2, TR.Z1 + 0.04]); cyl(0.36, 0.36, 0.06, '#ffffff', [0, 0, 0], badge).rotation.x = Math.PI / 2; cyl(0.3, 0.3, 0.07, '#7fc6ff', [0, 0, 0.005], badge).rotation.x = Math.PI / 2;
  ball(0.13, '#ffffff', [0, -0.04, 0.05], badge, [1, 1, 0.4]); cone(0.1, 0.17, '#ffffff', [0, 0.11, 0.05], badge).scale.z = 0.4;
  const bdg2 = grp([hw - 0.48, 2.2, TR.Z1 + 0.04]); cyl(0.36, 0.36, 0.06, '#ffffff', [0, 0, 0], bdg2).rotation.x = Math.PI / 2; cyl(0.3, 0.3, 0.07, '#ffd24a', [0, 0, 0.005], bdg2).rotation.x = Math.PI / 2;
  { const c = cyl(0.13, 0.09, 0.14, '#ff8fab', [0, -0.08, 0.06], bdg2); c.scale.z = 0.35; ball(0.15, '#fffaf0', [0, 0.04, 0.06], bdg2, [1, 0.7, 0.35]); ball(0.1, '#fffaf0', [0, 0.12, 0.07], bdg2, [1, 0.75, 0.35]); ball(0.045, '#ff3b4e', [0, 0.21, 0.08], bdg2); }
}
// 줄 전구(차양 앞가를 따라 · 트럭 귀퉁이에서 양쪽 나무로)
const bulbs = [];
function lights(a, b, sag, n) { const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * sag, a[2] + (b[2] - a[2]) * u)); }
  const cv = new THREE.CatmullRomCurve3(pts), wire = new THREE.Mesh(new THREE.TubeGeometry(cv, 40, 0.012, 5), mat('#4a3d5a')); scene.add(wire);
  for (let i = 1; i < n; i++) { const p = cv.getPoint(i / n), c = ['#ffd24a', '#ff8fab', '#7fd8c4', '#b58cf0', '#ffffff'][(bulbs.length) % 5], m = ball(0.06, mat(c, { emissive: c, emissiveIntensity: 0.9 }), [p.x, p.y - 0.06, p.z]); m.castShadow = false; m.material = m.material.clone(); bulbs.push(m); } }
lights([-2.15, 3.3, -0.6], [-3.9, 2.9, -2.9], 0.45, 7); lights([2.15, 3.3, -0.6], [5.6, 3.35, -4.6], 0.6, 9);
// 돗자리(트럭 오른쪽 풀밭 — 배부른 손님이 앉는 자리)
{ const mt = grp([3.55, 0.015, -1.85]); mt.rotation.y = -0.12; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const m = box(0.42, 0.02, 0.42, (i + j) % 2 ? '#ffffff' : '#ff8a8a', [-1.05 + i * 0.42, 0, -0.63 + j * 0.42], mt, 0.008); m.castShadow = false; } }
for (const [x, z, h] of T.SEAT.at) if (h > 0) { cyl(0.26, 0.3, h, '#a8703f', [x, h / 2, z]); cyl(0.25, 0.25, 0.02, '#f2d29b', [x, h + 0.005, z]); }   // 뒷줄 그루터기
// 음식 받침: 그루터기 둘 + 잎 접시
for (const w of ['cake', 'milk']) { const [x, z] = T.FOOD[w], st = grp([x, 0, z]); cyl(0.46, 0.54, T.FOOD.STUMP, '#a8703f', [0, T.FOOD.STUMP / 2, 0], st); cyl(0.44, 0.44, 0.03, '#f2d29b', [0, T.FOOD.STUMP + 0.005, 0], st); cyl(0.3, 0.3, 0.035, '#e2b97c', [0, T.FOOD.STUMP + 0.01, 0], st);
  for (const a of [0.6, 2.4, 4.3]) { const r = cyl(0.08, 0.12, 0.2, '#9a6436', [Math.cos(a) * 0.5, 0.06, Math.sin(a) * 0.5], st, 10); r.rotation.z = Math.cos(a) * 0.9; r.rotation.x = -Math.sin(a) * 0.9; }   // 뿌리
  const lf = ball(0.5, '#6cc070', [0, T.FOOD.STUMP + 0.04, 0], st, [1, 0.06, 0.8]); lf.rotation.y = w === 'cake' ? 0.5 : -0.5; }

// ───────────────────────── 음식(코드 도형으로 빚는다) ─────────────────────────
function makeCake(to) { const g = grp(null, to), cr = '#fffaf0';
  cyl(0.34, 0.35, 0.13, '#ffc2d6', [0, 0.065, 0], g); cyl(0.352, 0.352, 0.04, cr, [0, 0.15, 0], g); cyl(0.34, 0.34, 0.12, '#ffc2d6', [0, 0.23, 0], g); cyl(0.355, 0.355, 0.06, cr, [0, 0.31, 0], g);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ball(0.06, cr, [Math.cos(a) * 0.29, 0.355, Math.sin(a) * 0.29], g, [1, 0.8, 1]); if (i % 2) ball(0.04, cr, [Math.cos(a) * 0.35, 0.25, Math.sin(a) * 0.35], g, [1, 1.7, 1]); }
  for (const [x, z, k] of [[0, 0, 1.25], [0.17, 0.13, 0.85], [-0.18, 0.1, 0.85], [0.02, -0.19, 0.85]]) { ball(0.075 * k, '#ff3b4e', [x, 0.42 + 0.02 * k, z], g, [1, 1.15, 1]); const l = cone(0.06 * k, 0.05 * k, '#4fae5a', [x, 0.5 + 0.035 * k, z], g, 6); l.rotation.x = Math.PI; for (const [sx, sz] of [[0.03, 0.04], [-0.04, 0.02], [0.01, -0.04]]) ball(0.01 * k, '#ffe08a', [x + sx * k, 0.44 + 0.02 * k, z + 0.06 * k + sz * 0.2], g); }
  return g; }
function makeMilk(to) { const g = grp(null, to), wt = mat('#ffffff', { roughness: 0.35 });
  cyl(0.2, 0.21, 0.46, wt, [0, 0.23, 0], g); ball(0.2, wt, [0, 0.46, 0], g, [1, 0.62, 1]); cyl(0.1, 0.13, 0.16, wt, [0, 0.6, 0], g); cyl(0.122, 0.122, 0.08, '#4e9be8', [0, 0.71, 0], g); ball(0.12, '#4e9be8', [0, 0.75, 0], g, [1, 0.35, 1]);
  cyl(0.213, 0.213, 0.2, '#8fd0ff', [0, 0.24, 0], g); ball(0.065, '#ffffff', [0, 0.25, 0.205], g, [1, 1.25, 0.35]); cone(0.05, 0.07, '#ffffff', [0, 0.32, 0.205], g, 10).scale.z = 0.35;   // 하늘색 띠 + 흰 방울
  for (const [a, y] of [[1.2, 0.08], [-1.1, 0.1], [2.6, 0.4], [-2.3, 0.38]]) ball(0.045, '#3b3550', [Math.sin(a) * 0.205, y, Math.cos(a) * 0.205], g, [1, 0.8, 0.3]).lookAt(0, y, 0);       // 젖소 무늬
  return g; }
const F = {};
for (const w of ['cake', 'milk']) { const [x, z] = T.FOOD[w], home = new THREE.Vector3(x, T.FOOD.STUMP + 0.04, z), g = grp(home.toArray()); (w === 'cake' ? makeCake : makeMilk)(g).scale.setScalar(w === 'cake' ? 1 : 1.15); g.rotation.y = w === 'cake' ? 0.3 : -0.35;
  F[w] = { w, g, home, fly: false, born: 1, rot: g.rotation.y }; }
const stream = cyl(1, 1, 1, mat('#ffffff', { roughness: 0.3, emissive: '#ffffff', emissiveIntensity: 0.15 }), [0, -5, 0]); stream.visible = false; stream.castShadow = false;
// 트림 방울
const bubMat = new THREE.MeshStandardMaterial({ color: '#eaf8ff', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.6, emissive: '#bfe8ff', emissiveIntensity: 0.35, depthWrite: false });
const bubs = Array.from({ length: 28 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), bubMat); m.visible = false; scene.add(m); return { m, t: 0, life: 0, r: 0, v: new THREE.Vector3() }; });
function bubble(p, k = 1, n = 4) { for (let i = 0; i < n; i++) { const b = bubs.find(q => !q.m.visible); if (!b) return; b.m.visible = true; b.t = -i * 0.12; b.life = 1.0 + Math.random() * 0.4; b.r = (0.05 + Math.random() * 0.05) * k * (i ? 1 : 1.5);
  b.m.position.copy(p).add(v3c.set((Math.random() - 0.5) * 0.08 * k, 0.02 * k, 0.05 * k)); b.v.set((Math.random() - 0.5) * 0.35 * k, (0.5 + Math.random() * 0.3) * k, 0.2 * k); b.m.scale.setScalar(0.001); } }
const burp = (k = 1) => { tone(150 / k, 85 / k, 0.32, { type: 'sawtooth', g: 0.09 }); tone(110 / k, 70 / k, 0.22, { g: 0.2, at: 0.08 }); };

// ───────────────────────── 손님 · 고고 · 앉는 손님 ─────────────────────────
const [cust, gogo, ...seats] = await Promise.all([createActor(scene, { model: T.CUST.model }), createActor(scene, { model: 'gogo' }), ...T.SEAT.models.map(m => createActor(scene, { model: m }))]);
for (const a of [cust, gogo, ...seats]) a.root.traverse(o => { if (o.isMesh) o.receiveShadow = !o.name.startsWith('GogoEyes'); });
/** 뼈에 붙는 자리 — 모형 기준 자리 p(쉬는 자세 · 크기 1)를 그 뼈의 자식으로. 만든 직후(원점 · 크기 1)에 부른다. */
function anchor(a, bone, p) { a.root.updateMatrixWorld(true); const b = a.bones[bone], g = new THREE.Group(), L = new THREE.Matrix4().copy(b.matrixWorld).invert().multiply(a.root.matrixWorld).multiply(new THREE.Matrix4().makeTranslation(p[0], p[1], p[2]));
  L.decompose(g.position, g.quaternion, g.scale); b.add(g); return g; }
/** 먹는 얼굴의 덧붙이(입 자리 · 빵빵한 볼 · 생크림 수염 · 얇은 우유 수염 · 불룩한 배). k = 음식이 입에 닿을 때의 크기 */
function makeRig(a, k, full = true) {
  const mz = a.model === 'gogo' ? 0.322 : 0.36, head = anchor(a, 'head', [0, 0.6, mz]), r = { a, k, head, bs: K.spring(1), ck: K.spring(0), cm: K.spring(0, 160, 14), mk: K.spring(0, 160, 14), bon: false, shake: 0 };
  if (!full) return r;
  r.cheeks = [-1, 1].map(sx => { const c = ball(0.1, mat('#ff9fbd', { roughness: 0.6 }), [sx * 0.2, -0.04, -0.075], head); c.castShadow = false; return c; });
  r.cream = grp([0, 0.045, 0.012], head); for (const [x, y, s] of [[-0.11, -0.02, 0.042], [-0.065, 0.004, 0.05], [-0.02, 0.016, 0.046], [0.025, 0.016, 0.046], [0.07, 0.004, 0.05], [0.115, -0.02, 0.042], [0.0, 0.05, 0.03]]) ball(s, '#fffdf6', [x, y, 0.01 - Math.abs(x) * 0.25], r.cream).castShadow = false;
  ball(0.022, '#ff3b4e', [0.07, 0.05, 0.0], r.cream);                                                                                  // 수염에 딸기 한 점
  r.milk = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.011, 8, 28, Math.PI), mat('#ffffff', { roughness: 0.4 })); r.milk.position.set(0, 0.012, 0.004); r.milk.scale.set(1.15, 0.42, 1); head.add(r.milk);
  for (const m of [r.cream, r.milk, ...r.cheeks]) m.visible = false;
  return r;
}
cust.place(T.CUST.X, T.CUST.Z, 0); cust.state.y = TR.FLOOR; cust.setSize(T.CUST.SIZE); cust.state.size = T.CUST.SIZE; cust.state.busy = true;
gogo.place(T.GOGO.X, T.GOGO.Z, T.GOGO.HEAD);
const R = { cust: makeRig(cust, 0.5), gogo: makeRig(gogo, 0.3) };
{ const hat = anchor(gogo, 'head', [0.02, 1.0, -0.06]); hat.rotation.z = -0.18; cyl(0.17, 0.17, 0.12, '#ffffff', [0, 0, 0], hat); for (const [x, z] of [[0, 0], [-0.1, 0.03], [0.1, 0.03], [0, -0.09]]) ball(0.12, '#ffffff', [x, 0.13, z], hat); }   // 고고의 요리사 모자
seats.forEach((a, i) => { a.root.visible = false; a.state.busy = true; a.setSize(T.SEAT.sizes[i]); a.state.size = T.SEAT.sizes[i]; R['s' + i] = makeRig(a, 0.2, false); });
const camPos = stage.camera.position, fx = createSparks(scene), mouthOf = (r, out) => r.head.getWorldPosition(out);
cust.lookAt(camPos); gogo.lookAt(camPos);

// ───────────────────────── 낱말의 일 ─────────────────────────
const ease = u => u * u * (3 - 2 * u);
/** 음식이 날아간다(제자리에서든 지금 자리에서든). to(out) = 닿을 자리 · s = 닿을 때 크기 · rz = 닿을 때 기울기 */
async function fly(it, to, sec, s, rz = 0, lookers = []) {
  const p0 = it.g.position.clone(), s0 = it.g.scale.x, r0 = it.g.rotation.z; it.fly = true; sfx.whoosh();
  await P.tw(sec, u => { const e = ease(u); to(v3b); it.g.position.lerpVectors(p0, v3b, e); it.g.position.y += Math.sin(u * Math.PI) * 0.8; it.g.scale.setScalar(s0 + (s - s0) * e); it.g.rotation.z = r0 + (rz - r0) * e; it.g.rotation.y = it.rot + e * Math.PI * 2; for (const a of lookers) a.lookAt(it.g.position); });
}
/** 먹은 자리에 새것이 놓인다. */
async function refill(it) { it.g.visible = true; it.g.position.copy(it.home); it.g.rotation.set(0, it.rot, 0); it.g.scale.setScalar(0.001); it.fly = false; it.born = 0; sfx.pop(); fx.spark(v3.copy(it.home).setY(it.home.y + 0.35), '#ffe38a', 10, 0.25, 1.2);
  await P.tw(0.35, u => { it.born = u; }); it.born = 1; }
async function eatCake(r, it, quick) {
  const a = r.a, k = r.k / 0.5; a.setMood('want', 1.2);
  await fly(it, out => mouthOf(r, out).add(v3c.set(0, 0, 0.12 * k)), 0.55, r.k, 0, [a]);
  sfx.munch(1); mouthOf(r, v3); fx.spark(v3, '#fff3f6', 12, 0.12 * k, 1.1); await P.tw(0.1, u => it.g.scale.setScalar(r.k * (1 - u) + 0.001)); it.g.visible = false;
  r.ck.to = 1.05; for (let i = 0; i < (quick ? 2 : 3); i++) { a.setMood('chewA', 0.3); r.ck.to = 1.28; sfx.munch(1); await P.wait(0.17); a.setMood('chewB', 0.3); r.ck.to = 0.98; await P.wait(0.17); }   // 볼이 빵빵 · 우물우물
  r.cm.to = 1; sfx.pop(); chirp('yum', a === gogo ? 1.15 : 0.85); a.setMood('joy', 1.5); a.lookAt(camPos);                                                        // 생크림 수염
  r.ck.to = 0; r.bs.to = 1.32; await P.wait(0.25); a.act('pat'); sfx.bounce(0.8); await P.wait(0.3); sfx.bounce(0.9); r.bs.to = 1.38; await P.wait(quick ? 0.35 : 0.6);   // 배가 불룩 · 통통
  r.bs.to = 1; r.cm.to = 0; await P.wait(0.25);
}
async function eatMilk(r, it, quick) {
  const a = r.a, k = r.k / 0.5, th = 2.25, neck = 0.88; a.setMood('want', 1.2);
  const pour = out => { mouthOf(r, out); return out.add(v3c.set(Math.sin(th) * neck * r.k * 1.5 + 0.04 * k, -Math.cos(th) * neck * r.k * 1.5 + 0.16 * k, 0.16 * k)); };   // 병 주둥이가 입 바로 위 · 앞에 오게
  await fly(it, pour, 0.55, r.k * 1.5, th, [a]);
  const fix = it.g.position.clone(); a.act('catchMouth', { hold: quick ? 0.7 : 1.0 }); stream.visible = true; a.lookAt(null);
  const gul = quick ? 2 : 3, sec = quick ? 0.95 : 1.3;
  for (let i = 0; i < gul; i++) P.wait(0.18 + i * sec / gul).then(() => { sfx.gulp(); r.bs.to = 1.07; P.wait(0.12).then(() => { r.bs.to = 1; }); });
  await P.tw(sec, u => { it.g.position.copy(fix); it.g.position.y += Math.sin(u * Math.PI * gul * 2) * 0.02; a.setMood(Math.floor(u * gul * 2) % 2 ? 'want' : 'wow', 0.3);              // 꿀꺽꿀꺽: 우유 줄기가 입으로
    it.g.localToWorld(v3.set(0, neck, 0)); mouthOf(r, v3b); const d = v3b.sub(v3), len = d.length(); stream.position.copy(v3).addScaledVector(d, 0.5); stream.quaternion.setFromUnitVectors(UP, d.normalize()); stream.scale.set(0.04 * k * (1 - u * 0.4), len, 0.04 * k * (1 - u * 0.4)); });
  stream.visible = false; sfx.pop(); fx.spark(it.g.position, '#ffffff', 10, 0.15, 1.1); it.g.visible = false;
  r.mk.to = 1; a.setMood('smile', 0.6); a.lookAt(camPos); await P.wait(quick ? 0.25 : 0.4);                                                                   // 얇은 흰 수염
  a.act('hiccup'); a.setMood('wow', 0.7); burp(a === gogo ? 0.85 : 1.1); mouthOf(r, v3); bubble(v3, k * 1.4, quick ? 3 : 5); await P.wait(0.9);                  // 꺼억 + 방울
  r.mk.to = 0; a.setMood('smile', 0.6); await P.wait(0.2);
}
const eat = (w, r, it, quick) => w === 'cake' ? eatCake(r, it, quick) : eatMilk(r, it, quick);
async function serve(w, c) {
  const it = F[w]; cust.pose('lean', 0);
  if (c.phase !== 'wrong') { await eat(w, R.cust, it, false); cust.lookAt(camPos); return refill(it); }
  // 틀린 음식: 손님이 고개를 저으며 밀어낸다 → 고고가 대신 먹는다
  cust.setMood('want', 0.6); await fly(it, out => mouthOf(R.cust, out).add(v3c.set(0, -0.15, 0.75)), 0.5, 0.6, 0, [cust]);
  cust.setMood('pout', 1.6); chirp('yuck', 0.9); R.cust.shake = 1; await P.wait(0.75); R.cust.shake = 0; cust.pose('reach', 1); sfx.whoosh(); gogo.setMood('wow', 0.8); gogo.lookAt(it.g.position); await P.wait(0.12);
  const done = eat(w, R.gogo, it, true); await P.wait(0.3); cust.pose('reach', 0); cust.lookAt(gogo.root.position); await done; cust.lookAt(camPos); gogo.lookAt(camPos); return refill(it);
}
// 쌓이는 것: 배부른 손님이 트럭 문에서 폴짝폴짝 돗자리로 가 앉는다
const seated = [];
async function sitDown(n) {
  const i = n - 1, a = seats[i]; if (!a) return; const s = a.state, [x, z, h] = T.SEAT.at[i], [dx, dz] = T.SEAT.DOOR;
  a.root.visible = true; a.place(dx, dz, Math.atan2(x - dx, z - dz)); s.y = 0; a.setMood('joy', 2); sfx.pop(); seated.push(a);
  await P.tw(0.6, u => { s.pos.set(dx + (x - dx) * u, 0, dz + (z - dz) * u); s.y = h * u + Math.abs(Math.sin(u * Math.PI * 2)) * 0.28; });
  s.y = h; s.heading = -0.35; a.act('sit', { hold: 1e5 }); a.lookAt(camPos); sfx.thud(0.6); chirp('joy', 1.4); await P.wait(0.25);
}
const P = createPlay2({ id: 'F1a', slot: 1, words: ['cake', 'milk'], W, stage, gogo, home: '../intro/index.html?village=1', next: null, pitch: 1.25,
  targets: { cake: { at: () => v3.copy(F.cake.home).setY(F.cake.home.y + 0.28), r: () => Math.round(Math.min(innerWidth, innerHeight) * T.FOOD.R) },
    milk: { at: () => v3.copy(F.milk.home).setY(F.milk.home.y + 0.38), r: () => Math.round(Math.min(innerWidth, innerHeight) * T.FOOD.R) } },
  line: w => W[w].text + ', please!', wrongLine: w => W[w].text + '? No!',
  from: () => stage.screenOf(v3.set(gogo.state.pos.x + 0.3, 0.9, gogo.state.pos.z)),
  before: () => { cust.pose('lean', 0.7); cust.lookAt(camPos); },
  act: (w, c) => serve(w, c),
  gain: n => sitDown(n),
  async party() { for (const a of [...seated, cust]) { a.setMood('joy', 2); } gogo.act('hopDance', { mood: 'joy', hold: 0.6 }); cust.act('cheer');
    const h0 = a => T.SEAT.at[seats.indexOf(a)][2];
    await P.tw(1.4, u => seated.forEach((a, i) => { a.state.y = h0(a) + Math.abs(Math.sin(u * Math.PI * 4 + i * 0.5)) * 0.22 * (1 - u * 0.3); }));
    seated.forEach(a => { a.state.y = h0(a); }); },
  async finale() { burp(1); for (const r of [R.cust, R.gogo, ...seated.map((a, i) => R['s' + seats.indexOf(a)])]) { r.a.setMood('wow', 1); mouthOf(r, v3); bubble(v3, r === R.cust ? 2 : r === R.gogo ? 1.2 : 0.8, 3); }
    gogo.act('jump', { mood: 'joy' }); await P.wait(1.1); for (const a of [cust, gogo, ...seated]) a.setMood('joy', 1); },
});
// 손님이 주문을 말하는 동안 입을 오물거린다(말은 play2 가 한다)
let heardN = 0, talkT = 0;
function step(dt) {
  if (P.S.said.length !== heardN) { heardN = P.S.said.length; const t = P.S.said[heardN - 1] || ''; if (/please/.test(t)) talkT = 0.9; }
  if (talkT > 0) { talkT -= dt; cust.setMood(Math.floor(talkT * 9) % 2 ? 'talk' : 'ask', 0.3); }
  cust.update(dt); gogo.update(dt); for (const a of seats) if (a.root.visible) a.update(dt);
  for (const r of [R.cust, R.gogo]) {
    const b = r.bs.step(dt); if (Math.abs(b - 1) > 0.003 || r.bon) { const by = 1 + (b - 1) * 0.35; r.a.size('belly', b, by, b * 1.1); r.a.size('head', 1 / b, 1 / by, 1 / (b * 1.1)); r.bon = Math.abs(b - 1) > 0.003; }   // 배만 불룩(머리는 그대로)
    const c = r.ck.step(dt); r.cheeks.forEach(m => { m.visible = c > 0.05; m.scale.setScalar(Math.max(0.001, 0.35 + c * 0.75)); });
    const cm = r.cm.step(dt); r.cream.visible = cm > 0.02; r.cream.scale.setScalar(Math.max(0.001, cm));
    const mk = r.mk.step(dt); r.milk.visible = mk > 0.02; r.milk.scale.set(1.15 * Math.max(0.001, mk), 0.42 * Math.max(0.001, mk), 1);
    if (r.shake > 0) r.a.nudge('head', 0, Math.sin(P.clock * 22) * 28, Math.sin(P.clock * 22) * 6);                                                    // 고개를 젓는다
  }
  for (const w of ['cake', 'milk']) { const it = F[w]; if (it.fly) continue; const p = P.pulse(w), b = it.born < 1 ? ease(it.born) * (1 + Math.sin(it.born * Math.PI) * 0.25) : 1;
    it.g.scale.setScalar(Math.max(0.001, b * (1 + p * 0.12))); it.g.position.y = it.home.y + p * 0.1; it.g.rotation.y = it.rot + Math.sin(P.clock * 1.3) * 0.15; }
  for (const b of bubs) { if (!b.m.visible) continue; b.t += dt; if (b.t < 0) continue; b.m.position.addScaledVector(b.v, dt); b.m.scale.setScalar(Math.max(0.001, b.r * Math.min(1, b.t * 5) * (1 + Math.sin(b.t * 9) * 0.06)));
    if (b.t > b.life) { b.m.visible = false; fx.spark(b.m.position, '#ffffff', 5, b.r * 0.5, 0.7); sfx.tick(); } }
  bulbs.forEach((m, i) => { m.material.emissiveIntensity = 0.6 + 0.4 * Math.sin(P.clock * 2.4 + i * 1.3); });
  clouds.forEach((c, i) => { c.position.x += dt * 0.05 * (i + 1); if (c.position.x > 9) c.position.x = -9; });
  fx.tick(dt);
}
P.loop(stage, step);
