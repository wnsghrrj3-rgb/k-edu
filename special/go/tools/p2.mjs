// 길잡이 그림 관문 2: 말 판 세 단계에 그림이 뜨는지 · 떨어진 장은 글자 카드로 제자리에 있는지 · 한 벌 규칙 (폰 세로 둘)
//   node special/go/tools/p2.mjs [base=http://localhost:8790] [out=<찍을 폴더>]
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { open, st, shot, say, done, here, base } from './lib.mjs';
const have = JSON.parse(await readFile(path.join(here, '../cards/have.json'), 'utf8'));
const ORDER = ['help', 'stop', 'rest', 'give', 'more', 'home', 'hurt', 'toilet', 'hungry', 'thirsty', 'sleepy', 'loud', 'bright', 'hot', 'cold', 'good', 'bad', 'scared', 'angry', 'sad'];
const rawFull = ORDER.every((k) => have.raw.includes(k)), shown = rawFull ? 'raw' : 'made', other = rawFull ? 'made' : 'raw';
const want = (k) => (have[shown].includes(k) ? shown : have[other].includes(k) ? other : 'text');
const cards = (page) => page.evaluate(() => [...document.querySelectorAll('.board .card')].map((c) => { const i = c.querySelector('img.pic'); return { key: c.dataset.key, art: c.classList.contains('art'), src: i ? i.getAttribute('src') : '', ok: i ? i.complete && i.naturalWidth > 0 : false, w: c.querySelector('.w').textContent, pic: i ? Math.round(Math.min(i.getBoundingClientRect().width, i.getBoundingClientRect().height)) : 0 }; }));
const holdOpen = async (page) => { await page.click('#bar [data-go="more"]'); await page.locator('.row[data-go="set"]').scrollIntoViewIfNeeded(); const b = await page.locator('.row[data-go="set"]').boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.waitForTimeout(1150); await page.mouse.up(); await page.waitForTimeout(250); };
const judge = (cs, size, name) => {
  const wrong = cs.filter((c) => { const w = want(c.key); return w === 'text' ? c.art : !(c.art && c.ok && c.src.includes(w === 'made' ? `/cards/made/${c.key}.webp` : `/cards/${c.key}.webp`)); });
  say(!wrong.length, `[${size}] ${name}: ${cs.length}장 — 그림 ${cs.filter((c) => c.art).length} · 글자 ${cs.filter((c) => !c.art).length}, 모두 ${shown === 'made' ? '찍은' : '넣은'} 벌 규칙대로` + (wrong.length ? ' · 어긋남: ' + wrong.map((c) => c.key).join(' ') : ''));
};
for (const size of ['phone', 'small']) {
  const { page, ctx } = await open(size);
  let cs = await cards(page); judge(cs, size, '단계 2(여섯 장)'); await shot(page, `p2_${size}_s2`);
  // 눌러서 커진 카드도 그림
  await page.click('.board .card[data-key="good"]'); await page.waitForTimeout(350);
  const z = await page.evaluate(() => { const c = document.querySelector('#zoom .card'); const i = c?.querySelector('img.pic'); return { art: !!c?.classList.contains('art'), ok: !!i && i.naturalWidth > 0 }; });
  say(want('good') === 'text' ? !z.art : z.art && z.ok, `[${size}] 누르면 커진 카드도 같은 그림`); await shot(page, `p2_${size}_zoom`); await page.waitForTimeout(2300);
  await holdOpen(page);
  say(await page.locator('[data-art]').count() === (have.made.length >= 20 && rawFull && ORDER.every((k) => have.made.includes(k)) ? 2 : 0), `[${size}] 차림의 「그림 벌」 줄은 두 벌이 모두 스무 장일 때만 보인다(지금은 ${rawFull ? '보임' : '안 보임'})`);
  await page.click('[data-stage="3"]'); await page.click('#bar [data-go="talk"]'); await page.waitForTimeout(400);
  await page.waitForFunction(() => [...document.querySelectorAll('.board img.pic')].every((i) => i.complete), null, { timeout: 15000 });
  cs = await cards(page); judge(cs, size, '단계 3(스무 장)');
  say(JSON.stringify(cs.map((c) => c.key)) === JSON.stringify(ORDER), `[${size}] 단계 3: 그림 카드와 글자 카드가 섞여도 스무 장이 제자리`);
  say(cs.filter((c) => c.art).every((c) => c.pic >= 40), `[${size}] 단계 3 그림의 크기 ${Math.min(...cs.filter((c) => c.art).map((c) => c.pic))}px 이상`);
  await shot(page, `p2_${size}_s3`);
  await holdOpen(page); await page.click('[data-stage="1"]'); await page.click('#bar [data-go="talk"]'); await page.waitForTimeout(400);
  cs = await cards(page); judge(cs, size, '단계 1(두 장)'); await shot(page, `p2_${size}_s1`);
  say(!page.errs.length, `[${size}] 콘솔 오류 0` + (page.errs.length ? ' · ' + page.errs.slice(0, 3).join(' | ') : ''));
  await ctx.close();
}
// 확인 화면: 두 벌이 나란히
{ const { page, ctx } = await open([1100, 900], { url: null }); await page.goto(base + '/special/go/cards/check.html', { waitUntil: 'networkidle' });
  const n = await page.evaluate(() => ({ cells: document.querySelectorAll('.c').length, imgs: [...document.querySelectorAll('.c img')].filter((i) => i.naturalWidth > 0).length, two: document.querySelectorAll('.c .two .pic').length }));
  say(n.cells === 25 && n.two === 50 && n.imgs === have.made.length + have.raw.length, `확인 화면: 스물다섯 칸에 두 벌이 나란히(그림 ${n.imgs}장)`); await page.screenshot({ path: path.join((await import('./lib.mjs')).out, 'p2_check.jpg'), type: 'jpeg', quality: 70, fullPage: true });
  say(!page.errs.length, '확인 화면 콘솔 오류 0' + (page.errs.length ? ' · ' + page.errs.slice(0, 3).join(' | ') : '')); await ctx.close(); }
await done();
