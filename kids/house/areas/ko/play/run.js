// 칸 하나를 판들로 펴서 끝까지 논다. 졸업선(ko-1-grad)과 살펴보기(ko-1-peek)도 여기서
import { ART, area, F, J, V, kit, Place, HERE, N, W, WORDS, T, KEY, head, say, rest, preload, method, childName, sfx, shuffle, weather, away } from '../ko.js';
import { round } from '../methods/two.js'; import { rhythm } from '../methods/rhythm.js'; import { draw } from '../methods/draw.js'; import { name, mine, pict, askName } from '../methods/name.js'; import { story } from '../methods/story.js'; import { book } from '../methods/book.js';
// 이름을 맞히면 그것의 흉내 말이 한 번 따라 나온다(고양이 … 야옹). 눈은 몸의 눈과 소리가 같아 넣지 않는다
const MIM = { 강아지: '멍멍', 고양이: '야옹', 오리: '꽥꽥', 돼지: '꿀꿀', 토끼: '깡충깡충', 나비: '훨훨', 개구리: '폴짝폴짝', 자동차: '빵빵', 기차: '칙칙폭폭', 트럭: '부릉부릉', 자전거: '따르릉', 비: '주룩주룩', 바람: '쌩쌩', 별: '반짝반짝', 북: '둥둥', 공: '통통', 그네: '흔들흔들', 미끄럼틀: '주르륵', 손: '짝짝', 발: '쿵쿵', 자요: '쿨쿨', 울어요: '엉엉', 시계: '째깍째깍', 문: '똑똑', 사과: '아삭아삭', 당근: '아삭아삭', 물: '꿀꺽', 먹어요: '냠냠' };
const word = (id) => { const w = W[id]; return { id, f: w.f, name: w.say, text: w.ko, mim: KEY[MIM[w.ko]] || '' }; }, MODE = ['demo', 'together', 'alone', 'alone', 'alone', 'alone'], BIG = 400;
const ofWord = (r, i, four) => ({ m: method(r.method), mode: MODE[i], a: word(r.ask), b: word(r.other), q: W[r.ask].ask, four, ids: [r.ask, r.other] });
// 처음 나온 방법은 보여 주기를 두 판: 첫째 방법이면 맨 앞에 하나 더, 둘째 방법이면 그 방법의 첫 판 앞에 하나
function shown(R, cell) {
  const F1 = cell.first_time || [], [a, b] = cell.methods, k = R.findIndex((r) => r.m === b && r.m !== a), out = R.slice(); if (F1.includes(b) && k > 0) out.splice(k, 0, { ...R[Math.min(k + 1, R.length - 1)], mode: 'demo' }); if (F1.includes(a) && R[2]) out.splice(1, 0, { ...R[2], mode: 'demo' }); return out;
}
// 오가며 고르기: 모든 낱말이 한 번씩 물어지고, 옆에는 다음 낱말
export function review(cell) {
  const I = cell.items, top = +/(\d+)\s*$/.exec(I.pool)[1], by = {}; for (const w of WORDS) if (w.week <= top && !I.words.includes(w.id) && w.theme !== 'do' && w.theme !== 'feel') (by[w.theme] = by[w.theme] || []).push(w.id);
  const G = shuffle(Object.values(by).filter((l) => l.length >= 4)).slice(0, Math.floor((I.draw_more || 0) / 4)).map((l) => shuffle(l).slice(0, 4)), m = cell.methods.map((x) => (x === 'picture' ? 'listen' : x));
  return G.flatMap((g, k) => g.map((id, i) => ({ m: m[(k + 1) % m.length], mode: 'alone', a: word(id), b: word(g[(i + 1) % 4]), q: W[id].ask, ids: [id, g[(i + 1) % 4]] })));
}
export function rounds(cell) {
  const I = cell.items, [m1, m2] = cell.methods;
  if (I.kind === 'name4' || I.kind === 'review') { const four = I.words.map(word), R = shown(I.rounds.map((r, i) => ofWord(r, i, four)), cell); return I.kind === 'review' ? [...R, ...review(cell)] : R; }
  if (I.kind === 'mimetic') { const X = I.pairs.map((p, i) => ({ f: `ko.mm.${I.set}.${i + 1}`, name: p.say, text: p.text, say: p.say })), beat = (m) => m === 'drum' || m === 'chant', pick = (m, L, mode = 'alone') => L.map(([i, j], k) => ({ m, mode: k ? (k === 1 && mode === 'demo' ? 'together' : 'alone') : mode, a: X[i], b: X[j], q: X[i].say, ids: [X[i].say, X[j].say] })), four = [[0, 1], [1, 2], [2, 3], [3, 0]], two = [[0, 2], [1, 3]], B = [{ beat: 1, m: m1, two: [X[0], X[1]] }, { beat: 1, m: m1, two: [X[2], X[3]] }]; if (beat(m1)) return [...B, ...pick(m2, four, 'demo')]; return beat(m2) ? [...pick(m1, four, 'demo'), ...B.map((b) => ({ ...b, m: m2 }))] : shown([...pick(m1, four, 'demo'), ...pick(m2, two)], cell); }
  if (I.kind === 'sentence') { const X = I.pairs.map((p) => { const g = (x) => T.thing(x) || 'say:' + x, own = KEY[p.other]; return { a: { f: g(p.text), name: p.say, text: p.text }, b: { f: g(p.other), name: own, text: p.other }, q: p.say, full: true, big: BIG, ids: [p.say, own] }; }); return shown([0, 1, 2, 3, 0, 1].map((k, i) => ({ ...X[(i > 3 ? k + 2 : k) % X.length], m: i > 3 ? m2 : m1, mode: MODE[i] })), cell); }
  if (I.kind === 'opposite') {
    const half = I.pairs.length > 2 ? 2 : I.pairs.length, both = (p, m, k) => { const one = `card.${p.a}.pair`, [fa, fb] = (ART[one] || {}).file && I.set < 'o4' ? ['half:0:' + one, 'half:1:' + one] : T.PAIR[p.picture], A = { f: fa, name: W[p.a].say, text: W[p.a].ko, id: p.a }, B = { f: fb, name: W[p.b].say, text: W[p.b].ko, id: p.b }, flip = k % 2; const s = { m, l: flip ? B : A, r: flip ? A : B, big: 340, ids: [p.a, p.b] }; return [{ ...s, a: A, b: B, q: W[p.a].ask, next: m === 'compare' }, { ...s, a: B, b: A, q: W[p.b].ask, stay: m === 'compare' }]; };
    const one = I.pairs.slice(0, half).flatMap((p, k) => both(p, m1, k)), more = half < I.pairs.length ? I.pairs.slice(half).flatMap((p, k) => both(p, m2, k + 1)) : I.pairs.map((p, k) => both(p, m2, k + 1)[k % 2]).map((r) => (r.next || r.stay ? { ...r, next: false, stay: false } : r)); return shown([...one, ...more].map((r, i) => ({ ...r, mode: MODE[Math.min(i, 5)] })), cell).map((r, i, L) => (r.next && L[i + 1] && !L[i + 1].stay ? { ...r, next: false } : r.stay && !(L[i - 1] || {}).next ? { ...r, stay: false } : r));
  }
  return [];
}
const keysOf = (R) => R.flatMap((r) => [r.q, r.a && r.a.name, r.b && r.b.name, r.a && r.a.mim, ...(r.two || []).map((x) => x.say)]).filter((k) => k && typeof k === 'string');

export async function playCell(t, cell, q) {
  const I = cell.items, c = { tries: 0 }, dots = (i, n) => F.dots(n, i); F.clearUI(); Place.show(cell.place, { weather: weather(I.when) }); Place.sleepToys(); const tale = I.kind === 'story' || I.kind === 'book'; if (I.kind === 'story') F.stage.classList.add('telling'); if (tale) away(); else await J.place(...kit.DOG.left, t);
  const R = rounds(cell), n = R.length; window.__ko = { cell: cell.id, R, c }; preload([...keysOf(R), 'fb.this', 'fb.together', 'fb.good.1', 'fb.good.2', 'fb.good.3', 'fb.end.1', ...(I.scenes || []).map((s) => s.say)]);
  if (n) dots(0, n); await head({ head: cell.head, adult: cell.adult, step: +q.get('step') || 0, of: +q.get('of') || 0 }); F.chk(t); await rest(t);
  if (I.kind === 'story') await story(t, cell, dots); else if (I.kind === 'book') await book(t, cell, dots, c); else if (I.kind === 'myname') await name(t, I.step, c, dots); else if (I.kind === 'draw') await draw(t, I.shape, I.surfaces, () => say(KEY[cell.head]), (i) => dots(i, I.surfaces.length));
  else for (const [i, r] of R.entries()) { F.round(cell.id, i + 1); if (r.beat) await rhythm(t, r.two, r.m); else c.tries += await round(t, r, c); dots(i + 1, n); }
  if (I.kind === 'draw') { await say('draw.end'); F.chk(t); await rest(t); }
  F.clearUI(); Place.wakeToys(); await Promise.all([say('fb.end.1'), Place.finale(t)]); F.chk(t); return c.tries;
}

// ── 졸업선: 주제가 서로 다른 여섯 + 이름 딱지 둘(이름이 없으면 낱말 여덟). 첫 번에 맞힌 것을 센다. 몇 개 맞았는지는 어디에도 보이지 않는다
export function gradRounds(g) {
  const by = {}; for (const w of WORDS) (by[w.theme] = by[w.theme] || []).push(w.id); const kid = childName(), nm = g.items.find((x) => x.kind === 'myname').n, nw = g.of - (kid ? nm : 0);
  const Q = shuffle(Object.values(by)).slice(0, nw).map((l) => { const [a, b] = l[0].startsWith('feel') ? [l[0], l[1]] : shuffle(l); return { m: 'listen', mode: 'alone', quiet: true, a: word(a), b: word(b), q: W[a].ask, ids: [a, b] }; });
  if (kid) [pict(0), { html: null }].forEach((x, i) => Q.splice(2 + i * 4, 0, { m: 'listen', mode: 'alone', quiet: true, a: mine(false), b: i ? tagJo() : x, q: askName, ids: ['name'] })); return Q;
}
const tagJo = () => ({ html: '<span class="ntag" style="font-size:calc(var(--w)*.267)">조림이</span>', name: 'name.fallback' });
export const PEEK = ['food', 'animal', 'ride', 'color'];
export function peekRounds() { return PEEK.map((th) => { const [a, b] = shuffle(WORDS.filter((w) => w.theme === th).map((w) => w.id)); return { m: 'listen', mode: 'alone', quiet: true, a: word(a), b: word(b), q: W[a].ask, ids: [a, b] }; }); }
async function asks(t, R, place) { const c = { tries: 0 }; let miss = 0; F.clearUI(); Place.show(place); Place.sleepToys(); await J.place(...kit.DOG.left, t); window.__ko = { R, c }; F.dots(R.length, 0); await head({ head: '', adult: '이름을 듣고 둘 가운데 골라요. 도와주지 말고 지켜봐 주세요' }); for (const [i, r] of R.entries()) { if (await round(t, r, c)) miss++; F.dots(R.length, i + 1); } return miss; }
export async function grad(t, g) {
  const R = gradRounds(g), miss = await asks(t, R, 'living'), ok = R.length - miss >= g.need; F.clearUI(); Place.wakeToys(); V.stop();
  if (ok) { area.done(`${HERE}-${N}-grad`, { tries: miss, skipped: false }); area.graduate(HERE); await Promise.all([say('fb.end.1'), Place.finale(t)]); await J.good(t, true); return ''; }
  await J.place(640, 640, t); await J.show('bow', .16, 0, t); await J.wait(.7, t); sfx('spring'); await J.go(900, 640, 'run', t); await J.go(420, 640, 'run', t); await J.sitDown(t); await J.show('wave', .16, 0, t); await J.wait(1, t); return 'more=1';      // 「더 놀고 다시 하자」는 몸짓만. 말도 표시도 없다
}
export async function peek(t) { const R = peekRounds(), miss = await asks(t, R, 'park'); area.done(`${HERE}-${N}-peek`, { tries: miss, skipped: false }); F.clearUI(); Place.wakeToys(); await Promise.all([say('fb.end.1'), Place.finale(t)]); return miss; }

