// 16 견주기 — 둘 가운데 더 많은(큰 · 긴 · 무거운) 쪽을 누르면 조림이가 그쪽으로 달려간다.
// 판: { a: 얼굴, b: 얼굴, ans: 0|1, say, ta/tb: 틀렸을 때와 맞았을 때 아래에 보일 표(얼굴 또는 글), why, done, scale(저울 모양) }
import { J, F, card, mk, glow, wobble, guide, leave, sfx, face, at, Z, DOG, UI } from './kit.js?v=72';
export async function run(c, r) {
  const { t } = c; await J.want(['run0', 'run1', 'run2', 'run3'], t); // 저울이면 조림이가 왼쪽에 앉고 저울이 놀 것 구역에, 아니면 조림이를 가운데 두고 양옆에
  await J.place(...(r.scale ? DOG.left : DOG.mid), t); const X = r.scale ? [at('play', .2)[0], at('play', .8)[0]] : [at('left')[0], at('right')[0]], h = r.wide ? 180 : 250, y = Z.play[2] + 14 + 250 / 2, C = [r.a, r.b].map((f, i) => card(f, X[i], y, { w: 290, h, cls: 'cmp' })), tb = [];
  if (r.scale) tb.push(mk('div', 'beam2', at('play')[0], y + h / 2 + 76, '<i></i><b></b>')); const show = () => { [r.ta, r.tb].forEach((x, i) => { if (x) tb.push(mk('div', 'cmpt', X[i], y + h / 2 + (r.scale ? 170 : 60), face(x))); }); };
  const tip = () => { if (r.scale) { tb[0].classList.add(r.ans ? 'R' : 'L'); sfx('click'); C[r.ans].style.marginTop = F.pc(26); C[1 - r.ans].style.marginTop = '-' + F.pc(26); } }; await c.ask(); let shown = false;
  for (;;) { const e = await c.pick(C, C[r.ans]); if (e === C[r.ans]) break; wobble(e); if (!shown) { shown = true; tip(); show(); } await c.wrong({ say: r.why || UI.cmpNo }); await J.wait(.4, t); c.again(); }
  if (!shown) { tip(); show(); } glow(C[r.ans], true); if (r.scale) await J.hopUp(t, 90); else { await J.go(640 + (r.ans ? 95 : -95), DOG.mid[1], 'run', t); await J.sitDown(t); } if (r.done) { guide(F.V.plain(r.done)); await c.talk(r.done, .4); } await c.right(); leave(C, tb);
}
export const lines = (r) => [r.say, r.why || UI.cmpNo, r.done];
