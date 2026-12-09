/* 3막 · 연락원 「다른 부대를 찾아」 (1920년 가을 · 긴 행군 · 북쪽 숲길) — 설계 「큰판셋 v1」 ③ B-3 연락원 · 안내 b6_brief.md
   나는 강 포수의 아이(연락원). 홍범도 부대가 북쪽 숲길을 쉬엄쉬엄 올라온다. 김좌진 부대가 이 숲 어딘가에 있다는데 모일 곳을 모른다.
   차례: 홍범도에게 길을 받는다(아버지가 약초 바구니를 준다) → 숲길을 앞질러 달린다(약초 캐기는 골라서) → 검문
        — 동쪽 비탈 바위 · 덤불 · 통나무 뒤로 숨어 가거나(군인이 나무꾼 지게를 볼 때 움직인다), 길로 걸어가 둘러댄다(「약초 캐는 아이」)
        → 신호 나무(붉은 천이 오르면 F — b32 와 같은 신호) → 김좌진 부대 척후가 모일 곳을 알려 준다 → 쪽지를 품에 넣을까, 외워 갈까
        → 검문을 다시 넘어 → 홍범도에게 모일 곳을(외웠으면 셋을 골라 말한다) → 부대가 갈림 바위에서 동쪽 짐승 길로 검문을 크게 돌아간다.
   연락원은 한곳에 머물지 못한다: 부대가 갈림 바위에 닿기 전에 모일 곳을 가져가야 한다(늦으면 부대가 숲에서 떨며 기다린다).
   가만히 있어도 끝난다: 홍범도가 다가와 길을 주고, 부대가 갈림 바위에서 오래 기다리면 아버지가 짐승 길로 대신 다녀온다(값이 든다).
   검문은 숨기 · 기다리기 · 둘러대기로만 넘는다. 군인은 총을 들지 않았고, 아무도 다치지 않는다.
   넘기는 값: S.tags.r3 { head, ok, herbs, way1, way2(hide · talk · seen), story1, story2, sig(ok · late), carry(note · mind), quiz, noteFound, peek, seen, late, by(me · dad) } · S.tags.met(만난 부대 수).
   띠: 👥 부대(제때 → 곧장 숲으로) · 👣 흔적(검문에서 들킴 · 둘러댄 말 · 쪽지) · 🍚 배고픔(기다림 · 약초 국거리).
   사람 이름 · 검문 · 나무꾼 · 신호 나무 · 쪽지와 그 말 · 숫자는 놀이로 꾸민 것. 한 줄 가운데 슬래시 두 개 주석 금지(블록 주석만). */
import { clamp, dist, lerp, canvasTex } from '../scene/kit.js';
import { sigCloth, knot, model } from './art1920.js?v=1';

/* 숲길(봉오동 지도 북쪽 산길 → 고개 너머). 북쪽 = z 가 작아지는 쪽 */
export const START = [147, 96.5], FORK = [141.9, 70], W = [140, 39.5], TALK1 = [140, 45], TALK2 = [140, 34], TREE = [141.6, 4], SCOUT0 = [131.2, -4.5], CLEAR = [140.5, -40];
export const COLP = [[156, 126], [151.5, 116], [148.5, 104], [146, 96], [143, 80], FORK];
export const EASTP = [FORK, [148, 67], [154, 63], [161, 59], [169, 56]];
export const HIDES = [{ x: 149.4, z: 65.5, n: '덤불', ic: '🌿' }, { x: 148.6, z: 50.5, n: '바위', ic: '🪨' }, { x: 151.6, z: 40, n: '덤불', ic: '🌿' }, { x: 149.8, z: 29.5, n: '쓰러진 나무', ic: '🪵' }];
export const A_S = [147.2, 60], A_N = [145.5, 22];
export const HERBS = [{ k: 'deo', n: '더덕', x: 152.5, z: 88 }, { k: 'mush', n: '싸리버섯', x: 136.4, z: 76 }, { k: 'omi', n: '오미자', x: 136.6, z: 69.5 }];
const WOODP = [[139.3, 20], [139.6, 34.2], [139.8, 44], [131.6, 48.5]];
const S0 = 24, CSP = 0.55, CMOVE = 6, CCYC = 12, CONE = 0.85, RNG = 26, NEARR = 8, HR = 2.6, NMEN = 18;
const ang = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const AUT = { sun: [0xffd6a0, 2.3], hemi: [0xf2e2c8, 1.15, 0x6a5a3a], fog: [0xdccab0, 110, 520], sky: [0x6c9ad0, 0xf0d6b0, 0xffc080], dir: [-0.6, 0.3, 0.3], sk: 0.6, cl: [0xfff0e0, 0.8], exp: 1.06 };
const DUSK = { sun: [0xff8a50, 0.9], hemi: [0x6a6090, 0.75, 0x221c14], fog: [0x3a3240, 60, 330], sky: [0x1c2440, 0xb87050, 0xff7a30], dir: [-0.8, 0.08, 0.2], sk: 0.8, cl: [0x9a7a70, 0.6], exp: 1.05 };
/* 모일 곳(척후가 알려 준다) — 외워 가면 홍범도 앞에서 셋을 고른다 */
const QUIZ = [
  { q: '어디서 모인다고 했지?', a: ['개울가 징검돌', '숲속 빈터 — 모닥불 연기 하나', '신호 나무 아래'], ok: 1, dad: '빈터라 했지 — 모닥불 연기 하나.' },
  { q: '언제?', a: ['한밤중', '내일 새벽', '해 질 녘'], ok: 2, dad: '해 질 녘이라 했다.' },
  { q: '어느 길로?', a: ['갈림 바위에서 동쪽 짐승 길', '큰길로 곧장 — 검문을 지나서', '개울 따라 서쪽으로'], ok: 0, dad: '동쪽 짐승 길 — 검문을 크게 돈다.' }];
const MEET = '숲속 빈터 — 모닥불 연기 하나 · 해 질 녘 · 갈림 바위에서 동쪽 짐승 길로';

export default function r3(c) {
  const { S, say, cmd, band, pad, pads, ppl, army, choose, closeChoice, SFX, H, scene, THREE, card, ART } = c;
  const T = S.tags;
  const st = { ph: 'brief', t: 0, b0: null, t0: null, leg: 0, colS: S0, colGo: false, colT: 0, atFork: false, lateT: 0, east: -1, men: [], herbs: new Set(), passed: { 1: false, 2: false }, way: { 1: null, 2: null }, story: { 1: null, 2: null },
    look: 0, lookT: 0, talk: null, gate: false, gateA: 0, seen: 0, grace: 0, wood: [{ st: 'wait', s: 0, t: 0, u: null }, { st: 'wait', s: 0, t: 0, u: null }], wNext: 2, ask: null, sig: { on: false, col: 'white', ct: 0, armed: false, bad: 0 }, sigRes: '', treeT: 0, met: false, metT: 0,
    carry: null, peek: false, noteFound: false, quiz: [], qi: -1, told: false, by: null, dad: { st: 'with', t: 0 }, endT: 0, stillT: 0, props: [], smokes: [], cineT: 0, sawCheck: false, done: false };
  const P = {}, $ = (id) => document.getElementById(id), near = (p, r) => dist(S.px, S.pz, p[0], p[1]) < r;
  const ch = {
    id: 'r3', title: '다른 부대를 찾아', when: '1920년 가을 · 긴 행군', place: '북쪽 숲길', len: 300, region: [112, -46, 172, 122], zones: ['pass'], yaw: 0,
    goal: '숲길을 앞질러 검문을 넘고, 다른 부대를 찾아 모일 곳을 가져온다', idle: '홍범도가 길을 일러 주려고 기다린다',
    get st() { return st; }, P, HIDES, HERBS, W, TREE, FORK, A_S, A_N, TALK1, TALK2, CLEAR, QUIZ,
    get miniR() { return [100, -48, 184, 124]; },
    start() {
      st.b0 = { ...S.band }; st.t0 = { ...S.tags };
      S.px = START[0]; S.pz = START[1]; S.pdir2 = Math.PI;
      ch.light(0); ch.leaves(); ch.dress();
      /* 검문 동쪽 비탈(숨어 가는 길) 위의 숲 나무 몇 그루는 이 장에서만 감춘다 — 아이가 나무 그늘에 가려 안 보이지 않게(장이 끝나면 되돌린다) */
      st.hidT = []; if (c.forest && c.forest.tiles) for (const Tl of c.forest.tiles.values()) Tl.tree.forEach((it, i) => { const x = it[1][0], z = it[1][2]; if (x > 144 && x < 155.5 && z > 21 && z < 61 && Tl.mTree && Tl.mTree.setVisibleAt) { try { Tl.mTree.setVisibleAt(i, false); st.hidT.push([Tl.mTree, i]); } catch (e) { /* 그대로 */ } } });
      st.cp = c.path(COLP); st.ep = c.path(EASTP); st.wp = c.path(WOODP); st.forkS = st.cp.L;
      /* 홍범도 부대: 줄 맨 앞에 홍범도와 아버지, 뒤로 열여덟 */
      const [hx, hz, ha] = st.cp.at(S0);
      P.hong = ppl.cast('hong', hx, hz, ha + Math.PI); P.hong.quiet = true; P.hong.look = 'me';
      P.dad = ppl.cast('kang', hx + 2.2, hz - 0.8, ha + Math.PI, { role: '아버지' }); P.dad.quiet = true; P.dad.look = 'me';
      for (let i = 0; i < NMEN; i++) { const rank = Math.floor(i / 2), file = i % 2; st.men.push({ u: army.iaS[i % 3].add({ x: hx, z: hz, ry: ha }), back: 3.2 + rank * 2.3 + (file ? 0.6 : 0), lat: (file - 0.5) * 1.5 }); }
      ch.placeMen(0);
      /* 검문의 군인 둘(총은 들지 않았다) */
      P.g1 = ppl.cast('pol', 137.4, 38.2, 0, { name: '검문 군인', role: '검문' }); P.g1.quiet = true;
      P.g2 = ppl.cast('pol', 142.6, 38.2, 0, { name: '검문 군인', role: '검문' }); P.g2.quiet = true;
      /* 나무꾼(지게) — 북쪽에서 내려와 검문에서 지게를 보인다 */
      const nm = c.firstArt('ga_porter', 'bo_vil_man'); st.wcrowd = c.crowd(scene, nm, 2, { fallback: 0xd8cfb8, walk: ART.ga_porter ? ['ga_porter', c.firstArt('ga_porter_b', 'ga_porter')] : null, loose: true });
      for (const w of st.wood) w.u = st.wcrowd.add({ x: WOODP[0][0], z: WOODP[0][1], ry: 0, on: false });
      pad('hong', hx - 1.2, hz - 1.4, 0xffcf4d, 2.0);
      HIDES.forEach((h, i) => pad('h' + i, h.x, h.z, 0x8ad08a, HR));
      HERBS.forEach((h, i) => pad('e' + i, h.x, h.z, 0xb8e070, 1.6));
      pad('tree', TREE[0], TREE[1], 0xffcf4d, 2.0); pad('talk1', TALK1[0], TALK1[1], 0xffcf4d, 1.8); pad('talk2', TALK2[0], TALK2[1], 0xffcf4d, 1.8); pad('aS', A_S[0], A_S[1], 0x8ad0ff, 2.2); pad('aN', A_N[0], A_N[1], 0x8ad0ff, 2.2);
      c.later(4.6, () => cmd('홍범도', '김좌진 부대가 이 숲 어딘가에 있다. 앞질러 달려가 그쪽 척후를 찾고, 모일 곳을 알아 오너라.', 5.4));
      c.later(10.4, () => { if (st.ph === 'brief') say('홍범도 곁에 가만히 서서 길을 받자', null, 3.4); });
    },
    /* ───── 빛 · 낙엽 · 꾸밈 ───── */
    light(k) { const m = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), k).getHex(), A = AUT, D = DUSK;
      c.setLight({ sun: [m(A.sun[0], D.sun[0]), lerp(A.sun[1], D.sun[1], k)], hemi: [m(A.hemi[0], D.hemi[0]), lerp(A.hemi[1], D.hemi[1], k), m(A.hemi[2], D.hemi[2])], fog: [m(A.fog[0], D.fog[0]), lerp(A.fog[1], D.fog[1], k), lerp(A.fog[2], D.fog[2], k)],
        sky: [m(A.sky[0], D.sky[0]), m(A.sky[1], D.sky[1]), m(A.sky[2], D.sky[2]), [lerp(A.dir[0], D.dir[0], k), lerp(A.dir[1], D.dir[1], k), lerp(A.dir[2], D.dir[2], k)], lerp(A.sk, D.sk, k)], clouds: [m(A.cl[0], D.cl[0]), lerp(A.cl[1], D.cl[1], k)], exp: lerp(A.exp, D.exp, k) });
      ch.sunOff = [-50, lerp(70, 34, k), 30]; st.lightK = k; },
    leaves() { const N = c.LITE ? 100 : 220, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), cc = new THREE.Color(), PAL = [0xd8862a, 0xe8b040, 0xb8502a, 0xc89a3a, 0x9a6a2a];
      st.lf = []; for (let i = 0; i < N; i++) { st.lf.push({ x: (Math.random() - 0.5) * 44, y: Math.random() * 18, z: (Math.random() - 0.5) * 44, vy: 0.6 + Math.random() * 0.7, ph: Math.random() * 6.28 }); cc.set(PAL[i % PAL.length]); col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const tex = canvasTex(32, 32, (q) => { q.fillStyle = '#fff'; q.beginPath(); q.ellipse(16, 16, 13, 7, 0.6, 0, 6.28); q.fill(); });
      st.leafPts = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.42, map: tex, vertexColors: true, transparent: true, alphaTest: 0.3, depthWrite: false })); st.leafPts.frustumCulled = false; scene.add(st.leafPts); st.props.push(st.leafPts); },
    leafStep(dt) { const L = st.leafPts; if (!L) return; const a = L.geometry.attributes.position.array; L.position.set(S.px, H(S.px, S.pz), S.pz);
      st.lf.forEach((q, i) => { q.y -= q.vy * dt; q.x += Math.sin(S.t * 1.3 + q.ph) * 0.7 * dt; q.z += Math.cos(S.t * 0.9 + q.ph) * 0.4 * dt; if (q.y < -1) { q.y = 16 + Math.random() * 3; q.x = (Math.random() - 0.5) * 44; q.z = (Math.random() - 0.5) * 44; } a[i * 3] = q.x; a[i * 3 + 1] = q.y; a[i * 3 + 2] = q.z; });
      L.geometry.attributes.position.needsUpdate = true; },
    glowTex() { return ch._gt || (ch._gt = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); })); },
    dress() { const F = c.firstArt, add = (m) => { if (m) st.props.push(m); return m; }, put1 = (n, x, z, ry, s) => (n && ART[n] ? add(c.putArt(n, x, z, ry, s)) : null);
      /* 숨을 곳: 바위 · 덤불 · 쓰러진 나무(검문 동쪽 비탈) */
      put1(F('bo_bush', 'cs_bush_dry'), HIDES[0].x - 1.5, HIDES[0].z - 0.8, 1.1, 0.85); put1(F('bo_bush_b', 'bo_bush', 'cs_bush_dry'), HIDES[0].x + 0.2, HIDES[0].z - 1.9, 0.2, 0.7);
      put1(F('bo_rock_c', 'cs_rocks'), HIDES[1].x - 1.6, HIDES[1].z - 0.9, 0.4, 1.35);
      put1(F('bo_bush', 'cs_bush_dry'), HIDES[2].x - 1.6, HIDES[2].z - 0.2, 0.8, 0.85); put1(F('bo_bush_b', 'bo_bush', 'cs_bush_dry'), HIDES[2].x - 1.2, HIDES[2].z + 1.5, 2.1, 0.7);
      put1(F('cs_log_fallen', 'bo_log'), HIDES[3].x - 1.5, HIDES[3].z, 1.4, 1.1);
      for (const [x, z, n] of [[147.6, 57, 'bo_fern'], [150.4, 46, 'cs_bush_dry'], [151.2, 34.5, 'bo_fern'], [148.2, 25.5, 'bo_bush_b']]) put1(F(n, 'bo_bush', 'cs_bush_dry'), x, z, x, 0.9);
      /* 검문: 가로막대(나무 기둥 둘 + 막대) · 초소 */
      const wood = new THREE.MeshStandardMaterial({ color: 0x6a4a2c, roughness: 0.9 }), post = (x, z) => { const pm = model('y_gate_post'), m = pm || new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.25, 0.28), wood); m.position.set(x, H(x, z) + (pm ? 0 : 0.62), z); scene.add(m); add(m); };
      post(132.2, 40); post(146.4, 40);
      const piv = new THREE.Group(); piv.position.set(132.2, H(132.2, 40) + 1.12, 40); const gb = model('y_gate_bar'); if (gb) piv.add(gb); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 14.4, 6), new THREE.MeshStandardMaterial({ color: 0xd8c8a0, roughness: 0.8 })); pole.rotation.z = Math.PI / 2; pole.position.x = 7.2; if (!gb) piv.add(pole);
      for (let i = 0; i < 5 && !gb; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.7, 6), new THREE.MeshStandardMaterial({ color: 0x3a3430 })); b.rotation.z = Math.PI / 2; b.position.x = 1.6 + i * 2.8; piv.add(b); }
      scene.add(piv); add(piv); st.pole = piv;
      put1(F('ga_guardpost', 'bo_shed', 'cs_loghouse'), 133, 33.5, Math.PI / 2, ART.ga_guardpost ? 0.9 : 0.6);
      put1(F('cs_rocks', 'bo_rock_c'), 130.6, 44, 1.2, 1.4); put1(F('bo_cliff', 'cs_rocks'), 129.6, 36, 0.3, 0.8);
      /* 갈림 바위 · 짐승 길 돌 */
      put1(F('bo_rock_c', 'cs_rocks'), FORK[0] + 3.2, FORK[1] - 1.4, 2.2, 1.5);
      for (const [x, z] of [[148, 67], [154, 63], [160, 59.5]]) put1(F('bo_rock_s', 'bo_stones', 'bo_rock_c'), x, z, x, 0.5);
      /* 약초: 낮은 풀 + 반짝임 */
      st.herbG = HERBS.map((h) => { put1(F('bo_fern', 'bo_grass', 'cs_grass_dry'), h.x, h.z, h.x, 0.8); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ch.glowTex(), color: h.k === 'omi' ? 0xff6050 : 0xeaffb0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.position.set(h.x, H(h.x, h.z) + 0.5, h.z); s.scale.set(1.3, 1.3, 1); scene.add(s); add(s); return s; });
      /* 신호 나무 + 붉은 천 매듭 */
      put1(F('bo_larch', 'cs_larch', 'bo_pine'), TREE[0] + 0.6, TREE[1] - 3.2, 0.4, 1.0);
      st.knot = add(knot(0xc8402e) || new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.9), new THREE.MeshBasicMaterial({ color: 0xc8402e, side: THREE.DoubleSide }))); st.knot.position.set(TREE[0] + 0.5, H(TREE[0] + 0.6, TREE[1] - 3.2) + 1.8, TREE[1] - 2.7); scene.add(st.knot);
      st.cloth = add(sigCloth(0xf4f2ec) || new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.75), new THREE.MeshBasicMaterial({ color: 0xf4f2ec, side: THREE.DoubleSide }))); st.cloth.visible = false; scene.add(st.cloth);
      /* 빈터의 연기 하나(멀리) */
      st.smokes.push(c.smokeColumn(scene, CLEAR[0], CLEAR[1], { h: 24, col: 0xd8d2c8, n: 8, w: 2.2 }));
      /* 군인이 보는 쪽(땅 위 엷은 부채꼴 둘: 남쪽 · 북쪽) */
      st.fanS = ch.fan(Math.PI / 2); st.fanN = ch.fan(-Math.PI / 2); },
    fan(a) { const NA = 16, NR = 7, pos = [], idx = []; for (let j = 0; j <= NR; j++) for (let i = 0; i <= NA; i++) { const r = j === 0 ? 0.3 : RNG * j / NR, q = a - CONE + 2 * CONE * i / NA, x = W[0] + Math.cos(q) * r, z = W[1] + Math.sin(q) * r; pos.push(x, H(x, z) + 0.25, z); }
      for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const p0 = j * (NA + 1) + i, p1 = p0 + NA + 1; idx.push(p0, p1, p0 + 1, p1, p1 + 1, p0 + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xff5a30, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.renderOrder = 2; m.visible = false;
      const rim = []; for (let i = 0; i <= NA; i++) rim.push(new THREE.Vector3().fromArray(pos, (NR * (NA + 1) + i) * 3)); rim.unshift(new THREE.Vector3(W[0], H(W[0], W[1]) + 0.3, W[1])); rim.push(rim[0].clone());
      const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints(rim), new THREE.LineBasicMaterial({ color: 0xffb080, transparent: true, opacity: 0, depthWrite: false, fog: false })); ln.renderOrder = 3; m.add(ln); m.userData.rim = ln;
      scene.add(m); st.props.push(m); return m; },
    /* ───── 부대(쉬엄쉬엄 올라온다 → 갈림 바위에서 멈춘다 → 짐승 길로) ───── */
    headAt(s) { return st.east >= 0 ? (s >= 0 ? st.ep.at(s) : st.cp.at(st.cp.L + s)) : st.cp.at(Math.max(0, s)); },
    placeMen(dt) { const hs = st.east >= 0 ? st.east : st.colS;
      for (const m of st.men) { const [x, z, a] = ch.headAt(hs - m.back), tx = x + Math.cos(a) * m.lat, tz = z - Math.sin(a) * m.lat, k = dt ? Math.min(1, dt * 3) : 1; m.u.x += (tx - m.u.x) * k; m.u.z += (tz - m.u.z) * k; m.u.ry = a; m.u.on = m.u.x < 162; }
      const [hx, hz, ha] = ch.headAt(hs); if (P.hong && st.ph !== 'brief' && !st.quizOn) { P.hong.tx = hx; P.hong.tz = hz; P.hong.speed = st.east >= 0 ? 2.2 : 1.2; }
      if (P.dad && st.dad.st === 'with') { const [dx, dz] = ch.headAt(hs - 1.6); P.dad.tx = dx + Math.cos(ha) * 1.7; P.dad.tz = dz - Math.sin(ha) * 1.7; P.dad.speed = st.east >= 0 ? 2.4 : 1.4; }
      if (P.hong) P.hong.m.visible = P.hong.x < 162; },
    column(dt) { if (st.ph === 'brief') return;
      if (st.east >= 0) { st.east += dt * (st.ph === 'done' ? 1.8 : 1.1); ch.placeMen(dt); return; }
      if (st.leave) { st.colS = Math.min(st.forkS, st.colS + 1.8 * dt); if (st.colS >= st.forkS) st.east = 0; ch.placeMen(dt); return; }
      if (!st.quizOn && st.colS < st.forkS) { st.colT += dt; if (st.colT % CCYC < CMOVE) st.colS = Math.min(st.forkS, st.colS + CSP * dt); }
      if (!st.atFork && st.colS >= st.forkS) { st.atFork = true; st.forkT = st.t; if (!st.told) { say('부대가 갈림 바위에 닿았다 — 모일 곳을 몰라 숲속에 숨어 기다린다', null, 3.6); SFX.bad(); c.clockEnd('r3fork', false, { lost: '부대가 갈림 바위에서 떨며 기다린다(🍚)', road: '모일 곳을 가져가면 곧장 떠난다 — 서두르자' }); } }
      if (st.atFork && !st.told) st.lateT += dt;
      ch.placeMen(dt); },
    /* 남은 때(시계 띠): 부대가 갈림 바위에 닿기까지 */
    /* 채우기 3: 부대가 갈림 바위에 닿기까지(마감) · 그 줄의 머리(걸음) — 검문은 원래의 부채꼴 둘 그대로 */
    clock() { if (st.ph === 'brief' || st.told || st.atFork) return null; const tot = (st.forkS - S0) / CSP * (CCYC / CMOVE); return { id: 'r3fork', what: '부대가 갈림 바위에 닿기 전에 — 모일 곳을 홍범도에게', left: ch.timeK() * tot, total: tot, loss: '부대가 숲에서 떨며 기다린다(🍚 배고픔) — 오래면 아버지가 대신 다녀온다', who: '아버지(강 포수)', hurry: '부대가 갈림 바위 가까이 왔다 — 어서!' }; },
    threats() { if (st.ph === 'brief' || st.told || st.colS < 0) return null; const [hx, hz] = ch.headAt(st.colS); return [{ name: '부대 — 갈림 바위', ic: '🪨', x: hx, z: hz, d: Math.max(0, st.forkS - st.colS), sub: '부대가 쉬엄쉬엄 올라온다', near: st.forkS - st.colS < 12, mini: '부대' }]; },
    timeK() { if (st.ph === 'brief') return 1; if (st.told) return 0; return clamp((st.forkS - st.colS) / (st.forkS - S0), 0, 1); },
    /* ───── 나무꾼과 군인 눈길 ───── */
    woodStep(dt) { const act = st.ph === 'out' || st.ph === 'tree' || st.ph === 'back', s1 = st.wp.segs[0].l; let busy = false;
      for (const w of st.wood) if (w.st === 'walk' || w.st === 'check') busy = true;
      if (act && !busy && !st.talk) { st.wNext -= dt; const w = st.wood.find((q) => q.st === 'wait'); if (st.wNext <= 0 && w) { w.st = 'walk'; w.s = 0; w.u.on = true; } }
      for (const w of st.wood) { const u = w.u;
        if (w.st === 'walk') { if (!st.talk) w.s += 1.5 * dt; if (w.s >= s1) { w.s = s1; w.st = 'check'; w.t = 8; } }
        else if (w.st === 'check') { w.t -= dt; if (w.t <= 0) { w.st = 'go'; st.wNext = 3; } }
        else if (w.st === 'go') { w.s += 1.8 * dt; if (w.s >= st.wp.L) { w.st = 'wait'; u.on = false; } }
        if (u.on) { const [x, z, a] = st.wp.at(w.s); u.x = x; u.z = z; u.ry = w.st === 'check' ? Math.PI : a; } }
      st.woodGate = st.wood.some((w) => w.st === 'go' && w.s < s1 + 2.6); st.checking = st.wood.some((w) => w.st === 'check');
      st.wcrowd.flush(dt, S.t); },
    lookStep(dt) { let tgt = st.checking ? Math.PI : 0; if (st.talk) tgt = Math.atan2(S.px - W[0], S.pz - W[1]);
      st.look += ang(tgt - st.look) * Math.min(1, dt * 3.2); st.lookN = Math.abs(ang(st.look - Math.PI)) < 0.6; st.lookS = Math.abs(ang(st.look)) < 0.6;
      for (const g of [P.g1, P.g2]) { g.tx = g.x; g.tz = g.z; g.ry = st.talk ? Math.atan2(S.px - g.x, S.pz - g.z) : st.look; }
      const zone = ch.inZone(), on = zone || (st.ph === 'out' && S.pz < 76) || (st.ph === 'back' && S.pz < 52);
      st.fanS.visible = st.fanN.visible = on && !st.talk; for (const [f, k] of [[st.fanS, Math.max(0, Math.cos(st.look))], [st.fanN, Math.max(0, -Math.cos(st.look))]]) { f.material.opacity = 0.3 * k; f.userData.rim.material.opacity = 0.85 * k; } },
    inZone() { if (st.talk) return false; if (st.ph === 'out' && !st.passed[1]) return S.pz < 66 && S.pz > 24; if (st.ph === 'back' && !st.passed[2]) return S.pz > 16 && S.pz < 56; return false; },
    inHide() { for (let i = 0; i < HIDES.length; i++) if (dist(S.px, S.pz, HIDES[i].x, HIDES[i].z) < HR) return i; return -1; },
    /* 지금 군인 눈에 드는가(보이는 그대로) */
    inCone(x, z) { return dist(x, z, W[0], W[1]) < RNG && Math.abs(ang(Math.atan2(x - W[0], z - W[1]) - st.look)) < CONE; },
    seesAt(x, z) { const d = dist(x, z, W[0], W[1]), dif = Math.abs(ang(Math.atan2(x - W[0], z - W[1]) - st.look)); let k = d < NEARR ? 1 - d / (NEARR * 1.8) : 0; if (d < RNG && dif < CONE) k = Math.max(k, 1 - d / (RNG * 1.25)); return k; },
    watch(dt) { if (!ch.inZone()) { S.det = Math.max(0, S.det - 14 * dt); S.detOn = S.det > 0 && (st.ph === 'out' || st.ph === 'back'); return; }
      if (st.grace > 0) { st.grace -= dt; S.det = Math.max(0, S.det - 10 * dt); S.detOn = true; return; }
      if (st.gate && st.gateLeg === st.leg) { S.det = Math.max(0, S.det - 14 * dt); S.detOn = false; return; }
      const leg = st.leg, side = leg === 1 ? S.pz > 40.5 : S.pz < 39.5, onRoad = S.px < 146.6, open = onRoad && !S.crouch;
      if (open && side && dist(S.px, S.pz, W[0], W[1]) < 15) { ch.call('open'); return; }
      const hi = ch.inHide(), hid = hi >= 0 && S.crouch, k = ch.seesAt(S.px, S.pz), cone = ch.inCone(S.px, S.pz);
      const e = S.crouch ? (S.moving ? (cone ? 0.4 : 0.15) : 0.1) : S.running ? 2.2 : S.moving ? 1.0 : 0.55, f = hid ? 0 : (hi >= 0 ? 0.45 : 1) * e * (c.forestAt(S.px, S.pz) >= 3 ? 0.7 : 1), lit = open ? 0 : k * f;
      if (lit > 0) S.det += 70 * lit * dt; else S.det = Math.max(0, S.det - 12 * dt); S.det = clamp(S.det, 0, 100); S.detOn = true;
      S.detLabel = '👁 검문 — ' + (hid ? '숨어 있다 — 군인이 보는 쪽을 보고 움직이자' : lit > 0 ? (S.crouch ? '군인 눈길이 스친다 — 숨을 곳으로' : '군인이 이쪽을 본다! — C 엎드려') : open ? '길로 걸어가면 군인이 묻는다' : '군인 눈 밖이다');
      if (S.det >= 100) ch.spotted(); },
    spotted() { st.seen++; S.det = 0; st.grace = 4; if (st.seen <= 2) band('trace', 3, '검문 군인이 숨어 가는 아이를 보았다'); SFX.whistle(); ch.call('seen'); },
    /* ───── 검문 앞: 둘러대기 ───── */
    call(kind) { if (st.talk) return; const leg = st.leg; st.talk = { kind, leg, t: 0, asked: false, hold: -1 }; S.frozen = true; S.moving = false; if (S.crouch) c.setCrouch(false); S.detOn = false; S.det = 0;
      if (!st.way[leg]) st.way[leg] = kind === 'seen' ? 'seen' : 'talk';
      ppl.talk(P.g2, kind === 'seen' ? '거기 숨은 게 누구냐! 이리 나와라!' : leg === 2 && st.story[1] ? '또 너냐? 이번엔 어디서 오느냐?' : '거기 서라! 어디 가는 아이냐?', 3.2);
      if (kind === 'seen') say('들켰다 — 군인이 부른다. 둘러대자', null, 3); },
    talkStep(dt) { const tk = st.talk; if (!tk) return; tk.t += dt;
      if (!tk.asked && tk.t > 1.3) { tk.asked = true; ch.story(); }
      if (tk.hold >= 0) { tk.hold -= dt; if (tk.hold < 0) ch.release(); } },
    story() { const leg = st.talk.leg, n = st.herbs.size, full = n >= 2, back = leg === 2, s1 = st.story[1];
      const herbS = back && s1 === 'herbOk' ? '아까 그 약초 아이다 — 바구니를 다시 보인다' : full ? `바구니에 ${[...st.herbs].map((k) => HERBS.find((h) => h.k === k).n).join(' · ')}` : n ? '바구니에 약초가 조금뿐이다…' : '바구니가 텅 비었다…';
      const gran = back && s1 === 'grandma' ? '「할머니 댁에서 오는 길이에요」' : back ? '「심부름 다녀오는 길이에요」' : '「고개 너머 할머니 댁에 가요」';
      ch.ask('talk' + leg, `검문 — 군인이 묻는다 ${back ? '(돌아가는 길)' : ''}`, [
        { ic: '🌿', t: '「약초 캐는 아이예요」', s: herbS, gain: full || (back && s1 === 'herbOk') ? '곧 보내 준다' : '', loss: full || (back && s1 === 'herbOk') ? '' : '빈 바구니 — 오래 붙잡힌다 · 👣 흔적 +2', fn: () => ch.answer('herb') },
        { ic: '👵', t: gran, s: back && s1 === 'grandma' ? '아까 한 말과 맞춘다' : '어느 마을이냐고 물을 것이다', loss: '조금 붙잡힌다 · 👣 흔적 +2 — 얼굴을 기억한다', fn: () => ch.answer('grandma') },
        { ic: '🙇', t: '아무 말 없이 고개 숙이기', s: '말을 아낀다', loss: '오래 붙잡힌다 · 👣 흔적 +3 — 짐을 뒤진다', fn: () => ch.answer('silent') }],
        `${st.talk.kind === 'seen' ? '숨어 가다 들켰다 — 더 의심한다 · ' : ''}${st.carry === 'note' && back ? '품에 쪽지가 있다 · ' : ''}⏳ 12초 안에 못 고르면 고개를 숙인다`, 12, () => { say('머뭇거리다 고개를 숙였다', null, 2.2); ch.answer('silent'); }); },
    answer(k) { const tk = st.talk; if (!tk) return; const leg = tk.leg, back = leg === 2, n = st.herbs.size, s1 = st.story[1], seenX = tk.kind === 'seen' ? 4 : 0; let hold = 0, line = '', key = k, search = false;
      if (k === 'herb') { if (n >= 2 || (back && s1 === 'herbOk')) { hold = 1.6; key = 'herbOk'; line = back && s1 === 'herbOk' ? '아까 그 약초 아이로군. … 가라.' : '바구니를 들여다보더니 — 약초 캐는 아이로군. 가라.'; }
        else { hold = 7; key = 'herbThin'; search = true; band('trace', 2, '빈 바구니 — 군인이 의심했다'); line = '약초 캐는 아이가 바구니가 비었구나? … 어디 보자.'; } }
      else if (k === 'grandma') { hold = back && s1 === 'grandma' ? 4 : 5; band('trace', 2, '군인이 아이 얼굴과 간 쪽을 기억한다'); line = back && s1 === 'grandma' ? '할머니 댁? 벌써 다녀오느냐… 가라.' : back ? '심부름이라… 어느 마을이냐? 흠, 가라.' : '어느 마을이냐? … 흠. 해 지기 전에 다녀와라.'; }
      else { hold = 9; search = true; band('trace', 3, '말 없는 아이 — 군인이 짐을 뒤졌다'); line = '말을 못 하느냐? … 바구니를 이리 줘 봐.'; }
      if (tk.kind === 'seen') search = true;
      st.story[leg] = key; tk.hold = hold + seenX; ppl.talk(P.g2, line, Math.min(4.4, tk.hold + 1.2));
      if (back && st.carry === 'note' && search && !st.noteFound) { st.noteFound = true; band('trace', 5, '군인이 품속 쪽지를 보았다'); c.later(2.4, () => ppl.talk(P.g1, '이건 뭐냐? … 약초 이름 적은 종이로군.', 3.4)); c.later(2.6, () => say('군인이 쪽지를 펴 보았다 — 글을 몰라 약초 종이인 줄 알았지만, 얼굴을 기억한다', null, 4)); }
      else if (back && st.carry === 'note' && !search) c.later(1.4, () => say('쪽지는 바구니 밑 약초 사이에 — 군인은 보지 못했다', null, 2.8));
      if (tk.hold > 3) c.later(1.8, () => say('붙잡혀 있다 — 군인이 보내 줄 때까지 기다리자', null, 2.6)); },
    release() { const leg = st.talk.leg; st.talk = null; S.frozen = false; st.gate = true; st.gateLeg = leg; SFX.good(); ppl.talk(P.g1, '가라!', 1.6); say(leg === 1 ? '가로막대가 올라갔다 — 지나가자' : '가로막대가 올라갔다 — 부대 쪽으로 내려가자', null, 2.4); },
    /* ───── 고르기(시간 제한) ───── */
    ask(key, q, opts, sub, limit, onTO) { st.ask = { key, t: 0, limit, onTO }; choose(q, opts.map((o) => ({ ...o, fn: () => { st.ask = null; o.fn(); } })), sub); },
    askStep(dt) { const a = st.ask; if (!a) return; if (!c.choosing()) { st.ask = null; return; } a.t += dt; if (a.t > a.limit) { st.ask = null; closeChoice(); a.onTO(); } },
    /* ───── 한 걸음 ───── */
    update(dt) {
      st.t += dt; ch.leafStep(dt); for (const s of st.smokes) s.update(dt);
      if (Math.floor(st.t) !== Math.floor(st.t - dt)) ch.light(clamp(st.t / 520, 0, 0.42));
      const tm = $('time').firstChild, lab = st.ph === 'tree' ? '신호 나무 ' : st.talk ? '검문 ' : st.ph === 'done' ? '해 질 녘이 가깝다 ' : '긴 행군 · 부대가 갈림 바위에 닿기 전에 ';
      if (tm.textContent !== lab) tm.textContent = lab;
      S.yaw += ang(S.yawT - S.yaw) * Math.min(1, dt * 3);
      ch.column(dt); ch.woodStep(dt); ch.lookStep(dt); ch.askStep(dt);
      if (st.ph === 'brief') ch.brief();
      if (st.ph === 'out' || st.ph === 'back') { ch.talkStep(dt); if (!st.talk) ch.watch(dt); ch.gateStep(); ch.passStep(); }
      if (st.ph === 'out' && !st.sawCheck && S.pz < 76) { st.sawCheck = true; st.cineT = 2.8; say('저 앞 길목에 검문 — 가로막대와 군인 둘. 숨어 가거나, 걸어가 둘러대자', null, 4.4); }
      if (st.cineT > 0) st.cineT -= dt;
      if (st.ph === 'tree') ch.treeStep(dt);
      if (st.ph === 'done') { st.endT += dt; if (st.endT > 5.6) ch.finish(); }
      if (st.ph !== 'brief' && st.ph !== 'done') { ch.dadStep(dt); ch.still(dt); }
      for (const [i, s] of (st.herbG || []).entries()) { s.visible = !st.herbs.has(HERBS[i].k); s.material.opacity = 0.55 + Math.sin(S.t * 4 + i) * 0.3; }
      if (st.knot) st.knot.rotation.y = Math.sin(S.t * 2) * 0.3;
      if (st.pole) { st.gateA += ((st.gate || st.woodGate ? 1.25 : 0) - st.gateA) * Math.min(1, dt * 3); st.pole.rotation.z = st.gateA; }
      ch.padsVis(); ch.gauge();
      S.tension = ch.inZone() ? 0.35 : st.talk ? 0.3 : 0;
    },
    brief() { if (st.t > 14) { P.hong.tx = S.px + 0.9; P.hong.tz = S.pz + 0.6; P.hong.speed = 2.4; if (dist(P.hong.x, P.hong.z, S.px, S.pz) < 2.4) ch.mission(true); } },
    mission(assist) { if (st.ph !== 'brief') return; st.ph = 'out'; st.leg = 1; st.colGo = true; S.yawT = 0; SFX.page();
      card('길을 받았다', '김좌진 부대 척후를 찾아라 — 신호 나무에 붉은 천 · 모일 곳을 알아 온다', 3.4, '연락원');
      c.later(2.4, () => cmd('아버지(강 포수)', (assist ? '멍하니 있으면 부대가 먼저 닿는다. ' : '') + '이 바구니를 들고 가라. 검문에서는 「약초 캐는 아이」라고 해라 — 바구니가 비면 안 믿는다.', 5));
      c.later(8.2, () => cmd('아버지(강 포수)', '숨어 가려거든 동쪽 비탈 덤불로 — 군인이 나무꾼 지게를 볼 때 움직여라.', 4.4));
      c.later(13.2, () => say('부대는 쉬엄쉬엄 올라온다 — 갈림 바위에 닿기 전에 모일 곳을 가져오자', null, 3.6)); },
    /* 가로막대: 보내 주면 열리고, 지나가면 닫힌다 */
    gateStep() { if (!st.gate) return; const leg = st.gateLeg; if ((leg === 1 && S.pz < 36) || (leg === 2 && S.pz > 44)) { st.passed[leg] = true; } if (st.passed[leg] && dist(S.px, S.pz, W[0], W[1]) > 6) st.gate = false; },
    passStep() { if (st.talk) return;
      if (st.ph === 'out' && !st.passed[1] && S.pz < 25) { st.passed[1] = true; if (!st.way[1]) st.way[1] = 'hide'; }
      if (st.ph === 'out' && st.passed[1] && !st.passMsg1) { st.passMsg1 = true; SFX.good(); S.detOn = false; S.det = 0; say(st.way[1] === 'hide' ? '검문을 숨어서 넘었다 — 아무도 못 보았다. 신호 나무로!' : '검문을 넘었다 — 신호 나무로!', null, 3.2); }
      if (st.ph === 'out' && st.passed[1] && S.pz < 18) ch.toTree();
      if (st.ph === 'back' && !st.passed[2] && S.pz > 56) { st.passed[2] = true; if (!st.way[2]) st.way[2] = 'hide'; }
      if (st.ph === 'back' && st.passed[2] && !st.passMsg2) { st.passMsg2 = true; SFX.good(); S.detOn = false; S.det = 0; say(st.way[2] === 'hide' ? '돌아오는 길도 숨어서 넘었다 — 홍범도에게!' : '검문을 다시 넘었다 — 홍범도에게!', null, 3.2); }
      if (st.ph === 'back' && st.passed[2] && !st.tellOn) { st.tellOn = true; } },
    /* ───── 신호 나무 ───── */
    toTree() { if (st.ph !== 'out') return; st.ph = 'tree'; st.treeT = 0; card('신호 나무', '이 숲에 다른 부대가 있다 — 붉은 천을 묶은 큰 나무 아래에서 서로 알아본다', 3.4, '김좌진 부대를 찾아');
      P.sc = ppl.cast('scout', SCOUT0[0], SCOUT0[1], Math.PI / 2, { name: '김좌진 부대 척후', role: '척후', shirt: 0x6a6a54, pants: 0x4e4c3e, hat: 'cap', belt: true }); P.sc.pose = 'prone'; P.sc.m.visible = false; P.sc.look = 'me'; P.sc.quiet = true;
      c.later(1.2, () => say('붉은 천을 묶은 큰 나무(노란 고리)로 — 그 아래에 서면 척후가 천으로 묻는다', null, 3.6)); },
    treeStep(dt) { st.treeT += dt; const g = st.sig;
      if (!st.met) { if (!g.on && near(TREE, 2.2)) { g.on = true; g.col = 'white'; g.ct = 2.2; P.sc.m.visible = true; P.sc.pose = 'stand'; say('저 위 비탈에 사람 — 흰 천은 「누구냐」. 붉은 천이 오르면 F 로 답하자', null, 4); }
        if (g.on) { g.ct -= dt; if (g.ct <= 0) { if (g.col === 'red' && g.armed) say('붉은 천이 내려갔다 — 다시 한 번', null, 1.8); if (g.col === 'red') { g.col = 'white'; g.armed = false; g.ct = 2.2 + Math.random() * 1.0; } else { g.col = 'red'; g.armed = true; g.ct = 3.2; SFX.whistle(); } }
          const y = H(P.sc.x, P.sc.z); st.cloth.visible = true; st.cloth.material.color.set(g.col === 'red' ? 0xd8402e : 0xf4f2ec); st.cloth.position.set(P.sc.x + 0.8, y + 2.5 + Math.sin(S.t * 6) * 0.06, P.sc.z); st.cloth.lookAt(S.px, y + 2.5, S.pz); }
        if (st.treeT > 40) ch.meet('late'); } },
    signal() { if (st.ph !== 'tree' || st.met) return false; const g = st.sig;
      if (!near(TREE, 2.6)) { say('신호 나무 아래(노란 고리)에서 하자', null, 1.8); return true; }
      if (!g.on) { say('아직 — 척후가 천을 들 때까지', null, 1.8); return true; }
      if (g.col === 'red' && g.armed) { ch.meet('ok'); return true; }
      g.bad++; say('아직이다 — 흰 천은 「누구냐」. 붉은 천이 오르면 F', null, 2.2); SFX.bad(); return true; },
    meet(res) { if (st.met) return; st.met = true; st.metT = st.t; st.sigRes = res; st.sig.on = false; st.cloth.visible = false; P.sc.m.visible = true; P.sc.pose = 'stand'; P.sc.tx = S.px - 1.8; P.sc.tz = S.pz - 1.6; P.sc.speed = 3;
      if (res === 'ok') { SFX.good(); say('신호가 맞았다 — 김좌진 부대 척후다!', null, 2.6); } else { band('hunger', 1, '서로 알아보느라 오래 걸렸다'); say('척후가 먼저 알아보고 내려왔다 — 서로 알아보느라 늦었다', null, 3); }
      c.later(2.2, () => ppl.talk(P.sc, '강 포수네 아이로구나. 홍범도 부대는 어디쯤 오나? 우리 부대와 모일 곳을 일러 주마.', 4.6));
      c.later(6.4, () => { card('모일 곳', MEET, 6.2, '김좌진 부대 척후의 말'); SFX.page(); });
      c.later(12.8, () => ch.carryAsk()); },
    carryAsk() { if (st.carry) return; ppl.talk(P.sc, '쪽지에 적어 주랴, 외워 가겠느냐?', 3.4);
      ch.ask('carry', '모일 곳을 어떻게 가져갈까?', [
        { ic: '📜', t: '쪽지를 품에 넣는다', s: '틀릴 일이 없다', gain: '홍범도가 쪽지를 읽으면 끝', loss: '검문에서 짐을 뒤지면 쪽지가 보인다', fn: () => ch.carry('note') },
        { ic: '🧠', t: '외워 간다', s: '척후가 쪽지를 태운다', gain: '뒤져도 아무것도 없다 · 다 맞히면 👣 흔적 −2', loss: '홍범도 앞에서 셋을 맞게 말해야 한다', fn: () => ch.carry('mind') }], `기억할 것: ${MEET} · ⏳ 14초`, 14, () => { say('머뭇거리자 척후가 쪽지를 쥐여 주었다', null, 2.4); ch.carry('note'); }); },
    carry(k) { st.carry = k; st.ph = 'back'; st.leg = 2; S.yawT = Math.PI; SFX.page();
      ppl.talk(P.sc, k === 'note' ? '품 깊이 넣어라. 검문이 짐을 뒤지거든 약초 사이에.' : '좋다 — 빈터, 해 질 녘, 동쪽 짐승 길. 잊지 마라.', 3.6);
      if (k === 'mind') c.later(0.6, () => say('척후가 쪽지를 불씨에 태웠다 — 이제 머릿속에만 있다', null, 3));
      c.later(4.2, () => { if (!st.peek) say('저 위 빈터에 가는 연기 — Space 꾹 눌러 살펴볼 수 있다(골라서)', 'peekSay', 3.6); });
      c.later(2.2, () => { if (P.sc) { P.sc.tx = SCOUT0[0] - 1; P.sc.tz = SCOUT0[1] + 4; P.sc.speed = 3.4; } });
      c.addTarget({ id: 'clear', x: CLEAR[0], get y() { return H(CLEAR[0], CLEAR[1]) + 4; }, z: CLEAR[1], range: 140, need: 0.7, off: () => st.ph !== 'back' || st.peek || S.pz > 30, label: () => '가는 연기 하나<small>숲속 빈터</small>', line: () => '🔥 숲속 빈터의 모닥불 연기 — 저기서 모인다', onSeen: () => { st.peek = true; SFX.good(); say('빈터를 제 눈으로 보았다 — 홍범도에게 또렷이 말할 수 있다', null, 3); } }); },
    /* ───── 홍범도에게 ───── */
    tell() { if (st.told || st.ph !== 'back' || !st.passed[2]) return; c.clockEnd('r3fork', !st.atFork, { k: ch.timeK(), who: '홍범도', line: '갈림 바위 바로 앞이다 — 딱 맞춰 왔구나', lost: '부대가 갈림 바위에서 떨며 기다렸다', road: '그래도 모일 곳을 가져왔다 — 늦은 만큼 서두르자', warm: '아버지(강 포수) — 「검문을 두 번이나 넘었구나. 장하다」' }); st.told = true; st.by = 'me'; S.frozen = true; st.quizOn = true; P.hong.tx = P.hong.x; P.hong.tz = P.hong.z;
      if (st.carry === 'note') { SFX.page(); card('쪽지', `«${MEET}»`, 4, '김좌진 부대 척후의 쪽지'); ppl.talk(P.hong, '빈터, 해 질 녘, 동쪽 짐승 길이라… 잘 가져왔다.', 3.6); c.later(3.2, () => ch.wrap()); }
      else { ppl.talk(P.hong, '그래, 모일 곳이 어디라더냐?', 2.6); c.later(1.6, () => ch.quizAsk(0)); } },
    quizAsk(i) { st.qi = i; const Q = QUIZ[i];
      ch.ask('q' + i, `홍범도: 「${Q.q}」`, Q.a.map((t, j) => ({ ic: ['①', '②', '③'][j], t, fn: () => ch.quizAns(i, j) })), `외워 온 것 ${i + 1}/3 · ⏳ 12초 — 못 고르면 아버지가 거든다`, 12, () => ch.quizAns(i, -1)); },
    quizAns(i, j) { const Q = QUIZ[i], ok = j === Q.ok; st.quiz.push(ok ? 1 : 0);
      if (ok) { SFX.good(); ppl.talk(P.hong, ['빈터라.', '해 질 녘.', '짐승 길로 — 검문을 비켜 가는구나.'][i], 2); }
      else { SFX.bad(); ppl.talk(P.dad, (j < 0 ? '' : '아니지 — ') + Q.dad, 2.8); band('hunger', 1, '외운 것이 헷갈려 부대가 잠깐 더 섰다'); }
      c.later(1.8, () => (i < 2 ? ch.quizAsk(i + 1) : ch.wrap())); },
    wrap() { if (st.ph === 'done') return; st.ph = 'done'; st.endT = 0; S.frozen = false; st.quizOn = false; st.leave = true; closeChoice(); st.talk = null; S.detOn = false;
      if (st.by === 'me') cmd('홍범도', st.lateT > 1 ? '늦었지만 길을 알았다. 갈림 바위에서 동쪽 짐승 길로 — 해 지기 전에 빈터에 닿자.' : '제때 왔다! 갈림 바위에서 동쪽 짐승 길로 — 검문을 크게 돌아 빈터로 간다.', 4.6);
      st.dad.st = 'with'; P.dad.m.visible = true; },
    /* 아버지: 부대가 갈림 바위에서 오래 기다리면 짐승 길로 대신 다녀온다(척후를 아직 못 만났을 때) */
    dadStep(dt) { const d = st.dad;
      if (d.st === 'with' && st.atFork && !st.told && !st.met && st.lateT > 50) { d.st = 'away'; d.t = 0; P.dad.tx = 161; P.dad.tz = 59; P.dad.speed = 3.6; cmd('아버지(강 포수)', '아이가 아직이다. 내가 짐승 길로 앞질러 가 보마!', 4); }
      if (d.st === 'away') { d.t += dt; if (P.dad.x > 158) P.dad.m.visible = false;
        if (d.t > 40) { d.st = 'with'; P.dad.m.visible = true; P.dad.x = FORK[0] + 6; P.dad.z = FORK[1] - 3; if (!st.met && !st.told) ch.dadTell(); else say('아버지가 돌아왔다 — 네가 먼저 찾았구나', null, 2.6); } }
      if (st.met && !st.told && st.atFork && st.lateT > 150 && d.st === 'with') { st.fetch = true; ch.dadTell(); } },
    dadTell() { if (st.told) return; st.told = true; st.by = 'dad'; if (st.talk) { st.talk = null; S.frozen = false; } closeChoice(); st.ask = null; SFX.page();
      say(st.met ? '아버지가 찾으러 왔다 — 모일 곳은 아버지가 홍범도에게 대신 전했다' : '아버지가 짐승 길로 앞질러 가 김좌진 부대 척후를 만나고 왔다 — 모일 곳은 아버지가 전했다', null, 4.6);
      ppl.talk(P.dad, '빈터에서 해 질 녘에 모인다. 동쪽 짐승 길로.', 3.4); c.later(2.4, () => ch.wrap()); },
    still(dt) { const busy = S.moving || st.talk || c.choosing() || (ch.inHide() >= 0 && S.crouch) || (st.ph === 'tree' && near(TREE, 3)) || ch.job();
      if (!busy) { st.stillT += dt; if (st.stillT > 15) { st.stillT = 0; say('연락원은 한곳에 머물지 않는다 — 부대가 기다린다!', null, 3); } } else st.stillT = 0; },
    job() { if (c.choosing() || S.frozen) return null;
      if (st.ph === 'brief' && dist(S.px, S.pz, P.hong.x, P.hong.z) < 3) return { key: 'mission', need: 0.6, label: '홍범도에게 길 받기', fn: () => ch.mission() };
      if (st.ph === 'out' || st.ph === 'back') for (let i = 0; i < HERBS.length; i++) { const h = HERBS[i]; if (!st.herbs.has(h.k) && dist(S.px, S.pz, h.x, h.z) < 2.0) return { key: 'herb' + i, need: 0.8, label: `약초 캐기 — ${h.n}`, fn: () => ch.herb(i) }; }
      if (st.ph === 'back' && st.passed[2] && !st.told && dist(S.px, S.pz, P.hong.x, P.hong.z) < 3) return { key: 'tell', need: 0.7, label: '홍범도에게 모일 곳 전하기', fn: () => ch.tell() };
      return null; },
    herb(i) { const h = HERBS[i]; if (st.herbs.has(h.k)) return; st.herbs.add(h.k); SFX.rustle(); say(`${h.n}을(를) 캐어 바구니에 — ${st.herbs.size}/3${st.herbs.size === 2 ? ' · 이제 「약초 캐는 아이」라고 해도 믿겠다' : ''}`, null, 2.6); },
    /* 군인 눈 밖으로 다음 숨을 곳: 지금 보는 쪽에 따라 */
    hideAim() { const leg = st.leg, hi = ch.inHide(), P4 = HIDES.map((h) => [h.x, h.z]), seq = leg === 1 ? [...P4, A_N] : [A_N, ...P4.slice().reverse()], at = (h) => (leg === 1 ? h : 4 - h);
      let i = 0; if (hi >= 0) i = at(hi) + 1; else { let bd = 1e9; seq.forEach((p, j) => { const d = dist(S.px, S.pz, p[0], p[1]); if (d < bd) { bd = d; i = j; } }); if (bd < 2.4 || (leg === 1 ? S.pz < seq[i][1] - 1 : S.pz > seq[i][1] + 1)) i++; }
      i = Math.min(i, seq.length - 1); const nx = seq[i], wait = hi >= 0 && ch.seesAt(nx[0], nx[1]) > 0.05, hn = leg === 1 ? (i <= 3 ? i : -1) : (i >= 1 ? 4 - i : -1);
      return { p: wait ? P4[hi] : nx, wait, i, hi, nx, hn }; },
    passAim() { if (st.talk) return [S.px, S.pz]; const leg = st.leg; if (st.gate && st.gateLeg === leg) return leg === 1 ? TALK2 : TALK1; return ch.hideAim().p; },
    padsVis() { const ph = st.ph, zone = (ph === 'out' && !st.passed[1] && S.pz < 72) || (ph === 'back' && !st.passed[2] && S.pz < 62);
      pads.hong.m.visible = ph === 'brief';
      HIDES.forEach((h, i) => { pads['h' + i].m.visible = zone && !st.talk; });
      HERBS.forEach((h, i) => { pads['e' + i].m.visible = (ph === 'out' || ph === 'back') && !st.herbs.has(h.k) && dist(S.px, S.pz, h.x, h.z) < 24; });
      pads.tree.m.visible = ph === 'tree' && !st.met && !near(TREE, 2.2);
      pads.talk1.m.visible = zone && ph === 'out' && !st.talk && S.px < 147 && S.pz > 45; pads.talk2.m.visible = zone && ph === 'back' && !st.talk && S.px < 147 && S.pz < 34;
      pads.aS.m.visible = false; pads.aN.m.visible = zone && ph === 'back' && S.pz < 25 && !S.crouch; },
    /* 아래 띠: 부대(왼쪽) — 검문 — 신호 나무(오른쪽) · 내 자리 · 남은 때 */
    gauge() { const g = $('gap'), on = (st.ph === 'out' || st.ph === 'back' || st.ph === 'tree') && !st.quizOn && !c.choosing(); g.style.display = on ? 'block' : 'none'; if (!on) return;
      const dEl = $('det'), dr = S.detOn && dEl && dEl.offsetHeight ? dEl.getBoundingClientRect() : null; g.style.bottom = dr ? Math.round(innerHeight - dr.top + 6) + 'px' : '';
      const z0 = st.colS >= 0 ? ch.headAt(st.colS)[1] : 104, zT = TREE[1], prog = clamp((z0 - S.pz) / Math.max(10, z0 - zT), 0, 1), jk = clamp((z0 - W[1]) / Math.max(10, z0 - zT), 0.15, 0.85);
      g.style.setProperty('--ic', "'🏃'"); g.querySelector('.z0').textContent = '부대'; const z1 = g.querySelector('.z1'); z1.textContent = '🚧 검문'; z1.style.left = (jk * 100 - 6) + '%'; g.querySelector('.z2').textContent = '신호 나무';
      g.querySelector('.mk').style.left = (4 + prog * 88) + '%'; const tk = ch.timeK(); g.querySelector('.fire').style.width = tk * 100 + '%'; g.className = 'gauge ' + (st.atFork ? 'far' : tk < 0.3 ? 'near' : 'ok');
      const hi = ch.inHide(), z = ch.inZone(), a = z ? ch.hideAim() : null;
      const lt = st.talk ? (st.talk.hold > 0 ? '붙잡혀 있다 — 군인이 보내 줄 때까지' : '군인이 묻는다 — 둘러대자') : st.gate && st.gateLeg === st.leg ? '가로막대가 올라갔다 — 지나가자'
        : z ? (hi >= 0 ? (S.crouch ? (a && a.wait ? (st.lookN ? '군인이 지게를 본다 — 그래도 다음 자리는 눈에 든다, 기다리자' : '군인이 이쪽(남쪽)을 본다 — 숨어서 기다리자') : '지금! 다음 숨을 곳으로') : 'C 로 엎드리자 — 숨을 곳에서 엎드리면 안 보인다') : S.crouch ? '엎드려 기어간다 — 군인이 보는 쪽(붉은 부채꼴)을 피해서' : S.px < 146.6 ? '길로 걸어가면 군인이 묻는다 — 숨어 가려면 동쪽 비탈에서 C' : '동쪽 비탈 — C 로 엎드려 숨을 곳을 따라')
        : st.ph === 'tree' ? (st.met ? '척후의 말을 듣자' : near(TREE, 2.6) ? (st.sig.on ? (st.sig.col === 'red' ? '붉은 천 — 지금 F!' : '흰 천 「누구냐」 — 붉은 천을 기다리자') : '척후가 천을 들 때까지') : '신호 나무로')
        : st.atFork && !st.told ? '부대가 갈림 바위에서 기다린다 — 서두르자!' : S.running ? '달린다' : '뛰어라 — 연락원은 멈추지 않는다';
      const fl = st.ph === 'back' ? `${st.carry === 'note' ? '📜 쪽지를 품에' : '🧠 외운 것을 머릿속에'} → 홍범도 · ${st.atFork ? `부대가 기다린 지 ${Math.round(st.lateT)}초` : '부대가 갈림 바위에 닿기 전에'}` : `🌿 바구니 ${st.herbs.size}/3 · ${st.atFork ? `부대가 갈림 바위에서 기다린 지 ${Math.round(st.lateT)}초` : '부대가 갈림 바위에 닿기 전에 모일 곳을'}`;
      g.querySelector('.lt').textContent = lt; g.querySelector('.fl').textContent = fl; },
    /* ───── 카메라 ───── */
    camAt() { const ph = innerWidth < innerHeight, py = H(S.px, S.pz), a = S.yaw, sa = Math.sin(a), ca = Math.cos(a);
      if (st.ph === 'done') return null;
      if (st.ph === 'brief') { const hx = P.hong.x, hz = P.hong.z, mx = (S.px + hx) / 2, mz = (S.pz + hz) / 2 + 2, my = H(mx, mz); return ph ? { pos: [mx - 4, my + 26, mz - 14], look: [mx, my, mz + 5], fov: 56 } : { pos: [mx - 5, my + 11, mz - 15], look: [mx, my + 0.5, mz + 2], fov: 50 }; }
      if (st.talk) { const dx = S.px - W[0], dz = S.pz - W[1], l = Math.hypot(dx, dz) || 1, mx = (S.px + W[0]) / 2, mz = (S.pz + W[1]) / 2, my = H(mx, mz); return ph ? { pos: [mx + dx / l * 13 + 3, my + 22, mz + dz / l * 13], look: [mx, my, mz - dz / l * 2], fov: 58 } : { pos: [mx + dx / l * 13 + 4, my + 10, mz + dz / l * 13], look: [mx, my + 0.8, mz], fov: 48 }; }
      if (ch.inZone()) { const mx = S.px * 0.62 + 141 * 0.38, mz = S.pz * 0.58 + W[1] * 0.42, my = H(mx, mz);
        return ph ? { pos: [mx + sa * 16, my + 46, mz + ca * 16], look: [mx + sa * 7, my - 2, mz + ca * 7], fov: 58 } : { pos: [mx + sa * 24 + 3, my + 30, mz + ca * 24], look: [mx, my - 1, mz], fov: 50 }; }
      if (st.ph === 'tree' && near(TREE, 14)) { const mx = (S.px + SCOUT0[0]) / 2 + 2, mz = (S.pz + SCOUT0[1]) / 2 + 1, my = H(mx, mz);
        return ph ? { pos: [mx + 4, my + 34, mz + 18], look: [mx, my, mz + 4], fov: 56 } : { pos: [mx + 6, my + 20, mz + 20], look: [mx, my + 1, mz], fov: 48 }; }
      if (ph) return { pos: [S.px + sa * 15, py + 36, S.pz + ca * 15], look: [S.px + sa * 5, py, S.pz + ca * 5], fov: 54 };
      return { pos: [S.px + sa * 20, py + 28, S.pz + ca * 20], look: [S.px - sa * 4, py, S.pz - ca * 4], fov: 46 }; },
    cine() { const ph = innerWidth < innerHeight;
      if (st.ph === 'brief' && st.t < 4.5) { const hx = P.hong.x, hz = P.hong.z; return { pos: [hx - 7, H(hx, hz) + 6, hz - 7], look: [hx + 1, H(hx, hz) + 1, hz + 1], fov: ph ? 60 : 46, snap: st.t < 0.1 }; }
      if (st.cineT > 0 && st.ph === 'out') return { pos: [W[0] + 9, H(W[0], W[1] + 30) + 9, W[1] + 30], look: [W[0], H(W[0], W[1]) + 1, W[1]], fov: ph ? 58 : 42 };
      if (st.ph === 'done') { const [hx, hz] = ch.headAt(st.east >= 0 ? st.east : st.colS), y = H(hx, hz); return { pos: [hx - 13, y + 10, hz + 13], look: [hx + 3, y + 1, hz - 4], fov: ph ? 62 : 46 }; }
      return null; },
    block(nx, nz) { if (nz > 122 || nz < -16) { say(nz < 0 ? '그 위 빈터는 척후들의 자리 — 신호 나무로 돌아가자' : '부대는 이쪽에 있다', 'r3edge', 2); return true; }
      if (nz > 26 && nz < 54 && (nx < 131.8 || nx > 156)) return true;
      if (nz > 38.7 && nz < 41.3 && nx > 131 && nx < 146.9 && !st.gate) { say('가로막대가 길을 막았다 — 군인 앞에서 둘러대거나, 동쪽 비탈 덤불로', 'r3pole', 2.4); return true; }
      return false; },
    tasks() { const L = [], ph = st.ph, PH = (k) => st.ph === k;
      L.push({ id: 'mission', req: true, t: '홍범도에게 길 받기', how: '홍범도 곁에 <b>가만히</b> 서면 길을 일러 준다', done: () => !PH('brief'), at: () => (PH('brief') ? [P.hong.x, P.hong.z] : null), tag: '🎖 홍범도' });
      L.push({ id: 'pass1', req: true, t: st.way[1] === 'hide' ? '검문 넘기 — 숨어서' : st.way[1] ? '검문 넘기 — 둘러대서' : '검문 넘기(가는 길)', wait: ph === 'brief',
        how: () => (st.talk ? '아래 카드에서 둘러댈 말을 고르자' : S.pz > 66 ? '숲길을 앞질러 북쪽으로 — 길목에 검문이 있다' : '동쪽 비탈 숨을 곳을 따라 <kbd>C</kbd> 로 기어가거나, 길로 걸어가 둘러대자 — 군인이 <b>지게를 볼 때</b> 움직인다'),
        done: () => st.passed[1], at: () => (PH('out') ? ch.passAim() : PH('tree') ? [S.px, S.pz] : null), tag: () => ch.passTag(1) });
      L.push({ id: 'tree', req: true, t: '신호 나무 — 김좌진 부대 척후 만나기', wait: !st.passed[1], how: () => (near(TREE, 2.6) ? '척후의 천이 <b>붉으면</b> <kbd>F</kbd> — 흰 천은 「누구냐」' : '붉은 천을 묶은 큰 나무 아래(노란 고리)에 서자'), done: () => !!st.carry || st.by === 'dad',
        at: () => (PH('out') && st.passed[1] ? [TREE[0], TREE[1]] : PH('back') ? [S.px, S.pz] : PH('tree') ? (st.met ? [P.sc.x, P.sc.z] : near(TREE, 2.6) && st.sig.on ? [P.sc.x, P.sc.z] : TREE) : null), tag: () => (PH('tree') && near(TREE, 2.6) && st.sig.on && !st.met ? (st.sig.col === 'red' ? '🚩 붉은 천 — 지금 F!' : '🏳 흰 천 — 누구냐?') : st.met ? '🧭 김좌진 부대 척후' : '🌲 신호 나무') });
      L.push({ id: 'pass2', req: true, t: st.way[2] === 'hide' ? '검문 다시 넘기 — 숨어서' : st.way[2] ? '검문 다시 넘기 — 둘러대서' : '검문 다시 넘기(오는 길)', wait: !st.carry,
        how: () => (st.talk ? '아래 카드에서 둘러댈 말을 고르자' : '숨어 가거나 둘러대자 — 이번엔 남쪽으로' + (st.carry === 'note' ? ' · 품에 쪽지가 있다' : '')), done: () => st.passed[2], at: () => (PH('back') ? (st.passed[2] ? [S.px, S.pz] : S.pz < 16 ? A_N : ch.passAim()) : null), tag: () => ch.passTag(2) });
      L.push({ id: 'tell', req: true, t: '홍범도에게 모일 곳 전하기', wait: !st.passed[2], how: () => (st.quizOn ? '외워 온 것을 고르자' : '홍범도 곁에 <b>가만히</b> 서자' + (st.carry === 'mind' ? ' — 외운 셋을 말한다' : '')), done: () => PH('done'),
        at: () => (st.told ? [S.px, S.pz] : PH('back') && st.passed[2] ? [P.hong.x, P.hong.z] : null), tag: () => (st.atFork ? '🎖 홍범도 — 갈림 바위에서 기다린다' : '🎖 홍범도 — 모일 곳') });
      L.push({ id: 'herb', req: false, t: '약초 캐기 — 바구니 채우기', n: () => [st.herbs.size, 3], how: '반짝이는 풀 곁에 <b>가만히</b> — 바구니가 차야 「약초 캐는 아이」를 믿는다', done: () => st.herbs.size >= 3, gone: () => (st.passed[1] || ph === 'tree') && st.herbs.size < 3 && ph !== 'back',
        at: () => { if (!PH('out') || st.passed[1]) return null; let b = null, bd = 1e9; for (const h of HERBS) if (!st.herbs.has(h.k)) { const d = dist(S.px, S.pz, h.x, h.z); if (d < bd) { bd = d; b = [h.x, h.z]; } } return b; }, tag: '🌿 약초' });
      L.push({ id: 'peek', req: false, t: '빈터의 연기 살펴보기', how: '<kbd>Space</kbd> 꾹 — 북쪽 숲 위로 가는 연기 하나', done: () => st.peek, gone: () => !st.peek && (st.passed[2] || st.told), wait: !st.carry, at: () => (PH('back') && !st.peek && S.pz < 30 ? CLEAR : null), tag: '🔥 빈터의 연기' });
      return L; },
    passTag(leg) { if (st.talk) return '🚧 검문 — 둘러대기'; if (st.gate && st.gateLeg === leg) return '🚧 가로막대가 올라갔다 — 지나가자'; if (leg === 1 && S.pz > 74) return '🌲 숲길 — 검문 쪽으로';
      const a = ch.hideAim(); if (a.hi >= 0 && !S.crouch) return `${HIDES[a.hi].ic} ${HIDES[a.hi].n} — C 엎드려 숨기`;
      if (a.wait) return st.lookN ? '🤫 기다리기 — 다음 자리는 아직 눈에 든다' : '🤫 숨어서 기다리기 — 군인이 지게를 볼 때';
      if (a.hn >= 0) { const h = HIDES[a.hn]; return `${h.ic} ${h.n} 뒤로${a.hi >= 0 ? ' — 지금!' : ''}`; } return leg === 1 ? '🌲 숲길로 — 검문 너머' : '🌲 부대 쪽으로'; },
    tags(put) { const ph = st.ph; if (ph === 'done') return;
      if (ph !== 'brief' && dist(S.px, S.pz, P.hong.x, P.hong.z) > 5 && dist(S.px, S.pz, P.hong.x, P.hong.z) < 70 && P.hong.m.visible) put(P.hong.x, H(P.hong.x, P.hong.z) + 2.8, P.hong.z, `홍범도 부대<small>${st.atFork ? '갈림 바위에서 기다린다' : '쉬엄쉬엄 올라온다'}</small>`, st.atFork ? 'hot' : '');
      if ((ph === 'out' || ph === 'back') && dist(S.px, S.pz, W[0], W[1]) < 60 && !st.talk) { const ok = st.lookN && st.checking; put(W[0], H(W[0], W[1]) + 3.4, W[1], `🚧 검문<small>${ok ? '군인이 지게를 본다 — 지금!' : (ph === 'out' ? '이쪽(남쪽)을 본다' : '남쪽을 본다 — 등 뒤는 괜찮다')}</small>`, ok ? 'good' : ph === 'out' ? 'hot' : ''); }
      if (ph === 'out' || ph === 'back') for (const w of st.wood) if (w.u.on && w.st !== 'go' && dist(S.px, S.pz, w.u.x, w.u.z) < 50) put(w.u.x, H(w.u.x, w.u.z) + 2.6, w.u.z, w.st === 'check' ? '🪵 나무꾼<small>군인이 지게를 뒤진다</small>' : '🪵 나무꾼<small>검문으로 내려온다</small>', '');
      if (ph === 'out' && !st.passed[1]) for (const h of HERBS) if (!st.herbs.has(h.k) && dist(S.px, S.pz, h.x, h.z) < 26 && dist(S.px, S.pz, h.x, h.z) > 2) put(h.x, H(h.x, h.z) + 1.5, h.z, `🌿 ${h.n}`, 'good');
      if (ph === 'tree' && !st.met) { put(TREE[0] + 0.6, H(TREE[0], TREE[1]) + 5, TREE[1] - 3.2, '🌲 신호 나무<small>붉은 천 매듭</small>'); if (st.sig.on) put(P.sc.x, H(P.sc.x, P.sc.z) + 3.6, P.sc.z, st.sig.col === 'red' ? '🚩 붉은 천<small>지금 F 로 답하라</small>' : '🏳 흰 천<small>누구냐?</small>', st.sig.col === 'red' ? 'hot' : ''); }
      if (ph === 'back' && (st.atFork || dist(S.px, S.pz, FORK[0], FORK[1]) < 30)) put(FORK[0] + 3.2, H(FORK[0], FORK[1]) + 3, FORK[1] - 1.4, '🪨 갈림 바위<small>동쪽 짐승 길</small>', ''); },
    mini(g, k, X, Z) { g.setLineDash([4, 4]); g.lineWidth = 2.2; g.strokeStyle = 'rgba(240,220,170,.8)'; g.beginPath(); g.moveTo(X(COLP[1][0]), Z(COLP[1][1])); for (const p of [...COLP.slice(2), [140, 52], [139.6, 40], [138.8, 20], TREE]) g.lineTo(X(p[0]), Z(p[1])); g.stroke();
      g.strokeStyle = 'rgba(138,208,138,.9)'; g.beginPath(); g.moveTo(X(FORK[0]), Z(FORK[1])); for (const p of EASTP.slice(1)) g.lineTo(X(p[0]), Z(p[1])); g.stroke(); g.setLineDash([]);
      g.strokeStyle = '#e04a30'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(X(132), Z(40)); g.lineTo(X(146.6), Z(40)); g.stroke();
      g.fillStyle = '#8ad08a'; for (const h of HIDES) { g.beginPath(); g.arc(X(h.x), Z(h.z), 2.6, 0, 6.28); g.fill(); }
      g.fillStyle = '#ffcf4d'; g.beginPath(); g.arc(X(TREE[0]), Z(TREE[1]), 4, 0, 6.28); g.fill();
      g.fillStyle = '#e8e2d2'; g.beginPath(); g.arc(X(CLEAR[0]), Z(CLEAR[1]), 3, 0, 6.28); g.fill();
      g.fillStyle = '#b8e070'; for (const h of HERBS) if (!st.herbs.has(h.k)) { g.beginPath(); g.arc(X(h.x), Z(h.z), 2.2, 0, 6.28); g.fill(); }
      if (P.hong && P.hong.m.visible) { g.fillStyle = '#7ad07a'; g.beginPath(); g.arc(X(P.hong.x), Z(P.hong.z), 4, 0, 6.28); g.fill(); } },
    /* ───── 끝 ───── */
    finish() { if (st.done) return; st.done = true; S.frozen = false; const B = S.band, by = st.by || 'dad', late = Math.round(st.lateT), n = st.herbs.size, qn = st.quiz.reduce((s, q) => s + q, 0);
      if (by === 'me') { if (late <= 1) band('troop', 3, '모일 곳이 제때 닿았다 — 부대가 곧장 숲으로'); else { band('hunger', Math.min(6, Math.round(late / 10)), '부대가 갈림 바위에서 떨며 기다렸다'); if (late > 30) band('troop', -2, '오래 기다리다 지친 사람들이 처졌다'); } }
      else { band('troop', -3, '연락원 없이 오래 기다렸다'); band('trace', 2, '아버지가 바삐 다녀오며 발자국을 남겼다'); band('hunger', 4, '갈림 바위에서 오래 기다렸다'); }
      if (n) band('hunger', -n, `바구니의 ${[...st.herbs].map((k) => HERBS.find((h) => h.k === k).n).join(' · ')} — 저녁 국거리`);
      if (st.carry === 'mind' && by === 'me' && qn === 3) band('trace', -2, '쪽지 없이 외워 왔다 — 남은 종이가 없다');
      if (st.peek && by === 'me') band('troop', 1, '빈터를 제 눈으로 보아 홍범도가 망설이지 않았다');
      const ok = by === 'me' && late <= 25 && (st.carry !== 'mind' || qn >= 2), clean = !st.seen && !st.noteFound;
      const head = by === 'dad' ? (st.met ? '모일 곳을 찾았지만 늦었다 — 아버지가 대신 전했다' : '다른 부대를 찾지 못했다 — 아버지가 짐승 길로 대신 다녀왔다')
        : ok && clean && late <= 1 ? '검문을 넘어 다른 부대를 찾고, 모일 곳을 제때 전했다' : ok ? (st.seen || st.noteFound ? '검문에서 의심을 샀지만, 모일 곳을 전했다' : '다른 부대를 찾아 모일 곳을 전했다') : late > 25 ? '모일 곳을 전했다 — 부대가 갈림 바위에서 오래 기다렸다' : '모일 곳을 전했다 — 외운 것이 헷갈렸다';
      const wn = { hide: '숨어서', talk: '둘러대서', seen: '들켰다가 둘러대서' }, sn = { herbOk: '「약초 캐는 아이」', herbThin: '「약초 캐는 아이」(빈 바구니)', grandma: '「할머니 댁」', silent: '말없이 고개 숙임' };
      T.met = Math.max(T.met || 0, st.met ? 1 : 0);
      T.r3 = { head, ok, herbs: n, way1: st.way[1] || 'none', way2: st.way[2] || 'none', story1: st.story[1] || 'none', story2: st.story[2] || 'none', sig: st.sigRes || 'none', carry: st.carry || 'none', quiz: st.carry === 'mind' ? qn : -1, noteFound: st.noteFound ? 1 : 0, peek: st.peek ? 1 : 0, seen: st.seen, late, by };
      const w1 = st.way[1], w2 = st.way[2];
      c.endChapter({ b0: st.b0, t0: st.t0, head,
        marks: [{ t: `바구니 ${n}/3`, ok: n >= 2 }, { t: w1 ? `가는 검문 — ${wn[w1]}` : '가는 검문 — 못 넘음', ok: w1 === 'hide' || st.story[1] === 'herbOk' }, { t: st.met ? (st.sigRes === 'ok' ? '붉은 천에 맞춰 답했다' : '척후가 먼저 알아봤다') : '척후를 못 만남', ok: st.sigRes === 'ok' },
          { t: w2 ? `오는 검문 — ${wn[w2]}` : '오는 검문 — 못 넘음', ok: w2 === 'hide' || st.story[2] === 'herbOk' }, { t: st.carry === 'mind' ? `외운 것 ${qn}/3` : st.carry === 'note' ? (st.noteFound ? '쪽지를 군인이 봄' : '쪽지를 지켰다') : '—', ok: st.carry === 'mind' ? qn === 3 : st.carry === 'note' && !st.noteFound }, { t: late <= 1 && by === 'me' ? '부대가 닿기 전에' : `부대가 ${late}초 기다림`, ok: late <= 1 && by === 'me' }],
        lines: [`홍범도에게 길을 받고, 아버지(강 포수)의 약초 바구니를 들고 숲길을 앞질러 달렸다${n ? ` — ${[...st.herbs].map((k) => HERBS.find((h) => h.k === k).n).join(' · ')}을(를) 캤다` : ''}`,
          w1 ? `가는 길 검문 — ${w1 === 'hide' ? '동쪽 비탈 바위 · 덤불 · 쓰러진 나무 뒤로, 군인이 나무꾼 지게를 볼 때 숨어서 넘었다' : `${w1 === 'seen' ? '숨어 가다 들켜 ' : ''}${sn[st.story[1]] || '둘러대기'}로 넘었다`}` : '검문을 넘지 못했다',
          st.met ? `신호 나무 — ${st.sigRes === 'ok' ? '붉은 천에 맞춰 F 로 답해' : '서로 알아보느라 늦었지만'} 김좌진 부대 척후를 만났다 · 모일 곳: ${MEET}` : '신호 나무의 척후를 만나지 못했다',
          st.carry ? `${st.carry === 'note' ? '쪽지를 품에 넣고' : '쪽지 없이 외워서'} 돌아왔다 — ${w2 ? (w2 === 'hide' ? '돌아오는 검문도 숨어서 넘었다' : `돌아오는 검문은 ${w2 === 'seen' ? '들켰다가 ' : ''}${sn[st.story[2]] || '둘러대기'}로`) : '검문을 다시 넘지 못했다'}${st.noteFound ? ' · 군인이 쪽지를 펴 보았다(약초 종이인 줄 알았다)' : ''}` : '',
          by === 'dad' ? (st.met ? '돌아오는 길이 늦어 아버지가 찾으러 왔다 — 모일 곳은 아버지가 전했다' : '부대가 갈림 바위에서 오래 기다리자 아버지가 짐승 길로 앞질러 가 척후를 만나고 왔다') : `홍범도에게 ${st.carry === 'mind' ? `외워 온 것을 말했다(${qn}/3 맞음)` : '쪽지를 건넸다'} — ${late <= 1 ? '부대가 갈림 바위에 닿기 전이었다' : `부대가 ${late}초 기다린 뒤였다`}`,
          '부대는 갈림 바위에서 동쪽 짐승 길로 — 검문을 크게 돌아 숲속 빈터로 갔다'].filter(Boolean),
        pass: [`👥 부대 ${Math.round(B.troop)} — 소식이 제때 닿은 만큼 · 👣 흔적 ${Math.round(B.trace)} — 검문에서 남긴 의심 · 🍚 배고픔 ${Math.round(B.hunger)}`, '4막에서 쓰는 것: 검문 넘기 · 지름길 — 어랑촌 한낮, 홍범도 부대로 소식을 들고 달린다'],
        hist: '역사 한 줄: 김좌진 · 홍범도 등이 이끄는 독립군 연합 부대가 청산리 일대에서 일본군을 크게 이겼다(교과서 — 4막).<br><small>나(강 포수의 아이) · 아버지(강 포수) · 약초 바구니 · 숲길의 검문과 군인 · 나무꾼 · 신호 나무와 붉은 천 · 김좌진 부대 척후 · 모일 곳(빈터 · 해 질 녘 · 짐승 길) · 쪽지 · 홍범도의 말, 그리고 모든 숫자는 놀이로 꾸민 것이다. 부대들이 언제 · 어느 길로 옮겨 어디서 모였는지, 누가 소식을 날랐는지는 교과서에 나오지 않는다.</small>', delay: 0.4 }); },
    dispose() { const g = $('gap'); if (g) { g.style.display = 'none'; g.style.bottom = ''; const z1 = g.querySelector('.z1'); if (z1) z1.style.left = '34%'; } if (st.wcrowd) { st.wcrowd.clear(); st.wcrowd.flush(0, 0); } S.frozen = false; S.detOn = false;
      for (const o of st.props) if (o) scene.remove(o); for (const s of st.smokes) s.on = false; for (const [m, i] of st.hidT || []) { try { m.setVisibleAt(i, true); } catch (e) { /* 그대로 */ } } } };
  return ch;
}
