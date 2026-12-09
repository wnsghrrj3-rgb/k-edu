/* 남한산성 · 병사 판 s35 「북문 밖」(설계 큰판셋 C-6 「35일 · 기습」) — 서른닷새째 시린 새벽, 임금 판 d35 「말을 잡다」와 같은 날을 아래에서.
   임금이 고른 것(c.K.d35)대로 겪는다(바꿀 수 없다).
   raid — 막동이는 북문 기습 무리에 선다: 임금이 문 위에서 북을 울리고, 무리와 함께 북쪽 비탈을 내려간다 → 너무 조용하다 · 함정 →
          멀리 기병 · 문 위 「물러나라」 깃발 → 성문으로 뛴다. 오는 길에 강 포수가 눈밭에 넘어진다 — 곁에 서서 일으키면(2초) 함께 돌아온다.
          문은 시간이 되면 닫힌다. 늦으면 성벽을 따라 옆 오솔길 · 줄사다리로 한참 뒤에 들어온다(무서운 장면은 없다).
   horse — 마지막 새벽, 마부와 말을 이끌고 바깥 바람을 쐬어 준다(조용한 작별 · 아무것도 보이지 않는다) → 가마솥 죽 한 동이를 동쪽 성벽 동무들에게.
   half — 곳간 앞 줄에서 반 그릇 → 불가에서 석이 형이 말없이 주먹밥 반을 넣어 준다 → 돌쇠에게 내 것을 나눌 수 있다.
   넘기는 값: kline.s35 · diary.s35 · bond · away.kang(기습에서 일으키지 못하면 — 낮은 학년은 「크게 다쳐 군막에」) · frLine.kang · s35 · s35late. 한 줄 가운데 슬래시 두 개 주석 금지. */
export default function s35(c) {
  const { S, THREE, scene, say, cmd, val, pad, pads, ppl, SFX, GATES, PLACES, FIRES, later, endChapter, H, fort, ART, art, glow, ringAt, setGates, WALL_H, wallD, angD, C, me } = c;
  const clone = (v) => JSON.parse(JSON.stringify(v)), v0 = clone(S.v), t0 = clone(S.tags);
  const K = c.K || {}, KD = ['raid', 'horse', 'half'].includes(K.d35) ? K.d35 : 'raid';
  const ch = { title: '북문 밖', place: { raid: '북문 · 북쪽 비탈', horse: '마구간 · 동쪽 성벽', half: '곳간 앞 · 불가' }[KD], when: '서른닷새째 · 시린 새벽',
    goal: { raid: '북문 기습 — 무리와 함께 나갔다가, 다 같이 돌아온다', horse: '마지막 새벽 — 말을 이끌고, 따뜻한 죽을 동쪽 성벽으로', half: '반 그릇 — 줄을 서고, 동무들과 나눈다' }[KD], len: 240, idle: '' };
  const st = { ph: 'brief', done: false, t: 0, helped: false, kangDown: false, warn: 0, closed: false, closeAt: 0, cap: 0, runT0: 0, late: false, carry: null, ahead: 5, qT: 0, shared: false, graceT: 0, wave: 0, drumT: 0, help: 0, inT: 0 };
  ch.st = st;
  const DAWN = { sun: [0xffd6c0, 1.05], hemi: [0xd2dbec, 1.22, 0x6e7890], fog: [0xcdd2de, 80, 430], sky: [0x7f8fae, 0xead6cc, 0xffd0b0, [0.8, 0.12, 0.3], 0.6], clouds: [0xe8e4ec, 0.7], exp: 1.06, snow: [0.08, 0.5] };
  const BLUE = { sun: [0xc8d0f0, 0.7], hemi: [0x9aa8cc, 1.05, 0x4a5268], fog: [0x9aa4bc, 70, 380], sky: [0x3a4a72, 0xc8b4b4, 0xffc8a0, [0.85, 0.06, 0.3], 0.45], clouds: [0xb8bccc, 0.6], exp: 1.12, snow: [0.12, 0.5] };
  const GREY = { sun: [0xe8ecf6, 1.2], hemi: [0xd8e0ec, 1.28, 0x7a8698], fog: [0xc6cdd8, 100, 500], sky: [0x8a98aa, 0xd6dce4, 0xeeeee8, [-0.3, 0.45, 0.4], 0.15], clouds: [0xdfe4ea, 0.95], exp: 1.05, snow: [0.14, 0.4] };
  c.setLight(KD === 'half' ? GREY : KD === 'horse' ? BLUE : DAWN);

  const objs = [], lights = [], dist = (a, b, x, z) => Math.hypot(a - x, b - z), P = PLACES;
  const M = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.9, ...o });
  const cyl = (rt, rb, h, col, y = 0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 14), M(col)); m.position.y = y + h / 2; m.castShadow = true; return m; };
  const grp = (...ms) => { const g = new THREE.Group(); for (const m of ms) g.add(m); return g; };
  const putA = (n, x, z, ry, s, fb, tints, y) => { const o = fort.put(n, x, z, ry, s, fb, tints, y); if (o) objs.push(o); return o; };
  const spr = (x, y, z, s, col) => { const g = glow(scene, x, y, z, s, col); objs.push(g); return g; };
  const horseFb = () => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.0, 2.0), M(0x6a4a30)); b.position.y = 1.1; const h = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.8, 0.7), M(0x6a4a30)); h.position.set(0, 1.7, 1.1); const lg = [[-0.25, 0.7], [0.25, 0.7], [-0.25, -0.7], [0.25, -0.7]].map(([x, z]) => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.7, 0.16), M(0x4a3420)); l.position.set(x, 0.35, z); return l; }); return grp(b, h, ...lg); };
  const mkHorse = (x, z, ry) => { const h = ART.nh_horse ? art('nh_horse') : horseFb(); h.position.set(x, H(x, z), z); h.rotation.y = ry; scene.add(h); objs.push(h); return h; };
  /* 김 · 연기(부드러운 동그라미) */
  const puffTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); })();
  const puffs = [];
  function puff(x, y, z, s, op, life, rise = 1.2) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xffffff, transparent: true, opacity: op, depthWrite: false })); sp.position.set(x, y, z); sp.scale.set(s, s, 1); scene.add(sp); puffs.push({ sp, op, life, t: 0, s, rise }); }

  /* ───── 동무 셋 ───── */
  const F = (kind, x, z, o) => { const q = ppl.cast(kind, x, z, 0, o); q.quiet = true; q.look = 'me'; return q; };
  const KANG = { name: '강 포수', role: '늙은 포수', hairC: 0xdcd8d0, mood: 'soft' }, DOL = { name: '돌쇠', role: '겁 많은 또래', spear: false, small: 0.92, shirt: 0x8a7050, pants: 0x5a4a3a }, SEOK = { name: '석이 형', role: '말수 적은 형', spear: false, shirt: 0x5a6250, pants: 0x3e443a };
  const hy = (x, z, h) => H(x, z) + h;
  const gauge = (on) => { const g = document.getElementById('gauge'); if (g) { g.style.display = on ? 'block' : 'none'; if (!on) g.className = 'gauge'; } return g; };
  const near = (k, r) => pads[k] && dist(S.px, S.pz, pads[k].x, pads[k].z) < (r || pads[k].r + 0.4);
  let kang, dol, seok;

  /* ═════ 기습(raid) ═════ */
  const G = GATES.N, dir = [Math.cos(G.ang), Math.sin(G.ang)], perp = [-dir[1], dir[0]], at = (d, p = 0) => [G.x + dir[0] * d + perp[0] * p, G.z + dir[1] * d + perp[1] * p], projD = (x, z) => (x - G.x) * dir[0] + (z - G.z) * dir[1];
  const ryOutG = Math.atan2(dir[0], dir[1]), ryInG = ryOutG + Math.PI, FAR = 48, gY = H(G.x, G.z);
  const live = fort.segs.filter((q) => !q.broken), nearSeg = (a) => live.reduce((b, q) => (Math.abs(angD(q.th, a)) < Math.abs(angD(b.th, a)) ? q : b));
  let RG = [], RID = [], king = null, flag = null, drum = null, ladder = null, hidT = [], SP = null, KW = null, kwTop = 0, sideIn = null;
  if (KD === 'raid') {
    /* 북문 밖 비탈의 나무를 이 날만 감춘다(무리와 기병이 숲에 가리지 않게) */
    try { const m4 = new THREE.Matrix4(), v = new THREE.Vector3();
      scene.traverse((o) => { if (!o.isBatchedMesh) return; const n = o.instanceCount || 0; for (let id = 0; id < n; id++) { try { if (!o.getVisibleAt(id)) continue; o.getMatrixAt(id, m4); } catch (e) { continue; } v.setFromMatrixPosition(m4); const d = projD(v.x, v.z), l = (v.x - G.x) * perp[0] + (v.z - G.z) * perp[1];
        const sp0 = ringAt(G.ang + 0.105, 1.1), dS = Math.hypot(v.x - sp0[0], v.z - sp0[1]); if ((d > 5 && d < 125 && Math.abs(l) < 16 + d * 0.45 && wallD(v.x, v.z) > 4) || (dS < 13 && wallD(v.x, v.z) > 1.5)) { o.setVisibleAt(id, false); hidT.push([o, id]); } } }); } catch (e) { console.warn('slope', e); }
    /* 문 위: 임금 · 북 · 「물러나라」 깃발 */
    const sg = nearSeg(G.ang + 0.07); KW = ringAt(G.ang + 0.07, 0.99); kwTop = sg.y + WALL_H;
    king = ppl.cast('king', KW[0], KW[1], ryOutG); king.quiet = true; king.yAt = () => kwTop;
    const dp = ringAt(G.ang + 0.086, 0.99); drum = putA('nh_drum', dp[0], dp[1], ryOutG + Math.PI / 2, 1, () => { const d = cyl(0.5, 0.5, 0.6, 0x9a3a2a); d.rotation.z = Math.PI / 2; d.position.set(0, 1.0, 0); return grp(d); }, null, kwTop);
    const fp = ringAt(G.ang + 0.056, 0.99); flag = putA('nh_flag', fp[0], fp[1], ryOutG + Math.PI / 2, 1.1, () => { const f = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 0.05), M(0xc8402e)); f.position.set(0.8, 4.3, 0); return grp(cyl(0.06, 0.06, 5, 0x6a4a30), f); }, { flag: 0xc8402e }, kwTop);
    /* 무리 열 · 동무 */
    RG = Array.from({ length: 10 }, (_, i) => { const row = i >> 1, sd = i % 2 ? 1 : -1, h0 = at(-10 - row * 1.9, sd * 1.4); const p = ppl.cast('sol', h0[0], h0[1], ryOutG, { spear: true }); p.quiet = true; p.speed = 3.4; p.i = i; p.lat = (i - 4.5) * 1.6; p.wp = null; p.wpi = 0; return p; });
    kang = F('gen', ...at(-21, 1.7), KANG); seok = F('sol', ...at(-21, -1.7), SEOK); dol = F('sol', ...at(-6, 4.2), { ...DOL, spear: true });
    kang.speed = seok.speed = 3.4;
    for (let sgn = -1; sgn <= 1; sgn += 2) for (let j = 0; j < 3; j++) { const s0 = at(88 + j * 4, sgn * (64 + j * 3)); const p = ppl.cast('run', s0[0], s0[1], 0, { shirt: 0x2a3348, pants: 0x1c2030, hat: 'scarf', name: '청 기병' }); p.quiet = true; p.pose = 'sit'; p.yAt = (x, z) => H(x, z) + 1.25; p.speed = 9; p.sg = sgn; p.j = j; p.m.visible = false; p.horse = mkHorse(s0[0], s0[1], 0); p.horse.visible = false; RID.push(p); }
    const s0 = at(-27, 2.4); S.px = s0[0]; S.pz = s0[1]; S.pdir2 = ryOutG; ch.yaw = ryOutG + Math.PI;
    pad('line', ...at(-21, 0), 0xffcf4d, 2.2); pad('kang', 0, 0, 0xffcf4d, 2.4);
    SP = ringAt(G.ang + 0.105, 1.075); sideIn = ringAt(G.ang + 0.105, 0.93); pad('side', SP[0], SP[1], 0xffcf4d, 2.4);
    ch.miniR = [G.x - 90, G.z - 110, G.x + 90, G.z + 50];
  }
  const cen = () => { let x = 0, z = 0, n = 0; for (const p of RG) { x += p.x; z += p.z; n++; } return n ? [x / n, z / n] : at(0, 0); };
  const inside = (x, z) => projD(x, z) < -2.5;
  function steer(p) { if (!p.wp || p.wpi >= p.wp.length) return; const w = p.wp[p.wpi]; p.tx = w[0]; p.tz = w[1]; if (Math.hypot(p.x - w[0], p.z - w[1]) < 0.7) p.wpi++; }
  function lineUp() { if (st.ph !== 'line') return; st.ph = 'drum'; S.frozen = true; st.cineK = 'drum'; const lp = at(-21, 0); S.px = lp[0]; S.pz = lp[1]; S.pdir2 = ryOutG;
    for (let i = 0; i < 6; i++) later(0.3 + i * 0.55, () => SFX.drum(0.6)); later(0.6, () => say('둥— 둥— 문 위에서 임금님이 북을 울린다', 'dr', 3));
    later(2.4, () => { setGates({ N: true }); SFX.door(); }); later(3.6, () => ppl.talk(RG[3], '가자!', 1.8));
    later(4.4, () => { st.cineK = null; S.frozen = false; st.ph = 'down'; st.downT = S.cht;
      for (const p of RG) { p.wp = [at(-2, p.lat * 0.2), at(12, p.lat * 0.45), at(FAR + (p.i % 3) * 2, p.lat)]; p.wpi = 0; p.speed = 3.4; }
      kang.wp = [at(-2, 0.8), at(12, 1.6), at(FAR - 5, 2.4)]; seok.wp = [at(-2, -0.8), at(12, -1.6), at(FAR - 5, -2.4)]; kang.wpi = seok.wpi = 0; kang.look = seok.look = null;
      say('무리와 함께 북쪽 비탈을 내려간다 — 강 포수 곁에 붙어서', 'dn', 3.2); later(2, () => ppl.talk(kang, '앞서지 마라. 내 곁에 있어.', 2.6)); }); }
  function quiet() { if (st.ph !== 'down') return; st.ph = 'quiet'; S.frozen = true; st.cineK = 'quiet'; say('청 진영이 조용하다. …너무 조용하다.', 'q0', 3); later(1.4, () => ppl.talk(RG[6], '…아무도 없나?', 2.2)); later(3.2, trap); }
  function trap() { st.ph = 'trap'; st.cineK = 'trap'; st.trapT = S.cht; SFX.hoof(); later(0.6, () => SFX.hoof()); SFX.horn(); st.wave = 9; st.drumT = 0;
    for (const r of RID) { r.m.visible = true; r.horse.visible = true; const t = at(70 + r.j * 4, r.sg * (24 + r.j * 3)); r.tx = t[0]; r.tz = t[1]; r.speed = 9; }
    cmd('강 포수', '함정이다! 양쪽 숲에서 말 탄 군사들이 온다 — 성문으로 뛰어라!', 3.4); later(1.2, () => say('문 위에서 붉은 깃발 — 「물러나라!」', 'fl', 2.6));
    later(3.6, startRun); }
  function startRun() { st.cineK = null; S.frozen = false; st.ph = 'run'; st.runT0 = S.cht; st.closeAt = S.cht + 27; st.cap = S.cht + 34;
    if (projD(S.px, S.pz) < FAR - 16) { const p = at(FAR - 6, 0.6); S.px = p[0]; S.pz = p[1]; say('(무리에 섞여 비탈 아래까지 내려와 있었다)', 'snap', 2.4); }
    S.pdir2 = ryInG; S.yaw = S.yawT = ryOutG; S.zoom = 1.12;
    RG.forEach((p, k) => { p.speed = 3.0 + p.i * 0.15; p.wp = [at(12, p.lat * 0.3), at(0, p.lat * 0.08), at(-9 - (k % 5) * 1.5, (k % 2 ? 1 : -1) * 2.4)]; p.wpi = 0; });
    seok.speed = 4.2; seok.wp = [at(12, -1), at(0, -0.3), at(-10, -3.4)]; seok.wpi = 0;
    st.kangD = Math.max(20, Math.min(30, projD(S.px, S.pz) - 15)); kang.wp = [at(st.kangD, 2.4)]; kang.wpi = 0; kang.speed = 4.6; kang.x = S.px + perp[0] * 1.6; kang.z = S.pz + perp[1] * 1.6;
    for (const r of RID) { const t = at(62 + r.j * 4, r.sg * (20 + r.j * 3)); r.tx = t[0]; r.tz = t[1]; r.speed = 2.6; }
    gauge(true); say('성문으로! — 북문이 닫히기 전에', 'rn', 2.8); }
  function kangFall() { st.kangDown = true; kang.pose = 'kneel'; kang.wp = null; kang.tx = kang.x; kang.tz = kang.z; SFX.crunch(); ppl.talk(kang, '아이고— 발이…! 막동아, 먼저 가라!', 3.2);
    pads.kang.x = kang.x - dir[0] * 1.2; pads.kang.z = kang.z - dir[1] * 1.2; pads.kang.m.position.set(pads.kang.x, H(pads.kang.x, pads.kang.z) + 0.12, pads.kang.z); later(0.4, () => say('강 포수가 눈밭에 넘어졌다!', 'kf', 2.6)); }
  function helpKang() { if (st.helped || !st.kangDown) return; st.helped = true; kang.pose = 'stand'; kang.speed = 6.2; SFX.good(); val('bond', { kang: 20 }, '넘어진 강 포수를 일으켰다');
    ppl.talk(kang, '…이 녀석. 고맙다. 가자!', 2.4); say('강 포수를 일으켰다 — 함께 성문으로!', 'kh', 2.6); }
  function closeGate() { if (st.closed) return; st.closed = true; setGates({ N: false }); SFX.door(); gauge(false); S.zoom = 1;
    for (const p of RG) if (!inside(p.x, p.z)) { p.wp = null; const q = at(-6, p.lat * 0.3); p.x = p.tx = q[0]; p.z = p.tz = q[1]; }
    for (const r of RID) { const t = at(110, r.sg * 60); r.tx = t[0]; r.tz = t[1]; r.speed = 5; } later(10, () => { for (const r of RID) { r.m.visible = false; r.horse.visible = false; } });
    if (!st.helped) { kang.m.visible = false; }
    if (inside(S.px, S.pz)) { st.ph = 'count'; S.frozen = true; st.cineK = 'count'; const q = at(-7, 0.5); S.px = q[0]; S.pz = q[1]; S.pdir2 = ryOutG;
      if (st.helped) { const k2 = at(-7.4, 2); kang.x = kang.tx = k2[0]; kang.z = kang.tz = k2[1]; kang.wp = null; kang.look = 'me'; }
      const d2 = at(-7.4, -1.6); dol.tx = d2[0]; dol.tz = d2[1]; dol.look = 'me'; const s2 = at(-8.6, -0.4); seok.wp = null; seok.tx = s2[0]; seok.tz = s2[1]; seok.look = 'me';
      later(0.4, () => cmd('장수', '문을 닫아라! …돌아온 얼굴부터 세라!', 3)); later(3.2, () => ppl.talk(dol, '막동아! 살았구나!', 2.6));
      if (st.helped) later(6, () => ppl.talk(kang, '네 덕에 살았다, 막동아. 늙은이를 두고 가지 않았구나.', 3.8));
      else later(6, () => ppl.talk(seok, c.gentle ? '…강 포수 어른은 크게 다쳤대. 동무들이 들것에 실어 군막으로 옮겼어.' : '……강 포수 어른이 안 보인다.', 3.8));
      later(10.4, finish); return; }
    st.ph = 'side'; st.late = true; say('문이 닫혔다! — 성벽을 따라 옆 오솔길로. 작은 문을 두드리자', 'sd', 3.6); if (st.helped) later(2, () => ppl.talk(kang, '저쪽에 작은 문이 있다. 따라와라.', 2.8)); }
  function knock() { if (st.ph !== 'side') return; st.ph = 'ladder'; S.frozen = true; st.cineK = 'ladder'; SFX.knock(); later(1.1, () => SFX.knock());
    const la = G.ang + 0.105, lp = ringAt(la, 1 + 2.3 / c.R(la)), sg = nearSeg(la), top = sg.y + WALL_H;
    /* 원점 = 맨 윗단(갈고리) — 성벽 바깥 낯(고리선 바깥 2.3 m, 빛살로 잰 자리)에 걸려 6 m 아래로 */
    ladder = putA('nh_rope_ladder', lp[0], lp[1], Math.atan2(Math.cos(la), Math.sin(la)) + Math.PI, 1, () => { const g = grp(); for (const s of [-0.22, 0.22]) { const r = cyl(0.03, 0.03, 6, 0xb8a070, -6); r.position.x = s; g.add(r); } for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.08), M(0x7a5a3a)); b.position.y = -0.4 - i * 0.48; g.add(b); } return g; }, null, top);
    if (ladder) ladder.visible = false;
    const dp = ringAt(G.ang + 0.112, 0.995); dol.x = dol.tx = dp[0]; dol.z = dol.tz = dp[1]; dol.yAt = () => top; dol.look = 'me';
    later(1.6, () => ppl.talk(dol, '막동아?! 거기 있었어? 줄사다리 내려 줄게!', 3)); later(3.4, () => { if (ladder) ladder.visible = true; SFX.wood(); });
    later(6, () => { say(st.helped ? '줄사다리를 타고 성 안으로 — 강 포수를 먼저 올렸다. 한참 늦게 돌아왔다' : '줄사다리를 타고 성 안으로 — 한참 늦게 돌아왔다', 'ld', 3.4); S.px = sideIn[0]; S.pz = sideIn[1]; if (st.helped) { kang.x = kang.tx = sideIn[0] + 1.4; kang.z = kang.tz = sideIn[1]; kang.wp = null; } });
    later(10, finish); }

  /* ═════ 말(horse) ═════ */
  const ST = P.stable, LD = [ST.x - 6, ST.z - 24], PK = [P.market.x + 6, P.market.z + 19], potP = [PK[0] + 2.8, PK[1] + 0.4];
  const FE = FIRES.find((f) => f.k === 'e'), EF = [FE.x - Math.cos(FE.ang) * 2.8, FE.z - Math.sin(FE.ang) * 2.8];
  let mabu = null, horses = [], myHorse = null, aunt = null, pot = null, potFire = null, eastFire = null;
  if (KD === 'horse') {
    for (const h of fort.horses) if (h) h.visible = false;
    horses = [0, 1, 2, 3].map((i) => { const h = mkHorse(ST.x - 3.6 + i * 2.4, ST.z - 3.2, Math.PI); h.userData.x = h.position.x; h.userData.z = h.position.z; return h; });
    myHorse = horses[3]; const tk = [myHorse.userData.x - 1.6, myHorse.userData.z - 1.2];
    mabu = ppl.cast('mabu', ST.x - 5.6, ST.z - 4.6, Math.PI); mabu.quiet = true; mabu.look = 'me'; mabu.speed = 2.6;
    aunt = ppl.cast('folkw', PK[0] - 1.6, PK[1] - 1.2, 0, { name: '부엌 아낙' }); aunt.quiet = true; aunt.look = 'me';
    pot = putA('nh_pot', PK[0], PK[1], 0.3, 1, () => grp(cyl(0.62, 0.48, 0.55, 0x2a2a2e, 0.42), cyl(0.66, 0.66, 0.06, 0x3a3a3e, 0.95)));
    potFire = c.makeFire(PK[0], PK[1], { s: 0.7, light: false }); potFire.level = 0.6;
    eastFire = c.makeFire(FE.x, FE.z, { s: 0.75, light: true }); eastFire.level = 0.5;
    kang = F('gen', FE.x + 1.8, FE.z + 1.0, KANG); dol = F('sol', FE.x - 1.6, FE.z + 1.4, DOL); seok = F('sol', FE.x + 0.4, FE.z - 2.0, SEOK); for (const p of [kang, dol, seok]) p.pose = 'shiver';
    S.px = ST.x - 4; S.pz = ST.z - 12; S.pdir2 = Math.PI * 0; ch.yaw = Math.atan2(ST.x - S.px, ST.z - S.pz) + Math.PI; S.pdir2 = Math.atan2(ST.x - S.px, ST.z - S.pz);
    pad('take', tk[0], tk[1], 0xffcf4d, 2.2); pad('ld', LD[0], LD[1], 0xffcf4d, 2.6); pad('pot', potP[0], potP[1], 0xffcf4d, 2.2); pad('ef', EF[0], EF[1], 0xff9a4d, 2.6);
  }
  function takeRein() { if (st.ph !== 'take') return; st.ph = 'lead'; SFX.hoof(); ppl.talk(mabu, '누렁이는 네가 맡아라. 천천히… 바깥 바람이나 쐬어 주자.', 3.4); mabu.tx = LD[0] + 2.4; mabu.tz = LD[1] + 1.6; mabu.look = null; say('누렁이 고삐를 잡았다 — 노란 고리까지 천천히', 'tk', 3); }
  function bye() { if (st.ph !== 'lead') return; st.ph = 'bye'; S.frozen = true; st.cineK = 'bye'; SFX.hoof();
    later(0.6, () => ppl.talk(mabu, '청총아, 백설아, 얼룩아… 그리고 누렁아.', 3.4)); later(4.4, () => ppl.talk(mabu, '고맙다. 너희가 오늘 군사들을 살린다.', 3.4));
    later(8.2, () => ppl.talk(me, '누렁아… 고마웠다.', 2.8)); later(8.4, () => say('막동이는 누렁이의 목을 오래 쓰다듬었다', 'by', 3));
    later(11.6, () => { say('마부가 말들을 데리고 마구간 뒤로 갔다. 막동이는 따라가지 않았다.', 'by2', 3.6); st.leave = true; mabu.tx = ST.x + 1; mabu.tz = ST.z + 9; mabu.speed = 2.2; });
    later(15.4, () => { st.cineK = null; S.frozen = false; st.ph = 'pot'; for (const h of horses) h.visible = false; mabu.m.visible = false; cmd('부엌 아낙', '죽이 끓었어요! 동쪽 성벽에 한 동이 날라 줘요 — 식기 전에!', 3.6); }); }
  function takePot() { if (st.ph !== 'pot' || st.carry) return; st.carry = { heat: 1 }; SFX.wood(); st.ph = 'carry'; say('뜨거운 죽 한 동이 — 식기 전에 동쪽 성벽으로!', 'tp', 2.6); }
  function deliver() { if (st.ph !== 'carry') return; const warm = st.carry && st.carry.heat > 0; st.warm = warm; st.carry = null; st.ph = 'eat'; S.frozen = true; st.cineK = 'eat'; SFX.good();
    for (const p of [kang, dol, seok]) p.pose = 'sit';
    val('bond', { kang: warm ? 8 : 4, dol: warm ? 8 : 4, seok: warm ? 8 : 4 }, warm ? '따뜻한 죽을 날랐다' : '식은 죽을 날랐다'); val('belly', 12, '고깃국 냄새 나는 죽'); val('cold', -6, '따뜻한 죽');
    later(0.4, () => ppl.talk(dol, warm ? '막동아, 이거… 고기 국물이야? 따뜻해!' : '식었어도 고기 국물이네…', 3)); later(3.6, () => ppl.talk(kang, '말 냄새가 나는구나. …고맙게 먹자.', 3.2));
    later(7, () => { ppl.talk(seok, '……', 2); say('석이 형은 말없이 강 포수 그릇부터 채웠다', 'sk', 3); }); later(10.6, finish); }

  /* ═════ 반 그릇(half) ═════ */
  const GR = P.granary, Q = (i) => [GR.x - 0.6, GR.z - 9.8 - i * 1.75], FF = [GR.x + 10, GR.z - 16];
  let queue = [], clerk = null, ffire = null, sitP = null, dolP = null;
  if (KD === 'half') {
    putA('nh_ration_table', GR.x - 0.6, GR.z - 7.6, 0, 1, () => grp(cyl(0.05, 0.05, 0.7, 0x5a4030), (() => { const t = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.8), M(0x7a5a3a)); t.position.y = 0.72; return t; })()));
    putA('nh_pot', GR.x + 1.4, GR.z - 7.4, 0.4, 0.8, () => grp(cyl(0.5, 0.4, 0.5, 0x2a2a2e, 0.3)));
    clerk = ppl.cast('mabu', GR.x - 0.6, GR.z - 6.4, Math.PI, { name: '곳간지기' }); clerk.quiet = true; clerk.look = 'me';
    queue = Array.from({ length: 5 }, (_, i) => { const q = Q(i), p = ppl.cast('sol', q[0], q[1], Math.PI, { spear: false }); p.quiet = true; p.speed = 2.2; p.qi = i; return p; });
    ffire = c.makeFire(FF[0], FF[1], { s: 0.6, light: false }); ffire.level = 0.55;
    kang = F('gen', FF[0] + 1.7, FF[1] + 0.6, KANG); seok = F('sol', FF[0] + 0.2, FF[1] - 1.8, SEOK); dol = F('sol', FF[0] - 1.6, FF[1] + 1.0, DOL); for (const p of [kang, dol, seok]) p.pose = 'sit';
    sitP = [FF[0] + 0.4, FF[1] + 2.2]; dolP = [FF[0] - 2.4, FF[1] + 2.4];
    const s0 = Q(8); S.px = s0[0] + 1.4; S.pz = s0[1] - 2; S.pdir2 = Math.PI * 0 + Math.atan2(GR.x - S.px, GR.z - S.pz); ch.yaw = S.pdir2 + Math.PI;
    pad('q', ...Q(5), 0xffcf4d, 1.6); pad('sit', sitP[0], sitP[1], 0xffcf4d, 2.0); pad('dol', dolP[0], dolP[1], 0x8ad0ff, 1.9);
  }
  function qStep() { if (st.ahead <= 0) return; const p = queue.find((q) => q.qi === 0); if (p) { p.qi = -1; ppl.talk(clerk, ['다음! …미안하네, 반 그릇이야.', '반 그릇일세. 임금님 수라도 반이라네.', '다음!'][st.ahead % 3], 2.4); const t = [FF[0] - 7 - st.ahead * 1.2, FF[1] + 3 + (st.ahead % 2) * 2]; later(1, () => { p.tx = t[0]; p.tz = t[1]; }); }
    for (const q of queue) if (q.qi > 0) { q.qi--; const s = Q(q.qi); q.tx = s[0]; q.tz = s[1]; } st.ahead--; const n = Q(st.ahead); pads.q.x = n[0]; pads.q.z = n[1]; pads.q.m.position.set(n[0], H(n[0], n[1]) + 0.12, n[1]); }
  function getBowl() { if (st.ph !== 'queue' || st.ahead > 0) return; st.ph = 'walk'; SFX.page(); val('belly', 4, '반 그릇'); ppl.talk(clerk, '…반 그릇이네. 미안하네, 젊은이.', 2.8); say('죽 반 그릇 — 숟가락이 비친다. 불가의 동무들에게로', 'bw', 3.2); }
  function sitDown() { if (st.ph !== 'walk') return; st.ph = 'gift'; S.frozen = true; st.cineK = 'gift';
    later(0.6, () => ppl.talk(dol, '반 그릇이래… 배가 더 고파.', 2.8)); later(3.6, () => { seok.tx = sitP[0] + 0.8; seok.tz = sitP[1] - 0.6; seok.pose = 'stand'; seok.look = 'me'; });
    later(5.2, () => { ppl.talk(seok, '……먹어.', 2); say('석이 형이 말없이 제 주먹밥 반을 내 그릇에 넣었다', 'gf', 3.4); c.meet('jumeok'); val('bond', { seok: 10 }, '석이 형의 주먹밥 반'); val('belly', 5, '주먹밥 반'); });
    later(8.8, () => ppl.talk(kang, '저 녀석은 늘 맨 끝에 먹는다. 고맙다고 해라.', 3.2));
    later(12.2, () => { st.cineK = null; S.frozen = false; st.ph = 'share'; st.graceT = S.cht + 10; seok.pose = 'sit'; dol.pose = 'shiver'; say('돌쇠가 빈 그릇만 보고 있다 — 나눠 줄 수도 있다(파란 고리)', 'sh0', 3.4); }); }
  function share() { if (st.ph !== 'share' || st.shared) return; st.shared = true; SFX.good(); val('bond', { dol: 15 }, '돌쇠에게 반을 나눴다'); val('belly', -3, '반을 나눴다');
    dol.pose = 'sit'; ppl.talk(dol, '막동아… 고마워. 집에 가면 내가 떡 해 줄게.', 3.4); st.graceT = Math.min(st.graceT, S.cht + 2); }
  function eat() { if (st.ph !== 'share') return; st.ph = 'end'; S.frozen = true; st.cineK = 'gift'; SFX.page(); say(st.shared ? '반의반 그릇 — 그래도 넷이 같이 먹었다' : '반 그릇에 주먹밥 반 — 천천히 먹었다', 'et', 3); later(3.6, finish); }

  /* ───── 처음 ───── */
  const CMD = { raid: '북문을 열고 기습하라', horse: '말을 잡아 군사들을 먹여라', half: '배급을 반으로 줄여라' }[KD];
  ch.start = () => {
    S.frozen = true; c.kingCmd(CMD); SFX.gong();
    if (KD === 'raid') {
      later(0.8, () => cmd('장수', '명령이 내려왔다 — 북문을 열고 청 진영을 친다! 임금께서 문 위에서 북을 울리신다.', 4.2));
      later(5.2, () => ppl.talk(kang, '막동아, 내 곁에 붙어 있어라. 앞서지도, 처지지도 말고.', 3.4));
      later(8.8, () => ppl.talk(dol, '나는 문을 지킨대… 막동아, 꼭 돌아와.', 3));
      later(12, () => ppl.talk(seok, '……', 1.6)); later(12.2, () => say('석이 형이 말없이 창을 고쳐 잡는다', 'sk0', 2.6));
      later(14.6, () => { S.frozen = false; st.ph = 'line'; say('줄 맨 뒤 노란 고리에 선다 — 강 포수와 석이 형 사이', 'l0', 3.2); }); }
    if (KD === 'horse') {
      later(0.8, () => cmd('장수', '명령이 내려왔다 — 말을 잡아 군사들을 먹인다. 오늘 밤엔 죽에 고기 국물이 돈다.', 4.2));
      later(5.4, () => ppl.talk(mabu, '막동아, 이리 와 다오. 마지막으로… 바깥 바람 좀 쐬어 주자.', 3.6));
      later(9.4, () => { S.frozen = false; st.ph = 'take'; say('마구간 앞 — 누렁이 곁 노란 고리', 't0', 3); }); }
    if (KD === 'half') {
      later(0.8, () => cmd('장수', '명령이 내려왔다 — 오늘부터 배급을 반으로 줄인다. 임금님 수라도 반이시란다.', 4.2));
      later(5.4, () => ppl.talk(queue[4], '반 그릇이래… 반 그릇.', 2.6));
      later(8.4, () => { S.frozen = false; st.ph = 'queue'; st.qT = S.cht; say('곳간 앞 줄 — 맨 끝 노란 고리에 선다', 'q0', 3); }); }
  };

  /* ───── 할 일 ───── */
  ch.tasks = () => {
    const ph = st.ph, L = [], T = (id, t, req, done, atF, how, tag, o = {}) => { const a = atF(); L.push({ id, t, req, done, at: atF, how, tag, wait: !done() && !a, ...o }); };
    if (KD === 'raid') {
      T('line', '기습 무리 줄에 선다', true, () => ph !== 'brief' && ph !== 'line', () => (ph === 'line' ? at(-21, 0) : null), '줄 맨 뒤 노란 고리에 가만히 서기', '🛡 줄 맨 뒤');
      T('down', '무리와 함께 북쪽 비탈을 내려간다', true, () => !['brief', 'line', 'drum', 'down'].includes(ph), () => (ph === 'down' ? (() => { const q = cen(); return [q[0] - dir[0] * 4, q[1] - dir[1] * 4]; })() : null), '무리 뒤를 따라 걷기 — 강 포수 곁에', '⚔ 무리를 따라');
      if (st.kangDown && !st.helped && ph === 'run') L.push({ id: 'kang', t: '넘어진 강 포수를 일으킨다', req: false, done: () => st.helped, at: () => (st.ph === 'run' && !st.helped ? [pads.kang.x, pads.kang.z] : null), how: '강 포수 곁 노란 고리에 2초 서 있기', tag: '🤝 강 포수!' });
      T('run', '성문으로 돌아간다', true, () => st.closed, () => (ph === 'run' ? (st.kangDown && !st.helped && projD(S.px, S.pz) > projD(kang.x, kang.z) - 3 ? [pads.kang.x, pads.kang.z] : at(-6, 0)) : null), () => (st.kangDown && !st.helped ? '강 포수가 넘어졌다 — 곁에 서서 일으키거나, 성문으로' : `북문 안으로 — 닫히기까지 ${Math.max(0, Math.ceil(st.closeAt - S.cht))}초`), () => (st.kangDown && !st.helped && projD(S.px, S.pz) > projD(kang.x, kang.z) - 3 ? '🤝 강 포수!' : '🚪 북문'));
      if (st.late) T('side', '옆 오솔길 — 작은 문을 두드린다', true, () => ph === 'ladder' || ph === 'end', () => (ph === 'side' ? SP : null), '성벽을 따라 노란 고리로', '🚪 작은 문');
    }
    if (KD === 'horse') {
      T('take', '마구간 — 누렁이 고삐를 잡는다', true, () => ph !== 'brief' && ph !== 'take', () => (ph === 'take' ? [pads.take.x, pads.take.z] : null), '노란 고리에 가만히 서기', '🐴 누렁이');
      T('lead', '말을 이끌고 바깥 바람을 쐬어 준다', true, () => !['brief', 'take', 'lead'].includes(ph), () => (ph === 'lead' ? LD : null), '천천히 걸어 노란 고리로 — 누렁이가 따라온다', '🌅 마지막 아침');
      T('pot', '가마솥에서 죽 한 동이를 든다', true, () => ['carry', 'eat', 'end'].includes(ph), () => (ph === 'pot' ? potP : null), '가마솥 곁 노란 고리', '🍲 가마솥', { wait: ['brief', 'take', 'lead', 'bye'].includes(ph) });
      T('carry', '동쪽 성벽 동무들에게 — 식기 전에', true, () => ['eat', 'end'].includes(ph), () => (ph === 'carry' ? EF : null), () => (st.carry ? `동쪽 불가 주황 고리로 — 식기까지 ${Math.ceil(st.carry.heat * 45)}초` : ''), '🥣 동쪽 성벽 동무들', { wait: ph !== 'carry' && ph !== 'eat' && ph !== 'end' });
    }
    if (KD === 'half') {
      T('queue', '곳간 앞 줄 — 반 그릇을 받는다', true, () => !['brief', 'queue'].includes(ph), () => (ph === 'queue' ? [pads.q.x, pads.q.z] : null), () => (st.ahead > 0 ? `줄이 줄어들면 한 걸음 앞으로 — 앞에 ${st.ahead}명` : '곳간지기 앞 — 그릇을 내민다'), () => (st.ahead > 0 ? `🥣 줄 · 앞에 ${st.ahead}명` : '🥣 반 그릇'));
      T('walk', '불가의 동무들 곁에 앉는다', true, () => !['brief', 'queue', 'walk'].includes(ph), () => (ph === 'walk' ? sitP : null), '노란 고리에 가만히 서기', '🔥 동무들');
      if (ph === 'share' || st.shared) L.push({ id: 'dol', t: '돌쇠에게 반을 나눠 준다', req: false, done: () => st.shared, at: () => (st.ph === 'share' && !st.shared ? dolP : null), how: '파란 고리에 가만히 서기', tag: '🍙 돌쇠' });
      T('eat', '동무들과 같이 먹는다', true, () => ph === 'end' || st.done, () => (ph === 'share' && S.cht > st.graceT ? sitP : null), '노란 고리에 가만히 — 천천히 먹기', '🥣 먹는다', { wait: ph !== 'end' && !(ph === 'share' && S.cht > st.graceT) });
    }
    return L; };
  ch.job = () => {
    const ph = st.ph;
    if (ph === 'line' && near('line', 2.4)) return { key: 'line', label: '🛡 줄에 선다', need: 0.8, fn: lineUp };
    if (ph === 'run' && st.kangDown && !st.helped && near('kang', 2.6)) return { key: 'kang', label: '🤝 강 포수를 일으킨다', need: 2, fn: helpKang };
    if (ph === 'side' && near('side', 2.6)) return { key: 'side', label: '🚪 작은 문을 두드린다', need: 1.2, fn: knock };
    if (ph === 'take' && near('take', 2.4)) return { key: 'take', label: '🐴 고삐를 잡는다', need: 0.8, fn: takeRein };
    if (ph === 'lead' && near('ld', 2.8) && dist(myHorse.position.x, myHorse.position.z, S.px, S.pz) < 5) return { key: 'ld', label: '🌅 누렁이 곁에 선다 — 마지막 아침', need: 2, fn: bye };
    if (ph === 'pot' && near('pot', 2.4)) return { key: 'pot', label: '🍲 죽 한 동이를 든다', need: 0.8, fn: takePot };
    if (ph === 'carry' && near('ef', 2.8)) return { key: 'ef', label: '🥣 동무들에게 내려놓는다', need: 0.6, fn: deliver };
    if (ph === 'queue' && near('q', 1.8)) return st.ahead > 0 ? null : { key: 'bowl', label: '🥣 그릇을 내민다', need: 1.2, fn: getBowl };
    if (ph === 'walk' && near('sit', 2.4)) return { key: 'sit', label: '🔥 동무들 곁에 앉는다', need: 0.8, fn: sitDown };
    if (ph === 'share' && !st.shared && near('dol', 2.2)) return { key: 'dol', label: '🍙 돌쇠에게 반을 덜어 준다', need: 1, fn: share };
    if (ph === 'share' && S.cht > st.graceT && near('sit', 2.4)) return { key: 'eat', label: '🥣 같이 먹는다', need: 1.6, fn: eat };
    return null; };

  ch.update = (dt) => {
    st.t += dt; const ph = st.ph, t = S.t || 0;
    for (let i = puffs.length - 1; i >= 0; i--) { const q = puffs[i]; q.t += dt; const k = q.t / q.life; q.sp.position.y += dt * q.rise; const s = q.s * (1 + k * 1.6); q.sp.scale.set(s, s, 1); q.sp.material.opacity = q.op * (1 - k); if (k >= 1) { scene.remove(q.sp); puffs.splice(i, 1); } }
    if (KD === 'raid') {
      for (const p of RG) steer(p); steer(kang); steer(seok);
      for (const r of RID) { r.horse.position.set(r.x, H(r.x, r.z), r.z); r.horse.rotation.y = r.ry; }
      if (flag) flag.rotation.z = st.wave > 0 ? Math.sin(t * 9) * 0.35 : 0; if (st.wave > 0) st.wave -= dt;
      if ((ph === 'down' || ph === 'run') && (st.drumT -= dt) <= 0) { st.drumT = ph === 'run' ? 0.5 : 1.2; SFX.drum(ph === 'run' ? 0.35 : 0.25); }
      if (ph === 'down') { const done = RG.filter((p) => p.wp && p.wpi >= p.wp.length).length; if (done >= 7 || S.cht - st.downT > 24) quiet(); S.tension = 0.15; }
      if (ph === 'run') {
        if (!st.kangDown && (projD(kang.x, kang.z) <= st.kangD + 0.8 || (kang.wp && kang.wpi >= kang.wp.length))) kangFall();
        if (st.helped) { const b = [S.px - dir[0] * 1.3 + perp[0] * 1.1, S.pz - dir[1] * 1.3 + perp[1] * 1.1]; kang.tx = b[0]; kang.tz = b[1]; kang.wp = null; kang.speed = Math.hypot(kang.x - b[0], kang.z - b[1]) > 3 ? 7.2 : 4.8; }
        if (st.kangDown && !st.helped && !st.warn && projD(S.px, S.pz) < projD(kang.x, kang.z) - 6) { st.warn = 1; say('강 포수가 뒤에 넘어져 있다! — 돌아갈 수도 있다', 'kw', 3); }
        const allIn = RG.every((p) => inside(p.x, p.z)), meIn = inside(S.px, S.pz), kIn = inside(kang.x, kang.z);
        if (st.helped && !kIn && projD(kang.x, kang.z) < 26 && st.closeAt - S.cht < 3) st.closeAt = Math.min(st.cap, S.cht + 3);
        if (meIn && allIn && (!st.helped || kIn) && S.cht > st.runT0 + 6) { if (!st.inT) { st.inT = 1; if (!st.helped && st.kangDown) say('문지기가 외친다 — 「문을 닫는다!」', 'cl', 2.4); } st.closeAt = Math.min(st.closeAt, S.cht + (st.helped || !st.kangDown ? 1.6 : 4)); }
        const left = Math.max(0, st.closeAt - S.cht), g = document.getElementById('gauge');
        if (g) { g.style.display = 'block'; g.querySelector('.lt').textContent = `🚪 북문이 닫히기까지 ${Math.ceil(left)}초`; g.querySelector('i').style.width = Math.min(100, left / 27 * 100) + '%'; g.querySelector('.fl').textContent = meIn ? (st.helped ? '강 포수와 함께 문 안이다!' : '문 안이다') : st.kangDown && !st.helped ? '🤝 강 포수가 넘어졌다 — 곁에 서면 일으킨다' : st.helped ? '강 포수와 함께 — 성문으로!' : '성문으로 뛰어라 — Shift 뛰기'; g.className = 'gauge' + (left < 8 && !meIn ? ' hot' : meIn ? ' ok' : ''); }
        S.tension = meIn ? 0.2 : Math.min(0.85, 0.35 + (1 - left / 27) * 0.5);
        if (S.cht >= st.closeAt) closeGate(); }
      else if (ph !== 'down') S.tension = 0;
      if (ph === 'side' && st.helped) { const d0 = Math.hypot(kang.x - S.px, kang.z - S.pz); if (d0 > 2.2) { kang.tx = S.px + perp[0] * 1.2; kang.tz = S.pz + perp[1] * 1.2; kang.speed = d0 > 4 ? 7 : 4.6; } else { kang.tx = kang.x; kang.tz = kang.z; } }
      pads.line.m.visible = ph === 'line'; pads.kang.m.visible = ph === 'run' && st.kangDown && !st.helped; pads.side.m.visible = ph === 'side'; }
    if (KD === 'horse') {
      const follow = (h, lx, lz, gap, sp) => { const x = h.position.x, z = h.position.z, d = Math.hypot(lx - x, lz - z); if (d > gap) { const v = Math.min(d - gap, sp * dt); const nx = x + (lx - x) / d * v, nz = z + (lz - z) / d * v; h.rotation.y = Math.atan2(lx - x, lz - z); h.position.set(nx, H(nx, nz), nz); h.userData.mv = true; } else h.userData.mv = false; };
      if (ph === 'lead' || ph === 'bye') { follow(myHorse, S.px, S.pz, 2.3, 5.2); }
      if (ph === 'lead' || ph === 'bye') { let L = [mabu.x, mabu.z]; for (let i = 0; i < 3; i++) { follow(horses[i], L[0], L[1], 2.6, st.leave ? 2.2 : 3.2); L = [horses[i].position.x, horses[i].position.z]; } if (st.leave) follow(myHorse, L[0], L[1], 2.6, 2.2); }
      for (const h of horses) if (h.userData.mv) h.position.y = H(h.position.x, h.position.z) + Math.abs(Math.sin(t * 7 + h.position.x)) * 0.05;
      if (pot && Math.floor(t * 3) !== Math.floor((t - dt) * 3) && ph !== 'brief') puff(PK[0] + (Math.random() - 0.5) * 0.5, H(PK[0], PK[1]) + 1.3, PK[1] + (Math.random() - 0.5) * 0.5, 0.9, 0.5, 2.4);
      if (st.carry) { st.carry.heat = Math.max(0, st.carry.heat - dt / 45); if (st.carry.heat > 0 && Math.floor(t * 2) !== Math.floor((t - dt) * 2)) puff(S.px, H(S.px, S.pz) + 2.3, S.pz, 0.55, 0.45 * st.carry.heat, 1.6, 1); }
      pads.take.m.visible = ph === 'take'; pads.ld.m.visible = ph === 'lead'; pads.pot.m.visible = ph === 'pot'; pads.ef.m.visible = ph === 'carry'; }
    if (KD === 'half') {
      if (ph === 'queue' && st.ahead > 0 && S.cht - st.qT > 3.6) { st.qT = S.cht; qStep(); }
      if (ph === 'queue' && Math.floor(S.cht / 5) !== Math.floor((S.cht - dt) / 5)) val('cold', 1, '줄에 서서 기다린다', true);
      if (Math.floor(t * 2) !== Math.floor((t - dt) * 2) && ph !== 'brief') puff(GR.x + 1.4 + (Math.random() - 0.5) * 0.4, H(GR.x, GR.z - 7.4) + 1.1, GR.z - 7.4, 0.6, 0.35, 1.8);
      pads.q.m.visible = ph === 'queue'; pads.sit.m.visible = ph === 'walk' || (ph === 'share' && S.cht > st.graceT); pads.dol.m.visible = ph === 'share' && !st.shared; }
  };

  /* ───── 장면 카메라 · 꼬리표 · 작은 지도 ───── */
  ch.cine = () => {
    const K0 = st.cineK;
    if (KD === 'raid') {
      if (K0 === 'drum') { const p = at(-22, 9); return { pos: [p[0], gY + 9, p[1]], look: [KW[0], kwTop + 1.2, KW[1]], fov: 48 }; }
      if (K0 === 'quiet') { const p = at(FAR - 14, 5), q = at(FAR + 40, 0); return { pos: [p[0], H(p[0], p[1]) + 6, p[1]], look: [q[0], H(q[0], q[1]) + 2, q[1]], fov: 50 }; }
      if (K0 === 'trap') { if (S.cht - st.trapT < 1.9) { const p = at(FAR - 12, 6), q = at(78, 0); return { pos: [p[0], H(p[0], p[1]) + 9, p[1]], look: [q[0], H(q[0], q[1]) + 2, q[1]], fov: 62 }; } const p = at(FAR - 2, -10), q = at(4, 2); return { pos: [p[0], H(p[0], p[1]) + 7, p[1]], look: [q[0], kwTop + 2, q[1]], fov: 56 }; }
      if (K0 === 'count') { const p = at(-17, 6), q = at(-7, 0); return { pos: [p[0], H(p[0], p[1]) + 4, p[1]], look: [q[0], H(q[0], q[1]) + 1.2, q[1]], fov: 48 }; }
      if (K0 === 'ladder') { const la = G.ang + 0.105, cp = ringAt(la - 0.045, 1.115), lq = ringAt(la, 1 + 2.3 / c.R(la)), ty = nearSeg(la).y + WALL_H; return { pos: [cp[0], H(cp[0], cp[1]) + 3.2, cp[1]], look: [lq[0], ty - 2.6, lq[1]], fov: 50 }; } }
    if (KD === 'horse') {
      if (K0 === 'bye') { const p = [LD[0] + 7, LD[1] - 5]; return { pos: [p[0], H(p[0], p[1]) + 3.2, p[1]], look: [LD[0], H(LD[0], LD[1]) + 1.3, LD[1] + 1], fov: 46 }; }
      if (K0 === 'eat') { const p = [EF[0] - Math.cos(FE.ang) * 6 + 2, EF[1] - Math.sin(FE.ang) * 6]; return { pos: [p[0], H(p[0], p[1]) + 3.4, p[1]], look: [FE.x, H(FE.x, FE.z) + 1, FE.z], fov: 46 }; } }
    if (KD === 'half' && K0 === 'gift') { const p = [FF[0] - 3, FF[1] + 7]; return { pos: [p[0], H(p[0], p[1]) + 3, p[1]], look: [FF[0], H(FF[0], FF[1]) + 0.8, FF[1]], fov: 46 }; }
    return null; };
  ch.tags = (put) => {
    const ph = st.ph;
    if (KD === 'raid') {
      if (ph === 'brief' || ph === 'line') { put(kang.x, hy(kang.x, kang.z, 2.6), kang.z, '강 포수'); put(seok.x, hy(seok.x, seok.z, 2.4), seok.z, '석이 형'); put(dol.x, hy(dol.x, dol.z, 2.4), dol.z, '돌쇠 — 문지기'); }
      if (ph === 'down' || ph === 'run') put(KW[0], kwTop + 2.8, KW[1], ph === 'run' ? '🚩 물러나라!' : '🥁 임금님의 북', ph === 'run' ? 'hot' : '');
      if (ph === 'down') { const q = cen(); put(q[0], hy(q[0], q[1], 3.4), q[1], '⚔ 기습 무리'); }
      if (ph === 'run') { for (const sg of [-1, 1]) { const r = RID.find((q) => q.sg === sg && q.j === 1); if (r && r.m.visible) put(r.x, hy(r.x, r.z, 3.4), r.z, '🐎 청 기병 — 멀리', 'hot'); }
        if (st.kangDown && !st.helped) put(kang.x, hy(kang.x, kang.z, 2.4), kang.z, '🤝 강 포수!', 'hot'); else if (st.helped) put(kang.x, hy(kang.x, kang.z, 2.6), kang.z, '강 포수', 'good'); }
      if (ph === 'side') put(SP[0], hy(SP[0], SP[1], 3), SP[1], '🚪 작은 문'); }
    if (KD === 'horse') {
      if (ph === 'take' || ph === 'lead') put(myHorse.position.x, myHorse.position.y + 2.6, myHorse.position.z, '🐴 누렁이', 'good');
      if (ph === 'brief' || ph === 'take') put(mabu.x, hy(mabu.x, mabu.z, 2.5), mabu.z, '마부');
      if (ph === 'pot') put(PK[0], hy(PK[0], PK[1], 2.4), PK[1], '🍲 가마솥');
      if (ph === 'carry' || ph === 'pot') put(FE.x, hy(FE.x, FE.z, 3.2), FE.z, '🔥 동쪽 성벽 — 동무 셋');
      if (st.carry) { const h = Math.ceil(st.carry.heat * 5); put(S.px, hy(S.px, S.pz, 3.2), S.pz, h > 0 ? `🥣 따뜻한 죽 ${'▮'.repeat(h)}${'▯'.repeat(5 - h)}` : '🥣 식었다…', h <= 1 ? 'hot' : 'good'); } }
    if (KD === 'half') {
      if (ph === 'queue') put(clerk.x, hy(clerk.x, clerk.z, 2.6), clerk.z, '곳간지기 — 반 그릇');
      if (ph === 'walk' || ph === 'queue') put(FF[0], hy(FF[0], FF[1], 2.8), FF[1], '🔥 동무 셋');
      if (ph === 'share' && !st.shared) put(dol.x, hy(dol.x, dol.z, 2.2), dol.z, '🍙 돌쇠 — 빈 그릇', 'hot'); }
  };
  ch.mini = (g, k, X, Z) => { const dot = (p, col, r = 5) => { g.fillStyle = col; g.beginPath(); g.arc(X(p[0]), Z(p[1]), r, 0, 6.28); g.fill(); };
    if (KD === 'raid') { dot([G.x, G.z], '#e8a020'); for (const r of RID) if (r.m.visible) dot([r.x, r.z], '#3a3a50', 4); if (st.kangDown && !st.helped && kang.m.visible) dot([kang.x, kang.z], '#e04a2a', 4); if (st.ph === 'side') dot(SP, '#e8a020'); }
    if (KD === 'horse') { dot(st.ph === 'lead' ? LD : st.ph === 'pot' ? potP : EF, '#e8a020'); }
    if (KD === 'half') dot(st.ph === 'queue' ? [GR.x, GR.z - 8] : FF, '#e8a020'); };

  ch.assist = (lv) => {
    const ph = st.ph;
    if (lv === 1) { const T1 = { line: ['강 포수', '막동아, 줄 맨 뒤 — 내 곁으로 와라.'], down: ['강 포수', '처지지 마라, 무리 뒤에 붙어라.'], run: ['강 포수', '성문으로!'], side: ['(속으로)', '성벽을 따라 — 작은 문이 저기다.'], take: ['마부', '막동아, 누렁이 고삐 좀 잡아 다오.'], lead: ['마부', '저기 노란 고리까지만 — 천천히.'], pot: ['부엌 아낙', '가마솥 곁으로 와요!'], carry: ['(속으로)', '식기 전에 동쪽 성벽으로!'], queue: ['군사', '어이, 앞으로 좀 가.'], walk: ['강 포수', '막동아, 이리 와 앉아라.'], share: ['(속으로)', '같이 먹자.'] }; const m = T1[ph]; if (m) cmd(m[0], m[1], 3); return; }
    st.help++;
    if (ph === 'line') { const p = at(-21, 0); S.px = p[0]; S.pz = p[1]; say('강 포수가 줄로 끌어다 세웠다', 'as1', 2.4); lineUp(); return; }
    if (ph === 'side') { S.px = SP[0]; S.pz = SP[1]; say('한참을 헤매다 작은 문을 찾았다', 'as2', 2.6); knock(); return; }
    if (ph === 'take') { S.px = pads.take.x; S.pz = pads.take.z; takeRein(); return; }
    if (ph === 'lead') { S.px = LD[0]; S.pz = LD[1]; myHorse.position.set(LD[0] + 1.6, H(LD[0] + 1.6, LD[1]), LD[1]); bye(); return; }
    if (ph === 'pot') { S.px = potP[0]; S.pz = potP[1]; takePot(); return; }
    if (ph === 'carry') { if (st.carry) st.carry.heat = 0; S.px = EF[0]; S.pz = EF[1]; say('한참 걸려 동쪽 성벽에 닿았다 — 죽이 식었다', 'as3', 2.6); deliver(); return; }
    if (ph === 'queue') { while (st.ahead > 0) qStep(); S.px = pads.q.x; S.pz = pads.q.z; getBowl(); return; }
    if (ph === 'walk') { S.px = sitP[0]; S.pz = sitP[1]; sitDown(); return; }
    if (ph === 'share') { S.px = sitP[0]; S.pz = sitP[1]; st.graceT = 0; eat(); } };
  /* 채우기 3: 북문이 닫히기 전에 */
  c.clock({ id: 'ngate', total: 27, left: () => (st.ph === 'run' && !st.closed ? st.closeAt - S.cht : null), ok: () => inside(S.px, S.pz), label: '🚪 북문이 닫히기 전에',
    miss: '문이 닫힌다 — 늦은 사람은 문 밖에서 기다려야 한다', who: '문지기', hurry: '문을 닫는다 — 서둘러라!', relief: '문지기 「들어왔다 — 닫아라!」' });
  ch.bot = { KD, line: () => at(-21, 0), follow: () => { const q = cen(); return [q[0] - dir[0] * 4, q[1] - dir[1] * 4]; }, kangDown: () => st.kangDown, kangPad: () => [pads.kang.x, pads.kang.z], inside: () => at(-7, 0.4), side: () => SP,
    take: () => [pads.take.x, pads.take.z], ld: () => LD, pot: () => potP, ef: () => EF, q: () => [pads.q.x, pads.q.z], sit: () => sitP, dol: () => dolP, graceOver: () => S.cht > st.graceT };

  function finish() {
    if (st.done) return; st.done = true; st.ph = 'end'; S.frozen = true; S.tension = 0; gauge(false);
    const Kn = { raid: '성문을 열고 북문 밖 청 진영을 기습했다', horse: '말을 잡아 군사들을 먹였다', half: '배급을 반으로 줄였다' }[KD];
    S.tags.s35 = KD; if (st.late) S.tags.s35late = 1;
    let me2 = '', head = '', lines = [], marks = [], quotes = [];
    if (KD === 'raid') {
      val('cold', 10, '눈밭을 뛰었다'); val('belly', -6, '아침도 못 먹고');
      if (st.helped) { S.tags.frLine = { ...(S.tags.frLine || {}), kang: '서른닷새째 북문 밖에서 일으켜 세웠다 — 다리를 절지만 곁에 있다' }; val('bond', { seok: 5 }, '석이 형이 어깨를 두드렸다'); }
      else { S.tags.away = { ...(S.tags.away || {}), kang: c.gentle ? '서른닷새째 북문 밖에서 크게 다쳐 군막에 누워 있다' : '서른닷새째 북문 밖에서 돌아오지 못했다' }; }
      if (st.late) val('cold', 6, '성벽 밖에서 한참');
      me2 = st.helped ? `넘어진 강 포수를 일으켜 함께 돌아왔다${st.late ? ' — 옆 오솔길로 늦게' : ''}` : `성문까지 뛰었다${st.late ? ' — 옆 오솔길로 늦게' : ''}. 강 포수가 ${c.gentle ? '크게 다쳤다' : '돌아오지 못했다'}`;
      head = st.helped ? (st.late ? '늦었지만 — 강 포수와 함께 돌아왔다' : '강 포수를 일으켜 함께 돌아왔다') : c.gentle ? '돌아왔다 — 강 포수는 크게 다쳤다' : '돌아왔다 — 강 포수가 없다';
      marks = [{ t: st.help ? '곁의 도움을 받았다' : '내 발로 줄에 서고 뛰었다', ok: !st.help }, { t: st.helped ? '강 포수를 일으켰다' : '강 포수를 두고 왔다', ok: st.helped }, { t: st.late ? '문이 닫혀 옆 오솔길로' : '문이 닫히기 전에 들어왔다', ok: !st.late }];
      lines = ['장수가 명령을 전했다 — 북문을 열고 기습한다. 임금이 문 위에서 북을 울렸다.', '무리와 함께 북쪽 비탈을 내려갔다. 청 진영은 너무 조용했다 — 함정이었다. 멀리 양쪽 숲에서 기병이 나왔고, 문 위에서 「물러나라」 깃발이 올랐다.',
        st.helped ? `돌아오는 길에 강 포수가 눈밭에 넘어졌다. 곁에 서서 일으켜 함께 뛰었다${st.late ? ' — 문은 닫혔지만 옆 오솔길 작은 문으로 줄사다리를 타고 들어왔다' : ''}.` : `돌아오는 길에 강 포수가 눈밭에 넘어졌다. 막동이는 성문까지 뛰었다${st.late ? ' — 문이 닫혀 옆 오솔길로 한참 늦게 들어왔다' : ''}. 강 포수는 ${c.gentle ? '크게 다쳐 나중에 동무들이 들것에 실어 왔다' : '돌아오지 못했다'}.`];
      quotes = [['강 포수', st.helped ? '늙은이를 두고 가지 않았구나.' : c.gentle ? '(군막에 누워) …막동이는 무사하냐.' : '(빈자리)'], ['돌쇠', '막동아! 살았구나!'], ['석이 형', st.helped ? '……(어깨를 두드린다)' : '……']];
    }
    if (KD === 'horse') { me2 = `마지막 새벽, 말을 이끌고 — 동쪽 성벽에 ${st.warm ? '따뜻한' : '식은'} 죽을 날랐다`; head = '말 네 마리의 마지막 아침';
      marks = [{ t: '누렁이와 마지막 아침', ok: true }, { t: st.warm ? '죽이 식기 전에 닿았다' : '죽이 식었다', ok: !!st.warm }, { t: st.help ? '곁의 도움을 받았다' : '내 손으로 날랐다', ok: !st.help }];
      lines = ['장수가 명령을 전했다 — 말을 잡아 군사들을 먹인다.', '새벽, 마부와 함께 말들을 이끌고 마지막으로 바깥 바람을 쐬어 주었다. 마부가 한 마리씩 이름을 불렀다. 막동이는 누렁이의 목을 쓰다듬었다.', `가마솥 죽 한 동이를 동쪽 성벽으로 날랐다 — ${st.warm ? '김이 나는 채로' : '조금 식어서'}. 동무 셋이 같이 먹었다.`];
      quotes = [['마부', '너희가 오늘 군사들을 살린다.'], ['돌쇠', '이거 고기 국물이야?'], ['강 포수', '…고맙게 먹자.']]; }
    if (KD === 'half') { me2 = st.shared ? '반 그릇 — 석이 형이 주먹밥 반을, 나는 돌쇠에게 반을' : '반 그릇 — 석이 형이 말없이 주먹밥 반을 넣어 주었다'; head = st.shared ? '반의반 그릇 — 넷이 나눠 먹었다' : '반 그릇과 주먹밥 반';
      marks = [{ t: '줄을 서서 반 그릇', ok: !st.help }, { t: '석이 형의 주먹밥 반', ok: true }, { t: st.shared ? '돌쇠에게 나눴다' : '나누지 않았다', ok: st.shared }];
      lines = ['장수가 명령을 전했다 — 오늘부터 배급을 반으로. 임금님 수라도 반이란다.', '곳간 앞 줄에서 죽 반 그릇을 받았다. 숟가락이 비쳤다.', `불가에서 석이 형이 말없이 제 주먹밥 반을 내 그릇에 넣었다.${st.shared ? ' 빈 그릇만 보던 돌쇠에게 내 것을 반 덜어 주었다.' : ''}`];
      quotes = [['석이 형', '……먹어.'], ['돌쇠', st.shared ? '집에 가면 내가 떡 해 줄게.' : '반 그릇이래…'], ['강 포수', '저 녀석은 늘 맨 끝에 먹는다.']]; }
    S.tags.kline = { ...(S.tags.kline || {}), s35: [`임금: ${Kn}`, `나: ${me2}`] };
    S.tags.diary = { ...(S.tags.diary || {}), s35: `서른닷새째 — ${me2}.` };
    const B = S.v.bond || {}, away = S.tags.away || {};
    endChapter({ head, v0, t0, marks, lines, quotes,
      morning: KD === 'raid' ? '「북문 밖에서 군사를 많이 잃었다. 장수들이 더는 나가자고 하지 않는다.」' : KD === 'horse' ? '「마구간이 텅 비었다. 그래도 오늘 밤 성벽에 고기 국물 냄새가 돌았다.」' : '「죽이 반 그릇이 되었다. 군사들 얼굴이 하얗다.」',
      pass: [`👥 동무 셋 — ${[['kang', '강 포수'], ['dol', '돌쇠'], ['seok', '석이 형']].map(([k, n]) => `${n} ${away[k] ? '(곁에 없다)' : Math.round(B[k] || 0)}`).join(' · ')}`, KD === 'raid' ? (st.helped ? '🤝 강 포수 — 곁에 있다(다리를 절며)' : `○ 강 포수 — ${away.kang}`) : KD === 'half' && st.shared ? '🍙 돌쇠와 나눈 반 그릇 — 서른여드레째 밤까지 남는다' : '🥣 동무 셋과 같이 먹었다'],
      hist: '<b>진짜 역사는</b> — 남한산성 안은 식량과 땔감, 무기가 모자랐고, 추위와 배고픔에 포위를 뚫을 가능성도 점점 사라졌다(사회 5-2 지도서 198쪽).<br><small>북문 밖 기습과 함정 · 말을 잡는 일 · 배급을 반으로 줄이는 일 · 막동이와 동무 셋(강 포수 · 돌쇠 · 석이 형) · 넘어진 강 포수 · 옆 오솔길과 줄사다리 · 마부의 작별 · 주먹밥 반은 놀이로 꾸민 것이다(지도서에서 찾지 못했다).</small>' });
  }
  ch.dispose = () => { for (const [o, id] of hidT) { try { o.setVisibleAt(id, true); } catch (e) { /* 그대로 */ } } hidT.length = 0; for (const o of objs) scene.remove(o); for (const L2 of lights) scene.remove(L2); for (const q of puffs) scene.remove(q.sp); puffs.length = 0;
    for (const h of fort.horses) if (h) h.visible = true; gauge(false); S.frozen = false; S.tension = 0; S.zoom = 1; };
  return ch;
}
