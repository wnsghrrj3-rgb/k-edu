// 수와 모양의 놀이 다섯 판을 돌린다. 판 하나는 { m: 방법 이름, step: show|together|solo, … }(s1/cells.json).
// 틀의 방법이 그 판을 그대로 받으면 틀의 것(play)을 부르고, 못 받는 모양(점 카드 · 손가락 · 하나씩 · 다시 세기 · 두 자리만 눌림 …)은 이 폴더의 부품을 쓴다
import { F, J, kit, N, RN, STAGE, dsay, talk, makeNum, hasLine, hear, hushFor, tag, gtag, wordOf } from './ctx.js';
import * as A from './count.js'; import * as B from './choose.js'; import * as T from './frame.js';
// 2 · 3단계에서만 나오는 것: 가르기와 모으기 · 차례와 종류 · 견주기 · 쓰기
import * as S from './split.js'; import * as O from './order.js'; import * as M from './measure.js'; import { trace } from './trace.js';
import { play, methodNo } from '../../api.js'; import { ready, nameOf } from '../art/art.js';
export { ready, talk, hasLine, nameOf };
const f = (k) => 'num.' + k, MODE = { show: 'demo', together: 'together', solo: 'alone' }, SAY = { kung: '쿵', jjak: '짝', sit: '앉아', jump: '뛰어' };
// 종류 상자: 물건이 어느 종류인가
const KIND = Object.fromEntries(Object.entries({ food: 'bread apple cookie egg carrot', wear: 'sock hat shirt pants glove shoe scarf', animal: 'dog cat rabbit bird fish duck', ride: 'bus bike train car', fruit: 'apple banana grape berry tangerine melon', toy: 'block ball doll car' }).flatMap(([k, s]) => s.split(' ').map((x) => ['c.' + k + '|' + x, 1])));
const binOf = (r, k) => (r.kind === 'category' ? r.boxes.findIndex((b) => KIND[b + '|' + k]) : r.boxes.includes(k) ? r.boxes.indexOf(k) : r.boxes.indexOf(B.SHAPE(k)));
const mix = (r) => { const o = kit.shuffle(r.opts); return { o, ans: o.indexOf(r.ans) }; };
// 틀의 방법에 넘기는 판 자료. 못 넘기는 판이면 null
const BASE = {
  stamp(r) { const P = kit.shuffle(r.paper), like = (k) => k === r.sample || (/^(circle|triangle|square)$/.test(r.sample) && B.SHAPE(k) === r.sample); const turn = { circle: [0], triangle: [40, 95, -60, 150], square: [22, 38, -28, 50], star: [18, 36, -20, 54] }; return { ref: f(r.sample), opts: P.map((k, i) => f(k) + (r.rot ? '@' + ((L) => L[i % L.length])(turn[B.SHAPE(k)] || turn[k] || [30, -40, 60, 120]) : '')), want: P.flatMap((k, i) => (like(k) ? [i] : [])), say: r.say }; },      // 모양 조각이 보기면 크기 · 색이 달라도 같은 모양을 다 찍는다(칸 042)
  listen(r) { if (r.kind) return null; const { o, ans } = mix(r), snd = r.say === '다음 소리는 뭘까?', w = (k) => nameOf(k), x = r.opts.find((k) => k !== r.ans); return { opts: o.map((k) => (r.card ? `num.${r.card}.${k}` : f(k))), ans, names: o.map((k) => (r.card === 'digit' ? dsay(k) : r.card ? N[k] : w(k))), say: snd ? [w(r.ans), w(x), w(r.ans), w(x), r.say] : r.say }; },
  fetch(r) { if (r.n || r.kind) return null; const { o, ans } = mix(r); return { opts: o.map(f), ans, names: o.map(nameOf), say: r.say }; },
  hide(r) { if (r.n || r.kind) return null; const { o, ans } = mix(r), g = (k) => (r.card ? `num.${r.card}.${k}` : f(k)); return { things: o.map(g), ans, names: o.map((k) => (r.card === 'digit' ? dsay(k) : r.card ? N[k] : nameOf(k))), peek: 'half', say: r.say }; },
  sort(r) { return { bins: r.boxes.map(f), items: r.things.map((k) => [f(k), binOf(r, k), nameOf(k)]), say: r.say }; },
  order(r) { const len = r.kind === 'length', L = len ? r.cards.slice(1).map((n) => `num.len.${r.cards[0]}.${n}`) : r.cards.map(f); return { cards: L, names: len ? null : r.cards.map(nameOf), say: r.say }; },
  chant(r, mode) { const read = RN.includes(r.say.split(' ')[0]); return { beats: r.beats.map((k) => (typeof k === 'number' ? (read ? ['num.digit.' + k, RN[k]] : ['num.dots.' + k, N[k]]) : [f(k), SAY[k]])), way: { demo: 'hear', together: 'tap', alone: 'fill' }[mode] }; },
};
// 여섯부터는 바구니와 열 칸 판(frame.js), 다섯까지는 하나씩 누르기(count.js)
const give = (way) => (c, r) => (r.kind === 'plus1' ? T.basket(c, { ...r, start: r.n, n: r.n + 1 }, way) : r.frame ? T.basket(c, r, way) : A.give(c, r, way)), by = (map, or) => (c, r) => (map[r.kind] || or)(c, r);
const OWN = {
  put: (c, r) => (r.order === 'each' ? A.each(c, r) : /^(plus1|minus1)$/.test(r.kind) ? T.change(c, r) : give('put')(c, r)),
  pair: (c, r) => (r.kind === 'bond' ? S.bond(c, r) : typeof r.hold === 'object' && (r.hold.card || r.frame) ? O.cards(c, r) : B.match(c, r)),
  share: by({ split: (c, r) => S.split(c, r, r.mem), splitq: S.hidden, join: S.join }, (c, r) => (r.frame ? S.shareFrame(c, r) : B.share(c, r))),
  fetch: (c, r) => (r.kind === 'ordinal' ? O.nthFriend(c, r) : give('fetch')(c, r)), hide: (c, r) => (r.kind === 'ordinal' ? O.drawers(c, r) : A.hide(c, r)), command: B.next,
  fix: by({ count: (c, r) => (r.frame ? T.fixFrame(c, r) : A.fixCount(c, r)), odd: O.odd }, B.fixRow), bakery: give('bag'), listen: T.howmany,
  stepping: by({ count: (c, r) => (STAGE > 1 ? O.count(c, r) : B.stones(c, r)), gap: O.gap, stairs: O.stairs, ordinal: O.nthStone }, B.stones), drum: B.drum,
  compare: by({ none: (c, r) => T.none(c, r, B.fill), length: M.length, weight: M.weight, digit: M.digit }, (c, r) => (r.frame ? T.compareLines(c, r) : B.compare(c, r))), picture: (c, r) => B.scene(c, r, nameOf), trace,
  teach: (c, r) => (!r.claim ? (r.frame ? T.teachFrame(c, r) : A.teachCount(c, r)) : /^(long|short|heavy|light|big|small)$/.test(r.claim) ? M.claim(c, r) : STAGE > 1 && r.claim !== 'pattern' ? T.claimLines(c, r) : B.claim(c, r)),
};
// 틀의 방법이 그린 카드에 낱말 글자를 덧얹는다(틀의 것은 첫 낱자 빛깔이 있어 끈다). 숨바꼭질은 가리개 아래에, 상자는 딱지에. 돌려주는 것 = 그만두기
function overlay(r, b) {
  const bins = [...(r.boxes || [])], see = (L) => {
    const S = new Set(); for (const m of L) { m.addedNodes.forEach((e) => { if (e.nodeType === 1 && e.parentElement === F.ui) S.add(e); }); if (m.target !== F.ui && m.target.parentElement === F.ui) S.add(m.target); }
    if (r.m === 'hide') { [...S].filter((e) => e.isConnected && e.matches('.fc.thing:not(.peek)') && !/^num\./.test(e._f || '')).forEach((e, i) => { if (!e._g) e._g = gtag(wordOf(b.things[i]), e._x, Math.min(692, e._y + 122)); }); return; }
    if (r.m === 'order' && r.kind === 'length') { if (!F.ui.querySelector('.ngl')) gtag(wordOf(b.cards[0]), ...kit.at('cue')); return; }      // 같은 이름이 셋이면 무리에 하나만
    for (const e of S) { if (!e.isConnected || e.classList.contains('haswd')) continue; if (e.classList.contains('binl')) tag(e, wordOf(f(bins.shift()))); else if (e.classList.contains('fc') && /^num\./.test(e._f || '')) tag(e, wordOf(e._f), { q: true }); }
  }, O = new MutationObserver(see); O.observe(F.ui, { childList: true, subtree: true }); return () => O.disconnect();
}
let bar = null;
export function dots(n, k) { if (!bar || !bar.isConnected) { bar = document.createElement('div'); bar.className = 'ndots'; F.stage.append(bar); } bar.innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i < k ? 'on' : ''}"></i>`).join(''); }
export const noDots = () => { if (bar) bar.remove(); };
// 판에 없는 것을 칸에서 채운다: 조림이의 말(claim)이 가리킬 물건과 줄, 둥둥 뜨는 것, 세어서 견주기
export function rounds(cell) { const R = cell.items.rounds, mem = {}, pairs = R.filter((r) => r.kind === 'weight' && r.opts && r.opts.length === 2).map((r) => r.opts), q = R.find((r) => r.kind === 'row'); return R.map((r) => ({ ...r, ...(r.kind === 'split' ? { mem } : {}), ...(r.claim ? { thing: (R.find((x) => x.thing) || {}).thing, from: q, pairs } : {}), ...(/움직이는/.test(cell.learn) ? { float: true } : {}), ...(/^세어서/.test(cell.learn) ? { count: true } : {}) })); }
// 돌려주는 것: 판마다 틀린 수
export async function run(id, R, t) {
  const miss = []; hear(); F.clearUI(); F.Place.sleepToys(); dots(R.length, 0);
  for (const [i, r] of R.entries()) {
    if (r.kind === 'split' && !r.mem) r.mem = {}; const mode = MODE[r.step] || 'alone', b = BASE[r.m] && BASE[r.m](r, mode); window.__num = { id, i, m: r.m, by: b ? 'base' : 'own', r };
    if (b) { F.clearUI(); hushFor(mode === 'alone' ? r.say : null); if (r.m === 'chant') await talk(t, r.say); const off = overlay(r, b); try { const x = await play({ id, m: methodNo(r.m), rounds: [{ ...b, mode }] }, t, { finale: false }); miss.push(x.hard ? 2 : 0); } finally { off(); } }
    else { F.clearUI(); F.round(id, i + 1); const c = makeNum(t, r, mode); await OWN[r.m](c, r); miss.push(c.misses); }
    dots(R.length, i + 1); await F.V.idle(); F.guide(''); await J.wait(.5, t);
  }
  return miss;
}
