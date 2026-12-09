/* 남한산성 · 닷새째 「성벽의 밤」(설계 v1 이야기 둘째 장 · 큰판셋 C-5 「5 · 화톳불 넷」)
   눈 오는 밤 동쪽 성벽 — 발이 언 막동이(열일곱 살)를 만난다 → 카드(임금의 옷과 이불 · 빈 집을 헐어 땔감 · 참으라고 한다) →
   화톳불 넷을 새벽까지(땔감 더미에서 한 단씩 들고 뛰어 넣는다. 넷을 다 살릴 수는 없다 — 어느 쪽을 버릴까). 첫날 땔감 수레를 버린 값이 여기서 돌아온다.
   넘기는 값: d5 · fireLeft · fireOut · frost(쪽마다 동상). 한 줄 가운데 슬래시 두 개 주석 금지. */
export default function d05(c) {
  const { S, THREE, scene, say, cmd, val, pad, pads, ppl, choose, SFX, GATES, PLACES, FIRES, SIDES, HOUSES, later, endChapter, H, fort, ringAt } = c;
  const P = PLACES, v0 = JSON.parse(JSON.stringify(S.v)), t0 = JSON.parse(JSON.stringify(S.tags)), NIGHT = 160, BURN = 140, PER = 4, ADD = 0.7;
  const ch = { title: '성벽의 밤', place: '동쪽 성벽 · 네 쪽 화톳불', when: '닷새째 · 눈 오는 밤', goal: '화톳불 넷 — 새벽까지. 땔감이 모자라 넷을 다 살릴 수는 없다', len: NIGHT, idle: '' };
  const st = { ph: 'walk', met: false, chose: false, carry: 0, outT: { n: 0, e: 0, s: 0, w: 0 }, dawn: false, nightT: 0 };
  ch.st = st;
  c.setLight({ sun: [0x7a8ab8, 0.34], hemi: [0x4a5470, 0.7, 0x22283a], fog: [0x232b3c, 30, 210], sky: [0x0c1220, 0x2a3450, 0x5a6890, [-0.2, 0.3, 0.6], 0.2], clouds: [0x3a4458, 0.55], exp: 1.28, snow: [0.75, 0.8] });

  /* ───── 화톳불 넷 · 땔감 더미 ───── */
  const F = FIRES.map((f, i) => { const fire = c.makeFire(f.x, f.z, { s: 1 }); fire.level = [0.7, 0.85, 0.6, 0.75][i]; return { ...f, fire, frost: 0 }; });
  for (const f of F) pad('f_' + f.k, f.x + Math.cos(f.ang) * -2.6, f.z + Math.sin(f.ang) * -2.6, 0xff9a4d, 2.2);
  const WP = [P.woodpile.x - 2.6, P.woodpile.z - 1.4]; pad('wood', WP[0], WP[1], 0xffcf4d, 2.4);
  /* 불마다 곁에 작은 땔감 단 — 땔감 수는 하나(S.v.wood)를 같이 쓴다. 불과 불 사이를 뛰어다니며 어느 불을 살릴지 고른다 */
  for (const f of F) { const ix = -Math.cos(f.ang), iz = -Math.sin(f.ang); f.wx = f.x + ix * 4.4 - iz * 3; f.wz = f.z + iz * 4.4 + ix * 3; pad('w_' + f.k, f.wx, f.wz, 0xffcf4d, 2); f.stack = fort.put('nh_wood_pile_s', f.wx, f.wz, f.ang, 1, [1.6, 0.9, 1.2, 0x8a6440]); }
  const eastF = F.find((f) => f.k === 'e'), meet = [eastF.x + Math.cos(eastF.ang) * -4, eastF.z + Math.sin(eastF.ang) * -4];
  pad('meet', meet[0], meet[1], 0xffcf4d, 2.2);
  const pileLight = new THREE.PointLight(0xffb060, 10, 18, 1.4); pileLight.position.set(WP[0], H(WP[0], WP[1]) + 3, WP[1]); scene.add(pileLight);
  let wood2 = null;   /* 헐린 집에서 나온 땔감 더미 */

  /* ───── 사람 ───── */
  S.px = meet[0] - 10; S.pz = meet[1] + 6; S.pdir2 = Math.atan2(meet[0] - S.px, meet[1] - S.pz); ch.yaw = S.pdir2 + Math.PI;
  const nae = ppl.cast('nae', S.px - 1.5, S.pz + 1.5, 0, { lantern: true }); nae.quiet = true; nae.speed = 5.6;
  const lamp = new THREE.PointLight(0xffc070, 18, 22, 1.3); scene.add(lamp);
  const mak = ppl.cast('mak', meet[0] + 1.2, meet[1] - 0.6, 0); mak.pose = 'shiver'; mak.look = 'me'; mak.speed = 6.6;
  const sols = F.flatMap((f) => [[1.8, 1], [-1.6, 1.4], [0.4, -2]].map(([dx, dz]) => { const p = ppl.cast('sol', f.x + dx, f.z + dz, Math.atan2(-dx, -dz)); p.pose = 'shiver'; p.side = f.k; p.quiet = true; return p; }));
  const gen = ppl.cast('gen', eastF.x - 3, eastF.z + 3, 0); gen.look = 'me';
  if (S.tags.quilt === 'sol' || S.tags.quilt === 'half') for (const p of sols) if (p.m.userData.quilt && Math.random() < (S.tags.quilt === 'sol' ? 0.8 : 0.45)) p.m.userData.quilt.visible = true;

  ch.start = () => { say('눈이 그치지 않는다 — 동쪽 성벽으로', 'w0', 3); cmd('내관', '전하, 동쪽 성벽 군사들이 많이 떨고 있다 합니다.', 3.6); };

  ch.assist = (lv) => {
    if (lv === 1) { cmd('내관', !st.met ? '전하, 저기 떨고 있는 군사가…' : st.carry ? '전하, 꺼져 가는 불로!' : '전하, 땔감 더미에서 한 단씩 드셔야 합니다.', 3); return; }
    if (!st.met) { mak.tx = S.px + 1.2; mak.tz = S.pz + 1; say('막동이가 비틀거리며 다가온다', 'as1', 2.6); talkMak(); } };
  function talkMak() { st.met = true; S.frozen = true; ppl.talk(mak, '전하…! 저, 저는 괜찮습니다.', 3); later(3.2, () => ppl.talk(mak, '그런데… 우리가 이길 수 있습니까?', 3.2)); later(3.4, () => say('발이 얼어 제대로 서지 못한다 — 이름은 막동이, 열일곱 살', 'mk1', 3)); later(6.8, card5); }
  function card5() { const houseN = 2;
    choose('막동이의 언 발 — 오늘 밤을 어떻게 버틸까?', [
      { ic: '🧥', t: '임금의 옷과 이불을 내준다', s: '내 솜옷부터 막동이에게', gain: '군사들 기운 +10 · 막동이가 동쪽 불을 맡는다 · 한 번에 두 단', loss: '대신들이 「체통이 아닙니다」', fn: () => pick5('robe') },
      { ic: '🏚', t: '빈 집을 헐어 땔감으로', s: `민가 골목의 빈 집 ${houseN}채`, gain: '땔감 +30 · 골목에 땔감 더미가 하나 더', loss: '백성 마음 -10 · 그 집 사람들이 갈 곳을 잃는다', fn: () => pick5('house') },
      { ic: '✋', t: '참으라고 한다', s: '아무것도 내주지 않는다', gain: '잃는 것이 없다', loss: '오늘 밤 누군가 언다 · 군사들 기운 -6', fn: () => pick5('endure') }], `땔감 ${Math.round(S.v.wood)} — 한 단에 ${PER}씩, 남은 단 ${Math.floor(S.v.wood / PER)}`); }
  function pick5(k) { S.tags.d5 = k; c.meet('fire'); st.chose = true; S.frozen = false;
    if (k === 'robe') { val('mor', 10, '임금의 옷'); val('voice', 3, '군사들이 임금을 믿는다'); if (mak.m.userData.quilt) mak.m.userData.quilt.visible = true; mak.pose = 'stand'; ppl.talk(mak, '전하의 옷을…! 제가 땔감을 같이 나르겠습니다!', 3.4); cmd('대신들', '전하, 체통이 아닙니다…!', 2.6); }
    if (k === 'house') { val('wood', 30, '빈 집을 헐었다'); val('folk', -10, '집을 잃었다'); const near = HOUSES.map((h, i) => [i, Math.hypot(h[0] - P.alley.x, h[1] - P.alley.z)]).sort((a, b) => a[1] - b[1]).slice(0, 2); for (const [i] of near) fort.ruin(i); const h0 = HOUSES[near[0][0]]; wood2 = [h0[0] - 5, h0[1] + 3]; pad('wood2', wood2[0], wood2[1], 0xffcf4d, 2.4); c.makeFire(wood2[0] + 2, wood2[1] + 2, { s: 0.4, light: false }).level = 0.4; mak.pose = 'shiver'; say('골목의 빈 집 두 채를 헐었다 — 그 앞에 땔감 더미가 생겼다', 'h1', 3.2); }
    if (k === 'endure') { val('mor', -6, '참으라고 했다'); ppl.talk(mak, '…네, 참겠습니다.', 3); }
    later(2.4, () => { st.ph = 'fires'; st.nightT = 0; document.getElementById('gauge').style.display = 'block'; cmd('장수', '네 쪽 불이 꺼져 갑니다! 땔감을 날라야 합니다!', 3.4); S.tension = 0.3; }); }

  const near = (k, r) => pads[k] && Math.hypot(S.px - pads[k].x, S.pz - pads[k].z) < (r || pads[k].r + 0.6);
  const helper = () => S.tags.d5 === 'robe';
  ch.tasks = () => {
    const L = [
      { id: 'meet', t: '동쪽 성벽에서 군사를 만난다', req: true, done: () => st.met, at: () => !st.met ? meet : null, how: '노란 고리에 가만히 서기', tag: '🧍 떨고 있는 군사' },
      { id: 'night', t: '새벽까지 화톳불을 지킨다', req: true, done: () => st.dawn, at: () => st.ph === 'fires' ? (st.carry > 0 ? lowFire() : [lowF().wx, lowF().wz]) : null,
        how: () => st.carry > 0 ? `🪵 ${st.carry}단을 들었다 — 꺼져 가는 불로(주황 고리)` : S.v.wood < PER ? '땔감이 떨어졌다 — 남은 불을 지켜보자' : `${lowF().name} 불 곁 땔감 단(노란 고리)에서 한 단 들기`, tag: () => st.carry > 0 ? `🔥 ${lowF().name} 불` : `🪵 ${lowF().name} 땔감`, wait: st.ph !== 'fires' }];
    return L; };
  function lowF() { let b = null, bv = 9; for (const f of F) { if (f.fire.level <= 0 && S.v.wood < PER * 2) continue; const v = f.fire.level + (helper() && f.k === 'e' ? 0.45 : 0) + Math.hypot(S.px - f.x, S.pz - f.z) / 400; if (v < bv) { b = f; bv = v; } } return b || F[0]; }
  function lowFire() { const f = lowF(); return [pads['f_' + f.k].x, pads['f_' + f.k].z]; }
  ch.job = () => {
    if (!st.met && near('meet', 2.6)) return { key: 'meet', label: '🧍 다가가 말을 건다', need: 0.6, fn: talkMak };
    if (st.ph !== 'fires') return null;
    const cap = helper() ? 2 : 1;
    if (st.carry < cap && (near('wood', 3) || (wood2 && near('wood2', 3)) || F.some((f) => near('w_' + f.k, 2.8)))) { if (S.v.wood < PER) { say('땔감이 떨어졌다…', 'nowood', 2.4); return null; } return { key: 'take', label: '🪵 땔감 한 단을 든다', need: 0.7, fn: () => { const n = Math.min(cap - st.carry, Math.floor(S.v.wood / PER)); st.carry += n; val('wood', -PER * n, '화톳불', true); SFX.wood(); if (n > 1) say('막동이가 한 단을 더 들었다', 'mk2', 2); } }; }
    if (st.carry > 0) for (const f of F) if (near('f_' + f.k, 3)) return { key: 'feed' + f.k, label: `🔥 ${f.name} 불에 넣는다`, need: 0.7, fn: () => { st.carry--; f.fire.level = Math.min(1, f.fire.level + ADD); SFX.fire(); const p = sols.find((s) => s.side === f.k); if (p) ppl.talk(p, f.fire.level > 0.6 ? '불이 살았다!' : '조금만 더…', 2); } };
    return null; };
  ch.update = (dt) => {
    nae.tx = S.px + 1.4; nae.tz = S.pz + 1.4; lamp.position.set(nae.x, H(nae.x, nae.z) + 2.6, nae.z);
    if (helper() && st.chose) { if (st.ph === 'fires') { mak.tx = eastF.wx; mak.tz = eastF.wz; st.makT = (st.makT || 0) - dt;
        if (eastF.fire.level < 0.3 && st.makT <= 0 && S.v.wood >= PER && Math.hypot(mak.x - eastF.wx, mak.z - eastF.wz) < 3) { st.makT = 9; val('wood', -PER, '막동이가 불을 지폈다', true); eastF.fire.level = Math.min(1, eastF.fire.level + ADD); SFX.fire(); ppl.talk(mak, '동쪽 불은 제가 지킵니다!', 2.2); } }
      else { mak.tx = S.px - 1.6; mak.tz = S.pz + 1.2; } }
    if (st.ph === 'fires') { st.nightT += dt; const gust = 1 + 0.45 * Math.max(0, Math.sin(st.nightT * 0.11));
      for (const f of F) { f.fire.level = Math.max(0, f.fire.level - dt / BURN * gust); if (f.fire.level <= 0) { st.outT[f.k] += dt; if (st.outT[f.k] > 2 && Math.floor(st.outT[f.k] / 6) !== Math.floor((st.outT[f.k] - dt) / 6)) { val('mor', { [f.k]: -1.5 }, '불이 꺼졌다', true); } } }
      for (const p of sols) { const f = F.find((q) => q.k === p.side); p.pose = f.fire.level > 0.25 ? 'stand' : 'shiver'; }
      const left = Math.max(0, NIGHT - st.nightT), g = document.getElementById('gauge'), lit = F.filter((f) => f.fire.level > 0).length;
      g.querySelector('.lt').textContent = `🌙 새벽까지 ${Math.ceil(left)}초 · 타는 불 ${lit}/4`; g.querySelector('i').style.width = (1 - left / NIGHT) * 100 + '%'; g.querySelector('.fl').textContent = `🪵 남은 땔감 ${Math.floor(S.v.wood / PER)}단${st.carry ? ` · 들고 있는 것 ${st.carry}단` : ''}`; g.className = 'gauge' + (lit <= 2 ? ' hot' : '');
      S.tension = Math.max(0, Math.min(1, (4 - lit) / 3 * 0.8));
      if (left <= 0) dawn(); }
    pads.meet.m.visible = !st.met; for (const f of F) { pads['w_' + f.k].m.visible = st.ph === 'fires' && !st.carry && S.v.wood >= PER && f === lowF(); if (f.stack) f.stack.visible = S.v.wood >= PER; } pads.wood.m.visible = st.ph === 'fires' && st.carry < (helper() ? 2 : 1) && S.v.wood >= PER; if (pads.wood2) pads.wood2.m.visible = pads.wood.m.visible;
    for (const f of F) pads['f_' + f.k].m.visible = st.ph === 'fires' && st.carry > 0;
  };
  ch.tags = (put) => {
    if (!st.met) put(mak.x, H(mak.x, mak.z) + 2.6, mak.z, '🧍 발이 언 군사');
    if (st.ph === 'fires') for (const f of F) { const L = f.fire.level, bars = '▮'.repeat(Math.ceil(L * 5)) + '▯'.repeat(5 - Math.ceil(L * 5)); put(f.x, H(f.x, f.z) + 4, f.z, `🔥 ${f.name} ${L <= 0 ? '— 꺼졌다' : bars}`, L <= 0 ? 'hot' : L < 0.3 ? 'hot' : 'good'); }
    if (st.carry > 0) put(S.px, H(S.px, S.pz) + 3.4, S.pz, `🪵 ×${st.carry}`);
  };
  ch.mini = (g, k, X, Z) => { for (const f of F) { const L = f.fire.level; g.fillStyle = L <= 0 ? '#555' : L < 0.3 ? '#e04a2a' : '#f0a030'; g.beginPath(); g.arc(X(f.x), Z(f.z), 4 + L * 4, 0, 6.28); g.fill(); } g.fillStyle = '#8a6440'; g.fillRect(X(WP[0]) - 4, Z(WP[1]) - 4, 8, 8); if (wood2) g.fillRect(X(wood2[0]) - 4, Z(wood2[1]) - 4, 8, 8); };
  ch.F = F; ch.lowF = lowF; ch.WP = WP; ch.wood2 = () => wood2; ch.PER = PER;
  /* 채우기 3: 불마다 작은 시계(땔감을 넣으면 다시 찬다) — 꺼지면 그 쪽 군사들이 언다 */
  const gustK = () => 1 + 0.45 * Math.max(0, Math.sin(st.nightT * 0.11));
  for (const f of F) c.clock({ id: 'fire_' + f.k, total: BURN, refill: true, left: () => st.ph === 'fires' ? f.fire.level * BURN / gustK() : null, ok: () => f.fire.level > 0, label: `🔥 ${f.name} 불`,
    miss: `${f.name} 불 — 그 쪽 군사들이 언다(기운 −)`, who: '장수', hurry: `${f.name} 불이 꺼져 갑니다!`, relief: `${f.name} 군사 「불이 살았다!」`, after: '꺼진 불은 땔감 한 단으로 다시 살릴 수 있다.' });
  ch.timeK = () => st.ph === 'fires' ? Math.max(0, 1 - st.nightT / NIGHT) : 1;

  function dawn() { st.dawn = true; st.ph = 'dawn'; S.tension = 0; document.getElementById('gauge').style.display = 'none'; SFX.gong();
    const left = F.filter((f) => f.fire.level > 0), out = F.filter((f) => st.outT[f.k] > 20);
    for (const f of F) { f.frost = Math.round(st.outT[f.k] / 7); }
    S.tags.fireLeft = left.length; S.tags.fireOut = out.map((f) => f.k); S.tags.frost = Object.fromEntries(F.map((f) => [f.k, f.frost]));
    c.setLight({ sun: [0xffd0a0, 1.2], hemi: [0xb8c4dc, 1.1, 0x6a7080], fog: [0xb0b8c8, 60, 360], sky: [0x6a80a8, 0xf0d0b8, 0xffc890, [-0.9, 0.08, 0.2], 0.7], exp: 1.1, snow: [0.15, 0.3] });
    say('새벽이 왔다', 'dawn', 2.6); later(3, finish); }
  function finish() {
    const V = S.v, out = F.filter((f) => st.outT[f.k] > 20), left = S.tags.fireLeft, totalFrost = F.reduce((a, f) => a + f.frost, 0);
    const morning = out.length ? `「${out.map((f) => f.name).join(' · ')} 성벽의 불이 꺼졌다. 군사 ${totalFrost || 1}이 동상에 걸렸다.」` : '「네 쪽 불이 다 새벽까지 탔다. 군사들이 전하의 이름을 불렀다.」';
    const head = left >= 4 && !out.length ? '네 쪽 불이 다 탔다' : left >= 3 ? '불 셋이 새벽을 맞았다' : left >= 2 ? '둘을 살리고 둘을 버렸다' : '긴 밤이었다';
    const d5n = { robe: '임금의 옷과 이불을 군사들에게 내주었다', house: '빈 집 두 채를 헐어 땔감으로 썼다', endure: '참으라고 했다' }[S.tags.d5];
    endChapter({ head, v0, t0, marks: [{ t: `새벽까지 탄 불 ${left}/4`, ok: left >= 3 }, { t: `동상 ${totalFrost}`, ok: totalFrost <= 3 }, { t: d5n.split(' ')[0] === '참으라고' ? '참으라고 했다' : d5n.slice(0, 12), ok: S.tags.d5 !== 'endure' }],
      lines: [`막동이를 만났다 — ${d5n}.`, `땔감 더미에서 단을 들고 뛰었다. 화톳불 넷 가운데 ${left}개가 새벽까지 탔다.${out.length ? ` ${out.map((f) => f.name).join(' · ')} 불은 오래 꺼져 있었다.` : ''}`, S.tags.cotton ? '첫날 들인 땔감 수레 덕에 단이 넉넉했다.' : '첫날 땔감 수레를 버린 값이 오늘 밤 돌아왔다 — 단이 모자랐다.'],
      quotes: [['막동이', S.tags.d5 === 'robe' ? '전하의 옷을 입고 밤새 불을 지켰습니다!' : out.some((f) => f.k === 'e') ? '…발가락이 아파요.' : '불 곁이라 견딜 만했습니다.'], ['장수', out.length ? `${out.map((f) => f.name).join(' · ')} 쪽 군사들이 많이 얼었습니다.` : '네 쪽 군사들이 다 버텼습니다.'],
        ...(S.tags.d5 === 'robe' ? [['김상헌', '전하, 체통이 아니옵니다. …허나 군사들 눈빛이 달라졌습니다.']] : []), ...(S.tags.d5 === 'house' ? [['분이 어머니', '옆집이 헐렸습니다… 그 집 사람들은 어디서 자나요.']] : []), ['최명길', '이 겨울이 길어지면 땔감보다 쌀이 먼저 떨어질 것입니다.']],
      morning, pass: [`🔥 화톳불 — ${out.length ? out.map((f) => f.name).join(' · ') + ' 쪽이 꺼졌다 · 병사 판 닷새째, 막동이의 동쪽 불이 ' + (out.some((f) => f.k === 'e') ? '버려지는 쪽이다' : '지켜진 쪽이다') : '넷 다 지켰다'}`, `🏚 ${S.tags.d5 === 'house' ? '헐린 집 — 백성 판 닷새째에 헐리는 집이 분이네 옆집이다' : '헐린 집 없음'}`],
      hist: '<b>진짜 역사는</b> — 남한산성 안에서는 땔감이 모자라고 추위가 심해 사람들이 견디기 어려웠다(사회 5-2 지도서: 「식량과 땔감, 무기 등이 부족한 상황」).<br><small>막동이 · 화톳불 넷 · 임금이 옷을 내주는 장면의 세부 · 빈 집을 허는 선택은 놀이로 꾸민 것이다.</small>' });
  }
  ch.dispose = () => { scene.remove(pileLight); scene.remove(lamp); const g = document.getElementById('gauge'); if (g) g.style.display = 'none'; S.frozen = false; };
  return ch;
}
