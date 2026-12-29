// 칸 하나를 판 다섯으로 펴서 끝까지 논다. 졸업선(en-1-grad)과 살펴보기(en-1-probe)도 여기서
import { area, F, J, V, ask, opening, Place, kit, HERE, N, METHODS, WORDS, WORD, CHANT, GRAD, PROBE, ctx, say, preload, spec, wordLine, pic } from '../en.js';
import * as command from '../methods/command.js'; import * as teach from '../methods/teach.js'; import * as chant from '../methods/chant.js'; import { song } from '../methods/song.js';
const MODE = { show: 'demo', with: 'together', solo: 'alone' }, OWN = { command, teach, chant }, NO = { fetch: 4, hide: 5, sort: 8, bakery: 11, stepping: 12, listen: 13, compare: 16, picture: 19 };
const coin = () => Math.random() < .5, COLOR = (w) => WORD[w] && WORD[w].kind === 'c';

// 자료의 판 하나 → 그 방법이 받는 판. 답의 자리(왼쪽 · 오른쪽)는 판마다 섞는다
export function toRound(q, i) {
  const flip = coin(), W = flip ? [q.other, q.target] : [q.target, q.other], opts = W.map((w) => pic(w, i)), ans = flip ? 1 : 0, names = W.map((w) => spec(wordLine(w))), b = { ...q, i, flip, ans, names, opts, qid: q.say, say: spec(q.say), nameOf: (e) => W[opts.indexOf(e._f)] };
  switch (q.method) {
    case 'hide': return { ...b, things: opts, peek: 'half' };      // 위로 반쯤 보인다: 듣고 고를 수 있게
    case 'sort': return { ...b, bins: W.map((w, k) => (COLOR(w) ? 'tile.' + w : opts[k])), bwords: W, items: [[COLOR(q.target) ? 'sock.' + q.target : opts[ans], ans, names[ans]]] };
    // 담으면 곧바로 손님에게 간다: 종은 저절로 울리고, 다른 것을 담았으면 봉투에서 저절로 나온다
    case 'bakery': return { ...b, shelf: opts, order: [[opts[ans], 1]], thanks: spec('p.thanks'), skip: (e) => /^(prop\.paperbag|toy\.bakery\.deskbell)$/.test(e._f), auto: async (c, [w]) => { if (w._f === 'toy.bakery.deskbell') { await J.wait(.2, c.t); return w; } if (w._f === 'prop.paperbag') { await c.wrong(); c.again(); return w; } return null; } };
    case 'compare': return { ...b, a: opts[0], b: opts[1], quick: true };
    case 'picture': return { ...b, pins: opts.map((f, k) => [f, names[k]]), ask: ans };
    default: return b;
  }
}
// 잇달은 징검다리 판은 길 하나로 잇는다: 판 하나가 돌 한 걸음
const path = (Q) => { const R = Q.map((x) => x.r); return { ...R[0], path: R.map((r) => ({ opts: r.opts, ans: r.ans, say: r.say })), names: Object.assign({}, ...R.map((r) => ({ [r.opts[0]]: r.names[0], [r.opts[1]]: r.names[1] }))), nameOf: null, done: spec('p.good') }; };

// 판들을 차례로. 돌려주는 것 = 판마다의 틀린 횟수
export async function rounds(t, id, Q, { dots = true } = {}) {
  const L = Q.map((q, i) => ({ q, r: q.method === 'chant' ? { ...q, i } : toRound(q, i) })), miss = Q.map(() => 0), n = L.length; if (dots) F.dots(n, 0); let looked = 0;
  for (let i = 0; i < n; i++) {
    const { q, r } = L[i], mode = MODE[q.step] || 'alone'; F.round(id, i + 1);
    if (q.method === 'stepping') {
      let k = i; while (k + 1 < n && L[k + 1].q.method === 'stepping') k++; const G = L.slice(i, k + 1), p = path(G), c = ctx(t, p, mode); let at = 0;
      c.onTell = async () => { miss[i + at] = c.misses; at++; if (dots) F.dots(n, i + at); c.misses = 0; c.mode = MODE[G[at].q.step] || 'alone'; c.demo = c.mode === 'demo'; c.aim(G[at].q); F.round(id, i + at + 1); if (c.demo) { await ask(c.word, c.q); F.chk(t); } else ask(c.word, c.q); };
      c.i = 0; c.n = 1; await METHODS[12].run(c, p); miss[i + at] = c.misses; i = k;
    } else {
      // 그림책 장면: 처음 두 판은 반짝이는 것을 다 눌러 본 뒤에 묻는다. 셋을 배우는 칸은 셋 다 놓인다
      if (q.method === 'picture' && looked < 2) { looked++; const all = [...new Set([...Q.filter((x) => x.method === 'picture').flatMap((x) => [x.target, x.other])])].slice(0, 3), e = { explore: true, pins: all.map((w) => [pic(w, i), spec(wordLine(w))]), ask: null }; const x = ctx(t, e, mode); await METHODS[19].run(x, e); await V.idle(); await J.wait(.6, t); }
      const c = ctx(t, r.method === 'chant' ? { ...r, chant: CHANT[r.chant] } : r, mode); c.i = i; c.n = n; c.last = i + 1 === n || Q[i + 1].method !== q.method; await (OWN[q.method] || METHODS[NO[q.method]]).run(c, c.r); miss[i] = c.misses;
    }
    if (dots) F.dots(n, i + 1); await V.idle(); F.guide(''); await J.wait(.5, t);
  }
  return miss;
}
const linesOf = (Q) => Q.flatMap((q) => [q.say, wordLine(q.target), wordLine(q.other), q.did && wordLine(q.did)]).filter(Boolean);

// 조림이는 첫 판의 자리에 앉아서 기다린다: 걸어 들어오는 동안을 기다리지 않아야 머리말이 들릴 때 누를 것이 이미 보인다
const SEAT = { command: kit.DOG.mid, listen: kit.DOG.mid, compare: kit.DOG.mid, bakery: [kit.DOG.left[0] + 44, kit.DOG.left[1]] };
async function open(t, { head, line, adult, place, first }, q = new URLSearchParams()) {
  F.clearUI(); Place.show(place, { weather: 'sunny' }); Place.sleepToys(); preload([line, 'p.yes', 'p.no', 'p.good', 'p.thanks']);
  const said = area.header({ area: HERE, head, adult, step: +q.get('step') || 0, of: +q.get('of') || 0 }); opening(said.then(() => J.wait(area.rules(N).gap, t))); if (first === 'hide') await J.place(...kit.DOG.left, t); else { await J.want(['sit0', 'sit2'], t); const [x, y] = SEAT[first] || kit.DOG.left; Object.assign(J.dog, { x, y, flip: 1 }); J.setSprite('sit0', 0); }
}
async function finale(t) { F.clearUI(); Place.wakeToys(); await Promise.all([say('p.good'), Place.finale(t)]); F.chk(t); }

export async function playCell(t, cell, q) {
  const I = cell.items, Q = I.rounds.map((r) => ({ ...r, chant: I.chant })); preload([...linesOf(Q), ...(I.chant ? CHANT[I.chant].lines : [])]);
  await open(t, { head: cell.head, line: cell.head_line, adult: cell.adult, place: cell.place, first: I.song ? (I.lines.length > 1 ? '' : 'listen') : Q[0].method }, q); let tries = 0;
  if (I.song) await song(t, cell, (i, n) => F.dots(n, i)); else tries = (await rounds(t, cell.id, Q)).reduce((a, b) => a + b, 0);
  await finale(t); return tries;
}

// ── 졸업선: 낱말 여섯(듣고 둘 가운데 고르기) + 동작 둘(시키기). 옆에 놓이는 것은 같은 갈래의 다른 낱말. 첫 번에 맞힌 것을 센다. 몇 개 맞았는지는 어디에도 보이지 않는다
const PAIR = { big: 'small', small: 'big', happy: 'sad', sad: 'happy' };
const other = (w) => { if (PAIR[w]) return PAIR[w]; const k = WORD[w].kind, near = (x) => (/[nm]/.test(k) ? /[nm]/.test(x.kind) && x.unit !== WORD[w].unit : x.kind === k); return kit.shuffle(WORDS.filter((x) => x.en !== w && near(x)))[0].en; };
export function gradRounds() {
  const w = kit.shuffle(GRAD.words).slice(0, GRAD.from_words).map((x) => ({ step: 'solo', method: 'listen', target: x, other: other(x), say: { big: 'q.big', small: 'q.small' }[x] || 'q.' + x })), A = kit.shuffle(GRAD.actions).slice(0, GRAD.from_actions).map((x) => ({ step: 'solo', method: 'command', target: x, other: kit.shuffle(GRAD.actions.filter((y) => y !== x))[0], say: 'c.' + x }));
  return [...w.slice(0, 3), A[0], ...w.slice(3), A[1]];
}
// 돌려주는 것 = 넘었나
export async function grad(t) {
  const Q = gradRounds(); preload(linesOf(Q)); await open(t, { head: GRAD.head, line: 'h.grad', adult: '졸업선 — 듣고 둘 가운데 고르기 여섯, 조림이에게 시키기 둘. 도와주지 말고 지켜봐 주세요', place: 'yard', first: 'listen' });
  const miss = await rounds(t, `${HERE}-${N}-grad`, Q), ok = miss.filter((m) => !m).length >= GRAD.pass, tries = miss.reduce((a, b) => a + b, 0);
  if (ok) { area.done(`${HERE}-${N}-grad`, { tries, skipped: false }); area.graduate(HERE); await finale(t); await J.good(t, true); return true; }
  area.done(`${HERE}-${N}-more`, { tries, skipped: false }); F.clearUI(); await J.place(640, 640, t); await J.show('wave', .16, 0, t); await J.wait(1.2, t); return false;      // 못 넘었다는 말은 없다. 옆으로 넓힌 칸이 길에 나타난다
}
// 살펴보기: 물음 넷. 결과는 어디에도 적지 않는다(오늘의 놀이에 끼우기와 부모에게 묻기는 틀의 몫)
export async function probe(t) { const Q = PROBE.questions.map((q) => ({ ...q, step: 'solo' })); preload(linesOf(Q)); await open(t, { head: PROBE.head, line: 'h.probe', adult: '살펴보기 — 영어 낱말을 얼마나 아는지 물음 넷으로 봅니다. 도와주지 말고 지켜봐 주세요', place: 'park', first: Q[0].method }); const miss = await rounds(t, PROBE.id, Q); await finale(t); return miss.filter((m) => !m).length; }
