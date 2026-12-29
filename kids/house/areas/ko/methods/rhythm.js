// 박자 — 북(drum)과 따라 하기(chant). 말의 박자대로 북(또는 그림)이 빛나고, 아이가 그만큼 친다. 틀림이 없다: 언제 치든 세어 준다
//   「쿵쿵」 「깡충깡충」 처럼 되풀이하는 말은 두 번, 나머지는 소리마디 수
import { F, J, kit, say, rest, kcard, tap, again, lenOf, sfx, glow, leave, pop } from '../ko.js';
export const beats = (w) => { const n = w.length / 2; return Number.isInteger(n) && w.slice(0, n) === w.slice(n) ? 2 : Math.min(4, w.length); };
export async function rhythm(t, two, how, dots) {
  const drum = how === 'drum', P = kit.lay(drum ? 'play' : 'side', 2, { w: drum ? 270 : 340, gap: 80 }), E = two.map((x, i) => { const e = kcard(x.f, P[i].x, P[i].y, { w: P[i].w, h: P[i].w * 1.12, word: x.word }); e._it = x; return e; }), D = drum ? kcard('card.drum', 796, 585, { w: 230, cls: 'bare' }) : null; await J.place(...kit.DOG.left, t);
  for (const [i, k] of [0, 1, 0, 1].entries()) {
    const e = E[k], x = e._it, n = beats(x.text), hit = D || e, sec = lenOf(x.say); F.turn('jo'); E.forEach((o) => o.classList.toggle('off', o !== e)); pop(e);
    const beat = (loud) => { again(hit, 'kbeat'); J.sparks(hit._x, hit._y - 80); J.dog.s = -.05; if (loud) sfx(drum ? 'drum' : 'tak'); if (D) again(e, 'kwig'); };
    const lead = () => Promise.all([say(x.say), (async () => { for (let b = 0; b < n; b++) { beat(false); await J.wait(sec / n, t); } })()]);
    await lead(); F.chk(t); await rest(t);
    if (!i) { for (let b = 0; b < n; b++) { await F.showTap(hit._x, hit._y, t); beat(true); } await rest(t); }      // 처음 하나는 조림이가 쳐 보인다
    glow(hit, true); for (let b = 0; b < n; b++) { await tap([hit], t, () => { lead().catch(() => {}); F.nudge(hit._x, hit._y); }, hit); beat(true); await J.wait(.12, t); } glow(hit, false);
    await J.wait(.3, t); await Promise.all([say(x.say), J.good(t)]); F.chk(t); if (dots) dots(); await rest(t);
  }
  leave(E, D); await J.wait(.5, t);
}
