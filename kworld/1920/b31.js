/* 3막 1장 「떠나는 마을」 (1920년 가을 · 서리 내린 아침 · 봉오동 상촌) — 설계 「큰판셋 v1」 B-7 1장
   「큰 군대가 간도로 들어온다는 소식. 부대는 마을을 떠나야 한다. 무엇을 지고 갈까(쌀 / 겨울옷 / 탄약 가운데 둘).
    떠나기 전에 흔적을 지운다(아궁이, 발자국, 숨겨 둔 것). 마을 사람 자리는 남는 쪽이다. 무엇을 숨기고 무엇을 태울까.」
   차례: 학교 마당 — 강 포수가 소식을 가져온다(2막의 이긴 크기 · 피난한 사람 수에 따라 마을 사람들의 말이 다르다)
        → 무엇을 지고 갈까: 곳간 앞 짐 셋(쌀 · 겨울옷 · 탄약, 짐마다 두 짐) 가운데 둘을 지게까지 나른다(지면 느리다 · 처음 진 짐 둘로 정해진다)
        → 흔적 지우기: 마을 곳곳 넷(훈련 발자국 · 큰 솥 자리 · 총 걸이 · 빈 구덩이)을 고리에 서서 지운다 — 부대가 떠날 때까지(눈금)
        → 남는 사람들: 구장 댁에서 우리말 책과 쌀 낸 집 명단을 어찌할지 함께 정하고, 마루 밑에 숨기거나 아궁이에 태운다
        → 마을 끝에서 봉이와 인사 → 줄이 북쪽 산길로 떠난다(가을빛).
   맞물림(설계 B-4): 지우지 못한 흔적은 👣 로 남아 5막에서 값을 치른다. 명단을 남겨 두면 찾아낼 것이 생긴다.
   가만히 있어도 끝난다: 홍범도가 부르고 · 덕보가 쌀을 대신 지고(배고픔 +4) · 봉이가 발자국 하나를 쓸고 · 구장이 혼자 정한다(마을 −2).
   넘기는 값: carry · erased · eraseAll · hid · hidName · b31{ books, ledger, help, shoes }. 숫자 · 이름 · 짐 · 흔적은 놀이로 꾸민 것. */
import { clamp, dist, canvasTex } from '../scene/kit.js';
import { model, pitFloor } from './art1920.js?v=1';

export const START = [182, 274], HONG = [186, 258], PACK = [188, 268], LEN = 420, CT = 120, ET = 62;
/* 짐 셋(곳간 앞) — 짐마다 두 짐 */
export const PILES = {
  rice: { name: '쌀', ic: '🍚', x: 170, z: 245, eff: '배고픔 −12', why: '숲에서 먹을 것', art: ['ga_sack', 'sack'], col: 0xe8dcc0 },
  coat: { name: '겨울옷', ic: '🧥', x: 170, z: 252, eff: '지금은 그대로', why: '청산리의 추운 밤을 견딘다', art: ['cs_quilt', 'cs_bedroll'], pre: ['y_coat_bundle'], col: 0x8a6a5a },
  ammo: { name: '탄약', ic: '🎯', x: 170, z: 259, eff: '탄약 +15', why: '싸울 때 쓸 것', art: ['bo_ammo_box', 'cs_crate'], col: 0x7a6a4a } };
export const STORE = [164, 252];
/* 흔적 넷 */
export const SPOTS = [
  { id: 'drill', x: 181, z: 251, ic: '👣', name: '훈련 발자국', verb: '마당 쓸어 발자국 덮기', why: '줄 맞춰 걷던 발자국이 마당에 그대로 — 「군인이 있었다」', done: '마당을 쓸었다 — 발자국이 사라졌다' },
  { id: 'fire', x: 204, z: 242, ic: '🔥', name: '큰 솥 자리', verb: '불씨 묻고 흙 덮기', why: '부대가 아침밥을 지은 자리 — 재가 아직 따뜻하다', done: '불씨를 묻었다 — 연기가 멎었다' },
  { id: 'rack', x: 208, z: 200, ic: '🪵', name: '총 걸이', verb: '총 걸이 뜯어 치우기', why: '총을 세워 두던 나무 걸이 — 마을 집에는 이런 것이 없다', done: '걸이를 뜯어 장작더미에 섞었다' },
  { id: 'cache', x: 154, z: 194, ic: '🕳', name: '빈 구덩이', verb: '구덩이 메우기', why: '여름내 짐을 숨겨 두던 구덩이 — 파낸 자리가 훤하다', done: '흙을 메우고 낙엽을 덮었다' }];
/* 구장 댁(상촌 첫 집) 문간 · 마루 밑 · 아궁이 */
export const GU_DOOR = [169.5, 203.5], FLOOR = [166.5, 198.5], STOVE = [166.5, 209.5];
/* 마을 끝 — 봉이와 인사 · 북쪽 산길 */
export const BYE = [190, 191], NPATH = [[185, 190], [184, 178], [178, 162], [164, 140], [154, 120], [147, 100], [141, 60]];
const NT = 14;

export default function b31(c) {
  const { S, say, cmd, band, pad, pads, put, ppl, choose, SFX, H, scene, THREE, card, army, ART, fx } = c;
  const st = { ph: 'brief', t: 0, b0: null, t0: null, kangIn: false, tt: 0, ct: 0, et: 0, ht: 0, bt: 0, lt: 0, load: null, loadM: null, prev: null, lifts: 0, slots: [], piles: {}, carry: null, erased: new Set(), help: {}, asked: false, decided: false, books: null, ledger: null, need: {}, did: {}, decT: 0, troops: [], chT: 0, chDef: null, dok: null, lightI: -1, shoes: 0, endT: 0 };
  const P = {}, $ = (id) => document.getElementById(id);
  const NP = c.path(NPATH);
  const has = (n) => n && ART[n];
  const ch = {
    id: 'b31', title: '떠나는 마을', when: '1920년 가을 · 서리 내린 아침', place: '봉오동 상촌', len: LEN, region: [140, 160, 232, 284], miniR: [132, 150, 240, 290], zones: ['sang', 'jang', 'west', 'east', 'north'], yaw: 0,
    goal: '큰 군대가 온다 — 짐 둘을 꾸리고, 우리가 있던 표시를 지우고, 남는 사람들을 돕고 떠난다', idle: '서리가 녹아 간다',
    get st() { return st; }, PACK, SPOTS, PILES,
    start() {
      st.b0 = { ...S.band }; st.t0 = { ...S.tags };
      S.px = START[0]; S.pz = START[1]; S.pdir2 = Math.PI;
      ch.light(0); ch.dressAutumn(); ch.dressYard(); ch.dressSpots();
      /* 사람들 */
      P.hong = ppl.cast('hong', HONG[0], HONG[1], 0); P.hong.look = 'me';
      P.kang = ppl.cast('kang', 176, 306, Math.PI, { speed: 5.2 }); P.kang.quiet = true; P.kang.tx = HONG[0] - 2.4; P.kang.tz = HONG[1] + 1.6;
      P.sot = ppl.cast('sot', SPOTS[1].x - 2, SPOTS[1].z + 1.5, -Math.PI / 2); P.sot.pose = 'kneel';
      P.dok = ppl.cast('dok', 179, 268, Math.PI); P.dok.quiet = true; P.dok.speed = 3.2;
      P.gu = ppl.cast('gu', 178, 259, Math.PI / 2); P.gu.quiet = true; P.gu.look = 'me';
      P.bok = ppl.cast('bok', 176.4, 261, Math.PI / 2); P.bok.look = 'me';
      P.bong = ppl.cast('bong', 178.2, 262.6, Math.PI / 2, { speed: 3.6 }); P.bong.look = 'me';
      P.teach = ppl.cast('teach', 192.5, 250, -Math.PI / 2); P.teach.look = 'me';
      P.kim = ppl.cast('kim', BYE[0] - 7, BYE[1] + 3.5, Math.PI); P.kim.look = 'me';
      P.kid1 = ppl.cast('kid', BYE[0] + 3.2, BYE[1] + 2.4, Math.PI * 1.2); P.kid2 = ppl.cast('kid', BYE[0] + 5, BYE[1] - 0.6, -Math.PI / 2); P.kid1.quiet = P.kid2.quiet = true;
      /* 부대(학교 앞 마당에 두 줄 — 훈련 발자국 위) */
      for (let i = 0; i < NT; i++) { const u = army.iaS[i % 3].add({ x: 175 + (i % 7) * 2.2, z: 249.5 + Math.floor(i / 7) * 3, ry: 0 }); st.troops.push({ u, tx: u.x, tz: u.z, sp: 2.6 + (i % 3) * 0.2 }); }
      /* 고리 */
      pad('hong', HONG[0], HONG[1] + 2.4, 0xffcf4d, 2.2);
      for (const k of Object.keys(PILES)) pad('p' + k, PILES[k].x + 2.2, PILES[k].z, 0xffcf4d, 1.8);
      pad('pack', PACK[0], PACK[1], 0x8ad08a, 2.6);
      for (const s of SPOTS) pad('e' + s.id, s.x, s.z, 0xff7a5a, 2.4);
      pad('gu', GU_DOOR[0], GU_DOOR[1], 0xffcf4d, 2.0); pad('floor', FLOOR[0], FLOOR[1], 0xffcf4d, 1.8); pad('stove', STOVE[0], STOVE[1], 0xff9a4a, 1.8);
      pad('bye', BYE[0] - 1.2, BYE[1] + 1.6, 0xffcf4d, 2.0);
      c.later(0.8, () => say('서리 내린 아침 — 하촌 쪽에서 누가 달려온다', null, 3.2));
      c.later(4.6, () => say('학교 마당의 홍범도(노란 고리)에게 가자', null, 3.4));
    },
    /* 가을 아침 빛: k 0(서리 · 해가 낮다) → 1(해가 조금 오른 아침) */
    light(k) { const m = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), k).getHex();
      c.setLight({ sun: [m(0xffd8b0, 0xfff0d8), 1.75 + k * 0.6], hemi: [m(0xcfdcf0, 0xeef0f2), 1.05 + k * 0.2, m(0x5a5040, 0x7a6a44)], fog: [m(0xd4dce4, 0xe6e2d8), 110 + k * 50, 520 + k * 120], sky: [m(0x6c98cc, 0x6aa0d8), m(0xe2e6ea, 0xf0e6d2), m(0xffd8a8, 0xfff0cc), [0.78, 0.16 + k * 0.2, 0.32], 0.55], clouds: [m(0xf4eee6, 0xffffff), 0.65], exp: 1.02 + k * 0.05 });
      ch.sunOff = [72, 30 + k * 30, 34]; },
    /* 가을: 노랗고 붉은 나무 · 마른 풀 · 서리 */
    dressAutumn() { const hs = c.VILLAGES.sang, near = (x, z, r) => hs.some((h) => dist(x, z, h[0], h[1]) < r);
      const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
      const free = (x, z, r) => !near(x, z, r) && dist(x, z, 186, 242) > 12 && !(x > 164 && x < 202 && z > 244 && z < 278) && !SPOTS.some((s) => dist(x, z, s.x, s.z) < 7) && dist(x, z, GU_DOOR[0], GU_DOOR[1]) > 8 && dist(x, z, BYE[0], BYE[1]) > 8 && Math.abs(c.mainD(x, z)[0]) > 4 && !NPATH.some((p, i) => i < 4 && dist(x, z, p[0], p[1]) < 7);
      const T = [{ n: c.firstArt('cs_birch', 'bo_birch'), t: { leaf: 0xe0b23a }, L: [] }, { n: c.firstArt('tree_a', 'bo_oak'), t: { leaf: 0xc8582a }, L: [] }, { n: c.firstArt('cs_larch', 'bo_larch'), t: { leaf: 0xd6a03c }, L: [] }, { n: c.firstArt('tree_b', 'cs_birch'), t: { leaf: 0xb8442a }, L: [] }];
      let k = 0; for (let i = 0; i < 900 && k < 46; i++) { const a = hash(i) * 6.283, r = 34 + hash(i + 50) * 34, x = 184 + Math.cos(a) * r * 0.9, z = 222 + Math.sin(a) * r * 1.15; if (!free(x, z, 10) || c.slopeAt(x, z) > 0.9) continue; T[k % 4].L.push([x, H(x, z) - 0.2, z, 0.85 + hash(i + 9) * 0.4, hash(i + 3) * 6]); k++; }
      for (const [x, z] of [[178, 166], [172, 152], [158, 132], [150, 112], [190, 172], [168, 146]]) T[(x + z) % 4].L.push([x + 5, H(x + 5, z) - 0.2, z, 1, x]);   /* 북쪽 산길 가 */
      for (const q of T) if (has(q.n) && q.L.length) c.artInst(scene, q.n, q.L, q.t);
      const gr = c.firstArt('cs_grass_dry', 'grass_a'), bu = c.firstArt('cs_bush_dry', 'bush'), G = [], B = [];
      for (let i = 0; i < 400 && G.length < 90; i++) { const x = 150 + hash(i + 700) * 72, z = 166 + hash(i + 900) * 112; if (!free(x, z, 6) || c.slopeAt(x, z) > 1.1) continue; if (G.length % 4 === 3 && B.length < 22) B.push([x, H(x, z), z, 0.8 + hash(i) * 0.5, hash(i + 1) * 6]); else G.push([x, H(x, z), z, 0.8 + hash(i) * 0.6, hash(i + 2) * 6]); }
      if (has(gr)) c.artInst(scene, gr, G, { leaf: 0xc8a250 }); if (has(bu) && B.length) c.artInst(scene, bu, B, { leaf: 0xb06a32 });
      /* 서리: 땅에 흰 얼룩 — 해가 오르면 녹는다(한 재질을 같이 써서 한 번에 옅어진다) */
      const tex = canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 8, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(0.7, 'rgba(240,246,255,.5)'); r.addColorStop(1, 'rgba(240,246,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(0,0,0,${0.2 + Math.random() * 0.5})`; g.fillRect(Math.random() * 128, Math.random() * 128, 2 + Math.random() * 5, 2 + Math.random() * 5); } });
      st.frost = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.62, color: 0xf2f6ff, polygonOffset: true, polygonOffsetFactor: -2 });
      for (let i = 0, n = 0; i < 300 && n < 44; i++) { const x = 150 + hash(i + 1300) * 70, z = 168 + hash(i + 1500) * 108; if (near(x, z, 5) || c.slopeAt(x, z) > 0.16) continue; const r = 3 + hash(i + 1700) * 4, m = new THREE.Mesh(new THREE.CircleGeometry(r, 18), st.frost); m.rotation.x = -Math.PI / 2; m.rotation.z = hash(i) * 6; m.position.set(x, H(x, z) + 0.06, z); m.renderOrder = 1; scene.add(m); n++; } },
    /* 곳간 · 짐 셋 · 지게 둘 */
    dressYard() { const shed = c.firstArt('bo_shed', 'cs_loghouse'); if (has(shed)) c.putArt(shed, STORE[0] - 1.5, STORE[1], Math.PI / 2, 0.95);
      for (const k of Object.keys(PILES)) { const p = PILES[k]; st.piles[k] = { left: 2, got: 0, m: [ch.bundleAt(k, p.x - 0.2, p.z - 1.1, 0, 1.5), ch.bundleAt(k, p.x + 0.2, p.z + 1.1, 0, 1.5)], slot: -1 }; }
      const jg = c.firstArt('bo_jige', 'jige'); st.slotP = [[PACK[0] - 1.6, PACK[1] - 0.4], [PACK[0] + 1.6, PACK[1] + 0.4]]; st.slotM = [[], []];
      if (has(jg)) for (const [x, z] of st.slotP) c.putArt(jg, x, z + 0.9, Math.PI, 1); },
    /* 한 짐 = 작은 것 두세 개를 묶은 덩이(쌀자루 셋 · 이불과 말이 · 탄약 상자 셋) */
    bundle(k) { const p = PILES[k], g = new THREE.Group(), L = { rice: [[-0.28, 0, 0, 0], [0.28, 0, 0.05, 0.3], [0, 0.55, 0, 1.2]], coat: [[0, 0, 0, 0], [0, 0.58, 0, 1.57, 1]], ammo: [[0, 0, -0.2, 0], [0, 0, 0.22, 0], [0, 0.33, 0, 1.57]] }[k];
      for (const [x, y, z, r, alt] of L) { const n = alt && has(p.art[1]) ? p.art[1] : c.firstArt(...(p.pre || []), ...p.art); let m; if (has(n)) m = c.art(n, n === 'y_coat_bundle' ? { cloth: 0xd9d0bc } : {}); else { m = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.42, 0.45), new THREE.MeshStandardMaterial({ color: p.col, roughness: 0.9 })); m.position.y = 0.21; const q = new THREE.Group(); q.add(m); m = q; } m.position.x += x; m.position.y += y; m.position.z += z; m.rotation.y = r; g.add(m); }
      return g; },
    bundleAt(k, x, z, up = 0, s = 1.2) { const m = ch.bundle(k); m.scale.setScalar(s); m.position.set(x, H(x, z) + up * 0.75 * s, z); m.rotation.y = x * 0.7; scene.add(m); return m; },
    /* 흔적 넷의 모습 */
    dressSpots() { const flat = (x, z, w, h, tex, op = 0.9) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: op, polygonOffset: true, polygonOffsetFactor: -3 })); m.rotation.x = -Math.PI / 2; m.position.set(x, H(x, z) + 0.08, z); m.renderOrder = 2; scene.add(m); return m; };
      const V = {};
      /* 훈련 발자국: 줄 맞춘 발자국 */
      const fp = canvasTex(256, 160, (g) => { g.fillStyle = 'rgba(70,52,34,.55)'; for (let r = 0; r < 4; r++) for (let i = 0; i < 18; i++) { const x = 10 + i * 13.5 + (r % 2) * 5, y = 22 + r * 36 + (i % 2) * 8; g.beginPath(); g.ellipse(x, y, 3.2, 6, 0.1, 0, 6.28); g.fill(); } g.strokeStyle = 'rgba(90,66,40,.35)'; g.lineWidth = 3; for (let r = 0; r < 4; r++) { g.beginPath(); g.moveTo(4, 26 + r * 36); g.lineTo(252, 26 + r * 36); g.stroke(); } });
      V.drill = { a: [flat(SPOTS[0].x, SPOTS[0].z, 11, 6.5, fp, 0.95)] };
      /* 큰 솥 자리: 불 · 솥 · 연기(퍼프) */
      const s1 = SPOTS[1], fire = c.firstArt('cs_fire', 'bonfire'), cold = c.firstArt('cs_fire_cold', 'firewood'), pot = c.firstArt('cs_tripod_pot', 'gamasot');
      V.fire = { a: [has(fire) ? c.putArt(fire, s1.x, s1.z, 0, 1) : null, has(pot) ? c.putArt(pot, s1.x + 0.1, s1.z, 0.4, 1) : null].filter(Boolean), cold: has(cold) ? c.putArt(cold, s1.x, s1.z, 0, 1) : null };
      if (V.fire.cold) V.fire.cold.visible = false;
      const glowT = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,200,120,1)'); r.addColorStop(0.5, 'rgba(255,140,60,.45)'); r.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
      V.fire.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); V.fire.glow.position.set(s1.x, H(s1.x, s1.z) + 0.7, s1.z); V.fire.glow.scale.set(3, 3, 1); scene.add(V.fire.glow);
      const mound = model('y_mound_fire') || new THREE.Mesh(new THREE.SphereGeometry(1.3, 14, 8), new THREE.MeshStandardMaterial({ color: 0x7a5c3c, roughness: 1 })); mound.scale.set(1, 0.001, 1); mound.visible = false; mound.position.set(s1.x, H(s1.x, s1.z), s1.z); scene.add(mound); V.fire.mound = mound;   /* 덮기 전에는 안 보인다(납작한 흙 판이 비탈에 반쯤 비치던 것) */
      /* 총 걸이 + 긁힌 자국 */
      const s2 = SPOTS[2], rk = c.firstArt('cs_saddle_rack', 'ga_hurdle', 'bo_fence'), scr = canvasTex(128, 128, (g) => { g.strokeStyle = 'rgba(60,44,28,.6)'; g.lineWidth = 3; for (let i = 0; i < 16; i++) { const x = 20 + Math.random() * 88, y = 20 + Math.random() * 88; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6 + Math.random() * 10, y + 2 + Math.random() * 4); g.stroke(); } g.fillStyle = 'rgba(60,44,28,.5)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(24 + i * 16, 64, 4, 0, 6.28); g.fill(); } });
      V.rack = { a: [has(rk) ? c.putArt(rk, s2.x, s2.z, 0.3, 1) : null, flat(s2.x, s2.z, 4.5, 4.5, scr, 0.95)].filter(Boolean) };
      /* 빈 구덩이: 검은 구멍 · 흙더미 · 뚜껑 */
      const s3 = SPOTS[3], pf = pitFloor(0x2a2016), hole = pf || new THREE.Mesh(new THREE.CircleGeometry(1.35, 20), new THREE.MeshStandardMaterial({ color: 0x2a2016, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3 })); if (!pf) hole.rotation.x = -Math.PI / 2; hole.position.set(s3.x, H(s3.x, s3.z) + 0.07, s3.z); scene.add(hole);
      const rim = model('y_pit_rim', {}, { shadow: false }); if (rim) { rim.position.set(s3.x, H(s3.x, s3.z) + 0.03, s3.z); scene.add(rim); }
      const heap = model('y_heap') || new THREE.Mesh(new THREE.SphereGeometry(1.1, 12, 8), new THREE.MeshStandardMaterial({ color: 0x86643e, roughness: 1 })); heap.scale.set(1.2, 0.5, 1); heap.position.set(s3.x + 2.2, H(s3.x + 2.2, s3.z + 0.6), s3.z + 0.6); scene.add(heap);
      const lid = c.firstArt('cs_crate', 'bo_ammo_box'), lidM = has(lid) ? c.putArt(lid, s3.x - 1.8, s3.z - 1, 0.6, 0.8) : null;
      V.cache = { hole, heap, rim, a: [lidM].filter(Boolean) };
      st.V = V; },
    /* 채우기 3: 마감 둘(짐 · 흔적) · 남쪽 길 먼지(멀리) */
    clock() { if (st.ph === 'carry') return { id: 'b31carry', what: '부대가 짐을 꾸려 떠나기까지', left: CT - st.ct, total: CT, loss: '다 못 나른 짐은 두고 간다', who: '홍범도', hurry: '짐을 서두르게 — 곧 떠나네' };
      if (st.ph === 'erase') return { id: 'b31erase', what: '부대가 떠나기까지 — 흔적 지우기', left: ET - st.et, total: ET, loss: '못 지운 흔적마다 👣 +6 — 겨울에 이 마을이 먼저 위험해진다', who: '홍범도', hurry: '가까운 것부터 지우게!' }; return null; },
    dustAt() { const k = clamp(st.et / ET, 0, 1); return [176 + k * 2, 668 - k * 150]; },
    threats() { if (st.ph !== 'erase') return null; const p = ch.dustAt(); return [{ name: '남쪽 길 먼지 — 마을 어귀', ic: '🌫', x: p[0], z: p[1], d: dist(p[0], p[1], c.JANG[0], c.JANG[1]), sub: '무엇이 오는지는 아직 모른다', near: st.et > ET * 0.66, mini: '먼지' }]; },
    dustStep(dt) { if (st.ph !== 'erase') return; st.dustT = (st.dustT || 0) - dt; if (st.dustT > 0) return; st.dustT = 0.35; const p = ch.dustAt();
      for (let i = 0; i < 2; i++) fx.puff(p[0] + (Math.random() - 0.5) * 10, H(p[0], p[1]) + 1 + Math.random() * 2, p[1] + Math.random() * 8, { size: 7, life: 3.6, vy: 1.2, grow: 1.6, col: 0xcbb68e, op: 0.42 }); },
    timeK() { if (st.ph === 'carry') return clamp(1 - st.ct / CT, 0, 1); if (st.ph === 'erase') return clamp(1 - st.et / ET, 0, 1); return clamp(1 - st.t / LEN, 0, 1); },
    update(dt) {
      st.t += dt; ch.dustStep(dt);
      /* 짐을 지면 느리다 — 엔진이 옮긴 걸음을 줄인다(뛰어도 빨라지지 않는다) */
      if (st.prev && st.load) { const dx = S.px - st.prev[0], dz = S.pz - st.prev[1]; if (dx || dz) { const k = S.running ? 0.4 : 0.64; S.px = st.prev[0] + dx * k; S.pz = st.prev[1] + dz * k; } }
      st.prev = [S.px, S.pz];
      const li = Math.floor(st.t / 4); if (li !== st.lightI) { st.lightI = li; ch.light(clamp(st.t / 300, 0, 1)); }
      if (st.frost) st.frost.opacity = 0.62 * clamp(1 - st.t / 170, 0, 1);
      const tm = $('time').firstChild, lab = { brief: '서리 내린 아침 ', talk: '서리 내린 아침 ', carry: '짐 꾸리기 ', erase: '떠날 때까지 ', hide: '남는 사람들 ', bye: '떠나는 아침 ', leave: '떠나는 아침 ', done: '떠나는 아침 ' }[st.ph]; if (tm && tm.textContent !== lab) tm.textContent = lab;
      /* 큰 솥 자리 연기 */
      const V = st.V; if (V && !st.erased.has('fire')) { st.puffT = (st.puffT || 0) - dt; if (st.puffT <= 0) { st.puffT = 0.45; fx.puff(SPOTS[1].x + (Math.random() - 0.5) * 0.6, H(SPOTS[1].x, SPOTS[1].z) + 1.2, SPOTS[1].z, { size: 1.1, life: 3, vy: 1.3, grow: 2.4, col: 0xd8d4cc, op: 0.42 }); } V.fire.glow.material.opacity = 0.7 + Math.sin(S.t * 9) * 0.15; }
      ch.fade(dt);
      /* 부대 걸음 */
      for (const q of st.troops) { const u = q.u; if (st.ph === 'leave') continue; const d = dist(u.x, u.z, q.tx, q.tz); if (d > 0.25) { const v = Math.min(d, q.sp * dt); u.x += (q.tx - u.x) / d * v; u.z += (q.tz - u.z) / d * v; u.ry = Math.atan2(q.tx - u.x, q.tz - u.z); } else if (q.ry != null) u.ry += (q.ry - u.ry) * Math.min(1, dt * 3); }
      if (st.ph === 'brief') ch.briefStep(dt);
      else if (st.ph === 'talk') { st.tt += dt; if (st.tt > 13.5) ch.startCarry(); }
      else if (st.ph === 'carry') ch.carryStep(dt);
      else if (st.ph === 'erase') ch.eraseStep(dt);
      else if (st.ph === 'hide') ch.hideStep(dt);
      else if (st.ph === 'bye') ch.byeStep(dt);
      else if (st.ph === 'leave') ch.leaveStep(dt);
      else if (st.ph === 'done') { st.endT += dt; if (st.endT > 0.6) ch.finish(); }
      /* 고르기 판이 너무 오래 열려 있으면(가만히) 마을 사람이 대신 정한다 */
      if (c.choosing()) { st.chT += dt; if (st.chT > 20 && st.chDef) { const f = st.chDef; st.chDef = null; st.chT = 0; c.closeChoice(); f(true); } } else st.chT = 0;
      /* 고리 */
      pads.hong.m.visible = st.ph === 'brief';
      for (const k of Object.keys(PILES)) pads['p' + k].m.visible = st.ph === 'carry' && !st.load && ch.canLift(k);
      pads.pack.m.visible = st.ph === 'carry' && !!st.load;
      for (const s of SPOTS) pads['e' + s.id].m.visible = st.ph === 'erase' && !st.erased.has(s.id);
      pads.gu.m.visible = st.ph === 'hide' && !st.asked; pads.floor.m.visible = st.ph === 'hide' && st.decided && st.need.floor && !st.did.floor; pads.stove.m.visible = st.ph === 'hide' && st.decided && st.need.stove && !st.did.stove;
      pads.bye.m.visible = st.ph === 'bye';
      ch.spot();
      S.tension = st.ph === 'erase' ? clamp((st.et - ET * 0.6) / (ET * 0.4), 0, 0.5) : 0;
    },
    /* 지운 흔적은 눈에 보이게 사라진다 */
    fade(dt) { const V = st.V; if (!V) return; const k = Math.min(1, dt * 1.6);
      if (st.erased.has('drill')) for (const m of V.drill.a) m.material.opacity += (0 - m.material.opacity) * k;
      if (st.erased.has('fire')) { V.fire.glow.material.opacity += (0 - V.fire.glow.material.opacity) * k; V.fire.mound.visible = true; V.fire.mound.scale.y += (0.32 - V.fire.mound.scale.y) * k; }
      if (st.erased.has('rack')) for (const m of V.rack.a) { if (m.material && m.material.transparent) m.material.opacity += (0 - m.material.opacity) * k; else { m.position.y -= dt * 0.8; if (m.position.y < H(SPOTS[2].x, SPOTS[2].z) - 2) m.visible = false; } }
      if (st.erased.has('cache')) { V.cache.hole.material.color.lerp(new THREE.Color(0x8a6a3e), k); V.cache.heap.scale.y += (0.06 - V.cache.heap.scale.y) * k; if (V.cache.rim) V.cache.rim.scale.y += (0.04 - V.cache.rim.scale.y) * k; } },
    /* ───── 1. 학교 마당 — 소식 ───── */
    briefStep() { if (!st.kangIn && dist(P.kang.x, P.kang.z, P.kang.tx, P.kang.tz) < 1.2) { st.kangIn = true; P.kang.look = 'me'; ppl.talk(P.kang, '헉, 헉… 큰일이오!', 2.6); }
      if (st.t > 18 && st.kangIn && !c.choosing()) { st.help.call = 1; ch.talk(); } },
    talk() { if (st.ph !== 'brief') return; st.ph = 'talk'; st.tt = 0; const T = S.tags, win = T.win != null ? T.win : 0.6, upAll = T.upAll || 12, upN = T.upN != null ? T.upN : upAll;
      if (!st.kangIn) { P.kang.x = P.kang.tx; P.kang.z = P.kang.tz; st.kangIn = true; }
      cmd('강 포수', '큰 군대가 두만강을 건너 간도로 들어온다 하오. 마을마다 뒤진다오!', 4);
      c.later(4.2, () => cmd('홍범도', '봉오동에서 진 놈들이 크게 온다. 우리가 남으면 마을이 다친다. 오늘 숲으로 간다.', 4.4));
      c.later(8.6, () => { ppl.talk(P.gu, win >= 0.7 ? '봉오동 소식에 온 간도가 어깨를 폈는데… 그래서 더 크게 오는구려.' : '그 여름을 함께 버텼소. 우리 걱정은 말고 가시오.', 3.8);
        ppl.talk(P.bok, upN >= upAll - 1 ? '지난여름처럼, 우리는 우리대로 숨을 데가 있소.' : '…이번엔 우리도 미리 조심하리다.', 3.8); });
      c.later(10.4, () => cmd('홍범도', '곳간 짐은 지게 둘뿐이네. 무엇을 지고 갈지 — 자네가 정하게.', 3.2)); },
    cine() { if (st.ph === 'talk') return { pos: [196, H(196, 273) + 6.5, 273], look: [183, H(183, 257) - 2.6, 257], fov: 44 };
      if (st.ph === 'leave' || st.ph === 'done') { const k = clamp(st.lt / 9, 0, 1), tall = innerWidth < innerHeight; return { pos: [198 - k * 4, H(198, 206) + 11 + k * 5, 206 - k * 6], look: tall ? [181 - k * 5, H(181, 178) + 1, 178 - k * 14] : [176 - k * 6, H(176, 160) + 4, 160 - k * 12], fov: tall ? 56 : 46 }; }
      return null; },
    /* ───── 2. 무엇을 지고 갈까 ───── */
    startCarry() { if (st.ph !== 'talk') return; st.ph = 'carry'; st.ct = 0; SFX.page();
      card('무엇을 지고 갈까', '쌀 · 겨울옷 · 탄약 — 지게는 둘이다', 3.6, '🎒 짐 꾸리기');
      say('곳간 앞(노란 고리)에서 한 짐씩 지고 오른쪽 지게(초록 고리)까지 — 처음 진 짐 둘로 정해진다', null, 5); },
    canLift(k) { const p = st.piles[k]; return st.ph === 'carry' && p.left > 0 && (st.slots.includes(k) || st.slots.length < 2); },
    pileAt() { for (const k of Object.keys(PILES)) if (dist(S.px, S.pz, pads['p' + k].x, pads['p' + k].z) < 2.2) return k; return null; },
    claim(k, who) { if (st.slots.includes(k)) return; st.slots.push(k); st.piles[k].slot = st.slots.length - 1; const p = PILES[k];
      if (st.slots.length === 1) say(`${p.ic} ${p.name}을(를) 골랐다 — 지게 하나는 ${p.name}${who ? '(덕보가 진다)' : ''} · 하나 더 고르자`, null, 3.6);
      else { const left = Object.keys(PILES).find((q) => !st.slots.includes(q)); say(`둘 다 골랐다 — ${PILES[left].ic} ${PILES[left].name}은(는) 두고 간다`, null, 3.6); SFX.drum(0.3); } },
    lift(k) { if (!ch.canLift(k) || st.load) return; ch.claim(k); const p = st.piles[k]; p.left--; const m = p.m.pop(); if (m) scene.remove(m); st.lifts++; ch.setLoad(k); SFX.rustle();
      say(st.lifts === 1 ? '짐을 지면 걸음이 느리다 — 뛰어도 그리 빨라지지 않는다' : `${PILES[k].ic} ${PILES[k].name} 한 짐 — 지게까지`, st.lifts === 1 ? 'load1' : null, 2.6); },
    setLoad(k) { if (st.loadM) { c.me.remove(st.loadM); st.loadM = null; } st.load = k; if (!k) return; const m = ch.bundle(k); m.position.set(0, 1.0, -0.5); m.scale.setScalar(0.8); c.me.add(m); st.loadM = m; },
    deliver(k) { const p = st.piles[k]; p.got++; const [x, z] = st.slotP[p.slot]; const m = ch.bundleAt(k, x + (p.got - 1) * 0.2, z + (p.got - 1) * 0.9, 0, 1.3); st.slotM[p.slot].push(m); SFX.knock();
      if (p.got >= 2) say(`${PILES[k].ic} ${PILES[k].name} 두 짐을 다 꾸렸다`, null, 2.4);
      if (st.slots.length === 2 && st.slots.every((q) => st.piles[q].got >= 2)) c.later(0.8, () => ch.finishCarry(false)); },
    drop() { const k = st.load; if (!k) return; ch.setLoad(null); ch.deliver(k); },
    carryStep(dt) { st.ct += dt;
      /* 덕보: 한참 아무 짐도 안 지면 쌀을 대신 진다(두 짐까지 · 배고픔 +4) */
      if (!st.dok && st.ct > 42 && st.lifts === 0) { const k = st.slots.find((q) => st.piles[q].left > 0) || (st.slots.length < 2 ? (st.piles.rice.left > 0 ? 'rice' : Object.keys(PILES).find((q) => st.piles[q].left > 0)) : null);
        if (k) { st.dok = { k, n: 0, st: 'toPile', w: 0 }; st.help.dok = 1; ppl.talk(P.dok, `내가 ${PILES[k].name}을(를) 지겠네!`, 3); band('hunger', 4, '덕보가 혼자 짐을 지느라 힘을 뺐다'); } }
      if (st.dok) ch.dokStep(dt);
      if (st.load && dist(S.px, S.pz, PACK[0], PACK[1]) > 3 && st.ct > CT - 15) say('서두르자 — 부대가 곧 떠난다!', 'hurryC', 2.4);
      if (st.ct > CT && !c.choosing()) ch.finishCarry(true); },
    dokStep(dt) { const d = st.dok, p = P.dok, pl = st.piles[d.k];
      if (d.st === 'toPile') { p.tx = PILES[d.k].x + 1.6; p.tz = PILES[d.k].z; if (pl.left <= 0 || (!st.slots.includes(d.k) && st.slots.length >= 2)) { d.st = 'rest'; return; } if (dist(p.x, p.z, p.tx, p.tz) < 0.8) { d.w += dt; if (d.w > 0.9) { d.w = 0; ch.claim(d.k, true); pl.left--; const m = pl.m.pop(); if (m) scene.remove(m); d.m = ch.bundle(d.k); d.m.position.set(0, 1.0, -0.5); d.m.scale.setScalar(0.8); p.m.add(d.m); d.st = 'toPack'; p.speed = 2.2; } } }
      else if (d.st === 'toPack') { p.tx = PACK[0] - 2.4; p.tz = PACK[1] + 1.4; if (dist(p.x, p.z, p.tx, p.tz) < 0.8) { p.m.remove(d.m); d.m = null; ch.deliver(d.k); d.n++; p.speed = 3.2; d.st = d.n >= 2 ? 'rest' : 'toPile'; } }
      else { p.tx = 179; p.tz = 270; } },
    finishCarry(late) { if (st.ph !== 'carry') return; st.carry = st.slots.filter((k) => st.piles[k].got >= 2);
      c.clockEnd('b31carry', !late && st.carry.length >= 2, { k: clamp(1 - st.ct / CT, 0, 1), who: '덕보', line: '다 실었다! 허리 한 번 펴자', lost: '다 꾸리지 못한 짐은 두고 간다', road: '가진 것만으로 숲까지 가야 한다' });
      const half = st.slots.filter((k) => st.piles[k].got < 2 && st.piles[k].got + (st.load === k ? 1 : 0) > 0);
      if (st.load) ch.setLoad(null); if (st.dok && st.dok.m) { P.dok.m.remove(st.dok.m); st.dok.m = null; } if (st.dok) st.dok.st = 'rest';
      S.tags.carry = st.carry.slice();
      if (st.carry.includes('rice')) band('hunger', -12, '쌀을 지고 간다 — 숲에서 먹을 것');
      if (st.carry.includes('ammo')) band('ammo', 15, '탄약을 지고 간다');
      const names = st.carry.map((k) => PILES[k].ic + ' ' + PILES[k].name).join(' · ') || '없음', left = Object.keys(PILES).filter((k) => !st.carry.includes(k)).map((k) => PILES[k].name).join(' · ');
      card(late ? '시간이 다 됐다 — 꾸린 것만 진다' : '지고 갈 것', `${names}${left ? ` — ${left}은(는) 두고 간다` : ''}`, 4.2, '🎒 지게 둘');
      if (half.length) c.later(0.2, () => say(`반만 꾸린 ${half.map((k) => PILES[k].name).join(' · ')}은(는) 두고 간다`, null, 3));
      ch.startErase(); },
    /* ───── 3. 흔적 지우기 ───── */
    startErase() { st.ph = 'erase'; st.et = 0; SFX.drum(0.4);
      /* 부대가 마을 끝 산길 어귀로 줄을 선다 */
      st.troops.forEach((q, i) => { const row = Math.floor(i / 2), side = i % 2 ? 0.8 : -0.8, s = 3 + row * 1.9, [x, z, ry] = NP.at(s); q.tx = x + Math.cos(ry) * side; q.tz = z - Math.sin(ry) * side; q.ry = ry; q.s0 = s; q.side = side; });
      const [hx, hz] = NP.at(19); P.hong.tx = hx; P.hong.tz = hz; P.hong.speed = 2.8; P.hong.look = null; P.dok.tx = 179; P.dok.tz = 270;
      P.gu.tx = GU_DOOR[0] + 0.6; P.gu.tz = GU_DOOR[1] - 0.4; P.gu.speed = 2.2; P.gu.look = 'me'; P.teach.tx = GU_DOOR[0] + 0.8; P.teach.tz = GU_DOOR[1] + 2.4; P.teach.speed = 2.4;
      P.bok.tx = BYE[0] + 2.4; P.bok.tz = BYE[1] + 1.4; P.bok.speed = 2.4; P.bong.tx = BYE[0]; P.bong.tz = BYE[1]; P.sot.tx = 182; P.sot.tz = 192; P.sot.pose = 'stand'; P.sot.speed = 2.6;
      c.later(4.4, () => cmd('홍범도', '우리가 있던 자리를 지우게. 남는 사람들을 위해서.', 3.6));
      c.later(8.2, () => say('빨간 고리 넷 — 마당 발자국 · 큰 솥 자리 · 총 걸이 · 빈 구덩이. 고리에 가만히 서면 지운다', null, 4.6));
      ch.gapUi(); },
    gapUi() { const g = $('gap'); if (innerWidth < 600) { g.style.bottom = 'auto'; g.style.top = '186px'; g.querySelector('.fl').style.display = 'none'; } g.style.setProperty('--a', '0%'); g.style.setProperty('--b', '76%'); g.style.setProperty('--ic', "'🚶'"); g.querySelector('.z0').textContent = '지금'; g.querySelector('.z1').textContent = ''; g.querySelector('.z2').textContent = '떠난다'; g.querySelector('.fl').textContent = ''; },
    spotAt() { for (const s of SPOTS) if (!st.erased.has(s.id) && dist(S.px, S.pz, s.x, s.z) < 2.4) return s; return null; },
    erase(s, who) { if (st.erased.has(s.id) || st.ph !== 'erase') return; st.erased.add(s.id); SFX.rustle(); band('trace', -4, `${s.name}을(를) 지웠다`);
      for (let i = 0; i < 5; i++) fx.puff(s.x + (Math.random() - 0.5) * 3, H(s.x, s.z) + 0.4, s.z + (Math.random() - 0.5) * 3, { size: 1.4, life: 1.6, vy: 0.5, grow: 2, col: 0xb89a70, op: 0.55 });
      const V = st.V; if (s.id === 'fire') { for (const m of V.fire.a) m.visible = false; if (V.fire.cold) V.fire.cold.visible = true; P.sot.pose = 'stand'; }
      if (s.id === 'cache') for (const m of V.cache.a) m.visible = false;
      say(`${who ? who + '이(가) ' : ''}${s.done} (${st.erased.size}/${SPOTS.length})`, null, 2.6);
      if (st.erased.size >= SPOTS.length) ch.finishErase(); },
    eraseStep(dt) { st.et += dt;
      /* 봉이: 한참 하나도 못 지우면 마당 발자국을 대신 쓴다 */
      if (!st.help.bong && st.et > 24 && st.erased.size === 0) { st.help.bong = 1; P.bong.tx = SPOTS[0].x + 1; P.bong.tz = SPOTS[0].z + 1; P.bong.speed = 4; ppl.talk(P.bong, '마당은 내가 쓸게요!', 2.6); }
      if (st.help.bong === 1 && dist(P.bong.x, P.bong.z, SPOTS[0].x + 1, SPOTS[0].z + 1) < 1) { st.help.bong = 2; ch.erase(SPOTS[0], '봉이'); P.bong.tx = BYE[0]; P.bong.tz = BYE[1]; P.bong.speed = 3.6; }
      const g = $('gap'), k = clamp(st.et / ET, 0, 1), left = Math.max(0, Math.ceil(ET - st.et)); g.style.display = 'block'; g.querySelector('.mk').style.left = k * 100 + '%'; g.querySelector('.fire').style.width = (1 - k) * 100 + '%'; g.className = 'gauge ' + (left <= 15 ? 'near' : 'ok');
      const lt = `부대가 떠나기까지 ${left}초`, fl = `👣 지운 흔적 ${st.erased.size}/${SPOTS.length} — 못 지운 곳마다 흔적 +6`; if (g.querySelector('.lt').textContent !== lt) g.querySelector('.lt').textContent = lt; if (g.querySelector('.fl').textContent !== fl) g.querySelector('.fl').textContent = fl;
      if (left <= 15) say('부대가 곧 떠난다 — 가까운 흔적부터!', 'hurryE', 2.6);
      if (st.et > ET) ch.finishErase(); },
    finishErase() { if (st.ph !== 'erase') return; const left = SPOTS.filter((s) => !st.erased.has(s.id));
      if (left.length) band('trace', left.length * 6, `못 지운 흔적 ${left.length}곳 — ${left.map((s) => s.name).join(' · ')}`);
      S.tags.erased = st.erased.size; S.tags.eraseAll = SPOTS.length; $('gap').style.display = 'none';
      c.clockEnd('b31erase', !left.length, { k: clamp(1 - st.et / ET, 0, 1), who: '홍범도', line: '됐네 — 빈 마을처럼 보이겠지', lost: `못 지운 흔적 ${left.length}곳 — ${left.map((s) => s.name).join(' · ')} (👣 +${left.length * 6})`, road: '겨울에 이 마을이 먼저 위험해진다 — 그때 더 빨리 달려야 한다', warm: '구장 — 「고맙네. 이제 남는 우리 몫은 우리가 지키겠네」' });
      if (left.length) card('부대가 떠날 때가 됐다', `못 지운 것 — ${left.map((s) => s.ic + ' ' + s.name).join(' · ')}`, 3.8, '👣 흔적'); else card('흔적을 다 지웠다', '빈 마을처럼 보인다 — 군인이 있었던 표시가 없다', 3.6, '👣 흔적');
      ch.startHide(); },
    /* ───── 4. 남는 사람들 — 숨길까, 태울까 ───── */
    startHide() { st.ph = 'hide'; st.ht = 0;
      c.later(1.2, () => cmd('홍범도', '마을 사람들은 남는다. 구장 댁에 들러, 남길 것과 없앨 것을 함께 정해 드리게.', 4.4));
      c.later(5.8, () => say('구장 댁 문간(노란 고리) — 남는 사람들을 돕자', null, 3.6)); },
    ask() { if (st.asked) return; st.asked = true; P.gu.look = 'me'; ppl.talk(P.teach, '아이들 우리말 책은 어찌할까요?', 3);
      ch.ask2('박 선생 — 「아이들 우리말 책은 어찌할까요?」', [
        { ic: '🪵', t: '마루 밑에 숨긴다', s: '봄이 오면 다시 꺼내 가르친다', gain: '🏘 마을 +4 · 학교가 이어진다', loss: '마루 밑까지 가서 넣어야 한다', fn: () => { st.books = 'hide'; ch.ledgerAsk(); } },
        { ic: '🔥', t: '아궁이에 태운다', s: '찾아낼 것이 하나도 없다', gain: '👣 흔적 −1', loss: '🏘 마을 −2 · 아이들이 책을 잃는다', fn: () => { st.books = 'burn'; ch.ledgerAsk(); } },
        { ic: '📚', t: '그대로 둔다', s: '책장에 꽂아 둔 채로', gain: '손이 덜 간다', loss: '👣 흔적 +3 — 적이 학교를 의심한다', fn: () => { st.books = 'leave'; band('trace', 3, '우리말 책을 그대로 두었다'); ch.ledgerAsk(); } }], '숨기면 아이들 공부가 이어지고, 태우면 아무것도 남지 않는다', () => { st.books = 'hide'; st.help.teach = 1; ch.ledgerAsk(); }); },
    ledgerAsk() { ppl.talk(P.gu, '봄에 쌀 낸 집 이름을 적은 명단은?', 3);
      ch.ask2('구장 — 「쌀 낸 집 이름을 적은 명단은?」', [
        { ic: '🔥', t: '아궁이에 태운다', s: '누가 도왔는지 아무도 모르게', gain: '🏘 마을 +3 · 👣 흔적 −2', loss: '봄의 기록이 사라진다', fn: () => { st.ledger = 'burn'; ch.decide(); } },
        { ic: '🪵', t: '마루 밑에 숨긴다', s: '기록은 남겨 두자', gain: '기록이 남는다', loss: '👣 흔적 +4 — 찾아내면 도운 집이 다 드러난다', fn: () => { st.ledger = 'hide'; ch.decide(); } },
        { ic: '🎒', t: '부대가 지고 간다', s: '마을에는 남기지 않는다', gain: '마을에서 찾을 것이 없다', loss: '🍚 배고픔 +3 — 짐이 늘었다', fn: () => { st.ledger = 'take'; band('hunger', 3, '명단까지 지고 간다'); ch.decide(); } }], '봄에 집집이 쌀 한 됫박씩 낸 그 명단이다', () => { st.ledger = 'burn'; st.help.gu = 1; ch.decide(); }); },
    ask2(q, opts, sub, def) { st.chDef = def; st.chT = 0; choose(q, opts.map((o) => ({ ...o, fn: () => { st.chDef = null; o.fn(); } })), sub); },
    decide() { st.decided = true; st.decT = 0; st.need.floor = st.books === 'hide' || st.ledger === 'hide'; st.need.stove = st.books === 'burn' || st.ledger === 'burn';
      const what = (v) => [st.books === v ? '우리말 책' : null, st.ledger === v ? '명단' : null].filter(Boolean).join('과 ');
      if (st.need.floor || st.need.stove) say([st.need.floor ? `${what('hide')}은(는) 마루 밑(노란 고리)에` : '', st.need.stove ? `${what('burn')}은(는) 아궁이(주황 고리)에` : ''].filter(Boolean).join(' · ') + ' — 고리에 가만히', null, 4.2);
      else ch.endHide(); },
    hideAt(key) { st.did[key] = true; const P0 = key === 'floor' ? FLOOR : STOVE;
      if (key === 'floor') { SFX.knock(); say(`마루 널을 들고 ${[st.books === 'hide' ? '우리말 책' : null, st.ledger === 'hide' ? '명단' : null].filter(Boolean).join('과 ')}을(를) 넣었다 — 다시 덮었다`, null, 3);
        if (st.books === 'hide') band('village', 4, '우리말 책을 마루 밑에 숨겼다 — 봄이면 다시 편다'); if (st.ledger === 'hide') band('trace', 4, '명단을 숨겼다 — 찾아내면 도운 집이 다 드러난다'); }
      else { fx.flash(P0[0], H(P0[0], P0[1]) + 0.6, P0[1], 1.6); for (let i = 0; i < 3; i++) fx.puff(P0[0], H(P0[0], P0[1]) + 1.2, P0[1], { size: 1.2, life: 2.2, vy: 1.2, col: 0xc8c4bc, op: 0.5 }); SFX.rustle();
        say(`아궁이에 넣었다 — 금세 재가 되었다`, null, 2.8); if (st.books === 'burn') { band('village', -2, '아이들이 우리말 책을 잃었다'); band('trace', -1, '찾아낼 책이 없다'); } if (st.ledger === 'burn') { band('village', 3, '도운 집 이름이 사라졌다 — 마을이 한숨 놓는다'); band('trace', -2, '명단을 태웠다'); } }
      if ((!st.need.floor || st.did.floor) && (!st.need.stove || st.did.stove)) ch.endHide(); },
    hideStep(dt) { st.ht += dt;
      /* 가만히: 한참 안 오면 구장이 혼자 정한다(마을 −2 · 숨긴 것은 내 몫이 아니다) */
      if (!st.asked && st.ht > 30 && !c.choosing()) { st.asked = true; st.help.alone = 1; st.books = 'hide'; st.ledger = 'burn'; band('village', -2, '구장과 박 선생이 우리끼리 정했다'); ppl.talk(P.gu, '바쁘시구려. 우리끼리 하리다 — 책은 숨기고 명단은 태우겠소.', 4); st.decided = true; st.need = {}; c.later(4.2, () => ch.endHide()); }
      if (st.decided && !st.help.alone) { st.decT += dt; if (st.decT > 24) { for (const k of ['floor', 'stove']) if (st.need[k] && !st.did[k]) { st.help[k] = 1; ppl.talk(P.gu, '그건 우리가 하겠소.', 2.4); ch.hideAt(k); } } } },
    endHide() { if (st.ph !== 'hide') return; const T = S.tags, alone = !!st.help.alone;
      const hidN = [st.books === 'hide' ? '학교 책' : null, st.ledger === 'hide' ? '쌀 낸 집 명단' : null].filter(Boolean);
      T.hid = !alone && hidN.length ? (st.books === 'hide' ? 'school' : 'ledger') : 0; T.hidName = !alone && hidN.length ? hidN.join(' · ') : '';
      st.ph = 'bye'; st.bt = 0; for (const p of [P.bok, P.kim, P.teach, P.bong]) p.quiet = true; P.gu.tx = BYE[0] - 3; P.gu.tz = BYE[1] + 2.6; P.gu.speed = 2.4; P.teach.tx = BYE[0] - 4.4; P.teach.tz = BYE[1] + 5; P.teach.speed = 2.4;
      cmd('홍범도', '다 됐으면 가세. 마을 끝에서 기다리네.', 3.2); c.later(3.4, () => say('마을 끝 — 봉이가 기다린다(노란 고리)', null, 3.2)); },
    /* ───── 5. 마을 끝 — 인사 ───── */
    byeStep(dt) { st.bt += dt; if (st.bt > 14) { P.bong.tx = S.px + 1; P.bong.tz = S.pz + 1; P.bong.speed = 3.4; if (dist(P.bong.x, P.bong.z, S.px, S.pz) < 2.4 || st.bt > 30) { st.help.byeBong = 1; ch.bye(); } } },
    bye() { if (st.ph !== 'bye') return; st.ph = 'farewell'; st.shoes = 1; const T = S.tags, win = T.win != null ? T.win : 0.6; P.bong.look = 'me';
      ppl.talk(P.bong, '형, 이거 신고 가요. 엄마가 밤새 삼았어요.', 3.4); say('봉이가 짚신 한 켤레를 주었다 — 숲길이 멀다', null, 3.4);
      c.later(3.4, () => ppl.talk(P.gu, win >= 0.7 ? '봉오동 이야기는 우리가 아이들에게 들려주리다. 봄에 또 보세.' : '몸조심하시오. 봄에 또 보세.', 3.6));
      c.later(7.2, () => ppl.talk(P.bok, st.books === 'hide' ? '책은 마루 밑에 잘 있소. 봄이면 다시 펴리다.' : '배곯지 말고 다니시오.', 3.2));
      c.later(9.8, () => { cmd('홍범도', '가자.', 2); ch.leave(); }); },
    leave() { st.ph = 'leave'; st.lt = 0; SFX.drum(0.35); P.hong.look = null; for (const p of [P.kid1, P.kid2, P.bong]) p.look = null; },
    leaveStep(dt) { st.lt += dt; const sp = 2.6;
      for (const q of st.troops) { const s = q.s0 + st.lt * sp, [x, z, ry] = NP.at(Math.min(NP.L, s)); q.u.x = x + Math.cos(ry) * q.side; q.u.z = z - Math.sin(ry) * q.side; q.u.ry = ry; }
      const [hx, hz] = NP.at(Math.min(NP.L, 19 + st.lt * sp)); P.hong.tx = hx; P.hong.tz = hz; P.hong.speed = sp + 0.4;
      for (const k of ['dok', 'sot']) { const [x, z] = NP.at(Math.max(0, st.lt * sp - (k === 'dok' ? 2 : 4))); P[k].tx = x; P[k].tz = z; P[k].speed = sp + 0.6; }
      P.kid1.pose = Math.sin(S.t * 6) > 0 ? 'kneel' : 'stand'; P.bong.ry += Math.sin(S.t * 5) * 0.02;
      if (st.lt > 9.5) { st.ph = 'done'; st.endT = 0; } },
    /* ───── 할 일 ───── */
    job() { if (c.choosing()) return null;
      if (st.ph === 'brief' && dist(S.px, S.pz, P.hong.x, P.hong.z) < 3.6) return st.kangIn ? { key: 'hong', need: 0.6, label: '홍범도 곁에 서기', fn: () => ch.talk() } : null;
      if (st.ph === 'carry') { if (!st.load) { const k = ch.pileAt(); if (k && ch.canLift(k)) return { key: 'lift' + k, need: 0.9, label: `${PILES[k].ic} ${PILES[k].name} 한 짐 지기`, fn: () => ch.lift(k) }; if (k && st.piles[k].left > 0 && !ch.canLift(k)) say('지게는 둘뿐 — 이 짐은 두고 간다', 'full', 2); }
        else if (dist(S.px, S.pz, PACK[0], PACK[1]) < 2.8) return { key: 'drop', need: 0.6, label: '지게에 내려놓기', fn: () => ch.drop() }; }
      if (st.ph === 'erase') { const s = ch.spotAt(); if (s) return { key: 'e' + s.id, need: 2.2, label: `${s.ic} ${s.verb}`, fn: () => ch.erase(s) }; }
      if (st.ph === 'hide') { if (!st.asked && dist(S.px, S.pz, P.gu.x, P.gu.z) < 3.4) return { key: 'gu', need: 0.8, label: '구장 할아버지께', fn: () => ch.ask() };
        if (st.decided) { if (st.need.floor && !st.did.floor && dist(S.px, S.pz, FLOOR[0], FLOOR[1]) < 2.2) return { key: 'floor', need: 1.8, label: '마루 널 들고 숨기기', fn: () => ch.hideAt('floor') };
          if (st.need.stove && !st.did.stove && dist(S.px, S.pz, STOVE[0], STOVE[1]) < 2.2) return { key: 'stove', need: 1.6, label: '아궁이에 넣기', fn: () => ch.hideAt('stove') }; } }
      if (st.ph === 'bye' && dist(S.px, S.pz, P.bong.x, P.bong.z) < 3.2) return { key: 'bong', need: 0.8, label: '봉이와 인사', fn: () => ch.bye() };
      return null; },
    tasks() { const L = [], ph = st.ph, after = (p) => ['brief', 'talk', 'carry', 'erase', 'hide', 'bye', 'farewell', 'leave', 'done'].indexOf(ph) > ['brief', 'talk', 'carry', 'erase', 'hide', 'bye', 'farewell', 'leave', 'done'].indexOf(p);
      const near = (list) => { let b = null, bd = 1e9; for (const q of list) { const d = dist(S.px, S.pz, q[0], q[1]); if (d < bd) { bd = d; b = q; } } return b; };
      L.push({ id: 'hong', req: true, t: '학교 마당 — 홍범도 곁으로', how: () => (st.kangIn ? '홍범도 곁(노란 고리)에 <b>가만히</b> — 강 포수가 소식을 가져왔다' : '하촌 쪽에서 누가 달려온다 — 홍범도 곁으로'), done: () => after('brief'), at: () => (ph === 'brief' ? [P.hong.x, P.hong.z] : null), tag: '🧔 홍범도' });
      const avail = Object.keys(PILES).filter((k) => ch.canLift(k)).map((k) => [pads['p' + k].x, pads['p' + k].z, k]);
      L.push({ id: 'carry', req: true, t: '무엇을 지고 갈까 — 지게 둘', n: () => [st.slots.filter((k) => st.piles[k].got >= 2).length, 2], how: () => (st.load ? `${PILES[st.load].ic} ${PILES[st.load].name}을(를) 지고 초록 고리 지게까지 — 지면 느리다` : st.slots.length < 2 ? '곳간 앞 짐에 <b>가만히</b> — 처음 진 짐 둘로 정해진다' : '고른 짐을 마저 나르자'), done: () => after('carry') && (st.carry || []).length >= 2, gone: () => after('carry') && (st.carry || []).length < 2,
        at: () => (ph !== 'carry' ? null : st.load ? PACK : (() => { const b = near(avail); return b ? [b[0], b[1]] : PACK; })()), tag: () => (st.load ? '🎒 지게' : (() => { const b = near(avail); return b ? `${PILES[b[2]].ic} ${PILES[b[2]].name}` : '🎒 지게'; })()) });
      const un = SPOTS.filter((s) => !st.erased.has(s.id)).map((s) => [s.x, s.z, s]);
      L.push({ id: 'erase', req: true, t: '떠나기 전에 흔적 지우기', n: () => [st.erased.size, SPOTS.length], how: () => { const b = near(un); return b ? `${b[2].ic} ${b[2].why} — 빨간 고리에 <b>가만히</b>` : ''; }, done: () => st.erased.size >= SPOTS.length, gone: () => after('erase') && st.erased.size < SPOTS.length, at: () => (ph === 'erase' ? (near(un) || [S.px, S.pz]).slice(0, 2) : null), tag: () => { const b = near(un); return b ? `${b[2].ic} ${b[2].name}` : ''; } });
      L.push({ id: 'gu', req: true, t: '남는 사람들 — 무엇을 숨기고 무엇을 태울까', how: '구장 댁 문간(노란 고리)에 <b>가만히</b> — 우리말 책과 명단을 함께 정한다', done: () => st.asked && (after('hide') || st.decided), at: () => (ph === 'hide' && !st.decided && !st.help.alone ? [P.gu.x, P.gu.z] : null), tag: '👴 구장 댁' });
      if (st.need.floor) L.push({ id: 'floor', req: true, t: '마루 밑에 숨기기', how: '마루 밑(노란 고리)에 <b>가만히</b>', done: () => !!st.did.floor, at: () => (ph === 'hide' && st.decided && !st.did.floor ? FLOOR : null), tag: '🪵 마루 밑' });
      if (st.need.stove) L.push({ id: 'stove', req: true, t: '아궁이에 태우기', how: '아궁이(주황 고리)에 <b>가만히</b>', done: () => !!st.did.stove, at: () => (ph === 'hide' && st.decided && !st.did.stove ? STOVE : null), tag: '🔥 아궁이' });
      if (ph === 'hide' && st.help.alone) L.push({ id: 'wait', req: true, t: '구장이 정하는 동안 기다리기', how: '구장과 박 선생이 책은 숨기고 명단은 태운다', done: () => after('hide'), at: () => [P.gu.x, P.gu.z], tag: '👴 구장' });
      L.push({ id: 'bye', req: true, t: '마을 끝 — 봉이와 인사', how: '봉이 곁(노란 고리)에 <b>가만히</b>', done: () => after('bye'), at: () => (ph === 'bye' ? [P.bong.x, P.bong.z] : null), tag: '🧒 봉이' });
      if (ph === 'farewell') L.push({ id: 'fw', req: true, t: '마을 사람들과 인사', how: '봉이 · 구장 · 복순 어멈이 배웅한다', done: () => false, at: () => [P.bong.x, P.bong.z], tag: '🧒 봉이' });
      return L; },
    /* 짐 셋 표(고르기 전에 얻는 것을 본다) */
    spot() { const el = $('spot'); if (st.ph !== 'carry' || c.choosing() || innerWidth < 600) { if (el.style.display !== 'none') el.style.display = 'none'; return; } el.style.display = 'block';
      const row = (k) => { const p = PILES[k], q = st.piles[k], chosen = st.slots.includes(k), out = !chosen && st.slots.length >= 2; return `<tr class="${out ? 'q' : ''}"><th>${p.ic} ${p.name}</th><td>${p.eff} · ${p.why} <small>${chosen ? `✔ 고름 · 지게에 ${q.got}/2` : out ? '두고 간다' : `${q.left}짐 남음`}</small></td></tr>`; };
      const h = `<b>🎒 지게는 둘 — 무엇을 지고 갈까 (${Math.max(0, Math.ceil(CT - st.ct))}초)</b><table>${['rice', 'coat', 'ammo'].map(row).join('')}</table>`; if (el._h !== h) { el.innerHTML = h; el._h = h; } },
    tags(put) { const ph = st.ph;
      if (ph === 'carry') { for (const k of Object.keys(PILES)) { const p = PILES[k], q = st.piles[k]; if (q.left <= 0) continue; const out = !st.slots.includes(k) && st.slots.length >= 2; put(p.x, H(p.x, p.z) + 2.2, p.z, `${p.ic} ${p.name}<small>${out ? '두고 간다' : `${q.left}짐 · ${p.eff}`}</small>`, out ? '' : 'good'); }
        put(PACK[0], H(PACK[0], PACK[1]) + 2.4, PACK[1], `🎒 지게<small>${st.slots.map((k) => `${PILES[k].ic}${st.piles[k].got}/2`).join(' ') || '0/2'}</small>`); }
      if (ph === 'erase') for (const s of SPOTS) if (!st.erased.has(s.id) && dist(S.px, S.pz, s.x, s.z) < 80) put(s.x, H(s.x, s.z) + 2.6, s.z, `${s.ic} ${s.name}`, 'hot');
      if (ph === 'hide' && st.decided) { if (st.need.floor && !st.did.floor) put(FLOOR[0], H(FLOOR[0], FLOOR[1]) + 2, FLOOR[1], '🪵 마루 밑'); if (st.need.stove && !st.did.stove) put(STOVE[0], H(STOVE[0], STOVE[1]) + 2, STOVE[1], '🔥 아궁이'); } },
    mini(g, k, X, Z) { const ph = st.ph;
      g.strokeStyle = 'rgba(255,220,140,.75)'; g.lineWidth = 2; g.setLineDash([4, 3]); g.beginPath(); NPATH.forEach((p, i) => (i ? g.lineTo(X(p[0]), Z(p[1])) : g.moveTo(X(p[0]), Z(p[1])))); g.stroke(); g.setLineDash([]);
      if (ph === 'carry') { for (const key of Object.keys(PILES)) { const p = PILES[key]; g.fillStyle = st.slots.includes(key) ? '#ffcf4d' : st.slots.length >= 2 ? '#777' : '#fff'; g.beginPath(); g.arc(X(p.x), Z(p.z), 3.5, 0, 6.28); g.fill(); } g.fillStyle = '#8ad08a'; g.fillRect(X(PACK[0]) - 4, Z(PACK[1]) - 4, 8, 8); }
      if (ph === 'erase') for (const s of SPOTS) { g.fillStyle = st.erased.has(s.id) ? '#7ad07a' : '#ff6a4a'; g.beginPath(); g.arc(X(s.x), Z(s.z), 4.5, 0, 6.28); g.fill(); }
      if (ph === 'hide') { g.fillStyle = '#ffcf4d'; g.beginPath(); g.arc(X(GU_DOOR[0]), Z(GU_DOOR[1]), 5, 0, 6.28); g.fill(); }
      if (ph === 'bye') { g.fillStyle = '#ffcf4d'; g.beginPath(); g.arc(X(BYE[0]), Z(BYE[1]), 5, 0, 6.28); g.fill(); } },
    finish() { if (st.done) return; st.done = true; const T = S.tags, B = S.band, carry = T.carry || [], erased = T.erased || 0, all = T.eraseAll || SPOTS.length;
      T.b31 = { books: st.books, ledger: st.ledger, help: Object.keys(st.help), shoes: st.shoes, left: SPOTS.filter((s) => !st.erased.has(s.id)).map((s) => s.id) };
      const names = carry.map((k) => PILES[k].name).join(' · ') || '없음', leftS = SPOTS.filter((s) => !st.erased.has(s.id));
      const head = carry.length >= 2 && erased >= all && st.ledger === 'burn' ? '마을에 우리 표시를 남기지 않고 떠났다' : carry.length >= 2 && erased >= all - 1 ? '짐을 지고 숲으로 떠났다' : carry.length < 2 ? '짐을 다 꾸리지 못한 채 떠났다' : '표시를 남긴 채 떠났다';
      c.endChapter({ b0: st.b0, t0: st.t0, head,
        marks: [{ t: `진 것 ${names}`, ok: carry.length >= 2 }, { t: `흔적 지움 ${erased}/${all}`, ok: erased >= all - 1 }, { t: T.hid ? `${T.hidName}을(를) 숨겼다` : '함께 숨긴 것 없음', ok: !!T.hid }, { t: `명단 — ${{ burn: '태웠다', hide: '숨겼다', take: '지고 간다' }[st.ledger] || '?'}`, ok: st.ledger === 'burn' }, { t: `흔적 ${Math.round(B.trace)}`, ok: B.trace <= 25 }],
        lines: [carry.length ? `지게 둘에 ${carry.map((k) => PILES[k].ic + ' ' + PILES[k].name).join(' · ')}을(를) 졌다 — ${Object.keys(PILES).filter((k) => !carry.includes(k)).map((k) => PILES[k].name).join(' · ')}은(는) 두고 왔다${st.help.dok ? ' (덕보가 대신 진 짐이 있다)' : ''}` : '짐을 하나도 꾸리지 못했다',
          leftS.length ? `못 지운 흔적 — ${leftS.map((s) => s.name).join(' · ')}. 적이 「군인이 있었다」를 알아챌 수 있다` : '발자국 · 큰 솥 자리 · 총 걸이 · 빈 구덩이를 다 지웠다 — 빈 마을처럼 보인다',
          st.help.alone ? '구장과 박 선생이 우리끼리 정했다 — 우리말 책은 숨기고 명단은 태웠다' : `우리말 책은 ${{ hide: '마루 밑에 숨겼다 — 봄이면 다시 편다', burn: '태웠다 — 아이들이 책을 잃었다', leave: '그대로 두었다' }[st.books] || '?'} · 명단은 ${{ burn: '태웠다 — 누가 도왔는지 아무도 모른다', hide: '숨겼다 — 찾아내면 도운 집이 드러난다', take: '부대가 지고 간다' }[st.ledger] || '?'}`,
          '마을 끝에서 봉이가 짚신 한 켤레를 주었다. 줄은 노란 잎 사이 북쪽 산길로 올라갔다.'],
        pass: [`🍚 ${carry.includes('rice') ? '쌀이 있다 — 숲에서 배고픔이 덜하다' : '쌀이 없다 — 숲에서 배가 고프다'}`, `🧥 ${carry.includes('coat') ? '겨울옷이 있다 — 청산리의 추운 밤을 견딘다' : '겨울옷이 없다 — 4막의 밤마다 부대가 조금씩 준다'}`, `🎯 탄약 ${Math.round(B.ammo)}${carry.includes('ammo') ? ' (+15)' : ''}`, `👣 흔적 ${Math.round(B.trace)} · 🏘 마을 ${Math.round(B.village)} — 5막에서 값을 치른다`],
        hist: '역사 한 줄: 홍범도를 중심으로 한 여러 독립군 부대는 봉오동에서 일본군을 물리쳤고, 뒤이어 김좌진 · 홍범도 등이 이끄는 독립군 연합 부대가 청산리 일대에서 이겼다(교과서).<br><small>큰 군대가 온다는 소식을 강 포수가 가져온 것 · 홍범도와 마을 사람들의 말 · 쌀 · 겨울옷 · 탄약 가운데 둘을 진 것 · 흔적 넷 · 우리말 책과 쌀 낸 집 명단 · 봉이의 짚신은 교과서 밖이라 놀이로 꾸민 것이다. 부대가 언제 · 어느 길로 마을을 떠났는지는 교과서에 나오지 않는다.</small>', delay: 0.4 }); },
    dispose() { if (st.loadM) { c.me.remove(st.loadM); st.loadM = null; } st.load = null; const g = $('gap'); if (g) { g.style.display = 'none'; g.style.top = ''; g.style.bottom = ''; g.querySelector('.fl').style.display = ''; } const el = $('spot'); if (el) el.style.display = 'none'; } };
  return ch;
}
