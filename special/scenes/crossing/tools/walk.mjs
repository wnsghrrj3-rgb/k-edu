// 처음부터 끝까지 한 번 돌려 보며 단계마다 찍는다(화면 없는 크롬)
//   node special/scenes/crossing/tools/walk.mjs <out_dir> [쿼리]
import { createRequire } from 'node:module';
import { readFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../..');
const out = process.argv[2]; await mkdir(out, { recursive: true });
const query = process.argv[3] || 'sense=high&q=mid&mode=explain';
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary' };
const browser = await pw.chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const [VW, VH] = (process.env.VIEW || '1280x720').split('x').map(Number);
const page = await browser.newPage({ viewport: { width: VW, height: VH } });
await page.route('http://sp.test/**', async (route) => {
  let p = decodeURIComponent(new URL(route.request().url()).pathname); if (p.endsWith('/')) p += 'index.html';
  try { await route.fulfill({ body: await readFile(path.join(root, p)), contentType: TYPES[path.extname(p)] || 'application/octet-stream' }); } catch { await route.fulfill({ status: 404, body: 'nope' }); }
});
page.on('console', (m) => { if (m.type() === 'error') console.log('  [콘솔]', m.text().slice(0, 400)); });
page.on('pageerror', (e) => console.log('  [오류]', e.message.slice(0, 900)));
await page.goto(`http://sp.test/special/scenes/crossing/?shot&${query}`);
await page.waitForFunction(() => document.title === 'ready', null, { timeout: 300000 });
const run = (sec) => page.evaluate((sec) => { window.__s.run(sec); const F = window.__s.scene.flow.state, k = window.__s.scene.flow.kid; return JSON.stringify({ step: F.step, busy: F.busy, ped: F.ped, left: +F.left.toFixed(2), phase: F.phase, kid: [+k.x.toFixed(2), +k.y.toFixed(2)], red: F.pressedOnRed }); }, sec);
const snap = async (name) => { await page.waitForTimeout(350); await page.screenshot({ path: path.join(out, name + '.jpg'), type: 'jpeg', quality: 86, timeout: 300000 }); };
// 화면의 물체를 실제로 누른다(블렌더 좌표의 한 점을 화면 점으로 옮겨서)
const tapAt = (x, y, z) => page.evaluate(([x, y, z]) => { const S = window.__s.scene, v = new (S.camera.position.constructor)(x, z, -y).project(S.camera); return S.tap(v.x, v.y); }, [x, y, z]);
const log = (t, r) => console.log(t.padEnd(26), r);
log('처음', await run(2.5)); await snap('01_start');
log('빨간불에 횡단보도 누름 →', await tapAt(0.6, -8, -0.1)); log('', await run(0.6));
log('1 발자국 누름 →', await tapAt(0.35, -12.42, 0.05)); log('', await run(9)); await snap('02_stopped');
log('횡단보도 누름(빨간불) →', await tapAt(0.6, -8, -0.1)); log('', await run(1.0)); await snap('03_nudge');
log('2 신호등 누름 →', await tapAt(3.3, -4.2, 2.7)); log('', await run(2.2)); await snap('04_signal_zoom'); log('', await run(3.5));
log('3 기다림', await run(5)); await snap('05_wait'); log('횡단보도 누름(빨간불) →', await tapAt(0.6, -8, -0.1));
for (let i = 0; i < 12; i++) { const r = await run(2); if (JSON.parse(r).step !== 3) { log('초록불', r); break; } log('', r); }
await snap('06_green');
log('횡단보도 누름(안 살핌) →', await tapAt(0.6, -8, -0.1)); log('', await run(0.5));
log('4 신호등 누름 →', await tapAt(3.3, -4.2, 2.7)); log('', await run(4.5));
log('5 왼쪽 누름 →', await tapAt(-3.5, -8, -0.1)); log('', await run(3.2)); await snap('07_left'); log('', await run(3.5));
log('횡단보도 누름(오른쪽 안 봄) →', await tapAt(0.6, -8, -0.1));
log('6 오른쪽 누름 →', await tapAt(4.5, -7, -0.1)); log('', await run(3.2)); await snap('08_right'); log('', await run(3.5));
log('7 횡단보도 누름 →', await tapAt(0.6, -8, -0.1)); log('', await run(4.5)); await snap('09_crossing');
if (process.env.AX) { const ax = process.env.AX.split(',').map(Number); await page.evaluate((ax) => { const S = window.__s.scene; S.RAISE.axis.set(ax[0], ax[1], ax[2]); S.RAISE.ang = ax[3]; window.__s.run(0.05); const k = S.flow.kid; S.camera.fov = 40; S.camera.updateProjectionMatrix(); S.camera.position.set(k.x + 1.4, 1.2, -(k.y + 2.4)); S.camera.lookAt(k.x, 0.75, -k.y); S.render(); }, ax); await snap('arm_' + process.env.AX); await browser.close(); process.exit(0); }
log('건너는 중 누름 →', await tapAt(0.6, -3, 0.05)); log('', await run(7));
log('8 건너편 인도 누름 →', await tapAt(0.6, -3, 0.05)); log('', await run(5)); await snap('10_end');
await browser.close();
