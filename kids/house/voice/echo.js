// 따라 말하기(83번 9절). 부모가 켰을 때만. 마이크를 누르고 말하면(3초까지, 다시 누르면 그만) 원래 소리 → 내 소리. 녹음은 들려준 뒤 버린다.
// 점수도 맞고 틀림도 없고, 말소리를 알아듣는 일도 하지 않는다.
import * as F from '../play/frame.js?v=75';
import * as S from '../store.js?v=75';
import * as Mic from './mic.js?v=75';
import { UI } from './ui.js?v=75';
const { J, V, mk } = F, MAX = 3000;
export const MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="3" width="7" height="12" rx="3.5" fill="currentColor"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M8.5 21h7" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
// 마이크 단추. 꺼져 있거나 마이크를 못 쓰면 null
export async function button(x, y) { if (!S.get().echo || !(await Mic.usable())) return null; const e = mk('button', 'micb pop', x, y, MIC); e._x = x; e._y = y; e.setAttribute('aria-label', '따라 말하기'); return e; }
// 누른 뒤: 듣는다. 돌려주는 것은 이 자리에서만 쓰는 소리(없으면 null)
export async function hear(e, t) {
  V.stop(); F.stopNudge(); const r = await Mic.record(MAX); F.chk(t); if (!r) { e.remove(); return null; }
  e.classList.add('on'); J.setSprite('sit1', .14); const h = (ev) => { ev.stopPropagation(); r.stop(); }; e.addEventListener('pointerdown', h); const b = await r.done; e.removeEventListener('pointerdown', h); e.classList.remove('on'); F.chk(t); J.setSprite('sit0', .16); return b ? Mic.tidy(b) : null;
}
// 원래 소리 → 내 소리. 그 사이 아이가 다른 것을 누르면 그만둔다
export async function back(spec, clip) { const p = V.say(spec), m = V.mark(); await p; if (!clip || V.mark() !== m) return; J.setSprite('laugh', .1); await V.playBuf(clip); J.setSprite('sit0', .16); }
// 내가 들려주기(옛이야기 넷째 겹)의 녹음 칸
export async function taleRec(t, Q) {
  const e = await button(1032, 640); F.chk(t); if (!e) { await J.wait(1, t); return null; } const nx = mk('button', 'nextw ready', 1160, 640, F.ICON.play); nx.setAttribute('aria-label', '다음'); let c = null; F.expect(nx); F.glow(e, true); F.guide(UI.echoTap); F.say(UI.echoTap);
  for (;;) { const L = [e, nx].filter((x) => x.isConnected), g = await F.tapIdle(L, t, 6, () => { if (!c) F.say(UI.echoTap); }); if (g === nx) break; F.glow(e, false); c = await hear(e, t); if (c) break; }
  e.remove(); nx.remove(); F.guide(''); return c && { play: async (k) => { await V.playBuf(c); F.chk(k); } };
}
