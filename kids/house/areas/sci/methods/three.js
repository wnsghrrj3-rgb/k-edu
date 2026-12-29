// 자연과 과학 3단계(잎새)의 놀이 방법. 앞 단계의 방법을 그대로 쓰고, 이 단계에 새로 온 모양(차례 놓기 · 고쳐 주기 · 저울 · 물에 넣기 · 들어 보기 · 화분 키우기)만 여기 있다.
// 지키는 것: 먼저 해 보고, 결과가 눈에 보인 뒤에 말(after)이 온다. 미리 고르는 판(뜰까 · 어느 쪽이 내려갈까)은 다시 묻지 않는다. 까닭은 말하지 않는다
import { F, J, kit, glow, wobble, sfx, mk, lay, move, leave, shuffle, at, Z, RULE, pic, pcard, pput, jump, nameOf, soundOf, tokSound, paper, cutTell, wordOf, tag } from '../sci.js';
import { METHODS as M2, BOX, bins } from './two.js';
import { FIG, figure, yesno, by, tw, hop } from './index.js';
import { tub, box, fade, FLOATS } from '../parts/tub.js';
import { scale, ANIMAL, sized } from '../parts/scale.js';
import { pot } from '../parts/pot.js';
const SIDE = Z.side, CX = 796, HOLD = Z.hold, BECOME = { 'apple.seed': 'appletree', acorn: 'o.tree', 's.seed': 's.flower', 'melon.seed': 'watermelon' }, floats = (k) => FLOATS.includes(k), PAIRS = { 'box.float': 'box.sink', 'box.sink': 'box.float', 'box.day': 'box.night', 'box.night': 'box.day' };
Object.assign(BOX, { day: 'sky.day', night: 'sky.night', float: 'ic.float', sink: 'ic.sink', heavy: 'ic.heavy', light: 'ic.light' });
FIG.plant = { w: 556, at: { 'p.root': [.5, .84], 'p.stem': [.5, .61], 'p.leaf': [.72, .41, .28], 'p.flower': [.5, .167] } };
const gone = (B) => B.flatMap((b) => [b._l, b._tag, b]), missed = (c) => { c.misses++; F.miss(); };
const oops = async (t, line, c) => { F.turn('jo'); J.setSprite('sit1', .1); J.dog.s = .08; if (line) await c.tell(line); else await J.wait(.5, t); F.chk(t); J.setSprite('sit0', .14); };

// ── 맞은 뒤의 한 장면
// 물에 넣어 본다
async function inWater(c, k, say) {
  const { t } = c, T = tub(CX, 440, 540, 400), I = pcard(k, CX, 200, { w: 170, tag: 'div', cls: 'thing' }); [T.e, T.back, I].forEach(fade); await J.wait(.5, t);
  await T.dunk(t, I, k, 0, 1, 170); await c.after(say); F.chk(t); await J.wait(.45, t); leave(I, T.els());
}
// 조림이가 물어 들어 본다: 무거우면 끙끙 조금만, 가벼우면 폴짝
async function heave(c, e, heavy) {
  const { t } = c;
  if (heavy) { J.setSprite('sit1', .12); J.dog.lean = -.05; e.classList.add('strain'); for (let i = 0; i < 3; i++) { J.dog.s = i % 2 ? .05 : -.06; await J.wait(.36, t); } e.classList.remove('strain'); J.dog.lean = 0; sfx('thud'); J.setSprite('sit0', .14); await J.wait(.2, t); }
  else { J.setSprite('laugh', .1); sfx('boing'); e.classList.add('floaty'); J.dog.s = -.06; await J.wait(1.05, t); e.classList.remove('floaty'); J.setSprite('sit0', .14); }
}
async function lifted(c, k, say) { const { t } = c, I = sized(pcard(k, 480, 560, { w: 230, tag: 'div', cls: 'thing' })); fade(I); await J.wait(.45, t); await heave(c, I, /무거/.test(say)); await c.after(say); F.chk(t); await J.wait(.4, t); leave(I); }
// 씨앗이 다 자란 모습이 된다
async function become(c, a, b, say) {
  const { t } = c, G = pot(a, CX, 380, 400, { grow: 1 }), A = tag(wordOf(a), CX, 634); fade(G.e); await J.wait(.6, t); const said = c.after(say); said.catch(() => {}); await J.wait(.3, t); await G.to(t, b); A.remove();
  const B = tag(wordOf(b), CX, 634); await said; F.chk(t); await J.wait(.5, t); leave(G.els(), A, B);
}
// 낮과 밤의 하늘 그림 앞에 그것이 놓인다. 하늘 자체는 크게 다가온다
async function inTime(c, s, k, say) {
  const { t } = c; if (!k) { const B = fade(box(pic(s), CX, 380, 470)), G = tag(wordOf(s), CX, 652); await J.wait(.4, t); jump(B); await c.after(say); F.chk(t); await J.wait(.4, t); return leave(B, G); }
  const B = fade(box(pic(s), CX + 110, 372, 470)), A = fade(box(pic(k), 500, 380, 230)), G = [tag(wordOf(s), CX + 110, 646), tag(wordOf(k), 500, 646)]; B.style.zIndex = 795; A.style.zIndex = 815; await J.wait(.5, t);
  const said = c.after(say); said.catch(() => {}); A.classList.add('hopin'); move(A, CX + 90, 450); sfx('boing'); await J.wait(.5, t); jump(A); await said; F.chk(t); await J.wait(.45, t); leave(A, B, G);
}
function sceneOf(c, r, p, k, say) {
  if (!say || r.figure || r.shown) return null; if (r.try === 'water') return () => inWater(c, k, say); if (r.try === 'lift') return () => lifted(c, k, say);
  for (const [a, b] of [[p, k], [k, p]]) if (a && BECOME[a] === b) return () => become(c, a, b, say); if (p && p.startsWith('d.')) return () => inTime(c, p, k, say);
  if (/^(sky|d)\./.test(k)) return () => inTime(c, k, null, say); const s = /밤/.test(say) ? 'sky.night' : /낮/.test(say) ? 'sky.day' : /아침/.test(say) ? 'd.morning' : ''; return s ? () => inTime(c, s, k, say) : null;
}
const setup = (c, r) => {
  const well0 = c.well; c.well = async (e, k = e._k, o = {}) => {
    const { t } = c, p = r.show || r.hold || r.a || '', say = o.after === undefined ? r.after : o.after, go = sceneOf(c, r, p, k, say); if (!go) return well0(e, k, o);
    glow(e, true); jump(e); await J.wait(.3, t); if (r.play && soundOf(k)) { await c.tell(soundOf(k)); F.chk(t); } glow(e, false); leave(e, [c.extra].flat(9)); c.extra = []; await go(); await J.wait(.2, t);
  };
};

// ── 차례: 놓은 대로 해 보인다. 자라는 것은 화분 하나가 그 차례로 자라고, 하루는 하늘이 그 차례로 바뀐다. 무게는 하나씩 들어 본다
const grows = (k) => /^[gsod]\./.test(k), sheet = (L) => { const k = L[0], live = !k.startsWith('d.'); return pot(live ? null : k, CX, 580, live ? 246 : 232, { of: k }); };
async function perform(c, r, C, L) {
  const { t } = c, G = grows(L[0]) ? sheet(L) : null, n = L.length; if (G) fade(G.e); await J.wait(.3, t);
  for (const [i, k] of L.entries()) {
    const e = by(C, k); glow(e, true); if (G) await G.to(t, k); else { e.classList.add(i === n - 1 ? 'strain' : i ? 'floaty2' : 'floaty'); sfx(i === n - 1 ? 'thud' : 'boing'); }
    await c.after(r.afters[k]); F.chk(t); if (!G) e.classList.remove('strain', 'floaty', 'floaty2'); glow(e, false); await J.wait(RULE.gap * .5, t);
  }
  J.sparks(CX, 500); await J.wait(.3, t); if (G) leave(G.els());
}
// 우스운 장면(2초 안쪽): 처음 어긋난 데까지만 놓은 대로 해 보이고, 쏙 들어간다
async function silly(c, r, L, bad) {
  const { t } = c; F.turn('jo'); if (!grows(L[0])) { const I = box(pic(L[bad]), CX, 580, 180); kit.pop(I); I.classList.add('strain'); sfx('boing'); J.setSprite('laugh', .1); await J.wait(1.1, t); J.setSprite('sit0', .14); leave(I); return; }
  const G = sheet(r.order), S = L.slice(0, bad + 1); if (S.length > 3) S.splice(0, S.length - 3); for (const k of S) await G.to(t, k);
  J.setSprite('laugh', .1); await G.slurp(t, r.order[bad]); wobble(G.e); sfx('boing'); await J.wait(.45, t); J.setSprite('sit0', .14); leave(G.els());
}
const row = (n, y0, y1) => lay([SIDE[0], SIDE[1], y0, y1], n, { w: 158, gap: 24 }), slotBox = (p) => { const e = mk('div', 'thing slotb', p.x, p.y); e.style.width = F.pc(p.w + 8); e.style.height = F.pc(p.h + 8); e._x = p.x; e._y = p.y; return e; };
// 9 차례 놓기: 누르면 앞의 빈칸으로 간다(끌어서 아무 칸에나 놓아도 된다). 놓인 것을 누르면 도로 내려온다. 다 놓고 조림이를 누른다
export async function order(c, r) {
  const { t } = c, L = await c.dog({ nohit: true }), n = r.order.length, S = row(n, 150, 340).map(slotBox); let ks; do ks = shuffle(r.cards); while (ks.every((k, i) => k === r.order[i]));
  const P = row(n, 440, 706), C = ks.map((k, i) => { const e = pput(k, P[i]); e._h = P[i]; return e; }), D = kit.dogHit(), occ = Array(n).fill(null); D.dataset.f = 'dog'; D.classList.add('dogdone'); D.style.display = 'none'; (window.__sci3 = window.__sci3 || []).push({ t: 'order', ks, want: r.order });
  const home = (e) => { const i = occ.indexOf(e); if (i >= 0) occ[i] = null; move(e, e._h.x, e._h.y); }, put = (e, i) => { const was = occ.indexOf(e), o = occ[i]; if (was >= 0) occ[was] = null; if (o && o !== e) { if (was >= 0) { occ[was] = o; move(o, S[was]._x, S[was]._y); } else home(o); } occ[i] = e; move(e, S[i]._x, S[i]._y); sfx('tak'); };
  await c.ask(); let told = false;
  for (;;) {
    const i0 = occ.indexOf(null), full = i0 < 0;
    if (c.demo) { if (full) { D.style.display = ''; D.classList.add('stw'); await c.tell('ui.done'); F.chk(t); await F.showTap(D._x, D._y, t); break; } const e = by(C, r.order[i0]); await J.wait(.15, t); await F.showTap(e._x, e._y, t); put(e, i0); await J.wait(.3, t); continue; }
    D.style.display = full ? '' : 'none'; D.classList.toggle('stw', full); c.q = full ? ['ui.done'] : [r.say]; if (full && !told) { told = true; c.again(); F.nudge(D._x, D._y); }
    const nx = full ? null : by(C, r.order[i0]), next = full ? D : occ.includes(nx) ? C.find((x) => !occ.includes(x)) : nx, lit = c.help && !full; if (lit) glow(next, true); if (lit && c.mode === 'together') F.nudge(next._x, next._y); F.expect(next);
    let g; try { g = await F.grab(full ? [...C, D] : C, C, S, t, (one) => { c.again(); if (one) kit.hopEl(next); }); } finally { F.stopNudge(); C.forEach((e) => { glow(e, false); e.classList.remove('sb'); }); }
    cutTell(); if (g.item !== D) { if (g.to) put(g.item, S.indexOf(g.to)); else if (occ.includes(g.item)) { sfx('pop'); home(g.item); } else if (!full) put(g.item, i0); if (occ.includes(null)) told = false; continue; }
    D.classList.remove('stw'); const got = occ.map((e) => e._k), bad = got.findIndex((k, i) => k !== r.order[i]); if (bad < 0) break;
    missed(c); await silly(c, r, got, bad); occ.slice(bad).forEach(home); D.style.display = 'none'; told = false; await J.wait(.35, t); if (c.misses >= 2) by(C, r.order[bad]).classList.add('sb'); c.q = [r.say]; c.again();
  }
  D.remove(); sfx('spark'); await perform(c, r, C, r.order); await c.good(true); leave(C, S, L);
}
// 10 고쳐 주기: 이웃한 두 장이 바뀌어 있다. 둘 가운데 어느 것을 눌러도 자리를 바꾼다
export async function fix(c, r) {
  const { t } = c, L = await c.dog(), P = row(r.row.length, 170, 400), S = P.map(slotBox), C = r.row.map((k, i) => pput(k, P[i])), W = r.opts.map((i) => C[i]); await c.ask();
  for (;;) {
    const e = await c.pick(C, W); cutTell(); if (W.includes(e)) break; wobble(e); missed(c); F.turn('jo'); await c.tell('ui.fine'); F.chk(t);
    for (const x of C) { glow(x, true); await c.tell(nameOf(x._k)); F.chk(t); glow(x, false); } if (c.misses >= 2) W.forEach((x) => x.classList.add('sb')); await J.wait(.2, t); c.again();
  }
  C.forEach((x) => x.classList.remove('sb')); const [a, b] = W, [ax, bx, y] = [a._x, b._x, a._y]; sfx('paper'); a.style.zIndex = 860; move(a, (ax + bx) / 2, y - 40); move(b, (ax + bx) / 2, y + 60); await J.wait(.4, t); move(a, bx, y); move(b, ax, y); sfx('pop'); await J.wait(.45, t); a.style.zIndex = '';
  await perform(c, r, C, r.right); await c.good(true); leave(C, S, L);
}

// ── 저울: 두 가지를 올리면 무거운 쪽이 내려간다. 자료의 a 가 무거운 쪽. 동물은 시소
const weigh = (c, r, o = {}) => {
  const see = ANIMAL.includes(r.a), k = o.k || 1, S = scale(CX, see ? (o.k ? 330 : 392) : o.k ? 214 : 226, { seesaw: see, k }), ks = shuffle([r.a, r.b]), X = o.X || [CX - 246, CX + 246], I = ks.map((x, i) => sized(pcard(x, X[i], o.y || 616, { w: o.w || 172 })));
  return { S, I, side: ks.indexOf(r.a), heavy: I[ks.indexOf(r.a)], async all(t) { for (const [i, e] of I.entries()) { S.put(e, i); await J.wait(.42, t); } } };
};
// 16 견주기: 하나씩 눌러 올리고, 기운 것을 본 뒤에 고른다
export async function compare(c, r) {
  const { t } = c, L = await c.dog(), W = weigh(c, r), { S, I } = W; let left = [...I]; await c.ask(['ui.puton']);
  while (left.length) { const e = await c.pick(left, left, { quiet: left.length < 2, pause: .15 }); left = left.filter((x) => x !== e); S.put(e, I.indexOf(e)); await J.wait(.35, t); }
  await S.tilt(t, W.side); await J.wait(.2, t); await c.ask([r.say]); const right = by(I, r.ans); await c.choose(I, right); glow(right, true); await c.well(right); await c.good(); leave(I, S.els(), L);
}
// 13 고르기: 저울(미리 맞히기) · 식물의 몸 · 다음 걸음 · 씨앗이 될 것 · 셋 가운데 하나
async function guess(c, r) {
  const { t } = c, L = await c.dog(), W = weigh(c, r), right = by(W.I, r.ans); await c.ask(); const e = await c.pick(W.I, right), good = e === right; glow(e, true); sfx('pop'); if (!good) missed(c); await J.wait(.45, t); glow(e, false);
  await W.all(t); await W.S.tilt(t, W.side); if (!good) await oops(t, '', c); jump(right); glow(right, true); await c.tell(nameOf(r.ans)); F.chk(t); await c.after(r.after); F.chk(t); glow(right, false); await c.good(); leave(W.I, W.S.els(), L);
}
async function next(c, r) {
  const { t } = c, L = await c.dog(), n = r.shown.length, P = row(n + 1, 150, 340), S = slotBox(P[n]), A = r.shown.map((k, i) => pcard(k, P[i].x, P[i].y, { w: P[i].w, tag: 'div', cls: 'made' })), C = lay(HOLD, c.opts.length, { w: 226, gap: 56 }).map((p, i) => pput(c.opts[i], p)), right = by(C, r.ans); S.classList.add('ask'); await c.ask(); await c.choose(C, right);
  leave(C.filter((e) => e !== right)); right.style.zIndex = 860; right.style.transform = `translate(-50%,-50%) scale(${P[n].w / 226})`; move(right, P[n].x, P[n].y); sfx('tak'); await J.wait(.45, t); const G = pot(r.shown[n - 1], CX, 580, 246); fade(G.e); await J.wait(.45, t); glow(right, true); await G.to(t, r.ans); await c.after(r.after); F.chk(t); glow(right, false); await c.good(); leave(G.els(), A, S, right, L);
}
export async function listen(c, r) {
  const { t } = c; if (r.kind === 'scale') return guess(c, r); if (r.shown) return next(c, r); if (!r.figure) return M2.listen(c, r);
  const f = figure('plant', r.opts), L = await c.dog(), right = by(f.H, r.ans); r.opts.forEach(f.lab); tw(f.H, true); await c.ask(); await c.choose(f.H, right); tw(f.H, false); glow(right, true); f.grow(r.ans); await c.after(r.after); F.chk(t); glow(right, false); await c.good(); leave(f.e, f.H, f.labs(), L);
}

// 20 조림이 가르치기: 조림이의 말을 듣고 끄덕 · 도리도리 → 해 보고 확인. 조림이가 틀렸으면 본 것으로 바르게 고른다
const point = (x, y) => mk('div', 'thing pawp tap', x, y, `<svg viewBox="-20 -20 40 60"><g transform="rotate(-38)">${paper()}</g></svg>`);
const nod = async (c, r, YN, retry) => { const right = YN[r.right ? 0 : 1], { t } = c; if (retry) await c.choose(YN, right, { sayOf: () => '' }); else { const e = await c.pick(YN, right); if (e !== right) missed(c); glow(e, true); } sfx('pop'); await J.wait(.4, t); leave(YN); };
const mend = async (c, O, g) => { const m = c.misses; c.misses = 0; await c.ask(['ui.which']); await c.choose(O, g); c.misses += m; };
async function teachScale(c, r, YP) {
  const { t } = c, L = await c.dog(), W = weigh(c, r, { k: .8, X: [434, 1158], y: 330, w: 156 }), cl = by(W.I, r.claim); await c.enter(); J.setSprite('laugh', .1); const p = point(cl._x + 46, cl._y + 122); glow(cl, true); await c.tell('ui.saysheavy'); F.chk(t); J.setSprite('sit0', .14);
  const YN = yesno(YP); YN.forEach(kit.pop); await c.ask([r.say]); c.q = ['ui.saysheavy', r.say]; await nod(c, r, YN); p.remove(); glow(cl, false); await W.all(t); await W.S.tilt(t, W.side); if (!r.right) { await oops(t, '', c); await mend(c, W.I, W.heavy); }
  glow(W.heavy, true); jump(W.heavy); await c.after(r.after); F.chk(t); glow(W.heavy, false); await c.good(true); leave(W.I, W.S.els(), L);
}
async function teachBox(c, r, YP) {
  const { t } = c, L = await c.dog(), wet = r.try === 'water', B = bins(wet ? ['box.float', 'box.sink'] : ['box.day', 'box.night'], [SIDE[0], SIDE[1], 262, 470], { w: 200, h: 200, gap: wet ? 488 : 190 }), T = wet ? tub(CX, 330, 440, 290) : null, good = by(B, r.right ? r.put : PAIRS[r.put]), I = pcard(r.thing, CX, 590, { w: 150, tag: 'div', cls: 'thing' }), cl = wet ? (r.put === 'box.float' ? 'ui.saysfloat' : 'ui.sayssink') : ''; I.style.zIndex = 830; const top = (b) => [b._x, b._y - 136];
  await c.enter(); J.setSprite('laugh', .1); sfx('paper'); move(I, ...top(by(B, r.put))); if (cl) { await c.tell(cl); F.chk(t); } await J.wait(.45, t); J.setSprite('sit0', .14); const YN = yesno(YP); YN.forEach(kit.pop); await c.ask([r.say]); c.q = [cl, r.say]; await nod(c, r, YN, !wet);
  if (wet) { await T.dunk(t, I, r.thing, 0, 1, 130); if (!r.right) await oops(t, floats(r.thing) ? 'ui.floats' : 'ui.sinks', c); } if (!r.right) { if (!wet) move(I, CX, 590); await mend(c, B, good); }
  I.classList.remove('bob'); I.style.zIndex = 830; I.style.transform = ''; move(I, ...top(good)); sfx('pop'); glow(good, true); await J.wait(.45, t); await c.after(r.after); F.chk(t); glow(good, false); await c.good(true); leave(I, gone(B), T ? T.els() : [], L);
}
export async function teach(c, r) {
  const YP = lay([SIDE[0], SIDE[1], 492, 704], 2, { w: 200, gap: 130 }); if (r.kind === 'scale') return teachScale(c, r, YP); if (r.kind === 'cat') return teachBox(c, r, YP); const { t } = c, L = await c.dog(), A = pcard(r.a, 600, 286, { w: 240, tag: 'div', cls: 'made' }); let G = pcard(r.gave, 1110, 580, { w: 240, tag: 'div', cls: 'made' });
  const ar = box('<svg viewBox="0 0 80 60"><path d="M6 30 H66 M46 10 L70 30 L46 50" fill="none" stroke="#ffb01f" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg>', CX, 286, 80, 60); await c.enter(); J.setSprite('laugh', .1); sfx('paper'); move(G, 992, 286); await J.wait(.5, t); J.setSprite('sit0', .14); const YN = yesno(YP); YN.forEach(kit.pop); await c.ask(); await nod(c, r, YN, true);
  if (!r.right) { leave(G); const o = shuffle(r.opts), O = lay(HOLD, o.length, { w: 226, gap: 50 }).map((p, i) => pput(o[i], p)), g = by(O, r.ans); c.inn = 0; await mend(c, O, g); leave(O.filter((x) => x !== g)); move(g, 992, 286); G = g; await J.wait(.45, t); }
  c.extra = [A, ar]; await c.well(G, r.right ? r.gave : r.ans); await c.good(true); leave(A, G, ar, L);
}

// 8 정리하기. 물: 넣어 보는 것이 답이다(틀림이 없다) → 저절로 바구니로. 들어 보기: 조림이가 들어 본 뒤에 아이가 넣는다
const SIDES = [SIDE[0], SIDE[1], 486, 700], WB = { w: 200, h: 200, gap: 488 }, into = async (c, item, to) => { const { t } = c; sfx('pop'); item.classList.remove('bob'); item.style.zIndex = 860; move(item, to._x, to._y - 50); item.style.transform = 'translate(-50%,-50%) scale(.42)'; await J.wait(.4, t); wobble(to); J.sparks(to._x, to._y - 100); };
export async function sort(c, r) {
  if (!r.try) return M2.sort(c, r); const { t } = c, L = await c.dog(), n = r.things.length, wet = r.try === 'water', B = wet ? bins(r.boxes, SIDES, WB) : bins(r.boxes, [500, SIDE[1], 470, 704], { w: 270, h: 226, gap: 90 }), T = wet ? tub(CX, 510, 440, 380, { btn: 1 }) : null, TP = lay([SIDE[0], SIDE[1], 140, 304], n, { w: 158, gap: 26 }), all = r.things.map((k, i) => pput(k, TP[i])); let T0 = [...all]; await c.ask();
  while (T0.length) {
    const item = wet ? (await c.carryTo(T0, [T.e], () => T.e)).item : await c.pick(T0, T0, { quiet: T0.length < n }), k = item._k, home = by(B, r.into[k]); T0 = T0.filter((e) => e !== item); item.style.zIndex = 860;
    if (wet) { await T.dunk(t, item, k, 0, 1, 150); await c.after(r.afters[k]); F.chk(t); await into(c, item, home); }
    else { move(item, 412, 590); await J.wait(.45, t); await heave(c, item, r.into[k] === 'box.heavy'); const m = c.misses; c.misses = 0; await c.choose(B, home, { sayOf: () => nameOf(k) }); c.misses += m; await into(c, item, home); await c.after(r.afters[k]); F.chk(t); }
    item.style.opacity = 0; await J.wait(.25, t);
  }
  await c.good(true); leave(gone(B), all, T ? T.els() : [], L);
}
// 2 짝 맞추기. 물: 넣기 전에 먼저 고르고, 넣어 본다. 생각과 달라도 다시 묻지 않는다
export async function pair(c, r) {
  if (r.try !== 'water') return M2.pair(c, r); const { t } = c, L = await c.dog(), T = tub(CX, 510, 440, 380), B = bins(['box.float', 'box.sink'], SIDES, WB), I = pcard(r.hold, CX, 222, { w: 168, tag: 'div', cls: 'made' }), right = by(B, r.ans); I.style.zIndex = 830; await c.ask(); const e = await c.pick(B, right), good = e === right; if (!good) missed(c); glow(e, true); sfx('pop'); await J.wait(.45, t); glow(e, false);
  await T.dunk(t, I, r.hold, 0, 1, 150); if (!good) await oops(t, floats(r.hold) ? 'ui.floats' : 'ui.sinks', c); await c.after(r.after); F.chk(t); await into(c, I, right); I.style.opacity = 0; await c.good(); leave(I, gone(B), T.els(), L);
}

// 12 징검다리: 연못 위의 셋. 뜨는 것을 밟으면 건너고, 가라앉는 것을 밟으면 그것이 퐁당 내려갔다 올라온다
const POND = '<svg viewBox="0 0 900 590" preserveAspectRatio="none"><path d="M60 40 C240 -10 700 0 830 50 C910 120 905 470 840 540 C700 600 200 600 60 550 C-20 470 -10 120 60 40z" fill="#8fd3f4" stroke="#5aa9dc" stroke-width="7"/><path d="M130 120 q30 -14 60 0 t60 0 M560 90 q30 -14 60 0 t60 0 M660 470 q30 -14 60 0 t60 0 M180 500 q30 -14 60 0 t60 0 M400 300 q26 -12 52 0 t52 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".75"/></svg>';
export async function stepping(c, r) {
  const { t } = c, wet = r.try === 'water', L = await c.dog(), n = r.steps.length, X = n > 1 ? [570, 880] : [720], W = wet ? box(POND, CX - 16, 423, 860, 580) : null, all = []; if (W) W.style.zIndex = 560; let D = L.slice(1); await J.want(['jump'], t);
  const cols = r.steps.map((s, i) => { const o = shuffle(s.opts), C = [226, 414, 602].map((y, k) => pcard(o[k], X[i], y, { w: 212, h: 176, cls: wet ? 'thing onw' : 'stonep stone' })); if (i) C.forEach((e) => { e.style.visibility = 'hidden'; }); all.push(...C); return C; });
  for (const [i, s] of r.steps.entries()) {
    const C = cols[i], right = by(C, s.ans); C.forEach((e) => { e.style.visibility = ''; if (i) kit.pop(e); }); if (i) c.inn = 0; const m = c.misses; c.misses = 0; await c.ask([r.says ? r.says[i] : r.say]);
    for (;;) { const e = await c.pick(C, right); if (e === right) break; if (wet) { sfx('splash'); e.classList.add('dip'); await J.wait(1.1, t); e.classList.remove('dip'); } else wobble(e); await c.slip(nameOf(e._k), right); }
    C.forEach((x) => x.classList.remove('sb')); c.misses += m; leave(C.filter((e) => e !== right), D); D = []; jump(right); await c.tell(nameOf(right._k)); F.chk(t); right.style.zIndex = 420; right.classList.add('on'); right.querySelectorAll('.aword').forEach((x) => x.remove()); move(right, right._x, 606); await J.wait(.35, t); await hop(right._x, 612, t); if (wet) sfx('bubble'); else tokSound(); await J.wait(.25, t); if (i) leave(cols[i - 1]);
  }
  await hop(1170, 640, t); leave(all, W); await c.good(true); leave(L);
}

// 19 그림책 장면: 화분 키우기 · 물에 넣어 보기 · 씨앗이 될 것 · 식물의 몸 · 눌러 보기. 물음 둘은 눌러 본 그 그림에서 고른다
async function growing(c, r, all) {      // 화분 하나. 누를 때마다 물뿌리개가 물을 주고 한 걸음 자란다. 걸음마다의 그림이 아래에 카드로 남는다
  const { t } = c, G = pot(null, CX, 312, 330, { of: r.spots[0] }), B = mk('button', 'fc thing growb', CX, 340), P = row(r.spots.length, 510, 704), C = []; B._x = CX; B._y = 340; B.style.width = F.pc(300); B.style.height = F.pc(290); B.dataset.f = 'pot'; B.setAttribute('aria-label', '물 주기'); all.push(G.els()); await c.enter(); c.again();
  for (const [i, k] of r.spots.entries()) { B.classList.add('stw'); await c.pick([B], B, { quiet: i > 0, pause: .1 }); B.classList.remove('stw'); if (i) await G.pour(t); await G.to(t, k); const e = pput(k, P[i]); kit.pop(e); C.push(e); await c.after(r.tapsay[k]); F.chk(t); await J.wait(.15, t); }
  J.sparks(CX, 200); B.remove(); return C;
}
export async function picture(c, r) {
  const { t } = c, n = r.spots.length, L = await c.dog(), wet = r.try === 'water', all = [L]; let C, fig = null, T = null; c.q = [r.asks.some((a) => a.say === r.say) ? c.cell.head : r.say];
  if (r.tap === 'grow') C = await growing(c, r, all); else {
    if (r.figure) { fig = figure(r.figure, r.spots); C = fig.H; all.push(fig.e); } else { if (wet) { T = tub(CX, 510, 868, 384); all.push(T.els()); } C = (wet ? lay([SIDE[0], SIDE[1], 140, 304], n, { w: 158, gap: 40 }) : lay(SIDE, n, n < 4 ? { w: 270, gap: 26 } : { w: 262, per: 2, gap: 90, gy: 34 })).map((p, i) => pput(r.spots[i], p)); }
    await c.enter(); if (c.i || wet) c.again(); const left = new Set(C); tw(C, true);
    while (left.size) {
      const e = await c.pick(wet ? [...left] : C, [...left], { quiet: left.size < n, pause: .15 }), k = e._k, s = r.tapsay[k]; e.classList.remove('stw'); left.delete(e);
      if (wet) await T.dunk(t, e, k, C.indexOf(e), n, 158); else if (fig) { fig.lab(k); fig.grow(k); } else jump(e); if (!wet) glow(e, true);
      if (r.tap === 'pair') { await J.wait(.25, t); C.forEach((x) => { x.style.opacity = 0; }); await become(c, k, r.tapshow[k], s); F.chk(t); C.forEach((x) => { x.style.opacity = ''; }); } else { await c.after(s); F.chk(t); } glow(e, false); await J.wait(.2, t);
    }
    if (r.tap === 'pair') leave(C);
  }
  let sum = c.misses;
  for (const a of r.asks) {
    c.misses = 0; let S = null, O; if (a.show) { S = pcard(a.show, ...at('play'), { w: 286, tag: 'div', cls: 'made' }); const o = shuffle(a.opts); O = lay('hold', o.length, { w: 230, gap: 50 }).map((p, i) => pput(o[i], p)); c.inn = 0; } else { O = C.filter((e) => a.opts.includes(e._k)); C.forEach((e) => { e.classList.toggle('off2', !O.includes(e)); e.classList.remove('inwater'); if (wet) e.classList.add('thing'); }); tw(O, true); await J.wait(.3, t); }
    const right = by(O, a.ans), s = (r.tapsay || {})[a.show || a.ans]; await c.ask([a.say]); await c.choose(O, right); tw(O, false); glow(right, true);
    if (S) { await J.wait(.3, t); leave(O, S); await become(c, a.show, a.ans, s); } else { if (fig) fig.grow(a.ans); else jump(right); await c.after(s); glow(right, false); } F.chk(t); await J.wait(.2, t); sum += c.misses;
  }
  c.misses = sum; C.forEach((e) => e.classList.remove('off2')); await c.good(); leave(C, all.flat(3), fig ? fig.labs() : []);
}

const CSS = `.thing.slotb{border:.42cqw dashed #e2b65a;border-radius:2.2cqw;background:rgba(255,255,255,.55)!important;pointer-events:none;z-index:770!important}.thing.slotb.ask{background:#fff3c4!important;animation:slk 1.2s ease-in-out infinite}@keyframes slk{50%{scale:1.04}}.dogdone{z-index:895!important;border-radius:50%}.dogdone.stw{box-shadow:0 0 0 .5cqw rgba(255,206,60,.85),0 0 2cqw .8cqw rgba(255,216,77,.6)}
.strain{animation:strain .18s linear infinite!important}@keyframes strain{0%{translate:-.2cqw -.5cqw}50%{translate:.2cqw -.8cqw}}.floaty{animation:floaty 1s ease-in-out both!important}@keyframes floaty{40%{translate:0 -8.5cqw;rotate:5deg}}.floaty2{animation:floaty2 1s ease-in-out both!important}@keyframes floaty2{40%{translate:0 -2.4cqw}}
.growb{background:none!important;box-shadow:none!important;border-radius:3cqw!important}.growb.stw{box-shadow:0 0 0 .4cqw #fff,0 0 1.8cqw .7cqw rgba(255,216,77,.7)!important}.onw{animation:bobw 2.2s ease-in-out infinite}.dip{animation:dip 1.1s ease-in-out both!important}@keyframes dip{45%,60%{translate:0 5cqw;opacity:.25;scale:.8}}
.still .onw,.still .bob,.still .dip{animation:none!important}@media (prefers-reduced-motion:reduce){.slotb.ask,.onw{animation:none!important}}`;
{ const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); }
export const METHODS = { ...M2, setup, listen, order, fix, compare, teach, sort, pair, stepping, picture };
