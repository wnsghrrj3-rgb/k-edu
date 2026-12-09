/* 2막 · 마을 사람 「산으로」 (1920년 여름 · 봉오동 전투 전날 밤 → 새벽 · 상촌 → 피난 골) — 설계 「큰판셋 v1」 B-3 자리 셋 · B-6 2장의 마을 사람 쪽
   「나」는 상촌에서 자란 열다섯 살. 어머니 · 동생 복남이와 산다. 싸움터에는 못 들어간다 — 싸움은 산 너머 소리와 연기로만.
   차례: 우리 집 아궁이 끄기 → 이웃 세 집 깨우기(구장 댁 · 복순 어멈과 봉이네 · 김 노인 댁) · 구장 댁 누렁이 고삐 풀기 · 김 노인 모셔 오기
        → 우물가에서 줄 세우기 → 등불 들고 앞장서 피난 골로(갈림길: 골짜기 길 / 숲 등성이길 — 마을 사람만 아는 길)
        → 바위 밑에서 등불 끄기 → 새벽: 산 너머 콩 볶는 소리 — 복남이가 울지 않게 → 비가 쏟아진다.
   골라서: 이웃 아궁이 불 끄기 · 어머니가 싼 주먹밥을 학교 마당 솥단지에게(배고픔 −, 흔적 +) · 길에서 칭얼대는 복남이 달래기.
   가만히 있어도 끝난다: 어머니 · 구장 · 봉이가 대신 하고(마을 조금 −), 날이 밝으면 구장이 남은 사람을 서둘러 데리고 오른다(마을 −4 · 흔적 +4).
   맞물림(B-4): 주먹밥은 부대를 살리지만 흔적을 남긴다 · 소를 데리고 짧은 길로 가면 진흙에 발자국이 남는다.
   넘기는 값: S.tags.v2{ head, ok, upN, upAll, fires, fireLeft, cow, branch, kim, rice, cries, late } · 함께 upN/upAll/villUp/fires/fireLeft(3막이 읽는다).
   이름 · 길 · 숫자는 놀이로 꾸민 것. 한 줄 가운데 슬래시 두 개 주석 금지. */
import { clamp, dist, canvasTex } from '../scene/kit.js';

export const START = [182.5, 233.5], WELL = [189, 203], FORK = [214, 214], REF = [272, 242], SEAT = [276, 239], BOK_SEAT = [270.5, 236], COW0 = [171, 213], SOT = [192, 249];
export const P1 = [[189, 203], [196, 212], [214, 214]];
export const BR = {
  A: { name: '골짜기 길', pts: [[214, 214], [230, 222], [248, 232], [264, 239], [272, 242]] },
  B: { name: '숲 등성이길', pts: [[214, 214], [222, 234], [238, 252], [258, 258], [270, 250], [272, 242]] } };
const EAST_PATH = [[196, 212], [214, 214], [230, 222], [248, 232], [264, 239]];
const SEE = 20, LEN = 195, DAWN_RAIN = 40, DAWN_END = 49;
const MINE = [0, 1, 2], HOME = 6, EAST = [7, 3, 4, 5];
const NAME = { 0: '구장 댁', 1: '복순 어멈 · 봉이네', 2: '김 노인 댁', 6: '우리 집' };
/* 동쪽 줄(구장이 도는 집) 사람: 집마다 */
const EAST_WHO = { 3: ['vil', 'vilw', 'kid'], 4: ['vil'], 5: ['vilw'], 7: ['vil'] };
const BOOMS = [7, 9.6, 12.4, 15, 17.8, 20.2, 23, 25.6, 28.4, 31, 33.6, 36.4];

export default function v2(c) {
  const { S, say, cmd, band, pad, pads, put, ppl, choose, SFX, H, VILLAGES, chimneys, card, scene, THREE, fx } = c;
  const st = { ph: 'night', t: 0, b0: null, t0: null, fire0: false, woke: new Set(), wokeAt: {}, wokeBy: {}, fireOut: new Set(), cow: null, kimLed: null, gathered: false, lineOn: false, branch: null, arrived: false, lamp: true, rice: null, riceHave: false,
    fuss: 0, cries: 0, cryNight: 0, calm: null, boom: 0, dawnT: 0, late: false, path: null, meS: 0, broken: false, line: [], east: [], guI: 0, guT: 0, guDone: false, glow: [], smokes: [], arrT: 0, lampT: 0, nightK: 0, upSet: new Set(), done: false, cowSay: 8 };
  const P = {}, $ = (id) => document.getElementById(id);
  const HOUSES = VILLAGES.sang.map(([x, z], i) => ({ i, x, z, dx: x + (x < 184 ? 5.5 : -5.5), dz: z }));
  const door = (i) => [HOUSES[i].dx, HOUSES[i].dz];
  const mkPath = (pts) => c.path(pts);
  const ch = {
    id: 'v2', title: '산으로', when: '1920년 여름 · 봉오동 전투 전날 밤', place: '봉오동 상촌 · 피난 골', len: LEN, region: [150, 160, 290, 270], miniR: [146, 156, 292, 274], zones: ['sang', 'east', 'refuge'], yaw: 0,
    goal: '날이 밝기 전에 — 이웃을 깨워 줄을 세우고, 등불 들고 피난 골로', idle: '밤이 깊어 간다',
    sameLine: '🍂 여름이 가고 가을이 온다 — 3막은 그 가을 아침에서 시작한다',
    get st() { return st; }, P, HOUSES,
    start() {
      st.b0 = { ...S.band }; st.t0 = { ...S.tags };
      S.px = START[0]; S.pz = START[1]; S.pdir2 = Math.PI;
      st.lampL = new THREE.PointLight(0xffb060, 24, 15, 1.6); scene.add(st.lampL);
      ch.night(0);
      /* 아궁이 불빛(문간) — 여덟 집. 굴뚝 연기도 같이 */
      const tex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,214,140,1)'); r.addColorStop(0.4, 'rgba(255,150,60,.55)'); r.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
      for (const h of HOUSES) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.position.set(h.x + (h.dx - h.x) * 0.45, H(h.x, h.z) + 1.1, h.z); s.scale.set(4, 4, 1); scene.add(s); st.glow.push(s); }
      for (const i of [HOME, ...MINE]) pad('h' + i, HOUSES[i].dx, HOUSES[i].dz, 0xffcf4d, 1.9);
      pad('cow', COW0[0] + 1.6, COW0[1], 0xffcf4d, 2.0); pad('well', WELL[0], WELL[1], 0xffcf4d, 2.4); pad('fork', FORK[0], FORK[1], 0x8ad0ff, 2.6); pad('seat', SEAT[0], SEAT[1], 0xffcf4d, 2.2); pad('sot', SOT[0] - 1.6, SOT[1] - 1.2, 0x8ad0ff, 2.0);
      /* 누렁이와 외양간 */
      ch.mkCow(); const shed = c.putArt(c.ART.bo_shed ? 'bo_shed' : null, COW0[0] - 3.4, COW0[1] + 3, Math.PI / 2, 0.9);
      /* 우리 식구 */
      P.mom = ppl.cast('vilw', HOUSES[HOME].dx - 1.2, HOUSES[HOME].dz + 1.4, Math.PI / 2, { name: '어머니', role: '나의 어머니', speed: 2.6 }); P.mom.quiet = true; P.mom.look = 'me';
      P.bok = ppl.cast('kid', START[0] - 1.2, START[1] - 1.0, Math.PI, { name: '복남이', role: '내 동생(여섯 살)', small: 0.6, speed: 6.4 }); P.bok.quiet = true;
      /* 이웃(내가 깨울 세 집) — 문을 두드리면 나온다 */
      P.gu = ppl.cast('gu', HOUSES[0].dx - 0.4, HOUSES[0].dz - 1.8, Math.PI * 0.9, { speed: 2.4 }); P.gu.quiet = true; P.gu.m.visible = false;
      P.boks = ppl.cast('bok', HOUSES[1].dx + 0.6, HOUSES[1].dz - 1.0, Math.PI / 2, { speed: 2.6 }); P.boks.quiet = true; P.boks.m.visible = false;
      P.bong = ppl.cast('bong', HOUSES[1].dx + 0.8, HOUSES[1].dz + 1.0, Math.PI / 2, { speed: 3.0 }); P.bong.quiet = true; P.bong.m.visible = false;
      P.kim = ppl.cast('kim', HOUSES[2].dx + 0.6, HOUSES[2].dz, Math.PI / 2, { speed: 1.9 }); P.kim.quiet = true; P.kim.m.visible = false;
      /* 동쪽 줄 사람들(구장이 돈다) */
      for (const i of EAST) EAST_WHO[i].forEach((k, j) => { const h = HOUSES[i], p = ppl.cast(k, h.dx - 0.6, h.dz + j * 1.5 - 1, -Math.PI / 2, { speed: k === 'kid' ? 2.8 : 2.5 }); p.quiet = true; p.m.visible = false; st.east.push({ p, house: i, wp: -1, up: false }); });
      /* 학교 마당 — 봉우리로 오를 채비를 하는 군인들(멀리서 보인다) */
      P.sot = ppl.cast('sot', SOT[0], SOT[1], -Math.PI * 0.75); P.sot.quiet = true; P.sot.look = 'me';
      P.mak = ppl.cast('mak', SOT[0] + 4, SOT[1] + 2, -Math.PI / 2); P.mak.quiet = true;
      /* 산 너머 싸움 연기(새벽에만) */
      for (const [x, z, h] of [[204, 298, 62], [218, 310, 50], [188, 318, 70]]) { const s = c.smokeColumn(scene, x, z, { h, col: 0x6e6962, n: 12, w: 5.2 }); s.on = false; st.smokes.push(s); }
      ch.clearTrees();
      c.later(0.5, () => { ppl.talk(P.mom, '구장 어른이 그러는데, 날이 밝으면 놈들이 이 골로 들어온단다. 그 전에 다 산으로 올라가야 해.', 5); });
      c.later(5.6, () => say('먼저 우리 집 아궁이(노란 고리) — 불 땐 자리는 「방금까지 사람이 있었다」는 표시다', 'f0', 4.4));
      c.later(10.4, () => ppl.talk(P.bok, '어디 가? 나도 같이 가!', 3));
    },
    /* 두 갈래 길 위의 나무는 비운다(길과 줄이 보이게 — 길 양옆 숲은 그대로) */
    clearTrees() { const F = c.forest; st.hidT = []; if (!F || !F.tiles) return; const segs = [];
      for (const pts of [P1, BR.A.pts, BR.B.pts, EAST_PATH]) for (let i = 0; i < pts.length - 1; i++) segs.push([pts[i], pts[i + 1]]);
      const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1); return dist(x, z, a[0] + dx * t, a[1] + dz * t); };
      const near = (x, z) => segs.some(([a, b]) => segD(x, z, a, b) < 6.5) || dist(x, z, REF[0], REF[1]) < 19 || segD(x, z, REF, [REF[0] + 28, REF[1] - 28]) < 13;
      for (const T of F.tiles.values()) { if (!T.tree || !T.tree.length) continue;
        T.tree.forEach((e, i) => { const t = e[1]; if (!near(t[0], t[2])) return; const L = [[T.mTree, i], [T.mMid, T.mid ? T.mid.findIndex((q) => q[1] === t) : -1], [T.mFar, T.far ? T.far.findIndex((q) => q[1][0] === t[0] && q[1][2] === t[2]) : -1]];
          for (const [m, j] of L) if (m && j >= 0 && m.setVisibleAt) { try { m.setVisibleAt(j, false); st.hidT.push([m, j]); } catch (er) { /* 그대로 */ } } }); } },
    mkCow() { let m = c.ART.ox ? c.art('ox') : null;
      if (m) { const bb = new THREE.Box3().setFromObject(m), sz = new THREE.Vector3(); bb.getSize(sz); const L = Math.max(sz.x, sz.z) || 1; m.scale.setScalar(2.3 / L); st.cowLong = sz.x > sz.z ? 'x' : 'z'; }
      else { m = new THREE.Group(); const mat = new THREE.MeshStandardMaterial({ color: 0xa8743a, roughness: 0.9 }); const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 1.9), mat); body.position.y = 1.0; m.add(body); const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.6), mat); head.position.set(0, 1.3, 1.15); m.add(head); for (const [x, z] of [[-0.3, -0.7], [0.3, -0.7], [-0.3, 0.7], [0.3, 0.7]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.6, 0.18), mat); l.position.set(x, 0.3, z); m.add(l); } st.cowLong = 'z'; }
      m.traverse((o) => { if (o.isMesh) o.castShadow = true; });
      scene.add(m); st.cowM = m; P.cow = { x: COW0[0], z: COW0[1], ry: Math.PI / 2, tx: COW0[0], tz: COW0[1], speed: 2.4, m, isCow: true, moving: false };
      ch.placeCow(0); },
    placeCow(dt) { const q = P.cow; const d = dist(q.x, q.z, q.tx, q.tz); q.moving = false;
      if (d > 0.4) { const v = Math.min(d, q.speed * dt); q.x += (q.tx - q.x) / d * v; q.z += (q.tz - q.z) / d * v; const to = Math.atan2(q.tx - q.x, q.tz - q.z); q.ry += Math.atan2(Math.sin(to - q.ry), Math.cos(to - q.ry)) * Math.min(1, dt * 4); q.moving = true; }
      const bob = q.moving ? Math.abs(Math.sin(S.t * 5)) * 0.06 : 0; q.m.position.set(q.x, H(q.x, q.z) + bob, q.z); q.m.rotation.y = q.ry + (st.cowLong === 'x' ? -Math.PI / 2 : 0); },
    night(k) { /* k: 0 한밤 → 1 새벽 */ const m = (a, b) => { const A = new THREE.Color(a), B = new THREE.Color(b); return A.lerp(B, k).getHex(); };
      st.nightK = k;
      c.setLight({ sun: [m(0xa8c0f0, 0xffc890), 0.95 + k * 1.0], hemi: [m(0x6070a0, 0xc8cce0), 0.95 + k * 0.3, m(0x222a1c, 0x4a5236)], fog: [m(0x1c2840, 0xc8b8a8), 70 + k * 70, 300 + k * 240], sky: [m(0x0c1628, 0x5a7ab0), m(0x26365a, 0xf0c8a0), m(0xdce6ff, 0xffd090), [0.4, 0.5 - k * 0.38, -0.6], 0.3 + k * 0.35], clouds: [m(0x7a86a0, 0xf4dcc8), 0.6 + k * 0.3], exp: 1.12 - k * 0.04 });
      ch.sunOff = [60, 70 - k * 40, -40]; },
    /* 채우기 3: 마감 칩 */
    clock() { if (st.ph !== 'night') return null; return { id: 'v2night', what: '날이 밝기 전에 — 이웃을 깨워 피난 골로', left: LEN - st.t, total: LEN, loss: '날이 밝으면 — 못 깨운 집은 스스로 뒤늦게 오른다', who: '어머니', hurry: '동쪽 하늘이 희끄무레하다 — 어서!' }; },
    timeK() { return st.ph === 'night' ? clamp(1 - st.t / LEN, 0, 1) : 0; },
    /* 누가 줄에 서나(차례대로 내 뒤에) */
    lineup() { const L = []; if (st.cow === 'led') L.push({ p: P.cow, gap: 2.8, sp: 2.5, name: '누렁이' }); L.push({ p: P.bong, gap: 5, sp: 2.8, name: '봉이' }, { p: P.boks, gap: 7, sp: 2.6, name: '복순 어멈' }, { p: P.kim, gap: 9.4, sp: 1.9, name: '김 노인', kim: true }, { p: P.mom, gap: 11.8, sp: 2.6, name: '어머니' });
      return L.map((f) => ({ ...f, s: 0 })); },
    update(dt) {
      st.t += dt; const night = st.ph === 'night';
      if (st.lampL) { st.lampL.position.set(S.px + 0.6, H(S.px, S.pz) + 2.2, S.pz + 0.4); const want = st.lamp ? (1 - st.nightK) * 24 : 0; st.lampL.intensity += (want - st.lampL.intensity) * Math.min(1, dt * 4); }
      /* 불빛 깜박 · 끈 집은 꺼진다 */
      st.glow.forEach((s, i) => { const on = !st.fireOut.has(i); s.material.opacity += ((on ? 0.85 + Math.sin(S.t * 11 + i) * 0.12 : 0) - s.material.opacity) * Math.min(1, dt * 3); s.visible = s.material.opacity > 0.02; });
      HOUSES.forEach((h, i) => { if (chimneys[i]) chimneys[i].on = !st.fireOut.has(i); });
      for (const s of st.smokes) s.update(dt);
      ch.placeCow(dt);
      if (night) { ch.assist(); ch.people(dt); ch.eastRow(dt); if (st.lineOn) ch.lead(dt); ch.fussNight(dt); }
      if (night && st.t > LEN && !c.choosing()) ch.forceDawn();
      if (st.ph === 'dawn' || st.ph === 'rain') ch.dawnUpdate(dt);
      /* 고리 */
      const show = (k, v) => { if (pads[k]) pads[k].m.visible = !!v; };
      show('h' + HOME, night && !st.fire0);
      for (const i of MINE) show('h' + i, night && !st.lineOn && (!st.woke.has(i) || !st.fireOut.has(i)));
      show('cow', night && st.woke.has(0) && !st.cow); show('well', night && !st.lineOn && ch.ready()); show('fork', night && st.lineOn && !st.branch);
      show('seat', night && st.arrived); show('sot', night && st.riceHave && !st.rice && !st.lineOn);
      ch.spot();
      S.tension = night ? clamp((st.t - LEN * 0.65) / (LEN * 0.35), 0, 0.5) : st.ph === 'dawn' ? clamp(st.fuss / 160, 0, 0.6) : 0;
      if (night && st.t > LEN * 0.78) say('동쪽 하늘이 희끄무레하다 — 날이 곧 밝는다!', 'late', 3.4);
    },
    /* 가만히 있어도: 어머니 · 구장 · 봉이가 대신 한다(마을 조금 −) */
    assist() { const t = st.t;
      if (!st.fire0 && t > 26) { ch.fireHome(true); }
      if (!st.woke.has(0) && t > 46) ch.wake(0, 'mom');
      if (st.woke.has(0) && !st.woke.has(1) && t > 70) ch.wake(1, 'gu');
      if (st.woke.has(0) && !st.woke.has(2) && t > 90) ch.wake(2, 'gu');
      if (st.woke.has(0) && !st.cow && t > Math.max(112, st.wokeAt[0] + 60)) { st.cow = 'left'; band('village', -2, '누렁이는 외양간에 남았다'); say('누렁이는 외양간에 매인 채 남았다 — 구장 할아버지가 한숨을 쉰다', null, 3.6); }
      if (st.woke.has(2) && !st.kimLed && t > st.wokeAt[2] + 46) { st.kimLed = 'bong'; band('village', -1, '김 노인을 봉이가 모셨다'); ppl.talk(P.bong, '할아버지, 제 어깨 잡으세요!', 3); }
      if (st.arrived && st.lamp && st.arrT > 14) { ppl.talk(P.mom, '등불은 내가 끄마. 어서 앉거라.', 3); ch.lampOff(); } },
    /* 마을 안에서 사람들이 움직이는 것(줄 세우기 전) */
    people(dt) {
      /* 복남이: 내 손을 잡고 따라온다 */
      { const b = P.bok, a = S.pdir2 || 0, tx = S.px - Math.sin(a) * 1.3 + Math.cos(a) * 0.6, tz = S.pz - Math.cos(a) * 1.3 - Math.sin(a) * 0.6; const d = dist(b.x, b.z, S.px, S.pz); b.tx = tx; b.tz = tz; b.speed = d > 4 ? 8.6 : 5.6;
        if (d > 12) { st.fuss = Math.min(100, st.fuss + dt * 5); say('복남이가 멀어졌다 — 「같이 가!」', 'bfar', 2.4); } }
      if (st.lineOn) return;
      /* 어머니: 아궁이를 끄면 주먹밥을 싸서 우물가로 */
      if (st.fire0 && st.t > (st.momGo || 0)) { P.mom.tx = WELL[0] - 3; P.mom.tz = WELL[1] + 3.5; P.mom.look = null; }
      /* 복순 어멈 · 봉이: 깨우면 우물가로 */
      if (st.woke.has(1)) { P.boks.tx = WELL[0] - 4.5; P.boks.tz = WELL[1] + 1; P.bong.tx = WELL[0] - 2.8; P.bong.tz = WELL[1] - 1.6; }
      /* 김 노인: 곁에 붙어 걸으면 따라온다 */
      if (st.woke.has(2)) { const k = P.kim, dW = dist(k.x, k.z, WELL[0] - 4, WELL[1] - 3);
        if (st.kimLed) { k.tx = WELL[0] - 4; k.tz = WELL[1] - 3; }
        else { const d = dist(k.x, k.z, S.px, S.pz); if (d < 8) { k.tx = S.px - 1.2; k.tz = S.pz + 1.2; } else { k.tx = k.x; k.tz = k.z; if (!st.kimWait && d < 30) { st.kimWait = 1; ppl.talk(k, '여보게, 같이 가 주게… 길이 어두워.', 3); } }
          if (dW < 6) { st.kimLed = 'me'; band('village', 2, '김 노인을 우물가까지 모셨다'); ppl.talk(k, '고맙구나. 네 어미가 자식 하나는 잘 키웠다.', 3.4); } } }
      /* 누렁이: 고삐를 풀면 내 뒤를 느릿느릿 */
      if (st.cow === 'led') { const q = P.cow, a = S.pdir2 || 0, d = dist(q.x, q.z, S.px, S.pz); if (d > 3) { q.tx = S.px - Math.sin(a) * 2.6 - Math.cos(a) * 0.8; q.tz = S.pz - Math.cos(a) * 2.6 + Math.sin(a) * 0.8; } q.speed = d > 9 ? 3.6 : 2.4; }
    },
    /* 구장이 동쪽 줄 집을 돈다 → 그 집 사람들이 피난 골로 오른다 */
    eastRow(dt) { if (!st.woke.has(0)) return; const g = P.gu; if (st.t < st.wokeAt[0] + (st.wokeBy[0] === 'me' ? 6.6 : 2)) { g.look = 'me'; return; } g.look = null;
      if (!st.guDone) { const i = EAST[st.guI], d = door(i); g.tx = d[0] - 1.2; g.tz = d[1]; if (dist(g.x, g.z, g.tx, g.tz) < 1.2) { st.guT += dt; if (st.guT > 3) { st.guT = 0; st.fireOut.add(i); for (const e of st.east) if (e.house === i) { e.wp = 0; e.p.m.visible = true; } st.guI++; if (st.guI >= EAST.length) st.guDone = true; } } }
      else if (!g.up) { const w = EAST_PATH[g.wp || 0] || REF; g.tx = w[0] + 1; g.tz = w[1] + 1; if (dist(g.x, g.z, g.tx, g.tz) < 1.2) { if ((g.wp || 0) < EAST_PATH.length) g.wp = (g.wp || 0) + 1; else { g.up = true; st.upSet.add('gu'); } } }
      for (const e of st.east) { const p = e.p; if (e.wp < 0 || e.up) continue; const w = EAST_PATH[e.wp] || [REF[0] + 2, REF[1] - 4], j = ((p.x * 7) | 0) % 5 - 2.5; p.tx = w[0] + j * 0.6; p.tz = w[1] + j * 0.4;
        if (dist(p.x, p.z, p.tx, p.tz) < 1.2) { if (e.wp < EAST_PATH.length) e.wp++; else { e.up = true; st.upSet.add('e' + st.east.indexOf(e)); } } } },
    pre() { return st.fire0 && MINE.every((i) => st.woke.has(i)) && !!st.cow && !!st.kimLed; },
    ready() { return st.fire0 && MINE.every((i) => st.woke.has(i)) && !!st.cow && !!st.kimLed && dist(P.kim.x, P.kim.z, WELL[0], WELL[1]) < 9; },
    /* 줄 이끌기: 줄은 내 등불이 보일 때만 따라온다 */
    lead(dt) { const Pth = st.path; if (!Pth) return;
      /* 내가 길 위 어디쯤인가(가장 가까운 점) */
      let best = 1e9, bs = 0; for (const q of Pth.segs) { const dx = q.b[0] - q.a[0], dz = q.b[1] - q.a[1], t = clamp(((S.px - q.a[0]) * dx + (S.pz - q.a[1]) * dz) / (q.l * q.l || 1), 0, 1), x = q.a[0] + dx * t, z = q.a[1] + dz * t, d = dist(S.px, S.pz, x, z); if (d < best) { best = d; bs = q.s0 + q.l * t; } }
      st.off = best; if (best < 14) st.meS = bs;
      let prev = null, broken = false;
      const atEnd = !!st.branch && st.meS >= Pth.L - 4;
      st.line.forEach((f, idx) => { f.idx = idx; f.end = Pth.L - idx * 1.6; });
      for (const f of st.line) { const kimSp = f.kim && st.branch === 'B' ? 1.45 : f.sp; let tgt = atEnd ? f.end : clamp(st.meS - f.gap, 0, Pth.L); if (prev) tgt = Math.min(tgt, prev.s - 1.6); const see = dist(f.p.x, f.p.z, S.px, S.pz) < SEE;
        if (!see) broken = true;
        if (see && f.s < tgt) f.s = Math.min(tgt, f.s + kimSp * dt);
        const [x, z] = Pth.at(f.s), side = ((st.line.indexOf(f) % 2) ? 0.6 : -0.6); f.p.tx = x + side; f.p.tz = z; if (f.p.speed != null) f.p.speed = Math.max(kimSp * 1.6, 2.2); prev = f; }
      if (broken && !st.broken) { say('줄이 멈췄다 — 뒤에서 내 등불이 안 보인다. 천천히, 뒤를 돌아보며', 'brk', 3.2); }
      st.broken = broken;
      if (!st.branch && dist(S.px, S.pz, FORK[0], FORK[1]) < 3 && !c.choosing()) ch.fork();
      const tail = st.line[st.line.length - 1];
      if (st.branch && !st.arrived && dist(S.px, S.pz, REF[0], REF[1]) < 8 && st.line.every((f) => f.s >= f.end - 1)) ch.arrive();
      if (st.arrived) st.arrT += dt;
      st.tailS = tail ? tail.s : 0; },
    fork() { const cow = st.cow === 'led';
      choose('갈림길 — 어느 길로 오를까?', [
        { ic: '🌾', t: BR.A.name, s: '밭둑을 따라 곧장 — 짧고 완만하다', gain: '빨리 닿는다', loss: cow ? '👣 흔적 +4 — 진흙에 소 발자국' : '👣 흔적 +2 — 진흙에 발자국', fn: () => ch.take('A') },
        { ic: '🌲', t: BR.B.name, s: '나무 사이로 빙 돌아 — 길고 가파르다', gain: '👣 발자국이 숲에 가린다 · 🏘 +1', loss: '오래 걸린다 · 김 노인이 숨차한다', fn: () => ch.take('B') }], '마을 사람만 아는 길 — 길 안내는 내 몫이다'); },
    take(k) { st.branch = k; st.path = mkPath([...P1, ...BR[k].pts.slice(1)]);
      if (k === 'A') { band('trace', st.cow === 'led' ? 4 : 2, st.cow === 'led' ? '진흙에 소 발자국' : '진흙에 발자국'); say('골짜기 길 — 밭둑을 따라 곧장. 파란 길잡이를 따라', null, 3); }
      else { band('village', 1, '숲이 발자국을 가려 준다'); say('숲 등성이길 — 김 노인 걸음에 맞춰 천천히', null, 3); ppl.talk(P.kim, '허허, 이 길을 아는구나. 숨이 좀 차다만…', 3); } },
    arrive() { st.arrived = true; st.arrT = 0; band('village', 3, '우리 줄이 다 피난 골에 닿았다');
      if (st.cow === 'led') { band('village', 2, '누렁이도 데려왔다', true); }
      for (const f of st.line) if (!f.p.isCow) st.upSet.add(f.name); st.upSet.add('bok');
      say('피난 골에 닿았다 — 바위 밑(노란 고리)에서 등불을 끄자', null, 3.4); ppl.talk(P.mom, '다 왔구나… 다들 바위 밑으로.', 3); },
    lampOff() { if (!st.lamp) return; st.lamp = false; SFX.rustle(); ch.dawn(); },
    fussNight(dt) { if (!st.lineOn) return; st.fuss = Math.min(100, st.fuss + dt * 0.55);
      st.cowSay -= dt; if (st.cow === 'led' && st.cowSay <= 0) { st.cowSay = 18 + Math.random() * 10; st.moo = 1.6; st.fuss = Math.min(100, st.fuss + 8); }
      if (st.moo > 0) st.moo -= dt;
      if (st.fuss >= 100) { st.fuss = 40; st.cryNight++; band('trace', 1, '밤길에 복남이 울음소리'); ppl.talk(P.bok, '무서워… 엄마아…', 2.6); } },
    houseAt() { for (const i of [HOME, ...MINE]) if (dist(S.px, S.pz, HOUSES[i].dx, HOUSES[i].dz) < 2.4) return i; return null; },
    job() { if (c.choosing()) return null;
      if (st.ph === 'night') { const h = ch.houseAt();
        if (h === HOME && !st.fire0) return { key: 'f0', need: 1.2, label: '우리 집 아궁이 불 끄기 — 재를 덮는다', fn: () => ch.fireHome() };
        if (h != null && h !== HOME && !st.woke.has(h)) return { key: 'w' + h, need: 1.0, label: `${NAME[h]} — 문 두드리기`, fn: () => ch.wake(h, 'me') };
        if (h != null && h !== HOME && !st.fireOut.has(h) && !st.lineOn) return { key: 'f' + h, need: 1.2, label: `${NAME[h]} — 아궁이 불 끄기`, fn: () => ch.fireOff(h) };
        if (st.woke.has(0) && !st.cow && dist(S.px, S.pz, COW0[0] + 1.6, COW0[1]) < 2.4) return { key: 'cow', need: 1.4, label: '누렁이 고삐 풀기', fn: () => ch.untie() };
        if (st.riceHave && !st.rice && !st.lineOn && dist(S.px, S.pz, P.sot.x, P.sot.z) < 3.4) return { key: 'rice', need: 1.0, label: '주먹밥 보따리 건네기', fn: () => ch.giveRice() };
        if (!st.lineOn && ch.ready() && dist(S.px, S.pz, WELL[0], WELL[1]) < 2.6) return { key: 'well', need: 0.8, label: '줄 세우기 — 등불을 들고 앞장', fn: () => ch.lineUp() };
        if (st.arrived && st.lamp && dist(S.px, S.pz, SEAT[0], SEAT[1]) < 2.4) return { key: 'lamp', need: 1.0, label: '등불 끄기 — 바위 밑에 앉기', fn: () => ch.lampOff() };
        if (st.lineOn && st.fuss >= 35 && dist(S.px, S.pz, P.bok.x, P.bok.z) < 2.8) return { key: 'hushN', need: 1.0, label: '복남이 달래기 — 손을 꼭 잡는다', fn: () => ch.hush() }; }
      if (st.ph === 'dawn' && st.fuss >= 12 && dist(S.px, S.pz, P.bok.x, P.bok.z) < 2.6) return { key: 'hush', need: st.calm === 'ears' ? 1.4 : st.calm === 'story' ? 0.7 : 1.0, label: st.calm === 'story' ? '복남이에게 옛이야기 속삭이기' : st.calm === 'ears' ? '복남이 귀를 막고 안아 주기' : '복남이 달래기 — 쉿', fn: () => ch.hush() };
      return null; },
    fireHome(byMom) { if (st.fire0) return; st.fire0 = true; st.fireOut.add(HOME); SFX.rustle(); st.momGo = st.t + 5;
      if (byMom) { ppl.talk(P.mom, '불은 내가 껐다. 어서 이웃들을 깨우렴!', 3.4); }
      else say('우리 집 아궁이를 껐다 — 이제 이웃들을 깨우자(노란 고리 세 집)', null, 3.4);
      c.later(1.2, () => { st.riceHave = true; ppl.talk(P.mom, '이 주먹밥은 학교 마당 군인들 몫이다. 틈 나면 갖다 주렴.', 4); }); },
    wake(i, by) { if (st.woke.has(i)) return; st.woke.add(i); st.wokeAt[i] = st.t; st.wokeBy[i] = by; if (by === 'me') { SFX.knock(); band('village', 2, `${NAME[i]}에 알렸다`); } else band('village', -1, `${NAME[i]}은(는) ${by === 'mom' ? '어머니' : '구장'}가 대신 깨웠다`);
      if (i === 0) { P.gu.m.visible = true; ppl.talk(P.gu, by === 'me' ? '날이 밝으면 놈들이 온다고? …알겠다. 나는 저쪽 집들을 돌마.' : '내가 저쪽 집들을 돌마 — 누렁이는 네가 데려가 다오!', 3.4);
        if (by === 'me') c.later(2.8, () => ppl.talk(P.gu, '너는 복순 어멈네, 김 노인, 그리고 우리 누렁이를 맡아 다오.', 3.6));
        if (by === 'me') c.later(5.2, () => say('누렁이(외양간 노란 고리) · 복순 어멈네 · 김 노인 댁 — 차례는 마음대로', null, 3.6)); }
      if (i === 1) { P.boks.m.visible = true; P.bong.m.visible = true; ppl.talk(P.boks, '봉이야, 일어나라. 짚신 신고.', 2.8); c.later(2.4, () => ppl.talk(P.bong, '밤에 산에 가요? …복남이도 가?', 2.8)); }
      if (i === 2) { P.kim.m.visible = true; ppl.talk(P.kim, by === 'me' ? '무릎이 시원찮아서… 우물가까지만 같이 가 주련?' : '누가 날 좀 데려가 주게…', 3.6); if (by === 'me') say('김 노인은 혼자 못 간다 — 여덟 걸음 안에 붙어 우물가까지 천천히', null, 3.8); } },
    fireOff(i) { st.fireOut.add(i); SFX.rustle(); const n = MINE.filter((k) => st.fireOut.has(k)).length; say(`${NAME[i]} 아궁이를 껐다 (${n}/3)`, null, 1.8); },
    untie() { st.cow = 'led'; SFX.rustle(); st.moo = 2; say('누렁이 고삐를 잡았다 — 느릿느릿 내 뒤를 따라온다', null, 3); ppl.talk(P.gu, '고맙다. 소가 없으면 가을걷이를 못 해.', 3); },
    giveRice() { st.rice = 'given'; st.riceHave = false; SFX.page(); band('hunger', -10, '마을 주먹밥을 받았다'); band('trace', 2, '학교 마당에 밥 보자기 · 발자국');
      ppl.talk(P.sot, '고맙다! 봉우리에서 날이 밝기를 기다리려면 이게 힘이지. 어서 산으로 가거라.', 4); },
    lineUp() { st.lineOn = true; st.gathered = true; st.line = ch.lineup(); st.path = mkPath(P1); st.meS = 0; SFX.page(); P.mom.look = null;
      for (const p of [P.mom, P.boks, P.bong, P.kim]) p.look = null;
      say('줄을 세웠다 — 내가 등불을 들고 앞장선다. 갈림길(파란 고리)까지', null, 3.4); ppl.talk(P.mom, '앞에서 천천히 가거라. 맨 뒤는 내가 본다.', 3); },
    hush() { const k = st.ph === 'dawn' ? (st.calm === 'story' ? 58 : 42) : 45; st.fuss = Math.max(0, st.fuss - k); SFX.rustle();
      const L = st.ph === 'dawn' ? (st.calm === 'story' ? ['…그래서 호랑이가 떡 하나 주면 안 잡아먹지, 했대.', '해님 달님 이야기 알지? 쉿, 작게.', '조금만 참자. 비 오면 다 끝나.'] : ['괜찮아, 괜찮아. 쉿.', '여기 꼭 붙어 있어.', '소리는 멀리서 나는 거야.']) : ['손 꼭 잡아. 다 왔어.', '쉿 — 누렁이도 조용히 가잖아.'];
      ppl.talk(c.me, L[(st.cries + (st.hushN = (st.hushN || 0) + 1)) % L.length], 2.4); },
    /* 날이 밝도록 줄이 못 닿았다 — 구장이 남은 사람을 서둘러 데리고 오른다 */
    forceDawn() { if (st.ph !== 'night') return; st.late = true;
      if (!st.fire0) ch.fireHome(true); for (const i of MINE) if (!st.woke.has(i)) ch.wake(i, 'gu'); if (!st.cow) st.cow = 'left'; if (!st.kimLed) st.kimLed = 'bong';
      band('village', -4, '날이 밝도록 줄이 못 닿았다'); band('trace', 4, '서둘러 오르느라 길에 흔적');
      card('날이 밝았다', '구장 할아버지가 남은 사람들을 서둘러 산으로 데리고 올랐다 — 어머니가 내 손을 잡아끌었다', 4.2, '🌅 새벽');
      for (const n of ['봉이', '복순 어멈', '김 노인', '어머니', 'bok']) st.upSet.add(n);
      st.arrived = true; ch.lampOff(); },
    /* ───── 새벽: 산 너머 소리 · 복남이 · 비 ───── */
    dawn() { if (st.ph !== 'night') return; st.ph = 'dawn'; st.dawnT = 0; c.closeChoice();
      /* 다 바위 밑 자리로 */
      S.px = SEAT[0]; S.pz = SEAT[1]; S.pdir2 = -Math.PI * 0.75; S.yawT = 2.3;
      const seat = (p, x, z, ry) => { if (!p) return; p.x = p.tx = x; p.z = p.tz = z; p.ry = ry; p.m.visible = true; p.pose = 'kneel'; p.look = null; };
      seat(P.bok, BOK_SEAT[0], BOK_SEAT[1], -Math.PI * 0.7); seat(P.mom, SEAT[0] + 1.5, SEAT[1] + 3.2, -Math.PI * 0.6); seat(P.kim, SEAT[0] + 3.4, SEAT[1] + 0.8, -Math.PI / 2); seat(P.boks, SEAT[0] - 1.8, SEAT[1] + 4.6, -Math.PI * 0.8); seat(P.bong, SEAT[0] - 3.4, SEAT[1] + 3.4, -Math.PI * 0.8);
      seat(P.gu, REF[0] - 1, REF[1] - 6, Math.PI * 0.2); P.gu.pose = 'stand';
      st.east.forEach((e, i) => { seat(e.p, REF[0] + 6 + (i % 3) * 1.6, REF[1] - 6 + ((i / 3) | 0) * 1.8, -Math.PI * 0.6); e.up = true; st.upSet.add('e' + i); }); st.upSet.add('gu');
      if (st.cow === 'led') { P.cow.x = P.cow.tx = REF[0] + 4; P.cow.z = P.cow.tz = REF[1] + 5; P.cow.ry = -Math.PI * 0.4; }
      st.fuss = Math.max(st.fuss, 18);
      /* 끄지 못한 불 */
      const fireLeft = [HOME, ...MINE, ...EAST].filter((i) => !st.fireOut.has(i)).length; st.fireLeft = fireLeft; st.mineLeft = [HOME, ...MINE].filter((i) => !st.fireOut.has(i)).length;
      if (fireLeft) band('trace', fireLeft * 2, `꺼지지 않은 아궁이 ${fireLeft}곳 — 「방금까지 사람이 있었다」`);
      for (const i of [HOME, ...MINE, ...EAST]) st.fireOut.add(i);   /* 날이 밝으면 불은 저절로 사그라든다(값은 이미 치렀다) */
      const T = S.tags; T.upAll = 12; T.upN = ch.upN(); T.villUp = T.upN >= 12 ? 1 : 0; T.fires = 4 - st.mineLeft; T.fireLeft = fireLeft;
      say(st.late ? '숨을 고르기도 전에 동이 튼다' : '등불을 껐다 — 어둠 속에서 동이 트기를 기다린다', null, 3.2);
      c.later(3.4, () => ppl.talk(P.mom, '이제부터는 아무 소리도 내면 안 된다. 복남이 잘 보거라.', 3.6)); },
    upN() { return clamp(st.upSet.size, 0, 12); },
    dawnUpdate(dt) { st.dawnT += dt; const t = st.dawnT;
      if (st.ph === 'dawn') ch.night(clamp(t / 12, 0, 0.85));
      /* 산 너머 소리(멀리) */
      while (st.boom < BOOMS.length && t >= BOOMS[st.boom]) { const i = st.boom++; SFX.far(); if (i % 2) SFX.volley(0.12); fx.shake = 0.12;
        if (i === 0) { for (const s of st.smokes) s.on = true; say('산 너머에서 콩 볶는 소리 — 싸움이 시작됐다. 우리는 멀리 숨어 있다', null, 4.4); c.later(4.6, () => ch.askCalm()); }
        if (i === 5) say('산이 울린다 — 연기가 봉우리 너머로 오른다', null, 3);
        st.fuss = Math.min(100, st.fuss + (st.calm === 'ears' || st.calm === 'mom' ? 9 : 15)); }
      if (st.ph === 'dawn') { const near = dist(S.px, S.pz, P.bok.x, P.bok.z) < 3; st.fuss = clamp(st.fuss + dt * (st.calm === 'story' && !near ? 1.6 : 0.5), 0, 100);
        if (st.fuss >= 100) { st.fuss = 45; st.cries++; band('trace', 3, '복남이 울음소리가 골짜기로 퍼졌다'); ppl.talk(P.bok, '으아앙— 무서워!', 2.6); c.later(0.8, () => ppl.talk(P.mom, '쉿… 쉿…', 2)); }
        else if (st.fuss > 70) say('복남이가 입을 비죽거린다 — 곧 울겠다! 곁에 가서 가만히', 'f70', 3);
        if (!st.calm && t > BOOMS[0] + 15) { c.closeChoice(); st.calm = 'mom'; ppl.talk(P.mom, '이리 오너라, 복남아. 엄마가 귀를 막아 주마.', 3); }
        if (t >= DAWN_RAIN && !c.choosing()) ch.rain(); }
      if (st.ph === 'rain' && t >= DAWN_END) ch.finish(); },
    askCalm() { if (st.calm) return;
      choose('복남이가 몸을 떤다 — 어떻게 달랠까?', [
        { ic: '👂', t: '귀를 막아 준다', s: '두 손으로 귀를 감싸 안는다', gain: '소리가 날 때 덜 놀란다', loss: '달래는 데 오래 걸린다', fn: () => { st.calm = 'ears'; ppl.talk(c.me, '내 손 따뜻하지? 소리는 작아질 거야.', 2.6); } },
        { ic: '📖', t: '옛이야기를 속삭인다', s: '해님 달님, 호랑이와 떡', gain: '곁에서 달래면 금방 가라앉는다', loss: '곁을 떠나면 금방 다시 칭얼댄다', fn: () => { st.calm = 'story'; ppl.talk(c.me, '옛날 옛날에, 떡 파는 어머니가 고개를 넘는데…', 3); } },
        { ic: '🍠', t: '곶감을 쥐여 준다', s: '어머니가 아껴 둔 곶감 하나', gain: '지금 바로 조용해진다', loss: '하나뿐이다 — 그다음은 그대로', fn: () => { st.calm = 'gam'; st.fuss = 0; ppl.talk(P.bok, '…곶감이다.', 2); } }], '울음소리는 산 아래까지 들린다 — 마을 사람이 숨은 자리가 드러난다'); },
    rain() { if (st.ph !== 'dawn') return; st.ph = 'rain'; st.rainT = 0;
      c.weather.set({ rain: 1, dark: 0.6, rebase: true }); for (const s of st.smokes) s.on = false;
      band('trace', -3, '비가 길의 발자국을 씻는다'); say('비가 쏟아진다 — 산 너머 소리가 멎었다', null, 3.6);
      c.later(1.4, () => ppl.talk(P.kim, '하늘이 돕는구나… 비가 오면 발자국도 씻기지.', 3.4));
      c.later(4.6, () => ppl.talk(P.bok, '…이제 집에 가?', 2.4)); },
    camAt() { const y = H(REF[0], REF[1]);
      if (st.ph === 'dawn') { const nar = innerWidth < innerHeight ? 1.3 : 1; return { pos: [REF[0] + 1 + 17 * nar, y + 28 * nar, REF[1] - 4 - 15 * nar], look: [REF[0] + 1, y, REF[1] - 4], fov: 54 }; }
      /* 숲 등성이길: 나무 위에서 내려다본다(줄이 나무에 가리지 않게) */
      if (st.ph === 'night' && st.branch === 'B' && !st.arrived && st.lineOn) { const g = H(S.px, S.pz); return { pos: [S.px, g + 30, S.pz + 13], look: [S.px, g, S.pz - 2], fov: 46 }; }
      return null; },
    cine() { if (st.ph === 'dawn' && st.boom > 0 && st.dawnT < BOOMS[0] + 4.5) { const y = H(REF[0], REF[1]); return { pos: [REF[0] + 2, y + 30, REF[1] - 3], look: [212, 64, 300], fov: 48 }; }
      if (st.ph !== 'rain') return null; const k = clamp((st.dawnT - DAWN_RAIN) / (DAWN_END - DAWN_RAIN), 0, 1);
      const y = H(REF[0], REF[1]); return { pos: [REF[0] - 9 + k * 2, y + 5 + k * 5, REF[1] + 9 - k * 2], look: [REF[0] + 3, y + 1, REF[1] - 2], fov: 50 }; },
    spot() { const el = $('spot'); const on = (st.ph === 'night' && st.lineOn) || st.ph === 'dawn'; if (!on || c.choosing()) { if (el.style.display !== 'none') el.style.display = 'none'; return; }
      el.style.display = 'block'; const wide = innerWidth > 640, bt = wide ? '160px' : 'auto', tp = wide ? '' : '200px'; if (el.style.bottom !== bt) { el.style.bottom = bt; el.style.top = tp; }
      const f = Math.round(st.fuss), col = f > 70 ? '#c0392b' : f > 40 ? '#d08a2a' : '#4f8a4a';
      const bar = `<span style="display:inline-block;width:110px;height:9px;border-radius:5px;background:rgba(0,0,0,.15);vertical-align:middle;overflow:hidden"><i style="display:block;height:100%;width:${f}%;background:${col}"></i></span>`;
      let line = ''; if (st.ph === 'night') { const n = st.line.filter((q) => dist(q.p.x, q.p.z, S.px, S.pz) < SEE).length; line = `<br>🏮 내 등불이 보이는 사람 <span style="font-weight:900;color:${n < st.line.length ? '#b03a26' : '#2f6a2f'}">${n}/${st.line.length}</span>${st.broken ? ' — 줄이 멈췄다, 뒤로!' : ''}`; }
      else line = `<br>⛰ 산 너머 소리 ${Math.min(st.boom, BOOMS.length)}/${BOOMS.length}`;
      const h = `<b>🧒 복남이 마음 ${bar}</b>${f > 70 ? '곧 울겠다 — 곁에서 가만히' : f > 40 ? '칭얼댄다' : '조용하다'}${line}`; if (el._h !== h) { el.innerHTML = h; el._h = h; } },
    tasks() { const L = [], night = st.ph === 'night', dawn = st.ph === 'dawn';
      const nearest = (list) => { let b = null, bd = 1e9; for (const i of list) { const d = dist(S.px, S.pz, HOUSES[i].dx, HOUSES[i].dz); if (d < bd) { bd = d; b = door(i); } } return b; };
      const unwoke = MINE.filter((i) => !st.woke.has(i)), lit = MINE.filter((i) => st.woke.has(i) && !st.fireOut.has(i));
      L.push({ id: 'fire0', req: true, t: '우리 집 아궁이 불 끄기', how: '우리 집 문간(노란 고리)에 <b>가만히</b> — 재를 덮어 불을 죽인다', done: () => st.fire0, at: () => (night && !st.fire0 ? door(HOME) : null), tag: '🏠 우리 집 아궁이' });
      L.push({ id: 'wake', req: true, t: '이웃 세 집 깨우기', n: () => [MINE.filter((i) => st.woke.has(i)).length, 3], how: '문간 노란 고리에 <b>가만히</b> — 구장 댁 · 복순 어멈네 · 김 노인 댁', done: () => unwoke.length === 0, at: () => (night ? nearest(unwoke) : null), tag: () => { const d = nearest(unwoke); const i = unwoke.find((k) => d && door(k)[0] === d[0] && door(k)[1] === d[1]); return i != null ? `🚪 ${NAME[i]}` : ''; } });
      L.push({ id: 'cow', req: true, t: '누렁이 고삐 풀기', how: '구장 댁 외양간(노란 고리)에 <b>가만히</b> — 고삐를 잡으면 내 뒤를 따라온다', done: () => !!st.cow, gone: () => !night, at: () => (night && st.woke.has(0) && !st.cow ? [COW0[0] + 1.6, COW0[1]] : null), tag: '🐂 누렁이', wait: !st.woke.has(0) });
      L.push({ id: 'kim', req: true, t: '김 노인 모셔 오기', how: '여덟 걸음 안에 붙어 천천히 — 우물가까지 따라온다', done: () => !!st.kimLed, gone: () => !night, at: () => (night && st.woke.has(2) && !st.kimLed ? (dist(S.px, S.pz, P.kim.x, P.kim.z) > 7 ? [P.kim.x, P.kim.z] : [WELL[0] - 4, WELL[1] - 3]) : null), tag: () => (dist(S.px, S.pz, P.kim.x, P.kim.z) > 7 ? '👴 김 노인' : '⛲ 우물가로 천천히'), wait: !st.woke.has(2) });
      L.push({ id: 'gather', req: true, t: '우물가에서 줄 세우기', how: '우물가 노란 고리에 <b>가만히</b> — 내가 등불을 들고 앞장선다', done: () => st.lineOn, gone: () => !night, at: () => (night && ch.pre() && !st.lineOn ? WELL : null), tag: () => (ch.ready() ? '⛲ 우물가 — 줄 세우기' : '⛲ 우물가 — 김 노인을 기다린다'), wait: !ch.pre() });
      L.push({ id: 'lead', req: true, t: '줄 이끌고 피난 골로', how: () => (st.broken ? '줄이 멈췄다 — <b>뒤로 돌아가</b> 등불을 보여 주자' : !st.branch ? '갈림길(파란 고리)까지 — 뒷사람이 따라오는지 보며' : '피난 골까지 — 김 노인 걸음에 맞춰 천천히'), done: () => st.arrived, gone: () => !night,
        at: () => { if (!night || !st.lineOn || st.arrived) return null; const tail = st.line.find((q) => dist(q.p.x, q.p.z, S.px, S.pz) >= SEE); if (tail) return [tail.p.x, tail.p.z]; if (!st.branch) return FORK; const s = Math.min(st.path.L, st.meS + 9); const [x, z] = st.path.at(s); return st.meS > st.path.L - 6 ? REF : [x, z]; },
        tag: () => (st.broken ? '🏮 뒷사람에게 돌아가기' : !st.branch ? '🔀 갈림길' : '⛰ 피난 골'), wait: !st.lineOn });
      L.push({ id: 'lamp', req: true, t: '바위 밑에서 등불 끄기', how: '바위 밑 노란 고리에 <b>가만히</b> — 불빛은 멀리서도 보인다', done: () => !st.lamp, at: () => (night && st.arrived && st.lamp ? SEAT : null), tag: '🪨 바위 밑 — 등불 끄기', wait: !st.arrived });
      L.push({ id: 'hush', req: true, t: '복남이가 울지 않게', how: () => (st.fuss > 40 ? '복남이 곁에 <b>가만히</b> — 달래면 마음 띠가 내려간다' : '산 너머 소리가 멎을 때까지 — 마음 띠를 보며 곁을 지킨다'), done: () => st.ph === 'rain' || st.ph === 'end', at: () => (dawn ? [P.bok.x, P.bok.z] : null), tag: '🧒 복남이', wait: night });
      L.push({ id: 'fires', req: false, t: '이웃 아궁이 불 끄기', n: () => [MINE.filter((i) => st.fireOut.has(i)).length, 3], how: '깨운 집 문간에서 한 번 더 <b>가만히</b> — 남은 불은 👣 흔적', done: () => MINE.every((i) => st.fireOut.has(i)), gone: () => !night || st.lineOn, at: () => (night && !st.lineOn ? nearest(lit) : null), tag: '🔥 불 끄기' });
      L.push({ id: 'rice', req: false, t: '주먹밥을 학교 마당 솥단지에게', how: '솥단지 곁에 <b>가만히</b> — 🍚 배고픔 −10 · 👣 흔적 +2', done: () => st.rice === 'given', gone: () => !night || st.lineOn, at: () => (night && st.riceHave && !st.rice && !st.lineOn ? [P.sot.x, P.sot.z] : null), tag: '🍙 솥단지' });
      L.push({ id: 'hushN', req: false, t: '칭얼대는 복남이 달래기', how: '멈춰 서서 <b>가만히</b> — 손을 꼭 잡는다', done: () => false, gone: () => !night, at: () => (night && st.lineOn && st.fuss >= 35 ? [P.bok.x, P.bok.z] : null), tag: '🧒 복남이' });
      return L; },
    tags(put) { const night = st.ph === 'night';
      if (night) { const n = ch.upN(); put(REF[0], H(REF[0], REF[1]) + 3, REF[1], `피난 골<small>${n}/12 올라왔다</small>`, n >= 12 ? 'good' : '');
        if (!st.lineOn) for (const i of MINE) if (!st.woke.has(i) && dist(S.px, S.pz, HOUSES[i].dx, HOUSES[i].dz) < 40) put(HOUSES[i].dx, H(HOUSES[i].dx, HOUSES[i].dz) + 3.2, HOUSES[i].dz, `🚪 ${NAME[i]}`);
        if (st.woke.has(0) && !st.cow && dist(S.px, S.pz, P.cow.x, P.cow.z) < 40) put(P.cow.x, H(P.cow.x, P.cow.z) + 2.8, P.cow.z, '🐂 누렁이');
        if (st.moo > 0) put(P.cow.x, H(P.cow.x, P.cow.z) + 2.6, P.cow.z, '음매—');
        if (ch.ready() && !st.lineOn) put(WELL[0], H(WELL[0], WELL[1]) + 3, WELL[1], '⛲ 우물가');
        if (st.lineOn && !st.branch) put(FORK[0], H(FORK[0], FORK[1]) + 3, FORK[1], '🔀 갈림길'); }
      if (st.ph === 'dawn' && st.boom > 0) put(204, H(204, 298) + 58, 298, '산 너머 — 싸움 소리<small>멀리서만 들린다</small>'); },
    mini(g, k, X, Z) { for (const i of [HOME, ...MINE]) { const h = HOUSES[i]; g.fillStyle = i === HOME ? (st.fire0 ? '#7ad07a' : '#ffb04a') : !st.woke.has(i) ? '#ffffff' : st.fireOut.has(i) ? '#7ad07a' : '#ffb04a'; g.fillRect(X(h.x) - 3, Z(h.z) - 3, 6, 6); }
      if (st.path) { g.strokeStyle = 'rgba(138,208,255,.8)'; g.lineWidth = 2; g.beginPath(); st.path.pts.forEach((p, j) => (j ? g.lineTo(X(p[0]), Z(p[1])) : g.moveTo(X(p[0]), Z(p[1])))); g.stroke(); }
      else if (st.lineOn || ch.ready()) { g.strokeStyle = 'rgba(138,208,255,.5)'; g.setLineDash([3, 3]); for (const b of ['A', 'B']) { g.beginPath(); [...P1, ...BR[b].pts.slice(1)].forEach((p, j) => (j ? g.lineTo(X(p[0]), Z(p[1])) : g.moveTo(X(p[0]), Z(p[1])))); g.stroke(); } g.setLineDash([]); }
      g.fillStyle = '#3fb46a'; g.beginPath(); g.arc(X(REF[0]), Z(REF[1]), 5, 0, 6.28); g.fill();
      if (st.woke.has(0) && !st.cow) { g.fillStyle = '#d8a24a'; g.beginPath(); g.arc(X(P.cow.x), Z(P.cow.z), 3.5, 0, 6.28); g.fill(); } },
    finish() { if (st.done) return; st.done = true; st.ph = 'end'; const T = S.tags, B = S.band, upN = ch.upN();
      const mineOut = 4 - (st.mineLeft || 0);
      const crN = st.cries + st.cryNight, miss = (st.fireLeft || 0) ? '아궁이 불이 남았다' : crN ? '복남이가 울었다' : st.cow !== 'led' ? '누렁이를 두고 왔다' : '';
      const head = st.late ? '날이 밝아서야 겨우 올랐다' : upN < 12 ? '산에 올랐다 — 빠진 사람이 있다' : !miss ? '한 사람도, 누렁이도 빠짐없이 산으로' : `모두 올랐다 — 그러나 ${miss}`;
      const ok = !st.late && upN >= 12;
      T.v2 = { head, ok, upN, upAll: 12, fires: mineOut, fireLeft: st.fireLeft || 0, cow: st.cow, branch: st.branch, kim: st.kimLed, rice: st.rice, cries: st.cries + st.cryNight, late: st.late ? 1 : 0 };
      T.upN = upN; T.upAll = 12; T.villUp = upN >= 12 ? 1 : 0; T.fires = mineOut; T.fireLeft = st.fireLeft || 0; if (T.win == null) T.win = 0.8;
      const cr = st.cries + st.cryNight;
      c.endChapter({ b0: st.b0, t0: st.t0, head, night: false,
        marks: [{ t: `마을 사람 ${upN}/12 피난`, ok: upN >= 12 }, { t: st.late ? '날이 밝은 뒤에 닿음' : '날 밝기 전에 닿음', ok: !st.late }, { t: `아궁이 ${mineOut}/4 껐다`, ok: mineOut >= 4 }, { t: st.cow === 'led' ? '누렁이도 함께' : '누렁이는 외양간에', ok: st.cow === 'led' }, { t: cr ? `복남이가 ${cr}번 울었다` : '복남이는 울지 않았다', ok: !cr }],
        lines: [
          `${st.wokeBy[0] === 'me' ? '구장 댁 문을 내가 두드렸다' : '구장 댁은 어머니가 깨웠다'} — 구장 할아버지가 저쪽 네 집을 돌아 여섯 사람을 데리고 먼저 올랐다.`,
          st.late ? '날이 밝도록 줄이 못 닿아, 구장 할아버지가 남은 사람들을 서둘러 데리고 올랐다.' : `등불을 들고 ${st.branch ? BR[st.branch].name : '산길'}로 앞장섰다 — ${st.branch === 'B' ? '숲이 발자국을 가려 주었다' : st.cow === 'led' ? '진흙에 소 발자국이 남았다' : '진흙에 발자국이 조금 남았다'}.`,
          st.kimLed === 'me' ? '김 노인을 우물가까지 모셨다. 「고맙구나.」' : '김 노인은 봉이가 어깨를 내어 모셨다.',
          st.rice === 'given' ? '어머니가 싼 주먹밥을 솥단지에게 건넸다 — 봉우리에서 기다릴 힘이 된다. 학교 마당에 보자기 자국이 남았다.' : '주먹밥 보따리는 그대로 산에 들고 올랐다.',
          `새벽 — 산 너머에서 콩 볶는 소리가 났다. 마을 사람 자리에서는 싸움이 보이지 않는다. ${cr ? `복남이가 ${cr}번 울었다.` : '복남이는 끝까지 울지 않았다.'} 그리고 비가 쏟아졌다.`],
        pass: [`🏘 마을 ${Math.round(B.village)} · 👣 흔적 ${Math.round(B.trace)} · 🍚 배고픔 ${Math.round(B.hunger)}`, st.cow === 'led' ? '누렁이가 살아 가을걷이를 한다' : '외양간의 누렁이가 걱정이다', '3막 「남는 쪽」 — 부대는 떠나고, 나는 남는다'],
        hist: '역사 한 줄: 홍범도를 중심으로 한 여러 독립군 부대가 봉오동에서 일본군을 물리쳤다(사회 5-2 지도서 287쪽).<br><small>마을 사람을 미리 산으로 피하게 한 이야기 · 나 · 어머니 · 복남이 · 구장 · 복순 어멈 · 봉이 · 김 노인 · 누렁이 · 솥단지 · 피난 골과 두 갈래 길 · 새벽의 비 · 모든 숫자는 교과서 밖이라 놀이로 꾸민 것이다. 마을 사람 자리는 싸움터에 들어가지 않는다 — 싸움은 산 너머 소리와 연기로만 보인다.</small>', delay: 0.4 }); },
    dispose() { const el = document.getElementById('spot'); if (el) { el.style.display = 'none'; el.style.bottom = ''; el.style.top = ''; } for (const [m, j] of st.hidT || []) { try { m.setVisibleAt(j, true); } catch (er) { /* 그대로 */ } } st.hidT = []; } };
  return ch;
}
