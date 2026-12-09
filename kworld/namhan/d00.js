/* 남한산성 · 떠나는 밤 「한양을 떠나는 밤」(설계 v1 큰판셋 C-5 「앞 · 강화도로 갈 사람과 나와 갈 사람을 나눈다」)
   겨울 바람 부는 밤, 한양 남쪽 갈림길. 왜 쳐들어왔는지 세 줄(청이 임금과 신하의 관계를 요구 → 조선이 거절 → 청이 쳐들어옴) →
   갈림길의 네 무리(왕자와 왕실 식구 · 늙은 대신들 · 호위 군사 · 따라온 백성)를 하나씩 찾아가 「강화도로」 「나와 함께」를 정한다 →
   북쪽 언덕에 청 선봉의 횃불이 다가온다 — 새벽 북이 울리기 전에, 함께 가는 사람들을 이끌고 강화도 길 어귀까지(앞서면 사람들이 처진다).
   넘기는 값: d0 { prince · elders · troops · folk } · 처진 사람(d0Lag). 한 줄 가운데 슬래시 두 개 주석 금지. */
export default function d00(c) {
  const { S, THREE, scene, say, cmd, val, pad, pads, ppl, choose, SFX, ROAD, path, glow, torchField, later, endChapter, ART, art, H, me } = c;
  const road = path(ROAD);
  const v0 = JSON.parse(JSON.stringify(S.v)), t0 = JSON.parse(JSON.stringify(S.tags));
  const DAWN = 170;   /* 새벽 북까지(초) */
  const ch = { title: '한양을 떠나는 밤', place: '한양 남쪽 갈림길', when: '떠나는 밤 · 겨울 바람', goal: '갈림길에서 네 무리를 나누고, 새벽 북이 울리기 전에 길을 떠난다', len: DAWN, idle: '' };
  const st = { ph: 'intro', pick: {}, asked: null, t: 0, lead: false, arrived: false, done: false, lagN: 0 };
  ch.st = st;

  /* ───── 갈림길 · 강화도 길 ───── */
  const X0 = road.at(14), [cx, cz, cry] = X0;   /* 갈림길 한가운데 — 큰길은 산 위로, 강화도 지름길(가마 · 말)은 옆으로 */
  const A1 = road.at(10), A2 = road.at(20), fl = Math.hypot(A2[0] - A1[0], A2[1] - A1[1]) || 1;
  const fwd = [(A2[0] - A1[0]) / fl, (A2[1] - A1[1]) / fl], lat = [-fwd[1], fwd[0]];   /* 큰길이 오르는 쪽 · 옆 */
  const kp = (f, l) => [cx + fwd[0] * f + lat[0] * l, cz + fwd[1] * f + lat[1] * l];
  const kh = path([[cx, cz], kp(-6, -24), kp(-14, -56), kp(-30, -90), kp(-50, -120)]);   /* 왕자 일행이 먼저 가는 강화도 지름길 */
  const END = road.at(46);   /* 큰길 — 첫날 밤 「강화도로 가는 길」이 여기서 이어진다 */
  S.px = kp(-10, 2)[0]; S.pz = kp(-10, 2)[1]; S.pdir2 = Math.atan2(fwd[0], fwd[1]); ch.yaw = S.pdir2 + Math.PI;

  /* ───── 빛: 바람 부는 겨울 밤 · 달 ───── */
  c.setLight({ sun: [0x9aa8d0, 0.5], hemi: [0x5a6684, 0.8, 0x2a3040], fog: [0x26304a, 40, 260], sky: [0x0c1428, 0x2c3a5c, 0xd8dcf0, [0.4, 0.45, -0.5], 0.35], clouds: [0x3a4660, 0.5], exp: 1.28, snow: [0.35, 1.4] });
  const lamp = new THREE.PointLight(0xffc070, 22, 26, 1.3); scene.add(lamp);
  c.makeFire(cx + 5, cz - 3, { s: 0.8 });

  /* ───── 갈림길 둘레의 나무를 잠깐 비운다(숲 BatchedMesh 의 그 칸만 숨김 — 끝나면 되돌린다) ───── */
  const cleared = [];
  { const M = new THREE.Matrix4(), v = new THREE.Vector3(), clear = (x, z) => Math.hypot(x - cx, z - cz) < 30 || Math.hypot(x - S.px, z - S.pz) < 16 || kh.sOf(x, z)[1] < 4;
    scene.traverse((o) => { if (!o.isBatchedMesh) return; const n = o.instanceCount != null ? o.instanceCount : (o._instanceInfo || []).length; for (let i = 0; i < n; i++) { try { if (!o.getVisibleAt(i)) continue; o.getMatrixAt(i, M); } catch (e) { continue; } v.setFromMatrixPosition(M); if (clear(v.x, v.z)) { o.setVisibleAt(i, false); cleared.push([o, i]); } } }); }

  /* ───── 이정표 · 가마 ───── */
  const objs = [];
  const add = (o, x, z, ry = 0, y = null) => { o.position.set(x, y != null ? y : H(x, z), z); o.rotation.y = ry; scene.add(o); objs.push(o); return o; };
  const box = (w, h, d, col, y = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 })); m.position.y = y + h / 2; m.castShadow = true; return m; };
  const grp = (...ms) => { const g = new THREE.Group(); for (const m of ms) g.add(m); return g; };
  const sg = kp(2, -4); if (ART.nh_signpost) add(art('nh_signpost'), sg[0], sg[1], cry + 0.6);
  else { const g = grp(box(0.22, 2.4, 0.22, 0x6a4a30), box(1.4, 0.24, 0.08, 0x8a6a48, 1.9), box(1.2, 0.24, 0.08, 0x8a6a48, 1.5)); g.children[1].rotation.y = 0.5; g.children[2].rotation.y = -0.6; add(g, sg[0], sg[1], cry); }
  const palP = kp(-2, -9);
  if (ART.nh_luggage) { add(art('nh_luggage'), cx + 8.3, cz - 5.8, 0.7).name = 'nh_luggage_a'; add(art('nh_luggage'), palP[0] + 1.8, palP[1] - 2.6, cry + 2.2).name = 'nh_luggage_b'; }   /* 피란 짐(궤 · 고리짝 · 보따리 · 말아 둔 자리) — 그림만 */
  const palq = add(ART.nh_palanquin ? art('nh_palanquin') : grp(box(1, 1.2, 1.4, 0x7a2a22, 0.5), box(1.2, 0.2, 1.6, 0x3a2a24, 1.7), box(0.12, 0.12, 3.4, 0x5a3a24, 0.8)), palP[0], palP[1], cry);
  const palq2 = add(ART.nh_palanquin ? art('nh_palanquin') : grp(box(1, 1.2, 1.4, 0x5a3a2a, 0.5), box(1.2, 0.2, 1.6, 0x3a2a24, 1.7), box(0.12, 0.12, 3.4, 0x5a3a24, 0.8)), palP[0] - 3, palP[1] + 2, cry + 0.3);

  /* ───── 네 무리 ───── */
  const sideP = (k, f) => kp(f, k);
  const G = {
    prince: { name: '왕자와 왕실 식구', at: [palP[0] + 2.4, palP[1] + 2.4], tag: '👑 왕자와 왕실 식구' },
    elders: { name: '늙은 대신들', at: sideP(8, 4), tag: '📜 늙은 대신들' },
    troops: { name: '호위 군사 한 무리', at: sideP(-7, 10), tag: '🛡 호위 군사' },
    folk: { name: '따라온 백성들', at: sideP(9, -16), tag: '👥 따라온 백성들' } };
  const P = {};
  P.prince = [ppl.cast('nae', palP[0] + 1.2, palP[1] + 1.4, 0, { name: '왕자', role: '왕실 식구', shirt: 0x3a5a8a, pants: 0x2a3a5a, robe: 'off', robeC: 0x3a5a8a, hat: 'gat', small: 0.86 }),
    ppl.cast('folkw', palP[0] + 2.2, palP[1] + 0.4, 0, { name: '왕실 식구', role: '', shirt: 0xe8d8e0, pants: 0x8a3a5a }), ppl.cast('nae', palP[0] - 0.4, palP[1] + 2.2, 0, { name: '왕실 내관', role: '' })];
  P.elders = [ppl.cast('kim', G.elders.at[0] + 1, G.elders.at[1] + 1.2, 0, { name: '늙은 대신', role: '', hairC: 0xf0ece4, robeC: 0x5a4a6a, shirt: 0x5a4a6a }), ppl.cast('choi', G.elders.at[0] - 1, G.elders.at[1] + 1.5, 0, { name: '늙은 대신', role: '', hairC: 0xe0dcd4, robeC: 0x4a5a4a, shirt: 0x4a5a4a })];
  P.troops = [[0, 0], [1.4, 0.6], [-1.4, 0.5], [0.6, 1.8], [-0.8, 1.9]].map(([dx, dz]) => ppl.cast('sol', G.troops.at[0] + dx, G.troops.at[1] + dz + 1, 0, { torch: dx === 0 || dx > 1 }));
  P.folk = [['folk', 0, 0], ['folkw', 1.2, 0.5], ['folk', -1.1, 0.7], ['halmi', 0.4, 1.6], ['folkw', -0.5, 1.9], ['folk', 1.6, 1.8]].map(([k, dx, dz]) => { const p = ppl.cast(k, G.folk.at[0] + dx, G.folk.at[1] + dz + 1, 0, { lantern: dx === 0 }); p.pose = dx < 0 ? 'shiver' : 'stand'; return p; });
  for (const k in P) for (const p of P[k]) { p.look = 'me'; p.quiet = true; p.speed = k === 'troops' ? 3.8 : 3.3; p.home = [p.x, p.z]; }
  const nae = ppl.cast('nae', S.px + 1.6, S.pz + 1.2, 0, { lantern: true }); nae.speed = 5.2; nae.quiet = true;
  for (const k in G) pad(k, G[k].at[0], G[k].at[1], 0xffcf4d, 2.2);
  pad('end', END[0], END[1], 0xffcf4d, 3);

  /* ───── 청 선봉의 횃불(북쪽 언덕) ───── */
  const NT = 120, spots = [];
  for (let i = 0; i < NT; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6, r = 150 + Math.random() * 60; spots.push([cx + Math.cos(a) * r * 1.2, cz + Math.sin(a) * r - 40]); }
  const far = torchField(scene, spots, { size: 3.2 }); far.show(0);
  /* 채우기 3 · 다가오는 것: 큰길 북쪽 끝에서 내려오는 청 선봉 기병의 횃불 한 줄(멀리 작게) — 새벽 북에 가까울수록 갈림길 쪽으로 */
  const RN = 10, riders = torchField(scene, Array.from({ length: RN }, () => [0, 0]), { size: 2.8 }); riders.show(0);
  const rFar = [cx - fwd[0] * 40, cz - 330], rNear = [cx - fwd[0] * 20, cz - 128], rPos = (k) => [rFar[0] + (rNear[0] - rFar[0]) * k, rFar[1] + (rNear[1] - rFar[1]) * k];
  function placeRiders(k) { const [x, z] = rPos(k); for (let i = 0; i < RN; i++) riders.move(i, x + Math.sin(i * 2.3) * 3, z - i * 4.2); }

  const near = (k, r) => pads[k] && Math.hypot(S.px - pads[k].x, S.pz - pads[k].z) < (r || pads[k].r + 0.4);
  const decided = () => Object.keys(st.pick).length;
  const followers = () => Object.keys(P).filter((k) => st.pick[k] === 'with').flatMap((k) => P[k]);

  ch.start = () => {
    S.frozen = true; st.ph = 'intro';
    cmd('내관', '전하… 북쪽 오랑캐가 나라 이름을 「청」으로 바꾸고, 조선에 임금과 신하의 관계를 맺자 하였습니다.', 4.4);
    later(4.6, () => cmd('내관', '조정이 이를 거절하자 — 청의 군대가 쳐들어왔습니다.', 4));
    later(8.8, () => { cmd('내관', '한양이 위태롭습니다. 오늘 밤 떠나셔야 합니다!', 3.4); SFX.horn(); far.show(12); });
    later(12.4, () => { S.frozen = false; st.ph = 'sort'; st.t = 0; say('갈림길의 네 무리 — 누구를 강화도로 보내고, 누구와 함께 갈까', 's1', 3.4); document.getElementById('gauge').style.display = 'block'; });
  };
  ch.cine = () => {
    if (st.ph === 'intro') { const k = Math.min(1, S.cht / 12), q = kp(-26 + k * 8, 14); return { pos: [q[0], H(cx, cz) + 9 - k * 3, q[1]], look: [cx, H(cx, cz) + 1.5, cz], fov: 50 }; }
    if (st.ph === 'leave') { const k = Math.min(1, st.leaveT / 5), [ex, ez] = END, q = [ex - fwd[0] * 16 + lat[0] * 9, ez - fwd[1] * 16 + lat[1] * 9]; return { pos: [q[0], H(ex, ez) + 6 + k * 3, q[1]], look: [ex + fwd[0] * 20 * k, H(ex, ez) + 2, ez + fwd[1] * 20 * k], fov: 48 }; }
    return null; };

  /* 무리 하나를 정한다 */
  const TXT = {
    prince: { kh: { t: '강화도로 먼저 보낸다', s: '왕자와 왕실 식구는 섬으로 — 왕실을 지킨다', gain: '왕실이 안전한 곳으로', loss: '가족과 떨어진다' }, with: { t: '나와 함께 간다', s: '식구는 흩어지지 않는다', gain: '백성 마음 +3 · 가족이 곁에', loss: '쌀 -1날 · 갈 길이 더 위험하다' } },
    elders: { kh: { t: '강화도로 보낸다', s: '먼 길을 걷기 힘든 늙은 대신들', gain: '늙은 몸을 아낀다', loss: '회의에 목소리가 줄어든다' }, with: { t: '나와 함께 간다', s: '「끝까지 전하를 모시겠습니다」', gain: '회의에 늙은 대신들의 지혜', loss: '쌀 -1날 · 걸음이 느리다' } },
    troops: { kh: { t: '왕자 일행을 지키게 한다', s: '호위 군사는 강화도 길로', gain: '강화도 길이 든든하다', loss: '내 곁의 군사가 준다' }, with: { t: '나와 함께 간다', s: '임금 곁을 지킨다', gain: '군사들 기운 +8', loss: '쌀 -2날' } },
    folk: { kh: { t: '다른 길로 보낸다', s: '「각자 피하라」 — 흩어져 숨는다', gain: '쌀을 아낀다', loss: '백성 마음 -4 · 길에서 흩어진다' }, with: { t: '데리고 간다', s: '「버리지 않는다」', gain: '백성 마음 +10', loss: '쌀 -3날 · 걸음이 느리다' } } };
  function ask(k) { st.asked = k; S.frozen = true; const T = TXT[k], g = G[k];
    const lines = { prince: '아바마마, 저희는 어디로 가옵니까?', elders: '전하, 늙은 몸이나 어디든 따르겠습니다.', troops: '명을 내려 주십시오!', folk: '나라님, 저희를 두고 가시렵니까…' };
    ppl.talk(P[k][0], lines[k], 3);
    choose(`${g.name} — 어디로?`, [
      { ic: k === 'troops' ? '🛡' : '⛵', ...T.kh, fn: () => decide(k, 'kh') },
      { ic: '🚶', ...T.with, fn: () => decide(k, 'with') }], k === 'prince' ? '강화도는 바다 건너 섬 — 왕실을 지키기 좋은 곳이라 한다' : k === 'folk' ? '함께 가면 든든하지만, 길은 느려지고 쌀은 빨리 준다' : '');
  }
  function decide(k, w) { st.pick[k] = w; st.asked = null; S.frozen = false; SFX.page();
    if (k === 'prince' && w === 'with') { val('folk', 3, '왕실 식구가 곁에'); val('rice', -1, '함께 가는 사람'); }
    if (k === 'elders' && w === 'with') { val('rice', -1, '함께 가는 사람'); val('voice', -3, '늙은 대신들은 「살 길을 찾자」 한다'); }
    if (k === 'elders' && w === 'kh') val('voice', 2, '남은 신하들은 「싸우자」 쪽');
    if (k === 'troops' && w === 'with') { val('mor', 8, '호위 군사가 곁에'); val('rice', -2, '함께 가는 사람'); }
    if (k === 'folk' && w === 'with') { val('folk', 10, '백성을 데리고 간다'); val('rice', -3, '함께 가는 사람'); }
    if (k === 'folk' && w === 'kh') val('folk', -4, '백성을 흩어 보냈다');
    const goers = P[k];
    if (w === 'kh') { goers.forEach((p, i) => { const [x, z] = kh.at(60 + i * 1.6); p.tx = x + (Math.random() - 0.5) * 2; p.tz = z; p.look = null; p.gone = true; });
      if (k === 'prince') { st.palGo = true; } ppl.talk(goers[0], { prince: '아바마마, 섬에서 기다리겠사옵니다.', elders: '먼저 가서 기다리겠습니다.', troops: '왕자님을 꼭 지키겠습니다!', folk: '…알겠습니다. 살아서 뵙겠습니다.' }[k], 3); }
    else { ppl.talk(goers[0], { prince: '아바마마 곁에 있겠사옵니다.', elders: '이 늙은 몸, 끝까지 모시겠습니다.', troops: '전하 곁을 지키겠습니다!', folk: '고맙습니다, 나라님!' }[k], 3); for (const p of goers) p.look = 'me'; }
    if (decided() === 4) later(2.2, startLead); else say(`남은 무리 ${4 - decided()} — 노란 고리로`, 'left' + decided(), 2.2);
  }
  /* 시간이 다 되었거나 곁의 사람이 대신 정할 때 — 아직 못 정한 무리는 「강화도로」 */
  function autoRest(why) { if (decided() < 4) st.autoPicked = true; c.closeChoice(); st.asked = null; for (const k of Object.keys(G)) if (!st.pick[k]) decide(k, 'kh'); if (why) say(why, 'auto', 3); }
  function startLead() { if (st.ph !== 'sort') return; st.ph = 'lead'; c.closeChoice(); S.frozen = false;
    cmd('내관', '전하, 큰길로 — 먼저 간 일행 뒤를 따라 강화도로 가시지요. 함께 가는 사람들이 뒤처지지 않게!', 3.8);
    const f = followers(); f.forEach((p) => { p.look = null; }); }
  function arrive() { if (st.arrived) return; st.arrived = true; st.ph = 'leave'; st.leaveT = 0; S.frozen = true; SFX.gong();
    const f = followers(); st.lagN = f.filter((p) => Math.hypot(p.x - END[0], p.z - END[1]) > 16).length;
    say(st.lagN ? `뒤처진 사람 ${st.lagN} — 내관이 등불을 들고 다시 데리러 간다` : '함께 가는 사람들이 다 모였다', 'arr', 3);
    later(5.6, finish); }

  ch.tasks = () => {
    const L = Object.keys(G).map((k) => ({ id: k, t: `${G[k].name} — 강화도로? 나와 함께?`, req: true, done: () => !!st.pick[k], at: () => st.ph === 'sort' && !st.pick[k] ? G[k].at : null, how: '노란 고리에 서면 카드', tag: G[k].tag, wait: st.ph === 'intro' }));
    L.push({ id: 'lead', t: '함께 가는 사람들을 이끌고 큰길로', req: true, done: () => st.arrived, at: () => st.ph === 'lead' ? END : null, how: () => `앞서면 사람들이 처진다 — 뒤를 돌아보며 · 따라오는 사람 ${followers().length}`, tag: '⛰ 큰길', wait: st.ph !== 'lead' });
    return L; };
  ch.job = () => {
    if (st.ph === 'sort' && !st.asked && !c.choosing()) for (const k in G) if (!st.pick[k] && near(k)) return { key: 'g' + k, label: `${G[k].tag} 앞에 선다`, need: 0.5, fn: () => ask(k) };
    if (st.ph === 'lead' && near('end', 3.4)) return { key: 'end', label: '⛰ 길을 떠난다', need: 0.6, fn: arrive };
    return null; };

  ch.update = (dt) => {
    lamp.position.set(nae.x, H(nae.x, nae.z) + 2.6, nae.z);
    nae.tx = S.px + 1.6; nae.tz = S.pz + 1.4;
    if (st.ph === 'sort' || st.ph === 'lead') { st.t += dt; far.show(12 + (NT - 12) * Math.min(1, st.t / DAWN)); riders.show(RN); placeRiders(Math.min(1, st.t / DAWN)); }
    if (st.ph === 'leave') riders.show(0);
    if (st.ph === 'sort' && st.t > DAWN * 0.55 && decided() < 4 && !st.asked) { autoRest('북쪽 언덕의 횃불이 가깝다 — 내관이 남은 무리를 강화도 길로 보낸다'); }
    if (st.ph === 'lead') {
      /* 함께 가는 사람들 — 임금 뒤를 줄지어 따른다 */
      const f = followers(); let lead = [S.px, S.pz];
      f.forEach((p, i) => { const d = Math.hypot(p.x - lead[0], p.z - lead[1]); if (d > 2.2 + (i % 3) * 0.4) { p.tx = lead[0] + (Math.random() - 0.5) * 0.4; p.tz = lead[1]; } lead = [p.x, p.z]; });
      const far1 = f.length ? Math.max(...f.map((p) => Math.hypot(p.x - S.px, p.z - S.pz))) : 0;
      if (far1 > 26) say('뒤에서 사람들이 처진다 — 조금 기다리자', 'lag', 2.2);
      if (st.t > DAWN && !st.arrived) { st.late = true; say('새벽 북이 울린다! — 서둘러 떠난다', 'dawn', 3); S.px = END[0]; S.pz = END[1]; arrive(); }
    }
    if (st.ph === 'leave') { st.leaveT += dt; const f = followers(); f.forEach((p, i) => { const [x, z] = road.at(48 + i * 1.3 + st.leaveT * 2.4); p.tx = x; p.tz = z; }); }
    if (st.palGo) { const k = Math.min(1, (st.palT = (st.palT || 0) + dt) / 30), [x, z, ry] = kh.at(8 + k * 90); palq.position.set(x, H(x, z), z); palq.rotation.y = ry + Math.PI; }
    const g = document.getElementById('gauge');
    if (g && (st.ph === 'sort' || st.ph === 'lead')) { const left = Math.max(0, DAWN - st.t); g.querySelector('.lt').textContent = `🥁 새벽 북까지 ${Math.ceil(left)}초`; g.querySelector('i').style.width = (left / DAWN) * 100 + '%'; g.querySelector('.fl').textContent = st.ph === 'sort' ? `정한 무리 ${decided()}/4 — 북쪽 언덕에 청 선봉의 횃불` : `함께 가는 사람 ${followers().length}`; g.className = 'gauge' + (left < 40 ? ' hot' : ''); }
    for (const k in G) pads[k].m.visible = st.ph === 'sort' && !st.pick[k];
    pads.end.m.visible = st.ph === 'lead';
  };
  ch.tags = (put) => {
    if (st.ph === 'sort') for (const k in G) if (!st.pick[k]) put(G[k].at[0], H(G[k].at[0], G[k].at[1]) + 3, G[k].at[1], G[k].tag);
    if (st.ph === 'sort' || st.ph === 'lead') { put(sg[0], H(sg[0], sg[1]) + 3.4, sg[1], '← 강화도 지름길(가마) · ↑ 큰길', 'good'); }
    if (st.ph === 'lead') put(END[0], H(END[0], END[1]) + 3, END[1], '⛰ 큰길 — 먼저 간 일행 뒤를');
    if ((st.ph === 'sort' || st.ph === 'lead') && st.t > 20) put(spots[0][0], H(spots[0][0], spots[0][1]) + 6, spots[0][1], '🔥 청 선봉', 'hot');
  };
  ch.mini = (g, k, X, Z) => { for (const kk in G) { if (st.pick[kk]) continue; g.fillStyle = '#e8a020'; g.beginPath(); g.arc(X(G[kk].at[0]), Z(G[kk].at[1]), 5, 0, 6.28); g.fill(); } if (st.ph === 'lead') { g.fillStyle = '#3a8ad0'; g.beginPath(); g.arc(X(END[0]), Z(END[1]), 6, 0, 6.28); g.fill(); } };
  ch.timeK = () => (st.ph === 'sort' || st.ph === 'lead') ? Math.max(0, 1 - st.t / DAWN) : 1;
  ch.G = G; ch.END = END; ch.followers = followers;
  /* 채우기 3: 새벽 북 시계 · 청 선봉까지 걸음 */
  c.clock({ id: 'dawn', total: DAWN, left: () => (st.ph === 'sort' || st.ph === 'lead') && !st.arrived ? DAWN - st.t : null, ok: () => st.arrived && !st.late, label: '🥁 새벽 북까지',
    miss: '새벽 북 — 서두르다 함께 가는 사람들이 처진다(백성 마음 −)', who: '내관', hurry: '전하, 새벽 북이 곧 울립니다! 서두르셔야…', relief: '내관 「휴 — 북이 울리기 전에 떠났습니다.」', after: '처진 사람들은 내관이 등불을 들고 데리러 간다.' });
  c.approach({ label: '청 선봉 횃불', icon: '🔥', d: () => (st.ph === 'sort' || st.ph === 'lead') ? Math.hypot(rPos(Math.min(1, st.t / DAWN))[0] - S.px, rPos(Math.min(1, st.t / DAWN))[1] - S.pz) : null, x: () => rPos(Math.min(1, st.t / DAWN))[0], z: () => rPos(Math.min(1, st.t / DAWN))[1], hot: 160 });

  ch.assist = (lv) => {
    if (lv === 1) { cmd('내관', st.ph === 'sort' ? '전하, 저 무리들이 명을 기다립니다 — 고리로 가 보시지요.' : '전하, 큰길로 — 서두르셔야 합니다!', 3); return; }
    if (st.ph === 'sort') { autoRest('내관이 남은 무리를 모두 강화도 길로 보낸다'); return; }
    if (st.ph === 'lead' && !st.arrived) { say('내관이 전하를 모시고 앞장선다', 'as2', 2.6); S.px = END[0]; S.pz = END[1]; arrive(); } };

  function finish() {
    const p = st.pick, withN = Object.values(p).filter((w) => w === 'with').length, lag = st.lagN;
    if (lag) val('folk', -Math.min(6, lag * 1.5), '뒤처진 사람');
    S.tags.d0 = { prince: p.prince || 'kh', elders: p.elders || 'kh', troops: p.troops || 'kh', folk: p.folk || 'kh' }; S.tags.d0Lag = lag;
    const nm = { prince: '왕자와 왕실 식구', elders: '늙은 대신들', troops: '호위 군사', folk: '따라온 백성' };
    const khL = Object.keys(nm).filter((k) => S.tags.d0[k] === 'kh').map((k) => nm[k]), wL = Object.keys(nm).filter((k) => S.tags.d0[k] === 'with').map((k) => nm[k]);
    const head = p.folk === 'with' && p.troops === 'with' && !lag ? '아무도 두고 오지 않았다' : withN >= 2 ? '함께 길을 떠났다' : withN ? '단출하게 떠났다' : '홀로 떠나는 임금';
    S.tags.diary = { ...(S.tags.diary || {}), d00: `떠나는 밤 — 갈림길에서 ${khL.length ? khL.join(' · ') + '은(는) 강화도로 보내고' : '아무도 강화도로 보내지 않고'}, ${wL.length ? wL.join(' · ') + '와(과) 함께' : '내관 하나만 데리고'} 길을 떠났다.${lag ? ` 뒤처진 사람이 ${lag} 있었다.` : ''}` };
    endChapter({ head, v0, t0,
      marks: [{ t: '네 무리를 다 정했다', ok: !st.autoPicked }, { t: '백성을 데리고 간다', ok: p.folk === 'with' }, { t: lag ? `뒤처진 사람 ${lag}` : '뒤처진 사람 없음', ok: !lag }],
      lines: [`${khL.length ? khL.join(' · ') + ' — 강화도로 보냈다.' : '아무도 강화도로 보내지 않았다.'}`, `${wL.length ? wL.join(' · ') + ' — 나와 함께 간다.' : '곁에는 내관 하나뿐이다.'}`, '북쪽 언덕에 청의 횃불이 번지는 것을 보며, 먼저 간 일행 뒤를 따라 큰길로 떠났다.'],
      quotes: [['내관', '전하, 이 길로 가면 강화도입니다. 조금만 더…'], p.folk === 'with' ? ['백성', '나라님이 우리를 데려가 주신다!'] : ['백성', '…우리는 어디로 가야 하나.'], p.prince === 'kh' ? ['왕자', '아바마마, 섬에서 기다리겠사옵니다.'] : ['왕자', '아바마마 곁이 가장 든든하옵니다.']],
      morning: '「한밤에 한양을 떠났다. 먼저 간 일행은 강화도 길을 따라갔다. 우리도 그 뒤를 따른다 — 그런데 앞에서 누군가 말을 달려온다.」',
      pass: [p.troops === 'with' ? '🛡 호위 군사가 곁에 — 군사들 기운이 높다' : '🛡 호위 군사는 왕자 일행과 갔다', p.folk === 'with' ? '👥 따라온 백성 — 성 안 백성이 된다(쌀은 빨리 준다)' : '👥 백성은 흩어졌다', p.prince === 'kh' ? '👑 왕자와 왕실 식구는 강화도에 — 마흔이틀째에 다시 듣는다' : '👑 왕자와 왕실 식구가 곁에 있다', p.elders === 'with' ? '📜 늙은 대신들이 회의에 함께한다' : '📜 늙은 대신들은 강화도로'],
      hist: '<b>진짜 역사는</b> — 세력을 키운 여진은 나라 이름을 ‘청’으로 바꾸고 조선에 임금과 신하의 관계를 요구했다. <b>조선이 이를 거부하자 청은 조선을 침략했다(병자호란).</b>(사회 5-2)<br><small>갈림길 · 네 무리 · 가마 · 새벽 북 · 누가 강화도로 갔는지와 모든 숫자는 놀이로 꾸민 것이다(지도서에서 찾지 못함).</small>' });
  }
  ch.dispose = () => { for (const [o, i] of cleared) o.setVisibleAt(i, true); scene.remove(lamp); far.dispose(); riders.dispose(); for (const o of objs) scene.remove(o); const g = document.getElementById('gauge'); if (g) g.style.display = 'none'; S.frozen = false; };
  return ch;
}
