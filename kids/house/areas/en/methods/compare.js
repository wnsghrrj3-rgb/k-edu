// 16 견주기(보기 셋, 3단계) — 셋 가운데 맞는 것을 누르면 조림이가 그 아래로 달려간다. 공통 것은 둘을 양옆에 놓는 놀이라 따로 둔다
import { F, J, kit, ear } from '../en.js';
export async function run(c, r) {
  const { t } = c, n = r.opts.length, P = kit.lay([60, 1220, 146, 420], n, { w: 236, gap: 130 }); await J.want(['run0', 'run1', 'run2', 'run3'], t); await J.place(...kit.DOG.mid, t);
  const B = r.opts.map((f, i) => { const e = kit.put(f, P[i], { cls: 'cmp' }); e._i = i; return e; }), right = B[r.ans], E = ear(); await c.ask(); kit.pop(E);
  for (;;) { const e = await c.pick([...B, E], right); if (e === E) { c.again(); kit.pop(E); continue; } if (e === right) break; F.wobble(e); await c.talk(r.names[e._i], .3); await c.wrong(); e.classList.add('dim'); c.again(); }
  E.style.visibility = 'hidden'; F.glow(right, true); if (Math.abs(right._x - 640) > 40) await J.go(right._x, kit.DOG.mid[1], 'run', t); await J.sitDown(t); await c.right(); kit.leave(B, E);
}
