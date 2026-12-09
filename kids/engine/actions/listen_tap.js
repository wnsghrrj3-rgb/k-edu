// 조작 부품: 듣고 누르기. 소리를 듣고 두 글자 가운데 하나를 누른다.
// 다른 글자를 눌러도 아무 표시가 없다. 맞는 글자가 한 번 밝아지고 소리를 다시 들려준다(도움 한 단계로 센다).
import { listenTap } from '../rules.js';

export function mount(ctx, problem) {
  const { field, T } = ctx; let over = false, finish;
  const done = new Promise((res) => { finish = res; });
  field.className = 'kl-field kl-listen'; field.replaceChildren();
  const cards = problem.choices.map((ch, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'kl-card'; b.dataset.ch = ch; b.setAttribute('aria-label', '글자 ' + ch);
    const s = document.createElement('span'); s.textContent = ch; b.append(s); b.style.animationDelay = (i * T.appear) + 'ms'; field.append(b); return b;
  });
  const target = cards.find((c) => c.dataset.ch === problem.target);
  async function press(el, by) {
    if (over) return;
    if (!listenTap(problem, el.dataset.ch).ok) {
      ctx.slip('other'); target.classList.remove('kl-flash'); void target.offsetWidth; target.classList.add('kl-flash'); ctx.say(problem.sound); return;
    }
    over = true; if (by === 'child') ctx.progress(); ctx.busy(true);
    target.classList.add('kl-counted', 'kl-hop'); ctx.fx('tap');
    cards.forEach((c) => { if (c !== target) c.classList.add('kl-away'); });
    await ctx.sleep(ctx.say(problem.sound) + T.afterAll);
    ctx.keep(target, 'letter'); await ctx.sleep(T.carry + T.settle); finish();
  }
  const onDown = (e) => { const b = e.target.closest('.kl-card'); if (b && field.contains(b)) { e.preventDefault(); press(b, 'child'); } };
  field.addEventListener('pointerdown', onDown);
  field.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.kl-card')) { e.preventDefault(); press(e.target.closest('.kl-card'), 'child'); } });
  return {
    done,
    intro: () => ctx.lines.intro || '',
    ask: () => problem.sound,              // 문제를 낼 때마다 들려주는 소리
    replay: () => problem.sound,
    hint(on) { target.classList.toggle('kl-bright', !!on && !over); },
    next: () => (over ? null : target),
    assist() { return press(target, 'help'); },
    async demo() { await ctx.sleep(ctx.say(problem.sound) + T.demoGap); await ctx.hand.tap(target); await press(target, 'show'); ctx.hand.hide(); await done; },
    destroy() { field.removeEventListener('pointerdown', onDown); },
  };
}
