// 조작 부품: 영어 만나기(E001 · E002). 마당에 동물 둘. 누르면 낱말이 들리고(「dog」) 제 소리를 내며 뛴다. 둘 다 taps 번씩 누르면 끝.
// 틀릴 길이 없다(늘 깨끗). 누른 수는 동물 아래 점으로 보인다.
import { meetDone } from '../rules.js';
import { makeAnimal, put, speak, SPOTS } from './en_yard.js';

export function mount(ctx, problem) {
  const { field, T } = ctx, taps = problem.taps || 3, count = {}; let over = false, finish, until = 0;
  const done = new Promise((res) => { finish = res; });
  field.className = 'kl-field kl-yard kl-yardmeet'; field.replaceChildren();
  const spots = SPOTS[problem.words.length] || SPOTS[4];
  const list = problem.words.map((w, i) => {
    const b = makeAnimal(w); put(b, spots[i]); b.style.animationDelay = (i * T.appear) + 'ms';
    const d = document.createElement('i'); d.className = 'kl-dots'; for (let k = 0; k < taps; k++) d.append(document.createElement('b')); b.append(d); field.append(b); return b;
  });
  async function press(b, by) {
    if (over) return; const w = b.dataset.word; count[w] = (count[w] || 0) + 1; if (by === 'child') ctx.progress();
    const k = Math.min(taps, count[w]); b.querySelectorAll('.kl-dots b').forEach((d, i) => d.classList.toggle('on', i < k));
    const ms = speak(ctx, b); until = ms;
    if (!meetDone(problem, count)) return;
    over = true; ctx.busy(true); await ctx.sleep(until + T.afterAll);
    list.forEach((x) => { x.classList.remove('hop'); void x.offsetWidth; x.classList.add('hop'); }); await ctx.sleep(700); finish();
  }
  const onDown = (e) => { const b = e.target.closest('.kl-animal'); if (b && field.contains(b)) { e.preventDefault(); press(b, 'child'); } };
  field.addEventListener('pointerdown', onDown);
  field.addEventListener('keydown', (e) => { const b = e.target.closest('.kl-animal'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); press(b, 'child'); } });
  const next = () => (over ? null : list.find((c) => (count[c.dataset.word] || 0) < taps) || null);
  return {
    done, alwaysClean: true, intro: () => ctx.lines.intro || '', replay: () => ctx.lines.intro || '',
    hint(on) { list.forEach((c) => c.classList.toggle('kl-bright', !!on && !over && (count[c.dataset.word] || 0) < taps)); },
    next, assist() { const c = next(); if (c) return press(c, 'help'); },
    async demo() { for (let r = 0; r < taps; r++) for (const c of list) { await ctx.hand.tap(c); await press(c, 'show'); await ctx.sleep(until + T.demoGap); } ctx.hand.hide(); await done; },
    destroy() { field.removeEventListener('pointerdown', onDown); },
  };
}
