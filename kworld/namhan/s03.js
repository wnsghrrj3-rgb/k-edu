/* 남한산성 · 병사 판 사흘째 「솜옷」(큰판셋 C-6 · 차례 4 — 막동이 열일곱 살 · 동쪽 성벽)
   흐린 낮 — 군관이 「명령이 내려왔다(임금께서 성을 돌아보신다 · 제 자리를 지켜라)」 → 동무 셋과 인사(강 포수 · 돌쇠 · 석이 형) →
   보초(보초 자리에 가만히 서면 졸음 · 추위가 오르고, 성벽 따라 걸으면 졸음이 내린다 · 군관이 살피러 온다) — 그 사이 멀리 임금의 행차가 지나간다(고개를 숙일 뿐, 말은 못 건다) →
   돌 쌓기(돌무더기 → 동쪽 무너진 곳, 석이 형과 세 짐 · 임금 판에서 임금이 무너진 곳에 왔으면 임금이 돌 하나를 든다) →
   해 질 녘, 임금의 솜옷 명령(K.quilt)이 내려온다: sol 모두 솜옷 · half 반만(누가 입을까 — 돌쇠 · 석이 형과 번갈아 · 내가) · folk 「백성에게 먼저 갔대」 · none 대신들의 헌 옷.
   넘기는 값: s03coat('all' | 'dol' | 'share' | 'keep' | 'none' | 'robe') · coatMe · s03watch · kline.s03 · diary.s03 · bond. 한 줄 가운데 슬래시 두 개 주석 금지. */
export default function s03(c) {
  const { S, THREE, scene, me, say, cmd, val, pad, pads, ppl, choose, SFX, GATES, FIRES, TENTS, later, endChapter, H, fort, ringAt, ART, art, K } = c;
  const clone = (v) => JSON.parse(JSON.stringify(v)), v0 = clone(S.v), t0 = clone(S.tags), SHIFT = 50;
  const Q = K.quilt || 'sol';
  const ch = { title: '솜옷', place: '동쪽 성벽 · 군막', when: '사흘째 · 흐린 낮', goal: '동쪽 성벽 군사의 하루 — 보초를 서고, 무너진 곳에 돌을 쌓는다', len: 240, idle: '', miniR: [262, 162, 362, 278] };
  const st = { ph: 'intro', met: {}, onPost: false, shift: 0, lapTo: 'beat', laps: 0, doze: 0, tour: -1, tourDone: false, check: false, carry: 0, loads: 0, kingStone: false, coat: false, coatK: '', done: false, t: 0 };
  ch.st = st;
  const DAYL = { sun: [0xeef0fa, 1.35], hemi: [0xe2e8f2, 1.4, 0x86909e], fog: [0xcdd5df, 70, 400], sky: [0x95a3b4, 0xdce2e8, 0xf2f2ee, [-0.4, 0.45, 0.4], 0.18], clouds: [0xe4e8ee, 0.95], exp: 1.06, snow: [0.18, 0.35] };
  c.setLight(DAYL);
  const hud = () => c.kingCmd(S.kcmd);
  const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L2)); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };

  /* ───── 자리: 동쪽 성벽 · 군막 ───── */
  const EF = FIRES.find((f) => f.k === 'e'), GE = GATES.E;
  const TE = TENTS.filter((t) => Math.hypot(t[0] - GE.ix, t[1] - GE.iz) < 34), tA = TE[0] || [EF.x - 4, EF.z + 4], tB = TE[1] || [EF.x - 10, EF.z + 16];
  const post = ringAt(0.03, 0.95), beat = ringAt(-0.13, 0.95), pile = ringAt(0.36, 0.84);
  const brk = fort.brokenSeg ? ringAt(fort.brokenSeg.th, 0.945) : ringAt(0.47, 0.945), brkTh = fort.brokenSeg ? fort.brokenSeg.th : 0.47;
  const yard = [tA[0] - 6, tA[1] + 1.5];
  S.px = yard[0] - 5; S.pz = yard[1] + 1; S.pdir2 = Math.atan2(1, 0); ch.yaw = S.pdir2 + Math.PI;
  const coatAt = [tA[0] - 3.2, tA[1] + 3.4], coatSpot = Q === 'folk' ? [EF.x - 2.8, EF.z + 0.4] : coatAt;

  /* ───── 사람: 군관 · 동무 셋 · 석수 · 성벽의 군사들 ───── */
  const off = ppl.cast('gen', yard[0] + 2.4, yard[1] - 0.6, -Math.PI / 2, { name: '군관', shirt: 0x34446a, pants: 0x2a2a34 }); off.quiet = true; off.look = 'me'; off.speed = 3.6;
  const kang = ppl.cast('gen', EF.x - 2.4, EF.z - 1.2, -1.2, { name: '강 포수', shirt: 0x5e4e3a, pants: 0x3e3428, hairC: 0xd8d2c4, mood: 'soft' });
  const dol = ppl.cast('sol', tA[0] - 2.6, tA[1] + 3.4, -Math.PI / 2, { name: '돌쇠', shirt: 0x7a6a50, spear: false, small: 0.93 });
  const seok = ppl.cast('sol', pile[0] - 1.6, pile[1] - 0.8, 0.4, { name: '석이 형', shirt: 0x5e6252, spear: false });
  const FR = { kang, dol, seok }; for (const k in FR) { FR[k].quiet = true; FR[k].look = 'me'; } seok.pose = 'bent'; kang.pose = 'sit';
  const NAME = { kang: '👴 강 포수', dol: '🧒 돌쇠', seok: '🧑 석이 형' };
  const masons = [[-1.8, 1.2], [1.6, -1.4]].map(([dx, dz]) => { const p = ppl.cast('mason', brk[0] + dx, brk[1] + dz, 0); p.pose = 'bent'; p.quiet = true; return p; });
  for (const a of [-0.36, -0.28, 0.12, 0.3]) { const [x, z] = ringAt(a, 0.955); const p = ppl.cast('sol', x, z, Math.atan2(Math.cos(a), Math.sin(a)) + Math.PI, { spear: true }); p.quiet = true; }
  for (const [dx, dz] of [[2.2, -1], [-1.6, 2.2]]) { const p = ppl.cast('sol', tB[0] + dx, tB[1] + dz, Math.random() * 6, { spear: false }); p.quiet = true; p.pose = 'sit'; }

  /* 임금의 행차(멀리 성벽 안쪽 길) — 말은 못 건다 */
  const TP = [ringAt(-0.27, 0.8), ringAt(-0.1, 0.8), ringAt(0.02, 0.8), ringAt(0.16, 0.81), [GE.ix - 3, GE.iz - 1]];
  const king = ppl.cast('king', TP[0][0], TP[0][1], 0); king.speed = 2.1;
  const kingNae = ppl.cast('nae', TP[0][0] - 1.4, TP[0][1] - 1.2, 0); kingNae.speed = 2.1;
  const kingG = [[-1.2, -2.6], [1.3, -2.4], [0, 2.4]].map(([dx, dz], i) => { const p = ppl.cast(i === 2 ? 'gen' : 'sol', TP[0][0] + dx, TP[0][1] + dz, 0, i === 2 ? {} : { spear: true }); p.speed = 2.1; return p; });
  const TOUR = [king, kingNae, ...kingG]; for (const p of TOUR) { p.quiet = true; p.m.visible = false; } let tourI = 1;

  /* ───── 꾸밈: 돌무더기 · 무너진 곳의 쌓인 돌 · 보초 자리 · 군막 둘레 ───── */
  const stoneG = new THREE.BoxGeometry(0.72, 0.42, 0.52), stoneM = new THREE.MeshStandardMaterial({ color: 0x9c968a, roughness: 0.95 });
  const mkStone = () => { if (ART.nh_stone) return art('nh_stone'); /* 다듬은 성돌(블렌더) — 크기 · 원점은 예전 상자와 같다 */ const m = new THREE.Mesh(stoneG, stoneM); m.castShadow = true; m.receiveShadow = true; return m; };
  fort.put('nh_rubble', pile[0] + 1.2, pile[1] + 0.6, 0.4, 1, () => { const g = new THREE.Group(); for (let i = 0; i < 9; i++) { const s = mkStone(); s.position.set((i % 3 - 1) * 0.8, 0.21 + Math.floor(i / 3) * 0.3, ((i * 7) % 3 - 1) * 0.5); s.rotation.y = i * 0.7; g.add(s); } return g; });
  fort.put('nh_rubble', brk[0] + 1.4, brk[1] - 0.6, 1.2, 0.8, [1.8, 0.6, 1.2, 0x9c968a]);
  const brOut = ringAt(brkTh, 0.982), brLat = [-(brOut[1] - c.C[1]), brOut[0] - c.C[0]], bl = Math.hypot(...brLat); brLat[0] /= bl; brLat[1] /= bl;
  const placed = [];
  function addStones(n) { for (let i = 0; i < n; i++) { const k = placed.length, row = Math.floor(k / 4), col = (k % 4) - 1.5, s = mkStone(), x = brOut[0] + brLat[0] * col * 0.8, z = brOut[1] + brLat[1] * col * 0.8; s.position.set(x, H(x, z) + 0.21 + row * 0.42, z); s.rotation.y = Math.atan2(brLat[0], brLat[1]) + (k % 3 - 1) * 0.12; scene.add(s); placed.push(s); } }
  fort.put(ART.nh_torch_post ? 'nh_torch_post' : 'nh_lantern_post', post[0] - 0.6, post[1] - 1.8, 0, 1, [0.18, 2.2, 0.18, 0x5a4030]);
  fort.put('nh_flag', beat[0] - 1, beat[1], 0.3, 0.8, null, { flag: 0x2f5fa8 });
  fort.put('nh_wood_pile_s', EF.x + 2.2, EF.z + 1.6, 0.6, 1, [1.6, 0.9, 1.2, 0x8a6440]);
  fort.put('nh_jar_group', tA[0] + 2.2, tA[1] - 2.8, 0.4, 1, [1.4, 0.9, 1, 0x6a4a3a]);
  const ember = c.makeFire(EF.x, EF.z, { light: false, s: 0.7 }); ember.level = 0.35;
  /* 들고 가는 돌(내 손 · 석이 형 손) */
  const myStone = mkStone(); myStone.position.set(0, 1.05, 0.42); myStone.visible = false; me.add(myStone);
  const sStone = mkStone(); sStone.position.set(0, 1.05, 0.42); sStone.visible = false; seok.m.add(sStone);
  /* 솜옷 더미(해 질 녘) */
  const coatPile = new THREE.Group(); coatPile.visible = false; scene.add(coatPile);
  { const cols = Q === 'none' ? [0x9a3a30, 0x34486a, 0x4a6050, 0x6a4a6a, 0x9a3a30] : [0xece4d0, 0xe0d6be, 0xd8ccb2, 0xece4d0, 0xe4dac4, 0xd8ccb2]; const n = Q === 'half' ? 2 : Q === 'folk' ? 0 : cols.length;
    for (let i = 0; i < n; i++) { const AR = !!ART.nh_coat_fold, m = AR ? art('nh_coat_fold', { cloth: cols[i % cols.length] }) : new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.24, 0.8), new THREE.MeshStandardMaterial({ color: cols[i % cols.length], roughness: 1 })); m.position.set((i % 2) * 0.3 - 0.15, (AR ? 0 : 0.12) + i * 0.24, (i % 3) * 0.08); m.rotation.y = i * 0.35; m.castShadow = true; coatPile.add(m); }
    coatPile.position.set(coatAt[0] + 1.2, H(coatAt[0], coatAt[1]), coatAt[1] - 1); }
  const robes = [];   /* 대신들의 헌 옷(사람에게 입힌 것 — 날이 끝나면 벗긴다) */
  const wear = (p, col) => { if (!ART.nh_robe_official) return; const a = art('nh_robe_official', { robe: col }); (p.m || p).add(a); robes.push([p.m || p, a]); };
  const quiltOn = (p, v = true) => { const m = p.m || p; if (m.userData.quilt) m.userData.quilt.visible = v; };

  /* ───── 패드 ───── */
  const fp = (p, dx, dz) => [p.x + dx, p.z + dz];
  const FP = { kang: fp(kang, -1.9, 0.4), dol: fp(dol, -1.8, 0.3), seok: fp(seok, -1.6, -1.4) };
  for (const k in FP) pad('f_' + k, FP[k][0], FP[k][1], 0xffcf4d, 2.1);
  pad('post', post[0], post[1], 0xffcf4d, 2.4); pad('beat', beat[0], beat[1], 0x8ad0ff, 2.4);
  pad('pile', pile[0], pile[1], 0xffcf4d, 2.2); pad('breach', brk[0], brk[1], 0xff9a4d, 2.4); pad('coat', coatSpot[0], coatSpot[1], 0xffcf4d, 2.4);
  const near = (k, r) => pads[k] && Math.hypot(S.px - pads[k].x, S.pz - pads[k].z) < (r || pads[k].r + 0.5);
  const inZone = () => segD(S.px, S.pz, post, beat) < 5;

  /* ───── 처음: 명령이 내려왔다 ───── */
  ch.start = () => { S.frozen = true; c.kingCmd('제 자리를 지켜라(임금의 행차)'); SFX.drum(0.4);
    cmd('군관', '명령이 내려왔다! 오늘 임금께서 성을 돌아보신다. 모두 제 자리를 지켜라!', 4.2);
    later(4.6, () => ppl.talk(kang, '……(말없이 손짓한다) 이리 와라, 막동아.', 3.2));
    later(7.6, () => { S.frozen = false; st.ph = 'meet'; say('동무 셋에게 인사한다 — 노란 고리에 가만히 서기', 'm0', 3.4); }); };
  ch.cine = () => {
    if (st.ph === 'intro') return { pos: [S.px - 4.5, H(S.px, S.pz) + 3.2, S.pz + 3.5], look: [off.x, H(off.x, off.z) + 1.6, off.z], fov: 46 };
    if (st.tour >= 0 && !st.tourDone && st.tourC) { const kx = king.x, kz = king.z, dx = kx - S.px, dz = kz - S.pz, l = Math.hypot(dx, dz) || 1; return { pos: [S.px - dx / l * 5.4 + dz / l * 2.2, H(S.px, S.pz) + 3.4, S.pz - dz / l * 5.4 - dx / l * 2.2], look: [kx, H(kx, kz) + 1.4, kz], fov: 40 }; }
    if (st.kingC > 0) return { pos: [brk[0] - 8, H(brk[0], brk[1]) + 4.5, brk[1] - 5], look: [brk[0] + 1, H(brk[0], brk[1]) + 1.2, brk[1]], fov: 46 };
    if (st.coat && !st.done) { const m0 = coatSpot, y = H(m0[0], m0[1]); return { pos: [m0[0] - 1.6, y + 2.9, m0[1] - 5.2], look: [m0[0] - 0.6, y + 1.1, m0[1] + 1.8], fov: 46 }; }
    if (st.ph === 'dusk' && st.duskC > 0) return { pos: [coatAt[0] - 7, H(coatAt[0], coatAt[1]) + 3.4, coatAt[1] + 5], look: [off.x, H(off.x, off.z) + 1.5, off.z], fov: 46 };
    return null; };

  /* ───── 동무 셋 ───── */
  const MEET = {
    kang: () => { ppl.talk(kang, '말은 됐다. 손 내 봐라. …얼었구나.', 3.2); later(3.4, () => ppl.talk(kang, '보초는 서 있기만 하면 존다. 가끔 성벽 따라 걸어라.', 3.8)); kang.pose = 'stand'; },
    dol: () => { ppl.talk(dol, '막동아! 너도 열일곱이지? 나는 돌쇠.', 3); later(3.2, () => ppl.talk(dol, '우리 집엔 소가 두 마리 있어… 언제 집에 가나.', 3.6)); },
    seok: () => { ppl.talk(seok, '……(고개만 끄덕인다)', 2.4); later(2.6, () => ppl.talk(seok, '보초 끝나면 같이 돌 나르자. 무너진 데가 있다.', 3.6)); } };
  function meet(k) { if (st.met[k]) return; st.met[k] = 1; MEET[k](); val('bond', { [k]: 3 }, '처음 인사'); SFX.page();
    if (Object.keys(st.met).length >= 3) later(3.6, () => { if (st.ph !== 'meet') return; st.ph = 'post'; say('동쪽 성벽 보초 자리로 — 노란 고리', 'p0', 3); dol.tx = beat[0] + 1.2; dol.tz = beat[1] - 1; }); }

  /* ───── 보초 ───── */
  function onPost() { if (st.onPost) return; st.onPost = true; st.lapTo = 'beat'; gauge(true); SFX.drum(0.35);
    say('보초를 선다 — 가만히 서 있으면 졸음이 오른다. 파란 깃발까지 걸었다 오면 졸음이 달아난다', 'p1', 4.4); }
  function lap() { st.laps++; val('sleep', -12, '성벽 따라 걸었다', true); SFX.step(); popLine(st.lapTo === 'beat' ? '👣 성벽 끝 — 발을 구른다' : '👣 보초 자리로'); st.lapTo = st.lapTo === 'beat' ? 'post' : 'beat';
    if (st.lapTo === 'post' && st.laps % 2 === 1 && Math.hypot(S.px - dol.x, S.pz - dol.z) < 6) ppl.talk(dol, ['어이, 졸지 마! 나도 졸려 죽겠다.', '발가락이 있긴 한 거야?', '저 산 너머가 우리 집 쪽인데…'][Math.floor(st.laps / 2) % 3], 3); }
  let popT = 0; function popLine(t) { if (popT > 0) return; popT = 1.2; say(t, 'lap' + st.laps, 1.6); }
  function startTour() { st.tour = 0; for (const p of TOUR) p.m.visible = true; say('저쪽 — 사람들이 성벽 안쪽 길로 온다', 'tr0', 3); later(1.6, () => ppl.talk(dol, '…임금님 행차다!', 2.4)); }
  function tourMoment() { st.tourC = true; S.frozen = true; SFX.gong(); S.pdir2 = Math.atan2(king.x - S.px, king.z - S.pz);
    say('막동이가 고개를 깊이 숙였다 — 임금님 얼굴을 쳐다보면 안 된다', 'tr1', 3.6); for (const k in FR) FR[k].pose = FR[k].pose === 'sit' ? 'sit' : 'bent';
    later(3.8, () => ppl.talk(dol, '(작게) 저분이 임금님이야? …말 한마디 해 보고 싶다.', 3.6));
    later(7.6, () => { st.tourC = false; S.frozen = false; me.rotation.x = 0; for (const k in FR) if (FR[k].pose === 'bent') FR[k].pose = 'stand'; say('군사는 임금께 말을 걸 수 없다 — 멀리서 고개를 숙일 뿐', 'tr2', 3.4); S.tags.sawKing = 1; }); }
  function checkPost() { st.check = true; const ok = inZone() && S.v.sleep < 75;
    if (ok) { S.tags.s03watch = 'ok'; ppl.talk(off, '잘 서 있구나. 눈이 살아 있다.', 3); val('sleep', -6, '군관의 칭찬'); }
    else { S.tags.s03watch = 'doze'; ppl.talk(off, inZone() ? '졸았지! 보초가 졸면 성이 넘어간다!' : '보초가 자리를 비우면 어쩌나!', 3.2); val('cold', 6, '벌로 눈밭에 섰다'); }
    later(3.6, () => { off.tx = yard[0] + 2.4; off.tz = yard[1] - 0.6; }); }
  function endShift() { st.ph = 'stones'; st.onPost = false; gauge(false); SFX.drum(0.4); cmd('군관', '교대다! 석이와 동쪽 무너진 곳에 돌을 날라라. 세 짐!', 3.6);
    seok.pose = 'stand'; dol.tx = tA[0] - 2.6; dol.tz = tA[1] + 3.4; later(2, () => say('돌무더기에서 돌을 들고 → 무너진 곳(주황 고리)에 쌓는다', 's0', 3.6)); }

  /* ───── 돌 쌓기 ───── */
  function takeStone() { st.carry = 1; myStone.visible = true; sStone.visible = true; SFX.thunk(); if (st.loads === 0) ppl.talk(seok, '허리로 말고 다리로 들어라.', 2.6); }
  function putStone() { st.carry = 0; st.loads++; myStone.visible = false; sStone.visible = false; addStones(2); SFX.thunk(); val('cold', -4, '몸을 움직였다', true); val('sleep', -4, '', true); hud();
    ppl.talk(seok, ['하나.', '둘.', '셋. …됐다.'][st.loads - 1] || '됐다.', 1.8);
    if (st.loads === 2 && K.fixedE && !st.kingStone) kingAtBreach();
    if (st.loads >= 3) stonesDone(); }
  function kingAtBreach() { st.kingStone = true; st.tourDone = true; S.frozen = true; st.kingC = 9; for (const p of TOUR) { p.m.visible = true; } const kx = brk[0] - 2.4, kz = brk[1] + 2.4; king.x = king.tx = kx; king.z = king.tz = kz; kingNae.x = kingNae.tx = kx - 1.4; kingNae.z = kingNae.tz = kz + 1; kingG.forEach((p, i) => { p.x = p.tx = kx - 2 - i; p.z = p.tz = kz + 2.4; });
    say('임금님이 무너진 곳에 오셨다!', 'kb0', 2.6); later(2, () => { king.pose = 'bent'; ppl.talk(masons[0], '전하께서 손수…!', 2.6); });
    later(4.4, () => { king.pose = 'stand'; addStones(1); ppl.talk(seok, '…임금님이 돌을 드셨다.', 3); val('bond', { seok: 3 }, '같이 본 것'); });
    later(8.6, () => { S.frozen = false; S.tags.sawKingStone = 1; for (const p of TOUR) { p.tx = GE.ix - 3; p.tz = GE.iz - 1; } later(9, () => { for (const p of TOUR) p.m.visible = false; }); }); }
  function stonesDone() { st.ph = 'dusk0'; S.frozen = true; ppl.talk(seok, '오늘은 됐다. 고맙다, 막동아.', 3); val('bond', { seok: S.tags.stoneHelp ? 1 : 6 }, '돌을 같이 날랐다');
    later(3.4, dusk); }

  /* ───── 해 질 녘: 솜옷 명령 ───── */
  const QCMD = { sol: '솜옷은 군사 먼저', half: '솜옷은 반씩 나눈다', folk: '솜옷은 백성 먼저', none: '대신들 옷을 군사에게' };
  function dusk() { st.ph = 'dusk'; st.duskC = 5.6; S.frozen = true; SFX.gong();
    c.setLight({ sun: [0xffd2b0, 1.15], hemi: [0xd4d8e4, 1.2, 0x707684], fog: [0xc4c6d0, 60, 360], sky: [0x5e6e8e, 0xe4c8b0, 0xffb070, [-0.85, 0.1, 0.2], 0.6], clouds: [0xd8ccc4, 0.8], exp: 1.06, snow: [0.12, 0.3] });
    off.tx = coatAt[0] + 4.2; off.tz = coatAt[1] + 1.2; c.kingCmd(QCMD[Q] || QCMD.sol); coatPile.visible = Q !== 'folk';
    for (const k in FR) { FR[k].pose = 'stand'; } const g0 = Q === 'folk' ? [EF.x - 1.2, EF.z + 0.6] : coatAt; kang.tx = g0[0] - 1.2; kang.tz = g0[1] + 2.2; dol.tx = g0[0] + 0.6; dol.tz = g0[1] + 2.8; seok.tx = g0[0] - 2.6; seok.tz = g0[1] + 0.6;
    later(1.2, () => cmd('군관', ({ sol: '명령이 내려왔다! 솜옷은 군사들에게 먼저 — 모두 하나씩 받아라!', half: '명령이 내려왔다… 솜옷은 백성과 반씩 나눈다. 너희 넷에 둘이다.', folk: '명령이 내려왔다. 솜옷은 백성에게 먼저 갔다. …군사 몫은 없다.', none: '명령이 내려왔다! 솜옷이 없어 대신들의 옷을 걷었다. 하나씩 받아라.' })[Q] || '', 4.4));
    later(5.8, () => { S.frozen = false;
      if (Q === 'folk') { ppl.talk(dol, '백성에게 먼저 갔대? 우리는 얼어 죽으라고?', 3.4); later(3.6, () => ppl.talk(kang, '옳은 일이다. 아이들이 먼저 따뜻해야지.', 3.4)); later(7.4, () => say('화톳불 곁에 동무들과 붙어 앉는다 — 노란 고리', 'q0', 3)); }
      else say(Q === 'half' ? '솜옷 둘을 받아 온다 — 노란 고리' : '솜옷 더미에서 받는다 — 노란 고리', 'q0', 3); }); }
  function receive() { if (st.coat) return; st.coat = true; SFX.page();
    if (Q === 'sol') { quiltOn(me); for (const k in FR) quiltOn(FR[k]); st.coatK = 'all'; S.tags.coatMe = 1; c.meet('quilt'); val('cold', -25, '솜옷을 입었다'); val('bond', { kang: 4, dol: 4, seok: 4 }, '다 같이 솜옷');
      ppl.talk(dol, '와, 따뜻하다! 임금님 고맙습니다!', 3); later(3, () => ppl.talk(kang, '……(솜옷 깃을 여며 준다)', 3)); later(6.2, () => ppl.talk(seok, '오늘 밤은 덜 떨겠다.', 2.8)); later(9.4, finish); return; }
    if (Q === 'none') { const cols = [0x9a3a30, 0x34486a, 0x4a6050, 0x6a4a6a]; wear(me, cols[0]); wear(kang, cols[1]); wear(dol, cols[2]); wear(seok, cols[3]); st.coatK = 'robe'; S.tags.coatMe = 1; val('cold', -8, '대감 옷을 걸쳤다');
      ppl.talk(dol, '대감 옷이야! 소매가 땅에 끌려! 하하!', 3.2); later(3.4, () => ppl.talk(kang, '비단은 바람이 숭숭 들어온다. 그래도 없는 것보다 낫지.', 3.6)); later(7.2, () => ppl.talk(seok, '…대감들은 오늘 밤 뭘 입나.', 3)); val('bond', { dol: 3, kang: 2, seok: 2 }, '같이 웃었다'); later(10.4, finish); return; }
    if (Q === 'folk') { st.coatK = 'none'; S.frozen = true; ember.level = 0.9; val('cold', -6, '화톳불에 붙어 앉았다'); for (const k in FR) FR[k].pose = 'sit';
      ppl.talk(dol, '……알았어. 우리 동네 꼬마들도 여기 와 있겠지.', 3.4); later(3.6, () => ppl.talk(seok, '(제 자리를 돌쇠 쪽으로 내준다)', 3)); val('bond', { kang: 4, dol: -2, seok: 3 }, '솜옷 없이 붙어 앉았다'); later(7.4, finish); return; }
    /* half — 솜옷 둘: 강 포수 하나(늙은 몸), 남은 하나는? */
    quiltOn(kang); S.frozen = true; ppl.talk(kang, '나는 늙어서 하나 받았다. 남은 하나는 네가 정해라.', 3.4);
    later(3.6, () => choose('남은 솜옷 하나 — 누가 입을까?', [
      { ic: '🧒', t: '돌쇠에게 준다', s: '제일 떠는 동무', gain: '돌쇠 마음 +15', loss: '나는 오늘 밤 춥다', fn: () => half('dol') },
      { ic: '🤝', t: '석이 형과 번갈아 입는다', s: '한 시진씩', gain: '석이 형 마음 +12 · 추위 −10', loss: '돌쇠가 서운해한다', fn: () => half('share') },
      { ic: '🧥', t: '내가 입는다', s: '내가 받아 왔으니', gain: '추위 −25', loss: '돌쇠 마음 −8', fn: () => half('keep') }], '솜옷이 반밖에 없다 — 나머지는 백성에게 갔다', { timer: 22, onTimeout: () => half('share') })); }
  function half(k) { st.coatK = k; S.tags.s03coatPick = k; c.meet('quilt'); S.frozen = true;
    if (k === 'dol') { quiltOn(dol); val('bond', { dol: 15, seok: 2 }, '솜옷을 돌쇠에게'); ppl.talk(dol, '정말? …막동아, 이 은혜 안 잊는다!', 3.2); later(3.4, () => ppl.talk(seok, '(말없이 막동이 등을 두드린다)', 2.8)); }
    if (k === 'share') { quiltOn(seok); S.tags.coatMe = 0.5; val('cold', -10, '번갈아 입는다'); val('bond', { seok: 12, dol: -3 }, '석이 형과 번갈아'); ppl.talk(seok, '먼저 입어라. 나는 나중에.', 3); later(3.2, () => ppl.talk(dol, '…나는?', 2.2)); }
    if (k === 'keep') { quiltOn(me); S.tags.coatMe = 1; val('cold', -25, '솜옷을 입었다'); val('bond', { dol: -8 }, '혼자 입었다'); ppl.talk(seok, '잘했다. 네가 먼저 따뜻해야지.', 3); later(3.2, () => ppl.talk(dol, '……', 2)); }
    later(6.4, finish); }

  /* ───── 도움(가만히 오래 있으면) ───── */
  ch.assist = (lv) => {
    if (lv === 1) { const who = st.ph === 'stones' ? seok : st.ph === 'post' && st.onPost ? dol : kang;
      ppl.talk(who, st.ph === 'meet' ? '막동아, 이리 와서 인사 좀 해라.' : st.ph === 'post' ? (st.onPost ? '졸지 마! 파란 깃발까지 걸었다 와.' : '보초 자리는 저기 성벽 밑이다.') : st.ph === 'stones' ? (st.carry ? '무너진 곳으로 가져가자.' : '돌무더기에서 돌을 들어라.') : st.ph === 'dusk' ? '막동아, 솜옷 받으러 가자.' : '막동아…', 3); return; }
    S.tags.s03Help = (S.tags.s03Help || 0) + 1;
    if (st.ph === 'meet') { for (const k of ['kang', 'dol', 'seok']) if (!st.met[k]) { st.met[k] = 1; val('bond', { [k]: 1 }, '동무가 먼저 왔다', true); } say('동무들이 먼저 와서 이름을 말해 주었다', 'as1', 2.8); ppl.talk(dol, '나는 돌쇠! 저 형은 석이, 저 할아버지는 강 포수.', 3.4); later(3.6, () => { if (st.ph === 'meet') { st.ph = 'post'; dol.tx = beat[0] + 1.2; dol.tz = beat[1] - 1; } }); return; }
    if (st.ph === 'post') { if (!st.onPost) { S.px = post[0]; S.pz = post[1]; ppl.talk(off, '보초 자리는 여기다! 정신 차려라.', 3); val('sleep', 10, '군관에게 끌려왔다'); onPost(); } else { ppl.talk(dol, '야, 막동아! 일어나! (어깨를 흔든다)', 3); val('sleep', -30, '돌쇠가 깨웠다'); } return; }
    if (st.ph === 'stones') { S.tags.stoneHelp = 1; val('cold', 6, '가만히 서 있어 몸이 식었다'); ppl.talk(seok, '쉬어라. 나머지는 내가 하마.', 3); const n = 3 - st.loads; addStones(n * 2); st.loads = 3; st.carry = 0; myStone.visible = sStone.visible = false; stonesDone(); return; }
    if (st.ph === 'dusk' && !st.coat) { ppl.talk(dol, '막동아, 네 것도 받아 왔어!', 2.6); receive(); } };

  /* ───── 할 일 ───── */
  const fNext = () => ['kang', 'dol', 'seok'].filter((k) => !st.met[k]).sort((a, b) => Math.hypot(S.px - FP[a][0], S.pz - FP[a][1]) - Math.hypot(S.px - FP[b][0], S.pz - FP[b][1]))[0];
  ch.tasks = () => [
    { id: 'meet', t: '동무 셋과 인사한다', req: true, done: () => Object.keys(st.met).length >= 3, at: () => { const k = fNext(); return st.ph === 'meet' && k ? FP[k] : null; }, how: () => `${NAME[fNext()] || '동무'} — 노란 고리에 가만히 서기`, tag: () => NAME[fNext()] || '👥', n: () => [Object.keys(st.met).length, 3], wait: st.ph === 'intro' },
    { id: 'post', t: '동쪽 성벽 — 보초를 선다', req: true, done: () => ['stones', 'dusk0', 'dusk', 'end'].includes(st.ph), at: () => st.ph !== 'post' ? null : !st.onPost ? post : st.lapTo === 'beat' ? beat : post,
      how: () => !st.onPost ? '성벽 밑 보초 자리 — 노란 고리에 가만히 서기' : S.v.sleep > 60 ? '😴 졸린다! 파란 깃발까지 걸었다 오기' : `보초 자리 둘레를 지킨다 — 교대까지 ${Math.ceil(SHIFT - st.shift)}초`, tag: () => !st.onPost ? '🛡 보초 자리' : st.lapTo === 'beat' ? '👣 성벽 끝(파란 깃발)' : '🛡 보초 자리', wait: st.ph === 'meet' || st.ph === 'intro' },
    { id: 'stones', t: '무너진 곳에 돌을 쌓는다', req: true, done: () => st.loads >= 3, at: () => st.ph === 'stones' ? (st.carry ? brk : pile) : null, how: () => st.carry ? '🪨 돌을 들었다 — 무너진 곳(주황 고리)에 가만히 서기' : '돌무더기(노란 고리)에 가만히 서서 돌을 든다', tag: () => st.carry ? '🧱 무너진 곳' : '🪨 돌무더기', n: () => [st.loads, 3], wait: !['stones'].includes(st.ph) },
    { id: 'coat', t: Q === 'folk' ? '화톳불 곁에 동무들과 붙어 앉는다' : '임금의 솜옷 명령 — 받으러 간다', req: true, done: () => st.coat, at: () => st.ph === 'dusk' && !S.frozen ? coatSpot : null, how: Q === 'folk' ? '화톳불 곁 노란 고리에 가만히 서기' : '군막 앞 노란 고리에 가만히 서기', tag: Q === 'folk' ? '🔥 화톳불' : Q === 'none' ? '🧥 대신들의 옷' : '🧥 솜옷', wait: st.ph !== 'dusk' || S.frozen }];
  ch.job = () => {
    if (S.frozen) return null;
    if (st.ph === 'meet') { for (const k in FP) if (!st.met[k] && near('f_' + k, 2.6)) return { key: 'm' + k, label: `👋 ${NAME[k]}에게 인사`, need: 0.8, fn: () => meet(k) }; return null; }
    if (st.ph === 'post' && !st.onPost && near('post', 2.8)) return { key: 'post', label: '🛡 보초 자리에 선다', need: 0.6, fn: onPost };
    if (st.ph === 'stones') { if (!st.carry && near('pile', 2.8)) return { key: 'take' + st.loads, label: '🪨 돌을 든다', need: 0.8, fn: takeStone }; if (st.carry && near('breach', 3)) return { key: 'put' + st.loads, label: '🧱 돌을 쌓는다', need: 1.0, fn: putStone }; return null; }
    if (st.ph === 'dusk' && !st.coat && near('coat', 2.8)) return { key: 'coat', label: Q === 'folk' ? '🔥 붙어 앉는다' : Q === 'none' ? '🧥 대감 옷을 받는다' : '🧥 솜옷을 받는다', need: 0.8, fn: receive };
    return null; };
  ch.speedK = () => (st.carry ? 0.72 : 1);

  /* ───── 매 순간 ───── */
  function gauge(on) { const g = document.getElementById('gauge'); if (g) { g.style.display = on ? 'block' : 'none'; if (!on) g.className = 'gauge'; } }
  let hudT = 0;
  ch.update = (dt) => {
    st.t += dt; if (popT > 0) popT -= dt; if (st.kingC > 0) st.kingC -= dt; if (st.duskC > 0) st.duskC -= dt;
    if (st.ph === 'stones') { const pd = S.pdir2 || 0; seok.tx = S.px - Math.sin(pd) * 1.6 + Math.cos(pd) * 1.1; seok.tz = S.pz - Math.cos(pd) * 1.6 - Math.sin(pd) * 1.1; seok.speed = st.carry ? 3.4 : 4.4; }
    if (st.ph === 'post' && st.onPost && !S.frozen) {
      const z = inZone(), V = S.v;
      if (z) st.shift += dt;
      if (!S.moving && z) { V.sleep = Math.min(100, V.sleep + dt * 1.7); V.cold = Math.min(100, V.cold + dt * 0.3); }
      else if (S.moving) { V.sleep = Math.max(0, V.sleep - dt * 1.4); V.cold = Math.min(100, V.cold + dt * 0.08); }
      if (V.sleep >= 100) { st.doze++; V.sleep = 78; say('꾸벅… 깜빡 졸았다! 걸어서 졸음을 쫓자', 'dz' + st.doze, 2.6); SFX.bad(); }
      const tgt = st.lapTo === 'beat' ? beat : post; if (Math.hypot(S.px - tgt[0], S.pz - tgt[1]) < 2.6) lap();
      if (!z) say('보초 자리를 너무 멀리 벗어났다 — 돌아가자', 'far', 2);
      if (st.tour < 0 && st.shift > 9 && z) startTour();
      if (!st.check && st.shift > 30) { off.tx = post[0] - 2.4; off.tz = post[1] + 1.6; if (st.shift > 36 && Math.hypot(off.x - off.tx, off.z - off.tz) < 1.5) checkPost(); }
      if (st.shift >= SHIFT && (st.check || st.shift >= SHIFT + 8)) endShift();
      S.tension = Math.max(0, (V.sleep - 55) / 60);
      const g = document.getElementById('gauge'); if (g) { g.querySelector('.lt').textContent = `🛡 보초 — 교대까지 ${Math.max(0, Math.ceil(SHIFT - st.shift))}초 · 😴 졸음 ${Math.round(V.sleep)}`; g.querySelector('i').style.width = Math.min(100, st.shift / SHIFT * 100) + '%'; g.querySelector('.fl').textContent = z ? (S.moving ? '걷는 중 — 졸음이 내려간다' : V.sleep > 60 ? '졸린다! 파란 깃발까지 걸었다 오자' : '가만히 서 있으면 졸음이 오른다') : '자리를 벗어났다 — 교대 시간이 멈췄다'; g.className = 'gauge' + (V.sleep > 70 || !z ? ' hot' : ''); }
    } else S.tension = 0;
    /* 행차: 길을 따라 걷는다 */
    if (st.tour >= 0 && !st.tourDone) { st.tour += dt; const w = TP[tourI]; king.tx = w[0]; king.tz = w[1];
      if (Math.hypot(king.x - w[0], king.z - w[1]) < 1.2 && tourI < TP.length - 1) tourI++;
      const a = Math.atan2(king.tx - king.x, king.tz - king.z), fx = Math.sin(a), fz = Math.cos(a);
      kingNae.tx = king.x - fx * 1.6 - fz * 1.2; kingNae.tz = king.z - fz * 1.6 + fx * 1.2; kingG[0].tx = king.x - fx * 3 + fz * 1.2; kingG[0].tz = king.z - fz * 3 - fx * 1.2; kingG[1].tx = king.x - fx * 3 - fz * 1.2; kingG[1].tz = king.z - fz * 3 + fx * 1.2; kingG[2].tx = king.x + fx * 2.6; kingG[2].tz = king.z + fz * 2.6;
      if (!st.tourM && Math.hypot(king.x - TP[2][0], king.z - TP[2][1]) < 4) { st.tourM = true; tourMoment(); }
      if (st.tourC) me.rotation.x = 0.42;
      if (tourI === TP.length - 1 && Math.hypot(king.x - TP[tourI][0], king.z - TP[tourI][1]) < 1.5) { st.tourDone = true; for (const p of TOUR) p.m.visible = false; }
      if (st.tour > 60) { st.tourDone = true; for (const p of TOUR) p.m.visible = false; } }
    hudT -= dt; if (hudT <= 0) { hudT = 0.25; hud(); }
    for (const k in FP) pads['f_' + k].m.visible = st.ph === 'meet' && !st.met[k];
    pads.post.m.visible = st.ph === 'post' && (!st.onPost || st.lapTo === 'post'); pads.beat.m.visible = st.ph === 'post' && st.onPost && st.lapTo === 'beat';
    pads.pile.m.visible = st.ph === 'stones' && !st.carry; pads.breach.m.visible = st.ph === 'stones' && !!st.carry; pads.coat.m.visible = st.ph === 'dusk' && !st.coat && !S.frozen;
  };
  ch.timeK = () => st.ph === 'post' && st.onPost ? Math.max(0, 1 - st.shift / SHIFT) : st.ph === 'stones' ? 1 - st.loads / 3 : 1;
  ch.tags = (put) => {
    const show = (p, k, extra) => { if (Math.hypot(S.px - p.x, S.pz - p.z) < 16 && p.m.visible) put(p.x, H(p.x, p.z) + 2.6, p.z, NAME[k] + (extra || ''), st.ph === 'meet' && !st.met[k] ? 'hot' : ''); };
    if (!(st.tour >= 0 && st.tourC)) for (const k in FR) if (st.ph !== 'meet' || st.met[k]) show(FR[k], k);
    if (st.tour >= 0 && !st.tourDone && king.m.visible) put(king.x, H(king.x, king.z) + 3, king.z, '👑 임금님 행차', 'seen');
    if (st.kingC > 0) put(king.x, H(king.x, king.z) + 3, king.z, '👑 임금님', 'seen');
    if (st.ph === 'stones') { if (!st.carry) put(brk[0], H(brk[0], brk[1]) + 3.4, brk[1], `🧱 무너진 곳 ${st.loads}/3`); else put(S.px, H(S.px, S.pz) + 3.2, S.pz, `🪨 ${st.loads + 1}/3`); }
    if (st.ph === 'dusk' && Q !== 'folk' && !st.coat) put(coatPile.position.x, coatPile.position.y + 2, coatPile.position.z, Q === 'none' ? '🧥 대감 옷' : Q === 'half' ? '🧥 솜옷 둘' : '🧥 솜옷', 'good');
    if (st.ph === 'post' && !st.check && st.shift > 30) put(off.x, H(off.x, off.z) + 2.6, off.z, '👀 군관이 살피러 온다', 'hot'); };
  ch.mini = (g, k, X, Z) => { const dot = (p, col) => { g.fillStyle = col; g.beginPath(); g.arc(X(p[0]), Z(p[1]), 5, 0, 6.28); g.fill(); };
    if (st.ph === 'post') { dot(post, '#e8a020'); dot(beat, '#3a8ad0'); } if (st.ph === 'stones') { dot(pile, '#e8a020'); dot(brk, '#e05a2a'); } if (st.ph === 'dusk') dot(coatAt, '#e8a020'); if (st.tour >= 0 && !st.tourDone) dot([king.x, king.z], '#c8302a'); };
  /* 채우기 3: 졸음 시계 — 서 있으면 차오르고, 걸으면 다시 멀어진다 */
  c.clock({ id: 'doze', total: 24, refill: true, left: () => { if (!(st.ph === 'post' && st.onPost && !S.frozen)) return null; if (st.doze !== (st._dz || 0)) { st._dz = st.doze; st._hit = 1; return 0; } return S.v.sleep > 60 ? (100 - S.v.sleep) / 1.7 : null; }, ok: () => { const h = !st._hit; st._hit = 0; return h; }, label: '😴 깜빡 졸기 전에',
    miss: '깜빡 졸았다 — 보초 자리에 「졸음」이 남는다', who: '돌쇠', hurry: '야, 막동아! 졸지 마 — 걸어!', relief: '돌쇠 「휴, 깼다!」' });
  ch.bot = { post: () => post, beat: () => beat, pile: () => pile, brk: () => brk, coat: () => coatSpot, fp: (k) => FP[k], lapTo: () => (st.lapTo === 'beat' ? beat : post) };

  /* ───── 끝 ───── */
  function finish() {
    if (st.done) return; st.done = true; st.ph = 'end'; S.frozen = false; gauge(false); S.tension = 0;
    const ck = st.coatK, B = S.v.bond || {};
    S.tags.s03coat = ck; S.tags.s03 = { coat: ck, watch: S.tags.s03watch || 'doze', loads: st.loads, doze: st.doze };
    const kTxt = { sol: '솜옷을 군사들에게 먼저', half: '솜옷을 군사 · 백성 반씩', folk: '솜옷을 백성에게 먼저', none: '솜옷이 없어 대신들의 옷을 걷음' }[Q];
    const mTxt = { all: '동무 넷이 다 솜옷을 입었다', dol: '남은 솜옷을 돌쇠에게 주었다', share: '석이 형과 솜옷을 번갈아 입었다', keep: '남은 솜옷을 내가 입었다', none: '솜옷 없이 화톳불에 붙어 앉았다', robe: '대감 옷을 걸치고 웃었다' }[ck] || '솜옷을 기다렸다';
    S.tags.kline = { ...(S.tags.kline || {}), s03: [kTxt, mTxt] };
    S.tags.diary = { ...(S.tags.diary || {}), s03: `사흘째 — 동쪽 성벽에서 처음 보초를 서고, ${S.tags.stoneHelp ? '무너진 곳의 돌은 석이 형이 거의 다 쌓았다.' : `석이 형과 무너진 곳에 돌 ${st.loads}짐을 쌓았다.`} 임금님 행차에 고개를 숙였다. ${mTxt}.` };
    const head = ck === 'all' ? '솜옷이 왔다' : ck === 'dol' ? '솜옷 하나를 돌쇠에게' : ck === 'share' ? '석이 형과 번갈아' : ck === 'keep' ? '솜옷 하나를 내가' : ck === 'robe' ? '대감 옷을 입은 군사들' : '솜옷은 백성에게 갔다';
    endChapter({ head, v0, t0,
      marks: [{ t: S.tags.s03watch === 'ok' ? '보초 — 군관의 칭찬' : '보초 — 군관에게 혼났다', ok: S.tags.s03watch === 'ok' }, { t: `돌 ${st.loads}/3짐${S.tags.stoneHelp ? ' (석이 형이 거의)' : ''}`, ok: !S.tags.stoneHelp }, { t: '임금님 행차에 고개를 숙였다', ok: !!S.tags.sawKing }, { t: `깜빡 졸음 ${st.doze}번`, ok: st.doze === 0 }],
      lines: ['군관이 「명령이 내려왔다 — 임금께서 성을 돌아보신다」고 했다. 동무 셋 — 강 포수 · 돌쇠 · 석이 형을 만났다.',
        `동쪽 성벽 밑에서 보초를 섰다. 가만히 서 있으면 졸음이 오고, 걸으면 추웠다.${S.tags.s03watch === 'ok' ? ' 군관이 「눈이 살아 있다」고 했다.' : ' 군관에게 혼났다.'}`,
        `멀리 성벽 안쪽 길로 임금님 행차가 지나갔다. 고개를 숙였을 뿐, 말은 한마디도 못 했다.${S.tags.sawKingStone ? ' 저녁에는 임금님이 무너진 곳에 와서 돌 하나를 직접 드셨다.' : ''}`,
        `해 질 녘 — 임금의 명령: ${kTxt}. ${mTxt}.`],
      quotes: [['강 포수', Q === 'folk' ? '옳은 일이다. 아이들이 먼저다.' : '……(솜옷 깃을 여며 준다)'], ['돌쇠', ck === 'dol' ? '막동아, 이 은혜 안 잊는다!' : Q === 'folk' ? '우리는 얼어 죽으라고…' : ck === 'robe' ? '대감 옷이다, 하하!' : '집에 가고 싶다…'], ['석이 형', ck === 'share' ? '먼저 입어라. 나는 나중에.' : '…오늘은 됐다.']],
      pass: [`👥 동무 셋 마음 — 강 포수 ${Math.round(B.kang || 0)} · 돌쇠 ${Math.round(B.dol || 0)} · 석이 형 ${Math.round(B.seok || 0)} · 닷새째 밤 화톳불 곁으로 이어진다`, `🧥 ${S.tags.coatMe ? '내 솜옷 — 닷새째 밤 덜 춥다' : '내 솜옷 없음 — 닷새째 밤이 더 춥다'}`],
      hist: '<b>진짜 역사는</b> — 청군에게 남한산성이 포위되면서 성안에서는 식량과 땔감, 무기가 모자라고 추운 날씨를 견디기 어려웠다(사회 5-2 지도서).<br><small>막동이와 동무 셋(강 포수 · 돌쇠 · 석이 형) · 군관 · 보초와 돌 쌓기의 모습 · 임금의 행차 · 솜옷 나누기는 놀이로 꾸민 것이다. 임금이 고른 솜옷 명령은 ' + (S.tags.base === 'mine' ? '내가 한 임금 판' : '「역사대로」 길(놀이에서 짠 길)') + '을 따랐다.</small>' });
  }
  ch.dispose = () => { gauge(false); S.frozen = false; S.tension = 0; me.rotation.x = 0; me.remove(myStone); quiltOn(me, false); for (const [m, a] of robes) m.remove(a); robes.length = 0; };
  return ch;
}
