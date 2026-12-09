/* 남한산성 · 스무아흐레째 「답장」(큰판셋 C-5 「29 · 청의 답」)
   흐린 낮 — 청나라 진영에서 사신이 북문 밖에 왔다. 북문 성벽에서 사신의 깃발을 보고 → 줄 바구니를 「영차」 박자에 맞춰 끌어 올린다(세 번) →
   행궁 앞마당 회의에서 답장을 읽는다(「임금이 직접 성 밖으로 나오라. 싸우자고 한 신하들을 보내라.」 — 설계의 말, 지도서에는 없음) →
   카드: 싸우자고 한 신하들을 보낸다 · 보내지 않는다 · 답을 늦추는 편지로 시간을 번다 → 밤, 북쪽 성벽에서 적의 불을 본다 — 어린 군사의 물음.
   넘기는 값: d29 · pulls · envoySeen · d29ans. 한 줄 가운데 슬래시 두 개 주석 금지. */
export default function d29(c) {
  const { S, THREE, scene, say, cmd, val, pad, pads, ppl, choose, SFX, GATES, PLACES, CAMPS, later, endChapter, H, fort, ART, art, glow, ringAt, WALL_H, avg, torchField } = c;
  const P = PLACES, v0 = JSON.parse(JSON.stringify(S.v)), t0 = JSON.parse(JSON.stringify(S.tags)), CYC = 2.4, WIN = 1.35;
  const ch = { title: '답장', place: '북문 · 행궁 앞마당', when: '스무아흐레째 · 흐린 낮', goal: '청나라의 답장을 받아 읽고 — 어떻게 답할지 정한다', len: 260, idle: '' };
  const st = { ph: 'walk', heard: {}, seen: false, pulls: 0, beat: 0, chose: false, ans: null, done: false, t: 0, lastWin: -1 };
  ch.st = st;
  const DAYL = { sun: [0xe8ecf8, 1.25], hemi: [0xd8e0ec, 1.3, 0x7a8698], fog: [0xc4ccd8, 70, 380], sky: [0x8a98aa, 0xd4dae2, 0xeeeee8, [-0.3, 0.45, 0.4], 0.15], clouds: [0xdfe4ea, 0.95], exp: 1.04, snow: [0.12, 0.4] };
  c.setLight(DAYL);

  /* ───── 자리 ───── */
  const G = GATES.N, X = P.palace.x, Z = P.palace.z, yard = [X, Z + 21.5];
  const gate = [G.ix, G.iz], rope = ringAt(G.ang + 0.06, 0.94), wallIn = ringAt(G.ang - 0.06, 0.955);
  const envoy = ringAt(G.ang + 0.025, 1.065), bOut = ringAt(G.ang + 0.06, 1.03), bTop = ringAt(G.ang + 0.06, 0.99);
  S.px = yard[0] + 3; S.pz = yard[1] + 4; S.pdir2 = Math.atan2(G.ix - S.px, G.iz - S.pz); ch.yaw = S.pdir2 + Math.PI;
  pad('gate', gate[0], gate[1], 0xffcf4d, 2.4); pad('rope', rope[0], rope[1], 0xffcf4d, 2.2); pad('council', yard[0], yard[1], 0xffcf4d, 2.6); pad('nwall', wallIn[0], wallIn[1], 0xffcf4d, 2.2);
  const tentN = c.TENTS.filter((t) => Math.hypot(t[0] - G.ix, t[1] - G.iz) < 34)[0] || c.TENTS[0], mur = [tentN[0] + 3, tentN[1] + 3];
  pad('mur', mur[0], mur[1], 0x8ad0ff, 2.2);
  pad('gr', P.granary.x, P.granary.z - 7.5, 0x8ad0ff, 2.2);

  /* ───── 성 밖 사신 · 줄 바구니 ───── */
  const eY = H(envoy[0], envoy[1]);
  const flag = fort.put('nh_envoy_flag', envoy[0] + 1.6, envoy[1], 0, 1, [0.14, 4.5, 0.14, 0xc8a84a], { envoy: 0xd8b84a });
  const envoys = [[0, 0, 'run'], [1.4, 1.2, 'run'], [-1.4, 1, 'run']].map(([dx, dz, k], i) => { const p = ppl.cast(k, envoy[0] + dx, envoy[1] + dz, 0, { shirt: i ? 0x3a4a6a : 0x6a3a2a, pants: 0x2a2a34, spear: false, hat: 'scarf', name: i ? '청나라 군사' : '청나라 사신' }); p.look = 'me'; p.quiet = true; return p; });
  if (ART.nh_horse) fort.put('nh_horse', envoy[0] - 2.6, envoy[1] - 1.2, 1.2, 1);
  const bk = ART.nh_basket_rope ? art('nh_basket_rope') : (() => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.4, 10), new THREE.MeshStandardMaterial({ color: 0x9a7a4a })); b.position.y = 0.2; const r = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 5, 4), new THREE.MeshStandardMaterial({ color: 0xc8b890 })); r.position.y = 2.9; g.add(b, r); return g; })();
  scene.add(bk); const bLow = H(bOut[0], bOut[1]) + 0.1, bHigh = H(bTop[0], bTop[1]) + WALL_H + 0.4;
  const setBasket = (k) => { const x = bOut[0] + (bTop[0] - bOut[0]) * Math.max(0, k - 0.85) / 0.15, z = bOut[1] + (bTop[1] - bOut[1]) * Math.max(0, k - 0.85) / 0.15; bk.position.set(x, bLow + (bHigh - bLow) * Math.min(1, k), z); };
  setBasket(0);
  /* 밤의 적 불(진영마다) */
  const campFires = [];
  /* 채우기 3 · 밤의 낌새(꾸민 것): 북쪽 비탈을 오르는 횃불 한 줄 — 임금은 싸우지 않는다. 봉화를 올려 성벽 군사들을 깨우면 횃불이 물러간다 */
  const RAID = 40, bcn = ringAt(G.ang - 0.13, 0.95), RN = 14; pad('beacon', bcn[0], bcn[1], 0xff9a4d, 2.2);
  const raidT = torchField(scene, Array.from({ length: RN }, () => [0, 0]), { size: 2.6 }); raidT.show(0);
  const rj = Array.from({ length: RN }, (_, i) => [((i % 7) - 3) * 0.011, Math.floor(i / 7) * 0.05 + (i % 3) * 0.012]);
  const raidR = (k) => 1.78 - 0.5 * k, raidFront = (k) => ringAt(G.ang + 0.02, raidR(k));
  function raidAt(k) { const r = raidR(k); for (let i = 0; i < RN; i++) { const [x, z] = ringAt(G.ang + 0.02 + rj[i][0], r + rj[i][1]); raidT.move(i, x, z); } }

  /* ───── 사람 ───── */
  const nae = ppl.cast('nae', S.px - 1.4, S.pz + 1.4, 0); nae.quiet = true; nae.speed = 5.4;
  const kim = ppl.cast('kim', X - 2.6, Z + 17.4, 0), choi = ppl.cast('choi', X + 2.6, Z + 17.4, 0); kim.look = choi.look = 'me'; kim.quiet = choi.quiet = true;
  const offs = [[-5, 2.6], [5, 2.6], [-4.2, 4.4], [4.4, 4.4]].map(([dx, dz], i) => { const p = ppl.cast('nae', X + dx, Z + 17.4 + dz, 0, { robeC: i % 2 ? 0x5a4a6a : 0x4a5a6a, name: '대신' }); p.quiet = true; p.look = 'me'; return p; });
  const pullers = [[-1.4, 0.6], [0.2, 1.4], [1.5, 0.4]].map(([dx, dz]) => { const p = ppl.cast('sol', rope[0] + dx, rope[1] + dz, 0, { spear: false }); p.look = 'me'; p.quiet = true; return p; });
  const murSol = [[0, 0], [1.6, 1], [-1.4, 1.2]].map(([dx, dz]) => { const p = ppl.cast('sol', mur[0] + 1 + dx, mur[1] - 1.5 + dz, 0); p.quiet = true; p.look = 'me'; return p; });
  const yardSol = [[-7, 7], [7.5, 7], [-8, 9.5], [8, 9.5], [0, 10.5]].map(([dx, dz]) => { const p = ppl.cast('sol', X + dx, Z + 17.4 + dz, Math.PI); p.quiet = true; p.look = 'me'; return p; });
  for (const p of yardSol) p.m.visible = false;
  const young = ppl.cast('mak', wallIn[0] + 1.6, wallIn[1] + 0.8, 0); young.quiet = true; young.look = 'me'; young.m.visible = false;
  const granK = ppl.cast('mabu', P.granary.x + 2, P.granary.z - 8.5, Math.PI, { name: '곳간지기' }); granK.quiet = true; granK.look = 'me';

  ch.start = () => {
    S.frozen = true; SFX.horn();
    cmd('내관', '전하! 청나라 진영에서 사신이 북문 밖에 왔습니다. 답장을 가져왔다 합니다.', 4.2);
    later(4.4, () => { S.frozen = false; say('북문으로 — 성벽 위에서 사신을 본다', 'w0', 3); });
  };
  ch.assist = (lv) => {
    if (lv === 1) { cmd('내관', st.ph === 'walk' ? '전하, 북문으로 가시지요.' : st.ph === 'look' ? '전하, 성문 위에 서서 성 밖을 내려다보십시오.' : st.ph === 'pull' ? '전하, 「영!」 소리에 맞춰 줄 곁에 서 계십시오.' : st.ph === 'carry' ? '전하, 대신들이 행궁 앞에서 기다립니다.' : st.ph === 'night' ? '전하, 북쪽 성벽에 군사들이 있습니다.' : st.ph === 'raid' ? '전하, 봉화대로 — 주황 고리입니다!' : '전하…', 3); return; }
    if (st.ph === 'walk') { S.px = gate[0]; S.pz = gate[1]; say('내관이 북문으로 모셨다', 'as1', 2.4); atGate(); return; }
    if (st.ph === 'look') { seeEnvoy(true); return; }
    if (st.ph === 'pull') { val('mor', -2, '임금이 줄을 잡지 않았다'); say('군사들이 저희끼리 줄을 끌어 올렸다', 'as3', 2.6); st.pulls = 3; S.tags.pullHelp = 1; pulled(); return; }
    if (st.ph === 'carry') { S.px = yard[0]; S.pz = yard[1] + 1; council(); return; }
    if (st.ph === 'night') { S.px = wallIn[0]; S.pz = wallIn[1]; nightTalk(); }
    if (st.ph === 'raid') light('mak');
  };

  /* ───── 북문: 사신 보기 ───── */
  function atGate() { if (st.ph !== 'walk') return; st.ph = 'look'; st.t = 0; SFX.drum(0.5); cmd('장수', '전하, 저 깃발입니다. 사신 셋이 말을 매어 두고 기다립니다.', 3.6);
    later(1, () => say('성문 곁에 가만히 서서 — 성 밖을 내려다본다', 'lk', 3)); }
  const lookFrom = ringAt(G.ang + 0.01, 1.17), lookY = H(...ringAt(G.ang, 1)) + WALL_H + 2;
  function seeEnvoy(byHelp) { if (st.seen) return; st.seen = true; S.tags.envoySeen = byHelp ? 0 : 1; st.lookC = 3.4; say('노란 깃발 아래 사신 셋 — 바구니에 답장을 넣는다', 'ln', 3);
    envoys[0].tx = bOut[0] + 0.8; envoys[0].tz = bOut[1] + 0.6; ppl.talk(envoys[0], '…답장이오!', 2.4);
    later(3.4, () => { st.ph = 'pull'; st.t = 0; gauge(true); say('줄 바구니를 끌어 올린다 — 「영!」 소리에 맞춰 줄 곁에 선다', 'p0', 3.4); cmd('군사', '전하, 같이 끌어 주십시오! 영— 차!', 3); }); }

  /* ───── 영차: 박자에 맞춰 세 번 ───── */
  const inWin = () => (st.beat % CYC) < WIN;
  function pullOnce() { const w = Math.floor(st.beat / CYC); if (w === st.lastWin) return; st.lastWin = w; st.pulls++; SFX.wood(); ppl.talk(pullers[st.pulls % 3], ['영차!', '영— 차!', '올라온다!'][st.pulls - 1] || '영차!', 1.6);
    for (const p of pullers) p.pose = 'bent'; later(0.5, () => { for (const p of pullers) p.pose = 'stand'; });
    if (st.pulls >= 3) pulled(); }
  function pulled() { if (st.ph !== 'pull') return; st.ph = 'carry'; st.t = 0; gauge(false); S.tags.pulls = st.pulls; setBasket(1);
    say('바구니가 성벽을 넘었다 — 답장을 들고 행궁으로', 'pd', 3); cmd('장수', '답장입니다. 대신들께서 행궁 앞에서 기다리십니다.', 3.4);
    for (const p of envoys) { const o = ringAt(G.ang + 0.2, 1.4); p.tx = o[0]; p.tz = o[1]; } }

  /* ───── 행궁 회의 ───── */
  function council() { if (st.ph !== 'carry') return; st.ph = 'council'; st.t = 0; S.frozen = true; SFX.gong(); for (const p of yardSol) p.m.visible = true;
    later(0.6, () => cmd('내관', '(답장을 읽는다) 「임금이 직접 성 밖으로 나오라. 싸우자고 한 신하들을 보내라.」', 5));
    later(5.8, () => { say('마당이 술렁인다', 'mm', 2.4); ppl.talk(yardSol[0], '대감들을 보내라는 거야…?', 2.6); ppl.talk(yardSol[3], '그럼 싸움이 끝나나?', 2.6); });
    later(8.8, () => ppl.talk(kim, S.tags.d25 === 'kim' ? '전하, 신을 보내십시오. 다만 전하께서는 결코 무릎을 꿇지 마십시오!' : '신을 보내십시오. 신은 떳떳합니다.', 4));
    later(13, () => ppl.talk(choi, S.tags.d25 === 'letter' ? '전하, 지난번 편지가 길을 열었습니다. 시간을 버는 답을 쓰겠습니다.' : '대감을 보낼 수는 없습니다. 시간을 버는 답을 쓰겠습니다.', 4.2));
    later(17.4, card29); }
  function card29() {
    const kimD = S.tags.d25 === 'kim', letD = S.tags.d25 === 'letter';
    choose('청나라의 답장 — 어떻게 답할까?', [
      { ic: '🚶', t: '싸우자고 한 신하들을 보낸다', s: '김상헌 들이 성을 나선다', gain: '적이 공격을 늦춘다 · 백성 마음 +', loss: '「싸우자」던 군사들이 고개를 떨군다', fn: () => pick29('send') },
      { ic: '✋', t: '보내지 않는다', s: '「신하를 내줄 수는 없다」', gain: `군사들 기운 +${kimD ? 5 : 3}`, loss: '적이 사다리를 세운다 · 포위가 조인다', fn: () => pick29('refuse') },
      { ic: '✍', t: '답을 늦추는 편지로 시간을 번다', s: '최명길이 쓴다', gain: letD ? '지난 편지 덕에 길이 열려 있다 · 백성 마음 +' : '오늘은 아무도 보내지 않는다', loss: '쌀이 하루 준다 · 김상헌이 말이 없다', fn: () => pick29('delay') }],
      `두 목소리 저울 — ${S.v.voice > 15 ? '「싸우자」 쪽' : S.v.voice < -15 ? '「화친하자」 쪽' : '가운데'} · 군사들 ${Math.round(avg(S.v.mor))} · 백성 ${Math.round(S.v.folk)}`); }
  function pick29(k) { S.tags.d29 = k; st.chose = true; const kimD = S.tags.d25 === 'kim', letD = S.tags.d25 === 'letter';
    if (k === 'send') { val('voice', -25, '싸우자던 신하들을 보냈다'); val('folk', 5, '싸움이 늦춰진다'); val('mor', -5, '군사들이 고개를 떨군다'); ppl.talk(kim, '전하, 부디 강녕하십시오.', 3.4); later(3, () => { kim.tx = X - 2.6; kim.tz = Z + 34; ppl.talk(choi, '……', 2.4); }); }
    if (k === 'refuse') { val('voice', 15, '신하를 내주지 않았다'); val('mor', kimD ? 5 : 3, '「신하를 내줄 수는 없다」'); val('siege', 1, '적이 사다리를 세운다'); val('folk', -4, '백성들이 겁을 낸다'); ppl.talk(kim, '전하…!', 2.4); later(2.4, () => ppl.talk(choi, '그렇다면 성벽을 더 단단히 지켜야 합니다.', 3.2)); }
    if (k === 'delay') { val('voice', -5, '답을 늦춘다'); val('rice', -1, '하루를 기다렸다'); val('folk', letD ? 6 : 2, '오늘은 아무도 떠나지 않는다'); val('mor', -1, '김상헌이 말이 없다'); ppl.talk(choi, '밤새 쓰겠습니다. 말을 고르고 또 고르겠습니다.', 3.4); later(3.2, () => ppl.talk(kim, '……', 2.4)); }
    later(5.4, () => { st.ph = 'night'; st.t = 0; S.frozen = false; for (const p of yardSol) p.m.visible = false;
      c.setLight({ sun: [0x7a8ab8, 0.4], hemi: [0x4a5678, 0.85, 0x242a3c], fog: [0x1c2232, 60, 420], sky: [0x080c18, 0x1e2640, 0x4a5880, [-0.3, 0.35, 0.6], 0.15], clouds: [0x2a3244, 0.5], exp: 1.32, snow: [0.08, 0.3] });
      for (const cp of CAMPS) { campFires.push(c.makeFire(cp.x, cp.z, { light: false, s: cp.big ? 2.4 : 1.6 })); glow(scene, cp.x, H(cp.x, cp.z) + 7, cp.z, cp.big ? 30 : 20, 0xff8a40); glow(scene, cp.x, H(cp.x, cp.z) + 2.5, cp.z, cp.big ? 12 : 8, 0xffb060); }
      for (const [dx, dz] of [[-2.2, 1.4], [2.6, 0.6]]) { const x = wallIn[0] + dx, z = wallIn[1] + dz; fort.put(ART.nh_lantern_post ? 'nh_lantern_post' : 'nh_torch_post', x, z, 0, 1, [0.2, 2.2, 0.2, 0x5a4030]); const L = new THREE.PointLight(0xffb060, 14, 16, 1.6); L.position.set(x, H(x, z) + 2.6, z); scene.add(L); glow(scene, x, H(x, z) + 2.1, z, 2.2, 0xffc080); }
      young.m.visible = true; say('밤이 왔다 — 북쪽 성벽으로', 'n0', 3); }); }

  /* ───── 밤: 북쪽 성벽 ───── */
  function nightTalk() { if (st.ph !== 'night' || st.talked) return; st.talked = true; st.wallOn = true; S.frozen = true;
    say('성 밖 산마다 적의 불이 빼곡하다', 'nf', 2.8);
    later(3, () => ppl.talk(young, '전하… 우리는 집에 갈 수 있습니까?', 3.6));
    later(6.8, () => choose('막동이의 물음 — 뭐라고 답할까?', [
      { ic: '🤝', t: '「꼭 함께 나간다」', s: '약속한다', gain: '군사들 기운 +3', loss: '지킬 수 있을까', fn: () => answer('promise') },
      { ic: '🌙', t: '말없이 어깨를 두드린다', s: '아무 말도 하지 않는다', gain: '', loss: '', fn: () => answer('quiet') },
      { ic: '💬', t: '「모르겠다. 그래도 함께 버티자」', s: '솔직하게', gain: '백성 마음 +2', loss: '', fn: () => answer('honest') }])); }
  function answer(k) { S.tags.d29ans = k; S.frozen = true;
    if (k === 'promise') { val('mor', 3, '임금의 약속'); ppl.talk(young, '네! 꼭이요!', 2.6); }
    if (k === 'quiet') { ppl.talk(young, '……', 2); }
    if (k === 'honest') { val('folk', 2, '임금이 솔직했다'); ppl.talk(young, '…네. 함께 버티겠습니다.', 3); }
    later(3.4, startRaid); }
  /* 봉화대 둘레 · 북쪽 비탈의 나무를 이 밤만 숨긴다(카메라가 숲에 가리지 않게 · 끝나면 되돌린다) */
  const treesOff = [];
  function clearTrees() { const M = new THREE.Matrix4(), v = new THREE.Vector3();
    scene.traverse((o) => { if (!o.isBatchedMesh) return; const n = o.instanceCount != null ? o.instanceCount : (o._instanceInfo || []).length; for (let i = 0; i < n; i++) { try { if (!o.getVisibleAt(i)) continue; o.getMatrixAt(i, M); } catch (e) { continue; } v.setFromMatrixPosition(M); if (Math.hypot(v.x - bcn[0], v.z - bcn[1]) < 13) { o.setVisibleAt(i, false); treesOff.push([o, i]); } } }); }
  function startRaid() { if (st.ph !== 'night' || st.raidOn) return; st.raidOn = true; try { clearTrees(); } catch (e) { console.warn('trees', e); } st.ph = 'raid'; st.raidT = 0; st.rk = 0; S.frozen = false; raidAt(0); raidT.show(RN); SFX.horn();
    ppl.talk(young, '전하, 저기! 북쪽 비탈에 횃불이 올라옵니다!', 3); young.tx = bcn[0] - 1.6; young.tz = bcn[1] + 1.2;
    later(2.4, () => say('봉화대(주황 고리)에 불을 올려 북쪽 성벽 군사들을 깨운다 — 횃불이 성벽에 닿기 전에', 'rd0', 3.6)); }
  function light(who) { if (st.lit || st.raidMiss || st.ph !== 'raid') return; st.lit = who; S.tags.d29fire = who; st.litK = st.rk; c.makeFire(bcn[0], bcn[1], { s: 1.3 }); SFX.fire(); SFX.drum(0.6);
    cmd('장수', '봉화다! — 북쪽 성벽, 모두 일어나라!', 3); if (who === 'mak') ppl.talk(young, '제가 올렸습니다! 다들 깼어요!', 2.6); later(4.6, finish); }
  function raidMissed() { if (st.lit || st.raidMiss) return; st.raidMiss = true; S.tags.d29fire = 'late'; st.litK = st.rk; val('mor', { n: -2 }, '북쪽 군사들이 늦게 깼다'); cmd('장수', '…횃불이 성벽 밑까지 왔다가 물러갑니다. 북쪽 군사들이 밤새 떨었습니다.', 3.6); later(4.6, finish); }

  /* ───── 할 일 ───── */
  const near = (k, r = 2.6) => pads[k] && Math.hypot(S.px - pads[k].x, S.pz - pads[k].z) < r;
  ch.tasks = () => [
    { id: 'gate', t: '북문으로 간다', req: true, done: () => st.ph !== 'walk', at: () => st.ph === 'walk' ? gate : null, how: '북문 안쪽 노란 고리에 가만히 서기', tag: '🚪 북문', wait: S.frozen && st.ph === 'walk' },
    { id: 'mur', t: '북문 군막 — 군사들의 수군거림', req: false, done: () => !!st.heard.mur, gone: () => !st.heard.mur && st.ph !== 'walk', at: () => st.ph === 'walk' ? mur : null, how: '파란 고리에 가만히 서기', tag: '⛺ 북문 군막', can: () => st.ph === 'walk' },
    { id: 'gr', t: '곳간 — 남은 쌀', req: false, done: () => !!st.heard.gr, gone: () => !st.heard.gr && st.ph !== 'walk', at: () => st.ph === 'walk' ? [pads.gr.x, pads.gr.z] : null, how: '파란 고리에 가만히 서기', tag: '🍚 곳간', can: () => st.ph === 'walk' },
    { id: 'look', t: '성벽 위에서 사신의 깃발을 본다', req: true, done: () => st.seen, at: () => st.ph === 'look' ? gate : null, how: '성문 곁 노란 고리에 가만히 서서 — 성 밖을 본다', tag: '🚩 사신', wait: st.ph === 'walk' },
    { id: 'pull', t: '줄 바구니를 끌어 올린다', req: true, done: () => st.pulls >= 3, at: () => st.ph === 'pull' ? rope : null, how: () => `줄 곁 노란 고리 — 「영!」 소리가 나는 동안 가만히 서기 (${st.pulls}/3)`, tag: () => inWin() ? '💪 영!' : '… 차!', n: () => [st.pulls, 3], wait: !st.seen || st.ph === 'look' },
    { id: 'council', t: '행궁 앞마당에서 답장을 읽는다', req: true, done: () => st.chose, at: () => st.ph === 'carry' ? yard : null, how: '대신들이 기다린다 — 노란 고리', tag: '🏛 행궁 앞마당', wait: !['carry'].includes(st.ph) },
    { id: 'night', t: '밤 — 북쪽 성벽의 군사들', req: true, done: () => !!S.tags.d29ans, at: () => st.ph === 'night' && !st.talked ? wallIn : null, how: '북쪽 성벽 노란 고리에 가만히 서기', tag: '🌙 북쪽 성벽', wait: st.ph !== 'night' || st.talked },
    ...(st.raidOn ? [{ id: 'beacon', t: '봉화를 올려 북쪽 성벽을 깨운다', req: true, done: () => !!st.lit || !!st.raidMiss, at: () => st.ph === 'raid' && !st.lit && !st.raidMiss ? bcn : null, how: '주황 고리에 가만히 서기 — 횃불이 성벽에 닿기 전에', tag: '🔥 봉화대' }] : [])];
  ch.job = () => {
    if (st.ph === 'walk') {
      if (near('gate', 2.6)) return { key: 'gate', label: '🚪 북문 성벽에 오른다', need: 0.8, fn: atGate };
      if (!st.heard.mur && near('mur', 2.4)) return { key: 'mur', label: '⛺ 군사들 곁에 선다', need: 1.2, fn: () => { st.heard.mur = 1; ppl.talk(murSol[0], '답장이 왔다지? 이제 끝나는 건가…', 3); later(3, () => ppl.talk(murSol[1], '싸우자는 대감들 때문에 우리만 언다고들 해.', 3.4)); later(6.4, () => ppl.talk(murSol[2], '쉿! 전하시다.', 2.4)); S.tags.heardMur = 1; } };
      if (!st.heard.gr && near('gr', 2.4)) return { key: 'gr', label: '🍚 곳간지기의 말을 듣는다', need: 1.2, fn: () => { st.heard.gr = 1; ppl.talk(granK, `쌀은 앞으로 ${Math.round(S.v.rice)}날 치입니다. 말먹이도 거의 없습니다.`, 3.8); val('folk', 2, '곳간을 살폈다'); } };
      return null; }
    if (st.ph === 'look' && !st.seen && near('gate', 3)) return { key: 'look', label: '🚩 성 밖을 내려다본다', need: 1.4, fn: () => seeEnvoy() };
    if (st.ph === 'pull' && near('rope', 2.6) && inWin() && Math.floor(st.beat / CYC) !== st.lastWin) return { key: 'pull' + Math.floor(st.beat / CYC), label: '💪 영— 차!', need: 0.7, fn: pullOnce };
    if (st.ph === 'carry' && near('council', 2.8)) return { key: 'cc', label: '🏛 답장을 펼친다', need: 0.6, fn: council };
    if (st.ph === 'night' && !st.talked && near('nwall', 2.6)) return { key: 'nw', label: '🌙 성벽 위에 선다', need: 0.8, fn: nightTalk };
    if (st.ph === 'raid' && !st.lit && !st.raidMiss && near('beacon', 2.6)) return { key: 'bcn', label: '🔥 봉화를 올린다', need: 1.2, fn: () => light('me') };
    return null; };

  function gauge(on) { const g = document.getElementById('gauge'); if (g) { g.style.display = on ? 'block' : 'none'; if (!on) g.className = 'gauge'; } }
  ch.update = (dt) => {
    st.t += dt; if (st.lookC > 0) st.lookC -= dt;
    nae.tx = S.px + 1.4; nae.tz = S.pz + 1.4;
    if (st.ph === 'pull') { const was = inWin(); st.beat += dt; const now = inWin(); if (now && !was) { SFX.drum(0.55); }
      setBasket(Math.min(0.85, st.pulls / 3 * 0.85 + (now && near('rope') ? 0.04 : 0)));
      const g = document.getElementById('gauge'); if (g) { const ph = (st.beat % CYC) / CYC; g.querySelector('.lt').textContent = `${now ? '💪 영— !' : '… 차!'} · 끌어 올린 것 ${st.pulls}/3`; g.querySelector('i').style.width = (now ? 100 - ((st.beat % CYC) / WIN) * 100 : 0) + '%'; g.querySelector('.fl').textContent = now ? '지금! 줄 곁에 가만히 서 있으면 당긴다' : '숨을 고른다 — 다음 「영!」을 기다린다'; g.className = 'gauge' + (now ? ' hot' : ''); }
      for (const p of pullers) p.pose = inWin() && near('rope') ? 'bent' : 'stand'; }
    pads.gate.m.visible = st.ph === 'walk'; pads.mur.m.visible = st.ph === 'walk' && !st.heard.mur; pads.gr.m.visible = st.ph === 'walk' && !st.heard.gr;
    pads.rope.m.visible = st.ph === 'pull'; pads.council.m.visible = st.ph === 'carry'; pads.nwall.m.visible = st.ph === 'night' && !st.talked;
    pads.beacon.m.visible = st.ph === 'raid' && !st.lit && !st.raidMiss;
    if (st.raidOn) { if (st.ph === 'raid' && !st.lit && !st.raidMiss) { st.raidT += dt; st.rk = Math.min(1, st.raidT / RAID); raidAt(st.rk);
        if (st.raidT > RAID * 0.7 && (S.idleT || 0) > 6) light('mak');   /* 가만히 있으면 막동이가 천천히 대신 올린다(가운데 결과) */
        if (st.raidT >= RAID) raidMissed(); }
      else if (st.litK != null) { st.litK = Math.max(-0.4, st.litK - dt * 0.05); raidAt(st.litK); raidT.show(Math.max(0, Math.round(RN * (1 + st.litK * 2)))); } }
  };
  const cRope = ringAt(G.ang + 0.06, 0.86), campN = [...CAMPS].sort((a, b) => Math.hypot(a.x - G.x, a.z - G.z) - Math.hypot(b.x - G.x, b.z - G.z))[0];
  ch.cine = () => {
    if (st.lookC > 0) return { pos: [lookFrom[0], lookY, lookFrom[1]], look: [envoy[0], eY + 1.4, envoy[1]], fov: 55 };
    if (st.ph === 'council' && !st.chose) return { pos: [X + 1.5, H(X, Z + 17) + 3, Z + 27], look: [X, H(X, Z + 17) + 1.5, Z + 17.4], fov: 46 };
    if (st.ph === 'night' && st.talked && !S.tags.d29ans) { const b = ringAt(G.ang - 0.06, 0.975); return { pos: [b[0], H(b[0], b[1]) + WALL_H + 5, b[1]], look: [campN.x, H(campN.x, campN.z) + 4, campN.z], fov: 50 }; }
    if (st.ph === 'raid' && st.raidT < 3.2) { const b = ringAt(G.ang - 0.04, 0.975), f = raidFront(st.rk); return { pos: [b[0], H(b[0], b[1]) + WALL_H + 6, b[1]], look: [f[0], H(f[0], f[1]) + 2, f[1]], fov: 46 }; }
    if (st.ph === 'carry' && st.t < 2.4) return { pos: [cRope[0], H(cRope[0], cRope[1]) + 7, cRope[1]], look: [bk.position.x, bk.position.y, bk.position.z], fov: 50 };
    return null; };
  ch.tags = (put) => {
    if (st.ph === 'walk' || st.ph === 'look') put(envoy[0], eY + 5.4, envoy[1], '🚩 청나라 사신', 'hot');
    if (st.ph === 'pull') put(bk.position.x, bk.position.y + 0.9, bk.position.z, `🧺 ${st.pulls}/3`);
    if (st.ph === 'carry') put(kim.x, H(kim.x, kim.z) + 2.6, kim.z, '🏛 대신들');
  };
  ch.mini = (g, k, MX, MZ) => { const dot = (p, col) => { g.fillStyle = col; g.beginPath(); g.arc(MX(p[0]), MZ(p[1]), 5, 0, 6.28); g.fill(); };
    if (st.ph === 'walk' || st.ph === 'look') { dot(gate, '#e8a020'); dot(envoy, '#c8a84a'); } if (st.ph === 'pull') dot(rope, '#e8a020'); if (st.ph === 'carry') dot(yard, '#e8a020'); if (st.ph === 'night') dot(wallIn, '#e8a020'); };
  ch.bot = { win: () => inWin(), rope: () => rope, gate: () => gate, yard: () => yard, wall: () => wallIn, beacon: () => bcn };
  c.clock({ id: 'raid', total: RAID, left: () => st.ph === 'raid' && !st.lit && !st.raidMiss ? RAID - st.raidT : null, ok: () => !!st.lit, label: '🔥 봉화',
    miss: '북쪽 군사들이 늦게 깬다(북쪽 기운 −2)', who: '막동이', hurry: '전하, 횃불이 성벽 가까이 왔어요! 봉화를!', relief: '막동이 「불이 올랐다! 다들 깼어요!」', after: '횃불은 성벽 밑까지 왔다가 물러갔다.' });
  c.approach({ label: '청 횃불 줄', icon: '🔥', d: () => st.ph === 'raid' && !st.lit && !st.raidMiss ? Math.max(0, (raidR(st.rk) - 1.04) * c.R(G.ang)) : null, x: () => raidFront(st.rk)[0], z: () => raidFront(st.rk)[1], hot: 40 });

  function finish() {
    if (st.done) return; st.done = true; st.ph = 'end'; S.frozen = false; gauge(false);
    const k = S.tags.d29, V = S.v, kimD = S.tags.d25 === 'kim';
    const head = k === 'send' ? '싸우자던 신하들이 성을 나섰다' : k === 'refuse' ? '신하를 내주지 않았다' : '답을 늦추었다 — 하루를 벌었다';
    const line = `스무아흐레째 — 청이 「임금이 직접 나오고, 싸우자고 한 신하들을 보내라」고 답했다. ${k === 'send' ? '싸우자던 신하들을 보냈다' : k === 'refuse' ? '신하를 내주지 않았다' : '답을 늦추는 편지로 시간을 벌었다'}.${S.tags.d29ans === 'promise' ? ' 밤에 막동이에게 「꼭 함께 나간다」고 약속했다.' : ''}`;
    const fireL = { me: '그 밤 북쪽 비탈에 횃불이 올라와 — 봉화를 올려 성벽을 깨웠다. 횃불은 물러갔다.', mak: '그 밤 북쪽 비탈에 횃불이 올라와 — 막동이가 봉화를 올렸다. 횃불은 물러갔다.', late: '그 밤 북쪽 비탈에 횃불이 올라왔다 — 봉화가 늦어 북쪽 군사들이 밤새 떨었다.' }[S.tags.d29fire];
    S.tags.diary = { ...(S.tags.diary || {}), d29: line };
    endChapter({ head, v0, t0,
      marks: [{ t: '사신의 깃발을 봤다', ok: !!S.tags.envoySeen }, { t: S.tags.pullHelp ? '군사들이 줄을 끌었다' : '함께 줄을 끌었다', ok: !S.tags.pullHelp }, { t: ({ send: '🚶 신하를 보냄', refuse: '✋ 보내지 않음', delay: '✍ 시간을 벌었다' })[k], ok: true }, { t: '수군거림을 들었다', ok: !!st.heard.mur }],
      lines: [`북문 밖에 청나라 사신이 왔다.${S.tags.envoySeen ? ' 성벽에서 노란 깃발을 보았다.' : ''} 줄 바구니로 답장을 끌어 올렸다${S.tags.pullHelp ? ' — 군사들이 저희끼리' : ' — 임금도 함께 「영차」'}.`,
        '답장 — 「임금이 직접 성 밖으로 나오라. 싸우자고 한 신하들을 보내라.」',
        k === 'send' ? '김상헌 들 싸우자던 신하들이 성을 나섰다. 적은 공격을 늦추었지만, 「싸우자」던 군사들은 고개를 떨구었다.' : k === 'refuse' ? `신하를 내주지 않았다.${kimD ? ' 스무닷새째 「끝까지 싸운다」고 한 말을 지켰다.' : ''} 적이 성 밑에 사다리를 세우기 시작했다.` : `최명길이 답을 늦추는 편지를 썼다.${S.tags.d25 === 'letter' ? ' 지난번 편지가 길을 터 두었다.' : ''} 하루를 벌었지만 쌀도 하루 줄었다.`,
        ...(st.heard.mur ? ['북문 군막에서 「싸우자는 대감들 때문에 우리만 언다」는 수군거림을 들었다.'] : []), ...(fireL ? [fireL] : [])],
      quotes: [['김상헌', k === 'send' ? '신은 떳떳합니다. 전하, 무릎만은…' : k === 'refuse' ? '전하의 뜻, 죽어도 잊지 않겠습니다.' : '……'], ['최명길', k === 'delay' ? '말 한 마디가 하루입니다.' : k === 'send' ? '대감, 부디…' : '성벽이 버텨 주어야 합니다.'], ['막동이', S.tags.d29ans === 'promise' ? '전하가 약속하셨어!' : '집에 가고 싶다…']],
      morning: k === 'refuse' ? '「적이 성 밑에 사다리를 세웠다(⛺ 넷째 칸). 군사들은 성벽 위에서 밤을 새웠다.」' : k === 'send' ? '「성 밖이 조용하다. 그러나 성 안의 저울이 한쪽으로 기울었다.」' : `「답장을 기다리는 동안 하루가 갔다. 쌀은 앞으로 ${Math.round(V.rice)}날.」`,
      pass: [`⚖ 두 목소리 — ${V.voice > 15 ? '「싸우자」 쪽' : V.voice < -15 ? '「화친하자」 쪽' : '가운데'} · 마지막 회의(마흔닷새째)로 이어진다`, '🗣 군사들의 수군거림 — 서른여드레째 「떠나는 사람들」에서 돌아온다'],
      hist: '<b>진짜 역사는</b> — 추위는 수그러들지 않고 군량은 하루하루 줄었으며, 포위를 뚫을 가능성도 점점 사라졌다. 성안의 장졸들은 지쳐 갔고, 1637년 1월 하순에는 행궁으로 몰려와 「싸우자고 한 신하들을 묶어 보내고 전쟁을 끝내자」고 하기도 했다(사회 5-2 지도서 참고 글).<br><small>사신 · 줄 바구니 · 답장에 적힌 말 · 세 가지 답 · 막동이의 물음은 놀이로 꾸민 것이다(답장의 내용은 지도서에서 찾지 못했다).</small>' });
  }
  ch.dispose = () => { gauge(false); S.frozen = false; raidT.dispose(); for (const [o, i] of treesOff) { try { o.setVisibleAt(i, true); } catch (e) { /* 그대로 */ } } };
  return ch;
}
