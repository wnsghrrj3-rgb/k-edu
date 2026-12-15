// 올라간 주소에서 진짜 누르기로 끝까지 가 본다(?shot 없이 · 크롬 · 진짜 마우스 · 소리 끔).
//   PLAYWRIGHT=<감쌈 경로> node special/scenes/bus/tools/live.mjs <out_dir> <이름> [쿼리] [VIEW=1366x768] [BASE=https://…/special/scenes/bus/]
//   환경: ASK=1(물어보기를 한 번) · PEG=1(어른 손잡이 꾹) · MODE=explain · REST=1(쉬기를 한 번) · EARLY=1(문이 열리기 전에 문을 눌러 본다) · BELL10=1(벨을 누른 뒤 열 번 더) · LOUD=1(「시끄러워요」) · OTHER=door|btn(주황 버스) · IDLE=1(누르지 않는다) · AFTER=1(선생님 → 가정) · MAX=초
// 누를 곳은 화면이 알려 주는 자리(window.__cl().at)를 진짜 마우스로 누른다. 카드는 누르고 있는다. 단추(소개 판 · 할 일 카드 · 「이 버스 아니에요」)는 그 단추를 누른다.
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const [out, name, query = ''] = process.argv.slice(2); await mkdir(out, { recursive: true });
const E = process.env, base = E.BASE || 'https://www.keduclass.com/special/scenes/bus/', [W, H] = (E.VIEW || '1366x768').split('x').map(Number), MAX = +(E.MAX || 420);
const browser = await pw.chromium.launch({ headless: true, channel: E.CHANNEL || undefined, args: ['--use-gl=angle', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
const page = await browser.newPage({ viewport: { width: W, height: H } });
if (base.startsWith('http://sp.test/')) { const { readFile } = await import('node:fs/promises'), { fileURLToPath } = await import('node:url'), root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..'), TY = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.css': 'text/css', '.mp3': 'audio/mpeg' };
  await page.route('http://sp.test/**', async (route) => { let p = decodeURIComponent(new URL(route.request().url()).pathname); if (p.endsWith('/')) p += 'index.html'; try { await route.fulfill({ body: await readFile(path.join(root, p)), contentType: TY[path.extname(p)] || 'application/octet-stream' }); } catch { await route.fulfill({ status: 404, body: 'nope' }); } }); }
const errs = []; page.on('pageerror', (e) => errs.push(e.message.slice(0, 200))); page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text().slice(0, 200)); });
const bad404 = [], outside = []; page.on('response', (r) => { if (r.status() >= 400) bad404.push(r.url().replace(/^https?:\/\/[^/]+/, '') + ' ' + r.status()); });
page.on('request', (r) => { const u = r.url(); if (/^https?:/.test(u) && !u.startsWith(new URL(base).origin)) outside.push(u.slice(0, 80)); });
const t0 = Date.now(); await page.goto(base + (query ? '?' + query : ''), { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => { const p = document.getElementById('poster'); return p && p.complete && p.naturalWidth > 0; }, null, { timeout: 60000 }); const posterAt = ((Date.now() - t0) / 1000).toFixed(1);
await page.waitForFunction(() => window.__cl && window.__cl().live, null, { timeout: 120000 });
const ready = ((Date.now() - t0) / 1000).toFixed(1); let n = 0; const log = [], shots = [];
const snap = async (tag) => { const f = `${name}_${String(++n).padStart(2, '0')}_${tag}.jpg`; await page.screenshot({ path: path.join(out, f), type: 'jpeg', quality: 80 }); shots.push(f); };
const cl = () => page.evaluate(() => window.__cl());
await snap('start');
let last = '', clicks = 0, did = {}, st, phase = '';
while ((Date.now() - t0) / 1000 < MAX) {
  st = await cl();
  if (!(st.gate >= 2)) { await page.mouse.click(W / 2, H / 2); await page.waitForTimeout(1500); await snap('still'); break; }
  if (st.end) { await page.waitForTimeout(1500); await snap('end'); break; }
  const key = st.id + ':' + (st.wait || '');
  if (st.intro) { await snap('intro'); await page.click(`#intro [data-m="${E.MODE || 'child'}"]`); clicks++; await page.waitForTimeout(1200); continue; }
  if (st.card) { await page.waitForTimeout(900); await snap('card'); await page.click('#g-card button', { timeout: 1500 }).then(() => { clicks++; log.push('할 일 카드 누름'); }).catch(() => log.push('할 일 카드가 저절로 접힘')); await page.waitForTimeout(700); continue; }
  if (st.other && !did.other) { did.other = 1; await page.waitForTimeout(6500); await snap('other');
    if (E.OTHER === 'door') { const s2 = await page.evaluate(() => { const S = window.__cl(); return S; }); const p = await page.evaluate(() => window.__at7 && window.__at7()); if (p) { await page.mouse.click(p[0], p[1]); clicks++; await page.waitForTimeout(1500); const a = await cl(); log.push(`주황 버스의 문 누름 → 탄 것 아님(단계 ${a.id}), 번호 카드 밝아짐 ${await page.evaluate(() => document.getElementById('numcard').classList.contains('glow'))}`); await snap('door7'); } }
    if (E.OTHER === 'btn' || E.OTHER === 'door') { await page.click('#notours', { timeout: 3000 }).then(() => { clicks++; log.push('「이 버스 아니에요」 누름'); }).catch(() => log.push('「이 버스 아니에요」 단추가 안 보임')); } else log.push('주황 버스: 가만히 있음'); continue; }
  if (st.phase && st.phase !== phase) { phase = st.phase; await page.waitForTimeout(1500); await snap('ride_' + phase); }
  if (E.REST && !did.rest && st.id === 'ride') { did.rest = 1; const a = await cl(); await page.click('#rest'); await page.waitForTimeout(2500); const b = await cl(); await snap('rest'); log.push(`쉬기: 쉬는 동안 길이 흐른 거리 ${(b.u - a.u).toFixed(2)}m`); await page.mouse.click(W / 2, H / 2); clicks += 2; await page.waitForTimeout(700); continue; }
  if (E.LOUD && !did.loud && st.id === 'ride' && await page.evaluate(() => document.getElementById('loud').classList.contains('on'))) { did.loud = 1; await page.click('#loud'); clicks++; await page.waitForTimeout(4500); await snap('loud'); log.push(`「시끄러워요」 누름 → 귀 덮개 ${(await cl()).loud}`); continue; }
  if (E.PEG && !did.peg && st.id === 'seat' && st.wait) { did.peg = 1; const b = await page.locator('#peg').boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.waitForTimeout(900); await page.mouse.up(); await page.waitForTimeout(700); log.push(`어른 손잡이 꾹 → 선반 ${(await cl()).shelf}`); await snap('peg'); await page.click('#shelf [data-a="close"]').catch(() => {}); clicks += 2; await page.waitForTimeout(600); continue; }
  if (E.ASK && !did.ask && st.wait && st.ready && ['num', 'bell'].includes(st.id)) { let on = false; for (let k = 0; k < 20 && !on; k++) { on = await page.evaluate(() => { const b = document.querySelector('#g-ask'); if (!b) return false; const c = getComputedStyle(b), r = b.getBoundingClientRect(); return r.width > 10 && +c.opacity > 0.5 && c.pointerEvents !== 'none'; }); if (!on) await page.waitForTimeout(400); }
    if (on) { did.ask = 1; const b = page.locator('#g-ask'), t = (await b.getAttribute('aria-label')) || ''; await b.click(); clicks++; await page.waitForTimeout(2600); await snap('ask'); await page.waitForTimeout(3800); log.push('물어보기 누름: ' + t); continue; } }
  if (E.EARLY && st.wait && !st.ready && st.at && ['door', 'rdoor'].includes(st.wait) && !did['e' + st.wait] && st.busV > 0.8) { did['e' + st.wait] = 1; await page.waitForTimeout(1300); st = await cl(); if (!st.at || st.ready) continue; await page.mouse.click(st.at[0], st.at[1]); clicks++; await page.waitForTimeout(500); const a = await cl(); log.push(`움직이는 동안 ${st.wait} 누름(빠르기 ${st.busV}) → 단계 그대로 ${a.id} · 일찍 누른 횟수 ${a.earlyDoor}/${a.earlyOff}`); await snap('early_' + st.wait); continue; }
  if (E.BELL10 && st.bellAt && !did.b10) { did.b10 = 1; await page.waitForTimeout(1200); const p = await page.evaluate(() => window.__atOf('bell')); for (let i = 0; i < 10; i++) { await page.mouse.click(p[0], p[1]); await page.waitForTimeout(250); } clicks += 10; const a = await cl(); log.push(`벨을 켠 뒤 열 번 더 누름 → 벨 소리 ${a.bellRings}번 · 켠 뒤 누른 횟수 ${a.bellAfter} · 소리 목록 ${a.sfx.filter((x) => x.startsWith('bell')).length}`); await snap('bell10'); continue; }
  if (!E.IDLE && st.wait && st.ready && !st.busy) {
    if (key !== last) { last = key; await page.waitForTimeout(700); await snap(st.id + '_' + st.wait); st = await cl(); }
    if (st.at) { if (st.wait === 'card') { await page.mouse.move(st.at[0], st.at[1]); await page.mouse.down(); await page.waitForTimeout(1900); await snap('card_hold'); await page.mouse.up(); await page.waitForTimeout(2200); } else await page.mouse.click(st.at[0], st.at[1]); clicks++; log.push(`${st.id}: ${st.wait} 누름 (${st.at.map((v) => Math.round(v)).join(',')})`); }
    await page.waitForTimeout(900); continue; }
  await page.waitForTimeout(300);
}
st = await cl();
const vl = await page.evaluate(() => (window.__voice ? { played: window.__voice.log.played.length, missed: window.__voice.log.missed.map((m) => m.text || m) } : null)).catch(() => null);
if (E.AFTER && st.end) {      // 잇기: 같은 창에서 선생님 「오늘 한 것」 → 가정에 보내기 → 가정 한 줄
  await page.goto(new URL('../../teacher/#byeol', base).href); await page.waitForTimeout(2500);
  const done = await page.locator('#o-done').innerText().catch(() => ''); log.push('선생님 화면: ' + done.replace(/\s+/g, ' ').slice(0, 260)); await page.locator('#o-done').scrollIntoViewIfNeeded().catch(() => {}); await snap('teacher');
  if (await page.locator('#s-open').isVisible().catch(() => false)) { await page.click('#s-open'); await page.waitForTimeout(600); log.push('보낼 글: ' + await page.inputValue('#s-line') + ' / ' + await page.inputValue('#s-try')); await snap('send'); await page.click('#s-go'); await page.waitForTimeout(600);
    await page.goto(new URL('../../family/', base).href); await page.waitForTimeout(2000); log.push('가정 화면: ' + (await page.locator('#line').innerText().catch(() => '')) + ' / ' + (await page.locator('#try').innerText().catch(() => ''))); await snap('family'); }
}
console.log(`[${name}] ${W}x${H} 먼저 까는 그림 ${posterAt}초 · 움직이는 화면 ${ready}초 · 누름 ${clicks} · 끝 ${st.done} · 끝 화면 ${st.end} · 단계 ${st.id} · 관문 ${st.gate} · 걸린 ${((Date.now() - t0) / 1000).toFixed(0)}초`);
console.log(`    지키는 것: 노란 선 앞에 선 틀 ${st.lineBad} · 찻길에 닿은 틀 ${st.road} · 앉기 전에 움직인 틀 ${st.unseated} · 벨 소리 ${st.bellRings}번(${st.bellAt}) · 소리 목록 [${[...new Set(st.sfx.map((x) => x.replace(':off', '')))].join(' ')}]`);
if (vl) console.log(`    말소리: 파일로 ${vl.played}번 · 기기 목소리로 ${vl.missed.length}번${vl.missed.length ? ' [' + [...new Set(vl.missed)].join(' / ') + ']' : ''}`);
for (const l of log) console.log('   ', l);
if (errs.length) console.log('    오류:', [...new Set(errs)].join(' | '));
if (bad404.length) console.log('    못 받은 것:', [...new Set(bad404)].join(' | '));
if (outside.length) console.log('    바깥 주소:', [...new Set(outside)].join(' | '));
console.log('    그림:', shots.join(' '));
await browser.close();
