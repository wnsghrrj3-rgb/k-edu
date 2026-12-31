// 나선(86번) — 낱말의 큰 나선(주 표 · 다섯 겹)과 작은 나선(상자 넷). 화면도 저장도 건드리지 않는 순수한 계산이라 검사(scripts/check_kids_words · check_kids_spiral)가 그대로 쓴다.
// 살림 w: { wk: 몇째 주, d: 그 주에서 마친 날 수, q: { n: 새 낱말 줄, d: 깊어질 낱말 줄[[id, 겹]], got: 이번 주에 만난 것 } | null, late: 건너뛴 낱말, m: { id: { l: 마친 겹, b: 상자 1~4(5 = 익힌 낱말), due: 다시 만날 날, way: 지난 방식, x: 헷갈림, en: 영어를 들어 봄 } }, easy, fast, game: 지난 모으기 놀이 }
// 「날」은 아이가 케이키즈를 한 날(st.n)로 센다.
export const BOX = [0, 1, 3, 7, 15], WEEKS = 60, MAX = 7, DONE = 5;
export const freshW = () => ({ wk: 1, d: 0, q: null, late: [], m: {}, easy: 0, fast: 0, game: '' });
// 자료 D = { S: spiral.json, W: { id: 낱말 } , list: [낱말…] }
export const index = (S, words) => ({ S, W: Object.fromEntries(words.map((w) => [w.id, w])), list: words, themes: S.themes });
export const roundOf = (wk) => Math.min(5, Math.floor((wk - 1) / 12) + 1), themeOf = (D, wk) => (wk <= WEEKS ? D.S.weeks[wk - 1].theme : D.themes[(wk - 1) % 12].id);
const QUOTA = { 1: [3, 3, 2, 0], 2: [2, 2, 2, 0], 3: [2, 2, 1, 0], 4: [2, 1, 0, 0], 5: [1, 1, 0, 0] };
export const met = (w, id) => !!w.m[id];
// 아직 헷갈리나: 상자 1 · 2에 있고, 지난번에 두 번 틀렸거나 아직 한 번도 다시 맞히지 못했다(차례가 안 와서 상자 2에 머문 것은 헷갈린 것이 아니다)
export const shaky = (x) => x.b === 1 || (x.b === 2 && !!x.x);
// 셋째 · 넷째 겹에서 지금 쓸 수 있는 말: 거기 든 다른 낱말도 이미 만난 것이어야 한다. num = 길에서 센 수
export const usable = (w, P, num = 10) => (P || []).filter((p) => (p.need || []).every((id) => met(w, id)) && (p.n || 0) <= num);
const canDeep = (w, W, L, num) => (L === 3 ? !!(W.op && met(w, W.op)) || usable(w, W.p3, num).length > 0 : L === 4 ? usable(w, W.p4, num).length > 0 : true);
// 이번 바퀴에 할 겹: 헷갈리면 앞 겹을 한 번 더, 아니면 한 겹 더 깊게
export function nextLayer(w, W, num) { const x = w.m[W.id]; if (shaky(x)) return x.l; const L = Math.min(5, x.l + 1); return canDeep(w, W, L, num) ? L : x.l; }
function openWeek(w, D, num) {
  const th = themeOf(D, w.wk), r = w.wk <= WEEKS ? roundOf(w.wk) : 6, all = D.list.filter((x) => x.th === th && x.r <= r), old = all.filter((x) => met(w, x.id) && (w.m[x.id].l < 5 || shaky(w.m[x.id])));
  w.q = { n: all.filter((x) => !met(w, x.id)).map((x) => x.id), d: old.map((x) => [x.id, nextLayer(w, x, num)]).sort((a, b) => a[1] - b[1]), got: [] }; w.late = w.late.filter((id) => !w.q.n.includes(id) && !met(w, id));
}
export const GAMES = ['kinds', 'sniff', 'where', 'sound', 'walk', 'bakery', 'teach'];
export const GNAME = { kinds: '종류 나누기', sniff: '킁킁 수수께끼', where: '어디에 있을까', sound: '누구 소리일까', walk: '산책 그림책', bakery: '빵집 놀이', teach: '조림이 가르치기' };
const uniq = (a) => [...new Set(a)];
const dueOf = (w, n, not) => Object.keys(w.m).filter((id) => w.m[id].b < DONE && w.m[id].due <= n && !not.includes(id)).sort((a, b) => w.m[a].due - w.m[b].due || w.m[a].b - w.m[b].b);
// 오늘 할 낱말. rest = 열흘 넘게 쉬다 온 날. can(놀이, 낱말들) = 그 모으기 놀이를 할 수 있나
// → { n, wk, k: 이 주의 몇째 날, kind: meet · deep · board · gather · fast · rest, again: [id], fresh: [id], deep: [[id, 겹]], gather: { game, ids } | null }
export function planWords(w, n, D, { rest = false, num = 10, can = () => true } = {}) {
  const P = { n, wk: w.wk, k: w.d + 1, kind: 'meet', again: [], fresh: [], deep: [], gather: null };
  if (rest && Object.keys(w.m).length) { P.kind = 'rest'; const due = dueOf(w, n, []), soon = Object.keys(w.m).filter((id) => w.m[id].b < DONE && !due.includes(id)).sort((a, b) => w.m[a].due - w.m[b].due); P.again = [...due, ...soon].slice(0, 4); if (P.again.length) return P; P.kind = 'meet'; }
  if (!w.q) openWeek(w, D, num);
  if (w.fast) { P.kind = 'fast'; P.fresh = w.q.n.slice(0, MAX); if (P.fresh.length) return P; P.kind = 'meet'; }
  const r = w.wk <= WEEKS ? roundOf(w.wk) : 6, k = P.k, last = w.easy ? (w.q.n.length && k < 7 ? 99 : 6) : 5, end = k >= last;
  if (!end) { const Q = w.easy ? Math.max(1, ((QUOTA[r] || [])[k - 1] || 1) - 1) : Math.max((QUOTA[r] || [0, 0, 0, 0])[k - 1] || 0, 0); P.fresh = w.q.n.slice(0, Q); if (P.fresh.length < 3 && w.late.length) P.fresh.push(w.late[0]); }
  const room = 5 - P.fresh.length, left = w.q.d.length, days = Math.max(1, (w.easy ? 6 : 5) - k), take = end ? Math.min(room, left) : Math.min(room, Math.ceil(left / days)); P.deep = w.q.d.slice(0, take);
  const dids = P.deep.map((x) => x[0]);
  if (end) {
    P.kind = 'gather'; const th = themeOf(D, w.wk), mine = uniq([...w.q.got, ...D.list.filter((x) => x.th === th).map((x) => x.id)]).filter((id) => met(w, id) && !dids.includes(id)).sort((a, b) => (w.q.got.includes(b) - w.q.got.includes(a)) || w.m[a].due - w.m[b].due), ids = [...dids, ...mine].slice(0, 5);
    const at = GAMES.indexOf(w.game), game = [...GAMES.slice(at + 1), ...GAMES.slice(0, at < 0 ? 0 : at)].find((g) => can(g, ids)); if (ids.length > 1 && game) P.gather = { game, ids };
  } else if (!P.fresh.length && !P.deep.length) { P.kind = 'board'; const ids = w.q.got.filter((id) => met(w, id)).sort((a, b) => w.m[a].due - w.m[b].due).slice(0, 5); P.deep = ids.map((id) => [id, w.m[id].l]); } else if (!P.fresh.length) P.kind = 'deep';
  const busy = uniq([...P.fresh, ...P.deep.map((x) => x[0]), ...(P.gather ? P.gather.ids : [])]); P.again = dueOf(w, n, busy).slice(0, Math.min(2, MAX - busy.length)); return P;
}
export const countOf = (P) => uniq([...P.again, ...P.fresh, ...P.deep.map((x) => x[0]), ...(P.gather ? P.gather.ids : [])]).length;
// 카드로 만났다. 상자 1, 내일 다시
export function meet(w, id, n, o = {}) { if (met(w, id)) return; w.m[id] = { l: 1, b: o.b || 1, due: n + BOX[o.b || 1] }; if (w.q) { w.q.n = w.q.n.filter((x) => x !== id); if (!w.q.got.includes(id)) w.q.got.push(id); } w.late = w.late.filter((x) => x !== id); }
// 카드를 건너뛰었다: 만난 것으로 치지 않고 다른 날 다시
export function skipNew(w, id) { if (w.q) w.q.n = w.q.n.filter((x) => x !== id); if (!met(w, id) && !w.late.includes(id)) w.late.push(id); }
// 찾기 한 판이 끝났다. ok = 한 번에, 또는 한 번 틀리고 골랐다. layer = 깊어지는 판이면 그 겹
export function settleWord(w, id, n, ok, { way = '', layer = 0 } = {}) {
  const x = w.m[id]; if (!x) return; if (way) x.way = way;
  if (!ok) { x.b = Math.max(1, Math.min(4, x.b) - 1); x.due = n + BOX[x.b]; x.x = 1; } else if (x.b < DONE && x.due <= n) { x.b++; delete x.x; if (x.b < DONE) x.due = n + BOX[x.b]; else delete x.due; }
  if (layer) { if (ok) x.l = Math.max(x.l, Math.min(layer, x.l + 1)); if (w.q) w.q.d = w.q.d.filter((q) => q[0] !== id); }
}
// 하루가 끝났다
export function closeDay(w, P, D) {
  if (!P || P.kind === 'rest') return w; if (P.gather) w.game = P.gather.game; w.d++;
  if (P.kind === 'gather' || w.fast) { w.late = uniq([...w.late, ...(w.q ? w.q.n : [])]).filter((id) => !met(w, id)); w.wk++; w.d = 0; w.q = null; if (w.fast && (w.wk - 1) % 12 === 0) w.fast = 0; } void D; return w;
}
// 더 쉽게 · 더 어렵게(부모 화면): 쉽게 = 하루 새 낱말 하나 적게, 한 주를 엿새에서 이레로 / 어렵게 = 이 바퀴의 남은 주를 하루에 한 주씩 빨리 / 되돌리기는 반대쪽 단추
export function tune(w, dir) { if (dir > 0) { if (w.easy) w.easy = 0; else if (w.wk <= WEEKS) w.fast = 1; } else if (w.fast) w.fast = 0; else w.easy = 1; w.d = Math.min(w.d, 4); return w; }
// 주제마다 마친 겹(부모 화면의 나선 그림): 그 주제의 그 바퀴까지 낱말이 모두 그 겹을 지났으면 1, 하는 중이면 0~1
export function rings(w, D) { return D.themes.map((t) => [1, 2, 3, 4, 5].map((L) => { const l = D.list.filter((x) => x.th === t.id && x.r === 1); return l.filter((x) => w.m[x.id] && w.m[x.id].l >= L).length / l.length; })); }
export const tally = (w) => { const v = Object.values(w.m); return { done: v.filter((x) => x.b >= DONE).length, doing: v.filter((x) => x.b < DONE).length }; };
