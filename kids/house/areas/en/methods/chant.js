// 18 따라 부르기(1단계) — 챈트 네 줄. 한 줄에 네 박, 한 박 0.75초. 첫 판은 듣기만, 그다음 판은 빛나는 그림을 누른다. 늦어도 되고 틀림이 없다.
// 판: { chant: 챈트(lines · glow) }     공통 것은 우리말 안내가 있고 한 박에 말 하나라 따로 둔다(여기는 한 줄에 말 하나)
import { F, J, V, kit, sfx, pic, spec, lenOf, clock } from '../en.js';
export const BEAT = .75;
export async function run(c, r) {
  const { t } = c, { lines, glow } = r.chant, faces = [...new Set(glow.flat())], hear = c.demo; await J.want(['laugh', 'wink'], t); await J.place(...kit.DOG.left, t);
  const per = faces.length > 4 ? 3 : 2, P = kit.lay([kit.Z.side[0], kit.Z.side[1], 150, 700], faces.length, { w: 210, per, gap: 80, gy: 44 }), B = Object.fromEntries(faces.map((w, i) => [w, kit.put(pic(w), P[i], { cls: 'chant' })])), all = Object.values(B); await c.enter();
  { const at = clock(t); for (let i = 0; i < 4; i++) { sfx(i % 2 ? 'tak' : 'drum'); J.dog.s = -.05; await at((i + 1) * BEAT); } }      // 북 네 번 뒤에 시작
  for (const [i, id] of lines.entries()) {
    const lit = glow[i].map((w) => B[w]); let hit = false, said = false; const line = V.say(spec(id)).then(() => { said = true; }); const n = Math.max(4, Math.ceil(lenOf(id) / BEAT - .15)); lit.forEach((e) => F.glow(e, true));
    const off = hear ? null : listen(c, all, lit, (e) => { hit = true; J.sparks(e._x, e._y - 60); kit.hopEl(e); });
    const at = clock(t); try {
      for (let k = 0; k < n; k++) { sfx(k % 2 ? 'tak' : 'drum'); lit.forEach((e) => { e.classList.remove('ebeat'); void e.offsetWidth; e.classList.add('ebeat'); }); if (k % 4 === 0) J.setSprite('laugh', .1); if (k % 4 === 2) J.setSprite('sit0', .1); J.dog.s = -.07; await at((k + 1) * BEAT); }
      if (!said) await line; F.chk(t); for (let w = 0; !hear && !hit && w < 3; w += .25) await J.wait(.25, t);      // 늦어도 된다: 잠깐 기다렸다가 다음 줄로
    } finally { if (off) off(); lit.forEach((e) => { F.glow(e, false); e.classList.remove('ebeat'); }); }
  }
  J.dog.flip = 1; J.setSprite('sit0', .12); sfx('spark'); await J.good(t, c.last); kit.leave(all);
}
// 누름을 듣기만 한다(말을 끊지 않는다)
function listen(c, all, lit, fn) {
  const h = (ev) => { ev.stopPropagation(); const e = ev.currentTarget; if (lit.includes(e)) fn(e); else kit.hopEl(e); }; all.forEach((e) => { e.dataset.tap = '1'; e.addEventListener('pointerdown', h); }); F.expect(lit); F.turn('me'); if (window.__auto) { F.snap(); fn(lit[0]); }
  return () => all.forEach((e) => { e.removeEventListener('pointerdown', h); delete e.dataset.tap; delete e.dataset.want; });
}
