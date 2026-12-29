// 사물 놀이 다섯 — 지금까지 받은 카드로 판을 짠다. (81번 4-3)
import { WORDS, j } from './words.js?v=74';
const f = (k) => 'card.' + k, ko = (k) => WORDS[k].ko;
const SOUND = { duck: 'quack', cat: 'meow', dog: 'bark', bird: 'tweet', frog: 'ribbit', bus: 'bus', clock: 'tick', water: 'water', drum: 'drum', wind: 'wind' }, SPARE = [['toy.kitchen.kettle', '주전자', 'kettle'], ['toy.door.bell', '초인종', 'doorbell']];
const KIND = { 2: ['card.apple', '먹는 것'], 1: ['card.hat', '집에서 쓰는 것'], 3: ['card.dog', '동물'], 4: ['card.car', '타는 것'], 8: ['card.ball', '가지고 노는 것'], 5: ['card.hand', '몸'], 6: ['card.sun', '하늘과 땅'], 7: ['card.house', '동네'], 9: ['card.circle', '색과 모양'] };
const rot = (a, k) => a.slice(k % a.length).concat(a.slice(0, k % a.length)), at = (i) => [0, 1, 2, 1, 0][i % 5];
export const riddle = (T, k) => `${T.words[k].hint} 무엇일까?`, where = (k) => `${j(ko(k), '는')} 어디 있지?`, kindsSay = '끼리끼리 상자에 넣어 줘!';
export function thingGame(g, T, met, day, second) {
  let M = met.filter((k) => WORDS[k]); if (M.length < 5) M = [...new Set([...M, 'bread', 'milk', 'apple', 'banana', 'cucumber'])]; const seed = day * 3, id = g.id, R = [];
  const recent = rot(M, Math.max(0, M.length - 8)), pick = (i, n, src = recent) => { const l = rot(src, seed + i * 2), a = l[0], o = l.filter((k) => k !== a).slice(0, n - 1), q = Math.min(at(i), o.length); o.splice(q, 0, a); return [o, q]; };
  for (let i = 0; i < 5; i++) {
    if (id === 'T-sniff') { const [o, q] = pick(i, Math.min([2, 3, 4, 4, 4][i], M.length)); R.push({ opts: o.map(f), ans: q, names: o.map(ko), say: riddle(T, o[q]) }); }
    else if (id === 'T-where') { const [o, q] = pick(i, 4); R.push(second ? { pins: o.map((k) => [f(k), ko(k)]), ask: q, say: where(o[q]) } : { things: o.map(f), ans: q, peek: 'half', names: o.map(ko), say: where(o[q]) }); }
    else if (id === 'T-kinds') {
      const by = {}; M.forEach((k) => (by[WORDS[k].g] = by[WORDS[k].g] || []).push(k)); let gs = Object.keys(by).filter((x) => by[x].length > 1).sort((a, b) => by[b].length - by[a].length); if (gs.length < 2) { by[1] = ['hat', 'sock']; by[2] = ['bread', 'milk']; gs = ['1', '2']; } gs = rot(gs, i > 2 ? day : 0).slice(0, i > 2 && gs.length > 2 ? 3 : 2);
      const n = [1, 2, 2, 1, 2][i], items = gs.flatMap((x, b) => rot(by[x], seed + i).slice(0, gs.length > 2 ? 1 : n).map((k) => [f(k), b, ko(k)])); R.push(second ? { pairs: gs.map((x) => { const l = rot(by[x], i); return [f(l[0]), f(l[1]), KIND[x][1] + '끼리!']; }), say: '끼리끼리 짝지어 줘!', box: 'prop.basket' } : { bins: gs.map((x) => KIND[x][0]), items, say: kindsSay, why: '무엇끼리 모으는 상자일까?', ...(i === 2 ? { run: 1 } : {}) });
    } else if (id === 'T-sound') {
      const S = [...SPARE, ...M.filter((k) => SOUND[k]).map((k) => [f(k), ko(k), SOUND[k]])]; while (S.length < 5) { const k = ['duck', 'cat', 'bus', 'dog', 'bird'].find((x) => !S.some((y) => y[0] === f(x))); S.push([f(k), ko(k), SOUND[k]]); }
      const l = rot(S, seed + i), n = [2, 2, 3, 3, 4][i], a = l[0], o = l.slice(1, n), q = Math.min(at(i), o.length); o.splice(q, 0, a); R.push({ opts: o.map((x) => x[0]), ans: q, names: o.map((x) => x[1]), say: ['sfx:' + a[2], '무슨 소리일까?'] });
    } else { const base = rot(M, seed).slice(0, 5), l = rot(base, i), pins = l.slice(0, 5).map((k) => [f(k), ko(k)]), q = (i * 2) % pins.length; R.push(second ? { things: l.slice(0, 4).map(f), ans: i % 4, peek: 'half', names: l.slice(0, 4).map(ko), say: where(l[i % 4]) } : i === 0 ? { pins, say: '반짝이는 것을 눌러 봐.' } : { pins, ask: q, say: where(l[q]) }); }
  }
  return R;
}
export const SOUND_NAMES = SPARE.map((x) => x[1]);
export const KIND_NAMES = Object.values(KIND).map((x) => x[1] + '끼리!');
