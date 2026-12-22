/* 셈 줄다리기 규칙 — 화면 없이 도는 순수 함수(node 에서도 그대로 돈다). 수치는 맨 위 R 한 곳(설계 「놀이 1」 3장).
 * 깃발의 자리 p: 처음 0 · 왼편이 당기면 −쪽 · −1 이면 오른편 맨 앞 사람이 물에 빠져 왼편 승 · +1 이면 그 반대.
 *   const s = create({ decks: [왼쪽 문제 줄, 오른쪽 문제 줄], bolt: 번개 문제 줄, n: 1 });
 *   step(s, dt);                      // 시간이 간다(다음 문제 · 번개 · 마지막 10초 · 시간 끝)
 *   pull(s, side, hand, value);       // 그 편(0 왼 · 1 오른)의 그 손(0 · 둘 대 둘이면 1 도)이 value 가 달린 줄을 당겼다
 *   s.ev = 일어난 일(화면이 꺼내 가며 장면으로 답한다): next · pull · miss · wet(젖어서 못 잡음) · bolt · boltgone · boltlost · last · final · over
 * 편마다 자기 문제를 자기 빠르기로 푼다. 같은 문제를 다투는 것은 번개 때뿐. 당김은 물릴 수 없다. */
export const R = {
  ROUND: 60,                 // 한 판(초)
  PHASE: 20,                 // 당김이 세지는 마디(초)
  PULL: [.07, .11, .24],     // 맞는 줄을 당겼을 때 깃발이 가는 몫(처음 20초 · 다음 20초 · 마지막 20초). 설계의 처음 값 .12 · .16 · .22 에서 치우침 시험으로 고침(느린 쪽이 뒤집을 길)
  STREAK: .15, STREAK_MAX: 3, // 연달아 맞히면 한 번 이어질 때마다 +15%, 세 번까지
  HARD: 2,                   // 이어진 수가 이만큼이면(= 셋째 당김부터) 「힘껏」 장면
  MISS: .15, LOCK: 2.0,      // 틀린 줄: 깃발이 상대 쪽으로 · 내 줄이 젖어 못 잡는 시간(초)
  NEXT: .35,                 // 당긴 뒤 다음 문제가 오기까지(초)
  BOLT_AT: [20, 40], BOLT_X: 3, BOLT_FOR: 6,   // 번개: 오는 때 · 먼저 맞힌 편의 당김 곱(설계의 처음 값 2 → 치우침 시험으로 3) · 아무도 못 맞히면 지나가는 시간
  MID: .03,                  // 시간이 다 됐을 때 「거의 가운데」
  LAST: 10,                  // 마지막 10초(물결 · 북)
  DUO: .6,                   // 둘 대 둘(?n=2)에서 한 사람의 당김
  EDGE: .78 };               // 물가 한 걸음 앞(맨 앞 사람이 두 팔을 휘젓는다)
export function create({ decks, bolt, n = 1 }){
  const side = () => ({ streak: 0, lock: 0, pulls: 0, misses: 0, slow: null, hands: Array.from({ length: n }, () => ({ q: null, at: 0, next: 0, gold: false })) });
  return { t: 0, p: 0, n, over: false, winner: -1, how: '', final: false, bolt: null, bolts: 0, last: false, side: [side(), side()], decks, boltDeck: bolt || decks[0], ev: [] }; }
const phase = s => s.final ? 2 : Math.max(0, Math.min(2, Math.floor(s.t / R.PHASE)));
function deal(s, k, h){ const hand = s.side[k].hands[h]; hand.q = s.decks[k].next(); hand.at = s.t; hand.next = null; hand.gold = false; s.ev.push({ type: 'next', side: k, hand: h, q: hand.q, gold: false }); }
function goldAll(s, q, final){ for (let k = 0; k < 2; k++) { const hand = s.side[k].hands[0]; hand.q = { q: q.q, ans: q.ans, opts: q.opts.slice() }; hand.at = s.t; hand.next = null; hand.gold = true; s.ev.push({ type: 'next', side: k, hand: 0, q: hand.q, gold: true }); } s.ev.push({ type: final ? 'final' : 'bolt', q }); }
function finish(s, winner, how){ if (s.over) return; s.over = true; s.winner = winner; s.how = how; s.ev.push({ type: 'over', winner, how, p: s.p, t: s.t }); }
export function step(s, dt){ if (s.over) return s; s.t += dt;
  for (let k = 0; k < 2; k++) s.side[k].hands.forEach((hand, h) => { if (hand.next != null && s.t >= hand.next) deal(s, k, h); });
  if (!s.final && s.bolts < R.BOLT_AT.length && s.t >= R.BOLT_AT[s.bolts]) { s.bolts++; s.bolt = { until: s.t + R.BOLT_FOR }; goldAll(s, s.boltDeck.next(), false); }
  if (s.bolt && !s.final && s.t >= s.bolt.until) { s.bolt = null; s.ev.push({ type: 'boltgone' }); for (let k = 0; k < 2; k++) if (s.side[k].hands[0].gold) deal(s, k, 0); }
  if (!s.last && s.t >= R.ROUND - R.LAST) { s.last = true; s.ev.push({ type: 'last' }); }
  if (!s.final && s.t >= R.ROUND) { if (Math.abs(s.p) <= R.MID) { s.final = true; s.bolt = { until: Infinity }; goldAll(s, s.boltDeck.next(), true); } else finish(s, s.p < 0 ? 0 : 1, 'time'); }
  return s; }
/** 당김. → { ok: 참(맞음) | 거짓(틀림) | null(아무 일 없음), why } */
export function pull(s, k, h, value){ const me = s.side[k], hand = me.hands[h]; if (s.over || !hand || !hand.q || hand.next != null) return { ok: null, why: 'none' };
  if (s.t < me.lock) { s.ev.push({ type: 'wet', side: k, hand: h }); return { ok: null, why: 'wet' }; }
  const dir = k === 0 ? -1 : 1;
  if (value === hand.q.ans) { const gold = hand.gold, hard = me.streak >= R.HARD, power = R.PULL[phase(s)] * (1 + R.STREAK * Math.min(me.streak, R.STREAK_MAX)) * (s.n > 1 ? R.DUO : 1) * (gold ? R.BOLT_X : 1), ms = s.t - hand.at;
    if (!me.slow || ms > me.slow.ms) me.slow = { q: hand.q.q, ans: hand.q.ans, ms }; me.streak++; me.pulls++; s.p = Math.max(-1, Math.min(1, s.p + dir * power)); hand.next = s.t + R.NEXT; hand.gold = false;
    s.ev.push({ type: 'pull', side: k, hand: h, power, streak: me.streak, hard, gold, p: s.p });
    if (gold) { const wasFinal = s.final; s.bolt = null; const o = s.side[1 - k].hands[0]; if (o.gold) { if (wasFinal) o.gold = false; else deal(s, 1 - k, 0); s.ev.push({ type: 'boltlost', side: 1 - k }); } if (wasFinal) { finish(s, k, 'final'); return { ok: true, why: 'final' }; } }
    if (Math.abs(s.p) >= 1) finish(s, k, 'water'); return { ok: true, why: gold ? 'bolt' : 'pull' }; }
  me.streak = 0; me.misses++; me.missed = { q: hand.q.q, ans: hand.q.ans }; me.lock = s.t + R.LOCK; s.p = Math.max(-1, Math.min(1, s.p - dir * R.MISS)); s.ev.push({ type: 'miss', side: k, hand: h, p: s.p, until: me.lock });
  if (Math.abs(s.p) >= 1) finish(s, 1 - k, 'water'); return { ok: false, why: 'miss' }; }
/** 처음 문제를 나눠 준다(한 판의 시작). */
export function start(s){ for (let k = 0; k < 2; k++) for (let h = 0; h < s.n; h++) deal(s, k, h); return s; }
/** 일어난 일을 꺼낸다. */
export const drain = s => s.ev.splice(0);
/** 스스로 두는 손 둘로 한 판을 끝까지(화면 없이) → { winner, how, t, p }.  hands = [[왼손…], [오른손…]] (auto.js 의 손) */
export function simulate(s, hands, dt = .1, max = 400){ start(s); for (const hs of hands) hs.forEach(h => h.reset(0)); while (!s.over && s.t < max) { step(s, dt); autoPlay(s, hands); s.ev.length = 0; } return { winner: s.winner, how: s.how, t: s.t, p: s.p }; }
/** 스스로 두는 손이 낼 차례면 낸다(화면에서도 같은 함수를 쓴다). */
export function autoPlay(s, hands){ for (let k = 0; k < 2; k++) { if (!hands[k]) continue; hands[k].forEach((hand, h) => { const me = s.side[k], hd = me.hands[h]; if (s.over || !hand || !hd || !hd.q || hd.next != null) return; if (s.t < me.lock) { hand.wait(s.t, .15); return; } if (hand.due(s.t)) pull(s, k, h, hand.pick(hd.q, s.t)); }); } }
