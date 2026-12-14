// 진짜 누르기로 처음부터 끝까지(?shot 없이, 시간은 진짜로 흐른다). 올라간 주소에서도, 작업 폴더에서도 돈다.
//   PLAYWRIGHT=<감쌈 경로> node special/scenes/crossing/tools/live.mjs <찍을 폴더> [base=https://www.keduclass.com] [size=1366x768] [query=level=2] [mode=child|explain] [back=1]
//   base 를 주지 않으면 작업 폴더의 파일을 바로 띄운다. 화면 없는 크롬이 이 컴퓨터의 그래픽 카드로 그린다.
// 보는 것: 3초 안에 화면(먼저 까는 그림) · 탭 제목 · 처음 5초의 차 · 빨간 불에 마구 누르기 · 단계마다 한 장 · 끝 화면의 단추
import { createRequire } from 'node:module';
import { readFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../..');
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const args = process.argv.slice(2), out = args.find((a) => !a.includes('=')) || 'live_out', opt = Object.fromEntries(args.filter((a) => a.includes('=')).map((a) => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
await mkdir(out, { recursive: true });
const [w, h] = (opt.size || '1366x768').split('x').map(Number), base = opt.base || 'http://sp.test', mode = opt.mode || 'child', tag = `${w}x${h}${opt.tag ? '_' + opt.tag : ''}`;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.css': 'text/css', '.mp3': 'audio/mpeg' };
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log(`${ok ? '통과' : '실패'} ${tag} ${t}`); };
const browser = await pw.chromium.launch({ headless: true, args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', '--mute-audio'] });
const page = await browser.newPage({ viewport: { width: w, height: h } });
if (!opt.base) await page.route('http://sp.test/**', async (route) => { let p = decodeURIComponent(new URL(route.request().url()).pathname); if (p.endsWith('/')) p += 'index.html';
  try { await route.fulfill({ body: await readFile(path.join(root, p)), contentType: TYPES[path.extname(p)] || 'application/octet-stream' }); } catch { await route.fulfill({ status: 404, body: 'nope' }); } });
page.on('pageerror', (e) => { bad++; console.log('  [오류]', e.message.slice(0, 400)); });
page.on('console', (m) => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) console.log('  [콘솔]', m.text().slice(0, 300)); });
const snap = (name) => page.screenshot({ path: path.join(out, `${tag}_${name}.jpg`), type: 'jpeg', quality: 85 });
const cx = () => page.evaluate(() => (window.__cx ? window.__cx() : null));
const sleep = (ms) => page.waitForTimeout(ms);
const url = `${base}/special/scenes/crossing/?mute=1${opt.query ? '&' + opt.query : ''}`;
const t0 = Date.now(); await page.goto(url, { waitUntil: 'commit' });
// 3초 안에 화면: 먼저 까는 그림이 다 받아져 보인다
await page.waitForFunction(() => { const p = document.getElementById('poster'); return p && p.complete && p.naturalWidth > 0; }, null, { timeout: 30000 });
const tPoster = (Date.now() - t0) / 1000; await snap('00_first'); say(tPoster <= 3, `들어가서 그림이 보이기까지 ${tPoster.toFixed(1)}초`);
await page.waitForFunction(() => window.__cx && window.__cx().live, null, { timeout: 180000 }); console.log(`     ${tag} 3D 가 뜨기까지 ${((Date.now() - t0) / 1000).toFixed(1)}초`);
say(!/ready/.test(await page.title()), `탭 제목 「${await page.title()}」`);
// 소개 판에서 방식을 고른다(진짜 누르기)
const pick = page.locator(`#intro button[data-m="${mode}"]`); say(await pick.isVisible(), '소개 판이 뜬다'); await snap('01_intro'); await pick.click(); await sleep(400);
// 처음 5초: 아이 쪽 차선에 가까운 차가 없다
let near = 1e9; for (let i = 0; i < 10; i++) { await sleep(500); const c = await cx(); near = Math.min(near, c.nearLane); } say(near >= 12, `처음 5초 아이 쪽 차선의 가장 가까운 차 ${near}m`); await snap('02_start');
// 빨간 불에 마구 누르기: 가운데 넓은 곳 아무 데나. 길로 나서지 않아야 한다
const roadY = -11.5; let inRoad = 0, taps = 0, c = await cx();
const mash = async () => { await page.mouse.click(w * (0.14 + Math.random() * 0.72), h * (0.14 + Math.random() * 0.56)); taps++; };
const seen = new Set();
for (let i = 0; i < 700 && c.ped !== 'green'; i++) { await mash(); await sleep(140); c = await cx(); if (c.kid[1] > roadY - 0.05) inRoad++; const k = `${c.step}${c.busy ? 'b' : ''}`; if (!seen.has(k) && c.step <= 3) { seen.add(k); if (c.step === 2 && c.busy) { await sleep(2200); await snap('03_signal'); } if (c.step === 3) { await sleep(600); await snap('04_wait'); } } }
say(c.ped === 'green' && inRoad === 0, `빨간 불 동안 마구 누름 ${taps}번(빨간 불에 누른 것으로 센 횟수 ${c.red}): 찻길에 들어간 적 ${inRoad}`);
await sleep(1200); await snap('05_green');
// 그다음은 가운데를 한 번씩 눌러 끝까지. 수준 층 2 · 3 은 눌러야 할 곳을 찾아 누른다
const spot = () => page.evaluate(() => { const c = window.__cx(); return c.aim || null; });
const press = async () => { const a = await spot(); if (a) await page.mouse.click(a[0], a[1]); else await page.mouse.click(w * 0.5, h * 0.45); };
let last = 0, guard = 0;
while (!(c = await cx()).done && guard++ < 900) {
  if (c.choose === 'ask') { await sleep(800); await snap('07_choose'); await page.locator('#choose button[data-k="cross"]').click(); await sleep(1200); const k = await cx(); say(k.kid[1] < roadY && k.step === 7, `깜빡일 때 「건너기」를 눌러도 아이는 그대로(${k.kid})`); await snap('07_choose_cross'); await page.locator('#choose button[data-k="wait"]').click(); await sleep(600); continue; }
  if (c.step !== last && !c.busy) { last = c.step; }
  if (!c.busy && c.step !== 3) { await press(); await sleep(300); const k = await cx(); if (k.busy && [5, 6, 7].includes(k.step)) { await sleep(k.step === 7 ? 3500 : 2600); await snap(`0${k.step + 1}_step${k.step}`); } }
  await sleep(350);
}
say(c.done, `끝까지 감(${guard}번 살핌)`); await sleep(3500); await snap('10_end');
const ends = await page.locator('#end button').count(); say(ends === 2 && await page.locator('#realline').isVisible(), `끝 화면: 그림 단추 ${ends}개와 「진짜 길은 다릅니다」 한 줄`);
if (opt.back) { await page.locator('#end button').nth(1).click(); await sleep(2500); console.log(`     ${tag} 돌아가기 → ${page.url()}`); await snap('11_back'); }
await browser.close();
console.log(bad ? `실패 ${bad}` : `${tag} 모두 통과`);
process.exit(bad ? 1 : 0);
