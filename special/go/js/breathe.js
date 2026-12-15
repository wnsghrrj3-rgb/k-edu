// 숨 쉬어요(설계 10장). 둥근 빛이 커지면 들이쉬고 작아지면 내쉰다(내쉬는 쪽이 조금 길게: 4초 · 6초). 1분. 글씨 켜면 「들이쉬어요」「내쉬어요」. 그림 파일도 없다.
import { h } from './ui.js';
import { store } from './store.js';

const IN = 4000, OUT = 6000, ROUNDS = 6;      // 10초 × 6 = 1분
const SPEED = +(new URLSearchParams(location.search).get('speed') || 1);
const CSS = `
.br { padding: 0 14px; background: radial-gradient(circle at 50% 42%, #EAF2F1 0, var(--bg) 70%); }
.br .top { flex: 0 0 auto; padding: 14px 2px 6px; }
.br .top h1 { margin: 0; font-size: 15px; font-weight: 800; color: var(--soft); }
.br .stage { flex: 1 1 auto; min-height: 0; display: grid; place-items: center; position: relative; }
.br .orb { width: min(72vw, 46vh); aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle at 40% 35%, #BFE3E0, #5BAEB0 60%, #2F7F86); box-shadow: 0 0 60px 10px rgba(91,174,176,0.35); transform: scale(0.45); will-change: transform; }
.br .word { position: absolute; left: 0; right: 0; bottom: 6%; text-align: center; font-size: clamp(26px, 7vw, 40px); font-weight: 800; color: var(--ink); }
.br .acts { flex: 0 0 auto; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding: 8px 0 12px; }
.br.done .orb { opacity: 0.5; }
@media (orientation: landscape) and (max-height: 560px) { .br .orb { width: min(60vh, 40vw); } .br .word { bottom: 2%; font-size: 24px; } }`;
let styled = false;
export function screen() {
  if (!styled) { document.head.append(h(`<style>${CSS}</style>`)); styled = true; }
  let el, raf = 0, t0 = 0, phase = '', done = false;
  function render() {
    el.className = 'screen br'; el.innerHTML = '';
    const txt = store.get().breathText !== false;
    el.append(h('<div class="top"><h1>숨 쉬어요</h1></div>'));
    el.append(h(`<div class="stage"><div class="orb" aria-hidden="true"></div><div class="word" ${txt ? '' : 'hidden'}></div></div>`));
    const a = h(`<div class="acts"><button class="btn ghost" data-text>${txt ? '글씨 끄기' : '글씨 켜기'}</button><button class="btn ghost" data-again>처음부터</button></div>`);
    a.querySelector('[data-text]').onclick = () => { store.set({ breathText: !txt }, true); render(); };
    a.querySelector('[data-again]').onclick = () => { t0 = performance.now(); done = false; el.classList.remove('done'); };
    el.append(a);
  }
  function loop(now) {
    const k = ((now - t0) * SPEED), cyc = IN + OUT, n = Math.floor(k / cyc), x = k % cyc;
    const orb = el.querySelector('.orb'), word = el.querySelector('.word');
    if (n >= ROUNDS) { if (!done) { done = true; el.classList.add('done'); phase = 'end'; if (word) word.textContent = '잘 쉬었어요'; if (orb) orb.style.transform = 'scale(0.6)'; } }
    else {
      const inhale = x < IN, p = inhale ? x / IN : 1 - (x - IN) / OUT, e = 0.5 - Math.cos(Math.PI * p) / 2;
      if (orb) orb.style.transform = `scale(${(0.45 + 0.55 * e).toFixed(3)})`;
      const ph = inhale ? 'in' : 'out'; if (ph !== phase) { phase = ph; if (word) word.textContent = inhale ? '들이쉬어요' : '내쉬어요'; }
    }
    raf = requestAnimationFrame(loop);
  }
  return {
    mount(e) { el = e; render(); t0 = performance.now(); raf = requestAnimationFrame(loop); },
    unmount() { cancelAnimationFrame(raf); },
    state: () => ({ phase, done, scale: +(el.querySelector('.orb')?.style.transform.match(/[\d.]+/)?.[0] || 0) }),
  };
}
