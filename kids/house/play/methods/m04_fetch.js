// 4 물어 오기 — 가져올 것을 누르면 조림이가 달려가 물고 온다. (넷째 묶음 「글자 만들기」의 물어 오기)
// 판: { opts: [얼굴…], ans, say, names: [말…], show(위에 띄울 쪽지) }
import { J, F, named, card, put, move, glow, wobble, guide, leave, sfx, pop, UI, lay, at, DOG, Z } from './kit.js?v=75';
export async function run(c, r) {
  const { t } = c, n = r.opts.length, P = lay(r.show ? 'hold' : [Z.side[0], Z.side[1], 300, 708], n, { w: r.w || (r.show ? 186 : 208), gap: n > 3 ? 24 : 48 }); await J.want(['run0', 'run1', 'run2', 'run3', 'sniff'], t); await J.place(...DOG.left, t);
  const cards = r.opts.map((f, i) => named(put(f, P[i]), r.names && r.names[i], r)), want = card(r.show || 'spk', ...at(r.show ? 'play' : 'cue'), { w: r.show ? 230 : 124, cls: r.show ? 'made' : 'ear' }); want.setAttribute('aria-label', '다시 듣기'); await c.ask(); pop(want);
  for (;;) {
    const e = await c.pick([...cards, want], cards[r.ans]); if (e === want) { c.again(); pop(want); continue; }
    const k = cards.indexOf(e); sfx('pop'); await J.go(e._x - 150, DOG.left[1], 'run', t); J.dog.flip = 1; if (r.names) guide(k === r.ans ? F.V.plain(r.names[k]) : UI.thatIs(F.V.plain(r.names[k]))); const said = r.names ? c.talk(r.names[k]) : null;
    if (k === r.ans) { J.setSprite('side0', .12); leave(cards.filter((x) => x !== e)); await J.wait(.2, t); const drop = bite(e); await J.go(...DOG.left, 'walk', t); drop(); move(e, P[0].w / 2 + Z.side[0], P[0].y); J.dog.flip = 1; await J.sitDown(t); glow(e, true); await said; break; }
    J.setSprite('sniff', .14); wobble(e); await said; await J.wait(.3, t); e.classList.add('dim'); await J.go(...DOG.left, 'walk', t); J.dog.flip = 1; await J.sitDown(t); await c.wrong({ say: r.why, html: r.why ? null : guideText(r, k) }); c.again();
  }
  if (r.done) { guide(F.V.plain(r.done)); await c.talk(r.done); } await c.right(true); leave(cards, want);
}
// 물고 오기: 카드가 작아져 입 앞을 따라온다. 돌려주는 것 = 내려놓기
function bite(e) { let on = true; e.classList.add('bite'); const f = () => { if (!on || !e.isConnected) return; const [x, y] = J.point(1.04, .5); e.style.left = F.pc(x); e.style.top = (y / 7.2) + '%'; requestAnimationFrame(f); }; f(); return () => { on = false; e.classList.remove('bite'); }; }
const guideText = (r, k) => (r.names ? UI.thatIs(F.V.plain(r.names[k])) : UI.again);
export const lines = (r) => [r.say, r.why, r.done, ...(r.names || [])];
