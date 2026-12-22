// 2 짝 맞추기 — 흩어진 것 여섯 이하. 하나를 끌어 짝에 붙이거나 차례로 둘을 누른다.
// 판: { pairs: [[얼굴, 얼굴, 말]…], hold(마지막 짝 하나를 조림이가 물고 있다), box(담는 그림), why, key(짝을 같다고 볼 이름) }
import { J, F, card, move, mk, glow, wobble, guide, gone, sfx, shuffle, Place, lift, UI } from './kit.js?v=1';
import { carry } from '../../place/place.js?v=1';
const POS = { 2: [[530, 290], [790, 290]], 4: [[470, 212], [810, 226], [500, 396], [840, 384]], 6: [[400, 214], [640, 204], [880, 222], [430, 394], [670, 402], [900, 386]] };
const to0 = (g) => !!g.to;
export async function run(c, r) {
  const { t } = c, n = r.pairs.length * 2; await J.place(190, 630, t);
  let list = shuffle(r.pairs.flatMap(([a, b], i) => [{ f: a, i, s: 0 }, { f: b, i, s: 1 }])); const P = POS[n]; const w = r.w || 156;
  if (n > 2) for (let k = 0; k < 8 && list.some((x, q) => q % (n / 2) === 0 && list[q + 1] && list[q + 1].i === x.i); k++) list = shuffle(list);
  let cards = list.map((x, k) => { const e = card(x.f, ...P[k], { w }); e._i = x.i; e._s = x.s; return e; });
  const box = card(r.box || 'prop.laundrybasket', 1112, 500, { w: 200, tag: 'div', cls: 'thing' }); let held = null, carryE = null;
  if (r.hold) { held = cards.find((e) => e._i === r.pairs.length - 1 && e._s === 1); held.style.display = 'none'; carryE = carry(held._f, 96); cards = cards.filter((e) => e !== held); }
  const hit = r.hold ? mk('div', 'doghit', 190, 520) : null; if (hit) { hit._x = 190; hit._y = 520; }
  try {
    await c.ask(); let left = r.pairs.length, sel = null;
    while (left) {
      const mate = (e) => cards.find((x) => x !== e && x._i === e._i) || (held && held._i === e._i ? hit : null);
      const list2 = [...cards, ...(sel && held ? [hit] : [])]; let g;
      if (c.demo) { const a = cards[0], b = mate(a); await J.wait(.3, t); await F.showTap(a._x, a._y, t); lift(a, true); await F.showTap(b._x, b._y, t); g = { item: a, to: b }; }
      else {
        const guideOn = c.help, wants = sel ? [mate(sel)] : guideOn ? [cards[0]] : cards; if (guideOn) wants.forEach((e) => glow(e, true)); if (c.mode === 'together') F.nudge(wants[0]._x, wants[0]._y); if (sel) sel.dataset.sel = '1';
        F.expect(wants); try { g = await F.grab(list2, cards, [...cards, ...(held ? [hit] : [])], t, c.again); } finally { F.stopNudge(); wants.forEach((e) => glow(e, false)); if (sel) delete sel.dataset.sel; }
        if (!g.to) { if (!sel) { sel = g.item; if (sel._f === 'spk') c.say(r.pairs[sel._i][2]); lift(sel, true); sfx('pop'); continue; } if (g.item === sel) { lift(sel, false); sel = null; continue; } g = { item: sel, to: g.item }; }
        else if (sel) { lift(sel, false); sel = null; }
      }
      if (g.item._f === 'spk' && to0(g)) c.say(r.pairs[g.item._i][2]);
      const { item: a, to } = g; let b = to; lift(a, false); sel = null;
      if (to === hit && held && held._i === a._i) { carryE.remove(); b = held; held = null; b.style.display = ''; const [x, y] = J.point(.6, .4); move(b, x, y); J.setSprite('laugh', .1); await J.wait(.1, t); hit.remove(); }
      if (b._i !== a._i || to === hit && b === hit) { move(a, a._x, a._y); wobble(a); if (b !== hit) wobble(b); await c.wrong({ say: r.why || UI.pairNo }); continue; }
      sfx('pop'); const mx = 640, my = 300; a.style.zIndex = b.style.zIndex = 880; const fl = a._s > b._s ? [b, a] : [a, b]; move(fl[0], mx - w * .46, my); move(fl[1], mx + w * .46, my); glow(a, true); glow(b, true); J.sparks(mx, my - 80); const s = r.pairs[a._i][2] || (r.ok || null);
      if (s) guide(F.V.plain(s)); await Promise.all([s ? c.talk(s) : null, J.wait(.8, t)]); [a, b].forEach((e) => { glow(e, false); move(e, 1112, 490); e.style.transform = 'translate(-50%,-50%) scale(.3)'; }); await J.wait(.4, t); a.remove(); b.remove(); F.wobble(box); cards = cards.filter((e) => e !== a && e !== b); left--; guide(c.html);
    }
    await c.right();
  } finally { if (carryE) carryE.remove(); }
  gone(box, hit, cards);
}
export const lines = (r) => [r.say, r.why || UI.pairNo, r.ok, ...r.pairs.map((p) => p[2])];
