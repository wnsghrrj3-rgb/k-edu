// 견주기(3단계): 길이와 키 · 무게(양팔 저울) · 숫자의 크기(m16) · 조림이의 말(m20)
import { F, J, kit, N, lay, at, card, move, mk, glow, sfx, leave, pop, DOG, talk, quiet, point, two, tag, gtag, fly, wordOf, relWord, name, yesNo, hasLine } from './ctx.js';
import { lenArt } from '../art/art.js';
const pc = F.pc, UNIT = 148, LINE = { long: '이쪽이 더 길어', short: '이쪽이 더 짧아', heavy: '이쪽이 더 무거워', light: '이쪽이 더 가벼워', big: '이 수가 더 커', small: '이 수가 더 작아' };
export const WEIGHT = { feather: 1, leaf: 2, balloon: 1.5, button: 4, berry: 6, egg: 7, tangerine: 14, apple: 16, grape: 22, banana: 20, cup: 26, book: 40, stone: 70, melon: 90 };
const svg = (k, w, h) => `<svg class="nlen" viewBox="0 0 ${w} ${h}" style="width:${pc(w)};height:${pc(h)}">${lenArt(k, w, h)}</svg>`, line = (k) => (hasLine(LINE[k]) ? LINE[k] : null), told = async (c, e, k, line1) => point(c, e, () => (line1 ? c.talk(line1) : J.wait(.9, c.t)));
// 길이: 누운 것은 왼쪽 끝을, 키는 바닥을 맞춘다
function lens(r, z, tagn = 'button') {
  const doll = r.thing === 'doll', L = r.lens, n = L.length;
  return L.map((v, i) => {
    if (doll) { const H = z[3] - z[2], w = n > 2 ? 230 : 270, x = at(z)[0] + (i - (n - 1) / 2) * (w + 40), e = card('', x, (z[2] + z[3]) / 2, { w, h: H, tag: tagn, cls: 'nrow ndoll' }); e.innerHTML = svg('doll', Math.min(150, H * .32), v * (H - 24) / 5); e._pw = 60; e._ph = H / 2 - 60; e._tx = [x, Math.min(692, z[3] + 26)]; return e; }
    const h = Math.min(150, (z[3] - z[2]) / n - 18), y = z[2] + (i + .5) * (z[3] - z[2]) / n, e = card('', at(z)[0], y, { w: 840, h, tag: tagn, cls: 'nrow nlong' }); e.innerHTML = svg(r.thing, v * UNIT, h * .74); e._pw = v * UNIT - 420; e._ph = 30; e._tx = [336, y]; return e;
  });
}
const tagRel = (k, e, doll) => { const w = doll ? { long: 'tall', short: 'small' }[k] || k : k; return gtag(relWord(w), ...e._tx, { line: doll ? relWord(w) : LINE[k] }); };
const ends = (E, on) => E.forEach((e) => e.classList.toggle('nends', on));
export async function length(c, r) {
  const { t } = c, doll = r.thing === 'doll', E = lens(r, [352, 1240, 142, doll ? 640 : 640]), R = E[r.ans], G = [gtag(wordOf('num.' + r.thing), at('side')[0], doll ? 688 : 682)]; if (doll) G[0].style.left = pc(at('cue')[0]), G[0].style.top = at('cue')[1] / 7.2 + '%'; await J.place(...DOG.left, t);
  if (r.align === false) {      // 끝이 어긋나 있다. 먼저 맞추고 견준다
    E.forEach((e, i) => e.style.setProperty('--off', pc(i % 2 ? 0 : Math.min(88, 815 - r.lens[i] * UNIT)))); const b = card('', at('cue')[0], at('cue')[1], { w: 164, h: 150 }); b.innerHTML = '<svg viewBox="0 0 24 24" width="66%"><path d="M4 3v18M20 8H9m4-4-4 4 4 4M20 17H9m4-4-4 4 4 4" fill="none" stroke="#ef6f5a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="nbtn">끝 맞추기</span>'; b.setAttribute('aria-label', '끝 맞추기'); await c.ask(); await c.pick([b], b); sfx('pop'); E.forEach((e) => e.style.setProperty('--off', '0px')); leave(b); await J.wait(.7, t); ends(E, true); await J.wait(.4, t); if (!c.demo) c.again();
  } else await c.ask();
  for (;;) { const e = await c.pick(E, R); if (e === R) break; await c.wrong(); ends(E, true); glow(e, true); await J.wait(.9, t); glow(e, false); c.again(); }
  ends(E, true); glow(R, true); G.push(tagRel(r.ask, R, doll)); await told(c, R, r.ask, doll ? null : line(r.ask)); await c.right(true); leave(E, G);
}
// 양팔 저울. load 둘을 올리면 무거운 쪽이 내려간다
function scale(x, y) {
  const post = mk('div', 'npost', x, y + 86, ''), beam = mk('div', 'nbeam', x, y + 30, ''), pan = [-1, 1].map((d) => mk('div', 'npan', x + d * 236, y + 74, '')); let S = [];
  const S_ = { x, y, items: () => S, els: [post, beam, ...pan], tilt(d) { beam.style.rotate = d * 9 + 'deg'; [-1, 1].forEach((s, i) => { const q = y + 74 + s * d * 38; move(pan[i], x + s * 236, q); if (S[i]) move(S[i], x + s * 236, q - 74); }); }, async load(t, a, b) { S_.clear(); S_.tilt(0); S = [a, b].map((k, i) => { const e = card('num.' + k, x + (i ? 236 : -236), y - 30, { w: 132, tag: 'div', cls: 'thing nit', z: 520 }); e._k = k; e._fh = 70; e._pw = 50; e._ph = 40; pop(e); return e; }); sfx('pop'); await J.wait(.55, t); S_.tilt(WEIGHT[b] > WEIGHT[a] ? 1 : -1); sfx('wood'); await J.wait(.8, t); }, clear() { leave(S); S = []; } }; return S_;
}
export async function weight(c, r) {
  const { t } = c, S = scale(at('play')[0], 268), n = r.opts.length, best = r.ask === 'heavy' ? 1 : -1, pairs = n > 2 ? [[0, 1], [1, 2], [0, 2]] : [[0, 1]]; await J.place(...DOG.left, t); await c.enter(); const run = async () => { for (const [i, k] of pairs.entries()) { if (i) await J.wait(.35, t); await S.load(t, r.opts[k[0]], r.opts[k[1]]); } }; await run(); await c.ask();
  const O = two(r.opts, (k) => 'num.' + k, 'hold', { w: 196 }), R = O.of(r.ans); O.C.forEach((e) => e.classList.add('inn')); for (;;) { const e = await c.pick(O.C, R); if (e === R) break; await name(c, e); await c.wrong(); await run(); c.again(); }
  glow(R, true); await name(c, R); if (n > 2) { const o = r.opts.filter((k) => k !== r.ans).sort((a, b) => best * (WEIGHT[b] - WEIGHT[a]))[0]; await S.load(t, r.ans, o); } const e = S.items().find((x) => x._k === r.ans), G = gtag(relWord(r.ask), e._x, 420, { line: LINE[r.ask] }); await told(c, e, r.ask, line(r.ask)); await c.right(true); S.clear(); leave(S.els, O.C, G);
}
// 숫자의 크기: 카드마다 블록 탑이 올라온다
const tower = (x, base, n) => { const e = mk('div', 'nstair ngrow', x, base - n * 13, '<i></i>'.repeat(n)); e.style.width = pc(92); e.style.height = pc(n * 26); return e; };
export async function digit(c, r) {
  const { t } = c, O = two(r.opts, (k) => 'num.digit.' + k, 'hold', { w: 200 }), R = O.of(r.ans); let T = []; const up = async () => { leave(T); T = O.C.map((e) => tower(e._x, 440, e._k)); sfx('pop'); await J.wait(.9, t); }; await J.place(...DOG.left, t); await c.ask();
  for (;;) { const e = await c.pick(O.C, R); if (e === R) break; await name(c, e); await c.wrong(); await up(); c.again(); } glow(R, true); await name(c, R); await up(); const G = gtag(relWord(r.ask) || { big: '크다', small: '작다' }[r.ask], R._x, Math.max(166, 440 - r.ans * 26 - 30), { line: LINE[r.ask] }); await told(c, R, r.ask, line(r.ask)); await c.right(true); leave(O.C, T, G);
}
// 조림이가 하나를 가리키며 말한다. right 가 거짓이면 틀린 쪽을 가리킨다
export async function claim(c, r) {
  const { t } = c, k = r.claim, m = /long|short/.test(k) ? 'len' : /heavy|light/.test(k) ? 'wt' : 'num', hi = /long|heavy|big/.test(k), flip = Math.random() < .5; let E, V, els = [], G = [], check; await J.place(...DOG.left, t);
  if (m === 'len') { const doll = r.thing === 'doll', L = kit.shuffle([[2, 4], [3, 5], [2, 5]])[0]; V = flip ? [...L].reverse() : L; E = lens({ thing: r.thing, lens: V }, [352, 1240, 138, 450], 'div'); G.push(gtag(wordOf('num.' + r.thing), ...at('cue'))); if (doll) E.forEach((e) => { e._tx = [e._x + 96, 170]; }); check = async () => { ends(E, true); await J.wait(1, t); }; }
  else if (m === 'wt') { const P = kit.shuffle(r.pairs)[0], q = flip ? [...P].reverse() : P, S = scale(at('play')[0], 268); V = q.map((x) => WEIGHT[x]); await c.enter(); await S.load(t, ...q); E = S.items(); E.forEach((e) => { G.push(gtag(wordOf('num.' + e._k), e._x, 430)); e._tx = [e._x + (e._x < 796 ? 108 : -108), e._y - 20]; }); els = S.els; check = async () => { S.tilt(0); await J.wait(.5, t); S.tilt(V[1] > V[0] ? 1 : -1); sfx('wood'); await J.wait(.8, t); }; }
  else { const P = kit.shuffle([[3, 6], [4, 8], [2, 7], [5, 9]])[0]; V = flip ? [...P].reverse() : P; E = V.map((n, i) => { const e = tag(card('num.digit.' + n, at('play')[0] + (i ? 160 : -240), 330, { w: 190, tag: 'div' })); e._k = n; e._tx = [e._x, 440 + 4]; return e; }); let T = []; check = async () => { leave(T); T = E.map((e) => tower(e._x + 158, 440, e._k)); els = T; sfx('pop'); await J.wait(.9, t); }; }
  const top = E[(V[0] > V[1]) === hi ? 0 : 1], P = r.right ? top : E.find((e) => e !== top), said = r.after; await c.enter(); await point(c, P, () => c.talk(said)); glow(P, true); await yesNo(c, r.right, check); glow(P, false); if (!r.right) J.setSprite('sit2', .06, .15);
  await check(); glow(top, true); if (m !== 'num') G.push(tagRel(k, top, r.thing === 'doll')); else G.push(gtag(hi ? relWord('tall') || '크다' : relWord('small') || '작다', top._x, 200)); await point(c, top, () => c.talk(said)); await c.right(true); leave(E, els, G);
}
void N; void fly; void quiet; void lay;
