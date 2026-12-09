/* 남한산성 · 백성 판 사흘째 「임금님을 보다」(큰판셋 C-7 · 임금 판 d03 「성을 돌아보다」를 골목에서)
   흐린 낮 — 분이(열둘)네는 민가 골목 기와집 한 칸에 산다(주인이 떠난 빈 집). 군사가 「명령이 내려왔다 — 임금님이 성을 돌아보신다, 길을 비우고 고개를 숙여라」 →
   언 우물: 가만히 서서 얼음을 톡톡 깬다(K.seen.well 이면 임금 일행이 아침에 깨어 둔 자리라 금방) → 물동이 둘을 들고 집 물독까지 세 번(들면 느리고, 화로에서 멀면 춥다) ·
   골라서: 옆집 할머니 물동이를 들어 드린다(일손 +) → 두 번째 물을 붓고 나면 골목 끝으로 임금님 행차 — 식구 곁에서 고개를 숙인다
   (K.seen.alley 면 행차가 골목 앞에 멈춘다 · K.famHelped 면 「저분이… 그날 밤 그분이야!」) → 세 번째 물 → 해 질 녘 솜옷 소식(K.quilt — 골목에 한 벌이 오면 누구에게) → 화로 곁.
   넘기는 값: f03{trips, halmi, bowed, quilt} · f03Help · kline.f03 · diary.f03 · fam · hands. 한 줄 가운데 슬래시 두 개 주석 금지. */
export default function f03(c) {
  const { S, THREE, scene, me, say, cmd, val, pad, pads, ppl, choose, SFX, PLACES, HOUSES, later, endChapter, H, fort, ART, glow } = c;
  const clone = (v) => JSON.parse(JSON.stringify(v)), v0 = clone(S.v), t0 = clone(S.tags), Tg = S.tags, K = c.K || {};
  const helped = !!K.famHelped, seen = K.seen || {}, seenL = (K.seenList || []).filter((n) => n !== '민가 골목'), quilt = K.quilt || 'sol';
  const ch = { title: '임금님을 보다', place: '우물 · 민가 골목', when: '사흘째 · 흐린 낮', goal: '언 우물에서 물을 길어 집 물독을 채운다 — 오늘 임금님이 성을 돌아보신다', len: 260, idle: '', optHead: '골라서 할 일' };
  const ICE = seen.well ? 2 : 5, TRIPS = 3;
  const st = { ph: 'intro', crack: 0, trips: 0, carry: null, hDone: false, hMet: false, proc: 0, procT: 0, bowed: false, cam: null, news: false, quiltTo: null, sat: false, done: false, acc: 0, accT: 0, help: 0, kSeg: 0, kWait: 0 };
  ch.st = st;
  const DAYL = { sun: [0xf0f0fa, 1.45], hemi: [0xe2eaf6, 1.4, 0x8a96a6], fog: [0xcfd7e1, 80, 420], sky: [0x98a6b8, 0xdde3ea, 0xf2f2ee, [-0.4, 0.5, 0.4], 0.2], clouds: [0xe6eaee, 0.95], exp: 1.06, snow: [0.12, 0.3] };
  const DUSK = { sun: [0xffbe8a, 1.0], hemi: [0xc8b8c8, 1.05, 0x6a6470], fog: [0xb8a8b0, 60, 360], sky: [0x5a6a8e, 0xe8b898, 0xffa868, [-0.8, 0.1, 0.2], 0.7], clouds: [0xd8b8a8, 0.8], exp: 1.12, snow: [0.2, 0.25] };
  c.setLight(DAYL);
  const M = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.9, ...o });

  /* ───── 자리: 우리 집(골목에서 가장 가까운 집) · 옆집 할머니 · 우물 ───── */
  const P = PLACES, byAlley = HOUSES.map((h, i) => [i, Math.hypot(h[0] - P.alley.x, h[1] - P.alley.z)]).sort((a, b) => a[1] - b[1]);
  const home = HOUSES[byAlley[0][0]], hh = HOUSES[byAlley[1][0]], at = (b, dx, dz) => [b[0] + dx, b[1] + dz];
  const WELL = [P.well.x, P.well.z], padW = [WELL[0] + 2.2, WELL[1] + 1.3], padH = [WELL[0] - 1.2, WELL[1] + 2.4];
  const JAR = at(home, -2.7, 5.0), padJ = at(home, -4.0, 6.2), HJAR = at(hh, -2.8, 4.5), padHJ = at(hh, -4.0, 5.6);
  const BOW = at(home, -7.5, 6.8), BRZ = at(home, 0.3, 6.2), SEAT = at(home, -1.2, 7.1), YARD = at(home, -3, 7.5);
  const PR = [[198, 234], [210, 222], [228, 211], [242, 208], [255, 211], [266, 217.5], [284, 221], [300, 230]], SP = 4;
  pad('ice', padW[0], padW[1], 0xffcf4d, 2.2); pad('jar', padJ[0], padJ[1], 0xffcf4d, 2.2); pad('h', padH[0], padH[1], 0x8ad0ff, 1.9); pad('hj', padHJ[0], padHJ[1], 0x8ad0ff, 2.0);
  pad('bow', BOW[0], BOW[1], 0xffcf4d, 2.2); pad('seat', SEAT[0], SEAT[1], 0xff9a4d, 2.1);
  S.px = YARD[0] - 1; S.pz = YARD[1] + 1.4; S.pdir2 = -Math.PI / 2; ch.yaw = Math.PI / 2;
  ch.miniR = [WELL[0] - 14, WELL[1] - 40, hh[0] + 18, WELL[1] + 32]; ch.region = ch.miniR;
  const near = (p, r = 2.4) => p && Math.hypot(S.px - p[0], S.pz - p[1]) < r;

  /* ───── 살림: 물독 · 화로 · 눈사람 · 등불 · 굴뚝 연기 · 얼음 ───── */
  const jarG = new THREE.Group(); if (ART.nh_water_jar) jarG.add(c.art('nh_water_jar')); /* 블렌더 물독(속이 빔 · 곁에 눈 덮인 뚜껑) — 물은 아래 코드 그대로 */ else { const pts = [[0.02, 0], [0.32, 0.03], [0.46, 0.3], [0.5, 0.55], [0.42, 0.82], [0.3, 0.92], [0.33, 0.97]].map(([x, y]) => new THREE.Vector2(x, y)); const pot = new THREE.Mesh(new THREE.LatheGeometry(pts, 16), M(0x5a3a26, { side: THREE.DoubleSide, roughness: 0.6 })); pot.castShadow = true; jarG.add(pot);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.03, 16), M(0xf4f6fa)); lid.position.set(0.5, 0.02, 0.3); lid.rotation.z = 0.2; jarG.add(lid); }
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.4, 16), M(0x4a6a8e, { roughness: 0.2, metalness: 0.1 })); water.rotation.x = -Math.PI / 2; water.position.y = 0.12; jarG.add(water);
  jarG.position.set(JAR[0], H(JAR[0], JAR[1]), JAR[1]); scene.add(jarG);
  const setWater = (n) => { const y = 0.12 + Math.min(1, n / TRIPS) * 0.7, r = y < 0.3 ? 0.32 + ((y - 0.03) / 0.27) * 0.14 : y < 0.55 ? 0.46 + ((y - 0.3) / 0.25) * 0.04 : 0.5 - ((y - 0.55) / 0.27) * 0.08; water.position.y = y; water.scale.setScalar((r * 0.95) / 0.4); };
  const hjar = jarG.clone(); hjar.position.set(HJAR[0], H(HJAR[0], HJAR[1]), HJAR[1]); hjar.scale.setScalar(0.8); scene.add(hjar);
  const brz = fort.put('nh_brazier', BRZ[0], BRZ[1], 0, 1.2, () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.24, 0.42, 12), M(0x3a3632)); b.position.y = 0.3; const coal = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 12), new THREE.MeshBasicMaterial({ color: 0xff6a2a })); coal.position.y = 0.52; g.add(b, coal); return g; });
  const brzL = new THREE.PointLight(0xff9a50, 3, 7, 1.6); brzL.position.set(BRZ[0], H(BRZ[0], BRZ[1]) + 1.0, BRZ[1]); scene.add(brzL); const brzG = glow(scene, BRZ[0], H(BRZ[0], BRZ[1]) + 0.8, BRZ[1], 1.3, 0xff9a50);
  { const sm = new THREE.Group(), w = M(0xf6f8fc, { roughness: 1 }); if (ART.nh_snowman) sm.add(c.art('nh_snowman')); else { const a = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), w); a.position.y = 0.38; const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), w); b.position.y = 0.95; sm.add(a, b);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), M(0x222222)); e.position.set(s * 0.09, 1.0, 0.25); sm.add(e); const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.5, 4), M(0x5a4030)); arm.position.set(s * 0.42, 0.62, 0); arm.rotation.z = s * 1.0; sm.add(arm); }
    const sc = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 6, 14), M(0xb04a3a)); sc.rotation.x = Math.PI / 2; sc.position.y = 0.72; sm.add(sc); } const s0 = at(home, 2.6, 9.2); sm.position.set(s0[0], H(s0[0], s0[1]), s0[1]); sm.rotation.y = -1.2; sm.name = 'nh_snowman_g'; scene.add(sm); }
  const lamps = [at(home, -5.6, 4.0), [PR[SP][0] + 3.6, PR[SP][1] - 2.4]].map((q) => { fort.put(ART.nh_lantern_post ? 'nh_lantern_post' : 'nh_torch_post', q[0], q[1], 0, 1, [0.2, 2.2, 0.2, 0x5a4030]); const L = new THREE.PointLight(0xffb868, 0, 12, 1.6); L.position.set(q[0], H(q[0], q[1]) + 2.4, q[1]); scene.add(L); const g = glow(scene, q[0], H(q[0], q[1]) + 2.15, q[1], 1.9, 0xffc890); g.visible = false; return { L, g }; });
  for (const [dx, dz, r] of [[-9, 2, 0.3], [4, 12, 1.4], [-12, 10, 2.2]]) fort.put('nh_drift', home[0] + dx, home[1] + dz, r, 0.7, null);
  const smokeTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(240,240,244,.9)'); gr.addColorStop(0.55, 'rgba(220,222,228,.45)'); gr.addColorStop(1, 'rgba(210,212,220,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); })();
  const smokes = []; function chimney(x, y, z, n = 6) { for (let i = 0; i < n; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0xdcdee4, transparent: true, depthWrite: false, opacity: 0 })); sp.position.set(x, y, z); scene.add(sp); smokes.push({ sp, x, y, z, t: (i / n) * 7, life: 7 }); } }
  for (const h of [home, hh, ...HOUSES.filter((q) => q !== home && q !== hh && Math.hypot(q[0] - home[0], q[1] - home[1]) < 34)]) chimney(h[0] - Math.cos(h[2]) * 2.2, H(h[0], h[1]) + 4.6, h[1] + Math.sin(h[2]) * 2.2);
  /* 우물 얼음: 금이 가는 둥근 판 */
  const iceCv = document.createElement('canvas'); iceCv.width = iceCv.height = 128; const iceTex = new THREE.CanvasTexture(iceCv), ig = iceCv.getContext('2d');
  const cracks = Array.from({ length: 6 }, (_, i) => { const a0 = i * 1.05 + 0.3, pts = [[64, 64]]; let a = a0, r = 0; while (r < 60) { r += 9 + (i * 7 % 5); a += ((i * 13 + r) % 7 - 3) * 0.06; pts.push([64 + Math.cos(a) * r, 64 + Math.sin(a) * r]); } return pts; });
  function drawIce(k) { ig.clearRect(0, 0, 128, 128); const gr = ig.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, '#b8d4ea'); gr.addColorStop(1, '#7ea4c4'); ig.fillStyle = gr; ig.beginPath(); ig.arc(64, 64, 63, 0, 6.29); ig.fill();
    ig.strokeStyle = 'rgba(255,255,255,.95)'; ig.lineWidth = 3; const n = Math.min(cracks.length, Math.round((Math.min(k, ICE) / ICE) * cracks.length)); for (let i = 0; i < n; i++) { ig.beginPath(); cracks[i].forEach((p, j) => (j ? ig.lineTo(p[0], p[1]) : ig.moveTo(p[0], p[1]))); ig.stroke(); }
    if (k >= ICE) { ig.fillStyle = '#20384e'; ig.beginPath(); ig.arc(64, 64, 26, 0, 6.29); ig.fill(); ig.fillStyle = 'rgba(120,170,210,.6)'; ig.beginPath(); ig.arc(58, 58, 9, 0, 6.29); ig.fill(); } iceTex.needsUpdate = true; }
  const wBase = Math.min(H(WELL[0], WELL[1]), H(WELL[0] + 2.2, WELL[1]), H(WELL[0] - 2.2, WELL[1]), H(WELL[0], WELL[1] + 2.2), H(WELL[0], WELL[1] - 2.2)) - 0.08;
  const ice = new THREE.Mesh(new THREE.CircleGeometry(0.55, 24), new THREE.MeshStandardMaterial({ map: iceTex, roughness: 0.25 })); ice.rotation.x = -Math.PI / 2; ice.position.set(WELL[0], wBase + (ART.nh_well ? 0.8 : 0.82), WELL[1]); scene.add(ice); drawIce(seen.well ? 2 : 0);
  const chips = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.04, 0.06), M(0xe8f4ff, { roughness: 0.2 })); m.visible = false; scene.add(m); return { m, v: [0, 0, 0], t: 0 }; });
  function chipBurst() { for (const q of chips) { q.m.visible = true; q.t = 0.8; q.m.position.copy(ice.position); q.m.position.y += 0.05; const a = Math.random() * 6.28, s = 1 + Math.random() * 1.6; q.v = [Math.cos(a) * s, 2 + Math.random() * 1.5, Math.sin(a) * s]; } }
  /* 물동이 둘(분이 손에) */
  const bucket = () => { if (ART.nh_bucket) { const g = new THREE.Group(), wt = new THREE.Mesh(new THREE.CircleGeometry(0.135, 10), M(0x5a7ea4, { roughness: 0.15 })); wt.rotation.x = -Math.PI / 2; wt.position.y = 0.25; wt.visible = false; g.add(c.art('nh_bucket'), wt); g.userData.w = wt; return g; } const g = new THREE.Group(), w = M(0x8a6440), band = M(0x3a3632, { metalness: 0.4 }); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.3, 10, 1, true), w); b.material.side = THREE.DoubleSide; b.position.y = 0.15; const bt = new THREE.Mesh(new THREE.CircleGeometry(0.12, 10), w); bt.rotation.x = -Math.PI / 2; bt.position.y = 0.01;
    for (const y of [0.06, 0.25]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.15 - (0.25 - y) * 0.1, 0.012, 4, 12), band); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); }
    const hd = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.012, 4, 10, Math.PI), band); hd.position.y = 0.3; const wt = new THREE.Mesh(new THREE.CircleGeometry(0.135, 10), M(0x5a7ea4, { roughness: 0.15 })); wt.rotation.x = -Math.PI / 2; wt.position.y = 0.25; wt.visible = false; g.add(b, bt, hd, wt); g.userData.w = wt; return g; };
  const hands = new THREE.Group(); const bL = bucket(), bR = bucket(); bL.position.set(-0.42, 0.34, 0.04); bR.position.set(0.42, 0.34, 0.04); hands.add(bL, bR); me.add(hands); hands.visible = false;
  const setCarry = (k) => { st.carry = k; hands.visible = !!k; bR.visible = k !== 'h'; bL.position.x = k === 'h' ? -0.36 : -0.42; for (const b of [bL, bR]) b.userData.w.visible = !!k; };
  const homeB = [bucket(), bucket()]; homeB.forEach((b, i) => { const q = at(JAR, 0.7, 0.2 + i * 0.5); b.position.set(q[0], H(q[0], q[1]), q[1]); scene.add(b); });
  const showHomeB = (v) => homeB.forEach((b) => { b.visible = v; });

  /* ───── 사람: 식구 · 우물가 · 골목 사람들 · 임금의 행차 · 전령 ───── */
  const mom = ppl.cast('bmom', YARD[0] + 1.6, YARD[1] + 0.4, -Math.PI / 2, { name: '어머니' }); mom.quiet = true; mom.look = 'me';
  const bro = ppl.cast('bbro', YARD[0] - 0.4, YARD[1] + 2.2, -Math.PI / 2, { name: '순돌이' }); bro.quiet = true; bro.speed = 4.4;
  const halmi = ppl.cast('halmi', padH[0] - 0.6, padH[1] + 0.8, Math.PI, { name: '옆집 할머니' }); halmi.quiet = true; halmi.look = 'me'; halmi.pose = 'bent'; halmi.speed = 1.5;
  const hpot = bucket(); hpot.scale.setScalar(1.25); scene.add(hpot); const putHpot = (x, z) => hpot.position.set(x, H(x, z), z); putHpot(padH[0] + 0.4, padH[1] - 0.2);
  const wellF = [[3.8, -2.6, 'folkw', '물 긷는 아주머니'], [-3.4, -2.4, 'folk', '이웃 아저씨'], [1.0, -4.4, 'folkw', '물 긷는 아주머니']].map(([dx, dz, k, n]) => { const p = ppl.cast(k, WELL[0] + dx, WELL[1] + dz, 0, { name: n }); p.quiet = true; p.look = 'me'; return p; });
  wellF[0].pose = 'bent';
  const nbrs = [[-3, 14, 'folk'], [10, 12, 'folkw'], [-12, -4, 'folkw'], [2, -9, 'folk'], [-14, 8, 'folk']].map(([dx, dz, k], i) => { const p = ppl.cast(k, home[0] + dx, home[1] + dz, i * 1.3, { name: '골목 사람' }); p.quiet = true; p.home = [p.x, p.z]; return p; });
  const crier = ppl.cast('run', PR[SP][0] - 6, PR[SP][1] + 1, Math.PI / 2, { name: '군사' }); crier.quiet = true; crier.speed = 4.2;
  const PROC = [['run', { name: '앞잡이 군사', spear: true }], ['sol', { spear: true }], ['gen', { name: '장수' }], ['king', {}], ['nae', { name: '내관' }], ['sol', { spear: true }], ['sol', { spear: true }]].map(([k, o], i) => { const p = ppl.cast(k, PR[0][0], PR[0][1], 0, o); p.quiet = true; p.speed = 2.2; p.m.visible = false; p.i = i; p.seg = 0; p.lat = [1.5, -1.2, 1.2, 0, 0.9, -1.1, 1.1][i]; return p; });
  const king = PROC[3], naeP = PROC[4];
  const runner = ppl.cast('run', PR[SP][0] - 10, PR[SP][1] + 2, 0, { name: '전령' }); runner.quiet = true; runner.speed = 3.6; runner.m.visible = false;

  ch.start = () => {
    S.frozen = true; st.cam = 'intro'; c.kingCmd('임금님이 성을 돌아보신다 — 길을 비우고 고개를 숙여라'); SFX.drum(0.35);
    crier.tx = PR[SP][0] + 8; crier.tz = PR[SP][1] + 4;
    later(0.6, () => { cmd('군사', '명령이 내려왔다! 오늘 임금님께서 성을 돌아보신다 — 길을 비우고, 행차가 지나가면 고개를 숙여라!', 4.4); ppl.talk(crier, '길을 비우고 고개를 숙여라!', 3); });
    later(5, () => ppl.talk(mom, '분이야, 우물에 가서 물 좀 길어 오너라. 물독이 바닥이다.', 3.6));
    later(8.6, () => ppl.talk(bro, '누나, 나도 갈래! 임금님 보러!', 2.8));
    later(11.4, () => { st.cam = null; S.frozen = false; st.ph = 'ice'; crier.m.visible = false; S.zoom = c.cam.aspect < 1 ? 0.82 : 0.68; setCarry('e'); for (const b of [bL, bR]) b.userData.w.visible = false; showHomeB(false); say('물동이 둘을 들고 — 언 우물로', 'w0', 3); });
  };
  const help = (why) => { st.help++; Tg.f03Help = st.help; val('cold', 3, why, true); };
  ch.assist = (lv) => {
    if (lv === 1) {
      const L = st.ph === 'ice' ? [halmi, '분이야, 우물가에 가만히 서서 얼음을 톡톡 깨거라.'] : st.ph === 'carry' && st.proc === 1 ? [mom, '분이야! 이리 와서 고개 숙여라 — 행차시다!'] : st.ph === 'carry' ? [mom, st.carry === 'w' ? '물독에 부어라 — 집 앞 노란 고리.' : '우물에서 물을 떠 와야지.'] : st.ph === 'dusk' ? [mom, '분이야, 화로 곁에 앉아 몸 좀 녹여라.'] : null;
      if (L) { ppl.talk(L[0], L[1], 3.4); cmd(L[0].name, L[1], 3.2); } return; }
    if (st.ph === 'ice') { help('이웃 아저씨가 얼음을 깼다'); st.crack = ICE; drawIce(ICE); chipBurst(); SFX.knock(); ppl.talk(wellF[1], '어디, 아저씨가 깨 주마. 옳지!', 3); toCarry(); return; }
    if (st.ph === 'carry' && st.proc === 1) { S.px = BOW[0]; S.pz = BOW[1]; bow(); return; }
    if (st.ph === 'carry' && st.carry === 'h') { S.px = padHJ[0]; S.pz = padHJ[1]; deliverH(); return; }
    if (st.ph === 'carry') { help('이웃 아저씨가 물지게로 날라 주었다'); setCarry('e'); for (const b of [bL, bR]) b.userData.w.visible = false; ppl.talk(mom, '이웃 아저씨가 물지게로 한 번 날라다 주셨구나.', 3.2); pour(true); return; }
    if (st.ph === 'dusk' && st.news && !st.sat && !c.choosing()) { S.px = SEAT[0]; S.pz = SEAT[1]; sit(); }
  };

  /* ───── 1. 얼음 깨기 ───── */
  function tap() { st.crack++; drawIce(st.crack); chipBurst(); SFX.knock(); me.rotation.x = 0.35; later(0.25, () => { me.rotation.x = 0; });
    say(st.crack >= ICE ? '쩍! 얼음이 뚫렸다' : ['톡—', '톡, 톡—', '금이 간다…', '조금만 더!'][Math.min(3, st.crack - 1)], 'ic' + st.crack, 1.4); if (st.crack >= ICE) later(0.6, toCarry); }
  function toCarry() { if (st.ph !== 'ice') return; st.ph = 'carry'; ppl.talk(wellF[0], seen.well ? '아까 임금님 일행이 우물에 들러 얼음을 같이 깨 주셨대!' : '물 나온다! 분이가 깼네.', 3.4);
    later(3.6, () => { st.hMet = true; ppl.talk(halmi, '아이고 허리야… 이 물동이를 어찌 들고 가나.', 3.6); }); say('두레박으로 물을 떠 물동이에 담는다 — 노란 고리', 'c0', 2.8); }
  /* ───── 2. 물 나르기 ───── */
  function fill() { st.wT = 0; st.skin = false; setCarry('w'); SFX.wood(); N(); say('물동이가 무겁다 — 집 물독으로 (천천히)', 'f' + st.trips, 2.2);
    if (st.trips === 0) ppl.talk(bro, '누나, 내가 하나 들까? …앗 차가워!', 2.8); else if (st.trips === 1) ppl.talk(wellF[2], '임금님이 오늘 동쪽 성벽까지 도신대.', 3); }
  function N() { SFX.crunch(); }
  function pour(byHelp) { st.trips++; setWater(st.trips); setCarry(null); SFX.page(); if (!byHelp) { val('cold', -1, '집 앞', true); }
    ppl.talk(mom, ['옳지, 우리 분이 장하다.', '조금만 더. 저녁 죽 쑬 물이다.', '다 찼다! 손 좀 녹여라.'][Math.min(2, st.trips - 1)], 2.8);
    if (st.trips >= TRIPS) later(2.4, maybeDusk); else { setCarry('e'); bL.userData.w.visible = bR.userData.w.visible = false; } }
  function pickH() { setCarry('h'); putHpot(0, 0); hpot.visible = false; halmi.pose = 'stand'; halmi.tx = padHJ[0] + 1.2; halmi.tz = padHJ[1] + 1.4; SFX.wood(); ppl.talk(halmi, '아이고, 우리 분이가? 고맙기도 하지.', 3); say('할머니 물동이 — 옆집 물독으로', 'ph', 2.4); }
  function deliverH() { if (st.hDone) return; st.hDone = true; setCarry('e'); bL.userData.w.visible = bR.userData.w.visible = false; hpot.visible = true; putHpot(HJAR[0] + 0.7, HJAR[1] - 0.3); SFX.page();
    val('hands', 8, '할머니 물동이를 들어 드렸다'); val('fam', { halmi: 12 }, '할머니 물동이'); ppl.talk(halmi, '이 늙은이가 무슨 복이 있어서… 이따 화로 곁에 오너라.', 3.4); if (st.trips >= TRIPS) later(1.6, maybeDusk); }

  /* ───── 3. 임금님 행차 ───── */
  function procStart() { if (st.proc) return; st.proc = 1; st.procT = 0; SFX.drum(0.5); for (const p of PROC) { p.m.visible = true; p.seg = 1; const b = PR[0], d = [PR[0][0] - PR[1][0], PR[0][1] - PR[1][1]], l = Math.hypot(d[0], d[1]); p.x = p.tx = b[0] + (d[0] / l) * p.i * 1.9; p.z = p.tz = b[1] + (d[1] / l) * p.i * 1.9; }
    cmd('군사', '물렀거라 — 임금님 행차시다!', 3.2); ppl.talk(mom, '분이야! 이리 와. 고개 숙여라.', 3); say('식구 곁으로 — 골목 끝 노란 고리에서 고개를 숙인다', 'pr0', 3.4);
    mom.tx = BOW[0] + 0.4; mom.tz = BOW[1] + 1.6; bro.tx = BOW[0] + 1.3; bro.tz = BOW[1] + 0.9; halmi.tx = BOW[0] + 1.4; halmi.tz = BOW[1] + 2.6; halmi.speed = 2.4;
    nbrs.forEach((p, i) => { const q = [[PR[4][0] - 1.5, PR[4][1] - 4.4], [PR[4][0] + 3, PR[4][1] - 4.6], [PR[3][0] + 1, PR[3][1] - 4.2], [PR[5][0] - 3, PR[5][1] + 4.4], [PR[3][0] - 3, PR[3][1] + 4.2]][i]; p.tx = q[0]; p.tz = q[1]; }); }
  function bow() { if (st.bowed || st.proc !== 1) return; st.bowed = true; SFX.page(); S.pdir2 = Math.atan2(PR[SP][0] - S.px, PR[SP][1] - S.pz); say('식구 곁에 서서 — 고개를 숙인다', 'bw', 2.4); }
  function procCine() { st.proc = 2; S.frozen = true; st.cam = 'king'; st.kWait = 0; const close = near(BOW, 3.6);
    if (!close && !near(BOW, 30)) { S.px = BOW[0] - 0.6; S.pz = BOW[1] - 1.2; setCarry(st.carry === 'w' ? 'w' : st.carry); say('어머니가 달려와 분이 손을 잡아끌었다', 'pull', 2.6); }
    S.pdir2 = Math.atan2(PR[SP][0] - S.px, PR[SP][1] - S.pz);
    for (const p of [mom, bro, halmi, ...nbrs]) { p.look = null; p.ry = Math.atan2(PR[SP][0] - p.x, PR[SP][1] - p.z); }
    later(1.2, () => { for (const p of [mom, halmi, ...nbrs]) p.pose = 'bent'; bro.pose = 'stand'; if (close) me.rotation.x = 0.32; });
    later(1.6, () => ppl.talk(nbrs[0], seen.well ? '아까 우물에 들르셨던 그 행차야!' : seenL.length ? `${seenL.slice(0, 2).join('이랑 ')}을 보시고 오시는 길이래.` : '임금님이 성을 다 돌아보신대.', 3.4));
    later(4.6, () => ppl.talk(bro, '(고개를 빼꼼 든다) 누나, 저 빨간 옷 입은 분이 임금님이야?', 3.2));
  }
  function atStop() { st.kWait = seen.alley ? 7.5 : 3.4; SFX.drum(0.25);
    if (seen.alley) { later(0.4, () => ppl.talk(naeP, '이 골목에 피란 온 집이 몇이냐?', 2.8)); later(3.2, () => ppl.talk(nbrs[1], '(엎드려) 열 집 남짓이옵니다…', 2.6)); later(5.8, () => ppl.talk(king, '…춥겠구나. 아이들부터 챙기거라.', 2.8)); }
    const t = seen.alley ? 8.6 : 4;
    if (helped) { later(t, () => { me.rotation.x = 0; ppl.talk(me, '엄마… 저분이… 그날 밤 그분이야!', 3); }); later(t + 3.2, () => { ppl.talk(mom, '쉿— 그래. 눈 속에서 우리를 일으켜 주신 분이다.', 3.6); val('fam', { mom: 8 }, '그날 밤 그분'); }); }
    else { later(t, () => { me.rotation.x = 0; ppl.talk(me, '저분이 임금님…? 얼굴이 하얗게 얼으셨어.', 3); }); later(t + 3.2, () => { ppl.talk(mom, '임금님도 추우시겠지. 우리 같은 사람이 눈에 들어오실까.', 3.6); val('fam', { mom: 3 }, '어머니와 나란히'); }); }
    later(t + 7, () => { ppl.talk(bro, '나도 봤어! 임금님 봤어!', 2.4); val('fam', { bro: 4 }, '순돌이와 함께 보았다'); });
    later(t + 9.6, procEnd); }
  function procEnd() { if (st.proc !== 2) return; st.proc = 3; st.cam = null; S.frozen = false; me.rotation.x = 0;
    for (const p of [mom, bro, halmi, ...nbrs]) { p.pose = 'stand'; p.look = p === bro ? null : 'me'; } halmi.pose = 'bent'; mom.tx = YARD[0] + 1.6; mom.tz = YARD[1] + 0.4; halmi.tx = HJAR[0] + 0.6; halmi.tz = HJAR[1] + 1.2; nbrs.forEach((p) => { p.tx = p.home[0]; p.tz = p.home[1]; });
    say(st.trips >= TRIPS ? '행차가 지나갔다' : '행차가 지나갔다 — 남은 물을 마저 긷는다', 'pe', 2.6); if (st.trips >= TRIPS) later(1.6, maybeDusk); }
  function procStep(dt) { st.procT += dt;
    for (const p of PROC) { if (!p.m.visible) continue; if (st.kWait > 0) { p.tx = p.x; p.tz = p.z; continue; }
      if (p.seg >= PR.length) { p.m.visible = false; continue; } const q = PR[p.seg], a = PR[Math.max(0, p.seg - 1)], dl = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1, ox = (-(q[1] - a[1]) / dl) * p.lat, oz = ((q[0] - a[0]) / dl) * p.lat;
      p.tx = q[0] + ox; p.tz = q[1] + oz; if (Math.hypot(p.x - p.tx, p.z - p.tz) < 0.7) { p.seg++; if (p === king && p.seg === SP + 1 && st.proc === 2) atStop(); } }
    if (st.kWait > 0) { st.kWait -= dt; }
    if (st.proc === 1 && (king.seg >= SP || st.procT > 26)) procCine(); }

  /* ───── 4. 해 질 녘 — 솜옷 소식 · 화로 곁 ───── */
  function maybeDusk() { if (st.ph !== 'carry' || st.trips < TRIPS || st.carry === 'h' || (st.proc && st.proc < 3) ) return; if (!st.proc) { procStart(); return; } toDusk(); }
  function toDusk() { st.ph = 'dusk'; c.setLight(DUSK); for (const l of lamps) { l.L.intensity = 9; l.g.visible = true; } brzL.intensity = 9; brzG.scale.setScalar(2);
    setCarry(null); showHomeB(true); halmi.tx = BRZ[0] + 0.2; halmi.tz = BRZ[1] - 1.4; halmi.look = 'me'; mom.tx = BRZ[0] + 1.4; mom.tz = BRZ[1] - 0.4; bro.tx = BRZ[0] - 1.2; bro.tz = BRZ[1] - 0.7;
    runner.m.visible = true; runner.x = PR[SP][0] - 6; runner.z = PR[SP][1] + 1; runner.tx = YARD[0] - 1.5; runner.tz = YARD[1] + 0.4; S.frozen = true; st.cam = 'news'; say('해가 진다 — 골목에 전령이 온다', 'd0', 2.6);
    const L = { sol: '명령이오 — 솜옷은 성벽 군사들에게 먼저 간다 하오.', folk: '명령이오 — 솜옷은 아이와 늙은이 먼저! 이 골목에 한 벌이오.', half: '명령이오 — 솜옷은 군사와 백성이 반씩 나눈다 하오. 이 골목에도 한 벌 왔소.', none: '명령이오 — 솜옷이 모자라 대신들 옷을 걷어 군사들에게 보낸다 하오.' }[quilt] || '명령이오 — 솜옷은 성벽 군사들에게 먼저 간다 하오.';
    later(4.4, () => { cmd('전령', L, 4.2); ppl.talk(runner, L.replace('명령이오 — ', ''), 3.6); });
    if (quilt === 'folk' || quilt === 'half') later(8.4, () => { S.frozen = false; st.cam = null; choose('솜옷 한 벌 — 누구에게 줄까?', [
      { ic: '👦', t: '순돌이에게', s: '여섯 살 — 밤새 기침을 했다', gain: '순돌이 마음 +10 · 덜 떤다', fn: () => giveQ('bro') },
      { ic: '👵', t: '옆집 할머니에게', s: '「나는 괜찮다」 하시지만 손이 얼음장이다', gain: '할머니 마음 +12', loss: '순돌이가 서운해한다', fn: () => giveQ('halmi') },
      { ic: '🤝', t: '펼쳐서 다 같이 덮는다', s: '조금씩 모자라도 같이', gain: '식구 모두 +4', fn: () => giveQ('share') }], '어머니가 분이에게 정하라고 한다', { timer: 22, onTimeout: () => giveQ('share') }); });
    else later(8.6, () => { ppl.talk(mom, quilt === 'none' ? '나라님 곁 대감들 옷까지…' : '…성벽이 버텨야 우리도 살지.', 3.2); val('cold', 3, '우리 차례는 없다', true); later(3.4, () => { ppl.talk(bro, '누나, 추워…', 2.4); val('fam', { bro: 3 }, '순돌이를 꼭 안았다'); }); later(6, newsDone); }); }
  function giveQ(k) { st.quiltTo = k; c.meet('quilt');
    if (k === 'bro') { val('fam', { bro: 10 }, '솜옷'); val('cold', -4, '순돌이가 덜 떤다', true); ppl.talk(bro, '와, 따뜻하다! 누나도 들어와!', 2.8); if (bro.m.userData.quilt) bro.m.userData.quilt.visible = true; }
    if (k === 'halmi') { val('fam', { halmi: 12, bro: -3 }, '할머니께 솜옷'); ppl.talk(halmi, '아이고… 이 늙은 것한테. 고맙다, 분아.', 3); if (halmi.m.userData.quilt) halmi.m.userData.quilt.visible = true; }
    if (k === 'share') { val('fam', { mom: 4, bro: 4, halmi: 4 }, '다 같이 덮었다'); val('cold', -2, '다 같이', true); ppl.talk(mom, '그래, 넷이 나눠 덮자.', 2.6); }
    later(3, newsDone); }
  function newsDone() { st.news = true; S.frozen = false; st.cam = null; runner.tx = PR[SP][0] - 12; runner.tz = PR[SP][1]; say('화로 곁에 앉는다 — 주황 고리', 'd1', 2.6); }
  function sit() { if (st.sat) return; st.sat = true; S.frozen = true; st.cam = 'dusk'; S.px = SEAT[0]; S.pz = SEAT[1]; S.pdir2 = Math.atan2(BRZ[0] - S.px, BRZ[1] - S.pz); SFX.fire(); val('cold', -8, '화로 곁'); val('belly', -4, '저녁 — 멀건 죽 한 그릇', true);
    mom.pose = 'sit'; halmi.pose = 'sit'; bro.pose = 'sit';
    later(1.4, () => ppl.talk(halmi, st.hDone ? '물동이 들어 준 우리 분이, 손 이리 다오.' : '분아, 손 이리 다오. 얼었구나.', 3.2));
    later(4.8, () => ppl.talk(bro, helped ? '누나, 임금님이 우리 구해 준 거 맞지?' : '누나, 임금님도 우리처럼 추울까?', 3.2));
    later(8.4, () => ppl.talk(me, helped ? '응. 그날 밤 눈 속에서.' : '…그러실 거야.', 2.6));
    later(11.2, () => ppl.talk(mom, '내일은 해가 나려나…', 2.8)); later(14, finish); }

  /* ───── 할 일 ───── */
  ch.tasks = () => {
    if (st.ph === 'intro') return [{ id: 'water', t: '언 우물에서 물을 긷는다', req: true, done: () => false, at: () => null, how: '', wait: true }];
    if (st.ph === 'ice') return [{ id: 'ice', t: '우물 얼음을 깬다', req: true, done: () => st.crack >= ICE, at: () => padW, how: '우물가 노란 고리에 가만히 서기 — 톡, 톡', n: () => [st.crack, ICE], tag: '🧊 언 우물' }];
    const L = [];
    if (st.ph === 'carry') {
      if (st.proc === 1) return [{ id: 'bow', t: '행차 — 식구 곁에서 고개를 숙인다', req: true, done: () => st.bowed || st.proc > 1, at: () => (!st.bowed ? BOW : null), how: '골목 끝 노란 고리에 가만히 서기', tag: '🙇 식구 곁', wait: st.bowed }];
      if (st.proc === 2) return [{ id: 'king', t: '임금님 행차가 지나간다', req: true, done: () => false, at: () => null, how: '', wait: true }];
      L.push({ id: 'trip', t: '물을 길어 집 물독에 붓는다', req: true, done: () => st.trips >= TRIPS, at: () => (st.carry === 'h' ? null : st.carry === 'w' ? padJ : padW), how: () => (st.carry === 'w' ? '집 앞 물독 — 노란 고리에 가만히 서서 붓는다' : '우물가 노란 고리 — 두레박으로 뜬다'), n: () => [st.trips, TRIPS], tag: () => (st.carry === 'w' ? '🫙 우리 집 물독' : '💧 우물') });
      L.push({ id: 'halmi', t: '할머니 물동이를 들어 드린다', req: false, done: () => st.hDone, gone: () => !st.hDone && st.trips >= TRIPS && st.carry !== 'h', at: () => (st.carry === 'h' ? padHJ : !st.carry || st.carry === 'e' ? padH : null), can: () => st.hMet && st.carry !== 'w', how: () => (st.carry === 'h' ? '옆집 물독 — 파란 고리' : '우물가 할머니 곁 파란 고리'), tag: () => (st.carry === 'h' ? '🫙 할머니네 물독' : '👵 할머니 물동이') });
      if (st.trips >= TRIPS && st.proc === 3) L.push({ id: 'wait', t: '해가 진다', req: true, done: () => false, at: () => null, how: '', wait: true });
      return L; }
    if (st.ph === 'dusk') return [{ id: 'news', t: '솜옷 소식을 듣는다', req: true, done: () => st.news, at: () => null, how: '전령의 말을 듣는다', wait: true }, { id: 'sit', t: '화로 곁에 앉는다', req: true, done: () => st.sat, at: () => (st.news && !st.sat ? SEAT : null), how: '화로 곁 주황 고리에 가만히 서기', tag: '🔥 화로', wait: !st.news || st.sat }];
    return [{ id: 'end', t: '하루가 저문다', req: true, done: () => false, at: () => null, how: '', wait: true }]; };
  ch.job = () => { if (S.frozen) return null;
    if (st.ph === 'ice' && st.crack < ICE && near(padW, 2.3)) return { key: 'ice' + st.crack, label: '🧊 얼음을 톡톡 깬다', need: 0.55, fn: tap };
    if (st.ph === 'carry') {
      if (st.proc === 1) return !st.bowed && near(BOW, 2.3) ? { key: 'bow', label: '🙇 고개를 숙인다', need: 0.6, fn: bow } : null;
      if (st.proc === 2) return null;
      if (st.carry === 'e' && st.trips < TRIPS && near(padW, 2.3)) return { key: 'fill' + st.trips, label: '💧 두레박으로 물을 뜬다', need: 0.9, fn: fill };
      if (st.carry === 'w' && near(padJ, 2.3)) return { key: 'pour' + st.trips, label: '🫙 물독에 붓는다', need: 0.7, fn: () => pour(false) };
      if (st.hMet && !st.hDone && st.carry === 'e' && near(padH, 2.0)) return { key: 'pickh', label: '👵 할머니 물동이를 든다', need: 0.8, fn: pickH };
      if (st.carry === 'h' && near(padHJ, 2.2)) return { key: 'dh', label: '🫙 할머니네 물독에 붓는다', need: 0.7, fn: deliverH };
      return null; }
    if (st.ph === 'dusk' && st.news && !st.sat && near(SEAT, 2.2)) return { key: 'sit', label: '🔥 화로 곁에 앉는다', need: 0.7, fn: sit };
    return null; };
  ch.speedK = () => (st.carry === 'w' ? 0.62 : st.carry === 'h' ? 0.7 : 1);

  /* ───── 매 틀 ───── */
  ch.update = (dt) => {
    for (const s of smokes) { s.t += dt; if (s.t > s.life) s.t -= s.life; const k = s.t / s.life; s.sp.position.set(s.x + k * 2.6, s.y + k * 5, s.z + k * 0.9); s.sp.scale.setScalar(0.7 + k * 2.8); s.sp.material.opacity = Math.sin(k * Math.PI) * (st.ph === 'dusk' ? 0.42 : 0.55); }
    for (const q of chips) if (q.t > 0) { q.t -= dt; q.v[1] -= 9 * dt; q.m.position.x += q.v[0] * dt; q.m.position.y = Math.max(wBase + 0.1, q.m.position.y + q.v[1] * dt); q.m.position.z += q.v[2] * dt; q.m.rotation.x += dt * 9; if (q.t <= 0) q.m.visible = false; }
    brzL.intensity = (st.ph === 'dusk' ? 9 : 3) * (1 + Math.sin(S.t * 13) * 0.08);
    if (st.ph !== 'intro' && st.ph !== 'dusk' && !S.frozen) { const dB = Math.hypot(S.px - BRZ[0], S.pz - BRZ[1]); st.acc += (dB < 3.5 ? -0.9 : 0.1 + (st.carry === 'w' ? 0.12 : 0)) * dt; st.accT += dt; if (st.accT >= 1) { st.accT = 0; if (Math.abs(st.acc) >= 0.5) { val('cold', st.acc, dB < 3.5 ? '화로 곁' : '찬 바람', true); st.acc = 0; } } }
    if (st.proc === 0 && st.ph === 'carry' && ((st.trips >= 2 && st.carry !== 'w' && st.carry !== 'h') || S.cht > 175)) procStart();
    if (st.proc) procStep(dt);
    /* 순돌이는 누나 뒤를 졸졸 — 행차 · 저녁엔 어머니 곁 */
    if ((st.ph === 'ice' || st.ph === 'carry') && st.proc !== 1 && st.proc !== 2) { const d = Math.hypot(bro.x - S.px, bro.z - S.pz); if (d > 2.4) { const a = Math.atan2(bro.x - S.px, bro.z - S.pz); bro.tx = S.px + Math.sin(a) * 1.7; bro.tz = S.pz + Math.cos(a) * 1.7; } st.broT = (st.broT || 0) - dt; if (st.broT <= 0 && !S.frozen) { st.broT = 16; ppl.talk(bro, ['누나, 눈 밟는 소리 좋다!', '임금님은 언제 와?', '내 눈사람 봤어?', '손 시려…'][Math.floor(S.cht / 16) % 4], 2.4); } }
    pads.ice.m.visible = st.ph === 'ice'; pads.h.m.visible = st.ph === 'carry' && st.hMet && !st.hDone && st.carry === 'e' && st.proc !== 1 && st.proc !== 2; pads.hj.m.visible = st.carry === 'h';
    pads.jar.m.visible = st.ph === 'carry' && st.carry === 'w' && st.proc !== 1 && st.proc !== 2; if (st.ph === 'carry' && st.carry === 'e' && st.trips < TRIPS && st.proc !== 1 && st.proc !== 2) pads.ice.m.visible = true;
    pads.bow.m.visible = st.proc === 1 && !st.bowed; pads.seat.m.visible = st.ph === 'dusk' && st.news && !st.sat;
  };
  const fv = (f) => (c.cam.aspect < 1 ? Math.min(70, f * 1.45) : f), cy = (p, y0, up) => Math.max(H(p[0], p[1]) + 1.6, y0 + up);
  ch.cine = () => {
    if (st.cam === 'intro') { const p = at(YARD, -8.5, 9.5), y0 = H(YARD[0], YARD[1]); return { pos: [p[0], cy(p, y0, 5.2), p[1]], look: [YARD[0] + 1.2, y0 + 1.3, YARD[1] - 1.2], fov: fv(46) }; }
    if (st.cam === 'king') { const k = [king.x, king.z], dx = BOW[0] - PR[SP][0], dz = BOW[1] - PR[SP][1], l = Math.hypot(dx, dz) || 1, p = [BOW[0] + (dx / l) * 5.6 - (dz / l) * 2.4, BOW[1] + (dz / l) * 5.6 + (dx / l) * 2.4], y0 = H(BOW[0], BOW[1]); return { pos: [p[0], cy(p, y0, 4.6), p[1]], look: [(k[0] + PR[SP][0]) / 2, H(k[0], k[1]) + 1.0, (k[1] + PR[SP][1]) / 2], fov: fv(42) }; }
    if (st.cam === 'news') { const m = [(YARD[0] + BRZ[0]) / 2, (YARD[1] + BRZ[1]) / 2], p = at(m, 0, 8.2), y0 = H(m[0], m[1]); return { pos: [p[0], cy(p, y0, 3.2), p[1]], look: [m[0], y0 + 1.2, m[1] - 0.6], fov: fv(48) }; }
    if (st.cam === 'dusk') { const p = at(BRZ, 2.6, 4.6), y0 = H(BRZ[0], BRZ[1]); return { pos: [p[0], cy(p, y0, 2.3), p[1]], look: [BRZ[0] - 0.3, y0 + 0.75, BRZ[1] - 0.2], fov: fv(48) }; }
    return null; };
  ch.tags = (put) => {
    const hy = (p) => H(p.x, p.z) + (p === bro ? 1.8 : 2.4), intro = st.ph === 'intro' || (st.ph === 'ice' && S.cht < 40);
    if (intro) { put(mom.x, hy(mom), mom.z, '👩 어머니'); put(bro.x, hy(bro), bro.z, '👦 순돌이 <small>동생 · 여섯 살</small>'); }
    if (st.ph === 'ice') put(WELL[0], wBase + 2.5, WELL[1], `🧊 얼음 ${'▮'.repeat(st.crack)}${'▯'.repeat(Math.max(0, ICE - st.crack))}`, 'hot');
    if ((st.ph === 'ice' || st.ph === 'carry') && st.proc !== 2 && Math.hypot(S.px - halmi.x, S.pz - halmi.z) < 16) put(halmi.x, hy(halmi), halmi.z, st.hDone ? '👵 옆집 할머니' : st.hMet ? '👵 옆집 할머니 <small>물동이가 무겁다</small>' : '👵 옆집 할머니', st.hMet && !st.hDone ? 'good' : '');
    if (st.ph === 'carry' && st.proc !== 2) put(JAR[0], H(JAR[0], JAR[1]) + 1.7, JAR[1], `🫙 물독 ${st.trips}/${TRIPS}`, st.carry === 'w' ? 'good' : '');
    if (st.carry === 'w' || st.carry === 'h') put(S.px, H(S.px, S.pz) + 2.3, S.pz, st.carry === 'h' ? '💧 할머니 물동이' : '💧💧 물동이 둘');
    if (st.proc === 1 || st.proc === 2) { if (king.m.visible) put(king.x, H(king.x, king.z) + 2.9, king.z, '👑 임금님 행차', 'hot'); if (st.proc === 1 && !st.bowed) put(BOW[0], H(BOW[0], BOW[1]) + 2.2, BOW[1], '🙇 식구 곁', 'good'); }
  };
  ch.mini = (g, k, MX, MZ) => { const dot = (q, col, r = 5) => { if (!q) return; g.fillStyle = col; g.beginPath(); g.arc(MX(q[0]), MZ(q[1]), r, 0, 6.28); g.fill(); };
    dot(WELL, '#5aa0e0', 5); dot(JAR, '#b07a40', 5); if (st.hMet && !st.hDone) dot(padH, '#3a8ad0', 4); if (st.proc === 1 || st.proc === 2) { dot([king.x, king.z], '#e04a2a', 6); dot(BOW, '#e8a020', 5); } if (st.ph === 'dusk') dot(BRZ, '#ff8a3a', 5); };
  /* 채우기 3: 물동이에 살얼음이 끼기 전에 — 끼면 손이 더 시리다(추위 +2) */
  const SKIN = 50;
  c.clock({ id: 'skin', total: SKIN, left: () => (st.ph === 'carry' && st.carry === 'w' ? SKIN - (st.wT || 0) : null), ok: () => !st.skin, label: '🧊 물에 살얼음이 끼기 전에',
    miss: '살얼음이 꼈다 — 톡톡 깨서 붓는다(손이 더 시리다)', who: '어머니', hurry: '분아, 물이 언다 — 어서!', relief: '어머니 「언 데 없이 왔구나!」' });
  const updW = ch.update; ch.update = (dt) => { updW(dt); if (st.ph === 'carry' && st.carry === 'w' && !S.frozen) { st.wT = (st.wT || 0) + dt; if (st.wT >= SKIN && !st.skin) { st.skin = true; val('cold', 2, '물동이에 살얼음', true); } } };
  ch.bot = { padW, padJ, padH, padHJ, bow: BOW, seat: SEAT };

  function finish() {
    if (st.done) return; st.done = true; st.ph = 'end'; S.frozen = false;
    const QL = { sol: '솜옷을 군사들에게 먼저 주었다', folk: '솜옷을 백성에게 먼저 주었다', half: '솜옷을 반씩 나누었다', none: '대신들의 옷을 걷어 군사들에게 주었다' }[quilt] || '솜옷을 군사들에게 먼저 주었다';
    const QT = { bro: '솜옷은 순돌이에게', halmi: '솜옷은 옆집 할머니께', share: '솜옷은 다 같이 덮었다' }[st.quiltTo] || '';
    Tg.f03 = { trips: st.trips, halmi: st.hDone ? 1 : 0, bowed: st.bowed ? 1 : 0, quilt: st.quiltTo || null };
    const meL = `언 우물에서 물을 길었다 · 골목 끝에서 임금님을 보았다${helped ? ' — 그날 밤 그분이었다' : ''}`;
    Tg.kline = { ...(Tg.kline || {}), f03: [`성을 돌아보고 ${QL}`, meL] };
    Tg.diary = { ...(Tg.diary || {}), f03: `사흘째 — 언 우물 얼음을 깨고 물을 세 번 길었다.${st.hDone ? ' 옆집 할머니 물동이도 들어 드렸다.' : ''} 골목 끝으로 임금님 행차가 지나갔다.${helped ? ' 「그날 밤 그분이야!」' : ''}${QT ? ' ' + QT + '.' : ''}` };
    const head = helped ? '그날 밤 그분이 임금님이었다' : st.bowed ? '골목 끝에서 임금님을 보았다' : '멀리서 임금님을 보았다';
    endChapter({ head, v0, t0,
      marks: [{ t: st.help ? `이웃이 거들었다(${st.help})` : '얼음을 깨고 물을 길었다', ok: !st.help }, { t: `물독 ${st.trips}/${TRIPS}`, ok: st.trips >= TRIPS }, { t: st.hDone ? '할머니 물동이를 들어 드렸다' : '할머니는 혼자 물을 날랐다', ok: st.hDone }, { t: st.bowed ? '식구 곁에서 행차를 맞았다' : '행차 때 식구 곁에 없었다', ok: st.bowed }],
      lines: [`명령이 내려왔다 — 「임금님이 성을 돌아보신다. 길을 비우고 고개를 숙여라.」`, `우물이 꽁꽁 얼었다. ${seen.well ? '임금님 일행이 아침에 깨어 둔 자리를 다시 깼다.' : '얼음을 톡톡 깨서 구멍을 냈다.'} 물동이 둘을 들고 집 물독까지 세 번.`,
        `골목 끝으로 임금님 행차가 지나갔다.${seen.alley ? ' 행차가 골목 앞에 멈추고 「아이들부터 챙기거라」 하셨다.' : ''}${helped ? ' 첫날 밤 눈 속에서 우리를 일으켜 준 분이 바로 임금님이었다.' : ''}`,
        `해 질 녘 소식 — ${QL.replace('주었다', '준다').replace('나누었다', '나눈다')}고 한다.${QT ? ' ' + QT + '.' : ''}`],
      quotes: [['어머니', helped ? '은혜는 잊는 게 아니다.' : '내일은 해가 나려나…'], ['순돌이', '나도 임금님 봤어!'], ['옆집 할머니', st.hDone ? '우리 분이, 손이 참 야무지다.' : '이 늙은 것이 무슨 쓸모가 있을까…']],
      morning: '「골목에 밤새 눈이 내렸다. 물독 물에 살얼음이 끼었다.」',
      pass: [`🏠 식구 — 어머니 · 순돌이 · 옆집 할머니`, `📜 임금이 고른 것 — ${QL} · 닷새째 밤으로 이어진다`],
      hist: '<b>진짜 역사는</b> — 청군에게 남한산성이 포위되면서 성안에서는 식량과 땔감이 모자라고, 추운 날씨를 견디기 어려웠다(사회 5-2 지도서).<br><small>분이네 식구 · 언 우물 · 임금의 행차와 그날 한 말 · 솜옷 소식은 놀이로 꾸민 것이다.</small>' });
  }
  ch.dispose = () => { me.remove(hands); me.rotation.x = 0; S.frozen = false; S.zoom = 1; };
  return ch;
}
