/* 통통 물고기 규칙 — 화면 없이 도는 순수 함수(node 에서도 그대로 돈다). 수치는 맨 위 R 한 곳(설계 「놀이 2」 3장).
 * 통은 편마다 여섯(0~5: 뒷줄 왼쪽부터 0 1 2 · 앞줄 3 4 5). 물고기는 「한 무리」씩 나온다 — 양쪽에 같은 자리 · 같은 「맞음/안 맞음」(공평), 수만 편의 조건에서 따로 뽑는다.
 *   const s = create({ conds: [왼쪽 조건, 오른쪽 조건], rnd(차례), rnds: [왼쪽 수, 오른쪽 수], stay: 1 });
 *   step(s, dt);            // 시간이 간다(무리가 나오고 들어감 · 황금 물고기 · 팻말 바뀜 · 마지막 10초 · 끝)
 *   tap(s, side, slot);     // 그 편이 그 통을 짚었다 → { ok: 참(건짐) | 거짓(안 맞는 것) | null(아무 일 없음), why }
 *   s.ev = 일어난 일(화면이 꺼내 가며 장면으로 답한다): up · down · catch · wrong · wet · jolt · gold · goldlost · sign · last · final · over
 * 맞는 것을 놓쳐도 아무 일 없다. 안 맞는 것을 짚으면 그 통에 물보라(1초 못 짚음), 세 번째마다 양동이가 덜컹해서 두 마리가 나간다. */
export const R = {
  ROUND: 60,                       // 한 판(초)
  STEP: 15,                        // 빨라지는 마디(초)
  STAY: [1.8, 1.5, 1.2, 1.0],      // 물고기가 머무는 시간(마디마다)
  UP: [2, 2, 3, 3],                // 한꺼번에 나오는 수
  TWO: .35,                        // 세 마리 무리에서 맞는 것이 둘일 몫(→ 맞는 것 45% 안팎)
  GAP: .45,                        // 무리와 무리 사이(초)
  READ: 1.2, SPLASH: 1.0,                     // 팻말이 바뀐 뒤 읽을 틈 · 안 맞는 것을 짚은 통의 물보라(초)
  JOLT_EVERY: 3, JOLT: 2,          // 세 번째마다 덜컹 · 나가는 마리
  GOLD_AT: [20, 40], GOLD: 3, GOLD_STAY: 3.2,   // 황금 물고기: 오는 때 · 마리 · 머무는 시간
  LAST: 10,                        // 마지막 10초(통 뚜껑 · 북)
  SLOTS: 6 };
export function create({ conds, rnd = Math.random, rnds = null, stay = 1, len = R.ROUND }){   /* len = 한 판의 길이(초) — 놀이는 늘 60, 도구만 줄여 쓴다 */
  const side = () => ({ count: 0, wrongs: 0, streak: 0, caught: 0, lock: Array(R.SLOTS).fill(0), turnAt: 0, missed: null });
  const s = { t: 0, over: false, winner: -1, how: '', conds, rnd, rnds: rnds || [rnd, rnd], stay, len, side: [side(), side()], wave: null, waves: 0, nextWave: .6, golds: 0, last: false, final: false, ev: [] };
  for (let k = 0; k < 2; k++) s.side[k].turnAt = conds[k].every || Infinity; return s; }
const phase = s => Math.max(0, Math.min(R.STAY.length - 1, Math.floor(s.t / R.STEP)));
function slots(s, n){ const a = [0, 1, 2, 3, 4, 5]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(s.rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); }
function finish(s, winner, how){ if (s.over) return; s.over = true; s.winner = winner; s.how = how; s.ev.push({ type: 'over', winner, how, count: [s.side[0].count, s.side[1].count], t: s.t }); }
/** 한 무리를 낸다. flags = 자리마다 맞음/안 맞음(양쪽 같음), gold = 첫 자리가 황금 */
function spawn(s, where, flags, stay, gold){ const fish = [[], []];
  for (let k = 0; k < 2; k++) { const used = []; where.forEach((slot, i) => { const n = s.conds[k].gen(flags[i], s.rnds[k], used); used.push(n); fish[k].push({ slot, n, match: flags[i], gold: !!gold && i === 0, state: 'up' }); }); }
  s.wave = { until: s.t + stay, fish, gold: !!gold, stay }; s.waves++;
  for (let k = 0; k < 2; k++) s.ev.push({ type: 'up', side: k, fish: fish[k].map(f => ({ slot: f.slot, n: f.n, match: f.match, gold: f.gold })), stay });
  if (gold) s.ev.push({ type: s.final ? 'final' : 'gold', slot: where[0] }); }
function endWave(s){ const w = s.wave; if (!w) return; for (let k = 0; k < 2; k++) for (const f of w.fish[k]) if (f.state === 'up') { f.state = 'gone'; s.ev.push({ type: 'down', side: k, slot: f.slot, gold: f.gold }); } s.wave = null; s.nextWave = s.t + R.GAP; }
export function step(s, dt){ if (s.over) return s; s.t += dt;
  if (!s.last && s.t >= s.len - R.LAST) { s.last = true; s.ev.push({ type: 'last' }); }
  if (s.wave && s.t >= s.wave.until) endWave(s);
  if (!s.wave && s.t >= s.nextWave) {
    if (s.t >= s.len - .3 && !s.final) { const a = s.side[0].count, b = s.side[1].count; if (a !== b) return finish(s, a > b ? 0 : 1, 'count'), s; s.final = true; spawn(s, slots(s, 1), [true], Infinity, true); return s; }   // 같으면 황금 물고기 한 마리 — 먼저 건진 편
    if (s.final) return s;
    let turned = false; for (let k = 0; k < 2; k++) if (s.t >= s.side[k].turnAt && s.conds[k].turn) { s.conds[k].turn(s.rnds[k]); s.side[k].turnAt = s.t + s.conds[k].every * s.stay; s.ev.push({ type: 'sign', side: k }); turned = true; }   // 팻말의 수는 무리와 무리 사이에만 바뀐다
    if (turned) { s.nextWave = s.t + R.READ; return s; }   // 바뀐 팻말을 읽을 틈을 두고 다음 무리
    const ph = phase(s);
    if (s.golds < R.GOLD_AT.length && s.t >= R.GOLD_AT[s.golds]) { s.golds++; spawn(s, slots(s, 2), [true, false], Math.min(R.GOLD_STAY * s.stay, s.len - s.t), true); }
    else { const n = R.UP[ph], stay = Math.min(R.STAY[ph] * s.stay, Math.max(.3, s.len - s.t)), m = n >= 3 && s.rnd() < R.TWO ? 2 : 1, flags = Array.from({ length: n }, (_, i) => i < m), where = slots(s, n);
      for (let i = flags.length - 1; i > 0; i--) { const j = Math.floor(s.rnd() * (i + 1)); [flags[i], flags[j]] = [flags[j], flags[i]]; } spawn(s, where, flags, stay, false); } }
  return s; }
/** 짚음. */
export function tap(s, k, slot){ const me = s.side[k]; if (s.over || !me || slot < 0 || slot >= R.SLOTS) return { ok: null, why: 'none' };
  if (s.t < me.lock[slot]) { s.ev.push({ type: 'wet', side: k, slot }); return { ok: null, why: 'wet' }; }
  const f = s.wave ? s.wave.fish[k].find(x => x.slot === slot && x.state === 'up') : null; if (!f) return { ok: null, why: 'empty' };
  if (f.match) { f.state = 'caught'; const add = f.gold ? (s.final ? 1 : R.GOLD) : 1; me.count += add; me.caught++; me.streak++; s.ev.push({ type: 'catch', side: k, slot, n: f.n, gold: f.gold, add, count: me.count, streak: me.streak });
    if (f.gold) { const o = s.wave.fish[1 - k].find(x => x.gold && x.state === 'up'); if (o) { o.state = 'gone'; s.ev.push({ type: 'goldlost', side: 1 - k, slot: o.slot }); } if (s.final) finish(s, k, 'final'); }
    return { ok: true, why: f.gold ? 'gold' : 'catch' }; }
  f.state = 'fled'; me.wrongs++; me.streak = 0; me.lock[slot] = s.t + R.SPLASH; me.missed = { n: f.n }; s.ev.push({ type: 'wrong', side: k, slot, n: f.n, until: me.lock[slot] });
  if (me.wrongs % R.JOLT_EVERY === 0) { const lost = Math.min(R.JOLT, me.count); me.count -= lost; s.ev.push({ type: 'jolt', side: k, lost, count: me.count }); }
  return { ok: false, why: 'wrong' }; }
/** 일어난 일을 꺼낸다. */
export const drain = s => s.ev.splice(0);
/** 지금 그 편에 떠 있는 물고기 */
export const upFish = (s, k) => s.wave ? s.wave.fish[k].filter(f => f.state === 'up' && s.t >= s.side[k].lock[f.slot]) : [];
/** 스스로 두는 손의 빠르기(이 놀이는 눈으로 가려 짚는 놀이라 셈 줄다리기보다 빠르다) */
export const LEVELS = { easy: { every: 2.3, miss: .2, jitter: .35 }, normal: { every: 1.25, miss: .04, jitter: .35 }, test: { every: 1.15, miss: .1, jitter: .5 }, slow: { every: 1.75, miss: .1, jitter: .5 } };
/** 스스로 두는 손이 낼 차례면 낸다(화면에서도 같은 함수를 쓴다). hands = [손 | null, 손 | null] (auto.js 의 createHand) */
export function autoPlay(s, hands){ s.turn = 1 - (s.turn || 0);   /* 둘이 같은 순간에 낼 때 누가 먼저인지는 번갈아(황금 물고기가 한쪽에 치우치지 않게) */
  for (let i = 0; i < 2; i++) { const k = i ^ s.turn, hand = hands[k]; if (!hand || s.over) continue; if (!hand.due(s.t)) continue; const ups = upFish(s, k), yes = ups.filter(f => f.match); if (!yes.length) { hand.wait(s.t, .1); continue; }   // 건질 것이 없으면 기다린다
    const want = hand.pick({ ans: 1, opts: [1, 0] }, s.t) === 1, no = ups.filter(f => !f.match), f = want || !no.length ? yes[0] : no[0]; tap(s, k, f.slot); } }
/** 스스로 두는 손 둘로 한 판을 끝까지(화면 없이) → { winner, how, t, count } */
export function simulate(s, hands, dt = .05, max = 400){ for (const h of hands) if (h) h.reset(0); while (!s.over && s.t < max) { step(s, dt); autoPlay(s, hands); s.ev.length = 0; } return { winner: s.winner, how: s.how, t: s.t, count: [s.side[0].count, s.side[1].count], wrongs: [s.side[0].wrongs, s.side[1].wrongs] }; }
