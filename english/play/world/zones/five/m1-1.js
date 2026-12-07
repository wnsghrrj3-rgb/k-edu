/* 음악 광장 V3 · M1 「빠르게 느리게」 판 ① Fast · Slow — 연주(다섯 구역 V3 설계 v1 · 3장 M1 · 묶음 V3Z-1).
 * 무대 = 저녁 무렵 광장의 회전목마(새로 지었다 — 예전 음악 화면 · music.glb 는 쓰지 않는다. 고고 · 동물 모형(owl · rabbit · duck · pig · cat)과 엔진만 가져왔다).
 * 낱말 · 문장은 handoff kedu/english/world/courses_v2.js 의 M1 lines 그대로("Fast!" · "Slow!"). 이 판은 낱말 둘만 쓴다.
 *   Fast → 토끼 북이 둥둥둥 빠르게 울리고 회전목마가 쌩쌩(속도선) · 갈기와 꼬리 · 깃발이 뒤로 눕고 · 토끼가 높이 뛴다 · 탄 동물들이 신난다
 *   Slow → 거북 북이 둥… 둥… 느리게, 회전목마가 느릿느릿 · 달팽이가 판에 올라탄다 · 깃발이 축 늘어지고 · 거북이 고개를 천천히 들고 · 탄 동물들이 꾸벅
 *   두드리는 빠르기를 재지 않는다 — 누르기 한 번이면 T.BEATS 동안 그 빠르기로 돌다가 보통(천천히 도는 기본)으로 돌아온다.
 * 누가 말하나 = 높은 받침대 위의 지휘자 부엉이(지휘봉이 그 빠르기로 젓는다). 손 = 무대의 북 둘(아래 왼쪽 토끼 북 · 오른쪽 거북 북 — 누를 차례면 들썩).
 * 쌓이는 것 = 광장의 가로등 여섯이 하나씩 켜진다. 끝 잔치 = 등이 다 반짝 → 둘을 한 번씩 더 → 회전목마가 한 바퀴.
 * 판의 흐름(해 보이기 → 눌러 보기 2 → 부탁 6 → 잔치 → 도장)은 engine/v3.js 의 createPlay2, 도형 연장은 ./kit.js.
 * 확인용: ?auto=right | wrong · &until=ask:3 · &until=try:0:act&hold=1.2 · ?mute · ?fresh */
import { createKit, THREE } from './kit.js?v=1';
import { sfx, chirp, tone } from '../../engine/sound.js';
import { createSparks } from '../../engine/fx.js';
import { createActor } from '../../engine/actor.js';
import { createCritter } from '../../engine/critter.js';
import { createPlay2 } from '../../engine/v3.js?v=4';

const T = { CAM: { AIM: [0, 1.6, 0], TILT: 8, FOV: 30, HALF_W: 3.8, MIN_DIST: 8.8 },
  CAR: [0, -1.3], R: 1.36, OM: { base: 0.42, fast: 3.4, slow: 0.13, k: 2.6 },              // 회전목마 자리 · 목마가 도는 반지름 · 도는 빠르기(라디안/초)
  BEATS: { fast: { n: 12, gap: 0.25 }, slow: { n: 3, gap: 1.05 } },                        // 북 박: 빠르게 = 0.25초마다 열둘(3초) · 느리게 = 1초마다 셋
  DRUM: { fast: [-2.45, 1.05], slow: [2.45, 1.05] }, OWL: [-2.75, -1.6, 1.25], GOGO: [2.7, -2.35],
  RABBIT: [-1.42, 1.15], TURTLE: [1.25, 1.15], CAR_K: 0.88,
  LAMPS: [[-4.4, -2.4], [-3.3, -3.4], [-2.0, -4.2], [2.0, -4.2], [3.3, -3.4], [4.4, -2.4]] };
const W = { fast: { text: 'Fast' }, slow: { text: 'Slow' } };
const LINES = { fast: 'Fast!', slow: 'Slow!' };

// ───────────────────────── 무대: 해 질 녘 광장 ─────────────────────────
const K = createKit({ cam: T.CAM, sky: ['#5b5bb0', '#f0918a', '#ffd39a'], ground: false, hemi: ['#ffe6cc', '#6b5a86', 0.8],
    sun: { color: '#ffb47a', power: 2.3, pos: [-6, 6, 7], box: [-9, 9, 9, -6] }, exposure: 1.0 }),
  { stage, scene, mat, box, ball, cyl, cone, disc, dome, grp } = K, v3 = new THREE.Vector3(), v4 = new THREE.Vector3();
// 돌바닥(그림 한 장을 깔아 되풀이)
{ const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#b9a58e'; x.fillRect(0, 0, 256, 256);
  const cols = ['#d9c6aa', '#cdb699', '#e3d2b6', '#c8af92', '#d4bfa2'];
  for (let r = 0; r < 8; r++) for (let q = -1; q < 8; q++) { const px = q * 32 + (r % 2) * 16 + 2, py = r * 32 + 2; x.fillStyle = cols[(r * 7 + q * 3 + 11) % cols.length]; x.beginPath(); x.roundRect(px, py, 28, 28, 9); x.fill(); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(40, 28); tx.anisotropy = 4;
  const g = new THREE.Mesh(new THREE.PlaneGeometry(80, 56).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.92 })); g.position.set(0, 0, -4); g.receiveShadow = true; scene.add(g); }
disc(2.5, 2.5, '#efdcbc', [T.CAR[0], 0.008, T.CAR[1]]); disc(2.68, 2.68, '#c99a6a', [T.CAR[0], 0.006, T.CAR[1]]);                 // 회전목마 둘레의 둥근 마당
// 먼 언덕 · 마을(창에 불)
K.hill(-9, -12, 7, '#9a7fb6'); K.hill(8, -13, 8, '#8c74ab'); K.hill(0, -15, 10, '#a68cc0', 0.3);
function townHouse(x, z, w, h, c, rc) { const g = grp([x, 0, z]); box(w, h, w * 0.8, c, [0, h / 2, 0], g); const r = cone(w * 0.78, h * 0.6, rc, [0, h + h * 0.3, 0], g, 4); r.rotation.y = Math.PI / 4;
  for (const dx of [-w * 0.22, w * 0.22]) box(w * 0.2, h * 0.24, 0.05, mat('#ffe2a0', { emissive: '#ffbf5a', emissiveIntensity: 1.3 }), [dx, h * 0.58, w * 0.4 + 0.01], g, 0.03); return g; }
for (const [x, z, w, h, c, rc] of [[-6.2, -7.5, 1.4, 1.6, '#f6c9a8', '#d9604f'], [-4.4, -8.6, 1.2, 2.0, '#bfe0f0', '#5a6fc0'], [4.6, -8.4, 1.3, 1.8, '#f9e1a8', '#c0603f'], [6.4, -7.2, 1.5, 1.5, '#d8c4f0', '#8a5ab0'], [-1.6, -9.6, 1.1, 1.7, '#ffd0d6', '#c8507a'], [1.8, -9.8, 1.2, 1.5, '#cfeec0', '#4f9a5a']]) townHouse(x, z, w, h, c, rc);
K.tree(-7.5, -5.5, 1.5, '#4f8f6a'); K.tree(7.6, -5.2, 1.6, '#4a8a66'); K.tree(5.6, -6.3, 1.2, '#5a9a72'); K.bush(-5.6, -3.4, 1.2, '#5a9a6e'); K.bush(5.5, -3.0, 1.1, '#5f9f70');
const clouds = [K.cloud(-3.4, 5.4, -7, 1.5), K.cloud(3.8, 5.8, -8, 1.8)]; clouds.forEach(c => c.traverse(m => { if (m.material) m.material = mat('#ffd2c4', { roughness: 1, emissive: '#d88a8a', emissiveIntensity: 0.3 }); }));

// ── 가로등 여섯(꺼진 채로 서 있다 → 맞을 때마다 하나씩 켜진다) + 깃발 줄
const OFF = { color: '#8f8aa6', emissive: '#000000', ei: 0 }, glowM = () => new THREE.MeshBasicMaterial({ color: '#ffd77a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
const lamps = T.LAMPS.map(([x, z]) => { const g = grp([x, 0, z]); cyl(0.17, 0.22, 0.22, '#3e3a63', [0, 0.11, 0], g); cyl(0.055, 0.075, 2.5, '#3e3a63', [0, 1.35, 0], g, 12); ball(0.09, '#ffd24a', [0, 2.58, 0], g);
  const m = new THREE.MeshStandardMaterial({ color: OFF.color, roughness: 0.4 }); const globe = ball(0.25, m, [0, 2.84, 0], g); cone(0.24, 0.18, '#3e3a63', [0, 3.14, 0], g, 16); ball(0.05, '#ffd24a', [0, 3.26, 0], g);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 14), glowM()); halo.position.set(0, 2.84, 0); g.add(halo);
  const light = new THREE.PointLight('#ffc874', 0, 4.5, 1.6); light.position.set(0, 2.7, 0); g.add(light); return { g, m, globe, halo, light, on: 0, flash: 0 }; });
function bunting(a, b, sag, n) { const pts = [], cols = ['#ff6f91', '#ffd24a', '#5ec8f0', '#8fdc6a', '#b58cf0'];
  for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t)); }
  const cv = new THREE.CatmullRomCurve3(pts), line = new THREE.Mesh(new THREE.TubeGeometry(cv, 24, 0.012, 5), mat('#fff6e0')); scene.add(line);
  const sh = new THREE.Shape(); sh.moveTo(-0.1, 0); sh.lineTo(0.1, 0); sh.lineTo(0, -0.22); const sg = new THREE.ShapeGeometry(sh);
  for (let i = 1; i < n; i++) { const p = cv.getPoint(i / n), f = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: cols[i % cols.length], side: THREE.DoubleSide, roughness: 0.8 })); f.position.copy(p); scene.add(f); } }
for (const [i, j] of [[0, 1], [1, 2], [3, 4], [4, 5]]) { const [ax, az] = T.LAMPS[i], [bx, bz] = T.LAMPS[j]; bunting([ax, 3.0, az], [bx, 3.0, bz], 0.32, 7); }

// ───────────────────────── 회전목마 ─────────────────────────
const CAR = grp([T.CAR[0], 0, T.CAR[1]]), ROT = grp(null, CAR); CAR.scale.setScalar(T.CAR_K);
cyl(1.92, 2.0, 0.24, '#f7e7c9', [0, 0.12, 0], CAR); cyl(2.02, 2.02, 0.07, '#ffcc4d', [0, 0.25, 0], CAR);                            // 돌지 않는 받침
cyl(1.8, 1.8, 0.08, '#ff8fa3', [0, 0.3, 0], ROT);
for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, w = new THREE.Mesh(new THREE.CylinderGeometry(1.81, 1.81, 0.085, 4, 1, false, a, Math.PI / 12), mat('#fff3f6')); w.position.y = 0.3; w.receiveShadow = true; ROT.add(w); }
const rimMat = mat('#fff6d8', { emissive: '#ffd27a', emissiveIntensity: 0.35, roughness: 0.4 }), rimBulbs = [];
for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; rimBulbs.push(ball(0.05, rimMat, [Math.sin(a) * 1.8, 0.36, Math.cos(a) * 1.8], ROT)); }
cyl(0.36, 0.42, 2.3, '#ffd24a', [0, 1.45, 0], ROT); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; box(0.18, 1.5, 0.05, i % 2 ? '#7fd0f0' : '#ff9fc0', [Math.sin(a) * 0.4, 1.45, Math.cos(a) * 0.4], ROT, 0.03).rotation.y = a; }
// 줄무늬 지붕 · 물결 띠 · 꼭대기 깃발
for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.15, 3, 1, true, i / 12 * Math.PI * 2, Math.PI / 6), mat(i % 2 ? '#ffffff' : '#ef5a6f', { side: THREE.DoubleSide, roughness: 0.7 })); m.position.y = 3.15; m.castShadow = true; ROT.add(m); }
cyl(2.2, 2.2, 0.06, '#ffcc4d', [0, 2.58, 0], ROT); disc(2.2, 2.2, '#c84a62', [0, 2.57, 0], ROT).rotation.x = Math.PI;
for (let i = 0; i < 24; i++) { const a = (i + 0.5) / 24 * Math.PI * 2; ball(0.15, i % 2 ? '#ef5a6f' : '#ffffff', [Math.sin(a) * 2.18, 2.5, Math.cos(a) * 2.18], ROT, [1, 0.8, 0.55]).rotation.y = a; }
ball(0.17, '#ffd24a', [0, 3.76, 0], ROT); cyl(0.025, 0.025, 0.7, '#ffffff', [0, 4.1, 0], ROT, 8);
const topFlag = grp([0, 4.4, 0], ROT); { const sh = new THREE.Shape(); sh.moveTo(0, 0.13); sh.lineTo(0.5, 0); sh.lineTo(0, -0.13); const f = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat('#ffd24a', { side: THREE.DoubleSide })); f.position.y = -0.12; topFlag.add(f); }
// 지붕 가장자리의 작은 깃발 여섯(돌면 뒤로 눕고, 느리면 축 늘어진다)
const pennants = []; { const sh = new THREE.Shape(); sh.moveTo(0, 0.08); sh.lineTo(0, -0.08); sh.lineTo(-0.45, 0); const sg = new THREE.ShapeGeometry(sh).rotateY(Math.PI / 2);
  for (let i = 0; i < 6; i++) { const a = (i + 0.25) / 6 * Math.PI * 2, p = grp([Math.sin(a) * 2.2, 2.62, Math.cos(a) * 2.2], ROT); p.rotation.y = a + Math.PI / 2; const h = grp(null, p);
    const f = new THREE.Mesh(sg, mat(['#ffd24a', '#5ec8f0', '#8fdc6a'][i % 3], { side: THREE.DoubleSide })); f.castShadow = true; h.add(f); pennants.push(h); } }
// 목마(통통한 말 — 갈기 · 꼬리) — 앞은 +z, 도는 쪽을 본다
function horse(c, mc) {
  const g = new THREE.Group(); ball(0.3, c, [0, 0, 0], g, [0.78, 0.8, 1.35]);
  const neck = cyl(0.1, 0.14, 0.38, c, [0, 0.2, 0.3], g, 14); neck.rotation.x = 0.6;
  const hd = grp([0, 0.42, 0.45], g); ball(0.16, c, [0, 0, 0], hd, [0.85, 0.95, 1.1]); ball(0.115, c, [0, -0.05, 0.15], hd, [0.9, 0.8, 1.15]); ball(0.04, '#ff9fb0', [0, -0.07, 0.27], hd, [1.6, 0.6, 0.6]);
  for (const sx of [-1, 1]) { ball(0.032, '#2d2540', [sx * 0.105, 0.05, 0.08], hd); cone(0.045, 0.13, c, [sx * 0.07, 0.17, -0.03], hd, 8).rotation.z = -sx * 0.25; }
  const mane = grp([0, 0.56, 0.4], g), tufts = []; for (let k = 0; k < 6; k++) tufts.push(ball(0.08 - k * 0.004, mc, [0, -k * 0.075, -k * 0.05], mane, [0.7, 1, 1.2]));
  const tail = grp([0, 0.08, -0.38], g); cone(0.09, 0.42, mc, [0, -0.2, 0], tail, 10).rotation.x = Math.PI;
  for (const [sx, sz, f] of [[-1, 1, 1], [1, 1, 1], [-1, -1, -1], [1, -1, -1]]) { const l = cyl(0.05, 0.045, 0.36, c, [sx * 0.11, -0.25, sz * 0.22], g, 10); l.rotation.x = -0.55 * f; ball(0.055, '#ffd24a', [sx * 0.11, -0.4, sz * 0.22 + 0.1 * f], g); }
  box(0.36, 0.06, 0.34, '#ef5a6f', [0, 0.215, -0.03], g, 0.025); box(0.4, 0.03, 0.22, '#ffd24a', [0, 0.19, -0.03], g, 0.01);
  return { g, mane, tufts, tail };
}
const horses = [['#ffffff', '#ff8fb4'], ['#ffd6e6', '#b58cf0'], ['#cfeeff', '#ffd24a'], ['#e9dcff', '#5ec8f0'], ['#fff1c4', '#ff7a6b']].map(([c, mc], i) => {
  const a = i / 5 * Math.PI * 2, h = horse(c, mc); h.g.scale.setScalar(1.12); h.a = a; h.g.position.set(Math.sin(a) * T.R, 1.0, Math.cos(a) * T.R); h.g.rotation.y = a + Math.PI / 2; ROT.add(h.g);
  cyl(0.032, 0.032, 2.25, '#ffd24a', [Math.sin(a) * T.R, 1.45, Math.cos(a) * T.R], ROT, 10); return h; });
// 빠를 때만 보이는 속도선
const lineM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }), SL = grp([T.CAR[0], 0, T.CAR[1]]); SL.scale.setScalar(T.CAR_K);
for (const [r, y, a0, len] of [[2.35, 0.7, 0.1, 1.3], [2.5, 1.2, 0.9, 1.0], [2.3, 1.7, 2.2, 1.4], [2.55, 2.1, 3.4, 1.1], [2.4, 1.0, 4.4, 1.2], [2.45, 1.55, 5.4, 1.0], [2.6, 0.5, 2.9, 0.9]]) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 4, 30, len), lineM); m.rotation.set(Math.PI / 2, 0, a0); m.position.y = y; SL.add(m); }
// 달팽이(느리게 — 판에 올라탄다)
const snail = grp([1.4, 0, 1.4]); { ball(0.13, '#c9e86a', [0, 0.1, 0.06], snail, [0.62, 0.55, 2.0]); ball(0.1, '#c9e86a', [0, 0.2, 0.28], snail);
  for (const sx of [-1, 1]) { const st = cyl(0.012, 0.012, 0.14, '#c9e86a', [sx * 0.04, 0.33, 0.3], snail, 6); st.rotation.z = -sx * 0.3; ball(0.03, '#2d2540', [sx * 0.065, 0.4, 0.31], snail); }
  ball(0.2, '#ff9f5a', [0, 0.31, -0.06], snail, [0.75, 1, 1]); const sp = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.03, 8, 20), mat('#ffd24a')); sp.position.set(0.15, 0.31, -0.06); sp.rotation.y = Math.PI / 2; snail.add(sp);
  const sp2 = sp.clone(); sp2.position.x = -0.15; snail.add(sp2); snail.scale.setScalar(1.3); snail.visible = false; }

// ── 북 둘: 토끼 북(빠르게 · 분홍) · 거북 북(느리게 · 청록)
function drum(x, z, o) {
  const g = grp([x, 0, z]), tg = grp(null, g); tg.rotation.x = 0.2;
  cyl(o.r * 0.9, o.r * 0.9, 0.1, '#ffd24a', [0, 0.05, 0], tg); cyl(o.r, o.r, o.h, o.body, [0, 0.1 + o.h / 2, 0], tg, 32);
  for (const y of [0.12, 0.1 + o.h]) { const t = new THREE.Mesh(new THREE.TorusGeometry(o.r, 0.05, 10, 36), mat(o.rim)); t.rotation.x = Math.PI / 2; t.position.y = y; t.castShadow = true; tg.add(t); }
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; ball(0.05, o.dot, [Math.sin(a) * o.r, 0.1 + o.h / 2, Math.cos(a) * o.r], tg, [1, 1.4, 1]); }
  const skin = cyl(o.r - 0.03, o.r - 0.03, 0.04, o.skin, [0, 0.12 + o.h, 0], tg, 32);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(o.r * 0.5, 0.03, 6, 30), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.16 + o.h; tg.add(ring);
  const em = grp([0, 0.1 + o.h / 2, o.r + 0.02], tg); o.emblem(em);
  return { g, tg, skin, ring, top: 0.14 + o.h, hit: K.spring(0, 260, 14), ringT: 1 };
}
const drums = {
  fast: drum(T.DRUM.fast[0], T.DRUM.fast[1], { r: 0.5, h: 0.52, body: '#ff6f91', rim: '#ffd24a', dot: '#ffffff', skin: '#fff4dc',
    emblem: e => { ball(0.11, '#ffffff', [0, -0.02, 0], e, [1, 1, 0.4]); for (const sx of [-1, 1]) ball(0.04, '#ffffff', [sx * 0.05, 0.14, 0], e, [0.8, 2.2, 0.4]); } }),
  slow: drum(T.DRUM.slow[0], T.DRUM.slow[1], { r: 0.57, h: 0.38, body: '#35b39b', rim: '#ffe08a', dot: '#c9f27a', skin: '#f6ecd0',
    emblem: e => { dome(0.13, '#5aa04a', [0, -0.05, 0], e, [1, 0.8, 0.4]).rotation.x = Math.PI / 2; ball(0.045, '#a6d86b', [0, 0.11, 0], e, [1, 1, 0.5]); } }) };
// 거북(코드 도형 — 둥근 등딱지 + 머리 + 발)
const turtle = grp([T.TURTLE[0], 0, T.TURTLE[1]]); turtle.rotation.y = 0.85; turtle.scale.setScalar(0.9);
dome(0.4, '#4c9a52', [0, 0.12, 0], turtle, [1, 0.8, 1.15]); { const r = cyl(0.42, 0.44, 0.08, '#e9d27a', [0, 0.13, 0], turtle); r.scale.z = 1.15; }
for (const [x, y, z] of [[0, 0.44, 0], [0.2, 0.36, 0.18], [-0.2, 0.36, 0.18], [0.2, 0.36, -0.2], [-0.2, 0.36, -0.2]]) ball(0.11, '#6fbf5a', [x, y, z], turtle, [1, 0.35, 1]);
for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) ball(0.1, '#a6d86b', [sx * 0.32, 0.07, sz * 0.32], turtle, [1, 0.6, 1.2]);
cone(0.05, 0.14, '#a6d86b', [0, 0.1, -0.5], turtle, 8).rotation.x = -Math.PI / 2;
const tneck = grp([0, 0.16, 0.42], turtle); { const n = cyl(0.075, 0.085, 0.26, '#a6d86b', [0, 0.06, 0.08], tneck, 12); n.rotation.x = 1.0; ball(0.15, '#a6d86b', [0, 0.14, 0.22], tneck, [1, 0.9, 1.1]);
  for (const sx of [-1, 1]) ball(0.03, '#2d2540', [sx * 0.08, 0.2, 0.33], tneck); ball(0.025, '#ff9fb0', [0, 0.1, 0.37], tneck, [2, 0.5, 0.5]); }

// ── 동물 · 고고
const [owl, rabbit, ...riders] = await Promise.all([createCritter(scene, 'owl', { size: 1.55 }), createCritter(scene, 'rabbit', { size: 1.15 }),
  ...['duck', 'pig', 'cat'].map(k => createCritter(scene, k, { size: 0.62 }))]);
// 지휘자 부엉이: 높은 받침대 + 지휘봉
{ const pg = grp([T.OWL[0], 0, T.OWL[1]]); cyl(0.42, 0.5, 0.18, '#7b5bc0', [0, 0.09, 0], pg); cyl(0.3, 0.34, T.OWL[2] - 0.26, '#fff3dc', [0, T.OWL[2] / 2, 0], pg);
  for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.035, 8, 28), mat(i % 2 ? '#ef5a6f' : '#ffd24a')); t.rotation.x = Math.PI / 2; t.position.y = 0.35 + i * 0.3; pg.add(t); }
  cyl(0.44, 0.4, 0.12, '#7b5bc0', [0, T.OWL[2] - 0.06, 0], pg); }
owl.place(T.OWL[0], T.OWL[1], 0.35); owl.state.y = T.OWL[2];
const baton = grp([0.2, 0.32, 0.12], owl.root); { const b = cyl(0.012, 0.012, 0.42, '#ffffff', [0, 0.21, 0], baton, 8); b.castShadow = false; ball(0.03, '#ffd24a', [0, 0.43, 0], baton); ball(0.035, '#7a4a25', [0, 0, 0], baton); }
rabbit.place(T.RABBIT[0], T.RABBIT[1], -0.75);
riders.forEach((c, i) => { const h = horses[[0, 2, 4][i]]; h.g.add(c.root); c.place(0, -0.06, 0); c.state.y = 0.24; });
const gogo = await createActor(scene, { model: 'gogo' }), s = gogo.state; gogo.root.traverse(o => { if (o.isMesh) o.receiveShadow = !o.name.startsWith('GogoEyes'); });
gogo.place(T.GOGO[0], T.GOGO[1], 0); gogo.lookAt(stage.camera.position);
const fx = createSparks(scene);

// ───────────────────────── 낱말의 일 ─────────────────────────
const M = { mode: null, om: T.OM.base, omTo: T.OM.base, ang: 0, extra: 0, F: 0, S: 0, cond: 0, condF: 0.6, condA: 0.25, tneck: 0.15, tneckTo: 0.15 };
const drumTop = (w, out) => { const d = drums[w]; return out.set(d.g.position.x, d.top + d.g.position.y, d.g.position.z + 0.1); };
function beat(w, i) {
  const d = drums[w], fast = w === 'fast'; d.hit.v -= fast ? 3.2 : 4.5; d.ringT = 0; M.cond = 0;
  if (fast) { tone(i % 2 ? 150 : 185, 80, 0.12, { g: 0.42 }); tone(900, 700, 0.03, { type: 'triangle', g: 0.05 }); if (i % 2 === 0) rabbit.hop(1.05, 0.46); }
  else { tone(105, 48, 0.55, { g: 0.48 }); tone(210, 100, 0.35, { type: 'triangle', g: 0.06 }); M.tneckTo = -0.55 + (i % 2) * 0.18; }
  fx.spark(drumTop(w, v3), fast ? '#ffd24a' : '#bff2e0', fast ? 5 : 10, fast ? 0.12 : 0.2, fast ? 1.6 : 0.8);
}
async function play(w) {
  const fast = w === 'fast', B = T.BEATS[w];
  M.mode = w; M.omTo = fast ? T.OM.fast : T.OM.slow; M.condF = fast ? 1 / B.gap / 2 : 1 / B.gap / 2; M.condA = fast ? 0.7 : 0.9;
  riders.forEach(c => c.mood(fast ? 'joy' : 'sleep')); owl.flap(fast ? 0.8 : 0.4); owl.lookAt(drumTop(w, v4));
  gogo.lookAt(v3.set(T.CAR[0], 1.2, T.CAR[1])); gogo.act(fast ? 'groove' : 'drowse', { mood: fast ? 'joy' : 'smile' });
  if (fast) { sfx.whoosh(); rabbit.setGait('idle'); }
  else { snail.visible = true; CAR.parent.attach(snail); snail.position.set(1.0, 0, 1.0); snail.rotation.set(0, -2.5, 0); snail.scale.setScalar(1.3);      // 달팽이가 기어 와서 판에 올라탄다
    P.tw(1.0, u => { const e = u * u * (3 - 2 * u); snail.position.set(1.0 - 0.65 * e, 0.3 * Math.min(1, u * 1.6), 1.0 - 0.9 * e); }).then(() => { if (M.mode === 'slow') ROT.attach(snail); }); }
  for (let i = 0; i < B.n; i++) { beat(w, i); await P.wait(B.gap); }
  M.mode = null; M.omTo = T.OM.base; M.condF = 0.6; M.condA = 0.25; M.tneckTo = 0.15; riders.forEach(c => c.mood('idle')); owl.lookAt(null);
  gogo.lookAt(stage.camera.position);
  if (!fast) { const s0 = snail.scale.x; await P.tw(0.45, u => snail.scale.setScalar(s0 * (1 - u))); scene.attach(snail); snail.visible = false; }
  else await P.wait(0.2);
}
// 쌓이는 것: 가로등이 하나씩 켜진다
function light(lp, k = 1) { lp.m.color.set('#fff3c0'); lp.m.emissive.set('#ffc24a'); lp.m.emissiveIntensity = 1.8 * k; lp.halo.material.opacity = Math.min(0.5, 0.2 * k); lp.light.intensity = 3.2 * k; }
async function gain(n) { const lp = lamps[n - 1]; lp.on = 1; lp.flash = 1; light(lp, 1.4); sfx.ping(0.8); tone(660 + n * 90, 700 + n * 90, 0.18, { type: 'triangle', g: 0.07, at: 0.05 });
  fx.spark(v3.set(lp.g.position.x, 2.84, lp.g.position.z), '#ffe38a', 14, 0.2, 1.4); await P.wait(0.35); }
const P = createPlay2({ id: 'M1a', slot: 1, words: ['fast', 'slow'], W, stage, gogo, home: '../intro/index.html?village=1', next: null,
  targets: { fast: { at: () => drumTop('fast', new THREE.Vector3()), r: () => tgtR('fast') }, slow: { at: () => drumTop('slow', new THREE.Vector3()), r: () => tgtR('slow') } },
  line: w => LINES[w],
  from: () => stage.screenOf(v3.set(s.pos.x - 0.3, 1.0, s.pos.z)),
  before: async w => { owl.peep(0.4); owl.flap(0.5); owl.lookAt(stage.camera.position); M.condA = 0.9; chirp('want', 1.4); await P.wait(0.15); M.condA = 0.25; },
  act: w => play(w),
  gain: n => gain(n),
  async party() { for (let k = 0; k < 3; k++) { lamps.forEach(lp => light(lp, 2.2)); rimMat.emissiveIntensity = 2.2; tone(784, 784, 0.12, { type: 'triangle', g: 0.07 }); await P.wait(0.25); lamps.forEach(lp => light(lp, 0.6)); rimMat.emissiveIntensity = 0.6; await P.wait(0.2); }
    lamps.forEach(lp => light(lp, 1.2)); rimMat.emissiveIntensity = 1.4; owl.flap(0.8); gogo.act('hopDance', { mood: 'joy', hold: 0.8 }); await P.wait(0.4); },
  async finale() { const a0 = M.extra, notes = [523, 659, 784, 1047, 784, 659, 523, 784];
    riders.forEach(c => c.mood('joy')); gogo.act('cheer', { mood: 'joy' }); notes.forEach((f, i) => tone(f, f, 0.22, { type: 'triangle', g: 0.07, at: i * 0.28 }));
    await P.tw(2.4, u => { const e = u * u * (3 - 2 * u); M.extra = a0 + e * Math.PI * 2; rimMat.emissiveIntensity = 1.4 + Math.sin(u * 30) * 0.8; if (Math.random() < 0.08) fx.spark(v3.set(T.CAR[0] + (Math.random() - 0.5) * 3, 3 + Math.random(), T.CAR[1]), '#ffe38a', 6, 0.2, 1.2); });
    riders.forEach(c => c.mood('idle')); rimMat.emissiveIntensity = 1.4; },
});
function tgtR(w) { const p = drumTop(w, v4), a = stage.screenOf(p), b = stage.screenOf(p.add(v3.set(0.72, 0, 0))); return Math.max(64, Math.hypot(b.x - a.x, b.y - a.y)); }

function step(dt) {
  const e = k => 1 - Math.exp(-k * dt);
  M.om += (M.omTo - M.om) * e(T.OM.k); M.ang += M.om * dt; ROT.rotation.y = M.ang + M.extra; SL.rotation.y = (M.ang + M.extra) * 1.08;
  M.F += ((M.mode === 'fast' ? 1 : 0) - M.F) * e(5); M.S += ((M.mode === 'slow' ? 1 : 0) - M.S) * e(4); const F = M.F, Sl = M.S, t = P.clock;
  lineM.opacity = Math.max(0, (M.om - 1.0) / (T.OM.fast - 1.0)) * 0.85;
  horses.forEach((h, i) => { h.g.position.y = 1.0 + 0.17 * Math.sin((M.ang + M.extra) * 3 + i * 1.3);
    h.mane.rotation.x = -0.15 - 1.05 * F + F * 0.2 * Math.sin(t * 34 + i); h.tufts.forEach((b, k) => { b.position.z = -k * 0.05 - F * k * 0.05; b.rotation.y = F * 0.3 * Math.sin(t * 40 + k); });
    h.tail.rotation.x = 0.3 + 1.2 * F + Sl * -0.15 + F * 0.18 * Math.sin(t * 30 + i * 2); });
  pennants.forEach((p, i) => { p.rotation.x = -1.0 + 1.0 * F - 0.45 * Sl + F * 0.18 * Math.sin(t * 28 + i * 1.7) + (1 - F) * 0.06 * Math.sin(t * 2 + i); });
  topFlag.rotation.z = -1.0 + 1.0 * F - 0.45 * Sl + F * 0.15 * Math.sin(t * 26); topFlag.rotation.y = F * 0.25 * Math.sin(t * 19);
  for (const w of ['fast', 'slow']) { const d = drums[w], pu = P.pulse(w), k = d.hit.step(dt);
    d.g.position.y = pu * 0.1; d.g.scale.setScalar(1 + pu * 0.07); d.skin.scale.set(1 - k * 0.04, 1 + k * 3, 1 - k * 0.04); d.skin.position.y = d.top - 0.02 + k * 0.03; d.tg.scale.y = 1 + k * 0.05;
    if (d.ringT < 1) { d.ringT = Math.min(1, d.ringT + dt * (w === 'fast' ? 4 : 1.6)); d.ring.scale.setScalar(1 + d.ringT * 1.6); d.ring.material.opacity = (1 - d.ringT) * 0.9; } else d.ring.material.opacity = 0; }
  rabbit.state.y = drums.fast.g.position.y * 0.5; rabbit.update(dt);
  const tp = P.pulse('slow'); M.tneck += (M.tneckTo - M.tneck) * e(M.mode === 'slow' ? 1.6 : 3); tneck.rotation.x = M.tneck + tp * -0.15; turtle.position.y = tp * 0.05;
  M.cond += dt * M.condF; baton.rotation.z = -0.5 + M.condA * Math.sin(M.cond * Math.PI * 2); baton.rotation.x = -0.3 + M.condA * 0.4 * Math.cos(M.cond * Math.PI * 2);
  owl.update(dt); riders.forEach(c => c.update(dt));
  lamps.forEach((lp, i) => { if (lp.on) { if (lp.flash > 0) { lp.flash = Math.max(0, lp.flash - dt * 1.5); } lp.halo.scale.setScalar(1 + 0.06 * Math.sin(t * 3 + i) + lp.flash * 0.5); } });
  clouds.forEach((c, i) => { c.position.x += dt * 0.04 * (i + 1); if (c.position.x > 10) c.position.x = -10; });
  gogo.update(dt); fx.tick(dt);
}
P.loop(stage, step);
