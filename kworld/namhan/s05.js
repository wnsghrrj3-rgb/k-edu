/* 남한산성 · 병사 판 닷새째 「내 쪽 화톳불」(큰판셋 C-6 · 차례 4 — 막동이 · 동쪽 성벽 · 눈 오는 밤)
   임금 판 닷새째 밤을 아래에서 겪는다. 군관 「명령이 내려왔다」 — K.d5: robe 임금의 이불이 동쪽 성벽에(내관이 들고 와 막동이를 감싼다 · 누구와 덮을까) ·
   house 헐린 집에서 나온 땔감(그 집 사람들은 어디서 자나 — 뒤에 분이네) · endure 「참으라」뿐.
   K.fireOut 에 'e' 가 있으면 동쪽 불은 임금의 밤에 꺼진 불 — 땔감이 안 온다: 군막 둘레에서 탈 것(부서진 울타리 · 짚단 · 궤짝 …)을 찾아 불을 살린다. 없으면 땔감 단이 쌓여 있어 밤이 덜 힘들다.
   새벽까지(3분쯤): 내 추위 · 졸음(불 곁은 따뜻하지만 졸리다 · 걸으면 깬다) + 불 땔감 + 동무 셋의 추위(너무 추워지기 전에 가서 깨우고 주물러 준다).
   석이 형은 늘 맨 끝 — 가장 먼 보초 자리. 너무 추워지면 발이 언다(frLine.seok). 넘기는 값: s05 · frLine · kline.s05 · diary.s05 · bond. 한 줄 가운데 슬래시 두 개 주석 금지. */
export default function s05(c) {
  const { S, THREE, scene, me, say, cmd, val, pad, pads, ppl, choose, SFX, GATES, FIRES, TENTS, CAMPS, later, endChapter, H, fort, ringAt, ART, art, glow, torchField, K, WALL_H } = c;
  const clone = (v) => JSON.parse(JSON.stringify(v)), v0 = clone(S.v), t0 = clone(S.tags), NIGHT = 180;
  const D5 = K.d5 || 'endure', LEAN = (K.fireOut || []).includes('e');
  const ch = { title: '내 쪽 화톳불', place: '동쪽 성벽', when: '닷새째 · 눈 오는 밤', goal: '동쪽 화톳불과 동무 셋 — 새벽까지 아무도 얼지 않게', len: NIGHT, idle: '', miniR: [272, 168, 362, 262] };
  const st = { ph: 'intro', nightT: 0, carry: 0, outT: 0, outMax: 0, outNow: 0, doze: 0, share: '', frost: {}, cry: false, visits: 0, done: false, ev: {} };
  ch.st = st;
  const NIGHTL = { sun: [0x7484b4, 0.32], hemi: [0x4c5674, 0.78, 0x22283a], fog: [0x1e2638, 34, 230], sky: [0x0a101e, 0x26304c, 0x56648c, [-0.2, 0.3, 0.6], 0.2], clouds: [0x384256, 0.55], exp: 1.32, snow: [0.72, 0.8] };
  c.setLight(NIGHTL);
  const hud = () => c.kingCmd(S.kcmd), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ───── 자리 ───── */
  const EF = FIRES.find((f) => f.k === 'e'), GE = GATES.E;
  const TE = TENTS.filter((t) => Math.hypot(t[0] - GE.ix, t[1] - GE.iz) < 34), tA = TE[0] || [EF.x - 4, EF.z + 4], tB = TE[1] || [EF.x - 10, EF.z + 16];
  const postK = ringAt(0.03, 0.95), postS = ringAt(-0.13, 0.95), firePad = [EF.x - 2.6, EF.z + 0.3], stackAt = [EF.x + 1.4, EF.z + 3];
  S.px = EF.x - 5.5; S.pz = EF.z + 2.5; S.pdir2 = Math.atan2(EF.x - S.px, EF.z - S.pz); ch.yaw = S.pdir2 + Math.PI;
  const fire = c.makeFire(EF.x, EF.z, { s: 1.15 }); fire.level = LEAN ? 0.55 : 0.85;

  /* ───── 사람: 군관 · 동무 셋 · 다른 보초 ───── */
  const off = ppl.cast('gen', tA[0] - 3, tA[1] - 1, -Math.PI / 2, { name: '군관', shirt: 0x34446a, pants: 0x2a2a34, lantern: true }); off.quiet = true; off.look = 'me';
  const kang = ppl.cast('gen', postK[0] - 0.6, postK[1] + 0.4, Math.atan2(1, 0), { name: '강 포수', shirt: 0x5e4e3a, pants: 0x3e3428, hairC: 0xd8d2c4 });
  const dol = ppl.cast('sol', EF.x - 0.6, EF.z + 2.4, Math.PI, { name: '돌쇠', shirt: 0x7a6a50, spear: false, small: 0.93 });
  const seok = ppl.cast('sol', postS[0] - 0.6, postS[1] + 0.3, Math.atan2(1, 0), { name: '석이 형', shirt: 0x5e6252, spear: true });
  const FR = { kang, dol, seok }, NAME = { kang: '👴 강 포수', dol: '🧒 돌쇠', seok: '🧑 석이 형' }, SHORT = { kang: '강', dol: '돌', seok: '석' };
  for (const k in FR) { FR[k].quiet = true; FR[k].look = 'me'; FR[k].k = k; } dol.pose = 'sit';
  /* 지난 사흘째 솜옷(내가 한 병사 판 · 없으면 임금의 솜옷 명령으로) */
  const coat = S.tags.s03coat || ({ sol: 'all', half: 'keep', none: 'robe', folk: 'none' })[K.quilt || 'sol'];
  const FK = { kang: coat === 'none' ? 1 : coat === 'robe' ? 0.9 : 0.75, dol: coat === 'all' || coat === 'dol' ? 0.75 : coat === 'robe' ? 0.9 : 1, seok: coat === 'all' ? 0.75 : coat === 'share' ? 0.86 : coat === 'robe' ? 0.9 : 1 };
  const RATE = { kang: 0.3, dol: 0.46, seok: 0.56 };
  const fc = { kang: 22, dol: 34, seok: 36 }, cool = { kang: 0, dol: 0, seok: 0 };
  const quiltOn = (p, v = true) => { const m = p.m || p; if (m.userData.quilt) m.userData.quilt.visible = v; };
  if (coat === 'all' || coat === 'robe') for (const k in FR) quiltOn(FR[k]); else { if (coat !== 'none') quiltOn(kang); if (coat === 'dol') quiltOn(dol); if (coat === 'share') quiltOn(seok); }
  let coatMe = S.tags.coatMe != null ? S.tags.coatMe : coat === 'all' || coat === 'keep' || coat === 'robe' ? 1 : 0; if (coatMe >= 1) quiltOn(me);
  for (const a of [-0.34, -0.26, 0.14, 0.33]) { const [x, z] = ringAt(a, 0.955); const p = ppl.cast('sol', x, z, Math.atan2(Math.cos(a), Math.sin(a)) + Math.PI, { spear: true }); p.quiet = true; p.pose = 'shiver'; }
  const nae = ppl.cast('nae', S.px - 16, S.pz + 6, 0, { lantern: true }); nae.quiet = true; nae.speed = 4.2; nae.m.visible = D5 === 'robe';
  const carter = ppl.cast('carter', S.px - 18, S.pz + 9, 0); carter.quiet = true; carter.speed = 3.4; carter.m.visible = D5 === 'house';

  /* ───── 꾸밈: 등불 · 군막 · 눈 더미 · 성 밖 적의 불 ───── */
  const lights = [];
  for (const [x, z] of [[tA[0] - 2.6, tA[1] + 1.8], [tB[0] - 2.4, tB[1] - 2.2]]) { fort.put(ART.nh_lantern_post ? 'nh_lantern_post' : 'nh_torch_post', x, z, 0, 1, [0.2, 2.2, 0.2, 0x5a4030]); const L = new THREE.PointLight(0xffb868, 7, 12, 1.6); L.position.set(x, H(x, z) + 2.5, z); scene.add(L); lights.push(L); glow(scene, x, H(x, z) + 2.1, z, 2.2, 0xffc890); }
  for (const p of [postK, postS]) { fort.put('nh_torch_post', p[0] - 1.6, p[1] + 1.2, 0, 1, [0.18, 2.2, 0.18, 0x5a4030]); }
  const postGlow = glow(scene, postK[0] - 1.6, H(postK[0], postK[1]) + 2.3, postK[1] + 1.2, 2.4, 0xffb060), sGlow = glow(scene, postS[0] - 1.6, H(postS[0], postS[1]) + 2.3, postS[1] + 1.2, 1.4, 0xff9a50);
  const moon = new THREE.PointLight(0xa8bce8, 7, 13, 1.4); scene.add(moon); lights.push(moon);
  const kLamp = new THREE.PointLight(0xffa860, 6, 10, 1.6); kLamp.position.set(postK[0] - 1.6, H(postK[0], postK[1]) + 2.4, postK[1] + 1.2); scene.add(kLamp); lights.push(kLamp);
  for (const [dx, dz, r] of [[-6, 6, 0.4], [4, 10, 1.2], [-9, -3, 2.1], [8, -6, 0.2]]) fort.put('nh_drift', tA[0] + dx, tA[1] + dz, r, 1, null);
  const campE = CAMPS.find((q) => q.k === 'e') || CAMPS[0];
  const enemy = []; for (const cp of [campE]) { enemy.push(c.makeFire(cp.x, cp.z, { light: false, s: 1.8 })); glow(scene, cp.x, H(cp.x, cp.z) + 6, cp.z, 26, 0xff8a40); }
  const spots = []; for (let i = 0; i < 46; i++) { const a = 0.05 + (i / 46) * 1.0 - 0.45, k = 1.25 + ((i * 37) % 11) / 11 * 0.5, q = ringAt(a, k); spots.push([q[0], q[1]]); }
  const tf = torchField(scene, spots, { size: 2.2 }); tf.show(spots.length);

  /* ───── 땔감: 쌓인 단 · 둘레의 탈 것 ───── */
  let stackN = LEAN ? (D5 === 'house' ? 2 : 0) : D5 === 'house' ? 8 : 5;
  const stackG = new THREE.Group(); scene.add(stackG); stackG.position.set(stackAt[0], H(stackAt[0], stackAt[1]), stackAt[1]);
  const logG = new THREE.CylinderGeometry(0.11, 0.12, 1.2, 6), logM = new THREE.MeshStandardMaterial({ color: 0x8a6440, roughness: 0.95 });
  function drawStack() { while (stackG.children.length) stackG.remove(stackG.children[0]); for (let i = 0; i < stackN; i++) { const row = Math.floor(i / 3), col = (i % 3) - 1 + (row % 2) * 0.5; if (ART.nh_wood) { const w = art('nh_wood'); w.rotation.y = Math.PI / 2 + ((i * 7) % 5 - 2) * 0.03; w.position.set(col * 0.42, row * 0.27, ((i * 3) % 4 - 1.5) * 0.03); stackG.add(w); continue; } for (let j = 0; j < 3; j++) { const m = new THREE.Mesh(logG, logM); m.rotation.x = Math.PI / 2; m.position.set(col * 0.42 + (j - 1) * 0.13, 0.13 + row * 0.24 + (j === 1 ? 0.1 : 0), 0); m.castShadow = true; stackG.add(m); } } }
  drawStack();
  const MK = {
    fence: () => fort.put('nh_fence', 0, 0, 0, 1, () => { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1 - (i % 2) * 0.4, 0.12), logM); p.position.set(i * 0.5 - 0.75, 0.5, 0); p.rotation.z = (i % 2 ? 0.4 : -0.1); g.add(p); } const r = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 0.1), logM); r.position.set(0, 0.7, 0); r.rotation.z = 0.25; g.add(r); return g; }),
    straw: () => { if (ART.nh_straw_stook) return art('nh_straw_stook'); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.8, 9), new THREE.MeshStandardMaterial({ color: 0xc8a85a, roughness: 1 })); m.geometry.translate(0, 0.4, 0); return m; },
    crate: () => { if (ART.nh_crate_empty) return art('nh_crate_empty'); const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.7), new THREE.MeshStandardMaterial({ color: 0x7a5a3a })); b.position.y = 0.25; b.rotation.z = 0.25; g.add(b); return g; },
    brush: () => { if (ART.nh_brush_dry) return art('nh_brush_dry'); const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 1.1, 4), new THREE.MeshStandardMaterial({ color: 0x5a4632 })); p.position.set((i - 2) * 0.12, 0.45, (i % 2) * 0.1); p.rotation.z = (i - 2) * 0.3; g.add(p); } return g; },
    spear: () => { if (ART.nh_spear_broken) return art('nh_spear_broken'); const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.6 - i * 0.3, 5), logM); p.rotation.z = Math.PI / 2; p.rotation.y = i * 0.5; p.position.set(0, 0.06 + i * 0.08, 0); g.add(p); } return g; },
    mat: () => { if (ART.nh_mat_old) return art('nh_mat_old'); const m = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.9), new THREE.MeshStandardMaterial({ color: 0xa88a52, roughness: 1 })); m.position.y = 0.06; const g = new THREE.Group(); g.add(m); return g; },
    scrap: () => { if (ART.nh_wood_scrap) return art('nh_wood_scrap'); const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(logG, logM); p.scale.set(0.8, 0.5, 0.8); p.rotation.z = Math.PI / 2; p.rotation.y = i * 1.1; p.position.set((i % 2) * 0.2, 0.1 + Math.floor(i / 2) * 0.16, 0); g.add(p); } return g; },
    wheel: () => { if (ART.nh_wheel_broken) return art('nh_wheel_broken'); const m = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.08, 6, 14), logM); m.rotation.x = Math.PI / 2; m.position.y = 0.1; const g = new THREE.Group(); g.add(m); return g; } };
  const SP = [
    { k: 'fence', name: '부서진 울타리', at: [tB[0] - 5.5, tB[1] + 3] }, { k: 'straw', name: '짚단', at: [tA[0] - 6, tA[1] - 4.5] }, { k: 'crate', name: '빈 궤짝', at: [tA[0] - 11, tA[1] + 5.5] }, { k: 'brush', name: '성벽 밑 마른 덤불', at: ringAt(0.13, 0.925) },
    { k: 'spear', name: '부러진 창 자루', at: [tA[0] - 2, tA[1] + 8] }, { k: 'mat', name: '낡은 멍석', at: [tB[0] + 3.5, tB[1] + 5.5] }, { k: 'scrap', name: '땔감 부스러기', at: ringAt(-0.06, 0.875) }, { k: 'wheel', name: '부서진 수레바퀴', at: [tA[0] - 16, tA[1] - 2] }].slice(0, LEAN ? 8 : 4);
  SP.forEach((q, i) => { q.got = false; const m = MK[q.k](); if (m) { m.position.set(q.at[0], H(q.at[0], q.at[1]) - 0.04, q.at[1]); m.rotation.y = i * 1.3; if (!m.parent) scene.add(m); } q.m = m; pad('sp' + i, q.at[0], q.at[1], 0xffcf4d, 1.9); });
  /* 내 팔의 땔감 */
  const armG = new THREE.Group(); armG.position.set(0, 1.0, 0.42); me.add(armG);
  function drawArm() { while (armG.children.length) armG.remove(armG.children[0]); for (let i = 0; i < st.carry; i++) { if (ART.nh_wood) { const w = art('nh_wood'); w.scale.setScalar(0.8); w.position.set(0, i * 0.2 - 0.1, i * 0.04); w.rotation.y = i * 0.12; armG.add(w); continue; } for (let j = 0; j < 2; j++) { const m = new THREE.Mesh(logG, logM); m.scale.set(0.8, 0.6, 0.8); m.rotation.z = Math.PI / 2; m.position.set(0, i * 0.18, (j - 0.5) * 0.2); armG.add(m); } } }

  /* ───── 패드 ───── */
  const FP = { kang: [kang.x - 1.6, kang.z + 0.6], dol: [dol.x - 1.5, dol.z + 0.9], seok: [seok.x - 1.6, seok.z + 0.5] };
  for (const k in FP) pad('f_' + k, FP[k][0], FP[k][1], 0x8ad0ff, 2.0);
  pad('fire', firePad[0], firePad[1], 0xff9a4d, 2.3); pad('stack', stackAt[0] - 1.4, stackAt[1] + 0.6, 0xffcf4d, 2.0);
  const near = (k, r) => pads[k] && Math.hypot(S.px - pads[k].x, S.pz - pads[k].z) < (r || pads[k].r + 0.5);
  const warmAt = (x, z) => fire.level > 0.02 ? Math.pow(fire.level, 0.6) * clamp(1 - Math.hypot(x - EF.x, z - EF.z) / 9, 0, 1) : 0;

  /* ───── 처음: 명령이 내려왔다 ───── */
  const KC = { robe: '내 옷과 이불을 군사에게', house: '빈 집을 헐어 땔감으로', endure: '참으라' };
  ch.start = () => { S.frozen = true; c.kingCmd(KC[D5] || KC.endure); SFX.drum(0.4); st.introC = 1;
    cmd('군관', '명령이 내려왔다! ' + ({ robe: '임금께서 당신 옷과 이불을 내리셨다!', house: '골목의 빈 집을 헐어 땔감으로 쓴다!', endure: '…임금께서 참으라 하신다. 그뿐이다.' })[D5], 4.2);
    if (D5 === 'robe') { nae.tx = S.px - 1.2; nae.tz = S.pz + 1.2; later(4.6, () => { st.introC = 2; ppl.talk(nae, '전하께서 내리신 이불이다. 동쪽 불을 맡은 막동이에게 먼저 주라 하셨다.', 4); });
      later(7.2, () => { quiltOn(me); coatMe = 2; SFX.good(); say('임금의 이불이 막동이 어깨를 감쌌다 — 따뜻하다', 'rb1', 3.4); val('cold', -25, '임금의 이불'); });
      later(10.6, () => { st.introC = 0; choose('임금의 이불 — 누구와 함께 덮을까?', [
        { ic: '🧑', t: '석이 형과 덮는다', s: '가장 먼 자리에 서는 형', gain: '석이 형이 덜 언다 · 마음 +8', loss: '나는 조금 춥다', fn: () => share('seok') },
        { ic: '🧒', t: '돌쇠와 덮는다', s: '제일 떠는 동무', gain: '돌쇠가 덜 언다 · 마음 +8', loss: '나는 조금 춥다', fn: () => share('dol') },
        { ic: '🧥', t: '나 혼자 덮는다', s: '임금님이 나에게 주셨다', gain: '내 추위가 아주 느리게 오른다', loss: '동무들이 부러워한다', fn: () => share('me') }], '임금 판 닷새째 밤 — 임금이 내준 옷과 이불이 동쪽 성벽에 왔다', { timer: 20, onTimeout: () => share('seok') }); }); }
    else if (D5 === 'house') { carter.tx = stackAt[0] - 0.6; carter.tz = stackAt[1] + 2.4; const cart = fort.put('nh_cart_wood', stackAt[0] + 2.2, stackAt[1] + 2.6, 2.2, 1, [1.4, 1.0, 2.2, 0x7a5a3a]);
      later(4.6, () => { st.introC = 2; ppl.talk(carter, LEAN ? '헐린 집 땔감이오. 남쪽 · 서쪽 불로 먼저 가고 동쪽엔 이것뿐이오.' : '헐린 집에서 나온 땔감이오! 여기 부려 놓겠소.', 4); });
      later(8.8, () => ppl.talk(seok, '골목 빈 집 두 채를 헐었대. …그 집 사람들은 오늘 밤 어디서 자나.', 4)); later(13, () => intro2()); if (cart) st.cart = cart; }
    else { later(4.6, () => { st.introC = 2; ppl.talk(dol, '참으라고? 발가락이 없어지는데!', 3.2); }); later(8, () => ppl.talk(kang, '……(불씨를 두 손으로 감싼다)', 3.2)); later(11.4, () => intro2()); } };
  function share(k) { st.share = k; S.tags.s05share = k;
    if (k === 'seok') { quiltOn(seok); FK.seok *= 0.55; val('bond', { seok: 8 }, '임금의 이불을 같이'); ppl.talk(seok, '…나는 괜찮은데. 고맙다.', 3); }
    if (k === 'dol') { quiltOn(dol); FK.dol *= 0.55; val('bond', { dol: 8 }, '임금의 이불을 같이'); ppl.talk(dol, '임금님 이불이다! 우리 엄마한테 자랑할 거야!', 3.2); }
    if (k === 'me') { ppl.talk(dol, '좋겠다…', 2.4); val('bond', { dol: -3 }, '혼자 덮었다'); }
    later(3, intro2); }
  function intro2() { if (st.ph !== 'intro') return; st.introC = 0;
    cmd(LEAN ? '강 포수' : '군관', LEAN ? '오늘 밤 동쪽엔 땔감이 안 온다. 군막 둘레에서 탈 것을 찾아라. 불이 꺼지면 다 언다.' : '동쪽 불 땔감은 쌓아 두었다. 새벽까지 꺼뜨리지 마라!', 4.4);
    later(4.6, () => { st.ph = 'night'; c.meet('fire'); S.frozen = false; gauge(true); S.tension = 0.2; say(LEAN ? '탈 것을 찾아 불에 넣고 — 동무들이 얼기 전에 가서 깨운다' : '불을 지키고 — 동무들이 얼기 전에 가서 깨운다', 'n0', 4); }); }
  ch.cine = () => {
    if (st.ph === 'intro' && st.introC === 1) return { pos: [S.px - 5, H(S.px, S.pz) + 3.4, S.pz + 4], look: [EF.x, H(EF.x, EF.z) + 1.4, EF.z], fov: 46 };
    if (st.ph === 'intro' && st.introC === 2) { if (D5 === 'robe') { const dx = EF.x - S.px, dz = EF.z - S.pz, l = Math.hypot(dx, dz) || 1, y = H(S.px, S.pz); return { pos: [S.px + dx / l * 3.4 - dz / l * 1.4, y + 1.9, S.pz + dz / l * 3.4 + dx / l * 1.4], look: [S.px - 0.4, y + 1.2, S.pz + 0.4], fov: 46 }; } return { pos: [EF.x - 10, H(EF.x, EF.z) + 4.6, EF.z + 7], look: [EF.x - 0.5, H(EF.x, EF.z) + 1, EF.z + 2], fov: 46 }; }
    if (st.ph === 'dawn') return { pos: [EF.x - 11, H(EF.x, EF.z) + 6, EF.z + 5], look: [EF.x + 10, H(EF.x, EF.z) + 5, EF.z - 4], fov: 50 };
    return null; };

  /* ───── 밤에 하는 일 ───── */
  function take(src, i) { if (st.carry >= 2) return; if (src === 'stack') { if (stackN <= 0) return; stackN--; drawStack(); } else { const q = SP[i]; q.got = true; if (q.m) q.m.visible = false; S.tags.s05found = (S.tags.s05found || 0) + 1; say(`${q.name} — 탈 것을 찾았다`, 'sp' + i, 2); }
    st.carry++; drawArm(); SFX.wood(); }
  function feed() { if (!st.carry) return; fire.level = Math.min(1.4, fire.level + 0.32 * st.carry); st.carry = 0; drawArm(); SFX.fire(); st.fed = (st.fed || 0) + 1;
    if (Math.hypot(dol.x - EF.x, dol.z - EF.z) < 5) ppl.talk(dol, fire.level > 0.6 ? '불이 살았다!' : '조금만 더…', 2); }
  const VLINE = { kang: ['……(언 손을 비벼 준다) 고맙다.', '나는 늙어서 괜찮다. 너나 졸지 마라.'], dol: ['막동아… 너는 집 생각 안 나?', '어, 깜빡 졸았네. 고마워!', '우리 소들은 누가 밥 주나…'], seok: ['…괜찮다. 돌쇠부터 봐라.', '나는 맨 끝이 편하다.', '고맙다, 막동아.'] };
  function visit(k) { const f = FR[k], was = fc[k]; if (st.fk === k) st.fk = null; fc[k] = Math.max(0, fc[k] - 42); cool[k] = 7; st.visits++; SFX.page();
    ppl.talk(f, st.frost[k] ? '발이… 그래도 괜찮다.' : VLINE[k][(st.visits + (k === 'dol' ? 1 : 0)) % VLINE[k].length], 3); if (was > 30) val('bond', { [k]: was > 65 ? 4 : 2 }, '밤에 깨워 주었다');
    if (f.pose === 'shiver' || f.pose === 'kneel') f.pose = k === 'dol' ? 'sit' : 'stand'; }
  /* 지금 갈 곳: 얼어 가는 동무 → 든 땔감 → 꺼져 가는 불의 땔감 → 조금 추운 동무 → 불 */
  const stackP = [stackAt[0] - 1.4, stackAt[1] + 0.6];
  function fuelSrc() { if (stackN > 0) return { at: stackP, src: 'stack', name: '쌓인 땔감' }; if (st.fuelI == null || SP[st.fuelI].got) { st.fuelI = null; let bd = 1e9; SP.forEach((q, i) => { if (q.got) return; const d = Math.hypot(S.px - q.at[0], S.pz - q.at[1]); if (d < bd) { bd = d; st.fuelI = i; } }); } if (st.fuelI == null) return null; const q = SP[st.fuelI]; return { at: q.at, src: 'sp', i: st.fuelI, name: q.name }; }
  function coldest(min) { const sk = st.fk; if (sk && cool[sk] <= 0 && fc[sk] >= min - 12) return sk; let b = null; for (const k in fc) if (fc[k] >= min && cool[k] <= 0 && (!b || fc[k] > fc[b])) b = k; if (b && min > 0) st.fk = b; return b; }
  function target() {
    const fk = coldest(68); if (fk) return { at: FP[fk], how: `${NAME[fk]}이(가) 얼어 간다! 가서 깨우고 주물러 준다`, tag: `🥶 ${NAME[fk]}`, kind: 'f' };
    if (st.carry > 0) return { at: firePad, how: `🪵 ${st.carry}단 — 화톳불(주황 고리)에 넣는다`, tag: '🔥 동쪽 불', kind: 'fire' };
    const fs = fuelSrc();
    if (fire.level < 0.5 && fs) return { at: fs.at, how: `불이 줄어든다 — ${fs.name}(노란 고리)에서 탈 것을 든다`, tag: `🪵 ${fs.name}`, kind: 'fuel' };
    const f2 = coldest(42); if (f2) return { at: FP[f2], how: `${NAME[f2]}이(가) 떤다 — 가서 깨운다(파란 고리)`, tag: `🥶 ${NAME[f2]}`, kind: 'f' };
    if (fs && fire.level < 0.8) return { at: fs.at, how: `${fs.name}(노란 고리)에서 탈 것을 미리 든다`, tag: `🪵 ${fs.name}`, kind: 'fuel' };
    if (S.v.sleep > 55) return { at: postK, how: '😴 졸린다 — 강 포수의 보초 자리까지 걸었다 오기', tag: '👣 보초 자리', kind: 'walk' };
    return { at: firePad, how: S.v.cold > 50 ? '몸이 언다 — 화톳불 곁에서 녹인다(오래 있으면 졸리다)' : '화톳불 곁 — 불과 동무들을 살핀다', tag: '🔥 동쪽 불', kind: 'warm' }; }
  ch.tasks = () => [{ id: 'night', t: '새벽까지 — 동쪽 불과 동무 셋', req: true, done: () => st.ph === 'dawn' || st.ph === 'end', at: () => st.ph === 'night' ? target().at : null, how: () => target().how, tag: () => target().tag, wait: st.ph !== 'night' }];
  ch.job = () => {
    if (st.ph !== 'night' || S.frozen) return null;
    if (st.carry > 0 && near('fire', 3)) return { key: 'feed', label: `🔥 불에 넣는다 (${st.carry}단)`, need: 0.6, fn: feed };
    for (const k in FP) if (cool[k] <= 0 && near('f_' + k, 2.5) && fc[k] > 12) return { key: 'v' + k, label: `🫱 ${NAME[k]} — 깨우고 주물러 준다`, need: 1.0, fn: () => visit(k) };
    if (st.carry < 2 && stackN > 0 && near('stack', 2.6)) return { key: 'stack' + stackN, label: '🪵 땔감 한 단을 든다', need: 0.6, fn: () => take('stack') };
    if (st.carry < 2) for (let i = 0; i < SP.length; i++) if (!SP[i].got && near('sp' + i, 2.4)) return { key: 'sp' + i, label: `🪵 ${SP[i].name} — 줍는다`, need: 0.9, fn: () => take('sp', i) };
    return null; };

  /* ───── 도움(가만히 오래 있으면) ───── */
  ch.assist = (lv) => {
    const T = st.ph === 'night' ? target() : null;
    if (lv === 1) { ppl.talk(Math.hypot(S.px - kang.x, S.pz - kang.z) < 20 ? kang : dol, !T ? '막동아…' : T.kind === 'f' ? '막동아! 동무가 언다 — 가 봐라.' : T.kind === 'fire' ? '그거 불에 넣어라!' : T.kind === 'fuel' ? '불이 꺼져 간다. 탈 것을 찾아라!' : '졸지 마라, 걸어라.', 3); return; }
    if (st.ph !== 'night') return;
    S.tags.s05Help = (S.tags.s05Help || 0) + 1; fire.level = Math.min(1.4, fire.level + 0.35); const k = coldest(0); if (k) fc[k] = Math.max(0, fc[k] - 30); val('cold', 6, '가만히 서 있었다'); val('sleep', -20, '강 포수가 흔들어 깨웠다');
    say('강 포수가 대신 불을 지피고 동무를 깨웠다', 'as2' + S.tags.s05Help, 3); ppl.talk(kang, '……(말없이 불을 지핀다)', 2.6); };

  /* ───── 매 순간 ───── */
  function gauge(on) { const g = document.getElementById('gauge'); if (g) { g.style.display = on ? 'block' : 'none'; if (!on) g.className = 'gauge'; } }
  let hudT = 0;
  ch.update = (dt) => {
    for (const k in cool) if (cool[k] > 0) cool[k] -= dt;
    if (D5 === 'robe' && st.ph !== 'intro' && Math.hypot(nae.x - S.px, nae.z - S.pz) < 30) { nae.tx = S.px - 40; nae.tz = S.pz + 10; }
    if (D5 === 'robe' && nae.m.visible && st.ph === 'night' && Math.hypot(nae.x - S.px, nae.z - S.pz) > 28) nae.m.visible = false;
    if (st.ph === 'night' && !S.frozen) {
      st.nightT += dt; const V = S.v, gust = 1 + 0.4 * Math.max(0, Math.sin(st.nightT * 0.13));
      fire.level = Math.max(0, fire.level - dt / (LEAN ? 80 : 95) * gust);
      if (fire.level <= 0.02) { st.outT += dt; st.outNow += dt; st.outMax = Math.max(st.outMax, st.outNow); if (st.outNow > 0.5 && st.outNow < 0.6) { say('동쪽 불이 꺼졌다! 탈 것을 찾아라', 'out' + Math.floor(st.nightT), 2.6); SFX.bad(); } } else st.outNow = 0;
      const wm = warmAt(S.px, S.pz), ck = coatMe >= 2 ? (st.share === 'me' ? 0.45 : 0.7) : coatMe >= 1 ? 0.75 : coatMe > 0 ? 0.88 : 1;
      V.cold = clamp(V.cold + (0.55 * ck * gust - 1.7 * wm - (S.moving ? 0.12 : 0)) * dt, 0, 100);
      V.sleep = clamp(V.sleep + (S.moving ? -1.5 : 0.32 + 1.15 * wm) * dt, 0, 100);
      if (V.sleep >= 100) { st.doze++; V.sleep = 72; fire.level = Math.max(0, fire.level - 0.08); for (const k in fc) fc[k] = Math.min(100, fc[k] + 5); say('꾸벅… 깜빡 졸았다! 그 사이 불이 줄었다 — 걸어서 깨자', 'dz' + st.doze, 3); SFX.bad(); }
      if (V.cold >= 96) say('너무 춥다! 불 곁으로 — 아니면 걸어서 몸을 데운다', 'cc' + Math.floor(st.nightT / 20), 2.4);
      for (const k in FR) { const f = FR[k]; fc[k] = clamp(fc[k] + (RATE[k] * FK[k] * gust - 1.3 * warmAt(f.x, f.z)) * dt, 0, 100);
        if (fc[k] >= 100) { if (k === 'seok' && !st.frost.seok) { st.frost.seok = 1; SFX.bad(); say('석이 형 발이 얼었다… 그래도 형은 자리를 지킨다', 'fr', 3.6); ppl.talk(seok, '…발에 감각이 없다. 괜찮다, 서 있을 수는 있다.', 3.6); fc.seok = 80; }
          else if (k === 'dol' && !st.cry) { st.cry = true; ppl.talk(dol, '추워… 집에 가고 싶어…', 3.4); val('bond', { dol: -6 }, '돌쇠가 밤새 떨었다'); fc.dol = 85; }
          else if (k === 'kang' && !st.ev.kang) { st.ev.kang = 1; ppl.talk(kang, '……(입술이 파랗다)', 3); fc.kang = 88; } }
        f.pose = fc[k] > 82 ? 'shiver' : k === 'dol' ? 'sit' : 'stand'; }
      /* 밤의 일들 */
      if (!st.ev.a && st.nightT > 55) { st.ev.a = 1; if (Math.hypot(S.px - dol.x, S.pz - dol.z) < 12) ppl.talk(dol, '막동아… 저 산 너머가 우리 집 쪽이야.', 3.4); else say('멀리 성 밖 적의 불이 밤새 깜박인다', 'ea', 3); }
      if (!st.ev.b && st.nightT > 95) { st.ev.b = 1; if (!LEAN) { stackN += 2; drawStack(); cmd('군관', '땔감 한 짐 더 왔다! 동쪽 불은 꺼뜨리지 마라.', 3.2); } else cmd('강 포수', '……남쪽 불도 꺼졌단다. 오늘 밤은 다 같이 춥다.', 3.4); }
      if (!st.ev.c && st.nightT > 135) { st.ev.c = 1; ppl.talk(seok, st.frost.seok ? '……조금만 더. 새벽이 온다.' : '조금만 더. 새벽이 온다.', 3); }
      const left = Math.max(0, NIGHT - st.nightT), g = document.getElementById('gauge');
      if (g) { const L = fire.level, bars = '▮'.repeat(Math.ceil(Math.min(1, L) * 5)) + '▯'.repeat(5 - Math.ceil(Math.min(1, L) * 5)); g.querySelector('.lt').textContent = `🌙 새벽까지 ${Math.ceil(left)}초 · 🔥 ${L <= 0.02 ? '꺼졌다!' : bars}`; g.querySelector('i').style.width = (1 - left / NIGHT) * 100 + '%';
        g.querySelector('.fl').textContent = `🪵 든 것 ${st.carry} · 쌓인 땔감 ${stackN}단 · 🥶 ${Object.keys(FR).map((k) => SHORT[k] + ' ' + Math.round(fc[k])).join(' · ')}`; g.className = 'gauge' + (L <= 0.2 || Object.values(fc).some((v) => v > 75) ? ' hot' : ''); }
      S.tension = clamp(Math.max(0.5 - fire.level, 0) * 1.4 + Math.max(0, Math.max(...Object.values(fc)) - 70) / 60, 0, 1);
      if (left <= 0) dawn(); }
    kLamp.intensity = 5 + Math.sin(S.t * 9) * 0.6; moon.position.set(S.px - 1.5, H(S.px, S.pz) + 4.5, S.pz + 2);
    hudT -= dt; if (hudT <= 0) { hudT = 0.25; hud(); }
    const T = st.ph === 'night' ? target() : null;
    for (const k in FP) pads['f_' + k].m.visible = st.ph === 'night' && cool[k] <= 0 && fc[k] > 40;
    pads.fire.m.visible = st.ph === 'night' && st.carry > 0; pads.stack.m.visible = st.ph === 'night' && stackN > 0 && st.carry < 2;
    SP.forEach((q, i) => { pads['sp' + i].m.visible = st.ph === 'night' && !q.got && st.carry < 2 && (LEAN || fire.level < 0.6 || (T && T.kind === 'fuel')); });
  };
  ch.timeK = () => st.ph === 'night' ? Math.max(0, 1 - st.nightT / NIGHT) : 1;
  ch.tags = (put) => {
    if (st.ph !== 'night') return;
    const L = fire.level, bars = '▮'.repeat(Math.ceil(Math.min(1, L) * 5)) + '▯'.repeat(5 - Math.ceil(Math.min(1, L) * 5)); put(EF.x, H(EF.x, EF.z) + 3.6, EF.z, `🔥 동쪽 불 ${L <= 0.02 ? '— 꺼졌다' : bars}`, L < 0.3 ? 'hot' : 'good');
    for (const k in FR) { const f = FR[k], v = Math.round(fc[k]); if (Math.hypot(S.px - f.x, S.pz - f.z) < 45) put(f.x, H(f.x, f.z) + 2.7, f.z, `${NAME[k]} 🥶${v}${st.frost[k] ? '<small>발이 얼었다</small>' : ''}`, v >= 68 ? 'hot' : v >= 42 ? '' : 'good'); }
    const T = target(); if (T.kind === 'fuel' || LEAN) { const open = SP.map((q, i) => [q, i]).filter(([q]) => !q.got && q.at !== T.at).sort((a, b) => Math.hypot(S.px - a[0].at[0], S.pz - a[0].at[1]) - Math.hypot(S.px - b[0].at[0], S.pz - b[0].at[1])).slice(0, 2); for (const [q] of open) if (Math.hypot(S.px - q.at[0], S.pz - q.at[1]) < 30) put(q.at[0], H(q.at[0], q.at[1]) + 1.9, q.at[1], `🪵 ${q.name}`); }
    if (stackN > 0 && T.kind !== 'fuel' && Math.hypot(S.px - stackAt[0], S.pz - stackAt[1]) < 25) put(stackAt[0], H(stackAt[0], stackAt[1]) + 1.9, stackAt[1], `🪵 땔감 ${stackN}단`);
    if (st.carry > 0) put(S.px, H(S.px, S.pz) + 3.2, S.pz, `🪵 ×${st.carry}`); };
  ch.mini = (g, k, X, Z) => { const dot = (p, col, r = 5) => { g.fillStyle = col; g.beginPath(); g.arc(X(p[0]), Z(p[1]), r, 0, 6.28); g.fill(); };
    dot([EF.x, EF.z], fire.level <= 0.02 ? '#555' : fire.level < 0.3 ? '#e04a2a' : '#f0a030', 4 + fire.level * 4);
    for (const kk in FR) dot([FR[kk].x, FR[kk].z], fc[kk] >= 68 ? '#e04a2a' : '#3a8ad0', 4); for (const q of SP) if (!q.got) dot(q.at, '#8a6440', 3); };
  /* ───── 채우기 3 · 숨죽이는 장면(꾸민 것): 암문 밖 솔가지 몰래 줍기 ─────
     동쪽 성벽 남쪽 끝 암문 — 성 밖 비탈 가까이에 솔가지 단 셋. 멀리 청 진영의 등불이 천천히 이쪽으로 돌아본다(어둠 6초 → 도는 중 1.4초 → 비춤 3.6초).
     비출 때 움직이면 👁 눈금이 찬다(눈 더미 · 눈 덮인 바위 곁에 멈추면 차지 않는다). 다 차면 「들켰다」 — 든 솔가지를 떨어뜨리고 암문 안으로 물러난다(말로만 · 다치지 않는다).
     가만히 오래 있으면 석이 형이 앞장서 천천히 데려온다(솔가지 한 단). 값은 땔감뿐 — 별 · 동무 판정은 그대로. */
  const { R: RR, wallD: WD } = c, aG = -0.205, rG = RR(aG), wk = (d) => 1 + d / rG;
  const sn = { out: false, eye: 0, cyc: 0, lamp: 'dark', got: 0, caught: 0, help: 0, carry: 0, idle: 0, tw: [] };
  st.sn = sn;
  const gIn = ringAt(aG, wk(-3.6)), gOut = ringAt(aG, wk(3.8)), lampAt = ringAt(aG + 0.02, wk(40));
  pad('gIn', gIn[0], gIn[1], 0x8ad0ff, 1.8); pad('gOut', gOut[0], gOut[1], 0x8ad0ff, 1.8);
  fort.put('nh_rock_snow', ...ringAt(aG + 0.012, wk(-1.4)), 0.4, 0.8, [1.0, 0.6, 0.8, 0xd8dce4]);
  const COV = [[aG - 0.022, 7.5], [aG + 0.018, 10.5], [aG - 0.006, 14]].map(([a, d], i) => { const p = ringAt(a, wk(d)); fort.put(i === 1 ? 'nh_drift' : 'nh_rock_snow', p[0], p[1], i * 1.7, 1.25, [1.6, 0.9, 1.2, 0xe4e8f0]); return p; });
  COV.forEach((p, i) => { const q = ringAt(aG + [-0.022, 0.018, -0.006][i] + 0.006, wk([7.5, 10.5, 14][i] + 0.4)); const m = fort.put('nh_pine_twigs', q[0], q[1], i * 2.1, 0.9, [0.9, 0.35, 0.5, 0x5a4026]); sn.tw.push({ at: q, m, got: false }); pad('tw' + i, q[0], q[1], 0xffcf4d, 1.5); });
  const lampG = glow(scene, lampAt[0], H(lampAt[0], lampAt[1]) + 2.4, lampAt[1], 3.2, 0xffb060), lampG2 = glow(scene, lampAt[0] + 6, H(lampAt[0] + 6, lampAt[1] - 4) + 2.4, lampAt[1] - 4, 2.2, 0xffa050);
  const lampL = new THREE.PointLight(0xffb060, 0, 30, 1.5); lampL.position.set((gOut[0] + lampAt[0]) / 2, H(gOut[0], gOut[1]) + 6, (gOut[1] + lampAt[1]) / 2); scene.add(lampL); lights.push(lampL);
  const covered = () => COV.some((p) => Math.hypot(S.px - p[0], S.pz - p[1]) < 2.6);
  function goOut() { if (sn.out || st.ph !== 'night') return; sn.out = true; sn.eye = 0; sn.idle = 0; sn.t = 0; S.px = gOut[0]; S.pz = gOut[1]; SFX.door();
    say('암문 밖 — 멀리 청 진영의 등불이 이쪽을 볼 때는 멈춘다', 'sn0', 3.4); ppl.talk(seok, '…등불이 돌면 바위 곁에 엎드려.', 2.6); }
  function goIn(why) { sn.out = false; S.px = gIn[0]; S.pz = gIn[1]; SFX.door(); sn.carry = 0; if (why === 'ok' && sn.got) say(`솔가지 ${sn.got}단 — 아무도 모르게 들어왔다`, 'sn1', 3); }
  function caughtS() { sn.caught++; const lost = sn.carry; st.carry = Math.max(0, st.carry - lost); drawArm(); for (const t of sn.tw) if (t.got && t.lost == null && lost > 0 && t.inArm) { t.got = false; t.inArm = false; if (t.m) t.m.visible = true; } sn.got -= lost; sn.carry = 0; sn.eye = 0;
    SFX.bad(); c.beat('miss', { id: 'sn', miss: lost ? `들켰다 — 솔가지 ${lost}단을 떨어뜨렸다` : '들켰다', after: '암문 안으로 물러났다. 그 사이 불이 줄었다.' }); S.frozen = true; later(1.6, () => { S.frozen = false; goIn('caught'); }); }
  function pickT(i) { const t = sn.tw[i]; if (t.got || st.carry >= 2) return; t.got = true; t.inArm = true; if (t.m) t.m.visible = false; sn.got++; sn.carry++; st.carry++; drawArm(); SFX.wood(); }
  function snTick(dt) {
    if (st.ph !== 'night') { if (sn.out) goIn('end'); lampL.intensity = 0; return; }
    sn.cyc = (sn.cyc + dt) % 11; sn.lamp = sn.cyc < 6 ? 'dark' : sn.cyc < 7.4 ? 'turn' : 'lit';
    const on = sn.lamp === 'lit' ? 1 : sn.lamp === 'turn' ? (sn.cyc - 6) / 1.4 * 0.5 : 0; lampG.scale.setScalar(3.2 + on * 5); lampG2.scale.setScalar(2.2 + on * 2); lampL.intensity = sn.out ? on * 9 : 0;
    if (!sn.out || S.frozen) return;
    sn.t = (sn.t || 0) + dt;
    if (sn.lamp === 'lit' && !covered()) sn.eye += dt * (S.moving ? 0.5 : 0.07); else sn.eye = Math.max(0, sn.eye - dt * 0.12);
    if (sn.eye >= 1) { caughtS(); return; }
    if (S.moving) sn.idle = 0; else { sn.idle += dt; if (sn.idle > 14 && !sn.help) { sn.help = 1; S.tags.s05sneakHelp = 1; ppl.talk(seok, '막동아… 내 뒤로. 천천히.', 2.6); later(2.8, () => { if (!sn.out) return; const t = sn.tw.findIndex((q) => !q.got); if (t >= 0 && sn.carry === 0) pickT(t); for (const q of sn.tw) q.inArm = false; say('석이 형이 앞장서 천천히 데려왔다 — 솔가지 한 단', 'snh', 3); goIn('ok'); }); } }
    S.tension = Math.max(S.tension, Math.min(0.7, sn.eye * 0.7 + (sn.lamp === 'lit' ? 0.2 : 0)));
    const g = document.getElementById('gauge'); if (g) { g.querySelector('.fl').textContent = `👁 눈길 ${'▮'.repeat(Math.ceil(sn.eye * 5))}${'▯'.repeat(5 - Math.ceil(sn.eye * 5))} · 🏮 ${sn.lamp === 'lit' ? '등불이 이쪽을 본다 — 멈춰!' : sn.lamp === 'turn' ? '등불이 돈다…' : '어둡다 — 지금!'} · 🌿 ${sn.carry}단`; if (sn.eye > 0.5 || sn.lamp === 'lit') g.className = 'gauge hot'; } }
  const job0 = ch.job; ch.job = () => {
    if (st.ph !== 'night' || S.frozen) return null;
    if (!sn.out && near('gIn', 2.4) && sn.got < 2) return { key: 'gIn', label: '🕳 암문으로 몰래 나간다', need: 0.8, fn: goOut };
    if (sn.out) { for (let i = 0; i < 3; i++) if (!sn.tw[i].got && st.carry < 2 && near('tw' + i, 2.2)) return { key: 'tw' + i, label: '🌿 솔가지 단을 줍는다', need: 0.9, fn: () => pickT(i) };
      if (near('gOut', 2.4) && (sn.carry > 0 || sn.t > 6)) return { key: 'gOut', label: '🕳 암문으로 돌아온다', need: 0.6, fn: () => { for (const q of sn.tw) q.inArm = false; goIn('ok'); } }; return null; }
    return job0(); };
  const tasks0 = ch.tasks; ch.tasks = () => { const L = tasks0(), nx = sn.tw.find((q) => !q.got);
    L.push({ id: 'sneak', t: '(해도 되고 안 해도 된다) 암문 밖 솔가지 — 몰래 줍기', req: false, done: () => sn.got >= 2 && !sn.out, gone: () => st.ph !== 'night' && sn.got < 2, can: () => st.ph === 'night',
      at: () => (st.ph !== 'night' ? null : !sn.out ? gIn : st.carry >= 2 || !nx ? gOut : nx.at), how: () => (!sn.out ? '동쪽 성벽 남쪽 끝 파란 고리 — 암문' : '🏮 등불이 이쪽을 보면 바위 · 눈 더미 곁에 멈춘다 — 어두울 때 움직인다'), tag: () => (sn.out ? `🌿 솔가지 ${sn.carry}` : '🕳 암문') });
    if (sn.out) L[0] = { ...L[0], at: () => (st.carry >= 2 || !nx ? gOut : nx.at), how: () => '🏮 등불이 이쪽을 보면 멈춘다 — 다 주웠으면 암문(파란 고리)으로', tag: () => '🕳 암문 밖' };
    return L; };
  const update0 = ch.update; ch.update = (dt) => { update0(dt); snTick(dt);
    pads.gIn.m.visible = st.ph === 'night' && !sn.out && sn.got < 2; pads.gOut.m.visible = sn.out; sn.tw.forEach((q, i) => { pads['tw' + i].m.visible = sn.out && !q.got && st.carry < 2; }); };
  const tags0 = ch.tags; ch.tags = (put) => { tags0(put); if (st.ph !== 'night') return;
    if (sn.out || Math.hypot(S.px - gIn[0], S.pz - gIn[1]) < 30) put(lampAt[0], H(lampAt[0], lampAt[1]) + 4, lampAt[1], sn.lamp === 'lit' ? '🏮 청 진영 등불 — 이쪽을 본다' : '🏮 청 진영 등불', sn.lamp === 'lit' ? 'hot' : '');
    if (sn.out) put(S.px, H(S.px, S.pz) + 2.6, S.pz, covered() ? '🪨 숨었다' : `👁 ${Math.round(sn.eye * 100)}%`, covered() ? 'good' : sn.eye > 0.4 ? 'hot' : '');
    else if (Math.hypot(S.px - gIn[0], S.pz - gIn[1]) < 25 && sn.got < 2) put(gIn[0], H(gIn[0], gIn[1]) + 2.2, gIn[1], '🕳 암문'); };
  const assist0 = ch.assist; ch.assist = (lv) => { if (sn.out) { if (lv === 1) ppl.talk(seok, '등불이 돌 때는 멈춰라. 어두우면 가.', 2.6); else { for (const q of sn.tw) q.inArm = false; say('석이 형이 앞장서 데려왔다', 'sna', 2.6); goIn('ok'); } return; } assist0(lv); };
  /* 동쪽 불 시계(꺼지기 전에) — 넣으면 다시 찬다 */
  c.clock({ id: 'fire5', total: LEAN ? 80 : 95, refill: true, left: () => (st.ph === 'night' && !S.frozen ? fire.level * (LEAN ? 80 : 95) / (1 + 0.4 * Math.max(0, Math.sin(st.nightT * 0.13))) : null), ok: () => fire.level > 0.02, label: '🔥 동쪽 불이 꺼지기 전에',
    miss: '불이 꺼지면 — 동무들이 빨리 언다', who: '강 포수', hurry: '불이 꺼져 간다! 탈 것!', relief: '돌쇠 「불이 살았다!」' });
  ch.bot = { setFc: (k, v) => { fc[k] = v; }, tents: () => [tA, tB], target: () => target(), fire: () => firePad, stack: () => stackP, fc: () => ({ ...fc }), level: () => fire.level, carry: () => st.carry, sn: () => sn, gIn: () => gIn, gOut: () => gOut, cov: () => COV, tw: () => sn.tw.map((q) => ({ at: q.at, got: q.got })) };

  /* ───── 새벽 · 끝 ───── */
  function dawn() { if (st.ph !== 'night') return; st.ph = 'dawn'; S.frozen = true; S.tension = 0; gauge(false); SFX.gong();
    c.setLight({ sun: [0xffd0a0, 1.2], hemi: [0xb8c4dc, 1.1, 0x6a7080], fog: [0xb0b8c8, 60, 360], sky: [0x6a80a8, 0xf0d0b8, 0xffc890, [-0.9, 0.08, 0.2], 0.7], exp: 1.1, snow: [0.12, 0.3] });
    for (const L of lights) L.intensity *= 0.3; for (const k in FR) FR[k].pose = 'stand';
    say('새벽이 왔다 — 동쪽 하늘이 밝는다', 'dawn', 3); later(1.6, () => ppl.talk(dol, '살았다…! 우리 다 살았어!', 3)); later(4.4, () => ppl.talk(kang, '……(막동이 어깨를 한 번 두드린다)', 3)); later(7.6, finish); }
  function finish() {
    if (st.done) return; st.done = true; st.ph = 'end'; S.frozen = false; gauge(false);
    const kept = st.outT < 8, B = S.v.bond || {}, frost = Object.keys(st.frost);
    S.tags.s05 = { lean: LEAN ? 1 : 0, out: Math.round(st.outT), doze: st.doze, frost, share: st.share || '', found: S.tags.s05found || 0, sneak: { got: sn.got, caught: sn.caught, help: sn.help } };
    if (st.frost.seok) S.tags.frLine = { ...(S.tags.frLine || {}), seok: '닷새째 밤 발이 얼어 절뚝인다' };
    const kTxt = (({ robe: '임금이 옷과 이불을 군사들에게 내줌', house: '빈 집을 헐어 땔감으로', endure: '「참으라」고만 함' })[D5]) + (LEAN ? ' · 동쪽 불은 꺼진 쪽' : '');
    const mTxt = (kept ? '동쪽 불을 새벽까지 지켰다' : st.outT > 40 ? (st.visits >= 2 ? '불이 오래 꺼져 동무들 곁을 돌며 버텼다' : '불이 오래 꺼져 밤새 떨었다') : '불이 몇 번 꺼졌지만 다시 살렸다') + (st.frost.seok ? ' · 석이 형 발이 얼었다' : '') + (D5 === 'robe' ? ` · 임금의 이불을 ${({ seok: '석이 형과', dol: '돌쇠와', me: '혼자' })[st.share] || ''} 덮었다` : '');
    S.tags.kline = { ...(S.tags.kline || {}), s05: [kTxt, mTxt] };
    S.tags.diary = { ...(S.tags.diary || {}), s05: `닷새째 밤 — ${({ robe: '임금님 이불이 동쪽 성벽에 왔다', house: '헐린 집 땔감이 왔다', endure: '「참으라」는 명령뿐이었다' })[D5]}. ${mTxt}.` };
    const head = kept && !frost.length ? '동쪽 불이 새벽까지 탔다' : st.frost.seok ? '석이 형 발이 얼었다' : kept ? '불은 지켰다' : '긴 밤 — 그래도 새벽이 왔다';
    endChapter({ head, v0, t0,
      marks: [{ t: kept ? '동쪽 불을 지켰다' : `불이 꺼진 시간 ${Math.round(st.outT)}초`, ok: kept }, { t: frost.length ? '석이 형 발이 얼었다' : '아무도 얼지 않았다', ok: !frost.length }, { t: `동무를 깨운 번 ${st.visits}`, ok: st.visits >= 3 }, { t: `깜빡 졸음 ${st.doze}번`, ok: st.doze === 0 }],
      lines: [...(sn.got || sn.caught ? [`암문 밖 비탈 — 청 진영 등불이 돌 때마다 눈 위에 멈췄다. 솔가지 ${sn.got}단${sn.caught ? ` · 들킨 번 ${sn.caught}` : ''}${sn.help ? ' · 석이 형이 앞장섰다' : ''}.`] : []), `군관 — 「명령이 내려왔다. ${({ robe: '임금께서 당신 옷과 이불을 내리셨다', house: '골목 빈 집을 헐어 땔감으로 쓴다', endure: '참으라 하신다' })[D5]}.」`,
        D5 === 'robe' ? `내관이 임금의 이불을 들고 와 막동이 어깨를 감쌌다. ${({ seok: '석이 형과 함께 덮었다.', dol: '돌쇠와 함께 덮었다.', me: '혼자 덮었다.' })[st.share] || ''}` : D5 === 'house' ? '헐린 집에서 나온 땔감이 왔다. 「그 집 사람들은 어디서 자나」 — 석이 형이 중얼거렸다.' : '「참으라」 — 그 말뿐이었다. 돌쇠가 투덜거렸다.',
        LEAN ? `동쪽 불은 임금의 밤에 꺼진 불 가운데 하나였다 — 땔감이 오지 않아 군막 둘레에서 탈 것 ${S.tags.s05found || 0}개를 찾았다.` : '동쪽 불에는 땔감 단이 쌓여 있었다. 불 곁은 따뜻했지만 졸음과 싸웠다.',
        `${mTxt}.${st.frost.seok ? ' 석이 형은 맨 끝 보초 자리를 끝까지 비우지 않았다.' : ''}`],
      quotes: [['강 포수', '……(새벽에 막동이 어깨를 한 번 두드렸다)'], ['돌쇠', st.cry ? '집에 가고 싶어…' : '살았다! 우리 다 살았어!'], ['석이 형', st.frost.seok ? '발이야 녹겠지. 괜찮다.' : '고맙다, 막동아.']],
      pass: [`👥 동무 셋 마음 — 강 포수 ${Math.round(B.kang || 0)} · 돌쇠 ${Math.round(B.dol || 0)} · 석이 형 ${Math.round(B.seok || 0)}`, st.frost.seok ? '🦶 석이 형 — 발이 얼어 절뚝인다(성문 앞에서도)' : '🦶 아무도 얼지 않았다', D5 === 'house' ? '🏚 헐린 집 — 백성 판 닷새째, 분이네 옆집이다' : '🔥 닷새째 밤이 지났다'],
      hist: '<b>진짜 역사는</b> — 남한산성 안에서는 식량과 땔감, 무기가 모자라고 추운 날씨를 견디기 어려웠다(사회 5-2 지도서).<br><small>막동이와 동무 셋 · 군관 · 화톳불과 땔감 · 임금의 이불이 성벽에 온 장면 · 헐린 집 · 발이 언 이야기는 놀이로 꾸민 것이다. 임금의 명령은 ' + (S.tags.base === 'mine' ? '내가 한 임금 판' : '「역사대로」 길(놀이에서 짠 길)') + '을 따랐다.</small>' });
  }
  ch.dispose = () => { gauge(false); S.frozen = false; S.tension = 0; me.remove(armG); quiltOn(me, false); for (const L of lights) scene.remove(L); tf.dispose(); for (const f of enemy) f.dispose(); };
  return ch;
}
