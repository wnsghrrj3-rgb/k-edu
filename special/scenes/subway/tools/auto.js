// 끝까지 가 보며 걷는 길 · 잘 보이는 화면 · 지키는 것을 잰다(shot.mjs 의 코드로 돈다).
//   window.__how: 'easy'(쉬운 누르기, 처음 값) · 'find'(누를 곳의 화면 자리를 누른다 · 카드는 누르고 있는다) · 'idle'(가만히 둔다)
//   window.__early: 열차가 서기 전 · 내리는 사람이 다 내리기 전 · 내릴 역에 서기 전에 문을 눌러 본다
//   window.__wrong: 다른 방향 판을 먼저 눌러 본다 · window.__miss: 첫 열차를 그냥 보낸다 · window.__other: 1 가만히 · 2 「이 열차 아니에요」 · 3 다른 열차의 문을 눌러 본다
//   window.__shots: 단계마다 화면을 찍어 돌려준다({ files })
const f = S.flow, F = f.state, sc = S.scene, how = window.__how || 'easy', log = [], t0 = F.t, sights = {}, files = {}; let last = '', n = 0, inObs = 0, maxAcc = 0, pv = 0, did = {}, lineMin = 9, camJump = 0, pc = null, obsNames = new Set();
const ST = sc.ST, TD = sc.TD, view = document.getElementById('view');
const at = (name) => { const h = sc.HIT[name]; if (!h) { const e = document.getElementById(name); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; } const p = sc.screenOf(h.getWorldPosition(sc.V())), r = view.getBoundingClientRect(); return p ? [r.left + p[0] * r.width, r.top + p[1] * r.height] : null; };
const tapOn = (name) => { if (how === 'easy') return f.tap([], true); if (!sc.HIT[name]) return f.tap([name]); const p = at(name); return p ? S.tapAt(p[0], p[1]) : 'none'; };
const snap = (name) => { if (!window.__shots) return; sc.render(); files[name + '.jpg'] = view.toDataURL('image/jpeg', 0.85); };
const inBox = (x, y, r, m = 0.03) => x > r[0] + m && x < r[1] - m && y > r[2] + m && y < r[3] - m;
const step = (sec) => { for (let t = 0; t < sec; t += 1 / 30) { S.run(1 / 30, 1 / 30, false);
  const v = sc.train.v; if (sc.kid.ride) maxAcc = Math.max(maxAcc, Math.abs(v - pv) * 30); pv = v;
  for (const a of Object.values(sc.actors)) { if (a.sitK > 0 || !a.holder.visible || a.opacity < 0.9) continue;
    if (a.ride) { for (const r of TD.solid) { for (const k of [-1, 0, 1]) { const lx = a.x - k * sc.CAR; if (r[1] - r[0] > 9 && TD.doors.some((d) => Math.abs(lx - d.x) < d.w / 2)) continue; if (inBox(lx, a.y, r)) { inObs++; obsNames.add(a.id + '@car' + r.map((q) => q.toFixed(1)).join(',')); } } } }
    else for (const r of ST.solid) { const px = r[2] >= 29 ? sc.plat.x : 0; if (inBox(a.x - px, a.y, r)) { inObs++; obsNames.add(a.id + '@' + r.map((q) => q.toFixed(1)).join(',')); } } }
  if (F.kidWy != null && !(F.doorOpen && Math.abs(v) < 0.001)) lineMin = Math.min(lineMin, sc.LINE_Y - F.kidWy);
  if (sc.cam.v && sc.cam.v.car && pc && sc.cam.name === pc.n) { const d = sc.cam.pos.x - sc.train.o.position.x - pc.d; if (Math.abs(sc.cam.pos.distanceTo(sc.cam.tp)) < 0.002) camJump = Math.max(camJump, Math.abs(d)); } pc = { n: sc.cam.name, d: sc.cam.pos.x - sc.train.o.position.x }; } };
const see = (key, names) => { sc.render(); const o = {}; for (const nm of names) { const r = sc.sight(nm); if (r) o[nm] = { h: +r.h.toFixed(3), off: +r.off.toFixed(2), blocked: r.blocked }; } sights[key] = o; };
while (!F.done && F.t - t0 < 700) { step(0.2); if (F.id !== last) { last = F.id; log.push(F.id + '@' + (F.t - t0).toFixed(0)); } const t = f.target();
  if (F.other && window.__other) { if (window.__other === 3 && !did.d2 && F.door2) { did.d2 = 1; const p = at('pdoor'); did.d2r = S.tapAt(p[0], p[1]) + '/wrong' + F.wrongDoor; step(3); } if (window.__other >= 2 && F.door2) { step(1); snap('other'); f.notOurs(); } }
  if (window.__early && F.id === 'wait' && !did.e0 && F.where === 'plat' && F.hold && sc.kid.path == null && F.t - t0 > 2) { step(1.5); const p = at('pdoor'); did.e0 = S.tapAt(p[0], p[1]) + '/line' + sc.fxs.lineWant + '/n' + F.earlyLine; }
  if (window.__early && t === 'pdoor' && !f.ready() && !did.e1 && F.doorOpen && !F.clear) { const p = at('pdoor'); did.e1 = S.tapAt(p[0], p[1]) + '/n' + F.earlyOn; snap('early_on'); }
  if (window.__early && t === 'door' && F.holding && !f.ready() && !did.e2 && sc.train.v > 1) { const p = at('door'); did.e2 = S.tapAt(p[0], p[1]) + '/n' + F.earlyOff; }
  if (window.__wrong && t && t.startsWith('board_') && !did.w && how === 'find') { step(0.8); const o = t === 'board_L' ? 'board_R' : 'board_L', p = at(o); did.w = S.tapAt(p[0], p[1]) + '/n' + F.wrongDir; step(1.2); snap('wrong_board'); step(2.6); }
  if (window.__miss && t === 'pdoor' && !F.missed) { if (f.ready() && !did.m) { did.m = 1; snap('door_open'); } continue; }
  if (how !== 'idle' && t && f.ready()) { step(0.6); const key = F.id + ':' + t;
    if (!sights[key]) { see(key, t.startsWith('board_') ? ['sign_L', 'sign_R'] : sc.HIT[t] ? [t, ...(F.where === 'car' ? ['strip'] : [])] : F.where === 'car' ? ['strip'] : []); snap(F.id + '_' + t); }
    if ((t === 'card_in' || t === 'card_out') && how === 'find') { const p = at(t); S.tapAt(p[0], p[1]); f.press(true, [t]); step(0.5); f.press(false); step(0.6); did.cardDrop = +F.cardK.toFixed(2); f.press(true, [t]); step(2.4); f.press(false); } else did['r_' + t] = tapOn(t); }
  if (F.id === 'ride' && !sights.ride && sc.train.v > 2) { see('ride', ['strip']); snap('ride'); }
  if (++n % 40 === 0) await S.rest(); }
snap('end');
const c = S.cl(); return JSON.stringify({ how, log: log.join(' '), done: F.done, t: +(F.t - t0).toFixed(0), lineBad: c.lineBad, lineMin: +lineMin.toFixed(2), unseated: c.unseated, movedOpen: c.movedOpen, inObs, obs: [...obsNames].slice(0, 12), maxAcc: +maxAcc.toFixed(2), camJump: +camJump.toFixed(4), early: [c.earlyLine, c.earlyOn, c.earlyOff], wrongDir: c.wrongDir, missed: c.missed, did, sights, sfx: [...new Set(c.sfx)].join(','), ann: c.ann.join(' / '), rec: S.rec().map((r) => r.id + ':' + r.help + (r.with ? 'w' : '')).join(' '), lost: S.lost(), ...(window.__shots ? { files } : {}) });
