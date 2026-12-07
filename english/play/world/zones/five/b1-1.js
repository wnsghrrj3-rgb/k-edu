/* 농장 운동장 V3 · B1 「폴짝! 달려!」 판 ① Jump · Run — 시키기(다섯 구역 V3 설계 v1 · 2장 농장 운동장 · 3장 B1 · 묶음 V3Z-1).
 * 무대 = 냇가 징검다리 길(새로 지었다 — 예전 field.glb · track.js · 운동장 화면은 쓰지 않는다. 고고 · 동물 모형과 엔진만 가져왔다).
 *   화면을 가로지르는 흙길 가운데로 맑은 냇물이 흐른다(반짝이는 물 · 흐르는 물결 · 징검돌 · 갈대 · 조약돌). 길 뒤쪽은 풀밭. 카메라는 그대로, 고고는 화면 안에서만 움직인다.
 * 낱말 · 문장은 handoff kedu/english/world/courses_v2.js 의 B1 그대로. 이 판은 낱말 둘만 쓴다.
 *   Jump → 고고가 징검돌로 폴짝 — 첨벙(물방울이 크게 튀고 물결 고리) → 건너편으로 폴짝 → 돌아서 한 번에 크게 뛰어 돌아온다
 *   Run  → 고고가 길을 따라 쌩 달려 먼지구름 · 길의 닭 셋이 푸드덕 흩어졌다가 돌아온다 → 고고도 달려 돌아온다
 * 누가 말하나 = 코치 토끼(호루라기 · 모자는 코드 도형) — 부탁마다 호루라기를 분다. 틀리면 고고가 그 동작을 하고 코치가 고개를 젓는다.
 * 손 = 동작 그림 둘(아래 왼쪽 · 오른쪽의 큰 그림 — 물 위로 폴짝 뛴 몬스터 / 먼지를 날리며 달리는 몬스터). 누르면 고고가 그대로 한다.
 * 쌓이는 것 = 동물이 한 마리씩 길 뒤 풀밭 줄에 붙어 같이 한다(오리 · 돼지 · 고양이 · 강아지 · 소 · 부엉이) — Jump 때 같이 폴짝, Run 때 같이 제자리 달리기.
 * 끝 잔치 = 줄 선 동물들이 다 같이 폴짝폴짝 → 둘을 한 번씩 더(모두 같이) → 도장.
 * 판의 흐름(해 보이기 → 눌러 보기 2 → 부탁 6 → 잔치 → 도장)은 engine/v3.js 의 createPlay2, 도형 연장은 ./kit.js.
 * 확인용: ?auto=right | wrong · &until=ask:3 · &until=try:0:act&hold=1.2 · ?mute · ?fresh */
import { createKit, THREE } from './kit.js?v=1';
import { sfx, chirp, tone, hiss } from '../../engine/sound.js';
import { createSparks } from '../../engine/fx.js';
import { createActor } from '../../engine/actor.js';
import { createCritter } from '../../engine/critter.js';
import { createPlay2 } from '../../engine/v3.js?v=4';

const T = { CAM: { AIM: [0, 0.95, -2.1], TILT: 17, FOV: 30, HALF_W: 4.7, MIN_DIST: 9.5 },
  PZ: -1.7, SX: 0.55, SW: 0.72,                                   // 길의 z · 냇물 가운데 x · 냇물 반 너비
  HOME: -0.85, FAR: 1.95, RUN_X: -3.15, HOP: 0.5, LEAP: 0.85,     // 고고의 처음 자리(x) · 건너편 · 달려 가는 끝 · 폴짝 높이 · 크게 뛰는 높이
  RUN_SPEED: 2.3, FACE: 1.05,                                     // 옆으로 갈 때 고고가 보는 쪽(카메라 쪽으로 반쯤 — 등을 보이지 않게)
                                                   // 달리기 클립 배속(발이 미끄러지지 않게)
  COACH: [2.85, -2.75, -0.75], COACH_SIZE: 1.35,
  HENS: [[-1.75, -1.45, 0.5], [-2.35, -1.95, -0.4], [-2.95, -1.4, 0.9]], HEN_ESC: [[0.35, -1.0], [-0.25, 0.75], [0.3, -1.05]],
  ROW: { X0: -1.5, DX: -0.56, Z: -3.0, KINDS: ['duck', 'pig', 'cat', 'dog', 'cow', 'owl'] } };
const W = { jump: { text: 'Jump' }, run: { text: 'Run' } };

// ── 동작 그림 둘(글자 없음): 몬스터 한 마리 + 그 동작의 표지
const LIMB = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#2f6b3a" stroke-width="10" stroke-linecap="round"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="#7cd36b" stroke-width="5.500" stroke-linecap="round"/>`;
const MON = (x, y, r, limbs, mouth) => `<g transform="translate(${x} ${y}) rotate(${r})">${limbs.map(l => LIMB(...l)).join('')}
  <path d="M-6-16Q-9-27-13-30M6-16Q9-27 13-30" stroke="#2f6b3a" stroke-width="2.600" fill="none" stroke-linecap="round"/><circle cx="-13" cy="-31" r="3.800" fill="#ffd24a" stroke="#2f6b3a" stroke-width="1.800"/><circle cx="13" cy="-31" r="3.800" fill="#ffd24a" stroke="#2f6b3a" stroke-width="1.800"/>
  <ellipse rx="17" ry="19" fill="#7cd36b" stroke="#2f6b3a" stroke-width="2.600"/><ellipse cy="6" rx="10" ry="10.500" fill="#eaf7d8"/>
  <circle cx="-6.500" cy="-7" r="5.200" fill="#fff" stroke="#2f6b3a" stroke-width="1.400"/><circle cx="6.500" cy="-7" r="5.200" fill="#fff" stroke="#2f6b3a" stroke-width="1.400"/><circle cx="-5.500" cy="-6.500" r="2.700" fill="#2d2540"/><circle cx="7.500" cy="-6.500" r="2.700" fill="#2d2540"/>
  ${mouth}</g>`;
const DROP = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-6C3-2 4 0 4 2a4 4 0 0 1-8 0c0-2 1-4 4-8z" fill="#fff" stroke="#3d97d8" stroke-width="1.300"/>`;
const PUFF = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#f6e6c4" stroke="#c9a46a" stroke-width="1.600"><circle cx="-5" cy="1" r="6"/><circle cx="4" cy="-2" r="7"/><circle cx="9" cy="3" r="5"/></g>`;
const ART = {
  jump: `<svg viewBox="0 0 100 100"><rect width="100" height="100" rx="14" fill="#d9f1ff"/>
    <path d="M0 74Q12 69 25 74T50 74T75 74T100 74V100H0z" fill="#6cc3f2"/><path d="M0 84Q12 79 25 84T50 84T75 84T100 84V100H0z" fill="#3d97d8"/>
    <ellipse cx="50" cy="77" rx="12" ry="4.500" fill="#cfc6b6" stroke="#8f8574" stroke-width="1.500"/><ellipse cx="16" cy="80" rx="8" ry="3.500" fill="#cfc6b6" stroke="#8f8574" stroke-width="1.500"/><ellipse cx="84" cy="80" rx="8" ry="3.500" fill="#cfc6b6" stroke="#8f8574" stroke-width="1.500"/>
    ${DROP(36, 66, 1.1)}${DROP(64, 64, 1.2)}${DROP(44, 58, 0.8)}${DROP(57, 56, 0.9)}${DROP(29, 72, 0.7)}${DROP(71, 71, 0.75)}
    <path d="M14 66Q50 2 86 66" stroke="#fff" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round" fill="none"/>
    ${MON(50, 34, 0, [[-13, -4, -24, -19], [13, -4, 24, -19], [-8, 15, -15, 21], [8, 15, 15, 21]], '<path d="M-6 3Q0 10 6 3z" fill="#c2453f" stroke="#2f6b3a" stroke-width="1.500"/>')}</svg>`,
  run: `<svg viewBox="0 0 100 100"><rect width="100" height="100" rx="14" fill="#fff1c4"/>
    <path d="M0 76H100V100H0z" fill="#e3c48f"/><path d="M0 76H100" stroke="#c9a46a" stroke-width="2"/>
    <path d="M8 34H30M4 46H26M10 58H30" stroke="#f0a43a" stroke-width="4.500" stroke-linecap="round"/>
    ${PUFF(18, 74, 1.25)}${PUFF(32, 80, 0.85)}${PUFF(8, 84, 0.7)}
    ${MON(60, 48, 14, [[-12, 0, -24, 9], [12, -1, 22, -11], [-6, 16, -20, 24], [6, 16, 16, 28]], '<path d="M-5 4Q1 9 7 3" stroke="#2f6b3a" stroke-width="2" fill="none" stroke-linecap="round"/>')}</svg>` };

// ───────────────────────── 무대: 냇가 징검다리 길 ─────────────────────────
const K = createKit({ cam: T.CAM }), { stage, scene, mat, box, ball, cyl, cone, disc, dome, grp } = K, v3 = new THREE.Vector3(), cam = stage.camera.position;
const rnd = (a, b) => a + Math.random() * (b - a), ease = u => u * u * (3 - 2 * u), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
K.hill(-7, -10, 6, '#80c860'); K.hill(6.5, -11, 7, '#74bd55'); K.hill(0, -14, 10, '#8fd16c', 0.3);
disc(9.5, 0.78, '#e6c891', [0, 0.012, T.PZ]); disc(9.5, 0.62, '#efd6a6', [0, 0.013, T.PZ]);                      // 흙길(가장자리가 짙다)
for (let i = 0; i < 16; i++) disc(rnd(0.05, 0.12), rnd(0.03, 0.07), '#d4b27a', [rnd(-5, 5), 0.014, T.PZ + rnd(-0.5, 0.5)]);   // 길의 얼룩
// 냇물: 모래 둑 → 물(반짝) → 흐르는 물결 줄
const water = new THREE.Mesh(new THREE.PlaneGeometry(T.SW * 2, 18, 1, 1).rotateX(-Math.PI / 2), mat('#3aa6ea', { roughness: 0.1, metalness: 0.2, emissive: '#1f7fd0', emissiveIntensity: 0.22 }));
water.position.set(T.SX, 0.03, -3); water.receiveShadow = true; scene.add(water);
for (const sd of [-1, 1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 18).rotateX(-Math.PI / 2), mat('#e3d2a2')); b.position.set(T.SX + sd * (T.SW + 0.13), 0.022, -3); b.receiveShadow = true; scene.add(b);
  const deep = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 18).rotateX(-Math.PI / 2), mat('#9fdcf7', { roughness: 0.2, emissive: '#7ccff5', emissiveIntensity: 0.3 })); deep.position.set(T.SX + sd * (T.SW - 0.07), 0.034, -3); scene.add(deep); }
const flowMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false });
const streaks = Array.from({ length: 16 }, () => { const m = disc(0.035, rnd(0.18, 0.34), flowMat, [T.SX + rnd(-T.SW, T.SW) * 0.8, 0.04, rnd(-10, 5)]); m.receiveShadow = false; return m; });
const PEB = ['#c9c0b2', '#b4aba0', '#e4d9c6', '#a99f92', '#d8c4a8'];
for (let z = -9; z < 5; z += 0.32) for (const sd of [-1, 1]) if (Math.random() < 0.8) ball(rnd(0.04, 0.09), PEB[Math.floor(Math.random() * 5)], [T.SX + sd * (T.SW + rnd(0.02, 0.26)), 0.025, z + rnd(-0.1, 0.1)], null, [1, 0.5, 1.2]);   // 조약돌
const STONES = [-0.42, 0, 0.44].map((dx, i) => ball(i === 1 ? 0.27 : 0.2, '#cfc6b6', [T.SX + dx, 0.035, T.PZ + (i === 1 ? 0 : 0.08)], null, [1, 0.32, 0.85]));   // 징검돌(가운데가 고고의 디딤돌)
for (const [dx, z] of [[-0.25, -4.2], [0.3, -5.6], [0.05, -7.2], [-0.2, 1.2]]) ball(0.16, '#c2b8a8', [T.SX + dx, 0.03, z], null, [1, 0.3, 0.8]);
function reeds(x, z, n = 5) { const g = grp([x, 0, z]); for (let i = 0; i < n; i++) { const h = rnd(0.55, 0.95), ox = rnd(-0.14, 0.14), oz = rnd(-0.1, 0.1), st = cyl(0.012, 0.018, h, '#5d9b45', [ox, h / 2, oz], g, 6); st.rotation.z = rnd(-0.12, 0.12);
  if (i % 2 === 0) ball(0.035, '#8a5a32', [ox + Math.sin(-st.rotation.z) * h * 0.5, h + 0.05, oz], g, [1, 2.6, 1]); else { const l = cone(0.03, h * 0.7, '#74b85a', [ox + 0.05, h * 0.35, oz], g, 6); l.rotation.z = -0.3; } } return g; }
const reedGroups = [reeds(T.SX + T.SW + 0.25, -2.65, 6), reeds(T.SX - T.SW - 0.22, -4.3, 5), reeds(T.SX + T.SW + 0.3, -5.2, 5)];
// 길 뒤 풀밭 · 멀리 작은 헛간 · 나무 · 꽃
{ const b = grp([-5.6, 0, -8.5]); box(2.0, 1.4, 1.5, '#e8574e', [0, 0.7, 0], b); const roof = box(2.3, 0.22, 1.25, '#8a4a3a', [0, 1.65, 0.38], b); roof.rotation.x = -0.75; const roof2 = box(2.3, 0.22, 1.25, '#8a4a3a', [0, 1.65, -0.38], b); roof2.rotation.x = 0.75;
  box(0.75, 0.95, 0.08, '#ffffff', [0, 0.48, 0.76], b, 0.06); box(0.6, 0.8, 0.06, '#c94a3f', [0, 0.46, 0.79], b, 0.05); b.rotation.y = 0.35; }
K.tree(-3.9, -5.6, 1.45); K.tree(4.3, -5.2, 1.6, '#49a556'); K.tree(-1.2, -7.2, 1.25, '#5fbf6a'); K.tree(6.0, -7.5, 1.9); K.bush(3.7, -3.6, 1.1); K.bush(-4.3, -3.4, 1.0, '#6cc070'); K.bush(1.9, -4.4, 0.9, '#6cc070');
for (let i = 0; i < 26; i++) { const x = rnd(-5.2, 5.2); if (Math.abs(x - T.SX) < T.SW + 0.4) continue; const g = grp([x, 0, rnd(-4.6, -2.45)]); for (let j = 0; j < 3; j++) { const c = cone(0.04, rnd(0.18, 0.3), '#5fae45', [rnd(-0.06, 0.06), 0.1, rnd(-0.04, 0.04)], g, 5); c.rotation.z = rnd(-0.4, 0.4); c.castShadow = false; } }   // 풀 포기
for (const [x, z, c] of [[-4.6, -2.6, '#ff8fb4'], [-1.6, -3.9, '#ffd24a'], [2.2, -3.2, '#b58cf0'], [3.6, -2.5, '#ffffff'], [-3.3, -4.2, '#ff8fb4'], [4.6, -3.9, '#ffd24a'], [-2.2, -0.4, '#ffffff'], [2.6, -0.3, '#ff8fb4'], [-0.4, -4.4, '#b58cf0'], [1.7, -0.7, '#ffd24a']]) K.flower(x, z, c, 1.25);
const clouds = [K.cloud(-3.0, 4.7, -6, 1.5), K.cloud(1.4, 4.2, -3, 1.2), K.cloud(4.8, 5.1, -7, 1.7)];

// ── 물방울 · 물결 고리 · 먼지구름(놀이의 시계로 흐른다)
const dropMat = mat('#ffffff', { roughness: 0.1, emissive: '#cfeeff', emissiveIntensity: 0.55 });
const drops = Array.from({ length: 48 }, () => { const m = ball(0.11, dropMat, [0, -1, 0]); m.castShadow = false; m.visible = false; return { m, v: new THREE.Vector3() }; });
function splash(x, z, n, k = 1) { let made = 0; for (const d of drops) { if (d.m.visible) continue; const a = Math.random() * Math.PI * 2, h = rnd(0.5, 1.5) * k; d.m.visible = true; d.m.position.set(x + Math.cos(a) * 0.12, 0.08, z + Math.sin(a) * 0.12); d.v.set(Math.cos(a) * h, rnd(2.4, 3.8) * k, Math.sin(a) * h * 0.8); d.m.scale.setScalar(rnd(0.7, 1.4) * k); if (++made >= n) break; } }
const rings = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.72, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); m.visible = false; scene.add(m); return { m, age: 9 }; });
const crown = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.6, 1, 28, 1, true), new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#bfe8ff', emissiveIntensity: 0.6, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); crown.visible = false; crown.userData.age = 9; scene.add(crown);   // 첨벙 물기둥
const crownAt = (x, z) => { crown.position.set(x, 0.03, z); crown.userData.age = 0; crown.visible = true; };
const ring = (x, z) => { const r = rings.find(q => q.age > 1.2) || rings[0]; r.age = 0; r.m.visible = true; r.m.position.set(x, 0.045, z); };
const dust = Array.from({ length: 22 }, () => { const m = ball(0.16, mat('#f3e3c2', { transparent: true, opacity: 0, roughness: 1, depthWrite: false }), [0, -1, 0]); m.castShadow = m.receiveShadow = false; m.visible = false; return { m, age: 9, k: 1 }; });
const puff = (x, z, k = 1) => { const d = dust.find(q => q.age > 0.9) || dust[0]; d.age = 0; d.k = k; d.m.visible = true; d.m.position.set(x + rnd(-0.08, 0.08), 0.12, z + rnd(-0.12, 0.12)); };

// ── 고고 · 코치 토끼 · 닭 셋 · 줄에 붙는 동물
const gogo = await createActor(scene, { model: 'gogo' }), s = gogo.state; gogo.root.traverse(o => { if (o.isMesh) o.receiveShadow = !o.name.startsWith('GogoEyes'); });
gogo.place(T.HOME, T.PZ, 0); gogo.lookAt(cam);
const coach = await createCritter(scene, 'rabbit', { size: T.COACH_SIZE }); coach.place(T.COACH[0], T.COACH[1], T.COACH[2]); coach.lookAt(v3.set(T.HOME, 0.6, T.PZ));
let whistle = null;
{ const hd = coach.parts.head; coach.root.updateMatrixWorld(true);
  if (hd && hd.geometry) { hd.geometry.computeBoundingBox(); const bb = hd.geometry.boundingBox, cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2, hh = bb.max.y - bb.min.y, r = (bb.max.x - bb.min.x) * 0.36;
    const cap = grp([cx, bb.max.y - hh * 0.16, cz], hd); dome(r, '#3f7fe0', [0, 0, 0], cap, [1, 0.8, 1]); const brim = cyl(r * 1.05, r * 1.05, r * 0.12, '#2f64c0', [0, r * 0.05, r * 0.7], cap, 20); brim.scale.set(0.85, 1, 0.75); ball(r * 0.18, '#ffffff', [0, r * 0.8, 0], cap);
    whistle = grp([cx + (bb.max.x - bb.min.x) * 0.12, bb.min.y + hh * 0.3, bb.max.z - hh * 0.02], hd); const w = cyl(r * 0.22, r * 0.22, r * 0.75, '#ffd24a', [0, 0, r * 0.25], whistle, 12); w.rotation.x = Math.PI / 2; ball(r * 0.3, '#ffd24a', [0, -r * 0.05, r * 0.05], whistle);
    const cord = cyl(r * 0.04, r * 0.04, hh * 0.55, '#e8574e', [0, -hh * 0.25, -r * 0.1], whistle, 6); cord.rotation.x = 0.35; } }
const hens = await Promise.all(T.HENS.map(async ([x, z, h]) => { const c = await createCritter(scene, 'chicken', { size: 0.95 }); c.place(x, z, h); return c; }));
const crew = [];
const fx = createSparks(scene);

// ───────────────────────── 낱말의 일 ─────────────────────────
const tw = (d, f) => P.tw(d, f), wt = d => P.wait(d);
function turnTo(h, d = 0.25) { const h0 = s.heading, dh = wrap(h - h0); return tw(d, u => { s.heading = h0 + dh * ease(u); }); }
function hopTo(a, b, d, h, onMid) { let mid = false; return tw(d, u => { const q = Math.min(1, Math.max(0, (u - 0.16) / 0.74)); s.pos.x = a + (b - a) * ease(q); s.y = h * 4 * q * (1 - q); if (!mid && q > 0.5) { mid = true; if (onMid) onMid(); } }).then(() => { s.y = 0; }); }
function whistleBlow() { coach.peep(0.4); coach.hop(0.18, 0.3); tone(2350, 2550, 0.16, { type: 'square', g: 0.035 }); tone(2350, 2600, 0.22, { type: 'square', g: 0.035, at: 0.2 });
  if (whistle) { whistle.getWorldPosition(v3); fx.spark(v3, '#ffffff', 6, 0.04, 0.6, { life: [0.2, 0.4] }); } }
async function headShake() { const h0 = T.COACH[2]; coach.mood('idle'); chirp('hm', 0.8); await tw(1.0, u => { coach.state.heading = h0 + Math.sin(u * Math.PI * 6) * 0.42 * (1 - u * 0.6); }); coach.state.heading = h0; }
const crewHop = (h = 0.75) => crew.forEach((c, i) => wt(i * 0.06).then(() => c.hop(h, 0.5)));
function crewRun(dir) { for (const c of crew) { c.setGait('run'); c.state.heading = dir; } }
function crewHome() { for (const c of crew) { c.setGait('idle'); c.state.heading = 0; c.state.pos.x = c.userData_x; } }

async function jump(c) {
  s.busy = true; gogo.lookAt(null); if (c.phase === 'demo' || c.phase === 'try' || c.phase === 'party') whistleBlow(); const shake = c.phase === 'wrong' ? wt(0.4).then(headShake) : null;
  await turnTo(T.FACE, 0.25); gogo.setMood('joy', 3);
  gogo.act('jump'); crewHop(); await hopTo(T.HOME, T.SX, 0.8, T.HOP);                                   // 디딤돌로 폴짝 → 첨벙!
  splash(T.SX, T.PZ, 40, 1.2); crownAt(T.SX, T.PZ); ring(T.SX, T.PZ); wt(0.18).then(() => ring(T.SX + 0.05, T.PZ - 0.05)); stage.shake(0.06); sfx.splat(); hiss(0.4, { g: 0.08, f: 2400, q: 0.7 }); chirp('wow', 1.2);
  await wt(0.2);
  gogo.act('jump'); crewHop(); await hopTo(T.SX, T.FAR, 0.75, T.HOP); sfx.thud(1.2);                     // 건너편 둑으로
  await turnTo(-T.FACE, 0.25);
  gogo.act('jumpOver'); crewHop(0.9); await hopTo(T.FAR, T.HOME, 0.95, T.LEAP, () => { splash(T.SX, T.PZ + 0.1, 10, 0.7); ring(T.SX, T.PZ + 0.1); sfx.whoosh(); });   // 한 번에 크게 뛰어 돌아온다
  sfx.thud(1.4); await turnTo(0, 0.25); gogo.lookAt(cam); s.busy = false; if (shake) await shake;
}
async function run(c) {
  s.busy = true; gogo.lookAt(null); if (c.phase === 'demo' || c.phase === 'try' || c.phase === 'party') whistleBlow(); const shake = c.phase === 'wrong' ? wt(0.4).then(headShake) : null;
  await turnTo(-T.FACE, 0.2); gogo.setMood('joy', 3); gogo.act('run'); gogo.acts.run.timeScale = T.RUN_SPEED; sfx.whoosh(); crewRun(-Math.PI / 2);
  const flee = scatter(); let last = s.pos.x;
  const leg = (a, b, d) => tw(d, u => { const x = a + (b - a) * ease(u);
    s.pos.x = x; if (Math.abs(x - last) > 0.22) { last = x; puff(x - Math.sign(b - a) * 0.25, T.PZ, 1); }
    const off = (b < a ? -1 : 1) * 0.32 * Math.sin(u * Math.PI); for (const q of crew) q.state.pos.x = q.userData_x + (b < a ? off : -off); });
  await leg(T.HOME, T.RUN_X, 0.8); for (let i = 0; i < 4; i++) puff(T.RUN_X - 0.15, T.PZ, 1.5); sfx.whoosh();
  crewRun(Math.PI / 2); await turnTo(T.FACE, 0.2); last = s.pos.x;
  await leg(T.RUN_X, T.HOME, 0.8); s.act = null; gogo.acts.run.timeScale = 1; crewHome(); puff(T.HOME + 0.2, T.PZ, 1.3);
  await turnTo(0, 0.25); gogo.lookAt(cam); await flee; s.busy = false; if (shake) await shake;
}
/** 닭 셋이 푸드덕 흩어졌다가 제자리로 돌아온다. */
function scatter() {
  return Promise.all(hens.map(async (h, i) => {
    const [x, z, h0] = T.HENS[i], [ex, ez] = T.HEN_ESC[i], ax = x + ex, az = z + ez, out = Math.atan2(ex, ez);
    await wt(0.08 + (T.HOME - x) * 0.22); h.flap(0.9); h.mood('wow'); h.setGait('run'); h.hop(0.6, 0.35); h.state.heading = out; chirp('giggle', 1.5);
    await tw(0.45, u => { const e = ease(u); h.state.pos.set(x + ex * e, 0, z + ez * e); });
    h.setGait('idle'); await wt(0.45); h.mood('idle'); h.state.heading = out + Math.PI; h.setGait('walk');
    await tw(0.8, u => { const e = ease(u); h.state.pos.set(ax - ex * e, 0, az - ez * e); });
    h.setGait('idle'); h.state.heading = h0; h.state.pos.set(x, 0, z);
  }));
}
// 맞을 때마다 동물 한 마리가 줄에 붙는다(뒤 풀밭에서 깡충 들어와 선다)
async function join(n) {
  const kind = T.ROW.KINDS[(n - 1) % 6], x = T.ROW.X0 + (n - 1) * T.ROW.DX, c = await createCritter(scene, kind, { size: kind === 'cow' ? 0.9 : 1 });
  c.userData_x = x; c.place(x, T.ROW.Z - 1.4, 0); c.setGait('run'); c.mood('joy'); crew.push(c); sfx.pop();
  await tw(0.45, u => { c.state.pos.z = T.ROW.Z - 1.4 + 1.4 * ease(u); }); c.setGait('idle'); c.hop(0.7, 0.4); chirp('joy', 1 + n * 0.08);
  fx.spark(v3.set(x, 0.5, T.ROW.Z), '#ffe38a', 12, 0.15, 1.3); await wt(0.25); c.mood('idle');
}

const P = createPlay2({ id: 'B1a', slot: 1, words: ['jump', 'run'], W, stage, gogo, home: '../intro/index.html?village=1', next: null,
  targets: { jump: { art: ART.jump }, run: { art: ART.run } },
  line: w => W[w].text + '!',
  from: () => stage.screenOf(v3.set(s.pos.x + 0.3, 1.0, s.pos.z)),
  before: () => { whistleBlow(); },
  act: (w, c) => w === 'jump' ? jump(c) : run(c),
  gain: n => join(n),
  async party() { whistleBlow(); for (let k = 0; k < 3; k++) { crew.forEach(c => { c.mood('joy'); c.hop(0.9, 0.45); }); coach.hop(0.4, 0.45); sfx.bounce(0.8); if (k === 0) gogo.act('hopDance', { mood: 'joy', hold: 0.6 }); await wt(0.5); }
    crew.forEach(c => c.mood('idle')); await wt(0.2); },
  async finale() { crew.forEach(c => { c.hop(1.0, 0.5); c.mood('joy'); fx.spark(v3.set(c.state.pos.x, 0.6, c.state.pos.z), '#ffe38a', 8, 0.2, 1.4); }); coach.hop(0.5, 0.5); gogo.act('jump', { mood: 'joy' }); await wt(0.8); },
});

let sparkT = 0;
function step(dt) {
  for (const q of streaks) { q.position.z += dt * 0.7; if (q.position.z > 5) { q.position.z = -10; q.position.x = T.SX + rnd(-T.SW, T.SW) * 0.8; } }
  if ((sparkT -= dt) < 0) { sparkT = 0.22; fx.spark(v3.set(T.SX + rnd(-T.SW, T.SW) * 0.85, 0.07, rnd(-7, 1.5)), '#ffffff', 1, 0.02, 0.12, { life: [0.3, 0.6] }); }
  for (const d of drops) { if (!d.m.visible) continue; d.v.y -= 9.8 * dt; d.m.position.addScaledVector(d.v, dt); if (d.m.position.y < 0.02) { d.m.visible = false; d.m.position.y = -1; } }
  if (crown.visible) { const a = crown.userData.age += dt, u = a / 0.7, h = 0.55 * Math.sin(Math.min(1, u) * Math.PI * 0.8) + 0.01, r = 0.22 + u * 0.4; crown.scale.set(r, h, r); crown.position.y = 0.03 + h / 2; crown.material.opacity = Math.max(0, 0.8 * (1 - u)); if (u >= 1) crown.visible = false; }
  for (const r of rings) { if (!r.m.visible) continue; r.age += dt; const k = 0.15 + r.age * 0.75; r.m.scale.set(k, 1, k * 0.9); r.m.material.opacity = Math.max(0, 0.85 * (1 - r.age / 1.2)); if (r.age > 1.2) r.m.visible = false; }
  for (const d of dust) { if (!d.m.visible) continue; d.age += dt; const u = d.age / 0.9; d.m.scale.setScalar(d.k * (0.6 + u * 1.6)); d.m.position.y += dt * 0.35; d.m.material.opacity = Math.max(0, 0.85 * (1 - u)); if (u >= 1) d.m.visible = false; }
  reedGroups.forEach((g, i) => { g.rotation.z = Math.sin(P.clock * 1.3 + i) * 0.04; });
  clouds.forEach((c, i) => { c.position.x += dt * 0.05 * (i + 1); if (c.position.x > 9) c.position.x = -9; });
  gogo.update(dt); coach.update(dt); for (const h of hens) h.update(dt); for (const c of crew) c.update(dt); fx.tick(dt);
}
P.loop(stage, step);
