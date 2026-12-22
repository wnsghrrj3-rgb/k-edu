// 1 놓아 주기 — 위 선반의 물건을 눌러 접시로. 다 놓으면 조림이를 누른다. (넷째 묶음 「수 세기」의 흐름과 말)
// 판: { n, item, order: 'both'|'say'|'dots'|'num', pre(먼저 놓여 있는 수), eat, en, spread } · 무늬 잇기: { seq:[얼굴…], from(여기부터 빈칸), opts:[얼굴…] }
// 여섯부터는 바구니를 눌러 하나씩 꺼내 열 칸 판에 놓는다.
import { J, F, mk, mv, card, move, face, guide, glow, wobble, gone, sfx, KNUM, ENUM, rowX, UI } from './kit.js?v=1';
const W = (r, n) => (r.en ? 'en1:' + ENUM[n] : KNUM[n]);
export async function run(c, r) {
  if (r.seq) return pattern(c, r);
  const { t } = c, n = r.n, ten = n > 5 || r.ten, item = r.item || 'prop.bread.loaf', badge = c.i < 3, max = ten ? 10 : 5;
  await J.want(['wave', 'laugh'], t); await J.place(190, 628, t);
  const num = mk('div', 'numcard', 190, 186, r.order === 'say' ? face('spk') : (r.order === 'dots' ? '' : '<b>' + n + '</b>') + (r.order === 'num' ? '' : '<span>' + '<i></i>'.repeat(n) + '</span>')); num.classList.add('pop');
  const hit = mk('div', 'doghit', 190, 520); hit.setAttribute('aria-label', '조림이'); hit._x = 190; hit._y = 520;
  const SX = (i) => 460 + i * 140, slot = (k) => (ten ? [470 + (k % 5) * 138, 452 + Math.floor(k / 5) * 132] : [470 + k * 140, r.spread ? 566 + [0, 56, 14, 66, 6][k] : 598]);
  const bg = ten ? mk('div', 'tenf', 746, 518, '<i></i>'.repeat(10)) : mk('div', 'mat', 750, 640), sh = ten ? null : mk('div', 'shelf', 740, 262);
  let shelf = [], plate = []; const all = [];
  const make = (x, y) => { const b = card(item, x, y, { w: 118, cls: 'thing' }); all.push(b); return b; };
  const basket = ten ? card('prop.basket', 740, 236, { w: 190, cls: 'thing' }) : null; if (ten) { const k = card(item, 740, 196, { w: 84, tag: 'div' }); k.style.zIndex = 799; }
  if (!ten) for (let i = 0; i < 5; i++) { const b = make(SX(i), 206); b._home = SX(i); shelf.push(b); }
  const marks = () => { F.ui.querySelectorAll('.badge').forEach((x) => x.remove()); if (badge) plate.forEach((b, k) => { const [x, y] = slot(k); mk('div', 'badge', x + 44, y - 44, String(k + 1)).style.zIndex = 830; }); };
  const lay = () => { plate.forEach((b, k) => move(b, ...slot(k))); marks(); };
  const put = (b, quiet) => { shelf = shelf.filter((x) => x !== b); plate.push(b); lay(); if (!quiet) c.say(W(r, plate.length)); };
  const back = (b) => { plate = plate.filter((x) => x !== b); if (ten) { b.remove(); } else { shelf.push(b); move(b, b._home, 206); } glow(b, false); lay(); };
  for (let i = 0; i < (r.pre || 0); i++) put(ten ? make(740, 236) : shelf[0], true);
  J.setSprite('wave', .14); await c.ask(); if (c.demo) J.setSprite('sit0', .16);
  if (c.demo) {
    while (plate.length < n) { const b = ten ? basket : shelf[0]; await F.showTap(b._x, b._y, t); put(ten ? make(740, 236) : b); await J.wait(.6, t); }
    guide('<span class="n">2</span>' + UI.tapDog); await c.talk(UI.tapDog); await F.showTap(190, 520, t); await J.wait(.3, t);
  } else {
    setTimeout(() => { if (t === J.seq && J.dog.sprite === 'wave') J.setSprite('sit0', .16); }, 1200 / J.speed); glow(num, true); let told = false;
    for (;;) {
      const k = plate.length; hit.classList.toggle('ready', k > (r.pre || 0)); const src = ten ? [basket] : shelf;
      const wants = k < n ? src : k === n ? [hit] : ten ? plate.slice(-1) : plate; if (k === n && !told && c.mode === 'together') { told = true; guide(UI.tapDog); c.say(UI.tapDog); }
      const e = await c.pick([...src, ...(ten ? plate.slice(-1) : plate), hit], wants, { quiet: c.mode === 'alone' && !(c.misses >= 2) || (c.mode === 'together' && k < n - 1 && k > 0), pause: 0 });
      if (e === basket) { if (plate.length < max) { put(make(740, 236)); } else wobble(basket); continue; }
      if (e !== hit) { if (shelf.includes(e)) { if (plate.length < 5) put(e); } else back(e); continue; }
      if (k === (r.pre || 0) && k !== n) { wobble(num); await c.talk(UI.tapThing); c.again(); continue; }
      if (k === n) break;
      c.misses++; F.miss(); await J.hmm(t); guide(UI.countTogether); await c.talk(UI.countTogether, .7);      // 틀림: 같이 세어 보기
      for (let i = 0; i < plate.length; i++) { glow(plate[i], true); const [x, y] = slot(i); mk('div', 'badge big', x + 44, y - 44, String(i + 1)).style.zIndex = 832; c.say(W(r, i + 1)); await J.wait(ten ? .45 : .7, t); glow(plate[i], false); }
      const s = (k > n ? UI.over : UI.under)(KNUM[n]); wobble(num); guide(s); await c.talk(s, 1); marks(); guide(c.html);
    }
    glow(num, false); hit.classList.remove('ready');
  }
  F.ui.querySelectorAll('.badge').forEach((x) => x.remove());
  for (let i = 0; i < plate.length; i++) { const b = plate[i]; c.say(W(r, i + 1)); if (r.eat) { const [mx, my] = J.point(.55, .45); mv(b, mx, my); b.style.transform = 'translate(-50%,-50%) scale(.1)'; } else { glow(b, true); mk('div', 'badge', b._x + 44, b._y - 44, String(i + 1)).style.zIndex = 832; } J.setSprite(i % 2 ? 'sit0' : 'laugh', .1); J.dog.s = .06; await J.wait(ten ? .38 : .5, t); if (r.eat) b.style.display = 'none'; }
  if (r.done) { guide(F.V.plain(r.done)); await c.talk(r.done); } await c.right(true); gone(num, hit, bg, sh, basket, all);
}
async function pattern(c, r) {
  const { t } = c, L = r.seq.length, from = r.from || L - 2, xs = rowX(L, Math.min(165, 1040 / L), 660); await J.place(190, 640, t);
  const line = mk('div', 'rope', 660, 196); const S = r.seq.map((f, i) => { const e = card(i < from ? f : 'txt: ', xs[i], 266, { w: 124, tag: 'div', cls: i < from ? 'thing' : 'hole' }); return e; });
  const O = r.opts.map((f, i) => card(f, rowX(r.opts.length, 190, 700)[i], 500, { w: 140 })); await c.ask();
  for (let k = from; k < L; k++) {
    const want = O[r.opts.indexOf(r.seq[k])]; glow(S[k], true);
    for (;;) { const e = await c.pick(O, want); if (e === want) break; wobble(e); await c.wrong({ say: r.why || UI.seqNo }); for (let i = 0; i < k; i++) { J.sparks(S[i]._x, 200); await J.wait(.18, t); } }
    sfx('pop'); glow(S[k], false); S[k].classList.replace('hole', 'thing'); S[k].innerHTML = face(r.seq[k]); S[k].classList.add('pop'); await J.wait(.45, t);
  }
  await c.right(); gone(line, S, O);
}
export const lines = (r) => (r.seq ? [r.say, r.why || UI.seqNo] : [r.say, r.done, UI.tapDog, UI.tapThing, UI.countTogether, ...Array.from({ length: r.n > 5 || r.ten ? 10 : 5 }, (_, i) => W(r, i + 1)), UI.over(KNUM[r.n]), UI.under(KNUM[r.n])]);
