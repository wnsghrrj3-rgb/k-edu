// 10 고쳐 주기 — 조림이가 늘어놓은 줄 가운데 틀린 하나를 누른다.
// 판: { row: [얼굴…], bad, right: 얼굴(바르게 바뀐 모습), names: [말…], under: 얼굴(숫자 아래 놓이는 물건), done, why }
import { J, F, named, card, glow, wobble, guide, leave, sfx, lay, band, pop, setFace, DOG, Z, UI } from './kit.js?v=75';
export async function run(c, r) {
  const { t } = c, L = r.row.length, A = [Z.side[0], Z.side[1], 200, 620], o = { w: r.under ? 156 : 176, gap: 22 }; await J.place(...(r.under ? DOG.left : DOG.mid), t); const P = r.under ? lay(band(A, 1, 2), L, { ...o, v: 0 }) : lay('top', L, o), UP = r.under ? lay(band(A, 0, 2), L, { ...o, w: 132, gap: 46, v: .9 }) : [];
  const U = r.under ? P.map((p, i) => card(r.under, p.x, UP[i].y, { w: UP[i].w, tag: 'div', cls: 'thing' })) : [], C = r.row.map((f, i) => named(card(f, P[i].x, P[i].y, { w: P[i].w }), r.names && r.names[i], r));
  c.inn = 1; F.turn('jo'); for (const e of C) { e.style.opacity = 0; } for (const [i, e] of C.entries()) { e.style.opacity = 1; pop(e); sfx('pop'); if (r.bark) J.fx('word', ...J.point(.75, 0), '멍!'); if (r.names && (r.under || c.demo)) await c.talk(r.names[i], .4); else await J.wait(r.under ? .6 : .3, t); }
  await c.ask();
  for (;;) {
    const e = await c.pick(C, C[r.bad]); if (e === C[r.bad]) { glow(e, true); break; } wobble(e); await c.wrong({ say: r.why || UI.fixNo }); for (const [i, x] of C.entries()) { glow(x, true); if (r.names) await c.talk(r.names[i], .42); else await J.wait(.42, t); glow(x, false); if (i === r.bad && c.misses >= 2) { wobble(x); break; } }
  }
  const e = C[r.bad]; F.wobble(e); await J.wait(.4, t); if (r.right) { setFace(e, r.right); pop(e); sfx('pop'); } else e.style.transform = 'translate(-50%,-50%) scale(1.15)'; J.setSprite('sit2', .06, .15); await J.wait(.35, t); if (r.done) { guide(F.V.plain(r.done)); await c.talk(r.done); }
  for (let i = 0; i < 2; i++) { J.dog.s = -.1; await J.wait(.22, t); } await c.right(); leave(U, C);
}
export const lines = (r) => [r.say, r.why || UI.fixNo, r.done, ...(r.names || [])];
