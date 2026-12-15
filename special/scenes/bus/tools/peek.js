// 단계마다 누를 곳을 기다리는 순간의 화면을 한 장씩 찍는다(shot.mjs 의 코드로 돈다). window.__idle 이면 누르지 않는다
const f = S.flow, F = f.state, cv = document.getElementById('view'), files = {}, seen = new Set(), sight = {}; let n = 0;
const snap = (name) => { S.run(0.01); files[name + '.jpg'] = cv.toDataURL('image/jpeg', 0.82); };
while (!F.done && F.t < 500) { S.run(0.2, 1 / 30, false); const t = f.target(), key = F.id + '_' + (t || F.ridePhase || 'x');
  if (window.__other && F.other && !seen.has('other')) { seen.add('other'); S.run(3, 1 / 30, false); snap('other'); if (window.__other === 2) f.notOurs(); }
  if (t && f.ready() && !seen.has(key)) { seen.add(key); S.run(1.2, 1 / 30, false); snap(String(seen.size).padStart(2, '0') + '_' + key); sight[key] = S.scene.sight(t === 'plate' ? 'front' : t); if (!window.__idle) f.tap([], true); if (t === 'card') { S.run(1.0, 1 / 30, false); snap('card_hold'); } }
  else if (!t && F.ridePhase && !seen.has(key)) { seen.add(key); S.run(1.5, 1 / 30, false); snap(String(seen.size).padStart(2, '0') + '_' + key); }
  if (++n % 30 === 0) await S.rest(); }
S.run(1.5); snap('end'); const c = S.cl();
return JSON.stringify({ files, sight, done: F.done, t: +F.t.toFixed(0), lineBad: c.lineBad, road: c.road, unseated: c.unseated, bell: [c.bellRings, c.bellAt], rec: S.rec().map((r) => r.id + ':' + r.help + (r.with ? 'w' : '')).join(' '), lost: S.lost() });
