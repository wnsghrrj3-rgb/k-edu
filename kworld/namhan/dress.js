/* 남한산성 · 성 꾸미기 — 성벽 한 바퀴 · 네 문 · 행궁 · 곳간 · 마구간 · 장터와 우물 · 민가 · 군막 · 장대 · 성 밖 적 진영(2026-12-08)
   그림은 블렌더 nh_*(tools/blender/make_namhan.py → namhan.glb). 없으면 네모로 대신한다(판은 그대로 돈다).
   돌려주는 것: 깃발(쪽마다 — 기운이 빠지면 처진다) · 문짝(닫히는 장면) · 곳간 쌀가마 · 땔감 더미 · 헐린 집 자리. 한 줄 가운데 슬래시 두 개 주석 금지. */
import * as THREE from 'three';
import { ART, art, artInst } from '../scene/kit.js';
import { C, R, GATES, SIDES, PLACES, HOUSES, TENTS, CAMPS, FIRES, ringAt, angD, Hq, WALL_H, polar } from './map.js';

const box = (w, h, d, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 })); m.geometry.translate(0, h / 2, 0); m.castShadow = true; m.receiveShadow = true; return m; };
const grp = (...ms) => { const g = new THREE.Group(); for (const m of ms) g.add(m); return g; };
const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
/* 바깥쪽(+z)이 성 밖을 보게: 바깥 방향 각도 th 에서 돌림 */
export const ryOut = (th) => Math.atan2(Math.cos(th), Math.sin(th));
const baseY = (x, z, r = 2.2) => Math.min(Hq(x, z), Hq(x + r, z), Hq(x - r, z), Hq(x, z + r), Hq(x, z - r));

export function dressFort(scene, { lite = false } = {}) {
  const has = (n) => !!ART[n];
  function put(n, x, z, ry = 0, s = 1, fb = null, tints, y = null) {
    let m = null; if (has(n)) m = art(n, tints || {}); else if (fb) m = typeof fb === 'function' ? fb() : box(...fb); if (!m) return null;
    m.position.set(x, y != null ? y : baseY(x, z) - 0.08, z); m.rotation.y = ry; m.scale.setScalar(s); scene.add(m); return m; }

  /* ───── 성벽 한 바퀴(8 m 조각) ───── */
  const segs = [], inGate = (th) => Object.values(GATES).some((g) => Math.abs(angD(th, g.ang)) < g.half + 0.012);
  let th = -Math.PI; const brokenAt = 0.5;
  while (th < Math.PI) { const d = 8 / R(th), m = th + d / 2; if (!inGate(m)) { const [ax, az] = ringAt(th), [bx, bz] = ringAt(th + d), x = (ax + bx) / 2, z = (az + bz) / 2, y = Math.min(Hq(ax, az), Hq(bx, bz), Hq(x, z)) - 0.35, s = Math.hypot(bx - ax, bz - az) / 8; segs.push({ x, y, z, ry: ryOut(m), s, th: m, broken: Math.abs(angD(m, brokenAt)) < d * 0.6 }); } th += d; }
  if (has('nh_wall')) {
    const near = segs.filter((q) => !q.broken), br = segs.filter((q) => q.broken);
    artInst(scene, 'nh_wall', near.map((q) => [q.x, q.y, q.z, q.s, q.ry]), {}, { shadow: !lite });
    if (br.length) artInst(scene, has('nh_wall_broken') ? 'nh_wall_broken' : 'nh_wall', br.map((q) => [q.x, q.y, q.z, q.s, q.ry]), {}, { shadow: !lite });
  } else {
    const g = new THREE.BoxGeometry(8.05, WALL_H, 2.6); g.translate(0, WALL_H / 2, 0); const mat = new THREE.MeshStandardMaterial({ color: 0xb8b2a6, roughness: 0.95 }), im = new THREE.InstancedMesh(g, mat, segs.length), o = new THREE.Object3D();
    segs.forEach((q, i) => { o.position.set(q.x, q.y, q.z); o.rotation.set(0, q.ry, 0); o.scale.set(q.s, q.broken ? 0.55 : 1, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = true; im.receiveShadow = true; scene.add(im);
    const cg = new THREE.BoxGeometry(1.1, 0.9, 0.5); cg.translate(0, WALL_H + 0.45, 1.05); const cm = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ color: 0x9e988c }), segs.length * 4); let k = 0;
    for (const q of segs) for (let j = 0; j < 4; j++) { if (q.broken) continue; o.position.set(q.x, q.y, q.z); o.rotation.set(0, q.ry, 0); o.scale.set(1, 1, 1); o.updateMatrix(); const mm = new THREE.Matrix4().makeTranslation(-3 + j * 2, 0, 0); o.matrix.multiply(mm); cm.setMatrixAt(k++, o.matrix); } cm.count = k; scene.add(cm);
  }
  const brokenSeg = segs.find((q) => q.broken);

  /* ───── 네 문 · 문짝 ───── */
  const doors = {};
  for (const g of Object.values(GATES)) { const ry = ryOut(g.ang), y = baseY(g.x, g.z, 3) - 0.3;
    put('nh_gate', g.x, g.z, ry, 1, () => grp(at(box(3.2, 5, 3, 0xb0aa9c), -3.4, 0, 0), at(box(3.2, 5, 3, 0xb0aa9c), 3.4, 0, 0), at(box(10, 1.2, 3, 0xa8a294), 0, 3.8, 0), at(box(8, 2.6, 4.2, 0x8a3a2a), 0, 5, 0), at(box(9.4, 0.6, 5.4, 0x3a3a40), 0, 7.6, 0)), null, y);
    const leaves = []; for (const sgn of [-1, 1]) { const pivot = new THREE.Group(); pivot.position.set(g.x, y, g.z); pivot.rotation.y = ry; const hinge = new THREE.Group(); hinge.position.set(sgn * (has('nh_gate_door') ? 1.57 : 1.7), 0, has('nh_gate_door') ? 0.35 : -0.4); pivot.add(hinge);
      const leaf = has('nh_gate_door') ? art('nh_gate_door') : at(box(1.68, 3.3, 0.18, 0x6a4a30), -0.84, 0, 0); if (has('nh_gate_door')) { if (sgn > 0) leaf.rotation.y = Math.PI; } else leaf.position.x = -sgn * 0.84;   /* 블렌더 문짝은 돌쩌귀에서 +x 로 뻗는다 — 오른쪽은 반 바퀴 돌림 */ hinge.add(leaf); scene.add(pivot); leaves.push({ hinge, sgn }); }
    doors[g.k] = { leaves, open: 1, set(v) { this.open = v; for (const l of this.leaves) l.hinge.rotation.y = -l.sgn * (Math.PI / 2) * v;   /* 안쪽(-z)으로 열린다 */ } }; doors[g.k].set(1); }

  /* ───── 깃발: 성벽 위 — 쪽마다(동 파랑 · 서 흰 · 남 붉은 · 북 검은) ───── */
  const FLAGC = { n: 0x2a2a30, e: 0x2f5fa8, s: 0xc8402e, w: 0xf2f0e8 }, flags = { n: [], e: [], s: [], w: [] };
  for (let i = 0; i < 28; i++) { const th = -Math.PI + (i + 0.5) / 28 * Math.PI * 2; if (Object.values(GATES).some((g) => Math.abs(angD(th, g.ang)) < 0.1)) continue; const [x, z] = ringAt(th, 0.988), sd = SIDES.reduce((b, s) => Math.abs(angD(th, s.ang)) < Math.abs(angD(th, b.ang)) ? s : b, SIDES[0]).k, y = Hq(x, z) + WALL_H - 0.1;
    const up = put('nh_flag', x, z, ryOut(th) + Math.PI / 2, 0.8, () => grp(at(box(0.12, 5, 0.12, 0x6a4a30), 0, 0, 0), at(box(1.6, 1.1, 0.05, FLAGC[sd]), 0.8, 3.7, 0)), { flag: FLAGC[sd] }, y);
    const low = has('nh_flag_low') ? put('nh_flag_low', x, z, ryOut(th) + Math.PI / 2, 0.8, null, { flag: FLAGC[sd] }, y) : null; if (low) low.visible = false;
    flags[sd].push({ up, low, x, z }); }
  function setFlags(mor) { for (const k in flags) { const lowOn = (mor[k] || 0) < 40; for (const f of flags[k]) { if (f.low) { f.low.visible = lowOn; if (f.up) f.up.visible = !lowOn; } else if (f.up) { f.up.rotation.z = lowOn ? 0.5 : 0; } } } }

  /* ───── 행궁 ───── */
  const P = PLACES.palace;
  put('nh_palace', P.x, P.z, 0, 1, () => grp(at(box(17, 1.2, 10, 0xc8c0b0), 0, 0, 0), at(box(15, 4, 8, 0xd8c8a8), 0, 1.2, 0), at(box(18, 1.4, 11, 0x3e3e46), 0, 5.2, 0)));
  put('nh_palace_gate', P.x, P.z + 14, 0, 1, [8, 4.6, 3, 0x8a3a2a]);
  for (const dx of [-9, -15, 9, 15]) put('nh_palace_wall', P.x + dx, P.z + 14, 0, 1, [6, 2.2, 0.8, 0xc8bca8]);
  for (const dz of [2, 8]) { put('nh_palace_wall', P.x - 18, P.z + dz - 2, Math.PI / 2, 1, [6, 2.2, 0.8, 0xc8bca8]); put('nh_palace_wall', P.x + 18, P.z + dz - 2, Math.PI / 2, 1, [6, 2.2, 0.8, 0xc8bca8]); }

  /* ───── 곳간 · 마구간 · 쌀가마 · 말 ───── */
  const G = PLACES.granary, ST = PLACES.stable;
  put('nh_granary', G.x, G.z, Math.PI, 1, [10, 4.8, 6, 0xa48a62]);
  const rice = []; for (let i = 0; i < 8; i++) { const m = put(i < 4 ? 'nh_rice_pile' : 'nh_rice', G.x - 5 + (i % 4) * 3.2, G.z - 5.6 - Math.floor(i / 4) * 2.4, (i * 0.7) % 1, 1, [1.6, 1.2, 1.2, 0xd8c08a]); rice.push(m); }
  function setRice(days) { const n = Math.round((days / 50) * rice.length); rice.forEach((m, i) => { if (m) m.visible = i < n; }); }
  put('nh_stable', ST.x, ST.z, Math.PI, 1, [10, 3.6, 5, 0x8a6a48]);
  const horses = []; for (let i = 0; i < 4; i++) horses.push(put('nh_horse', ST.x - 3.6 + i * 2.4, ST.z + 0.6, Math.PI, 1, [0.7, 1.7, 2.2, 0x7a5232]));

  /* 구유(마구간 처마 밑) · 화살통(군막 곁) — namhan4 그림만, 막는 것 없음 */
  if (has('nh_trough')) artInst(scene, 'nh_trough', [-3.75, 1.25].map((dx) => [ST.x + dx, Hq(ST.x + dx, ST.z - 1.6) - 0.03, ST.z - 1.6, 1, Math.PI]), {}, { shadow: !lite });
  if (has('nh_arrow_tub')) artInst(scene, 'nh_arrow_tub', TENTS.map((t, i) => { const lx = i % 2 ? -2.9 : 3.0, lz = 2.6, x = t[0] + lx * Math.cos(t[2]) + lz * Math.sin(t[2]), z = t[1] - lx * Math.sin(t[2]) + lz * Math.cos(t[2]); return [x, Hq(x, z) - 0.03, z, 1, t[2] + i]; }), {}, { shadow: !lite });

  /* ───── 땔감 더미(값에 따라 크기) ───── */
  const W = PLACES.woodpile, woodBig = put('nh_wood_pile', W.x, W.z, 0.3, 1, [3, 1.6, 2, 0x8a6440]), woodS = put('nh_wood_pile_s', W.x + 1, W.z + 2.4, 1.1, 1, [1.6, 0.9, 1.2, 0x8a6440]);
  function setWood(v) { if (woodBig) woodBig.visible = v > 30; if (woodS) woodS.visible = v > 4; }

  /* ───── 장터와 우물 ───── */
  const M0 = PLACES.market;
  put('nh_well', PLACES.well.x, PLACES.well.z, 0, 1, () => grp(at(box(1.6, 0.8, 1.6, 0x9a948a), 0, 0, 0), at(box(0.15, 2.2, 0.15, 0x6a4a30), -0.8, 0, 0), at(box(0.15, 2.2, 0.15, 0x6a4a30), 0.8, 0, 0)));
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3; put('nh_stall', M0.x + Math.cos(a) * 9, M0.z + Math.sin(a) * 7, -a + Math.PI / 2, 1, [2.6, 2.2, 1.6, 0xa88a5a]); }
  put('nh_jar_group', M0.x - 6, M0.z + 6, 0.4, 1, [1.4, 0.9, 1, 0x6a4a3a]); put('nh_jar_group', P.x + 12, P.z - 6, 1.2, 1, [1.4, 0.9, 1, 0x6a4a3a]);

  /* ───── 민가 ───── */
  const houses = HOUSES.map((h, i) => { const n = h[3] === 'tile' ? 'nh_house_tile' : h[3] === 'b' ? 'nh_house_b' : 'nh_house_a'; const m = put(n, h[0], h[1], h[2], 1, () => grp(at(box(6, 2.6, 4.4, 0xd8ccb0), 0, 0, 0), at(box(7, 1.6, 5.4, h[3] === 'tile' ? 0x4a4a52 : 0xc8b07a), 0, 2.6, 0))); return { i, x: h[0], z: h[1], ry: h[2], m, ruin: null }; });
  /* 헐린 집: 그 집을 감추고 집 터를 놓는다 */
  function ruin(i) { const h = houses[i]; if (!h || h.ruin) return; if (h.m) h.m.visible = false; h.ruin = put('nh_house_ruin', h.x, h.z, h.ry, 1, [6, 0.6, 4.4, 0x8a7a64]); }
  function unruin() { for (const h of houses) { if (h.ruin) { scene.remove(h.ruin); h.ruin = null; } if (h.m) h.m.visible = true; } }

  /* ───── 군막 · 장대 ───── */
  for (const t of TENTS) put('nh_tent', t[0], t[1], t[2], 1, [3.6, 2.4, 4, 0xe8e2d4]);
  const J = PLACES.jangdae, [jth] = polar(J.x, J.z);
  put('nh_jangdae', J.x, J.z, ryOut(jth), 1, () => grp(at(box(9, 1.4, 7, 0xb8b0a0), 0, 0, 0), at(box(7.5, 3.4, 5.6, 0x9a4a32), 0, 1.4, 0), at(box(9.4, 1.2, 7.4, 0x3e3e46), 0, 4.8, 0), at(box(6, 2.4, 4.2, 0x9a4a32), 0, 6, 0), at(box(7.4, 1, 5.6, 0x3e3e46), 0, 8.4, 0)));

  /* ───── 화톳불 자리(닷새째에 장이 불을 붙인다) ───── */
  const fireBase = FIRES.map((f) => put('nh_ember', f.x, f.z, 0, 1, [1.6, 0.4, 1.6, 0x4a3a30]));

  /* ───── 성 밖 적 진영 ───── */
  const campObjs = [];
  for (const c of CAMPS) for (let i = 0; i < c.n; i++) { const a = i / c.n * Math.PI * 2 + c.ang, rr = 8 + (i % 3) * 7, x = c.x + Math.cos(a) * rr, z = c.z + Math.sin(a) * rr; campObjs.push(put('nh_camp_tent', x, z, a, c.big ? 1.15 : 1, [4.4, 2.8, 4.4, 0x5a5048]));
    if (i % 2 === 0) campObjs.push(put('nh_banner', x + 3, z + 2, a, 1, [0.15, 7, 0.15, 0x5a3a2a], { banner: [0x3a4a6a, 0x6a2a2a, 0xc8a040, 0x2a2a2a][i % 4] })); }

  return { segs, brokenSeg, doors, flags, setFlags, rice, setRice, horses, setWood, houses, ruin, unruin, fireBase, campObjs, put };
}
