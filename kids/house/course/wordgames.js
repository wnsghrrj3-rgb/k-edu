// 낱말 하나 + 겹 + 방식 → 놀이 방법 스물의 판(83번 6-2 · 86번 3절). 화면 없이 판만 짠다. 검사와 목소리 목록이 같이 쓴다.
// 형편 c: { w: 나선 살림, D: 자료, n: 며칠째, han: 한글 단계, eng: 영어를 열었나, num: 센 수, today: [오늘 새 낱말 id…] }
import { j } from './words.js?v=73';
import { usable, met } from './spiral.js?v=73';
import { split } from '../play/methods/strokes.js?v=73';
const syl = (ko) => [...ko.replace(/\s/g, '')], CHO = (ch) => Math.floor((ch.charCodeAt(0) - 0xAC00) / 588), BAT = (ch) => (ch.charCodeAt(0) - 0xAC00) % 28;
const rot = (a, k) => (a.length ? a.slice(k % a.length).concat(a.slice(0, k % a.length)) : a), hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
export const openRead = (ko) => syl(ko).every((c) => BAT(c) === 0) && syl(ko).length < 5, canTrace = (ko) => { const l = syl(ko); return l.length < 4 && l.every((c) => split(c)); };
// 곁에 둘 낱말: 오늘 낱말 → 같은 주제의 만난 낱말 → 다른 만난 낱말 → (정말 없을 때) 같은 주제. ok 로 거르고, prefer 를 앞에
function near(c, W, n, { ok = () => true, prefer = () => 0, same = false } = {}) {
  const { D, w } = c, sd = hash(W.id) + c.n, good = (x) => x.id !== W.id && x.ko !== W.ko && x.en !== W.en && x.f !== W.f && ok(x), T = (c.today || []).map((id) => D.W[id]).filter(Boolean), M = D.list.filter((x) => met(w, x.id));
  const pools = [T, rot(M.filter((x) => x.th === W.th), sd), ...(same ? [] : [rot(M, sd)]), D.list.filter((x) => x.th === W.th)], out = []; for (const p of pools) { for (const x of p.filter(good).sort((a, b) => prefer(b) - prefer(a))) if (out.length < n && !out.some((y) => y.id === x.id || y.ko === x.ko || y.en === x.en || y.f === x.f)) out.push(x); if (out.length >= n) break; } return out;
}
const mix = (c, a, o) => { const l = [...o], q = (hash(a.id || a.s || String(a)) + c.n) % (o.length + 1); l.splice(q, 0, a); return [l, q]; };
// 겹마다 고를 수 있는 방식. 앞에 있는 것부터
export function waysOf(c, W, L) {
  const x = c.w.m[W.id] || {}, h3 = c.han >= 3, h7 = c.han >= 7, B = syl(W.ko).length < 6 ? ['B'] : [], E = (y) => (c.eng ? y : []);
  if (L <= 1) return ['L', 'F', 'H', ...(h3 ? ['T'] : []), ...B, ...(x.en ? E(['E']) : [])];
  if (L === 2) return [...(h3 ? ['T'] : []), ...E(['E']), ...B, ...(h3 && firstMates(c, W).length ? ['S'] : []), ...(h3 ? ['P'] : [])];
  if (L === 3) { const u = usable(c.w, W.p3, c.num); return [...(W.op && met(c.w, W.op) ? ['M3'] : []), ...(u.length ? ['P3', ...E(['E3']), ...(W.th === 'food' && u[0].n ? ['K3'] : [])] : [])]; }
  if (L === 4) { const u = usable(c.w, W.p4, c.num); return u.length ? ['S4', ...E(['E4']), ...(h3 || VERB(c, u[0].s) ? ['O4'] : []), 'T4', ...(CMD[W.ko] && c.eng ? ['C4'] : [])] : []; }
  return [...(h7 && openRead(W.ko) ? ['R5'] : []), ...(h7 && canTrace(W.ko) ? ['W5'] : []), 'F5', ...E(['A5', 'L5'])];
}
const CMD = { 앉아요: 'sit', 달려요: 'run', 뛰어요: 'jump', 자요: 'sleep', 먹어요: 'eat' };
const firstMates = (c, W) => c.D.list.filter((x) => x.id !== W.id && x.ko !== W.ko && met(c.w, x.id) && x.ko[0] === W.ko[0]);
const VERB = (c, s) => { const v = s.split(' ').pop(); return c.D.list.find((x) => x.ko === v && (x.th === 'action' || x.th === 'feel') && met(c.w, x.id)); };
// 오늘 아직 안 쓴 방식, 지난번과 다른 방식을 먼저
export function pickWay(c, W, L, used = []) { let l = waysOf(c, W, L); if (!l.length) { L = Math.min(2, L); l = waysOf(c, W, L); } const last = (c.w.m[W.id] || {}).way, r = rot(l, L > 1 ? c.n + hash(W.id) % 5 : 0); return r.find((x) => !used.includes(x) && x !== last) || r.find((x) => !used.includes(x)) || r.find((x) => x !== last) || l[0]; }
const en = (W) => 'en:' + W.en, en1 = (W) => 'en1:' + W.en, txt = (W) => 'txt:' + W.ko;
export const SAY = { where: (ko) => `${j(ko, '는')} 어디 있지?`, fetch: (ko) => `${j(ko, '를')} 물어 와!`, fetchV: (ko) => `「${ko}」 그림을 물어 와!`, drum: (ko) => `${ko}. 북을 몇 번 칠까?`, text: '어떤 글자일까? 눌러 봐.', mates: (ch) => `「${ch}」로 시작하는 낱말에 도장을 찍어 줘!`, pair: '그림과 글자를 짝지어 줘!', op: '서로 반대인 짝을 찾아 줘!', order: '말이 되게 차례로 놓아 줘!', read: '쪽지를 읽고 물어 와!', trace: '글자를 따라 그려 봐.', first: (ko) => `${ko}. 첫 글자는 무엇일까?`, firstEn: '어떤 글자로 시작할까?', letter: '이 글자를 모두 찾아 줘!', teach: (s) => `${s}. 어느 그림일까, 조림아?`, board: '그림에서 찾아 봐.' };
const VB = (W) => W.th === 'action' || W.th === 'feel';
// 말(p3 · p4) 고르기 판의 곁말: 같은 낱말의 다른 말 → 곁 낱말의 같은 갈래 말
function phrases(c, W, key, P) { const own = usable(c.w, W[key], c.num).filter((x) => x.s !== P.s && x.f !== P.f && x.e !== P.e), o = own.slice(0, 1); for (const y of near(c, W, 6, { same: true })) { if (o.length > 1) break; const p = usable(c.w, y[key], c.num).find((x) => x.s !== P.s && x.f !== P.f && x.e !== P.e && !o.some((z) => z.f === x.f || z.s === x.s || z.e === x.e)); if (p) o.push(p); } return o; }
// 방식 하나 → 판(하나, 따라 쓰기는 글자마다 하나)
export function roundsFor(c, W, L, way) {
  const three = (o, x = {}) => { const [l, ans] = mix(c, W, near(c, W, 2, o)); return { l, ans, opts: l.map((y) => y.f), names: l.map((y) => y.ko), ...x }; };
  switch (way) {
    case 'L': { const q = three(); return [{ m: 13, opts: q.opts, ans: q.ans, names: q.names, say: W.ko }]; }
    case 'F': { const q = three(); return [{ m: 4, opts: q.opts, ans: q.ans, names: q.names, say: VB(W) ? SAY.fetchV(W.ko) : SAY.fetch(W.ko) }]; }
    case 'H': { const q = three(); return [{ m: 5, things: q.opts, ans: q.ans, names: q.names, peek: 'half', say: VB(W) ? SAY.fetchV(W.ko).replace('물어 와', '찾아 줘') : SAY.where(W.ko) }]; }
    case 'B': return [{ m: 15, n: syl(W.ko).length, parts: syl(W.ko).map((x) => 'letter:' + x), f: W.f, say: SAY.drum(W.ko), done: W.ko }];
    case 'E': { const q = three(); return [{ m: 13, opts: q.opts, ans: q.ans, names: q.l.map(en1), say: en(W) }]; }
    case 'T': { const lk = c.han >= 7, o = near(c, W, 1, { ok: (x) => lk || CHO(x.ko) !== CHO(W.ko), prefer: (x) => (lk ? (x.ko[0] === W.ko[0] ? 2 : 0) : (x.ko.length !== W.ko.length ? 1 : 0)) }), [l, ans] = mix(c, W, o); return [{ m: 13, top: W.f, opts: l.map(txt), ans, names: l.map((y) => y.ko), say: SAY.text, done: W.ko }]; }
    case 'S': { const a = firstMates(c, W).slice(0, 2), o = near(c, W, 4 - a.length, { ok: (x) => x.ko[0] !== W.ko[0] }), l = rot([...a, ...o], c.n); return [{ m: 17, ref: `txt:${W.ko}/${W.ko[0]}`, opts: l.map((y) => `tag:${y.f}|${y.ko}`), want: l.map((y, i) => (a.includes(y) ? i : -1)).filter((i) => i >= 0), names: l.map((y) => y.ko), say: SAY.mates(W.ko[0]) }]; }
    case 'P': { const o = near(c, W, 1, { ok: (x) => CHO(x.ko) !== CHO(W.ko) }); return [{ m: 2, pairs: [W, ...o].map((y) => [y.f, txt(y), y.ko]), say: SAY.pair, box: 'prop.basket' }]; }
    case 'M3': { const A = c.D.W[W.op], o = c.D.list.find((x) => x.th === 'feel' && x.op && x.id !== W.id && x.id !== W.op && met(c.w, x.id) && met(c.w, x.op)); return [{ m: 2, pairs: [[W.f, A.f, `${W.ko}, ${A.ko}!`], ...(o ? [[o.f, c.D.W[o.op].f, `${o.ko}, ${c.D.W[o.op].ko}!`]] : [])].concat(o ? [] : near(c, W, 1, { ok: (x) => !x.op || x.th !== 'feel' }).map((y) => [y.f, y.f, y.ko])), say: SAY.op, box: 'prop.basket' }]; }
    case 'K3': { const P = usable(c.w, W.p3, c.num)[0], [l] = mix(c, W, near(c, W, 2, { same: true })); return [{ m: 11, order: [[W.f, P.n]], shelf: l.map((y) => y.f), names: l.map((y) => y.ko), say: `baker:${P.s} 주세요.`, count: 1 }]; }
    case 'P3': case 'E3': case 'S4': case 'E4': { const key = L >= 4 || way[1] === '4' ? 'p4' : 'p3', U = usable(c.w, W[key], c.num), P = U[c.n % Math.min(2, U.length)] || U[0], [l, ans] = mix(c, P, phrases(c, W, key, P)), eng = way[0] === 'E'; if (l.length < 2) return roundsFor(c, W, 1, 'L'); return [{ m: 13, opts: l.map((y) => y.f), ans, names: l.map((y) => (eng ? 'en1:' + (y.em || y.e) : y.nm || y.s)), say: eng ? 'en:' + P.e : P.s }]; }
    case 'O4': { const P = usable(c.w, W.p4, c.num)[0], i = P.s.lastIndexOf(' '), a = P.s.slice(0, i), b = P.s.slice(i + 1), v = VERB(c, P.s), pic = c.D.list.find((y) => y.id !== W.id && a.startsWith(y.ko) && met(c.w, y.id)), who = VB(W) ? (pic ? pic.f : 'jo:sit0') : W.f; return [{ m: 9, cards: [`tag:${who}|${a}`, v ? `tag:${v.f}|${b}` : 'txt:' + b], names: [a, b], say: SAY.order, done: P.s }]; }
    case 'T4': { const P = usable(c.w, W.p4, c.num)[0], [l, right] = mix(c, P, phrases(c, W, 'p4', P)), ok = (hash(W.id) + c.n) % 2 === 0; if (l.length < 2) return roundsFor(c, W, 1, 'L'); return [{ m: 20, q: 'spk', qs: SAY.teach(P.s), a: l[ok ? right : (right + 1) % l.length].f, ok, opts: l.map((y) => y.f), right, names: l.map((y) => y.s) }]; }
    case 'C4': { const a = CMD[W.ko], o = Object.entries(CMD).filter(([k]) => k !== W.ko && c.D.list.some((x) => x.ko === k && met(c.w, x.id))).map((x) => x[1]).slice(0, 2); return [{ m: 7, k: 'quiz', a, known: mix(c, a, o)[0] }]; }
    case 'R5': { const q = three({ prefer: (x) => (x.ko[0] === W.ko[0] ? 1 : 0) }); return [{ m: 4, show: txt(W), opts: q.opts, ans: q.ans, names: q.names, say: SAY.read }]; }
    case 'W5': return syl(W.ko).map((g, i, a) => ({ m: 6, g, way: 'wide', say: SAY.trace, snd: i === a.length - 1 ? W.ko : 'letter:' + g }));
    case 'F5': { const f = W.ko[0], o = near(c, W, 2, { ok: (x) => x.ko[0] !== f }).map((x) => x.ko[0]).filter((x, i, a) => a.indexOf(x) === i), [l, ans] = mix(c, f, o); return [{ m: 13, top: W.f, opts: l.map((x) => 'txt:' + x), ans, names: l.map((x) => 'letter:' + x), say: SAY.first(W.ko), done: W.ko }]; }
    case 'A5': { const f = W.en[0].toLowerCase(), S = { b: 'dp', d: 'bp', p: 'bq', q: 'pg', m: 'nw', n: 'mh', w: 'mv', v: 'wy', u: 'nv', h: 'nk', c: 'eo', e: 'ca', o: 'ca', a: 'eo', i: 'lt', l: 'it', t: 'lf', f: 'tr', r: 'nf', s: 'zc', z: 'sx', g: 'qy', y: 'vg', j: 'gi', k: 'hx', x: 'kz' }[f], [l, ans] = mix(c, f, [...S]); return [{ m: 13, top: W.f, opts: l.map((x) => 'en:' + x), ans, say: SAY.firstEn, names: l.map((x) => 'en1:' + x.toUpperCase()), done: en1(W) }]; }
    case 'L5': { const L2 = [...W.en.toLowerCase().replace(/[^a-z]/g, '')].slice(0, 6), g = L2[(hash(W.id) + c.n) % L2.length]; return [{ m: 17, ref: 'en:' + g, opts: L2.map((x) => 'en:' + x), want: L2.map((x, i) => (x === g ? i : -1)).filter((i) => i >= 0), say: SAY.letter, done: en1(W), wide: 0 }]; }
    default: throw new Error('모르는 방식 ' + way);
  }
}
// ── 다섯째 날의 모으기 놀이(81번 4-3을 넓힌 일곱)
const SFX = { 오리: 'quack', 고양이: 'meow', 강아지: 'bark', 새: 'tweet', 개구리: 'ribbit', 버스: 'bus', 시계: 'tick', 물: 'water', 북: 'drum', 바람: 'wind' };
const BIN = { food: ['card.apple', '먹는 것'], home: ['card.chair', '집에 있는 것'], animal: ['card.dog', '동물'], people: ['word.family', '사람'], body: ['card.hand', '몸'], action: ['jo:run2', '움직이는 말'], play: ['card.ball', '가지고 노는 것'], ride: ['card.car', '타는 것'], feel: ['word.happy', '느낌'], nature: ['card.sun', '하늘과 땅'], town: ['card.house', '동네'], color: ['shape.circle.red', '색과 모양'] };
const others = (c, th) => c.D.list.filter((x) => x.th !== th && met(c.w, x.id) && x.f !== BIN[x.th][0]);
export function canGather(c, T, game, ids) { const L = ids.map((id) => c.D.W[id]), th = L[0] && L[0].th; if (L.length < 2) return false; switch (game) { case 'kinds': return others(c, th).length > 1; case 'sniff': return L.filter((x) => x.k).length > 2; case 'sound': return L.filter((x) => SFX[x.ko] && x.en !== 'boat').length > 1; case 'bakery': return ['food', 'home', 'play'].includes(th) && L.length > 2; default: return L.length > 2; } }
export function gatherRounds(c, T, { game, ids }, few) {
  const L = ids.map((id) => c.D.W[id]), th = L[0].th, R = [], N = few ? 2 : 3, add = (W, r) => R.push({ id: W.id, r }), opt = (W, src = L, k = 3) => { const [l, ans] = mix(c, W, rot(src.filter((x) => x.id !== W.id && x.f !== W.f && x.ko !== W.ko), hash(W.id) + c.n).slice(0, k - 1)); return { l, ans }; };
  if (game === 'kinds') { const o = rot(others(c, th), c.n * 3), t2 = o[0].th, B = o.filter((x) => x.th === t2).slice(0, 2), A = L.slice(0, Math.min(MAXK - B.length, L.length)), I = (l) => l.map((x) => [x.f, x.th === th ? 0 : 1, x.ko]); [[...A.slice(0, 2), ...B.slice(0, 1)], [...A.slice(2, 4), ...B.slice(-1)]].filter((g) => g.some((x) => x.th === th)).forEach((g) => add(g[0], { m: 8, bins: [BIN[th][0], BIN[t2][0]], items: I(g), say: '끼리끼리 상자에 넣어 줘!', why: '무엇끼리 모으는 상자일까?' })); return R; }
  for (const W of game === 'sniff' ? L.filter((x) => x.k).slice(0, N) : game === 'sound' ? L.filter((x) => SFX[x.ko]).slice(0, N) : L.slice(0, N)) {
    const { l, ans } = opt(W), opts = l.map((x) => x.f), names = l.map((x) => x.ko);
    if (game === 'sniff') add(W, { m: 13, opts, ans, names, say: `${T.words[W.k].hint} 무엇일까?` }); else if (game === 'sound') add(W, { m: 13, opts, ans, names, say: ['sfx:' + SFX[W.ko], '무슨 소리일까?'] });
    else if (game === 'where') add(W, { m: 5, things: opts, ans, names, peek: 'half', say: VB(W) ? SAY.fetchV(W.ko).replace('물어 와', '찾아 줘') : SAY.where(W.ko) }); else if (game === 'walk') { const p = rot(L, R.length); add(W, { m: 19, pins: p.map((x) => [x.f, x.ko]), ask: p.indexOf(W), say: VB(W) ? SAY.fetchV(W.ko).replace('물어 와', '찾아 줘') : SAY.where(W.ko) }); }
    else if (game === 'bakery') add(W, { m: 11, order: [[W.f, 1]], shelf: opts, names, say: `${['baker', 'hana', 'duri'][R.length % 3]}:${W.ko} 주세요.` }); else add(W, { m: 20, q: txt(W), qs: SAY.teach(W.ko), a: opts[R.length % 2 ? ans : (ans + 1) % opts.length], ok: R.length % 2 === 1, opts, right: ans, names });
  }
  return R;
}
const MAXK = 5;
// 깊어지는 날의 그림판(1바퀴 넷째 날): 그림들 가운데서 찾기
export const boardRound = (c, ids, id) => { const L = ids.map((x) => c.D.W[x]), W = c.D.W[id]; return [{ m: 19, pins: L.map((x) => [x.f, x.ko]), ask: ids.indexOf(id), say: VB(W) ? SAY.fetchV(W.ko).replace('물어 와', '찾아 줘') : SAY.where(W.ko) }]; };
export const syllables = syl;
