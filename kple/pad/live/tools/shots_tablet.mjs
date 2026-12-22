/* 반 전체 한 판 — 태블릿 쪽 사진(가짜 방): 놀이 화면 위의 기다림 · 달리는 중(위 띠) · 끝 「칠판을 봐요」. 가로 · 세로 둘 다.
 *   node kple/pad/live/tools/shots_tablet.mjs      → handoff/kple/pad/shots/live/5_태블릿_*.png */
import { open, sleep, until } from '../../tools/lib.mjs'; import { roomCtx, watch } from './local.mjs'; import { PLAYERS } from './players.mjs';
const B = await open(), OUT = '/home/user/handoff/kple/pad/shots/live/'; let bad = 0;
for (const [key, w, h, tag] of [['tangram', 1280, 800, '가로'], ['numslot', 800, 1280, '세로'], ['magnet', 1280, 800, '카메라']]) {
  const ctx = await roomCtx(B.browser, { width: w, height: h, teacher: true, fakeRoom: true }), bd = await watch(ctx), tb = await watch(ctx);
  await bd.pg.goto(`${B.base}/kple/pad/live/board.html?len=14`, { waitUntil: 'load' }); await until(bd.pg, () => window.__padBoard && window.__padBoard.loaded, 30000);
  await bd.pg.click(`.b-door[data-game="${key}"]`); await bd.pg.click('#open'); const code = await until(bd.pg, () => window.__padBoard.ready && window.__padBoard.ctx.roomCode, 15000);
  await tb.pg.bringToFront(); await tb.pg.goto(`${B.base}/kmotion/${key}/?room=${code}&grp=4&num=2${key === 'magnet' ? '&mouse=1' : ''}`, { waitUntil: 'load' });
  await until(tb.pg, () => window.__kpleLive && window.__kpleLive.phase() === 'wait', 15000); await sleep(400); await tb.pg.screenshot({ path: `${OUT}5_태블릿_${tag}_1기다림.png` });
  await bd.pg.evaluate(() => document.querySelector('#start').click()); await until(tb.pg, () => window.__kpleLive.phase() === 'count', 5000); await sleep(300); await tb.pg.screenshot({ path: `${OUT}5_태블릿_${tag}_2셋둘하나.png` });
  await until(tb.pg, () => window.__kpleLive.phase() === 'run', 8000); await PLAYERS[key](tb.pg, 5000); await sleep(1200); await tb.pg.screenshot({ path: `${OUT}5_태블릿_${tag}_3달림.png` });
  const lay = await tb.pg.evaluate(() => { const band = document.getElementById('kl-band').getBoundingClientRect(), st = document.getElementById('stage').getBoundingClientRect(); return { band: Math.round(band.height), bandTxt: document.getElementById('kl-band').textContent, stageTop: Math.round(st.top), stageBottom: Math.round(st.bottom), vh: innerHeight, scroll: document.documentElement.scrollHeight > innerHeight + 1 }; });
  await until(tb.pg, () => window.__kpleLive.phase() === 'end', 20000); await sleep(500); await tb.pg.screenshot({ path: `${OUT}5_태블릿_${tag}_4끝.png` });
  const errs = [...bd.log.errors, ...tb.log.errors].filter(e => !/favicon/.test(e)); const ok = lay.stageTop >= lay.band && lay.stageBottom <= lay.vh + 1 && !lay.scroll && !errs.length; if (!ok) bad++;
  console.log(`${ok ? '됨  ' : '안 됨'} · ${key} ${w}×${h}: 위 띠 ${lay.band}px 「${lay.bandTxt}」 · 놀이 무대 ${lay.stageTop}~${lay.stageBottom}px(화면 ${lay.vh}px) · 스크롤 ${lay.scroll ? '생김' : '없음'} · 콘솔 오류 ${errs.length}${errs.length ? ' — ' + errs.slice(0, 3).join(' | ') : ''}`); await ctx.close(); }
await B.close(); process.exit(bad ? 1 : 0);
