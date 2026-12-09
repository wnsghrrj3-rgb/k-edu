/* 3막 · 마을 사람 「남는 쪽」 (1920년 가을 · 서리 내린 아침 · 봉오동 상촌) — 설계 「큰판셋 v1」 B-3 자리 셋 · B-7 1장의 마을 사람 쪽 · 안내 b6_brief.md
   「나」는 상촌에서 자란 열다섯 살. 어머니 · 동생 복남이와 산다. 싸움터에는 못 간다 — 부대는 떠나고, 나는 남는다(척후 b31 「떠나는 마을」과 같은 아침).
   차례: 복남이가 달려온다 — 학교 마당에서 마을 사람들 틈에 서서 소식을 듣는다(강 포수 · 홍범도 · 구장)
        → 무엇을 내줄까: 어머니와 정한다(쌀 / 짚신 / 솜옷 가운데 둘, 또는 셋 다 — 우리 겨울은 감자로) → 한 짐씩 받아 솥단지 · 덕보 · 막둥이에게 건넨다(지면 느리다)
        → 흔적 지우기 — 부대가 떠날 때까지(눈금): 마당 발자국(덕보와) · 큰 솥 자리(솥단지와) · 우리 헛간 짚자리 · 빨랫줄의 군복(이 둘은 마을 사람만 안다)
        → 구장과 박 선생이 우리 집에 온다: 우리말 책과 쌀 낸 집 명단 — 마루 밑 / 장독 속 / 아궁이(명단은 홍범도께 맡길 수도) → 고른 자리에 가만히
        → 마을 끝에서 손 흔들어 배웅 → 줄이 노란 잎 사이 북쪽 산길로 작아진다 — 남는 쪽에서 본다.
   맞물림(B-4): 쌀은 부대를 살리지만 빈 쌀독도 흔적이다 · 못 지운 흔적은 👣 로 남아 5막에서 값을 치른다 · 명단을 남겨 두면 찾아낼 것이 생긴다.
   가만히 있어도 끝난다: 복남이가 끌고 가고 · 어머니가 혼자 정하고 나르고(마을 −1) · 덕보와 솥단지는 제 흔적을 지우고(우리 집 흔적은 남는다)
        · 구장이 혼자 정하고(마을 −2) · 어머니가 숨기고 · 복남이가 마을 끝으로 끈다.
   넘기는 값: S.tags.v3 { head, ok, give, given, lean, erased, eraseAll, left, books, ledger, alone, waved, help } · 함께 carry(쌀 · 솜옷만 'rice' · 'coat') · erased · eraseAll · hid · hidName.
   이름 · 짐 · 흔적 · 숫자는 놀이로 꾸민 것. 한 줄 가운데 슬래시 두 개 주석 금지. */
import { clamp, dist, canvasTex } from '../scene/kit.js';
import { model, modelOwn } from './art1920.js?v=1';

const LEN = 480, GT = 110, ET = 75;
/* 학교 마당: 마을 사람들이 서는 자리 · 홍범도 */
const MEET = [180.4, 263.2], HONG = [186, 258];
/* 우리 집(상촌 일곱째 집 — 1 · 2막과 같은 집): 문간 · 어머니 고리 */
const DOOR = [182.7, 228.4], MOMP = [183.1, 229.8];
/* 내줄 것 셋 — 받을 사람이 학교 마당에 서 있다 */
const GIFTS = {
  rice: { name: '쌀 한 자루', short: '쌀', ic: '🍚', to: 'sot', toName: '솥단지', at: [200.6, 245.2], eff: '🍚 배고픔 −10', why: '숲에서 먹을 끼니', heavy: 0.62, col: 0xe8dcc0, thanks: '쌀이구나! 아껴서 오래오래 끓여 먹으마.' },
  shoes: { name: '짚신 다섯 켤레', short: '짚신', ic: '👡', to: 'dok', toName: '덕보', at: [192.2, 251.4], eff: '👥 부대 +3', why: '먼 숲길에 발이 성하다', heavy: 0.9, col: 0xd8b86a, thanks: '내 신은 바닥이 다 닳았는데! 어머님께 꼭 고맙다고 전해 다오.' },
  coat: { name: '솜옷 두 벌', short: '솜옷', ic: '🧥', to: 'mak', toName: '막둥이', at: [172.2, 251.4], eff: '숲의 추운 밤을 견딘다', why: '늦가을 숲의 밤은 춥다', heavy: 0.84, col: 0x8a6a5a, thanks: '…따뜻하다. 홑옷으로 겨울을 어찌 나나 했는데.' } };
const GK = ['rice', 'shoes', 'coat'];
/* 흔적 넷 — 둘은 병사와 함께, 둘은 마을 사람만 아는 것 */
const SPOTS = [
  { id: 'drill', x: 181, z: 251, ic: '👣', name: '마당 발자국', verb: '덕보와 함께 마당 쓸기', why: '줄 맞춰 걷던 발자국이 학교 마당에 그대로', done: '덕보와 마당을 쓸었다 — 발자국이 사라졌다', who: 'dok' },
  { id: 'fire', x: 204, z: 242, ic: '🔥', name: '큰 솥 자리', verb: '솥단지와 함께 불씨 묻기', why: '부대가 아침밥을 지은 자리 — 재가 아직 따뜻하다', done: '불씨를 묻고 흙을 덮었다 — 연기가 멎었다', who: 'sot' },
  { id: 'straw', x: 166.8, z: 237.6, ic: '🌾', name: '헛간 짚자리', verb: '짚자리 걷어 쇠죽 짚에 섞기', why: '병사들이 자던 짚자리가 우리 헛간 앞에 — 마을 사람만 안다', done: '짚자리를 걷어 쇠죽 짚더미에 섞었다' },
  { id: 'wash', x: 188, z: 219.6, ic: '👕', name: '빨랫줄의 군복', verb: '군복 걷어 개기', why: '어머니가 빨아 넌 병사 옷이 빨랫줄에 — 마을 사람만 안다', done: '군복을 걷어 개었다 — 덕보 짐에 넣어 보낸다' }];
/* 숨길 자리 셋(우리 집) */
const HIDE = {
  floor: { name: '마루 밑', ic: '🪵', at: [183.6, 223.8], col: 0xffcf4d, need: 1.6, verb: '마루 널 들고 넣기' },
  jar: { name: '장독 속', ic: '🏺', at: [181.2, 233.4], col: 0xffcf4d, need: 2.4, verb: '빈 장독에 넣고 흙 덮기' },
  stove: { name: '아궁이', ic: '🔥', at: [175.2, 233.2], col: 0xff9a4a, need: 1.4, verb: '아궁이에 넣기' } };
const GUEST = [[186.2, 231.6], [186.8, 229.2]];
/* 마을 끝 · 북쪽 산길(척후 장과 같은 길) */
const BYE = [190, 191], BYEP = [189.2, 193.4], NPATH = [[185, 190], [184, 178], [178, 162], [164, 140], [154, 120], [147, 100], [141, 60]];
/* 채우기 3: 문간의 발소리 — 봄에 왔던 장사꾼이 마당을 기웃거린다(숨죽이는 장면 · 집 안쪽에서) */
const SPY0 = [203, 247], SPYP = [190.4, 236.4], COVERP = [176.8, 231.2], HUSH = 18;
const NT = 14, ORDER = ['brief', 'talk', 'give', 'erase', 'hide', 'hush', 'bye', 'farewell', 'leave', 'done'];

export default function v3(c) {
  const { S, say, cmd, band, pad, pads, put, ppl, choose, SFX, H, scene, THREE, card, army, ART, fx } = c;
  const st = { ph: 'brief', t: 0, b0: null, t0: null, kangIn: false, tt: 0, gt: 0, et: 0, ht: 0, bt: 0, ft: 0, lt: 0, endT: 0,
    pick: null, given: [], load: null, loadM: null, prev: null, momRun: null, lastP: 0, homeM: {}, lean: false, lateGive: [],
    erased: new Set(), help: [], asked: false, decided: false, books: null, ledger: null, need: {}, did: {}, decT: 0, alone: false,
    troops: [], chT: 0, chDef: null, lightI: -1, waved: false, handed: false, done: false };
  const P = {}, $ = (id) => document.getElementById(id), has = (n) => n && ART[n], NP = c.path(NPATH);
  const after = (p) => ORDER.indexOf(st.ph) > ORDER.indexOf(p);
  const nearest = (list) => { let b = null, bd = 1e9; for (const q of list) { const d = dist(S.px, S.pz, q[0], q[1]); if (d < bd) { bd = d; b = q; } } return b; };
  const helpOnce = (k, why, cost = 1) => { if (st.help.includes(k)) return; st.help.push(k); if (cost) band('village', -cost, why); };
  const fmt = (r) => (r % 1 ? `${Math.floor(r)}됫박 반` : `${r}됫박`);
  const ch = {
    id: 'v3', title: '남는 쪽', when: '1920년 가을 · 서리 내린 아침', place: '봉오동 상촌', len: LEN, region: [150, 180, 222, 272], miniR: [140, 168, 228, 284], zones: ['sang', 'jang', 'north'], yaw: 0,
    goal: '부대가 떠난다 — 우리 집에서 보탤 것을 내주고, 흔적을 함께 지우고, 숨길 것을 숨기고, 마을 끝에서 배웅한다', idle: '서리가 녹아 간다',
    get st() { return st; }, GIFTS, SPOTS, HIDE, MOMP, MEET, BYE, BYEP, P, COVERP, SPYP,
    start() {
      st.b0 = { ...S.band }; st.t0 = { ...S.tags };
      S.px = DOOR[0] + 2.4; S.pz = DOOR[1] + 5.2; S.pdir2 = Math.PI;
      ch.light(0); ch.dressAutumn(); ch.dressHome(); ch.dressSpots();
      /* 우리 집 */
      P.mom = ppl.cast('vilw', DOOR[0], DOOR[1], Math.PI / 2, { name: '어머니', role: '우리 집', shirt: 0xf0e6d0, speed: 3.4 }); P.mom.quiet = true; P.mom.look = 'me';
      P.sib = ppl.cast('kid', 186, 246, Math.PI, { name: '복남이', role: '내 동생(일곱 살)', small: 0.62, speed: 5.4 }); P.sib.quiet = true; P.sib.tx = S.px + 1.4; P.sib.tz = S.pz + 1.2;
      /* 학교 마당 — 부대와 마을 사람들 */
      P.hong = ppl.cast('hong', HONG[0], HONG[1], 0); P.hong.quiet = true;
      P.kang = ppl.cast('kang', 176, 306, Math.PI, { speed: 5.2 }); P.kang.quiet = true; P.kang.tx = HONG[0] - 2.4; P.kang.tz = HONG[1] + 1.6;
      P.sot = ppl.cast('sot', GIFTS.rice.at[0], GIFTS.rice.at[1] - 1.2, -Math.PI / 2); P.sot.quiet = true; P.sot.look = 'me';
      P.dok = ppl.cast('dok', GIFTS.shoes.at[0], GIFTS.shoes.at[1] - 1.2, Math.PI); P.dok.quiet = true; P.dok.look = 'me';
      P.mak = ppl.cast('mak', GIFTS.coat.at[0], GIFTS.coat.at[1] - 1.2, Math.PI, { name: '막둥이', role: '부대에서 제일 어린 병사' }); P.mak.quiet = true; P.mak.look = 'me';
      P.gu = ppl.cast('gu', 177.4, 260.4, Math.PI / 2); P.gu.quiet = true;
      P.bok = ppl.cast('bok', 176.2, 263.2, Math.PI / 2); P.bok.quiet = true;
      P.bong = ppl.cast('bong', 178.2, 265, Math.PI / 2, { speed: 3.6 }); P.bong.quiet = true;
      P.teach = ppl.cast('teach', 192.5, 250, -Math.PI / 2); P.teach.quiet = true;
      P.kim = ppl.cast('kim', BYE[0] - 7, BYE[1] + 3.5, Math.PI); P.kim.quiet = true; P.kim.look = 'me';
      P.kid1 = ppl.cast('kid', BYE[0] + 3.2, BYE[1] + 2.4, Math.PI * 1.2); P.kid2 = ppl.cast('kid', BYE[0] + 5, BYE[1] - 0.6, -Math.PI / 2); P.kid1.quiet = P.kid2.quiet = true;
      for (let i = 0; i < NT; i++) { const u = army.iaS[i % 3].add({ x: 175 + (i % 7) * 2.2, z: 249.5 + Math.floor(i / 7) * 3, ry: 0 }); st.troops.push({ u, tx: u.x, tz: u.z, sp: 2.6 + (i % 3) * 0.2 }); }
      /* 고리 */
      pad('meet', MEET[0], MEET[1], 0xffcf4d, 2.2); pad('mom', MOMP[0], MOMP[1], 0xffcf4d, 1.9);
      for (const k of GK) pad('g' + k, GIFTS[k].at[0], GIFTS[k].at[1], 0x8ad08a, 2.0);
      for (const s of SPOTS) pad('e' + s.id, s.x, s.z, 0xff7a5a, 2.4);
      for (const k of Object.keys(HIDE)) pad('h' + k, HIDE[k].at[0], HIDE[k].at[1], HIDE[k].col, 1.8);
      pad('bye', BYEP[0], BYEP[1], 0xffcf4d, 2.2);
      c.later(0.6, () => ppl.talk(P.sib, '형! 형! 강 포수 아저씨가 학교 쪽으로 막 뛰어갔어!', 3.6));
      c.later(4.2, () => { ppl.talk(P.mom, '무슨 일인지 가 보자. 나도 곧 가마.', 3); say('서리 내린 아침 — 학교 마당(노란 고리)의 마을 사람들 틈으로', null, 3.6); });
    },
    /* 가을 아침 빛: k 0(서리 · 해가 낮다) → 1(해가 조금 오른 아침) — 척후 장과 같은 빛 */
    light(k) { const m = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), k).getHex();
      c.setLight({ sun: [m(0xffd8b0, 0xfff0d8), 1.75 + k * 0.6], hemi: [m(0xcfdcf0, 0xeef0f2), 1.05 + k * 0.2, m(0x5a5040, 0x7a6a44)], fog: [m(0xd4dce4, 0xe6e2d8), 110 + k * 50, 520 + k * 120], sky: [m(0x6c98cc, 0x6aa0d8), m(0xe2e6ea, 0xf0e6d2), m(0xffd8a8, 0xfff0cc), [0.78, 0.16 + k * 0.2, 0.32], 0.55], clouds: [m(0xf4eee6, 0xffffff), 0.65], exp: 1.02 + k * 0.05 });
      ch.sunOff = [72, 30 + k * 30, 34]; },
    /* 가을: 노랗고 붉은 나무 · 마른 풀 · 서리 */
    dressAutumn() { const hs = c.VILLAGES.sang, near = (x, z, r) => hs.some((h) => dist(x, z, h[0], h[1]) < r);
      const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
      const keep = [...SPOTS.map((s) => [s.x, s.z]), ...Object.values(HIDE).map((h) => h.at), ...GK.map((k) => GIFTS[k].at), DOOR, BYE, MEET, GUEST[0]];
      const free = (x, z, r) => !near(x, z, r) && dist(x, z, 186, 242) > 12 && !(x > 164 && x < 204 && z > 244 && z < 270) && !keep.some((p) => dist(x, z, p[0], p[1]) < 7) && Math.abs(c.mainD(x, z)[0]) > 4 && !NPATH.some((p, i) => i < 4 && dist(x, z, p[0], p[1]) < 7);
      const TR = [{ n: c.firstArt('cs_birch', 'bo_birch'), t: { leaf: 0xe0b23a }, L: [] }, { n: c.firstArt('tree_a', 'bo_oak'), t: { leaf: 0xc8582a }, L: [] }, { n: c.firstArt('cs_larch', 'bo_larch'), t: { leaf: 0xd6a03c }, L: [] }, { n: c.firstArt('tree_b', 'cs_birch'), t: { leaf: 0xb8442a }, L: [] }];
      let k = 0; for (let i = 0; i < 900 && k < 46; i++) { const a = hash(i) * 6.283, r = 34 + hash(i + 50) * 34, x = 184 + Math.cos(a) * r * 0.9, z = 222 + Math.sin(a) * r * 1.15; if (!free(x, z, 10) || c.slopeAt(x, z) > 0.9) continue; TR[k % 4].L.push([x, H(x, z) - 0.2, z, 0.85 + hash(i + 9) * 0.4, hash(i + 3) * 6]); k++; }
      for (const [x, z] of [[178, 166], [172, 152], [158, 132], [150, 112], [190, 172], [168, 146]]) TR[(x + z) % 4].L.push([x + 5, H(x + 5, z) - 0.2, z, 1, x]);
      for (const q of TR) if (has(q.n) && q.L.length) c.artInst(scene, q.n, q.L, q.t);
      const gr = c.firstArt('cs_grass_dry', 'grass_a'), bu = c.firstArt('cs_bush_dry', 'bush'), G = [], B = [];
      for (let i = 0; i < 400 && G.length < 90; i++) { const x = 150 + hash(i + 700) * 72, z = 166 + hash(i + 900) * 112; if (!free(x, z, 6) || c.slopeAt(x, z) > 1.1) continue; if (G.length % 4 === 3 && B.length < 22) B.push([x, H(x, z), z, 0.8 + hash(i) * 0.5, hash(i + 1) * 6]); else G.push([x, H(x, z), z, 0.8 + hash(i) * 0.6, hash(i + 2) * 6]); }
      if (has(gr)) c.artInst(scene, gr, G, { leaf: 0xc8a250 }); if (has(bu) && B.length) c.artInst(scene, bu, B, { leaf: 0xb06a32 });
      const tex = canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 8, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(0.7, 'rgba(240,246,255,.5)'); r.addColorStop(1, 'rgba(240,246,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(0,0,0,${0.2 + Math.random() * 0.5})`; g.fillRect(Math.random() * 128, Math.random() * 128, 2 + Math.random() * 5, 2 + Math.random() * 5); } });
      st.frost = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.62, color: 0xf2f6ff, polygonOffset: true, polygonOffsetFactor: -2 });
      for (let i = 0, n = 0; i < 300 && n < 44; i++) { const x = 150 + hash(i + 1300) * 70, z = 168 + hash(i + 1500) * 108; if (near(x, z, 5) || c.slopeAt(x, z) > 0.16) continue; const r = 3 + hash(i + 1700) * 4, m = new THREE.Mesh(new THREE.CircleGeometry(r, 18), st.frost); m.rotation.x = -Math.PI / 2; m.rotation.z = hash(i) * 6; m.position.set(x, H(x, z) + 0.06, z); m.renderOrder = 1; scene.add(m); n++; } },
    /* 우리 집: 장독대 · 바깥 아궁이 · 헛간 · 내줄 것 셋(마루 끝에) */
    dressHome() { const F = c.firstArt, put1 = (n, x, z, ry, s) => (has(n) ? c.putArt(n, x, z, ry, s) : null);
      put1(F('bo_jars', 'jangdok'), HIDE.jar.at[0] - 1.2, HIDE.jar.at[1] + 1.2, 0.6, 0.95);
      put1(F('gamasot', 'cs_tripod_pot'), HIDE.stove.at[0] - 0.9, HIDE.stove.at[1] + 0.9, 0.3, 0.9); put1(F('bo_firewood', 'firewood'), HIDE.stove.at[0] - 2.6, HIDE.stove.at[1] + 0.4, 1.2, 0.8);
      put1(F('bo_shed', 'cs_loghouse'), SPOTS[2].x - 4.4, SPOTS[2].z - 1.2, Math.PI / 2, 0.85);
      GK.forEach((k, i) => { st.homeM[k] = ch.bundleAt(k, MOMP[0] + 1.6, MOMP[1] - 1.4 + i * 1.1, 1.05); }); },
    /* 한 짐 모양: 쌀자루 · 짚신 꾸러미 · 솜옷 보따리 */
    bundle(k) { const g = new THREE.Group();
      if (k === 'shoes') { const sm = model('y_shoes_bundle'); if (sm) { g.add(sm); return g; } const mat = new THREE.MeshStandardMaterial({ color: 0xd2b062, roughness: 1 }), rope = new THREE.MeshStandardMaterial({ color: 0x8a6a3a, roughness: 1 });
        for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 6), mat); s.scale.set(0.62, 0.34, 1.25); s.position.set(-0.36 + i * 0.18, 0.12 + (i % 2) * 0.1, (i % 2) * 0.08); s.rotation.z = 0.35 - i * 0.18; g.add(s); }
        const r = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 6), rope); r.rotation.z = Math.PI / 2; r.position.y = 0.2; g.add(r); return g; }
      const n = k === 'rice' ? c.firstArt('ga_sack', 'sack') : c.firstArt('y_coat_bundle', 'cs_quilt', 'cs_bedroll', 'bundle');
      if (has(n)) { const m = c.art(n, n === 'y_coat_bundle' ? { cloth: 0xd9d0bc } : {}); if (k === 'coat') m.scale.setScalar(0.8); g.add(m); }
      else { const m = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.42, 0.45), new THREE.MeshStandardMaterial({ color: GIFTS[k].col, roughness: 0.9 })); m.position.y = 0.21; g.add(m); }
      return g; },
    bundleAt(k, x, z, s = 1.2) { const m = ch.bundle(k); m.scale.multiplyScalar(s); m.position.set(x, H(x, z), z); m.rotation.y = x * 0.7; scene.add(m); return m; },
    /* 흔적 넷의 모습 */
    dressSpots() { const flat = (x, z, w, h, tex, op = 0.9) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: op, polygonOffset: true, polygonOffsetFactor: -3 })); m.rotation.x = -Math.PI / 2; m.position.set(x, H(x, z) + 0.08, z); m.renderOrder = 2; scene.add(m); return m; };
      const V = {};
      const fp = canvasTex(256, 160, (g) => { g.fillStyle = 'rgba(70,52,34,.55)'; for (let r = 0; r < 4; r++) for (let i = 0; i < 18; i++) { const x = 10 + i * 13.5 + (r % 2) * 5, y = 22 + r * 36 + (i % 2) * 8; g.beginPath(); g.ellipse(x, y, 3.2, 6, 0.1, 0, 6.28); g.fill(); } g.strokeStyle = 'rgba(90,66,40,.35)'; g.lineWidth = 3; for (let r = 0; r < 4; r++) { g.beginPath(); g.moveTo(4, 26 + r * 36); g.lineTo(252, 26 + r * 36); g.stroke(); } });
      V.drill = { a: [flat(SPOTS[0].x, SPOTS[0].z, 11, 6.5, fp, 0.95)] };
      const s1 = SPOTS[1], fire = c.firstArt('cs_fire', 'bonfire'), cold = c.firstArt('cs_fire_cold', 'firewood'), pot = c.firstArt('cs_tripod_pot', 'gamasot');
      V.fire = { a: [has(fire) ? c.putArt(fire, s1.x, s1.z, 0, 1) : null, has(pot) ? c.putArt(pot, s1.x + 0.1, s1.z, 0.4, 1) : null].filter(Boolean), cold: has(cold) ? c.putArt(cold, s1.x, s1.z, 0, 1) : null };
      if (V.fire.cold) V.fire.cold.visible = false;
      const glowT = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,200,120,1)'); r.addColorStop(0.5, 'rgba(255,140,60,.45)'); r.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
      V.fire.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); V.fire.glow.position.set(s1.x, H(s1.x, s1.z) + 0.7, s1.z); V.fire.glow.scale.set(3, 3, 1); scene.add(V.fire.glow);
      const mound = model('y_mound_fire') || new THREE.Mesh(new THREE.SphereGeometry(1.3, 14, 8), new THREE.MeshStandardMaterial({ color: 0x7a5c3c, roughness: 1 })); mound.scale.set(1, 0.001, 1); mound.visible = false; mound.position.set(s1.x, H(s1.x, s1.z), s1.z); scene.add(mound); V.fire.mound = mound;   /* 덮기 전에는 안 보인다(납작한 흙 판이 비탈에 반쯤 비치던 것) */
      /* 헛간 짚자리: 눌린 짚 바닥 · 침낭 셋 → 걷으면 쇠죽 짚더미가 커진다 */
      const s2 = SPOTS[2], sw = canvasTex(160, 128, (g) => { g.fillStyle = 'rgba(214,180,96,.85)'; g.fillRect(8, 8, 144, 112); g.strokeStyle = 'rgba(160,124,52,.8)'; g.lineWidth = 2; for (let i = 0; i < 160; i++) { const x = 8 + Math.random() * 144, y = 8 + Math.random() * 112, a = Math.random() * 0.6 - 0.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); g.stroke(); } g.fillStyle = 'rgba(120,90,40,.35)'; for (let r = 0; r < 3; r++) g.fillRect(18 + r * 44, 20, 30, 88); });
      const roll = c.firstArt('cs_bedroll', 'cs_quilt'), rolls = []; for (let i = 0; i < 3; i++) { const m = has(roll) ? c.putArt(roll, s2.x - 1.6 + i * 1.6, s2.z + 0.3, Math.PI / 2, 0.9) : null; if (m) rolls.push(m); }
      const stk = c.firstArt('straw_stack', 'cs_haystack'), stack = has(stk) ? c.putArt(stk, s2.x + 3.6, s2.z - 2.2, 0.4, 0.7) : null;
      V.straw = { a: [flat(s2.x, s2.z, 5.6, 4.2, sw, 0.95)], rolls, stack, s0: stack ? stack.scale.x : 1 };
      /* 빨랫줄: 기둥 둘 · 줄 · 군복 셋 */
      const s3 = SPOTS[3], wood = new THREE.MeshStandardMaterial({ color: 0x6e5636, roughness: 1 }), line = [];
      for (const dx of [-2.6, 2.6]) { const wp = model('y_wash_post'), p = wp || new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.2, 6), wood); p.position.set(s3.x + dx, H(s3.x + dx, s3.z) + (wp ? 0 : 1.1), s3.z); scene.add(p); line.push(p); }
      const wl = model('y_wash_line', {}, { shadow: false }), ln = wl || new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 5.2, 4), new THREE.MeshStandardMaterial({ color: 0xc8b890 })); if (!wl) ln.rotation.z = Math.PI / 2; ln.position.set(s3.x, H(s3.x, s3.z) + 2.05, s3.z); scene.add(ln);
      const cl = []; for (let i = 0; i < 3; i++) { const wc = modelOwn('y_wash_cloth', { cloth: [0x7a6a4c, 0x6e6248, 0x857256][i] }, { shadow: false }), m = wc || new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.05), new THREE.MeshStandardMaterial({ color: [0x7a6a4c, 0x6e6248, 0x857256][i], roughness: 1, side: THREE.DoubleSide, transparent: true })); if (wc) { wc.material.transparent = true; wc.receiveShadow = false; } m.position.set(s3.x - 1.5 + i * 1.5, H(s3.x, s3.z) + 1.5, s3.z); m.rotation.y = 0.05 * i; scene.add(m); cl.push(m); }
      V.wash = { cl };
      st.V = V; },
    /* 채우기 3: 마감 셋(짐 · 흔적 · 문간의 발소리 — 마지막 것은 거꾸로, 가만히 버틴다) */
    clock() { if (st.ph === 'give' && st.pick) return { id: 'v3give', what: '부대가 짐을 다 꾸리기까지', left: GT - st.gt, total: GT, loss: '못 나른 것은 집에 남는다', who: '어머니', hurry: '서두르자 — 다들 짐을 꾸린다' };
      if (st.ph === 'erase') return { id: 'v3erase', what: '부대가 떠나기까지 — 흔적 지우기', left: ET - st.et, total: ET, loss: '못 지운 흔적은 👣 로 남아 겨울에 값을 치른다', who: '덕보', hurry: '우리 집 흔적은 너밖에 몰라 — 어서!' };
      if (st.ph === 'hush' && st.hu && st.hu.on) return { id: 'v3hush', what: '장사꾼이 떠날 때까지 — 숨죽이기', left: HUSH - st.hu.wt, total: HUSH, loss: '들키면 — 빈 쌀독을 들킨다(감자 한 바구니 · 🍚 +3)', who: '어머니', hurry: '거의 갔다 — 조금만' }; return null; },
    threats() { if (st.ph !== 'hush' || !P.spy || st.hu.gone) return null; return [{ name: '낯선 장사꾼', ic: '👁', x: P.spy.x, z: P.spy.z, d: dist(S.px, S.pz, P.spy.x, P.spy.z), sub: st.hu.on ? '마당을 둘러본다' : '문간으로 온다', near: true, mini: '장사꾼' }]; },
    timeK() { if (st.ph === 'give') return clamp(1 - st.gt / GT, 0, 1); if (st.ph === 'erase') return clamp(1 - st.et / ET, 0, 1); return clamp(1 - st.t / LEN, 0, 1); },
    update(dt) {
      st.t += dt;
      /* 짐을 지면 느리다(쌀자루가 제일 무겁다) */
      if (st.prev && st.load) { const dx = S.px - st.prev[0], dz = S.pz - st.prev[1]; if (dx || dz) { const k = GIFTS[st.load].heavy * (S.running ? 0.7 : 1); S.px = st.prev[0] + dx * k; S.pz = st.prev[1] + dz * k; } }
      st.prev = [S.px, S.pz];
      const li = Math.floor(st.t / 4); if (li !== st.lightI) { st.lightI = li; ch.light(clamp(st.t / 300, 0, 1)); }
      if (st.frost) st.frost.opacity = 0.62 * clamp(1 - st.t / 170, 0, 1);
      const tm = $('time').firstChild, lab = { brief: '서리 내린 아침 ', talk: '서리 내린 아침 ', give: '부대가 짐을 꾸린다 ', erase: '떠날 때까지 ', hide: '남는 사람들 ', hush: '문간에 발소리 ', bye: '떠나는 아침 ', farewell: '떠나는 아침 ', leave: '떠나는 아침 ', done: '떠나는 아침 ' }[st.ph]; if (tm && tm.textContent !== lab) tm.textContent = lab;
      const V = st.V; if (V && !st.erased.has('fire')) { st.puffT = (st.puffT || 0) - dt; if (st.puffT <= 0) { st.puffT = 0.45; fx.puff(SPOTS[1].x + (Math.random() - 0.5) * 0.6, H(SPOTS[1].x, SPOTS[1].z) + 1.2, SPOTS[1].z, { size: 1.1, life: 3, vy: 1.3, grow: 2.4, col: 0xd8d4cc, op: 0.42 }); } V.fire.glow.material.opacity = 0.7 + Math.sin(S.t * 9) * 0.15; }
      ch.fade(dt); ch.sib(dt);
      for (const q of st.troops) { const u = q.u; if (st.ph === 'leave' || st.ph === 'done') continue; const d = dist(u.x, u.z, q.tx, q.tz); if (d > 0.25) { const v = Math.min(d, q.sp * dt); u.x += (q.tx - u.x) / d * v; u.z += (q.tz - u.z) / d * v; u.ry = Math.atan2(q.tx - u.x, q.tz - u.z); } else if (q.ry != null) u.ry += (q.ry - u.ry) * Math.min(1, dt * 3); }
      if (st.ph === 'brief') ch.briefStep(dt);
      else if (st.ph === 'talk') { st.tt += dt; if (st.tt > 14) ch.startGive(); }
      else if (st.ph === 'give') ch.giveStep(dt);
      else if (st.ph === 'erase') ch.eraseStep(dt);
      else if (st.ph === 'hide') ch.hideStep(dt);
      else if (st.ph === 'hush') ch.hushStep(dt);
      else if (st.ph === 'bye') ch.byeStep(dt);
      else if (st.ph === 'farewell') { st.ft += dt; ch.waveKids(); if (st.ft > 12.4) ch.leave(); }
      else if (st.ph === 'leave') ch.leaveStep(dt);
      else if (st.ph === 'done') { st.endT += dt; ch.waveKids(); if (st.endT > 3.2) ch.finish(); }
      if (c.choosing()) { st.chT += dt; if (st.chT > 20 && st.chDef) { const f = st.chDef; st.chDef = null; st.chT = 0; c.closeChoice(); f(); } } else st.chT = 0;
      /* 고리 */
      pads.meet.m.visible = st.ph === 'brief';
      pads.mom.m.visible = st.ph === 'give' && !st.load && (!st.pick || ch.nextGift() != null);
      for (const k of GK) pads['g' + k].m.visible = st.ph === 'give' && st.load === k;
      for (const s of SPOTS) pads['e' + s.id].m.visible = st.ph === 'erase' && !st.erased.has(s.id);
      for (const k of Object.keys(HIDE)) pads['h' + k].m.visible = st.ph === 'hide' && st.decided && !st.alone && st.need[k] && !st.did[k];
      pads.bye.m.visible = st.ph === 'bye';
      S.tension = st.ph === 'erase' ? clamp((st.et - ET * 0.6) / (ET * 0.4), 0, 0.5) : 0;
    },
    /* 복남이: 형을 졸졸 따라다닌다 */
    sib() { const p = P.sib; if (st.ph === 'leave' || st.ph === 'done' || st.ph === 'farewell') { p.tx = BYE[0] + 1.6; p.tz = BYE[1] + 3; return; } if (st.sibGo) return;
      const d = dist(p.x, p.z, S.px, S.pz); if (d > 30) { p.x = S.px + 2; p.z = S.pz + 2; } if (d > 2.6) { const a = Math.atan2(p.x - S.px, p.z - S.pz); p.tx = S.px + Math.sin(a) * 1.8; p.tz = S.pz + Math.cos(a) * 1.8; p.speed = d > 8 ? 6 : 4.2; } else { p.tx = p.x; p.tz = p.z; } },
    waveKids() { for (const p of [P.kid1, P.sib, P.bong]) p.pose = Math.sin(S.t * 6 + p.x) > 0 ? 'kneel' : 'stand'; },
    /* 지운 흔적은 눈에 보이게 사라진다 */
    fade(dt) { const V = st.V; if (!V) return; const k = Math.min(1, dt * 1.6);
      if (st.erased.has('drill')) for (const m of V.drill.a) m.material.opacity += (0 - m.material.opacity) * k;
      if (st.erased.has('fire')) { V.fire.glow.material.opacity += (0 - V.fire.glow.material.opacity) * k; V.fire.mound.visible = true; V.fire.mound.scale.y += (0.32 - V.fire.mound.scale.y) * k; }
      if (st.erased.has('straw')) { for (const m of V.straw.a) m.material.opacity += (0 - m.material.opacity) * k; if (V.straw.stack) { const s = V.straw.stack.scale.x + (V.straw.s0 * 1.35 - V.straw.stack.scale.x) * k; V.straw.stack.scale.setScalar(s); } }
      if (st.erased.has('wash')) V.wash.cl.forEach((m, i) => { m.material.opacity += (0 - m.material.opacity) * Math.min(1, dt * (1.2 + i * 0.6)); if (m.material.opacity < 0.03) m.visible = false; });
      /* 함께 지우는 병사: 쓸고 · 흙을 덮는 몸짓 */
      if (st.ph === 'erase') for (const s of SPOTS) if (s.who && !st.erased.has(s.id)) { const p = P[s.who]; if (dist(p.x, p.z, p.tx, p.tz) < 0.5) p.pose = Math.sin(S.t * 3 + p.x) > 0 ? 'bent' : 'stand'; } },
    /* ───── 1. 학교 마당 — 소식 ───── */
    briefStep() { if (!st.kangIn && dist(P.kang.x, P.kang.z, P.kang.tx, P.kang.tz) < 1.2) { st.kangIn = true; ppl.talk(P.kang, '헉, 헉… 큰일이오!', 2.6); }
      if (st.t > 7 && !st.momGo) { st.momGo = true; P.mom.look = null; P.mom.tx = MEET[0] - 1.6; P.mom.tz = MEET[1] + 1.8; }
      if (st.t > 20 && !c.choosing()) { st.sibGo = true; P.sib.tx = MEET[0] + 1; P.sib.tz = MEET[1] + 1; if (!st.sibSaid) { st.sibSaid = true; ppl.talk(P.sib, '형, 빨리! 다들 모였어!', 2.4); } if (st.t > 23) { helpOnce('call', '', 0); ch.talk(); } } },
    talk() { if (st.ph !== 'brief') return; st.ph = 'talk'; st.tt = 0; st.sibGo = false; c.refreshTasks(); const T = S.tags, upN = T.upN, upAll = T.upAll || 12;
      if (!st.kangIn) { P.kang.x = P.kang.tx; P.kang.z = P.kang.tz; st.kangIn = true; }
      S.px = MEET[0]; S.pz = MEET[1]; S.pdir2 = Math.atan2(HONG[0] - MEET[0], HONG[1] - MEET[1]);
      P.mom.x = P.mom.tx = MEET[0] - 1.6; P.mom.z = P.mom.tz = MEET[1] + 1.8; P.sib.x = MEET[0] + 1; P.sib.z = MEET[1] + 1.2; P.hong.look = 'me';
      cmd('강 포수', '큰 군대가 두만강을 건너 간도로 들어온다 하오. 마을마다 뒤진다오!', 4);
      c.later(4.2, () => cmd('홍범도', '우리가 남으면 마을이 다친다. 오늘 숲으로 간다.', 4));
      c.later(8.4, () => ppl.talk(P.gu, upN != null && upN >= upAll - 1 ? '여름밤에도 우리끼리 산에 올랐소. 우리 걱정은 말고 가시오.' : '우리 걱정은 말고 가시오. 보탤 것은 보태리다.', 3.8));
      c.later(10.6, () => ppl.talk(P.mom, '얘야, 집으로 가자. 우리 집에서도 내줄 것이 있다.', 3.4)); },
    cine() { if (st.ph === 'talk') { const tall = innerWidth < innerHeight; return tall ? { pos: [172, H(172, 280) + 12, 280], look: [187, H(187, 258) - 6, 258], fov: 64 } : { pos: [170, H(170, 276) + 9, 276], look: [188, H(188, 256) - 1.5, 256], fov: 46 }; }
      if (st.ph === 'leave' || st.ph === 'done') { const k = clamp(st.lt / 9, 0, 1), tall = innerWidth < innerHeight; return { pos: [BYE[0] + 3.5 - k * 1.5, H(BYE[0], BYE[1] + 9) + 4.2 + k * 3, BYE[1] + 9.5 - k * 1.5], look: tall ? [182 - k * 4, H(182, 176) + 1.5, 176 - k * 12] : [180 - k * 6, H(180, 168) + 3, 168 - k * 12], fov: tall ? 58 : 48 }; }
      return null; },
    /* ───── 2. 무엇을 내줄까 ───── */
    startGive() { if (st.ph !== 'talk') return; st.ph = 'give'; st.gt = 0; st.lastP = 0; SFX.page(); P.hong.look = null;
      P.mom.tx = DOOR[0]; P.mom.tz = DOOR[1]; P.mom.speed = 3.6; P.mom.look = 'me';
      P.gu.tx = 177; P.gu.tz = 262; P.bok.tx = 175.6; P.bok.tz = 264.4;
      card('무엇을 내줄까', '쌀 · 짚신 · 솜옷 — 우리 집에서 부대에 보탤 것', 3.6, '🧺 남는 쪽');
      say('우리 집 문간(노란 고리) — 어머니와 무엇을 내줄지 정하자', null, 4.4); c.refreshTasks(); },
    nextGift() { if (!st.pick) return null; return st.pick.find((k) => !st.given.includes(k) && st.load !== k && !(st.momRun && st.momRun.k === k)) || null; },
    askMom(byMom) { if (st.pick || c.choosing()) return; st.lastP = st.gt; ppl.talk(P.mom, '쌀독 반은 우리 겨울 몫이다만… 무엇을 내줄까?', 3.4);
      const set = (keys, how) => { st.chDef = null; st.pick = keys; st.lastP = st.gt; for (const k of GK) if (!keys.includes(k) && st.homeM[k]) st.homeM[k].position.x -= 0.6;
        const left = GK.filter((k) => !keys.includes(k)).map((k) => GIFTS[k].short);
        ppl.talk(P.mom, how || (keys.length === 3 ? '그래, 셋 다 내자. 우리 겨울은 감자로 나면 된다.' : `${keys.map((k) => GIFTS[k].short).join('과 ')}을 내자. ${left.join('')}은 우리 겨울 몫이다.`), 3.8);
        say(`${keys.map((k) => GIFTS[k].ic + ' ' + GIFTS[k].short).join(' · ')} — 한 짐씩 받아 학교 마당의 ${keys.map((k) => GIFTS[k].toName).join(' · ')}에게`, null, 4.2); c.refreshTasks(); };
      st.chDef = () => { helpOnce('momPick', '', 0); set(['rice', 'shoes'], '얘가 대답이 없구나. 쌀과 짚신을 내자.'); };
      if (byMom) { st.chDef(); return; }
      choose('어머니 — 「무엇을 내줄까?」', [
        { ic: '🍚', t: '쌀과 짚신', s: '솜옷은 우리 겨울 몫으로', gain: '🍚 배고픔 −10 · 👥 부대 +3', loss: '👣 흔적 +2 — 빈 쌀독도 흔적 · 숲의 밤이 춥다', fn: () => set(['rice', 'shoes']) },
        { ic: '🧥', t: '쌀과 솜옷', s: '짚신은 마을 사람 몫으로', gain: '🍚 배고픔 −10 · 숲의 추운 밤을 견딘다', loss: '👣 흔적 +2 · 닳은 신으로 걷는다', fn: () => set(['rice', 'coat']) },
        { ic: '👡', t: '짚신과 솜옷', s: '쌀은 복남이 겨울 끼니로', gain: '👥 부대 +3 · 숲의 추운 밤을 견딘다', loss: '숲에서 배가 고프다', fn: () => set(['shoes', 'coat']) },
        { ic: '🧺', t: '셋 다 내준다', s: '우리 겨울은 감자로 난다', gain: '셋 다 · 🏘 마을 +2', loss: '세 번 날라야 한다 · 👣 흔적 +2 · 우리 겨울이 빠듯하다', fn: () => set(['rice', 'shoes', 'coat']) }], '내준 것은 부대를 살리고, 남긴 것은 우리 겨울을 난다'); },
    take(k) { if (st.load || !k) return; st.load = k; st.lastP = st.gt; const hm = st.homeM[k]; if (hm) hm.visible = false; const m = ch.bundle(k); m.position.set(0, 1.0, -0.5); m.scale.multiplyScalar(0.8); c.me.add(m); st.loadM = m; SFX.rustle();
      ppl.talk(P.mom, { rice: '무겁다, 쉬엄쉬엄 가거라.', shoes: '겨우내 삼은 짚신이다. 다섯 켤레.', coat: '아버지 솜옷이랑 네 솜옷이다.' }[k], 2.6);
      say(`${GIFTS[k].ic} ${GIFTS[k].name} — 학교 마당의 ${GIFTS[k].toName}에게(초록 고리)${k === 'rice' ? ' · 무거워서 느리다' : ''}`, null, 3.2); c.refreshTasks(); },
    give(k, by) { if (st.given.includes(k)) return; st.given.push(k); st.lastP = st.gt; const G = GIFTS[k], p = P[G.to];
      if (!by) { if (st.loadM) c.me.remove(st.loadM); st.loadM = null; st.load = null; }
      ch.bundleAt(k, G.at[0] + 0.9, G.at[1] - 0.6, 1.1); SFX.good(); ppl.talk(p, G.thanks, 3.6);
      if (k === 'rice') { band('hunger', -10, '우리 집 쌀 한 자루 — 숲에서 먹을 끼니'); band('trace', 2, '쌀독이 비었다 — 누구에게 주었냐고 물으면'); }
      if (k === 'shoes') band('troop', 3, '짚신 다섯 켤레 — 먼 숲길에 발이 성하다');
      if (k === 'coat') say('솜옷 두 벌 — 숲의 추운 밤에 입는다', null, 2.4);
      if (st.pick.length === 3 && st.given.length === 3) { st.lean = true; band('village', 2, '우리 집이 아낌없이 내주었다'); }
      if (!by) say(`${G.toName}에게 ${G.short}을 건넸다 (${st.given.length}/${st.pick.length})`, null, 2.2);
      c.refreshTasks(); if (st.given.length >= st.pick.length) c.later(1.6, () => ch.finishGive(false)); },
    giveStep(dt) { st.gt += dt;
      /* 가만히: 어머니가 혼자 정하고(마을 −1), 한참 안 나르면 어머니가 대신 나른다(마을 −1) */
      if (!st.pick && st.gt > 26 && !c.choosing()) { helpOnce('momAlone', '어머니가 혼자 정했다'); ch.askMom(true); }
      if (st.pick && !st.momRun && !st.load && st.gt - st.lastP > 24) { const k = ch.nextGift(); if (k) { st.momRun = { k }; helpOnce('mom' + k, '어머니가 대신 날랐다'); if (st.homeM[k]) st.homeM[k].visible = false; const m = ch.bundle(k); m.position.set(0, 1.0, -0.5); m.scale.multiplyScalar(0.8); P.mom.m.add(m); st.momRun.m = m; P.mom.look = null; P.mom.speed = 3.4; ppl.talk(P.mom, '얘는 어딜 가고… 내가 갖다 주마.', 2.8); } }
      if (st.momRun) { const r = st.momRun, G = GIFTS[r.k]; if (!r.back) { P.mom.tx = G.at[0] - 1.2; P.mom.tz = G.at[1] + 1; if (dist(P.mom.x, P.mom.z, P.mom.tx, P.mom.tz) < 0.8) { P.mom.m.remove(r.m); r.back = true; st.lastP = st.gt; ch.give(r.k, 'mom'); } } else { P.mom.tx = DOOR[0]; P.mom.tz = DOOR[1]; if (dist(P.mom.x, P.mom.z, DOOR[0], DOOR[1]) < 0.8) { st.momRun = null; P.mom.look = 'me'; st.lastP = st.gt; } } }
      if (st.gt > GT - 15 && st.load) say('서두르자 — 부대가 짐을 다 꾸려 간다!', 'hurryG', 2.4);
      if (st.gt > GT && !c.choosing()) ch.finishGive(true); },
    finishGive(late) { if (st.ph !== 'give') return; if (!st.pick) st.pick = ['rice', 'shoes'];
      if (st.load) { st.lateGive.push(st.load); if (st.loadM) c.me.remove(st.loadM); st.loadM = null; const hm = st.homeM[st.load]; if (hm) hm.visible = true; st.load = null; }
      if (st.momRun && !st.momRun.back) { P.mom.m.remove(st.momRun.m); ch.give(st.momRun.k, 'mom'); }
      st.momRun = null;
      const miss = st.pick.filter((k) => !st.given.includes(k));
      card(late && miss.length ? '부대가 짐을 다 꾸렸다' : '내준 것', `${st.given.map((k) => GIFTS[k].ic + ' ' + GIFTS[k].short).join(' · ') || '없음'}${miss.length ? ` — ${miss.map((k) => GIFTS[k].short).join(' · ')}은 못 다 날랐다` : ''}`, 3.6, '🧺 우리 집에서');
      ch.startErase(); },
    /* ───── 3. 흔적 지우기 — 병사들과 함께 ───── */
    startErase() { st.ph = 'erase'; st.et = 0; SFX.drum(0.4);
      st.troops.forEach((q, i) => { const row = Math.floor(i / 2), side = i % 2 ? 0.8 : -0.8, s = 3 + row * 1.9, [x, z, ry] = NP.at(s); q.tx = x + Math.cos(ry) * side; q.tz = z - Math.sin(ry) * side; q.ry = ry; q.s0 = s; q.side = side; });
      const [hx, hz] = NP.at(19); P.hong.tx = hx; P.hong.tz = hz; P.hong.speed = 2.8; P.kang.tx = hx + 1.4; P.kang.tz = hz + 1.2;
      P.dok.tx = SPOTS[0].x + 1.6; P.dok.tz = SPOTS[0].z + 0.8; P.dok.look = null; P.sot.tx = SPOTS[1].x - 1.8; P.sot.tz = SPOTS[1].z + 1.2; P.sot.look = null; P.mak.tx = 182; P.mak.tz = 194; P.mak.speed = 2.6; P.mak.look = null;
      P.gu.tx = 169.5; P.gu.tz = 203.5; P.gu.speed = 2.2; P.teach.tx = 170.4; P.teach.tz = 206; P.teach.speed = 2.4;
      P.bok.tx = BYE[0] + 2.4; P.bok.tz = BYE[1] + 1.4; P.bok.speed = 2.4; P.bong.tx = BYE[0]; P.bong.tz = BYE[1] + 0.6; P.mom.tx = DOOR[0]; P.mom.tz = DOOR[1];
      c.later(1.2, () => cmd('홍범도', '우리가 있던 자리를 지우게. 남는 사람들을 위해서.', 3.4));
      c.later(4.8, () => say('빨간 고리 넷 — 마당 발자국 · 큰 솥 자리는 병사들과 함께, 헛간 짚자리 · 빨랫줄 군복은 우리 집에서. 고리에 가만히', null, 5));
      ch.gapUi(); c.refreshTasks(); },
    gapUi() { const g = $('gap'); if (innerWidth < 600) { g.style.bottom = 'auto'; g.style.top = '186px'; g.querySelector('.fl').style.display = 'none'; } g.style.setProperty('--a', '0%'); g.style.setProperty('--b', '76%'); g.style.setProperty('--ic', "'🚶'"); g.querySelector('.z0').textContent = '지금'; g.querySelector('.z1').textContent = ''; g.querySelector('.z2').textContent = '떠난다'; g.querySelector('.fl').textContent = ''; },
    spotAt() { for (const s of SPOTS) if (!st.erased.has(s.id) && dist(S.px, S.pz, s.x, s.z) < 2.4) return s; return null; },
    erase(s, who) { if (st.erased.has(s.id) || st.ph !== 'erase') return; st.erased.add(s.id); SFX.rustle(); band('trace', -4, `${s.name}을(를) 지웠다`);
      for (let i = 0; i < 5; i++) fx.puff(s.x + (Math.random() - 0.5) * 3, H(s.x, s.z) + 0.4, s.z + (Math.random() - 0.5) * 3, { size: 1.4, life: 1.6, vy: 0.5, grow: 2, col: 0xb89a70, op: 0.55 });
      const V = st.V; if (s.id === 'fire') { for (const m of V.fire.a) m.visible = false; if (V.fire.cold) V.fire.cold.visible = true; }
      if (s.id === 'straw') for (const m of V.straw.rolls) m.visible = false;
      if (s.who) { const p = P[s.who]; p.pose = 'stand'; ppl.talk(p, who ? (s.id === 'drill' ? '마당은 내가 다 쓸었다!' : '불씨는 내가 묻었네.') : (s.id === 'drill' ? '둘이 쓰니 금방이구나!' : '흙은 네가 잘 덮는구나.'), 2.4); c.later(2.6, () => { p.tx = NP.at(s.id === 'drill' ? 1 : 0.2)[0] + 1.2; p.tz = NP.at(1)[1] + 2; p.speed = 3; }); }
      say(`${who ? who + '가 ' : ''}${s.done} (${st.erased.size}/${SPOTS.length})`, null, 2.6); c.refreshTasks();
      if (st.erased.size >= SPOTS.length) ch.finishErase(); },
    eraseStep(dt) { st.et += dt;
      /* 병사들은 제 흔적을 지운다 — 우리 집 흔적은 마을 사람만 안다 */
      if (st.et > 26 && !st.erased.has('drill')) ch.erase(SPOTS[0], '덕보');
      if (st.et > 40 && !st.erased.has('fire')) ch.erase(SPOTS[1], '솥단지');
      if (st.ph !== 'erase') return;
      const g = $('gap'), k = clamp(st.et / ET, 0, 1), left = Math.max(0, Math.ceil(ET - st.et)); g.style.display = 'block'; g.querySelector('.mk').style.left = k * 100 + '%'; g.querySelector('.fire').style.width = (1 - k) * 100 + '%'; g.className = 'gauge ' + (left <= 15 ? 'near' : 'ok');
      const lt = `부대가 떠나기까지 ${left}초`, fl = `👣 지운 흔적 ${st.erased.size}/${SPOTS.length} — 못 지운 곳마다 흔적 +6`; if (g.querySelector('.lt').textContent !== lt) g.querySelector('.lt').textContent = lt; if (g.querySelector('.fl').textContent !== fl) g.querySelector('.fl').textContent = fl;
      if (left <= 15) say('부대가 곧 떠난다 — 가까운 흔적부터!', 'hurryE', 2.6);
      if (st.et > ET) ch.finishErase(); },
    finishErase() { if (st.ph !== 'erase') return; const left = SPOTS.filter((s) => !st.erased.has(s.id));
      if (left.length) band('trace', left.length * 6, `못 지운 흔적 ${left.length}곳 — ${left.map((s) => s.name).join(' · ')}`);
      S.tags.erased = st.erased.size; S.tags.eraseAll = SPOTS.length; $('gap').style.display = 'none';
      c.clockEnd('v3erase', !left.length, { k: clamp(1 - st.et / ET, 0, 1), who: '덕보', line: '다 지웠다! 이제 그냥 가을 마을이다', lost: `못 지운 흔적 — ${left.map((s) => s.name).join(' · ')} (👣 +${left.length * 6})`, road: '겨울에 우리 마을이 먼저 위험해진다' });
      for (const s of SPOTS) if (s.who) { const p = P[s.who]; p.pose = 'stand'; const [x, z] = NP.at(s.id === 'drill' ? 0.5 : 1.5); p.tx = x + 1.4; p.tz = z + 1.6; p.speed = 3; }
      if (left.length) card('부대가 떠날 채비를 마쳤다', `못 지운 것 — ${left.map((s) => s.ic + ' ' + s.name).join(' · ')}`, 3.8, '👣 흔적'); else card('흔적을 다 지웠다', '군인이 머문 표시가 없다 — 그냥 가을 마을이다', 3.6, '👣 흔적');
      ch.startHide(); },
    /* ───── 4. 남는 사람들 — 숨길까, 태울까 ───── */
    startHide() { st.ph = 'hide'; st.ht = 0;
      P.gu.tx = GUEST[0][0]; P.gu.tz = GUEST[0][1]; P.gu.speed = 3; P.gu.look = 'me'; P.teach.tx = GUEST[1][0]; P.teach.tz = GUEST[1][1]; P.teach.speed = 3.2; P.teach.look = 'me';
      if (!st.bookM) { st.bookM = ch.bundle('coat'); st.bookM.scale.setScalar(0.5); st.bookM.position.set(0.3, 0.9, 0.3); P.teach.m.add(st.bookM); }
      c.later(1.2, () => say('구장과 박 선생이 책 보따리를 들고 우리 집으로 온다 — 숨을 곳은 마을 사람이 제일 잘 안다', null, 4.4)); c.refreshTasks(); },
    ask() { if (st.asked) return; st.asked = true; st.ht = Math.min(st.ht, 30); ppl.talk(P.teach, '아이들 우리말 책은 어디에 두면 좋겠니? 네가 이 마을 숨을 곳을 제일 잘 알지.', 3.6);
      ch.ask2('박 선생 — 「아이들 우리말 책은 어디에 둘까?」', [
        { ic: '🪵', t: '우리 집 마루 밑', s: '가깝다 · 봄이면 꺼내 가르친다', gain: '🏘 마을 +4 · 학교가 이어진다', loss: '👣 흔적 +1 — 마루 밑은 뒤지면 나온다', fn: () => { st.books = 'floor'; ch.ledgerAsk(); } },
        { ic: '🏺', t: '장독 속에 묻는다', s: '빈 장독에 넣어 깊이', gain: '🏘 마을 +4 · 찾아내기 어렵다', loss: '묻는 데 손이 더 간다', fn: () => { st.books = 'jar'; ch.ledgerAsk(); } },
        { ic: '🔥', t: '아궁이에 태운다', s: '찾아낼 것이 하나도 없다', gain: '👣 흔적 −1', loss: '🏘 마을 −2 · 아이들이 책을 잃는다', fn: () => { st.books = 'stove'; ch.ledgerAsk(); } }], '숨기면 아이들 공부가 이어지고, 태우면 아무것도 남지 않는다', () => { st.books = 'floor'; helpOnce('teach', '', 0); ch.ledgerAsk(); }); },
    ledgerAsk() { const T = S.tags, v1 = T.v1; ppl.talk(P.gu, '봄에 쌀 낸 집 이름을 적은 명단은?', 3);
      const sub = v1 && typeof v1.rice === 'number' ? `봄에 네가 집집이 돌며 쌀 ${fmt(v1.rice)}을 받았지 — 낸 집 ${v1.gave || 0}곳의 이름이 적혀 있다` : '봄에 집집이 쌀 한 됫박씩 낸 그 명단이다';
      ch.ask2('구장 — 「쌀 낸 집 명단은 어찌할꼬?」', [
        { ic: '🔥', t: '아궁이에 태운다', s: '누가 도왔는지 아무도 모르게', gain: '🏘 마을 +3 · 👣 흔적 −2', loss: '봄의 기록이 사라진다', fn: () => { st.ledger = 'stove'; ch.decide(); } },
        { ic: '🏺', t: '장독 속에 묻는다', s: '기록은 남겨 두자', gain: '기록이 남는다', loss: '👣 흔적 +4 — 찾아내면 도운 집이 다 드러난다', fn: () => { st.ledger = 'jar'; ch.decide(); } },
        { ic: '🎒', t: '홍범도께 맡긴다', s: '마을 끝에서 건넨다', gain: '마을에 남지 않는다 · 🏘 마을 +1', loss: '🍚 배고픔 +2 — 부대 짐이 는다', fn: () => { st.ledger = 'take'; ch.decide(); } }], sub, () => { st.ledger = 'stove'; helpOnce('gu', '', 0); ch.decide(); }); },
    ask2(q, opts, sub, def) { st.chDef = def; st.chT = 0; choose(q, opts.map((o) => ({ ...o, fn: () => { st.chDef = null; o.fn(); } })), sub); },
    what(k) { return [st.books === k ? '우리말 책' : null, st.ledger === k ? '명단' : null].filter(Boolean).join('과 '); },
    decide() { st.decided = true; st.decT = 0; for (const k of Object.keys(HIDE)) st.need[k] = st.books === k || st.ledger === k;
      if (st.bookM && st.bookM.parent) st.bookM.parent.remove(st.bookM);
      if (st.ledger === 'take') say('명단은 마을 끝에서 홍범도께 건넨다', null, 3);
      const L = Object.keys(HIDE).filter((k) => st.need[k]);
      if (L.length) c.later(st.ledger === 'take' ? 3 : 0.2, () => say(L.map((k) => `${ch.what(k)}은(는) ${HIDE[k].name}(${HIDE[k].col === 0xff9a4a ? '주황' : '노란'} 고리)에`).join(' · ') + ' — 가만히', null, 4.2));
      c.refreshTasks(); if (!L.length) ch.endHide(); },
    hideAt(k, who) { if (st.did[k]) return; st.did[k] = true; const at = HIDE[k].at, w = ch.what(k);
      if (k === 'stove') { fx.flash(at[0], H(at[0], at[1]) + 0.6, at[1], 1.6); for (let i = 0; i < 3; i++) fx.puff(at[0], H(at[0], at[1]) + 1.2, at[1], { size: 1.2, life: 2.2, vy: 1.2, col: 0xc8c4bc, op: 0.5 }); SFX.rustle(); say(`${who ? '어머니가 ' : ''}${w}을(를) 아궁이에 넣었다 — 금세 재가 되었다`, null, 2.8);
        if (st.books === 'stove') { band('village', -2, '아이들이 우리말 책을 잃었다'); band('trace', -1, '찾아낼 책이 없다'); } if (st.ledger === 'stove') { band('village', 3, '도운 집 이름이 사라졌다 — 마을이 한숨 놓는다'); band('trace', -2, '명단을 태웠다'); } }
      else { SFX.knock(); for (let i = 0; i < 3; i++) fx.puff(at[0] + (Math.random() - 0.5), H(at[0], at[1]) + 0.3, at[1] + (Math.random() - 0.5), { size: 1, life: 1.4, vy: 0.4, col: 0xb89a70, op: 0.5 }); say(`${who ? '어머니가 ' : ''}${k === 'floor' ? '마루 널을 들고' : '빈 장독에'} ${w}을(를) 넣었다 — ${k === 'floor' ? '다시 덮었다' : '흙을 덮었다'}`, null, 3);
        if (st.books === k) { band('village', 4, `우리말 책을 ${HIDE[k].name}에 숨겼다 — 봄이면 다시 편다`); if (k === 'floor') band('trace', 1, '마루 밑은 뒤지면 나온다'); }
        if (st.ledger === k) band('trace', 4, '명단을 숨겼다 — 찾아내면 도운 집이 다 드러난다'); }
      c.refreshTasks(); if (Object.keys(HIDE).every((q) => !st.need[q] || st.did[q])) ch.endHide(); },
    hideStep(dt) { st.ht += dt;
      /* 가만히: 한참 안 오면 구장과 박 선생이 우리끼리 정한다(마을 −2) · 정해 두고 안 하면 어머니가 한다 */
      if (!st.asked && st.ht > 30 && !c.choosing()) { st.asked = true; st.alone = true; helpOnce('alone', '구장과 박 선생이 우리끼리 정했다', 2); st.books = 'floor'; st.ledger = 'stove'; st.decided = true; st.need = {}; if (st.bookM && st.bookM.parent) st.bookM.parent.remove(st.bookM);
        ppl.talk(P.gu, '바쁜가 보구나. 우리끼리 하마 — 책은 마루 밑에, 명단은 아궁이에.', 4); c.refreshTasks(); c.later(4.4, () => ch.endHide()); }
      if (st.decided && !st.alone) { st.decT += dt; if (st.decT > 24) for (const k of Object.keys(HIDE)) if (st.need[k] && !st.did[k]) { helpOnce('mom' + k, '', 0); P.mom.tx = HIDE[k].at[0] + 0.8; P.mom.tz = HIDE[k].at[1]; ppl.talk(P.mom, '그건 내가 하마.', 2.2); ch.hideAt(k, 'mom'); break; } } },
    endHide() { if (st.ph !== 'hide') return; const T = S.tags, alone = st.alone;
      const hidN = [st.books === 'floor' || st.books === 'jar' ? '학교 책' : null, st.ledger === 'jar' ? '쌀 낸 집 명단' : null].filter(Boolean);
      T.hid = !alone && hidN.length ? (hidN[0] === '학교 책' ? 'school' : 'ledger') : 0; T.hidName = !alone && hidN.length ? hidN.join(' · ') : '';
      ch.startHush(); },
    startBye() { if (st.ph === 'bye') return; if (P.gu) P.gu.m.visible = true; if (P.teach) P.teach.m.visible = true;
      st.ph = 'bye'; st.bt = 0; P.gu.tx = BYE[0] - 3; P.gu.tz = BYE[1] + 2.6; P.gu.speed = 2.6; P.teach.tx = BYE[0] - 4.4; P.teach.tz = BYE[1] + 5; P.teach.speed = 2.6; P.mom.tx = BYE[0] - 1.4; P.mom.tz = BYE[1] + 4.6; P.mom.speed = 3; P.mom.look = null;
      cmd('홍범도', '다 됐으면 마을 끝에서 보세.', 3); c.later(3.2, () => say('마을 끝(노란 고리) — 떠나는 줄을 배웅하자', null, 3.2)); c.refreshTasks(); },
    /* ───── 4½. 문간의 발소리(채우기 3 · 숨죽이는 장면) — 움직이는 건 장사꾼이 딴 데를 볼 때만, 부엌 그늘에서는 서 있어도 안 보인다.
       들키면 말로만(「쌀독은 왜 비었소?」 → 감자 한 바구니를 내주고 보낸다 · 🍚 +3). 가만히 있으면 어머니가 곁으로 부른다. ───── */
    startHush() { st.ph = 'hush'; st.hu = { t: 0, wt: 0, on: false, yaw: 0, seen: 0, by: null, gone: false, said: {} }; SFX.knock();
      P.spy = ppl.cast('spy', SPY0[0], SPY0[1], -2.2, { name: '낯선 장사꾼', role: '봄에 왔던 그 사람' }); P.spy.quiet = true; P.spy.speed = 1.7; P.spy.tx = SPYP[0]; P.spy.tz = SPYP[1];
      P.mom.tx = COVERP[0] - 0.6; P.mom.tz = COVERP[1] - 0.8; P.mom.speed = 3; P.mom.look = 'me'; P.bok.tx = COVERP[0] + 0.7; P.bok.tz = COVERP[1] - 0.9; P.bok.speed = 3;
      c.later(1.4, () => { if (P.gu) P.gu.m.visible = false; if (P.teach) P.teach.m.visible = false; });
      pad('cover', COVERP[0], COVERP[1], 0x8ad08a, 1.9);
      cmd('어머니', '쉿 — 문간에 발소리다. 봄에 왔던 그 장사꾼이야. 부엌 그늘(초록 고리)로, 소리 없이!', 4.4);
      c.later(4.6, () => say('구장과 박 선생은 뒷문으로 빠져나갔다 — 장사꾼이 마당을 둘러본다. 볼 때는 가만히, 딴 데를 볼 때 움직이자', null, 4.6)); c.refreshTasks(); },
    hushStep(dt) { const h = st.hu; h.t += dt; const sp = P.spy;
      if (!h.on && !h.gone && dist(sp.x, sp.z, SPYP[0], SPYP[1]) < 0.8) { h.on = true; sp.pose = 'stand';
        st.hctl = c.hush({ name: '문간의 장사꾼', eye: () => [P.spy.x, P.spy.z], yaw: () => st.hu.yaw, half: 0.5, range: 17, covers: [[COVERP[0], COVERP[1], 1.9], [181.2, 233.4, 1.2]], fill: 62, drain: 24, onSeen: (n) => ch.hushSeen(n),
          lead: { path: [[S.px + (COVERP[0] - S.px) * 0.5, S.pz + (COVERP[1] - S.pz) * 0.5], COVERP], after: 8, who: '어머니', line: '얘야, 이리 와 — 엄마 곁에 앉아라', speed: 1.7 }, crouch: (v) => c.setCrouch(v), active: () => st.ph === 'hush' && st.hu.on,
          seeWord: '이쪽을 본다! 멈춰!', hideWord: '숨죽여 — 그대로!', awayWord: '딴 데를 본다 — 지금 부엌 그늘로' });
        ppl.talk(sp, '흠… 이 집은 조용하구먼.', 2.6); }
      if (sp) { const base = Math.atan2(181 - sp.x, 230.5 - sp.z); h.yaw = base + 0.78 * Math.sin(h.t * 0.85); if (h.on) sp.ry = h.yaw; }
      if (h.on) { h.wt += dt;
        if (h.wt > 7 && !h.said.bok && dist(S.px, S.pz, COVERP[0], COVERP[1]) < 2.6) { h.said.bok = 1; ppl.talk(P.bok, '형… 배고파…', 2); c.later(1.6, () => ppl.talk(P.mom, '쉿 — 조금만.', 1.8)); }
        if (h.wt > 12 && !h.said.spy) { h.said.spy = 1; ppl.talk(sp, '쌀독이… 다들 어디 갔나.', 2.4); }
        if (h.wt >= HUSH) ch.hushEnd(); }
      if (h.gone) { h.ge = (h.ge || 0) + dt; if (h.ge > 3.2) { if (P.spy) P.spy.m.visible = false; ch.startBye(); } } },
    hushSeen(n) { const h = st.hu; h.seen = n; SFX.whistle(); ppl.talk(P.spy, n > 1 ? '거기 또 누구요?' : '거기 누구 있소? …이 집 쌀독은 왜 이리 비었소?', 3);
      if (n === 1) { c.later(2.4, () => ppl.talk(P.mom, '겨울 양식이 모자라서요. 감자 한 바구니 드릴 테니 가 보시오.', 3.2)); band('hunger', 3, '장사꾼이 빈 쌀독을 눈여겨봤다 — 감자 한 바구니를 내주고 보냈다'); say('들켰다 — 어머니가 말로 둘러대고 감자 바구니를 내주었다', null, 3.4); } },
    hushEnd() { const h = st.hu; if (h.gone) return; h.gone = true; h.on = false; h.by = st.hctl && st.hctl.led ? 'mom' : 'me'; if (st.hctl) st.hctl.stop(); c.setCrouch(false);
      P.spy.tx = SPY0[0] + 6; P.spy.tz = SPY0[1] + 8; P.spy.speed = 2;
      c.clockEnd('v3hush', !h.seen, { k: 0.5, lost: '장사꾼이 빈 쌀독을 보았다 — 감자 한 바구니를 내주었다(🍚 +3)', road: '그래도 책과 명단은 들키지 않았다' });
      say(h.seen ? '장사꾼이 감자 바구니를 들고 간다 — 휴…' : '발소리가 멀어진다 — 휴…', null, 3); c.later(1.6, () => ppl.talk(P.mom, h.seen ? '괜찮다. 감자야 또 캐면 된다.' : '잘 참았다. 숨도 안 쉬더구나.', 3)); },
    /* ───── 5. 마을 끝 — 배웅 ───── */
    byeStep(dt) { st.bt += dt; if (st.bt > 14) { st.sibGo = true; P.sib.tx = BYEP[0] + 0.6; P.sib.tz = BYEP[1] + 0.8; if (!st.sibSaid2) { st.sibSaid2 = true; ppl.talk(P.sib, '형, 빨리 와! 다들 간대!', 2.4); } if (st.bt > 30 && !c.choosing()) { helpOnce('byeSib', '', 0); ch.wave(true); } } },
    wave(late) { if (st.ph !== 'bye') return; st.ph = 'farewell'; st.ft = 0; st.waved = !late; st.sibGo = false; c.refreshTasks();
      if (late) { S.px = BYEP[0]; S.pz = BYEP[1]; }
      const T = S.tags, [hx, hz] = NP.at(2); P.hong.tx = hx + 1.6; P.hong.tz = hz + 1.2; P.hong.look = 'me';
      const L = [];
      if (st.ledger === 'take') L.push(['hong', '명단은 내가 지고 가겠네. 마을에는 아무것도 남기지 않도록.']);
      else L.push(['hong', '남는 쪽이 더 어려운 법이네. 고맙소.']);
      for (const k of st.given) L.push([GIFTS[k].to, { rice: '쌀은 아껴 먹으마. 봄에 갚으러 오마!', shoes: '이 짚신 신고 꼭 돌아오마!', coat: '솜옷 입고 겨울 잘 나겠습니다!' }[k]]);
      L.push(['bong', T.bong === 'brag' ? '형들, 이번엔 나 입 꼭 다물게요!' : T.bong === 'hush' ? '나 끝까지 아무한테도 말 안 해요!' : '아저씨들, 꼭 다시 와요!']);
      L.forEach(([who, line], i) => { const p = P[who]; if (!p) return; if (who !== 'hong' && who !== 'bong') { p.tx = BYEP[0] - 2.4 + i * 1.3; p.tz = BYEP[1] - 2.6; p.speed = 3.4; p.look = 'me'; } c.later(0.4 + i * 2.3, () => ppl.talk(p, line, 2.2)); });
      if (st.ledger === 'take') { st.handed = true; band('hunger', 2, '명단까지 부대 짐에'); band('village', 1, '마을에는 명단이 남지 않는다'); }
      if (!late) band('village', 1, '마을 끝에서 손 흔들어 배웅했다');
      say(late ? '복남이가 손을 잡아끌었다 — 마을 끝에서 배웅한다' : '손을 흔들었다 — 부대가 한 사람씩 손을 들어 답한다', null, 3.2); SFX.page(); },
    leave() { if (st.ph !== 'farewell') return; st.ph = 'leave'; st.lt = 0; SFX.drum(0.35); P.hong.look = null; c.refreshTasks(); ppl.talk(P.mom, '…잘들 가시오.', 2.6); },
    leaveStep(dt) { st.lt += dt; const sp = 2.6; ch.waveKids();
      for (const q of st.troops) { const s = q.s0 + st.lt * sp, [x, z, ry] = NP.at(Math.min(NP.L, s)); q.u.x = x + Math.cos(ry) * q.side; q.u.z = z - Math.sin(ry) * q.side; q.u.ry = ry; }
      const [hx, hz] = NP.at(Math.min(NP.L, 19 + st.lt * sp)); P.hong.tx = hx; P.hong.tz = hz; P.hong.speed = sp + 0.4; P.kang.tx = hx + 1; P.kang.tz = hz + 1.4; P.kang.speed = sp + 0.4;
      for (const [k, back] of [['dok', 2], ['sot', 4], ['mak', 6]]) { const [x, z] = NP.at(Math.max(0, st.lt * sp - back)); P[k].tx = x; P[k].tz = z; P[k].speed = sp + 0.6; P[k].look = null; }
      if (st.lt > 4 && !st.momSaid) { st.momSaid = true; ppl.talk(P.mom, '이제 우리 차례다. 남은 사람은 남은 사람대로 살아 내야지.', 3.8); }
      if (st.lt > 9.5) { st.ph = 'done'; st.endT = 0; } },
    /* ───── 할 일 ───── */
    job() { if (c.choosing()) return null; const near = (x, z, r = 2.4) => dist(S.px, S.pz, x, z) < r;
      if (st.ph === 'brief' && near(MEET[0], MEET[1], 2.6)) return { key: 'meet', need: 0.6, label: '마을 사람들 틈에 서서 듣기', fn: () => ch.talk() };
      if (st.ph === 'give') { if (!st.load && near(MOMP[0], MOMP[1], 2.2)) { if (!st.pick) return { key: 'mom', need: 0.7, label: '어머니와 정하기', fn: () => ch.askMom() }; const k = ch.nextGift(); if (k) return { key: 'take' + k, need: 0.7, label: `${GIFTS[k].ic} ${GIFTS[k].name} 받기`, fn: () => ch.take(k) }; }
        if (st.load) { const G = GIFTS[st.load]; if (near(G.at[0], G.at[1], 2.4)) return { key: 'give' + st.load, need: 0.7, label: `${G.toName}에게 ${G.short} 건네기`, fn: () => ch.give(st.load) }; } }
      if (st.ph === 'erase') { const s = ch.spotAt(); if (s) return { key: 'e' + s.id, need: 2.2, label: `${s.ic} ${s.verb}`, fn: () => ch.erase(s) }; }
      if (st.ph === 'hide') { if (!st.asked && near(P.teach.x, P.teach.z, 3.4)) return { key: 'ask', need: 0.8, label: '구장 · 박 선생 맞기', fn: () => ch.ask() };
        if (st.decided && !st.alone) for (const k of Object.keys(HIDE)) if (st.need[k] && !st.did[k] && near(HIDE[k].at[0], HIDE[k].at[1], 2.2)) return { key: 'h' + k, need: HIDE[k].need, label: `${HIDE[k].ic} ${HIDE[k].verb}`, fn: () => ch.hideAt(k) }; }
      if (st.ph === 'bye' && near(BYEP[0], BYEP[1], 2.6)) return { key: 'wave', need: 1, label: '손 흔들어 배웅하기', fn: () => ch.wave(false) };
      return null; },
    tasks() { const L = [], ph = st.ph;
      L.push({ id: 'meet', req: true, t: '학교 마당 — 무슨 소식일까', how: () => (st.kangIn ? '마을 사람들 틈(노란 고리)에 <b>가만히</b> — 강 포수가 소식을 가져왔다' : '강 포수가 뛰어간다 — 학교 마당 노란 고리로'), done: () => after('brief'), at: () => (ph === 'brief' ? MEET : null), tag: '🧍 마을 사람들' });
      const nk = ch.nextGift(), G = st.load ? GIFTS[st.load] : null;
      L.push({ id: 'give', req: true, t: !st.pick ? '무엇을 내줄까 — 어머니와 정하기' : '부대에 내줄 것 나르기', n: () => [st.given.length, st.pick ? st.pick.length : 2],
        how: () => (!st.pick ? '우리 집 문간 어머니 곁(노란 고리)에 <b>가만히</b>' : G ? `${G.ic} ${G.short}을 지고 학교 마당의 ${G.toName}에게(초록 고리)${st.load === 'rice' ? ' — 무거워서 느리다' : ''}` : nk ? `어머니 곁(노란 고리)에서 ${GIFTS[nk].ic} ${GIFTS[nk].short} 받기` : '어머니가 나르고 있다 — 따라가 보자'),
        done: () => after('give') && st.given.length >= (st.pick || []).length, gone: () => after('give') && st.given.length < (st.pick || [1, 2]).length,
        at: () => (ph !== 'give' ? null : !st.pick ? MOMP : G ? G.at : nk ? MOMP : st.momRun ? [P.mom.x, P.mom.z] : MOMP),
        tag: () => (!st.pick ? '👩 어머니' : G ? `${G.ic} ${G.toName}` : nk ? `${GIFTS[nk].ic} 어머니` : '👩 어머니') });
      const un = SPOTS.filter((s) => !st.erased.has(s.id)).map((s) => [s.x, s.z, s]);
      L.push({ id: 'erase', req: true, t: '떠나기 전에 흔적 지우기', n: () => [st.erased.size, SPOTS.length], how: () => { const b = nearest(un); return b ? `${b[2].ic} ${b[2].why} — 빨간 고리에 <b>가만히</b>` : ''; }, done: () => st.erased.size >= SPOTS.length, gone: () => after('erase') && st.erased.size < SPOTS.length, at: () => (ph === 'erase' ? (nearest(un) || [S.px, S.pz]).slice(0, 2) : null), tag: () => { const b = nearest(un); return b ? `${b[2].ic} ${b[2].name}` : ''; } });
      L.push({ id: 'ask', req: true, t: '숨길까, 태울까 — 구장 · 박 선생과 정하기', how: '우리 집 마당 — 박 선생 곁에 <b>가만히</b> · 우리말 책과 쌀 낸 집 명단', done: () => st.decided && !st.alone, gone: () => st.alone, at: () => (ph === 'hide' && !st.decided ? [P.teach.x, P.teach.z] : null), tag: '📚 박 선생 · 구장' });
      for (const k of Object.keys(HIDE)) if (st.need[k] && !st.alone) L.push({ id: 'h' + k, req: true, t: `${ch.what(k)} — ${HIDE[k].name}에`, how: `${HIDE[k].name}(${HIDE[k].col === 0xff9a4a ? '주황' : '노란'} 고리)에 <b>가만히</b>`, done: () => !!st.did[k], at: () => (ph === 'hide' && !st.did[k] ? HIDE[k].at : null), tag: `${HIDE[k].ic} ${HIDE[k].name}` });
      if (ph === 'hide' && st.alone) L.push({ id: 'wait', req: true, t: '구장이 정하는 동안 기다리기', how: '책은 마루 밑에, 명단은 아궁이에', done: () => after('hide'), at: () => [P.gu.x, P.gu.z], tag: '👴 구장' });
      if (ph === 'hush') { const inC = dist(S.px, S.pz, COVERP[0], COVERP[1]) < 1.9; L.push({ id: 'hush', req: true, t: '문간의 발소리 — 부엌 그늘에서 숨죽이기', how: () => (inC ? '좋다 — 그늘 안이다. 장사꾼이 갈 때까지 <b>가만히</b>' : '장사꾼의 부채꼴이 나를 비추면 <b>멈추고</b>(C 엎드리기), 딴 데를 보면 초록 고리로'), done: () => after('hush'), at: () => (inC ? [S.px, S.pz] : COVERP), tag: inC ? '🤫 가만히' : '🌿 부엌 그늘' }); }
      L.push({ id: 'bye', req: true, t: '마을 끝 — 손 흔들어 배웅하기', how: '마을 끝 노란 고리에 <b>가만히</b>', done: () => after('bye'), at: () => (ph === 'bye' ? BYEP : null), tag: '👋 마을 끝' });
      if (ph === 'farewell') L.push({ id: 'fw', req: true, t: '떠나는 사람들의 말 듣기', how: '부대가 북쪽 산길로 줄을 선다', done: () => after('farewell'), at: () => [P.hong.x, P.hong.z], tag: '🧔 홍범도' });
      return L; },
    tags(put) { const ph = st.ph;
      if (ph === 'hush' && P.spy && P.spy.m.visible) put(P.spy.x, H(P.spy.x, P.spy.z) + 2.6, P.spy.z, `👁 낯선 장사꾼<small>${st.hu.on ? (st.hctl && st.hctl.looking ? '이쪽을 본다!' : '딴 데를 본다') : st.hu.gone ? '간다' : '문간으로 온다'}</small>`, st.hctl && st.hctl.looking ? 'hot' : '');
      if (ph === 'give') { for (const k of GK) { if (st.given.includes(k)) continue; const G = GIFTS[k], on = st.load === k, mine = !st.pick || st.pick.includes(k); if (!mine || on) continue; put(G.at[0], H(G.at[0], G.at[1]) + 2.6, G.at[1], `${G.ic} ${G.toName}<small>${G.short} · ${G.eff}</small>`, on ? 'good' : ''); }
        if (!st.load && dist(S.px, S.pz, MOMP[0], MOMP[1]) < 40) { const nk = ch.nextGift(); if (!st.pick || nk) put(MOMP[0] + 1.6, H(MOMP[0], MOMP[1]) + 2.2, MOMP[1] - 0.4, !st.pick ? '🧺 쌀 · 짚신 · 솜옷' : `${GIFTS[nk].ic} ${GIFTS[nk].short}`); } }
      if (ph === 'erase') for (const s of SPOTS) if (!st.erased.has(s.id) && dist(S.px, S.pz, s.x, s.z) < 80) put(s.x, H(s.x, s.z) + 2.6, s.z, `${s.ic} ${s.name}${s.who ? `<small>${P[s.who].name}와 함께</small>` : '<small>마을 사람만 안다</small>'}`, 'hot');
      if (ph === 'hide' && st.decided && !st.alone) for (const k of Object.keys(HIDE)) if (st.need[k] && !st.did[k]) put(HIDE[k].at[0], H(HIDE[k].at[0], HIDE[k].at[1]) + 2, HIDE[k].at[1], `${HIDE[k].ic} ${HIDE[k].name}<small>${ch.what(k)}</small>`); },
    mini(g, k, X, Z) { const ph = st.ph;
      g.strokeStyle = 'rgba(255,220,140,.75)'; g.lineWidth = 2; g.setLineDash([4, 3]); g.beginPath(); NPATH.forEach((p, i) => (i ? g.lineTo(X(p[0]), Z(p[1])) : g.moveTo(X(p[0]), Z(p[1])))); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#ffd27a'; g.fillRect(X(176) - 4, Z(226) - 4, 8, 8);
      if (ph === 'give') { for (const key of GK) { if (st.pick && !st.pick.includes(key)) continue; const G = GIFTS[key]; g.fillStyle = st.given.includes(key) ? '#7ad07a' : st.load === key ? '#ffcf4d' : '#8ad08a'; g.beginPath(); g.arc(X(G.at[0]), Z(G.at[1]), 3.5, 0, 6.28); g.fill(); } }
      if (ph === 'erase') for (const s of SPOTS) { g.fillStyle = st.erased.has(s.id) ? '#7ad07a' : '#ff6a4a'; g.beginPath(); g.arc(X(s.x), Z(s.z), 4.5, 0, 6.28); g.fill(); }
      if (ph === 'bye') { g.fillStyle = '#ffcf4d'; g.beginPath(); g.arc(X(BYE[0]), Z(BYE[1]), 5, 0, 6.28); g.fill(); } },
    finish() { if (st.done) return; st.done = true; const T = S.tags, B = S.band, given = st.given, erased = st.erased.size, all = SPOTS.length, leftS = SPOTS.filter((s) => !st.erased.has(s.id));
      T.carry = given.filter((k) => k === 'rice' || k === 'coat'); T.erased = erased; T.eraseAll = all;
      const ok = given.length >= 2 && erased >= all - 1;
      const gv = given.map((k) => GIFTS[k].short).join('과 ');
      const yl = `${gv ? gv + '을' : '아무것도 못'} 내주고, 흔적 ${all}곳 가운데 ${erased}곳을 지웠다. 명단은 ${{ stove: '태웠다', jar: '장독에 묻었다', take: '홍범도께 맡겼다' }[st.ledger] || '?'}.`;
      T.v3 = { head: yl, ok, give: (st.pick || []).slice(), given: given.slice(), lean: st.lean ? 1 : 0, erased, eraseAll: all, left: leftS.map((s) => s.id), books: st.books, ledger: st.ledger, alone: st.alone ? 1 : 0, waved: st.waved ? 1 : 0, help: st.help.slice(), hush: st.hu ? { by: st.hu.by, seen: st.hu.seen } : null };
      const head = ok && st.ledger !== 'jar' && !st.alone ? '남는 쪽이 할 일을 다 했다' : ok ? '내주고, 지우고, 배웅했다' : given.length < 2 ? '다 내주지 못한 채 배웅했다' : '흔적을 남긴 채 배웅했다';
      c.endChapter({ b0: st.b0, t0: st.t0, head,
        marks: [{ t: `내준 것 ${given.map((k) => GIFTS[k].ic + GIFTS[k].short).join(' · ') || '없음'}`, ok: given.length >= 2 }, { t: `흔적 지움 ${erased}/${all}`, ok: erased >= all - 1 }, { t: st.alone ? '숨길 것은 구장이 정했다' : `우리말 책 — ${{ floor: '마루 밑', jar: '장독 속', stove: '태웠다' }[st.books] || '?'}`, ok: !st.alone && st.books !== 'stove' }, { t: `명단 — ${{ stove: '태웠다', jar: '장독에 묻었다', take: '홍범도께' }[st.ledger] || '?'}`, ok: st.ledger !== 'jar' }, { t: `👣 흔적 ${Math.round(B.trace)}`, ok: B.trace <= 25 }],
        lines: [`어머니와 정해 ${(st.pick || []).map((k) => GIFTS[k].name).join(' · ')}을(를) 내주기로 했다${st.lean ? ' — 우리 겨울은 감자로 난다' : ''}. ${given.length ? `${given.map((k) => GIFTS[k].toName).join(' · ')}에게 건넸다${st.help.some((h) => /^mom(rice|shoes|coat)$/.test(h)) ? '(어머니가 대신 나른 것이 있다)' : ''}.` : ''}${st.lateGive.length || given.length < (st.pick || []).length ? ' 못 다 나른 것은 집에 남았다.' : ''}`,
          leftS.length ? `못 지운 흔적 — ${leftS.map((s) => s.name).join(' · ')}. ${leftS.some((s) => !s.who) ? '우리 집 흔적은 마을 사람만 안다 — 내가 안 하면 아무도 못 한다.' : ''}` : '마당 발자국 · 큰 솥 자리는 병사들과 함께, 헛간 짚자리 · 빨랫줄 군복은 우리 집에서 — 다 지웠다.',
          st.alone ? '구장과 박 선생이 우리끼리 정했다 — 우리말 책은 마루 밑에, 명단은 아궁이에.' : `우리말 책은 ${{ floor: '우리 집 마루 밑에 숨겼다 — 봄이면 다시 편다', jar: '장독 속에 묻었다 — 봄이면 다시 편다', stove: '아궁이에 태웠다 — 아이들이 책을 잃었다' }[st.books] || '?'}. 쌀 낸 집 명단은 ${{ stove: '태웠다 — 누가 도왔는지 아무도 모른다', jar: '장독에 묻었다 — 찾아내면 도운 집이 드러난다', take: '홍범도께 맡겼다 — 마을에는 남지 않았다' }[st.ledger] || '?'}.`,
          st.hu ? `문간에 봄의 그 장사꾼이 기웃거렸다 — ${st.hu.seen ? '들켜서 어머니가 감자 바구니를 내주고 보냈다' : st.hu.by === 'mom' ? '어머니 곁에 앉아 숨죽여 넘겼다' : '부엌 그늘에서 숨죽여 넘겼다'}. 책과 명단은 들키지 않았다.` : null,
          `${st.waved ? '마을 끝에서 손을 흔들었다' : '복남이 손에 끌려 마을 끝에 섰다'} — 줄은 노란 잎 사이 북쪽 산길로 작아졌다. 나는 남는 쪽이다.`],
        pass: [`🍚 ${given.includes('rice') ? '우리 쌀 한 자루가 숲에서 끼니가 된다' : '쌀은 우리 집 겨울 끼니로 남았다'}`, `🧥 ${given.includes('coat') ? '솜옷 두 벌이 숲의 추운 밤을 막는다' : '솜옷은 우리 집에 남았다'}`, `👣 흔적 ${Math.round(B.trace)} · 🏘 마을 ${Math.round(B.village)} — 겨울에 값을 치른다`, '4막 「주먹밥」 — 어랑촌에서 마을 사람들이 주먹밥을 뭉친다'],
        hist: '역사 한 줄: 홍범도를 중심으로 한 여러 독립군 부대는 봉오동에서 일본군을 물리쳤고, 뒤이어 김좌진 · 홍범도 등이 이끄는 독립군 연합 부대가 청산리 일대에서 이겼다(사회 5-2 지도서 287쪽).<br><small>큰 군대가 온다는 소식 · 부대가 마을을 떠난 아침 · 나 · 어머니 · 동생 복남이 · 구장 · 박 선생 · 봉이 · 솥단지 · 덕보 · 막둥이 · 쌀과 짚신과 솜옷 · 흔적 넷 · 우리말 책과 쌀 낸 집 명단 · 홍범도와 강 포수의 말은 교과서 밖이라 놀이로 꾸민 것이다. 부대가 언제 · 어느 길로 마을을 떠났는지는 교과서에 나오지 않는다. 마을 사람 자리는 싸움터에 들어가지 않는다.</small>', delay: 0.4 }); },
    dispose() { if (st.loadM && st.loadM.parent) st.loadM.parent.remove(st.loadM); st.loadM = null; st.load = null; const g = $('gap'); if (g) { g.style.display = 'none'; g.style.top = ''; g.style.bottom = ''; g.querySelector('.fl').style.display = ''; } } };
  return ch;
}
