/* 남한산성 · 사흘째 「성을 돌아보다」(큰판셋 C-5 「3 · 성을 처음 걷는다. 쌀을 세고, 솜옷을 누구에게 먼저」)
   아침 보고(쌀 앞으로 며칠 · 어젯밤 언 사람) → 성을 걷는다: 꼭 — 곳간에서 쌀 세기 · 장대에서 성 밖 보기(포위 둘째 칸) / 골라서 — 동쪽 무너진 성벽 · 얼어붙은 우물 ·
   민가 골목(분이네) · 마구간 · 북문 군막. 어디를 보느냐도 선택이다 — 해가 지면 저녁 회의, 안 본 곳의 일은 보고로만 듣는다.
   저녁 회의: 솜옷을 누구에게 먼저(첫날 솜옷 수레가 없으면 회색 + 까닭). 넘기는 값: quilt · seen · seenList · fixedE. 한 줄 가운데 슬래시 두 개 주석 금지. */
export default function d03(c) {
  const { S, THREE, scene, say, cmd, val, pad, pads, ppl, choose, SFX, GATES, PLACES, CAMPS, TENTS, HOUSES, later, endChapter, H, fort, ringAt, ART, art } = c;
  const P = PLACES, v0 = JSON.parse(JSON.stringify(S.v)), t0 = JSON.parse(JSON.stringify(S.tags)), DAYLEN = 300;
  const ch = { title: '성을 돌아보다', place: '남한산성 안', when: '사흘째 · 흐린 낮', goal: '성을 걸어 한 곳씩 직접 본다 — 해가 지면 저녁 회의', len: DAYLEN, idle: '', optHead: '골라서 볼 곳 — 다 볼 시간은 없다' };
  const st = { ph: 'report', seen: {}, council: false, done: false, dusk: false, camps: 0 };
  const T0 = S.tags; ch.st = st;
  c.setLight({ sun: [0xf2f2ff, 1.5], hemi: [0xe6eef8, 1.45, 0x8a96a6], fog: [0xd2dae4, 80, 430], sky: [0x9aa8b8, 0xdfe4ea, 0xf4f4f0, [-0.4, 0.5, 0.4], 0.2], clouds: [0xe8ecf0, 0.95], exp: 1.06, snow: [0.22, 0.3] });

  /* ───── 자리 ───── */
  const yard = [P.palace.x, P.palace.z + 19];
  S.px = yard[0]; S.pz = yard[1] + 2; S.pdir2 = Math.PI; ch.yaw = 0;
  const brk = fort.brokenSeg ? ringAt(fort.brokenSeg.th, 0.955) : ringAt(0.5, 0.95);
  const alleyH = HOUSES.reduce((b, h) => Math.hypot(h[0] - P.alley.x, h[1] - P.alley.z) < Math.hypot(b[0] - P.alley.x, b[1] - P.alley.z) ? h : b, HOUSES[0]);
  const tentN = TENTS.filter((t) => Math.hypot(t[0] - GATES.N.ix, t[1] - GATES.N.iz) < 30)[0] || TENTS[0];
  const jd = ringAt(Math.PI + 0.1, 0.8);
  const SPOT = {
    granary: { t: '곳간에서 쌀을 센다', at: [P.granary.x, P.granary.z - 7.5], tag: '🍚 곳간', req: true, need: 3, label: '🍚 가마니를 센다' },
    jangdae: { t: '장대에 올라 성 밖을 본다', at: jd, tag: '🏯 장대', req: true, need: 0.8, label: '🏯 장대에 오른다' },
    breach: { t: '동쪽 무너진 성벽', at: brk, tag: '🧱 무너진 곳', need: 2.6, label: '🧱 돌을 함께 나른다' },
    well: { t: '얼어붙은 우물', at: [P.well.x + 2.4, P.well.z + 1.2], tag: '💧 우물', need: 2.2, label: '💧 얼음을 깬다' },
    alley: { t: '민가 골목 — 피란 온 집들', at: [alleyH[0] - 4, alleyH[1] + 4], tag: '🏘 민가 골목', need: 1.4, label: '🏘 이야기를 듣는다' },
    stable: { t: '마구간', at: [P.stable.x, P.stable.z - 6], tag: '🐴 마구간', need: 1.2, label: '🐴 말을 센다' },
    tentN: { t: '북문 군막', at: [tentN[0] + 3, tentN[1] + 3], tag: '⛺ 북문 군막', need: 1.4, label: '⛺ 군사들을 본다' } };
  for (const k in SPOT) pad(k, SPOT[k].at[0], SPOT[k].at[1], SPOT[k].req ? 0xffcf4d : 0x8ad0ff, 2.2);
  pad('council', yard[0], yard[1], 0xffcf4d, 2.6);

  /* ───── 사람 ───── */
  const kim = ppl.cast('kim', yard[0] - 3, yard[1] - 3, 0), choi = ppl.cast('choi', yard[0] + 3, yard[1] - 3, 0), nae = ppl.cast('nae', yard[0] + 1.5, yard[1] + 2, Math.PI);
  kim.look = choi.look = 'me'; nae.quiet = true; nae.speed = 5.4;
  const gen = ppl.cast('gen', brk[0] + 2, brk[1] + 1, 0); gen.look = 'me';
  const masons = [[-2, 1], [1.5, -1.5], [-1, -2.5]].map(([dx, dz]) => { const p = ppl.cast('mason', brk[0] + dx, brk[1] + dz, 0); p.pose = 'bent'; return p; });
  const wellFolk = [[2, 3, 'folkw'], [-1.5, 3.5, 'folk'], [3.5, 0.5, 'halmi']].map(([dx, dz, k]) => { const p = ppl.cast(k, P.well.x + dx, P.well.z + dz, Math.PI); p.look = 'me'; return p; });
  const helped = !!T0.famHelped;
  const bmom = ppl.cast('bmom', alleyH[0] - 2, alleyH[1] + 3, 0), buni = ppl.cast('buni', alleyH[0], alleyH[1] + 3.6, 0), bbro = ppl.cast('bbro', alleyH[0] + 1, alleyH[1] + 2.6, 0);
  for (const p of [bmom, buni, bbro]) { p.look = 'me'; if (!helped) p.pose = p === bmom ? 'kneel' : 'shiver'; }
  const mabu = ppl.cast('mabu', P.stable.x + 2, P.stable.z - 4, Math.PI); mabu.look = 'me';
  const cotton = !!T0.cotton;
  const solN = [[0, 0], [2, 1.5], [-2, 1], [1, -2]].map(([dx, dz]) => { const p = ppl.cast('sol', tentN[0] + dx, tentN[1] + dz, 0); p.pose = 'shiver'; p.look = 'me'; return p; });
  const crowdFolk = [[6, 2], [-6, 4], [8, -5], [-4, -7], [2, 9]].map(([dx, dz], i) => { const p = ppl.cast(i % 2 ? 'folk' : 'folkw', P.market.x + dx, P.market.z + dz, i); return p; });
  /* 성벽 위 군사들(멀리서도 보이게) */
  for (const g of Object.values(GATES)) for (const s of [-1, 1]) { const [x, z] = ringAt(g.ang + s * 0.09, 0.93); const p = ppl.cast('sol', x, z, 0, { spear: true }); p.look = 'me'; }

  ch.start = () => {
    S.frozen = true; const frozen = cotton ? 3 : 11; st.frozenN = frozen;
    cmd('내관', `전하, 아침 보고입니다. 쌀은 앞으로 ${Math.round(S.v.rice)}날. 어젯밤 언 사람이 ${frozen}입니다.`, 4.4);
    later(4.6, () => ppl.talk(kim, '전하, 성벽부터 돌아보십시오. 군사들이 전하를 기다립니다.', 3.6));
    later(8.2, () => ppl.talk(choi, '곳간도 보셔야 합니다. 쌀은 거짓말을 하지 않습니다.', 3.6));
    later(11.6, () => { S.frozen = false; st.ph = 'walk'; say('성을 걷는다 — 노란 고리는 꼭, 파란 고리는 골라서. 해가 지면 회의', 'walk0', 3.4); });
  };
  ch.cine = () => st.ph === 'report' ? { pos: [yard[0] + 7, H(yard[0], yard[1]) + 3.6, yard[1] + 8], look: [yard[0], H(yard[0], yard[1]) + 2, yard[1] - 3], fov: 44 } : null;

  /* ───── 장대: 성 밖 진영 넷 ───── */
  /* 장대 꼭대기 — 성벽 마루보다 높이(안쪽 땅에서 보면 성벽 · 마루가 가린다) */
  const jEye = ringAt(Math.PI + 0.1, 0.99), eyeY = Math.max(H(P.jangdae.x, P.jangdae.z) + 16, H(jEye[0], jEye[1]) + c.WALL_H + 9);
  ch.eye = () => Math.hypot(S.px - jd[0], S.pz - jd[1]) < 3.4 ? [jEye[0], eyeY, jEye[1]] : null;
  ch.scopeYaw = () => Math.atan2(-1, 0); ch.scopePitch = -0.3;
  ch.scopeHint = '← → 로 성 밖을 둘러보기 — 진영이 몇 곳인가';
  for (const cp of CAMPS) c.addTarget({ x: cp.x, y: H(cp.x, cp.z), z: cp.z, need: 1, wide: 0.3, range: 600, off: () => !(st.onJ),
    label: () => `⛺ ${cp.name}`, line: () => cp.big ? '서쪽 강가에 가장 큰 진영 — 깃발을 셀 수 없다' : `${cp.name} — 길목을 막았다`,
    onSeen: () => { st.camps++; c.meet('camp'); if (st.camps === 2) { st.seen.jangdae = 1; val('siege', 1, '적이 깃발을 세웠다'); cmd('장수', '네 쪽 길이 다 막혔습니다.', 3); } } });

  function visit(k) { if (k !== 'jangdae') st.seen[k] = 1; const V = S.v;
    if (k === 'granary') { cmd('곳간지기', `가마니를 다 세었습니다 — 쌀은 앞으로 ${Math.round(V.rice)}날 치입니다.`, 3.8); later(4, () => say(V.rice < 40 ? '생각보다 적다…' : '아껴 쓰면 버틴다', 'gr2', 2.4)); }
    if (k === 'jangdae') { st.onJ = true; say('<kbd>Space</kbd> 꾹 — 성 밖을 둘러본다', 'jd1', 3); }
    if (k === 'breach') { S.tags.fixedE = 1; val('mor', { e: 8 }, '임금이 돌을 함께 날랐다'); ppl.talk(gen, '전하께서 손수…! 군사들이 힘을 냅니다.', 3.4); for (const p of masons) p.pose = 'stand'; }
    if (k === 'well') { val('folk', 6, '우물 얼음을 깼다'); ppl.talk(wellFolk[0], '물이 나온다! 임금님이 얼음을 깨 주셨어!', 3.4); }
    if (k === 'alley') { if (helped) { val('folk', 6, '분이네'); ppl.talk(bmom, '그날 밤 살려 주신 은혜, 주먹밥으로라도 갚겠습니다.', 3.6); later(3.4, () => ppl.talk(buni, '저도 짚신 삼을 줄 알아요!', 3)); S.tags.metBuni = 1; }
      else { val('folk', 3, '피란 온 집'); ppl.talk(bmom, '길에서 얼어서… 애들이 앓아누웠습니다.', 3.6); later(3.4, () => ppl.talk(buni, '동생이 열이 나요.', 3)); S.tags.metBuni = 1; } }
    if (k === 'stable') { S.tags.horses = 4; ppl.talk(mabu, '말은 네 마리 남았습니다. 꼴이 얼마 안 남았습니다.', 3.6); }
    if (k === 'tentN') { val('mor', { n: cotton ? 4 : 6 }, '임금이 직접 왔다'); for (const p of solN) p.pose = 'stand'; ppl.talk(solN[0], cotton ? '전하께서 직접 오셨다!' : '전하… 솜옷이 없어 밤새 떨었습니다.', 3.4); }
  }
  ch.assist = (lv) => {
    if (lv === 1) { cmd('내관', st.dusk ? '전하, 대신들이 회의를 기다립니다.' : !st.seen.granary ? '전하, 곳간부터 보시지요.' : !st.seen.jangdae ? '전하, 서쪽 장대에 오르시면 성 밖이 다 보입니다.' : '전하, 더 돌아보시거나 회의를 여시지요.', 3); return; }
    if (st.ph === 'walk' && !S.tags.quilt && !st.council && (st.dusk || (st.seen.granary && st.seen.jangdae))) { S.px = yard[0]; S.pz = yard[1] + 1; say('대신들이 전하를 행궁 마당으로 모신다', 'as1', 2.6); council(); } };
  function council() { st.council = true; S.frozen = true; const no = !cotton, why = '첫날 솜옷 수레를 성 밖에 두고 왔다';
    ppl.talk(kim, '군사들이 얼면 성을 지킬 수 없습니다!', 3); later(1.6, () => ppl.talk(choi, '백성이 얼면 성 안이 무너집니다.', 3));
    later(3.4, () => choose('저녁 회의 — 솜옷을 누구에게 먼저 줄까?', [
      { ic: '🛡', t: '군사들에게 먼저', s: '성벽 네 쪽 군사들에게', gain: '군사들 기운 +10', loss: '백성 마음 -8 · 「싸우자」 쪽으로', off: no, why, fn: () => pickQ('sol') },
      { ic: '👥', t: '백성에게 먼저', s: '아이와 늙은이부터', gain: '백성 마음 +12', loss: '군사들 기운 -5 · 「화친하자」 쪽으로', off: no, why, fn: () => pickQ('folk') },
      { ic: '⚖', t: '반씩 나눈다', s: '모자라도 고르게', gain: '군사들 +5 · 백성 +5', loss: '어느 쪽도 넉넉지 않다', off: no, why, fn: () => pickQ('half') },
      ...(no ? [{ ic: '🧥', t: '대신들의 옷을 걷는다', s: '비단옷이라도 군사들에게', gain: '군사들 기운 +5', loss: '대신들이 수군댄다', fn: () => pickQ('none') }] : [])],
      no ? '솜옷이 없다 — 나눌 것이 거의 없다' : `첫날 들인 솜옷은 다 나눌 만큼은 아니다 · 어젯밤 언 사람 ${st.frozenN}`)); }
  function pickQ(k) { S.tags.quilt = k; if (k !== 'none') c.meet('quilt'); S.frozen = false;
    if (k === 'sol') { val('mor', 10, '솜옷'); val('folk', -8, '솜옷을 못 받았다'); val('voice', 10, '군사 먼저'); }
    if (k === 'folk') { val('folk', 12, '솜옷'); val('mor', -5, '솜옷을 못 받았다'); val('voice', -10, '백성 먼저'); }
    if (k === 'half') { val('mor', 5, '솜옷 반'); val('folk', 5, '솜옷 반'); }
    if (k === 'none') { val('mor', 5, '대신들 옷'); val('voice', -4, '대신들이 수군댄다'); }
    later(2.2, finish); }

  ch.tasks = () => {
    const L = Object.entries(SPOT).map(([k, q]) => ({ id: k, t: q.t, req: !!q.req, done: () => !!st.seen[k], gone: () => !st.seen[k] && (st.dusk || st.council), at: () => st.ph === 'walk' && !st.seen[k] ? q.at : null, how: k === 'jangdae' ? (() => st.onJ ? '<kbd>Space</kbd> 꾹 — 진영 둘 이상 찾기' : '서쪽 높은 곳 — 고리에 가만히 서기') : '고리에 가만히 서기', tag: q.tag, wait: st.ph === 'report', n: k === 'jangdae' ? () => [Math.min(2, st.camps), 2] : null }));
    L.push({ id: 'council', t: '저녁 회의 — 솜옷을 누구에게', req: true, done: () => !!S.tags.quilt, at: () => (st.seen.granary && st.seen.jangdae) || st.dusk ? yard : null, how: () => st.dusk ? '해가 졌다 — 행궁 마당으로' : '꼭 볼 곳을 다 봤다 — 더 돌아보거나 행궁 마당으로', tag: '🏛 저녁 회의', wait: !(st.seen.granary && st.seen.jangdae) && !st.dusk });
    return [L.find((t) => t.id === 'granary'), L.find((t) => t.id === 'jangdae'), L.find((t) => t.id === 'council'), ...L.filter((t) => !SPOT[t.id] || !SPOT[t.id].req).filter((t) => t.id !== 'council')]; };
  const near = (k, r = 2.6) => pads[k] && Math.hypot(S.px - pads[k].x, S.pz - pads[k].z) < r;
  ch.job = () => {
    if (st.ph !== 'walk' || st.council) return null;
    for (const k in SPOT) if (!st.seen[k] && near(k) && !(k === 'jangdae' && st.onJ)) { const q = SPOT[k]; return { key: k, label: q.label, need: q.need, fn: () => { if (k === 'jangdae') visit('jangdae'); else visit(k); } }; }
    if (((st.seen.granary && st.seen.jangdae) || st.dusk) && near('council', 3) && !S.tags.quilt) return { key: 'cc', label: '🏛 회의를 연다', need: 0.6, fn: council };
    return null; };
  ch.update = (dt) => {
    if (st.onJ && Math.hypot(S.px - jd[0], S.pz - jd[1]) > 4) { st.onJ = false; if (!st.seen.jangdae) say('장대에서 내려왔다 — 진영을 둘 이상 봐야 한다', 'jd2', 2.4); }
    if (st.onJ && !st.seen.jangdae) st.seen.jangdae = 0;
    nae.tx = S.px + 1.6; nae.tz = S.pz + 1.6;
    if (st.ph === 'walk' && S.cht > DAYLEN + 11.6 && !st.dusk) { st.dusk = true; SFX.gong(); cmd('내관', '전하, 해가 집니다. 회의에 드실 때입니다.', 3.4); c.setLight({ sun: [0xffc898, 1.1], sky: [0x6a7a98, 0xe8c8a8, 0xffb070, [-0.8, 0.12, 0.2], 0.6], fog: [0xc8c0c0, 70, 380] }); }
    for (const k in SPOT) pads[k].m.visible = st.ph === 'walk' && !st.seen[k] && !st.council && !st.dusk;
    pads.council.m.visible = ((st.seen.granary && st.seen.jangdae) || st.dusk) && !S.tags.quilt;
    if (st.onJ) pads.jangdae.m.visible = false;
  };
  /* 채우기 3: 해 지기까지 — 못 본 곳은 회의에서 모른 채 고른다 */
  c.clock({ id: 'dusk', total: DAYLEN, left: () => st.ph === 'walk' && !st.dusk && !st.council && !S.tags.quilt ? DAYLEN + 11.6 - S.cht : null, ok: () => !st.dusk, label: '🌇 해 지기까지',
    miss: '해가 졌다 — 못 본 곳은 모른 채 회의에 든다', who: '내관', hurry: '전하, 해가 기웁니다 — 더 보실 곳을 고르시지요.', relief: '내관 「해 지기 전에 다 보셨습니다.」', after: '회의에서 고를 거리는 본 것만큼이다.' });
  ch.timeK = () => st.ph === 'walk' ? Math.max(0, 1 - (S.cht - 11.6) / DAYLEN) : 1;
  ch.tags = (put) => { for (const k in SPOT) { if (st.seen[k] || st.ph !== 'walk' || st.dusk) continue; const q = SPOT[k]; if (Math.hypot(S.px - q.at[0], S.pz - q.at[1]) < 70) put(q.at[0], H(q.at[0], q.at[1]) + 3.2, q.at[1], q.tag, q.req ? '' : 'good'); } };
  ch.mini = (g, k, X, Z) => { for (const kk in SPOT) { if (st.seen[kk]) continue; const q = SPOT[kk]; g.fillStyle = SPOT[kk].req ? '#e8a020' : '#3a8ad0'; g.beginPath(); g.arc(X(q.at[0]), Z(q.at[1]), 5, 0, 6.28); g.fill(); } };

  function finish() {
    const V = S.v, seen = st.seen, list = [], report = [];
    const name = { granary: '곳간', jangdae: '장대', breach: '동쪽 성벽', well: '우물', alley: '민가 골목', stable: '마구간', tentN: '북문 군막' };
    for (const k in name) if (seen[k]) list.push(name[k]);
    S.tags.seen = { ...seen }; S.tags.seenList = list;
    /* 안 본 곳의 일은 보고로만 — 값이 조금씩 빠진다 */
    if (!seen.breach) { val('mor', { e: -6 }, '무너진 곳', true); report.push('동쪽 성벽 무너진 곳은 군사들이 밤새 맨손으로 막았다고 한다.'); }
    if (!seen.well) { val('folk', -4, '우물', true); report.push('우물이 얼어 백성들이 눈을 녹여 마셨다고 한다.'); }
    if (!seen.tentN) { val('mor', { n: -4 }, '북문', true); report.push('북문 군막에서는 밤새 기침 소리가 났다고 한다.'); }
    if (!seen.alley) report.push(helped ? '분이네 식구가 행궁 쪽을 바라보며 절을 했다고 한다.' : '민가 골목에 앓아누운 아이가 있다고 한다.');
    if (!seen.stable) report.push('마부가 말 먹일 꼴이 모자란다고 아뢰었다.');
    const nSeen = list.length;
    const head = nSeen >= 6 ? '성을 다 보았다' : nSeen >= 4 ? '성을 많이 보았다' : '본 곳보다 못 본 곳이 많다';
    const qn = { sol: '군사들에게 먼저', folk: '백성에게 먼저', half: '반씩', none: '대신들의 옷을 걷어' }[S.tags.quilt];
    endChapter({ head, v0, t0, marks: [{ t: `본 곳 ${nSeen}/7`, ok: nSeen >= 4 }, { t: '쌀을 셌다', ok: !!seen.granary }, { t: '성 밖 진영', ok: !!seen.jangdae }, { t: `솜옷 — ${qn}`, ok: true }],
      lines: [`직접 본 곳 — ${list.join(' · ') || '없다'}.`, ...report.map((r) => '📜 (보고) ' + r), `저녁 회의 — 솜옷은 ${qn} 주었다.`],
      quotes: [['김상헌', S.tags.quilt === 'sol' ? '군사들이 전하의 은혜를 입었습니다. 성은 버팁니다.' : '군사들 손이 얼면 창을 쥘 수 없습니다.'], ['최명길', S.tags.quilt === 'folk' ? '아이들이 오늘 밤은 덜 떨 것입니다.' : '백성들 사이에 수군거림이 돕니다…'], ...(seen.breach ? [['장수', '무너진 곳은 돌로 메웠습니다.']] : []), ...(seen.alley && helped ? [['분이', '오늘 임금님을 가까이서 봤어요!']] : [])],
      morning: `「쌀은 앞으로 ${Math.round(V.rice)}날. 적이 성 둘레에 깃발을 세웠다(⛺ 둘째 칸).」`,
      pass: [`🧥 솜옷 — ${qn} · 병사 판 사흘째에 그대로 내려온다`, `👀 본 곳 ${nSeen} — 다음 날 보고에 쓰인다`],
      hist: '<b>진짜 역사는</b> — 청군에게 남한산성이 포위되면서 성안에서는 식량과 무기가 모자라고, 추운 날씨를 견디기 어려웠다(사회 5-2 지도서).<br><small>곳간 · 장대 · 우물 · 마구간 같은 자리와, 그곳에서 일어난 일 · 솜옷 나누기는 놀이로 꾸민 것이다.</small>' });
  }
  ch.dispose = () => { S.frozen = false; };
  return ch;
}
