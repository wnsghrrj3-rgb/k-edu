// 11 빵집 놀이 — 주문을 듣고 물건을 눌러 봉투에 담고 종을 누른다.
// 판: { order: [[얼굴, 몇]…], shelf: [얼굴…], show: 'say'|'num'|'word'|'dots'(주문서 모습), note: 얼굴(주문서), names: [말…], who, thanks, two(두 봉투를 모으기) }
import { J, F, named, card, move, mk, wobble, guide, gone, leave, sfx, lay as grid, at, DOG, Z, KNUM, UI } from './kit.js?v=75';
export async function run(c, r) {
  const { t } = c, S = r.shelf, total = r.order.reduce((a, [, n]) => a + n, 0); await J.want(['br0', 'wave'], t); await J.place(DOG.left[0] + 44, DOG.left[1], t);
  const SP = grid([Z.play[0], Z.play[1], 144, 316], S.length, { w: 166, gap: 60 }), sh = mk('div', 'shelf', at('play')[0], SP[0].y + SP[0].h / 2 + 14), [gx, gy] = at('hold', .27, .54), [ex, ey] = at('hold', .62, .6), [hx, hy] = at('hold', .9, .6); sh.style.width = F.pc(S.length * 226 + 60); const B = S.map((f, i) => { const e = card(f, SP[i].x, SP[i].y, { w: SP[i].w, cls: 'thing big' }); return named(e, r.names && r.names[i], r); });
  const bag = card(r.bag || 'prop.paperbag', gx, gy, { w: 220, h: 220, cls: 'thing' }), bell = card('toy.bakery.deskbell', ex, ey, { w: 146, cls: 'thing big' }), hand = card('prop.hand', hx, hy, { w: 150, tag: 'div', cls: 'thing' }), note = card(r.note || 'spk', ...at('cue'), { w: r.note ? 172 : 124, cls: r.note ? 'note' : 'ear note' }); bag.style.zIndex = 810;
  let inb = [...(r.pre || [])]; const pics = []; const need = {}; r.order.forEach(([f, n]) => { need[f] = n; }); const cnt = (f) => inb.filter((x) => x === f).length;
  const lay = () => { gone(pics.splice(0)); inb.forEach((f, i) => { const per = total > 6 ? 5 : 3, w = total > 6 ? 54 : 72, row = Math.floor(i / per); const e = card(f, gx + ((i % per) - (per - 1) / 2) * (w - 6), gy - 92 - row * (w * .72), { w, tag: 'div', cls: 'thing' }); e.style.zIndex = 806 - row; pics.push(e); }); }; lay();
  J.setSprite('br0', .14); await c.ask(); let told = false;
  for (;;) {
    const lack = S.filter((f) => cnt(f) < (need[f] || 0)), over = S.some((f) => cnt(f) > (need[f] || 0)); const wants = over ? [bag] : lack.length ? lack.map((f) => B[S.indexOf(f)]) : [bell];
    if (!lack.length && !over && !told && !c.demo) { told = true; c.later(UI.bagTap); }
    const e = await c.pick([...B, bag, bell, note], c.demo ? wants.slice(0, 1) : wants, { quiet: c.mode === 'together' && lack.length > 0 && inb.length > 0, pause: .12 });
    if (e === note) { c.again(); continue; } if (e === bag) { if (inb.length > (r.pre || []).length) { inb.pop(); lay(); sfx('paper'); } continue; }
    if (e !== bell) { if (inb.length >= (total > 6 ? 10 : 6)) { wobble(bag); continue; } const f = S[B.indexOf(e)]; const fl = card(f, e._x, e._y, { w: 100, tag: 'div', cls: 'thing' }); fl.style.zIndex = 840; requestAnimationFrame(() => move(fl, gx, gy - 80)); sfx('paper'); setTimeout(() => fl.remove(), 420 / J.speed); inb.push(f); setTimeout(() => { if (t === J.seq) lay(); }, 380 / J.speed); const said = r.count ? c.tell(r.count === 'en' ? 'en1:' + ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][inb.length] : KNUM[inb.length]) : r.names ? c.tell(r.names[B.indexOf(e)]) : null; await J.wait(.42, t); await said; if (c.demo && !S.some((q) => cnt(q) < (need[q] || 0))) { guide(UI.bagTap); await c.talk(UI.bagTap); } continue; }
    sfx('bell'); await F.V.idle(); await J.wait(.3, t); if (!inb.length) { await c.talk(UI.bagEmpty); continue; } if (!lack.length && !over) break;
    move(bag, ex, gy); await J.wait(.6, t); move(bag, gx, gy); wobble(note); await c.wrong({ say: r.why || UI.bagNo }); inb = [...(r.pre || [])]; lay(); told = false; c.again();
  }
  gone(pics.splice(0)); move(bag, hx, gy); J.setSprite('wave', .14); const th = r.thanks || UI.thanks; if (r.done) { guide(F.V.plain(r.done)); await c.talk(r.done); } guide(F.V.plain(th)); await c.talk(th, .7); await c.right(); leave(sh, B, bag, bell, hand, note);
}
export const lines = (r) => [r.say, UI.bagTap, UI.bagEmpty, r.why || UI.bagNo, r.done, r.thanks || UI.thanks, ...(r.names || []), ...(r.count ? Array.from({ length: 10 }, (_, i) => (r.count === 'en' ? 'en1:' + ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][i + 1] : KNUM[i + 1])) : [])];
