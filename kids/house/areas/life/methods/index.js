// 방법 이름 → 이 영역의 부품. run(이름표, 판들, t, { grad }) 은 판마다의 틀린 수를 돌려준다
import * as A from './choose.js'; import * as B from './hands.js'; import { teach } from './teach.js'; import { F, J, ctx, hush } from './ctx.js';
export * from './ctx.js';
export const M = { listen: A.listen, pair: A.pair, fetch: A.fetch, hide: A.hide, command: A.command, fix: A.fix, stamp: A.stamp, picture: A.picture, teach, order: B.order, stepping: B.stepping, trace: B.trace, drum: B.drum, chant: B.chant, sort: B.sort };
export async function run(id, R, t, { grad = false, place = '' } = {}) {
  const miss = [], seen = {}; window.__life = { id, i: 0 }; F.dots(R.length, 0);
  for (const [i, r] of R.entries()) { window.__life = { id, i, m: r.m }; F.round(id, i + 1); const c = ctx(t, r, !seen[r.step]); seen[r.step] = 1; c.grad = grad; c.place = place; await M[r.m](c, r); hush(); miss.push(c.misses); F.dots(R.length, i + 1); await J.wait(.6, t); }
  window.__life = { id, i: R.length }; F.dots(0, 0); return miss;
}
