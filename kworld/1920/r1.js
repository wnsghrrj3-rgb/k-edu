/* 1막 · 연락원 「지름길」 (1920년 봄 · 밤 · 북쪽 고개 → 상촌 학교 뒤) — 설계 「큰판셋 v1」 ③ B-3 연락원 · 안내 b6_brief.md
   나는 강 포수의 아이(연락원). 밤에 북쪽 고개에서 아버지(강 포수)에게 짐꾼 줄(짐꾼 다섯 + 석이)과 쪽지를 넘겨받는다.
   아버지가 사냥 다니던 지름길(칼자국 난 나무 넷)로 상촌 학교 뒤까지 이끈다. 고갯길에는 순찰 등불이 오르내린다 —
   이쪽으로 오면 바위 그늘에 숨어 엎드려 기다리고(짐꾼들도 모여 엎드린다), 등을 돌리면 간다. 상촌 북쪽 어귀에서는 낯선 사내의 등불이
   사방을 돌아가며 비춘다 — 이쪽을 비출 때는 덤불에서 기다린다. 끝에 쪽지를 박 선생님께 — 닭이 울기 전에.
   연락원은 한곳에 머물지 못한다: 밤 시계가 줄곧 흐르고, 오래 서 있으면 재촉한다. 가만히 있으면 18초 뒤 아버지가 와서 쪽지를 쥐여 주고,
   날이 새면 아버지가 큰길로 짐꾼들을 데려가 쪽지를 대신 전한다(흔적이 남는다).
   넘기는 값: S.tags.r1 { head, ok, loads, loadAll, seen, lost, late, marks, hid, bong } · S.tags.seok = 1(석이가 함께 왔다) · S.tags.bong(봉이에게 한 말 hush · brag · farm).
   띠: 👥 부대(쪽지가 제때 · 짐이 다) · 🎯 탄약(나른 짐) · 👣 흔적(들킴 · 날이 샘 · 봉이에게 자랑) · 🏘 마을(아무도 안 잃고 안 들킴). 숫자는 놀이로 꾸민 것. */
import { clamp, dist } from '../scene/kit.js';
import { cutMark } from './art1920.js?v=1';

export const PASS = [138, 30], DAD = [139.5, 24.5], SB = [185, 232], TEACH = [182.5, 230.2];
export const ROAD = [[138, 22], [140, 52], [146, 98], [152, 118], [160, 136], [184, 172], [184, 216], [186, 242]];   /* 큰길(골짜기 바닥) */
export const VW = [[139, 44], [142, 70], [145, 92], [149, 112], [152, 128]];   /* 고갯길 길잡이(갈림길까지) */
export const PA = [[139.8, 56], [146, 98], [150.5, 114]];   /* 순찰 등불이 오르내리는 고갯길 */
export const MARKS = [[152, 136], [153, 170], [152, 200], [162, 224]];   /* 칼자국 나무 */
export const HIDES = [{ x: 135.5, z: 44, n: '바위 그늘' }, { x: 141.5, z: 80, n: '바위 그늘' }, { x: 143, z: 106, n: '바위 그늘' }, { x: 153.5, z: 153, n: '진달래 덤불' }, { x: 153.5, z: 185, n: '짚더미 뒤' }];
export const WB = [176, 156];
const NP = 5, NIGHT = 300, HR = 3.4, SPA = 2.0, ang = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const BPH = [[-1.25, 4.5], [0.25, 4], [1.6, 4.5], [0.25, 3]], BTURN = 1.2;   /* 낯선 사내가 등불을 드는 쪽: 서쪽 밭(지름길) · 남쪽 · 동쪽 집들 · 남쪽 */

export default function r1(c) {
  const { S, say, cmd, band, pad, pads, put, ppl, choose, SFX, H, scene, THREE, card, ART } = c;
  const st = { ph: 'meet', t: 0, pt: 0, b0: null, t0: null, note: false, porters: [], crumbs: [], found: 0, hidN: 0, spotN: 0, lostN: 0, stillT: 0, reach: false, given: false, late: false, byDad: false, passA: false, passB: false, endT: 0, lights: [], A: { tgt: 0, dir: -1, stop: 0, alert: 0, look: 0 }, B: { t: 0, look: BPH[0][0], alert: 0 }, sa: 'far', sb: 'far', hidIn: -1, arrived: 0, bong: null, grace: 0, seenBy: { A: 0, B: 0 } };
  const P = {};
  const ch = {
    id: 'r1', title: '지름길', when: '1920년 봄 · 밤', place: '북쪽 고개 · 상촌 학교 뒤', len: NIGHT, region: [100, 0, 250, 250], zones: ['pass', 'sang', 'west', 'north'], yaw: 0,
    sameDay: true, sameLine: '🌿 봄이 가고 여름이 온다 — 2막 「봉우리 사이」', goal: '짐꾼 줄을 지름길로 이끌고, 아버지의 쪽지를 닭이 울기 전에 박 선생님께', idle: '아버지가 쪽지를 들고 기다린다',
    get st() { return st; }, MARKS, HIDES, PA, WB, SB, VW,
    get miniR() { return [96, 0, 250, 252]; },
    start() {
      st.b0 = { ...S.band }; st.t0 = { ...S.tags };
      S.px = PASS[0]; S.pz = PASS[1]; S.pdir2 = Math.PI;
      ch.night(); ch.dress();
      P.dad = ppl.cast('kang', DAD[0], DAD[1], 0, { role: '아버지' }); P.dad.look = 'me'; P.dad.quiet = true;
      P.seok = ppl.cast('seok', DAD[0] - 2.2, DAD[1] - 2.6, 0); P.seok.quiet = true; P.seok.speed = 4.6;
      P.teach = ppl.cast('teach', TEACH[0], TEACH[1], 0, { lantern: true }); P.teach.look = 'me'; P.teach.quiet = true;
      P.pa = ppl.cast('pol', 143, 77, Math.PI, { lantern: true }); P.pa.quiet = true; P.pa.speed = SPA; st.A.tgt = 0;
      P.wb = ppl.cast('spy', WB[0], WB[1], BPH[0][0], { lantern: true }); P.wb.quiet = true;
      st.spA = ch.spot(0xffd890, 0.6, 24, 70); st.glA = ch.glow(0, 0, 0, 0xffd27a, 7); st.coA = ch.cone(18, 0.6, 0xffd890);
      st.spB = ch.spot(0xfff0c0, 0.42, 48, 150); st.coB = ch.cone(40, 0.48, 0xfff0c0); st.glB = ch.glow(WB[0], H(WB[0], WB[1]) + 1.6, WB[1], 0xfff0c0, 8);
      st.glT = ch.glow(TEACH[0] + 0.4, H(TEACH[0], TEACH[1]) + 1.4, TEACH[1], 0xffc870, 6);
      st.lamp = new THREE.PointLight(0xb8c8ff, 18, 22, 1.4); scene.add(st.lamp); st.lights.push(st.lamp);
      const nm = c.firstArt('ga_porter', 'bo_vil_man'), cr = c.crowd(scene, nm, NP, { fallback: 0xe6e0d0, walk: ART.ga_porter ? ['ga_porter', c.firstArt('ga_porter_b', 'ga_porter')] : null, loose: true });
      st.crowd = cr; for (let i = 0; i < NP; i++) st.porters.push({ u: cr.add({ x: DAD[0] - 1 + (i % 2) * 1.6, z: DAD[1] - 5.5 - i * 2.4, ry: 0 }), gap: 4.6 + i * 2.5, lost: false, home: false, drop: false, hid: false, lag: 0 });
      st.crumbs = [[DAD[0] - 0.5, DAD[1] - 18], [DAD[0], DAD[1] - 4], [PASS[0], PASS[1]]];
      HIDES.forEach((h, i) => pad('h' + i, h.x, h.z, 0x8ad08a, HR));
      pad('sb', SB[0], SB[1], 0x8ad08a, 3.6);
      c.later(4.4, () => cmd('아버지(강 포수)', '짐꾼들이 고개를 넘었다. 큰길엔 순찰 등불이 오르내린다 — 내가 다니던 지름길로 데려가거라.', 5.4));
      c.later(9.6, () => { if (!st.note) say('아버지 곁에 가서 쪽지를 받자', null, 3.4); });
    },
    night() { c.setLight({ sun: [0x9fb4e8, 0.95], hemi: [0x5c6ca4, 1.05, 0x20261a], fog: [0x1a2638, 60, 280], sky: [0x0a1426, 0x26365a, 0xdce6ff, [0.4, 0.5, -0.6], 0.3], clouds: [0x6a7690, 0.55], exp: 1.2 }); ch.sunOff = [60, 70, -40]; },
    /* 등불 줄기: 눈에 보이는 엷은 빛 원뿔(아이가 「어디를 비추는지」 바로 본다) */
    cone(L, a, col) { const g = new THREE.ConeGeometry(Math.tan(a) * L, L, 20, 1, true); g.translate(0, -L / 2, 0); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })); m.userData.L = L; scene.add(m); st.lights.push(m); return m; },
    aim(m, x, y, z, look, pitch, op) { m.position.set(x, y, z); m.rotation.set(pitch, look, 0, 'YXZ'); m.material.opacity = op; },
    spot(col, a, d, I) { const s = new THREE.SpotLight(col, I, d, a, 0.55, 1.4); s.castShadow = false; scene.add(s); scene.add(s.target); st.lights.push(s, s.target); return s; },
    glow(x, y, z, col, sc) { const tex = ch._gt || (ch._gt = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,240,200,1)'); r.addColorStop(0.35, 'rgba(255,200,110,.5)'); r.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })());
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.position.set(x, y, z); s.scale.set(sc, sc, 1); scene.add(s); st.lights.push(s); return s; },
    dress() { const F = c.firstArt, put1 = (n, x, z, ry, s) => (n && ART[n] ? c.putArt(n, x, z, ry, s) : null);
      /* 칼자국 나무: 자작나무 + 하얀 칼자국(가까이 가야 보인다) */
      st.cuts = MARKS.map(([x, z], i) => { put1(F('bo_birch', 'cs_birch'), x + 1.3, z - 0.4, i * 1.7, 1.05); const cm = cutMark(), m = cm || new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.5), new THREE.MeshBasicMaterial({ color: 0xfff6e0, side: THREE.DoubleSide, fog: false })); m.position.set(x + 0.9, H(x + 1.3, z - 0.4) + 1.5, z - 0.4); m.rotation.y = cm ? -Math.PI / 2 : Math.PI / 2; m.visible = false; scene.add(m); st.lights.push(m); m.userData.g = ch.glow(x + 0.8, H(x + 1.3, z - 0.4) + 1.5, z - 0.4, 0xeaf4ff, 1.6); m.userData.g.visible = false; return m; });
      const rk = F('bo_rock_c', 'cs_rocks'); for (const h of HIDES.slice(0, 3)) put1(rk, h.x - 2.2, h.z + 0.6, h.x, 1.25);
      put1(F('ga_azalea', 'cs_bush_dry'), HIDES[3].x - 2, HIDES[3].z, 0.4, 1.3); put1(F('ga_azalea_b', 'ga_azalea'), HIDES[3].x - 1.2, HIDES[3].z + 1.8, 1.4, 1.1);
      put1(F('cs_haystack', 'bo_stack'), HIDES[4].x - 2.3, HIDES[4].z + 0.4, 0.3, 1);
      put1(F('bo_shed'), SB[0] + 6, SB[1] - 3, 1.5, 0.9); put1(F('ga_sack_pile', 'ga_sack'), SB[0] + 3.5, SB[1] - 1, 0.6, 1);
      const az = [F('ga_azalea'), F('ga_azalea_b', 'ga_azalea')].filter((n) => ART[n]); if (az.length) { let k = 0; for (let i = 0; i < 160 && k < 22; i++) { const x = 140 + (i * 37 % 40), z = 128 + (i * 71 % 100), up = H(x, z) - c.floorAt(x, z); if (up < 2 || up > 16 || c.slopeAt(x, z) > 1.2) continue; put1(az[k % az.length], x, z, i, 0.8 + (i % 4) * 0.15); k++; } } },
    /* 채우기 3: 마감 칩 */
    clock() { if (st.ph !== 'lead') return null; return { id: 'r1dawn', what: '닭이 울기 전에 — 쪽지를 박 선생님께', left: NIGHT - st.pt, total: NIGHT, loss: '닭이 울면 — 짐꾼 줄이 날이 밝은 길에 드러난다', who: '아버지(강 포수)', hurry: '닭이 곧 운다 — 줄을 서둘러 이끌자' }; },
    timeK() { return clamp(1 - st.pt / NIGHT, 0, 1); },
    inHide() { for (let i = 0; i < HIDES.length; i++) if (dist(S.px, S.pz, HIDES[i].x, HIDES[i].z) < HR) return i; return -1; },
    nearHide() { let b = HIDES[0], bd = 1e9; for (const h of HIDES) { const d = dist(S.px, S.pz, h.x, h.z); if (d < bd) { bd = d; b = h; } } return b; },
    /* 지금 위험한가: 보이는 그대로(등불이 이쪽을 보는가) — 아이에게도 같은 것이 글로 보인다 */
    danger() { if (st.ph !== 'lead') return null; if (st.sa === 'wait') return { who: 'A', st: 'wait', h: ch.nearHide() }; if (st.sb === 'wait' || st.sb === 'soon') return { who: 'B', st: st.sb, h: ch.nearHide() }; return null; },
    aText() { return { wait: st.A.alert > 0 ? '이쪽을 비춘다! — 엎드려 기다려' : '이쪽으로 온다 — 숨어서 기다려', slow: '등 뒤에 너무 붙었다 — 천천히', go: '등을 돌렸다 — 지금 가자', far: '' }[st.sa]; },
    bText() { return { wait: st.B.alert > 0 ? '이쪽을 비춘다! — 엎드려 기다려' : '이쪽을 비춘다 — 덤불에서 기다려', soon: '곧 이쪽으로 돈다 — 덤불로', go: '딴 데를 본다 — 지금 가자', far: '' }[st.sb]; },
    update(dt) {
      st.t += dt; st.pt += dt;
      const tm = document.getElementById('time').firstChild, lab = st.ph === 'done' ? '' : '🐓 닭이 울기 전에 ';
      if (tm.textContent !== lab) tm.textContent = lab;
      if (st.ph === 'meet') ch.meet(dt);
      ch.stepA(dt); ch.stepB(dt);
      if (st.ph === 'lead' || st.ph === 'hand') ch.line(dt);
      if (st.ph === 'lead') ch.lead(dt);
      if (st.ph === 'hand') ch.hand(dt);
      if (st.ph === 'done') { st.endT += dt; if (st.endT > 4.5) ch.finish(); }
      if (st.ph === 'lead' && st.pt > NIGHT) ch.dawn();
      if (st.lamp) st.lamp.position.set(S.px + 0.5, H(S.px, S.pz) + 3, S.pz);
      const hi = ch.inHide(), dg = ch.danger(); HIDES.forEach((h, i) => { pads['h' + i].m.visible = st.ph === 'lead' && (i === hi || (dg && dg.h === h) || (dist(S.px, S.pz, h.x, h.z) < 22 && (st.sa !== 'far' || st.sb !== 'far'))); });
      pads.sb.m.visible = st.ph === 'lead' && dist(S.px, S.pz, SB[0], SB[1]) < 40;
      st.cuts.forEach((m, i) => { m.visible = i < st.found || dist(S.px, S.pz, MARKS[i][0], MARKS[i][1]) < 24; m.userData.g.visible = m.visible && i >= st.found; m.userData.g.material.opacity = 0.6 + Math.sin(st.t * 4) * 0.3; });
      if (st.crowd) st.crowd.flush(dt, S.t);
    },
    /* 고개 위: 아버지에게 쪽지 받기 — 18초 지나면 아버지가 다가와 쥐여 준다 */
    meet(dt) { if (st.pt > 18 && !st.note) { P.dad.tx = S.px + 0.8; P.dad.tz = S.pz - 0.8; P.dad.speed = 2.6; if (dist(P.dad.x, P.dad.z, S.px, S.pz) < 2.2) ch.takeNote(true); } },
    takeNote(assist) { if (st.note) return; st.note = true; st.ph = 'lead'; S.yawT = Math.PI; SFX.page();
      st.noteT = st.pt; card('쪽지를 품에 넣었다', '박 선생님께 — 닭이 울기 전에', 2.4, '연락원');
      c.later(2.2, () => cmd('아버지(강 포수)', assist ? '멍하니 서 있으면 날이 샌다. 칼자국 난 나무를 따라가라. 등불이 오면 숨고, 등을 돌리면 가라.' : '칼자국 난 나무를 따라가라. 등불이 오면 숨고, 등을 돌리면 가라. 닭이 울기 전에!', 4.2));
      ch.gapUi(); c.later(3, () => { ppl.talk(P.seok, '네 발자국만 밟고 갈게.', 3); }); c.later(4, () => { P.dad.tx = 138; P.dad.tz = -8; P.dad.speed = 2.4; }); c.later(16, () => { P.dad.m.visible = false; }); },
    gapUi() { const g = document.getElementById('gap'); g.style.setProperty('--a', '0%'); g.style.setProperty('--b', '55%'); g.style.setProperty('--ic', "'🎒'"); g.querySelector('.z0').textContent = ''; g.querySelector('.z1').textContent = '줄이 이어졌다'; g.querySelector('.z2').textContent = '끊긴다'; },
    /* 고갯길 순찰: PA 를 오르내린다. 끝에 닿으면 가던 쪽을 3.5초 비추고 돌아선다 */
    stepA(dt) { const a = st.A, m = P.pa;
      if (a.alert > 0) { a.alert -= dt; m.tx = m.x; m.tz = m.z; const to = Math.atan2(a.ax - m.x, a.az - m.z); m.ry += ang(to - m.ry) * Math.min(1, dt * 5); if (a.alert <= 0) { a.stop = 0; const toward = (a.az - m.z) * (PA[PA.length - 1][1] - PA[0][1]) > 0 ? 1 : -1; if (toward !== a.dir) { a.dir = toward; a.tgt = clamp(a.tgt + a.dir, 0, PA.length - 1); } } }   /* 들킨 쪽으로 걸어가 본다(숨어 있으면 지나간다) */
      else if (a.stop > 0) { a.stop -= dt; m.tx = m.x; m.tz = m.z; if (a.stop <= 0) { a.dir = -a.dir; a.tgt = clamp(a.tgt + a.dir, 0, PA.length - 1); } }
      else { const g = PA[a.tgt]; m.tx = g[0]; m.tz = g[1]; m.speed = SPA; if (dist(m.x, m.z, g[0], g[1]) < 0.7) { if (a.tgt === 0 || a.tgt === PA.length - 1) a.stop = 3.5; else a.tgt += a.dir; } }
      a.look = m.ry; const y = H(m.x, m.z) + 1.3, lx = m.x + Math.sin(m.ry) * 0.5, lz = m.z + Math.cos(m.ry) * 0.5, far = a.stop > 0 || a.alert > 0 ? 15 : 9;
      st.spA.position.set(lx, y + 0.7, lz); st.spA.target.position.set(m.x + Math.sin(a.look) * far, H(m.x, m.z) - 1, m.z + Math.cos(a.look) * far); st.spA.angle = a.stop > 0 ? 0.5 : 0.65; st.glA.position.set(lx, y, lz); st.glA.material.opacity = 0.75 + Math.sin(st.t * 7) * 0.1; ch.aim(st.coA, lx, y + 0.3, lz, a.look, 0.12, st.ph === 'lead' ? (a.alert > 0 ? 0.2 : a.stop > 0 ? 0.14 : 0.09) : 0.05);
      const d = dist(S.px, S.pz, m.x, m.z), dif = Math.abs(ang(Math.atan2(S.px - m.x, S.pz - m.z) - a.look));
      st.sa = st.ph !== 'lead' || d > 36 || S.pz > 150 ? 'far' : a.alert > 0 && d < 30 ? 'wait' : dif < 1.15 ? (d < 30 ? 'wait' : 'far') : d < 10 ? 'slow' : 'go'; },
    /* 북쪽 어귀의 낯선 사내: 서쪽 밭 → 남쪽 → 동쪽 → 남쪽 차례로 등불을 든다 */
    stepB(dt) { const b = st.B; b.t += dt; const cyc = BPH.reduce((s, p) => s + p[1] + BTURN, 0), tt = b.t % cyc; let acc = 0, look = BPH[0][0], toW = 0;
      for (let i = 0; i < BPH.length; i++) { const [a0, hold] = BPH[i], a1 = BPH[(i + 1) % BPH.length][0]; if (tt < acc + hold) { look = a0; toW = i === 0 ? 0 : cyc - tt; break; } if (tt < acc + hold + BTURN) { const k = (tt - acc - hold) / BTURN; look = a0 + ang(a1 - a0) * (k * k * (3 - 2 * k)); toW = cyc - tt; break; } acc += hold + BTURN; }
      if (b.alert > 0) { b.alert -= dt; look = Math.atan2(b.ax - WB[0], b.az - WB[1]); }
      b.look = look; P.wb.ry = look; P.wb.tx = WB[0]; P.wb.tz = WB[1];
      const y = H(WB[0], WB[1]) + 1.4; st.spB.position.set(WB[0] + Math.sin(look) * 0.5, y + 0.6, WB[1] + Math.cos(look) * 0.5); st.spB.target.position.set(WB[0] + Math.sin(look) * 34, H(WB[0], WB[1]) - 3, WB[1] + Math.cos(look) * 34); st.glB.position.set(WB[0] + Math.sin(look) * 0.5, y, WB[1] + Math.cos(look) * 0.5); ch.aim(st.coB, WB[0] + Math.sin(look) * 0.5, y + 0.2, WB[1] + Math.cos(look) * 0.5, look, 0.1, b.alert > 0 ? 0.2 : 0.11);
      const d = dist(S.px, S.pz, WB[0], WB[1]), brg = Math.atan2(S.px - WB[0], S.pz - WB[1]), dif = Math.abs(ang(brg - look)), difW = Math.abs(ang(brg - BPH[0][0]));
      st.sb = st.ph !== 'lead' || d > 44 || S.px > 170 ? 'far' : dif < 0.75 ? 'wait' : toW > 0 && toW < 2.6 && difW < 0.75 ? 'soon' : 'go'; },
    /* 짐꾼 줄: 내가 지나온 길(crumbs)에서 gap 걸음 뒤 — b13 과 같은 틀 */
    pos(gap) { const cr = st.crumbs; let acc = 0; for (let i = cr.length - 1; i > 0; i--) { const l = dist(cr[i][0], cr[i][1], cr[i - 1][0], cr[i - 1][1]); if (acc + l >= gap) { const k = (gap - acc) / l; return [cr[i][0] + (cr[i - 1][0] - cr[i][0]) * k, cr[i][1] + (cr[i - 1][1] - cr[i][1]) * k]; } acc += l; } return cr[0]; },
    line(dt) { const cr = st.crumbs, last = cr[cr.length - 1]; if (dist(last[0], last[1], S.px, S.pz) > 1) { cr.push([S.px, S.pz]); if (cr.length > 700) cr.shift(); }
      const hi = ch.inHide(), huddle = st.ph === 'lead' && hi >= 0 && S.crouch, hc = huddle ? HIDES[hi] : null, vmax = 3.6;
      /* 석이: 바로 뒤 */
      { const s = P.seok, tp = huddle ? [hc.x - 1.4, hc.z - 1.2] : ch.pos(2.2); s.tx = tp[0]; s.tz = tp[1]; s.speed = S.crouch ? 2.2 : 4.6; s.pose = S.crouch ? 'prone' : 'stand'; }
      let maxGap = 0, k = 0;
      for (const q of st.porters) { if (q.drop) continue; if (q.home) { const d = dist(q.u.x, q.u.z, q.hx, q.hz); if (d > 0.3) { const v = Math.min(d, vmax * dt); q.u.x += (q.hx - q.u.x) / d * v; q.u.z += (q.hz - q.u.z) / d * v; q.u.ry = Math.atan2(q.hx - q.u.x, q.hz - q.u.z); q.u.moving = true; } else { q.u.moving = false; q.u.ry = -Math.PI / 2; } q.u.pitch = 0; continue; }
        let tx, tz; if (q.lost) { tx = q.u.x; tz = q.u.z; } else if (huddle) { const a = k * 1.25 + 0.6, r = 1.6 + (k % 2) * 1.1; tx = hc.x + Math.sin(a) * r; tz = hc.z + Math.cos(a) * r; } else [tx, tz] = ch.pos(q.gap); k++;
        const d = dist(q.u.x, q.u.z, tx, tz);
        if (q.lost && dist(S.px, S.pz, q.u.x, q.u.z) < 6) { q.lost = false; ch.regap(); say('처진 짐꾼을 다시 줄에 넣었다', null, 2); SFX.good(); }
        if (!q.lost && d > 0.3) { const v = Math.min(d, vmax * dt); q.u.x += (tx - q.u.x) / d * v; q.u.z += (tz - q.u.z) / d * v; q.u.ry = Math.atan2(tx - q.u.x, tz - q.u.z); q.u.moving = true; } else q.u.moving = false;
        q.u.pitch = S.crouch ? 0.9 : 0; q.lag = huddle ? 0 : d; q.hid = !!(huddle && dist(q.u.x, q.u.z, hc.x, hc.z) < HR + 1.4);
        if (!q.lost && st.ph === 'lead' && !huddle) { q.lagT = d > 12 ? (q.lagT || 0) + dt : 0; if (q.lagT > 8) { q.lost = true; q.lagT = 0; say('줄이 끊겼다! 짐꾼이 어둠 속에 처졌다 — 돌아가 데려오자', null, 3.6); SFX.bad(); st.lostN++; } }
        maxGap = Math.max(maxGap, q.gap + (q.lost ? 30 : q.lag));
        if (st.reach && (dist(q.u.x, q.u.z, SB[0], SB[1]) < 7 || (q.lag < 0.6 && dist(q.u.x, q.u.z, SB[0], SB[1]) < 24))) ch.homeAt(q); }
      st.maxGap = maxGap;
      if (st.ph !== 'lead') return;
      const g = document.getElementById('gap'); g.style.display = 'block'; const kk = clamp((maxGap - 8) / 36, 0, 1); g.querySelector('.mk').style.left = kk * 100 + '%'; g.querySelector('.fire').style.width = ch.timeK() * 100 + '%'; g.className = 'gauge ' + (kk > 0.55 ? 'far' : 'ok');
      const dg = ch.danger(), lost = st.porters.some((q) => q.lost);
      const lt = lost ? '짐꾼이 처졌다 — 돌아가 데려오자' : dg ? (dg.who === 'A' ? '🏮 순찰 등불 — ' + ch.aText() : '🏮 낯선 등불 — ' + ch.bText()) + (hi >= 0 ? (S.crouch ? ' (엎드려 숨었다)' : ' — C 로 엎드리자') : '') : st.sa === 'slow' ? '🏮 ' + ch.aText() : (st.sa === 'go' || st.sb === 'go') && (S.crouch || hi >= 0) ? '🏮 ' + (st.sa === 'go' ? ch.aText() : ch.bText()) : kk > 0.55 ? '줄이 늘어진다 — 멈춰서 기다리자' : S.running ? '뛰면 짐꾼이 못 따라온다' : '줄이 이어졌다 — 칼자국 나무를 따라';
      g.querySelector('.lt').textContent = lt; g.querySelector('.fl').textContent = `🐓 닭이 울기 전에 · 칼자국 나무 ${st.found}/4`; },
    homeAt(q) { q.home = true; q.lost = false; const j = st.porters.indexOf(q); q.hx = SB[0] + 3 + (j % 3) * 1.4; q.hz = SB[1] - 2.4 - Math.floor(j / 3) * 1.5; },
    regap() { let k = 0; for (const q of st.porters) if (!q.drop && !q.home) q.gap = 4.6 + (k++) * 2.5; },
    lead(dt) {
      /* 칼자국 나무: 가까이(4 걸음) 가면 찾는다. 뒤의 나무에 먼저 닿으면 앞의 것도 지난 셈 */
      for (let i = st.found; i < MARKS.length; i++) if (dist(S.px, S.pz, MARKS[i][0], MARKS[i][1]) < 4.2) { st.found = i + 1; SFX.flag(); say(i === 0 ? `칼자국 나무 ①/4 — 여기서 큰길을 버리고 지름길로` : i === MARKS.length - 1 ? '칼자국 나무 ④/4 — 학교 뒤가 코앞이다' : `칼자국 나무 ${'①②③④'[i]}/4 — 아버지가 사냥 다니며 낸 표시다`, null, 3); break; }
      if (S.pz > 126) st.passA = true; if (S.pz > 194) st.passB = true;
      /* 낯선 사내의 등불 앞: 카메라를 높이 올리고 동쪽(등불 쪽)으로 비켜 등불과 밭을 한눈에(조작 방향은 그대로 남쪽) */
      const inB = S.pz > 141 && S.pz < 190 && S.px < 168; if (inB && !st.camB) { st.camB = true; say('밭 건너 북쪽 어귀에 낯선 등불 — 이쪽을 비출 때는 덤불에서 기다리자', 'wbsay', 4); } else if (!inB && st.camB) st.camB = false;
      const hi = ch.inHide(), dg = ch.danger();
      if (dg && !st.toldHide && st.pt - (st.noteT || 0) > 7) { st.toldHide = true; say('등불이 이쪽을 본다 — 초록 고리(숨을 곳)에 들어가 C 로 엎드리자. 짐꾼들도 모여 엎드린다', null, 5.4); }
      if (hi >= 0 && S.crouch && hi !== st.hidIn && dg) { st.hidIn = hi; st.hidN++; ppl.talk(P.seok, '쉿…', 1.6); }
      if (!dg && st.hidIn >= 0 && st.wasDg) { say('등을 돌렸다 — 지금 가자!', null, 2.4); st.hidIn = -1; }
      st.wasDg = !!dg;
      if (!S.moving && !dg && hi < 0) { st.stillT += dt; if (st.stillT > 18) { st.stillT = 0; say('연락원은 한곳에 머물지 않는다 — 닭이 울기 전에 가자!', null, 3); ppl.talk(P.seok, '가자, 날 새겠어.', 2.4); } } else st.stillT = 0;
      ch.seek(dt);
      if (!st.reach && dist(S.px, S.pz, SB[0], SB[1]) < 4.6) ch.arrive(); },
    /* 들킴: 순찰 등불(앞쪽 줄기 · 바로 곁) · 낯선 사내 등불(긴 줄기). 숨을 곳에서 엎드리면 보이지 않는다 */
    seek(dt) { const hi = ch.inHide(), m = P.pa; let lit = 0, src = null; if (st.grace > 0) { st.grace -= dt; S.det = Math.max(0, S.det - 6 * dt); S.detOn = S.det > 0; S.detLabel = '등불이 그쪽을 살핀다 — 엎드려 기다리자'; return; }
      const look = (ox, oz, la, rng, cone, near, x, z, f, who) => { if (f <= 0) return; const d = dist(ox, oz, x, z); let k = d < near ? 1 - d / (near * 1.8) : 0; const dif = Math.abs(ang(Math.atan2(x - ox, z - oz) - la)); if (d < rng && dif < cone) k = Math.max(k, 1 - d / (rng * 1.25)); if (k <= 0) return;
        if (!c.losClear(ox, H(ox, oz) + 1.7, oz, x, H(x, z) + (S.crouch ? 0.4 : 1.4), z, 3)) return; if (k * f > lit) { lit = k * f; src = who; } };
      const fMe = hi >= 0 && S.crouch ? 0 : (hi >= 0 ? 0.45 : 1) * c.exposure();
      const A = st.A, aCone = A.stop > 0 || A.alert > 0 ? 0.5 : 0.6, aRng = A.stop > 0 || A.alert > 0 ? 22 : 18;
      look(m.x, m.z, A.look, aRng, aCone, 5, S.px, S.pz, fMe, 'A'); look(WB[0], WB[1], st.B.look, 40, 0.48, 5, S.px, S.pz, fMe, 'B');
      for (const q of st.porters) { if (q.drop || q.home || q.hid) continue; const f = S.crouch ? 0.08 : q.u.moving ? 0.4 : 0.2; look(m.x, m.z, A.look, aRng, aCone, 5, q.u.x, q.u.z, f, 'A'); look(WB[0], WB[1], st.B.look, 40, 0.48, 5, q.u.x, q.u.z, f, 'B'); }
      S.detOn = lit > 0 || S.det > 0; if (lit > 0) S.det += 70 * lit * dt; else S.det = Math.max(0, S.det - 12 * dt); S.det = clamp(S.det, 0, 100);
      S.detLabel = lit > 0 ? (S.crouch ? '등불이 스친다 — 숨죽여' : '등불에 비친다! — 숨을 곳에서 엎드려') : '어둠 속';
      if (S.det >= 100) ch.seen(src || 'A'); },
    seen(who) { S.det = 30; st.grace = 7; st.spotN++; st.seenBy[who]++; band('trace', st.spotN <= 3 ? 4 : 1, who === 'A' ? '고갯길 순찰 등불에 짐꾼 줄이 비쳤다' : '낯선 사내의 등불에 짐꾼 줄이 비쳤다'); SFX.whistle();
      if (who === 'A') { st.A.alert = 5; st.A.ax = S.px; st.A.az = S.pz; } else { st.B.alert = 5; st.B.ax = S.px; st.B.az = S.pz; }
      const q = st.porters.filter((p) => p.drop).length < 3 ? st.porters.filter((p) => !p.drop && !p.home && !p.lost).pop() : null; if (q) { q.drop = true; q.u.on = false; }
      say(q ? '들켰다! 맨 끝 짐꾼이 짐을 내려놓고 어둠 속으로 돌아갔다 — 남은 줄을 데리고 숨자' : '또 들켰다! — 짐꾼들이 짐을 꼭 끌어안고 엎드렸다. 숨을 곳으로!', null, 3.8); ch.regap(); },
    arrive() { st.reach = true; st.ph = 'hand'; st.handT = 0; S.detOn = false; S.det = 0; document.getElementById('gap').style.display = 'none';
      ppl.talk(P.teach, '왔구나! 짐꾼들은 광으로 — 아버지 쪽지는?', 3.4); S.yawT = Math.PI; },
    /* 학교 뒤: 쪽지 건네기 — 16초 지나면 박 선생님이 다가와 받는다 */
    hand(dt) { st.handT += dt; if (!st.given && st.handT > 16) { P.teach.tx = S.px + 0.8; P.teach.tz = S.pz - 0.6; P.teach.speed = 2.4; if (dist(P.teach.x, P.teach.z, S.px, S.pz) < 2.2) ch.give(); } },
    give() { if (st.given) return; st.given = true; SFX.page();
      c.later(1.8, () => card('쪽지', '「다음 짐은 그믐밤에 — 같은 지름길로. 강」', 3.6, '아버지의 쪽지 · 닭이 울기 전'));
      band('troop', 4, '쪽지가 날이 새기 전에 닿았다 — 다음 짐을 미리 채비한다'); ppl.talk(P.teach, '그믐밤이라… 고맙다. 아버지께 잘 받았다고 전해 다오.', 3.6);
      P.bong = ppl.cast('bong', SB[0] + 4.2, SB[1] + 3.2, -2.4); P.bong.quiet = true; P.bong.look = 'me'; c.later(2.6, () => ch.bongAsk()); },
    bongAsk() { if (st.ph !== 'hand' || st.asked) return; st.asked = true; ppl.talk(P.bong, '밤에 어디 갔다 와요? 저 사람들은 누구예요?', 3.4, 2.1);
      choose('봉이가 잠이 깨어 나왔다 — 무엇이라고 할까', [
        { ic: '🤫', t: '「쉿, 비밀이야」', s: '손가락을 입에 댄다', gain: '봉이가 비밀을 지킨다', fn: () => ch.bongSay('hush') },
        { ic: '📣', t: '「독립군 짐이야!」', s: '봉이 눈이 동그래진다', gain: '봉이가 좋아한다', loss: '👣 흔적 +3 — 아침이면 온 동네 아이들이 안다', fn: () => ch.bongSay('brag') },
        { ic: '🌾', t: '「장에 갔다 오는 길이야」', s: '머리를 쓰다듬는다', gain: '아무 일도 없다', fn: () => ch.bongSay('farm') }], '연락원이 나른 것은 아무도 몰라야 한다'); },
    bongSay(k) { st.bong = k; if (k === 'brag') band('trace', 3, '봉이 입으로 소문이 난다');
      ppl.talk(P.bong, { hush: '쉿! … 저 입 무거워요!', brag: '우와! 내일 애들한테 다 말해야지!', farm: '에이, 밤에 무슨 장이에요.' }[k], 2.8, 2.1); st.ph = 'done'; st.endT = 0; },
    /* 날이 새면: 아버지가 뒤따라와 짐꾼들을 큰길로 데려가고 쪽지를 대신 전한다 */
    dawn() { if (st.ph !== 'lead') return; st.late = true; st.byDad = true; st.given = true; st.ph = 'done'; st.endT = 0; S.detOn = false; S.det = 0; document.getElementById('gap').style.display = 'none';
      band('trace', 4, '날이 밝도록 길에 있었다 — 큰길에 발자국이 남았다'); band('troop', 1, '쪽지가 늦게나마 닿았다');
      const live = st.porters.filter((q) => !q.drop); live.slice(Math.max(0, live.length - 2)).forEach((q) => { q.drop = true; q.back = true; q.u.on = false; });   /* 날이 밝기 전에 둘은 고개 너머로 되돌아갔다 */
      for (const q of st.porters) if (!q.drop) { ch.homeAt(q); q.u.x = q.hx; q.u.z = q.hz; q.u.pitch = 0; q.u.ry = -Math.PI / 2; }
      S.px = SB[0] - 1; S.pz = SB[1] + 1; P.seok.x = P.seok.tx = SB[0] - 2.5; P.seok.z = P.seok.tz = SB[1] - 0.5; P.seok.pose = 'stand'; P.dad.m.visible = true; P.dad.x = P.dad.tx = TEACH[0] - 1.6; P.dad.z = P.dad.tz = TEACH[1] + 1.2;
      cmd('아버지(강 포수)', '닭이 운다 — 내가 큰길로 데려왔다. 쪽지는 내가 전하마. 연락원은 한곳에 머물면 안 된다.', 5); say('날이 샜다 — 아버지가 짐꾼들을 큰길로 데려와 쪽지를 대신 전했다. 짐꾼 둘은 날이 밝기 전에 고개 너머로 되돌아갔다', null, 4.4); },
    camAt() { if (st.ph !== 'lead' || !st.camB) return null; const y = H(S.px, S.pz), ph = innerWidth < innerHeight; return ph ? { pos: [S.px + 4, y + 38, S.pz - 26], look: [S.px + 3, y, S.pz + 4], fov: 50 } : { pos: [S.px + 9, y + 34, S.pz - 24], look: [S.px + 7, y, S.pz + 6], fov: 46 }; },
    /* 꼬리표가 화면 밖이면 내 곁(그쪽으로 6걸음)에 화살표와 함께 */
    edge(x, z, h, html, cls) { const v = new THREE.Vector3(x, H(x, z) + h, z).project(c.cam); if (v.z < 1 && Math.abs(v.x) < 0.92 && Math.abs(v.y) < 0.92) { put(x, H(x, z) + h, z, html, cls); return; } const dx = x - S.px, dz = z - S.pz, l = Math.hypot(dx, dz) || 1, px = S.px + dx / l * 8, pz = S.pz + dz / l * 8, left = (v.z > 1 ? -v.x : v.x) < 0; put(px, H(px, pz) + 3.2, pz, (left ? '⬅ ' : '') + html + (left ? '' : ' ➡'), cls); },
    cine() { if (st.ph === 'meet' && st.t < 4.5) return { pos: [140, H(140, 39) + 4.5, 39], look: [139.5, H(139.5, 20) + 0.6, 20], fov: 44 };
      if (st.ph === 'done') return { pos: [SB[0] + 1, H(SB[0], SB[1]) + 9, SB[1] - 18], look: [SB[0] + 0.5, H(SB[0], SB[1]) + 0.6, SB[1] + 1.5], fov: 44 }; return null; },
    job() { if (st.ph === 'meet' && !st.note && dist(S.px, S.pz, P.dad.x, P.dad.z) < 3) return { key: 'note', need: 0.6, label: '아버지에게 쪽지 받기', fn: () => ch.takeNote() };
      if (st.ph === 'hand' && !st.given && dist(S.px, S.pz, P.teach.x, P.teach.z) < 2.8) return { key: 'give', need: 0.8, label: '쪽지 건네기', fn: () => ch.give() }; return null; },
    nextWay() { for (const w of VW) if (w[1] > S.pz + 3) return w; return MARKS[0]; },
    tasks() { const L = [], ph = st.ph;
      L.push({ id: 'note', req: true, t: '아버지(강 포수)에게 쪽지 받기', how: '아버지 곁에 <b>가만히</b> 서면 쪽지를 받는다', done: () => st.note, at: () => (ph === 'meet' ? [P.dad.x, P.dad.z] : null), tag: '👨 아버지(강 포수)' });
      L.push({ id: 'hide', req: true, t: '등불이 오면 숨고, 등을 돌리면 가기', how: () => (ch.inHide() >= 0 ? (S.crouch ? '엎드려 숨었다 — 등불이 <b>등을 돌릴 때까지</b> 기다리자' : '<kbd>C</kbd> 엎드리자 — 짐꾼들도 모여 엎드린다') : '초록 고리(숨을 곳)로 — 등불이 이쪽을 본다'), done: () => st.passB || ph === 'hand' || ph === 'done', wait: ph === 'meet',
        at: () => { const d = ch.danger(); return d && d.h ? [d.h.x, d.h.z] : null; }, tag: () => { const d = ch.danger(); return d && d.h ? (ch.inHide() >= 0 ? (S.crouch ? '🤫 숨어서 기다리기' : '🌿 C — 엎드리기') : `🌿 ${d.h.n}`) : ''; } });
      L.push({ id: 'lead', req: true, t: '짐꾼 줄 이끌고 지름길로 — 칼자국 나무', n: () => [st.found, 4], how: () => (st.porters.some((q) => q.lost) ? '처진 짐꾼에게 돌아가자 — 여섯 걸음 안에 가면 다시 따라온다' : st.sa === 'slow' ? '등불 등 뒤에 너무 붙었다 — <b>천천히</b>' : st.found >= 4 ? '학교 뒤(초록 고리)로' : st.found === 0 && S.pz < 126 ? '고갯길 아래로 — 갈림길의 칼자국 나무에서 지름길로' : '칼자국 나무는 <b>가까이 가야</b> 보인다 — 길잡이는 「이 언저리」까지만'),
        done: () => st.reach, wait: ph === 'meet', at: () => { if (ph !== 'lead') return null; const lost = st.porters.find((q) => q.lost); if (lost) return [lost.u.x, lost.u.z]; if (st.found >= 4) return SB; if (st.found === 0 && S.pz < 120) return ch.nextWay(); const m = MARKS[st.found], d = dist(S.px, S.pz, m[0], m[1]); return d < 26 ? m : [m[0] + [6, -7, 7, -6][st.found], m[1] + [-5, 6, -6, 5][st.found]]; },
        tag: () => { if (st.porters.some((q) => q.lost)) return '🎒 처진 짐꾼'; if (st.found >= 4) return '🏫 학교 뒤'; if (st.found === 0 && S.pz < 120) return '⛰ 고갯길 아래로'; const m = MARKS[st.found]; return dist(S.px, S.pz, m[0], m[1]) < 26 ? `🌲 칼자국 나무 ${'①②③④'[st.found]}` : '🌲 칼자국 나무 — 이 언저리'; } });
      L.push({ id: 'give', req: true, t: '쪽지 — 박 선생님께', how: '박 선생님 곁에 <b>가만히</b> 서면 쪽지를 건넨다', done: () => st.given, wait: ph !== 'hand', at: () => (ph === 'hand' && !st.given ? [P.teach.x, P.teach.z] : null), tag: '🏮 박 선생님' });
      L.push({ id: 'bong', req: true, t: '봉이의 물음', how: '봉이가 잠이 깨어 나왔다 — 곁에 가면 묻는다', done: () => !!st.bong || st.late, wait: !st.given, at: () => (ph === 'hand' && st.given && P.bong ? [P.bong.x, P.bong.z] : null), tag: '🧒 봉이' });
      return L; },
    tags(put) { if (st.ph === 'lead') { const m = P.pa;
        if (dist(S.px, S.pz, m.x, m.z) < 64) { const t = ch.aText(); ch.edge(m.x, m.z, 2.9, `🏮 순찰 등불${t ? `<small>${t}</small>` : ''}`, st.sa === 'wait' ? 'hot' : st.sa === 'go' ? 'good' : ''); }
        if (dist(S.px, S.pz, WB[0], WB[1]) < 70) { const t = ch.bText(); ch.edge(WB[0], WB[1], 2.9, `🏮 낯선 사내의 등불${t ? `<small>${t}</small>` : ''}`, st.sb === 'wait' ? 'hot' : st.sb === 'go' ? 'good' : st.sb === 'soon' ? 'hot' : ''); }
        for (const q of st.porters) if (q.lost) put(q.u.x, H(q.u.x, q.u.z) + 2.6, q.u.z, '🎒 처졌다', 'hot');
        const tail = st.porters.filter((q) => !q.drop && !q.home && !q.lost).pop(); if (tail && !ch.danger() && tail.lag > 8) put(tail.u.x, H(tail.u.x, tail.u.z) + 2.4, tail.u.z, '🎒 맨 끝 짐꾼<small>처진다 — 멈춰서 기다리자</small>', 'hot');
        if (st.found >= 3 || dist(S.px, S.pz, SB[0], SB[1]) < 60) put(SB[0], H(SB[0], SB[1]) + 4, SB[1], '🏫 상촌 학교 뒤<small>박 선생님이 기다린다</small>', 'good'); } },
    mini(g, k, X, Z) { g.setLineDash([]); g.strokeStyle = 'rgba(220,200,160,.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(ROAD[0][0]), Z(ROAD[0][1])); for (const w of ROAD) g.lineTo(X(w[0]), Z(w[1])); g.stroke();
      g.fillStyle = 'rgba(240,220,170,.85)'; g.font = 'bold 11px sans-serif'; g.textAlign = 'left'; g.fillText('큰길', X(172), Z(150));
      g.setLineDash([4, 4]); g.strokeStyle = 'rgba(255,214,110,.95)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(X(152), Z(124)); for (const m of MARKS) g.lineTo(X(m[0]), Z(m[1])); g.lineTo(X(SB[0]), Z(SB[1])); g.stroke(); g.setLineDash([]);
      MARKS.forEach((m, i) => { if (i >= st.found) return; g.fillStyle = '#7ad07a'; g.beginPath(); g.arc(X(m[0]), Z(m[1]), 4, 0, 6.28); g.fill(); });
      g.fillStyle = '#8ad08a'; for (const h of HIDES) { g.beginPath(); g.arc(X(h.x), Z(h.z), 2.6, 0, 6.28); g.fill(); }
      g.fillStyle = '#e6e0d0'; for (const q of st.porters) if (!q.drop) { g.beginPath(); g.arc(X(q.u.x), Z(q.u.z), 2.4, 0, 6.28); g.fill(); }
      g.fillStyle = '#ffb040'; for (const p of [P.pa, P.wb]) { g.beginPath(); g.arc(X(p.x), Z(p.z), 4.2, 0, 6.28); g.fill(); }
      g.fillStyle = '#8ad08a'; g.beginPath(); g.arc(X(SB[0]), Z(SB[1]), 5, 0, 6.28); g.fill(); },
    finish() { if (st.done) return; st.done = true; const T = S.tags;
      const n = st.porters.filter((q) => q.home || (!q.drop && !q.lost && dist(q.u.x, q.u.z, SB[0], SB[1]) < 30)).length, loads = n + 1; st.arrived = loads;
      band('ammo', loads * 3, `짐 ${loads}짐이 상촌 학교 광에 닿았다`); if (loads >= NP + 1 && !st.late) band('troop', 2, '짐을 하나도 잃지 않았다');
      if (!st.spotN && !st.lostN && !st.late) band('village', 2, '짐꾼들이 무사히 돌아갔다 — 마을이 연락원을 믿는다');
      const ok = st.given && !st.late;
      const head = st.late ? '날이 새어 아버지가 큰길로 짐을 들였다 — 쪽지는 늦었다' : loads >= NP + 1 && !st.spotN ? '지름길로 짐 여섯을 다 들이고, 쪽지를 닭 울기 전에 전했다' : `지름길로 짐 ${loads}짐을 들이고, 쪽지를 전했다`;
      T.seok = 1; if (st.bong) T.bong = st.bong;
      T.r1 = { head, ok, loads, loadAll: NP + 1, seen: st.spotN, lost: st.lostN, late: st.late ? 1 : 0, marks: st.found, hid: st.hidN, bong: st.bong || 'none', seenBy: { ...st.seenBy } };
      c.endChapter({ b0: st.b0, t0: st.t0, head,
        marks: [{ t: `칼자국 나무 ${st.found}/4`, ok: st.found >= 4 }, { t: `짐 ${loads}/${NP + 1}`, ok: loads >= NP + 1 }, { t: st.spotN ? `등불에 ${st.spotN}번 들킴` : '등불을 다 피했다', ok: !st.spotN }, { t: st.late ? '쪽지가 늦었다' : '쪽지 — 닭 울기 전', ok: !st.late }, { t: st.lostN ? `줄이 ${st.lostN}번 끊김` : '줄이 이어졌다', ok: !st.lostN }],
        lines: [st.late ? '밤이 다 가도록 고갯길에 머물렀다 — 날이 새자 아버지가 큰길로 짐꾼들을 데려왔다' : `북쪽 고개에서 아버지(강 포수)의 짐꾼 줄을 넘겨받아, 칼자국 나무 ${st.found}그루를 따라 상촌 학교 뒤까지 이끌었다`,
          st.spotN ? `등불에 ${st.spotN}번 비쳐 짐꾼 ${Math.min(3, st.spotN)}명이 짐을 내려놓고 돌아갔다` : st.late ? '날이 밝기 전에 짐꾼 둘은 짐을 지고 고개 너머로 되돌아갔다' : `등불이 올 때마다 숨을 곳에서 엎드렸다가(${st.hidN}번), 등을 돌리면 갔다`,
          st.late ? '쪽지는 아버지가 대신 전했다 — 연락원은 한곳에 머물면 안 된다' : '아버지의 쪽지를 닭이 울기 전에 박 선생님께 전했다 — 「다음 짐은 그믐밤에」',
          '석이가 짐을 지고 내 발자국만 밟고 따라왔다', st.bong === 'hush' ? '봉이와 비밀을 하나 나눴다' : st.bong === 'brag' ? '봉이에게 독립군 짐이라고 말했다 — 아침이면 온 동네 아이들이 안다' : st.bong === 'farm' ? '봉이에게 장에 다녀온다고 둘러댔다' : ''].filter(Boolean),
        pass: [`👥 부대 ${Math.round(S.band.troop)} — 소식이 제때 닿은 만큼 · 🎯 탄약 ${Math.round(S.band.ammo)} — 나른 짐만큼 · 👣 흔적 ${Math.round(S.band.trace)}`, '2막에서 쓰는 것: 숨었다가 때 맞춰 뛰기 — 봉우리 사이를 쪽지를 들고 달린다'],
        hist: '역사 한 줄: 국외로 옮겨 간 독립운동가들은 학교를 세우고 독립운동 단체를 만들며 독립운동을 이어 나갔다(교과서).<br><small>나(강 포수의 아이) · 아버지(강 포수) · 석이 · 짐꾼 · 지름길과 칼자국 나무 · 고갯길 순찰 등불 · 낯선 사내의 등불 · 박 선생님 · 봉이 · 쪽지와 그 말 · 모든 숫자는 놀이로 꾸민 것이다. 누가 순찰을 돌았는지, 짐을 어디서 구했는지는 교과서에 나오지 않아 놀이에서도 말하지 않는다. 상촌 학교는 마을 학교다.</small>', delay: 0.4 }); },
    dispose() { const g = document.getElementById('gap'); if (g) g.style.display = 'none'; if (st.crowd) { st.crowd.clear(); st.crowd.flush(0, 0); } for (const o of st.lights) scene.remove(o); st.lights.length = 0; S.detOn = false; } };
  return ch;
}
