// 계단 셋 검사(지하철 묶음 관문 가1): 편의점 · 버스에서 계단 셋이 끝까지 되는지, 두 판 뒤 한 줄이 어른 판에만 뜨는지, 맞추기 한 장의 한 줄이 값을 같이 바꾸는지.
//   node special/tools/stairs_check.mjs [base=https://www.keduclass.com] [only=<이름 일부>] [view=1366x768] [q=low] [gl=gpu|swiftshader] [shots=<찍을 폴더>]
//   작업 폴더의 것:  node special/go/tools/serve.mjs 8791   →   base=http://localhost:8791
// 진짜 마우스로 누른다. 「보통」 · 「스스로」는 곳을 찾아 누르기이므로 지금 누를 곳의 화면 자리(window.__cl().at)를 읽어 그 자리를 누른다.
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
const A = Object.fromEntries(process.argv.slice(2).filter((a) => a.includes('=')).map((a) => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const base = (A.base || 'https://www.keduclass.com').replace(/\/$/, ''), SP = base + '/special/', [W, H] = (A.view || '1366x768').split('x').map(Number), QL = A.q || 'low';
const GL = A.gl === 'swiftshader' ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : ['--use-gl=angle', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'];
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), need = (ok, why) => { if (!ok) throw new Error(why); };
const only = (n) => !A.only || A.only.split(',').some((k) => n.includes(k));
const results = [];
async function open() {
  const browser = await pw.chromium.launch({ headless: true, args: [...GL, '--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, locale: 'ko-KR' }), page = await ctx.newPage(); page.errs = []; page.setDefaultTimeout(60000);
  page.on('pageerror', (e) => page.errs.push('오류 ' + String(e.message).slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) page.errs.push('콘솔 ' + m.text().slice(0, 200)); });
  page.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url()) && r.url().startsWith(base)) page.errs.push(r.status() + ' ' + r.url().replace(base, '').slice(0, 120)); });
  page.bye = () => browser.close().catch(() => {}); return page;
}
const shot = async (page, name) => { if (!A.shots) return; await mkdir(A.shots, { recursive: true }); await page.screenshot({ path: path.join(A.shots, name + '.jpg'), type: 'jpeg', quality: 78 }); };
const tapIf = async (page, sel) => { const at = await page.evaluate((sel) => { for (const e of document.querySelectorAll(sel)) { const c = getComputedStyle(e), r = e.getBoundingClientRect(); if (e.hidden || e.disabled || !(r.width > 4 && r.height > 4) || c.display === 'none' || c.visibility === 'hidden' || +c.opacity < 0.5 || c.pointerEvents === 'none') continue; const x = r.left + r.width / 2, y = r.top + r.height / 2, top = document.elementFromPoint(x, y); if (top && (top === e || e.contains(top))) return [x, y]; } return null; }, sel).catch(() => null); if (!at) return false; await page.mouse.click(at[0], at[1]); return true; };
const cl = (page) => page.evaluate(() => window.__cl());
const inView = (at) => at && at[0] > 6 && at[0] < W - 6 && at[1] > H * 0.1 && at[1] < H - 6;
// 어른 손잡이를 꾹 눌러 판을 연다
async function openPanel(page, peg) { const b = await page.locator(peg).boundingBox(); need(b, '어른 손잡이가 없음'); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await sleep(900); await page.mouse.up(); await sleep(500); }
const boxOf = (page) => page.evaluate(() => { const b = document.getElementById('st-box'), p = document.getElementById('g-panel'); if (!b) return null; const r = b.getBoundingClientRect(), on = !!p && p.classList.contains('on') && getComputedStyle(p).opacity > 0.5; return { on, title: b.querySelector('h3').textContent, advice: (b.querySelector('#st-advice') || {}).textContent || '', up: !b.querySelector('[data-st="up"]').disabled, down: !b.querySelector('[data-st="down"]').disabled, today: !!b.querySelector('#st-today'), w: r.width }; });

// ── 버스를 끝까지. 쉬움은 화면 가운데, 그 밖에는 누를 곳을 누른다
async function busDrive(page, stair) {
  await page.waitForFunction(() => window.__cl && window.__cl().live, null, { timeout: 240000 });
  const t0 = Date.now(); let taps = 0, last = '', lastAt = Date.now(), nextSeen = false, other = false;
  for (;;) {
    const s = await cl(page); if (s.end) break; const k = `${s.id}:${s.wait || ''}`; if (k !== last) { last = k; lastAt = Date.now(); }
    need(Date.now() - lastAt < 200000, `버스 계단 ${stair}: 200초 동안 그대로 ${k}`); need(Date.now() - t0 < 900000, `버스 계단 ${stair}: 15분 안에 끝나지 않음 ${k}`);
    if (await page.evaluate(() => document.getElementById('next').classList.contains('on'))) nextSeen = true;
    if (s.intro) { await tapIf(page, '#intro [data-m="child"]'); await sleep(1200); continue; }
    if (s.card) { await sleep(700); await tapIf(page, '#g-card button'); await sleep(600); continue; }
    if (s.other && !other) { other = true; if (!(await tapIf(page, '#notours.on'))) await sleep(6500); continue; }      // 다른 버스: 「이 버스 아니에요」를 누르거나 가만히 본다
    if (s.wait && !s.busy && s.ready !== false) {
      const at = stair === 1 ? [W / 2, H * 0.46] : inView(s.at) ? s.at : null; if (!at) { await sleep(400); continue; }
      if (s.wait === 'card' && stair !== 1) { await page.mouse.move(at[0], at[1]); await page.mouse.down(); await sleep(1900); await page.mouse.up(); await sleep(1500); } else await page.mouse.click(at[0], at[1]);
      taps++; await sleep(800); continue; }
    await sleep(300);
  }
  return { taps, sec: Math.round((Date.now() - t0) / 1000), nextSeen };
}
// ── 편의점을 끝까지
async function storeDrive(page, stair) {
  await page.waitForFunction(() => window.__cl && document.body.classList.contains('on') && document.getElementById('veil').classList.contains('off'), null, { timeout: 240000 });
  const t0 = Date.now(); let taps = 0, last = '', lastAt = Date.now(), nextSeen = false, picks = 0;
  for (;;) {
    const s = await cl(page); if (s.end) break; const k = `${s.step}:${s.sub}`; if (k !== last) { last = k; lastAt = Date.now(); }
    need(Date.now() - lastAt < 200000, `편의점 계단 ${stair}: 200초 동안 그대로 ${k}`); need(Date.now() - t0 < 900000, `편의점 계단 ${stair}: 15분 안에 끝나지 않음 ${k}`);
    if (s.next) nextSeen = true;
    if (s.intro) { await tapIf(page, '#intro [data-m="child"]'); await sleep(1200); continue; }
    if (await tapIf(page, '#g-pick.on:not(.got) button')) { picks++; await sleep(1500); continue; }      // 고르기 판: 그림 하나를 누른다
    if (await tapIf(page, '#g-card.on button')) { await sleep(700); continue; }
    if (await tapIf(page, '#g-ask.on') && s.sub === 'sold') { await sleep(2500); continue; }      // 다 팔렸어요: 물어본다
    if (s.busy) { await sleep(300); continue; }
    if (s.step === 6) { await sleep(600); continue; }      // 차례 기다리기: 누르지 않는다
    const at = stair === 1 ? [W / 2, H * 0.46] : inView(s.at) ? s.at : null; if (!at) { await sleep(400); continue; }
    await page.mouse.click(at[0], at[1]); taps++; await sleep(800);
  }
  return { taps, sec: Math.round((Date.now() - t0) / 1000), nextSeen, picks };
}
const guideOf = (page) => page.evaluate(() => { const v = (k) => { const b = document.querySelector(`#g-panel button[data-k="${k}"][aria-pressed="true"]`); return b ? b.dataset.v : ''; }; return { card: v('card'), text: v('text'), voice: v('voice'), ask: v('ask'), easy: document.body.classList.contains('easy') }; });
const WANT = { 1: { card: 'on', text: 'word', voice: '1', ask: 'always' }, 2: { card: 'first', text: 'word', voice: '1', ask: 'always' }, 3: { card: 'off', text: '0', voice: '0', ask: 'stuck' } };

// 한 장면 · 한 계단을 두 판: 값이 계단대로 · 끝까지 · 첫 판 뒤에는 한 줄이 없고 둘째 판 뒤에는 어른 판에만 있다
async function stairRun(scene, stair) {
  const page = await open(), drive = scene === 'bus' ? busDrive : storeDrive, peg = scene === 'bus' ? '#peg' : '#g-peg', url = `${SP}scenes/${scene}/?step=${stair}&mode=child&q=${QL}`;
  try {
    const out = [];
    for (const round of [1, 2]) {
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => !!window.__cl && !!document.getElementById('g-panel'), null, { timeout: 240000 });
      const g = await guideOf(page), w = WANT[stair]; for (const k of Object.keys(w)) need(g[k] === w[k], `${scene} 계단 ${stair}: ${k} 가 ${w[k]} 가 아니라 ${g[k]}`);
      need(g.easy === (stair === 1), `${scene} 계단 ${stair}: 쉬운 누르기가 ${g.easy ? '켜져' : '꺼져'} 있음`);
      const st = await page.evaluate(() => window.__kStair && window.__kStair.n); need(st === stair, `${scene}: 창이 아는 계단이 ${st}`);
      const r = await drive(page, stair); need(r.nextSeen === (stair === 1), `${scene} 계단 ${stair}: 「다음」 단추가 ${r.nextSeen ? '보임' : '안 보임'}`);
      await sleep(1500); await shot(page, `${scene}_step${stair}_end${round}`);
      // 아이 화면(판을 열지 않은 끝 화면)에는 한 줄이 보이지 않는다
      const hid = await boxOf(page); need(hid && !hid.on, `${scene} 계단 ${stair}: 끝 화면에 어른 판을 열지 않았는데 계단 상자가 보임`);
      await openPanel(page, peg); const b = await boxOf(page); need(b && b.on, `${scene} 계단 ${stair}: 어른 손잡이 판에 계단 상자가 없음`);
      need(b.today, '오늘 한 것 한 장으로 가는 문이 없음'); need(b.up === (stair < 3) && b.down === (stair > 1), `${scene} 계단 ${stair}: 위로 ${b.up} · 아래로 ${b.down}`);
      const run = await page.evaluate(() => JSON.parse(sessionStorage.getItem('kedu-sp:demo:v1')).runs.slice(-1)[0]); need(run.stair === stair, `기록의 계단이 ${run.stair}`);
      const top = Math.max(0, ...run.steps.map((x) => x.help || 0));
      if (round === 1) need(!b.advice, `${scene} 계단 ${stair}: 한 판 뒤인데 한 줄이 있음(${b.advice})`);
      else { const want = top <= 1 && stair < 3; need(!!b.advice === want || (stair === 3 && !b.advice), `${scene} 계단 ${stair}: 두 판 뒤(가장 높은 도움 ${top}) 한 줄이 ${b.advice ? '있음' : '없음'}`); await shot(page, `${scene}_step${stair}_panel`); }
      out.push(`${round}판 ${r.sec}초 누름 ${r.taps}${r.picks ? ' 고름 ' + r.picks : ''} 도움 ${top}${b.advice ? ' 「' + b.advice + '」' : ''}`);
      if (round === 2 && stair < 3 && b.advice) {      // 「한 계단 위로」를 누르면 그 계단으로 다시 열린다
        await tapIf(page, '#st-box [data-st="up"]'); await page.waitForURL(new RegExp(`step=${stair + 1}`), { timeout: 60000 }); out.push(`위로 → step=${stair + 1}`); }
    }
    need(await page.evaluate(() => Object.keys(localStorage).filter((k) => /step|stair|today/.test(k)).length === 0), '기기에 새로 적힌 것이 있음');
    return out.join(' · ');
  } finally { results.errs = (results.errs || []).concat(page.errs.map((e) => `[${scene} ${stair}] ${e}`)); await page.bye(); }
}
// 맞추기 한 장: 계단 한 줄을 누르면 값이 같이 바뀌고 주소에 ?step= 이 붙는다. 하나를 고치면 그것이 주소에 또렷이 적힌다
async function setPage(scene) {
  const page = await open();
  try {
    await page.goto(`${SP}scenes/${scene}/set/?q=${QL}`, { waitUntil: 'domcontentloaded' }); await page.waitForSelector('#stairs button[data-step="2"]', { timeout: 60000 }); await sleep(800);
    const fits = async () => page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth + 1);
    need(await fits(), `${scene} 맞추기 한 장이 한 화면에 안 듦(${W}×${H})`);
    const addr = async () => { await page.evaluate(() => { window.__go = ''; const d = Object.getOwnPropertyDescriptor(window.Location.prototype, 'href'); void d; }); return page.evaluate(() => new Promise((ok) => { const b = document.getElementById('qr'); b.click(); setTimeout(() => { const t = document.getElementById('qrsum').textContent; (document.querySelector('#qrveil [data-close], #qrveil .main, #qrclose') || { click() {} }).click(); ok(t); }, 300); })); };
    const out = [];
    for (const n of [2, 3, 1]) {
      await page.click(`#stairs button[data-step="${n}"]`); await sleep(300);
      need(await page.getAttribute(`#stairs button[data-step="${n}"]`, 'aria-pressed') === 'true', `${scene} 맞추기: 계단 ${n} 이 눌린 것으로 안 보임`);
      const sum = await addr(); need(sum.includes('계단: ' + ['', '쉬움', '보통', '스스로'][n]), `${scene} 맞추기: 큐알 판의 한 줄에 계단이 없음(${sum.slice(0, 60)})`);
      await page.keyboard.press('Escape'); await sleep(200); need(await fits(), `${scene} 맞추기 한 장이 계단 ${n} 에서 한 화면에 안 듦`); out.push(n);
    }
    await shot(page, `${scene}_set`);
    await page.click('#stairs button[data-step="2"]'); await sleep(200); await page.click('#go'); await page.waitForURL(/step=2/, { timeout: 60000 });
    const u = new URL(page.url()); need(u.searchParams.get('step') === '2' && u.searchParams.get('mode') === 'child', '「이대로 시작」의 주소에 계단이 없음: ' + page.url().replace(base, ''));
    need(!u.searchParams.has('card') && !u.searchParams.has('text'), '계단의 값과 같은 것이 주소에 또 적힘: ' + page.url().replace(base, ''));
    need(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('kedu-sp:sets')).length === 0), '간직하기를 누르지 않았는데 기기에 적힌 것이 있음');
    return `계단 ${out.join(' → ')} · 시작 주소 ${page.url().replace(base, '').replace(/&?q=\w+/, '')}`;
  } finally { results.errs = (results.errs || []).concat(page.errs.map((e) => `[${scene} 맞추기] ${e}`)); await page.bye(); }
}
// 옛 주소: ?step 이 없으면 예전 그대로(계단이 채우는 것이 없다)
async function oldUrl(scene) {
  const page = await open();
  try { await page.goto(`${SP}scenes/${scene}/?mode=child&q=${QL}`, { waitUntil: 'domcontentloaded' }); await page.waitForFunction(() => !!window.__cl && !!document.getElementById('g-panel'), null, { timeout: 240000 });
    const g = await guideOf(page), k = await page.evaluate(() => window.__kStair); need(k.set === 0, '옛 주소인데 계단이 정해져 있음'); need(g.card === 'on' && g.text === 'word' && g.voice === '1' && g.ask === 'stuck', `옛 주소의 보이는 것이 예전과 다름: ${JSON.stringify(g)}`);
    need(g.easy === (scene === 'bus'), `옛 주소의 누르기가 예전과 다름(${scene})`); return `보이는 것 그대로 · 짐작한 계단 ${k.n}`;
  } finally { await page.bye(); }
}
const checks = [
  ...['bus', 'store'].map((s) => ({ name: `맞추기 한 장 ${s}`, run: () => setPage(s) })), ...['bus', 'store'].map((s) => ({ name: `옛 주소 ${s}`, run: () => oldUrl(s) })),
  ...['bus', 'store'].flatMap((s) => [1, 2, 3].map((n) => ({ name: `${s} 계단 ${n}`, run: () => stairRun(s, n) }))),
].filter((c) => only(c.name));
const PAR = Math.max(1, +A.par || 2); let i = 0;
await Promise.all(Array.from({ length: Math.min(PAR, checks.length) }, async () => { while (i < checks.length) { const c = checks[i++], t0 = Date.now(); try { const info = await c.run(); results.push({ name: c.name, ok: true }); console.log(`통과 ${c.name} — ${info} (${Math.round((Date.now() - t0) / 1000)}초)`); } catch (e) { results.push({ name: c.name, ok: false }); console.log(`실패 ${c.name} — ${String(e.message).slice(0, 300)}`); } } }));
const errs = results.errs || []; if (errs.length) console.log('콘솔 오류 ' + errs.length + ': ' + errs.slice(0, 6).join(' | ')); else console.log('콘솔 오류 0');
const pass = results.filter((r) => r.ok).length; console.log(`계단 셋 검사: ${pass}/${results.length}`); process.exit(pass === results.length && !errs.length ? 0 : 1);
