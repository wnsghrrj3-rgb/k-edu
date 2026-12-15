// 먼저 까는 그림 · 할 일 카드 그림 · 순서 띠 그림을 뽑는다(shot.mjs 의 코드로 돈다):
//   CODE=$(grep -v '^//' special/scenes/bus/tools/posters.js | tr '\n' ' '); PLAYWRIGHT=… GPU=1 node special/scenes/bus/tools/shot.mjs special/scenes/bus/img "_p=gate=5&mode=child@$CODE" "_h=gate=5&mode=child&seat=none@window.__hold=1;$CODE" "_o=gate=5&mode=child&do=off@window.__in=1;$CODE"
const f = S.flow, F = f.state, cv = document.getElementById('view'), files = {};
const crop = (name, w = 480, h = 360, zx = 1, cx = 0.5, cy = 0.5) => { S.scene.hint.k = 0; S.run(0.01); const c = document.createElement('canvas'); c.width = w; c.height = h; const sh = cv.height / zx, sw = sh * w / h; c.getContext('2d').drawImage(cv, Math.max(0, Math.min(cv.width - sw, cv.width * cx - sw / 2)), Math.max(0, Math.min(cv.height - sh, cv.height * cy - sh / 2)), sw, sh, 0, 0, w, h); files[name + '.jpg'] = c.toDataURL('image/jpeg', 0.86); };
const until = (fn, max = 200) => { let g = 0; while (!fn() && g < max * 10 && !F.done) { S.run(0.1, 1 / 30, false); g++; } };
const at = (name) => { const p = S.scene.screenOf(S.scene.HIT[name].getWorldPosition(S.scene.V())); return p || [0.5, 0.5]; };
if (window.__in) { S.run(0.5); crop('poster_in', 1280, 720); return JSON.stringify({ files }); }
if (window.__hold) { until(() => f.target() === 'plate' && f.ready()); f.tap([], true); until(() => f.target() === 'door' && f.ready()); f.tap([], true); until(() => f.target() === 'card'); f.tap([], true); until(() => f.target() === 'pole'); f.tap([], true); until(() => F.id === 'ride'); S.run(2.5); crop('step_hold', 480, 360, 1.25, 0.5, 0.55); return JSON.stringify({ files }); }
S.run(0.5); crop('poster', 1280, 720); crop('step_wait', 480, 360, 1.15, 0.5, 0.6);
until(() => f.target() === 'plate' && f.ready()); until(() => f.stopped(S.scene.bus3)); S.run(1.6); { const p = at('plate'); crop('step_num', 480, 360, 2.3, p[0], p[1] + 0.05); } crop('goal', 640, 360, 1.05, 0.52, 0.5); crop('piece_bus', 1200, 675, 1.0, 0.5, 0.5); crop('card_bus', 800, 600, 1.0, 0.56, 0.5); f.tap([], true); await S.rest();
until(() => f.target() === 'door' && f.ready()); S.run(1.0); crop('step_board', 480, 360, 1.1, 0.55, 0.52); f.tap([], true);
until(() => f.target() === 'card'); S.run(0.4); f.tap([], true); S.run(1.2); { const p = at('card'); crop('step_card', 480, 360, 1.5, p[0] + 0.03, p[1] + 0.02); } await S.rest();
until(() => f.target() === 'seat'); f.tap([], true); until(() => F.id === 'ride'); S.run(1.0); crop('step_seat', 480, 360, 1.5, 0.42, 0.62);
until(() => F.ridePhase === 'go1'); S.run(3.2); crop('step_ride', 480, 360, 1.0, 0.5, 0.5); await S.rest();
until(() => f.target() === 'bell'); S.run(1.5); { const p = at('bell'); crop('step_bell', 480, 360, 2.4, p[0] - 0.03, p[1]); } f.tap([], true);
until(() => f.target() === 'rdoor' && f.ready()); S.run(1.0); crop('step_off', 480, 360, 1.0, 0.5, 0.5); await S.rest();
f.tap([], true); until(() => F.done); S.run(1.2); crop('end', 480, 360, 1.25, 0.42, 0.56);
return JSON.stringify({ files, lost: S.lost() });
