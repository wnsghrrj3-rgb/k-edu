// 칸 하나를 판 다섯으로 펴서 끝까지 논다. 졸업선(en-N-grad)과 살펴보기(en-N-probe)도 여기서
import { area, F, J, V, ask, opening, headText, Place, kit, HERE, N, METHODS, WORDS, WORD, CHANT, BOOKS, GRAD, PROBE, LINE, TWICE, ctx, say, key, preload, spec, wordLine, pic, textOf } from '../en.js';
import * as command from '../methods/command.js'; import * as teach from '../methods/teach.js'; import * as chant from '../methods/chant.js'; import { song } from '../methods/song.js';
const MODE = { show: 'demo', with: 'together', solo: 'alone' }, OWN = { command, teach, chant }, NO = { fetch: 4, hide: 5, trace: 6, sort: 8, bakery: 11, stepping: 12, listen: 13, compare: 16, picture: 19 };
const COLOR = (w) => WORD[w] && WORD[w].kind === 'c', TILE = /^(red|yellow|blue|green|orange|pink|white|black|purple|brown)$/;
let exam = false;

// 자료의 판 하나 → 그 방법이 받는 판. 답의 자리는 판마다 섞는다. 판의 모양(kind)은 여기서만 푼다
//   W 놓이는 차례의 이름 · opts 얼굴 · names 이름의 말 · asks 물음 · cheer 맞았을 때 Yes! 뒤의 말 · texts 얼굴마다의 글자
const kindLine = (q, w) => { const p = q.say.split('.')[0]; return (/^(tw|cmd)$/.test(p) && LINE[p + '.' + key(w)] ? p + '.' : null) ? p + '.' + key(w) : wordLine(w); };
export function toRound(q, i, cell = {}) {
  const K = q.kind || 'word', low = q.case === 'lower', W = kit.shuffle([q.target, ...(q.others || [q.other])]), ans = W.indexOf(q.target), LET = /^(letter|pair-case|first-letter|trace)$/.test(K), first = K === 'first-letter';
  const opts = W.map((w) => (LET ? 'abc.' + (low ? w.toLowerCase() : w) : pic(w, i))), anchor = (l) => Object.keys(LINE).find((k) => k.startsWith('lf.' + l + '.'));
  const ids = W.map((w, k) => (LET ? (first && k !== ans ? anchor(w) : 'ln.' + w) : kindLine(q, w))), names = ids.map(spec), texts = LET ? {} : Object.fromEntries(W.map((w, k) => [opts[k], textOf(w)]));
  const tail = K === 'letter-word' ? [`lf.${q.letter}.${key(q.target)}`] : first ? [`lf.${q.target}.${key(q.word)}`] : q.first ? [q.first] : /^(f|tw|cmd)\./.test(q.say) ? [q.say] : [ids[ans]];
  const b = { ...q, kind: K, i, W, ans, names, opts, texts, words: false, say: spec(q.say), asks: TWICE && K === 'word' ? [wordLine(q.target), q.say] : first ? [q.say, q.then] : [q.say], again: TWICE ? [q.say] : null, cheer: tail, dark: exam || (N > 1 && q.step === 'solo'), blank: LET && !first && !low, cell };
  if (first) Object.assign(b, { top: pic(q.word, i), texts: { [pic(q.word, i)]: textOf(q.word) }, maskText: textOf(q.word), mask: textOf(q.word) });
  switch (q.method) {
    case 'hide': return { ...b, things: opts, peek: 'half', labels: LET ? null : W.map(textOf) };      // 위로 반쯤 보인다: 듣고 고를 수 있게. 낱말 글자는 가리개 아래에
    case 'sort': { const tile = (w) => (!LET && COLOR(w) && TILE.test(w) ? 'tile.' + w : null), it = first ? pic(q.word, i) : tile(q.target) ? 'sock.' + q.target : opts[ans]; return { ...b, bins: W.map((w, k) => tile(w) || opts[k]), btexts: LET ? [] : W.map(textOf), texts: { ...b.texts, [it]: textOf(first ? q.word : q.target) }, items: [[it, ans, names[ans]]] }; }
    // 담으면 곧바로 손님에게 간다: 종은 저절로 울리고, 다른 것을 담았으면 봉투에서 저절로 나온다. 수를 듣고 담을 때(count)는 아이가 종을 친다
    case 'bakery': {
      const T = { thanks: spec('p.thanks') }; if (q.count) { const f = pic(q.target.split(' ')[1], i), NUM = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']; return { ...b, ...T, opts: [f], names: null, shelf: [f], order: [[f, q.count]], count: 'en', texts: { [f]: q.target.split(' ')[1] }, map: Object.fromEntries(NUM.slice(1).map((x) => ['en1:' + x, spec('w.' + x.toLowerCase())])), counting: true }; }
      return { ...b, ...T, shelf: opts, order: [[opts[ans], 1]], skip: (e) => /^(prop\.paperbag|toy\.bakery\.deskbell)$/.test(e._f), auto: async (c, [w]) => { if (w._f === 'toy.bakery.deskbell') { await J.wait(.2, c.t); return w; } if (w._f === 'prop.paperbag') { await c.wrong(); c.again(); return w; } return null; } };
    }
    case 'compare': return { ...b, a: opts[0], b: opts[1], quick: true };
    case 'picture': return { ...b, pins: opts.map((f, k) => [f, names[k]]), ask: ans };
    default: return b;
  }
}
// 잇달은 징검다리 판은 길 하나로 잇는다: 판 하나가 돌 한 걸음
const path = (Q) => { const R = Q.map((x) => x.r); return { ...R[0], path: R.map((r) => ({ opts: r.opts, ans: r.ans, say: r.say })), names: Object.assign({}, ...R.map((r) => Object.fromEntries(r.opts.map((f, k) => [f, r.names[k]])))), texts: Object.assign({}, ...R.map((r) => r.texts)), done: spec('p.good') }; };

// 판들을 차례로. 돌려주는 것 = 판마다의 틀린 횟수
export async function rounds(t, id, Q, { dots = true, cell } = {}) {
  const L = Q.map((q, i) => ({ q, r: q.method === 'chant' ? { ...q, i } : toRound(q, i, cell) })), miss = Q.map(() => 0), n = L.length; if (dots) F.dots(n, 0); let looked = 0;
  for (let i = 0; i < n; i++) {
    const { q, r } = L[i], mode = MODE[q.step] || 'alone'; F.round(id, i + 1);
    if (q.method === 'stepping') {
      let k = i; while (k + 1 < n && L[k + 1].q.method === 'stepping') k++; const G = L.slice(i, k + 1), p = path(G), c = ctx(t, p, mode); let at = 0; c.aim(G[0].r);
      c.onTell = async () => { miss[i + at] = c.misses; at++; if (dots) F.dots(n, i + at); c.misses = 0; c.mode = MODE[G[at].q.step] || 'alone'; c.demo = c.mode === 'demo'; c.aim(G[at].r); F.round(id, i + at + 1); if (c.demo) { await c.quiz(); F.chk(t); } else c.quiz(); };
      c.i = 0; c.n = 1; await METHODS[12].run(c, p); miss[i + at] = c.misses; i = k;
    } else {
      // 그림책 장면: 처음 두 판은 반짝이는 것을 다 눌러 본 뒤에 묻는다. 셋을 배우는 칸은 셋 다 놓인다. 여섯을 배우는 칸은 판마다 셋씩
      if (q.method === 'picture' && looked < 2) { looked++; const P = Q.filter((x) => x.method === 'picture'), all = N > 2 ? r.W : [...new Set(P.flatMap((x) => [x.target, ...(x.others || [x.other])]))].slice(0, 3), fr = /^f\.\w+\./.exec(q.say), line = (w) => (fr && LINE[fr[0] + key(w)] ? fr[0] + key(w) : wordLine(w)), e = { explore: true, words: false, pins: all.map((w) => [pic(w, i), spec(line(w))]), texts: Object.fromEntries(all.map((w) => [pic(w, i), textOf(w)])), ask: null }; const x = ctx(t, e, mode); await METHODS[19].run(x, e); await V.idle(); await J.wait(.6, t); }
      const rr = r.method === 'chant' ? { ...r, chant: CHANT[r.chant], blankBar: N > 1 && i === 2 } : r, c = ctx(t, rr, mode); c.i = i; c.n = n; c.last = i + 1 === n || Q[i + 1].method !== q.method; if (rr.counting) c.wrong = () => recount(c); await (OWN[q.method] || METHODS[NO[q.method]]).run(c, c.r); miss[i] = c.misses; if (c.said) said.add(c.said);
    }
    kit.leave([...F.ui.querySelectorAll('.ecl')]); if (dots) F.dots(n, i + 1); await V.idle(); F.guide(''); await J.wait(.5, t);
  }
  return miss;
}
// 담은 것이 모자라거나 넘칠 때: 갸웃하고 봉투에 담은 것을 같이 센다
async function recount(c) { const { t } = c; c.misses++; F.turn('jo'); F.miss(); await J.hmm(t); const P = [...F.ui.querySelectorAll('.fc.thing')].filter((e) => e._f === c.r.shelf[0] && e.tagName === 'DIV'); for (const [i, e] of P.slice(0, 10).entries()) { kit.hopEl(e); await F.talk(spec(['', 'w.one', 'w.two', 'w.three', 'w.four', 'w.five', 'w.six', 'w.seven', 'w.eight', 'w.nine', 'w.ten'][i + 1]), .3, t); } }
const said = new Set();
const linesOf = (Q) => Q.flatMap((q) => { const L0 = /^(letter|pair-case|first-letter|trace)$/.test(q.kind || ''); return [q.say, q.then, q.first, ...(L0 ? [q.target, ...q.others].map((x) => 'ln.' + x) : q.kind === 'phrase' ? [] : [q.target, ...(q.others || [q.other]), q.did].filter(Boolean).map(wordLine))]; }).filter((k) => k && LINE[k]);

// 조림이는 첫 판의 자리에 앉아서 기다린다: 걸어 들어오는 동안을 기다리지 않아야 머리말이 들릴 때 누를 것이 이미 보인다
const SEAT = { command: kit.DOG.mid, listen: kit.DOG.mid, compare: kit.DOG.mid, bakery: [kit.DOG.left[0] + 44, kit.DOG.left[1]] };
async function open(t, { head, line, adult, place, first }, q = new URLSearchParams()) {
  F.clearUI(); Place.show(place, { weather: 'sunny' }); Place.sleepToys(); preload([line, 'p.yes', 'p.no', 'p.good', 'p.thanks']); headText(head);
  const told = area.header({ area: HERE, head, adult, step: +q.get('step') || 0, of: +q.get('of') || 0 }); opening(told.then(() => J.wait(area.rules(N).gap, t))); if (first === 'hide') await J.place(...kit.DOG.left, t); else { await J.want(['sit0', 'sit2'], t); const [x, y] = SEAT[first] || kit.DOG.left; Object.assign(J.dog, { x, y, flip: 1 }); J.setSprite('sit0', 0); }
}
async function finale(t) { F.clearUI(); Place.wakeToys(); await Promise.all([say('p.good'), Place.finale(t)]); F.chk(t); }

export async function playCell(t, cell, q) {
  const I = cell.items, Q = I.rounds.map((r) => ({ ...r, chant: I.chant })); preload([...linesOf(Q), ...(I.chant ? CHANT[I.chant].lines : []), ...(I.intro || [])]); said.clear();
  await open(t, { head: cell.head, line: cell.head_line, adult: cell.adult, place: cell.place, first: I.song ? (I.lines.length > 1 ? '' : 'listen') : Q[0] && Q[0].kind === 'first-letter' ? '' : Q[0].method }, q); let tries = 0; void BOOKS; void ask;
  if (I.song) await song(t, cell, (i, n) => F.dots(n, i)); else tries = (await rounds(t, cell.id, Q, { cell })).reduce((a, b) => a + b, 0);
  await finale(t); return { tries, said: [...said] };
}

// ── 졸업선. 첫 번에 맞힌 것을 센다. 몇 개 맞았는지는 어디에도 보이지 않는다. 물음에서는 답의 글자가 빛나지 않는다
const PAIR = { big: 'small', small: 'big', happy: 'sad', sad: 'happy' };
const other = (w) => { if (PAIR[w]) return PAIR[w]; const k = WORD[w].kind, near = (x) => (/[nm]/.test(k) ? /[nm]/.test(x.kind) && x.unit !== WORD[w].unit : x.kind === k); return kit.shuffle(WORDS.filter((x) => x.en !== w && near(x)))[0].en; };
export function gradRounds() {
  const w = kit.shuffle(GRAD.words).slice(0, GRAD.from_words).map((x) => ({ step: 'solo', method: 'listen', target: x, others: [other(x)], say: 'q.' + key(x) })), A = kit.shuffle(GRAD.actions).slice(0, GRAD.from_actions).map((x) => ({ step: 'solo', method: 'command', target: x, others: [kit.shuffle(GRAD.actions.filter((y) => y !== x))[0]], say: 'c.' + x }));
  return [...w.slice(0, 3), A[0], ...w.slice(3), A[1]];
}
// 돌려주는 것 = 넘었나
export async function grad(t) {
  exam = true; const Q = gradRounds(); preload(linesOf(Q)); await open(t, { head: GRAD.head, line: 'h.grad', adult: GRAD.adult || '졸업선 — 듣고 둘 가운데 고르기 여섯, 조림이에게 시키기 둘. 도와주지 말고 지켜봐 주세요', place: 'yard', first: Q[0].method });
  const miss = await rounds(t, `${HERE}-${N}-grad`, Q), ok = miss.filter((m) => !m).length >= GRAD.pass, tries = miss.reduce((a, b) => a + b, 0);
  if (ok) { area.done(`${HERE}-${N}-grad`, { tries, skipped: false }); area.graduate(HERE); await finale(t); await J.good(t, true); return true; }
  area.done(`${HERE}-${N}-more`, { tries, skipped: false }); F.clearUI(); await J.place(640, 640, t); await J.show('wave', .16, 0, t); await J.wait(1.2, t); return false;      // 못 넘었다는 말은 없다. 옆으로 넓힌 칸이 길에 나타난다
}
// 살펴보기: 물음 넷. 결과는 어디에도 적지 않는다(오늘의 놀이에 끼우기와 부모에게 묻기는 틀의 몫)
export async function probe(t) { exam = true; const Q = PROBE.questions.map((q) => ({ ...q, step: 'solo' })); preload(linesOf(Q)); await open(t, { head: PROBE.head, line: 'h.probe', adult: '살펴보기 — 영어를 얼마나 아는지 물음 넷으로 봅니다. 도와주지 말고 지켜봐 주세요', place: 'park', first: Q[0].kind === 'pair-case' ? '' : Q[0].method }); const miss = await rounds(t, PROBE.id, Q); await finale(t); return miss.filter((m) => !m).length; }
