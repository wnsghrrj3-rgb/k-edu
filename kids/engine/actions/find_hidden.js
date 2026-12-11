// 조작 부품: 숨은 것 찾기(50번 M-12 · K09). 놀이터 판 속 놀이 기구 가운데 말한 소리의 글자 모양을 찾아 누른다.
// 위에 찾을 수만큼 빈 동그라미(K09 는 하나)가 있고 찾으면 찬다. 틀리면 누른 것이 까딱 · 헛누름 · 소리를 다시. 두 번째에는 찾을 것이 살짝 반짝.
// 판정은 rules.js 의 findHidden 하나.
import { findHidden } from '../rules.js';
import { playgroundUrl, HIDE_SPOTS } from '../../art/scenes.js';
import { hiddenUrl, HIDE_TONES } from '../../art/things.js';

export function mount(ctx, problem) {
  const { field, T } = ctx; let over = false, wrong = 0, wseq = 0, finish;      // 틀린 뒤 소리를 다시 들려주는 동안에도 누름은 그대로 받는다
  const done = new Promise((res) => { finish = res; });
  field.className = 'kl-field kl-hide'; field.replaceChildren();
  const board = document.createElement('div'); board.className = 'kl-board'; const bg = new Image(); bg.src = playgroundUrl(); bg.alt = ''; bg.draggable = false; board.append(bg);
  const dots = document.createElement('div'); dots.className = 'kl-found'; const dot = document.createElement('b'); dots.append(dot); board.append(dots);
  const shapes = problem.choices.map((ch, i) => {
    const [x, y] = HIDE_SPOTS[problem.spots[i]], b = document.createElement('button'); b.type = 'button'; b.className = 'kl-shape'; b.dataset.ch = ch; b.setAttribute('aria-label', '모양');
    const im = new Image(); im.src = hiddenUrl(ch, HIDE_TONES[problem.tones[i] % HIDE_TONES.length]); im.alt = ''; im.draggable = false; b.append(im);
    b.style.left = x + '%'; b.style.top = y + '%'; b.style.animationDelay = (i * T.appear) + 'ms'; board.append(b); return b;
  });
  field.append(board);
  const target = shapes.find((s) => s.dataset.ch === problem.target);
  async function press(el, by) {
    if (over) return;
    if (!findHidden(problem, el.dataset.ch, []).ok) {
      el.classList.remove('kl-wiggle'); void el.offsetWidth; el.classList.add('kl-wiggle');
      if (by === 'child') { ctx.slip('other'); wrong++; } if (wrong >= 2) target.classList.add('kl-bright');
      const my = ++wseq; await ctx.sleep(600); if (!over && my === wseq) ctx.say(problem.sound); return;
    }
    over = true; if (by === 'child') ctx.progress(); ctx.busy(true);
    target.classList.add('kl-counted', 'kl-hop'); dot.classList.add('on'); ctx.fx('right');
    shapes.forEach((s) => { if (s !== target) s.classList.add('kl-away'); });
    await ctx.sleep(ctx.say(problem.sound) + T.afterAll);
    // 찾은 글자는 카드가 되어 선반에 남는다
    const r = target.getBoundingClientRect(), f = field.getBoundingClientRect(), c = document.createElement('div'); c.className = 'kl-card kl-hidecard'; c.dataset.ch = problem.target;
    const sp = document.createElement('span'); sp.textContent = problem.target; c.append(sp);
    const h = r.height * 0.9, w = h * 0.75; Object.assign(c.style, { position: 'absolute', left: ((r.left + r.width / 2 - w / 2 - f.left) / f.width * 100) + '%', top: ((r.top - f.top) / f.height * 100) + '%', width: (w / f.width * 100) + '%', height: (h / f.height * 100) + '%' });
    field.append(c); target.style.visibility = 'hidden'; await ctx.sleep(260);
    ctx.keep(c, 'letter'); await ctx.sleep(T.carry + T.settle); finish();
  }
  const onDown = (e) => { const b = e.target.closest('.kl-shape'); if (b && field.contains(b)) { e.preventDefault(); press(b, 'child'); } };
  field.addEventListener('pointerdown', onDown);
  return {
    done,
    intro: () => ctx.lines.intro || '',
    ask: () => problem.sound, replay: () => problem.sound,
    hint(on) { target.classList.toggle('kl-bright', (!!on || wrong >= 2) && !over); },
    next: () => (over ? null : target),
    assist() { return press(target, 'help'); },
    async demo() { await ctx.sleep(ctx.say(problem.sound) + T.demoGap); await ctx.hand.tap(target); await press(target, 'show'); ctx.hand.hide(); await done; },
    destroy() { field.removeEventListener('pointerdown', onDown); },
  };
}
