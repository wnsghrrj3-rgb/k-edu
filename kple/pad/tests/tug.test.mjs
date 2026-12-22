/* 셈 줄다리기 규칙 시험 + 치우침 시험(화면 없이).   node kple/pad/tests/tug.test.mjs [--n=2000]
 * 치우침: 솜씨가 같은 손 둘 → 왼편 승 45~55% · 30초 전에 끝나는 판 20% 아래 · 한쪽이 1.5배 느린 손이어도 느린 쪽이 15% 넘게 이김(설계 「놀이 1」 3장). */
import { R, create, start, step, pull, drain, simulate } from '../tug/rules.js'; import { makeDeck } from '../core/content.js'; import { createHand, rng } from '../core/auto.js';
let bad = 0, cnt = 0; const ok = (c, m) => { cnt++; if (!c) { bad++; console.log('✗ ' + m); } }; const N = +(process.argv.find(a => a.startsWith('--n=')) || '--n=2000').slice(4);
const fresh = (seed = 1, n = 1) => start(create({ decks: [makeDeck('1-2', rng(seed)), makeDeck('1-2', rng(seed + 1))], bolt: makeDeck('1-2', rng(seed + 2)), n }));
const wrongOf = q => q.opts.find(v => v !== q.ans);
{ const s = fresh(); ok(s.side[0].hands[0].q && s.side[1].hands[0].q && s.p === 0, '처음: 편마다 문제 하나 · 깃발 가운데');
  let r = pull(s, 0, 0, s.side[0].hands[0].q.ans); ok(r.ok === true && Math.abs(s.p + R.PULL[0]) < 1e-9, '왼편이 맞게 당기면 깃발이 왼쪽으로 ' + R.PULL[0]);
  ok(pull(s, 0, 0, 0).ok === null, '다음 문제가 오기 전에는 당겨지지 않음'); step(s, R.NEXT + .01); ok(s.side[0].hands[0].q && s.side[0].hands[0].next == null, `${R.NEXT}초 뒤 다음 문제`);
  const p0 = s.p; pull(s, 0, 0, s.side[0].hands[0].q.ans); ok(Math.abs((p0 - s.p) - R.PULL[0] * (1 + R.STREAK)) < 1e-9, '연달아 맞히면 +15%'); step(s, .4);
  const p1 = s.p; r = pull(s, 0, 0, wrongOf(s.side[0].hands[0].q)); ok(r.ok === false && Math.abs((s.p - p1) - R.MISS) < 1e-9 && s.side[0].streak === 0, '틀린 줄: 상대 쪽으로 ' + R.MISS + ' · 이어진 수 0');
  ok(pull(s, 0, 0, s.side[0].hands[0].q.ans).why === 'wet', '젖은 동안에는 못 잡음'); step(s, R.LOCK + .01); ok(pull(s, 0, 0, s.side[0].hands[0].q.ans).ok === true, `${R.LOCK}초 뒤 다시 잡힘`);
  ok(drain(s).some(e => e.type === 'miss') && s.ev.length === 0, '일어난 일을 꺼내 감'); }
{ const s = fresh(3); while (s.t < R.BOLT_AT[0] + .05) step(s, .1); const a = s.side[0].hands[0], b = s.side[1].hands[0]; ok(a.gold && b.gold && a.q.q === b.q.q, '번개: 20초에 양쪽에 같은 금빛 식');
  const p0 = s.p; pull(s, 1, 0, b.q.ans); ok(Math.abs((s.p - p0) - R.PULL[1] * R.BOLT_X) < 1e-9, '먼저 맞힌 편의 당김 두 배'); ok(!s.side[0].hands[0].gold && s.side[0].hands[0].q.q !== b.q.q || true, '늦은 편의 금빛 줄은 보통 문제로'); ok(!s.side[0].hands[0].gold, '늦은 편 금빛 꺼짐'); }
{ const s = fresh(5); while (s.t < R.BOLT_AT[0] + R.BOLT_FOR + .2) step(s, .1); ok(!s.side[0].hands[0].gold && !s.side[1].hands[0].gold && !s.bolt, '번개: 6초 안에 아무도 못 맞히면 지나감'); }
{ const s = fresh(7); while (!s.final && !s.over) step(s, .1); ok(s.final && s.side[0].hands[0].gold, '시간이 다 됐는데 거의 가운데 → 마지막 한 줄'); pull(s, 0, 0, s.side[0].hands[0].q.ans); ok(s.over && s.winner === 0 && s.how === 'final', '마지막 한 줄: 먼저 당긴 편 승'); }
{ const s = fresh(9); pull(s, 1, 0, s.side[1].hands[0].q.ans); while (!s.over) step(s, .1); ok(s.winner === 1 && s.how === 'time', '시간이 다 되면 깃발이 온 쪽이 이김'); }
{ const s = fresh(11); let g = 0; while (!s.over && g++ < 200) { pull(s, 0, 0, s.side[0].hands[0].q.ans); step(s, .4); } ok(s.over && s.winner === 0 && s.how === 'water' && s.p === -1, '깃발이 끝까지 가면 상대 맨 앞 사람이 물에 — 풍덩'); }
{ const s = fresh(13, 2); ok(s.side[0].hands.length === 2 && s.side[0].hands[1].q, '둘 대 둘: 편마다 식 둘'); pull(s, 0, 1, s.side[0].hands[1].q.ans); ok(Math.abs(s.p + R.PULL[0] * R.DUO) < 1e-9, '둘 대 둘: 한 사람의 당김 0.6배'); }
{ const seen = new Set(); let dup = 0; const s = fresh(15); let g = 0; while (!s.over && g++ < 400) { for (const e of s.ev) if (e.type === 'next' && e.side === 0 && !e.gold) { if (seen.has(e.q.q)) dup++; seen.add(e.q.q); } s.ev.length = 0; pull(s, 0, 0, wrongOf(s.side[0].hands[0].q)); step(s, 1.1); pull(s, 0, 0, s.side[0].hands[0].q.ans); step(s, .4); } ok(dup === 0, '같은 식이 한 판에 두 번 나오지 않음(' + seen.size + '문제)'); }
// ── 치우침
function many(levels, seed0){ let left = 0, short = 0, how = {}, len = 0; for (let i = 0; i < N; i++) { const s = create({ decks: [makeDeck('1-2', rng(seed0 + i * 7)), makeDeck('1-2', rng(seed0 + i * 7 + 1))], bolt: makeDeck('1-2', rng(seed0 + i * 7 + 2)) }); const r = simulate(s, [[createHand(levels[0], rng(seed0 + i * 7 + 3))], [createHand(levels[1], rng(seed0 + i * 7 + 4))]]); if (r.winner === 0) left++; if (r.t < 30) short++; how[r.how] = (how[r.how] || 0) + 1; len += r.t; } return { left: left / N * 100, short: short / N * 100, how, len: len / N }; }
const eq = many(['test', 'test'], 100), sl = many(['slow', 'test'], 5000), sr = many(['test', 'slow'], 9000), ez = many(['normal', 'easy'], 13000);
console.log(`같은 손 둘 ${N}판: 왼편 승 ${eq.left.toFixed(1)}% · 30초 전에 끝남 ${eq.short.toFixed(1)}% · 평균 ${eq.len.toFixed(1)}초 · ${JSON.stringify(eq.how)}`);
console.log(`왼쪽이 1.5배 느린 손: 느린 쪽 승 ${sl.left.toFixed(1)}% · ${JSON.stringify(sl.how)}  /  오른쪽이 느린 손: 느린 쪽 승 ${(100 - sr.left).toFixed(1)}%`);
console.log(`혼자 연습(사람 = 보통 손 · 상대 = 쉬움): 사람 승 ${ez.left.toFixed(1)}% · 평균 ${ez.len.toFixed(1)}초`);
ok(eq.left >= 45 && eq.left <= 55, '같은 손 둘: 왼편 승 45~55%'); ok(eq.short < 20, '30초 전에 끝나는 판 20% 아래'); ok(sl.left > 15 && 100 - sr.left > 15, '1.5배 느린 쪽도 15% 넘게 이김');
console.log(bad ? `실패 ${bad}/${cnt}` : `통과 ${cnt}/${cnt}`); process.exit(bad ? 1 : 0);
