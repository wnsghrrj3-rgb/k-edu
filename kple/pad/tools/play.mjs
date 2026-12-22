/* 스스로 두는 손 둘로 처음부터 끝까지 N 판(기본 200).   node kple/pad/tools/play.mjs <놀이> [--n=200] [--speed=40] [--hands=test,test] [--base=주소]
 * 진짜 화면에서 판의 흐름(셋 둘 하나 → 한 판 → 끝 → 한 판 더)을 그대로 돈다 — 시간만 빨리 돌린다(?speed=). 보는 것: 콘솔 오류 0 · 멈춤 0 · 한 판 길이 · 이긴 쪽 치우침(왼쪽 45~55%). */
import { open, page, sleep, words, gameUrl, opt } from './lib.mjs';
const name = words[0] || 'blank', N = +opt('n', 200), speed = +opt('speed', 40), hands = opt('hands', 'test,test'), want = opt('left', '45-55').split('-').map(Number), B = await open();
const { ctx, pg, log } = await page(B.browser, { width: 960, height: 600 }); await pg.goto(B.base + gameUrl(name, `auto=2&speed=${speed}&seed=${opt('seed', 5)}&nodemo&lite&hands=${hands}`));
let last = -1, stuckAt = Date.now(), stuck = 0; const t0 = Date.now();
for (;;) { const n = await pg.evaluate(() => window.__pad ? window.__pad.S.log.length : 0).catch(() => 0); if (n >= N) break; if (n !== last) { last = n; stuckAt = Date.now(); } else if (Date.now() - stuckAt > 30000) { stuck++; break; } if (Date.now() - t0 > 40 * 60000) { stuck++; break; } await sleep(250); }
const L = (await pg.evaluate(() => window.__pad.S.log.slice())).slice(0, N), left = L.filter(r => r.winner === 0).length, len = L.map(r => r.len).sort((a, b) => a - b), short = L.filter(r => r.len < 30).length, how = {}; for (const r of L) how[r.how || '-'] = (how[r.how || '-'] || 0) + 1;
const pct = L.length ? left / L.length * 100 : 0, fair = pct >= want[0] && pct <= want[1], ok = L.length >= N && !stuck && !log.errors.length && fair;
console.log(`${ok ? '통과' : '실패'} — ${L.length}판 · 콘솔 오류 ${log.errors.length} · 멈춤 ${stuck} · 왼쪽 승 ${pct.toFixed(1)}%(바라는 ${want[0]}~${want[1]}) · 한 판 길이 가운데 ${len.length ? len[len.length >> 1].toFixed(1) : '-'}초(가장 짧은 ${len.length ? len[0].toFixed(1) : '-'} · 가장 긴 ${len.length ? len[len.length - 1].toFixed(1) : '-'}) · 30초 전에 끝남 ${(short / Math.max(1, L.length) * 100).toFixed(1)}% · 끝난 까닭 ${JSON.stringify(how)} · 손 ${hands} · 걸린 시간 ${((Date.now() - t0) / 1000).toFixed(0)}초`);
if (log.errors.length) console.log(log.errors.slice(0, 5).join('\n')); await B.close(); process.exit(ok ? 0 : 1);
