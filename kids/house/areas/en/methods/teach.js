// 20 조림이 가르치기 — 조림이가 들은 것을 물어 오거나 해 보인다. 맞으면 끄덕(Yes), 다르면 도리도리(No). 「아니야」였으면 조림이가 다시 맞게 해 본다.
// 판: toRound 가 준 것 + did(조림이가 한 것) · ref(견줄 글자 카드: 「B」 로 시작하는 것 · 대문자의 짝)     공통 것은 단추가 글자라 따로 둔다
import { F, J, kit, sfx, ear, say, bite, WORD, textOf, word } from '../en.js';
import { act } from './command.js';
const line = (d, c) => `<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="28" fill="#fff" stroke="${c}" stroke-width="4"/><path d="${d}" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const UP = line('M30 14v32M20 22l10-9 10 9M20 38l10 9 10-9', '#3f9d49'), SIDE = line('M14 30h32M22 20l-9 10 9 10M38 20l9 10-9 10', '#e07b16');
const [HX, HY] = kit.at('play', .5, .5), doing = (r, w) => r.kind !== 'letter' && !r.ref && WORD[w] && WORD[w].kind === 'a';
async function show(c, w, old) {
  const { t, r } = c, X = HX + (r.ref ? 130 : 0); if (doing(r, w)) { await J.place(560, 600, t); await act(t, w); await J.place(...kit.DOG.left, t); return null; }
  if (old) kit.leave(old); await J.go(-260, 640, 'run', t); const f = r.opts[r.W.indexOf(w)], e = kit.card(f, -200, 500, { w: 230, tag: 'div' }); if (r.texts[f]) word(e, textOf(w)); const drop = bite(e); try { await J.go(X - 190, 610, 'walk', t); } finally { drop(); }
  kit.move(e, X, HY); sfx('pop'); await J.wait(.3, t); await J.go(...kit.DOG.left, 'walk', t); J.dog.flip = 1; await J.sitDown(t); return e;
}
export async function run(c, r) {
  const { t } = c, ok = r.did === r.target; r.no = !ok; await J.place(...kit.DOG.left, t); const E = ear('cue', .33), _w = r.kind === 'word' || r.kind === 'phrase' ? word(E, textOf(r.target)) : null, K = r.ref ? kit.card(r.ref, HX - 130, HY, { w: 230, tag: 'div' }) : null; await c.enter(); c.asked = c.quiz(); await c.asked; F.chk(t);
  let S = await show(c, r.did); const [a, b] = kit.lay('hold', 2, { w: 204, h: 200, gap: 170 }), yes = kit.put('jo:laugh', a, { cls: 'eyn y' }), no = kit.put('jo:sit1', b, { cls: 'eyn n' }), right = ok ? yes : no, name = r.names[r.W.indexOf(r.did)];
  yes.insertAdjacentHTML('beforeend', UP); no.insertAdjacentHTML('beforeend', SIDE); yes.setAttribute('aria-label', 'Yes'); no.setAttribute('aria-label', 'No'); c.inn = 0; await c.enter();
  for (;;) {
    const e = await c.pick([yes, no, E], right); if (e === E) { c.again(); kit.pop(E); continue; } F.glow(e, true);
    if (e === right) { if (ok) { await c.praise(); F.chk(t); } else { await say('p.no'); F.chk(t); } F.glow(e, false); break; }
    if (S) kit.hopEl(S); await c.talk(name, .4); F.glow(e, false); c.told = true; if (!S && doing(r, r.did)) { await act(t, r.did); await J.place(...kit.DOG.left, t); } await c.wrong(); c.again();      // 조림이가 한 것의 이름을 들려주고 다시 묻는다
  }
  kit.leave(yes, no); if (!ok) { c.praised = true; S = await show(c, r.target, S); if (S) { F.glow(S, true); S.classList.add('alive'); } await say(...c.cheer); F.chk(t); }
  await c.right(true); kit.leave(S, E, K);
}
