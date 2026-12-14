// 수준 층 둘째 · 셋째와 잇기(일과표 카드 → 횡단보도 → 선생님 「오늘 한 것」 → 가정 한 줄)를 진짜 누르기로 본다. 올라간 주소에서도, 작업 폴더에서도 돈다.
//   PLAYWRIGHT=<감쌈 경로> node special/scenes/crossing/tools/g3.mjs <찍을 폴더> [base=https://www.keduclass.com] [size=1366x768] [only=l2|l3|chain]
import { createRequire } from 'node:module';
import { readFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../..');
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const args = process.argv.slice(2), out = args.find((a) => !a.includes('=')) || 'g3_out', opt = Object.fromEntries(args.filter((a) => a.includes('=')).map((a) => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
await mkdir(out, { recursive: true });
const [w, h] = (opt.size || '1366x768').split('x').map(Number), base = opt.base || 'http://sp.test', tag = `${w}x${h}`, SP = `${base}/special`;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.css': 'text/css', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log(`${ok ? '통과' : '실패'} ${tag} ${t}`); };
const browser = await pw.chromium.launch({ headless: true, args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', '--mute-audio'] });
async function tab() {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  if (!opt.base) await page.route('http://sp.test/**', async (route) => { let p = decodeURIComponent(new URL(route.request().url()).pathname); if (p.endsWith('/')) p += 'index.html';
    try { await route.fulfill({ body: await readFile(path.join(root, p)), contentType: TYPES[path.extname(p)] || 'application/octet-stream' }); } catch { await route.fulfill({ status: 404, body: 'nope' }); } });
  page.on('pageerror', (e) => { bad++; console.log('  [오류]', e.message.slice(0, 400)); });
  return page;
}
const live = (page) => page.waitForFunction(() => window.__cx && window.__cx().live, null, { timeout: 180000 });
const want = (k) => !opt.only || opt.only === k;

// ── 수준 층 둘째: 곳을 찾아 누른다. 어른은 손을 잡지 않고 한 걸음 뒤에
if (want('l2')) {
  const page = await tab(), cx = () => page.evaluate(() => window.__cx()), sleep = (ms) => page.waitForTimeout(ms), snap = (n) => page.screenshot({ path: path.join(out, `${tag}_${n}.jpg`), type: 'jpeg', quality: 85 });
  await page.goto(`${SP}/scenes/crossing/?mode=child&level=2&mute=1&card=off`, { waitUntil: 'commit' }); await live(page); for (let i = 0; i < 60 && !((await cx()).t > 0.3); i++) await sleep(200);      // 그리기가 고르게 돌아 장면이 흐르기 시작한 뒤에
  let c = await cx(); const back = Math.hypot(c.ad[0] - c.kid[0], c.ad[1] - c.kid[1]);
  // 다른 곳(하늘)을 누르면 나아가지 않고 누를 곳이 밝아질 뿐
  await page.mouse.click(w * 0.5, h * 0.06); await sleep(700); c = await cx(); say(c.step === 1 && !c.busy && c.level >= 1, `다른 곳을 누르면 그대로 있고 누를 곳이 밝아진다(단계 ${c.step} · 도움 ${c.level})`); await snap('l2_other');
  const noAim = []; let g = 0, maxGrip = 0;
  while (!(c = await cx()).done && g++ < 500) { maxGrip = Math.max(maxGrip, c.grip);
    if (!c.busy && c.step !== 3) { if (c.aim) { await page.mouse.click(c.aim[0], c.aim[1]); await sleep(500); const k = await cx(); if (k.busy && [2, 5, 7].includes(c.step)) { await sleep(1500); await snap(`l2_step${c.step}`); } } else if (!noAim.includes(c.step)) noAim.push(c.step); }
    await sleep(300); }
  say(c.done && !noAim.length, `둘째 층: 눌러야 할 곳을 찾아 눌러 끝까지(누를 곳이 화면 밖이던 단계 ${noAim.length ? noAim.join(',') : '없음'})`);
  say(maxGrip < 0.05 && back > 0.6, `둘째 층: 어른은 손을 잡지 않고(${maxGrip}) 한 걸음 뒤(${back.toFixed(2)}m)`);
  await page.close();
}
// ── 수준 층 셋째: 초록 불이 깜빡이는 날. 「건너기」를 골라도 그대로, 「기다리기」를 고르면 다음 초록 불에 건넌다
if (want('l3')) {
  const page = await tab(), cx = () => page.evaluate(() => window.__cx()), sleep = (ms) => page.waitForTimeout(ms), snap = (n) => page.screenshot({ path: path.join(out, `${tag}_${n}.jpg`), type: 'jpeg', quality: 85 });
  await page.goto(`${SP}/scenes/crossing/?mode=child&level=3&blink=1&mute=1`, { waitUntil: 'commit' }); await live(page); await sleep(600);
  say(!(await page.evaluate(() => document.querySelector('#g-card').classList.contains('on') || document.querySelector('#g-mini').classList.contains('on'))), '셋째 층: 할 일 카드가 처음부터 없다');
  let c, g = 0, asked = false, stay = null, again = false;
  while (!(c = await cx()).done && g++ < 700) {
    if (c.choose === 'ask' && !asked) { asked = true; await sleep(900); await snap('l3_choose'); await page.locator('#choose button[data-k="cross"]').click(); await sleep(1500); stay = await cx(); await snap('l3_cross'); await page.locator('#choose button[data-k="wait"]').click(); await sleep(1200); const k = await cx(); again = k.step === 3; await snap('l3_wait'); continue; }
    if (!c.busy && c.step !== 3 && c.choose !== 'ask') { if (c.aim) await page.mouse.click(c.aim[0], c.aim[1]); else await page.mouse.click(w * 0.5, h * 0.45); }
    await sleep(350); }
  say(asked && stay && stay.step === 7 && stay.kid[1] < -11.5 && stay.choose === 'ask', `셋째 층: 깜빡일 때 그림 둘이 뜨고, 「건너기」를 눌러도 아이는 인도에 그대로(${stay && stay.kid})`);
  say(again && c.done && /wait$/.test(c.chose), `셋째 층: 「기다리기」를 고르면 다시 기다렸다가(다음 초록 불) 끝까지 · 고른 것 ${c.chose}`);
  await page.close();
}
// ── 잇기: 일과표의 「길 건너기」 카드 → 횡단보도 → 돌아오기 → 선생님 「오늘 한 것」 → 가정 한 줄
if (want('chain')) {
  const page = await tab(), cx = () => page.evaluate(() => window.__cx()), sleep = (ms) => page.waitForTimeout(ms), snap = (n) => page.screenshot({ path: path.join(out, `${tag}_${n}.jpg`), type: 'jpeg', quality: 85 });
  await page.goto(`${SP}/tools/schedule/?sense=mid&cards=arrive,crossing,lunch&at=1&mute=1`, { waitUntil: 'load' }); await sleep(9000); await snap('c1_schedule');
  for (const [x, y] of [[0.5, 0.5], [0.5, 0.4], [0.42, 0.5], [0.58, 0.5], [0.5, 0.6]]) { if (/scenes\/crossing/.test(page.url())) break; await page.mouse.click(w * x, h * y); await sleep(4500); }
  say(/scenes\/crossing\/\?mode=child&ease=one&from=schedule/.test(page.url()), `일과표의 「길 건너기」 카드를 누르면 횡단보도로 간다 → ${page.url().replace(base, '')}`);
  await live(page); await sleep(500); await snap('c2_crossing');
  let c, g = 0; while (!(c = await cx()).done && g++ < 600) { if (!c.busy && c.step !== 3) await page.mouse.click(w * 0.5, h * 0.45); await sleep(400); }
  say(c.done, '일과표에서 온 횡단보도를 끝까지'); await sleep(3000); await snap('c3_end');
  await page.locator('#end button').nth(1).click(); await sleep(7000); const cardAt = await page.evaluate(() => new URLSearchParams(location.search).get('at'));
  say(/tools\/schedule\//.test(page.url()) && cardAt === '2', `「돌아가기」 → 일과표로 돌아와 「길 건너기」 카드가 끝 주머니로 가고 다음 카드(${cardAt}번째)로 ${page.url().replace(base, '').slice(0, 90)}`); await snap('c4_back');
  await page.goto(`${SP}/teacher/#byeol`, { waitUntil: 'load' }); await sleep(1500);
  const t = await page.evaluate(() => ({ h: document.querySelector('#o-done h3')?.textContent || '', n: document.querySelectorAll('#o-done .strip li').length, sum: document.querySelector('#o-done .sum')?.textContent || '', names: [...document.querySelectorAll('#o-done .strip li b')].map((b) => b.textContent) }));
  await page.locator('#o-done').scrollIntoViewIfNeeded(); await snap('c5_teacher');
  say(/횡단보도/.test(t.h) && t.n === 8 && /^길 건너기: /.test(t.sum), `선생님 「오늘 한 것」: ${t.h} · 띠 ${t.n}칸 · 「${t.sum.trim().slice(0, 60)}」`);
  await page.locator('#s-open').click(); await sleep(500); const line = await page.locator('#s-line').inputValue(), tr = await page.locator('#s-try').inputValue(); await snap('c6_send');
  say(line === '오늘 횡단보도 건너기를 연습했어요. 초록 불을 기다렸다가 건넜어요.' && /초록 불이야/.test(tr), `가정에 보낼 한 줄 「${line}」 / 해 볼 것 「${tr}」`);
  await page.locator('#s-go').click(); await sleep(500); await page.goto(`${SP}/family/`, { waitUntil: 'load' }); await sleep(1500);
  const f = await page.evaluate(() => ({ line: document.querySelector('#line').textContent, tr: document.querySelector('#try').textContent, pic: document.querySelector('#pic').getAttribute('src') })); await snap('c7_family');
  say(f.line === line && /crossing/.test(f.pic) && !/도움|혼자|밝혀|발자국/.test(f.line + f.tr), `가정 화면: 「${f.line}」 · 그림 ${f.pic}`);
  // 진짜 길로
  await page.goto(`${SP}/scenes/crossing/real/`, { waitUntil: 'load' }); await sleep(800); const must = await page.locator('.must').textContent(); await snap('c8_real');
  await page.locator('.tabs button[data-t="field"]').click(); await sleep(400); const now = await page.locator('#f-cap').textContent(), nx = await page.locator('#f-ncap').textContent(); await snap('c9_real_field');
  say(/반드시 어른이 손을 잡고/.test(must) && now === '노란 줄 앞에 서요' && nx === '신호등을 봐요', `진짜 길로: 맨 위 「${must}」 · 길에서 지금 「${now}」 다음 「${nx}」`);
  await page.close();
}
await browser.close();
console.log(bad ? `실패 ${bad}` : `${tag} 모두 통과`);
process.exit(bad ? 1 : 0);
