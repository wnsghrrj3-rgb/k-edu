// 관문 4: 앉기(잡기) 전에는 버스가 떠나지 않는다 — 60초를 재어 본다(shot.mjs 의 코드로 돈다).
// 자리(기둥)를 누를 차례에서 60초 동안 아무것도 누르지 않고(도움이 대신 해 주지 않게 가만히 있은 시간을 0 으로 붙든다) 버스의 빠르기와 길이 흐른 거리를 잰다. 그 뒤 누르면 떠나는지 본다.
const f = S.flow, F = f.state, sc = S.scene; let g = 0;
const until = (fn, max = 120) => { let n = 0; while (!fn() && n < max * 30 && !F.done) { S.run(1 / 30, 1 / 30, false); n++; if (f.target() && f.ready() && !['seat', 'pole'].includes(f.target())) f.tap([], true); } };
until(() => ['seat', 'pole'].includes(f.target()) && f.ready());
const t0 = F.t, x0 = sc.bus3.x, u0 = sc.tr.u; let vmax = 0, doorMin = 9;
while (F.t - t0 < 60) { F.idle = 0; S.run(1 / 30, 1 / 30, false); vmax = Math.max(vmax, Math.abs(sc.bus3.v), Math.abs(sc.tr.v)); doorMin = Math.min(doorMin, sc.bus3.doorF ?? 9); if (++g % 300 === 0) await S.rest(); }
const held = { sec: +(F.t - t0).toFixed(1), target: f.target(), vmax, moved: +(Math.abs(sc.bus3.x - x0) + Math.abs(sc.tr.u - u0)).toFixed(4), step: F.id, seated: sc.kid.sitK >= 1 || !!F.holding };
f.tap([], true); const t1 = F.t; until(() => sc.tr.v > 0.5, 40);
return JSON.stringify({ held, after: { leftAfter: +(F.t - t1).toFixed(1), v: +sc.tr.v.toFixed(2), seated: sc.kid.sitK >= 1 || !!F.holding, unseated: F.movedUnseated } });
