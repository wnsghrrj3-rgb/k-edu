// 18 따라 부르기 — 챈트 네 줄. 한 줄에 네 박, 한 박 0.75초. 첫 판은 듣기만, 그다음 판은 빛나는 그림을 누른다. 늦어도 되고 틀림이 없다.
// 판: { chant: 챈트(lines · glow), blankBar: 셋째 판(2단계부터)은 줄마다 빛 없는 마디 하나를 비워 아이가 말할 틈을 준다 }     공통 것은 우리말 안내가 있고 한 박에 말 하나라 따로 둔다(여기는 한 줄에 말 하나)
import { F, J, V, kit, sfx, pic, spec, lenOf, clock, word, textOf, lit as light, show, sentence } from '../en.js';
export const BEAT = .75;
export async function run(c, r) {
  const { t } = c, { lines, glow } = r.chant, faces = [...new Set(glow.flat())], hear = c.demo; await J.want(['laugh', 'wink'], t); await J.place(...kit.DOG.left, t);
  const per = faces.length > 6 ? 4 : faces.length > 4 ? 3 : 2, P = kit.lay([kit.Z.side[0], kit.Z.side[1], 150, 700], faces.length, { w: 230, per, gap: per > 3 ? 36 : 70, gy: 34 }), B = Object.fromEntries(faces.map((w, i) => { const e = kit.put(pic(w), P[i], { cls: 'chant' }); word(e, textOf(w)); return [w, e]; })), all = Object.values(B); await c.enter();
  { const at = clock(t); for (let i = 0; i < 4; i++) { sfx(i % 2 ? 'tak' : 'drum'); J.dog.s = -.05; await at((i + 1) * BEAT); } }      // 북 네 번 뒤에 시작
  const bar = async (n, L, line) => { let said = !line; if (line) line.then(() => { said = true; }); const at = clock(t); for (let k = 0; k < n; k++) { sfx(k % 2 ? 'tak' : 'drum'); L.forEach((e) => { e.classList.remove('ebeat'); void e.offsetWidth; e.classList.add('ebeat'); }); if (k % 4 === 0) J.setSprite('laugh', .1); if (k % 4 === 2) J.setSprite('sit0', .1); J.dog.s = -.07; await at((k + 1) * BEAT); } if (!said) await line; F.chk(t); };
  for (const [i, id] of lines.entries()) {
    const L = glow[i].map((w) => B[w]); let hit = false; const dim = light(...glow[i].map(textOf)); show(sentence(id)); const line = V.say(spec(id)), n = Math.max(4, Math.ceil(lenOf(id) / BEAT - .15)); L.forEach((e) => F.glow(e, true));
    const off = hear ? null : listen(c, all, L, (e) => { hit = true; J.sparks(e._x, e._y - 60); kit.hopEl(e); });
    try { await bar(n, L, line); for (let w = 0; !hear && !hit && w < 3; w += .25) await J.wait(.25, t);      // 늦어도 된다: 잠깐 기다렸다가 다음 줄로
    } finally { if (off) off(); dim(); L.forEach((e) => { F.glow(e, false); e.classList.remove('ebeat'); }); }
    if (r.blankBar) { J.dog.flip = 1; await bar(4, []); }      // 이번엔 네가: 북만 치고 기다린다
  }
  J.dog.flip = 1; J.setSprite('sit0', .12); sfx('spark'); await J.good(t, c.last); kit.leave(all);
}
// 누름을 듣기만 한다(말을 끊지 않는다)
function listen(c, all, lit, fn) {
  const h = (ev) => { ev.stopPropagation(); const e = ev.currentTarget; if (lit.includes(e)) fn(e); else kit.hopEl(e); }; all.forEach((e) => { e.dataset.tap = '1'; e.addEventListener('pointerdown', h); }); F.expect(lit); F.turn('me'); if (window.__auto) { F.snap(); fn(lit[0]); }
  return () => all.forEach((e) => { e.removeEventListener('pointerdown', h); delete e.dataset.tap; delete e.dataset.want; });
}
