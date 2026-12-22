// 9 차례 놓기 — 카드를 빈칸에 차례대로 놓고 조림이를 누르면 그 차례대로 해 본다.
// 판: { cards: [얼굴… 맞는 차례대로], names: [말…], given: [미리 채운 칸 번호…], extra: [남는 카드…], oops: 우스운 일(말), done, small }
import { J, F, card, move, mk, glow, wobble, guide, gone, sfx, shuffle, rowX, UI } from './kit.js?v=1';
export async function run(c, r) {
  const { t } = c, L = r.cards.length, given = r.given || [], w = L > 4 ? 134 : 152, gap = w + 34; await J.place(170, 640, t);
  const sx = rowX(L, gap, 700), slots = sx.map((x, i) => { const s = card('txt: ', x, 236, { w: w + 12, tag: 'div', cls: 'hole' }); s._i = i; s._c = null; return s; });
  const fix = given.map((i) => { const e = card(r.cards[i], sx[i], 236, { w, tag: 'div' }); slots[i]._c = e; e._f = r.cards[i]; return e; });
  let list = r.cards.map((f, i) => ({ f, i })).filter((x) => !given.includes(x.i)); (r.extra || []).forEach((f) => list.push({ f, i: -1 })); const right = list.map((x) => x.i).join(); for (let k = 0; k < 9; k++) { list = shuffle(list); if (list.map((x) => x.i).join() !== right || list.length < 2) break; }
  const cx = rowX(list.length, gap + 10, 700), C = list.map((x, i) => { const e = card(x.f, cx[i], 452, { w }); e._home = [cx[i], 452]; e._slot = null; return e; });
  const hit = mk('div', 'doghit', 170, 530); hit._x = 170; hit._y = 530; hit.setAttribute('aria-label', '조림이'); await c.ask();
  const free = () => slots.find((s) => !s._c), out = (e) => { e._slot._c = null; e._slot = null; move(e, ...e._home); };
  let badFrom = -1;
  for (;;) {
    const s = free(), firstBad = slots.find((q) => q._c && q._c._slot && q._c._f !== r.cards[q._i]);
    const wants = firstBad && !c.demo ? [firstBad._c] : s ? C.filter((e) => !e._slot && e._f === r.cards[s._i]) : [hit]; if (s) glow(s, true);
    const e = await c.pick([...C, hit], wants, { pause: .15 }); slots.forEach((q) => glow(q, false));
    if (e !== hit) { if (e._slot) { out(e); sfx('pop'); } else { e._slot = s; if (!s) continue; s._c = e; move(e, s._x, 236); sfx('pop'); const k = r.cards.indexOf(e._f); if (r.names && r.names[k]) c.say(r.names[k]); if (!free() && !c.demo) { guide(UI.orderTap); c.say(UI.orderTap); } } await J.wait(.2, t); continue; }
    if (free()) { wobble(free()); await c.talk(UI.orderFull); continue; }
    badFrom = slots.findIndex((q) => q._c._f !== r.cards[q._i]);      // 놓은 차례대로 해 본다
    for (let k = 0; k < L; k++) { const e2 = slots[k]._c; glow(e2, true); if (r.names) { const ix = r.cards.indexOf(e2._f); c.say(r.names[ix]); } J.setSprite(k % 2 ? 'sit0' : 'laugh', .1); await J.wait(.62, t); glow(e2, false); if (k === badFrom) break; }
    if (badFrom < 0) break;
    J.setSprite('sit2', .06, .2); J.dog.s = .15; J.fx('word q', ...J.point(.85, .02), '어?'); for (let i = 0; i < 6; i++) { J.dog.lean = i % 2 ? .08 : -.08; J.fx('drop', ...J.point(Math.random(), Math.random() * .5)); await J.wait(.1, t); } J.dog.lean = 0;
    await c.wrong({ say: r.oops || UI.orderNo }); for (const q of slots) if (q._c && q._c._slot && q._i >= badFrom) out(q._c); await J.wait(.2, t);
  }
  J.setSprite('laugh', .1); if (r.done) { guide(F.V.plain(r.done)); await c.talk(r.done); } await c.right(true); gone(slots, fix, C, hit);
}
export const lines = (r) => [r.say, UI.orderTap, UI.orderFull, r.oops || UI.orderNo, r.done, ...(r.names || [])];
