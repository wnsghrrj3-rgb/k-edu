/* 네 길 걷기 — 차시를 처음부터 끝까지: 걸음의 줄·보기·잠금 · 한 번에 맞힘 · 틀림(규칙마다) · 도움(풀이까지) · 멈춤 · 쓰는 동안 바깥 호출 0
   node t_walk.js [차시] [--sizes 1180x820,390x844] [--tier mid] */
'use strict';
const L = require('./_lib'), C = require('./t_clip');
async function walk(K, sizes, o) { return C.chrome(K, sizes, Object.assign({ walk: true, paths: true, clip: false, net: true }, o)); }
module.exports = { walk };
if (require.main === module) (async () => { const A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf('--' + n); return i < 0 ? d : A[i + 1]; };
  const K = L.parseKey(A[0] && !A[0].startsWith('--') ? A[0] : L.GOLDEN), { tot, out } = await walk(K, C.sizesOf(opt('sizes', '1180x820,390x844')), { extra: opt('tier') ? '&wktier=' + opt('tier') : '' });
  console.log('끝 카드 ' + JSON.stringify(out[0].end) + ' · 어긋남 ' + tot); process.exit(tot ? 1 : 0); })();
