// 관문 6: 찾아요 + 숨 쉬어요 + 홈의 문과 QR + 인터넷 없이 열기(비행기 모드) + 홈 화면에 올리기
import { open, st, shot, say, done, small, URL0, base, here, watch } from './lib.mjs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { FIND, findSay, FIND_THIS, FIND_DONE } from '../js/data.js';
const size = process.argv.find((a) => a.startsWith('size='))?.slice(5) || 'phone';
let { ctx, page } = await open(size, { url: URL0 + '?speed=10' });
const V = () => page.evaluate(() => ({ ...window.__go.voice }));
const man = await page.evaluate(async () => (await (await fetch('voice/manifest.json')).json()).files);
const fileOf = (t) => man['guide|' + t];
// 1) 찾아요: 가게
await page.click('#bar [data-go="more"]'); await page.click('.row[data-go="find"]'); await page.waitForTimeout(150);
await shot(page, `g6_${size}_find_choose`);
say(await page.locator('.fd .top small:has-text("써 보는 조각")').count() === 1, '구석에 「써 보는 조각이에요」');
await page.click('[data-place="store"]'); await page.waitForTimeout(150);
let s = await st(page), v = await V();
say(s.n === 4 && v.played.at(-1) === fileOf(findSay(s.word)), `가게: 네 가지 중 첫 카드 「${s.word}」 + 말소리 「${findSay(s.word)}」`);
await shot(page, `g6_${size}_find_card`);
const sm = await small(page, '.fd button, #bar button'); say(!sm.length, '찾아요 누름 자리 64px 이상' + (sm.length ? ' · ' + sm.join(', ') : ''));
await page.click('.fd .play .card'); await page.waitForTimeout(1000); v = await V(); s = await st(page);
say(v.played.includes('chime:found') && s.i === 1 && v.played.at(-1) === fileOf(findSay(s.word)), `찾아서 누르면 짧은 소리 + 다음 카드 「${s.word}」`);
await page.click('[data-skip]'); await page.waitForTimeout(100); s = await st(page); say(s.i === 2 && s.skipped === 1, '못 찾으면 「다음」으로 넘김(틀림 없음)');
await page.click('.fd .play .card'); await page.waitForTimeout(1000); await page.click('.fd .play .card'); await page.waitForTimeout(1000);
s = await st(page); v = await V(); say(s.end && v.played.at(-1) === fileOf(FIND_DONE), '다 하면 「다 찾았어요.」(점수 · 시간 없음)');
const endTxt = await page.evaluate(() => document.querySelector('.fd').innerText); say(!/\d|점|초/.test(endTxt.replace('써 보는 조각이에요', '')), `끝 화면에 숫자 · 점수 없음 「${endTxt.replace(/\n/g, ' / ')}」`);
await shot(page, `g6_${size}_find_end`);
// 사진으로 「이거 찾아요」
await page.click('[data-back]'); await page.waitForTimeout(100);
await page.setInputFiles('[data-file]', { name: 'x.jpg', mimeType: 'image/jpeg', buffer: await readFile(path.join(here, '../img/look/store_2.jpg')) });
await page.waitForTimeout(800); s = await st(page); v = await V();
say(s.place === 'photo' && v.played.at(-1) === fileOf(FIND_THIS) && await page.locator('.fd .play .card.art img').count() === 1, '사진을 찍으면 그 사진 한 장으로 「이거 찾아요.」');
await shot(page, `g6_${size}_find_photo`);
// 2) 숨 쉬어요(열 배 빠르게: 한 번 1초)
await page.click('#bar [data-go="more"]'); await page.click('.row[data-go="breathe"]');
const seen = []; const tEnd = Date.now() + 3000; while (Date.now() < tEnd) { await page.waitForTimeout(40); const b = await st(page); seen.push([b.phase, b.scale]); }
const ins = seen.filter((x) => x[0] === 'in'), outs = seen.filter((x) => x[0] === 'out');
say(ins.length && outs.length && Math.max(...seen.map((x) => x[1])) > 0.85 && Math.min(...seen.map((x) => x[1])) < 0.6, `숨 쉬어요: 빛이 커졌다(들이쉬어요) 작아졌다(내쉬어요) · 크기 ${Math.min(...seen.map((x) => x[1]))}~${Math.max(...seen.map((x) => x[1]))}`);
say(outs.length > ins.length, `내쉬는 쪽이 조금 길게(들이쉬어요 ${ins.length} · 내쉬어요 ${outs.length})`);
await shot(page, `g6_${size}_breathe`);
await page.waitForTimeout(5200); s = await st(page); say(s.done, '1분(빠르게 6초) 뒤 끝');
// 3) 홈의 문 · QR · 가정에서
await page.goto(base + '/special/'); await page.waitForLoadState('load');
const qr = await page.evaluate(() => { const i = document.querySelector('.godoor img'); return i ? { ok: i.complete && i.naturalWidth > 0, vis: getComputedStyle(i).display !== 'none' } : null; });
say(qr && qr.ok, `홈에 길잡이 문 + QR 그림(${size} 에서 QR ${qr?.vis ? '보임' : '숨김: 폰에서는 문만'})`);
await shot(page, `g6_${size}_home`);
await page.click('.godoor'); await page.waitForFunction(() => window.__go?.ready, null, { timeout: 15000 });
say(new URL(page.url()).pathname === '/special/go/', '홈의 문을 누르면 길잡이가 열린다');
await page.goto(base + '/special/family/'); await page.click('a[href="../go/"]'); await page.waitForFunction(() => window.__go?.ready, null, { timeout: 15000 });
say(new URL(page.url()).pathname === '/special/go/', '가정 화면에서도 길잡이로 이어진다');
// 4) 홈 화면에 올리기: 매니페스트 · 아이콘 · 서비스 워커
const mf = await page.evaluate(async () => { const l = document.querySelector('link[rel=manifest]'); const m = await (await fetch(l.href)).json(); const icons = await Promise.all(m.icons.map(async (i) => (await fetch(new URL(i.src, l.href))).ok)); return { name: m.name, display: m.display, start: m.start_url, icons: icons.every(Boolean), sizes: m.icons.map((i) => i.sizes) }; });
say(mf.name === '길잡이' && mf.display === 'standalone' && mf.icons && mf.sizes.includes('512x512'), `홈 화면에 올리기: 이름 「${mf.name}」 · ${mf.display} · 아이콘 ${mf.sizes.join(' ')}`);
await page.evaluate(() => navigator.serviceWorker.ready); await page.reload(); await page.waitForFunction(() => window.__go?.ready);
const ctl = await page.evaluate(() => !!navigator.serviceWorker.controller); say(ctl, '서비스 워커가 길잡이를 맡았다');
// 5) 비행기 모드
await page.waitForTimeout(1500);
page.offline = true; await ctx.setOffline(true);
await page.reload(); await page.waitForFunction(() => window.__go?.ready, null, { timeout: 15000 });
s = await st(page); say(s.screen === 'talk' && s.cards.length >= 2, '비행기 모드에서 다시 열어도 말 판이 뜬다');
const v0 = (await V()).played.length; await page.click('.board .card >> nth=0'); await page.waitForTimeout(200); v = await V();
say(v.played.length === v0 + 1 && /audio\/child\//.test(v.played.at(-1)) && !v.tts.length, '비행기 모드에서 카드를 누르면 파일 소리가 난다');
await shot(page, `g6_${size}_offline`);
for (const t of ['next', 'look', 'more']) { await page.click(`#bar [data-go="${t}"]`); await page.waitForTimeout(300); }
await page.click('#bar [data-go="look"]'); await page.click('[data-place="clinic"]'); await page.waitForTimeout(300);
const img = await page.evaluate(() => { const i = document.querySelector('.hero img'); return i.complete && i.naturalWidth > 0; });
say(img, '비행기 모드에서 미리 봐요 그림도 열린다');
const p2 = watch(await ctx.newPage()); p2.offline = true; await p2.goto(URL0); await p2.waitForFunction(() => window.__go?.ready, null, { timeout: 15000 });
say((await st(p2)).screen === 'talk', '비행기 모드에서 새 창으로 열어도 열린다');
await ctx.setOffline(false);
const errs = page.errs.filter((e) => !/못 받음/.test(e));
say(!errs.length, '콘솔 오류 0' + (errs.length ? ' · ' + errs.slice(0, 3).join(' | ') : ''));
await done();
