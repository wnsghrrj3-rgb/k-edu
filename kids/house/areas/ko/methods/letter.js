// 낱자 칸 — 소리와 닻 낱말로 만난다. 1단계는 이름(기역)을 말하지 않고, 2단계부터 이름을 소리 앞에 한 번 들려준다. 쌍자음은 홑자음 둘이 붙는 것을 보여 준다
//   letterCell(t, 칸, c, dots)   여섯 판: 보여 주기 · 같이(닻 셋) · 닻 듣고 고르기 둘 · 소리 듣고 고르기 둘      pickRounds · matchRounds · leadRounds   고르기 칸의 판들(two.js 의 round 가 놀린다)
import { F, J, V, N, W, WORDS, FACES, LETTERS, LINES, T, kit, say, rest, kcard, lcard, glow, sfx, tap, again, leave, shuffle, split, soundOf, isVowel, move, pop } from '../ko.js';
import { round } from './two.js'; import { glyphPts, feet } from './write.js';
export const leadOf = (w) => { const s = split(w[0]); return s.c === 'ㅇ' && N === 1 ? s.v : s.c; }, ltr = (ch) => ({ ch, name: soundOf(ch), id: 'ltr.' + ch });
const word = (w) => ({ f: w.f, name: w.say, word: w.ko, id: w.id }), anchor = (a) => ({ f: FACES[a.text], name: a.say, word: a.text, id: a.say }), DBL = { ㄲ: 'ㄱ', ㄸ: 'ㄷ', ㅃ: 'ㅂ', ㅆ: 'ㅅ', ㅉ: 'ㅈ' }, PAIRV = { ㅇ: ['ㅏ', 'ㅗ', 'ㅜ'] };
const ask = (key) => async (t) => { await say(key); F.chk(t); await J.wait(.45, t); await say(key); };      // 짧은 소리는 두 번 들려준다
const things = () => WORDS.filter((w) => w.kind === 'thing');
// 그 낱자의 닻 낱말. 앞 단계의 낱자라 이 단계에 닻이 없으면, 그 낱자로 시작하는 이 단계의 낱말로
export const anchorOf = (ch, skip = []) => { const L = (LETTERS.find((l) => l.ch === ch) || { anchors: [] }).anchors.filter((a) => !skip.includes(a.text)).map(anchor); if (L.length) return shuffle(L)[0]; const S = things().filter((w) => leadOf(w.ko) === ch && !skip.includes(w.ko)); return S.length ? word(shuffle(S)[0]) : null; };
const stranger = (ch) => word(shuffle(things().filter((w) => leadOf(w.ko) !== ch && w.ko.length < 4))[0]);

export async function letterCell(t, cell, c, dots) {
  const I = cell.items, ch = I.ch, A = I.anchors.map(anchor), n = 6, base = DBL[ch], X = 796, tri = PAIRV[ch] && N > 1, Y = tri ? 326 : 410, SZ = tri ? 360 : 430; dots(0, n); await J.place(...kit.DOG.left, t); F.turn('jo');
  const beat = (e) => { again(e, 'kbeat'); J.sparks(e._x, e._y - 190); }, sound = soundOf(ch);
  // ① 보여 주기
  let big; if (base) {      // 홑자음 둘이 나란히 붙는다: 그 · 끄 · 그 · 끄
    const L = [-1, 1].map((k) => lcard(base, X + k * 210, Y, { w: 300, tag: 'div' })); L.forEach(pop); await say(soundOf(base)); F.chk(t); await J.wait(.4, t); await J.tween(.8, (p) => L.forEach((e, i) => move(e, X + (i ? 1 : -1) * (210 - 130 * p), Y)), t); sfx('click'); L.forEach((e) => e.remove()); big = lcard(ch, X, Y, { w: SZ, tag: 'div' }); beat(big); await say(sound); F.chk(t); await rest(t); const m = lcard(base, 500, 250, { w: 170, tag: 'div' }); await say(soundOf(base)); F.chk(t); await J.wait(.4, t); leave(m); beat(big); await say(sound);
  } else {
    big = lcard(ch, X, Y, { w: SZ, tag: 'div' }); pop(big); await J.wait(.4, t); if (N > 1) { await say(I.name); F.chk(t); await J.wait(.45, t); } if (N === 1 || I.name !== sound) { if (LINES.find((l) => l.id === sound).text !== LINES.find((l) => l.id === I.name).text || N === 1) for (let i = 0; i < 2; i++) { beat(big); await say(sound); F.chk(t); await rest(t); } }
    if (tri) for (const [i, g] of ['아', '오', '우'].entries()) { const e = lcard(g, X + (i - 1) * 190, 636, { w: 130, tag: 'div', z: 790 }); pop(e); await say('gl.' + g); F.chk(t); await J.wait(.25, t); }
  }
  F.chk(t); await J.wait(.2, t); await Promise.all([feet(t, glyphPts(ch, X, Y, SZ * .66 * 100 / 114), .9), J.wait(.8, t)]); beat(big); await say(sound); F.chk(t); await rest(t); dots(1, n); leave(big, [...F.ui.querySelectorAll('.klt.sq')]); await J.wait(.5, t);
  // ② 같이: 닻 낱말 셋을 하나씩 눌러 듣는다
  const k = lcard(ch, 178, 226, { w: 176, tag: 'div' }), P = kit.lay('side', 3, { w: 272, h: 330, gap: 28 }), E = A.map((a, i) => { const e = kcard(a.f, P[i].x, P[i].y, { w: P[i].w, h: P[i].h, word: a.word }); e._it = a; pop(e); return e; }), left = new Set(E); await say('fb.together'); F.chk(t);
  while (left.size) { const w = [...left][0]; glow(w, true); F.nudge(w._x, w._y); const e = await tap(E, t, () => { say(sound); F.nudge(w._x, w._y); }, w); glow(w, false); left.delete(e); J.sparks(e._x, e._y - 90); e.classList.add('up'); again(k, 'kbeat'); await say(sound); F.chk(t); await J.wait(.25, t); await say(e._it.name); F.chk(t); e.classList.remove('up'); await J.wait(.25, t); }
  await J.good(t); dots(2, n); leave(k, E); await J.wait(.5, t);
  // ③④ 닻 낱말을 듣고 · ⑤⑥ 낱자 소리를 듣고
  const v = I.versus, Q = shuffle(A).slice(0, 2), R = [];
  Q.forEach((a, i) => { const o = v ? anchorOf(v, A.map((x) => x.word)) || stranger(ch) : stranger(ch); R.push({ m: 'listen', mode: 'alone', a, b: o, d: N > 2 ? stranger(ch) : null, q: a.name, big: N > 2 ? 270 : 330, ids: [a.name, o.name] }); });
  for (let i = 0; i < 2; i++) { const o = v ? ltr(v) : stranger(ch); R.push({ m: 'listen', mode: 'alone', a: ltr(ch), b: o, q: N > 2 && base ? ask(sound) : ask(sound), big: 310, ids: ['ltr.' + ch, o.id] }); }
  window.__ko.R.push(...R); for (const [i, r] of R.entries()) { F.round(cell.id, i + 3); c.tries += await round(t, r, c); dots(i + 3, n); }
}

const NEAR = ['ㅏㅑㅓㅕㅐㅔ', 'ㅗㅛㅜㅠ', 'ㅡㅣ', 'ㄱㅋㄲ', 'ㄴㄷㄹㅌㄸ', 'ㅁㅂㅍㅃ', 'ㅅㅈㅊㅆㅉ', 'ㅇㅎ'], near = (a, b) => NEAR.some((s) => s.includes(a) && s.includes(b)), MODE = ['demo', 'together', 'alone', 'alone', 'alone', 'alone'];
// 맞히면 그 낱자의 닻 낱말 하나가 옆 카드의 자리에 그림과 글자로 따라 나온다
const follow = (t, ch) => async (e, bads) => { const a = anchorOf(ch); if (!a) return; const b = bads[0], k = kcard(a.f, b._x, b._y, { w: 280, h: 324, word: a.word, tag: 'div' }); b.style.opacity = 0; pop(k); await say(a.name); F.chk(t); await rest(t); leave(k); };
export function pickRounds(t, cell) {
  const I = cell.items, [m1, m2] = cell.methods, L = shuffle(I.letters), n = I.n || 6; return Array.from({ length: n }, (_, i) => { const ch = L[i % L.length], far = I.letters.filter((x) => x !== ch && !near(x, ch)), nr = I.letters.filter((x) => x !== ch && near(x, ch)), O = i < 4 ? (far.length ? far : nr) : nr.length ? nr : far, b = ltr(shuffle(O)[0]); return { m: i < 4 ? m1 : m2, mode: MODE[Math.min(i, 5)], a: ltr(ch), b, q: ask(soundOf(ch)), big: 310, after: follow(t, ch), ids: ['ltr.' + ch, b.id] }; });
}
export function matchRounds(t, cell) {
  const P = shuffle(cell.items.pairs), n = Math.min(6, P.length), it = (p) => ({ f: FACES[p.text], name: p.anchor, word: p.text, id: p.anchor }); return Array.from({ length: n }, (_, i) => { const p = P[i], o = P[(i + 1 + (i % 2)) % P.length], r = { m: i < 4 ? 'match' : 'listen', ch: p.ch, mode: MODE[i], a: it(p), b: it(o), q: ask(soundOf(p.ch)), big: 270, ids: [p.anchor, o.anchor], told: async (t2, e, top) => { const k = top || F.ui.querySelector('.klt'); if (k) again(k, 'kbeat'); await say(soundOf(p.ch)); F.chk(t2); await J.wait(.25, t2); await say(p.anchor); } }; if (i >= 4) r.top = () => [lcard(p.ch, 796, 230, { w: 190, tag: 'div' })]; return r; });
}
export function leadRounds(t, cell) {
  const P = shuffle(cell.items.words), [m1, m2] = cell.methods, L = [...new Set(P.map((w) => leadOf(w.text)))]; return P.slice(0, 6).map((w, i) => { const ch = leadOf(w.text), O = L.filter((x) => x !== ch && (i > 3 || !near(x, ch))), b = ltr(shuffle(O)[0]), say1 = 'w.' + w.word; return { m: i < 4 ? m1 : m2, mode: MODE[i], a: ltr(ch), b, q: say1, big: 250, ids: ['ltr.' + ch, b.id], top: () => { const e = kcard(FACES[w.text], 796, 232, { w: 210, h: 200, word: w.text, tag: 'div' }); pop(e); return [e]; }, told: async (t2, e, top) => { again(top, 'kbeat'); await say(say1); F.chk(t2); await J.wait(.2, t2); again(e, 'kbeat'); await say(soundOf(ch)); } }; });
}
