// 오늘 한 것 한 장 검사(지하철 묶음 관문 가2): 편의점 두 판 · 버스 한 판을 진짜 누르기로 한 뒤 한 장에 드는지(A4 한 쪽), 복사한 글에 화면 밖 낱말이 없는지, 기기에 새로 적히는 것이 없는지.
//   node special/tools/today_check.mjs [base=https://www.keduclass.com] [q=low] [shots=<찍을 폴더>] [fake=1(판을 하지 않고 지어낸 기록으로 종이만 본다)]
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
const A = Object.fromEntries(process.argv.slice(2).filter((a) => a.includes('=')).map((a) => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const base = (A.base || 'https://www.keduclass.com').replace(/\/$/, ''), SP = base + '/special/', W = 1366, H = 768, QL = A.q || 'low';
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), need = (ok, why) => { if (!ok) throw new Error(why); };
const browser = await pw.chromium.launch({ headless: true, args: ['--use-gl=angle', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, locale: 'ko-KR', permissions: ['clipboard-read', 'clipboard-write'] }), page = await ctx.newPage(); page.setDefaultTimeout(60000);
const errs = []; page.on('pageerror', (e) => errs.push(String(e.message).slice(0, 200))); page.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url()) && r.url().startsWith(base)) errs.push(r.status() + ' ' + r.url().replace(base, '')); });
const tapIf = async (sel) => { const at = await page.evaluate((sel) => { for (const e of document.querySelectorAll(sel)) { const c = getComputedStyle(e), r = e.getBoundingClientRect(); if (e.hidden || !(r.width > 4 && r.height > 4) || c.display === 'none' || c.visibility === 'hidden' || +c.opacity < 0.5 || c.pointerEvents === 'none') continue; const x = r.left + r.width / 2, y = r.top + r.height / 2, top = document.elementFromPoint(x, y); if (top && (top === e || e.contains(top))) return [x, y]; } return null; }, sel).catch(() => null); if (!at) return false; await page.mouse.click(at[0], at[1]); return true; };
const mid = [W / 2, H * 0.46];
// 한 판을 쉬운 누르기로 끝까지(진짜 마우스)
async function play(scene, more = '') {
  await page.goto(`${SP}scenes/${scene}/?step=1&mode=child&q=${QL}${more}`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.__cl, null, { timeout: 240000 }); const t0 = Date.now();
  for (;;) { const s = await page.evaluate(() => window.__cl()); if (s.end) break; need(Date.now() - t0 < 600000, `${scene}: 10분 안에 끝나지 않음`);
    if (await tapIf('#g-pick.on:not(.got) button')) { await sleep(1500); continue; } if (await tapIf('#g-card.on button')) { await sleep(700); continue; }
    if (s.busy || (scene === 'bus' && (!s.wait || s.ready === false))) { await sleep(300); continue; }
    if (scene === 'bus' && s.wait === 'card') { await page.mouse.move(...mid); await page.mouse.down(); await sleep(1900); await page.mouse.up(); await sleep(1500); continue; }
    await page.mouse.click(...mid); await sleep(800); }
  await sleep(1200);
}
const FAKE = { v: 1, child: 'byeol', day: (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })(), board: null, word: '', sent: null, visit: null, plan: null, garden: null, guide: null, shop: null, runs: [
  { scene: 'store', stair: 1, what: '우유 사기', steps: [0, 0, 1, 0, 0, 0, 1, 0].map((h, i) => ({ n: i + 1, help: h })), rest: 0 },
  { scene: 'store', stair: 1, what: '초코 우유 · 새우 과자 사기', picked: ['초코 우유'], steps: [0, 0, 0, 1, 0, 0, 0, 0].map((h, i) => ({ n: i + 1, help: h, ...(i === 2 ? { asked: true, q: '새우 과자 어디 있어요?' } : {}) })), rest: 1 },
  { scene: 'bus', stair: 2, what: '초록 3번 · 도서관에서 내리기', steps: ['wait', 'num', 'board', 'card', 'seat', 'ride', 'bell', 'off'].map((id, i) => ({ n: i + 1, id, help: i === 3 ? 2 : i === 6 ? 3 : 0 })), rest: 0, loud: true }] };
let pass = 0, total = 0; const check = async (name, fn) => { total++; try { const info = await fn(); pass++; console.log(`통과 ${name}${info ? ' — ' + info : ''}`); } catch (e) { console.log(`실패 ${name} — ${String(e.message).slice(0, 300)}`); } };
const lsBefore = async () => page.evaluate(() => Object.keys(localStorage).sort().join(','));
if (A.fake) { await page.goto(SP + 'today/', { waitUntil: 'domcontentloaded' }); await page.evaluate((f) => sessionStorage.setItem('kedu-sp:demo:v1', JSON.stringify(f)), FAKE); }
else {
  await check('편의점 한 판(우유)', async () => { await play('store'); });
  await check('편의점 한 판(아이가 골라서 둘)', async () => { await play('store', '&list=milk_white,bag_shrimp&pick=child'); });
  await check('버스 한 판', async () => { await play('bus'); });
  await check('끝 화면의 어른 손잡이 판에서 한 장으로', async () => { const b = await page.locator('#peg').boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await sleep(900); await page.mouse.up(); await sleep(500); need(await tapIf('#st-today'), '어른 판에 「오늘 한 것 한 장」이 없음'); await page.waitForURL(/\/special\/today\//, { timeout: 30000 }); });
}
const ls0 = await lsBefore();
await page.goto(SP + 'today/', { waitUntil: 'load' }); await page.waitForFunction(() => !!window.__today); await page.waitForFunction(() => [...document.images].every((i) => i.complete)); await sleep(400);
if (A.shots) { await mkdir(A.shots, { recursive: true }); await page.screenshot({ path: path.join(A.shots, 'today_screen.jpg'), type: 'jpeg', quality: 80, fullPage: true }); }
await check('판 셋이 한 장에', async () => { const n = await page.locator('.run').count(); need(n === 3, `판이 셋이 아니라 ${n}`); const t = await page.evaluate(() => document.getElementById('sheet').innerText); need(/배우는 것/.test(t) && /다음에 해 볼 것/.test(t), '배우는 것 · 다음에 해 볼 것이 없음'); need(/계단 쉬움/.test(t), '계단이 없음'); need(/혼자/.test(t), '도움의 이름이 낱말로 없음'); return `판 ${n}`; });
await check('숫자 점수 · 걸린 시간이 없다', async () => { const t = await page.evaluate(() => document.getElementById('sheet').innerText); need(!/\d+\s*(점|초|분|등|%)/.test(t), '점수나 시간으로 읽히는 숫자가 있음: ' + (t.match(/\d+\s*(점|초|분|등|%)/) || [''])[0]); need(!/못 함|틀렸/.test(t), '「못 함」 「틀렸」이 있음'); });
await check('인쇄 미리 보기 A4 한 쪽', async () => { await page.emulateMedia({ media: 'print' }); const pdf = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true }); await page.emulateMedia({ media: 'screen' }); const n = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length; if (A.shots) await writeFile(path.join(A.shots, 'today_print.pdf'), pdf); need(n === 1, `인쇄가 ${n}쪽`); return '한 쪽'; });
await check('글로 복사', async () => { await page.click('#copy'); await sleep(400); const t = await page.evaluate(() => navigator.clipboard.readText().catch(() => window.__today.text())); need(t.length > 80 && /오늘 한 것/.test(t), '복사한 글이 비었음'); const bad = ['특수', '치료', '개선', '효과', '담임', '자폐', '장애', '케이에듀', '틀렸', '못 함'].filter((w) => t.includes(w)); need(!bad.length, '복사한 글에 화면 밖 낱말: ' + bad.join(', ')); if (A.shots) await writeFile(path.join(A.shots, 'today_copy.txt'), t); return `${t.length}자`; });
await check('기기에 새로 적히는 것이 없다', async () => { const ls1 = await lsBefore(); need(ls1 === ls0, `localStorage 가 바뀜: ${ls0} → ${ls1}`); const all = await page.evaluate(() => Object.keys(localStorage)); need(!all.some((k) => /today|runs|demo/.test(k)), '기록이 기기에 적힘'); return `열쇠 ${all.length}개 그대로`; });
await check('인쇄 단추 · 돌아가기', async () => { need(await page.locator('#print').isVisible() && await page.locator('#up').isVisible(), '단추가 안 보임'); });
if (A.shots) { await page.emulateMedia({ media: 'print' }); await page.setViewportSize({ width: 794, height: 1123 }); await page.screenshot({ path: path.join(A.shots, 'today_print.jpg'), type: 'jpeg', quality: 82 }); }
console.log(errs.length ? '콘솔 오류 ' + errs.length + ': ' + errs.slice(0, 5).join(' | ') : '콘솔 오류 0'); console.log(`오늘 한 것 검사: ${pass}/${total}`); await browser.close(); process.exit(pass === total && !errs.length ? 0 : 1);
