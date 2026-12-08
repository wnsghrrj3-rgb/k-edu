/* 독립군의 1920년 · 2막 「봉오동」 큰 지형 한 장(360×720, 2026-12-07 설계 「큰판셋 v1」 ③ B-6)
   좌표: x 동쪽(+) · z 남쪽(+) · y 위. 남쪽 끝을 두만강이 동서로 흐르고, 나루에서 골짜기가 북쪽으로 길게 뻗는다.
   강가 마을 → 하촌 어귀(좁은 목) → 하촌 → 중촌 → 상촌 어귀(장승) → 상촌(사방이 산인 둥근 골) → 북쪽 산길 → 고개.
   상촌을 세 봉우리(서봉 · 동봉 · 북봉)가 둘러싼다 — 홍범도가 누구를 어디에 숨길지 묻는 곳.
   높이는 함수 하나(H). 골짜기 = 꺾은선을 따라 깎은 홈, 산 = 능선 무늬. 청산리 map.js 와 같은 틀(내보내는 이름도 같다).
   한 줄 가운데 슬래시 두 개 주석 금지(블록 주석만). */
import * as THREE from 'three';
import { clamp, lerp, rng, artGeo, artMat, canvasTex, groundTex } from '../scene/kit.js';
const _o = new THREE.Object3D();

export const MAP_W = 360, MAP_H = 720;

/* ───── 무늬 ───── */
function hash(ix, iz) { let h = Math.imul(ix, 374761393) + Math.imul(iz, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, z) { const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz); const a = hash(ix, iz), b = hash(ix + 1, iz), c = hash(ix, iz + 1), d = hash(ix + 1, iz + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
export function fbm(x, z) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < 4; i++) { s += a * vnoise(x * f, z * f); f *= 2.03; a *= 0.5; } return s / 0.9375; }
function ridged(x, z) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < 4; i++) { s += a * (1 - Math.abs(vnoise(x * f + 31, z * f + 17) * 2 - 1)); f *= 2.1; a *= 0.5; } return s / 0.9375; }

/* ───── 골짜기: 점마다 [x, z, 바닥 반폭, 바닥 높이, 왼쪽 비탈, 오른쪽 비탈] ───── */
export const VALLEYS = {
  main: [   /* 나루 → 강가 마을 → 하촌 어귀(좁은 목) → 하촌 → 중촌 → 상촌 어귀 → 상촌 → 북쪽 산길 → 고개 */
    [176, 640, 26, -2.9, 0.35, 0.35], [178, 604, 24, -1.4, 0.42, 0.42], [182, 560, 15, 0.4, 0.7, 0.7], [178, 520, 7, 1.8, 1.3, 1.3], [172, 494, 8, 2.6, 1.15, 1.15],
    [168, 464, 17, 3.4, 0.7, 0.7], [180, 422, 14, 4.4, 0.8, 0.8], [190, 386, 22, 5.2, 0.6, 0.6], [186, 342, 13, 6.2, 0.85, 0.85], [176, 298, 8, 7.2, 1.1, 1.1],
    [178, 266, 16, 8.2, 0.8, 0.8], [184, 216, 40, 9.4, 0.5, 0.5], [184, 172, 34, 10.6, 0.55, 0.55], [160, 136, 9, 13.2, 0.9, 0.9], [146, 98, 6, 18, 1.0, 1.0],
    [140, 52, 6, 25, 1.0, 1.0], [138, -6, 7, 31, 0.9, 0.9], [136, -120, 10, 28, 0.7, 0.7]],
  river: [[-160, 650, 34, -3.0, 0.4, 0.4], [40, 664, 36, -3.1, 0.4, 0.4], [180, 654, 36, -3.2, 0.4, 0.4], [300, 662, 34, -3.3, 0.4, 0.4], [520, 648, 34, -3.4, 0.4, 0.4]],
  chan: [[-160, 650, 11, -7, 0.9, 0.9], [40, 664, 12, -7.2, 0.9, 0.9], [180, 654, 13, -7.4, 0.9, 0.9], [300, 662, 12, -7.6, 0.9, 0.9], [520, 648, 11, -8, 0.9, 0.9]],   /* 물길(강바닥) */
  hide: [[214, 214, 4, 10, 0.8, 0.8], [244, 230, 4, 15, 0.8, 0.8], [272, 242, 7, 21, 0.6, 0.6]] };   /* 상촌에서 동쪽 피난 골로 오르는 길 */
export const WATER_Y = -3.9;
/* 봉우리 · 둔덕: [x, z, 높이, 반지름] */
export const PEAKS = { west: { name: '서봉', x: 124, z: 206, h: 24, r: 21 }, east: { name: '동봉', x: 248, z: 194, h: 22, r: 20 }, north: { name: '북봉', x: 206, z: 116, h: 20, r: 18 } };
const BUMPS = [...Object.values(PEAKS).map((p) => [p.x, p.z, p.h, p.r]), [204, 640, 2.2, 7], [150, 592, 1.4, 9]];

const _seg = (P) => { const S = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz; S.push({ a, b, dx, dz, L2, L: Math.sqrt(L2) }); } return S; };
const VSEG = Object.fromEntries(Object.entries(VALLEYS).map(([k, P]) => [k, _seg(P)]));
function nearest(segs, x, z) {
  let best = 1e9, bs = null, bt = 0;
  for (const s of segs) { let t = ((x - s.a[0]) * s.dx + (z - s.a[1]) * s.dz) / s.L2; t = clamp(t, 0, 1); const cx = s.a[0] + s.dx * t, cz = s.a[1] + s.dz * t, d = (x - cx) * (x - cx) + (z - cz) * (z - cz); if (d < best) { best = d; bs = s; bt = t; } }
  const cx = bs.a[0] + bs.dx * bt, cz = bs.a[1] + bs.dz * bt, cr = bs.dx * (z - cz) - bs.dz * (x - cx), d = Math.sqrt(best);
  const p = [0, 0, 0, 0, 0, 0]; for (let i = 2; i < 6; i++) p[i] = lerp(bs.a[i], bs.b[i], bt); p[0] = cx; p[1] = cz;
  return [cr < 0 ? -d : d, p];
}
function smin(a, b, k) { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return lerp(b, a, h) - k * h * (1 - h); }
function mountain(x, z) {
  let m = 30 + 30 * ridged(x / 96, z / 96) + 10 * fbm(x / 34 + 7, z / 34 + 3);
  const ox = Math.max(0, -x, x - MAP_W), oz = Math.max(0, -z - 40); m += (ox + oz) * 0.32;
  if (z > 676) m = lerp(m, 6 + 14 * fbm(x / 40, z / 40), clamp((z - 676) / 30, 0, 1));   /* 강 건너(조선 쪽)는 낮은 언덕 */
  return m;
}
export function H(x, z) {
  let h = mountain(x, z);
  for (const k in VSEG) { const [d, p] = nearest(VSEG[k], x, z), ad = Math.abs(d), w = p[2], kk = d < 0 ? p[4] : p[5]; const carve = p[3] + (ad <= w ? 0 : kk * (ad - w) * (1 + 0.012 * (ad - w))) + (ad <= w ? 0.25 * fbm(x / 9, z / 9) : 0); h = smin(h, carve, k === 'chan' ? 2 : 5); }
  for (const b of BUMPS) { const d2 = ((x - b[0]) ** 2 + (z - b[1]) ** 2) / (b[3] * b[3]); if (d2 < 4) h += b[2] * Math.exp(-d2 * 1.3); }
  return h;
}
export function floorAt(x, z) { const [, p] = nearest(VSEG.main, x, z); return p[3]; }
export function mainD(x, z) { return nearest(VSEG.main, x, z); }
export function riverD(x, z) { return nearest(VSEG.chan, x, z)[0]; }
let GRID = null;
export function Hq(x, z) {
  if (!GRID) return H(x, z);
  const { x0, z0, cs, nx, nz, h } = GRID, fx = (x - x0) / cs, fz = (z - z0) / cs, ix = clamp(Math.floor(fx), 0, nx - 2), iz = clamp(Math.floor(fz), 0, nz - 2), tx = clamp(fx - ix, 0, 1), tz = clamp(fz - iz, 0, 1);
  const a = h[iz * nx + ix], b = h[iz * nx + ix + 1], c = h[(iz + 1) * nx + ix], d = h[(iz + 1) * nx + ix + 1];
  return lerp(lerp(a, b, tx), lerp(c, d, tx), tz);
}
export function losClear(ax, ay, az, bx, by, bz, step = 4) {
  const L = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.ceil(L / step));
  for (let i = 1; i < n; i++) { const t = i / n, x = lerp(ax, bx, t), z = lerp(az, bz, t), y = lerp(ay, by, t); if (Hq(x, z) > y + 0.4) return false; }
  return true;
}
export function slopeAt(x, z) { const e = 1.2; return Math.hypot(Hq(x + e, z) - Hq(x - e, z), Hq(x, z + e) - Hq(x, z - e)) / (2 * e); }

/* ───── 자리 이름 · 마을 ───── */
export const ZONES = [
  { id: 'river', name: '두만강', x: 70, z: 664 }, { id: 'naru', name: '나루', x: 176, z: 640 }, { id: 'gang', name: '강가 마을', x: 180, z: 604 },
  { id: 'mok', name: '하촌 어귀', x: 178, z: 520 }, { id: 'ha', name: '하촌', x: 170, z: 462 }, { id: 'jung', name: '중촌', x: 192, z: 386 },
  { id: 'jang', name: '상촌 어귀', x: 176, z: 298 }, { id: 'sang', name: '상촌', x: 184, z: 196 }, { id: 'west', name: '서봉', x: 124, z: 206 },
  { id: 'east', name: '동봉', x: 248, z: 194 }, { id: 'north', name: '북봉', x: 206, z: 116 }, { id: 'pass', name: '북쪽 고개', x: 138, z: 20 }, { id: 'refuge', name: '피난 골', x: 272, z: 242 }];
/* 집: [x, z, 돌림, 모양 0~2] — 상촌 여덟 채는 2장(알리기 · 흔적)에서 한 채씩 쓴다 */
export const VILLAGES = {
  gang: [[146, 606, 0.3, 0], [158, 594, -0.2, 1], [206, 602, 0.1, 2], [216, 590, -0.4, 0], [196, 618, 0.2, 1]],
  ha: [[150, 462, 0.4, 1], [158, 448, 0.1, 0], [194, 470, -0.3, 2], [202, 455, -0.1, 0]],
  jung: [[168, 380, 0.3, 0], [176, 366, 0.1, 1], [208, 392, -0.2, 2], [214, 376, -0.4, 0], [200, 404, 0, 1]],
  sang: [[162, 204, 0.5, 0], [170, 186, 0.2, 1], [160, 172, 0.7, 2], [206, 208, -0.4, 1], [214, 190, -0.2, 0], [202, 176, -0.6, 2], [176, 226, 0.1, 0], [198, 228, -0.1, 1]] };
export const SCHOOL = [186, 242, 0];

/* ───── 땅 색(여름) ───── */
const C = { meadow: new THREE.Color(0x8fb85a), meadow2: new THREE.Color(0xa8c468), slope: new THREE.Color(0x5e8a3e), forest: new THREE.Color(0x3f6a34), rock: new THREE.Color(0x8c8a80), road: new THREE.Color(0xb9a274), sand: new THREE.Color(0xcdbb8c), mud: new THREE.Color(0x8a7a52), field: new THREE.Color(0x7aa848), field2: new THREE.Color(0xc2b860), water: new THREE.Color(0x4f7f98), high: new THREE.Color(0x6a8a50) };
const near = (x, z, list, r) => list.some((v) => (x - v[0]) ** 2 + (z - v[1]) ** 2 < r * r);
const ALLH = Object.values(VILLAGES).flat();
export function groundColor(x, z, h, sl, out) {
  const [d] = mainD(x, z), n = fbm(x / 14, z / 14), n2 = fbm(x / 5 + 9, z / 5 + 4), up = h - floorAt(x, z);
  out.copy(C.meadow).lerp(C.meadow2, n2 * 0.6);
  out.lerp(C.slope, clamp((up - 2) / 10, 0, 1) * 0.85);
  out.lerp(C.forest, clamp((up - 8) / 18, 0, 1) * (0.45 + 0.4 * n));
  out.lerp(C.high, clamp((h - 50) / 20, 0, 1) * 0.5);
  out.lerp(C.rock, clamp((sl - 1.05) * 1.5, 0, 1));
  /* 밭: 마을 둘레 골짜기 바닥에 줄무늬 조각 */
  if (up < 2.5 && near(x, z, ALLH, 34) && !near(x, z, ALLH, 9) && Math.abs(d) > 4) { const strip = Math.floor((x * 0.7 + z * 0.3) / 6) % 3, pat = fbm(x / 22, z / 22); if (pat > 0.42) out.lerp(strip === 0 ? C.field2 : C.field, 0.75); }
  const rd = riverD(x, z); if (Math.abs(rd) < 22 && h < WATER_Y + 1.6) out.lerp(C.sand, 0.8 - 0.3 * n);
  if (Math.abs(d) < 2.6 && z < 652) out.lerp(C.road, 0.82 - 0.2 * n);
  if (near(x, z, ALLH, 6.5)) out.lerp(C.mud, 0.55);
  return out;
}
export function buildTerrain(scene, { x0 = -110, z0 = -150, x1 = MAP_W + 110, z1 = MAP_H + 70, cs = 2.5 } = {}) {
  const nx = Math.round((x1 - x0) / cs) + 1, nz = Math.round((z1 - z0) / cs) + 1, hh = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) hh[j * nx + i] = H(x0 + i * cs, z0 + j * cs);
  GRID = { x0, z0, cs, nx, nz, h: hh };
  const pos = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3), c = new THREE.Color(), sun = new THREE.Vector3(-0.45, 0.78, 0.44).normalize();
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, x = x0 + i * cs, z = z0 + j * cs, h = hh[k];
    const hl = hh[j * nx + Math.max(0, i - 1)], hr = hh[j * nx + Math.min(nx - 1, i + 1)], hu = hh[Math.max(0, j - 1) * nx + i], hd = hh[Math.min(nz - 1, j + 1) * nx + i];
    const gx = (hr - hl) / (2 * cs), gz = (hd - hu) / (2 * cs), sl = Math.hypot(gx, gz), nl = 1 / Math.sqrt(gx * gx + gz * gz + 1), lit = clamp((-gx * sun.x + sun.y - gz * sun.z) * nl, 0, 1);
    groundColor(x, z, h, sl, c); const s = 0.66 + 0.46 * lit; pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z; col[k * 3] = c.r * s; col[k * 3 + 1] = c.g * s; col[k * 3 + 2] = c.b * s; }
  const idx = new Uint32Array((nx - 1) * (nz - 1) * 6); let q = 0;
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, cc = a + nx, d = cc + 1; if (Math.abs(hh[a] - hh[d]) < Math.abs(hh[b] - hh[cc])) { idx[q++] = a; idx[q++] = cc; idx[q++] = d; idx[q++] = a; idx[q++] = d; idx[q++] = b; } else { idx[q++] = a; idx[q++] = cc; idx[q++] = b; idx[q++] = b; idx[q++] = cc; idx[q++] = d; } }
  const uv = new Float32Array(nx * nz * 2); for (let k = 0; k < nx * nz; k++) { uv[k * 2] = pos[k * 3] / 9; uv[k * 2 + 1] = pos[k * 3 + 2] / 9; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals();
  const mat0 = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, map: groundTex() }), CX = 6, CZ = 10; let m = null;
  for (let cj = 0; cj < CZ; cj++) for (let ci = 0; ci < CX; ci++) { const i0 = Math.floor(ci * (nx - 1) / CX), i1 = Math.floor((ci + 1) * (nx - 1) / CX), j0 = Math.floor(cj * (nz - 1) / CZ), j1 = Math.floor((cj + 1) * (nz - 1) / CZ), sub = new Uint32Array((i1 - i0) * (j1 - j0) * 6); let w = 0, lo = 1e9, hi = -1e9;
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const o = (j * (nx - 1) + i) * 6; for (let k = 0; k < 6; k++) { const v = idx[o + k]; sub[w++] = v; const y = hh[v]; if (y < lo) lo = y; if (y > hi) hi = y; } }
    const cg = new THREE.BufferGeometry(); for (const nm of ['position', 'color', 'uv', 'normal']) cg.setAttribute(nm, g.attributes[nm]); cg.setIndex(new THREE.BufferAttribute(sub, 1));
    const bx0 = x0 + i0 * cs, bx1 = x0 + i1 * cs, bz0 = z0 + j0 * cs, bz1 = z0 + j1 * cs; cg.boundingBox = new THREE.Box3(new THREE.Vector3(bx0, lo, bz0), new THREE.Vector3(bx1, hi, bz1)); cg.boundingSphere = new THREE.Sphere(); cg.boundingBox.getBoundingSphere(cg.boundingSphere);
    const cm = new THREE.Mesh(cg, mat0); cm.receiveShadow = true; scene.add(cm); if (!m) m = cm; }
  return { mesh: m, grid: GRID, mat: mat0 };
}
/* 두만강 물낯: 강 전체 한 장 + 물결(시간에 따라 흐르는 무늬) · 젖은 날엔 어둡게 */
export function buildWater(scene) {
  const tex = canvasTex(256, 256, (g) => { g.fillStyle = '#7fa6bc'; g.fillRect(0, 0, 256, 256); const r = rng(9); for (let i = 0; i < 260; i++) { const x = r() * 256, y = r() * 256, w = 10 + r() * 40; g.strokeStyle = `rgba(255,255,255,${0.08 + r() * 0.22})`; g.lineWidth = 1 + r() * 1.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 2 - r() * 3, x + w, y); g.stroke(); } for (let i = 0; i < 80; i++) { g.fillStyle = `rgba(30,60,80,${0.05 + r() * 0.08})`; g.fillRect(r() * 256, r() * 256, 18 + r() * 30, 2); } });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(26, 3);
  const g = new THREE.PlaneGeometry(800, 90, 1, 1); g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, color: 0xa8c4d4, roughness: 0.35, metalness: 0.05, transparent: true, opacity: 0.93 }));
  m.position.set(180, WATER_Y, 656); m.receiveShadow = true; scene.add(m);
  return { mesh: m, update(dt, wet = 0) { tex.offset.x -= dt * 0.012 * (1 + wet * 1.5); m.material.color.setRGB(lerp(0.66, 0.42, wet), lerp(0.77, 0.5, wet), lerp(0.83, 0.56, wet)); } };
}
/* 숲 바닥: 나무 밑을 짙게 */
export function shadeForestFloor(mesh, put) { if (!GRID) return; const { x0, z0, cs, nx, nz } = GRID, col = mesh.geometry.attributes.color, w = new Float32Array(nx * nz);
  for (const [x, z] of put) { const ci = Math.round((x - x0) / cs), cj = Math.round((z - z0) / cs); for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) { const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= nx || j >= nz) continue; const d = Math.hypot(di, dj); w[j * nx + i] = Math.min(1, w[j * nx + i] + Math.max(0, 0.42 - d * 0.13)); } }
  for (let k = 0; k < nx * nz; k++) { const t = w[k]; if (!t) continue; col.setXYZ(k, col.getX(k) * (1 - 0.38 * t), col.getY(k) * (1 - 0.3 * t), col.getZ(k) * (1 - 0.4 * t)); } col.needsUpdate = true; }
export function groundRing(scene, x, z, r0, r1, color, opacity = 0.85, seg = 40) {
  const g = new THREE.RingGeometry(r0, r1, seg, 1); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, Hq(x + p.getX(i), z + p.getZ(i)) + 0.14);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false })); m.position.set(x, 0, z); m.renderOrder = 3; scene.add(m); return m;
}
export function groundFan(scene, x, z, r, a0, a1, color, opacity = 0.3) {
  const n = 24, pos = [x, Hq(x, z) + 0.2, z], idx = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n), px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; pos.push(px, Hq(px, pz) + 0.2, pz); if (i) idx.push(0, i, i + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 2; scene.add(m); return m;
}

/* ───── 숲(여름): 블렌더 나무(bo_*, 없으면 청산리 나무를 여름빛으로) — 48 m 칸마다 한 덩이(청산리 방식) ───── */
const SUMMER = { leaf: 0x5f9a44, leaf2: 0x7fb050, bark: 0x6a5238 };
export function plantForest(scene, { avoid = () => false, seed = 1920, lite = false } = {}) {
  const r = rng(seed), put = [];
  const pick = (...names) => { for (const n of names) { const g = artGeo(n, SUMMER); if (g) return g; } return null; };
  const KIND = {
    birch: [pick('bo_birch', 'cs_birch'), pick('bo_birch_lo', 'cs_birch_lo')], birch2: [pick('bo_birch_b', 'bo_birch', 'cs_birch_b'), pick('bo_birch_lo', 'cs_birch_lo')],
    larch: [pick('bo_larch', 'cs_larch'), pick('bo_larch_lo', 'cs_larch_lo')], oak: [pick('bo_oak', 'cs_birch_b'), pick('bo_oak_lo', 'cs_birch_lo')], pine: [pick('bo_pine', 'cs_spruce'), pick('bo_pine_lo', 'cs_spruce_lo')] };
  const GROUND = { grass: pick('bo_grass', 'cs_grass_dry'), bush: pick('bo_bush', 'cs_bush_dry'), bush2: pick('bo_bush_b', 'bo_bush', 'cs_bush_dry'), fern: pick('bo_fern', 'bo_grass'), flowers: pick('bo_flowers', 'bo_grass'), reed: pick('bo_reed', 'cs_reeds') };
  const cone = artGeo('cs_tree_far', { leaf: 0x3f6a38, bark: 0x4a3a2a });
  const okTree = (x, z) => { const h = Hq(x, z), [d, vp] = mainD(x, z), w = Math.abs(d); if (w < vp[2] + 3) return false; if (Math.abs(riverD(x, z)) < 22 && h < WATER_Y + 3) return false; if (slopeAt(x, z) > 1.45) return false; if (avoid(x, z)) return false; return true; };
  const TS = 48, tiles = new Map(), tileOf = (x, z) => { const k = Math.floor(x / TS) + '_' + Math.floor(z / TS); let t = tiles.get(k); if (!t) { t = { cx: (Math.floor(x / TS) + 0.5) * TS, cz: (Math.floor(z / TS) + 0.5) * TS, tree: [], mid: [], far: [], ground: [], prop: [], deco: [] }; tiles.set(k, t); } return t; };
  /* 나무: 놀이 터(골짜기 둘레 · 봉우리) 촘촘히, 먼 산은 성기게 */
  const N = lite ? 2600 : 5200;
  for (let i = 0, tries = 0; i < N && tries < N * 9; tries++) { const x = -90 + r() * 540, z = -130 + r() * 820; if (!okTree(x, z)) continue; const h = Hq(x, z), up = h - floorAt(x, z), cl = fbm(x / 28, z / 28);
    if (up < 2.5 && r() < 0.85) continue; if (cl < 0.4 && r() < 0.7) continue; if (z > 676 && r() < 0.6) continue;
    const k = h > 48 ? (r() < 0.6 ? 'pine' : 'larch') : up > 14 ? ['oak', 'larch', 'pine', 'birch', 'oak'][Math.floor(r() * 5)] : ['birch', 'birch2', 'oak', 'birch', 'larch'][Math.floor(r() * 5)];
    const [full, lo] = KIND[k], s = 0.8 + r() * 0.55, ry = r() * 6.28, T = tileOf(x, z), t = [x, h - 0.15, z, s, ry];
    if (full) T.tree.push([full, t, k]); if (lo) T.mid.push([lo, t, k]); if (cone) T.far.push([cone, [x, h - 0.2, z, s * 1.8, ry], k === 'pine' ? 'pine' : 'cone']); put.push([x, z]); i++; }
  /* 풀 · 덤불 · 꽃 · 고사리(골짜기 바닥과 비탈 아래) · 강가 갈대 */
  const NG = lite ? 2600 : 5600;
  for (let i = 0, tries = 0; i < NG && tries < NG * 6; tries++) { const x = 60 + r() * 250, z = -20 + r() * 690; if (avoid(x, z)) continue; const [d] = mainD(x, z); if (Math.abs(d) < 3.4) continue; const h = Hq(x, z); if (h < WATER_Y + 0.6) continue; if (slopeAt(x, z) > 1.3) continue;
    const up = h - floorAt(x, z), nm = up > 6 ? (r() < 0.5 ? 'fern' : r() < 0.5 ? 'bush' : 'bush2') : r() < 0.58 ? 'grass' : r() < 0.45 ? 'flowers' : r() < 0.5 ? 'bush' : 'fern'; const g = GROUND[nm]; if (!g) continue;
    tileOf(x, z).ground.push([g, [x, h - 0.05, z, 0.7 + r() * 0.7, r() * 6.28], nm]); i++; }
  if (GROUND.reed) for (let x = -80; x < 440; x += lite ? 4 : 2.2) for (const side of [-1, 1]) { if (r() < 0.35) continue; const z0 = 656 + side * (14 + r() * 5) + Math.sin(x / 40) * 6, h = Hq(x, z0); if (h > WATER_Y + 1.8 || avoid(x, z0)) continue; tileOf(x, z0).ground.push([GROUND.reed, [x, h - 0.05, z0, 0.8 + r() * 0.6, r() * 6.28]]); }
  function addExtra(list) { for (const e of list) { const g = artGeo(e[0], e[7] || SUMMER); if (!g) continue; const y = Hq(e[1], e[2]) - 0.06 + (e[6] || 0); tileOf(e[1], e[2])[e[5] || 'prop'].push([g, [e[1], y, e[2], e[3] || 1, e[4] || 0], kindOf(e[0])]); } }
  function kindOf(nm) { const t = String(nm); for (const [re, k] of [[/birch_b/, 'birch2'], [/birch/, 'birch'], [/larch/, 'larch'], [/oak/, 'oak'], [/pine|spruce/, 'pine'], [/fern/, 'fern'], [/flower/, 'flowers'], [/reed/, 'reed'], [/bush/, 'bush'], [/grass/, 'grass']]) if (re.test(t)) return k; return ''; }
  function batch(items, shadow) { if (!items.length) return null; const ids = new Map(); let nv = 0, ni = 0; for (const [g] of items) if (!ids.has(g)) { ids.set(g, -1); nv += g.attributes.position.count; ni += g.index.count; }
    let m; try { m = new THREE.BatchedMesh(items.length, nv, ni, artMat); m.perObjectFrustumCulled = false; m.sortObjects = false; for (const g of ids.keys()) ids.set(g, m.addGeometry(g)); for (const [g, t] of items) { const id = m.addInstance(ids.get(g)); _o.position.set(t[0], t[1], t[2]); _o.scale.setScalar(t[3]); _o.rotation.set(0, t[4], 0); _o.updateMatrix(); m.setMatrixAt(id, _o.matrix); } m.computeBoundingSphere(); }
    catch (e) { console.warn('batch', e); return null; }
    m.userData.kinds = items.map((it) => it[2] || ''); m.castShadow = shadow && !lite; m.receiveShadow = true; scene.add(m); return m; }
  function build() { for (const T of tiles.values()) { T.mTree = batch([...T.tree, ...T.prop], true); T.mMid = batch(T.mid, false); T.mFar = batch(T.far, false); T.mGround = batch(T.ground, false); T.mDeco = batch(T.deco, false); } }
  const NEAR_R = lite ? 42 : 58;
  function lod(px, pz, k = 1) { for (const T of tiles.values()) { const d = Math.hypot(T.cx - px, T.cz - pz) - TS * 0.7, nearT = d < NEAR_R * k, midR = d < 240 * k;
      if (T.mTree) T.mTree.visible = nearT; if (T.mMid) T.mMid.visible = midR && !nearT; if (T.mFar) T.mFar.visible = !midR; if (T.mGround) T.mGround.visible = d < 46 * k; if (T.mDeco) T.mDeco.visible = d < 130 * k; } }
  /* 철 바꾸기(나무 · 풀): 낱개마다 색을 곱한다 — 0 · 1 그대로 · 2 가을(자작 · 잎갈 노랗게, 참나무 붉게, 솔은 그대로) · 3 겨울(잎 진 나무는 잿빛, 솔은 어둡게) */
  const SEA = { 2: { birch: [1.75, 1.2, 0.42], birch2: [1.7, 1.1, 0.4], larch: [1.65, 1.15, 0.45], oak: [1.9, 0.85, 0.38], pine: [0.92, 0.95, 0.9], cone: [1.5, 1.0, 0.5], grass: [1.55, 1.15, 0.55], flowers: [1.5, 1.1, 0.55], fern: [1.6, 0.95, 0.5], bush: [1.7, 0.9, 0.45], bush2: [1.6, 1.0, 0.45], reed: [1.4, 1.15, 0.7] },
    3: { birch: [1.35, 0.95, 0.85], birch2: [1.35, 0.95, 0.85], larch: [1.55, 0.88, 0.8], oak: [1.6, 0.85, 0.75], pine: [0.72, 0.84, 1.0], cone: [1.25, 1.0, 1.1], bush: [1.35, 0.75, 0.85], bush2: [1.35, 0.75, 0.85] } };
  const HIDE = { 3: { grass: 1, flowers: 1, fern: 1, reed: 1 } };   /* 겨울엔 풀 · 꽃 · 고사리 · 갈대가 눈에 묻힌다(곱하기 색으로는 하얗게 못 만든다) */
  let seaK = 0; const _c = new THREE.Color();
  function season(k = 0) { if (k === seaK) return; seaK = k; const tab = SEA[k];
    for (const T of tiles.values()) for (const m of [T.mTree, T.mMid, T.mFar, T.mGround, T.mDeco]) { if (!m || !m.setColorAt) continue; const ks = m.userData.kinds || [];
      for (let i = 0; i < ks.length; i++) { const c = tab && tab[ks[i]]; if (c) { const v = 0.9 + ((i * 2654435761) % 1000) / 5000; _c.setRGB(c[0] * v, c[1] * (0.95 + (v - 0.9) * 0.5), c[2]); } else _c.setRGB(1, 1, 1); try { m.setColorAt(i, _c); if (m.setVisibleAt) m.setVisibleAt(i, !(HIDE[k] && HIDE[k][ks[i]])); } catch (e) { break; } } } }
  return { put, tiles, addExtra, build, lod, season };
}

/* ───── 하늘 · 먼 산(여름 — 눈 없음) · 구름 ───── */
export function farRing(scene, seed = 7) {
  const r = rng(seed), far = new THREE.Group(); scene.add(far);
  const sg = new THREE.SphereGeometry(900, 32, 14), sp = sg.attributes.position, sc = new Float32Array(sp.count * 3); sg.setAttribute('color', new THREE.BufferAttribute(sc, 3));
  const sky = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); sky.renderOrder = -3; far.add(sky);
  const cT = new THREE.Color(), cL = new THREE.Color(), cS = new THREE.Color(), cc = new THREE.Color();
  function paint(top, low, sunC, sunDir = [-0.5, 0.35, 0.4], k = 0.45) { cT.set(top); cL.set(low); cS.set(sunC); const sd = new THREE.Vector3(...sunDir).normalize(); for (let i = 0; i < sp.count; i++) { const x = sp.getX(i) / 900, y = sp.getY(i) / 900, z = sp.getZ(i) / 900, t = clamp(y / 0.55, 0, 1); cc.copy(cL).lerp(cT, Math.pow(t, 0.7)); const s = Math.max(0, x * sd.x + y * sd.y + z * sd.z); cc.lerp(cS, Math.pow(s, 6) * k); sc[i * 3] = cc.r; sc[i * 3 + 1] = cc.g; sc[i * 3 + 2] = cc.b; } sg.attributes.color.needsUpdate = true; }
  function ridge(R, hmin, hmax, c, topC, seed2) { const N = 140, hs = []; let h = (hmin + hmax) / 2; for (let i = 0; i < N; i++) { h = clamp(h + (Math.sin(i * 1.37 + seed2) + (r() - 0.5) * 1.8) * (hmax - hmin) * 0.16, hmin, hmax); hs.push(h); }
    const pos = [], col = [], idx = [], c0 = new THREE.Color(c), ct = new THREE.Color(topC);
    for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2, hh = hs[i % N]; pos.push(Math.cos(a) * R, -20, Math.sin(a) * R, Math.cos(a) * R, hh, Math.sin(a) * R); col.push(c0.r, c0.g, c0.b, ct.r, ct.g, ct.b); if (i < N) { const b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false, depthWrite: false })); m.renderOrder = -2; far.add(m); return m; }
  const ridges = [ridge(860, 70, 170, 0x9aaec0, 0xb4c4d2, 1), ridge(800, 44, 120, 0x7e98a2, 0x96aeb4, 4), ridge(740, 24, 70, 0x60806a, 0x78967a, 9)];
  /* 구름: 부드러운 덩이 스프라이트 — 바람에 천천히 흐른다 */
  const ctex = canvasTex(256, 128, (g) => { const q = rng(33); for (let i = 0; i < 26; i++) { const x = 30 + q() * 196, y = 50 + q() * 40 - Math.abs(x - 128) * 0.12, rr = 18 + q() * 30, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.6, 'rgba(250,250,255,.55)'); gr.addColorStop(1, 'rgba(240,244,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128); } });
  const clouds = []; for (let i = 0; i < 22; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctex, transparent: true, depthWrite: false, fog: false, color: 0xffffff, opacity: 0.9 })); const a = r() * 6.28, R = 420 + r() * 300, w = 160 + r() * 200; s.position.set(Math.cos(a) * R, 150 + r() * 120, Math.sin(a) * R); s.scale.set(w, w * 0.42, 1); s.renderOrder = -1; far.add(s); clouds.push({ s, a, R, sp: 0.004 + r() * 0.006 }); }
  paint(0x5f9fe0, 0xdfeaf2, 0xfff0c8);
  function setClouds(col, op) { for (const c of clouds) { c.s.material.color.set(col); c.s.material.opacity = op; } }
  function update(cam, dt = 0) { far.position.set(cam.position.x, 0, cam.position.z); for (const c of clouds) { c.a += c.sp * dt; c.s.position.x = Math.cos(c.a) * c.R; c.s.position.z = Math.sin(c.a) * c.R; } }
  return { far, sky, paint, update, ridges, setClouds, clouds };
}

/* ───── 작은 지도 그림 ───── */
export function mapImage(scale = 0.5) {
  const w = Math.round(MAP_W * scale), h = Math.round(MAP_H * scale), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), im = g.createImageData(w, h), c = new THREE.Color();
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = i / scale, z = j / scale, hh = Hq(x, z), sl = slopeAt(x, z), lit = clamp(0.75 + (Hq(x - 2, z - 2) - Hq(x + 2, z + 2)) * 0.12, 0.35, 1.25); groundColor(x, z, hh, sl, c); if (hh < WATER_Y) c.set(0x4f7f98); const k = (j * w + i) * 4; im.data[k] = clamp(c.r * lit * 255, 0, 255); im.data[k + 1] = clamp(c.g * lit * 255, 0, 255); im.data[k + 2] = clamp(c.b * lit * 255, 0, 255); im.data[k + 3] = 255; }
  g.putImageData(im, 0, 0);
  return cv;
}
