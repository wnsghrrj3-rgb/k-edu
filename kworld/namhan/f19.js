/* 남한산성 · 백성 판 f19 「곳간 앞 줄」(큰판셋 C-7 · 차례 5 — 분이 · 열아흐레째 · 눈 그친 낮 · 곳간 앞)
   임금 판 열아흐레째 「눈 속의 장터」를 줄 뒤쪽에서 겪는다. 군관 「명령이 내려왔다 — 곳간 앞에서 배급」 → 줄 끝에 선다 →
   줄이 한 칸씩 움직인다(노란 고리를 따라 한 걸음씩 · 자리를 오래 비우면 뒷사람이 끼어든다 · 어머니가 오면 조금 더 봐 준다) ·
   순돌이가 두 번 줄 밖으로(눈사람 · 엿장수) — 가서 손을 잡아 데려온다(오래 두면 어머니가 찾아온다) →
   「오늘은 여기까지」 → 앞에서 돌이가 쌀을 쥔다 · 다툼 · 「임금님이 오셨다」(사람들 머리에 가려 붉은 양산만 보인다 — 분이는 임금을 보지 못한다) →
   군관이 임금의 말을 전한다(K.d19): guard 줄이 밀려나 빈손 → 볕 드는 담 밑에서 어머니가 누룽지를 나눈다(골라서: 떨어진 보따리 주워 드리기) ·
   folk 줄 선 사람마다 밥 한 그릇(군사들 눈길이 차갑다) · open 솥을 걸고 죽 한 그릇(자리를 잃었으면 마지막 국자 반 그릇 · 골라서: 우물물 한 동이를 솥에) →
   그릇을 식구에게(뛰면 쏟는다 — 천천히) → 넷이 나눠 먹는다. 넘기는 값: f19 · kline.f19 · diary.f19 · fam · hands. 한 줄 가운데 슬래시 두 개 주석 금지. */
export default function f19(c) {
  const { S, THREE, scene, me, say, cmd, val, pad, pads, ppl, SFX, PLACES, later, endChapter, H, fort, ART, art, glow } = c;
  const clone = (v) => JSON.parse(JSON.stringify(v)), v0 = clone(S.v), t0 = clone(S.tags), K = c.K || {};
  const KD = ['guard', 'folk', 'open'].includes(K.d19) ? K.d19 : 'guard';
  const ch = { title: '곳간 앞 줄', place: '곳간 앞 · 장터', when: '열아흐레째 · 눈 그친 낮', goal: '곳간 앞 배급 줄 — 내 자리를 지키고, 순돌이를 놓치지 않는다', len: 210, idle: '', miniR: [200, 188, 272, 260] };
  const st = { ph: 'intro', lineT: 0, advT: 0, served: 0, slot: 13, lost: 0, awayT: 0, bro: 'hold', broT: 0, wander: 0, broFetch: 0, momFetch: 0, momIn: false, carry: '', got: '', water: 0, bucket: false, bundle: false, cineK: 'intro', help: 0, done: false, t: 0, warn: 0 };
  ch.st = st;
  const CUT = 9, ADV = 6, SNOWDAY = { sun: [0xfff3e2, 2.05], hemi: [0xeef3fb, 1.36, 0x8e9aac], fog: [0xe2e9f0, 110, 520], sky: [0x84acd4, 0xeaf0f6, 0xfff6e4, [-0.35, 0.55, 0.45], 0.42], clouds: [0xffffff, 0.45], exp: 1.08, snow: [0, 0.2] };
  c.setLight(SNOWDAY);
  const hud = () => c.kingCmd(S.kcmd), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dd = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), me2 = () => [S.px, S.pz];

  /* ───── 자리: 곳간 앞 배급 상에서 장터 쪽으로 줄 ───── */
  const P = PLACES, G0 = P.granary, table = [G0.x + 3, G0.z - 9.5];
  const qDir = (() => { const dx = P.market.x - table[0], dz = P.market.z - table[1], l = Math.hypot(dx, dz); return [dx / l, dz / l]; })(), side = [-qDir[1], qDir[0]];
  const off = (p, d, k) => [p[0] + d[0] * k, p[1] + d[1] * k], add2 = (p, a, ka, b, kb) => [p[0] + a[0] * ka + b[0] * kb, p[1] + a[1] * ka + b[1] * kb];
  const qSlot = (i) => add2(table, qDir, 2.4 + i * 1.15, side, 0.38 * (i % 2 ? 1 : -1));
  const ryQ = Math.atan2(-qDir[0], -qDir[1]), ryS = Math.atan2(side[0], side[1]);
  const start = add2(qSlot(19), side, 3.4, qDir, 1.5), famSpot = add2(table, side, 9.2, qDir, 3.2), oldP = add2(qSlot(9), side, -2.6, qDir, 0);
  const potP = add2(table, side, -3.4, qDir, 0.6), wellP = [P.well.x + 2.2, P.well.z + 1.6], potPad = add2(potP, side, 1.8, qDir, 1.2);
  const SPOT = [{ k: 'snow', name: '☃ 눈사람 구경', at: add2(qSlot(6), side, -11, qDir, 0) }, { k: 'yeot', name: '🍬 엿장수 구경', at: [P.market.x + 6.5, P.market.z + 2.6] }, { k: 'smell', name: '🍚 밥 냄새를 따라', at: add2(table, side, -2.6, qDir, 1.4) }];
  S.px = start[0]; S.pz = start[1]; S.pdir2 = ryQ; ch.yaw = ryQ + Math.PI;
  const slotP = () => qSlot(Math.max(0, st.slot));
  pad('end', ...qSlot(13), 0xffcf4d, 2.0); pad('slot', ...qSlot(13), 0xffcf4d, 1.8); pad('bro', start[0], start[1], 0x8ad0ff, 1.8); pad('fam', famSpot[0], famSpot[1], 0xffcf4d, 2.2);
  pad('old', oldP[0], oldP[1], 0x8ad0ff, 1.8); pad('well', wellP[0], wellP[1], 0x8ad0ff, 1.9); pad('pot', potPad[0], potPad[1], 0x8ad0ff, 1.9);
  let slotAt = 13; const moveSlot = () => { if (slotAt === st.slot) return; slotAt = st.slot; const q = slotP(); pad('slot', q[0], q[1], 0xffcf4d, 1.8); };

  /* ───── 소품: 배급 상 · 쌀가마 · 솥 · 담 밑 멍석 · 눈사람 · 눈 반짝임 ───── */
  const M = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.9, ...o });
  const grp = (...ms) => { const g = new THREE.Group(); for (const m of ms) g.add(m); return g; };
  const cyl = (rt, rb, h, col, y = 0, seg = 12) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), M(col)); m.position.y = y + h / 2; m.castShadow = true; return m; };
  const ball = (r, col, y) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), M(col)); m.position.y = y; m.castShadow = true; return m; };
  const tRy = Math.atan2(qDir[0], qDir[1]) + Math.PI / 2;
  fort.put('nh_ration_table', table[0], table[1], tRy, 1, [2.4, 0.7, 0.7, 0x8a6440]);
  fort.put('nh_sack_open', ...add2(table, side, -1.9, qDir, -0.7), 0.4, 1, [0.9, 0.6, 0.6, 0xd8c08a]);
  fort.put('nh_rice_pile', ...add2(table, side, 2.6, qDir, -1.5), 0.2, 1, [1.6, 1.2, 1.2, 0xd8c08a]);
  if (ART.nh_crowd) { fort.put('nh_crowd', ...add2(table, side, -4.6, qDir, 2.4), ryS + Math.PI, 1); fort.put('nh_crowd', ...add2(table, side, 4.4, qDir, 4.2), ryS, 1); }
  fort.put('nh_brazier', ...add2(famSpot, side, 1.2, qDir, -1.1), 0, 1, () => grp(cyl(0.42, 0.3, 0.5, 0x3a3430), cyl(0.36, 0.36, 0.08, 0xff7a30, 0.5)));
  const braz = add2(famSpot, side, 1.2, qDir, -1.1); glow(scene, braz[0], H(braz[0], braz[1]) + 0.8, braz[1], 1.6, 0xffa050);
  fort.put('nh_jar_group', ...add2(famSpot, side, 2.4, qDir, 0.8), 0.6, 0.9, [1.4, 0.9, 1, 0x6a4a3a]);
  const mat = ART.nh_mungseok ? art('nh_mungseok') : new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.06, 1.6), M(0xb89a5a, { roughness: 1 })); mat.position.set(famSpot[0], H(famSpot[0], famSpot[1]) + (ART.nh_mungseok ? 0.01 : 0.04), famSpot[1]); mat.rotation.y = ryS; mat.receiveShadow = true; scene.add(mat);
  const snowman = grp(ball(0.55, 0xf4f6fa, 0.5), ball(0.38, 0xf4f6fa, 1.25), ball(0.06, 0x2a2420, 1.35)); snowman.children[2].position.set(0.12, 1.36, 0.34); const sm = snowman.children[2].clone(); sm.position.x = -0.12; snowman.add(sm);
  const sp0 = SPOT[0].at; snowman.position.set(sp0[0] - side[0] * 1.4, H(sp0[0], sp0[1]), sp0[1] - side[1] * 1.4); scene.add(snowman);
  const bundleM = fort.put('nh_bundle', oldP[0] - qDir[0] * 0.4, oldP[1] - qDir[1] * 0.4, 0.5, 1, () => grp(ball(0.26, 0x6a7aa8, 0.2)), { cloth: 0x6a7aa8 }); if (bundleM) bundleM.visible = false;
  const pot = fort.put('nh_pot', potP[0], potP[1], 0.3, 1, () => grp(cyl(0.62, 0.48, 0.55, 0x2a2a2e, 0.42), cyl(0.66, 0.66, 0.06, 0x3a3a3e, 0.95))); if (pot) pot.visible = false;
  let potFire = null;
  /* 눈 반짝임: 볕을 받은 눈밭에 작은 빛 */
  const glint = []; for (let i = 0; i < 46; i++) { const a = i * 2.39, r = 4 + (i * 37 % 23); const x = table[0] + qDir[0] * 12 + Math.cos(a) * r, z = table[1] + qDir[1] * 12 + Math.sin(a) * r; const g = glow(scene, x, H(x, z) + 0.08, z, 0.22, 0xffffff); g.material.opacity = 0; glint.push({ g, ph: i * 0.77 }); }
  /* 김(부드러운 동그라미) */
  const puffTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); })();
  const puffs = [];
  function puff(x, y, z, s, op, life, rise) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xffffff, transparent: true, opacity: op, depthWrite: false })); sp.position.set(x, y, z); sp.scale.set(s, s, 1); scene.add(sp); puffs.push({ sp, op, life, t: 0, s, rise }); }
  /* 멀리 사람들 머리 위로 보이는 붉은 양산(임금은 보이지 않는다) */
  const canopy = ART.nh_ilsan ? grp(art('nh_ilsan')) : grp(cyl(0.04, 0.04, 3.8, 0x5a4030), (() => { const m = new THREE.Mesh(new THREE.ConeGeometry(1.1, 0.5, 14, 1, true), M(0xb8302a, { side: THREE.DoubleSide })); m.position.y = 3.95; return m; })(), cyl(1.1, 1.1, 0.28, 0xd8a040, 3.55, 14));
  const canP = add2(table, side, -1.2, qDir, -3.2); canopy.position.set(canP[0], H(canP[0], canP[1]), canP[1]); canopy.visible = false; scene.add(canopy);
  /* 손에 든 것(밥그릇 · 물동이) */
  const handG = new THREE.Group(); handG.position.set(0, 0.95, 0.42); me.add(handG);
  function drawHand() { while (handG.children.length) handG.remove(handG.children[0]);
    if (st.carry) { const b = ART.nh_bowl ? art('nh_bowl') : grp(cyl(0.16, 0.1, 0.12, 0x6a5a48), cyl(0.15, 0.15, 0.03, 0xf4f0e4, 0.1)); b.scale.multiplyScalar(ART.nh_bowl ? 2.4 : 1); handG.add(b); }
    if (st.bucket) { let b; if (ART.nh_bucket) { const k = art('nh_bucket'); k.scale.setScalar(1.3); k.position.y = -0.2; b = grp(k, cyl(0.17, 0.17, 0.02, 0x9ac0d8, 0.1)); } else b = grp(cyl(0.2, 0.17, 0.32, 0x7a5a3a, -0.2), cyl(0.18, 0.18, 0.02, 0x9ac0d8, 0.08)); handG.add(b); } }

  /* ───── 사람 ───── */
  const KINDS = ['folk', 'folkw', 'halmi', 'folk', 'folkw', 'folk', 'folkw', 'halmi', 'folk', 'folkw', 'folk', 'folkw', 'folk'];
  const line = KINDS.map((k, i) => { const q = qSlot(i); const p = ppl.cast(k, q[0], q[1], ryQ, i % 5 === 3 ? { small: 0.72 } : {}); p.quiet = true; p.speed = 2.2; p.slot = i; p.pose = i % 4 === 1 ? 'shiver' : 'stand'; return p; });
  const back = Array.from({ length: 5 }, (_, i) => { const q = [P.market.x - 4 + i * 2, P.market.z - 4]; const p = ppl.cast(['folkw', 'folk', 'halmi', 'folk', 'folkw'][i], q[0], q[1], ryQ); p.quiet = true; p.speed = 2.6; p.slot = -1; p.m.visible = false; p.arr = 6 + i * 9; return p; });
  const LQ = [...line, ...back];
  const clerk = ppl.cast('mabu', ...add2(table, qDir, -1.1, side, 0), ryQ + Math.PI, { name: '곳간지기' }); clerk.quiet = true; clerk.look = 'me';
  const guards = [-1, 1].map((s) => { const q = add2(table, side, s * 1.8, qDir, -0.4); const p = ppl.cast('sol', q[0], q[1], ryQ + Math.PI, { spear: true }); p.quiet = true; p.home = q; return p; });
  const cap = ppl.cast('gen', ...add2(table, side, 2.6, qDir, -1.6), ryQ + Math.PI, { name: '곳간 지기 군관' }); cap.quiet = true; cap.home = [cap.x, cap.z]; cap.speed = 5;
  const doliP = add2(table, side, -2.4, qDir, 2.2);
  const doli = ppl.cast('folk', doliP[0], doliP[1], ryQ, { name: '돌이', small: 0.7, shirt: 0xe8dcc0, pants: 0x9a8a6a }); doli.quiet = true; doli.speed = 4;
  const dmom = ppl.cast('folkw', doliP[0] - side[0] * 0.9, doliP[1] - side[1] * 0.9, ryQ, { name: '돌이 어머니' }); dmom.quiet = true;
  const yeot = ppl.cast('folk', SPOT[1].at[0] + 1.3, SPOT[1].at[1] + 0.8, -Math.PI / 2, { name: '엿장수', shirt: 0xd8c8a8 }); yeot.quiet = true; yeot.look = 'me';
  const kids = [0, 1].map((j) => { const p = ppl.cast(j ? 'folkw' : 'folk', sp0[0] - side[0] * (2.4 + j), sp0[1] - side[1] * (2.4 + j) + j, 0, { small: 0.62 }); p.quiet = true; return p; });
  const potW = [0, 1].map((j) => { const q = add2(potP, side, -1.1, qDir, j ? 1 : -1); const p = ppl.cast('folkw', q[0], q[1], ryS, { name: '부엌 아낙' }); p.quiet = true; p.m.visible = false; return p; });
  const oldman = ppl.cast('folk', oldP[0] + side[0] * 1.1, oldP[1] + side[1] * 1.1, ryQ, { name: '할아버지', shirt: 0xd8d4c8, pants: 0x8a8478, hairC: 0xe8e4dc }); oldman.quiet = true; oldman.m.visible = false; oldman.pose = 'bent';
  /* 식구 */
  const mom = ppl.cast('bmom', start[0] + side[0] * 1.4, start[1] + side[1] * 1.4, ryQ + Math.PI); mom.quiet = true; mom.speed = 1.6;
  const halmi = ppl.cast('halmi', start[0] + side[0] * 2.4 + qDir[0] * 0.8, start[1] + side[1] * 2.4 + qDir[1] * 0.8, ryQ + Math.PI); halmi.quiet = true; halmi.speed = 1.1; halmi.pose = 'bent';
  const bro = ppl.cast('bbro', start[0] - side[0] * 0.8, start[1] - side[1] * 0.8, ryQ + Math.PI, { name: '순돌이' }); bro.quiet = true; bro.speed = 6;
  const FAMN = { mom: '어머니', bro: '순돌이', halmi: '할머니' };

  /* ───── 처음: 명령이 내려왔다 ───── */
  const KC0 = '곳간 앞에서 배급 — 줄을 서라';
  const KC = { guard: '곳간 쌀은 한 줌도 못 내준다', folk: '아이를 풀어 주고, 줄 선 사람마다 밥 한 그릇', open: '곳간을 조금 열어 죽을 쑤어라' };
  ch.start = () => { S.frozen = true; c.kingCmd(KC0); SFX.drum(0.4);
    cmd('군관', '명령이 내려왔다! 오늘 낮, 곳간 앞에서 배급을 나눈다 — 줄을 서라!', 4.2);
    later(4.4, () => ppl.talk(mom, '분이야, 순돌이 손 꼭 잡고 먼저 가서 줄 서라. 엄마는 할머니 모시고 뒤따라갈게.', 4.4));
    later(9, () => ppl.talk(bro, '누나, 쌀 주는 거야? 밥 먹어?', 2.8));
    later(12, () => { S.frozen = false; st.cineK = null; st.ph = 'walk'; say('곳간 앞 배급 줄 — 줄 끝(노란 고리)에 선다', 'w0', 3.2); }); };
  function startLine() { if (st.ph !== 'walk') return; st.ph = 'line'; st.lineT = 0; st.advT = 0; SFX.page(); gauge(true);
    ppl.talk(line[12], '여기가 끝이란다. 아침부터 섰는데 줄이 영 줄지를 않네.', 3.4);
    later(3.4, () => say('줄이 움직이면 노란 고리를 따라 한 걸음씩 — 자리를 오래 비우면 뒷사람이 끼어든다', 'l0', 4)); }

  /* ───── 줄 ───── */
  function advance(serveMe) {
    const front = LQ.find((p) => p.slot === 0);
    if (st.slot === 0) return false;
    if (front) { front.slot = -2; front.served = true; const t = [P.market.x + (Math.random() - 0.5) * 10, P.market.z - 3 - Math.random() * 6]; front.tx = t[0]; front.tz = t[1]; front.speed = 2.6;
      ppl.talk(clerk, st.ph === 'serve' ? (KD === 'open' ? '죽 한 그릇이오. 다음!' : '밥 한 그릇이오. 다음!') : ['다음!', '한 됫박씩이오. 다음!', '다음 사람!'][st.served % 3], 2); }
    for (const p of LQ) if (p.slot > 0) p.slot--; st.slot--; st.served++; SFX.step(); moveSlot(); return true; }
  function cutIn() { const b = LQ.find((p) => p.slot === st.slot + 1 && p.m.visible && dd([p.x, p.z], qSlot(p.slot)) < 2.5); if (!b) return false;
    b.slot = st.slot; st.slot++; st.lost++; moveSlot(); SFX.bad(); ppl.talk(b, '비었길래…', 2); say('누가 내 자리에 끼어들었다! 한 칸 뒤로 밀렸다', 'ci' + st.lost, 2.6); return true; }
  const away = () => st.slot >= 0 && dd(me2(), slotP()) > 3.0, grace = () => (st.momIn ? 18 : 10);
  /* 순돌이 */
  function wanderTo(k) { const q = SPOT.find((s) => s.k === k); st.bro = 'off'; st.broT = 0; st.wander++; st.spot = q; bro.tx = q.at[0]; bro.tz = q.at[1]; bro.speed = k === 'smell' ? 3.4 : 2.6; pad('bro', q.at[0], q.at[1], 0x8ad0ff, 1.8);
    ppl.talk(bro, { snow: '누나! 저기 눈사람!', yeot: '엿이다! 엿 냄새!', smell: '밥 냄새! 나 먼저 갈래!' }[k], 2.6); say(`순돌이가 줄 밖으로 — ${q.name}. 가서 손을 잡는다(파란 고리)`, 'wd' + st.wander, 3.4); SFX.tick(); }
  function holdBro(byMom) { st.bro = 'hold'; st.broT = 0; bro.speed = 6;
    if (byMom) { st.momFetch++; val('fam', { mom: -3, bro: -2 }, '어머니가 순돌이를 찾아왔다'); ppl.talk(mom, '순돌아! 누나 손 놓으면 안 된다고 했지!', 3); }
    else { st.broFetch++; val('fam', { bro: 3 }, '순돌이 손을 잡았다'); ppl.talk(bro, { snow: '눈사람 코가 없어…', yeot: '엿… 한 입만…', smell: '배고파, 누나.' }[st.spot ? st.spot.k : 'snow'], 2.4); SFX.good(); } }
  function momFetch() { if (st.bro !== 'off') return; st.bro = 'mom'; mom.speed = 3; ppl.talk(mom, '내가 데려올게!', 2); }

  /* ───── 다툼 · 임금의 말 ───── */
  function fuss() { if (st.ph !== 'line') return; st.ph = 'fuss'; st.fussSlot = st.slot; S.frozen = true; st.cineK = 'fuss'; gauge(false);
    if (away()) { const q = slotP(); S.px = q[0] + side[0] * 0.2; S.pz = q[1] + side[1] * 0.2; }
    if (st.bro !== 'hold') { st.bro = 'hold'; st.momGot = false; bro.x = S.px - side[0] * 0.8; bro.z = S.pz - side[1] * 0.8; }
    if (!st.momIn) { st.momIn = true; const q = add2(slotP(), side, 1.3, qDir, 0); mom.x = q[0]; mom.z = q[1]; const h = add2(slotP(), side, 2.3, qDir, 0.6); halmi.x = h[0]; halmi.z = h[1]; }
    SFX.bad(); cmd('곳간지기', '오늘 쌀은 여기까지요! 나머지 사람은 내일 오시오!', 3.8);
    later(3.0, () => { ppl.talk(line.find((p) => p.slot === st.slot - 1) || line[11], '뭐요? 아침부터 섰는데!', 2.6); for (const p of LQ) if (p.slot >= 0 && p.slot < 6) { p.tx = p.x - qDir[0] * 0.8; p.tz = p.z - qDir[1] * 0.8; } });
    later(5.0, () => { const s = add2(table, side, -1.9, qDir, -0.2); doli.tx = s[0]; doli.tz = s[1]; doli.speed = 5; ppl.talk(doli, '동생이… 동생이 아파요!', 2.6); });
    later(7.0, () => { guards[0].tx = doli.tx - side[0] * 0.8; guards[0].tz = doli.tz - side[1] * 0.8; ppl.talk(guards[0], '이 녀석! 곳간 쌀에 손을 대?', 2.8); });
    later(8.6, () => { doli.pose = 'kneel'; ppl.talk(dmom, '아이 동생이 앓아누웠어요… 죽 한 그릇만이라도…', 3.2); SFX.drum(0.25); });
    later(11.6, () => { canopy.visible = true; SFX.gong(); say('웅성웅성 — 「임금님이 오셨다!」 앞이 사람들 머리에 가려 보이지 않는다. 붉은 양산만 보인다', 'kg', 4.2); for (const p of LQ) if (p.slot >= 0) p.pose = 'stand'; });
    later(15.6, () => ppl.talk(mom, '분이야, 순돌이 꼭 잡아라. …임금님이 무어라 하실까.', 3.2));
    later(19.2, () => { st.ph = 'word'; st.cineK = 'word'; cap.tx = slotP()[0] + side[0] * 1.6 - qDir[0] * 1.5; cap.tz = slotP()[1] + side[1] * 1.6 - qDir[1] * 1.5; });
    later(22.6, () => { c.kingCmd(KC[KD]); SFX.drum(0.45); cmd('곳간 지기 군관', { guard: '임금님 말씀이다! 곳간 쌀은 한 줌도 못 내준다 — 모두 물러서라!', folk: '임금님 말씀이다! 아이를 풀어 주고, 줄 선 사람마다 밥 한 그릇씩 주라 하셨다!', open: '임금님 말씀이다! 곳간을 조금 열어 죽을 쑨다 — 줄 선 사람마다 한 그릇!' }[KD], 4.6); });
    later(27.4, branch); }
  function branch() { canopy.visible = false;
    if (KD === 'guard') { st.ph = 'push'; st.cineK = 'push'; SFX.drum(0.5);
      for (const g of guards) { g.tx = slotP()[0] - side[0] * 1.4 + qDir[0] * 2; g.tz = slotP()[1] - side[1] * 1.4 + qDir[1] * 2; g.speed = 2.4; }
      ppl.talk(guards[1], '물러서라! 물러서!', 2.4);
      for (const p of LQ) if (p.slot >= 0 && p.m.visible) { const k = 4 + Math.random() * 3; p.tx = p.x + qDir[0] * k + side[0] * (Math.random() - 0.5) * 3; p.tz = p.z + qDir[1] * k + side[1] * (Math.random() - 0.5) * 3; p.slot = -3; p.speed = 1.8; }
      later(2.2, () => { ppl.talk(oldman, '어이쿠, 내 보따리…', 2.6); oldman.m.visible = true; if (bundleM) bundleM.visible = true; });
      later(5, () => { st.ph = 'home'; S.frozen = false; st.cineK = null; st.slot = -1; ppl.talk(mom, '…가자. 담 밑 볕 드는 데로.', 2.8); mom.tx = famSpot[0] + side[0] * 0.9; mom.tz = famSpot[1] + side[1] * 0.9; halmi.tx = famSpot[0] + qDir[0] * 1; halmi.tz = famSpot[1] + qDir[1] * 1;
        say('오늘은 빈손이다 — 식구와 볕 드는 담 밑(노란 고리)으로', 'hm', 3.4); }); return; }
    doli.pose = 'stand'; doli.tx = dmom.x + side[0] * 0.6; doli.tz = dmom.z + side[1] * 0.6; for (const g of guards) { g.tx = g.home[0]; g.tz = g.home[1]; g.look = 'me'; }
    if (KD === 'folk') ppl.talk(doli, '고, 고맙습니다! 동생한테 죽 쒀 줄게요!', 3);
    if (KD === 'open') { if (pot) pot.visible = true; potFire = c.makeFire(potP[0], potP[1], { s: 0.8, light: false }); potFire.level = 0.75; for (const p of potW) p.m.visible = true; ppl.talk(cap, '솥을 걸어라! 죽을 쑨다!', 2.6); }
    for (const p of LQ) if (p.slot >= 0 && p.slot < st.slot) p.pose = 'stand';
    later(3, () => { st.ph = 'serve'; S.frozen = false; st.cineK = null; st.advT = 0; gauge(true); later(2.5, () => { if (st.ph === 'serve' && st.bro === 'hold') wanderTo('smell'); });
      say(KD === 'open' ? '죽 한 그릇씩 — 줄을 따라 앞으로(노란 고리). 우물물 한 동이를 솥에 날라도 좋다' : '밥 한 그릇씩 — 줄을 따라 앞으로(노란 고리)', 'sv', 3.6); }); }
  function getBowl() { if (st.ph !== 'serve' || st.slot !== 0) return; st.ph = 'carry'; st.slot = -1;
    st.got = KD === 'open' ? (st.lost >= 3 ? 'half' : 'porridge') : 'rice'; st.carry = st.got; drawHand(); SFX.good();
    ppl.talk(clerk, st.got === 'half' ? '…마지막 국자요. 반 그릇이라 미안하구나.' : KD === 'open' ? '뜨겁다, 조심해라.' : '…임금님 명이니. 한 그릇이다.', 2.8);
    if (KD === 'folk') later(1.2, () => { ppl.talk(guards[1], '……', 2); say('곳간 군사들 눈길이 차갑다', 'gl', 2.4); });
    for (const p of LQ) if (p.slot > 0) p.slot--;
    say(st.got === 'half' ? '반 그릇 — 자리를 잃어 마지막 국자였다. 식구에게(노란 고리) — 뛰면 쏟는다' : '따뜻한 그릇 — 식구에게(노란 고리). 뛰면 쏟는다, 천천히', 'cr', 3.4);
    mom.tx = famSpot[0] + side[0] * 0.9; mom.tz = famSpot[1] + side[1] * 0.9; halmi.tx = famSpot[0] + qDir[0]; halmi.tz = famSpot[1] + qDir[1]; }
  function eat() { if (st.ph !== 'carry' && st.ph !== 'home') return; const wasHome = st.ph === 'home'; st.ph = 'eat'; S.frozen = true; st.cineK = 'eat'; gauge(false);
    S.px = famSpot[0] - side[0] * 0.6 - qDir[0] * 0.6; S.pz = famSpot[1] - side[1] * 0.6 - qDir[1] * 0.6; S.pdir2 = Math.atan2(famSpot[0] - S.px, famSpot[1] - S.pz);
    const seat = (p, a, b) => { const q = add2(famSpot, side, a, qDir, b); p.x = p.tx = q[0]; p.z = p.tz = q[1]; p.pose = 'sit'; p.look = 'me'; };
    seat(mom, 0.9, 0.1); seat(halmi, 0.1, 1.0); seat(bro, -0.5, 0.7); st.bro = 'sit';
    if (wasHome) { st.got = 'none'; later(0.8, () => ppl.talk(bro, '누나… 우리 밥 없어?', 2.6)); later(3.6, () => { ppl.talk(mom, '자, 어제 아껴 둔 누룽지다. 반씩 나눠 먹어라.', 3.4); val('belly', -6, '오늘 배급은 빈손'); });
      later(7.4, () => { val('belly', 4, '어머니의 누룽지'); val('fam', { mom: 5 }, '어머니가 제 몫을 나눴다'); ppl.talk(halmi, '…애들 어미가 굶는구나.', 2.8); }); later(11, finish); return; }
    st.carry = ''; drawHand();
    { const b = ART.nh_bowl ? art('nh_bowl') : grp(cyl(0.16, 0.1, 0.12, 0x6a5a48), cyl(0.15, 0.15, 0.03, st.got === 'rice' ? 0xf8f6ee : 0xe8dcb8, 0.1)); b.scale.multiplyScalar(ART.nh_bowl ? 2.6 : 1.3); b.position.set(famSpot[0], H(famSpot[0], famSpot[1]) + 0.08, famSpot[1]); scene.add(b); }
    later(0.6, () => ppl.talk(bro, st.got === 'rice' ? '밥이다! 하얀 밥!' : '죽이다! 따뜻해!', 2.4));
    later(3.2, () => { ppl.talk(mom, st.got === 'half' ? '반 그릇이라도 넷이 나누면 된다.' : '한 숟가락씩 돌아가며 먹자. 할머니 먼저.', 3.2); val('belly', st.got === 'rice' ? 14 : st.got === 'porridge' ? 11 : 6, st.got === 'rice' ? '밥 한 그릇을 넷이' : '죽을 넷이'); });
    later(6.8, () => { val('fam', { mom: 3, bro: 3, halmi: 4 }, '넷이 나눠 먹었다'); ppl.talk(halmi, '분이가 자리를 잘 지켰구나.', 2.8); });
    later(10.4, finish); }

  /* ───── 할 일 ───── */
  const near = (p, r = 2.4) => dd(me2(), p) < r;
  const broAt = () => [bro.x, bro.z];
  ch.tasks = () => { const ph = st.ph, L = [];
    L.push({ id: 'walk', t: '곳간 앞 — 배급 줄 끝에 선다', req: true, done: () => !['intro', 'walk'].includes(st.ph), at: () => (st.ph === 'walk' ? qSlot(13) : null), how: '순돌이와 함께 — 줄 끝 노란 고리', tag: '🍚 줄 끝', wait: ph === 'intro' });
    L.push({ id: 'line', t: '내 자리를 지킨다 — 순돌이도 곁에', req: true, done: () => !['intro', 'walk', 'line'].includes(st.ph), at: () => (st.ph !== 'line' ? null : st.bro === 'off' ? broAt() : slotP()),
      how: () => (st.bro === 'off' ? `순돌이가 줄 밖에! 가서 손을 잡는다 — 비운 자리는 ${grace()}초까지 괜찮다` : away() ? '내 자리(노란 고리)로 — 오래 비우면 누가 끼어든다' : `줄이 움직이면 한 걸음씩 — 앞에 ${st.slot}명`), tag: () => (st.bro === 'off' ? `🧒 순돌이! ${st.spot ? st.spot.name : ''}` : `🍚 내 자리 · 앞에 ${st.slot}명`), n: () => [Math.min(st.served, CUT), CUT], wait: ph === 'intro' || ph === 'walk' });
    if (KD === 'guard') {
      L.push({ id: 'home', t: '식구와 볕 드는 담 밑으로', req: true, done: () => ['eat', 'end'].includes(st.ph), at: () => (st.ph === 'home' ? (st.bro === 'off' ? broAt() : famSpot) : null), how: '어머니 · 할머니가 기다린다 — 노란 고리', tag: '🏠 볕 드는 담 밑', wait: !['home', 'eat', 'end'].includes(ph) });
      if (ph === 'home') L.push({ id: 'old', t: '떨어진 보따리를 주워 드린다', req: false, done: () => st.bundle, at: () => (st.ph === 'home' && !st.bundle ? oldP : null), how: '파란 고리에 가만히 서기', tag: '🧺 할아버지 보따리' }); }
    else {
      L.push({ id: 'serve', t: KD === 'open' ? '줄 맨 앞 — 죽 한 그릇을 받는다' : '줄 맨 앞 — 밥 한 그릇을 받는다', req: true, done: () => ['carry', 'eat', 'end'].includes(st.ph), at: () => (st.ph !== 'serve' ? null : st.bro === 'off' ? broAt() : slotP()),
        how: () => (st.bro === 'off' ? '순돌이가 밥 냄새를 따라 앞으로! 가서 손을 잡는다' : st.slot === 0 ? '맨 앞이다 — 노란 고리에 가만히 서기' : away() ? '내 자리(노란 고리)로 — 비우면 누가 끼어든다' : `앞에 ${st.slot}명 — 한 걸음씩`), tag: () => (st.bro === 'off' ? '🧒 순돌이!' : st.slot === 0 ? (KD === 'open' ? '🥣 받는다' : '🍚 받는다') : `🍚 앞에 ${st.slot}명`), wait: !['serve', 'carry', 'eat', 'end'].includes(ph) });
      L.push({ id: 'carry', t: '그릇을 식구에게 — 천천히', req: true, done: () => ['eat', 'end'].includes(st.ph), at: () => (st.ph === 'carry' ? famSpot : null), how: '뛰면 쏟는다 — 볕 드는 담 밑 노란 고리', tag: '🏠 어머니 · 할머니', wait: !['carry', 'eat', 'end'].includes(ph) });
      if (KD === 'open' && (ph === 'serve' || st.water)) L.push({ id: 'water', t: '우물물 한 동이를 죽 솥에', req: false, done: () => st.water > 0, at: () => (st.ph === 'serve' && !st.water && st.bro !== 'off' && st.slot > 2 ? (st.bucket ? potPad : wellP) : null), how: () => (st.bucket ? '솥 곁 파란 고리로' : `우물(파란 고리)에서 긷는다 — 자리는 ${grace()}초까지 괜찮다`), tag: () => (st.bucket ? '🪣 죽 솥' : '🪣 우물') }); }
    return L; };
  ch.job = () => { const ph = st.ph;
    if (ph === 'walk' && near(qSlot(13), 2.2)) return { key: 'end', label: '🍚 줄 끝에 선다', need: 0.6, fn: startLine };
    if (ph === 'line' || ph === 'serve' || ph === 'home') { if (st.bro === 'off' && st.broT > 2.5 && dd(me2(), broAt()) < 2.1) return { key: 'bro' + st.wander, label: '🤝 순돌이 손을 잡는다', need: 0.6, fn: () => holdBro(false) }; }
    if (ph === 'serve' && st.slot === 0 && st.bro !== 'off' && near(slotP(), 1.9)) return { key: 'get', label: KD === 'open' ? '🥣 죽 한 그릇을 받는다' : '🍚 밥 한 그릇을 받는다', need: 0.8, fn: getBowl };
    if (ph === 'serve' && KD === 'open' && !st.water) { if (!st.bucket && near(wellP, 2.2)) return { key: 'wl', label: '🪣 물 한 동이를 긷는다', need: 1.0, fn: () => { st.bucket = true; drawHand(); SFX.wood(); say('찬 우물물 한 동이 — 솥 곁 파란 고리로', 'bk', 2.4); } };
      if (st.bucket && near(potPad, 2.2)) return { key: 'pw', label: '🪣 솥에 붓는다', need: 0.7, fn: () => { st.bucket = false; st.water = 1; drawHand(); SFX.good(); val('hands', 3, '죽 솥에 물 한 동이'); ppl.talk(potW[0], '아이고, 고맙구나! 한 솥 더 쑬 수 있겠다.', 2.8); } }; }
    if (ph === 'home' && !st.bundle && near(oldP, 2.2)) return { key: 'old', label: '🧺 보따리를 주워 드린다', need: 0.9, fn: () => { st.bundle = true; if (bundleM) bundleM.visible = false; val('hands', 2, '할아버지 보따리를 주워 드렸다'); ppl.talk(oldman, '고맙구나, 아가. 너도 오늘은 빈손이겠구나.', 3); SFX.good(); } };
    if ((ph === 'home' && st.bro !== 'off') || ph === 'carry') { if (near(famSpot, 2.4)) return { key: 'eat', label: ph === 'carry' ? '🍚 식구 곁에 내려놓는다' : '🏠 식구 곁에 앉는다', need: 0.7, fn: eat }; }
    return null; };
  ch.speedK = () => (st.carry ? 0.62 : st.bucket ? 0.7 : 1);

  /* ───── 도움(가만히 오래 있으면) ───── */
  ch.assist = (lv) => { const ph = st.ph;
    if (lv === 1) { const who = st.momIn || ph === 'intro' || ph === 'walk' ? mom : line[12];
      ppl.talk(who, ph === 'walk' ? '분이야, 줄 끝에 가서 서라!' : st.bro === 'off' ? '순돌이 어디 갔니? 데려와라!' : ph === 'line' || ph === 'serve' ? '얘, 줄이 움직였다. 앞으로 가라!' : ph === 'carry' ? '분이야, 이리 가져오너라.' : '분이야, 이리 오너라.', 3); return; }
    st.help++; S.tags.f19Help = st.help;
    if (ph === 'walk') { const q = qSlot(13); S.px = q[0]; S.pz = q[1]; say('어머니가 등을 밀어 줄 끝에 세웠다', 'as1', 2.4); startLine(); return; }
    if ((ph === 'line' || ph === 'serve' || ph === 'home') && st.bro === 'off') { if (st.momIn || ph !== 'line') { st.momIn = true; momFetch(); } else holdBro(true); return; }
    if (ph === 'line' || ph === 'serve') { const q = slotP(); S.px = q[0] + side[0] * 0.2; S.pz = q[1] + side[1] * 0.2; val('cold', 4, '멍하니 서 있었다'); say('옆 아주머니가 손짓해 불렀다 — 「얘, 여기 네 자리!」', 'as2' + st.help, 2.6); return; }
    if (ph === 'home' || ph === 'carry') { S.px = famSpot[0]; S.pz = famSpot[1]; say('어머니가 와서 데려갔다', 'as3', 2.4); eat(); } };

  /* ───── 매 순간 ───── */
  function gauge(on) { const g = document.getElementById('gauge'); if (g) { g.style.display = on ? 'block' : 'none'; if (!on) g.className = 'gauge'; } }
  let hudT = 0;
  ch.update = (dt) => { st.t += dt; const ph = st.ph, V = S.v;
    /* 줄 사람들: 자리 따라 */
    for (const p of LQ) { if (p.slot >= 0) { const q = qSlot(p.slot); p.tx = q[0]; p.tz = q[1]; } if (p.served && p.m.visible && dd([p.x, p.z], [p.tx, p.tz]) < 0.6) p.m.visible = false; }
    if (ph === 'line') { st.lineT += dt;
      for (const p of back) if (!p.m.visible && p.slot === -1 && st.lineT > p.arr) { p.m.visible = true; p.slot = Math.max(st.slot, ...LQ.map((q) => q.slot)) + 1; }
      st.advT += dt; if (st.advT >= ADV) { st.advT = 0; advance(); }
      if (st.wander === 0 && st.lineT > 9) wanderTo('snow'); if (st.wander === 1 && st.lineT > 34 && st.bro === 'hold') wanderTo('yeot');
      if (!st.momIn && st.lineT > 22) { const q = add2(slotP(), side, 1.3, qDir, 0); mom.tx = q[0]; mom.tz = q[1]; const h = add2(slotP(), side, 2.3, qDir, 0.6); halmi.tx = h[0]; halmi.tz = h[1]; halmi.speed = 1.4; if (dd([mom.x, mom.z], q) < 1.6) { st.momIn = true; ppl.talk(mom, '잘 섰구나. 이제 엄마가 자리를 봐 줄게.', 2.8); } }
      if (st.served >= CUT) fuss(); }
    if (ph === 'serve') { st.advT += dt; if (st.advT >= (KD === 'folk' ? 2.4 : 2.8) && st.slot > 0) { st.advT = 0; advance(); } }
    /* 자리 비움 → 끼어들기 */
    if ((ph === 'line' || ph === 'serve') && st.slot > 0) { if (away()) { st.awayT += dt; if (st.awayT > grace()) { if (cutIn()) st.awayT = grace() - 6; else st.awayT = grace(); if (st.momIn && st.lost === 1) ppl.talk(mom, '분이야, 자리를 너무 오래 비웠다!', 2.6); } } else st.awayT = Math.max(0, st.awayT - dt * 3); }
    /* 어머니 · 할머니가 줄 곁에 */
    if (st.momIn && (ph === 'line' || ph === 'serve') && st.bro !== 'mom') { const q = add2(slotP(), side, 1.3, qDir, 0); mom.tx = q[0]; mom.tz = q[1]; mom.speed = 1.6; const h = add2(slotP(), side, 2.3, qDir, 0.6); halmi.tx = h[0]; halmi.tz = h[1]; }
    /* 순돌이 */
    if (st.bro === 'hold') { const a = (S.pdir2 || 0) + Math.PI, k = st.slot >= 0 && !away() ? 0 : 0.9; const q = k ? [S.px + Math.sin(a) * 0.9 - side[0] * 0.5, S.pz + Math.cos(a) * 0.9 - side[1] * 0.5] : add2(me2(), side, -0.8, qDir, 0.2); bro.tx = q[0]; bro.tz = q[1]; bro.speed = 6; }
    if (st.bro === 'off') { st.broT += dt; if (st.broT > 28 && (ph === 'line' || ph === 'serve' || ph === 'home')) { st.momIn = true; momFetch(); } }
    if (st.bro === 'mom') { if (!st.momGot) { mom.tx = bro.x + side[0] * 0.6; mom.tz = bro.z + side[1] * 0.6; if (dd([mom.x, mom.z], [bro.x, bro.z]) < 1.3) st.momGot = true; }
      else { mom.tx = S.px + side[0] * 1.3; mom.tz = S.pz + side[1] * 1.3; bro.tx = mom.x - side[0] * 0.5; bro.tz = mom.z - side[1] * 0.5; bro.speed = 3; if (dd([mom.x, mom.z], me2()) < 2.6) { st.momGot = false; holdBro(true); } } }
    /* 추위(줄에 서 있으면 언다 · 화로 곁은 녹는다) */
    if (!S.frozen && ['line', 'serve', 'home', 'carry'].includes(ph)) { const warm = dd(me2(), braz) < 4 ? 1 : 0; V.cold = clamp((V.cold || 30) + (0.07 - warm * 0.5 - (S.moving ? 0.03 : 0)) * dt, 0, 100); }
    /* 김 · 반짝임 · 양산 */
    for (let i = puffs.length - 1; i >= 0; i--) { const q = puffs[i]; q.t += dt; const k = q.t / q.life; q.sp.position.y += dt * q.rise; const s = q.s * (1 + k * 1.6); q.sp.scale.set(s, s, 1); q.sp.material.opacity = q.op * (1 - k); if (k >= 1) { scene.remove(q.sp); puffs.splice(i, 1); } }
    if (pot && pot.visible && Math.floor(S.t * 4) !== Math.floor((S.t - dt) * 4)) puff(potP[0] + (Math.random() - 0.5) * 0.6, H(potP[0], potP[1]) + 1.3, potP[1] + (Math.random() - 0.5) * 0.6, 1.1, 0.6, 3, 1.3);
    if (st.carry && st.carry !== 'none' && Math.floor(S.t * 2.5) !== Math.floor((S.t - dt) * 2.5)) puff(S.px, H(S.px, S.pz) + 1.4, S.pz, 0.42, 0.5, 1.6, 0.9);
    if (ph === 'eat' && st.got !== 'none' && Math.floor(S.t * 2) !== Math.floor((S.t - dt) * 2)) puff(famSpot[0] + (Math.random() - 0.5) * 0.2, H(famSpot[0], famSpot[1]) + 0.35, famSpot[1] + (Math.random() - 0.5) * 0.2, 0.6, 0.7, 2.2, 0.6);
    for (const q of glint) { const s = Math.sin(S.t * 1.7 + q.ph * 5.1); q.g.material.opacity = s > 0.86 ? (s - 0.86) * 6 : 0; }
    if (canopy.visible) canopy.rotation.z = Math.sin(S.t * 1.3) * 0.05;
    /* 패드 */
    pads.end.m.visible = ph === 'walk'; pads.slot.m.visible = (ph === 'line' || ph === 'serve') && st.slot >= 0 && st.bro !== 'off';
    pads.bro.m.visible = st.bro === 'off' && ['line', 'serve', 'home'].includes(ph);
    pads.fam.m.visible = (ph === 'home' && st.bro !== 'off') || ph === 'carry'; pads.old.m.visible = ph === 'home' && !st.bundle; pads.well.m.visible = ph === 'serve' && KD === 'open' && !st.water && !st.bucket; pads.pot.m.visible = ph === 'serve' && KD === 'open' && st.bucket;
    /* 띠 */
    const g = document.getElementById('gauge');
    if (g && (ph === 'line' || ph === 'serve')) { const ahead = Math.max(0, st.slot), aw = away(), left = Math.max(0, grace() - st.awayT);
      g.querySelector('.lt').textContent = ph === 'line' ? `🍚 앞에 ${ahead}명 · 오늘 배급 ${st.served}/${CUT}` : `${KD === 'open' ? '🥣 죽' : '🍚 밥'} 한 그릇 — 앞에 ${ahead}명`;
      g.querySelector('i').style.width = (ph === 'line' ? clamp(st.served / CUT, 0, 1) : clamp(1 - ahead / 12, 0, 1)) * 100 + '%';
      g.querySelector('.fl').textContent = st.bro === 'off' ? `🧒 순돌이가 줄 밖에 — ${st.spot ? st.spot.name : ''} · 자리는 ${Math.ceil(left)}초` : aw ? `⚠ 자리를 비웠다 — ${Math.ceil(left)}초 뒤 누가 끼어든다${st.momIn ? ' (어머니가 봐 주는 중)' : ''}` : `🧒 순돌이 손을 잡고 있다${st.lost ? ` · 밀린 칸 ${st.lost}` : ''}${st.momIn ? ' · 어머니 · 할머니가 곁에' : ''}`;
      g.className = 'gauge' + (st.bro === 'off' || aw ? ' hot' : ' ok'); S.tension = st.bro === 'off' ? 0.35 : aw && left < 5 ? 0.45 : 0; } else S.tension = 0;
    hudT -= dt; if (hudT <= 0) { hudT = 0.3; hud(); } };
  ch.timeK = () => (st.ph === 'line' ? Math.max(0, 1 - st.served / CUT) : 1);
  ch.cine = () => { const K0 = st.cineK;
    if (K0 === 'intro') { const p = add2(start, qDir, 5.5, side, 2.4), l = add2(start, qDir, -2.5, side, 0.6); return { pos: [p[0], H(p[0], p[1]) + 2.6, p[1]], look: [l[0], H(l[0], l[1]) + 1.2, l[1]], fov: 46 }; }
    if (K0 === 'fuss' || K0 === 'word' || K0 === 'push') { const s = slotP(), p = add2(s, qDir, 4.2, side, -2.6), l = add2(table, side, -0.6, qDir, 0.8); return { pos: [p[0], H(p[0], p[1]) + 3.2, p[1]], look: [l[0], H(l[0], l[1]) + 1.5, l[1]], fov: 46 }; }
    if (K0 === 'eat') { const p = add2(famSpot, side, 0.6, qDir, -3.3), lk = add2(famSpot, side, 0.2, qDir, 0.4); return { pos: [p[0], H(p[0], p[1]) + 2.5, p[1]], look: [lk[0], H(lk[0], lk[1]) + 0.4, lk[1]], fov: 44 }; }
    return null; };
  ch.tags = (put) => { const ph = st.ph, y = (p, h) => H(p[0], p[1]) + h;
    if (['line', 'serve'].includes(ph)) put(table[0], y(table, 2.6), table[1], ph === 'line' ? `🍚 배급 ${st.served}/${CUT}` : KD === 'open' ? '🥣 죽 한 그릇' : '🍚 밥 한 그릇', 'good');
    if (st.bro === 'off' && ['line', 'serve', 'home'].includes(ph)) put(bro.x, y([bro.x, bro.z], 2.0), bro.z, `🧒 순돌이!<small>${st.spot ? st.spot.name : ''}</small>`, 'hot');
    else if ((ph === 'line' || ph === 'serve') && away()) { const q = slotP(); put(q[0], y(q, 2.4), q[1], `🍚 내 자리<small>${Math.ceil(Math.max(0, grace() - st.awayT))}초</small>`, 'hot'); }
    if (ph === 'fuss' && canopy.visible) put(canP[0], y(canP, 5), canP[1], '☂ 임금님이 오셨다는데…');
    if (ph === 'fuss' && !canopy.visible) put(doli.x, y([doli.x, doli.z], 1.8), doli.z, '⚠ 돌이', 'hot');
    if ((ph === 'home' && st.bro !== 'off') || ph === 'carry') put(famSpot[0], y(famSpot, 2.4), famSpot[1], '🏠 어머니 · 할머니');
    if (ph === 'home' && !st.bundle && dd(me2(), oldP) < 30) put(oldP[0], y(oldP, 1.6), oldP[1], '🧺 보따리');
    if (ph === 'serve' && KD === 'open' && !st.water && dd(me2(), st.bucket ? potPad : wellP) < 40 && st.slot > 2 && st.bro !== 'off') put(...(st.bucket ? [potP[0], y(potP, 2.4), potP[1], '🪣 죽 솥'] : [wellP[0], y(wellP, 2.2), wellP[1], '🪣 우물']));
    if (st.carry && ph === 'carry') put(S.px, y(me2(), 2.1), S.pz, st.got === 'half' ? '🥣 반 그릇' : st.got === 'rice' ? '🍚 따뜻한 밥' : '🥣 따뜻한 죽', 'good'); };
  ch.mini = (g, k, X, Z) => { const dot = (p, col, r = 5) => { g.fillStyle = col; g.beginPath(); g.arc(X(p[0]), Z(p[1]), r, 0, 6.28); g.fill(); };
    dot(table, '#8a6440', 4); if (st.ph === 'line' || st.ph === 'serve') dot(slotP(), '#e8a020'); if (st.bro === 'off') dot(broAt(), '#3a8ad0'); if (['home', 'carry'].includes(st.ph)) dot(famSpot, '#e8a020'); };
  /* 채우기 3: 솥이 바닥나 간다(보이기만 하는 시계 — 놓쳐도 잃는 것은 이 판의 원래 흐름대로) */
  c.clock({ id: 'pot', show: true, total: CUT * ADV, left: () => (st.ph === 'line' ? Math.max(0.01, (CUT - st.served) * ADV - (st.advT || 0)) : null), label: '🍲 솥이 바닥나기까지', who: '배급 군사', hurry: '솥이 바닥을 보인다!' });
  ch.bot = { end: () => qSlot(13), slot: () => slotP(), bro: () => broAt(), broOff: () => st.bro === 'off', fam: () => famSpot, old: () => oldP, well: () => wellP, pot: () => potPad, away: () => away(), slotN: () => st.slot };

  /* ───── 끝 ───── */
  function finish() {
    if (st.done) return; st.done = true; st.ph = 'end'; S.frozen = false; S.tension = 0; gauge(false);
    S.tags.f19 = { slot: st.fussSlot == null ? st.slot : st.fussSlot, lost: st.lost, broFetch: st.broFetch, momFetch: st.momFetch, got: st.got, water: st.water, bundle: st.bundle ? 1 : 0, help: st.help };
    const kTxt = { guard: '곳간 지키는 군사 편 — 「한 줌도 못 내준다」', folk: '굶는 백성 편 — 아이를 풀어 주고 밥 한 그릇씩', open: '곳간을 조금 열어 죽을 쑤었다' }[KD];
    const gotTxt = { none: '줄이 밀려나 빈손 — 어머니가 누룽지를 나눠 주었다', rice: '밥 한 그릇을 받아 넷이 나눠 먹었다', porridge: '죽 한 그릇을 받아 넷이 나눠 먹었다', half: '자리를 잃어 마지막 국자 — 반 그릇을 넷이 나눴다' }[st.got || 'none'];
    const keep = st.lost === 0, bro0 = st.momFetch === 0;
    const mTxt = `${gotTxt}${keep ? '' : ` · 줄에서 ${st.lost}칸 밀렸다`}${bro0 ? '' : ' · 순돌이를 어머니가 찾아왔다'}`;
    S.tags.kline = { ...(S.tags.kline || {}), f19: [kTxt, mTxt] };
    S.tags.diary = { ...(S.tags.diary || {}), f19: `열아흐레째 — 곳간 앞 배급 줄에 섰다. 앞에서 돌이가 쌀을 쥐어 다툼이 났다. ${({ guard: '임금님은 곳간 군사 편을 들었다', folk: '임금님은 백성 편을 들었다', open: '임금님이 곳간을 조금 열었다' })[KD]}. ${gotTxt}.` };
    const head = st.got === 'none' ? '오늘은 빈손 — 누룽지 반쪽' : st.got === 'half' ? '마지막 국자 — 반 그릇' : keep && bro0 ? (KD === 'open' ? '자리를 지켜 죽 한 그릇' : '밥 한 그릇 — 넷이 나눴다') : '그래도 한 그릇을 받았다';
    const W = { snow: '눈사람', yeot: '엿장수', smell: '밥 냄새' };
    endChapter({ head, v0, t0,
      marks: [{ t: keep ? '자리를 지켰다' : `밀린 칸 ${st.lost}`, ok: keep }, { t: `순돌이 손을 잡아 온 번 ${st.broFetch}/${st.wander}`, ok: bro0 && st.broFetch >= st.wander }, { t: st.got === 'none' ? '빈손' : st.got === 'half' ? '반 그릇' : st.got === 'rice' ? '밥 한 그릇' : '죽 한 그릇', ok: st.got === 'rice' || st.got === 'porridge' }, ...(st.water ? [{ t: '죽 솥에 물 한 동이', ok: true }] : []), ...(st.bundle ? [{ t: '할아버지 보따리', ok: true }] : [])],
      lines: ['군관 — 「명령이 내려왔다. 곳간 앞에서 배급을 나눈다. 줄을 서라.」', `줄은 한 칸씩 움직였다. 순돌이는 ${st.wander}번 줄 밖으로 나갔다(${['snow', 'yeot', 'smell'].slice(0, st.wander).map((k) => W[k]).join(' · ')}). ${bro0 ? '분이가 가서 손을 잡아 데려왔다.' : '한 번은 어머니가 찾아왔다.'}${keep ? ' 자리는 지켰다.' : ` 자리를 비운 사이 ${st.lost}칸 밀렸다.`}`,
        '「오늘은 여기까지」 — 앞에서 돌이가 쌀을 한 줌 쥐었다. 군사가 붙잡고, 다툼이 났다. 「임금님이 오셨다」는데 사람들 머리에 가려 붉은 양산만 보였다.',
        `군관이 임금님 말씀을 전했다 — ${({ guard: '곳간 쌀은 한 줌도 못 내준다. 줄은 밀려났다', folk: '아이를 풀어 주고 줄 선 사람마다 밥 한 그릇. 곳간 군사들 눈길이 차가웠다', open: '곳간을 조금 열어 죽을 쑨다. 줄 선 사람마다 한 그릇' })[KD]}.`, `${gotTxt}.${st.water ? ' 우물물 한 동이를 죽 솥에 날랐다.' : ''}${st.bundle ? ' 떨어진 할아버지 보따리를 주워 드렸다.' : ''}`],
      quotes: [['어머니', st.got === 'none' ? '배는 고파도, 우리 넷이 같이 있으면 된다.' : '분이가 자리를 잘 지켰다.'], ['순돌이', st.got === 'none' ? '누나, 누룽지 맛있다.' : '내일도 줄 서?'], ['할머니', KD === 'guard' ? '곳간 쌀도 다 군사들 먹일 쌀이겠지…' : '임금님이 우리 쪽을 봐 주셨구나.'], ['돌이', KD === 'guard' ? '…동생아, 미안해.' : '동생이 죽을 먹었어요!']],
      pass: [`🏠 식구 — 어머니 ${Math.round((S.v.fam || {}).mom || 0)} · 순돌이 ${Math.round((S.v.fam || {}).bro || 0)} · 할머니 ${Math.round((S.v.fam || {}).halmi || 0)}`, `🤲 일손 ${Math.round(S.v.hands || 0)}`, '⏩ 서른닷새째 — 쌀이 바닥나 간다'],
      hist: '<b>진짜 역사는</b> — 포위가 길어지자 성안에서는 하루하루 먹을 것이 줄고, 추위와 배고픔으로 사람들이 지쳐 갔다(사회 5-2 지도서: 「추위와 배고픔 등으로 전쟁 상황이 더욱 어려워지자」).<br><small>분이네 · 곳간 앞 배급 줄 · 돌이와 앓는 동생 · 사람들 머리 위로 보인 붉은 양산 · 눈사람과 엿장수 · 누룽지와 죽은 놀이로 꾸민 것이다. 임금의 명령은 ' + (S.tags.base === 'mine' ? '내가 한 임금 판' : '「역사대로」 길(놀이에서 짠 길)') + '을 따랐다.</small>' });
  }
  ch.dispose = () => { gauge(false); S.frozen = false; S.tension = 0; me.remove(handG); for (const q of puffs) scene.remove(q.sp); puffs.length = 0; };
  return ch;
}
