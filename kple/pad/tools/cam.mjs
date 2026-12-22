/* 카메라판을 가짜 몸 둘(?mouse=1)로 끝까지.   node kple/pad/tools/cam.mjs <놀이> [--rounds=1] [--base=주소]
 * 자리 잡기(둘 다 초록) → 셋 둘 하나 → 한 판(놀이가 __padGame.camPlan 을 주면 그대로 짚고 끌어내린다) → 끝 → 손 들어 한 판 더.
 * 가짜 몸 둘은 같은 마우스를 따라 같이 움직인다(엔진의 마우스 모드). Q = 왼손 들기 · E = 오른손 들기 · W = 두 손. 진짜 카메라는 준호 손. */
import { open, page, sleep, words, gameUrl, until, opt } from './lib.mjs';
const name = words[0] || 'blank', rounds = +opt('rounds', 1), B = await open(); const { ctx, pg, log } = await page(B.browser, { width: 1280, height: 800 }); const note = []; let bad = 0;
await pg.goto(B.base + gameUrl(name, 'input=cam&mouse=1&nodemo&seed=6&len=8&lite')); await pg.mouse.move(640, 400);
const green = await until(pg, () => window.__padCam && window.__padCam.inSpot(0) && window.__padCam.inSpot(1), 15000); if (!green) { bad++; note.push('가짜 몸 둘이 자리에 들어오지 않음'); }
const began = await until(pg, () => window.__pad.S.phase === 'play', 20000); if (!began) { bad++; note.push('자리 잡기 뒤 한 판이 시작되지 않음'); }
let pulls = 0, cross = null;
if (began) for (let r = 0; r < rounds; r++) { const plan = await pg.evaluate(() => !!(window.__padGame && window.__padGame.camPlan));
  if (plan) { // 놀이가 알려 주는 대로: { x(마우스 x), key('q' | 'e') } 로 손을 맞는 꼬리표 위에 올렸다가(0.3초) 내린다
    if (cross == null) { const c = await pg.evaluate(() => window.__padGame.camCross ? window.__padGame.camCross() : null); if (c) { await pg.mouse.move(c.x, c.y || 400); await pg.keyboard.down(c.key); await sleep(700); cross = await pg.evaluate(() => window.__padGame.camHeld()); await pg.keyboard.up(c.key); await sleep(300); if (cross.some(h => h.wrong)) { bad++; note.push('왼쪽 사람의 손목이 오른편 줄을 잡음'); } } }
    for (let i = 0; i < 400; i++) { const ph = await pg.evaluate(() => window.__pad.S.phase); if (ph !== 'play') break; const p = await pg.evaluate(() => window.__padGame.camPlan()); if (!p) { await sleep(150); continue; } await pg.mouse.move(p.x, p.y || 400); await pg.keyboard.down(p.key); await sleep(380); await pg.keyboard.up(p.key); await sleep(260); pulls = await pg.evaluate(() => window.__padGame.camPulls ? window.__padGame.camPulls() : 0); } }
  const ended = await until(pg, () => window.__pad.S.phase === 'end' && window.__pad.S.shown, 90000); if (!ended) { bad++; note.push(`${r + 1}째 판이 끝나지 않음`); break; }
  if (r < rounds - 1 || rounds === 1) { await pg.keyboard.down('w'); const again = await until(pg, () => window.__pad.S.phase === 'count' || window.__pad.S.phase === 'play', 8000); await pg.keyboard.up('w'); if (!again) { bad++; note.push('손을 들어도 한 판 더가 안 됨'); break; } if (rounds > 1) await until(pg, () => window.__pad.S.phase === 'play', 10000); } }
const S = await pg.evaluate(() => ({ log: window.__pad.S.log.length, frames: window.__padCam ? window.__padCam.st.frames : 0, err: window.__padCam ? window.__padCam.st.error : '없음' })); if (log.errors.length) { bad++; note.push('콘솔 오류 ' + log.errors[0]); }
for (const n of note) console.log('✗ ' + n); console.log(`${bad ? '실패' : '통과'} — 자리 잡기 초록 ${!!green} · 끝난 판 ${S.log} · 카메라로 당긴 줄 ${pulls} · 남의 줄 잡기 ${cross ? cross.filter(h => h.wrong).length : '안 봄'} · 가짜 몸 장면 ${S.frames} · 콘솔 오류 ${log.errors.length}`); await B.close(); process.exit(bad ? 1 : 0);
