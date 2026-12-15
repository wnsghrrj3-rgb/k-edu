// 관문 4: 미리 봐요 네 곳 + 집에서 미리 해 보기 + 우리 동네 사진
import { open, st, shot, say, done, small, URL0, here } from './lib.mjs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { PLACES, END_LINE } from '../js/data.js';
const size = process.argv.find((a) => a.startsWith('size='))?.slice(5) || 'phone';
const SP = 10;      // 확인할 때 열 배 빠르게(한 장 0.5초)
const { page } = await open(size, { url: URL0 + '?speed=' + SP });
const V = () => page.evaluate(() => ({ ...window.__go.voice }));
const man = await page.evaluate(async () => (await (await fetch('voice/manifest.json')).json()).files);
await page.click('#bar [data-go="look"]'); await page.waitForTimeout(300);
await shot(page, `g4_${size}_list`);
for (const p of PLACES) {
  await page.click(`[data-place="${p.key}"]`); await page.waitForTimeout(250);
  const homes = await page.locator('.home').count(); const href = await page.locator('a.btn:has-text("입체 장면 열기")').getAttribute('href');
  say(homes === 3 && href === p.scene, `[${p.w}] 집에서 미리 해 보기 ${homes}가지 · 입체 장면 열기 → ${href}`);
  if (p.key === 'clinic') await shot(page, `g4_${size}_place`);
  const v0 = (await V()).played.length, t0 = Date.now();
  await page.click('[data-play]'); await page.waitForTimeout(100);
  if (p.key === 'clinic') await shot(page, `g4_${size}_view1`);
  await page.waitForFunction(() => window.__go.state().ended, null, { timeout: 20000 });
  const ms = (Date.now() - t0) * SP;
  const s = await st(page), v = await V(), f = v.played.slice(v0);
  const want = p.pages.map(([, l]) => man['guide|' + l]);
  say(s.pages === 6 && s.line === END_LINE, `[${p.w}] 여섯 장, 마지막 장 「${s.line}」`);
  say(JSON.stringify(f) === JSON.stringify(want), `[${p.w}] 장마다 한 줄이 파일 소리로 ${f.length}/6`);
  say(ms > 22000 && ms < 34000, `[${p.w}] 저절로 넘기면 끝까지 약 ${Math.round(ms / 1000)}초(30초 안팎)`);
  if (p.key === 'clinic') await shot(page, `g4_${size}_end`);
  if (p.key === 'haircut') { await page.click('.endbar [data-again]'); await page.waitForTimeout(100); await page.click('[data-auto]'); await page.click('[data-next]'); await page.click('[data-next]'); let s2 = await st(page); say(s2.page === 2 && !s2.auto, '손으로 넘기면 저절로가 멈추고 한 장씩'); await page.click('[data-prev]'); s2 = await st(page); say(s2.page === 1, '앞 장으로'); }
  await page.click('.vw [data-close], .endbar [data-close]').catch(() => {}); if ((await st(page)).viewing) { await page.click('[data-next]'); }
  await page.evaluate(() => document.querySelector('.vw')?.remove());
  await page.click('#bar [data-go="look"]'); await page.waitForTimeout(200);
}
const sm = await small(page, '.lk button, .lk a, #bar button'); say(!sm.length, '미리 봐요 누름 자리 64px 이상' + (sm.length ? ' · ' + sm.join(', ') : ''));
// 우리 동네 사진 여섯 장
await page.click('[data-place="mine"]'); await page.waitForTimeout(200);
const files = []; for (const id of ['store_1', 'store_2', 'store_3', 'crossing_1', 'crossing_3', 'clinic_1', 'haircut_1']) files.push({ name: id + '.jpg', mimeType: 'image/jpeg', buffer: await readFile(path.join(here, '../img/look', id + '.jpg')) });
await page.setInputFiles('[data-file]', files); await page.waitForTimeout(1200);
let s = await st(page); say(s.photos === 6, `사진 일곱 장을 넣으면 여섯 장까지만 담긴다(${s.photos})`);
const lines = ['문을 열고 들어가요', '우유를 찾아요', '줄을 서요', '길 앞에 서요', '초록 불에 건너요', '병원 문이에요'];
for (let i = 0; i < 6; i++) { await page.fill(`.my input[data-i="${i}"]`, lines[i]); await page.locator(`.my input[data-i="${i}"]`).dispatchEvent('change'); }
await page.waitForTimeout(150); await shot(page, `g4_${size}_mine`);
await page.click('[data-play]'); await page.waitForTimeout(100);
await page.waitForFunction(() => window.__go.state().ended, null, { timeout: 20000 });
s = await st(page); say(s.pages === 7 && s.line === END_LINE, `우리 동네 사진 여섯 장이 같은 틀로 넘어가고 끝 장 「${s.line}」`);
const tts = (await V()).tts; say(lines.every((l) => tts.includes(l)), '사진의 한 줄은 폰의 읽어 주기로 읽는다(파일이 없는 말)');
await shot(page, `g4_${size}_mine_view`);
say(!page.errs.length, '콘솔 오류 0' + (page.errs.length ? ' · ' + page.errs.slice(0, 3).join(' | ') : ''));
await done();
