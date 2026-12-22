// 20 조림이 가르치기 — 조림이가 대답하고, 아이가 「맞아 / 아니야」로 알려 준다. 「아니야」면 맞는 것을 골라 보여 준다.
// 판: { q: 얼굴(물음), qs: 말, a: 얼굴(조림이의 대답), as: 말, ok: true|false, right: 번호, opts: [얼굴…], names: [말…], bark: 짖는 수, say, en(Yes · No) , act: 조림이가 하는 동작(ACTS) }
import { J, F, card, mk, glow, wobble, guide, gone, sfx, rowX, setFace, pop, UI } from './kit.js?v=1';
import { ACTS } from './m07_command.js?v=1';
export async function run(c, r) {
  const { t } = c; await J.place(640, 655, t); const Q = card(r.q, 400, 232, { w: r.qw || 230, h: 210, tag: 'div' }), A = r.a ? card(r.a, 860, 232, { w: r.qw || 230, h: 210, tag: 'div', cls: 'ans' }) : null; if (A) A.style.opacity = 0; const eq = mk('div', 'eq', 630, 232, '<i></i><i></i><i></i>');
  guide(F.V.plain(r.qs || '')); if (r.qs) await c.talk(r.qs, .5); if (r.bark) for (let i = 0; i < r.bark; i++) { J.fx('word', ...J.point(.8, 0), '멍!'); sfx('bark'); J.dog.s = .08; if (r.barks) c.say(r.barks[i]); await J.wait(.62, t); }
  if (r.act) { await ACTS[r.act].go(t); await J.front(t); if (J.dog.x !== 640) await J.place(640, 655, t); } if (A) { A.style.opacity = 1; pop(A); sfx('pop'); } if (r.as) await c.talk(r.as, .4);
  const yes = card(`tag:jo:laugh|${r.en ? 'Yes' : UI.yes}`, 250, 556, { w: 176, h: 170, cls: 'yn' }), no = card(`tag:jo:sit1|${r.en ? 'No' : UI.no}`, 1030, 556, { w: 176, h: 170, cls: 'yn' }), right = r.ok ? yes : no; await c.ask(r.say || UI.teachAsk);
  for (;;) { const e = await c.pick([yes, no], right); c.say(e === yes ? (r.en ? 'en1:Yes' : UI.yes) : r.en ? 'en1:No' : UI.no); if (e === right) { glow(e, true); await J.wait(.5, t); break; } wobble(e); glow(Q, true); if (A) glow(A, true); await c.wrong({ say: r.ok ? UI.teachCheckOk : UI.teachCheckNo, still: true }); if (r.qs) await c.talk(r.qs, .3); glow(Q, false); if (A) glow(A, false); c.again(); }
  gone(yes, no);
  if (r.ok) { guide(UI.teachSame); J.setSprite('laugh', .1); await c.talk(UI.teachSame, .5); } else {
    if (A) A.style.opacity = .35; const O = r.opts.map((f, i) => card(f, rowX(r.opts.length, 200)[i], 462, { w: 160 })), R = O[r.right]; await c.ask(UI.teachPick);
    for (;;) { const e = await c.pick(O, R); if (e === R) break; wobble(e); const s = r.names && r.names[O.indexOf(e)]; await c.wrong({ say: s || UI.again, html: s ? UI.thatIs(F.V.plain(s)) : null }); e.classList.add('dim'); }
    if (A) { A.style.opacity = 1; setFace(A, r.opts[r.right]); pop(A); } gone(O); if (r.names) await c.talk(r.names[r.right], .3); J.setSprite('sit2', .06, .15); J.fx('word', ...J.point(.8, 0), '아하!'); guide(UI.teachAha); await c.talk(UI.teachAha, .5);
  }
  await c.right(true); gone(Q, A, eq);
}
export const lines = (r) => [r.qs, r.as, r.say || UI.teachAsk, r.en ? 'en1:Yes' : UI.yes, r.en ? 'en1:No' : UI.no, UI.teachSame, UI.teachPick, UI.teachAha, UI.again, UI.teachCheckOk, UI.teachCheckNo, ...(r.names || []), ...(r.barks || [])];
