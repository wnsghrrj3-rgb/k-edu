// 가르기와 모으기(3단계): split 마음대로 가르기 · splitq 가려진 쪽 · join 모으기(m03) · bond 짝 찾기(m02) · shareFrame 열까지 똑같이 나누기(m03)
// 「더하기」 「빼기」와 식은 없다. 세는 이름으로 「둘하고 셋!」
import { F, J, kit, N, UI, lay, at, card, move, mk, glow, sfx, leave, pop, dogHit, DOG, talk, quiet, recount, point, dotsCard, two, tag, gtag, wordOf, relWord, fly, soft } from './ctx.js';
import { board, onBoard, choose, countBoard } from './frame.js';
const pc = F.pc, LX = 567, RX = 1025, and = (a, b) => `${N[a]}하고 ${N[b]}!`, size = (e, w) => { e.style.width = e.style.height = pc(w); e.style.setProperty('--w', pc(w)); e._fh = w / 2; };
const tray = (x, y, w, h, tagn = 'div') => { const e = card('', x, y, { w, h, tag: tagn, cls: 'nrow ntray' }); e.style.zIndex = 320; return e; };
// 접시 안의 자리: 다섯까지는 셋과 둘, 그보다 많으면 다섯씩 두 줄
const inside = (p, i, k, w) => { const per = w > 100 ? 3 : 5, R = Math.ceil(k / per), row = Math.floor(i / per), n = Math.min(per, k - row * per); return [p._x + (i % per - (n - 1) / 2) * (w + 4), p._y + (row - (R - 1) / 2) * (w + 2)]; };
const both = (a, b, y) => [gtag(N[a], LX, y, { cls: 'fin' }), gtag(N[b], RX, y, { cls: 'fin' })];

// 마음대로 가르기. 다섯까지는 물건을 누르면 왼쪽으로, 한 번 더 누르면 오른쪽으로. 여섯부터는 접시를 누르면 판의 것이 하나씩 그 접시로(누를 것이 여섯을 넘지 않게). 다 나누면 조림이를 누른다
export async function split(c, r, mem) {
  const { t } = c, n = r.total, few = n < 6, f = 'num.' + r.thing; await J.place(...DOG.left, t); const B = few ? null : board(10, 'play', { v: .34, w: 92 }), T = [LX, RX].map((x) => { const e = tray(x, 582, 440, 240, few ? 'div' : 'button'); e._it = []; return e; }), P = few ? lay('play', n, { w: 118, gap: 20, v: .3 }) : B.P, base = few ? 116 : 80, G = [gtag(wordOf(f), at('play')[0], few ? 330 : 386), gtag(N[n], ...at('cue', .5, .3))];
  const L = Array.from({ length: n }, (_, i) => { const e = card(f, P[i].x, P[i].y, { w: base, tag: few ? 'button' : 'div', cls: 'thing nit', z: 640 }); e._h = P[i]; e._at = -1; e._fh = base / 2; e._pw = 22; e._ph = 24; return e; }), fin = dogHit(), set = () => T.forEach((p) => p._it.forEach((e, i) => move(e, ...inside(p, i, p._it.length, base))));
  const go = async (e, s) => { if (e._at >= 0) T[e._at]._it = T[e._at]._it.filter((x) => x !== e); e._at = s; T[s]._it.push(e); sfx('pop'); set(); await J.wait(.28, t); }, pool = () => L.filter((e) => e._at < 0), ready = () => !pool().length && T.every((p) => p._it.length); await c.ask();
  const plan = mem.last && mem.total === n ? (mem.last % (n - 1)) + 1 : Math.max(1, Math.floor(n / 2)); let told = false;      // 보여 주기와 빛나는 곳이 가는 가름
  for (;;) {
    const Q = pool(), k = T[0]._it.length, ok = ready(); fin.classList.toggle('ready', ok); if (ok && !told && c.mode !== 'alone') { told = true; if (c.demo) await c.talk(UI.tapDog); else c.say(UI.tapDog); }
    let want = ok ? fin : few ? (Q[0] || (T[0]._it.length > plan ? T[0]._it[0] : T[1]._it[0])) : Q.length ? T[k < plan ? 0 : 1] : T[T[0]._it.length ? 0 : 1]; if (few && !ok && !Q.length) want = L[0]; if (few && Q.length && c.demo && k >= plan) want = Q[0];
    // 다섯까지: 왼쪽에 다 모였으면 하나를 한 번 더 누르게 한다. 접시가 하나 비면 조림이를 눌러도 끝나지 않는다
    const e = await c.pick([...(few ? L : Q.length ? T : [T[0]._it.length ? T[0] : T[1]]), ...(Q.length ? [] : [fin])], want, { pause: .1, quiet: c.mode === 'together' && k > 0 });
    if (e === fin) { if (ready()) break; const z = T.find((p) => !p._it.length); F.wobble(z); glow(z, true); await J.hmm(t); glow(z, false); c.again(); continue; }
    if (few) { const s = e._at < 0 ? 0 : 1 - e._at; await go(e, s); if (c.demo && T[0]._it.length > plan) { await J.wait(.2, t); await F.showTap(e._x, e._y, t); await go(e, 1); } }
    else if (Q.length) await go(Q[0], T.indexOf(e)); else await go(e._it.at(-1), 1 - T.indexOf(e));      // 한쪽에 다 몰렸으면 하나를 건너 보낸다
  }
  fin.classList.remove('ready'); await quiet(t); let a = T[0]._it.length;
  if (!c.demo && mem.total === n && mem.last === a && n > 2) {      // 앞 판과 같은 가름: 조림이가 하나를 옮겨 보인다(몸짓만)
    await tell(c, T, a, n - a); await J.hmm(t); const s = a > 1 ? 0 : 1, e = T[s]._it.at(-1); await point(c, e, () => J.wait(.4, t)); await go(e, 1 - s); a = T[0]._it.length; }
  const W = await tell(c, T, a, n - a, true); mem.last = a; mem.total = n; mem.said = and(a, n - a); await c.right(true); leave(L, T, G, W, fin, B && B.els);
}
async function tell(c, T, a, b, keep) { const n = a + b; for (const p of T) if (n < 6) await recount(c, p._it); else { glow(p, true); await J.wait(.2, c.t); await talk(c.t, N[p._it.length], { tight: true, min: .4 }); glow(p, false); } const W = both(a, b, 438); await c.talk(and(a, b)); if (!keep) W.forEach((e) => e.remove()); return W; }

// 가려진 쪽: 왼쪽에 a 개가 보이고 나머지는 바구니 아래. 모두 몇인지는 위의 점 카드
export async function hidden(c, r) {
  const { t } = c, n = r.total, b = n - r.a, hand = r.thing === 'hand'; await J.place(...DOG.left, t); const d = dotsCard(n);
  if (hand) return hands(c, r, d); const f = 'num.' + r.thing, y = 272, T = [LX, RX].map((x) => tray(x, y, 430, 220)), put = (p, k) => { const w = k > 5 ? 74 : k > 3 ? 94 : 100; return Array.from({ length: k }, (_, i) => { const e = card(f, 0, 0, { w: k > 5 ? 74 : w, tag: 'div', cls: 'thing nit', z: 500 }); const per = k > 5 ? 5 : 3, R = Math.ceil(k / per), row = Math.floor(i / per), q = Math.min(per, k - row * per); move(e, p._x + (i % per - (q - 1) / 2) * (w + 6), p._y + (row - (R - 1) / 2) * (w + 2)); e._fh = w / 2; e._pw = 20; e._ph = 22; return e; }); };
  const A = put(T[0], r.a), H = put(T[1], b), V = card('num.cover', RX, y, { w: 250, tag: 'div', cls: 'thing', z: 620 }), G = gtag(wordOf(f), LX, y + 138); H.forEach((e) => { e.style.opacity = 0; }); V.style.setProperty('--w', pc(235)); await c.ask(); const O = two(r.opts, (k) => `num.${r.card}.${k}`, 'hold', { w: 196 }), R = O.of(r.ans); O.C.forEach((e) => e.classList.add('inn'));
  // 보이는 것부터 이어 세어, 바구니를 톡톡 짚으며 모두가 될 때까지 간다
  await choose(c, O, R, async () => { for (const [i, e] of A.entries()) await point(c, e, () => { fly(N[i + 1], e._x, e._y - e._fh - 14); return talk(t, N[i + 1], { tight: true, min: .4 }); }); for (let i = r.a; i < n; i++) { F.wobble(V); fly(N[i + 1], RX, y - 96); await talk(t, N[i + 1], { tight: true, min: .5 }); } });
  sfx('paper'); V.classList.add('nopen'); H.forEach((e) => { e.style.opacity = 1; glow(e, true); }); await J.wait(.5, t); const W = both(r.a, b, y + 138); G.remove(); await c.talk(r.after); await c.right(true); leave(A, H, T, V, O.C, W, d);
}
// 편 손가락과 접은 손가락
async function hands(c, r, d) {
  const { t } = c, n = r.total, kind = n > 5 ? 'hand2' : 'hand', [x, y] = at('play', .5, .5), H = card(`num.${kind}.${r.a}`, x, y, { w: n > 5 ? 330 : 280, h: 280, tag: 'div', cls: 'made' }), G = [gtag(N[r.a], x - 250, y, {})]; await c.ask(); const O = two(r.opts, (k) => `num.${r.card}.${k}`, 'hold', { w: 196 }), R = O.of(r.ans); O.C.forEach((e) => e.classList.add('inn'));
  const run = async () => { for (let i = r.a + 1; i <= n; i++) { kit.setFace(H, `num.${kind}.${i}`); fly(N[i - r.a], x + 210, y - 30); await talk(t, N[i - r.a], { tight: true, min: .5 }); } };
  await choose(c, O, R, async () => { await run(); await J.wait(.3, t); kit.setFace(H, `num.${kind}.${r.a}`); }); await run(); G.push(gtag(N[n - r.a], x + 250, y, { cls: 'fin' })); await c.talk(r.after); await c.right(true); leave(H, O.C, G, d);
}
// 두 접시를 한 접시로 모은다
export async function join(c, r) {
  const { t } = c, n = r.a + r.b, y = 268, f = 'num.' + r.thing; await J.place(...DOG.left, t); const T = [LX, RX].map((x) => tray(x, y, 430, 220)), w = Math.max(r.a, r.b) > 6 ? 72 : 78, L = [r.a, r.b].flatMap((k, s) => Array.from({ length: k }, (_, i) => { const e = card(f, 0, 0, { w: 78, tag: 'div', cls: 'thing nit', z: 500 }); size(e, w); const R = Math.ceil(k / 5), row = Math.floor(i / 5), q = Math.min(5, k - row * 5); move(e, T[s]._x + (i % 5 - (q - 1) / 2) * 82, T[s]._y + (row - (R - 1) / 2) * 84); e._pw = 20; e._ph = 22; return e; })), G = [gtag(wordOf(f), at('play')[0], 424)];
  await c.ask(); await quiet(t); let B = null; const M = r.frame ? (B = board(10, 'play', { v: .42, w: 92 })).P : lay('play', n, { w: 96, gap: 24, v: .42 }); if (B) B.els.forEach((e) => { e.style.zIndex = 300; }); else B = null; const one = r.frame ? null : tray(at('play')[0], M[0].y, 700, 190); leave(T); sfx('pop'); L.forEach((e, i) => { move(e, M[i].x, M[i].y); }); await J.wait(.7, t);
  const O = two(r.opts, (k) => `num.${r.card}.${k}`, 'hold', { w: 196 }), R = O.of(r.ans); O.C.forEach((e) => e.classList.add('inn')); if (!c.demo) c.again(); await choose(c, O, R, () => (B ? countBoard(c, B, L) : recount(c, L))); await c.talk(r.after); await c.right(true); leave(L, one, B && B.els, O.C, G);
}
// 모여서 total 이 되는 짝. 틀리면 동그라미 줄에서 든 만큼을 채우고 남은 칸을 센다
export async function bond(c, r) {
  const { t } = c, n = r.total, h = r.hold.n, cf = (k) => `num.${r.card}.${k}`; await J.place(...DOG.left, t); const d = dotsCard(n), H = tag(card(`num.${r.hold.card}.${h}`, 686, 244, { w: 196, tag: 'div', cls: 'made' })), X = card('', 906, 244, { w: 196, tag: 'div', cls: 'hole' }), bar = mk('div', 'nbond', at('play')[0], 398, '<i></i>'.repeat(n)), I = [...bar.children]; I.forEach((e, i) => e.classList.toggle('a', i < h)); await c.ask(); glow(X, true);
  const O = two(r.opts, cf, 'hold', { w: 196 }), R = O.of(r.ans); O.C.forEach((e) => e.classList.add('inn')); const hint = async () => { for (let i = h; i < n; i++) { I[i].classList.add('b'); fly(N[i - h + 1], I[i].getBoundingClientRect ? at('play')[0] + (i - (n - 1) / 2) * 52 : 0, 352); await talk(t, N[i - h + 1], { tight: true, min: .4 }); } };
  await choose(c, O, R, async () => { await hint(); await J.wait(.4, t); I.forEach((e) => e.classList.remove('b')); }); glow(X, false); sfx('pop'); X.remove(); move(R, 890, 244); move(H, 702, 244); await J.wait(.5, t); I.forEach((e, i) => e.classList.toggle('b', i >= h)); J.sparks(796, 160); await c.talk(r.after); await c.right(true); leave(H, R, bar, d);
}
// 열까지 똑같이 나누기: 판의 것이 접시를 누를 때마다 하나씩
export async function shareFrame(c, r) {
  const { t } = c, n = r.total, half = n / 2, f = 'num.' + r.thing; await J.place(...DOG.left, t); const B = board(10, 'play', { v: .34, w: 92 }), L = onBoard(B, r.thing, n), T = [LX, RX].map((x) => { const e = tray(x, 582, 440, 240, 'button'); e._it = []; return e; }), G = [gtag(wordOf(f), at('play')[0], 390)], set = () => T.forEach((p) => p._it.forEach((e, i) => move(e, ...inside(p, i, p._it.length, 104)))); let mid = [...L], turn = 0; await c.ask();
  for (;;) {
    while (mid.length) { const less = [...T].sort((a, b) => a._it.length - b._it.length)[0], e = await c.pick(T, c.demo ? T[turn++ % 2] : less, { pause: .05, quiet: c.mode === 'together' && mid.length < n }), it = mid.shift(); e._it.push(it); size(it, 96); it.style.zIndex = 820; set(); sfx('pop'); await Promise.all([J.wait(.3, t), c.count(e._it.length, it)]); }
    if (T.every((p) => p._it.length === half)) break; await quiet(t); await c.wrong(); const big = T.find((p) => p._it.length > half); while (big._it.length > half) { const it = big._it.pop(); size(it, B.w * .86); mid.push(it); const q = B.P[mid.length - 1]; move(it, q.x, q.y); } set(); await J.wait(.5, t); c.again();
  }
  await quiet(t); for (const p of T) await recount(c, p._it); T.forEach((p) => glow(p, true)); G.push(gtag(relWord('same'), 796, 452, { line: '둘이 똑같아' })); await c.talk('둘이 똑같아'); await c.right(true); leave(T, L, B.els, G);
}
void soft; void pop;
