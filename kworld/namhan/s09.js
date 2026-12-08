/* 남한산성 · 병사 판 s09 「격문의 밤」(설계 큰판셋 C-6 「9일 · 밤 숨기 판」) — 아흐레째 그믐 밤, 임금 판 d09 와 같은 밤을 성벽 아래에서.
   임금이 고른 것(c.K.d9 · c.K.gyeok)대로 겪는다(바꿀 수 없다).
   막동이가 들고 나가면(d9 = mak · two): 서쪽 암문 밖 비탈의 「밤 숨기」 — 청 순찰 횃불이 눈 위에 부채꼴 빛을 비춘다.
     빛이 멀 때 바위에서 바위로 건너고, 빛이 오면 바위 그늘에 멈춘다. 빛 안에서 움직이면 「눈길」 눈금이 차고, 다 차면 앞 바위로 물러난다.
     gyeok ok — 골짜기 길에서 등불을 세 번 · late — 길목에 청 군사가 불을 피워 바위 뒤에서 새벽을 기다렸다가 두 번째에 · back — 횃불이 너무 많아 암문으로 돌아온다.
   전령만 가면(d9 = run): 막동이는 강 포수와 암문 위에서 횃불 무리 사이 틈을 보고 「지금!」 → 멀리 골짜기의 등불을 지켜본다.
   넘기는 값: kline.s09 · diary.s09 · bond · s09('out' | 'guard') · s09slip · promiseDol(돌쇠와 한 약속 — 서른여드레째가 읽을 수 있다). 한 줄 가운데 슬래시 두 개 주석 금지. */
export default function s09(c) {
  const { S, THREE, scene, say, cmd, val, pad, pads, ppl, SFX, fort, ringAt, R, WALL_H, angD, polar, glow, later, endChapter, ART, art, H, C } = c;
  const clone = (v) => JSON.parse(JSON.stringify(v)), v0 = clone(S.v), t0 = clone(S.tags);
  const K = c.K || {}, d9 = ['mak', 'run', 'two'].includes(K.d9) ? K.d9 : 'two', gk = ['ok', 'late', 'back'].includes(K.gyeok) ? K.gyeok : 'ok', OUT = d9 !== 'run';
  const ch = { title: '격문의 밤', place: OUT ? '서쪽 암문 · 성 밖 비탈' : '서쪽 암문 위', when: '아흐레째 · 그믐 밤', goal: OUT ? '격문을 품고 — 청 순찰 횃불 빛을 피해 골짜기 길까지' : '강 포수와 암문 위에서 — 횃불 무리 사이 틈에 「지금!」', len: 220, idle: '' };
  const st = { ph: 'brief', alert: 0, slip: 0, pt: 0, lastCov: null, help: 0, promise: false, cloak: false, rope: false, tryN: 1, tryT: 0, running: false, miss: 0, autoSig: false, res: null, done: false, onWall: false, trig: false, cool: 0, hid: false, out: false, waved: false, warn: 0 };
  ch.st = st;
  const NIGHT = { sun: [0x6a78a8, 0.26], hemi: [0x40507a, 0.78, 0x1a1e2a], fog: [0x141a2a, 40, 210], sky: [0x050912, 0x182036, 0x8890b0, [-0.3, 0.2, 0.6], 0.1], clouds: [0x222a40, 0.5], exp: 1.34, snow: [0.1, 0.5] };
  const PRE = { sun: [0x8a94c0, 0.42], hemi: [0x5a6890, 0.9, 0x242a3c], fog: [0x2a3450, 50, 240], sky: [0x0e1630, 0x40507a, 0xa0a8c8, [-0.4, 0.12, 0.6], 0.18], exp: 1.28 };
  const DAWN = { sun: [0xffd0a0, 0.9], hemi: [0x9aa8c4, 1.0, 0x5a6070], fog: [0x8a94a8, 60, 300], sky: [0x4a6088, 0xe0c0a8, 0xffc890, [-0.9, 0.08, 0.2], 0.6], exp: 1.15 };
  c.setLight(NIGHT);

  const objs = [], lights = [], dist = (a, b, x, z) => Math.hypot(a - x, b - z);
  const M = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.92, ...o });
  const box = (w, h, d, col, y = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(col)); m.position.y = y + h / 2; m.castShadow = true; return m; };
  const grp = (...ms) => { const g = new THREE.Group(); for (const m of ms) g.add(m); return g; };
  const add = (o, x, z, ry = 0, y = null) => { o.position.set(x, y != null ? y : H(x, z), z); o.rotation.y = ry; scene.add(o); objs.push(o); return o; };
  const putA = (n, x, z, ry, s, fb, tints, y) => { const o = fort.put(n, x, z, ry, s, fb, tints, y); if (o) objs.push(o); return o; };
  const light = (col, i, d, x, y, z) => { const L = new THREE.PointLight(col, i, d, 1.4); L.position.set(x, y, z); scene.add(L); lights.push(L); return L; };
  const spr = (x, y, z, s, col) => { const g = glow(scene, x, y, z, s, col); g.material.fog = false; objs.push(g); return g; };
  const rockFb = () => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1.25, 0), M(0x7a7a80)); m.scale.set(1, 0.7, 0.9); m.position.y = 0.6; const s = new THREE.Mesh(new THREE.DodecahedronGeometry(1.0, 0), M(0xf2f4f8)); s.scale.set(1, 0.35, 0.85); s.position.y = 1.15; return grp(m, s); };
  const pineFb = () => { const t = new THREE.Mesh(new THREE.ConeGeometry(2.2, 7, 7), M(0x2e4a3a)); t.position.y = 4.2; return grp(box(0.4, 1.4, 0.4, 0x4a3a2a), t); };

  /* ───── 서쪽 암문(임금 판 d09 와 같은 자리) ───── */
  const live = fort.segs.filter((q) => !q.broken), nearSeg = (a) => live.reduce((b, q) => (Math.abs(angD(q.th, a)) < Math.abs(angD(b.th, a)) ? q : b));
  const seg = nearSeg(Math.PI - 0.15), th = seg.th, at = (k, dth = 0) => ringAt(th + dth, k);
  const OD = [Math.cos(th), Math.sin(th)], TD = [-Math.sin(th), Math.cos(th)], faceOut = Math.atan2(OD[0], OD[1]);
  const off = (p, t, i) => [p[0] + TD[0] * t - OD[0] * i, p[1] + TD[1] * t - OD[1] * i];
  const hidden = [];
  if (ART.nh_secret_gate) {
    const Mx = new THREE.Matrix4(), Z = new THREE.Matrix4().makeScale(0, 0, 0), v = new THREE.Vector3();
    scene.traverse((o) => { if (!o.isInstancedMesh) return; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, Mx); v.setFromMatrixPosition(Mx); if (Math.abs(v.x - seg.x) < 0.6 && Math.abs(v.z - seg.z) < 0.6) { hidden.push([o, i, Mx.clone()]); o.setMatrixAt(i, Z); o.instanceMatrix.needsUpdate = true; } } });
    const g = add(art('nh_secret_gate'), seg.x, seg.z, seg.ry, seg.y); g.scale.set(seg.s, 1, 1);
  } else { const o = at(1, 0), ox = o[0] + OD[0] * 1.34, oz = o[1] + OD[1] * 1.34; add(grp(box(2.1, 2.7, 0.1, 0x8a8478), box(1.4, 2.2, 0.14, 0x101014)), ox, oz, seg.ry, H(ox, oz) - 0.1); }
  /* 암문 밖 비탈의 숲을 이 밤만 비운다(빛 부채와 바위가 잘 보이게 — 끝나면 되돌린다) */
  const treesOff = [];
  { const Mx = new THREE.Matrix4(), v = new THREE.Vector3();
    scene.traverse((o) => { if (!o.isBatchedMesh) return; const n = o.instanceCount != null ? o.instanceCount : (o._instanceInfo || []).length; for (let i = 0; i < n; i++) { try { if (!o.getVisibleAt(i)) continue; o.getMatrixAt(i, Mx); } catch (e) { continue; } v.setFromMatrixPosition(Mx); const [a, r] = polar(v.x, v.z), d = r - R(a); if (d > 3 && r < R(a) * 1.66 && Math.abs(angD(a, th)) < 0.3) { o.setVisibleAt(i, false); treesOff.push([o, i]); } } }); }

  /* ───── 자리 ───── */
  const doorIn = at(0.945, 0), door = at(1.06, 0), fireIn = at(0.875, 0.035), VP = at(1.52, 0.02), CF = at(1.6, 0.0), FP = ringAt(th + 0.07, 1.75);
  const nb = nearSeg(th + 0.078), KS = ringAt(th + 0.078, 0.995), kTop = nb.y + WALL_H;
  const nb2 = nearSeg(th - 0.066), MS = ringAt(th - 0.066, 0.995), mTop = nb2.y + WALL_H, WP = at(0.935, -0.05);
  const fireB = c.makeFire(fireIn[0], fireIn[1], { s: 0.55, light: true }); fireB.level = 0.75;
  putA('nh_brazier', fireIn[0], fireIn[1], 0, 1, null);
  const lantern = putA('nh_lantern_post', doorIn[0] + TD[0] * 2.2, doorIn[1] + TD[1] * 2.2, faceOut, 1, () => grp(box(0.16, 2.1, 0.16, 0x4a3426), box(0.4, 0.4, 0.4, 0xf0d8a0, 2.0)));
  spr(doorIn[0] + TD[0] * 2.2, H(doorIn[0], doorIn[1]) + 2.2, doorIn[1] + TD[1] * 2.2, 1.6, 0xffc070);
  /* 성 밖 숨을 곳: 눈 덮인 바위(가려 준다) · 소나무(멀리 꾸밈) */
  const COV = [{ x: door[0], z: door[1], k: 1.06, kind: 'door' }];
  if (OUT) {
    for (const [k, d] of [[1.105, -0.036], [1.11, 0.046], [1.213, 0.004], [1.207, -0.074], [1.219, 0.07], [1.33, 0.032], [1.326, -0.05], [1.447, -0.022], [1.452, 0.062]]) { const [x, z] = at(k, d); putA('nh_rock_snow', x, z, (k * 37) % 6.28, 1.3, rockFb, null, H(x, z) - 0.3); COV.push({ x, z, k, kind: 'rock' }); }
    for (const [k, d] of [[1.16, -0.13], [1.24, 0.14], [1.38, -0.14], [1.47, 0.13], [1.55, -0.06], [1.56, 0.09], [1.12, 0.12]]) { const [x, z] = at(k, d); putA('nh_pine', x, z, k * 5, 0.6, pineFb); }
    for (const [k, d] of [[1.53, -0.01], [1.5, 0.05]]) { const [x, z] = at(k, d); putA('nh_drift', x, z, k * 3, 0.8, null); }
  }
  const hideCov = COV.find((q) => q.k > 1.32 && q.k < 1.34) || COV[0];
  const kOf = (x, z) => { const [a, r] = polar(x, z); return r / R(a); };
  const covAt = (x, z) => COV.find((q) => Math.hypot(x - q.x, z - q.z) < (q.kind === 'door' ? 2.4 : 2.45));
  ch.block = (x, z) => st.out && COV.some((q) => q.kind === 'rock' && Math.hypot(x - q.x, z - q.z) < 1.25);
  ch.ground = (x, z) => (st.onWall && dist(x, z, MS[0], MS[1]) < 4 ? mTop : null);
  ch.miniR = [C[0] - 175, C[1] - 120, C[0] + 60, C[1] + 115];

  /* ───── 사람: 동무 셋 · 장수 · 임금(성벽 위 작은 등불) ───── */
  const sp0 = off(fireIn, 0.4, 4.2); S.px = sp0[0]; S.pz = sp0[1]; S.pdir2 = faceOut; ch.yaw = faceOut + Math.PI;
  const F = (k, kind, p, o) => { const q = ppl.cast(kind, p[0], p[1], 0, o); q.quiet = true; q.look = 'me'; q.fk = k; return q; };
  const kang = F('kang', 'gen', off(fireIn, 1.7, 0.6), { name: '강 포수', role: '늙은 포수', hairC: 0xdcd8d0, mood: 'soft' });
  const dol = F('dol', 'sol', off(fireIn, -1.6, 0.9), { name: '돌쇠', role: '겁 많은 또래', spear: false, small: 0.92, shirt: 0x8a7050, pants: 0x5a4a3a });
  const seok = F('seok', 'sol', off(fireIn, 0.2, -1.5), { name: '석이 형', role: '말수 적은 형', spear: false, shirt: 0x5a6250, pants: 0x3e443a });
  const gen = F('gen', 'gen', off(fireIn, 3.4, 2.4), {}); dol.pose = 'shiver'; seok.pose = 'kneel';
  const runner = ppl.cast('run', ...off(doorIn, -2.2, 0.6), 0, { name: '날랜 전령', role: '발 빠른 군사' }); runner.quiet = true; runner.speed = 6.6; runner.look = 'me'; runner.m.visible = d9 !== 'mak';
  const king = ppl.cast('king', KS[0], KS[1], faceOut, { lantern: true }); king.quiet = true; king.yAt = () => kTop;
  const kingL = spr(KS[0], kTop + 2.1, KS[1], 2.2, 0xffd890);
  const dolP = off([dol.x, dol.z], 0, 1.6); pad('dol', dolP[0], dolP[1], 0x8ad0ff, 1.9);
  const seokP = off([seok.x, seok.z], 0, 1.6); pad('seok', seokP[0], seokP[1], 0x8ad0ff, 1.9);
  pad('door', doorIn[0], doorIn[1], 0xffcf4d, 2.2); pad('door2', door[0], door[1], 0xffcf4d, 2.4); pad('valley', VP[0], VP[1], 0xffcf4d, 2.6); pad('hide', ...off([hideCov.x, hideCov.z], 0, 1.9), 0x8ad0ff, 2.2); pad('post', WP[0], WP[1], 0xffcf4d, 2.2);

  /* ───── 청 순찰 — 횃불과 땅 위 부채꼴 빛 ───── */
  const CL = OUT ? 12 : 10, CHf = OUT ? 0.44 : 0.4;
  function mkCone() {
    const SEG = 14, RG = 5, n = 1 + RG * (SEG + 1), pos = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = [], base = new THREE.Color(0xff9a3a);
    col[0] = base.r * 1.0; col[1] = base.g * 1.0; col[2] = base.b * 1.0;
    for (let r = 1; r <= RG; r++) for (let s = 0; s <= SEG; s++) { const i = 1 + (r - 1) * (SEG + 1) + s, f = (1 - Math.pow(r / RG, 1.6)) * (1 - Math.pow(Math.abs(s - SEG / 2) / (SEG / 2), 4)) * 0.95 + (r === RG ? 0 : 0.03); col[i * 3] = base.r * f; col[i * 3 + 1] = base.g * f; col[i * 3 + 2] = base.b * f; }
    for (let s = 0; s < SEG; s++) idx.push(0, 1 + s, 2 + s);
    for (let r = 1; r < RG; r++) for (let s = 0; s < SEG; s++) { const a = 1 + (r - 1) * (SEG + 1) + s, b = a + SEG + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
    m.frustumCulled = false; m.renderOrder = 3; scene.add(m); objs.push(m);
    return { m, set(x, z, dir, k = 1) { m.visible = k > 0.01; if (!m.visible) return; m.material.opacity = 0.9 * k; pos[0] = x; pos[1] = H(x, z) + 0.18; pos[2] = z;
      for (let r = 1; r <= RG; r++) for (let s = 0; s <= SEG; s++) { const i = 1 + (r - 1) * (SEG + 1) + s, a = dir - CHf + (2 * CHf) * s / SEG, d = CL * r / RG, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d; pos[i * 3] = px; pos[i * 3 + 1] = H(px, pz) + 0.18; pos[i * 3 + 2] = pz; }
      g.attributes.position.needsUpdate = true; } };
  }
  const QING = { name: '청 군사', role: '순찰', shirt: 0x2e3a58, pants: 0x262c3a, spear: false, torch: true };
  /* 밖(OUT): 비탈을 가로지르는 세 줄을 오간다(끝에서 둘러본다) · 위(RUN): 성 밖 비탈 길을 두 무리가 돈다(임금 판 d09 와 같은 길) */
  const LN = OUT ? [{ k: 1.157, hw: 15, sp: 2.3, ph: 0 }, { k: 1.27, hw: 17, sp: 2.6, ph: 7.5 }, { k: 1.39, hw: 15, sp: 2.2, ph: 3 }].map((L) => { const p0 = at(L.k, 0.008); return { ...L, cx: p0[0], cz: p0[1] }; }) : [];
  const RK = 1.22, Rk = R(th) * RK, LL = 140, MID = LL / 2, PV = 3.0, G0 = [MID - 12, MID - 12 + LL / 2];
  const uPos = (u) => ringAt(th + (u - MID) / Rk, RK), uOf = (g, i, t) => (((PV * t + G0[g] - 3.4 * i) % LL) + LL) % LL;
  function pAt(i, t) {
    if (OUT) { const L = LN[i], W = 2 * L.hw / L.sp, P = 1.8, Tc = 2 * (W + P), u = (((t + L.ph) % Tc) + Tc) % Tc; let s, sg, look = 0;
      if (u < W) { s = -L.hw + L.sp * u; sg = 1; } else if (u < W + P) { s = L.hw; sg = 1; look = Math.sin((u - W) / P * Math.PI * 2) * 0.9; } else if (u < 2 * W + P) { s = L.hw - L.sp * (u - W - P); sg = -1; } else { s = -L.hw; sg = -1; look = Math.sin((u - 2 * W - P) / P * Math.PI * 2) * 0.9; }
      return [L.cx + TD[0] * s, L.cz + TD[1] * s, Math.atan2(TD[0] * sg, TD[1] * sg) + look + 0.22 * Math.sin(t * 0.8 + L.ph), true, look === 0]; }
    const g = i >> 1, j = i & 1, u = uOf(g, j, t), [x, z] = uPos(u), [ax, az] = uPos(u + 1.2); return [x, z, Math.atan2(ax - x, az - z) + 0.25 * Math.sin(t * 1.1 + i), u > 3 && u < LL - 3, true]; }
  const NP = OUT ? 3 : 4;
  const pat = Array.from({ length: NP }, (_, i) => { const [x, z] = pAt(i, 0); const p = ppl.cast('sol', x, z, 0, QING); p.quiet = true; p.speed = 0.05; p.cone = mkCone(); p.fl = spr(x, H(x, z) + 2.3, z, 2.6, 0xffa040); p.L = light(0xff9040, 10, 16, x, H(x, z) + 2.6, z); return p; });
  /* 늦게 되돌아온 횃불(전령이 막히는 밤) · 골짜기에서 올라오는 횃불 무리(돌아오는 밤) */
  const extra = { p: null, t: 0 };
  const swarm = { on: false, t: 0, list: [] };
  function lit(x, z, t, m = 0) { for (let i = 0; i < NP; i++) { const [px, pz, dir, vis] = pAt(i, t); if (!vis) continue; const d = Math.hypot(x - px, z - pz); if (d < 2.8 + m) return 1; if (d > CL + m) continue; if (Math.abs(angD(Math.atan2(x - px, z - pz), dir)) < CHf + m * 0.05) return d > CL * 0.72 ? 0.5 : 1; } return 0; }
  const FAR = spr(FP[0], H(FP[0], FP[1]) + 3, FP[1], 9, 0xffd070); FAR.visible = false;
  const myLamp = spr(0, -50, 0, 3.4, 0xffd890); myLamp.visible = false; const myL = light(0xffc070, 0, 14, 0, -50, 0), meL = light(0x9ab0e0, 0, 9, 0, -50, 0);
  const camp = { on: false, fire: null, men: [] };

  /* ───── 처음: 명령이 내려왔다 ───── */
  const whoTxt = d9 === 'mak' ? '막동이에게' : d9 === 'two' ? '막동이와 날랜 전령, 둘에게' : '날랜 전령에게';
  ch.start = () => {
    S.frozen = true; c.kingCmd(OUT ? '격문을 성 밖으로 — 서쪽 암문' : '격문은 날랜 전령이 — 암문을 지켜라'); SFX.gong();
    say('그믐 밤 — 달이 없다. 서쪽 성벽 암문 앞', 's0', 2.6);
    later(1.2, () => cmd('장수', `명령이 내려왔다 — 임금께서 격문을 ${whoTxt} 맡기셨다.${OUT ? ' 서쪽 암문으로 나가 골짜기 길까지 가라!' : ' 막동이는 강 포수와 암문 위에서 횃불 틈을 본다.'}`, 4.4));
    if (OUT) {
      later(5.8, () => ppl.talk(kang, '횃불 빛은 눈 위에 부채처럼 퍼진다. 그 안에서 움직이면 들킨다.', 3.6));
      later(9.6, () => ppl.talk(kang, '빛이 오면 바위 뒤에 딱 멈춰라. 빛이 지나가면 — 다음 바위로.', 3.6));
      later(13.4, () => ppl.talk(dol, '막동아… 정말 나가? 나 같으면 다리가 안 움직일 거야.', 3.4));
      if (d9 === 'two') later(16.6, () => ppl.talk(runner, '나는 왼쪽 골로 간다. 하나라도 닿으면 된다!', 3));
      later(d9 === 'two' ? 19.4 : 16.8, () => { S.frozen = false; st.ph = 'ready'; say('암문 앞 노란 고리로 — 떠나기 전에 동무들 곁에도 설 수 있다(파란 고리)', 'r0', 3.6); }); }
    else {
      later(5.8, () => ppl.talk(runner, '막동아, 네 신호만 믿는다. 횃불이 멀어지면 — 「지금!」', 3.4));
      later(9.4, () => ppl.talk(dol, '휴… 네가 안 나가서 다행이야.', 2.8));
      later(12.4, () => ppl.talk(kang, '나가는 놈보다 문 지키는 놈 눈이 더 밝아야 한다. 올라가자.', 3.4));
      later(15.8, () => { S.frozen = false; st.ph = 'ready'; say('성벽 계단 아래 노란 고리로 — 암문 위 망보는 자리', 'r0', 3.4); }); }
  };

  /* ───── 떠나기 전: 돌쇠와 약속 · 석이 형의 검은 두루마기 ───── */
  function promise() { if (st.promise) return; st.promise = true; val('bond', { dol: 10 }, '꼭 돌아오겠다고 약속했다'); ppl.talk(dol, OUT ? '…약속해. 꼭 돌아온다고.' : '같이 있어 줘서… 고마워.', 3); later(3, () => say(OUT ? '「꼭 돌아올게.」 — 돌쇠와 새끼손가락을 걸었다' : '돌쇠가 곁에서 떨며 같이 서 있다', 'pr', 3)); }
  function cloak() { if (st.cloak) return; st.cloak = true; val('bond', { seok: 8 }, OUT ? '석이 형의 검은 두루마기' : '석이 형이 암문 밧줄을 잡는다'); ppl.talk(seok, OUT ? '……입어. 흰 옷은 눈에 띈다.' : '……밧줄은 내가 잡는다.', 3); if (OUT) later(2.6, () => say('석이 형이 말없이 제 검은 두루마기를 덮어 주었다 — 덜 춥고, 어둠에 잘 숨는다', 'ck', 3.4)); }
  function goOut() { if (st.ph !== 'ready') return; st.ph = 'sneak'; st.out = true; c.meet('gyeok'); S.px = door[0] + OD[0] * 0.6; S.pz = door[1] + OD[1] * 0.6; S.pdir2 = faceOut; S.yaw = S.yawT = faceOut + Math.PI; S.zoom = 1.18; st.lastCov = COV[0]; SFX.door();
    val('bond', { kang: st.help ? 4 : 10 }, '겁나도 나간다'); ppl.talk(kang, '겁나는 게 당연하다. 겁나도 가는 게 용기다.', 3);
    if (d9 === 'two') { runner.x = door[0] + TD[0] * 1.2; runner.z = door[1] + TD[1] * 1.2; runner.look = null; runner.route = [at(1.18, -0.1), at(1.42, -0.17)]; runner.ri = 0; [runner.tx, runner.tz] = runner.route[0]; runner.speed = 3.6; }
    const g = document.getElementById('gauge'); if (g) g.style.display = 'block';
    later(0.6, () => say('암문 밖 — 어둠 속 비탈. 주황 부채꼴이 청 군사의 횃불 빛이다', 'o0', 3.6)); later(4.4, () => say('빛이 멀 때 바위에서 바위로 · 빛이 오면 바위 그늘에 멈춘다', 'o1', 3.4)); }
  function caught() { st.slip++; st.alert = 0.35; S.frozen = true; SFX.bad(); val('cold', 3, '눈밭에 엎드렸다', true); S.tension = 0.8;
    const q = st.lastCov || COV[0]; say('「거기 누구냐!」 — 숨을 죽이고 바위 뒤로 물러났다', 'cg' + st.slip, 2.6);
    later(0.5, () => { const p = q.kind === 'door' ? [q.x + OD[0] * 0.8, q.z + OD[1] * 0.8] : off([q.x, q.z], 0, 1.9); S.px = p[0]; S.pz = p[1]; });
    later(1.8, () => { S.frozen = false; S.tension = 0; }); }
  function trigger() { if (st.trig) return; st.trig = true; SFX.horn();
    if (gk === 'late') { st.ph = 'hide'; camp.on = true; camp.fire = c.makeFire(CF[0], CF[1], { s: 0.8, light: true }); camp.fire.level = 0.9;
      camp.men = [0.9, -0.9].map((d, i) => { const p = off(CF, d * 1.6, -1.2 * (i ? 1 : -1)); const q = ppl.cast('sol', p[0], p[1], 0, { ...QING, torch: false }); q.quiet = true; q.pose = 'sit'; q.ry = Math.atan2(CF[0] - p[0], CF[1] - p[1]); return q; });
      cmd('막동이', '…길목에 청 군사들이 불을 피웠다! 바위 뒤로 물러나 — 새벽을 기다리자.', 3.8); return; }
    st.ph = 'retreat'; swarm.on = true; swarm.t = 0;
    swarm.list = Array.from({ length: 7 }, (_, i) => { const a = at(1.66 + (i % 3) * 0.03, -0.09 + i * 0.03), b = at(1.5 + (i % 2) * 0.02, -0.07 + i * 0.024); return { a, b, g: spr(a[0], H(a[0], a[1]) + 2.4, a[1], 3, 0xffa040) }; });
    cmd('막동이', '횃불이… 너무 많다. 골짜기 아래서 올라온다! 오늘 밤은 못 간다 — 암문으로!', 3.8); }
  function waitDone() { if (st.ph !== 'hide') return; st.ph = 'go2'; c.setLight(PRE); SFX.good();
    for (const q of camp.men) { q.pose = 'stand'; const p = at(1.85, (q.x > CF[0] ? 0.12 : -0.12)); q.tx = p[0]; q.tz = p[1]; q.speed = 2.4; }
    later(2.5, () => { if (camp.fire) camp.fire.level = 0.12; }); later(9, () => { for (const q of camp.men) q.m.visible = false; });
    say('하늘이 조금 밝아진다 — 청 군사들이 불을 끄고 떠났다. 지금이다!', 'gw', 3.4); }
  function wave() { if (st.waved) return; st.waved = true; st.ph = 'wave'; S.frozen = true; const g = document.getElementById('gauge'); if (g) g.style.display = 'none';
    let n = 0; const tg = () => { myLamp.visible = !myLamp.visible; myL.intensity = myLamp.visible ? 12 : 0; if (myLamp.visible) { SFX.tick(); n++; } if (n < 3 || myLamp.visible) later(0.5, tg); else { say('등불을 세 번 흔들었다 — 성벽 위에서 작은 불빛이 한 번 깜박였다', 'wv', 3.6); later(1.4, () => { kingL.scale.setScalar(5); SFX.good(); }); later(2.6, () => kingL.scale.setScalar(2.2)); later(4.8, () => say(d9 === 'two' ? '막동이는 골짜기 길로 — 전령은 왼쪽 골로. 성 밖의 군사들을 찾아 간다' : '막동이는 골짜기 길로 — 성 밖의 군사들을 찾아 간다', 'gn', 3.6)); later(8.6, finish); } };
    st.waveT = S.cht; later(0.3, tg); }
  function backIn() { if (st.ph !== 'retreat') return; st.ph = 'home'; st.out = false; S.frozen = true; SFX.door(); const g = document.getElementById('gauge'); if (g) g.style.display = 'none'; S.zoom = 1;
    const p = off(doorIn, 0.5, 1.4); S.px = p[0]; S.pz = p[1]; S.pdir2 = faceOut + Math.PI; kang.tx = p[0] + TD[0] * 1.4; kang.tz = p[1] + TD[1] * 1.4; dol.tx = p[0] - TD[0] * 1.4; dol.tz = p[1] - TD[1] * 1.4; dol.pose = 'stand';
    later(0.8, () => ppl.talk(dol, '막동아…! 살아 왔구나!', 2.8)); later(3.6, () => ppl.talk(kang, '잘 돌아왔다. 살아 돌아온 게 먼저다. 격문은 다시 보내면 된다.', 3.8));
    if (st.promise) later(7.6, () => say('돌쇠와 한 약속 — 지켰다', 'pk', 2.6)); later(st.promise ? 10.4 : 8.4, finish); }

  /* ───── 암문 위(RUN): 「지금!」 ───── */
  const hb = document.createElement('button'); hb.id = 's09sig'; hb.innerHTML = '🏮 지금! — 줄을 당겨 신호 <kbd>F</kbd>';
  hb.style.cssText = 'position:fixed;left:50%;bottom:' + (innerWidth <= 640 ? 300 : 196) + 'px;transform:translateX(-50%);z-index:30;display:none;padding:13px 24px;font:800 19px/1.2 inherit;border-radius:14px;border:2px solid #7a5a1a;background:#f4e2b0;color:#3a2a10;box-shadow:0 4px 0 #7a5a1a;cursor:pointer;white-space:nowrap';
  document.body.appendChild(hb); hb.onclick = (e) => { e.stopPropagation(); signal(false); }; hb.addEventListener('pointerdown', (e) => e.stopPropagation());
  const onKey = (e) => { if (e.code === 'KeyF' && !e.repeat && hb.style.display !== 'none') signal(false); }; addEventListener('keydown', onKey);
  function nearest(t) { let nd = 999; for (let i = 0; i < NP; i++) { const g = i >> 1, j = i & 1, u = uOf(g, j, t); if (u > 3 && u < LL - 3) nd = Math.min(nd, Math.abs(u - MID)); } return nd; }
  const crossT = dist(...at(1.04, 0.01), ...at(RK, 0.02)) / 6.6 + 0.6;
  const safeAt = (t) => { for (let q = t + 0.6; q <= t + 0.6 + crossT; q += 0.1) if (nearest(q) < 13) return false; return true; };
  function climb() { if (st.ph !== 'ready') return; st.ph = 'watch'; st.onWall = true; S.frozen = true; S.px = MS[0]; S.pz = MS[1]; S.pdir2 = faceOut; st.tryT = 0; SFX.step();
    const q = ringAt(th - 0.066 + 0.014, 0.995); kang.x = kang.tx = q[0]; kang.z = kang.tz = q[1]; kang.yAt = () => mTop; kang.look = null; kang.ry = faceOut; kang.pose = 'kneel';
    const q2 = ringAt(th - 0.066 - 0.014, 0.995); dol.x = dol.tx = q2[0]; dol.z = dol.tz = q2[1]; dol.yAt = () => mTop; dol.look = null; dol.ry = faceOut; dol.pose = 'shiver';
    runner.x = runner.tx = doorIn[0]; runner.z = runner.tz = doorIn[1]; runner.m.visible = false;
    const g = document.getElementById('gauge'); if (g) g.style.display = 'block';
    cmd('강 포수', '저 아래 — 횃불 무리가 비탈 길을 돈다. 한 무리가 지나간 뒤, 다음 무리가 오기 전이 틈이다.', 4.2); later(4.6, () => say('횃불이 멀어지면 「🏮 지금!」 — 줄을 당겨 암문 안 전령에게 알린다', 'w1', 3.6)); }
  function signal(auto) { if (st.ph !== 'watch' || st.running || st.cool > 0) return;
    if (!auto && !safeAt(st.pt)) { st.miss++; st.cool = 1.4; SFX.bad(); ppl.talk(kang, ['아직이다! 횃불이 가깝다.', '기다려라… 빛이 아직 길 위에 있다.', '서두르지 마라 — 다음 틈을 보자.'][Math.min(2, st.miss - 1)], 2.4); return; }
    st.running = true; hb.style.display = 'none'; SFX.horn(); if (auto) st.autoSig = true;
    say(auto ? '강 포수가 줄을 당겼다 — 암문이 열린다' : '🏮 줄을 당겼다 — 암문이 열린다', 'sg' + st.tryN, 2.4);
    const fail = (gk === 'late' && st.tryN === 1) || gk === 'back';
    later(0.6, () => { const [x, z] = at(1.04, 0.01); runner.x = runner.tx = x; runner.z = runner.tz = z; runner.m.visible = true; runner.pose = 'stand'; runner.speed = 6.6; runner.st = 'out'; runner.ok = !fail; SFX.door();
      runner.route = fail ? [at(1.13, 0.012)] : [at(RK, 0.02), at(1.46, 0.05)]; runner.ri = 0; [runner.tx, runner.tz] = runner.route[0];
      if (fail) { const a = at(RK + 0.11, -0.06); extra.p = ppl.cast('sol', a[0], a[1], 0, QING); extra.p.quiet = true; extra.p.speed = 3.2; const b = at(1.15, -0.012); extra.p.tx = b[0]; extra.p.tz = b[1]; extra.p.cone = mkCone(); extra.p.fl = spr(a[0], H(a[0], a[1]) + 2.3, a[1], 2.6, 0xffa040); extra.t = 0; later(1.2, () => say('횃불 하나가 갑자기 길을 되돌아온다!', 'rv' + st.tryN, 2.6)); } }); }
  function stepRunner(dt) { const m = runner; if (!m.st) return;
    if (m.st === 'out' && dist(m.x, m.z, m.tx, m.tz) < 0.6) { m.ri++; if (m.ri < m.route.length) [m.tx, m.tz] = m.route[m.ri]; else if (m.ok) { m.st = 'gone'; m.m.visible = false; } else { m.st = 'hide'; m.pose = 'kneel'; m.hT = 2.6; ppl.talk(m, '…!', 1.6); } }
    if (m.st === 'hide' && (m.hT -= dt) <= 0) { m.st = 'ret'; m.pose = 'stand'; [m.tx, m.tz] = at(1.04, 0.01); }
    if (m.st === 'ret' && dist(m.x, m.z, m.tx, m.tz) < 0.6) { m.st = 'back'; m.m.visible = false; } }
  function resolveTry() { const ok = runner.st === 'gone'; st.running = false; runner.st = null;
    if (extra.p) { extra.p.m.visible = false; extra.p.cone.m.visible = false; extra.p.fl.visible = false; extra.p = null; }
    if (ok) { st.res = st.tryN === 1 ? 'ok' : 'late'; st.ph = 'lamp'; SFX.good(); say('전령이 어둠 속 골짜기로 사라졌다 — 이제 등불을 기다린다', 'gone', 3.2); later(2.6, blink); return; }
    if (st.tryN === 1) { st.tryN = 2; st.tryT = 0; st.hint = false; SFX.bad(); c.setLight(PRE); say('전령이 바위 뒤에 엎드렸다가 돌아왔다 — 동트기 전에 한 번 더', 'bk1', 3.4); later(3.4, () => ppl.talk(kang, '네 탓이 아니다. 횃불이 길을 바꿨다. 한 번 더 보자.', 3.2)); return; }
    st.res = 'back'; st.ph = 'lamp'; SFX.bad(); c.setLight(DAWN); say('동이 튼다 — 오늘 밤에는 나가지 못했다', 'bk2', 3.2); later(3.4, () => ppl.talk(kang, '살아 돌아왔으면 됐다. 격문은 다시 보내면 된다.', 3.4)); later(7.4, finish); }
  function blink() { let n = 0; const tg = () => { FAR.visible = !FAR.visible; if (FAR.visible) { SFX.tick(); n++; } if (n < 3 || FAR.visible) later(0.5, tg); else { FAR.visible = true; FAR.material.opacity = 0.5; say('멀리 골짜기에서 등불이 세 번 깜박였다 — 빠져나갔다!', 'bl', 3.4); later(1.4, () => ppl.talk(dol, '봤어? 봤지! 세 번!', 2.4)); later(4.6, finish); } }; tg(); }

  /* ───── 할 일 ───── */
  const near = (k, r) => pads[k] && dist(S.px, S.pz, pads[k].x, pads[k].z) < (r || pads[k].r + 0.4);
  function nextCov() { const k0 = kOf(S.px, S.pz); const L = COV.filter((q) => q.kind === 'rock' && q.k > k0 + 0.035).sort((a, b) => (a.k - b.k) * 40 + (Math.hypot(a.x - S.px, a.z - S.pz) - Math.hypot(b.x - S.px, b.z - S.pz)) * 0.25); return L[0] || null; }
  const goalOf = () => { if (st.ph === 'retreat') return [pads.door2.x, pads.door2.z]; if (st.ph === 'hide') return [pads.hide.x, pads.hide.z]; const q = nextCov(); if (q && st.ph === 'sneak' && kOf(q.x, q.z) < (gk === 'ok' ? 1.5 : 1.36)) return off([q.x, q.z], 0, 1.9); return VP; };
  ch.tasks = () => {
    const ph = st.ph, L = [], T = (id, t, req, done, atF, how, tag, o = {}) => { const a = atF(); L.push({ id, t, req, done, at: atF, how, tag, wait: !done() && !a, ...o }); };
    if (OUT) {
      if (ph === 'ready' || ph === 'brief') { L.push({ id: 'dol', t: '돌쇠와 약속한다', req: false, done: () => st.promise, at: () => (ph === 'ready' && !st.promise ? [pads.dol.x, pads.dol.z] : null), how: '파란 고리에 가만히 서기', tag: '🤙 돌쇠' });
        L.push({ id: 'seok', t: '석이 형 곁에 선다', req: false, done: () => st.cloak, at: () => (ph === 'ready' && !st.cloak ? [pads.seok.x, pads.seok.z] : null), how: '파란 고리에 가만히 서기', tag: '🧥 석이 형' }); }
      T('door', '서쪽 암문으로 나간다', true, () => st.out || ['wave', 'home', 'end'].includes(ph), () => (ph === 'ready' ? doorIn : null), '암문 앞 노란 고리에 가만히 서기', '🌑 서쪽 암문');
      T('sneak', gk === 'back' ? '횃불 빛을 피해 비탈을 내려간다' : '횃불 빛을 피해 골짜기 길까지', true, () => st.trig || st.waved, () => (ph === 'sneak' ? goalOf() : null), () => (covAt(S.px, S.pz) ? '🪨 바위 그늘 — 빛이 멀어지면 다음 바위로' : '주황 빛 밖에서 움직이기 — 빛이 오면 바위 뒤에 멈춘다'), () => { const q = nextCov(); return q && kOf(q.x, q.z) < 1.5 ? '🪨 다음 바위' : '🌲 골짜기 길'; });
      if (gk === 'late') { T('hide', '바위 뒤에서 새벽을 기다린다', true, () => ph === 'go2' || st.waved, () => (ph === 'hide' ? [pads.hide.x, pads.hide.z] : null), '파란 고리에 가만히 — 숨죽이고 기다리기', '🪨 숨는 바위', { wait: ph === 'sneak' }); }
      if (gk !== 'back') T('lamp', '골짜기 길에서 등불을 세 번 흔든다', true, () => st.waved, () => (ph === 'go2' || (ph === 'sneak' && gk === 'ok' && kOf(S.px, S.pz) > 1.42) ? VP : null), '노란 고리에 가만히 서기', '🏮 골짜기 길', { wait: ph !== 'go2' && !(ph === 'sneak' && gk === 'ok' && kOf(S.px, S.pz) > 1.42) && !st.waved });
      else T('back', '암문으로 돌아간다', true, () => ['home', 'end'].includes(ph), () => (ph === 'retreat' ? [pads.door2.x, pads.door2.z] : null), '빛을 피해 암문 밖 노란 고리로', '🌑 암문', { wait: ph === 'sneak' });
    } else {
      L.push({ id: 'seok', t: '석이 형과 암문 밧줄', req: false, done: () => st.cloak, at: () => (ph === 'ready' && !st.cloak ? [pads.seok.x, pads.seok.z] : null), how: '파란 고리에 가만히 서기', tag: '🪢 석이 형' });
      L.push({ id: 'dol', t: '돌쇠 곁에 선다', req: false, done: () => st.promise, at: () => (ph === 'ready' && !st.promise ? [pads.dol.x, pads.dol.z] : null), how: '파란 고리에 가만히 서기', tag: '🫂 돌쇠' });
      T('post', '암문 위 망보는 자리로', true, () => st.onWall, () => (ph === 'ready' ? WP : null), '성벽 계단 아래 노란 고리', '🪜 망보는 자리');
      T('sig', '횃불 무리 사이 틈에 「지금!」', true, () => !!st.res, () => null, () => `횃불이 멀어지면 🏮 지금! · ${st.tryN === 2 ? '마지막 기회' : '기회 두 번'}`, '🏮', { wait: true }); }
    return L; };
  ch.job = () => {
    const ph = st.ph;
    if (ph === 'ready') {
      if (!st.promise && near('dol', 2.2)) return { key: 'dol', label: OUT ? '🤙 「꼭 돌아올게」' : '🫂 돌쇠 곁에 선다', need: 1, fn: promise };
      if (!st.cloak && near('seok', 2.2)) return { key: 'seok', label: OUT ? '🧥 석이 형 곁에 선다' : '🪢 밧줄을 같이 잡는다', need: 1, fn: cloak };
      if (OUT && near('door', 2.6)) return { key: 'door', label: '🌑 암문을 열고 나간다', need: 0.8, fn: goOut };
      if (!OUT && near('post', 2.6)) return { key: 'post', label: '🪜 성벽 위로 오른다', need: 0.6, fn: climb };
      return null; }
    if (ph === 'hide' && near('hide', 2.4)) return { key: 'hide', label: '🤫 숨죽이고 기다린다…', need: 6, fn: waitDone };
    if ((ph === 'go2' || (ph === 'sneak' && gk === 'ok')) && near('valley', 2.8)) return { key: 'lamp', label: '🏮 등불을 세 번 흔든다', need: 1, fn: wave };
    if (ph === 'retreat' && near('door2', 2.8)) return { key: 'back', label: '🌑 암문으로 들어간다', need: 0.6, fn: backIn };
    return null; };

  ch.update = (dt) => {
    const t = S.t || 0, ph = st.ph;
    if (st.cool > 0) st.cool -= dt;
    if (ph === 'sneak' || ph === 'hide' || ph === 'go2' || ph === 'retreat' || ph === 'watch' || ph === 'lamp' || ph === 'wave') st.pt += dt;
    /* 순찰과 빛 부채 */
    const vis0 = OUT ? st.out || ph === 'wave' : st.onWall;
    for (let i = 0; i < NP; i++) { const p = pat[i], [x, z, dir, vis, wk] = pAt(i, st.pt), v = vis && vis0; p.x = x; p.z = z; p.ry = dir; p.tx = wk ? x + Math.sin(dir) : x; p.tz = wk ? z + Math.cos(dir) : z; p.m.visible = v; p.fl.visible = v; p.fl.position.set(x + Math.sin(dir) * 0.35, H(x, z) + 2.3 + Math.sin(t * 9 + i) * 0.05, z + Math.cos(dir) * 0.35); p.fl.material.opacity = 0.75 + Math.random() * 0.25;
      p.L.position.set(x + Math.sin(dir) * 2, v ? H(x, z) + 2.8 : -50, z + Math.cos(dir) * 2); p.L.intensity = (ph === 'go2' || (ph === 'lamp' && st.res === 'back') ? 6 : 10) + Math.random() * 1.5; p.cone.set(x, z, dir, v ? (st.res === 'back' && ph === 'lamp' ? 0.4 : 1) : 0); }
    if (extra.p) { const e = extra.p; e.cone.set(e.x, e.z, e.ry, 1); e.fl.position.set(e.x, H(e.x, e.z) + 2.3, e.z); }
    if (swarm.on) { swarm.t += dt; const k = Math.min(1, swarm.t / 14); for (const s of swarm.list) { const x = s.a[0] + (s.b[0] - s.a[0]) * k, z = s.a[1] + (s.b[1] - s.a[1]) * k; s.g.position.set(x, H(x, z) + 2.4 + Math.sin(t * 7 + x) * 0.06, z); s.g.material.opacity = 0.7 + Math.random() * 0.3; } }
    kingL.material.opacity = 0.75 + Math.sin(t * 3) * 0.1;
    meL.intensity = st.out ? 5 : 0; meL.position.set(S.px, H(S.px, S.pz) + 3.2, S.pz);
    if (myLamp.visible) { const y = H(S.px, S.pz) + 2.2 + Math.sin(t * 14) * 0.2; myLamp.position.set(S.px + Math.sin(t * 9) * 0.4, y, S.pz); myL.position.set(S.px, y, S.pz); }
    /* 밤 숨기 */
    if (ph === 'sneak' || ph === 'go2' || ph === 'retreat' || ph === 'hide') {
      const q = covAt(S.px, S.pz); st.hid = !!q; if (q) st.lastCov = q;
      const L = q ? 0 : lit(S.px, S.pz, st.pt), k0 = kOf(S.px, S.pz);
      if (!S.frozen) { if (L) st.alert += dt * (S.moving ? 1.25 : 0.38) * L * (st.cloak ? 0.85 : 1); else st.alert = Math.max(0, st.alert - dt * 0.45); if (st.alert >= 1) caught(); }
      S.tension = S.frozen ? S.tension : Math.min(0.75, st.alert * 0.8 + (L ? 0.2 : 0));
      if (Math.floor(st.pt / 4) !== Math.floor((st.pt - dt) / 4)) val('cold', st.cloak ? 0.5 : 1, '눈밭의 밤', true);
      if (ph === 'sneak' && gk !== 'ok' && k0 > 1.37) trigger();
      if (ph === 'retreat' && k0 < 1.13 && !st.warn) { st.warn = 1; say('암문이 저기다 — 조금만 더', 'nw', 2); }
      const g = document.getElementById('gauge');
      if (g && !S.frozen) { g.style.display = 'block'; g.querySelector('.lt').textContent = `👁 들킬 뻔 — 눈길 ${Math.round(st.alert * 100)}%${st.slip ? ` · 물러난 번 ${st.slip}` : ''}`; g.querySelector('i').style.width = Math.min(100, st.alert * 100) + '%';
        g.querySelector('.fl').textContent = q ? '🪨 바위 그늘 — 여기선 들키지 않는다' : L ? '🔥 빛 안이다! 멈추거나 바위 뒤로' : '🌑 어둠 속 — 빛이 멀 때 다음 바위로'; g.className = 'gauge' + (L ? ' hot' : q ? ' ok' : ''); }
      if (d9 === 'two' && runner.route) { const m = runner; if (dist(m.x, m.z, m.tx, m.tz) < 0.7) { m.ri++; if (m.ri < m.route.length) [m.tx, m.tz] = m.route[m.ri]; else { m.m.visible = false; m.route = null; } } } }
    /* 암문 위 */
    if (ph === 'watch') { const nd = nearest(st.pt); S.tension = Math.max(0, Math.min(0.7, (1 - nd / 34) * 0.7));
      if (Math.floor(st.pt / 4) !== Math.floor((st.pt - dt) / 4)) { val('sleep', 1.5, '밤새 망을 본다', true); val('cold', 1, '성벽 위 바람', true); }
      if (!st.running) { st.tryT += dt; hb.style.display = 'block';
        if (st.tryT > 9 && !st.hint) { st.hint = true; ppl.talk(kang, '횃불 무리가 막 지나간 뒤 — 다음 무리가 오기 전이다.', 3.2); }
        if (st.tryT > 22 && safeAt(st.pt)) signal(true); }
      else { stepRunner(dt); if (runner.st === 'gone' || runner.st === 'back') resolveTry(); }
      const g = document.getElementById('gauge');
      if (g) { g.style.display = 'block'; g.querySelector('.lt').textContent = `🏮 ${st.tryN === 1 ? '첫 번째' : '마지막'} 신호 — 횃불 무리 사이의 틈`; g.querySelector('i').style.width = Math.min(100, nd / 45 * 100) + '%'; const ok = safeAt(st.pt); g.querySelector('.fl').textContent = `가장 가까운 횃불 ${Math.round(nd)}걸음 · ${st.running ? '전령이 나갔다…' : ok ? '멀다 — 지금!' : '가깝다 — 기다리자'}`; g.className = 'gauge' + (st.running ? '' : ok ? ' ok' : ' hot'); } }
    else { hb.style.display = 'none'; if (!OUT) { stepRunner(dt); if (ph !== 'lamp') S.tension = 0; } }
    if (ph === 'lamp' || ph === 'wave' || ph === 'home' || ph === 'end') { S.tension = 0; const g = document.getElementById('gauge'); if (g) g.style.display = 'none'; }
    pads.dol.m.visible = ph === 'ready' && !st.promise; pads.seok.m.visible = ph === 'ready' && !st.cloak; pads.door.m.visible = OUT && ph === 'ready'; pads.post.m.visible = !OUT && ph === 'ready';
    pads.door2.m.visible = ph === 'retreat'; pads.valley.m.visible = ph === 'go2' || (ph === 'sneak' && gk === 'ok'); pads.hide.m.visible = ph === 'hide';
  };

  /* ───── 장면 카메라 · 꼬리표 · 작은 지도 ───── */
  ch.cine = () => {
    if (st.ph === 'wave') { const late = S.cht - st.waveT > 3.4, p = late ? [S.px + OD[0] * 6 + TD[0] * 2.5, S.pz + OD[1] * 6 + TD[1] * 2.5] : [S.px + OD[0] * 7.5 + TD[0] * 4.5, S.pz + OD[1] * 7.5 + TD[1] * 4.5], hp = H(S.px, S.pz); return late ? { pos: [p[0], hp + 4.2, p[1]], look: [KS[0], kTop - 4, KS[1]], fov: 44 } : { pos: [p[0], hp + 4.6, p[1]], look: [S.px - OD[0] * 2, hp + 1.2, S.pz - OD[1] * 2], fov: 50 }; }
    if (st.onWall && !S.scoping) { const far = st.ph === 'lamp' && st.res !== 'back', q = ringAt(th - 0.04, far ? 0.92 : 0.86), lk = far ? FP : at(1.24, 0); return { pos: [q[0], mTop + (far ? 22 : 15), q[1]], look: [lk[0], H(lk[0], lk[1]) + 0.5, lk[1]], fov: far ? 40 : 52 }; }
    if (st.ph === 'home') { const p = off(doorIn, 4, 7); return { pos: [p[0], H(p[0], p[1]) + 3.4, p[1]], look: [S.px, H(S.px, S.pz) + 1.2, S.pz], fov: 48 }; }
    return null; };
  ch.eye = () => (st.onWall ? [S.px, mTop + 1.7, S.pz] : null);
  ch.scopeYaw = () => faceOut;
  ch.tags = (put) => {
    const ph = st.ph, hy = (x, z, h) => H(x, z) + h;
    if (ph === 'brief' || ph === 'ready') { put(kang.x, hy(kang.x, kang.z, 2.6), kang.z, '강 포수'); put(dol.x, hy(dol.x, dol.z, 2.4), dol.z, '돌쇠'); put(seok.x, hy(seok.x, seok.z, 2.2), seok.z, '석이 형'); }
    if (st.out && ph !== 'wave') {
      for (let i = 0; i < NP; i++) { const p = pat[i]; if (!p.m.visible) continue; const d = Math.hypot(p.x - S.px, p.z - S.pz); if (d < 26) put(p.x, hy(p.x, p.z, 3.3), p.z, d < 12 ? '🔥 청 순찰 — 가깝다' : '🔥 청 순찰', d < 12 ? 'hot' : ''); }
      if (st.hid && st.alert < 0.05 && ph !== 'retreat' && !pat.some((p) => p.m.visible && Math.hypot(p.x - S.px, p.z - S.pz) < 15)) put(S.px, hy(S.px, S.pz, 2.9), S.pz, '🪨 숨었다', 'good');
      if (camp.on && ph === 'hide') put(CF[0], hy(CF[0], CF[1], 3.4), CF[1], '🔥 청 군사들의 불 — 길목', 'hot');
      if (swarm.on && ph === 'retreat') { const s = swarm.list[3]; put(s.g.position.x, s.g.position.y + 1.2, s.g.position.z, '🔥🔥 횃불 무리', 'hot'); }
      if (ph === 'sneak' || ph === 'go2') put(KS[0], kTop + 3.2, KS[1], '🏮 성벽 위 — 임금님'); }
    if (st.onWall && !S.scoping) {
      const gp = at(1.06); put(gp[0], hy(gp[0], gp[1], 3.4), gp[1], '🌑 암문');
      if (st.ph === 'watch') for (let i = 0; i < NP; i += 2) { const p = pat[i]; if (!p.m.visible) continue; const u = uOf(i >> 1, 0, st.pt), d = Math.abs(u - MID); put(p.x, hy(p.x, p.z, 3.4), p.z, d < 16 ? '🔥 청 순찰 — 가깝다' : '🔥 청 순찰', d < 16 ? 'hot' : ''); }
      if (runner.m.visible) put(runner.x, hy(runner.x, runner.z, 2.6), runner.z, '🏃 전령', 'good');
      if (st.ph === 'lamp' && FAR.visible) put(FP[0], hy(FP[0], FP[1], 6), FP[1], '🏮 골짜기 등불', 'good'); }
  };
  ch.mini = (g, k, X, Z) => { for (let i = 0; i < NP; i++) { const p = pat[i]; if (!p.m.visible) continue; g.fillStyle = '#e06a2a'; g.beginPath(); g.moveTo(X(p.x), Z(p.z)); g.arc(X(p.x), Z(p.z), CL * k, -p.ry + Math.PI / 2 - CHf, -p.ry + Math.PI / 2 + CHf); g.closePath(); g.globalAlpha = 0.45; g.fill(); g.globalAlpha = 1; g.beginPath(); g.arc(X(p.x), Z(p.z), 3, 0, 6.28); g.fill(); }
    g.fillStyle = '#222'; const gp = at(1.0); g.fillRect(X(gp[0]) - 3, Z(gp[1]) - 3, 6, 6); if (OUT) { g.fillStyle = '#e8c020'; g.beginPath(); g.arc(X(VP[0]), Z(VP[1]), 5, 0, 6.28); g.fill(); } };
  ch.timeK = () => (st.ph === 'watch' ? Math.max(0, 1 - st.tryT / 22) : 1);

  ch.assist = (lv) => {
    const ph = st.ph;
    if (lv === 1) { const T1 = { ready: OUT ? ['강 포수', '막동아, 암문 앞 노란 고리다. 동무들한테 한마디 하고 가도 된다.'] : ['강 포수', '성벽 계단 아래 노란 고리로 가자.'], sneak: ['(속으로)', '빛이 멀어지면 다음 바위로… 빛이 오면 멈춘다.'], hide: ['(속으로)', '파란 고리 바위 뒤에 숨어서 기다리자.'], go2: ['(속으로)', '골짜기 길 노란 고리로 — 등불을 흔들자.'], retreat: ['(속으로)', '암문으로 돌아가자. 빛을 피해서.'] }; const m = T1[ph]; if (m) cmd(m[0], m[1], 3); return; }
    st.help++;
    if (ph === 'ready') { if (OUT) { S.px = doorIn[0]; S.pz = doorIn[1]; say('강 포수가 등을 떠밀었다 — 「가라, 막동아」', 'as1', 2.6); goOut(); } else { S.px = WP[0]; S.pz = WP[1]; say('강 포수가 손을 잡아 끌었다', 'as1', 2.4); climb(); } return; }
    if (ph === 'sneak') { val('cold', 8, '눈밭에 오래 엎드려 있었다'); const p = gk === 'ok' ? VP : off([hideCov.x, hideCov.z], 0, -2); S.px = p[0]; S.pz = p[1]; say('어둠이 짙어진 틈에 — 바위를 더듬어 한참 걸려 내려갔다', 'as2', 3); if (gk !== 'ok') trigger(); return; }
    if (ph === 'hide') { S.px = pads.hide.x; S.pz = pads.hide.z; waitDone(); return; }
    if (ph === 'go2') { S.px = VP[0]; S.pz = VP[1]; wave(); return; }
    if (ph === 'retreat') { val('cold', 6, '눈밭을 기어 돌아왔다'); S.px = pads.door2.x; S.pz = pads.door2.z; backIn(); } };
  ch.bot = { pads: () => ({ dol: [pads.dol.x, pads.dol.z], seok: [pads.seok.x, pads.seok.z], door: doorIn, door2: [pads.door2.x, pads.door2.z], valley: VP, hide: [pads.hide.x, pads.hide.z], post: WP }), goal: () => goalOf(), hidden: () => !!covAt(S.px, S.pz),
    clear: (x1, z1, sp = 6.5, m = 1) => { const x0 = S.px, z0 = S.pz, D = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.ceil(D / 0.8)); for (let i = 1; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; if (covAt(x, z)) continue; if (lit(x, z, st.pt + 0.25 + D * i / n / sp, m)) return false; } return true; },
    safe: () => safeAt(st.pt), signal: (a) => signal(!!a), k: () => kOf(S.px, S.pz), OUT, gk, d9 };

  function finish() {
    if (st.done) return; st.done = true; st.ph = 'end'; S.frozen = true; S.tension = 0; hb.style.display = 'none'; const g = document.getElementById('gauge'); if (g) g.style.display = 'none';
    const res = OUT ? gk : st.res || 'back', Kn = d9 === 'mak' ? '격문을 막동이에게 맡겼다' : d9 === 'two' ? '격문을 막동이와 날랜 전령 둘에게 맡겼다' : '격문을 날랜 전령에게 맡겼다';
    S.tags.s09 = OUT ? 'out' : 'guard'; S.tags.s09slip = st.slip; if (st.promise) S.tags.promiseDol = 1;
    if (OUT && res !== 'back' && st.slip === 0 && !st.help) val('bond', { kang: 5 }, '강 포수 말대로 해냈다');
    if (!OUT) { val('bond', { kang: st.miss === 0 && !st.autoSig ? 12 : 6 }, st.miss === 0 && !st.autoSig ? '「눈이 밝구나」' : '「그래도 잘했다」'); }
    if (OUT && res === 'back') val('bond', { dol: 4, kang: 3 }, '살아 돌아왔다');
    const me = OUT ? (res === 'ok' ? '횃불 빛을 피해 골짜기까지 — 등불을 세 번 흔들었다' : res === 'late' ? '길목이 막혀 바위 뒤에서 새벽을 기다렸다가 — 두 번째에 골짜기로' : '횃불이 너무 많아 암문으로 돌아왔다 — 격문은 품에 그대로')
      : (res === 'ok' ? '암문 위에서 「지금!」 — 전령이 골짜기로 사라졌다' : res === 'late' ? '한 번은 막혔다 — 동트기 전 두 번째 「지금!」' : '두 번 다 횃불에 막혔다 — 전령이 돌아왔다');
    S.tags.kline = { ...(S.tags.kline || {}), s09: [`임금: ${Kn}`, `나: ${me}`] };
    S.tags.diary = { ...(S.tags.diary || {}), s09: `아흐레째 — 그믐 밤. ${OUT ? '격문을 품고 서쪽 암문을 나갔다. ' : '강 포수와 암문 위에서 횃불 틈을 보았다. '}${me}.` };
    const head = OUT ? (res === 'ok' ? '골짜기 길에서 등불 세 번' : res === 'late' ? '새벽 직전 — 두 번째에 빠져나갔다' : '돌아왔다 — 격문은 품에 그대로') : (res === 'ok' ? '「지금!」 — 등불이 세 번 깜박였다' : res === 'late' ? '동트기 전, 두 번째 「지금!」' : '두 번 다 막혔다 — 그래도 모두 살았다');
    const marks = OUT ? [{ t: st.help ? '곁의 도움을 받았다' : '내 발로 바위에서 바위로', ok: !st.help }, { t: `들킬 뻔해 물러난 번 ${st.slip}`, ok: st.slip <= 1 }, { t: res === 'back' ? '살아 돌아왔다' : '골짜기 길에 닿았다', ok: res !== 'back' }, { t: '돌쇠와 약속', ok: st.promise }]
      : [{ t: st.autoSig ? '강 포수가 대신 줄을 당겼다' : '「지금!」을 내가 외쳤다', ok: !st.autoSig }, { t: `너무 일러 붙잡힌 번 ${st.miss}`, ok: st.miss === 0 }, { t: res === 'back' ? '전령이 돌아왔다' : '전령이 빠져나갔다', ok: res !== 'back' }];
    const lines = OUT ? [`장수가 명령을 전했다 — 임금께서 ${Kn.replace('격문을 ', '격문을 ')}.`, `강 포수의 말: 「빛이 오면 멈추고, 빛이 지나가면 다음 바위로.」${st.cloak ? ' 석이 형이 검은 두루마기를 덮어 주었다.' : ''}${st.promise ? ' 돌쇠와 꼭 돌아오겠다고 약속했다.' : ''}`,
      res === 'ok' ? `청 순찰 횃불 빛을 피해 비탈을 내려가 골짜기 길에서 등불을 세 번 흔들었다.${st.slip ? ` (들킬 뻔해 ${st.slip}번 물러났다)` : ''}` : res === 'late' ? '길목에 청 군사들이 불을 피웠다. 바위 뒤에서 숨죽이고 기다리다가, 새벽 직전에 골짜기로 빠져나갔다.' : '골짜기 아래서 횃불 무리가 올라왔다. 암문으로 돌아왔다 — 강 포수가 「살아 돌아온 게 먼저다」 했다.']
      : [`장수가 명령을 전했다 — 임금께서 ${Kn}. 막동이는 강 포수와 암문을 지켰다.`, `성벽 위에서 청 순찰 횃불 무리를 지켜보다 — ${st.autoSig ? '강 포수가 줄을 당겼다' : '「지금!」 줄을 당겼다'}.${st.miss ? ` 너무 일러 ${st.miss}번 붙잡혔다.` : ''}`, res === 'ok' ? '전령이 골짜기로 사라지고, 멀리서 등불이 세 번 깜박였다.' : res === 'late' ? '처음엔 횃불이 되돌아와 막혔다. 동트기 전 두 번째에 빠져나갔다.' : '두 번 다 횃불에 막혀 전령이 돌아왔다. 동이 텄다.'];
    endChapter({ head, v0, t0, marks, lines,
      quotes: [['강 포수', OUT ? (res === 'back' ? '살아 돌아온 게 이긴 거다.' : '겁나도 가는 게 용기다.') : '나가는 놈보다 문 지키는 놈 눈이 밝아야 한다.'], ['돌쇠', OUT ? (st.promise ? '약속했지? 꼭 돌아와.' : '막동아…') : '봤어? 세 번!'], ['석이 형', st.cloak ? '……' : '(말없이 불을 쬔다)']],
      morning: OUT ? (res === 'back' ? '「격문은 성 안에 남았다. 막동이는 동쪽 성벽으로 돌아갔다.」' : '「며칠 뒤, 막동이는 남쪽 산길로 몰래 성에 돌아왔다. 격문은 성 밖으로 나갔다.」') : (res === 'back' ? '「격문은 성 안에 남았다. 청의 순찰이 더 촘촘해졌다.」' : '「서쪽 골짜기에서 등불이 세 번 — 격문이 성 밖으로 나갔다.」'),
      pass: [`📜 격문 — ${res === 'back' ? '성 안에 남았다' : '성 밖으로 나갔다'}`, `👥 동무 셋 — 강 포수 ${Math.round((S.v.bond || {}).kang || 0)} · 돌쇠 ${Math.round((S.v.bond || {}).dol || 0)} · 석이 형 ${Math.round((S.v.bond || {}).seok || 0)}`, st.promise ? '🤙 돌쇠와 한 약속 — 서른여드레째 밤까지 남는다' : '🤙 돌쇠와 약속하지 않았다'],
      hist: '<b>진짜 역사는</b> — 인조는 남한산성으로 피신했으나 곧 청군에 포위됐다(사회 5-2 지도서).<br><small>격문 · 서쪽 암문 · 청 순찰 횃불과 빛 · 막동이와 동무 셋(강 포수 · 돌쇠 · 석이 형) · 골짜기 등불 신호 · 막동이가 며칠 뒤 돌아오는 것은 놀이로 꾸민 것이다. 성 밖에 도움을 청하는 글을 보냈다는 이야기는 지도서에서 찾지 못했다.</small>' });
  }
  ch.dispose = () => { for (const [o, i] of treesOff) { try { o.setVisibleAt(i, true); } catch (e) { /* 그대로 */ } } for (const [o, i, Mx] of hidden) { o.setMatrixAt(i, Mx); o.instanceMatrix.needsUpdate = true; }
    for (const o of objs) scene.remove(o); for (const L2 of lights) scene.remove(L2); hb.remove(); removeEventListener('keydown', onKey);
    const g = document.getElementById('gauge'); if (g) { g.style.display = 'none'; g.className = 'gauge'; } S.frozen = false; S.tension = 0; S.zoom = 1; };
  return ch;
}
