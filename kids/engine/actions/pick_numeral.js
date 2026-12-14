// 조작 부품: 숫자 고르기(50번 문서 M-3). 바구니에 물건 n개가 담겨 있고(같이 하기의 warm 이면 아이가 먼저 담는다) 숫자 카드 셋 중 하나를 누른다.
// 맞으면 숫자가 바구니 위로 날아가 붙고 「셋!」 — 물건은 숫자와 함께 단짝의 바구니로.
// 틀리면 누른 카드가 흔들리고 물건들이 하나씩 반짝이며 세어진다(실마리 · 맞는 카드는 밝아지지 않는다). 두 번째 틀리면 맞는 카드가 밝아진다.
// 판정은 rules.js 의 pickNumeral 하나.
import { pickNumeral } from '../rules.js';
import { COUNT } from '../voice.js';
import { binBox, pileAt, pileZ, thingBtn } from './drag.js';
import * as drag_count from './drag_count.js';

const CARDS = { kids: [9, 18, 10.5, 4.5], special: [6, 14, 12, 4] };      // 첫 카드의 left · top(field %) · 카드 너비 · 사이

export function mount(ctx, problem) {
  const { field, T } = ctx, n = problem.n, mode = ctx.mode === 'special' ? 'special' : 'kids';
  let wrong = 0, over = false, ready = !problem.warm, counting = false, finish, sub = null, warmPart = null;
  const done = new Promise((res) => { finish = res; });
  field.replaceChildren(); field.className = 'kl-field kl-dragf kl-pickf'; field.dataset.n = n;
  let bin, items = [];
  const cards = problem.choices.map((v, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'kl-card kl-num'; b.dataset.num = v; b.setAttribute('aria-label', '숫자 카드');
    const s = document.createElement('span'); s.textContent = v; b.append(s); return b;
  });
  const [cl, ct, cw, gap] = CARDS[mode];
  function showCards() {
    cards.forEach((b, i) => { Object.assign(b.style, { left: (cl + i * (cw + gap)) + '%', top: ct + '%', width: cw + '%', animationDelay: (i * 120) + 'ms' }); field.append(b); });
    ready = true;
  }
  if (problem.warm) {      // 같이 하기: 먼저 담으며 센다(아는 일). 다 담기면 카드가 나온다
    sub = drag_count.mount(ctx, { ...problem, layout: problem.layout || 'row' }, { keepField: true, quiet: true, after: async (o) => {
      bin = o.bin; items = o.items; sub = null; ctx.busy(false); showCards(); await ctx.sleep(380); ctx.say(ctx.lines.intro || '');
    } });
    bin = sub.bin; items = sub.items; warmPart = sub; field.classList.add('kl-pickf');      // 담기 부품이 판의 이름표를 다시 쓰므로 숫자 카드 자리를 되살린다
  } else {      // 혼자 하기: 이미 담겨 있다
    bin = binBox(); const B = drag_count.BIN[mode]; Object.assign(bin.style, { left: B[0] + '%', top: B[1] + '%', width: B[2] + '%', height: B[3] + '%' }); bin.classList.add('kl-still'); field.append(bin);
    items = Array.from({ length: n }, (_, i) => { const b = thingBtn(ctx, problem.material, i); b.classList.add('kl-in', 'kl-inbin'); b.tabIndex = -1; field.append(b); return b; });
    requestAnimationFrame(() => items.forEach((b, i) => { const [l, t] = pileAt(field, bin, b, i); b.style.left = l + '%'; b.style.top = t + '%'; b.style.zIndex = pileZ(i); }));
    showCards();
  }
  // 실마리: 물건들이 하나씩 반짝이며 세어진다
  async function countOut() {
    if (counting) return; counting = true;
    for (let i = 0; i < items.length; i++) { const it = items[i]; it.classList.add('kl-twinkle'); ctx.say(COUNT[i + 1]); await ctx.sleep(560); it.classList.remove('kl-twinkle'); }
    counting = false;
  }
  const right = () => cards.find((c) => +c.dataset.num === n);
  async function press(card, by) {
    if (over || !ready || !card) return; const r = pickNumeral(problem, card.dataset.num);
    if (!r.ok) {
      card.classList.remove('kl-wiggle'); void card.offsetWidth; card.classList.add('kl-wiggle');
      if (by === 'child') { ctx.slip('other'); wrong++; }
      if (wrong >= 2) right().classList.add('kl-bright');
      ctx.busy(true); await countOut(); ctx.busy(false); return;
    }
    over = true; ctx.busy(true); if (by === 'child') ctx.progress(); ctx.fx('star');
    cards.forEach((c) => { if (c !== card) c.classList.add('kl-away'); });
    const f = field.getBoundingClientRect(), b = bin.getBoundingClientRect();      // 숫자가 바구니 위로 날아가 붙는다
    card.classList.add('kl-fly'); card.style.left = (((b.left - f.left) + b.width / 2) / f.width * 100 - cw / 2) + '%'; card.style.top = '-6%';
    await ctx.sleep(ctx.say(COUNT[n] + '!') + T.afterAll);
    if (ctx.carryOff) { await ctx.carryOff(bin, items, problem.material, [card]); finish(); return; }      // 어린이 차림: 문제 바구니가 숫자를 단 채 들고 나간다
    for (const it of items) { ctx.keep(it, problem.material); await ctx.sleep(T.carry); }
    card.classList.add('kl-away'); await ctx.sleep(T.settle); finish();
  }
  const onDown = (e) => { const c = e.target.closest('.kl-num'); if (c && field.contains(c)) { e.preventDefault(); press(c, 'child'); } };
  field.addEventListener('pointerdown', onDown);
  return {
    done,
    intro: () => (problem.warm ? ctx.lines.warm || '' : ctx.lines.intro || ''),
    replay: () => (!ready && problem.warm ? ctx.lines.warm || '' : ctx.lines.intro || ''),
    hint(on) { if (sub) return sub.hint(on); if (on && !over) countOut(); },      // 밝아짐 = 하나씩 세어 준다
    next: () => (sub ? sub.next() : over ? null : right()),
    assist() { if (sub) return sub.assist(); return press(right(), 'help'); },
    async demo() { for (let i = 0; i < items.length; i++) { await ctx.hand.tap(items[i]); items[i].classList.add('kl-twinkle'); ctx.say(COUNT[i + 1]); await ctx.sleep(T.demoGap); items[i].classList.remove('kl-twinkle'); } await ctx.hand.tap(right()); ctx.hand.hide(); await press(right(), 'show'); await done; },
    destroy() { field.removeEventListener('pointerdown', onDown); if (warmPart) warmPart.destroy(); },
  };
}
