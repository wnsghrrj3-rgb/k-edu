// 10 고쳐 주기 — 조림이가 늘어놓은 줄 가운데 틀린 하나를 누른다.
// 판: { row: [얼굴…], bad, right: 얼굴(바르게 바뀐 모습), names: [말…], under: 얼굴(숫자 아래 놓이는 물건), done, why }
import { J, F, card, mk, glow, wobble, guide, gone, sfx, rowX, pop, setFace, UI } from './kit.js?v=1';
export async function run(c, r) {
  const { t } = c, L = r.row.length, w = L > 5 ? 134 : 152; await J.place(r.under ? 170 : 640, r.under ? 640 : 664, t); const xs = rowX(L, w + 26, r.under ? 720 : 640), y = r.under ? 340 : 244;
  const U = r.under ? xs.map((x) => card(r.under, x, 212, { w: 104, tag: 'div', cls: 'thing' })) : [], C = r.row.map((f, i) => card(f, xs[i], y, { w: r.under ? 126 : w }));
  for (const e of C) { e.style.opacity = 0; } for (const [i, e] of C.entries()) { e.style.opacity = 1; pop(e); sfx('pop'); if (r.bark) J.fx('word', ...J.point(.75, 0), '멍!'); if (r.names && (r.under || c.demo)) c.say(r.names[i]); await J.wait(r.under ? .6 : .22, t); }
  await c.ask();
  for (;;) {
    const e = await c.pick(C, C[r.bad]); if (e === C[r.bad]) { glow(e, true); break; } wobble(e); await c.wrong({ say: r.why || UI.fixNo }); for (const [i, x] of C.entries()) { glow(x, true); if (r.names) c.say(r.names[i]); await J.wait(.42, t); glow(x, false); if (i === r.bad && c.misses >= 2) { wobble(x); break; } }
  }
  const e = C[r.bad]; F.wobble(e); await J.wait(.4, t); if (r.right) { setFace(e, r.right); pop(e); sfx('pop'); } else e.style.transform = 'translate(-50%,-50%) scale(1.15)'; J.setSprite('sit2', .06, .15); await J.wait(.35, t); if (r.done) { guide(F.V.plain(r.done)); await c.talk(r.done); }
  for (let i = 0; i < 2; i++) { J.dog.s = -.1; await J.wait(.22, t); } await c.right(); gone(U, C); void mk;
}
export const lines = (r) => [r.say, r.why || UI.fixNo, r.done, ...(r.names || [])];
