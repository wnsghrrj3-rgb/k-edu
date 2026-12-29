// 17 도장 찍기 — 보기와 같은 것을 모두 누르면 조림이 발 도장이 찍힌다.
// 판: { ref: 얼굴, opts: [얼굴…여섯 이하], want: [번호…], say, names: [말…], ok(찍을 때 말), why, done }
import { J, F, named, card, mk, glow, wobble, guide, leave, sfx, lay, at, DOG, UI, Art } from './kit.js?v=75';
export async function run(c, r) {
  const { t } = c, n = r.opts.length; await J.place(...DOG.left, t); const ref = card(r.ref, ...at('cue'), { w: 174, tag: 'div', cls: 'made' }), per = n > 4 ? 3 : n > 3 ? 2 : n, rows = Math.ceil(n / per), P = lay('side', n, { w: r.wide ? 230 : 196, h: 196, per, gap: 36, gy: 30 }), C = P.map((p, i) => named(card(r.opts[i], p.x, p.y, { w: p.w, h: p.h }), r.names && r.names[i], r)), st = []; let left = new Set(r.want); const paper = mk('div', 'paper', ...at('side')); paper.style.zIndex = 780; paper.style.width = F.pc(per * (P[0].w + 36) + 40); paper.style.height = F.pc(rows * 226 + 40); await c.ask();
  while (left.size) {
    const e = await c.pick(C.filter((_, i) => !(r.want.includes(i) && !left.has(i))), [...left].map((i) => C[i]), { quiet: c.mode === 'together' && left.size < r.want.length }), i = C.indexOf(e);
    if (left.has(i)) { left.delete(i); sfx('thud'); const s = mk('div', 'pawst', e._x + 40, e._y + (e.classList.contains('haswd') ? -48 : 36), Art.html('paw')); s.style.zIndex = 830; st.push(s); J.dog.s = -.1; const w = r.ok || (r.names && r.names[i]); if (w) await c.talk(w, .35); else await J.wait(.35, t); continue; }
    wobble(e); glow(ref, true); const nm = r.names && r.names[i]; await c.wrong({ say: r.why || nm || UI.stampNo }); glow(ref, false); e.classList.add('dim');
  }
  if (r.done) { guide(F.V.plain(r.done)); await c.talk(r.done); } await c.right(); leave(ref, C, st, paper);
}
export const lines = (r) => [r.say, r.ok, r.why || UI.stampNo, r.done, ...(r.names || [])];
