// 5 숨바꼭질 — 가구를 누르면 들춘다. 숨은 것은 조금만 보인다.
// 판: { things: [얼굴|null…](가리개마다), ans, say, peek: 'tail'|'half'|'none', covers, names } · 다 찾아 세기: { all: true } · 몇이 숨었지: { total, shown, item, opts:[수…] }
import { J, F, named, card, move, mk, glow, wobble, guide, leave, sfx, face, UI, KNUM, lay, put, at, DOG, Z, Place } from './kit.js?v=75';
const COV = { room: ['prop.blanket', 'gift.cushion', 'prop.box', 'prop.curtain', 'prop.basket'], living: ['gift.cushion', 'toy.living.toybox.closed', 'prop.basket', 'prop.curtain', 'prop.box'], yard: ['prop.doghouse', 'prop.laundrybasket', 'prop.box', 'gift.pot', 'prop.basket'], bath: ['prop.laundrybasket', 'prop.curtain', 'prop.basket', 'prop.box', 'gift.bowl'], any: ['prop.box', 'prop.basket', 'gift.cushion', 'prop.curtain', 'gift.pot'] };
export async function run(c, r) {
  const { t } = c; if (r.total) return howMany(c, r); const n = r.things.length, dogHides = r.things.some((f) => f && f.startsWith('jo:')) && !r.all;
  if (dogHides) { if (J.dog.x > -200) { await J.go(-280, 620, 'run', t); } } else await J.place(...DOG.left, t);
  const cv = r.covers || (COV[Place.cur] || COV.any).slice(0, n), P = lay([dogHides ? 90 : Z.side[0], dogHides ? 1190 : Z.side[1], 250, 690], n, { w: 196, gap: n > 3 ? 30 : 70 }), xs = P.map((p) => p.x), ys = P.map((p) => p.y); let found = 0; const total = r.things.filter(Boolean).length;
  const back = r.things.map((f, i) => { if (!f) return null; const half = r.peek === 'half', tail = r.peek !== 'half' && r.peek !== 'none'; const e = card(tail ? 'card.tail' : f, xs[i] + (tail ? 72 : 0), ys[i] - (half ? 74 : tail ? 18 : 0), { w: tail ? 78 : 132, tag: 'div', z: 790, cls: tail ? 'thing peek tailw' : 'peek' }); if (r.peek === 'none') e.style.opacity = 0; return e; });
  const C = cv.map((f, i) => { const e = card(f, xs[i], ys[i] + (r.peek === 'half' ? 26 : 0), { w: P[i].w, cls: 'thing', z: 810 }); if (r.labels) { const l = mk('div', 'clab', xs[i], ys[i] + 116, F.V.plain(r.labels[i])); e._l = l; } return e; });
  await c.ask();
  for (;;) {
    const wants = r.all ? C.filter((e, i) => r.things[i] && !e._open) : [C[r.ans]];
    const e = await c.pick(C.filter((x) => !x._open), wants, { quiet: r.all && c.mode === 'together' && found > 0 }), i = C.indexOf(e), ok = wants.includes(e); if (c.misses >= 2) wants.forEach((x) => F.wobble(x)); sfx('paper');
    e.classList.add('open'); await J.wait(.3, t); const b = back[i];
    if (b && (ok || r.peek !== 'tail')) { b.innerHTML = face(r.things[i]); b.classList.remove('tailw'); b.style.opacity = 1; b.style.width = b.style.height = F.pc(150); b.style.setProperty('--w', F.pc(150)); b.style.zIndex = 840; b._f = r.things[i]; named(b, r.names && r.names[i], r); move(b, xs[i], ys[i] - 70); }
    if (ok) { e._open = true; found++; J.sparks(xs[i], ys[i] - 130); const w = r.names && r.names[i] ? r.names[i] : r.all ? KNUM[found] : null; if (r.names && r.names[i]) guide('<b>' + F.V.plain(w) + '</b>'); if (w) await c.talk(w, .7); else await J.wait(.7, t); if (r.all) guide(c.html); if (r.all && found < total) continue; break; }
    for (let k = 0; k < 4; k++) J.fx('puff', xs[i] + (k - 1.5) * 26, ys[i] - 20, null, { '--dx': (k - 1.5) * 2 + 'cqw' }); const nm = r.names && r.names[i]; await c.wrong({ say: nm || UI.noOne, html: nm ? UI.thatIs(F.V.plain(nm)) : null }); e.classList.remove('open'); if (b) { b.style.zIndex = 790; move(b, xs[i], ys[i] - (r.peek === 'half' ? 74 : 0)); if (r.peek === 'none') b.style.opacity = 0; } c.again();
  }
  if (r.all) { const s = UI.foundAll(KNUM[total]); guide(s); await c.talk(s); }
  if (dogHides) { const i = r.ans; J.fx('word', xs[i], ys[i] - 150, '멍!'); await J.wait(.5, t); if (back[i]) back[i].remove(); J.dog.x = xs[i]; J.dog.y = DOG.left[1]; J.dog.sprite = 'sit0'; J.dog.prev = null; J.dog.fade = 1; await J.hopUp(t, 110); }
  if (r.done) { guide(F.V.plain(r.done)); await c.talk(r.done); } await c.right(!r.all); C.forEach((e) => e._l && e._l.remove()); leave(C, back);
}
async function howMany(c, r) {
  const { t } = c, hid = r.total - r.shown; await J.place(...DOG.left, t); const R = lay('play', r.total, { w: 124, gap: 14 }), xs = R.map((p) => p.x), y = R[0].y; const S = [];
  for (let i = 0; i < r.total; i++) S.push(card(r.item, xs[i], y, { w: R[i].w, tag: 'div', cls: 'thing' })); await c.enter(); guide(UI.allOf(KNUM[r.total])); await c.talk(UI.allOf(KNUM[r.total]));
  const bx = (xs[r.shown] + xs[r.total - 1]) / 2, bl = card(r.cover || 'prop.blanket', bx, y, { w: Math.max(210, hid * 138 + 40), h: 190, tag: 'div', z: 830, cls: 'thing' }); sfx('paper'); await J.wait(.5, t); S.slice(r.shown).forEach((e) => { e.style.opacity = 0; });
  const O = lay('hold', r.opts.length, { w: 168, gap: 44 }).map((p, i) => put('num:' + r.opts[i], p, { cls: 'inn' })), right = O[r.opts.indexOf(hid)]; await c.ask();
  for (;;) { const e = await c.pick(O, right); if (e === right) break; wobble(e); e.classList.add('dim'); const s = UI.seeHid(KNUM[r.shown], KNUM[r.total]); await c.wrong({ say: s }); }
  bl.style.transform = 'translate(-50%,-150%) rotate(8deg)'; bl.style.opacity = 0; S.slice(r.shown).forEach((e) => { e.style.opacity = 1; glow(e, true); }); const s = UI.hidIs(KNUM[r.shown], KNUM[hid], KNUM[r.total]); guide(s); await c.talk(s, .9); await c.right(true); leave(S, bl, O);
}
export const lines = (r) => (r.total ? [r.say, UI.allOf(KNUM[r.total]), UI.seeHid(KNUM[r.shown], KNUM[r.total]), UI.hidIs(KNUM[r.shown], KNUM[r.total - r.shown], KNUM[r.total])] : [r.say, UI.noOne, r.done, ...(r.names || []), ...(r.all ? [UI.foundAll(KNUM[r.things.filter(Boolean).length]), ...KNUM.slice(1, 6)] : [])]);
