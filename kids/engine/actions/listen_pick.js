// 조작 부품: 듣고 고르기(50번 K-2). 소리를 듣고 카드(둘 또는 셋) 가운데 하나를 누른다. 소리는 문제가 뜰 때 한 번, 다시 듣기로 언제든.
// 틀리면 누른 카드가 제 소리를 낸다(「그건 『어』야」가 아니라 그냥 「어」) → 잠깐 뒤 문제의 소리를 다시. 맞는 카드는 두 번째 틀렸을 때 밝아진다. 헛누름.
// show: 'picture'(K08 첫소리): 위에 그림이 뜨고 낱말을 읽어 준다. 카드는 글자 둘.
// 판정은 rules.js 의 listenPick 하나.
import { listenPick } from '../rules.js';

export function mount(ctx, problem) {
  const { field, T } = ctx; let over = false, wrong = 0, talking = false, finish;
  const done = new Promise((res) => { finish = res; });
  field.className = 'kl-field kl-listen kl-pick' + (problem.choices.length > 2 ? ' kl-three' : '') + (problem.show === 'picture' ? ' kl-withpic' : ''); field.replaceChildren();
  let pic = null;
  if (problem.show === 'picture' && problem.art) { pic = document.createElement('div'); pic.className = 'kl-wordpic'; const im = new Image(); im.src = ctx.art(problem.art); im.alt = ''; im.draggable = false; pic.append(im); field.append(pic); }
  const row = document.createElement('div'); row.className = 'kl-row'; field.append(row);
  const cards = problem.choices.map((ch, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'kl-card'; b.dataset.ch = ch; b.setAttribute('aria-label', '글자 ' + ch);
    const s = document.createElement('span'); s.textContent = ch; b.append(s); b.style.animationDelay = (i * T.appear) + 'ms'; row.append(b); return b;
  });
  const target = cards.find((c) => c.dataset.ch === problem.target);
  const ask = () => (problem.show === 'picture' ? problem.word : problem.sound);      // 그림 낱말이면 낱말을 읽는다(「아기」)
  async function press(el, by) {
    if (over || talking) return;
    if (!listenPick(problem, el.dataset.ch).ok) {
      el.classList.remove('kl-wiggle'); void el.offsetWidth; el.classList.add('kl-wiggle');
      if (by === 'child') { ctx.slip('other'); wrong++; }
      if (wrong >= 2) target.classList.add('kl-bright');
      talking = true; ctx.busy(true); const own = (problem.sounds || {})[el.dataset.ch] || ''; await ctx.sleep(ctx.say(own || el.dataset.ch) + 500);      // 누른 카드가 제 소리를 낸다
      await ctx.sleep(ctx.say(ask())); talking = false; ctx.busy(false); return;
    }
    over = true; if (by === 'child') ctx.progress(); ctx.busy(true);
    target.classList.add('kl-counted', 'kl-hop'); ctx.fx('tap'); if (pic) pic.classList.add('kl-hop');
    cards.forEach((c) => { if (c !== target) c.classList.add('kl-away'); });
    await ctx.sleep(ctx.say(problem.sound) + T.afterAll);
    ctx.keep(target, 'letter'); await ctx.sleep(T.carry + T.settle); finish();
  }
  const onDown = (e) => { const b = e.target.closest('.kl-card'); if (b && field.contains(b)) { e.preventDefault(); press(b, 'child'); } };
  field.addEventListener('pointerdown', onDown);
  return {
    done,
    intro: () => ctx.lines.intro || '',
    ask, replay: ask,
    hint(on) { target.classList.toggle('kl-bright', (!!on || wrong >= 2) && !over); },
    next: () => (over ? null : target),
    assist() { return press(target, 'help'); },
    async demo() { await ctx.sleep(ctx.say(ask()) + T.demoGap); await ctx.hand.tap(target); await press(target, 'show'); ctx.hand.hide(); await done; },
    destroy() { field.removeEventListener('pointerdown', onDown); },
  };
}
