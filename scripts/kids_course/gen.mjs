// 판 짜기 도우미 — 새로 나오는 것(개념) 몇 개를 주면 방법에 맞는 다섯 판을 짠다. 늘 같은 결과가 나오게 난수를 쓰지 않는다.
// 개념: { p: 그림 얼굴, t: 글자 얼굴, s: 들리는 말, q: 물을 때의 말(없으면 s) }
import { WORDS, j, KNUM, ENUM } from '../../kids/house/course/words.js';
export { WORDS, j, KNUM, ENUM };
const rot = (a, k) => (a.length ? a.slice(k % a.length).concat(a.slice(0, k % a.length)) : a);
const ORD = { 1: [0, 0, 0, 0, 0], 2: [0, 1, 1, 0, 1], 3: [0, 1, 2, 0, 2], 4: [0, 1, 2, 3, 1] };
export const seqOf = (C) => ORD[C.length] || [0, 1, 2, 3, 4];
const POS = [0, 1, 2, 0, 1, 3, 2, 1];
export const NOPT = [2, 2, 3, 3, 4];
export function opts(C, pool, c, n, i) { const seen = new Set([c.s, c.p]), rest = [...C, ...(pool || [])].filter((x) => { if (seen.has(x.s) || seen.has(x.p)) return false; seen.add(x.s); seen.add(x.p); return true; }); const o = rot(rest, i).slice(0, n - 1); const at = Math.min(POS[(i + c.s.length) % 8], o.length); o.splice(at, 0, c); return { o, ans: at }; }
const F = (x, k) => (k === 't' ? x.t : k === 'pt' ? `tag:${x.p}|${x.t.replace(/^(txt|en):/, '')}` : x.p), nm = (o) => o.map((x) => x.s);
const five = (C, f) => seqOf(C).map((k, i) => f(C[k], i));
// 13 듣고 고르기. show: 고를 것의 얼굴('p' 그림 · 't' 글자). read: 글자를 위에 보여 주고 그림을 고른다. vary: 셋째 판부터 바꿀 얼굴
export const listen = (C, o = {}) => five(C, (c, i) => { const { o: O, ans } = opts(C, o.pool, c, Math.min(o.max || 4, NOPT[i]), i), sh = i >= 2 && o.vary ? o.vary : o.show || 'p'; return { opts: O.map((x) => F(x, sh)), ans, names: nm(O), say: o.read ? o.say || '읽고 맞는 그림을 눌러 봐.' : o.ask ? o.ask(c) : c.q || c.s, ...(o.read ? { top: c.t } : {}), ...(o.top ? { top: o.top(c) } : {}), ...(o.why ? { why: o.why } : {}) }; });
// 4 물어 오기. read: 쪽지를 읽고
export const fetch = (C, o = {}) => five(C, (c, i) => { const { o: O, ans } = opts(C, o.pool, c, Math.min(o.max || 4, NOPT[i]), i), sh = i >= 2 && o.vary ? o.vary : o.show || 'p'; return { opts: O.map((x) => F(x, sh)), ans, names: nm(O), say: o.read ? '쪽지를 읽고 물어 와!' : o.ask ? o.ask(c) : /:/.test(c.s) ? c.q || c.s : `${j(c.s, '를')} 물어 와!`, ...(o.read ? { show: c.t } : o.cue ? { show: F(c, o.cue) } : {}) }; });
// 2 짝 맞추기. a · b 얼굴
export const pair = (C, o = {}) => { const a = o.a || 'p', b = o.b || 't', P = (l) => l.map((c) => [F(c, a), F(c, b), c.s]), all = [...C, ...(o.pool || [])], g = (k, n) => rot(all, k).slice(0, n); return [g(0, 2), g(1, 2), g(0, 3), g(2, 3), g(1, 3)].map((l, i) => ({ pairs: P(l), say: o.say || '짝을 찾아 줘!', box: o.box || 'prop.basket', ...(i === 4 ? { hold: 1 } : {}) })); };
// 12 징검다리. 자리마다 들은 것
export const step = (C, o = {}) => [[0, 1], [1, 0, 1], [0, 1, 2], [2, 0, 1], [1, 2, 0, 3]].map((ks, i) => ({ say: o.say || '들은 것을 밟고 건너자!', path: ks.map((k, q) => { const c = C[k % C.length], { o: O, ans } = opts(C, o.pool, c, i >= 3 && q === 1 ? 3 : 2, i + q); return { opts: O.map((x) => F(x, o.show || 'p')), ans, say: c.q || c.s }; }), names: Object.fromEntries([...C, ...(o.pool || [])].map((x) => [F(x, o.show || 'p'), x.s])) }));
// 5 숨바꼭질. 조금 보이는 것 가운데 찾기
export const hide = (C, o = {}) => five(C, (c, i) => { const { o: O, ans } = opts(C, o.pool, c, [3, 3, 4, 4, 4][i], i); return { things: O.map((x) => F(x, o.show || 'p')), ans, names: nm(O), peek: 'half', say: o.ask ? o.ask(c) : /:/.test(c.s) ? c.q || c.s : `${j(c.s, '는')} 어디 숨었지?` }; });
// 19 그림책 장면. label: 마지막 두 판은 낱말 딱지 붙이기
export const picture = (C, o = {}) => { const all = [...C, ...(o.pool || [])].slice(0, 5), pins = (k) => rot(all, k).map((x) => [F(x, o.show || 'p'), x.s]), at = (k, c) => rot(all, k).indexOf(c), ask = o.ask || ((c) => (/:/.test(c.s) ? c.q || c.s : `${j(c.s, '는')} 어디 있지?`)); const S = seqOf(C); return [{ pins: pins(0), say: '반짝이는 것을 눌러 봐.' }, { pins: pins(0), ask: at(0, C[S[0]]), say: ask(C[S[0]]) }, { pins: pins(1), ask: at(1, C[S[1]]), say: ask(C[S[1]]) }, ...[3, 4].map((i) => (o.label ? { pins: pins(i).slice(0, 5), label: { t: C[S[i]].t, to: at(i, C[S[i]]) }, say: '낱말 딱지를 그림에 붙여 줘!' } : { pins: pins(i), ask: at(i, C[S[i]]), say: ask(C[S[i]]) }))].map((r) => (o.cards ? { ...r, cards: 1 } : r)); };
// 20 조림이 가르치기. 조림이가 고른 것이 맞는지
export const teach = (C, o = {}) => five(C, (c, i) => { const ok = [true, false, false, true, false][i], { o: O, ans } = opts(C, o.pool, c, 3, i), bad = O[(ans + 1) % O.length], en = /^en/.test(c.s); return { q: o.spk ? 'spk' : o.q ? F(c, o.q) : en ? 'spk' : c.t, qs: o.ask ? o.ask(c) : en ? c.q || c.s : `${j(c.s, '를')} 골라 봐, 조림아!`, a: F(ok ? c : bad, o.a || 'p'), ok, opts: O.map((x) => F(x, o.a || 'p')), right: ans, names: nm(O), ...(en ? { en: 1, say: '맞으면 Yes, 아니면 No!' } : {}) }; });
// 10 다른 하나(같은 것 셋과 다른 것 하나)
export const odd = (C, o = {}) => five(C, (c, i) => { const others = [...C, ...(o.pool || [])].filter((x) => x.s !== c.s), d = others[i % others.length], n = i < 2 ? 4 : 5, bad = [2, 1, 3, 0, 4][i], sh = i >= 2 && o.vary ? o.vary : o.show || 'p'; return { row: Array.from({ length: n }, (_, k) => F(k === bad ? d : c, sh)), bad, right: F(c, sh), say: o.say || '하나만 달라. 어느 것일까?', done: c.s }; });
// 17 도장. 보기와 같은 것 모두
export const stamp = (C, o = {}) => five(C, (c, i) => { const others = [...C, ...(o.pool || [])].filter((x) => x.s !== c.s && x.t !== c.t), n = [3, 4, 6, 6, 6][i], want = [[0, 2], [1, 2], [0, 3, 4], [1, 2, 5], [0, 2, 5]][i], sh = i >= 2 && o.vary ? o.vary : o.show || 'p'; let k = i; return { ref: F(c, o.ref || o.show || 'p'), opts: Array.from({ length: n }, (_, q) => F(want.includes(q) ? c : others[k++ % others.length], sh)), want, ok: c.s, say: o.ask ? o.ask(c) : '보기와 같은 것에 모두 도장을 찍자!' }; });
// 18 박자 말: 네 박 두 마디
export const chant = (beats, blanks = [[7], [3, 7]]) => ['hear', 'tap', 'tap', 'fill', 'fill'].map((way, i) => ({ way, beats, blank: blanks[i === 3 ? 0 : 1] }));
export const chantOf = (C, last) => { const a = (k) => C[k % C.length], b = (x) => [x.p, x.s], L = C.length; return chant(L <= 2 ? [b(a(0)), b(a(0)), b(a(1)), b(a(1)), b(a(0)), b(a(1)), b(a(0)), last || b(a(1))] : [b(a(0)), b(a(1)), b(a(2)), b(a(3)), b(a(0)), b(a(1)), b(a(2)), last || b(a(3))]); };
// 15 북: 마디 수 / 수만큼
export const drumWords = (L) => L.slice(0, 5).map(([w, f]) => ({ n: w.length, parts: w.split(''), f, say: `${w}. 북을 몇 번 칠까?`, done: w }));
export const drumNums = (ns, en) => ns.map((n, i) => ({ n, f: i < 2 ? 'dots:' + n : i < 4 ? 'num:' + n : 'spk', say: en ? 'en:' + ENUM[n] : `${KNUM[n]}! ${KNUM[n]} 쳐 봐!`, done: en ? 'en1:' + ENUM[n] : KNUM[n] }));
// 11 빵집: 하나씩 고르는 주문
export const bakery = (C, o = {}) => five(C, (c, i) => { const { o: O } = opts(C, o.pool, c, NOPT[i], i), say = o.read ? '쪽지를 읽고 담아 줘!' : o.ask ? o.ask(c, i) : /:/.test(c.s) ? 'baker:' + c.s.replace(/^en1?:/, '') + ', please.' : `${['baker', 'hana', 'duri'][i % 3]}:${c.s} 주세요.`; return { shelf: O.map((x) => x.p), order: [[c.p, 1]], names: nm(O), say, ...(o.read ? { note: c.t } : {}), ...(o.thanks ? { thanks: o.thanks } : {}) }; });
// 1 · 11 수만큼
export const put = (ns, item, name, o = {}) => ns.map((n, i) => ({ n, item, order: i < 2 ? 'both' : i < 4 ? o.mid || 'say' : o.end || 'num', say: o.en ? `en:${ENUM[n]}` : `${name} ${KNUM[n]} 줘!`, ...(o.eat ? { eat: 1 } : {}), ...(o.en ? { en: 1 } : {}), ...(i > 2 ? { spread: 1 } : {}), ...(o.ten ? { ten: 1 } : {}) }));
export const order11 = (ns, item, name, shelf, o = {}) => ns.map((n, i) => ({ order: [[item, n]], shelf: shelf.slice(0, i < 2 ? 2 : 3).includes(item) ? shelf.slice(0, i < 2 ? 2 : 3) : [item, ...shelf].slice(0, 3), count: o.en ? 'en' : 1, say: o.en ? `baker:${ENUM[n]}${o.en === true ? '' : ' ' + (n > 1 ? o.en + 's' : o.en)}, please.` : `${['baker', 'hana', 'duri'][i % 3]}:${name} ${KNUM[n]} 주세요.`, ...(o.note ? { note: o.note + ':' + n, say: '숫자 쪽지를 보고 담아 줘!' } : {}), ...(o.en ? { thanks: 'baker:Thank you!' } : {}) }));
// 수 개념
export const num = (n, item = 'card.bread', en) => ({ p: `grp:${n}:${item}`, t: 'num:' + n, d: 'dots:' + n, s: en ? 'en1:' + ENUM[n] : KNUM[n], q: en ? 'en:' + ENUM[n] : undefined, n });
// 낱말
export const w = (k) => ({ p: 'card.' + k, t: 'txt:' + WORDS[k].ko, s: WORDS[k].ko }), e = (k) => ({ p: 'card.' + k, t: 'en:' + WORDS[k].en, s: 'en1:' + WORDS[k].en, q: 'en:' + WORDS[k].en });
export const x = (p, s, t) => ({ p, s, t: t || 'txt:' + s }), ex = (p, en) => ({ p, t: 'en:' + en, s: 'en1:' + en, q: 'en:' + en }), l = (g, s) => ({ p: 'txt:' + g, t: 'txt:' + g, s: s || 'letter:' + g });
export const trace = (gs, o = {}) => { const S = gs.length === 1 ? [0, 0, 0, 0, 0] : gs.length === 2 ? [0, 1, 0, 1, 1] : gs.length === 3 ? [0, 1, 2, 0, 2] : [0, 1, 2, 3, 0]; return S.map((k, i) => ({ g: gs[k], way: ['wide', 'wide', 'narrow', 'narrow', 'dots'][i], snd: o.snd ? o.snd(gs[k]) : undefined, say: '금색 점부터 따라 그려 봐.' })); };
