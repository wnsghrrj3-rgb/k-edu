/* 남한산성 · 서른여드레째 「떠나는 사람들」(큰판셋 C-5 「38 · 붙잡을까, 눈감을까」 — 새로 넣은 날)
   달 없는 밤 — 임금이 등불을 들고 어두운 성벽 네 쪽을 돈다. 성 밖 산마다 적의 불. 줄사다리를 건 무리가 하나씩 나타난다(서 → 북 → 남 → 동).
   무리에 닿으면 카드: 붙잡는다(남는다 · 그 쪽 기운 −2 · 「싸우자」 +5) / 눈감는다(떠난다 · 그 쪽 −1 · 백성 −1 · 「화친하자」 −5) / 이야기를 듣는다(한 줄 사연 → 그 쪽 기운이 높으면 남는다).
   닿지 못한 무리는 저절로 넘어간다(보낸 셈 · 「닿기 전에」 한 줄). 마지막 동쪽 성벽 — 막동이의 동무 돌쇠가 떠나려 한다(막동이가 살았으면 막동이가 묻는다 · 아니면 빈자리 곁에 혼자).
   스무아흐레째 북문 군막의 수군거림(heardMur)을 들었으면 북쪽 무리가 그 얼굴들이다.
   넘기는 값: d38 { caught, let, talk } · makFriend('stay' | 'left') · diary. 한 줄 가운데 슬래시 두 개 주석 금지. */
export default function d38(c) {
  const { S, THREE, scene, say, cmd, val, pad, pads, ppl, choose, SFX, PLACES, FIRES, SIDES, CAMPS, later, endChapter, H, fort, ART, art, glow, ringAt, ryOut, R, WALL_H } = c;
  const P = PLACES, clone = (v) => JSON.parse(JSON.stringify(v)), v0 = clone(S.v), t0 = clone(S.tags), T0 = S.tags;
  const ch = { title: '떠나는 사람들', place: '성벽 네 쪽', when: '서른여드레째 · 달 없는 밤', goal: '밤에 성벽을 넘어 달아나는 군사들 — 붙잡을까, 눈감을까', len: 280, idle: '' };
  const st = { ph: 'intro', caught: 0, let: 0, talk: 0, missed: 0, goneN: 0, stayN: 0, friend: null, done: false, talkG: null, endT: -1 };
  ch.st = st;
  const LEAVE = 55, NEXT = 32;
  const makAlive = T0.mak !== 'lost', makHurt = T0.mak === 'hurt' || T0.mak === 'hurt2';
  const NIGHT = { sun: [0x5a6a98, 0.26], hemi: [0x3a4462, 0.78, 0x1a1e2c], fog: [0x121826, 40, 320], sky: [0x04060e, 0x121a30, 0x2a3450, [-0.3, 0.35, 0.6], 0.05], clouds: [0x1a2030, 0.4], exp: 1.38, snow: [0.06, 0.3] };
  c.setLight(NIGHT);

  /* ───── 무리 넷의 자리(성벽 안쪽 발치) ───── */
  const SN = Object.fromEntries(SIDES.map((s) => [s.k, s.name]));
  const G4 = [{ k: 'w', ang: -2.55, n: 3 }, { k: 'n', ang: -1.2, n: 3 }, { k: 's', ang: 1.2, n: 2 }, { k: 'e', ang: 0.02, n: 1, mak: true }].map((g, i) => {
    const Rr = R(g.ang), lat = [-Math.sin(g.ang), Math.cos(g.ang)];
    return { ...g, i, name: SN[g.k], lat, foot: ringAt(g.ang, 1 - 1.7 / Rr), padP: ringAt(g.ang, 1 - 8 / Rr), back: ringAt(g.ang, 1 - 18 / Rr), hide: ringAt(g.ang + 0.06, 1 - 12 / Rr), st: 'hidden', appT: -1, resT: -1, res: null, ppl: [], lad: null }; });
  for (const g of G4) pad('g_' + g.k, g.padP[0], g.padP[1], 0xffcf4d, 2.4);
  const start = [P.well.x + 4, P.well.z - 4];
  S.px = start[0]; S.pz = start[1]; S.pdir2 = Math.atan2(G4[0].padP[0] - S.px, G4[0].padP[1] - S.pz); ch.yaw = S.pdir2 + Math.PI;

  /* ───── 등불 · 줄사다리 · 적의 불 ───── */
  const M = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.9, ...o });
  const lights = [];
  for (const g of G4) { const x = g.padP[0] + g.lat[0] * 3.2, z = g.padP[1] + g.lat[1] * 3.2; fort.put(ART.nh_lantern_post ? 'nh_lantern_post' : 'nh_torch_post', x, z, ryOut(g.ang), 1, [0.2, 2.2, 0.2, 0x5a4030]); const L = new THREE.PointLight(0xffb060, 12, 16, 1.6); L.position.set(x, H(x, z) + 2.5, z); scene.add(L); lights.push(L); glow(scene, x, H(x, z) + 2.1, z, 2.2, 0xffc080); }
  function ladder(g) { const top = ringAt(g.ang, 1), y0 = H(g.foot[0], g.foot[1]), h = H(top[0], top[1]) + WALL_H + 0.4 - y0;
    let m = null;
    if (ART.nh_rope_ladder) m = fort.put('nh_rope_ladder', g.foot[0], g.foot[1], ryOut(g.ang) + Math.PI, 1, null, null, y0 + h);   /* 원점 = 맨 윗단(갈고리) — 성벽 꼭대기에 걸고 6 m 아래로 늘어진다 */
    else { m = new THREE.Group(); const rope = M(0xc8b890), rung = M(0x8a6a44); for (const s of [-0.28, 0.28]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, h, 5), rope); r.position.set(s, h / 2, 0.15); m.add(r); const o = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 2.6), rope); o.position.set(s, h, 1.4); m.add(o); }
      for (let y = 0.4; y < h; y += 0.45) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.07, 0.08), rung); b.position.set(0, y, 0.15); m.add(b); } scene.add(m); m.position.set(g.foot[0], y0, g.foot[1]); m.rotation.y = ryOut(g.ang); }
    if (m) m.visible = false; g.lad = m; g.h = h; g.y0 = y0; }
  for (const g of G4) ladder(g);
  for (const cp of CAMPS) { c.makeFire(cp.x, cp.z, { light: false, s: cp.big ? 2.4 : 1.6 }); glow(scene, cp.x, H(cp.x, cp.z) + 7, cp.z, cp.big ? 30 : 20, 0xff8a40); glow(scene, cp.x, H(cp.x, cp.z) + 2.5, cp.z, cp.big ? 12 : 8, 0xffb060); }
  const fE = FIRES.find((f) => f.k === 'e'); const eFire = c.makeFire(fE.x, fE.z, { s: 0.7, light: true }); eFire.level = 0.4;
  const lamp = new THREE.PointLight(0xffc070, 16, 18, 1.3); scene.add(lamp);

  /* ───── 사람 ───── */
  const nae = ppl.cast('nae', S.px - 1.4, S.pz + 1.4, 0, { lantern: true }); nae.quiet = true; nae.speed = 6;
  const gen = ppl.cast('gen', S.px + 2.2, S.pz - 1.6, 0); gen.look = 'me'; gen.quiet = true;
  const STORY = {
    w: '한양에 아이가 셋 있습니다. 살았는지 소식도 모릅니다…',
    n: T0.heardMur ? '싸우자는 대감들 때문에 우리만 언다고 했지요. 발가락이 까맣게 얼었습니다.' : '발이 얼어 걸음이 안 나옵니다. 집에 가면 어머니가 녹여 주실 텐데…',
    s: T0.d35 === 'half' ? '배급이 반으로 줄고는 배가 고파 잠이 안 옵니다.' : T0.d35 === 'horse' ? '말고기 죽도 이제 끝났답니다. 배가 고파서…' : T0.d35 === 'raid' ? '북문 밖에서 동무를 잃었습니다. 다음엔 제 차례일 것 같아서…' : '배가 고파 잠이 안 옵니다.',
    e: '어머니가 혼자 계세요. 제가 없으면 어머니가 겨울을 못 나요…' };
  let mak = null, friend = null;
  for (const g of G4) { for (let i = 0; i < g.n; i++) { const o = (i - (g.n - 1) / 2) * 1.3, h = [g.hide[0] + g.lat[0] * o, g.hide[1] + g.lat[1] * o];
      const p = ppl.cast('sol', h[0], h[1], 0, g.mak ? { spear: false, name: '돌쇠', shirt: 0x7a6a50, small: 0.95 } : { spear: false }); p.quiet = true; p.look = 'me'; p.speed = 3.4; p.m.visible = false; p.o = o; p.goT = null; p.cl = 0; g.ppl.push(p); if (g.mak) friend = p; } }
  const gE = G4[3];
  const m0 = [gE.padP[0] + (gE.foot[0] - gE.padP[0]) * 0.45 + gE.lat[0] * 1.6, gE.padP[1] + (gE.foot[1] - gE.padP[1]) * 0.45 + gE.lat[1] * 1.6];
  if (makAlive) { mak = ppl.cast('mak', m0[0], m0[1], 0); mak.quiet = true; mak.look = 'me'; mak.pose = T0.mak === 'hurt2' ? 'sit' : 'stand'; if (T0.mak === 'hurt2' && mak.m.userData.quilt) mak.m.userData.quilt.visible = true; }
  const empty = m0;
  if (!makAlive) { fort.put('nh_bowl', empty[0], empty[1], 0, 1, () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.1, 0.1, 10), M(0x6a5a48)); b.position.y = 0.05; g.add(b); return g; });
    if (ART.nh_bedroll) { const o = fort.put('nh_bedroll', empty[0] + 0.6, empty[1], 0.3, 1, null, null, H(empty[0], empty[1])); if (o) o.name = 'nh_bedroll_empty'; } else { const bl = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.18, 0.5), M(0x8a7a5a)); bl.position.set(empty[0] + 0.6, H(empty[0], empty[1]) + 0.09, empty[1]); scene.add(bl); } }

  ch.start = () => {
    S.frozen = true; SFX.wind();
    cmd('장수', '전하, 밤마다 성벽에 줄을 걸고 넘어가는 군사들이 있습니다. 오늘 밤도…', 4.4);
    const t1 = T0.heardMur ? 7.6 : 4.8;
    if (T0.heardMur) later(4.6, () => ppl.talk(gen, '북문 군막에서 수군거리던 얼굴들도 보인다 합니다.', 3));
    later(t1, () => { S.frozen = false; st.ph = 'night'; appear(G4[0]); say('등불을 들고 성벽을 돈다 — 줄사다리를 찾아라', 'w0', 3.2); });
  };
  ch.assist = (lv) => {
    const g = waiting()[0];
    if (lv === 1) { cmd('내관', g ? `전하, 저기 ${g.name} 성벽에 줄이 걸렸습니다!` : '전하, 등불을 들고 성벽을 도시지요.', 3); return; }
    if (g && !S.frozen) { S.tags.d38Help = 1; S.px = g.padP[0]; S.pz = g.padP[1]; say(`내관이 ${g.name} 성벽으로 모셨다`, 'as' + g.k, 2.4); meet(g); }
  };

  /* ───── 무리: 나타나기 · 만나기 · 고르기 ───── */
  function appear(g) { if (g.st !== 'hidden') return; g.st = 'wait'; g.appT = S.cht; if (g.lad) g.lad.visible = true; SFX.wood();
    g.ppl.forEach((p) => { p.m.visible = true; p.pose = 'bent'; p.tx = g.foot[0] - (g.foot[0] - g.padP[0]) * 0.18 + g.lat[0] * p.o; p.tz = g.foot[1] - (g.foot[1] - g.padP[1]) * 0.18 + g.lat[1] * p.o; });
    if (g.i > 0) say(`${g.name} 성벽에 줄사다리가 걸렸다!`, 'ap' + g.k, 2.8); }
  const waiting = () => G4.filter((g) => g.st === 'wait').sort((a, b) => Math.hypot(a.padP[0] - S.px, a.padP[1] - S.pz) - Math.hypot(b.padP[0] - S.px, b.padP[1] - S.pz));
  function meet(g) { if (g.st !== 'wait') return; g.st = 'met'; S.frozen = true; st.talkG = g; SFX.page(); for (const p of g.ppl) { p.pose = 'stand'; p.tx = p.x; p.tz = p.z; }
    const first = g.ppl[0];
    if (g.mak) {
      if (makAlive) { ppl.talk(friend, '…전하!', 1.8); later(1.8, () => ppl.talk(mak, makHurt ? '전하… 돌쇠가 집에 가겠대요. 저는 다리가 이래서 못 붙잡아요. 어떻게 해야 해요?' : '전하… 돌쇠가 집에 가겠대요. 저는… 어떻게 해야 해요?', 4)); later(6, () => card(g)); }
      else { ppl.talk(friend, '막동이는 돌아오지 않았어요. 저 혼자 여기서 뭘 지켜요…', 3.8); say('막동이의 자리가 비어 있다', 'emp', 3); later(4.4, () => card(g)); }
      return; }
    ppl.talk(first, g.k === 'n' && T0.heardMur ? '…전하! (북문 군막에서 수군거리던 그 얼굴이다)' : '…들켰다! 전하시다!', 2.6); later(2.8, () => card(g)); }
  function card(g) { const side = Math.round(S.v.mor[g.k]);
    const opts = g.mak ? [
      { ic: '✋', t: '붙잡는다', s: makAlive ? '「같이 있자」 — 막동이와 함께 손을 잡는다' : '「여기 남아라」', gain: '돌쇠가 남는다 · 「싸우자」 쪽으로', loss: '동쪽 군사들 기운 −2', fn: () => decide(g, 'catch') },
      { ic: '🌙', t: '눈감는다', s: makAlive ? '보내 준다 — 막동이가 고개를 숙인다' : '보내 준다', gain: '한 사람이라도 집으로 · 「화친하자」 쪽으로', loss: '동쪽 군사들 −1 · 백성 마음 −1', fn: () => decide(g, 'let') },
      { ic: '👂', t: '이야기를 듣는다', s: makAlive ? '막동이도 같이 듣는다' : '말없이 곁에 앉는다', gain: '군사들 마음이 남아 있으면 남는다', loss: '떠날 수도 있다', fn: () => decide(g, 'talk') }]
      : [
      { ic: '✋', t: '붙잡는다', s: '「성벽으로 돌아가라」', gain: '남는다 · 「싸우자」 쪽으로', loss: `${g.name} 군사들 기운 −2`, fn: () => decide(g, 'catch') },
      { ic: '🌙', t: '눈감는다', s: '못 본 척 등을 돌린다', gain: '떠나는 사람은 집으로 · 「화친하자」 쪽으로', loss: `${g.name} 군사들 −1 · 백성 마음 −1`, fn: () => decide(g, 'let') },
      { ic: '👂', t: '이야기를 듣는다', s: '왜 떠나려는지 묻는다', gain: '군사들 마음이 남아 있으면 남는다', loss: '떠날 수도 있다', fn: () => decide(g, 'talk') }];
    choose(g.mak ? (makAlive ? '막동이의 동무 돌쇠 — 「나는 집에 갈래」' : '막동이의 빈자리 — 돌쇠도 줄을 잡았다') : `${g.name} 성벽 — 줄사다리를 잡은 군사 ${g.n}`, opts, `${g.name} 군사들 기운 ${side} · 쌀 앞으로 ${Math.round(S.v.rice)}날 · 남은 무리 ${G4.filter((q) => !q.res).length}`, { timer: 20, onTimeout: () => decide(g, 'talk') }); }
  function decide(g, k) { const sp = g.ppl[0]; c.meet('ladder');
    if (k === 'catch') { st.caught++; val('mor', { [g.k]: -2 }, '붙잡았다'); val('voice', 5, '떠나는 자를 붙잡았다'); ppl.talk(sp, '…예, 전하. 성벽으로 돌아가겠습니다.', 3); later(3.2, () => resolve(g, 'stay')); return; }
    if (k === 'let') { st.let++; val('mor', { [g.k]: -1 }, '보내 주었다'); val('folk', -1, '떠난 사람'); val('voice', -5, '떠나는 자를 보내 주었다'); ppl.talk(sp, '…고맙습니다, 전하. 잊지 않겠습니다.', 3); later(3.2, () => resolve(g, 'go')); return; }
    st.talk++; ppl.talk(sp, STORY[g.k], 4.2);
    const thr = g.mak ? (makAlive ? 34 : 42) : 40, stay = S.v.mor[g.k] >= thr;
    if (g.mak && makAlive) later(4.4, () => ppl.talk(mak, stay ? '돌쇠야, 전하가 들어 주셨잖아. 조금만 더 같이 있자.' : '돌쇠야…', 3.2));
    later(g.mak && makAlive ? 7.8 : 4.6, () => { ppl.talk(sp, stay ? '…하루만 더 버텨 보겠습니다.' : '…용서하십시오, 전하.', 3); val('mor', { [g.k]: stay ? 1 : -1 }, stay ? '사연을 들어 주었다' : '사연을 들었지만 떠났다'); });
    later(g.mak && makAlive ? 10.8 : 7.6, () => resolve(g, stay ? 'stay' : 'go')); }
  function resolve(g, r) { if (g.res) return; g.res = r; g.resT = S.cht; if (g.st !== 'missed') g.st = 'done'; if (st.talkG === g) { st.talkG = null; S.frozen = false; }
    if (r === 'go') { st.goneN += g.n; g.ppl.forEach((p, i) => { p.goT = S.cht + i * 1.8; p.pose = 'stand'; }); SFX.wind(); }
    else { st.stayN += g.n; g.ppl.forEach((p) => { p.pose = 'stand'; p.tx = g.back[0] + g.lat[0] * p.o; p.tz = g.back[1] + g.lat[1] * p.o; }); later(8, () => { for (const p of g.ppl) p.m.visible = false; if (g.lad) g.lad.visible = false; }); }
    if (g.mak) { st.friend = r === 'stay' ? 'stay' : 'left'; S.tags.makFriend = st.friend; if (makAlive && r === 'go') later(2, () => ppl.talk(mak, g.st === 'missed' ? '돌쇠야…! 전하, 돌쇠가 가 버렸어요…' : '……', 3.4)); if (makAlive && r === 'stay') later(1, () => { if (friend) { friend.tx = mak.x + gE.lat[0] * 1.1; friend.tz = mak.z + gE.lat[1] * 1.1; } }); }
    if (r === 'stay' && g.mak) later(8.2, () => { if (friend && makAlive) friend.m.visible = true; });
    if (G4.every((q) => q.res)) st.endT = S.cht + (r === 'go' ? 8 : 5); }
  function leaveOnOwn(g) { g.st = 'missed'; st.missed++; st.let++; val('mor', { [g.k]: -1 }, '닿기 전에 넘어갔다', true); say(`${g.name} 성벽 — 닿기 전에 넘어갔다`, 'ms' + g.k, 3); resolve(g, 'go'); }
  function dawn() { if (st.ph === 'dawn') return; st.ph = 'dawn'; S.frozen = true; SFX.gong();
    c.setLight({ sun: [0xffc8a0, 0.9], hemi: [0x8a94b4, 0.95, 0x40465a], fog: [0x6a7088, 50, 340], sky: [0x2a3456, 0xc89a8a, 0xffb080, [-0.9, 0.08, 0.2], 0.6], clouds: [0x7a7a90, 0.5], exp: 1.18, snow: [0.04, 0.3] });
    say('동이 튼다', 'dawn', 2.6); later(4, finish);
    /* 채우기 3: 고비 뒤의 조용한 숨 — 아침의 빈자리 */
    later(0.8, () => c.card(st.goneN ? '줄사다리가 걸렸던 자리' : '네 쪽 성벽 — 모두 제자리에', st.goneN ? '눈 위에 발자국만 남았다. 장수 「…그래도 남은 사람이 있습니다, 전하.」' : '장수 「아무도 넘지 않았습니다. 다들 불가에 있습니다.」', 3.2, '새벽 · 빈자리')); }

  /* ───── 할 일 ───── */
  const near = (p, r = 2.8) => Math.hypot(S.px - p[0], S.pz - p[1]) < r;
  const nres = () => G4.filter((g) => g.res).length;
  ch.tasks = () => { const w = waiting()[0];
    return [{ id: 'find', t: '성벽을 넘으려는 군사들을 찾는다', req: true, done: () => G4.every((g) => g.res), at: () => (st.ph === 'night' && w ? w.padP : null), how: () => (w ? `${w.name} 성벽 줄사다리 곁 노란 고리 — 넘어가기까지 ${Math.max(0, Math.ceil(w.appT + LEAVE - S.cht))}초` : '등불을 들고 기다린다 — 다음 줄사다리'), tag: () => (w ? `🪢 ${w.name} 성벽` : ''), n: () => [nres(), 4], wait: !w || st.ph !== 'night' },
      { id: 'dawn', t: '날이 밝는다', req: true, done: () => st.done, at: () => null, how: '', tag: '', wait: true }]; };
  ch.job = () => { if (st.ph !== 'night' || S.frozen) return null; for (const g of G4) if (g.st === 'wait' && near(g.padP)) return { key: 'm' + g.k, label: `🏮 ${g.mak ? '돌쇠에게' : '군사들에게'} 다가간다`, need: 0.6, fn: () => meet(g) }; return null; };
  ch.update = (dt) => {
    nae.tx = S.px + 1.3; nae.tz = S.pz + 1.3; lamp.position.set(S.px, H(S.px, S.pz) + 2.6, S.pz);
    if (gen.m.visible && st.ph === 'night' && S.cht > 14) gen.m.visible = false;
    if (st.ph === 'night') {
      for (const g of G4) if (g.st === 'wait' && S.cht > g.appT + LEAVE) leaveOnOwn(g);
      for (let i = 0; i < 3; i++) { const g = G4[i], n = G4[i + 1]; if (n.st === 'hidden' && g.st !== 'hidden' && ((g.resT > 0 && S.cht > g.resT + 3) || S.cht > g.appT + NEXT)) appear(n); }
      if (st.endT > 0 && S.cht > st.endT) dawn(); }
    for (const g of G4) for (const p of g.ppl) { if (p.goT == null || S.cht < p.goT) continue;
      if (!p.cl) { p.tx = g.foot[0]; p.tz = g.foot[1]; if (Math.hypot(p.x - g.foot[0], p.z - g.foot[1]) < 0.8) { p.cl = 0.001; p.tx = p.x; p.tz = p.z; const y0 = g.y0; p.yAt = () => y0 + p.cl * g.h; } }
      else { p.cl += dt / 2.4; if (p.cl >= 1) { p.m.visible = false; p.goT = null; p.yAt = null; } } }
    for (const g of G4) { pads['g_' + g.k].m.visible = g.st === 'wait'; if (g.lad && g.res === 'go' && S.cht > g.resT + g.n * 1.8 + 4) g.lad.visible = false; }
    S.tension = waiting().length ? Math.min(0.7, 0.25 + Math.max(...waiting().map((g) => (S.cht - g.appT) / LEAVE)) * 0.5) : 0;
  };
  ch.cine = () => { const g = st.talkG; if (!g || !S.frozen) return null;
    let qx = 0, qz = 0; for (const p of g.ppl) { qx += p.x; qz += p.z; } qx /= g.ppl.length; qz /= g.ppl.length; if (g.mak) { qx = (qx * 2 + g.padP[0]) / 3; qz = (qz * 2 + g.padP[1]) / 3; }
    const ix = g.padP[0] - g.foot[0], iz = g.padP[1] - g.foot[1], il = Math.hypot(ix, iz) || 1, p = [qx + ix / il * 8.5 + g.lat[0] * 2.4, qz + iz / il * 8.5 + g.lat[1] * 2.4];
    return { pos: [p[0], H(p[0], p[1]) + 3.2, p[1]], look: [qx, H(qx, qz) + 1.3, qz], fov: 52 }; };
  ch.tags = (put) => {
    for (const g of G4) { const top = ringAt(g.ang, 0.99), ty = H(top[0], top[1]) + WALL_H + 1.4;
      if (g.st === 'wait') put(top[0], ty, top[1], `🪢 ${g.name} — 넘으려는 군사 ${g.n} · ${Math.max(0, Math.ceil(g.appT + LEAVE - S.cht))}초`, 'hot');
      else if (g.res && S.cht < g.resT + 6) put(top[0], ty, top[1], g.res === 'stay' ? `✋ ${g.name} — 남았다` : `🌙 ${g.name} — 넘어갔다`, g.res === 'stay' ? 'good' : ''); }
    if (!makAlive && (gE.st !== 'hidden' || Math.hypot(S.px - empty[0], S.pz - empty[1]) < 30)) put(empty[0], H(empty[0], empty[1]) + 1.6, empty[1], '🧒 막동이 자리 — 비어 있다');
    if (makAlive && mak && gE.st !== 'hidden' && !gE.res) put(mak.x, H(mak.x, mak.z) + 2.4, mak.z, makHurt ? '🧒 막동이(다쳤다)' : '🧒 막동이');
  };
  ch.mini = (g, k, MX, MZ) => { for (const q of G4) { if (q.st === 'hidden') continue; g.fillStyle = q.st === 'wait' ? '#e8a020' : q.res === 'stay' ? '#5ab05a' : '#555'; g.beginPath(); g.arc(MX(q.padP[0]), MZ(q.padP[1]), q.st === 'wait' ? 6 : 4, 0, 6.28); g.fill(); } };
  /* 채우기 3: 무리마다 작은 시계 — 닿기 전에 넘어가면 함께 나설 군사가 준다 */
  for (const g of G4) c.clock({ id: 'grp_' + g.k, total: LEAVE, left: () => g.st === 'wait' ? g.appT + LEAVE - S.cht : null, ok: () => g.st !== 'missed', label: `🪢 ${g.name} 줄사다리`,
    miss: `${g.name} 무리 — 닿기 전에 넘어갔다(그 쪽 군사들 기운 −1)`, who: '장수', hurry: `${g.name} 성벽 — 줄사다리를 내립니다!`, relief: `${g.mak ? '돌쇠' : '군사'} 「…전하!」` });
  ch.bot = { waiting: () => waiting().map((g) => ({ k: g.k, x: g.padP[0], z: g.padP[1], mak: !!g.mak })), groups: () => G4.map((g) => ({ k: g.k, st: g.st, res: g.res })) };

  function finish() {
    if (st.done) return; st.done = true; st.ph = 'end'; S.frozen = false; S.tension = 0;
    const d = { caught: st.caught, let: st.let, talk: st.talk }; S.tags.d38 = d; if (!S.tags.makFriend) S.tags.makFriend = st.friend || 'left';
    const mf = S.tags.makFriend, stayG = G4.filter((g) => g.res === 'stay').length;
    const head = stayG >= 3 ? `넷 가운데 ${stayG} 무리가 남았다` : stayG ? `넷 가운데 ${stayG} 무리만 남았다` : '그 밤, 아무도 남지 않았다';
    const line = `서른여드레째 — 달 없는 밤, 성벽을 넘으려는 무리 넷(붙잡음 ${d.caught} · 보냄 ${d.let} · 이야기 ${d.talk}). 막동이의 동무 돌쇠는 ${mf === 'stay' ? '남았다' : '떠났다'}.`;
    S.tags.diary = { ...(S.tags.diary || {}), d38: line };
    const eLine = makAlive ? (mf === 'stay' ? '동쪽 성벽 — 막동이의 동무 돌쇠가 남았다. 둘이 같은 불가에 앉았다.' : '동쪽 성벽 — 막동이의 동무 돌쇠가 줄을 넘었다. 막동이가 오래 고개를 숙였다.') : (mf === 'stay' ? '동쪽 성벽 — 막동이의 빈자리 곁에 돌쇠가 남았다.' : '동쪽 성벽 — 막동이의 빈자리. 돌쇠도 떠났다.');
    endChapter({ head, v0, t0,
      marks: [{ t: `무리에 닿았다 ${4 - st.missed}/4`, ok: !st.missed }, { t: mf === 'stay' ? '돌쇠가 남았다' : '돌쇠가 떠났다', ok: mf === 'stay' }, { t: `이야기를 들었다 ${d.talk}`, ok: d.talk > 0 }, { t: `넘어간 군사 ${st.goneN}`, ok: st.goneN <= 3 }],
      lines: ['달 없는 밤 — 등불을 들고 성벽 네 쪽을 돌았다. 성 밖 산마다 적의 불이 빼곡했다.',
        `줄사다리를 건 무리 넷 — 붙잡은 무리 ${d.caught} · 보내 준 무리 ${d.let - st.missed} · 이야기를 들은 무리 ${d.talk}.${st.missed ? ` ${st.missed} 무리는 닿기 전에 넘어갔다.` : ''}`,
        `군사 ${st.goneN}명이 성벽을 넘었고, ${st.stayN}명이 남았다.`, eLine,
        ...(T0.heardMur ? ['스무아흐레째 북문 군막에서 수군거리던 얼굴들도 그 밤 성벽에 있었다.'] : [])],
      quotes: [['장수', d.caught ? '붙잡은 자들은 벌하지 않겠습니다. 전하의 뜻이라면.' : '성벽이 비어 갑니다…'], ['김상헌', d.caught >= d.let ? '떠나는 자를 붙잡아야 성이 버팁니다.' : '…이러다 성벽에 아무도 남지 않겠습니다.'], ['최명길', '배고픔이 사람을 성벽 너머로 밉니다. 탓할 수만은 없습니다.'],
        makAlive ? ['막동이', mf === 'stay' ? '돌쇠랑 같이 불을 지킬게요!' : '돌쇠는… 집에 잘 갔을까요?'] : ['돌쇠', mf === 'stay' ? '막동이 몫까지 지킬게요.' : '(빈자리)']],
      morning: `「밤새 ${st.goneN}명이 성벽을 넘었다. 남은 군사들은 말이 없다.」`,
      pass: [`⚖ 두 목소리 — ${S.v.voice > 15 ? '「싸우자」 쪽' : S.v.voice < -15 ? '「화친하자」 쪽' : '가운데'}`, '🪢 떠난 사람 — 병사 판 서른여드레째 「나는 넘을까」로 이어진다', `🧒 막동이의 동무 돌쇠 — ${mf === 'stay' ? '남았다' : '떠났다'}`],
      hist: '<b>진짜 역사는</b> — 성안은 추위와 배고픔이 심해 견디기 어려웠고, 포위를 뚫을 가능성도 점점 사라졌다. 장졸들은 지쳐 갔다(사회 5-2 지도서 198쪽 참고 글).<br><small>밤에 성벽을 넘어 달아난 군사들 · 줄사다리 · 무리 넷과 그 사연 · 돌쇠 · 모든 숫자는 놀이로 꾸민 것이다(지도서에서 찾지 못했다).</small>' });
  }
  ch.dispose = () => { scene.remove(lamp); for (const L of lights) scene.remove(L); S.frozen = false; S.tension = 0; };
  return ch;
}
