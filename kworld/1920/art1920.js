/* 독립군의 1920년 · 블렌더 모델 채우기 1(2026-12-08) — 코드 도형(상자 · 원기둥 · 공 · 평면)으로 쌓았던 것을 y1920.glb 의 모델로 세운다.
   여기 있는 것은 「보이는 것」뿐이다 — 자리 · 크기 · 돌림 중심은 예전 도형과 같고, 놀이(규칙 · 숫자 · 막힘)는 건드리지 않는다.
   모델이 없으면(y1920.glb 를 못 읽었으면) null 을 돌려주고, 부르는 쪽이 예전 도형으로 되돌아간다.
   만드는 곳: kworld/tools/blender/make_y1920.py */
import * as THREE from 'three';
import { ART, art, artOwn, artGeo, artInst, artMat } from '../scene/kit.js';

const has = (n) => !!ART[n];
const unlit = (o = {}) => new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, ...o });

/* 모델 하나(없으면 null) */
export const model = (n, tints = {}, o = {}) => (has(n) ? art(n, tints, o) : null);
/* 제 재질을 가진 모델(혼자 흐려지거나 색이 바뀔 것) */
export const modelOwn = (n, tints = {}, o = {}) => (has(n) ? artOwn(n, tints, o) : null);

/* 신호 천: 빛을 받지 않는다(밤에도 보인다 — 예전 평면과 같다). 색은 material.color 로 바꾼다. 막대는 천 왼쪽에 달려 같이 돈다 */
export function sigCloth(col = 0xffffff) {
  const g = artGeo('y_sigcloth', { cloth: 0xffffff }); if (!g) return null;
  const m = new THREE.Mesh(g, unlit({ color: col })); if (has('y_sigstick')) m.add(art('y_sigstick', {}, { shadow: false })); return m;
}
/* 나무에 묶은 붉은 천(매듭 · 두 가닥) */
export function knot(col = 0xc8402e) { const g = artGeo('y_knot', { flag: 0xffffff }); return g ? new THREE.Mesh(g, unlit({ color: col })) : null; }
/* 종: 틀(기둥 둘 · 가로대 · 눈) + 매단 곳(y 2.6)을 축으로 흔들리는 쇠북 */
export function bellRig() {
  if (!has('y_bell_frame') || !has('y_bell')) return null;
  const g = new THREE.Group(), piv = new THREE.Group(); g.add(art('y_bell_frame')); piv.position.y = 2.6; piv.add(art('y_bell')); g.add(piv); return { g, piv };
}
/* 모자 위 서리(여럿을 한 번에 그린다) — [모양, 재질] */
export function frostParts() { const g = artGeo('y_frost_cap'); return g ? [g, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x404850 })] : null; }
/* 자작나무 칼자국: 줄기 겉에 붙는다(원점에서 0.4 뒤가 줄기 가운데). 안개 · 빛과 상관없이 보인다 — 예전 평면과 같다 */
export function cutMark() { const g = artGeo('y_cut_mark'); return g ? new THREE.Mesh(g, unlit({ fog: false })) : null; }
/* 장대에 맨 흰 천: 축(장대)을 중심으로 흔들린다 — { piv(천 묶음 · rotation.y 로 흔든다), pole(장대 · 원점 = 가운데) } */
export function flagRig(col = 0xf6f2e6) {
  if (!has('y_sigcloth') || !has('y_flag_pole')) return null;
  const piv = new THREE.Group(), cl = art('y_sigcloth', { cloth: col }, { shadow: false }); cl.scale.setScalar(1.45); cl.position.x = 0.8; piv.add(cl); return { piv, pole: art('y_flag_pole') };
}
/* 빈 구덩이 바닥: 색은 material.color 가 정한다(꼭짓점 색은 밝기만) — 예전 코드가 어두운 색에서 흙빛으로 바꾸던 그대로 */
export function pitFloor(col = 0x2a2016) {
  const g0 = artGeo('y_pit_floor'); if (!g0) return null; const g = g0.clone(), c = g.attributes.color; let mx = 0;
  for (let i = 0; i < c.count; i++) mx = Math.max(mx, c.getX(i), c.getY(i), c.getZ(i));
  for (let i = 0; i < c.count; i++) { const v = Math.max(c.getX(i), c.getY(i), c.getZ(i)) / (mx || 1); c.setXYZ(i, v, v, v); }
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, color: col, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3 }));
}
/* 함지박 + 밥: { tub(묶음), rice(밥 — scale 로 줄어든다) } */
export function tubRig() {
  if (!has('y_tub')) return null; const tub = new THREE.Group(); tub.add(art('y_tub'));
  const rice = has('y_tub_rice') ? art('y_tub_rice', {}, { shadow: false }) : null; if (rice) { rice.position.y = 0.345; tub.add(rice); } return { tub, rice };
}

/* ───── 겨울 눈(5막): 같은 자리 · 같은 크기 · 같은 돌림으로 겹쳐 놓는 눈 겹 ───── */
const CAP = { bo_house: 'y_snow_house', bo_house_b: 'y_snow_house_b', bo_house_c: 'y_snow_house_c', bo_school: 'y_snow_school', bo_shed: 'y_snow_shed', bo_stack: 'y_snow_stack', bo_jars: 'y_snow_jars', bo_firewood: 'y_snow_firewood', bo_well: 'y_snow_well', bo_cart: 'y_snow_cart',
  bo_rock_a: 'y_snow_rock_a', bo_rock_b: 'y_snow_rock_b', bo_rock_c: 'y_snow_rock_c', bo_bush: 'y_snow_bush', bo_bush_b: 'y_snow_bush_b', bo_log: 'y_snow_log', bo_pine: 'y_snow_pine', bo_birch: 'y_snow_birch', bo_birch_b: 'y_snow_birch_b', bo_larch: 'y_snow_larch', bo_oak: 'y_snow_oak' };
export const snowName = (n) => (CAP[n] && has(CAP[n]) ? CAP[n] : null);
/* 장이 세운 모델(곳간 · 낟가리)에 눈을 얹는다 — 모델의 자식으로 붙어 같이 움직이고 같이 사라진다 */
export function snowOn(m, n) { const k = snowName(n); if (m && k) m.add(art(k, {}, { shadow: false })); return m; }

const SUMMER = { leaf: 0x5f9a44, leaf2: 0x7fb050, bark: 0x6a5238 };   /* map.js 의 숲 색 — 같아야 숲이 쓰는 모양(캐시)과 짝을 찾는다 */
const FOREST_CAP = [['bo_rock_a', 'y_snow_rock_a'], ['bo_rock_b', 'y_snow_rock_b'], ['bo_rock_c', 'y_snow_rock_c'], ['bo_bush', 'y_snow_bush'], ['bo_bush_b', 'y_snow_bush_b'], ['bo_log', 'y_snow_log'], ['bo_cliff', 'y_snow_cliff'],
  ['bo_birch_lo', 'y_snow_birch_lo'], ['bo_larch_lo', 'y_snow_larch_lo'], ['bo_oak_lo', 'y_snow_oak_lo'], ['bo_pine_lo', 'y_snow_pine_lo']];
/* 가까운 나무의 눈(조각이 많다 — 가벼운 기기에서는 솔만) */
const TREE_CAP = [['bo_pine', 'y_snow_pine'], ['bo_birch', 'y_snow_birch'], ['bo_birch_b', 'y_snow_birch_b'], ['bo_larch', 'y_snow_larch'], ['bo_oak', 'y_snow_oak']];
const _o = new THREE.Object3D(), _c = new THREE.Color();
function batch(items) {
  const ids = new Map(); let nv = 0, ni = 0; for (const [g] of items) if (!ids.has(g)) { ids.set(g, -1); nv += g.attributes.position.count; ni += g.index.count; }
  const m = new THREE.BatchedMesh(items.length, nv, ni, artMat); m.perObjectFrustumCulled = false; m.sortObjects = false; for (const g of ids.keys()) ids.set(g, m.addGeometry(g));
  for (const [g, t] of items) { const id = m.addInstance(ids.get(g)); _o.position.set(t[0], t[1], t[2]); _o.scale.setScalar(t[3]); _o.rotation.set(0, t[4], 0); _o.updateMatrix(); m.setMatrixAt(id, _o.matrix); m.setColorAt(id, _c.setRGB(1, 1, 1)); }   /* 색 칸을 제 것으로 둔다 — 비워 두면 같은 재질을 쓰는 숲 덩이의 철 색이 묻어난다 */
  m.computeBoundingSphere(); m.castShadow = false; m.receiveShadow = true; return m;
}
/* placed = 마을을 꾸밀 때 세운 것 [[모델 이름, x, y, z, 크기, 돌림], …] · forest = 숲(칸마다 나무 · 바위 · 덤불 · 쓰러진 나무)
   숲의 눈은 네 칸 × 네 칸(192 m)을 한 덩이로 묶어 그린다(그리기 횟수를 줄인다) — 덩이 안에서 낱개를 켜고 끄며 숲 칸의 가까움/멂을 따라간다.
   돌려주는 것: all(장면에 더한 것 — 장이 바뀌어도 남겨야 한다) · set(켜기/끄기) · lod(force)(숲을 따라간다 · force 면 장이 감춘 나무도 다시 맞춘다) */
export function buildWinter({ scene, forest, placed = [], lite = false }) {
  const all = [], groups = [], grp = new THREE.Group(); let on = false; grp.visible = false; scene.add(grp); all.push(grp);
  const by = {}; for (const [n, x, y, z, s, ry] of placed) { const k = snowName(n); if (k) (by[k] = by[k] || []).push([x, y, z, s, ry]); }
  for (const k in by) artInst(grp, k, by[k], {}, { shadow: false });
  const cap = new Map(); for (const [src, cp] of [...FOREST_CAP, ...(lite ? TREE_CAP.slice(0, 1) : TREE_CAP)]) { if (!has(src) || !has(cp)) continue; const g = artGeo(src, SUMMER), cg = artGeo(cp); if (g && cg) cap.set(g, cg); }
  const tiles = forest && forest.tiles ? [...forest.tiles.values()] : [], BS = 192, blocks = new Map();
  if (cap.size) for (const T of tiles) for (const [keys, sib] of [[['deco'], 'mDeco'], [['ground'], 'mGround'], [['tree', 'prop'], 'mTree'], [['mid'], 'mMid']]) {
    if (!T[sib]) continue; const items = []; let i0 = 0; for (const key of keys) { (T[key] || []).forEach((e, i) => { if (cap.has(e[0])) items.push([cap.get(e[0]), e[1], i0 + i]); }); i0 += (T[key] || []).length; } if (!items.length) continue;
    const bk = Math.floor(T.cx / BS) + '_' + Math.floor(T.cz / BS); let B = blocks.get(bk); if (!B) { B = { items: [], gs: [] }; blocks.set(bk, B); }
    /* 나무는 장이 길가 것을 감추기도 한다(숲 덩이의 그 칸 · src = 숲 덩이에서의 차례) — 눈도 같이 감춘다 */
    B.gs.push({ sib: T[sib], i0: B.items.length, n: items.length, src: sib === 'mTree' || sib === 'mMid' ? items.map((e) => e[2]) : null, last: null }); for (const it of items) B.items.push(it); }
  for (const B of blocks.values()) { let m = null; try { m = batch(B.items); } catch (e) { console.warn('snow batch', e); } if (!m) continue; m.visible = false; scene.add(m); all.push(m); for (const g of B.gs) { g.m = m; groups.push(g); } B.m = m; B.items = null; }
  const lod = (force) => { for (const g of groups) { const v = on && g.sib.visible; if (v === g.last && !(force && v && g.src)) continue; g.last = v;
      try { for (let i = 0; i < g.n; i++) g.m.setVisibleAt(g.i0 + i, v && (!g.src || !g.sib.getVisibleAt || g.sib.getVisibleAt(g.src[i]))); } catch (e) { /* 그대로 */ } }
    for (const B of blocks.values()) if (B.m) B.m.visible = on && B.gs.some((g) => g.last); };
  /* 겨울 덤불은 잎 진 가지 빛으로(숲의 철 바꾸기 뒤에 부른다 — 다른 철로 바꾸면 숲이 제 색으로 되돌린다) */
  const bare = () => { for (const T of tiles) { const m = T.mGround; if (!m || !m.setColorAt) continue; const ks = m.userData.kinds || [];
    for (let i = 0; i < ks.length; i++) { if (ks[i] !== 'bush' && ks[i] !== 'bush2') continue; const v = 0.92 + ((i * 2654435761) % 1000) / 6000; try { m.setColorAt(i, _c.setRGB(1.85 * v, 0.6 * v, 1.25)); } catch (e) { break; } } } };
  return { all, lod, n: groups.length, set(v) { on = !!v; grp.visible = on; if (on) bare(); lod(true); } };
}
