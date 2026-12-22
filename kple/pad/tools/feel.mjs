/* 손맛 규격의 「재는 값」을 잰다(설계 8장).   node kple/pad/tools/feel.mjs <놀이> [--base=주소]
 * 닿음 → 첫 변화(다음 그리기)까지 50ms 안 · 멈칫 길이 50~70ms · 소리를 꺼도 오류 0. 화면 없는 곳(소프트웨어 그래픽)에서는 그리기가 느려 닿음 값이 실제 기기보다 크게 나온다 — 그래서 「바뀜을 건 때」(applied)도 같이 적는다. */
import { open, page, sleep, words, gameUrl, fingers, sitDown, opt } from './lib.mjs';
const name = words[0] || 'blank', B = await open(); const { ctx, pg, log } = await page(B.browser, { width: +opt('w', 800), height: Math.round(+opt('w', 800) * .625), touch: true }   /* --w=480: 장면이 무거운 놀이는 창을 줄여 이 기계의 그리기 값을 던다 */); await pg.goto(B.base + gameUrl(name, 'nodemo&seed=2&len=60&lite')); const F = await fingers(pg); let bad = 0;
if (!await sitDown(pg, F)) { console.log('✗ 한 판이 시작되지 않음'); process.exit(1); } await sleep(400);
const at = z => pg.evaluate(z => { const e = window.__padGame.right(z); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, z), pull = await pg.evaluate(() => window.__padGame.pullBy());
await pg.evaluate(() => { window.__padFeel.length = 0; });
for (let i = 0; i < 6; i++) { const z = i % 2, p = await at(z); if (!p) { await sleep(500); continue; } await F.down(1, p[0], p[1]); await sleep(90); await F.glide({ 1: [p[0], p[1] + pull * 1.3] }, 5); await sleep(30); await F.up(1); await sleep(900); }
const data = await pg.evaluate(() => window.__padFeel.slice()), T = data.filter(d => d.k === 'touch'), H = data.filter(d => d.k === 'hitstop' && !d.skipped), med = a => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : NaN, max = a => a.length ? Math.max(...a) : NaN;
const lag = T.map(d => d.lag), app = T.map(d => d.applied), hs = H.map(d => d.ms);
const okTouch = T.length >= 4 && med(lag) <= 50, okStop = H.length >= 3 && hs.every(v => v >= 50 && v <= 70); if (!okTouch || !okStop) bad++;
await pg.click('.pad-snd'); const before = log.errors.length; for (let i = 0; i < 2; i++) { const p = await at(i); if (!p) continue; await F.down(1, p[0], p[1]); await sleep(60); await F.glide({ 1: [p[0], p[1] + pull * 1.3] }, 4); await F.up(1); await sleep(800); }
const fps = await pg.evaluate(() => window.__padStage ? window.__padStage.fps : 0); const muted = await pg.evaluate(() => window.__padSound.muted), errs = log.errors.length; if (errs || !muted) bad++;
console.log(`${bad ? '실패' : '통과'} — 닿음 → 첫 변화 가운데값 ${med(lag).toFixed(1)}ms(가장 느린 ${max(lag).toFixed(1)}ms · 바뀜을 건 때 ${med(app).toFixed(1)}ms) ${T.length}번 · 멈칫 ${hs.map(v => v.toFixed(0)).join(' ')}ms · 소리 끔 ${muted} 뒤 오류 ${errs - before} · 콘솔 오류 ${errs} · 이 기계의 초당 장면 ${fps.toFixed(0)}장(화면 없는 소프트웨어 그래픽 — 닿음 값은 한 장면 길이만큼 늦게 재진다)`);
if (errs) console.log(log.errors.slice(0, 3).join('\n')); await B.close(); process.exit(bad ? 1 : 0);
