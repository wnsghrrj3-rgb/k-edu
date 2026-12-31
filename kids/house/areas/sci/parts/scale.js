// 양팔저울과 시소. 두 가지를 다 올릴 때까지는 반듯하고, 다 올리면 무거운 쪽이 내려간다
//   const S = scale(x, y, { seesaw, k })   S.spot(i) 접시 i(0 왼쪽 · 1 오른쪽) 위의 자리      S.put(것, i)      await S.tilt(t, 내려갈 쪽)      S.els()
import { F, J, mk, sfx, move } from '../sci.js';
import { box, note, rest } from './tub.js';
export const ANIMAL = ['elephant', 'mouse', 'cow', 'bird'];
// 저울 앞에서는 크기도 보인다: 쇠구슬은 작고 풍선은 크다
const BIG = { mouse: .62, bird: .7, berry: .6, ironball: .66, elephant: 1.16, cow: 1.04, balloon: 1.16, cotton: 1.16, watermelon: 1.14, feather: .86 };
export const sized = (e) => { const p = e.querySelector('.wpic'), k = BIG[e._k]; if (p && k) { p.style.scale = k; p.style.transformOrigin = '50% 88%'; } return e; };
export function scale(x, y, o = {}) {
  const k = o.k || 1, A = 246 * k, HANG = o.seesaw ? 0 : 196 * k, D = 50 * k, see = !!o.seesaw, item = o.item || 176 * k, py = y + HANG;      // y 저울대의 높이
  const stand = see ? box('<svg viewBox="0 0 640 150" preserveAspectRatio="none"><ellipse cx="320" cy="128" rx="318" ry="20" fill="#a5dc83"/><path d="M320 6 L382 126 H258z" fill="#ef8a5a" stroke="#a9502a" stroke-width="6" stroke-linejoin="round"/><circle cx="320" cy="60" r="10" fill="#ffd34d" stroke="#a9502a" stroke-width="4"/></svg>', x, y + 66 * k, 640 * k, 150 * k) : box('<svg viewBox="0 0 260 330" preserveAspectRatio="none"><path d="M130 14 V300" stroke="#8a6a4a" stroke-width="20" stroke-linecap="round"/><path d="M122 30 V290" stroke="#c79a68" stroke-width="5" stroke-linecap="round"/><path d="M30 322 Q34 290 90 288 H170 Q226 290 230 322z" fill="#a9814f" stroke="#6b4a2a" stroke-width="5" stroke-linejoin="round"/></svg>', x, y + 152 * k, 260 * k, 330 * k);
  const beam = box(see ? '<svg viewBox="0 0 640 40" preserveAspectRatio="none"><rect x="4" y="6" width="632" height="26" rx="12" fill="#5fb0e8" stroke="#2f6f9f" stroke-width="5"/><path d="M96 -26 V8 M544 -26 V8" stroke="#2f6f9f" stroke-width="8" stroke-linecap="round"/></svg>' : '<svg viewBox="0 0 540 40" preserveAspectRatio="none"><rect x="6" y="10" width="528" height="20" rx="10" fill="#c98d4e" stroke="#8a5a34" stroke-width="5"/><circle cx="270" cy="20" r="17" fill="#ffd34d" stroke="#a97c12" stroke-width="5"/><circle cx="24" cy="20" r="6" fill="#ffd34d"/><circle cx="516" cy="20" r="6" fill="#ffd34d"/></svg>', x, y, (see ? 640 : 540) * k, 40 * k, 'beam');
  const pan = see ? [] : [-1, 1].map((d) => box('<svg viewBox="0 0 220 230" preserveAspectRatio="none"><path d="M110 4 L16 196 M110 4 L204 196" stroke="#8a6a4a" stroke-width="5" stroke-linecap="round"/><path d="M4 194 H216 Q208 226 110 226 Q12 226 4 194z" fill="#8fc3e4" stroke="#3f7298" stroke-width="5" stroke-linejoin="round"/></svg>', x + d * A, y + 113 * k, 220 * k, 230 * k, 'pan'));
  stand.style.zIndex = 765; beam.style.zIndex = 768; pan.forEach((e) => { e.style.zIndex = 772; }); const on = [null, null], spot = (i) => [x + (i ? A : -A), py - (see ? 18 * k : 4 * k) - item / 2];
  return { spot, item, els: () => [stand, beam, ...pan],
    put(e, i) { on[i] = e; e.style.zIndex = 800; e.classList.add('onpan'); move(e, ...spot(i)); sfx('tak'); },
    // side 가 내려간다. 올린 것과 접시가 같이 움직인다
    async tilt(t, side) { await J.wait(.3, t); const s = side ? 1 : -1, all = [...on, ...pan].filter(Boolean); all.forEach((e) => e.classList.add('tilting')); beam.classList.add('tilting'); beam.style.transform = `translate(-50%,-50%) rotate(${Math.asin(D / A) * s}rad)`; [0, 1].forEach((i) => { const d = (i ? 1 : -1) * s * D; if (on[i]) move(on[i], on[i]._x, on[i]._y + d); if (pan[i]) move(pan[i], pan[i]._x, pan[i]._y + d); }); await J.wait(.55, t); sfx('thud'); await J.wait(.55, t); all.forEach((e) => e.classList.remove('tilting')); const r = rest(on, () => on.map((e) => e.getBoundingClientRect().bottom)); note({ t: 'scale', L: on[0]._k, R: on[1]._k, down: on[r[0] > r[1] ? 0 : 1]._k }); } };
}
const CSS = `.beam{transition:transform 1s cubic-bezier(.35,1.45,.55,1)!important}.tilting{transition:top 1s cubic-bezier(.35,1.45,.55,1),transform 1s cubic-bezier(.35,1.45,.55,1)!important}.sc.onpan{background:none;box-shadow:none}`;
{ const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); }
