// 13 소리 듣고 고르기 — 소리가 나고, 맞는 것을 누른다. 조림이 귀를 누르면 다시 들린다. (넷째 묶음 「조림이, 해 봐!」의 듣고 고르기 · 「글자 만들기」의 그림 고르기)
// 판: { opts: [얼굴…], ans, say, names: [말…], top: 얼굴(위에 크게 보일 것), body: [[u, v]…](조림이 몸을 누르는 판), done, back(「다시 듣기」 말) }
import { J, F, card, mk, glow, wobble, guide, gone, rowX, pop, sfx, UI } from './kit.js?v=1';
export async function run(c, r) {
  const { t } = c, n = r.opts.length; let C, top = null; await J.place(r.top ? 180 : 640, r.body ? 676 : r.top ? 640 : 666, t);
  if (r.body) { await J.front(t); C = r.body.map(([u, v], i) => { const [x, y] = J.point(u, v), e = mk('button', 'bodyhit', x, y); e._x = x; e._y = y; e._f = r.opts[i]; return e; }); }
  else { const w = n > 3 ? 180 : 200, y = r.top ? 470 : 246; C = r.opts.map((f, i) => card(f, rowX(n, w + 34, r.top ? 700 : 640)[i], y, { w: r.top ? Math.min(w, 178) : w })); if (r.top) { top = card(r.top, 700, 246, { w: 196, tag: 'div', cls: 'made' }); } }
  const ear = card('spk', r.top ? 180 : 320, r.top ? 300 : 520, { w: 124, cls: 'ear' }); ear.setAttribute('aria-label', '다시 듣기'); await c.ask(); pop(ear); const right = C[r.ans];
  for (;;) {
    const e = await c.pick([...C, ear], right); if (e === ear) { c.again(); pop(ear); J.dog.s = .06; continue; } const k = C.indexOf(e);
    if (e === right) { glow(e, true); if (!r.body) e.classList.add('alive'); else { J.sparks(e._x, e._y); J.setSprite('laugh', .1); } const s = r.done || (r.names && r.names[k]); if (s) { guide(F.V.plain(s)); await c.talk(s, .5); } else await J.wait(.5, t); break; }
    wobble(e); const nm = r.names && r.names[k]; if (nm) { guide(UI.thatIs(F.V.plain(nm))); await c.talk(nm, .5); } await c.wrong({ say: r.why, html: nm && !r.why ? UI.thatIs(F.V.plain(nm)) : null }); if (!r.body) e.classList.add('dim'); c.again(); pop(ear);
  }
  await c.right(); gone(C, top, ear); void sfx;
}
export const lines = (r) => [r.say, r.why, r.done, ...(r.names || [])];
