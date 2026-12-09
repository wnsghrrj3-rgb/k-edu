/* 남한산성 · 병사 판 서른여드레째 「나는 넘을까」(큰판셋 C-6 · 임금 판 d38 「떠나는 사람들」을 아래에서)
   달 없는 밤 동쪽 성벽 — 막동이(나)는 보초를 선다(졸음 · 추위 눈금: 가만히 서면 졸음이 오르고, 양 끝 고리를 오가며 성 밖을 살피면 내린다 · 불에서 멀면 춥다).
   보초 가운데 돌쇠가 품에서 줄을 꺼낸다 「오늘 밤 넘을 거야. 같이 집에 가자」 → 꺼져 가는 화톳불에 땔감 될 것을 주워 온다(셋) → 마지막 주먹밥을 나눈다(돌쇠 · 강 포수 · 석이 형) →
   임금의 등불 행렬이 성벽 안쪽을 지나간다(K.d38 — 붙잡은 임금이면 곧이어 초관이 줄을 찾으러 온다 · 보내 준 임금이면 「임금님이 눈감아 주셨대」) →
   돌쇠가 줄사다리를 건다(닭 울기 전) — 답하기 전에 군막의 강 포수를 깨우거나 석이 형을 불러올 수 있다 → 카드: 붙잡는다(돌쇠 마음 50 이상이거나 동무를 데려왔으면 남는다) · 눈감는다 · 같이 넘는다.
   넘기는 값: kline.s38 · diary.s38 · s38('held' | 'heldFail' | 'let' | 'fled') · meFled · away.dol · s38fetch · s38Help · s38Doze · bond. 한 줄 가운데 슬래시 두 개 주석 금지. */
export default function s38(c) {
  const { S, THREE, scene, say, cmd, val, pad, pads, ppl, me, choose, SFX, FIRES, CAMPS, TENTS, GATES, later, endChapter, H, fort, ART, glow, ringAt, ryOut, R, WALL_H } = c;
  const jo = (w, a, b) => { const k = w.charCodeAt(w.length - 1) - 0xac00; return w + (k >= 0 && k < 11172 && k % 28 ? b : a); };
  const clone = (v) => JSON.parse(JSON.stringify(v)), v0 = clone(S.v), t0 = clone(S.tags), Tg = S.tags, K = c.K || {};
  const ch = { title: '나는 넘을까', place: '동쪽 성벽', when: '서른여드레째 · 달 없는 밤', goal: '달 없는 밤 보초 — 돌쇠가 「같이 넘자」고 한다', len: 300, idle: '' };
  const st = { ph: 'intro', watchT: 0, looks: 0, next: 'A', acc: { sleep: 0, cold: 0 }, accT: 0, revealed: false, doze: 0, carry: null, got: {}, shared: {}, sat: false, bowed: false, patT: -1, glance: false, ev: false, fetched: [], ansT: 0, res: null, cl: null, meCl: null, out: false, done: false, cam: null };
  ch.st = st;
  const WATCH = 42, ANSWER = 75, FIREN = 3;
  const NIGHT = { sun: [0x5a6a98, 0.26], hemi: [0x3a4462, 0.8, 0x1a1e2c], fog: [0x121826, 36, 300], sky: [0x04060e, 0x121a30, 0x2a3450, [-0.3, 0.35, 0.6], 0.05], clouds: [0x1a2030, 0.4], exp: 1.4, snow: [0.08, 0.35] };
  c.setLight(NIGHT);
  /* 임금이 서른여드레째 밤에 고른 것(K.d38) — 가장 많이 한 것 하나로 */
  const kd = K.d38 || null, stance = !kd ? 'talk' : (kd.caught >= kd.let && kd.caught >= kd.talk && kd.caught > 0) ? 'caught' : (kd.let >= kd.talk && kd.let > 0) ? 'let' : 'talk';
  const KCMD = { caught: '성벽을 넘는 자는 붙잡아라', let: '떠나는 자를 몰아붙이지 마라', talk: '떠나려는 자의 말을 들어 주라' }[stance];
  const KLINE = { caught: '넘으려는 군사들을 붙잡았다', let: '넘는 군사들을 눈감아 보내 주었다', talk: '넘으려는 군사들의 사연을 들었다' }[stance];

  /* ───── 자리: 동쪽 성벽 안쪽(성벽에서 b 미터 안) ───── */
  const W = (ang, b) => ringAt(ang, 1 - b / R(ang)), A0 = 0.03, OUT = [Math.cos(A0), Math.sin(A0)], IN = [-OUT[0], -OUT[1]], LAT = [-OUT[1], OUT[0]];
  const fE = FIRES.find((f) => f.k === 'e'), FX = [fE.x, fE.z];
  const post = W(0.07, 5), beat = { A: W(-0.07, 4.5), B: W(0.15, 4.5) }, ropeA = -0.01, foot = W(ropeA, 1.7), ropePad = W(ropeA, 6);
  const KIND = [{ k: 'arrow', name: '부러진 화살대', ic: '🏹', at: W(-0.11, 3.4) }, { k: 'peg', name: '빈 군막 말뚝', ic: '🪵', at: W(0.06, 24) }, { k: 'pine', name: '마른 솔가지', ic: '🌲', at: W(-0.05, 27) }];
  const off = (p, a, b) => [p[0] + IN[0] * a + LAT[0] * b, p[1] + IN[1] * a + LAT[1] * b];
  const seatK = off(FX, 0.2, 1.9), seatS = off(FX, 0.2, -1.9), seatD = off(FX, 1.9, 0), seatMe = off(FX, -1.9, 0.3);
  const padK = off(seatK, -0.3, 1.3), padS = off(seatS, -0.3, -1.3), padD = off(seatD, 1.2, 0.6);
  const tents = TENTS.map((t) => [t[0], t[1]]).sort((a, b) => Math.hypot(a[0] - FX[0], a[1] - FX[1]) - Math.hypot(b[0] - FX[0], b[1] - FX[1])), tentK = tents[0];
  const tl = Math.hypot(FX[0] - tentK[0], FX[1] - tentK[1]) || 1, tentPad = [tentK[0] + (FX[0] - tentK[0]) / tl * 3.4, tentK[1] + (FX[1] - tentK[1]) / tl * 3.4];
  const seokPost = W(-0.14, 5), seokPad = off(seokPost, 1.4, 0.8);
  pad('post', post[0], post[1], 0xffcf4d, 2.2); pad('bA', beat.A[0], beat.A[1], 0xffcf4d, 2.1); pad('bB', beat.B[0], beat.B[1], 0xffcf4d, 2.1);
  for (const q of KIND) pad('k_' + q.k, q.at[0], q.at[1], 0xffcf4d, 2.0);
  pad('fire', seatMe[0], seatMe[1], 0xff9a4d, 2.2); pad('d', padD[0], padD[1], 0x8ad0ff, 1.8); pad('k', padK[0], padK[1], 0x8ad0ff, 1.8); pad('s', padS[0], padS[1], 0x8ad0ff, 1.8);
  pad('rope', ropePad[0], ropePad[1], 0xffcf4d, 2.4); pad('tent', tentPad[0], tentPad[1], 0x8ad0ff, 2.0); pad('seok', seokPad[0], seokPad[1], 0x8ad0ff, 2.0);
  S.px = post[0] + IN[0] * 1.6; S.pz = post[1] + IN[1] * 1.6; S.pdir2 = ryOut(A0); ch.yaw = S.pdir2 + Math.PI;
  ch.miniR = [FX[0] - 48, FX[1] - 48, FX[0] + 30, FX[1] + 48]; ch.region = ch.miniR;
  const near = (p, r = 2.6) => p && Math.hypot(S.px - p[0], S.pz - p[1]) < r;

  /* ───── 불 · 적의 불 · 땔감 될 것 · 줄사다리 ───── */
  const M = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.9, ...o });
  const fire = c.makeFire(FX[0], FX[1], { s: 0.9, light: true }); fire.level = 0.16;
  for (const cp of CAMPS) { c.makeFire(cp.x, cp.z, { light: false, s: cp.big ? 2.4 : 1.6 }); glow(scene, cp.x, H(cp.x, cp.z) + 7, cp.z, cp.big ? 30 : 20, 0xff8a40); glow(scene, cp.x, H(cp.x, cp.z) + 2.5, cp.z, cp.big ? 12 : 8, 0xffb060); }
  const stickPile = (n, col, len) => () => { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, len, 5), M(col)); m.rotation.z = Math.PI / 2; m.rotation.y = i * 0.9; m.position.y = 0.06 + (i % 3) * 0.07; g.add(m); } return g; };
  const KM = {};
  const kY = (q) => (ART.nh_arrows_broken ? H(q.at[0], q.at[1]) - 0.01 : null); /* 납작한 그림은 비탈에서 눈에 묻히지 않게 제자리 높이에 */ KM.arrow = fort.put('nh_arrows_broken', KIND[0].at[0], KIND[0].at[1], 0.4, 1, stickPile(7, 0x8a6a44, 0.9), null, kY(KIND[0]));
  KM.peg = fort.put('nh_tent_pegs', KIND[1].at[0], KIND[1].at[1], 1.1, 1, stickPile(4, 0x6a4a2a, 0.7), null, kY(KIND[1]));
  KM.pine = fort.put('nh_pine_twigs', KIND[2].at[0], KIND[2].at[1], 2.2, 1, () => { const g = stickPile(6, 0x5a4026, 1.2)(); const nd = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.5, 6), M(0x3a4a34)); nd.position.set(0.2, 0.18, 0.1); nd.rotation.z = 1.2; g.add(nd); return g; }, null, kY(KIND[2]));
  const kLight = new THREE.PointLight(0xffd090, 0, 7, 1.6); scene.add(kLight);
  const seg = fort.segs.reduce((b, q) => (Math.abs(c.angD(q.th, ropeA)) < Math.abs(c.angD(b.th, ropeA)) ? q : b)), topY = seg.y + WALL_H;
  const lad = (() => { const y0 = H(foot[0], foot[1]), h = topY + 0.4 - y0; let m = null;
    /* 블렌더 줄사다리: 원점 = 위 가로대 · 6 m 늘어짐 · 갈고리가 -z(바깥)로 — 성벽 안쪽 면 꼭대기에 건다 */
    if (ART.nh_rope_ladder) { const iw = ringAt(ropeA, 1 - 1.3 / R(ropeA)); m = fort.put('nh_rope_ladder', iw[0], iw[1], ryOut(ropeA) + Math.PI, 1, null, null, topY); }
    else { m = new THREE.Group(); const rope = M(0xc8b890), rung = M(0x8a6a44); for (const s of [-0.28, 0.28]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, h, 5), rope); r.position.set(s, h / 2, 0.15); m.add(r); const o = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 2.6), rope); o.position.set(s, h, 1.4); m.add(o); }
      for (let y = 0.4; y < h; y += 0.45) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.07, 0.08), rung); b.position.set(0, y, 0.15); m.add(b); } scene.add(m); m.position.set(foot[0], y0, foot[1]); m.rotation.y = ryOut(ropeA); }
    if (m) m.visible = false; return { m, y0, h }; })();
  /* 성벽 위 횃불(성 밖에서 올려다볼 때) · 성 밖 나무 걷기(그 장면만 — 날을 떠날 때 되돌린다) */
  const wTorch = [-0.05, 0.05].map((d) => { const q = ringAt(ropeA + d, 1.0); return glow(scene, q[0], topY + 1.3, q[1], 2.6, 0xffb060); }); wTorch.forEach((g) => { g.visible = false; });
  const wLight = new THREE.PointLight(0xffa860, 0, 26, 1.4); { const q = ringAt(ropeA, 1.02); wLight.position.set(q[0], topY + 1.6, q[1]); } scene.add(wLight);
  const hidT = []; function hideTrees(cx, cz, r) { const mm = new THREE.Matrix4(), v = new THREE.Vector3(); scene.traverse((o) => { if (!o.isBatchedMesh) return; const n = o.instanceCount || 0; for (let i = 0; i < n; i++) { try { if (!o.getVisibleAt(i)) continue; o.getMatrixAt(i, mm); v.setFromMatrixPosition(mm); if (Math.hypot(v.x - cx, v.z - cz) < r) { o.setVisibleAt(i, false); hidT.push([o, i]); } } catch (e) { /* 지운 자리 — 건너뛴다 */ } } }); }
  const coil = (() => { if (ART.nh_rope_coil) { const g = c.art('nh_rope_coil'); g.visible = false; scene.add(g); return g; } const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.22 - i * 0.02, 0.035, 5, 14), M(0xc8b890)); t.rotation.x = Math.PI / 2; t.position.y = 0.04 + i * 0.05; g.add(t); } g.visible = false; scene.add(g); return g; })();

  /* ───── 사람: 동무 셋(강 포수 · 돌쇠 · 석이 형) · 초관 · 임금의 등불 행렬 ───── */
  const dol = ppl.cast('sol', seatD[0], seatD[1], 0, { spear: false, name: '돌쇠', shirt: 0x7a6a50, small: 0.92 }); dol.quiet = true; dol.look = 'me'; dol.pose = 'shiver'; dol.speed = 3;
  const kang = ppl.cast('gen', seatK[0], seatK[1], 0, { name: '강 포수', beard: true, hairC: 0xcfc8bc, shirt: 0x5a4a38 }); kang.quiet = true; kang.look = 'me'; kang.pose = 'sit'; kang.speed = 2.6;
  const seok = ppl.cast('sol', seokPost[0], seokPost[1], ryOut(-0.14), { spear: true, name: '석이 형', shirt: 0x6a5e48 }); seok.quiet = true; seok.speed = 3.4;
  const officer = ppl.cast('gen', post[0] + IN[0] * 4 + LAT[0] * 2, post[1] + IN[1] * 4 + LAT[1] * 2, 0, { name: '초관', torch: true }); officer.quiet = true; officer.look = 'me'; officer.speed = 3.2;
  const FR = { kang, dol, seok }, NM = { kang: '강 포수', dol: '돌쇠', seok: '석이 형' }, IC = { kang: '🧓', dol: '🧒', seok: '🧑' };
  const pAng = [0.4, 0.28, 0.16, 0.07, -0.02, -0.12, -0.3], PATH = pAng.map((a) => W(a, 10.5));
  const patrol = [['sol', { torch: true, spear: false, name: '호위 군사' }], ['king', {}], ['nae', { lantern: true }], ['sol', { spear: true, name: '호위 군사' }]].map(([k, o], i) => { const p = ppl.cast(k, PATH[0][0], PATH[0][1], 0, o); p.quiet = true; p.speed = 2.3; p.m.visible = false; p.i = i; return p; });
  const kingP = patrol[1], kLamp = new THREE.PointLight(0xffc070, 0, 20, 1.3); scene.add(kLamp);
  const myLamp = new THREE.PointLight(0xffb070, 5, 9, 1.6); scene.add(myLamp);
  const whisper = ppl.cast('sol', W(0.2, 7)[0], W(0.2, 7)[1], 0, { spear: true }); whisper.quiet = true; whisper.look = 'me'; whisper.m.visible = false;

  ch.start = () => {
    S.frozen = true; SFX.wind(); c.kingCmd(KCMD);
    if (S.v.cold < 62) val('cold', 62 - S.v.cold, '달 없는 밤 · 땔감이 없다', true); if (S.v.belly > 30) val('belly', 30 - S.v.belly, '죽이 멀겋다', true);
    cmd('초관', `명령이 내려왔다 — 「${KCMD}.」 오늘 밤 임금님이 등불을 들고 성벽을 도신다.`, 4.6);
    later(4.8, () => ppl.talk(officer, '막동이, 너는 동쪽 성벽 보초다. 졸지 마라.', 3));
    later(20, () => { if (st.ph !== 'patrol' || stance !== 'caught') officer.m.visible = false; }); later(8, () => { S.frozen = false; st.ph = 'watch'; officer.tx = W(-0.4, 12)[0]; officer.tz = W(-0.4, 12)[1]; gauge(true); say('보초 — 양쪽 끝 노란 고리를 오가며 성 밖을 살핀다', 'w0', 3.4); });
  };
  const help = () => { Tg.s38Help = (Tg.s38Help || 0) + 1; };
  ch.assist = (lv) => {
    const L1 = { watch: [seok, '막동아, 가만히 서 있으면 존다. 양쪽 끝을 오가며 발을 굴러.'], fire: [kang, '불이 꺼진다! 땔감 될 만한 걸 주워 와라 — 화살대든 말뚝이든.'], rice: [seok, '주먹밥… 돌쇠는 오늘 한 술도 못 먹었다.'], patrol: [dol, '막동아, 임금님 등불이야! 자리로 가!'], answer: [dol, '막동아… 대답해 줘. 닭 울기 전에 가야 해.'] }[st.ph];
    if (lv === 1) { if (L1) { ppl.talk(L1[0], L1[1], 3.6); cmd(L1[0].name, L1[1], 3.4); } return; }
    if (st.ph === 'watch') { help(); st.watchT = WATCH; return; }
    if (st.ph === 'fire') { help(); Tg.s38FireHelp = 1; ppl.talk(kang, '에이, 내가 하마. 늙은 손이 아직 쓸 만하다.', 3); for (const q of KIND) st.got[q.k] = 1; st.carry = null; fire.level = 0.66; val('cold', -6, '강 포수가 불을 살렸다'); toRice(); return; }
    if (st.ph === 'rice') { help(); if (!st.shared.dol) { st.shared.dol = 'seok'; ppl.talk(seok, '내 몫 줄게, 돌쇠야. 나는 맨 끝에 먹는다.', 3.4); val('bond', { seok: 3 }, '석이 형이 자기 몫을 내주었다', true); } sit(true); return; }
    if (st.ph === 'patrol') { help(); S.px = post[0]; S.pz = post[1]; bow(); return; }
    if (st.ph === 'answer' && !S.frozen) { help(); S.px = ropePad[0]; S.pz = ropePad[1]; card(); } };

  /* ───── 1. 보초(졸음 · 추위) ───── */
  const gauge = (on) => { const g = document.getElementById('gauge'); if (g) g.style.display = on ? 'block' : 'none'; };
  function lookOut(k) { st.looks++; st.next = k === 'A' ? 'B' : 'A'; SFX.crunch(); val('sleep', -18, '성 밖을 살폈다', true); say(['성 밖 — 적의 불이 산마다 빼곡하다', '동쪽 골짜기에 불이 하나 더 늘었다', '바람 소리뿐이다', '언 손을 비비며 다시 걷는다'][st.looks % 4], 'lk' + st.looks, 2.4); }
  function doze() { st.doze++; Tg.s38Doze = (Tg.s38Doze || 0) + 1; S.frozen = true; fade(1); SFX.wind();
    later(0.9, () => { fade(0); seok.tx = S.px + LAT[0] * 1.1; seok.tz = S.pz + LAT[1] * 1.1; seok.x = seok.tx + IN[0] * 2; seok.z = seok.tz + IN[1] * 2; ppl.talk(seok, '막동아! 졸면 안 돼. 발 굴러.', 3); cmd('', '꾸벅 졸았다 — 석이 형이 어깨를 흔든다.', 3); });
    later(3.6, () => { val('sleep', -50, '석이 형이 깨웠다'); val('bond', { seok: 3 }, '석이 형이 깨워 주었다', true); S.frozen = false; seok.tx = seokPost[0]; seok.tz = seokPost[1]; }); }
  function reveal() { st.revealed = true; S.frozen = true; st.cam = 'reveal'; dol.pose = 'stand'; dol.tx = S.px + LAT[0] * 1.2 + IN[0] * 0.4; dol.tz = S.pz + LAT[1] * 1.2 + IN[1] * 0.4; SFX.page();
    later(1.6, () => { S.pdir2 = Math.atan2(dol.x - S.px, dol.z - S.pz); ppl.talk(dol, '막동아… 이거 봐.', 2.4); coil.visible = true; coil.position.set(dol.x + IN[0] * 0.5, H(dol.x, dol.z), dol.z + IN[1] * 0.5); });
    later(4.2, () => ppl.talk(dol, '줄이야. 오늘 밤 성벽을 넘을 거야. 어머니가 혼자 계셔.', 3.8));
    later(8.2, () => { ppl.talk(dol, '같이 집에 가자, 막동아.', 3.2); cmd('돌쇠', '「같이 집에 가자.」', 3); });
    later(11.6, () => { ppl.talk(me, '…보초 끝나고 얘기해.', 2.6); });
    later(14, () => { st.cam = null; S.frozen = false; coil.visible = false; dol.tx = seatD[0]; dol.tz = seatD[1]; dol.pose = 'shiver'; }); }

  /* ───── 2. 화톳불 · 3. 주먹밥 ───── */
  function toFire() { st.ph = 'fire'; gauge(false); S.yawT = Math.atan2(S.px - FX[0], S.pz - FX[1]) + 0.5; dol.tx = seatD[0]; dol.tz = seatD[1]; kang.pose = 'stand';
    ppl.talk(kang, '보초 교대다. …불이 다 죽어 가는구나. 땔감은 하나도 없고.', 3.6); later(3.8, () => say('땔감 될 것을 주워 와 불에 넣는다 — 노란 고리 셋', 'f0', 3.2)); }
  function take(q) { st.carry = q.k; SFX.wood(); say(`${q.ic} ${jo(q.name, '를', '을')} 들었다 — 불로`, 'tk' + q.k, 2.2); if (KM[q.k]) KM[q.k].visible = false; }
  function feed() { const q = KIND.find((k) => k.k === st.carry); st.got[st.carry] = 1; st.carry = null; fire.level = Math.min(0.72, fire.level + 0.2); SFX.fire(); val('cold', -5, `${jo(q.name, '를', '을')} 불에 넣었다`);
    const n = Object.keys(st.got).length; ppl.talk(n < FIREN ? kang : dol, n === 1 ? '그래, 그거라도.' : n === 2 ? '불이 조금 산다.' : '따뜻하다…!', 2.4); if (n >= FIREN) later(1.6, toRice); }
  function toRice() { if (st.ph !== 'fire') return; st.ph = 'rice'; kang.tx = seatK[0]; kang.tz = seatK[1]; kang.pose = 'sit'; seok.tx = seatS[0]; seok.tz = seatS[1]; seok.look = 'me'; later(3, () => { seok.pose = 'sit'; });
    dol.pose = 'sit'; later(2, () => { cmd('', '품 안에 주먹밥이 하나 있다 — 오늘 받은 마지막 것.', 3.6); }); later(5.6, () => say('주먹밥을 나눈다 — 파란 고리에 서기', 'r0', 3)); }
  function share(k) { if (st.shared[k]) return; st.shared[k] = 'me'; SFX.page();
    if (k === 'dol') { val('belly', -6, '돌쇠에게 반쪽'); val('bond', { dol: 12 }, '주먹밥 반쪽'); ppl.talk(dol, '…막동아. 고마워.', 2.8); }
    if (k === 'kang') { val('belly', -3, '강 포수에게 한 입'); val('bond', { kang: 8 }, '한 입'); ppl.talk(kang, '늙은이한테 무슨… 허허. 고맙다.', 3); }
    if (k === 'seok') { val('bond', { seok: 8, dol: 4 }, '석이 형'); ppl.talk(seok, '나는 맨 끝에 먹는다. 그건 돌쇠 줘.', 3.2); } }
  function sit(byHelp) { if (st.ph !== 'rice' || st.sat) return; st.sat = true; if (!byHelp) { const left = 3 - Object.values(st.shared).filter((v) => v === 'me').length; if (left >= 2) val('belly', 8, '남은 주먹밥을 먹었다'); }
    S.frozen = true; st.cam = 'fire'; S.px = seatMe[0]; S.pz = seatMe[1]; S.pdir2 = Math.atan2(FX[0] - S.px, FX[1] - S.pz);
    later(1, () => ppl.talk(kang, '늙은이는 군막에서 눈 좀 붙이마. 닭 울면 깨워라.', 3.4));
    later(4.6, () => ppl.talk(seok, '나는 저쪽 끝 보초.', 2.4));
    later(5.4, () => { kang.pose = 'stand'; kang.tx = tentK[0]; kang.tz = tentK[1]; seok.pose = 'stand'; seok.tx = seokPost[0]; seok.tz = seokPost[1]; seok.look = null; });
    later(8, () => { st.cam = null; S.frozen = false; kang.m.visible = false; toPatrol(); }); }

  /* ───── 4. 임금의 등불 ───── */
  function toPatrol() { st.ph = 'patrol'; st.patT = 0; const d0 = [PATH[0][0] - PATH[1][0], PATH[0][1] - PATH[1][1]], dl = Math.hypot(d0[0], d0[1]) || 1; patrol.forEach((p) => { p.m.visible = true; p.seg = 0; p.lag = 0; p.x = p.tx = PATH[0][0] + d0[0] / dl * p.i * 1.8; p.z = p.tz = PATH[0][1] + d0[1] / dl * p.i * 1.8; }); kLamp.intensity = 18; SFX.drum(0.3); S.frozen = true; st.cam = 'patrol'; later(4.2, () => { st.cam = null; S.frozen = false; S.yawT = Math.atan2(IN[0] - LAT[0] * 0.7, IN[1] - LAT[1] * 0.7); });
    cmd('', '성벽 안쪽 길에 등불이 보인다 — 임금님이 성벽을 도신다.', 3.4); later(2.4, () => ppl.talk(dol, '(줄을 품에 감춘다) …임금님이야.', 2.6)); later(3.6, () => say('자리로 — 노란 고리에 서서 고개를 숙인다', 'p0', 3)); }
  function bow() { if (st.bowed) return; st.bowed = true; SFX.page(); say('고개를 숙이고 선다', 'bw', 2); }
  function patStep(dt) { st.patT += dt;
    for (const p of patrol) { if (st.patT < p.lag || !p.m.visible) continue; if (p.seg >= PATH.length) { p.m.visible = false; continue; } const q = PATH[p.seg]; p.tx = q[0]; p.tz = q[1]; if (Math.hypot(p.x - q[0], p.z - q[1]) < 0.6) p.seg++; }
    kLamp.position.set(patrol[2].x, H(patrol[2].x, patrol[2].z) + 2.6, patrol[2].z);
    const dk = Math.hypot(kingP.x - S.px, kingP.z - S.pz);
    if (!st.glance && (kingP.seg >= 5 || (kingP.seg >= 3 && dk < 7.5))) { st.glance = true; S.frozen = true; st.cam = 'king'; const keep = patrol.map((p) => [p.tx, p.tz]); patrol.forEach((p) => { p.tx = p.x; p.tz = p.z; }); kingP.look = 'me'; S.pdir2 = Math.atan2(kingP.x - S.px, kingP.z - S.pz);
      if (st.bowed && near(post, 3.5)) { say('임금님이 걸음을 멈추고 — 나를 본다', 'kg', 3); later(1.8, () => ppl.talk(kingP, '…춥지?', 2.4)); later(3.6, () => ppl.talk(me, '(고개를 숙인 채) …괜찮습니다.', 2.4)); }
      else { say('임금님이 등불 아래 성벽을 본다 — 내 자리가 비어 있다', 'kg', 3); later(2, () => ppl.talk(patrol[2], '…동쪽 보초는 어디 갔느냐?', 2.6)); }
      later(6.2, () => { kingP.look = null; patrol.forEach((p, i) => { p.tx = keep[i][0]; p.tz = keep[i][1]; }); st.cam = null; S.frozen = false; }); }
    if (st.glance && !st.ev && patrol.every((p) => !p.m.visible || p.seg >= PATH.length - 1)) event(); }
  function event() { st.ev = true; S.frozen = true; st.cam = 'ev'; const E0 = st.evAt = [S.px, S.pz]; dol.pose = 'stand'; { const q = off(E0, 0.6, -1.5); dol.x = q[0] + IN[0] * 3; dol.z = q[1] + IN[1] * 3; dol.tx = q[0]; dol.tz = q[1]; dol.speed = 4.5; } S.pdir2 = Math.atan2(IN[0], IN[1]);
    if (stance === 'caught') { officer.m.visible = true; officer.x = W(-0.3, 9)[0]; officer.z = W(-0.3, 9)[1]; officer.tx = off(E0, 2.2, 1.0)[0]; officer.tz = off(E0, 2.2, 1.0)[1]; S.tension = 0.6; SFX.drum(0.5);
      later(2.6, () => ppl.talk(officer, '줄 가진 놈 없나! 임금님 명이다 — 넘는 자는 붙잡아 오라!', 3.6)); later(6.6, () => ppl.talk(dol, '(등 뒤로 줄을 감춘다) …없습니다.', 2.8));
      later(9.6, () => { officer.tx = W(0.35, 14)[0]; officer.tz = W(0.35, 14)[1]; S.tension = 0.2; ppl.talk(dol, '봤지? 잡히면 끝이야. …그래도 갈 거야.', 3.4); val('bond', { dol: -2 }, '돌쇠가 겁을 먹었다', true); });
      later(13.6, toAnswer); return; }
    whisper.m.visible = true; whisper.x = W(0.24, 9)[0]; whisper.z = W(0.24, 9)[1]; whisper.tx = off(E0, 2.0, 1.4)[0]; whisper.tz = off(E0, 2.0, 1.4)[1];
    if (stance === 'let') { later(2.2, () => ppl.talk(whisper, '들었어? 임금님이 서쪽 성벽에서 넘는 사람들을 눈감아 주셨대.', 3.8)); later(6.4, () => { ppl.talk(dol, '들었지? 임금님도 보내 주신대. 가자, 막동아.', 3.4); val('bond', { dol: -4 }, '돌쇠 마음이 성 밖으로 기운다', true); }); }
    else { later(2.2, () => ppl.talk(whisper, '임금님이 넘으려던 사람들 사연을 하나하나 들어 주셨대.', 3.8)); later(6.4, () => ppl.talk(dol, '…나도 임금님한테 말하고 싶다. 어머니가 혼자 계신다고.', 3.6)); }
    later(10.4, () => { whisper.tx = W(0.3, 12)[0]; whisper.tz = W(0.3, 12)[1]; toAnswer(); }); }

  /* ───── 5. 줄사다리 — 답하기 전에 동무를 데려올 수 있다 ───── */
  function toAnswer() { if (st.ph === 'answer') return; st.ph = 'answer'; st.ansT = 0; st.cam = null; S.frozen = false; S.tension = 0.3; if (stance === 'caught') officer.m.visible = false; whisper.m.visible = false;
    lad.m.visible = true; c.meet('ladder'); SFX.wood(); dol.pose = 'stand'; dol.tx = foot[0] + IN[0] * 1.2; dol.tz = foot[1] + IN[1] * 1.2; gauge(true);
    later(1.2, () => { ppl.talk(dol, '닭 울기 전에 넘을 거야. 막동아 — 같이 집에 가자.', 3.8); cmd('돌쇠', '「닭 울기 전에 넘을 거야. 같이 집에 가자.」', 3.6); });
    later(5, () => say('줄사다리 앞 돌쇠에게 답한다 — 그 전에 군막의 강 포수를 깨우거나 석이 형을 불러올 수도 있다', 'a0', 4.2)); }
  function fetch(k) { if (st.fetched.includes(k)) return; st.fetched.push(k); Tg.s38fetch = [...st.fetched]; SFX.page(); const p = FR[k], q = off(foot, 2.6, k === 'kang' ? 2 : -2);
    if (k === 'kang') { kang.m.visible = true; kang.x = tentK[0] + (FX[0] - tentK[0]) / tl * 2; kang.z = tentK[1] + (FX[1] - tentK[1]) / tl * 2; ppl.talk(kang, '뭐? 돌쇠가? …가자. 늙은이 말도 들어야지.', 3.4); }
    else ppl.talk(seok, '…알았다. 같이 가자.', 2.6);
    later(1.4, () => { p.tx = q[0]; p.tz = q[1]; p.look = 'me'; p.speed = 4.2; }); say(`${jo(NM[k], '가', '이')} 줄사다리 쪽으로 간다`, 'ft' + k, 2.4); }
  function card() { if (st.res || c.choosing()) return; S.frozen = true; st.cam = 'rope'; gauge(false); const bd = Math.round((S.v.bond || {}).dol || 0), fn = st.fetched.map((k) => NM[k]).join(' · ');
    choose('돌쇠 — 「같이 집에 가자」', [
      { ic: '✋', t: '붙잡는다', s: fn ? `${fn}도 곁에 있다 — 같이 말린다` : '「가지 마. 조금만 더 같이 버티자」', gain: '돌쇠가 남는다(내 말을 들으면)', loss: '안 들으면 혼자 넘어간다', fn: () => decide('hold') },
      { ic: '🌙', t: '눈감는다', s: '「…잘 가.」 못 본 척 등을 돌린다', gain: '돌쇠는 어머니께로', loss: '돌쇠가 곁에 없다', fn: () => decide('let') },
      { ic: '🪢', t: '같이 넘는다', s: '줄사다리를 잡는다 — 집으로', gain: '돌쇠와 함께', loss: '강 포수 · 석이 형을 두고 간다 · 성으로 돌아올 수 없다', fn: () => decide('flee') }],
      `돌쇠 마음 ${bd}${fn ? ` · 곁에 ${fn}` : ' · 혼자 답한다'} · 닭 울기 전`, { timer: 25, onTimeout: () => decide('let') }); }
  function climb(p, after) { p.tx = foot[0]; p.tz = foot[1]; p.climb = { t: 0, after }; }
  function decide(k) { st.ph = 'out'; S.tension = 0; gauge(false); const bd = (S.v.bond || {}).dol || 0;
    if (k === 'hold') { const ok = bd >= 50 || st.fetched.length > 0; st.res = ok ? 'held' : 'heldFail'; ppl.talk(me, '돌쇠야, 가지 마. 조금만 더 같이 버티자.', 3.2);
      let t = 3.4; if (st.fetched.includes('kang')) { later(t, () => ppl.talk(kang, '돌쇠야, 이 늙은이도 집이 있다. 같이 버티자.', 3.2)); t += 3.4; }
      if (st.fetched.includes('seok')) { later(t, () => ppl.talk(seok, '…내일 내 몫 주먹밥, 너 줄게.', 3)); t += 3.2; }
      if (ok) { later(t, () => { ppl.talk(dol, '…알았어. 하루만 더. 막동이 너 때문이야.', 3.4); dol.pose = 'bent'; }); later(t + 3.6, () => { lad.m.visible = false; SFX.wood(); say('돌쇠가 줄사다리를 걷어 올렸다', 'up', 2.6); val('bond', { dol: 8, kang: st.fetched.includes('kang') ? 4 : 0, seok: st.fetched.includes('seok') ? 4 : 0 }, '함께 붙잡았다'); dol.pose = 'stand'; dol.tx = seatD[0]; dol.tz = seatD[1]; }); later(t + 8, dawn); }
      else { later(t, () => ppl.talk(dol, '미안해, 막동아. 나는 가야 해.', 3)); later(t + 2.6, () => climb(dol, () => { later(1.4, () => { ppl.talk(me, '돌쇠야…!', 2.4); }); later(4.4, dawn); })); }
      return; }
    if (k === 'let') { st.res = 'let'; ppl.talk(me, '…잘 가, 돌쇠야.', 2.6); later(2.8, () => ppl.talk(dol, '고마워, 막동아. 어머니한테 네 이야기 할게.', 3.4)); later(6, () => climb(dol, () => later(4, dawn))); later(6.4, () => { S.pdir2 = Math.atan2(IN[0], IN[1]); }); return; }
    st.res = 'fled'; Tg.meFled = 1; ppl.talk(me, '…같이 가자.', 2.4); later(2.6, () => ppl.talk(dol, '정말? …가자, 집으로!', 2.6));
    later(5, () => climb(dol, () => {}));
    later(7.6, () => { S.px = foot[0] + IN[0] * 0.4; S.pz = foot[1] + IN[1] * 0.4; S.pdir2 = ryOut(ropeA); st.meCl = 0; });
  }
  function outside() { st.out = true; st.meCl = null; fade(1); later(1.2, () => { const o = ringAt(ropeA, 1 + 7 / R(ropeA)); S.px = o[0] + LAT[0] * 0.8; S.pz = o[1] + LAT[1] * 0.8; S.pdir2 = Math.atan2(IN[0], IN[1]); dol.climb = null; dol.yAt = null; dol.m.visible = true; dol.x = dol.tx = o[0] - LAT[0] * 0.9; dol.z = dol.tz = o[1] - LAT[1] * 0.9; dol.look = 'me'; lad.m.visible = true; st.cam = 'outside'; hideTrees(o[0] + OUT[0] * 6, o[1] + OUT[1] * 6, 13); wTorch.forEach((g) => { g.visible = true; }); wLight.intensity = 14; c.setLight({ hemi: [0x5a6688, 1.05, 0x2a2e3c], fog: [0x161c2c, 40, 320] }); fade(0);
    later(1.4, () => cmd('', '성 밖이다. 성벽 위 화톳불이 멀어진다.', 3.6)); later(5.2, () => ppl.talk(dol, '…이제 돌아갈 수 없어.', 2.8)); later(8.4, () => ppl.talk(me, '강 포수… 석이 형…', 2.6)); later(11.6, dawn); }); }
  function dawn() { if (st.ph === 'dawn') return; st.ph = 'dawn'; S.frozen = true; SFX.gong(); if (!st.out) st.cam = 'dawn';
    c.setLight({ sun: [0xffc8a0, 0.9], hemi: [0x8a94b4, 0.95, 0x40465a], fog: [0x6a7088, 50, 340], sky: [0x2a3456, 0xc89a8a, 0xffb080, [0.9, 0.08, 0.2], 0.6], clouds: [0x7a7a90, 0.5], exp: 1.18, snow: [0.04, 0.3] });
    say('닭이 운다 — 동이 튼다', 'dawn', 2.8); later(4, finish); }
  const fade = (v) => { const f = document.getElementById('fade'); if (f) f.style.opacity = v; };

  /* ───── 할 일 ───── */
  const fireN = () => Object.keys(st.got).length, shareN = () => Object.values(st.shared).filter(Boolean).length;
  ch.optHead = '골라서 할 일';
  ch.tasks = () => {
    const L = [{ id: 'watch', t: '보초 — 양 끝을 오가며 성 밖을 살핀다', req: true, done: () => st.watchT >= WATCH, at: () => (st.ph === 'watch' ? beat[st.next] : null), how: () => `${st.next === 'A' ? '왼쪽' : '오른쪽'} 끝 노란 고리 — 가만히 서면 졸음이 오른다`, n: () => [st.looks, 4], tag: () => `👀 ${st.next === 'A' ? '왼쪽' : '오른쪽'} 끝`, wait: st.ph !== 'watch' }];
    if (st.ph === 'intro' || st.ph === 'watch') return L;
    L.push({ id: 'fire', t: '꺼져 가는 불에 땔감 될 것을 넣는다', req: true, done: () => fireN() >= FIREN || st.ph !== 'fire', at: () => (st.ph !== 'fire' ? null : st.carry ? seatMe : (KIND.find((q) => !st.got[q.k] && st.carry !== q.k) || {}).at), how: () => (st.carry ? '들고 있는 것을 불 앞 주황 고리로' : '노란 고리 — 화살대 · 말뚝 · 솔가지'), n: () => [fireN(), FIREN], tag: () => (st.carry ? '🔥 불' : '🪵 땔감 될 것'), wait: st.ph !== 'fire' });
    if (st.ph === 'fire') return L;
    if (st.ph === 'rice') { L.push({ id: 'r_dol', t: '돌쇠에게 주먹밥 반쪽', req: true, done: () => !!st.shared.dol, at: () => padD, how: '돌쇠 곁 파란 고리에 서기', tag: '🍙 돌쇠' },
      { id: 'r_kang', t: '강 포수에게 한 입', req: false, done: () => !!st.shared.kang, gone: () => st.sat, at: () => padK, how: '파란 고리', tag: '🍙 강 포수' },
      { id: 'r_seok', t: '석이 형에게 한 입', req: false, done: () => !!st.shared.seok, gone: () => st.sat, at: () => padS, how: '파란 고리', tag: '🍙 석이 형' },
      { id: 'sit', t: '불가에 앉는다', req: true, done: () => st.sat, at: () => (st.shared.dol ? seatMe : null), how: '불 앞 주황 고리', tag: '🔥 불가', wait: !st.shared.dol });
      return L; }
    L.push({ id: 'rice', t: '마지막 주먹밥을 나눈다', req: true, done: () => true, at: () => null });
    L.push({ id: 'bow', t: '임금님 등불 — 자리에서 고개를 숙인다', req: true, done: () => st.bowed || st.ph === 'answer' || st.ph === 'out' || st.ph === 'dawn', at: () => (st.ph === 'patrol' && !st.bowed ? post : null), how: '보초 자리 노란 고리에 서기', tag: '🙇 보초 자리', wait: st.ph !== 'patrol' || st.bowed });
    if (st.ph === 'patrol') L.push({ id: 'pass', t: '등불이 지나간다', req: true, done: () => st.ev, at: () => null, how: '', wait: true });
    if (st.ph === 'answer' || st.ph === 'out' || st.ph === 'dawn') {
      L.push({ id: 'ans', t: '돌쇠에게 답한다', req: true, done: () => !!st.res, at: () => (st.ph === 'answer' ? ropePad : null), how: () => `줄사다리 앞 노란 고리 — 닭 울기까지 ${Math.max(0, Math.ceil(ANSWER - st.ansT))}초`, tag: '🪢 돌쇠', wait: st.ph !== 'answer' },
        { id: 'f_kang', t: '군막의 강 포수를 깨운다', req: false, done: () => st.fetched.includes('kang'), gone: () => !!st.res, at: () => tentPad, can: () => st.ph === 'answer', how: '군막 앞 파란 고리', tag: '🧓 강 포수(군막)' },
        { id: 'f_seok', t: '석이 형을 불러온다', req: false, done: () => st.fetched.includes('seok'), gone: () => !!st.res, at: () => seokPad, can: () => st.ph === 'answer', how: '저쪽 끝 보초 자리 파란 고리', tag: '🧑 석이 형' }); }
    return L; };
  ch.job = () => { if (S.frozen) return null;
    if (st.ph === 'watch') { const k = st.next; if (near(beat[k], 2.3)) return { key: 'b' + k + st.looks, label: '👀 성 밖을 살핀다', need: 0.8, fn: () => lookOut(k) }; return null; }
    if (st.ph === 'fire') { if (!st.carry) { for (const q of KIND) if (!st.got[q.k] && near(q.at, 2.2)) return { key: 'k' + q.k, label: `${q.ic} ${jo(q.name, '를', '을')} 줍는다`, need: 0.7, fn: () => take(q) }; } else if (near(seatMe, 2.6)) return { key: 'feed', label: '🔥 불에 넣는다', need: 0.7, fn: feed }; return null; }
    if (st.ph === 'rice') { if (!st.shared.dol && near(padD, 2)) return { key: 'rd', label: '🍙 돌쇠에게 반쪽', need: 0.8, fn: () => share('dol') }; if (!st.shared.kang && near(padK, 2)) return { key: 'rk', label: '🍙 강 포수에게 한 입', need: 0.8, fn: () => share('kang') }; if (!st.shared.seok && near(padS, 2)) return { key: 'rs', label: '🍙 석이 형에게', need: 0.8, fn: () => share('seok') }; if (st.shared.dol && near(seatMe, 2.4)) return { key: 'sit', label: '🔥 불가에 앉는다', need: 0.8, fn: () => sit(false) }; return null; }
    if (st.ph === 'patrol' && !st.bowed && near(post, 2.4)) return { key: 'bow', label: '🙇 고개를 숙이고 선다', need: 0.7, fn: bow };
    if (st.ph === 'answer') { if (near(ropePad, 2.6)) return { key: 'ans', label: '🪢 돌쇠에게 답한다', need: 0.8, fn: card }; if (!st.fetched.includes('kang') && near(tentPad, 2.2)) return { key: 'fk', label: '🤚 강 포수를 깨운다', need: 1.0, fn: () => fetch('kang') }; if (!st.fetched.includes('seok') && near(seokPad, 2.2)) return { key: 'fs', label: '🤚 석이 형을 부른다', need: 0.8, fn: () => fetch('seok') }; }
    return null; };

  /* ───── 매 틀 ───── */
  ch.ground = (x, z) => (st.meCl != null && Math.hypot(x - foot[0], z - foot[1]) < 1.6 ? lad.y0 + st.meCl * lad.h : null);
  ch.update = (dt) => {
    myLamp.position.set(S.px, H(S.px, S.pz) + 2.4, S.pz); myLamp.intensity = st.out ? 2 : 5;
    if (st.ph === 'watch' && !S.frozen) { st.watchT += dt; const df = Math.hypot(S.px - FX[0], S.pz - FX[1]);
      st.acc.sleep += (S.moving ? -3 : 2.4) * dt; st.acc.cold += (df > 9 ? 0.7 : -0.9) * dt; st.accT += dt;
      if (st.accT >= 1) { st.accT = 0; if (Math.abs(st.acc.sleep) >= 0.5) val('sleep', st.acc.sleep, '보초', true); if (Math.abs(st.acc.cold) >= 0.5) val('cold', st.acc.cold, df > 9 ? '불에서 멀다' : '불 곁', true); st.acc = { sleep: 0, cold: 0 }; }
      if (!st.revealed && st.watchT > 15) reveal();
      if (S.v.sleep >= 95 && !S.frozen) doze();
      const g = document.getElementById('gauge'), left = Math.max(0, WATCH - st.watchT); if (g) { g.querySelector('.lt').textContent = `🌙 보초 교대까지 ${Math.ceil(left)}초`; g.querySelector('i').style.width = (st.watchT / WATCH) * 100 + '%'; g.querySelector('.fl').textContent = `😴 졸음 ${Math.round(S.v.sleep)} · 🥶 추위 ${Math.round(S.v.cold)} — 오가면 졸음이 내린다`; g.className = 'gauge' + (S.v.sleep > 70 ? ' hot' : ''); }
      if (st.watchT >= WATCH) toFire(); }
    if (st.ph === 'patrol') patStep(dt);
    if (st.ph === 'answer' && !S.frozen && !c.choosing()) { st.ansT += dt; const left = Math.max(0, ANSWER - st.ansT), g = document.getElementById('gauge');
      if (g) { g.querySelector('.lt').textContent = `🐓 닭 울기까지 ${Math.ceil(left)}초`; g.querySelector('i').style.width = (1 - left / ANSWER) * 100 + '%'; g.querySelector('.fl').textContent = st.fetched.length ? `곁에 ${st.fetched.map((k) => NM[k]).join(' · ')}` : '혼자 답할까, 동무를 데려올까'; g.className = 'gauge' + (left < 15 ? ' hot' : ''); }
      S.tension = 0.3 + 0.4 * (1 - left / ANSWER); if (left <= 0) { say('닭이 운다 — 돌쇠가 줄을 잡는다', 'cock', 2.4); card(); } }
    for (const p of [dol]) if (p.climb) { const cl = p.climb; if (cl.t === 0 && Math.hypot(p.x - foot[0], p.z - foot[1]) < 0.7) { cl.t = 0.001; p.tx = p.x; p.tz = p.z; p.ry = ryOut(ropeA); p.yAt = () => lad.y0 + Math.min(1, cl.t) * lad.h; SFX.wood(); }
      else if (cl.t > 0) { cl.t += dt / 2.6; if (cl.t >= 1) { p.m.visible = false; p.yAt = null; const f = cl.after; p.climb = null; if (f) f(); } } }
    if (st.meCl != null && !st.out) { st.meCl += dt / 2.8; S.moving = true; if (st.meCl >= 1) outside(); }
    if (st.carry) { const q = KIND.find((k) => k.k === st.carry); kLight.position.set(S.px, H(S.px, S.pz) + 1.4, S.pz); kLight.intensity = q ? 2 : 0; } else kLight.intensity = 0;
    pads.post.m.visible = st.ph === 'patrol' && !st.bowed; pads.bA.m.visible = st.ph === 'watch' && st.next === 'A'; pads.bB.m.visible = st.ph === 'watch' && st.next === 'B';
    for (const q of KIND) pads['k_' + q.k].m.visible = st.ph === 'fire' && !st.carry && !st.got[q.k];
    pads.fire.m.visible = (st.ph === 'fire' && !!st.carry) || (st.ph === 'rice' && !!st.shared.dol && !st.sat);
    pads.d.m.visible = st.ph === 'rice' && !st.shared.dol; pads.k.m.visible = st.ph === 'rice' && !st.shared.kang && !st.sat; pads.s.m.visible = st.ph === 'rice' && !st.shared.seok && !st.sat;
    pads.rope.m.visible = st.ph === 'answer'; pads.tent.m.visible = st.ph === 'answer' && !st.fetched.includes('kang'); pads.seok.m.visible = st.ph === 'answer' && !st.fetched.includes('seok');
    if (st.ph === 'fire' || st.ph === 'rice') fire.level = Math.max(0.12, fire.level - dt / 260);
  };
  const fv = (f) => (c.cam.aspect < 1 ? Math.min(68, f * 1.4) : f);
  const cy = (p, fy, up) => Math.max(H(p[0], p[1]) + 1.6, fy + up);
  ch.cine = () => { const py = H(S.px, S.pz);
    if (st.cam === 'patrol') { const k = [kingP.x, kingP.z], p = off(post, 2.5, -9); return { pos: [p[0], cy(p, py, 4.2), p[1]], look: [k[0], H(k[0], k[1]) + 1.6, k[1]], fov: fv(44) }; }
    if (st.ph === 'intro') { const p = off(post, 10, 7), fy = H(post[0], post[1]); return { pos: [p[0], cy(p, fy, 6.5), p[1]], look: [post[0] + OUT[0] * 3, fy + 2.4, post[1] + OUT[1] * 3], fov: fv(50) }; }
    if (st.cam === 'reveal') { const m = [(S.px + dol.x) / 2, (S.pz + dol.z) / 2], p = off(m, -4.2, -0.8); return { pos: [p[0], cy(p, py, 1.9), p[1]], look: [m[0], py + 1.25, m[1]], fov: fv(44) }; }
    if (st.cam === 'fire') { const p = off(FX, 7, -3.4); return { pos: [p[0], cy(p, H(FX[0], FX[1]), 3.4), p[1]], look: [FX[0], H(FX[0], FX[1]) + 0.8, FX[1]], fov: fv(46) }; }
    if (st.cam === 'king') { const m = [(S.px + kingP.x) / 2, (S.pz + kingP.z) / 2], p = off(m, -4.2, -2.6), fy = H(m[0], m[1]); return { pos: [p[0], cy(p, fy, 2.4), p[1]], look: [m[0], fy + 1.3, m[1]], fov: fv(44) }; }
    if (st.cam === 'ev') { const m = off(st.evAt, 1.1, 0), p = off(m, 6.2, 1.6), fy = H(m[0], m[1]); return { pos: [p[0], cy(p, fy, 3.2), p[1]], look: [m[0], fy + 1.2, m[1]], fov: fv(48) }; }
    if (st.cam === 'rope' && st.ph !== 'dawn') { const lk = [foot[0], lad.y0 + 2.4, foot[1]], p = off(foot, 9, 3.6); return { pos: [p[0], cy(p, lad.y0, 3.4), p[1]], look: lk, fov: fv(48) }; }
    if (st.cam === 'outside') { const o = ringAt(ropeA, 1 + 7 / R(ropeA)), p = [o[0] + OUT[0] * 9 + LAT[0] * 3.5, o[1] + OUT[1] * 9 + LAT[1] * 3.5], top = ringAt(ropeA, 1); return { pos: [p[0], cy(p, H(o[0], o[1]), 2.2), p[1]], look: [top[0], topY - 1.2, top[1]], fov: fv(54) }; }
    if (st.cam === 'dawn') { const p = off(foot, 13, 4.5), top = ringAt(ropeA, 1); return { pos: [p[0], cy(p, lad.y0, 5), p[1]], look: [top[0], topY, top[1]], fov: fv(50) }; }
    return null; };
  ch.tags = (put) => {
    const hy = (p) => H(p.x, p.z) + 2.5;
    if (st.ph === 'watch') { const q = beat[st.next]; put(q[0], H(q[0], q[1]) + 2.4, q[1], `👀 ${st.next === 'A' ? '왼쪽' : '오른쪽'} 끝`, ''); }
    if (st.ph === 'fire') { for (const q of KIND) if (!st.got[q.k] && st.carry !== q.k) put(q.at[0], H(q.at[0], q.at[1]) + 1.4, q.at[1], `${q.ic} ${q.name}`); put(FX[0], H(FX[0], FX[1]) + 2.6, FX[1], `🔥 화톳불 ${fireN()}/${FIREN}`, st.carry ? 'hot' : ''); }
    if (st.ph === 'rice' || st.ph === 'fire' || (st.ph === 'watch' && S.cht < 30)) for (const k of ['dol', 'kang', 'seok']) { const p = FR[k]; if (p.m.visible && Math.hypot(p.x - S.px, p.z - S.pz) < 22) put(p.x, hy(p), p.z, `${IC[k]} ${NM[k]}${st.ph === 'rice' && st.shared[k] ? ' 🍙' : ''}`, st.ph === 'rice' && !st.shared[k] ? 'good' : ''); }
    if (st.ph === 'patrol' && kingP.m.visible) put(kingP.x, H(kingP.x, kingP.z) + 2.8, kingP.z, '🏮 임금님', 'hot');
    if (st.ph === 'answer') { put(dol.x, hy(dol) + 0.3, dol.z, '🪢 돌쇠 — 「같이 가자」', 'hot'); if (!st.fetched.includes('kang')) put(tentK[0], H(tentK[0], tentK[1]) + 3.4, tentK[1], '🧓 강 포수 — 군막에서 잔다'); if (!st.fetched.includes('seok')) put(seok.x, hy(seok), seok.z, '🧑 석이 형'); }
  };
  ch.mini = (g, k, MX, MZ) => { const dot = (q, col, r = 5) => { if (!q) return; g.fillStyle = col; g.beginPath(); g.arc(MX(q[0]), MZ(q[1]), r, 0, 6.28); g.fill(); };
    dot(FX, '#ff8a3a', 4); if (st.ph === 'watch') dot(beat[st.next], '#e8a020'); if (st.ph === 'patrol' && kingP.m.visible) dot([kingP.x, kingP.z], '#ffe08a', 6);
    if (st.ph === 'answer') { dot(ropePad, '#e8a020', 6); if (!st.fetched.includes('kang')) dot(tentPad, '#4aa0e0'); if (!st.fetched.includes('seok')) dot(seokPad, '#4aa0e0'); } };
  /* 채우기 3: 닭 울기 전에 */
  c.clock({ id: 'cock', total: ANSWER, left: () => (st.ph === 'answer' && !st.res ? ANSWER - st.ansT : null), ok: () => !!st.res, label: '🐓 닭 울기 전에',
    miss: '닭이 운다 — 돌쇠가 줄을 잡는다(그 자리에서 정해야 한다)', who: '돌쇠', hurry: '막동아… 곧 닭이 울어.', relief: '돌쇠 「…알았어.」' });
  ch.bot = { beat: () => beat[st.next], kind: () => { const q = KIND.find((x) => !st.got[x.k] && st.carry !== x.k); return st.carry ? seatMe : q ? q.at : null; }, pads: () => ({ d: padD, k: padK, s: padS, sit: seatMe, post, rope: ropePad, tent: tentPad, seok: seokPad }), stance: () => stance };

  function finish() {
    if (st.done) return; st.done = true; st.ph = 'end'; S.frozen = false; S.tension = 0; gauge(false);
    const r = st.res || 'let', away = r === 'heldFail' || r === 'let'; Tg.s38 = r;
    if (away) Tg.away = { ...(Tg.away || {}), dol: '서른여드레째 밤 성벽을 넘어 떠났다' };
    if (r === 'fled') Tg.meFled = 1;
    const me1 = { held: '돌쇠를 붙잡았다 — 돌쇠가 남았다', heldFail: '붙잡으려 했지만 돌쇠는 넘어갔다', let: '눈감았다 — 돌쇠가 혼자 넘어갔다', fled: '돌쇠와 함께 성벽을 넘었다' }[r];
    Tg.kline = { ...(Tg.kline || {}), s38: [KLINE, me1] };
    const fn = st.fetched.map((k) => NM[k]).join(' · ');
    Tg.diary = { ...(Tg.diary || {}), s38: `서른여드레째 — 달 없는 밤 보초. 돌쇠가 「같이 집에 가자」고 했다. ${{ held: `${fn ? jo(fn, '와', '과') + ' 함께 ' : ''}붙잡았고, 돌쇠는 남았다.`, heldFail: '붙잡았지만 돌쇠는 「미안해」 하고 넘어갔다.', let: '나는 눈감았다. 돌쇠는 혼자 넘어갔다.', fled: '나는 돌쇠와 함께 줄사다리를 넘었다.' }[r]}` };
    const head = { held: '돌쇠가 남았다', heldFail: '돌쇠는 넘어갔다', let: '돌쇠를 보내 주었다', fled: '돌쇠와 함께 성벽을 넘었다' }[r];
    const evL = { caught: '임금님 등불이 지나간 뒤, 초관이 「줄 가진 놈 없나」 하고 성벽을 뒤졌다.', let: '임금님이 서쪽 성벽에서 넘는 사람들을 눈감아 주셨다는 말이 돌았다.', talk: '임금님이 넘으려던 사람들의 사연을 들어 주셨다는 말이 돌았다.' }[stance];
    endChapter({ head, v0, t0,
      marks: [{ t: `보초 — 성 밖을 살핀 번 ${st.looks}`, ok: st.looks >= 3 && !st.doze }, { t: `화톳불을 살렸다 ${fireN()}/${FIREN}`, ok: !Tg.s38FireHelp }, { t: `주먹밥을 나눴다 ${Object.values(st.shared).filter((v) => v === 'me').length}`, ok: st.shared.dol === 'me' }, { t: st.bowed ? '임금님 등불 앞에 섰다' : '등불이 지날 때 자리에 없었다', ok: st.bowed }, { t: fn ? `답하기 전에 ${jo(fn, '를', '을')} 데려왔다` : '혼자 답했다', ok: st.fetched.length > 0 }],
      lines: ['달 없는 밤 — 동쪽 성벽 보초. 땔감도 없고, 죽은 멀겠다.', `돌쇠가 품에서 줄을 꺼냈다. 「오늘 밤 넘을 거야. 같이 집에 가자.」`,
        `화톳불에 ${fireN() >= FIREN && !Tg.s38FireHelp ? '부러진 화살대 · 말뚝 · 솔가지를 넣어 살렸다' : '강 포수가 불을 살렸다'}. 마지막 주먹밥은 ${st.shared.dol === 'me' ? '돌쇠와 나눴다' : '석이 형이 자기 몫을 돌쇠에게 주었다'}.`, evL,
        { held: `붙잡았다 — ${fn ? fn + '도 같이 말렸고, ' : ''}돌쇠는 줄사다리를 걷어 올렸다.`, heldFail: '붙잡았지만 돌쇠의 마음은 이미 성 밖에 있었다. 돌쇠는 넘어갔다.', let: '눈감았다. 돌쇠는 「어머니한테 네 이야기 할게」 하고 넘어갔다.', fled: '돌쇠와 함께 줄사다리를 넘었다. 이제 성으로 돌아갈 수 없다.' }[r]],
      quotes: [['돌쇠', { held: '하루만 더… 막동이 너 때문이야.', heldFail: '미안해, 막동아.', let: '고마워. 잊지 않을게.', fled: '집에 가자, 막동아!' }[r]], ['강 포수', st.fetched.includes('kang') ? '이 늙은이도 집이 있다. 그래도 버틴다.' : r === 'fled' ? '(군막에서 자고 있었다)' : '…돌쇠 녀석.'], ['석이 형', r === 'fled' ? '(저쪽 끝 보초 자리에 혼자 서 있었다)' : '…먹어. 나는 맨 끝에 먹는다.']],
      morning: r === 'fled' ? '「성 밖 눈 덮인 비탈 — 돌쇠와 나, 둘뿐이다.」' : `「밤새 ${stance === 'let' ? '여러' : '몇'} 사람이 성벽을 넘었다고 한다. ${r === 'held' ? '돌쇠는 불가에서 졸고 있다.' : '돌쇠 자리가 비었다.'}」`,
      pass: [`👥 돌쇠 — ${r === 'held' ? '곁에 있다' : r === 'fled' ? '나와 함께 성 밖에' : '떠났다'}`, r === 'fled' ? '🪢 마흔이레째 — 성문을 성 밖에서 본다' : '🚪 마흔이레째 「성문 앞」으로 이어진다'],
      hist: '<b>진짜 역사는</b> — 성안은 추위와 배고픔이 심해 견디기 어려웠고, 포위를 뚫을 가능성도 점점 사라졌다. 장졸들은 지쳐 갔다(사회 5-2 지도서 198쪽 참고 글).<br><small>막동이 · 돌쇠 · 강 포수 · 석이 형 · 줄사다리 · 보초와 주먹밥 · 임금의 등불 행렬 · 초관의 말 · 모든 숫자는 놀이로 꾸민 것이다(지도서에서 찾지 못했다).</small>' });
  }
  ch.dispose = () => { for (const [o, i] of hidT) { try { o.setVisibleAt(i, true); } catch (e) { /* 그대로 */ } } hidT.length = 0; for (const L of [kLamp, myLamp, kLight, wLight]) scene.remove(L); scene.remove(coil); gauge(false); fade(0); S.frozen = false; S.tension = 0; };
  return ch;
}
