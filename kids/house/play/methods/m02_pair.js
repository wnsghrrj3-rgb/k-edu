// 2 짝 맞추기 — 흩어진 것 여섯 이하. 하나를 끌어 짝에 붙이거나 차례로 둘을 누른다.
// 판: { pairs: [[얼굴, 얼굴, 말]…], hold(마지막 짝 하나를 조림이가 물고 있다), box(담는 그림), why, key(짝을 같다고 볼 이름) }
import { J, F, named, card, move, glow, wobble, guide, leave, sfx, shuffle, lift, hopEl, lay, at, dogHit, DOG, Z, UI } from './kit.js?v=75';
import { carry } from '../../place/place.js?v=75';
// 여섯은 세 칸 두 줄, 넷은 두 칸 두 줄, 둘은 한 줄. 짝은 바닥 구역 가운데에서 만나 오른쪽 바구니로 간다
const AREA = [Z.side[0], Z.side[1], 146, 504];
const to0 = (g) => !!g.to;
export async function run(c, r) {
  const { t } = c, n = r.pairs.length * 2; await J.place(...DOG.left, t);
  let list = shuffle(r.pairs.flatMap(([a, b], i) => [{ f: a, i, s: 0 }, { f: b, i, s: 1 }])); const P = lay(AREA, n, { w: r.w || (n > 2 ? 168 : 210), per: n > 4 ? 3 : 2, gap: 48, gy: 20 }), w = P[0].w, [BX, BY] = at('hold', .86, .56), [mx, my] = at('hold', .4, .6);
  if (n > 2) for (let k = 0; k < 8 && list.some((x, q) => q % (n / 2) === 0 && list[q + 1] && list[q + 1].i === x.i); k++) list = shuffle(list);
  let cards = list.map((x, k) => { const e = card(x.f, P[k].x, P[k].y, { w }); e._i = x.i; e._s = x.s; return named(e, r.pairs[x.i][2], r); });
  const box = card(r.box || 'prop.laundrybasket', BX, BY, { w: 200, tag: 'div', cls: 'thing' }); let held = null, carryE = null;
  if (r.hold) { held = cards.find((e) => e._i === r.pairs.length - 1 && e._s === 1); held.style.display = 'none'; carryE = carry(held._f, 96); cards = cards.filter((e) => e !== held); }
  const hit = r.hold ? dogHit() : null;
  try {
    await c.ask(); let left = r.pairs.length, sel = null;
    while (left) {
      const mate = (e) => cards.find((x) => x !== e && x._i === e._i) || (held && held._i === e._i ? hit : null);
      const list2 = [...cards, ...(sel && held ? [hit] : [])]; let g;
      if (c.demo) { const a = cards[0], b = mate(a); await J.wait(.3, t); await F.showTap(a._x, a._y, t); lift(a, true); await F.showTap(b._x, b._y, t); g = { item: a, to: b }; if (a._f === 'spk') await c.talk(r.pairs[a._i][2]); }
      else {
        const guideOn = c.help, wants = sel ? [mate(sel)] : guideOn ? [cards[0]] : cards; if (guideOn) wants.forEach((e) => glow(e, true)); if (c.mode === 'together') F.nudge(wants[0]._x, wants[0]._y); if (sel) sel.dataset.sel = '1';
        F.expect(wants); try { g = await F.grab(list2, cards, [...cards, ...(held ? [hit] : [])], t, (one) => { c.again(); if (one) wants.slice(0, 1).forEach(hopEl); }); } finally { F.stopNudge(); wants.forEach((e) => glow(e, false)); if (sel) delete sel.dataset.sel; }
        if (!g.to) { if (!sel) { sel = g.item; if (sel._f === 'spk') c.say([r.pairs[sel._i][2]]); lift(sel, true); sfx('pop'); continue; } if (g.item === sel) { lift(sel, false); sel = null; continue; } g = { item: sel, to: g.item }; }
        else if (sel) { lift(sel, false); sel = null; }
      }
      if (!c.demo && g.item._f === 'spk' && to0(g)) c.say(r.pairs[g.item._i][2]);
      const { item: a, to } = g; let b = to; lift(a, false); sel = null;
      if (to === hit && held && held._i === a._i) { carryE.remove(); b = held; held = null; b.style.display = ''; const [x, y] = J.point(.6, .4); move(b, x, y); J.setSprite('laugh', .1); await J.wait(.1, t); hit.remove(); }
      if (b._i !== a._i || to === hit && b === hit) { move(a, a._x, a._y); wobble(a); if (b !== hit) wobble(b); await c.wrong({ say: r.why || UI.pairNo }); continue; }
      sfx('pop'); a.style.zIndex = b.style.zIndex = 880; const fl = a._s > b._s ? [b, a] : [a, b]; move(fl[0], mx - w * .52, my); move(fl[1], mx + w * .52, my); glow(a, true); glow(b, true); J.sparks(mx, my - 80); await F.V.idle(); const s = r.pairs[a._i][2] || (r.ok || null);
      if (s) guide(F.V.plain(s)); await Promise.all([s ? c.talk(s) : null, J.wait(.9, t)]); [a, b].forEach((e) => { glow(e, false); move(e, BX, BY - 10); e.style.transform = 'translate(-50%,-50%) scale(.3)'; }); await J.wait(.4, t); a.remove(); b.remove(); F.wobble(box); cards = cards.filter((e) => e !== a && e !== b); left--; if (left) guide(c.html);
    }
    await c.right();
  } finally { if (carryE) carryE.remove(); }
  leave(box, hit, cards);
}
export const lines = (r) => [r.say, r.why || UI.pairNo, r.ok, ...r.pairs.map((p) => p[2])];
