// 8 정리하기 — 쏟아진 것을 끌어서(또는 차례로 눌러서) 딱지가 붙은 상자에 넣는다.
// 판: { bins: [딱지 얼굴…], bnames: [말…], items: [[얼굴, 상자 번호, 말]…], run(조림이가 하나를 물고 달아났다 돌아온다), why, hear(하나씩 말로 시킨다) }
import { J, F, named, card, put, move, mk, wobble, guide, leave, sfx, shuffle, face, lay, pop, DOG, UI } from './kit.js?v=75';
import { carry } from '../../place/place.js?v=75';
export async function run(c, r) {
  const { t } = c, nb = r.bins.length; await J.place(...DOG.left, t);
  const B = lay('hold', nb, { w: 240, h: 214, gap: nb === 2 ? 150 : 56 }).map((p, i) => { const f = r.bins[i], e = put('prop.box', p, { cls: 'bin thing' }); const l = mk('div', 'binl', p.x, p.y + 36, face(f)); l.style.zIndex = 812; e._l = l; return e; });
  const IP = lay('play', r.items.length, { w: 168, gap: 36 }); let items = (r.hear ? r.items : shuffle(r.items)).map(([f, b, s], i) => { const e = card(f, IP[i].x, IP[i].y, { w: IP[i].w, cls: r.plain ? '' : 'thing big' }); e._b = b; e._s = s; e._h = IP[i]; return named(e, s, r); }); const all = [...items];
  await c.ask(); let runner = null; if (r.run && !c.demo) await c.heard();
  if (r.run && !c.demo) { const e = items[items.length - 1]; await J.go(e._x - 60, 560, 'run', t); e.style.opacity = 0; const k = carry(e._f, 90); try { J.fx('word x', ...J.point(.6, 0), '멍!'); await J.go(...DOG.left, 'run', t); J.dog.flip = 1; } finally { k.remove(); } e.style.opacity = 1; pop(e); sfx('pop'); await J.sitDown(t); runner = e; guide(c.html); } void runner;
  while (items.length) {
    const cur = r.hear ? [items[0]] : items; if (r.hear) { if (!c.demo) await c.heard(); c.line = cur[0]._s; c.html = F.V.plain(cur[0]._s); guide(c.html); await c.tell(c.line); }
    const { item, to } = await c.carryTo(items, B, (e) => B[e._b], { items: cur });
    if (r.hear && item !== cur[0]) { wobble(item); await c.wrong({ say: item._n || null, html: UI.again }); c.again(); continue; }
    if (B.indexOf(to) === item._b) { sfx('pop'); item.style.zIndex = 805; move(item, to._x, to._y - 40); item.style.transform = 'translate(-50%,-50%) scale(.35)'; await J.wait(.35, t); item.style.opacity = 0; F.wobble(to); J.sparks(to._x, to._y - 110); if (item._s && !r.hear) { guide(F.V.plain(item._s)); await c.talk(item._s, .3); } else await J.wait(.3, t); items = items.filter((e) => e !== item); if (items.length) guide(c.html); }
    else { move(item, to._x, to._y - 60); await J.wait(.25, t); wobble(to); wobble(to._l); move(item, item._h.x, item._h.y); await c.wrong({ say: r.why || UI.binNo }); }
  }
  await c.right(true); leave(B.map((b) => b._l), B, all);
}
export const lines = (r) => [r.say, r.why || UI.binNo, ...r.items.map((x) => x[2])];
