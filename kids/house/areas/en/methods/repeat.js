// 21 따라 말하기 — 큰 그림 하나와 글자. 「Say it!」 → 낱말(문장) → 조림이가 귀를 쫑긋(세 숨) → 아이 목소리를 곧바로 다시 → 「Nice!」
// 재지 않는다: 맞고 틀림도, 다시 하라는 말도 없다. 조용해도 넘어간다. 마이크가 없거나 꺼진 집은 듣고 → 틈 → 조림이가 끄덕
import { F, J, V, kit, sfx, say, spec, word, textOf, show, sentence } from '../en.js';
import { listenChild, nod, playBack } from '../mic.js';
export async function run(c, r) {
  const { t } = c, id = r.asks.at(-1), long = /^f\./.test(id), f = r.opts[r.ans]; await J.place(...kit.DOG.left, t);
  const [x, y] = kit.at('side', .46, long ? .4 : .5), e = kit.card(f, x, y, { w: long ? 350 : 420, h: long ? 350 : 420, tag: 'div', cls: 'ebig' }); word(e, textOf(r.target)); if (long) F.mk('div', 'eline', x, 634, sentence(id));
  await c.enter(); await say('p.say'); F.chk(t); show(sentence(id)); F.glow(e, true); await V.say(spec(id)); F.chk(t); await J.wait(.25, t);
  const clip = await listenChild(t, ...kit.at('cue', .5, .45));
  if (clip) { c.said = r.target; await playBack(clip, t); } else await nod(t);
  F.glow(e, false); F.turn('jo', 'bright'); sfx('spark'); J.sparks(e._x, e._y - 150); await say('p.nice'); F.chk(t); await J.wait(.2, t); kit.leave([...F.ui.children]);
}
