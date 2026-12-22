// 19 그림책 장면 — 그곳 그림 속의 것을 눌러 이름을 듣고, 다 눌러 본 뒤 「어디 있지?」에 찾는다.
// 판: { pins: [[얼굴, 말, x, y]…네다섯], ask: 번호(없으면 구경), say, read: 읽을 글 한 줄(글로만 보인다), label: 낱말 딱지를 끌어 붙이기 { t: 얼굴, to: 번호 } }
import { J, F, card, mk, move, glow, wobble, guide, gone, sfx, pop, lift, UI } from './kit.js?v=1';
const AT = [[330, 300], [560, 236], [800, 320], [1030, 240], [1120, 440]];
export async function run(c, r) {
  const { t } = c, n = r.pins.length; await J.place(190, 650, t); const P = r.pins.map(([f, s, x, y], i) => { const e = card(f, x || AT[i][0], y || AT[i][1], { w: 158, cls: r.cards ? '' : 'thing big' }); e._s = s; e._m = r.ask == null && !r.label ? mk('div', 'twk', e._x + 56, e._y - 56) : null; if (e._m) e._m.style.zIndex = 840; return e; });
  if (r.ask == null && !r.label) {
    await c.ask(r.say || UI.picLook); const left = new Set(P);
    while (left.size) { const e = await c.pick(P, [...left], { quiet: left.size < n, pause: .2 }); if (e._m) { e._m.remove(); e._m = null; } left.delete(e); e.classList.add('alive'); guide('<b>' + F.V.plain(e._s) + '</b>'); await c.talk(e._s, .55); e.classList.remove('alive'); }
  } else if (r.label) {
    const L = card(r.label.t, 690, 560, { w: 190, h: 110, cls: 'lab' }), right = P[r.label.to]; await c.ask();
    for (;;) { const { to } = await c.carryTo([L], P, () => right); if (to === right) { move(L, right._x, right._y + 88); L.classList.add('stuck'); sfx('pop'); await c.talk(right._s, .5); break; } wobble(to); move(L, 690, 560); await c.wrong({ say: to._s, html: UI.thatIs(F.V.plain(to._s)) }); }
    glow(right, true); await J.wait(.4, t); gone(L);
  } else {
    const note = r.read ? card('txt:' + r.read, 690, 566, { w: 560, h: 110, tag: 'div', cls: 'lab line' }) : null; await c.ask(); const right = P[r.ask];
    for (;;) { const e = await c.pick(P, right); if (e === right) break; wobble(e); await c.wrong({ say: e._s, html: UI.thatIs(F.V.plain(e._s)) }); c.again(); }
    right.style.zIndex = 860; right.style.transform = 'translate(-50%,-50%) scale(1.5)'; J.sparks(right._x, right._y - 80); guide('<b>' + F.V.plain(right._s) + '</b>'); await c.talk(right._s, .8); gone(note);
  }
  await c.right(); P.forEach((e) => e._m && e._m.remove()); gone(P); void pop; void lift;
}
export const lines = (r) => [r.say || UI.picLook, ...r.pins.map((p) => p[1])];
