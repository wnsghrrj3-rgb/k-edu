/* 2막 1장 「꾀어내기」 (1920년 여름 · 두만강 가 나루) — 설계 「큰판셋 v1」 B-6 1장
   「작은 부대가 강가에서 치고 빠진다. 적이 화가 나서 쫓아오게 만든다. 선택: 얼마나 깊이 들어가 얼마나 빨리 빠질까.
    장면: 달아나되 너무 빨리 달아나면 적이 안 따라온다.」
   차례: 강가 둔덕에서 나루의 적 살피기 → 강 포수와 「얼마나 깊이」 고르기(카드 셋) → 고른 자리까지 엎드려 다가가기 → F(치기)
        → 꾀어 오기: 일부러 보이며 하촌 어귀까지. 사이(나와 적 앞머리 사이)가 너무 가까우면 총을 맞고, 너무 멀면 적의 노여움이 식어 멈췄다가 돌아간다.
   이 장의 거꾸로 된 맛: 들키지 않던 척후가 이번엔 「보여야」 한다(엎드리면 적이 나를 잃는다).
   넘기는 값: S.tags.lure(0~3) · anger · 부대·탄약. 숫자(노여움 · 빠르기 · 사이)는 놀이로 꾸민 것. */
import { clamp, dist, lerp } from '../scene/kit.js';

export const LPATH = [[177, 648], [177, 640], [178, 604], [182, 560], [178, 520], [172, 494], [168, 464], [176, 440]];
export const LOOK = [198, 566], MARK = [178, 514], KANG0 = [190, 556];
export const SPOTS = [
  { id: 'A', name: '밭둑', ic: '🌾', x: 186, z: 562, anger: 42, fall: 2, hit: 0, s: '적 앞머리에서 서른 걸음 북쪽 · 하촌 어귀까지 가깝다', gain: '안전하게 치고 빠진다', loss: '적이 덜 화난다 — 따라오다 멈추기 쉽다' },
  { id: 'B', name: '마을 담', ic: '🧱', x: 203, z: 577, anger: 66, fall: 4, hit: 2, s: '빈 강가 마을 동쪽 담 뒤 · 앞머리에서 스무 걸음', gain: '적이 화가 나서 잘 따라온다', loss: '맞받아 쏘는 총에 부대 −2 · 처음엔 너무 가깝다' },
  { id: 'C', name: '버드나무 둔덕', ic: '🌳', x: 194, z: 585, anger: 92, fall: 7, hit: 4, s: '앞머리 코앞 버드나무 아래 · 가장 깊다', gain: '적이 크게 화나 끝까지 쫓아온다', loss: '부대 −4 · 치자마자 총알 속을 빠져나와야 한다' }];
const GAP_NEAR = 18, GAP_FAR = 56, LEN = 420;

export default function b21(c) {
  const { S, say, cmd, band, pad, pads, put, ppl, army, fx, choose, SFX, H } = c;
  const st = { ph: 'scout', t: 0, seen: false, spot: null, col: null, anger: 0, angerMin: 100, dead: 0, gapT: 0, farT: 0, turned: false, spotted: false, hitT: 0, hits: 0, shots: 0, units: [], minTroop: 100, lureT: 0, reach: null, cineT: 0, endT: 0, b0: null, t0: null };
  const P = {};
  const ch = {
    id: 'b21', title: '꾀어내기', when: '1920년 여름 · 한낮', place: '두만강 가 나루', len: LEN, region: [120, 430, 260, 680], miniR: [100, 420, 280, 700], zones: ['river', 'naru', 'gang', 'mok', 'ha'], yaw: Math.PI, sameDay: true, sameLine: '🌆 같은 날 — 그날 밤으로 이어진다',
    goal: '나루의 적을 치고, 일부러 보이며 하촌 어귀까지 꾀어 온다', idle: '적을 살핀다',
    get st() { return st; },
    start() {
      st.b0 = { ...S.band }; st.t0 = { ...S.tags };
      S.px = 188; S.pz = 548; S.pdir2 = Math.PI;
      c.setLight({ sun: [0xfff4dc, 2.7], hemi: [0xeaf4ff, 1.35, 0x6a7a4a], fog: [0xd4e2ea, 160, 640], sky: [0x4f94e0, 0xe2eef6, 0xfff4d0, [-0.3, 0.8, 0.3], 0.3], clouds: [0xffffff, 0.95], exp: 1.08 });
      ch.sunOff = [-40, 90, 30];
      /* 적: 강을 건너 빈 강가 마을을 뒤지는 중대(멈춰 있음) */
      st.col = army.column({ n: 72, p: c.path(LPATH), files: 4, gap: 3.0, speed: 0, s0: 53, name: '추격대', seed: 5 }); st.col.halt = 1e9; st.col.look = 1;
      ch.colTarget();
      /* 꾀는 조: 강 포수 · 막둥이 · 덕보 + 여섯 */
      P.kang = ppl.cast('kang', KANG0[0], KANG0[1], Math.PI); P.kang.look = 'me';
      P.mak = ppl.cast('mak', KANG0[0] - 3, KANG0[1] - 2.5, Math.PI); P.dok = ppl.cast('dok', KANG0[0] + 3, KANG0[1] - 2, Math.PI);
      for (let i = 0; i < 6; i++) { const x = KANG0[0] - 6 + i * 2.4, z = KANG0[1] - 5 - (i % 2) * 1.6, g = army.iaS[i % 3]; st.units.push({ u: g.add({ x, z, ry: Math.PI }), x, z, off: [-5 + i * 2, 3 + (i % 3) * 2], g: i % 3 }); }
      pad('look', LOOK[0], LOOK[1], 0xffcf4d, 2.2); pad('mark', MARK[0], MARK[1], 0x8ad08a, 5.5);
      c.later(3.8, () => say('나루에 적이 건너왔다 — 둔덕(노란 고리)에 올라 Space 꾹, 몇이나 되는지 살피자', null, 4.6));
    },
    colTarget() { const col = st.col; c.addTarget({ id: 'col', get x() { const p = army.center(col); return p ? p[0] : -999; }, get y() { const p = army.center(col); return p ? H(p[0], p[1]) + 1.5 : -999; }, get z() { const p = army.center(col); return p ? p[1] : -999; }, range: 300, need: 0.6, labelY: 2.8, off: () => col.gone || !army.center(col),
      ok: (eye) => { const p = army.center(col); return p && c.losClear(eye.x, eye.y, eye.z, p[0], H(p[0], p[1]) + 1.6, p[1], 3); },
      label: () => `일본군 약 ${army.alive(col)}명<small>${st.ph === 'lure' ? '쫓아온다' : '빈 마을을 뒤진다 · 말 탄 장교 하나'}</small>`, line: () => `⚔ 일본군 약 ${army.alive(col)}명 — 나루에서 쉬며 빈 마을을 뒤진다`,
      onSeen: () => { if (st.seen) return; st.seen = true; col.seen = true; say('일흔 남짓 — 강 포수에게 가서 어디까지 들어갈지 정하자', null, 3.6); } }); },
    /* 채우기 3: 먼지를 일으키며 따라오는 본대 — 「본대까지 N걸음」 */
    threats() { if (st.ph !== 'lure' || !st.col) return null; const hp = army.headP(st.col); return [{ name: '본대', ic: '🌫', x: hp[0], z: hp[1], d: dist(S.px, S.pz, hp[0], hp[1]), sub: st.turned ? '돌아선다 — 다시 보여 주자' : st.anger < 25 ? '노여움이 식는다' : '먼지를 일으키며 따라온다', near: dist(S.px, S.pz, hp[0], hp[1]) < 26, mini: '본대' }]; },
    dustStep(dt) { if (st.ph !== 'lure' || !st.col || st.col.speed <= 0) return; st.dustT = (st.dustT || 0) - dt; if (st.dustT > 0) return; st.dustT = 0.3; const col = st.col, p = army.headP(col), b = col.p.at(Math.max(0, col.s - 14));
      for (const q of [p, b]) fx.puff(q[0] + (Math.random() - 0.5) * 4, H(q[0], q[1]) + 0.6, q[1] + (Math.random() - 0.5) * 4, { size: 3.2, life: 2.4, vy: 0.7, grow: 1.8, col: 0xd2bf94, op: 0.38 }); },
    timeK() { return st.ph === 'lure' ? clamp(st.anger / 100, 0, 1) : clamp(1 - st.t / LEN, 0, 1); },
    update(dt) {
      st.t += dt; ch.dustStep(dt); const tm = document.getElementById('time').firstChild, lab = st.ph === 'lure' ? '적의 노여움 ' : '1920년 여름 · 한낮 ';
      if (tm.textContent !== lab) tm.textContent = lab;
      if (st.ph === 'sneak') ch.sneak(dt);
      if (st.ph === 'lure') ch.lure(dt);
      if (st.ph === 'done') { st.endT += dt; if (st.endT > 5.5) ch.finish(); }
      /* 꾀는 조가 나를 따라 움직인다(치기 전엔 둔덕 뒤에 머문다) */
      const follow = st.ph === 'lure' || st.ph === 'done', sp = st.ph === 'lure' ? 7.2 : 4.4;
      for (const p of st.units) { const tx = follow ? S.px + p.off[0] : p.x, tz = follow ? S.pz + p.off[1] + 2 : p.z, d = dist(p.u.x, p.u.z, tx, tz); if (d > 0.8) { const v = Math.min(d, sp * dt); p.u.x += (tx - p.u.x) / d * v; p.u.z += (tz - p.u.z) / d * v; p.u.ry = Math.atan2(tx - p.u.x, tz - p.u.z); } else if (st.ph === 'lure' && st.col) { const hp = army.headP(st.col); p.u.ry = Math.atan2(hp[0] - p.u.x, hp[1] - p.u.z); } }
      for (const [k, o] of [['kang', [-3, 3]], ['mak', [3, 4]], ['dok', [0, 5.5]]]) { const q = P[k]; if (!q) continue; if (follow) { q.tx = S.px + o[0]; q.tz = S.pz + o[1]; q.speed = sp; q.look = null; } else if (st.ph === 'sneak' && st.spot) { q.tx = st.spot.x + o[0] * 0.8; q.tz = st.spot.z - 5 + o[1] * 0.3; q.speed = 2; q.pose = dist(q.x, q.z, q.tx, q.tz) < 1 ? 'prone' : 'stand'; } }
      pads.look.m.visible = st.ph === 'scout' && !st.seen; pads.mark.m.visible = st.ph === 'lure';
      if (pads.spot) pads.spot.m.visible = st.ph === 'sneak';
      if (st.ph === 'scout' && st.seen && dist(S.px, S.pz, P.kang.x, P.kang.z) < 3.4 && !c.choosing() && !st.asked) ch.ask();
      if ((st.ph === 'scout' || st.ph === 'sneak') && st.t > 150 && !c.choosing()) { c.closeChoice(); if (!st.spot) { st.spot = SPOTS[0]; S.tags.lureSpot = 'A'; } st.kangDid = true; cmd('강 포수', '시간이 없다 — 우리가 먼저 친다! 너는 보이며 뛰어라!', 3.4); ch.strike(false); }
      if (st.asked && st.ph === 'scout' && !c.choosing() && dist(S.px, S.pz, P.kang.x, P.kang.z) > 6) st.asked = false;
    },
    ask() { st.asked = true; ppl.talk(P.kang, '얼마나 깊이 들어갈까? 깊을수록 적이 화를 내지만, 우리도 맞는다.', 4);
      choose('강 포수 — 「어디서 치고 빠질까?」', SPOTS.map((s) => ({ ic: s.ic, t: s.name, s: s.s, gain: s.gain, loss: s.loss, fn: () => ch.pickSpot(s) })), '고르기 전에 얻는 것과 잃는 것을 보자'); },
    pickSpot(s) { st.spot = s; st.ph = 'sneak'; S.tags.lureSpot = s.id; pad('spot', s.x, s.z, 0xe0402a, 2.4); S.detOn = true; S.det = 0;
      say(`${s.name} — 엎드려(C) 다가가자. 들키면 먼저 맞는다`, null, 3.6); ppl.talk(P.kang, s.id === 'C' ? '깊이 가는구먼. 뛸 때 뒤돌아보지 마라.' : s.id === 'A' ? '가볍게 치고, 꾸준히 보여 줘야 한다.' : '좋아. 담 뒤에서 한 번, 그리고 뛴다.', 3.4); },
    /* 다가가기: 적의 눈(줄의 세 사람에 한 명꼴)에서 내 몸까지 */
    sneak(dt) { const col = st.col; let best = 1e9, seen = false; const R = 36, py = H(S.px, S.pz), ty = py + (S.crouch ? 0.35 : 1.5);
      for (let i = 0; i < col.men.length; i += 3) { const m = col.men[i]; if (m.st !== 'walk') continue; const [x, z, , arc] = army.manPos(col, m); if (arc <= 0) continue; const d = dist(x, z, S.px, S.pz); if (d < best && d < R && c.losClear(x, H(x, z) + 1.6, z, S.px, ty, S.pz, 3)) { best = d; seen = true; } }
      if (seen) S.det += c.exposure() * 34 * (1 - best / R) * dt; else S.det = Math.max(0, S.det - 6 * dt); S.det = clamp(S.det, 0, 100);
      S.tension = clamp(0.2 + S.det / 140, 0, 1);
      if (S.det >= 100 && !st.spotted) { st.spotted = true; band('troop', -4, '먼저 들켜 맞았다'); say('들켰다! 적이 먼저 쏜다 — 그대로 치고 빠지자!', null, 3.6); SFX.volley(0.8); ch.strike(true); } },
    signal() { if (st.ph === 'sneak' && st.spot && dist(S.px, S.pz, st.spot.x, st.spot.z) < 3) { ch.strike(false); return true; }
      if (st.ph === 'lure') { const hp = army.headP(st.col), d = dist(S.px, S.pz, hp[0], hp[1]); if (d > 70) { say('너무 멀다 — 일흔 걸음 안에서 쏘자', null, 2); return true; } if (S.band.ammo < 3) { say('탄약이 없다', null, 2); return true; } st.shots++; band('ammo', -3, '다시 쏘아 꾀기'); st.anger = clamp(st.anger + 38, 0, 100); ch.volley(1); SFX.volley(0.7); if (st.turned) { st.turned = false; st.col.dir = 1; say('다시 화가 났다 — 쫓아온다!', null, 2.4); } else say('한 번 더 쏘았다 — 노여움이 오른다', null, 2); return true; }
      if (st.ph === 'sneak') { say('고른 자리(붉은 고리)에 가서 쏘자', null, 2); return true; }
      return false; },
    volley(n) { const col = st.col; let k = 0; for (const m of col.men) { if (k >= n) break; if (m.st !== 'walk') continue; const [, , , arc] = army.manPos(col, m); if (arc <= 0) continue; army.fall(m); k++; st.dead++; }
      for (const p of st.units) { const y = H(p.u.x, p.u.z) + 1.3; fx.flash(p.u.x + Math.sin(p.u.ry) * 0.9, y, p.u.z + Math.cos(p.u.ry) * 0.9, 1.2); fx.puff(p.u.x, y + 0.2, p.u.z, { size: 1, life: 1.6, vy: 0.5, op: 0.5 }); } },
    strike(spotted) { const s = st.spot; st.ph = 'lure'; st.lureT = 0; S.detOn = false; S.det = 0; c.setCrouch(false); S.tension = 0.5;
      st.anger = spotted ? Math.max(70, s.anger) : s.anger; if (!spotted && s.hit) band('troop', -s.hit, '맞받아 쏘는 총');
      band('ammo', -6, '치기'); ch.volley(s.fall); SFX.volley(1.1); c.later(0.4, () => SFX.volley(0.6)); c.later(0.9, () => SFX.whistle());
      const col = st.col; col.halt = 0; col.look = 0; col.dir = 1; col.speed = 2.6; st.cineT = 2.6;
      for (const k of ['kang', 'mak', 'dok']) if (P[k]) P[k].pose = 'stand';
      cmd('강 포수', '뛰어라! 그러나 너무 멀리는 말고!', 3.2); S.yawT = -Math.PI / 2;
      c.later(2.6, () => say('적이 쫓아온다 — 하촌 어귀(초록 고리)까지. 아래 눈금의 초록 칸에 두자', null, 4.2)); },
    /* 꾀어 오기 */
    lure(dt) { const col = st.col; st.lureT += dt; if (st.cineT > 0) st.cineT -= dt;
      const hp = army.headP(col), gap = hp[1] - S.pz, d = dist(S.px, S.pz, hp[0], hp[1]), py = H(S.px, S.pz);
      const seen = !S.crouch && d < 110 && c.losClear(hp[0], H(hp[0], hp[1]) + 1.7, hp[1], S.px, py + 1.4, S.pz, 4);
      st.seenNow = seen; st.gap = gap;
      if (st.turned) { st.anger = 0; }
      else if (!seen) { st.anger -= 7 * dt; st.lost = (st.lost || 0) + dt; }
      else { st.lost = 0; if (gap > GAP_FAR) { st.farT += dt; st.anger -= (gap > GAP_FAR + 25 ? 12 : 6) * dt; } else if (gap < GAP_NEAR) { st.anger += 4 * dt; st.farT = 0; } else { st.anger += 1.2 * dt; st.farT = 0; } }
      st.anger = clamp(st.anger, 0, 100); st.angerMin = Math.min(st.angerMin, st.anger);
      /* 앞머리 빠르기: 노여움이 클수록 빠르다(걷는 나보다는 느리다 — 멈춰 서서 기다려 줘야 따라온다) */
      if (!st.turned) { col.speed = st.anger > 0 ? 2.1 + st.anger / 100 * 1.6 : 0; if (st.anger <= 0) { col.halt = Math.max(col.halt, 0.1); st.zeroT = (st.zeroT || 0) + dt; if (st.zeroT > 4) { st.turned = true; col.dir = -1; col.speed = 1.6; col.halt = 0; say('적이 돌아선다 — 다시 보여 줘야 한다! 가까이 가서 F', null, 3.8); SFX.bad(); } } else st.zeroT = 0; }
      /* 너무 가깝다: 적이 쏜다 */
      if (gap < GAP_NEAR && seen) { st.hitT -= dt; if (Math.random() < dt * 6) { const m = col.men[Math.floor(Math.random() * 8)]; if (m && m.st === 'walk') { const [x, z] = army.manPos(col, m); fx.flash(x, H(x, z) + 1.5, z, 0.9); SFX.shot(0.45); } } if (st.hitT <= 0) { st.hitT = 2.4; st.hits++; band('troop', -1, '너무 가까이 붙었다 — 맞은 동지를 부축했다'); fx.shake = 0.6; } }
      if (gap < 6 && !st.caughtT) { st.caught = (st.caught || 0) + 1; st.caughtT = 5; band('troop', -3, '적에게 따라잡힐 뻔했다'); col.halt = Math.max(col.halt, 4); if (st.caught >= 2) { st.caughtEnd = true; cmd('강 포수', '붙잡히겠다! — 끌고 빠진다!', 3); ch.arrive(false); return; } say('따라잡힐 뻔했다! — 걸어서 사이를 벌리자', null, 2.4); }
      if (st.caughtT) st.caughtT = Math.max(0, st.caughtT - dt);
      st.minTroop = Math.min(st.minTroop, S.band.troop);
      S.tension = gap < GAP_NEAR ? 0.9 : gap > GAP_FAR ? 0.35 : 0.55;
      if (st.lost > 2.5 && !st.turned) say('엎드리거나 숨으면 적이 나를 잃는다 — 이번엔 보여야 한다', 'lostHint', 3.4);
      if (gap > GAP_FAR + 10 && !st.turned) say('너무 멀다 — 적이 멈칫한다. 서서 기다려 주자', 'farHint', 3);
      if (gap < GAP_NEAR) say('너무 가깝다 — 총에 맞는다! 걸어서 사이를 벌리자', 'nearHint', 3);
      ch.gauge(gap);
      /* 다 왔다 */
      if (dist(S.px, S.pz, MARK[0], MARK[1]) < 6.5 && st.lureT > 8) { if (!st.turned && st.anger > 0 && gap < 110) ch.arrive(true); else if (st.lureT > 30) ch.arrive(false); else say('적이 따라오지 않는다 — 돌아가 다시 꾀자', 'noFollow', 3); }
      if (st.turned) { st.turnT = (st.turnT || 0) + dt; if (st.turnT > 25) { st.backEnd = true; ch.arrive(false); return; } } else st.turnT = 0;
      if (st.lureT > LEN) ch.arrive(false); },
    gauge(gap) { const el = document.getElementById('lure'); if (!el) return; el.style.display = 'block'; const k = clamp(gap / 90, 0, 1); el.querySelector('.mk').style.left = k * 100 + '%'; el.querySelector('.fire').style.width = st.anger + '%'; el.className = 'gauge ' + (st.turned ? 'turned' : gap < GAP_NEAR ? 'near' : gap > GAP_FAR ? 'far' : 'ok');
      el.querySelector('.lt').textContent = st.turned ? '적이 돌아섰다 — 가까이 가서 F' : !st.seenNow ? '적이 나를 못 본다 — 일어서서 보여 주자' : gap < GAP_NEAR ? '너무 가깝다 — 총을 맞는다' : gap > GAP_FAR ? '너무 멀다 — 노여움이 식는다' : '딱 좋다 — 이대로 꾀어 간다'; },
    arrive(ok) { if (st.ph !== 'lure') return; st.ph = 'done'; st.endT = 0; st.reach = ok; const col = st.col; document.getElementById('lure').style.display = 'none';
      const a = ok ? st.anger : 0; S.tags.lure = !ok ? 0 : a >= 60 ? 3 : a >= 30 ? 2 : 1; S.tags.anger = Math.round(a);
      col.halt = 1e9; col.look = 1; S.tension = 0;
      if (ok) { cmd('강 포수', S.tags.lure >= 2 ? '물었다! 놈들이 하촌에 머문다 — 내일은 골짜기 안까지 올 게다' : '머뭇거리며 왔다. 내일은 조심해서 들어올 게다', 4); SFX.good(); } else { cmd('강 포수', '끝내 안 따라왔다… 내일은 저들이 제 발로, 조심스레 올 게다', 4); SFX.bad(); }
      st.cineT = 5; },
    cine() { if (st.ph === 'lure' && st.cineT > 0) { const s = st.spot || SPOTS[1]; return { pos: [s.x + 26, H(s.x, s.z) + 9, s.z - 14], look: [s.x - 8, H(s.x, s.z) + 1, s.z + 10], fov: 44 }; }
      if (st.ph === 'done') { const hp = army.headP(st.col); return { pos: [MARK[0] + 18, H(MARK[0], MARK[1]) + 14, MARK[1] - 22], look: [hp[0], H(hp[0], hp[1]) + 1, hp[1]], fov: 42 }; } return null; },
    job() { const at = (k) => pads[k] && pads[k].m.visible && dist(S.px, S.pz, pads[k].x, pads[k].z) < pads[k].r; if (st.ph === 'scout' && st.seen && dist(S.px, S.pz, P.kang.x, P.kang.z) < 3.4 && !c.choosing()) return { key: 'ask', need: 0.6, label: '강 포수와 의논', fn: () => ch.ask() }; return null; },
    tasks() { const L = [], ph = st.ph;
      L.push({ id: 'look', req: true, t: '둔덕에서 나루의 적 살피기', how: '노란 고리에 올라 <kbd>Space</kbd> 꾹 — 남쪽 나루의 적 무리를 가운데에', done: () => st.seen, at: () => (ph === 'scout' && !st.seen ? LOOK : null), tag: '🔭 둔덕 — 살피기' });
      L.push({ id: 'ask', req: true, t: '강 포수와 「얼마나 깊이」 정하기', how: '강 포수 곁에 가면 카드 셋 — 깊을수록 적이 화를 내지만 우리도 맞는다', done: () => !!st.spot, at: () => (ph === 'scout' && st.seen ? [P.kang.x, P.kang.z] : null), tag: '🧔 강 포수', wait: !st.seen });
      L.push({ id: 'sneak', req: true, t: '고른 자리까지 엎드려 다가가 F', how: () => (st.spot && dist(S.px, S.pz, st.spot.x, st.spot.z) < 3 ? '<b>지금</b> <kbd>F</kbd> — 치고 일어나 뛴다' : '<kbd>C</kbd> 엎드려 붉은 고리까지 — 들키면 먼저 맞는다'), done: () => ph === 'lure' || ph === 'done', at: () => (ph === 'sneak' && st.spot ? [st.spot.x, st.spot.z] : null), tag: () => (st.spot ? `🚩 ${st.spot.name}` : ''), wait: ph === 'scout' });
      L.push({ id: 'lure', req: true, t: '하촌 어귀까지 꾀어 오기', how: () => (st.turned ? '적이 돌아섰다 — 일흔 걸음 안으로 가서 <kbd>F</kbd>' : '아래 눈금을 <b>초록 칸</b>에 — 걸으면 멀어지고, 서면 가까워진다. 엎드리면 적이 나를 잃는다'), done: () => ph === 'done', at: () => (ph === 'lure' ? (st.turned ? (() => { const hp = army.headP(st.col); return [hp[0], hp[1] - 30]; })() : MARK) : null), tag: () => (st.turned ? '⚔ 다시 보여 주기' : '🪨 하촌 어귀'), wait: ph !== 'lure' });
      return L; },
    tags(put) { const col = st.col; if (!col) return;
      if ((st.ph === 'scout' && st.seen) || st.ph === 'sneak') for (const s of SPOTS) if (!st.spot || st.spot === s) put(s.x, H(s.x, s.z) + 2.6, s.z, `${s.ic} ${s.name}${st.spot ? '' : `<small>노여움 ${s.anger}</small>`}`, st.spot === s ? 'hot' : '');
      if (st.ph === 'lure') { const hp = army.headP(col); put(hp[0], H(hp[0], hp[1]) + 3, hp[1], `앞머리 · ${Math.max(0, Math.round(st.gap || 0))}m`, (st.gap || 0) < GAP_NEAR ? 'hot' : ''); put(MARK[0], H(MARK[0], MARK[1]) + 3.4, MARK[1], '하촌 어귀<small>여기까지 꾀어 온다</small>', 'good'); } },
    mini(g, k, X, Z) { g.fillStyle = '#3fb46a'; g.beginPath(); g.arc(X(MARK[0]), Z(MARK[1]), 5, 0, 6.28); g.fill(); if (st.spot) { g.fillStyle = '#e0402a'; g.fillRect(X(st.spot.x) - 3, Z(st.spot.z) - 3, 6, 6); } },
    finish() { if (st.done) return; st.done = true; const L = S.tags.lure || 0, s = st.spot || SPOTS[0];
      c.endChapter({ b0: st.b0, t0: st.t0, head: ['적이 따라오지 않았다', '머뭇거리며 따라왔다', '미끼를 물었다', '미끼를 꽉 물었다'][L],
        marks: [{ t: `깊이 — ${s.name}`, ok: true }, { t: st.kangDid ? '강 포수가 대신 쳤다' : st.spotted ? '다가가다 들킴' : '들키지 않고 쳤다', ok: !st.spotted && !st.kangDid }, { t: `노여움 ${S.tags.anger || 0}`, ok: (S.tags.anger || 0) >= 30 }, { t: `너무 붙음 ${st.hits}번`, ok: st.hits <= 2 }, { t: `부대 ${Math.round(S.band.troop)}`, ok: S.band.troop >= 85 }],
        lines: [`${s.name}에서 쳤다 — 적 ${st.dead}명이 쓰러졌다${st.spotted ? ' (다가가다 들켜 먼저 맞았다)' : ''}`,
          st.caughtEnd ? '적에게 두 번이나 따라잡힐 뻔해, 동지들이 너를 끌고 빠졌다 — 적은 거기서 멈췄다' : st.backEnd ? '적이 돌아서 강가로 내려갔다 — 다시 꾀지 못했다' : st.reach ? `하촌 어귀까지 꾀어 왔다. 적의 노여움 ${S.tags.anger} — ${L >= 2 ? '내일은 골짜기 깊이 서슴없이 들어올 것이다' : '내일은 조심스레, 자주 멈추며 들어올 것이다'}` : '적이 끝내 따라오지 않았다 — 내일은 저들이 제 발로, 조심스레 들어온다(3장에서 자주 멈칫한다)',
          st.hits ? `너무 가까이 붙어 ${st.hits}번 총을 맞았다 — 다친 동지를 부축해 왔다` : '사이를 잘 지켰다 — 맞은 사람이 없다', st.shots ? `돌아서는 적을 ${st.shots}번 다시 쏘아 꾀었다(탄약 −${st.shots * 3})` : ''].filter(Boolean),
        pass: [`꾀기 ${['실패', '약함', '보통', '강함'][L]} → 3장에서 적이 ${L >= 2 ? '덜 멈칫한다' : '더 자주 멈칫한다'}`, `부대 ${Math.round(S.band.troop)} · 탄약 ${Math.round(S.band.ammo)}`],
        nightLine: '적은 하촌에 머물며 밤을 새운다',
        hist: '역사 한 줄: 3·1 운동 이후 만주와 연해주를 중심으로 무장 독립 투쟁이 활발하게 벌어졌고, 홍범도를 중심으로 한 여러 독립군 부대가 봉오동에서 일본군을 물리쳤다(교과서).<br><small>강가에서 치고 빠져 적을 골짜기로 꾀어 온 이야기 · 꾀는 조 · 강 포수 · 「노여움」과 「사이」 눈금은 놀이로 꾸민 것이다.</small>', delay: 0.6 }); },
    dispose() { const el = document.getElementById('lure'); if (el) el.style.display = 'none'; } };
  return ch;
}
