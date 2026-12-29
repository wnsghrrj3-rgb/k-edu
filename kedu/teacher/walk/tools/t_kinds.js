/* 꼴마다 실제 차시에 시험 대본을 물려 네 길을 걷는다(절차서 단계 4).  node t_kinds.js [차시 …] [--sizes 6] [--sample N] */
'use strict';
const fs = require('fs'), L = require('./_lib'), C = require('./t_clip'), M = require('./_mock');
const BASE = ['g1s2_korean:u1_l01', 'g1s2_korean:u1_l03', 'g3_science:u2_l01', 'g3_korean:u5_l03', 'g2s2_math:u3_l02', 'g3s2_math:u4_l07', 'g3s2_math:u4_l05', 'g4_social:u2_l10', 'g3_social:u2_l05', 'g3s2_math:u3_l01', 'g1_korean:u2_l01', 'g5s2_social:u1_l01'];
module.exports = { BASE };
if (require.main === module) (async () => {
  const A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf('--' + n); return i < 0 ? d : A[i + 1]; }; let ks = A.filter(a => /^g\d/.test(a)); const N = +opt('sample', 0);
  if (N) { const all = fs.readdirSync(L.TEACHER + '/data').filter(f => /^g\d(s2)?_[a-z]+_u\d+\.js$/.test(f)).flatMap(f => { const u = f.slice(0, -3); return Object.keys(L.unitLessons(u)).map(l => u.replace(/_u\d+$/, '') + ':' + l); }); const off = +opt('from', 0); ks = Array.from({ length: N }, (_, i) => all[Math.floor((i + off) * all.length / N) % all.length]); } if (!ks.length) ks = BASE;
  let tot = 0; const seen = {}, clip = {}; await L.pool(ks, 2, async k => { const K = L.parseKey(k), w = M.mock(K); Object.values(w.problems).forEach(p => { seen[p.kind] = (seen[p.kind] || 0) + 1; }); const log = console.log, buf = []; const r = await C.chrome(K, C.sizesOf(opt('sizes', '1180x820,390x844')), { over: M.over(K, w), walk: true, paths: !A.includes('--quick'), net: true, jobs: 2, quiet: true });
    r.out.forEach(x => Object.keys(x.clip).forEach(c => { clip[c] = (clip[c] || new Set()).add(k); })); console.log((r.tot ? '✗ ' : '✓ ') + k + ' 흠 ' + r.tot); tot += r.tot; });
  console.log('걸은 꼴 ' + JSON.stringify(seen) + ' · 흠 합계 ' + tot); process.exit(tot ? 1 : 0);
})();
