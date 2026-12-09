/* 5막 · 연락원 「마지막 소식」 (1920년 겨울 · 첫눈 내린 새벽 → 며칠 뒤 눈보라 · 골짜기 마을들 → 북쪽 고개) — 설계 「큰판셋 v1」 ③ B-3 연락원 · B-9 · 안내 b6_brief.md
   나는 강 포수의 아이(연락원). 빠르지만 사람을 업지는 못한다 — 혼자 못 걷는 사람이 있으면 업어 갈 사람을 불러 온다.
   차례: 상촌 어귀 — 아버지(강 포수)가 강가에서 횃불을 보고 왔다 → 상촌 친구네 문간에 소식(마을 사람 자리 v5 의 「강 포수네 아이」가 바로 나)
        → 어디부터? 하촌 / 중촌(마을마다 👣 · 수색대가 닿는 때를 보고 고른다 — 「흔적이 많이 남은 마을부터 위험하다」)
        → 마을마다 종을 치고, 혼자 못 걷는 사람(중촌 순덕이 · 하촌 할머니)을 업어 갈 사람을 불러 온다 → 산길 위에서 지켜본다(빈 마을 · 늦은 마을에 멀리 가는 연기 — 사람은 없다)
        → 며칠 뒤 눈보라: 고개 아래 모닥불에 모인 부대보다 앞서 고갯길을 살핀다 — 갈림길 셋에 단단한 쪽(바람이 쓸고 간 바위 쪽)에 표시 막대
        → 고개 너머를 살피고 → 눈이 표시를 덮기 전에 내려와 아버지에게 → 줄을 이끌고 표시를 따라 고개 꼭대기로
        → 짧은 작별(아버지 · 석이 · 솥단지 가운데 한 사람) — 부대는 북쪽 흰 숲으로, 나는 「마지막 소식」을 들고 마을로 돌아간다.
   위험 차례(이 판의 규칙): 수색대는 강 쪽에서 골짜기를 따라 올라온다 — 하촌 → 중촌 → 상촌. 흔적(👣)이 많이 남은 마을일수록 더 빨리 찾아온다(👣 하나에 7%).
        상촌 👣 = 흔적 40↑ · 봄에 봉이에게 자랑했으면 / 중촌 👣 = 가을 검문에서 들켰으면 · 흔적 55↑ / 하촌 👣 = 봉오동 날 골 바닥에서 들켰으면 · 흔적 60↑.
        닿는 때(소식을 들은 때부터): 하촌 46초 · 중촌 80초 · 상촌 124초(흔적 38 기준, × (1 + (38 − 흔적) × 0.008), 0.86 ~ 1.15).
   연락원은 한곳에 머물지 못한다: 수색대 시계 · 표시가 묻히는 시계가 흐르고, 오래 서 있으면 재촉한다.
   가만히 있어도 끝난다: 아버지가 다가와 말하고 · 상촌은 아버지가 알리고 · 차례는 아버지가 정하고 · 종소리를 들은 사람이 스스로 업으러 오고 · 늦은 마을 사람들은 횃불을 보고 스스로 산에 오르고
        · 아버지가 앞장서 고개를 오르고(표시 없이 — 손발이 더 언다) · 작별할 사람이 다가온다.
   넘기는 값: saved · savedNames · order · helped · farewell · farewellName · north · cold(수) · S.tags.r5 { head, ok, first, order, foot, dl, by, called, mk, markOk, back, led, gift, cold, coldWord, assist }.
   띠: 🏘 마을(제때 알림 · 불러 온 사람) · 👥 부대(표시 · 제때 돌아옴 · 줄 이끌기) · 🍚 배고픔(작별 감자).
   교과서에 나오지 않는 일(싸움 뒤 마을을 뒤진 일)은 멀리서만, 사람이 다치지 않게. 이름 · 마을 일 · 갈림길 · 표시 막대 · 말 · 숫자는 놀이로 꾸민 것. 한 줄 가운데 슬래시 두 개 주석 금지. */
import { clamp, dist, canvasTex, tone } from '../scene/kit.js';
import { bellRig, model } from './art1920.js?v=1';

export const START = [181, 277], DAD0 = [183.6, 274.6], FDOOR = [183.4, 234.4], FRIEND = [184.2, 232.2];
/* 마을 둘: 종 · 산길 · 혼자 못 걷는 사람 · 업어 갈 사람(멀리서 일하고 있다) · 늦으면 연기가 오르는 자리 */
export const VD = {
  jung: { name: '중촌', bell: [190, 382], bellP: [190, 384.2], path: [[205, 372], [215, 364], [225, 356], [233, 350]], top: [225, 356], skip: 0, home: ['', 'mw', 'wk', 'm', 'we'], smoke: [193, 380],
    stuck: { key: 'kid', at: [173.5, 381.2], ex: { name: '순덕이', role: '중촌 아이 · 발이 얼었다', small: 0.72 }, look: { shirt: 0xf0e8d4, pants: 0xd8d0bc, hat: 'braid', small: 0.72 }, say: '발이 얼어서… 못 걷겠어요. 아빠는 외양간에 있어요!', thank: '아빠 등이 따뜻해요.' },
    helper: { key: 'vil', at: [217.5, 399.5], ex: { name: '순덕이 아버지', role: '중촌 사람 · 외양간에서 소를 매던' }, busy: '외양간에서 소를 매던', say: '순덕이가? 내가 업고 오르마 — 고맙다, 얘야!' } },
  ha: { name: '하촌', bell: [176, 452], bellP: [176.4, 454.2], path: [[160, 450], [150, 444], [140, 438], [131, 432]], top: [140, 438], skip: 2, home: ['mw', 'w', '', 'mk'], smoke: [179, 452],
    stuck: { key: 'vilw', at: [188.6, 469.2], ex: { name: '하촌 할머니', role: '하촌 사람 · 무릎이 아프다' }, look: { shirt: 0xf4f0e4, pants: 0xe6e0d0, hat: 'bun', chima: true }, say: '아이고, 이 다리로 저 눈 비탈을 어찌 오르나… 손자 녀석은 장작 패러 갔는데.', thank: '아이고, 고맙구먼. 복 받을 게야.' },
    helper: { key: 'vil', at: [156.5, 436.5], ex: { name: '할머니 손자', role: '하촌 사람 · 장작을 패던' }, busy: '장작을 패던', say: '할머니가? 내가 업고 가마 — 너는 어서 다른 마을로!' } } };
const KEYS = ['ha', 'jung'], VN = { sang: '상촌', jung: '중촌', ha: '하촌' };
/* 수색대가 올라오는 골짜기 길(v5 와 같다): 강 → 하촌 어귀 → 중촌 어귀 → 상촌 어귀(마디 1 · 3 · 5) */
const ROAD = [[176, 632], [178, 520], [172, 470], [186, 428], [186, 342], [176, 298]], KNOT = [0, 1, 3, 5];
const D = { ha: 46, jung: 80, sang: 124 };
/* 골짜기 바닥 길잡이(남북으로 길다) */
const VP = [[184, 236], [178, 266], [176, 298], [186, 342], [190, 378], [180, 422], [175, 448]];
/* 며칠 뒤: 고개 아래 모닥불 · 고갯길(b52 와 같은 길) · 갈림길 셋(왼쪽 · 오른쪽 가운데 한쪽은 속이 빈 눈 둔덕) · 고개 너머 */
export const FIRE = [149.5, 95], ME2 = [152.2, 99.8], TOP = [138, -4];
export const FORK = [[143.4, 69], [140.8, 41], [139.3, 15]], SIDE = 3.7, GOOD = ['R', 'L', 'R'];
const NORTH = [[138, -4], [137.5, -30], [136.5, -60], [136, -100]];
const BURY = 40;
export const WHO = { kang: { cast: 'kang', name: '아버지(강 포수)', short: '아버지', ic: '🧔' }, seok: { cast: 'seok', name: '석이', short: '석이', ic: '🧑' }, sot: { cast: 'sot', name: '솥단지', short: '솥단지', ic: '🍲' } };
const GIFT = {
  kang: { ic: '🧦', t: '아버지와 — 내 솜버선을 신겨 드린다', s: '「눈길엔 네가 더 필요하다」 하시지만, 끝내 받으신다', gain: '🥶 손발이 덜 언다 — 아버지가 줄 맨 앞에서 버선을 돌려 신긴다', talk: '…발이 따뜻하구나. 너는 마을로 돌아가거라. 봄에 강을 건너 소식을 날라라 — 그게 네 몫이다.', short: '아버지께 솜버선을 신겨 드렸다' },
  seok: { ic: '👜', t: '석이와 — 쪽지 주머니를 건넨다', s: '봄부터 메고 다닌 주머니 — 이제 부대의 연락원은 석이', gain: '👥 부대 +2 — 소식이 끊기지 않는다', talk: '네 주머니, 내가 메고 갈게. 봄에 강가에서 — 네가 먼저 와 있어!', short: '석이에게 쪽지 주머니를 건넸다' },
  sot: { ic: '🥔', t: '솥단지와 — 품에 품고 온 언 감자 두 알', s: '아버지와 나눠 먹으려던 감자', gain: '🍚 배고픔 −4 — 고개 너머에서 국을 끓인다', talk: '감자 두 알이면 열 사람 국이 된다. 꼭 다시 오마, 꼬마 연락원.', short: '솥단지에게 언 감자 두 알을 건넸다' } };
const jo = (w, a, b) => { const k = w.charCodeAt(w.length - 1) - 0xac00; return w + (k >= 0 && k < 11172 && k % 28 ? a : b); };
const STORM = { sun: [0xe6ecf4, 1.1], hemi: [0xe2eaf4, 1.5, 0xa6aeb8], fog: [0xd0d8e0, 30, 220], sky: [0x8e9cac, 0xd6dce2, 0xeef0f2, [-0.3, 0.4, 0.5], 0.08], clouds: [0xdfe4ea, 1], exp: 1.02 };

export default function r5(c) {
  const { S, say, cmd, band, pad, pads, put, ppl, army, choose, SFX, H, scene, THREE, card } = c;
  const T0 = S.tags;
  const st = { ph: 'brief', t: 0, pt: 0, tr: 0, b0: null, t0: null, heard: false, order: null, orderBy: null, foot: {}, dl: {}, why: {}, lightI: -1, smokes: [], blockT: 0, stillT: 0,
    V: { sang: { by: null, late: false }, jung: { rung: false, late: false, by: null, help: null, helpT: 0, fin: false }, ha: { rung: false, late: false, by: null, help: null, helpT: 0, fin: false } },
    vp: { jung: [], ha: [], sang: [] }, called: 0, colHead: null, upAt: null, upT: 0, watchT: 0, chT: 0, flakes: null,
    mk: [null, null, null], sunk: [false, false, false], markM: [], looked: false, lookT: 0, backT: 0, backBy: null, buried: false, mem: [], lineS: 0, ledS: 0, lineSelf: false, noLeadT: 0, led: null,
    badHit: 0, avail: [], fw: null, pickT: 0, gift: null, lt: 0, coldMul: 1, prev: null, idleB: 0, assist: [], done: false };
  const P = {}, $ = (id) => document.getElementById(id), has = (n) => n && c.ART[n];
  const mute = c.MUTE;
  const bellTone = (f = 1) => { if (mute) return; tone(784 * f, 770 * f, 1.6, 'sine', 0.12); tone(1176 * f, 1160 * f, 1.1, 'sine', 0.05, 0.01); tone(392 * f, 390 * f, 1.8, 'sine', 0.06); };
  const RD = c.path(ROAD), NP = c.path(NORTH);
  const ORD = ['brief', 'sang', 'pick', 'run', 'up', 'watch', 'days', 'scout', 'back', 'lead', 'top', 'bye', 'together', 'leave', 'done'];
  const after = (p) => ORD.indexOf(st.ph) > ORD.indexOf(p);
  const B2 = () => after('watch');
  const near = (p, r) => dist(S.px, S.pz, p[0], p[1]) < r;
  const ch = {
    id: 'r5', title: '마지막 소식', when: '1920년 겨울 · 첫눈 내린 새벽', place: '골짜기 마을들 · 북쪽 고개', len: 330, zones: ['sang', 'jung', 'ha', 'jang', 'north', 'pass'], yaw: 0,
    goal: '수색대보다 먼저 마을마다 알리고 — 며칠 뒤, 눈 덮인 고갯길을 앞서 살펴 부대를 이끈다', idle: '첫눈 내린 새벽',
    get st() { return st; }, P, VD, FORK, GOOD, SIDE, FIRE, TOP, FDOOR,
    get region() { return B2() ? [104, -40, 186, 112] : [128, 190, 244, 486]; },
    get miniR() { return B2() ? [104, -40, 186, 112] : [128, 190, 244, 486]; },
    start() {
      st.b0 = { ...S.band }; st.t0 = { ...S.tags };
      S.px = START[0]; S.pz = START[1]; S.pdir2 = Math.PI;
      ch.danger(); ch.dawn(0); ch.snow(); ch.column(); ch.dressA();
      P.kang = ppl.cast('kang', DAD0[0], DAD0[1], -2.4, { role: '아버지 · 포수', speed: 3.4 }); P.kang.quiet = true; P.kang.look = 'me';
      pad('dad', DAD0[0] - 1.0, DAD0[1] + 1.2, 0xffcf4d, 1.8); pad('fdoor', FDOOR[0], FDOOR[1], 0xffcf4d, 1.9);
      for (const k of KEYS) { pad('bell' + k, VD[k].bellP[0], VD[k].bellP[1], 0xffcf4d, 2.0); pad('help' + k, 0, 0, 0xffcf4d, 1.9); }
      pad('top', 0, 0, 0x8ad08a, 2.8);
      for (let i = 0; i < 3; i++) for (const sd of ['L', 'R']) { const [x, z] = ch.sidePt(i, sd); pad(`f${i}${sd}`, x, z, 0xffcf4d, 1.8); }
      pad('look', TOP[0], TOP[1] + 1, 0x8ad08a, 2.6); pad('back', 0, 0, 0xffcf4d, 1.9); pad('bye', 0, 0, 0xffcf4d, 1.8);
      st.lamp = new THREE.PointLight(0xffc890, 10, 14, 1.6); scene.add(st.lamp);
      c.later(0.4, () => say('첫눈 내린 새벽 — 아버지가 강가에서 헐레벌떡 올라왔다', null, 3.4));
      c.later(6.5, () => { if (!st.heard && !near([P.kang.x, P.kang.z], 3.4)) say('아버지 곁(노란 고리)에 가만히 서서 이야기를 듣자', null, 3.4); });
    },
    /* 마을마다 👣 · 수색대가 닿는 때 */
    danger() { const tr = S.band.trace, f = st.foot, R1 = T0.r1 || {}, R2 = T0.r2 || {}, R3 = T0.r3 || {};
      const r3seen = (R3.seen || 0) > 0 || R3.way1 === 'seen' || R3.way2 === 'seen', r2seen = (R2.seen || 0) > 0, brag = R1.bong === 'brag' || T0.bong === 'brag';
      f.sang = clamp((tr >= 40 ? 1 : 0) + (brag ? 1 : 0), 0, 3); f.jung = clamp((r3seen ? 1 : 0) + (tr >= 55 ? 1 : 0), 0, 3); f.ha = clamp((r2seen ? 1 : 0) + (tr >= 60 ? 1 : 0), 0, 3);
      st.why.sang = [tr >= 40 ? '한 해 동안 쌓인 흔적' : '', brag ? '봄에 봉이에게 한 자랑이 퍼졌다' : ''].filter(Boolean).join(' · ') || '흔적이 적다';
      st.why.jung = [r3seen ? '가을 검문에서 내가 들켰다' : '', tr >= 55 ? '한 해 동안 쌓인 흔적' : ''].filter(Boolean).join(' · ') || '흔적이 적다';
      st.why.ha = [r2seen ? '봉오동 날 골 바닥에서 내가 들켰다' : '', tr >= 60 ? '한 해 동안 쌓인 흔적' : ''].filter(Boolean).join(' · ') || '흔적은 적다 — 그래도 강에서 가장 가깝다';
      st.fast = clamp(1 + (38 - tr) * 0.008, 0.86, 1.15);
      for (const k of ['ha', 'jung', 'sang']) st.dl[k] = Math.round(D[k] * st.fast * (1 - 0.07 * f[k]));
      if (st.dl.jung <= st.dl.ha + 14) st.dl.jung = st.dl.ha + 14; if (st.dl.sang <= st.dl.jung + 20) st.dl.sang = st.dl.jung + 20; },
    dawn(k) { const m = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), k).getHex();
      c.setLight({ sun: [m(0xb8c8ff, 0xffd2a8), 0.9 + k * 0.85], hemi: [m(0x8494c0, 0xe4e8f2), 1.0 + k * 0.15, m(0x8a90a8, 0xb8b2a8)], fog: [m(0x5e6e92, 0xdcd4d4), 80 + k * 60, 360 + k * 230], sky: [m(0x16244a, 0x6a90c4), m(0x4a5a86, 0xf4ccb4), m(0xa8b8ff, 0xffd6a4), [0.72, 0.02 + k * 0.2, 0.3], 0.3 + k * 0.4], clouds: [m(0x7a86a8, 0xf4e2dc), 0.7], exp: 1.06 - k * 0.08 });
      if (st.lamp) st.lamp.intensity = Math.max(0, 1 - k * 1.6) * 10; ch.sunOff = [80, 18 + k * 44, -24]; },
    storm() { c.setLight(STORM); ch.sunOff = [-40, 70, 60]; if (st.lamp) st.lamp.intensity = 0; },
    snow() { const N = c.LITE ? 420 : 1100, BOX = 36, HH2 = 22, pos = new Float32Array(N * 3), sd = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) { sd[i * 3] = (Math.random() - 0.5) * BOX * 2; sd[i * 3 + 1] = Math.random() * HH2; sd[i * 3 + 2] = (Math.random() - 0.5) * BOX * 2; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const tex = canvasTex(32, 32, (q) => { const r = q.createRadialGradient(16, 16, 0, 16, 16, 15); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.5, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = r; q.fillRect(0, 0, 32, 32); });
      const pts = new THREE.Points(g, new THREE.PointsMaterial({ map: tex, size: 0.3, sizeAttenuation: true, transparent: true, depthWrite: false, opacity: 0.85, color: 0xffffff })); pts.frustumCulled = false; pts.renderOrder = 4; scene.add(pts);
      st.flakes = { pts, pos, sd, N, BOX, HH: HH2, g }; },
    snowStep(dt) { const F = st.flakes; if (!F) return; const cm = c.cam.position, b2 = B2(), w = (b2 ? 2.2 : 0.6) * Math.sin(S.t * 0.3) + (b2 ? 1.6 : 0), fall = b2 ? 1.8 : 1;
      for (let i = 0; i < F.N; i++) { let y = F.sd[i * 3 + 1] - (0.9 + (i % 5) * 0.12) * fall * dt; if (y < 0) y += F.HH; F.sd[i * 3 + 1] = y; const o = i * 3; F.pos[o] = cm.x + F.sd[o] + Math.sin(S.t * 0.7 + i) * 0.4 + w * (y / F.HH) * 2; F.pos[o + 1] = cm.y - 14 + y; F.pos[o + 2] = cm.z + F.sd[o + 2]; }
      F.g.attributes.position.needsUpdate = true; },
    /* 종(나무 기둥 둘 · 가로대 · 쇠북) */
    bellAt(x, z, ry) { const rig = bellRig(), g = rig ? rig.g : new THREE.Group(), piv = rig ? rig.piv : new THREE.Group(); if (!rig) { const wood = new THREE.MeshStandardMaterial({ color: 0x6a4a30, roughness: 0.9 }), snowM = new THREE.MeshStandardMaterial({ color: 0xf4f6fa, roughness: 1 });
      for (const sx of [-0.75, 0.75]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.7, 8), wood); p.position.set(sx, 1.35, 0); p.castShadow = true; g.add(p); }
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 0.16), wood); bar.position.y = 2.66; g.add(bar); const cap = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.07, 0.22), snowM); cap.position.y = 2.76; g.add(cap);
      piv.position.y = 2.6; g.add(piv);
      const bm = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, 0.56, 14, 1, true), new THREE.MeshStandardMaterial({ color: 0x8a6a3a, metalness: 0.55, roughness: 0.45, side: THREE.DoubleSide })); bm.position.y = -0.36; bm.castShadow = true; piv.add(bm); }
      g.position.set(x, H(x, z), z); g.rotation.y = ry; scene.add(g); return { piv, swing: 0 }; },
    /* 상촌 친구네 · 중촌 · 하촌 사람들 · 종 · 혼자 못 걷는 사람 · 업어 갈 사람 */
    dressA() {
      P.fr = ppl.cast('vil', FRIEND[0], FRIEND[1], Math.PI, { name: '상촌 친구', role: '열다섯 살 · 복남이 형', small: 0.9, speed: 3.6 }); P.fr.quiet = true; P.fr.look = 'me';
      P.frm = ppl.cast('vilw', FRIEND[0] - 1.6, FRIEND[1] - 1.4, Math.PI / 2, { name: '친구 어머니', role: '상촌 사람', speed: 3.0 }); P.frm.quiet = true;
      P.bok = ppl.cast('kid', FRIEND[0] + 1.3, FRIEND[1] - 1.0, Math.PI, { name: '복남이', role: '친구 동생(일곱 살)', small: 0.62, speed: 3.4 }); P.bok.quiet = true;
      for (const k of KEYS) { const d = VD[k];
        st[k + 'Bell'] = ch.bellAt(d.bell[0], d.bell[1], k === 'jung' ? 0.4 : -0.3);
        c.VILLAGES[k].forEach(([x, z], i) => { if (i === d.skip) return; const dx = x + (x < (k === 'jung' ? 190 : 176) ? 5.5 : -5.5);
          for (const ty of d.home[i] || '') { const u = st.crowd[ty].add({ x: dx, z, ry: 0, on: false }); const n = st.vp[k].length; st.vp[k].push({ u, P: c.path([[dx, z], [d.bell[0] + (k === 'jung' ? 4 : -4), d.bell[1] - 3], ...d.path]), s: -(n % 5) * 1.3, sp: ty === 'e' ? 1.5 : ty === 'k' ? 2.0 : 2.3, off: ((n % 3) - 1) * 0.6, self: false }); } });
        const sk = d.stuck, hp = d.helper;
        P['s' + k] = ppl.cast(sk.key, sk.at[0], sk.at[1], k === 'jung' ? Math.PI / 2 : -Math.PI / 2, { ...sk.ex, speed: 1.6 }); P['s' + k].quiet = true; P['s' + k].pose = 'bent';
        P['h' + k] = ppl.cast(hp.key, hp.at[0], hp.at[1], k === 'jung' ? -Math.PI / 2 : Math.PI / 2, { ...hp.ex, speed: 3.6 }); P['h' + k].quiet = true; P['h' + k].pose = 'bent'; }
      /* 하촌 손자 곁 장작더미 · 중촌 외양간 곁 짚더미 */
      const F = c.firstArt, put1 = (n, x, z, ry, s) => (n && has(n) ? c.putArt(n, x, z, ry, s) : null);
      put1(F('ga_woodpile', 'woodpile', 'bo_woodpile', 'cs_logs', 'bo_logs'), VD.ha.helper.at[0] - 1.8, VD.ha.helper.at[1] - 1.2, 0.4, 1);
      put1(F('ga_haystack', 'haystack', 'bo_hay', 'cs_hay'), VD.jung.helper.at[0] + 2.0, VD.jung.helper.at[1] + 1.0, 0.2, 1); },
    /* 수색대: 강에서 골짜기를 따라 올라오는 횃불 줄(멀리 점) */
    column() { const tex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,220,150,1)'); r.addColorStop(0.4, 'rgba(255,150,60,.5)'); r.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
      st.col = []; for (let i = 0; i < 8; i++) { const u = army.jp.add({ x: ROAD[0][0], z: ROAD[0][1], ry: Math.PI }); const s = i % 2 ? null : new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); if (s) { s.scale.set(2.2, 2.2, 1); scene.add(s); } st.col.push({ u, s, back: i * 2.4, side: (i % 2 ? 0.8 : -0.8) }); }
      let acc = 0; st.knotS = [0]; for (let i = 1; i < ROAD.length; i++) { acc += dist(ROAD[i][0], ROAD[i][1], ROAD[i - 1][0], ROAD[i - 1][1]); if (KNOT.includes(i)) st.knotS.push(acc); } },
    colStep() { const tK = [0, st.dl.ha, st.dl.jung, st.dl.sang], sK = st.knotS, t = st.tr; let s = sK[3];
      for (let i = 0; i < 3; i++) if (t <= tK[i + 1]) { s = sK[i] + (sK[i + 1] - sK[i]) * clamp((t - tK[i]) / Math.max(1, tK[i + 1] - tK[i]), 0, 1); break; }
      const [hx, hz] = RD.at(s); st.colHead = [hx, hz];
      for (const q of st.col) { const [bx, bz, br] = RD.at(Math.max(0, s - q.back)), u = q.u; u.x = bx + Math.cos(br) * q.side; u.z = bz - Math.sin(br) * q.side; u.ry = br + Math.PI;
        if (q.s) { q.s.position.set(u.x + 0.3, H(u.x, u.z) + 2.1, u.z); q.s.material.opacity = 0.75 + Math.sin(S.t * 9 + q.back) * 0.2; } } },
    colHide() { for (const q of st.col) { q.u.on = false; if (q.s) q.s.visible = false; } },
    /* 채우기 3: 수색대 시계(가장 급한 마을) · 표시가 묻히는 시계 · 강 쪽 횃불 줄(걸음 · 작은 지도) */
    clock() { if (st.ph === 'run' || st.ph === 'pick' || st.ph === 'sang') { const L = KEYS.filter((k) => !st.V[k].rung && !st.V[k].late); if (!L.length) return null; const k = L.sort((a, b) => st.dl[a] - st.dl[b])[0];
        return { id: 'r5' + k, what: `${VN[k]}에 종을 치기까지 — 수색대가 어귀에 닿기 전에`, left: st.dl[k] - st.tr, total: st.dl[k], loss: `${VN[k]}이 빈다 — 사람들은 횃불을 보고 스스로 산에 오른다(🏘 −10)`, who: '아버지(강 포수)', hurry: `${VN[k]} 어귀로 횃불이 온다 — 뛰어라!`, noIntro: st.ph !== 'run' }; }
      if (st.ph === 'back' && st.backT <= BURY) return { id: 'r5bury', what: '눈이 표시를 덮기 전에 모닥불까지', left: BURY - st.backT, total: BURY, loss: '표시가 반쯤 묻힌다 — 줄이 길을 더듬는다(👥 −2)', who: '석이', hurry: '눈발이 굵어진다 — 표시가 묻힌다!' }; return null; },
    threats() { if (st.ph !== 'run' || !st.colHead) return null; const L = KEYS.filter((k) => !st.V[k].rung && !st.V[k].late); if (!L.length) return null; const k = L.sort((a, b) => st.dl[a] - st.dl[b])[0], g = VD[k].bell;
      return [{ name: `수색대 횃불 → ${VN[k]}`, ic: '🔥', x: st.colHead[0], z: st.colHead[1], d: Math.max(0, (st.dl[k] - st.tr) * 2.2), sub: `${VN[k]} 어귀까지`, near: st.dl[k] - st.tr < 15, mini: '수색대' }]; },
    timeK() { if (st.ph === 'brief') return 1; if (!B2()) return clamp(1 - st.tr / st.dl.sang, 0, 1); if (st.ph === 'back') return clamp(1 - st.backT / BURY, 0, 1); return clamp(1 - (ORD.indexOf(st.ph) - 6) / 9, 0, 1); },
    /* ───── 한 걸음 ───── */
    update(dt) {
      st.t += dt; st.pt += dt; const run = st.ph === 'sang' || st.ph === 'run' || st.ph === 'up';
      if (run && !c.choosing()) st.tr += dt; if (st.ph === 'watch') st.tr += dt * 3;
      if (st.lamp) st.lamp.position.set(S.px + 0.6, H(S.px, S.pz) + 2.2, S.pz + 0.4);
      const li = Math.floor(st.t / 2); if (li !== st.lightI && !B2()) { st.lightI = li; ch.dawn(st.ph === 'watch' ? 0.75 + 0.25 * clamp(st.watchT / 8, 0, 1) : clamp(st.tr / st.dl.sang, 0, 1) * 0.72); }
      ch.snowStep(dt);
      const tm = $('time').firstChild, lab = { brief: '첫눈 내린 새벽 ', sang: '수색대가 오기까지 ', pick: '수색대가 오기까지 ', run: '수색대가 오기까지 ', up: '수색대가 오기까지 ', watch: '해가 뜬다 ', days: '며칠 뒤 · 눈보라 ', scout: '고갯길 살피기 ', back: '표시가 묻히기까지 ', lead: '고개 꼭대기까지 ', top: '고개 꼭대기 ', bye: '마지막 인사 ', together: '마지막 인사 ', leave: '마지막 소식 ', done: '마지막 소식 ' }[st.ph]; if (tm && tm.textContent !== lab) tm.textContent = lab;
      if (!B2()) { ch.colStep(); for (const s of st.smokes) s.update(dt); for (const k of KEYS) { const b = st[k + 'Bell']; if (b.swing > 0) { b.swing = Math.max(0, b.swing - dt * 0.35); b.piv.rotation.z = Math.sin(S.t * 7) * 0.5 * b.swing; } } }
      if (st.ph === 'brief') ch.briefStep(dt);
      if (st.ph === 'sang') ch.sangStep(dt);
      if (st.ph === 'pick') { st.chT += dt; if (st.chT > 18 && c.choosing()) { c.closeChoice(); st.assist.push('order'); ch.pickOrder(st.dl.ha <= st.dl.jung ? 'ha' : 'jung', 'dad'); } }
      if (st.ph === 'run' || st.ph === 'up' || st.ph === 'watch' || st.ph === 'sang' || st.ph === 'pick') { ch.runStep(dt); ch.vpStep(dt); }
      if (st.ph === 'up') { st.upT += dt; if (st.upT > 26) { st.assist.push('watch'); ch.startWatch(); } }
      if (st.ph === 'watch') { st.watchT += dt; if (st.watchT > 2 && !st.smokeOn) { st.smokeOn = true; for (const s of st.smokes) s.on = true; } if (st.watchT > 11.5) ch.days(); }
      if (st.ph === 'days' && st.pt > 4.8) ch.scoutGo();
      if (B2()) { ch.lineStep(dt); ch.sink(dt); ch.partB(dt); }
      for (const ty of Object.keys(st.crowd)) st.crowd[ty].flush(dt, S.t);
      if (st.ph === 'run' || st.ph === 'scout' || st.ph === 'back') ch.still(dt);
      ch.padsOn(); ch.spot(); ch.gauge();
      S.tension = st.ph === 'run' ? clamp(1 - Math.min(...KEYS.filter((k) => !st.V[k].rung && !st.V[k].late).map((k) => st.dl[k] - st.tr), 99) / 30, 0, 0.5) : st.ph === 'back' ? clamp((st.backT - BURY * 0.5) / BURY, 0, 0.45) : 0;
      st.prev = [S.px, S.pz];
    },
    /* ───── 0. 아버지의 소식 ───── */
    briefStep() { if (!st.heard && st.t > 12) { P.kang.tx = S.px + 0.9; P.kang.tz = S.pz - 0.7; if (dist(P.kang.x, P.kang.z, S.px, S.pz) < 2.2) { st.assist.push('news'); ch.listen(); } } },
    listen() { if (st.heard) return; st.heard = true; SFX.drum(0.4); P.kang.look = 'me'; P.kang.tx = P.kang.x; P.kang.tz = P.kang.z;
      ppl.talk(P.kang, '강가 덫을 보러 갔다가 봤다 — 나루에 횃불이 줄을 섰다. 청산리에서 진 군대가 돌아오며 우리를 도운 마을을 뒤지러 온다.', 4.8);
      c.later(5.0, () => ppl.talk(P.kang, '너는 빠르다. 상촌 친구네부터 알리고 아래 마을로! 사람을 업지는 못하니, 업어 갈 사람을 불러 주어라.', 4.6));
      c.later(9.8, () => { if (st.ph !== 'brief') return; st.ph = 'sang'; st.pt = 0; st.tr = 0; S.yawT = 0; P.kang.look = null; say('상촌 친구네 문간(노란 고리)으로 — 왼쪽 아래 눈금은 수색대가 마을 어귀에 닿기까지', null, 4); c.refreshTasks(); }); },
    /* ───── 1. 상촌 친구네 ───── */
    sangStep() { if (st.pt > 16 && !st.V.sang.by) { st.assist.push('sang'); st.V.sang.by = 'dad'; band('village', 1, '아버지가 상촌 친구네에 알렸다'); P.kang.tx = FDOOR[0] + 1; P.kang.tz = FDOOR[1] + 1.4; P.kang.speed = 6;
        cmd('아버지(강 포수)', '상촌은 내가 알리마 — 너는 어서 아래 마을로!', 3.4); ch.askOrder(); } },
    tellFriend() { if (st.V.sang.by) return; st.V.sang.by = 'me'; SFX.knock(); band('village', 2, '상촌 친구네에 소식을 전했다 — 친구네가 상촌 집집이 깨운다');
      ppl.talk(c.me, '헉, 헉… 청산리에서 진 군대가 돌아오며, 독립군을 도운 마을을 뒤지러 온대! 강 쪽에서 횃불이 올라와!', 3.8, 2.2);
      c.later(1.2, () => ppl.talk(P.bok, '형, 강 포수네 아이야! 왜 저렇게 뛰지?', 2.6));
      c.later(3.6, () => ppl.talk(P.frm, '아이고… 상촌은 우리가 집집이 깨우마. 곳간 곡식도 지고 올라야지.', 3.6));
      c.later(4.2, () => ppl.talk(c.me, '나는 아래 마을로 가야 해 — 하촌은 멀어서 서둘러야 돼!', 3, 2.2));
      c.later(4.4, () => ch.askOrder()); c.refreshTasks(); },
    askOrder() { if (st.order || st.ph !== 'sang') return; st.ph = 'pick'; st.chT = 0; const f = st.foot, fs = (k) => (f[k] ? '👣'.repeat(f[k]) : '👣 없음');
      choose('아래 마을 — 어디부터 달려갈까?', [
        { ic: '🔔', t: '하촌부터 — 먼 마을 먼저', s: `${fs('ha')} · 수색대까지 ${st.dl.ha}초 · ${st.why.ha}`, gain: '강에서 가장 가까운 마을에 먼저 닿는다', loss: '중촌을 지나쳐 내려갔다가 다시 올라와야 한다', fn: () => ch.pickOrder('ha', 'me') },
        { ic: '🔔', t: '중촌부터 — 가까운 마을 먼저', s: `${fs('jung')} · 수색대까지 ${st.dl.jung}초 · ${st.why.jung}`, gain: '가는 길에 있는 마을부터 — 덜 뛴다', loss: `하촌(${st.dl.ha}초)까지 빠듯하다`, fn: () => ch.pickOrder('jung', 'me') }],
        `수색대는 강 쪽(남쪽)에서 골짜기를 따라 올라온다 — 하촌 → 중촌 → 상촌. 흔적(👣)이 많이 남은 마을일수록 더 빨리 찾아온다. 마을마다 종을 치고, 혼자 못 걷는 사람이 있으면 업어 갈 사람을 불러 오자.`); },
    pickOrder(k, by) { if (st.order) return; st.order = k === 'ha' ? ['ha', 'jung'] : ['jung', 'ha']; st.orderBy = by; st.ph = 'run'; st.pt = 0; SFX.flag(); S.yawT = Math.PI;
      if (by === 'dad') ppl.talk(P.kang, '하촌부터다! 강에서 가장 가깝다 — 뛰어라!', 3.2);
      c.later(1.2, () => say(`${VN[st.order[0]]}으로 — 남쪽 골짜기 길로 달려 내려가자(Shift 로 뛰기)`, 'go1', 3.6)); c.refreshTasks(); },
    /* ───── 2. 아래 마을 달리기 ───── */
    runStep(dt) {
      for (const k of KEYS) { const v = st.V[k]; if (!v.rung && !v.late && st.tr >= st.dl[k]) ch.arrive(k);
        if (v.rung && !v.help) { v.helpT += dt; if (v.helpT > 22) ch.helpSelf(k, 'self'); }
        ch.helperStep(k, dt); }
      ch.checkUp(); },
    checkUp() { if (st.ph === 'run' && KEYS.every((k) => st.V[k].late || (st.V[k].rung && st.V[k].help))) ch.enterUp(); },
    ring(k) { const v = st.V[k]; if (v.rung || v.late) return; v.rung = true; v.by = 'me'; v.rungT = st.tr; c.clockEnd('r5' + k, true, { k: clamp((st.dl[k] - st.tr) / st.dl[k], 0, 1), who: VD[k].helper.ex.name, line: '종소리다! 횃불이 저기 — 간신히 들었다', okLine: `${VN[k]}에 종을 쳤다 — 사람들이 깨어난다` }); st[k + 'Bell'].swing = 1; bellTone(k === 'ha' ? 0.9 : 1);
      band('village', 5, `${VN[k]}에 제때 알렸다`); if (k === 'jung') for (let i = 8; i < 13; i++) if (c.chimneys[i]) c.chimneys[i].on = false;
      for (const q of st.vp[k]) { q.u.on = true; q.self = true; }
      const sk = P['s' + k]; c.later(1.0, () => { ppl.talk(sk, VD[k].stuck.say, 4.2); say(`${jo(VD[k].stuck.ex.name, '은', '는')} 혼자 못 걷는다 — 나는 업을 수 없다. ${jo(VD[k].helper.ex.name, '을', '를')} 불러 오자`, null, 4); });
      c.refreshTasks(); },
    arrive(k) { const v = st.V[k]; v.late = true; v.by = 'late'; c.clockEnd('r5' + k, false, { lost: `${VN[k]}에 늦었다 — 마을이 비었다(🏘 −10)`, road: '사람들은 횃불을 보고 스스로 산에 올랐다 — 다음 마을로!' }); band('village', -10, `${VN[k]}에 늦었다 — 마을이 비었다`);
      say(`${VN[k]} 어귀에 수색대 — 늦었다. 사람들은 횃불을 보고 스스로 산에 올랐다. 마을은 비었다`, 'late' + k, 4.4);
      for (const q of st.vp[k]) { q.u.on = true; q.self = true; } if (!v.help) ch.helpSelf(k, 'late');
      const sm = c.smokeColumn(scene, VD[k].smoke[0], VD[k].smoke[1], { h: 70, col: 0x5a5652, n: 12, w: 3.4 }); sm.on = false; st.smokes.push(sm); SFX.bad(); c.refreshTasks(); },
    /* 업어 갈 사람: 부르면(또는 종소리를 듣고 스스로) 혼자 못 걷는 사람에게 가서 업고 산길로 */
    call(k) { const v = st.V[k]; if (v.help) return; v.help = 'me'; st.called++; band('village', 2, `${jo(VD[k].helper.ex.name, '을', '를')} 불러 왔다`); SFX.good();
      const hp = P['h' + k]; hp.pose = 'stand'; ppl.talk(hp, VD[k].helper.say, 3.4); ch.helperGo(k); ch.checkUp(); c.refreshTasks(); },
    helpSelf(k, why) { const v = st.V[k]; if (v.help) return; v.help = why; if (why === 'self') { band('village', -2, `${jo(VD[k].helper.ex.name, '이', '가')} 종소리를 듣고 늦게야 달려왔다`); say(`${jo(VD[k].helper.ex.name, '이', '가')} 종소리를 듣고 스스로 달려왔다 — 늦었지만`, null, 3.2); } ch.helperGo(k); ch.checkUp(); c.refreshTasks(); },
    helperGo(k) { const hp = P['h' + k], sk = P['s' + k]; hp.pose = 'stand'; hp.hs = 'go'; hp.tx = sk.x + (k === 'jung' ? 0.9 : -0.9); hp.tz = sk.z; hp.speed = 4.2; },
    helperStep(k, dt) { const hp = P['h' + k], sk = P['s' + k], v = st.V[k]; if (!hp.hs) return;
      if (hp.hs === 'go' && dist(hp.x, hp.z, hp.tx, hp.tz) < 0.6) { hp.hs = 'carry'; sk.m.visible = false; const m = ppl.mk(VD[k].stuck.look), u = m.userData; for (const q of ['legL', 'legR']) if (u[q]) u[q].rotation.x = -1.25; for (const q of ['armL', 'armR']) if (u[q]) u[q].rotation.x = -1.2;
        m.scale.setScalar((VD[k].stuck.look.small || 1) * 0.9); m.position.set(0, 0.74, -0.4); m.rotation.x = 0.3; hp.m.add(m); st['cl' + k] = m; ppl.talk(hp, VD[k].stuck.thank, 2.8, 3.0); hp.wi = 0; hp.speed = 2.6;
        v.fin = true; if (v.help !== 'late') st.helpedN = (st.helpedN || 0) + 1; c.refreshTasks(); }
      if (hp.hs === 'carry') { const W = [VD[k].bell, ...VD[k].path], w = W[Math.min(hp.wi, W.length - 1)]; hp.tx = w[0]; hp.tz = w[1]; if (dist(hp.x, hp.z, w[0], w[1]) < 1.2 && hp.wi < W.length - 1) hp.wi++; } },
    vpStep(dt) { for (const k of KEYS) for (const q of st.vp[k]) { if (!q.self) continue; q.s = Math.min(q.P.L, q.s + q.sp * dt * (st.ph === 'watch' ? 2.2 : 1)); const [x, z, a] = q.P.at(Math.max(0, q.s)); const u = q.u; u.x = x + Math.cos(a) * q.off; u.z = z - Math.sin(a) * q.off; u.ry = q.s < q.P.L ? a : u.ry; } },
    enterUp() { if (st.ph !== 'run') return; st.ph = 'up'; st.upT = 0; const last = ch.lastK(); st.upAt = VD[last].top.slice(); pad('top', st.upAt[0], st.upAt[1], 0x8ad08a, 2.8); SFX.good();
      const n = KEYS.filter((k) => st.V[k].rung).length; say(n === 2 ? '두 마을 다 알렸다! 산길 위(초록 고리)로 올라가 사람들 곁에서 지켜보자' : '할 수 있는 건 다 했다 — 산길 위(초록 고리)에서 지켜보자', null, 4); c.refreshTasks(); },
    lastK() { return dist(S.px, S.pz, VD.ha.bell[0], VD.ha.bell[1]) < dist(S.px, S.pz, VD.jung.bell[0], VD.jung.bell[1]) ? 'ha' : 'jung'; },
    startWatch() { if (st.ph !== 'up') return; st.ph = 'watch'; st.watchT = 0; S.frozen = true; const late = KEYS.filter((k) => st.V[k].late).map((k) => VN[k]);
      card('해가 뜬다', late.length ? `수색대가 빈 마을을 뒤진다 — ${late.join(' · ')}에서 멀리 연기가 오른다(사람은 다 산에 있다)` : '수색대가 빈 마을을 뒤진다 — 사람도, 지고 간 곡식도 없다', 4.4, '❄ 산길 위에서'); SFX.crow(); c.refreshTasks(); },
    /* ───── 3. 며칠 뒤 — 눈보라 · 고갯길 ───── */
    days() { if (st.ph !== 'watch') return; st.ph = 'days'; st.pt = 0; S.frozen = true;
      for (const ty of Object.keys(st.crowd)) { st.crowd[ty].clear(); st.crowd[ty].flush(0, 0); } ch.colHide(); for (const s of st.smokes) s.on = false;
      for (const k of ['fr', 'frm', 'bok', 'sjung', 'sha', 'hjung', 'hha']) if (P[k]) P[k].m.visible = false;
      ch.storm(); ch.dressB();
      S.px = ME2[0]; S.pz = ME2[1]; S.pdir2 = Math.PI * 0.9; S.yaw = S.yawT = 0;
      card('며칠 뒤', '밤새 눈보라 — 부대는 더 북쪽으로 떠난다. 고개 아래 모닥불에 모였다', 4.2, '❄ 북쪽 고개 아래');
      c.later(4.3, () => cmd('아버지(강 포수)', '고갯길이 눈에 묻혔다. 사냥 다니던 너라면 안다 — 앞서 올라가 단단한 쪽에 표시 막대를 꽂고, 고개 너머도 보고 오너라.', 4.6)); c.refreshTasks(); },
    dressB() { const F = c.firstArt, T = S.tags;
      const fm = c.putArt(F('cs_fire', 'cs_fire_cold'), FIRE[0], FIRE[1], 0, 1);
      const glowT = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,214,140,1)'); r.addColorStop(0.4, 'rgba(255,150,60,.55)'); r.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
      st.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); st.glow.position.set(FIRE[0], H(FIRE[0], FIRE[1]) + 0.9, FIRE[1]); st.glow.scale.set(4.5, 4.5, 1); scene.add(st.glow);
      st.fireL = new THREE.PointLight(0xffa050, 24, 18, 1.5); st.fireL.position.set(FIRE[0], H(FIRE[0], FIRE[1]) + 1.6, FIRE[1]); scene.add(st.fireL); st.fsm = c.smokeColumn(scene, FIRE[0], FIRE[1], { h: 12, col: 0xcfc8be, n: 6, w: 1.1 });
      /* 갈림길: 나쁜 쪽 = 매끈한 눈 둔덕(속이 비었다) · 좋은 쪽 = 바람이 쓸고 간 바위 · 마른 덤불 */
      const snowM = new THREE.MeshStandardMaterial({ color: 0xf6f8fc, roughness: 1 }), rk = F('bo_rock_s', 'bo_rock_c', 'cs_rocks'), shrub = F('bo_bush', 'cs_bush', 'bush');
      for (let i = 0; i < 3; i++) { const bad = GOOD[i] === 'L' ? 'R' : 'L', [bx, bz] = ch.sidePt(i, bad), [gx, gz] = ch.sidePt(i, GOOD[i]);
        const dm = model('y_snow_drift', {}, { shadow: false }), mound = dm || new THREE.Mesh(new THREE.SphereGeometry(1, 18, 10), snowM); if (!dm) mound.scale.set(3.4, 0.75, 3.0); mound.position.set(bx, H(bx, bz) - 0.05, bz); mound.receiveShadow = true; scene.add(mound);
        if (has(rk)) { c.putArt(rk, gx + 1.3, gz + 0.6, i, 0.8); c.putArt(rk, gx - 1.2, gz - 0.9, i + 2, 0.55); }
        if (has(shrub)) c.putArt(shrub, gx + 0.4, gz + 1.8, i, 0.7);
        const sb = model('y_stub_snow'), st2 = sb || new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.9, 6), new THREE.MeshStandardMaterial({ color: 0x5a4a38 })); st2.position.set(gx - 0.2, H(gx, gz) + (sb ? -0.08 : 0.3), gz - 1.6); scene.add(st2); }
      /* 부대: 아버지 · (석이) · 솥단지 + 병사들(부대 띠만큼) — 모닥불 둘레 */
      st.avail = ['kang']; if (T.seok) st.avail.push('seok'); st.avail.push('sot');
      const NV = clamp(Math.round(S.band.troop / 6), 6, 12), order = ['kang', ...(T.seok ? ['seok'] : []), 'sot'];
      for (let i = 0; i < NV + order.length; i++) { const k = order[i] || null, a = (i / (NV + order.length)) * Math.PI * 2 + 0.6, r = 3.0 + (i % 2) * 1.3, x = FIRE[0] + Math.sin(a) * r, z = FIRE[1] + Math.cos(a) * r, m = { k, ring: [x, z] };
        if (k) { const p = k === 'kang' ? P.kang : ppl.cast(WHO[k].cast, x, z, Math.atan2(FIRE[0] - x, FIRE[1] - z), { speed: 2.6 }); p.m.visible = true; p.x = p.tx = x; p.z = p.tz = z; p.quiet = true; p.look = null; p.speed = 2.6; p.pose = 'stand'; m.p = p; P[k] = p; }
        else m.u = army.iaS[i % 3].add({ x, z, ry: Math.atan2(FIRE[0] - x, FIRE[1] - z) });
        st.mem.push(m); }
      const mk = (x, z) => { const g = new THREE.Group(), mp = model('y_mark_pole', { flag: 0xd8402e }), pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.9, 6), new THREE.MeshStandardMaterial({ color: 0x5a4028 })); pole.position.y = 0.95; g.add(mp || pole);
        const cl = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.34), new THREE.MeshStandardMaterial({ color: 0xd8402e, side: THREE.DoubleSide })); cl.position.set(0.3, 1.7, 0); if (!mp) g.add(cl); g.position.set(x, H(x, z), z); g.visible = false; scene.add(g); return g; };
      for (let i = 0; i < 3; i++) st.markM.push(mk(0, 0));
      /* 고개 너머 사냥막(눈에 묻힌 지붕) */
      const hut = F('bo_shed', 'cs_loghouse'); if (has(hut)) c.putArt(hut, 133.5, -46, 0.3, 0.75); },
    sidePt(i, sd) { const f = FORK[i]; return [f[0] + (sd === 'L' ? -SIDE : SIDE), f[1]]; },
    scoutGo() { if (st.ph !== 'days') return; st.ph = 'scout'; st.pt = 0; S.frozen = false; st.idleB = 0;
      c.later(4.4, () => say('갈림길마다 왼쪽 · 오른쪽 — 바람이 쓸고 간 쪽(바위 · 덤불이 드러난 쪽)이 단단하다. 매끈한 눈 둔덕은 속이 비었다', 'fork0', 5)); c.refreshTasks(); },
    /* 눈 둔덕: 들어서면 허리까지 빠져 느려진다 */
    sink() { if (!st.prev || S.frozen) return; for (let i = 0; i < 3; i++) { const bad = GOOD[i] === 'L' ? 'R' : 'L', [bx, bz] = ch.sidePt(i, bad); if (dist(S.px, S.pz, bx, bz) < 3.0) {
        S.px = st.prev[0] + (S.px - st.prev[0]) * 0.3; S.pz = st.prev[1] + (S.pz - st.prev[1]) * 0.3;
        if (!st.sunk[i] && S.moving) { st.sunk[i] = true; SFX.rustle(); say('푹! 눈이 허리까지 빠진다 — 매끈한 눈 둔덕은 속이 비었다', null, 3.2); } } } },
    plant(i, sd) { if (st.mk[i] || st.ph !== 'scout') return; const good = sd === GOOD[i]; st.mk[i] = good ? 'good' : 'bad'; st.mkSide = st.mkSide || []; st.mkSide[i] = sd; SFX.page();
      const [x, z] = ch.sidePt(i, sd), m = st.markM[i]; m.position.set(x, H(x, z), z); m.visible = true;
      say(good ? `갈림길 ${i + 1} — 단단하다. 바람이 쓸고 간 바위 쪽에 표시 막대를 꽂았다` : `갈림길 ${i + 1} — 발이 푹푹 빠지는데… 여기에 꽂았다`, null, 3); c.refreshTasks(); },
    look() { if (st.looked) return; st.looked = true; st.lookT = 0; SFX.good(); S.frozen = true;
      say('고개 너머 — 흰 숲이 조용하다. 사람도 불빛도 없다. 아버지가 말한 사냥막 지붕이 눈에 묻혀 있다', null, 4.2);
      c.later(3.4, () => { S.frozen = false; st.ph = 'back'; st.backT = 0; say('이제 부대에게 — 눈이 표시를 덮기 전에 모닥불까지 내려가자!', null, 3.4); c.refreshTasks(); }); c.refreshTasks(); },
    report(by) { if (st.ph !== 'back') return; st.backBy = by; const late = st.backT > BURY; if (!st.buryBeat) { st.buryBeat = 1; c.clockEnd('r5bury', by === 'me' && !late, { k: clamp(1 - st.backT / BURY, 0, 1), who: '아버지(강 포수)', line: '눈이 덮기 직전이다 — 표시가 아직 보인다!', lost: '표시가 반쯤 눈에 묻혔다', road: '줄이 길을 더듬어 고개로 오른다', warm: '석이 — 「네 표시 덕에 발이 덜 빠진다」' }); }
      if (by === 'me') { ppl.talk(P.kang, late ? '늦었구나 — 표시가 반쯤 묻혔다. 그래도 찾아가 보자.' : '수고했다! 네 표시를 따라가자 — 앞장서라.', 3.4); if (late) band('troop', -2, '표시가 반쯤 눈에 묻혔다 — 줄이 길을 더듬었다'); else band('troop', 1, '표시가 묻히기 전에 돌아왔다'); }
      else { cmd('아버지(강 포수)', '표시가 다 묻혔다 — 내가 앞장서마. 길을 더듬어 가자.', 3.6); band('troop', -2, '표시가 눈에 묻혀 아버지가 길을 더듬었다'); st.lineSelf = true; st.assist.push('back'); }
      if (late || by !== 'me') { st.buried = true; for (const m of st.markM) m.scale.y = 0.55; }
      st.ph = 'lead'; st.pt = 0; st.noLeadT = 0; ch.buildLead(); c.refreshTasks();
      if (by === 'me') c.later(3.6, () => say('줄 맨 앞에서 앞장서자 — 8걸음 안에서 앞서 걸으면 따라온다. 뛰면 줄이 못 따라온다', 'lead1', 4)); },
    /* 줄이 갈 길: 표시를 꽂은 쪽으로(안 꽂았으면 아버지가 더듬어 고른 길 — 좋은 쪽이지만 느리다) */
    buildLead() { const side = (i) => st.mkSide && st.mkSide[i] ? st.mkSide[i] : GOOD[i], pts = [[147.6, 91.6], [145.6, 82]], idx = [];
      const mids = [[142.2, 55], [140.2, 28], [138.6, 4]];
      for (let i = 0; i < 3; i++) { const [x, z] = ch.sidePt(i, side(i)); pts.push([x, z + 4]); idx.push(pts.length); pts.push([x, z]); pts.push([x * 0.5 + FORK[i][0] * 0.5, z - 4]); pts.push(mids[i]); }
      pts.push([TOP[0], TOP[1] + 1.5]); st.LP = c.path(pts); st.fS = idx.map((j) => { let s = 0; for (let q = 0; q < j; q++) s += dist(pts[q][0], pts[q][1], pts[q + 1][0], pts[q + 1][1]); return s; }); st.lineS = 0; },
    badAt(s) { for (let i = 0; i < 3; i++) if ((st.mk[i] === 'bad') && Math.abs(s - st.fS[i]) < 5) return true; return false; },
    sOn(x, z) { const L = st.LP; let bs = 0, bd = 1e9; for (let s = 0; s <= L.L; s += 1) { const a = L.at(s), d = dist(x, z, a[0], a[1]); if (d < bd) { bd = d; bs = s; } } return { s: bs, d: bd }; },
    partB(dt) { const ph = st.ph;
      if (st.glow) { st.glow.material.opacity = 0.8 + Math.sin(S.t * 11) * 0.12; st.fireL.intensity = 22 + Math.sin(S.t * 13) * 5; } if (st.fsm) st.fsm.update(dt);
      if (ph === 'scout') { st.idleB = S.moving ? 0 : st.idleB + dt; if ((st.idleB > 26 && !st.mk.some(Boolean)) || st.pt > 110) { st.assist.push('scout'); ch.skipScout(); } }
      if (ph === 'back') { st.backT += dt; if (st.backT > BURY && !st.buriedSaid) { st.buriedSaid = true; st.buried = true; for (const m of st.markM) m.scale.y = 0.55; say('눈이 표시 막대를 덮어 간다 — 어서!', null, 3); } if (st.backT > BURY + 16) ch.report('dad'); }
      if (ph === 'lead') ch.leadStep(dt);
      if (ph === 'top' && st.pt > 22 && c.choosing() && !st.fw) { c.closeChoice(); st.assist.push('pick'); ch.picked('kang'); }
      if (ph === 'bye') { const p = P[st.fw]; if (st.pt > 14) { p.tx = S.px - 1.2; p.tz = S.pz + 0.4; p.speed = 2.4; if (dist(p.x, p.z, S.px, S.pz) < 2.2) { st.assist.push('bye'); ch.together(); } } }
      if (ph === 'together' && st.pt > 1.4) { const p = P[st.fw]; p.look = null; if (!p.moving) p.ry = Math.PI * 0.95; S.pdir2 = Math.PI * 0.95; }
      if (ph === 'together' && st.pt > 6.5) ch.leave();
      if (ph === 'leave') { st.lt += dt; if (st.lt > 17) ch.finish(); } },
    skipScout() { if (st.ph !== 'scout') return; cmd('아버지(강 포수)', '눈이 더 쌓이기 전에 — 내가 앞장서마. 따라오너라.', 3.4); st.ph = 'back'; st.backT = BURY + 1; st.looked = st.looked || false; ch.report('dad'); },
    leadStep(dt) { const L = st.LP, head = L.at(st.lineS), me = ch.sOn(S.px, S.pz), dH = dist(S.px, S.pz, head[0], head[1]);
      const lead = dH < 9 && me.s >= st.lineS - 0.6 && me.d < 7 && !S.running, slow = ch.badAt(st.lineS) ? 0.42 : 1;
      if (slow < 1 && !st.badSaid) { st.badSaid = true; say('줄이 눈구덩이에 빠졌다 — 표시를 둔덕 쪽에 꽂았구나. 한 사람씩 끌어낸다', null, 3.6); SFX.bad(); }
      if (slow < 1) st.badHit += dt;
      if (lead && !st.lineSelf) { const ds = Math.min(2.4 * slow * dt, Math.max(0, me.s + 2.5 - st.lineS)); st.lineS += ds; st.ledS += ds; st.noLeadT = 0; }
      else { if (st.lineSelf) st.lineS += 1.3 * slow * dt; else { st.noLeadT += dt; if (st.noLeadT > 16) { st.lineSelf = true; st.assist.push('lead'); ppl.talk(P.kang, '내가 앞장서마 — 너는 따라오너라.', 3); } } }
      if (dH < 12 && S.running && !st.runSaid) { st.runSaid = true; say('뛰면 줄이 못 따라온다 — 걸어서 앞장서자', null, 2.6); }
      if (st.lineS >= L.L - 0.3) ch.toTop(); },
    lineStep(dt) { const ph = st.ph, L = st.LP;
      for (let i = 0; i < st.mem.length; i++) { const m = st.mem[i]; let tx, tz, v = 2.6;
        if (ph === 'days' || ph === 'scout' || ph === 'back' || !L) [tx, tz] = m.ring;
        else if (ph === 'leave') { const s = st.lt * 2.3 - 1.8 * i; if (s > 0) { const a = NP.at(Math.min(NP.L, s)); tx = a[0] + (i % 2 ? 0.4 : -0.4); tz = a[1]; } else { const a = L.at(clamp(L.L + s, 0, L.L)); tx = a[0]; tz = a[1]; } }
        else { const a = L.at(clamp(st.lineS - 1.8 * (i + 1), 0, L.L)), off = i % 2 ? 0.45 : -0.45; tx = a[0] + Math.cos(a[2]) * off; tz = a[1] - Math.sin(a[2]) * off; v = ch.badAt(st.lineS - 1.8 * (i + 1)) ? 1.1 : 3.2; }
        if (m.p) { if ((ph === 'together' || ph === 'bye') && m.k === st.fw) continue; m.p.tx = tx; m.p.tz = tz; m.p.speed = v; }
        else { const u = m.u, d = dist(u.x, u.z, tx, tz); if (d > 0.3) { const s = Math.min(d, (d > 6 ? v * 1.3 : v) * dt); u.x += (tx - u.x) / d * s; u.z += (tz - u.z) / d * s; u.ry = Math.atan2(tx - u.x, tz - u.z); } else if (ph === 'scout' || ph === 'back' || ph === 'days') u.ry = Math.atan2(FIRE[0] - u.x, FIRE[1] - u.z); } } },
    toTop() { if (st.ph !== 'lead') return; st.ph = 'top'; st.pt = 0; st.led = st.ledS >= st.LP.L * 0.5 ? 'me' : 'dad'; S.frozen = false;
      if (dist(S.px, S.pz, TOP[0], TOP[1]) > 18) { S.px = TOP[0] + 1.2; S.pz = TOP[1] + 3; }
      if (st.led === 'me') band('troop', 2, '줄을 이끌고 표시를 따라 고개를 넘었다'); SFX.good();
      say('고개 꼭대기 — 눈 덮인 골짜기가 발아래다. 부대는 여기서 북쪽으로, 나는 마을로 돌아간다', null, 4); ch.openPick(); },
    openPick() { st.ph = 'top'; st.pickT = 0;
      choose('누구와 마지막 인사를 할까', st.avail.map((k) => ({ ic: GIFT[k].ic, t: GIFT[k].t, s: GIFT[k].s, gain: GIFT[k].gain, fn: () => ch.picked(k) })), '모두에게 손을 흔들지만, 나란히 서서 인사할 사람은 한 사람 — 나는 마을로 돌아가 봄에 다시 소식을 나른다'); c.refreshTasks(); },
    picked(k) { if (st.fw) return; st.fw = k; st.ph = 'bye'; st.pt = 0; const p = P[k]; p.tx = p.x; p.tz = p.z; pad('bye', p.x + 1.3, p.z, 0xffcf4d, 1.8); say(`${WHO[k].short} 곁(노란 고리)에 가서 나란히 서자`, null, 3); c.refreshTasks(); },
    together() { if (st.ph !== 'bye') return; st.ph = 'together'; st.pt = 0; const k = st.fw, p = P[k], G = GIFT[k]; st.gift = k; S.frozen = true;
      p.tx = S.px - 1.2; p.tz = S.pz + 0.2; p.look = 'me'; ppl.talk(p, G.talk, 5, 2.6); c.later(5.2, () => say(`${G.short} — 「봄에 꼭 다시 봐요.」`, null, 3));
      if (k === 'kang') st.coldMul = 0.85; if (k === 'seok') band('troop', 2, '쪽지 주머니 — 이제 석이가 부대의 연락원'); if (k === 'sot') band('hunger', -4, '언 감자 두 알 — 고개 너머에서 국을 끓인다'); c.refreshTasks(); },
    leave() { if (st.ph !== 'together') return; st.ph = 'leave'; st.lt = 0; SFX.drum(0.35); P[st.fw].look = null; c.refreshTasks();
      c.later(1.6, () => ppl.talk(P.kang, st.fw === 'kang' ? '봄에 보자.' : '얘야, 마을을 부탁한다. 봄에 보자.', 2.8));
      c.later(6.5, () => card('마지막 소식', '나는 눈길을 달려 내려간다 — 상촌 사람들에게 «부대는 고개를 넘었다»', 4.4, '❄ 연락원'));
      c.later(11.2, () => cmd('봄에 들려온 소식 · 『독립신문』 1921 줄여 옮김', '싸움 뒤 독립군은 눈 덮인 긴 숲을 지났다. 손발이 언 사람이 많았으나, 독립을 바라며 아무도 원망하지 않았다고 한다.', 6)); },
    /* 연락원은 한곳에 머물지 않는다 */
    still(dt) { const busy = S.moving || (c.CH && ch.job()) || c.choosing(); if (!busy) { st.stillT += dt; if (st.stillT > 12) { st.stillT = 0; say(st.ph === 'run' ? '연락원은 한곳에 머물지 않는다 — 수색대가 올라온다!' : '연락원은 한곳에 머물지 않는다 — 눈이 쌓인다!', null, 3); } } else st.stillT = 0; },
    /* ───── 할 일 ───── */
    job() { if (c.choosing()) return null; const ph = st.ph;
      if (ph === 'brief') return !st.heard && st.t > 4 && near([P.kang.x, P.kang.z], 3.2) ? { key: 'news', need: 0.6, label: '아버지 이야기 듣기', fn: () => ch.listen() } : null;
      if (ph === 'sang') return !st.V.sang.by && near(FDOOR, 2.2) ? { key: 'fdoor', need: 0.7, label: '친구네 문 두드려 알리기', fn: () => ch.tellFriend() } : null;
      if (ph === 'run' || ph === 'up') { for (const k of KEYS) { const v = st.V[k];
          if (!v.rung && !v.late && near(VD[k].bellP, 2.3)) return { key: 'bell' + k, need: 1.0, label: `${VN[k]} 종 치기`, fn: () => ch.ring(k) };
          if (v.rung && !v.help) { const hp = P['h' + k]; if (dist(S.px, S.pz, hp.x, hp.z) < 2.8) return { key: 'help' + k, need: 0.7, label: `${VD[k].helper.ex.name} 부르기`, fn: () => ch.call(k) }; } }
        if (ph === 'up' && st.upAt && near(st.upAt, 3.2)) return { key: 'up', need: 0.8, label: '산길 위에서 지켜보기', fn: () => ch.startWatch() };
        return null; }
      if (ph === 'scout') { for (let i = 0; i < 3; i++) { if (st.mk[i]) continue; for (const sd of ['L', 'R']) if (near(ch.sidePt(i, sd), 1.9)) return { key: `f${i}${sd}`, need: 0.8, label: `${sd === 'L' ? '왼쪽' : '오른쪽'} 길에 표시 막대 꽂기`, fn: () => ch.plant(i, sd) }; }
        if (!st.looked && st.mk.every(Boolean) && near(TOP, 3.4)) return { key: 'look', need: 1.0, label: '고개 너머 살피기', fn: () => ch.look() }; return null; }
      if (ph === 'back' && dist(S.px, S.pz, P.kang.x, P.kang.z) < 2.9) return { key: 'back', need: 0.7, label: '아버지에게 «길을 찾았다»', fn: () => ch.report('me') };
      if (ph === 'bye') { const p = P[st.fw]; if (dist(S.px, S.pz, p.x, p.z) < 2.8) return { key: 'bye', need: 1.2, label: `${jo(WHO[st.fw].short, '과', '와')} 나란히 서기`, fn: () => ch.together() }; }
      return null; },
    /* 골짜기 바닥 길잡이: 먼 데로 갈 때는 골짜기 길의 다음 마디 */
    via(tg) { const zP = S.pz, zT = tg[1]; if (Math.abs(zT - zP) < 26) return tg; const dir = Math.sign(zT - zP); let best = null;
      for (const q of VP) { if ((q[1] - zP) * dir < 9 || (q[1] - zT) * dir > -6) continue; if (!best || Math.abs(q[1] - zP) < Math.abs(best[1] - zP)) best = q; } return best || tg; },
    wayB(tg) { const W = [[147, 86], [143.6, 74], ...FORK.map((f) => f), [TOP[0], TOP[1]]]; if (Math.abs(tg[1] - S.pz) < 14) return tg; const dir = Math.sign(tg[1] - S.pz); let best = null;
      for (const q of W) { if ((q[1] - S.pz) * dir < 6 || (q[1] - tg[1]) * dir > -4) continue; if (!best || Math.abs(q[1] - S.pz) < Math.abs(best[1] - S.pz)) best = q; } return best || tg; },
    tasks() { const L = [], ph = st.ph;
      if (!B2()) {
        L.push({ id: 'news', req: true, t: '아버지(강 포수)의 소식 듣기', how: '아버지 곁(노란 고리)에 <b>가만히</b>', done: () => st.ph !== 'brief', at: () => (st.ph === 'brief' ? [P.kang.x, P.kang.z] : null), tag: '🧔 아버지' });
        L.push({ id: 'sang', req: true, t: '상촌 친구네에 소식', how: '친구네 문간(노란 고리)에 <b>가만히</b> — 친구네가 상촌 집집이 깨운다', done: () => after('sang'), get wait() { return st.ph === 'brief'; }, at: () => (st.ph !== 'sang' ? null : st.V.sang.by ? [P.fr.x, P.fr.z] : ch.via(FDOOR)), tag: () => (st.V.sang.by ? '🧑 친구네가 듣는다' : '🚪 상촌 친구네') });
        for (const k of st.order || KEYS) { const v = st.V[k], d = VD[k];
          L.push({ id: k, req: true, t: v.rung && !v.fin ? `${d.stuck.ex.name} — 업어 갈 사람 부르기` : `${d.name}에 종 — 수색대보다 먼저`,
            how: () => (!v.rung ? `${d.name} 종(노란 고리)에 <b>가만히</b> — 골짜기 길로 달려가자` : `나는 업을 수 없다 — ${d.helper.busy} ${d.helper.ex.name} 곁에 <b>가만히</b>`),
            done: () => v.rung && !!v.help, gone: () => v.late, get wait() { return st.ph !== 'run' && st.ph !== 'up'; },
            at: () => { if (st.ph !== 'run' && st.ph !== 'up') return null; if (!v.rung && !v.late) return ch.via(d.bellP); if (v.rung && !v.help) { const hp = P['h' + k]; return ch.via([hp.x, hp.z]); } return null; },
            tag: () => (!v.rung ? `🔔 ${d.name} 종` : `🧑 ${d.helper.ex.name}`) }); }
        L.push({ id: 'up', req: true, t: '산길 위 — 사람들 곁에서 지켜보기', how: '산길 위 초록 고리에 <b>가만히</b>', done: () => after('up'), get wait() { return st.ph !== 'up'; }, at: () => (st.ph === 'up' ? st.upAt : null), tag: '⛰ 산길 위' });
      } else {
        for (let i = 0; i < 3; i++) L.push({ id: 'f' + i, req: true, t: `갈림길 ${i + 1} — 단단한 쪽에 표시 막대`, how: () => (near(FORK[i], 9) ? '바람이 쓸고 간 쪽(바위 · 덤불)이 단단하다 — 그쪽 노란 고리에 <b>가만히</b>' : '고갯길을 올라 갈림길로'),
          done: () => !!st.mk[i], gone: () => after('scout') && !st.mk[i], get wait() { return st.ph !== 'scout'; }, at: () => (st.ph === 'scout' && !st.mk[i] ? (near(FORK[i], 12) ? [FORK[i][0], FORK[i][1] + 4.5] : ch.wayB(FORK[i])) : null), tag: () => (near(FORK[i], 9) ? '🪵 어느 쪽이 단단할까' : `🪵 갈림길 ${i + 1}`) });
        L.push({ id: 'look', req: true, t: '고개 너머 살피기', how: '고개 꼭대기(초록 고리)에 <b>가만히</b>', done: () => st.looked, gone: () => after('scout') && !st.looked, get wait() { return st.ph !== 'scout' || !st.mk.every(Boolean); }, at: () => (st.ph === 'scout' && !st.looked ? ch.wayB(TOP) : null), tag: '⛰ 고개 꼭대기' });
        L.push({ id: 'back', req: true, t: '눈이 표시를 덮기 전에 — 아버지에게', how: '모닥불 곁 아버지에게 <b>가만히</b> «길을 찾았다»', done: () => st.backBy === 'me', gone: () => st.backBy === 'dad', get wait() { return st.ph !== 'back'; }, at: () => (st.ph === 'back' ? ch.wayB([P.kang.x, P.kang.z]) : null), tag: '🧔 아버지 — 모닥불' });
        L.push({ id: 'lead', req: true, t: st.lineSelf ? '아버지를 따라 고개 꼭대기로' : '줄을 이끌고 표시를 따라 고개로', how: () => (st.lineSelf ? '아버지가 앞장선다 — 줄과 함께 오르자' : '줄 맨 앞에서 8걸음 안 — <b>걸어서</b> 앞장서자(뛰면 줄이 못 따라온다)'), done: () => after('lead'), get wait() { return st.ph !== 'lead'; },
          at: () => { if (st.ph !== 'lead') return null; const a = st.LP.at(Math.min(st.LP.L, st.lineS + (st.lineSelf ? 0 : 3))); return [a[0], a[1]]; }, tag: () => (st.lineSelf ? '🧔 아버지가 앞장' : '⛰ 앞장서기') });
        L.push({ id: 'bye', req: true, t: st.fw ? `${jo(WHO[st.fw].short, '과', '와')} 나란히 서기` : '마지막 인사', how: () => (st.fw ? `${WHO[st.fw].short} 곁(노란 고리)에 <b>가만히</b>` : ''), done: () => after('bye'), get wait() { return st.ph !== 'bye'; }, at: () => (st.ph === 'bye' ? [P[st.fw].x, P[st.fw].z] : null), tag: () => (st.fw ? `${WHO[st.fw].ic} ${WHO[st.fw].short}` : '') });
        L.push({ id: 'news2', req: true, t: '마을로 — 마지막 소식', how: '줄이 북쪽 흰 숲으로 작아진다', done: () => false, wait: true, at: () => null });
      }
      return L; },
    padsOn() { const ph = st.ph, run = ph === 'run' || ph === 'up';
      pads.dad.m.visible = ph === 'brief' && !st.heard; pads.fdoor.m.visible = ph === 'sang' && !st.V.sang.by;
      for (const k of KEYS) { const v = st.V[k]; pads['bell' + k].m.visible = run && !v.rung && !v.late; const hp = P['h' + k], on = run && v.rung && !v.help; pads['help' + k].m.visible = on; if (on) pads['help' + k].m.position.set(hp.x - (k === 'jung' ? 1.2 : -1.2), H(hp.x, hp.z) + 0.12, hp.z + 0.6); }
      pads.top.m.visible = ph === 'up';
      for (let i = 0; i < 3; i++) for (const sd of ['L', 'R']) pads[`f${i}${sd}`].m.visible = ph === 'scout' && !st.mk[i] && near(FORK[i], 16);
      pads.look.m.visible = ph === 'scout' && st.mk.every(Boolean) && !st.looked;
      pads.back.m.visible = ph === 'back'; if (ph === 'back') pads.back.m.position.set(P.kang.x + 1.1, H(P.kang.x, P.kang.z) + 0.12, P.kang.z + 0.8);
      pads.bye.m.visible = ph === 'bye'; },
    /* 마을마다 눈금(왼쪽 아래) */
    spot() { const el = $('spot'), on = (st.ph === 'sang' || st.ph === 'run' || st.ph === 'up') && !c.choosing(); if (!on) { if (el.style.display !== 'none') el.style.display = 'none'; return; } el.style.display = 'block'; const wide = innerWidth > 640, bt = wide ? '160px' : '', tp = ''   /* 폰은 CSS 자리(아래 200px) — 할 일 카드를 가리지 않게 */; if (el.style.bottom !== bt) { el.style.bottom = bt; el.style.top = tp; }
      const bar = (k) => { const left = Math.max(0, Math.ceil(st.dl[k] - st.tr)), w = Math.round(clamp((st.dl[k] - st.tr) / st.dl.sang, 0, 1) * 80), col = left < 15 ? '#c0402a' : left < 35 ? '#d8902a' : '#5a8a4a'; return `<span style="display:inline-block;width:${w}px;height:8px;background:${col};border-radius:4px;vertical-align:middle"></span> <b style="color:${col}">${left}초</b>`; };
      const row = (k) => { const f = st.foot[k]; let s;
        if (k === 'sang') s = st.V.sang.by ? `<span style="color:#3a7a3a">✔ 친구네가 집집이 깨운다${st.V.sang.by === 'dad' ? '(아버지가 알림)' : ''}</span>` : bar(k);
        else { const v = st.V[k]; if (v.late) s = '<span style="color:#7a7060">🌫 늦었다 — 빈 마을</span>'; else if (v.rung) s = `<span style="color:#3a7a3a">✔ 종을 쳤다${v.fin ? ' · 다 산으로' : v.help ? ` · ${jo(VD[k].helper.ex.name, '이', '가')} 업으러 간다` : ` · ${VD[k].stuck.ex.name} — 업어 갈 사람을!`}</span>`; else s = bar(k); }
        return `<tr><th>${VN[k]} <small>${f ? '👣'.repeat(f) : ''}</small></th><td>${s}</td></tr>`; };
      const h = `<b>❄ 수색대가 마을 어귀에 닿기까지</b><table>${['ha', 'jung', 'sang'].map(row).join('')}</table>`; if (el._h !== h) { el.innerHTML = h; el._h = h; } },
    /* 표시가 묻히는 시계(아래 띠) */
    gauge() { const g = $('gap'), on = st.ph === 'back'; g.style.display = on ? 'block' : 'none'; if (!on) return;
      if (!st.gapSet) { st.gapSet = 1; g.style.setProperty('--a', '0%'); g.style.setProperty('--b', '100%'); g.style.setProperty('--ic', "'🏃'"); }
      const d0 = dist(TOP[0], TOP[1], P.kang.x, P.kang.z), d = dist(S.px, S.pz, P.kang.x, P.kang.z), tl = clamp(1 - st.backT / BURY, 0, 1);
      g.querySelector('.z0').textContent = '고개'; g.querySelector('.z1').textContent = ''; g.querySelector('.z2').textContent = '모닥불';
      g.querySelector('.mk').style.left = (4 + clamp(1 - d / d0, 0, 1) * 88) + '%'; g.querySelector('.fire').style.width = tl * 100 + '%'; g.className = 'gauge ' + (tl < 0.3 ? 'near' : 'ok');
      g.querySelector('.lt').textContent = tl <= 0 ? '표시가 묻혀 간다 — 어서!' : d < 4 ? '아버지 곁에 가만히 서면 알린다' : S.running ? '눈길을 달려 내려간다' : '뛰어라 — 내리막은 빠르다(Shift)'; g.querySelector('.fl').textContent = '❄ 눈이 표시 막대를 덮기까지'; },
    tags(put) { const ph = st.ph;
      if (ph === 'brief' && st.t > 4.5 && !st.heard) put(P.kang.x, H(P.kang.x, P.kang.z) + 2.6, P.kang.z, '🧔 아버지(강 포수)<small>강가에서 올라왔다</small>', 'good');
      if (ph === 'sang' || ph === 'run' || ph === 'up' || ph === 'pick') {
        for (const k of KEYS) { const d = VD[k], v = st.V[k], left = Math.max(0, Math.ceil(st.dl[k] - st.tr)); if (dist(S.px, S.pz, d.bell[0], d.bell[1]) > 210) continue; put(d.bell[0], H(d.bell[0], d.bell[1]) + 4.2, d.bell[1], `🔔 ${d.name} <small>${v.late ? '🌫 늦었다 — 비었다' : v.rung ? '✔ 알렸다' : `⏳ ${left}초`}</small>`, v.late ? '' : v.rung ? 'good' : left < 15 ? 'warn' : '');
          const sk = P['s' + k];
          if (v.rung && sk.m.visible && dist(S.px, S.pz, sk.x, sk.z) < 50) put(sk.x, H(sk.x, sk.z) + 2.4, sk.z, `${d.stuck.ex.name}<small>혼자 못 걷는다</small>`, 'warn'); }
        if (ph === 'sang' && !st.V.sang.by) put(FDOOR[0], H(FDOOR[0], FDOOR[1]) + 3, FDOOR[1] - 1, '🚪 상촌 친구네<small>복남이네 집</small>');
        if (st.colHead && st.tr > 1 && dist(S.px, S.pz, st.colHead[0], st.colHead[1]) < 170) put(st.colHead[0], H(st.colHead[0], st.colHead[1]) + 4, st.colHead[1], '🔥 수색대 횃불<small>멀리서만 — 가까이 가지 말자</small>', 'hot');
        if (ph === 'up' && st.upAt) put(st.upAt[0], H(st.upAt[0], st.upAt[1]) + 3, st.upAt[1], '⛰ 사람들 곁<small>여기서 지켜본다</small>', 'good'); }
      if (ph === 'watch' && st.watchT > 1.2) { const n = st.vp.jung.length + st.vp.ha.length + 2; if (st.upAt) put(st.upAt[0], H(st.upAt[0], st.upAt[1]) + 3.5, st.upAt[1], `⛰ 산 위 — 마을 사람 ${n}명<small>모두 무사하다</small>`, 'good');
        if (st.colHead) put(st.colHead[0], H(st.colHead[0], st.colHead[1]) + 4, st.colHead[1], '🔥 수색대<small>빈 마을을 뒤진다 — 사람은 없다</small>', 'hot');
        if (st.watchT > 4) for (const k of KEYS) if (st.V[k].late) put(VD[k].smoke[0], H(VD[k].smoke[0], VD[k].smoke[1]) + 10, VD[k].smoke[1], `🌫 ${VN[k]}<small>빈 마을 — 사람은 산에 있다</small>`); }
      if (ph === 'scout') { for (let i = 0; i < 3; i++) { if (st.mk[i] || !near(FORK[i], 18)) continue; for (const sd of ['L', 'R']) { const [x, z] = ch.sidePt(i, sd); if (near([x, z], 2.2)) continue; put(x, H(x, z) + 3.4, z, `${sd === 'L' ? '⬅ 왼쪽 길' : '오른쪽 길 ➡'}`); } }
        if (st.mk.every(Boolean) && !st.looked && !near(TOP, 4)) put(TOP[0], H(TOP[0], TOP[1]) + 3.2, TOP[1], '⛰ 고개 꼭대기<small>고개 너머를 살피자</small>', 'good'); }
      if (ph === 'back' && !near([P.kang.x, P.kang.z], 4)) put(P.kang.x, H(P.kang.x, P.kang.z) + 2.7, P.kang.z, '🧔 아버지<small>모닥불 곁에서 기다린다</small>', 'good');
      if (ph === 'lead' && st.lineSelf) put(P.kang.x, H(P.kang.x, P.kang.z) + 2.7, P.kang.z, '🧔 아버지<small>앞장서 길을 더듬는다</small>');
      if ((ph === 'back' || ph === 'lead') && st.markM.length) for (let i = 0; i < 3; i++) { const m = st.markM[i]; if (!m.visible || dist(S.px, S.pz, m.position.x, m.position.z) > 40 || dist(S.px, S.pz, m.position.x, m.position.z) < 3) continue; put(m.position.x, m.position.y + 2.3, m.position.z, `🚩 표시 ${i + 1}${st.mk[i] === 'bad' ? '<small>눈 둔덕 쪽</small>' : ''}`, st.mk[i] === 'bad' ? 'warn' : ''); }
      if (ph === 'leave' && st.lt < 8) { const i = st.mem.findIndex((m) => m.k === st.fw), p = P[st.fw]; if (i >= 0 && p) put(p.x, H(p.x, p.z) + 2.8, p.z, `👋 ${WHO[st.fw].short}`, 'good'); } },
    mini(g, k, X, Z) {
      if (B2()) { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; g.setLineDash([4, 3]); g.beginPath(); [[147, 90], [145, 80], ...FORK, TOP].forEach((p, i) => (i ? g.lineTo(X(p[0]), Z(p[1])) : g.moveTo(X(p[0]), Z(p[1])))); g.stroke(); g.setLineDash([]);
        g.fillStyle = '#ff9a40'; g.beginPath(); g.arc(X(FIRE[0]), Z(FIRE[1]), 4.5, 0, 6.28); g.fill(); g.fillStyle = '#8ad08a'; g.fillRect(X(TOP[0]) - 4, Z(TOP[1]) - 4, 8, 8);
        for (let i = 0; i < 3; i++) { g.fillStyle = st.mk[i] === 'good' ? '#5ad07a' : st.mk[i] === 'bad' ? '#e0602a' : '#ffcf4d'; g.beginPath(); g.arc(X(FORK[i][0]), Z(FORK[i][1]), 3.6, 0, 6.28); g.fill(); }
        for (const m of st.mem) { const x = m.p ? m.p.x : m.u.x, z = m.p ? m.p.z : m.u.z; g.fillStyle = '#e6e0d0'; g.beginPath(); g.arc(X(x), Z(z), 2.2, 0, 6.28); g.fill(); } return; }
      g.fillStyle = st.V.sang.by ? '#5ad07a' : '#ffcf4d'; g.beginPath(); g.arc(X(FDOOR[0]), Z(FDOOR[1]), 4.5, 0, 6.28); g.fill();
      for (const q of KEYS) { const v = st.V[q], b = VD[q].bell; g.fillStyle = v.late ? '#8a8478' : v.rung ? '#5ad07a' : '#ffcf4d'; g.strokeStyle = '#2a2410'; g.lineWidth = 2; g.beginPath(); g.arc(X(b[0]), Z(b[1]), 6, 0, 6.28); g.fill(); g.stroke();
        if (v.rung && !v.help) { const hp = P['h' + q]; g.fillStyle = '#ffcf4d'; g.fillRect(X(hp.x) - 3.5, Z(hp.z) - 3.5, 7, 7); } }
      if (st.upAt && st.ph === 'up') { g.fillStyle = '#3fb46a'; g.beginPath(); g.arc(X(st.upAt[0]), Z(st.upAt[1]), 4.5, 0, 6.28); g.fill(); }
      if (st.colHead && st.tr > 0) { g.fillStyle = '#e0301e'; g.beginPath(); g.arc(X(st.colHead[0]), Z(st.colHead[1]), 4, 0, 6.28); g.fill(); } },
    /* 폰: 아래쪽 반은 단추가 덮으니 늘 높이 */
    camAt() { const ph = innerWidth < innerHeight, py = H(S.px, S.pz); if (st.ph === 'brief' || st.ph === 'watch' || st.ph === 'days' || st.ph === 'together' || st.ph === 'leave') return null;
      if (ph) { const a = S.yaw, ah = st.ph === 'lead' ? 4 : -2; return { pos: [S.px + Math.sin(a) * 13, py + 30, S.pz + Math.cos(a) * 13], look: [S.px + Math.sin(a) * ah, py, S.pz + Math.cos(a) * ah], fov: 56 }; }
      if (st.ph === 'lead') { const a = S.yaw; return { pos: [S.px + Math.sin(a) * 18, py + 15, S.pz + Math.cos(a) * 18], look: [S.px - Math.sin(a) * 4, py, S.pz - Math.cos(a) * 4], fov: 48 }; }
      if (c.forestAt(S.px, S.pz) >= 2) { const a = S.yaw; return { pos: [S.px + Math.sin(a) * 18, py + 30, S.pz + Math.cos(a) * 18], look: [S.px - Math.sin(a) * 3, py, S.pz - Math.cos(a) * 3], fov: 46 }; }
      return null; },
    cine() { const ph = st.ph, tall = innerWidth < innerHeight;
      if (ph === 'brief' && st.t < 4.2) { const y = H(DAD0[0], DAD0[1]); return { pos: [DAD0[0] + 5.5, y + 3.2, DAD0[1] + 6.5], look: [DAD0[0] - 1.4, y + 1.2, DAD0[1] - 0.4], fov: tall ? 62 : 46, snap: st.t < 0.1 }; }
      if (ph === 'watch' && st.upAt) { const k = clamp(st.watchT / 11, 0, 1), u = st.upAt, vb = VD[ch.lastK()].bell, lk = [(u[0] + vb[0]) / 2, (u[1] + vb[1]) / 2], y = H(u[0], u[1]), dx = u[0] - vb[0], dz = u[1] - vb[1], l = Math.hypot(dx, dz) || 1;
        return { pos: [u[0] + dx / l * (8 + k * 4), y + 40 + k * 6, u[1] + dz / l * (8 + k * 4)], look: [lk[0], H(lk[0], lk[1]) + 1, lk[1]], fov: tall ? 74 : 58 }; }
      if (ph === 'days') { const y = H(FIRE[0], FIRE[1]); return { pos: [FIRE[0] + 9, y + 6, FIRE[1] + 9], look: [FIRE[0] - 1, y + 1, FIRE[1] - 3], fov: tall ? 64 : 46, snap: st.pt < 0.1 }; }
      if (ph === 'scout' && st.lookT != null && st.looked && S.frozen) { const y = H(TOP[0], TOP[1]); return { pos: [TOP[0] + 2, y + 5, TOP[1] + 9], look: [TOP[0] - 1, y - 2, TOP[1] - 50], fov: tall ? 64 : 48 }; }
      if (ph === 'together') { const p = P[st.fw], cx = (S.px + p.x) / 2, cz = (S.pz + p.z) / 2, y = H(cx, cz); return { pos: [cx + 1.8, y + 2.4, cz - 6.2], look: [cx, y + 1.3, cz], fov: tall ? 58 : 40, snap: st.pt < 0.5 }; }
      if (ph === 'leave') { const k = clamp(st.lt / 14, 0, 1), y = H(TOP[0], TOP[1]); return { pos: [S.px + 2.5 - k, y + 3.6 + k * 4, S.pz + 7 + k * 5], look: [TOP[0] - 0.5, y + 1 - k * 2, TOP[1] - 20 - k * 30], fov: tall ? 62 : 48 }; }
      return null; },
    /* 수색대 횃불 가까이 · 강 쪽으로는 못 간다 */
    block(nx, nz) { if (B2()) return false; if (nz > 478 && nz > S.pz) { ch.blockSay('더 아래는 강 쪽 — 수색대가 올라온다. 하촌까지만'); return true; }
      const hd = st.colHead; if (hd && st.tr > 2) { const d1 = dist(nx, nz, hd[0], hd[1]); if (d1 < 30 && d1 < dist(S.px, S.pz, hd[0], hd[1])) { ch.blockSay('수색대 횃불 — 가까이 가지 말자'); return true; } }
      return false; },
    blockSay(t) { if (st.t - st.blockT > 2.5) { st.blockT = st.t; say(t, null, 2.2); } },
    finish() { if (st.done) return; st.done = true; st.ph = 'done'; S.frozen = false;
      const T = S.tags, B = S.band, savedK = ['sang', 'jung', 'ha'].filter((k) => (k === 'sang' ? !!st.V.sang.by : st.V[k].rung)), saved = savedK.length, k = st.fw || 'kang', nm = WHO[k].name;
      const markOk = st.mk.filter((q) => q === 'good').length, bad = st.mk.filter((q) => q === 'bad').length, none = st.mk.filter((q) => !q).length;
      if (bad) band('troop', -bad, '눈 둔덕 쪽 표시 — 줄이 눈구덩이에 빠졌다');
      const north = Math.max(1, Math.round(B.troop * 0.7));
      const base = 0.4 + bad * 0.06 + none * 0.03 + (st.buried ? 0.06 : 0) + (st.led === 'dad' ? 0.04 : -0.04);
      const cold = Math.max(1, Math.round(north * base * st.coldMul));
      const coldWord = cold >= north * 0.42 ? '손발이 언 사람이 아주 많았다' : cold >= north * 0.32 ? '손발이 언 사람이 많았다' : '손발이 언 사람이 있었지만, 표시를 따라 빨리 넘어 조금 덜했다';
      T.saved = saved; T.savedNames = savedK.map((q) => VN[q]); T.order = st.order ? st.order.slice() : ['ha', 'jung']; T.helped = st.helpedN || 0;
      T.farewell = k; T.farewellName = nm; T.north = north; T.cold = cold;
      const by = { sang: st.V.sang.by || 'none', jung: st.V.jung.by || 'none', ha: st.V.ha.by || 'none' };
      const head = `${saved ? `${T.savedNames.join(' · ')}에 제때 알리고` : '마을에 늦었지만 사람들은 스스로 피했고'}, 눈 덮인 고갯길${markOk >= 2 ? '에 표시를 꽂아' : '을 더듬어'} 부대를 넘겼다 — ${jo(WHO[k].short, '과', '와')} 작별`;
      T.r5 = { head, ok: saved >= 2 && markOk >= 2, first: T.order[0], order: T.order, orderBy: st.orderBy, foot: { ...st.foot }, dl: { ...st.dl }, by, help: { jung: st.V.jung.help || 'none', ha: st.V.ha.help || 'none' }, called: st.called, mk: st.mk.map((q) => q || 'none'), markOk, sunk: st.sunk.filter(Boolean).length, back: st.backBy === 'me' ? (st.buried ? 'late' : 'ok') : 'dad', led: st.led || 'dad', gift: k, cold, coldWord, assist: st.assist.slice() };
      const h2 = saved >= 3 && markOk === 3 ? '마을마다 제때, 고갯길엔 바른 표시 — 마지막 소식을 들고 마을로' : saved >= 2 ? '마을에 알리고, 고개를 넘겼다 — 마지막 소식을 들고 마을로' : '늦은 마을도 있었다 — 그래도 사람은 다 산에 있었다';
      const vl = (q) => { const v = st.V[q], d = VD[q]; if (v.late) return `${d.name} — 늦었다. 사람들은 횃불을 보고 스스로 산에 올랐다. 빈 마을에서 멀리 연기가 올랐다(사람은 없었다)${v.help === 'late' ? `. ${jo(d.stuck.ex.name, '은', '는')} ${jo(d.helper.ex.name, '이', '가')} 업고 올랐다` : ''}`;
        return `${d.name} — 종을 쳤다. ${v.help === 'me' ? `혼자 못 걷는 ${d.stuck.ex.name} — 나는 업을 수 없어 ${d.helper.busy} ${jo(d.helper.ex.name, '을', '를')} 불러 왔다` : `${jo(d.helper.ex.name, '이', '가')} 종소리를 듣고 늦게야 ${jo(d.stuck.ex.name, '을', '를')} 업으러 왔다`}.`; };
      const mkLine = st.mk.map((q, i) => `${i + 1} ${q === 'good' ? '바위 쪽 ✔' : q === 'bad' ? '눈 둔덕 쪽 ✘' : '못 꽂음'}`).join(' · ');
      c.endChapter({ b0: st.b0, t0: st.t0, head: h2,
        marks: [{ t: `제때 알린 마을 ${saved}/3`, ok: saved >= 3 }, { t: `처음 간 곳 ${VN[T.order[0]]}${st.orderBy === 'dad' ? '(아버지가 정함)' : ''}`, ok: st.orderBy === 'me' && st.dl[T.order[0]] <= st.dl[T.order[1]] }, { t: `업어 갈 사람 ${st.called}명 불러 옴`, ok: st.called >= 2 },
          { t: `바른 표시 ${markOk}/3`, ok: markOk === 3 }, { t: st.backBy === 'me' ? (st.buried ? '표시가 반쯤 묻혔다' : '표시가 묻히기 전에 돌아옴') : '아버지가 길을 더듬었다', ok: st.backBy === 'me' && !st.buried }, { t: st.led === 'me' ? '줄을 이끌었다' : '아버지가 줄을 이끌었다', ok: st.led === 'me' }, { t: `${jo(WHO[k].short, '과', '와')} 작별`, ok: true }],
        lines: [`아버지(강 포수)가 강가에서 횃불을 보고 왔다. ${st.V.sang.by === 'me' ? '상촌 친구네 문간에 먼저 소식을 전했다 — 친구네가 상촌 집집이 깨웠다' : '상촌은 아버지가 알렸다'}.`,
          `수색대는 강 쪽에서 골짜기를 따라 올라왔다 — 하촌 ${st.dl.ha}초 · 중촌 ${st.dl.jung}초 · 상촌 ${st.dl.sang}초. ${VN[T.order[0]]}부터 달려갔다.`, vl(T.order[0]), vl(T.order[1]),
          `며칠 뒤 눈보라 — 부대보다 앞서 고갯길을 살폈다. 갈림길 표시: ${mkLine}. ${st.looked ? '고개 너머는 조용했다.' : ''}`,
          `${st.led === 'me' ? '내 표시를 따라 줄을 이끌고 고개 꼭대기까지 올랐다' : '아버지가 앞장서 길을 더듬어 고개 꼭대기까지 올랐다'}. ${GIFT[k].short} — 부대는 북쪽 흰 숲으로, 나는 마지막 소식을 들고 마을로 돌아왔다.`,
          `봄에 들려온 소식 — 북쪽으로 간 ${north}명 가운데 ${coldWord}(동상 ${cold}명쯤). 그래도 아무도 원망하지 않았다고 한다.`],
        pass: [`🏘 마을의 믿음 ${Math.round(B.village)} · 👥 부대 ${Math.round(B.troop)} · 👣 흔적 ${Math.round(B.trace)}`, `지켜 낸 마을 ${saved}/3 → 한 해를 마치는 화면`],
        hist: '역사 한 줄: 그때의 『독립신문』(1921)은, 싸움 뒤 독립군이 눈 덮인 긴 숲을 지나며 동상에 걸린 사람이 많았지만 독립을 바라며 아무도 원망하지 않았다고 썼다(사회 5-2 지도서 287쪽). 독립군은 그 뒤에도 싸움을 이어 갔다.<br><small>교과서에 나오지 않는 일 — 놀이에서는 멀리서만, 사람이 다치지 않게 보여 준다: 싸움 뒤에 군대가 독립군을 도운 간도 마을들을 뒤지러 왔다는 것. 나(강 포수의 아이) · 아버지(강 포수) · 상촌 친구와 어머니 · 복남이 · 순덕이와 아버지 · 하촌 할머니와 손자 · 석이 · 솥단지와 그 말, 종 · 업어 갈 사람 부르기 · 고갯길 갈림길과 눈 둔덕 · 표시 막대 · 사냥막 · 작별 선물, 흔적(👣) 차례와 모든 숫자는 놀이로 꾸민 것이다. 부대가 어디로 떠났는지는 교과서에 나오지 않아 「북쪽」으로만 적었다. 연락원은 사람을 업지 못하고, 싸움터에 들어가지 않는다.</small>', delay: 0.4 }); },
    dispose() { const el = $('spot'); if (el) { el.style.display = 'none'; el.style.bottom = ''; el.style.top = ''; } const g = $('gap'); if (g) g.style.display = 'none'; S.frozen = false;
      for (const ty of Object.keys(st.crowd || {})) { st.crowd[ty].clear(); st.crowd[ty].flush(0, 0); } for (const k of KEYS) { const hp = P['h' + k], m = st['cl' + k]; if (hp && m) hp.m.remove(m); } } };
  /* 마을 사람(인스턴스): 남자 · 여자 · 아이 · 노인 */
  const cw = (a, b, fb) => { const n = c.firstArt(a, 'ga_porter', 'bo_vil_man'); return c.crowd(scene, n, 16, { fallback: fb, walk: has(b) && has(a) ? [a, b] : null, loose: true }); };
  st.crowd = { m: cw('bo_vil_man', 'bo_vil_man_b', 0xe6e0d0), w: cw('bo_vil_woman', 'bo_vil_woman_b', 0xf0ece0), k: cw('bo_vil_kid', 'bo_vil_kid_b', 0xf0e8d4), e: cw('bo_vil_elder', null, 0xeeeadc) };
  return ch;
}
