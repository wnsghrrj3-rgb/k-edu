// 물이 든 통(욕조). 여러 방법이 같이 쓴다: 넣으면 퐁당 — 뜨는 것은 물 위에서 동동, 가라앉는 것은 1초쯤에 걸쳐 바닥으로
//   const T = tub(x, y, w, h, { btn })   T.e 통(끌어다 놓는 곳)      await T.dunk(t, 것, slot, of)   놓을 자리(왼쪽부터 slot 번째 / of 개)      T.els()
import { F, J, mk, sfx, move } from '../sci.js';
export const FLOATS = ['leaf', 'rubberduck', 'ball', 'block', 'paperboat', 'apple'];
export const box = (html, x, y, w, h = w, cls = '') => { const e = mk('div', 'thing sbox ' + cls, x, y, html); e.style.width = F.pc(w); e.style.height = F.pc(h); e._x = x; e._y = y; return e; }, fade = (e) => { e.classList.add('inn'); return e; };
// 확인이 읽는 기록: 무엇이 어디로 갔는지(그려진 자리에서 잰다)
const note = (o) => { (window.__sci3 = window.__sci3 || []).push(o); }, mid = (e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; };
// 빨리 감는 확인에서는 움직임이 끝나기 전에 재게 되므로, 재는 동안만 움직임을 멈추어 멎을 자리를 잰다
export const rest = (L, f) => { const was = L.map((e) => e.style.cssText); L.forEach((e) => { e.style.setProperty('transition', 'none', 'important'); e.style.setProperty('animation', 'none', 'important'); }); const v = f(); L.forEach((e, i) => { e.style.cssText = was[i]; }); return v; };
export function tub(x, y, w, h, o = {}) {
  const V = `viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" overflow="visible"`, top = 62, wave = (d) => { let s = `M10 ${top + d}`; for (let i = 0; i < w - 20; i += 40) s += ` q10 -7 20 0 t20 0`; return s; };
  const back = box(`<svg ${V}><path d="M10 26 V${h - 46} Q10 ${h - 8} 48 ${h - 8} H${w - 48} Q${w - 10} ${h - 8} ${w - 10} ${h - 46} V26z" fill="#f3fbff"/><path d="M12 ${top} V${h - 46} Q12 ${h - 10} 48 ${h - 10} H${w - 48} Q${w - 12} ${h - 10} ${w - 12} ${h - 46} V${top}z" fill="#b5e3f8"/></svg>`, x, y, w, h, 'tubb'), e = mk(o.btn ? 'button' : 'div', 'fc thing tube', x, y, `<svg ${V}><defs><clipPath id="tbc"><path d="M10 26 V${h - 46} Q10 ${h - 8} 48 ${h - 8} H${w - 48} Q${w - 10} ${h - 8} ${w - 10} ${h - 46} V26z"/></clipPath></defs><g clip-path="url(#tbc)"><path class="twv" d="${wave(0)} V${h} H0z" fill="#7fcdf0" fill-opacity=".2"/><path class="twv b" d="${wave(3)}" fill="none" stroke="#fff" stroke-width="5" stroke-opacity=".9"/></g><path d="M10 26 V${h - 46} Q10 ${h - 8} 48 ${h - 8} H${w - 48} Q${w - 10} ${h - 8} ${w - 10} ${h - 46} V26" fill="none" stroke="#7aa6c4" stroke-width="7" stroke-linecap="round"/><rect x="-6" y="10" width="${w + 12}" height="20" rx="10" fill="#fff" stroke="#7aa6c4" stroke-width="4"/><path d="M34 ${h * .45} V${h - 60}" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/></svg>`);
  e.style.width = F.pc(w); e.style.height = F.pc(h); e._x = x; e._y = y; e.dataset.f = 'tub'; e.setAttribute('aria-label', '물'); if (!o.btn) e.style.pointerEvents = 'none'; back.style.zIndex = 770; e.style.zIndex = 818; const line = y - h / 2 + top, bed = y + h / 2 - 12;
  const T = { e, back, line, bed, els: () => [e, back], slot: (i, n) => x + (i - (n - 1) / 2) * ((w - 90) / Math.max(n, 1)),
    // k 것의 이름, s 물속에서의 크기
    async dunk(t, it, k, i = 0, n = 1, s = 120) {
      const up = FLOATS.includes(k), X = T.slot(i, n), W = it.offsetWidth / F.stage.offsetWidth * 1280 || s, sc = Math.min(1, s / W), half = s * .36, top0 = y - h / 2 - s * .5; it.classList.add('inwater'); it.style.zIndex = 812; it.style.transform = `translate(-50%,-50%) scale(${sc})`; move(it, X, top0); await J.wait(.5, t);
      it.classList.add('fallin'); move(it, X, line + (up ? 34 : 26)); await J.wait(.22, t); sfx('splash'); ring(X, line); e.classList.remove('slosh'); void e.offsetWidth; e.classList.add('slosh'); it.classList.remove('fallin');
      if (up) { move(it, X, line - half * .34); await J.wait(.45, t); it.classList.add('bob'); await J.wait(.6, t); } else { it.classList.add('sinking'); await J.wait(.06, t); move(it, X, bed - half - (it.querySelector('.aword') ? s * .1 : 0)); for (let q = 0; q < 3; q++) { bub(X + (q - 1) * 14, bed - half - 30 - q * 10); await J.wait(.36, t); } it.classList.remove('sinking'); sfx('tak'); }
      note({ t: 'water', k, up: rest([it], () => mid(it) < mid(e)), want: up }); return up;
    } };
  const ring = (X, Y) => { for (let q = 0; q < 6; q++) { const d = box('', X, Y - 6, 13, 16, 'drp'); d.style.setProperty('--dx', (q - 2.5) * 1.5 + 'cqw'); d.style.setProperty('--dy', -(3.4 + (q % 3) * 1.5) + 'cqw'); setTimeout(() => d.remove(), 620 / J.speed); } }, bub = (X, Y) => { const d = box('', X, Y, 12, 12, 'bbl'); setTimeout(() => d.remove(), 900 / J.speed); };
  return T;
}
const CSS = `.tube{background:none!important;box-shadow:none!important}.tube>svg,.tubb>svg{width:100%!important;height:100%;display:block;overflow:visible}.tube.glow{animation:none!important}.tube.glow rect{fill:#ffe07a;stroke:#ffb01f}.twv{animation:twv 3s ease-in-out infinite}.twv.b{animation-delay:-.4s}@keyframes twv{50%{transform:translateY(3px)}}.slosh .twv{animation:slosh .7s ease-out 1}@keyframes slosh{25%{transform:translateY(-8px)}55%{transform:translateY(6px)}}
.sc.inwater{background:none!important;box-shadow:none!important}.inwater{pointer-events:none}.fallin{transition:top .22s ease-in,left .2s,transform .3s!important}.sinking{transition:top 1.05s cubic-bezier(.35,0,.6,1),left .3s!important}.bob{animation:bobw 1.7s ease-in-out infinite!important}@keyframes bobw{0%,100%{translate:0 0;rotate:-3deg}50%{translate:0 .75cqw;rotate:3deg}}
.drp{border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:#8fd3f4;z-index:830!important;animation:drp .6s ease-out both}@keyframes drp{60%{opacity:1}to{translate:var(--dx) var(--dy);opacity:0;scale:.6}}.bbl{border-radius:50%;border:.22cqw solid #fff;background:rgba(255,255,255,.35);z-index:816!important;animation:bbl .85s ease-in both}@keyframes bbl{to{translate:.3cqw -7cqw;opacity:0}}
@media (prefers-reduced-motion:reduce){.bob,.twv{animation:none!important}}`;
{ const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); }
export { note };
