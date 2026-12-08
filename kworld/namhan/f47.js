/* 남한산성 · 백성 판 마흔이레째 「문이 열리는 아침」(큰판셋 C-7 · 임금 판 d47 「성문을 나서다」를 아래에서 · 분이가 임금을 보는 두 번째이자 마지막)
   눈 그친 아침 — 서문까지 가는 길 양쪽에 군사들, 그 뒤에 백성들이 선다(수는 끝 셈을 K 로 다시 센 것). 분이(나)는 흩어진 식구 가운데 곁에 있는 사람(S.tags.away 에 없는 사람)을
   하나씩 찾아(곁에 서면 따라온다) 길가 「우리 자리」에 선다 → 푸른 옷의 임금이 행궁에서 걸어 나와 바로 앞을 지나간다(K.famHelped 면 걸음을 멈추고 분이를 보며 고개를 끄덕인다 —
   첫날 밤 눈 속에서 분이네를 일으킨 그분) → 서문이 열리고 임금이 성 밖으로 → 어머니 「집에 가자.」 → 결과의 「우리 식구를 돌아보며」가 showRoleEnd 를 연다.
   K: 늦은 문(K.d45 'hold') — 눈 · 듬성한 줄 · 헐린 집 / 무너진 성벽(K.wallDown) — 첫 장면에 / 이른 문(K.early) — 말로만(「열흘도 안 됐는데…」).
   낮은 학년: 할머니가 곁에 없으면 「아파서 행궁 뒤 약방에 누워 있다 — 나중에 만났다」로만.
   넘기는 값: kline.f47 · diary.f47 · frLine(곁에 선 식구) · away.halmi(낮은 학년 말씨) · f47 · f47Help · hands(떠는 군사에게 주먹밥 반쪽). 한 줄 가운데 슬래시 두 개 주석 금지. */
export default function f47(c) {
  const { S, THREE, scene, say, cmd, val, pad, pads, ppl, me, SFX, GATES, PLACES, TENTS, later, endChapter, H, fort, ART, art, artInst, ringAt, setGates, path, avg } = c;
  const clone = (v) => JSON.parse(JSON.stringify(v)), v0 = clone(S.v), t0 = clone(S.tags), Tg = S.tags, K = c.K || {}, gentle = !!c.gentle;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dist = (a, b, x, z) => Math.hypot(a - x, b - z);
  const early = !!K.early, late = !early && K.d45 === 'hold', helped = !!K.famHelped;
  /* 함께 나서는 사람(놀이 숫자 — 임금 판 끝 셈을 K 로 다시 센다) */
  const gone = ((K.d38 && K.d38.let) || 0) * 3 + (K.d35 === 'raid' ? Math.round((1 - (K.raidBack || 0.6)) * 12) : 0), kk = late ? 0.6 : 1;
  const solN = Math.round(clamp((avg(S.v.mor) / 2 - gone) * kk * (early ? 0.45 : 1), 2, 50)), folkN = Math.round(clamp(S.v.folk / 2 * kk, 2, 50));
  const KEY = early ? 'early' : late ? 'late' : solN + folkN >= 72 ? 'kept' : 'forty7';
  const ch = { title: '문이 열리는 아침', place: '서문 앞 길', when: `마흔이레째 · ${late ? '눈 오는 아침' : '눈 그친 아침'}`, goal: '흩어진 식구를 찾아 — 길가 우리 자리에 선다', len: 240, idle: '' };
  const st = { ph: 'intro', t: 0, met: {}, spot: false, sK: -4, gave: false, nodded: false, passed: false, done: false, cam: null, cut: 0 };
  ch.st = st;
  const LIGHT = {
    forty7: { sun: [0xf2ece6, 1.55], hemi: [0xe2e8f2, 1.32, 0x84909e], fog: [0xd6dce4, 90, 470], sky: [0x92a4ba, 0xe0e4ea, 0xfff0dc, [-0.6, 0.22, 0.3], 0.28], clouds: [0xe6eaee, 0.88], exp: 1.06, snow: [0.02, 0.2] },
    kept: { sun: [0xffe2b8, 2.3], hemi: [0xf2f0ea, 1.4, 0x8e96a2], fog: [0xe6e2da, 110, 560], sky: [0x7ea0c4, 0xeee6da, 0xffe2a8, [-0.62, 0.2, 0.3], 0.75], clouds: [0xffffff, 0.6], exp: 1.1, snow: [0, 0] },
    late: { sun: [0xc4c8d4, 0.85], hemi: [0xc8ced8, 1.15, 0x6a7280], fog: [0xb4bcc8, 45, 300], sky: [0x7a8494, 0xb8bec8, 0xd8dce0, [-0.3, 0.4, 0.4], 0.1], clouds: [0xc4c8ce, 1], exp: 1.02, snow: [0.55, 0.8] },
    early: { sun: [0xfff2e0, 1.9], hemi: [0xeaf0f8, 1.35, 0x8a96a6], fog: [0xdce2ea, 110, 520], sky: [0x88a4c2, 0xe8ecf0, 0xfff2dc, [-0.55, 0.25, 0.3], 0.45], clouds: [0xffffff, 0.8], exp: 1.06, snow: [0, 0] } };
  c.setLight(LIGHT[KEY]);

  /* ───── 자리: 행궁 앞 → 서문(임금 판 d47 · 병사 판 s47 과 같은 길) ───── */
  const P = PLACES, X = P.palace.x, Z = P.palace.z, G = GATES.W, A = G.ang, dOut = [Math.cos(A), Math.sin(A)], pp = [dOut[1], -dOut[0]];
  const at = (k, s) => [G.x + dOut[0] * k + pp[0] * s, G.z + dOut[1] * k + pp[1] * s], gIn = ringAt(A, 0.955);
  const road = path([[X - 6, Z + 22], [G.ix + 6, G.iz + 8], [G.ix, G.iz], gIn]), RL = road.L;
  const SLOT = (s, side, o) => { const [x, z, an] = road.at(s); const nx = Math.cos(an) * side, nz = -Math.sin(an) * side; return [x + nx * o, z + nz * o, Math.atan2(-nx, -nz), an]; };
  const r0 = road.at(0), r1 = road.at(1.5), bk = [(r0[0] - r1[0]) / 1.5, (r0[1] - r1[1]) / 1.5];
  const posAt = (s) => (s >= 0 ? road.at(s) : [r0[0] + bk[0] * -s, r0[1] + bk[1] * -s, r0[2]]);
  const gy = (q) => H(q[0], q[1]);
  const near = (q, r = 2.4) => q && dist(S.px, S.pz, q[0], q[1]) < r;
  const fv = (f) => (c.cam.aspect < 1 ? Math.min(68, f * 1.42) : f);

  /* ───── 무너진 성벽(임금 판 d42 와 같은 자리) · 늦은 문이면 헐린 집 ───── */
  const SIDEA = { e: -0.04, n: -Math.PI / 2 + 0.07, s: Math.PI / 2 - 0.1, w: Math.PI + 0.32 };
  const downs = [...new Set([...(Array.isArray(K.wallDown) ? K.wallDown : []), ...(late ? ['e'] : [])])].filter((k) => SIDEA[k] != null);
  const keepW = { hidden: [] };
  { const M = new THREE.Matrix4(), Z0 = new THREE.Matrix4().makeScale(0, 0, 0), v = new THREE.Vector3(), live = fort.segs.filter((q) => !q.broken);
    for (const k of downs) { if (!live.length) break; const a = SIDEA[k], seg = live.reduce((b, q) => (Math.abs(c.angD(q.th, a)) < Math.abs(c.angD(b.th, a)) ? q : b));
      scene.traverse((o) => { if (!o.isInstancedMesh) return; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); v.setFromMatrixPosition(M); if (Math.abs(v.x - seg.x) < 0.6 && Math.abs(v.z - seg.z) < 0.6 && M.determinant() !== 0) { keepW.hidden.push([o, i, M.clone()]); o.setMatrixAt(i, Z0); o.instanceMatrix.needsUpdate = true; } } });
      const m = fort.put('nh_wall_broken', seg.x, seg.z, seg.ry, 1, () => { const g = new THREE.Mesh(new THREE.BoxGeometry(8, 1.9, 2.6), new THREE.MeshStandardMaterial({ color: 0xa8a294, roughness: 1 })); g.geometry.translate(0, 0.95, 0); return g; }, null, seg.y); if (m) m.scale.set(seg.s, 1, 1);
      for (const [dk, kq, sc] of [[-0.014, 0.975, 0.9], [0.012, 0.97, 0.75], [0.002, 1.03, 1.15]]) { const [x, z] = ringAt(seg.th + dk, kq); fort.put('nh_rubble', x, z, seg.ry + dk * 60, sc, [2.2, 0.9, 1.6, 0x9a948a]); } } }
  if (late) for (const i of [0, 1, 3, 4]) fort.ruin(i);
  const ruinTh = downs.length ? SIDEA[downs.includes('w') ? 'w' : downs[0]] : null;

  /* ───── 식구: 곁에 있는 사람 / 없는 사람 ───── */
  const away = { ...(Tg.away || {}) };
  if (gentle && away.halmi) away.halmi = '아파서 행궁 뒤 약방에 누워 있다 — 나중에 만났다';
  const NM = { mom: '어머니', bro: '순돌이', halmi: '옆집 할머니' }, IC = { mom: '🧡', bro: '🧒', halmi: '👵' };
  const here = ['mom', 'bro', 'halmi'].filter((k) => !away[k]);
  const FS = { mom: [0.27, 1, 5.4], bro: [0.45, -1, 6.2], halmi: [0.6, 1, 5.4] };
  /* 우리 자리 — 길이 꺾이는 곳 가까이라 그 자리의 길 방향 하나로 줄을 세운다(꺾인 곳에서 자리가 겹치지 않게) */
  const sMe = RL - 14, LF = (() => { const [x0, z0, an] = road.at(sMe), al0 = [Math.sin(an), Math.cos(an)], nr = [-Math.cos(an), Math.sin(an)]; return (ds, o) => [x0 + al0[0] * ds + nr[0] * o, z0 + al0[1] * ds + nr[1] * o, Math.atan2(-nr[0], -nr[1])]; })();
  const mySlot = LF(0, 3.0), myPad = LF(0, 2.2);
  const famSlot = { bro: LF(1.1, 2.9), mom: LF(-1.2, 3.0), halmi: LF(-2.4, 3.1) };
  const giveS = RL * 0.37, giveQ = SLOT(giveS, 1, 2.9), giveP = SLOT(giveS, 1, 1.7);
  const FR = {}, FP = {};
  const reserved = [sMe, sMe + 1.1, sMe - 1.2, sMe - 2.4, giveS, ...Object.values(FS).map(([k]) => RL * k)];
  const TALK = {
    mom: early ? '분아! 여기다. …열흘도 안 됐는데 문을 연다는구나.' : '분아! 여기다. 순돌이는 어디 갔니?',
    bro: '누나! 군사 아저씨 창 봤어! …손 잡을게.',
    halmi: (Tg.f42 && Tg.f42.halmi !== 'gone') ? '얘야, 그날 내 손을 잡아 줬지. 오늘도 같이 서자꾸나.' : '얘야, 나도 같이 서자꾸나.' };
  const FRL = { mom: '성문이 열리는 아침 「집에 가자」 했다', bro: '성문 앞에서 누나 손을 꼭 잡고 있었다', halmi: '성문 앞 곁에 섰다' };

  /* ───── 사람들 ───── */
  const keepWear = (p) => { const U = p.m.userData; if (U.robe) U.robe.visible = false; if (ART.nh_robe_blue) p.m.add(art('nh_robe_blue')); if (U.tm && U.retint) { U.tm.shirt = 0x3a5a8a; U.tm.pants = 0x2e466c; U.retint(); } else if (U.body) U.body.material.color.set(0x3a5a8a); };
  const clear = (q) => !TENTS.some((t) => dist(t[0], t[1], q[0], q[1]) < 3.4);
  const even = (arr, n) => (n <= 0 ? [] : Array.from({ length: Math.min(n, arr.length) }, (_, i) => arr[Math.floor((i + 0.5) * arr.length / Math.min(n, arr.length))]));
  const solSlots = []; for (let s = 8; s <= RL - 4.5; s += 2.6) for (const side of [1, -1]) { const ss = s + (side > 0 ? 0 : 1.3); if (reserved.some((r) => Math.abs(r - ss) < 1.5) || (side < 0 && Math.abs(ss - sMe) < 4.5)) continue; const q = SLOT(ss, side, 2.9); if (clear(q)) solSlots.push(q); }
  const famXY = Object.fromEntries(Object.entries(FS).map(([k, [f, side, o]]) => [k, SLOT(RL * f, side, o)]));
  const grpSlots = []; for (let s = 9; s <= RL - 6; s += 3.3) for (const side of [1, -1]) { const q = SLOT(s + (side > 0 ? 0 : 1.6), side, 5.3); if (clear(q) && !Object.values(famXY).some((f) => dist(f[0], f[1], q[0], q[1]) < 2.6) && dist(q[0], q[1], mySlot[0], mySlot[1]) > 3.2) grpSlots.push(q); }
  const SOLMAX = Math.min(solSlots.length, c.LITE ? 12 : 22), nSol = Math.round(Math.min(1, solN / 50) * SOLMAX), nGrp = Math.round(Math.min(1, folkN / 50) * grpSlots.length);
  const sols = even(solSlots, nSol).map((q, i) => { const p = ppl.cast('sol', q[0], q[1], q[2], { spear: true }); p.quiet = true; if (late) { p.m.scale.x *= 0.86; if (i % 3 === 0) p.pose = 'shiver'; } return p; });
  const gs = even(grpSlots, nGrp);
  if (ART.nh_crowd) artInst(scene, 'nh_crowd', gs.map((q) => [q[0], H(q[0], q[1]) - 0.06, q[1], late ? [0.86, 1, 1] : 1, q[2]]), {}, { shadow: !c.LITE });
  else even(gs, 14).forEach((q, i) => { const p = ppl.cast(i % 2 ? 'folkw' : 'folk', q[0], q[1], q[2]); p.quiet = true; });
  /* 떠는 군사(골라서 — 주먹밥 반쪽) */
  const gsol = ppl.cast('sol', giveQ[0], giveQ[1], giveQ[2], { spear: true, name: '어린 군사' }); gsol.quiet = true; gsol.pose = 'shiver'; gsol.look = 'me';
  pad('give', giveP[0], giveP[1], 0x8ad0ff, 1.7);
  /* 식구 셋 — 줄 사이 저마다 다른 곳에 */
  const crumbs = [];
  for (const k of here) { const q = famXY[k]; const p = k === 'mom' ? ppl.cast('bmom', q[0], q[1], q[2], { name: '어머니' }) : k === 'bro' ? ppl.cast('bbro', q[0], q[1], q[2], { name: '순돌이' }) : ppl.cast('halmi', q[0], q[1], q[2]); p.quiet = true; p.look = 'me'; FR[k] = p;
    const [f, side] = FS[k]; FP[k] = SLOT(RL * f, side, 4.1); pad('f_' + k, FP[k][0], FP[k][1], 0x8ad0ff, 1.8); }
  if (FR.bro) fort.put('nh_jar_group', famXY.bro[0] + 0.9, famXY.bro[1] + 0.5, 0.5, 1, [1.4, 0.9, 1, 0x6a4a3a]);
  pad('spot', myPad[0], myPad[1], 0xffcf4d, 2.0);
  const nbr = ppl.cast('folk', road.at(4)[0] + 2.2, road.at(4)[1] + 1.4, 0, { name: '이웃 아저씨' }); nbr.quiet = true; nbr.look = 'me';
  /* 임금(푸른 옷) · 최명길 · 내관 · 대신 둘 · 호위 둘 — 행궁 앞에서 기다린다 */
  const kingP = ppl.cast('king', posAt(-4)[0], posAt(-4)[1], 0); keepWear(kingP); kingP.quiet = true; kingP.speed = 2;
  const PROC = [kingP, ppl.cast('choi', 0, 0, 0), ppl.cast('nae', 0, 0, 0), ppl.cast('nae', 0, 0, 0, { robeC: 0x4a5a6a, name: '대신' }), ppl.cast('nae', 0, 0, 0, { robeC: 0x5a4a6a, name: '대신' }), ppl.cast('sol', 0, 0, 0, { spear: true, name: '호위 군사' }), ppl.cast('sol', 0, 0, 0, { spear: true, name: '호위 군사' })];
  PROC.forEach((p, i) => { p.quiet = true; p.speed = 2; p.gap = i === 0 ? 0 : 1.6 + Math.floor((i - 1) / 2) * 1.5; p.side = i === 0 ? 0 : i === 1 ? 0.9 : (i % 2 ? 0.8 : -0.8); const q = posAt(-4 - p.gap); p.x = p.tx = q[0] + pp[0] * p.side; p.z = p.tz = q[1] + pp[1] * p.side; p.m.visible = false; });
  S.px = road.at(5)[0]; S.pz = road.at(5)[1]; S.pdir2 = road.at(5)[2]; ch.yaw = S.pdir2 + Math.PI;

  ch.start = () => {
    S.frozen = true; SFX.gong(); st.cut = 2; st.cam = 'road';
    c.kingCmd('백성도 길가에 서라 — 임금께서 서문으로 나가신다');
    cmd('이웃 아저씨', `명령이 내려왔다 — 「오늘 아침 임금께서 서문으로 나가신다. 백성들도 길가에 서라.」${early ? ' …열흘도 안 됐는데.' : ''}`, 4.8);
    let t = 5.2; if (ruinTh != null) { later(t, () => { st.cam = 'ruin'; st.cut = 2; cmd('', late ? '무너진 성벽 — 쌀이 떨어지고 성벽이 무너진 뒤에야 문을 연다.' : '무너진 성벽 — 대포에 무너진 자리가 눈 아래 그대로다.', 3.8); }); t += 4.4; }
    later(t, () => { st.cam = null; S.frozen = false; st.ph = 'line'; ppl.talk(nbr, '분아, 식구들 찾아서 길가에 서라. 곧 나오신다!', 3.2);
      say(here.length === 3 ? '어머니는 줄 앞쪽, 순돌이는 군사 구경, 할머니는 이웃들 곁 — 찾아서 곁에 선다(파란 고리)' : '어머니는 줄 앞쪽, 순돌이는 군사 구경 — 찾아서 곁에 선다(파란 고리)', 'l0', 4.2);
      if (away.halmi) later(4.6, () => cmd('', `옆집 할머니 — ${away.halmi}`, 4.2)); }); };
  const help = () => { Tg.f47Help = (Tg.f47Help || 0) + 1; };
  ch.assist = (lv) => {
    if (lv === 1) { if (st.ph === 'line') cmd('이웃 아저씨', here.every((k) => st.met[k]) ? '분아, 저기 노란 고리 — 너희 자리다. 곧 나오신다!' : '분아, 식구들 다 찾았니? 곧 나오신다!', 3.4); return; }
    if (st.ph === 'line') { help(); for (const k of here) if (!st.met[k]) { meet(k, true); FR[k].x = S.px + Math.cos(k.length) * 1.4; FR[k].z = S.pz + Math.sin(k.length) * 1.4; }
      cmd('어머니', st.met.mom ? '분아, 순돌이 여기 있다 — 우리 자리로 가자.' : '분아, 여기 다 모였다 — 우리 자리로 가자.', 3); S.px = myPad[0]; S.pz = myPad[1]; takeSpot(); } };

  /* ───── 1. 식구 찾기 — 곁에 서면 따라온다 ───── */
  function meet(k, quiet) { if (st.met[k]) return; st.met[k] = 1; SFX.page(); const p = FR[k]; p.look = 'me'; crumbs.push([S.px, S.pz]); if (pads['f_' + k]) pads['f_' + k].m.visible = false;
    if (!quiet) { ppl.talk(p, TALK[k], 4); val('fam', { [k]: 4 }, `${NM[k]}를 찾았다`); }
    if (k !== 'halmi' || !(Tg.frLine || {}).halmi) Tg.frLine = { ...(Tg.frLine || {}), [k]: FRL[k] }; }
  function give() { if (st.gave) return; st.gave = true; c.meet('jumeok'); SFX.good(); gsol.pose = 'stand'; ppl.talk(gsol, '…고맙다, 꼬마야. 집에 가면 꼭 갚으마.', 3.4); val('hands', 3, '떠는 군사에게 주먹밥 반쪽'); val('belly', -3, '내 몫을 나누었다'); if (pads.give) pads.give.m.visible = false; }
  function takeSpot() { if (st.spot) return; st.spot = true; S.px = mySlot[0]; S.pz = mySlot[1]; S.pdir2 = mySlot[2]; SFX.drum(0.4); st.ph = 'ready'; S.frozen = true; st.cam = 'come'; st.cut = 2;
    for (const k of here) { const q = famSlot[k], p = FR[k]; p.tx = q[0]; p.tz = q[1]; p.speed = 3.4; p.look = null; p.ry = q[2]; }
    cmd('이웃 아저씨', '나오신다! 고개를 숙여라.', 3); later(1.4, () => { PROC.forEach((p) => { p.m.visible = true; }); st.ph = 'pass'; st.sK = -4; }); }
  /* ───── 2. 임금이 지나간다(끄덕) · 3. 서문이 열린다 · 4. 「집에 가자」 ───── */
  function procStep(dt) {
    if (st.ph === 'pass') { st.sK = Math.min(RL - 0.6, st.sK + dt * 1.75);
      if (Math.abs(st.sK - sMe) < 0.9 && !st.passed) { st.passed = true;
        if (helped) { st.ph = 'nod'; st.t = 0; st.cam = 'nod'; st.cut = 1; say('푸른 옷 — 임금님이 걸음을 멈추고 나를 본다', 'nd', 3); }
        else { st.cam = 'pass'; st.cut = 1; say('푸른 옷 — 임금님이 바로 앞을 지나가신다. 고개를 숙인 채', 'ps', 3.2); later(2.4, () => ppl.talk(me, '임금님 얼굴을… 처음 이렇게 가까이 봤어.', 3)); } }
      if (st.sK >= RL - 0.6) { st.ph = 'gateStop'; st.t = 0; st.cam = 'gate'; st.cut = 1; } }
    if (st.ph === 'nod') { st.t += dt; const T = st.t, hit = (k) => T - dt < k && T >= k;
      kingP.ry = Math.atan2(S.px - kingP.x, S.pz - kingP.z); kingP.pose = T > 1.0 && T < 1.9 ? 'kneel' : 'stand';
      if (hit(1.4)) say('임금님이 나를 보고 고개를 끄덕였다', 'nd2', 3);
      if (hit(2.6)) ppl.talk(me, '…그날 밤 눈 속에서 우리를 일으켜 준 그분이야.', 3.4);
      if (hit(5.4) && FR.mom) ppl.talk(FR.mom, '…고개 숙여라, 분아.', 2.6);
      if (T > 7) { st.nodded = true; kingP.pose = 'stand'; st.ph = 'pass'; st.cam = 'pass'; st.cut = 1; } }
    if (st.ph === 'gateStop') { st.t += dt; if (st.t > 2.2) { st.ph = 'open'; st.t = 0; SFX.door(); cmd('장수', '서문을 연다!', 2.6); } }
    if (st.ph === 'open') { st.t += dt; if (fort.doors.W) fort.doors.W.set(Math.min(1, st.t / 2.6)); if (st.t > 3.4 && !S.gates.W) setGates({ W: true }); if (st.t > 3.6) { st.ph = 'out'; st.t = 0; } }
    if (st.ph === 'out') { st.t += dt; st.sK += dt * 1.6;
      if (st.t > 2 && st.cam === 'gate') { st.cam = 'end'; st.cut = 1; cmd('', '문이 열렸다. 임금님이 성 밖으로 나가셨다.', 4.2); }
      if (st.t > 5 && !st.home) { st.home = 1; if (FR.mom) ppl.talk(FR.mom, '…집에 가자.', 3.4); cmd('어머니', '집에 가자.', 3.6); }
      if (st.t > 8 && !st.home2) { st.home2 = 1; if (FR.bro) ppl.talk(FR.bro, '응! 누나, 집에 가자!', 2.8); }
      if (st.t > 11) finish(); }
    if (['pass', 'nod', 'gateStop', 'open', 'out'].includes(st.ph)) PROC.forEach((p) => { const s = st.sK - p.gap, q = s <= RL - 0.6 ? posAt(s) : null, out = s > RL - 0.6 ? at((s - (RL - 0.6)) * 1.0 - 4, p.side * 0.6) : null, tg = q ? [q[0] + pp[0] * p.side, q[1] + pp[1] * p.side] : out;
      if (st.ph === 'nod' || st.ph === 'gateStop' || (st.ph === 'open' && p === kingP)) { p.tx = p.x; p.tz = p.z; } else { p.tx = tg[0]; p.tz = tg[1]; } });
    if (st.ph === 'nod') S.pdir2 = Math.atan2(kingP.x - S.px, kingP.z - S.pz); }

  /* ───── 할 일 ───── */
  ch.optHead = '골라서 할 일';
  const allMet = () => here.every((k) => st.met[k]);
  ch.tasks = () => [...here.map((k) => ({ id: 'f_' + k, t: `${NM[k]} 찾기`, req: true, done: () => !!st.met[k], at: () => (st.ph === 'line' ? FP[k] : null), how: '파란 고리에 가만히 서기', tag: `${IC[k]} ${NM[k]}`, wait: st.ph !== 'line' })),
    { id: 'spot', t: '길가 우리 자리에 선다', req: true, done: () => st.spot, at: () => (st.ph === 'line' && allMet() ? myPad : null), how: '서문 가까이 노란 고리', tag: '🏠 우리 자리', wait: st.ph !== 'line' || !allMet() },
    { id: 'king', t: '임금님이 지나가신다 — 문이 열린다', req: true, done: () => st.done, at: () => null, how: '', wait: true },
    { id: 'give', t: '떠는 어린 군사에게 주먹밥 반쪽', req: false, done: () => st.gave, gone: () => st.spot, at: () => (st.ph === 'line' && !st.gave ? giveP : null), how: '파란 고리에 가만히 서기 — 내 배는 조금 고프다', tag: '🍙 떠는 군사' }];
  ch.job = () => { if (S.frozen || st.ph !== 'line') return null;
    for (const k of here) if (!st.met[k] && near(FP[k], 2)) return { key: 'm' + k, label: `${IC[k]} ${NM[k]} 곁에 선다`, need: 1.0, fn: () => meet(k) };
    if (!st.gave && near(giveP, 1.8)) return { key: 'give', label: '🍙 주먹밥 반쪽을 건넨다', need: 1.0, fn: give };
    if (allMet() && near(myPad, 2.2)) return { key: 'spot', label: '🏠 우리 자리에 선다', need: 1.0, fn: takeSpot };
    return null; };

  /* ───── 매 틀 ───── */
  ch.update = (dt) => {
    procStep(dt);
    if (st.ph === 'line') { const lc = crumbs[crumbs.length - 1]; if (!lc || dist(S.px, S.pz, lc[0], lc[1]) > 0.4) crumbs.push([S.px, S.pz]);
      let n = 0; for (const k of ['bro', 'mom', 'halmi']) { if (!FR[k] || !st.met[k]) continue; const q = crumbs[Math.max(0, crumbs.length - 1 - (n + 1) * 3)]; FR[k].tx = q[0]; FR[k].tz = q[1]; FR[k].speed = dist(FR[k].x, FR[k].z, q[0], q[1]) > 3 ? 7.4 : 4.6; n++; } }
    for (const k of here) if (st.spot && dist(FR[k].x, FR[k].z, FR[k].tx, FR[k].tz) < 0.4) FR[k].ry = famSlot[k][2];
    for (const k of here) pads['f_' + k].m.visible = st.ph === 'line' && !st.met[k];
    pads.spot.m.visible = st.ph === 'line' && allMet(); pads.give.m.visible = st.ph === 'line' && !st.gave; };
  ch.cine = () => { const snap = st.cut > 0; if (snap) st.cut--;
    if (st.cam === 'road') { const q = road.at(2), f = road.at(RL * 0.7); return { pos: [q[0] - pp[0] * 4, gy(q) + 7, q[1] - pp[1] * 4], look: [f[0], gy(f) + 2, f[1]], fov: fv(46), snap }; }
    if (st.cam === 'ruin') { const e = ringAt(ruinTh - 0.06, 0.8), w = ringAt(ruinTh, 0.975); return { pos: [e[0], Math.max(gy(e) + 6, gy(w) + 7), e[1]], look: [w[0], gy(w) - 1.2, w[1]], fov: fv(50), snap }; }
    const my = [mySlot[0], gy(mySlot), mySlot[1]], kp = [kingP.x, H(kingP.x, kingP.z), kingP.z], rd = road.at(sMe), rn = [rd[0] - mySlot[0], rd[1] - mySlot[1]], rl = Math.hypot(rn[0], rn[1]) || 1, n = [rn[0] / rl, rn[1] / rl], al = [Math.sin(rd[2]), Math.cos(rd[2])];
    if (st.cam === 'come') return { pos: [my[0] - n[0] * 1.6 + al[0] * 2.2, my[1] + 2.3, my[2] - n[1] * 1.6 + al[1] * 2.2], look: [kp[0], kp[1] + 1.4, kp[2]], fov: fv(40), snap };
    if (st.cam === 'pass') return { pos: [my[0] - n[0] * 0.9 + al[0] * 3.6, my[1] + 1.9, my[2] - n[1] * 0.9 + al[1] * 3.6], look: [kp[0], kp[1] + 1.4, kp[2]], fov: fv(42), snap };
    if (st.cam === 'nod') { const m = [(my[0] + kp[0]) / 2, (my[2] + kp[2]) / 2], e = [m[0] + al[0] * 7, m[1] + al[1] * 7], lk = [my[0] + (kp[0] - my[0]) * 0.62, my[2] + (kp[2] - my[2]) * 0.62]; return { pos: [e[0], Math.max(gy(e), my[1]) + 2.2, e[1]], look: [lk[0], (my[1] + kp[1]) / 2 + 1.25, lk[1]], fov: fv(42), snap }; }
    if (st.cam === 'gate') { const o = road.at(RL - 9); return { pos: [o[0], gy(o) + 3.4, o[1]], look: [G.x, gy([G.x, G.z]) + 2.4, G.z], fov: fv(48), snap }; }
    if (st.cam === 'end') { const e = [my[0] + n[0] * 5.6 - al[0] * 0.8, my[2] + n[1] * 5.6 - al[1] * 0.8]; return { pos: [e[0], Math.max(gy(e), my[1]) + 1.9, e[1]], look: [my[0] - al[0] * 0.6, my[1] + 0.95, my[2] - al[1] * 0.6], fov: fv(44), snap }; }
    return null; };
  ch.tags = (put) => {
    if (st.ph === 'line') { const guided = here.find((q) => !st.met[q]); for (const k of here) { const p = FR[k]; if (!st.met[k] && k !== guided && dist(p.x, p.z, S.px, S.pz) < 45) put(p.x, H(p.x, p.z) + (k === 'bro' ? 1.8 : 2.5), p.z, `${IC[k]} ${NM[k]}`, 'good'); }
      if (!st.gave && dist(gsol.x, gsol.z, S.px, S.pz) < 30) put(gsol.x, H(gsol.x, gsol.z) + 2.6, gsol.z, '🍙 떠는 군사');
      if (allMet()) put(myPad[0], gy(myPad) + 1.8, myPad[1], '🏠 우리 자리', 'good');
      put(G.x, gy([G.x, G.z]) + 9, G.z, '🚪 서문'); }
    if ((st.ph === 'pass' || st.ph === 'ready') && kingP.m.visible && st.cam === 'come') put(kingP.x, H(kingP.x, kingP.z) + 2.8, kingP.z, '푸른 옷 — 임금님', 'hot'); };
  ch.mini = (g, k, MX, MZ) => { const dot = (q, col, r = 5) => { if (!q) return; g.fillStyle = col; g.beginPath(); g.arc(MX(q[0]), MZ(q[1]), r, 0, 6.28); g.fill(); };
    if (st.ph === 'line') { for (const q of here) if (!st.met[q]) dot(FP[q], '#4aa0e0'); if (allMet()) dot(myPad, '#e8a020'); if (!st.gave) dot(giveP, '#8ab0d0', 3); } };
  ch.miniR = [G.x - 20, Math.min(G.z, Z) - 30, X + 20, Math.max(G.z, Z) + 40];
  ch.bot = { here: () => here, next: () => { if (st.ph !== 'line') return null; const k = here.find((q) => !st.met[q]); return k ? FP[k] : myPad; }, give: () => (st.gave ? null : giveP), n: () => ({ solN, folkN, KEY, sols: sols.length }) };

  function finish() {
    if (st.done) return; st.done = true; st.ph = 'end'; S.frozen = false;
    if (gentle && Tg.away && Tg.away.halmi) Tg.away = { ...Tg.away, halmi: away.halmi };
    for (const k of here) if (!(Tg.frLine || {})[k]) Tg.frLine = { ...(Tg.frLine || {}), [k]: FRL[k] };
    const n = here.length;
    Tg.f47 = { n, nod: st.nodded ? 1 : 0, gave: st.gave ? 1 : 0 };
    const kl = early ? '싸워 보기도 전에 서문을 열었다' : late ? '끝까지 버티다 서문을 나섰다' : '푸른 옷을 입고 서문을 나섰다';
    const meL = `길가에서 푸른 옷의 임금님을 보았다${st.nodded ? ' — 나를 보고 고개를 끄덕였다' : ''}. 어머니 「집에 가자.」`;
    Tg.kline = { ...(Tg.kline || {}), f47: [kl, meL] };
    Tg.diary = { ...(Tg.diary || {}), f47: `마흔이레째 — 서문 앞 길가에 ${n === 3 ? '식구 모두' : '어머니 · 순돌이와'} 섰다. ${meL}` };
    const head = n === 3 ? '식구 모두 — 문이 열리는 아침' : '할머니 자리가 비었다 — 문이 열리는 아침';
    endChapter({ head, v0, t0, delay: 2,
      marks: [...here.map((k) => ({ t: `${NM[k]}를 찾아 곁에 섰다`, ok: !!st.met[k] && !Tg.f47Help })), ...(away.halmi ? [{ t: '옆집 할머니 — 곁에 없다', ok: false }] : []), { t: helped ? '임금님이 나를 보고 고개를 끄덕였다' : '임금님이 바로 앞을 지나갔다', ok: true }, { t: '떠는 군사에게 주먹밥 반쪽', ok: st.gave }],
      lines: [`마흔이레째 아침 — 서문 앞 길 양쪽에 군사들이, 그 뒤에 백성들이 줄을 섰다.${early ? ' 「열흘도 안 됐는데…」 하는 말이 줄 사이에 돌았다.' : late ? ' 눈이 그치지 않았고, 줄은 듬성듬성했다.' : ''}`,
        `${here.map((k) => NM[k]).join(' · ')} — 흩어진 식구를 찾아 길가 우리 자리에 섰다.`,
        ...(away.halmi ? [`옆집 할머니 — ${away.halmi}.`] : []),
        st.nodded ? '푸른 옷을 입은 임금님이 바로 앞에서 걸음을 멈추고 나를 보았다. 고개를 끄덕였다 — 첫날 밤 눈 속에서 우리를 일으켜 준 그분이었다.' : '푸른 옷을 입은 임금님이 고개를 숙인 채 바로 앞을 지나갔다.',
        '서문이 열리고, 임금님이 성 밖으로 나갔다. 어머니가 말했다. 「집에 가자.」'],
      quotes: [...here.map((k) => [k === 'mom' ? '어머니' : NM[k], k === 'mom' ? '집에 가자.' : TALK[k]]), ...(st.gave ? [['어린 군사', '고맙다, 꼬마야.']] : [])],
      pass: ['🏠 식구 — 끝 화면에서 누가 곁에 있는지 본다'],
      hist: `<b>진짜 역사는</b> — 추위와 배고픔으로 전쟁 상황이 더욱 어려워지자 결국 인조는 청에 항복했다. 청과 조선은 임금과 신하의 관계를 맺었고, 왕자를 비롯한 많은 백성이 청에 인질과 포로로 끌려갔다(사회 5-2 지도서 198쪽).<br><small>푸른 옷 · 서문 앞 길에 선 백성과 군사 · 분이와 식구 · 임금이 고개를 끄덕인 것 · 어린 군사와 주먹밥 · 「집에 가자」 · 「마흔이레」라는 날수 · 모든 숫자는 놀이로 꾸민 것이다(지도서에서 찾지 못했다).${early ? ' 「너무 이른 문」은 실제로 없었던 일이다.' : ''}</small>` });
  }
  ch.dispose = () => { S.frozen = false; for (const [o, i, M] of keepW.hidden) { o.setMatrixAt(i, M); o.instanceMatrix.needsUpdate = true; } keepW.hidden.length = 0; };
  return ch;
}
