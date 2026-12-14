// 올라간 주소에서 진짜 누르기로 끝까지 가 본다(?shot 없이 · 크롬 · 진짜 마우스 · 소리 끔).
//   PLAYWRIGHT=<감쌈 경로> node special/scenes/clinic/tools/live.mjs <out_dir> <이름> [쿼리] [VIEW=1366x768] [BASE=https://…/special/scenes/clinic/]
//   환경: ASK=1(도구 앞에서 물어보기를 한 번) · PEG=1(어른 손잡이 꾹) · MODE=explain(소개 판에서 설명과 함께) · STOP=단계이름(그 단계에서 「잠깐만요」를 한 번 누른다) · REST=1(쉬기를 한 번) · MAX=초 · UNTIL=sit(그 단계까지만)
// 누를 곳은 화면이 알려 주는 자리(window.__cl().at)를 진짜 마우스로 누른다. 단추(「이제 해도 돼요」 · 소개 판 · 할 일 카드)는 그 단추를 누른다.
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const [out, name, query = ''] = process.argv.slice(2); await mkdir(out, { recursive: true });
const base = process.env.BASE || 'https://www.keduclass.com/special/scenes/clinic/', [W, H] = (process.env.VIEW || '1366x768').split('x').map(Number), MAX = +(process.env.MAX || 420);
const browser = await pw.chromium.launch({ headless: true, channel: process.env.CHANNEL || undefined, args: ['--use-gl=angle', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
const page = await browser.newPage({ viewport: { width: W, height: H } });
if (base.startsWith('http://sp.test/')) { const { readFile } = await import('node:fs/promises'), { fileURLToPath } = await import('node:url'), root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..'), TY = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.css': 'text/css', '.mp3': 'audio/mpeg' };
  await page.route('http://sp.test/**', async (route) => { let p = decodeURIComponent(new URL(route.request().url()).pathname); if (p.endsWith('/')) p += 'index.html'; try { await route.fulfill({ body: await readFile(path.join(root, p)), contentType: TY[path.extname(p)] || 'application/octet-stream' }); } catch { await route.fulfill({ status: 404, body: 'nope' }); } }); }
const errs = []; page.on('pageerror', (e) => errs.push(e.message.slice(0, 200))); page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text().slice(0, 200)); });
const bad404 = []; page.on('response', (r) => { if (r.status() >= 400) bad404.push(r.url().replace(/^https?:\/\/[^/]+/, '') + ' ' + r.status()); });
const t0 = Date.now(); await page.goto(base + (query ? '?' + query : ''), { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => { const p = document.getElementById('poster'); return p && p.complete && p.naturalWidth > 0; }, null, { timeout: 60000 }); const posterAt = ((Date.now() - t0) / 1000).toFixed(1);
await page.waitForFunction(() => window.__cl && window.__cl().live, null, { timeout: 120000 });
const ready = ((Date.now() - t0) / 1000).toFixed(1); let n = 0; const log = [], shots = [];
const snap = async (tag) => { const f = `${name}_${String(++n).padStart(2, '0')}_${tag}.jpg`; await page.screenshot({ path: path.join(out, f), type: 'jpeg', quality: 80 }); shots.push(f); };
await snap('start');
let last = '', clicks = 0, stopped = false, rested = false, pegged = false, asked = false, seen = new Set(), st;
while ((Date.now() - t0) / 1000 < MAX) {
  st = await page.evaluate(() => window.__cl());
  if (!(st.gate >= 2)) { await page.mouse.click(W / 2, H / 2); await page.waitForTimeout(1500); await snap("still"); break; }
  if (st.end) { await page.waitForTimeout(1200); await snap('end'); break; }
  if (process.env.UNTIL && st.id === process.env.UNTIL && st.wait) { await snap('until_' + st.id); break; }
  const key = st.id + ':' + (st.wait || '') + (st.bandOn ? ':band' : '');
  if (st.intro) { await snap('intro'); await page.click(`#intro [data-m="${process.env.MODE || 'child'}"]`); clicks++; await page.waitForTimeout(1200); continue; }
  if (st.card) { await page.waitForTimeout(900); await snap('card'); await page.click('#g-card button', { timeout: 1500 }).then(() => { clicks++; log.push('할 일 카드 누름'); }).catch(() => log.push('할 일 카드가 저절로 접힘')); await page.waitForTimeout(700); continue; }
  if (st.choosing) { await snap('choose'); await page.click('#choose button'); clicks++; await page.waitForTimeout(700); continue; }
  if (process.env.REST && !rested && st.id === 'wait') { rested = true; await page.click('#rest'); await page.waitForTimeout(800); await snap('rest'); await page.mouse.click(W / 2, H / 2); clicks += 2; await page.waitForTimeout(700); continue; }
  if (process.env.PEG && !pegged && st.id === 'sit' && st.wait) { pegged = true; const b = await page.locator('#peg').boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.waitForTimeout(900); await page.mouse.up(); await page.waitForTimeout(700); const o = await page.evaluate(() => window.__cl().shelf); log.push(`어른 손잡이 꾹 → 선반 ${o}`); await snap('peg'); await page.click('#shelf [data-a="close"]').catch(async () => { await page.mouse.down(); await page.mouse.up(); }); clicks += 2; await page.waitForTimeout(600); continue; }
  if (st.bandOn && !seen.has(key)) { seen.add(key); await page.waitForTimeout(900); await snap('band_' + st.id);
    if (process.env.STOP === st.id && !stopped && st.stopOn) { stopped = true; await page.click('#stop'); clicks++; await page.waitForTimeout(1800); const p = await page.evaluate(() => window.__cl()); log.push(`잠깐만요 → 멈춤 ${p.paused} 띠 ${p.band}`); await page.waitForTimeout(1500); const p2 = await page.evaluate(() => window.__cl()); log.push(`멈춘 동안 띠 ${p2.band}`); await snap('paused'); await page.click('#stop'); clicks++; } continue; }
  if (process.env.ASK && !asked && st.wait === 'ok' && st.okOn) { asked = true; let on = false; for (let k = 0; k < 40 && !on; k++) { on = await page.evaluate(() => { const b = document.querySelector('#g-ask'); if (!b) return false; const c = getComputedStyle(b), r = b.getBoundingClientRect(); return r.width > 10 && +c.opacity > 0.5 && c.visibility !== 'hidden' && c.pointerEvents !== 'none'; }); if (!on) await page.waitForTimeout(500); }
    if (on) { const b = page.locator('#g-ask'), t = (await b.getAttribute('aria-label')) || ''; await b.click(); clicks++; await page.waitForTimeout(2600); await snap('ask'); await page.waitForTimeout(4200); log.push('물어보기 누름: ' + t); } else log.push('물어보기 단추가 안 보임'); continue; }
  if (st.wait && !st.busy) {
    if (key !== last) { last = key; await page.waitForTimeout(700); await snap(st.id + '_' + st.wait); st = await page.evaluate(() => window.__cl()); }
    if (st.wait === 'ok') { if (st.okOn) { await page.click('#okbtn'); clicks++; log.push(`${st.id}: 「이제 해도 돼요」 누름`); } }
    else if (st.at) { await page.mouse.click(st.at[0], st.at[1]); clicks++; log.push(`${st.id}: ${st.wait} 누름 (${st.at.map((v) => Math.round(v)).join(',')})`); }
    await page.waitForTimeout(900); continue; }
  await page.waitForTimeout(350);
}
st = await page.evaluate(() => window.__cl());
if (process.env.AFTER && st.end) {      // 잇기: 같은 창에서 선생님 「오늘 한 것」 → 가정에 보내기 → 가정 한 줄
  await page.goto(new URL('../../teacher/#byeol', base).href); await page.waitForTimeout(2500);
  const done = await page.locator('#o-done').innerText().catch(() => ''); log.push('선생님 화면: ' + done.replace(/\s+/g, ' ').slice(0, 260)); await page.locator('#o-done').scrollIntoViewIfNeeded().catch(() => {}); await snap('teacher');
  if (await page.locator('#s-open').isVisible().catch(() => false)) { await page.click('#s-open'); await page.waitForTimeout(600); log.push('보낼 글: ' + await page.inputValue('#s-line') + ' / ' + await page.inputValue('#s-try')); await snap('send'); await page.click('#s-go'); await page.waitForTimeout(600);
    await page.goto(new URL('../../family/', base).href); await page.waitForTimeout(2000); log.push('가정 화면: ' + (await page.locator('#line').innerText().catch(() => '')) + ' / ' + (await page.locator('#try').innerText().catch(() => ''))); await snap('family'); }
}
console.log(`[${name}] ${W}x${H} 먼저 까는 그림 ${posterAt}초 · 움직이는 화면 ${ready}초 · 누름 ${clicks} · 끝 ${st.done} · 끝 화면 ${st.end} · 단계 ${st.id} · 관문 ${st.gate} · 걸린 ${((Date.now() - t0) / 1000).toFixed(0)}초`);
for (const l of log) console.log('   ', l);
if (errs.length) console.log('    오류:', [...new Set(errs)].join(' | '));
if (bad404.length) console.log('    못 받은 것:', [...new Set(bad404)].join(' | '));
console.log('    그림:', shots.join(' '));
await browser.close();
