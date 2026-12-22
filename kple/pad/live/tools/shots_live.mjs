/* 반 전체 한 판 — 칠판 사진 세 장(기다림 · 달림 · 끝)을 handoff kple/pad/shots/live/ 에 찍는다. 가짜 태블릿 28대(?fake=28 — 창 안의 가짜 방)로 한 판을 돌린다.
 *   node kple/pad/live/tools/shots_live.mjs [--len=30] [--game=tangram] [--n=7]
 * 같이 재는 것: 모둠 번호 글자 높이(화면 높이의 몇 %) · 콘솔 오류 · 바깥으로 나간 요청. */
import path from 'node:path'; import { open, opt, sleep, until, shotDir } from '../../tools/lib.mjs'; import { roomCtx, watch } from './local.mjs';
const B = await open(), dir = shotDir('live'), LEN = +opt('len', 30), GAME = opt('game', 'tangram'), N = +opt('n', 7), W = +opt('w', 1920), H = +opt('h', 1080);
const ctx = await roomCtx(B.browser, { width: W, height: H, teacher: true }), { pg, log } = await watch(ctx);
await pg.goto(`${B.base}/kple/pad/live/board.html?fake=28&len=${LEN}&n=${N}`, { waitUntil: 'load' });
if (!await until(pg, () => window.__padBoard && window.__padBoard.loaded, 30000)) { console.error('칠판이 안 열림', log.errors); await B.close(); process.exit(1); }
await sleep(1200); await pg.screenshot({ path: path.join(dir, '0_고르기.png') });
await pg.click(`.b-door[data-game="${GAME}"]`); await pg.click('#open');
const here = await until(pg, () => { const L = window.__padBoard.live; return L && L.people().length >= 28 && L.people().length; }, 15000); await sleep(900);
await pg.screenshot({ path: path.join(dir, '1_기다림.png') });
await pg.click('#start'); await until(pg, () => window.__padBoard.live.S.ph === 'run', 12000); await until(pg, L => window.__padBoard.live.groups().some(g => g.frac >= .6) || window.__padBoard.live.left() < L * .3, (LEN + 10) * 1000, LEN);
await pg.screenshot({ path: path.join(dir, '2_달림.png') });
const size = await pg.evaluate(() => { const b = document.querySelector('.b-badge'), cs = getComputedStyle(b), c = document.createElement('canvas').getContext('2d'); c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const m = c.measureText('8'), h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  const boxes = [...document.querySelectorAll('.b-badge')].map(e => e.getBoundingClientRect()); let overlap = 0; for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i], d = boxes[j]; if (a.left < d.right && d.left < a.right && a.top < d.bottom && d.top < a.bottom) overlap++; }
  const out = boxes.filter(r => r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight).length; const L = window.__padBoard.live;
  return { glyph: h, pct: h / innerHeight * 100, badge: boxes[0].height / innerHeight * 100, overlap, out, n: boxes.length, people: L.people().length, total: L.total(), fps: window.__padStage && window.__padStage.fps, groups: L.groups().map(g => [g.g, g.count, Math.round(g.avg), g.place]) }; });
await until(pg, () => window.__padBoard.screen === 'end', (LEN + 15) * 1000); await sleep(3200);
await pg.screenshot({ path: path.join(dir, '3_끝.png') });
const end = await pg.evaluate(() => { const L = window.__padBoard.live, low = L.people().slice().sort((a, b) => a.score - b.score)[0]; return { five: [...document.querySelectorAll('#fiveList li')].map(e => e.textContent), order: [...document.querySelectorAll('#order .b-place')].map(e => e.textContent), rest: document.querySelector('#rest').textContent, sum: document.querySelector('#sum').textContent, lowName: low.name, lowShown: document.querySelector('#end').textContent.includes(low.name), early: window.__padBoard.bus.stats.early, sent: window.__padBoard.bus.stats.sent }; });
await pg.click('#fiveOff'); await sleep(700); const off = await pg.evaluate(() => getComputedStyle(document.querySelector('#five')).visibility);
const outside = log.requests.filter(u => !u.startsWith(B.base) && !u.startsWith('data:') && !u.startsWith('blob:'));
console.log(`가짜 태블릿 ${here}대 · 모둠 ${N} · 한 판 ${LEN}초 · ${W}×${H}`);
console.log(`모둠 번호 글자 높이 ${size.glyph.toFixed(1)}px = 화면 높이의 ${size.pct.toFixed(2)}% (6% 이상이어야 함) · 번호 판 ${size.badge.toFixed(1)}% · 번호 판끼리 겹침 ${size.overlap} · 화면 밖 ${size.out} · 초당 장면 ${size.fps ? size.fps.toFixed(0) : '?'}`);
console.log('달리는 중 [모둠, 사람, 평균, 등수]:', JSON.stringify(size.groups), '합계', size.total);
console.log('끝 화면 — 들어온 차례:', end.order.join(' / '), '· 나머지:', end.rest, '· 합계', end.sum); console.log('오늘의 다섯:', end.five.join(' / '), `· 가장 낮은 사람(${end.lowName})이 끝 화면에 보이나: ${end.lowShown}`, '· 끄기 뒤:', off);
console.log(`가짜 방: 보낸 메시지 ${end.sent} · 구독 전에 보낸 것 ${end.early}`);
console.log(`콘솔 오류 ${log.errors.length}${log.errors.length ? ' — ' + log.errors.slice(0, 4).join(' | ') : ''} · 바깥으로 나간 요청 ${outside.length}${outside.length ? ' — ' + [...new Set(outside)].join(', ') : ''} · 못 받은 것 ${log.failed.length}${log.failed.length ? ' — ' + log.failed.slice(0, 4).join(' | ') : ''}`);
console.log('사진 → ' + dir); await B.close();
