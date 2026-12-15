// 잇기 확인(진짜 누르기): 일과표 카드 → 버스 → 끝 화면의 「돌아가기」 → 일과표 → 선생님 「오늘 한 것」 → 가정에 보내기 → 가정 한 줄.
//   PLAYWRIGHT=<감쌈 경로> node special/scenes/bus/tools/link.mjs <out_dir> [base=https://www.keduclass.com] [size=1366x768]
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
// 1) 일과표: 지금 카드(버스)를 누른다
await page.goto(`${base}/special/tools/schedule/?sense=mid&cards=arrive,study,bus,lunch,home&at=2`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(4500); await shot('1_schedule');
{ let went = false; const t0 = Date.now();
  for (const [fx, fy] of [[0.5, 0.45], [0.5, 0.55], [0.5, 0.35], [0.42, 0.45], [0.58, 0.45], [0.5, 0.65], [0.35, 0.5], [0.65, 0.5]]) { if (went) break; await page.mouse.click(W * fx, H * fy); for (let i = 0; i < 10 && !went; i++) { await page.waitForTimeout(500); went = /scenes\/bus\//.test(page.url()); } if (Date.now() - t0 > 60000) break; }
  say(went, '일과표에서 버스 카드를 누르면 버스 장면으로 간다: ' + page.url().replace(base, '')); }
// 2) 버스: 쉬운 누르기로 끝까지(화면 가운데를 누른다. 카드도 한 번 누르면 된다), 끝 화면의 「돌아가기」
await page.waitForFunction(() => window.__cl && window.__cl().live, null, { timeout: 120000 });
const st = () => page.evaluate(() => window.__cl());
{ const t0 = Date.now(); let s = await st();
  while (Date.now() - t0 < 400000 && !(s.done && s.end)) {
    if (s.intro) { await page.click('#intro [data-m="child"]'); await page.waitForTimeout(1000); }
    else if (s.card) { await page.click('#g-card button', { timeout: 1500 }).catch(() => {}); await page.waitForTimeout(600); }
    else if (s.wait && s.ready && !s.busy) { await page.mouse.click(W * 0.5, H * 0.56); await page.waitForTimeout(900); }
    await page.waitForTimeout(400); s = await st(); }
  say(s.done && s.end, `버스를 끝까지 했다(쉬운 누르기) · 노란 선 앞 ${s.lineBad} · 찻길 ${s.road} · 앉기 전에 움직임 ${s.unseated} · 벨 ${s.bellRings}번`); await page.waitForTimeout(1200); await shot('3_end');
  await page.click('#end button:nth-of-type(2)'); await page.waitForTimeout(4000);
  say(/tools\/schedule\//.test(page.url()) && /bus/.test(page.url()), '끝 화면의 「돌아가기」가 일과표로 돌아간다: ' + page.url().replace(base, '')); await shot('4_schedule_back'); }
// 3) 선생님 화면 → 가정에 보내기 → 가정 화면
await page.goto(`${base}/special/teacher/#byeol`); await page.waitForTimeout(2500);
{ const done = (await page.locator('#o-done').innerText().catch(() => '')).replace(/\s+/g, ' '); await page.locator('#o-done').scrollIntoViewIfNeeded().catch(() => {}); await shot('5_teacher');
  say(/방금 버스에서/.test(done) && /버스: 버스가 멈출 때까지 기다렸다가 탔어요\. 카드를 스스로 댔어요\. 벨을 제때 한 번 눌렀어요\./.test(done), '선생님 「오늘 한 것」: ' + done.slice(0, 300));
  await page.click('#s-open'); await page.waitForTimeout(600); const line = await page.inputValue('#s-line'), tr = await page.inputValue('#s-try'); await shot('6_send');
  say(/오늘 버스 타고 가기를 연습했어요\. 벨을 한 번 누르고 기다렸어요\./.test(line) && /번호를 종이에 크게 적어/.test(tr), '보낼 글: ' + line + ' / ' + tr);
  say(!/도움|못|오래|밝혀|본보기/.test(line + tr), '가정으로 가는 글에 못한 것 · 도움의 이름이 없다');
  await page.click('#s-go'); await page.waitForTimeout(700);
  await page.goto(`${base}/special/family/`); await page.waitForTimeout(2200); const fl = await page.locator('#line').innerText().catch(() => ''), ft = await page.locator('#try').innerText().catch(() => ''), pic = await page.locator('#pic').getAttribute('src').catch(() => ''); await shot('7_family');
  say(/버스 타고 가기/.test(fl) && /bus/.test(pic || ''), '가정 화면: ' + fl + ' / ' + ft + ' · 그림 ' + pic); }
console.log(bad.length ? '문제 ' + bad.length + ': ' + bad.join(' / ') : '모두 통과'); await browser.close(); process.exit(bad.length ? 1 : 0);
