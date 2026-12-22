// 17 도장 찍기 — 보기와 같은 것을 모두 누르면 조림이 발 도장이 찍힌다.
// 판: { ref: 얼굴, opts: [얼굴…여섯 이하], want: [번호…], say, names: [말…], ok(찍을 때 말), why, done }
import { J, F, card, mk, glow, wobble, guide, gone, sfx, UI, Art } from './kit.js?v=1';
export async function run(c, r) {
  const { t } = c, n = r.opts.length; await J.place(180, 640, t); const ref = card(r.ref, 230, 250, { w: 200, tag: 'div', cls: 'made' }), per = n > 4 ? 3 : n > 3 ? 2 : n, C = r.opts.map((f, i) => card(f, 560 + (i % per) * 208 + (per === 2 ? 90 : 0), n > 3 ? (i < per ? 240 : 428) : 300, { w: r.wide ? 196 : 164, h: 164 })), st = []; let left = new Set(r.want); const paper = mk('div', 'paper', 768, n > 3 ? 336 : 316); paper.style.zIndex = 780; await c.ask();
  while (left.size) {
    const e = await c.pick(C.filter((_, i) => !(r.want.includes(i) && !left.has(i))), [...left].map((i) => C[i]), { quiet: c.mode === 'together' && left.size < r.want.length }), i = C.indexOf(e);
    if (left.has(i)) { left.delete(i); sfx('thud'); const s = mk('div', 'pawst', e._x + 40, e._y + 36, Art.html('paw')); s.style.zIndex = 830; st.push(s); J.dog.s = -.1; const w = r.ok || (r.names && r.names[i]); if (w) await c.talk(w, .35); else await J.wait(.35, t); continue; }
    wobble(e); glow(ref, true); const nm = r.names && r.names[i]; await c.wrong({ say: r.why || nm || UI.stampNo }); glow(ref, false); e.classList.add('dim');
  }
  if (r.done) { guide(F.V.plain(r.done)); await c.talk(r.done); } await c.right(); gone(ref, C, st, paper);
}
export const lines = (r) => [r.say, r.ok, r.why || UI.stampNo, r.done, ...(r.names || [])];
