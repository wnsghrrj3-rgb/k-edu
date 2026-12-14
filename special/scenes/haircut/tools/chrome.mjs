// 화면 위에 얹은 것들을 진짜 누르기로 확인: 쉬기 · 어른 손잡이(꾹) · 「오늘 하는 것」 · 물어보기 · 끝 화면의 단추 둘.
//   PLAYWRIGHT=<감쌈 경로> node special/scenes/haircut/tools/chrome.mjs <out_dir> [base=https://www.keduclass.com] [size=1366x768]
import { createRequire } from 'node:module';
import { readFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../..');
const out = process.argv[2]; await mkdir(out, { recursive: true });
const A = Object.fromEntries(process.argv.slice(3).map((a) => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.css': 'text/css', '.mp3': 'audio/mpeg' };
const [W, H] = (A.size || '1366x768').split('x').map(Number);
const browser = await pw.chromium.launch({ headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', '--mute-audio'] });
const page = await browser.newPage({ viewport: { width: W, height: H } });
const bad = []; page.on('pageerror', (e) => bad.push('오류 ' + e.message.slice(0, 200)));
if (!A.base) await page.route('http://sp.test/**', async (route) => { let p = decodeURIComponent(new URL(route.request().url()).pathname); if (p.endsWith('/')) p += 'index.html';
  try { await route.fulfill({ body: await readFile(path.join(root, p)), contentType: TYPES[path.extname(p)] || 'application/octet-stream' }); } catch { await route.fulfill({ status: 404, body: 'nope' }); } });
const base = A.base || 'http://sp.test';
const st = () => page.evaluate(() => window.__hc());
const shot = (n) => page.screenshot({ path: path.join(out, `chrome_${n}.jpg`), type: 'jpeg', quality: 82 });
const say = (ok, t) => { console.log((ok ? '통과 ' : '실패 ') + t); if (!ok) bad.push(t); };
const tapOn = async (until, max = 90) => { const t0 = Date.now(); while (Date.now() - t0 < max * 1000) { const s = await st(); if (until(s)) return s; if (!s.busy && !s.waiting && s.band == null && !s.done) await page.mouse.click(W * 0.5, H * 0.56); await page.waitForTimeout(400); } return st(); };
await page.goto(`${base}/special/scenes/haircut/?ask=always&text=sentence`, { waitUntil: 'commit' });
await page.waitForFunction(() => document.body.classList.contains('live') && window.__hc, null, { timeout: 120000 });
await page.click('#intro [data-m="child"]'); await page.waitForTimeout(1500);
// 1) 어른 손잡이: 짧게 누르면 쪽지만, 꾹 누르면 선반과 판
{ const b = await page.locator('#peg').boundingBox(); const x = b.x + b.width / 2, y = b.y + b.height / 2;
  await page.mouse.click(x, y); await page.waitForTimeout(300); const tip = await page.evaluate(() => document.getElementById('tip').classList.contains('on') && !document.getElementById('shelf').classList.contains('on'));
  say(tip, '어른 손잡이를 짧게 누르면 쪽지만 뜬다');
  await page.mouse.move(x, y); await page.mouse.down(); await page.waitForTimeout(900); await page.mouse.up(); await page.waitForTimeout(500);
  const open = await page.evaluate(() => document.getElementById('shelf').classList.contains('on') && document.getElementById('g-panel').classList.contains('on'));
  say(open, '꾹 누르면 선반과 「보이는 것」 판이 열린다'); await shot('1_shelf');
  const before = (await st()).steps; await page.click('#g-panel button[data-k="haircut"][data-v="both"]'); await page.waitForTimeout(300); const after = (await st()).steps;
  say(before === 7 && after === 8, `「오늘 하는 것」을 가위와 기계로 바꾸면 순서 띠가 ${before}칸에서 ${after}칸이 된다`);
  await page.click('#g-panel button[data-k="haircut"][data-v="cut"]'); await page.waitForTimeout(300); say((await st()).steps === 7, '가위만으로 되돌리면 7칸');
  await page.click('#shelf [data-a="close"]'); await page.waitForTimeout(400); say(!(await page.evaluate(() => document.getElementById('shelf').classList.contains('on'))), '닫기를 누르면 선반이 닫힌다'); }
// 2) 물어보기: 아이가 묻고 미용사가 대답한다
{ await tapOn((s) => s.id === 'wait' && s.waiting, 60);
  const has = await page.locator('#g-ask').isVisible(); if (has) { await page.click('#g-ask'); await page.waitForTimeout(3200); }
  const bubs = await page.evaluate(() => [...document.querySelectorAll('.g-bub')].map((e) => e.textContent)); await shot('2_ask');
  say(has && bubs.some((t) => /기다려요|끝나면/.test(t)), '기다리는 동안 물어보기를 누르면 묻는 말과 대답이 뜬다: ' + bubs.join(' / ')); }
// 3) 쉬기: 쉬는 동안은 시간이 흐르지 않는다
{ const s0 = await tapOn((s) => s.band != null && s.band > 0.1, 150); await page.click('#rest'); await page.waitForTimeout(600); const a = await st(); await page.waitForTimeout(2500); const b = await st(); await shot('3_rest');
  say(a.resting && a.band === b.band && s0.band != null, `쉬기를 누르면 쉬는 화면이 되고 띠가 멈춘다(${a.band}→${b.band})`);
  await page.mouse.click(W * 0.5, H * 0.5); await page.waitForTimeout(2000); const c = await st(); say(!c.resting && c.band > b.band, `쉬는 화면을 누르면 돌아와 이어진다(${c.band})`); }
// 4) 끝 화면: 한 번 더 · 돌아가기
{ const e = await tapOn((s) => s.done && s.end, 150); await page.waitForTimeout(1200); await shot('4_end'); say(e.done && e.end, '끝 화면이 뜬다');
  const txt = await page.evaluate(() => document.getElementById('end').textContent); say(/진짜 미용실은 화면과 다릅니다/.test(txt), '끝 화면에 「진짜 미용실은 화면과 다릅니다」 한 줄이 있다');
  await page.click('#end button:nth-of-type(1)'); await page.waitForTimeout(1500); const r = await st(); say(!r.done && r.id === 'greet' && !r.end, '「한 번 더」를 누르면 처음(가게 앞)으로 돌아간다'); await shot('5_again');
  await tapOn((s) => s.id === 'greet' && s.sub === 1 && !s.busy, 40);
  const b = await page.locator('#peg').boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.waitForTimeout(900); await page.mouse.up(); await page.waitForTimeout(500);
  await page.click('#shelf [data-a="exit"]'); await page.waitForTimeout(2500); say(/\/special\/scenes\/(index\.html)?(\?.*)?$/.test(page.url()), '선반의 「나가기」가 장면 고르는 곳으로 간다: ' + page.url().replace(base, '')); }
console.log(bad.length ? '문제 ' + bad.length : '모두 통과'); await browser.close(); process.exit(bad.length ? 1 : 0);
