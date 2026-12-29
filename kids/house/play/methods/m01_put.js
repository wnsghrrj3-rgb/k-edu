// 1 놓아 주기 — 위 선반의 물건을 눌러 접시로. 다 놓으면 조림이를 누른다. (넷째 묶음 「수 세기」의 흐름과 말)
// 판: { n, item, order: 'both'|'say'|'dots'|'num', pre(먼저 놓여 있는 수), eat, en, spread } · 무늬 잇기: { seq:[얼굴…], from(여기부터 빈칸), opts:[얼굴…] }
// 여섯부터는 바구니를 눌러 하나씩 꺼내 열 칸 판에 놓는다.
import { J, F, mk, mv, card, move, face, guide, glow, wobble, leave, sfx, KNUM, ENUM, lay as grid, at, dogHit, DOG, Z, UI } from './kit.js?v=74';
const W = (r, n) => (r.en ? 'en1:' + ENUM[n] : KNUM[n]);
export async function run(c, r) {
  if (r.seq) return pattern(c, r);
  const { t } = c, n = r.n, ten = n > 5 || r.ten, item = r.item || 'prop.bread.loaf', badge = c.i < 3, max = ten ? 10 : 5;
  await J.want(['wave', 'laugh'], t); await J.place(...DOG.left, t);
  const num = mk('div', 'numcard', ...at('cue'), r.order === 'say' ? face('spk') : (r.order === 'dots' ? '' : '<b>' + n + '</b>') + (r.order === 'num' ? '' : '<span>' + '<i></i>'.repeat(n) + '</span>')); num.classList.add('pop');
  const hit = dogHit();
  // 위 선반 다섯 자리와 아래 접시 다섯 자리는 세로로 줄이 맞는다. 「흩어 놓음」 판만 접시에서 위아래로 어긋난다(옆 칸과 겹치지 않는 만큼)
  const [gx, gy] = at([Z.side[0], Z.side[1], 414, 708]), S5 = grid('play', 5, { w: 118, gap: 34, v: .38 }), P5 = grid('hold', 5, { w: 118, gap: 34 }), SY = S5[0].y, [bx, by] = at('play', .5, .32);
  const SX = (i) => S5[i].x, slot = (k) => (ten ? [gx + (k % 5 - 2) * 139, gy + (Math.floor(k / 5) - .5) * 132] : [P5[k].x, P5[k].y + (r.spread ? [-46, 30, -14, 44, -34][k] : 0)]);
  const bg = ten ? mk('div', 'tenf', gx, gy, '<i></i>'.repeat(10)) : mk('div', 'mat', P5[2].x, P5[2].y + 38), sh = ten ? null : mk('div', 'shelf', S5[2].x, SY + 62);
  let shelf = [], plate = []; const all = [];
  const make = (x, y) => { const b = card(item, x, y, { w: 118, cls: 'thing' }); all.push(b); return b; };
  const basket = ten ? card('prop.basket', bx, by, { w: 180, cls: 'thing' }) : null; if (ten) { const k = card(item, bx, by - 38, { w: 80, tag: 'div', cls: 'thing' }); k.style.zIndex = 799; }
  if (!ten) for (let i = 0; i < 5; i++) { const b = make(SX(i), SY); b._home = SX(i); shelf.push(b); }
  const marks = () => { F.ui.querySelectorAll('.badge').forEach((x) => x.remove()); if (badge) plate.forEach((b, k) => { const [x, y] = slot(k); mk('div', 'badge', x + 44, y - 44, String(k + 1)).style.zIndex = 830; }); };
  const lay = () => { plate.forEach((b, k) => move(b, ...slot(k))); marks(); };
  const put = (b, quiet) => { shelf = shelf.filter((x) => x !== b); plate.push(b); lay(); return quiet ? null : c.tell(W(r, plate.length)); };
  const back = (b) => { plate = plate.filter((x) => x !== b); if (ten) { b.remove(); } else { shelf.push(b); move(b, b._home, SY); } glow(b, false); lay(); };
  for (let i = 0; i < (r.pre || 0); i++) put(ten ? make(bx, by) : shelf[0], true);
  J.setSprite('wave', .14); await c.ask(); if (c.demo) J.setSprite('sit0', .16);
  if (c.demo) {
    while (plate.length < n) { const b = ten ? basket : shelf[0]; await F.showTap(b._x, b._y, t); await put(ten ? make(bx, by) : b); await J.wait(.25, t); }
    guide('<span class="n">2</span>' + UI.tapDog); await c.talk(UI.tapDog); await F.showTap(hit._x, hit._y, t); await J.wait(.2, t);
  } else {
    setTimeout(() => { if (t === J.seq && J.dog.sprite === 'wave') J.setSprite('sit0', .16); }, 1200 / J.speed); let told = false;
    for (;;) {
      const k = plate.length; hit.classList.toggle('ready', k > (r.pre || 0)); const src = ten ? [basket] : shelf;
      const wants = k < n ? src : k === n ? [hit] : ten ? plate.slice(-1) : plate; if (k === n && !told && c.mode === 'together') { told = true; c.later(UI.tapDog); }
      const e = await c.pick([...src, ...(ten ? plate.slice(-1) : plate), hit], wants, { quiet: c.mode === 'alone' && !(c.misses >= 2) || (c.mode === 'together' && k < n - 1 && k > 0), pause: 0 });
      if (e === basket) { if (plate.length < max) { put(make(bx, by)); } else wobble(basket); continue; }
      if (e !== hit) { if (shelf.includes(e)) { if (plate.length < 5) put(e); } else back(e); continue; }
      if (k === (r.pre || 0) && k !== n) { wobble(num); await c.talk(UI.tapThing); c.again(); continue; }
      if (k === n) break;
      c.misses++; F.miss(); await J.hmm(t); guide(UI.countTogether); await c.talk(UI.countTogether, .7);      // 틀림: 같이 세어 보기
      for (let i = 0; i < plate.length; i++) { glow(plate[i], true); const [x, y] = slot(i); mk('div', 'badge big', x + 44, y - 44, String(i + 1)).style.zIndex = 832; await c.talk(W(r, i + 1), .5); glow(plate[i], false); }
      const s = (k > n ? UI.over : UI.under)(KNUM[n]); wobble(num); guide(s); await c.talk(s, 1); marks(); guide(c.html);
    }
    hit.classList.remove('ready');
  }
  await F.V.idle(); F.ui.querySelectorAll('.badge').forEach((x) => x.remove());
  for (let i = 0; i < plate.length; i++) { const b = plate[i], w = c.talk(W(r, i + 1), .5); if (r.eat) { const [mx, my] = J.point(.55, .45); mv(b, mx, my); b.style.transform = 'translate(-50%,-50%) scale(.1)'; } else { glow(b, true); mk('div', 'badge', b._x + 44, b._y - 44, String(i + 1)).style.zIndex = 832; } J.setSprite(i % 2 ? 'sit0' : 'laugh', .1); J.dog.s = .06; await w; if (r.eat) b.style.display = 'none'; }
  if (r.done) { guide(F.V.plain(r.done)); await c.talk(r.done); } await c.right(true); leave(num, hit, bg, sh, [...F.ui.children]);
}
async function pattern(c, r) {
  const { t } = c, L = r.seq.length, from = r.from || L - 2, P = grid('play', L, { w: 128, gap: 18, v: .6 }); await J.place(...DOG.left, t);
  const line = mk('div', 'rope', at('play')[0], P[0].y - P[0].h / 2 - 14); const S = r.seq.map((f, i) => { const e = card(i < from ? f : 'txt: ', P[i].x, P[i].y, { w: P[i].w, tag: 'div', cls: i < from ? 'thing' : 'hole' }); return e; });
  const O = grid('hold', r.opts.length, { w: 168, gap: 44 }).map((p, i) => card(r.opts[i], p.x, p.y, { w: p.w })); await c.ask();
  for (let k = from; k < L; k++) {
    const want = O[r.opts.indexOf(r.seq[k])]; glow(S[k], true);
    for (;;) { const e = await c.pick(O, want); if (e === want) break; wobble(e); await c.wrong({ say: r.why || UI.seqNo }); for (let i = 0; i < k; i++) { J.sparks(S[i]._x, P[0].y - 70); await J.wait(.18, t); } }
    sfx('pop'); glow(S[k], false); S[k].classList.replace('hole', 'thing'); S[k].innerHTML = face(r.seq[k]); S[k].classList.add('pop'); await J.wait(.45, t);
  }
  await c.right(); leave(line, S, O);
}
export const lines = (r) => (r.seq ? [r.say, r.why || UI.seqNo] : [r.say, r.done, UI.tapDog, UI.tapThing, UI.countTogether, ...Array.from({ length: r.n > 5 || r.ten ? 10 : 5 }, (_, i) => W(r, i + 1)), UI.over(KNUM[r.n]), UI.under(KNUM[r.n])]);
