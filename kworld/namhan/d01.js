/* 남한산성 · 첫날 밤 「성문이 닫히다」(설계 v1 이야기 첫째 장 · 큰판셋 C-5 「1 · 수레 셋 가운데 둘」)
   눈보라 치는 밤, 남문 아래 산길. 앞서 간 전령: 「길이 막혔습니다」 → 수레 셋 가운데 둘(열셋을 세는 카드) → 수레를 이끌고 남문까지(뒤에서 횃불 줄이 다가온다 ·
   임금이 곁에 있어야 수레꾼이 힘을 낸다 · 눈에 빠진 수레를 민다 · 길가에 쓰러진 식구 — 분이네) → 성문이 닫힌다(문짝에 화살) → 성벽에 올라 내려다본다(횃불 하나, 둘, 열, 백…) → 행궁.
   넘기는 값: carts(들인 수레) · lostCart · cotton · powder · famHelped · 쌀 · 땔감 · 백성. 한 줄 가운데 슬래시 두 개 주석 금지. */
export default function d01(c) {
  const { S, THREE, scene, say, cmd, val, pad, pads, ppl, choose, SFX, GATES, ROAD, path, PLACES, glow, torchField, setGates, fort, later, endChapter, ART, art, H, WALL_H, ryOut, me } = c;
  const G = GATES.S, road = path(ROAD), sGate = road.sOf(G.x, G.z)[0], L = road.L;
  const v0 = JSON.parse(JSON.stringify(S.v)), t0 = JSON.parse(JSON.stringify(S.tags));
  const side = (s, k) => { const [x, z, ry] = road.at(s); return [x + Math.cos(ry) * k, z - Math.sin(ry) * k, ry]; };
  const ch = { title: '성문이 닫히다', place: '남문 아래 산길', when: '첫날 밤 · 눈보라', goal: '수레를 이끌고 남문 안으로 — 뒤에서 횃불이 다가온다', len: 1, idle: '', miniR: [G.x - 90, G.z - 40, G.x + 110, G.z + 170], region: [G.x - 60, G.z - 30, G.x + 100, G.z + 150] };
  const st = { ph: 'intro', heard: false, chosen: false, inside: false, looked: false, arrived: false, stuck: false, freed: false, sT: -60, pause: 0, closeT: -1, wallT: -1, famHelped: false };
  const CART_N = { rice: '쌀 수레', wood: '땔감 · 솜옷 수레', powder: '화약 수레' }, CART_A = { rice: 'nh_cart_rice', wood: 'nh_cart_wood', powder: 'nh_cart_powder' }, CART_C = { rice: 0xd8c08a, wood: 0x9a7048, powder: 0x6a5a4a };
  ch.st = st;
  const S0 = 26, CARTS_S = 58, FAM_S = 128, STUCK_S = 150;
  const [sx, sz, sry] = road.at(S0); S.px = sx; S.pz = sz; S.pdir2 = sry; ch.yaw = sry + Math.PI;

  /* ───── 빛: 눈보라 밤 ───── */
  c.setLight({ sun: [0x8a9ac8, 0.42], hemi: [0x56607a, 0.75, 0x2a3040], fog: [0x2c3446, 36, 230], sky: [0x101828, 0x34405a, 0x6a7898, [-0.2, 0.3, 0.6], 0.2], clouds: [0x4a5468, 0.6], exp: 1.25, snow: [1, 1.1] });
  const lamp = new THREE.PointLight(0xffc070, 26, 30, 1.3); scene.add(lamp);
  c.makeFire(G.ox + 4, G.oz + 2, { s: 0.7 }); c.makeFire(G.ix - 3, G.iz - 1, { s: 0.7 });
  setGates({ S: true });

  /* ───── 사람 ───── */
  const nae = ppl.cast('nae', sx - 2, sz + 2, sry, { lantern: true }); nae.speed = 5.2; nae.quiet = true;
  const runner = ppl.cast('run', ...road.at(96).slice(0, 2), sry + Math.PI); runner.speed = 6.4; runner.m.visible = false;
  const gen = ppl.cast('gen', G.ix + 2, G.iz - 2, 0); gen.look = 'me';
  const sols = [[-3, 3], [3, 4], [-4, -3], [4, -2]].map(([dx, dz]) => { const p = ppl.cast('sol', G.ix + dx, G.iz + dz - 4, 0, { torch: true }); p.look = 'me'; return p; });
  const kim = ppl.cast('kim', PLACES.palace.x - 3, PLACES.palace.z + 17, 0); kim.look = 'me';
  const choi = ppl.cast('choi', PLACES.palace.x + 3, PLACES.palace.z + 17, 0); choi.look = 'me';
  const fam = [['bmom', 0, 0], ['buni', 1.1, 0.6], ['bbro', 0.6, 1.2]].map(([k, dx, dz]) => { const [x, z] = side(FAM_S, 5.5); const p = ppl.cast(k, x + dx, z + dz, sry + Math.PI); p.pose = k === 'bmom' ? 'kneel' : 'shiver'; p.quiet = true; p.speed = 4.4; return p; });
  const famPad = side(FAM_S, 5.5);

  /* ───── 수레 셋(길가) ───── */
  const carts = ['rice', 'wood', 'powder'].map((k, i) => { const [x, z, ry] = side(CARTS_S - i * 7, -4.2), g = new THREE.Group();
    const m = ART[CART_A[k]] ? art(CART_A[k]) : (() => { const b = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.2, 3), new THREE.MeshStandardMaterial({ color: CART_C[k] })); b.position.y = 0.9; return b; })(); g.add(m); scene.add(g);
    const carter = ppl.cast('carter', x, z, ry); carter.quiet = true; carter.speed = 6;
    return { k, i, g, carter, s: CARTS_S - i * 7, x, z, ry, on: false, lost: false, inside: false }; });
  for (const q of carts) { q.g.position.set(q.x, H(q.x, q.z), q.z); q.g.rotation.y = q.ry; }
  let convoy = [];
  function placeCart(q) { const [x, z, ry] = road.at(q.s); q.x = x; q.z = z; q.g.position.set(x, H(x, z), z); q.g.rotation.y = ry; q.g.rotation.x = 0; const [fx, fz] = road.at(q.s + 2.6); q.carter.x = q.carter.tx = fx; q.carter.z = q.carter.tz = fz; q.carter.ry = ry; }

  /* ───── 횃불 줄(적) · 산 아래 불빛 ───── */
  const NT = 46, chase = torchField(scene, Array.from({ length: NT }, () => [0, 0]), { size: 2.6 });
  const far = (() => { const spots = []; for (let i = 0; i < 420; i++) { const a = Math.PI / 2 + (Math.random() - 0.5) * 2.4, rr = c.R(a) + 60 + Math.random() * 150; spots.push([c.C[0] + Math.cos(a) * rr, c.C[1] + Math.sin(a) * rr]); } spots.sort(() => Math.random() - 0.5); return torchField(scene, spots, { size: 3.4 }); })();
  const jitter = Array.from({ length: NT }, () => [(Math.random() - 0.5) * 9, -Math.random() * 26]);
  function placeTorches() { for (let i = 0; i < NT; i++) { const s = st.sT + jitter[i][1], [x, z, ry] = road.at(Math.max(0, s)); chase.move(i, x + Math.cos(ry) * jitter[i][0], z - Math.sin(ry) * jitter[i][0]); } }
  chase.show(0); far.show(0);
  const arrow = new THREE.Group(); arrow.name = 'nh_arrow_stuck'; if (ART.nh_arrow) arrow.add(art('nh_arrow')); else { const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 5), new THREE.MeshStandardMaterial({ color: 0x6a4a30 })); sh.rotation.x = Math.PI / 2; arrow.add(sh); const fe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.2), new THREE.MeshStandardMaterial({ color: 0xe8e2d4 })); fe.position.z = 0.42; arrow.add(fe); } arrow.visible = false; scene.add(arrow);

  /* ───── 고리 ───── */
  pad('msg', 0, 0); pad('carts', ...side(CARTS_S - 7, -2).slice(0, 2), 0xffcf4d, 2.4); pad('push', 0, 0, 0xff9a4d, 2); pad('fam', famPad[0], famPad[1], 0x8ad0ff, 2); pad('wall', G.ix, G.iz, 0xffcf4d, 2); pad('palace', PLACES.palace.x, PLACES.palace.z + 19, 0xffcf4d, 2.4);
  const near = (k, r) => pads[k] && Math.hypot(S.px - pads[k].x, S.pz - pads[k].z) < (r || pads[k].r);
  const sMe = () => road.sOf(S.px, S.pz)[0];
  const lastS = () => convoy.length ? Math.min(...convoy.map((q) => q.s)) : sMe();

  ch.start = () => {
    st.ph = 'intro'; S.frozen = true;
    cmd('내관', '전하, 강화도로 가는 길입니다. 조금만 더 가시면…', 4.2);
    later(4.6, () => { runner.m.visible = true; const [x, z] = road.at(S0 + 7); runner.tx = x; runner.tz = z; SFX.hoof(); say('누군가 산길을 뛰어 내려온다', 'run0', 2.6); });
    later(6.2, () => { S.frozen = false; st.ph = 'msg'; const [x, z] = road.at(S0 + 7); pads.msg.x = x; pads.msg.z = z; pad('msg', x, z, 0xffcf4d, 2); });
  };
  ch.cine = () => {
    if (st.ph === 'intro') { const [x, z, ry] = road.at(S0 - 10); return { pos: [x + Math.cos(ry) * 7, H(x, z) + 4, z - Math.sin(ry) * 7], look: [S.px, H(S.px, S.pz) + 2.5, S.pz] }; }
    if (st.closeT >= 0 && st.closeT < 5.2) return { pos: [G.ix + (G.ix - G.x) * 0.9, H(G.ix, G.iz) + 3.4, G.iz + (G.iz - G.z) * 0.9], look: [G.x, H(G.x, G.z) + 2.4, G.z], fov: 46 };
    if (st.wallT >= 0 && !S.scoping) { const ox = Math.cos(G.ang), oz = Math.sin(G.ang), y = H(G.x, G.z) + WALL_H + 2; return { pos: [G.x - ox * 6, y + 3, G.z - oz * 6], look: [G.x + ox * 40, y - 12, G.z + oz * 40], fov: 52 }; }
    return null; };
  ch.eye = () => st.wallT >= 0 ? [G.x + Math.cos(G.ang) * 1.2, H(G.x, G.z) + WALL_H + 3.6, G.z + Math.sin(G.ang) * 1.2] : null;
  ch.scopeYaw = () => Math.atan2(Math.cos(G.ang), Math.sin(G.ang));
  ch.scopeHint = '← → 로 산 아래를 둘러보기';
  ch.hideMe = false;

  function heard() { st.heard = true; runner.look = 'me'; SFX.drum(0.5);
    cmd('전령', '길이 막혔습니다! 적이 벌써 강화도 길을 앞질렀습니다!', 3.8);
    later(4, () => cmd('내관', '갈 곳은 하나 — 남한산성입니다. 뒤에 횃불이…!', 3.4));
    later(4.4, () => { st.sT = S0 - 120; chase.show(NT * 0.4); SFX.horn(); });
    later(7.6, () => { st.ph = 'carts'; runner.tx = G.ox; runner.tz = G.oz; say('길가에 수레 셋 — 노란 고리로', 'cart0', 2.6); }); }
  function pickCarts() {
    const mk = (a, b, ic, t, gain, loss) => ({ ic, t, gain, loss, fn: () => go([a, b]) });
    choose('수레가 셋인데 — 둘만 끌고 들어갈 수 있다', [
      mk('rice', 'wood', '🍚🔥', '쌀 · 땔감과 솜옷', '버틸 날 · 추운 밤을 버틴다', '화약 — 성벽에서 싸울 힘'),
      mk('rice', 'powder', '🍚💥', '쌀 · 화약', '버틸 날 · 싸울 힘', '땔감과 솜옷 — 추운 밤'),
      mk('wood', 'powder', '🔥💥', '땔감과 솜옷 · 화약', '추운 밤 · 싸울 힘', '쌀 — 버틸 날이 준다')], '뒤에서 횃불이 다가온다 — 열셋을 세기 전에!', { timer: 13, miss: '수레를 못 고르면 쌀 수레 하나만 남는다', relief: '수레꾼 「예이! 끌어라!」', onTimeout: () => { say('말을 정하지 못했다 — 수레꾼들이 흩어지고, 쌀 수레 하나만 남았다', 'tmo', 3.6); SFX.bad(); go(['rice']); } });
  }
  function go(list) { st.chosen = true; st.ph = 'haul'; S.tags.choseCarts = list.slice(); c.meet('carts');
    convoy = list.map((k) => carts.find((q) => q.k === k)); convoy.forEach((q, i) => { q.on = true; q.s = sMe() - 6 - i * 7; placeCart(q); });
    for (const q of carts) if (!q.on) { q.carter.tx = q.carter.x + 30; q.carter.tz = q.carter.z + 20; q.carter.speed = 4; }
    st.sT = Math.min(st.sT, lastS() - 76); chase.show(NT); S.tension = 0.4; cmd('나', list.length > 1 ? '수레를 끌어라! 남문까지 쉬지 말고!' : '쌀 수레만이라도 — 가자!', 3);
    const g = document.getElementById('gauge'); g.style.display = 'block'; }
  function loseLast() { const q = convoy[convoy.length - 1]; if (!q) return; q.on = false; q.lost = true; convoy.pop(); S.tags.lostCart = q.k; q.carter.tx = q.carter.x + 14; q.carter.tz = q.carter.z - 18; q.g.rotation.z = 0.25;
    SFX.bad(); cmd('수레꾼', `${CART_N[q.k]}를 버렸습니다! 횃불이 코앞이라…`, 3.4); st.pause = 7; }

  ch.tasks = () => [
    { id: 'msg', t: '앞서 간 군사의 말을 듣는다', req: true, done: () => st.heard, at: () => st.ph === 'msg' ? [pads.msg.x, pads.msg.z] : null, how: '노란 고리에 가만히 서기', tag: '📯 전령', wait: st.ph === 'intro' },
    { id: 'carts', t: '수레 셋 가운데 둘을 고른다', req: true, done: () => st.chosen, at: () => st.ph === 'carts' ? [pads.carts.x, pads.carts.z] : null, how: '고리에 서면 카드 — 열셋을 세기 전에 고른다', tag: '🛒 수레 셋', wait: !st.heard },
    ...(st.stuck || st.freed ? [{ id: 'push', t: '눈에 빠진 수레를 민다', req: true, done: () => st.freed, at: () => st.stuck && !st.freed ? [pads.push.x, pads.push.z] : null, how: '수레 곁 고리에 가만히 서기 — 뒤에서 횃불이 온다!', tag: '❄ 눈에 빠졌다', can: () => st.stuck }] : []),
    { id: 'haul', t: '수레를 이끌고 남문까지', req: true, done: () => st.inside, at: () => st.ph === 'haul' ? [G.ix, G.iz] : null, how: () => '수레 곁에서 걸으면 수레꾼이 힘을 낸다 · 너무 앞서면 수레가 처진다', tag: '🚪 남문', n: () => [convoy.length, S.tags.choseCarts ? S.tags.choseCarts.length : 2], wait: !st.chosen },
    { id: 'fam', t: '길가에 쓰러진 식구를 일으킨다', req: false, done: () => st.famHelped, gone: () => !st.famHelped && (st.inside || sMe() > FAM_S + 40), at: () => st.ph === 'haul' ? [famPad[0], famPad[1]] : null, how: '파란 고리에 가만히 서기 — 수레가 조금 처진다', tag: '👪 쓰러진 식구', can: () => st.ph === 'haul' },
    { id: 'wall', t: '성벽에 올라 성 밖을 내려다본다', req: true, done: () => st.looked, at: () => st.inside && st.closeT > 5.2 ? [G.ix, G.iz] : null, how: () => st.wallT >= 0 ? '<kbd>Space</kbd> 꾹 — 산 아래를 본다' : '문 안쪽 고리에 가만히 서기', tag: '🏯 성벽 위로', wait: !st.inside },
    { id: 'palace', t: '행궁으로 간다', req: true, done: () => st.arrived, at: () => st.looked && st.wallT < 0 ? [pads.palace.x, pads.palace.z] : null, how: '두 신하가 기다린다', tag: '🏛 행궁', wait: !st.looked || st.wallT >= 0 }];

  ch.job = () => {
    if (st.ph === 'msg' && near('msg', 2.4) && !st.heard) return { key: 'msg', label: '📯 전령의 말을 듣는다', need: 0.5, fn: heard };
    if (st.ph === 'carts' && near('carts', 3) && !st.chosen && !c.choosing()) return { key: 'carts', label: '🛒 수레를 고른다', need: 0.4, fn: pickCarts };
    if (st.stuck && !st.freed && near('push', 2.6)) return { key: 'push', label: '❄ 수레를 민다 — 영차!', need: 2.2, fn: () => { st.freed = true; st.stuck = false; SFX.wood(); say('수레가 눈에서 빠져나왔다!', 'pushok', 2); } };
    if (st.ph === 'haul' && !st.famHelped && near('fam', 2.4)) return { key: 'fam', label: '👪 일으켜 세운다', need: 1.6, fn: () => { st.famHelped = true; S.tags.famHelped = 1; val('folk', 6, '쓰러진 식구를 데려왔다'); for (const p of fam) { p.pose = 'stand'; } ppl.talk(fam[0], '고맙습니다… 이 은혜를…', 3); ppl.talk(fam[1], '엄마, 일어나! 성에 간대!', 3); } };
    if (st.inside && st.closeT > 5.2 && !st.looked && st.wallT < 0 && near('wall', 2.4)) return { key: 'wall', label: '🏯 성벽에 오른다', need: 1, fn: () => { st.wallT = 0; S.frozen = true; S.px = G.ix; S.pz = G.iz; far.show(6); say('<kbd>Space</kbd> 꾹 — 산 아래를 내려다본다', 'wall1', 3.4); } };
    if (st.looked && st.wallT < 0 && near('palace', 3) && !st.arrived) return { key: 'pal', label: '🏛 행궁에 든다', need: 0.6, fn: arrive };
    return null; };

  /* 내려다보기: 불빛이 하나, 둘, 열, 백… */
  c.addTarget({ x: G.x + Math.cos(G.ang) * 70, y: H(G.x, G.z) - 20, z: G.z + Math.sin(G.ang) * 70, need: 2.2, wide: 0.6, range: 400, off: () => st.wallT < 0,
    label: () => `🔥 횃불 ${st.count < 10 ? '하나, 둘…' : st.count < 100 ? '열, 스물…' : '백…'}`, line: () => '산 아래가 온통 불빛이다 — 적이 성을 둘러싼다', onSeen: () => { st.looked = true; c.meet('camp'); val('siege', 1, '적이 성을 둘러쌌다'); cmd('장수', '전하… 산 아래가 다 적입니다.', 3.4); later(4.2, () => { st.wallT = -1; S.frozen = false; c.setScope(false); say('행궁으로 가자 — 두 신하가 기다린다', 'pal0', 2.6); }); } });
  st.count = 0;

  /* 가만히 있으면: 첫째는 내관의 한마디, 둘째는 곁의 사람들이 대신(값은 덜 좋게) */
  ch.assist = (lv) => {
    if (lv === 1) { const h = { msg: '전하, 저 군사의 말을 들어 보시지요.', carts: '전하, 수레를 정하셔야 합니다!', haul: '전하, 서두르셔야 합니다 — 횃불이 옵니다!', in: '전하, 성벽에 올라 보시지요.' }[st.ph] || (st.looked && !st.arrived ? '전하, 행궁으로 드시지요.' : ''); if (h) cmd('내관', h, 3); return; }
    if (st.ph === 'msg' && !st.heard) { runner.tx = S.px + 1; runner.tz = S.pz + 1; heard(); return; }
    if (st.ph === 'carts' && !st.chosen) { say('수레꾼들이 제멋대로 쌀 수레 하나만 끌고 따라온다', 'as1', 3); go(['rice']); return; }
    if (st.stuck && !st.freed) { st.freed = true; st.stuck = false; say('수레꾼들이 겨우 수레를 빼냈다', 'as2', 2.4); return; }
    if (st.ph === 'haul') { st.auto = true; say('내관이 전하를 모시고 산길을 오른다', 'as3', 3); return; }
    if (st.inside && !st.looked && st.wallT < 0) { st.looked = true; val('siege', 1, '적이 성을 둘러쌌다'); cmd('장수', '전하, 산 아래가 다 적의 횃불입니다.', 3.4); return; }
    if (st.looked && !st.arrived) { S.px = pads.palace.x; S.pz = pads.palace.z + 1; arrive(); } };
  function arrive() { st.arrived = true; SFX.gong(); ppl.talk(kim, '전하, 성이 높습니다. 끝까지 지킬 수 있습니다!', 3.4); later(2.6, () => ppl.talk(choi, '쌀과 땔감부터 세어 보아야 합니다.', 3.4)); later(6.4, finish); }

  ch.update = (dt) => {
    const sm = sMe();
    nae.tx = S.px - Math.sin(S.pdir2 || 0) * 2.2 + 1; nae.tz = S.pz - Math.cos(S.pdir2 || 0) * 2.2; if (st.wallT >= 0) { nae.tx = G.ix + 1.5; nae.tz = G.iz + 1.5; }
    lamp.position.set(nae.x, H(nae.x, nae.z) + 2.6, nae.z);
    if (st.ph === 'haul' && st.auto && !st.stuck) { const s1 = Math.min(sm + 3.4 * dt, sGate + 6), [x, z, ry] = road.at(s1); S.px = x; S.pz = z; S.pdir2 = ry; }
    if (st.ph === 'haul') {
      /* 수레: 임금 뒤를 따른다. 임금이 너무 앞서면 처진다 · 눈에 빠지면 멈춘다 */
      const lead = convoy[0]; const k = sm - lastS();
      const kIn = sm >= sGate + 3, sp = kIn ? 3.5 : 7, park = (i) => sGate + 9 - i * 3.5;   /* 임금이 문 안에 들면 수레는 스스로 들어와 선다 */
      convoy.forEach((q, i) => { const goal = kIn ? Math.min(park(i), i ? convoy[i - 1].s - sp : 1e9) : Math.min(sm - 5 - i * 7, i ? convoy[i - 1].s - 7 : 1e9), lagK = k > 26 ? 0.35 : 1, vmax = 4.3 * lagK * (q.s > STUCK_S - 2 && !st.freed && i === 0 ? 0 : 1);
        if (!st.freed && i === 0 && q.s >= STUCK_S - 2 && !st.stuck) { st.stuck = true; const [x, z] = road.at(q.s); pad('push', x, z, 0xff9a4d, 2.4); pads.push.m.visible = true; SFX.bad(); say('수레가 눈에 빠졌다! 가서 밀자', 'stuck', 3); }
        if (q.s < goal) q.s = Math.min(goal, q.s + vmax * dt); q.s = Math.min(q.s, park(i)); placeCart(q); if (st.stuck && !st.freed && i === 0) q.g.rotation.x = 0.08 + Math.sin(S.t * 9) * 0.02; });
      if (k > 26) say('수레가 따라오지 못한다 — 곁에서 이끌자', 'lag', 2.2);
      /* 식구는 맨 뒤 수레 뒤를 따른다 */
      if (st.famHelped) fam.forEach((p, i) => { const [x, z] = road.at(kIn ? sGate + 4 + i * 1.3 : Math.max(lastS() - 5 - i * 1.4, 0)); p.tx = x + (i - 1) * (kIn ? 0.5 : 0.8); p.tz = z; });
      /* 횃불: 다가온다. 맨 뒤 수레에 닿으면 그 수레를 버린다 */
      if (st.pause > 0) st.pause -= dt; else st.sT += (2.4 + Math.min(0.5, S.cht / 300)) * dt;
      placeTorches();
      const gap = lastS() - st.sT, g = document.getElementById('gauge');
      g.querySelector('.lt').textContent = gap < 14 ? `🔥 횃불이 코앞이다! ${Math.max(0, Math.round(gap))} m` : `🔥 횃불까지 ${Math.round(gap)} m`; g.querySelector('i').style.width = Math.max(0, Math.min(1, gap / 70)) * 100 + '%'; g.querySelector('.fl').textContent = '맨 뒤 수레와 횃불 사이 — 0이 되면 그 수레를 버린다'; g.className = 'gauge' + (gap < 18 ? ' hot' : '');
      S.tension = Math.max(0, Math.min(1, 1 - gap / 60));
      if (gap < 4 && convoy.length) loseLast();
      if (st.famHelped && lastS() - st.sT < 3 && !convoy.length) { /* 식구는 임금 곁으로 */ }
      /* 다 들어왔나 */
      const allIn = convoy.every((q, i) => q.s >= park(i) - 0.4) && (!st.famHelped || fam.every((p) => road.sOf(p.x, p.z)[0] >= sGate + 1)) && sm >= sGate + 3;
      if (allIn) { st.inside = true; st.ph = 'close'; st.closeT = 0; S.frozen = true; S.tension = 0; g.style.display = 'none';
        for (const q of convoy) { if (q.k === 'rice') val('rice', 10, '쌀 수레'); if (q.k === 'wood') { val('wood', 35, '땔감 수레'); S.tags.cotton = 1; } if (q.k === 'powder') S.tags.powder = 1; }
        S.tags.carts = convoy.map((q) => q.k); SFX.door(); cmd('장수', '성문을 닫아라!', 2.6); }
    }
    if (st.ph === 'carts' || st.ph === 'msg') { st.sT += 0.6 * dt; placeTorches(); }
    if (st.closeT >= 0 && st.closeT < 6) { st.closeT += dt; const v = Math.max(0, 1 - st.closeT / 2.4); fort.doors.S.set(v); if (v === 0 && !S.gates.S === false) setGates({ S: false });
      if (st.closeT > 2.5 && !arrow.visible) { arrow.visible = true; const ox = Math.cos(G.ang), oz = Math.sin(G.ang); const dS = fort.doors.S, ay = dS && dS.leaves[0] ? dS.leaves[0].hinge.parent.position.y + 2.75 : H(G.x, G.z) + 2.2; /* 문짝 높이에 맞춘다 — 땅 높이로 재면 무지개 돌 속에 묻혔다 */ arrow.position.set(G.x + ox * 0.9 + 0.4, ay, G.z + oz * 0.9); arrow.lookAt(G.x - ox * 5, ay + 0.2, G.z - oz * 5); SFX.thunk(); say('탁! — 닫힌 문짝에 화살이 꽂혔다', 'arrow', 2.6); later(0.6, () => c.reveal('화살에 종이 한 장이 묶여 있다 — 무엇이라 적혔을까…', '「성은 이미 둘러싸였다.」<small style="display:block;font-size:12px;margin-top:4px">장수가 종이를 구겨 쥔다 (꾸민 글)</small>', null, { hold: 2.6 })); }
      if (st.closeT > 5.2 && S.frozen && st.wallT < 0) { S.frozen = false; setGates({ S: false }); st.ph = 'in'; say('성벽에 올라 성 밖을 보자 — 문 안쪽 고리', 'w0', 2.6); }
      st.sT = Math.min(st.sT + dt * 3, sGate - 40); placeTorches(); }
    if (st.wallT >= 0) { st.wallT += dt; if (S.scoping) { st.count = Math.min(420, st.count + dt * 70); far.show(st.count); } }
    /* 고리 보이기 */
    pads.msg.m.visible = st.ph === 'msg'; pads.carts.m.visible = st.ph === 'carts'; pads.fam.m.visible = st.ph === 'haul' && !st.famHelped; pads.push.m.visible = st.stuck && !st.freed;
    pads.wall.m.visible = st.inside && st.closeT > 5.2 && !st.looked && st.wallT < 0; pads.palace.m.visible = st.looked && !st.arrived && st.wallT < 0;
  };
  ch.tags = (put) => {
    if (st.ph === 'haul') { for (const q of convoy) put(q.x, H(q.x, q.z) + 3, q.z, `${q.k === 'rice' ? '🍚' : q.k === 'wood' ? '🔥' : '💥'} ${CART_N[q.k]}`, q === convoy[convoy.length - 1] && lastS() - st.sT < 18 ? 'hot' : 'good');
      const [tx, tz] = road.at(Math.max(0, st.sT)); put(tx, H(tx, tz) + 4, tz, '🔥 적의 횃불', 'hot'); }
    if (st.ph === 'carts') for (const q of carts) put(q.x, H(q.x, q.z) + 3, q.z, `${q.k === 'rice' ? '🍚' : q.k === 'wood' ? '🔥' : '💥'} ${CART_N[q.k]}`);
    if (st.ph === 'haul' && !st.famHelped && Math.hypot(S.px - famPad[0], S.pz - famPad[1]) < 50) put(famPad[0], H(famPad[0], famPad[1]) + 2.6, famPad[1], '👪 눈 속에 주저앉은 식구');
  };
  ch.mini = (g, k, X, Z) => { if (st.ph === 'haul') { g.fillStyle = '#e0501e'; const [x, z] = road.at(Math.max(0, st.sT)); g.beginPath(); g.arc(X(x), Z(z), 6, 0, 6.28); g.fill(); for (const q of convoy) { g.fillStyle = '#e8c070'; g.fillRect(X(q.x) - 3, Z(q.z) - 3, 6, 6); } } };
  ch.road = road; ch.sGate = sGate; ch.sMe = sMe; ch.lastS = lastS; ch.famPad = famPad;
  /* 채우기 3: 횃불이 맨 뒤 수레에 닿기까지 · 남문이 닫히기 전에(간신히) */
  c.clock({ id: 'torch', total: 30, left: () => st.ph === 'haul' && convoy.length ? Math.max(0, lastS() - st.sT - 4) / 2.4 : null, ok: () => st.inside, label: '🔥 횃불이 맨 뒤 수레까지',
    miss: () => `맨 뒤 ${convoy.length ? CART_N[convoy[convoy.length - 1].k] : '수레'}`, who: '수레꾼', hurry: '횃불이 코앞입니다! 수레 곁에서 이끌어 주십시오!', relief: '장수 「다 들어왔다 — 성문을 닫아라!」', after: '그 수레는 산길에 두고, 남은 수레로 남문까지 간다.' });
  ch.timeK = () => st.ph === 'haul' ? Math.max(0, Math.min(1, (lastS() - st.sT) / 70)) : 1;

  function finish() {
    const got = S.tags.carts || [], want = (S.tags.choseCarts || []).length, cartName = { rice: '쌀', wood: '땔감과 솜옷', powder: '화약' };
    const head = got.length >= 2 && st.famHelped ? '모두 성문 안으로' : got.length >= 2 ? '수레 둘을 들였다' : got.length ? '겨우 성문 안으로' : '빈손으로 성문 안으로';
    const lines = [`${got.length ? got.map((k) => cartName[k]).join(' · ') + ' 수레를 끌고' : '수레 없이'} 남문에 들었다.${S.tags.lostCart ? ` ${cartName[S.tags.lostCart]} 수레는 횃불에 쫓겨 산길에 두고 왔다.` : ''}`,
      st.famHelped ? '길가에 쓰러진 한 집 식구(어머니와 두 아이)를 데리고 들어왔다. — 분이네다.' : '길가에 쓰러진 식구는 다른 피란민들 틈에 섞여 늦게 들어왔다.',
      '성벽에서 내려다본 산 아래가 온통 횃불이었다. ⛺ 포위 첫 칸 — 먼지.'];
    const q = [['김상헌', '성이 높고 군사가 있습니다. 끝까지 싸워야 합니다.'], ['최명길', got.includes('rice') ? '쌀 수레가 들어왔으니 한숨 돌렸습니다. 그래도 세어 보아야 합니다.' : '쌀이 모자랍니다… 오래 버티기 어렵습니다.']];
    if (got.includes('powder')) q.push(['장수', '화약이 들어왔으니 성벽을 지킬 수 있습니다.']); if (st.famHelped) q.push(['분이 어머니', '나라님이 우리 같은 사람을 일으켜 주시다니…']);
    const V = S.v;
    endChapter({ head, v0, t0, marks: [{ t: `수레 ${got.length}/${Math.max(2, want)}`, ok: got.length >= 2 }, { t: '쓰러진 식구', ok: st.famHelped }, { t: '성문이 닫혔다', ok: true }], lines, quotes: q,
      morning: `「성 안에 군사 일만 삼천. 쌀은 ${Math.round(V.rice)}날 치. 땔감은 ${V.wood < 40 ? '넉넉지 않다' : '며칠은 버틴다'}.」${S.tags.cotton ? '' : ' 솜옷이 없다.'}`,
      pass: [`🍚 쌀 앞으로 ${Math.round(V.rice)}날`, S.tags.cotton ? '🧥 솜옷이 들어왔다 — 사흘째에 누구에게 먼저 줄지 고른다' : '🧥 솜옷 수레가 없다 — 사흘째에 나눌 옷이 없다', S.tags.powder ? '💥 화약 — 뒤의 기습에서 쓴다' : '💥 화약이 없다', st.famHelped ? '👪 분이네 식구 — 성 안 민가 골목에 산다' : '👪 쓰러졌던 식구는 늦게 들어왔다'],
      hist: '<b>진짜 역사는</b> — 청이 쳐들어오자 <b>인조는 남한산성으로 피신했으나 곧 청군에 포위됐다.</b>(사회 5-2)<br><small>강화도로 가려다 길이 막힌 이야기 · 수레 셋 · 쓰러진 식구 · 횃불 줄 · 군사와 쌀의 숫자는 이 판의 설계를 따라 꾸민 것이다(지도서에서 찾지 못함).</small>' });
  }
  ch.dispose = () => { scene.remove(lamp); chase.dispose(); far.dispose(); for (const q of carts) scene.remove(q.g); scene.remove(arrow); const g = document.getElementById('gauge'); if (g) g.style.display = 'none'; S.frozen = false; };
  return ch;
}
