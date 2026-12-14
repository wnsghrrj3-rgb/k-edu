// 횡단보도의 숫자 검사(화면 없는 크롬, ?shot 으로 시간을 손으로 돌린다). 틀 2장의 3 · 4번과 마무리 설계 6장의 통과 기준.
//   PLAYWRIGHT=<감쌈 경로> [GPU=1] node special/scenes/crossing/tools/check.mjs [찍을 폴더] [level=1|2|3]
//   1 처음 5초: 아이 쪽 차선에 가까운 차가 없다(12m 밖) · 움직이는 차가 10m 안에 없다
//   2 잘 보이는 화면: 왼쪽 · 오른쪽 보기에서 멈춘 차가 가운데 15% 안 · 화면 높이의 12% 이상 · 가림 없음, 멈춤선의 두 끝이 보인다
//     신호등 보기에서 두 등(빨간 사람 · 초록 사람)이 가리지 않는다
//   3 걷는 길: 처음부터 끝까지 아이와 어른이 물건에서 0.15m 넘게 떨어져 걷는다(뚫고 걷지 않는다)
//   4 빨간 불: 1~3단계에서 마구 눌러도 아이가 찻길에 들어가지 않는다. 건너는 동안 움직이는 차가 없다
import { createRequire } from 'node:module';
import { readFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../..');
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const args = process.argv.slice(2), out = args.find((a) => !a.includes('=')) || '', opt = Object.fromEntries(args.filter((a) => a.includes('=')).map((a) => a.split('=')));
if (out) await mkdir(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.css': 'text/css' };
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log(`${ok ? '통과' : '실패'} ${t}`); };
for (const size of ['1920x1080', '1366x768', '1024x768']) {
  const [w, h] = size.split('x').map(Number);
  const browser = await pw.chromium.launch({ headless: true, args: process.env.GPU ? ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.route('http://sp.test/**', async (route) => { let p = decodeURIComponent(new URL(route.request().url()).pathname); if (p.endsWith('/')) p += 'index.html';
    try { await route.fulfill({ body: await readFile(path.join(root, p)), contentType: TYPES[path.extname(p)] || 'application/octet-stream' }); } catch { await route.fulfill({ status: 404, body: 'nope' }); } });
  page.on('pageerror', (e) => { bad++; console.log('  [오류]', e.message.slice(0, 400)); });
  await page.goto(`http://sp.test/special/scenes/crossing/?shot&mode=child&q=${opt.q || 'low'}&level=${opt.level || 1}&blink=${opt.blink || 0}`);
  await page.waitForFunction(() => document.title === 'ready', null, { timeout: 180000 });
  const snap = async (name) => { if (!out) return; await page.waitForTimeout(150); await page.screenshot({ path: path.join(out, `${size}_${name}.jpg`), type: 'jpeg', quality: 86 }); };
  // 한 걸음씩 돌리며 걷는 길과 차를 잰다
  const run = (sec, tapEvery = 0) => page.evaluate(([sec, tapEvery]) => { const S = window.__s, f = S.flow, F = f.state, R = S.scene.spots.road; window.__m ||= { clear: 9, where: '', inRoadOnRed: 0, movingWhileCross: 0, taps: 0 }; const M = window.__m; let k = 0;
    for (let t = 0; t < sec; t += 0.1) { S.run(0.1); k++;
      if (tapEvery && k % tapEvery === 0) { M.taps++; S.tapAt(Math.random() * innerWidth, Math.random() * innerHeight); }
      for (const [n, p] of [['아이', f.kid], ['어른', f.ad]]) { const c = S.scene.clearAt(p.x, p.y); if (c < M.clear) { M.clear = c; M.where = `${n} ${p.x.toFixed(2)},${p.y.toFixed(2)} (${F.step}단계)`; } }
      if (F.ped !== 'green' && f.kid.y > R.y0 - 0.05) M.inRoadOnRed++;
      if (f.kid.y > R.y0 && f.kid.y < R.y1 && f.fleet.some((c) => c.v > 0)) M.movingWhileCross++; }
    return window.__cx(); }, [sec, tapEvery]);
  const tap = () => page.evaluate(() => window.__s.tapAt(innerWidth * 0.5, innerHeight * 0.45));
  // 1 처음 5초
  let near = 1e9, car = 1e9; for (let i = 0; i < 10; i++) { const c = await run(0.5); near = Math.min(near, c.nearLane); car = Math.min(car, c.car); }
  say(near >= 12 && car >= 10, `${size} 처음 5초: 아이 쪽 차선의 가장 가까운 차 ${near}m · 움직이는 차 ${car}m`); await snap('01_start5');
  // 빨간 불에 마구 누르기(1~3단계). 쉬운 누르기라 1 · 2단계는 넘어가지만 길로는 나서지 않는다
  // 신호등 보기: 크게 보일 때 빨간 사람과 초록 사람의 등이 가리지 않고 보인다
  { let k = await run(0.1); for (let i = 0; i < 60 && !(k.step === 2 && !k.busy); i++) { if (!k.busy && k.step < 2) await tap(); k = await run(0.5); } await tap(); await run(2.6);
    const lost = await page.evaluate(() => { const S = window.__s, X = S.scene.spots.signal_far, pts = []; for (const l of [X.red, X.green]) for (const [dx, dz] of [[0, 0], [-0.17, 0.17], [0.17, 0.17], [-0.17, -0.17], [0.17, -0.17]]) pts.push([l[0] + dx, l[1] - 0.06, l[2] + dz]); return S.scene.lostOf(pts); });
    say(lost === 0, `${size} 신호등 보기: 두 등의 열 점 가운데 가려진 점 ${lost}`); await snap('02_signal'); }
  let c = { step: 1 }; for (let i = 0; i < 400 && !(c.ped === 'green'); i++) c = await run(0.3, 3);
  say(c.step <= 5 && c.ped === 'green', `${size} 마구 눌러 초록 불까지: ${c.step}단계 · ${c.ped} · 빨간 불에 누른 횟수 ${c.red}`); await snap('04_green');
  const m1 = await page.evaluate(() => window.__m); say(m1.inRoadOnRed === 0 && m1.taps > 20, `${size} 빨간 불 동안 찻길에 들어간 틀 수 ${m1.inRoadOnRed} (마구 누른 횟수 ${m1.taps})`);
  // 그 단계가 될 때까지: 멈춰 있으면 한 번 누르고 조금 돌린다
  const until = async (n, max = 80) => { for (let i = 0; i < max; i++) { c = await run(0.5); if (c.step >= n && !c.busy || c.done || c.choose) return c; if (!c.busy && c.step < n) await tap(); } return c; };
  await until(5);
  // 2 잘 보이는 화면
  for (const [name, lane, st] of [['왼쪽', 'near', 5], ['오른쪽', 'far', 6]]) {
    await tap(); c = await run(3);
    const r = await page.evaluate((lane) => { const S = window.__s, f = S.flow, X = S.scene.spots, ln = X.lanes[lane], k = f.stoppedCar(ln), R = X.road;
      const marks = lane === 'near' ? [[ln.stop, R.y0 + 0.35, R.z + 0.02], [ln.stop, R.mid - 0.3, R.z + 0.02]] : [[ln.stop, R.mid + 0.3, R.z + 0.02], [ln.stop, R.y1 - 0.35, R.z + 0.02]];
      return k ? S.scene.sight(k.o, marks) : { off: 9, h: 0, blocked: ['차 없음'], lost: 2 }; }, lane);
    say(c.view === (lane === 'near' ? 'left' : 'right') && r.off <= 0.15 && r.h >= 0.12 && !r.blocked.length && !r.lost, `${size} ${name} 보기(${c.view}): 멈춘 차가 가운데에서 ${(r.off * 100).toFixed(1)}% · 높이 ${(r.h * 100).toFixed(1)}% · 가림 ${r.blocked.length ? r.blocked.join('+') : '없음'} · 안 보이는 멈춤선 끝 ${r.lost}`);
    await snap(st === 5 ? '05_left' : '06_right'); await until(st + 1);
  }
  if (c.choose === 'ask') { await snap('07_choose'); await page.evaluate(() => window.__s.flow.choose('cross')); c = await run(1); say(c.kid[1] < -12 && c.step === 7, `${size} 깜빡일 때 「건너기」: 아이는 그대로(${c.kid})`); await page.evaluate(() => window.__s.flow.choose('wait')); c = await run(1); say(c.step === 3, `${size} 「기다리기」를 고르면 기다리기로: ${c.step}단계`); for (let i = 0; i < 200 && c.ped !== 'red'; i++) c = await run(0.5); await snap('07_red_again'); await until(7, 200); }
  say(c.step === 7 && !c.choose, `${size} 왼쪽 · 오른쪽을 본 뒤 7단계: ${c.step}`);
  await tap(); await run(4); await snap('07_cross'); await until(8); say(c.step === 8, `${size} 건넌 뒤 8단계: ${c.step}`);
  await tap(); c = await run(8); await snap('09_end'); say(c.done, `${size} 끝: ${c.done}`);
  const probe = await page.evaluate(() => window.__s.scene.clearAt(2.62, -11.88)); say(probe < 0.2, `${size} 검사가 물건을 알아보는가: 말뚝 옆 0.2m 에서 잰 거리 ${probe}m`);
  const m = await page.evaluate(() => window.__m);
  say(m.clear >= 0.15, `${size} 걷는 길: 물건까지 가장 가까웠던 거리 ${m.clear}m ${m.where}`);
  say(m.movingWhileCross === 0, `${size} 아이가 찻길에 있는 동안 움직인 차: ${m.movingWhileCross}`);
  await browser.close();
}
console.log(bad ? `실패 ${bad}` : '모두 통과');
process.exit(bad ? 1 : 0);
