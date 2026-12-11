// 조작 부품: 영어 듣고 누르기(50번 E-1). 낱말마다 누를 것이 하나씩(go = 수레의 초록 단추 · up = 풍선 위 손잡이).
// 누를 때마다 낱말이 들리고 그 일이 일어난다. 판정은 없다(늘 깨끗) — 들린 낱말의 것을 누르면 다음으로 넘어간다. 다른 것을 눌러도 그 낱말이 들리고 그 일이 일어날 뿐 헛누름이 아니다.
import { rig } from './en_rig.js';
import { meetDone } from '../rules.js';

// 만나는 걸음(50번 E-1): 낱말마다 누를 것 하나 · 누를 때마다 낱말이 들리고 그 일이 일어난다 · 낱말마다 세 번 누르면 끝(누를 것 옆 점 셋이 참)
function meet(ctx, problem) {
  const { field, T } = ctx, taps = problem.taps || 3, count = {}; let over = false, finish;
  const done = new Promise((res) => { finish = res; });
  field.className = 'kl-field kl-en kl-enmeet'; field.replaceChildren();
  const R = rig(ctx, field, problem.words, problem.material || 'cart'), ctl = problem.words.map((w) => R.controls[w]);
  ctl.forEach((c) => { const d = document.createElement('i'); d.className = 'kl-dots'; for (let k = 0; k < taps; k++) d.append(document.createElement('b')); c.append(d); });
  async function press(el, by) {
    if (over) return; const w = el.dataset.word; count[w] = (count[w] || 0) + 1; if (by === 'child') ctx.progress();
    const k = Math.min(taps, count[w]); el.querySelectorAll('.kl-dots b').forEach((d, i) => d.classList.toggle('on', i < k));
    R.does(w); const ms = ctx.say({ en: w });
    if (!meetDone(problem, count)) return;
    over = true; ctx.busy(true); await ctx.sleep(ms + T.afterAll + 300); finish();
  }
  const onDown = (e) => { const b = e.target.closest('.kl-ctl'); if (b && field.contains(b)) { e.preventDefault(); press(b, 'child'); } };
  field.addEventListener('pointerdown', onDown);
  const next = () => (over ? null : ctl.find((c) => (count[c.dataset.word] || 0) < taps) || null);
  return {
    done, alwaysClean: true, intro: () => ctx.lines.intro || '', replay: () => ctx.lines.intro || '',
    hint(on) { ctl.forEach((c) => c.classList.toggle('kl-bright', !!on && !over && (count[c.dataset.word] || 0) < taps)); },
    next, assist() { const c = next(); if (c) return press(c, 'help'); },
    async demo() { for (let r = 0; r < taps; r++) for (const c of ctl) { await ctx.hand.tap(c); await press(c, 'show'); await ctx.sleep(T.demoGap); } ctx.hand.hide(); await done; },
    destroy() { field.removeEventListener('pointerdown', onDown); },
  };
}

export function mount(ctx, problem) {
  if (problem.mode === 'meet') return meet(ctx, problem);
  const { field, T } = ctx; let over = false, finish;
  const done = new Promise((res) => { finish = res; });
  field.className = 'kl-field kl-en'; field.replaceChildren();
  const R = rig(ctx, field, problem.words, problem.material || 'cart'), target = R.controls[problem.target];
  Object.values(R.controls).forEach((c, i) => { c.style.animationDelay = (i * T.appear) + 'ms'; });
  async function press(el, by) {
    if (over) return; const w = el.dataset.word; R.does(w); const ms = ctx.say({ en: w });
    if (w !== problem.target) return;      // 다른 것: 그 낱말이 들리고 그 일이 벌어질 뿐
    over = true; if (by === 'child') ctx.progress(); ctx.busy(true); target.classList.add('kl-counted');
    await ctx.sleep(ms + T.afterAll); finish();
  }
  const onDown = (e) => { const b = e.target.closest('.kl-ctl'); if (b && field.contains(b)) { e.preventDefault(); press(b, 'child'); } };
  field.addEventListener('pointerdown', onDown);
  return {
    done, alwaysClean: true,
    intro: () => ctx.lines.intro || '',
    ask: () => ({ en: problem.target }), replay: () => ({ en: problem.target }),
    hint(on) { target.classList.toggle('kl-bright', !!on && !over); },
    next: () => (over ? null : target),
    assist() { return press(target, 'help'); },
    async demo() { await ctx.sleep(ctx.say({ en: problem.target }) + T.demoGap); await ctx.hand.tap(target); await press(target, 'show'); ctx.hand.hide(); await done; },
    destroy() { field.removeEventListener('pointerdown', onDown); },
  };
}
