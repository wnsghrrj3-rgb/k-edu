/* 케이월드 · 다섯 날 — 구석기(2026-11-30 선택 카드판, 설계 docs/kedu-world/시간탐험대_구석기_다섯날_선택카드_설계_v1.md). 옛 「몰이」(S01, 2026-11-17)는 ./archive/ 에 그대로 있다.
   아래 무대·사람·사슴 떼·주먹도끼는 옛 판의 것을 그대로 쓴다(그때의 설명):
   목표는 하나(북동쪽 골짜기 어귀의 횃불 둘)이고 늘 보인다 · 글 카드 없음 · 행동마다 바로 결과 · 해가 지면 끝이 아니라 다음 날이 달라진다.
   떼의 성질: 다가가면 반대쪽으로 달아난다(걸으면 조금, 뛰면 멀리) · 옆이 비어 있으면 옆으로 샌다 · 바람을 등지고 다가가면 냄새로 일찍 흩어진다 · 늑대가 끼어든다.
   좌표: x 동쪽(+), z 남쪽(+). 강은 남쪽(z 141~), 골짜기는 북동쪽.
   v2(2026-11-17 넓히기): 판 96×72 → 200×150, 세 막 — ① 숲 가장자리에서 발자국 따라 떼 찾기 ② 넓은 들 몰기(개울·징검돌 여울, 늑대) ③ 좁아지는 골짜기(바위 줄 틈).
   큰 순간 = 떼의 폭주(들 한가운데서 내달림 — 곁에서 같이 뛰면 반대쪽으로 꺾인다). 판 밖 세 겹(강 건너 들 · 언덕과 먼 떼 · 산 능선). */
import * as THREE from 'three';
import { $, clamp, lerp, dist, rng, stage, sunLight, M, at, flatMaker, skyDome, glowSprite, occluders, ringsFx, people, inRect, collideRects, gridPath, losRects, tone, noise, resumeAudio, sayLine, overlay, controls, followCam, fadeOccluders, edgeGoal, overBar, groundAt, runLoop, loadArt, ART, art, artInst, artGeo, artMat, artGlowMat, missions } from '../scene/kit.js?v=5';
await loadArt('people', 'nature', 'props', 'hunt', 'hunt2');   /* hunt2 = 야영지 2차(막집 다시 · 바위 그늘, make_hunt2.py) */
//   /* 블렌더로 만든 모델 — hunt = 이 장면에만 쓰는 것(사슴·늑대·막집·벼랑·불꽃 …, tools/blender/make_hunt.py) */

const W = 200, H = 150;
const BX = [5.5, 193], BZ = [6, 139.5]; /* 걸을 수 있는 곳 */

/* ───── 무대 ───── */
/* 막는 것: [x0,z0,x1,z1,높이,종류] */
const SOLID = [
  [164, 0, 167.5, 16.5, 7, 'cliff'], [182.5, 0, 200, 16.5, 7, 'cliff'], [164, 0, 183, 3, 8, 'cliff'], [193, 16.5, 200, 150, 6, 'cliff'],
  [167.5, 13.6, 170.4, 17.6, 3.2, 'rock'], [178, 13.6, 182.5, 17.6, 3.2, 'rock'],   /* 어귀 바위 둘 — 사이 7.6 */
  [150, 0, 164, 10.5, 5, 'cliff'], [159.6, 10.2, 164, 15.8, 2.8, 'rock'], [118, 0, 150, 7.5, 4.5, 'cliff'], /* 북쪽 날개 — 벼랑 끝자락 */
  [178.6, 17.4, 182.4, 23.4, 2.6, 'rock'], [179.2, 23.2, 182.4, 29, 2.3, 'rock'], [178.8, 28.8, 182.6, 35.6, 2.4, 'rock'], /* 남쪽 날개 — 이어진 바위 줄 */
  [173, 35, 180, 39, 2.4, 'rock'], [166, 39, 173, 43, 2.2, 'rock'], /* 틈(161~166) */ [154, 44, 161, 48, 2.3, 'rock'], [147, 47, 154, 51, 2.1, 'rock'], [140, 50, 147, 54, 2.0, 'rock'], /* 3막 — 골짜기로 좁아지는 바위 줄 */
  [78, 58, 80.5, 60.3, 1.6, 'rock'], [124, 82, 126.6, 84.4, 1.8, 'rock'], [66, 96, 68, 97.8, 1.4, 'rock'], [134, 30, 136.6, 32.4, 1.8, 'rock'], [90, 116, 92.4, 118, 1.5, 'rock'], [93.4, 19.4, 97.6, 23.4, 2.2, 'rock'],
  [27.6, 128.2, 30.6, 131, 2.6, 'hut'], [36.6, 126.6, 39.6, 129.4, 2.6, 'hut'],
  [12.5, 124.6, 20.5, 127.4, 3.6, 'shelter'], [12.5, 127.4, 14.1, 128.6, 2, 'rock0'], [19.1, 127.4, 20.5, 128.6, 2, 'rock0'],   /* 바위 그늘: 뒷벽·옆 바위만 막는다 — 내민 바위 밑(남쪽)은 들어가 설 수 있다 */
];
const LONE_TREES = [[38, 72, 2.4], [62, 50, 2.2], [22, 58, 2.6], [46, 34, 2.2], [18, 38, 2.4], [64, 74, 2.0], [72, 28, 2.4], [34, 104, 2.2], [58, 100, 2.4], [84, 84, 2.6], [126, 62, 2.4], [140, 100, 2.2], [120, 24, 2.4], [160, 72, 2.6], [150, 120, 2.2], [112, 118, 2.4], [76, 124, 2.0], [30, 20, 2.4], [52, 16, 2.2], [170, 96, 2.4]];
for (const [x, z] of LONE_TREES) SOLID.push([x - 0.5, z - 0.5, x + 0.5, z + 0.5, 3, 'tree']);
const VALLEY = [167.6, 3.2, 182.4, 15.2];
const MOUTH = [174.2, 17.2];
const TORCHMEN = [[168.4, 19.3], [177.2, 21.2]];
const FIRE = [24, 132.5], START = [24.5, 136.2], ANVIL = [14, 137.6];
const STONES0 = [[9, 138.6], [17.5, 139], [104.5, 58], [110, 80], [30, 138.8], [36, 139.2], [42, 138.5], [47.5, 139], [11, 135.2], [93, 100], [120, 44]];
const STICKS0 = [[8, 126], [6.8, 118], [9.5, 109], [33, 128.5], [44, 131], [13.5, 122], [52, 133], [22.4, 124.5], [7.2, 100]];
const BUSHES = [[10, 104], [14, 84], [46, 76], [70, 54], [118, 96], [150, 74]];
const ROOTS = [[30, 92], [86, 44]];
const HERD_AT = [[52, 62], [38, 46], [30, 28]];       /* 날마다 떼가 있는 곳(숲 가장자리) — 지면 더 깊이 */
const WINDS = [[-0.71, -0.71], [0.6, 0.8], [-0.96, 0.28], [0.28, -0.96]]; /* 바람이 가는 쪽 */
const WOLF_FROM = [[104, 8], [136, 9]];
const NDEER = 9, NEED = 6, DAY = 360;
/* 개울: 북쪽 샘 바위에서 강까지. 여울(징검돌)로 건너면 괜찮고, 물로 몰면 떼가 허둥댄다 */
const FORD = [62, 74], creekX = (z) => 96 + (z - 24) * 0.085;
const inCreek = (x, z) => z > 24 && Math.abs(x - creekX(z)) < 2.6 && !(z > FORD[0] && z < FORD[1]);
const STAMP_X = 118; /* 떼가 이 선을 넘으면 폭주 */

/* ───── 화면 ───── */
const { canvas, renderer, scene, cam, resize } = stage({ fog: [0xf2c9a0, 120, 390], exposure: 1.08 });
const hemi = new THREE.HemisphereLight(0xfff0d8, 0x5a7a3a, 1.3); scene.add(hemi);
const sun = sunLight(scene, { color: 0xfff1d6, intensity: 2.2, box: [62, 62], far: 220, pos: [START[0] - 40, 60, START[1] + 30], target: [START[0], 0, START[1]] });
addEventListener('resize', resize); resize();
const rnd = rng(20261117);
const sky = skyDome(scene, rnd, { top: 0x6aa6e8, low: 0xffe2b8, stars: 0 }); scene.background = new THREE.Color(0x6aa6e8); /* 판이 넓어 하늘 둥근 지붕 끝이 먼 시야 밖으로 잘리는 곳 — 빈 곳은 하늘 윗빛으로 */
const sunDisc = new THREE.Mesh(new THREE.SphereGeometry(10, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff2c8, fog: false })); scene.add(sunDisc);
const flat = flatMaker(scene);
const { occl, group } = occluders(scene);
const { person, walkAnim } = people(scene);
const { ring, update: ringsUpdate } = ringsFx(scene);
/* 꾸밈 도구 — 꾸밈에는 rndA 만 쓴다(놀이의 난수 rnd 는 사슴을 만들 때 예전과 같은 자리에서 시작하게 따로 흘려보낸다) */
const rndA = rng(1117);
const own = (names, mat, tints = {}) => { const m = new THREE.Mesh(artGeo(names, tints), mat); m.castShadow = m.receiveShadow = true; return m; };
const popMat = (e) => { const m = artMat.clone(); m.emissive.set(e); return m; }; /* 줍는 것이 눈에 띄게 살짝 빛나는 재질 */
const bbOf = (n) => { const p = ART[n].pos, b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = 0; i < p.length; i += 3) for (let k = 0; k < 3; k++) { b[k] = Math.min(b[k], p[i + k]); b[k + 3] = Math.max(b[k + 3], p[i + k]); } return b; };
/* 모델을 네모(가운데 cx·cz, 너비 w, 높이 h, 깊이 d)에 꼭 맞춰 놓는다 — turn 은 반 바퀴(같은 모델도 달라 보이게) */
const fit = (m, n, cx, cz, w, h, d, turn = false) => { const b = bbOf(n), sx = w / (b[3] - b[0]), sy = h / b[4], sz = d / (b[5] - b[2]), k = turn ? -1 : 1; m.scale.set(sx, sy, sz); m.rotation.y = turn ? Math.PI : 0; m.position.set(cx - k * (b[0] + b[3]) / 2 * sx, 0, cz - k * (b[2] + b[5]) / 2 * sz); return m; };
/* 여러 조각을 한 덩이로 합친다(그리기 한 번) — 조각의 자리·크기·돌림을 꼭짓점에 굽는다 */
const merge = (P, mat) => { let nv = 0, ni = 0; for (const m of P) { m.updateMatrix(); nv += m.geometry.attributes.position.count; ni += m.geometry.index.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = new Uint32Array(ni), v = new THREE.Vector3(), nm = new THREE.Matrix3(); let v0 = 0, i0 = 0;
  for (const m of P) { const g = m.geometry, A = g.attributes; nm.getNormalMatrix(m.matrix);
    for (let i = 0; i < A.position.count; i++) { const o = (v0 + i) * 3; v.fromBufferAttribute(A.position, i).applyMatrix4(m.matrix); pos[o] = v.x; pos[o + 1] = v.y; pos[o + 2] = v.z; v.fromBufferAttribute(A.normal, i).applyMatrix3(nm).normalize(); nor[o] = v.x; nor[o + 1] = v.y; nor[o + 2] = v.z; col[o] = A.color.getX(i); col[o + 1] = A.color.getY(i); col[o + 2] = A.color.getZ(i); }
    for (let i = 0; i < g.index.count; i++) idx[i0 + i] = g.index.getX(i) + v0; v0 += A.position.count; i0 += g.index.count; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  const out = new THREE.Mesh(g, mat); out.castShadow = out.receiveShadow = true; return out; };
const nearCreek = (x, z, r = 4) => z > 21 && Math.abs(x - creekX(z)) < r;
/* 판이 넓어(200×150) 같은 모델 여럿을 한 번에 그리되 칸(cell m)마다 나눠 묶는다 — 화면·그림자 밖의 칸은 그리지 않는다(칸마다 둘레 공을 잰다) */
const FINE = [], GRASS = [], gDir = new THREE.Vector3(); /* 지도 시점(높이 150m~)에서는 점보다 작아 끄는 것: 풀섶 · 꽃(FINE) · 바람 타는 풀잎(GRASS — 칸마다, 멀리 있는 칸도 끈다) */
const instC = (name, list, tints = {}, o = {}, cell = 48, fine = false) => { const by = {}, out = []; for (const t of list) { const k = Math.floor(t[0] / cell) + ',' + Math.floor(t[2] / cell); (by[k] = by[k] || []).push(t); }
  for (const k in by) { const m = artInst(scene, name, by[k], tints, o); if (!m) continue; m.frustumCulled = true; m.computeBoundingSphere(); out.push(m); if (fine) FINE.push(m); } return out; };
/* 뿌리기(kit scatter 와 같되 칸마다 나눠 묶는다) */
const sprinkle = ({ area, n, names, avoid = null, scale = [0.8, 1.25], tints = {}, y = 0, shadow = true, minGap = 0, fine = false }) => { const by = {}, put = []; let tries = 0;
  while (put.length < n && tries++ < n * 12) { const x = area[0] + rndA() * (area[2] - area[0]), z = area[1] + rndA() * (area[3] - area[1]); if (avoid && avoid(x, z)) continue; if (minGap && put.some((p) => Math.abs(p[0] - x) < minGap && Math.abs(p[1] - z) < minGap)) continue;
    const nm = names[Math.floor(rndA() * names.length)]; (by[nm] = by[nm] || []).push([x, y, z, scale[0] + rndA() * (scale[1] - scale[0]), rndA() * 6.28]); put.push([x, z]); }
  for (const nm in by) instC(nm, by[nm], tints, { shadow }, fine ? 96 : 1e4, fine); };

/* 땅: 풀밭 · 강가 모래 · 강 · 골짜기 바닥 */
flat(-240, -240, W + 240, H + 10, 0x6cbf55, 0);
flat(-40, 135.5, W + 40, 141.2, 0xe8d29a, 0.03);
flat(166, 3, 183, 17, 0x8fae5a, 0.03);
flat(-240, 141, W + 240, H + 240, 0x3d8fd0, 0.05);
/* 땅 얼룩: 풀빛 둘 · 야영지 맨땅 · 모래가 풀밭으로 번진 자리 · 골짜기 어귀 (두께 0.07 짜리 납작한 조각을 땅에 묻어 윗면만 살짝 올린다 — 겹치는 것끼리는 높이를 1cm 넘게 달리한다) */
{ const P = [[], []], put = []; for (let t = 0; t < 2400 && put.length < 190; t++) { const x = 4 + rndA() * 188, z = 4 + rndA() * 130, r = 1 + rndA() * 1.4; if ((x > 163 && z < 18) || nearCreek(x, z, 4.6 + r) || dist(x, z, 24, 132.5) < 8.5 || put.some((p) => dist(x, z, p[0], p[1]) < r + p[2] + 0.2)) continue; put.push([x, z, r]); P[put.length % 2].push([x, -0.058, z, [r, 1, r * (0.7 + rndA() * 0.5)], rndA() * 6.28]); }
  artInst(scene, 'hpatch', P[0], { c: 0x66b650 }, { shadow: false }); artInst(scene, 'hpatch', P[1], { c: 0x5aa94a }, { shadow: false });
  artInst(scene, 'hpatch', [[24.2, -0.056, 131.5, [7.2, 1, 5], 0.4], [14, -0.02, 137.6, [2, 1, 1.7], 0.6]], { c: 0xb89e70 }, { shadow: false });
  const S1 = [], S2 = [], S3 = [], V = [], sand = (x, z) => !nearCreek(x, z, 3.8);
  for (let x = -38; x < 238; x += 2.6 + rndA() * 1.6) { const z = 135.2 + rndA() * 0.9, sx = 1.5 + rndA() * 1.1, sz = 0.8 + rndA() * 0.8, ry = (rndA() - 0.5) * 0.8; if (sand(x, z)) S1.push([x, S1.length % 2 ? -0.028 : -0.016, z, [sx, 1, sz], ry]); }
  for (let i = 0; i < 30; i++) { const x = -20 + rndA() * 240, z = 135.7 + rndA() * 0.8, sx = 0.7 + rndA() * 0.7, sz = 0.4 + rndA() * 0.3, ry = (rndA() - 0.5) * 0.6; if (sand(x, z)) S2.push([x, -0.004, z, [sx, 1, sz], ry]); }
  for (let i = 0; i < 64; i++) { const x = -20 + rndA() * 240, z = 137 + rndA() * 3.6, sx = 0.3 + rndA() * 0.4, sz = 0.25 + rndA() * 0.3, ry = rndA() * 6.28; if (sand(x, z)) S3.push([x, 0.008, z, [sx, 1, sz], ry]); }
  for (let x = 167.4; x < 183; x += 2.4) V.push([x + rndA(), -0.02, 16.7 + rndA() * 0.9, [1.4 + rndA() * 0.8, 1, 0.9 + rndA() * 0.6], (rndA() - 0.5) * 0.8]);
  artInst(scene, 'hpatch', S1, { c: 0xe8d29a }, { shadow: false }); artInst(scene, 'hpatch', S2, { c: 0x6cbf55 }, { shadow: false }); artInst(scene, 'hpatch', S3, { c: 0xd8c08a }, { shadow: false }); artInst(scene, 'hpatch', V, { c: 0x8fae5a }, { shadow: false }); }
/* 개울 · 여울 징검돌 — 개울은 곧게 비스듬한 줄(creekX)이라 기울인 띠(모래 둑 · 물 · 여울 · 물)로 그린다. 물 = |x − creekX| < 2.6, 여울(FORD)은 밝고 얕게 */
{ const ang = Math.atan(0.085), k = Math.cos(ang), strip = (z0, z1, hw, y, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(hw * 2 * k, 0.1, (z1 - z0) / k), mat); m.position.set(creekX((z0 + z1) / 2), y - 0.05, (z0 + z1) / 2); m.rotation.y = ang; m.receiveShadow = true; scene.add(m); };
  const water = new THREE.MeshStandardMaterial({ color: 0x3a8ad8, roughness: 0.25, metalness: 0.15, flatShading: true });
  strip(22.6, 141, 3.6, 0.03, M(0xd8c08a)); strip(24, FORD[0], 2.6, 0.045, water); strip(FORD[0], FORD[1], 3.3, 0.04, M(0x5ea9cc, { roughness: 0.35 })); strip(FORD[1], 141, 2.6, 0.045, water);
  const ST = []; for (let k = 0; k < 16; k++) { const z = FORD[0] + 1 + (k % 4) * 3 + rndA(), x = creekX(z) - 2.4 + Math.floor(k / 4) * 1.6 + rndA() * 0.5; ST.push([x, 0, z, [0.62 + rndA() * 0.12, 0.5, 0.6], k]); } artInst(scene, 'rock_flat', ST);
  /* 여울 바닥 자갈 · 물과 만나는 두 끝의 자갈 띠 */
  const GV = []; for (let k = 0; k < 46; k++) { const edge = k < 20, z = edge ? (k % 2 ? FORD[0] : FORD[1]) + (rndA() - 0.5) * 0.9 : FORD[0] + 0.6 + rndA() * (FORD[1] - FORD[0] - 1.2); GV.push([creekX(z) + (rndA() - 0.5) * 6.2, 0, z, edge ? 0.3 + rndA() * 0.25 : 0.14 + rndA() * 0.16, rndA() * 6.28]); } artInst(scene, 'rock_a', GV, {}, { shadow: false });
  /* 둑: 물가 돌 · 갈대 · 풀섶 */
  const BR = [], RD = [], GR = []; for (let z = 25.5; z < 139; z += 1.6 + rndA() * 2.2) { if (z > FORD[0] - 1 && z < FORD[1] + 1) continue; const s = rndA() < 0.5 ? -1 : 1, x = creekX(z) + s * (2.75 + rndA() * 0.6), r = rndA();
    if (r < 0.45) BR.push([x, 0, z, 0.35 + rndA() * 0.4, rndA() * 6.28]); else if (r < 0.7) for (let j = 0; j < 3; j++) RD.push([x + s * rndA() * 0.5, 0, z + (rndA() - 0.5) * 1.4, 0.55 + rndA() * 0.3, rndA() * 6.28]); else GR.push([x + s * 0.4, 0, z, 1.4 + rndA() * 0.7, rndA() * 6.28]); }
  artInst(scene, 'rock_a', BR); artInst(scene, 'hreed', RD, {}, { shadow: false }); FINE.push(artInst(scene, 'htuft', GR, {}, { shadow: false })); }
/* 강 물결 */
const riverG = new THREE.PlaneGeometry(W + 300, 40, 70, 10); riverG.rotateX(-Math.PI / 2);
const river = new THREE.Mesh(riverG, new THREE.MeshStandardMaterial({ color: 0x3a8ad8, roughness: 0.25, metalness: 0.15, flatShading: true })); river.position.set(W / 2, 0.02, 161); river.receiveShadow = true; scene.add(river);
const riverBase = riverG.attributes.position.array.slice();
flat(-240, 181, W + 240, 420, 0x5aa04a, 0.3);
/* 판 밖 세 겹: 강 건너 들과 떼 · 언덕 · 먼 산 능선 두 겹 */
{ const o = new THREE.Object3D(), put = (im, i, x, y, z, sx, sy, sz, ry = 0) => { o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(0, ry, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); };
  const lam = (c, fog = true) => new THREE.MeshLambertMaterial({ color: c, flatShading: true, fog });
  const HL = []; for (let i = 0; i < 34; i++) { const k = i % 4; let x, z; if (k === 0) { x = -30 - rndA() * 90; z = rndA() * 170; } else if (k === 1) { x = rndA() * 220; z = -40 - rndA() * 80; } else if (k === 2) { x = W + 20 + rndA() * 90; z = rndA() * 170; } else { x = -60 + rndA() * 320; z = 200 + rndA() * 90; } HL.push([x, -1, z, [20 + rndA() * 26, (5 + rndA() * 10) / 0.56, 20 + rndA() * 26], rndA() * 6.28]); }
  artInst(scene, 'hill', HL, { c: 0x62b04e }, { shadow: false });
  const ridgeGeo = new THREE.ConeGeometry(1, 1, 5); ridgeGeo.translate(0, 0.5, 0);
  for (const [c, r0, n, h0] of [[0x7f95b8, 225, 24, 30], [0xa9b8d2, 268, 18, 52]]) { const im = new THREE.InstancedMesh(ridgeGeo, lam(c, false), n); for (let i = 0; i < n; i++) { const a = -2.9 + (i / (n - 1)) * 4.3 + rndA() * 0.06, r = r0 + rndA() * 16; put(im, i, W / 2 + Math.cos(a) * r, -4, H / 2 + Math.sin(a) * r, 46 + rndA() * 30, h0 + rndA() * 30, 40 + rndA() * 20, rndA() * 3); } im.frustumCulled = false; scene.add(im); }
  /* 강 건너 들에 다른 짐승 떼 */
  const FAR = []; for (let i = 0; i < 26; i++) FAR.push([60 + (i % 13) * 3.2 + rndA() * 2 + Math.floor(i / 13) * 70, 0.3, 196 + rndA() * 14, 1.1, rndA() * 6.28]); artInst(scene, 'hdeer_far', FAR, { fur: 0x9a7048 }, { shadow: false }); }
/* 벼랑(SOLID 의 cliff 네모에 맞춰 블렌더에서 통째로 지은 한 덩이 — 뒤로 솟은 산마루·동쪽 높은 마루까지) · 바위 · 막집 */
for (const n of ['cliffs_v', 'cliffs_e', 'cliffs_n']) scene.add(art(n));
function rock([x0, z0, x1, z1, h], i) { const w = x1 - x0, d = z1 - z0, long = d > w, L = Math.max(w, d), Sh = Math.min(w, d), mt = artMat.clone(), P = [];
  /* a = 긴 쪽 자리(0~1) · b = 짧은 쪽 자리 · la·sb = 긴 쪽·짧은 쪽 크기(m) */
  const put = (n, a, b, la, sb, hh, turn) => { const u = (a - 0.5) * L, v = (b - 0.5) * Sh; P.push(fit(own(n, mt), n, (x0 + x1) / 2 + (long ? v : u), (z0 + z1) / 2 + (long ? u : v), long ? sb : la, hh, long ? la : sb, turn)); };
  if (L / Sh > 1.3) { const f = i % 2; put('rock_big', f ? 0.64 : 0.36, 0.5, L * 0.72, Sh * 1.06, h, !!f); put(i % 3 ? 'rock_big' : 'rock_tall', f ? 0.22 : 0.78, f ? 0.42 : 0.58, L * 0.46, Sh * 0.84, h * (i % 3 ? 0.7 : 0.94), !f); }
  else put('rock_big', 0.5, 0.5, L * 1.08, Sh * 1.08, h, i % 2 === 1);
  if (L > 2.6) put('rock_b', i % 2 ? 1 - 0.7 / L : 0.7 / L, 0.5 / Sh, 1.4, 1.0, 0.8, i % 2 === 0);
  put('rock_a', i % 2 ? 0.45 / L : 1 - 0.45 / L, 1 - 0.4 / Sh, 0.9, 0.8, 0.5, i % 2 === 1);
  group([x0, z0, x1, z1], [merge(P, mt)]); }
/* 막집: 나뭇가지를 기대 세우고 가죽을 덮은 집 — 문은 모닥불 쪽 */
/* 2026-11-30: 움집처럼 보인다 → 뼈대가 드러나고 듬성듬성 덮은 막집(makjip2) + 바위 그늘·동굴 어귀 */
const SHELTER = [16.5, 127.4], HUTS = [];
function shelter() { const m = own('rockshelter', artMat.clone()); m.position.set(SHELTER[0], 0, SHELTER[1]); group([12.5, 124.6, 20.5, 129.8], [m]); }
function hut([x0, z0, x1, z1], i) { HUTS.push([(x0 + x1) / 2, (z0 + z1) / 2]); const m = own('makjip2', artMat.clone()); m.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); m.rotation.y = i ? -0.55 : 0.5; m.scale.setScalar(i ? 0.92 : 1); group([x0, z0, x1, z1], [m]); }
{ let ri = 0, hi = 0; for (const s of SOLID) { if (s[5] === 'rock') rock(s, ri++); else if (s[5] === 'hut') hut(s, hi++); else if (s[5] === 'shelter') shelter(); } }
/* 숲: 같은 나무끼리 한데 묶어(그림 한 번씩) 서쪽·북쪽 가장자리와 벼랑 위를 두른다. 키 큰 나무는 놀이판 바깥에만 — 남쪽(카메라 쪽, 강)은 비운다 */
{ const T = {}, kind = () => { const k = rndA(); return k < 0.34 ? 'hpine_a' : k < 0.56 ? 'hpine_b' : k < 0.74 ? 'tree_a' : k < 0.9 ? 'tree_b' : 'tree_a|y'; };
  const band = (n, x0, z0, x1, z1, y, s0, s1, far = '') => { for (let i = 0; i < n; i++) { const k = kind() + far; (T[k] = T[k] || []).push([x0 + rndA() * (x1 - x0), y, z0 + rndA() * (z1 - z0), s0 + rndA() * (s1 - s0), rndA() * 6.28]); } };
  band(66, -14, -6, 4.2, 132, 0, 1.0, 1.5); band(66, -6, -12, 117, 4, 0, 1.0, 1.5);
  band(9, 119.5, 1.2, 149, 6.2, 4.7, 0.8, 1.05); band(5, 152, 1.8, 162.2, 8.6, 5.2, 0.8, 1.1); band(10, 184.6, 2, 212, 14.6, 7.2, 0.8, 1.15); band(30, 194.8, 18.5, 212, 140, 6.2, 0.8, 1.15);
  band(8, 114, -9, 154, -1.5, 7.7, 0.9, 1.3); band(8, 157, -11, 198, -1.8, 11.7, 0.9, 1.3); band(5, 164, -22, 191, -11, 15.7, 1, 1.4);
  band(34, -50, -60, 250, -18, 0, 1.3, 1.9, '~'); band(20, -52, 0, -16, 130, 0, 1.3, 1.9, '~'); band(12, 216, -10, 240, 140, 0, 1.2, 1.7, '~'); band(20, -40, 186, 240, 200, 0.3, 1.2, 1.8, '~');
  for (const k in T) instC(k.replace(/\|y|~/g, ''), T[k], k.includes('|y') ? { leaf: 0x86a84a } : {}, { shadow: !k.endsWith('~') }, k.endsWith('~') ? 1e4 : 64); }
LONE_TREES.forEach(([x, z, r], i) => { const m = own(i % 2 ? 'tree_b' : 'tree_a', artMat.clone(), { leaf: [0x4f9a45, 0x5f9c3e, 0x478f4a][i % 3] }); m.position.set(x, 0, z); m.scale.setScalar(r * (i % 2 ? 0.5 : 0.56)); m.rotation.y = i * 1.7; group([x - 1.6, z - 0.4, x + 1.6, z + 0.4], [m]); });
/* 바람 타는 풀: 풀잎이 눕는 쪽 = 바람이 가는 쪽 */
const windU = { uTime: { value: 0 }, uWind: { value: new THREE.Vector2(-0.7, -0.7) } };
{ const geo = new THREE.CylinderGeometry(0.012, 0.07, 0.9, 3, 1, true); geo.translate(0, 0.45, 0);
  const mat = M(0x8fd66a); mat.onBeforeCompile = (sh) => { sh.uniforms.uTime = windU.uTime; sh.uniforms.uWind = windU.uWind; sh.vertexShader = 'uniform float uTime; uniform vec2 uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    float hh = position.y; vec2 ip = vec2(instanceMatrix[3].x, instanceMatrix[3].z); float sw = 0.55 + 0.3 * sin(uTime * 2.3 + ip.x * 0.31 + ip.y * 0.23);
    transformed.x += uWind.x * hh * hh * sw * 0.9; transformed.z += uWind.y * hh * hh * sw * 0.9;`); };
  const N = 5200, o = new THREE.Object3D(), by = {}; let n = 0; /* 30m 칸마다 한 묶음 — 화면 밖 칸, 멀리(62m 넘게) 떨어진 칸은 그리지 않는다 */
  for (let i = 0; i < N * 3 && n < N; i++) { const x = 6 + rndA() * 186, z = 5 + rndA() * 130; if (x > 163 && z < 18) continue; if (inCreek(x, z) || Math.abs(x - creekX(z)) < 3.4) continue; if (dist(x, z, FIRE[0], FIRE[1]) < 7) continue; o.position.set(x, 0, z); o.scale.set(1, 0.6 + rndA() * 0.9, 1); o.updateMatrix(); const k = Math.floor(x / 30) + ',' + Math.floor(z / 30); (by[k] = by[k] || []).push(o.matrix.clone()); n++; }
  for (const k in by) { const im = new THREE.InstancedMesh(geo, mat, by[k].length); by[k].forEach((mx, i) => im.setMatrixAt(i, mx)); im.computeBoundingSphere(); im.boundingSphere.radius += 1; scene.add(im); const [cx, cz] = k.split(',').map((v) => (+v + 0.5) * 30); GRASS.push({ m: im, x: cx, z: cz }); } }

/* 야영지: 모닥불(돌 두른 장작 + 불꽃) · 연기 · 가죽 걸이 · 장작 · 땅에 펴 말리는 가죽 */
const hearth = art('bonfire'); hearth.position.set(FIRE[0], 0, FIRE[1]); hearth.scale.setScalar(1.25); scene.add(hearth);
const fire = new THREE.Mesh(artGeo('flame', {}, true), artGlowMat); fire.position.set(FIRE[0], 0.12, FIRE[1]); scene.add(fire);
const fireL = new THREE.PointLight(0xff8a3a, 10, 16, 1.6); fireL.position.set(FIRE[0], 1.6, FIRE[1]); scene.add(fireL);
const fireGlow = glowSprite(scene, 'rgba(255,200,120,.9)', 'rgba(255,120,40,0)', 5); fireGlow.position.set(FIRE[0], 1.2, FIRE[1]);
const fire2 = new THREE.Mesh(artGeo('flame', {}, true), artGlowMat); fire2.position.set(SHELTER[0] + 1.25, 0.1, SHELTER[1] + 0.95); fire2.scale.setScalar(0.42); scene.add(fire2);
const fire2Glow = glowSprite(scene, 'rgba(255,200,120,.8)', 'rgba(255,120,40,0)', 2.2); fire2Glow.position.set(SHELTER[0] + 1.25, 0.6, SHELTER[1] + 0.95);
const smoke = []; for (let k = 0; k < 7; k++) { const s = new THREE.Mesh(artGeo('puff'), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, transparent: true, opacity: 0.5, depthWrite: false })); s.userData.k = k / 7; scene.add(s); smoke.push(s); }
{ const r = art('hiderack'); r.position.set(32.75, 0, 134); scene.add(r);
  const w = art('firewood'); w.position.set(21.15, 0, 130.75); w.rotation.y = 0.75; w.scale.setScalar(0.8); scene.add(w);
  const h = art('hide_flat'); h.position.set(36.6, 0, 132.4); h.rotation.y = 0.5; scene.add(h);
  const f = art('flakes'); f.position.set(ANVIL[0] + 0.5, 0.03, ANVIL[1] + 0.9); scene.add(f); }
/* 돌 받침(주먹도끼 만드는 곳) · 몸돌 */
const anvil = fit(art('rock_flat'), 'rock_flat', ANVIL[0], ANVIL[1], 1.9, 0.72, 1.6); scene.add(anvil);
const core = new THREE.Mesh(artGeo('flint'), popMat(0x2a2620)); at(core, ANVIL[0], 0.94, ANVIL[1]); core.castShadow = true; scene.add(core);
const kRing = new THREE.Mesh(new THREE.RingGeometry(0.88, 1, 36), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false })); kRing.rotation.x = -Math.PI / 2; kRing.visible = false; scene.add(kRing);
const kMark = new THREE.Mesh(new THREE.RingGeometry(0.38, 0.5, 36), new THREE.MeshBasicMaterial({ color: 0xffcf4d, transparent: true, opacity: 0.9, depthWrite: false })); kMark.rotation.x = -Math.PI / 2; kMark.position.set(ANVIL[0], 0.75, ANVIL[1]); kMark.visible = false; scene.add(kMark);
const chips = []; { const cg = new THREE.TetrahedronGeometry(0.1), cm = M(0xe2ddd0); cg.scale(1, 0.45, 0.8); for (let k = 0; k < 10; k++) { const c = new THREE.Mesh(cg, cm); c.visible = false; scene.add(c); chips.push({ m: c, t: 9, vx: 0, vy: 0, vz: 0 }); } }
/* 횃불 둘(목표) — 어귀 양쪽 사람이 든다 */
const torchGlows = TORCHMEN.map(([x, z]) => { const g = glowSprite(scene, 'rgba(255,230,160,.95)', 'rgba(255,150,50,0)', 6); g.position.set(x + 0.5, 2.9, z + 0.25); return g; });
const goalPos = new THREE.Vector3(MOUTH[0], 2.4, MOUTH[1]);
/* 불이 꺼진 밤 — 어둠 속 짐승 눈 */
const eyes = new THREE.Group(); for (const [x, z] of [[17, 125], [31, 124.5], [14, 130.5]]) for (const s of [-0.18, 0.18]) eyes.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.06), new THREE.MeshBasicMaterial({ color: 0xffe27a, fog: false })), x + s, 0.9, z)); eyes.visible = false; scene.add(eyes);

/* 사람 — 가죽옷(맨팔·맨다리), 헝클어진 머리 */
const SKIN = 0xf0c48e, PALEO = { hat: 'wild', style: 'hide', skin: SKIN };
const pMesh = person({ shirt: 0xb57a45, pants: 0x7a5230, ...PALEO });
const pRing = new THREE.Mesh(new THREE.RingGeometry(0.66, 0.84, 28), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false })); pRing.rotation.x = -Math.PI / 2; scene.add(pRing);
const comps = [0, 1].map((i) => ({ i, mesh: person({ shirt: i ? 0x8e6a44 : 0xa36e3a, pants: 0x6a4a2a, ...PALEO, spear: true, hairC: i ? 0x4a3020 : 0x2b2118 }), x: 0, z: 0, tx: 0, tz: 0, state: 'follow', dir: 0, slow: false, moving: false }));
const torchmen = TORCHMEN.map(([x, z], i) => { const m = person({ shirt: 0x9a6a3e, pants: 0x6a4a2a, ...PALEO, torch: true }); m.position.set(x, 0, z); m.rotation.y = i ? -0.5 : 0.5; return { mesh: m, x, z, hx: x, hz: z }; });
/* ───── 무리(2026-11-19 준호: 「각기 다른 사람들이 움직이고 자기 일을 하게」) — 야영지의 여섯. 저마다 제 일을 하고, 그 일이 내 사냥과 이어진다.
   불지기 할머니(내가 한 번 넣은 불을 이어 지킨다) · 돌 깨는 이(돌멩이를 건넨다) · 열매 따는 둘(한낮에 먹을 것 하나) · 가죽 다듬는 이 · 아이 둘(배웅) ───── */
const mk = (o, sc) => { const m = person({ pants: 0x6a4a2a, ...PALEO, ...o }); m.rotation.order = 'YXZ'; if (sc) m.scale.setScalar(sc); return m; };
const band = [
  { k: 'keeper', mesh: mk({ shirt: 0x8a6240, hairC: 0xc9c4bc }), sp: 1.5, route: [[25.9, 131.3, 6, 1], [21.6, 126.8, 1.6, 0]] },
  { k: 'knap', mesh: mk({ shirt: 0x9a6c3c, hairC: 0x2b2118 }), sp: 0, route: [[15.7, 138.9, 99, 1]], face: [ANVIL[0], ANVIL[1]] },
  { k: 'gather', mesh: mk({ shirt: 0xa87a4a, hairC: 0x3a2618 }), sp: 2.1, route: [[27.6, 132.4, 2, 0], [12.5, 113, 4.5, 1]] },
  { k: 'gather', mesh: mk({ shirt: 0x94683c, hairC: 0x4a3020 }), sp: 2.0, route: [[30.4, 132.2, 2.6, 0], [41, 123.5, 4.2, 1], [48, 128, 3, 1]] },
  { k: 'scrape', mesh: mk({ shirt: 0xb0804c, hairC: 0x2b2118 }), sp: 0, route: [[33.9, 135.3, 99, 1]], face: [32.75, 134] },
  { k: 'kid', mesh: mk({ shirt: 0xb98a52, hairC: 0x2b2118 }, 0.6), ph: 0 },
  { k: 'kid', mesh: mk({ shirt: 0xa5743e, hairC: 0x4a3020 }, 0.56), ph: -0.9 },
];
const tmark = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.95, 28), new THREE.MeshBasicMaterial({ color: 0xffcf4d, transparent: true, opacity: 0.8, depthWrite: false })); tmark.rotation.x = -Math.PI / 2; tmark.visible = false; scene.add(tmark);

/* 사슴 · 늑대 — 블렌더 모델을 조각(몸통 · 목 · 다리 넷)으로 받아 예전처럼 다리를 흔들고 목을 숙인다.
   모델은 머리가 +z, 떼의 셈은 머리가 +x 라서 조각마다 반의반 바퀴 돌려 제 돌림 중심에 붙인다 */
function beast(pre, tints, neck) { const g = new THREE.Group(), u = { legs: [] };
  const part = (names) => { const P = new THREE.Group(), m = own(names, artMat, tints), pv = ART[names[0]].pivot; m.rotation.y = Math.PI / 2; P.position.set(pv.z, pv.y, -pv.x); P.add(m); g.add(P); return P; };
  part([pre + '_body']); if (neck) u.neck = part(neck);
  for (const n of ['legFL', 'legFR', 'legBL', 'legBR']) u.legs.push(part([pre + '_' + n]));
  g.userData = u; scene.add(g); return g; }
function deerMesh(stag, i) { const g = beast('hdeer', { fur: [0xc58a4a, 0xb67c40, 0xcf9656][i % 3] }, stag ? ['hdeer_neck', 'hdeer_antler'] : ['hdeer_neck']); g.scale.setScalar(stag ? 1.06 : 0.9 + (i % 3) * 0.04); return g; }
function wolfMesh() { const g = beast('hwolf', {}); g.scale.setScalar(1.15); g.visible = false; return g; }
for (let i = 0; i < 20312; i++) rnd(); /* 예전에 꾸밈(땅 얼룩·개울 돌·언덕·숲·풀)에 쓰던 만큼 흘려보낸다 — 떼·늑대의 운이 예전과 똑같게 */
const deer = Array.from({ length: NDEER }, (_, i) => ({ i, mesh: deerMesh(i % 4 === 0, i), x: 0, z: 0, vx: 0, vz: 0, dir: 0, alarm: 0, panic: 0, pdx: 0, pdz: 0, wander: rnd() * 6.28, inside: false, lost: false, free: 0, oa: (i / NDEER) * 6.28, or: 0.8 + (i % 3) * 0.95, head: 0, phase: rnd() * 6 }));
const wolves = [0, 1].map((i) => ({ i, mesh: wolfMesh(), x: WOLF_FROM[i][0], z: WOLF_FROM[i][1], state: 'off', t: 0, dir: 0, hits: 0, ang: 0, phase: 0, vx: 0, vz: 0 }));
/* 줍는 것: 돌멩이 · 나뭇가지 · 열매 덤불 · 뿌리 */
const stoneGeo = artGeo('pebble'), stoneMat = popMat(0x3a3830);
const flying = new THREE.Mesh(stoneGeo, stoneMat); flying.visible = false; scene.add(flying);
const stickGeo = artGeo('branch'), stickMat = popMat(0x2a1808);
const berryMat = popMat(0x501018);
const bushes = BUSHES.map(([x, z], i) => { const g = new THREE.Group(), b = new THREE.Mesh(artGeo('hberries'), berryMat); b.castShadow = true; g.add(art('hbush', { leaf: 0x3e9a4c }), b); g.position.set(x, 0, z); g.rotation.y = i * 1.1; scene.add(g); return { x, z, g, b, on: true }; });
const roots = ROOTS.map(([x, z], i) => { const g = art('rootplant'); g.position.set(x, 0, z); g.rotation.y = i * 2; g.scale.setScalar(1.3); scene.add(g); return { x, z, g, on: true }; });
/* 풀섶 · 꽃 · 돌 · 덤불 · 갈대 — 뿌리기(줍는 것·횃불·모닥불·막는 것·개울·날마다의 발자국 길 둘레는 비운다 — 놀이에 쓰이는 것을 가리지 않게) */
{ const KEEP = [[FIRE[0], FIRE[1], 5.5], [START[0], START[1], 2.6], [ANVIL[0], ANVIL[1], 2.4], [32.75, 134, 2.4], [36.6, 132.4, 1.8], ...TORCHMEN.map(([x, z]) => [x, z, 2.2]), ...STONES0.map(([x, z]) => [x, z, 1.2]), ...STICKS0.map(([x, z]) => [x, z, 1.3]), ...BUSHES.map(([x, z]) => [x, z, 2.4]), ...ROOTS.map(([x, z]) => [x, z, 1.8])];
  const trail = new Uint8Array(W * H); /* 발자국 길(layPrints 와 같은 굽은 줄) 둘레 1m 칸 */
  for (const h of HERD_AT) { const a = [34, 122], n = Math.min(78, Math.floor(dist(a[0], a[1], h[0], h[1]) / 1.7)); for (let i = 1; i < n; i++) { const t = i / n, x = lerp(a[0], h[0], t) + Math.sin(t * Math.PI) * 9 * (h[0] > 40 ? 1 : -1), z = lerp(a[1], h[1], t); for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) { const gx = Math.floor(x) + dx, gz = Math.floor(z) + dz; if (gx >= 0 && gx < W && gz >= 0 && gz < H) trail[gz * W + gx] = 1; } } }
  const busy = (x, z, pad = 0.6) => SOLID.some((s) => inRect(x, z, s, pad)) || KEEP.some(([a, b, r]) => dist(x, z, a, b) < r) || nearCreek(x, z) || (x >= 0 && z >= 0 && trail[Math.floor(z) * W + Math.floor(x)] === 1);
  sprinkle({ fine: true, area: [5, 5, 193, 135], n: 340, names: ['htuft'], avoid: (x, z) => busy(x, z) || (x > 163 && z < 18), scale: [1.3, 2.3], shadow: false });
  const F = { 0xffd84a: [], 0xfff4e8: [], 0xe87a9a: [] }, fn = Object.keys(F);
  for (let c = 0; c < 28; c++) { const cx = 7 + rndA() * 184, cz = 7 + rndA() * 126; for (let k = 0; k < 6; k++) { const x = cx + (rndA() - 0.5) * 4.4, z = cz + (rndA() - 0.5) * 3.6; if (!busy(x, z)) F[fn[c % 3]].push([x, 0, z, 1.5 + rndA() * 0.9, rndA() * 6.28]); } }
  for (const n of fn) instC('hflower', F[n], { c: +n }, { shadow: false }, 96, true);
  sprinkle({ area: [6, 6, 192, 134], n: 50, names: ['rock_a'], avoid: (x, z) => busy(x, z, 1.2), scale: [0.3, 0.7] });
  sprinkle({ area: [-30, 141, 230, 144.6], n: 30, names: ['rock_b', 'rock_flat', 'rock_a'], avoid: (x) => Math.abs(x - creekX(141)) < 4 || Math.abs(x - 62) < 8, scale: [0.7, 1.4], minGap: 2.6 }); /* 62 = 여울 물고기 자리(FX) — 고리를 가리지 않게 */
  const R = []; for (let c = 0; c < 24; c++) { const cx = -30 + rndA() * 260, cz = 141.6 + rndA() * 1.6; for (let k = 0; k < 3; k++) R.push([cx + (rndA() - 0.5) * 1.8, 0, cz + (rndA() - 0.5), 0.6 + rndA() * 0.3, rndA() * 6.28]); } artInst(scene, 'hreed', R, {}, { shadow: false });
  sprinkle({ area: [-2, 4, 5.1, 132], n: 26, names: ['bush', 'bush', 'stump'], tints: { leaf: 0x3f7f3e }, scale: [0.9, 1.5] }); sprinkle({ area: [5, -1, 117, 5.3], n: 26, names: ['bush', 'bush', 'stump'], tints: { leaf: 0x3f7f3e }, scale: [0.9, 1.5] });
  artInst(scene, 'log', [[3.2, 0, 116.4, 1, 0.5], [22, 0, 3.4, 1.1, 1.2], [1.6, 0, 74, 0.9, 2.4], [70, 0, 2.8, 1, 0.3], [2.4, 0, 40, 1, 1.9]]);
  artInst(scene, 'bush', [[165.7, 7.25, 4.2, 1.1, 0], [165.8, 7.25, 9.6, 0.9, 2], [165.6, 7.25, 13.8, 1.2, 4], [169.4, 8.25, 1.3, 1, 1], [174.6, 8.25, 1.2, 1.2, 3], [179.8, 8.25, 1.4, 0.9, 5], [190, 7.25, 15, 1.2, 1], [196.5, 6.25, 44, 1.1, 2], [197, 6.25, 92, 1.2, 4], [196.2, 6.25, 128, 1, 1], [156, 5.25, 9.2, 1.2, 3], [126, 4.75, 6, 1, 2], [141, 4.75, 6.2, 1.1, 5]], { leaf: 0x4a8a40 });
  /* 골짜기 안: 벽 밑에 굴러떨어진 돌 · 풀섶 */
  artInst(scene, 'rock_a', [[168.3, 0, 5.6, 0.9, 0], [168.2, 0, 11.4, 0.6, 2], [181.8, 0, 7.2, 0.8, 4], [181.7, 0, 12.6, 0.6, 1], [172, 0, 3.7, 0.8, 3], [178.4, 0, 3.6, 0.6, 5], [175.2, 0, 3.5, 0.5, 2]]); artInst(scene, 'rock_b', [[170, 0, 3.8, 0.7, 1], [180.8, 0, 4, 0.6, 3]]);
  sprinkle({ fine: true, area: [168.6, 4.4, 181.4, 13], n: 16, names: ['htuft'], scale: [1.3, 2.2], y: 0.03, shadow: false });
  /* 벼랑 위 풀섶 */
  for (const [x0, z0, x1, z1, y, n] of [[184.4, 2, 212, 14.8, 7.27, 12], [194.6, 18, 212, 140, 6.27, 26], [151.8, 1.6, 162.6, 8.8, 5.27, 8], [119.5, 1.2, 149, 6.4, 4.77, 12]]) sprinkle({ fine: true, area: [x0, z0, x1, z1], n, names: ['htuft'], scale: [1.3, 2.2], y, shadow: false }); }

/* ───── 소리 ───── */
const SFX = {
  beat: (v) => { tone(62, 40, 0.12, 'sine', v); tone(54, 36, 0.14, 'sine', v * 0.8, 0.16); },
  pick: () => tone(660, 990, 0.12, 'triangle', 0.16),
  done: () => { tone(523, 523, 0.14, 'triangle', 0.16); tone(784, 784, 0.22, 'triangle', 0.16, 0.14); },
  clack: () => { noise(0.07, 0.6, 2600); noise(0.05, 0.35, 1900, 0.06); },
  thud: () => { noise(0.1, 0.4, 260); },
  tick: () => tone(1400, 1400, 0.04, 'square', 0.03),
  shout: () => { tone(320, 420, 0.18, 'sawtooth', 0.14); tone(420, 300, 0.32, 'sawtooth', 0.12, 0.18); },
  hey: () => tone(440, 560, 0.16, 'triangle', 0.1),
  snort: () => { noise(0.12, 0.35, 500); noise(0.1, 0.25, 700, 0.18); },
  hooves: () => { for (let i = 0; i < 6; i++) noise(0.04, 0.18, 400 + (i % 2) * 120, i * 0.08); },
  howl: () => { tone(380, 620, 0.7, 'sine', 0.12); tone(620, 420, 1.0, 'sine', 0.1, 0.7); },
  yelp: () => { tone(900, 500, 0.18, 'sawtooth', 0.1); },
  crack: () => { for (let i = 0; i < 5; i++) noise(0.06, 0.25, 1500 + i * 300, i * 0.07); },
  win: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.5, 'triangle', 0.16, i * 0.16)); },
  dusk: () => { tone(330, 220, 1.2, 'sine', 0.14); tone(262, 175, 1.4, 'sine', 0.1, 0.4); },
  growl: () => { tone(72, 50, 1.3, 'sawtooth', 0.06); noise(1.0, 0.1, 160, 0.05); },
  drop: () => tone(330, 210, 0.2, 'triangle', 0.1),
  card: () => tone(520, 800, 0.1, 'triangle', 0.12),
  buzz: () => { for (let i = 0; i < 6; i++) tone(200 + i * 9, 236, 0.12, 'sawtooth', 0.035, i * 0.09); },
  pop: (v) => noise(0.025 + Math.random() * 0.03, v, 1800 + Math.random() * 2200),
  morning: () => { [392, 523, 659].forEach((f, i) => tone(f, f, 0.45, 'triangle', 0.1, i * 0.18)); },
};

/* ───── 막힘 · 떼 ───── */
function blockedAt(x, z) {
  if (x < BX[0] || x > BX[1] || z < BZ[0] || z > BZ[1]) return true;
  for (const s of SOLID) if (inRect(x, z, s, 0.8)) return true;
  for (const c of comps) if (c.state === 'stand' && dist(x, z, c.x, c.z) < 3.4) return true;
  for (const t of torchmen) if (dist(x, z, t.x, t.z) < 3.4) return true;
  return false;
}
function sideCount(cx, cz, fx, fz, s) { const lx = -fz * s, lz = fx * s; let n = 0; for (const f of [1, 5, 9, 13]) for (const l of [3.5, 6, 8.5]) if (blockedAt(cx + fx * f + lx * l, cz + fz * f + lz * l)) n++; return n; }
function aheadBlocked(x, z, fx, fz) { for (const f of [2.5, 4, 5.5]) if (blockedAt(x + fx * f, z + fz * f)) return true; return false; }
function smells(o) { const dx = o.x - S.px, dz = o.z - S.pz, dd = Math.hypot(dx, dz); return dd < 22 && dd > 0.1 && (dx * S.wind[0] + dz * S.wind[1]) / dd > 0.62; }
const insideSolid = (x, z) => SOLID.some((s) => inRect(x, z, s));
function safeMove(x0, z0, nx, nz, r, bx = 0) { let [x, z] = collideRects(SOLID, nx, nz, r); x = clamp(x, BX[0] + bx, BX[1] - bx); z = clamp(z, BZ[0] + bx, BZ[1] - bx); return insideSolid(x, z) || !losRects(SOLID, x0, z0, x, z) ? [x0, z0] : [x, z]; } /* 바위 속으로는 절대 들어가지 않는다 */
function moveBody(o, nx, nz, r) { [o.x, o.z] = safeMove(o.x, o.z, nx, nz, r); }
function scatter() {
  S.nerve = 0.2; S.scatters++; S.scatT = 3.6; SFX.hooves(); SFX.snort();
  const fl = deer.filter((d) => !d.inside && !d.lost);
  for (const d of fl) { const a = Math.atan2(d.z - S.pz, d.x - S.px) + (rnd() - 0.5) * 3.2; d.free = 2.6 + rnd() * 1.4; d.pdx = Math.cos(a); d.pdz = Math.sin(a); }
  /* 흩어지면 한 마리는 숲으로 달아나 돌아오지 않는다 — 남은 사슴이 모자라지 않을 만큼만 */
  if (fl.length > NEED) { fl.sort((a, b) => dist(b.x, b.z, S.px, S.pz) - dist(a.x, a.z, S.px, S.pz)); const far = fl[0]; far.lost = true; far.free = 6; S.lostN++; say('흩어졌다! 한 마리는 숲으로 달아나 버렸다', null, 2.6); }
  else say('흩어졌다! — 다시 모일 때까지 기다리자', null, 2.4);
  const dp = dist(S.px, S.pz, S.hx, S.hz) || 1; for (let k = 0; k < 10; k++) [S.hx, S.hz] = safeMove(S.hx, S.hz, S.hx + (S.hx - S.px) / dp * 0.5, S.hz + (S.hz - S.pz) / dp * 0.5, 1.6, 1.2);
}
/* 떼는 한 덩이로 움직인다(가운데 S.hx·S.hz). 사슴은 그 둘레 제자리를 따라간다. 흩어질 때만 저마다 달린다. */
function stepDeer(dt) {
  const act = HUNT(), run = S.running && HUNT();
  const dp = dist(S.px, S.pz, S.hx, S.hz) || 0.01, sm = act && smells({ x: S.hx, z: S.hz });
  let fx = 0, fz = 0, fear = 0;
  if (act) {
    const R = (run ? 15 : 10) * (sm ? 1.4 : 1);
    if (dp < R) { const w = 1 - dp / R; fx += (S.hx - S.px) / dp * w; fz += (S.hz - S.pz) / dp * w; fear = w * (run ? 2 : 1); }
    for (const w of wolves) if (w.state === 'come' || w.state === 'harass') { const dw = dist(w.x, w.z, S.hx, S.hz) || 0.01; if (dw < 12) { const k = (1 - dw / 12) * 2; fx += (S.hx - w.x) / dw * k; fz += (S.hz - w.z) / dw * k; fear = Math.max(fear, k); } }
  }
  let wx = 0, wz = 0, sp = 0;
  const wet = inCreek(S.hx, S.hz);
  if (fear > 0.01) {
    const l = Math.hypot(fx, fz) || 1; fx /= l; fz /= l;
    S.veerT -= dt; if (S.veerT <= 0) { S.veerT = 0.15;
      const nl = sideCount(S.hx, S.hz, fx, fz, 1), nr = sideCount(S.hx, S.hz, fx, fz, -1);
      if (aheadBlocked(S.hx, S.hz, fx, fz)) S.veer = 1.35 * (nl < nr ? 1 : nl > nr ? -1 : S.herdSide); /* 앞이 막히면 덜 막힌 쪽으로 꺾어 벽을 따라간다 */
      else if (nl && nr) S.veer = 0; else if (nl) S.veer = -0.9; else if (nr) S.veer = 0.9;
      else { S.veer = (S.hx > 138 ? 1.2 : 0.55) * S.herdSide; if (HUNT() && dp < 11) say(S.hx > 138 ? '떼가 옆으로 샌다 — 땅을 눌러 동료를 양옆에 세우자' : '떼가 한쪽으로 슬슬 샌다 — 새는 쪽으로 돌아가 서거나, 땅을 눌러 동료를 세우자', S.hx > 138 ? 'leak' : 'drift', 3.4); } /* 넓은 들에서는 슬슬, 골짜기 앞에서는 크게 샌다 */ /* 양옆이 비면 옆으로 샌다 — 어느 쪽일지는 몇 초마다 바뀐다 */ }
    const cv = Math.cos(S.veer), sv = Math.sin(S.veer); wx = fx * cv - fz * sv; wz = fz * cv + fx * sv;
    sp = run ? lerp(2.6, 6.4, clamp(fear / 2, 0, 1)) : lerp(0.9, 3.3, clamp(fear, 0, 1));
    if (Math.abs(S.veer) > 1.1) sp *= 1.5; /* 옆이 트이면 그쪽으로 내빼듯 빠르게 샌다 — 걸어서는 못 따라간다 */
  } else { S.graze += (rnd() - 0.5) * dt; wx = Math.cos(S.graze); wz = Math.sin(S.graze); sp = 0.15; }
  if (S.kick > 0) { S.kick -= dt; wx = S.kdx; wz = S.kdz; sp = 6; }
  /* 폭주: 정한 쪽으로 내달린다. 곁에서 같이 뛰는 나·서 있는 동료의 반대쪽으로 꺾이고, 막힌 곳 앞에서는 트인 쪽으로 꺾는다 */
  if (S.stamp > 0) { S.stamp -= dt; const hx = Math.cos(S.stA), hz = Math.sin(S.stA); let turn = 0;
    const push = (sx, sz, r, k) => { const dx = sx - S.hx, dz = sz - S.hz, d = Math.hypot(dx, dz); if (d < r) turn -= Math.sign(hx * dz - hz * dx) * k * (1 - d / r); };
    push(S.px, S.pz, 24, run ? 1.25 : 0.6); for (const c of comps) if (c.state === 'stand') push(c.x, c.z, 15, 1.3);
    if (aheadBlocked(S.hx, S.hz, hx, hz) || aheadBlocked(S.hx + hx * 5, S.hz + hz * 5, hx, hz)) { const nl = sideCount(S.hx, S.hz, hx, hz, 1), nr = sideCount(S.hx, S.hz, hx, hz, -1); turn += (nl <= nr ? 1 : -1) * 2.6; }
    S.stA += turn * dt; wx = Math.cos(S.stA); wz = Math.sin(S.stA); sp = 5.2; fear = 2;
    S.dustT -= dt; if (S.dustT <= 0) { S.dustT = 0.22; ring(S.hx - wx * 2, S.hz - wz * 2, 4.5, 0xe2cfa0); if (rnd() < 0.5) SFX.hooves(); }
    S.shake = 1;
    if (S.stamp <= 0) { S.scatT = 1.6; S.nerve = 0.1; if (HUNT()) say('떼가 멈춰 숨을 고른다 — 다시 천천히', null, 2.6); } }
  S.shake = Math.max(0, S.shake - dt * 1.6);
  let vx = wx * sp, vz = wz * sp;
  if (wet) { vx *= 0.45; vz *= 0.45; }
  /* 울타리: 곁에 선 동료·횃불 든 사람이 떼를 옆으로 밀어 준다(내 쪽으로 되밀지는 않는다) */
  const fence = (cx, cz, r) => { const d = dist(S.hx, S.hz, cx, cz) || 0.01; if (d >= r) return; let ax = (S.hx - cx) / d * (1 - d / r) * 3, az = (S.hz - cz) / d * (1 - d / r) * 3; if (fear > 0.01) { const dd = ax * fx + az * fz; if (dd < 0) { ax -= dd * fx; az -= dd * fz; } } vx += ax; vz += az; };
  for (const c of comps) if (c.state === 'stand') fence(c.x, c.z, 5.5); for (const t of torchmen) fence(t.x, t.z, 5);
  if (S.scatT > 0) { S.scatT -= dt; vx *= 0.2; vz *= 0.2; }
  S.hvx = lerp(S.hvx, vx, Math.min(1, dt * 2.5)); S.hvz = lerp(S.hvz, vz, Math.min(1, dt * 2.5));
  [S.hx, S.hz] = safeMove(S.hx, S.hz, S.hx + S.hvx * dt, S.hz + S.hvz * dt, 1.6, 1.2);
  const hsp = Math.hypot(S.hvx, S.hvz);
  /* 놀람: 뛰어서 다가가면, 바람을 등지고 다가가면 쌓이고 — 쌓이면 흩어진다 */
  if (HUNT() && wet) { if (S.stamp > 0) { S.stamp = 0; scatter(); say('개울에 뛰어들어 흩어졌다!', null, 2.4); } else { S.nerve += dt * 0.55; say('물에서 허둥댄다 — 징검돌 여울로 건너게 몰자', 'wet', 3.4); } }
  if (HUNT() && !(S.stamp > 0)) {
    if (sm) { S.smellT += dt; S.nerve += dt * 0.85 * (run ? 2 : 1) * clamp(1 - dp / 22, 0, 1); if (S.firstSmell < 0) S.firstSmell = dp; }
    if (run && dp < 13) S.nerve += dt * 0.6;
    if (S.nerve >= 1 && S.scatT <= 0) scatter();
    S.nerve = Math.max(0, S.nerve - dt * 0.14);
    if (dp < 30) say('저기, 사슴 떼다! — 바람을 안고 걸어서 다가가자', 'found', 3.2);
    if (dp < 15) say('걸어서 다가가면 조금, 뛰면 멀리 달아난다', 'near1', 3);
    if (S.hx > 142 && S.hz < 60) say('골짜기가 좁아진다 — 바위 줄의 틈은 동료를 세워 막자', 'funnel', 3.6);
    if (S.smellT > 0.8) say('킁— 냄새를 맡았다! 풀이 눕는 쪽이 바람이 가는 쪽 — 바람을 안고 다가가자', 'smell', 3.8);
  }
  /* 사슴 하나하나 */
  for (const d of deer) {
    if (d.inside) { d.wander += (rnd() - 0.5) * dt * 2; const tx = 174.5 + Math.cos(d.wander) * 4, tz = 8 + Math.sin(d.wander) * 3; const dx = tx - d.x, dz = tz - d.z, l = Math.hypot(dx, dz) || 1; d.vx = lerp(d.vx, dx / l * Math.min(1.5, l), dt * 2); d.vz = lerp(d.vz, dz / l * Math.min(1.5, l), dt * 2); moveBody(d, d.x + d.vx * dt, Math.min(d.z + d.vz * dt, 14.8), 0.5); }
    else if (d.lost) { d.free -= dt; d.vx = d.pdx * 5.5; d.vz = d.pdz * 5.5; d.x += d.vx * dt; d.z += d.vz * dt; if (d.free <= 0 || d.x < 2 || d.x > W - 4 || d.z < 3 || d.z > H - 8) d.mesh.visible = false; }
    else {
      let gx, gz, spd;
      if (d.free > 0) { d.free -= dt; gx = d.x + d.pdx * 4; gz = d.z + d.pdz * 4; spd = 5.2; }
      else { d.oa += dt * 0.15 * (d.i % 2 ? 1 : -1); const r = d.or; gx = S.hx + Math.cos(d.oa) * r; gz = S.hz + Math.sin(d.oa) * r; spd = hsp + 2.4;
        if (!losRects(SOLID, d.x, d.z, gx, gz) && S.hz < VALLEY[3] + 1) { gx = MOUTH[0]; gz = MOUTH[1] + 1; } /* 떼가 골짜기로 들어갔으면 바위를 돌아 어귀로 */ }
      const dx = gx - d.x, dz = gz - d.z, l = Math.hypot(dx, dz), s = l > 0.05 ? Math.min(spd, l * 2.5) : 0;
      d.vx = lerp(d.vx, l > 0.05 ? dx / l * s : 0, Math.min(1, dt * 5)); d.vz = lerp(d.vz, l > 0.05 ? dz / l * s : 0, Math.min(1, dt * 5));
      moveBody(d, d.x + d.vx * dt, d.z + d.vz * dt, 0.5);
      if (d.x > VALLEY[0] && d.x < VALLEY[2] && d.z < VALLEY[3] && d.z > VALLEY[1] && act) { d.inside = true; d.free = 0; S.inside++; SFX.hooves(); ring(d.x, d.z, 3, 0xffcf4d); taskPill();
        say(S.inside >= NEED ? '다 들어갔다!' : `들어갔다! ${S.inside}마리 — ${NEED - S.inside}마리 더`, null, 1.8); }
    }
    d.alarm = d.free > 0 ? 1 : fear;
  }
  for (const d of deer) {
    const sp = Math.hypot(d.vx, d.vz), m = d.mesh, u = m.userData; m.position.set(d.x, 0, d.z);
    if (sp > 0.15) { const a = Math.atan2(d.vz, d.vx); let da = a - d.dir; da = Math.atan2(Math.sin(da), Math.cos(da)); d.dir += clamp(da, -dt * 6, dt * 6); }
    m.rotation.y = -d.dir; d.phase += dt * (3 + sp * 3.2); const s = Math.sin(d.phase) * Math.min(1, sp / 1.5) * 0.8;
    u.legs[0].rotation.z = s; u.legs[3].rotation.z = s; u.legs[1].rotation.z = -s; u.legs[2].rotation.z = -s;
    const alert = d.alarm > 0.1 || dist(d.x, d.z, S.px, S.pz) < 16; d.head = lerp(d.head, sp > 0.8 || alert ? 0 : 1, dt * 3);
    u.neck.rotation.z = -d.head * 1.25 + (sp > 2.5 ? -0.3 : 0); m.position.y = sp > 3 ? Math.abs(Math.sin(d.phase)) * 0.25 : 0;
  }
}
/* ───── 동료 · 늑대 ───── */
const grid = new Uint8Array(W * H);
for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) { const cx = x + 0.5, cz = z + 0.5; let b = cx < BX[0] || cx > BX[1] || cz < BZ[0] || cz > BZ[1]; for (const s of SOLID) if (inRect(cx, cz, s, 0.6)) b = true; grid[z * W + x] = b ? 1 : 0; }
const findPath = gridPath(grid, W, H);
function steer(c, tx, tz, dt) { /* 막히면 길을 찾아 돌아간다 */
  c.repath = (c.repath || 0) - dt;
  if (losRects(SOLID, c.x, c.z, tx, tz)) { c.path = null; return [tx, tz]; }
  if (!c.path || c.repath <= 0) { c.path = findPath(c.x, c.z, tx, tz) || []; c.pi = 0; c.repath = 1; }
  while (c.pi < c.path.length - 1 && dist(c.x, c.z, c.path[c.pi][0], c.path[c.pi][1]) < 0.7) c.pi++;
  return c.path.length ? c.path[c.pi] : [tx, tz];
}
function stepComps(dt) {
  comps.forEach((c, i) => {
    let tx, tz, sp = c.state === 'go' ? (c.slow ? 2.6 : 4.3) : (c.slow ? 2.0 : 3.4);
    if (c.state === 'follow') { const bx = -Math.cos(S.pdir), bz = -Math.sin(S.pdir); tx = S.px + bx * 1.2 + (i ? 1 : -1) * -bz * 2.6; tz = S.pz + bz * 1.2 + (i ? 1 : -1) * bx * 2.6; /* 옆뒤로 따라온다(어깨 너머 시점을 가리지 않게) */ if (dist(c.x, c.z, tx, tz) < 0.8) { tx = c.x; tz = c.z; } if (dist(c.x, c.z, S.px, S.pz) > 6) sp *= 1.3; }
    else { tx = c.tx; tz = c.tz; if (c.state === 'go') { const dd = dist(c.x, c.z, tx, tz); if (dd < (c.best || 99) - 0.3) { c.best = dd; c.stuck = 0; } else c.stuck = (c.stuck || 0) + dt; if (dd < 0.5 || c.stuck > 2.5) { c.state = 'stand'; c.tx = c.x; c.tz = c.z; c.best = 99; ring(c.x, c.z, 2, 0xfff0c0); } } }
    const l0 = dist(c.x, c.z, tx, tz); if (l0 > 0.3) [tx, tz] = steer(c, tx, tz, dt); const dx = tx - c.x, dz = tz - c.z, l = Math.hypot(dx, dz); c.moving = l0 > 0.3 && c.state !== 'stand';
    if (c.moving && l > 0.01) { const st = Math.min(l, sp * dt); moveBody(c, c.x + dx / l * st, c.z + dz / l * st, 0.42); c.dir = Math.atan2(dz, dx); }
    else if (c.state === 'stand') { const h = deer.filter((d) => !d.inside); if (h.length) { let cx = 0, cz = 0; for (const d of h) { cx += d.x; cz += d.z; } c.dir = lerp(c.dir, Math.atan2(cz / h.length - c.z, cx / h.length - c.x), dt * 2); } }
    const m = c.mesh, u = m.userData; m.position.set(c.x, 0, c.z); m.rotation.y = -c.dir + Math.PI / 2; walkAnim(m, S.t * (c.slow ? 7 : 10) + i, c.moving, c.slow ? 1 : 0);
    const wall = c.state === 'stand' ? 1 : 0; u.armL.rotation.z = lerp(u.armL.rotation.z, -wall * 1.2, dt * 6); u.armR.rotation.z = lerp(u.armR.rotation.z, wall * 1.2, dt * 6); m.rotation.z = c.slow && c.moving ? Math.sin(S.t * 7) * 0.08 : 0;
  });
}
function stepWolves(dt) {
  const due = [DAY * 0.5, DAY * 0.62];
  wolves.forEach((w, i) => {
    if (i === 1 && S.day < 3) return;
    w.t += dt;
    if (w.state === 'off' && (S.t > due[i] || (i === 0 && S.stampDone && S.stamp <= 0)) && S.mode === 'play') { w.state = 'come'; w.mesh.visible = true; SFX.howl(); say('아우— 늑대다! 늑대를 눌러 돌을 던지자', null, 3.4); }
    if (w.state === 'off' || w.state === 'gone2') { w.mesh.visible = w.state !== 'off' && w.state !== 'gone2' ? w.mesh.visible : false; return; }
    const herd = deer.filter((d) => !d.inside && !d.lost); let tx = w.x, tz = w.z, sp = 0;
    if (w.state === 'come' || w.state === 'harass') {
      if (!herd.length) { w.state = 'flee'; return; }
      let cx = 0, cz = 0; for (const d of herd) { cx += d.x; cz += d.z; } cx /= herd.length; cz /= herd.length;
      const dc = dist(w.x, w.z, cx, cz);
      if (w.state === 'come') { tx = cx; tz = cz; sp = 5.2; if (dc < 9) { w.state = 'harass'; w.ang = Math.atan2(w.z - cz, w.x - cx); } }
      else { w.ang += dt * 0.55 * (i ? -1 : 1); tx = cx + Math.cos(w.ang) * 6.5; tz = cz + Math.sin(w.ang) * 6.5; sp = 4.6; if (S.mode === 'play') S.nerve += dt * 0.12; }
      if (dist(w.x, w.z, S.px, S.pz) < 3.5) { tx = w.x + (w.x - S.px); tz = w.z + (w.z - S.pz); sp = 4.8; }
    } else if (w.state === 'flee') { tx = WOLF_FROM[i][0] - 8; tz = WOLF_FROM[i][1]; sp = 7; if (dist(w.x, w.z, tx, tz) < 2 || w.t > 6) { w.state = w.hits >= 2 ? 'gone2' : 'gone'; w.t = 0; w.mesh.visible = false; } }
    else if (w.state === 'gone') { if (w.t > 34) { w.state = 'come'; w.x = WOLF_FROM[i][0]; w.z = WOLF_FROM[i][1]; w.mesh.visible = true; SFX.howl(); say('늑대가 다시 왔다!', null, 2); } return; }
    const dx = tx - w.x, dz = tz - w.z, l = Math.hypot(dx, dz); w.vx = 0; w.vz = 0;
    if (l > 0.2) { const st = Math.min(l, sp * dt); w.vx = dx / l * sp; w.vz = dz / l * sp; w.x += dx / l * st; w.z += dz / l * st; [w.x, w.z] = collideRects(SOLID, w.x, w.z, 0.5); let da = Math.atan2(dz, dx) - w.dir; da = Math.atan2(Math.sin(da), Math.cos(da)); w.dir += clamp(da, -dt * 7, dt * 7); }
    const m = w.mesh, u = m.userData; m.position.set(w.x, 0, w.z); m.rotation.y = -w.dir; w.phase += dt * (4 + sp * 3); const s = Math.sin(w.phase) * (l > 0.2 ? 0.8 : 0); u.legs[0].rotation.z = s; u.legs[3].rotation.z = s; u.legs[1].rotation.z = -s; u.legs[2].rotation.z = -s;
  });
}
/* ───── 해 · 빛 ───── */
const cSkyTop = new THREE.Color(), cSkyLow = new THREE.Color(), tmpC = new THREE.Color();
const SKY = [[0, 0x6aa6e8, 0xffe2b8, 0xfff1d6, 2.2, 1.3], [0.55, 0x6f9ee0, 0xffd29a, 0xffe0b0, 2.0, 1.2], [0.78, 0x6a6aa8, 0xff9a5a, 0xffa060, 1.6, 0.95], [0.92, 0x3a3a78, 0xd8505a, 0xff7040, 0.9, 0.6], [1.0, 0x141a3a, 0x40306a, 0x8a60a0, 0.25, 0.35], [1.2, 0x0a1028, 0x1c2350, 0x6070b0, 0.18, 0.3]];
let skyPaintT = -1;
function lightFor(k) {
  let a = SKY[0], b = SKY[SKY.length - 1]; for (let i = 0; i < SKY.length - 1; i++) if (k >= SKY[i][0] && k <= SKY[i + 1][0]) { a = SKY[i]; b = SKY[i + 1]; break; }
  const t = clamp((k - a[0]) / ((b[0] - a[0]) || 1), 0, 1);
  cSkyTop.set(a[1]).lerp(tmpC.set(b[1]), t); cSkyLow.set(a[2]).lerp(tmpC.set(b[2]), t);
  if (Math.abs(k - skyPaintT) > 0.004) { sky.paint(cSkyTop, cSkyLow); scene.background.copy(cSkyTop); skyPaintT = k; }
  scene.fog.color.copy(cSkyLow); sun.color.set(a[3]).lerp(tmpC.set(b[3]), t); sun.intensity = lerp(a[4], b[4], t); hemi.intensity = lerp(a[5], b[5], t);
  const az = lerp(2.3, 3.0, clamp(k, 0, 1)), el = lerp(1.0, 0.12, clamp(k, 0, 1));
  { const fx = Math.round(S.px / 4) * 4, fz = Math.round(S.pz / 4) * 4; sun.position.set(fx + Math.cos(az) * Math.cos(el) * 70, Math.sin(el) * 70 + 4, fz + Math.sin(az) * Math.cos(el) * 70); sun.target.position.set(fx, 0, fz); }
  sunDisc.position.set(W / 2 + Math.cos(az) * Math.cos(el) * 260, Math.sin(el) * 230 - 10, H / 2 + Math.sin(az) * Math.cos(el) * 260); sunDisc.material.color.copy(sun.color);
  sunDisc.visible = k < 1.0; hemi.groundColor.set(0x5a7a3a).multiplyScalar(lerp(1, 0.4, clamp(k, 0, 1)));
}

/* ═════════════════════ 다섯 날 — 선택 카드판(2026-11-30, 설계 v1 차례 1: 첫째 날) ═════════════════════
   하루의 틀: 새벽 소식 → 아침 카드 → 데려갈 사람 → 낮 손놀이(사이에 갑자기 카드, 열셋 세는 동안) → 남은 해 카드 → 해질녘 카드 → 밤(지켜본다) → 아침 한 줄.
   띠 넷(배·불·몸·호랑이)과 해. 값이 바뀔 때마다 까닭이 띠 옆에 잠깐 뜬다. 호랑이는 숫자가 아니라 그림 다섯 단계.
   손놀이는 예전 몰이의 것(사슴 떼 몰기 · 주먹도끼 깨기)을 그대로 쓰고, 여울 물고기만 새로. 옛 판 = ./archive/ */
const qs = new URLSearchParams(location.search);
const SUN_SEC = 20;        /* 카드를 안 고르고 있으면 해 한 칸이 지는 데 걸리는 초 */
const DAY_SUN = 3;         /* 하루의 해 */
const FOOD_MAX = 20, FIRE_MAX = 10;
const HUNT_HERD = [126, 46], HUNT_START = [115, 52], HUNT_T = 90;
const FX = 62, FZ = 145.6, FISH_T = 60, KNAP_T = 75;

/* ───── 상태 ───── */
const S = { mode: 'title', day: 1, view: 0, yaw: 0, yawT: 0, zoom: 1, camYaw: -Math.PI / 2, t: 0, sun: 0, px: START[0], pz: START[1], pdir: -Math.PI / 2, moving: false, running: false,
  stones: 0, hits: 0, misses: 0, fuel: 0.55, nerve: 0, scatters: 0, inside: 0, smellT: 0, firstSmell: -1, said: {}, sayT: 0,
  next: 0, shoutCD: 0, beatT: 0, stepT: 0, kPhase: 0, kTick: false, wind: WINDS[0], ground: [], herdSide: 1, lastShout: -9, stamp: 0, stA: 0, stampDone: true, dustT: 0, shake: 0,
  hx: HERD_AT[0][0], hz: HERD_AT[0][1], hvx: 0, hvz: 0, veer: 0, veerT: 0, kick: 0, scatT: 0, lostN: 0, graze: 0, kdx: 0, kdz: 0,
  task: null, wt: 0, wLimit: 60, endT: 0, catches: 0, spearCD: 0, axeAt: -1 };
const HUNT = () => S.mode === 'play' && S.task === 'hunt';
const { say, tick: sayTick } = sayLine(S);
const ctl = controls(S, say), keys = ctl.keys;
let stoneMeshes = [];

/* ───── 사람 일곱 ───── */
const PEOPLE = [
  { id: 'me', name: '나', face: '나', who: '무리를 이끄는 사람', good: '무엇이든 보통', weak: '내가 다치면 손놀이가 느려진다', skin: '#e8b884', hair: '#2b2118', fixed: true },
  { id: 'bau', name: '바우', face: '바', who: '몸 큰 사내', good: '몰이·창', weak: '먹는 양이 둘', skin: '#d9a36e', hair: '#2b2118' },
  { id: 'sol', name: '솔', face: '솔', who: '발 빠른 누이', good: '몰이·발자국 읽기', weak: '추위에 약하다', skin: '#efc08e', hair: '#4a3020' },
  { id: 'dori', name: '돌이', face: '돌', who: '손 좋은 사내', good: '돌 깨기', weak: '느리다', skin: '#d8a676', hair: '#2b2118' },
  { id: 'maru', name: '마루 할매', face: '할', who: '가장 오래 산 사람', good: '불 지키기·열매 자리', weak: '멀리 못 간다', skin: '#e2b48a', hair: '#c9c4bc' },
  { id: 'on', name: '온', face: '온', who: '열 살', good: '줍기·나무 오르기', weak: '호랑이가 먼저 노린다', skin: '#f0c48e', hair: '#3a2618' },
  { id: 'byeol', name: '별이', face: '별', who: '젖먹이 업은 어미', good: '가죽 손질', weak: '야영지를 못 떠난다', skin: '#e9b98a', hair: '#2b2118' },
];
const PBY = Object.fromEntries(PEOPLE.map((p) => [p.id, p]));
const MESH = { me: pMesh, bau: comps[0].mesh, sol: comps[1].mesh, dori: band[1].mesh, maru: band[0].mesh, on: band[5].mesh, byeol: band[4].mesh };
for (const k in MESH) MESH[k].rotation.order = 'YXZ';
for (const i of [2, 3, 6]) band[i].mesh.visible = false;  /* 무리는 일곱 — 남는 모델은 쓰지 않는다 */
const nm = (id) => PBY[id].name;
/* 끼니 — 밤마다 사람 수만큼(다친 사람도 먹는다, 바우는 둘) */
const mealNeed = () => PEOPLE.reduce((n, p) => n + (G.st[p.id] === 'gone' ? 0 : p.id === 'bau' ? 2 : 1), 0);
const NUMW = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
const numW = (n) => NUMW[n] || String(n);
const meHurt = () => G.st && G.st.me === 'hurt';
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };

/* 카드에 대한 말(설계 5: 「사람들은 내 선택에 말로 반응한다」) */
const SAY_CARD = {
  hunt: { bau: '드디어 몰이다! 창은 내가 든다.', sol: '발자국은 내가 먼저 읽을게.', dori: '나는 느려서 떼를 놓칠 텐데…', maru: '나는 멀리 못 간다. 불은 내가 지키마.', on: '나도 갈래! …안 돼?', byeol: '피 냄새는 밤에 짐승을 부른다. 조심해.' },
  fish: { bau: '물고기 몇 마리로 일곱이 배가 차겠어?', sol: '물이 차다… 그래도 확실하긴 하지.', dori: '여울 돌 가운데 좋은 돌이 있을지도.', maru: '조개는 모래 밑에 숨는다. 내가 안다.', on: '조개는 내가 제일 잘 주워!', byeol: '오늘은 굶지 않겠네.' },
  knap: { bau: '오늘 굶자고? …돌이가 좋아하겠네.', sol: '돌 깨는 소리 듣다 해 지겠다.', dori: '드디어! 좋은 돌 둘이면 된다.', maru: '연장이 있어야 겨울을 난다. 잘 골랐다.', on: '배고파…', byeol: '도끼가 있으면 가죽도 벗길 수 있어.' },
};
const SAY_LEAD = { hunt: ['bau', 'byeol'], fish: ['bau', 'on'], knap: ['bau', 'dori'] };
const SAY_TEAM = {   /* 얼굴을 누를 때 — [넣을 때, 뺄 때] (말하는 사람:말) */
  hunt: { bau: [['bau', '창은 내가 든다.'], ['sol', '바우를 두고 가자고? 그럼 누가 창을 던져.']], sol: [['sol', '떼가 어디 있는지 내가 먼저 찾을게.'], ['bau', '솔이 없으면 발자국을 누가 읽어.']], dori: [['bau', '돌이는 느린데… 따라오겠어?'], ['dori', '그럼 나는 돌을 고르고 있을게.']], on: [['maru', '온은 아직 어리다. 뒤에만 있어라.'], ['on', '쳇.']] },
  fish: { on: [['on', '조개는 내가 다 주울게!'], ['on', '나도 가고 싶은데…']], maru: [['byeol', '할매를 데려가면 불은 누가 지켜?'], ['maru', '불은 내가 지키마.']], bau: [['bau', '물에 들어가는 건 내가 하지.'], ['bau', '그럼 나는 쉰다.']] },
  knap: { dori: [['dori', '돌은 내가 깬다. 한 번에 나온다.'], ['dori', '내가 안 하면 오래 걸릴 텐데.']] },
};

/* ───── 놀이 값 ───── */
const G = {};
function newGame() {
  Object.assign(G, { phase: 'title', food: 4, fire: 3, tiger: 0, sunLeft: DAY_SUN, sunPart: 0, st: Object.fromEntries(PEOPLE.map((p) => [p.id, 'ok'])),
    card: null, team: new Set(['me']), axe: false, idle: false, log: [], night: [], tags: [], honey: null, honeyShown: false, eat: 0, keep: false, burn: 3, fireOut: false, deckT: 0, nightT: 0, nightEv: [], spare: [], ateDone: false,
    rnd: rng(+(qs.get('seed') || Math.floor(Math.random() * 1e9))), catches: 0, deer: 0, lostSun: 0, backShown: false, backNext: 0, eyesT: 0, dawn: '', duskK: 0.5, q: [], hungry: 0, need: 0, popT: 0, pops: 0 });
}
newGame();
const later = (sec, fn) => G.q.push([S.t + sec, fn]);

/* ───── 화면: 띠 넷 · 해 ───── */
const TIGER = [['🐾', '발자국'], ['🌳', '긁힌 나무'], ['🦴', '먹다 남긴 사슴'], ['🗯', '울음'], ['👀', '눈빛']];
const hud = $('hud');
hud.innerHTML = `<div class="meter" id="mFood"><span class="ic">🍖</span><span class="lb">배</span><b><i></i></b><span class="n"></span><em class="why"></em></div>
<div class="meter" id="mFire"><span class="ic">🔥</span><span class="lb">불</span><b><i></i></b><span class="n"></span><em class="why"></em></div>
<div class="meter" id="mBody"><span class="lb">몸</span><span class="faces"></span><em class="why"></em></div>
<div class="meter" id="mTiger"><span class="ic">🐅</span><span class="pics">${TIGER.map(([e, t]) => `<span title="${t}">${e}</span>`).join('')}</span><span class="tn"></span><em class="why"></em></div>
<div id="sunRow"><span class="lb">해</span><span class="suns"></span><span class="sl"></span></div>`;
const faceHTML = (p, cls = '') => `<span class="fc ${cls}" style="--sk:${p.skin};--hr:${p.hair}"><i>${p.face}</i></span>`;
function paintHud() {
  const f = $('mFood'), r = $('mFire');
  f.querySelector('i').style.width = clamp(G.food / FOOD_MAX, 0, 1) * 100 + '%'; f.querySelector('.n').textContent = G.food; f.classList.toggle('low', G.food <= 2);
  r.querySelector('i').style.width = clamp(G.fire / FIRE_MAX, 0, 1) * 100 + '%'; r.querySelector('.n').textContent = G.fire; r.classList.toggle('low', G.fire <= 1);
  $('mBody').querySelector('.faces').innerHTML = PEOPLE.map((p) => faceHTML(p, G.st[p.id])).join('');
  const t = $('mTiger'); [...t.querySelectorAll('.pics span')].forEach((e, i) => { e.className = i < G.tiger ? (i === G.tiger - 1 ? 'now' : 'past') : ''; });
  t.querySelector('.tn').textContent = G.tiger ? TIGER[G.tiger - 1][1] : '조용하다'; t.classList.toggle('hot', G.tiger >= 3);
  const used = DAY_SUN - G.sunLeft, work = G.phase === 'work' && G.card ? cost(G.card) * clamp(S.wt / S.wLimit, 0, 1) : 0;
  let h = ''; for (let i = 0; i < DAY_SUN; i++) { const gone = i < used ? 1 : i === used ? clamp(G.sunPart + work, 0, 1) : i < used + Math.ceil(work) ? clamp(work - (i - used), 0, 1) : 0; h += `<span class="sun" style="--g:${(gone * 100).toFixed(0)}%">☀</span>`; }
  $('sunRow').querySelector('.suns').innerHTML = h; $('sunRow').querySelector('.sl').textContent = G.phase === 'night' || G.phase === 'end' ? '밤' : G.sunLeft <= 0 ? '해가 졌다' : `${G.sunLeft}칸 남음`;
}
const whyT = {};
/* 값을 바꾸고 까닭을 띠 옆에 잠깐 */
function change(key, d, why) {
  if (!d) return 0;
  const before = G[key], max = key === 'food' ? FOOD_MAX : key === 'fire' ? FIRE_MAX : 5; G[key] = clamp(G[key] + d, 0, max); const real = G[key] - before;
  const el = $({ food: 'mFood', fire: 'mFire', tiger: 'mTiger' }[key]), w = el.querySelector('.why'), sign = real > 0 ? '+' : '−';
  const ic = { food: '🍖', fire: '🔥', tiger: '🐅' }[key];
  w.textContent = `${ic} ${sign}${Math.abs(real || d)} ${why}`; w.className = 'why on ' + ((key === 'tiger' ? -d : d) > 0 ? 'up' : 'down');
  el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); clearTimeout(whyT[key]); whyT[key] = setTimeout(() => { w.className = 'why'; }, 2600);
  whyChip(w.textContent, w.className);
  if (key === 'tiger' && d > 0) SFX.growl(); else if (d > 0) SFX.pick(); else SFX.drop();
  paintHud(); return real;
}
/* 좁은 화면: 띠가 두 줄이라 까닭을 띠 밑에 한 줄씩 쌓는다 */
function whyChip(t, cls) { const L = $('whyList'), e = document.createElement('div'); e.className = cls; e.textContent = t; L.appendChild(e); while (L.children.length > 3) L.firstChild.remove(); setTimeout(() => e.remove(), 2800); }
function hurt(id, why) { if (G.st[id] !== 'ok') return; G.st[id] = 'hurt'; const w = $('mBody').querySelector('.why'); w.textContent = `🤕 ${nm(id)} — ${why}`; w.className = 'why on down'; whyChip(w.textContent, w.className); clearTimeout(whyT.body); whyT.body = setTimeout(() => { w.className = 'why'; }, 3200); paintHud(); }

/* ───── 카드 틀(화면 아래 가운데 셋) ───── */
const deck = $('deck');
let deckCards = [], deckPick = null, deckTimer = 0, deckDrain = false, deckDef = 0;
const sunIcons = (n) => (n ? '☀'.repeat(n) : '—');
function showDeck({ head, sub = '', cards, onPick, timer = 0, drain = false, def = 0 }) {
  deckCards = cards; deckPick = onPick; deckTimer = timer; deckDrain = drain; deckDef = def;
  deck.querySelector('.dh b').textContent = head; deck.querySelector('.dh span').innerHTML = sub;
  paintDeck(); deck.classList.add('on'); document.body.classList.add('deckOn');
}
function paintDeck() {
  const box = deck.querySelector('.cards');
  box.innerHTML = deckCards.map((c, i) => { const lk = lockOf(c);
    return `<button class="card${lk ? ' lock' : ''}${c.timed ? ' timed' : ''}" data-i="${i}" ${lk ? 'aria-disabled="true"' : ''}><span class="k">${i + 1}</span><div class="pic" style="--c:${c.col || '#7a5a3a'}">${c.pic}</div><h3>${c.title}</h3>
      <ul><li><em>얻는 것</em>${c.gain}</li><li><em>드는 해</em>${typeof c.sunTxt === 'string' ? c.sunTxt : sunIcons(c.sun || 0)}</li><li><em>걸리는 것</em>${c.risk}</li></ul>${lk ? `<div class="why">🔒 ${lk}</div>` : ''}</button>`; }).join('');
  [...box.children].forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); pickCard(+b.dataset.i); }));
}
function lockOf(c) { if (c.lock) { const l = c.lock(); if (l) return l; } if (c.sun && !c.noSunLock && c.sun > G.sunLeft) return '해가 모자란다'; return ''; }
function pickCard(i) { const c = deckCards[i]; if (!c || !deckPick || lockOf(c)) return; const f = deckPick; hideDeck(); SFX.card(); f(c, i); }
function hideDeck() { deck.classList.remove('on'); document.body.classList.remove('deckOn'); deckPick = null; deckTimer = 0; deckDrain = false; }
addEventListener('keydown', (e) => { if (deckPick && /^Digit[1-3]$/.test(e.code)) pickCard(+e.code.slice(5) - 1); if (G.phase === 'team' && e.code === 'Enter') teamGo(); });
function deckTick(dt) {
  if (!deckPick) return;
  const cd = deck.querySelector('.cd');
  if (deckTimer > 0) { deckTimer -= dt; cd.textContent = Math.max(1, Math.ceil(deckTimer)); cd.style.display = 'flex'; if (Math.ceil(deckTimer) !== Math.ceil(deckTimer + dt)) SFX.tick(); if (deckTimer <= 0) { say('늦었다 — 맨 왼쪽으로 했다', null, 2); pickCard(deckDef); } }
  else cd.style.display = 'none';
  if (deckDrain) { G.sunPart += dt / SUN_SEC; if (G.sunPart >= 1) { G.sunPart = 0; G.sunLeft--; G.lostSun++; SFX.drop(); say('☀ 해가 한 칸 졌다 — 고르지 않는 사이에', null, 2.4); if (G.sunLeft <= 0) { hideDeck(); G.idle = G.idle || !G.card; return toEvening(); } paintDeck(); } paintHud(); }
}

/* ───── 하루의 틀 ───── */
const news = $('news');
function showNews(html, btn, fn) { news.innerHTML = `<div>${html}</div><button>${btn}</button>`; news.classList.add('on'); news.querySelector('button').onclick = (e) => { e.stopPropagation(); news.classList.remove('on'); resumeAudio(); fn(); }; }

/* 1. 새벽 — 소식 한 줄 */
function toDawn() {
  G.phase = 'dawn'; S.mode = 'camp0'; S.task = null; G.duskK = 0; campIdle(); lightFor(0); $('fade').style.opacity = 0; paintHud(); hud.classList.add('on');
  showNews(`<small>첫째 날 · 봄 강가</small><h2>배가 고프다</h2><p>겨울을 나고 먹을 것이 거의 없다. <b>🍖 4</b> — 일곱이 이틀도 못 버틴다.<br>불은 <b>🔥 3</b>, 연장은 아무것도 없다.</p><p class="hint">오늘 해는 <b>☀☀☀</b> 셋. 할 일은 그보다 많다.</p>`, '아침 — 오늘 큰일 고르기', toMorning);
}
/* 2. 아침 카드 */
const cost = (c) => (c.id === 'knap' && G.team.has('dori') ? 1 : c.sun);
const MORNING = [
  { id: 'hunt', pic: '🦌', col: '#a8742e', title: '사슴 몰이', sun: 2, gain: '🍖 +8 (몰아넣으면)', risk: '🎲 놓치면 빈손 · 🐅 피 냄새', min: 2 },
  { id: 'fish', pic: '🐟', col: '#2f78a8', title: '여울에서 물고기·조개', sun: 1, gain: '🍖 +3 거의 확실', risk: '적다 — 내일도 또 해야 한다' },
  { id: 'knap', pic: '🪨', col: '#6a6a74', title: '돌부터 깬다', sun: 2, sunTxt: '☀☀ <small>(돌이와 ☀)</small>', gain: '🪓 주먹도끼 — 내일부터 달라진다', risk: '🍖 +0 오늘은 굶는다' },
];
function toMorning() {
  G.phase = 'morning';
  showDeck({ head: '아침 — 오늘 큰일 하나', sub: '고르지 않고 있으면 해가 진다', cards: MORNING, drain: true, onPick: (c) => { G.card = c; reactCard(c.id); toTeam(); } });
  say('셋 가운데 하나 — 다 할 수는 없다', null, 3);
}
let chat = [];
function reactCard(id) { chat = SAY_LEAD[id].map((p) => [p, SAY_CARD[id][p]]); }
/* 3. 데려갈 사람(얼굴 일곱) */
const team = $('team');
function teamLock(p) { const id = G.card.id;
  if (p.id === 'byeol') return '젖먹이를 업어 야영지를 못 떠난다'; if (p.id === 'maru' && id === 'hunt') return '멀리 못 간다'; if (G.st[p.id] !== 'ok') return '다쳤다'; return ''; }
function teamDefault() { const id = G.card.id; G.team = new Set(['me', ...({ hunt: ['bau', 'sol'], fish: ['on'], knap: ['dori'] }[id])]); }
function toTeam() { G.phase = 'team'; teamDefault(); paintTeam(); team.classList.add('on'); }
function paintTeam(line) {
  const c = G.card, n = G.team.size - 1, need = c.min || 0, can = n >= need;
  const L = line || chat.shift() || null;
  team.innerHTML = `<div class="th"><span class="tp" style="--c:${c.col}">${c.pic}</span><b>${c.title}</b> — 누구를 데려갈까? <small>얼굴을 누르면 따라나선다 · 남는 사람은 야영지 일을 한다</small></div>
  ${L ? `<div class="talk">${faceHTML(PBY[L[0]])}<b>${nm(L[0])}</b> 「${L[1]}」</div>` : '<div class="talk none"></div>'}
  <div class="row">${PEOPLE.map((p) => { const on = G.team.has(p.id), lk = !p.fixed && teamLock(p);
    return `<button class="pp${on ? ' on' : ''}${lk ? ' lock' : ''}${p.fixed ? ' fixed' : ''}" data-id="${p.id}">${faceHTML(p, G.st[p.id])}<b>${p.name}</b><small>${p.good}</small><em>${p.fixed ? '이끈다' : lk ? '🔒 ' + lk : on ? '따라간다' : (p.id === 'maru' ? '🔥 불을 지킨다' : '🔥 야영지 일')}</em></button>`; }).join('')}</div>
  <div class="tf"><span>${teamNote()}</span><button class="go"${can ? '' : ' disabled'}>${can ? '나선다 →' : `🔒 사람 ${['', '하나', '둘', '셋'][need]}이 있어야`}</button></div>`;
  [...team.querySelectorAll('.pp')].forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); toggleP(b.dataset.id); }));
  team.querySelector('.go').addEventListener('click', (e) => { e.stopPropagation(); teamGo(); });
}
function teamNote() { const c = G.card.id, t = G.team, out = [];
  if (c === 'hunt') { if (t.has('sol')) out.push('솔 — 떼를 빨리 찾는다(해가 넉넉)'); if (t.has('bau')) out.push('바우 — 사슴을 둘 더 지고 온다'); if (t.has('dori')) out.push('돌이 — 느려서 동료가 처진다'); }
  if (c === 'fish') { if (t.has('on')) out.push('온 — 조개 🍖+1'); if (t.has('maru')) out.push('할매 — 조개 자리 🍖+1'); }
  if (c === 'knap') out.push(t.has('dori') ? '돌이 — 두 번이면 깨지고 해 ☀ 하나' : '돌이 없이 — 세 번 맞혀야 하고 해 ☀☀');
  const stay = PEOPLE.filter((p) => !t.has(p.id) && G.st[p.id] === 'ok');
  out.push(stay.some((p) => p.id === 'maru') ? '할매가 남아 밤에 불이 덜 든다' : '할매가 없어 밤에 불이 더 든다');
  if (stay.length < 2) out.push('야영지가 빈다 — 땔감 모을 사람이 없다');
  return out.join(' · '); }
function toggleP(id) { const p = PBY[id]; if (p.fixed) return; const lk = teamLock(p); if (lk) { SFX.drop(); return paintTeam([id === 'byeol' ? 'byeol' : id, id === 'byeol' ? '아기를 두고는 못 가.' : id === 'maru' ? '이 다리로 들까지는 못 간다.' : '…']); }
  const on = !G.team.has(id); if (on) G.team.add(id); else G.team.delete(id); SFX.hey();
  const T = (SAY_TEAM[G.card.id] || {})[id]; paintTeam(T ? T[on ? 0 : 1] : [id, on ? '내가 갈게.' : '그럼 나는 야영지 일을 할게.']); }
function teamGo() { if (G.phase !== 'team') return; const need = G.card.min || 0; if (G.team.size - 1 < need) return; team.classList.remove('on'); startWork(); }

/* 4. 낮 — 손놀이 */
const beam = (() => { const tx = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = 8; c.height = 128; const g = c.getContext('2d'), r = g.createLinearGradient(0, 0, 0, 128); r.addColorStop(0, 'rgba(255,230,140,0)'); r.addColorStop(1, 'rgba(255,220,120,.9)'); g.fillStyle = r; g.fillRect(0, 0, 8, 128); return c; })());
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 12, 16, 1, true), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  const r = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.45, 32), new THREE.MeshBasicMaterial({ color: 0xffcf4d, transparent: true, opacity: 0.85, depthWrite: false })); r.rotation.x = -Math.PI / 2;
  b.visible = r.visible = false; b.renderOrder = r.renderOrder = 5; scene.add(b, r); return { b, r }; })();
/* 빛기둥은 내가 고른 일의 자리 하나만 */
function beamAt() { if (S.mode !== 'play') return null; if (S.task === 'hunt') return MOUTH; if (S.task === 'fish') return null;
  if (S.task === 'knap' && !G.axe) { if (S.stones >= 2) return ANVIL; let b = null, bd = 1e9; for (const g of S.ground) if (g.on) { const d = dist(S.px, S.pz, g.x, g.z); if (d < bd) { bd = d; b = [g.x, g.z]; } } return b; } return null; }

function startWork() {
  G.phase = 'work'; const c = G.card, t = G.team; G.sunPart = 0;
  for (const id of t) if (id !== 'me') say(`${nm(id)} 따라나선다`, null, 1);
  Object.assign(S, { mode: 'play', task: c.id, wt: 0, endT: 0, t: 0, moving: false, running: false, nerve: 0, scatters: 0, inside: 0, smellT: 0, firstSmell: -1, shoutCD: 0, stamp: 0, scatT: 0, lostN: 0, kick: 0, hvx: 0, hvz: 0, veer: 0, catches: 0, spearCD: 0, axeAt: -1, said: {} });
  G.honeyShown = false; G.honey = null;
  for (const id of ['dori', 'maru', 'on', 'byeol']) MESH[id].visible = !(t.has(id) && c.id !== 'knap');
  comps.forEach((m, i) => { m.mesh.visible = c.id !== 'hunt' && !t.has(i ? 'sol' : 'bau'); m.who = null; });
  $('bAct').textContent = { hunt: '소리', fish: '찌르기', knap: '치기' }[c.id]; document.body.classList.add('playing');
  if (c.id === 'hunt') startHunt(); else if (c.id === 'fish') startFish(); else startKnap();
  $('fade').style.opacity = 0; paintHud(); taskPill(); S.snapCam = true;
}
function startHunt() {
  S.wLimit = HUNT_T + (G.team.has('sol') ? 25 : 0);
  S.px = HUNT_START[0]; S.pz = HUNT_START[1]; S.pdir = -Math.PI / 4; S.yaw = S.yawT = 0;
  S.wind = WINDS[0]; windU.uWind.value.set(S.wind[0], S.wind[1]); S.stampDone = qs.get('stamp') !== '1';
  S.hx = HUNT_HERD[0]; S.hz = HUNT_HERD[1];
  deer.forEach((d, i) => { d.oa = (i / NDEER) * 6.28; Object.assign(d, { x: S.hx + Math.cos(d.oa) * d.or, z: S.hz + Math.sin(d.oa) * d.or, vx: 0, vz: 0, alarm: 0, inside: false, lost: false, free: 0 }); d.mesh.visible = true; });
  const fol = [...G.team].filter((id) => id !== 'me'); const slow = fol.slice(0, 2).includes('dori');
  comps.forEach((c, i) => { Object.assign(c, { x: S.px + (i ? 1.6 : -1.6), z: S.pz + 1.4, state: 'follow', slow: slow && fol[i] === 'dori', who: fol[i] || null, path: null }); c.mesh.visible = !!fol[i]; c.mesh.position.set(c.x, 0, c.z); });
  torchmen.forEach((tm) => { tm.mesh.visible = true; });
  say(G.team.has('sol') ? '솔이 발자국을 읽었다 — 떼가 가깝다. 횃불 골짜기(빛기둥)로 몰자' : '떼를 북동쪽 횃불 골짜기(빛기둥)로 몰자 — 걸어서, 바람을 안고', null, 4);
}
function startFish() {
  S.wLimit = FISH_T; S.px = FX; S.pz = 139.2; S.pdir = Math.PI / 2;
  for (const f of fishes) { f.on = false; f.m.visible = false; f.wait = 0.3 + G.rnd() * 1.4; f.jump = -1; }
  fRing.visible = true; say(ctl.isTouch ? '물고기가 고리 안에 들어올 때 「찌르기」' : '물고기가 고리 안에 들어올 때 스페이스 — 창으로 찌른다', null, 4);
}
function startKnap() {
  S.wLimit = KNAP_T; S.px = START[0]; S.pz = START[1]; S.pdir = Math.PI; S.hits = 0; S.misses = 0; S.kPhase = 0;
  for (const m of stoneMeshes) scene.remove(m); stoneMeshes = [];
  S.ground = STONES0.filter(([, z]) => z > 130).map(([x, z]) => { const m = new THREE.Mesh(stoneGeo, stoneMat); m.position.set(x, 0.2, z); m.rotation.y = x * 7; m.castShadow = true; scene.add(m); stoneMeshes.push(m); return { x, z, m, on: true }; });
  S.stones = 0; core.visible = true; core.scale.setScalar(1);
  if (G.team.has('dori')) { S.stones = 2; say('돌이가 좋은 돌 둘을 골라 왔다 — 모루돌(빛기둥) 앞에 서자', null, 3.4); MESH.dori.visible = true; }
  else say('강가 돌 둘을 주워(빛기둥) 모루돌로 — 흰 고리가 노란 고리에 닿을 때 친다', null, 4);
}
const knapNeed = () => (G.team.has('dori') ? 2 : 3), knapWin = () => (G.team.has('dori') ? 0.18 : 0.13) * (meHurt() ? 0.75 : 1);
function taskPill() { const p = $('task');
  if (S.mode !== 'play') { p.style.display = 'none'; return; } p.style.display = 'block';
  const left = Math.max(0, Math.ceil(S.wLimit - S.wt));
  p.innerHTML = S.task === 'hunt' ? `🦌 ${Math.min(S.inside, NEED)} / ${NEED} <small>${left}초</small>` : S.task === 'fish' ? `🐟 ${S.catches}마리 <small>${left}초</small>` : `🪨 ${G.axe ? '주먹도끼!' : S.stones + '/2 · 깨기 ' + S.hits + '/' + knapNeed()} <small>${left}초</small>`; }

/* 낮 사이 카드 — 갑자기. 해는 멈추지 않는다(열셋 세는 동안) */
function honeyCard() {
  G.honeyShown = true; SFX.buzz();
  const withOn = G.team.has('on');
  showDeck({ head: withOn ? '갑자기 — 온이 나무 위 벌집을 찾았다!' : '갑자기 — 야영지 곁 나무에 벌집이 있다고 온이 달려왔다', sub: '해는 멈추지 않는다 · 안 고르면 맨 왼쪽',
    cards: [{ id: 'take', pic: '🍯', col: '#c8901a', title: '딴다', gain: '🍖 +2 꿀', risk: '🎲 쏘이면 한 사람 하루 다침', timed: true },
      { id: 'leave', pic: '🐝', col: '#6a7a4a', title: '둔다', gain: '없음', risk: '없음', timed: true }],
    timer: 13, def: 0, onPick: (c) => { G.honey = c.id;
      if (c.id === 'take') { const stung = G.rnd() < 0.34, who = withOn && G.rnd() < 0.5 ? 'me' : 'on'; change('food', 2, '꿀을 땄다'); if (stung && who === 'me') { hurt('me', '벌에 쏘여 손이 붓는다 — 오늘 손놀이가 느리다'); G.log.push(['🍯', '벌집을 땄다 → 🍖 +2, 내가 벌에 쏘였다(걸음·손이 느려졌다)']); say('앗 — 내가 쏘였다! 손이 부어 걸음도 손도 느려진다', null, 3); } else if (stung) { hurt('on', '벌에 쏘여 하루 앓는다'); G.log.push(['🍯', '벌집을 땄다 → 🍖 +2, 온이 벌에 쏘였다(하루 다침)']); say('앗 — 온이 벌에 쏘였다!', null, 2.4); } else { G.log.push(['🍯', '벌집을 땄다 → 🍖 +2, 아무도 안 쏘였다']); say('꿀이다! 아무도 안 쏘였다', null, 2); } }
      else { G.log.push(['🐝', '벌집은 두었다 → 아무 일 없음']); say('벌집은 둔다', null, 1.6); } } });
}

/* 낮 손놀이 하나하나 */
function stepWork(dt) {
  S.wt += dt;
  if (!G.honeyShown && (S.wt > S.wLimit * 0.35 || (S.task === 'knap' && G.axe && S.wt - S.axeAt > 1.2))) honeyCard();
  /* 나 */
  let { ix, iz, back } = ctl.read(dt);
  if (S.task === 'fish') { ix = iz = 0; }
  const il = Math.hypot(ix, iz); S.moving = il > 0.15; S.running = S.moving && ctl.running();
  if (S.moving) { ix /= Math.max(1, il); iz /= Math.max(1, il); const sp = (S.running ? 4.7 : 3.0) * (back ? 0.6 : 1) * (meHurt() ? 0.7 : 1) * (inCreek(S.px, S.pz) ? 0.6 : 1); const [nx, nz] = collideRects(SOLID, S.px + ix * sp * dt, S.pz + iz * sp * dt, 0.42); S.px = clamp(nx, BX[0], BX[1]); S.pz = clamp(nz, BZ[0], BZ[1]); if (S.view !== 2) S.pdir = Math.atan2(iz, ix);
    S.stepT -= dt * (S.running ? 2 : 1); if (S.stepT <= 0) { S.stepT = 0.42; noise(0.05, S.running ? 0.12 : 0.05, 300); } }
  pMesh.position.set(S.px, 0, S.pz); pMesh.rotation.y = -S.pdir + Math.PI / 2; walkAnim(pMesh, S.t * (S.running ? 16 : 10), S.moving); pRing.position.set(S.px, 0.11, S.pz); pRing.visible = true;
  S.shoutCD -= dt;
  if (S.task === 'hunt') { S.leakT = (S.leakT || 0) - dt; if (S.leakT <= 0) { S.leakT = 10 + rnd() * 6; S.herdSide = rnd() < 0.5 ? -1 : 1; }
    if (!S.stampDone && S.hx > STAMP_X && S.scatT <= 0 && !inCreek(S.hx, S.hz)) { S.stampDone = true; S.stamp = 7.5; S.stA = -0.75; S.kick = 0; SFX.hooves(); SFX.snort(); ring(S.hx, S.hz, 18, 0xffe2a0); say('떼가 내달린다 — 곁에 붙어 같이 뛰면 반대쪽으로 꺾인다', null, 4); }
    stepComps(dt); stepDeer(dt); }
  else stepDeer(dt);
  if (S.task === 'fish') stepFish(dt);
  if (S.task === 'knap') stepKnap(dt);
  taskPill(); paintHud();
  /* 조임 */
  const late = clamp((S.wt / S.wLimit - 0.75) * 4, 0, 1), tension = clamp(Math.max(S.task === 'hunt' ? S.nerve : 0, late, S.stamp > 0 ? 0.9 : 0), 0, 1);
  S.beatT -= dt; if (tension > 0.15 && S.beatT <= 0) { S.beatT = lerp(1.1, 0.36, tension); SFX.beat(0.08 + tension * 0.3); }
  $('vig').style.boxShadow = `inset 0 0 ${120 + tension * 120}px ${30 + tension * 70}px rgba(200,40,20,${tension * 0.45})`;
  if (S.wt > S.wLimit * 0.8) say('해가 기운다 — 서두르자!', 'late', 2.4);
  /* 끝 */
  const done = S.task === 'hunt' ? S.inside >= NEED : S.task === 'knap' ? G.axe && S.wt - S.axeAt > 2 : false;
  if (done || S.wt >= S.wLimit) { if (!G.honeyShown) honeyCard(); else if (G.honey) endWork(); }
}
/* 여울 물고기(새로) — 고리를 지나는 물고기 그림자를 찌른다 */
const fishGeo = new THREE.SphereGeometry(0.5, 10, 6); fishGeo.scale(1.25, 0.22, 0.45);
const fishMat = new THREE.MeshBasicMaterial({ color: 0x173246, transparent: true, opacity: 0.72, depthWrite: false });
const fishes = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(fishGeo, fishMat), tail = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 4), fishMat); tail.rotation.z = Math.PI / 2; tail.position.x = -0.78; tail.scale.set(1, 1, 0.3); m.add(tail); m.visible = false; m.renderOrder = 4; scene.add(m); return { m, tail, x: 0, z: 0, v: 0, on: false, wait: 1, jump: -1, jx: 0, jz: 0 }; });
const fRing = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.22, 36), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false })); fRing.rotation.x = -Math.PI / 2; fRing.position.set(FX, 0.32, FZ); fRing.visible = false; fRing.renderOrder = 6; scene.add(fRing);
const inRing = () => fishes.find((f) => f.on && f.jump < 0 && dist(f.x, f.z, FX, FZ) < 1.15);
function stepFish(dt) {
  S.spearCD -= dt;
  for (const f of fishes) {
    if (f.jump >= 0) { f.jump += dt / 0.6; const k = Math.min(1, f.jump); f.m.position.set(lerp(f.jx, S.px, k), 0.3 + Math.sin(k * Math.PI) * 2.2, lerp(f.jz, S.pz, k)); f.m.rotation.z = k * 6; if (k >= 1) { f.jump = -1; f.on = false; f.m.visible = false; f.m.rotation.z = 0; f.wait = 1.0 + G.rnd() * 1.8; } continue; }
    if (!f.on) { f.wait -= dt; if (f.wait <= 0 && S.wt < S.wLimit - 1) { const s = G.rnd() < 0.5 ? -1 : 1; f.on = true; f.x = FX - s * (9 + G.rnd() * 4); f.z = FZ + (G.rnd() - 0.5) * 1.1; f.v = s * (1.9 + G.rnd() * 2.2); f.m.visible = true; f.m.rotation.y = s > 0 ? 0 : Math.PI; } continue; }
    f.x += f.v * dt; f.z += Math.sin(S.t * 3 + f.v) * 0.25 * dt; f.m.position.set(f.x, 0.26, f.z); f.tail.rotation.y = Math.sin(S.t * 14 + f.v) * 0.5;
    if (Math.abs(f.x - FX) > 14) { f.on = false; f.m.visible = false; f.wait = 0.8 + G.rnd() * 2.2; } }
  const hot = !!inRing(); fRing.material.color.set(hot ? 0xffcf4d : 0xffffff); fRing.scale.setScalar(hot ? 1.08 : 1);
  pMesh.rotation.y = 0; const u = pMesh.userData; u.armL.rotation.x = S.spearCD > 0.2 ? -1.6 : -0.6;
}
function spear() {
  if (S.task !== 'fish' || S.mode !== 'play' || S.spearCD > 0) return; S.spearCD = meHurt() ? 0.95 : 0.55;
  const f = inRing(); ring(FX, FZ, f ? 2.2 : 1.6, f ? 0xffcf4d : 0xffffff); noise(0.12, 0.25, 900);
  if (f) { f.jump = 0; f.jx = f.x; f.jz = f.z; S.catches++; SFX.pick(); say(`잡았다! ${S.catches}마리`, null, 1.2); }
  else { say('놓쳤다 — 물고기가 고리 안에 들어왔을 때', 'miss1', 2); for (const g of fishes) if (g.on && g.jump < 0 && dist(g.x, g.z, FX, FZ) < 3.5) g.v *= 2.2; }
}
/* 주먹도끼 깨기(예전 것) */
function nearAnvil() { return S.task === 'knap' && !G.axe && dist(S.px, S.pz, ANVIL[0], ANVIL[1]) < 2.4 && S.stones >= 2; }
function stepKnap(dt) {
  for (const g of S.ground) if (g.on && S.stones < 2 && !G.axe && dist(S.px, S.pz, g.x, g.z) < 1.2) { g.on = false; g.m.visible = false; S.stones++; SFX.pick(); say(S.stones >= 2 ? '돌 둘 — 이제 모루돌(빛기둥)로' : '돌멩이 하나 — 하나 더', null, 2); }
  const kOn = nearAnvil(); kRing.visible = kMark.visible = kOn; $('bAct').textContent = kOn ? '치기' : '—';
  if (kOn) { S.kPhase = (S.kPhase + dt / 1.1) % 1; kRing.position.set(ANVIL[0], 0.76, ANVIL[1]); kRing.scale.setScalar(Math.max(0.05, 2.3 - 1.9 * S.kPhase)); kRing.material.color.set(Math.abs(S.kPhase - 0.9) < knapWin() ? 0xffcf4d : 0xffffff);
    if (S.kPhase > 0.88 && !S.kTick) { S.kTick = true; SFX.tick(); } if (S.kPhase < 0.5) S.kTick = false;
    say(ctl.isTouch ? '흰 고리가 노란 고리에 닿을 때 「치기」' : '흰 고리가 노란 고리에 닿을 때 스페이스', 'knap', 3.4); }
}
function strike() {
  if (!nearAnvil()) return; const ok = Math.abs(S.kPhase - 0.9) < knapWin();
  if (ok) { S.hits++; SFX.clack(); core.scale.set(1 - S.hits * 0.12, 1 + S.hits * 0.14, 1 - S.hits * 0.2); for (let k = 0; k < 4; k++) { const c = chips.find((c) => c.t > 1); if (c) { c.t = 0; c.vx = (rnd() - 0.5) * 3; c.vy = 2 + rnd() * 2; c.vz = (rnd() - 0.5) * 3; c.m.position.set(ANVIL[0], 0.9, ANVIL[1]); c.m.visible = true; } }
    ring(ANVIL[0], ANVIL[1], 2.2, 0xffcf4d);
    if (S.hits >= knapNeed()) { G.axe = true; S.axeAt = S.wt; S.stones = 0; core.visible = false; kRing.visible = kMark.visible = false; $('knap').style.display = 'none'; SFX.done(); say('주먹도끼! — 이 돌 하나로 찍고, 자르고, 판다', null, 3.2); }
    else say('딱! 한 조각 떨어졌다', null, 1.4); }
  else { S.misses++; SFX.thud(); say('퍽 — 빗맞았다. 고리가 작아질 때!', null, 1.4); if (S.misses >= 3) { S.misses = 0; S.stones--; SFX.crack(); say('돌이 쪼개져 버렸다 — 하나 더 주워 오자', null, 2.6); } }
}
/* 소리치기(몰이) · 땅 누르기(동료 세우기) — 예전 것 */
function pressGround(x, z) {
  if (!HUNT()) return;
  let tx = clamp(x, BX[0] + 0.5, BX[1] - 0.5), tz = clamp(z, BZ[0] + 0.5, BZ[1] - 0.5); [tx, tz] = collideRects(SOLID, tx, tz, 1.0);
  let c = comps[S.next]; if (!c.who) c = comps[1 - S.next]; S.next = 1 - S.next; c.state = 'go'; c.tx = tx; c.tz = tz; c.best = 99; c.stuck = 0;
  ring(tx, tz, 2.4, 0xffcf4d); tmark.position.set(tx, 0.12, tz); tmark.visible = true; SFX.hey();
  say(`${nm(c.who)}: 「${c.i ? '이쪽은 내가 막는다!' : '내가 저기 선다!'}」`, null, 1.6); say('동료가 그 자리에 서서 사람 벽이 된다', 'wall1', 3);
}
function shout() {
  if (!HUNT() || S.shoutCD > 0) return; S.shoutCD = 1.4; S.lastShout = S.t; SFX.shout(); ring(S.px, S.pz, 16, 0xffe2a0);
  const dc = dist(S.px, S.pz, S.hx, S.hz) || 0.01;
  if (dc > 18 || !deer.some((d) => !d.inside && !d.lost)) return say('「어이—!」 아무도 못 들었다', null, 1.4);
  S.kick = 1.2; S.kdx = (S.hx - S.px) / dc; S.kdz = (S.hz - S.pz) / dc;
  if (dc < 6.5) { S.nerve += 0.75; say('너무 가까이서 소리쳤다 — 떼가 놀란다!', null, 2); } else say('「어이—!」 떼가 크게 달아난다', 'shout1', 2.2);
}
function act() { if (deckPick && deckTimer <= 0) return; if (S.task === 'knap') strike(); else if (S.task === 'fish') spear(); else shout(); }
addEventListener('keydown', (e) => { if (e.code === 'Space' && !e.repeat && S.mode === 'play') act(); });
$('bAct').addEventListener('pointerdown', (e) => { e.stopPropagation(); act(); });
canvas.addEventListener('pointerdown', (e) => { if (S.mode !== 'play') return; if (S.task === 'fish') return spear(); const hit = groundAt(cam, e.clientX, e.clientY); if (hit) pressGround(hit[0], hit[1]); });

/* 일이 끝나면 — 야영지로 돌아와 셈한다 */
function endWork() {
  if (G.phase !== 'work') return; G.phase = 'back'; S.mode = 'back'; document.body.classList.remove('playing'); S.endT = 0; hideDeck(); beam.b.visible = beam.r.visible = false; fRing.visible = false; kRing.visible = kMark.visible = false; $('knap').style.display = 'none'; pRing.visible = false;
  for (const f of fishes) { f.on = false; f.m.visible = false; } $('task').style.display = 'none'; $('vig').style.boxShadow = '';
  const c = G.card, t = G.team, lines = [], with_ = [...t].filter((i) => i !== 'me').map(nm).join('·');
  G.sunLeft = Math.max(0, G.sunLeft - cost(c));
  if (c.id === 'hunt') { const n = S.inside; G.deer = n; const g = n >= NEED ? 8 : n >= 3 ? 4 : n >= 1 ? 2 : 0;
    lines.push(['food', g, n ? `사슴 ${n}마리${n >= NEED ? '' : ' — 다 못 몰았다'} (연장이 없어 반만)` : '떼를 놓쳤다']);
    if (t.has('bau') && n >= 3) lines.push(['food', 2, '바우가 둘 더 지고 왔다']);
    if (n > 0) lines.push(['tiger', 1, '피 묻은 길로 곧장 돌아왔다']);
    G.log.unshift(['🦌', `사슴 몰이(${with_}) → ${n ? `${n}마리, 🍖 +${g + (t.has('bau') && n >= 3 ? 2 : 0)} · 🐅 +1 피 냄새` : '빈손'}`]); }
  if (c.id === 'fish') { const k = S.catches, g = k >= 12 ? 5 : k >= 8 ? 4 : k >= 4 ? 3 : k >= 1 ? 2 : 1; G.catches = k;
    lines.push(['food', g, `물고기 ${k}마리${k < 4 ? ' — 조개로 겨우' : ''}`]); let b = 0;
    if (t.has('on') && G.st.on === 'ok') { lines.push(['food', 1, '온이 조개를 주웠다']); b++; } if (t.has('maru')) { lines.push(['food', 1, '할매가 조개 자리를 알았다']); b++; }
    G.log.unshift(['🐟', `여울 물고기·조개${with_ ? `(${with_})` : ''} → ${k}마리, 🍖 +${g + b}`]); }
  if (c.id === 'knap') { G.log.unshift(['🪨', G.axe ? `돌부터 깼다${with_ ? `(${with_})` : ''} → 🪓 주먹도끼, 오늘 먹을 것은 없다` : '돌을 깨려 했지만 해가 다 갔다 → 아무것도 없다']); if (G.axe) G.tags.push('🪓 주먹도끼'); }
  /* 야영지에 남은 사람들 */
  const stay = PEOPLE.filter((p) => p.id !== 'me' && !t.has(p.id) && G.st[p.id] === 'ok');
  if (stay.length >= 2) lines.push(['fire', 1, `${stay.map((p) => p.name).join('·')} — 땔감을 모았다`]);
  if (stay.some((p) => p.id === 'on')) lines.push(['food', 1, '온이 열매를 주워 왔다']);
  G.burn = stay.some((p) => p.id === 'maru') ? 2 : 3;
  G.log.push(['🔥', `야영지에 ${stay.length ? stay.map((p) => p.name).join('·') : '아무도'} 남았다 → ${stay.length >= 2 ? '🔥 +1' : '땔감 없음'}${stay.some((p) => p.id === 'on') ? ' · 🍖 +1 열매' : ''}`]);
  G.back = lines; say('야영지로 돌아간다', null, 1.6); $('fade').style.opacity = 1;
}
function backTick(dt) {
  S.endT += dt;
  if (S.endT > 1.3 && !G.backShown) { G.backShown = true; campIdle(); $('fade').style.opacity = 0; }
  if (G.backShown && G.back.length && S.endT > 1.8) { if ((G.backNext || 0) <= S.endT) { const [k, d, w] = G.back.shift(); change(k, d, w); say(w, null, 1.8); G.backNext = S.endT + 1.3; } }
  if (G.backShown && !G.back.length && S.endT > (G.backNext || 0) + 0.6) { G.backShown = false; G.backNext = 0; toSpare(); }
}

/* 5. 남은 해 — 더 할까 */
function toSpare() {
  G.phase = 'spare'; S.mode = 'camp0';
  if (G.sunLeft <= 0) return toEvening();
  const ax = G.axe;
  showDeck({ head: `남은 해 ${'☀'.repeat(G.sunLeft)} — 더 할까?`, sub: '한 장에 해 한 칸 · 고르지 않으면 해가 진다',
    cards: [{ id: 'wood', pic: '🪵', col: '#8a5a2a', title: ax ? '굵은 나무를 팬다' : '땔감을 줍는다', sun: 1, gain: ax ? '🔥 +2 (주먹도끼로 곱절)' : '🔥 +1', risk: '없음' },
      { id: 'berry', pic: '🫐', col: '#7a3a6a', title: '열매·뿌리', sun: 1, gain: G.st.maru === 'ok' && !G.team.has('maru') ? '🍖 +2 (할매가 자리를 안다)' : '🍖 +1', risk: '없음' },
      { id: 'rest', pic: '😴', col: '#4a5a7a', title: '일찍 쉰다', sun: 0, gain: '없음', risk: '남은 해를 버린다' }],
    drain: true, onPick: (c) => {
      if (c.id === 'rest') { G.log.push(['😴', `남은 해 ${G.sunLeft}칸을 쉬었다`]); G.sunLeft = 0; return toEvening(); }
      G.sunLeft--; G.sunPart = 0;
      if (c.id === 'wood') { change('fire', ax ? 2 : 1, ax ? '주먹도끼로 나무를 팼다' : '땔감을 주웠다'); G.spare.push('wood'); }
      else { const g = G.st.maru === 'ok' && !G.team.has('maru') ? 2 : 1; change('food', g, g > 1 ? '할매가 알려 준 열매 자리' : '열매를 땄다'); G.spare.push('berry'); }
      later(0.9, () => (G.sunLeft > 0 ? toSpare() : toEvening())); } });
}

/* 6. 해질녘 — 얻은 것을 어떻게 */
function toEvening() {
  if (G.phase === 'evening' || G.phase === 'night') return;
  if (G.spare.length) G.log.push(['☀', '남은 해 → ' + G.spare.map((s) => (s === 'wood' ? (G.axe ? '나무 패기 🔥+2' : '땔감 🔥+1') : '열매 🍖+' + (G.st.maru === 'ok' && !G.team.has('maru') ? 2 : 1))).join(' · ')]);
  if (G.card && G.lostSun) G.log.push(['⏳', `고르지 않는 사이에 해 ${G.lostSun}칸이 졌다`]);
  if (!G.card) { G.log.unshift(['⏳', '아침 카드를 고르지 못했다 → 모두 빈둥거렸다(땔감도 먹을 것도 모으지 않았다)']); G.burn = 2; }
  G.phase = 'evening'; S.mode = 'camp0'; G.sunLeft = 0; G.sunPart = 0; SFX.dusk(); paintHud();
  const f = G.food, half = Math.floor(f / 2), need = mealNeed(); G.need = need;
  const short = (e) => Math.max(0, need - e);
  showDeck({ head: '해질녘 — 먹을 것을 어떻게 할까', sub: `지금 🍖 ${f} · 끼니는 사람 수만큼 🍖 ${need} (바우는 둘) · 고르지 않으면 맨 왼쪽`,
    cards: [{ id: 'all', pic: '🍖', col: '#a8542e', title: '다 먹는다', gain: f >= need ? '모두 배불리 — 내일 든든(몰이 힘 +)' : f ? `있는 것 다 — 그래도 ${numW(short(f))} 몫 모자람` : '먹을 것이 없다', risk: f < need ? `😣 ${numW(short(f))} 몫이 주린다 · 내일 아침 🍖 0` : '내일 아침 🍖 0' },
      { id: 'half', pic: '🥩', col: '#7a4a3a', title: '반은 남긴다', gain: `🍖 ${half} 남김`, risk: `🐅 +1 고기 냄새${short(f - half) ? ` · 😣 ${numW(short(f - half))} 몫이 주린다` : ''}`, lock: () => (half < 1 ? '남길 것이 없다' : '') }],
    timer: 20, def: 0, onPick: (c) => {
      if (c.id === 'all') { G.eat = G.food; G.keep = false; }
      else { G.eat = G.food - half; G.keep = true; G.tags.push('🥩 고기 냄새'); }
      G.hungry = short(G.eat);
      if (!G.hungry && c.id === 'all') G.tags.push('💪 든든'); if (G.hungry) G.tags.unshift('😣 배고픔');
      const hs = G.hungry ? `, ${numW(G.hungry)} 몫이 모자라 주린 채 잔다` : '';
      G.log.push(c.id === 'all' ? ['🍖', `다 먹었다 → 🍖 −${G.eat} (끼니 ${need})${G.hungry ? hs : ', 모두 배불리 — 내일 든든'}`] : ['🥩', `반은 남겼다 → 🍖 −${G.eat} 먹고 ${half} 남김 (끼니 ${need}), 🐅 +1 냄새${hs}`]);
      later(0.7, toNight); } });
}

/* 7. 밤 — 건너뛰지 않고 지켜본다 */
const NIGHT_LEN = 22;
function toNight() {
  G.phase = 'night'; S.mode = 'camp'; G.nightT = 0; campScene(); paintHud(); $('fade').style.opacity = 0;
  const ev = [], burn = G.burn, f0 = G.fire;
  ev.push([1.2, () => { change('food', -G.eat, G.eat ? `저녁 — 끼니 ${G.need}${G.hungry ? `에 ${G.eat}뿐` : ''}` : '먹을 것이 없다'); if (!G.eat) say('먹을 것이 없다 — 주린 배로 눕는다', null, 3); else if (G.hungry) say(`모자란 끼니를 나눈다 — ${numW(G.hungry)} 몫이 주린다`, null, 3); else say('모닥불 곁에서 배불리 먹는다', null, 2.4); }]);
  if (G.hungry && G.eat) ev.push([3.6, () => say(G.hungry >= 2 ? '바우: 「나는 둘은 먹어야 하는데…」 배에서 소리가 난다' : '온: 「배고파…」 할매가 제 몫을 덜어 준다', null, 2.6)]);
  if (G.keep) ev.push([6.5, () => { change('tiger', 1, '남긴 고기 냄새'); say('어둠 저편에서 무언가 킁킁댄다…', null, 3); }]);
  for (let k = 0; k < burn; k++) { const at = 4 + k * (12 / burn) + 2; ev.push([at, () => {
    if (G.fire > 0) { change('fire', -1, '밤새 탄다' + (k === 0 && burn === 2 ? ' (할매가 지켜 덜 든다)' : k === 0 && burn === 3 ? ' (할매가 없어 더 든다)' : '')); }
    if (G.fire <= 0 && !G.fireOut && k < burn - 1) { G.fireOut = true; fireOutFx(); } }]); }
  if (f0 < burn) G.night.push('fireout');
  ev.push([NIGHT_LEN - 4, () => dawnLine()]);
  ev.sort((a, b) => a[0] - b[0]); G.nightEv = ev;
  say(burn === 2 ? '마루 할매가 불 곁에 앉는다' : '불 지킬 할매가 없다 — 불이 빨리 준다', null, 2.6);
}
const tEyes = [0, 1].map(() => { const g = glowSprite(scene, 'rgba(255,236,120,1)', 'rgba(255,190,40,0)', 0.9); g.visible = false; g.material.fog = false; return g; });
function fireOutFx() { change('tiger', 2, '불이 꺼졌다'); SFX.growl(); later(0.9, () => SFX.growl()); eyes.visible = true; G.eyesT = 3.6; eyes.children.forEach((e, i) => { e.visible = i < 2; e.scale.setScalar(3.2); e.position.set(26.9 + (i ? 0.55 : 0), 0.95, 123.4); }); tEyes.forEach((g, i) => { g.visible = true; g.position.set(26.9 + (i ? 0.55 : 0), 0.95, 123.45); }); say('불이 꺼졌다… 어둠 속에서 눈빛 둘이 돈다', null, 3.4); G.log.push(['🌑', '밤에 불이 꺼졌다 → 🐅 +2']);
  later(3.6, () => say('눈빛이 온이 자는 쪽을 맴돈다 — 온이 할매 품으로 파고든다', null, 3)); later(7, () => say('솔이 떤다 — 봄밤인데도 불 없이는 춥다', null, 2.6)); }
function nightTick(dt) {
  G.nightT += dt; while (G.nightEv.length && G.nightEv[0][0] <= G.nightT) G.nightEv.shift()[1]();
  if (G.eyesT > 0) { G.eyesT -= dt; const bl = Math.sin(S.t * 2.2) > 0.96, dx = Math.sin(S.t * 0.7) * dt * 0.5; eyes.children.forEach((e) => { e.position.x += dx; e.scale.y = bl ? 0.4 : 3.2; }); tEyes.forEach((g) => { g.position.x += dx; g.material.opacity = bl ? 0.1 : clamp(G.eyesT, 0, 1); }); if (G.eyesT <= 0) { eyes.visible = false; tEyes.forEach((g) => (g.visible = false)); } }
  S.fuel = G.fire > 0 ? clamp(0.25 + G.fire / 6, 0, 1) : 0;
  crackle(dt);
  const k = G.nightT < NIGHT_LEN - 4 ? 1.12 : lerp(1.12, 0.86, clamp((G.nightT - (NIGHT_LEN - 4)) / 4, 0, 1)); lightFor(k);
  fireL.intensity = S.fuel > 0 ? 26 * S.fuel * (0.85 + Math.sin(S.t * 21) * 0.15) : 0; fireGlow.visible = fire.visible = S.fuel > 0;
  if (G.nightT >= NIGHT_LEN && G.phase === 'night') toEnd();
}
/* 장작 소리 — 불이 크면 잦고 크게, 간당간당하면 드문드문 작게, 꺼지면 없다 */
function crackle(dt) {
  if (S.fuel <= 0) return; G.popT = (G.popT || 0) - dt; if (G.popT > 0) return;
  const f = clamp(G.fire / 6, 0, 1); G.popT = lerp(1.9, 0.16, f) * (0.5 + Math.random()); G.pops = (G.pops || 0) + 1; SFX.pop(lerp(0.05, 0.3, f));
}
/* 아침 — 어젯밤 한 줄 */
function dawnLine() {
  const parts = [];
  parts.push(G.fireOut ? '불이 새벽 전에 꺼졌다.' : G.fire === 0 ? '불이 새벽에 겨우 꺼졌다.' : `불이 밤새 탔다(🔥 ${G.fire} 남음).`);
  if (G.fireOut) parts.push('어둠 속을 돌던 눈빛은 날이 밝자 사라졌다.');
  else if (G.tiger >= 1) parts.push(['야영지 둘레에 큰 짐승 발자국이 찍혀 있다.', '숲가 나무에 깊게 긁힌 자국이 났다.', '숲가에 먹다 남긴 사슴이 있다.', '밤새 먼 울음이 들렸다.', '불 너머에서 눈빛이 지켜봤다.'][G.tiger - 1]);
  parts.push(G.st.on === 'hurt' ? '온은 벌에 쏘인 팔이 부어 누워 있다.' : G.st.me === 'hurt' ? '내 손은 아직 부어 있다.' : '모두 무사하다.');
  parts.push(G.hungry ? `${numW(G.hungry)} 몫이 모자라 주린 배로 잤다${G.food ? ` — 남긴 고기 🍖 ${G.food}` : ''}.` : G.tags.includes('💪 든든') ? '배가 든든하다.' : G.food ? `남긴 고기 🍖 ${G.food}.` : '');
  G.dawn = parts.filter(Boolean).join(' ');
  $('dawn').innerHTML = `<small>아침</small>${G.dawn}`; $('dawn').classList.add('on'); SFX.morning();
}
/* 둘째 날은 곧 — 오늘 고른 것과 그 결과 */
function toEnd() {
  G.phase = 'end'; $('dawn').classList.remove('on');
  const other = MORNING.filter((c) => !G.card || c.id !== G.card.id).map((c) => c.title), alt = other[G.card ? 0 : 1] || other[0];
  const tg = G.tiger ? `${TIGER[G.tiger - 1][0]} ${TIGER[G.tiger - 1][1]}` : '조용하다', hurtN = PEOPLE.filter((p) => G.st[p.id] === 'hurt').length;
  overlay(`<h1>둘째 날은 곧</h1><p class="sub">첫째 날 · 봄 강가 「배가 고프다」 — 오늘 고른 것과 그 결과</p>
    <ol class="dayLog">${G.log.map(([i, t]) => `<li><span>${i}</span>${t}</li>`).join('')}<li><span>🌙</span>밤 → 🍖 −${G.eat} · 🔥 −${G.burn}${G.hungry ? ` · 😣 ${numW(G.hungry)} 몫 주림` : ''}${G.fireOut ? ' (꺼졌다)' : ''}${G.keep ? ' · 🐅 +1' : ''}</li><li class="dawnL"><span>🌅</span>${G.dawn || ''}</li></ol>
    <div class="marks"><span class="${G.food >= 4 ? 'ok' : ''}">🍖 배 ${G.food}</span>${G.hungry ? `<span>😣 ${numW(G.hungry)} 몫 주림</span>` : ''}<span class="${G.fire >= 2 ? 'ok' : ''}">🔥 불 ${G.fire}</span><span class="${hurtN ? '' : 'ok'}">🧍 ${hurtN ? `일곱 · 다친 사람 ${hurtN}` : '일곱 모두 멀쩡'}</span><span class="${G.tiger ? '' : 'ok'}">🐅 ${tg}</span>${G.axe ? '<span class="ok">🪓 주먹도끼</span>' : ''}</div>
    ${G.tags.length ? `<p class="keys">둘째 날로 따라가는 꼬리표: ${G.tags.join(' · ')}</p>` : ''}
    <p class="alt">다른 길 — 첫날 「${alt}」${josa(alt, '을', '를').slice(alt.length)} 골랐다면?</p>
    <p class="keys">둘째 날(여름 들, 소나기)은 아직 만드는 중이다.</p>`, '첫째 날 다시', () => { restart(); });
}
function restart() { newGame(); eyes.visible = false; G.phase = 'dawn'; restorePeople(); toDawn(); }

/* ───── 야영지 모습 ───── */
function campIdle() {
  S.mode = S.mode === 'back' ? 'back' : 'camp0';
  pMesh.position.set(START[0], 0, START[1]); pMesh.rotation.y = Math.PI; walkAnim(pMesh, 0, false); pRing.visible = false; S.px = START[0]; S.pz = START[1];
  comps.forEach((c, i) => { c.mesh.visible = true; c.state = 'follow'; c.mesh.position.set(FIRE[0] + (i ? 3.2 : -2.6), 0, FIRE[1] + 2.2 + i * 0.6); c.mesh.rotation.y = i ? 2.4 : -2.2; walkAnim(c.mesh, 0, false); c.mesh.userData.armL.rotation.z = c.mesh.userData.armR.rotation.z = 0; });
  for (const id of ['dori', 'maru', 'on', 'byeol']) MESH[id].visible = true;
  for (const i of [2, 3, 6]) band[i].mesh.visible = false;
  deer.forEach((d) => { d.mesh.visible = false; }); for (const w of wolves) w.mesh.visible = false; tmark.visible = false;
  for (const m of stoneMeshes) m.visible = false;
}
function campScene() {
  S.sun = 1.05; lightFor(1.12);
  for (const d of deer) d.mesh.visible = false; for (const w of wolves) w.mesh.visible = false;
  const seat = (m, a, r = 2.6, lie = false) => { m.visible = true; m.position.set(FIRE[0] + Math.cos(a) * r, lie ? 0.25 : 0, FIRE[1] + Math.sin(a) * r); m.rotation.y = -Math.atan2(FIRE[1] - m.position.z, FIRE[0] - m.position.x) + Math.PI / 2; m.rotation.x = lie ? -1.45 : 0; walkAnim(m, 0, false); };
  const A = { me: 2.0, bau: 3.0, sol: 3.9, dori: 4.8, maru: 5.6, on: 0.25, byeol: 1.2 };
  for (const p of PEOPLE) seat(MESH[p.id], A[p.id], p.id === 'on' ? 2.3 : 2.7, G.st[p.id] === 'hurt');
  comps.forEach((c) => { c.mesh.userData.armL.rotation.z = c.mesh.userData.armR.rotation.z = 0; });
  for (const i of [2, 3, 6]) band[i].mesh.visible = false;
  torchGlows.forEach((g) => (g.visible = false)); eyes.visible = false;
}
function restorePeople() { eyes.visible = false; for (const k in MESH) MESH[k].rotation.x = 0; torchmen.forEach((t, i) => { t.mesh.position.set(t.hx, 0, t.hz); t.mesh.rotation.y = i ? -0.5 : 0.5; }); torchGlows.forEach((g) => (g.visible = true)); fireGlow.visible = true; lightFor(0); }
/* 야영지 사람들이 제 일을 한다(돌이 돌 깨기 · 할매 불 · 별이 가죽 · 온 놀기) */
function bandUpdate(dt) {
  if (S.mode === 'camp') return;
  for (const b of [band[0], band[1], band[4], band[5]]) { const m = b.mesh; if (!m.visible) continue; let moving = false, work = false;
    if (b.k === 'kid') { S.kidA = (S.kidA || 0) + dt * 0.55; const a = S.kidA, tx = FIRE[0] + Math.cos(a) * 5.6, tz = FIRE[1] - 1.2 + Math.sin(a) * 3.3, d = dist(b.x, b.z, tx, tz);
      if (G.st.on === 'hurt') { m.position.set(FIRE[0] - 3, 0.25, FIRE[1] + 1.5); m.rotation.x = -1.45; continue; }
      if (d > 0.3) { const sp = Math.min(3.6, d * 3); b.x += (tx - b.x) / d * sp * dt; b.z += (tz - b.z) / d * sp * dt; m.rotation.y = -Math.atan2(tz - b.z, tx - b.x) + Math.PI / 2; moving = true; }
      m.rotation.x = 0; m.position.set(b.x, moving ? Math.abs(Math.sin(S.t * 9)) * 0.12 : 0, b.z); walkAnim(m, S.t * 15, moving); continue; }
    const r = b.route[b.i], d = dist(b.x, b.z, r[0], r[1]);
    if (d > 0.25 && b.sp) { b.x += (r[0] - b.x) / d * b.sp * dt; b.z += (r[1] - b.z) / d * b.sp * dt; m.rotation.y = -Math.atan2(r[1] - b.z, r[0] - b.x) + Math.PI / 2; moving = true; }
    else { b.wait += dt; work = !!r[3]; if (b.face) m.rotation.y = -Math.atan2(b.face[1] - b.z, b.face[0] - b.x) + Math.PI / 2; if (b.wait > r[2]) { b.wait = 0; b.i = (b.i + 1) % b.route.length; } }
    m.rotation.x = work ? 0.22 + Math.sin(S.t * (b.k === 'knap' ? 7 : 4.5) + b.x) * 0.2 : 0; m.position.set(b.x, 0, b.z); walkAnim(m, S.t * 9 + b.x, moving); }
}
function bandReset() { for (const b of band) { b.i = 0; b.wait = 0; if (b.route) { b.x = b.route[0][0]; b.z = b.route[0][1]; } else { b.x = FIRE[0] + 4; b.z = FIRE[1] - 2; } b.mesh.rotation.x = 0; b.mesh.position.set(b.x, 0, b.z); } }

/* ───── 한 걸음 ───── */
function update(dt) {
  S.t += dt; windU.uTime.value += dt;
  sayTick(dt); ringsUpdate(dt); deckTick(dt);
  if (G.q.length) { const now = G.q.filter((x) => x[0] <= S.t); G.q = G.q.filter((x) => x[0] > S.t); for (const [, f] of now) f(); }
  { const on = S.view !== 3 || S.mode !== 'play'; if (FINE[0].visible !== on) for (const m of FINE) m.visible = on; cam.getWorldDirection(gDir); const gl = Math.hypot(gDir.x, gDir.z) || 1, fx = cam.position.x + gDir.x / gl * 38, fz = cam.position.z + gDir.z / gl * 38; for (const g of GRASS) g.m.visible = on && Math.abs(g.x - fx) < 62 && Math.abs(g.z - fz) < 62; }
  { const p = riverG.attributes.position; for (let i = 0; i < p.count; i++) { const x = riverBase[i * 3], z = riverBase[i * 3 + 2]; p.setY(i, Math.sin(x * 0.3 + S.t * 1.1) * 0.12 + Math.cos(z * 0.5 + S.t * 0.8) * 0.08); } p.needsUpdate = true; }
  if (S.mode !== 'camp') S.fuel = G.fire > 0 ? clamp(0.25 + G.fire / 6, 0, 1) : 0;
  const fk = S.fuel > 0 ? 0.35 + S.fuel * 0.85 : 0; fire.scale.setScalar(Math.max(0.01, fk * (0.9 + Math.sin(S.t * 13) * 0.08))); fire.rotation.y = S.t * 2; fire.visible = hearth.userData.glow.visible = fk > 0;
  if (S.mode !== 'camp') { fireL.intensity = fk * 12 * (0.85 + Math.sin(S.t * 21) * 0.15) * 0.6; fireGlow.visible = fk > 0; fireGlow.material.opacity = clamp(fk, 0, 1) * 0.5; }
  fire2.visible = fire2Glow.visible = fk > 0; fire2.scale.setScalar(0.42 * (0.9 + Math.sin(S.t * 11) * 0.08));
  for (const s of smoke) { const k = (s.userData.k + S.t * 0.09) % 1; s.position.set(FIRE[0] + Math.sin(k * 7 + s.userData.k * 9) * 0.6 * k + S.wind[0] * k * 3, 1.2 + k * 9, FIRE[1] + S.wind[1] * k * 3); s.scale.setScalar(0.5 + k * 1.6); s.material.opacity = (1 - k) * 0.5 * clamp(S.fuel * 3, 0, 1); s.rotation.y = k * 3; }
  for (const t of torchmen) { const fl = t.mesh.userData.flame; if (fl) { fl.scale.setScalar(0.9 + Math.sin(S.t * 15 + t.hx) * 0.12); fl.rotation.y = S.t * 3; } }
  torchGlows.forEach((g, i) => { g.material.opacity = 0.75 + Math.sin(S.t * 3 + i) * 0.2; });
  bandUpdate(dt);
  for (const c of chips) if (c.t < 1.5) { c.t += dt; c.vy -= 9 * dt; c.m.position.x += c.vx * dt; c.m.position.y = Math.max(0.05, c.m.position.y + c.vy * dt); c.m.position.z += c.vz * dt; c.m.rotation.x += dt * 8; if (c.t >= 1.5) c.m.visible = false; }
  if (S.mode === 'play') stepWork(dt);
  else if (S.mode === 'back') backTick(dt);
  else if (S.mode === 'camp') nightTick(dt);
  else { const want = { title: 0.15, dawn: 0.0, morning: 0.12, team: 0.2, back: 0.55, spare: 0.62, evening: 0.92 }[G.phase] ?? 0.2; G.duskK = lerp(G.duskK, want, Math.min(1, dt * (G.phase === 'evening' ? 0.5 : 1.5))); lightFor(G.duskK); }
}
const v3 = new THREE.Vector3(), v3b = new THREE.Vector3();
function view() {
  if (S.mode === 'camp') { cam.position.set(FIRE[0] + 6.4, 4.6, FIRE[1] + 7.6); cam.lookAt(FIRE[0], 1.0, FIRE[1]); if (cam.fov !== 50) { cam.fov = 50; cam.updateProjectionMatrix(); } }
  else if (S.mode === 'play' && S.task === 'fish') { const tall = cam.aspect < 1; cam.position.set(FX - 2.6, tall ? 10 : 7.2, tall ? 131 : 133.2); cam.lookAt(FX, 0, FZ - 1.2); if (cam.fov !== 50) { cam.fov = 50; cam.updateProjectionMatrix(); } }
  else if (S.mode === 'play') { if (S.snapCam) { S.snapCam = false; for (let i = 0; i < 80; i++) followCam(cam, S, { W, H, clampX: [-40, W + 40], clampZ: [-20, H + 10], farH: [21, 27], farBk: [35, 41], farFov: 46, lookY: 6, aheadFar: 17 }); }
    followCam(cam, S, { W, H, clampX: [-40, W + 40], clampZ: [-20, H + 10], farH: [21, 27], farBk: [35, 41], farFov: 46, lookY: 6, aheadFar: 17, map: { h: [150, 250], z: 20, look: -2, fov: 62 } });
    if (S.shake > 0 && S.view !== 3) { cam.position.x += Math.sin(S.t * 47) * 0.16 * S.shake; cam.position.y += Math.sin(S.t * 61) * 0.12 * S.shake; } }
  else { const a = Math.sin(S.t * 0.05) * 0.18, tall = cam.aspect < 1, r = tall ? 26 : 19; cam.position.set(FIRE[0] + 4 + Math.sin(a) * r * 0.4, tall ? 15 : 10.5, FIRE[1] + r * 0.62); cam.lookAt(FIRE[0] - 1, 0.6, FIRE[1] - 3.5); if (cam.fov !== 46) { cam.fov = 46; cam.updateProjectionMatrix(); } }
  fadeOccluders(occl, cam, S, S.mode === 'play');
  edgeGoal($('goal'), cam, goalPos, HUNT(), 0.8);
  /* 빛기둥 하나 */
  const p = beamAt(); beam.b.visible = beam.r.visible = !!p;
  if (p) { const pulse = 0.5 + 0.5 * Math.sin(S.t * 4); beam.b.position.set(p[0], 6, p[1]); beam.b.material.opacity = 0.5 + pulse * 0.35; beam.r.position.set(p[0], 0.1, p[1]); beam.r.scale.setScalar(0.9 + pulse * 0.3); }
  hints();
  const kn = $('knap'); if (S.mode === 'play' && nearAnvil()) { const q = v3b.set(ANVIL[0], 0.8, ANVIL[1]).project(cam); kn.style.display = 'block'; kn.style.left = ((q.x + 1) / 2) * innerWidth + 'px'; kn.style.top = ((1 - q.y) / 2) * innerHeight - 70 + 'px'; const r = Math.max(8, 84 - 62 * S.kPhase); const i = kn.querySelector('i'); i.style.width = i.style.height = r + 'px'; i.style.borderColor = Math.abs(S.kPhase - 0.9) < knapWin() ? '#ffcf4d' : '#fff'; } else kn.style.display = 'none';
}
/* 꼬리표(보이기만) — 따라온 사람 이름 · 집 · 돌 */
const tagEls = {}, tv = new THREE.Vector3();
function showTag(k, html, on, x, y, z) { let e = tagEls[k]; if (!e) { e = tagEls[k] = document.createElement('div'); e.className = 'tag'; document.body.appendChild(e); }
  if (!on) { e.style.display = 'none'; return; } const q = tv.set(x, y, z).project(cam); if (q.z > 1 || Math.abs(q.x) > 1 || Math.abs(q.y) > 1) { e.style.display = 'none'; return; }
  if (e.innerHTML !== html) e.innerHTML = html; e.style.display = 'block'; const hw = e.offsetWidth / 2 + 6; e.style.left = clamp(((q.x + 1) / 2) * innerWidth, hw, innerWidth - hw) + 'px'; e.style.top = clamp(((1 - q.y) / 2) * innerHeight, 120, innerHeight - 30) + 'px'; }
function hints() { const play = S.mode === 'play' && S.view !== 3;
  comps.forEach((c, i) => showTag('c' + i, c.who ? nm(c.who) : '', HUNT() && !!c.who && S.view !== 3, c.x, 2.3, c.z));
  showTag('goalT', '🔥 횃불 골짜기 — 떼를 여기로', HUNT() && dist(S.hx, S.hz, MOUTH[0], MOUTH[1]) < 60 && S.view !== 3, MOUTH[0], 4.2, MOUTH[1]);
  const st = play && S.task === 'knap' && !G.axe && S.stones < 2 ? S.ground.find((g) => g.on && dist(S.px, S.pz, g.x, g.z) < 10) : null;
  showTag('stone', '🪨 밟으면 줍는다', !!st, st ? st.x : 0, 1.1, st ? st.z : 0);
  showTag('anvil', '🪨 여기 서서 주먹도끼 깨기', play && S.task === 'knap' && !G.axe && S.stones >= 2 && !nearAnvil(), ANVIL[0], 1.6, ANVIL[1]);
  { const hu = play ? HUTS.find(([x, z]) => dist(S.px, S.pz, x, z) < 7.5) : null, dS = dist(S.px, S.pz, SHELTER[0], SHELTER[1] + 1.5);
    showTag('makjip', '🌿 <b>막집</b> — 나뭇가지에 가죽을 걸친 집. 며칠 머물다 떠난다', !!hu, hu ? hu[0] : 0, 3.5, hu ? hu[1] : 0);
    showTag('shelter', '🪨 <b>바위 그늘·동굴</b> — 비와 바람, 짐승을 피한다', play && dS < 9, SHELTER[0], 4.6, SHELTER[1]); }
  /* 카드를 고르는 동안: 야영지 사람 이름 */
  const campOn = (G.phase === 'morning' || G.phase === 'team' || G.phase === 'dawn') && S.mode === 'camp0';
  for (const p of PEOPLE) { const m = MESH[p.id]; showTag('n_' + p.id, p.name, campOn && m.visible && p.id !== 'me', m.position.x, 2.2, m.position.z); }
}

/* ───── 시작 ───── */
bandReset(); lightFor(0.15); stepDeer(0.01); campIdle(); paintHud();
$('go').onclick = () => { resumeAudio(); $('ov').style.display = 'none'; toDawn(); };
runLoop((dt) => update(dt), view, () => renderer.render(scene, cam));
window.__scene = { S, G, deer, comps, fishes, update, keys, ctl, PEOPLE, FX, FZ, MOUTH, ANVIL, VALLEY,
  go() { $('go').click(); }, news() { const b = news.querySelector('button'); if (b && news.classList.contains('on')) b.click(); },
  deck: () => (deckPick ? deckCards.map((c) => ({ id: c.id, title: c.title, lock: lockOf(c) })) : null), pick: pickCard,
  team(ids) { if (G.phase !== 'team') return false; G.team = new Set(['me', ...ids]); paintTeam(); return true; }, teamGo,
  step(sec) { for (let i = 0; i < sec * 30; i++) update(1 / 30); },
  press: pressGround, shout, strike, spear, nearAnvil, inRing: () => !!inRing(),
  herd() { return { x: S.hx, z: S.hz, n: deer.filter((d) => !d.inside && !d.lost).length }; },
  bars: () => ({ food: G.food, fire: G.fire, tiger: G.tiger, body: { ...G.st }, axe: G.axe, phase: G.phase }) };
