/* 5막 · 마을 사람 「남는 사람」 (1920년 겨울 · 첫눈 내린 새벽 → 며칠 뒤 · 봉오동 상촌 · 중촌 · 산 위) — 설계 「큰판셋 v1」 B-3 자리 셋 · B-9 · 안내 b6_brief.md
   「나」는 상촌에서 자란 열다섯 살. 어머니 · 동생 복남이와 산다. 싸움터에는 못 간다 — 수색대는 멀리 횃불 점으로만, 마을은 비어 있다.
   차례: 우리 집 문간 — 강 포수네 아이(연락원)가 달려와 소식을 전한다 → 어디부터? 상촌(우리 마을 집집이) / 중촌(먼저 달려 내려가 종)
        → 새벽 달리기: 상촌 일곱 집 문 두드리기(어머니 · 구장도 돈다) · 중촌 종 치기(제때 치면 중촌 젊은이가 하촌까지 이어 달린다)
        → 곳간 곡식 나눠 지우기 → 우물가에 모인 상촌 사람들 줄을 앞장서 산길 위로 → 산 위에서 지켜본다(빈 마을 · 늦은 마을에 멀리 가는 연기 — 사람은 없다)
        → 며칠 뒤: 부대가 더 북쪽으로 떠난다 — 상촌 북쪽 끝 남는 쪽에 서서, 한 해 동안 만난 사람(v1~v4 꼬리표)의 말을 듣고 한 사람과 마지막 인사 · 작은 선물
        → 줄이 눈 속 북쪽 산길로 작아진다 · 봄에 들려온 소식(『독립신문』 1921 줄여 옮김).
   위험 차례(이 판의 규칙): 수색대는 강 쪽에서 골짜기를 따라 올라온다 — 하촌 → 중촌 → 상촌. 흔적(👣)이 많이 남은 마을일수록 더 빨리 찾아온다(👣 하나에 7%).
        상촌 👣 = 가을에 못 지운 흔적 둘↑ · 명단을 장독에 묻었으면 · 흔적 45↑ / 중촌 👣 = 봄에 장사꾼에게 말을 많이 했으면 · 흔적 55↑ / 하촌 👣 = 흔적 60↑.
        닿는 때: 하촌 62초 · 중촌 100초 · 상촌 150초(흔적 38 기준, 흔적이 많을수록 빨리: × (1 + (38 − 흔적) × 0.008), 0.82 ~ 1.15).
   가만히 있어도 끝난다: 강 포수네 아이가 다가오고 · 어머니가 「우리 마을부터」 정하고 · 어머니와 구장이 상촌 문을 두드리고 · 구장이 줄을 이끌고(곡식 반만)
        · 어머니가 산으로 부르고 · 남는 사람들이 다가오고 · 강 포수와 인사한다. 중촌 · 하촌은 늦는다(사람들은 횃불을 보고 스스로 산에 올랐다).
   넘기는 값: saved · savedNames · farewell · farewellName · north · cold · helped · S.tags.v5 { head, ok, first, foot, by, knock, led, grain, upN, heard, avail, gift, coldWord }.
   교과서에 나오지 않는 일(싸움 뒤 마을을 뒤진 일)은 멀리서만, 사람이 다치지 않게. 이름 · 마을 · 숫자 · 말 · 선물은 놀이로 꾸민 것. 한 줄 가운데 슬래시 두 개 주석 금지. */
import { clamp, dist, canvasTex, tone } from '../scene/kit.js';
import { bellRig, model } from './art1920.js?v=1';

export const START = [184, 231.5], RUN0 = [177, 270], WELL = [189, 203], GRAN = [172, 214], GRANP = [174.6, 216.6];
export const UP = [[189, 203], [196, 212], [214, 214], [230, 222], [244, 230]], TOP = [244, 230];
export const JB = [190, 382], JBP = [190, 383.6], HB = [176, 452];
const JUP = [[205, 372], [215, 364], [225, 356], [233, 350]];
/* 수색대가 올라오는 골짜기 길: 강 → 하촌 어귀 → 중촌 어귀 → 상촌 어귀(마디 1 · 3 · 5) */
const ROAD = [[176, 632], [178, 520], [172, 470], [186, 428], [186, 342], [176, 298]], KNOT = [0, 1, 3, 5], INTO = [184, 234];
const D = { ha: 62, jung: 100, sang: 150 }, KEYS = ['ha', 'jung', 'sang'], VN = { sang: '상촌', jung: '중촌', ha: '하촌' }, NEAR = { sang: 0, jung: 1, ha: 2 };
/* 상촌 여덟 집(우리 집 = 6): 사는 사람 — cast 는 이름 있는 사람, crowd 는 마을 사람(m 남 · w 여 · k 아이 · e 노인) */
const MY = 6;
const HH = { 0: { name: '구장 댁', cast: ['gu'], crowd: 'w', say: '뭐라고? 군인들이 뒤지러 온다고? …알았다. 내가 우물가에서 사람들을 모으마.' },
  1: { name: '복순 어멈 · 봉이네', cast: ['bok', 'bong'], crowd: '', say: '봉이야, 일어나라! 솥은 엎고, 불은 끄고!' },
  2: { name: '김 노인 댁', cast: ['kim'], crowd: 'm', say: '이 다리로 눈길을… 그래도 가야지. 아들아, 부축해라.' },
  3: { name: '윗집', crowd: 'mwk', say: '고맙다! 애들 업고 곧 나가마.' }, 4: { name: '동쪽 끝 집', crowd: 'mw', say: '누구요? …알았소, 아궁이 끄고 나가리다!' },
  5: { name: '언덕 집', crowd: 'we', say: '할머니, 어서요 — 산으로 가야 해요!' }, 7: { name: '옆집', crowd: 'mk', say: '깜박 잠이 들었네. 고맙다, 얘야!' } };
const JUNG_HOME = ['mw', 'wk', 'mw', 'm', 'we'];
/* 며칠 뒤 — 상촌 북쪽 끝(남는 쪽 · 3막 배웅 자리와 같은 곳) */
const BYE = [190.4, 191.6], NPATH = [[184, 240], [184, 222], [185, 204], [185, 190], [184, 178], [178, 162], [164, 140], [154, 120], [147, 100], [141, 60]];
const STAY = { mom: [192.8, 193.4], sib: [191.7, 194.8], gu: [194.6, 190.4], bong: [193.6, 196], kim: [196.2, 192.6] };
const CSPOT = [[186.4, 193.6], [185.2, 197.6], [186.4, 201.6], [185.2, 205.6]];
export const WHO = { kang: { cast: 'kang', name: '강 포수', ic: '🧔' }, sot: { cast: 'sot', name: '솥단지', ic: '🍲' }, seok: { cast: 'seok', name: '석이', ic: '🧑' }, mak: { cast: 'mak', name: '막둥이', ic: '👦' }, dok: { cast: 'dok', name: '덕보', ic: '🧑' } };
const GIFT = {
  kang: { ic: '🍙', t: '강 포수와 — 누룽지 한 보따리', s: '어머니가 밤새 눌린 누룽지 — 눈길에 씹어 먹는다', gain: '🍚 배고픔 −3', talk: '…고맙네. 봄이 오면 우리 아이 편에 소식 보내마.', short: '누룽지 한 보따리를 건넸다' },
  sot: { ic: '🥔', t: '솥단지와 — 언 감자 한 자루', s: '우리 집 겨울 감자를 덜어 담았다', gain: '🍚 배고픔 −5 — 고개 아래 모닥불에서 나눠 먹는다', talk: '이건 너희 겨울 양식 아니냐… 그래도 받으마. 꼭 갚으러 오마.', short: '언 감자 한 자루를 건넸다' },
  seok: { ic: '✉', t: '석이와 — 학교 아이들이 쓴 편지', s: '박 선생님 반 아이들이 우리말로 한 자 한 자', gain: '👥 부대 +2 — 쉴 때마다 돌려 읽는다', talk: '우리말로 썼구나… 쉴 때마다 꺼내 읽을게. 봄에 강가에서 보자.', short: '아이들이 쓴 편지를 건넸다' },
  mak: { ic: '🧦', t: '막둥이와 — 솜버선 두 켤레', s: '어머니가 솜을 두어 기운 버선', gain: '🥶 손발이 덜 언다', talk: '솜버선이다! 형네 어머니 손은 꼭 마법 같아요.', short: '솜버선 두 켤레를 건넸다' },
  dok: { ic: '👡', t: '덕보와 — 짚신 한 꾸러미', s: '마을 사람들이 밤새 삼은 짚신', gain: '🥶 발이 덜 언다 — 눈길엔 겹쳐 신는다', talk: '가을 짚신이 다 닳았는데! 눈길엔 겹쳐 신으마.', short: '짚신 한 꾸러미를 건넸다' } };
const jo = (w, a, b) => { const k = w.charCodeAt(w.length - 1) - 0xac00; return w + (k >= 0 && k < 11172 && k % 28 ? a : b); };

export default function v5(c) {
  const { S, say, cmd, band, pad, pads, put, ppl, army, choose, SFX, H, scene, THREE, card } = c;
  const T0 = S.tags, V1 = T0.v1 || {}, V2 = T0.v2 || {}, V3 = T0.v3 || {}, V4 = T0.v4 || {};
  const st = { ph: 'brief', t: 0, tr: 0, pt: 0, b0: null, t0: null, first: null, firstBy: null, foot: {}, dl: {}, why: {}, relayCut: 0, lightI: -1,
    V: { ha: { rung: false, late: false, by: null }, jung: { rung: false, late: false, by: null }, sang: { rung: false, late: false, by: null } },
    houses: [], members: [], lineS: 0, ledS: 0, lineSelf: false, lineUp: false, led: null, gatherT: 0, farT: 0, grain: false, knockMe: 0, relay: null, jppl: [], helpers: [],
    colHead: null, colS: 0, into: 0, smokes: [], upT: 0, watchT: 0, chT: 0, blockT: 0, listened: false, flakes: null, sacks: [], upN: 0,
    avail: [], heard: [], fw: null, opts: null, mt: 0, gift: null, coldMul: 1, lt: 0, troops: [], done: false };
  const P = {}, $ = (id) => document.getElementById(id), has = (n) => n && c.ART[n];
  const mute = c.MUTE;
  const bellTone = () => { if (mute) return; tone(784, 770, 1.6, 'sine', 0.12); tone(1176, 1160, 1.1, 'sine', 0.05, 0.01); tone(392, 390, 1.8, 'sine', 0.06); };
  const UPP = c.path(UP), NP = c.path(NPATH), RD = c.path(ROAD);
  const name = (k) => WHO[k].name;
  const ORD = ['brief', 'run', 'up', 'watch', 'days', 'meet', 'pick', 'bye', 'together', 'leave', 'spring', 'done'];
  const after = (p) => ORD.indexOf(st.ph) > ORD.indexOf(p);
  const ch = {
    id: 'v5', title: '남는 사람', when: '1920년 겨울 · 첫눈 내린 새벽', place: '봉오동 상촌 · 산 위', len: 300, region: [140, 160, 260, 460], zones: ['sang', 'jung', 'ha', 'jang', 'refuge', 'north'], yaw: Math.PI,
    goal: '수색대가 오기 전에 — 집집이 알리고, 사람들과 곡식을 산으로. 그리고 남는 쪽에서 배웅한다', idle: '눈 내린 새벽',
    get st() { return st; }, P, UP, TOP, JB, WELL, GRANP, BYE, UPP,
    get miniR() { return after('watch') ? [150, 160, 230, 250] : [136, 160, 266, 460]; },
    start() {
      st.b0 = { ...S.band }; st.t0 = { ...S.tags };
      S.px = START[0]; S.pz = START[1]; S.pdir2 = Math.PI;
      ch.danger(); ch.dawn(0); ch.snow(); ch.clearTrees(); ch.dressVillage(); ch.column();
      /* 우리 집: 어머니 · 복남이(깨어 있다) */
      P.mom = ppl.cast('vilw', START[0] - 1.6, START[1] - 2.2, Math.PI / 2, { name: '어머니', role: '나의 어머니', shirt: 0xf0e6d0, speed: 3.2 }); P.mom.quiet = true; P.mom.look = 'me';
      P.sib = ppl.cast('kid', START[0] + 1.3, START[1] - 1.4, Math.PI, { name: '복남이', role: '내 동생(일곱 살)', small: 0.62, speed: 3.6 }); P.sib.quiet = true;
      /* 강 포수네 아이(연락원) — 강 쪽에서 달려 올라온다 */
      P.run = ppl.cast('kid', RUN0[0], RUN0[1], Math.PI, { name: '강 포수네 아이', role: '연락원', small: 0.86, speed: 6.8, shirt: 0xb8a888, pants: 0x6a6252 }); P.run.quiet = true; P.run.tx = START[0] - 0.6; P.run.tz = START[1] + 2.4;
      st.helpers = [{ k: 'mom', p: P.mom, on: false, tgt: null, wt: 0, done: false, sp: 3.2 }];
      pad('run', START[0] - 0.6, START[1] + 2.4, 0xffcf4d, 1.9);
      pad('bell', JBP[0], JBP[1], 0xffcf4d, 2.1); pad('gran', GRANP[0], GRANP[1], 0xe8c070, 1.9); pad('top', TOP[0], TOP[1], 0x8ad08a, 2.8); pad('well', WELL[0], WELL[1], 0x8ad08a, 2.6);
      for (const h of st.houses) if (!h.woke) pad('door' + h.i, h.dx, h.dz, 0xffcf4d, 1.7);
      pad('bye', 0, 0, 0xffcf4d, 1.8);
      st.lamp = new THREE.PointLight(0xffc890, 12, 14, 1.6); scene.add(st.lamp);
      c.later(0.6, () => say('첫눈 내린 새벽 — 누가 눈길을 헐레벌떡 달려 올라온다', null, 3.6));
      c.later(2.6, () => ppl.talk(P.sib, '형, 저기 강 포수네 아이야! 왜 저렇게 뛰지?', 3));
    },
    /* 마을마다 👣 · 수색대가 닿는 때 */
    danger() { const tr = S.band.trace, f = st.foot, left = Array.isArray(V3.left) ? V3.left.length : (T0.eraseAll != null ? T0.eraseAll - (T0.erased || 0) : 1);
      f.sang = clamp((left >= 2 ? 1 : 0) + (V3.ledger === 'jar' ? 1 : 0) + (tr >= 45 ? 1 : 0), 0, 3);
      f.jung = clamp((V1.peddler === 'talk' ? 1 : 0) + (tr >= 55 ? 1 : 0), 0, 3);
      f.ha = clamp(tr >= 60 ? 1 : 0, 0, 3);
      st.why.sang = [left >= 2 ? `가을에 못 지운 흔적 ${left}곳` : '', V3.ledger === 'jar' ? '장독에 묻은 쌀 낸 집 명단' : '', tr >= 45 ? '한 해 동안 쌓인 흔적' : ''].filter(Boolean).join(' · ') || '흔적을 잘 지웠다';
      st.why.jung = [V1.peddler === 'talk' ? '봄에 장사꾼에게 한 말이 중촌 주막까지 퍼졌다' : '', tr >= 55 ? '한 해 동안 쌓인 흔적' : ''].filter(Boolean).join(' · ') || '흔적은 적다';
      st.why.ha = tr >= 60 ? '한 해 동안 쌓인 흔적' : '흔적은 적다 — 그래도 강에서 가장 가깝다';
      st.fast = clamp(1 + (38 - tr) * 0.008, 0.82, 1.15);
      for (const k of KEYS) st.dl[k] = Math.round(D[k] * st.fast * (1 - 0.07 * f[k]));
      if (st.dl.jung <= st.dl.ha + 14) st.dl.jung = st.dl.ha + 14; if (st.dl.sang <= st.dl.jung + 20) st.dl.sang = st.dl.jung + 20;
      st.relayCut = st.dl.ha - 12; },
    dawn(k) { const m = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), k).getHex();
      c.setLight({ sun: [m(0xb8c8ff, 0xffd2a8), 0.85 + k * 0.85], hemi: [m(0x8494c0, 0xe4e8f2), 0.95 + k * 0.15, m(0x8a90a8, 0xb8b2a8)], fog: [m(0x5e6e92, 0xdcd4d4), 70 + k * 60, 330 + k * 230], sky: [m(0x16244a, 0x6a90c4), m(0x4a5a86, 0xf4ccb4), m(0xa8b8ff, 0xffd6a4), [0.72, 0.02 + k * 0.2, 0.3], 0.3 + k * 0.4], clouds: [m(0x7a86a8, 0xf4e2dc), 0.7], exp: 1.04 - k * 0.08 });
      if (st.lamp) st.lamp.intensity = Math.max(0, 1 - k * 1.6) * 12;
      ch.sunOff = [80, 18 + k * 44, -24]; },
    /* 며칠 뒤: 흐린 눈 오는 아침 */
    dayLight() { c.setLight({ sun: [0xe8eef6, 1.25], hemi: [0xe2eaf4, 1.45, 0xa6aeb8], fog: [0xd4dce4, 40, 280], sky: [0x8e9cac, 0xd6dce2, 0xeef0f2, [-0.3, 0.4, 0.5], 0.1], clouds: [0xdfe4ea, 1], exp: 1.03 }); ch.sunOff = [-40, 70, 60]; if (st.lamp) st.lamp.intensity = 0; },
    snow() { const N = c.LITE ? 380 : 900, BOX = 38, HH2 = 22, pos = new Float32Array(N * 3), sd = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) { sd[i * 3] = (Math.random() - 0.5) * BOX * 2; sd[i * 3 + 1] = Math.random() * HH2; sd[i * 3 + 2] = (Math.random() - 0.5) * BOX * 2; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const tex = canvasTex(32, 32, (q) => { const r = q.createRadialGradient(16, 16, 0, 16, 16, 15); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.5, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = r; q.fillRect(0, 0, 32, 32); });
      const pts = new THREE.Points(g, new THREE.PointsMaterial({ map: tex, size: 0.3, sizeAttenuation: true, transparent: true, depthWrite: false, opacity: 0.85, color: 0xffffff })); pts.frustumCulled = false; pts.renderOrder = 4; scene.add(pts);
      st.flakes = { pts, pos, sd, N, BOX, HH: HH2, g }; },
    snowStep(dt) { const F = st.flakes; if (!F) return; const cm = c.cam.position, w = Math.sin(S.t * 0.3) * 0.6, fall = after('days') ? 1.5 : 1;
      for (let i = 0; i < F.N; i++) { let y = F.sd[i * 3 + 1] - (0.9 + (i % 5) * 0.12) * fall * dt; if (y < 0) y += F.HH; F.sd[i * 3 + 1] = y; const o = i * 3; F.pos[o] = cm.x + F.sd[o] + Math.sin(S.t * 0.7 + i) * 0.4 + w * (y / F.HH); F.pos[o + 1] = cm.y - 14 + y; F.pos[o + 2] = cm.z + F.sd[o + 2]; }
      F.g.attributes.position.needsUpdate = true; },
    /* 산길 · 산 위 모이는 자리 · 중촌 산길의 나무를 잠시 감춘다(줄이 보이게) */
    clearTrees() { const F = c.forest; st.hidT = []; if (!F || !F.tiles) return; const segs = [];
      for (const p of [UP, JUP, [JB, JUP[0]]]) for (let i = 0; i < p.length - 1; i++) segs.push([p[i], p[i + 1]]);
      const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1); return dist(x, z, a[0] + dx * t, a[1] + dz * t); };
      const near = (x, z) => segs.some(([a, b]) => segD(x, z, a, b) < 6) || segD(x, z, [TOP[0] + 14, TOP[1] + 4], [200, 218]) < 11 || segD(x, z, [TOP[0] + 10, TOP[1] - 42], TOP) < 12 || segD(x, z, [TOP[0] + 28, TOP[1] + 6], TOP) < 10 || dist(x, z, TOP[0], TOP[1]) < 17 || dist(x, z, JUP[3][0], JUP[3][1]) < 8;
      for (const T of F.tiles.values()) { if (!T.tree || !T.tree.length) continue;
        T.tree.forEach((e, i) => { const t = e[1]; if (!near(t[0], t[2])) return; const L = [[T.mTree, i], [T.mMid, T.mid ? T.mid.findIndex((q) => q[1] === t) : -1], [T.mFar, T.far ? T.far.findIndex((q) => q[1][0] === t[0] && q[1][2] === t[2]) : -1]];
          for (const [m, j] of L) if (m && j >= 0 && m.setVisibleAt) { try { m.setVisibleAt(j, false); st.hidT.push([m, j]); } catch (er) { /* 그대로 */ } } }); } },
    /* 상촌 집 · 사람 · 곳간 / 중촌 종 · 사람 */
    dressVillage() {
      const hs = c.VILLAGES.sang;
      st.houses = hs.map(([x, z], i) => ({ i, x, z, dx: x + (x < 184 ? 5.5 : -5.5), dz: z, woke: i === MY, by: i === MY ? 'home' : null, ppl: [], cast: [], chim: c.chimneys[i] }));
      for (const h of st.houses) { const d = HH[h.i]; if (!d) continue; const sx = h.x < 184 ? 1 : -1;
        for (const ty of d.crowd || '') { const u = st.crowd[ty].add({ x: h.dx, z: h.dz, ry: 0, on: false }); u.sp = ty === 'e' ? 1.8 : ty === 'k' ? 2.6 : 2.8; h.ppl.push(u); }
        (d.cast || []).forEach((k, j) => { const p = ppl.cast(k, h.dx + sx * (0.8 + j * 0.9), h.dz + 1.2 - j * 1.4, sx > 0 ? Math.PI / 2 : -Math.PI / 2, k === 'kim' ? { speed: 1.9 } : k === 'bong' ? { speed: 3.0 } : { speed: 2.6 }); p.m.visible = false; p.quiet = true; P[k] = p; h.cast.push(p); }); }
      /* 곳간: 헛간 · 쌀가마 더미(나눠 지면 사라진다) */
      const shed = c.firstArt('bo_shed', 'cs_loghouse'); if (has(shed)) c.putArt(shed, GRAN[0] - 2.6, GRAN[1], Math.PI / 2, 0.8);
      const sp = c.firstArt('ga_sack_pile', 'sack_pile', 'ga_sack', 'sack'); st.pile = has(sp) ? c.putArt(sp, GRAN[0] - 0.6, GRAN[1] + 1.2, 0.3, 1.1) : null;
      const sackM = new THREE.MeshStandardMaterial({ color: 0xb89a6a, roughness: 0.95 }); for (let i = 0; i < 3; i++) { const s = model('y_sack_back') || new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.3), sackM); s.visible = false; s.castShadow = true; scene.add(s); st.sacks.push({ m: s, u: null }); }
      /* 중촌 종: 나무 기둥 둘 · 가로대 · 쇠북 · 눈 */
      const rig = bellRig(), g = rig ? rig.g : new THREE.Group(), piv = rig ? rig.piv : new THREE.Group(); if (!rig) { const wood = new THREE.MeshStandardMaterial({ color: 0x6a4a30, roughness: 0.9 }), snowM = new THREE.MeshStandardMaterial({ color: 0xf4f6fa, roughness: 1 });
      for (const sx of [-0.75, 0.75]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.7, 8), wood); p.position.set(sx, 1.35, 0); p.castShadow = true; g.add(p); }
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 0.16), wood); bar.position.y = 2.66; g.add(bar); const cap = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.07, 0.22), snowM); cap.position.y = 2.76; g.add(cap);
      piv.position.y = 2.6; g.add(piv);
      const bm = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, 0.56, 14, 1, true), new THREE.MeshStandardMaterial({ color: 0x8a6a3a, metalness: 0.55, roughness: 0.45, side: THREE.DoubleSide })); bm.position.y = -0.36; bm.castShadow = true; piv.add(bm); }
      g.position.set(JB[0], H(JB[0], JB[1]), JB[1]); g.rotation.y = 0.4; scene.add(g); st.bellM = piv; st.swing = 0;
      /* 중촌 사람들(처음엔 집 안) — 종을 치면 나와 동쪽 산길로 스스로 오른다 */
      c.VILLAGES.jung.forEach(([x, z], i) => { const dx = x + (x < 190 ? 5.5 : -5.5); for (const ty of JUNG_HOME[i] || '') { const u = st.crowd[ty].add({ x: dx, z, ry: 0, on: false }); st.jppl.push({ u, P: c.path([[dx, z], [JB[0] + 4, JB[1] - 3], ...JUP]), s: -(st.jppl.length % 5) * 1.2, sp: ty === 'e' ? 1.5 : 2.2, off: ((st.jppl.length % 3) - 1) * 0.6 }); } });
      st.relayP = ppl.cast('vil', JB[0] + 1.6, JB[1] + 2.4, Math.PI, { name: '중촌 젊은이', role: '중촌 사람', speed: 7.2 }); st.relayP.m.visible = false; st.relayP.quiet = true; },
    /* 수색대: 강에서 골짜기를 따라 올라오는 횃불 줄(멀리 점) */
    column() { const tex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,220,150,1)'); r.addColorStop(0.4, 'rgba(255,150,60,.5)'); r.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
      st.col = []; for (let i = 0; i < 8; i++) { const u = army.jp.add({ x: ROAD[0][0], z: ROAD[0][1], ry: Math.PI }); const s = i % 2 ? null : new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); if (s) { s.scale.set(2.2, 2.2, 1); scene.add(s); } st.col.push({ u, s, back: i * 2.4, side: (i % 2 ? 0.8 : -0.8) }); }
      let acc = 0; st.knotS = [0]; for (let i = 1; i < ROAD.length; i++) { acc += dist(ROAD[i][0], ROAD[i][1], ROAD[i - 1][0], ROAD[i - 1][1]); if (KNOT.includes(i)) st.knotS.push(acc); } },
    colStep(dt) { const tK = [0, st.dl.ha, st.dl.jung, st.dl.sang], sK = st.knotS, t = st.tr; let s = sK[3];
      for (let i = 0; i < 3; i++) if (t <= tK[i + 1]) { s = sK[i] + (sK[i + 1] - sK[i]) * clamp((t - tK[i]) / Math.max(1, tK[i + 1] - tK[i]), 0, 1); break; }
      st.colS = s; let hx, hz; const [x0, z0, ry] = RD.at(s);
      if (st.ph === 'watch') { st.into = Math.min(1, st.into + dt * 0.08); hx = x0 + (INTO[0] - x0) * st.into; hz = z0 + (INTO[1] - z0) * st.into; } else { hx = x0; hz = z0; }
      st.colHead = [hx, hz];
      for (const q of st.col) { const [bx, bz, br] = st.ph === 'watch' ? [hx, hz + q.back, Math.PI] : RD.at(Math.max(0, s - q.back)); const u = q.u; u.x = bx + Math.cos(br) * q.side; u.z = bz - Math.sin(br) * q.side; u.ry = br; if (st.ph === 'watch') { u.z = hz + q.back; u.x = hx + q.side; u.ry = Math.PI; }
        if (q.s) { q.s.position.set(u.x + 0.3, H(u.x, u.z) + 2.1, u.z); q.s.material.opacity = 0.75 + Math.sin(S.t * 9 + q.back) * 0.2; } } },
    timeK() { if (st.ph === 'brief') return 1; if (after('up')) return clamp(1 - ORD.indexOf(st.ph) / ORD.length, 0, 1); return clamp(1 - st.tr / st.dl.sang, 0, 1); },
    /* ───── 한 걸음 ───── */
    update(dt) {
      st.t += dt; st.pt += dt; if (st.ph === 'run' || st.ph === 'up' || st.ph === 'watch') st.tr += dt;
      if (st.lamp) st.lamp.position.set(S.px + 0.6, H(S.px, S.pz) + 2.2, S.pz + 0.4);
      const li = Math.floor(st.t / 2); if (li !== st.lightI && !after('watch')) { st.lightI = li; ch.dawn(st.ph === 'watch' ? 0.72 + 0.28 * clamp(st.watchT / 8, 0, 1) : clamp(st.tr / st.dl.sang, 0, 1) * 0.72); }
      ch.snowStep(dt);
      const tm = $('time').firstChild, lab = { brief: '첫눈 내린 새벽 ', run: '수색대가 오기까지 ', up: '수색대가 오기까지 ', watch: '해가 뜬다 ', days: '며칠 뒤 ', meet: '며칠 뒤 · 남는 쪽 ', pick: '며칠 뒤 · 남는 쪽 ', bye: '마지막 인사 ', together: '마지막 인사 ', leave: '북쪽으로 떠난다 ', spring: '봄에 들려온 소식 ', done: '남는 사람 ' }[st.ph]; if (tm && tm.textContent !== lab) tm.textContent = lab;
      if (!after('watch')) { ch.colStep(dt); for (const s of st.smokes) s.update(dt); if (st.swing > 0) { st.swing = Math.max(0, st.swing - dt * 0.35); st.bellM.rotation.z = Math.sin(S.t * 7) * 0.5 * st.swing; } }
      if (st.ph === 'brief') ch.briefStep(dt);
      if (st.ph === 'run' || st.ph === 'up' || st.ph === 'watch') { ch.runStep(dt); ch.lineStep(dt); ch.jungStep(dt); for (const h of st.helpers) ch.helperStep(h, dt); ch.sackStep(); }
      if (st.ph === 'watch') { st.watchT += dt; if (st.watchT > 2 && !st.smokeOn) { st.smokeOn = true; for (const s of st.smokes) s.on = true; } if (st.watchT > 12.5) ch.days(); }
      if (after('watch')) ch.northStep(dt);
      for (const ty of Object.keys(st.crowd)) st.crowd[ty].flush(dt, S.t);
      ch.padsOn(); ch.spot();
      S.tension = st.ph === 'run' ? clamp(1 - Math.min(...KEYS.filter((k) => !st.V[k].rung && !st.V[k].late).map((k) => st.dl[k] - st.tr), 99) / 30, 0, 0.5) : 0;
    },
    /* ───── 0. 소식 ───── */
    briefStep(dt) { if (!st.listened && st.t > 9 && dist(P.run.x, P.run.z, S.px, S.pz) < 4) ch.listen();
      if (!st.listened && st.t > 5) { P.run.tx = S.px - 0.6; P.run.tz = S.pz + 1.6; }
      if (c.choosing()) { st.chT += dt; if (st.chT > 20) { c.closeChoice(); ch.pickFirst('sang', 'mom'); } } },
    listen() { if (st.listened) return; st.listened = true; SFX.drum(0.4); P.run.look = 'me';
      ppl.talk(P.run, '헉, 헉… 청산리에서 진 군대가 돌아오며, 독립군을 도운 마을을 뒤지러 온대! 강 쪽에서 횃불이 올라와!', 4.4);
      c.later(4.6, () => ppl.talk(P.run, '나는 아래 마을로 가야 해 — 하촌은 멀어서 서둘러야 돼! 중촌 종도 크게 쳐 줘!', 4));
      c.later(5.4, () => ppl.talk(P.mom, '아이고… 상촌은 집집이 깨워야 한다. 곳간 곡식도 지고 올라야지.', 3.6));
      c.later(9.4, () => { P.run.tx = 178; P.run.tz = 300; P.run.look = null; ch.askFirst(); }); },
    askFirst() { if (st.first || c.choosing()) return; const f = st.foot, fs = (k) => (f[k] ? '👣'.repeat(f[k]) : '👣 없음');
      choose('어디부터 달려갈까?', [
        { ic: '🏠', t: '상촌부터 — 우리 마을 집집이', s: `${fs('sang')} · 수색대까지 ${st.dl.sang}초 · ${st.why.sang}`, gain: '우리 마을 사람들을 내 손으로 깨워 곡식과 함께 산으로', loss: `중촌은 그다음 — 중촌 종을 ${st.relayCut}초 안에 못 치면 하촌까지 이어 달리지 못한다`, fn: () => ch.pickFirst('sang', 'me') },
        { ic: '🔔', t: '중촌부터 — 먼저 달려 내려가 종', s: `${fs('jung')} · 수색대까지 ${st.dl.jung}초 · ${st.why.jung}`, gain: `중촌이 제때 알고, 중촌 젊은이가 하촌(${fs('ha')} · ${st.dl.ha}초)까지 이어 달린다`, loss: '상촌은 어머니가 먼저 문을 두드린다 — 느리다. 돌아와서 마저', fn: () => ch.pickFirst('jung', 'me') }],
        `수색대는 강 쪽(남쪽)에서 골짜기를 따라 올라온다 — 하촌 → 중촌 → 상촌. 흔적(👣)이 많이 남은 마을일수록 더 빨리 찾아온다.${S.band.trace >= 45 ? ' 우리 흔적이 많아 모두 더 일찍 온다.' : S.band.trace <= 25 ? ' 흔적을 잘 지워 조금 늦게 온다.' : ''}`); },
    pickFirst(k, by) { if (st.first) return; st.first = k; st.firstBy = by; st.ph = 'run'; st.tr = 0; SFX.flag();
      if (by === 'mom') ppl.talk(P.mom, '우리 마을부터 — 엄마랑 같이 집집이 돌자!', 3.2);
      if (k === 'jung') { st.helpers[0].on = true; ppl.talk(P.mom, '상촌은 엄마가 돌마 — 어서 중촌으로! 복남이는 내 곁에.', 3.6); const dx = JB[0] - S.px, dz = JB[1] - S.pz; S.yawT = Math.atan2(-dx, -dz); }
      else { S.yawT = 0; c.later(1.4, () => say('상촌 — 집집이 문(노란 고리)을 두드리자. 깨운 사람들은 우물가(초록 고리)에 모인다', 'sang1', 4.2)); }
      c.later(4.6, () => say('왼쪽 아래 눈금 — 수색대가 마을 어귀에 닿기까지. 짧은 것부터!', 'gauge', 4));
      c.refreshTasks(); },
    /* ───── 1. 새벽 달리기 ───── */
    runStep(dt) {
      const sangDone = st.houses.every((h) => h.woke);
      if (!st.V.sang.rung && !st.V.sang.late && sangDone) { st.V.sang.rung = true; st.V.sang.by = st.knockMe >= 4 ? 'me' : 'help'; band('village', st.knockMe >= 4 ? 4 : 2, st.knockMe >= 4 ? '상촌 집집이 문을 두드렸다' : '어머니 · 구장과 상촌을 깨웠다'); say('상촌 여덟 집이 다 깼다 — 우물가에 모인 사람들을 산으로!', null, 3.6); SFX.good(); }
      for (const k of KEYS) { const v = st.V[k]; if (!v.rung && !v.late && st.tr >= st.dl[k]) ch.arrive(k); }
      /* 어머니는 상촌을 먼저 고르면 조금 뒤에(내가 멀리 가도) 돈다 */
      const m = st.helpers[0]; if (!m.on && st.ph === 'run' && (st.tr > 20 || (dist(S.px, S.pz, 186, 205) > 60 && st.tr > 4))) { m.on = true; ppl.talk(P.mom, '엄마도 돌마! 너는 저쪽 집부터!', 2.8); }
      if (st.ph === 'run' && KEYS.every((k) => st.V[k].rung || st.V[k].late) && (st.lineUp || st.lineSelf || st.lineS > 1)) ch.enterUp();
      if (st.ph === 'run' && st.V.jung.rung === false && !st.V.jung.late) { const left = st.dl.jung - st.tr; if (left < 12) say('중촌에 수색대가 곧 닿는다 — 서둘러!', 'urgJ', 3); }
      if (st.ph === 'up') { st.upT += dt; if (st.upT > 28 && !c.choosing()) { ppl.talk(P.mom, '얘야, 이제 올라오너라! 횃불이 골에 들어왔다.', 3.2); ch.startWatch(); } } },
    arrive(k) { const v = st.V[k]; v.late = true; v.by = 'late';
      if (k === 'sang') { const left = st.houses.filter((h) => !h.woke); for (const h of left) ch.wake(h, 'self'); band('village', -8, `상촌 ${left.length}집이 늦었다 — 횃불을 보고 스스로 뒷산으로`); say(`상촌 어귀에 수색대 — 못 깨운 ${left.length}집 사람들은 횃불을 보고 스스로 뒷산으로 올랐다`, null, 4.2); if (!st.lineSelf && !st.lineUp) ch.selfLine(); }
      else { band('village', -10, `${VN[k]}에 늦었다 — 마을이 비었다`); say(`${VN[k]}에 늦었다 — 사람들은 횃불을 보고 스스로 산에 올랐다. 마을은 비었다`, 'late' + k, 4.4);
        if (k === 'jung') for (const q of st.jppl) { q.u.on = true; q.self = true; } }
      st.smokes.push(c.smokeColumn(scene, k === 'sang' ? 186 : k === 'jung' ? 193 : 179, k === 'sang' ? 210 : k === 'jung' ? 380 : 452, { h: 70, col: 0x5a5652, n: 12, w: 3.4 })); st.smokes[st.smokes.length - 1].on = false;
      SFX.bad(); c.refreshTasks(); },
    /* 문 두드리기: 사람들이 나와 우물가로 · 굴뚝 연기가 꺼진다 */
    wake(h, by) { if (h.woke) return; h.woke = true; h.by = by; if (h.chim) h.chim.on = false;
      h.ppl.forEach((u, j) => { u.on = true; u.x = h.dx + (j ? 0.8 : -0.4); u.z = h.dz + j * 0.9; st.members.push({ u }); });
      for (const p of h.cast) { p.m.visible = true; st.members.push({ p }); }
      const d = HH[h.i];
      if (by === 'me') { st.knockMe++; SFX.knock(); const sp = h.cast[0] || null; if (sp) ppl.talk(sp, d.say, 3.4); else say(`「${d.say}」`, null, 2.6); }
      else if (by !== 'self') { SFX.knock(); }
      if (h.i === 0) { const g = { k: 'gu', p: P.gu, on: false, tgt: null, wt: 0, done: false, sp: 2.4 }; st.helpers.push(g); c.later(3, () => { if (!st.houses.every((q) => q.woke)) { g.on = true; ppl.talk(P.gu, '나도 문을 두드리마!', 2.4); } }); st.members = st.members.filter((q) => q.p !== P.gu); }
      c.refreshTasks(); },
    /* 어머니 · 구장: 가장 가까운 안 깬 집으로 — 내가 막 가는 집은 피한다 */
    helperStep(hp, dt) { if (!hp.on || hp.done) return; const p = hp.p;
      if (hp.tgt && hp.tgt.woke) hp.tgt = null;
      if (!hp.tgt) { const taken = st.helpers.filter((q) => q !== hp && q.tgt).map((q) => q.tgt), mine = ch.myDoor(); let b = null, bd = 1e9;
        for (const h of st.houses) { if (h.woke || taken.includes(h) || (h === mine && S.moving && dist(S.px, S.pz, h.dx, h.dz) < 12)) continue; const d = dist(p.x, p.z, h.dx, h.dz); if (d < bd) { bd = d; b = h; } }
        if (!b) { hp.done = true; p.speed = 2.6; if (!st.members.some((q) => q.p === p)) st.members.push({ p }); if (hp.k === 'mom' && !st.members.some((q) => q.p === P.sib)) st.members.push({ p: P.sib }); return; }
        hp.tgt = b; hp.wt = 0; }
      p.tx = hp.tgt.dx; p.tz = hp.tgt.dz; p.speed = hp.sp;
      if (hp.k === 'mom' && !st.members.some((q) => q.p === P.sib)) { P.sib.tx = p.x + 0.9; P.sib.tz = p.z + 0.9; }
      if (dist(p.x, p.z, hp.tgt.dx, hp.tgt.dz) < 1.5) { hp.wt += dt; if (hp.wt > 1.1) { ppl.talk(p, hp.k === 'mom' ? '일어나요! 군인들이 온대요 — 산으로!' : '어서들 나오시오! 우물가로!', 2.2); ch.wake(hp.tgt, hp.k); hp.tgt = null; } } },
    /* 내가 지금 가장 가까이 있는 안 깬 집 */
    myDoor() { let b = null, bd = 1e9; for (const h of st.houses) { if (h.woke) continue; const d = dist(S.px, S.pz, h.dx, h.dz); if (d < bd) { bd = d; b = h; } } return b; },
    /* 중촌: 종을 치면 사람들이 나와 동쪽 산길로 스스로 오른다 · 이어 달리기 */
    ring(by) { const v = st.V.jung; if (v.rung || v.late) return; v.rung = true; v.by = by; v.rungT = st.tr; st.swing = 1; bellTone();
      band('village', 6, '중촌에 제때 알렸다'); for (let i = 8; i < 13; i++) if (c.chimneys[i]) c.chimneys[i].on = false;
      for (const q of st.jppl) { q.u.on = true; q.self = true; }
      if (!st.V.ha.rung && !st.V.ha.late) {
        if (st.tr <= st.relayCut) { st.relay = 'ok'; const r = st.relayP; r.m.visible = true; r.x = JB[0] + 1.6; r.z = JB[1] + 2.4; r.tx = HB[0]; r.tz = HB[1] - 4; ppl.talk(r, '하촌은 내가 가겠소! 할머니네까지 내가!', 2.8);
          say('중촌에 종을 쳤다! 중촌 젊은이가 하촌으로 이어 달린다', null, 3.6); c.later(9, () => { if (!st.V.ha.late && !st.V.ha.rung) { st.V.ha.rung = true; st.V.ha.by = 'relay'; band('village', 4, '중촌 젊은이가 하촌까지 이어 달렸다'); if (!mute) tone(660, 650, 1.2, 'sine', 0.05); say('멀리 하촌에서 종소리 — 이어 달리기가 제때 닿았다', null, 3.4); c.refreshTasks(); } r.m.visible = false; }); }
        else { st.relay = 'late'; say('중촌에 종을 쳤다 — 하촌까지 이어 달리기엔 늦었다. 강 포수네 아이가 강 쪽에서 돌아가고 있다', null, 4.2); } }
      else say('중촌에 종을 쳤다 — 사람들이 나와 동쪽 산길로 오른다', null, 3.4);
      ch.sangHint(); c.refreshTasks(); },
    sangHint() { const left = st.houses.filter((h) => !h.woke).length; if (left && !st.V.sang.late) c.later(3.8, () => say(`상촌에 아직 안 깬 집이 ${left}채 — 돌아가자. 어머니가 돌고 있다`, 'back', 3.6)); else if (!st.lineUp) c.later(3.8, () => say('상촌 사람들이 우물가에 모였다 — 돌아가 줄을 산으로', 'back2', 3.4)); },
    jungStep(dt) { for (const q of st.jppl) { if (!q.self) continue; q.s = Math.min(q.P.L, q.s + q.sp * dt * (st.ph === 'watch' ? 2.2 : 1)); const [x, z, a] = q.P.at(Math.max(0, q.s)); const u = q.u; u.x = x + Math.cos(a) * q.off; u.z = z - Math.sin(a) * q.off; u.ry = q.s < q.P.L ? a : u.ry; } },
    /* 곳간 곡식: 장정 셋이 나눠 진다(자루가 등에 보인다) */
    grainHide(by) { if (st.grain) return; st.grain = by; if (st.pile) st.pile.visible = false; SFX.rustle();
      const us = st.members.filter((q) => q.u).map((q) => q.u); us.sort((a, b) => (b.sp >= 2.8 ? 1 : 0) - (a.sp >= 2.8 ? 1 : 0)); st.sacks.forEach((s, i) => { if (by === 'gu' && i > 0) return; s.u = us[i] || null; s.m.visible = !!s.u; });
      if (by === 'me') { band('village', 3, '곳간 곡식을 나눠 지고 산으로 — 겨울 양식'); say('곳간 쌀가마를 장정들이 나눠 졌다 — 겨울 양식을 산으로', null, 3); }
      else { band('village', 1, '구장이 곳간 곡식을 반쯤 지웠다'); ppl.talk(P.gu, '곡식은 지고 갈 만큼만 — 나머진 두고 가세.', 3); } },
    sackStep() { for (const s of st.sacks) { if (!s.u || !s.m.visible) continue; if (!s.u.on) { s.m.visible = false; continue; } const a = s.u.ry || 0; s.m.position.set(s.u.x - Math.sin(a) * 0.28, H(s.u.x, s.u.z) + 1.3, s.u.z - Math.cos(a) * 0.28); s.m.rotation.y = a; } },
    /* 줄: 우물가에 모인다 → 내가 앞장서면 따라 오른다(8걸음 안 · 앞에) · 구장이 이끌면 느리게 */
    sOn(x, z) { let bs = 0, bd = 1e9; for (let s = 0; s <= UPP.L; s += 1) { const a = UPP.at(s), d = dist(x, z, a[0], a[1]); if (d < bd) { bd = d; bs = s; } } return { s: bs, d: bd }; },
    lineStep(dt) {
      for (let i = 0; i < st.members.length; i++) { const q = st.members[i], o = q.u || q.p; let tx, tz;
        if (st.lineUp) { const a = i * 1.3; tx = TOP[0] + Math.cos(a) * (1.8 + (i % 3) * 0.9); tz = TOP[1] + Math.sin(a) * (1.8 + (i % 3) * 0.9); }
        else if (st.lineS > 0.05) { const a = UPP.at(clamp(st.lineS - 1.5 * (i + 1), 0, UPP.L)), off = i % 2 ? 0.45 : -0.45; tx = a[0] + Math.cos(a[2]) * off; tz = a[1] - Math.sin(a[2]) * off; }
        else { const a = 2.2 + i * 0.62; tx = WELL[0] - 1.2 + Math.cos(a) * (1.7 + (i % 3) * 0.9); tz = WELL[1] + 1.6 + Math.sin(a) * (1.7 + (i % 3) * 0.9); }
        if (q.u) { const u = q.u, d = dist(u.x, u.z, tx, tz); if (d > 0.3) { const sp = Math.min(d, (d > 6 ? u.sp * 1.2 : u.sp) * dt * (st.ph === 'watch' ? 2 : 1)); u.x += (tx - u.x) / d * sp; u.z += (tz - u.z) / d * sp; u.ry = Math.atan2(tx - u.x, tz - u.z); } }
        else { o.tx = tx; o.tz = tz; if (st.ph === 'watch') o.speed = Math.max(o.speed, 3); } }
      if (st.lineUp || !st.members.length) return;
      const allWoke = st.V.sang.rung || st.V.sang.late;
      if (allWoke) { st.gatherT += dt; if (dist(S.px, S.pz, WELL[0], WELL[1]) > 60) st.farT += dt; else st.farT = 0; }
      const hp = UPP.at(st.lineS), me = ch.sOn(S.px, S.pz), dH = dist(S.px, S.pz, hp[0], hp[1]);
      const lead = st.ph !== 'watch' && dH < 8 && me.s >= st.lineS - 0.6 && me.d < 7 && st.members.length >= 3;
      if (allWoke) st.noLeadT = lead ? 0 : (st.noLeadT || 0) + dt;
      if (lead) { const ds = Math.min(2.3 * dt, Math.max(0, me.s + 2.5 - st.lineS)); st.lineS += ds; st.ledS += ds; if (ds > 0 && !st.leadSaid) { st.leadSaid = 1; say('상촌 사람들이 따라온다 — 앞장서서 산길 위(초록 고리)까지. 너무 앞서면 줄이 멈춘다', null, 3.6); } }
      else if (st.lineSelf) st.lineS += (st.ph === 'watch' ? 4 : 1.25) * dt;
      if (!st.lineSelf && allWoke && (st.farT > 8 || (dH > 12 && ((st.gatherT > 20 && st.ledS < 1) || st.noLeadT > 16)))) ch.selfLine();
      if (st.lineS >= UPP.L) ch.lineDone(); },
    selfLine() { if (st.lineSelf || st.lineUp) return; st.lineSelf = true; if (!st.grain) ch.grainHide('gu'); ppl.talk(P.gu, '내가 앞장서마 — 다들 따라오시오!', 3); if (dist(S.px, S.pz, WELL[0], WELL[1]) < 80) say('구장 할아버지가 줄을 이끌고 산으로 오른다', null, 3); },
    lineDone() { st.lineUp = true; st.lineS = UPP.L; st.upN = st.members.length; st.led = st.ledS >= UPP.L * 0.5 ? 'me' : 'gu';
      if (st.led === 'me') { band('village', 3, '상촌 사람들을 산길로 이끌었다'); say(`상촌 사람 ${st.upN}명을 산 위로 이끌었다`, null, 3); SFX.good(); }
      if (!st.grain) { if (st.led === 'gu') ch.grainHide('gu'); else band('trace', 2, '곳간 곡식이 그대로 남았다 — 뒤질 것이 생겼다'); }
      c.refreshTasks(); },
    enterUp() { if (st.ph !== 'run') return; st.ph = 'up'; st.upT = 0; SFX.good(); c.refreshTasks();
      const n = KEYS.filter((k) => st.V[k].rung).length; say(n === 3 ? '세 마을 다 제때 알았다! 이제 산으로 — 상촌 사람들 곁(초록 고리)에서 지켜보자' : '할 수 있는 건 다 했다 — 산으로, 상촌 사람들 곁(초록 고리)에서 지켜보자', null, 4.2); },
    startWatch() { if (st.ph === 'watch' || after('watch')) return; st.ph = 'watch'; st.watchT = 0; S.frozen = true; c.closeChoice();
      if (!st.lineUp && !st.lineSelf) { if (st.ledS >= 1) st.lineSelf = true; else ch.selfLine(); }
      const late = KEYS.filter((k) => st.V[k].late).map((k) => VN[k]);
      card('해가 뜬다', late.length ? `수색대가 빈 마을을 뒤진다 — ${late.join(' · ')}에서 멀리 연기가 오른다(사람은 다 산에 있다)` : '수색대가 빈 마을을 뒤진다 — 사람도, 지고 간 곡식도 없다', 4.4, '❄ 산 위에서');
      SFX.crow(); c.refreshTasks(); },
    /* ───── 2. 며칠 뒤 — 남는 쪽에서 배웅 ───── */
    days() { if (st.ph !== 'watch') return; st.ph = 'days'; st.pt = 0; S.frozen = true;
      if (!st.lineUp) ch.lineDone();
      for (const ty of Object.keys(st.crowd)) { st.crowd[ty].clear(); st.crowd[ty].flush(0, 0); } for (const q of st.col) { q.u.on = false; if (q.s) q.s.visible = false; } for (const s of st.smokes) s.on = false; for (const s of st.sacks) s.m.visible = false;
      for (const h of st.houses) if (h.chim) h.chim.on = !(st.V.sang.late && h.i % 3 === 1);
      if (st.relayP) st.relayP.m.visible = false; P.run.m.visible = false;
      ch.dayLight(); S.px = BYE[0]; S.pz = BYE[1]; S.pdir2 = -Math.PI * 0.5; S.yaw = S.yawT = Math.PI / 2;
      /* 남는 사람들 — 어머니 · 복남이 · 구장 · 봉이 · 김 노인 */
      for (const k of Object.keys(STAY)) { const p = P[k]; if (!p) continue; const [x, z] = STAY[k]; p.m.visible = true; p.x = p.tx = x; p.z = p.tz = z; p.look = 'me'; p.pose = 'stand'; p.speed = 2.4; }
      if (P.bok) P.bok.m.visible = false;
      /* 부대: 상촌 길에 줄지어 기다린다(북쪽을 보고) */
      const NV = clamp(Math.round(S.band.troop / 6), 6, 14); for (let i = 0; i < NV; i++) { const s = 6 + i * 2.3, [x, z, ry] = NP.at(Math.max(0, 36 - s)); const side = i % 2 ? 0.6 : -0.6; const u = army.iaS[i % 3].add({ x: x + side, z, ry }); st.troops.push({ u, s0: 36 - s, side }); }
      /* 한 해 동안 만난 사람(v1~v4) — 부대 맨 앞에 */
      const T = S.tags, v3g = Array.isArray(V3.given) ? V3.given : [];
      st.avail = ['kang', 'sot']; if (T.seok) st.avail.push('seok'); if (v3g.includes('coat')) st.avail.push('mak'); if (v3g.includes('shoes')) st.avail.push('dok'); st.avail = st.avail.slice(0, 4);
      st.avail.forEach((k, i) => { const [x, z] = CSPOT[i]; const p = ppl.cast(WHO[k].cast, x, z, Math.atan2(BYE[0] - x, BYE[1] - z), { speed: 2.4 }); p.look = 'me'; p.quiet = true; P['c_' + k] = p; });
      card('며칠 뒤', '부대가 더 북쪽으로 떠난다 — 남는 사람들은 상촌 북쪽 끝에 나와 섰다', 4, '❄ 상촌 · 남는 쪽');
      c.refreshTasks(); },
    northStep(dt) { const ph = st.ph;
      if (ph === 'days' && st.pt > 3.4) { st.ph = 'meet'; st.pt = 0; st.mt = 0; S.frozen = false; say(`부대 맨 앞에 ${st.avail.map(name).join(' · ')} — 한 사람씩 곁에 가서 말을 듣자`, null, 4); c.refreshTasks(); }
      if (ph === 'meet') { st.mt += dt; if (st.mt > 20) { const k = st.avail.find((q) => !st.heard.includes(q)); if (k) { const p = P['c_' + k]; p.tx = S.px - 1.4; p.tz = S.pz + 1.2; p.speed = 2.6; if (dist(p.x, p.z, S.px, S.pz) < 2.8) ch.hear(k, true); } } }
      if (ph === 'pick' && st.pt > 25 && c.choosing()) { c.closeChoice(); st.assist = true; ch.picked('kang'); }
      if (ph === 'bye') { const p = P['c_' + st.fw]; if (st.pt > 14) { p.tx = S.px - 1.2; p.tz = S.pz + 0.4; p.speed = 2.4; if (dist(p.x, p.z, S.px, S.pz) < 2.2) ch.together(); } }
      if (ph === 'together' && st.pt > 7) ch.leave();
      if (ph === 'leave' || ph === 'spring') ch.leaveStep(dt);
      if (ph === 'spring' && st.pt > 8.2) ch.finish();
      if (ph === 'leave' || ph === 'spring' || ph === 'together') for (const k of ['sib', 'bong']) { const p = P[k]; if (p && p.m.visible) p.pose = Math.sin(S.t * 6 + p.x) > 0 ? 'kneel' : 'stand'; } },
    lineOf(k) { const T = S.tags, sv = T.saved != null ? T.saved : KEYS.filter((q) => st.V[q].rung).length, v3g = Array.isArray(V3.given) ? V3.given : [];
      if (k === 'kang') return sv >= 3 ? '그날 새벽 일은 다 들었네. 세 마을이 다 무사하다니 — 자네 덕일세.' : sv >= 1 ? '그날 새벽 우리 아이가 자네 집으로 달려갔지. 사람들을 산으로 올려 줘서 고맙네.' : '늦은 마을도 있었지만, 사람은 다 산에 있었네. 집은 다시 지으면 되네.';
      if (k === 'sot') return V4.delivered > 0 ? '어랑촌 능선 아래까지 주먹밥을 이고 온 게 너였지. 그 밥 덕에 버텼다.' : V2.rice === 'given' ? '봉오동 그 밤, 네 어머니 주먹밥 — 아직도 그 맛이 난다.' : v3g.includes('rice') ? '가을에 받은 쌀 한 자루, 숲에서 아껴 아껴 끓였다.' : '마을 밥이 우리를 살렸다. 고맙다.';
      if (k === 'seok') return V1.shoes > 0 ? '봄에 강을 건너왔을 때 네가 짚신을 신겨 줬지. 그 짚신으로 여기까지 왔어.' : '봄에 강을 건너와 여기서 다시 시작했지. 이제 더 북쪽이래.';
      if (k === 'mak') return '형이 준 솜옷 덕에 숲의 밤을 넘겼어요. 이번엔 더 춥대요…';
      return '가을에 받은 짚신, 바닥이 다 닳도록 신었다. 고맙다.'; },
    hear(k, came) { if (st.heard.includes(k) || st.ph !== 'meet') return; st.heard.push(k); st.mt = Math.min(st.mt, 14); const p = P['c_' + k]; p.look = 'me'; p.tx = p.x; p.tz = p.z;
      ppl.talk(p, ch.lineOf(k), 5, k === 'mak' ? 2.4 : 2.6); SFX.page(); if (came) st.came = (st.came || 0) + 1;
      if (st.heard.length >= st.avail.length) { say('다 들었다 — 이제 한 사람과 마지막 인사를', null, 3); c.later(4.4, () => ch.openPick()); } else say(`${name(k)}의 말을 들었다 (${st.heard.length}/${st.avail.length})`, null, 2.2); c.refreshTasks(); },
    openPick() { if (st.ph !== 'meet') return; st.ph = 'pick'; st.pt = 0;
      st.opts = st.avail.map((k) => ({ k, ic: GIFT[k].ic, t: GIFT[k].t, s: GIFT[k].s, gain: GIFT[k].gain, fn: () => ch.picked(k) }));
      choose('누구와 마지막 인사를 할까', st.opts, '모두에게 손을 흔들지만, 나란히 서서 인사할 사람은 한 사람 — 가는 사람과 남는 사람이 갈린다. 선물은 어머니가 싸 주셨다'); c.refreshTasks(); },
    picked(k) { if (st.fw) return; st.fw = k; st.ph = 'bye'; st.pt = 0; const p = P['c_' + k]; pad('bye', p.x + 1.4, p.z, 0xffcf4d, 1.8); say(`${name(k)} 곁(노란 고리)에 가서 나란히 서자`, null, 3); c.refreshTasks(); },
    together() { if (st.ph !== 'bye') return; st.ph = 'together'; st.pt = 0; const k = st.fw, p = P['c_' + k], G = GIFT[k]; st.gift = k;
      p.tx = S.px - 1.3; p.tz = S.pz + 0.2; p.look = null; p.ry = Math.PI * 0.95; S.pdir2 = Math.PI * 0.95;
      ppl.talk(p, G.talk, 4.2, k === 'mak' ? 2.4 : 2.6); c.later(4.4, () => say(`${G.short} — 「봄에 꼭 다시 봐요.」`, null, 3));
      if (k === 'kang') band('hunger', -3, '누룽지 한 보따리'); if (k === 'sot') band('hunger', -5, '언 감자 한 자루 — 모닥불에서 나눠 먹는다'); if (k === 'seok') band('troop', 2, '아이들이 쓴 편지 — 부대가 기운을 낸다'); if (k === 'mak') st.coldMul = 0.75; if (k === 'dok') st.coldMul = 0.8;
      c.later(1.4, () => ppl.talk(P.mom, '몸 성히 가시오. 봄에 꼭 다시 오시오.', 2.8)); c.refreshTasks(); },
    leave() { if (st.ph !== 'together') return; st.ph = 'leave'; st.lt = 0; SFX.drum(0.35); c.refreshTasks();
      for (const k of st.avail) { const p = P['c_' + k]; p.look = null; } c.later(1.8, () => ppl.talk(P.sib, '아저씨들, 꼭 다시 와요!', 2.6)); c.later(4.6, () => ppl.talk(P.mom, '…남은 사람은 남은 사람대로 겨울을 살아 내야지.', 3.6)); },
    leaveStep(dt) { st.lt += dt; const sp = 2.6;
      for (const q of st.troops) { const s = q.s0 + st.lt * sp, [x, z, ry] = NP.at(Math.min(NP.L, s)); q.u.x = x + Math.cos(ry) * q.side; q.u.z = z - Math.sin(ry) * q.side; q.u.ry = ry; }
      st.avail.forEach((k, i) => { const p = P['c_' + k]; const [x, z] = NP.at(Math.min(NP.L, 38 + st.lt * sp - i * 2.4)); p.tx = x + 0.5; p.tz = z; p.speed = sp + 0.6; });
      if (st.lt > 10 && st.ph === 'leave') { st.ph = 'spring'; st.pt = 0; c.refreshTasks();
        c.later(0.6, () => cmd('봄에 들려온 소식 · 『독립신문』 1921 줄여 옮김', '싸움 뒤 독립군은 눈 덮인 긴 숲을 지났다. 손발이 언 사람이 많았으나, 독립을 바라며 아무도 원망하지 않았다고 한다.', 6.5));
        c.later(4.2, () => card('그 뒤', '독립군은 그 뒤에도 싸움을 이어 갔다', 4.2, '교과서 · 사회 5-2')); } },
    /* ───── 할 일 ───── */
    job() { if (c.choosing()) return null; const ph = st.ph, near = (x, z, r) => dist(S.px, S.pz, x, z) < r;
      if (ph === 'brief') return !st.listened && near(P.run.x, P.run.z, 3.6) ? { key: 'run', need: 0.6, label: '강 포수네 아이 말 듣기', fn: () => ch.listen() } : null;
      if (ph === 'run' || ph === 'up') {
        if (!st.V.sang.late) for (const h of st.houses) if (!h.woke && near(h.dx, h.dz, 2.1)) return { key: 'door' + h.i, need: 0.8, label: `${HH[h.i].name} 문 두드리기`, fn: () => ch.wake(h, 'me') };
        if (!st.V.jung.rung && !st.V.jung.late && near(JBP[0], JBP[1], 2.3)) return { key: 'bell', need: 1.1, label: '중촌 종 치기', fn: () => ch.ring('me') };
        if (!st.grain && !st.lineUp && !st.lineSelf && st.members.length && near(GRANP[0], GRANP[1], 2.2)) return { key: 'gran', need: 1.4, label: '곳간 곡식 나눠 지우기', fn: () => ch.grainHide('me') };
        if (ph === 'up' && near(TOP[0], TOP[1], 3.2)) return { key: 'up', need: 0.8, label: '상촌 사람들 곁에서 지켜보기', fn: () => ch.startWatch() };
        return null; }
      if (ph === 'meet') { let b = null, bd = 3.2; for (const k of st.avail) if (!st.heard.includes(k)) { const p = P['c_' + k], d = dist(S.px, S.pz, p.x, p.z); if (d < bd) { bd = d; b = k; } } if (b) return { key: 'h' + b, need: 0.6, label: `${name(b)}의 말 듣기`, fn: () => ch.hear(b) }; }
      if (ph === 'bye') { const p = P['c_' + st.fw]; if (dist(S.px, S.pz, p.x, p.z) < 2.8) return { key: 'bye', need: 1.4, label: `${jo(name(st.fw), '과', '와')} 나란히 서기`, fn: () => ch.together() }; }
      return null; },
    /* 길잡이(새벽 달리기): 중촌을 먼저 골랐으면 중촌 종 → 상촌 안 깬 집 → 중촌 종 → 곳간 → 줄 앞 → 산 위 */
    guide() { const J = st.V.jung, jPend = !J.rung && !J.late, sPend = !st.V.sang.rung && !st.V.sang.late;
      if (st.first === 'jung' && jPend) return { kind: 'bell', x: JBP[0], z: JBP[1] };
      if (sPend) { const taken = st.helpers.filter((q) => q.tgt).map((q) => q.tgt); let b = null, bd = 1e9; for (const h of st.houses) { if (h.woke) continue; const d = dist(S.px, S.pz, h.dx, h.dz) + (taken.includes(h) ? 25 : 0); if (d < bd) { bd = d; b = h; } }
        if (b && !(jPend && (st.dl.jung - st.tr < dist(S.px, S.pz, JB[0], JB[1]) / 7 + 4 || dist(S.px, S.pz, JB[0], JB[1]) < bd))) return { kind: 'door', x: b.dx, z: b.dz, h: b }; }
      if (jPend) return { kind: 'bell', x: JBP[0], z: JBP[1] };
      if (!st.lineUp && !st.lineSelf && st.members.length) { if (!st.grain && st.lineS < 1) return { kind: 'gran', x: GRANP[0], z: GRANP[1] }; const a = UPP.at(Math.min(UPP.L, st.lineS + 2.5)); return { kind: 'lead', x: a[0], z: a[1] }; }
      return { kind: 'top', x: TOP[0], z: TOP[1] }; },
    tasks() { const L = [], ph = st.ph, north = after('watch');
      if (!north) {
        L.push({ id: 'news', req: true, t: '강 포수네 아이의 소식 듣기', how: '강 포수네 아이 곁(노란 고리)에 <b>가만히</b>', done: () => st.ph !== 'brief', at: () => (ph === 'brief' && !st.listened ? [P.run.x, P.run.z] : null), get wait() { return st.listened; }, tag: '🏃 강 포수네 아이' });
        L.push({ id: 'warn', req: true, t: '마을마다 알리기 — 수색대보다 먼저', n: () => [KEYS.filter((k) => st.V[k].rung).length, 3], get wait() { return st.ph === 'brief'; },
          how: () => { const g = ch.guide(); return g.kind === 'bell' ? '중촌 종(노란 고리)에 <b>가만히</b> — 남쪽 골짜기 길로 달려 내려가자' : g.kind === 'door' ? `${HH[g.h.i].name} 문간(노란 고리)에 <b>가만히</b> — 문 두드리기` : '마을마다 수색대가 닿을 때까지 — 눈금을 보자'; },
          done: () => KEYS.every((k) => st.V[k].rung || st.V[k].late), at: () => { if (st.ph !== 'run' && st.ph !== 'up') return null; const g = ch.guide(); return g.kind === 'bell' || g.kind === 'door' ? [g.x, g.z] : null; },
          tag: () => { const g = ch.guide(); return g.kind === 'bell' ? '🔔 중촌 종' : g.kind === 'door' ? `🚪 ${HH[g.h.i].name}` : ''; } });
        L.push({ id: 'lead', req: true, t: '상촌 사람들과 곡식을 산으로', get wait() { return st.ph === 'brief' || !st.members.length; },
          how: () => { const g = ch.guide(); return g.kind === 'gran' ? '곳간(노란 고리)에 <b>가만히</b> — 쌀가마를 장정들에게 나눠 지운다' : g.kind === 'lead' ? '우물가 줄 앞에서 앞장서 산길 위(초록 고리)까지 — 8걸음 안에서 앞서 걸으면 따라온다' : st.lineSelf ? '구장 할아버지가 줄을 이끌고 오른다' : '사람들이 우물가에 모인다'; },
          done: () => st.lineUp || st.lineSelf, at: () => { if (st.ph !== 'run' && st.ph !== 'up') return null; const g = ch.guide(); return g.kind === 'gran' || g.kind === 'lead' ? [g.x, g.z] : null; }, tag: () => (ch.guide().kind === 'gran' ? '🌾 곳간' : '⛰ 앞장서기') });
        L.push({ id: 'up', req: true, t: '산 위 — 상촌 사람들 곁에서 지켜보기', how: '산길 위 초록 고리에 <b>가만히</b>', done: () => after('up'), get wait() { return st.ph !== 'up'; }, at: () => (st.ph === 'up' ? TOP : null), tag: '⛰ 산 위' });
        L.push({ id: 'grain', req: false, t: '곳간 곡식 나눠 지우기', how: '곳간 앞 고리에 <b>가만히</b> — 겨울 양식을 산으로', done: () => st.grain === 'me', gone: () => !!st.grain && st.grain !== 'me' || st.lineUp, at: () => ((st.ph === 'run' || st.ph === 'up') && !st.grain && st.members.length && !st.lineSelf ? [GRANP[0], GRANP[1]] : null), tag: '🌾 곳간' });
        L.push({ id: 'knock', req: false, t: '상촌 문 내 손으로 넷 이상', n: () => [Math.min(4, st.knockMe), 4], how: '노란 고리 문간에 <b>가만히</b>', done: () => st.knockMe >= 4, gone: () => st.V.sang.rung || st.V.sang.late, at: () => { const h = ch.myDoor(); return (st.ph === 'run') && h && !st.V.sang.late ? [h.dx, h.dz] : null; }, tag: '🚪 문' });
      } else {
        const un = st.avail.filter((k) => !st.heard.includes(k)), nearK = () => { let b = null, bd = 1e9; for (const k of un) { const p = P['c_' + k], d = dist(S.px, S.pz, p.x, p.z); if (d < bd) { bd = d; b = k; } } return b; };
        L.push({ id: 'hear', req: true, t: '떠나는 사람들의 말 듣기', n: () => [st.heard.length, st.avail.length], how: () => { const k = nearK(); return k ? `${WHO[k].ic} ${name(k)} 곁에 <b>가만히</b> — 한 해 동안의 이야기를 듣는다` : ''; }, done: () => st.heard.length >= st.avail.length && st.avail.length > 0, get wait() { return st.ph !== 'meet'; }, at: () => { if (st.ph !== 'meet') return null; const k = nearK(); return k ? [P['c_' + k].x, P['c_' + k].z] : null; }, tag: () => { const k = nearK(); return k ? `${WHO[k].ic} ${name(k)}` : ''; } });
        L.push({ id: 'pick', req: true, t: '누구와 마지막 인사를 할까', how: '한 사람을 고른다 — 나란히 서서 작은 선물을 건넨다', done: () => !!st.fw, wait: true, at: () => null });
        L.push({ id: 'bye', req: true, t: st.fw ? `${jo(name(st.fw), '과', '와')} 나란히 서기` : '마지막 인사', how: () => (st.fw ? `${name(st.fw)} 곁(노란 고리)에 <b>가만히</b>` : ''), done: () => after('bye'), get wait() { return st.ph !== 'bye'; }, at: () => (st.ph === 'bye' ? [P['c_' + st.fw].x, P['c_' + st.fw].z] : null), tag: () => (st.fw ? `${WHO[st.fw].ic} ${name(st.fw)}` : '') });
        L.push({ id: 'wave', req: true, t: '남는 쪽에서 손 흔들기', how: '줄이 눈 속 북쪽 산길로 작아진다', done: () => false, wait: true, at: () => null });
      }
      return L; },
    padsOn() { const run = st.ph === 'run' || st.ph === 'up';
      pads.run.m.visible = st.ph === 'brief' && !st.listened;
      for (const h of st.houses) if (pads['door' + h.i]) pads['door' + h.i].m.visible = run && !h.woke && !st.V.sang.late;
      pads.bell.m.visible = run && !st.V.jung.rung && !st.V.jung.late;
      pads.gran.m.visible = run && !st.grain && !st.lineUp && !st.lineSelf && st.members.length > 0;
      pads.well.m.visible = run && !st.lineUp && !st.lineSelf && st.lineS < 1 && st.members.length >= 3 && (!!st.grain || dist(S.px, S.pz, WELL[0], WELL[1]) < 30);
      pads.top.m.visible = st.ph === 'up' || (run && !st.lineUp && st.lineS > 1 && dist(S.px, S.pz, UPP.at(st.lineS)[0], UPP.at(st.lineS)[1]) < 12);
      pads.bye.m.visible = st.ph === 'bye'; },
    /* 마을마다 눈금(왼쪽 아래) */
    spot() { const el = $('spot'); if ((st.ph !== 'run' && st.ph !== 'up') || c.choosing()) { if (el.style.display !== 'none') el.style.display = 'none'; return; } el.style.display = 'block'; const wide = innerWidth > 640, bt = wide ? '160px' : '', tp = ''   /* 폰은 CSS 자리(아래 200px) — 할 일 카드를 가리지 않게 */; if (el.style.bottom !== bt) { el.style.bottom = bt; el.style.top = tp; }
      const bar = (k) => { const left = Math.max(0, Math.ceil(st.dl[k] - st.tr)), w = Math.round(clamp((st.dl[k] - st.tr) / st.dl.sang, 0, 1) * 80), col = left < 15 ? '#c0402a' : left < 35 ? '#d8902a' : '#5a8a4a'; return `<span style="display:inline-block;width:${w}px;height:8px;background:${col};border-radius:4px;vertical-align:middle"></span> <b style="color:${col}">${left}초</b>`; };
      const row = (k) => { const v = st.V[k], f = st.foot[k]; let s;
        if (v.late) s = '<span style="color:#7a7060">🌫 늦었다 — 빈 마을</span>';
        else if (v.rung) s = `<span style="color:#3a7a3a">✔ 알렸다${v.by === 'relay' ? '(중촌 젊은이가 이어 달림)' : k === 'sang' ? (st.lineUp ? ' · 산에 올랐다' : st.lineSelf ? ' · 구장이 이끈다' : st.lineS > 1 ? ' · 산길로 오른다' : ' · 우물가에 모였다') : ''}</span>`;
        else if (k === 'ha') { const rc = Math.ceil(st.relayCut - st.tr); s = bar(k) + (st.relay === 'late' || rc <= 0 ? ' <small>이어 달리기엔 늦었다</small>' : st.relay === 'ok' ? ' <small>이어 달리는 중</small>' : ` <small>중촌 종을 ${rc}초 안에 치면 이어 달린다</small>`); }
        else if (k === 'sang') s = bar(k) + ` <small>집 ${st.houses.filter((h) => h.woke).length}/8</small>`;
        else s = bar(k);
        return `<tr><th>${VN[k]} <small>${f ? '👣'.repeat(f) : ''}</small></th><td>${s}</td></tr>`; };
      const h = `<b>❄ 수색대가 마을 어귀에 닿기까지</b><table>${KEYS.map(row).join('')}</table>`; if (el._h !== h) { el.innerHTML = h; el._h = h; } },
    tags(put) { const ph = st.ph;
      if (ph === 'run' || ph === 'up' || ph === 'brief') {
        for (const [k, x, z] of [['jung', JB[0], JB[1]], ['sang', 186, 206]]) { if (dist(S.px, S.pz, x, z) > 200 || ph === 'brief') continue; const v = st.V[k], left = Math.max(0, Math.ceil(st.dl[k] - st.tr)); put(x, H(x, z) + (k === 'jung' ? 4.2 : 7), z, `${VN[k]} <small>${v.late ? '🌫 늦었다 — 비었다' : v.rung ? '✔ 알렸다' : `⏳ ${left}초`}</small>`, v.late ? '' : v.rung ? 'good' : left < 15 ? 'warn' : ''); }
        if (ph !== 'brief') for (const h of st.houses) { if (h.woke || st.V.sang.late) continue; const d = dist(S.px, S.pz, h.dx, h.dz); if (d < 34 && d > 2.4) put(h.dx, H(h.dx, h.dz) + 2.6, h.dz, `🚪 ${HH[h.i].name}`); }
        if (!st.grain && !st.lineUp && !st.lineSelf && st.members.length && dist(S.px, S.pz, GRAN[0], GRAN[1]) < 40) put(GRAN[0], H(GRAN[0], GRAN[1]) + 3.4, GRAN[1], '🌾 곳간<small>곡식 나눠 지우기</small>');
        if (!st.lineUp && st.members.length && st.lineS < 1 && dist(S.px, S.pz, WELL[0], WELL[1]) < 40) put(WELL[0], H(WELL[0], WELL[1]) + 2.8, WELL[1], `⛰ 우물가<small>${st.members.length}명 모였다</small>`);
        if (st.colHead && st.tr > 1 && dist(S.px, S.pz, st.colHead[0], st.colHead[1]) < 160) put(st.colHead[0], H(st.colHead[0], st.colHead[1]) + 4, st.colHead[1], '🔥 수색대 횃불<small>멀리서만 — 가까이 가지 말자</small>', 'hot');
        if (ph === 'up') put(TOP[0], H(TOP[0], TOP[1]) + 3, TOP[1], '⛰ 상촌 사람들 곁<small>여기서 지켜본다</small>', 'good'); }
      if (ph === 'watch' && st.watchT > 1.2) { put(TOP[0], H(TOP[0], TOP[1]) + 3.5, TOP[1], `⛰ 산 위 — 상촌 사람 ${st.members.length}명<small>모두 무사하다</small>`, 'good');
        if (st.colHead) put(st.colHead[0], H(st.colHead[0], st.colHead[1]) + 4, st.colHead[1], '🔥 수색대<small>빈 마을을 뒤진다 — 사람도 곡식도 없다</small>', 'hot');
        if (st.watchT > 4) for (const q of ['jung', 'ha']) if (st.V[q].late) { const x = q === 'jung' ? 193 : 179, z = q === 'jung' ? 380 : 452; put(x, H(x, z) + (q === 'jung' ? 6 : 12), z, `🌫 ${VN[q]}<small>빈 마을 — 사람은 산에 있다</small>`); } }
      const curK = ph === 'meet' ? st.avail.filter((q) => !st.heard.includes(q)).sort((a, b) => dist(S.px, S.pz, P['c_' + a].x, P['c_' + a].z) - dist(S.px, S.pz, P['c_' + b].x, P['c_' + b].z))[0] : ph === 'bye' ? st.fw : null;
      if (ph === 'meet' || ph === 'pick') for (const k of st.avail) { const p = P['c_' + k], heard = st.heard.includes(k); if (p.m._talk && p.m._talk.t > 0) continue; if (k === curK) continue; put(p.x, H(p.x, p.z) + 2.8, p.z, `${WHO[k].ic} ${name(k)}${ph === 'meet' ? (heard ? '<small>✔ 들었다</small>' : '<small>떠나는 사람</small>') : ''}`, heard ? '' : 'good'); }
      if (ph === 'leave' && st.lt < 8) { const i = st.avail.indexOf(st.fw), lp = NP.at(Math.min(NP.L, 38 + st.lt * 2.6 - i * 2.4)); put(lp[0], H(lp[0], lp[1]) + 3, lp[1], `👋 ${name(st.fw)}`, 'good'); } },
    mini(g, k, X, Z) { if (after('watch')) { g.fillStyle = '#ffcf4d'; for (const q of st.avail) { const p = P['c_' + q]; if (!p) continue; g.beginPath(); g.arc(X(p.x), Z(p.z), 4, 0, 6.28); g.fill(); } return; }
      for (const h of st.houses) { g.fillStyle = h.woke ? '#5ad07a' : '#ffffff'; g.beginPath(); g.arc(X(h.dx), Z(h.dz), 3.2, 0, 6.28); g.fill(); }
      const v = st.V.jung; g.fillStyle = v.late ? '#8a8478' : v.rung ? '#5ad07a' : '#ffcf4d'; g.strokeStyle = '#2a2410'; g.lineWidth = 2; g.beginPath(); g.arc(X(JB[0]), Z(JB[1]), 6, 0, 6.28); g.fill(); g.stroke();
      g.fillStyle = st.V.ha.late ? '#8a8478' : st.V.ha.rung ? '#5ad07a' : '#ffffff'; g.beginPath(); g.arc(X(HB[0]), Z(HB[1]), 5, 0, 6.28); g.fill(); g.stroke();
      g.fillStyle = '#3fb46a'; g.beginPath(); g.arc(X(TOP[0]), Z(TOP[1]), 4, 0, 6.28); g.fill();
      if (st.colHead && st.tr > 0) { g.fillStyle = '#e0301e'; g.beginPath(); g.arc(X(st.colHead[0]), Z(st.colHead[1]), 4, 0, 6.28); g.fill(); } },
    /* 산길 위에서는 길 아래 높은 데서 내려다본다 */
    camAt() { if (st.ph !== 'run' && st.ph !== 'up') return null; const me = ch.sOn(S.px, S.pz); if (me.d < 6 && me.s > 3) { const b = UPP.at(Math.max(0, me.s - 16)), y = H(S.px, S.pz); return { pos: [b[0] + (b[0] - S.px) * 0.2, y + 24, b[1] + (b[1] - S.pz) * 0.2 + 6], look: [S.px, y + 1, S.pz], fov: 46 }; } return null; },
    cine() { const ph = st.ph, tall = innerWidth < innerHeight;
      if (ph === 'watch') { const k = clamp(st.watchT / 11, 0, 1), y = H(TOP[0], TOP[1]); if (tall) return { pos: [TOP[0] + 22 - k * 6, y + 58 + k * 6, TOP[1] - 58 - k * 4], look: [207 - k * 12, H(206, 232) + 1, 229 + k * 50], fov: 70 }; return { pos: [TOP[0] + 12 - k * 6, y + 44 + k * 8, TOP[1] - 40 - k * 4], look: [212 - k * 14, H(206, 236) + 1, 234 + k * 56], fov: 52 }; }
      if (ph === 'days') { const y = H(BYE[0], BYE[1]); return { pos: [BYE[0] + 9, y + 6.5, BYE[1] + 4], look: [184.5, y + 1.2, 206], fov: tall ? 64 : 46, snap: st.pt < 0.1 }; }
      if (ph === 'together' && st.pt > 0.4) { const p = P['c_' + st.fw], cx = (S.px + p.x) / 2, cz = (S.pz + p.z) / 2, y = H(cx, cz); if (st.pt > 1.4) { p.ry = Math.PI * 0.95; S.pdir2 = Math.PI * 0.95; } return { pos: [cx + 1.6, y + 2.3, cz - 6.2], look: [cx, y + 1.3, cz], fov: tall ? 58 : 40, snap: st.pt < 0.6 }; }
      if (ph === 'leave' || ph === 'spring') { const k = clamp(st.lt / 18, 0, 1), [lx, lz] = NP.at(Math.min(NP.L, 28 + st.lt * 2.6)); return { pos: [BYE[0] + 8 - k * 2, H(BYE[0], BYE[1]) + 4.6 + k * 7, BYE[1] + 8 + k * 6], look: [lx, H(lx, lz) + 1.4, lz], fov: tall ? 62 : 48 }; }
      return null; },
    /* 수색대 횃불 가까이 · 하촌 쪽(강 포수네 아이 몫)으로는 못 간다 */
    block(nx, nz) { if (st.ph !== 'run' && st.ph !== 'up') return false;
      if (nz > 446 && nz > S.pz) { ch.blockSay('하촌 쪽은 강 포수네 아이 몫 — 너는 중촌까지. 하촌은 중촌에서 이어 달린다'); return true; }
      const hd = st.colHead; if (hd && st.tr > 2) { const d1 = dist(nx, nz, hd[0], hd[1]); if (d1 < 34 && d1 < dist(S.px, S.pz, hd[0], hd[1])) { ch.blockSay('수색대 횃불 — 가까이 가지 말자'); return true; } }
      return false; },
    blockSay(t) { if (st.t - st.blockT > 2.5) { st.blockT = st.t; say(t, null, 2.2); } },
    finish() { if (st.done) return; st.done = true; st.ph = 'done'; S.frozen = false;
      const T = S.tags, B = S.band, savedK = ['sang', 'jung', 'ha'].filter((k) => st.V[k].rung), saved = savedK.length, k = st.fw || 'kang', nm = name(k);
      const north = Math.max(1, Math.round(B.troop * 0.7)), coatMul = Array.isArray(V3.given) && V3.given.includes('coat') ? 0.88 : 1, cold = Math.max(1, Math.round(north * 0.42 * st.coldMul * coatMul));
      const coldWord = cold >= north * 0.38 ? '손발이 언 사람이 아주 많았다' : cold >= north * 0.285 ? '손발이 언 사람이 많았다' : '손발이 언 사람이 있었지만, 버선과 짚신 덕에 조금 덜했다';
      T.saved = saved; T.savedNames = savedK.map((q) => VN[q]); T.farewell = k; T.farewellName = nm; T.north = north; T.cold = cold; st.upN = Math.max(st.upN, st.members.length); T.helped = st.led === 'me' ? st.upN : 0;
      const head = `${saved ? `${T.savedNames.join(' · ')}에 제때 알리고` : '늦었지만 사람들은 스스로 피했고'}, ${st.led === 'me' ? '상촌 줄을 이끌고' : '구장 할아버지를 따라'} 산으로 — 겨울엔 ${jo(nm, '과', '와')} 작별했다`;
      T.v5 = { head, ok: saved >= 2, first: st.first, firstBy: st.firstBy, foot: { ...st.foot }, dl: { ...st.dl }, by: { sang: st.V.sang.by, jung: st.V.jung.by, ha: st.V.ha.by }, knock: st.knockMe, led: st.led, grain: st.grain || 0, upN: st.upN, relay: st.relay, heard: st.heard.slice(), avail: st.avail.slice(), gift: k, cold, coldWord, assist: { pick: !!st.assist, came: st.came || 0 } };
      const h2 = saved >= 3 ? '세 마을이 다 제때 — 그리고 남는 쪽에서 배웅했다' : saved === 2 ? '두 마을에 제때 — 그리고 남는 쪽에서 배웅했다' : saved === 1 ? '한 마을만 제때 — 그래도 사람은 다 산에 있었다' : '늦었다 — 그래도 사람들은 횃불을 보고 피했다';
      const vl = (q) => { const v = st.V[q]; if (q === 'sang') return v.late ? `상촌 — 다 깨우지 못했다. 못 깨운 집 사람들은 횃불을 보고 스스로 뒷산으로 올랐다(사람은 다 무사했다)` : `상촌 — 여덟 집 가운데 내가 ${st.knockMe}집 문을 두드렸다${st.knockMe < 7 ? `, 나머지는 어머니${st.helpers.length > 1 ? ' · 구장 할아버지' : ''}가` : ''}. ${st.led === 'me' ? `우물가 줄 ${st.upN}명을 앞장서 산길 위로 이끌었다` : '구장 할아버지가 줄을 이끌고 올랐다'}.`;
        if (q === 'jung') return v.late ? '중촌 — 늦었다. 사람들은 횃불을 보고 스스로 동쪽 산길로 올랐다. 빈 마을에서 멀리 연기가 올랐다(사람은 없었다)' : '중촌 — 종을 쳤다. 사람들이 나와 동쪽 산길로 올랐다.';
        return v.rung ? '하촌 — 중촌 젊은이가 이어 달려 제때 알렸다.' : '하촌 — 이어 달리기가 늦었다. 사람들은 강 쪽 횃불을 보고 스스로 산에 올랐다. 빈 마을에서 멀리 연기가 올랐다(사람은 없었다).'; };
      c.endChapter({ b0: st.b0, t0: st.t0, head: h2,
        marks: [{ t: `제때 알린 마을 ${saved}/3`, ok: saved >= 3 }, { t: `처음 간 곳 ${st.first ? VN[st.first] : '—'}${st.firstBy === 'mom' ? '(어머니가 정함)' : ''}`, ok: st.firstBy === 'me' }, { t: `내 손으로 문 ${st.knockMe}집`, ok: st.knockMe >= 4 }, { t: st.led === 'me' ? `줄 ${st.upN}명을 이끌었다` : '구장이 줄을 이끌었다', ok: st.led === 'me' }, { t: st.grain === 'me' ? '곳간 곡식을 지고 갔다' : st.grain === 'gu' ? '곡식은 반만' : '곳간 곡식이 남았다', ok: st.grain === 'me' }, { t: `${jo(nm, '과', '와')} 마지막 인사`, ok: true }],
        lines: [`수색대는 강 쪽에서 골짜기를 따라 올라왔다 — 하촌 ${st.dl.ha}초 · 중촌 ${st.dl.jung}초 · 상촌 ${st.dl.sang}초. 흔적(👣)이 많이 남은 마을일수록 더 빨리 찾아왔다.`, vl('sang'), vl('jung'), vl('ha'),
          `며칠 뒤 — 부대가 더 북쪽으로 떠났다. 남는 쪽에 서서 ${st.avail.map(name).join(' · ')}의 말을 들었다. ${jo(nm, '과', '와')} 나란히 서서 마지막 인사를 했다 — ${GIFT[k].short}.`,
          `봄에 들려온 소식 — 북쪽으로 간 ${north}명 가운데 ${coldWord}(동상 ${cold}명쯤). 그래도 아무도 원망하지 않았다고 한다.`],
        pass: [`🏘 마을의 믿음 ${Math.round(B.village)} · 👣 흔적 ${Math.round(B.trace)}`, `지켜 낸 마을 ${saved}/3 → 한 해를 마치는 화면`],
        hist: '역사 한 줄: 그때의 『독립신문』(1921)은, 싸움 뒤 독립군이 눈 덮인 긴 숲을 지나며 동상에 걸린 사람이 많았지만 독립을 바라며 아무도 원망하지 않았다고 썼다(사회 5-2 지도서 287쪽). 독립군은 그 뒤에도 싸움을 이어 갔다.<br><small>교과서에 나오지 않는 일 — 놀이에서는 멀리서만, 사람이 다치지 않게 보여 준다: 싸움 뒤에 군대가 독립군을 도운 간도 마을들을 뒤지러 왔다는 것. 나 · 어머니 · 복남이 · 강 포수네 아이 · 구장 · 복순 어멈 · 봉이 · 김 노인 · 중촌 젊은이 · 강 포수 · 솥단지 · 석이 · 막둥이 · 덕보와 그 말, 마을 셋의 자리 · 문 두드리기 · 종 · 이어 달리기 · 곳간 · 작별 선물, 흔적(👣) 차례와 모든 숫자는 놀이로 꾸민 것이다. 부대가 어디로 떠났는지는 교과서에 나오지 않아 「북쪽」으로만 적었다. 마을 사람 자리는 싸움터에 들어가지 않는다.</small>', delay: 0.4 }); },
    dispose() { const el = document.getElementById('spot'); if (el) { el.style.display = 'none'; el.style.bottom = ''; el.style.top = ''; } for (const [m, j] of st.hidT || []) { try { m.setVisibleAt(j, true); } catch (er) { /* 그대로 */ } } st.hidT = []; S.frozen = false;
      for (const ty of Object.keys(st.crowd || {})) { st.crowd[ty].clear(); st.crowd[ty].flush(0, 0); } } };
  /* 마을 사람(인스턴스): 남자 · 여자 · 아이 · 노인 */
  const cw = (a, b, fb) => { const n = c.firstArt(a, 'ga_porter', 'bo_vil_man'); return c.crowd(scene, n, 16, { fallback: fb, walk: has(b) && has(a) ? [a, b] : null, loose: true }); };
  st.crowd = { m: cw('bo_vil_man', 'bo_vil_man_b', 0xe6e0d0), w: cw('bo_vil_woman', 'bo_vil_woman_b', 0xf0ece0), k: cw('bo_vil_kid', 'bo_vil_kid_b', 0xf0e8d4), e: cw('bo_vil_elder', null, 0xeeeadc) };
  return ch;
}
