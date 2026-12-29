// 세는 놀이: 놓아 주기(m01) · 물어 오기(m04, n 개) · 빵집 놀이(m11) · 숨바꼭질(m05, 다 찾기) · 고쳐 주기(m10, 다시 세기) · 조림이 가르치기(m20, 조림이가 센 것)
// 하나 누를 때마다 수 낱말이 하나씩. 다 되면 조림이가 처음부터 짚으며 세고 「모두 셋!」
import { F, J, kit, N, ALL, UI, lay, at, card, move, mk, glow, sfx, leave, pop, dogHit, DOG, Z, talk, quiet, recount, barks, dotsCard, noteCard, reface, yesNo, tag, gtag, fly, flyOn, wordOf } from './ctx.js';
const pc = F.pc, OFF = [-34, 26, -8, 36, -28, 14];
// 카드가 작아져 조림이 입 앞을 따라온다
function bite(e) { let on = true; e.classList.add('bite'); const f = () => { if (!on || !e.isConnected) return; const [x, y] = J.point(1.04, .5); e.style.left = pc(x); e.style.top = (y / 7.2) + '%'; requestAnimationFrame(f); }; f(); return () => { on = false; e.classList.remove('bite'); }; }

// 정한 만큼 옮기고 마침을 누른다. way: put(선반 → 접시, 조림이를 누름) · fetch(바닥 → 조림이가 물어다 윗줄에, 조림이를 누름) · bag(진열대 → 봉투, 종을 누름)
export async function give(c, r, way) {
  const { t } = c, n = r.n, S = r.shelf || r.field || Math.min(6, n + (n > 2 ? 2 : 1)), face = 'num.' + r.thing, deco = []; await J.want(['run0', 'run1', 'run2', 'run3'], t); await J.place(...DOG.left, t);
  let H, D, w = 118;
  if (way === 'fetch') { H = lay([Z.side[0], Z.side[1], 306, 700], S, { w: 132, per: 3, gap: 120, gy: 50 }).map((p, i) => ({ ...p, x: p.x + OFF[i], y: p.y + OFF[5 - i] * .4 })); D = lay([Z.side[0], Z.side[1], 142, 250], 6, { w: 100, gap: 30 }); w = 132; deco.push(mk('div', 'shelf', at('side')[0], 266), gtag(wordOf(face), ...at('cue', .5, .62))); }
  else {
    H = lay('play', S, { w, gap: 22, v: .42 }); deco.push(mk('div', 'shelf', at('play')[0], H[0].y + 72), gtag(wordOf(face), at('play')[0], H[0].y + 114));
    if (way === 'put') { D = lay('hold', 6, { w: 108, gap: 22 }).map((p, i) => ({ ...p, y: p.y + (r.layout === 'scatter' ? OFF[i] * 1.5 : 0) })); const m = mk('div', 'nmat', ...at('hold')); m.style.cssText += `;width:${pc(860)};height:${pc(r.layout === 'scatter' ? 236 : 190)}`; deco.push(m); }
    else { const [bx, by] = at('hold', .36, .5), b = card('num.bag', bx, by + 4, { w: 244, tag: 'div', cls: 'thing', z: 400 }); deco.push(b); D = lay([bx - 130, bx + 130, 526, 690], 6, { w: 76, per: 3, gap: 4, gy: 4 }); }
  }
  let src = H.map((p) => { const e = card(face, p.x, p.y, { w, cls: 'thing', z: 700 }); e._h = p; return e; }), got = []; const all = [...src];
  const fin = way === 'bag' ? card('toy.bakery.deskbell', ...at('hold', .86, .52), { w: 156, cls: 'thing', z: 700 }) : dogHit(), finSay = way === 'bag' ? UI.bagTap : UI.tapDog, note = r.order === 'dots' || r.order === 'digit' ? noteCard(n, r.order) : null; let told = false;
  const small = (e, on) => { e.classList.toggle('on', on); e.style.setProperty('--w', pc(on ? D[0].w : w)); e.style.width = e.style.height = pc(on ? D[0].w : w); };
  if (note) glow(note, true); await c.ask(); if (note) glow(note, false);
  for (;;) {
    const k = got.length; if (way !== 'bag') fin.classList.toggle('ready', k > 0); if (k === n && !told && (c.demo || c.mode === 'together' || c.misses)) { told = true; if (c.demo) await c.talk(finSay); else c.say(finSay); }
    const e = await c.pick([...src, ...(k ? [fin] : [])], k < n ? src[0] : fin, { pause: .1 });
    if (e !== fin) {
      src = src.filter((x) => x !== e); got.push(e); const d = D[k];
      if (way === 'fetch') { fin.style.opacity = 0; await J.go(Math.max(200, e._x - 150), DOG.left[1], 'run', t); J.dog.flip = 1; const drop = bite(e); await J.wait(.15, t); await J.go(...DOG.left, 'run', t); drop(); J.dog.flip = 1; J.setSprite('sit0', .08); fin.style.opacity = ''; }
      sfx(way === 'bag' ? 'paper' : 'pop'); small(e, true); move(e, d.x, d.y); e._fh = D[0].w / 2; const s = c.count(k + 1, e); await Promise.all([J.wait(.3, t), s]); continue;
    }
    if (way === 'bag') sfx('bell'); if (k === n) break;
    // 다르게 가져왔다: 「같이 해 보자」 하고 처음부터 짚으며 센다. 넘친 것은 제자리로 돌아가고, 모자라면 이어서
    await c.wrong(); const keep = got.slice(0, n); await recount(c, keep); for (const x of got.slice(n)) { small(x, false); move(x, x._h.x, x._h.y); src.push(x); await J.wait(.3, t); } got = keep; told = false; c.again();
  }
  if (way !== 'bag') fin.classList.remove('ready'); await quiet(t); if (way === 'fetch') await J.sitDown(t); got.forEach((e) => { e._pw = 24; e._ph = 26; }); await recount(c, got, ALL[n]); await c.right(true); leave(deco, all, fin, note);
}
// 하나에 하나씩: 컵마다 숟가락
export async function each(c, r) {
  const { t } = c, n = r.n; await J.place(...DOG.left, t); const H = lay('play', r.shelf, { w: 118, gap: 22, v: .42 }), T = lay('hold', n, { w: 156, gap: 20, v: .2 }), sh = mk('div', 'shelf', at('play')[0], H[0].y + 72), to = T.map((p) => card('num.' + r.to, p.x, p.y + 10, { w: p.w, tag: 'div', cls: 'thing', z: 400 })), G = [gtag(wordOf('num.' + r.thing), at('play')[0], H[0].y + 114), gtag(wordOf('num.' + r.to), at('hold')[0], 688)];
  let src = H.map((p) => card('num.' + r.thing, p.x, p.y, { w: 118, cls: 'thing', z: 700 })); const all = [...src], got = []; await c.ask();
  while (got.length < n) { const k = got.length; glow(to[k], c.mode !== 'alone'); const e = await c.pick(src, src[0], { pause: .1 }); src = src.filter((x) => x !== e); got.push(e); e.classList.add('on'); const w = r.to === 'plate' ? 92 : 100; e.style.width = e.style.height = pc(w); e.style.setProperty('--w', pc(w)); sfx('pop'); move(e, T[k].x + (r.to === 'plate' ? 0 : 34), T[k].y - (r.to === 'plate' ? 6 : 26)); glow(to[k], false); e._fh = 50; await Promise.all([J.wait(.3, t), c.count(k + 1, e)]); }
  await quiet(t); await recount(c, got, ALL[n]); await c.right(true); leave(sh, to, all, G);
}
// 숨은 것을 다 찾으며 센다. 가리개를 누르면 걷힌다. 빈 곳도 틀린 것이 아니다
const COVER = { room: ['prop.blanket', 'prop.basket', 'gift.cushion', 'prop.curtain'], living: ['gift.cushion', 'prop.basket', 'prop.curtain'], yard: ['prop.laundrybasket', 'gift.pot', 'prop.basket', 'prop.doghouse'], bath: ['prop.laundrybasket', 'prop.curtain', 'prop.basket'], any: ['prop.basket', 'gift.pot', 'gift.cushion'] };
export async function hide(c, r) {
  const { t } = c, S = r.spots, n = r.n, P = lay([Z.side[0], Z.side[1], 170, 690], S, { w: 178, per: S > 3 ? 3 : S, gap: 80, gy: 60 }), K = COVER[F.Place.cur] || COVER.any; await J.place(...DOG.left, t);
  const has = kit.shuffle(kit.seq(S)).slice(0, n), th = P.map((p, i) => (has.includes(i) ? card('num.' + r.thing, p.x, p.y, { w: 150, tag: 'div', cls: 'thing' + (r.float ? ' bob' : ''), z: 500 }) : null)); th.forEach((e) => e && (e.style.opacity = 0));
  let C = P.map((p, i) => { const e = card(K[i % K.length], p.x, p.y, { w: 178, cls: 'thing', z: 600 }); e._i = i; return e; }), G = gtag(wordOf('num.' + r.thing), ...at('cue', .5, .5)); const got = []; await c.ask();
  while (got.length < n) {
    const hid = C.filter((e) => th[e._i]), e = await c.pick(C, hid[0], { quiet: c.mode === 'together' && got.length > 0 }); C = C.filter((x) => x !== e); sfx('paper'); leave(e); const b = th[e._i];
    if (b) { b.style.opacity = 1; pop(b); J.sparks(b._x, b._y - 70); got.push(b); await Promise.all([J.wait(.3, t), c.count(got.length, b)]); } else { for (let k = 0; k < 4; k++) J.fx('puff', e._x + (k - 1.5) * 26, e._y, null, { '--dx': (k - 1.5) * 2 + 'cqw' }); await J.wait(.4, t); }
  }
  await quiet(t); leave(C); await recount(c, got, r.after || ALL[n]); await c.right(true); leave(got, G);
}
const spread = (r, n) => { const P = lay('play', n, { w: 134, gap: 34 }); return P.map((p, i) => { const e = card('num.' + r.thing, p.x, p.y + 10 + OFF[i], { w: p.w, tag: r.tap ? 'button' : 'div', cls: 'thing' + (r.float ? ' bob' : ''), z: 500 }); return e; }); };
// 조림이가 틀리게 셌다. 아이가 하나씩 눌러 다시 센다
export async function fixCount(c, r) {
  const { t } = c, L = lay([Z.side[0], Z.side[1], 200, 700], r.n, { w: 150, per: r.n > 3 ? 3 : r.n, gap: 90, gy: 60 }).map((p, i) => card('num.' + r.thing, p.x + OFF[i] * .6, p.y + OFF[5 - i] * .5, { w: 150, cls: 'thing', z: 500 })), G = gtag(wordOf('num.' + r.thing), at('side')[0], 164); await J.place(...DOG.left, t); await c.enter(); await barks(c, r.jorim, L); const d = dotsCard(r.jorim); await J.wait(.5, t);
  await c.ask(); let left = [...L]; const got = []; while (left.length) { const e = await c.pick(left, left[0], { pause: .1 }); left = left.filter((x) => x !== e); got.push(e); e.classList.add('ncnt'); J.sparks(e._x, e._y - 60); await Promise.all([J.wait(.25, t), c.count(got.length, e)]); }
  await quiet(t); reface(d, 'num.dots.' + r.n); sfx('pop'); await recount(c, got, r.after); await c.right(true); leave(L, d, G);
}
// 조림이가 세었다(물건 · 짖는 소리). 맞으면 끄덕, 아니면 도리도리
export async function teachCount(c, r) {
  const { t } = c, snd = r.thing === 'woof', L = snd ? null : spread(r, r.n), G = snd ? gtag('멍', at('play')[0], 430) : gtag(wordOf('num.' + r.thing), at('play')[0], 430); await J.place(...DOG.left, t); await c.enter(); let d = null;
  // 짖은 소리를 셀 때는 먼저 짖고, 몇 번이라고 여기는지 점 카드로 보인다
  await barks(c, snd ? r.n : r.jorim, L); d = dotsCard(r.jorim); sfx('pop'); await J.wait(.4, t);
  const check = async () => { if (L) return recount(c, L); for (let i = 1; i <= r.n; i++) { const b = card('num.woof', ...at('play'), { w: 210, tag: 'div', cls: 'thing' }); pop(b); await talk(t, '멍', { tight: true, min: .4 }); flyOn(b, N[i]); await talk(t, N[i], { tight: true, min: .4 }); b.remove(); await J.wait(.2, t); } };
  await yesNo(c, r.jorim === r.n, check); if (r.jorim !== r.n) { J.setSprite('sit2', .06, .15); await J.wait(.4, t); } await check(); if (r.jorim !== r.n) { reface(d, 'num.dots.' + r.n); sfx('pop'); } await c.talk(r.after); await c.right(true); leave(L || [], d, G);
}
