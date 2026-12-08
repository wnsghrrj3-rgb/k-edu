/* 남한산성 · 마흔이레째 「성문을 나서다」(이야기설계 v1 일곱째 장 · 큰판셋 C-5 「47 · 뒤를 돌아본다」)
   눈 그친 아침 — 행궁 앞 서안에서 붉은 곤룡포 대신 푸른 옷으로 갈아입는다 → 서문까지 걷는 길 양쪽에 성 안 사람들이 선다(c.ending() 의 군사 · 백성 수만큼) →
   서문 앞에서 「뒤를 돌아본다」(고리에 가만히 서기 · 또는 Space 꾹) — 카메라가 사람들을 훑고, 지난 날의 꼬리표에 따라 몇 사람이 한마디 →
   성문이 열리고 산길 고리 넷 → 화면이 멀어진다: 강가의 높은 단 아래, 임금은 눈밭의 작은 점(무릎 꿇는 모습은 가까이 보이지 않는다) →
   최명길 「전하, 백성은 살았습니다.」 · 김상헌은 성벽 위에 남아 먼 산을 본다. 끝 넷(kept · forty7 · late · early)마다 사람 수 · 빛 · 눈 · 말이 다르다.
   넘기는 값: d47 · d47robe · d47Help · d47mak · d47kim · d47end. 이 날은 값을 바꾸지 않는다(끝 화면이 같은 값으로 사람을 센다). 한 줄 가운데 슬래시 두 개 주석 금지. */
export default function d47(c) {
  const { S, THREE, scene, say, cmd, card, pad, pads, ppl, me, SFX, GATES, PLACES, TENTS, later, endChapter, H, fort, ART, art, artInst, glow, ringAt, WALL_H, setGates, path, angD } = c;
  const P = PLACES, v0 = JSON.parse(JSON.stringify(S.v)), t0 = JSON.parse(JSON.stringify(S.tags)), Tg = S.tags;
  if (c.gentle && Tg.mak === 'lost') Tg.mak = 'hurt2';   /* 낮은 학년: 잃는 길 대신 「크게 다쳤다」(끝 화면도 같은 말) */
  const E = c.ending(), KEY = E.key, early = KEY === 'early', late = KEY === 'late', kept = KEY === 'kept';
  const mak = E.mak === 'lost' && c.gentle ? 'hurt2' : E.mak || 'ok', makIn = mak === 'ok' || mak === 'hurt';
  const KN = { 2: '이튿날', 3: '사흘째', 4: '나흘째', 5: '닷새째', 6: '엿새째', 7: '이레째', 8: '여드레째', 9: '아흐레째', 10: '열흘째', 47: '마흔이레째' }, dayK = KN[S.v.day] || `${S.v.day}일째`;
  const ch = { title: '성문을 나서다', place: '행궁 앞 · 서문 · 산길', when: `${dayK} · ${late ? '눈 오는 아침' : '눈 그친 아침'}`, goal: early ? '열흘도 안 돼 성문을 연다 — 푸른 옷을 입고 서문으로' : '푸른 옷을 입고 — 서문으로 나선다', len: 230, idle: '' };
  const st = { ph: 'intro', t: 0, follow: false, robe: null, looked: null, trail: 0, farT: -1, done: false, heard: {}, lbI: -1, lbT: 0, cutN: 0, lk: null, lkT: null, help: 0 };
  ch.st = st;
  const LIGHT = {
    forty7: { sun: [0xf2ece6, 1.55], hemi: [0xe2e8f2, 1.32, 0x84909e], fog: [0xd6dce4, 90, 470], sky: [0x92a4ba, 0xe0e4ea, 0xfff0dc, [-0.6, 0.22, 0.3], 0.28], clouds: [0xe6eaee, 0.88], exp: 1.06, snow: [0.02, 0.2] },
    kept: { sun: [0xffe2b8, 2.4], hemi: [0xf2f0ea, 1.4, 0x8e96a2], fog: [0xe6e2da, 110, 560], sky: [0x7ea0c4, 0xeee6da, 0xffe2a8, [-0.62, 0.2, 0.3], 0.75], clouds: [0xffffff, 0.6], exp: 1.1, snow: [0, 0] },
    late: { sun: [0xc4c8d4, 0.85], hemi: [0xc8ced8, 1.15, 0x6a7280], fog: [0xb4bcc8, 45, 300], sky: [0x7a8494, 0xb8bec8, 0xd8dce0, [-0.3, 0.4, 0.4], 0.1], clouds: [0xc4c8ce, 1], exp: 1.02, snow: [0.55, 0.8] },
    early: { sun: [0xfff2e0, 1.9], hemi: [0xeaf0f8, 1.35, 0x8a96a6], fog: [0xdce2ea, 110, 520], sky: [0x88a4c2, 0xe8ecf0, 0xfff2dc, [-0.55, 0.25, 0.3], 0.45], clouds: [0xffffff, 0.8], exp: 1.06, snow: [0, 0] } };
  const L0 = LIGHT[KEY] || LIGHT.forty7; c.setLight(L0);

  /* ───── 자리: 행궁 앞 서안 → 서문까지의 길 → 성 밖 산길 → 강가의 높은 단 ───── */
  const X = P.palace.x, Z = P.palace.z, G = GATES.W, A = G.ang, dOut = [Math.cos(A), Math.sin(A)], pp = [dOut[1], -dOut[0]];
  const at = (k, s) => [G.x + dOut[0] * k + pp[0] * s, G.z + dOut[1] * k + pp[1] * s];
  const desk = [X - 4.5, Z + 18.6], deskPad = [X - 4.5, Z + 20.7], gIn = ringAt(A, 0.955);
  const road = path([[X - 6, Z + 22], [G.ix + 6, G.iz + 8], [G.ix, G.iz], gIn]), RL = road.L;
  const TR = [ringAt(A + 0.012, 1.1), ringAt(A - 0.01, 1.2), ringAt(A + 0.014, 1.31), ringAt(A - 0.006, 1.42)];
  const ALT = at(150, 0), foot = at(136.5, 0), app0 = at(111, 1.2), faceIn = Math.atan2(-dOut[0], -dOut[1]), faceOut = Math.atan2(dOut[0], dOut[1]);
  S.px = X + 2.4; S.pz = Z + 25.5; S.pdir2 = Math.atan2(deskPad[0] - S.px, deskPad[1] - S.pz); ch.yaw = 0.25;
  pad('desk', deskPad[0], deskPad[1], 0xffcf4d, 2.3); pad('gate', gIn[0], gIn[1], 0xffcf4d, 2.6);
  TR.forEach((q, i) => pad('tr' + i, q[0], q[1], 0xffcf4d, 2.4));
  const dist = (a, b, x, z) => Math.hypot(a - x, b - z), near = (q, r = 2.5) => q && dist(S.px, S.pz, q[0], q[1]) < r;
  const gyy = (q) => H(q[0], q[1]);

  /* ───── 서안 · 접어 둔 푸른 옷 ───── */
  const box = (w, h, d, col, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 })); m.geometry.translate(0, h / 2, 0); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; };
  const grp = (...ms) => { const g = new THREE.Group(); for (const m of ms) g.add(m); return g; };
  const deskM = fort.put('nh_desk', desk[0], desk[1], 0, 1, () => grp(box(1.4, 0.36, 0.6, 0x6a4628), box(0.1, 0.3, 0.5, 0x5a3a20, -0.62, 0, 0), box(0.1, 0.3, 0.5, 0x5a3a20, 0.62, 0, 0)));
  const deskTop = deskM ? new THREE.Box3().setFromObject(deskM).max.y : gyy(desk) + 0.4;
  fort.put('nh_screen', desk[0], desk[1] - 1.3, 0, 1, [3, 1.8, 0.12, 0x9a7a58]);
  if (ART.nh_brazier) fort.put('nh_brazier', desk[0] + 2.2, desk[1] + 0.4, 0, 1);
  const folded = ART.nh_robe_folded ? art('nh_robe_folded') : grp(box(0.62, 0.1, 0.46, 0x3a5a8a), box(0.58, 0.07, 0.42, 0x34507c, 0, 0.1, 0.01), box(0.64, 0.03, 0.06, 0xb8c8a0, 0, 0.17, 0.05));
  folded.position.set(desk[0], deskTop + 0.005, desk[1]); folded.rotation.y = 0.08; scene.add(folded);
  /* 임금의 옷: 붉은 곤룡포를 감추고 푸른 옷(nh_robe_blue)을 입힌다 — 없으면 저고리 색만 푸르게. 날을 떠날 때 되돌린다 */
  const U = me.userData, keep = { shirt: U.tm ? U.tm.shirt : null, pants: U.tm ? U.tm.pants : null };
  let blue = null;
  function wearBlue() { if (U.robe) U.robe.visible = false; if (ART.nh_robe_blue && !blue) { blue = art('nh_robe_blue'); me.add(blue); }
    if (U.tm && U.retint) { U.tm.shirt = 0x3a5a8a; U.tm.pants = 0x2e466c; U.retint(); } else if (U.body) U.body.material.color.set(0x3a5a8a); folded.visible = false; }
  function wearRed() { if (blue) { me.remove(blue); blue = null; } if (U.robe) U.robe.visible = true; if (U.tm && U.retint && keep.shirt != null) { U.tm.shirt = keep.shirt; U.tm.pants = keep.pants; U.retint(); } else if (U.body) U.body.material.color.set(0xb8302a); }

  /* ───── 무너진 성벽(늦은 문 · 마흔이틀째에 무너진 쪽) ───── */
  const SIDEA = { n: -Math.PI / 2, e: 0.5, s: Math.PI / 2, w: Math.PI + 0.25 };
  const downs = [...new Set([...(Array.isArray(Tg.wallDown) ? Tg.wallDown : []), ...(late ? ['e'] : [])])].filter((k) => SIDEA[k] != null);
  const ruinAt = (th) => { const q = ringAt(th, 0.965), o = ringAt(th + 0.03, 1.02), r2 = ringAt(th - 0.035, 0.95);
    fort.put('nh_rubble', q[0], q[1], th * 3, 1.3, [2.6, 1.1, 2, 0x9a948a]); fort.put('nh_rubble', o[0], o[1], th * 5, 1.1, [2.2, 0.9, 1.8, 0x8e887e]); fort.put('nh_rubble', r2[0], r2[1], th * 7, 0.9, [2, 0.8, 1.6, 0xa29c90]);
    if (ART.nh_wall_broken) { const w = ringAt(th + 0.045, 1); fort.put('nh_wall_broken', w[0], w[1], Math.atan2(Math.cos(th), Math.sin(th)), 1.02); }
    if (ART.nh_smoke_puff) { const s = ringAt(th, 0.99); const m = fort.put('nh_smoke_puff', s[0], s[1], 0, 1.4); if (m) m.position.y += 3; } };
  for (const k of downs) ruinAt(SIDEA[k]);
  if (late) for (const i of [0, 1, 3, 4]) fort.ruin(i);

  /* ───── 사람: 길 양쪽 — 군사는 앞줄(창), 백성은 뒷줄(무리). 백 명 = 길이 꽉 찬다 ───── */
  const SLOT = (s, side, off) => { const [x, z, an] = road.at(s); const nx = Math.cos(an) * side, nz = -Math.sin(an) * side; return [x + nx * off, z + nz * off, Math.atan2(-nx, -nz), an]; };
  const clear = (q) => !TENTS.some((t) => dist(t[0], t[1], q[0], q[1]) < 3.4) && dist(q[0], q[1], desk[0], desk[1]) > 3.4;
  const even = (arr, n) => (n <= 0 ? [] : Array.from({ length: Math.min(n, arr.length) }, (_, i) => arr[Math.floor((i + 0.5) * arr.length / Math.min(n, arr.length))]));
  const makS = RL - 10, makSlot = SLOT(makS, 1, 2.9);
  const named = [];
  if (Tg.famHelped) named.push(['buni', RL * 0.52, 0], ['bmom', RL * 0.52 + 1.1, 0.1], ['bbro', RL * 0.52 - 0.9, -0.2]);
  if (Tg.d19 === 'open' || Tg.d19 === 'folk') named.push(['doli', RL * 0.33, 0], ['folkw', RL * 0.33 + 1.1, 0]);
  if (Tg.quilt === 'folk' || Tg.quilt === 'half' || late) named.push(['halmi', RL * 0.7, 0]);
  const reserved = [makS, makS - 1.6, makS + 1.6, ...named.map((n) => n[1])];
  const solSlots = []; for (let s = 8; s <= RL - 4.5; s += 2.6) for (const side of [1, -1]) { const ss = s + (side > 0 ? 0 : 1.3); if (reserved.some((r) => Math.abs(r - ss) < 1.2 && (side > 0 ? r >= makS - 2 : r < makS - 2))) continue; const q = SLOT(ss, side, 2.9); if (clear(q)) solSlots.push(q); }
  const grpSlots = []; for (let s = 9; s <= RL - 6; s += 3.3) for (const side of [1, -1]) { const q = SLOT(s + (side > 0 ? 0 : 1.6), side, 5.3); if (clear(q)) grpSlots.push(q); }
  const SOLMAX = Math.min(solSlots.length, c.LITE ? 12 : 22), nSol = Math.round(Math.min(1, E.sol / 50) * SOLMAX), nGrp = Math.round(Math.min(1, E.folk / 50) * grpSlots.length);
  const sols = even(solSlots, nSol).map((q, i) => { const p = ppl.cast('sol', q[0], q[1], early ? q[2] + Math.PI : q[2], { spear: true }); p.quiet = true; p.look = early ? null : 'me'; if (late) { p.m.scale.x *= 0.86; if (i % 3 === 0) p.pose = 'shiver'; } return p; });
  const gs = even(grpSlots, nGrp);
  let folkC = [];
  if (ART.nh_crowd) artInst(scene, 'nh_crowd', gs.map((q) => [q[0], H(q[0], q[1]) - 0.06, q[1], late ? [0.86, 1, 1] : 1, q[2]]), {}, { shadow: !c.LITE });
  else folkC = even(gs, 14).map((q, i) => { const p = ppl.cast(i % 2 ? 'folkw' : 'folk', q[0], q[1], q[2]); p.quiet = true; return p; });
  if (ART.nh_crowd && gs.length) folkC = even(gs, Math.min(4, gs.length)).map((q, i) => { const p = ppl.cast(i % 2 ? 'folk' : 'folkw', q[0] + Math.sin(q[2]) * 1.2, q[1] + Math.cos(q[2]) * 1.2, q[2]); p.quiet = true; p.look = 'me'; return p; });
  const NAMED = {}; for (const [k, s, o] of named) { const kind = k === 'doli' ? 'folk' : k, q = SLOT(s, -1, 2.7 + o); const p = ppl.cast(kind, q[0], q[1], q[2], k === 'doli' ? { name: '돌이', small: 0.7, shirt: 0xe8dcc0, pants: 0x9a8a6a } : {}); p.quiet = true; p.look = 'me'; if (late) p.m.scale.x *= 0.88; NAMED[k] = p; }
  /* 막동이: 군사들 사이 · 다리를 절며 · 들것에 · 빈자리(동무가 전립을 든다) */
  let makP = null, makF = null, makLie = null, bearers = [];
  const hat = () => { if (ART.nh_hat_held) return art('nh_hat_held'); const g = new THREE.Group(), hm = new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: 0.8 }); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.03, 16), hm), cr = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.17, 12), hm), ki = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 4), new THREE.MeshStandardMaterial({ color: 0xc8402e })); cr.position.y = 0.1; ki.position.y = 0.2; g.add(b, cr, ki); return g; };
  const fSlot = SLOT(makS + 1.6, 1, 2.9);
  if (makIn) { makP = ppl.cast('mak', makSlot[0], makSlot[1], makSlot[2]); makP.quiet = true; makP.look = 'me';
    if (mak === 'hurt') { const stick = ART.nh_staff ? art('nh_staff') : box(0.06, 1.05, 0.06, 0x7a5a38, 0.42, 0, 0.22); if (ART.nh_staff) stick.position.set(0.42, 0, 0.22); stick.rotation.z = -0.12; makP.m.add(stick); makP.pose = 'bent'; } }
  if (mak === 'hurt2') { const [x, z, , an] = makSlot, ry = an;
    const y0 = H(x, z), str = fort.put('nh_stretcher', x, z, ry, 1, () => grp(box(0.07, 0.07, 2.4, 0x7a5a38, -0.32, 0.72, 0), box(0.07, 0.07, 2.4, 0x7a5a38, 0.32, 0.72, 0), box(0.6, 0.04, 1.8, 0xd8ccb0, 0, 0.74, 0))), bb = str ? new THREE.Box3().setFromObject(str) : null;
    if (str) str.position.y = y0 + 0.02; const top = Math.max(0.15, Math.min(1.1, bb ? bb.max.y - bb.min.y : 0.78));
    makLie = ppl.mk({ shirt: 0x8a7a5a, pants: 0x5e5446, hat: 'guard', small: 0.93 }); makLie.rotation.set(-Math.PI / 2, ry, 0); makLie.position.set(x + Math.sin(ry) * 1.05, y0 + top + 0.2, z + Math.cos(ry) * 1.05);
    const q = ART.nh_blanket ? art('nh_blanket') : box(0.66, 0.12, 1.05, 0x5a6a8e, 0, 0, 0); q.position.set(x + Math.sin(ry) * 0.42, y0 + top + 0.28, z + Math.cos(ry) * 0.42); q.rotation.y = ry; scene.add(q);
    bearers = [-1.45, 1.45].map((d, i) => { const p = ppl.cast('sol', x + Math.sin(ry) * d, z + Math.cos(ry) * d, ry + (i ? Math.PI : 0), { spear: false, name: '막동이 동무' }); p.quiet = true; return p; }); makF = bearers[0]; }
  if (mak === 'lost') { makF = ppl.cast('sol', makSlot[0], makSlot[1], makSlot[2], { spear: false, name: '막동이 동무' }); makF.quiet = true; makF.look = 'me';
    const u = makF.m.userData; u.lantern = true; u.armR.rotation.x = -1.05; const h = hat(); h.position.set(0, -0.6, 0.12); h.rotation.x = 1.0; u.armR.add(h); }
  if (makIn) { makF = ppl.cast('sol', fSlot[0], fSlot[1], early ? fSlot[2] + Math.PI : fSlot[2], { spear: false, name: '막동이 동무' }); makF.quiet = true; makF.look = early ? null : 'me'; }
  const makSpot = SLOT(makS, 1, 1.0);
  pad('mak', makSpot[0], makSpot[1], 0x8ad0ff, 2.0);
  /* 김상헌 · 최명길 · 내관 · 장수 · 뒤따르는 사람 */
  const N = GATES.N, kimOut = ringAt(N.ang, 1.22);
  const kim = early ? ppl.cast('kim', ...ringAt(N.ang, 0.86), N.ang + Math.PI / 2) : ppl.cast('kim', X + 5.6, Z + 18.0, Math.atan2(-1, -0.25)); kim.quiet = true; kim.speed = 2.4;
  const kimSpot = [X + 5.6, Z + 20.3]; if (!early) pad('kim', kimSpot[0], kimSpot[1], 0x8ad0ff, 2.0);
  const choi = ppl.cast('choi', X + 4.4, Z + 24.4, Math.PI); choi.quiet = true; choi.speed = 6; choi.look = 'me';
  const nae = ppl.cast('nae', desk[0] + 1.6, desk[1] + 1.2, 0); nae.quiet = true; nae.speed = 6; nae.look = 'me';
  const offs = [0x4a5a6a, 0x5a4a6a].map((col, i) => { const p = ppl.cast('nae', X + 6 + i * 1.4, Z + 26.4, Math.PI, { robeC: col, name: '대신' }); p.quiet = true; p.speed = 5.6; return p; });
  const guards = [0, 1].map((i) => { const p = ppl.cast('sol', X + 8 + i * 1.4, Z + 28, Math.PI, { spear: true, name: '호위 군사' }); p.quiet = true; p.speed = 5.6; return p; });
  const gq = ringAt(A + 0.04, 0.93), gen = ppl.cast('gen', gq[0], gq[1], faceIn); gen.quiet = true; gen.look = 'me';
  const FOL = [choi, nae, ...offs, ...guards];
  /* 성벽 위 김상헌(끝 장면) — 너무 이른 문이면 빈 성벽에 등 돌린 군사 */
  const live = fort.segs.filter((q) => !q.broken), nearSeg = (a) => live.reduce((b, q) => (Math.abs(angD(q.th, a)) < Math.abs(angD(b.th, a)) ? q : b));
  const wSeg = nearSeg(A + 0.075), wTh = wSeg.th, wTop = wSeg.y + WALL_H, kimW = ringAt(wTh, 0.985);
  const wallMan = early ? ppl.cast('sol', kimW[0], kimW[1], faceIn, { spear: true }) : null; if (wallMan) { wallMan.quiet = true; wallMan.yAt = () => (st.ph === 'far' ? wTop : null); wallMan.m.visible = false; }

  /* ───── 강가의 높은 단 · 얼어붙은 강 · 늘어선 청나라 군사(멀리서만) ───── */
  const ALTY = H(ALT[0], ALT[1]);
  const altar = fort.put('nh_altar_far', ALT[0], ALT[1], faceIn, 1, () => { const st0 = 0xbdb5a8, g = grp(box(16, 5, 16, st0, 0, -2.6, 0), box(11.5, 2.4, 11.5, 0xc4bcae, 0, 2.4, 0), box(7.5, 2.2, 7.5, 0xccc4b6, 0, 4.8, 0));
    for (let i = 0; i < 6; i++) g.add(box(3.2, 1.15 * (i + 1), 1.1, 0xb4ac9e, 0, 0, 14.2 - i * 1.15));
    for (const [x, z] of [[-2.7, -2.7], [2.7, -2.7], [-2.7, 2.7], [2.7, 2.7]]) g.add(box(0.24, 3.4, 0.24, 0x9a2a20, x, 7, z));
    g.add(box(6.8, 0.5, 6.8, 0xe0b83a, 0, 10.4, 0), box(4.4, 0.6, 4.4, 0xe8c448, 0, 10.9, 0), box(1.6, 0.9, 1.4, 0x8a2a20, 0, 7, 0), box(0.8, 1.2, 0.7, 0xd8a830, 0, 7.6, -0.1)); return g; });
  const altTop = altar ? new THREE.Box3().setFromObject(altar).max.y : ALTY + 11;
  (() => { const pts = []; for (let t = -150; t <= 150; t += 6) pts.push(at(196 + 6 * Math.sin(t / 37), t));
    const hs = pts.map((q) => H(q[0], q[1])).sort((a, b) => a - b), y0 = hs[0] + 2.2, W = 11, pos = [], idx = [];
    pts.forEach((q, i) => { pos.push(q[0] - dOut[0] * W, y0, q[1] - dOut[1] * W, q[0] + dOut[0] * W, y0, q[1] + dOut[1] * W); if (i) { const b = (i - 1) * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x8eaac0, roughness: 0.22, metalness: 0.1, side: THREE.DoubleSide })); m.receiveShadow = true; scene.add(m); })();
  (() => { const list = []; for (const side of [-1, 1]) for (let r = 0; r < 8; r++) for (let q = 0; q < 5; q++) list.push([...at(133 - r * 3.1, side * (6.5 + q * 1.5)), side]);
    const part = (geo, col) => { const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 }), list.length), o = new THREE.Object3D();
      list.forEach((q, i) => { o.position.set(q[0], H(q[0], q[1]), q[1]); o.rotation.set(0, Math.atan2(-pp[0] * q[2], -pp[1] * q[2]), 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = !c.LITE; im.receiveShadow = true; scene.add(im); };
    const gB = new THREE.BoxGeometry(0.62, 1.3, 0.44); gB.translate(0, 0.65, 0); const gH = new THREE.BoxGeometry(0.4, 0.4, 0.4); gH.translate(0, 1.5, 0); const gC = new THREE.ConeGeometry(0.34, 0.36, 8); gC.translate(0, 1.84, 0);
    if (ART.nh_qing_far) artInst(scene, 'nh_qing_far', list.map((q) => [q[0], H(q[0], q[1]), q[1], 0.95, Math.atan2(-pp[0] * q[2], -pp[1] * q[2])]), {}, { shadow: !c.LITE }); else { part(gB, 0x34405e); part(gH, 0xe2bc92); part(gC, 0x5a2a22); }
    for (const k of [134, 122, 110]) for (const side of [-1, 1]) { const q = at(k, side * 14.5); fort.put('nh_banner', q[0], q[1], faceIn, 1.2, () => grp(box(0.15, 7, 0.15, 0x5a3a2a), box(1.6, 2.2, 0.05, 0xd8b23a, 0.8, 4.6, 0)), { banner: 0xd8b23a }); } })();
  /* 나무 걷기: 강가의 높은 단 둘레 · 다가가는 길 · 산길 고리 둘레(숲 묶음의 그 그루만 감춘다 — 날을 떠날 때 되돌린다) */
  const hidT = [];
  (() => { const mm = new THREE.Matrix4(), v = new THREE.Vector3(), cut = (x, z) => { const dx = x - G.x, dz = z - G.z, k = dx * dOut[0] + dz * dOut[1], s = dx * pp[0] + dz * pp[1]; return (k > 88 && k < 172 && Math.abs(s) < 30) || (k > 3 && k < 62 && Math.abs(s) < 10) || TR.some((q) => dist(q[0], q[1], x, z) < 5); };
    scene.traverse((o) => { if (!o.isBatchedMesh) return; const n = o.instanceCount || 0; for (let i = 0; i < n; i++) { try { if (!o.getVisibleAt(i)) continue; o.getMatrixAt(i, mm); v.setFromMatrixPosition(mm); if (cut(v.x, v.z)) { o.setVisibleAt(i, false); hidT.push([o, i]); } } catch (e) { /* 지운 자리 — 건너뛴다 */ } } }); })();
  /* 해가 비치는 끝(지켜 낸 사람들) — 서쪽 하늘의 햇무리 */
  const sunG = kept ? glow(scene, G.x + dOut[0] * 520, 140, G.z + dOut[1] * 520 + 160, 260, 0xfff0c8) : null; if (sunG) { sunG.material.fog = false; sunG.material.opacity = 0.55; sunG.material.needsUpdate = true; }

  /* ───── 지난 날의 꼬리표 → 길가의 한마디 · 뒤를 돌아볼 때의 한마디 ───── */
  const solNear = (k) => [...sols].sort((a, b) => dist(a.x, a.z, gIn[0], gIn[1]) - dist(b.x, b.z, gIn[0], gIn[1]))[k] || sols[0] || makF;
  const folkAny = (k) => folkC[k] || folkC[0] || NAMED.halmi || NAMED.bmom || solNear(2);
  const LB = [], add = (p, text, who) => { if (p && LB.length < 4 && !LB.some((q) => q.p === p)) LB.push({ p, text, who }); };
  if (early) { add(solNear(0), '싸워 보지도 않았다.', '군사'); add(folkAny(0), '살았다… 우린 살았어.', '백성'); add(solNear(1), '…등을 돌리고 서 있겠습니다.', '군사'); }
  if (late) { add(solNear(0), '동쪽 성벽이… 다 무너졌습니다.', '군사'); add(folkAny(0), '쌀은 없어도, 따라 나가겠습니다.', '백성'); }
  if (kept) add(solNear(0), '전하, 몸 성히 다녀오십시오!', '군사');
  if (Tg.d5 === 'robe') add(solNear(1), '닷새째 밤, 전하의 이불을 덮었습니다.', '군사'); else if (Tg.d5 === 'house') add(folkAny(1), '헐린 집 나무로 불을 땠지요.', '백성');
  if (Tg.famHelped && NAMED.buni) add(NAMED.buni, '첫날 밤 길에서 일으켜 주셨지요. 우리 식구 다 있어요!', '분이');
  if (NAMED.doli) add(NAMED.doli, '죽 한 그릇 덕에 동생이 나았어요.', '돌이'); else if (Tg.d19 === 'guard') add(solNear(2), '곳간을 끝까지 지켰습니다.', '군사');
  if (Tg.led) add(folkAny(2), '대포 소리 날 때, 앞장서 데려가 주셨지요.', '백성');
  if (NAMED.halmi && Tg.quilt) add(NAMED.halmi, '그 솜옷, 이 늙은이도 받았지요.', '할머니');
  if (LB.length < 2) { add(folkAny(0), '전하…', '백성'); add(solNear(1), '다녀오십시오.', '군사'); }
  const promise = Tg.d29ans === 'promise';
  const MAKL = mak === 'ok' ? { p: makP, who: '막동이', text: promise ? '전하가 약속하셨잖아요. 꼭 함께 나간다고!' : early ? '전하… 이게 끝이에요? 집에 가요?' : '전하, 저 여기 있어요!' }
    : mak === 'hurt' ? { p: makP, who: '막동이', text: promise ? '다리는 절어도… 약속대로 함께 나가요.' : '다리는 괜찮아요. 걸어서 나갈 거예요.' }
    : mak === 'hurt2' ? { p: makF, who: '막동이 동무', text: promise ? '막동이가 그래요 — 「전하가 약속하셨잖아.」 들것에 실어서라도 함께 나갑니다.' : '막동이도 함께 나갑니다. 들것에 실어서라도 가겠습니다.' }
    : { p: makF, who: '막동이 동무', text: '여기가 막동이 자리예요. 북문 밖에서 돌아오지 못했어요. 이 전립은… 제가 들고 나갈게요.' };
  if (Tg.makFriend === 'stay' && makIn) add(makF, '저도 끝까지 남았습니다, 전하.', '막동이 동무');
  if (MAKL.p) LB.push(MAKL);
  /* 길가에서 지나가며 듣는 말(한 번씩) */
  const WL = [];
  const wl = (p, text) => { if (p && !LB.some((q) => q.p === p) && !WL.some((q) => q.p === p)) WL.push({ p, text, done: false }); };
  const walkSol = even(sols, 4);
  if (early) { wl(walkSol[0], '(등을 돌린 채) …'); wl(walkSol[1], '열흘도 안 됐는데.'); wl(walkSol[2], '(등을 돌린 채) …'); wl(folkC[1], '집에 갈 수 있대!'); }
  else { wl(walkSol[0], kept ? '전하께서 나오신다!' : '…전하.'); wl(walkSol[1], late ? '(떨면서) …' : '마흔이레를 버텼다.'); wl(folkC[1], kept ? '애들아, 전하시다.' : '푸른 옷을 입으셨네…'); wl(walkSol[3], '김상헌 대감은 행궁에 남으신대.'); }

  ch.start = () => {
    S.frozen = true; SFX.gong();
    if (early) { st.ph = 'leave'; st.t = 0; setGates({ N: true }); kim.tx = kimOut[0]; kim.tz = kimOut[1];
      later(2.4, () => cmd('', `${dayK} 아침 — 김상헌이 북문으로 성을 떠난다.`, 3.6));
      later(4.6, () => ppl.talk(kim, '싸워 보지도 않고 문을 여시다니… 신은 따를 수 없습니다.', 3.8)); later(9.2, intro2); return; }
    if (late) { st.ph = 'ruin'; st.t = 0; later(2.6, () => cmd('장수', '전하, 동쪽 성벽이 무너졌습니다. 곳간도 비었습니다.', 4.2)); later(7.4, intro2); return; }
    intro2(); };
  function intro2() { st.ph = 'intro'; st.t = 0; S.frozen = true; if (early) kim.m.visible = false;
    cmd('내관', kept ? '전하, 눈이 그쳤습니다. 해가 납니다.' : late ? '전하, 눈이 그치지 않습니다…' : '전하, 눈이 그쳤습니다.', 3);
    later(3.2, () => cmd('내관', '오늘은… 붉은 곤룡포 대신 푸른 옷을 입으셔야 합니다.', 3.8));
    later(7.2, () => { st.ph = 'robe'; S.frozen = false; say('서안 위 — 접어 둔 푸른 옷으로', 'r0', 3); }); }
  const help = () => { st.help++; Tg.d47Help = (Tg.d47Help || 0) + 1; };
  ch.assist = (lv) => {
    if (lv === 1) { cmd('내관', ({ robe: '전하, 서안 위에 푸른 옷을 접어 두었습니다.', walk: '전하, 길을 따라 서문으로 가시지요. 사람들이 기다립니다.', gate: '전하… 한 번, 뒤를 돌아보시지요.', trail: '전하, 산길이 미끄럽습니다. 고리를 따라 천천히.' })[st.ph] || '전하…', 3.4); return; }
    if (st.ph === 'robe') { S.px = deskPad[0]; S.pz = deskPad[1]; help(); changeRobe(true); return; }
    if (st.ph === 'walk') { S.px = gIn[0]; S.pz = gIn[1]; help(); say('내관이 서문까지 모셨다', 'as1', 2.4); arriveGate(); return; }
    if (st.ph === 'gate') { help(); lookBack(true); return; }
    if (st.ph === 'trail') { help(); const q = TR[TR.length - 1]; S.px = q[0]; S.pz = q[1]; st.trail = TR.length; goFar(); } };

  /* ───── 1. 푸른 옷 ───── */
  const fade = (v) => { const f = document.getElementById('fade'); if (f) f.style.opacity = v; };
  function changeRobe(byHelp) { if (st.ph !== 'robe') return; st.ph = 'change'; st.t = 0; S.frozen = true; st.robe = byHelp ? 'help' : 'self'; Tg.d47robe = st.robe; fade(1); SFX.page();
    if (byHelp) cmd('내관', '전하, 신이 입혀 드리겠습니다.', 2.4);
    later(1.0, () => { wearBlue(); S.pdir2 = 0; st.cutN = 2; fade(0); cmd('', '붉은 곤룡포를 벗고 — 푸른 옷을 입었다.', 3.4); });
    later(4.8, () => { st.ph = 'walk'; st.t = 0; S.frozen = false; st.follow = true; S.yawT = Math.PI / 2 - 0.3; ppl.talk(choi, '전하, 서문까지 신이 곁에서 걷겠습니다.', 3.4);
      if (!early) later(1.2, () => ppl.talk(kim, '…신은 여기 남겠습니다.', 3)); say('서문까지 — 길가에 성 안 사람들이 서 있다', 'w0', 3.4); }); }

  /* ───── 2. 서문까지 · 3. 뒤를 돌아본다 ───── */
  function arriveGate() { if (st.ph !== 'walk') return; st.ph = 'gate'; st.t = 0; SFX.drum(0.5); cmd('장수', early ? '…전하, 정말 여시겠습니까?' : '전하, 서문입니다.', 3);
    later(1.4, () => say('문 앞에서 — 뒤를 돌아본다 (고리에 가만히 서기 · Space 꾹)', 'g0', 3.6)); }
  const lbEye = [gIn[0] + dOut[0] * 0.9 + pp[0] * 1.0, gyy(gIn) + 4.3, gIn[1] + dOut[1] * 0.9 + pp[1] * 1.0];
  function lookBack(byHelp) { if (st.ph !== 'gate' || st.looked) return; st.looked = byHelp ? 'helped' : 'looked'; Tg.d47 = st.looked; c.setScope(false);
    st.ph = 'look'; st.t = 0; S.frozen = true; st.lbI = -1; st.lbT = 0; choi.tx = gIn[0] - pp[0] * 1.6 + dOut[0] * 0.6; choi.tz = gIn[1] - pp[1] * 1.6 + dOut[1] * 0.6;
    FOL.slice(1).forEach((p, i) => { const k = 2.2 + Math.floor(i / 2) * 0.9, sd = i % 2 ? 2.3 : -2.6; p.tx = gIn[0] + dOut[0] * k + pp[0] * sd; p.tz = gIn[1] + dOut[1] * k + pp[1] * sd; }); S.pdir2 = Math.atan2(road.at(RL - 12)[0] - S.px, road.at(RL - 12)[1] - S.pz);
    const q = road.at(RL - 6); st.lk = [q[0], gyy(q) + 1.4, q[1]]; st.cutN = 2; SFX.wind(); say('뒤를 돌아본다 — 성 안 사람들이 서 있다', 'lb0', 3); }
  function lookStep(dt) { st.lbT += dt;
    if (st.lbI < 0) { const s = Math.max(RL * 0.2, RL - 6 - st.lbT * 12), q = road.at(s); st.lkT = [q[0], gyy(q) + 1.3, q[1]]; if (st.lbT > 3.2) { st.lbI = 0; st.lbT = 0; sayLB(); } return; }
    const L = LB[st.lbI]; if (L) st.lkT = [L.p.m.position.x, L.p.m.position.y + 1.0, L.p.m.position.z];
    if (st.lbT > (L && L === MAKL ? 5 : 3.6)) { st.lbI++; st.lbT = 0; if (st.lbI < LB.length) sayLB(); else openGate(); } }
  function sayLB() { const L = LB[st.lbI]; if (!L) return; ppl.talk(L.p, L.text, L === MAKL ? 4.8 : 3.4); if (L === MAKL) cmd(L.who, L.text, 4.6); }

  /* ───── 4. 성문이 열린다 · 산길 ───── */
  function openGate() { st.ph = 'open'; st.t = 0; S.frozen = true; S.pdir2 = faceOut; SFX.door(); st.cutN = 2; cmd('장수', '서문을 연다!', 2.6); }
  function opened() { setGates({ W: true }); st.ph = 'trail'; st.t = 0; S.frozen = false; S.pdir2 = faceOut; S.yawT = S.yaw = faceIn + 1.35; ppl.talk(choi, '…가시지요, 전하.', 2.6); say('성문 밖 — 산길을 따라 노란 고리로', 't0', 3); }
  function trailStep() { st.trail++; SFX.crunch(); if (st.trail === 2) ppl.talk(choi, '발밑을 조심하십시오.', 2.4); if (st.trail >= TR.length) goFar(); }

  /* ───── 5. 멀리서: 강가의 높은 단 ───── */
  const crumbs = [[S.px, S.pz]];
  function goFar() { if (st.ph === 'far') return; st.ph = 'far'; c.meet('dan'); st.t = 0; S.frozen = true; fade(1);
    later(1.3, () => { S.px = app0[0]; S.pz = app0[1]; S.pdir2 = faceOut; crumbs.length = 0; for (let i = 14; i >= 0; i--) crumbs.push([app0[0] - dOut[0] * i * 0.7, app0[1] - dOut[1] * i * 0.7]);
      FOL.forEach((p, i) => { const q = crumbs[Math.max(0, crumbs.length - 3 - i * 2)]; p.x = p.tx = q[0] + pp[0] * (i ? (i % 2 ? 0.8 : -0.8) : 1.4); p.z = p.tz = q[1] + pp[1] * (i ? (i % 2 ? 0.8 : -0.8) : 1.4); });
      kim.m.visible = !early; if (!early) { kim.x = kim.tx = kimW[0]; kim.z = kim.tz = kimW[1]; kim.ry = faceOut; kim.look = null; kim.yAt = () => (st.ph === 'far' ? wTop : null); }
      if (wallMan) wallMan.m.visible = true;
      c.setLight({ fog: [L0.fog[0], late ? 120 : 200, late ? 640 : 1000], snow: late ? [0.3, 0.6] : L0.snow, exp: kept ? 1.14 : L0.exp });
      st.farT = 0; st.cutN = 2; fade(0); }); }
  function farStep(dt) { const t0f = st.farT; st.farT += dt; const T = st.farT, hit = (k) => t0f < k && T >= k;
    const d = dist(S.px, S.pz, foot[0], foot[1]); if (d > 0.3) { const v = Math.min(d, 2.6 * dt); S.px += (foot[0] - S.px) / d * v; S.pz += (foot[1] - S.pz) / d * v; S.moving = true; S.pdir2 = faceOut; } else S.moving = false;
    if (hit(2.4)) cmd('', '강가에 높은 단이 있다. 그 위에 청나라 황제가 앉아 있다.', 4.4);
    if (hit(8)) st.cutN = 0;
    if (hit(12)) cmd('최명길', '(낮게) 전하, 백성은 살았습니다.', 5);
    if (hit(18.5)) { st.cutN = 2; cmd('', early ? '김상헌은 북문으로 떠났다. 성벽 위 군사가 등을 돌린다 — 「싸워 보지도 않았다.」' : '김상헌은 성벽 위에 남아 — 먼 산을 본다.', 5); }
    if (hit(25)) { st.cutN = 2; card(E.name, ({ kept: '가장 많은 사람이 함께 성문을 나섰다.', forty7: '많이 잃었지만 성은 무너지지 않았다.', late: '쌀이 떨어지고 성벽이 무너진 뒤에야 문을 열었다.', early: '사람은 살렸다. 그러나 「싸워 보지도 않았다.」' })[KEY], 6.4, `${dayK} · 성문을 나서다`); }
    if (hit(32)) finish(); }
  function farShot() { const T = st.farT, py = H(S.px, S.pz), snap = st.cutN > 0; if (snap) st.cutN--;
    if (T < 8) return { pos: [S.px - dOut[0] * 19 + pp[0] * 5, py + 11, S.pz - dOut[1] * 19 + pp[1] * 5], look: [ALT[0], ALTY + 6, ALT[1]], fov: fv(44), snap };
    if (T < 18.5) { const mx = (S.px + ALT[0]) / 2, mz = (S.pz + ALT[1]) / 2; return { pos: [ALT[0] + pp[0] * 92 - dOut[0] * 66, ALTY + 72, ALT[1] + pp[1] * 92 - dOut[1] * 66], look: [mx, ALTY + 2, mz], fov: fv(40) }; }
    if (T < 25) { const wide = c.cam.aspect < 1, lat = wide ? 0.9 : 2.2; return { pos: [kimW[0] - dOut[0] * 5.5 + pp[0] * lat, wTop + 4.0, kimW[1] - dOut[1] * 5.5 + pp[1] * lat], look: [ALT[0], ALTY, ALT[1]], fov: wide ? 60 : 36, snap }; }
    const k = Math.min(1, (T - 25) / 7); return { pos: [G.x - dOut[0] * (6 + k * 8) + pp[0] * 5, gyy([G.x, G.z]) + 16 + k * 10, G.z - dOut[1] * (6 + k * 8) + pp[1] * 5], look: [ALT[0], ALTY + 16, ALT[1]], fov: c.cam.aspect < 1 ? 62 : 44, snap }; }

  /* ───── 할 일 ───── */
  const past = (ph) => ['gate', 'look', 'open', 'trail', 'far', 'end'].indexOf(st.ph) >= ['gate', 'look', 'open', 'trail', 'far', 'end'].indexOf(ph);
  ch.optHead = '골라서 할 일 — 지나는 길에';
  ch.speedK = () => (st.ph === 'walk' || st.ph === 'trail' ? 0.78 : 1);   /* 마지막 길은 천천히 */
  ch.tasks = () => [
    { id: 'robe', t: '푸른 옷으로 갈아입는다', req: true, done: () => !!st.robe, at: () => (st.ph === 'robe' ? deskPad : null), how: '서안 앞 노란 고리에 가만히 서기', tag: '👘 푸른 옷', wait: st.ph !== 'robe' },
    { id: 'mak', t: mak === 'lost' ? '막동이 자리 — 동무가 서 있다' : mak === 'hurt2' ? '들것 위의 막동이' : '막동이 곁에 선다', req: false, done: () => !!st.heard.mak, gone: () => !st.heard.mak && past('gate'), at: () => (st.ph === 'walk' ? [makSpot[0], makSpot[1]] : null), can: () => st.ph === 'walk', how: '파란 고리에 가만히 서기', tag: '🧒 막동이' },
    ...(early ? [] : [{ id: 'kim', t: '김상헌에게 — 마지막 인사', req: false, done: () => !!st.heard.kim, gone: () => !st.heard.kim && past('gate'), at: () => (st.ph === 'walk' ? kimSpot : null), can: () => st.ph === 'walk', how: '파란 고리에 가만히 서기', tag: '김상헌' }]),
    { id: 'gate', t: '서문까지 걷는다', req: true, done: () => past('gate'), at: () => (st.ph === 'walk' ? gIn : null), how: '길을 따라 — 서문 안쪽 노란 고리', tag: '🚪 서문', wait: st.ph !== 'walk' },
    { id: 'look', t: '뒤를 돌아본다', req: true, done: () => !!st.looked, at: () => (st.ph === 'gate' ? gIn : null), how: '서문 앞 고리에 가만히 서기 — 또는 Space 꾹', tag: '🔙 뒤를 돌아본다', wait: st.ph !== 'gate' },
    { id: 'trail', t: '성문 밖 산길을 내려간다', req: true, done: () => st.trail >= TR.length, at: () => (st.ph === 'trail' ? TR[Math.min(st.trail, TR.length - 1)] : null), how: () => `산길 노란 고리 (${st.trail}/${TR.length})`, n: () => [st.trail, TR.length], tag: '👣 산길', wait: st.ph !== 'trail' }];
  ch.job = () => {
    if (st.ph === 'robe' && near(deskPad, 2.4)) return { key: 'robe', label: '👘 푸른 옷으로 갈아입는다', need: 1.6, fn: () => changeRobe(false) };
    if (st.ph === 'walk') {
      if (!st.heard.mak && near(makSpot, 2.2)) return { key: 'mak', label: '🧒 곁에 선다', need: 1.0, fn: () => { st.heard.mak = 1; Tg.d47mak = 1;
        if (mak === 'ok') { ppl.talk(makP, promise ? '전하! 정말 함께 나가는 거죠?' : '전하, 저도 따라갈게요.', 3.2); makP.pose = 'stand'; }
        else if (mak === 'hurt') ppl.talk(makP, '북문 밖에서 다쳤지만… 돌아왔어요.', 3.4);
        else if (mak === 'hurt2') { ppl.talk(makLie, '…전하.', 2.4); later(2.4, () => ppl.talk(makF, '크게 다쳤지만 살았습니다. 저희가 들고 나갑니다.', 3.4)); }
        else ppl.talk(makF, '막동이가 늘 전하 이야기를 했어요.', 3.4); } };
      if (!early && !st.heard.kim && near(kimSpot, 2.2)) return { key: 'kim', label: '🙇 김상헌 곁에 선다', need: 1.0, fn: () => { st.heard.kim = 1; Tg.d47kim = 1; ppl.talk(kim, '전하… 신은 여기서 먼 산을 보겠습니다. 부디.', 3.8); } };
      if (near(gIn, 2.6)) return { key: 'gate', label: '🚪 서문 앞에 선다', need: 0.8, fn: arriveGate }; }
    if (st.ph === 'gate' && near(gIn, 3)) return { key: 'look', label: '🔙 뒤를 돌아본다', need: 1.4, fn: () => lookBack(false) };
    if (st.ph === 'trail' && st.trail < TR.length && near(TR[st.trail], 2.4)) return { key: 'tr' + st.trail, label: '👣 한 걸음씩', need: 0.25, fn: trailStep };
    return null; };
  /* Space 꾹: 서문 앞에서 뒤(성 안)를 본다 */
  const mid = road.at(RL * 0.55);
  c.addTarget({ x: mid[0], y: gyy(mid), z: mid[1], need: 0.8, wide: 0.7, range: 200, labelY: 3.2, off: () => st.ph !== 'gate', label: () => '👥 성 안 사람들', onSeen: () => lookBack(false) });
  ch.eye = () => (st.ph === 'gate' && near(gIn, 4) ? [gIn[0] + dOut[0] * 1.2, gyy(gIn) + 2.4, gIn[1] + dOut[1] * 1.2] : null);
  ch.scopeYaw = () => Math.atan2(mid[0] - gIn[0], mid[1] - gIn[1]); ch.scopePitch = -0.08;
  ch.scopeHint = '← → 로 둘러보기 — 성 안 사람들 쪽으로';

  /* ───── 매 틀 ───── */
  function crumb() { const l = crumbs[crumbs.length - 1]; if (!l || dist(S.px, S.pz, l[0], l[1]) > 0.6) { crumbs.push([S.px, S.pz]); if (crumbs.length > 240) crumbs.shift(); } }
  const back = (k) => crumbs[Math.max(0, crumbs.length - 1 - k)];
  function follow() { const h0 = back(4), hd = Math.atan2(S.px - h0[0], S.pz - h0[1]), px = Math.cos(hd), pz = -Math.sin(hd);
    const q = back(2); choi.tx = q[0] + px * 1.3; choi.tz = q[1] + pz * 1.3;
    FOL.slice(1).forEach((p, i) => { const b = back(5 + i * 2), s = i % 2 ? 0.9 : -0.9; p.tx = b[0] + px * s; p.tz = b[1] + pz * s; }); }
  ch.update = (dt) => {
    st.t += dt; crumb();
    if (st.follow && st.ph !== 'look' && st.ph !== 'open') follow();
    if (st.ph === 'robe' || st.ph === 'intro') { nae.tx = desk[0] + 1.6; nae.tz = desk[1] + 1.2; }
    if (st.ph === 'walk') for (const w of WL) if (!w.done && dist(S.px, S.pz, w.p.x, w.p.z) < 4.4) { w.done = true; ppl.talk(w.p, w.text, 3); }
    if (st.ph === 'look') lookStep(dt);
    if (st.ph === 'open') { if (fort.doors.W) fort.doors.W.set(Math.min(1, st.t / 2.6)); if (st.t > 3.8) opened(); }
    if (st.ph === 'far' && st.farT >= 0) farStep(dt);
    if (st.lk && st.lkT) for (let i = 0; i < 3; i++) st.lk[i] += (st.lkT[i] - st.lk[i]) * Math.min(1, dt * 3.2);
    pads.desk.m.visible = st.ph === 'robe'; pads.gate.m.visible = st.ph === 'walk' || st.ph === 'gate'; pads.mak.m.visible = st.ph === 'walk' && !st.heard.mak; if (pads.kim) pads.kim.m.visible = st.ph === 'walk' && !st.heard.kim;
    TR.forEach((q, i) => { pads['tr' + i].m.visible = st.ph === 'trail' && i === st.trail; }); };
  const nCam = ringAt(N.ang, 0.74), eW = ringAt(0.47, 0.86), eWall = ringAt(0.5, 0.99);
  const fv = (f) => (c.cam.aspect < 1 ? Math.min(66, f * 1.45) : f);
  ch.cine = () => {
    const snap = st.cutN > 0 && st.ph !== 'far'; if (snap) st.cutN--;
    if (st.ph === 'leave') return { pos: [nCam[0], gyy(nCam) + 6, nCam[1]], look: [kim.x, H(kim.x, kim.z) + 1.4, kim.z], fov: 44, snap: st.t < 0.1 };
    if (st.ph === 'ruin') return { pos: [eW[0], gyy(eW) + 6, eW[1]], look: [eWall[0], gyy(eWall) + 1.5, eWall[1]], fov: fv(48), snap: st.t < 0.1 };
    if (st.ph === 'change' && st.t > 0.95) { const py = H(S.px, S.pz); return { pos: [S.px + 0.5, py + 2.0, S.pz + 4.4], look: [S.px, py + 1.1, S.pz], fov: 38, snap }; }
    if (st.ph === 'look') return { pos: lbEye, look: st.lk, fov: fv(st.lbI >= 0 ? 38 : 48), snap };
    if (st.ph === 'open') { const o = at(-12, -2.5), f = at(14, 0); return { pos: [o[0], gyy(o) + 3.6, o[1]], look: [f[0], gyy(f) + 2.4, f[1]], fov: fv(50), snap }; }
    if (st.ph === 'far' && st.farT >= 0) return farShot();
    return null; };
  ch.tags = (put) => {
    if (st.ph === 'robe') put(folded.position.x, folded.position.y + 0.7, folded.position.z, '👘 푸른 옷', 'hot');
    if (st.ph === 'walk') { put(G.x, gyy([G.x, G.z]) + 9, G.z, '🚪 서문'); if (!st.heard.mak && dist(S.px, S.pz, makSlot[0], makSlot[1]) < 30) { const m = makP || makF; if (m) put(m.x, H(m.x, m.z) + 2.6, m.z, mak === 'lost' ? '🧒 막동이 자리' : '🧒 막동이'); } }
    if (st.ph === 'far' && st.farT > 3 && st.farT < 32) { put(S.px, H(S.px, S.pz) + 3.2, S.pz, '임금', 'hot'); if (st.farT < 18.5) put(ALT[0], altTop + 2, ALT[1], '강가의 높은 단'); } };
  ch.mini = (g, k, MX, MZ) => { const dot = (q, col) => { g.fillStyle = col; g.beginPath(); g.arc(MX(q[0]), MZ(q[1]), 5, 0, 6.28); g.fill(); };
    if (st.ph === 'robe') dot(deskPad, '#e8a020'); if (st.ph === 'walk' || st.ph === 'gate') dot(gIn, '#e8a020'); if (st.ph === 'trail') dot(TR[Math.min(st.trail, TR.length - 1)], '#e8a020'); if (st.ph === 'walk' && !st.heard.mak) dot(makSpot, '#4aa0e0'); };
  ch.bot = { desk: () => deskPad, gate: () => gIn, trail: () => TR[Math.min(st.trail, TR.length - 1)], mak: () => makSpot, kim: () => kimSpot, road: () => road, E: () => E, LB: () => LB.map((q) => q.who + ':' + q.text), counts: () => ({ sol: sols.length, grp: gs.length, folk: folkC.length, named: Object.keys(NAMED) }) };

  function finish() {
    if (st.done) return; st.done = true; st.ph = 'end'; S.frozen = false; S.moving = false; Tg.d47end = KEY;
    S.zoom = 5.5; S.yaw = S.yawT = faceIn;   /* 결과 판이 뜨기 전에도 멀리서 — 가까운 임금을 보이지 않는다 */
    const n = E.sol + E.folk, makLine = { ok: '막동이가 군사들 사이에 서 있었다.', hurt: '막동이가 다리를 절며 서 있었다.', hurt2: '막동이는 크게 다쳐 들것에 누운 채 동무들과 함께였다.', lost: '막동이 자리에는 동무가 막동이의 전립을 들고 서 있었다.' }[mak];
    S.tags.diary = { ...(S.tags.diary || {}), d47: `${dayK} — 푸른 옷을 입고 서문을 나섰다. 길가에 ${n}명이 서 있었다.${st.looked === 'looked' ? ' 문 앞에서 뒤를 돌아보았다.' : ''}${early ? ' 김상헌은 북문으로 떠났다.' : ' 김상헌은 성 안에 남았다.'}` };
    endChapter({ head: E.name, v0, t0, delay: 2.2,
      marks: [{ t: st.robe === 'self' ? '푸른 옷을 스스로 입었다' : '내관이 옷을 입혀 주었다', ok: st.robe === 'self' }, { t: st.looked === 'looked' ? '뒤를 돌아보았다' : '내관의 말에 뒤를 돌아보았다', ok: st.looked === 'looked' }, { t: '막동이 곁에 섰다', ok: !!st.heard.mak }, ...(early ? [] : [{ t: '김상헌에게 인사했다', ok: !!st.heard.kim }]), { t: '산길을 걸어 내려갔다', ok: !Tg.d47Help || st.help === 0 }],
      lines: [`${dayK} 아침 — 붉은 곤룡포 대신 푸른 옷을 입었다.${early ? ' 김상헌은 「싸워 보지도 않고…」 하며 북문으로 떠났다.' : ''}`,
        `서문까지 가는 길 양쪽에 군사 ${E.sol}명 · 백성 ${E.folk}명(백 명 가운데)이 서 있었다.${early ? ' 군사들은 등을 돌리고 서 있었다.' : late ? ' 동쪽 성벽은 무너졌고, 사람들은 듬성듬성 떨며 서 있었다.' : kept ? ' 길이 꽉 찼고, 구름 사이로 해가 났다.' : ''} ${makLine}`,
        st.looked === 'looked' ? `문 앞에서 뒤를 돌아보았다 — 「${(LB[LB.length - 1] || { text: '…' }).text}」` : '내관의 말에 뒤를 돌아보았다.',
        '성문이 열리고, 산길을 걸어 내려갔다. 강가의 높은 단 아래에서 임금은 눈밭의 작은 점이 되었다.',
        E.line],
      quotes: [['최명길', '전하, 백성은 살았습니다.'], ['김상헌', early ? '싸워 보지도 않고 문을 여시다니…' : '(성벽 위에서 먼 산을 본다) ……'], mak === 'lost' ? ['막동이 동무', '막동이 몫까지 서 있었어요.'] : ['막동이', mak === 'hurt2' ? '…전하, 저도 나왔어요.' : promise ? '전하가 약속을 지키셨어!' : '집에… 갈 수 있을까?'], ['백성', early ? '살았다… 그런데 군사들 얼굴이 무서워.' : '이 뒤로 많은 사람이 청나라로 끌려갔다고 한다.']],
      pass: ['👥 함께 성문을 나선 사람 — 다음 장에서 백 명 가운데 센다', '🔒 병사 판(막동이) · 백성 판(분이)이 이 아침을 이어 받는다'],
      hist: `<b>진짜 역사는</b> — 추위와 배고픔으로 전쟁 상황이 더욱 어려워지자 결국 인조는 청에 항복했다. 청과 조선은 임금과 신하의 관계를 맺었고, 왕자를 비롯한 많은 백성이 청에 인질과 포로로 끌려갔다(사회 5-2 지도서 198쪽).<br><small>푸른 옷 · 서문으로 나선 길 · 길가에 선 사람들과 그 말 · 강가의 높은 단(전해 오는 이야기로는 「삼전도」 — 지도서에서 찾지 못했다 ✋) · 「마흔이레」라는 날수 · 막동이 · 모든 숫자는 놀이로 꾸민 것이다.${early ? ' 「너무 이른 문」은 실제로 없었던 일이다.' : ''}</small>` });
  }
  ch.dispose = () => { wearRed(); fade(0); S.frozen = false; S.zoom = 1; for (const [o, i] of hidT) { try { o.setVisibleAt(i, true); } catch (e) { /* 그대로 */ } } hidT.length = 0; };
  return ch;
}
