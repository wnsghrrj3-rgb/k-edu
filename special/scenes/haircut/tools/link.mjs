// 잇기 확인(진짜 누르기): 일과표 카드 → 미용실 → 끝 화면의 「돌아가기」 → 일과표 → 선생님 「오늘 한 것」 → 가정에 보내기 → 가정 한 줄.
//   PLAYWRIGHT=<감쌈 경로> node special/scenes/haircut/tools/link.mjs <out_dir> [base=https://www.keduclass.com] [size=1366x768]
import { createRequire } from 'node:module';
import { readFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../..');
const out = process.argv[2]; await mkdir(out, { recursive: true });
const A = Object.fromEntries(process.argv.slice(3).map((a) => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.css': 'text/css', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const [W, H] = (A.size || '1366x768').split('x').map(Number), base = A.base || 'http://sp.test';
const browser = await pw.chromium.launch({ headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', '--mute-audio'] });
const page = await browser.newPage({ viewport: { width: W, height: H } });
const bad = []; page.on('pageerror', (e) => bad.push('오류 ' + e.message.slice(0, 200)));
if (!A.base) await page.route('http://sp.test/**', async (route) => { let p = decodeURIComponent(new URL(route.request().url()).pathname); if (p.endsWith('/')) p += 'index.html';
  try { await route.fulfill({ body: await readFile(path.join(root, p)), contentType: TYPES[path.extname(p)] || 'application/octet-stream' }); } catch { await route.fulfill({ status: 404, body: 'nope' }); } });
const shot = (n) => page.screenshot({ path: path.join(out, `link_${n}.jpg`), type: 'jpeg', quality: 82 });
const say = (ok, t) => { console.log((ok ? '통과 ' : '실패 ') + t); if (!ok) bad.push(t); };
// 1) 일과표: 지금 카드(미용실)를 누른다
await page.goto(`${base}/special/tools/schedule/?sense=mid&cards=arrive,study,haircut,lunch,home&at=2`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(4500); await shot('1_schedule');
{ let went = false; const t0 = Date.now();
  for (const [fx, fy] of [[0.5, 0.45], [0.5, 0.55], [0.5, 0.35], [0.42, 0.45], [0.58, 0.45], [0.5, 0.65], [0.35, 0.5], [0.65, 0.5]]) { if (went) break; await page.mouse.click(W * fx, H * fy); for (let i = 0; i < 10 && !went; i++) { await page.waitForTimeout(500); went = /scenes\/haircut\//.test(page.url()); } if (Date.now() - t0 > 60000) break; }
  say(went, '일과표에서 미용실 카드를 누르면 미용실 장면으로 간다: ' + page.url().replace(base, '')); }
// 2) 미용실: 쉬운 누르기로 끝까지, 끝 화면의 「돌아가기」
await page.waitForFunction(() => document.body.classList.contains('live') && window.__hc, null, { timeout: 120000 });
const st = () => page.evaluate(() => window.__hc());
{ const t0 = Date.now(); let s = await st(), asked = false;
  while (Date.now() - t0 < 400000 && !(s.done && s.end)) {
    if (!asked && s.band != null && s.band > 0.2) { asked = true; if (await page.locator('#g-ask').isVisible().catch(() => false)) { await page.click('#g-ask'); await page.waitForTimeout(2500); await shot('2_ask_band'); } await page.click('#pause'); await page.waitForTimeout(1500); await page.click('#pause'); }
    if (!s.busy && !s.waiting && s.band == null) await page.mouse.click(W * 0.5, H * 0.56); await page.waitForTimeout(450); s = await st(); }
  say(s.done && s.end, '미용실을 끝까지 했다(쉬운 누르기)'); await page.waitForTimeout(1200); await shot('3_end');
  await page.click('#end button:nth-of-type(2)'); await page.waitForTimeout(4000);
  say(/tools\/schedule\//.test(page.url()) && /haircut/.test(page.url()), '끝 화면의 「돌아가기」가 일과표로 돌아간다: ' + page.url().replace(base, '')); await shot('4_schedule_back'); }
// 3) 선생님 화면 → 가정에 보내기 → 가정 화면
await page.goto(`${base}/special/teacher/#byeol`); await page.waitForTimeout(2500);
{ const done = (await page.locator('#o-done').innerText().catch(() => '')).replace(/\s+/g, ' '); await page.locator('#o-done').scrollIntoViewIfNeeded().catch(() => {}); await shot('5_teacher');
  say(/방금 미용실에서/.test(done) && /머리 자르기: 가위 소리를 듣고 「이제 해도 돼요」를/.test(done), '선생님 「오늘 한 것」: ' + done.slice(0, 300));
  await page.click('#s-open'); await page.waitForTimeout(600); const line = await page.inputValue('#s-line'), tr = await page.inputValue('#s-try'); await shot('6_send');
  say(/오늘 미용실에서 머리 자르기를 연습했어요/.test(line) && /싹둑싹둑/.test(tr), '보낼 글: ' + line + ' / ' + tr);
  say(!/도움|못|오래|밝혀|본보기/.test(line + tr), '가정으로 가는 글에 못한 것 · 도움의 이름이 없다');
  await page.click('#s-go'); await page.waitForTimeout(700);
  await page.goto(`${base}/special/family/`); await page.waitForTimeout(2200); const fl = await page.locator('#line').innerText().catch(() => ''), ft = await page.locator('#try').innerText().catch(() => ''), pic = await page.locator('#pic').getAttribute('src').catch(() => ''); await shot('7_family');
  say(/미용실에서 머리 자르기/.test(fl) && /haircut/.test(pic || ''), '가정 화면: ' + fl + ' / ' + ft + ' · 그림 ' + pic); }
console.log(bad.length ? '문제 ' + bad.length + ': ' + bad.join(' / ') : '모두 통과'); await browser.close(); process.exit(bad.length ? 1 : 0);
