/* 남한산성 · 열아흐레째 「눈 속의 장터」(큰판셋 C-5 「19 · 백성들 사이에 다툼. 곳간을 지키는 군사와 굶는 백성. 누구 편을 들까」)
   아침 보고(장터에서 다툼) → 들으러 간다: 장터(부풀린 소문) · 우물(앓는 동생 이야기) — 골라서 / 곳간 앞(꼭) — 군사와 백성이 맞선다 →
   카드(곳간 지키는 군사 편 · 굶는 백성 편 · 곳간을 조금 연다) → 곳간 앞에 줄 세우기: 흩어진 백성 네 무리를 이끌어 줄에 세운다(종이 울리기 전에).
   돌이(열 살)와 앓는 동생, 곳간 군사의 말은 꾸민 것. 넘기는 값: d19 · line · clues19. 한 줄 가운데 슬래시 두 개 주석 금지. */
export default function d19(c) {
  const { S, THREE, scene, say, cmd, val, pad, pads, ppl, choose, SFX, PLACES, HOUSES, later, endChapter, H, fort, ART, art } = c;
  const P = PLACES, v0 = JSON.parse(JSON.stringify(S.v)), t0 = JSON.parse(JSON.stringify(S.tags)), BELL = 120;
  const ch = { title: '눈 속의 장터', place: '장터 · 곳간 앞', when: '열아흐레째 · 눈 그친 낮', goal: '곳간 앞 다툼 — 먼저 듣고, 편을 고르고, 줄을 세운다', len: 260, idle: '', optHead: '골라서 들을 곳 — 들으면 무엇이 진짜인지 보인다' };
  const st = { ph: 'report', heard: {}, pick: null, line: 0, follow: [], bellT: -1, done: false, soldierHelp: 0 };
  ch.st = st; st.nextGi = () => { const g = nextGroup(); return g ? g.gi : 0; };
  c.setLight({ sun: [0xfff2e0, 1.9], hemi: [0xeef2fa, 1.4, 0x8a96a6], fog: [0xdfe6ee, 100, 500], sky: [0x8fb0d0, 0xe8eef4, 0xfff6e8, [-0.3, 0.6, 0.5], 0.35], clouds: [0xffffff, 0.6], exp: 1.06, snow: [0, 0.2] });

  /* ───── 자리 ───── */
  const clearOf = (x, z) => { for (let k = 0; k < 8; k++) { const h = HOUSES.find((q) => Math.hypot(q[0] - x, q[1] - z) < 6); if (!h) break; const a = Math.atan2(z - h[1], x - h[0]); x = h[0] + Math.cos(a) * 6.5; z = h[1] + Math.sin(a) * 6.5; } return [x, z]; };
  const yard = [P.palace.x, P.palace.z + 19];
  S.px = yard[0] + 2; S.pz = yard[1] - 1; S.pdir2 = Math.PI; ch.yaw = 0;
  const table = [P.granary.x + 3, P.granary.z - 9.5], qDir = (() => { const dx = P.market.x - table[0], dz = P.market.z - table[1], l = Math.hypot(dx, dz); return [dx / l, dz / l]; })();
  const qSlot = (i) => [table[0] + qDir[0] * (2.6 + i * 1.15) - qDir[1] * 0.6 * (i % 2 ? 1 : -1), table[1] + qDir[1] * (2.6 + i * 1.15) + qDir[0] * 0.6 * (i % 2 ? 1 : -1)];
  const linePad = [table[0] + qDir[0] * 2.2 + qDir[1] * 3, table[1] + qDir[1] * 2.2 - qDir[0] * 3];
  const face = [P.granary.x - 3, P.granary.z - 12];
  const SPOT = {
    market: { t: '장터 — 사람들이 뭐라고 하나', at: clearOf(P.market.x - 4, P.market.z + 5), tag: '🗣 장터', need: 1.4, label: '🗣 장터 이야기를 듣는다' },
    well: { t: '우물가 — 아낙들의 이야기', at: [P.well.x + 2.6, P.well.z - 2], tag: '💧 우물가', need: 1.4, label: '💧 우물가 이야기를 듣는다' } };
  for (const k in SPOT) pad(k, SPOT[k].at[0], SPOT[k].at[1], 0x8ad0ff, 2.2);
  pad('face', face[0], face[1], 0xffcf4d, 2.6); pad('line', linePad[0], linePad[1], 0xffcf4d, 2.4);

  /* ───── 소품: 배급 상 · 쌀가마 · 장터 사람들 ───── */
  const own = [];
  const add = (m, x, z, ry = 0) => { m.position.set(x, H(x, z), z); m.rotation.y = ry; scene.add(m); own.push(m); return m; };
  const box = (w, h, d, col) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 })); };
  const tRy = Math.atan2(qDir[0], qDir[1]) + Math.PI / 2;
  add(ART.nh_ration_table ? art('nh_ration_table') : box(2.4, 0.7, 0.7, 0x8a6440), table[0], table[1], tRy);
  add(ART.nh_sack_open ? art('nh_sack_open') : box(0.9, 0.6, 0.6, 0xd8c08a), table[0] - qDir[1] * 1.8 - qDir[0] * 0.8, table[1] + qDir[0] * 1.8 - qDir[1] * 0.8, 0.4);
  if (ART.nh_rice_pile) add(art('nh_rice_pile'), table[0] + qDir[1] * 2.6 - qDir[0] * 1.6, table[1] - qDir[0] * 2.6 - qDir[1] * 1.6, 0.2);
  const pot = add(ART.nh_pot ? art('nh_pot') : box(1.0, 0.7, 1.0, 0x3a3430), table[0] - qDir[0] * 1.6 + qDir[1] * 1.4, table[1] - qDir[1] * 1.6 - qDir[0] * 1.4, 0); pot.visible = false;
  if (ART.nh_crowd) { add(art('nh_crowd'), P.market.x + 6, P.market.z - 5, 0.6); add(art('nh_crowd'), P.market.x - 7, P.market.z - 3, 2.2); }
  if (ART.nh_brazier) add(art('nh_brazier'), P.market.x + 1, P.market.z + 1, 0);
  const steam = c.glow(scene, pot.position.x, pot.position.y + 1.4, pot.position.z, 2.2, 0xfff4e8); steam.visible = false; own.push(steam);

  /* ───── 사람 ───── */
  const nae = ppl.cast('nae', S.px + 1.5, S.pz + 1.5, 0); nae.quiet = true; nae.speed = 6;
  const kim = ppl.cast('kim', yard[0] - 3, yard[1] - 3, 0), choi = ppl.cast('choi', yard[0] + 3.6, yard[1] - 3, 0); kim.look = choi.look = 'me';
  const cap = ppl.cast('gen', face[0] + 4.2, face[1] + 2.2, 0, { name: '곳간 지기 군관' }); cap.look = 'me'; cap.quiet = true;
  const guards = [[5.6, 0.4], [3.2, 3.8]].map(([a, b]) => { const p = ppl.cast('sol', face[0] + a, face[1] + b, 0, { spear: true }); p.look = 'me'; p.quiet = true; return p; });
  const doli = ppl.cast('folk', face[0] + 2.4, face[1] + 0.6, 0, { name: '돌이', small: 0.7, shirt: 0xe8dcc0, pants: 0x9a8a6a }); doli.quiet = true; doli.pose = 'kneel'; doli.look = 'me';
  const dmom = ppl.cast('folkw', face[0] - 1.2, face[1] + 1.4, 0, { name: '돌이 어머니' }); dmom.quiet = true; dmom.look = 'me';
  const angry = [[-2.6, -1.6, 'folk'], [-3.4, 0.6, 'folkw'], [-1.4, -3, 'folk'], [-4, -2.2, 'halmi']].map(([a, b, k]) => { const p = ppl.cast(k, face[0] + a, face[1] + b, 0); p.look = 'me'; p.quiet = true; return p; });
  const mk = ppl.cast('folk', SPOT.market.at[0] + 2.2, SPOT.market.at[1] + 1, 0, { name: '장사꾼' }); mk.look = 'me'; mk.quiet = true;
  const mk2 = ppl.cast('folkw', SPOT.market.at[0] - 1.6, SPOT.market.at[1] + 2.2, 0); mk2.look = 'me'; mk2.quiet = true;
  const wl = [[1.6, 1.4], [-1.2, 2]].map(([a, b]) => { const p = ppl.cast('folkw', SPOT.well.at[0] + a, SPOT.well.at[1] + b, 0); p.look = 'me'; p.quiet = true; return p; });
  /* 흩어진 백성 네 무리(줄에 세울 사람들) */
  const GSPOT = [clearOf(P.market.x + 14, P.market.z - 12), clearOf(P.alley.x - 12, P.alley.z + 8), clearOf(P.north.x + 8, P.north.z + 10), clearOf(P.palace.x + 18, P.palace.z - 14)];
  const GN = ['장터 북쪽 사람들', '민가 골목 사람들', '북쪽 민가 사람들', '행궁 옆 사람들'];
  const groups = GSPOT.map((g, gi) => ({ gi, x: g[0], z: g[1], name: GN[gi], state: 'wait', ppl: [0, 1, 2].map((j) => { const p = ppl.cast(['folk', 'folkw', 'halmi', 'folk'][(gi + j) % 4], g[0] + (j - 1) * 1.3, g[1] + (j % 2) * 1.1, gi + j); p.quiet = true; p.speed = 6.4; p.pose = 'shiver'; return p; }) }));
  for (const g of groups) pad('g' + g.gi, g.x, g.z + 2.4, 0x8ad0ff, 2.2);

  ch.start = () => {
    S.frozen = true;
    cmd('내관', '전하, 곳간 앞에서 다툼이 났습니다. 곳간 군사들과 굶주린 백성들이 맞서 있습니다.', 4.2);
    later(4.4, () => ppl.talk(kim, '곳간 쌀이 한 줌씩 새면 성이 무너집니다. 엄히 다스리셔야 합니다.', 3.6));
    later(8, () => ppl.talk(choi, '배고픈 사람을 벌하면 마음을 잃습니다. 먼저 들어 보시지요.', 3.6));
    later(11.6, () => { S.frozen = false; st.ph = 'listen'; say('곳간 앞(노란 고리)은 꼭 — 장터 · 우물가(파란 고리)는 골라서 들어 본다', 'ls0', 3.6); });
  };
  ch.cine = () => (st.ph === 'report' ? { pos: [yard[0] + 7, H(yard[0], yard[1]) + 3.4, yard[1] + 7], look: [yard[0], H(yard[0], yard[1]) + 1.8, yard[1] - 3], fov: 44 }
    : st.ph === 'face' ? { pos: [face[0] - 6, H(face[0], face[1]) + 3.4, face[1] - 6], look: [face[0] + 2.4, H(face[0], face[1]) + 1.4, face[1] + 1], fov: 46 } : null);

  function hear(k) { st.heard[k] = 1;
    if (k === 'market') { ppl.talk(mk, '곳간 군사들이 애를 밀쳐 넘어뜨렸다더라! 쌀가마를 쌓아 놓고 우리만 굶긴다고!', 3.8); later(3.8, () => ppl.talk(mk2, '…나도 직접 본 건 아니고, 들은 얘기요.', 3)); later(7, () => say('소문은 부풀려지기도 한다', 'h1', 2.4)); }
    if (k === 'well') { ppl.talk(wl[0], '그 애 동생이 열이 펄펄 끓는대요. 쌀 한 줌으로 죽을 쑤려고 했다지 뭐예요.', 3.8); later(3.8, () => ppl.talk(wl[1], '돌이 그 애, 평소엔 남의 것 손도 안 대는 앤데…', 3.2)); later(7, () => say('돌이에게는 앓는 동생이 있다', 'h2', 2.4)); }
    val('folk', 1, '임금이 직접 들으러 왔다', true); }
  function faceOff() { st.ph = 'face'; S.frozen = true; S.px = face[0]; S.pz = face[1];
    ppl.talk(cap, '전하! 이 아이가 곳간 쌀을 한 줌 쥐고 달아났습니다. 한 줌을 봐주면 내일은 한 가마가 샙니다.', 4);
    later(4.2, () => ppl.talk(dmom, '전하… 아이 동생이 앓아누웠습니다. 죽 한 그릇만이라도…', 3.4));
    later(7.2, () => ppl.talk(angry[0], '군사들은 밥을 먹고 우리는 굶습니까!', 2.8));
    later(9.4, () => card()); }
  function card() { const kn = !!st.heard.well;
    choose('곳간 앞 — 누구 편을 들까?', [
      { ic: '🛡', t: '곳간 지키는 군사 편', s: '「곳간 쌀은 한 줌도 못 내준다」', gain: '군사들 기운 · 곳간 질서', loss: kn ? '백성 마음(동생 이야기를 알기에 조금 덜)' : '백성 마음 — 「나라님은 군사들만 챙긴다」', fn: () => pick('guard') },
      { ic: '👥', t: '굶는 백성 편', s: kn ? '아이를 풀어 주고, 앓는 동생에게 쌀 한 줌을' : '아이를 풀어 주고 군사를 꾸짖는다', gain: '백성 마음', loss: '곳간 군사들이 서운하다 · 쌀 조금', fn: () => pick('folk') },
      { ic: '🍲', t: '곳간을 조금 연다', s: '죽을 쑤어 줄 선 사람마다 한 그릇', gain: '백성 마음 · 다툼이 가라앉는다', loss: '쌀이 이틀 치 준다', fn: () => pick('open') }], `쌀 앞으로 ${Math.round(S.v.rice)}날 · 들은 이야기 ${Object.keys(st.heard).length}/2${kn ? ' · 돌이에게는 앓는 동생이 있다' : ''}`); }
  function pick(k) { st.pick = k; S.tags.d19 = k; const kn = !!st.heard.well, both = st.heard.well && st.heard.market;
    if (k === 'guard') { val('mor', 6, '곳간을 지켰다'); val('folk', kn ? -5 : -8, '군사 편을 들었다'); val('voice', 4, '엄하게'); ppl.talk(cap, '명을 받들겠습니다! 곳간은 저희가 지킵니다.', 3); later(3, () => ppl.talk(dmom, kn ? '…동생 이야기를 들어 주신 것만으로도…' : '…', 3)); }
    if (k === 'folk') { val('folk', kn ? 10 : 8, '백성 편을 들었다'); val('mor', -5, '곳간 군사들이 서운하다'); val('voice', -3, '너그럽게'); val('rice', -0.5, '쌀 한 줌'); doli.pose = 'stand'; ppl.talk(doli, '고, 고맙습니다! 동생한테 죽 쒀 줄게요!', 3); later(3, () => ppl.talk(cap, '…예. 전하의 뜻이 그러시다면.', 3)); }
    if (k === 'open') { val('rice', -2, '죽을 쑤었다'); val('folk', kn ? 7 : 5, '곳간을 조금 열었다'); val('mor', 2, '다툼이 가라앉았다'); val('voice', -2, '너그럽게'); doli.pose = 'stand'; pot.visible = true; steam.visible = true; ppl.talk(cap, '솥을 걸어라! 죽을 쑨다!', 3); later(3, () => ppl.talk(dmom, '전하… 이 은혜를 어찌…', 3)); }
    if (both) { val('voice', k === 'guard' ? -2 : 2, '소문과 진짜를 가렸다', true); S.tags.clues19 = 2; } else S.tags.clues19 = Object.keys(st.heard).length;
    later(3.4, () => { S.frozen = false; st.ph = 'line'; st.bellT = 0; for (const p of angry) { p.tx = p.x - qDir[0] * 6; p.tz = p.z - qDir[1] * 6; }
      cmd('곳간 지기 군관', k === 'guard' ? '오늘 배급은 줄을 선 사람부터!' : k === 'open' ? '죽은 줄을 선 사람부터 한 그릇씩!' : '오늘 배급을 나눕니다 — 줄을 서시오!', 3.4);
      say('흩어진 사람들(파란 고리)에게 가면 따라온다 — 곳간 앞 고리로 데려와 줄에 세우자. 종이 울리기 전에!', 'ln0', 4);
      document.getElementById('gauge').style.display = 'block'; }); }

  ch.tasks = () => {
    const L = Object.entries(SPOT).map(([k, q]) => ({ id: k, t: q.t, req: false, done: () => !!st.heard[k], gone: () => !st.heard[k] && st.ph !== 'listen' && st.ph !== 'report', at: () => (st.ph === 'listen' && !st.heard[k] ? q.at : null), how: '고리에 가만히 서서 듣기', tag: q.tag, wait: st.ph === 'report' }));
    L.unshift({ id: 'face', t: '곳간 앞 — 군사와 백성 사이에 선다', req: true, done: () => !!st.pick, at: () => (st.ph === 'listen' ? face : null), how: () => `들은 이야기 ${Object.keys(st.heard).length}/2 — 더 듣거나 곳간 앞으로`, tag: '⚖ 곳간 앞', wait: st.ph === 'report' || st.ph === 'face' });
    L.push({ id: 'line', t: '흩어진 백성을 곳간 앞 줄에 세운다', req: true, done: () => st.ph === 'end' || st.done, at: () => (st.ph !== 'line' ? null : st.follow.length ? linePad : nextGroupAt()), how: () => (st.follow.length ? `🚶 ${st.follow.length}무리가 따라온다 — 곳간 앞 노란 고리로` : '파란 고리의 사람들에게 가서 가만히 서기'), tag: () => (st.follow.length ? '🍚 곳간 앞 줄' : `👥 ${nextGroup() ? nextGroup().name : ''}`), n: () => [st.line, 4], wait: st.ph !== 'line' && st.ph !== 'end' });
    return L; };
  const nextGroup = () => groups.filter((g) => g.state === 'wait').sort((a, b) => Math.hypot(S.px - a.x, S.pz - a.z) - Math.hypot(S.px - b.x, S.pz - b.z))[0];
  const nextGroupAt = () => { const g = nextGroup(); return g ? [g.x, g.z + 2.4] : linePad; };
  const near = (x, z, r = 2.6) => Math.hypot(S.px - x, S.pz - z) < r;
  ch.job = () => {
    if (st.ph === 'listen') { for (const k in SPOT) if (!st.heard[k] && near(SPOT[k].at[0], SPOT[k].at[1])) return { key: k, label: SPOT[k].label, need: SPOT[k].need, fn: () => hear(k) };
      if (near(face[0], face[1], 3)) return { key: 'face', label: '⚖ 둘 사이에 선다', need: 0.7, fn: faceOff }; }
    if (st.ph === 'line') { for (const g of groups) if (g.state === 'wait' && near(g.x, g.z + 2.4, 3)) return { key: 'g' + g.gi, label: `👥 「따라오시오 — 곳간 앞에서 나눕니다」`, need: 0.9, fn: () => { g.state = 'follow'; st.follow.push(g); for (const p of g.ppl) p.pose = 'stand'; ppl.talk(g.ppl[0], '임금님이 직접 데리러 오셨네!', 2.4); SFX.page(); } };
      if (st.follow.length && near(linePad[0], linePad[1], 3)) return { key: 'line', label: '🍚 줄에 세운다', need: 0.6, fn: lineUp }; }
    return null; };
  function lineUp(bySoldier) { const list = bySoldier ? [bySoldier] : st.follow.splice(0);
    for (const g of list) { g.state = 'line'; for (const p of g.ppl) { const [x, z] = qSlot(st.line * 3 + g.ppl.indexOf(p)); p.tx = x; p.tz = z; p.speed = 5; } st.line++; if (!bySoldier) val('folk', 0.5, '줄을 섰다', true); }
    SFX.good(); say(`줄을 선 무리 ${st.line}/4`, 'lq' + st.line, 2);
    if (st.line >= 4) { later(1.2, () => endLine(false)); } }
  function endLine(bell) { if (st.ph !== 'line') return; st.ph = 'end'; S.tension = 0; document.getElementById('gauge').style.display = 'none';
    const left = groups.filter((g) => g.state !== 'line');
    if (bell) { SFX.gong(); say('종이 울렸다 — 배급이 시작된다', 'bell', 2.6); }
    if (left.length) { val('folk', -1 * left.length, '줄 밖에서 또 다툼', true); for (const g of left) for (const p of g.ppl) { p.tx = p.x - qDir[0] * 2; p.tz = p.z - qDir[1] * 2; } }
    else { val('folk', 2, '모두 줄을 섰다'); val('mor', 1, '곳간 앞이 조용하다'); }
    S.tags.line = st.line;
    ppl.talk(cap, left.length ? '줄 밖 사람들이 또 밀고 들어옵니다!' : '모두 줄을 섰습니다. 차례대로 나눕니다.', 3);
    later(3.6, finish); }

  ch.update = (dt) => {
    nae.tx = S.px + 1.5; nae.tz = S.pz + 1.5;
    /* 따라오는 무리: 임금 뒤로 줄줄이 */
    st.follow.forEach((g, gi) => g.ppl.forEach((p, j) => { const k = 2.2 + (gi * 3 + j) * 1.2, a = (S.pdir2 || 0) + Math.PI; p.tx = S.px + Math.sin(a) * k + (j - 1) * 0.5; p.tz = S.pz + Math.cos(a) * k; }));
    if (st.ph === 'line') { st.bellT += dt; const left = Math.max(0, BELL - st.bellT), g = document.getElementById('gauge');
      g.querySelector('.lt').textContent = `🔔 배급 종까지 ${Math.ceil(left)}초 · 줄을 선 무리 ${st.line}/4`; g.querySelector('i').style.width = (left / BELL) * 100 + '%'; g.querySelector('.fl').textContent = st.follow.length ? `🚶 따라오는 무리 ${st.follow.length} — 곳간 앞 노란 고리로` : '파란 고리 — 흩어진 사람들'; g.className = 'gauge' + (left < 25 ? ' hot' : '');
      S.tension = left < 25 ? 0.4 : 0; if (left <= 0) endLine(true); }
    if (steam.visible) { steam.material.opacity = 0.35 + Math.sin(S.t * 2) * 0.1; steam.position.y = pot.position.y + 1.4 + Math.sin(S.t) * 0.2; }
    for (const k in SPOT) pads[k].m.visible = st.ph === 'listen' && !st.heard[k];
    pads.face.m.visible = st.ph === 'listen'; pads.line.m.visible = st.ph === 'line' && st.follow.length > 0;
    for (const g of groups) pads['g' + g.gi].m.visible = st.ph === 'line' && g.state === 'wait';
  };
  ch.tags = (put) => {
    if (st.ph === 'listen') { for (const k in SPOT) if (!st.heard[k]) put(SPOT[k].at[0], H(SPOT[k].at[0], SPOT[k].at[1]) + 3, SPOT[k].at[1], SPOT[k].tag, 'good'); put(face[0], H(face[0], face[1]) + 3.2, face[1], '⚖ 곳간 앞 다툼', 'hot'); }
    if (st.ph === 'line') { for (const g of groups) if (g.state === 'wait' && Math.hypot(S.px - g.x, S.pz - g.z) < 120) put(g.x, H(g.x, g.z) + 3, g.z, `👥 ${g.name}`, 'good'); if (st.follow.length) put(linePad[0], H(linePad[0], linePad[1]) + 3, linePad[1], '🍚 곳간 앞 줄'); }
  };
  ch.mini = (g, k, X, Z) => { const dot = (x, z, col) => { g.fillStyle = col; g.beginPath(); g.arc(X(x), Z(z), 5, 0, 6.28); g.fill(); };
    if (st.ph === 'listen') { for (const kk in SPOT) if (!st.heard[kk]) dot(SPOT[kk].at[0], SPOT[kk].at[1], '#3a8ad0'); dot(face[0], face[1], '#e8a020'); }
    if (st.ph === 'line') { for (const q of groups) if (q.state === 'wait') dot(q.x, q.z, '#3a8ad0'); dot(linePad[0], linePad[1], '#e8a020'); } };
  /* 채우기 3: 배급 종까지 — 줄 밖 사람은 못 받는다 */
  c.clock({ id: 'bell', total: BELL, left: () => st.ph === 'line' ? BELL - st.bellT : null, ok: () => st.line >= 4, label: '🔔 배급 종까지',
    miss: () => `줄 밖 무리 ${4 - st.line} — ${st.pick === 'open' ? '죽을 못 받고' : ''} 또 다툼(백성 마음 −)`, who: '곳간지기', hurry: '곧 종을 칩니다! 줄을 서지 않은 사람은 못 받습니다!', relief: '곳간지기 「다 섰다 — 차례대로 나눕니다.」', after: '종이 울렸다. 줄 밖 사람들은 곳간 앞을 떠나지 않는다.' });
  ch.timeK = () => (st.ph === 'line' ? Math.max(0, 1 - st.bellT / BELL) : 1);

  ch.assist = (lv) => {
    if (lv === 1) { cmd('내관', st.ph === 'listen' ? '전하, 곳간 앞으로 가 보시지요. 장터나 우물가에서 먼저 들어 보셔도 됩니다.' : st.follow.length ? '전하, 따라오는 사람들을 곳간 앞으로!' : '전하, 흩어진 사람들에게 가 보시지요.', 3); return; }
    if (st.ph === 'listen') { S.px = face[0]; S.pz = face[1]; say('군관이 전하를 곳간 앞으로 모신다', 'as1', 2.4); faceOff(); return; }
    if (st.ph === 'line') { const g = groups.find((q) => q.state === 'wait'); if (g) { st.soldierHelp++; val('folk', -1, '군사들이 사람들을 밀어 줄을 세웠다', true); ppl.talk(guards[0], '줄을 서라! 밀지 마라!', 2.4); lineUp(g); } } };

  function finish() {
    st.done = true; const V = S.v, k = st.pick, nH = Object.keys(st.heard).length;
    const kn = { guard: '곳간 지키는 군사 편을 들었다', folk: '굶는 백성 편을 들어 돌이를 풀어 주었다', open: '곳간을 조금 열어 죽을 쑤어 나누었다' }[k];
    const head = st.line >= 4 && k !== 'guard' ? '눈 속의 장터가 조용해졌다' : st.line >= 4 ? '곳간도 지키고 줄도 섰다' : k === 'guard' ? '곳간은 지켰지만 눈길이 차갑다' : st.line >= 2 ? '다툼은 가라앉았지만' : '곳간 앞이 어수선하다';
    S.tags.diary = { ...(S.tags.diary || {}), d19: `열아흐레째 — 곳간 앞에서 군사와 백성이 맞섰다. ${nH ? `먼저 ${nH === 2 ? '장터와 우물가에서' : st.heard.well ? '우물가에서' : '장터에서'} 이야기를 듣고, ` : ''}${kn}. 흩어진 사람들 ${st.line}/4무리를 줄에 세웠다.` };
    endChapter({ head, v0, t0,
      marks: [{ t: `들은 이야기 ${nH}/2`, ok: nH >= 1 }, { t: kn.slice(0, 13), ok: true }, { t: `줄 ${st.line}/4`, ok: st.line >= 3 }, ...(st.soldierHelp ? [{ t: `군사들이 민 무리 ${st.soldierHelp}`, ok: false }] : [])],
      lines: [st.heard.market ? '장터 — 「군사들이 애를 밀쳤다」는 소문을 들었다. 직접 본 사람은 없었다.' : '장터의 소문은 듣지 못했다.', st.heard.well ? '우물가 — 돌이에게 앓는 동생이 있다는 것을 알았다.' : '우물가 이야기는 듣지 못했다 — 돌이가 왜 쌀을 쥐었는지 모른 채 곳간 앞에 섰다.',
        `곳간 앞 — ${kn}.`, `종이 울리기 전에 흩어진 사람들 ${st.line}/4무리를 줄에 세웠다.${st.soldierHelp ? ` (${st.soldierHelp}무리는 군사들이 밀어서 세웠다)` : ''}`],
      quotes: [['김상헌', k === 'guard' ? '곳간이 서야 성이 섭니다. 잘하셨습니다.' : '…한 번 열린 곳간은 다시 닫기 어렵습니다.'], ['최명길', k === 'guard' ? '백성들 눈길이 차갑습니다. 오늘 일을 잊지 않을 것입니다.' : '배고픈 아이를 벌하지 않으셨으니, 백성이 전하를 믿을 것입니다.'],
        ['곳간 지기 군관', k === 'folk' ? '…저희도 배가 고픕니다, 전하.' : '곳간은 저희가 끝까지 지키겠습니다.'], ['돌이', k === 'guard' ? '…동생아, 미안해.' : '동생이 죽을 먹고 잠들었어요!']],
      morning: `「쌀은 앞으로 ${Math.round(V.rice)}날. 곳간 앞에 ${st.line >= 4 ? '줄이 길게 섰다 — 다툼은 없었다' : '줄이 엉켜 또 언성이 높아졌다'}.」`,
      pass: [`⚖ 곳간 앞 — ${kn} · 백성 판 열아흐레째에 군사가 누구 편을 드는지로 내려온다`, `🍚 줄 ${st.line}/4 — 다음 배급 날의 질서`],
      hist: '<b>진짜 역사는</b> — 포위가 길어지자 성안에서는 하루하루 군량이 줄고 추위와 배고픔으로 사람들이 지쳐 갔다(사회 5-2 지도서: 「추위와 배고픔 등으로 전쟁 상황이 더욱 어려워지자」).<br><small>장터의 다툼 · 돌이와 앓는 동생 · 곳간 지기 군관 · 줄 세우기 · 죽 쑤기는 놀이로 꾸민 것이다.</small>' });
  }
  ch.dispose = () => { for (const o of own) scene.remove(o); const g = document.getElementById('gauge'); if (g) g.style.display = 'none'; S.frozen = false; S.tension = 0; };
  return ch;
}
