/* 남한산성 · 마흔이틀째 「섬이 무너졌다」(이야기 설계 여섯째 장 · 큰판셋 C-5 「42 · 대포, 왕자의 옷」)
   포성의 낮 — 쾅! 성 밖 동쪽 등성이에 청나라 대포가 섰다(⛺ 다섯 칸이 다 찬다).
   큰 장면 「대포 아래서」: 동쪽 성벽 아래 사람들 곁에 서면 임금을 따라온다(작은 줄) → 땅에 커지는 그림자(포탄 떨어질 자리)를 피해 안쪽 마당(초록 고리)까지 이끈다.
   그림자에 걸리면 눈더미에 넘어질 뿐 — 다시 일으켜 데려간다. 다치는 사람은 없다. 모두 피하고 나면 빈 성벽에 마지막 포탄: 동쪽 성벽 한 칸이 무너진다(그 아래엔 아무도 없었다).
   → 행궁: 부러진 기둥(지난 뒤에 본다) → 서문: 청 사신이 두고 간 보따리 → 왕자의 옷 · 강화도가 무너졌다(놀이로 꾸민 것). 김상헌도 말이 없다.
   카드: 그래도 버틴다 · 성문을 나서기로 한다 · 조건을 다시 묻는 편지를 보낸다.
   넘기는 값: d42('hold' | 'go' | 'letter') · bundle(1) · wallDown(무너진 쪽 목록 — 뒤의 날이 성벽을 다시 무너뜨려 보인다) · led(임금이 이끈 사람 수) · ledHelp · bundleHelp.
   한 줄 가운데 슬래시 두 개 주석 금지. */

/* 무너진 성벽 — 쪽마다 한 칸(성벽 조각을 감추고 무너진 조각 · 돌무더기를 놓는다). 끝나면 wallMend 로 되돌린다(성벽은 모든 날이 함께 쓴다) */
const SIDE_A = { e: -0.04, n: -Math.PI / 2 + 0.07, s: Math.PI / 2 - 0.1, w: Math.PI + 0.32 };
function wallHurt(c, sides, keep) {
  const { THREE, scene, fort, ART, art, angD, ringAt } = c;
  const M = new THREE.Matrix4(), Z0 = new THREE.Matrix4().makeScale(0, 0, 0), v = new THREE.Vector3(), live = fort.segs.filter((q) => !q.broken);
  for (const k of sides || []) { if (keep.done[k] || SIDE_A[k] == null || !live.length) continue; keep.done[k] = 1; const a = SIDE_A[k];
    const seg = live.reduce((b, q) => (Math.abs(angD(q.th, a)) < Math.abs(angD(b.th, a)) ? q : b));
    scene.traverse((o) => { if (!o.isInstancedMesh) return; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); v.setFromMatrixPosition(M); if (Math.abs(v.x - seg.x) < 0.6 && Math.abs(v.z - seg.z) < 0.6 && M.determinant() !== 0) { keep.hidden.push([o, i, M.clone()]); o.setMatrixAt(i, Z0); o.instanceMatrix.needsUpdate = true; } } });
    let m; if (ART.nh_wall_broken) m = art('nh_wall_broken'); else { m = new THREE.Mesh(new THREE.BoxGeometry(8, 1.9, 2.6), new THREE.MeshStandardMaterial({ color: 0xa8a294, roughness: 1 })); m.geometry.translate(0, 0.95, 0); }
    m.position.set(seg.x, seg.y, seg.z); m.rotation.y = seg.ry; m.scale.set(seg.s, 1, 1); scene.add(m); keep.objs.push(m);
    for (const [dk, kk, s] of [[-0.014, 0.975, 0.9], [0.012, 0.97, 0.75], [0.002, 1.03, 1.15]]) { const [x, z] = ringAt(seg.th + dk, kk); const r = fort.put('nh_rubble', x, z, seg.ry + dk * 60, s, [2.2, 0.9, 1.6, 0x9a948a]); if (r) keep.objs.push(r); }
    keep.segs.push(seg); }
  return keep; }
function wallMend(keep) { for (const [o, i, M] of keep.hidden) { o.setMatrixAt(i, M); o.instanceMatrix.needsUpdate = true; } keep.hidden.length = 0; }

export default function d42(c) {
  const { S, THREE, scene, say, cmd, card, val, pad, pads, ppl, choose, SFX, GATES, PLACES, later, endChapter, H, fort, ART, art, glow, ringAt, WALL_H, avg, polar, R, C, groundRing } = c;
  const P = PLACES, clone = (o) => JSON.parse(JSON.stringify(o)), v0 = clone(S.v), t0 = clone(S.tags), RS = 2.6, GROW = 3.0, SHELL_T = 150;
  const ch = { title: '섬이 무너졌다', place: '동쪽 성벽 · 행궁 · 서문', when: '마흔이틀째 · 포성의 낮', goal: '대포 아래서 사람들을 이끌고 — 서문에 온 보따리를 푼다', len: 300, idle: '' };
  const st = { ph: 'boom', t: 0, shake: 0, shellT: 0, nextShell: 2.4, led: 0, helped: 0, fell: 0, close: 0, pillar: false, opened: false, pick: null, done: false, cineK: null, finalT: -1 };
  ch.st = st;
  c.setLight({ sun: [0xece4d4, 1.3], hemi: [0xd4d6dc, 1.25, 0x7a7a84], fog: [0xbcbcc0, 70, 380], sky: [0x8a8e98, 0xcac6be, 0xeadcc8, [0.4, 0.35, 0.4], 0.2], clouds: [0xc8c4c0, 0.95], exp: 1.02, snow: [0.05, 0.4] });
  const keepW = { done: {}, hidden: [], objs: [], segs: [] };
  const near = (x, z, r) => Math.hypot(S.px - x, S.pz - z) < r;
  const rnd = (a = 1) => (Math.random() - 0.5) * 2 * a;

  /* ───── 자리 ───── */
  const A0 = SIDE_A.e, yardP = ringAt(-0.05, 0.71), startP = ringAt(-0.05, 0.84), yardY = H(yardP[0], yardP[1]);
  S.px = startP[0]; S.pz = startP[1]; S.pdir2 = Math.PI / 2; ch.yaw = S.pdir2 + Math.PI;
  pad('yard', yardP[0], yardP[1], 0x7ad07a, 4.6);
  const X = P.palace.x, Z = P.palace.z, pillarPad = [X + 1.1, Z + 11.4], palStart = [X + 0.6, Z + 24];
  pad('pillar', pillarPad[0], pillarPad[1], 0xffcf4d, 2.2);
  const G = GATES.W, gin = [-Math.cos(G.ang), -Math.sin(G.ang)], gperp = [-gin[1], gin[0]];
  const wPad = [G.ix + gin[0] * 3.2, G.iz + gin[1] * 3.2], bPos = [G.ix + gin[0] * 1.2 + gperp[0] * 1.2, G.iz + gin[1] * 1.2 + gperp[1] * 1.2];
  pad('wgate', wPad[0], wPad[1], 0xffcf4d, 2.4);

  /* ───── 연기 · 눈보라(부드러운 동그라미) ───── */
  const puffTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); })();
  const puffs = [];
  function puff(x, y, z, s, col, op, life, rise) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: col, transparent: true, opacity: op, depthWrite: false })); sp.position.set(x, y, z); sp.scale.set(s, s, 1); sp.renderOrder = 4; scene.add(sp); puffs.push({ o: sp, t: 0, life, s, op, rise, vx: rnd(0.6), vz: rnd(0.6), spr: true }); return sp; }
  function artPuff(x, y, z, s, life) { if (!ART.nh_smoke_puff) return; const m = art('nh_smoke_puff'); m.position.set(x, y, z); m.scale.setScalar(s * 0.3); scene.add(m); puffs.push({ o: m, t: 0, life, s, rise: 1.4, vx: 0, vz: 0, spr: false }); }

  /* ───── 청나라 대포 — 동쪽 성 밖 등성이 ───── */
  const cannonFb = () => { const g = new THREE.Group(), dk = new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.6, metalness: 0.4 }), wd = new THREE.MeshStandardMaterial({ color: 0x5a4030, roughness: 0.9 });
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.4, 3, 12), dk); b.rotation.x = Math.PI / 2 - 0.12; b.position.set(0, 1.05, 0.2); g.add(b);
    const car = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 2.2), wd); car.position.set(0, 0.62, -0.2); g.add(car);
    for (const sx of [-0.6, 0.6]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.14, 14), wd); w.rotation.z = Math.PI / 2; w.position.set(sx, 0.55, 0.2); g.add(w); } return g; };
  const CAN = [-0.2, -0.04, 0.12].map((a) => { const [x, z] = ringAt(a, 1.34); const ry = Math.atan2(C[0] - x, C[1] - z); fort.put('nh_cannon', x, z, ry, 2.4, cannonFb);
    for (const [dx, dz] of [[2.2, -1.4], [-2.1, -1.8]]) { const p = ppl.cast('sol', x + Math.cos(ry) * dx + Math.sin(ry) * dz, z - Math.sin(ry) * dx + Math.cos(ry) * dz, ry, { name: '청나라 군사', shirt: 0x2e3a58, pants: 0x262c3a, spear: false }); p.quiet = true; }
    return { x, z, ry, mx: x + Math.sin(ry) * 4.6, mz: z + Math.cos(ry) * 4.6 }; });
  if (ART.nh_army_flags) { const [x, z] = ringAt(0.05, 1.66); fort.put('nh_army_flags', x, z, Math.atan2(C[0] - x, C[1] - z), 1.6, null, { army: 0xd8b23a }); }
  /* 대포가 보이게 — 성 밖 비탈의 나무를 잠깐 비운다(숲 BatchedMesh 의 그 칸만 숨김 — 끝나면 되돌린다) */
  const treesOff = [];
  { const M = new THREE.Matrix4(), v = new THREE.Vector3();
    scene.traverse((o) => { if (!o.isBatchedMesh) return; const n = o.instanceCount != null ? o.instanceCount : (o._instanceInfo || []).length; for (let i = 0; i < n; i++) { try { if (!o.getVisibleAt(i)) continue; o.getMatrixAt(i, M); } catch (e) { continue; } v.setFromMatrixPosition(M); const [a, r] = polar(v.x, v.z), d = r - R(a); if (d > 3 && r < R(a) * 1.72 && Math.abs(c.angD(a, -0.04)) < 0.34) { o.setVisibleAt(i, false); treesOff.push([o, i]); } } }); }
  const flashes = [];
  function fire(i) { c.meet('cannon'); const cn = CAN[i != null ? i : Math.floor(Math.random() * CAN.length)], y = H(cn.mx, cn.mz) + 1.3;
    SFX.drum(0.45); for (let k = 0; k < 3; k++) puff(cn.mx + rnd(0.6), y + k * 0.6, cn.mz + rnd(0.6), 2.4 + k, 0xb8b6b0, 0.75, 3.2, 2.2); artPuff(cn.mx, y, cn.mz, 1.4, 2.4);
    const f = glow(scene, cn.mx, y, cn.mz, 5, 0xffb060); flashes.push({ o: f, t: 0.18 }); }

  /* ───── 포탄 그림자 · 떨어짐 ───── */
  const shells = [], stones = [], scars = [];
  const rmMesh = (m) => { if (!m) return; scene.remove(m); if (m.geometry) m.geometry.dispose(); if (m.material) m.material.dispose(); };
  function okSpot(x, z) { const [th, r] = polar(x, z), k = r / R(th);
    if (k < 0.77 || k > 0.965) return false; if (c.angD(th, -0.05) > 0.24 || c.angD(th, -0.05) < -0.27) return false;
    if (Math.hypot(x - yardP[0], z - yardP[1]) < 7.5) return false;
    for (const g of groups) if (g.state === 'wait' && Math.hypot(x - g.x, z - g.z) < 4.6) return false;
    for (const o of shells) if (Math.hypot(x - o.x, z - o.z) < 3.4) return false;
    if (!S.moving && Math.hypot(x - S.px, z - S.pz) < 4.2) return false;
    return true; }
  function spawnAuto() { for (let n = 0; n < 14; n++) { let x, z;
      if (S.moving && F.length && Math.random() < 0.7) { const d = 8 + Math.random() * 3.5, a = (S.pdir2 || 0) + rnd(0.22); x = S.px + Math.sin(a) * d; z = S.pz + Math.cos(a) * d; }
      else [x, z] = ringAt(-0.27 + Math.random() * 0.48, 0.79 + Math.random() * 0.17);
      if (okSpot(x, z)) { shellAt(x, z); return; } } }
  function shellAt(x, z, big) { fire(); shells.push({ x, z, t: 0, big: !!big, edge: groundRing(scene, x, z, RS - 0.24, RS, 0xff6a3a, 0.7, 36), d: null, dr: 0 }); }
  function impact(o) { rmMesh(o.edge); rmMesh(o.d); const y = H(o.x, o.z); SFX.drum(0.95); SFX.door(); st.shake = Math.max(st.shake, near(o.x, o.z, 18) ? 0.4 : 0.15);
    for (let k = 0; k < 7; k++) puff(o.x + rnd(1.4), y + 0.6 + Math.random(), o.z + rnd(1.4), 2 + Math.random() * 1.6, 0xf4f6fa, 0.92, 1.4, 2.6);
    puff(o.x, y + 1, o.z, 3, 0xffd8a0, 0.6, 0.35, 0);
    scars.push(groundRing(scene, o.x, o.z, 0.02, 1.5, 0x4a4a52, 0.55, 24)); if (ART.nh_crater) fort.put('nh_crater', o.x, o.z, Math.random() * 6.28, 0.8, null, null, y + 0.03);
    const [th, r] = polar(o.x, o.z); if (r / R(th) > 0.9) { fort.put('nh_rubble', o.x, o.z, Math.random() * 6.28, 0.42, [1.1, 0.5, 0.9, 0x9a948a]);
      const [wx, wz] = ringAt(th, 0.985), top = H(wx, wz) + WALL_H; for (let k = 0; k < 4; k++) { const m = ART.nh_stone ? art('nh_stone') : new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 0.35), new THREE.MeshStandardMaterial({ color: 0xa8a296, roughness: 1 })); if (ART.nh_stone) { m.scale.setScalar(0.62); m.rotation.y = k * 1.3; } const ex = o.x + rnd(1.6), ez = o.z + rnd(1.6); m.position.set(wx, top, wz); scene.add(m); stones.push({ m, a: [wx, top, wz], b: [ex, H(ex, ez) + 0.15, ez], t: -k * 0.08, T: 0.55 }); } }
    for (const g of groups) if (g.state === 'wait' && Math.hypot(g.x - o.x, g.z - o.z) < 8) for (const p of g.list) { p.pose = 'kneel'; p.crouch = 1.2; }
    if (near(o.x, o.z, RS)) { st.close++; const dx = S.px - o.x, dz = S.pz - o.z, d = Math.hypot(dx, dz) || 1; S.px = o.x + dx / d * (RS + 0.8); S.pz = o.z + dz / d * (RS + 0.8); say('쿵! 눈더미에 넘어졌다 — 다치지는 않았다. 그림자를 피하자', 'hitme' + st.close, 2.8); }
    const hit = F.filter((p) => Math.hypot(p.x - o.x, p.z - o.z) < RS + 0.3);
    if (hit.length) { st.fell += hit.length; for (const p of hit) F.splice(F.indexOf(p), 1);
      const cx = hit.reduce((a, p) => a + p.x, 0) / hit.length, cz = hit.reduce((a, p) => a + p.z, 0) / hit.length, dx = cx - o.x, dz = cz - o.z, d = Math.hypot(dx, dz) || 1, gx = o.x + dx / d * (RS + 1.2), gz = o.z + dz / d * (RS + 1.2);
      hit.forEach((p, i) => { p.tx = gx + Math.cos(i * 2.1) * 0.9; p.tz = gz + Math.sin(i * 2.1) * 0.9; p.pose = 'sit'; });
      const g = { id: 'gf' + groups.length, x: gx, z: gz, list: hit, state: 'wait', fallen: true }; groups.push(g); pad(g.id, gx, gz, 0x8ad0ff, 2.4);
      ppl.talk(hit[0], '어이쿠! 눈더미에…', 2.4); say(`${hit.length}명이 그림자에 걸려 넘어졌다 — 다치지는 않았다. 다시 일으켜 데려가자`, 'fell' + groups.length, 3.2); } }

  /* ───── 성벽 아래 사람들(세 무리) — 임금 곁에 서면 줄지어 따라온다 ───── */
  const makHere = !['lost', 'hurt2'].includes(S.tags.mak);
  const KINDS = [['sol', 'sol', 'mason', 'sol'], ['sol', 'mak', 'folk', 'sol'], ['folkw', 'folk', 'halmi', 'mason'], ['sol', 'folk', 'sol', 'folkw']];
  const groups = [-0.24, -0.11, 0.01, 0.13].map((a, gi) => { const [x, z] = ringAt(a, 0.945), tx = -Math.sin(a), tz = Math.cos(a), ry = Math.atan2(C[0] - x, C[1] - z);
    const list = KINDS[gi].map((k, j) => { const kind = k === 'mak' && !makHere ? 'sol' : k, off = (j - 1.5) * 1.25; const p = ppl.cast(kind, x + tx * off, z + tz * off, ry, { spear: false }); p.quiet = true; p.look = 'me'; p.speed = 5.6; if (kind === 'mason') p.pose = 'bent'; return p; });
    pad('g' + gi, x, z, 0x8ad0ff, 2.6); return { id: 'g' + gi, x, z, list, state: 'wait' }; });
  const TOTAL = groups.reduce((a, g) => a + g.list.length, 0);
  const F = [], crumbs = [], safe = [];
  const safeN = () => safe.length;
  const waitG = () => groups.filter((g) => g.state === 'wait');
  const nearG = () => waitG().sort((a, b) => Math.hypot(a.x - S.px, a.z - S.pz) - Math.hypot(b.x - S.px, b.z - S.pz))[0];
  const gen = ppl.cast('gen', yardP[0] + 3, yardP[1] - 2.4, 0); gen.look = 'me'; gen.quiet = true;
  function join(g) { if (g.state !== 'wait') return; g.state = 'follow'; if (!F.length) { crumbs.length = 0; crumbs.push([g.x, g.z], [S.px, S.pz]); }
    for (const p of g.list) { p.pose = 'stand'; p.crouch = 0; F.push(p); }
    const m = g.list.find((p) => p.key === 'mak'); ppl.talk(m || g.list[0], m ? '전하! 따라가겠습니다!' : g.fallen ? '전하, 고맙습니다…' : ['전하를 따르라!', '어서요, 이쪽으로!', '아이고, 전하께서 직접…'][groups.indexOf(g) % 3], 2.4);
    SFX.good(); say(`${g.list.length}명이 따라온다 — 그림자를 피해 초록 고리(안쪽 마당)로`, 'join' + g.id, 2.8); }
  function arrive(byHelp) { const list = byHelp ? [...F, ...waitG().flatMap((g) => g.list)] : F.filter((p) => Math.hypot(p.x - yardP[0], p.z - yardP[1]) < 7.5); if (!list.length) return;
    for (const p of list) { const i = safe.length, a = i * 0.95, rr = 1.6 + Math.floor(i / 7) * 1.4; p.tx = yardP[0] + Math.cos(a) * rr; p.tz = yardP[1] + Math.sin(a) * rr; p.pose = 'stand'; p.crouch = 0; p.safe = true; p.speed = byHelp ? 5.4 : 5.6; safe.push(p); if (F.includes(p)) F.splice(F.indexOf(p), 1); }
    if (byHelp) { st.helped += list.length; for (const g of groups) g.state = 'safe'; F.length = 0; } else { st.led += list.length; for (const g of groups) if (g.state === 'follow' && g.list.every((p) => p.safe)) g.state = 'safe'; if (!st.genSaid) { st.genSaid = 1; ppl.talk(gen, '전하, 여기는 포탄이 닿지 않습니다!', 2.6); } say(`안쪽 마당 — 몸을 피한 사람 ${safeN()}/${TOTAL}${F.length ? ` · 오는 중 ${F.length}` : ''}`, 'arr' + safeN(), 2.4); SFX.good(); } }

  /* ───── 행궁: 부러진 기둥(지난 뒤에 본다) · 서문: 보따리 ───── */
  const pillarFb = () => { const g = new THREE.Group(), red = new THREE.MeshStandardMaterial({ color: 0xa8382a, roughness: 0.8 }); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 2.2, 12), red); a.rotation.z = Math.PI / 2; a.position.set(0.4, 0.26, 0); g.add(a); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.9, 12), red); b.position.set(-1.3, 0.45, 0.2); g.add(b); return g; };
  const pillarAt = [X + 4.6, Z + 9.4]; fort.put('nh_pillar_broken', pillarAt[0], pillarAt[1], 0.5, 1, pillarFb);
  fort.put('nh_rubble', pillarAt[0] - 1.3, pillarAt[1] - 0.7, 1.1, 0.45, [1.2, 0.5, 1, 0x4a4a52]);
  const kim = ppl.cast('kim', X - 1.6, Z + 12.4, 0), choi = ppl.cast('choi', X - 3, Z + 11.4, 0); kim.look = choi.look = 'me'; kim.quiet = choi.quiet = true;
  const nae = ppl.cast('nae', pillarAt[0] - 3.2, pillarAt[1] + 0.6, 0); nae.quiet = true; nae.look = 'me'; nae.speed = 5.4;
  const offs = [[3.8, -1.8], [-3.2, -2]].map(([dx, dz], i) => { const p = ppl.cast('nae', pillarAt[0] + dx, pillarAt[1] + dz, 0, { robeC: i ? 0x5a4a6a : 0x4a5a6a, name: '대신' }); p.quiet = true; p.look = 'me'; return p; });
  const runner = ppl.cast('run', X + 6, Z + 22, 0); runner.quiet = true; runner.speed = 6.5; runner.m.visible = false;
  const stand0 = fort.put('nh_none_stand', bPos[0], bPos[1], G.ang, 1, [0.8, 0.55, 0.6, 0x6a4a30], null, H(bPos[0], bPos[1]));
  const bY = H(bPos[0], bPos[1]) + 0.55;
  const bundleFb = () => { const g = new THREE.Group(), cl = new THREE.MeshStandardMaterial({ color: 0xc8a040, roughness: 0.9 }); const a = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), cl); a.scale.set(1, 0.7, 1); a.position.y = 0.2; g.add(a); const k = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.12), cl); k.position.y = 0.42; g.add(k); return g; };
  const openFb = () => { const g = new THREE.Group(); const a = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.02, 0.8), new THREE.MeshStandardMaterial({ color: 0xc8a040, roughness: 0.9 })); a.position.y = 0.01; g.add(a); const r = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.28), new THREE.MeshStandardMaterial({ color: 0x4a6aa8, roughness: 0.8 })); r.position.y = 0.06; g.add(r); return g; };
  const bundle = fort.put('nh_bundle', bPos[0], bPos[1], G.ang, 1, bundleFb, { cloth: 0xc8a040 }, bY);
  const bOpen = fort.put('nh_bundle_open', bPos[0], bPos[1], G.ang, 1, openFb, { cloth: 0xc8a040 }, bY); if (bOpen) bOpen.visible = false;
  const gsol = ppl.cast('sol', bPos[0] + gperp[0] * 2.3 + gin[0] * 0.6, bPos[1] + gperp[1] * 2.3 + gin[1] * 0.6, 0, { spear: true }); gsol.look = 'me'; gsol.quiet = true;
  void stand0;

  ch.start = () => {
    S.frozen = true; S.zoom = innerWidth < innerHeight ? 1.55 : 0.9; st.shake = 0.7; SFX.drum(0.95); SFX.door(); fire(1);
    cmd('장수', '쾅—! 전하, 대포입니다! 청나라 군사가 동쪽 등성이에 대포를 끌어다 놓았습니다!', 4.4);
    if (S.v.siege < 5) val('siege', 5 - S.v.siege, '적이 대포를 끌고 왔다');
    later(1.6, () => { fire(0); st.shake = 0.4; }); later(3, () => { fire(2); st.shake = 0.4; });
    later(5, () => { st.ph = 'shell'; S.frozen = false; say('그림자가 커지는 곳에 포탄이 떨어진다 — 성벽 아래 사람들을 안쪽 마당으로!', 'w0', 4);
      const a = Math.atan2(yardP[0] - S.px, yardP[1] - S.pz) + Math.PI; shellAt(S.px + Math.sin(a + 0.5) * 7, S.pz + Math.cos(a + 0.5) * 7); });
  };
  ch.assist = (lv) => {
    if (lv === 1) { cmd(st.ph === 'shell' ? '장수' : '내관', st.ph === 'shell' ? (F.length ? '전하, 그림자를 피해 초록 고리 마당으로 이끄십시오!' : '전하, 성벽 아래 사람들 곁에 서 계시면 따라옵니다!') : st.ph === 'palace' ? '전하, 행궁 문 안 — 부러진 기둥을 보시지요.' : st.ph === 'west' ? '전하, 서문으로 가시지요. 보따리가 있습니다.' : '전하…', 3.2); return; }
    if (st.ph === 'shell') { val('mor', -3, '임금 대신 장수가 사람들을 이끌었다'); S.tags.ledHelp = 1; cmd('장수', '전하, 제가 이끌겠습니다! 모두 안쪽 마당으로!', 3); arrive(true); endShell(); return; }
    if (st.ph === 'palace') { S.px = pillarPad[0]; S.pz = pillarPad[1]; pillarSee(); return; }
    if (st.ph === 'west') { S.px = wPad[0]; S.pz = wPad[1]; say('내관이 서문으로 모셨다', 'as3', 2.4); openBundle(true); }
  };

  /* ───── 포격이 끝나면: 빈 성벽에 마지막 포탄 ───── */
  const live = fort.segs.filter((q) => !q.broken), wseg = live.reduce((b, q) => (Math.abs(c.angD(q.th, A0)) < Math.abs(c.angD(b.th, A0)) ? q : b)), wIn = ringAt(wseg.th, 0.975);
  function endShell() { if (st.ph !== 'shell') return; st.ph = 'fall'; S.frozen = true; st.finalT = 0; for (const o of shells) { rmMesh(o.edge); rmMesh(o.d); } shells.length = 0; gauge(false);
    if (st.led) { val('folk', st.led >= 10 ? 4 : st.led >= 6 ? 2 : 1, '임금이 사람들을 이끌었다'); if (st.led >= 8) val('mor', { e: 3 }, '임금이 포탄 아래로 왔다'); }
    say('사람들이 모두 성벽에서 물러났다', 'emp', 2.6);
    shells.push({ x: wIn[0], z: wIn[1], t: 0.6, big: true, edge: groundRing(scene, wIn[0], wIn[1], RS - 0.24, RS + 0.6, 0xff6a3a, 0.7, 36), d: null, dr: 0, final: true }); fire(1); }
  function wallFalls() { wallHurt(c, ['e'], keepW); const y = H(wIn[0], wIn[1]) + 2; SFX.drum(1); SFX.door(); st.shake = 0.8;
    for (let k = 0; k < 12; k++) puff(wIn[0] + rnd(4), y + Math.random() * 3, wIn[1] + rnd(4), 3 + Math.random() * 3, 0xd8d4cc, 0.85, 2.6, 2.2);
    val('mor', { e: -3 }, '동쪽 성벽이 무너졌다'); say('동쪽 성벽 한 칸이 무너졌다 — 그 아래에는 아무도 없었다', 'wf', 3.6);
    later(4.2, toPalace); }
  function toPalace() { st.ph = 'palace'; S.frozen = false; S.px = palStart[0]; S.pz = palStart[1]; S.pdir2 = Math.PI; S.yaw = S.yawT = 0; S.camLift = 0; S.zoom = innerWidth < innerHeight ? 1.3 : 0.9;
    card('한낮 — 행궁', '포탄 하나가 행궁까지 날아왔다', 3.2, '마흔이틀째'); say('행궁으로 — 기둥이 부러졌다는 기별', 'pal', 3); }
  function pillarSee() { if (st.pillar) return; st.pillar = true; st.ph = 'pillarSee'; S.frozen = true; st.cineK = 'pillar'; SFX.gong();
    cmd('내관', '포탄 하나가 행궁 지붕을 넘어왔습니다. 기둥이 부러졌습니다 — 다친 사람은 없습니다.', 4.4);
    later(4.8, () => { runner.m.visible = true; runner.x = X + 1; runner.z = Z + 20; runner.tx = X + 1.4; runner.tz = Z + 14.4; cmd('장수', '전하! 서문 밖에 청나라 사신이 보따리 하나를 두고 갔습니다.', 4.2); });
    later(9.2, () => { st.ph = 'west'; S.frozen = false; st.cineK = null; for (const [p, k] of [[kim, -1.6], [choi, -3], [nae, 1.6]]) { p.tx = wPad[0] + gin[0] * 2.4 + gperp[0] * k; p.tz = wPad[1] + gin[1] * 2.4 + gperp[1] * k; p.speed = 6.4; } say('서문으로 — 사신이 두고 간 보따리', 'w1', 3); }); }
  function openBundle(byHelp) { if (st.opened) return; st.opened = true; st.ph = 'open'; S.frozen = true; st.cineK = 'bundle'; S.tags.bundle = 1; c.meet('bundle'); if (byHelp) S.tags.bundleHelp = 1;
    if (bundle) bundle.visible = false; if (bOpen) bOpen.visible = true; SFX.page();
    for (const [p, k] of [[kim, -1.6], [choi, -2.8], [nae, 1.4]]) { p.x = p.tx = wPad[0] + gin[0] * 1.2 + gperp[0] * k; p.z = p.tz = wPad[1] + gin[1] * 1.2 + gperp[1] * k; }
    say('보따리 안에 작은 옷 한 벌이 접혀 있다', 'b1', 3);
    later(3.2, () => cmd('내관', '전하… 이것은 강화도로 보낸 왕자님의 옷입니다.', 4));
    later(7.4, () => cmd('장수', '강화도가 무너졌다 합니다. 왕실 식구들이 붙잡혔다고…', 4.2));
    later(11.8, () => { ppl.talk(kim, '……', 3); say('김상헌도 이번에는 말이 없다', 'b3', 3); });
    later(14.6, () => ppl.talk(choi, '전하…', 2.2));
    later(16.6, card42); }
  function card42() { st.cineK = null;
    choose('강화도가 무너졌다 — 이제 어떻게 할까?', [
      { ic: '🧱', t: '그래도 버틴다', s: '성문을 닫고 끝까지', gain: '「싸우자」던 군사들이 이를 악문다', loss: '쌀이 준다 · 대포가 날마다 성벽을 부순다', fn: () => pick42('hold') },
      { ic: '🚪', t: '성문을 나서기로 한다', s: '싸움을 끝낼 날을 정하러', gain: '백성 마음 + · 더 잃지 않는다', loss: '「싸우자」던 사람들이 고개를 떨군다', fn: () => pick42('go') },
      { ic: '✉', t: '조건을 다시 묻는 편지를 보낸다', s: '최명길이 쓴다', gain: '하루를 번다', loss: '그 사이 성벽 한쪽이 더 무너진다', fn: () => pick42('letter') }],
      `쌀 앞으로 ${Math.round(S.v.rice)}날 · 군사들 ${Math.round(avg(S.v.mor))} · 백성 ${Math.round(S.v.folk)} · 김상헌은 말이 없다`, { timer: 40, onTimeout: () => pick42('letter') }); }
  function pick42(k) { if (st.pick) return; st.pick = k; S.tags.d42 = k; S.frozen = true; st.cineK = 'after';
    S.tags.wallDown = k === 'hold' ? ['e', 'n', 's'] : k === 'letter' ? ['e', 'n'] : ['e'];
    if (k === 'hold') { val('voice', 10, '그래도 버틴다'); val('rice', -1, '대포 아래서 하루하루'); val('mor', -2, '성벽이 날마다 무너진다'); ppl.talk(kim, '…전하.', 2.4); later(2.6, () => ppl.talk(choi, '쌀이 닷새도 남지 않았습니다…', 3)); }
    if (k === 'go') { val('voice', -15, '성문을 나서기로 했다'); val('folk', 5, '싸움이 끝날지도 모른다'); val('mor', -2, '「싸우자」던 사람들이 고개를 떨군다'); ppl.talk(choi, '…신이 날을 알아보겠습니다.', 3); later(3, () => ppl.talk(kim, '……', 2.4)); }
    if (k === 'letter') { val('voice', -5, '조건을 다시 묻는다'); val('folk', 2, '하루를 벌었다'); ppl.talk(choi, '밤새 쓰겠습니다. 백성을 먼저 적겠습니다.', 3.2); later(3.2, () => ppl.talk(kim, '……', 2.4)); }
    later(5.6, finish); }

  /* ───── 할 일 ───── */
  ch.tasks = () => [
    { id: 'lead', t: '포탄 그림자를 피해 사람들을 안쪽 마당으로', req: true, done: () => st.ph !== 'boom' && st.ph !== 'shell', at: () => (st.ph === 'shell' ? (F.length || !nearG() ? yardP : [nearG().x, nearG().z]) : null), n: () => [safeN(), TOTAL],
      how: () => (F.length ? `그림자를 피해 초록 고리까지 — 따라오는 사람 ${F.length}명` : '성벽 아래 사람들 곁에 가만히 서면 따라온다'), tag: () => (F.length ? '🟢 안쪽 마당' : '🙋 성벽 아래 사람들'), wait: st.ph === 'boom' },
    { id: 'pillar', t: '행궁 — 부러진 기둥을 본다', req: true, done: () => st.pillar, at: () => (st.ph === 'palace' ? pillarPad : null), how: '행궁 문 안 노란 고리에 가만히 서기', tag: '🏛 부러진 기둥', wait: st.ph !== 'palace' },
    { id: 'bundle', t: '서문 — 사신이 두고 간 보따리를 푼다', req: true, done: () => st.opened, at: () => (st.ph === 'west' ? wPad : null), how: '서문 안 노란 고리에 가만히 서기', tag: '🎁 보따리', wait: st.ph !== 'west' },
    { id: 'card', t: '이제 어떻게 할지 고른다', req: true, done: () => !!st.pick, at: () => null, how: '카드에서 하나를 고른다', wait: true }];
  ch.job = () => {
    if (st.ph === 'shell') { const g = waitG().find((q) => near(q.x, q.z, 2.6)); return g ? { key: 'grp' + g.id, label: g.fallen ? '🫱 일으켜 세운다 — 「따라오시오!」' : '🫱 「나를 따라오시오!」', need: 0.5, fn: () => join(g) } : null; }
    if (st.ph === 'palace' && near(pillarPad[0], pillarPad[1], 2.4)) return { key: 'pil', label: '🏛 부러진 기둥 곁에 선다', need: 0.8, fn: pillarSee };
    if (st.ph === 'west' && near(wPad[0], wPad[1], 2.6)) return { key: 'bun', label: '🎁 보따리를 푼다', need: 1.2, fn: () => openBundle(false) };
    return null; };

  function gauge(on) { const g = document.getElementById('gauge'); if (g) { g.style.display = on ? 'block' : 'none'; if (!on) g.className = 'gauge'; } }
  ch.update = (dt) => {
    st.t += dt; if (st.shake > 0) st.shake = Math.max(0, st.shake - dt); if (st.cineK !== st.lastCine) { st.lastCine = st.cineK; st.cineT = 0; } else st.cineT = (st.cineT || 0) + dt;
    for (let i = puffs.length - 1; i >= 0; i--) { const q = puffs[i]; q.t += dt; const k = q.t / q.life; if (k >= 1) { scene.remove(q.o); if (q.spr) q.o.material.dispose(); puffs.splice(i, 1); continue; }
      q.o.position.y += q.rise * dt; q.o.position.x += q.vx * dt; q.o.position.z += q.vz * dt; if (q.spr) { const s = q.s * (1 + k * 1.6); q.o.scale.set(s, s, 1); q.o.material.opacity = q.op * (1 - k); } else q.o.scale.setScalar(q.s * (0.3 + k * 1.1) * (k > 0.8 ? (1 - k) * 5 : 1)); }
    for (let i = flashes.length - 1; i >= 0; i--) { flashes[i].t -= dt; if (flashes[i].t <= 0) { scene.remove(flashes[i].o); flashes.splice(i, 1); } }
    for (let i = stones.length - 1; i >= 0; i--) { const q = stones[i]; q.t += dt; if (q.t < 0) continue; const k = Math.min(1, q.t / q.T); q.m.position.set(q.a[0] + (q.b[0] - q.a[0]) * k, q.a[1] + (q.b[1] - q.a[1]) * k * k, q.a[2] + (q.b[2] - q.a[2]) * k); q.m.rotation.x += dt * 6; if (k >= 1) stones.splice(i, 1); }
    for (let i = shells.length - 1; i >= 0; i--) { const o = shells[i]; o.t += dt; const k = Math.min(1, o.t / GROW), r = (RS + (o.big ? 0.6 : 0)) * (0.2 + 0.8 * k);
      if (!o.d || r - o.dr > 0.15) { rmMesh(o.d); o.d = groundRing(scene, o.x, o.z, 0.02, r, 0x14161c, 0.22 + 0.38 * k, 28); o.dr = r; }
      o.edge.material.opacity = 0.4 + 0.45 * Math.abs(Math.sin(S.t * (5 + k * 10)));
      if (o.t >= GROW) { shells.splice(i, 1); impact(o); if (o.final) wallFalls(); } }
    for (const g of groups) for (const p of g.list) { if (p.crouch > 0) { p.crouch -= dt; if (p.crouch <= 0 && g.state === 'wait') p.pose = g.fallen ? 'sit' : 'stand'; } if (p.safe && p.pose !== 'sit' && Math.hypot(p.x - p.tx, p.z - p.tz) < 0.5) p.pose = 'sit'; }
    if (st.ph === 'shell') { st.shellT += dt; st.nextShell -= dt;
      if (st.nextShell <= 0 && shells.length < 3) { st.nextShell = 1.9 + Math.random() * 1.2; spawnAuto(); }
      const lc = crumbs[crumbs.length - 1]; if (!lc || Math.hypot(S.px - lc[0], S.pz - lc[1]) > 0.4) { crumbs.push([S.px, S.pz]); if (crumbs.length > 240) crumbs.shift(); }
      F.forEach((p, i) => { const q = crumbs[Math.max(0, crumbs.length - 1 - (i + 1) * 3)]; if (q) { p.tx = q[0]; p.tz = q[1]; } });
      if (F.length && near(yardP[0], yardP[1], 5.2)) arrive(false);
      if (!F.length && !waitG().length) endShell();
      else if (st.shellT > SHELL_T) { S.tags.ledHelp = 1; val('mor', -3, '해가 기울도록 끝나지 않았다'); cmd('장수', '전하, 남은 사람들은 제가 데려가겠습니다!', 3); arrive(true); endShell(); }
      const g = document.getElementById('gauge'); if (g && st.ph === 'shell' && innerWidth < innerHeight) g.style.display = 'none'; else if (g && st.ph === 'shell') { g.style.display = 'block'; g.querySelector('.lt').textContent = `🙋 안쪽 마당으로 ${safeN()}/${TOTAL}${F.length ? ` · 따라오는 사람 ${F.length}` : ''}`; g.querySelector('i').style.width = (safeN() / TOTAL) * 100 + '%'; g.querySelector('.fl').textContent = '검은 그림자가 커지는 곳에 포탄이 떨어진다 — 비켜 가자'; g.className = 'gauge' + (shells.some((o) => o.t > GROW - 1 && near(o.x, o.z, RS + 1.5)) ? ' hot' : ''); } }
    if (st.ph === 'fall') { st.finalT += dt; }
    if (st.ph === 'west' || st.ph === 'open') nae.speed = 6;
    for (const g of groups) if (pads[g.id]) pads[g.id].m.visible = st.ph === 'shell' && g.state === 'wait';
    pads.yard.m.visible = st.ph === 'shell'; pads.pillar.m.visible = st.ph === 'palace'; pads.wgate.m.visible = st.ph === 'west';
  };
  const eyeB = ringAt(-0.065, 1.19), eyeY = H(...ringAt(-0.065, 1.19)) + 5;
  ch.cine = () => {
    const j = st.shake > 0 ? Math.sin(S.t * 47) * st.shake * 0.5 : 0;
    if (st.ph === 'boom') return { pos: [eyeB[0] + j, eyeY + j, eyeB[1]], look: [CAN[1].x, H(CAN[1].x, CAN[1].z) + 1.5, CAN[1].z], fov: 46, snap: st.t < 0.1 };
    if (st.ph === 'fall') { const a = ringAt(-0.1, 0.8); return { pos: [a[0] + j, H(a[0], a[1]) + 11 + j, a[1]], look: [wIn[0], H(wIn[0], wIn[1]) + 2, wIn[1]], fov: 50, snap: st.finalT < 0.1 }; }
    if (st.cineK === 'pillar') return { pos: [X + 7, H(X + 7, Z + 15.6) + 5.2, Z + 15.6], look: [pillarAt[0], H(pillarAt[0], pillarAt[1]) + 0.9, pillarAt[1]], fov: 50, snap: st.cineT === 0 };
    if (st.cineK === 'bundle') { const e = [bPos[0] + gin[0] * 1.1, bPos[1] + gin[1] * 1.1]; return { pos: [e[0], bY + 2.1, e[1]], look: [bPos[0] - gin[0] * 0.2, bY + 0.1, bPos[1] - gin[1] * 0.2], fov: 40, snap: st.cineT === 0 }; }
    if (st.cineK === 'after') { const e = [wPad[0] + gin[0] * 6, wPad[1] + gin[1] * 6]; return { pos: [e[0], H(e[0], e[1]) + 3.4, e[1]], look: [wPad[0], H(wPad[0], wPad[1]) + 1.4, wPad[1]], fov: 46 }; }
    return null; };
  /* 채우기 3: 해가 기울기 전에 — 못 하면 장수가 남은 사람을 데려간다(군사들 기운 −3) */
  c.clock({ id: 'shell', total: SHELL_T, left: () => st.ph === 'shell' ? SHELL_T - st.shellT : null, ok: () => !S.tags.ledHelp, label: '🌇 해가 기울기 전에',
    miss: '해가 기운다 — 장수가 남은 사람을 데려간다(군사들 기운 −3)', who: '장수', hurry: '전하, 해가 기웁니다 — 남은 사람들을 서둘러!', relief: '장수 「모두 안쪽 마당에 들었습니다!」' });
  c.approach({ label: '다음 포탄', icon: '💥', d: () => { if (st.ph !== 'shell' || !shells.length) return null; let m = 1e9; for (const o of shells) m = Math.min(m, Math.hypot(o.x - S.px, o.z - S.pz)); return m; }, x: () => (shells[0] ? shells[0].x : S.px), z: () => (shells[0] ? shells[0].z : S.pz), hot: 6 });
  ch.tags = (put) => {
    if (st.ph === 'boom') put(CAN[1].x, H(CAN[1].x, CAN[1].z) + 4, CAN[1].z, '💥 청나라 대포', 'hot');
    if (st.ph === 'shell') for (const o of shells) { const n = Math.min(3, Math.floor(o.t) + 1); put(o.x, H(o.x, o.z) + 1.6, o.z, `💥 번쩍! — ${['하나', '둘', '셋'].slice(0, n).join(' · ')}…`, 'hot'); }   /* 채우기 3: 번쩍과 쿵 사이를 센다 */
    if (st.ph === 'shell') { for (const g of waitG()) put(g.x, H(g.x, g.z) + 2.8, g.z, g.fallen ? `🙋 넘어졌다 ${g.list.length}명<small>곁에 서서 일으킨다</small>` : `🙋 ${g.list.length}명`, 'hot');
      put(yardP[0], yardY + 2.6, yardP[1], `🟢 안쪽 마당 ${safeN()}/${TOTAL}`, 'good'); }
    if (st.ph === 'palace') put(pillarAt[0], H(pillarAt[0], pillarAt[1]) + 2.4, pillarAt[1], '🏛 부러진 기둥');
    if (st.ph === 'west') put(bPos[0], bY + 1.4, bPos[1], '🎁 보따리', 'hot');
  };
  ch.mini = (g, k, MX, MZ) => { const dot = (p, col, r = 5) => { g.fillStyle = col; g.beginPath(); g.arc(MX(p[0]), MZ(p[1]), r, 0, 6.28); g.fill(); };
    if (st.ph === 'shell') { dot(yardP, '#3aa04a', 6); for (const q of waitG()) dot([q.x, q.z], '#3a8ad0'); for (const o of shells) dot([o.x, o.z], '#202020', 3); for (const cn of CAN) dot([cn.x, cn.z], '#c8402e', 3); }
    if (st.ph === 'palace') dot(pillarPad, '#e8a020'); if (st.ph === 'west') dot(wPad, '#e8a020'); };
  ch.bot = { groups: () => waitG().map((q) => ({ x: q.x, z: q.z, n: q.list.length })), yard: () => yardP, shells: () => shells.map((o) => ({ x: o.x, z: o.z, t: o.t })), F: () => F.length, pillar: () => pillarPad, wgate: () => wPad, RS };

  function finish() {
    if (st.done) return; st.done = true; st.ph = 'end'; S.frozen = false; gauge(false);
    const k = st.pick, V = S.v, r = Math.round(V.rice);
    S.tags.led = st.led;
    const what = { hold: '그래도 버티기로 했다', go: '성문을 나서기로 했다', letter: '조건을 다시 묻는 편지를 보냈다' }[k];
    S.tags.diary = { ...(S.tags.diary || {}), d42: `마흔이틀째 — 청의 대포가 동쪽 성벽을 무너뜨렸다. 포탄 그림자를 피해 ${st.led ? st.led + '명을 안쪽 마당으로 이끌었다' : '장수가 사람들을 물렸다'}. 서문에 온 보따리에서 왕자의 옷을 보았다. ${what}.` };
    endChapter({ head: k === 'hold' ? '그래도 버틴다 — 대포 아래서' : k === 'go' ? '성문을 나서기로 했다' : '편지로 하루를 벌었다', v0, t0,
      marks: [{ t: `포탄 아래서 사람들을 이끌었다 ${st.led}/${TOTAL}`, ok: st.led >= TOTAL * 0.66 }, { t: st.fell || st.close ? `그림자에 걸려 넘어졌다 ${st.fell + st.close}번` : '아무도 그림자에 걸리지 않았다', ok: !st.fell && !st.close }, { t: S.tags.bundleHelp ? '내관이 보따리를 풀었다' : '보따리를 직접 풀었다', ok: !S.tags.bundleHelp }, { t: ({ hold: '🧱 그래도 버틴다', go: '🚪 성문을 나서기로', letter: '✉ 다시 묻는 편지' })[k], ok: true }],
      lines: ['쾅 — 청나라가 동쪽 등성이에 대포를 끌어다 놓았다. 포위가 다섯 칸 모두 찼다.',
        st.led ? `포탄 그림자를 피해 성벽 아래 사람 ${st.led}명을 안쪽 마당으로 이끌었다.${st.helped ? ` 남은 ${st.helped}명은 장수가 데려갔다.` : ''}${st.fell ? ` 그림자에 걸려 넘어진 사람 ${st.fell}명 — 다시 일으켜 데려왔다.` : ''} 다친 사람은 없었다.` : '장수가 성벽 아래 사람들을 안쪽으로 물렸다. 다친 사람은 없었다.',
        '빈 성벽에 마지막 포탄이 떨어져 동쪽 성벽 한 칸이 무너졌다. 행궁 기둥도 하나 부러졌다.',
        '서문에 청나라 사신이 보따리를 두고 갔다. 강화도로 보낸 왕자의 옷이었다 — 강화도가 무너졌다. 김상헌도 말이 없었다.',
        k === 'hold' ? '그래도 버티기로 했다. 대포는 날마다 성벽을 부술 것이다.' : k === 'go' ? '성문을 나서기로 했다. 마지막 회의에서 무엇을 지킬지 정한다.' : '조건을 다시 묻는 편지를 보냈다. 하루를 벌었지만 그 사이 북쪽 성벽에도 금이 갔다.'],
      quotes: [['김상헌', '……'], ['최명길', k === 'go' ? '날을 고르겠습니다. 백성을 먼저 생각하겠습니다.' : '쌀이 닷새도 남지 않았습니다.'], [makHere ? '막동이' : '군사', makHere && st.led ? '전하가 우리를 데리고 나오셨어!' : '성벽이… 무너졌어.']],
      morning: k === 'hold' ? `「동쪽 성벽이 무너졌다. 대포는 날마다 쏜다. 쌀은 앞으로 ${r}날 치.」` : k === 'go' ? `「동쪽 성벽이 무너졌다. 성문을 나설 날을 정하는 회의가 열린다. 쌀은 앞으로 ${r}날 치.」` : `「동쪽 성벽이 무너졌다. 편지가 성 밖으로 나갔다. 북쪽 성벽에도 금이 갔다. 쌀은 앞으로 ${r}날 치.」`,
      pass: [`🧱 무너진 성벽 — ${S.tags.wallDown.map((s) => ({ e: '동쪽', n: '북쪽', s: '남쪽', w: '서쪽' })[s]).join(' · ')} · 뒤의 날에도 무너진 채로 보인다`, `🙋 이끈 사람 ${st.led}명 — 병사 판 · 백성 판에서 돌아온다`, '🎁 왕자의 옷 — 마지막 회의(마흔닷새째)로 이어진다'],
      hist: '<b>진짜 역사는</b> — 추위와 배고픔으로 전쟁 상황이 더욱 어려워지자 결국 인조는 청에 항복했다. 그 뒤 청과 조선은 임금과 신하의 관계를 맺었고, 왕자를 비롯한 많은 백성이 청에 인질과 포로로 끌려갔다(사회 5-2 지도서 198쪽).<br><small>청의 대포 · 포탄 그림자 · 무너진 동쪽 성벽 · 부러진 행궁 기둥 · 서문의 보따리와 왕자의 옷 · 강화도가 이날 무너졌다는 소식 · 모든 숫자는 놀이로 꾸민 것이다. 지도서에는 「전쟁이 끝난 뒤 왕자가 청에 인질로 끌려갔다」는 것만 나온다.</small>' });
  }
  ch.dispose = () => { gauge(false); S.frozen = false; wallMend(keepW); for (const [o, i] of treesOff) { try { o.setVisibleAt(i, true); } catch (e) { /* 그대로 */ } } };
  return ch;
}
