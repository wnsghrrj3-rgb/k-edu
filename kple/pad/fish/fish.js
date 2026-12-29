/* 통통 물고기 — 「팻말에 맞는 수의 물고기만 톡 쳐서 내 양동이에 담는다.」 (설계 「놀이 2」)
 * 규칙은 rules.js · 조건(팻말)은 packs.js(둘 다 화면 없이 도는 순수 함수), 판의 흐름은 core/round.js, 이 파일은 장면과 짚는 자리다. 장면의 수치는 맨 위 T 한 곳.
 * 장면에 있는 것(모두 기성 모형): 선착장 · 바다 · 통 열둘 · 물고기 · 양동이 둘 · 가운데 물길의 말뚝. 코드로 그리는 것은 2D 화면 부품(팻말 · 수 꼬리표 · 끝의 큰 수 · 물방울)뿐.
 * 짚는 자리는 화면 격자(짧은 변의 16% 이상)로 먼저 잡고, 통을 그 자리의 바닥에 놓는다 — 어떤 화면에서도 만질 것의 크기가 지켜진다.
 * 주소: ?l=1-1&r=1-2 편마다 학기 · ?solo=easy|normal 혼자 연습 · ?input=cam 카메라판(?mouse=1 가짜 몸 둘)
 *       시험: ?auto=2 · ?speed=8 · ?seed=3 · ?hands=test,slow · ?nodemo · ?lite */
import { createStage, THREE, LITE } from '../core/stage3d.js'; import { createSeats } from '../core/seats.js'; import { guard } from '../core/guard.js'; import { createFeel } from '../core/feel.js'; import { createSound } from '../core/sound.js';
import { createRound } from '../core/round.js'; import { createHand, rng, seedOf } from '../core/auto.js'; import { paintTag, ICON, handSvg } from '../core/woodtag.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { R, create, step, tap, drain, upFish, autoPlay, LEVELS } from './rules.js'; import { makeCond, kinds, signText } from './packs.js';

const T = {
  FOV: 28, PITCH: 54, SPAN: 8.4,       // 카메라: 좁은 시야각 · 내려다보는 각(도) · 화면 세로에 담는 길이
  CH: .36,                              // 가운데 물길의 반 너비(두 편을 가른다)
  TOP: 32.5, BOTTOM: 13.5, SIDE: 1,     // 격자가 비우는 곳(짧은 변의 %): 위(나가기 · 시간 · 팻말) · 아래(양동이) · 옆
  PAD: [16.4, 30], GAP: 4.4,            // 짚는 자리: 가장 작게 · 가장 크게 · 사이(짧은 변의 %)
  BARREL: .5, TAG: .4, FISH: .6, FISH_Y: .33, LEAN: -.9,   // 자리 높이에 견준 몫: 통 너비 · 꼬리표 지름(통 앞에 붙는다) · 물고기 길이 · 물고기 가운데의 높이
  TILT: .5,                             // 물고기가 카메라 쪽으로 눕는 각(라디안)
  RISE: .16, SINK: .16, FLY: .42, FLEE: .2, ARC: 1.5,   // 솟기 · 들어가기 · 양동이로 날기 · 달아나기(초) · 포물선 높이
  BUCKET: 13, KID: 13,                           // 양동이 너비(짧은 변의 %)
  HINT_AFTER: 4, HINT_AGAIN: 7, NOPE: .6, STAY_BY: { '1-1': 1.4, '1-2': 1.4, '2-1': 1.2, '2-2': 1 }, EASY_STAY: 1.25,                        // 한 번도 못 건진 편에 손 그림이 나오기까지(초)
  DRUM: [.52, .3],                      // 마지막 10초 북 간격(처음 → 끝)
  COUNT: { TOTAL: 1.9, MIN: .03, MAX: .22, SLOW: 2.6, SLOWN: 3 },   // 끝의 세기: 다 세는 데 드는 시간 · 한 마리 간격의 끝값 · 마지막 세 마리는 느리게(다 해서 3초 안)
  CAM_STAY: 1.3, CAM_GRID: [14.5, 45.5] };  // 카메라판: 머무는 시간 30% 길게 · 격자가 비우는 위 · 아래(통이 위쪽 두 줄)
const Q = new URLSearchParams(location.search), $ = s => document.querySelector(s), CAMIN = Q.get('input') === 'cam';
document.body.classList.toggle('cam', CAMIN); $('.pad-exit').innerHTML = ICON.back; $('.pad-snd').innerHTML = ICON.sound;
guard(); const seats = createSeats('side'), sound = createSound();
const stage = createStage({ canvas: $('#scene'), fit: () => [innerWidth, innerHeight], shadow: { left: -13, right: 13, top: 10, bottom: -10, far: 60 }, fog: [40, 110] }), feel = createFeel({ stage, sound, shakeEl: $('#scene') });
if (LITE) stage.renderer.setPixelRatio(.5);   // 장면이 화면 전체라 가벼운 판은 점 수를 더 줄인다(띠가 있는 놀이는 .6)
feel.setBase(+Q.get('speed') || 1); $('.pad-snd').onclick = () => { sound.toggle(); $('.pad-snd').classList.toggle('off', sound.muted); };
const seed = seedOf(), rnd = seed != null ? rng(seed) : Math.random, sl = ms => new Promise(r => setTimeout(r, ms / (feel.st.base || 1)));
const G = { s: null, playing: false, counting: false, conds: null, condKey: '', first: {}, auto: [false, false], hands: [null, null], knows: [false, false], hintT: [0, 0], last: false, drumT: 0, lite: LITE, touching: new Map(), camTaps: 0, demo: false, no: 0, count: null };
const anim = (el, cls, ms) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); };

// ───────────────────────── 화면 부품(2D): 팻말 · 짚는 자리 · 물방울 · 큰 수
const half = [], sign = [], wet = [], num = [], V = [[], []];   // V[편][통] = { pad, tag, pos, rim, up, sf, sb, fish }
for (let k = 0; k < 2; k++) {
  const h = document.createElement('div'); h.className = 'pad-half fish-half'; h.dataset.side = k; h.innerHTML = `<div class="pad-stars"><i class="pad-star"></i><i class="pad-star"></i></div><div class="fish-sign"></div>`; document.body.appendChild(h); half.push(h); sign.push(h.querySelector('.fish-sign'));
  const w = document.createElement('div'); w.className = 'fish-wet'; w.dataset.side = k; for (let i = 0; i < 9; i++) { const d = document.createElement('i'); d.style.cssText = `--x:${8 + (i * 37) % 84}%;--y:${14 + (i * 53) % 62}%;--r:${2.2 + (i % 3) * 1.1}vmin;--d:${(i % 4) * .05}s`; w.appendChild(d); } document.body.appendChild(w); wet.push(w);
  const n = document.createElement('div'); n.className = 'fish-num'; n.dataset.side = k; document.body.appendChild(n); num.push(n);
  for (let slot = 0; slot < R.SLOTS; slot++) { const pad = document.createElement('div'); pad.className = 'fish-pad'; pad.dataset.pad = 'touch'; pad.dataset.zone = k; pad.dataset.hand = slot < 3 ? 0 : 1; pad.dataset.slot = slot; pad.innerHTML = `<canvas class="fish-tag"></canvas><i class="fish-ghost">${handSvg('point')}</i>`; document.body.appendChild(pad);
    V[k].push({ pad, tag: pad.querySelector('.fish-tag'), k, slot, pos: new THREE.Vector3(), rim: new THREE.Vector3(), up: new THREE.Vector3(), sf: 1, sb: 1, fish: null, n: null, gold: false, lockUntil: 0, sprayT: 0, rect: null }); } }
function setSign(k, how){ const c = G.conds && G.conds[k]; if (!c) { sign[k].classList.remove('on'); return; } sign[k].innerHTML = c.sign().map(p => p.n === '□' ? '<b data-pad="eq" class="box"></b>' : p.n != null ? `<b data-pad="eq">${p.n}</b>` : p.op != null ? `<em>${p.op}</em>` : `<span>${p.w}</span>`).join(''); sign[k].classList.add('on'); if (how) anim(sign[k], how, 420); }
const clearSigns = () => { for (let k = 0; k < 2; k++) { sign[k].classList.remove('on'); half[k].classList.remove('gold'); } };

// ───────────────────────── 장면(3D)
const [dockM, poleM, barrelM, bucketM, clownM, tangM, koiM, goldM] = await Promise.all(['Environment_Dock', 'Environment_Dock_Pole', 'Prop_Barrel', 'Prop_Bucket_Fishes', 'Fish_Clownfish', 'Fish_Goldfish', 'Fish_Koi', 'Fish_YellowTang'].map(stage.load));
const [anneM, henryM] = await Promise.all(['Characters_Anne', 'Characters_Henry'].map(stage.load));
const kit = stage.dockKit(dockM), dbox = new THREE.Box3().setFromObject(dockM.scene), DECK = kit.plankAt.reduce((m, c) => Math.max(m, c.y), -9) + .06;
const pxs = kit.plankAt.map(c => c.x).sort((a, b) => a - b), pitch = (pxs[pxs.length - 1] - pxs[0]) / Math.max(1, pxs.length - 1), pz = new THREE.Box3().setFromBufferAttribute(kit.planks[0].attributes.position), DW = pxs[pxs.length - 1] - pxs[0] + pitch, DZ = (pz.max.z - pz.min.z) * .97, PX0 = pxs[0] - pitch / 2, PZ0 = kit.plankAt[0].z + pz.min.z;   /* 판자가 끊기지 않게: 판자 줄의 너비 · 판자 길이로 이어 깐다 */
/** 모형 하나를 재질마다 한 덩어리로 굽는다 — 양동이 모형은 조각이 142개라 그대로 두면 그리는 횟수가 300을 넘는다 */
function bake(rig){ rig.scene.updateMatrixWorld(true); const by = new Map(); rig.scene.traverse(m => { if (!m.isMesh) return; let g = m.geometry.clone().applyMatrix4(m.matrixWorld); if (g.index) g = g.toNonIndexed(); const mt = m.material, key = [mt.color ? mt.color.getHexString() : '', mt.map ? mt.map.uuid : '', mt.roughness, mt.metalness, mt.vertexColors, mt.side].join('|'); if (!by.has(key)) by.set(key, { mat: mt, gs: [] }); by.get(key).gs.push(g); });   /* 재질 물건이 달라도 빛깔이 같으면 한 덩어리 */
  const scene = new THREE.Group(); for (const { mat, gs } of by.values()) { const keep = ['position', 'normal', 'uv', 'color'].filter(k => gs.every(g => g.attributes[k])); for (const g of gs) for (const k of Object.keys(g.attributes)) if (!keep.includes(k)) g.deleteAttribute(k); const one = mergeGeometries(gs, false); if (one) scene.add(new THREE.Mesh(one, LITE ? new THREE.MeshLambertMaterial({ map: mat.map || null, color: mat.color, vertexColors: mat.vertexColors, side: mat.side }) : mat)); }   /* 가벼운 판은 값싼 재질 */ return { scene, animations: [] }; }
const poleB = bake(poleM), barrelB = bake(barrelM), bucketB = bake(bucketM);
// 선착장은 같은 모형을 수십 번 깐다 → 한 번에 그린다(InstancedMesh)
// 판자와 받침만 쓴다(밧줄 감은 기둥은 뺀다 — 통과 물고기가 묻히고, 삼각형이 선착장 하나에 2400개라 느린 기기에서 무겁다)
const flat = g => { const o = g.index ? g.toNonIndexed() : g.clone(); for (const k of Object.keys(o.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') o.deleteAttribute(k); return o; };
const deckGeo = mergeGeometries([...kit.planks.map((g, i) => flat(g).translate(kit.plankAt[i].x, kit.plankAt[i].y, kit.plankAt[i].z)), ...kit.frame.filter(q => q.size.y < .4 && Math.max(q.size.x, q.size.z) > 1).map(q => flat(q.geo))], false);
const DOCK_MAX = 200, deckMat = LITE ? new THREE.MeshLambertMaterial({ map: kit.mat.map, color: kit.mat.color }) : kit.mat,   /* 가벼운 판: 화면을 다 덮는 판자는 값싼 재질로 */
  dockI = [new THREE.Mesh(deckGeo, deckMat)].map(m => { const im = new THREE.InstancedMesh(m.geometry, m.material, DOCK_MAX); im.count = 0; im.frustumCulled = false; im.receiveShadow = true; im.castShadow = false; stage.scene.add(im); return im; }), M4 = new THREE.Matrix4();
const poles = [], barrels = [[], []], buckets = [];
for (let k = 0; k < 2; k++) { for (let i = 0; i < R.SLOTS; i++) barrels[k].push(stage.put(barrelB, 0, DECK, 0, 1, (i * 1.7 + k) % 6.28)); const b = stage.put(bucketB, 0, 0, 0, 1, 0), g = new THREE.Group(), bc = new THREE.Box3().setFromObject(b).getCenter(new THREE.Vector3()); stage.scene.remove(b); b.position.set(-bc.x, 0, -bc.z); g.add(b); g.rotation.y = k === 0 ? .5 : -.5;   /* 모형의 가운데가 자리에 오게 */ stage.scene.add(g); buckets.push({ g, obj: b, pos: new THREE.Vector3(), s: 1, bump: 0, tilt: 0, tiltT: 0 }); }
const kids = [anneM, henryM].map((rig, k) => { const p = stage.person(rig, { scale: 1 }); stage.play(p, 'Idle'); p.obj.rotation.y = k === 0 ? .5 : -.5; return p; });
const cheer = (k, name) => { const p = kids[k]; if (!p.obj.visible || !p.acts[name]) return; stage.play(p, name, true); clearTimeout(p._t); p._t = setTimeout(() => stage.play(p, 'Idle'), 900); };
// 물고기: 편마다 여섯(세 가지 모형을 번갈아) + 황금 하나. 통에서 솟고 · 양동이로 날고 · 달아난다
const UPV = new THREE.Vector3(0, Math.cos(T.TILT), -Math.sin(T.TILT)), FBASIS = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0));   /* 머리가 위 · 옆구리가 카메라 쪽 */
const pool = [[], []];
function makeFish(rig, k, gold){ const bk = rig._baked || (rig._baked = bake(rig)), obj = bk.scene.clone(), g = new THREE.Group(), tip = new THREE.Group();   /* 물고기 모형은 조각이 47~142개 — 구워서 한 덩어리로 쓴다(뼈대 몸짓 대신 몸을 흔든다) */
  obj.quaternion.setFromRotationMatrix(FBASIS); const b = new THREE.Box3().setFromObject(bk.scene), c = b.getCenter(new THREE.Vector3()); obj.position.set(-c.y, -c.z, -c.x);   /* 몸 가운데가 중심에 오게 */
  tip.add(obj); tip.rotation.x = -T.TILT; g.add(tip); g.visible = false; stage.scene.add(g); const p = { obj };
  obj.traverse(m => { if (!m.isMesh) return; m.castShadow = true; if (gold) { m.material = m.material.clone(); m.material.emissive = new THREE.Color('#ffb400'); m.material.emissiveIntensity = .55; } });
  const len = Math.max(b.max.z - b.min.z, .05); return { p, g, tip, k, gold, len, mode: 'hidden', t: 0, v: null, from: new THREE.Vector3(), to: new THREE.Vector3(), s0: 1, s1: 1, ph: Math.random() * 6, land: null }; }
for (let k = 0; k < 2; k++) { [clownM, tangM, koiM, clownM, tangM, koiM].forEach(m => pool[k].push(makeFish(m, k, false))); pool[k].push(makeFish(goldM, k, true)); }
// 양동이에 쌓이는 물고기(건진 것과 같은 모형 — 세 마리에 하나씩 더 보인다): 양동이가 「건진 것이 모이는 곳」으로 읽히게
const HEAP = 12, heap = [[], []];
for (let k = 0; k < 2; k++) for (let i = 0; i < HEAP; i++) { const rig = [clownM, tangM, koiM][i % 3], bk = rig._baked || (rig._baked = bake(rig)), o = bk.scene.clone(), b = new THREE.Box3().setFromObject(bk.scene), len = b.max.z - b.min.z, a = i / HEAP * 6.28 + k, r = .16 + (i % 2) * .1; o.scale.setScalar(.62 / len); o.rotation.set(-1.2 + (i % 3) * .25, a, 0); o.position.set(Math.cos(a) * r, .62 + (i % 3) * .06, Math.sin(a) * r); o.visible = false; buckets[k].g.add(o); heap[k].push(o); }
const showHeap = (k, n) => { const m = Math.min(HEAP, Math.ceil(n / 3)); heap[k].forEach((o, i) => { o.visible = i < m; }); };
const freeFish = (k, gold) => pool[k].find(f => f.mode === 'hidden' && f.gold === gold) || (gold ? null : pool[1 - k].find(f => f.mode === 'hidden' && !f.gold));

/** 화면의 점 아래 선착장 바닥의 자리 */
function ground(x, y){ const r = stage.pointerRay({ clientX: x, clientY: y }), t = (DECK - r.ray.origin.y) / r.ray.direction.y; return r.ray.origin.clone().addScaledVector(r.ray.direction, t); }
const pxAlong = (p, dir) => { const a = stage.screenOf(p), b = stage.screenOf(p.clone().add(dir)); return Math.hypot(b.x - a.x, b.y - a.y) || 1; };
const XV = new THREE.Vector3(1, 0, 0);
/** 격자 → 짚는 자리(화면) → 통 · 물고기 · 양동이의 자리(장면). 창 크기가 바뀔 때마다 */
const V3 = new THREE.Vector3(), seen = (x0, z0, x1, z1) => { let l = 0, r = 0, u = 0, d = 0; for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) { V3.set(x, DECK, z).project(stage.camera); if (V3.x < -1.05) l++; if (V3.x > 1.05) r++; if (V3.y > 1.05) u++; if (V3.y < -1.05) d++; } return l < 4 && r < 4 && u < 4 && d < 4; };
function lay(){ const W = innerWidth, Hh = innerHeight, S = Math.min(W, Hh), u = S / 100, cam = document.body.classList.contains('cam');
  const top = (cam ? T.CAM_GRID[0] : T.TOP) * u, bot = Hh - (cam ? T.CAM_GRID[1] : T.BOTTOM) * u, rowH = (bot - top) / 2, colW = (W / 2 - T.SIDE * 2 * u) / 3;
  const pw = Math.max(T.PAD[0] * u, Math.min(colW - T.GAP * u, T.PAD[1] * u)), ph = Math.max(T.PAD[0] * u, Math.min(rowH - (cam ? 1.6 : T.GAP) * u, pw * 1.3)), tagPx = Math.max(9.6 * u, Math.min(pw * .56, ph * T.TAG));
  for (let k = 0; k < 2; k++) for (const v of V[k]) { const c = v.slot % 3, r = v.slot < 3 ? 0 : 1, cx = k * W / 2 + T.SIDE * u + colW * (c + .5), cy = top + rowH * (r + .5), x = cx - pw / 2, y = cy - ph / 2;
    v.rect = { x, y, w: pw, h: ph, cx, cy }; Object.assign(v.pad.style, { left: x + 'px', top: y + 'px', width: pw + 'px', height: ph + 'px' }); Object.assign(v.tag.style, { width: tagPx + 'px', height: tagPx + 'px' }); v.tagPx = tagPx; if (v.n != null) paintTag(v.tag, v.n, { gold: v.gold, px: tagPx });
    const bw = ph * T.BARREL, base = ground(cx, y + ph - bw * .52), ppu = pxAlong(base, XV); v.sb = bw / ppu / .72; v.pos.copy(base); const b = barrels[k][v.slot]; b.position.copy(base); b.scale.setScalar(v.sb);
    v.rim.copy(base); v.rim.y += .6 * v.sb; const kpx = pxAlong(v.rim, UPV), rimY = stage.screenOf(v.rim).y, h = Math.max(.1, (rimY - (y + ph * T.FISH_Y)) / kpx); v.up.copy(v.rim).addScaledVector(UPV, h); v.sf = ph * T.FISH / kpx; }
  for (let k = 0; k < 2; k++) { const bk = buckets[k], bx = k === 0 ? (T.BUCKET * .7) * u : W - (T.BUCKET * .7) * u, p = ground(bx, Hh - T.BUCKET * .72 * u), ppu = pxAlong(p, XV); bk.pos.copy(p); bk.s = T.BUCKET * u / ppu / .86; bk.g.position.copy(p); bk.g.scale.setScalar(bk.s); }
  for (let k = 0; k < 2; k++) { const sb = sign[k].getBoundingClientRect(), hb = half[k].getBoundingClientRect(), room = k === 0 ? (sb.width ? sb.left : hb.left + hb.width * .3) : W - (sb.width ? sb.right : hb.right - hb.width * .3), p = kids[k], hgt = T.KID * u, x = k === 0 ? Math.max(hgt * .42, room / 2) : W - Math.max(hgt * .42, room / 2), at = ground(x, (cam ? 96 : 31.5) * u), ppu = pxAlong(at, new THREE.Vector3(0, 1, 0)); p.obj.visible = !LITE && room >= hgt * .75;   /* 가벼운 판에서는 아이들을 세우지 않는다(뼈대 모형 둘이 한 장면의 1/5) */ p.obj.position.copy(at); p.obj.scale.setScalar(hgt / ppu / 1.75); }   // 팻말 옆에 자리가 있을 때만 선다
  // 선착장: 가운데 물길을 두고 양쪽에 깐다. 뒤 끝은 위 띠 바로 아래(그 위는 바다)
  const far = ground(W / 2, 10.5 * u), near = ground(W / 2, Hh + 6 * u), wide = Math.max(Math.abs(ground(0, 10.5 * u).x), Math.abs(ground(0, Hh).x)) + .5, nx = Math.ceil((wide - T.CH) / DW) + 1, nz = Math.ceil((near.z - far.z) / DZ) + 1; let n = 0;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) for (const sgn of [-1, 1]) { if (n >= DOCK_MAX) break; const x0 = sgn > 0 ? T.CH + DW * i : -(T.CH + DW * (i + 1)), z0 = far.z + DZ * j; if (!seen(x0, z0, x0 + DW, z0 + DZ)) continue; M4.makeTranslation(x0 - PX0, 0, z0 - PZ0); for (const im of dockI) im.setMatrixAt(n, M4); n++; }   /* 화면에 안 걸리는 선착장은 깔지 않는다 */ for (const im of dockI) { im.count = n; im.instanceMatrix.needsUpdate = true; }
  const np = Math.max(2, Math.ceil((near.z - far.z) / 2.1)); for (let i = 0; i < np; i++) { let p = poles[i]; if (!p) { p = stage.put(poleB, 0, .1, 0, 1.25, i * 1.3); poles.push(p); } p.visible = true; p.position.set(0, .1, far.z + .9 + i * 2.1); } for (let i = np; i < poles.length; i++) poles[i].visible = false; }
function place(){ const P = T.PITCH * Math.PI / 180, d = (T.SPAN / 2) / Math.tan(T.FOV * Math.PI / 360); stage.camera.fov = T.FOV; stage.camera.position.set(0, DECK + d * Math.sin(P), d * Math.cos(P)); stage.camera.lookAt(0, DECK, 0); stage.camera.updateProjectionMatrix(); stage.camera.updateMatrixWorld(true);
  stage.sun.position.set(-7, 16, 8); stage.sun.target.position.set(0, 0, 0); lay(); }
stage.onResize = place; stage.resize();

// ── 물고기의 움직임
const back = u => 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2);   // 살짝 넘쳤다 돌아오는 솟기
function showFish(k, slot, n, gold){ const v = V[k][slot], f = freeFish(k, gold); v.n = n; v.gold = gold; paintTag(v.tag, n, { gold, px: v.tagPx }); v.pad.classList.remove('got'); v.pad.classList.add('up'); v.pad.classList.toggle('gold', gold); if (v.fish) hideFish(v.fish); if (!f) return; f.mode = 'rise'; f.t = 0; f.v = v; v.fish = f; f.g.visible = true; f.g.position.copy(v.rim); f.g.rotation.z = T.LEAN * (f.k ? -1 : 1); f.g.scale.setScalar(v.sf / f.len * .3); }
function hideFish(f){ f.mode = 'hidden'; f.g.visible = false; if (f.v && f.v.fish === f) f.v.fish = null; f.v = null; f.land = null; }
function padDown(v){ v.pad.classList.remove('up', 'gold', 'hint'); v.n = null; }
function sinkFish(k, slot){ const v = V[k][slot], f = v.fish; padDown(v); if (!f) return; f.mode = 'sink'; f.t = 0; v.fish = null; }
/** 물고기가 포물선으로 날아간다(양동이로 · 바다로). land = 닿았을 때 할 일 */
function flyFish(f, to, s1, dur, land){ f.mode = 'fly'; f.t = 0; f.dur = dur; f.from.copy(f.g.position); f.to.copy(to); f.s0 = f.g.scale.x; f.s1 = s1; f.land = land; if (f.v && f.v.fish === f) f.v.fish = null; }
function fishTick(dt, t){ for (const side of pool) for (const f of side) { if (f.mode === 'hidden') continue; f.t += dt; const v = f.v;
    if (f.mode === 'rise') { const u = Math.min(1, f.t / T.RISE); f.g.position.lerpVectors(v.rim, v.up, back(u)); f.g.scale.setScalar(v.sf / f.len * (.3 + .7 * u)); if (u >= 1) f.mode = 'up'; }
    else if (f.mode === 'up') { f.g.position.copy(v.up).addScaledVector(UPV, Math.sin(t * 9 + f.ph) * .05); f.g.rotation.z = T.LEAN * (f.k ? -1 : 1) + Math.sin(t * 13 + f.ph) * .22; }
    else if (f.mode === 'sink' || f.mode === 'flee') { const u = Math.min(1, f.t / (f.mode === 'sink' ? T.SINK : T.FLEE)); f.g.position.lerpVectors(v.up, v.rim, u * u); f.g.scale.setScalar(v.sf / f.len * (1 - .7 * u)); f.g.rotation.z += dt * (f.mode === 'flee' ? 26 : 0); if (u >= 1) hideFish(f); }
    else if (f.mode === 'fly') { const u = Math.min(1, f.t / f.dur); f.g.position.lerpVectors(f.from, f.to, u); f.g.position.y += T.ARC * 4 * u * (1 - u); f.g.rotation.z += dt * 15; f.g.scale.setScalar(f.s0 + (f.s1 - f.s0) * u); if (u >= 1) { const land = f.land; hideFish(f); if (land) land(); } } }
  for (const b of buckets) { b.bump = Math.max(0, b.bump - dt * 5); b.tiltT = Math.max(0, b.tiltT - dt); const sw = b.tiltT > 0 ? Math.sin(b.tiltT * 26) * .5 * Math.min(1, b.tiltT * 3) : 0; b.g.rotation.z = sw; b.g.scale.setScalar(b.s * (1 + b.bump * .12)); }
  const rattle = G.last && G.playing; for (let k = 0; k < 2; k++) barrels[k].forEach((b, i) => { b.rotation.z = rattle ? Math.sin(t * 31 + i * 2.1 + k) * .045 : 0; }); }
const bucketScreen = k => stage.screenOf(buckets[k].pos.clone().add(new THREE.Vector3(0, .55 * buckets[k].s, 0)));
const bucketTop = k => buckets[k].pos.clone().add(new THREE.Vector3(0, .5 * buckets[k].s, 0));
function intoBucket(f, k, semis){ flyFish(f, bucketTop(k), buckets[k].s * .35 / f.len, T.FLY, () => { const p = bucketScreen(k); feel.splash(p.x, p.y, 7, .55); buckets[k].bump = 1; if (G.s) showHeap(k, G.s.side[k].count); sound.play('tick', { semis: 5 + (semis || 0) }); }); }
/** 양동이에서 한 마리가 튀어 나간다(덜컹 · 끝의 세기). out = 화면 바깥쪽으로(바다) · 아니면 선착장 위로 */
function outOfBucket(k, away){ const f = freeFish(k, false); if (!f) return; const b = buckets[k], dir = k === 0 ? 1 : -1; f.v = null; f.g.visible = true; f.g.position.copy(bucketTop(k)); f.g.rotation.z = 0; f.g.scale.setScalar(b.s * .5 / f.len);
  const to = b.pos.clone().add(new THREE.Vector3(away ? -dir * 2.2 * b.s : dir * (1.6 + Math.random() * 1.6) * b.s, 0, away ? .6 : -(.8 + Math.random() * 1.2) * b.s)); flyFish(f, to, b.s * .2 / f.len, away ? .5 : .34, null); }
function resetScene(){ for (const side of pool) for (const f of side) hideFish(f); for (let k = 0; k < 2; k++) { for (const v of V[k]) { padDown(v); v.pad.classList.remove('got', 'nope'); v.lockUntil = 0; } wet[k].classList.remove('on'); num[k].classList.remove('on', 'win'); half[k].classList.remove('gold'); buckets[k].tiltT = 0; }
  showHeap(0, 0); showHeap(1, 0); G.last = false; stage.sea.scale.y = 1; $('.pad-time').classList.remove('last'); $('.pad-time i').style.transform = 'scaleX(1)'; }

// ───────────────────────── 규칙이 낸 일 → 장면이 답한다(글 · 표시로 말하지 않는다)
function onEvents(evs){ for (const e of evs) {
  if (e.type === 'up') { for (const f of e.fish) showFish(e.side, f.slot, f.n, f.gold); }
  else if (e.type === 'down') sinkFish(e.side, e.slot);
  else if (e.type === 'catch') { const v = V[e.side][e.slot], f = v.fish, p = f ? stage.screenOf(f.g.position) : { x: v.rect.cx, y: v.rect.cy }; padDown(v); anim(v.pad, 'got', 230); const semis = Math.min(9, e.streak - 1) + (e.gold ? 5 : 0);
      feel.hit(p.x, p.y, { n: e.gold ? 20 : 13, semis }); cheer(e.side, e.gold ? 'Jump' : 'Yes'); if (f) intoBucket(f, e.side, semis); if (e.gold) { for (let i = 1; i < e.add; i++) setTimeout(() => { buckets[e.side].bump = 1; const q = bucketScreen(e.side); feel.splash(q.x, q.y, 6, .5); }, 140 * i); half[0].classList.remove('gold'); half[1].classList.remove('gold'); } }
  else if (e.type === 'wrong') { const v = V[e.side][e.slot], f = v.fish, p = f ? stage.screenOf(f.g.position) : { x: v.rect.cx, y: v.rect.cy }; v.pad.classList.remove('hint'); anim(v.pad, 'nope', T.NOPE * 1000); const n0 = v.n; setTimeout(() => { if (v.n === n0 && !v.fish) padDown(v); }, T.NOPE * 1000); { const g = upFish(G.s, e.side).find(x => x.match && x.slot !== e.slot); if (g) setTimeout(() => { if (V[e.side][g.slot].pad.classList.contains('up')) anim(V[e.side][g.slot].pad, 'hint', 900); }, 380); }   /* 틀린 바로 뒤, 맞는 물고기가 떠 있으면 손 그림이 그쪽을 짚는다 */ anim(sign[e.side], 'bump', 520);   /* 짚은 수를 잠깐 남겨 흔들고 팻말을 튕긴다 — 「내가 짚은 수 ↔ 팻말」을 맞대 보게(✗ 없이) */
      if (f) { f.mode = 'flee'; f.t = 0; v.fish = null; f.v = v; } v.lockUntil = e.until; v.sprayT = 0; feel.splash(p.x, p.y, 16, 1.1, '#9fb7c4'); feel.miss(); cheer(e.side, 'HitReact'); G.hintT[e.side] = Math.max(G.hintT[e.side], T.HINT_AFTER - 1.5); anim(wet[e.side], 'on', 1050); }
  else if (e.type === 'wet') { const q = stage.screenOf(V[e.side][e.slot].rim); feel.splash(q.x, q.y, 8, .7, '#9fb7c4'); sound.play('slip'); }   // 물보라 통: 물만 한 번 더 튄다
  else if (e.type === 'jolt') { buckets[e.side].tiltT = .6; showHeap(e.side, G.s.side[e.side].count); sound.play('slip'); feel.shake(6, 160); for (let i = 0; i < e.lost; i++) setTimeout(() => outOfBucket(e.side, true), 90 * i); }
  else if (e.type === 'gold' || e.type === 'final') { sound.play('bolt'); half[0].classList.add('gold'); half[1].classList.add('gold'); if (e.type === 'final') $('.pad-time').classList.add('last'); }
  else if (e.type === 'goldlost') sinkFish(e.side, e.slot);
  else if (e.type === 'sign') { setSign(e.side, 'turn'); sound.play('tick', { semis: 7 }); }
  else if (e.type === 'last') { G.last = true; $('.pad-time').classList.add('last'); }
  else if (e.type === 'over') finish(e); } }
/** 끝: 양동이를 번갈아 한 마리씩 쏟으며 큰 수로 센다(이 놀이의 가장 큰 순간). 마지막 몇 마리는 느리게. 그 뒤에 승패 카드 */
async function finish(e){ G.playing = false; G.counting = true; clearSigns(); for (let k = 0; k < 2; k++) for (const v of V[k]) { if (v.fish) sinkFish(k, v.slot); else padDown(v); } half[0].classList.remove('gold'); half[1].classList.remove('gold');
  await feel.slow(); const c = e.count, total = c[0] + c[1], gap = Math.max(T.COUNT.MIN, Math.min(T.COUNT.MAX, T.COUNT.TOTAL / Math.max(1, total))), plan = []; let at = .2, left = total;
  for (let v = 1; v <= Math.max(c[0], c[1]); v++) for (let k = 0; k < 2; k++) { if (v > c[k]) continue; plan.push({ at, k, v }); left--; at += left < T.COUNT.SLOWN ? gap * T.COUNT.SLOW + .1 : gap; }
  for (let k = 0; k < 2; k++) { num[k].textContent = '0'; num[k].classList.remove('win'); num[k].classList.add('on'); }
  G.count = { t: 0, t0: performance.now(), i: 0, plan, e, end: at }; }
/** 세기는 장면 시계로 간다(느린 기기에서도 3초 안에 끝나게 — 밀린 수는 한 장면에 몰아서 센다) */
function countTick(dt){ const C = G.count; if (!C) return; C.t = (performance.now() - C.t0) / 1000 * (feel.st.base || 1);   /* 벽시계로 — 장면이 느린 기기에서도 제때 끝난다 */ let shown = [false, false];
  while (C.i < C.plan.length && C.plan[C.i].at <= C.t) { const q = C.plan[C.i++]; num[q.k].textContent = q.v; showHeap(q.k, C.e.count[q.k] - q.v); if (!shown[q.k]) { shown[q.k] = true; anim(num[q.k], 'tick', 170); outOfBucket(q.k, false); buckets[q.k].bump = 1; sound.play('count', { semis: Math.min(14, Math.floor(q.v / 2)) }); } }
  if (C.i >= C.plan.length && C.t >= C.end) { const e = C.e; G.count = null; num[e.winner].classList.add('win'); sound.play('cheer'); buckets[e.winner].bump = 1.6; stage.play(kids[e.winner], 'Wave'); stage.play(kids[1 - e.winner], 'Idle'); round.over({ winner: e.winner, slowest: [null, null], how: e.how, len: e.t }); G.counting = false; } }

// ───────────────────────── 손 — 물고기(통 자리)를 톡 짚는다. 손가락은 처음 닿은 편의 통만 짚는다
function doTap(k, slot){ if (!G.playing || !G.s) return null; const r = tap(G.s, k, slot); onEvents(drain(G.s)); if (r.ok) { G.knows[k] = true; G.hintT[k] = 0; } return r; }
seats.on({
  down(f){ const pad = f.el && f.el.closest ? f.el.closest('.fish-pad') : null; if (!pad) return; const k = +pad.dataset.zone, slot = +pad.dataset.slot; if (k !== f.zone || !G.playing || G.auto[k]) return; G.touching.set(f.id, pad); feel.touch(pad, f); doTap(k, slot); },
  up(f){ const pad = G.touching.get(f.id); if (pad) { G.touching.delete(f.id); feel.untouch(pad); } } });

// ───────────────────────── 판의 흐름
const LEN = Math.max(6, Math.min(R.ROUND, +Q.get('len') || R.ROUND));   // 시험만: ?len=8 로 한 판을 줄인다
const levelOf = k => (Q.get('hands') || '').split(',')[k] || null;
/** 다음 판의 조건을 정한다(보여 주기 · 셋 둘 하나 때 팻말을 미리 보여 주려고). 판마다 다른 조건이 온다 */
function prep(terms){ const no = G.no, key = terms.join('/') + '#' + no; if (G.condKey === key && G.conds) return; G.condKey = key;   /* G.no = 시작한 판의 수 — 보여 주기 · 셋 둘 하나에서 보인 팻말이 그대로 그 판의 팻말 */
  G.conds = [0, 1].map(k => { const r = seed != null ? rng(seed * 31 + no * 3 + k + 1) : Math.random, fk = terms[k] + '@' + k; if (G.first[fk] == null) G.first[fk] = Math.floor((seed != null ? rng(seed * 17 + k + 3) : Math.random)() * kinds(terms[k])); return makeCond(terms[k], r, no, G.first[fk]); }); }
let camIn = null;
if (CAMIN) { try { const m = await import('./cam.js'); camIn = await m.createFishCam({ V, G, feel, sound, upFish, tap: (k, slot) => { const r = doTap(k, slot); if (r && r.ok != null) G.camTaps++; return r; } }); } catch (e) { console.warn('카메라판을 못 엶: ' + (e && e.message)); document.body.classList.remove('cam'); } stage.resize(); }
const round = createRound({ seats, sound, feel, seat: camIn ? camIn.seat : null, other: '/kple/pad/', busy: () => G.counting || G.demo, demo, sleep: sl,
  onPhase: ph => { if (ph === 'seat') { clearSigns(); resetScene(); } if (ph === 'demo') { prep(round.S.terms); resetScene(); for (let k = 0; k < 2; k++) setSign(k, 'in'); } if (ph === 'count') { prep(round.S.terms); resetScene(); for (let k = 0; k < 2; k++) setSign(k, sign[k].classList.contains('on') ? null : 'in'); } },
  begin(info){ prep(info.terms); for (let k = 0; k < 2; k++) setSign(k, null); const no = G.no++, mk = j => seed != null ? rng(seed * 53 + no * 7 + j) : Math.random;
    G.s = create({ conds: G.conds, rnd: mk(1), rnds: [mk(2), mk(3)], stay: (camIn ? T.CAM_STAY : 1) * Math.max(...info.terms.map(t => T.STAY_BY[t] || 1)) * (info.auto === 1 && info.solo === 'easy' ? T.EASY_STAY : 1), len: LEN });   /* 물고기가 머무는 시간: 낮은 학기일수록 길게(둘이 같은 물결이라 느린 쪽에 맞춘다) · 혼자 연습 쉬움은 더 길게 */
    G.auto = [info.auto === 2, info.auto >= 1]; G.hands = [0, 1].map(k => { if (!G.auto[k]) return null; const hd = createHand(LEVELS[levelOf(k) || (info.auto === 1 ? info.solo : 'test')] || LEVELS.test, mk(4 + k)); hd.reset(0); return hd; });
    G.hintT = [0, 0]; G.drumT = 0; G.playing = true; } });
async function demo(hand){   // 보여 주기 3초: 이 판의 팻말 아래 물고기 둘이 솟고, 손 그림이 맞는 것을 톡 짚어 양동이에 담는다. 글 없음.
  G.demo = true; const fast = () => round.S.auto === 2, w = ms => fast() ? Promise.resolve() : sl(ms); await w(450);
  for (let k = 0; k < 2; k++) { const c = G.conds[k], r = Math.random, yes = c.gen(true, r, []), no = c.gen(false, r, [yes]), a = k === 0 ? 4 : 3, b = k === 0 ? 2 : 0; anim(sign[k], 'bump', 520); sound.play('tick', { semis: 7 }); await w(420); showFish(k, a, yes, false); showFish(k, b, no, false); sound.play('tick'); await w(520);
    const v = V[k][a], x = v.rect.cx, y = v.rect.y + v.rect.h * .34; hand.show(x + innerHeight * .03, y + innerHeight * .12); await hand.to(x, y, 300); const f = v.fish, p = f ? stage.screenOf(f.g.position) : { x, y }; padDown(v); anim(v.pad, 'got', 230); feel.splash(p.x, p.y, 12); sound.play('pull', { semis: k * 2 }); if (f) intoBucket(f, k, 0); await w(260); hand.hide(); sinkFish(k, b); await w(330); }
  await w(250); G.demo = false; }

stage.frame((dt, t) => { round.tick(dt); if (camIn) camIn.tick(dt / (feel.st.base || 1));
  if (G.playing && G.s) { let acc = dt; while (acc > 1e-6 && G.playing) { const h = Math.min(.05, acc); acc -= h; step(G.s, h); if (G.hands[0] || G.hands[1]) autoPlay(G.s, G.hands); onEvents(drain(G.s)); }
    const s = G.s; $('.pad-time i').style.transform = `scaleX(${s.final ? 1 : Math.max(0, 1 - s.t / s.len)})`;
    for (let k = 0; k < 2; k++) { for (const v of V[k]) if (v.lockUntil && s.t < v.lockUntil) { v.sprayT -= dt; if (v.sprayT <= 0) { v.sprayT = .2; const p = stage.screenOf(v.rim); feel.splash(p.x, p.y, 4, .45); } } else v.lockUntil = 0;   // 물보라가 이는 통은 못 짚는다
      if (G.auto[k] || camIn) continue; G.hintT[k] += dt / (feel.st.base || 1); if (G.hintT[k] >= (G.knows[k] ? T.HINT_AGAIN : T.HINT_AFTER)) { const f = upFish(s, k).find(x => x.match); if (f && s.wave.until - s.t > .7) { G.hintT[k] = 0; anim(V[k][f.slot].pad, 'hint', 900); } } }
    if (G.last && G.playing) { G.drumT -= dt; if (G.drumT <= 0) { const left = Math.max(0, s.len - s.t) / R.LAST; G.drumT = T.DRUM[1] + (T.DRUM[0] - T.DRUM[1]) * left; sound.play('drum'); } } }
  countTick(dt); fishTick(dt, t); });

// 도구가 읽는 것
const padOf = (z, want) => { const s = G.s; if (!s || !G.playing) return null; const f = upFish(s, z).find(x => x.match === want && s.wave.until - s.t > .45); return f ? V[z][f.slot].pad : null; };
window.__padGame = { name: '통통 물고기', zones: 2, G, R, T, V, pool, stage,
  snapshot: z => { const s = G.s; return s ? `${s.side[z].caught}|${s.side[z].wrongs}|${s.side[z].count}` : '-'; },
  right: z => padOf(z, true), wrong: z => padOf(z, false), pullBy: () => 10, setCond: (k, c) => { G.conds[k] = c; setSign(k, null); }, time: () => G.s ? G.s.t : 0, playing: () => G.playing, calm: () => {}, fast: k => feel.setBase(k), counts: () => G.s ? [G.s.side[0].count, G.s.side[1].count] : [0, 0], sign: k => G.conds ? signText(G.conds[k].sign()) : '',
  camTaps: () => G.camTaps, camPulls: () => G.camTaps, camPlan: () => camIn ? camIn.plan() : null, camCross: () => camIn ? camIn.cross() : null, camHeld: () => camIn ? camIn.held() : [] };
// 첫 물고기가 솟을 때 멈칫하지 않게: 모든 모형을 한 번 그려 둔다(그래픽 카드에 올리기)
{ const all = [...pool[0], ...pool[1]].map(f => f.g).concat(heap[0], heap[1]); for (const o of all) o.visible = true; stage.renderer.render(stage.scene, stage.camera); for (const o of all) o.visible = false; }
resetScene(); round.start(); const ld = $('#pad-loading'); ld.style.opacity = 0; ld.style.pointerEvents = 'none'; setTimeout(() => ld.remove(), 450);
