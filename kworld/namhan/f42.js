/* 남한산성 · 백성 판 마흔이틀째 「골목의 포탄」(큰판셋 C-7 · 임금 판 d42 「섬이 무너졌다」를 아래에서)
   포성의 낮 — 쾅! 성 밖 동쪽 등성이에서 청나라 대포. K.wallDown 에 'e' 가 있으면 골목에서 동쪽 성벽 한 칸이 무너지는 것을 본다(그 아래엔 아무도 없었다).
   1. 식구 모으기: 장독 뒤에 숨은 순돌이(손을 잡으면 바로 뒤에 붙어 온다) · 어머니 · 옆집 할머니(걸음이 느리다 — 손을 잡아 드리면 같이 걷지만 나도 느려진다).
   2. 골목 → 행궁 뒤: 땅에 커지는 그림자(포탄 떨어질 자리)를 비켜 간다 — 걸리면 눈더미에 넘어질 뿐, 다치는 사람은 없다. 가까이 떨어지면 순돌이가 손을 놓고 숨는다(달래서 다시 잡는다).
      할머니가 멀리 뒤처지면 멈춰 앉는다 — 서른 초 안에 돌아가 손을 잡지 않으면 이웃들과 다른 피란 집으로 길이 갈린다(낮은 학년: 놀라 앓아누워 행궁 뒤 약방으로).
   3. 행궁 뒤 피란 마당: 이웃 자리에 짚단 깔기(골라서 · 일손) → 식구 곁에 앉는다 → 해 질 무렵 소식(K.d42 · K.bundle).
   K.d5 'house' 면 분이네가 살던 집은 닷새째에 헐렸다 — 함께 쓰는 큰 집에서 나온다.
   넘기는 값: kline.f42 · diary.f42 · f42{ halmi: 'hand' | 'back' | 'gone', scare, close } · away.halmi(갈렸을 때) · frLine.halmi · f42Help · fam · hands. 한 줄 가운데 슬래시 두 개 주석 금지. */

/* 무너진 동쪽 성벽 한 칸(임금 판 d42 와 같은 자리) — 끝나면 wallMend 로 되돌린다(성벽은 모든 날이 함께 쓴다) */
const SIDE_E = -0.04;
function wallHurt(c, keep) {
  const { THREE, scene, fort, ART, art, angD, ringAt } = c;
  const M = new THREE.Matrix4(), Z0 = new THREE.Matrix4().makeScale(0, 0, 0), v = new THREE.Vector3(), live = fort.segs.filter((q) => !q.broken);
  if (keep.seg || !live.length) return keep;
  const seg = live.reduce((b, q) => (Math.abs(angD(q.th, SIDE_E)) < Math.abs(angD(b.th, SIDE_E)) ? q : b));
  scene.traverse((o) => { if (!o.isInstancedMesh) return; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); v.setFromMatrixPosition(M); if (Math.abs(v.x - seg.x) < 0.6 && Math.abs(v.z - seg.z) < 0.6 && M.determinant() !== 0) { keep.hidden.push([o, i, M.clone()]); o.setMatrixAt(i, Z0); o.instanceMatrix.needsUpdate = true; } } });
  let m; if (ART.nh_wall_broken) m = art('nh_wall_broken'); else { m = new THREE.Mesh(new THREE.BoxGeometry(8, 1.9, 2.6), new THREE.MeshStandardMaterial({ color: 0xa8a294, roughness: 1 })); m.geometry.translate(0, 0.95, 0); }
  m.position.set(seg.x, seg.y, seg.z); m.rotation.y = seg.ry; m.scale.set(seg.s, 1, 1); scene.add(m); keep.objs.push(m);
  for (const [dk, kk, s] of [[-0.014, 0.975, 0.9], [0.012, 0.97, 0.75], [0.002, 1.03, 1.15]]) { const [x, z] = ringAt(seg.th + dk, kk); const r = fort.put('nh_rubble', x, z, seg.ry + dk * 60, s, [2.2, 0.9, 1.6, 0x9a948a]); if (r) keep.objs.push(r); }
  keep.seg = seg; return keep; }
function wallMend(keep) { for (const [o, i, M] of keep.hidden) { o.setMatrixAt(i, M); o.instanceMatrix.needsUpdate = true; } keep.hidden.length = 0; }

export default function f42(c) {
  const { S, THREE, scene, say, cmd, val, pad, pads, ppl, me, SFX, choose, PLACES, HOUSES, later, endChapter, H, fort, ART, art, glow, ringAt, polar, R, C, groundRing, wallD } = c;
  const clone = (o) => JSON.parse(JSON.stringify(o)), v0 = clone(S.v), t0 = clone(S.tags), Tg = S.tags, K = c.K || {}, gentle = !!c.gentle;
  const P = PLACES, RS = 2.4, GROW = 3.2, LAG_D = 13, LAG_MAX = 30, WALK_MAX = 170;
  const dist = (a, b, x, z) => Math.hypot(a - x, b - z), near = (q, r) => !!q && dist(S.px, S.pz, q[0], q[1]) < r, rnd = (a = 1) => (Math.random() - 0.5) * 2 * a;
  const fv = (f) => (c.cam.aspect < 1 ? Math.min(70, f * 1.45) : f);
  const wallE = Array.isArray(K.wallDown) && K.wallDown.includes('e'), d5house = K.d5 === 'house';
  const ch = { title: '골목의 포탄', place: '민가 골목 · 행궁 뒤', when: '마흔이틀째 · 포성의 낮', goal: '대포 소리 — 식구를 데리고 행궁 뒤로 피한다', len: 280, idle: '' };
  const st = { ph: 'boom', t: 0, shake: 0, nextShell: 2.6, close: 0, scared: false, lagT: 0, lagN: 0, hand: false, back: false, sep: false, straw: 0, carry: false, sat: false, done: false, cam: 'wall', cut: 2, walkT: 0, eveT: 0, help: 0 };
  ch.st = st;
  c.setLight({ sun: [0xece4d4, 1.3], hemi: [0xd4d6dc, 1.25, 0x7a7a84], fog: [0xbcbcc0, 70, 380], sky: [0x8a8e98, 0xcac6be, 0xeadcc8, [0.4, 0.35, 0.4], 0.2], clouds: [0xc8c4c0, 0.95], exp: 1.02, snow: [0.05, 0.4] });
  const keepW = { objs: [], hidden: [], seg: null };

  /* ───── 자리: 골목의 우리 집 · 옆집 할머니 집 · 행궁 뒤 피란 마당 ───── */
  const clearOf = (x, z) => { for (let k = 0; k < 8; k++) { const h = HOUSES.find((q) => dist(q[0], q[1], x, z) < 5.6); if (!h) break; const a = Math.atan2(z - h[1], x - h[0]); x = h[0] + Math.cos(a) * 6; z = h[1] + Math.sin(a) * 6; } return [x, z]; };
  const byA = HOUSES.map((h, i) => [i, dist(h[0], h[1], P.alley.x, P.alley.z)]).sort((a, b) => a[1] - b[1]).map((q) => q[0]);
  if (d5house) { fort.ruin(byA[0]); fort.ruin(byA[1]); }
  const hHome = HOUSES[byA[d5house ? 2 : 0]], hHal = HOUSES[byA[d5house ? 3 : 1]];
  const front = (h, d, s = 0) => { const dx = C[0] - h[0], dz = C[1] - h[1], l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l; return clearOf(h[0] + ux * d - uz * s, h[1] + uz * d + ux * s); };
  const momP = front(hHome, 4.8, -1.4), broP = front(hHome, 4.2, 3.6), halP = front(hHal, 4.8, 0.6), startP = front(hHome, 8.2, 0.8);
  S.px = startP[0]; S.pz = startP[1]; S.pdir2 = Math.atan2(hHome[0] - S.px, hHome[1] - S.pz); ch.yaw = S.pdir2 + Math.PI;
  S.zoom = innerWidth < innerHeight ? 1.5 : 0.95;
  const jar = fort.put('nh_jar_group', broP[0] + 0.9, broP[1] - 0.6, 0.6, 1, [1.4, 0.9, 1, 0x6a4a3a]); void jar;
  const X = P.palace.x, Z = P.palace.z, SH = [X - 2, Z - 15.5], SPOT = [SH[0] - 1.6, SH[1] - 2.2];
  const potP = [SH[0] + 2.6, SH[1] - 3.2], pileP = [SH[0] - 6.4, SH[1] + 1.6];
  const potFb = () => { const g = new THREE.Group(), ir = new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.7, metalness: 0.3 }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), ir); b.rotation.x = Math.PI; b.position.y = 0.9; g.add(b); for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.4), new THREE.MeshStandardMaterial({ color: 0x8a847a })); s.position.set(Math.cos(i * 2.1) * 0.5, 0.25, Math.sin(i * 2.1) * 0.5); g.add(s); } return g; };
  fort.put('nh_pot', potP[0], potP[1], 0.4, 1, potFb);
  const potFire = c.makeFire(potP[0], potP[1], { light: false, s: 0.45 }); potFire.level = 0.5;
  const strawFb = () => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0xd8c07a, roughness: 1 }); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.1, 10), m); b.rotation.z = Math.PI / 2; b.position.set(0, 0.34 + Math.floor(i / 2) * 0.55, (i % 2) * 0.62 - 0.3); g.add(b); } return g; };
  fort.put('nh_straw', pileP[0], pileP[1], 0.3, 1, strawFb);
  /* 피란 마당의 이웃들(앉아 있다) — 짚단을 깔아 줄 두 자리 */
  const NB = [[SH[0] + 4.6, SH[1] + 1.2, 'halmi'], [SH[0] + 5.6, SH[1] - 1.4, 'folkw'], [SH[0] - 4.4, SH[1] - 4.6, 'folk'], [SH[0] + 0.6, SH[1] + 3.6, 'folkw'], [SH[0] - 6, SH[1] - 1.8, 'folk'], [SH[0] + 3.6, SH[1] + 4.2, 'bbro']];
  const nbs = NB.map(([x, z, k], i) => { const p = ppl.cast(k, x, z, Math.atan2(potP[0] - x, potP[1] - z), k === 'halmi' ? { name: '이웃 할아버지', hat: 'scarf', hairC: 0xd8d4cc, chima: false } : k === 'bbro' ? { name: '이웃 아이' } : {}); p.quiet = true; p.pose = 'sit'; if (i === 0) p.name = '이웃 할아버지'; return p; });
  const SP = [[nbs[1].x - 0.9, nbs[1].z + 0.4], [nbs[2].x + 0.6, nbs[2].z + 1.0]], SPN = ['아기 업은 아주머니', '이웃 아저씨'];
  const strawObj = [];
  const shelterSol = ppl.cast('sol', SH[0] + 7.5, SH[1] + 5, -2.2, { spear: false }); shelterSol.quiet = true;

  /* ───── 식구 셋 — 집 앞 · 장독 뒤 · 옆집 앞 ───── */
  const fam = { bro: ppl.cast('bbro', broP[0], broP[1], 0, { name: '순돌이' }), mom: ppl.cast('bmom', momP[0], momP[1], 0, { name: '어머니' }), halmi: ppl.cast('halmi', halP[0], halP[1], 0) };
  for (const k in fam) { fam[k].quiet = true; fam[k].look = 'me'; }
  fam.bro.pose = 'kneel';
  const F = { bro: { p: fam.bro, st: 'home' }, mom: { p: fam.mom, st: 'home' }, halmi: { p: fam.halmi, st: 'home', hp: 0 } };
  const NM = { bro: '순돌이', mom: '어머니', halmi: '할머니' }, IC = { bro: '🧒', mom: '🧡', halmi: '👵' };
  pad('bro', broP[0], broP[1], 0x8ad0ff, 2.0); pad('mom', momP[0], momP[1], 0x8ad0ff, 2.0); pad('halmi', halP[0], halP[1], 0x8ad0ff, 2.0);
  pad('sh', SH[0], SH[1], 0x7ad07a, 5.2); pad('sit', SPOT[0], SPOT[1], 0xffcf4d, 1.9); pad('pile', pileP[0] + 1.2, pileP[1] - 1.2, 0xffcf4d, 1.7);
  SP.forEach((q, i) => pad('sp' + i, q[0], q[1], 0x8ad0ff, 1.6));
  const seatOf = { bro: [SPOT[0] + 0.8, SPOT[1] + 0.5], mom: [SPOT[0] - 0.9, SPOT[1] + 0.3], halmi: [SPOT[0] - 0.1, SPOT[1] + 1.4] };
  const crumbs = [];

  /* ───── 연기 · 눈보라(부드러운 동그라미) ───── */
  const puffTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); })();
  const puffs = [];
  function puff(x, y, z, s, col, op, life, rise) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: col, transparent: true, opacity: op, depthWrite: false })); sp.position.set(x, y, z); sp.scale.set(s, s, 1); sp.renderOrder = 4; scene.add(sp); puffs.push({ o: sp, t: 0, life, s, op, rise, vx: rnd(0.6), vz: rnd(0.6), spr: true }); }
  function artPuff(x, y, z, s, life) { if (!ART.nh_smoke_puff) return; const m = art('nh_smoke_puff'); m.position.set(x, y, z); m.scale.setScalar(s * 0.3); scene.add(m); puffs.push({ o: m, t: 0, life, s, rise: 1.4, vx: 0, vz: 0, spr: false }); }

  /* ───── 청나라 대포 — 동쪽 성 밖 등성이(골목에서는 성벽 너머 연기만 보인다) ───── */
  const cannonFb = () => { const g = new THREE.Group(), dk = new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.6, metalness: 0.4 }), wd = new THREE.MeshStandardMaterial({ color: 0x5a4030, roughness: 0.9 });
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.4, 3, 12), dk); b.rotation.x = Math.PI / 2 - 0.12; b.position.set(0, 1.05, 0.2); g.add(b);
    const car = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 2.2), wd); car.position.set(0, 0.62, -0.2); g.add(car);
    for (const sx of [-0.6, 0.6]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.14, 14), wd); w.rotation.z = Math.PI / 2; w.position.set(sx, 0.55, 0.2); g.add(w); } return g; };
  const CAN = [-0.2, -0.04, 0.12].map((a) => { const [x, z] = ringAt(a, 1.34); const ry = Math.atan2(C[0] - x, C[1] - z); fort.put('nh_cannon', x, z, ry, 2.4, cannonFb); return { x, z, ry, mx: x + Math.sin(ry) * 4.6, mz: z + Math.cos(ry) * 4.6 }; });
  const flashes = [];
  function fire(i) { c.meet('cannon'); const cn = CAN[i != null ? i : Math.floor(Math.random() * CAN.length)], y = H(cn.mx, cn.mz) + 1.3;
    SFX.drum(0.4); for (let k = 0; k < 3; k++) puff(cn.mx + rnd(0.6), y + k * 0.8, cn.mz + rnd(0.6), 3 + k * 1.2, 0xb8b6b0, 0.75, 3.6, 2.6); artPuff(cn.mx, y, cn.mz, 1.4, 2.4);
    const f = glow(scene, cn.mx, y, cn.mz, 5, 0xffb060); flashes.push({ o: f, t: 0.18 }); }

  /* ───── 무너지는 동쪽 성벽(골목에서 보인다) ───── */
  const wIn = ringAt(SIDE_E, 0.975), toW = [wIn[0] - startP[0], wIn[1] - startP[1]], toWl = Math.hypot(toW[0], toW[1]) || 1, uW = [toW[0] / toWl, toW[1] / toWl];
  const tall = innerWidth < innerHeight, camW = [wIn[0] - uW[0] * (tall ? 20 : 26) + uW[1] * 7, wIn[1] - uW[1] * (tall ? 20 : 26) - uW[0] * 7];
  function wallBoom() { const y = H(wIn[0], wIn[1]) + 2; SFX.drum(1); SFX.door(); st.shake = 0.8;
    if (wallE) { wallHurt(c, keepW); for (let k = 0; k < 12; k++) puff(wIn[0] + rnd(4), y + Math.random() * 3, wIn[1] + rnd(4), 3 + Math.random() * 3, 0xd8d4cc, 0.85, 2.8, 2.2); say('쿵—! 동쪽 성벽 한 칸이 무너졌다. 그 아래엔 아무도 없었다', 'wf', 3.6); }
    else { const o = ringAt(SIDE_E, 1.08); for (let k = 0; k < 8; k++) puff(o[0] + rnd(3), H(o[0], o[1]) + 2 + Math.random() * 3, o[1] + rnd(3), 3 + Math.random() * 2, 0xd8d4cc, 0.8, 2.6, 2.4); say('쿵—! 성벽 바로 밖에 떨어졌다. 성벽은 버텼다', 'wf', 3.4); } }

  /* ───── 포탄 그림자 · 떨어짐 ───── */
  const shells = [], bits = [];
  const rmMesh = (m) => { if (!m) return; scene.remove(m); if (m.geometry) m.geometry.dispose(); if (m.material) m.material.dispose(); };
  function okSpot(x, z) { if (wallD(x, z) > -9) return false; if (dist(x, z, SH[0], SH[1]) < 15 || dist(x, z, X, Z) < 17) return false;
    if (HOUSES.some((h) => dist(h[0], h[1], x, z) < 3.8)) return false;
    for (const k in F) { const f = F[k]; if (f.st !== 'follow' && f.st !== 'safe' && f.st !== 'gone' && dist(f.p.x, f.p.z, x, z) < 4.6) return false; }
    for (const o of shells) if (dist(o.x, o.z, x, z) < 3.6) return false;
    if (!S.moving && dist(x, z, S.px, S.pz) < 4.6) return false;
    return true; }
  function spawnAuto() { for (let n = 0; n < 14; n++) { let x, z;
      if (S.moving && Math.random() < 0.7) { const d = 7.5 + Math.random() * 3.5, a = (S.pdir2 || 0) + rnd(0.3); x = S.px + Math.sin(a) * d; z = S.pz + Math.cos(a) * d; }
      else { const a = Math.random() * 6.28, d = 6 + Math.random() * 10; x = S.px + Math.cos(a) * d; z = S.pz + Math.sin(a) * d; }
      if (okSpot(x, z)) { shellAt(x, z); return; } } }
  function shellAt(x, z) { fire(); shells.push({ x, z, t: 0, edge: groundRing(scene, x, z, RS - 0.24, RS, 0xff6a3a, 0.7, 36), d: null, dr: 0 }); }
  const tileM = new THREE.MeshStandardMaterial({ color: 0x3e3e46, roughness: 0.9 }), thatchM = new THREE.MeshStandardMaterial({ color: 0xb89a5a, roughness: 1 }), tileG = new THREE.BoxGeometry(0.46, 0.07, 0.32);
  function impact(o) { rmMesh(o.edge); rmMesh(o.d); const y = H(o.x, o.z); SFX.drum(0.9); SFX.thunk(); st.shake = Math.max(st.shake, near([o.x, o.z], 16) ? 0.35 : 0.12);
    for (let k = 0; k < 7; k++) puff(o.x + rnd(1.4), y + 0.6 + Math.random(), o.z + rnd(1.4), 2 + Math.random() * 1.6, 0xf4f6fa, 0.92, 1.4, 2.6);
    groundRing(scene, o.x, o.z, 0.02, 1.4, 0x4a4a52, 0.5, 24); if (ART.nh_crater) fort.put('nh_crater', o.x, o.z, Math.random() * 6.28, 0.75, null, null, y + 0.03);
    /* 가까운 집 지붕에서 기와(짚)가 미끄러져 떨어진다 */
    const h = HOUSES.reduce((b, q) => (dist(q[0], q[1], o.x, o.z) < dist(b[0], b[1], o.x, o.z) ? q : b), HOUSES[0]);
    if (dist(h[0], h[1], o.x, o.z) < 9.5) { const top = H(h[0], h[1]) + 3.4, mat = h[3] === 'tile' ? tileM : thatchM; for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(tileG, mat); const sx = h[0] + rnd(1.8), sz = h[1] + rnd(1.4), dx = o.x - h[0], dz = o.z - h[1], dl = Math.hypot(dx, dz) || 1, ex = h[0] + dx / dl * (3.4 + Math.random() * 1.6) + rnd(1), ez = h[1] + dz / dl * (3.4 + Math.random() * 1.6) + rnd(1); m.position.set(sx, top, sz); m.rotation.y = Math.random() * 3; scene.add(m); bits.push({ m, a: [sx, top, sz], b: [ex, H(ex, ez) + 0.05, ez], t: -k * 0.06, T: 0.6 }); } SFX.wood(); }
    if (near([o.x, o.z], RS)) { st.close++; const dx = S.px - o.x, dz = S.pz - o.z, d = Math.hypot(dx, dz) || 1; S.px = o.x + dx / d * (RS + 0.8); S.pz = o.z + dz / d * (RS + 0.8); say('쿵! 눈더미에 넘어졌다 — 다치지는 않았다. 검은 그림자를 비켜 가자', 'hitme' + st.close, 2.8); }
    for (const k in F) { const f = F[k]; if (f.st === 'follow' && dist(f.p.x, f.p.z, o.x, o.z) < RS + 1.5) { f.p.pose = 'kneel'; f.crouch = 1.1; } }
    if (!st.scared && st.ph === 'walk' && F.bro.st === 'follow' && near([o.x, o.z], 9)) scare(); }

  /* ───── 식구가 따라온다(내 발자국을 따라) ───── */
  function gather(k, quiet) { const f = F[k]; if (f.st !== 'home') return; f.st = 'follow'; f.p.pose = 'stand'; crumbs.push([S.px, S.pz]); if (k === 'halmi') f.hp = crumbs.length - 1;
    if (pads[k]) pads[k].m.visible = false; SFX.page();
    if (!quiet) { if (k === 'bro') { ppl.talk(f.p, '누나…! 무서워.', 2.6); later(1.4, () => say('순돌이 손을 꼭 잡았다 — 바로 뒤에 붙어 온다', 'gb', 2.8)); val('fam', { bro: 5 }, '순돌이 손을 잡았다'); }
      if (k === 'mom') { ppl.talk(f.p, '분아, 잘했다! 할머니도 모시고 가자.', 3); val('fam', { mom: 3 }, '어머니 곁에'); }
      if (k === 'halmi') { ppl.talk(f.p, '아이고, 이 늙은 걸 데리러 왔구나…', 3); later(1.4, askHand); } }
    if (F.bro.st !== 'home' && F.mom.st !== 'home' && F.halmi.st !== 'home' && st.ph === 'gather') toWalk(); }
  /* 할머니와 어떻게 갈까 — 손을 잡고 천천히(나도 느려진다) / 앞장선다(할머니는 뒤따라 — 너무 멀어지면 뒤처진다) */
  function askHand() { if (st.hand || st.asked || F.halmi.st !== 'follow' || c.choosing() || st.done) return; st.asked = true;
    choose('할머니는 걸음이 느리다 — 어떻게 갈까?', [
      { ic: '🤝', t: '할머니 손을 잡고 천천히', s: '함께 걷는다', gain: '할머니와 떨어지지 않는다', loss: '나도 느려진다 · 그림자를 비키기 어렵다', fn: () => takeHand() },
      { ic: '🏃', t: '순돌이 손을 잡고 앞장선다', s: '할머니는 뒤따라 오신다', gain: '빨리 간다 · 그림자를 비키기 쉽다', loss: '할머니가 뒤처질 수 있다', fn: () => { st.ahead = true; say('할머니는 뒤따라 오신다 — 너무 멀어지면 뒤처진다', 'ah', 3.2); } }],
      '포탄이 떨어지는 골목 — 행궁 뒤 피란 마당까지 멀다', { timer: 15, onTimeout: () => takeHand() }); }
  function toWalk() { st.ph = 'walk'; st.walkT = 0; say('행궁 뒤 피란 마당으로! — 초록 고리', 'tw', 3.2); }
  function takeHand() { const f = F.halmi; st.hand = true; if (f.st === 'lag') { st.back = true; val('hands', 4, '뒤처진 할머니께 돌아갔다'); }
    f.st = 'follow'; f.p.pose = 'stand'; crumbs.push([S.px, S.pz]); if (pads.hb) pads.hb.m.visible = false; SFX.good();
    ppl.talk(f.p, st.back ? '돌아와 줬구나… 네 손이 참 따뜻하다.' : '고맙다, 얘야. 천천히 가자꾸나.', 3.2); val('fam', { halmi: 6 }, '할머니 손을 잡았다'); }
  function lag() { const f = F.halmi; f.st = 'lag'; st.lagT = 0; st.lagN++; f.p.tx = f.p.x; f.p.tz = f.p.z; f.p.pose = 'sit';
    ppl.talk(f.p, '아이고… 숨이 차서… 먼저들 가거라.', 3.4); pad('hb', f.p.x, f.p.z, 0x8ad0ff, 2.4); say('할머니가 멀리 뒤처져 주저앉았다 — 돌아가 손을 잡을까?', 'lag' + st.lagN, 3.6); SFX.bad(); }
  let sepP = [];
  function separate() { const f = F.halmi; if (f.st === 'gone' || f.st === 'safe') return; f.st = 'gone'; st.sep = true; if (pads.hb) pads.hb.m.visible = false; const hx = f.p.x, hz = f.p.z;
    if (gentle) { const s1 = ppl.cast('sol', hx + 4, hz + 3, 0, { spear: false }); s1.quiet = true; s1.tx = hx + 0.9; s1.tz = hz; s1.speed = 4; sepP = [s1];
      later(2.2, () => { ppl.talk(s1, '할머니, 놀라 기운이 없으시구려. 약방으로 모시겠소.', 3.2); f.p.pose = 'stand'; for (const p of [f.p, s1]) { p.tx = X - 24; p.tz = Z - 6; p.speed = 1.6; } });
      cmd('', '할머니가 놀라 기운을 잃으셨다 — 군사가 행궁 뒤 약방으로 모셔 갔다.', 4.2); }
    else { const a1 = ppl.cast('folkw', hx + 4, hz + 2.4, 0), a2 = ppl.cast('folk', hx + 4.6, hz - 1, 0); a1.quiet = a2.quiet = true; a1.tx = hx + 0.9; a1.tz = hz + 0.4; a2.tx = hx + 1.2; a2.tz = hz - 0.7; a1.speed = a2.speed = 4; sepP = [a1, a2];
      later(2.2, () => { ppl.talk(a1, '할머니, 저희랑 가요 — 저쪽 피란 집이 가까워요!', 3.2); f.p.pose = 'stand'; for (const p of [f.p, a1, a2]) { p.tx = P.north.x + rnd(3); p.tz = P.north.z + 6 + rnd(3); p.speed = 1.8; } });
      cmd('', '할머니는 이웃들과 다른 피란 집으로 가셨다 — 포탄 소리에 길이 갈렸다.', 4.2); }
    later(16, () => { for (const p of [f.p, ...sepP]) p.m.visible = false; });
    val('fam', { halmi: -10 }, '할머니와 길이 갈렸다'); SFX.bad(); }
  function scare() { const f = F.bro; st.scared = true; f.st = 'scared'; const a = (S.pdir2 || 0) + Math.PI / 2 * (Math.random() < 0.5 ? 1 : -1), q = clearOf(S.px + Math.sin(a) * 3.6, S.pz + Math.cos(a) * 3.6); f.p.tx = q[0]; f.p.tz = q[1]; f.p.speed = 5; f.hide = q;
    ppl.talk(f.p, '무서워! 누나…!', 2.8); say('순돌이가 손을 놓고 숨었다 — 곁에 가서 달래고 손을 다시 잡자', 'sc', 3.4); pad('b2', q[0], q[1], 0x8ad0ff, 2.0); }
  function calm() { const f = F.bro; st.calmed = true; f.st = 'follow'; f.p.pose = 'stand'; crumbs.push([S.px, S.pz]); if (pads.b2) pads.b2.m.visible = false; SFX.good(); ppl.talk(f.p, '…누나 손 안 놓을게.', 2.6); val('fam', { bro: 3 }, '순돌이를 달랬다'); }
  function arrive(k) { const f = F[k]; if (f.st === 'safe') return; f.st = 'safe'; const q = seatOf[k]; f.p.tx = q[0]; f.p.tz = q[1]; f.p.speed = 3.2; f.p.look = null; }
  function follow() {
    const lc = crumbs[crumbs.length - 1]; if (!lc || dist(S.px, S.pz, lc[0], lc[1]) > 0.4) crumbs.push([S.px, S.pz]);
    let k = 0;
    for (const key of ['bro', 'mom', 'halmi']) { const f = F[key]; if (f.st !== 'follow') continue; const idx = Math.max(0, crumbs.length - 1 - (k + 1) * 3);
      if (key === 'halmi' && !st.hand) { f.hp = Math.min(f.hp, idx); const q = crumbs[f.hp]; if (q && dist(f.p.x, f.p.z, q[0], q[1]) < 0.7 && f.hp < idx) f.hp++; const q2 = crumbs[f.hp]; if (q2) { f.p.tx = q2[0]; f.p.tz = q2[1]; } f.p.speed = 2.2;
        if (dist(f.p.x, f.p.z, S.px, S.pz) > LAG_D && st.ph !== 'shelter') lag(); }
      else { const q = crumbs[idx]; f.p.tx = q[0]; f.p.tz = q[1]; f.p.speed = dist(f.p.x, f.p.z, q[0], q[1]) > 3 ? 8 : 5; if (key === 'halmi') f.hp = idx; k++; } } }
  /* 다 왔나: 순돌이 · 어머니 · 할머니(함께 왔거나 갈렸거나) */
  const allIn = () => F.bro.st === 'safe' && F.mom.st === 'safe' && (F.halmi.st === 'safe' || F.halmi.st === 'gone');
  function toShelter() { if (st.ph !== 'walk') return; st.ph = 'shelter'; gauge(false); for (const o of shells) { rmMesh(o.edge); rmMesh(o.d); } shells.length = 0;
    say(st.sep ? '행궁 뒤 피란 마당 — 순돌이와 어머니는 곁에 있다' : '행궁 뒤 피란 마당 — 식구 모두 왔다!', 'arr', 3.2); SFX.good();
    later(1.6, () => ppl.talk(fam.mom, st.sep ? (gentle ? '할머니는 약방으로 가셨대. 우선 앉자.' : '할머니는… 이웃들이 모셨을 거다. 우선 앉자.') : '여기는 포탄이 닿지 않는대. 분아, 고생했다.', 3.4)); }
  /* 가만히 있으면 돕는다(대신 — 할머니는 걸음이 늦어 갈린다) */
  function helpWalk() { if (st.ph !== 'walk') return; st.help++; Tg.f42Help = (Tg.f42Help || 0) + 1; cmd('이웃 아저씨', '분이네! 이리로 — 내가 앞장서마!', 3.4);
    S.px = SH[0] + 1; S.pz = SH[1] + 3; crumbs.push([S.px, S.pz]);
    for (const k of ['bro', 'mom']) { const f = F[k]; f.p.x = SH[0] + rnd(1.5); f.p.z = SH[1] + 3 + rnd(1); f.p.pose = 'stand'; if (pads.b2) pads.b2.m.visible = false; arrive(k); }
    if (st.hand && F.halmi.st === 'follow') { F.halmi.p.x = SH[0] - 1; F.halmi.p.z = SH[1] + 4; arrive('halmi'); } else separate();
    val('cold', 3, '오래 바깥에 있었다'); toShelter(); }

  ch.start = () => {
    S.frozen = true; st.cam = 'wall'; st.cut = 2; SFX.drum(0.8); fire(1); st.shake = 0.4;
    c.kingCmd('대포 소리가 나면 골목 사람들은 행궁 뒤로 피하라');
    cmd('', '마흔이틀째 낮 — 쾅! 성 밖 동쪽 등성이에서 처음 듣는 큰 소리.', 3.2);
    later(1.4, () => fire(0)); later(2.6, () => fire(2));
    later(3.4, wallBoom);
    later(7.6, () => { st.cam = 'fam'; st.cut = 2; cmd('이웃 아저씨', '명령이 내려왔다 — 「대포 소리가 나면 골목 사람들은 행궁 뒤로 피하라!」', 4.4); });
    later(12.2, () => { ppl.talk(fam.mom, '분아! 순돌이 데리고 와! 할머니도!', 3); if (d5house) say('닷새째 밤 헐린 집터 옆 — 함께 쓰는 큰 집에서 식구가 나온다', 'dh', 3.4); });
    later(14.6, () => { st.cam = null; S.frozen = false; st.ph = 'gather'; say('장독 뒤에 숨은 순돌이 · 어머니 · 옆집 할머니 — 곁에 가서 선다(파란 고리)', 'g0', 4); }); };
  ch.assist = (lv) => {
    if (lv === 1) { if (st.ph === 'gather') cmd('어머니', F.bro.st === 'home' ? '분아, 순돌이가 장독 뒤에 숨었다! 곁에 가서 손을 잡아!' : F.halmi.st === 'home' ? '옆집 할머니도 모셔 오너라!' : '어서 내 곁으로!', 3.2); else if (st.ph === 'walk') cmd(F.halmi.st === 'lag' ? '어머니' : '이웃 아저씨', F.halmi.st === 'lag' ? '분아, 할머니가 뒤처지셨다!' : F.bro.st === 'scared' ? '순돌이가 숨었다 — 달래서 손을 잡아라!' : '행궁 뒤로! 초록 고리로 가거라!', 3.2); else if (st.ph === 'shelter') cmd('어머니', '분아, 여기 우리 곁에 앉자.', 3); return; }
    if (st.ph === 'gather') { st.help++; Tg.f42Help = (Tg.f42Help || 0) + 1; cmd('어머니', '내가 순돌이를 안으마 — 할머니 손은 네가 잡아라!', 3.4); S.px = halP[0] - 1.4; S.pz = halP[1] + 1; gather('bro', true); gather('mom', true); gather('halmi', true); takeHand(); return; }
    if (st.ph === 'walk') { helpWalk(); return; }
    if (st.ph === 'shelter') { S.px = SPOT[0]; S.pz = SPOT[1]; sit(); } };

  /* ───── 피란 마당: 짚단 · 앉기 · 해 질 무렵 ───── */
  function strawPick() { st.carry = true; SFX.wood(); say('짚단 하나를 안았다 — 이웃 자리(파란 고리)에 깔아 준다', 'st' + st.straw, 2.8); }
  function strawPut(i) { st.carry = false; st.straw++; st['sp' + i] = 1; if (pads['sp' + i]) pads['sp' + i].m.visible = false; const q = SP[i], m = fort.put('nh_straw', q[0] + 0.4, q[1] - 0.6, 1.2, 0.6, strawFb); if (m) strawObj.push(m);
    ppl.talk(nbs[i + 1], i ? '고맙다, 얘야. 언 땅이 덜 차갑구나.' : '아기가 덜 춥겠다. 고맙구나.', 3); val('hands', 3, `${SPN[i]} 자리에 짚단을 깔았다`); SFX.good(); }
  function sit() { if (st.sat) return; st.sat = true; st.ph = 'eve'; S.frozen = true; st.cam = 'eve'; st.cut = 2; st.eveT = 0; S.px = SPOT[0]; S.pz = SPOT[1]; S.pdir2 = Math.atan2(potP[0] - S.px, potP[1] - S.pz);
    for (const k of ['bro', 'mom', 'halmi']) if (F[k].st === 'safe') { const q = seatOf[k]; F[k].p.x = F[k].p.tx = q[0]; F[k].p.z = F[k].p.tz = q[1]; F[k].p.pose = 'sit'; F[k].p.ry = Math.atan2(potP[0] - q[0], potP[1] - q[1]); }
    c.setLight({ sun: [0xe8b080, 0.75], hemi: [0xb8b4c4, 0.95, 0x5a5a6a], fog: [0x9a9aa8, 50, 300], sky: [0x6a6e84, 0xc8a890, 0xf0b080, [0.5, 0.12, 0.3], 0.5], clouds: [0xb0a8a8, 0.9], exp: 1.0, snow: [0.02, 0.2] });
    potFire.level = 1; SFX.fire(); }
  const KD = { hold: ['그래도 버티기로 했다', '임금님이 끝까지 버티신대. 성문은 안 연대.'], go: ['성문을 나서기로 했다', '임금님이 성문을 나서기로 하셨대. …싸움이 끝날지도 몰라.'], letter: ['조건을 다시 묻는 편지를 보냈다', '청나라에 편지를 또 보내셨대. 하루를 벌었다고.'] }[K.d42] || ['포탄 아래서 사람들을 안쪽으로 물렸다', '임금님도 오늘 포탄 아래로 나오셨대.'];
  function eveStep(dt) { st.eveT += dt; const T = st.eveT, hit = (k) => T - dt < k && T >= k;
    if (hit(0.6)) cmd('', '해 질 무렵 — 포성이 멎었다. 가마솥에 멀건 죽이 끓는다.', 4);
    if (hit(3.2)) val('belly', 3, '죽 반 국자');
    if (hit(4.8)) { shelterSol.tx = SH[0] + 2; shelterSol.tz = SH[1] + 1.4; shelterSol.speed = 3; }
    if (hit(6.4)) { ppl.talk(shelterSol, KD[1], 3.6); cmd('군사', KD[1], 3.8); }
    if (hit(10.6) && K.bundle) { ppl.talk(nbs[1], '서문에 강화도 왕자님 옷이 왔대… 강화도가 무너졌대.', 3.6); }
    if (hit(14.4)) { const l = st.sep ? (gentle ? '할머니는 약방에 누워 계신대. 내일 같이 가 보자.' : '할머니는 저쪽 피란 집에 계실 거다. 내일 찾아보자.') : st.hand ? '할머니, 분이가 손을 잡아 드렸지요?' : '다 같이 왔으니 됐다.'; ppl.talk(fam.mom, l, 3.6); }
    if (hit(17.4)) { if (!st.sep) ppl.talk(fam.halmi, st.hand ? '그럼. 이 손이 날 살렸지.' : '늙은이 걸음이라 미안하구나.', 3); else ppl.talk(fam.bro, '할머니 보고 싶어…', 2.8); }
    if (hit(20.4)) ppl.talk(fam.bro, '누나… 우리 집에 갈 수 있어?', 3);
    if (hit(23.2)) ppl.talk(me, '응. 꼭.', 2.4);
    if (hit(25.6)) finish(); }

  /* ───── 할 일 ───── */
  const remain = () => Math.max(0, Math.ceil(LAG_MAX - st.lagT));
  ch.optHead = '골라서 할 일';
  ch.tasks = () => {
    const gw = st.ph === 'gather' || st.ph === 'walk';
    const L = [
      ...['bro', 'mom', 'halmi'].map((k) => ({ id: 'g_' + k, t: k === 'bro' ? '장독 뒤에 숨은 순돌이 손을 잡는다' : k === 'mom' ? '어머니 곁으로' : '옆집 할머니를 모시러', req: true, done: () => F[k].st !== 'home', at: () => (gw && F[k].st === 'home' ? [F[k].p.x, F[k].p.z] : null), how: '파란 고리에 가만히 서기', tag: `${IC[k]} ${NM[k]}${k === 'bro' ? ' — 숨었다' : ''}`, wait: st.ph === 'boom' })),
      ...(st.scared ? [{ id: 'bro2', t: '숨은 순돌이를 달래 손을 다시 잡는다', req: true, done: () => !st.scared || F.bro.st !== 'scared', at: () => (F.bro.st === 'scared' ? [F.bro.p.x, F.bro.p.z] : null), how: '순돌이 곁에 가만히 서기', tag: '🧒 순돌이 — 무서워!' }] : []),
      ...(st.lagN ? [{ id: 'back', t: `뒤처진 할머니께 돌아가 손을 잡는다${F.halmi.st === 'lag' ? ` (${remain()}초)` : ''}`, req: true, done: () => st.lagN === 0 || F.halmi.st === 'follow' || F.halmi.st === 'safe', gone: () => F.halmi.st === 'gone', at: () => (F.halmi.st === 'lag' ? [F.halmi.p.x, F.halmi.p.z] : null), how: () => `할머니 곁에 가만히 서기 — 남은 시간 ${remain()}초`, tag: () => `👵 할머니 — ${remain()}초` }] : []),
      { id: 'lead', t: '포탄 그림자를 비켜 — 행궁 뒤 피란 마당으로', req: true, done: () => st.ph === 'shelter' || st.ph === 'eve' || st.ph === 'end', at: () => (st.ph === 'walk' ? SH : null), how: () => `그림자를 비켜 초록 고리까지${st.hand ? ' — 할머니 손을 잡고 천천히' : ''}`, tag: '🏯 행궁 뒤 — 피할 곳', wait: st.ph === 'boom' || st.ph === 'gather' },
      { id: 'sit', t: '식구 곁에 앉는다', req: true, done: () => st.sat, at: () => (st.ph === 'shelter' && !S.frozen ? SPOT : null), how: '가마솥 옆 노란 고리에 가만히 서기', tag: '🔥 우리 자리', wait: st.ph !== 'shelter' },
      { id: 'eve', t: '해 질 무렵 — 소식을 듣는다', req: true, done: () => st.done, at: () => null, how: '', wait: true },
      ...(st.ph === 'shelter' || st.ph === 'eve' || st.ph === 'end' ? [{ id: 'straw', t: '이웃 자리에 짚단을 깐다', req: false, done: () => st.straw >= 2, at: () => (st.ph !== 'shelter' ? null : st.carry ? SP[SP.findIndex((q, i) => !st['sp' + i])] : [pads.pile.x, pads.pile.z]), n: () => [st.straw, 2], how: () => (st.carry ? '파란 고리(이웃 자리)에 가만히 서기' : '짚더미 곁 노란 고리에 가만히 서기'), tag: () => (st.carry ? '🌾 여기에 깐다' : '🌾 짚더미') }] : [])];
    return L; };
  ch.job = () => { if (S.frozen) return null;
    if (st.ph === 'gather' || st.ph === 'walk') {
      for (const k of ['bro', 'mom', 'halmi']) if (F[k].st === 'home' && dist(S.px, S.pz, F[k].p.x, F[k].p.z) < 2.2) return { key: 'g' + k, label: k === 'bro' ? '🤝 「순돌아, 누나 손 잡아!」' : k === 'mom' ? '🧡 어머니 곁에 선다' : '👵 「할머니, 같이 가요!」', need: 0.7, fn: () => gather(k) };
      if (F.bro.st === 'scared' && dist(S.px, S.pz, F.bro.p.x, F.bro.p.z) < 2.2) return { key: 'calm', label: '🤝 순돌이를 달래 손을 잡는다', need: 1.0, fn: calm };
      if (F.halmi.st === 'lag' && dist(S.px, S.pz, F.halmi.p.x, F.halmi.p.z) < 2.4) return { key: 'back', label: '🤝 할머니 손을 잡는다', need: 0.8, fn: takeHand };
    }
    if (st.ph === 'shelter') {
      if (!st.carry && st.straw < 2 && near([pads.pile.x, pads.pile.z], 1.8)) return { key: 'pile', label: '🌾 짚단을 안는다', need: 0.8, fn: strawPick };
      if (st.carry) for (let i = 0; i < 2; i++) if (!st['sp' + i] && near(SP[i], 1.8)) return { key: 'sp' + i, label: '🌾 짚단을 깐다', need: 0.8, fn: () => strawPut(i) };
      if (near(SPOT, 1.9)) return { key: 'sit', label: '🔥 식구 곁에 앉는다', need: 1.2, fn: sit }; }
    return null; };
  ch.speedK = () => (st.hand && F.halmi.st === 'follow' && st.ph !== 'shelter' ? 0.62 : st.carry ? 0.85 : 1);

  function gauge(on) { const g = document.getElementById('gauge'); if (g) { g.style.display = on ? 'block' : 'none'; if (!on) g.className = 'gauge'; } }
  const fd = dist(startP[0], startP[1], SH[0], SH[1]);
  ch.update = (dt) => {
    st.t += dt; if (st.shake > 0) st.shake = Math.max(0, st.shake - dt);
    for (let i = puffs.length - 1; i >= 0; i--) { const q = puffs[i]; q.t += dt; const k = q.t / q.life; if (k >= 1) { scene.remove(q.o); if (q.spr) q.o.material.dispose(); puffs.splice(i, 1); continue; }
      q.o.position.y += q.rise * dt; q.o.position.x += q.vx * dt; q.o.position.z += q.vz * dt; if (q.spr) { const s = q.s * (1 + k * 1.6); q.o.scale.set(s, s, 1); q.o.material.opacity = q.op * (1 - k); } else q.o.scale.setScalar(q.s * (0.3 + k * 1.1) * (k > 0.8 ? (1 - k) * 5 : 1)); }
    for (let i = flashes.length - 1; i >= 0; i--) { flashes[i].t -= dt; if (flashes[i].t <= 0) { scene.remove(flashes[i].o); flashes.splice(i, 1); } }
    for (let i = bits.length - 1; i >= 0; i--) { const q = bits[i]; q.t += dt; if (q.t < 0) continue; const k = Math.min(1, q.t / q.T); q.m.position.set(q.a[0] + (q.b[0] - q.a[0]) * k, q.a[1] + (q.b[1] - q.a[1]) * k * k, q.a[2] + (q.b[2] - q.a[2]) * k); q.m.rotation.x += dt * 7; if (k >= 1) { q.m.rotation.x = 0; bits.splice(i, 1); } }
    const hold = c.choosing(); for (let i = shells.length - 1; i >= 0; i--) { const o = shells[i]; if (!hold) o.t += dt; const k = Math.min(1, o.t / GROW), r = RS * (0.2 + 0.8 * k);
      if (!o.d || r - o.dr > 0.15) { rmMesh(o.d); o.d = groundRing(scene, o.x, o.z, 0.02, r, 0x14161c, 0.22 + 0.38 * k, 28); o.dr = r; }
      o.edge.material.opacity = 0.4 + 0.45 * Math.abs(Math.sin(S.t * (5 + k * 10)));
      if (o.t >= GROW) { shells.splice(i, 1); impact(o); } }
    for (const k in F) { const f = F[k]; if (f.crouch > 0) { f.crouch -= dt; if (f.crouch <= 0 && f.st === 'follow') f.p.pose = 'stand'; } if (f.st === 'safe' && f.p.pose !== 'sit' && dist(f.p.x, f.p.z, f.p.tx, f.p.tz) < 0.5) f.p.pose = 'sit'; }
    if (F.bro.st === 'scared' && F.bro.hide && dist(F.bro.p.x, F.bro.p.z, F.bro.hide[0], F.bro.hide[1]) < 0.5) F.bro.p.pose = 'kneel';
    if (st.ph === 'gather' || st.ph === 'walk') {
      follow();
      if (!S.frozen && !hold) { st.nextShell -= dt; if (st.nextShell <= 0 && shells.length < 2 && !near(SH, 17)) { st.nextShell = 2.8 + Math.random() * 1.4; spawnAuto(); } }
      if (F.halmi.st === 'lag') { st.lagT += dt; if (st.lagT > LAG_MAX) separate(); }
      if (st.ph === 'walk') { st.walkT += dt;
        if (near(SH, 6)) { for (const k of ['bro', 'mom']) if (F[k].st === 'follow') arrive(k); const h = F.halmi; if (h.st === 'follow' && (st.hand || dist(h.p.x, h.p.z, SH[0], SH[1]) < 9)) arrive('halmi'); }
        if (allIn()) toShelter(); else if (st.walkT > WALK_MAX) helpWalk(); }
      const g = document.getElementById('gauge'); if (g && st.ph === 'walk' && innerWidth >= innerHeight) { g.style.display = 'block'; const n = ['bro', 'mom', 'halmi'].filter((k) => F[k].st === 'follow' || F[k].st === 'safe').length, m = Math.round(dist(S.px, S.pz, SH[0], SH[1]));
        g.querySelector('.lt').textContent = `🏯 행궁 뒤까지 ${m}m · 함께 가는 식구 ${n}/3${F.halmi.st === 'lag' ? ` · 할머니가 뒤처졌다 ${remain()}초` : ''}`; g.querySelector('i').style.width = Math.max(0, Math.min(100, (1 - m / fd) * 100)) + '%'; g.querySelector('.fl').textContent = '검은 그림자가 커지는 곳에 포탄이 떨어진다 — 비켜 가자'; g.className = 'gauge' + (shells.some((o) => o.t > GROW - 1 && near([o.x, o.z], RS + 1.5)) || F.halmi.st === 'lag' ? ' hot' : ''); }
      else if (g && st.ph === 'walk') g.style.display = 'none'; }
    if (st.ph === 'shelter') follow();
    if (st.ph === 'eve') eveStep(dt);
    for (const k of ['bro', 'mom', 'halmi']) if (pads[k]) pads[k].m.visible = (st.ph === 'gather' || st.ph === 'walk') && F[k].st === 'home';
    if (pads.hb) pads.hb.m.visible = F.halmi.st === 'lag'; if (pads.b2) pads.b2.m.visible = F.bro.st === 'scared';
    pads.sh.m.visible = st.ph === 'walk'; pads.sit.m.visible = st.ph === 'shelter'; pads.pile.m.visible = st.ph === 'shelter' && !st.carry && st.straw < 2;
    SP.forEach((q, i) => { pads['sp' + i].m.visible = st.ph === 'shelter' && st.carry && !st['sp' + i]; });
  };
  ch.cine = () => { const snap = st.cut > 0; if (snap) st.cut--; const j = st.shake > 0 ? Math.sin(S.t * 47) * st.shake * 0.5 : 0;
    if (st.cam === 'wall') return { pos: [camW[0] + j, Math.max(H(camW[0], camW[1]) + 6, H(wIn[0], wIn[1]) + 7) + j, camW[1]], look: [wIn[0], H(wIn[0], wIn[1]) - (tall ? 4.5 : 1.2), wIn[1]], fov: fv(50), snap };
    if (st.cam === 'fam') { const m = [(momP[0] + broP[0]) / 2, (momP[1] + broP[1]) / 2], d = [startP[0] - m[0], startP[1] - m[1]], dl = Math.hypot(d[0], d[1]) || 1, e = [m[0] + d[0] / dl * 7.5, m[1] + d[1] / dl * 7.5]; return { pos: [e[0] + j, H(e[0], e[1]) + 3.6, e[1]], look: [m[0], H(m[0], m[1]) + 1.1, m[1]], fov: fv(46), snap }; }
    if (st.cam === 'eve') { const e = [SPOT[0] - 4.6, SPOT[1] + 7.4]; return { pos: [e[0], H(e[0], e[1]) + 4.6, e[1]], look: [SPOT[0] + 0.6, H(SPOT[0], SPOT[1]) - 0.4, SPOT[1] - 0.6], fov: fv(46), snap }; }
    return null; };
  ch.tags = (put) => {
    for (const o of shells) { const n = Math.min(3, Math.floor(o.t) + 1); if (Math.hypot(o.x - S.px, o.z - S.pz) < 30) put(o.x, H(o.x, o.z) + 1.6, o.z, `💥 번쩍! — ${['하나', '둘', '셋'].slice(0, n).join(' · ')}…`, 'hot'); }   /* 채우기 3: 번쩍과 쿵 사이를 센다 */
    if (st.ph === 'boom') { const cn = CAN[1]; if (st.cam === 'wall') put(cn.x, H(cn.x, cn.z) + 7, cn.z, '💥 청나라 대포 — 성 밖', 'hot'); return; }
    if (st.ph === 'gather' || st.ph === 'walk') {
      const guided = ['bro', 'mom', 'halmi'].find((k) => F[k].st === 'home');   /* 길잡이 꼬리표가 이미 붙은 사람은 건너뛴다 */
      for (const k of ['bro', 'mom', 'halmi']) { const f = F[k], p = f.p; if (!p.m.visible) continue; const y = H(p.x, p.z) + (k === 'bro' ? 1.9 : 2.5);
        if (f.st === 'home' && k !== guided) put(p.x, y, p.z, `${IC[k]} ${NM[k]}`, 'good');
        else if (f.st === 'lag' && F.bro.st === 'scared') put(p.x, y, p.z, `👵 할머니 — 뒤처졌다 ${remain()}초`, 'hot'); }
      if (st.ph === 'walk') put(SH[0], H(SH[0], SH[1]) + 3, SH[1], '🏯 행궁 뒤 — 피할 곳', 'good'); }
    if (st.ph === 'shelter') { put(SPOT[0], H(SPOT[0], SPOT[1]) + 2, SPOT[1], '🔥 우리 자리', 'good'); if (st.straw < 2) { if (st.carry) SP.forEach((q, i) => { if (!st['sp' + i]) put(q[0], H(q[0], q[1]) + 1.8, q[1], `🌾 ${SPN[i]}`); }); else put(pileP[0], H(pileP[0], pileP[1]) + 2, pileP[1], '🌾 짚더미'); } }
  };
  ch.mini = (g, k, MX, MZ) => { const dot = (q, col, r = 5) => { if (!q) return; g.fillStyle = col; g.beginPath(); g.arc(MX(q[0]), MZ(q[1]), r, 0, 6.28); g.fill(); };
    if (st.ph === 'gather' || st.ph === 'walk') { for (const kk of ['bro', 'mom', 'halmi']) { const f = F[kk]; if (f.st === 'home' || f.st === 'lag' || f.st === 'scared') dot([f.p.x, f.p.z], f.st === 'home' ? '#4aa0e0' : '#e04a2a'); } dot(SH, '#3aa04a', 6); for (const o of shells) dot([o.x, o.z], '#202020', 3); }
    if (st.ph === 'shelter') dot(SPOT, '#e8a020'); };
  ch.miniR = [SH[0] - 24, Math.min(SH[1], startP[1]) - 40, Math.max(startP[0], P.alley.x) + 26, Math.max(SH[1], startP[1]) + 34];
  /* 채우기 3: 뒤처진 할머니 곁으로 — 놓치면 길이 갈린다 */
  c.clock({ id: 'halmi', total: LAG_MAX, left: () => (F.halmi.st === 'lag' ? LAG_MAX - st.lagT : null), ok: () => F.halmi.st !== 'gone', label: '👵 할머니 곁으로',
    miss: '할머니와 길이 갈린다', who: '순돌이', hurry: '누나! 할머니가 뒤에 앉아 계셔!', relief: '할머니 「돌아와 줬구나…」' });
  ch.bot = { fam: () => Object.fromEntries(Object.entries(F).map(([k, f]) => [k, { st: f.st, x: f.p.x, z: f.p.z }])), shells: () => shells.map((o) => ({ x: o.x, z: o.z, t: o.t })), RS, sh: SH, spot: SPOT, pile: () => [pads.pile.x, pads.pile.z], sp: (i) => SP[i], carry: () => st.carry, straw: () => st.straw, hand: () => st.hand, lagT: () => st.lagT };

  function finish() {
    if (st.done) return; st.done = true; st.ph = 'end'; S.frozen = false; gauge(false);
    const hk = st.sep ? 'gone' : st.back ? 'back' : 'hand';
    Tg.f42 = { halmi: hk, scare: st.scared ? 1 : 0, close: st.close };
    if (st.sep) Tg.away = { ...(Tg.away || {}), halmi: gentle ? '포탄이 떨어진 날 놀라 앓아누웠다 — 행궁 뒤 약방에 있다' : '포탄이 떨어진 날 헤어져 다른 피란 집에 있다 — 문이 열리는 날 함께 못 나왔다' };
    else Tg.frLine = { ...(Tg.frLine || {}), halmi: st.back ? '포탄이 떨어진 날 뒤처진 할머니께 돌아가 손을 잡았다' : '포탄이 떨어진 날 손을 잡고 함께 피했다' };
    val('cold', 4, '포성 속 바깥');
    const meL = st.sep ? (gentle ? '순돌이 손을 잡고 행궁 뒤로 피했다 — 할머니는 놀라 약방에' : '순돌이 손을 잡고 행궁 뒤로 피했다 — 할머니와 길이 갈렸다') : st.back ? '뒤처진 할머니께 돌아가 — 식구 모두 행궁 뒤로 피했다' : '순돌이 손, 할머니 손을 잡고 — 식구 모두 행궁 뒤로 피했다';
    Tg.kline = { ...(Tg.kline || {}), f42: [`대포가 성벽을 부순 날 — ${KD[0]}`, meL] };
    Tg.diary = { ...(Tg.diary || {}), f42: `마흔이틀째 — 골목에 포탄이 떨어졌다. ${meL}.` };
    const head = st.sep ? (gentle ? '할머니는 약방에 — 식구는 행궁 뒤로' : '할머니와 길이 갈렸다') : st.back ? '돌아가서 — 식구 모두 행궁 뒤로' : '식구 모두 행궁 뒤로';
    endChapter({ head, v0, t0, delay: 1.6,
      marks: [{ t: '순돌이 손을 잡고 왔다', ok: !st.help }, { t: st.sep ? '할머니와 길이 갈렸다' : st.back ? '뒤처진 할머니께 돌아갔다' : '할머니 손을 잡고 왔다', ok: !st.sep }, { t: st.close ? `그림자에 걸려 넘어졌다 ${st.close}번` : '그림자를 다 비켜 갔다', ok: !st.close }, { t: `이웃 자리에 짚단을 깔았다 ${st.straw}/2`, ok: st.straw >= 2 }],
      lines: [`쾅 — 성 밖 동쪽 등성이에서 청나라 대포 소리.${wallE ? ' 골목에서 동쪽 성벽 한 칸이 무너지는 것을 보았다. 그 아래엔 아무도 없었다.' : ''}`,
        `「대포 소리가 나면 골목 사람들은 행궁 뒤로 피하라」 — 명령이 내려왔다. 장독 뒤에 숨은 순돌이 손을 잡고, 어머니와 옆집 할머니를 모셨다.${d5house ? ' (닷새째 헐린 집터 옆 큰 집에서)' : ''}`,
        `포탄 그림자를 비켜 골목을 지났다.${st.close ? ` 눈더미에 ${st.close}번 넘어졌지만 다치지는 않았다.` : ''}${st.scared ? (st.calmed ? ' 순돌이가 놀라 손을 놓고 숨었다 — 달래서 다시 잡았다.' : ' 순돌이가 놀라 손을 놓고 숨었다 — 이웃 아저씨가 안아 데려왔다.') : ''} 지붕 기와가 떨어지고 눈이 튀었다. 다친 사람은 없었다.`,
        st.sep ? (gentle ? '할머니는 걸음이 늦어 뒤처졌다. 놀라 기운을 잃으셔서 군사가 행궁 뒤 약방으로 모셨다.' : '할머니는 걸음이 늦어 뒤처졌다. 돌아가지 못한 사이 이웃들과 다른 피란 집으로 가셨다 — 길이 갈렸다.') : st.back ? '할머니가 뒤처져 주저앉았다. 돌아가 손을 잡고 천천히 함께 왔다.' : '할머니 손을 잡고 천천히 함께 왔다.',
        `해 질 무렵, 군사가 소식을 전했다 — 「${KD[1]}」${K.bundle ? ' 강화도가 무너졌다는 말도 돌았다.' : ''}`],
      quotes: [['어머니', st.sep ? (gentle ? '할머니는 약방에 누워 계신대.' : '내일 할머니를 찾아보자.') : '다 같이 왔으니 됐다.'], ['순돌이', '누나… 우리 집에 갈 수 있어?'], ...(st.sep ? [] : [['옆집 할머니', st.hand ? '이 손이 날 살렸지.' : '늙은이 걸음이라 미안하구나.']])],
      pass: [st.sep ? `○ 옆집 할머니 — ${Tg.away.halmi}` : '👵 옆집 할머니 — 곁에 있다', `🏠 식구 마음 — 어머니 ${Math.round((S.v.fam || {}).mom || 0)} · 순돌이 ${Math.round((S.v.fam || {}).bro || 0)}${st.sep ? '' : ` · 할머니 ${Math.round((S.v.fam || {}).halmi || 0)}`}`],
      hist: '<b>진짜 역사는</b> — 청군에 포위된 성안에서는 식량과 무기가 모자라고 추운 날씨를 견디기 어려웠다. 추위와 배고픔으로 전쟁 상황이 더욱 어려워지자 결국 인조는 청에 항복했다(사회 5-2 지도서 198쪽).<br><small>분이네 식구 · 청의 대포와 포탄 그림자 · 골목에 떨어진 포탄과 기와 · 무너진 동쪽 성벽 · 「행궁 뒤로 피하라」는 명령 · 행궁 뒤 피란 마당 · 강화도 소식이 이날 돌았다는 것 · 모든 숫자는 놀이로 꾸민 것이다(지도서에서 찾지 못했다). 다친 사람은 나오지 않게 꾸몄다.</small>' });
  }
  ch.dispose = () => { gauge(false); S.frozen = false; wallMend(keepW); };
  return ch;
}
