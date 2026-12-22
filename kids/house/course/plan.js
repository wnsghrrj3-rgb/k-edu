// 하루를 짜는 규칙(80번 6-3) — 화면과 검사(scripts/check_kids_course.mjs)가 같이 쓴다. 저장도 화면도 건드리지 않는 순수한 계산.
// 살림 st: { pos: {N,H,E}(다음 칸 번호), again: {N,H,E}(어제 두 번 틀린 판이 절반을 넘은 칸), hard: [칸 번호…], n(며칠째, 1부터) , shift: {N,H,E}(더 쉽게 · 어렵게) }
export const SUBJ = ['N', 'H', 'E'];
export const OPEN = { walk: 4, bakery: 5, park: 9, market: 23 };
export const isOpen = (p, n) => !OPEN[p] || n >= OPEN[p];
export const isThingDay = (n) => n % 5 === 4;
// 카드가 나오는 차례: 처음 닷새는 81번 4-2 의 열 장, 그 뒤는 영어 · 한글 칸에서 곧 쓸 낱말(열흘 앞까지)을 당기고, 나머지는 묶음 차례
export const FIRST = ['bread', 'milk', 'apple', 'banana', 'cucumber', 'water', 'hat', 'pants', 'sock', 'shoe'];
export function cardsFor(st, course, T, G) {
  const got = new Set(st.cards || []), out = []; const add = (k) => { if (k && out.length < 2 && !got.has(k) && !out.includes(k) && T.words[k]) out.push(k); };
  FIRST.forEach(add); if (out.length < 2) for (const s of ['H', 'E']) for (let i = 0; i < 4; i++) { const c = course[s][st.pos[s] + i]; if (c && (s === 'E' || c.whole)) (c.words || []).forEach(add); }
  if (out.length < 2) T.groupOrder.forEach((g) => G[g].words.forEach(add)); return out;
}
// 세 자리를 정한다. 방법 · 곳이 겹치지 않는 조합 가운데 가장 덜 바꾼 것. 겹치면 뒤 과목이 둘째 방법을 쓴다.
export function planDay(st, course, T) {
  const n = st.n, slots = SUBJ.map((s) => {
    if (s === 'N' && isThingDay(n)) { const g = T.games[Math.floor((n - 1) / 5) % T.games.length]; return { s: 'T', c: g, forced: false }; }
    let c = course[s][st.pos[s]], forced = !!(st.again || {})[s]; if (!c) { const old = (st.hard || []).filter((id) => id[0] === s), all = course[s], id = old.length ? old[(n - 1) % old.length] : all[(n * 7) % all.length].id; c = all.find((x) => x.id === id); }
    return { s, c, forced };
  });
  let best = null; const W2 = [40, 20, 10], WP = [4, 2, 1];
  const opt = slots.map((x, i) => { const o = []; for (const second of [false, true]) { if (x.forced && !second) continue; x.c.places.forEach((p, k) => { if (isOpen(p, n)) o.push({ s: x.s, id: x.c.id, name: x.c.name, m: second ? x.c.m2 : x.c.m, second, place: p, cost: (second && !x.forced ? W2[i] : 0) + k * WP[i] }); }); } return o; });
  const spare = ['living', 'kitchen', 'room', 'yard', 'door', 'bath']; opt.forEach((o, i) => { const x = slots[i]; spare.forEach((p, k) => { for (const second of [false, true]) if (!(x.forced && !second)) o.push({ s: x.s, id: x.c.id, name: x.c.name, m: second ? x.c.m2 : x.c.m, second, place: p, cost: 100 + k + (second && !x.forced ? W2[i] : 0) }); }); });
  // 셋의 방법이 {2,17}처럼 둘뿐이라 아무래도 겹치는 날: 그 과목은 지난 칸 하나를 다시 하고(review), 길은 그대로 둔다
  slots.forEach((x, i) => { if (x.s === 'T') return; const all = course[x.s], past = all.slice(0, Math.min(st.pos[x.s], all.length)).filter((c) => c.id !== x.c.id).slice(-12).reverse(); past.forEach((c, k) => c.places.forEach((p, q) => { if (isOpen(p, n)) opt[i].push({ s: x.s, id: c.id, name: c.name, m: c.m, second: false, place: p, review: true, cost: 1000 - i * 100 + k * 3 + q }); })); });
  for (const a of opt[0]) for (const b of opt[1]) { if (a.m === b.m || a.place === b.place) continue; for (const c of opt[2]) { if (c.m === a.m || c.m === b.m || c.place === a.place || c.place === b.place) continue; const k = a.cost + b.cost + c.cost; if (!best || k < best.k) best = { k, l: [a, b, c] }; } }
  return best.l.map(({ cost, ...x }) => x);
}
// 놀이 하나를 끝낸 뒤: 두 번 틀린 판이 절반을 넘었으면(again) 다음 날 둘째 방법으로 한 번 더, 이미 한 번 더 한 것이면 그냥 다음으로
export function settle(st, slot, again) {
  if (slot.s === 'T' || slot.review) return st; const s = slot.s, was = !!(st.again || {})[s]; st.again = { ...(st.again || {}) }; st.hard = st.hard || [];
  if (again && !was) { st.again[s] = true; if (!st.hard.includes(slot.id)) st.hard.push(slot.id); } else { st.again[s] = false; if (!again) st.hard = st.hard.filter((x) => x !== slot.id); st.pos = { ...st.pos, [s]: st.pos[s] + 1 }; }
  return st;
}
export const fresh = (o = {}) => ({ n: 1, pos: { N: 0, H: 0, E: 0 }, again: {}, hard: [], cards: [], ...o });
