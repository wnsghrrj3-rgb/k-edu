/* 반 전체 한 판 — 결승 점수를 정하려고 놀이마다 세 판(60초)씩 돌려 본다(방 없이 · 마우스 · 터치). 「한 판에 잘하는 아이가 내는 점수」의 어림에 쓴다.
 *   node kple/pad/live/tools/play3.mjs [놀이 열쇠…] [--sec=60] [--n=3]      놀이마다 판마다의 점수를 적는다. */
import { open, opt, sleep, words } from '../../tools/lib.mjs'; import { roomCtx, watch } from './local.mjs'; import { PLAYERS, START, scoreOf } from './players.mjs';
const B = await open(), SEC = +opt('sec', 60), N = +opt('n', 3), keys = words.length ? words : ['tangram', 'numslot', 'magnet', 'balloon'];
for (const key of keys) { const cam = key === 'magnet' || key === 'balloon', scores = [];
  for (let i = 0; i < N; i++) { const ctx = await roomCtx(B.browser, { width: 1280, height: 800, fakeRoom: false }), { pg, log } = await watch(ctx);
    await pg.goto(`${B.base}/kmotion/${key}/${cam ? '?mouse=1' : ''}`, { waitUntil: 'load' }); await sleep(600);
    if (key === 'balloon') await pg.click('#optN [data-n="60"]'); await pg.click(START[key]); await sleep(400);
    await PLAYERS[key](pg, SEC * 1000); scores.push(await scoreOf(pg, key)); await ctx.close(); }
  console.log(`${key}: ${SEC}초 ${N}판 점수 ${scores.join(' · ')}`); }
await B.close();
