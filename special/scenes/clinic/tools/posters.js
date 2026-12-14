// 먼저 까는 그림 · 순서 띠 그림 · 도구 그림을 뽑는다(shot.mjs 의 코드로 돈다):
//   CODE=$(grep -v '^//' special/scenes/clinic/tools/posters.js | tr '\n' ' '); PLAYWRIGHT=… GPU=1 node special/scenes/clinic/tools/shot.mjs special/scenes/clinic/img "_p=gate=5&mode=child&waitlen=6&band=6&today=all@$CODE"
const f = S.flow, F = f.state, s = S.scene, cv = document.getElementById('view'), files = {};
const crop = (name, w = 480, h = 360, zx = 1, cx = 0.5, cy = 0.5) => { S.run(0.01); const c = document.createElement('canvas'); c.width = w; c.height = h; const sh = cv.height / zx, sw = sh * w / h; c.getContext('2d').drawImage(cv, Math.max(0, Math.min(cv.width - sw, cv.width * cx - sw / 2)), Math.max(0, Math.min(cv.height - sh, cv.height * cy - sh / 2)), sw, sh, 0, 0, w, h); files[name + '.jpg'] = c.toDataURL('image/jpeg', 0.86); };
let W = ''; const until = (fn, max = 200) => { let g = 0; while (!fn() && g < max * 10 && !F.done) { S.run(0.1, 1 / 30, false); g++; if (f.target() && f.target() !== W) f.tap([], true); } };
S.run(0.5); files['poster.jpg'] = cv.toDataURL('image/jpeg', 0.9);
for (const n of ['steth', 'penlight', 'thermo']) { const p = s.tools[n].pos; files['tool_' + (n === 'penlight' ? 'light' : n) + '.jpg'] = s.snapshot([p.x - 0.3, -p.z - 0.34, p.y + 0.36, p.x + (n === 'steth' ? 0.06 : 0.0), -p.z, p.y], 320, 240, 30); }
await S.rest();
W = 'clerk'; until(() => f.target() === 'clerk'); S.run(1.5); crop('step_checkin'); f.tap([], true);
W = ''; until(() => F.peek); S.run(1.0); W = 'x'; S.run(0.2); crop('step_wait'); W = '';
W = 'exam'; until(() => f.target() === 'exam'); S.run(1.2); crop('step_enter'); f.tap([], true); await S.rest();
W = 'stool'; until(() => f.target() === 'stool'); f.tap([], true); S.run(3.2); crop('step_sit');
const k = s.kid, h = k.head, c = k.chest, fw = s.fwdOf(k), at = (p, d, up, fov, name) => { const e = p.clone().addScaledVector(fw, d).add(new s.THREE.Vector3(0, up, 0)); files[name + '.jpg'] = s.snapshot([e.x, -e.z, e.y, p.x, -p.z, p.y], 320, 240, fov); };
at(h.clone().add(new s.THREE.Vector3(0, -0.13, 0)), 0.9, 0.0, 26, 'choose_throat'); { const side = new s.THREE.Vector3(fw.z, 0, -fw.x), e = h.clone().addScaledVector(side, 0.9).addScaledVector(fw, 0.25); files['choose_ear.jpg'] = s.snapshot([e.x, -e.z, e.y, h.x, -h.z, h.y], 320, 240, 26); } at(c.clone().add(new s.THREE.Vector3(0, -0.14, 0)), 0.9, 0.05, 30, 'choose_tummy');
W = 'ok'; until(() => f.target() === 'ok'); S.run(0.6); crop('goal', 640, 360); f.tap([], true); until(() => F.bandOn); S.run(2); crop('step_steth', 480, 360, 1.25, 0.42, 0.5); await S.rest();
until(() => F.id === 'light' && f.target() === 'ok'); f.tap([], true); until(() => F.bandOn); S.run(2.4); crop('step_light', 480, 360, 1.25, 0.42, 0.5); await S.rest();
until(() => F.id === 'thermo' && f.target() === 'ok'); f.tap([], true); until(() => F.bandOn); S.run(1.5); crop('step_thermo', 480, 360, 1.25, 0.42, 0.5);
await S.rest();
W = 'exam'; until(() => f.target() === 'exam' && F.id === 'bye'); S.run(1.5); crop('step_bye');
return JSON.stringify({ files, lost: S.lost() });
