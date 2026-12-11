// 조작 부품: 영어 듣고 하기(50번 E-3). kind: drive(묶음 1) — 수레의 단추 둘 · 풍선의 손잡이 둘. 그림 없이 귀로만.
// 들은 대로 누른다. 틀리면 한 일이 그대로 벌어진다(가야 하는데 섰다) → 단짝이 갸웃(누른 것이 까딱) → 낱말을 다시 들려준다. 헛누름.
// 누를 때 그 낱말을 읽어 주지 않는다(귀로만 가린다). 판정은 rules.js 의 enDo 하나.
import { enDo } from '../rules.js';
import { rig } from './en_rig.js';

export function mount(ctx, problem) {
  const { field, T } = ctx; let over = false, wrong = 0, wseq = 0, finish;
  const done = new Promise((res) => { finish = res; });
  field.className = 'kl-field kl-en kl-endo'; field.replaceChildren();
  const R = rig(ctx, field, problem.words, problem.material || 'cart'), target = R.controls[problem.target];
  async function press(el, by) {
    if (over) return; const w = el.dataset.word; R.does(w);
    if (!enDo(problem, w).ok) {
      el.classList.remove('kl-wiggle'); void el.offsetWidth; el.classList.add('kl-wiggle');
      if (by === 'child') { ctx.slip('other'); wrong++; } if (wrong >= 2) target.classList.add('kl-bright');
      const my = ++wseq; await ctx.sleep(900); if (!over && my === wseq) ctx.say({ en: problem.target }); return;
    }
    over = true; if (by === 'child') ctx.progress(); ctx.busy(true); target.classList.add('kl-counted'); ctx.fx('right');
    await ctx.sleep(T.afterAll + 500); finish();
  }
  const onDown = (e) => { const b = e.target.closest('.kl-ctl'); if (b && field.contains(b)) { e.preventDefault(); press(b, 'child'); } };
  field.addEventListener('pointerdown', onDown);
  return {
    done,
    intro: () => ctx.lines.intro || '',
    ask: () => ({ en: problem.target }), replay: () => ({ en: problem.target }),
    hint(on) { target.classList.toggle('kl-bright', (!!on || wrong >= 2) && !over); },
    next: () => (over ? null : target),
    assist() { return press(target, 'help'); },
    async demo() { await ctx.sleep(ctx.say({ en: problem.target }) + T.demoGap); await ctx.hand.tap(target); await press(target, 'show'); ctx.hand.hide(); await done; },
    destroy() { field.removeEventListener('pointerdown', onDown); },
  };
}
