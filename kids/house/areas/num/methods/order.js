// 차례와 종류(2 · 3단계): 수의 징검돌(앞으로 · 거꾸로) · 빠진 것 · 계단 · 몇째 돌(m12) · 몇째 친구(m04) · 몇째 서랍(m05) · 종류가 다른 하나(m10) · 카드끼리 짝(m02)
import { F, J, kit, N, RN, NTH, UI, lay, at, card, move, mk, glow, sfx, leave, pop, dogHit, DOG, talk, quiet, recount, point, two, tag, gtag, fly, wordOf, name, hasLine } from './ctx.js';
import { board, onBoard, countBoard } from './frame.js';
const pc = F.pc, STONE = /^(red|blue|yellow|big|small)$/, SAY = { kung: '쿵', jjak: '짝', sit: '앉아', jump: '뛰어' };
// 여섯까지는 한 줄, 그보다 길면 두 줄. unit 이 있으면 마디가 줄 끝에서 끊긴다
export function grid(n, unit = 0) {
  if (n <= 6) return lay('play', n, { w: 128, gap: 18, v: .5 }); const per = unit ? Math.ceil(n / 2 / unit) * unit : Math.ceil(n / 2), w = Math.min(128, Math.floor(880 / per) - 16), [cx, cy] = at('play'), g = w + 16;
  return Array.from({ length: n }, (_, i) => ({ x: cx + (i % per - (per - 1) / 2) * g, y: cy + (i < per ? -.5 : .5) * (w + 20), w }));
}
const hole = (p) => card('', p.x, p.y, { w: p.w, tag: 'div', cls: 'hole' }), opts3 = (s, f) => { const O = two(s.opts, f, 'hold', { w: 188 }); O.C.forEach((e) => e.classList.add('inn')); return O; };
const say = (f, n) => (f === 'digit' ? RN[n] : N[n]), flyAt = (e, w) => fly(w, e._x, e._y - (e._fh || 60) - 12);
// 수의 돌을 seq 의 차례로 건넌다. 거꾸로면 끝에 로켓이 뜬다
export async function count(c, r) {
  const { t } = c, Q = r.seq, f = (k) => `num.${r.face}.${k}`, P = grid(Q.length), E = P.map(hole), down = Q[0] > Q.at(-1); await J.want(['jump'], t); await J.place(...DOG.left, t); await c.ask();
  for (const [i, s] of r.steps.entries()) {
    const auto = c.demo && i > 2, O = auto ? null : opts3(s, f), R = auto ? null : O.of(s.ans), w = say(r.face, s.ans); glow(E[i], true);
    if (auto) await J.wait(.1, t); else { for (;;) { const e = await c.pick(O.C, R, { quiet: c.mode === 'together' && i > 0, pause: .1 }); if (e === R) break; await name(c, e); await c.wrong(); for (let q = 0; q < i; q++) await point(c, E[q], () => { flyAt(E[q], say(r.face, Q[q])); return talk(t, say(r.face, Q[q]), { tight: true, min: .35 }); }); c.again(); } sfx('pop'); move(R, P[i].x, P[i].y); leave(O.C.filter((e) => e !== R)); await J.wait(.3, t); R.remove(); }
    E[i].remove(); E[i] = card(f(s.ans), P[i].x, P[i].y, { w: P[i].w, tag: 'div' }); E[i]._fh = P[i].w / 2; pop(E[i]); flyAt(E[i], w); await Promise.all([auto ? null : J.hopUp(t, 70), talk(t, w, { tight: true, min: .35 })]);
  }
  await quiet(t); if (Q.length < 7) await recount(c, E, null, Q.map((n) => say(r.face, n))); else for (const e of E) { kit.hopEl(e); sfx('pop'); await J.wait(.12, t); }
  if (down) { const K = card('num.rocket', ...at('hold', .5, .5), { w: 220, tag: 'div', cls: 'thing' }); pop(K); await J.wait(.5, t); K.classList.add('nblast'); sfx('spark'); await J.wait(1, t); K.remove(); } await c.right(true); leave(E);
}
// 줄 가운데 빈 곳: 수(seq · miss)나 무늬(row · miss_at)
export async function gap(c, r) {
  const { t } = c, num = !!r.seq, L = r.seq || r.row, m = num ? L.indexOf(r.miss) : r.miss_at, f = (k) => (num ? `num.${r.face}.${k}` : 'num.' + k), P = grid(L.length, r.unit && r.unit.length), s = r.steps[0], put = (k, p) => { const e = card(f(k), p.x, p.y, { w: p.w, tag: 'div', cls: num ? '' : STONE.test(k) ? 'thing' : 'nstone' }); e._fh = p.w / 2; return e; }, E = L.map((k, i) => (i === m ? hole(P[i]) : put(k, P[i])));
  const read = async (all) => { for (const [i, k] of L.entries()) { if (i === m && !all) { glow(E[i], true); await J.wait(.5, t); glow(E[i], false); continue; } await point(c, E[i], async () => { if (num) { flyAt(E[i], say(r.face, k)); await talk(t, say(r.face, k), { tight: true, min: .3 }); } else { sfx('pop'); await J.wait(.28, t); } }); } };
  await J.place(...DOG.left, t); await c.enter(); await read(); glow(E[m], true); await c.ask(); const O = opts3(s, f), R = O.of(s.ans); for (;;) { const e = await c.pick(O.C, R); if (e === R) break; await name(c, e); await c.wrong(); await read(); glow(E[m], true); c.again(); }
  sfx('pop'); move(R, P[m].x, P[m].y); leave(O.C.filter((e) => e !== R)); await J.wait(.35, t); R.remove(); E[m].remove(); E[m] = put(s.ans, P[m]); pop(E[m]); if (!num) await name(c, E[m]); await read(true); await c.right(true); leave(E);
}
// 블록 계단. 다음 계단은 몇 칸일까
export async function stairs(c, r) {
  const { t } = c, S = r.shown, s = r.steps[0], n = S.length + 1, max = Math.max(...S, s.ans, ...s.opts), h = Math.min(40, Math.floor(262 / max)), w = 116, base = 430, X = (i) => at('play')[0] + (i - (n - 1) / 2) * (w + 12), col = (k, i, cls = '') => { const e = mk('div', 'nstair ' + cls, X(i), base - k * h / 2, '<i></i>'.repeat(k)); e.style.width = pc(w); e.style.height = pc(k * h); e._x = X(i); e._y = base - k * h / 2; e._fh = k * h / 2; e._pw = 20; e._ph = 0; return e; }, w2 = (k) => say(r.face, k);
  const E = []; await J.place(...DOG.left, t); await c.enter(); for (const [i, k] of S.entries()) { E.push(col(k, i)); pop(E[i]); flyAt(E[i], w2(k)); await talk(t, w2(k), { tight: true, min: .45 }); } const H = col(s.ans > S.at(-1) ? S.at(-1) + 1 : Math.max(1, S.at(-1) - 1), S.length, 'empty'); H.innerHTML = '<b>?</b>'; H.style.height = pc(h * 3); H.style.top = (base - h * 1.5) / 7.2 + '%'; H.innerHTML = ''; await c.ask();
  const O = opts3(s, (k) => `num.${r.face}.${k}`), R = O.of(s.ans), climb = async () => { for (const [i, k] of S.entries()) await point(c, E[i], () => { flyAt(E[i], w2(k)); return talk(t, w2(k), { tight: true, min: .4 }); }); }; for (;;) { const e = await c.pick(O.C, R); if (e === R) break; await name(c, e); await c.wrong(); await climb(); c.again(); }
  glow(R, true); leave(O.C.filter((e) => e !== R)); H.remove(); E.push(col(s.ans, S.length)); E.at(-1).classList.add('ngrow'); sfx('pop'); await J.wait(.6, t); await climb(); await point(c, E.at(-1), () => { flyAt(E.at(-1), w2(s.ans)); return talk(t, w2(s.ans), { tight: true, min: .5 }); }); await c.right(true); leave(E, O.C);
}
// 셋째 돌까지 가 보자: 돌을 누르면 한 칸, 그 돌에서 조림이
export async function nthStone(c, r) {
  const { t } = c, P = lay('play', r.of, { w: 134, gap: 32, v: .56 }), E = P.map((p) => { const e = card('num.stone', p.x, p.y, { w: p.w, cls: 'thing' }); e._fh = 58; return e; }), fin = dogHit(); let k = 0, told = false; const foot = mk('div', 'npaw nfoot', 300, P[0].y, kit.Art.html('paw')); foot.style.opacity = 0; await J.place(...DOG.left, t); await c.ask();
  const step = (i) => { k = i; foot.style.opacity = i ? 1 : 0; if (i) move(foot, P[i - 1].x, P[i - 1].y - 12); E.forEach((e, q) => e.classList.toggle('nwent', q < i)); fin.classList.toggle('ready', i === r.k && (c.mode !== 'alone' || c.misses > 0)); };
  const nth = async (i) => { step(i); sfx('pop'); flyAt(E[i - 1], NTH[i]); await (c.demo ? talk(t, NTH[i], { tight: true, min: .5 }) : Promise.all([J.wait(.25, t), talk(t, NTH[i], { tight: true })])); };
  for (;;) {
    if (k === r.k && !told && c.mode !== 'alone') { told = true; if (c.demo) await c.talk(UI.tapDog); else c.say(UI.tapDog); }
    const want = k === r.k ? fin : k < r.k ? E[k] : E[r.k - 1], e = await c.pick([...E, ...(k ? [fin] : [])], want, { quiet: c.mode === 'together' && k > 0, pause: .1 });
    if (e === fin) { if (k === r.k) break; await c.wrong(); step(0); for (let i = 1; i <= r.k; i++) { step(i); flyAt(E[i - 1], NTH[i]); await talk(t, NTH[i], { tight: true, min: .5 }); } step(0); await J.wait(.3, t); c.again(); continue; }
    const i = E.indexOf(e) + 1; if (i === k + 1 || i <= k) await nth(i); else F.wobble(e);      // 건너뛰지는 못한다. 지나온 돌로는 돌아올 수 있다
  }
  fin.classList.remove('ready'); await quiet(t); await point(c, E[k - 1], () => { flyAt(E[k - 1], NTH[k]); return talk(t, NTH[k], { min: .6 }); }); await J.hopUp(t, 90); await c.right(true); leave(E, foot, fin);
}
// 줄에서 몇째: 왼쪽이 앞(깃발). 두 자리(세 자리)만 눌린다
export async function nthFriend(c, r) {
  const { t } = c, P = lay('play', r.row.length, { w: 136, gap: 26, v: .62 }).map((p) => ({ ...p, x: p.x + 34 })), E = r.row.map((k, i) => { const e = card('num.' + k, P[i].x, P[i].y, { w: P[i].w, tag: r.opts.includes(i + 1) ? 'button' : 'div', cls: 'thing' }); e._fh = 66; return e; }), flag = card('num.flag', P[0].x - 118, P[0].y - 10, { w: 92, tag: 'div', cls: 'thing' }), line = mk('div', 'nline', P[2].x, P[0].y + 78); await J.place(...DOG.left, t); await c.ask();
  const B = r.opts.map((i) => E[i - 1]).sort((a, b) => a._x - b._x), R = E[r.ans - 1], run = async (to) => { glow(flag, true); await J.wait(.3, t); glow(flag, false); for (let i = 0; i < to; i++) await point(c, E[i], () => { flyAt(E[i], NTH[i + 1]); return talk(t, NTH[i + 1], { tight: true, min: .5 }); }); }; B.forEach((e) => e.classList.add('twk2'));
  for (;;) { const e = await c.pick(B, R); if (e === R) break; await c.wrong(); await run(r.ans); c.again(); } B.forEach((e) => e.classList.remove('twk2')); glow(R, true); await run(r.ans); R._y -= 26; move(R, R._x, R._y); await point(c, R, () => { flyAt(R, NTH[r.ans]); return talk(t, NTH[r.ans], { min: .6 }); }); await c.right(true); leave(E, flag, line);
}
// 다섯 칸 서랍장(위가 첫째)
export async function drawers(c, r) {
  const { t } = c, h = 98, y0 = 206, x = at('side')[0], box = mk('div', 'ncase', x, y0 + (r.of - 1) * (h + 6) / 2), E = Array.from({ length: r.of }, (_, i) => { const on = r.opts.includes(i + 1), e = card('', x, y0 + i * (h + 6), { w: 520, h, tag: on ? 'button' : 'div', cls: 'ndraw' + (on ? ' can' : '') }); e.innerHTML = '<i></i>'; e._pw = 190; e._ph = 8; return e; }), G = gtag(wordOf('num.drawer'), ...at('cue')); box.style.width = pc(560); box.style.height = pc(r.of * (h + 6) + 22);
  const f2 = (i) => fly(NTH[i + 1], x - 350, E[i]._y), run = async (to) => { for (let i = 0; i < to; i++) await point(c, E[i], () => { f2(i); return talk(t, NTH[i + 1], { tight: true, min: .5 }); }); }, open = async (e, art) => { e.classList.add('nout'); e.innerHTML = `<span>${art ? kit.face('num.' + art).repeat(3) : ''}</span>`; sfx('paper'); await J.wait(.5, t); }; await J.place(...DOG.left, t); await c.ask();
  const B = r.opts.map((i) => E[i - 1]), R = E[r.ans - 1]; for (;;) { const e = await c.pick(B, R); if (e === R) break; await open(e); await c.wrong(); e.classList.remove('nout'); e.innerHTML = '<i></i>'; await run(r.ans); c.again(); }
  await open(R, 'treat'); if (r.ans > 1) await run(r.ans); else await point(c, R, () => { f2(0); return talk(t, NTH[1], { min: .6 }); }); await c.right(true); leave(E, box, G);
}
// 종류가 다른 하나. 셋 가운데 둘만 눌린다
export async function odd(c, r) {
  const { t } = c, P = lay('side', r.row.length, { w: 220, gap: 46, v: .5 }), E = r.row.map((k, i) => tag(card('num.' + k, P[i].x, P[i].y, { w: P[i].w, tag: r.opts.includes(i) ? 'button' : 'div' }), undefined, { q: true })), R = E[r.ans], B = r.opts.map((i) => E[i]).sort((a, b) => a._x - b._x), all = async () => { for (const e of E) await point(c, e, () => name(c, e)); }; await J.place(...DOG.left, t); await c.enter(); await all(); B.forEach((e) => e.classList.add('twk2')); await c.ask();
  for (;;) { const e = await c.pick(B, R); if (e === R) break; await name(c, e); await c.wrong(); const S = E.filter((x) => x !== R); S.forEach((x) => glow(x, true)); await J.wait(.8, t); S.forEach((x) => glow(x, false)); c.again(); } B.forEach((e) => e.classList.remove('twk2')); glow(R, true); sfx('pop'); move(R, R._x, R._y - 90); await name(c, R, { min: .6 }); await c.right(true); leave(E);
}
// 가운데 카드 하나(숫자 · 점 · 손가락이나 판에 놓인 것)와 같은 수
export async function cards(c, r) {
  const { t } = c, h = r.hold, f = (k) => `num.${r.card}.${k}`; await J.place(...DOG.left, t); let H, B = null, L = [], G = null;
  if (h.card) H = tag(card(`num.${h.card}.${h.n}`, ...at('play'), { w: 236, tag: 'div', cls: 'made' })); else { B = board(10, 'play', { v: .44 }); L = onBoard(B, h.thing, h.n); G = gtag(wordOf('num.' + h.thing), B.cx, B.bottom + 32); }
  const O = two(r.opts, f, 'hold', { w: 200 }), R = O.of(r.ans); await c.ask(); const num = (k) => (k && H ? name(c, H) : null);
  for (;;) { const e = await c.pick(O.C, R); if (e === R) break; await name(c, e); await c.wrong(); if (B) await countBoard(c, B, L); else { glow(H, true); await num(h.n); for (let i = 1; i <= Math.min(h.n, 5) && h.n < 6; i++) { fly(N[i], H._x + 220, H._y); await talk(t, N[i], { tight: true, min: .4 }); } glow(H, false); } c.again(); }
  leave(O.C.filter((e) => e !== R)); sfx('pop'); if (H) { const [x, y] = at('play'); move(H, x - 136, y); move(R, x + 136, y); await J.wait(.5, t); glow(H, true); J.sparks(x, y - 110); } glow(R, true); await name(c, R, { min: .5 }); await c.right(); leave(H, R, L, B && B.els, G);
}
void SAY; void hasLine;
