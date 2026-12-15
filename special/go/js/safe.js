// 안전(설계 8장): 세 장(멈춰 · 기다려 · 손 잡아요) — 큰 카드 + 짧고 또렷한 말소리. 연락 카드는 관문 5에서.
import { SAFE } from './data.js';
import { $, h, esc, cardEl } from './ui.js';
import { voice } from './voice.js';

const CSS = `
.sf { padding: 0 14px; }
.sf .top { flex: 0 0 auto; padding: 14px 2px 6px; }
.sf .top h1 { margin: 0; font-size: 15px; font-weight: 800; color: var(--soft); }
.sf .top p { margin: 4px 0 0; font-size: 14px; color: rgba(30,42,49,0.55); word-break: keep-all; }
.sf .three { flex: 1 1 auto; min-height: 0; display: grid; grid-template-rows: repeat(3, 1fr); gap: 10px; padding-bottom: 10px; }
.sf .three .card .w { --max: 64px; }
.sf .extra { flex: 0 0 auto; padding-bottom: 10px; display: grid; gap: 8px; }
@media (orientation: landscape) and (max-height: 560px) { .sf .three { grid-template-rows: 1fr; grid-template-columns: repeat(3, 1fr); } .sf .top p { display: none; } }`;
let styled = false;
export const safeCard = (s) => cardEl({ key: s.key, w: s.w, g: 'safe' }, `aria-label="${esc(s.w)}"`);
export function sayBig(s) {
  voice.say(s.say, 'guide');
  const z = $('#zoom'); z.innerHTML = ''; const big = safeCard(s); z.append(big); z.classList.add('on');
  big.onclick = (e) => { e.stopPropagation(); voice.mark(e.timeStamp); voice.say(s.say, 'guide'); };
  z.onclick = () => { z.classList.remove('on'); z.innerHTML = ''; };
}
export function screen(name) {
  if (!styled) { document.head.append(h(`<style>${CSS}</style>`)); styled = true; }
  let el;
  return {
    mount(e, arg) {
      el = e; el.classList.add('sf');
      el.append(h('<div class="top"><h1>안전</h1><p>길에 나서기 전에 세 장을 같이 눌러 보세요</p></div>'));
      const box = h('<div class="three"></div>');
      for (const s of SAFE) { const c = safeCard(s); c.onclick = (ev) => { voice.mark(ev.timeStamp); sayBig(s); }; box.append(c); }
      el.append(box);
      el.append(h('<div class="extra"></div>'));
      voice.preload('safe');
      const s = SAFE.find((x) => x.key === arg); if (s) sayBig(s);
    },
    unmount() { const z = $('#zoom'); z.classList.remove('on'); z.innerHTML = ''; },
    state: () => ({ zoom: $('#zoom').classList.contains('on'), big: $('#zoom .card')?.dataset.key || null }),
  };
}
