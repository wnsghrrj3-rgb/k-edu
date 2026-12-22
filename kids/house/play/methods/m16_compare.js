// 16 견주기 — 둘 가운데 더 많은(큰 · 긴 · 무거운) 쪽을 누르면 조림이가 그쪽으로 달려간다.
// 판: { a: 얼굴, b: 얼굴, ans: 0|1, say, ta/tb: 틀렸을 때와 맞았을 때 아래에 보일 표(얼굴 또는 글), why, done, scale(저울 모양) }
import { J, F, card, mk, glow, wobble, guide, gone, sfx, face, UI } from './kit.js?v=1';
export async function run(c, r) {
  const { t } = c; await J.want(['run0', 'run1', 'run2', 'run3'], t); await J.place(640, 650, t); const C = [r.a, r.b].map((f, i) => card(f, i ? 920 : 360, r.scale ? 236 : 276, { w: 280, h: r.wide ? 180 : 260, cls: 'cmp' })), tb = [];
  if (r.scale) tb.push(mk('div', 'beam2', 640, 384, '<i></i><b></b>')); const show = () => { [r.ta, r.tb].forEach((x, i) => { if (x) tb.push(mk('div', 'cmpt', i ? 920 : 360, r.wide ? 404 : 440, face(x))); }); };
  const tip = () => { if (r.scale) { tb[0].classList.add(r.ans ? 'R' : 'L'); sfx('click'); C[r.ans].style.marginTop = F.pc(26); C[1 - r.ans].style.marginTop = '-' + F.pc(26); } }; await c.ask(); let shown = false;
  for (;;) { const e = await c.pick(C, C[r.ans]); if (e === C[r.ans]) break; wobble(e); if (!shown) { shown = true; tip(); show(); } await c.wrong({ say: r.why || UI.cmpNo }); await J.wait(.4, t); c.again(); }
  if (!shown) { tip(); show(); } glow(C[r.ans], true); await J.go(r.ans ? 900 : 380, 640, 'run', t); await J.sitDown(t); if (r.done) { guide(F.V.plain(r.done)); await c.talk(r.done, .4); } await c.right(); gone(C, tb);
}
export const lines = (r) => [r.say, r.why || UI.cmpNo, r.done];
