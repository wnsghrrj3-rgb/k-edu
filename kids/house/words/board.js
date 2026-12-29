// 「누르면 이름」 부품 — 그림 한 장 + 자리 목록(낱말과 네모). 그림판과 옛이야기의 눌러 보기가 같이 쓴다. 틀림도 물음도 없다.
//   put(자리들, { en: () => 영어인가, before: () => 읽던 말이 끝나기를 기다릴 약속, onTap(el) }) → { els, stop }
import * as F from '../play/frame.js?v=75';
import * as K from '../course/course.js?v=75';
import { face } from '../play/methods/kit.js?v=75';
const { mk, V, sfx } = F;
let BY = null; export const word = (n) => { if (!BY) { BY = {}; [...K.WD.list, ...K.ONLY].forEach((w) => { BY[w.id] = w; if (!BY[w.ko]) BY[w.ko] = w; }); } return BY[n]; };
export const spoken = (W, en) => (en ? 'en1:' + W.en : W.ko);
export function put(spots, { en = () => false, before = null, after = null, onTap = () => {}, dots = 5, only = false } = {}) {
  let tag = null, off = 0, n = 0, live = true; const els = spots.map(([name, x, y, w, h = w, bg]) => {
    const W = typeof name === 'string' ? word(name) : name, e = mk('button', 'bspot' + (bg ? ' inbg' : ''), x, y, (bg ? '' : `<span class="ba">${face(W.f)}</span>`) + '<i class="bdot"></i>'); e.style.width = F.pc(w); e.style.height = F.pc(h); e.style.setProperty('--w', F.pc(Math.min(w, h) * 1.2)); e._x = x; e._y = y; e._h = h; e._W = W; e.dataset.w = W.id || W.ko; e.dataset.tap = '1'; e.setAttribute('aria-label', W.ko);
    e.addEventListener('pointerdown', async (ev) => { if (ev) ev.stopPropagation(); if (!live) return; V.tapped(); const my = ++n; if (onTap(e) === false) return; e.classList.remove('grow'); void e.offsetWidth; e.classList.add('grow'); sfx('pop'); if (before) { await before(); if (my !== n || !live) return; } show(e); const p = F.say(spoken(W, en())); if (after) p.then(after); });
    return e;
  });
  // 작은 글자 딱지는 2초
  function show(e) { if (tag) tag.remove(); clearTimeout(off); const y = e._y - e._h / 2 - 34, my = (tag = mk('div', 'btag' + (en() ? ' en' : ''), Math.min(1140, Math.max(140, e._x)), y < 130 ? e._y + e._h / 2 + 30 : y, en() ? e._W.en : e._W.ko)); off = setTimeout(() => my.remove(), 2000 / F.J.speed); }
  setTimeout(() => els.forEach((e) => { const d = e.querySelector('.bdot'); if (d) d.remove(); }), dots * 1000 / F.J.speed); void only;
  return { els, stop() { live = false; clearTimeout(off); if (tag) tag.remove(); } };
}
