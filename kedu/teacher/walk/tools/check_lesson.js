/* 차시 하나의 기계 줄: 게이트 → 네 길 걷기 + 잘림(대표 크기 여섯).  node check_lesson.js <차시 …> [--sizes 6|50] [--quick]
   대본은 켜지지 않았어도(ready 없음) src 의 json 을 바로 물려 본다. 네 길은 크기 하나에서 다 걷고, 나머지 크기는 틀림 하나 · 도움 전부 · 맞힘으로 걷는다(--full 은 모든 크기에서 네 길). */
'use strict';
const L = require('./_lib'), C = require('./t_clip'), M = require('./_mock'), G = require('./gate_walk'), B = require('./build');
async function check(K, o) { const w = L.readWalk(K), g = G.gate(w); if (g.fails.length) { console.log('✗ ' + K.key + ' 게이트 실패 ' + g.fails.length); g.fails.forEach(f => console.log('  ' + f)); return g.fails.length; }
  const over = M.over(K, B.slim(w)), sz = C.sizesOf(o.sizes || '6'), run = (s, paths) => C.chrome(K, s, { over, walk: true, net: true, quiet: true, paths, jobs: 2 }); const [a, b] = o.full ? [await run(sz, true), { tot: 0 }] : await Promise.all([run(sz.slice(0, 1), true), sz.length > 1 ? run(sz.slice(1), false) : { tot: 0 }]); const n = a.tot + b.tot; console.log((n ? '✗ ' : '✓ ') + K.key + ' 게이트 0 · 걸음 ' + g.stats.beats + ' · 문제 ' + g.stats.problems + ' · 화면 ' + sz.length + '가지 흠 ' + n + (g.warns.length ? ' · 알림 ' + g.warns.length : '')); return n; }
module.exports = { check };
if (require.main === module) (async () => { const A = process.argv.slice(2), i = A.indexOf('--sizes'); let n = 0; const ks = A.filter((a, j) => /g\d/.test(a) && j !== i + 1 || /g\d/.test(a)); await L.pool(ks, 2, async a => { try { n += await check(L.parseKey(a), { sizes: i < 0 ? 0 : A[i + 1], full: A.includes('--full') }); } catch (e) { console.log('✗ ' + a + ' ' + e.message); n++; } }); process.exit(n ? 1 : 0); })();
