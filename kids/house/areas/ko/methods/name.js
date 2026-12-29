// 내 이름 딱지 n1~n4. 아이의 이름은 읽기만 한다. 이름을 안 넣은 집은 「조림이」 딱지로 돌고, 이때 견줄 것은 늘 그림 딱지다
import { F, J, kit, say, rest, kcard, tap, again, sfx, glow, leave, childName, nameTag, callName } from '../ko.js';
import { round } from './two.js'; import { ring } from './draw.js';
const PICS = [['card.bread', 'w.food.1.1', '빵'], ['card.ball', 'w.play.1.1', '공'], ['card.star', 'w.nature.1.3', '별']];
export const mine = (edge) => { const n = childName() || '조림이'; return { html: nameTag(n, edge), name: (t) => callName(t), mine: true }; };
export const other = (i) => (childName() && i % 2 === 0 ? { html: nameTag('조림이'), name: 'name.fallback' } : pict(i)); export const pict = (i) => { const [f, name, word] = PICS[i % 3]; return { f, name, word }; };
export const askName = async (t) => { await say('name.call'); F.chk(t); await callName(t); };
const R = (m, mode, b, edge = true, o = {}) => ({ m, mode, a: mine(edge), b, q: askName, big: 330, ...o });
export async function name(t, step, c, dots) {
  const go = async (L) => { for (const [i, r] of L.entries()) { c.tries += await round(t, r, c); dots(i + 1, L.length); } };
  if (step === 'n1') {
    await J.place(...kit.DOG.left, t); const x = 796, y = 300, plate = kcard('plate', x, y, { tag: 'div', w: 520, h: 300, cls: 'bare deco', html: '<svg viewBox="0 0 520 300" width="100%"><path d="M120 60 L260 8 L400 60" fill="none" stroke="#94592c" stroke-width="9" stroke-linecap="round"/><circle cx="260" cy="8" r="9" fill="#94592c"/><rect x="24" y="58" width="472" height="226" rx="30" fill="#d99a58" stroke="#94592c" stroke-width="9"/></svg>' }), e = kcard('name', x, y + 22, { w: 400, h: 200, cls: 'bare deco', html: nameTag(childName() || '조림이', true) });
    dots(0, 4); await say('name.call'); F.chk(t);
    for (let i = 0; i < 3; i++) { await callName(t, e); F.chk(t); await rest(t); if (!i) await F.showTap(e._x, e._y, t); else { glow(e, true); await tap([e], t, () => { callName(t, e); F.nudge(e._x, e._y); }, e); glow(e, false); } sfx('spark'); again(e, 'kjump'); await Promise.all([callName(t, e), J.good(t)]); dots(i + 1, 4); await rest(t); }
    // 이불 밑에 숨는다(끝만 보인다)
    const b = kcard('prop.blanket', x + 600, y + 330, { tag: 'div', w: 600, cls: 'bare deco' }); b.style.zIndex = 800; leave(plate); e.style.zIndex = 790; e.style.pointerEvents = 'none'; await J.tween(.8, (p) => { kit.move(b, x + 600 * (1 - p), y + 330 - 240 * p); kit.move(e, x, y + 22 + 128 * p); }, t); await J.wait(.4, t); await say('name.call'); F.chk(t);
    const h = F.mk('button', 'hot', x, y + 190, ''); h.style.width = F.pc(570); h.style.height = F.pc(250); h._x = x; h._y = y + 190; h.setAttribute('aria-label', '이불'); glow(h, true); await tap([h], t, () => { say('name.call'); F.nudge(h._x, h._y); }, h); h.remove(); sfx('boing');
    await J.tween(.5, (p) => { kit.move(b, x, y + 90 + 420 * p); b.style.opacity = 1 - p; }, t); kit.move(e, x, y); await Promise.all([callName(t, e), J.good(t, true)]); dots(4, 4); await rest(t); leave(e, b); return;
  }
  if (step === 'n2') return go([R('fetch', 'demo', pict(0)), R('fetch', 'together', pict(1)), R('fetch', 'alone', pict(2)), R('fetch', 'alone', pict(0)), R('hide', 'alone', pict(1)), R('hide', 'alone', pict(2))]);
  if (step === 'n3') return go([R('listen', 'demo', other(0)), R('listen', 'together', other(2)), R('listen', 'alone', other(4), false), R('listen', 'alone', other(6), false), R('hide', 'alone', other(8), false), R('hide', 'alone', other(10), false)]);
  const around = { still: true, after: async (e) => { kit.move(e, 792, 409); e.style.zIndex = 700; const cv = e.querySelector('.cv'); if (cv) cv.style.opacity = 0; [...F.ui.querySelectorAll('.kc')].forEach((o) => { if (o !== e) o.style.opacity = 0; }); await ring(t, e, () => callName(t)); await callName(t, e); } };
  return go([R('hide', 'demo', other(0), false, around), R('hide', 'together', other(2), false, around), R('hide', 'alone', other(4), false, around)]);
}
