// 조작 부품: 듣고 고르기(50번 K-2). 소리를 듣고 카드(둘 또는 셋) 가운데 하나를 누른다. 소리는 문제가 뜰 때 한 번, 다시 듣기로 언제든.
// 틀리면 누른 카드가 제 소리를 낸다(「그건 『어』야」가 아니라 그냥 「어」) → 잠깐 뒤 문제의 소리를 다시. 맞는 카드는 두 번째 틀렸을 때 밝아진다. 헛누름.
// show: 'picture'(K08 첫소리): 위에 그림이 뜨고 낱말을 읽어 준다. 카드는 글자 둘.
// 판정은 rules.js 의 listenPick 하나.
import { listenPick } from '../rules.js';

export function mount(ctx, problem) {
  const { field, T } = ctx; let over = false, wrong = 0, wseq = 0, finish;      // 틀린 뒤 소리를 내는 동안에도 누름은 그대로 받는다
  const done = new Promise((res) => { finish = res; });
  field.className = 'kl-field kl-listen kl-pick' + (problem.choices.length > 2 ? ' kl-three' : '') + (problem.show === 'picture' && !problem.en ? ' kl-withpic' : '') + (problem.en ? ' kl-enpick' : ''); field.replaceChildren();
  let pic = null;
  if (problem.show === 'picture' && problem.art && !problem.en) { pic = document.createElement('div'); pic.className = 'kl-wordpic'; const im = new Image(); im.src = ctx.art(problem.art); im.alt = ''; im.draggable = false; pic.append(im); field.append(pic); }
  const row = document.createElement('div'); row.className = 'kl-row'; field.append(row);
  const cards = problem.choices.map((ch, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'kl-card' + (problem.en ? ' kl-encard' : ''); b.dataset.ch = ch; b.setAttribute('aria-label', problem.en ? '그림' : '글자 ' + ch);
    if (problem.en) { const im = new Image(); im.src = ctx.art(ch); im.alt = ''; im.draggable = false; b.append(im); } else { const s = document.createElement('span'); s.textContent = ch; b.append(s); }
    b.style.animationDelay = (i * T.appear) + 'ms'; row.append(b); return b;      // 영어(E-2): 낱말 그림 카드 · 글자 없음
  });
  const target = cards.find((c) => c.dataset.ch === problem.target);
  const ask = () => (problem.en ? problem.sound : problem.show === 'picture' ? problem.word : problem.sound);      // 그림 낱말이면 낱말을 읽는다(「아기」)
  async function press(el, by) {
    if (over) return;
    if (!listenPick(problem, el.dataset.ch).ok) {
      el.classList.remove('kl-wiggle'); void el.offsetWidth; el.classList.add('kl-wiggle');
      if (by === 'child') { ctx.slip('other'); wrong++; }
      if (wrong >= 2) target.classList.add('kl-bright');
      const my = ++wseq; const own = (problem.sounds || {})[el.dataset.ch] || ''; await ctx.sleep(ctx.say(own || el.dataset.ch) + 500); if (over || my !== wseq) return;      // 누른 카드가 제 소리를 낸다
      ctx.say(ask()); return;
    }
    over = true; if (by === 'child') ctx.progress(); ctx.busy(true);
    target.classList.add('kl-counted', problem.en ? 'kl-do-' + problem.target : 'kl-hop'); ctx.fx(problem.en ? 'right' : 'tap'); if (pic) pic.classList.add('kl-hop');      // 영어: 맞으면 그 그림이 낱말의 일을 해 보인다
    cards.forEach((c) => { if (c !== target) c.classList.add('kl-away'); });
    await ctx.sleep(ctx.say(problem.sound) + T.afterAll);
    if (!problem.en) { ctx.keep(target, 'letter'); await ctx.sleep(T.carry + T.settle); } else await ctx.sleep(500); finish();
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
