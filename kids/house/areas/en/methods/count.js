// 1 놓아 주기(수) — 그 수만큼 빈자리가 있다. 하나를 누를 때마다 자리에 놓이고 수가 들린다(One. Two. Three.). 카드에는 숫자와 점, 아래에 낱말 글자.
// 판: toRound 가 준 것 + count(그 수) · count_with(놓을 때마다의 말 줄)     공통 것은 우리말로 세고 조림이를 눌러 마치는 놀이라 따로 둔다. 자리가 다 차면 저절로 끝난다: 틀림이 없다
import { F, J, kit, sfx, spec, word, textOf } from '../en.js';
const THINGS = ['card.apple', 'card.ball', 'card.star', 'card.flower', 'card.egg'];
export async function run(c, r) {
  const { t } = c, n = r.count, f = THINGS[(n + r.i) % THINGS.length], per = 5, w = n > 5 ? 104 : 118; await J.place(...kit.DOG.left, t);
  const [cx, cy] = kit.at('cue', .5, .42), card = kit.card(r.opts[r.ans], cx, cy, { w: 176, tag: 'div', cls: 'ecount' }); word(card, textOf(r.target));
  const H = kit.lay('hold', n, { w, per, gap: 30, gy: 14 }).map((p) => { const e = F.mk('div', 'ehole', p.x, p.y, ''); e.style.width = e.style.height = F.pc(w + 6); e._x = p.x; e._y = p.y; return e; }), S = kit.lay([kit.Z.play[0], kit.Z.play[1], 150, 440], n, { w: w + 10, per, gap: 24, gy: 18 }).map((p) => kit.put(f, p, { cls: 'thing big' }));
  await c.ask(); await c.heard(); let left = [...S];
  for (let k = 0; k < n; k++) {
    const e = await c.pick(left, c.demo ? left[0] : left, { quiet: k > 0, pause: .05 }); left = left.filter((x) => x !== e); e.classList.add('put'); e.style.zIndex = 820; kit.move(e, H[k]._x, H[k]._y); sfx('pop'); H[k].classList.add('full'); J.dog.s = -.05; c.hit = false; await c.talk(spec(r.count_with[k]), .3);
  }
  c.hit = true; S.forEach((e) => kit.hopEl(e)); F.glow(card, true); await c.praise(); F.chk(t); await c.right(); kit.leave(S, H, card);
}
