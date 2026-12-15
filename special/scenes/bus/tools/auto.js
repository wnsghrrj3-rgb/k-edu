// 끝까지 가 보며 지키는 것을 잰다(shot.mjs 의 코드로 돈다).
//   window.__how: 'easy'(쉬운 누르기, 처음 값) · 'find'(누를 곳의 화면 자리를 누른다 · 카드는 누르고 있는다) · 'idle'(가만히 둔다)
//   window.__early: 문이 열리기 전에 문을 누른다(탈 때 · 내릴 때) · window.__bell10: 벨을 누른 뒤 열 번 더 누른다 · window.__bellEarly: 타고 가는 동안 벨을 먼저 눌러 본다
//   window.__other: 1 가만히 · 2 「이 버스 아니에요」 · 3 주황 버스의 문을 눌러 본다
const f = S.flow, F = f.state, sc = S.scene, how = window.__how || 'easy', log = [], t0 = F.t; let last = '', n = 0, inObs = 0, maxAcc = 0, pv = 0, did = {}, lineMin = 9, camJump = 0, pc = null;
const R = await import('./route.js?v=1'), obsA = R.obstacles(sc.BD, 'a'), obsD = R.obstacles(sc.BD, 'd');
const at = (name) => { const h = sc.HIT[name]; if (!h) return null; const p = sc.screenOf(h.getWorldPosition(sc.V())), r = document.getElementById('view').getBoundingClientRect(); return p ? [r.left + p[0] * r.width, r.top + p[1] * r.height] : null; };
const tapOn = (name) => { if (how === 'easy') return f.tap([], true); const p = at(name); return p ? S.tapAt(p[0], p[1]) : 'none'; };
const step = (sec) => { for (let t = 0; t < sec; t += 1 / 30) { S.run(1 / 30, 1 / 30, false);
  const v = sc.bus3.v + sc.tr.v; maxAcc = Math.max(maxAcc, Math.abs(v - pv) * 30); pv = v;
  for (const a of [sc.kid, sc.guard, sc.pal]) { if (a.sitK > 0 || !a.holder.visible) continue; const lx = a.ride ? a.x : a.x - sc.bus3.x, ly = a.ride ? a.y : a.y + 10.25; for (const o of (F.at === 'd' ? obsD : obsA)) { const r = o.r; if (lx > r[0] + 0.03 && lx < r[1] - 0.03 && ly > r[2] + 0.03 && ly < r[3] - 0.03) { inObs++; did.obs = (did.obs || '') + o.name + ' '; } } }
  if (F.kidWy != null && !(sc.bus3.v === 0 && sc.tr.v === 0 && (F.doorF || F.doorR))) lineMin = Math.min(lineMin, -12.4 - F.kidWy);
  if (sc.cam.v && sc.cam.v.bus && pc && sc.cam.name === pc.n) { const d = sc.cam.pos.x - sc.bus3.o.position.x - pc.d; if (Math.abs(sc.cam.pos.distanceTo(sc.cam.tp)) < 0.002) camJump = Math.max(camJump, Math.abs(d)); } pc = { n: sc.cam.name, d: sc.cam.pos.x - sc.bus3.o.position.x }; } };
while (!F.done && F.t - t0 < 500) { step(0.2); if (F.id !== last) { last = F.id; log.push(F.id + '@' + (F.t - t0).toFixed(0)); } const t = f.target();
  if (F.other && window.__other) { if (window.__other === 3 && !did.d7 && F.door7) { did.d7 = 1; const p = at('door7'); did.d7r = S.tapAt(p[0], p[1]) + '/wrong' + F.wrongDoor; step(3); } if (window.__other >= 2 && F.door7) { step(1); f.notOurs(); } }
  if (window.__early && t === 'door' && !f.ready() && !did.e1 && sc.bus3.v > 1) { did.e1 = tapOn('door') + '/line' + sc.fxs.lineWant; }
  if (window.__early && t === 'rdoor' && !f.ready() && !did.e2 && sc.tr.v > 1) { did.e2 = tapOn('rdoor'); }
  if (window.__bellEarly && F.ridePhase === 'go1' && !did.be && how === 'find') { step(2); const p = at('bell'); did.be = S.tapAt(p[0], p[1]) + '/strip' + sc.fxs.stripWant + '/n' + F.bellEarly; }
  if (window.__bell10 && F.bellAt && !did.b10 && F.id === 'bell') { step(1.5); for (let i = 0; i < 10; i++) { tapOn('bell'); step(0.3); } did.b10 = 'rings' + F.bellRings + '/after' + F.bellAfter; }
  if (how !== 'idle' && t && f.ready()) { step(0.6); if (t === 'card' && how === 'find') { const p = at('card'); S.tapAt(p[0], p[1]); f.press(true, ['card']); step(0.5); f.press(false); step(0.6); did.cardDrop = +F.cardK.toFixed(2); f.press(true, ['card']); step(2.2); f.press(false); } else did['r_' + t] = tapOn(t); }
  if (++n % 40 === 0) await S.rest(); }
const c = S.cl(); return JSON.stringify({ how, log: log.join(' '), done: F.done, t: +(F.t - t0).toFixed(0), lineBad: c.lineBad, lineMin: +lineMin.toFixed(2), road: c.road, unseated: c.unseated, inObs, maxAcc: +maxAcc.toFixed(2), camJump: +camJump.toFixed(4), early: [c.earlyDoor, c.earlyOff], bell: [c.bellRings, c.bellAt, c.bellEarly, c.bellAfter], did, sfx: c.sfx.join(','), rec: S.rec().map((r) => r.id + ':' + r.help + (r.with ? 'w' : '')).join(' '), lost: S.lost() });
