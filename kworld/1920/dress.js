/* 독립군의 1920년 · 무대 꾸미기(2026-12-07) — 봉오동 골짜기에 마을 넷 · 밭 · 나루 · 바위 · 먼 산을 놓는다.
   모델은 bongo.glb(bo_*) 먼저, 없으면 청산리 것(cs_*), 그것도 없으면 그 줄은 건너뛴다. 놓는 자리는 씨앗 하나로 늘 같다. */
import * as THREE from 'three';
import { ART, artGeo, artMat, rng, dist, canvasTex } from '../scene/kit.js';
import { MAP_W, MAP_H, Hq, slopeAt, mainD, floorAt, VILLAGES, SCHOOL, PEAKS, WATER_Y } from './map.js';

const F = (...n) => n.find((x) => ART[x]) || null;
/* 여름 밭(옥수수 · 조 · 콩)과 허수아비 — 1막(이른 봄)에는 감춘다 */
export const SUMMER_FIELDS = [];
export const HOUSE = (k) => [F('bo_house', 'cs_loghouse'), F('bo_house_b', 'cs_loghouse_b', 'cs_loghouse'), F('bo_house_c', 'cs_loghouse_c', 'cs_loghouse')][k % 3];

export function dressWorld({ scene, forest, avoid = () => false, lite = false }) {
  const r = rng(1906), extra = [], add = (nm, x, z, s, ry, kind = 'prop', dy = 0) => { if (nm) extra.push([nm, x, z, s, ry, kind, dy]); };
  /* ── 먼 산(여름): 판 둘레 밖 ── */
  const mts = ['bo_mount', 'cs_mount_a', 'cs_mount_b'].filter((n) => ART[n]);
  if (mts.length) { const by = {}, N = lite ? 18 : 28; for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2 + r() * 0.1, rx = MAP_W / 2 + 330 + r() * 160, rz = MAP_H / 2 + 300 + r() * 140, x = MAP_W / 2 + Math.cos(a) * rx, z = MAP_H / 2 + Math.sin(a) * rz, nm = mts[i % mts.length], sc = 1.1 + r() * 0.9; (by[nm] = by[nm] || []).push([x, 2 + r() * 10, z, [sc, sc * (0.8 + r() * 0.5), sc], r() * 6.28]); }
    const mm = artMat.clone(); mm.fog = false; const hz = new THREE.Color(0xb8cad4), d = new THREE.Object3D(), green = new THREE.Color(0x6c8c6a);
    for (const nm in by) { const g = artGeo(nm, { leaf: 0x5f8a50, snow: 0x9ab09a, rock: 0x7f8c84 }).clone(), c = g.attributes.color; for (let i = 0; i < c.count; i++) { const isSnow = c.getX(i) > 0.8 && c.getY(i) > 0.8; const base = isSnow && nm !== 'bo_mount' ? green : null; c.setXYZ(i, (base ? base.r : c.getX(i)) * 0.5 + hz.r * 0.5, (base ? base.g : c.getY(i)) * 0.5 + hz.g * 0.5, (base ? base.b : c.getZ(i)) * 0.5 + hz.b * 0.5); }
      const list = by[nm], m = new THREE.InstancedMesh(g, mm, list.length); list.forEach((t, i) => { d.position.set(t[0], t[1], t[2]); d.scale.set(t[3][0], t[3][1], t[3][2]); d.rotation.set(0, t[4], 0); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.computeBoundingSphere(); scene.add(m); } }
  /* ── 바위벽(가파른 곳) · 바위 · 쓰러진 나무 ── */
  const cl = [F('bo_cliff', 'cs_cliff_a'), F('cs_cliff_b', 'bo_cliff')].filter(Boolean);
  if (cl.length) { const put = []; for (let z = -40; z <= 690; z += 7) for (let x = 40; x <= 330; x += 7) { if (slopeAt(x, z) < 1.6 || avoid(x, z)) continue; if (put.some((p) => dist(p[0], p[1], x, z) < 12)) continue; const gx = Hq(x + 2, z) - Hq(x - 2, z), gz = Hq(x, z + 2) - Hq(x, z - 2), l = Math.hypot(gx, gz) || 1; put.push([x, z, Math.atan2(-gx / l, -gz / l)]); if (put.length > (lite ? 40 : 90)) break; }
    put.forEach((p, i) => add(cl[i % cl.length], p[0], p[1], 0.6 + r() * 0.3, p[2], 'prop', -4)); }
  const rocks = ['bo_rock_a', 'bo_rock_b', 'bo_rock_c', 'cs_rock_s1', 'cs_rock_s2'].filter((n) => ART[n]).slice(0, 3);
  const ok = (x, z) => !avoid(x, z) && Math.abs(mainD(x, z)[0]) > 5 && slopeAt(x, z) < 1.4 && Hq(x, z) > WATER_Y + 0.5;
  if (rocks.length) for (let i = 0, t = 0; i < (lite ? 220 : 420) && t < 5000; t++) { const x = 50 + r() * 270, z = -30 + r() * 700; if (!ok(x, z)) continue; add(rocks[Math.floor(r() * rocks.length)], x, z, 0.6 + r() * 1.3, r() * 6.28, 'deco'); i++; }
  const logN = F('bo_log', 'cs_log_fallen'); if (logN) { let k = 0; for (const [x, z] of forest.put) { if (++k % (lite ? 30 : 15)) continue; const px = x + (r() - 0.5) * 5, pz = z + (r() - 0.5) * 5; if (ok(px, pz)) add(logN, px, pz, 0.8 + r() * 0.5, r() * 6.28); } }
  /* ── 강가: 강돌 ── */
  const st = F('bo_stones', 'cs_river_rocks'); if (st) for (let x = -40; x < 400; x += lite ? 9 : 5) { if (r() < 0.4) continue; const z = 656 + (r() < 0.5 ? -1 : 1) * (12 + r() * 6), h = Hq(x, z); if (h > WATER_Y + 1.2 || avoid(x, z)) continue; add(st, x, z, 0.7 + r() * 0.6, r() * 6.28, 'deco'); }
  forest.addExtra(extra); forest.build(); forest.lod(180, 600);
  return { n: extra.length };
}

/* 마을 하나: 집 · 울타리 · 낟가리 · 장작 · 장독대 · 밭 조각 · 우물 · 수레 — putArt 로 세운다(장이 다시 세울 때도 같은 자리) */
export function dressVillage(putArt, houses, { seed = 1, well = null, fields = true, big = false } = {}) {
  const q = rng(seed * 17 + 3); let sx = 0, sz = 0; const out = [];
  houses.forEach(([x, z, ry = 0, k = 0], i) => { sx += x; sz += z; const c = Math.cos(ry), s = Math.sin(ry);
    out.push(putArt(HOUSE(k), x, z, ry, big ? 1.05 : 1));
    const fen = F('bo_fence', 'cs_fence'); if (fen) { putArt(fen, x + c * 4.6 + s * 4.2, z - s * 4.6 + c * 4.2, ry, 1); putArt(fen, x - c * 4.6 + s * 4.2, z + s * 4.6 + c * 4.2, ry, 1); }
    const wood = F('bo_firewood', 'cs_woodpile'); if (wood) putArt(wood, x - c * 3.8 - s * 0.6, z + s * 3.8 - c * 0.6, ry + 1.57, 0.85);
    if (i % 2 === 0) { const stk = F('bo_stack', 'cs_haystack'); if (stk) putArt(stk, x + c * 5 - s * 2.6, z - s * 5 - c * 2.6, q() * 6, 0.9 + q() * 0.3); }
    if (i % 3 === 1) { const j = F('bo_jars'); if (j) putArt(j, x + c * 2.6 - s * 3.2, z - s * 2.6 - c * 3.2, ry, 1); }
    if (i % 4 === 2) { const jg = F('bo_jige'); if (jg) putArt(jg, x + s * 3.3, z + c * 3.3, ry + 0.4, 1); }
    if (fields) { const fn = [F('bo_field_corn'), F('bo_field_millet'), F('bo_field_bean')].filter(Boolean); if (fn.length) for (let f = 0; f < 2; f++) { const a = ry + (f ? 2.4 : -2.2) + (q() - 0.5) * 0.6, rr = 13 + q() * 6, fx = x + Math.cos(a) * rr, fz = z + Math.sin(a) * rr; if (Math.abs(Hq(fx, fz) - floorAt(fx, fz)) < 1.5 && Math.abs(mainD(fx, fz)[0]) > 5) SUMMER_FIELDS.push(putArt(fn[(i + f) % fn.length], fx, fz, ry, 1)); } } });
  const cx = sx / houses.length, cz = sz / houses.length, wl = F('bo_well', 'cs_well'); if (wl) putArt(wl, well ? well[0] : cx + 1.5, well ? well[1] : cz + 4.5, q() * 3);
  const cart = F('bo_cart', 'cs_cart'); if (cart) putArt(cart, cx - 5, cz + 6, 0.6 + q());
  const sc = F('bo_scarecrow'); if (sc && fields) SUMMER_FIELDS.push(putArt(sc, cx + 16, cz - 12, q() * 3));
  return out;
}
/* 나루: 나룻배 · 널 · 버드나무 대신 큰 나무 */
export function dressRiver(putArt, scene) {
  const boat = F('bo_boat'); if (boat) { const m = putArt(boat, 168, 646, 0.2, 1); if (m) m.position.y = WATER_Y + 0.05; const m2 = putArt(boat, 196, 668, -0.5, 1); if (m2) m2.position.y = WATER_Y + 0.05; }
  const dock = F('bo_dock'); if (dock) putArt(dock, 176, 642, 0, 1);
}
/* 학교(상촌 위쪽) */
export function dressSchool(putArt) { const n = F('bo_school'); if (n) putArt(n, SCHOOL[0], SCHOOL[1], SCHOOL[2], 1); }

/* 장승(상촌 어귀 표지) — 모델 없이 나무 기둥 둘 + 얼굴 그림 */
export function jangseung(scene, x, z, ry = 0) {
  /* 블렌더 장승 한 쌍(y1920.glb) — 없으면 아래 예전 기둥 */
  if (ART.y_jangseung_a && ART.y_jangseung_b) { const grp = new THREE.Group(); [['y_jangseung_a', -1.4, 0.16], ['y_jangseung_b', 1.4, -0.16]].forEach(([n, dx, a]) => { const m = new THREE.Mesh(artGeo(n), artMat); m.position.x = dx; m.rotation.y = a; m.castShadow = true; m.receiveShadow = true; grp.add(m); }); grp.position.set(x, Hq(x, z), z); grp.rotation.y = ry; scene.add(grp); return grp; }
  const tex = canvasTex(64, 256, (g) => { g.fillStyle = '#8a6a48'; g.fillRect(0, 0, 64, 256); g.fillStyle = '#5a3e26'; for (let i = 0; i < 30; i++) g.fillRect(Math.random() * 64, Math.random() * 256, 1, 20 + Math.random() * 40); g.fillStyle = '#2a1a10'; g.beginPath(); g.ellipse(20, 60, 7, 9, 0, 0, 6.28); g.ellipse(44, 60, 7, 9, 0, 0, 6.28); g.fill(); g.fillStyle = '#f0e6d0'; g.fillRect(16, 96, 32, 10); g.fillStyle = '#2a1a10'; for (let i = 0; i < 4; i++) g.fillRect(19 + i * 7, 96, 2, 10); g.fillStyle = '#c03a2a'; g.fillRect(8, 10, 48, 22); g.fillStyle = '#1e1a14'; g.font = 'bold 20px serif'; g.fillText('天', 22, 180); g.fillText('下', 22, 210); });
  tex.colorSpace = THREE.SRGBColorSpace; const grp = new THREE.Group();
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 3.2, 10), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })); m.position.set(s * 1.4, 1.6, 0); m.castShadow = true; grp.add(m); const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.18, 12), new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: 0.9 })); hat.position.set(s * 1.4, 3.25, 0); grp.add(hat); }
  grp.position.set(x, Hq(x, z), z); grp.rotation.y = ry; scene.add(grp); return grp;
}
/* 굴뚝 연기(사람이 사는 집 — 2장에서 아궁이 불을 끄면 사라진다) */
export function chimney(scene, x, z) {
  const tex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(240,240,236,.8)'); r.addColorStop(1, 'rgba(240,240,236,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const y0 = Hq(x, z) + 3.6, sp = []; for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, color: 0xe8e6e0 })); s.userData.k = i / 6; scene.add(s); sp.push(s); }
  let t = 0, on = true, fade = 1;
  return { update(dt) { t += dt; fade += ((on ? 1 : 0) - fade) * Math.min(1, dt * 0.8); for (const s of sp) { s.visible = fade > 0.02; const k = (s.userData.k + t * 0.07) % 1; s.position.set(x + k * k * 6, y0 + k * 16, z - k * 2); const sc = 1.2 + k * 4; s.scale.set(sc, sc, 1); s.material.opacity = 0.55 * (1 - k) * Math.min(1, k * 6) * fade; } }, set on(v) { on = v; }, get on() { return on; }, x, z };
}
