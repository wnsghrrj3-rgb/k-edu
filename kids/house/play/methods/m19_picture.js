// 19 그림책 장면 — 그곳 그림 속의 것을 눌러 이름을 듣고, 다 눌러 본 뒤 「어디 있지?」에 찾는다.
// 판: { pins: [[얼굴, 말, x, y]…네다섯], ask: 번호(없으면 구경), say, read: 읽을 글 한 줄(글로만 보인다), label: 낱말 딱지를 끌어 붙이기 { t: 얼굴, to: 번호 } }
import { J, F, named, card, mk, move, glow, wobble, guide, leave, sfx, lay, at, DOG, Z, UI } from './kit.js?v=75';
export async function run(c, r) {
  const { t } = c, n = r.pins.length; await J.place(...DOG.left, t); const low = r.ask == null && !r.label ? false : !!(r.label || r.read), G = lay(low ? [Z.side[0], Z.side[1], 138, 540] : 'side', n, { w: 190, per: n > 4 ? 3 : n > 3 ? 2 : 3, gap: 70, gy: 34 }), [lx, ly] = at('hold', .5, .66); const P = r.pins.map(([f, s], i) => { const e = card(f, G[i].x, G[i].y, { w: G[i].w, cls: r.cards ? '' : 'thing big' }); e._s = s; e._m = r.ask == null && !r.label ? mk('div', 'twk', e._x + 56, e._y - 56) : null; if (e._m) e._m.style.zIndex = 840; return named(e, s, r); });
  if (r.ask == null && !r.label) {
    await c.ask(r.say || UI.picLook); const left = new Set(P);
    while (left.size) { const e = await c.pick(P, [...left], { quiet: left.size < n, pause: .2 }); if (e._m) { e._m.remove(); e._m = null; } left.delete(e); e.classList.add('alive'); guide('<b>' + F.V.plain(e._s) + '</b>'); await c.talk(e._s, .55); e.classList.remove('alive'); }
  } else if (r.label) {
    const L = card(r.label.t, lx, ly, { w: 190, h: 110, cls: 'lab' }), right = P[r.label.to]; await c.ask();
    for (;;) { const { to } = await c.carryTo([L], P, () => right); if (to === right) { move(L, right._x, right._y + 88); L.classList.add('stuck'); sfx('pop'); await c.talk(right._s, .5); break; } wobble(to); move(L, lx, ly); await c.wrong({ say: to._s, html: UI.thatIs(F.V.plain(to._s)) }); }
    glow(right, true); await J.wait(.4, t); leave(L);
  } else {
    const note = r.read ? card('txt:' + r.read, lx, ly, { w: 560, h: 110, tag: 'div', cls: 'lab line' }) : null; await c.ask(); const right = P[r.ask];
    for (;;) { const e = await c.pick(P, right); if (e === right) break; wobble(e); await c.wrong({ say: e._s, html: UI.thatIs(F.V.plain(e._s)) }); c.again(); }
    right.style.zIndex = 860; right.style.transform = 'translate(-50%,-50%) scale(1.5)'; J.sparks(right._x, right._y - 80); guide('<b>' + F.V.plain(right._s) + '</b>'); await c.talk(right._s, .8); leave(note);
  }
  await c.right(); P.forEach((e) => e._m && e._m.remove()); leave(P);
}
export const lines = (r) => [r.say || UI.picLook, ...r.pins.map((p) => p[1])];
