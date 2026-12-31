// 검사용 아이 — 낱말 나선을 하루씩 살아 본다(check_kids_words · check_kids_spiral 이 같이 쓴다)
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import * as Q from '../../kids/house/course/spiral.js'; import * as G from '../../kids/house/course/wordgames.js';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../kids/house/course'), J = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
export const S = J('spiral.json'), RAW = J('words.json'), T = J('things.json'), D = Q.index(S, RAW.words); export { Q, G };
// 하루 끝까지. han(날) → 한글 단계, eng, wrong(id, 날) → 두 번 틀리나, skip(id, 날) → 카드를 건너뛰나. onDay({ P, plays, w, n })
export function live(days, { han = () => 1, eng = () => true, num = () => 10, wrong = () => false, skip = () => false, tune = () => 0, rest = () => false, onDay = () => {} } = {}) {
  const w = Q.freshW();
  for (let n = 1; n <= days; n++) {
    const tn = tune(n); if (tn) Q.tune(w, tn); const c = { w, D, n, han: han(n), eng: eng(n), num: num(n), today: [] }, P = Q.planWords(w, n, D, { num: c.num, rest: rest(n), can: (g, ids) => G.canGather(c, T, g, ids) }), plays = [], used = [], before = JSON.parse(JSON.stringify(w.m)); c.today = P.fresh;
    const one = (id, L, kind) => { const W = D.W[id]; let way, R; if (P.kind === 'board' && kind === 'deep') { way = 'V'; R = G.boardRound(c, P.deep.map((x) => x[0]), id); } else if (kind === 'fast') { way = 'L'; R = G.roundsFor(c, W, 1, 'L'); } else { way = G.pickWay(c, W, L, used); R = G.roundsFor(c, W, L, way); } used.push(way); const bad = wrong(id, n), can = kind !== 'deep' || G.waysOf(c, W, L).includes(way); plays.push({ id, L, way, R, kind, bad }); Q.settleWord(w, id, n, !bad, { way, layer: kind === 'deep' && can ? L : 0 }); return !bad; };
    if (P.kind === 'fast') { P.fresh.forEach((id) => { const W = D.W[id], R = G.roundsFor(c, W, 1, 'L'), bad = wrong(id, n); plays.push({ id, L: 1, way: 'L', R, kind: 'fast', bad }); if (bad) Q.skipNew(w, id); else Q.meet(w, id, n, { b: 2 }); }); }
    else { P.again.forEach((id) => one(id, Math.min(2, w.m[id].l), 'again')); P.fresh.forEach((id) => { if (skip(id, n)) Q.skipNew(w, id); else { Q.meet(w, id, n); w.m[id].en = 1; } }); used.length = 0; P.fresh.filter((id) => Q.met(w, id)).forEach((id) => one(id, 1, 'fresh')); P.deep.forEach(([id, L]) => one(id, L, 'deep'));
      if (P.gather) G.gatherRounds(c, T, P.gather, P.deep.length > 2).forEach(({ id, r }) => { plays.push({ id, L: 0, way: 'G', R: [r], kind: 'gather' }); Q.settleWord(w, id, n, true, { way: 'G' }); }); }
    onDay({ P, plays, w, n, before, c }); Q.closeDay(w, P, D);
  }
  return w;
}
// 판의 모양 검사: 그림이 있나 · 고를 것 · 답 · 겹치는 카드
const reg = JSON.parse(fs.readFileSync(path.join(root, '../art/registry.json'), 'utf8')).items;
export function badRound(r) {
  const o = [], need = (ok, s) => { if (!ok) o.push(s); }, uniq = (a) => new Set(a).size === a.length, faces = []; const go = (v, k) => { if (['say', 'done', 'why', 'names', 'qs', 'snd'].includes(k)) return; if (typeof v === 'string') faces.push(...(v.match(/(?:card|prop|toy|gift|word)\.[a-z_.]+/g) || [])); else if (v && typeof v === 'object') Object.entries(v).forEach(([a, b]) => go(b, a)); }; go(r, '');
  faces.forEach((f) => need(reg[f], '없는 그림 ' + f)); if (JSON.stringify(r).includes('undefined') || JSON.stringify(r).includes('null')) o.push('빈 값'); const m = r.m;
  if (m === 4 || m === 13) { need(r.opts.length > 1 && r.opts.length < 5 && r.opts[r.ans] !== undefined, '고를 것 ' + r.opts); need(uniq(r.opts), '같은 카드 ' + r.opts); need(r.names.length === r.opts.length && uniq(r.names), '이름 ' + r.names); }
  if (m === 5) need(r.things[r.ans] && uniq(r.things) && r.things.length > 1, '숨은 것'); if (m === 2) need(r.pairs.length > 1 && uniq(r.pairs.map((p) => p[0])) && uniq(r.pairs.map((p) => p[1])), '짝 ' + JSON.stringify(r.pairs)); if (m === 17) need(r.want.length && r.opts.length <= 6 && r.want.length < r.opts.length + 1, '도장');
  if (m === 9) need(r.cards.length === 2 && uniq(r.cards), '차례'); if (m === 19) need(r.pins.length > 1 && uniq(r.pins.map((p) => p[0])) && r.pins[r.ask], '그림판'); if (m === 20) need(uniq(r.opts) && (r.a === r.opts[r.right]) === r.ok, '가르치기'); if (m === 7) need(r.known.includes(r.a) && uniq(r.known) && r.known.length > 1, '시키기'); if (m === 11) need(r.order.every(([f]) => r.shelf.includes(f)) && uniq(r.shelf), '빵집'); if (m === 8) need(r.items.length > 1 && r.items.length + r.bins.length < 7, '상자'); if (m === 15) need(r.n > 0 && r.n < 7, '북'); return o;
}
