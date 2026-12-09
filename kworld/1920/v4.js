/* 4막 · 마을 사람 「주먹밥」 (1920년 가을 · 어랑촌의 한낮 · 마을 마당 → 동쪽 능선 아래) — 설계 「큰판셋 v1」 B-3 자리 셋 · 안내 b6_brief.md
   「나」는 상촌에서 자란 열다섯 살. 어머니 · 동생 복남이와 어랑촌 외갓집 가을걷이를 거들러 와 있다. 싸움터에는 못 들어간다 — 싸움은 능선 너머 소리와 연기로만.
   놀이에서는 봉오동 골짜기 중촌의 집들을 「어랑촌」으로 쓴다(지도 하나). 동쪽 비탈 위 능선에 우리 편 줄이 아침부터 버티고 있다.
   차례: 마당에서 아주머니들과 주먹밥 뭉치기(손 놀이: 소금물 그릇에 손 적시기 → 함지박에서 꼭꼭 세 번 — 마른 손이면 밥이 부서진다)
        → 광주리 이기(열둘이 넘으면 언제든 — 더 채울까, 지금 오를까) → 갈림길: 비탈 지름길(짧고 가파름 · 뛰면 주먹밥이 굴러떨어짐) / 소 길(길고 완만 · 뛰어도 됨 · 👣 길이 훤히 남음)
        → 능선 아래 바위에서 솥단지에게 광주리 건네기 → 능선을 올려다본다(제때면 줄이 버티고, 늦으면 줄이 북쪽 봉우리로 물러난다 — 다 함께, 다친 사람 없이).
   골라서: 우물에서 물 한 동이(🍚 −3) · 가마솥 불 줄이기(안 하면 한낮 연기 👣 +3) · 복남이에게 주먹밥 하나(🏘 +1).
   가만히 있어도 끝난다: 아주머니들이 뭉치고, 어머니가 거들고(🏘 −1), 늦게 외숙모가 광주리를 이고 오른다(🏘 −2 · 늦는다). 나는 뒤따라 오르기만.
   맞물림(B-4): 주먹밥은 능선을 버티게 하지만, 한낮 가마솥 연기 · 능선까지 훤히 난 길은 「마을이 밥을 날랐다」는 흔적이 된다.
   넘기는 값: S.tags.v4 { head, ok, made, delivered, mine, broke, spilled, route, routeName, late, carrier, water, pot, bok, arriveT }.
   이름 · 길 · 숫자는 놀이로 꾸민 것. 한 줄 가운데 슬래시 두 개 주석 금지. */
import { clamp, dist } from '../scene/kit.js';
import { model, tubRig } from './art1920.js?v=1';

export const START = [191, 379], TUB = [197, 385], SALT = [193.8, 382.6], BASKET = [200.6, 387.4], POT = [203.6, 380.6], WELL = [185.5, 399], FORK = [214, 386], DROP = [256, 380];
export const ROUTE = {
  A: { name: '비탈 지름길', pts: [[214, 386], [226, 385], [238, 383], [248, 381], [256, 380]] },
  B: { name: '소 길', pts: [[214, 386], [224.5, 403], [235, 387], [245.5, 403], [255, 389], [256, 380]] } };
const FULL = 24, HALF = 12, HOLD = 150, AUNT_GO = 100, CREST = 259.6, BACK = [284, 347];
const P0 = [[197, 385], [206, 386], [214, 386]];

export default function v4(c) {
  const { S, say, band, pad, pads, ppl, choose, card, SFX, H, THREE, scene, army } = c;
  const st = { ph: 'yard', t: 0, b0: null, t0: null, made: 0, mine: 0, women: 0, broke: 0, wet: false, heat: 0, wT: 0, momHelp: false, lifted: false, carrier: null, route: null, path: null, meS: 0, shake: 0, spilled: 0, carryN: 0, delivered: false, arriveT: 0,
    water: false, waterHave: false, potDown: false, bok: null, R: 100, held: null, pulled: false, pullT: 0, endT: 0, done: false, boomT: 2, booms: 0, lastBoom: -9, prevH: 0, prevP: null, auntS: 0, crestT: 0, tipT: 0 };
  const P = {}, $ = (id) => document.getElementById(id);
  const ch = {
    id: 'v4', title: '주먹밥', when: '1920년 가을 · 어랑촌의 한낮', place: '어랑촌 · 능선 아래', len: HOLD, region: [168, 330, 300, 430], miniR: [166, 334, 300, 428], zones: ['jung'], yaw: -Math.PI / 2,
    goal: '능선이 배고프다 — 주먹밥을 뭉쳐 광주리에, 늦기 전에 능선 아래까지', idle: '능선 너머에서 소리가 난다',
    sameLine: '🍂 그 엿새가 지나간다 — 청산리 일대에서 연합 부대가 이겼다는 소식이 마을까지 온다',
    get st() { return st; }, P, ROUTE,
    start() {
      st.b0 = { ...S.band }; st.t0 = { ...S.tags };
      S.px = START[0]; S.pz = START[1]; S.pdir2 = Math.PI / 2; S.said.steep = 1;
      c.setLight({ sun: [0xfff0d6, 2.5], hemi: [0xf4eee0, 1.25, 0x7a6a48], fog: [0xe4dccb, 150, 640], sky: [0x6aa0d8, 0xeee6d6, 0xfff0c8, [-0.3, 0.75, 0.3], 0.35], clouds: [0xffffff, 0.8], exp: 1.08 });
      ch.sunOff = [-30, 90, 50];
      ch.dressYard(); ch.dressSlope(); ch.ridge(); ch.clearTrees();
      /* 마당 사람들: 외숙모 · 어랑촌 아주머니(함지박 둘레에 앉아 뭉친다) · 어머니 · 복남이 */
      P.aunt = ppl.cast('vilw', TUB[0] + 1.3, TUB[1] - 1.5, -Math.PI * 0.75, { name: '외숙모', role: '어랑촌 · 어머니의 올케', speed: 2.4, shirt: 0xf2e6d2 }); P.aunt.quiet = true; P.aunt.pose = 'bent';
      P.ajum = ppl.cast('vilw', TUB[0] + 1.6, TUB[1] + 1.0, -Math.PI * 0.4, { name: '어랑촌 아주머니', role: '어랑촌 사람' }); P.ajum.quiet = true; P.ajum.pose = 'bent'; for (const q of [P.aunt, P.ajum]) q.ry = Math.atan2(TUB[0] - q.x, TUB[1] - q.z);
      P.mom = ppl.cast('vilw', POT[0] + 1.4, POT[1] - 0.6, -Math.PI / 2, { name: '어머니', role: '나의 어머니', shirt: 0xf0e6d0, speed: 2.6 }); P.mom.quiet = true;
      P.bok = ppl.cast('kid', TUB[0] - 1.6, TUB[1] + 2.2, Math.PI * 0.8, { name: '복남이', role: '내 동생', small: 0.6, speed: 3.6 }); P.bok.quiet = true;
      P.old = ppl.cast('kim', 177, 372, Math.PI / 2, { name: '어랑촌 할아버지', role: '어랑촌 사람' }); P.old.quiet = true; P.old.pose = 'kneel';
      /* 능선 아래 바위: 솥단지가 기다린다 */
      P.sot = ppl.cast('sot', DROP[0] + 2.2, DROP[1] - 1.2, -Math.PI / 2, { speed: 2.6 }); P.sot.quiet = true; P.sot.pose = 'kneel';
      pad('salt', SALT[0], SALT[1], 0x8ad0ff, 1.5); pad('tub', TUB[0] - 1.2, TUB[1] - 0.6, 0xffcf4d, 1.5); pad('basket', BASKET[0] + 0.4, BASKET[1] + 1.4, 0x7ad07a, 1.6); pad('pot', POT[0] - 1.6, POT[1] - 0.6, 0x8ad0ff, 1.5); pad('well', WELL[0] + 1.6, WELL[1], 0x8ad0ff, 1.6);
      pad('fork', FORK[0], FORK[1], 0x8ad0ff, 2.4); pad('drop', DROP[0] - 1.2, DROP[1], 0xffcf4d, 2.0);
      c.later(4.8, () => ppl.talk(P.aunt, '능선에서 아침부터 버틴단다. 한낮인데 아무도 밥 한술 못 떴대.', 4.2));
      c.later(9.4, () => ppl.talk(P.mom, '우리도 거들자. 상촌에서 하던 대로.', 3));
      c.later(12.6, () => say('손에 소금물(파란 고리)을 묻히고 → 함지박(노란 고리)에서 꼭꼭. 마른 손이면 밥이 붙어 부서진다', 'tip', 5));
      c.later(18.4, () => say('능선 너머 소리는 멀리서만 — 마을 사람 자리는 싸움터에 들어가지 않는다', 'far', 3.6));
    },
    /* ───── 마당 꾸미기: 함지박 · 소금물 그릇 · 광주리(뭉친 주먹밥이 하나씩 쌓인다) · 가마솥 · 우물 ───── */
    dressYard() {
      const wood = new THREE.MeshStandardMaterial({ color: 0x9a6a3a, roughness: 0.85 }), rice = new THREE.MeshStandardMaterial({ color: 0xfbf8ee, roughness: 0.7 }), straw = new THREE.MeshStandardMaterial({ color: 0xc8a660, roughness: 0.9, side: THREE.DoubleSide });
      if (c.ART.ga_mat) c.putArt('ga_mat', TUB[0] + 0.4, TUB[1], 0.2, 1.2);
      const tg = tubRig(), tub = tg ? tg.tub : new THREE.Group(); if (tg) st.tubRice = tg.rice; else { const tb = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.8, 0.4, 22), wood); tb.position.y = 0.2; tub.add(tb); const tr = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.05, 22), rice); tr.position.y = 0.39; tub.add(tr); st.tubRice = tr; }
      tub.position.set(TUB[0], H(TUB[0], TUB[1]) + 0.05, TUB[1]); scene.add(tub);
      const salt = new THREE.Group(), sbm = model('y_salt_bowl'); if (sbm) salt.add(sbm); else { const sb = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.34, 0.26, 14), new THREE.MeshStandardMaterial({ color: 0x8a8c90, roughness: 0.6 })); sb.position.y = 0.13; salt.add(sb); const sw = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.02, 14), new THREE.MeshStandardMaterial({ color: 0x7ab8e8, roughness: 0.15 })); sw.position.y = 0.25; salt.add(sw); }
      salt.position.set(SALT[0] + 0.7, H(SALT[0], SALT[1]) + 0.05, SALT[1] + 0.5); scene.add(salt);
      /* 광주리: 짚 둥치 + 주먹밥 스물넷(보이는 수 = 뭉친 수) */
      const bk = new THREE.Group(), bkm = model('y_basket_wide'); if (bkm) bk.add(bkm); else { const side = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.38, 0.3, 18, 1, true), straw); side.position.y = 0.15; bk.add(side); const bot = new THREE.Mesh(new THREE.CircleGeometry(0.38, 18), straw); bot.rotation.x = -Math.PI / 2; bot.position.y = 0.02; bk.add(bot); }
      st.balls = []; const bg = new THREE.SphereGeometry(0.1, 10, 8);
      for (let i = 0; i < FULL; i++) { const lay = Math.floor(i / 8), j = i % 8, r = lay === 2 ? (j < 4 ? 0.13 : 0.05) : j < 6 ? 0.26 : 0.1, a = (j / (j < 6 ? 6 : 2)) * Math.PI * 2 + lay * 0.5; const rb = model('y_riceball'), b = rb || new THREE.Mesh(bg, rice); if (!rb) b.scale.y = 0.82; b.position.set(Math.cos(a) * r, 0.1 + lay * 0.12, Math.sin(a) * r); b.visible = false; b.castShadow = true; bk.add(b); st.balls.push(b); }
      bk.position.set(BASKET[0], H(BASKET[0], BASKET[1]) + 0.03, BASKET[1]); bk.scale.setScalar(1.6); scene.add(bk); st.basket = bk;
      const pot = c.firstArt('gamasot', 'cs_tripod_pot', 'pot_plain'); if (c.ART[pot]) c.putArt(pot, POT[0], POT[1], 0, 1.1);
      if (c.ART.firewood) c.putArt('firewood', POT[0] + 0.2, POT[1] + 1.4, 0.6, 0.9);
      st.potSmoke = c.smokeColumn(scene, POT[0], POT[1], { h: 34, col: 0xd8d4cc, n: 12, w: 2.6 });
      const wl = c.firstArt('bo_well', 'cs_well'); if (c.ART[wl]) c.putArt(wl, WELL[0], WELL[1], 0.3, 1);
      if (c.ART.jangdok) c.putArt('jangdok', POT[0] + 2.4, POT[1] - 2.2, 0, 1);
      if (c.ART.soban) c.putArt('soban', TUB[0] - 0.4, TUB[1] + 1.6, 0.4, 1);
      /* 물동이(우물에서 들면 내 손에) */
      const jm = model('y_water_jar'), jar = jm || new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshStandardMaterial({ color: 0x8a5a3a, roughness: 0.6 })); if (!jm) jar.scale.y = 1.15; jar.visible = false; scene.add(jar); st.jar = jar;
    },
    /* 비탈: 소 길은 훤히 난 흙길(띠) · 비탈 지름길은 소나무와 바위 사이 */
    dressSlope() {
      const mk = (pts, w, col, op) => { const p = c.path(pts), n = Math.ceil(p.L / 1.2) + 1, pos = new Float32Array(n * 6), idx = [];
        for (let i = 0; i < n; i++) { const s = (i / (n - 1)) * p.L, [x, z, a] = p.at(s), ox = Math.cos(a) * w, oz = -Math.sin(a) * w; pos.set([x - ox, H(x - ox, z - oz) + 0.09, z - oz, x + ox, H(x + ox, z + oz) + 0.09, z + oz], i * 6); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
        const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: col, roughness: 1, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })); m.receiveShadow = true; scene.add(m); return m; };
      mk([...P0, ...ROUTE.B.pts.slice(1)], 1.0, 0xb89a6a, 0.85); mk(ROUTE.A.pts, 0.5, 0x9a8a62, 0.45);
      const pine = c.firstArt('bo_pine', 'pine_a', 'pine_b'), rock = c.firstArt('bo_rock_a', 'rock_a', 'rock_b');
      for (const [x, z, k] of [[224, 379, 0], [234, 376.5, 0], [231, 380.6, 2], [242, 384.6, 2], [229, 387.4, 2], [250, 384.4, 2]]) { const n = k === 2 ? rock : pine; if (c.ART[n]) c.putArt(n, x, z, x * 0.7, k === 2 ? 0.8 : 0.6); }
      const big = c.firstArt('bo_rock_c', 'rock_big', 'cs_boulder'); if (c.ART[big]) c.putArt(big, DROP[0] + 1.2, DROP[1] + 3.4, 0.4, 1.2);
    },
    /* 능선 위 우리 편 줄(무릎 꿇고 동쪽을 본다) — 멀리 점으로 보인다 · 능선 너머 연기 */
    ridge() { st.line = [];
      for (let i = 0; i < 12; i++) { const z = 360 + i * 3.6 + ((i * 7) % 3) * 0.4, x = 262.6 + ((i * 5) % 3) * 0.5; st.line.push({ u: army.iaK[i % 3].add({ x, z, ry: Math.PI / 2 }), x, z, k: i % 3, w: null }); }
      st.smokes = [[318, 366, 54], [334, 388, 46], [312, 404, 60], [340, 358, 40]].map(([x, z, h]) => c.smokeColumn(scene, x, z, { h, col: 0x7a746c, n: 12, w: 5 })); },
    /* 길 위의 나무는 비운다(사람과 길이 보이게) */
    clearTrees() { const F = c.forest; st.hidT = []; if (!F || !F.tiles) return; const segs = [];
      for (const pts of [P0, ROUTE.A.pts, ROUTE.B.pts]) for (let i = 0; i < pts.length - 1; i++) segs.push([pts[i], pts[i + 1]]);
      const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1); return dist(x, z, a[0] + dx * t, a[1] + dz * t); };
      const near = (x, z) => segs.some(([a, b]) => segD(x, z, a, b) < 5) || dist(x, z, DROP[0], DROP[1]) < 9 || dist(x, z, TUB[0], TUB[1]) < 12;
      for (const T of F.tiles.values()) { if (!T.tree || !T.tree.length) continue;
        T.tree.forEach((e, i) => { const t = e[1]; if (!near(t[0], t[2])) return; const L = [[T.mTree, i], [T.mMid, T.mid ? T.mid.findIndex((q) => q[1] === t) : -1], [T.mFar, T.far ? T.far.findIndex((q) => q[1][0] === t[0] && q[1][2] === t[2]) : -1]];
          for (const [m, j] of L) if (m && j >= 0 && m.setVisibleAt) { try { m.setVisibleAt(j, false); st.hidT.push([m, j]); } catch (er) { /* 그대로 */ } } }); } },
    timeK() { return st.held != null ? (st.held ? 1 : 0) : clamp(st.R / 100, 0, 1); },
    /* 채우기 3: 능선 줄이 버티는 마감 — 광주리를 이고 오를 때 소리가 커지고, 늦으면 줄이 물러난다(다 함께, 무사히) */
    clock() { if (st.held != null || st.pulled) return null; return { id: 'v4hold', what: st.lifted ? '광주리를 이고 — 능선 줄이 버티는 동안 바위까지' : '능선 줄이 버티는 동안 주먹밥을', left: HOLD * st.R / 100, total: HOLD, loss: '능선 줄이 북쪽 봉우리로 물러난다(다 함께, 무사히) — 주먹밥은 물러난 자리에서', who: '솥단지', hurry: '어서! 능선이 지쳐 간다!', noIntro: !st.lifted && st.t < 2 }; },
    count() { return Math.min(FULL, st.made); },
    showBalls() { const n = st.lifted ? st.carryN : ch.count(); st.balls.forEach((b, i) => { b.visible = i < n; }); if (st.tubRice) st.tubRice.scale.setScalar(clamp(1 - ch.count() / (FULL + 6), 0.25, 1)); },
    update(dt) {
      st.t += dt; const t = st.t;
      for (const s of st.smokes) s.update(dt); if (st.potSmoke) st.potSmoke.update(dt);
      ch.far(dt);
      /* 능선 힘: 한낮이 기울수록 줄어든다(주먹밥이 닿으면 다시 찬다) */
      if (st.held == null) { st.R = clamp(100 * (1 - t / HOLD), 0, 100); if (st.R <= 0 && !st.pulled) ch.pullBack(); }
      if (st.pulled) ch.pullAnim(dt);
      if (st.ph === 'yard') ch.yard(dt);
      if (st.lifted && !st.delivered) ch.carry(dt);
      if (st.ph === 'end') { st.endT += dt; if (st.endT > 8.5 && !st.done) ch.finish(); }
      /* 고리 */
      const show = (k, v) => { if (pads[k]) pads[k].m.visible = !!v; };
      const yard = st.ph === 'yard' && !st.lifted;
      show('salt', yard && st.made < FULL && (!st.wet || st.heat >= 3)); show('tub', yard && st.made < FULL && st.wet && st.heat < 3); show('basket', yard && st.made >= HALF);
      show('pot', yard && !st.potDown); show('well', yard && !st.waterHave && !st.water);
      show('fork', st.lifted && st.carrier === 'me' && !st.route); show('drop', st.lifted && st.carrier === 'me' && !st.delivered && !!st.route);
      ch.showBalls(); ch.spot();
      if (st.jar) { st.jar.visible = st.waterHave; if (st.waterHave) st.jar.position.set(S.px + Math.cos(S.pdir2 || 0) * 0.45, H(S.px, S.pz) + 0.95, S.pz - Math.sin(S.pdir2 || 0) * 0.45); }
      S.tension = st.held == null && !st.pulled ? clamp((60 - st.R) / 120, 0, 0.45) : 0;
      if (st.held == null && st.R < 40) say('능선 줄이 지쳐 간다 — 해가 기운다!', 'r40', 3.2);
      if (st.held == null && st.R < 18) say('능선이 더는 못 버틸 것 같다 — 어서!', 'r18', 3.2);
    },
    /* 멀리서 나는 소리(능선 너머) — 화면에는 연기뿐 */
    far(dt) { st.boomT -= dt; if (st.boomT > 0 || st.ph === 'end' && st.endT > 6) return; const up = st.held == null && !st.pulled ? clamp(1 - st.R / 100, 0, 1) : 0; st.boomT = (2.6 + Math.random() * 3.6) * (1 - up * 0.55); st.booms++; st.lastBoom = st.t; SFX.far(); if (Math.random() < 0.45 + up * 0.3) SFX.volley(0.05 + up * 0.08); },   /* 채우기 3: 능선이 지칠수록 소리가 잦아지고 커진다 */
    /* ───── 마당: 손 놀이 · 아주머니들 · 도움 ───── */
    yard(dt) { const t = st.t;
      /* 아주머니들은 쉬지 않고 뭉친다(둘이서 5초에 하나) · 어머니가 거들면 더 빨리 */
      if (!st.lifted && st.made < FULL) { st.wT += dt; const per = st.momHelp ? 2.6 : 5; if (st.wT >= per) { st.wT = 0; st.made++; st.women++; if (st.made === HALF) ch.halfSay(); if (st.made >= FULL) ch.fullSay(); } }
      if (!st.momHelp && t > 40 && st.mine < 3) { st.momHelp = true; band('village', -1, '어머니가 내 몫까지 뭉쳤다'); ppl.talk(P.mom, '어디 보자, 이리 비켜라. 엄마가 하마.', 3); P.mom.tx = TUB[0] - 1.4; P.mom.tz = TUB[1] + 0.8; c.later(3, () => { P.mom.pose = 'bent'; P.mom.ry = Math.atan2(TUB[0] - P.mom.x, TUB[1] - P.mom.z); }); }
      if (t > 22 && st.mine === 0 && st.tipT === 0) { st.tipT = 1; ppl.talk(P.aunt, '얘야, 이리 와 앉아라. 손에 소금물부터 묻히고.', 3.4); }
      /* 복남이: 함지박 곁을 맴돌다, 아무도 안 주면 하나 집어 먹는다 */
      if (!st.bok && t > 34 && st.made > 0) { st.bok = 'snatch'; st.made--; ppl.talk(P.bok, '…냠. 맛있다!', 2.4); c.later(1.2, () => ppl.talk(P.mom, '요 녀석! …그래, 너도 배고프지.', 2.8)); }
      if (st.bok === 'given' || st.bok === 'snatch') { P.bok.tx = P.mom.x - 0.9; P.bok.tz = P.mom.z + 1; }
      /* 가만히 있으면 외숙모가 광주리를 인다(늦는다) */
      if (!st.lifted && t > AUNT_GO && st.made >= HALF && !c.choosing()) ch.lift('aunt'); },
    halfSay() { say(`광주리 반이 찼다(${HALF}) — 지금 이고 올라도 된다(초록 고리). 더 채우면 더 많이, 그러나 해가 기운다`, 'half', 5); },
    fullSay() { say('광주리가 가득 찼다! 광주리(초록 고리)를 이고 능선으로', 'full', 3.6); ppl.talk(P.aunt, '다 됐다. 얼른 이고 가거라 — 넘어지지 말고.', 3); },
    dip() { st.wet = true; st.heat = 0; st.dryBroke = false; SFX.rustle(); say('손에 소금물 — 이제 꼭꼭 세 번(노란 고리)', 'dip1', 2.4); },
    roll() { if (st.made >= FULL) return; SFX.rustle();
      if (!st.wet || st.heat >= 3) { st.broke++; st.wet = false; st.dryBroke = true; say(st.heat >= 3 ? '앗, 손이 끈적하다 — 밥이 붙어 부서졌다. 소금물에 다시!' : '앗 뜨거! 마른 손에 밥이 붙어 부서졌다 — 소금물부터', null, 2.6); if (st.broke === 1) ppl.talk(P.aunt, '손에 물을 묻혀야 안 붙는단다.', 2.6); return; }
      st.heat++; st.made++; st.mine++; if (st.heat >= 3) st.wet = false;
      ppl.talk(c.me, ['꼭꼭.', '동글동글.', '하나 더!'][st.mine % 3], 1.0);
      if (st.heat >= 3) say('손이 끈적해졌다 — 다음은 소금물에 먼저(파란 고리)', 'sticky', 2.6);
      if (st.made === HALF) ch.halfSay(); if (st.made >= FULL) ch.fullSay();
      if (st.mine === 10) band('village', 2, '어랑촌 아주머니들과 나란히 뭉쳤다'); },
    giveBok() { st.bok = 'given'; if (st.made > 0) st.made--; band('village', 1, '복남이 몫 하나'); ppl.talk(P.bok, '형아 거 제일 동글다!', 2.6); c.later(2.4, () => ppl.talk(P.mom, '복남이는 엄마 곁에 있자. 형은 능선에 다녀온다.', 3.2)); },
    potDown() { st.potDown = true; SFX.rustle(); if (st.potSmoke) st.potSmoke.on = false; say('가마솥 불을 재로 덮었다 — 한낮 연기가 낮아졌다', null, 2.6); ppl.talk(P.mom, '그래, 연기는 멀리서도 보이지.', 2.4); },
    takeWater() { st.waterHave = true; SFX.rustle(); say('물 한 동이 — 능선에 같이 가져가자', null, 2.4); },
    /* 광주리 이기: by = 'me' | 'aunt' */
    lift(by) { if (st.lifted) return; st.lifted = true; st.ph = 'carry'; st.carrier = by; st.carryN = ch.count(); st.liftN = st.carryN; st.liftT = st.t; c.closeChoice();
      if (!st.potDown) { band('trace', 3, '한낮 가마솥 연기가 높이 올랐다'); if (st.potSmoke) c.later(6, () => { st.potSmoke.on = false; }); }
      const holder = by === 'me' ? c.me : P.aunt.m; holder.add(st.basket); st.basket.position.set(0, 1.74, 0); st.basket.rotation.set(0, 0, 0); st.basket.scale.setScalar(1.0);
      for (const p of [P.aunt, P.ajum]) p.pose = 'stand';
      if (by === 'me') { SFX.page(); say(`광주리를 이었다 — 주먹밥 ${st.carryN}개. 갈림길(파란 고리)까지`, null, 3); ppl.talk(P.aunt, '뛰지 말고, 길 보고 가거라!', 2.8); }
      else { band('village', -2, '외숙모가 대신 광주리를 이고 올랐다'); band('trace', 3, '능선까지 훤히 난 소 길로 밥을 날랐다'); st.route = 'B'; st.path = c.path([...P0, ...ROUTE.B.pts.slice(1)]); st.auntS = 0; P.aunt.speed = 1.7;
        ppl.talk(P.aunt, '아이가 안 오니 내가 가야겠다. 너도 따라오너라!', 3.4); say('외숙모가 광주리를 이고 소 길로 오른다 — 뒤따라 가자', null, 3.4); } },
    /* ───── 비탈: 갈림길 · 흔들림 · 외숙모 ───── */
    carry(dt) {
      if (st.carrier === 'me') {
        if (!st.route && dist(S.px, S.pz, FORK[0], FORK[1]) < 3 && !c.choosing()) ch.fork();
        /* 흔들림: 가파른 데서 뛰면 광주리가 흔들려 주먹밥이 굴러떨어진다 */
        const h = H(S.px, S.pz), p = st.prevP; let g = 0;
        if (p) { const d = dist(S.px, S.pz, p[0], p[1]); if (d > 0.02) g = (h - st.prevH) / d; }
        st.prevP = [S.px, S.pz]; st.prevH = h;
        if (S.running && S.moving && g > 0.62) st.shake = Math.min(100, st.shake + dt * 55); else st.shake = Math.max(0, st.shake - dt * (S.moving ? 18 : 40));
        if (st.shake >= 100 && st.carryN > 0) { st.shake = 30; st.carryN--; st.spilled++; SFX.rustle(); say(`주먹밥 하나가 비탈로 굴러떨어졌다(${st.carryN}개 남음) — 가파른 데서는 걸어서!`, null, 2.6); }
        else if (st.shake > 60) say('광주리가 흔들흔들 — 뛰지 말고 걸어서!', 'shk', 2.6);
        if (st.path) { let best = 1e9, bs = 0; for (const q of st.path.segs) { const dx = q.b[0] - q.a[0], dz = q.b[1] - q.a[1], u = clamp(((S.px - q.a[0]) * dx + (S.pz - q.a[1]) * dz) / (q.l * q.l || 1), 0, 1), x = q.a[0] + dx * u, z = q.a[1] + dz * u, d = dist(S.px, S.pz, x, z); if (d < best) { best = d; bs = q.s0 + q.l * u; } } if (best < 12) st.meS = Math.max(st.meS, bs); }
      } else {
        /* 외숙모가 소 길로 오른다(천천히) */
        const a = P.aunt; st.auntS = Math.min(st.path.L, st.auntS + 1.6 * dt); const [x, z] = st.path.at(Math.min(st.path.L, st.auntS + 1.2)); a.tx = x; a.tz = z; a.speed = 2.2;
        if (st.auntS >= st.path.L - 0.3 && dist(a.x, a.z, DROP[0], DROP[1]) < 2.2) ch.deliver('aunt');
      } },
    fork() { const n = st.carryN;
      choose('갈림길 — 어느 길로 오를까?', [
        { ic: '🌲', t: ROUTE.A.name, s: '소나무와 바위 사이로 곧장 — 짧고 가파르다', gain: '빨리 닿는다 · 길이 숲에 가린다', loss: '가파른 데서 뛰면 주먹밥이 굴러떨어진다', fn: () => ch.take('A') },
        { ic: '🐂', t: ROUTE.B.name, s: '지그재그로 빙 돌아 — 길고 완만하다', gain: '뛰어도 광주리가 덜 흔들린다', loss: '👣 흔적 +3 — 능선까지 훤히 난 길', fn: () => ch.take('B') }], `광주리에 주먹밥 ${n}개 — 능선 줄은 아직 배고프다`); },
    take(k) { st.route = k; st.path = c.path(ROUTE[k].pts); st.meS = 0;
      if (k === 'B') { band('trace', 3, '능선까지 훤히 난 소 길로 밥을 날랐다'); say('소 길 — 지그재그로. 완만해서 뛰어도 된다', null, 3); }
      else say('비탈 지름길 — 가파르다. 걸어서, 광주리를 꼭 잡고', null, 3); },
    /* 능선 아래 바위에서 건네기 */
    deliver(by) { if (st.delivered) return; st.delivered = true; st.arriveT = Math.round(st.t); st.held = !st.pulled; st.ph = 'end'; st.endT = 0; c.closeChoice();
      if (st.held) c.clockEnd('v4hold', by === 'me', { k: clamp(st.R / 100, 0, 1), who: '솥단지', line: '왔구나! 아직 버틴다 — 고맙다', warm: '어머니 — 「무릎이 다 젖었구나. 잘했다」', lost: '외숙모가 대신 이고 올랐다', road: '다음엔 내가 먼저 오르자' });
      const n = st.carryN, B = st.held ? 1 : 0.6;
      band('hunger', -Math.round(n * 0.6 * B), st.held ? `주먹밥 ${n}개가 제때 능선에 닿았다` : `주먹밥 ${n}개 — 물러난 자리에서 먹었다`);
      if (st.waterHave) { st.water = true; band('hunger', -3, '물 한 동이도 함께 닿았다'); }
      if (st.spilled >= 2) band('trace', 1, '비탈에 굴러떨어진 주먹밥');
      if (by === 'me') band('village', 2, '마을 아이가 능선 아래까지 밥을 날랐다');
      /* 광주리를 솥단지에게 */
      P.sot.pose = 'stand'; P.sot.m.add(st.basket); st.basket.position.set(0, 1.74, 0); st.basket.scale.setScalar(1.0); P.sot.tx = 262; P.sot.tz = DROP[1] - 2; P.sot.speed = 1.6;
      if (st.jar) st.jar.visible = false; st.waterHave = false;
      const met = S.tags.v2 && S.tags.v2.rice === 'given';
      ppl.talk(P.sot, by === 'aunt' ? '아주머니, 이 비탈을 이고 오셨어요? …고맙습니다.' : met ? '너, 봉오동 그 밤에도 주먹밥을 갖다 준 아이 아니냐! …고맙다.' : '상촌 아이 아니냐! 여기까지 이고 왔구나… 고맙다.', 4);
      c.later(4.2, () => ppl.talk(P.sot, st.held ? '연락원 아이가 「주먹밥이 온다」 하고 먼저 뛰어왔지. 다들 힘이 난다.' : '줄은 저 위 봉우리로 옮겼다. 거기서라도 나눠 먹으마.', 3.8));
      c.later(4.6, () => say('더 올라가면 안 된다 — 솥단지가 손짓한다. 「어서 내려가거라.」', null, 3.4));
      if (st.held) st.R = 100;
      c.later(1.9, () => (st.held ? card('능선이 버틴다', '주먹밥이 줄을 따라 하나씩 건너간다 — 우리 편 줄이 그 자리를 지킨다', 4.4, '⛰ 한낮') : card('뒤늦게 닿았다', '줄은 북쪽 봉우리로 옮겨 갔다 — 솥단지가 바위 밑에서 기다리고 있었다', 4.4, '⛰ 한낮'))); },
    /* 늦으면: 능선 줄이 북쪽 봉우리로 물러난다(다 함께 · 다친 사람 없이) */
    pullBack() { st.pulled = true; st.pullT = 0; c.clockEnd('v4hold', false, { lost: '능선 줄이 북쪽 봉우리로 물러났다 — 다 함께, 무사히', road: '그래도 주먹밥을 — 물러난 자리까지 올라가자' });
      for (const q of st.line) { q.u.on = false; q.w = army.iaS[q.k].add({ x: q.x, z: q.z, ry: 0 }); q.tx = BACK[0] + ((q.k - 1) * 2.2) + (q.z - 380) * 0.08; q.tz = BACK[1] + (q.z - 380) * 0.12; }
      say('능선 줄이 뒤로 물러났다 — 배가 고파 더 버티지 못했다. 그래도 다 함께, 무사히. 주먹밥은 거기서라도 먹게 하자', null, 5.4);
      card('능선 줄이 물러났다', '우리 편이 북쪽 봉우리로 옮겨 간다 — 솥단지는 바위 밑에서 기다린다', 4.4, '⛰ 해가 기운다'); },
    pullAnim(dt) { st.pullT += dt; for (const q of st.line) { const w = q.w; if (!w) continue; const d = dist(w.x, w.z, q.tx, q.tz); if (d > 0.3) { const v = Math.min(d, 2.0 * dt); w.x += (q.tx - w.x) / d * v; w.z += (q.tz - w.z) / d * v; w.ry = Math.atan2(q.tx - w.x, q.tz - w.z); } else w.ry = Math.PI / 2; } },
    /* 능선 위로는 못 간다(싸움터) */
    block(x, z) { if (x > CREST) { if (st.t - st.crestT > 3) { st.crestT = st.t; say('능선 위는 싸움터 — 마을 사람은 여기까지', null, 2.2); } return true; } return false; },
    job() { if (c.choosing() || st.ph !== 'yard') { if (st.lifted && st.carrier === 'me' && !st.delivered && st.route && dist(S.px, S.pz, DROP[0], DROP[1]) < 3) return { key: 'drop', need: 0.9, label: '광주리 내려놓기 — 솥단지에게', fn: () => ch.deliver('me') };
        if (st.lifted && st.carrier === 'aunt' && !st.delivered && dist(S.px, S.pz, P.aunt.x, P.aunt.z) < 2.4) return { key: 'take', need: 0.8, label: '외숙모 광주리 받아 이기', fn: () => ch.takeOver() };
        return null; }
      if (st.lifted) return null;
      const d = (p, r = 2) => dist(S.px, S.pz, p[0], p[1]) < r;
      if (st.made >= HALF && d([BASKET[0] + 0.4, BASKET[1] + 1.4], 1.9)) return { key: 'lift', need: 1.0, label: `광주리 이기 — 지금 오른다(주먹밥 ${ch.count()}개)`, fn: () => ch.lift('me') };
      if (st.made < FULL && d(SALT, 1.7)) return { key: 'dip', need: 0.45, label: '소금물에 손 적시기', fn: () => ch.dip() };
      if (st.made < FULL && d([TUB[0] - 1.2, TUB[1] - 0.6], 1.7)) { const ok = st.wet && st.heat < 3; if (!ok && st.dryBroke) return null; return { key: ok ? 'roll' : 'rollDry', need: ok ? 0.6 : 1.0, label: ok ? `꼭꼭 뭉치기 (${3 - st.heat}번 더)` : '꼭꼭 뭉치기 — 손이 말랐다!', fn: () => ch.roll() }; }
      if (!st.potDown && d([POT[0] - 1.6, POT[1] - 0.6], 1.7)) return { key: 'pot', need: 1.0, label: '가마솥 불 줄이기 — 재를 덮는다', fn: () => ch.potDown() };
      if (!st.waterHave && !st.water && d([WELL[0] + 1.6, WELL[1]], 1.8)) return { key: 'well', need: 1.0, label: '물 한 동이 긷기', fn: () => ch.takeWater() };
      if (!st.bok && dist(S.px, S.pz, P.bok.x, P.bok.z) < 2.2 && st.made > 0) return { key: 'bok', need: 0.8, label: '복남이에게 주먹밥 하나', fn: () => ch.giveBok() };
      return null; },
    takeOver() { st.carrier = 'me'; st.tookOver = true; c.me.add(st.basket); st.basket.position.set(0, 1.74, 0); band('village', 1, '외숙모 광주리를 받아 이었다'); ppl.talk(P.aunt, '그래, 젊은 다리가 낫지. 소 길로 곧장!', 3); P.aunt.speed = 2.4; P.aunt.tx = TUB[0] + 1.3; P.aunt.tz = TUB[1] - 1.5; st.meS = st.auntS; st.prevP = null; },
    /* 물 한 동이는 광주리와 함께 간다 */
    spot() { const el = $('spot'); const on = st.ph !== 'end' && !c.choosing() && S.mode === 'play' && !document.body.classList.contains('cine'); if (!on) { if (el.style.display !== 'none') el.style.display = 'none'; return; }
      el.style.display = 'block'; const wide = innerWidth > 640, bt = wide ? '160px' : 'auto', tp = wide ? '' : '200px'; if (el.style.bottom !== bt) { el.style.bottom = bt; el.style.top = tp; }
      const bar = (v, col, w = 110) => `<span style="display:inline-block;width:${w}px;height:9px;border-radius:5px;background:rgba(0,0,0,.15);vertical-align:middle;overflow:hidden"><i style="display:block;height:100%;width:${clamp(v, 0, 100)}%;background:${col}"></i></span>`;
      const R = Math.round(st.R), rc = R < 25 ? '#c0392b' : R < 50 ? '#d08a2a' : '#4f8a4a';
      let h = st.pulled ? '<b>⛰ 능선 줄이 북쪽 봉우리로 물러났다</b>' : `<b>⛰ 능선 힘 ${bar(R, rc)}</b>`;
      if (!st.lifted) { const dots = st.wet ? '●'.repeat(3 - st.heat) + '○'.repeat(st.heat) : '○○○'; h += `🍙 주먹밥 <span style="font-weight:900">${ch.count()}/${FULL}</span> · 🖐 손 <span style="color:${st.wet && st.heat < 3 ? '#2f6a9a' : '#b03a26'}">${dots}</span>${st.wet && st.heat < 3 ? '' : ' 소금물!'}`; }
      else if (st.carrier === 'me') { const s = Math.round(st.shake); h += `🧺 광주리 ${st.carryN}개 · 흔들림 ${bar(s, s > 60 ? '#c0392b' : '#8a9a5a', 70)}${st.spilled ? ` <small>(${st.spilled}개 굴러감)</small>` : ''}`; }
      else h += `🧺 외숙모가 이고 오른다 — 주먹밥 ${st.carryN}개`;
      if (el._h !== h) { el.innerHTML = h; el._h = h; } },
    tasks() { const L = [], yard = st.ph === 'yard' && !st.lifted;
      L.push({ id: 'roll', req: true, t: '주먹밥 뭉치기', n: () => [ch.count(), FULL], how: () => (st.wet && st.heat < 3 ? '함지박(노란 고리)에 <b>가만히</b> — 꼭꼭, 하나씩' : '소금물 그릇(파란 고리)에 <b>가만히</b> — 손을 적셔야 밥이 안 붙는다'), done: () => st.made >= FULL || st.lifted, at: () => (yard && st.made < FULL ? (st.wet && st.heat < 3 ? [TUB[0] - 1.2, TUB[1] - 0.6] : SALT) : null), tag: () => (st.wet && st.heat < 3 ? '🍙 함지박 — 꼭꼭' : '💧 소금물') });
      L.push({ id: 'lift', req: true, t: '광주리 이기', how: () => (st.made >= FULL ? '광주리(초록 고리)에 <b>가만히</b> — 가득 찼다' : `광주리(초록 고리)에 <b>가만히</b> — 지금 ${ch.count()}개로 오를 수도 있다`), done: () => st.lifted, at: () => (yard && st.made >= HALF ? [BASKET[0] + 0.4, BASKET[1] + 1.4] : null), tag: '🧺 광주리', wait: st.made < HALF });
      L.push({ id: 'climb', req: true, t: st.carrier === 'aunt' ? '외숙모를 따라 능선 아래로' : '광주리 이고 능선 아래까지',
        how: () => (st.carrier === 'aunt' ? '외숙모 곁에 <b>가만히</b> 서면 광주리를 받아 인다' : !st.route ? '갈림길(파란 고리)까지 — 마을 동쪽 비탈 아래' : st.route === 'A' ? '가파르다 — <b>걸어서</b>. 뛰면 주먹밥이 굴러떨어진다' : '소 길 — 지그재그로. 바위(노란 고리)에 <b>가만히</b> 서면 건넨다'),
        done: () => st.delivered, wait: !st.lifted,
        at: () => { if (!st.lifted || st.delivered) return null; if (st.carrier === 'aunt') return [P.aunt.x, P.aunt.z]; if (!st.route) return FORK; if (st.meS > st.path.L - 7) return DROP; const [x, z] = st.path.at(Math.min(st.path.L, st.meS + 7)); return [x, z]; },
        tag: () => (st.carrier === 'aunt' ? '🧺 외숙모' : !st.route ? '🔀 갈림길' : st.meS > st.path.L - 7 ? '🪨 바위 — 솥단지' : '⛰ 능선 아래') });
      L.push({ id: 'watch', req: true, t: '능선을 올려다보기', how: '바위 곁에서 — 능선 줄이 어떻게 되는지', done: () => st.done, wait: true, at: () => null, tag: '⛰ 능선' });
      L.push({ id: 'pot', req: false, t: '가마솥 불 줄이기', how: '가마솥 곁(파란 고리)에 <b>가만히</b> — 한낮 연기는 멀리서도 보인다(안 하면 👣 +3)', done: () => st.potDown, gone: () => st.lifted, at: () => (yard && !st.potDown ? [POT[0] - 1.6, POT[1] - 0.6] : null), tag: '🔥 가마솥' });
      L.push({ id: 'water', req: false, t: '우물에서 물 한 동이', how: '우물 곁(파란 고리)에 <b>가만히</b> — 능선에 함께 가져간다(🍚 −3)', done: () => st.waterHave || st.water, gone: () => st.lifted && !st.waterHave, at: () => (yard && !st.waterHave ? [WELL[0] + 1.6, WELL[1]] : null), tag: '💧 우물' });
      L.push({ id: 'bok', req: false, t: '복남이에게 주먹밥 하나', how: '복남이 곁에 <b>가만히</b> — 하나 쥐여 주면 어머니 곁에 얌전히 앉는다', done: () => st.bok === 'given', gone: () => st.bok === 'snatch' || st.lifted, at: () => (yard && !st.bok && st.made > 0 ? [P.bok.x, P.bok.z] : null), tag: '🧒 복남이' });
      return L; },
    tags(put) {
      const cy = H(264, 378);
      if (!st.pulled) put(264, cy + 7, 378, `⛰ 능선 — 우리 편 줄<small>${st.held ? '버틴다' : '아침부터 굶고 버틴다'}</small>`, st.held ? 'good' : '');
      else put(BACK[0], H(BACK[0], BACK[1]) + 7, BACK[1], '⛰ 북쪽 봉우리로<small>줄이 옮겨 갔다</small>');
      if (st.t - st.lastBoom < 1.6 && st.ph !== 'end') put(326, H(326, 380) + 44, 380, '능선 너머 — 총소리<small>멀리서만 들린다</small>');
      if (st.lifted && !st.delivered && dist(S.px, S.pz, DROP[0], DROP[1]) > 14) put(DROP[0], H(DROP[0], DROP[1]) + 3.4, DROP[1], '🪨 능선 아래 바위<small>솥단지가 기다린다</small>'); },
    mini(g, k, X, Z) {
      for (const r of ['A', 'B']) { g.strokeStyle = st.route === r ? 'rgba(138,208,255,.95)' : 'rgba(138,208,255,.45)'; g.lineWidth = st.route === r ? 2.4 : 1.4; g.setLineDash(st.route === r ? [] : [3, 3]); g.beginPath(); ROUTE[r].pts.forEach((p, j) => (j ? g.lineTo(X(p[0]), Z(p[1])) : g.moveTo(X(p[0]), Z(p[1])))); g.stroke(); }
      g.setLineDash([]); g.strokeStyle = st.pulled ? 'rgba(200,120,80,.6)' : '#7ad07a'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(263), Z(360)); g.lineTo(X(263), Z(400)); g.stroke();
      g.fillStyle = '#ffcf4d'; g.beginPath(); g.arc(X(DROP[0]), Z(DROP[1]), 4, 0, 6.28); g.fill();
      g.fillStyle = '#ffffff'; g.fillRect(X(TUB[0]) - 3, Z(TUB[1]) - 3, 6, 6); },
    camAt() { const py = H(S.px, S.pz), nar = innerWidth < innerHeight ? 1.4 : 1;
      if (st.ph === 'yard' && !st.lifted && dist(S.px, S.pz, TUB[0], TUB[1]) < 15) return { pos: [S.px - 15 * nar, py + 16 * nar, S.pz + 2.5], look: [S.px + 1.5, py + 0.3, S.pz + (nar > 1 ? 1.2 : -0.2)], fov: nar > 1 ? 44 : 30 };
      if (st.ph === 'carry' && !st.delivered && S.px > 206) return { pos: [S.px - 19 * nar, py + 7 * nar, S.pz + 4 * nar], look: [S.px + 8, py + 7, S.pz - 1], fov: 56 };
      return null; },
    cine() { const y = H(262, 378);
      if (st.t < 4.6) return { pos: [210, H(210, 398) + 24, 402], look: [262, y + 1, 376], fov: 42 };
      if (st.pulled && st.pullT < 5 && !st.delivered) { const dy = H(DROP[0], DROP[1]), nar = innerWidth < innerHeight ? 1.5 : 1; return { pos: [DROP[0] - 12 * nar, dy + 9, DROP[1] + 18 * nar], look: [272, y + 2, 364], fov: 52 }; }
      if (st.ph === 'end') { const k = clamp(st.endT / 8, 0, 1), dy = H(DROP[0], DROP[1]); const nar = innerWidth < innerHeight ? 1.5 : 1; return { pos: [DROP[0] - 11 * nar + k * 2, dy + 6 + (1 - k) * 4, DROP[1] + 22 * nar - k * 3], look: [st.held ? 263 : 276, y + 1.5, st.held ? 372 : 356], fov: 50 }; }
      return null; },
    finish() { if (st.done) return; st.done = true; const T = S.tags, B = S.band, n = st.carryN, held = !!st.held;
      const head = held ? (n >= 20 ? `주먹밥 ${n}개가 제때 능선에 — 능선이 버텼다` : `주먹밥 ${n}개를 제때 날랐다 — 능선이 버텼다`) : st.carrier === 'aunt' && !st.tookOver ? '외숙모가 광주리를 이고 갔다 — 능선 줄은 이미 물러난 뒤' : '주먹밥이 늦었다 — 능선 줄이 북쪽 봉우리로 물러났다';
      const rn = st.route ? ROUTE[st.route].name : '';
      T.v4 = { head, ok: held, made: st.liftN != null ? st.liftN : n + st.spilled, delivered: n, mine: st.mine, broke: st.broke, spilled: st.spilled, route: st.route, routeName: rn, late: held ? 0 : 1, carrier: st.carrier, water: st.water ? 1 : 0, pot: st.potDown ? 1 : 0, bok: st.bok, arriveT: st.arriveT };
      c.endChapter({ b0: st.b0, t0: st.t0, head,
        marks: [{ t: `주먹밥 ${n}/${FULL} 능선에`, ok: n >= 20 }, { t: held ? '능선이 버텼다' : '능선 줄이 물러났다', ok: held }, { t: `내 손으로 ${st.mine}개`, ok: st.mine >= 10 }, { t: st.carrier === 'me' ? `${rn}로 내가 이고` : '외숙모가 이고', ok: st.carrier === 'me' }, { t: st.potDown ? '가마솥 연기를 낮췄다' : '한낮 가마솥 연기', ok: st.potDown }],
        lines: [
          `어랑촌 외갓집 마당 — 아주머니들과 함지박 둘레에 앉아 주먹밥을 뭉쳤다. 내 손으로 ${st.mine}개${st.broke ? `(마른 손에 ${st.broke}번 부서졌다)` : ''}, 아주머니들이 ${st.women}개.${st.momHelp ? ' 어머니가 내 몫까지 거들었다.' : ''}`,
          st.carrier === 'me' || st.tookOver ? `광주리에 ${n + st.spilled}개를 이고 ${rn || '비탈'}로 올랐다${st.spilled ? ` — 뛰다가 ${st.spilled}개가 비탈로 굴러떨어졌다` : st.route === 'A' ? ' — 가파른 비탈을 걸어서, 하나도 안 흘렸다' : ''}.${st.route === 'B' ? ' 능선까지 길이 훤히 남았다.' : ''}` : '내가 오지 않자 외숙모가 광주리를 이고 소 길로 올랐다. 나는 그 뒤를 따랐다.',
          held ? '능선 아래 바위에서 솥단지에게 광주리를 건넸다 — 주먹밥이 줄을 따라 하나씩 건너갔고, 우리 편 줄은 그 자리를 지켰다.' : '해가 기울도록 밥이 닿지 않아, 능선 줄은 북쪽 봉우리로 옮겨 갔다 — 다 함께, 무사히. 솥단지가 바위 밑에서 기다렸다가 광주리를 받아 갔다.',
          [st.water ? '물 한 동이도 함께 날랐다.' : '', st.bok === 'given' ? '복남이에게 제일 동그란 주먹밥을 쥐여 주었다.' : st.bok === 'snatch' ? '복남이가 하나를 몰래 집어 먹었다.' : '', st.potDown ? '가마솥 불을 재로 덮어 연기를 낮췄다.' : '한낮 가마솥 연기가 높이 올랐다 — 멀리서도 보였을 것이다.'].filter(Boolean).join(' '),
          '마을 사람 자리에서는 싸움이 보이지 않는다 — 능선 너머 소리와 연기뿐이었다.'],
        pass: [`🍚 배고픔 ${Math.round(B.hunger)} · 🏘 마을 ${Math.round(B.village)} · 👣 흔적 ${Math.round(B.trace)}`, held ? '능선이 버텼다 — 부대가 덜 지친 채 엿새를 넘긴다' : '능선 줄이 물러났다 — 부대가 더 지친 채 엿새를 넘긴다', '5막 「남는 사람」 — 겨울, 밥을 날라 준 마을에 값이 돌아온다'],
        hist: '역사 한 줄: 김좌진 · 홍범도 등이 이끈 독립군 연합 부대가 청산리 일대에서 일본군을 크게 물리쳤다(사회 5-2 지도서 287쪽).<br><small>어랑촌이라는 땅 이름은 이 판 4막 설계를 따른 것이다(교과서에는 「청산리 일대」로만 나온다). 놀이에서는 봉오동 골짜기 중촌의 집들을 어랑촌으로 쓴다. 나 · 어머니 · 복남이 · 외숙모 · 어랑촌 아주머니 · 솥단지와 그의 말 · 주먹밥 스물넷 · 손 놀이 · 두 갈래 길 · 능선 아래 바위 · 「능선 힘」과 물러나기 · 연락원 아이 이야기 · 모든 숫자는 교과서 밖이라 놀이로 꾸민 것이다. 마을 사람 자리는 싸움터에 들어가지 않는다 — 싸움은 능선 너머 소리와 연기로만 보인다.</small>', delay: 0.4 }); },
    dispose() { const el = document.getElementById('spot'); if (el) { el.style.display = 'none'; el.style.bottom = ''; el.style.top = ''; } if (st.basket && st.basket.parent) st.basket.parent.remove(st.basket); for (const [m, j] of st.hidT || []) { try { m.setVisibleAt(j, true); } catch (er) { /* 그대로 */ } } st.hidT = []; } };
  return ch;
}
