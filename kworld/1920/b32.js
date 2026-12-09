/* 3막 2장 「긴 행군」 (며칠 뒤 · 늦가을 · 북쪽 숲길 → 숲속 회의) — 설계 「큰판셋 v1」 B-7 2장
   「지도 판(쫓기는 길의 종이 지도)으로 백두산 쪽 숲까지. 가는 길에 다른 부대들을 만난다. 김좌진 부대와 홍범도 부대가 한 숲에 모인다.
    회의: 싸울까, 피할까. 무엇을 고르든 적이 먼저 따라잡는다. 다만 고른 것에 따라 4막을 시작할 때 자리와 값이 다르다.」
   차례: 지도 판 네 마디(큰길 · 능선 · 물길 가운데 하나씩) — 둘째 마디 뒤 개울가(짐꾼 손 잡아 건네기 → 엎드려 순찰 넘기기)
        — 셋째 마디 뒤 신호 나무(다른 부대 척후에게 F 로 답하기 · 살펴서 포수 무리 찾기) — 넷째 마디 뒤 숲속 회의(척후 소식 → 싸울까 피할까) → 횃불 줄.
   맞물림(B-4): 큰길 마을이 밥을 내주면 배는 부르지만 흔적이 남는다. 1장에서 진 쌀(능선 배고픔 덜) · 겨울옷(물길 추위 없음)이 여기서 쓰인다.
   넘기는 값: route · routeName · met · council · b32{ taken, spotted, sig, hunters, heard, timeout, assist, chase }. 숫자 · 길 · 사람 · 말은 놀이로 꾸민 것.
   한 줄 가운데 슬래시 두 개 주석 금지(블록 주석만). */
import { clamp, dist, lerp, canvasTex } from '../scene/kit.js';
import { sigCloth, knot, model } from './art1920.js?v=1';

const LEN = 600, PICK = 15, VOTE = 25;
/* 종이 지도(가로 160 · 세로 90 칸): 오른쪽 아래 봉오동에서 왼쪽 위 깊은 숲으로 */
const NODES = [[148, 72], [120, 54], [92, 62], [62, 42], [32, 34]];
const NODE_NAME = ['봉오동', '북쪽 고개', '개울가', '자작나무 숲', '깊은 숲'];
const ROUTES = {
  road: { name: '큰길', icon: '🛤', col: '#a8742e', note: '빠르다 · 길가 마을이 밥을 내준다 · 눈에 띈다' },
  ridge: { name: '능선 길', icon: '⛰', col: '#4f7a3c', note: '느리고 배고프다 · 멀리 살핀다 · 들키지 않는다' },
  creek: { name: '물길', icon: '💧', col: '#2f6fae', note: '발자국이 물에 씻긴다 · 차갑다' } };
const ORDER = ['road', 'ridge', 'creek'];
/* 걷는 자리(봉오동 지도 북쪽 산길) */
const START_A = [144, 104], STONE = [144, 80], EXIT_A = [143, 58];
const START_B = [143, 44], TREE = [146, 22], SCOUT0 = [131, 13], SMOKE = [163, -2], EXIT_B = [141, 1];
const START_C = [142, -6], FIRE = [141, -30], STUMP = [145.5, -26.5], MEETP = [143.9, -25.1];
const REPORTS = [
  { k: 'sc1', name: '김좌진 부대 척후', x: 136, z: -50, short: '큰길로 말 탄 군인들', look: { shirt: 0x6a6a54, pants: 0x4e4c3e, hat: 'cap', belt: true } },
  { k: 'sc2', name: '홍범도 부대 척후', x: 131.5, z: -15, short: '능선 너머에도 불빛', look: { shirt: 0xb8b09a, pants: 0x6a665a, hat: 'scarf', belt: true } },
  { k: 'po0', name: '포수', x: 149.5, z: -8, short: '물길 쪽은 아직 조용', look: { shirt: 0x8a7a5a, pants: 0x5a5040, hat: 'scarf', beard: true, belt: true } }];
/* 가을 늦은 오후 → 해 질 녘 */
const AUT = { sun: [0xffd6a0, 2.3], hemi: [0xf2e2c8, 1.15, 0x6a5a3a], fog: [0xdccab0, 110, 520], sky: [0x6c9ad0, 0xf0d6b0, 0xffc080], dir: [-0.6, 0.3, 0.3], sk: 0.6, cl: [0xfff0e0, 0.8], exp: 1.06 };
const DUSK = { sun: [0xff8a50, 0.9], hemi: [0x6a6090, 0.75, 0x221c14], fog: [0x3a3240, 60, 330], sky: [0x1c2440, 0xb87050, 0xff7a30], dir: [-0.8, 0.08, 0.2], sk: 0.8, cl: [0x9a7a70, 0.6], exp: 1.05 };

export default function b32(c) {
  const { S, say, cmd, band, pad, pads, put, ppl, army, choose, closeChoice, SFX, H, scene, THREE, card, ART } = c;
  const T0 = S.tags, carry = T0.carry || [], hasRice = carry.includes('rice'), hasCoat = carry.includes('coat');
  const st = { ph: 'brief', sub: '', t: 0, pt: 0, step: 0, taken: [], pickT: 0, anim: null, last: '', chase: 0, seenEnemy: false, autoPick: 0,
    crossedN: 0, crossed: false, patrol: null, patrolDone: false, spotted: 0, outA: false, warnT: 0,
    sig: { on: false, col: 'white', ct: 0, armed: false, bad: 0, miss: 0 }, metScout: false, sigRes: '', metHunters: false, outB: false,
    heard: new Set(), council: null, timeout: false, voteT: 0, chT: 0, assist: [], met: 0, props: [], torches: [], smokes: [], b0: null, t0: null, done: false };
  const P = {};
  const near = (p, r) => dist(S.px, S.pz, p[0], p[1]) < r;
  const ch = {
    id: 'b32', title: '긴 행군', when: '며칠 뒤 · 늦가을', place: '북쪽 숲길 · 숲속 회의', len: LEN, region: [96, -60, 196, 116], zones: ['pass', 'north'], yaw: 0,
    goal: '지도에서 길을 골라 백두산 쪽 깊은 숲까지 — 다른 부대들을 만나 회의한다', idle: '길을 간다',
    sameLine: '🍂 숲에 가을이 깊다',
    get st() { return st; },
    get miniR() { return st.ph === 'council' || st.ph === 'chase' ? [100, -60, 186, 30] : st.ph === 'tree' ? [96, -20, 190, 60] : [80, 30, 200, 130]; },
    start() {
      st.b0 = { ...S.band }; st.t0 = { ...S.tags };
      S.px = START_A[0]; S.pz = START_A[1]; S.pdir2 = Math.PI; S.frozen = true;
      ch.light(0); ch.leaves(); ch.board = makeBoard();
      if (S.band.trace >= 40) st.chase += 10;
      /* 사람 · 짐꾼(개울가에서 쓴다) */
      P.dok = ppl.cast('dok', START_A[0] - 3, START_A[1] + 3, Math.PI); P.dok.look = 'me'; P.dok.quiet = true; P.dok.m.visible = false;
      const nm = c.firstArt('ga_porter', 'bo_vil_man');
      st.crowd = c.crowd(scene, nm, 4, { fallback: 0xe6e0d0, walk: ART.ga_porter ? ['ga_porter', c.firstArt('ga_porter_b', 'ga_porter')] : null, loose: true });
      st.porters = [0, 1, 2, 3].map((i) => ({ i, u: st.crowd.add({ x: START_A[0] + 1.5, z: START_A[1] + 4 + i * 2.2, ry: Math.PI, on: false }), tx: 0, tz: 0, state: 'wait' }));
      pad('stone', STONE[0], STONE[1], 0xffcf4d, 1.7); pad('exitA', EXIT_A[0], EXIT_A[1], 0x8ad08a, 2.6); pad('tree', TREE[0], TREE[1], 0xffcf4d, 2.0); pad('exitB', EXIT_B[0], EXIT_B[1], 0x8ad08a, 2.6); pad('stump', MEETP[0], MEETP[1], 0xffcf4d, 1.8);
      REPORTS.forEach((r, i) => pad('r' + i, r.x, r.z + 1.6, 0x8ad0ff, 1.7));
      const win = T0.win != null ? T0.win : 0.6;
      c.later(0.6, () => cmd('홍범도', win >= 0.5 ? '봉오동에서 진 놈들이 더 큰 군대를 보냈다. 백두산 쪽 깊은 숲으로 간다 — 길은 네가 지도에서 골라라.' : '봉오동은 겨우 넘겼다. 큰 군대가 온다 — 깊은 숲으로 간다. 길은 네가 골라라.', 4.6));
      if (S.band.trace >= 40) c.later(5.4, () => say('마을에 남은 흔적이 많다 — 적이 우리 길을 금방 찾을지 모른다', null, 3.4));
      c.later(5.2, () => ch.mapTurn('봉오동을 떠난다 — 첫 길을 고르자'));
    },
    /* ───── 빛 · 낙엽 ───── */
    light(k) { const m = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), k).getHex(), A = AUT, D = DUSK;
      c.setLight({ sun: [m(A.sun[0], D.sun[0]), lerp(A.sun[1], D.sun[1], k)], hemi: [m(A.hemi[0], D.hemi[0]), lerp(A.hemi[1], D.hemi[1], k), m(A.hemi[2], D.hemi[2])], fog: [m(A.fog[0], D.fog[0]), lerp(A.fog[1], D.fog[1], k), lerp(A.fog[2], D.fog[2], k)],
        sky: [m(A.sky[0], D.sky[0]), m(A.sky[1], D.sky[1]), m(A.sky[2], D.sky[2]), [lerp(A.dir[0], D.dir[0], k), lerp(A.dir[1], D.dir[1], k), lerp(A.dir[2], D.dir[2], k)], lerp(A.sk, D.sk, k)], clouds: [m(A.cl[0], D.cl[0]), lerp(A.cl[1], D.cl[1], k)], exp: lerp(A.exp, D.exp, k) });
      ch.sunOff = [-50, lerp(70, 26, k), 30]; },
    leaves() { const N = c.LITE ? 120 : 260, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), cc = new THREE.Color(), PAL = [0xd8862a, 0xe8b040, 0xb8502a, 0xc89a3a, 0x9a6a2a];
      st.lf = []; for (let i = 0; i < N; i++) { st.lf.push({ x: (Math.random() - 0.5) * 44, y: Math.random() * 18, z: (Math.random() - 0.5) * 44, vy: 0.6 + Math.random() * 0.7, ph: Math.random() * 6.28 }); cc.set(PAL[i % PAL.length]); col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const tex = canvasTex(32, 32, (q) => { q.fillStyle = '#fff'; q.beginPath(); q.ellipse(16, 16, 13, 7, 0.6, 0, 6.28); q.fill(); });
      st.leafPts = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.42, map: tex, vertexColors: true, transparent: true, alphaTest: 0.3, depthWrite: false })); st.leafPts.frustumCulled = false; scene.add(st.leafPts); },
    leafStep(dt) { const L = st.leafPts; if (!L) return; L.visible = st.ph !== 'map' && st.ph !== 'brief'; if (!L.visible) return; const a = L.geometry.attributes.position.array, gy0 = H(S.px, S.pz);
      L.position.set(S.px, gy0, S.pz);
      st.lf.forEach((q, i) => { q.y -= q.vy * dt; q.x += Math.sin(S.t * 1.3 + q.ph) * 0.7 * dt; q.z += Math.cos(S.t * 0.9 + q.ph) * 0.4 * dt; if (q.y < -1) { q.y = 16 + Math.random() * 3; q.x = (Math.random() - 0.5) * 44; q.z = (Math.random() - 0.5) * 44; } a[i * 3] = q.x; a[i * 3 + 1] = q.y; a[i * 3 + 2] = q.z; });
      L.geometry.attributes.position.needsUpdate = true; },
    /* 채우기 3: 고르는 마감 둘 · 뒤따르는 횃불(보이지 않는 추격 값 chase 를 거리로) · 드러남 */
    clock() { if (st.ph === 'map' && !st.anim && c.choosing()) return { id: 'b32map' + st.step, what: '지도 판 — 어느 길로', left: PICK - st.pickT, total: PICK, loss: '참모가 능선 길로 정한다(🍚 +1)', who: '참모', hurry: '어서 정하게 — 해가 진다', noIntro: st.step > 0 };
      if (st.ph === 'council' && st.sub === 'vote' && !st.council) return { id: 'b32vote', what: '숲속 회의 — 싸울까, 피할까', left: VOTE - st.voteT, total: VOTE, loss: '두 장군이 먼저 정한다 — 「싸운다」', who: '김좌진', hurry: '시간이 없소 — 정합시다' }; return null; },
    threats() { if (st.ph === 'brief' || st.ph === 'chase' || st.done) return null; const k = st.chase; return [{ name: '뒤따르는 횃불', ic: '🔥', d: Math.max(20, (112 - k) * 3), sub: k >= 60 ? '우리 길을 찾았다' : k >= 35 ? '멀리 개 짖는 소리' : '아직 조용하다', near: k >= 60 }]; },
    behind() { const k = st.chase; return k >= 60 ? { head: '뒤쪽 능선에 횃불 — 적이 우리 길을 찾았다', sub: '서두르자. 큰길 마을에 남긴 발자국이 길을 알려 주었다', cls: 'bad' } : k >= 35 ? { head: '멀리 개 짖는 소리 — 아직은 멀다', sub: '횃불은 보이지 않는다. 그래도 멈출 수는 없다', cls: '' } : { head: '뒤는 조용하다 — 발자국이 씻겼다', sub: '적은 아직 우리 길을 모른다', cls: 'good' }; },
    timeK() { if (st.ph === 'map') return st.anim ? 1 : clamp(1 - st.pickT / PICK, 0, 1); if (st.ph === 'council' && st.sub === 'vote') return clamp(1 - st.voteT / VOTE, 0, 1); return clamp(1 - st.t / LEN, 0, 1); },
    /* ───── 지도 판 ───── */
    eff(kind) { if (kind === 'road') return { hunger: -6, trace: 6, troop: 0, chase: 10, gain: '🍚 배고픔 −6 · 빠르다', loss: '👣 흔적 +6 — 밥을 내준 마을에 우리 발자국' };
      if (kind === 'ridge') { const h = hasRice ? 3 : 5; return { hunger: h, trace: 0, troop: 0, chase: 0, gain: '들키지 않는다 · 적이 어디 오는지 보인다', loss: `🍚 배고픔 +${h}${hasRice ? ' (쌀을 져 와서 덜하다)' : ''}` }; }
      return { hunger: 2, trace: -3, troop: hasCoat ? 0 : -2, chase: -4, gain: '👣 흔적 −3 — 발자국이 물에 씻긴다', loss: hasCoat ? '🍚 배고픔 +2 (겨울옷 덕에 춥지 않다)' : '👥 부대 −2 — 차가운 물 · 🍚 +2' }; },
    mapTurn(msg) { st.ph = 'map'; st.sub = ''; st.pickT = 0; S.frozen = true; S.detOn = false; S.tension = 0; ch.board.show(); st.msg = msg || '';
      const i = st.step;
      choose(`${NODE_NAME[i]} → ${NODE_NAME[i + 1]} — 어느 길로?`, ORDER.map((k) => { const R = ROUTES[k], e = ch.eff(k); return { ic: R.icon, t: R.name, s: R.note, gain: e.gain, loss: e.loss, fn: () => ch.go(k) }; }), `지도 판 ${i + 1}/4 · ⏳ ${PICK}초 안에 못 고르면 참모가 능선 길로`); },
    go(kind, auto) { if (st.ph !== 'map' || st.anim) return; const e = ch.eff(kind), R = ROUTES[kind];
      if (auto) { st.autoPick++; st.assist.push('map'); band('hunger', 1, '머뭇거렸다 — 참모가 대신 골랐다'); }
      band('hunger', e.hunger, R.name); if (e.trace) band('trace', e.trace, kind === 'road' ? '큰길 마을이 밥을 내주었다' : '물길 — 발자국이 씻겼다'); if (e.troop) band('troop', e.troop, '물길 — 차가운 물');
      st.chase = clamp(st.chase + 15 + e.chase, 0, 100); if (kind === 'ridge') st.seenEnemy = true; st.taken.push(kind);
      st.last = `${R.icon} ${R.name} — ${kind === 'road' ? '길가 마을 할머니가 감자를 삶아 내주었다. 고맙지만 마당에 우리 발자국이 남았다' : kind === 'ridge' ? '능선에서 멀리 보았다 — 적의 큰 부대가 골짜기를 따라 올라온다' : hasCoat ? '차가운 물속을 걸었다 — 겨울옷 덕에 버텼다' : '차가운 물속을 걸었다 — 몇 사람이 감기에 걸려 뒤로 처졌다'}`;
      SFX.page(); st.anim = { kind, from: st.step, t: 0, sec: 2.4 }; },
    arrive() { st.anim = null; st.step++; const s = st.step; if (s === 2 || s === 3) c.reveal('뒤를 돌아본다 — 횃불이 보일까…', ch.behind());
      if (s === 2) ch.startCreek(); else if (s === 3) ch.startTree(); else if (s === 4) ch.startCouncil(); else ch.mapTurn(st.last); },
    /* ───── 걷는 장면 1: 개울가 ───── */
    walkIn(x, z, sub) { ch.board.hide(); S.frozen = false; S.px = x; S.pz = z; S.pdir2 = Math.PI; S.yaw = S.yawT = 0; S.view = 0; st.pt = 0; st.sub = sub; P.dok.m.visible = true; P.dok.x = P.dok.tx = x - 3; P.dok.z = P.dok.tz = z + 3; },
    startCreek() { st.ph = 'creek'; ch.walkIn(START_A[0], START_A[1], 'cross'); const F = c.firstArt;
      card('개울가', '짐꾼 넷이 짐을 지고 개울을 건넌다 — 가운데 징검돌에서 손을 잡아 주자', 3.6, `지도 판 2/4 · ${NODE_NAME[2]}`);
      /* 개울: 얕은 물 띠 · 징검돌 · 마른 갈대 */
      const NX = 49, pos = [], idx = []; for (let i = 0; i < NX; i++) { const t = i / (NX - 1), x = 132 + t * 24, w = 1.45 * Math.pow(Math.sin(Math.PI * t), 0.35) * (0.85 + 0.15 * Math.sin(i * 1.7)), zc = STONE[1] + Math.sin(t * 7) * 0.5;
        for (const o of [-1, -0.35, 0.35, 1]) { const z = zc + o * w; pos.push(x, H(x, z) + 0.07, z); } if (i) for (let j = 0; j < 3; j++) { const a = (i - 1) * 4 + j, b = i * 4 + j; idx.push(a, b, a + 1, b, b + 1, a + 1); } }
      const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); wg.setIndex(idx); wg.computeVertexNormals();
      const wm = new THREE.Mesh(wg, new THREE.MeshLambertMaterial({ color: 0x5f8eaa, transparent: true, opacity: 0.86, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false })); scene.add(wm); st.props.push(wm); st.water = wm;
      for (const [x, z, s] of [[STONE[0] - 0.4, STONE[1] + 1.5, 0.45], [STONE[0] + 0.3, STONE[1] - 1.5, 0.45], [STONE[0] + 0.2, STONE[1], 0.55]]) { const m = c.putArt(F('cs_rock_s1', 'bo_rock_c', 'cs_rocks'), x, z, x, s); if (m) { m.position.y = H(x, z) - 0.05; st.props.push(m); } }
      const rd = F('ga_reed_dry', 'bo_reed', 'cs_reeds'); for (let i = 0; i < 12; i++) { const x = 136 + (i % 6) * 3.4 + (i > 5 ? 1.4 : 0), z = STONE[1] + (i > 5 ? -2.1 : 2.1); if (Math.abs(x - STONE[0]) < 2) continue; const m = c.putArt(rd, x, z, i, 0.8); if (m) st.props.push(m); }
      st.porters.forEach((q, i) => { q.u.on = true; q.u.x = STONE[0] + 1.4 + (i % 2) * 1.2; q.u.z = STONE[1] + 4 + i * 2.4; q.state = 'queue'; });
      c.later(1.2, () => say('가운데 징검돌(노란 고리)에 서자 — 짐꾼이 한 사람씩 온다', null, 3.6));
      c.later(3, () => ppl.talk(P.dok, '물이 차갑다. 짐 젖지 않게 한 사람씩!', 3)); },
    queueSpot(i) { const k = st.porters.filter((q) => q.state === 'queue' && q.i < i).length; return [STONE[0] + 0.6 + (k % 2) * 1.2, STONE[1] + 3 + k * 2.2]; },
    readyPorter() { const q = st.porters.find((p) => p.state === 'queue'); return q && dist(q.u.x, q.u.z, STONE[0] + 0.6, STONE[1] + 3) < 0.7 ? q : null; },
    hand(q, byDok) { if (!q || q.state !== 'queue') return; q.state = 'cross'; q.leg = 0; st.crossedN++; SFX.rustle();
      if (st.crossedN >= 4) say('짐꾼 넷이 다 건넜다', null, 1.6);
      if (st.crossedN >= 4) { st.crossed = true; st.sub = 'patrol0'; c.later(1.6, () => ch.patrolStart()); } },
    porterStep(dt) { for (const q of st.porters) { if (!q.u.on) continue; let tx, tz, sp = 2.2;
        if (q.state === 'queue') [tx, tz] = ch.queueSpot(q.i);
        else if (q.state === 'cross') { const legs = [[STONE[0] + 0.3, STONE[1] + 1.4], [STONE[0], STONE[1] - 0.2], [STONE[0] - 0.2, STONE[1] - 1.6], [STONE[0] - 1.2 + (q.i % 2) * 2.4, STONE[1] - 7 - q.i * 1.8]]; [tx, tz] = legs[q.leg]; sp = q.leg < 3 ? 1.4 : 2.2; if (dist(q.u.x, q.u.z, tx, tz) < 0.3) { if (q.leg < 3) q.leg++; else q.state = 'over'; } }
        else if (q.state === 'over') { tx = q.u.x; tz = q.u.z; }
        else continue;
        const d = dist(q.u.x, q.u.z, tx, tz); if (d > 0.25) { const v = Math.min(d, sp * dt); q.u.x += (tx - q.u.x) / d * v; q.u.z += (tz - q.u.z) / d * v; q.u.ry = Math.atan2(tx - q.u.x, tz - q.u.z); } else if (q.state === 'over') q.u.ry = Math.PI;
        q.u.pitch = st.sub === 'patrol' && S.crouch && q.state !== 'cross' ? 1.3 : 0; }
      st.crowd.flush(dt, S.t); },
    patrolStart() { if (st.patrol) return; st.sub = 'patrol'; st.warnT = 0; const kind = st.taken[1] || 'ridge';
      st.patrol = army.column({ n: 6, p: c.path([[117, 40], [115.5, 70], [117, 102]]), files: 2, gap: 2.6, speed: 1.9, s0: 0, name: '순찰', seed: 5, officer: true }); st.patrol.seen = true;
      st.detK = (kind === 'road' ? 1.4 : kind === 'ridge' ? 0.7 : 1) * (S.band.trace >= 40 ? 1.2 : 1);
      S.detOn = true; S.det = 0; st.cineT = 2.6; SFX.whistle();
      ppl.talk(P.dok, '쉿! 서쪽 능선에 순찰이다 — 엎드려!', 3.4);
      say(kind === 'ridge' ? '능선 길로 와서 먼저 보았다 — 엎드리면(C) 짐꾼들도 엎드린다' : '서쪽 능선에 적 순찰! 엎드리자(C) — 짐꾼들도 엎드린다', null, 4.2); },
    patrolStep(dt) { const pc = st.patrol; if (!pc) return; if (st.cineT > 0) { st.cineT -= dt; return; } st.warnT += dt;
      const cen = army.center(pc);
      if (cen) { const los = c.losClear(cen[0], H(cen[0], cen[1]) + 1.6, cen[1], S.px, H(S.px, S.pz) + (S.crouch ? 0.4 : 1.4), S.pz, 3);
        if (los && !S.crouch) S.det += (S.moving ? 11 : 7) * st.detK * (st.spotted ? 0.5 : 1) * dt; else S.det -= 9 * dt; S.det = clamp(S.det, 0, 100);
        S.detLabel = S.crouch ? '엎드려 있다 — 순찰이 지나간다' : los ? '순찰이 이쪽을 본다 — 엎드려!' : '바위 그늘'; }
      if (st.warnT > 6 && !S.crouch && !st.nag) { st.nag = true; ppl.talk(P.dok, '엎드려! 서서 있으면 다 보인다!', 2.8); }
      if (S.det >= 100 && !st.spotted) { st.spotted = 1; S.det = 40; band('trace', 6, '순찰이 우리 줄을 보았다 — 적이 우리 길을 안다'); SFX.bad(); c.setCrouch(true); st.assist.push('lie');
        say('들켰다 — 덕보가 너를 끌어당겨 엎드리게 했다. 순찰은 멀리서 보고만 간다', null, 3.8); }
      if (pc.gone) { st.patrolDone = true; st.sub = 'out'; st.pt = 0; S.detOn = false; S.det = 0; if (S.crouch) c.setCrouch(false); SFX.good();
        say(st.spotted ? '순찰이 지나갔다 — 그래도 우리를 보았다. 서둘러 북쪽 숲길로' : '순찰이 지나갔다 — 들키지 않았다. 일어나 북쪽 숲길로', null, 3.4); } },
    leaveA(byDok) { if (st.outA) return; st.outA = true; if (byDok) { st.assist.push('outA'); band('hunger', 2, '머뭇거렸다 — 덕보가 앞장섰다'); }
      for (const q of st.porters) q.u.on = false; st.crowd.flush(0, S.t); ch.mapTurn(st.last); },
    /* ───── 걷는 장면 2: 신호 나무 ───── */
    startTree() { st.ph = 'tree'; ch.walkIn(START_B[0], START_B[1], 'go'); const F = c.firstArt;
      card('신호 나무', '이 숲에 다른 부대가 있다고 한다 — 천을 묶은 큰 나무 아래에서 서로 알아본다', 3.6, `지도 판 3/4 · ${NODE_NAME[3]}`);
      const t = c.putArt(F('bo_larch', 'cs_larch', 'bo_pine'), TREE[0] + 0.6, TREE[1] - 3.2, 0.4, 1.0); if (t) { st.props.push(t); st.treeP = [t]; }
      st.knot = knot(0xc8402e) || new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.9), new THREE.MeshBasicMaterial({ color: 0xc8402e, side: THREE.DoubleSide })); st.knot.position.set(TREE[0] + 0.5, H(TREE[0] + 0.6, TREE[1] - 3.2) + 1.8, TREE[1] - 2.7); scene.add(st.knot); st.props.push(st.knot);
      P.sc = ppl.cast('scout', SCOUT0[0], SCOUT0[1], Math.PI / 2, { name: '김좌진 부대 척후', role: '척후', shirt: 0x6a6a54, pants: 0x4e4c3e, hat: 'cap', belt: true }); P.sc.pose = 'prone'; P.sc.m.visible = false; P.sc.look = 'me';
      st.cloth = sigCloth(0xf4f2ec) || new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.75), new THREE.MeshBasicMaterial({ color: 0xf4f2ec, side: THREE.DoubleSide })); st.cloth.visible = false; scene.add(st.cloth); st.props.push(st.cloth);
      st.hsmoke = c.smokeColumn(scene, SMOKE[0], SMOKE[1], { h: 16, col: 0xe2ded6, n: 6, w: 1.3 }); st.smokes.push(st.hsmoke);
      c.addTarget({ id: 'hunt', x: SMOKE[0], get y() { return H(SMOKE[0], SMOKE[1]) + 3; }, z: SMOKE[1], range: 260, need: 0.8, off: () => st.ph !== 'tree' || !st.metScout || st.metHunters, label: () => '가는 연기<small>포수들의 불씨?</small>', line: () => '🔥 동쪽 비탈에 가는 연기 — 포수 무리다', onSeen: () => ch.hunters() });
      c.later(1.4, () => say('천을 묶은 큰 나무(노란 고리)로 가자 — 다른 부대 척후가 천으로 묻는다', null, 3.6)); },
    sigStep(dt) { const g = st.sig; if (!g.on) return; g.ct -= dt;
      if (g.ct <= 0) { if (g.col === 'red' && g.armed) { g.miss++; say('붉은 천이 내려갔다 — 다시 한 번', null, 1.8); }
        if (g.col === 'red') { g.col = 'white'; g.armed = false; g.ct = 2.2 + Math.random() * 1.2; } else { g.col = 'red'; g.armed = true; g.ct = 3.2; SFX.whistle(); } }
      const y = H(P.sc.x, P.sc.z); st.cloth.visible = true; st.cloth.material.color.set(g.col === 'red' ? 0xd8402e : 0xf4f2ec); st.cloth.position.set(P.sc.x + 0.8, y + 2.5 + Math.sin(S.t * 6) * 0.06, P.sc.z); st.cloth.lookAt(S.px, y + 2.5, S.pz); },
    signal() { if (st.ph !== 'tree' || st.metScout) return false; const g = st.sig;
      if (!near(TREE, 2.6)) { say('신호 나무 아래(노란 고리)에서 하자', null, 1.8); return true; }
      if (!g.on) { say('아직 — 척후가 천을 들 때까지 기다리자', null, 1.8); return true; }
      if (g.col === 'red' && g.armed) { ch.meetScout('ok'); return true; }
      g.bad++; say('아직이다 — 흰 천은 「누구냐」. 붉은 천이 오르면 F', null, 2.2); SFX.bad(); return true; },
    meetScout(res) { if (st.metScout) return; st.metScout = true; st.sigRes = res; st.met++; st.sig.on = false; st.cloth.visible = false; st.sub = 'out'; st.pt = 0;
      if (res === 'ok') { SFX.good(); say('신호가 맞았다 — 김좌진 부대 척후다', null, 2.6); } else { st.assist.push('tree'); band('hunger', 2, '서로 알아보느라 오래 기다렸다'); say('척후가 먼저 알아보고 내려왔다 — 서로 알아보느라 늦었다', null, 3); }
      S.yawT = 0.4; P.sc.m.visible = true; P.sc.pose = 'stand'; P.sc.tx = S.px - 2.2; P.sc.tz = S.pz - 1.5; P.sc.speed = 3;
      c.later(2.4, () => ppl.talk(P.sc, '김좌진 부대요. 저 위 숲속 빈터에서 홍범도 부대와 모이기로 했소.', 4.4));
      c.later(7, () => ppl.talk(P.sc, '동쪽 비탈에 포수들도 있다던데 — 살펴보게(Space 꾹).', 4)); },
    hunters() { if (st.metHunters) return; st.metHunters = true; st.met++; band('troop', 3, '포수 여섯이 함께 가기로 했다'); SFX.good();
      P.hun = [0, 1, 2].map((i) => { const p = ppl.cast('hun' + i, SMOKE[0] - 2 + i * 1.5, SMOKE[1] + i, -Math.PI / 2, { name: '포수', role: '포수 무리', shirt: [0x8a7a5a, 0x7a6a4e, 0x9a8a68][i], pants: 0x5a5040, hat: 'scarf', beard: i === 0, belt: true }); p.tx = 150 + i * 1.6; p.tz = 8 + i * 1.2; p.speed = 2.4; p.quiet = true; return p; });
      say('포수 무리를 찾았다 — 함께 가겠다고 내려온다', null, 3); c.later(3, () => ppl.talk(P.hun[0], '산짐승 쫓던 포수들이오. 우리도 함께 가겠소.', 3.6)); },
    leaveB(byDok) { if (st.outB) return; st.outB = true; if (byDok) { st.assist.push('outB'); band('hunger', 2, '머뭇거렸다 — 덕보가 앞장섰다'); } ch.mapTurn(st.last); },
    /* ───── 숲속 회의 ───── */
    startCouncil() { st.ph = 'council'; ch.walkIn(START_C[0], START_C[1], 'news'); const F = c.firstArt;
      for (const o of [...(st.treeP || []), st.knot, st.cloth]) if (o) o.visible = false; if (P.sc) P.sc.m.visible = false;
      card('숲속 회의', '김좌진 부대와 홍범도 부대가 한 숲에 모였다 — 척후들의 소식을 모아 회의 자리(그루터기 지도)로', 4, `지도 판 4/4 · ${NODE_NAME[4]}`);
      /* 모닥불 · 그루터기 지도 · 천막 */
      const fm = c.putArt(F('cs_fire', 'cs_fire_cold'), FIRE[0], FIRE[1], 0, 1); if (fm) st.props.push(fm);
      const glowT = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,214,140,1)'); r.addColorStop(0.4, 'rgba(255,150,60,.55)'); r.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }); st.glowT = glowT;
      st.fireGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); st.fireGlow.position.set(FIRE[0], H(FIRE[0], FIRE[1]) + 0.9, FIRE[1]); st.fireGlow.scale.set(4.5, 4.5, 1); scene.add(st.fireGlow); st.props.push(st.fireGlow);
      st.fireL = new THREE.PointLight(0xffa050, 30, 20, 1.5); st.fireL.position.set(FIRE[0], H(FIRE[0], FIRE[1]) + 1.6, FIRE[1]); scene.add(st.fireL); st.props.push(st.fireL);
      st.fsmoke = c.smokeColumn(scene, FIRE[0], FIRE[1], { h: 14, col: 0xcfc8be, n: 6, w: 1.2 }); st.smokes.push(st.fsmoke);
      /* 회의 자리: 그루터기 + 종이 지도(블렌더 모델 — 없으면 예전 그루터기와 그린 종이) */
      const ms = model('y_map_stump'); if (ms) { ms.position.set(STUMP[0], H(STUMP[0], STUMP[1]), STUMP[1]); scene.add(ms); st.props.push(ms); } else {
      const sm = c.putArt(F('cs_stump', 'bo_log'), STUMP[0], STUMP[1], 0.3, 1.1); if (sm) st.props.push(sm);
      const mapT = canvasTex(128, 96, (g) => { g.fillStyle = '#e8d8b0'; g.fillRect(0, 0, 128, 96); g.strokeStyle = '#7a5a2a'; g.lineWidth = 3; g.strokeRect(3, 3, 122, 90); g.strokeStyle = '#3a6aa0'; g.lineWidth = 3; g.beginPath(); g.moveTo(10, 80); g.bezierCurveTo(40, 60, 70, 70, 118, 20); g.stroke(); g.fillStyle = '#6a4a2a'; for (const [x, y] of [[30, 30], [60, 22], [90, 50]]) { g.beginPath(); g.moveTo(x - 10, y + 8); g.lineTo(x, y - 8); g.lineTo(x + 10, y + 8); g.fill(); } g.fillStyle = '#c03020'; g.beginPath(); g.arc(100, 70, 5, 0, 6.28); g.fill(); });
      st.paper = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.75), new THREE.MeshLambertMaterial({ map: mapT, side: THREE.DoubleSide })); st.paper.rotation.x = -Math.PI / 2; st.paper.rotation.z = 0.3; st.paper.position.set(STUMP[0], H(STUMP[0], STUMP[1]) + (sm ? 0.62 : 0.3), STUMP[1]); scene.add(st.paper); st.props.push(st.paper); }
      for (const [x, z, r, n] of [[135.5, -47, 0.3, 'cs_tent'], [148.5, -45, -0.4, 'cs_tent_cmd'], [149, -16, 2.7, 'cs_tent']]) { const m = c.putArt(F(n, 'cs_tent'), x, z, r, 1); if (m) st.props.push(m); }
      for (const [x, z, r] of [[137, -27, 0.2], [146.5, -33, -0.6]]) { const m = c.putArt(F('cs_log_fallen', 'bo_log'), x, z, r, 1); if (m) st.props.push(m); }
      /* 두 부대: 북쪽 김좌진 부대 · 남쪽 홍범도 부대(모닥불을 보고 둘러앉음) */
      const face = (x, z) => Math.atan2(FIRE[0] - x, FIRE[1] - z);
      for (const [x, z] of [[136, -40], [138.5, -42], [141, -42.5], [143.5, -42], [146, -40.5], [134.5, -43.5], [147.5, -43]]) army.iaS[1].add({ x, z, ry: face(x, z) });
      for (const [x, z] of [[138, -34.5], [144, -34.5], [141, -35.8]]) army.iaK[1].add({ x, z, ry: face(x, z) });
      for (const [x, z] of [[136.5, -19], [139, -17.5], [146, -18], [148, -20], [134.5, -21.5], [143.5, -16.5]]) army.iaS[0].add({ x, z, ry: face(x, z) });
      for (const [x, z] of [[137.5, -25.5], [140.5, -24.2], [144.2, -25]]) army.iaK[2].add({ x, z, ry: face(x, z) });
      P.kjj = ppl.cast('kjj', 140.5, -37.5, 0, { name: '김좌진', role: '김좌진 부대', shirt: 0x5a5a48, pants: 0x46443a, hat: 'cap', mood: 'stern', beard: true, belt: true, satchel: true, rifle: false });
      P.hong = ppl.cast('hong', 143, -22, Math.PI); P.hong.quiet = true;
      P.rep = REPORTS.map((r) => { const p = ppl.cast(r.k, r.x, r.z, Math.PI, { name: r.name, role: '척후', ...r.look }); p.look = 'me'; return p; });
      if (st.metHunters && P.hun) P.hun.forEach((p, i) => { p.x = p.tx = 151 + i * 1.3; p.z = p.tz = -11 - i * 1.4; });
      P.dok.x = P.dok.tx = START_C[0] - 2.5; P.dok.z = P.dok.tz = START_C[1] + 2;
      c.later(1.6, () => say('척후 셋이 저마다 본 것을 가지고 왔다 — 파란 고리에서 소식을 듣자(둘 이상)', null, 4)); },
    reportLine(i) { const roadN = st.taken.filter((k) => k === 'road').length;
      if (i === 0) return roadN >= 2 ? '큰길 마을마다 군인들이 우리 간 길을 묻고 다니오. 말 탄 군인들이 큰길로 온다.' : '큰길로 말 탄 군인들이 온다. 하루면 여기 닿는다.';
      if (i === 1) return st.spotted ? '능선 너머에도 불빛이 여럿 — 개울가 순찰이 무엇을 본 모양이오.' : '능선 너머에도 불빛이 여럿 보였소. 한 갈래가 아니오.';
      return st.taken.includes('creek') ? '물길 쪽은 아직 조용하오. 우리 발자국도 물에 씻겼고. 하지만 오래가진 않소.' : '물길 쪽은 아직 조용하오. 하지만 오래가진 않소.'; },
    hear(i, byDok) { if (st.heard.has(i)) return; st.heard.add(i); if (!byDok) { ppl.talk(P.rep[i], ch.reportLine(i), 5); SFX.page(); }
      if (st.heard.size === 2) { st.sub = 'meet'; st.meetT = 0; c.later(byDok ? 0.5 : 3, () => say(st.heard.size >= 3 ? '소식을 다 모았다 — 그루터기 지도(노란 고리)로' : '소식 둘 — 그루터기 지도(노란 고리)로 가자. 남은 한 사람 말도 들으면 더 잘 고른다', null, 3.8)); } },
    voteOpen(auto) { if (st.council || st.sub === 'vote') return; st.sub = 'vote'; st.voteT = 0; if (auto) st.assist.push('meet');
      ppl.talk(P.kjj, '적이 많소. 싸울 자리를 골라 맞섭시다.', 4.4); c.later(1.6, () => ppl.talk(P.hong, '숲은 넓소. 힘을 아끼며 비켜 가는 것도 길이오.', 4.4));
      const heard = [...st.heard].sort().map((i) => REPORTS[i].short).join(' · ');
      choose('숲속 회의 — 「싸울까, 피할까?」', [
        { ic: '⚔', t: '싸운다', s: '좋은 골짜기를 골라 먼저 자리를 잡는다', gain: '4막 — 포위망이 덜 조여진 채 시작', loss: '🍚 배고픔 +4 — 밤새 자리 잡기', fn: () => ch.decide('fight') },
        { ic: '🌲', t: '피한다', s: '숲 깊이 비켜 가며 힘을 아낀다', gain: '🍚 배고픔 −6 · 👥 부대 +2 — 하룻밤 쉰다', loss: '4막 — 적이 더 가까이 와 있다', fn: () => ch.decide('avoid') }],
        `들은 소식: ${heard || '없음'} · ⏳ ${VOTE}초 안에 못 고르면 「싸운다」`); },
    decide(k, timeout) { if (st.council) return; st.council = k; st.timeout = !!timeout; S.tags.council = k;
      c.reveal(k === 'fight' ? '밤새 자리를 잡는다 — 적은 어디까지 왔을까…' : '숲 깊이 하룻밤 쉰다 — 적은 어디까지 왔을까…', () => ({ head: k === 'fight' ? '남쪽 골짜기에 횃불 줄 — 그래도 우리가 먼저 자리를 잡았다' : '남쪽 골짜기에 횃불 줄 — 적이 더 가까이 와 있다', sub: k === 'fight' ? '「싸운다」 — 4막은 포위망이 덜 조여진 채 시작한다' : '「피한다」 — 쉬었으니 배는 덜 고프다. 대신 포위망이 더 조여 있다', cls: k === 'fight' ? '' : 'bad' }), { roll: 1.5, show: 3.2 });
      if (timeout) { closeChoice(); st.assist.push('vote'); say('시간이 없다 — 두 장군이 먼저 정했다: 싸운다', null, 3); }
      if (k === 'fight') band('hunger', 4, '밤새 자리를 잡았다'); else { band('hunger', -6, '숲에서 하룻밤 쉬었다'); band('troop', 2, '지친 사람들이 쉬었다'); }
      ppl.talk(k === 'fight' ? P.kjj : P.hong, k === 'fight' ? '좋소. 내일 아침, 골짜기에서 맞섭시다.' : '그럽시다. 오늘 밤은 숲 깊이 쉬어 갑시다.', 3.6);
      st.ph = 'chase'; st.chT = 0; S.frozen = true; S.moving = false; document.getElementById('spot').style.display = 'none'; ch.torchesMake(); },
    torchesMake() { const lines = [[[139, 40], [142, 140], 11], [[150, 44], [151, 140], 11], [[134, 30], [136, 100], 7], [[156, 28], [155, 100], 7]];
      const tt = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,244,210,1)'); r.addColorStop(0.18, 'rgba(255,180,70,1)'); r.addColorStop(0.5, 'rgba(255,110,30,.4)'); r.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
      lines.forEach(([a, b, n], li) => { for (let j = 0; j < n; j++) { const t = j / (n - 1), x = lerp(a[0], b[0], t) + Math.sin(j * 2.3) * 1.2, z = lerp(a[1], b[1], t), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 }));
        s.position.set(x, H(x, z) + 1.8, z); s.scale.set(4.6, 4.6, 1); scene.add(s); st.torches.push({ s, x, z, at: 1.2 + li * 0.8 + j * 0.12, ph: Math.random() * 6 }); } });
      for (const [x, z] of [[124, 130], [170, 118], [146, 160]]) st.smokes.push(c.smokeColumn(scene, x, z, { h: 36, col: 0x5e5854, n: 8, w: 3 })); },
    chaseStep(dt) { st.chT += dt; const t = st.chT; ch.light(clamp(t / 3.5, 0, 1));
      for (const q of st.torches) { const on = t > q.at; q.z -= 0.9 * dt; q.s.position.set(q.x, H(q.x, q.z) + 1.8, q.z); q.s.material.opacity = on ? Math.min(1, (t - q.at) * 2) * (0.8 + Math.sin(S.t * 9 + q.ph) * 0.2) : 0; }
      if (t > 1.2 && !st.c1) { st.c1 = 1; say('…그때, 남쪽 골짜기 아래에 불빛이 하나, 둘 — 횃불 줄이 올라온다', null, 3.4); SFX.far(); }
      if (t > 4.4 && !st.c2) { st.c2 = 1; cmd(st.council === 'fight' ? '김좌진' : '홍범도', st.council === 'fight' ? '놈들이 먼저 왔소. 그러나 싸울 자리는 우리가 고른다.' : '피할 틈도 주지 않는구나. 그래도 오늘 밤 힘은 아꼈다.', 3.8); }
      if (t > 8.6 && !st.c3) { st.c3 = 1; say('적이 먼저 따라잡았다 — 청산리 엿새가 시작된다', null, 3); }
      if (t > 10.5) ch.finish(); },
    camAt() { if (st.ph !== 'council' || st.council) return null; const nar = c.cam.aspect < 1, w = nar ? 0.12 : 0.35, lx = lerp(S.px, FIRE[0], w), lz = lerp(S.pz, FIRE[1], w), cx = lerp(lx, 141, nar ? 0.3 : 0.7); return { pos: [cx, H(cx, lz) + 26, lz + 21], look: [lx, H(lx, lz) + 1, lz], fov: 46 }; },
    cine() { if (st.ph === 'creek' && st.cineT > 0) { const cen = st.patrol && army.center(st.patrol); const L = cen || [104, 50]; return { pos: [S.px + 5, H(S.px, S.pz) + 6, S.pz + 9], look: [L[0], H(L[0], L[1]) + 2, L[1]], fov: 40 }; }
      if (st.ph === 'chase') { const k = clamp(st.chT / 6, 0, 1); return { pos: [141 + k * 2, H(141, -50) + 18 + k * 5, -56 + k * 2], look: [145, H(145, 20) + 3 - k * 1, 20], fov: 50 }; }
      return null; },
    /* ───── 한 걸음 ───── */
    update(dt) {
      st.t += dt; st.pt += dt; ch.leafStep(dt); for (const s of st.smokes) s.update(dt);
      const tm = document.getElementById('time').firstChild, lab = st.ph === 'map' || st.ph === 'brief' ? `지도 판 ${Math.min(4, st.step + 1)}/4 ` : st.ph === 'creek' ? '개울가 ' : st.ph === 'tree' ? '신호 나무 ' : st.ph === 'council' ? (st.sub === 'vote' ? '회의 — 싸울까 피할까 ' : '숲속 회의 ') : '해 질 녘 ';
      if (tm.textContent !== lab) tm.textContent = lab;
      if (P.dok && P.dok.m.visible && st.ph !== 'chase') { const d = dist(P.dok.x, P.dok.z, S.px, S.pz); if (d > 5) { P.dok.tx = S.px + 2.2; P.dok.tz = S.pz + 2.4; P.dok.speed = d > 12 ? 6 : 3.4; } P.dok.pose = st.ph === 'creek' && st.sub === 'patrol' && S.crouch ? 'prone' : 'stand'; }
      if (st.ph === 'map') { if (st.anim) { st.anim.t += dt; if (st.anim.t >= st.anim.sec) ch.arrive(); }
        else if (c.choosing()) { st.pickT += dt; if (st.pickT > PICK) { closeChoice(); say('참모가 대신 골랐다 — 능선 길', null, 2.6); ch.go('ridge', true); } } }
      if (st.ph === 'map' || st.ph === 'brief') ch.board.draw(S.t);
      if (st.ph === 'creek') { ch.porterStep(dt); if (st.water) st.water.material.opacity = 0.8 + Math.sin(S.t * 2) * 0.05;
        if (st.sub === 'cross' && st.pt > 30 && !st.dokHelp) { st.dokHelp = true; st.assist.push('cross'); band('hunger', 2, '늦어졌다 — 덕보가 손을 잡아 주었다'); ppl.talk(P.dok, '내가 손 잡아 줄게!', 2.6); }
        if (st.dokHelp && st.sub === 'cross') { st.dokT = (st.dokT || 0) + dt; const q = ch.readyPorter(); if (q && st.dokT > 1.2) { st.dokT = 0; ch.hand(q, true); } }
        if (st.sub === 'patrol') ch.patrolStep(dt);
        if (st.sub === 'out') { if (near(EXIT_A, pads.exitA.r)) ch.leaveA(); else if (st.pt > 18) { ppl.talk(P.dok, '내가 앞장설게 — 따라와!', 2.4); ch.leaveA(true); } } }
      if (st.ph === 'tree') { if (!st.metScout) { if (!st.sig.on && near(TREE, 2.2)) { st.sig.on = true; st.sig.col = 'white'; st.sig.ct = 2.4; P.sc.m.visible = true; P.sc.pose = 'stand'; S.yawT = Math.atan2(TREE[0] - SCOUT0[0], TREE[1] - SCOUT0[1]); say('저 위 비탈에 사람 — 흰 천을 든다(「누구냐」). 붉은 천이 오르면 F 로 답하자', null, 4); }
          ch.sigStep(dt); if (st.pt > 40) ch.meetScout('late'); if (st.pt > 22 && !st.sig.on && !st.nagB) { st.nagB = true; ppl.talk(P.dok, '저기 큰 나무에 천이 묶여 있어!', 3); } }
        else if (st.sub === 'out') { if (near(EXIT_B, pads.exitB.r)) ch.leaveB(); else if (st.pt > 24) { ppl.talk(P.dok, '빈터는 이쪽이야 — 따라와!', 2.4); ch.leaveB(true); } }
        if (st.knot) st.knot.rotation.y = Math.sin(S.t * 2) * 0.3; }
      if (st.ph === 'council') { if (st.fireGlow) { st.fireGlow.material.opacity = 0.8 + Math.sin(S.t * 11) * 0.12; st.fireL.intensity = 28 + Math.sin(S.t * 13) * 5; }
        if (st.sub === 'news' && st.pt > 30) { st.assist.push('news'); band('hunger', 1, '덕보가 소식을 모아 왔다'); ppl.talk(P.dok, '내가 둘에게 들어 왔어 — 큰길로 기병, 능선 너머 불빛!', 4.4); for (const i of [0, 1, 2]) if (st.heard.size < 2) ch.hear(i, true); }
        if (st.sub === 'meet') { st.meetT += dt; if (st.meetT > 20) { say('두 장군이 너를 부른다', null, 2); ch.voteOpen(true); } }
        if (st.sub === 'vote' && !st.council) { st.voteT += dt; if (st.voteT > VOTE) ch.decide('fight', true); }
        ch.spot(); }
      if (st.ph === 'chase') { if (st.fireGlow) st.fireGlow.material.opacity = 0.85 + Math.sin(S.t * 11) * 0.12; ch.chaseStep(dt); }
      for (const k of ['stone', 'exitA', 'tree', 'exitB', 'stump', 'r0', 'r1', 'r2']) if (pads[k]) pads[k].m.visible = false;
      if (st.ph === 'creek') { pads.stone.m.visible = st.sub === 'cross' && !near(STONE, 1.6); pads.exitA.m.visible = st.sub === 'out'; }
      if (st.ph === 'tree') { pads.tree.m.visible = !st.metScout && !near(TREE, 2.2); pads.exitB.m.visible = st.metScout; }
      if (st.ph === 'council' && !st.council) { REPORTS.forEach((r, i) => { pads['r' + i].m.visible = !st.heard.has(i); }); pads.stump.m.visible = st.heard.size >= 2; }
      S.tension = st.ph === 'creek' && st.sub === 'patrol' ? 0.35 : st.ph === 'chase' ? 0.5 : 0;
    },
    spot() { const el = document.getElementById('spot'); if (st.ph !== 'council' || st.council) { el.style.display = 'none'; return; } el.style.display = 'block';
      const row = (r, i) => `<tr class="${st.heard.has(i) ? '' : 'q'}"><th>${r.name}</th><td>${st.heard.has(i) ? r.short : '아직 못 들었다'}</td></tr>`;
      const h = `<b>📜 척후들의 소식 ${st.heard.size}/3</b><table>${REPORTS.map(row).join('')}</table>`; if (el._h !== h) { el.innerHTML = h; el._h = h; } },
    block(nx, nz) { if (st.ph === 'creek') return nz < 54 || nz > 114; if (st.ph === 'tree') return nz < -3 || nz > 50; if (st.ph === 'council') return nz < -58 || nz > 12; return false; },
    job() { if (c.choosing() || S.frozen) return null;
      if (st.ph === 'creek' && st.sub === 'cross' && near(STONE, 1.7)) { const q = ch.readyPorter(); if (q) return { key: 'hand' + q.i, need: 0.9, label: `짐꾼 손 잡아 건네기 (${st.crossedN + 1}/4)`, fn: () => ch.hand(q) }; return null; }
      if (st.ph === 'council' && !st.council) { for (let i = 0; i < 3; i++) if (!st.heard.has(i) && dist(S.px, S.pz, P.rep[i].x, P.rep[i].z) < 2.8) return { key: 'r' + i, need: 0.8, label: `${REPORTS[i].name} — 소식 듣기`, fn: () => ch.hear(i) };
        if (st.heard.size >= 2 && st.sub === 'meet' && near(MEETP, 2.4)) return { key: 'vote', need: 0.8, label: '회의 자리에 서기', fn: () => ch.voteOpen() }; }
      return null; },
    tasks() { const L = [], ph = st.ph, unheard = [0, 1, 2].filter((i) => !st.heard.has(i)), nearest = () => { let b = null, bd = 1e9; for (const i of unheard) { const d = dist(S.px, S.pz, REPORTS[i].x, REPORTS[i].z); if (d < bd) { bd = d; b = i; } } return b; };
      L.push({ id: 'map', req: true, t: '지도에서 길 고르기', n: () => [st.step, 4], how: `아래 카드에서 길을 고른다 — 띠의 값이 바뀐다 · ${PICK}초 안에 못 고르면 참모가 능선 길로`, done: () => st.step >= 4, at: () => (ph === 'brief' || ph === 'map' ? [S.px, S.pz] : null), tag: '🗺 지도', wait: ph !== 'brief' && ph !== 'map' && st.step < 4 });
      const rp = ch.readyPorter();
      L.push({ id: 'cross', req: true, t: '개울 — 짐꾼 넷 손 잡아 건네기', n: () => [st.crossedN, 4], how: () => (near(STONE, 1.7) ? (rp ? '그대로 <b>가만히</b> — 짐꾼 손을 잡아 건넨다' : '다음 짐꾼이 온다 — 기다리자') : '가운데 징검돌(노란 고리)에 서자'), done: () => st.crossed, at: () => (ph === 'creek' && !st.crossed ? (near(STONE, 1.7) && rp ? [rp.u.x, rp.u.z] : STONE) : null), tag: () => (near(STONE, 1.7) ? '🎒 짐꾼 손 잡기' : '🪨 가운데 징검돌'), wait: st.step < 2 });
      L.push({ id: 'lie', req: true, t: '엎드려 순찰 넘기기', how: () => (S.crouch ? '그대로 — 순찰이 지나갈 때까지 숨죽이자' : '<kbd>C</kbd> 엎드리기 — 짐꾼들도 엎드린다'), done: () => st.patrolDone, at: () => (ph === 'creek' && st.crossed && !st.patrolDone ? [S.px, S.pz] : null), tag: () => (S.crouch ? '🤫 숨죽이기' : '⬇ 엎드려!'), wait: !st.crossed });
      L.push({ id: 'outA', req: true, t: '북쪽 숲길로', how: '초록 고리까지 걸어가자', done: () => st.outA, at: () => (ph === 'creek' && st.patrolDone && !st.outA ? EXIT_A : null), tag: '🌲 북쪽 숲길', wait: !st.patrolDone });
      L.push({ id: 'tree', req: true, t: '신호 나무에서 다른 부대 만나기', how: () => (near(TREE, 2.6) ? '척후의 천이 <b>붉으면</b> <kbd>F</kbd> — 흰 천은 「누구냐」' : '천을 묶은 큰 나무 아래(노란 고리)에 서자'), done: () => st.metScout, at: () => (ph === 'tree' && !st.metScout ? (near(TREE, 2.6) && st.sig.on ? [P.sc.x, P.sc.z] : TREE) : null), tag: () => (near(TREE, 2.6) && st.sig.on ? (st.sig.col === 'red' ? '🚩 붉은 천 — 지금 F!' : '🏳 흰 천 — 누구냐?') : '🌲 신호 나무'), wait: st.step < 3 });
      L.push({ id: 'hunt', req: false, t: '동쪽 비탈 살피기 — 포수 무리', how: '<kbd>Space</kbd> 꾹 — 동쪽 비탈의 가는 연기를 찾자', done: () => st.metHunters, gone: () => st.step >= 3 && ph !== 'tree' && !st.metHunters, at: () => (ph === 'tree' && st.metScout && !st.metHunters ? SMOKE : null), tag: '🔥 가는 연기?' });
      L.push({ id: 'outB', req: true, t: '숲속 빈터로', how: '초록 고리까지 걸어가자', done: () => st.outB, at: () => (ph === 'tree' && st.metScout && !st.outB ? EXIT_B : null), tag: '🌲 숲속 빈터', wait: !st.metScout });
      L.push({ id: 'news', req: true, t: '척후들 소식 듣기(둘 이상)', n: () => [st.heard.size, 3], how: '척후 곁 파란 고리에서 <b>가만히</b> — 저마다 본 것이 다르다', done: () => st.heard.size >= 2, at: () => (ph === 'council' && st.heard.size < 2 ? (() => { const i = nearest(); return i == null ? null : [P.rep[i].x, P.rep[i].z]; })() : null), tag: () => { const i = nearest(); return i == null ? '' : `👂 ${REPORTS[i].name}`; }, wait: st.step < 4 });
      L.push({ id: 'news3', req: false, t: '세 번째 소식도 듣기', how: '남은 척후의 말까지 들으면 회의에서 더 잘 고른다', done: () => st.heard.size >= 3, gone: () => !!st.council && st.heard.size < 3, at: () => (ph === 'council' && st.heard.size === 2 && !st.council && st.sub !== 'vote' ? (() => { const i = nearest(); return i == null ? null : [P.rep[i].x, P.rep[i].z]; })() : null), tag: () => { const i = nearest(); return i == null ? '' : `👂 ${REPORTS[i].name}`; } });
      L.push({ id: 'meet', req: true, t: '회의 — 싸울까, 피할까', how: () => (st.sub === 'vote' ? '아래 카드에서 고르자' : '모닥불 곁 그루터기 지도(노란 고리)에 <b>가만히</b>'), done: () => !!st.council, at: () => (ph === 'council' && st.heard.size >= 2 && !st.council ? MEETP : null), tag: '🗺 회의 자리', wait: st.heard.size < 2 });
      return L; },
    tags(put) {
      if (st.ph === 'creek') { if (st.sub === 'cross') put(STONE[0], H(STONE[0], STONE[1]) + 1.8, STONE[1], '🪨 징검돌'); if (st.patrol && !st.patrol.gone && st.sub === 'patrol') { const cen = army.center(st.patrol); if (cen) put(cen[0], H(cen[0], cen[1]) + 4, cen[1], '⚠ 적 순찰<small>서쪽 능선</small>', 'hot'); } }
      if (st.ph === 'tree') { if (!st.metScout) put(TREE[0] + 0.6, H(TREE[0], TREE[1]) + 5, TREE[1] - 3.2, '🌲 신호 나무'); if (st.sig.on && !st.metScout) put(P.sc.x, H(P.sc.x, P.sc.z) + 3.6, P.sc.z, st.sig.col === 'red' ? '🚩 붉은 천<small>지금 F 로 답하라</small>' : '🏳 흰 천<small>누구냐?</small>', st.sig.col === 'red' ? 'hot' : ''); }
      if (st.ph === 'council' && !st.council) { put(140.5, H(140, -41) + 3.6, -41, '김좌진 부대'); put(141, H(141, -18) + 3.6, -18, '홍범도 부대');
        REPORTS.forEach((r, i) => { if (!st.heard.has(i) && dist(S.px, S.pz, r.x, r.z) < 70) put(r.x, H(r.x, r.z) + 2.9, r.z, `👂 ${r.name}`); });
        if (st.heard.size >= 2) put(STUMP[0], H(STUMP[0], STUMP[1]) + 2.2, STUMP[1], '🗺 회의 자리', 'good'); } },
    mini(g, k, X, Z) { const dot = (p, col, r = 4) => { g.fillStyle = col; g.beginPath(); g.arc(X(p[0]), Z(p[1]), r, 0, 6.28); g.fill(); };
      if (st.ph === 'creek') { dot(STONE, '#ffcf4d'); if (st.patrolDone) dot(EXIT_A, '#7ad07a'); g.strokeStyle = '#6aa0d0'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(132), Z(STONE[1])); g.lineTo(X(156), Z(STONE[1])); g.stroke(); }
      if (st.ph === 'tree') { dot(TREE, '#ffcf4d'); if (st.metScout) dot(EXIT_B, '#7ad07a'); }
      if (st.ph === 'council') { dot(FIRE, '#ff9a40', 5); REPORTS.forEach((r, i) => { if (!st.heard.has(i)) dot([r.x, r.z], '#8ad0ff'); }); } },
    /* ───── 끝 ───── */
    finish() { if (st.done) return; st.done = true; ch.board.hide(); S.frozen = false;
      const T = S.tags, B = S.band, cnt = { road: 0, ridge: 0, creek: 0 }; st.taken.forEach((k) => cnt[k]++);
      let route = 'ridge', best = -1; st.taken.forEach((k) => { if (cnt[k] >= best) { best = cnt[k]; route = k; } });
      T.route = route; T.routeName = ROUTES[route].name; T.met = st.met; T.council = st.council || 'fight';
      T.b32 = { taken: st.taken.slice(), spotted: st.spotted, sig: st.sigRes || 'none', hunters: st.metHunters ? 1 : 0, heard: st.heard.size, timeout: st.timeout ? 1 : 0, assist: st.assist.slice(), chase: Math.round(st.chase) };
      const fight = T.council === 'fight', names = st.taken.map((k) => ROUTES[k].icon + ' ' + ROUTES[k].name);
      const head = st.timeout ? '두 장군이 먼저 정했다 — 맞서기로' : fight ? '숲에 모였다 — 맞서기로 했다' : '숲에 모였다 — 비켜 가기로 했다';
      c.endChapter({ b0: st.b0, t0: st.t0, head,
        marks: [{ t: `지도 길 ${st.taken.map((k) => ROUTES[k].icon).join('')}`, ok: cnt.road <= 1 }, { t: `순찰 ${st.spotted ? '들킴' : '넘김'}`, ok: !st.spotted }, { t: `만난 부대 ${st.met}/2`, ok: st.met >= 2 }, { t: `들은 소식 ${st.heard.size}/3`, ok: st.heard.size >= 3 }, { t: `👣 흔적 ${Math.round(B.trace)}`, ok: B.trace <= 25 }],
        lines: [`지도 위의 길 — ${names.join(' → ')}${cnt.road ? ` · 큰길 마을 ${cnt.road}곳이 밥을 내주었다 — 배는 불렀지만 발자국이 남았다` : ''}`,
          `개울가 — 짐꾼 넷의 손을 잡아 건넸다${st.assist.includes('cross') ? '(덕보가 거들었다)' : ''} · 서쪽 능선의 순찰을 ${st.spotted ? '피하지 못했다 — 우리 줄을 보았다' : '엎드려 넘겼다'}`,
          `신호 나무 — ${st.sigRes === 'ok' ? '붉은 천에 맞춰 신호로 답했다' : '서로 알아보느라 늦었다'} · ${st.metHunters ? '동쪽 비탈의 포수 무리도 함께 왔다' : '동쪽 비탈의 연기는 못 보았다'}`,
          `숲속 회의 — 척후 소식 ${st.heard.size}가지를 듣고 「${fight ? '싸운다' : '피한다'}」${st.timeout ? '(두 장군이 정했다)' : ''}. 그러나 그날 저녁 남쪽 골짜기에 횃불 줄 — 적이 먼저 따라잡았다`],
        pass: [`👥 부대 ${Math.round(B.troop)} · 🎯 탄약 ${Math.round(B.ammo)} · 🍚 배고픔 ${Math.round(B.hunger)} → 4막 청산리 엿새를 이 값으로 시작`,
          fight ? '🗺 싸우기로 했다 → 포위망이 덜 조여진 채 시작' : '🗺 피하기로 했다 → 쉬고 시작하지만 적이 더 가까이 와 있다',
          `🧥 겨울옷 ${hasCoat ? '있음 — 청산리의 밤 추위를 견딘다' : '없음 — 청산리의 밤마다 부대가 조금씩 준다'}`,
          `👣 흔적 ${Math.round(B.trace)} · 🏘 마을 ${Math.round(B.village)} — 큰길 마을에 남긴 발자국은 5막에서 값을 치른다`],
        hist: '역사 한 줄: 김좌진 · 홍범도 등이 이끄는 독립군 연합 부대가 청산리 일대에서 일본군을 크게 이겼다(교과서 — 4막).<br><small>지도 위의 길 셋(큰길 · 능선 · 물길) · 개울과 짐꾼 · 순찰 · 신호 나무 · 만난 부대와 포수 무리 · 척후들의 소식 · 숲속 회의와 그 물음 · 횃불 줄, 그리고 김좌진과 홍범도가 하는 말은 모두 놀이로 꾸민 것이다. 부대들이 언제 · 어느 길로 옮겨 어디서 모였는지는 교과서에 나오지 않는다.</small>', delay: 0.4 }); },
    dispose() { if (ch.board) ch.board.remove(); const el = document.getElementById('spot'); if (el) el.style.display = 'none'; if (st.crowd) { st.crowd.clear(); st.crowd.flush(0, 0); } S.frozen = false; S.detOn = false;
      for (const o of [st.leafPts, ...st.props, ...st.torches.map((q) => q.s)]) if (o) scene.remove(o); for (const s of st.smokes) s.on = false; } };

  /* ───── 종이 지도 판(청산리 「쫓기는 길」 지도의 생각을 빌려 새로 그림) ───── */
  function makeBoard() {
    const css = document.createElement('style'); css.id = 'b32css';
    css.textContent = 'body.b32map #mis,body.b32map #todo,body.b32map #mini,body.b32map #right,body.b32map .btn,body.b32map #stick,body.b32map #keys2,body.b32map #time,body.b32map #tags,body.b32map .talk,body.b32map #back2{display:none!important}'
      + 'body.b32map #choice{background:linear-gradient(180deg,rgba(40,30,10,0) 0,rgba(40,30,10,.35) 100%);padding-bottom:2vh;gap:8px}body.b32map #choice .q{font-size:17px;padding:6px 16px 7px}body.b32map #choice .q small{font-size:12.5px}'
      + 'body.b32map #choice button{padding:8px 12px 7px;width:min(300px,94vw)}body.b32map #choice .cc{gap:7px}body.b32map #choice button .ic{display:inline;font-size:18px;margin-right:6px}body.b32map #choice button b{display:inline;font-size:17px}'
      + 'body.b32map #choice button small{font-size:12px;margin:2px 0 3px}body.b32map #choice button i{font-size:12px;padding:2px 0}'
      + '@media (min-width:760px){body.b32map #choice{align-items:flex-end;justify-content:center;padding:64px 16px 10px 0;background:none}body.b32map #choice .q{width:300px;box-sizing:border-box;font-size:16px}body.b32map #choice .cc{flex-direction:column;flex-wrap:nowrap;width:300px;max-width:300px}body.b32map #choice button{width:300px}}'
      + '@media (max-width:759px){body.b32map #choice{justify-content:flex-end;padding:0 8px 2vh}body.b32map #choice .q{font-size:15px}body.b32map #choice button{padding:6px 10px;font-size:13px}body.b32map #choice button small{display:none}body.b32map #choice button kbd{display:none}}';
    document.head.appendChild(css);
    const cv = document.createElement('canvas'); cv.id = 'b32map'; cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:4;display:none;pointer-events:none'; document.body.appendChild(cv);
    const g = cv.getContext('2d'), MW = 160, MH = 90; let resv = 0;
    /* 바탕 무늬(산 · 숲 · 마을)는 한 번 정해 둔다 */
    let r = 7; const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
    const MOUNTS = [[30, 9, 6], [44, 15, 5], [58, 8, 6], [76, 14, 5], [90, 9, 6], [106, 20, 5], [120, 11, 6], [138, 22, 5], [152, 12, 5], [20, 50, 4], [80, 34, 4], [108, 38, 4], [138, 46, 4], [48, 64, 4], [122, 78, 4], [70, 80, 3.5]];
    const TREES = []; for (const [cx, cy, rr, n] of [[28, 34, 11, 16], [56, 44, 9, 12], [16, 62, 9, 12], [44, 24, 7, 8], [84, 46, 6, 6], [66, 66, 7, 8], [36, 76, 8, 10]]) for (let i = 0; i < n; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * rr; TREES.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7]); }
    TREES.sort((a, b) => a[1] - b[1]);
    function fit() { const W = innerWidth, Hh = innerHeight, dpr = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(Hh * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); }
      const ce = document.getElementById('choice'), q = ce && ce.style.display === 'flex' ? ce.querySelector('.q') : null; if (q) { const rr2 = Hh - q.getBoundingClientRect().top + 8; if (rr2 > resv && rr2 < Hh * 0.72) resv = rr2; }
      const phone = W < 640, wide = W >= 760, top = phone ? 172 : 118, x0 = wide ? 16 : 6, x1 = wide ? W - 336 : W - 6, bot = wide ? 14 : Math.max(resv, phone ? 300 : 220), aw = x1 - x0, ah = Math.max(110, Hh - top - bot);
      let k = Math.min(aw / MW, ah / MH), ox = x0 + (aw - MW * k) / 2, oy = top + (ah - MH * k) / 2;
      if (phone) { /* 좁은 화면: 지금 고르는 마디 둘레를 크게(종이 지도를 당겨 본다) */ k = Math.min(aw / 92, ah / 52); const i = Math.min(3, st.anim ? st.anim.from : st.step), m = [(NODES[i][0] + NODES[i + 1][0]) / 2, (NODES[i][1] + NODES[i + 1][1]) / 2];
        ox = clamp((x0 + x1) / 2 - m[0] * k, x1 - MW * k, x0); oy = MH * k > ah ? clamp(top + ah / 2 - m[1] * k, top + ah - MH * k, top) : top + (ah - MH * k) / 2; }
      return { W, Hh, dpr, k, ox, oy, phone, cx: (x0 + x1) / 2, aw, x0, top, ah }; }
    const nUp = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; let nx = -dy / L, ny = dx / L; if (ny > 0) { nx = -nx; ny = -ny; } return [nx, ny]; };
    function curve(i, kind) { const a = NODES[i], b = NODES[i + 1], [nx, ny] = nUp(a, b), out = [];
      for (let j = 0; j <= 20; j++) { const t = j / 20, bow = Math.sin(t * Math.PI), off = kind === 'ridge' ? 9 * bow : kind === 'road' ? -8 * bow : 1.4 * Math.sin(t * Math.PI * 6) * bow - 0.5 * bow; out.push([lerp(a[0], b[0], t) + nx * off, lerp(a[1], b[1], t) + ny * off]); } return out; }
    function draw(tt) {
      if (cv.style.display === 'none') return; const { W, Hh, dpr, k, ox, oy, phone, cx, aw, x0, top, ah } = fit(); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const P = (p) => [ox + p[0] * k, oy + p[1] * k], fs = (n) => Math.max(10, Math.round(n * k * 1.1));
      /* 바탕 종이 */
      const bg = g.createRadialGradient(W / 2, Hh / 2, 60, W / 2, Hh / 2, Math.max(W, Hh) * 0.75); bg.addColorStop(0, '#3a3224'); bg.addColorStop(1, '#16120c'); g.fillStyle = bg; g.fillRect(0, 0, W, Hh);
      g.save(); g.beginPath(); g.rect(x0, top, aw, ah); g.clip(); g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 18; g.fillStyle = '#eadcb8'; g.fillRect(ox - 6, oy - 6, MW * k + 12, MH * k + 12); g.restore();
      const pg = g.createLinearGradient(ox, oy, ox + MW * k, oy + MH * k); pg.addColorStop(0, '#efe2c0'); pg.addColorStop(0.5, '#e6d4aa'); pg.addColorStop(1, '#dcc79a'); g.fillStyle = pg; g.fillRect(ox, oy, MW * k, MH * k);
      g.strokeStyle = '#6a4e28'; g.lineWidth = 2; g.strokeRect(ox + 3, oy + 3, MW * k - 6, MH * k - 6); g.strokeStyle = 'rgba(106,78,40,.45)'; g.lineWidth = 1; g.strokeRect(ox + 7, oy + 7, MW * k - 14, MH * k - 14);
      g.save(); g.beginPath(); g.rect(ox + 3, oy + 3, MW * k - 6, MH * k - 6); g.clip();
      /* 두만강 */
      g.strokeStyle = 'rgba(70,120,170,.75)'; g.lineWidth = 3.2 * k; g.lineCap = 'round'; g.beginPath(); [[96, 94], [112, 87], [130, 89], [146, 84], [164, 87]].forEach((p, j) => { const q = P(p); j ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.stroke();
      g.font = `italic bold ${fs(3.4)}px serif`; g.fillStyle = 'rgba(40,80,130,.9)'; g.textAlign = 'center'; { const q = P([124, 85]); g.fillText('두만강', q[0], q[1]); }
      /* 개울(물길이 따라가는 물) */
      g.strokeStyle = 'rgba(110,160,200,.45)'; g.lineWidth = 2.4 * k; for (let i = 0; i < 4; i++) { g.beginPath(); curve(i, 'creek').forEach((p, j) => { const q = P(p); j ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.stroke(); }
      /* 산 */
      const mount = (x, y, s, snow) => { const a = P([x - s, y + s * 0.8]), b = P([x, y - s * 0.9]), cc = P([x + s, y + s * 0.8]); g.fillStyle = '#b89a6a'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(cc[0], cc[1]); g.closePath(); g.fill(); g.fillStyle = '#8a6a40'; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(cc[0], cc[1]); g.lineTo(b[0] + (cc[0] - b[0]) * 0.2, cc[1]); g.closePath(); g.fill();
        g.strokeStyle = '#5a4020'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(cc[0], cc[1]); g.stroke(); if (snow) { g.fillStyle = '#fbf8f0'; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] - (b[0] - a[0]) * 0.32, b[1] + (a[1] - b[1]) * 0.32); g.lineTo(b[0] + (cc[0] - b[0]) * 0.32, b[1] + (cc[1] - b[1]) * 0.32); g.closePath(); g.fill(); g.stroke(); } };
      for (const [x, y, s] of MOUNTS) mount(x, y, s, s >= 6);
      mount(11, 14, 10, true); g.font = `bold ${fs(3.4)}px serif`; g.textAlign = 'left'; { const q = P([2.5, 26.5]); g.lineWidth = 3; g.strokeStyle = 'rgba(240,228,200,.95)'; g.strokeText('← 백두산 쪽', q[0], q[1]); g.fillStyle = '#3a2a10'; g.fillText('← 백두산 쪽', q[0], q[1]); }
      /* 숲 */
      for (const [x, y] of TREES) { const q = P([x, y]), s = k * 1.5; g.fillStyle = '#5a4428'; g.fillRect(q[0] - s * 0.12, q[1], s * 0.24, s * 0.7); g.fillStyle = '#5a7a3a'; g.beginPath(); g.moveTo(q[0] - s * 0.8, q[1] + s * 0.2); g.lineTo(q[0], q[1] - s * 1.4); g.lineTo(q[0] + s * 0.8, q[1] + s * 0.2); g.closePath(); g.fill(); g.strokeStyle = 'rgba(40,60,20,.7)'; g.lineWidth = 1; g.stroke(); }
      /* 길: 지나온 마디는 고른 길만 진하게 · 지금 마디는 셋을 또렷하게 · 앞은 흐리게 */
      const cur = st.anim ? st.anim.from : st.step;
      for (let i = 0; i < 4; i++) { const done = i < cur || (st.anim && i === cur), kinds = done ? [st.taken[i]] : ORDER;
        for (const kd of kinds) { if (!kd) continue; const pts = curve(i, kd), R = ROUTES[kd]; g.strokeStyle = R.col; g.globalAlpha = done ? 1 : i === cur ? 0.95 : 0.3; g.lineWidth = done ? 1.5 * k : i === cur ? 1.1 * k : 0.6 * k; g.setLineDash(kd === 'ridge' ? [1.6 * k, 1.1 * k] : kd === 'road' ? [] : [0.6 * k, 0.5 * k]);
          g.beginPath(); pts.forEach((p, j) => { const q = P(p); j ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
          if (kd === 'road' && (i === cur || done)) { const m = pts[10]; for (const dx of [-2.6, 2.4]) { const q = P([m[0] + dx, m[1] + 3.6]), s = k * 1.3; g.fillStyle = '#c8a878'; g.fillRect(q[0] - s, q[1] - s * 0.6, s * 2, s * 1.2); g.fillStyle = '#7a4a2a'; g.beginPath(); g.moveTo(q[0] - s * 1.3, q[1] - s * 0.5); g.lineTo(q[0], q[1] - s * 1.5); g.lineTo(q[0] + s * 1.3, q[1] - s * 0.5); g.closePath(); g.fill(); } }
          if (i === cur && !st.anim && !done) { const m = pts[10], q = P(m), lab = `${ORDER.indexOf(kd) + 1} ${R.icon} ${R.name}`; g.font = `bold ${fs(3.2)}px sans-serif`; const w = g.measureText(lab).width + 12, hh = fs(3.2) + 8, yo = kd === 'ridge' ? -hh - 2 : kd === 'road' ? 8 : -hh / 2;
            g.fillStyle = 'rgba(255,250,236,.95)'; g.strokeStyle = R.col; g.lineWidth = 2; g.beginPath(); g.roundRect(q[0] - w / 2, q[1] + yo, w, hh, 6); g.fill(); g.stroke(); g.fillStyle = '#2a2010'; g.textAlign = 'center'; g.fillText(lab, q[0], q[1] + yo + hh - 6); } } }
      /* 마디 */
      NODES.forEach((n, i) => { const q = P(n), here = i === st.step && !st.anim; g.fillStyle = i < st.step ? '#6a5030' : here ? '#ffcf4d' : '#fffaf0'; g.strokeStyle = '#3a2a10'; g.lineWidth = 2; g.beginPath(); g.arc(q[0], q[1], Math.max(here ? 7 : 5, (here ? 2.2 : 1.4) * k), 0, 6.28); g.fill(); g.stroke();
        g.font = `bold ${fs(i === 4 ? 3.6 : 3.2)}px sans-serif`; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(240,228,200,.95)'; const ly = q[1] + (i === 2 ? 2.6 * k + fs(3.2) : -2.4 * k); g.strokeText(NODE_NAME[i], q[0], ly); g.fillStyle = '#2a2010'; g.fillText(NODE_NAME[i], q[0], ly); });
      { const q = P(NODES[4]); g.font = `${fs(2.8)}px sans-serif`; g.fillStyle = '#4a3a20'; g.fillText('회의 자리', q[0], q[1] + 2.4 * k + fs(2.8)); }
      /* 우리 */
      let me = NODES[Math.min(4, st.step)]; if (st.anim) { const pts = curve(st.anim.from, st.anim.kind), f = clamp(st.anim.t / st.anim.sec, 0, 1) * 20, j = Math.min(19, Math.floor(f)), u = f - j; me = [lerp(pts[j][0], pts[j + 1][0], u), lerp(pts[j][1], pts[j + 1][1], u)]; }
      /* 적: 오른쪽 아래(봉오동 쪽)에서 우리 뒤를 따라온다 — 능선 길로 멀리 살폈으면 붉은 화살, 아니면 흐린 연기 */
      { const E0 = [158, 84], f = clamp(st.chase / 115, 0, 0.9), ex = lerp(E0[0], me[0], f), ey = lerp(E0[1], me[1], f) + Math.sin(tt * 0.8) * 0.6, q = P([ex, ey]), a = Math.atan2(me[1] - ey, me[0] - ex);
        if (st.seenEnemy) { g.save(); g.translate(q[0], q[1]); g.rotate(a); const s = k * 1.2; g.fillStyle = '#c8301e'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(3 * s, 0); g.lineTo(-2 * s, -2 * s); g.lineTo(-1 * s, 0); g.lineTo(-2 * s, 2 * s); g.closePath(); g.fill(); g.stroke(); g.restore(); g.font = `bold ${fs(2.9)}px sans-serif`; g.fillStyle = '#7a1a0a'; g.textAlign = 'center'; g.fillText('적 큰 부대', q[0], q[1] + 3.6 * k); }
        else { g.fillStyle = 'rgba(100,90,80,.45)'; for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(q[0] + Math.sin(tt + j) * k * 0.6, q[1] - j * k * 1.1, k * (1.1 + j * 0.4), 0, 6.28); g.fill(); } g.font = `bold ${fs(2.9)}px sans-serif`; g.fillStyle = '#4a4038'; g.textAlign = 'center'; g.fillText('? 뒤쫓는 적', q[0], q[1] + 3.4 * k); } }
      { const q = P(me), s = Math.max(13, k * 3.2); g.fillStyle = '#ffcf4d'; g.strokeStyle = '#2a2010'; g.lineWidth = 3; g.beginPath(); g.arc(q[0], q[1], s, 0, 6.28); g.fill(); g.stroke(); g.font = `900 ${Math.round(s * 0.8)}px sans-serif`; g.fillStyle = '#2a2010'; g.textAlign = 'center'; g.fillText('우리', q[0], q[1] + s * 0.28); }
      /* 나침반 · 길 보기 */
      { const q = P([152, 8]), s = k * 3; g.strokeStyle = '#3a2a10'; g.fillStyle = '#3a2a10'; g.lineWidth = 2; g.beginPath(); g.moveTo(q[0], q[1] - s); g.lineTo(q[0] - s * 0.4, q[1] + s * 0.5); g.lineTo(q[0], q[1] + s * 0.2); g.lineTo(q[0] + s * 0.4, q[1] + s * 0.5); g.closePath(); g.fill(); g.font = `bold ${fs(3)}px serif`; g.textAlign = 'center'; g.fillText('북', q[0], q[1] - s - 3); }
      g.restore(); g.restore();
      /* 위 글: 지금 마디 · 지난 길에서 생긴 일 */
      const msg = st.anim ? `${ROUTES[st.anim.kind].icon} ${ROUTES[st.anim.kind].name}으로 간다…` : `지도 판 ${Math.min(4, st.step + 1)}/4 · ${NODE_NAME[Math.min(4, st.step)]} — 다음 길을 고르자`;
      const sub = st.anim ? '' : st.msg || ''; g.textAlign = 'center';
      g.font = `900 ${phone ? 15 : 18}px sans-serif`; const w1 = g.measureText(msg).width; g.font = `700 ${phone ? 12 : 13.5}px sans-serif`; const subL = wrap(sub, aw - 30), w2 = Math.max(0, ...subL.map((l) => g.measureText(l).width)), bw = Math.min(aw, Math.max(w1, w2) + 36), bh = (phone ? 30 : 34) + subL.length * (phone ? 16 : 18), by = Math.max(56, oy - bh - 10);
      g.fillStyle = 'rgba(24,20,14,.88)'; g.strokeStyle = 'rgba(216,169,74,.6)'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(cx - bw / 2, by, bw, bh, 9); g.fill(); g.stroke();
      g.fillStyle = '#fff4d8'; g.font = `900 ${phone ? 15 : 18}px sans-serif`; g.fillText(msg, cx, by + (phone ? 19 : 22)); g.fillStyle = '#e8d4a0'; g.font = `700 ${phone ? 12 : 13.5}px sans-serif`; subL.forEach((l, i) => g.fillText(l, cx, by + (phone ? 37 : 42) + i * (phone ? 16 : 18)));
      if (!st.anim && st.ph === 'map') { const kk = clamp(1 - st.pickT / PICK, 0, 1); g.fillStyle = 'rgba(255,207,77,.85)'; g.fillRect(cx - bw / 2 + 9, by + bh - 4, (bw - 18) * kk, 2.5); } }
    function wrap(s, maxW) { if (!s) return []; const out = []; let line = ''; for (const wd of s.split(' ')) { const t = line ? line + ' ' + wd : wd; if (g.measureText(t).width > maxW && line) { out.push(line); line = wd; } else line = t; } if (line) out.push(line); return out.slice(0, 3); }
    function show() { cv.style.display = 'block'; document.body.classList.add('b32map'); }
    function hide() { cv.style.display = 'none'; document.body.classList.remove('b32map'); }
    function remove() { hide(); cv.remove(); css.remove(); }
    return { show, hide, draw, remove };
  }
  return ch;
}
