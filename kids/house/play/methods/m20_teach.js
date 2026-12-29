// 20 조림이 가르치기 — 조림이가 대답하고, 아이가 「맞아 / 아니야」로 알려 준다. 「아니야」면 맞는 것을 골라 보여 준다.
// 판: { q: 얼굴(물음), qs: 말, a: 얼굴(조림이의 대답), as: 말, ok: true|false, right: 번호, opts: [얼굴…], names: [말…], bark: 짖는 수, say, en(Yes · No) , act: 조림이가 하는 동작(ACTS) }
import { J, F, named, card, mk, glow, wobble, guide, leave, sfx, setFace, pop, lay, put, at, DOG, UI } from './kit.js?v=75';
import { ACTS } from './m07_command.js?v=75';
export async function run(c, r) {
  const { t } = c; // 왼쪽에 물음, 오른쪽에 조림이의 대답. 아래 바닥에서 아이가 고른다
  await J.place(...DOG.left, t); const [ax, ay] = at('play', .76), Q = card(r.q, at('play', r.a ? .24 : .5)[0], ay, { w: r.qw || 250, h: 230, tag: 'div' }), A = r.a ? card(r.a, ax, ay, { w: r.qw || 250, h: 230, tag: 'div', cls: 'ans' }) : null; if (A) A.style.opacity = 0; const eq = mk('div', 'eq', ...at('play'), '<i></i><i></i><i></i>'); if (!A) eq.remove(); await c.enter();
  guide(F.V.plain(r.qs || '')); if (r.qs) await c.talk(r.qs, .5); if (r.bark) for (let i = 0; i < r.bark; i++) { J.fx('word', ...J.point(.8, 0), '멍!'); sfx('bark'); J.dog.s = .08; if (r.barks) await c.talk(r.barks[i], .62); else await J.wait(.62, t); }
  if (r.act) { await ACTS[r.act].go(t); await J.front(t); await J.place(...DOG.left, t); } if (A) { A.style.opacity = 1; pop(A); sfx('pop'); } if (r.as) await c.talk(r.as, .4);
  const YN = lay('hold', 2, { w: 200, h: 196, gap: 150 }), yes = card(`tag:jo:laugh|${r.en ? 'Yes' : UI.yes}`, YN[0].x, YN[0].y, { w: 200, h: 196, cls: 'yn' }), no = card(`tag:jo:sit1|${r.en ? 'No' : UI.no}`, YN[1].x, YN[1].y, { w: 200, h: 196, cls: 'yn' }), right = r.ok ? yes : no; await c.ask(r.say || UI.teachAsk);
  for (;;) { const e = await c.pick([yes, no], right); const said = c.talk(e === yes ? (r.en ? 'en1:Yes' : UI.yes) : r.en ? 'en1:No' : UI.no); if (e === right) { glow(e, true); await said; await J.wait(.2, t); break; } await said; wobble(e); glow(Q, true); if (A) glow(A, true); await c.wrong({ say: r.ok ? UI.teachCheckOk : UI.teachCheckNo, still: true }); if (r.qs) await c.talk(r.qs, .3); glow(Q, false); if (A) glow(A, false); c.again(); }
  leave(yes, no);
  if (r.ok) { guide(UI.teachSame); J.setSprite('laugh', .1); await c.talk(UI.teachSame, .5); } else {
    if (A) A.style.opacity = .35; const _w = await J.wait(.5, t), O = lay('hold', r.opts.length, { w: 184, gap: 56 }).map((p, i) => named(put(r.opts[i], p), r.names && r.names[i], r)), R = O[r.right]; void _w; c.inn = 0; await c.ask(UI.teachPick);
    for (;;) { const e = await c.pick(O, R); if (e === R) break; wobble(e); const s = r.names && r.names[O.indexOf(e)]; await c.wrong({ say: s || UI.again, html: s ? UI.thatIs(F.V.plain(s)) : null }); e.classList.add('dim'); }
    if (A) { A.style.opacity = 1; setFace(A, r.opts[r.right]); named(A, r.names && r.names[r.right], r); pop(A); } leave(O); if (r.names) await c.talk(r.names[r.right], .3); J.setSprite('sit2', .06, .15); J.fx('word', ...J.point(.8, 0), '아하!'); guide(UI.teachAha); await c.talk(UI.teachAha, .5);
  }
  await c.right(true); leave(Q, A, eq);
}
export const lines = (r) => [r.qs, r.as, r.say || UI.teachAsk, r.en ? 'en1:Yes' : UI.yes, r.en ? 'en1:No' : UI.no, UI.teachSame, UI.teachPick, UI.teachAha, UI.again, UI.teachCheckOk, UI.teachCheckNo, ...(r.names || []), ...(r.barks || [])];
