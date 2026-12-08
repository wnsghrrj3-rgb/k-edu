/* 남한산성 · 병사 판 마흔이레째 「성문 앞」(큰판셋 C-6 · 임금 판 d47 「성문을 나서다」를 아래에서)
   눈 그친 아침 — 서문까지 가는 길 양쪽에 군사들이 선다. 막동이(나)는 줄을 서며 아직 곁에 있는 동무(S.tags.away 에 없는 사람)를 하나씩 찾아 곁에 선다 — 저마다 마지막 한마디 →
   내 자리에 서면 푸른 옷의 임금이 행궁에서 걸어 나와 길을 지나간다 → 서문 앞에서 뒤를 돌아본다(한순간 막동이를 본다) → 성문이 열리고 임금이 성 밖으로.
   K: 늦은 문(K.d45 'hold') · 무너진 성벽(K.wallDown) — 첫 장면에 무너진 성벽 · 눈 · 듬성한 줄 / 이른 문(K.early) — 말로만(「싸워 보지도 않고…」).
   S.tags.meFled(서른여드레째 같이 넘었다): 성 밖 눈 덮인 등성이 — 돌쇠와 둘이 올라 멀리 서문이 열리는 것을 본다. 「우리… 저기 있었어야 했나」.
   넘기는 값: kline.s47 · diary.s47 · frLine(곁에 선 동무) · away(성 밖이면 강 포수 · 석이 형은 곁에 없다) · s47Help. 한 줄 가운데 슬래시 두 개 주석 금지. */
export default function s47(c) {
  const { S, THREE, scene, say, cmd, pad, pads, ppl, me, SFX, GATES, PLACES, TENTS, later, endChapter, H, fort, ART, art, artInst, glow, ringAt, setGates, path, avg } = c;
  const clone = (v) => JSON.parse(JSON.stringify(v)), v0 = clone(S.v), t0 = clone(S.tags), Tg = S.tags, K = c.K || {};
  const jo = (w, a, b) => { const k = w.charCodeAt(w.length - 1) - 0xac00; return w + (k >= 0 && k < 11172 && k % 28 ? b : a); };
  const NUM = ['', '하나', '둘', '셋'];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dist = (a, b, x, z) => Math.hypot(a - x, b - z);
  const fled = !!Tg.meFled, early = !!K.early, late = !early && K.d45 === 'hold';
  /* 함께 나서는 사람(놀이 숫자 — 임금 판 끝 셈을 K 로 다시 센다) */
  const gone = ((K.d38 && K.d38.let) || 0) * 3 + (K.d35 === 'raid' ? Math.round((1 - (K.raidBack || 0.6)) * 12) : 0), kk = late ? 0.6 : 1;
  const solN = Math.round(clamp((avg(S.v.mor) / 2 - gone) * kk * (early ? 0.45 : 1), 2, 50)), folkN = Math.round(clamp(S.v.folk / 2 * kk, 2, 50));
  const KEY = early ? 'early' : late ? 'late' : solN + folkN >= 72 ? 'kept' : 'forty7';
  const ch = { title: '성문 앞', place: fled ? '성 밖 눈 덮인 등성이' : '서문 앞 길', when: `마흔이레째 · ${late ? '눈 오는 아침' : '눈 그친 아침'}`, goal: fled ? '성 밖에서 — 서문이 열리는 것을 본다' : '서문 앞 길에 줄을 선다 — 동무들 곁에, 그리고 내 자리에', len: 240, idle: '' };
  const st = { ph: 'intro', t: 0, met: {}, spot: false, sK: -4, gateT: 0, climb: 0, dolUp: false, looked: false, done: false, cam: null, cut: 0 };
  ch.st = st;
  const LIGHT = {
    forty7: { sun: [0xf2ece6, 1.55], hemi: [0xe2e8f2, 1.32, 0x84909e], fog: [0xd6dce4, 90, 470], sky: [0x92a4ba, 0xe0e4ea, 0xfff0dc, [-0.6, 0.22, 0.3], 0.28], clouds: [0xe6eaee, 0.88], exp: 1.06, snow: [0.02, 0.2] },
    kept: { sun: [0xffe2b8, 2.3], hemi: [0xf2f0ea, 1.4, 0x8e96a2], fog: [0xe6e2da, 110, 560], sky: [0x7ea0c4, 0xeee6da, 0xffe2a8, [-0.62, 0.2, 0.3], 0.75], clouds: [0xffffff, 0.6], exp: 1.1, snow: [0, 0] },
    late: { sun: [0xc4c8d4, 0.85], hemi: [0xc8ced8, 1.15, 0x6a7280], fog: [0xb4bcc8, 45, 300], sky: [0x7a8494, 0xb8bec8, 0xd8dce0, [-0.3, 0.4, 0.4], 0.1], clouds: [0xc4c8ce, 1], exp: 1.02, snow: [0.55, 0.8] },
    early: { sun: [0xfff2e0, 1.9], hemi: [0xeaf0f8, 1.35, 0x8a96a6], fog: [0xdce2ea, 110, 520], sky: [0x88a4c2, 0xe8ecf0, 0xfff2dc, [-0.55, 0.25, 0.3], 0.45], clouds: [0xffffff, 0.8], exp: 1.06, snow: [0, 0] } };
  const L0 = LIGHT[KEY]; c.setLight(fled ? { ...L0, fog: [L0.fog[0], late ? 90 : 160, late ? 520 : 820] } : L0);

  /* ───── 자리: 행궁 앞 → 서문(임금 판 d47 과 같은 길) ───── */
  const P = PLACES, X = P.palace.x, Z = P.palace.z, G = GATES.W, A = G.ang, dOut = [Math.cos(A), Math.sin(A)], pp = [dOut[1], -dOut[0]];
  const at = (k, s) => [G.x + dOut[0] * k + pp[0] * s, G.z + dOut[1] * k + pp[1] * s], gIn = ringAt(A, 0.955), faceIn = Math.atan2(-dOut[0], -dOut[1]), faceOut = Math.atan2(dOut[0], dOut[1]);
  const road = path([[X - 6, Z + 22], [G.ix + 6, G.iz + 8], [G.ix, G.iz], gIn]), RL = road.L;
  const SLOT = (s, side, o) => { const [x, z, an] = road.at(s); const nx = Math.cos(an) * side, nz = -Math.sin(an) * side; return [x + nx * o, z + nz * o, Math.atan2(-nx, -nz), an]; };
  const r0 = road.at(0), r1 = road.at(1.5), bk = [(r0[0] - r1[0]) / 1.5, (r0[1] - r1[1]) / 1.5];
  const posAt = (s) => (s >= 0 ? road.at(s) : [r0[0] + bk[0] * -s, r0[1] + bk[1] * -s, r0[2]]);
  const gy = (q) => H(q[0], q[1]);
  const near = (q, r = 2.4) => q && dist(S.px, S.pz, q[0], q[1]) < r;
  const fv = (f) => (c.cam.aspect < 1 ? Math.min(68, f * 1.42) : f);

  /* ───── 무너진 성벽(무너진 쪽 · 늦은 문이면 동쪽도) ───── */
  const SIDEA = { n: -Math.PI / 2, e: 0.5, s: Math.PI / 2, w: Math.PI + 0.25 };
  const downs = [...new Set([...(Array.isArray(K.wallDown) ? K.wallDown : []), ...(late ? ['e'] : [])])].filter((k) => SIDEA[k] != null);
  for (const k of downs) { const th = SIDEA[k], q = ringAt(th, 0.965), o = ringAt(th + 0.03, 1.02), r2 = ringAt(th - 0.035, 0.95);
    fort.put('nh_rubble', q[0], q[1], th * 3, 1.3, [2.6, 1.1, 2, 0x9a948a]); fort.put('nh_rubble', o[0], o[1], th * 5, 1.1, [2.2, 0.9, 1.8, 0x8e887e]); fort.put('nh_rubble', r2[0], r2[1], th * 7, 0.9, [2, 0.8, 1.6, 0xa29c90]);
    if (ART.nh_wall_broken) { const w = ringAt(th + 0.045, 1); fort.put('nh_wall_broken', w[0], w[1], Math.atan2(Math.cos(th), Math.sin(th)), 1.02); } }
  if (late) for (const i of [0, 1, 3, 4]) fort.ruin(i);
  const ruinTh = downs.length ? SIDEA[downs[0]] : null;

  /* ───── 동무 셋: 곁에 있는 사람 / 없는 사람 ───── */
  const away = Tg.away || {}, NM = { kang: '강 포수', dol: '돌쇠', seok: '석이 형' }, IC = { kang: '🧓', dol: '🧒', seok: '🧑' };
  const FS = { kang: [0.36, -1], seok: [0.56, 1], dol: [0.75, -1] }, here = fled ? ['dol'] : ['kang', 'seok', 'dol'].filter((k) => !away[k]);
  const mySlot = SLOT(RL - 13, 1, 2.9), myPad = SLOT(RL - 13, 1, 1.9);
  const FR = {}, FP = {}, EMPTY = {};
  const reserved = [RL - 13, RL - 11.6, ...Object.values(FS).flatMap(([k]) => [RL * k, RL * k + 1.5])];

  /* ───── 사람들 ───── */
  const TALK = {
    kang: early ? '싸워 보지도 않고… 그래도 살았다. 막동아, 고개 들어라.' : '늙은 포수 평생에 이런 날은 처음이다. 막동아, 고개 들어라.',
    seok: '(말없이 주먹밥 반쪽을 내민다) …먹어. 나는 맨 끝에 먹는다.',
    dol: Tg.s38 === 'held' ? '그날 밤 붙잡아 줘서 고마워. 이번엔 문으로 같이 나가자.' : '막동아, 집에 갈 수 있대. 이번엔 문으로.' };
  const FRL = { kang: '성문 앞에서 「고개 들어라」 했다', seok: '말없이 주먹밥 반쪽을 내밀었다', dol: Tg.s38 === 'held' ? '그날 밤 남았다 — 성문 앞 곁에 섰다' : '성문 앞 곁에 섰다' };
  let sols = [], kingP = null, PROC = [], dolF = null, offc = null, ridge = null, CL = [], TR = [], small = [], hidT = [];
  const keepWear = (p) => { const U = p.m.userData; if (U.robe) U.robe.visible = false; if (ART.nh_robe_blue) p.m.add(art('nh_robe_blue')); if (U.tm && U.retint) { U.tm.shirt = 0x3a5a8a; U.tm.pants = 0x2e466c; U.retint(); } else if (U.body) U.body.material.color.set(0x3a5a8a); };
  if (!fled) {
    const clear = (q) => !TENTS.some((t) => dist(t[0], t[1], q[0], q[1]) < 3.4);
    const even = (arr, n) => (n <= 0 ? [] : Array.from({ length: Math.min(n, arr.length) }, (_, i) => arr[Math.floor((i + 0.5) * arr.length / Math.min(n, arr.length))]));
    const solSlots = []; for (let s = 8; s <= RL - 4.5; s += 2.6) for (const side of [1, -1]) { const ss = s + (side > 0 ? 0 : 1.3); if (reserved.some((r) => Math.abs(r - ss) < 1.3)) continue; const q = SLOT(ss, side, 2.9); if (clear(q)) solSlots.push(q); }
    const grpSlots = []; for (let s = 9; s <= RL - 6; s += 3.3) for (const side of [1, -1]) { const q = SLOT(s + (side > 0 ? 0 : 1.6), side, 5.3); if (clear(q)) grpSlots.push(q); }
    const SOLMAX = Math.min(solSlots.length, c.LITE ? 12 : 22), nSol = Math.round(Math.min(1, solN / 50) * SOLMAX), nGrp = Math.round(Math.min(1, folkN / 50) * grpSlots.length);
    sols = even(solSlots, nSol).map((q, i) => { const p = ppl.cast('sol', q[0], q[1], q[2], { spear: true }); p.quiet = true; if (late) { p.m.scale.x *= 0.86; if (i % 3 === 0) p.pose = 'shiver'; } return p; });
    const gs = even(grpSlots, nGrp);
    if (ART.nh_crowd) artInst(scene, 'nh_crowd', gs.map((q) => [q[0], H(q[0], q[1]) - 0.06, q[1], late ? [0.86, 1, 1] : 1, q[2]]), {}, { shadow: !c.LITE });
    else even(gs, 14).forEach((q, i) => { const p = ppl.cast(i % 2 ? 'folkw' : 'folk', q[0], q[1], q[2]); p.quiet = true; });
    for (const k of ['kang', 'seok', 'dol']) { const [f, side] = FS[k], s = RL * f, q = SLOT(s, side, 2.9);
      if (here.includes(k)) { const p = k === 'kang' ? ppl.cast('gen', q[0], q[1], q[2], { name: '강 포수', hairC: 0xcfc8bc, shirt: 0x5a4a38 }) : ppl.cast('sol', q[0], q[1], q[2], k === 'dol' ? { spear: true, name: '돌쇠', shirt: 0x7a6a50, small: 0.92 } : { spear: true, name: '석이 형', shirt: 0x6a5e48 }); p.quiet = true; p.look = 'me'; FR[k] = p; FP[k] = SLOT(s + 1.5, side, 2.5); pad('f_' + k, FP[k][0], FP[k][1], 0x8ad0ff, 1.8); }
      else { EMPTY[k] = q; fort.put('nh_bowl', q[0], q[1], 0, 1, () => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.04, 14), new THREE.MeshStandardMaterial({ color: 0x2a2420 })); m.position.y = 0.03; g.add(m); return g; }); } }
    pad('spot', myPad[0], myPad[1], 0xffcf4d, 2.0);
    offc = ppl.cast('gen', road.at(4)[0] + 2, road.at(4)[1] + 1.5, 0, { name: '초관' }); offc.quiet = true; offc.look = 'me';
    /* 임금(푸른 옷) · 최명길 · 내관 · 대신 둘 · 호위 둘 — 행궁 앞에서 기다린다 */
    kingP = ppl.cast('king', posAt(-4)[0], posAt(-4)[1], 0); keepWear(kingP); kingP.quiet = true; kingP.speed = 2;
    PROC = [kingP, ppl.cast('choi', 0, 0, 0), ppl.cast('nae', 0, 0, 0), ppl.cast('nae', 0, 0, 0, { robeC: 0x4a5a6a, name: '대신' }), ppl.cast('nae', 0, 0, 0, { robeC: 0x5a4a6a, name: '대신' }), ppl.cast('sol', 0, 0, 0, { spear: true, name: '호위 군사' }), ppl.cast('sol', 0, 0, 0, { spear: true, name: '호위 군사' })];
    PROC.forEach((p, i) => { p.quiet = true; p.speed = 2; p.gap = i === 0 ? 0 : 1.6 + Math.floor((i - 1) / 2) * 1.5; p.side = i === 0 ? 0 : i === 1 ? 0.9 : (i % 2 ? 0.8 : -0.8); const q = posAt(-4 - p.gap); p.x = p.tx = q[0] + pp[0] * p.side; p.z = p.tz = q[1] + pp[1] * p.side; p.m.visible = false; });
    S.px = road.at(5)[0]; S.pz = road.at(5)[1]; S.pdir2 = road.at(5)[2]; ch.yaw = S.pdir2 + Math.PI;
  } else {
    /* 성 밖: 서문이 보이는 눈 덮인 등성이(가장 높은 곳) — 둘이 비탈 아래에서 오른다 */
    const gY = H(G.x, G.z) + 2.4, los = (q) => { const y0 = H(q[0], q[1]) + 1.7; for (let t = 0.08; t < 0.95; t += 0.04) { const x = q[0] + (G.x - q[0]) * t, z = q[1] + (G.z - q[1]) * t; if (H(x, z) > y0 + (gY - y0) * t - 0.4) return false; } return true; };
    let best = null, bv = -1e9; for (let k = 14; k <= 56; k += 3) for (let s = -70; s <= 70; s += 6) { if (Math.abs(s) < 26) continue; const q = at(k, s), v = H(q[0], q[1]) - dist(q[0], q[1], G.x, G.z) * 0.12 + (los(q) ? 100 : 0); if (v > bv) { bv = v; best = q; } }
    ridge = best; const aw = [ridge[0] - G.x, ridge[1] - G.z], al = Math.hypot(aw[0], aw[1]) || 1, u = [aw[0] / al, aw[1] / al];
    const start = [ridge[0] + u[0] * 16, ridge[1] + u[1] * 16]; CL = [0.35, 0.68, 1].map((f) => [start[0] + (ridge[0] - start[0]) * f, start[1] + (ridge[1] - start[1]) * f]);
    CL.forEach((q, i) => pad('c' + i, q[0], q[1], 0xffcf4d, 2.0));
    TR = [gIn, ringAt(A + 0.012, 1.1), ringAt(A - 0.01, 1.2), ringAt(A + 0.014, 1.31), ringAt(A - 0.006, 1.42), at(62, 2), at(80, -3)];
    S.px = start[0]; S.pz = start[1]; S.pdir2 = Math.atan2(ridge[0] - S.px, ridge[1] - S.pz); ch.yaw = S.pdir2 + Math.PI;
    dolF = ppl.cast('sol', start[0] - u[1] * 1.3, start[1] + u[0] * 1.3, S.pdir2, { spear: false, name: '돌쇠', shirt: 0x7a6a50, small: 0.92 }); dolF.quiet = true; dolF.speed = 3.6; dolF.pose = 'shiver';
    small = [ppl.cast('king', gIn[0], gIn[1], faceOut), ppl.cast('choi', gIn[0], gIn[1], faceOut), ppl.cast('nae', gIn[0], gIn[1], faceOut), ppl.cast('sol', gIn[0], gIn[1], faceOut, { spear: true }), ppl.cast('sol', gIn[0], gIn[1], faceOut, { spear: true })];
    keepWear(small[0]); small.forEach((p, i) => { p.quiet = true; p.speed = 1.6; p.m.visible = false; p.seg = 0; p.lag = i * 1.6; });
    /* 등성이 → 서문 사이 · 산길 둘레의 나무를 이 날만 감춘다(날을 떠날 때 되돌린다) */
    const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz, t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / L2, 0, 1); return dist(x, z, a[0] + dx * t, a[1] + dz * t); };
    const cut = (x, z) => segD(x, z, ridge, [G.x, G.z]) < 7 || segD(x, z, start, ridge) < 5 || TR.some((q, i) => i && segD(x, z, TR[i - 1], q) < 6);
    const mm = new THREE.Matrix4(), v = new THREE.Vector3();
    scene.traverse((o) => { if (!o.isBatchedMesh) return; const n = o.instanceCount || 0; for (let i = 0; i < n; i++) { try { if (!o.getVisibleAt(i)) continue; o.getMatrixAt(i, mm); v.setFromMatrixPosition(mm); if (cut(v.x, v.z)) { o.setVisibleAt(i, false); hidT.push([o, i]); } } catch (e) { /* 지운 자리 — 건너뛴다 */ } } });
  }

  ch.start = () => {
    S.frozen = true; SFX.gong(); st.cut = 2;
    if (fled) { c.kingCmd('— 성 밖에서는 명령이 들리지 않는다');
      later(1, () => cmd('', '마흔이레째 아침 — 성 밖, 눈 덮인 비탈. 성 안에서 북소리가 들린다.', 4.2));
      later(5.4, () => ppl.talk(dolF, '막동아… 저 북소리, 명령이 내려오는 소리야.', 3.2));
      later(9, () => { ppl.talk(dolF, '저 위에 올라가면 서문이 보일 거야.', 3); S.frozen = false; st.ph = 'climb'; st.cam = null; say('눈 덮인 등성이를 오른다 — 노란 고리', 'c0', 3); }); return; }
    c.kingCmd('길 양쪽에 줄을 서라 — 임금이 서문으로 나간다');
    st.cam = 'road'; cmd('초관', `명령이 내려왔다 — 「오늘 아침 임금께서 서문으로 나가신다. 길 양쪽에 줄을 서라.」${early ? ' …아직 싸워 보지도 않았는데.' : ''}`, 4.8);
    let t = 5.2; if (ruinTh != null) { later(t, () => { st.cam = 'ruin'; st.cut = 2; cmd('', late ? '무너진 성벽 — 쌀이 떨어지고 성벽이 무너진 뒤에야 문을 연다.' : '무너진 성벽 — 대포에 무너진 자리가 눈 아래 그대로다.', 3.8); }); t += 4.4; }
    later(t, () => { st.cam = null; S.frozen = false; st.ph = 'line'; ppl.talk(offc, here.length ? '막동이, 동무들 곁을 한 번씩 돌고 네 자리로!' : '막동이, 네 자리로!', 3.2); say(here.length ? `동무 ${jo(NUM[here.length], '가', '이')} 줄에 서 있다 — 곁에 가서 선다(파란 고리)` : '동무들 자리가 비어 있다 — 내 자리로(노란 고리)', 'l0', 3.6); }); };
  const help = () => { Tg.s47Help = (Tg.s47Help || 0) + 1; };
  ch.assist = (lv) => {
    if (lv === 1) { if (st.ph === 'line') cmd('초관', '막동아, 동무들 곁에 한 번씩 서고 네 자리로 가라. 곧 나오신다.', 3.4); else if (st.ph === 'climb') ppl.talk(dolF, '막동아, 저 위로 올라가 보자. 서문이 보일 거야.', 3.2); return; }
    if (st.ph === 'line') { help(); const k = here.find((q) => !st.met[q]); if (k) { S.px = FP[k][0]; S.pz = FP[k][1]; meet(k); } else { S.px = myPad[0]; S.pz = myPad[1]; takeSpot(); } return; }
    if (st.ph === 'climb') { help(); if (st.climb === 1 && !st.dolUp) { pull(); return; } const q = CL[Math.min(st.climb, CL.length - 1)]; S.px = q[0]; S.pz = q[1]; step(); } };

  /* ───── 1. 줄 서기 — 동무 곁에 ───── */
  function meet(k) { if (st.met[k]) return; st.met[k] = 1; SFX.page(); const p = FR[k]; p.look = 'me'; ppl.talk(p, TALK[k], 4.2); cmd(NM[k], TALK[k], 4); Tg.frLine = { ...(Tg.frLine || {}), [k]: FRL[k] }; }
  function takeSpot() { if (st.spot) return; st.spot = true; S.px = mySlot[0]; S.pz = mySlot[1]; S.pdir2 = mySlot[2]; SFX.drum(0.4); st.ph = 'ready'; S.frozen = true; st.cam = 'come'; st.cut = 2;
    cmd('초관', '임금께서 나오신다! 고개를 들어라.', 3); later(1.4, () => { PROC.forEach((p) => { p.m.visible = true; }); st.ph = 'pass'; st.sK = -4; }); }
  /* ───── 2. 임금이 지나간다 · 3. 서문 앞에서 돌아본다 · 4. 성문이 열린다 ───── */
  function procStep(dt) { const sMe = RL - 13;
    if (st.ph === 'pass') { st.sK = Math.min(RL - 0.6, st.sK + dt * 1.75);
      if (Math.abs(st.sK - sMe) < 0.9 && !st.passed) { st.passed = true; st.cam = 'pass'; st.cut = 1; say('푸른 옷 — 임금님이 바로 앞을 지나가신다', 'ps', 3); }
      if (st.sK >= RL - 0.6) { st.ph = 'look'; st.t = 0; st.cam = 'back'; st.cut = 1; kingP.look = 'me'; say('서문 앞 — 임금님이 걸음을 멈추고 돌아본다', 'lb', 3.4); } }
    if (st.ph === 'look') { st.t += dt;
      if (st.t > 4.2 && st.cam === 'back') { st.cam = 'gaze'; st.cut = 1; say('임금님이 나를 보았다 — 한순간', 'gz', 3); }
      if (st.t > 7.6 && st.cam === 'gaze') { st.cam = 'back'; st.cut = 1; ppl.talk(kingP, '…', 1.6); }
      if (st.t > 9.4) { st.ph = 'open'; st.t = 0; st.cam = 'gate'; st.cut = 1; kingP.look = null; SFX.door(); cmd('장수', '서문을 연다!', 2.6); } }
    if (st.ph === 'open') { st.t += dt; if (fort.doors.W) fort.doors.W.set(Math.min(1, st.t / 2.6)); if (st.t > 3.4 && !S.gates.W) { setGates({ W: true }); } if (st.t > 3.6) { st.ph = 'out'; st.t = 0; } }
    if (st.ph === 'out') { st.t += dt; st.sK += dt * 1.6; if (st.t > 2 && st.cam === 'gate') { st.cam = 'end'; st.cut = 1; cmd('', '문이 열렸다. 임금님이 성 밖으로 나가셨다.', 4.4); } if (st.t > 4.4 && !st.lastL) { st.lastL = 1; const p = FR.dol || FR.kang || FR.seok || sols[0]; if (p) ppl.talk(p, FR.dol ? '…우리도 집에 갈 수 있을까?' : '…끝났다.', 3); } if (st.t > 8.6) finish(); }
    if (['pass', 'look', 'open', 'out'].includes(st.ph)) PROC.forEach((p) => { const s = st.sK - p.gap, q = s <= RL - 0.6 ? posAt(s) : null, out = s > RL - 0.6 ? at((s - (RL - 0.6)) * 1.0 - 4, p.side * 0.6) : null, tg = q ? [q[0] + pp[0] * p.side, q[1] + pp[1] * p.side] : out;
      if (st.ph === 'look' || (st.ph === 'open' && p === kingP)) { p.tx = p.x; p.tz = p.z; } else { p.tx = tg[0]; p.tz = tg[1]; } if (p === kingP && st.ph === 'look') p.ry = Math.atan2(S.px - p.x, S.pz - p.z); }); if (st.ph === 'look') S.pdir2 = Math.atan2(kingP.x - S.px, kingP.z - S.pz); }
  /* ───── 성 밖: 등성이 오르기 · 돌쇠 끌어내기 · 멀리 서문 ───── */
  function step() { st.climb++; SFX.crunch(); if (st.climb === 1) { st.dolUp = false; dolF.pose = 'sit'; dolF.tx = dolF.x; dolF.tz = dolF.z; ppl.talk(dolF, '아…! 발이 눈에 빠졌어!', 2.8); say('돌쇠가 눈에 빠졌다 — 곁에 가서 끌어낸다', 'df', 3); }
    if (st.climb >= CL.length) watchGate(); }
  function pull() { st.dolUp = true; SFX.page(); dolF.pose = 'stand'; ppl.talk(dolF, '…고마워. 너 없으면 나 혼자 여기서 못 나와.', 3.2); val2(); }
  const val2 = () => c.val('bond', { dol: 4 }, '눈에서 끌어냈다');
  function watchGate() { st.ph = 'watch'; st.t = 0; S.frozen = true; st.cam = 'far'; st.cut = 2; S.pdir2 = Math.atan2(G.x - S.px, G.z - S.pz); const q = [ridge[0] + (G.x - ridge[0]) * 0.02 + pp[0] * 1.2, ridge[1] + (G.z - ridge[1]) * 0.02 + pp[1] * 1.2]; dolF.tx = q[0]; dolF.tz = q[1]; dolF.look = null; say('등성이 위 — 멀리 서문이 보인다', 'w1', 3); }
  function farStep(dt) { st.t += dt; const T = st.t, hit = (k) => T - dt < k && T >= k;
    if (hit(2.4)) SFX.drum(0.5); if (hit(3.2)) { cmd('', '멀리 서문이 열린다.', 3.2); }
    if (T > 3.2 && T < 6.2 && fort.doors.W) fort.doors.W.set(Math.min(1, (T - 3.2) / 2.6)); if (hit(6.2)) setGates({ W: true });
    if (T > 6.4) small.forEach((p) => { if (T < 6.4 + p.lag) return; p.m.visible = true; if (p.seg >= TR.length) return; const q = TR[p.seg]; p.tx = q[0]; p.tz = q[1]; if (dist(p.x, p.z, q[0], q[1]) < 0.6) p.seg++; });
    if (hit(9)) { st.cam = 'far2'; st.cut = 1; cmd('', '작은 사람들이 나온다 — 맨 앞, 푸른 옷.', 3.6); }
    if (hit(14)) { ppl.talk(dolF, '우리… 저기 있었어야 했나.', 3.6); cmd('돌쇠', '「우리… 저기 있었어야 했나.」', 3.6); }
    if (hit(18.4)) ppl.talk(me, '…강 포수, 석이 형은 저 줄 어딘가에 서 있겠지.', 3.4);
    if (hit(22.6)) { st.cam = 'far3'; st.cut = 1; cmd('', '산길을 내려가는 푸른 옷이 눈밭의 점이 된다.', 4); }
    if (hit(28)) finish(); }

  /* ───── 할 일 ───── */
  ch.optHead = '골라서 할 일';
  ch.tasks = () => {
    if (fled) return [{ id: 'climb', t: '눈 덮인 등성이를 오른다', req: true, done: () => st.climb >= CL.length, at: () => (st.ph !== 'climb' ? null : st.climb === 1 && !st.dolUp ? [dolF.x, dolF.z] : CL[Math.min(st.climb, CL.length - 1)]), how: () => (st.climb === 1 && !st.dolUp ? '돌쇠 곁에 서서 끌어낸다' : `노란 고리 (${st.climb}/${CL.length})`), n: () => [st.climb, CL.length], tag: () => (st.climb === 1 && !st.dolUp ? '🧒 돌쇠 — 눈에 빠졌다' : '👣 등성이'), wait: st.ph !== 'climb' },
      { id: 'gate', t: '멀리 서문이 열린다', req: true, done: () => st.done, at: () => null, how: '', wait: true }];
    const allMet = here.every((k) => st.met[k]);
    return [...here.map((k) => ({ id: 'f_' + k, t: `${NM[k]} 곁에 선다`, req: true, done: () => !!st.met[k], at: () => (st.ph === 'line' ? FP[k] : null), how: '파란 고리에 가만히 서기', tag: `${IC[k]} ${NM[k]}`, wait: st.ph !== 'line' })),
      { id: 'spot', t: '내 자리에 선다', req: true, done: () => st.spot, at: () => (st.ph === 'line' && allMet ? myPad : null), how: '서문 가까이 노란 고리', tag: '🛡 내 자리', wait: st.ph !== 'line' || !allMet },
      { id: 'king', t: '임금님이 지나가신다 — 자리에서 본다', req: true, done: () => st.done, at: () => null, how: '', wait: true }]; };
  ch.job = () => { if (S.frozen) return null;
    if (st.ph === 'line') { for (const k of here) if (!st.met[k] && near(FP[k], 2)) return { key: 'm' + k, label: `🤝 ${NM[k]} 곁에 선다`, need: 1.0, fn: () => meet(k) }; if (here.every((k) => st.met[k]) && near(myPad, 2.2)) return { key: 'spot', label: '🛡 내 자리에 선다', need: 1.0, fn: takeSpot }; }
    if (st.ph === 'climb') { if (st.climb === 1 && !st.dolUp) { if (dist(S.px, S.pz, dolF.x, dolF.z) < 2.2) return { key: 'pull', label: '🤝 돌쇠를 끌어낸다', need: 1.2, fn: pull }; return null; } const q = CL[st.climb]; if (q && near(q, 2.2)) return { key: 'c' + st.climb, label: st.climb === CL.length - 1 ? '👀 서문 쪽을 바라본다' : '👣 한 걸음씩', need: st.climb === CL.length - 1 ? 1.0 : 0.4, fn: step }; }
    return null; };
  ch.speedK = () => (fled ? 0.8 : 1);

  /* ───── 매 틀 ───── */
  ch.update = (dt) => {
    if (!fled) { procStep(dt); if (st.ph === 'line') for (const k in EMPTY) if (!st['e' + k] && dist(S.px, S.pz, EMPTY[k][0], EMPTY[k][1]) < 5) { st['e' + k] = 1; say(`${NM[k]} 자리 — ${away[k]}`, 'em' + k, 3.6); }
      for (const k of here) pads['f_' + k].m.visible = st.ph === 'line' && !st.met[k]; pads.spot.m.visible = st.ph === 'line' && here.every((k) => st.met[k]); }
    else { if (st.ph === 'climb') { if (!(st.climb === 1 && !st.dolUp)) { const q = [S.px - Math.sin(S.pdir2 || 0) * 1.6 + Math.cos(S.pdir2 || 0) * 1.2, S.pz - Math.cos(S.pdir2 || 0) * 1.6 - Math.sin(S.pdir2 || 0) * 1.2]; if (dist(dolF.x, dolF.z, S.px, S.pz) > 2.6) { dolF.tx = q[0]; dolF.tz = q[1]; } } }
      CL.forEach((q, i) => { pads['c' + i].m.visible = st.ph === 'climb' && i === st.climb && !(st.climb === 1 && !st.dolUp); });
      if (st.ph === 'watch') farStep(dt); } };
  ch.cine = () => { const snap = st.cut > 0; if (snap) st.cut--;
    if (fled) { const py = H(S.px, S.pz), toG = [G.x - S.px, G.z - S.pz], tl = Math.hypot(toG[0], toG[1]) || 1, u = [toG[0] / tl, toG[1] / tl], sd = [-u[1], u[0]];
      if (st.ph === 'intro') return { pos: [S.px - u[0] * 7 + sd[0] * 3, py + 3.2, S.pz - u[1] * 7 + sd[1] * 3], look: [G.x, gy([G.x, G.z]) + 4, G.z], fov: fv(46), snap };
      if (st.cam === 'far') return { pos: [S.px - u[0] * 6 + sd[0] * 2, py + 3.6, S.pz - u[1] * 6 + sd[1] * 2], look: [G.x, gy([G.x, G.z]) + 2.2, G.z], fov: fv(34), snap };
      if (st.cam === 'far2') { const k = small[0], lk = k.m.visible ? [k.x, H(k.x, k.z) + 1, k.z] : [G.x, gy([G.x, G.z]) + 2, G.z]; return { pos: [S.px - u[0] * 3.4 - sd[0] * 1.4, py + 2.1, S.pz - u[1] * 3.4 - sd[1] * 1.4], look: lk, fov: fv(26), snap }; }
      if (st.cam === 'far3') { const k = small[0]; return { pos: [S.px - u[0] * 9 + sd[0] * 5, py + 6, S.pz - u[1] * 9 + sd[1] * 5], look: [k.x, H(k.x, k.z), k.z], fov: fv(44), snap }; }
      return null; }
    if (st.cam === 'road') { const q = road.at(2), f = road.at(RL * 0.7); return { pos: [q[0] - pp[0] * 4, gy(q) + 7, q[1] - pp[1] * 4], look: [f[0], gy(f) + 2, f[1]], fov: fv(46), snap }; }
    if (st.cam === 'ruin') { const e = ringAt(ruinTh, 0.84), w = ringAt(ruinTh, 0.99); return { pos: [e[0], gy(e) + 6.5, e[1]], look: [w[0], gy(w) + 1.6, w[1]], fov: fv(50), snap }; }
    const my = [mySlot[0], gy(mySlot), mySlot[1]], kp = kingP ? [kingP.x, H(kingP.x, kingP.z), kingP.z] : my, rd = road.at(RL - 13), rn = [rd[0] - mySlot[0], rd[1] - mySlot[1]], rl = Math.hypot(rn[0], rn[1]) || 1, n = [rn[0] / rl, rn[1] / rl], al = [Math.sin(rd[2]), Math.cos(rd[2])];
    if (st.cam === 'come') return { pos: [my[0] - n[0] * 1.6 + al[0] * 2.2, my[1] + 2.4, my[2] - n[1] * 1.6 + al[1] * 2.2], look: [kp[0], kp[1] + 1.4, kp[2]], fov: fv(40), snap };
    if (st.cam === 'pass') return { pos: [my[0] - n[0] * 0.9 + al[0] * 3.6, my[1] + 2.0, my[2] - n[1] * 0.9 + al[1] * 3.6], look: [kp[0], kp[1] + 1.4, kp[2]], fov: fv(42), snap };
    if (st.cam === 'back') return { pos: [my[0] - n[0] * 1.4 - al[0] * 2.6, my[1] + 2.3, my[2] - n[1] * 1.4 - al[1] * 2.6], look: [kp[0], kp[1] + 1.5, kp[2]], fov: fv(34), snap };
    if (st.cam === 'gaze') { const d = [kp[0] - my[0], kp[2] - my[2]], dl = Math.hypot(d[0], d[1]) || 1, p = [my[0] + d[0] / dl * 4.6, my[2] + d[1] / dl * 4.6]; return { pos: [p[0], Math.max(gy(p) + 1.7, my[1] + 1.7), p[1]], look: [my[0], my[1] + 1.35, my[2]], fov: fv(34), snap }; }
    if (st.cam === 'gate') { const o = road.at(RL - 9); return { pos: [o[0], gy(o) + 3.4, o[1]], look: [G.x, gy([G.x, G.z]) + 2.4, G.z], fov: fv(48), snap }; }
    if (st.cam === 'end') { const q = road.at(RL - 21); return { pos: [q[0], gy(q) + 3.8, q[1]], look: [G.x + dOut[0] * 10, gy([G.x, G.z]) + 1.6, G.z + dOut[1] * 10], fov: fv(44), snap }; }
    return null; };
  ch.tags = (put) => {
    if (fled) { if (st.ph === 'climb' && dolF) put(dolF.x, H(dolF.x, dolF.z) + 2.3, dolF.z, st.climb === 1 && !st.dolUp ? '🧒 돌쇠 — 눈에 빠졌다' : '🧒 돌쇠', st.climb === 1 && !st.dolUp ? 'hot' : '');
      if (st.ph === 'watch' || st.ph === 'climb') put(G.x, gy([G.x, G.z]) + 9, G.z, '🚪 서문');
      if (st.ph === 'watch' && small[0].m.visible && st.t < 24) put(small[0].x, H(small[0].x, small[0].z) + 2.6, small[0].z, '푸른 옷 — 임금님', 'hot'); return; }
    if (st.ph === 'line') { for (const k of here) { const p = FR[k]; if (dist(p.x, p.z, S.px, S.pz) < 40) put(p.x, H(p.x, p.z) + 2.6, p.z, `${IC[k]} ${NM[k]}${st.met[k] ? ' ✔' : ''}`, st.met[k] ? '' : 'good'); }
      for (const k in EMPTY) if (dist(EMPTY[k][0], EMPTY[k][1], S.px, S.pz) < 30) put(EMPTY[k][0], gy(EMPTY[k]) + 1.4, EMPTY[k][1], `○ ${NM[k]} 자리`);
      put(G.x, gy([G.x, G.z]) + 9, G.z, '🚪 서문'); }
    if ((st.ph === 'pass' || st.ph === 'ready') && kingP && kingP.m.visible && st.cam === 'come') put(kingP.x, H(kingP.x, kingP.z) + 2.8, kingP.z, '푸른 옷 — 임금님', 'hot'); };
  ch.mini = (g, k, MX, MZ) => { const dot = (q, col, r = 5) => { if (!q) return; g.fillStyle = col; g.beginPath(); g.arc(MX(q[0]), MZ(q[1]), r, 0, 6.28); g.fill(); };
    if (fled) { dot([G.x, G.z], '#e8a020', 5); if (st.ph === 'climb') dot(CL[Math.min(st.climb, CL.length - 1)], '#e8a020'); return; }
    if (st.ph === 'line') { for (const q of here) if (!st.met[q]) dot(FP[q], '#4aa0e0'); if (here.every((q) => st.met[q])) dot(myPad, '#e8a020'); } };
  ch.miniR = fled ? [Math.min(G.x, ridge[0]) - 40, Math.min(G.z, ridge[1]) - 40, Math.max(G.x, ridge[0]) + 40, Math.max(G.z, ridge[1]) + 40] : [G.x - 20, Math.min(G.z, Z) - 30, X + 20, Math.max(G.z, Z) + 40];
  ch.bot = { fled: () => fled, here: () => here, next: () => { if (fled) return st.ph === 'climb' ? (st.climb === 1 && !st.dolUp ? [dolF.x, dolF.z] : CL[Math.min(st.climb, CL.length - 1)]) : null; if (st.ph !== 'line') return null; const k = here.find((q) => !st.met[q]); return k ? FP[k] : myPad; }, n: () => ({ solN, folkN, KEY, sols: sols.length }) };

  function finish() {
    if (st.done) return; st.done = true; st.ph = 'end'; S.frozen = false;
    const ab = Tg.away || {};
    if (fled) { const a2 = { ...ab }; for (const k of ['kang', 'seok']) if (!a2[k]) a2[k] = '성 안에 남아 성문 앞 줄에 섰다 — 나는 성 밖에 있었다'; Tg.away = a2; Tg.frLine = { ...(Tg.frLine || {}), dol: '성 밖 눈 덮인 등성이에서 곁에 있었다' }; }
    else for (const k of here) if (!(Tg.frLine || {})[k]) Tg.frLine = { ...(Tg.frLine || {}), [k]: '성문 앞 곁에 섰다' };
    const n = fled ? 1 : here.length;
    const kl = early ? '싸워 보기도 전에 서문을 열었다' : late ? '끝까지 버티다 서문을 나섰다' : '푸른 옷을 입고 서문을 나섰다';
    Tg.kline = { ...(Tg.kline || {}), s47: [kl, fled ? '성 밖 등성이에서 돌쇠와 서문이 열리는 것을 보았다' : (n ? `길가에 서서 임금님을 보았다 — 동무 ${jo(NUM[n], '가', '이')} 곁에` : '길가에 서서 임금님을 보았다 — 동무들 자리는 비었다')] };
    Tg.diary = { ...(Tg.diary || {}), s47: fled ? '마흔이레째 — 성 밖 눈 덮인 등성이에서 돌쇠와 둘이, 멀리 서문이 열리는 것을 보았다.' : `마흔이레째 — 서문 앞 길에 줄을 섰다. ${n ? `${jo(here.map((k) => NM[k]).join(' · '), '가', '이')} 곁에 있었다.` : '동무들 자리는 비어 있었다.'} 임금님이 문 앞에서 돌아보았다.` };
    const head = fled ? '성 밖에서 본 성문' : n === 3 ? '동무 셋과 함께 성문 앞에' : n ? `동무 ${jo(NUM[n], '와', '과')} 함께 성문 앞에` : '혼자 성문 앞에 섰다';
    endChapter({ head, v0, t0, delay: 2,
      marks: fled ? [{ t: '등성이를 올랐다', ok: !Tg.s47Help }, { t: '돌쇠를 눈에서 끌어냈다', ok: st.dolUp }, { t: '서문이 열리는 것을 보았다', ok: true }] : [...here.map((k) => ({ t: `${NM[k]} 곁에 섰다`, ok: !!st.met[k] })), ...Object.keys(EMPTY).map((k) => ({ t: `${NM[k]} — 곁에 없다`, ok: false })), { t: '내 자리에서 임금님을 보았다', ok: st.spot }],
      lines: fled ? ['마흔이레째 아침 — 성 밖 눈 덮인 비탈. 성 안에서 북소리가 들렸다.', '돌쇠가 눈에 빠졌다. 끌어내 둘이 등성이에 올랐다.', '멀리 서문이 열리고 작은 사람들이 나왔다 — 맨 앞에 푸른 옷.', '돌쇠가 말했다. 「우리… 저기 있었어야 했나.」', '강 포수와 석이 형은 저 성문 앞 줄 어딘가에 서 있었을 것이다.']
        : [`마흔이레째 아침 — 서문 앞 길 양쪽에 군사들이 줄을 섰다.${early ? ' 「싸워 보지도 않고…」 하는 말이 줄 사이에 돌았다.' : late ? ' 눈이 그치지 않았고, 줄은 듬성듬성했다.' : ''}`,
          n ? `${here.map((k) => NM[k]).join(' · ')} — 곁에 가서 섰다. 저마다 한마디씩 했다.` : '동무들 자리는 비어 있었다.',
          ...Object.keys(EMPTY).map((k) => `${NM[k]} 자리 — ${ab[k]}.`),
          '푸른 옷을 입은 임금님이 바로 앞을 지나갔다. 서문 앞에서 돌아보았다 — 한순간 나를 보았다.', '성문이 열리고, 임금님이 성 밖으로 나갔다.'],
      quotes: fled ? [['돌쇠', '우리… 저기 있었어야 했나.'], ['막동이', '…']] : [...here.map((k) => [NM[k], TALK[k]]), ['초관', '고개를 들어라.']],
      pass: ['👥 동무 셋 — 끝 화면에서 누가 곁에 있는지 본다'],
      hist: `<b>진짜 역사는</b> — 추위와 배고픔으로 전쟁 상황이 더욱 어려워지자 결국 인조는 청에 항복했다. 청과 조선은 임금과 신하의 관계를 맺었고, 왕자를 비롯한 많은 백성이 청에 인질과 포로로 끌려갔다(사회 5-2 지도서 198쪽).<br><small>푸른 옷 · 서문 앞 길에 선 군사들 · 막동이와 동무 셋 · 임금이 돌아본 것 · 성 밖 등성이 · 「마흔이레」라는 날수 · 모든 숫자는 놀이로 꾸민 것이다(지도서에서 찾지 못했다).${early ? ' 「너무 이른 문」은 실제로 없었던 일이다.' : ''}</small>` });
  }
  ch.dispose = () => { S.frozen = false; for (const [o, i] of hidT) { try { o.setVisibleAt(i, true); } catch (e) { /* 그대로 */ } } hidT.length = 0; };
  return ch;
}
