// 조작 부품: 듣고 누르기. 소리를 듣고 두 글자 가운데 하나를 누른다.
// 다른 글자를 눌러도 아무 표시가 없다. 맞는 글자가 한 번 밝아지고 소리를 다시 들려준다(도움 한 단계로 센다).
import { listenTap, meetDone } from '../rules.js';

// 만나는 걸음(50번 K-1 mode: meet): 글자 카드를 누르면 소리가 나고 가운데 입 모양 그림이 그 소리로 움직인다. 글자마다 세 번 눌러 보면 끝(틀릴 길이 없다)
function meet(ctx, problem) {
  const { field, T } = ctx, taps = problem.taps || 3, count = {}; let over = false, finish;
  const done = new Promise((res) => { finish = res; });
  field.className = 'kl-field kl-listen kl-meet'; field.replaceChildren();
  const mouth = document.createElement('div'); mouth.className = 'kl-mouth'; mouth.dataset.v = problem.letters[0];
  const cards = problem.letters.map((ch, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'kl-card'; b.dataset.ch = ch; b.setAttribute('aria-label', '글자 ' + ch);
    const s = document.createElement('span'); s.textContent = ch; const dots = document.createElement('i'); dots.className = 'kl-dots'; for (let k = 0; k < taps; k++) dots.append(document.createElement('b'));
    b.append(s, dots); b.style.animationDelay = (i * T.appear) + 'ms'; return b;
  });
  field.append(cards[0], mouth, ...cards.slice(1));
  async function press(el, by) {
    if (over) return; const ch = el.dataset.ch; count[ch] = (count[ch] || 0) + 1; if (by === 'child') ctx.progress();
    const k = Math.min(taps, count[ch]); el.querySelectorAll('.kl-dots b').forEach((d, i) => d.classList.toggle('on', i < k));
    mouth.dataset.v = ch; mouth.classList.remove('kl-say'); void mouth.offsetWidth; mouth.classList.add('kl-say');
    el.classList.remove('kl-hop'); void el.offsetWidth; el.classList.add('kl-hop'); const w = ctx.say(problem.sounds[ch]);
    if (!meetDone(problem, count)) return;
    over = true; ctx.busy(true); await ctx.sleep(w + T.afterAll);
    for (const c of cards) { ctx.keep(c, 'letter'); await ctx.sleep(T.carry); } await ctx.sleep(T.settle); finish();
  }
  const onDown = (e) => { const b = e.target.closest('.kl-card'); if (b && field.contains(b)) { e.preventDefault(); press(b, 'child'); } };
  field.addEventListener('pointerdown', onDown);
  const next = () => (over ? null : cards.find((c) => (count[c.dataset.ch] || 0) < taps) || null);
  return {
    done, intro: () => ctx.lines.meet || ctx.lines.intro || '', replay: () => ctx.lines.meet || ctx.lines.intro || '',
    hint(on) { cards.forEach((c) => c.classList.toggle('kl-bright', !!on && !over && (count[c.dataset.ch] || 0) < taps)); },
    next, assist() { const c = next(); if (c) return press(c, 'help'); },
    async demo() { for (let r = 0; r < taps; r++) for (const c of cards) { await ctx.hand.tap(c); await press(c, 'show'); await ctx.sleep(T.demoGap); } ctx.hand.hide(); await done; },
    destroy() { field.removeEventListener('pointerdown', onDown); },
  };
}

export function mount(ctx, problem) {
  if (problem.mode === 'meet') return meet(ctx, problem);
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
