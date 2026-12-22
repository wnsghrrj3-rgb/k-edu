// 8 정리하기 — 쏟아진 것을 끌어서(또는 차례로 눌러서) 딱지가 붙은 상자에 넣는다.
// 판: { bins: [딱지 얼굴…], bnames: [말…], items: [[얼굴, 상자 번호, 말]…], run(조림이가 하나를 물고 달아났다 돌아온다), why, hear(하나씩 말로 시킨다) }
import { J, F, card, move, mk, glow, wobble, guide, gone, sfx, shuffle, rowX, face, UI } from './kit.js?v=1';
import { carry } from '../../place/place.js?v=1';
export async function run(c, r) {
  const { t } = c, nb = r.bins.length; await J.place(170, 640, t);
  const bx = nb === 2 ? [540, 930] : [430, 730, 1030], B = r.bins.map((f, i) => { const e = card('prop.box', bx[i], 476, { w: 236, h: 210, cls: 'bin thing' }); const l = mk('div', 'binl', bx[i], 512, face(f)); l.style.zIndex = 812; e._l = l; return e; });
  let items = (r.hear ? r.items : shuffle(r.items)).map(([f, b, s], i) => { const e = card(f, rowX(r.items.length, 170, 730)[i], i % 2 ? 236 : 208, { w: 138, cls: r.plain ? '' : 'thing big' }); e._b = b; e._s = s; e.style.setProperty('--r', (i % 2 ? 6 : -7) + 'deg'); return e; }); const all = [...items];
  await c.ask(); let runner = null;
  if (r.run && !c.demo) { const e = items[items.length - 1]; await J.go(e._x - 60, 560, 'run', t); e.style.opacity = 0; const k = carry(e._f, 90); try { J.fx('word x', ...J.point(.6, 0), '멍!'); await J.go(1180, 640, 'run', t); await J.go(170, 640, 'run', t); J.dog.flip = 1; } finally { k.remove(); } e.style.opacity = 1; move(e, 300, 600); await J.sitDown(t); runner = e; guide(c.html); } void runner;
  while (items.length) {
    const cur = r.hear ? [items[0]] : items; if (r.hear) { c.line = cur[0]._s; c.html = F.V.plain(cur[0]._s); guide(c.html); if (c.demo) await c.talk(c.line); else c.say(c.line); }
    const { item, to } = await c.carryTo(items, B, (e) => B[e._b], { items: cur });
    if (r.hear && item !== cur[0]) { wobble(item); await c.wrong({ say: item._n || null, html: UI.again }); c.again(); continue; }
    if (B.indexOf(to) === item._b) { sfx('pop'); item.style.zIndex = 805; move(item, to._x, to._y - 40); item.style.transform = 'translate(-50%,-50%) scale(.35)'; await J.wait(.35, t); item.style.opacity = 0; F.wobble(to); J.sparks(to._x, to._y - 110); if (item._s && !r.hear) { guide(F.V.plain(item._s)); await c.talk(item._s, .3); } else await J.wait(.3, t); items = items.filter((e) => e !== item); guide(c.html); }
    else { move(item, to._x, to._y - 60); await J.wait(.25, t); wobble(to); wobble(to._l); move(item, item._hx || rowX(all.length, 170, 730)[all.indexOf(item)], 220); await c.wrong({ say: r.why || UI.binNo }); }
  }
  await c.right(true); B.forEach((b) => b._l.remove()); gone(B, all);
}
export const lines = (r) => [r.say, r.why || UI.binNo, ...r.items.map((x) => x[2])];
