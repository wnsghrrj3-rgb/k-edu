// 7 시키기(1단계) — 그림 단추 둘. 말을 듣고 누르면 조림이가 그 동작을 한다. 틀린 것을 눌러도 그 동작을 해 보인다. 공통 것은 단추에 글자가 있어 따로 둔다.
// 판: { target, other, say }     act(t, 낱말) 은 조림이 가르치기도 쓴다
import { F, J, V, kit, METHODS, sfx, pic, ear, spec, wordLine } from '../en.js';
const { ACTS } = METHODS[7], BODY = { eye: [.47, .2], nose: [.61, .26], mouth: [.62, .4], hand: [.52, .92], foot: [.34, .93] };
const drink = async (t) => { await J.front(t); const e = kit.card('card.water', ...J.point(.94, .52), { w: 92, tag: 'div', cls: 'thing', z: 730 }); try { await J.show('wink', .14, 0, t); for (let i = 0; i < 3; i++) { sfx('bubble'); J.dog.s = -.06; await J.wait(.45, t); } } finally { e.remove(); } J.setSprite('sit0', .16); };
const walk = async (t) => { const x = J.dog.x; await J.go(x + (x < 760 ? 230 : -230), J.dog.y, 'walk', t); J.setSprite('side0', .14); await J.wait(.2, t); };
// 「Touch your nose!」: 앞발이 그곳에 톡 닿는다
const touch = (w) => async (t) => { await J.front(t); const [x, y] = J.point(...BODY[w]), [x0, y0] = J.point(.9, .75), e = F.mk('div', 'epaw', x0, y0, kit.face('paw')); try { await J.wait(.15, t); F.mv(e, x, y); await J.wait(.45, t); sfx('pop'); J.dog.s = -.07; J.sparks(x, y - 14); await J.wait(1, t); } finally { e.remove(); } };
const GO = { hello: ACTS.hi.go, 'bye-bye': ACTS.bye.go, drink, walk };
export async function act(t, w) { await (BODY[w] ? touch(w) : GO[w] || ACTS[w].go)(t); }
export async function run(c, r) {
  const { t } = c, P = kit.lay('top', 2, { w: 192, gap: 90 }), W = r.flip ? [r.other, r.target] : [r.target, r.other]; await J.place(...kit.DOG.mid, t);
  const B = W.map((w, i) => { const e = kit.put(pic(w, r.i), P[i], { cls: 'act' }); e._w = w; e.setAttribute('aria-label', w); return e; }), right = B.find((e) => e._w === r.target), E = ear(); await c.ask(); kit.pop(E);
  for (;;) {
    const e = await c.pick([...B, E], right); if (e === E) { c.again(); kit.pop(E); continue; } F.glow(e, true); const ok = e === right;
    const said = ok ? c.praise() : F.talk(spec(wordLine(e._w)), 0, t); E.style.visibility = 'hidden'; await act(t, e._w); await said; F.glow(e, false); await J.place(...kit.DOG.mid, t); E.style.visibility = '';
    if (ok) break; c.told = true; await c.wrong(); c.again();
  }
  await c.right(); kit.leave(B, E); void V;
}
