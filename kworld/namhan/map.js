/* 남한산성 — 마흔이레 · 성 지도 한 장(440×440, 2026-12-08 설계 「큰판셋 v1」 ④ C-3)
   좌표: x 동쪽(+) · z 남쪽(+) · y 위. 산 꼭대기에 오목한 분지가 있고, 둘레 능선을 성벽이 한 바퀴 두른다.
   성 안: 행궁(가운데 조금 서남) · 곳간과 마구간 · 장터와 우물 · 민가 골목(동쪽 · 북쪽) · 장대(서쪽 높은 봉우리) · 네 문(동 · 서 · 남 · 북).
   성 밖: 눈 덮인 비탈과 적 진영. 남문 아래로 꼬불꼬불한 산길(첫날 밤 수레가 오르는 길).
   높이는 함수 하나(H). 능선(성벽 자리)은 각도마다 반지름 R(θ). 한 줄 가운데 슬래시 두 개 주석 금지(블록 주석만). */
import * as THREE from 'three';
import { clamp, lerp, rng, artGeo, artMat, canvasTex, groundTex } from '../scene/kit.js';
const _o = new THREE.Object3D();

export const MAP_W = 440, MAP_H = 440;
export const C = [220, 206];

/* ───── 무늬 ───── */
function hash(ix, iz) { let h = Math.imul(ix, 374761393) + Math.imul(iz, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, z) { const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz); const a = hash(ix, iz), b = hash(ix + 1, iz), c = hash(ix, iz + 1), d = hash(ix + 1, iz + 1); return lerp(lerp(a, b, u), lerp(c, d, u), v); }
export function fbm(x, z) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < 4; i++) { s += a * vnoise(x * f, z * f); f *= 2.03; a *= 0.5; } return s / 0.9375; }
function ridged(x, z) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < 4; i++) { s += a * (1 - Math.abs(vnoise(x * f + 31, z * f + 17) * 2 - 1)); f *= 2.1; a *= 0.5; } return s / 0.9375; }
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const angD = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

/* ───── 성벽 자리: 각도마다 반지름 ───── */
export function R(th) { return 104 + 9 * Math.sin(2 * th + 0.6) + 6 * Math.sin(3 * th + 1.3) + 3.5 * Math.sin(5 * th + 0.4); }
export const polar = (x, z) => { const dx = x - C[0], dz = z - C[1]; return [Math.atan2(dz, dx), Math.hypot(dx, dz)]; };
export const ringAt = (th, k = 1) => [C[0] + Math.cos(th) * R(th) * k, C[1] + Math.sin(th) * R(th) * k];
/* 네 문 — 남문(임금이 들어온 문) · 서문(마지막 날 나가는 문, 삼전도 쪽) · 동문(가장 낮은 곳, 물이 나가는 골) · 북문 */
export const GATES = {
  S: { k: 'S', name: '남문', ang: Math.PI / 2 + 0.12, flag: 0xc8402e, side: 's' },
  E: { k: 'E', name: '동문', ang: 0.22, flag: 0x2f5fa8, side: 'e' },
  N: { k: 'N', name: '북문', ang: -Math.PI / 2 - 0.15, flag: 0x2a2a30, side: 'n' },
  W: { k: 'W', name: '서문', ang: Math.PI - 0.42, flag: 0xf2f0e8, side: 'w' } };
for (const g of Object.values(GATES)) { const [x, z] = ringAt(g.ang); g.x = x; g.z = z; const [ix, iz] = ringAt(g.ang, 0.9); g.ix = ix; g.iz = iz; const [ox, oz] = ringAt(g.ang, 1.08); g.ox = ox; g.oz = oz; g.half = 5.4 / R(g.ang); }
/* 성벽 네 쪽(깃발과 군사 기운) — 각도로 나눈다 */
export const SIDES = [{ k: 'n', name: '북쪽', ang: -Math.PI / 2 }, { k: 'e', name: '동쪽', ang: 0 }, { k: 's', name: '남쪽', ang: Math.PI / 2 }, { k: 'w', name: '서쪽', ang: Math.PI }];
export const sideOf = (x, z) => { const [th] = polar(x, z); let best = SIDES[0], bd = 9; for (const s of SIDES) { const d = Math.abs(angD(th, s.ang)); if (d < bd) { bd = d; best = s; } } return best; };

/* ───── 성 안 자리 ───── */
const off = (dx, dz) => [C[0] + dx, C[1] + dz];
export const PLACES = {
  palace: { name: '행궁', ...xz(off(-26, 24)), r: 14 },
  granary: { name: '곳간', ...xz(off(18, 42)), r: 8 },
  stable: { name: '마구간', ...xz(off(42, 46)), r: 8 },
  market: { name: '장터', ...xz(off(10, -6)), r: 10 },
  well: { name: '우물', ...xz(off(-4, 6)), r: 3 },
  alley: { name: '민가 골목', ...xz(off(54, -6)), r: 16 },
  north: { name: '북쪽 민가', ...xz(off(-16, -42)), r: 12 },
  jangdae: { name: '장대', ...xz(ringAt(Math.PI + 0.1, 0.86)), r: 7 },
  woodpile: { name: '땔감 더미', ...xz(off(6, 20)), r: 4 } };
function xz(p) { return { x: p[0], z: p[1] }; }
/* 민가: 동쪽 골목 · 북쪽 · 장터 둘레 [x, z, 돌림, 종류] */
export const HOUSES = (() => { const r = rng(1637), out = [];
  for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.22, rr = 40 + (i % 3) * 12; out.push([C[0] + Math.cos(a) * rr + 14, C[1] + Math.sin(a) * rr * 0.9 + 4, -a + Math.PI / 2 + (r() - 0.5) * 0.3, i % 4 === 3 ? 'tile' : i % 2 ? 'b' : 'a']); }
  for (let i = 0; i < 6; i++) { const x = C[0] - 40 + i * 11 + (r() - 0.5) * 3, z = C[1] - 44 - (i % 2) * 10; out.push([x, z, (r() - 0.5) * 0.4, i === 2 ? 'tile' : i % 2 ? 'a' : 'b']); }
  out.push([C[0] + 28, C[1] - 14, 0.3, 'a'], [C[0] - 8, C[1] - 22, -0.2, 'b']);
  return out; })();
/* 군막: 문마다 안쪽 */
export const TENTS = Object.values(GATES).flatMap((g) => { const a = g.ang; return [0.82, 0.78].map((k, i) => { const [x, z] = ringAt(a + (i ? 0.07 : -0.07), k); return [x, z, -a - Math.PI / 2]; }); });
/* 화톳불 넷(닷새째 밤) — 네 쪽 성벽 안쪽 발치 */
export const FIRES = SIDES.map((s) => { const a = s.ang + (s.k === 'w' ? 0.32 : s.k === 's' ? -0.24 : 0.1), [x, z] = ringAt(a, 0.86); return { k: s.k, name: s.name, x, z, ang: a }; });

/* ───── 길 ───── */
const gS = GATES.S;
export const ROAD = [[gS.x + 66, MAP_H + 6], [gS.x + 58, gS.z + 128], [gS.x + 18, gS.z + 104], [gS.x + 40, gS.z + 70], [gS.x + 12, gS.z + 44], [gS.ox + 2, gS.oz + 6], [gS.ox, gS.oz], [gS.x, gS.z], [gS.ix, gS.iz]];
const INNER = [
  [[gS.ix, gS.iz], [PLACES.palace.x + 4, PLACES.palace.z + 18], [PLACES.palace.x + 2, PLACES.palace.z + 8]],
  [[PLACES.palace.x + 14, PLACES.palace.z + 12], [PLACES.market.x, PLACES.market.z + 6], [PLACES.market.x + 30, PLACES.market.z], [GATES.E.ix, GATES.E.iz]],
  [[PLACES.market.x, PLACES.market.z], [PLACES.north.x + 8, PLACES.north.z + 8], [GATES.N.ix, GATES.N.iz]],
  [[PLACES.palace.x - 6, PLACES.palace.z + 6], [GATES.W.ix + 6, GATES.W.iz + 8], [GATES.W.ix, GATES.W.iz]],
  [[PLACES.palace.x - 8, PLACES.palace.z - 2], [PLACES.jangdae.x + 12, PLACES.jangdae.z + 4], [PLACES.jangdae.x, PLACES.jangdae.z]],
  [[PLACES.market.x + 6, PLACES.market.z + 8], [PLACES.granary.x, PLACES.granary.z - 6], [PLACES.stable.x, PLACES.stable.z - 6]],
  [[gS.ix, gS.iz], [PLACES.granary.x - 2, PLACES.granary.z + 10]]];
export const PATHS = [ROAD, ...INNER];
const segsOf = (P) => { const S = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dz = b[1] - a[1]; S.push({ a, dx, dz, L2: dx * dx + dz * dz }); } return S; };
const PSEG = PATHS.map(segsOf), RSEG = PSEG[0];
function segD(segs, x, z) { let best = 1e9; for (const s of segs) { const t = s.L2 ? clamp(((x - s.a[0]) * s.dx + (z - s.a[1]) * s.dz) / s.L2, 0, 1) : 0, d = Math.hypot(x - s.a[0] - s.dx * t, z - s.a[1] - s.dz * t); if (d < best) best = d; } return best; }
export const roadD = (x, z) => segD(RSEG, x, z);
export const pathD = (x, z) => { let b = 1e9; for (const s of PSEG) { const d = segD(s, x, z); if (d < b) b = d; } return b; };

/* ───── 적 진영(성 밖) ───── */
export const CAMPS = [
  { k: 'sw', name: '서쪽 강가 진영', ang: Math.PI - 0.15, d: 128, n: 9, big: true },
  { k: 'se', name: '남쪽 산 아래 진영', ang: Math.PI / 2 - 0.45, d: 120, n: 7 },
  { k: 'n', name: '북쪽 길목 진영', ang: -Math.PI / 2 + 0.2, d: 118, n: 6 },
  { k: 'e', name: '동쪽 골 진영', ang: 0.62, d: 124, n: 5 }];
for (const c of CAMPS) { const rr = R(c.ang) + c.d; c.x = C[0] + Math.cos(c.ang) * rr; c.z = C[1] + Math.sin(c.ang) * rr; }

/* ───── 높이 ───── */
function crest(th) {
  let h = 49 + 10 * Math.exp(-(angD(th, Math.PI + 0.08) ** 2) / 0.1) + 2.6 * Math.sin(4 * th + 0.5) + 1.6 * Math.sin(7 * th + 2);
  for (const g of Object.values(GATES)) h -= (g.k === 'E' ? 7 : 4.5) * Math.exp(-(angD(th, g.ang) ** 2) / 0.012);
  h -= 4 * Math.exp(-(angD(th, 0.22) ** 2) / 0.06);   /* 동문 골 — 물이 나가는 낮은 곳 */
  return h;
}
const FLATS = [[PLACES.palace.x, PLACES.palace.z, 20], [PLACES.granary.x, PLACES.granary.z, 9], [PLACES.stable.x, PLACES.stable.z, 9], [PLACES.market.x, PLACES.market.z, 13], [PLACES.jangdae.x, PLACES.jangdae.z, 8], ...HOUSES.map((h) => [h[0], h[1], 6])];
function rawH(x, z) {
  const [th, r] = polar(x, z), Rr = R(th), u = r / Rr, cr = crest(th);
  let h;
  if (u <= 1) { const fl = 31 + 4 * fbm(x / 46, z / 46) - 2.2 * Math.exp(-(angD(th, 0.22) ** 2) / 0.05) * sstep(0.2, 0.9, u); const t = sstep(0.42, 1.0, u); h = lerp(fl, cr, Math.pow(t, 1.5)) + 0.6 * fbm(x / 9, z / 9); }
  else { const d = r - Rr, rough = clamp(d / 30, 0, 1) * clamp((roadD(x, z) - 6) / 16, 0, 1); h = cr - 44 * (1 - Math.exp(-d / 58)) + rough * (9 * ridged(x / 70, z / 70) - 3 + 4 * fbm(x / 22, z / 22)); }
  return h;
}
const FLATH = FLATS.map((f) => rawH(f[0], f[1]));
export function H(x, z) {
  let h = rawH(x, z);
  for (let i = 0; i < FLATS.length; i++) { const f = FLATS[i], d = Math.hypot(x - f[0], z - f[1]); if (d < f[2] * 1.6) h = lerp(FLATH[i], h, sstep(f[2] * 0.75, f[2] * 1.6, d)); }
  const rd = roadD(x, z); if (rd < 5) { const [, r] = polar(x, z); if (r > 40) h -= (1 - rd / 5) * 0.35; }
  return h;
}
export const WALL_H = 4.6;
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
/* 성벽 띠: 안쪽이면 음수, 바깥이면 양수(미터). 문 앞은 열려 있으면 지나간다 */
export function wallD(x, z) { const [th, r] = polar(x, z); return r - R(th); }
export function gateAt(x, z) { const [th] = polar(x, z); for (const g of Object.values(GATES)) if (Math.abs(angD(th, g.ang)) < g.half) return g; return null; }
/* 성벽 윗길 높이(그 각도의 능선 + 벽 높이) */
export function wallTop(th) { const [x, z] = ringAt(th); return Hq(x, z) + WALL_H; }

/* ───── 땅 색(한겨울 — 눈) ───── */
const CC = { snow: new THREE.Color(0xf1f4f8), snow2: new THREE.Color(0xe2e9f1), shade: new THREE.Color(0xc4d0de), rock: new THREE.Color(0x8e9096), road: new THREE.Color(0xb6ab98), mud: new THREE.Color(0xa49884), yard: new THREE.Color(0xd9d3c6), forest: new THREE.Color(0xb7c2c8), camp: new THREE.Color(0xa59c8a) };
const nearL = (x, z, list, r) => list.some((v) => (x - v[0]) ** 2 + (z - v[1]) ** 2 < r * r);
export function groundColor(x, z, h, sl, out) {
  const n = fbm(x / 14, z / 14), n2 = fbm(x / 5 + 9, z / 5 + 4);
  out.copy(CC.snow).lerp(CC.snow2, n2 * 0.7);
  out.lerp(CC.shade, clamp((sl - 0.35) * 1.4, 0, 1) * 0.7);
  out.lerp(CC.rock, clamp((sl - 1.0) * 1.6, 0, 1) * (0.5 + 0.4 * n));
  const [, r] = polar(x, z), wd = wallD(x, z);
  if (wd < -2 && r < 92) { if (nearL(x, z, HOUSES, 8)) out.lerp(CC.yard, 0.55); if (Math.hypot(x - PLACES.market.x, z - PLACES.market.z) < 13) out.lerp(CC.yard, 0.6 - 0.2 * n); if (Math.hypot(x - PLACES.palace.x, z - PLACES.palace.z) < 18) out.lerp(CC.yard, 0.62); }
  const pd = pathD(x, z); if (pd < 2.6) out.lerp(CC.road, (1 - pd / 2.6) * (0.78 - 0.25 * n2));
  if (Math.abs(wd) < 3.2) out.lerp(CC.shade, 0.25);
  for (const c of CAMPS) { const d = Math.hypot(x - c.x, z - c.z); if (d < 26) out.lerp(CC.camp, (1 - d / 26) * 0.7 * (0.6 + 0.4 * n)); }
  return out;
}
export function buildTerrain(scene, { x0 = -160, z0 = -160, x1 = MAP_W + 160, z1 = MAP_H + 160, cs = 2.5 } = {}) {
  const nx = Math.round((x1 - x0) / cs) + 1, nz = Math.round((z1 - z0) / cs) + 1, hh = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) hh[j * nx + i] = H(x0 + i * cs, z0 + j * cs);
  GRID = { x0, z0, cs, nx, nz, h: hh };
  const pos = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3), c = new THREE.Color(), sun = new THREE.Vector3(-0.45, 0.78, 0.44).normalize();
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, x = x0 + i * cs, z = z0 + j * cs, h = hh[k];
    const hl = hh[j * nx + Math.max(0, i - 1)], hr = hh[j * nx + Math.min(nx - 1, i + 1)], hu = hh[Math.max(0, j - 1) * nx + i], hd = hh[Math.min(nz - 1, j + 1) * nx + i];
    const gx = (hr - hl) / (2 * cs), gz = (hd - hu) / (2 * cs), sl = Math.hypot(gx, gz), nl = 1 / Math.sqrt(gx * gx + gz * gz + 1), lit = clamp((-gx * sun.x + sun.y - gz * sun.z) * nl, 0, 1);
    groundColor(x, z, h, sl, c); const s = 0.72 + 0.36 * lit; pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z; col[k * 3] = c.r * s; col[k * 3 + 1] = c.g * s; col[k * 3 + 2] = c.b * s * 1.02; }
  const idx = new Uint32Array((nx - 1) * (nz - 1) * 6); let q = 0;
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, cc = a + nx, d = cc + 1; if (Math.abs(hh[a] - hh[d]) < Math.abs(hh[b] - hh[cc])) { idx[q++] = a; idx[q++] = cc; idx[q++] = d; idx[q++] = a; idx[q++] = d; idx[q++] = b; } else { idx[q++] = a; idx[q++] = cc; idx[q++] = b; idx[q++] = b; idx[q++] = cc; idx[q++] = d; } }
  const uv = new Float32Array(nx * nz * 2); for (let k = 0; k < nx * nz; k++) { uv[k * 2] = pos[k * 3] / 9; uv[k * 2 + 1] = pos[k * 3 + 2] / 9; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals();
  const mat0 = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, map: groundTex() }), CX = 8, CZ = 8; let m = null;
  for (let cj = 0; cj < CZ; cj++) for (let ci = 0; ci < CX; ci++) { const i0 = Math.floor(ci * (nx - 1) / CX), i1 = Math.floor((ci + 1) * (nx - 1) / CX), j0 = Math.floor(cj * (nz - 1) / CZ), j1 = Math.floor((cj + 1) * (nz - 1) / CZ), sub = new Uint32Array((i1 - i0) * (j1 - j0) * 6); let w = 0, lo = 1e9, hi = -1e9;
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const o = (j * (nx - 1) + i) * 6; for (let k = 0; k < 6; k++) { const v = idx[o + k]; sub[w++] = v; const y = hh[v]; if (y < lo) lo = y; if (y > hi) hi = y; } }
    const cg = new THREE.BufferGeometry(); for (const nm of ['position', 'color', 'uv', 'normal']) cg.setAttribute(nm, g.attributes[nm]); cg.setIndex(new THREE.BufferAttribute(sub, 1));
    const bx0 = x0 + i0 * cs, bx1 = x0 + i1 * cs, bz0 = z0 + j0 * cs, bz1 = z0 + j1 * cs; cg.boundingBox = new THREE.Box3(new THREE.Vector3(bx0, lo, bz0), new THREE.Vector3(bx1, hi, bz1)); cg.boundingSphere = new THREE.Sphere(); cg.boundingBox.getBoundingSphere(cg.boundingSphere);
    const cm = new THREE.Mesh(cg, mat0); cm.receiveShadow = true; scene.add(cm); if (!m) m = cm; }
  return { mesh: m, grid: GRID, mat: mat0 };
}
export function shadeFloor(mesh, put) { if (!GRID) return; const { x0, z0, cs, nx, nz } = GRID, col = mesh.geometry.attributes.color, w = new Float32Array(nx * nz);
  for (const [x, z] of put) { const ci = Math.round((x - x0) / cs), cj = Math.round((z - z0) / cs); for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) { const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= nx || j >= nz) continue; const d = Math.hypot(di, dj); w[j * nx + i] = Math.min(1, w[j * nx + i] + Math.max(0, 0.36 - d * 0.12)); } }
  for (let k = 0; k < nx * nz; k++) { const t = w[k]; if (!t) continue; col.setXYZ(k, col.getX(k) * (1 - 0.26 * t), col.getY(k) * (1 - 0.2 * t), col.getZ(k) * (1 - 0.14 * t)); } col.needsUpdate = true; }
export function groundRing(scene, x, z, r0, r1, color, opacity = 0.85, seg = 40) {
  const g = new THREE.RingGeometry(r0, r1, seg, 1); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, Hq(x + p.getX(i), z + p.getZ(i)) + 0.14);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false })); m.position.set(x, 0, z); m.renderOrder = 3; scene.add(m); return m;
}

/* ───── 소나무 숲(눈 얹힌) — 48 m 칸마다 한 덩이 ───── */
const PINE = { leaf: 0x35583e, leaf2: 0x46694a, bark: 0x7a4a32 };
export function plantForest(scene, { avoid = () => false, seed = 1636, lite = false } = {}) {
  const r = rng(seed), put = [];
  const pick = (...names) => { for (const n of names) { const g = artGeo(n, PINE); if (g) return g; } return null; };
  const KIND = { pine: [pick('nh_pine', 'cs_spruce'), pick('nh_pine_lo', 'cs_spruce_lo')], pine2: [pick('nh_pine_b', 'nh_pine', 'cs_spruce'), pick('nh_pine_lo', 'cs_spruce_lo')], bare: [pick('nh_bare', 'cs_birch_b'), pick('nh_pine_lo', 'cs_birch_lo')] };
  const ROCK = pick('nh_rock_snow'), DRIFT = pick('nh_drift');
  const cone = artGeo('cs_tree_far', { leaf: 0x3e5a46, bark: 0x4a3a2a });
  const TS = 48, tiles = new Map(), tileOf = (x, z) => { const k = Math.floor(x / TS) + '_' + Math.floor(z / TS); let t = tiles.get(k); if (!t) { t = { cx: (Math.floor(x / TS) + 0.5) * TS, cz: (Math.floor(z / TS) + 0.5) * TS, tree: [], mid: [], far: [], ground: [], prop: [] }; tiles.set(k, t); } return t; };
  const okTree = (x, z) => { const wd = wallD(x, z); if (Math.abs(wd) < 7) return false; if (pathD(x, z) < 4.5) return false; if (slopeAt(x, z) > 1.3) return false; return !avoid(x, z); };
  const N = lite ? 2400 : 4600;
  for (let i = 0, tries = 0; i < N && tries < N * 8; tries++) { const x = -140 + r() * (MAP_W + 280), z = -140 + r() * (MAP_H + 280); if (!okTree(x, z)) continue; const wd = wallD(x, z), cl = fbm(x / 30, z / 30);
    if (wd < 0) { if (wd > -18 ? r() < 0.55 : r() < 0.86) continue; } else if (cl < 0.38 && r() < 0.7) continue;
    const h = Hq(x, z), k = r() < 0.16 ? 'bare' : r() < 0.5 ? 'pine' : 'pine2', [full, lo] = KIND[k], s = 0.85 + r() * 0.5, ry = r() * 6.28, T = tileOf(x, z), t = [x, h - 0.2, z, s, ry];
    if (full) T.tree.push([full, t]); if (lo) T.mid.push([lo, t]); if (cone) T.far.push([cone, [x, h - 0.2, z, s * 1.8, ry]]); put.push([x, z]); i++; }
  const NG = lite ? 300 : 700;
  for (let i = 0, tries = 0; i < NG && tries < NG * 6; tries++) { const x = -60 + r() * (MAP_W + 120), z = -60 + r() * (MAP_H + 120); if (Math.abs(wallD(x, z)) < 5 || pathD(x, z) < 4 || avoid(x, z)) continue; const g = r() < 0.5 ? ROCK : DRIFT; if (!g) continue; tileOf(x, z).ground.push([g, [x, Hq(x, z) - 0.15, z, 0.6 + r() * 0.9, r() * 6.28]]); i++; }
  function addExtra(list) { for (const e of list) { const g = artGeo(e[0], e[7] || PINE); if (!g) continue; const y = Hq(e[1], e[2]) - 0.06 + (e[6] || 0); tileOf(e[1], e[2])[e[5] || 'prop'].push([g, [e[1], y, e[2], e[3] || 1, e[4] || 0]]); } }
  function batch(items, shadow) { if (!items.length) return null; const ids = new Map(); let nv = 0, ni = 0; for (const [g] of items) if (!ids.has(g)) { ids.set(g, -1); nv += g.attributes.position.count; ni += g.index.count; }
    let m; try { m = new THREE.BatchedMesh(items.length, nv, ni, artMat); m.perObjectFrustumCulled = false; m.sortObjects = false; for (const g of ids.keys()) ids.set(g, m.addGeometry(g)); for (const [g, t] of items) { const id = m.addInstance(ids.get(g)); _o.position.set(t[0], t[1], t[2]); _o.scale.setScalar(t[3]); _o.rotation.set(0, t[4], 0); _o.updateMatrix(); m.setMatrixAt(id, _o.matrix); } m.computeBoundingSphere(); }
    catch (e) { console.warn('batch', e); return null; }
    m.castShadow = shadow && !lite; m.receiveShadow = true; scene.add(m); return m; }
  function build() { for (const T of tiles.values()) { T.mTree = batch([...T.tree, ...T.prop], true); T.mMid = batch(T.mid, false); T.mFar = batch(T.far, false); T.mGround = batch(T.ground, false); } }
  const NEAR_R = lite ? 46 : 64;
  function lod(px, pz, k = 1) { for (const T of tiles.values()) { const d = Math.hypot(T.cx - px, T.cz - pz) - TS * 0.7, nearT = d < NEAR_R * k, midR = d < 260 * k;
      if (T.mTree) T.mTree.visible = nearT; if (T.mMid) T.mMid.visible = midR && !nearT; if (T.mFar) T.mFar.visible = !midR; if (T.mGround) T.mGround.visible = d < 120 * k; } }
  return { put, tiles, addExtra, build, lod };
}

/* ───── 하늘 · 먼 산(눈 덮인) · 구름 ───── */
export function farRing(scene, seed = 7) {
  const r = rng(seed), far = new THREE.Group(); scene.add(far);
  const sg = new THREE.SphereGeometry(900, 32, 14), sp = sg.attributes.position, sc = new Float32Array(sp.count * 3); sg.setAttribute('color', new THREE.BufferAttribute(sc, 3));
  const sky = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); sky.renderOrder = -3; far.add(sky);
  const cT = new THREE.Color(), cL = new THREE.Color(), cS = new THREE.Color(), cc = new THREE.Color();
  function paint(top, low, sunC, sunDir = [-0.5, 0.35, 0.4], k = 0.45) { cT.set(top); cL.set(low); cS.set(sunC); const sd = new THREE.Vector3(...sunDir).normalize(); for (let i = 0; i < sp.count; i++) { const x = sp.getX(i) / 900, y = sp.getY(i) / 900, z = sp.getZ(i) / 900, t = clamp(y / 0.55, 0, 1); cc.copy(cL).lerp(cT, Math.pow(t, 0.7)); const s = Math.max(0, x * sd.x + y * sd.y + z * sd.z); cc.lerp(cS, Math.pow(s, 6) * k); sc[i * 3] = cc.r; sc[i * 3 + 1] = cc.g; sc[i * 3 + 2] = cc.b; } sg.attributes.color.needsUpdate = true; }
  function ridge(R0, hmin, hmax, c, topC, seed2) { const N = 140, hs = []; let h = (hmin + hmax) / 2; for (let i = 0; i < N; i++) { h = clamp(h + (Math.sin(i * 1.37 + seed2) + (r() - 0.5) * 1.8) * (hmax - hmin) * 0.16, hmin, hmax); hs.push(h); }
    const pos = [], col = [], idx = [], c0 = new THREE.Color(c), ct = new THREE.Color(topC);
    for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2, hh = hs[i % N]; pos.push(Math.cos(a) * R0, -20, Math.sin(a) * R0, Math.cos(a) * R0, hh, Math.sin(a) * R0); col.push(c0.r, c0.g, c0.b, ct.r, ct.g, ct.b); if (i < N) { const b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false, depthWrite: false })); m.renderOrder = -2; far.add(m); return m; }
  const ridges = [ridge(860, 60, 150, 0x9eabbb, 0xe8eef4, 1), ridge(800, 40, 110, 0x8496a4, 0xd4dde6, 4), ridge(740, 20, 66, 0x6e8290, 0xc0ccd6, 9)];
  const ctex = canvasTex(256, 128, (g) => { const q = rng(33); for (let i = 0; i < 26; i++) { const x = 30 + q() * 196, y = 50 + q() * 40 - Math.abs(x - 128) * 0.12, rr = 18 + q() * 30, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.6, 'rgba(250,250,255,.55)'); gr.addColorStop(1, 'rgba(240,244,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128); } });
  const clouds = []; for (let i = 0; i < 26; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctex, transparent: true, depthWrite: false, fog: false, color: 0xffffff, opacity: 0.9 })); const a = r() * 6.28, R0 = 420 + r() * 300, w = 180 + r() * 220; s.position.set(Math.cos(a) * R0, 140 + r() * 120, Math.sin(a) * R0); s.scale.set(w, w * 0.42, 1); s.renderOrder = -1; far.add(s); clouds.push({ s, a, R: R0, sp: 0.004 + r() * 0.006 }); }
  paint(0x8aa4bc, 0xe6ebf0, 0xfff4e0);
  function setClouds(col, op) { for (const c of clouds) { c.s.material.color.set(col); c.s.material.opacity = op; } }
  function update(cam, dt = 0) { far.position.set(cam.position.x, 0, cam.position.z); for (const c of clouds) { c.a += c.sp * dt; c.s.position.x = Math.cos(c.a) * c.R; c.s.position.z = Math.sin(c.a) * c.R; } }
  return { far, sky, paint, update, ridges, setClouds, clouds };
}

/* ───── 작은 지도 그림 ───── */
export function mapImage(scale = 0.5) {
  const w = Math.round(MAP_W * scale), h = Math.round(MAP_H * scale), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), im = g.createImageData(w, h), c = new THREE.Color();
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = i / scale, z = j / scale, hh = Hq(x, z), sl = slopeAt(x, z), lit = clamp(0.8 + (Hq(x - 2, z - 2) - Hq(x + 2, z + 2)) * 0.1, 0.45, 1.2); groundColor(x, z, hh, sl, c); const k = (j * w + i) * 4; im.data[k] = clamp(c.r * lit * 235, 0, 255); im.data[k + 1] = clamp(c.g * lit * 235, 0, 255); im.data[k + 2] = clamp(c.b * lit * 240, 0, 255); im.data[k + 3] = 255; }
  g.putImageData(im, 0, 0);
  /* 성벽 선 */
  g.strokeStyle = 'rgba(70,60,50,.9)'; g.lineWidth = 2.4; g.beginPath(); for (let i = 0; i <= 160; i++) { const th = -Math.PI + i / 160 * Math.PI * 2, [x, z] = ringAt(th); if (i) g.lineTo(x * scale, z * scale); else g.moveTo(x * scale, z * scale); } g.stroke();
  for (const gt of Object.values(GATES)) { g.fillStyle = '#c8402e'; g.fillRect(gt.x * scale - 3, gt.z * scale - 3, 6, 6); }
  return cv;
}
