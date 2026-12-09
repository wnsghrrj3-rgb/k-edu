/* 4막 · 연락원 「홍범도 부대로」 (1920년 가을 · 어랑촌의 한낮 · 어랑촌 마당 → 능선 아래 바위 → 북쪽 건너 능선) — 설계 「큰판셋 v1」 ③ B-3 연락원 · 안내 b6_brief.md
   나는 강 포수의 아이(연락원). 놀이에서는 봉오동 골짜기 중촌의 집들을 「어랑촌」으로 쓴다(v4 와 같은 지도 · 같은 한낮). 동쪽 비탈 위 능선에 우리 편 줄이 아침부터 버틴다.
   차례: 어랑촌 마당(아주머니들이 주먹밥을 뭉친다 — 마을 사람 자리의 그 마당) → 능선 아래 바위까지 뛰어 올라 솥단지에게 «주먹밥이 온다»(v4 의 솥단지가 「연락원 아이가 먼저 뛰어왔지」 하는 그 말)
        → 아버지(강 포수)가 쪽지를 쥐여 준다: «주먹밥이 온다 · 왼쪽 능선이 비었다» — 북쪽 건너 능선의 홍범도 부대로
        → 왼쪽(북쪽) 빈 능선을 한 번 보여 주고(적 줄이 멀리 점으로 돈다) → 길 고르기: 능선 지름길(짧다 · 너덜 · 민둥 등성이는 건너편 망원경에 보인다) / 큰길(평평 · 멀다 · 길목 검문)
        → 검문은 짚더미 · 수레 뒤에 숨어 기다렸다가 순찰이 총소리 쪽을 볼 때 지나간다(붙잡히면 「외갓집 소를 찾아요」 둘러대고 풀려난다 — 시간이 든다)
        → 홍범도에게 쪽지 → 제때면 홍범도 부대가 왼쪽 능선을 채우고 적 줄이 멈칫하다 돌아간다 · 늦으면 우리 편 줄이 다 함께 무사히 물러난다.
   연락원은 한곳에 머물지 못한다: 쪽지를 받는 순간부터 적 줄이 빈 능선으로 기어 오고(보이는 시계), 오래 서 있으면 재촉한다. 싸움은 능선 너머 소리와 연기로만 — 나는 능선(x > 259.6)을 넘지 않는다.
   가만히 있어도 끝난다: 석이가 먼저 바위로 뛰고, 아버지가 내려와 쪽지를 쥐여 주고, 길은 아버지가 정해 주고(큰길), 끝내 안 뛰면 석이가 대신 뛴다(늦는다).
   넘기는 값: S.tags.r4 { head, ok, late, route, routeName, by(me · seok), told(me · seok), arriveT, left, caught, hid, seen, slips }.
   띠: 👥 부대(쪽지가 제때 → 능선이 버틴다) · 👣 흔적(검문에서 붙잡힘 · 망원경에 들킴). 사람 이름 · 말 · 길 · 숫자는 놀이로 꾸민 것. 한 줄 가운데 슬래시 두 개 주석 금지. */
import { clamp, dist } from '../scene/kit.js';
import { tubRig } from './art1920.js?v=1';

export const START = [194, 388], TUB = [197, 385], BASKET = [200.6, 387.4], POT = [203.6, 380.6];
export const ROCK = [256, 380], SOT = [258.2, 378.8], DAD0 = [257.6, 371.6], DADR = [254.4, 377.4];
export const HONG = [231.5, 276.4], LEFT = [254, 342], COVER = [240, 330], GATE = [182, 320], HAY = [178.4, 333.6], CART = [187, 329.6], SCOPE = [296, 334];
export const LEG1 = [[200, 387], [206, 386], [214, 386], [226, 385], [238, 383], [248, 381], [254.5, 380]];
export const ROUTE = {
  ridge: { name: '능선 지름길', pts: [[256, 378], [252, 366], [247, 352], [242, 338], [238, 322], [235, 306], [233, 290], [232.4, 279.6]] },
  road: { name: '큰길', pts: [[254, 381], [248, 381], [238, 383], [226, 385], [214, 386], [204, 374], [195, 356], [187, 338], [182, 322], [178, 304], [178, 286], [186, 274], [200, 272], [214, 273], [226, 274.5], [229.8, 276.2]] } };
/* 적 줄이 도는 길(능선 너머 고원 → 왼쪽 빈 능선 등성이 바로 동쪽) */
const EP = [[352, 316], [326, 326], [300, 336], [281, 341], [268, 344]];
const DEAD = 55, ES0 = 30, CREST = 259.6, PICK_MAX = 15, HR = 2.6, SEOK_GO = 30;
const GCYC = [['watch', 6], ['turn', 1.0], ['away', 4.6], ['turn', 1.0]], SCYC = [['sweep', 3.6], ['warn', 1.2], ['look', 4.2]];   /* 채우기 3: 지름길에 보는 눈(망원경) — 민둥 등성이가 길어지고 더 자주 본다(README ✋ 「지름길이 너무 빠르다」) */
const RCOVER = [[255.2, 370, 1.9], [252.4, 361, 1.9], [250.1, 356, 1.9], [238.2, 300, 1.9], [236.4, 292, 1.9], [237.2, 284, 1.9]];   /* 너덜 큰 돌 — 그 뒤에 서면 망원경에 안 보인다 */

export default function r4(c) {
  const { S, say, cmd, card, band, pad, pads, ppl, choose, SFX, H, THREE, scene, army } = c;
  const st = { ph: 'yard', t: 0, b0: null, t0: null, told: null, tellT: 0, note: false, noteBy: null, lookT: 0, pickT: 0, route: null, routeBy: null, path: null, meS: 0, seg: -1, l1S: 0,
    clock: 0, late: false, by: null, arriveT: 0, caught: 0, hid: 0, hidIn: false, seen: 0, slips: 0, shake: 0, grace: 0, gT: 0, gHold: 0, sT: 0, passed: false, stillT: 0, crestT: 0,
    seokGo: false, seokRun: false, endT: 0, done: false, boomT: 2, lastBoom: -9, pulled: false, filled: false, back: false, frozenT: 0, frozeWhy: '', toldGate: false, toldBald: false, toldScree: false };
  const P = {}, $ = (id) => document.getElementById(id);
  const L1 = c.path(LEG1), near = (p, r) => dist(S.px, S.pz, p[0], p[1]) < r;
  const nearS = (p, x, z) => { let best = 1e9, bs = 0; for (const q of p.segs) { const dx = q.b[0] - q.a[0], dz = q.b[1] - q.a[1], u = clamp(((x - q.a[0]) * dx + (z - q.a[1]) * dz) / (q.l * q.l || 1), 0, 1), d = dist(x, z, q.a[0] + dx * u, q.a[1] + dz * u); if (d < best) { best = d; bs = q.s0 + q.l * u; } } return [bs, best]; };
  const sAt = (p, i) => p.segs[Math.min(i, p.segs.length - 1)].s0 + (i >= p.segs.length ? p.segs[p.segs.length - 1].l : 0);
  const cyc = (C, t) => { const T = C.reduce((s, q) => s + q[1], 0); let u = t % T; for (let i = 0; i < C.length; i++) { if (u < C[i][1]) return { k: C[i][0], i, u, left: C[i][1] - u }; u -= C[i][1]; } return { k: C[0][0], i: 0, u: 0, left: C[0][1] }; };
  const ch = {
    id: 'r4', title: '홍범도 부대로', when: '1920년 가을 · 어랑촌의 한낮', place: '어랑촌 · 능선과 능선 사이', len: 240, region: [170, 250, 330, 410], miniR: [166, 246, 334, 412], zones: ['jung', 'jang'], yaw: -Math.PI / 2,
    goal: '쪽지 «주먹밥이 온다 · 왼쪽 능선이 비었다»를 — 적 줄이 빈 능선에 닿기 전에 홍범도 부대로', idle: '능선 너머에서 소리가 난다',
    sameLine: '🍂 그 엿새가 지나간다 — 청산리 일대에서 연합 부대가 이겼다는 소식이 능선마다 돈다',
    get st() { return st; }, P, ROUTE, HONG, ROCK, GATE, HAY, CART, LEFT, DEAD,
    start() {
      st.b0 = { ...S.band }; st.t0 = { ...S.tags };
      S.px = START[0]; S.pz = START[1]; S.pdir2 = Math.PI / 2;
      c.setLight({ sun: [0xfff0d6, 2.5], hemi: [0xf4eee0, 1.25, 0x7a6a48], fog: [0xe4dccb, 160, 660], sky: [0x6aa0d8, 0xeee6d6, 0xfff0c8, [-0.3, 0.75, 0.3], 0.35], clouds: [0xffffff, 0.8], exp: 1.08 });
      ch.sunOff = [-30, 90, 50];
      ch.dressYard(); ch.dressWays(); ch.ridge(); ch.clearTrees();
      /* 어랑촌 마당: 아주머니들이 함지박 둘레에서 주먹밥을 뭉친다(마을 사람 자리의 그 마당) */
      P.aunt = ppl.cast('vilw', TUB[0] + 1.3, TUB[1] - 1.5, 0, { name: '외숙모', role: '어랑촌 사람', shirt: 0xf2e6d2 }); P.aunt.quiet = true; P.aunt.pose = 'bent';
      P.ajum = ppl.cast('vilw', TUB[0] + 1.6, TUB[1] + 1.0, 0, { name: '어랑촌 아주머니', role: '어랑촌 사람' }); P.ajum.quiet = true; P.ajum.pose = 'bent';
      P.vkid = ppl.cast('vil', TUB[0] - 1.3, TUB[1] - 0.6, 0, { name: '상촌 아이', role: '주먹밥을 뭉친다', small: 0.9 }); P.vkid.quiet = true; P.vkid.pose = 'bent';
      for (const q of [P.aunt, P.ajum, P.vkid]) q.ry = Math.atan2(TUB[0] - q.x, TUB[1] - q.z);
      P.seok = ppl.cast('seok', START[0] - 1.8, START[1] + 1.4, Math.PI / 2, { role: '연락원 동무' }); P.seok.quiet = true; P.seok.speed = 7.4;
      /* 능선 아래 바위: 솥단지 · 아버지(강 포수) */
      P.sot = ppl.cast('sot', SOT[0], SOT[1], -Math.PI / 2); P.sot.quiet = true; P.sot.pose = 'kneel';
      P.dad = ppl.cast('kang', DAD0[0], DAD0[1], Math.PI / 2, { role: '아버지 · 능선 줄' }); P.dad.quiet = true; P.dad.pose = 'kneel'; P.dad.speed = 4.2;
      /* 북쪽 건너 능선: 홍범도와 부대(무릎 꿇고 동쪽을 본다) */
      P.hong = ppl.cast('hong', HONG[0], HONG[1], Math.PI / 2); P.hong.quiet = true; P.hong.look = 'me';
      st.hmen = []; for (let i = 0; i < 10; i++) { const x = 234.2 + (i % 2) * 1.5 + ((i * 3) % 4) * 0.3, z = 264.5 + i * 2.5; if (dist(x, z, HONG[0], HONG[1]) < 2) continue; st.hmen.push({ u: army.iaK[i % 3].add({ x, z, ry: Math.PI / 2 }), x, z, k: i % 3, w: null, i }); }
      /* 검문: 순찰 둘 · 차단목 · 짚더미 · 수레 */
      P.ga = ppl.cast('pol', GATE[0] - 2.6, GATE[1] - 0.8, 0, { name: '순찰', role: '길목 검문' }); P.ga.quiet = true;
      P.gb = ppl.cast('pol', GATE[0] + 2.6, GATE[1] + 0.6, 0, { name: '순찰', role: '길목 검문' }); P.gb.quiet = true;
      /* 건너편 고원: 적 척후(망원경) · 적 줄(빈 능선 쪽으로 돈다) */
      st.scope = army.jp.add({ x: SCOPE[0], z: SCOPE[1], ry: -Math.PI / 2 });
      st.col = army.column({ n: 12, p: c.path(EP), files: 2, gap: 3, speed: 1.4, s0: ES0, name: '적 줄', seed: 4 }); st.col.halt = 1e9;
      st.glint = ch.glow(SCOPE[0], H(SCOPE[0], SCOPE[1]) + 1.7, SCOPE[1], 0xfff6d0, 3.4); st.glint.visible = false;
      pad('sot', ROCK[0] + 0.6, ROCK[1] - 0.4, 0xffcf4d, 2.2); pad('dad', DADR[0], DADR[1], 0xffcf4d, 2.0); pad('hong', HONG[0] - 1.4, HONG[1] + 0.4, 0xffcf4d, 2.4);
      pad('hay', HAY[0], HAY[1], 0x8ad08a, HR); pad('cart', CART[0], CART[1], 0x8ad08a, HR);
      c.later(4.8, () => ppl.talk(P.aunt, '주먹밥이 곧 간다고 능선에 먼저 알려 다오. 너는 발이 빠르잖니!', 4.2));
      c.later(9.6, () => ppl.talk(P.seok, '바위까지 누가 먼저 가나!', 2.6));
      c.later(12.4, () => { if (!st.told) say('능선 아래 바위(노란 고리)로 — 솥단지에게 «주먹밥이 온다»', 'tip1', 4); });
      c.later(18, () => say('연락원은 싸움터에 들어가지 않는다 — 능선 너머는 소리와 연기로만', 'far', 3.6));
    },
    glow(x, y, z, col, sc) { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,240,1)'); r.addColorStop(0.3, 'rgba(255,240,180,.6)'); r.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: col, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false })); s.position.set(x, y, z); s.scale.set(sc, sc, 1); s.renderOrder = 5; scene.add(s); return s; },
    /* 마당(함지박 · 광주리 · 가마솥) — 마을 사람 자리 4막과 같은 자리 */
    dressYard() { const wood = new THREE.MeshStandardMaterial({ color: 0x9a6a3a, roughness: 0.85 }), rice = new THREE.MeshStandardMaterial({ color: 0xfbf8ee, roughness: 0.7 });
      if (c.ART.ga_mat) c.putArt('ga_mat', TUB[0] + 0.4, TUB[1], 0.2, 1.2);
      const tg = tubRig(), tub = tg ? tg.tub : new THREE.Group(); if (!tg) { const tb = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.8, 0.4, 22), wood); tb.position.y = 0.2; tub.add(tb); const tr = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.05, 22), rice); tr.position.y = 0.39; tub.add(tr); } tub.position.set(TUB[0], H(TUB[0], TUB[1]) + 0.05, TUB[1]); scene.add(tub);
      const bk = c.firstArt('bo_rice_ball_basket', 'basket'); if (c.ART[bk]) c.putArt(bk, BASKET[0], BASKET[1], 0.4, 1.2);
      const pot = c.firstArt('gamasot', 'cs_tripod_pot', 'pot_plain'); if (c.ART[pot]) c.putArt(pot, POT[0], POT[1], 0, 1.1);
      st.potSmoke = c.smokeColumn(scene, POT[0], POT[1], { h: 26, col: 0xd8d4cc, n: 10, w: 2.2 });
      if (c.ART.jangdok) c.putArt('jangdok', POT[0] + 2.4, POT[1] - 2.2, 0, 1); },
    /* 길: 큰길(흙길 띠) · 능선 지름길(엷은 띠) · 검문 · 너덜 돌 */
    dressWays() {
      const mk = (pts, w, col, op) => { const p = c.path(pts), n = Math.ceil(p.L / 1.2) + 1, pos = new Float32Array(n * 6), idx = [];
        for (let i = 0; i < n; i++) { const s = (i / (n - 1)) * p.L, [x, z, a] = p.at(s), ox = Math.cos(a) * w, oz = -Math.sin(a) * w; pos.set([x - ox, H(x - ox, z - oz) + 0.09, z - oz, x + ox, H(x + ox, z + oz) + 0.09, z + oz], i * 6); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
        const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: col, roughness: 1, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })); m.receiveShadow = true; scene.add(m); return m; };
      mk(ROUTE.road.pts.slice(4, 12), 1.4, 0xb89a6a, 0.8); mk(LEG1, 0.5, 0x9a8a62, 0.45); mk(ROUTE.ridge.pts, 0.45, 0x8a7e66, 0.42); mk(ROUTE.road.pts.slice(11), 0.55, 0x9a8a62, 0.5);
      const F = c.firstArt, ART = c.ART, put1 = (n, x, z, ry, s) => (n && ART[n] ? c.putArt(n, x, z, ry, s) : null);
      /* 검문: 차단목 · 초소 · 짚더미 · 수레 */
      const hu = F('ga_hurdle', 'bo_fence'); put1(hu, GATE[0] + 0.6, GATE[1], 0, 1.3); put1(hu, GATE[0] + 4.4, GATE[1] + 0.4, 0.1, 1.3);
      if (!ART[hu]) { const bar = new THREE.Mesh(new THREE.BoxGeometry(7, 0.16, 0.16), new THREE.MeshStandardMaterial({ color: 0xd8d0c0 })); bar.position.set(GATE[0] + 1.5, H(GATE[0], GATE[1]) + 1.0, GATE[1]); scene.add(bar); }
      put1(F('ga_guardpost', 'bo_shed'), GATE[0] + 7.4, GATE[1] - 2.6, -1.2, 0.9);
      put1(F('cs_haystack', 'bo_stack', 'straw_stack'), HAY[0] - 1.6, HAY[1] - 1.0, 0.4, 1.15); put1(F('bo_stack', 'cs_haystack'), HAY[0] - 2.4, HAY[1] + 1.4, 1.2, 0.9);
      put1(F('bo_cart', 'cs_cart', 'cart'), CART[0] + 1.6, CART[1] - 0.6, 1.4, 1.0);
      if (ART.ox) put1('ox', CART[0] + 3.6, CART[1] + 2.2, 0.3, 0.9);
      /* 너덜 돌(능선 지름길) · 큰 바위(능선 아래) */
      const rk = F('cs_rocks', 'bo_rock_c', 'rock_a'), rs = F('cs_rock_s1', 'bo_rock_a', 'rock_b');
      for (const [x, z, s] of [[253.6, 370, 0.8], [250.8, 361, 0.7], [248.5, 356, 0.9], [236.6, 300, 0.7], [234.8, 292, 0.8], [235.6, 284, 0.6]]) put1(rk, x + 1.6, z, x, s);
      for (const [x, z] of [[251, 364], [249, 357.5], [235.4, 297], [234, 288]]) put1(rs, x - 1.4, z + 0.6, z, 0.6);
      const big = F('bo_rock_c', 'rock_big', 'cs_boulder'); put1(big, ROCK[0] + 1.2, ROCK[1] + 3.4, 0.4, 1.2);
      const fl = F('bo_signal_flag', 'flag'); if (ART[fl]) put1(fl, HONG[0] + 1.4, HONG[1] - 1.6, 0, 1.1); },
    /* 능선 위 우리 편 줄(v4 와 같은 자리) · 능선 너머 연기 */
    ridge() { st.line = [];
      for (let i = 0; i < 12; i++) { const z = 360 + i * 3.6 + ((i * 7) % 3) * 0.4, x = 262.6 + ((i * 5) % 3) * 0.5; st.line.push({ u: army.iaK[i % 3].add({ x, z, ry: Math.PI / 2 }), x, z, k: i % 3, w: null }); }
      st.smokes = [[318, 366, 54], [334, 388, 46], [312, 404, 60], [340, 358, 40], [306, 322, 36]].map(([x, z, h]) => c.smokeColumn(scene, x, z, { h, col: 0x7a746c, n: 12, w: 5 })); },
    clearTrees() { const F = c.forest; st.hidT = []; if (!F || !F.tiles) return; const segs = [];
      for (const pts of [LEG1, ROUTE.ridge.pts, ROUTE.road.pts]) for (let i = 0; i < pts.length - 1; i++) segs.push([pts[i], pts[i + 1]]);
      const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1); return dist(x, z, a[0] + dx * t, a[1] + dz * t); };
      const nearW = (x, z) => segs.some(([a, b]) => segD(x, z, a, b) < 4.5) || dist(x, z, ROCK[0], ROCK[1]) < 9 || dist(x, z, TUB[0], TUB[1]) < 10 || dist(x, z, HONG[0] + 3, HONG[1]) < 11 || dist(x, z, GATE[0], GATE[1] + 8) < 14;
      for (const T of F.tiles.values()) { if (!T.tree || !T.tree.length) continue;
        T.tree.forEach((e, i) => { const t = e[1]; if (!nearW(t[0], t[2])) return; const L = [[T.mTree, i], [T.mMid, T.mid ? T.mid.findIndex((q) => q[1] === t) : -1], [T.mFar, T.far ? T.far.findIndex((q) => q[1][0] === t[0] && q[1][2] === t[2]) : -1]];
          for (const [m, j] of L) if (m && j >= 0 && m.setVisibleAt) { try { m.setVisibleAt(j, false); st.hidT.push([m, j]); } catch (er) { /* 그대로 */ } } }); } },
    timeK() { return st.ph === 'run' || st.ph === 'end' ? clamp(1 - st.clock / DEAD, 0, 1) : 1; },
    /* 채우기 3: 마감 · 다가오는 것(적 줄 → 빈 능선) */
    clock() { if (st.ph !== 'run' || st.late || st.by) return null; return { id: 'r4run', what: '적 줄이 빈 능선에 닿기까지', left: DEAD - st.clock, total: DEAD, loss: '왼쪽 능선 — 우리 편 줄이 물러난다', who: '석이', hurry: '뛰어! 적 줄이 거의 다 왔어!' }; },
    threats() { if (st.ph !== 'run' && st.ph !== 'look' && st.ph !== 'pick') return null; if (st.back) return null; const q = army.center(st.col); if (!q) return null; return [{ name: '적 줄 — 빈 능선', ic: '⚔', x: q[0], z: q[1], d: st.late ? 0 : Math.max(0, st.col.p.L - 0.6 - st.col.s), mini: '적 줄', near: st.late || ch.kNow() > 0.66 }]; },
    kNow() { return clamp(st.clock / DEAD, 0, 1); },
    update(dt) {
      st.t += dt; const t = st.t;
      const tm = $('time').firstChild, lab = st.late ? '해가 기운다 ' : '어랑촌의 한낮 '; if (tm.textContent !== lab) tm.textContent = lab;
      for (const s of st.smokes) s.update(dt); if (st.potSmoke) st.potSmoke.update(dt);
      ch.far(dt);
      /* 적 줄: 시계만큼 빈 능선으로 기어 온다(쪽지가 닿으면 놓아준다) */
      if (!st.back) { const col = st.col; col.halt = 1e9; col.s = ES0 + ch.kNow() * (col.p.L - 0.6 - ES0); }
      ch.gate(dt); ch.scopeStep(dt);
      if (st.frozenT > 0) { st.frozenT -= dt; if (st.frozenT <= 0) { S.frozen = false; st.frozeWhy = ''; } }
      if (st.ph === 'yard') ch.yard(dt);
      if (st.ph === 'rock') ch.rock(dt);
      if (st.ph === 'look') { st.lookT += dt; if (st.lookT > 5.4) ch.pick(); }
      if (st.ph === 'pick') { if (c.choosing()) st.pickT += dt; if (st.pickT > PICK_MAX && !st.route) { c.closeChoice(); ch.take('road', true); } else if (!c.choosing() && !st.route) ch.pick(); }
      if (st.ph === 'run') ch.run(dt);
      if (st.ph === 'end') { st.endT += dt; if (st.endT > 9.6 && !st.done) ch.finish(); }
      if (st.seokRun && !st.by) { const s = P.seok; s.tx = HONG[0] - 1.2; s.tz = HONG[1] + 1.6; if (dist(s.x, s.z, s.tx, s.tz) < 1) ch.deliver('seok'); }
      else if (st.ph === 'run' && !st.by) { const a = S.pdir2 || 0, d = dist(P.seok.x, P.seok.z, S.px, S.pz); if (d > 4.5) { P.seok.tx = S.px - Math.sin(a) * 3; P.seok.tz = S.pz - Math.cos(a) * 3; } P.seok.speed = d > 20 ? 9.5 : 7.4; }
      if (st.pulled) ch.pullAnim(dt);
      ch.menAnim(dt);
      const lk = st.ph; pads.sot.m.visible = lk === 'yard' && near(ROCK, 30); pads.dad.m.visible = lk === 'rock' && !st.note && dist(P.dad.x, P.dad.z, DADR[0], DADR[1]) < 0.8 && near(DADR, 30);
      pads.hong.m.visible = lk === 'run' && near(HONG, 40); const gz = ch.gateZone(); pads.hay.m.visible = pads.cart.m.visible = gz && st.gS !== 'away';
      ch.gauge();
      S.tension = st.ph === 'run' && !st.late ? clamp(ch.kNow() * 0.6, 0.12, 0.6) : 0;
    },
    /* 멀리서 나는 소리(능선 너머) — 화면에는 연기뿐 */
    far(dt) { st.boomT -= dt; if (st.boomT > 0 || st.ph === 'end' && st.endT > 7) return; st.boomT = 2.4 + Math.random() * 3.4; st.lastBoom = st.t; SFX.far(); if (Math.random() < 0.4) SFX.volley(0.05); },
    /* ───── 1. 마당 → 능선 아래 바위 ───── */
    yard(dt) { const t = st.t; const [s, d] = nearS(L1, S.px, S.pz); if (d < 12) st.l1S = Math.max(st.l1S, s);
      if (!st.seokGo && t > SEOK_GO && !st.told) { st.seokGo = true; P.seok.tx = ROCK[0] + 0.4; P.seok.tz = ROCK[1] + 1.6; P.seok.speed = 5.2; ppl.talk(P.seok, '멍하니 있으면 해 진다! 내가 먼저 알릴게!', 3); say('석이가 먼저 능선으로 뛰어 오른다', null, 3); }
      if (st.seokGo && !st.told && dist(P.seok.x, P.seok.z, ROCK[0] + 0.4, ROCK[1] + 1.6) < 1.2) ch.tell('seok');
      ch.still(dt); },
    tell(by) { if (st.told) return; st.told = by; st.tellT = st.t; st.ph = 'rock'; SFX.page();
      if (by === 'me') { ppl.talk(P.sot, '주먹밥이 온다고? …다들 들었나! 어랑촌에서 밥이 온단다!', 3.6); band('troop', 1, '「주먹밥이 온다」 — 능선 줄이 힘을 냈다'); }
      else { ppl.talk(P.seok, '헉헉 — 주먹밥이 온대요!', 2.6); c.later(1.4, () => ppl.talk(P.sot, '그래, 고맙다! …강 포수네 아이는 어디 갔지?', 3.2)); }
      P.dad.pose = 'stand'; P.dad.tx = DADR[0]; P.dad.tz = DADR[1]; P.dad.speed = 2.6; P.dad.look = 'me';
      c.later(1.6, () => ppl.talk(P.dad, by === 'me' ? '잘 왔다! 이리 오너라 — 급한 쪽지다.' : '강 포수네 아이야, 이리 오너라 — 급한 쪽지다!', 3.2)); },
    rock(dt) { const late = st.t - st.tellT, far = !near(DADR, 6);
      if ((st.told === 'me' && late > 14) || (st.told === 'seok' && late > 10 && far) || (st.told === 'seok' && late > 18)) { P.dad.tx = S.px + 0.8; P.dad.tz = S.pz - 0.6; P.dad.speed = 4.4; if (dist(P.dad.x, P.dad.z, S.px, S.pz) < 2.4) ch.takeNote(true); }
      ch.still(dt); },
    takeNote(assist) { if (st.note) return; st.note = true; st.noteBy = assist ? 'dad' : 'me'; st.ph = 'look'; st.lookT = 0; SFX.page(); c.setCrouch(false);
      if (assist && st.told === 'seok') band('troop', -1, '아버지가 능선 줄을 비우고 내려왔다');
      cmd('아버지(강 포수)', (assist ? '멍하니 있으면 늦는다! ' : '') + '저기 — 왼쪽 능선이 비었다. 적 줄이 그쪽으로 돈다. 북쪽 건너 능선의 홍범도 부대에 알려라 — «주먹밥이 온다 · 왼쪽 능선이 비었다»!', 5.6);
      c.later(4.4, () => { P.dad.tx = DAD0[0]; P.dad.tz = DAD0[1]; P.dad.speed = 2.6; c.later(3.6, () => { P.dad.pose = 'kneel'; P.dad.ry = Math.PI / 2; }); }); },
    pick() { if (st.ph === 'pick' && c.choosing()) return; st.ph = 'pick';
      choose('홍범도 부대는 북쪽 건너 능선에 있다 — 어느 길로 뛸까?', [
        { ic: '⛰', t: ROUTE.ridge.name, s: '능선 아래 너덜길로 곧장 북쪽 — 짧다', gain: '가깝다 · 검문이 없다', loss: '너덜에서 뛰면 미끄러진다 · 민둥 등성이는 건너편 망원경에 보인다', fn: () => ch.take('ridge') },
        { ic: '🛤', t: ROUTE.road.name, s: '어랑촌으로 내려가 골짜기 큰길로 — 평평하다', gain: '내내 뛸 수 있다 · 적 눈에서 멀다', loss: '멀다 · 길목에 검문(순찰 둘)', fn: () => ch.take('road') }], '쪽지가 닿기 전에 적 줄이 빈 능선에 닿으면, 우리 편 줄이 물러나야 한다'); },
    take(k, auto) { if (st.route) return;
      if (k === 'ridge') c.reveal('능선 지름길 — 건너편에서 누가 보고 있을까…', { head: '건너편 고원에 적 척후 — 망원경이 등성이를 훑는다', sub: '부채꼴이 나를 비추면 C 로 엎드리거나 큰 돌 뒤에 서자. 들키면 적 줄이 서두른다', cls: 'bad' });
      else c.reveal('큰길 — 길목 검문은 어디를 보고 있을까…', { head: '순찰 둘 — 남쪽 길을 보다가, 총소리가 나면 동쪽을 본다', sub: '짚더미 · 수레 뒤에 숨어 기다렸다가 고개를 돌릴 때 지나가자', cls: '' });
      st.route = k; st.routeBy = auto ? 'dad' : 'me'; st.path = c.path(ROUTE[k].pts); st.meS = 0; st.seg = -1; st.ph = 'run'; st.stillT = 0;
      ch.gapUi();
      if (auto) cmd('아버지(강 포수)', '망설이면 늦는다 — 큰길로 가거라! 검문에서는 숨었다가 지나가고.', 4.4);
      else if (k === 'ridge') say('능선 지름길 — 너덜에서는 걸어서, 민둥 등성이에서는 망원경을 조심', null, 3.6);
      else say('큰길 — 어랑촌으로 내려가 골짜기를 따라 북쪽으로. 길목에 검문이 있다', null, 3.6);
      SFX.drum(0.4); },
    gapUi() { const g = $('gap'); g.style.setProperty('--a', '0%'); g.style.setProperty('--b', '100%'); g.style.setProperty('--ic', "'🏃'"); },
    /* ───── 2. 홍범도 부대로 ───── */
    run(dt) { const p = st.path, R = st.route;
      st.clock += dt; if (!st.late && st.clock >= DEAD) ch.lateNow();
      const [s, d] = nearS(p, S.px, S.pz); if (d < 14) st.meS = Math.max(st.meS, s);
      /* 카메라: 길 마디가 바뀌면 그 마디 쪽을 보게(조작은 화면 기준) */
      let gi = p.segs.findIndex((q) => st.meS < q.s0 + q.l - 0.5); if (gi < 0) gi = p.segs.length - 1;
      if (gi !== st.seg && gi > st.seg) { st.seg = gi; const q = p.segs[Math.min(p.segs.length - 1, gi)], dx = q.b[0] - q.a[0], dz = q.b[1] - q.a[1]; S.yawT = Math.atan2(-dx, -dz); }
      st.inBald = R === 'ridge' && s > sAt(p, 1) + 4 && s < sAt(p, 6) && d < 9; st.rockHid = st.inBald && RCOVER.some((q) => dist(S.px, S.pz, q[0], q[1]) < q[2]);
      st.inScree = R === 'ridge' && d < 9 && (s < sAt(p, 2) - 1 || (s > sAt(p, 5) && s < p.L - 2));
      ch.scree(dt); ch.detect(dt);
      if (R === 'road' && !st.passed && S.pz < GATE[1] - 4 && Math.abs(S.px - 180) < 22) { st.passed = true; SFX.good(); say(st.caught ? '검문을 벗어났다 — 다시 뛰자!' : '검문을 몰래 지났다! — 이제 북쪽 능선으로', null, 3); }
      if (R === 'road' && !st.toldGate && dist(S.px, S.pz, GATE[0], GATE[1]) < 40 && !st.passed) { st.toldGate = true; say('길목에 검문 — 순찰이 남쪽을 볼 때는 짚더미 · 수레(초록 고리) 뒤에서 C 로 엎드려 기다리자', null, 5); }
      if (R === 'ridge' && !st.eyeOn) { st.eyeOn = c.hush({ visual: true, name: '건너편 망원경', eye: () => SCOPE, yaw: () => st.scope.ry, half: 0.13, range: 78, col: 0xfff0b8, op: 0.13, hot: () => st.sS === 'look' && st.inBald && !S.crouch && !st.rockHid, active: () => st.ph === 'run' && st.route === 'ridge' && st.meS < sAt(st.path, 6) + 2 }); }
      if (st.inBald && !st.toldBald) { st.toldBald = true; say('민둥 등성이 — 건너편에서 망원경이 번쩍이면 C 로 엎드리자', null, 4.4); }
      if (st.inScree && !st.toldScree) { st.toldScree = true; say('너덜길 — 뛰면 돌이 굴러 미끄러진다. 걸어서!', null, 3.4); }
      if (!st.seokRun && st.clock > DEAD + 30 && !st.by) { st.seokRun = true; P.seok.speed = 9.2; ppl.talk(P.seok, '쪽지 이리 줘! 내가 대신 뛸게!', 3); say('석이가 쪽지를 받아 대신 뛴다 — 늦었다', null, 3.4); }
      if (!st.seokRun && st.clock > DEAD + 8 && st.clock - dt <= DEAD + 8) ppl.talk(P.seok, '늦었어도 가야 해 — 물러나는 줄을 덮어 줘야지!', 3.2);
      ch.still(dt); },
    still(dt) { const busy = S.moving || (ch.job() && true) || S.frozen || c.choosing() || (st.hidIn && S.crouch) || (st.inBald && (S.crouch || st.rockHid)); if (!busy) { st.stillT += dt; if (st.stillT > 12) { st.stillT = 0; say('연락원은 한곳에 머물지 않는다 — 쪽지가 기다린다!', null, 3); if (dist(P.seok.x, P.seok.z, S.px, S.pz) < 30) ppl.talk(P.seok, '뛰어! 해가 기운다!', 2.4); } } else st.stillT = 0; },
    /* 너덜: 뛰면 흔들림이 차고, 꽉 차면 미끄러진다(잠깐 멈춤) */
    scree(dt) { if (st.inScree && S.running && S.moving) st.shake = Math.min(100, st.shake + dt * 48); else st.shake = Math.max(0, st.shake - dt * (S.moving ? 22 : 45));
      if (st.shake >= 100) { st.shake = 20; st.slips++; ch.freeze(1.5, 'slip'); SFX.rustle(); fx0(); say('미끄러졌다! 돌이 굴러 내려간다 — 너덜에서는 걸어서', null, 2.8); } },
    freeze(sec, why) { S.frozen = true; st.frozenT = sec; st.frozeWhy = why; S.moving = S.running = false; },
    /* 검문(순찰 둘): 남쪽을 보다가 → 총소리 나는 쪽(동쪽)을 본다 */
    gate(dt) { if (st.gHold > 0) { st.gHold -= dt; st.gS = 'talk'; const a = Math.atan2(S.px - P.ga.x, S.pz - P.ga.z); P.ga.ry = a; P.gb.ry = Math.atan2(S.px - P.gb.x, S.pz - P.gb.z); if (st.gHold <= 0) st.gT = GCYC[0][1] + GCYC[1][1] + 0.01; return; }
      st.gT += dt; const q = cyc(GCYC, st.gT); st.gS = q.k; const south = 0.15, east = Math.PI / 2 + 0.1;
      let a = south; if (q.k === 'away') a = east; else if (q.k === 'turn') { const k = q.u / 1.0, s2 = k * k * (3 - 2 * k); a = q.i === 1 ? south + (east - south) * s2 : east + (south - east) * s2; }
      P.ga.ry = a; P.gb.ry = a + 0.25; st.gLeft = q.left; st.gNext = q.k === 'watch' ? 'away' : q.k === 'away' ? 'watch' : q.i === 1 ? 'away' : 'watch'; },
    gateZone() { return st.ph === 'run' && st.route === 'road' && !st.passed && S.pz > GATE[1] - 4 && S.pz < GATE[1] + 36 && Math.abs(S.px - GATE[0]) < 18; },
    inHide() { return near(HAY, HR) ? 'hay' : near(CART, HR) ? 'cart' : null; },
    /* 망원경(건너편 적 척후): 딴 데를 살피다 → 번쩍(곧 이쪽) → 이쪽을 본다 */
    scopeStep(dt) { st.sT += dt; const q = cyc(SCYC, st.sT); st.sS = q.k; st.sLeft = q.left; const u = st.scope; const at = st.inBald ? Math.atan2(S.px - SCOPE[0], S.pz - SCOPE[1]) : Math.atan2(244 - SCOPE[0], 340 - SCOPE[1]);
      u.ry = q.k === 'look' ? at : q.k === 'warn' ? at + Math.sin(st.sT * 6) * 0.25 : at + 0.9 * Math.sin(st.sT * 0.9);
      const g = st.glint, on = st.route === 'ridge' && st.ph === 'run'; g.visible = on && (q.k === 'look' || (q.k === 'warn' && Math.floor(st.sT * 8) % 2 === 0)); g.material.opacity = q.k === 'look' ? 1 : 0.7; },
    detect(dt) { if (st.grace > 0) { st.grace -= dt; S.det = Math.max(0, S.det - 10 * dt); S.detOn = S.det > 0; S.detLabel = '적이 이쪽을 살핀다 — 엎드려 기다리자'; return; }
      let rate = 0, lab = '숨어 있다', src = null; const hide = ch.inHide(); st.hidIn = !!hide;
      if (ch.gateZone() && !S.frozen) { const dg = dist(S.px, S.pz, GATE[0], GATE[1]), prox = clamp(1 - dg / 38, 0, 1);
        if (hide && S.crouch && st.gS === 'watch' && !st.hidMark) { st.hidMark = true; st.hid++; ppl.talk(c.me, '쉿…', 1.4); }
        if (st.gS !== 'watch') st.hidMark = false;
        if (st.gS === 'watch' || st.gS === 'turn' && st.gNext === 'watch') { const f = hide ? (S.crouch ? 0 : 0.5) : S.crouch ? 0.4 : 1; rate += 62 * c.exposure() * prox * f * (st.gS === 'watch' ? 1 : 0.35); if (f > 0) { lab = hide ? '순찰이 이쪽을 본다 — C 엎드려!' : S.crouch ? '순찰이 남쪽을 본다 — 숨죽여' : '순찰이 이쪽을 본다 — 숨을 곳으로!'; src = 'gate'; } }
        else if (dg < 5) { rate += 30 * c.exposure(); lab = '순찰 바로 곁 — 살금살금'; src = 'gate'; } }
      if (st.inBald && st.sS === 'look' && !S.frozen && !st.rockHid) { rate += 72 * c.exposure(); lab = S.crouch ? '망원경이 이쪽을 본다 — 엎드려 숨죽여' : '망원경이 이쪽을 본다! — C 엎드려'; src = 'scope'; }
      if (rate > 0) S.det += rate * dt; else S.det = Math.max(0, S.det - 14 * dt); S.det = clamp(S.det, 0, 100); S.detOn = S.det > 0 || rate > 0; S.detLabel = lab;
      if (S.det >= 100) { if (src === 'gate' || (!src && ch.gateZone())) ch.caught(); else ch.spotted(); } },
    caught() { st.caught++; S.det = 0; S.detOn = false; st.gHold = 6.2; ch.freeze(6.2, 'caught'); c.setCrouch(false); SFX.whistle(); band('trace', 3, '검문에서 순찰에게 붙잡혔다 — 얼굴이 남았다');
      ppl.talk(P.ga, '거기 서라! 어디 가느냐?', 2.4); c.later(1.8, () => ppl.talk(c.me, '외갓집 소가 산으로 달아났어요… 찾으러 가요.', 2.8)); c.later(4.4, () => ppl.talk(P.gb, '총소리가 나는데 소는 무슨 — 얼른 가거라!', 2.6));
    },
    spotted() { st.seen++; S.det = 25; st.grace = 3.5; st.clock += 16; ch.freeze(2.6, 'seen'); c.setCrouch(true); SFX.whistle();   /* 채우기 3: 들키면 말로만 — 돌 그늘에 엎드려 숨을 고르는 동안 적 줄이 서두른다 */ if (st.seen <= 3) band('trace', 3, '민둥 등성이에서 적 망원경에 들켰다');
      say('망원경에 들켰다! 적이 빈 능선 쪽을 눈치챘다 — 적 줄이 서두른다', null, 3.6); },
    /* 늦으면: 적 줄이 빈 능선에 닿는다 → 우리 편 줄이 다 함께 무사히 물러난다(홍범도 부대 쪽 능선으로) */
    lateNow() { st.late = true; ch.pullBack(); c.clockEnd('r4run', false, { lost: '왼쪽 능선 — 우리 편 줄이 북쪽으로 물러났다(다 함께, 무사히)', road: '쪽지는 아직 품에 — 홍범도 부대가 물러나는 줄을 덮어 줄 수 있다' }); band('troop', -3, '왼쪽 능선이 빈 채로 적 줄이 닿았다 — 능선 줄이 물러났다');
      card('왼쪽 능선이 비어 있었다', '적 줄이 빈 능선에 닿았다 — 우리 편 줄이 북쪽으로 물러난다(다 함께, 무사히)', 4.4, '⛰ 해가 기운다');
      say('늦었다 — 그래도 홍범도 부대에 쪽지를! 물러나는 줄을 덮어 줘야 한다', null, 4.4); },
    pullBack() { if (st.pulled) return; st.pulled = true; st.pullT = 0;
      for (const q of st.line) { q.u.on = false; q.w = army.iaS[q.k].add({ x: q.x, z: q.z, ry: 0 }); const j = st.line.indexOf(q); q.tx = 238 + (j % 3) * 1.6; q.tz = 318 + Math.floor(j / 3) * 2.2; } },
    pullAnim(dt) { st.pullT += dt; for (const q of st.line) { const w = q.w; if (!w) continue; const d = dist(w.x, w.z, q.tx, q.tz); if (d > 0.3) { const v = Math.min(d, 2.4 * dt); w.x += (q.tx - w.x) / d * v; w.z += (q.tz - w.z) / d * v; w.ry = Math.atan2(q.tx - w.x, q.tz - w.z); } else w.ry = Math.PI / 2; } },
    /* ───── 3. 홍범도에게 ───── */
    deliver(by) { if (st.by) return; st.by = by; st.arriveT = Math.round(st.clock); st.ph = 'end'; st.endT = 0; S.detOn = false; S.det = 0; c.setCrouch(false); SFX.page(); $('gap').style.display = 'none'; if (S.frozen) { S.frozen = false; st.frozenT = 0; }
      const ok = !st.late; st.filled = ok;
      if (ok) c.clockEnd('r4run', true, { who: '홍범도', line: '제때 왔구나! 왼쪽 능선은 우리가 맡는다', okLine: by === 'me' ? '잘 달려 왔다 — 숨 좀 돌려라' : null, warm: '석이 — 「해냈다… 다리가 후들거려」' });
      P.hong.pose = 'stand';
      if (by === 'seok') { P.seok.x = P.seok.tx = HONG[0] - 1.2; P.seok.z = P.seok.tz = HONG[1] + 1.6; ppl.talk(P.hong, ok ? '«주먹밥이 온다 · 왼쪽 능선이 비었다»… 알았다! 가자!' : '늦었구나 — 그래도 물러나는 줄을 덮어 주마. 가자!', 3.6); }
      else ppl.talk(P.hong, ok ? '«주먹밥이 온다 · 왼쪽 능선이 비었다»… 알았다! 왼쪽 능선은 우리가 맡는다 — 가자!' : '늦었구나 — 그래도 물러나는 줄을 덮어 주마. 가자!', 3.8);
      if (ok) band('troop', by === 'me' ? 4 : 2, '왼쪽 능선이 제때 찼다 — 능선이 버틴다');
      else if (by === 'me') band('troop', 1, '홍범도 부대가 물러나는 줄을 덮었다');
      if (by === 'seok') band('troop', -1, '석이가 대신 쪽지를 날랐다');
      /* 홍범도 부대가 일어나 뛴다: 제때면 왼쪽 능선으로, 늦으면 물러나는 줄 쪽으로 */
      for (const m of st.hmen) { m.u.on = false; m.w = army.iaS[m.k].add({ x: m.x, z: m.z, ry: Math.PI }); m.tx = ok ? 251.6 + (m.i % 3) * 1.5 : COVER[0] - 3 + (m.i % 3) * 1.6; m.tz = ok ? 332 + m.i * 1.9 : COVER[1] - 6 + m.i * 1.3; m.dl = 0.4 + m.i * 0.25; }
      if (ok) { c.later(4.2, () => { st.back = true; const col = st.col; col.halt = 0; col.dir = -1; col.speed = 1.8; col.look = 1; SFX.volley(0.12); });
        c.later(3.8, () => card('능선이 버틴다', '홍범도 부대가 왼쪽 능선을 채웠다 — 적 줄이 멈칫하더니 돌아간다', 4.4, '⛰ 한낮')); }
      else c.later(3.8, () => card('물러나는 줄을 덮었다', '홍범도 부대가 내려가 물러나는 우리 편 줄을 맞았다 — 다 함께, 무사히', 4.4, '⛰ 해가 기운다'));
      c.later(5.6, () => say(ok ? '능선 아래 바위 쪽으로 광주리를 인 사람이 오른다 — 주먹밥이다' : '연락원은 싸움터에 들어가지 않는다 — 홍범도 곁에서 지켜본다', null, 3.6)); },
    menAnim(dt) { for (const m of st.hmen) { const w = m.w; if (!w) continue; if (m.dl > 0) { m.dl -= dt; continue; } const d = dist(w.x, w.z, m.tx, m.tz); if (d > 0.3) { const v = Math.min(d, 4.6 * dt); w.x += (m.tx - w.x) / d * v; w.z += (m.tz - w.z) / d * v; w.ry = Math.atan2(m.tx - w.x, m.tz - w.z); } else if (!m.knelt && st.filled) { m.knelt = true; w.on = false; m.w = army.iaK[m.k].add({ x: m.tx, z: m.tz, ry: Math.PI / 2 }); } } },
    block(x, z) { if (x > CREST) { if (st.t - st.crestT > 3) { st.crestT = st.t; say('능선 너머는 싸움터 — 연락원은 능선 아래로', null, 2.2); } return true; } return false; },
    job() { if (c.choosing()) return null;
      if (st.ph === 'yard' && !st.told && dist(S.px, S.pz, P.sot.x, P.sot.z) < 3.2) return { key: 'tell', need: 0.6, label: '솥단지에게 «주먹밥이 온다»', fn: () => ch.tell('me') };
      if (st.ph === 'rock' && !st.note && dist(P.dad.x, P.dad.z, DADR[0], DADR[1]) < 0.8 && dist(S.px, S.pz, P.dad.x, P.dad.z) < 3) return { key: 'note', need: 0.6, label: '아버지에게 쪽지 받기', fn: () => ch.takeNote(false) };
      if (st.ph === 'run' && !st.by && dist(S.px, S.pz, P.hong.x, P.hong.z) < 3) return { key: 'hong', need: 0.7, label: '홍범도에게 쪽지 — «주먹밥이 온다 · 왼쪽 능선이 비었다»', fn: () => ch.deliver('me') };
      return null; },
    /* 지금 길잡이가 가리키는 곳 */
    aim() { if (st.ph !== 'run' || !st.path) return null; const p = st.path;
      if (dist(S.px, S.pz, HONG[0], HONG[1]) < 14) return [P.hong.x, P.hong.z];
      if (ch.gateZone()) { const hide = ch.inHide();
        if (st.gS === 'away' || (st.gS === 'turn' && st.gNext === 'away' && st.gLeft < 0.4)) return [GATE[0] - 3.2, GATE[1] - 8];
        if (hide) return hide === 'hay' ? HAY : CART;
        return dist(S.px, S.pz, HAY[0], HAY[1]) < dist(S.px, S.pz, CART[0], CART[1]) ? HAY : CART; }
      if (st.inBald && (st.sS === 'look' || st.sS === 'warn') && !S.crouch) return [S.px, S.pz];
      if (p.L - st.meS < 8) return [P.hong.x, P.hong.z];
      const [x, z] = p.at(Math.min(p.L, st.meS + 8)); return [x, z]; },
    tagRun() { if (st.ph !== 'run') return ''; const a = ch.aim(); if (!a) return '';
      if (a[0] === P.hong.x && a[1] === P.hong.z) return '🎖 홍범도 — 쪽지';
      if (ch.gateZone()) { const hide = ch.inHide(); if (a[1] < GATE[1]) return '🏃 지금 — 검문을 지나'; if (hide) return S.crouch ? '🤫 숨어서 기다리기' : '🙇 C — 엎드리기'; return a === HAY ? '🌾 짚더미 뒤로' : '🛒 수레 뒤로'; }
      if (st.inBald && (st.sS === 'look' || st.sS === 'warn') && !S.crouch) return '🙇 C — 엎드리기';
      if (st.inScree) return '🪨 너덜 — 걸어서'; return st.route === 'ridge' ? '⛰ 능선 지름길' : '🛤 큰길 — 북쪽으로'; },
    l1Aim() { if (dist(S.px, S.pz, ROCK[0], ROCK[1]) < 9) return [P.sot.x, P.sot.z]; const [x, z] = L1.at(Math.min(L1.L, st.l1S + 8)); return [x, z]; },
    gauge() { const g = $('gap'), on = st.ph === 'run' && !st.by && !c.choosing(); g.style.display = on ? 'block' : 'none'; if (!on) return;
      /* 들킴 띠(#det)가 뜨면 그 위로 비켜 선다(겹치지 않게) */
      const bt = S.detOn ? (innerWidth <= 640 ? '276px' : '76px') : ''; if (g.style.bottom !== bt) g.style.bottom = bt;
      const p = st.path, prog = clamp(st.meS / p.L, 0, 1), k = ch.kNow(), m = Math.max(0, Math.round((st.col.p.L - st.col.s) * 1.4));
      const gz = ch.gateZone(), hide = ch.inHide();
      const lt = st.frozeWhy === 'caught' ? '순찰에게 붙잡혔다 — 둘러대는 중…' : st.frozeWhy === 'slip' ? '미끄러졌다! — 너덜에서는 걸어서'
        : near(HONG, 5) ? '홍범도 곁에 가만히 서면 쪽지를 건넨다'
        : gz ? (st.gS === 'away' ? '🚧 순찰이 총소리 쪽을 본다 — 지금 지나가자!' : st.gS === 'turn' ? (st.gNext === 'away' ? '🚧 순찰이 고개를 돌린다 — 곧!' : '🚧 순찰이 다시 남쪽으로 돈다 — 숨어!') : hide ? (S.crouch ? '🤫 숨어서 기다리자 — 순찰이 총소리 쪽을 볼 때까지' : '🚧 C 로 엎드리자 — 짚더미 · 수레 뒤') : '🚧 순찰이 남쪽을 본다 — 짚더미 · 수레 뒤로!')
        : st.inBald ? (st.sS === 'look' ? (S.crouch ? '🔭 망원경이 이쪽을 본다 — 엎드려 기다려' : '🔭 망원경이 이쪽을 본다 — C 엎드려!') : st.sS === 'warn' ? '🔭 번쩍 — 망원경이 이쪽으로 돈다! 엎드려!' : '🔭 딴 데를 본다 — 지금 뛰어 넘자')
        : st.inScree ? (st.shake > 40 ? '🪨 너덜이 흔들린다 — 걸어서!' : '🪨 너덜길 — 뛰면 미끄러진다')
        : st.late ? '왼쪽 능선이 이미 넘어갔다 — 그래도 홍범도 부대에!' : S.running ? '달린다 — 연락원은 멈추지 않는다' : '뛰어라 — 적 줄이 빈 능선으로 돈다';
      g.querySelector('.lt').textContent = lt; g.querySelector('.fl').textContent = `📜 «주먹밥이 온다 · 왼쪽 능선이 비었다» → 홍범도 부대 · ${st.late ? '늦었다 — 줄이 물러난다' : `적 줄이 빈 능선까지 ${m}걸음`}`;
      g.querySelector('.z0').textContent = '바위'; g.querySelector('.z1').textContent = ''; g.querySelector('.z2').textContent = '홍범도 부대';
      g.querySelector('.mk').style.left = (4 + prog * 88) + '%'; g.querySelector('.fire').style.width = (1 - k) * 100 + '%'; g.className = 'gauge ' + (st.late || k > 0.7 ? 'near' : gz || st.inBald ? 'far' : 'ok'); },
    tasks() { const L = [], ph = st.ph;
      L.push({ id: 'tell', req: true, t: st.told === 'seok' ? '능선에 «주먹밥이 온다» (석이가 먼저)' : '능선 아래 바위로 — 솥단지에게 «주먹밥이 온다»', how: () => (near(ROCK, 9) ? '솥단지 곁에 <b>가만히</b> 서면 알린다' : '마을 동쪽 비탈로 — 노란 고리(바위)까지 뛰어 오르자'), done: () => !!st.told,
        at: () => (ph === 'yard' ? ch.l1Aim() : null), tag: () => (near(ROCK, 9) ? '🍙 솥단지 — «주먹밥이 온다»' : '🪨 능선 아래 바위') });
      L.push({ id: 'note', req: true, t: '아버지(강 포수)에게 쪽지 받기', how: '아버지 곁(노란 고리)에 <b>가만히</b> 서면 쪽지를 받는다', done: () => st.note, wait: !st.told, at: () => (ph === 'rock' ? [P.dad.x, P.dad.z] : null), tag: '👨 아버지(강 포수) — 쪽지' });
      L.push({ id: 'route', req: true, t: '길 고르기 — 능선 지름길 · 큰길', how: '어느 길이 빠를까, 어느 길이 안전할까', done: () => !!st.route, wait: !st.note, at: () => (ph === 'look' || ph === 'pick' ? [S.px, S.pz] : null), tag: '🔀 길 고르기' });
      L.push({ id: 'run', req: true, t: st.by === 'seok' ? '홍범도 부대에 쪽지 (석이가 대신)' : '홍범도 부대로 — 쪽지를 제때',
        how: () => (ch.gateZone() ? (st.gS === 'away' ? '순찰이 총소리 쪽을 본다 — <b>지금</b> 검문을 지나자' : '짚더미 · 수레(초록 고리) 뒤에서 <kbd>C</kbd> 엎드려 기다리자') : st.inBald ? '망원경이 번쩍이면 <kbd>C</kbd> 엎드리고, 딴 데를 보면 뛴다' : st.inScree ? '너덜길 — <b>걸어서</b>(뛰면 미끄러진다)' : near(HONG, 6) ? '홍범도 곁에 <b>가만히</b> 서면 쪽지를 건넨다' : st.route === 'ridge' ? '능선 아래로 곧장 북쪽 — 능선 너머로는 가지 않는다' : '골짜기 큰길로 북쪽 — 끝에 오르막'),
        done: () => st.by === 'me', gone: () => st.by === 'seok', wait: !st.route, at: () => (ph === 'run' ? ch.aim() : null), tag: () => ch.tagRun() });
      L.push({ id: 'watch', req: true, t: '능선을 바라보기', how: '홍범도 곁에서 — 왼쪽 능선이 어떻게 되는지', done: () => st.done, wait: ph !== 'end', at: () => (ph === 'end' ? [S.px, S.pz] : null), tag: '⛰ 능선' });
      L.push({ id: 'quiet', req: false, t: '들키지 않고 가기', how: '검문 순찰 · 건너편 망원경에 들키지 않기', done: () => st.by === 'me' && !st.caught && !st.seen, gone: () => st.caught > 0 || st.seen > 0 || st.by === 'seok', at: () => null, tag: '' });
      return L; },
    tags(put) { const ph = st.ph, ly = H(264, 378);
      if (ph === 'yard') { put(ROCK[0], H(ROCK[0], ROCK[1]) + 3.6, ROCK[1], '🪨 능선 아래 바위<small>솥단지 · 아버지</small>', near(ROCK, 9) ? 'good' : ''); if (!near(TUB, 12)) put(TUB[0], H(TUB[0], TUB[1]) + 3, TUB[1], '🍙 어랑촌 마당<small>주먹밥을 뭉친다</small>'); }
      if (!st.pulled) put(264, ly + 7, 378, `⛰ 우리 편 줄<small>${st.filled ? '버틴다' : '아침부터 버틴다'}</small>`, st.filled ? 'good' : ''); else put(240, H(240, 322) + 5, 322, '⛰ 물러난 줄<small>다 함께, 무사히</small>');
      if (ph !== 'yard') { const ly2 = H(LEFT[0], LEFT[1]); put(LEFT[0], ly2 + 6, LEFT[1], st.filled ? '⛰ 왼쪽 능선<small>홍범도 부대가 찼다</small>' : '⛰ 왼쪽 능선 — 비었다<small>여기로 적이 돈다</small>', st.filled ? 'good' : 'hot'); }
      if (ph === 'run' || ph === 'look' || ph === 'end') { if (dist(S.px, S.pz, HONG[0], HONG[1]) > 14 || ph !== 'run') put(HONG[0], H(HONG[0], HONG[1]) + 3.4, HONG[1], '🎖 홍범도 부대<small>북쪽 건너 능선</small>', 'good');
        const q = army.center(st.col); if (q && !st.back) put(q[0], H(q[0], q[1]) + 3, q[1], `적 줄 약 ${army.alive(st.col)}명<small>${st.late ? '빈 능선에 닿았다' : '빈 능선 쪽으로 돈다'}</small>`, 'hot'); }
      if (ph === 'run' && st.route === 'road' && !st.passed && dist(S.px, S.pz, GATE[0], GATE[1]) < 70) put(GATE[0], H(GATE[0], GATE[1]) + 3.4, GATE[1], `🚧 검문 — 순찰 둘<small>${st.gS === 'away' ? '총소리 쪽을 본다' : st.gS === 'talk' ? '붙잡혔다' : st.gS === 'turn' ? '고개를 돌린다' : '남쪽을 본다'}</small>`, st.gS === 'away' ? 'good' : 'hot');
      if (ph === 'run' && st.route === 'ridge' && st.meS < sAt(st.path, 5)) put(SCOPE[0], H(SCOPE[0], SCOPE[1]) + 3.4, SCOPE[1], `🔭 건너편 망원경<small>${st.sS === 'look' ? '이쪽을 본다!' : st.sS === 'warn' ? '번쩍 — 이쪽으로 돈다' : '딴 데를 본다'}</small>`, st.sS === 'sweep' ? '' : 'hot');
      if (st.t - st.lastBoom < 1.6 && ph !== 'end' && ph !== 'run') put(326, H(326, 380) + 44, 380, '능선 너머 — 총소리<small>멀리서만 들린다</small>'); },
    mini(g, k, X, Z) {
      for (const r of ['ridge', 'road']) { g.strokeStyle = st.route === r ? 'rgba(255,214,110,.95)' : 'rgba(255,214,110,.45)'; g.lineWidth = st.route === r ? 2.6 : 1.4; g.setLineDash(st.route === r ? [] : [3, 3]); g.beginPath(); ROUTE[r].pts.forEach((p, j) => (j ? g.lineTo(X(p[0]), Z(p[1])) : g.moveTo(X(p[0]), Z(p[1])))); g.stroke(); }
      g.setLineDash([]); g.strokeStyle = st.pulled ? 'rgba(200,120,80,.6)' : '#7ad07a'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(263), Z(360)); g.lineTo(X(263), Z(402)); g.stroke();
      g.strokeStyle = st.filled ? '#7ad07a' : 'rgba(230,80,60,.85)'; g.setLineDash([2, 3]); g.beginPath(); g.moveTo(X(255), Z(330)); g.lineTo(X(255), Z(352)); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#ffcf4d'; g.fillRect(X(HONG[0]) - 3.5, Z(HONG[1]) - 3.5, 7, 7); g.beginPath(); g.arc(X(ROCK[0]), Z(ROCK[1]), 3.6, 0, 6.28); g.fill();
      g.fillStyle = '#ff7a5a'; g.fillRect(X(GATE[0]) - 3, Z(GATE[1]) - 3, 6, 6);
      const hp = army.headP(st.col); if (!st.back) { g.fillStyle = '#e04a30'; g.beginPath(); g.arc(X(hp[0]), Z(hp[1]), 3.4, 0, 6.28); g.fill(); }
      g.fillStyle = '#ffffff'; g.fillRect(X(TUB[0]) - 2.5, Z(TUB[1]) - 2.5, 5, 5); },
    /* 카메라: 폰은 늘 높이(아래쪽 반은 단추가 덮는다) · 숲 비탈은 나무 위로 */
    camAt() { const ph = innerWidth < innerHeight, py = H(S.px, S.pz), a = S.yaw;
      if (st.ph === 'run' && ch.gateZone()) { return ph ? { pos: [S.px + 4, py + 40, S.pz + 22], look: [(S.px + GATE[0]) / 2, py, (S.pz + GATE[1]) / 2 + 6], fov: 52 } : { pos: [S.px + 14, py + 26, S.pz + 20], look: [(S.px + GATE[0]) / 2, py, (S.pz + GATE[1]) / 2 + 2], fov: 46 }; }
      if (ph && (st.ph === 'yard' || st.ph === 'rock' || st.ph === 'run')) return { pos: [S.px + Math.sin(a) * 15, py + 36, S.pz + Math.cos(a) * 15], look: [S.px + Math.sin(a) * 5, py, S.pz + Math.cos(a) * 5], fov: 54 };
      if (st.ph === 'run' && st.route === 'ridge' && st.meS < sAt(st.path, 5)) return { pos: [S.px - 8, py + 24, S.pz + 22], look: [S.px + 6, py, S.pz - 6], fov: 50 };
      if ((st.ph === 'yard' || st.ph === 'rock') && S.px > 206) return { pos: [S.px - 19, py + 9, S.pz + 5], look: [S.px + 8, py + 6, S.pz - 1], fov: 54 };
      if ((st.ph === 'run' || st.ph === 'rock') && c.forestAt(S.px, S.pz) >= 2) { const bk = 20, hh = 34; return { pos: [S.px + Math.sin(a) * bk, py + hh, S.pz + Math.cos(a) * bk], look: [S.px - Math.sin(a) * 3, py, S.pz - Math.cos(a) * 3], fov: 46 }; }
      return null; },
    cine() { const ph = innerWidth < innerHeight, nar = ph ? 1.5 : 1, y = H(262, 378);
      if (st.t < 4.6) return { pos: [210, H(210, 398) + 24, 402], look: [262, y + 1, 376], fov: ph ? 60 : 42, snap: st.t < 0.1 };
      if (st.ph === 'look') return ph ? { pos: [234, 136, 438], look: [254, 50, 346], fov: 60 } : { pos: [248, 100, 406], look: [268, 50, 344], fov: 54, snap: st.lookT < 0.05 };
      if (st.ph === 'end') { const k = clamp(st.endT / 9, 0, 1); return ph ? { pos: [230, 140 - k * 6, 442], look: [250, 50, 330], fov: 60 } : { pos: [230 + k * 2, 112 - k * 4, 414 - k * 4], look: [250, 50, 326], fov: 50 }; }
      return null; },
    finish() { if (st.done) return; st.done = true; const T = S.tags, B = S.band, ok = st.filled, R = st.route, rn = R ? ROUTE[R].name : '';
      const head = st.by === 'seok' ? (ok ? '석이가 대신 쪽지를 날랐다 — 능선이 버텼다' : '석이가 대신 쪽지를 날랐다 — 능선 줄은 이미 물러난 뒤') : ok ? (!st.caught && !st.seen ? '능선과 능선 사이를 달려, 왼쪽 능선이 비기 전에 홍범도 부대에 닿았다' : '«왼쪽 능선이 비었다»를 제때 전했다 — 능선이 버텼다') : '쪽지가 늦었다 — 능선 줄이 물러난 뒤 홍범도 부대에 닿았다';
      T.r4 = { head, ok, late: st.late ? 1 : 0, route: R || 'none', routeName: rn, by: st.by || 'none', told: st.told || 'none', arriveT: st.arriveT, left: Math.round(DEAD - st.arriveT), caught: st.caught, hid: st.hid, seen: st.seen, slips: st.slips };
      const wayLine = !R ? '' : R === 'ridge' ? `능선 지름길로 — 너덜에서 ${st.slips ? `${st.slips}번 미끄러졌고` : '걸어서 넘었고'}, 민둥 등성이에서 ${st.seen ? `건너편 망원경에 ${st.seen}번 들켰다` : '망원경이 이쪽을 볼 때마다 엎드렸다'}.`
        : `큰길로 — 길목 검문에서 ${st.caught ? `순찰에게 ${st.caught}번 붙잡혀 「외갓집 소를 찾아요」 둘러대고 풀려났다` : `${st.hid ? '짚더미 · 수레 뒤에 숨어 기다리다가 ' : ''}순찰이 총소리 쪽을 볼 때 지나갔다`}.`;
      c.endChapter({ b0: st.b0, t0: st.t0, head,
        marks: [{ t: st.told === 'me' ? '솥단지에게 «주먹밥이 온다»' : '석이가 먼저 알렸다', ok: st.told === 'me' }, { t: R ? `${rn}로${st.routeBy === 'dad' ? '(아버지가 정함)' : ''}` : '길을 못 골랐다', ok: st.routeBy === 'me' },
          { t: R === 'road' ? (st.caught ? `검문에서 ${st.caught}번 붙잡힘` : '검문을 몰래 지났다') : R === 'ridge' ? (st.seen ? `망원경에 ${st.seen}번 들킴` : '망원경을 다 피했다') : '—', ok: !st.caught && !st.seen },
          { t: st.by === 'seok' ? '석이가 대신 날랐다' : ok ? `제때 — ${Math.max(0, DEAD - st.arriveT)}초 남기고` : '쪽지가 늦었다', ok: ok && st.by === 'me' }, { t: ok ? '왼쪽 능선이 찼다 — 능선이 버텼다' : '능선 줄이 물러났다', ok }],
        lines: [
          st.told === 'me' ? '어랑촌 마당에서 아주머니들이 주먹밥을 뭉치는 것을 보고, 능선 아래 바위까지 뛰어 올라 솥단지에게 «주먹밥이 온다»를 먼저 알렸다.' : '석이가 먼저 능선으로 뛰어 올라 «주먹밥이 온다»를 알렸다.',
          `아버지(강 포수)가 쪽지를 쥐여 주었다 — «주먹밥이 온다 · 왼쪽 능선이 비었다». 북쪽 건너 능선의 홍범도 부대로.${st.noteBy === 'dad' ? ' (아버지가 내려와 쥐여 주었다)' : ''}`,
          st.by === 'seok' ? '끝내 내가 뛰지 않자 석이가 쪽지를 받아 대신 뛰었다.' : wayLine,
          ok ? '홍범도 부대가 왼쪽 능선을 채웠다 — 적 줄이 멈칫하더니 돌아갔고, 우리 편 줄은 그 자리를 지켰다.' : '쪽지가 닿기 전에 적 줄이 빈 능선에 닿아, 우리 편 줄은 북쪽으로 물러났다 — 다 함께, 무사히. 홍범도 부대가 물러나는 줄을 덮었다.',
          '연락원은 싸움터에 들어가지 않는다 — 싸움은 능선 너머 소리와 연기로만 들렸다.'].filter(Boolean),
        pass: [`👥 부대 ${Math.round(B.troop)} — 쪽지가 제때 닿은 만큼 · 👣 흔적 ${Math.round(B.trace)}`, ok ? '능선이 버텼다 — 부대가 덜 지친 채 엿새를 넘긴다' : '능선 줄이 물러났다 — 부대가 더 지친 채 엿새를 넘긴다', '5막 「마지막 소식」 — 겨울, 먼 마을까지 알리러 뛴다'],
        hist: '역사 한 줄: 김좌진 · 홍범도 등이 이끈 독립군 연합 부대가 청산리 일대에서 일본군을 크게 물리쳤다(사회 5-2 지도서 287쪽).<br><small>어랑촌이라는 땅 이름은 이 판 4막 설계를 따른 것이다(교과서에는 「청산리 일대」로만 나온다). 놀이에서는 봉오동 골짜기 중촌의 집들을 어랑촌으로 쓴다. 나(강 포수의 아이) · 아버지(강 포수) · 석이 · 솥단지 · 외숙모 · 상촌 아이 · 쪽지와 그 말(«주먹밥이 온다 · 왼쪽 능선이 비었다») · 능선 지름길과 큰길 · 길목 검문과 순찰 · 건너편 망원경 · 왼쪽 능선 · 「외갓집 소」 둘러대기 · 모든 숫자는 교과서 밖이라 놀이로 꾸민 것이다. 홍범도와 아버지의 말도 꾸민 말이다. 연락원은 싸움터에 들어가지 않는다 — 싸움은 능선 너머 소리와 연기로만 보인다.</small>', delay: 0.4 }); },
    dispose() { const g = $('gap'); if (g) { g.style.display = 'none'; g.style.bottom = ''; } S.frozen = false; S.detOn = false; if (st.glint) scene.remove(st.glint); for (const [m, j] of st.hidT || []) { try { m.setVisibleAt(j, true); } catch (er) { /* 그대로 */ } } st.hidT = []; } };
  /* 미끄러질 때 흙먼지 한 줌 */
  function fx0() { if (c.fx && c.fx.puff) c.fx.puff(S.px, H(S.px, S.pz) + 0.4, S.pz, { size: 1.2, life: 1.2, vy: 0.3, col: 0xb8a888, op: 0.6 }); }
  return ch;
}
