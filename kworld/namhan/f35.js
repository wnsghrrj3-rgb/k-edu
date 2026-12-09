/* 남한산성 · 백성 판 f35 「반 그릇」(큰판셋 C-7 · 차례 5 — 분이 · 서른닷새째 · 곳간 앞 · 골목)
   임금 판 서른닷새째 「말을 잡다」를 골목에서 겪는다. 임금이 고른 것(c.K.d35)대로 — 바꿀 수 없다.
   half — 시린 아침: 곳간 앞 짧은 줄에서 반 그릇(순돌이는 배가 고파 떼도 안 쓴다) → 골목 피란 방으로(천천히) → 「물을 더 붓고 끓이자」:
          둘레 눈 더미에서 깨끗한 눈을 떠 와 작은 솥에 셋 → 끓는 동안 → 카드: 건더기를 누구 그릇에(순돌이 · 할머니 · 넷이 똑같이) → 나눠 먹는다.
   horse — 해 질 녘: 마구간이 조용하다 → 곳간 앞 가마솥에 고기가 든 죽 → 부엌 아낙의 부탁: 줄에 못 서는 어르신들께 한 그릇씩(식기 전에 · 셋은 꼭) →
          우리 식구 몫 → 「누나, 무슨 고기야?」 어머니 「…묻지 말고 고맙게 먹자」(아무것도 보이지 않는다).
   raid — 시린 아침: 북문에서 북소리 · 북문 안 멍석에서 아낙과 아이들이 주먹밥을 뭉친다(박자 놀이 — 막대가 차면 「꾹!」) · 멀리 뿔피리 →
          바구니를 북문 안으로 → 문이 열리고 군사들이 비탈을 올라온다(멀리서만) → 들어오는 사람마다 주먹밥 하나씩 건넨다(그 수가 돌아온 수) →
          바구니에 남은 주먹밥. K.mak 'hurt' 면 마지막에 다리를 저는 젊은 군사(막동이). 싸움도, 다친 모습도 보이지 않는다.
   넘기는 값: f35 · kline.f35 · diary.f35 · fam · hands · belly. 한 줄 가운데 슬래시 두 개 주석 금지. */
export default function f35(c) {
  const { S, THREE, scene, me, say, cmd, val, pad, pads, ppl, choose, SFX, PLACES, HOUSES, GATES, FIRES, later, endChapter, H, fort, ART, art, glow, setGates, WALL_H, wallD, C } = c;
  const clone = (v) => JSON.parse(JSON.stringify(v)), v0 = clone(S.v), t0 = clone(S.tags), K = c.K || {};
  const KD = ['half', 'horse', 'raid'].includes(K.d35) ? K.d35 : 'raid';
  const ch = { title: '반 그릇', place: { half: '곳간 앞 · 골목', horse: '곳간 앞 가마솥 · 골목', raid: '북문 안 · 북쪽 비탈' }[KD], when: KD === 'horse' ? '서른닷새째 · 해 질 녘' : '서른닷새째 · 시린 아침',
    goal: { half: '반 그릇 — 넷이 먹을 수 있게 늘리고, 누가 먹을지 정한다', horse: '가마솥 고기 죽 — 어르신들께 먼저 나르고, 식구와 먹는다', raid: '주먹밥을 뭉쳐 북문으로 — 돌아오는 군사마다 하나씩' }[KD], len: 220, idle: '' };
  const st = { ph: 'intro', done: false, t: 0, cineK: 'intro', slot: 5, qT: 0, carry: '', scoop: 0, snowHeld: false, pick: '', deliv: {}, bowlHeat: 0, graceT: -1, balls: 0, team: 0, ballT: 0, beatT: 0, tries: 0, bro: 'hold', given: 0, momGave: 0, arrived: 0, back: 0, help: 0, onMat: false };
  ch.st = st;
  const FROST = { sun: [0xffd8c4, 1.15], hemi: [0xd4dcee, 1.25, 0x6e7890], fog: [0xd2d8e4, 80, 430], sky: [0x7f90b0, 0xecd8cc, 0xffd2b4, [0.8, 0.14, 0.3], 0.6], clouds: [0xe8e4ec, 0.6], exp: 1.07, snow: [0.05, 0.4] };
  const DUSK = { sun: [0xffb890, 0.9], hemi: [0x9aa4c4, 1.08, 0x4a4e62], fog: [0x8e90aa, 60, 380], sky: [0x3a4870, 0xd89a80, 0xffa070, [-0.85, 0.1, 0.3], 0.7], clouds: [0x9a90a8, 0.6], exp: 1.15, snow: [0.03, 0.3] };
  c.setLight(KD === 'horse' ? DUSK : FROST);
  const hud = () => c.kingCmd(S.kcmd), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dd = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), me2 = () => [S.px, S.pz];
  const add2 = (p, a, ka, b, kb) => [p[0] + a[0] * ka + b[0] * kb, p[1] + a[1] * ka + b[1] * kb];

  /* ───── 자리 ───── */
  const P = PLACES, G0 = P.granary, table = [G0.x + 3, G0.z - 9.5];
  const qDir = (() => { const dx = P.market.x - table[0], dz = P.market.z - table[1], l = Math.hypot(dx, dz); return [dx / l, dz / l]; })(), side = [-qDir[1], qDir[0]];
  const qSlot = (i) => add2(table, qDir, 2.4 + i * 1.2, side, 0.3 * (i % 2 ? 1 : -1)), ryQ = Math.atan2(-qDir[0], -qDir[1]);
  /* 골목 피란 방: 골목 민가 하나 앞 */
  const hh = HOUSES.reduce((b, h) => (Math.hypot(h[0] - 270, h[1] - 225) < Math.hypot(b[0] - 270, b[1] - 225) ? h : b), HOUSES[0]);
  const toC = (() => { const dx = C[0] - hh[0], dz = C[1] - hh[1], l = Math.hypot(dx, dz); return [dx / l, dz / l]; })(), toS = [-toC[1], toC[0]];
  const home = add2([hh[0], hh[1]], toC, 5.6, toS, 0), homePot = add2(home, toC, 0.6, toS, -1.5);
  const KP = [P.market.x + 6, P.market.z + 19], potPad = add2(KP, [1, 0], 2.6, [0, 1], 0.6), eatH = [KP[0] - 4.2, KP[1] + 3.2];
  const ELD = [[221, 217], [247, 213], [249, 226], [219, 227]].map((q, i) => ({ i, at: q, pd: [q[0] + (KP[0] - q[0]) * 0.12, q[1] + (KP[1] - q[1]) * 0.12] }));
  const DRIFT = [add2(home, toS, 6.5, toC, 1.5), add2(home, toS, -6.8, toC, 2.5), add2(home, toC, 7.5, toS, 3)];
  const G = GATES.N, dir = [Math.cos(G.ang), Math.sin(G.ang)], perp = [-dir[1], dir[0]], at = (d, p = 0) => [G.x + dir[0] * d + perp[0] * p, G.z + dir[1] * d + perp[1] * p];
  const projD = (x, z) => (x - G.x) * dir[0] + (z - G.z) * dir[1], gY = H(G.x, G.z);
  const matP = at(-24, -8), matPad = at(-24, -5.6), handP = at(-6, 2.0), handPad = at(-6.6, 4.4), FN = FIRES.find((f) => f.k === 'n'), restC = [FN.x - (FN.x - G.x) * 0.12, FN.z - (FN.z - G.z) * 0.12];
  if (KD === 'half') { const q = qSlot(7); S.px = home[0]; S.pz = home[1]; S.pdir2 = Math.atan2(q[0] - S.px, q[1] - S.pz); }
  if (KD === 'horse') { S.px = home[0]; S.pz = home[1]; S.pdir2 = Math.atan2(KP[0] - S.px, KP[1] - S.pz); }
  if (KD === 'raid') { S.px = matPad[0]; S.pz = matPad[1]; S.pdir2 = Math.atan2(matP[0] - S.px, matP[1] - S.pz); }
  ch.yaw = S.pdir2 + Math.PI;
  ch.miniR = KD === 'raid' ? [G.x - 50, G.z - 30, G.x + 50, G.z + 60] : [Math.min(home[0], 210) - 12, 196, Math.max(home[0], 256) + 12, 252];
  pad('slot', ...qSlot(5), 0xffcf4d, 1.7); pad('home', home[0], home[1], 0xffcf4d, 2.2); pad('hpot', homePot[0], homePot[1], 0x8ad0ff, 1.8);
  DRIFT.forEach((q, i) => pad('dr' + i, q[0], q[1], 0x8ad0ff, 1.9)); pad('pot', potPad[0], potPad[1], 0xffcf4d, 2.0); pad('eat', eatH[0], eatH[1], 0xffcf4d, 2.2);
  ELD.forEach((e) => pad('e' + e.i, e.pd[0], e.pd[1], 0xff9a4d, 1.9)); pad('mat', matPad[0], matPad[1], 0xffcf4d, 2.0); pad('hand', handPad[0], handPad[1], 0xffcf4d, 2.0);
  let slotAt = 5; const moveSlot = () => { if (slotAt === st.slot) return; slotAt = st.slot; pad('slot', ...qSlot(Math.max(0, st.slot)), 0xffcf4d, 1.7); };

  /* ───── 소품 ───── */
  const M = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.9, ...o });
  const grp = (...ms) => { const g = new THREE.Group(); for (const m of ms) g.add(m); return g; };
  const cyl = (rt, rb, h, col, y = 0, seg = 12) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), M(col)); m.position.y = y + h / 2; m.castShadow = true; return m; };
  const ball = (r, col, y, sx = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), M(col)); m.position.y = y; m.scale.set(sx, 1, sx); m.castShadow = true; return m; };
  const potFb = (s = 1) => () => grp(cyl(0.62 * s, 0.48 * s, 0.55 * s, 0x2a2a2e, 0.42 * s), cyl(0.66 * s, 0.66 * s, 0.06 * s, 0x3a3a3e, 0.95 * s));
  const fires = [];
  const steamAt = [];
  const tRy = Math.atan2(qDir[0], qDir[1]) + Math.PI / 2;
  const mats = (p, ry) => { const m = ART.nh_mungseok ? art('nh_mungseok') : new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.06, 1.6), M(0xb89a5a, { roughness: 1 })); m.position.set(p[0], H(p[0], p[1]) + (ART.nh_mungseok ? 0.01 : 0.04), p[1]); m.rotation.y = ry; m.receiveShadow = true; scene.add(m); return m; };
  if (KD === 'half') {
    fort.put('nh_ration_table', table[0], table[1], tRy, 1, [2.4, 0.7, 0.7, 0x8a6440]); fort.put('nh_pot', ...add2(table, side, -1.9, qDir, -0.6), 0.4, 0.8, potFb()); steamAt.push(add2(table, side, -1.9, qDir, -0.6));
    mats(home, Math.atan2(toS[0], toS[1])); fort.put('nh_pot', homePot[0], homePot[1], 0.2, 0.72, potFb()); const f = c.makeFire(homePot[0], homePot[1], { s: 0.45, light: false }); f.level = 0.25; fires.push(f); st.homeFire = f;
    DRIFT.forEach((q, i) => { fort.put('nh_drift', q[0], q[1], i * 1.3, 0.9, () => grp(ball(0.9, 0xf2f5fa, 0.1, 1.3))); });
  }
  if (KD === 'horse') {
    fort.put('nh_pot', KP[0], KP[1], 0.3, 1, potFb()); steamAt.push(KP); const f = c.makeFire(KP[0], KP[1], { s: 0.8, light: true }); f.level = 0.75; fires.push(f);
    fort.put('nh_ration_table', KP[0] + 2.6, KP[1] - 1.6, 0.2, 1, [2.4, 0.7, 0.7, 0x8a6440]); mats(eatH, 0.4); fort.put('nh_brazier', eatH[0] - 1.4, eatH[1] + 0.6, 0, 1, () => grp(cyl(0.42, 0.3, 0.5, 0x3a3430), cyl(0.36, 0.36, 0.08, 0xff7a30, 0.5)));
    glow(scene, eatH[0] - 1.4, H(eatH[0], eatH[1]) + 0.9, eatH[1] + 0.6, 1.8, 0xffa050);
    for (const h of fort.horses) if (h) h.visible = false;
    const L = new THREE.PointLight(0xffb070, 10, 14, 1.6); L.position.set(eatH[0] - 1.4, H(eatH[0], eatH[1]) + 1.6, eatH[1] + 0.6); scene.add(L);
  }
  if (KD === 'raid') {
    mats(matP, Math.atan2(perp[0], perp[1])); fort.put('nh_pot', ...add2(matP, perp, -2.2, dir, 0.4), 0.3, 0.9, potFb()); steamAt.push(add2(matP, perp, -2.2, dir, 0.4));
    const f = c.makeFire(...add2(matP, perp, -2.2, dir, 0.4), { s: 0.7, light: false }); f.level = 0.5; fires.push(f);
    const nf = c.makeFire(FN.x, FN.z, { s: 0.9, light: false }); nf.level = 0.7; fires.push(nf);
  }
  /* 주먹밥(멍석 위 · 바구니) */
  const riceM = M(0xf6f2e6, { roughness: 0.75 }), riceG = new THREE.SphereGeometry(0.075, 8, 6);
  const ballsG = new THREE.Group(); if (KD === 'raid') { ballsG.position.set(matP[0], H(matP[0], matP[1]) + 0.1, matP[1]); ballsG.rotation.y = Math.atan2(perp[0], perp[1]); scene.add(ballsG); }
  function drawBalls() { const n = Math.min(40, st.balls + st.team); while (ballsG.children.length > n) ballsG.remove(ballsG.children[ballsG.children.length - 1]); for (let i = ballsG.children.length; i < n; i++) { const m = ART.nh_riceball ? art('nh_riceball') : new THREE.Mesh(riceG, riceM); if (!ART.nh_riceball) m.scale.set(1, 0.8, 1); m.position.set(-0.8 + (i % 10) * 0.18, 0.05 + Math.floor(i / 30) * 0.12, -0.4 + Math.floor((i % 30) / 10) * 0.2); ballsG.add(m); } }
  /* 손에 든 것 */
  const handG = new THREE.Group(); handG.position.set(0, 0.95, 0.42); me.add(handG);
  function drawHand() { while (handG.children.length) handG.remove(handG.children[0]);
    if (st.carry === 'bowl' || st.carry === 'half' || st.carry === 'ours') { const b = ART.nh_bowl ? art('nh_bowl') : grp(cyl(0.16, 0.1, 0.12, 0x6a5a48), cyl(0.15, 0.15, 0.03, st.carry === 'half' ? 0xd8d0b8 : 0xe8dcc0, 0.1)); b.scale.multiplyScalar(ART.nh_bowl ? 2.4 : 1); handG.add(b); }
    if (st.carry === 'snow') { if (ART.nh_snow_tub) { const k = art('nh_snow_tub'); k.position.y = -0.1; handG.add(grp(k)); } else handG.add(grp(cyl(0.2, 0.16, 0.22, 0x6a5040, -0.1), ball(0.17, 0xf6f8fc, 0.14))); }
    if (st.carry === 'basket') { const AR = ART.nh_basket && ART.nh_riceball; let b; if (AR) { const k = art('nh_basket'); k.scale.setScalar(1.13); k.position.y = -0.18; b = grp(k); for (let i = 0; i < 7; i++) { const m = art('nh_riceball'); m.position.set(Math.cos(i * 0.9 + 0.4) * 0.2, 0.06, Math.sin(i * 0.9 + 0.4) * 0.2); b.add(m); } const t = art('nh_riceball'); t.position.set(0, 0.15, 0); b.add(t); } else b = grp(cyl(0.34, 0.26, 0.26, 0xa88a52, -0.15)); for (let i = 0; i < 6; i++) { const m = AR ? art('nh_riceball') : new THREE.Mesh(riceG, riceM); m.position.set(Math.cos(i) * 0.16, 0.14, Math.sin(i) * 0.16); b.add(m); } handG.add(b); } }
  /* 김 */
  const puffTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); })();
  const puffs = [];
  function puff(x, y, z, s, op, life, rise) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xffffff, transparent: true, opacity: op, depthWrite: false })); sp.position.set(x, y, z); sp.scale.set(s, s, 1); scene.add(sp); puffs.push({ sp, op, life, t: 0, s, rise }); }
  /* 북문 밖 비탈의 나무를 이 날만 감춘다(올라오는 군사들이 숲에 가리지 않게) — dispose 에서 되돌린다 */
  const hidT = [];
  function clearSlope() { const m4 = new THREE.Matrix4(), v = new THREE.Vector3();
    scene.traverse((o) => { if (!o.isBatchedMesh) return; const n = o.instanceCount || 0; for (let id = 0; id < n; id++) { try { if (!o.getVisibleAt(id)) continue; o.getMatrixAt(id, m4); } catch (e) { continue; } v.setFromMatrixPosition(m4); const d = projD(v.x, v.z), l = (v.x - G.x) * perp[0] + (v.z - G.z) * perp[1];
      if (d > 6 && d < 110 && Math.abs(l) < 10 + d * 0.4 && wallD(v.x, v.z) > 5) { o.setVisibleAt(id, false); hidT.push([o, id]); } } }); }

  /* ───── 사람 ───── */
  const fam0 = KD === 'raid' ? matP : home;
  const mom = ppl.cast('bmom', ...add2(fam0, toS, 1.3, toC, 0.2), 0); mom.quiet = true; mom.speed = 2.2;
  const halmi = ppl.cast('halmi', ...add2(fam0, toS, -1.2, toC, 0.8), 0); halmi.quiet = true; halmi.speed = 1.1; halmi.pose = 'sit';
  const bro = ppl.cast('bbro', S.px + 0.8, S.pz + 0.4, 0, { name: '순돌이' }); bro.quiet = true; bro.speed = 6;
  if (KD === 'raid') { const q = add2(matP, perp, 1.2, dir, -0.8); mom.x = mom.tx = q[0]; mom.z = mom.tz = q[1]; mom.pose = 'kneel'; const h = add2(matP, perp, -0.6, dir, -1.2); halmi.x = halmi.tx = h[0]; halmi.z = halmi.tz = h[1]; }
  let clerk = null, queue = [], kw = [], elders = [], women = [], RG = [], mak = null, gateSol = [];
  if (KD === 'half') { clerk = ppl.cast('mabu', ...add2(table, qDir, -1.1, side, 0), ryQ + Math.PI, { name: '곳간지기' }); clerk.quiet = true; clerk.look = 'me';
    queue = Array.from({ length: 5 }, (_, i) => { const q = qSlot(i), p = ppl.cast(['folkw', 'folk', 'halmi', 'folk', 'folkw'][i], q[0], q[1], ryQ, i === 3 ? { small: 0.7 } : {}); p.quiet = true; p.speed = 1.8; p.slot = i; p.pose = 'shiver'; return p; }); }
  if (KD === 'horse') { kw = [0, 1].map((j) => { const p = ppl.cast('folkw', KP[0] + (j ? -1.2 : 1.4), KP[1] + (j ? 1.2 : -1.3), 0, { name: '부엌 아낙' }); p.quiet = true; p.look = 'me'; return p; });
    elders = ELD.map((e) => { const p = ppl.cast(e.i % 2 ? 'halmi' : 'folk', e.at[0], e.at[1], Math.atan2(KP[0] - e.at[0], KP[1] - e.at[1]), { name: ['아랫집 할아버지', '건넛집 할머니', '장터 할아버지', '우물가 할머니'][e.i], hairC: 0xe0dcd4, shirt: e.i % 2 ? 0xe8e4d8 : 0xd8d4c8 }); p.quiet = true; p.pose = 'sit'; p.look = 'me'; return p; });
    queue = Array.from({ length: 6 }, (_, i) => { const q = add2(KP, [1, 0], 4 + (i % 3) * 0.9, [0, 1], -3 - Math.floor(i / 3) * 1.2), p = ppl.cast(i % 2 ? 'folkw' : 'folk', q[0], q[1], Math.atan2(KP[0] - q[0], KP[1] - q[1])); p.quiet = true; return p; }); }
  if (KD === 'raid') { women = [0, 1, 2].map((j) => { const q = add2(matP, perp, -0.9 + j * 0.9, dir, 0.9); const p = ppl.cast('folkw', q[0], q[1], Math.atan2(-dir[0], -dir[1]), { name: '아낙' }); p.quiet = true; p.pose = 'kneel'; return p; });
    gateSol = [-1, 1].map((s) => { const q = at(-3.2, s * 3.2); const p = ppl.cast('sol', q[0], q[1], Math.atan2(dir[0], dir[1]), { spear: true }); p.quiet = true; return p; });
    const back = clamp(Math.round(12 * (K.raidBack != null ? K.raidBack : 0.6)), 2, 12); st.back = back;
    const nSol = back - (K.mak === 'hurt' || K.mak === 'hurt2' ? 1 : 0);
    RG = Array.from({ length: nSol }, (_, i) => { const lat = ((i % 3) - 1) * 1.6, s0 = at(32 + i * 4.0, lat); const p = ppl.cast('sol', s0[0], s0[1], Math.atan2(-dir[0], -dir[1]), { spear: true }); p.quiet = true; p.speed = 2.3; p.m.visible = false; p.lat = lat; p.state = 'out'; p.i = i; return p; });
    if (K.mak === 'hurt') { const s0 = at(24, 0.6); mak = ppl.cast('mak', s0[0], s0[1], 0); mak.quiet = true; mak.speed = 1.3; mak.m.visible = false; mak.state = 'out'; mak.pose = 'bent'; mak.mak = true; mak.lat = 0.6; mak.i = nSol; RG.push(mak); } }

  /* ───── 처음: 명령이 내려왔다 ───── */
  const KC = { half: '배급을 반으로 — 임금님 수라도 반으로', horse: '말을 잡아 군사와 백성을 먹여라', raid: '북문을 열고 기습한다' }[KD];
  ch.start = () => { S.frozen = true; c.kingCmd(KC); SFX.drum(0.4);
    if (KD === 'half') { cmd('곳간지기', '명령이 내려왔다! 오늘부터 배급은 반 그릇이오. 임금님 수라도 반으로 줄이셨다오!', 4.4);
      later(4.6, () => ppl.talk(mom, '반 그릇이라… 분이야, 순돌이 데리고 가서 받아 오너라. 할머니가 밤새 기침을 하셨다.', 4));
      later(9, () => ppl.talk(bro, '…누나, 배고파.', 2.4)); later(11.6, () => { S.frozen = false; st.cineK = null; st.ph = 'queue'; say('곳간 앞 줄(노란 고리)로 — 순돌이 손을 잡고', 'q0', 3); }); }
    if (KD === 'horse') { cmd('군관', '명령이 내려왔다! 오늘 저녁 곳간 앞 가마솥에 죽을 쑨다 — 고기가 든 죽이다!', 4.4);
      later(4.6, () => ppl.talk(bro, '고기?! 누나, 고기래!', 2.4)); later(7.2, () => ppl.talk(mom, '……가자.', 2)); later(9.4, () => ppl.talk(halmi, '오늘은 마구간 말 울음소리가 안 들리는구나…', 3));
      later(13, () => { S.frozen = false; st.cineK = null; st.ph = 'walk'; say('곳간 앞 가마솥(노란 고리)으로', 'w0', 3); }); }
    if (KD === 'raid') { cmd('군관', '명령이 내려왔다! 북문 군사들이 나간다 — 아낙과 아이들은 주먹밥을 뭉쳐라!', 4.4);
      for (let i = 0; i < 4; i++) later(2 + i * 0.55, () => SFX.drum(0.5));
      later(4.8, () => { say('둥 둥 둥 — 북문에서 북소리. 군사들이 비탈을 내려간다', 'dr', 3.2); }); later(8.2, () => ppl.talk(mom, '분이야, 손에 물 묻히고 꼭꼭 뭉쳐라. 돌아오는 사람마다 하나씩.', 3.8));
      later(12.4, () => { S.frozen = false; st.cineK = null; st.ph = 'balls'; st.ballT = 0; gauge(true); say('멍석(노란 고리)에 서서 — 막대가 끝까지 차면 「🍙 꾹!」 두 번에 하나(F 키 또는 단추)', 'b0', 4); }); } };

  /* ───── half: 줄 → 반 그릇 → 눈 → 카드 ───── */
  function qStep() { const f = queue.find((p) => p.slot === 0); if (f) { f.slot = -1; ppl.talk(clerk, ['반 그릇이오. 다음.', '…미안하오, 반이오.', '다음.'][st.slot % 3], 2); const t = [P.market.x + (Math.random() - 0.5) * 8, P.market.z - 2 - Math.random() * 5]; f.tx = t[0]; f.tz = t[1]; f.leave = true; }
    for (const p of queue) if (p.slot > 0) p.slot--; st.slot--; moveSlot(); SFX.step(); }
  function getHalf() { if (st.ph !== 'queue' || st.slot !== 0) return; st.ph = 'home'; st.carry = 'half'; drawHand(); SFX.page(); ppl.talk(clerk, '…반 그릇이오. 임금님 수라도 반이라오.', 2.8); say('반 그릇 — 숟가락이 비친다. 골목 피란 방(노란 고리)으로, 천천히', 'hb', 3.2); }
  function atHome() { if (st.ph !== 'home') return; st.ph = 'talk'; S.frozen = true; st.cineK = 'home'; st.carry = ''; drawHand();
    later(0.6, () => ppl.talk(mom, '반 그릇을 넷이…? 물을 더 붓고 끓이자.', 3)); later(3.8, () => ppl.talk(mom, '분이야, 우물은 멀다. 둘레 눈 더미에서 깨끗한 눈을 떠 오너라. 세 번.', 3.6));
    later(7.6, () => { S.frozen = false; st.cineK = null; st.ph = 'snow'; say('눈 더미(파란 고리)에서 깨끗한 눈을 떠다 — 작은 솥(파란 고리)에 붓는다 · 세 번', 'sn', 3.6); }); }
  function scoop(i) { st.carry = 'snow'; st.snowI = i; drawHand(); SFX.crunch(); val('cold', 3, '눈을 맨손으로 떴다', true); say('차갑다! 솥으로', 'sc' + st.scoop, 1.6); }
  function pour() { st.carry = ''; drawHand(); st.scoop++; SFX.good(); if (st.homeFire) st.homeFire.level = Math.min(0.8, 0.25 + st.scoop * 0.18); ppl.talk(mom, ['한 번.', '두 번 — 조금만 더.', '됐다. 이제 끓기를 기다리자.'][Math.min(2, st.scoop - 1)], 2);
    if (st.scoop >= 3) { st.ph = 'boil'; S.frozen = true; st.cineK = 'home'; later(5, card); } }
  function card() { st.ph = 'card'; choose('반 그릇을 물로 늘렸다 — 건더기(쌀알)는 누구 그릇에 더 담을까?', [
      { ic: '🧒', t: '순돌이에게', s: '제일 어린 동생', gain: '순돌이 마음 · 순돌이가 덜 배고프다', loss: '내 배 — 나는 국물만', fn: () => pickH('bro') },
      { ic: '👵', t: '할머니께', s: '밤새 기침하신 옆집 할머니', gain: '할머니 마음 · 할머니가 기운을 낸다', loss: '내 배 — 나는 국물만', fn: () => pickH('halmi') },
      { ic: '🥣', t: '넷이 똑같이', s: '한 숟가락씩 고루', gain: '식구 모두 조금씩', loss: '아무도 배부르지 않다', fn: () => pickH('share') }], '어머니는 「분이가 정하렴」 하신다', { timer: 25, onTimeout: () => pickH('share') }); }
  function pickH(k) { st.pick = k; st.ph = 'eat'; S.frozen = true; st.cineK = 'home'; seatAll(home);
    if (k === 'bro') { val('fam', { bro: 10, mom: 2 }, '건더기를 순돌이에게'); val('belly', 2, '국물만'); later(0.8, () => ppl.talk(bro, '누나 것도 쌀알 있어? …누나도 먹어.', 3)); }
    if (k === 'halmi') { val('fam', { halmi: 10, mom: 2 }, '건더기를 할머니께'); val('belly', 2, '국물만'); later(0.8, () => ppl.talk(halmi, '이 늙은 것한테… 고맙다, 분이야.', 3)); }
    if (k === 'share') { val('fam', { bro: 3, halmi: 3, mom: 3 }, '넷이 똑같이'); val('belly', 5, '한 숟가락씩'); later(0.8, () => ppl.talk(mom, '그래, 넷이 똑같이.', 2.6)); }
    later(4, () => ppl.talk(mom, '내일은 내일 걱정하자.', 2.6)); later(7.6, finish); }

  /* ───── horse: 어르신들께 → 우리 몫 ───── */
  function atPot() { if (st.ph !== 'walk') return; st.ph = 'ask'; S.frozen = true; st.cineK = 'pot';
    later(0.4, () => ppl.talk(kw[0], '분이 왔구나. 저기 줄에 못 서시는 어르신들께 한 그릇씩 날라 다오 — 식기 전에!', 3.8));
    later(4.6, () => { S.frozen = false; st.cineK = null; st.ph = 'bowls'; mom.tx = eatH[0] + 0.8; mom.tz = eatH[1] - 0.4; halmi.tx = eatH[0]; halmi.tz = eatH[1] + 0.9; st.bro = 'mom';
      say('가마솥(노란 고리)에서 한 그릇 → 앉아 계신 어르신(주황 고리)께 · 셋은 꼭', 'bw', 3.6); }); }
  function takeBowl() { st.carry = 'bowl'; st.bowlHeat = 1; drawHand(); SFX.wood(); }
  function deliver(e) { const warm = st.bowlHeat > 0; st.carry = ''; drawHand(); st.deliv[e.i] = warm ? 2 : 1; SFX.good(); val('hands', warm ? 2 : 1, warm ? '따뜻한 죽을 어르신께' : '식은 죽을 어르신께');
    ppl.talk(elders[e.i], warm ? ['아이고, 따뜻하다… 고맙다, 아가.', '고기 냄새가 다 나는구나.', '네가 복 받을 게다.', '…고맙다.'][e.i] : '식었어도 고맙다, 아가.', 3);
    const n = Object.keys(st.deliv).length; if (n >= 4) { st.ph = 'ours'; ourCall(); } else if (n >= 3 && st.graceT < 0) { st.graceT = S.cht + 16; st.ph = 'grace'; say('세 분께 날랐다 — 남은 한 분께도 가져가면 좋다', 'gr', 3); } }
  function ourCall() { st.ph = 'ours'; st.graceT = -1; ppl.talk(mom, '분이야, 이제 우리 몫이다.', 2.6); say('가마솥(노란 고리)에서 우리 식구 몫을 받는다', 'ou', 3); }
  function eatHorse() { st.ph = 'eat'; S.frozen = true; st.cineK = 'eatH'; st.carry = ''; drawHand(); seatAll(eatH);
    later(0.6, () => ppl.talk(bro, '고기다! 누나, 이거 무슨 고기야?', 2.8)); later(3.6, () => ppl.talk(mom, '……묻지 말고 먹자. 고맙게 먹자.', 3.2)); val('belly', 18, '고기가 든 죽');
    later(7.2, () => { ppl.talk(halmi, '……마구간이 참 조용하구나.', 3); say('히히힝 소리가 들리지 않는다', 'st', 2.6); val('fam', { mom: 3, bro: 3, halmi: 3 }, '넷이 둘러앉았다'); });
    later(11, finish); }

  /* ───── raid: 주먹밥 박자 → 북문 → 하나씩 ───── */
  const BEAT = 1.2, BALLT = 44, NB = 12, tot = () => st.balls + st.team;
  const hb = document.createElement('button'); hb.textContent = '🍙 꾹!'; hb.style.cssText = 'position:fixed;right:18px;bottom:' + (innerWidth < 640 ? '44%' : '28%') + ';width:104px;height:104px;border-radius:52px;border:3px solid #f2e2c0;background:rgba(150,90,40,.92);color:#fff;font:900 22px sans-serif;z-index:7;display:none;box-shadow:0 4px 14px rgba(0,0,0,.4);touch-action:manipulation';
  document.body.appendChild(hb); hb.addEventListener('pointerdown', (e) => { e.stopPropagation(); press(); });
  const onKey = (e) => { if ((e.code === 'KeyF' || e.code === 'Enter') && !e.repeat) press(); }; addEventListener('keydown', onKey);
  const beatP = () => (st.beatT % BEAT) / BEAT;
  function press() { if (st.ph !== 'balls' || !st.onMat || S.frozen) return; st.tries++; const p = beatP();
    if (p >= 0.72) { st.beatT = 0; st.kk = (st.kk || 0) + 1; if (st.kk < 2) { SFX.tick(); say('꾹! — 한 번 더', 'k1-' + st.balls, 1); return; } st.kk = 0; if (tot() >= NB) return; st.balls++; c.meet('jumeok'); SFX.good(); drawBalls(); val('hands', 1, '주먹밥', true); hud(); if (st.balls === 1) say('꾹, 꾹! — 하나', 'b1', 1.4); if (tot() >= NB && !st.full) { st.full = 1; later(1.6, ballsDone); } if (st.balls % 5 === 0) ppl.talk(mom, ['잘한다, 분이야!', '손이 야무지구나.', '그래, 꼭꼭.'][(st.balls / 5) % 3], 1.8); }
    else { st.beatT = 0; SFX.tick(); say('아직 — 막대가 다 차면 꾹!', 'b-' + st.tries, 1.2); } }
  function ballsDone() { if (st.ph !== 'balls') return; st.ph = 'carry'; hb.style.display = 'none'; gauge(false); st.carry = 'basket'; drawHand(); SFX.page();
    st.team += Math.max(0, NB - tot()); drawBalls(); ppl.talk(mom, `주먹밥 열둘 — 나간 사람 수만큼! 북문으로 가자.`, 3); mom.pose = 'stand'; halmi.pose = 'stand'; for (const w of women) w.pose = 'stand';
    say('바구니를 들고 북문 안(노란 고리)으로 — 순돌이와 함께', 'cr', 3.2); }
  function atGate() { if (st.ph !== 'carry') return; st.ph = 'slope'; S.frozen = true; st.cineK = 'slope'; st.carry = ''; drawHand(); try { clearSlope(); } catch (e) { console.warn('slope', e); }
    const mp = add2(handP, perp, 1.6, dir, -1.2); mom.x = mom.tx = mp[0]; mom.z = mom.tz = mp[1];
    later(0.8, () => { setGates({ N: true }); SFX.door(); for (const p of RG) if (!p.mak) p.m.visible = true; cmd('문지기 군사', '문을 열어라! 돌아온다!', 3); });
    later(2.4, () => { for (const p of RG) if (!p.mak) { p.state = 'in'; } });
    later(5.6, () => say('하나… 둘… 셋… — 비탈을 올라오는 사람을 센다', 'ct', 3.4));
    later(9.4, () => { S.frozen = false; st.cineK = null; st.ph = 'hand'; say('들어오는 사람마다 주먹밥 하나 — 문 안 노란 고리에 선다', 'hd', 3.4); }); }
  function give(p, byMom) { p.state = 'rest'; p.given = true; const r = add2(restC, perp, ((p.i % 4) - 1.5) * 1.3, dir, -1.4 - Math.floor(p.i / 4) * 1.2); p.tx = r[0]; p.tz = r[1]; p.speed = p.mak ? 1.2 : 1.8;
    if (byMom) { st.momGave++; ppl.talk(mom, '자, 하나 드세요.', 1.8); } else { st.given++; val('hands', 1, '주먹밥을 건넸다', true); hud(); SFX.good(); }
    ppl.talk(p, p.mak ? '…고마워. 따뜻하다. (다리를 절며)' : ['고맙다, 꼬마야.', '…살았다. 고맙다.', '따뜻하구나.', '고마워.'][p.i % 4], 2.6);
    if (RG.every((q) => q.given)) later(3, endGate); }
  function endGate() { if (st.ph !== 'hand') return; st.ph = 'count'; S.frozen = true; st.cineK = 'count'; setGates({ N: false }); SFX.door();
    const left = Math.max(0, NB - st.back);
    later(1.4, () => cmd('문지기 군사', `문을 닫는다! …들어온 사람 ${st.back}.`, 3.4));
    if (K.mak === 'hurt2') later(4.6, () => say('마지막으로 들것 하나가 들어왔다 — 크게 다친 젊은 군사라고 했다', 'h2', 3.6));
    later(K.mak === 'hurt2' ? 8.6 : 5, () => { say(left ? `바구니에 주먹밥 ${left}개가 남았다 — ${c.gentle ? '아직 들어오지 않은 사람들 몫' : '돌아오지 않은 사람들 몫'}이었다` : '바구니가 비었다', 'lf', 4); ppl.talk(mom, left ? '……남은 건 군막에 두고 가자.' : '다 나눴구나.', 3); });
    later(K.mak === 'hurt2' ? 13 : 9.6, finish); }

  /* ───── 다 같이 앉기 ───── */
  function seatAll(p0) { const sp = (p, a, b) => { const q = add2(p0, toS, a, toC, b); p.x = p.tx = q[0]; p.z = p.tz = q[1]; p.pose = 'sit'; p.look = 'me'; }; sp(mom, 1.0, 0.2); sp(halmi, 0.1, 1.1); sp(bro, -0.7, 0.7); st.bro = 'sit';
    S.px = p0[0] - toS[0] * 0.4 - toC[0] * 0.7; S.pz = p0[1] - toS[1] * 0.4 - toC[1] * 0.7; S.pdir2 = Math.atan2(p0[0] - S.px, p0[1] - S.pz);
    const bq = add2(p0, toS, 0.1, toC, 0.35), b = ART.nh_bowl ? art('nh_bowl') : grp(cyl(0.16, 0.1, 0.12, 0x6a5a48), cyl(0.15, 0.15, 0.03, KD === 'horse' ? 0xc8a878 : 0xd8d0b8, 0.1)); b.scale.multiplyScalar(ART.nh_bowl ? 2.6 : 1.3); b.position.set(bq[0], H(bq[0], bq[1]) + 0.08, bq[1]); scene.add(b); st.eatBowl = bq; }

  /* ───── 할 일 ───── */
  const near = (p, r = 2.4) => dd(me2(), p) < r, nd = () => Object.keys(st.deliv).length;
  const nextE = () => ELD.filter((e) => !st.deliv[e.i]).sort((a, b) => dd(a.pd, me2()) - dd(b.pd, me2()))[0];
  const nextD = () => DRIFT.map((q, i) => ({ q, i })).filter((d) => !(st.dUsed || {})[d.i]).sort((a, b) => dd(a.q, me2()) - dd(b.q, me2()))[0];
  const waiting = () => RG.find((p) => p.state === 'wait');
  ch.tasks = () => { const ph = st.ph, L = [];
    const T = (id, t, req, done, atF, how, tag, o = {}) => L.push({ id, t, req, done, at: atF, how, tag, ...o });
    if (KD === 'half') {
      T('queue', '곳간 앞 줄 — 반 그릇을 받는다', true, () => !['intro', 'queue'].includes(st.ph), () => (st.ph === 'queue' ? qSlot(Math.max(0, st.slot)) : null), () => (st.slot === 0 ? '맨 앞 — 노란 고리에 가만히 서기' : `줄이 움직이면 한 걸음씩 — 앞에 ${st.slot}명`), () => (st.slot === 0 ? '🥣 반 그릇' : `🍚 앞에 ${st.slot}명`), { wait: ph === 'intro' });
      T('home', '골목 피란 방으로 — 천천히', true, () => !['intro', 'queue', 'home'].includes(st.ph), () => (st.ph === 'home' ? home : null), '어머니가 기다린다 — 노란 고리', '🏠 우리 방', { wait: !['home'].includes(ph) && ['intro', 'queue'].includes(ph) });
      T('snow', '깨끗한 눈을 떠 와 솥에 — 세 번', true, () => st.scoop >= 3, () => (st.ph !== 'snow' ? null : st.carry === 'snow' ? homePot : (nextD() || {}).q), () => (st.carry === 'snow' ? '작은 솥(파란 고리)에 붓는다' : '눈 더미(파란 고리)에 가만히 서서 뜬다'), () => (st.carry === 'snow' ? '🍲 작은 솥' : '❄ 깨끗한 눈'), { n: () => [st.scoop, 3], wait: ['intro', 'queue', 'home', 'talk'].includes(ph) });
      T('pick', '누구 그릇에 더 담을까', true, () => !!st.pick, () => null, '', '', { wait: true }); }
    if (KD === 'horse') {
      T('walk', '곳간 앞 가마솥으로', true, () => !['intro', 'walk'].includes(st.ph), () => (st.ph === 'walk' ? potPad : null), '노란 고리 — 고기 죽 냄새가 난다', '🍲 가마솥', { wait: ph === 'intro' });
      const e = nextE();
      T('bowls', '어르신들께 한 그릇씩 — 식기 전에', true, () => nd() >= 3, () => (st.ph !== 'bowls' ? null : st.carry ? e.pd : potPad), () => (st.carry ? `${elders[e.i].name}(주황 고리)께 — 식기까지 ${Math.ceil(st.bowlHeat * 30)}초` : '가마솥 곁 노란 고리에서 한 그릇 받기'), () => (st.carry ? `🥣 ${elders[e.i].name}` : '🍲 가마솥'), { n: () => [nd(), 3], wait: ['intro', 'walk', 'ask'].includes(ph) });
      if (ph === 'grace') T('e4', '남은 한 분께도', false, () => nd() >= 4, () => (st.ph === 'grace' && e ? (st.carry ? e.pd : potPad) : null), () => (st.carry ? '주황 고리로' : '가마솥에서 한 그릇 더'), () => (st.carry ? `🥣 ${e ? elders[e.i].name : ''}` : '🍲 가마솥'));
      T('ours', '우리 식구 몫 — 식구 곁으로', true, () => ['eat', 'end'].includes(st.ph), () => (st.ph === 'ours' ? (st.carry === 'ours' ? eatH : potPad) : null), () => (st.carry === 'ours' ? '화로 곁 노란 고리 — 어머니 · 할머니 · 순돌이' : '가마솥 곁 노란 고리에서 받기'), () => (st.carry === 'ours' ? '🏠 식구 곁' : '🍲 우리 몫'), { wait: !['ours', 'eat', 'end'].includes(ph) }); }
    if (KD === 'raid') {
      T('balls', '주먹밥 열둘을 뭉친다 — 막대가 차면 꾹, 꾹!', true, () => !['intro', 'balls'].includes(st.ph), () => (st.ph === 'balls' ? matPad : null), () => (st.onMat ? `막대가 끝까지 차면 「🍙 꾹!」 — ${Math.ceil(Math.max(0, BALLT - st.ballT))}초` : '멍석 노란 고리에 선다'), '🍙 멍석', { n: () => [tot(), NB], wait: ph === 'intro' });
      T('carry', '바구니를 북문 안으로', true, () => !['intro', 'balls', 'carry'].includes(st.ph), () => (st.ph === 'carry' ? handPad : null), '순돌이와 함께 — 문 안 노란 고리', '🧺 북문 안', { wait: ['intro', 'balls'].includes(ph) });
      T('hand', '들어오는 사람마다 주먹밥 하나', true, () => ['count', 'end'].includes(st.ph), () => (st.ph === 'hand' ? handPad : null), () => (waiting() ? '노란 고리에 가만히 서서 건넨다' : '문 안 노란 고리 — 올라오는 사람을 기다린다'), () => `🍙 ${st.given + st.momGave}/${RG.length}`, { wait: !['hand', 'count', 'end'].includes(ph) }); }
    return L; };
  ch.job = () => { const ph = st.ph;
    if (KD === 'half') {
      if (ph === 'queue' && st.slot === 0 && near(qSlot(0), 1.9)) return { key: 'half', label: '🥣 반 그릇을 받는다', need: 0.8, fn: getHalf };
      if (ph === 'home' && near(home, 2.4)) return { key: 'home', label: '🏠 어머니께 드린다', need: 0.6, fn: atHome };
      if (ph === 'snow') { if (st.carry === 'snow' && near(homePot, 2.2)) return { key: 'pour' + st.scoop, label: '🍲 솥에 붓는다', need: 0.5, fn: pour };
        if (!st.carry) for (const d of DRIFT.map((q, i) => ({ q, i }))) if (!(st.dUsed || {})[d.i] && near(d.q, 2.2)) return { key: 'sc' + d.i, label: '❄ 깨끗한 눈을 뜬다', need: 0.9, fn: () => { st.dUsed = { ...(st.dUsed || {}), [d.i]: 1 }; scoop(d.i); } }; } }
    if (KD === 'horse') {
      if (ph === 'walk' && near(potPad, 2.4)) return { key: 'pot', label: '🍲 가마솥 곁에 선다', need: 0.6, fn: atPot };
      if (ph === 'bowls' || ph === 'grace') { if (!st.carry && near(potPad, 2.2)) return { key: 'tb' + nd(), label: '🥣 한 그릇 받는다', need: 0.7, fn: takeBowl };
        if (st.carry === 'bowl') for (const e of ELD) if (!st.deliv[e.i] && near(e.pd, 2.2)) return { key: 'dv' + e.i, label: `🥣 ${elders[e.i].name}께 드린다`, need: 0.6, fn: () => deliver(e) }; }
      if (ph === 'ours') { if (!st.carry && near(potPad, 2.2)) return { key: 'our', label: '🥣 우리 식구 몫을 받는다', need: 0.7, fn: () => { st.carry = 'ours'; drawHand(); SFX.page(); ppl.talk(kw[1], '넷이니 넉넉히 담았다.', 2.2); } };
        if (st.carry === 'ours' && near(eatH, 2.4)) return { key: 'eat', label: '🏠 식구 곁에 앉는다', need: 0.6, fn: eatHorse }; } }
    if (KD === 'raid') {
      if (ph === 'carry' && near(handPad, 2.4)) return { key: 'gate', label: '🧺 바구니를 내려놓는다', need: 0.7, fn: atGate };
      if (ph === 'hand') { const w = waiting(); if (w && near(handPad, 2.4)) return { key: 'give' + w.i, label: '🍙 주먹밥을 건넨다', need: 0.45, fn: () => give(w, false) }; } }
    return null; };
  ch.speedK = () => (st.carry === 'bowl' || st.carry === 'ours' || st.carry === 'half' ? 0.62 : st.carry === 'basket' ? 0.75 : 1);
  ch.block = (x, z) => KD === 'raid' && wallD(x, z) > -2.2;

  /* ───── 도움 ───── */
  ch.assist = (lv) => { const ph = st.ph;
    if (lv === 1) { ppl.talk(mom, { queue: '분이야, 줄이 움직였다. 앞으로!', home: '분이야, 이리 가져오너라.', snow: '분이야, 눈을 떠 오너라.', walk: '가마솥으로 가자.', bowls: '분이야, 어르신들이 기다리신다.', grace: '분이야, 한 분 남았다.', ours: '분이야, 우리 몫을 받아 오너라.', balls: '분이야, 막대가 다 차면 꾹!', carry: '북문으로 가자, 분이야.', hand: '분이야, 군사들이 들어온다!' }[ph] || '분이야…', 3); return; }
    st.help++; S.tags.f35Help = st.help;
    if (ph === 'queue') { const q = qSlot(Math.max(0, st.slot)); S.px = q[0]; S.pz = q[1]; say('뒷사람이 등을 밀어 주었다', 'a1' + st.help, 2.2); if (st.slot === 0) getHalf(); return; }
    if (ph === 'home') { S.px = home[0]; S.pz = home[1]; atHome(); return; }
    if (ph === 'snow') { st.carry = ''; drawHand(); st.scoop = Math.max(st.scoop, 2); say('어머니가 대신 눈을 떠 왔다', 'a3', 2.4); val('fam', { mom: -2 }, '어머니가 대신 했다', true); pour(); return; }
    if (ph === 'walk') { S.px = potPad[0]; S.pz = potPad[1]; atPot(); return; }
    if (ph === 'bowls' || ph === 'grace') { for (const e of ELD) if (!st.deliv[e.i] && nd() < 3) st.deliv[e.i] = 1; st.carry = ''; drawHand(); say('부엌 아낙들이 남은 그릇을 날랐다', 'a4', 2.6); ourCall(); return; }
    if (ph === 'ours') { st.carry = 'ours'; S.px = eatH[0]; S.pz = eatH[1]; eatHorse(); return; }
    if (ph === 'carry') { S.px = handPad[0]; S.pz = handPad[1]; say('어머니가 손을 끌어 북문으로 데려갔다', 'a5', 2.4); atGate(); return; }
    if (ph === 'hand') { const w = waiting(); if (w) give(w, true); } };

  /* ───── 매 순간 ───── */
  function gauge(on) { const g = document.getElementById('gauge'); if (g) { g.style.display = on ? 'block' : 'none'; if (!on) g.className = 'gauge'; } }
  let hudT = 0;
  ch.update = (dt) => { st.t += dt; const ph = st.ph, V = S.v;
    /* 순돌이: 손을 잡고 따라온다(horse 에서는 어머니 곁) */
    if (st.bro === 'hold') { const a = (S.pdir2 || 0) + Math.PI; bro.tx = S.px + Math.sin(a) * 0.8 + Math.cos(a) * 0.5; bro.tz = S.pz + Math.cos(a) * 0.8 - Math.sin(a) * 0.5; }
    if (st.bro === 'mom') { bro.tx = mom.x - 0.7; bro.tz = mom.z + 0.4; bro.speed = 3; }
    /* half 줄 */
    if (KD === 'half') { for (const p of queue) { if (p.slot >= 0) { const q = qSlot(p.slot); p.tx = q[0]; p.tz = q[1]; } if (p.leave && p.m.visible && dd([p.x, p.z], [p.tx, p.tz]) < 0.6) p.m.visible = false; }
      if (ph === 'queue' && st.slot > 0) { st.qT += dt; if (st.qT >= 4.2) { st.qT = 0; qStep(); } }
      if (ph === 'home' || ph === 'snow') { mom.look = 'me'; } }
    /* horse 그릇 식기 */
    if (st.carry === 'bowl') st.bowlHeat = Math.max(0, st.bowlHeat - dt / 30);
    if (ph === 'grace' && S.cht > st.graceT && !st.carry) ourCall();
    /* raid 박자 */
    if (ph === 'balls') { st.ballT += dt; st.onMat = near(matPad, 2.2) && !S.moving; if (st.onMat) st.beatT += dt; else st.beatT = 0;
      hb.style.display = st.onMat ? 'block' : 'none'; hb.style.background = st.onMat && beatP() >= 0.72 ? 'rgba(46,140,70,.95)' : 'rgba(150,90,40,.92)';
      if (Math.floor(st.ballT / 4) !== Math.floor((st.ballT - dt) / 4) && tot() < NB - 1) { st.team++; drawBalls(); }
      if (st.ballT > 10 && !st.broBall && tot() < NB - 1) { st.broBall = 1; st.team++; drawBalls(); ppl.talk(bro, '나도! 이것 봐, 꼬마 주먹밥!', 2.6); }
      if (st.ballT > 19 && !st.horn) { st.horn = 1; SFX.horn(); say('멀리 북문 밖에서 뿔피리 소리 — 무슨 일일까', 'hn', 3); later(2.6, () => ppl.talk(mom, '……손 멈추지 마라.', 2.4)); }
      const g = document.getElementById('gauge'); if (g) { const p = st.onMat ? beatP() : 0; g.querySelector('.lt').textContent = `🍙 주먹밥 ${tot()}/${NB} — 분이가 뭉친 것 ${st.balls}`; g.querySelector('i').style.width = p * 100 + '%'; g.querySelector('.fl').textContent = st.onMat ? (p >= 0.72 ? '지금! 꾹!' : '꼭꼭 뭉치는 중…') + (st.kk ? ' (한 번 더)' : '') + ` · ${Math.ceil(Math.max(0, BALLT - st.ballT))}초` : '멍석 노란 고리에 선다'; g.className = 'gauge' + (st.onMat && p >= 0.72 ? ' ok' : ''); }
      if (st.ballT >= BALLT) ballsDone(); }
    if (KD === 'raid' && (ph === 'carry' || ph === 'hand' || ph === 'slope')) { const mp = ph === 'carry' ? [S.px + toS[0] * 1.4, S.pz + toS[1] * 1.4] : add2(handP, perp, 1.6, dir, -1.2); mom.tx = mp[0]; mom.tz = mp[1]; mom.speed = 3; }
    /* 돌아오는 군사들 */
    for (const p of RG) { if (p.state === 'in') { const tgt = projD(p.x, p.z) > 1.5 ? at(0.5, p.lat * 0.15) : handP; p.tx = tgt[0]; p.tz = tgt[1]; if (dd([p.x, p.z], handP) < 0.7) { p.state = 'wait'; p.waitT = 0; st.arrived++; } }
      if (p.state === 'wait') { p.waitT += dt; if (p.waitT > 6 && ph === 'hand') give(p, true); }
      if (p.state === 'out' || p.state === 'in') { const qn = RG.filter((q) => q.state === 'wait').length; if (qn && p.state === 'in' && projD(p.x, p.z) < 0 && dd([p.x, p.z], handP) < 2.6) { p.tx = p.x; p.tz = p.z; } } }
    if (mak && ph === 'hand' && !mak.m.visible && RG.filter((q) => !q.mak).every((q) => q.given)) { { const s0 = at(24, 0.6); mak.x = s0[0]; mak.z = s0[1]; } mak.speed = 1.6; mak.m.visible = true; mak.state = 'in'; say('한참 뒤 — 다리를 저는 젊은 군사 하나가 비탈을 올라온다', 'mk', 3.4); }
    if (ph === 'hand') for (const p of RG) if (p.state === 'wait' && p.waitT < dt * 1.5) SFX.tick();
    /* 김 */
    for (let i = puffs.length - 1; i >= 0; i--) { const q = puffs[i]; q.t += dt; const k = q.t / q.life; q.sp.position.y += dt * q.rise; const s = q.s * (1 + k * 1.6); q.sp.scale.set(s, s, 1); q.sp.material.opacity = q.op * (1 - k); if (k >= 1) { scene.remove(q.sp); puffs.splice(i, 1); } }
    if (Math.floor(S.t * 4) !== Math.floor((S.t - dt) * 4)) for (const s of steamAt) puff(s[0] + (Math.random() - 0.5) * 0.6, H(s[0], s[1]) + 1.2, s[1] + (Math.random() - 0.5) * 0.6, KD === 'horse' ? 1.3 : 0.9, KD === 'horse' ? 0.62 : 0.5, 3, 1.3);
    if (ph === 'eat' && st.eatBowl && Math.floor(S.t * 2.5) !== Math.floor((S.t - dt) * 2.5)) puff(st.eatBowl[0] + (Math.random() - 0.5) * 0.2, H(st.eatBowl[0], st.eatBowl[1]) + 0.35, st.eatBowl[1] + (Math.random() - 0.5) * 0.2, 0.55, 0.7, 2.2, 0.6);
    if (KD === 'half' && st.scoop > 0 && Math.floor(S.t * 2) !== Math.floor((S.t - dt) * 2)) puff(homePot[0], H(homePot[0], homePot[1]) + 0.8, homePot[1], 0.4 + st.scoop * 0.15, 0.45, 2.2, 0.8);
    if (['bowl', 'ours', 'half'].includes(st.carry) && (st.carry !== 'bowl' || st.bowlHeat > 0) && Math.floor(S.t * 2.5) !== Math.floor((S.t - dt) * 2.5)) puff(S.px, H(S.px, S.pz) + 1.4, S.pz, 0.42, st.carry === 'half' ? 0.25 : 0.5, 1.5, 0.9);
    if (ph === 'eat' && Math.floor(S.t * 2) !== Math.floor((S.t - dt) * 2)) { const p0 = KD === 'horse' ? eatH : home; puff(p0[0], H(p0[0], p0[1]) + 0.6, p0[1], 0.5, 0.5, 2, 0.7); }
    /* 추위 */
    if (!S.frozen && ph !== 'end') { const warm = KD === 'horse' ? (dd(me2(), eatH) < 4 || dd(me2(), KP) < 4 ? 1 : 0) : KD === 'raid' ? (dd(me2(), matP) < 3.5 ? 0.4 : 0) : (dd(me2(), homePot) < 3 ? 0.5 : 0); V.cold = clamp((V.cold || 30) + (0.08 - warm * 0.3) * dt, 0, 100); }
    /* 패드 */
    const show = { slot: ph === 'queue', home: ph === 'home', hpot: ph === 'snow' && st.carry === 'snow', pot: (ph === 'walk' || ((ph === 'bowls' || ph === 'grace') && !st.carry) || (ph === 'ours' && !st.carry)), eat: ph === 'ours' && st.carry === 'ours', mat: ph === 'balls' && !st.onMat, hand: ph === 'carry' || (ph === 'hand') };
    for (const k in show) pads[k].m.visible = !!show[k];
    DRIFT.forEach((q, i) => { pads['dr' + i].m.visible = ph === 'snow' && !st.carry && !(st.dUsed || {})[i]; });
    ELD.forEach((e) => { pads['e' + e.i].m.visible = (ph === 'bowls' || ph === 'grace') && st.carry === 'bowl' && !st.deliv[e.i]; });
    hudT -= dt; if (hudT <= 0) { hudT = 0.3; hud(); } };
  ch.timeK = () => (st.ph === 'balls' ? Math.max(0, 1 - st.ballT / BALLT) : 1);
  ch.cine = () => { const K0 = st.cineK, y = (p, h) => H(p[0], p[1]) + h;
    if (K0 === 'intro') { if (KD === 'raid') { const p = add2(matP, perp, 3.4, dir, -4.6); return { pos: [p[0], y(p, 2.8), p[1]], look: [matP[0], y(matP, 0.8), matP[1]], fov: 46 }; } const p = add2(home, toC, 4.6, toS, 2.2); return { pos: [p[0], y(p, 2.2), p[1]], look: [home[0], y(home, 1.0), home[1]], fov: 46 }; }
    if (K0 === 'home') { const p = add2(home, toC, 3.6, toS, -2.4); return { pos: [p[0], y(p, 2.0), p[1]], look: [home[0] + toC[0] * 0.3, y(home, 0.7), home[1] + toC[1] * 0.3], fov: 44 }; }
    if (K0 === 'pot') { const p = add2(KP, [1, 0], -3.4, [0, 1], -5); return { pos: [p[0], y(p, 2.6), p[1]], look: [KP[0], y(KP, 1.1), KP[1]], fov: 46 }; }
    if (K0 === 'eatH') { const p = add2(eatH, toC, -3.4, toS, 1.4); return { pos: [p[0], y(p, 2.3), p[1]], look: [eatH[0] + toC[0] * 0.3, y(eatH, 0.6), eatH[1] + toC[1] * 0.3], fov: 44 }; }
    if (K0 === 'slope') { const p = at(2, 0), q = at(24, 1); return { pos: [p[0], gY + WALL_H + 7, p[1]], look: [q[0], H(q[0], q[1]) + 1, q[1]], fov: 52 }; }
    if (K0 === 'count') { const p = at(-16, 7), q = at(-5, 0); return { pos: [p[0], y(p, 4), p[1]], look: [q[0], y(q, 1.2), q[1]], fov: 48 }; }
    return null; };
  ch.tags = (put) => { const ph = st.ph, y = (p, h) => H(p[0], p[1]) + h;
    if (KD === 'half' && ph === 'queue') put(table[0], y(table, 2.6), table[1], '🥣 반 그릇 배급', 'good');
    if (KD === 'half' && ph === 'snow') { DRIFT.forEach((q, i) => { if (!(st.dUsed || {})[i] && !st.carry) put(q[0], y(q, 1.8), q[1], '❄ 깨끗한 눈'); }); put(homePot[0], y(homePot, 1.8), homePot[1], `🍲 작은 솥 ${st.scoop}/3`, st.carry === 'snow' ? 'good' : ''); }
    if (KD === 'horse') { const SB = PLACES.stable; if (['walk', 'intro'].includes(ph) && dd(me2(), [SB.x, SB.z]) < 70) put(SB.x, y([SB.x, SB.z], 5), SB.z, '🐴 마구간 — 조용하다'); if (ph === 'bowls' || ph === 'grace') for (const e of ELD) if (dd(me2(), e.at) < 40) put(e.at[0], y(e.at, 1.8), e.at[1], st.deliv[e.i] ? `✅ ${elders[e.i].name}` : `🥣 ${elders[e.i].name}`, st.deliv[e.i] ? 'good' : ''); }
    if (st.carry === 'bowl') { const h = Math.ceil(st.bowlHeat * 5); put(S.px, y(me2(), 2.1), S.pz, h > 0 ? `🥣 따뜻한 죽 ${'▮'.repeat(h)}${'▯'.repeat(5 - h)}` : '🥣 식었다…', h <= 1 ? 'hot' : 'good'); }
    if (KD === 'raid') { if (ph === 'slope' || ph === 'hand') { const vis = RG.filter((p) => p.m.visible && p.state === 'in' && projD(p.x, p.z) > 2); if (vis.length) { const q = vis.reduce((a, p) => [a[0] + p.x / vis.length, a[1] + p.z / vis.length], [0, 0]); put(q[0], y(q, 3), q[1], `🛡 올라오는 사람 ${vis.length}`); } }
      if (ph === 'hand') { const w = waiting(); if (w) put(w.x, y([w.x, w.z], 2.2), w.z, '🍙 하나!', 'hot'); put(handPad[0], y(handPad, 2.6), handPad[1], `🍙 ${st.given + st.momGave}/${RG.length}`, 'good'); }
      if (ph === 'count') { const q = at(-6, 0); put(q[0], y(q, 2.8), q[1], `🛡 들어온 사람 ${st.back}`, 'hot'); } } };
  ch.mini = (g, k, X, Z) => { const dot = (p, col, r = 5) => { g.fillStyle = col; g.beginPath(); g.arc(X(p[0]), Z(p[1]), r, 0, 6.28); g.fill(); };
    if (KD === 'half') { if (st.ph === 'queue') dot(qSlot(Math.max(0, st.slot)), '#e8a020'); dot(home, '#e8a020', 4); }
    if (KD === 'horse') { dot(KP, '#8a6440'); for (const e of ELD) dot(e.at, st.deliv[e.i] ? '#5ab05a' : '#f08a30', 4); }
    if (KD === 'raid') { dot(matP, '#e8a020', 4); dot(handPad, '#e8a020', 4); for (const p of RG) if (p.m.visible) dot([p.x, p.z], '#3a3a50', 3); } };
  /* 채우기 3: 북소리 아래 주먹밥 — 군사들이 돌아오기 전에(보이기만 하는 시계) · 비탈을 올라오는 맨 앞 사람까지 N걸음 */
  c.clock({ id: 'balls', show: true, total: BALLT, left: () => (st.ph === 'balls' ? Math.max(0.01, BALLT - st.ballT) : null), label: '🍙 군사들이 돌아오기 전에', who: '어머니', hurry: '분아, 곧 문이 열린다 — 꾹, 꾹!' });
  const comer = () => { if (st.ph !== 'hand' || typeof RG === 'undefined') return null; let b = null, bd = 1e9; for (const p of RG) { if (p.given || p.state !== 'in') continue; const d = Math.hypot(p.x - S.px, p.z - S.pz); if (d < bd) { bd = d; b = p; } } return b ? { p: b, d: bd } : null; };
  c.approach({ label: '올라오는 맨 앞 사람', icon: '🚶', d: () => { const q = comer(); return q ? q.d : null; }, x: () => { const q = comer(); return q ? q.p.x : S.px; }, z: () => { const q = comer(); return q ? q.p.z : S.pz; }, hot: 5 });
  ch.bot = { kd: KD, slot: () => qSlot(Math.max(0, st.slot)), slotN: () => st.slot, home: () => home, hpot: () => homePot, drift: () => { const d = nextD(); return d ? d.q : null; }, carry: () => st.carry, pot: () => potPad, eat: () => eatH,
    nextE: () => { const e = nextE(); return e ? e.pd : null; }, mat: () => matPad, hand: () => handPad, beat: () => beatP(), onMat: () => st.onMat, press: () => press(), waiting: () => !!waiting() };

  /* ───── 끝 ───── */
  function finish() {
    if (st.done) return; st.done = true; st.ph = 'end'; S.frozen = false; S.tension = 0; gauge(false); hb.style.display = 'none';
    const B = S.v.fam || {};
    S.tags.f35 = { kd: KD, pick: st.pick, scoop: st.scoop, deliv: nd(), warm: Object.values(st.deliv).filter((v) => v === 2).length, balls: st.balls, team: st.team, given: st.given, momGave: st.momGave, back: st.back, help: st.help };
    const kTxt = { half: '배급을 반으로 — 임금님 수라도 반으로', horse: '말을 잡아 군사와 백성을 먹였다', raid: '북문을 열고 기습했다' }[KD];
    const PK = { bro: '건더기는 순돌이에게', halmi: '건더기는 할머니께', share: '넷이 똑같이' };
    const mTxt = KD === 'half' ? `반 그릇에 눈 녹인 물을 부어 끓였다 · ${PK[st.pick] || '넷이 똑같이'}` : KD === 'horse' ? `고기가 든 죽 — 어르신 ${nd()}분께 먼저 날랐다 · 「묻지 말고 먹자」` : `주먹밥 열둘(분이가 뭉친 것 ${st.balls})을 북문으로 — 돌아온 ${st.back}명에게 하나씩${st.given ? `(분이가 건넨 것 ${st.given})` : ''}`;
    S.tags.kline = { ...(S.tags.kline || {}), f35: [kTxt, mTxt] };
    S.tags.diary = { ...(S.tags.diary || {}), f35: `서른닷새째 — ${({ half: '배급이 반 그릇이 되었다', horse: '저녁에 곳간 앞 가마솥에 고기가 든 죽을 쑤었다', raid: '북문 군사들이 기습하러 나갔다' })[KD]}. ${mTxt}.` };
    const left = Math.max(0, NB - st.back);
    const head = KD === 'half' ? ({ bro: '반 그릇 — 건더기는 순돌이에게', halmi: '반 그릇 — 건더기는 할머니께', share: '반 그릇을 넷이 똑같이' })[st.pick] || '반 그릇을 넷이' : KD === 'horse' ? '묻지 말고 고맙게 — 고기 죽' : `주먹밥 열둘 · 돌아온 사람 ${st.back}`;
    const marks = KD === 'half' ? [{ t: '반 그릇을 받아 왔다', ok: true }, { t: `눈을 떠 온 번 ${Math.min(3, st.scoop)}/3`, ok: !st.help }, { t: PK[st.pick] || '넷이 똑같이', ok: true }]
      : KD === 'horse' ? [{ t: `어르신께 나른 그릇 ${nd()}/4`, ok: nd() >= 3 && !st.help }, { t: `따뜻하게 닿은 그릇 ${S.tags.f35.warm}`, ok: S.tags.f35.warm >= 3 }, { t: '식구와 둘러앉았다', ok: true }]
        : [{ t: `내가 뭉친 주먹밥 ${st.balls}/${NB}`, ok: st.balls >= 6 }, { t: `내가 건넨 주먹밥 ${st.given}/${RG.length}`, ok: st.given >= RG.length - 1 }, { t: left ? `남은 주먹밥 ${left}` : '바구니가 비었다', ok: !left }];
    const lines = [`${({ half: '곳간지기', horse: '군관', raid: '군관' })[KD]} — 「명령이 내려왔다. ${({ half: '오늘부터 배급은 반 그릇. 임금님 수라도 반으로', horse: '곳간 앞 가마솥에 고기가 든 죽을 쑨다', raid: '북문 군사들이 나간다. 아낙과 아이들은 주먹밥을 뭉쳐라' })[KD]}.」`];
    if (KD === 'half') lines.push('곳간 앞 줄은 조용했다. 순돌이는 배가 고파 떼도 쓰지 않았다. 반 그릇 — 숟가락이 비쳤다.', `어머니가 물을 더 붓고 끓이자고 했다. 둘레 눈 더미에서 깨끗한 눈을 ${Math.min(3, st.scoop)}번 떠다 작은 솥에 녹였다${st.help ? ' — 어머니가 거들었다' : ''}.`, `건더기(쌀알)는 — ${PK[st.pick] || '넷이 똑같이'}. ${st.pick === 'share' ? '아무도 배부르지 않았지만 넷이 같이 먹었다.' : '분이는 국물만 먹었다.'}`);
    if (KD === 'horse') lines.push('저녁 — 마구간에서 말 울음소리가 들리지 않았다.', `부엌 아낙의 부탁으로 줄에 못 서는 어르신 ${nd()}분께 한 그릇씩 날랐다${S.tags.f35.warm ? ` (따뜻하게 닿은 그릇 ${S.tags.f35.warm})` : ''}.`, '순돌이가 「무슨 고기야?」 하고 물었다. 어머니는 「묻지 말고 고맙게 먹자」 하고만 했다.');
    if (KD === 'raid') lines.push(`북문에서 북소리가 났다. 북문 안 멍석에서 아낙들과 주먹밥을 뭉쳤다 — 나간 사람 수만큼 열둘. 분이가 ${st.balls}개를 뭉쳤다. 멀리 뿔피리 소리가 났다.`, `문이 열리고 군사들이 비탈을 올라왔다. 들어오는 사람마다 하나씩 — ${st.back}명.${mak ? ' 맨 마지막에 다리를 저는 젊은 군사(막동이)가 들어왔다.' : K.mak === 'hurt2' ? ' 마지막으로 들것 하나가 들어왔다.' : ''}`, left ? `바구니에 주먹밥 ${left}개가 남았다 — ${c.gentle ? '아직 들어오지 않은 사람들 몫' : '돌아오지 않은 사람들 몫'}이었다.` : '바구니가 비었다.');
    endChapter({ head, v0, t0, marks, lines,
      quotes: [['어머니', KD === 'half' ? '내일은 내일 걱정하자.' : KD === 'horse' ? '…묻지 말고 고맙게 먹자.' : left ? '남은 건 군막에 두고 가자.' : '다 나눴구나.'], ['순돌이', KD === 'half' ? (st.pick === 'bro' ? '누나도 먹어.' : '…배고파.') : KD === 'horse' ? '고기다!' : '나도 꼬마 주먹밥 만들었어!'], ['할머니', KD === 'horse' ? '마구간이 참 조용하구나.' : st.pick === 'halmi' ? '고맙다, 분이야.' : '분이 손이 꽁꽁 얼었구나.']],
      pass: [`🏠 식구 — 어머니 ${Math.round(B.mom || 0)} · 순돌이 ${Math.round(B.bro || 0)} · 할머니 ${Math.round(B.halmi || 0)}`, `🍚 배 ${Math.round(S.v.belly || 0)} · 🤲 일손 ${Math.round(S.v.hands || 0)}`, '⏩ 마흔이틀째 — 포성의 낮'],
      hist: '<b>진짜 역사는</b> — 남한산성 안은 식량과 땔감, 무기가 모자랐고, 추위와 배고픔에 포위를 뚫을 가능성도 점점 사라졌다(사회 5-2 지도서 198쪽).<br><small>반 그릇 배급 · 눈을 녹여 늘린 죽 · 고기가 든 죽 · 북문 기습과 주먹밥 · 돌아온 숫자 · 분이네와 어르신들은 놀이로 꾸민 것이다(지도서에서 찾지 못했다). 임금의 명령은 ' + (S.tags.base === 'mine' ? '내가 한 임금 판' : '「역사대로」 길(놀이에서 짠 길)') + '을 따랐다.</small>' });
  }
  ch.dispose = () => { for (const [o, id] of hidT) { try { o.setVisibleAt(id, true); } catch (e) { /* 그대로 */ } } hidT.length = 0; gauge(false); S.frozen = false; S.tension = 0; me.remove(handG); hb.remove(); removeEventListener('keydown', onKey); for (const q of puffs) scene.remove(q.sp); puffs.length = 0; for (const h of fort.horses) if (h) h.visible = true; };
  return ch;
}
