// 열 칸 판: 여섯부터 스물까지의 수. 바구니를 누를 때마다 하나가 판의 빈 칸으로 간다(윗줄 왼쪽부터, 첫 판이 꽉 찬 뒤 둘째 판). 누를 것은 바구니 · 마지막 것 · 조림이(종) 셋뿐이다
//   basket 놓기 · 물어 오기 · 담기(m01 · m04 · m11)   howmany 모두 몇일까(m13)   change 하나 더 · 하나 덜(m01)   fixFrame 다시 세기(m10)   teachFrame 조림이가 센 것(m20)   compareLines 줄로 견주기(m16)   none 하나도 없는 접시(m16)
import { F, J, kit, N, ALL, UI, lay, at, card, move, mk, glow, sfx, leave, pop, dogHit, DOG, talk, quiet, recount, point, noteCard, dotsCard, reface, yesNo, two, tag, gtag, fly, flyOn, wordOf, relWord, name, barks } from './ctx.js';
const pc = F.pc;
// 판의 칸 자리. cap 10 이면 판 하나, 20 이면 둘을 나란히
export function board(cap, z = 'play', o = {}) {
  const [cx, cy] = at(z, .5, o.v == null ? .46 : o.v), w = o.w || (cap > 10 ? 82 : 104), k = cap > 10 ? 2 : 1, gap = 26, P = [], els = [];
  for (let b = 0; b < k; b++) { const x0 = cx + (b - (k - 1) / 2) * (w * 5 + gap); const e = mk('div', 'nten', x0, cy, '<i></i>'.repeat(10)); e.style.width = pc(w * 5); e.style.height = pc(w * 2); els.push(e); for (let i = 0; i < 10; i++) P.push({ x: x0 + (i % 5 - 2) * w, y: cy + (i < 5 ? -.5 : .5) * w }); }
  return { P, els, w, cx, cy, top: cy - w, bottom: cy + w, flash: async (t, i = 0) => { els[i].classList.add('full10'); sfx('spark'); await J.wait(.35, t); } };
}
export const item = (B, thing, i, o = {}) => { const e = card('num.' + thing, B.P[i].x, B.P[i].y, { w: B.w * .86, tag: o.tag || 'div', cls: 'thing nit', z: 520 }); e._fh = B.w * .42; e._pw = 20; e._ph = 22; return e; };
export const onBoard = (B, thing, n) => Array.from({ length: n }, (_, i) => item(B, thing, i));
// 판의 것을 짚으며 센다. 열을 넘으면 꽉 찬 첫 판이 「열!」 하고 빛난 뒤 열하나부터
export async function countBoard(c, B, L, after) { let i = 0; if (L.length > 10) { await B.flash(c.t); fly(N[10], B.P[2].x, B.top - 6); await talk(c.t, N[10], { tight: true, min: .6 }); i = 10; } for (; i < L.length; i++) await point(c, L[i], () => { flyOn(L[i], N[i + 1]); return talk(c.t, N[i + 1], { tight: true, min: .5 }); }); if (after) await c.talk(after); }
// 곁의 작은 숫자(11~20). 보여 주기만 한다
const side = (B, k) => { let e = B.num; if (k < 11) { if (e) { e.remove(); B.num = null; } return; } if (!e) e = B.num = mk('div', 'nnum', B.cx, B.bottom + 34); e.textContent = k; };
export const basketAt = (thing, x, y, w = 190) => { const e = card('num.basket', x, y, { w, cls: 'thing nbasket', z: 600 }); e.insertAdjacentHTML('beforeend', `<span class="nload">${kit.face('num.' + thing).repeat(3)}</span>`); return e; };

// way: put(조림이를 누름) · fetch(조림이가 하나씩 물어다 놓음) · bag(종을 누름). r.start 개가 이미 놓여 있으면 거기서부터(하나 더 주세요)
export async function basket(c, r, way) {
  const { t } = c, n = r.n, cap = r.frame === 'twenty' ? 20 : 10, from = r.start || 0, f = 'num.' + r.thing; await J.place(...DOG.left, t);
  const B = board(cap), [bx, by] = at('hold', way === 'bag' ? .3 : .5, .42), S = basketAt(r.thing, bx, by), G = gtag(wordOf(f), bx, by + 124), note = r.order === 'digit' || r.order === 'dots' ? noteCard(n, r.order) : null, fin = way === 'bag' ? card('toy.bakery.deskbell', ...at('hold', .8, .5), { w: 156, cls: 'thing', z: 700 }) : dogHit(), finSay = way === 'bag' ? UI.bagTap : UI.tapDog;
  let got = onBoard(B, r.thing, from), last = null, told = false; got.forEach((e) => { e._in = 0; });
  // 마지막 것 위에 놓이는 누를 자리(칸이 작아도 넉넉하게)
  const setLast = () => { if (last) last.remove(); last = null; if (got.length > from) { const e = got.at(-1); last = mk('button', 'nback', e._x, e._y); last.style.width = last.style.height = pc(118); last._x = e._x; last._y = e._y; last.setAttribute('aria-label', '다시 바구니로'); } };
  const back = async () => { const e = got.pop(); setLast(); sfx('pop'); move(e, bx, by); side(B, got.length); if (got.length < 10) B.els[0].classList.remove('full10'); await J.wait(.3, t); e.remove(); };
  const add = async (fast) => {
    const k = got.length; if (k >= cap) { F.wobble(S); return; } const e = card(f, bx, by - 30, { w: B.w * .86, tag: 'div', cls: 'thing nit', z: 640 }); e._fh = B.w * .42; e._pw = 20; e._ph = 22; got.push(e); if (last) { last.remove(); last = null; }
    if (way === 'fetch') { J.dog.s = -.1; J.dog.flip = 1; } sfx(way === 'bag' ? 'paper' : 'pop'); void e.offsetWidth; move(e, B.P[k].x, B.P[k].y); side(B, k + 1); setLast(); c.fast = fast; const s = c.count(k + 1, e); await Promise.all([J.wait(fast ? .22 : .3, t), s]); c.fast = false; if (k === 9 && cap > 10) await B.flash(t);
  };
  if (note) glow(note, true); if (from) { await c.enter(); await countBoard(c, B, got); } await c.ask(); if (note) glow(note, false);
  for (;;) {
    const k = got.length; if (way !== 'bag') fin.classList.toggle('ready', k > from); if (k === n && !told && (c.demo || c.mode === 'together' || c.misses)) { told = true; if (c.demo) await c.talk(finSay); else c.say(finSay); }
    if (c.demo && k < n && k - from >= 2) { S.classList.add('press'); await add(true); S.classList.remove('press'); continue; }      // 보여 주기: 두 번은 손이 누르고, 나머지는 이어서
    const e = await c.pick([S, ...(last ? [last] : []), ...(k > from ? [fin] : [])], k < n ? S : k > n ? last : fin, { pause: .1 });
    if (e === S) { await add(); continue; } if (e === last) { await back(); told = false; continue; }
    if (way === 'bag') sfx('bell'); if (k === n) break;
    await c.wrong(); while (got.length > n) await back(); await countBoard(c, B, got); told = false; c.again();
  }
  fin.classList.remove('ready'); if (last) last.remove(); await quiet(t); if (way === 'fetch') await J.hopUp(t, 70); if (from) await countBoard(c, B, got); B.els.forEach((e) => glow(e, true)); if (n >= 10) B.els[0].classList.add('full10'); await c.talk(r.after || ALL[n]); await c.right(true); leave(got, B.els, B.num, S, G, note, fin);
}

// 놓인 것을 조림이 발이 하나씩 짚는다. 아이가 조림이를 누를 때마다 하나(보여 주기는 세 번 누르고 이어서)
export async function pawCount(c, L, B) {
  const { t } = c, fin = dogHit(); fin.classList.add('ready'); let i = 0; 
  while (i < L.length) { if (!(c.demo && i > 2)) await c.pick([fin], fin, { quiet: i > 0, pause: .1 }); if (B && i === 0 && L.length > 10) { await B.flash(t); fly(N[10], B.P[2].x, B.top - 6); await talk(t, N[10], { tight: true, min: .5 }); i = 10; continue; } const e = L[i], k = ++i; J.dog.s = -.08; await point(c, e, () => { flyOn(e, N[k]); return talk(t, N[k], { tight: true, min: .3 }); }); }
  fin.remove(); J.dog.s = 0;
}
// 여섯 안쪽은 한 줄, 여섯부터는 판에
export function setOut(r, n, z = 'play') {
  if (r.frame) { const cap = r.frame === 'twenty' ? 20 : 10, B = board(cap, z); return { B, L: onBoard(B, r.thing, n), G: gtag(wordOf('num.' + r.thing), B.cx, B.bottom + 36), gone: B.els }; }
  const P = lay(z, Math.max(1, n + (r.room || 0)), { w: 118, gap: 26, v: .42 }), M = mk('div', 'nmat', at(z)[0], P[0].y); M.style.width = pc(840); M.style.height = pc(190); return { P, L: P.slice(0, n).map((p) => { const e = card('num.' + r.thing, p.x, p.y, { w: p.w, tag: 'div', cls: 'thing', z: 500 }); e._fh = p.w / 2; return e; }), G: gtag(wordOf('num.' + r.thing), at(z)[0], P[0].y + 124), gone: [M] };
}
const cards = (c, r) => { const O = two(r.opts, (k) => `num.${r.card}.${k}`, 'hold', { w: 200 }); O.C.forEach((e) => e.classList.add('inn')); return O; };
// 카드를 고른다. 틀리면 그 카드의 수를 말하고 다시 센다
export async function choose(c, O, R, hint) { for (;;) { const e = await c.pick(O.C, R); if (e === R) break; await name(c, e); await c.wrong(); await hint(); c.again(); } glow(R, true); leave(O.C.filter((e) => e !== R)); await name(c, R); }
export async function howmany(c, r) {
  const { t } = c, S = setOut(r, r.n); await J.place(...DOG.left, t); await c.ask(); await quiet(t); await pawCount(c, S.L, S.B); const O = cards(c, r), R = O.of(r.ans); c.line = r.say; if (c.demo) await c.talk(r.say); else c.again();
  await choose(c, O, R, () => (S.B ? countBoard(c, S.B, S.L) : recount(c, S.L))); await c.talk(r.after || ALL[r.n]); await c.right(true); leave(S.L, S.G, S.gone, O.C);
}
// 하나 더(놓인다) · 하나 덜(조림이가 먹는다). 놓인 수는 아이가 센다
export async function change(c, r) {
  const { t } = c, up = r.kind === 'plus1', n = r.n, S = setOut({ ...r, room: up ? 1 : 0 }, n), spot = (i) => (S.B ? S.B.P[i] : S.P[i]), w = S.B ? S.B.w * .86 : 118; await J.place(...DOG.left, t); await c.ask(); await quiet(t); await J.wait(.2, t); let ghost = null;
  if (up) { const p = spot(n), e = card('num.' + r.thing, p.x, 150, { w, tag: 'div', cls: 'thing nit', z: 640 }); e._fh = w / 2; e.style.opacity = 0; void e.offsetWidth; e.style.opacity = 1; move(e, p.x, p.y); sfx('pop'); S.L.push(e); flyOn(e, N[1]); glow(e, true); await J.wait(.7, t); }
  else { const e = S.L.pop(), p = spot(n - 1); ghost = mk('div', 'nghost', p.x, p.y); ghost.style.width = ghost.style.height = pc(w * .8); flyOn(e, N[1]); const [mx, my] = J.point(.86, .42); move(e, mx, my); await J.wait(.45, t); J.dog.s = .12; sfx('pop'); leave(e); J.setSprite('laugh', .1); await J.wait(.5, t); }
  const O = cards(c, r), R = O.of(r.ans); if (!c.demo) c.again(); else await J.wait(.3, t);
  await choose(c, O, R, () => (S.L.length ? (S.B ? countBoard(c, S.B, S.L) : recount(c, S.L)) : c.talk('하나도 없어!'))); await c.talk(r.after); await c.right(true); leave(S.L, S.G, S.gone, O.C, ghost);
}
// 조림이가 틀리게 셌다. 조림이를 눌러 하나씩 같이 다시 센다
export async function fixFrame(c, r) {
  const { t } = c, S = setOut(r, r.n); await J.place(...DOG.left, t); await c.enter(); await fastBarks(c, r.jorim, S); const d = dotsCard(r.jorim); await J.wait(.4, t); await c.ask(); await quiet(t); await pawCount(c, S.L, S.B); reface(d, 'num.dots.' + r.n); sfx('pop'); await c.talk(r.after); await c.right(true); leave(S.L, S.G, S.gone, d);
}
async function fastBarks(c, n, S) { if (n > 10) { await S.B.flash(c.t); await talk(c.t, '멍', { tight: true, min: .3 }); S.B.els[0].classList.remove('full10'); return barks(c, n - 10, S.L.slice(10).length ? S.L.slice(10) : S.L); } return barks(c, n, S.L); }
export async function teachFrame(c, r) {
  const { t } = c, S = setOut(r, r.n); await J.place(...DOG.left, t); await c.enter(); await fastBarks(c, r.jorim, S); const d = dotsCard(r.jorim), ok = r.jorim === r.n, check = () => countBoard(c, S.B, S.L); sfx('pop'); await J.wait(.4, t);
  await yesNo(c, ok, check); if (!ok) { J.setSprite('sit2', .06, .15); await J.wait(.3, t); } await check(); if (!ok) { reface(d, 'num.dots.' + r.n); sfx('pop'); } await c.talk(r.after); await c.right(true); leave(S.L, S.G, S.gone, d);
}

// 열씩 줄 세운 둘 가운데 많은(적은) 쪽. 끝이 어디까지 갔는지가 보인다
const SAY = { more: '이쪽이 더 많아', less: '이쪽이 더 적어' };
export function strips(thing, a, b, z, tagn = 'button') { return [a, b].map((n, i) => { const rows = Math.max(a, b) > 10 ? 2 : 1, h = Math.min((z[3] - z[2]) / 2 - 24, rows > 1 ? 190 : 132), [x, y] = at(kit.band(z, i, 2)), e = card('', x, y, { w: 836, h, tag: tagn, cls: 'nrow nstrip' }); e.innerHTML = '<span class="ngrid">' + Array.from({ length: rows * 10 }, (_, k) => `<span>${k < n ? kit.face('num.' + thing) : ''}</span>`).join('') + '</span>'; e._n = n; e._pw = -20; e._ph = 30; e.over = (m) => e.querySelectorAll('.ngrid>span').forEach((x, k) => x.classList.toggle('ex', k >= m && k < n)); return e; }); }
export const relTag = (k, e, line = SAY[k]) => gtag(relWord(k), 332, e._y, { line });
export async function compareLines(c, r) {
  const { t } = c, E = strips(r.thing, r.a, r.b, [352, 1240, 146, 646]), R = E[r.ans === 'a' ? 0 : 1], G = [gtag(wordOf('num.' + r.thing), at('side')[0], 682)], lo = Math.min(r.a, r.b), over = (on) => E.forEach((e) => e.over(on ? lo : 99)); await J.place(...DOG.left, t); await c.ask();
  for (;;) { const e = await c.pick(E, R); if (e === R) break; await c.wrong(); over(true); await J.wait(1.2, t); over(false); c.again(); }
  glow(R, true); over(true); G.push(relTag(r.ask, R)); await point(c, R, () => c.talk(SAY[r.ask])); await c.right(true); leave(E, G);
}
// 조림이가 줄 하나를 가리키며 「이쪽이 더 많아」 · 둘을 가리키며 「둘이 똑같아」 한다
export async function claimLines(c, r) {
  const { t } = c, same = r.claim === 'same', q = 5 + Math.floor(Math.random() * 5), [lo, hi] = kit.shuffle([[6, 9], [7, 10], [5, 8], [6, 8]])[0], flip = Math.random() < .5, differ = same ? !r.right : true, a = !differ ? q : flip ? hi : lo, b = !differ ? q : flip ? lo : hi;
  const E = strips(r.thing, a, b, [352, 1240, 142, 432], 'div'), more = E[a > b ? 0 : 1], less = E[a > b ? 1 : 0], T = same ? E : [r.claim === 'more' ? more : less], P = r.right || same ? T : [T[0] === E[0] ? E[1] : E[0]], G = [gtag(wordOf('num.' + r.thing), at('play')[0], 452)], line = same ? '둘이 똑같아' : SAY[r.claim], tell = (L, s) => (L.length > 1 ? point(c, L[0], () => point(c, L[1], () => c.talk(s))) : point(c, L[0], () => c.talk(s)));
  await J.place(...DOG.left, t); await c.enter(); await tell(P, line); P.forEach((e) => glow(e, true)); const m = Math.min(a, b), check = async () => { E.forEach((e) => e.over(m)); await J.wait(1, t); }; await yesNo(c, r.right, check); P.forEach((e) => glow(e, false)); await check();
  if (same && !r.right) { G.push(relTag('more', more)); await tell([more], SAY.more); } else { G.push(same ? gtag(relWord('same'), 332, (E[0]._y + E[1]._y) / 2, { line: '둘이 똑같아' }) : relTag(r.claim, T[0])); await tell(T, r.after); } await c.right(true); leave(E, G);
}
// 하나도 없는 접시
export async function none(c, r, fill) {
  const { t } = c, E = [r.a, r.b].map((n, i) => { const e = card('', [574, 1018][i], 410, { w: 400, h: 330, cls: 'nplate' }); if (n) fill(e, r.thing, n); return e; }), R = E[r.ans === 'a' ? 0 : 1], G = [gtag(wordOf('num.' + r.thing), at('cue')[0], at('cue')[1]), gtag(wordOf('num.plate'), at('side')[0], 640)]; await J.place(...DOG.left, t); await c.ask();
  for (;;) { const e = await c.pick(E, R); if (e === R) break; await c.wrong(); glow(e, true); await J.wait(.5, t); glow(e, false); c.again(); } glow(R, true); await point(c, R, () => c.talk(r.after)); await c.right(true); leave(E, G);
}
