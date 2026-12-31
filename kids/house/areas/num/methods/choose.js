// 고르는 놀이: 짝 맞추기(m02) · 징검다리(m12) · 고쳐 주기(m10, 줄) · 시키기(m07) · 견주기(m16) · 똑같이 나누기(m03) · 그림책 장면(m19) · 조림이 가르치기(m20, 조림이의 말) · 박자 두드리기(m15)
// 보기는 늘 둘. 놓이는 자리는 섞는다
import { grid } from './order.js';
import { F, J, kit, N, lay, at, card, move, mk, glow, sfx, leave, pop, DOG, Z, talk, quiet, recount, point, yesNo, two, tag, gtag, fly, flyOn, wordOf, relWord, name, hasLine } from './ctx.js';
const pc = F.pc, face = (k) => 'num.' + k, SAY = { woof: '멍', meow: '야옹', kung: '쿵', jjak: '짝', sit: '앉아', jump: '뛰어' }, STONE = /^(red|blue|yellow|big|small)$/, look = (k) => (STONE.test(k) ? 'thing' : '');
export const SHAPE = (k) => (/^(circle|ball|plate|cookie|button|o\..+)$/.test(k) ? 'circle' : /^(triangle|t\..+)$/.test(k) ? 'triangle' : /^(square|book|towel|s\..+)$/.test(k) ? 'square' : '');

// 짝 맞추기: 가운데 하나, 아래에 후보 둘
export async function match(c, r) {
  const { t } = c, g = typeof r.hold === 'object', cf = (k) => (g ? `num.${r.card}.${k}` : face(k)); await J.place(...DOG.left, t);
  const [x, y] = at('play'), H = card(g ? '' : face(r.hold), x, y, { w: g ? 380 : 220, h: g ? 250 : 220, tag: 'div', cls: 'made' }); if (g) fill(H, r.hold.thing, r.hold.n); else tag(H); const G = g ? gtag(wordOf(face(r.hold.thing)), x, y + 154) : null; const O = two(r.opts, cf, 'hold', { w: 200 }), R = O.of(r.ans); await c.ask();
  for (;;) { const e = await c.pick(O.C, R); if (e === R) break; await name(c, e); await c.wrong(); if (g) for (let i = 1; i <= r.hold.n; i++) { hot(H, i - 1); fly(N[i], x + 250, y); await talk(t, N[i], { tight: true, min: .5 }); } hot(H, -1); c.again(); }
  leave(O.C.filter((e) => e !== R), G); sfx('pop'); move(H, x - 170, y); move(R, x + (g ? 170 : 90), y); await J.wait(.5, t); glow(H, true); glow(R, true); J.sparks(x, y - 110); await name(c, R, { min: .5 }); await c.right(); leave(H, R);
}
// 여럿이 놓인 그림: 접시에 흩어 놓기 · 한 줄로 세우기
const AT = { 1: [[50, 50]], 2: [[34, 46], [66, 56]], 3: [[50, 28], [32, 64], [68, 64]], 4: [[33, 32], [67, 32], [33, 68], [67, 68]], 5: [[50, 50], [26, 34], [74, 34], [30, 72], [70, 72]] };
export function fill(e, thing, n, row, ex = 99) { e.innerHTML = `<span class="nset">${Array.from({ length: n }, (_, i) => { const [x, y] = row ? [11 + i * 19.5, 50] : AT[n][i]; return `<span class="${i >= ex ? 'ex' : ''}" style="left:${x}%;top:${y}%;width:${row ? 12.5 : 22}%">${kit.face(face(thing))}</span>`; }).join('')}</span>`; }
const hot = (e, k) => e.querySelectorAll('.nset>span').forEach((x, i) => x.classList.toggle('ex', i === k));

// 줄 하나: 놓인 것들과 빈자리
const row = (n, o = {}, unit) => n > 6 ? grid(n, unit) : lay('play', n, { w: 128, gap: 18, v: .5, ...o }), slot = (k, p) => card(face(k), p.x, p.y, { w: p.w, tag: 'div', cls: look(k) || 'nstone' }), hole = (p) => card('', p.x, p.y, { w: p.w, tag: 'div', cls: 'hole' });
const show = async (c, e, k, w = .4) => { glow(e, true); kit.hopEl(e); if (SAY[k]) await talk(c.t, SAY[k], { tight: true, min: w }); else { sfx('pop'); await J.wait(w, c.t); } glow(e, false); };
// 징검다리: 놓인 것 다음에 올 것 · 점 하나 돌부터 차례로
export async function stones(c, r) {
  const { t } = c, cnt = r.kind === 'count', key = (k) => (cnt ? 'dots.' + k : k), S = r.shown || [], L = S.length + r.steps.length, P = row(L, {}, r.unit && r.unit.length); await J.want(['jump'], t); await J.place(...DOG.left, t);
  const E = P.map((p, i) => { const e = i < S.length ? slot(S[i], p) : hole(p); e.style.opacity = i < S.length ? 0 : 1; return e; }), K = [...S]; await c.enter(); for (const [i, k] of S.entries()) { E[i].style.opacity = 1; pop(E[i]); await show(c, E[i], k, .35); }
  await c.ask();
  for (const [i, s] of r.steps.entries()) {
    const j = S.length + i, O = two(s.opts, (k) => face(key(k)), 'hold', { w: 180, gap: s.opts.length > 2 ? 90 : 150 }), R = O.of(s.ans); O.C.forEach((e) => e.classList.add('inn')); glow(E[j], true); if (i && !cnt && c.mode !== 'demo') c.again();
    for (;;) { const e = await c.pick(O.C, R); if (e === R) break; await name(c, e); await c.wrong(); for (let q = 0; q < j; q++) await show(c, E[q], cnt ? '' : K[q], .3); c.again(); }
    glow(E[j], false); K.push(s.ans); sfx('pop'); move(R, P[j].x, P[j].y); leave(O.C.filter((e) => e !== R)); await J.wait(.4, t); E[j].remove(); R.remove(); E[j] = cnt ? card(face(key(s.ans)), P[j].x, P[j].y, { w: P[j].w, tag: 'div' }) : slot(s.ans, P[j]); pop(E[j]); const w = cnt ? N[s.ans] : SAY[s.ans]; await Promise.all([J.hopUp(t, 80), w ? talk(t, w, { tight: true }) : null]);
  }
  await quiet(t); if (cnt) await recount(c, E); else for (const [i, e] of E.entries()) await show(c, e, K[i], .28); await c.right(true); leave(E);
}
// 고쳐 주기: 줄에서 틀린 하나. 두 자리만 눌린다
const fixed = (r) => r.unit ? r.unit[r.ans % r.unit.length] : r.row[r.ans >= 2 ? r.ans - 2 : r.ans + 2];
export async function fixRow(c, r) {
  const { t } = c, P = row(r.row.length, {}, r.unit && r.unit.length), E = r.row.map((k, i) => card(face(k), P[i].x, P[i].y, { w: P[i].w, tag: r.opts.includes(i) ? 'button' : 'div', cls: look(k) || 'nstone' })); await J.place(...DOG.left, t); await c.enter(); for (const [i, k] of r.row.entries()) await show(c, E[i], k, .3);
  const B = r.opts.map((i) => E[i]).sort((a, b) => a._x - b._x), R = E[r.ans]; B.forEach((e) => e.classList.add('twk2')); await c.ask();
  for (;;) { const e = await c.pick(B, R); if (e === R) break; await c.wrong(); for (const [i, k] of r.row.entries()) { await show(c, E[i], k, .3); if (i === r.ans) break; } c.again(); }
  B.forEach((e) => e.classList.remove('twk2')); await swap(c, r, E); await c.right(true); leave(E);
}
async function swap(c, r, E) { const e = E[r.ans], k = fixed(r); await point(c, e, () => c.talk('여기가 틀렸어')); sfx('pop'); kit.setFace(e, face(k)); e.className = e.className.replace(/\b(thing|nstone)\b/, look(k) || 'nstone'); pop(e); await J.wait(.4, c.t); for (const [i, x] of E.entries()) await show(c, x, i === r.ans ? k : r.row[i], .26); }
// 시키기: 조림이가 넷을 해 보이고, 다섯째에 올 몸짓 단추를 누른다
const act = async (k, t) => { if (k === 'jump') await J.hopUp(t, 120); else { J.setSprite('sit2', .08, -.16); await J.wait(.35, t); J.setSprite('sit0', .12); await J.wait(.2, t); } };
export async function next(c, r) {
  const { t } = c, P = row(r.seq.length + 1, { w: 122 }), ans = r.seq.at(-2), E = P.map((p, i) => (i < r.seq.length ? slot(r.seq[i], p) : hole(p))); E.slice(0, -1).forEach((e) => { e.style.opacity = 0; }); await J.want(['jump', 'sit2'], t); await J.place(...DOG.left, t); await c.enter();
  const play = async () => { for (const [i, k] of r.seq.entries()) { E[i].style.opacity = 1; glow(E[i], true); await Promise.all([talk(t, SAY[k], { tight: true }), act(k, t)]); glow(E[i], false); } }; await play();
  const O = two(r.cmds, face, 'hold', { w: 180 }), R = O.of(ans); O.C.forEach((e) => e.classList.add('inn')); glow(E.at(-1), true); await c.ask(); for (;;) { const e = await c.pick(O.C, R); if (e === R) break; await name(c, e); await c.wrong(); await play(); c.again(); }
  glow(R, true); const p = P.at(-1); E.at(-1).remove(); E.push(slot(ans, p)); pop(E.at(-1)); await Promise.all([talk(t, SAY[ans]), act(ans, t)]); await c.right(true); leave(E, O.C);
}

// 견주기: 두 접시. 고르고 나면(또는 헷갈리면) 두 줄로 세워 끝을 본다
const PL = [{ x: .24, y: .5 }, { x: .76, y: .5 }];
function pair(c, thing, a, b, lined, z, h, tag = 'button') {
  const E = [a, b].map((n, i) => { const [x, y] = lined ? at(kit.band(z, i, 2)) : at(z, PL[i].x, PL[i].y), e = card('', x, y, { w: lined ? 800 : 400, h: lined ? 140 : h, tag, cls: lined ? 'nrow' : 'nplate' }); fill(e, thing, n, lined); e._n = n; return e; });
  E.line = async (ex) => { E.forEach((e, i) => { const [x, y] = at(kit.band(z, i, 2)); e.classList.replace('nplate', 'nrow'); e.style.width = pc(800); e.style.height = pc(tag === 'div' ? 108 : 140); fill(e, thing, e._n, true, ex ? Math.min(a, b) : 99); move(e, x, y); e._pw = -20; }); await J.wait(.6, c.t); }; return E;
}
const REL = { more: '이쪽이 더 많아', less: '이쪽이 더 적어', same: '둘이 똑같아' };
// 맞게 고른 쪽의 왼쪽에 「많다」 「적다」
const says = (k, e) => gtag(relWord(k), 338, e._y, { line: REL[k] });
export async function compare(c, r) {
  const { t } = c, z = [Z.side[0], Z.side[1], 170, 650], E = pair(c, r.thing, r.a, r.b, r.lined, z, 330), G = [gtag(wordOf(face(r.thing)), at('side')[0], 678)], R = E[r.ans === 'a' ? 0 : 1]; await J.place(...DOG.left, t); await c.ask();
  for (;;) { const e = await c.pick(E, R); if (e === R) break; await c.wrong(); await E.line(true); await J.wait(.6, t); c.again(); }
  glow(R, true); await E.line(true); if (r.count) for (const e of E) { for (let i = 0; i < e._n; i++) { hot(e, i); fly(N[i + 1], 330, e._y); await talk(t, N[i + 1], { tight: true, min: .5 }); } hot(e, -1); await J.wait(.3, t); } G.push(says(r.ask, R)); await point(c, R, () => c.talk(REL[r.ask])); await c.right(true); leave(E, G);
}
// 조림이가 「이쪽이 더 많아」 하고 가리킨다. right 가 거짓이면 틀리게 가리킨다
export async function claim(c, r) {
  if (r.claim === 'pattern') return claimRow(c, r); const { t } = c, same = r.claim === 'same', [lo, hi] = kit.shuffle([[1, 4], [2, 4], [2, 5], [3, 5]])[0], k = 2 + Math.floor(Math.random() * 3), flip = Math.random() < .5, a = same ? k : flip ? hi : lo, b = same ? k : flip ? lo : hi;
  const E = pair(c, r.thing, a, b, false, 'play', 270, 'div'), T = same ? E : [E[(r.claim === 'more') === (a > b) ? 0 : 1]], F1 = r.right ? T : same ? [E[flip ? 0 : 1]] : E.filter((e) => e !== T[0]), said = r.right || !same ? REL[r.claim] : REL.more, G = [gtag(wordOf(face(r.thing)), at('play')[0], 453)]; E.forEach((e) => { e._ph = 70; e._pw = 90; }); await J.place(...DOG.left, t); await c.enter();
  const tell = (L, s) => (L.length > 1 ? point(c, L[0], () => point(c, L[1], () => c.talk(s))) : point(c, L[0], () => c.talk(s))); await tell(F1, said); F1.forEach((e) => glow(e, true)); await yesNo(c, r.right, () => E.line(true)); F1.forEach((e) => glow(e, false)); if (!r.right) J.setSprite('sit2', .06, .15);
  await E.line(true); G.push(same ? gtag(relWord('same'), 338, (E[0]._y + E[1]._y) / 2, { line: REL.same }) : says(r.claim, T[0])); await tell(T, r.after); await c.right(true); leave(E, G);
}
async function claimRow(c, r) {
  const { t } = c, q = r.from, P = row(q.row.length, {}, q.unit && q.unit.length), E = q.row.map((k, i) => card(face(k), P[i].x, P[i].y, { w: P[i].w, tag: 'div', cls: look(k) || 'nstone' })), bad = r.right ? q.ans : q.opts.find((i) => i !== q.ans); await J.place(...DOG.left, t); await c.enter(); const run = async () => { for (const [i, k] of q.row.entries()) await show(c, E[i], k, .3); };
  await run(); await point(c, E[bad], () => c.talk('여기가 틀렸어')); glow(E[bad], true); await yesNo(c, r.right, run); glow(E[bad], false); await swap(c, q, E); await c.right(true); leave(E);
}
// 똑같이 나누기: 접시를 누르면 가운데 것이 하나씩 그 접시로 간다
export async function share(c, r) {
  const { t } = c, n = r.total, half = n / 2, M = lay('play', n, { w: 128, gap: 30, v: .4 }), T = lay('hold', 2, { w: 340, h: 214, gap: 90 }).map((p) => { const e = card('', p.x, p.y, { w: p.w, h: p.h, cls: 'nplate' }); e._it = []; return e; }), all = M.map((p) => card('num.' + r.thing, p.x, p.y, { w: p.w, tag: 'div', cls: 'thing' })); let mid = [...all], turn = 0; const G = [gtag(wordOf('num.' + r.thing), at('play')[0], 410)];
  const set = () => T.forEach((p) => p._it.forEach((e, i) => { const k = p._it.length, per = Math.min(k, 2), rw = Math.floor(i / 2), one = k - rw * 2 >= 2 ? 2 : k - rw * 2; move(e, p._x + (i % 2 - (one - 1) / 2) * 100 * (per > 1 ? 1 : 0), p._y - 6 + (k > 2 ? (rw - .5) * 84 : 0)); e.style.zIndex = 820; })); await J.place(...DOG.left, t); await c.ask();
  for (;;) {
    while (mid.length) { const less = T.filter((p) => p._it.length < half), e = await c.pick(T, c.demo ? T[turn++ % 2] : less.sort((a, b) => a._it.length - b._it.length)[0], { pause: .1 }), it = mid.shift(); e._it.push(it); it.style.width = it.style.height = pc(96); it.style.setProperty('--w', pc(96)); set(); sfx('pop'); it._fh = 40; await Promise.all([J.wait(.3, t), c.count(e._it.length, it)]); }
    if (T.every((p) => p._it.length === half)) break; await quiet(t); await c.wrong(); const big = T.find((p) => p._it.length > half); while (big._it.length > half) { const it = big._it.pop(), i = mid.length; mid.push(it); move(it, M[i].x, M[i].y); } set(); await J.wait(.5, t); c.again();
  }
  await quiet(t); for (const p of T) { await recount(c, p._it.map((e) => { e._pw = 20; e._ph = 22; return e; })); await J.wait(.25, t); } T.forEach((p) => glow(p, true)); G.push(gtag(relWord('same'), ...at('hold'), { line: REL.same })); await c.talk(REL.same); await c.right(true); leave(T, all, G);
}
// 그림책 장면: 점 넷을 눌러 보고, 물음 둘. 물을 때는 둘만 반짝이고 눌린다
const ASK = { circle: '동그란 걸 찾아 봐', triangle: '세모난 걸 찾아 봐', square: '네모난 걸 찾아 봐' };
// 둘째 물음의 말: 이름으로 묻는 줄이 있으면 그것, 없으면 모양으로
const again = (k, nameOf) => [`${nameOf(k)} 눌러 봐`, `${nameOf(k)} 찾아 봐`].find(hasLine) || ASK[SHAPE(k)] || '하고 싶은 것을 눌러 봐';
export async function scene(c, r, nameOf) {
  const { t } = c, E = lay([Z.side[0], Z.side[1], 150, 700], 4, { w: 200, per: 2, gap: 200, gy: 54 }).map((p, i) => { const e = card(face(r.spots[i]), p.x, p.y, { w: p.w, cls: 'thing' }); e._k = r.spots[i]; e._d = mk('div', 'twk', p.x + 70, p.y - 70); e._d.style.zIndex = 840; return e; }); await J.place(...DOG.left, t); await c.enter(); if (c.demo) { await c.talk(kit.UI.demo); c.shown = 1; } let left = [...E]; c.line = '하고 싶은 것을 눌러 봐'; if (!c.demo) c.say(c.line);
  while (left.length) { const e = await c.pick(E.filter((x) => left.includes(x)), left[0], { quiet: true, pause: .1 }); left = left.filter((x) => x !== e); e._d.remove(); glow(e, true); tag(e); await talk(t, nameOf(e._k), { min: .5, tight: true }); glow(e, false); }
  for (const [i, q] of r.asks.entries()) {
    const B = E.filter((e) => q.opts.includes(e._k)), R = B.find((e) => e._k === q.ans); E.forEach((e) => { const on = B.includes(e); e.style.opacity = on ? 1 : .3; e.classList.toggle('twk2', on); }); c.shown = 1; await c.ask(i ? again(q.ans, nameOf) : r.say);
    for (;;) { const e = await c.pick(B, R); if (e === R) break; await c.wrong(nameOf(e._k)); c.again(); } glow(R, true); J.sparks(R._x, R._y - 90); await talk(t, nameOf(q.ans), { min: .6 }); glow(R, false);
  }
  E.forEach((e) => { e.style.opacity = 1; e.classList.remove('twk2'); }); await c.right(true); leave(E);
}
// 박자 두드리기: 북을 n 번 · 쿵 짝 따라 치기. 치다가 멈추면 센다. 덜 쳤을 때는 재촉하지 않고 기다린다
export async function drum(c, r) {
  const { t } = c, pat = r.pattern ? [...r.pattern, ...r.pattern] : null, n = pat ? pat.length : r.n, D = lay([Z.side[0], Z.side[1], 270, 708], pat ? 2 : 1, { w: pat ? 270 : 340, gap: 120 }).map((p, i) => { const e = card(face(i ? 'jjak' : 'kung'), p.x, p.y, { w: p.w, cls: 'thing drum' }); e._k = i ? 'jjak' : 'kung'; return tag(e); }), bar = mk('div', 'beats', ...at('play', .5, .16), ''); await J.place(...DOG.left, t);
  const draw = (k, g = 0) => { bar.innerHTML = Array.from({ length: Math.max(k, g) }, (_, i) => `<i class="${i < k ? 'on' : ''}${pat && pat[i] === 'jjak' ? ' sm' : ''}"></i>`).join(''); }, of = (i) => (pat ? D.find((e) => e._k === pat[i]) : D[0]), hit = (e) => { e.classList.remove('hitd'); void e.offsetWidth; e.classList.add('hitd'); sfx(e._k === 'jjak' ? 'tak' : 'drum'); J.dog.s = -.08; }, w = (i) => (pat ? SAY[pat[i]] : N[i + 1]), up = (i) => { if (!pat) fly(N[i + 1], D[0]._x + 250, D[0]._y - 60); };
  const play = async (hand) => { for (let i = 0; i < n; i++) { if (hand) await F.showTap(of(i)._x, of(i)._y, t); draw(i + 1, n); hit(of(i)); up(i); await talk(t, w(i), { tight: true, min: .55 }); } };
  await c.ask(); if (pat && !c.demo) { await quiet(t); await play(); await J.wait(.5, t); c.again(); }
  if (c.demo) await play(true); else for (;;) {
    let k = 0, ok = true; const help = c.help ? n : 0; draw(0, help);
    while (k < n) { const e = await c.pick(D, of(k), { quiet: c.mode === 'together' && k > 0 }); hit(e); if (e !== of(k)) { ok = false; break; } draw(++k, help); c.say2 = pat ? talk(t, SAY[e._k], { tight: true }).catch(() => {}) : (up(k - 1), c.count(k)); await J.wait(.12, t); }
    // 다 치고 나서 손을 멈추는지 본다(두 번 숨 쉴 만큼). 더 치면 「같이 해 보자」
    if (ok && !pat && !window.__auto) ok = !(await new Promise((res) => { const h = () => fin(true), tm = setTimeout(() => fin(false), 1800 / J.speed), fin = (v) => { clearTimeout(tm); D[0].removeEventListener('pointerdown', h); res(v); }; D[0].addEventListener('pointerdown', h); })); F.chk(t); if (ok) break;
    await c.wrong(); await play(); await J.wait(.4, t); c.again();
  }
  await quiet(t); draw(n); bar.classList.add('beatok'); if (!pat && !c.demo) await play(); await c.right(true); leave(D, bar);
}
