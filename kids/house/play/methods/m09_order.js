// 9 차례 놓기 — 카드를 빈칸에 차례대로 놓고 조림이를 누르면 그 차례대로 해 본다.
// 판: { cards: [얼굴… 맞는 차례대로], names: [말…], given: [미리 채운 칸 번호…], extra: [남는 카드…], oops: 우스운 일(말), done, small }
import { J, F, named, card, move, glow, wobble, guide, leave, sfx, shuffle, lay, dogHit, DOG, UI } from './kit.js?v=75';
export async function run(c, r) {
  const { t } = c, L = r.cards.length, given = r.given || []; await J.place(...DOG.left, t);
  const SP = lay('play', L, { w: 184, gap: L > 4 ? 14 : 26 }), w = SP[0].w - 14, sx = SP.map((p) => p.x), sy = SP[0].y, slots = sx.map((x, i) => { const s = card('txt: ', x, sy, { w: w + 14, tag: 'div', cls: 'hole' }); s._i = i; s._c = null; return s; });
  const fix = given.map((i) => { const e = card(r.cards[i], sx[i], sy, { w, tag: 'div' }); slots[i]._c = e; e._f = r.cards[i]; return named(e, r.names && r.names[i], r); });
  let list = r.cards.map((f, i) => ({ f, i })).filter((x) => !given.includes(x.i)); (r.extra || []).forEach((f) => list.push({ f, i: -1 })); const right = list.map((x) => x.i).join(); for (let k = 0; k < 9; k++) { list = shuffle(list); if (list.map((x) => x.i).join() !== right || list.length < 2) break; }
  const CP = lay('hold', list.length, { w, gap: L > 4 ? 28 : 40 }), C = list.map((x, i) => { const e = card(x.f, CP[i].x, CP[i].y, { w: CP[i].w }); e._home = [CP[i].x, CP[i].y]; e._slot = null; return named(e, r.names && r.names[x.i], r); });
  const hit = dogHit(); await c.ask();
  const free = () => slots.find((s) => !s._c), out = (e) => { e._slot._c = null; e._slot = null; move(e, ...e._home); };
  let badFrom = -1;
  for (;;) {
    const s = free(), firstBad = slots.find((q) => q._c && q._c._slot && q._c._f !== r.cards[q._i]);
    const wants = firstBad && !c.demo ? [firstBad._c] : s ? C.filter((e) => !e._slot && e._f === r.cards[s._i]) : [hit]; if (s) glow(s, true);
    const e = await c.pick([...C, hit], wants, { pause: .15 }); slots.forEach((q) => glow(q, false));
    if (e !== hit) { if (e._slot) { out(e); sfx('pop'); } else { e._slot = s; if (!s) continue; s._c = e; move(e, s._x, sy); sfx('pop'); const k = r.cards.indexOf(e._f); if (r.names && r.names[k]) await c.tell(r.names[k]); if (!free() && !c.demo) c.later(UI.orderTap); } await J.wait(.2, t); continue; }
    if (free()) { wobble(free()); await c.talk(UI.orderFull); continue; }
    badFrom = slots.findIndex((q) => q._c._f !== r.cards[q._i]);      // 놓은 차례대로 해 본다
    for (let k = 0; k < L; k++) { const e2 = slots[k]._c; glow(e2, true); J.setSprite(k % 2 ? 'sit0' : 'laugh', .1); if (r.names) { const s = r.names[r.cards.indexOf(e2._f)]; guide(F.V.plain(s)); await c.talk(s, .62); } else await J.wait(.62, t); glow(e2, false); if (k === badFrom) break; }
    if (badFrom < 0) break;
    J.setSprite('sit2', .06, .2); J.dog.s = .15; J.fx('word q', ...J.point(.85, .02), '어?'); for (let i = 0; i < 6; i++) { J.dog.lean = i % 2 ? .08 : -.08; J.fx('drop', ...J.point(Math.random(), Math.random() * .5)); await J.wait(.1, t); } J.dog.lean = 0;
    await c.wrong({ say: r.oops || UI.orderNo }); for (const q of slots) if (q._c && q._c._slot && q._i >= badFrom) out(q._c); await J.wait(.2, t);
  }
  J.setSprite('laugh', .1); if (r.done) { guide(F.V.plain(r.done)); await c.talk(r.done); } await c.right(true); leave(slots, fix, C, hit);
}
export const lines = (r) => [r.say, UI.orderTap, UI.orderFull, r.oops || UI.orderNo, r.done, ...(r.names || [])];
