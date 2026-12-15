// 관문 5: 안전(연락 카드 · 그림으로 저장 · 세 장) + 처음 안내 + 남겨요 / 남기지 않아요 + 모두 지우기 + 이럴 땐 이렇게
import { open, st, shot, say, done, small, URL0, watch } from './lib.mjs';
const size = process.argv.find((a) => a.startsWith('size='))?.slice(5) || 'phone';
const goKeys = (page) => page.evaluate(() => ({ local: Object.keys(localStorage).filter((k) => k.startsWith('go:')), session: Object.keys(sessionStorage).filter((k) => k.startsWith('go:')) }));
const holdOpen = async (page) => { await page.click('#bar [data-go="more"]'); await page.locator('.row[data-go="set"]').scrollIntoViewIfNeeded(); const b = await page.locator('.row[data-go="set"]').boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.waitForTimeout(1150); await page.mouse.up(); await page.waitForTimeout(250); };
async function fill(page) {
  await holdOpen(page); await page.click('[data-stage="3"]');
  await page.fill('[data-c="nick"]', '하늘이'); await page.locator('[data-c="nick"]').dispatchEvent('change');
  await page.fill('[data-c="phone"]', '010-1234-5678'); await page.locator('[data-c="phone"]').dispatchEvent('change');
}
// 1) 처음 열면: 판이 먼저, 위에 작은 안내
let { ctx, page } = await open(size);
let s = await st(page); say(s.screen === 'talk' && (await page.locator('.care.first').count()) === 1 && s.cards.length === 6, '처음 열면 말 판이 바로 뜨고, 위에 「처음 쓰시나요?」가 작게(앞을 막지 않음)');
await shot(page, `g5_${size}_firstnote`);
if (size === 'land') { await page.click('#bar [data-go="more"]'); await page.click('.row[data-go="first"]'); } else await page.click('[data-first]');
await page.waitForTimeout(150);
await page.click('[data-try]'); await page.waitForTimeout(100);
say((await page.evaluate(() => window.__go.voice.played.at(-1) || '')).includes('audio/child/'), '안내 1장: 카드를 눌러 보면 아이 목소리');
await shot(page, `g5_${size}_first1`);
await page.click('[data-next]'); await page.click('[data-next]'); await page.click('[data-next]'); await page.waitForTimeout(100);
await shot(page, `g5_${size}_first4`);
say((await page.locator('[data-keep]').count()) === 2, '안내 끝에 「이 폰에 차림을 남길까요?」 남겨요 / 남기지 않아요');
await page.click('[data-keep="0"]'); await page.waitForTimeout(150);
s = await st(page); say(s.screen === 'talk' && !s.keep && (await page.locator('.care.first').count()) === 0, '남기지 않아요 → 말 판으로, 안내 쪽지는 사라짐');
// 2) 남기지 않아요: 차림 · 연락 카드를 적고 창을 닫으면 아무것도 안 남는다
await fill(page);
let k = await goKeys(page); say(!k.local.length, `남기지 않아요: 폰(localStorage)에 길잡이 것 없음 ${JSON.stringify(k.local)}`);
// 아파요에서 짚은 곳도
await page.click('#bar [data-go="talk"]'); await page.click('.board .card[data-key="hurt"]'); await page.waitForTimeout(1700); await page.click('.body-scr .col button[data-part="tummy"]');
k = await goKeys(page); say(!k.local.length, '남기지 않아요: 아파요에서 짚은 곳도 폰에 남지 않음');
await page.close();
page = watch(await ctx.newPage()); await page.goto(URL0); await page.waitForFunction(() => window.__go?.ready);
k = await goKeys(page); s = await st(page);
say(!k.local.length && !k.session.length && s.stage === 2 && !s.keep, `창을 닫고 다시 열면 처음 값(단계 ${s.stage}) · 저장소에 길잡이 것 ${k.local.length + k.session.length}개`);
// 3) 남겨요: 다시 열어도 그대로
await holdOpen(page); await page.click('[data-keep="1"]'); await page.waitForTimeout(100);
await fill(page);
await page.click('#bar [data-go="talk"]'); await page.click('.board .card[data-key="hurt"]'); await page.waitForTimeout(1700); await page.click('.body-scr .col button[data-part="ear"]');
k = await goKeys(page); say(k.local.includes('go:v1') && k.local.includes('go:keep') && k.local.includes('go:pain'), `남겨요: 폰에 ${k.local.join(' · ')}`);
const stored = await page.evaluate(() => localStorage.getItem('go:v1'));
say(!/count|press|tap|횟수/.test(stored), '남긴 것에 「무엇을 몇 번 눌렀나」가 없다');
await page.close();
page = watch(await ctx.newPage()); await page.goto(URL0); await page.waitForFunction(() => window.__go?.ready);
s = await st(page); say(s.keep && s.stage === 3, `남겨요: 창을 닫고 다시 열어도 그대로(단계 ${s.stage})`);
// 연락 카드
await page.click('#bar [data-go="more"]'); await page.click('.row[data-go="safe"]'); await page.click('[data-contact]'); await page.waitForTimeout(150);
s = await st(page); say(/하늘이/.test(s.card) && /천천히 말해 주세요/.test(s.card) && /010-1234-5678/.test(s.card), `연락 카드 한 화면: 「${s.card.replace(/\n/g, ' / ')}」`);
await shot(page, `g5_${size}_contact`);
const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 8000 }).catch(() => null), page.click('[data-png]')]);
if (dl) { const p = await dl.path(); const { statSync } = await import('node:fs'); say(dl.suggestedFilename() === '연락카드.png' && statSync(p).size > 20000, `그림으로 저장: ${dl.suggestedFilename()} ${Math.round(statSync(p).size / 1024)} kB`); await dl.saveAs((await import('node:path')).join((await import('./lib.mjs')).out, `g5_contact_lock.png`)); }
else say(false, '그림으로 저장: 파일이 안 나옴');
await page.emulateMedia({ media: 'print' });
const pc = await page.evaluate(() => { const e = document.getElementById('printcard'); const r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), app: getComputedStyle(document.getElementById('app')).display }; });
say(pc.app === 'none' && Math.abs(pc.w - 204) < 4 && Math.abs(pc.h - 325) < 4, `인쇄: 목걸이 크기 한 장(${pc.w}×${pc.h}px ≈ 54×86mm), 나머지 화면은 숨김`);
await page.screenshot({ path: (await import('node:path')).join((await import('./lib.mjs')).out, `g5_${size}_print.jpg`), type: 'jpeg' });
await page.emulateMedia({ media: 'screen' });
const noDx = await page.evaluate(() => [...document.querySelectorAll('input, textarea')].length);
// 4) 모두 지우기
await holdOpen(page);
const labels = await page.evaluate(() => [...document.querySelectorAll('.field span')].map((e) => e.textContent));
say(labels.length === 3 && !labels.some((l) => /진단|장애|병명/.test(l)), `연락 카드 칸은 셋(${labels.join(' · ')}), 진단 이름을 적는 칸 없음`);
await shot(page, `g5_${size}_set`);
await page.click('[data-wipe]'); await page.waitForTimeout(100); s = await st(page); say(s.keep && s.stage === 3, '모두 지우기는 한 번 누르면 묻기만 한다');
await page.click('[data-wipe]'); await page.waitForTimeout(200);
k = await goKeys(page); s = await st(page); say(!k.local.length && !s.keep && s.stage === 2, `한 번 더 누르면 다 지워짐(남은 것 ${k.local.length + k.session.length}) · 처음 값 · 남기지 않아요`);
// 5) 이럴 땐 이렇게 · 더 많은 말 · 안전 세 장
await page.click('#bar [data-go="more"]'); await page.click('.row[data-go="tips"]'); await page.waitForTimeout(100);
say((await page.locator('.tip').count()) === 4, '이럴 땐 이렇게 넷'); await shot(page, `g5_${size}_tips`);
await page.click('#bar [data-go="more"]'); await shot(page, `g5_${size}_more`);
const sm = await small(page, '.screen button, #bar button'); say(!sm.length, '「더」 누름 자리 64px 이상' + (sm.length ? ' · ' + sm.join(', ') : ''));
await page.click('.row[data-go="safe"]'); await shot(page, `g5_${size}_safe`);
let ok3 = 0; for (const key of ['s_stop', 's_wait', 's_hand']) { await page.click(`.three .card[data-key="${key}"]`); await page.waitForTimeout(80); const v = await page.evaluate(() => window.__go.voice.played.at(-1)); if ((await st(page)).big === key && /audio\/guide\//.test(v)) ok3++; await page.mouse.click(5, 5); }
say(ok3 === 3, `세 장(멈춰 · 기다려 · 손 잡아요) 큰 카드 + 말소리 ${ok3}/3`);
say(!page.errs.length, '콘솔 오류 0' + (page.errs.length ? ' · ' + page.errs.slice(0, 3).join(' | ') : ''));
await done();
