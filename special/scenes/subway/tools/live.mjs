// 올라간 주소에서 진짜 누르기로 끝까지 가 본다(?shot 없이 · 크롬 · 진짜 마우스 · 소리 끔).
//   PLAYWRIGHT=<감쌈 경로> node special/scenes/subway/tools/live.mjs <out_dir> <이름> [쿼리]
//   환경: VIEW=1366x768 · BASE=https://…/special/scenes/subway/ · MODE=explain · ASK=1(물어보기를 한 번) · PEG=1(어른 손잡이 꾹) · REST=1(쉬기를 한 번) · LOUD=1 · HELP=1(「도와주세요」)
//         WRONG=1(다른 방향 판을 먼저) · EARLY=1(내리는 사람이 다 내리기 전에 문을) · MISS=1(첫 열차를 보낸다) · OTHER=door|btn(다른 열차) · IDLE=1(누르지 않는다) · AFTER=1(선생님 → 가정) · MAX=초
// 누를 곳은 화면이 알려 주는 자리(window.__cl().at)를 진짜 마우스로 누른다. 카드는 누르고 있는다. 단추(소개 판 · 할 일 카드 · 말 카드)는 그 단추를 누른다.
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const [out, name, query = ''] = process.argv.slice(2); await mkdir(out, { recursive: true });
const E = process.env, base = E.BASE || 'https://www.keduclass.com/special/scenes/subway/', [W, H] = (E.VIEW || '1366x768').split('x').map(Number), MAX = +(E.MAX || 480);
const browser = await pw.chromium.launch({ headless: true, args: ['--use-gl=angle', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
const page = await browser.newPage({ viewport: { width: W, height: H } });
const errs = []; page.on('pageerror', (e) => errs.push(e.message.slice(0, 200))); page.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 200)); });
const bad404 = [], outside = []; page.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) bad404.push(r.url().replace(/^https?:\/\/[^/]+/, '') + ' ' + r.status()); });
page.on('request', (r) => { const u = r.url(); if (/^https?:/.test(u) && !u.startsWith(new URL(base).origin)) outside.push(u.slice(0, 80)); });
const t0 = Date.now(); await page.goto(base + (query ? '?' + query : ''), { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => { const p = document.getElementById('poster'); return p && p.complete && p.naturalWidth > 0; }, null, { timeout: 60000 }); const posterAt = ((Date.now() - t0) / 1000).toFixed(1);
await page.waitForFunction(() => window.__cl && window.__cl().live, null, { timeout: 120000 });
const ready = ((Date.now() - t0) / 1000).toFixed(1); let n = 0; const log = [], shots = [];
const snap = async (tag) => { const f = `${name}_${String(++n).padStart(2, '0')}_${tag}.jpg`; await page.screenshot({ path: path.join(out, f), type: 'jpeg', quality: 80 }); shots.push(f); };
const cl = () => page.evaluate(() => window.__cl()), sleep = (ms) => page.waitForTimeout(ms);
const shown = (sel) => page.evaluate((sel) => { const b = document.querySelector(sel); if (!b) return false; const c = getComputedStyle(b), r = b.getBoundingClientRect(); return r.width > 10 && +c.opacity > 0.5 && c.pointerEvents !== 'none'; }, sel);
await snap('start');
let last = '', clicks = 0, did = {}, st, phase = '', where = '';
while ((Date.now() - t0) / 1000 < MAX) {
  st = await cl();
  if (st.end) { await sleep(1500); await snap('end'); break; }
  const key = st.id + ':' + (st.wait || '');
  if (st.intro) { await snap('intro'); await page.click(`#intro [data-m="${E.MODE || 'child'}"]`); clicks++; await sleep(1200); continue; }
  if (st.card) { await sleep(900); await snap('card'); await page.click('#g-card button', { timeout: 1500 }).then(() => { clicks++; log.push('할 일 카드 누름'); }).catch(() => log.push('할 일 카드가 저절로 접힘')); await sleep(700); continue; }
  if (st.where !== where && !st.veil) { where = st.where; await sleep(1200); await snap('at_' + where); }
  if (st.other && !did.other) { did.other = 1; await sleep(7000); await snap('other');
    if (E.OTHER === 'door') { const p = await page.evaluate(() => window.__atOf('pdoor')); if (p) { await page.mouse.click(p[0], p[1]); clicks++; await sleep(1500); const a = await cl(); log.push(`다른 열차의 문 누름 → 탄 것 아님(단계 ${a.id}), 다른 문 누른 횟수 ${a.wrongDoor}, 가는 곳 카드 밝아짐 ${await page.evaluate(() => document.getElementById('numcard').classList.contains('glow'))}`); await snap('door2'); } }
    if (E.OTHER === 'btn' || E.OTHER === 'door') { await page.click('#notours', { timeout: 4000 }).then(() => { clicks++; log.push('「이 열차 아니에요」 누름'); }).catch(() => log.push('「이 열차 아니에요」 단추가 안 보임')); } else log.push('다른 열차: 가만히 있음'); continue; }
  if (st.phase && st.phase !== phase) { phase = st.phase; await sleep(1500); await snap('ride_' + phase); }
  if (E.REST && !did.rest && st.id === 'ride' && st.v > 2) { did.rest = 1; const a = await cl(); await page.click('#rest'); await sleep(2500); const b = await cl(); await snap('rest'); log.push(`쉬기: 쉬는 동안 열차가 간 거리 ${(b.x - a.x).toFixed(2)}m`); await page.mouse.click(W / 2, H / 2); clicks += 2; await sleep(700); continue; }
  if (E.LOUD && !did.loud && st.id === 'ride' && await shown('#loud.on')) { did.loud = 1; await page.click('#loud'); clicks++; await sleep(4500); await snap('loud'); log.push(`「시끄러워요」 누름 → 귀 덮개 ${(await cl()).loud}`); continue; }
  if (E.HELP && !did.help && st.id === 'seat' && st.wait && st.ready && await shown('#helpme.on')) { did.help = 1; await page.click('#helpme'); clicks++; await sleep(5000); await snap('helpme'); log.push(`「도와주세요」 누름 → 단계 ${(await cl()).id}`); continue; }
  if (E.PEG && !did.peg && st.id === 'seat' && st.wait) { did.peg = 1; const b = await page.locator('#peg').boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await sleep(900); await page.mouse.up(); await sleep(700); log.push(`어른 손잡이 꾹 → 선반 ${(await cl()).shelf}`); await snap('peg'); await page.click('#shelf [data-a="close"]').catch(() => {}); clicks += 2; await sleep(600); continue; }
  if (E.ASK && !did.ask && st.wait && st.ready && ['dir'].includes(st.id)) { let on = false; for (let k = 0; k < 20 && !on; k++) { on = await shown('#g-ask'); if (!on) await sleep(400); }
    if (on) { did.ask = 1; const b = page.locator('#g-ask'), t = (await b.getAttribute('aria-label')) || ''; await b.click(); clicks++; await sleep(2600); await snap('ask'); await sleep(3800); log.push('물어보기 누름: ' + t); continue; } }
  if (E.ASK && !did.ask2 && st.id === 'ride' && st.v > 2 && await shown('#g-ask')) { did.ask2 = 1; const b = page.locator('#g-ask'), t = (await b.getAttribute('aria-label')) || ''; await b.click(); clicks++; await sleep(3200); await snap('ask_ride'); await sleep(3000); log.push('물어보기 누름(타고 가기): ' + t); continue; }
  if (E.WRONG && !did.wrong && st.wait && st.wait.startsWith('board_') && st.ready) { did.wrong = 1; await sleep(900); const o = st.wait === 'board_L' ? 'board_R' : 'board_L', p = await page.evaluate((o) => window.__atOf(o), o); await page.mouse.click(p[0], p[1]); clicks++; await sleep(1600); await snap('wrong_board'); const a = await cl(); log.push(`다른 방향 판 누름 → 단계 그대로 ${a.id} · 횟수 ${a.wrongDir} · 견주기 판 ${await page.evaluate(() => document.getElementById('match').classList.contains('on') && !document.getElementById('match').classList.contains('same'))}`); await sleep(2600); continue; }
  if (E.EARLY && st.wait === 'pdoor' && !st.ready && st.doorOpen && !st.clear && !did.early) { did.early = 1; const p = st.at; await page.mouse.click(p[0], p[1]); clicks++; await sleep(600); const a = await cl(); log.push(`내리는 사람이 다 내리기 전에 문 누름 → 단계 그대로 ${a.id} · 횟수 ${a.earlyOn}`); await snap('early_on'); continue; }
  if (E.MISS && st.wait === 'pdoor' && !st.missed) { if (st.ready && !did.miss) { did.miss = 1; await snap('door_open'); } if (st.closing && !did.closing) { did.closing = 1; await page.mouse.click(st.at[0], st.at[1]); clicks++; await sleep(500); const a = await cl(); log.push(`문이 닫히는 중에 문 누름 → 단계 그대로 ${a.id}`); await snap('closing'); } await sleep(300); continue; }
  if (E.MISS && st.missed && !did.missed) { did.missed = 1; await sleep(2500); await snap('missed'); log.push(`열차를 놓침 ${st.missed}번 → 다음 열차를 기다림`); continue; }
  if (!E.IDLE && st.wait && st.ready && !st.busy) {
    if (key !== last) { last = key; await sleep(700); await snap(st.id + '_' + st.wait); st = await cl(); if (!st.ready) continue; }
    if (st.wait === 'helpme' || st.wait === 'excuse') { await page.click('#' + st.wait, { timeout: 3000 }).catch(() => {}); clicks++; log.push(`${st.id}: 「${st.wait === 'helpme' ? '도와주세요' : '내릴게요'}」 누름`); }
    else if (st.at) { if (st.wait.startsWith('card_')) { await page.mouse.move(st.at[0], st.at[1]); await page.mouse.down(); await sleep(1900); await snap('card_hold'); await page.mouse.up(); await sleep(1800); } else await page.mouse.click(st.at[0], st.at[1]); clicks++; log.push(`${st.id}: ${st.wait} 누름 (${st.at.map((v) => Math.round(v)).join(',')})`); }
    await sleep(900); continue; }
  await sleep(300);
}
st = await cl();
const vl = await page.evaluate(() => (window.__voice ? { played: window.__voice.log.played.length, missed: window.__voice.log.missed.map((m) => m.text || m) } : null)).catch(() => null);
const run = await page.evaluate(() => { try { return JSON.parse(sessionStorage.getItem('kedu-sp:demo:v1')).runs.slice(-1)[0]; } catch (_) { return null; } });
if (E.AFTER && st.end) {      // 잇기: 같은 창에서 선생님 「오늘 한 것」 → 가정에 보내기 → 가정 한 줄
  await page.goto(new URL('../../teacher/#byeol', base).href); await sleep(2500);
  const done = await page.locator('#o-done').innerText().catch(() => ''); log.push('선생님 화면: ' + done.replace(/\s+/g, ' ').slice(0, 260)); await page.locator('#o-done').scrollIntoViewIfNeeded().catch(() => {}); await snap('teacher');
  if (await page.locator('#s-open').isVisible().catch(() => false)) { await page.click('#s-open'); await sleep(600); log.push('보낼 글: ' + await page.inputValue('#s-line') + ' / ' + await page.inputValue('#s-try')); await snap('send'); await page.click('#s-go'); await sleep(600);
    await page.goto(new URL('../../family/', base).href); await sleep(2000); log.push('가정 화면: ' + (await page.locator('#line').innerText().catch(() => '')) + ' / ' + (await page.locator('#try').innerText().catch(() => ''))); await snap('family'); }
}
console.log(`[${name}] ${W}x${H} 먼저 까는 그림 ${posterAt}초 · 움직이는 화면 ${ready}초 · 누름 ${clicks} · 끝 ${st.done} · 끝 화면 ${st.end} · 단계 ${st.id} · 걸린 ${((Date.now() - t0) / 1000).toFixed(0)}초`);
console.log(`    지키는 것: 노란 선 앞에 선 틀 ${st.lineBad} · 앉기(잡기) 전에 움직인 틀 ${st.unseated} · 문이 열린 채 움직인 틀 ${st.movedOpen} · 다른 판 ${st.wrongDir} · 놓친 열차 ${st.missed} · 일찍 누름 ${st.earlyLine}/${st.earlyOn}/${st.earlyOff} · 소리 목록 [${[...new Set(st.sfx.map((x) => x.replace(':off', '')))].join(' ')}]`);
console.log(`    안내 말: ${st.ann.join(' / ')}`);
if (run) console.log(`    기록: ${run.what} · ${run.steps.map((x) => x.id + ':' + x.help + (x.with ? '같이' : '') + (x.asked ? '물음' : '')).join(' ')}${run.missed ? ' · 놓침 ' + run.missed : ''}${run.wrongDir ? ' · 다른 판 ' + run.wrongDir : ''}`);
if (vl) console.log(`    말소리: 파일로 ${vl.played}번 · 기기 목소리로 ${vl.missed.length}번${vl.missed.length ? ' [' + [...new Set(vl.missed)].join(' / ') + ']' : ''}`);
for (const l of log) console.log('    · ' + l);
console.log(`    콘솔 오류 ${errs.length}${errs.length ? ' ' + errs.slice(0, 3).join(' | ') : ''} · 없는 파일 ${bad404.length}${bad404.length ? ' ' + [...new Set(bad404)].slice(0, 4).join(' ') : ''} · 밖으로 나간 요청 ${outside.length}${outside.length ? ' ' + [...new Set(outside)].slice(0, 3).join(' ') : ''} · 캡처 ${shots.length}`);
await browser.close();
