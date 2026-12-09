/* 남한산성 · 보름째 「구원군」(큰판셋 C-5 「15 · 희망을 줬다 뺏는다」 · 이야기 설계 셋째 장)
   맑은 새벽, 남쪽 봉우리에 연기 → 「구원군입니다!」 → 성 안을 깨운다: 처진 깃발을 네 쪽에서 다시 세운다(남쪽은 꼭) →
   남문 안 회의 카드(성문을 열고 나가 앞뒤로 친다 · 성 안에서 기다린다 · 몰래 사람을 보내 길을 알려 준다) →
   남쪽 성벽 위에서 멀리 보기: 고개에서 먼지가 일고 깃발이 엉킨다 — 그리고 우리 깃발이 쓰러진다. 구원군은 무엇을 골라도 진다(역사: 구원군은 청군에 막혀 돕지 못했다).
   고른 것에 따라 값이 갈린다: 나가면 나팔로 제때 불러들이기(먼지 눈금) · 사람을 보내면 멀리 보기로 그 사람을 끝까지 따라가기(따라가면 구원군 일부가 살아 돌아감) · 기다리면 가장 안전.
   넘기는 값: d15 · reliefBack · flags15. 한 줄 가운데 슬래시 두 개 주석 금지. */
export default function d15(c) {
  const { S, THREE, scene, say, cmd, val, pad, pads, ppl, choose, SFX, GATES, PLACES, SIDES, ROAD, path, later, endChapter, H, fort, ART, art, setGates, WALL_H, setScope } = c;
  const P = PLACES, G = GATES.S, v0 = JSON.parse(JSON.stringify(S.v)), t0 = JSON.parse(JSON.stringify(S.tags)), T0 = S.tags;
  const ch = { title: '구원군', place: '남쪽 성벽 · 장대', when: '보름째 · 맑은 새벽', goal: '구원군이 온다 — 성 안을 깨우고, 어떻게 맞을지 고른다', len: 240, idle: '', optHead: '골라서 할 일 — 깃발을 더 세우면 그 쪽 군사들이 힘을 낸다' };
  const st = { ph: 'dawn', raised: { s: 0, e: 0, n: 0, w: 0 }, pick: null, onWall: false, seen: { ours: 0, qing: 0 }, clash: -1, fallen: false, after: false, done: false,
    sortie: -1, cav: 100, horn: null, back: false, runT: -1, track: 0, trackDone: false, trackEnd: false, watchT: 0, makBack: false };
  ch.st = st;
  c.setLight({ sun: [0xffc89a, 1.55], hemi: [0xdfe6f4, 1.25, 0x7a8496], fog: [0xead8cc, 110, 520], sky: [0x6f8fbf, 0xf2d6c0, 0xffc890, [0.85, 0.14, 0.4], 0.8], clouds: [0xffe8d8, 0.45], exp: 1.08, snow: [0.03, 0.2] });

  /* ───── 자리: 남문 안 · 성벽 위 · 성 밖 고개 ───── */
  const dir = [Math.cos(G.ang), Math.sin(G.ang)], perp = [-dir[1], dir[0]];
  const at = (d, p) => [G.x + dir[0] * d + perp[0] * p, G.z + dir[1] * d + perp[1] * p];
  const council = [G.ix - dir[0] * 7 + perp[0] * 3, G.iz - dir[1] * 7 + perp[1] * 3];
  const wallPad = [G.ix - dir[0] * 2, G.iz - dir[1] * 2];
  S.px = council[0] - dir[0] * 10 - perp[0] * 4; S.pz = council[1] - dir[1] * 10 - perp[1] * 4; S.pdir2 = Math.atan2(dir[0], dir[1]); ch.yaw = S.pdir2 + Math.PI;
  /* 깃발 세울 자리: 네 문 안쪽 성벽 아래 */
  const FL = SIDES.map((sd) => { const g = Object.values(GATES).find((q) => q.side === sd.k), ix = g.ix - Math.cos(g.ang) * 3, iz = g.iz - Math.sin(g.ang) * 3, tx = -Math.sin(g.ang) * 6, tz = Math.cos(g.ang) * 6; return { k: sd.k, name: sd.name, x: ix + tx, z: iz + tz, g }; });
  for (const f of FL) pad('f_' + f.k, f.x, f.z, f.k === 's' ? 0xffcf4d : 0x8ad0ff, 2.2);
  pad('council', council[0], council[1], 0xffcf4d, 2.6);
  const RELIEF0 = at(300, 120), BATTLE = at(225, 46), QING0 = at(250, -150), RETREAT = at(330, 170);
  const eyeP = [G.x + dir[0] * 1.2, H(G.x, G.z) + WALL_H + 3.6, G.z + dir[1] * 1.2];
  const brg = (x, z) => Math.atan2(x - eyeP[0], z - eyeP[2]), pit = (x, y, z) => Math.atan2(y - eyeP[1], Math.hypot(x - eyeP[0], z - eyeP[2]));

  /* ───── 연기 · 먼지(부드러운 동그라미 한 장) ───── */
  const puffTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); })();
  const own = [];
  function puff(x, y, z, s, col, op) { const m = new THREE.SpriteMaterial({ map: puffTex, color: col, transparent: true, opacity: op, depthWrite: false, fog: true }); const sp = new THREE.Sprite(m); sp.position.set(x, y, z); sp.scale.set(s, s, 1); scene.add(sp); own.push(sp); return sp; }
  const smoke = []; for (const [d, p] of [[330, 140], [310, 70], [345, 30]]) { const [x, z] = at(d, p), y0 = H(x, z); for (let i = 0; i < 12; i++) smoke.push({ sp: puff(x, y0 + i * 4, z, 6 + i * 1.6, 0xd8d2cc, 0.55 - i * 0.035), x, z, y0, i }); }
  const dust = []; for (let i = 0; i < 18; i++) { const sp = puff(BATTLE[0], H(BATTLE[0], BATTLE[1]) + 2, BATTLE[1], 8, 0xcdbca0, 0); dust.push({ sp, a: Math.random() * 6.28, r: 4 + Math.random() * 18, k: Math.random() }); }

  /* ───── 군대 둘: 우리 구원군(붉은 · 파란 깃발) · 청군(누런 깃발) — 멀리서만 ───── */
  function army(col, alt) { const grp = new THREE.Group();
    if (ART.nh_army_flags) grp.add(art('nh_army_flags', { army: col }));
    else { const pole = new THREE.MeshStandardMaterial({ color: 0x5a4030 }), cl = new THREE.MeshStandardMaterial({ color: col, side: THREE.DoubleSide }), body = new THREE.MeshStandardMaterial({ color: 0x2a2620 });
      for (let i = 0; i < 14; i++) { const x = (i % 7 - 3) * 2.4 + (Math.random() - 0.5), z = (Math.floor(i / 7) - 0.5) * 3 + (Math.random() - 0.5); const p = new THREE.Mesh(new THREE.BoxGeometry(0.15, 6, 0.15), pole); p.position.set(x, 3, z); grp.add(p); const f = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), cl); f.position.set(x + 0.7, 5.2, z); grp.add(f); }
      const b = new THREE.Mesh(new THREE.BoxGeometry(17, 1.4, 7), body); b.position.y = 0.7; grp.add(b); }
    grp.scale.setScalar(alt ? 2.8 : 2.4); scene.add(grp); own.push(grp); return grp; }
  const OURC = 0xc8402e, QINGC = 0xd8b23a;
  const ours = army(OURC), ours2 = army(0x2f5fa8), qing = army(QINGC, true), qing2 = army(QINGC);
  const A = { ours: { g: ours, g2: ours2, x: RELIEF0[0], z: RELIEF0[1] }, qing: { g: qing, g2: qing2, x: QING0[0], z: QING0[1] } };
  function placeArmy(a, ry) { const y = H(a.x, a.z); a.g.position.set(a.x, y, a.z); a.g.rotation.y = ry; a.g2.position.set(a.x + perp[0] * 14 + dir[0] * 10, H(a.x + perp[0] * 14 + dir[0] * 10, a.z + perp[1] * 14 + dir[1] * 10), a.z + perp[1] * 14 + dir[1] * 10); a.g2.rotation.y = ry; }
  placeArmy(A.ours, Math.atan2(-dir[0], -dir[1])); placeArmy(A.qing, Math.atan2(perp[0], perp[1]));
  for (const a of [A.ours, A.qing]) { a.g.visible = a.g2.visible = false; }
  const fallen = []; function fallFlags(n) { for (let i = 0; i < n; i++) { const x = BATTLE[0] + (Math.random() - 0.5) * 26, z = BATTLE[1] + (Math.random() - 0.5) * 14, y = H(x, z); let m;
      if (ART.nh_flag_fallen) m = art('nh_flag_fallen', { army: i % 2 ? OURC : 0x2f5fa8 }); else { m = new THREE.Group(); const p = new THREE.Mesh(new THREE.BoxGeometry(5, 0.15, 0.15), new THREE.MeshStandardMaterial({ color: 0x5a4030 })); p.position.y = 0.2; m.add(p); const f = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, 1.1), new THREE.MeshStandardMaterial({ color: i % 2 ? OURC : 0x2f5fa8 })); f.position.set(2.2, 0.15, 0.6); m.add(f); }
      m.scale.setScalar(2.2); m.position.set(x, y + 0.3, z); m.rotation.y = Math.random() * 6.28; scene.add(m); own.push(m); fallen.push(m); } }

  /* ───── 사람 ───── */
  const gen = ppl.cast('gen', council[0] + perp[0] * 2.4, council[1] + perp[1] * 2.4, 0); gen.look = 'me';
  const kim = ppl.cast('kim', council[0] - perp[0] * 2.6 - dir[0] * 1.5, council[1] - perp[1] * 2.6 - dir[1] * 1.5, 0), choi = ppl.cast('choi', council[0] - perp[0] * 1 - dir[0] * 3, council[1] - perp[1] * 1 - dir[1] * 3, 0);
  kim.look = choi.look = 'me';
  const nae = ppl.cast('nae', S.px + 1.4, S.pz + 1.4, 0); nae.quiet = true; nae.speed = 6;
  const run = ppl.cast('run', G.ix + perp[0] * 2, G.iz + perp[1] * 2, 0); run.speed = 6.5; run.quiet = true;
  const flagSol = FL.flatMap((f) => [[1.6, 0.8], [-1.4, 1.2]].map(([a, b]) => { const p = ppl.cast('sol', f.x + a, f.z + b, 0, { spear: true }); p.pose = 'shiver'; p.side = f.k; p.look = 'me'; return p; }));
  const sortie = Array.from({ length: 8 }, (_, i) => { const p = ppl.cast('sol', G.ix - dir[0] * (4 + (i >> 1) * 1.6) + perp[0] * ((i % 2) * 2 - 1), G.iz - dir[1] * (4 + (i >> 1) * 1.6) + perp[1] * ((i % 2) * 2 - 1), 0, { spear: true }); p.speed = 4.4; p.quiet = true; p.m.visible = false; p.i = i; return p; });
  const scout = ppl.cast('run', G.ix, G.iz, 0); scout.speed = 5.4; scout.quiet = true; scout.m.visible = false;
  const mak = ppl.cast('mak', G.ox + dir[0] * 30, G.oz + dir[1] * 30, 0); mak.m.visible = false; mak.speed = 5.2;
  const road = path(ROAD), sG = road.sOf(G.x, G.z)[0];

  /* 깃발: 들기 전에는 네 쪽 다 처졌다 — 세운 쪽만 선다(hud 가 다시 그려도 날마다 덮어씀) */
  function flagState() { const m = {}; for (const f of FL) m[f.k] = st.raised[f.k] || st.ph === 'done' ? 80 : st.ph === 'dawn' ? 20 : 20; if (st.fallen) for (const k in m) if (!st.raised[k]) m[k] = 20; fort.setFlags(m); }

  ch.start = () => {
    S.frozen = true;
    say('새벽 — 남쪽 봉우리에 연기가 오른다', 'dw0', 3);
    later(3.2, () => { run.tx = council[0] + perp[0] * 1.5; run.tz = council[1] + perp[1] * 1.5; SFX.hoof(); });
    later(4.6, () => ppl.talk(run, '남쪽에서 우리 군사가 올라오고 있습니다! 구원군입니다!', 3.4));
    later(7.6, () => { SFX.good(); cmd('내관', '전하, 성 안이 술렁입니다. 처진 깃발부터 다시 세우시지요!', 3.6); });
    later(9.4, () => { S.frozen = false; st.ph = 'flags'; say('네 쪽 깃발 — 남쪽은 꼭, 나머지는 골라서. 다 세우면 남문 안 회의로', 'fl0', 3.6); });
  };
  ch.cine = () => {
    if (st.ph === 'dawn') { const y = H(G.x, G.z) + WALL_H + 5; const [sx, sz] = at(320, 80); return { pos: [G.x - dir[0] * 9 - perp[0] * 6, y + 2.5, G.z - dir[1] * 9 - perp[1] * 6], look: [sx, H(sx, sz) + 26, sz], fov: 40 }; }
    if (st.onWall && !S.scoping) { const y = H(G.x, G.z) + WALL_H + 2; return { pos: [G.x - dir[0] * 7 + perp[0] * 3, y + 3.4, G.z - dir[1] * 7 + perp[1] * 3], look: [BATTLE[0], H(BATTLE[0], BATTLE[1]) + 10, BATTLE[1]], fov: 50 }; }
    return null; };
  ch.eye = () => (st.onWall ? eyeP : null);
  ch.scopeYaw = () => (st.runT >= 0 && !st.trackEnd ? brg(scout.x, scout.z) : brg(BATTLE[0], BATTLE[1]));
  ch.scopePitch = pit(BATTLE[0], H(BATTLE[0], BATTLE[1]) + 9, BATTLE[1]);
  ch.scopeHint = '← → 로 남쪽 고개를 둘러보기';
  ch.hideMe = false;

  /* 멀리 보기 과녁: 우리 깃발 · 청 깃발 · (사람을 보냈으면) 달리는 전령 */
  const tO = c.addTarget({ x: A.ours.x, y: 0, z: A.ours.z, need: 1.2, wide: 0.12, range: 700, labelY: 9, off: () => !st.onWall || !A.ours.g.visible || st.fallen,
    label: () => (st.clash >= 0 ? '🚩 우리 구원군 — 깃발이 엉킨다' : '🚩 우리 구원군'), line: () => (st.clash >= 0 ? '먼지 속에서 깃발이 엉킨다…' : '고개를 넘어 우리 깃발이 온다!'), onSeen: () => { st.seen.ours = 1; c.meet('relief'); } });
  const tQ = c.addTarget({ x: A.qing.x, y: 0, z: A.qing.z, need: 1.2, wide: 0.12, range: 700, labelY: 10, cls: 'hot', off: () => !st.onWall || !A.qing.g.visible,
    label: () => '🟨 청군', line: () => '옆 골짜기에서 누런 깃발이 내려온다 — 구원군 옆구리로', onSeen: () => { st.seen.qing = 1; } });
  const tR = c.addTarget({ x: G.x, y: 0, z: G.z, need: 5, wide: 0.1, range: 700, labelY: 3, off: () => st.runT < 0 || st.trackEnd,
    label: () => `🏃 우리 전령 — ${Math.min(100, Math.round((tR.t || 0) / 5 * 100))}%`, line: () => '골짜기를 따라 내려간다 — 놓치지 말자', onSeen: () => { st.trackDone = true; } });

  /* ───── 고르기 ───── */
  function openCouncil() { st.ph = 'card'; S.frozen = true; S.px = council[0]; S.pz = council[1];
    ppl.talk(gen, '구원군이 고개 아래까지 왔습니다! 어찌하시겠습니까?', 3.2);
    later(1.4, () => ppl.talk(kim, '지금입니다! 문을 열고 나가 앞뒤로 치십시오!', 3));
    later(2.8, () => ppl.talk(choi, '성 밖은 청군 천지입니다. 기다리며 길만 알려 주시지요.', 3.2));
    later(4.3, () => choose('구원군이 온다 — 어떻게 맞을까?', [
      { ic: '⚔', t: '성문을 열고 나가 앞뒤로 친다', s: '남문 군사 여덟이 산길로', gain: '「싸우자」 쪽이 힘을 얻는다 · 크게 도울 수도', loss: '나간 군사가 돌아오지 못할 수 있다 · 나팔을 제때 불어야', fn: () => pick('out') },
      { ic: '🏯', t: '성 안에서 기다린다', s: '성벽 위에서 지켜본다', gain: '잃는 것이 가장 적다', loss: '구원군은 혼자 싸운다', fn: () => pick('wait') },
      { ic: '🏃', t: '몰래 사람을 보내 길을 알려 준다', s: '날랜 전령 하나가 골짜기로', gain: '길을 알면 구원군 일부라도 살아 돌아갈 수 있다', loss: '멀리 보기로 끝까지 따라가야 한다 · 놓치면 헛걸음', fn: () => pick('send') }], `보름째 아침 · 군사들 기운 ${Math.round(c.avg(S.v.mor))} · 쌀 앞으로 ${Math.round(S.v.rice)}날`)); }
  function pick(k) { st.pick = k; S.tags.d15 = k; st.ph = 'wall'; st.onWall = true; S.frozen = true; S.px = wallPad[0]; S.pz = wallPad[1];
    for (const a of [A.ours, A.qing]) a.g.visible = a.g2.visible = true;
    if (k === 'out') { val('voice', 6, '나가서 치자'); setGates({ S: true }); fort.doors.S.set(1); SFX.door(); cmd('장수', '남문을 열어라! 나가서 구원군을 맞는다!', 3); st.sortie = 0; for (const p of sortie) p.m.visible = true; }
    if (k === 'wait') { val('voice', -2, '기다린다'); cmd('장수', '성벽을 지켜라. 구원군을 지켜본다!', 3); later(2, () => say('<kbd>Space</kbd> 꾹 — 남쪽 고개를 멀리 본다', 'sc0', 3)); }
    if (k === 'send') { cmd('장수', '날랜 놈 하나 — 골짜기 길로 내려가 구원군에게 길을 알려라!', 3.2); setGates({ S: true }); fort.doors.S.set(1); later(2.4, () => { st.runT = 0; scout.m.visible = true; scout.x = G.ox; scout.z = G.oz; SFX.door(); say('<kbd>Space</kbd> 꾹 — 달리는 전령을 끝까지 따라가 보자', 'sc1', 3.4); }); }
  }

  /* 나팔 단추(F · 누르기): 성벽 위에서는 늘 가만히 서 있으니 「서 있기」 일로 두지 않는다 */
  const hb = document.createElement('button'); hb.id = 'hornBtn'; hb.innerHTML = '📯 나팔 — 돌아오라! <kbd>F</kbd>';
  hb.style.cssText = 'position:fixed;left:50%;bottom:118px;transform:translateX(-50%);z-index:30;display:none;padding:12px 22px;font:700 18px/1.2 inherit;border-radius:14px;border:2px solid #7a5a1a;background:#f4e2b0;color:#3a2a10;box-shadow:0 4px 0 #7a5a1a;cursor:pointer';
  document.body.appendChild(hb); hb.onclick = () => horn(false);
  const onKey = (e) => { if (e.code === 'KeyF' && hb.style.display !== 'none') horn(false); }; addEventListener('keydown', onKey);
  /* 나팔: 나간 군사들을 불러들인다 */
  function horn(auto) { if (st.horn) return; const cv = st.cav; st.horn = auto ? 'late' : cv > 55 ? 'early' : cv >= 18 ? 'good' : 'late'; st.back = true; SFX.horn();
    cmd('장수', st.horn === 'good' ? '물러나라! — 구원군 앞을 열어 주고 돌아온다!' : st.horn === 'early' ? '벌써? — 군사들이 구원군에 닿지도 못하고 돌아온다' : '늦었다! 청 기병이 문 앞까지!', 3.4);
    for (const p of sortie) { p.tx = G.ix - dir[0] * (4 + (p.i >> 1) * 1.6); p.tz = G.iz - dir[1] * (4 + (p.i >> 1) * 1.6); p.speed = st.horn === 'late' ? 3.4 : 5.2; }
    if (st.horn === 'good') { val('mor', { s: -3 }, '나갔다 돌아왔다'); val('folk', 2, '성 밖까지 나가 싸웠다는 소문'); }
    if (st.horn === 'early') val('mor', { s: -3 }, '헛걸음');
    if (st.horn === 'late') { val('mor', { s: -8, e: -2, w: -2 }, '늦게 돌아왔다'); val('siege', 1, '청 기병이 문 앞까지 왔다'); }
    later(7, () => { setGates({ S: false }); fort.doors.S.set(0); SFX.door(); for (const p of sortie) p.m.visible = false; }); }

  ch.tasks = () => {
    const L = [];
    for (const f of FL) L.push({ id: 'f_' + f.k, t: `${f.name} 깃발을 다시 세운다`, req: f.k === 's', done: () => !!st.raised[f.k], gone: () => !st.raised[f.k] && st.ph !== 'flags' && st.ph !== 'dawn', at: () => (st.ph === 'flags' && !st.raised[f.k] ? [f.x, f.z] : null), how: '고리에 가만히 서기 — 군사들이 함께 깃대를 든다', tag: `🚩 ${f.name}`, wait: st.ph === 'dawn' });
    L.push({ id: 'council', t: '남문 안 회의 — 구원군을 어떻게 맞을까', req: true, done: () => !!st.pick, at: () => (st.ph === 'flags' && st.raised.s ? council : null), how: () => `깃발 ${Object.values(st.raised).filter(Boolean).length}/4 — 더 세우거나 회의로`, tag: '🏯 남문 회의', wait: st.ph === 'dawn' || (st.ph === 'flags' && !st.raised.s) || st.ph === 'card' });
    if (st.pick === 'out') L.push({ id: 'horn', t: '나팔을 불어 나간 군사들을 불러들인다', req: true, done: () => !!st.horn, at: () => (st.sortie >= 6 && !st.horn ? wallPad : null), how: () => `<kbd>F</kbd> 또는 📯 단추 — 청 기병 먼지 ${Math.max(0, Math.round(st.cav))} · 너무 이르면 헛걸음, 늦으면 문 앞까지`, tag: '📯 나팔', wait: st.sortie < 6, n: null });
    if (st.pick === 'send') L.push({ id: 'track', t: '멀리 보기로 전령을 끝까지 따라간다', req: true, done: () => st.trackDone, gone: () => st.trackEnd && !st.trackDone, at: () => (st.runT >= 0 && !st.trackEnd ? wallPad : null), how: '<kbd>Space</kbd> 꾹 — ← → 로 달리는 사람을 따라가기', tag: '🏃 전령', wait: st.runT < 0 });
    L.push({ id: 'watch', t: '남쪽 고개를 멀리 본다 — 우리 깃발과 청 깃발', req: true, done: () => st.fallen, at: () => (st.ph === 'watch' ? wallPad : null), how: '<kbd>Space</kbd> 꾹 — 남쪽 고개', tag: '🔭 남쪽 고개', n: () => [st.seen.ours + st.seen.qing, 2], wait: st.ph !== 'watch' && !st.fallen });
    L.push({ id: 'after', t: '성 안이 조용해진다', req: true, done: () => st.done, at: () => null, how: '', tag: '', wait: !st.done });
    return L; };
  const near = (x, z, r = 2.6) => Math.hypot(S.px - x, S.pz - z) < r;
  ch.job = () => {
    if (st.ph === 'flags') { for (const f of FL) if (!st.raised[f.k] && near(f.x, f.z)) return { key: 'f' + f.k, label: `🚩 ${f.name} 깃발을 세운다`, need: 1.6, fn: () => raise(f.k) };
      if (st.raised.s && near(council[0], council[1], 3)) return { key: 'cc', label: '🏯 회의를 연다', need: 0.6, fn: openCouncil }; }
    return null; };
  function raise(k, quiet) { st.raised[k] = 1; const f = FL.find((q) => q.k === k); val('mor', { [k]: quiet ? 2 : 4 }, '깃발이 다시 섰다'); SFX.good();
    for (const p of flagSol) if (p.side === k) { p.pose = 'stand'; ppl.talk(p, k === 's' ? '구원군이다! 깃발을 올려라!' : '우리 쪽도 섰다!', 2.4); }
    if (!quiet) say(`${f.name} 깃발이 다시 섰다`, 'fr' + k, 2); }

  ch.update = (dt) => {
    flagState(); nae.tx = S.px + 1.4; nae.tz = S.pz + 1.4;
    const t = S.t;
    for (const q of smoke) { const k = (t * 0.08 + q.i / 12) % 1; q.sp.position.set(q.x + Math.sin(t * 0.3 + q.i) * 3 * k, q.y0 + k * 48, q.z); const s = 6 + k * 20; q.sp.scale.set(s, s, 1); q.sp.material.opacity = (st.fallen ? 0.25 : 0.5) * (1 - k); }
    /* 군대가 고개를 따라 다가온다 */
    if (st.onWall && !st.fallen) { const toB = (a, tgt, sp) => { const dx = tgt[0] - a.x, dz = tgt[1] - a.z, d = Math.hypot(dx, dz); if (d > 1) { const v = Math.min(d, sp * dt); a.x += dx / d * v; a.z += dz / d * v; } return d; };
      const dO = toB(A.ours, BATTLE, 5.2), dQ = toB(A.qing, [BATTLE[0] - perp[0] * 10, BATTLE[1] - perp[1] * 10], 7.5);
      placeArmy(A.ours, Math.atan2(BATTLE[0] - RELIEF0[0], BATTLE[1] - RELIEF0[1])); placeArmy(A.qing, Math.atan2(BATTLE[0] - QING0[0], BATTLE[1] - QING0[1]));
      tO.x = A.ours.x; tO.z = A.ours.z; tO.y = H(A.ours.x, A.ours.z); tQ.x = A.qing.x; tQ.z = A.qing.z; tQ.y = H(A.qing.x, A.qing.z);
      if (st.ph === 'watch' && st.clash < 0 && ((st.seen.ours && st.seen.qing) || st.watchT > 26) && dO < 14 && dQ < 24) { st.clash = 0; S.tension = 0.6; if (!st.seen.ours || !st.seen.qing) { st.seen.ours = st.seen.qing = 1; st.lateSee = true; cmd('장수', '전하, 저기 고개를 보십시오!', 3); } else say('먼지가 인다 — 깃발이 엉킨다', 'cl0', 2.6); } }
    if (st.ph === 'watch') st.watchT += dt;
    if (st.clash >= 0 && !st.fallen) { st.clash += dt; for (const d of dust) { d.a += dt * (0.3 + d.k * 0.4); const x = BATTLE[0] + Math.cos(d.a) * d.r, z = BATTLE[1] + Math.sin(d.a) * d.r * 0.6; d.sp.position.set(x, H(x, z) + 3 + d.k * 6 + Math.sin(t * 2 + d.r) * 1.5, z); const s = 10 + d.k * 14; d.sp.scale.set(s, s, 1); d.sp.material.opacity = Math.min(0.75, st.clash / 3) * (0.55 + 0.3 * d.k); }
      A.ours.g.rotation.z = Math.sin(t * 7) * 0.05; A.qing.g.rotation.z = Math.cos(t * 6) * 0.05;
      if (st.clash > 9 && !st.revOn) { st.revOn = true; c.reveal('먼지 속에 깃발이 엉킨다 — 구원군이 청군을 뚫을까…', '…우리 깃발이 쓰러진다. 구원군은 청군에 막혔다.', fall, { hold: 3.2 }); } }
    if (st.topple != null && st.topple >= 0) { st.topple += dt; const k = Math.min(1.0, st.topple * 0.4); A.ours.g.rotation.z = k; A.ours.g2.rotation.z = -k * 0.8; if (st.topple > 3) st.topple = -1; }
    if (st.fallen && !st.after) for (const d of dust) d.sp.material.opacity = Math.max(0, d.sp.material.opacity - dt * 0.08);
    /* 나간 군사들: 산길로 내려갔다가 나팔에 돌아온다 */
    if (st.sortie >= 0 && !st.back) { st.sortie += dt; for (const p of sortie) { const s = Math.max(0, sG - Math.min(60, st.sortie * 4.2) - (p.i >> 1) * 2.2), [x, z] = road.at(s); p.tx = x + perp[0] * ((p.i % 2) * 2 - 1); p.tz = z + perp[1] * ((p.i % 2) * 2 - 1); }
      if (st.sortie >= 6) { st.cav -= dt * 6.5; const g = document.getElementById('gauge'); g.style.display = 'block'; g.querySelector('.lt').textContent = st.cav > 55 ? `🐎 청 기병 먼지 ${Math.round(st.cav)} — 아직 이르다` : st.cav >= 18 ? `📯 지금! 청 기병 먼지 ${Math.round(st.cav)}` : `🐎 청 기병이 코앞이다! ${Math.max(0, Math.round(st.cav))}`; g.querySelector('i').style.width = Math.max(0, st.cav) + '%'; g.querySelector('.fl').textContent = '먼지 눈금이 노란 칸(18~55)일 때 나팔 — 구원군 앞을 열어 주고 돌아온다'; g.className = 'gauge' + (st.cav < 55 ? ' hot' : '');
        if (st.cav <= 0) horn(true); } }
    if (st.back) { const g = document.getElementById('gauge'); if (g) g.style.display = 'none'; if (!st.watchStarted && st.sortie >= 0) { st.watchStarted = true; later(3, () => { st.ph = 'watch'; say('<kbd>Space</kbd> 꾹 — 남쪽 고개를 멀리 본다', 'sc2', 3); }); } }
    /* 전령: 골짜기를 따라 구원군 쪽으로 */
    if (st.runT >= 0 && !st.trackEnd) { st.runT += dt; const k = Math.min(1, st.runT / 17), a = [G.ox, G.oz], m = at(120, 70); const x = k < 0.5 ? a[0] + (m[0] - a[0]) * k * 2 : m[0] + (A.ours.x - m[0]) * (k - 0.5) * 2, z = k < 0.5 ? a[1] + (m[1] - a[1]) * k * 2 : m[1] + (A.ours.z - m[1]) * (k - 0.5) * 2;
      scout.x = scout.tx = x; scout.z = scout.tz = z; tR.x = x; tR.z = z; tR.y = H(x, z) + 1;
      if (st.trackDone || st.runT > 19) { st.trackEnd = true; scout.m.visible = false; setGates({ S: false }); fort.doors.S.set(0);
        if (st.trackDone) { S.tags.reliefBack = 1; val('mor', 2, '길을 알렸다'); cmd('장수', '전령이 구원군에 닿았습니다! 길을 알려 주었습니다.', 3.4); } else { S.tags.reliefBack = 0; val('mor', -2, '전령을 놓쳤다'); cmd('장수', '…전령이 골짜기에서 보이지 않습니다. 길을 잃었나 봅니다.', 3.4); }
        later(2.4, () => { st.ph = 'watch'; say('<kbd>Space</kbd> 꾹 — 남쪽 고개를 멀리 본다', 'sc3', 3); }); } }
    if (st.pick === 'wait' && st.ph === 'wall') st.ph = 'watch';
    hb.style.display = st.pick === 'out' && st.sortie >= 6 && !st.horn && S.mode === 'play' ? 'block' : 'none';
    for (const f of FL) pads['f_' + f.k].m.visible = st.ph === 'flags' && !st.raised[f.k];
    pads.council.m.visible = st.ph === 'flags' && !!st.raised.s;
  };
  function fall() { st.fallen = true; S.tension = 0; SFX.gong();
    const back = S.tags.reliefBack ? 1 : 0;
    A.ours.g2.visible = false; if (back) { A.ours.x = RETREAT[0]; A.ours.z = RETREAT[1]; placeArmy(A.ours, 0); A.ours.g2.visible = false; A.ours.g.scale.setScalar(1.4); } else { st.topple = 0; A.ours.g2.visible = true; }
    fallFlags(back ? 5 : 9); fort.setFlags({ n: 20, e: 20, s: 20, w: 20 });
    if (!S.scoping) setScope(true); S.scopeYaw = brg(BATTLE[0], BATTLE[1]); S.scopePitch = ch.scopePitch;
    cmd('장수', back ? '…우리 깃발이 쓰러집니다. 그래도 한 무리는 골짜기 길로 빠져나갑니다!' : '…우리 깃발이 쓰러집니다. 구원군이… 무너졌습니다.', 4);
    val('mor', -6, '구원군이 졌다'); val('folk', -4, '희망이 꺼졌다'); if (S.v.siege < 3) val('siege', 3 - S.v.siege, '이제 올 사람이 없다');
    later(4.4, () => { setScope(false); st.after = true; st.ph = 'after'; ppl.talk(kim, '…', 2); later(1.6, () => ppl.talk(choi, '이제 올 사람이 없습니다.', 3));
      if (T0.makOut) { st.makBack = true; mak.m.visible = true; mak.x = G.ix - dir[0] * 3; mak.z = G.iz - dir[1] * 3; mak.tx = wallPad[0] + perp[0] * 1.6; mak.tz = wallPad[1] + perp[1] * 1.6; later(2.6, () => ppl.talk(mak, '전하! 막동이 돌아왔습니다! 고개 너머에서 구원군과 함께 있다가… 길을 돌아 겨우 왔습니다.', 4)); }
      later(T0.makOut ? 7.4 : 4.6, finish); }); }

  ch.tags = (put) => {
    if (st.ph === 'flags') { for (const f of FL) if (!st.raised[f.k] && Math.hypot(S.px - f.x, S.pz - f.z) < 140) put(f.x, H(f.x, f.z) + 3.2, f.z, `🚩 ${f.name} 깃발`, f.k === 's' ? '' : 'good'); if (st.raised.s) put(council[0], H(council[0], council[1]) + 3.2, council[1], '🏯 남문 회의'); }
    if (st.onWall && !S.scoping && !st.fallen) put(BATTLE[0], H(BATTLE[0], BATTLE[1]) + 14, BATTLE[1], st.clash >= 0 ? '💨 먼지 — 깃발이 엉킨다' : '⛰ 남쪽 고개', st.clash >= 0 ? 'hot' : '');
  };
  ch.mini = (g, k, X, Z) => { if (st.ph === 'flags') for (const f of FL) { if (st.raised[f.k]) continue; g.fillStyle = f.k === 's' ? '#e8a020' : '#3a8ad0'; g.beginPath(); g.arc(X(f.x), Z(f.z), 5, 0, 6.28); g.fill(); } };
  /* 채우기 3: 전령을 멀리 보기로 따라갈 시간 */
  c.clock({ id: 'track', total: 19, left: () => st.runT >= 0 && !st.trackEnd ? 19 - st.runT : null, ok: () => !!st.trackDone, label: '🏃 전령이 골짜기로 사라지기 전에',
    miss: '전령을 놓친다 — 구원군은 길을 모른다(군사들 기운 −2)', who: '장수', hurry: '전하, 전령이 골짜기 끝에 닿습니다!', relief: '장수 「닿았다! 길을 알렸습니다!」' });
  ch.timeK = () => (st.ph === 'flags' ? Math.max(0, 1 - (S.cht - 9.4) / 120) : 1);

  ch.assist = (lv) => {
    if (lv === 1) { cmd('내관', st.ph === 'flags' ? (!st.raised.s ? '전하, 남문 곁 깃발부터 세우시지요!' : '전하, 회의가 기다립니다 — 남문 안으로.') : '전하, 남쪽 고개를 보시지요.', 3); return; }
    if (st.ph === 'flags') { if (!st.raised.s) { raise('s', true); ppl.talk(gen, '제가 남쪽 깃발을 세웠습니다. 전하, 회의를 여시지요.', 3); } else { S.px = council[0]; S.pz = council[1]; openCouncil(); } } };

  function finish() {
    st.done = true; st.ph = 'done';
    const V = S.v, k = st.pick, nR = Object.values(st.raised).filter(Boolean).length, back = !!S.tags.reliefBack;
    S.tags.flags15 = nR;
    const kn = { out: '성문을 열고 나가 앞뒤로 치게 했다', wait: '성 안에서 기다렸다', send: '몰래 사람을 보내 길을 알려 주었다' }[k];
    const hn = { good: '나팔을 제때 불어 군사들을 불러들였다', early: '나팔을 너무 일찍 불어 헛걸음했다', late: '나팔이 늦어 청 기병이 문 앞까지 왔다' }[st.horn] || '';
    const head = k === 'send' && back ? '한 무리는 살아 돌아갔다' : k === 'out' && st.horn === 'good' ? '나갔다가 모두 돌아왔다' : k === 'out' && st.horn === 'late' ? '희망을 쫓다 더 잃었다' : nR >= 3 ? '깃발은 섰지만, 구원군은 무너졌다' : '구원군이 고개에서 무너졌다';
    S.tags.diary = { ...(S.tags.diary || {}), d15: `보름째 — 남쪽 봉우리에 구원군이 왔다. 깃발 ${nR}/4을 다시 세우고, ${kn}${k === 'out' ? ` — ${hn}` : ''}${k === 'send' ? (back ? ' — 전령이 닿아 구원군 한 무리가 골짜기로 빠져나갔다' : ' — 전령을 놓쳤다') : ''}. 그러나 구원군은 고개에서 무너졌다.` };
    endChapter({ head, v0, t0,
      marks: [{ t: `깃발 ${nR}/4`, ok: nR >= 3 }, { t: kn.slice(0, 14), ok: k !== 'out' || st.horn === 'good' }, ...(k === 'out' ? [{ t: hn.slice(0, 14), ok: st.horn === 'good' }] : []), ...(k === 'send' ? [{ t: back ? '전령을 끝까지 봤다' : '전령을 놓쳤다', ok: back }] : []), { t: '구원군은 졌다(역사대로)', ok: true }],
      lines: [`새벽 연기 — 「구원군입니다!」 네 쪽 가운데 ${nR}쪽 깃발을 다시 세웠다.`, `회의 — ${kn}.${k === 'out' ? ` ${hn}.` : ''}${k === 'send' ? (back ? ' 멀리 보기로 전령을 끝까지 따라갔고, 구원군 한 무리가 골짜기 길로 살아 돌아갔다.' : ' 전령이 골짜기에서 보이지 않게 되었다.') : ''}`,
        '성벽 위에서 — 먼지가 일고 깃발이 엉키더니, 우리 깃발이 쓰러졌다. 무엇을 골랐어도 구원군은 이 고개를 넘지 못했다.', ...(st.makBack ? ['막동이가 고개 너머에서 돌아왔다 — 다친 데 없이.'] : [])],
      quotes: [['김상헌', k === 'out' ? '나가 싸운 군사들은 부끄럽지 않습니다.' : '…기다리기만 해서는 성을 지킬 수 없습니다.'], ['최명길', back ? '길을 알려 준 덕에 몇이라도 살았습니다.' : '이제 성 밖에서 올 사람은 없습니다. 다른 길을 생각해야 합니다.'], ['장수', st.horn === 'late' ? '청 기병이 문 앞까지 와서 군사들이 많이 지쳤습니다.' : '성벽은 아직 버팁니다.'], ...(st.makBack ? [['막동이', '구원군 아저씨들이… 끝까지 깃발을 들고 있었어요.']] : [])],
      morning: '「구원군이 고개에서 무너졌다. 이제 올 사람이 없다.」 (⛺ 셋째 칸)',
      pass: [`📜 고른 것 — ${kn} · 병사 판 보름째에 그대로 내려온다`, `🚩 깃발 ${nR}/4 — 세운 쪽 군사들이 힘을 낸다`, ...(back ? ['🏃 살아 돌아간 구원군 한 무리 — 뒤의 날에 소식이 온다'] : [])],
      hist: '<b>진짜 역사는</b> — 남한산성이 포위되자 여러 곳에서 구원군이 올라왔지만, 청군에게 막혀 성을 돕지 못했다. 포위를 뚫을 가능성이 점점 사라졌다(사회 5-2 지도서).<br><small>구원군 장면의 세 선택 · 깃발 세우기 · 나팔 · 전령 · 막동이가 돌아오는 것은 놀이로 꾸민 것이다. 어느 고개에서 어느 날 싸웠는지는 지도서에 나오지 않는다.</small>' });
  }
  ch.dispose = () => { hb.remove(); removeEventListener('keydown', onKey); for (const o of own) { scene.remove(o); if (o.material) o.material.dispose(); } const g = document.getElementById('gauge'); if (g) g.style.display = 'none'; S.frozen = false; S.tension = 0; };
  return ch;
}
