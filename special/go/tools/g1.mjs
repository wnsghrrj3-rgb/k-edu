// 관문 1: 뼈대(아래 띠 · 꾹 누르기 차림) + 말해요 판 단계 1 · 2 · 3
import { open, st, shot, say, done, small, upper, SIZES } from './lib.mjs';
const ORDER = ['help', 'stop', 'rest', 'give', 'more', 'home', 'hurt', 'toilet', 'hungry', 'thirsty', 'sleepy', 'loud', 'bright', 'hot', 'cold', 'good', 'bad', 'scared', 'angry', 'sad'];
const keysOn = (page) => page.evaluate(() => [...document.querySelectorAll('.board .card')].map((c) => c.dataset.key));
const rects = (page) => page.evaluate(() => [...document.querySelectorAll('.board .card')].map((c) => { const r = c.getBoundingClientRect(); return [c.dataset.key, Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; }));
const holdOpen = async (page) => { await page.click('#bar [data-go="more"]'); await page.locator('.row[data-go="set"]').scrollIntoViewIfNeeded(); const b = await page.locator('.row[data-go="set"]').boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.waitForTimeout(1150); await page.mouse.up(); await page.waitForTimeout(250); };
for (const size of Object.keys(SIZES)) {
  const t0 = Date.now();
  const { page, ctx } = await open(size);
  const ms = await page.evaluate(() => Math.round(window.__go.ready));
  let s = await st(page);
  say(s.screen === 'talk' && s.stage === 2 && ms < 1000, `[${size}] 열면 말 판(단계 2)이 ${ms} ms 에 뜬다`);
  say(JSON.stringify(await keysOn(page)) === JSON.stringify(['help', 'stop', 'toilet', 'hurt', 'good', 'bad']), `[${size}] 단계 2 처음 값 여섯 장이 제자리`);
  await shot(page, `g1_${size}_s2`);
  // 짧게 누르면 차림이 안 열린다
  await page.click('#bar [data-go="more"]'); await page.click('.row[data-go="set"]'); await page.waitForTimeout(300);
  say((await st(page)).screen === 'more', `[${size}] 차림을 짧게 누르면 안 열린다`);
  await holdOpen(page);
  say((await st(page)).screen === 'set', `[${size}] 차림을 꾹(1초) 누르면 열린다`);
  if (size === 'phone') await shot(page, 'g1_set');
  // 단계 3
  await page.click('[data-stage="3"]'); await page.click('#bar [data-go="talk"]'); await page.waitForTimeout(200);
  say(JSON.stringify(await keysOn(page)) === JSON.stringify(ORDER), `[${size}] 단계 3: 스무 장이 묶음 차례로 제자리`);
  const r3 = await rects(page); await shot(page, `g1_${size}_s3`);
  const sm = await small(page, '.board .card, #bar button'); say(!sm.length, `[${size}] 단계 3 누름 자리 64px 이상` + (sm.length ? ' · ' + sm.slice(0, 4).join(', ') : ''));
  if (!size.startsWith('land')) { const up = await upper(page, '.board .card, #bar button'); say(!up.length, `[${size}] 누르는 것이 모두 아래 2/3 에` + (up.length ? ' · 위에 걸침: ' + up.join(', ') : '')); }
  // 같은 단계에서 다른 화면을 다녀와도 자리가 같다
  await page.click('#bar [data-go="more"]'); await page.click('#bar [data-go="talk"]'); await page.waitForTimeout(150);
  say(JSON.stringify(await rects(page)) === JSON.stringify(r3), `[${size}] 다른 화면을 다녀와도 스무 장의 자리가 그대로`);
  // 한 벌 규칙 뒤: 카드는 그림 카드이거나 글자 카드다. 어느 쪽이든 낱말이 카드 밖으로 나가지 않고, 그림 카드의 그림은 받아져 있다
  const txt = await page.evaluate(() => [...document.querySelectorAll('.board .card')].every((c) => (c.classList.contains('text') || (c.classList.contains('art') && c.querySelector('img.pic')?.naturalWidth > 0)) && c.querySelector('.w').scrollWidth <= c.clientWidth + 1 && c.querySelector('.w').getBoundingClientRect().bottom <= c.getBoundingClientRect().bottom + 0.5));
  say(txt, `[${size}] 스무 장이 다 보인다(그림 카드든 글자 카드든 낱말이 카드 밖으로 안 나감)`);
  // 단계 1 + 두 장 바꾸기
  await holdOpen(page); await page.click('[data-stage="1"]'); await page.click('[data-slot="0"]'); await page.click('#sheet .card[data-key="more"]'); await page.click('[data-slot="1"]'); await page.click('#sheet .card[data-key="stop"]');
  if (size === 'phone') await shot(page, 'g1_set_s1');
  await page.click('#bar [data-go="talk"]'); await page.waitForTimeout(150);
  say(JSON.stringify(await keysOn(page)) === JSON.stringify(['more', 'stop']), `[${size}] 단계 1: 차림에서 고른 두 장(더 · 그만)`);
  await shot(page, `g1_${size}_s1`);
  // 단계 2 칸 바꾸기: 3번 칸을 「물」 대신 「쉬고 싶어요」로
  await holdOpen(page); await page.click('[data-stage="2"]'); await page.click('[data-slot="2"]'); await page.click('#sheet .card[data-key="rest"]'); await page.click('#bar [data-go="talk"]'); await page.waitForTimeout(150);
  say(JSON.stringify(await keysOn(page)) === JSON.stringify(['help', 'stop', 'rest', 'hurt', 'good', 'bad']), `[${size}] 단계 2: 차림에서 바꾼 칸이 그 자리에`);
  say(!page.errs.length, `[${size}] 콘솔 오류 0` + (page.errs.length ? ' · ' + page.errs.slice(0, 3).join(' | ') : ''));
  await ctx.close();
  console.log(`  (${size} ${((Date.now() - t0) / 1000).toFixed(1)}초)`);
}
await done();
