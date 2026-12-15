// 조작 부품: 영어 듣고 찾기(E003 듣고 고르기 · E004 찾아 부르기 · E005 동물 친구 모으기).
//   낱말이 들리면(「cat」) 마당의 동물 가운데 그것을 누른다. 맞으면 뛰며 낱말을 한 번 더 말하고 제 소리를 낸다.
//   다른 동물을 누르면: 누른 동물이 제 낱말을 말하고(「duck」) → 잠깐 뒤 문제의 낱말을 다시. 두 번째에는 맞는 동물이 살짝 뛴다.
//   layout: roam — 동물들이 마당을 돌아다닌다. 맞게 누른 동물은 단짝 옆으로 와서 앉아 남는다(같은 걸음 동안). gather — 다 모으면 모두 함께 「Hello!」
import { enFind } from '../rules.js';
import { makeAnimal, put, pose, speak, roamer, SPOTS, SEAT, SOUND } from './en_yard.js';

const seats = new WeakMap();      // 무대마다: 지금 걸음에 단짝 옆에 앉은 동물들

export function mount(ctx, problem) {
  const { field, stage, T } = ctx, roam = problem.layout === 'roam'; let over = false, wrong = 0, talking = false, finish;
  const done = new Promise((res) => { finish = res; });
  field.className = 'kl-field kl-yard' + (roam ? ' kl-yardroam' : ''); field.replaceChildren();
  // 앉은 자리: 걸음(phase)이 바뀌면 다시 놀러 나간다
  let S = seats.get(stage); const key = problem.lesson + '|' + problem.phase;
  if (!S || S.key !== key || S.sat.includes(problem.target)) { if (S) S.box.remove(); const box = document.createElement('div'); box.className = 'kl-sat'; stage.append(box); S = { key, sat: [], box }; seats.set(stage, S); }
  const words = problem.choices.filter((w) => !S.sat.includes(w));
  const spots = SPOTS[words.length] || SPOTS[4];
  const list = words.map((w, i) => { const b = makeAnimal(w); put(b, spots[i]); b.style.animationDelay = (i * T.appear) + 'ms'; field.append(b); return b; });
  const target = list.find((b) => b.dataset.word === problem.target);
  const R = roam ? roamer(ctx, list) : null;

  async function press(b, by) {
    if (over || talking) return; const w = b.dataset.word;
    if (!enFind(problem, w).ok) {
      ctx.slip('other'); wrong++; talking = true; if (R) R.freeze(b);
      const ms = speak(ctx, b, { hop: false, own: false });      // 누른 동물이 제 낱말을 말한다
      await ctx.sleep(ms + 450); if (over) return;
      const ms2 = ctx.say({ en: problem.target }) || 600;      // 문제의 낱말을 다시
      if (wrong >= 2) { if (R) R.freeze(target); pose(ctx, target, 'hop', 640); }      // 두 번째: 맞는 동물이 살짝 뛴다
      await ctx.sleep(Math.min(ms2, 500)); talking = false; return;
    }
    over = true; if (by === 'child') ctx.progress(); ctx.busy(true); if (R) R.freezeAll(); target.classList.add('kl-counted'); ctx.fx('right');
    const ms = speak(ctx, target); await ctx.sleep(ms + 200);
    if (roam) {      // 단짝 옆으로 와서 앉는다
      const seat = SEAT(S.sat.length), r = target.getBoundingClientRect(), f = field.getBoundingClientRect();
      S.box.append(target); target.style.zIndex = ''; target.classList.toggle('flip', true); target.classList.add('walk', 'kl-seated'); target.style.transition = 'left 0.9s ease-in-out, top 0.9s ease-in-out';
      void target.offsetWidth; put(target, seat); S.sat.push(problem.target);
      await ctx.sleep(920); target.classList.remove('walk', 'flip'); target.classList.add('sit'); target.style.transition = '';
      void r; void f;
      if (problem.gather && S.sat.length >= problem.choices.length) {      // 다 모았다: 모두 함께 「Hello!」
        await ctx.sleep(300); [...S.box.children].forEach((x, i) => ctx.sleep(i * 90).then(() => pose(ctx, x, 'hop', 640)));
        if (ctx.emit) ctx.emit('cheer', {}); const h = ctx.say({ en: 'Hello!' }) || 800; await ctx.sleep(h + 500);
      }
    }
    await ctx.sleep(T.afterAll); finish();
  }
  const onDown = (e) => { const b = e.target.closest('.kl-animal'); if (b && field.contains(b)) { e.preventDefault(); press(b, 'child'); } };
  field.addEventListener('pointerdown', onDown);
  field.addEventListener('keydown', (e) => { const b = e.target.closest('.kl-animal'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); press(b, 'child'); } });
  return {
    done,
    intro: () => ctx.lines.intro || '',
    ask: () => ({ en: problem.target }), replay: () => ({ en: problem.target }),
    hint(on) { if (on && R && !over) R.freeze(target); target.classList.toggle('kl-bright', !!on && !over); },      // 도움이 나오면 맞는 동물이 그 자리에 선다
    next: () => (over ? null : target),
    assist() { talking = false; return press(target, 'help'); },
    async demo() { await ctx.sleep((ctx.say({ en: problem.target }) || 600) + T.demoGap); if (R) R.freeze(target); await ctx.hand.tap(target); await press(target, 'show'); ctx.hand.hide(); await done; },
    destroy() { field.removeEventListener('pointerdown', onDown); if (R) R.stop(); },
  };
}
export { SOUND };
