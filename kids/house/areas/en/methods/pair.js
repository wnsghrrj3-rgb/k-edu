// 2 짝 맞추기 — 위에 견줄 것 하나, 아래에 보기. 맞는 것을 끌어다 붙이거나 누르면 날아가 붙는다. 공통 것은 짝 여섯을 흩어 놓는 놀이라 따로 둔다.
// 판: toRound 가 준 것 + ref 위의 얼굴(글자 카드 B · 대문자 A · Bb). 글자끼리 짝이면 붙은 뒤 「Aa」 한 장이 된다
// 낱말 딱지(cell.items.label): 위에 그림들, 아래에 딱지들. 딱지를 누르면 읽어 준다. 맞는 딱지를 고르면 그림을 찾아 붙인다
import { F, J, kit, sfx, ear, textOf, spec, wordLine, wordHtml, word, sentence, show } from '../en.js';
export async function run(c, r) {
  if (r.cell && r.cell.items && r.cell.items.label) return labels(c, r);
  const { t } = c, n = r.opts.length; await J.place(...kit.DOG.left, t); const [rx, ry] = kit.at('play', .5, .5), R = kit.card(r.ref, rx, ry, { w: 216, tag: 'div', cls: 'eref' }), E = ear('cue', .5), LET = r.kind !== 'letter-word' && r.kind !== 'word';
  const B = r.opts.map((f, i) => { const e = kit.put(f, kit.lay('hold', n, { w: 204, gap: n > 2 ? 56 : 120 })[i]); e._i = i; return e; }), right = B[r.ans]; await c.ask(); kit.pop(E);
  for (;;) {
    let e; if (c.demo) e = await c.pick(B, right); else { const on = c.help; if (on) F.glow(right, true); if (c.mode === 'together') F.nudge(right._x, right._y); F.expect(right); try { const g = await F.grab([...B.filter((x) => !x.classList.contains('dim')), E], B, [R], t, (one) => { c.again(); if (one) kit.hopEl(right); }); e = g.item; } finally { F.stopNudge(); if (on) F.glow(right, false); } }
    if (e === E) { c.again(); kit.pop(E); continue; } if (e === right) { c.hit = true; break; }
    kit.move(e, rx + 190, ry); await J.wait(.3, t); F.wobble(e); await c.talk(r.names[e._i], .4); const p = kit.lay('hold', n, { w: 204, gap: n > 2 ? 56 : 120 })[e._i]; kit.move(e, p.x, p.y); await c.wrong(); e.classList.add('dim'); c.again();
  }
  sfx('pop'); kit.leave(B.filter((e) => e !== right)); right.style.zIndex = 860; kit.move(R, rx - 116, ry); kit.move(right, rx + 116, ry); await J.wait(.45, t); F.glow(R, true); F.glow(right, true); J.sparks(rx, ry - 120);
  if (LET) { kit.gone(right); kit.setFace(R, 'abc.' + r.target + r.target.toLowerCase()); R.style.width = F.pc(330); R.style.setProperty('--w', F.pc(270)); kit.move(R, rx, ry); }
  await c.praise(); F.chk(t); await c.right(); kit.leave(R, right, E);
}
async function labels(c, r) {
  const { t } = c, n = r.opts.length; await J.place(...kit.DOG.left, t); const E = ear('cue', .5), PP = kit.lay([kit.Z.side[0], kit.Z.side[1], 146, 410], n, { w: 214, gap: 58 }), P = r.opts.map((f, i) => { const e = kit.put(f, PP[i]); e._i = i; return e; });
  const LP = kit.lay([kit.Z.side[0], kit.Z.side[1], 520, 690], n, { w: 256, h: 118, gap: 34 }), L = kit.shuffle(r.W.map((_, i) => i)).map((i, k) => { const e = F.mk('button', 'elabel fc', LP[k].x, LP[k].y, wordHtml(textOf(r.W[i]))); Object.assign(e.style, { width: F.pc(LP[k].w), height: F.pc(LP[k].h) }); const s = e.firstChild, m = textOf(r.W[i]).length; s.style.fontSize = F.pc(Math.min(58, 236 / (m * .6 + .3))); Object.assign(e, { _i: i, _x: LP[k].x, _y: LP[k].y, _f: 'label' }); e.setAttribute('aria-label', textOf(r.W[i])); return e; }), lab = L.find((e) => e._i === r.ans), pic = P[r.ans];
  c.look.dark = false; await c.ask(); kit.pop(E); let heard = 0;
  // 딱지 고르기: 누르면 읽어 준다. 다른 딱지여도 틀림이 아니다
  for (;;) { const e = await c.pick([...L, E], lab); if (e === E) { c.again(); kit.pop(E); continue; } c.hit = false; kit.hopEl(e); await c.talk(spec(wordLine(r.W[e._i])), .3); if (e === lab) break; if (++heard > 1) c.misses = Math.max(c.misses, 2); c.again(); }
  kit.lift(lab, true); c.missed = null;
  for (;;) { const e = await c.pick([...P, E], pic); if (e === E) { c.again(); kit.pop(E); continue; } if (e === pic) { c.hit = true; break; } F.wobble(e); await c.wrong({ say: spec(wordLine(r.W[e._i])) }); c.again(); }
  kit.lift(lab, false); sfx('pop'); kit.move(lab, pic._x, pic._y + 150); F.glow(pic, true); J.sparks(pic._x, pic._y - 80); show(sentence(r.say)); await c.praise(); F.chk(t); await c.right(); kit.leave(P, L, E); void word;
}
