// 차례 · 말과 글을 진짜 누르기로 본다(?shot 없이, 시간은 진짜로 흐른다). 올라간 주소에서도, 작업 폴더에서도 돈다.
//   PLAYWRIGHT=<감쌈 경로> node special/scenes/crossing/tools/g2.mjs <찍을 폴더> [base=https://www.keduclass.com] [size=1366x768]
// 보는 것: 할 일 카드 · 도움 사다리 셋(기다린 초) · 쉬기 · 어른 손잡이(꾹 0.6초) · 글씨 셋 · 물어보기 셋 · 말소리 파일 · 보이는 것 넷을 모두 끄고 끝까지
import { createRequire } from 'node:module';
import { readFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../..');
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const args = process.argv.slice(2), out = args.find((a) => !a.includes('=')) || 'g2_out', opt = Object.fromEntries(args.filter((a) => a.includes('=')).map((a) => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
await mkdir(out, { recursive: true });
const [w, h] = (opt.size || '1366x768').split('x').map(Number), base = opt.base || 'http://sp.test', tag = `${w}x${h}`;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.css': 'text/css', '.mp3': 'audio/mpeg' };
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log(`${ok ? '통과' : '실패'} ${tag} ${t}`); };
const browser = await pw.chromium.launch({ headless: true, args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
async function open(query) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  if (!opt.base) await page.route('http://sp.test/**', async (route) => { let p = decodeURIComponent(new URL(route.request().url()).pathname); if (p.endsWith('/')) p += 'index.html';
    try { await route.fulfill({ body: await readFile(path.join(root, p)), contentType: TYPES[path.extname(p)] || 'application/octet-stream' }); } catch { await route.fulfill({ status: 404, body: 'nope' }); } });
  page.on('pageerror', (e) => { bad++; console.log('  [오류]', e.message.slice(0, 400)); });
  await page.goto(`${base}/special/scenes/crossing/${query}`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.__cx && window.__cx().live, null, { timeout: 180000 });
  return page;
}
const on = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); return !!e && e.classList.contains('on'); }, sel);
const txt = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); return e ? e.textContent.trim() : ''; }, sel);
const bubs = (page) => page.evaluate(() => [...document.querySelectorAll('.g-bub')].map((e) => e.textContent.trim() || e.getAttribute('aria-label')));

// ── ㄱ. 말소리를 켠 채(창은 소리를 죽였다) 처음부터 끝까지
{
  const page = await open('?mode=child'), cx = () => page.evaluate(() => window.__cx()), sleep = (ms) => page.waitForTimeout(ms), snap = (n) => page.screenshot({ path: path.join(out, `${tag}_${n}.jpg`), type: 'jpeg', quality: 85 });
  const mid = () => page.mouse.click(w * 0.5, h * 0.45);
  // 말풍선에 그 글이 뜰 때까지(8초) · 묻고 답하기가 끝날 때까지
  const got = async (...want) => { let b = []; for (let i = 0; i < 40; i++) { b = await bubs(page); if (want.every((x) => b.includes(x))) break; await sleep(200); } return b; };
  const quiet = async () => { for (let i = 0; i < 60 && (await cx()).asking; i++) await sleep(200); await sleep(300); };
  // 할 일 카드: 처음에 크게 → 3초 뒤 구석으로
  for (let i = 0; i < 40 && !(await on(page, '#g-card')); i++) await sleep(200); await sleep(300); const big = await on(page, '#g-card'); await snap('a1_card'); await mid(); await sleep(200); const held = (await cx()).step === 1 && !(await cx()).busy;
  await sleep(3400); say(big && held && await on(page, '#g-mini') && !(await on(page, '#g-card')), `할 일 카드가 처음에 크게 뜨고(그동안 누르기는 먹지 않음) 구석으로 간다 「${await txt(page, '#g-card b')}」`);
  // 도움 사다리: 가만히 있으면 5초마다 한 단계씩
  const t0 = Date.now(), at = {}; let c;
  while ((c = await cx()).level < 3 && Date.now() - t0 < 30000) { await sleep(200); c = await cx(); if (c.level && !at[c.level]) { at[c.level] = (Date.now() - t0) / 1000; await sleep(1200); await snap(`a2_help${c.level}`); } }
  say(at[1] > 1 && at[2] - at[1] > 3.5 && at[3] - at[2] > 3.5, `도움이 차례로 오른다: 1단계 ${at[1]?.toFixed(1)}초 · 2단계 ${at[2]?.toFixed(1)}초 · 3단계 ${at[3]?.toFixed(1)}초(카드가 떠 있던 3초 뒤부터)`);
  say((await txt(page, '#g-now b')) === '멈춤', `지금 할 일 줄(낱말): 「${await txt(page, '#g-now b')}」`);
  await mid(); await sleep(600); say((await cx()).busy || (await cx()).step === 2, '눌러서 1단계가 나아간다');
  while ((await cx()).busy) await sleep(300);
  // 쉬기: 시간이 멈추고, 아무 곳이나 누르면 돌아온다
  await page.locator('#rest').click(); await sleep(300); const r0 = await cx(); await sleep(2000); const r1 = await cx(); await snap('a3_rest');
  const veil = await page.evaluate(() => document.body.classList.contains('resting')); await page.mouse.click(w * 0.5, h * 0.5); await sleep(700); const r2 = await cx(); await sleep(600); const r3 = await cx();
  say(veil && r0.t === r1.t && r3.t > r2.t - 0.01 && r3.t > r1.t && r3.step === r0.step, `쉬기: 쉬는 2초 동안 시간 ${r0.t}→${r1.t}, 누르면 돌아와 다시 흐름(${r3.t}), 단계 그대로 ${r3.step}`);
  // 어른 손잡이: 짧게 누르면 열리지 않고, 0.6초 넘게 꾹 누르면 판이 열린다
  const peg = await page.locator('#g-peg').boundingBox(), px = peg.x + peg.width / 2, py = peg.y + peg.height / 2;
  await page.mouse.move(px, py); await page.mouse.down(); await sleep(150); await page.mouse.up(); await sleep(200); const short = await on(page, '#g-panel');
  await page.mouse.down(); await sleep(900); await page.mouse.up(); await sleep(300); const long = await on(page, '#g-panel'); await snap('a4_peg');
  const rows = await page.evaluate(() => [...document.querySelectorAll('#g-panel .row > span')].map((e) => e.textContent.trim()));
  say(!short && long && ['할 일 카드', '크게 보기', '수준 층', '나가기'].every((x) => rows.includes(x)), `어른 손잡이: 짧게 ${short ? '열림' : '안 열림'} · 꾹 ${long ? '열림' : '안 열림'} · 줄 [${rows.join(' / ')}]`);
  // 글씨: 문장 → 없음 → 낱말
  const pickText = async (v) => { await page.locator(`#g-panel button[data-k="text"][data-v="${v}"]`).click(); await sleep(300); return [await txt(page, '#g-now b'), await on(page, '#g-now')]; };
  const s2 = await pickText('sentence'), s0 = await pickText('0'), s1 = await pickText('word');
  say(s2[0] === '신호등을 봐요' && (!s0[1] || s0[0] === '') && s1[0] === '신호등', `글씨 셋: 문장 「${s2[0]}」 · 없음 「${s0[0]}」(줄 ${s0[1] ? '보임' : '숨음'}) · 낱말 「${s1[0]}」`);
  await page.mouse.click(w * 0.5, h * 0.2); await sleep(700); say(!(await on(page, '#g-panel')), '판 밖을 누르면 닫힌다');
  await mid(); await sleep(400); while ((await cx()).busy) await sleep(300);
  // 물어보기 ①: 빨간 불에 「지금 건너도 돼요?」
  c = await cx(); for (let i = 0; i < 40 && !(await on(page, '#g-ask')); i++) await sleep(250);
  say(c.step === 3 && await on(page, '#g-ask'), `기다리는 단계에서 물어보기 단추가 뜬다 「${await txt(page, '#g-ask b')}」`);
  await page.locator('#g-ask').click(); const b1 = await got('지금 건너도 돼요?'), b2 = await got('아직이에요. 초록 불을 기다려요'); await snap('a5_ask_red');
  say(b1.includes('지금 건너도 돼요?') && b2.includes('아직이에요. 초록 불을 기다려요') && (await cx()).step === 3, `빨간 불에 묻기: ${JSON.stringify(b2)} · 아이는 그대로`);
  await quiet();
  // 물어보기 ②: 「무서워요」 → 손을 잡아 준다
  await page.locator('#scared').click(); await got('무서워요'); const b3 = [...await got('손을 잡아 줄게요'), '무서워요']; await sleep(900); await snap('a6_scared'); c = await cx(); await quiet();
  say(b3.includes('무서워요') && b3.includes('손을 잡아 줄게요') && c.grip > 0.5, `「무서워요」: ${JSON.stringify(b3)} · 손 잡기 ${c.grip}`);
  // 초록 불까지 기다린 뒤 ③: 초록 불에 「지금 건너도 돼요?」
  for (let i = 0; i < 200 && (await cx()).ped !== 'green'; i++) await sleep(300);
  for (let i = 0; i < 80 && !(await on(page, '#g-ask')); i++) await sleep(250);
  await page.locator('#g-ask').click(); const b4 = await got('차가 섰는지 먼저 봐요'); await snap('a7_ask_green');
  say(b4.includes('차가 섰는지 먼저 봐요'), `초록 불에 묻기: ${JSON.stringify(b4)}`);
  await quiet(); await mid(); await sleep(500); while ((await cx()).busy) await sleep(300);
  // ④: 「차가 와요?」 → 화면이 그쪽을 보여 준다
  c = await cx(); for (let i = 0; i < 80 && !(await on(page, '#g-ask')); i++) await sleep(250);
  await page.locator('#g-ask').click(); await got('차가 와요?'); let v = await cx(); for (let i = 0; i < 40 && v.view !== 'left' && v.step === 5; i++) { await sleep(200); v = await cx(); } const b5 = [...await got('차가 다 섰어요'), '차가 와요?']; await snap('a8_ask_cars'); await quiet();
  say(c.step === 5 && b5.includes('차가 와요?') && b5.includes('차가 다 섰어요') && (v.view === 'left' || v.step === 6), `「차가 와요?」: ${JSON.stringify(b5)} · 화면 ${v.view} · 단계 ${c.step}→${v.step}`);
  let g = 0; while (!(c = await cx()).done && g++ < 400) { if (!c.busy) await mid(); await sleep(400); }
  say(c.done, '끝까지 감'); await sleep(2500); await snap('a9_end');
  const vl = await page.evaluate(() => ({ played: window.__voice.log.played.length, missed: window.__voice.log.missed.map((m) => m.text || m) }));
  say(vl.played >= 8 && vl.missed.length === 0, `말소리: 파일로 ${vl.played}번 · 기기 목소리로 읽은 것 ${vl.missed.length}${vl.missed.length ? ' ' + JSON.stringify(vl.missed) : ''}`);
  await page.close();
}
// ── ㄴ. 보이는 것 넷을 모두 끄고 끝까지
{
  const page = await open('?mode=child&mute=1&card=off&text=0&voice=0&ask=off'), cx = () => page.evaluate(() => window.__cx()), sleep = (ms) => page.waitForTimeout(ms);
  let seen = 0, g = 0, c;
  while (!(c = await cx()).done && g++ < 500) { if (!c.busy && c.step !== 3) await page.mouse.click(w * 0.5, h * 0.45); await sleep(350);
    if (await on(page, '#g-card') || await on(page, '#g-mini') || await on(page, '#g-ask') || await on(page, '#scared') || (await txt(page, '#g-now b'))) seen++; if (g === 12) await page.screenshot({ path: path.join(out, `${tag}_b1_alloff.jpg`), type: 'jpeg', quality: 85 }); }
  say(c.done && seen === 0, `보이는 것 넷을 모두 꺼도 끝까지 간다(카드 · 글씨 · 물어보기가 보인 적 ${seen})`);
  await page.close();
}
await browser.close();
console.log(bad ? `실패 ${bad}` : `${tag} 모두 통과`);
process.exit(bad ? 1 : 0);
