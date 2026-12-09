/* 5막 1장 「마을로 달려가다」 (1920년 겨울 · 첫눈 내린 새벽 · 봉오동 골짜기 마을들) — 설계 「큰판셋 v1」 B-9 1장
   「청산리에서 진 군대가 돌아오며, 독립군을 도운 마을들을 뒤지러 온다는 소식. 앞질러 달려가 알린다. 세 마을을 다 돌 시간은 없다.」
   차례: 학교 마당 — 강 포수의 소식 → 어느 마을부터? (마을마다 👣 흔적 · 강에서 가까움을 보고 고른다 — 「흔적이 많이 남은 마을부터 위험하다」)
        → 새벽 달리기: 마을마다 종 치기(제때 알림) · 종소리를 못 들은 집 문 두드리기 · 혼자 못 걷는 사람 업기(느리다) · 사람들 줄 이끌고 산길로 · 곳간 곡식 숨기기
        → 수색대가 마을 어귀에 닿기 전에 종을 못 치면 「늦었다」: 사람들은 북봉의 연기 신호를 보고 스스로 산에 올랐고, 마을은 비었다
        → 산 위 마을 사람들 곁에서 해 뜨는 골짜기를 내려다본다(멀리서만 — 빈 마을에 가는 연기, 사람은 없다).
   위험 차례(이 판의 규칙): 마을마다 👣 = 흔적 표시. 상촌 = 부대가 살던 마을(흔적 40↑ 이면 👣👣, 25↑ 이면 👣, 3막에 못 지운 흔적 둘↑ 이면 👣 더),
        중촌 = 3막에 큰길로 행군했으면 👣 · 흔적 55↑ 이면 👣 더, 하촌 = 4막(청산리)에서 갑산촌 · 쉬구에 흔적을 남겼으면 👣 · 흔적 60↑ 이면 👣 더.
        위험 = 👣 × 2 + 강에서 가까움(하촌 2 · 중촌 1 · 상촌 0) — 같으면 강에 가까운 마을이 먼저. 수색대는 위험한 차례로 42초 · 84초 · 120초에 어귀에 닿는다
        (흔적 38 기준 — 흔적이 많을수록 빨리 온다: × (1 + (38 − 흔적) × 0.008), 0.82 ~ 1.15).
   가만히 있어도 끝난다: 강 포수가 정해 주고 · 첫 마을에 대신 달려가고(마을 +3 만) · 이웃이 혼자 못 걷는 사람을 업고 · 마을 사람들이 스스로 오르고 · 강 포수가 산으로 부른다.
   넘기는 값: saved · savedNames · order · helped · grain · b51{ pick, rank, foot, by, led, knock }. 교과서에 나오지 않는 일(싸움 뒤 마을을 뒤진 일)은 멀리서만, 사람이 다치지 않게.
   숫자 · 이름 · 종 · 곳간 · 연기 신호는 놀이로 꾸민 것. 한 줄 가운데 슬래시 두 개 주석 금지. */
import { clamp, dist, canvasTex, tone } from '../scene/kit.js';
import { bellRig } from './art1920.js?v=1';

export const START = [182, 272], KANG = [184.5, 267.5], SIGNAL = [206, 116];
export const D = [42, 84, 120];
const NEAR = { sang: 0, jung: 1, ha: 2 }, FAR = ['멀다', '중간', '가깝다'];
/* 마을 셋: 종 · 곳간 · 산길(어귀 → 위) · 문 두드릴 집(종소리를 못 들은 집) · 혼자 못 걷는 사람 · 수색대가 멈춰 서는 어귀 */
export const VD = {
  sang: { name: '상촌', bell: [188, 206], gran: [172, 214], cx: 184, knock: [1, 2, 5], path: [[196, 214], [214, 214], [230, 222], [244, 230]], gate: [136, 236], gateName: '서쪽 산길',
    home: ['mw', '', 'mk', 'wk', 'm', 'we', 'm', 'w'], who: { h: 1, key: 'kim', name: '김 노인', ex: {}, look: { shirt: 0xeeeadc, pants: 0xdcd6c6, hat: 'paeraengi' }, say: '무릎이 시원찮아서… 이 눈길은 혼자 못 가겠네.', thank: '고맙네. 예순 해 산 골짜기를 업혀서 떠나는구먼.' }, son: '김 노인 아들' },
  jung: { name: '중촌', bell: [190, 382], gran: [184, 398], cx: 190, knock: [0, 4], path: [[205, 372], [215, 364], [225, 356], [233, 350]], gate: [236, 432], gateName: '동쪽 비탈',
    home: ['', 'mw', 'wk', 'm', 'we'], who: { h: 0, key: 'kid', name: '순덕이', ex: { name: '순덕이', role: '중촌 아이' }, look: { shirt: 0xf0e8d4, pants: 0xd8d0bc, hat: 'braid', small: 0.72 }, say: '발이 얼어서… 못 걷겠어요.', thank: '형 등이 따뜻해요.' }, son: '순덕이 아버지' },
  ha: { name: '하촌', bell: [176, 452], gran: [172, 440], cx: 172, knock: [0, 2], path: [[160, 450], [150, 444], [140, 438], [131, 432]], gate: [178, 520], gateName: '강 쪽 어귀',
    home: ['mw', 'w', '', 'mk'], who: { h: 2, key: 'vilw', name: '하촌 할머니', ex: { name: '하촌 할머니', role: '하촌 사람' }, look: { shirt: 0xf4f0e4, pants: 0xe6e0d0, hat: 'bun', chima: true }, say: '아이고, 이 다리로 저 눈 비탈을 어찌 오르나.', thank: '아이고, 고맙구먼. 복 받을 게야.' }, son: '할머니 손자' } };
const KEYS = ['sang', 'jung', 'ha'];
const VNAME = { sang: '상촌', jung: '중촌', ha: '하촌' };
/* 받침에 맞춘 토씨: jo('할머니', '을', '를') → '할머니를' */
const jo = (w, a, b) => { const c0 = w.charCodeAt(w.length - 1) - 0xac00; return w + (c0 >= 0 && c0 < 11172 && c0 % 28 ? a : b); };

export default function b51(c) {
  const { S, say, cmd, band, pad, pads, put, ppl, choose, SFX, H, scene, THREE, card, army, fx } = c;
  const st = { ph: 'brief', t: 0, tr: 0, b0: null, t0: null, pick: null, pickBy: null, rank: [], foot: {}, near: NEAR, why: {}, order: [], helped: 0, grain: 0, carry: null, carryM: null, prev: null, kang: null, upT: 0, watchT: 0, endT: 0, chT: 0, lightI: -1, smokes: [], blockT: 0, gk: null, flakes: null };
  const P = {}, V = {}, $ = (id) => document.getElementById(id);
  const has = (n) => n && c.ART[n];
  const mute = c.MUTE;
  const bell = () => { if (mute) return; tone(784, 770, 1.6, 'sine', 0.12); tone(1176, 1160, 1.1, 'sine', 0.05, 0.01); tone(392, 390, 1.8, 'sine', 0.06); };
  const ch = {
    id: 'b51', title: '마을로 달려가다', when: '1920년 겨울 · 첫눈 내린 새벽', place: '봉오동 골짜기 마을들', len: 300, region: [110, 160, 270, 540], miniR: [104, 150, 276, 540], zones: ['sang', 'jung', 'ha', 'mok', 'jang', 'refuge', 'north'], yaw: Math.PI,
    goal: '수색대가 오기 전에 — 세 마을에 달려가 알리고, 사람들을 산으로', idle: '눈 내린 새벽',
    get st() { return st; }, V, VD, D,
    start() {
      st.b0 = { ...S.band }; st.t0 = { ...S.tags };
      S.px = START[0]; S.pz = START[1]; S.pdir2 = Math.PI;
      ch.danger(); ch.dawn(0); ch.snow(); ch.dressWinter(); ch.clearTrees();
      for (const k of KEYS) ch.makeVillage(k);
      P.kang = ppl.cast('kang', KANG[0], KANG[1], -Math.PI * 0.8, { speed: 6.6 }); P.kang.look = 'me'; P.kang.quiet = true;
      P.gu = ppl.cast('gu', 178.5, 268, Math.PI / 2); P.gu.look = 'me'; P.gu.quiet = true;
      /* 하촌으로 올라오는 횃불 줄(강 쪽) — 처음부터 멀리 보인다 */
      ch.enemy('ha', true);
      pad('kang', KANG[0] - 1.6, KANG[1] + 1.4, 0xffcf4d, 2.2);
      st.lamp = new THREE.PointLight(0xffc890, 14, 14, 1.6); scene.add(st.lamp);
      const lose = S.tags.a4 && S.tags.a4.lose;
      c.later(0.6, () => say(lose ? '청산리에서 흩어졌던 사람들이 겨울 들어 겨우 다시 모였다 — 그런데 새벽에 강 포수가 달려왔다' : '첫눈이 내린 새벽 — 강 포수가 숨을 몰아쉬며 학교 마당으로 왔다', null, 4));
      c.later(4.8, () => say('강 포수(노란 고리)에게 가자', 'kgo', 3));
    },
    /* 마을마다 👣 흔적 표시 · 위험 차례 · 수색대가 닿는 때 */
    danger() { const T = S.tags, tr = S.band.trace, a4t = (T.a4 && T.a4.tags) || {}, left = T.eraseAll != null ? T.eraseAll - (T.erased || 0) : 1;
      const f = st.foot;
      f.sang = clamp((tr >= 40 ? 2 : tr >= 25 ? 1 : 0) + (left >= 2 ? 1 : 0), 0, 3);
      f.jung = clamp((T.route === 'road' ? 1 : 0) + (tr >= 55 ? 1 : 0), 0, 3);
      f.ha = clamp((a4t.trace_gapsan || a4t.trace_shigu ? 1 : 0) + (tr >= 60 ? 1 : 0), 0, 3);
      st.why.sang = `부대가 살던 마을${f.sang >= 2 ? ' — 흔적이 많이 남았다' : f.sang ? ' — 흔적이 조금 남았다' : ' — 흔적을 잘 지웠다'}${left >= 2 ? ` (가을에 못 지운 표시 ${left}곳)` : ''}`;
      st.why.jung = T.route === 'road' ? '가을에 큰길로 행군하며 지나간 길목 — 발자국이 남았다' : `부대가 드나들던 길목${f.jung ? ' — 흔적이 남았다' : ' — 흔적은 적다'}`;
      st.why.ha = a4t.trace_gapsan || a4t.trace_shigu ? '청산리에서 돌아올 때 하촌 나루로 건너왔다 — 발자국이 남았다' : `강 나루 바로 위 마을${f.ha ? ' — 흔적이 남았다' : ' — 흔적은 적다'}`;
      const sc = (k) => f[k] * 2 + NEAR[k];
      st.rank = KEYS.slice().sort((a, b) => sc(b) - sc(a) || NEAR[b] - NEAR[a]);
      st.fast = clamp(1 + (38 - tr) * 0.008, 0.82, 1.15); st.dl = {}; st.rank.forEach((k, i) => { st.dl[k] = Math.round(D[i] * st.fast); }); st.dmax = st.dl[st.rank[2]]; },
    /* 겨울 새벽 빛: k 0(푸른 새벽) → 1(해가 막 솟음) */
    dawn(k) { const m = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), k).getHex();
      c.setLight({ sun: [m(0xb8c8ff, 0xffd2a8), 0.85 + k * 0.85], hemi: [m(0x8494c0, 0xe4e8f2), 0.95 + k * 0.15, m(0x8a90a8, 0xb8b2a8)], fog: [m(0x5e6e92, 0xdcd4d4), 70 + k * 60, 330 + k * 230], sky: [m(0x16244a, 0x6a90c4), m(0x4a5a86, 0xf4ccb4), m(0xa8b8ff, 0xffd6a4), [0.72, 0.02 + k * 0.2, 0.3], 0.3 + k * 0.4], clouds: [m(0x7a86a8, 0xf4e2dc), 0.7], exp: 1.04 - k * 0.08 });
      if (st.lamp) st.lamp.intensity = Math.max(0, 1 - k * 1.6) * 14;
      ch.sunOff = [80, 18 + k * 44, -24]; },
    /* 내리는 눈(카메라 둘레 상자) */
    snow() { const N = c.LITE ? 380 : 900, BOX = 38, HH = 22, pos = new Float32Array(N * 3), sd = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) { sd[i * 3] = (Math.random() - 0.5) * BOX * 2; sd[i * 3 + 1] = Math.random() * HH; sd[i * 3 + 2] = (Math.random() - 0.5) * BOX * 2; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const tex = canvasTex(32, 32, (q) => { const r = q.createRadialGradient(16, 16, 0, 16, 16, 15); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.5, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = r; q.fillRect(0, 0, 32, 32); });
      const pts = new THREE.Points(g, new THREE.PointsMaterial({ map: tex, size: 0.32, sizeAttenuation: true, transparent: true, depthWrite: false, opacity: 0.85, color: 0xffffff })); pts.frustumCulled = false; pts.renderOrder = 4; scene.add(pts);
      st.flakes = { pts, pos, sd, N, BOX, HH, g }; },
    snowStep(dt) { const F = st.flakes; if (!F) return; const cm = c.cam.position, w = Math.sin(S.t * 0.3) * 0.6;
      for (let i = 0; i < F.N; i++) { let y = F.sd[i * 3 + 1] - (0.9 + (i % 5) * 0.12) * dt; if (y < 0) y += F.HH; F.sd[i * 3 + 1] = y; const o = i * 3; F.pos[o] = cm.x + F.sd[o] + Math.sin(S.t * 0.7 + i) * 0.4 + w * (y / F.HH); F.pos[o + 1] = cm.y - 14 + y; F.pos[o + 2] = cm.z + F.sd[o + 2]; }
      F.g.attributes.position.needsUpdate = true; },
    /* 겨울: 눈 덮인 솔 · 앙상한 나무 몇 그루(마을 둘레) · 북봉의 연기 신호 */
    dressWinter() { const hash = (i) => { const s = Math.sin(i * 91.7 + 13.3) * 43758.5453; return s - Math.floor(s); };
      const pine = c.firstArt('pine_snow', 'cs_spruce_snow', 'bo_pine'), bare = c.firstArt('tree_bare_snow', 'tree_bare', 'bo_birch'), A = [], B = [];
      const busy = (x, z) => Object.values(c.VILLAGES).flat().some((h) => dist(x, z, h[0], h[1]) < 10) || KEYS.some((k) => { const d = VD[k]; return dist(x, z, d.bell[0], d.bell[1]) < 8 || dist(x, z, d.gran[0], d.gran[1]) < 8 || d.path.some((p) => dist(x, z, p[0], p[1]) < 6); }) || Math.abs(c.mainD(x, z)[0]) < 6 || dist(x, z, START[0], START[1]) < 12 || dist(x, z, 186, 242) < 12;
      for (let i = 0; i < 700 && A.length + B.length < 40; i++) { const k = KEYS[i % 3], d = VD[k], a = hash(i) * 6.283, r = 22 + hash(i + 40) * 30, x = d.bell[0] + Math.cos(a) * r, z = d.bell[1] + Math.sin(a) * r; if (busy(x, z) || c.slopeAt(x, z) > 1.0) continue; (i % 3 ? A : B).push([x, H(x, z) - 0.2, z, 0.8 + hash(i + 7) * 0.4, hash(i + 3) * 6]); }
      if (has(pine) && A.length) c.artInst(scene, pine, A); if (has(bare) && B.length) c.artInst(scene, bare, B);
      st.signal = c.smokeColumn(scene, SIGNAL[0], SIGNAL[1], { h: 46, col: 0xe8e8ec, n: 10, w: 3.2 }); st.signal.on = false; },
    /* 산길 · 산 위 모이는 자리의 나무를 잠시 감춘다(줄이 보이게) — 장이 끝나면 되돌린다 */
    clearTrees() { const F = c.forest; st.hidT = []; if (!F || !F.tiles) return; const segs = [];
      for (const k of KEYS) { const p = VD[k].path; for (let i = 0; i < p.length - 1; i++) segs.push([p[i], p[i + 1]]); }
      const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1); return dist(x, z, a[0] + dx * t, a[1] + dz * t); };
      const near = (x, z) => segs.some(([a, b]) => segD(x, z, a, b) < 6) || KEYS.some((k) => { const t = VD[k].path[VD[k].path.length - 1]; return dist(x, z, t[0], t[1]) < 9; });
      for (const T of F.tiles.values()) { if (!T.tree || !T.tree.length) continue;
        T.tree.forEach((e, i) => { const t = e[1]; if (!near(t[0], t[2])) return; const L = [[T.mTree, i], [T.mMid, T.mid ? T.mid.findIndex((q) => q[1] === t) : -1], [T.mFar, T.far ? T.far.findIndex((q) => q[1][0] === t[0] && q[1][2] === t[2]) : -1]];
          for (const [m, j] of L) if (m && j >= 0 && m.setVisibleAt) { try { m.setVisibleAt(j, false); st.hidT.push([m, j]); } catch (er) { /* 그대로 */ } } }); } },
    /* 마을 하나: 종 · 집과 사람 · 혼자 못 걷는 사람 · 곳간 · 산길 · 고리 */
    makeVillage(k) { const d = VD[k], hs = c.VILLAGES[k];
      const v = V[k] = { k, d, P: c.path(d.path), rung: false, by: null, rungT: 0, late: false, visited: false, arr: false, knocked: new Set(), knockT: {}, members: [], s: 0, ledS: 0, led: false, self: false, up: false, upN: 0, gran: false, en: null, dl: st.dl[k], houses: [], chim: [] };
      v.houses = hs.map(([x, z], i) => ({ i, x, z, dx: x + (x < d.cx ? 5.5 : -5.5), dz: z, knock: d.knock.includes(i), woke: false, ppl: [] }));
      if (k === 'sang') v.chim = c.chimneys.slice(0, 8); else if (k === 'jung') v.chim = c.chimneys.slice(8, 13);
      /* 종: 나무 기둥 둘 · 가로대 · 쇠북(종) · 가로대 위 눈 */
      const rig = bellRig(), g = rig ? rig.g : new THREE.Group(), piv = rig ? rig.piv : new THREE.Group(); if (!rig) { const wood = new THREE.MeshStandardMaterial({ color: 0x6a4a30, roughness: 0.9 }), snowM = new THREE.MeshStandardMaterial({ color: 0xf4f6fa, roughness: 1 });
      for (const sx of [-0.75, 0.75]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.7, 8), wood); p.position.set(sx, 1.35, 0); p.castShadow = true; g.add(p); }
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 0.16), wood); bar.position.y = 2.66; g.add(bar); const cap = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.07, 0.22), snowM); cap.position.y = 2.76; g.add(cap);
      piv.position.y = 2.6; g.add(piv);
      const bm = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, 0.56, 14, 1, true), new THREE.MeshStandardMaterial({ color: 0x8a6a3a, metalness: 0.55, roughness: 0.45, side: THREE.DoubleSide })); bm.position.y = -0.36; bm.castShadow = true; piv.add(bm);
      const top = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 6, 0, 6.283, 0, 1.6), bm.material); top.position.y = -0.08; piv.add(top); }
      g.position.set(d.bell[0], H(d.bell[0], d.bell[1]), d.bell[1]); g.rotation.y = 0.4; scene.add(g); v.bellM = piv; v.swing = 0;
      /* 곳간: 헛간 · 쌀가마 더미 — 숨기면 가마가 묻히고 짚더미가 덮는다 */
      const shed = c.firstArt('bo_shed', 'cs_loghouse'); if (has(shed)) c.putArt(shed, d.gran[0] - 2.6, d.gran[1], Math.PI / 2, 0.8);
      const sp = c.firstArt('ga_sack_pile', 'sack_pile', 'ga_sack', 'sack'); v.sacks = has(sp) ? c.putArt(sp, d.gran[0] - 0.6, d.gran[1] + 1.2, 0.3, 1.1) : null;
      const stk = c.firstArt('straw_stack', 'bo_stack', 'cs_haystack'); v.straw = has(stk) ? c.putArt(stk, d.gran[0] - 0.6, d.gran[1] + 1.2, 0.8, 0.9) : null; if (v.straw) { v.straw.visible = false; v.straw.scale.multiplyScalar(0.01); }
      /* 사람들(집마다) — 처음엔 집 안(안 보인다) */
      v.houses.forEach((h, i) => { for (const ty of d.home[i] || '') { const u = st.crowd[ty].add({ x: h.dx, z: h.dz, ry: 0, on: false }); u.tx = h.dx; u.tz = h.dz; u.sp = ty === 'e' ? 1.8 : ty === 'k' ? 2.6 : 2.8; h.ppl.push(u); } });
      const wh = v.houses[d.who.h], sx = wh.x < d.cx ? 1 : -1; v.who = { p: ppl.cast(d.who.key, wh.dx + sx * 2.6, wh.dz + 1.7, sx > 0 ? Math.PI / 2 : -Math.PI / 2, d.who.ex), son: ppl.cast('vil', wh.dx + sx * 1.2, wh.dz - 1.4, 0, { name: d.son, speed: 3.2 }), st: 'in' };
      for (const q of [v.who.p, v.who.son]) { q.m.visible = false; q.quiet = true; }
      v.who.p.pose = 'kneel';
      /* 고리 */
      pad('bell_' + k, d.bell[0], d.bell[1] + 1.6, 0xffcf4d, 2.0);
      v.houses.forEach((h) => { if (h.knock) pad(`door_${k}_${h.i}`, h.dx, h.dz, 0xffcf4d, 1.7); });
      pad('who_' + k, v.who.p.x, v.who.p.z, 0x8ad0ff, 1.8);
      pad('mouth_' + k, d.path[0][0], d.path[0][1], 0x8ad08a, 2.6);
      pad('top_' + k, d.path[d.path.length - 1][0], d.path[d.path.length - 1][1], 0x8ad08a, 2.8);
      pad('gran_' + k, d.gran[0] + 1.6, d.gran[1] + 1.2, 0xe8c070, 1.9); },
    /* 수색대: 마을 어귀에 멈춰 선다(멀리 점 · 횃불). 하촌 줄은 강에서 올라온다 */
    enemy(k, walk) { const v = V[k]; if (v.en) return; const d = VD[k], U = [], tex = st.torchTex || (st.torchTex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,220,150,1)'); r.addColorStop(0.4, 'rgba(255,150,60,.5)'); r.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }));
      for (let i = 0; i < 6; i++) { const u = army.jp.add({ x: d.gate[0] + (i % 3 - 1) * 2.2, z: d.gate[1] + Math.floor(i / 3) * 2.6, ry: Math.atan2(d.bell[0] - d.gate[0], d.bell[1] - d.gate[1]) }); u.ox = (i % 3 - 1) * 2.2; u.oz = Math.floor(i / 3) * 2.6;
        const s = i % 2 ? null : new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); if (s) { s.scale.set(2.2, 2.2, 1); scene.add(s); } U.push({ u, s }); }
      v.en = { U, walk: !!walk, home: [d.gate[0], d.gate[1]], into: false };
      if (walk) { v.en.from = [176, 632]; ch.enemyStep(k, 0); } },
    enemyStep(k, dt) { const v = V[k], E = v.en; if (!E) return; const d = VD[k];
      let cx = E.home[0], cz = E.home[1];
      if (E.walk && !E.into) { const t = clamp(st.tr / v.dl, 0, 1); cx = E.from[0] + (E.home[0] - E.from[0]) * t; cz = E.from[1] + (E.home[1] - E.from[1]) * t; }
      if (E.into) { E.k = Math.min(1, (E.k || 0) + dt * 0.07); cx = E.home[0] + (d.bell[0] - E.home[0]) * E.k * 0.85; cz = E.home[1] + (d.bell[1] - E.home[1]) * E.k * 0.85; }
      for (const q of E.U) { const u = q.u; u.x = cx + u.ox; u.z = cz + u.oz; if (q.s) { q.s.position.set(u.x + 0.3, H(u.x, u.z) + 2.1, u.z); q.s.material.opacity = 0.75 + Math.sin(S.t * 9 + u.ox) * 0.2; } } },
    /* 채우기 3: 마을마다 마감(가장 급한 마을) · 멀리 횃불 셋이 강가에서 마을로(작은 지도) · 업고 오르기(아슬아슬) */
    clock() { if (st.ph !== 'run') return null;
      if (st.carry) { const v = V[st.carry], left = v.dl - st.tr; if (left > 0) return { id: 'carry' + v.k, what: `${jo(v.d.who.name, '을', '를')} 업고 — 수색대가 ${v.d.name} 어귀에 닿기까지`, left, total: v.dl, loss: `업은 채 늦으면 ${v.d.name} 어귀에서 수색대 눈에 띈다 — 산길 어귀에 내려 주자`, who: v.d.son, hurry: '거의 다 왔소 — 조금만!' }; }
      const ks = ch.pending().sort((a, b) => V[a].dl - V[b].dl); if (!ks.length) return null; const v = V[ks[0]];
      return { id: 'v51' + v.k, what: `수색대가 ${v.d.name}에 닿기까지`, left: v.dl - st.tr, total: v.dl, loss: `${v.d.name} — 마을 −15(사람들은 연기를 보고 스스로 오른다)`, who: '강 포수', hurry: `${v.d.name}이 코앞일세 — 종을!` }; },
    partyAt(k) { const v = V[k], t = clamp(st.tr / v.dl, 0, 1), g = v.d.gate; return [176 + (g[0] - 176) * t, 632 + (g[1] - 632) * t]; },
    threats() { if (st.ph !== 'run' && st.ph !== 'up') return null; const L = [];
      for (const k of KEYS) { const v = V[k]; if (v.arr || v.late) continue; const p = ch.partyAt(k); L.push({ name: `수색대 횃불 — ${v.d.name} 어귀`, ic: '🔥', x: p[0], z: p[1], d: v.rung ? null : dist(p[0], p[1], v.d.gate[0], v.d.gate[1]), mini: v.d.name, near: v.dl - st.tr < 20, dl: v.dl }); }
      L.sort((a, b) => (a.d == null) - (b.d == null) || a.dl - b.dl); return L.length ? L : null; },
    torchStep() { if (!st.tz) st.tz = []; const L = (st.ph === 'run' || st.ph === 'up') ? KEYS.filter((k) => k !== 'ha' && !V[k].arr && !V[k].late) : [];
      let n = 0; for (const k of L) { const p = ch.partyAt(k); if (dist(p[0], p[1], S.px, S.pz) < 70) continue; for (let i = 0; i < 3; i++) { const q = st.tz[n] || (st.tz[n] = c.lamp(0xffb060, 2.6)); q.set(p[0] + (i - 1) * 2.4, H(p[0], p[1]) + 2.2, p[1] + (i % 2) * 2, true); q.s.material.opacity = 0.7 + Math.sin(S.t * 9 + i) * 0.2; n++; } }
      for (let i = n; i < st.tz.length; i++) st.tz[i].off(); },
    timeK() { if (st.ph === 'brief') return 1; return clamp(1 - st.tr / st.dmax, 0, 1); },
    pending() { return KEYS.filter((k) => !V[k].rung && !V[k].late); },
    /* 길잡이: 업었으면 내려놓을 자리 → 막 알린 마을의 문(다음 마을이 넉넉할 때) → 다음 마을 종(처음 고른 마을 먼저, 그다음 수색대가 먼저 닿는 마을) */
    guide() { if (st.carry) { const v = V[st.carry], m = v.P.pts[0], tp = v.P.pts[v.P.pts.length - 1]; if (v.up) return { k: v.k, kind: 'drop', x: tp[0], z: tp[1] };
        if (v.s < 2) return { k: v.k, kind: 'drop', x: m[0], z: m[1] }; const tl = ch.tail(v); return { k: v.k, kind: 'drop', x: tl[0], z: tl[1] }; }
      const pend = ch.pending(), next = st.pick && pend.includes(st.pick) ? st.pick : pend.slice().sort((a, b) => V[a].dl - V[b].dl)[0];
      const cur = st.gk && V[st.gk].rung && !V[st.gk].arr ? V[st.gk] : null;
      if (cur) { const doors = cur.houses.filter((h) => h.knock && !cur.knocked.has(h.i)); if (doors.length) { const slack = next ? V[next].dl - st.tr - dist(S.px, S.pz, VD[next].bell[0], VD[next].bell[1]) / 7 : 99;
          if (slack > 6) { let b = null, bd = 1e9; for (const h of doors) { const dd = dist(S.px, S.pz, h.dx, h.dz); if (dd < bd) { bd = dd; b = h; } } return { k: cur.k, kind: 'door', x: b.dx, z: b.dz, h: b.i }; } } }
      if (!next) return null; const d = VD[next]; return { k: next, kind: 'bell', x: d.bell[0], z: d.bell[1] + 1.6 }; },
    /* 줄의 끝(마지막 사람) 자리 */
    tail(v) { const n = v.members.length; const a = v.P.at(clamp(v.s - 1.5 * n, 0, v.P.L)); return [a[0], a[1]]; },
    sOn(v, x, z) { let bs = 0, bd = 1e9; for (let s = 0; s <= v.P.L; s += 1) { const a = v.P.at(s), dd = dist(x, z, a[0], a[1]); if (dd < bd) { bd = dd; bs = s; } } return { s: bs, d: bd }; },
    update(dt) {
      st.t += dt; if (st.ph !== 'brief') st.tr += dt; ch.torchStep();
      if (st.lamp) st.lamp.position.set(S.px + 0.6, H(S.px, S.pz) + 2.2, S.pz + 0.4);
      const li = Math.floor(st.t / 2); if (li !== st.lightI) { st.lightI = li; ch.dawn(st.ph === 'watch' ? 0.72 + 0.28 * clamp(st.watchT / 8, 0, 1) : clamp(st.tr / st.dmax, 0, 1) * 0.72); }
      ch.snowStep(dt);
      /* 사람을 업으면 느리다 — 엔진이 옮긴 걸음을 줄인다 */
      if (st.prev && st.carry) { const dx = S.px - st.prev[0], dz = S.pz - st.prev[1]; if (dx || dz) { const k = S.running ? 0.42 : 0.62; S.px = st.prev[0] + dx * k; S.pz = st.prev[1] + dz * k; } }
      st.prev = [S.px, S.pz];
      const tm = $('time').firstChild, lab = st.ph === 'brief' ? '첫눈 내린 새벽 ' : st.ph === 'watch' ? '해가 뜬다 ' : '수색대가 오기까지 '; if (tm && tm.textContent !== lab) tm.textContent = lab;
      if (st.signal) st.signal.update(dt); for (const s of st.smokes) s.update(dt);
      if (st.ph === 'brief' && !st.listened && st.t > 7) { P.kang.tx = S.px + 1.3; P.kang.tz = S.pz - 1.2; P.kang.speed = 2.4; }
      if (st.ph === 'brief') { if (c.choosing()) { st.chT += dt; if (st.chT > 20) { c.closeChoice(); ch.pickV(st.rank[0], 'kang'); } } }
      else ch.runStep(dt);
      for (const k of KEYS) { ch.lineStep(V[k], dt); ch.enemyStep(k, dt); const v = V[k]; if (v.swing > 0) { v.swing = Math.max(0, v.swing - dt * 0.35); v.bellM.rotation.z = Math.sin(S.t * 7) * 0.5 * v.swing; } }
      ch.kangStep(dt);
      for (const ty of Object.keys(st.crowd)) st.crowd[ty].flush(dt, S.t);
      ch.padsOn(); ch.spot();
      S.tension = st.ph === 'run' ? clamp(1 - (Math.min(...ch.pending().map((k) => V[k].dl - st.tr), 99) / 30), 0, 0.55) : 0;
    },
    runStep(dt) {
      for (const k of KEYS) { const v = V[k];
        if (!v.visited && dist(S.px, S.pz, v.d.bell[0], v.d.bell[1]) < 30) v.visited = true;
        if (!v.arr && st.tr >= v.dl) ch.arrive(v);
        ch.whoStep(v, dt); }
      if (st.ph === 'run' && !ch.pending().length && st.tr > 1) ch.enterUp();
      if (st.ph === 'up') { st.upT += dt; if (st.upT > 30 && !c.choosing()) { cmd('강 포수', '여보게, 이제 올라오게! 놈들이 골에 들어왔네.', 3.2); ch.startWatch(); } }
      if (st.ph === 'watch') { st.watchT += dt; if (st.watchT > 2 && !st.smokeOn) { st.smokeOn = true; for (const s of st.smokes) s.on = true; } if (st.watchT > 12) ch.finish(); }
      if (st.ph === 'run') { const urg = ch.pending().filter((k) => V[k].dl - st.tr < 12); if (urg.length) say(`${VD[urg[0]].name}에 수색대가 곧 닿는다 — 서둘러!`, 'urg' + urg[0], 3); }
      /* 처음 고른 마을과 다른 쪽으로 가는 길잡이 — 새 마을이 길잡이가 되면 카메라를 그쪽으로 돌려 준다 */
      const g = st.ph === 'run' ? ch.guide() : null, gk = g && g.kind === 'bell' ? g.k : null;
      if (gk && gk !== st.lastG) { st.lastG = gk; const dx = g.x - S.px, dz = g.z - S.pz; if (Math.hypot(dx, dz) > 30) S.yawT = Math.atan2(-dx, -dz); } },
    /* 수색대가 어귀에 닿았다: 종을 못 쳤으면 늦었다(사람들은 연기 신호를 보고 먼저 올랐다) */
    arrive(v) { v.arr = true; ch.enemy(v.k); const d = v.d;
      if (!v.rung) { v.late = true; c.clockEnd('v51' + v.k, false, { lost: `${d.name} — 종을 못 쳤다. 사람들은 북봉 연기를 보고 스스로 산에 올랐다(🏘 −15)`, road: ch.pending().length > 1 ? '남은 마을로 — 더 서둘러야 한다' : '마지막 마을로 — 지금 달리자' }); if (v.visited && !st.order.includes(v.k)) st.order.push(v.k); band('village', -15, `${d.name}에 늦었다 — 마을이 비었다`); for (const c2 of v.chim) c2.on = false;
        for (const h of v.houses) for (const u of h.ppl) u.on = false; for (const u of v.members) if (u.u) u.u.on = false; if (v.who.st !== 'me') { v.who.p.m.visible = false; v.who.son.m.visible = false; v.who.st = 'gone'; } else ch.handOff(v, true);
        say(`${d.name}에 늦었다 — 사람들은 북봉의 연기 신호를 보고 스스로 산에 올랐다. 마을은 비었다`, 'late' + v.k, 4.6); SFX.bad(); }
      else { const left = v.houses.filter((h) => h.knock && !v.knocked.has(h.i)).length; if (left && dist(S.px, S.pz, d.bell[0], d.bell[1]) < 120) say(`${d.name} 어귀에 수색대 — 문을 못 두드린 ${left}집도 연기 신호를 보고 뒷산으로 올랐다`, 'arr' + v.k, 3.6); }
      if (!v.late && dist(S.px, S.pz, d.gate[0], d.gate[1]) < 140) say(`${d.name} 어귀(${d.gateName})에 수색대가 닿았다 — 가까이 가지 말자`, 'gate' + v.k, 3); },
    enterUp() { if (st.ph !== 'run') return; st.ph = 'up'; st.upT = 0; SFX.good();
      const n = KEYS.filter((k) => V[k].rung).length;
      c.refreshTasks(); say(n === 3 ? '세 마을 다 알렸다! 이제 산으로 — 마을 사람들 곁(초록 고리)에서 지켜보자' : '갈 수 있는 마을은 다 갔다 — 산으로, 마을 사람들 곁(초록 고리)에서 지켜보자', null, 4.4); },
    upTarget() { let b = null, bd = 1e9; for (const k of KEYS) { const p = VD[k].path[VD[k].path.length - 1], dd = dist(S.px, S.pz, p[0], p[1]); if (dd < bd) { bd = dd; b = [p[0], p[1], k]; } } return b; },
    startWatch() { if (st.ph === 'watch' || st.ph === 'done') return; st.ph = 'watch'; st.watchT = 0; S.frozen = true; c.closeChoice();
      if (st.carry) ch.handOff(V[st.carry], true);
      for (const k of KEYS) { const v = V[k]; if (v.rung && !v.up) { v.self = true; v.s = Math.max(v.s, v.P.L * 0.7); } if (!v.en) ch.enemy(k); v.en.walk = false; v.en.into = true; v.arr = true;
        if (v.late) st.smokes.push(Object.assign(c.smokeColumn(scene, v.d.bell[0] + 3, v.d.bell[1] - 2, { h: 72, col: 0x5a5652, n: 12, w: 3.6 }), {})); }
      for (const s of st.smokes) s.on = false;
      const late = KEYS.filter((k) => V[k].late).map((k) => VD[k].name);
      card('해가 뜬다', late.length ? `수색대가 빈 마을을 뒤진다 — ${late.join(' · ')}에서 멀리 연기가 오른다(사람은 다 산에 있다)` : '수색대가 빈 마을을 뒤진다 — 사람도 곡식도 없다', 4.2, '❄ 산 위에서');
      SFX.crow(); },
    cine() { if (st.ph !== 'watch') return null; const k = clamp(st.watchT / 10, 0, 1); return { pos: [200 - k * 4, 150 - k * 12, 58 + k * 10], look: [186, 0, 336 - k * 10], fov: 46 }; },
    /* 산길 위에서는 길 아래(골짜기 쪽) 높은 데서 내려다본다 — 비탈의 나무가 가리지 않게 */
    camAt() { if (st.ph !== 'run' && st.ph !== 'up') return null; for (const k of KEYS) { const v = V[k], me = ch.sOn(v, S.px, S.pz); if (me.d < 6 && me.s > 3) { const b = v.P.at(Math.max(0, me.s - 16)), y = H(S.px, S.pz); return { pos: [b[0] + (b[0] - S.px) * 0.2, y + 26, b[1] + (b[1] - S.pz) * 0.2], look: [S.px, y + 1, S.pz], fov: 46 }; } } return null; },
    /* 혼자 못 걷는 사람: 문을 두드리면 문간에 — 업기(나) · 이웃(아들)이 업기(가만히 있으면) */
    whoStep(v, dt) { const w = v.who; if (w.st === 'wait') { const kt = v.knockT[v.d.who.h] || st.tr; if (st.tr - kt > 20 || (st.tr - kt > 6 && dist(S.px, S.pz, w.p.x, w.p.z) > 45) || v.arr) { w.st = 'sonGo'; ppl.talk(w.son, '제가 업겠습니다!', 2.4); } }
      if (w.st === 'sonGo') { w.son.tx = w.p.x + 0.8; w.son.tz = w.p.z; if (dist(w.son.x, w.son.z, w.p.x, w.p.z) < 1.3) ch.handOff(v, false); } },
    /* 아들이 받아 업는다 — 줄 끝에 선다 */
    handOff(v, fromMe) { const w = v.who; if (fromMe && st.carry === v.k) { ch.setCarry(null); w.son.x = S.px + 1; w.son.z = S.pz + 0.6; st.helped++; band('village', 2, `${jo(v.d.who.name, '을', '를')} 업어 날랐다`); }
      w.p.m.visible = false; w.son.m.visible = !v.late; w.son.speed = 2.0; w.son.quiet = true;
      if (!w.sonM) { w.sonM = ch.clone(v.k); w.son.m.add(w.sonM); }
      w.st = v.late ? 'gone' : 'son'; if (!v.late && !v.members.some((q) => q.p === w.son)) v.members.push({ p: w.son }); },
    clone(k) { const m = ppl.mk(VD[k].who.look), u = m.userData; if (u.legL) u.legL.rotation.x = -1.25; if (u.legR) u.legR.rotation.x = -1.25; if (u.armL) u.armL.rotation.x = -1.2; if (u.armR) u.armR.rotation.x = -1.2;
      const s0 = VD[k].who.look.small || 1; m.scale.setScalar(s0 * 0.9); m.position.set(0, 0.74, -0.4); m.rotation.x = 0.3; return m; },
    setCarry(k) { if (st.carryM) { c.me.remove(st.carryM); st.carryM = null; } st.carry = k; if (!k) return; st.carryM = ch.clone(k); c.me.add(st.carryM); },
    /* 줄: 종을 치면 사람들이 길 어귀에 모인다 → 내가 앞장서면 따라 오른다(8걸음 안 · 앞에) · 오래 기다리면 스스로 오른다(느리게) */
    lineStep(v, dt) {
      for (let i = 0; i < v.members.length; i++) { const q = v.members[i], o = q.u || q.p; let tx, tz;
        if (v.up) { const tp = v.P.pts[v.P.pts.length - 1], a = i * 1.3; tx = tp[0] + Math.cos(a) * (1.6 + (i % 3) * 0.9); tz = tp[1] + Math.sin(a) * (1.6 + (i % 3) * 0.9); }
        else if (v.s > 0.05) { const a = v.P.at(clamp(v.s - 1.5 * (i + 1), 0, v.P.L)), off = (i % 2 ? 0.45 : -0.45); tx = a[0] + Math.cos(a[2]) * off; tz = a[1] - Math.sin(a[2]) * off; }
        else { const m = v.P.pts[0], a = 2.4 + i * 0.9; tx = m[0] - 2 + Math.cos(a) * (1.4 + (i % 3) * 0.8); tz = m[1] + Math.sin(a) * (1.4 + (i % 3) * 0.8); }
        if (q.u) { const u = q.u; const dd = dist(u.x, u.z, tx, tz); if (dd > 0.3) { const sp = Math.min(dd, (dd > 6 ? u.sp * 1.15 : u.sp) * dt); u.x += (tx - u.x) / dd * sp; u.z += (tz - u.z) / dd * sp; u.ry = Math.atan2(tx - u.x, tz - u.z); } }
        else { o.tx = tx; o.tz = tz; } }
      if (!v.rung || v.up || st.ph === 'brief') return;
      const hp = v.P.at(v.s), me = ch.sOn(v, S.px, S.pz), dH = dist(S.px, S.pz, hp[0], hp[1]);
      const lead = st.ph !== 'watch' && dH < 8 && me.s >= v.s - 0.6 && me.d < 7;
      if (lead) { const ds = Math.min(2.3 * dt, Math.max(0, me.s + 2.5 - v.s)); v.s += ds; v.ledS += ds; if (ds > 0 && !v.leadSaid) { v.leadSaid = 1; say(`${v.d.name} 사람들이 따라온다 — 앞장서서 산길 위(초록 고리)까지. 너무 앞서면 줄이 멈춘다`, null, 3.4); } }
      else if (v.self) v.s += (st.ph === 'watch' ? 4 : 1.1) * dt;
      if (!v.self && ((st.tr - v.rungT > 16 && v.ledS < 1) || (st.tr - v.rungT > 3 && dist(S.px, S.pz, v.P.pts[0][0], v.P.pts[0][1]) > 50))) v.self = true;
      if (v.s >= v.P.L) ch.lineUp(v); },
    lineUp(v) { v.up = true; v.s = v.P.L; v.upN = v.members.length; v.led = v.ledS >= v.P.L * 0.5;
      if (v.led) { st.helped += v.upN; band('village', 2, `${v.d.name} 사람들을 산길로 이끌었다`); say(`${v.d.name} 사람 ${v.upN}명을 산으로 이끌었다`, null, 2.8); SFX.good(); }
      else if (dist(S.px, S.pz, v.P.pts[0][0], v.P.pts[0][1]) < 90 && st.ph !== 'watch') say(`${v.d.name} 사람들이 스스로 산에 올랐다`, null, 2.4);
      const w = v.who; if (w.st === 'son') w.son.speed = 2.6; },
    /* 아무 종도 못 쳤는데 첫 마을에 늦을 것 같으면 강 포수가 대신 달려간다(한 번 · 마을 +3 만) */
    kangStep(dt) { if (st.ph === 'brief' || st.ph === 'watch') return; const k1 = st.rank[0], v = V[k1];
      if (!st.kang && !v.rung && !v.late && st.tr > v.dl - 24 && !KEYS.some((q) => V[q].rung) && dist(S.px, S.pz, v.d.bell[0], v.d.bell[1]) > 25) { st.kang = { k: k1 }; P.kang.look = null; P.kang.tx = v.d.bell[0] - 1.6; P.kang.tz = v.d.bell[1] + 1; cmd('강 포수', `${v.d.name}은 내가 가겠네! 자넨 다른 마을로!`, 3.2); }
      if (st.kang && !st.kang.done) { const q = st.kang, w = V[q.k]; if (w.rung) { q.done = true; return; } P.kang.tx = w.d.bell[0] - 1.6; P.kang.tz = w.d.bell[1] + 1;
        if (dist(P.kang.x, P.kang.z, P.kang.tx, P.kang.tz) < 1.5 || st.tr > w.dl - 0.6) { q.done = true; ch.ring(w, 'kang'); } } },
    pickV(k, by) { if (st.ph !== 'brief') return; st.pick = k; st.pickBy = by || 'me'; st.ph = 'run'; st.tr = 0; st.gk = null; P.kang.look = null;
      st.signal.on = true; SFX.flag();
      const best = st.rank[0], v = VD[k];
      if (by === 'kang') cmd('강 포수', `${VD[best].name}부터 가게! 흔적이 가장 많이 남은 곳일세.`, 3.6);
      else if (k === best) cmd('강 포수', `옳지 — 흔적이 많은 ${v.name}부터. 북봉에 연기 신호를 올렸네. 가게!`, 3.6);
      else cmd('강 포수', `${v.name}부터? … 마을마다 눈금을 보게. 수색대는 ${VD[best].name}에 먼저 닿네!`, 4);
      c.later(4.2, () => say('마을마다 눈금(왼쪽 아래) — 짧은 것부터 수색대가 닿는다. 종(노란 고리)을 치면 제때 알린 것', 'gauge', 4.4));
      const dx = v.bell[0] - S.px, dz = v.bell[1] - S.pz; S.yawT = Math.atan2(-dx, -dz); st.lastG = k;
      c.refreshTasks(); },
    ring(v, by) { if (v.rung || v.late) return; v.rung = true; v.by = by; v.rungT = st.tr; v.swing = 1; st.gk = by === 'me' ? v.k : st.gk; bell();
      band('village', by === 'me' ? 6 : 3, by === 'me' ? `${v.d.name}에 제때 알렸다` : `강 포수가 ${v.d.name}에 알렸다`);
      for (const h of v.houses) if (!h.knock) ch.wake(v, h);
      for (const c2 of v.chim) c2.on = false;
      if (by === 'me' && !st.order.includes(v.k)) st.order.push(v.k);
      if (by === 'me') c.clockEnd('v51' + v.k, true, { k: clamp((v.dl - st.tr) / v.dl, 0, 1), who: v.d.son, line: '종소리다! 고맙네 — 다들 일어나게!' });
      if (by === 'me') { say(`${v.d.name}에 종을 쳤다 — 사람들이 나온다! 종소리를 못 들은 집(노란 고리)은 문을 두드리자`, null, 4); if (v.k === st.pick && v.k === st.rank[0]) SFX.good(); }
      else if (dist(S.px, S.pz, v.d.bell[0], v.d.bell[1]) < 160) say(`멀리서 종소리 — 강 포수가 ${v.d.name}에 알렸다`, null, 3.4);
      if (st.ph === 'run' && !ch.pending().length) ch.enterUp(); },
    wake(v, h) { if (h.woke) return; h.woke = true; h.ppl.forEach((u, j) => { u.on = true; u.x = h.dx + (j ? 0.8 : -0.4); u.z = h.dz + j * 0.9; v.members.push({ u }); }); },
    knock(v, h) { if (v.knocked.has(h.i)) return; v.knocked.add(h.i); v.knockT[h.i] = st.tr; SFX.knock(); ch.wake(v, h); const ci = v.houses.indexOf(h); if (v.chim[ci]) v.chim[ci].on = false;
      if (h.i === v.d.who.h) { const w = v.who; w.p.m.visible = true; w.son.m.visible = true; w.st = 'wait'; w.p.look = 'me'; ppl.talk(w.p, v.d.who.say, 3.6); say(`${jo(v.d.who.name, '은', '는')} 혼자 못 걷는다 — 곁(파란 고리)에 서면 업는다. 업으면 느리다`, 'who' + v.k, 4); }
      else { const u = h.ppl[0]; if (u) say(['누구요? … 군인들이 온다고? 알겠소!', '아이고, 깜박 잠이 들었소. 곧 나가리다!', '고맙소, 애들 깨워 나가겠소!'][h.i % 3], null, 2.6); } },
    pick(v) { const w = v.who; if (w.st !== 'wait' || st.carry) return; w.st = 'me'; w.p.m.visible = false; ch.setCarry(v.k); SFX.rustle(); ppl.talk(w.son, '아버님을 부탁하오 — 길 어귀에서 받겠소!', 2.6);
      say(`${jo(v.d.who.name, '을', '를')} 업었다 — 걸음이 느리다. 길 어귀(초록 고리)나 마을 사람 줄까지`, null, 3.4); },
    drop(v) { if (st.carry !== v.k) return; const w = v.who; c.clockEnd('carry' + v.k, true, { k: clamp((v.dl - st.tr) / v.dl, 0, 1), who: v.d.son, line: '받았소! 이제 산으로 — 고맙네' }); ppl.talk(w.son, v.d.who.thank, 3); ch.handOff(v, true); SFX.good(); },
    grainHide(v) { if (v.gran) return; v.gran = true; st.grain++; SFX.rustle(); band('village', 3, `${v.d.name} 곳간 곡식을 숨겼다 — 겨울을 날 양식`);
      say(`${v.d.name} 곳간 — 쌀가마를 짚더미 밑 구덩이에 묻었다`, null, 2.8); v.hideT = 0; },
    /* 수색대가 선 어귀(가까이 못 감) · 강 쪽 */
    block(nx, nz) { if (nz > 505 && nz > S.pz) { ch.blockSay('강 쪽에 수색대 횃불 — 그쪽으로는 못 간다'); return true; }
      for (const k of KEYS) { const v = V[k], gt = v.d.gate; if (!v.arr || st.ph === 'watch') continue; const d1 = dist(nx, nz, gt[0], gt[1]); if (d1 < 40 && d1 < dist(S.px, S.pz, gt[0], gt[1])) { ch.blockSay(`${v.d.name} 어귀에 수색대 — 가까이 가지 말자`); return true; } }
      return false; },
    blockSay(t) { if (st.t - st.blockT > 2.5) { st.blockT = st.t; say(t, null, 2.2); } },
    job() { if (c.choosing() || st.ph === 'watch' || st.ph === 'done') return null;
      if (st.ph === 'brief') return dist(S.px, S.pz, P.kang.x, P.kang.z) < 3.6 ? { key: 'kang', need: 0.5, label: '강 포수의 소식 듣기', fn: () => ch.listen() } : null;
      for (const k of KEYS) { const v = V[k], d = v.d; if (v.late) continue;
        if (st.carry === k && (dist(S.px, S.pz, d.path[0][0], d.path[0][1]) < 3 || v.members.some((q) => { const o = q.u || q.p; return q.p !== v.who.son && dist(S.px, S.pz, o.x, o.z) < 2.6; }) || dist(S.px, S.pz, d.path[d.path.length - 1][0], d.path[d.path.length - 1][1]) < 3)) return { key: 'drop' + k, need: 0.6, label: `${d.who.name} 내려놓기 — 아들에게`, fn: () => ch.drop(v) };
        if (v.arr) continue;
        if (!v.rung && dist(S.px, S.pz, d.bell[0], d.bell[1] + 1.6) < 2.3) return { key: 'bell' + k, need: 1.1, label: `${d.name} 종 치기`, fn: () => ch.ring(v, 'me') };
        if (v.rung) for (const h of v.houses) if (h.knock && !v.knocked.has(h.i) && dist(S.px, S.pz, h.dx, h.dz) < 2.1) return { key: `door${k}${h.i}`, need: 0.8, label: '문 두드리기', fn: () => ch.knock(v, h) };
        if (v.who.st === 'wait' && !st.carry && dist(S.px, S.pz, v.who.p.x, v.who.p.z) < 2.4) return { key: 'who' + k, need: 1.0, label: `${d.who.name} 업기`, fn: () => ch.pick(v) };
        if (v.rung && !v.gran && dist(S.px, S.pz, d.gran[0] + 1.6, d.gran[1] + 1.2) < 2.2) { if (st.carry) return null; return { key: 'gran' + k, need: 1.4, label: '곳간 곡식 숨기기', fn: () => ch.grainHide(v) }; } }
      if (st.ph === 'up') { const t = ch.upTarget(); if (t && dist(S.px, S.pz, t[0], t[1]) < 3) return { key: 'up', need: 0.8, label: '마을 사람들 곁에서 지켜보기', fn: () => ch.startWatch() }; }
      return null; },
    listen() { if (st.listened) return; st.listened = true; SFX.drum(0.4);
      ppl.talk(P.kang, '헉, 헉… 청산리에서 진 군대가 돌아오며, 우리를 도운 마을을 뒤지러 온다네!', 4);
      c.later(1.2, () => ppl.talk(P.gu, '날이 밝기 전에 마을마다 알려야 하오. 세 마을을 다 돌 틈은 없을 게요.', 4));
      const opt = (k) => { const f = st.foot[k]; return { ic: '🏘', t: VD[k].name, s: `${f ? '👣'.repeat(f) : '👣 없음'} · 강에서 ${FAR[NEAR[k]]}`, gain: st.why[k], loss: k === 'sang' ? '여기서 가장 가깝다' : k === 'ha' ? '여기서 가장 멀다(강 쪽 끝)' : '골짜기 가운데', fn: () => ch.pickV(k, 'me') }; };
      choose('강 포수 — 「어느 마을부터 달려가겠나?」', KEYS.map(opt), `흔적(👣)이 많이 남은 마을부터 위험하다 — 수색대는 흔적을 따라온다. 흔적이 같으면 강(적이 오는 쪽)에 가까운 마을이 먼저.${S.band.trace >= 45 ? ' 우리 흔적이 많아 수색대가 더 일찍 온다.' : S.band.trace <= 25 ? ' 흔적을 잘 지워 조금 늦게 온다.' : ''}`); },
    padsOn() { const run = st.ph === 'run' || st.ph === 'up', ut = st.ph === 'up' ? ch.upTarget() : null;
      pads.kang.m.visible = st.ph === 'brief' && !st.listened;
      for (const k of KEYS) { const v = V[k], ok = run && !v.late && !v.arr;
        pads['bell_' + k].m.visible = ok && !v.rung;
        for (const h of v.houses) if (h.knock) pads[`door_${k}_${h.i}`].m.visible = ok && v.rung && !v.knocked.has(h.i);
        pads['who_' + k].m.visible = run && v.who.st === 'wait' && !st.carry;
        pads['mouth_' + k].m.visible = run && !v.late && (st.carry === k ? v.s < 2 : v.rung && !v.up && v.s < 1);
        pads['top_' + k].m.visible = run && ((ut && ut[2] === k) || (st.carry === k && v.up) || (v.rung && !v.up && v.s > 1 && dist(S.px, S.pz, v.P.at(v.s)[0], v.P.at(v.s)[1]) < 10));
        pads['gran_' + k].m.visible = ok && v.rung && !v.gran && !st.carry;
        if (v.gran && v.hideT != null && v.hideT < 1) { v.hideT += 1 / 30; if (v.sacks) v.sacks.position.y -= 0.03; if (v.straw) { v.straw.visible = true; v.straw.scale.setScalar(0.9 * Math.min(1, v.hideT * 1.2)); } } } },
    /* 마을마다 눈금(왼쪽 아래) */
    spot() { const el = $('spot'); if ((st.ph !== 'run' && st.ph !== 'up') || c.choosing()) { if (el.style.display !== 'none') el.style.display = 'none'; return; } el.style.display = 'block'; const wide = innerWidth > 640, bt = wide ? '160px' : '', tp = ''   /* 폰은 CSS 자리(아래 200px) — 할 일 카드를 가리지 않게 */; if (el.style.bottom !== bt) { el.style.bottom = bt; el.style.top = tp; }
      const row = (k) => { const v = V[k], f = st.foot[k], left = Math.max(0, Math.ceil(v.dl - st.tr)), w = Math.round(clamp((v.dl - st.tr) / st.dmax, 0, 1) * 90), col = left < 15 ? '#c0402a' : left < 35 ? '#d8902a' : '#5a8a4a';
        const s = v.late ? '<span style="color:#7a7060">🌫 늦었다 — 빈 마을</span>' : v.rung ? `<span style="color:#3a7a3a">✔ 알렸다${v.by === 'kang' ? '(강 포수)' : ''}${v.up ? ' · 산에 올랐다' : ''}</span>` : `<span style="display:inline-block;width:${w}px;height:8px;background:${col};border-radius:4px;vertical-align:middle"></span> <b style="color:${col}">${left}초</b>`;
        return `<tr><th>${VD[k].name} <small>${f ? '👣'.repeat(f) : ''}</small></th><td>${s}</td></tr>`; };
      const h = `<b>❄ 수색대가 마을 어귀에 닿기까지</b><table>${st.rank.map(row).join('')}</table>`; if (el._h !== h) { el.innerHTML = h; el._h = h; } },
    tasks() { const L = [], ph = st.ph;
      L.push({ id: 'kang', req: true, t: '강 포수의 소식 듣기', how: '강 포수 곁(노란 고리)에 <b>가만히</b>', done: () => st.ph !== 'brief', at: () => (st.ph === 'brief' ? [P.kang.x, P.kang.z] : null), tag: '🧔 강 포수' });
      L.push({ id: 'warn', req: true, t: '세 마을에 알리기 — 수색대가 오기 전에', n: () => [KEYS.filter((k) => V[k].rung).length, 3], get wait() { return st.ph === 'brief'; },
        how: () => { const q = ch.guide(); if (!q) return ''; if (q.kind === 'drop') return `${jo(VD[q.k].who.name, '을', '를')} 업었다 — 초록 고리나 마을 사람 줄 곁에서 <b>가만히</b> 내려놓기`; if (q.kind === 'door') return `${VD[q.k].name} — 종소리를 못 들은 집 문간(노란 고리)에 <b>가만히</b>`; return `${VD[q.k].name} 종(노란 고리)에 <b>가만히</b> — 수색대보다 먼저! 눈금이 짧은 마을부터`; },
        done: () => st.ph !== 'brief' && !ch.pending().length && !st.carry, at: () => { if (st.ph !== 'run') return null; const q = ch.guide(); return q ? [q.x, q.z] : null; },
        tag: () => { const q = ch.guide(); if (!q) return ''; return q.kind === 'drop' ? '⛰ 내려놓기' : q.kind === 'door' ? '🚪 문 두드리기' : `🔔 ${VD[q.k].name} 종`; } });
      L.push({ id: 'up', req: true, t: '산으로 — 마을 사람들 곁에서 지켜보기', how: '산길 위 초록 고리에 <b>가만히</b>', done: () => st.ph === 'done', get wait() { return st.ph !== 'up'; }, at: () => { if (st.ph !== 'up') return null; if (st.carry) { const q = ch.guide(); return q ? [q.x, q.z] : null; } const t = ch.upTarget(); return t ? [t[0], t[1]] : null; }, tag: () => (st.carry ? '⛰ 내려놓기' : '⛰ 마을 사람들 곁') });
      const cur = st.gk ? V[st.gk] : null;
      L.push({ id: 'lead', req: false, t: '마을 사람들 줄 이끌기(두 마을)', n: () => [KEYS.filter((k) => V[k].led).length, 2], how: '길 어귀(초록 고리)에서 앞장서 산길 위까지 — 8걸음 안에서 앞서 걸으면 따라온다', done: () => KEYS.filter((k) => V[k].led).length >= 2,
        at: () => (cur && cur.rung && !cur.up ? (() => { const a = cur.P.at(Math.min(cur.P.L, cur.s + 3)); return [a[0], a[1]]; })() : null), tag: '⛰ 앞장서기' });
      L.push({ id: 'carry', req: false, t: '혼자 못 걷는 사람 업기', n: () => [st.helpedCarry || 0, 1], how: '파란 고리에 <b>가만히</b> 서면 업는다 — 느리다', done: () => (st.helpedCarry || 0) >= 1, at: () => (cur && cur.who.st === 'wait' && !st.carry ? [cur.who.p.x, cur.who.p.z] : null), tag: () => (cur ? `🧓 ${cur.d.who.name}` : '') });
      L.push({ id: 'grain', req: false, t: '곳간 곡식 숨기기', n: () => [st.grain, 3], how: '곳간 앞 고리에 <b>가만히</b> — 겨울 양식을 짚더미 밑에', done: () => st.grain >= 3, at: () => (cur && cur.rung && !cur.gran && !cur.arr && !st.carry ? [cur.d.gran[0] + 1.6, cur.d.gran[1] + 1.2] : null), tag: '🌾 곳간' });
      return L; },
    tags(put) { if (st.ph === 'watch' || st.ph === 'done') return;
      for (const k of KEYS) { const v = V[k], d = v.d, dd = dist(S.px, S.pz, d.bell[0], d.bell[1]); if (dd > 230) continue; const left = Math.max(0, Math.ceil(v.dl - st.tr));
        put(d.bell[0], H(d.bell[0], d.bell[1]) + 4.2, d.bell[1], `${d.name} <small>${v.late ? '🌫 늦었다 — 비었다' : v.rung ? '✔ 알렸다' : st.ph === 'brief' ? '👣'.repeat(st.foot[k]) : `⏳ ${left}초`}</small>`, v.late ? '' : v.rung ? 'good' : left < 15 && st.ph !== 'brief' ? 'warn' : '');
        if (dd > 70) continue;
        if (v.who.st === 'wait' && !st.carry) put(v.who.p.x, H(v.who.p.x, v.who.p.z) + 2.4, v.who.p.z, `🧓 ${d.who.name}<small>혼자 못 걷는다 — 업기</small>`);
        if (v.rung && !v.gran && !v.arr && !st.carry) put(d.gran[0], H(d.gran[0], d.gran[1]) + 3.4, d.gran[1], '🌾 곳간<small>곡식 숨기기</small>');
        if (v.rung && !v.up && v.s < 1 && !v.late) put(d.path[0][0], H(d.path[0][0], d.path[0][1]) + 2.6, d.path[0][1], `⛰ 산길 어귀<small>${v.members.length}명 모였다</small>`); }
      if (st.ph === 'up') { const t = ch.upTarget(); if (t) put(t[0], H(t[0], t[1]) + 3, t[1], `⛰ ${VD[t[2]].name} 사람들 곁<small>여기서 지켜본다</small>`, 'good'); }
      if (st.ph === 'brief' && st.signal) put(SIGNAL[0], H(SIGNAL[0], SIGNAL[1]) + 6, SIGNAL[1], '북봉'); },
    mini(g, k, X, Z) { for (const key of KEYS) { const v = V[key], d = v.d; g.fillStyle = v.late ? '#8a8478' : v.rung ? '#5ad07a' : '#ffffff'; g.strokeStyle = '#2a2410'; g.lineWidth = 2; g.beginPath(); g.arc(X(d.bell[0]), Z(d.bell[1]), 6, 0, 6.28); g.fill(); g.stroke();
        if (!v.rung && !v.late && st.ph !== 'brief') { const f = clamp((v.dl - st.tr) / st.dmax, 0, 1); g.strokeStyle = f < 0.15 ? '#ff5a3a' : '#ffcf4d'; g.lineWidth = 3; g.beginPath(); g.arc(X(d.bell[0]), Z(d.bell[1]), 10, -Math.PI / 2, -Math.PI / 2 + f * 6.28); g.stroke(); }
        if (v.en) { g.fillStyle = '#e0301e'; const u = v.en.U[0].u; g.beginPath(); g.arc(X(u.x), Z(u.z), 3.5, 0, 6.28); g.fill(); }
        g.fillStyle = '#3fb46a'; const tp = d.path[d.path.length - 1]; g.beginPath(); g.arc(X(tp[0]), Z(tp[1]), 3.5, 0, 6.28); g.fill(); } },
    finish() { if (st.done) return; st.done = true; st.ph = 'done'; S.frozen = false; if (st.carry) ch.handOff(V[st.carry], true);
      const T = S.tags, B = S.band, savedK = KEYS.filter((k) => V[k].rung), saved = savedK.length;
      T.saved = saved; T.savedNames = savedK.map((k) => VNAME[k]); T.order = st.order.slice(); T.helped = st.helped; T.grain = st.grain;
      T.b51 = { pick: st.pick, pickBy: st.pickBy, rank: st.rank.slice(), foot: { ...st.foot }, by: Object.fromEntries(KEYS.map((k) => [k, V[k].by || (V[k].late ? 'late' : null)])), led: KEYS.filter((k) => V[k].led), knock: Object.fromEntries(KEYS.map((k) => [k, V[k].knocked.size])), carried: st.helpedCarry || 0 };
      const head = saved >= 3 ? '세 마을 다 — 사람들이 눈 속에 산으로 올랐다' : saved === 2 ? '두 마을에 제때 알렸다' : saved === 1 ? '한 마을에만 제때 닿았다' : '늦었다 — 그래도 사람들은 연기 신호를 보고 피했다';
      const vl = (k) => { const v = V[k], d = v.d, n = v.houses.filter((h) => h.knock).length; if (v.late) return `${d.name} — 늦었다. 사람들은 북봉의 연기 신호를 보고 스스로 산에 올랐다. 빈 마을에서 멀리 연기가 올랐다(사람은 없었다)${v.visited ? '' : ' · 가 보지 못했다'}`;
        if (v.by === 'kang') return `${d.name} — 강 포수가 대신 달려가 종을 쳤다. 사람들은 스스로 산에 올랐다${v.gran ? ' · 곳간도 숨겼다' : ''}`;
        return `${d.name} — 종을 쳤다 · 문 ${v.knocked.size}/${n}집 두드림${v.led ? ` · 줄 ${v.upN}명을 앞장서 이끌었다` : ' · 사람들은 스스로 올랐다'}${v.who.carried ? ` · ${jo(d.who.name, '을', '를')} 업었다` : ''}${v.gran ? ' · 곳간 곡식을 숨겼다' : ''}`; };
      const rk = st.rank.map((k) => `${VD[k].name}${st.foot[k] ? '👣'.repeat(st.foot[k]) : ''}`).join(' → ');
      c.endChapter({ b0: st.b0, t0: st.t0, head,
        marks: [{ t: `제때 알린 마을 ${saved}/3`, ok: saved >= 3 }, { t: `처음 간 곳 ${st.pick ? VD[st.pick].name : '—'}`, ok: st.pick === st.rank[0] }, { t: `업고 이끈 사람 ${st.helped}`, ok: st.helped >= 6 }, { t: `곳간 ${st.grain}/3 숨김`, ok: st.grain >= 2 }],
        lines: [`위험한 차례 — ${rk}: 흔적이 많이 남은 마을부터, 흔적이 같으면 강에 가까운 마을부터 수색대가 닿았다`, ...st.rank.map(vl)],
        pass: [`🏘 마을의 믿음 ${Math.round(B.village)} — 북쪽으로 떠날 때 누구와 인사할 수 있을지가 달라진다`, `지켜 낸 마을 ${saved}/3 → 한 해 끝 화면`],
        hist: '역사 한 줄: 김좌진 · 홍범도 등이 이끄는 독립군 연합 부대가 청산리 일대에서 일본군을 크게 이겼다(교과서).<br><small>교과서에 나오지 않는 일 — 놀이에서는 멀리서만, 사람이 다치지 않게 보여 준다: 싸움 뒤에 군대가 독립군을 도운 간도 마을들을 뒤지러 왔다는 것. 마을 셋의 이름과 자리 · 종 · 문 두드리기 · 곳간 · 북봉의 연기 신호 · 강 포수 · 구장 · 김 노인 · 순덕이 · 하촌 할머니 · 흔적(👣) 차례와 모든 숫자는 놀이로 꾸민 것이다.</small>', delay: 0.6 }); },
    dispose() { const el = document.getElementById('spot'); if (el) { el.style.display = 'none'; el.style.bottom = ''; el.style.top = ''; } for (const [m, j] of st.hidT || []) { try { m.setVisibleAt(j, true); } catch (er) { /* 그대로 */ } } st.hidT = []; if (st.carryM) { c.me.remove(st.carryM); st.carryM = null; } st.carry = null; S.frozen = false;
      for (const ty of Object.keys(st.crowd || {})) { st.crowd[ty].clear(); st.crowd[ty].flush(0, 0); } } };
  /* 마을 사람(인스턴스): 남자 · 여자 · 아이 · 노인 */
  const cw = (a, b, fb) => { const n = c.firstArt(a, 'ga_porter', 'bo_vil_man'); return c.crowd(scene, n, 16, { fallback: fb, walk: has(b) && has(a) ? [a, b] : null, loose: true }); };
  st.crowd = { m: cw('bo_vil_man', 'bo_vil_man_b', 0xe6e0d0), w: cw('bo_vil_woman', 'bo_vil_woman_b', 0xf0ece0), k: cw('bo_vil_kid', 'bo_vil_kid_b', 0xf0e8d4), e: cw('bo_vil_elder', null, 0xeeeadc) };
  /* 내가 업어 나른 수 · 업은 사람 표시 */
  const _handOff = ch.handOff; ch.handOff = (v, fromMe) => { if (fromMe && st.carry === v.k) { st.helpedCarry = (st.helpedCarry || 0) + 1; v.who.carried = true; } _handOff(v, fromMe); };
  return ch;
}
