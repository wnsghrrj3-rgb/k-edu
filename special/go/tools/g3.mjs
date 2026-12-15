// 관문 3: 지금-다음 + 기다려요 (+ 지금-다음 구석의 안전 세 장)
import { open, st, shot, say, done, small, URL0 } from './lib.mjs';
const size = process.argv.find((a) => a.startsWith('size='))?.slice(5) || 'phone';
const { page } = await open(size, { url: URL0 + '?speed=60' });
const V = () => page.evaluate(() => ({ ...window.__go.voice }));
const lastSay = async () => (await V()).played.at(-1) || '';
const man = await page.evaluate(async () => (await (await fetch('voice/manifest.json')).json()).files);
const fileOf = (t) => man['guide|' + t];
await page.click('#bar [data-go="next"]'); await page.waitForTimeout(200);
await shot(page, `g3_${size}_empty`);
// 두 장: 병원 → 집
await page.click('[data-pick]'); await page.click('#sheet .card[data-key="n_clinic"]'); await page.click('#sheet .card[data-key="n_home"]'); await page.click('#sheet button:has-text("두 장이면 돼요")'); await page.waitForTimeout(150);
let s = await st(page); say(JSON.stringify(s.plan) === '["n_clinic","n_home"]', `두 장 고르기: ${s.plan}`);
say((await lastSay()) === fileOf('지금은 병원.'), '고르면 「지금은 병원.」');
await shot(page, `g3_${size}_two`);
const sm = await small(page, '.nx button, #bar button'); say(!sm.length, '지금-다음 누름 자리 64px 이상' + (sm.length ? ' · ' + sm.join(', ') : ''));
await page.click('[data-done]'); await page.waitForTimeout(600);
s = await st(page); say(JSON.stringify(s.plan) === '["n_home"]' && (await lastSay()) === fileOf('다음은 집.'), '「다 했어요」: 지금이 접히고 다음이 올라옴 + 「다음은 집.」');
await page.click('[data-done]'); await page.waitForTimeout(300); s = await st(page); say(!s.plan.length && (await lastSay()) === fileOf('다 했어요.'), '마지막 장에서 「다 했어요」 → 빈 판 + 「다 했어요.」');
// 세 장: 집 → 밥 → 놀이터
await page.click('[data-pick]'); for (const k of ['n_home', 'n_meal', 'n_play']) await page.click(`#sheet .card[data-key="${k}"]`); await page.waitForTimeout(200);
s = await st(page); say(s.plan.length === 3 && (await page.locator('.slot').count()) === 3, '세 장(지금 · 다음 · 그다음)이 보인다');
await shot(page, `g3_${size}_three`);
await page.click('[data-done]'); await page.waitForTimeout(600); s = await st(page);
say(JSON.stringify(s.plan) === '["n_meal","n_play"]' && (await lastSay()) === fileOf('다음은 밥.'), '세 장에서 넘기면 「다음은 밥.」, 두 장 남음');
// 구석의 안전 단추
await page.click('.safe-mini [data-safe="s_hand"]'); await page.waitForTimeout(200); s = await st(page);
say(s.screen === 'safe' && s.big === 's_hand' && (await lastSay()) === fileOf('손 잡아요.'), '지금-다음 구석의 「손 잡아요」 → 큰 카드 + 말소리');
await shot(page, `g3_${size}_safe`);
await page.mouse.click(5, 5);
// 기다려요: 1분(확인용 60배) → 다음 = 지금-다음의 다음(놀이터)
await page.click('#bar [data-go="more"]'); await page.click('.row[data-go="wait"]'); await page.waitForTimeout(200);
await shot(page, `g3_${size}_wait_setup`);
s = await st(page); say(s.next === 'n_play', `기다려요의 「다음」은 지금-다음에서 가져온다(${s.next})`);
await page.click('[data-min="1"]'); await page.click('[data-go]'); await page.waitForTimeout(350);
s = await st(page); say(s.running && s.nextShown && s.p > 0.2 && s.p < 0.9, `줄어드는 중에도 「다음」 카드가 보인다(남은 몫 ${s.p})`);
say(s.awake === true, '화면 꺼짐 막기(Wake Lock)가 걸렸다');
const txt = await page.evaluate(() => document.querySelector('.wt .run').innerText); say(!/\d/.test(txt), `기다리는 화면에 숫자가 없다 「${txt.replace(/\n/g, ' / ')}」`);
await shot(page, `g3_${size}_wait_run`);
await page.waitForTimeout(1800); s = await st(page); const v = await V();
say(s.over && s.nextShown && v.played.includes('chime:soft') && v.played.at(-1) === fileOf('다음은 놀이터.'), '다 줄면 부드러운 소리 + 「다음은 놀이터.」 + 다음 카드가 커짐');
await shot(page, `g3_${size}_wait_end`);
// 조금 더(꾹)
const b = await page.locator('[data-more]').boundingBox(); await page.mouse.move(b.x + 20, b.y + 20); await page.mouse.down(); await page.waitForTimeout(1150); await page.mouse.up(); await page.waitForTimeout(150);
s = await st(page); say(!s.over && s.p > 0.3, `「조금 더」를 꾹 누르면 1분 더(남은 몫 ${s.p})`);
await page.click('[data-more]'); await page.waitForTimeout(100);
say(!page.errs.length, '콘솔 오류 0' + (page.errs.length ? ' · ' + page.errs.slice(0, 3).join(' | ') : ''));
await done();
