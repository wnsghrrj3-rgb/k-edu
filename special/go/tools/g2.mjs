// 관문 2: 누르면(커짐 · 말소리 · 돌보는 사람 한 줄) + 아파요 몸 그림 + 병원에 보여 주기
import { open, st, shot, say, done, small, upper } from './lib.mjs';
import { CARDS, BODY } from '../js/data.js';
const size = process.argv.find((a) => a.startsWith('size='))?.slice(5) || 'phone';
const { page } = await open(size);
const V = () => page.evaluate(() => ({ ...window.__go.voice }));
const holdOpen = async () => { await page.click('#bar [data-go="more"]'); await page.locator('.row[data-go="set"]').scrollIntoViewIfNeeded(); const b = await page.locator('.row[data-go="set"]').boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.waitForTimeout(1150); await page.mouse.up(); await page.waitForTimeout(250); };
// 스무 장을 다 보려고 단계 3
await holdOpen(); await page.click('[data-stage="3"]'); await page.click('#bar [data-go="talk"]'); await page.waitForTimeout(600);
let lineOk = 0, fileOk = 0; const lat = [], wrong = [];
for (const c of CARDS) {
  if (c.key === 'hurt') continue;
  const v0 = await V();
  await page.click(`.board .card[data-key="${c.key}"]`); await page.waitForTimeout(120);
  const s = await st(page), v1 = await V();
  const f = v1.played.slice(v0.played.length); const tts = v1.tts.length > v0.tts.length;
  if (f.length === 1 && /audio\/child\//.test(f[0]) && !tts) fileOk++; else wrong.push(c.w + ' 소리 ' + JSON.stringify(f) + (tts ? ' 읽어 주기' : ''));
  lat.push(v1.lat.at(-1));
  if (s.careText === c.care && s.zoom) lineOk++; else wrong.push(c.w + ` 한 줄 「${s.careText}」 커짐 ${s.zoom}`);
  if (c.key === 'help') { await shot(page, `g2_${size}_zoom`); }
  if (c.key === 'rest') { await page.waitForTimeout(2100); await shot(page, `g2_${size}_care`); say(!(await st(page)).zoom, '2초 뒤 커진 카드가 제자리로'); }
  // 커진 카드를 또 누르면 말만 다시
  if (c.key === 'good') { const n = (await V()).played.length; await page.click('#zoom .card'); await page.waitForTimeout(100); const s2 = await st(page); say((await V()).played.length === n + 1 && s2.zoom && s2.screen === 'talk', '커진 카드를 또 누르면 말소리만 다시'); }
  await page.mouse.click(5, 5); await page.waitForTimeout(60);      // 커진 카드 닫기
}
say(fileOk === 19, `열아홉 장(아파요 빼고)이 파일 소리로 난다 ${fileOk}/19`);
say(lineOk === 19, `돌보는 사람 한 줄이 표 그대로 ${lineOk}/19`);
say(Math.max(...lat) <= 200, `손을 뗀 뒤 소리가 나기까지(출력 지연 포함) 가장 늦은 것 ${Math.max(...lat)} ms · 가운데 ${lat.sort((a, b) => a - b)[lat.length >> 1]} ms`);
if (wrong.length) console.log('  ' + wrong.join('\n  '));
const doors = await page.evaluate(async () => { const out = {}; for (const k of ['rest', 'angry', 'sad', 'good']) { document.querySelector(`.board .card[data-key="${k}"]`).click(); await new Promise((r) => setTimeout(r, 60)); out[k] = !![...document.querySelectorAll('.care .doors button')].find((b) => b.textContent.includes('숨 쉬어요')); document.getElementById('zoom').click(); } return out; });
say(doors.rest && doors.angry && doors.sad && !doors.good, '「쉬고 싶어요 · 화나요 · 속상해요」의 한 줄 끝에만 「숨 쉬어요 열기」');
// 아파요 → 몸 그림
const v0 = await V();
await page.click('.board .card[data-key="hurt"]'); await page.waitForTimeout(1700);
let s = await st(page); say(s.screen === 'body' && /audio\/child\//.test((await V()).played.at(-1) || ''), '「아파요」: 말소리 뒤 몸 그림으로 넘어간다');
await shot(page, `g2_${size}_body`);
const sm = await small(page, '.body-scr button, #bar button'); say(!sm.length, '몸 그림의 누름 자리 64px 이상' + (sm.length ? ' · ' + sm.join(', ') : ''));
if (!size.startsWith('land')) { const up = await upper(page, '.body-scr button, #bar button'); say(!up.length, '몸 그림에서 누르는 것이 모두 아래 2/3' + (up.length ? ' · ' + up.join(', ') : '')); }
let bodyOk = 0;
for (const b of BODY) { const n = (await V()).played.length; await page.click(`.body-scr .col button[data-part="${b.key}"]`); await page.waitForTimeout(80); const v = await V(); if (v.played.length === n + 1 && /audio\/child\//.test(v.played.at(-1))) bodyOk++; }
// 그림에서 바로 짚기(배)
{ const n = (await V()).played.length; const r = await page.locator('.fig g[data-part="tummy"] .hit').boundingBox(); await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await page.waitForTimeout(80); s = await st(page); say(s.part === 'tummy' && (await V()).played.length === n + 1, '몸 그림의 배를 짚으면 「배가 아파요.」'); }
say(bodyOk === 7, `몸 일곱 곳이 파일 소리로 난다 ${bodyOk}/7`);
say(/배를 짚었어요/.test(s.careText), `몸을 짚으면 한 줄이 바뀐다 「${s.careText}」`);
await shot(page, `g2_${size}_body_tummy`);
await page.click('[data-doc]'); await page.waitForTimeout(200);
s = await st(page); say(s.screen === 'doctor' && /^오늘 (오전|오후) \d+시( 반)?쯤, 배를 짚었어요\.$/.test(s.lines[0]), `병원에 보여 주기: 「${s.lines[0]}」`);
await shot(page, `g2_${size}_doctor`);
const tts = (await V()).tts; say(!tts.length, '폰의 읽어 주기로 대신한 말 0' + (tts.length ? ' · ' + tts.join(', ') : ''));
say(!page.errs.length, '콘솔 오류 0' + (page.errs.length ? ' · ' + page.errs.slice(0, 3).join(' | ') : ''));
await done();
