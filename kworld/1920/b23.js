/* 2막 3장 「봉오동 전투」 (이튿날 · 한낮 · 봉오동 상촌 골짜기) — 설계 「큰판셋 v1」 B-6 3장
   「꾀는 조가 골짜기 안으로 달린다. 적의 꼬리가 다 들어올 때까지 숨죽인다. 신호. 그리고 비가 쏟아진다. 비를 틈타 빠진다.
    장면: 숨죽이기 → 신호 → 빗속에 빠지기.」
   나는 큰 조가 숨은 봉우리의 깃발 자리에 엎드린다(2장에서 고른 자리). 적의 꼬리가 장승(상촌 어귀)을 지나고, 앞머리가 북쪽 산길에 닿기 전에 F.
   직접 총을 겨누는 조작은 없다(설계 ⑥) — 신호 한 번이 세 봉우리를 움직인다. 적은 쓰러지면서 사라지고, 나머지는 물러간다.
   받는 값: lure(멈칫) · trace · fireLeft(수상해함) · grade(이긴 크기) · bigAt · stopAt · late(늦은 새벽 → 적이 가깝다).
   넘기는 값: win(0~1) · sigEarly · sigLate · spotted · boltOk. 숫자는 놀이로 꾸민 것. */
import { clamp, dist } from '../scene/kit.js';
import { LOOKS } from './b22.js?v=3';
import { firstArt } from './enemy.js';

export const BPATH = [[170, 476], [180, 422], [190, 386], [186, 342], [176, 298], [178, 266], [184, 216], [184, 172], [160, 136], [146, 98], [140, 52], [138, -6]];
export const RET = [146, 98];
/* 빠지는 길: 봉우리에서 골 바닥 길로 내려가 북쪽 산길을 따라 오른다(비탈을 곧장 넘지 않는다) */
export const RW = { west: [[166, 186], [172, 160], [160, 136], RET], east: [[200, 182], [184, 160], [160, 136], RET], north: [[180, 146], [160, 136], RET] };
const LEN = 260, GK = { A: 1, B: 0.82, C: 0.64 };

export default function b23(c) {
  const { S, say, cmd, band, pad, pads, put, ppl, army, fx, SFX, H, JANG, weather, scene, THREE, card } = c;
  const T = S.tags, big = T.bigAt && LOOKS[T.bigAt] ? T.bigAt : 'west', stop = T.stopAt && LOOKS[T.stopAt] ? T.stopAt : 'north', grade = T.grade || 'B', lure = T.lure != null ? T.lure : 2;
  const FL = LOOKS[big];
  const st = { ph: 'hide', t: 0, col: null, sJ: 0, sX: 0, sigT: -1, win: 0, inside: 0, spotted: false, early: false, lateSig: false, battleT: 0, rainT: 0, bolts: 0, boltOk: 0, boltHit: 0, haltT: 6, b0: null, t0: null, units: [], trail: [], fell: 0, endT: 0, onPad: false };
  const P = {};
  const sOfZ = (p, z) => { for (const q of p.segs) { const za = q.a[1], zb = q.b[1]; if ((z - za) * (z - zb) <= 0 && za !== zb) return q.s0 + q.l * (z - za) / (zb - za); } return 0; };
  const ch = {
    id: 'b23', title: '봉오동 전투', when: '이튿날 · 한낮', place: '봉오동 상촌 골짜기', len: LEN, region: [100, 60, 290, 480], miniR: [96, 60, 296, 480], zones: ['jung', 'jang', 'sang', 'west', 'east', 'north', 'pass'], yaw: big === 'west' ? -Math.PI / 2 : big === 'east' ? Math.PI / 2 : Math.PI,
    goal: '꼬리가 장승을 지날 때까지 숨죽였다가 깃발 — 그리고 빗속에 빠진다', idle: '숨죽인다',
    get st() { return st; }, RW, big,
    start() {
      st.b0 = { ...S.band }; st.t0 = { ...S.tags };
      c.setLight({ sun: [0xfff0d0, 2.6], hemi: [0xe8f0ff, 1.3, 0x6a7a4a], fog: [0xd8dcd8, 130, 560], sky: [0x6a9ad0, 0xe4e8e4, 0xfff0c8, [0.2, 0.75, 0.3], 0.35], clouds: [0xf4f4f0, 1], exp: 1.06 });
      ch.sunOff = [30, 90, 40];
      /* 큰 조 깃발 자리 — 늦은 새벽이면 학교 마당에서 뛰어 올라가야 한다 */
      pad('flag', FL.x, FL.z, 0xe0402a, 2.4);
      if (T.late) { S.px = 190; S.pz = 250; } else { S.px = FL.x + (big === 'west' ? -1.5 : big === 'east' ? 1.5 : 0); S.pz = FL.z + (big === 'north' ? -1.5 : 0); }
      S.pdir2 = Math.atan2(184 - FL.x, 230 - FL.z);
      /* 세 봉우리에 숨은 우리 편(엎드림) — 큰 조가 가장 많다 */
      for (const k of Object.keys(LOOKS)) { const L = LOOKS[k], n = k === big ? 16 : k === stop ? 10 : 6, toX = 184 - L.x, toZ = (k === 'north' ? 150 : 230) - L.z, a = Math.atan2(toX, toZ);
        for (let i = 0; i < n; i++) { const r = 3 + (i % 4) * 2.2, side = (Math.floor(i / 4) - (n / 8)) * 3.2, x = L.x + Math.sin(a) * (r - 6) + Math.cos(a) * side, z = L.z + Math.cos(a) * (r - 6) - Math.sin(a) * side; if (dist(x, z, FL.x, FL.z) < 3) continue; st.units.push({ u: army.iaP[i % 3].add({ x, z, ry: a }), k, x, z, a }); } }
      P.hong = ppl.cast('hong', FL.x + Math.cos(Math.atan2(184 - FL.x, 230 - FL.z)) * 4, FL.z - Math.sin(Math.atan2(184 - FL.x, 230 - FL.z)) * 4, Math.atan2(184 - FL.x, 230 - FL.z)); P.hong.pose = 'kneel'; P.hong.quiet = true;
      P.mak = ppl.cast('mak', FL.x - 3, FL.z + 2.5, 0); P.mak.pose = 'prone';
      /* 적: 하촌에서 올라오는 긴 줄 · 앞에 꾀는 조 */
      const p = c.path(BPATH); st.sJ = sOfZ(p, JANG[1]); st.sX = sOfZ(p, 140);
      const speed = [1.7, 2.0, 2.3, 2.6][lure];
      st.col = army.column({ n: 84, p, files: 3, gap: 3.2, speed, s0: T.late ? 112 : 64, name: '추격대', seed: 9 }); st.tailB = army.tailBack(st.col);
      c.addTarget({ id: 'col', get x() { const q = army.center(st.col); return q ? q[0] : -999; }, get y() { const q = army.center(st.col); return q ? H(q[0], q[1]) + 1.5 : -999; }, get z() { const q = army.center(st.col); return q ? q[1] : -999; }, range: 320, need: 0.5, off: () => st.col.gone || !army.center(st.col),
        label: () => `일본군 약 ${army.alive(st.col)}명<small>${st.ph === 'hide' ? '골 안으로 올라온다' : '물러간다'}</small>`, line: () => `⚔ 일본군 — 꼬리가 장승까지 ${Math.max(0, Math.round(st.sJ - (st.col.s - st.tailB)))}m`, onSeen: () => { st.col.seen = true; } });
      c.addTarget({ id: 'jang', x: JANG[0], get y() { return H(JANG[0], JANG[1]) + 2.5; }, z: JANG[1], range: 300, need: 0.4, label: () => '장승<small>꼬리가 여기를 지나면 깃발</small>', line: () => '🪵 장승 — 상촌 어귀' });
      P.kang = ppl.cast('kang', 0, 0, Math.PI); P.kang.quiet = true; P.kang.speed = 5;
      for (let i = 0; i < 5; i++) st.trail.push({ u: army.iaS[i % 3].add({ x: 0, z: 0, ry: Math.PI }), off: 6 + i * 2.2, lat: (i % 2 ? 1 : -1) * 1.2 });
      weather.onWarn = () => ch.warn(); weather.onBolt = () => ch.bolt();
      c.later(0.5, () => cmd('홍범도', T.late ? '늦었네! 깃발 자리(붉은 고리)로 — 놈들이 벌써 중촌이야!' : '엎드리게. 꼬리가 장승을 다 지날 때까지 — 숨소리도 내지 마라.', 4.6));
      c.later(5.4, () => say('C 엎드리기 · Space 꾹 살피기 — 아래 「골짜기 눈금」에서 꼬리가 장승을 넘으면 F', null, 4.6));
    },
    /* 채우기 3: 숨죽이는 마감(거꾸로 — 가만히 버틴다) → 깃발 때(아슬아슬) */
    clock() { if (st.ph !== 'hide') return null; const col = st.col, tail = col.s - st.tailB, sp = Math.max(0.6, col.speed);
      if (tail < st.sJ) return { id: 'b23hold', what: '꼬리가 장승을 지나기까지 — 꼼짝 말고 숨죽이기', left: (st.sJ - tail) / sp, total: st.sJ / sp, loss: '서 있으면 적이 봉우리를 올려다본다 — 먼저 들킨다', who: '홍범도', hurry: '꼼짝 마라 — 거의 다 들어왔다' };
      return { id: 'b23win', what: '앞머리가 북쪽 산길에 닿기까지 — 지금 F', left: Math.max(0, (st.sX - col.s) / sp), total: Math.max(1, (st.sX - st.sJ - st.tailB) / sp), loss: '앞머리가 산길로 빠진다 — 이긴 크기가 준다', who: '홍범도', hurry: '지금이다 — 깃발!' }; },
    threats() { if (st.ph !== 'hide') return null; const col = st.col, tail = col.s - st.tailB, tp = army.tailP(col), hp = army.headP(col);
      return tail < st.sJ ? [{ name: '적의 꼬리 — 장승', ic: '🪵', x: tp[0], z: tp[1], d: Math.max(0, st.sJ - tail), mini: '꼬리', near: tail > st.sJ - 30 }] : [{ name: '적의 앞머리 — 북쪽 산길', ic: '⛰', x: hp[0], z: hp[1], d: Math.max(0, st.sX - col.s), mini: '앞머리', near: true }]; },
    timeK() { if (st.ph !== 'hide') return 0; const tail = st.col.s - st.tailB; return clamp(1 - tail / st.sJ, 0, 1); },
    update(dt) {
      st.t += dt; const col = st.col;
      const tm = document.getElementById('time').firstChild, lab = st.ph === 'hide' ? '꼬리가 장승까지 ' : st.ph === 'rain' ? '빗속에 빠진다 ' : '이튿날 · 한낮 ';
      if (tm.textContent !== lab) tm.textContent = lab;
      /* 꾀는 조: 앞머리 앞 서른~마흔 걸음을 달린다 → 신호 뒤 북쪽 산길로 */
      const hs = col.s, kS0 = Math.min(col.p.L - 2, hs + (st.ph === 'hide' ? 34 : 60)), kS = st.ph === 'hide' ? (st.kSm = kS0) : (st.kSm = Math.max(st.kSm || 0, kS0)), [kx, kz] = col.p.at(kS);   /* 깃발 뒤엔 물러나는 적을 따라 내려가지 않는다 */
      P.kang.tx = kx; P.kang.tz = kz; if (st.t < 0.2) { P.kang.x = kx; P.kang.z = kz; }
      for (const r of st.trail) { const [x, z, a] = col.p.at(Math.max(0, kS - r.off)); r.u.x += (x + Math.cos(a) * r.lat - r.u.x) * Math.min(1, dt * 3); r.u.z += (z - Math.sin(a) * r.lat - r.u.z) * Math.min(1, dt * 3); r.u.ry = a; }
      st.onPad = dist(S.px, S.pz, FL.x, FL.z) < 2.8; pads.flag.m.visible = st.ph === 'hide';
      if (st.ph === 'hide') ch.hide(dt);
      if (st.ph === 'battle') ch.battle(dt);
      if (st.ph === 'rain') ch.rain(dt);
      if (st.ph === 'done') { st.endT += dt; if (st.endT > 4.5) ch.finish(); }
      ch.vbar();
    },
    /* 숨죽이기: 적이 봉우리를 올려다본다. 멈칫(lure 가 낮을수록 자주) · 흔적이 많으면 더 의심한다 */
    hide(dt) { const col = st.col, tail = col.s - st.tailB;
      st.haltT -= dt; if (st.haltT <= 0 && col.halt <= 0) { col.halt = 2.5 + (3 - lure) * 0.9; col.look = 1; st.haltT = 9 + lure * 5 + Math.random() * 4; if (lure <= 1) say('적이 멈칫한다 — 두리번거린다. 꼼짝 마라', 'halt' + Math.floor(st.t / 30), 2.6); }
      if (col.halt <= 0) col.look = 0;
      const wary = (1 + (S.band.trace > 30 ? 0.35 : 0) + (T.fireLeft ? T.fireLeft * 0.05 : 0) + (lure <= 1 ? 0.3 : 0)) * (col.halt > 0 ? 1.6 : 1);
      let best = 1e9, seen = false; const py = H(S.px, S.pz), ty = py + (S.crouch ? 0.4 : 1.6), R = 80;
      for (let i = 0; i < col.men.length; i += 4) { const m = col.men[i]; if (m.st !== 'walk') continue; const [x, z, , arc] = army.manPos(col, m); if (arc <= 0) continue; const d = dist(x, z, S.px, S.pz); if (d < best && d < R && c.losClear(x, H(x, z) + 1.6, z, S.px, ty, S.pz, 4)) { best = d; seen = true; } }
      S.detOn = true; if (seen) S.det += c.exposure() * 22 * wary * (1 - best / R) * dt; else S.det = Math.max(0, S.det - 5 * dt); S.det = clamp(S.det, 0, 100);
      S.detLabel = S.det >= 100 ? '! 들켰다' : S.det > 50 ? '? 적이 봉우리를 올려다본다 — 엎드려!' : S.crouch ? '숨죽이는 중' : '들킴 — 서 있으면 보인다';
      S.tension = clamp(0.35 + (tail > st.sJ - 40 ? 0.35 : 0), 0, 1);
      if (tail >= st.sJ && !st.windowSaid) { st.windowSaid = true; say('꼬리가 장승을 지났다 — 지금! F', null, 3); SFX.drum(0.5); if (!st.onPad) say('깃발 자리(붉은 고리)로!', null, 2.4); }
      if (S.det >= 100 && !st.spotted) { st.spotted = true; band('troop', -3, '들켜서 먼저 총을 맞았다'); cmd('홍범도', '들켰다! 지금 친다!', 2.6); SFX.volley(0.9); ch.fire(true); return; }
      if (col.s >= st.sX + 18) { st.lateSig = true; cmd('홍범도', '늦었다 — 앞머리가 산길로 빠진다! 쳐라!', 3); ch.fire(true); return; }
      if (st.t > LEN) ch.fire(true); },
    signal() { if (st.ph !== 'hide') return false; if (!st.onPad) { say('깃발 자리(붉은 고리)에서 올리자', null, 2); return true; } ch.fire(false); return true; },
    /* 신호 → 세 봉우리 */
    fire(auto) { if (st.ph !== 'hide') return; const col = st.col, tail = col.s - st.tailB; st.ph = 'battle'; st.battleT = 0; st.sigT = st.t; S.detOn = false; S.detLabel = ''; c.setCrouch(false);
      st.early = !st.lateSig && tail < st.sJ - 2; if (col.s >= st.sX) st.lateSig = true;
      /* 안에 든 사람: 장승과 북쪽 산길 사이 */
      const alive = col.men.filter((m) => m.st === 'walk'); let inn = 0; for (const m of alive) { const arc = col.s - m.back; if (arc >= st.sJ - 4 && arc <= st.sX + (stop === 'north' ? 30 : 0)) inn++; }
      st.inside = alive.length ? inn / alive.length : 0;
      st.win = clamp(st.inside * GK[grade] * (st.spotted ? 0.75 : 1) * (st.lateSig && stop !== 'north' ? 0.8 : 1), 0, 1);
      T.win = Math.round(st.win * 100) / 100; T.sigEarly = st.early ? 1 : 0; T.sigLate = st.lateSig ? 1 : 0; T.spotted = st.spotted ? 1 : 0;
      col.halt = 1e9; col.look = 1; band('ammo', -12, '세 봉우리가 한꺼번에 쏘았다');
      { const sp = Math.max(0.6, col.speed), wk = clamp((st.sX - col.s) / sp / Math.max(1, (st.sX - st.sJ - st.tailB) / sp), 0, 1);   /* 깃발 때: 이르면 꼬리가 돌아서고, 늦으면 앞머리가 빠진다 — 말로만 */
        if (st.spotted) c.clockEnd('b23win', false, { lost: '들켰다 — 꼬리가 다 들어오기 전에 총소리가 먼저 났다', road: '안에 든 적만 친다 — 비가 오면 빠진다' });
        else if (st.early) c.clockEnd('b23win', false, { lost: '깃발이 일렀다 — 꼬리가 장승 밖에서 돌아섰다', road: '안에 든 적만 친다 — 이긴 크기가 준다' });
        else if (st.lateSig) c.clockEnd('b23win', false, { lost: '깃발이 늦었다 — 앞머리가 북쪽 산길로 빠져나갔다', road: '막는 조가 앞머리를 막는다 — 이긴 크기가 준다' });
        else c.clockEnd('b23win', true, { k: wk, who: '홍범도', line: '딱 그때였다 — 골짜기가 닫혔다!', warm: '윤 교관 — 「잘 참았다. 엎드린 채 숨도 안 쉬더구나」' }); }
      if (!auto) { SFX.flag(); ch.raiseFlag(); }
      cmd('홍범도', st.early ? '쳐라! — 꼬리가 아직 밖이다!' : st.lateSig ? '쳐라! 앞머리를 막아라!' : '지금이다 — 쳐라!', 3);
      for (const u of st.units) { u.u.on = true; }
      c.later(0.2, () => SFX.volley(1.2)); c.later(0.9, () => SFX.volley(1)); c.later(1.6, () => SFX.bugle()); },
    raiseFlag() { const n = firstArt('bo_signal_flag'); let m = n ? c.putArt(n, FL.x + 1, FL.z + 1, 0, 1.2) : null;
      if (!m) { const g = new THREE.Group(), pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 4.2, 6), new THREE.MeshStandardMaterial({ color: 0x5a4028 })); pole.position.y = 2.1; g.add(pole); const cl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), new THREE.MeshStandardMaterial({ color: 0xd8402e, side: THREE.DoubleSide })); cl.position.set(0.82, 3.6, 0); g.add(cl); g.position.set(FL.x + 1, H(FL.x + 1, FL.z + 1), FL.z + 1); scene.add(g); m = g; }
      st.flag = m; },
    battle(dt) { const col = st.col; st.battleT += dt; const bt = st.battleT;
      /* 봉우리마다 총구 불빛 · 연기 */
      for (const u of st.units) if (Math.random() < dt * (u.k === big ? 2.4 : 1.6)) { const y = H(u.x, u.z) + 0.5; fx.flash(u.x + Math.sin(u.a) * 1.2, y, u.z + Math.cos(u.a) * 1.2, 1.2); if (Math.random() < 0.4) fx.puff(u.x, y + 0.3, u.z, { size: 1.2, life: 2, vy: 0.4, op: 0.45 }); }
      if (Math.random() < dt * 5) SFX.shot(0.5 + Math.random() * 0.4);
      /* 쓰러진다: 안에 든 사람이 많을수록 · 자리가 좋을수록 */
      const target = Math.round(84 * (0.12 + st.win * 0.42));
      if (st.fell < target && Math.random() < dt * 7) { const ms = col.men.filter((m) => m.st === 'walk'); const inside = ms.filter((m) => { const a = col.s - m.back; return a >= st.sJ - 6; }); const pool = inside.length ? inside : ms; const m = pool[Math.floor(Math.random() * pool.length)]; if (m) { army.fall(m); st.fell++; } }
      if (bt > 4.5 && !st.fled) { st.fled = true; for (const m of col.men) if (Math.random() < 0.85) army.flee(col, m); col.dir = -1; col.speed = 3.5; col.halt = 0; if (col.off) col.off.st = 'flee', col.off.arc = col.s - col.off.back; say('적이 무너져 물러간다!', null, 2.4); }
      if (bt > 3 && bt < 3.1) fx.shake = 0.5;
      if (bt > 9 && !st.rainOn) { st.rainOn = true; weather.set({ rain: 1, dark: 1, lightning: true, firstBolt: 5, rebase: true }); SFX.far(); cmd('홍범도', '비가 온다 — 이 비를 틈타 빠진다! 북쪽 산길 어귀로, 줄을 지어!', 4.4); }
      if (bt > 12) ch.toRain(); },
    /* 숨죽이는 동안 · 비탈에서 빠질 때: 골짜기 쪽 높은 데서 나와 길을 함께 내려다본다(봉우리 뒤는 숲이라 카메라가 나무에 묻힌다) */
    camAt() { const py = H(S.px, S.pz); if (st.ph === 'hide') { const rx = 184, rz = FL.z + (big === 'north' ? 22 : 18), mx = (S.px + rx) / 2, mz = (S.pz + rz) / 2, ox = mx - FL.x, oz = mz - FL.z, l = Math.hypot(ox, oz) || 1; return { pos: [mx + ox / l * 34, Math.max(py, H(mx, mz)) + 46, mz + oz / l * 34 + 18], look: [mx, (py + H(rx, rz)) / 2, mz], fov: 46 }; }
      if (st.ph === 'rain' && py - c.floorAt(S.px, S.pz) > 5) return { pos: [S.px + 12, py + 38, S.pz + 30], look: [S.px, py + 1, S.pz - 4], fov: 46 }; return null; },
    cine() { if (st.ph === 'battle' && st.battleT < 6) { const q = army.center(st.col) || [184, 250]; return { pos: [FL.x + (FL.x < 184 ? -10 : 10), H(FL.x, FL.z) + 9, FL.z + 8], look: [q[0], H(q[0], q[1]) + 1, q[1]], fov: 40 }; }
      if (st.ph === 'done') return { pos: [RET[0] + 14, H(RET[0], RET[1]) + 10, RET[1] + 24], look: [RET[0], H(RET[0], RET[1]) + 1, RET[1] - 8], fov: 44 }; return null; },
    /* 빗속에 빠지기: 줄을 이끌고 · 번개가 번쩍일 때는 엎드린다 */
    toRain() { if (st.ph !== 'battle') return; st.ph = 'rain'; st.rainT = 0; st.rw = 0; pad('ret', RET[0], RET[1], 0x8ad08a, 5); ppl.cloakAll(true);
      st.line = []; const n = 14; for (let i = 0; i < n; i++) { const u = st.units.find((q) => q.k === big && q.u.on && !q.used) || st.units[i]; if (u) { u.used = true; u.u.on = false; } st.line.push({ u: army.iaR.add({ x: S.px - 2 - i * 0.4, z: S.pz + 2 + i, ry: 0 }), gap: 2.4 + i * 2.1 }); }
      for (const u of st.units) if (!u.used) u.u.on = false;   /* 다른 봉우리는 제 길로 빠진다 */
      st.crumbs = [[S.px, S.pz]]; for (const k of ['hong', 'mak']) if (P[k]) { P[k].pose = 'stand'; P[k].quiet = true; }
      say('북쪽 산길 어귀(초록 고리)까지 — 번개가 깜박이면 C 로 엎드려라. 번쩍일 때 서 있으면 드러난다', null, 4.6); },
    warn() { if (st.ph !== 'rain') return; say('하늘이 깜박인다 — 엎드려!', null, 1.4); },
    bolt() { if (st.ph !== 'rain') return; st.bolts++; if (S.crouch) { st.boltOk++; } else { st.boltHit++; band('troop', -1, '번개 빛에 줄이 드러났다 — 남은 적이 쏘았다'); const q = army.center(st.col); if (q) { fx.flash(q[0], H(q[0], q[1]) + 1.6, q[1], 1.4); } SFX.shot(0.6); fx.shake = 0.4; } },
    rain(dt) { st.rainT += dt; S.tension = weather.warning ? 0.8 : 0.3;
      const last = st.crumbs[st.crumbs.length - 1]; if (dist(last[0], last[1], S.px, S.pz) > 1.2) { st.crumbs.push([S.px, S.pz]); if (st.crumbs.length > 400) st.crumbs.shift(); }
      /* 줄: 내가 지나간 자리를 따라 걷는다 */
      const cr = st.crumbs; for (const q of st.line) { let acc = 0, tx = cr[0][0], tz = cr[0][1]; for (let i = cr.length - 1; i > 0; i--) { const l = dist(cr[i][0], cr[i][1], cr[i - 1][0], cr[i - 1][1]); acc += l; if (acc >= q.gap) { tx = cr[i - 1][0]; tz = cr[i - 1][1]; break; } }
        const d = dist(q.u.x, q.u.z, tx, tz); if (d > 0.3) { const v = Math.min(d, (d > 6 ? 7 : 4.6) * dt); q.u.x += (tx - q.u.x) / d * v; q.u.z += (tz - q.u.z) / d * v; q.u.ry = Math.atan2(tx - q.u.x, tz - q.u.z); } q.u.pitch = S.crouch && weather.warning ? 0.9 : 0; }
      for (const [k, o] of [['hong', 3], ['mak', 5]]) { const p = P[k]; if (!p) continue; const [tx, tz] = cr[Math.max(0, cr.length - 1 - o)]; p.tx = tx + 0.8; p.tz = tz; p.speed = 4.8; p.pose = S.crouch && weather.warning ? 'prone' : 'stand'; }
      const way = RW[big]; while (st.rw < way.length - 1 && dist(S.px, S.pz, way[st.rw][0], way[st.rw][1]) < 8) st.rw++;
      if (dist(S.px, S.pz, RET[0], RET[1]) < 6) ch.arrive(true);
      else if (st.rainT > 200) ch.arrive(false); },
    arrive(ok) { if (st.ph !== 'rain') return; st.ph = 'done'; st.endT = 0; T.boltOk = st.boltOk; T.bolts = st.bolts; T.retOk = ok ? 1 : 0; weather.set({ lightning: false }); S.tension = 0;
      if (!ok) { band('troop', -2, '빗속에 길을 잃고 헤맸다'); cmd('홍범도', '여기다! — 겨우 모였군.', 3); } else cmd('홍범도', '모두 모였나. … 잘했다.', 3.4); SFX.good(); },
    vbar() { const el = document.getElementById('vbar'); if (!el) return; if (st.ph !== 'hide') { el.style.display = 'none'; return; } el.style.display = 'block'; const col = st.col, L = st.sX + 30, k = (s) => clamp(s / L, 0, 1) * 100, tail = col.s - st.tailB;
      el.querySelector('.span').style.left = k(tail) + '%'; el.querySelector('.span').style.width = Math.max(1, k(col.s) - k(tail)) + '%';
      el.querySelector('.jang').style.left = k(st.sJ) + '%'; el.querySelector('.exit').style.left = k(st.sX) + '%';
      const open = tail >= st.sJ && col.s < st.sX; el.className = 'gauge ' + (open ? 'open' : tail >= st.sJ - 25 ? 'near' : '');
      el.querySelector('.lt').textContent = open ? (st.onPad ? '지금 — F 깃발!' : '지금! — 깃발 자리로') : tail < st.sJ ? `꼬리가 장승까지 ${Math.round(st.sJ - tail)}m — 숨죽인다` : '앞머리가 산길에 닿는다!'; },
    tasks() { const L = [], ph = st.ph, tail = st.col ? st.col.s - st.tailB : 0;
      if (T.late) L.push({ id: 'pad', req: true, t: '깃발 자리로 뛰어 오르기', how: `${FL.name} 앞 붉은 고리 — 적이 장승에 닿기 전에`, done: () => st.reached || (st.reached = st.onPad) || ph !== 'hide', at: () => (ph === 'hide' ? [FL.x, FL.z] : null), tag: `🚩 ${FL.name} 깃발 자리` });
      L.push({ id: 'hush', req: true, t: '엎드려 숨죽이고 꼬리 기다리기', how: () => (S.crouch ? '좋다 — 그대로. 아래 눈금에서 꼬리가 장승을 넘으면 <kbd>F</kbd>' : '<kbd>C</kbd> 엎드리기 — 서 있으면 적이 봉우리를 올려다본다'), done: () => ph !== 'hide' || tail >= st.sJ, at: () => (ph === 'hide' ? [FL.x, FL.z] : null), tag: () => (S.crouch ? `🪵 꼬리가 장승까지 ${Math.max(0, Math.round(st.sJ - tail))}m` : '🙇 C 엎드리기'), wait: false });
      L.push({ id: 'sig', req: true, t: '깃발 올리기', how: '붉은 고리에서 <kbd>F</kbd> — 세 봉우리가 한꺼번에 친다', done: () => ph !== 'hide', at: () => (ph === 'hide' && tail >= st.sJ ? [FL.x, FL.z] : null), tag: '🚩 F — 깃발!', wait: ph === 'hide' && tail < st.sJ });
      L.push({ id: 'rain', req: true, t: '빗속에 줄 이끌고 빠지기', how: '북쪽 산길 어귀(초록 고리)까지 — 하늘이 깜박이면 <kbd>C</kbd>', done: () => ph === 'done', at: () => (ph === 'rain' ? RW[big][st.rw || 0] : null), tag: () => (st.rw < RW[big].length - 1 ? '↓ 골 바닥 길로' : '⛰ 북쪽 산길 어귀'), wait: ph !== 'rain' });
      L.push({ id: 'bolt', req: false, t: '번개 칠 때 엎드리기', n: () => [st.boltOk, Math.max(3, st.bolts)], how: '하늘이 희미하게 깜박이면 곧 번쩍인다 — 그 사이 <kbd>C</kbd>', done: () => st.boltOk >= 3, gone: () => ph === 'done' && st.boltOk < 3, at: () => (ph === 'rain' ? RW[big][st.rw || 0] : null), tag: '⚡ 깜박이면 C' });
      return L; },
    tags(put) { if (st.ph === 'hide') { put(JANG[0], H(JANG[0], JANG[1]) + 4.2, JANG[1], '🪵 장승<small>꼬리가 여기를 지나면</small>', (st.col.s - st.tailB) >= st.sJ ? 'good' : ''); const [ex, ez] = st.col.p.at(st.sX); put(ex, H(ex, ez) + 4, ez, '북쪽 산길<small>앞머리가 닿기 전에</small>', 'hot'); }
      if (st.ph === 'rain') put(RET[0], H(RET[0], RET[1]) + 3.4, RET[1], '북쪽 산길 어귀<small>여기 모인다</small>', 'good'); },
    mini(g, k, X, Z) { g.fillStyle = '#e0402a'; g.fillRect(X(FL.x) - 4, Z(FL.z) - 4, 8, 8); g.fillStyle = '#d8a94a'; g.beginPath(); g.arc(X(JANG[0]), Z(JANG[1]), 4, 0, 6.28); g.fill(); g.fillStyle = '#3fb46a'; g.beginPath(); g.arc(X(RET[0]), Z(RET[1]), 5, 0, 6.28); g.fill(); },
    finish() { if (st.done) return; st.done = true; const w = st.win;
      const head = w >= 0.8 ? '골짜기가 이겼다' : w >= 0.5 ? '이겼다' : st.spotted ? '들켜서 일찍 쳤다' : '절반만 골짜기에 들었다';
      c.endChapter({ b0: st.b0, t0: st.t0, head,
        marks: [{ t: `이긴 크기 ${Math.round(w * 100)}%`, ok: w >= 0.8 }, { t: st.spotted ? '숨죽이다 들킴' : '들키지 않았다', ok: !st.spotted }, { t: st.early ? '깃발이 일렀다' : st.lateSig ? '깃발이 늦었다' : '깃발 때가 맞았다', ok: !st.early && !st.lateSig }, { t: `번개 ${st.boltOk}/${st.bolts} 엎드림`, ok: st.boltHit === 0 }, { t: `부대 ${Math.round(S.band.troop)}`, ok: S.band.troop >= 70 }],
        lines: [`깃발을 올렸을 때 적의 ${Math.round(st.inside * 100)}%가 장승과 북쪽 산길 사이에 있었다${st.early ? ' — 꼬리가 아직 밖이어서 빠져나갔다' : st.lateSig ? ' — 앞머리가 산길에 닿았다' + (stop === 'north' ? '(북봉의 막는 조가 막았다)' : '') : ''}`,
          `자리 ${grade} — 큰 조 ${LOOKS[big].name} · 막는 조 ${LOOKS[stop].name}`,
          st.spotted ? '숨죽이다 들켜, 기다리지 못하고 먼저 쳤다' : '끝까지 숨죽였다',
          `비가 쏟아졌다 — 번개 ${st.bolts}번 가운데 ${st.boltOk}번 엎드렸다${st.boltHit ? ` (서 있다가 ${st.boltHit}번 드러났다)` : ''}`],
        pass: [`이긴 크기 ${Math.round(w * 100)}% → 부대 사기`, `👣 흔적 ${Math.round(S.band.trace)} → 5막에서 값을 치른다`],
        hist: '역사 한 줄: 홍범도를 중심으로 한 여러 독립군 부대는 봉오동에서 일본군을 물리쳤다(교과서).<br><small>장승 · 세 봉우리 · 깃발 때 · 소나기와 번개는 놀이로 꾸민 것이다. 싸움 날의 비 이야기는 교과서에서 찾지 못했다.</small>', delay: 0.4 }); },
    dispose() { const el = document.getElementById('vbar'); if (el) el.style.display = 'none'; weather.onWarn = null; weather.onBolt = null; } };
  return ch;
}
