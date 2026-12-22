// 4 물어 오기 — 가져올 것을 누르면 조림이가 달려가 물고 온다. (넷째 묶음 「글자 만들기」의 물어 오기)
// 판: { opts: [얼굴…], ans, say, names: [말…], show(위에 띄울 쪽지) }
import { J, F, card, move, mk, glow, wobble, guide, gone, sfx, pop, UI, face } from './kit.js?v=1';
export async function run(c, r) {
  const { t } = c, n = r.opts.length, xs = n === 2 ? [660, 960] : n === 3 ? [540, 790, 1040] : [470, 690, 910, 1130], w = r.w || (n === 4 ? 160 : 176); await J.want(['run0', 'run1', 'run2', 'run3', 'sniff'], t); await J.place(210, 632, t);
  const cards = r.opts.map((f, i) => card(f, xs[i], 566, { w })), want = card(r.show || 'spk', 210, 250, { w: r.show ? 190 : 124, cls: r.show ? '' : 'ear' }); want.setAttribute('aria-label', '다시 듣기'); await c.ask(); pop(want);
  for (;;) {
    const e = await c.pick([...cards, want], cards[r.ans]); if (e === want) { c.again(); pop(want); continue; }
    const k = cards.indexOf(e); sfx('pop'); await J.go(e._x - 150, 640, 'run', t); J.dog.flip = 1; if (r.names) c.say(r.names[k]);
    if (k === r.ans) { J.setSprite('side0', .12); move(e, e._x - 60, 540); e.style.zIndex = 850; await J.wait(.3, t); J.dog.flip = -1; move(e, 370, 540); await J.go(210, 636, 'walk', t); J.dog.flip = 1; await J.sitDown(t); glow(e, true); break; }
    J.setSprite('sniff', .14); wobble(e); if (r.names) guide(UI.thatIs(F.V.plain(r.names[k]))); await J.wait(.8, t); e.classList.add('dim'); await J.go(210, 636, 'walk', t); J.dog.flip = 1; await J.sitDown(t); await c.wrong({ say: r.why, html: r.why ? null : guideText(r, k) }); c.again();
  }
  if (r.done) { guide(F.V.plain(r.done)); await c.talk(r.done); } await c.right(true); gone(cards, want);
}
const guideText = (r, k) => (r.names ? UI.thatIs(F.V.plain(r.names[k])) : UI.again);
export const lines = (r) => [r.say, r.why, r.done, ...(r.names || [])];
void mk; void face;
