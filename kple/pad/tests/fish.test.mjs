/* 통통 물고기 — 조건(팻말)과 규칙 시험. 화면 없이 돈다.   node kple/pad/tests/fish.test.mjs */
import assert from 'node:assert/strict';
import { R, create, step, tap, drain, upFish, simulate, LEVELS } from '../fish/rules.js';
import { TERM_IDS, allConds, makeCond, kinds, signText } from '../fish/packs.js';
import { createHand, rng } from '../core/auto.js';
let pass = 0, fail = 0; const test = (name, fn) => { try { fn(); pass++; } catch (e) { fail++; console.log('✗ ' + name + '\n   ' + (e && e.message)); } };
const game = (seed, terms = ['1-2', '1-2'], no = 0, stay = 1) => create({ conds: [makeCond(terms[0], rng(seed * 3 + 1), no), makeCond(terms[1], rng(seed * 3 + 2), no)], rnd: rng(seed * 7 + 5), rnds: [rng(seed * 11 + 1), rng(seed * 11 + 2)], stay });
const run = (s, sec, dt = .05) => { for (let t = 0; t < sec - 1e-9 && !s.over; t += dt) step(s, dt); return s; };

// ── 조건
for (const term of TERM_IDS) test(`조건 ${term}: 조건마다 맞는 수도 안 맞는 수도 있고, 뽑은 수가 조건과 어긋나지 않는다`, () => {
  assert.ok(kinds(term) >= 3, '조건이 셋보다 적다');
  for (let seed = 1; seed <= 40; seed++) for (const c of allConds(term, rng(seed))) { const r = rng(seed * 9 + 2);
    for (let turn = 0; turn < 4; turn++) { const sign = c.sign(); assert.ok(sign.length >= 1 && sign.some(p => p.n != null), c.id + ' 팻말에 큰 글자가 없다'); assert.ok(signText(sign).length <= 22, c.id + ' 팻말이 길다: ' + signText(sign));
      const yes = new Set(), no = new Set(); for (let i = 0; i < 60; i++) { const a = c.gen(true, r, []), b = c.gen(false, r, []); assert.ok(Number.isInteger(a) && a > 0 && String(a).length <= 3, c.id + ' 맞는 수가 이상함 ' + a); assert.ok(Number.isInteger(b) && b > 0 && String(b).length <= 3, c.id + ' 안 맞는 수가 이상함 ' + b);
        assert.equal(c.test(a), true, `${c.id} ${signText(sign)}: 맞다고 뽑은 ${a} 가 안 맞음`); assert.equal(c.test(b), false, `${c.id} ${signText(sign)}: 안 맞다고 뽑은 ${b} 가 맞음`); yes.add(a); no.add(b); }
      assert.ok(yes.size >= 1 && no.size >= 2, c.id + ' 수가 너무 적다'); if (c.turn) c.turn(r); } } });
test('토씨: 받침에 맞게(6과 · 4와) · 팻말 글', () => { const seen = new Set(); for (let seed = 1; seed <= 200; seed++) for (const term of TERM_IDS) for (const c of allConds(term, rng(seed))) { const t = signText(c.sign()); seen.add(t); const m = t.match(/(\d+)(과|와) /); if (m) assert.equal(m[2], [0, 1, 3, 6, 7, 8].includes(+m[1] % 10) ? '과' : '와', t); }
  assert.ok(seen.has('짝수') && seen.has('홀수') && [...seen].some(t => /^\d보다 큰 수$/.test(t)) && [...seen].some(t => /^\d단 곱셈구구의 값$/.test(t)), [...seen].slice(0, 12).join(' / ')); });
test('판마다 조건이 바뀐다(같은 학기 세 판)', () => { for (const term of TERM_IDS) { const ids = [0, 1, 2].map(no => makeCond(term, rng(4), no, 0).id); assert.equal(new Set(ids).size, 3, term + ' ' + ids.join(',')); } });

// ── 규칙
test('무리: 양쪽에 같은 자리 · 같은 맞음/안 맞음, 한 무리에 맞는 것이 꼭 하나는 있다', () => { for (let seed = 1; seed <= 30; seed++) { const s = game(seed, ['1-1', '2-2']); let waves = 0;
    for (let t = 0; t < 60 && !s.over; t += .05) { step(s, .05); const ups = drain(s).filter(e => e.type === 'up'); if (!ups.length) continue; waves++; const [a, b] = [ups.find(e => e.side === 0), ups.find(e => e.side === 1)];
      assert.deepEqual(a.fish.map(f => [f.slot, f.match, f.gold]), b.fish.map(f => [f.slot, f.match, f.gold])); assert.ok(a.fish.some(f => f.match), '맞는 것이 없는 무리'); assert.equal(new Set(a.fish.map(f => f.slot)).size, a.fish.length);
      for (const [k, e] of [[0, a], [1, b]]) for (const f of e.fish) assert.equal(s.conds[k].test(f.n), f.match, `수 ${f.n} 과 맞음 표시가 어긋남`); for (const e of [a, b]) { const no = e.fish.filter(f => !f.match).map(f => f.n); assert.equal(new Set(no).size, no.length, '한 무리의 안 맞는 수가 겹침'); } }   /* 맞는 수가 하나뿐인 조건(더해서 10)은 맞는 물고기 둘이 같은 수일 수 있다 */
    assert.ok(waves >= 25, '무리 수 ' + waves); } });
test('맞는 물고기의 몫 40~50% · 빨라짐(머무는 시간 1.8 → 1.0 · 동시에 2 → 3)', () => { let yes = 0, all = 0; const stay = [[], [], [], []], ups = [[], [], [], []];
  for (let seed = 1; seed <= 40; seed++) { const s = game(seed); for (let t = 0; t < 60 && !s.over; t += .05) { step(s, .05); for (const e of drain(s)) if (e.type === 'up' && e.side === 0 && !e.fish.some(f => f.gold)) { const ph = Math.min(3, Math.floor((s.t - .05) / 15)); stay[ph].push(e.stay); ups[ph].push(e.fish.length); for (const f of e.fish) { all++; if (f.match) yes++; } } } }
  const pct = yes / all * 100; assert.ok(pct >= 40 && pct <= 50, '맞는 몫 ' + pct.toFixed(1)); const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
  assert.deepEqual(stay.map(med), [1.8, 1.5, 1.2, 1.0]); assert.deepEqual(ups.map(med), [2, 2, 3, 3]); });
test('건짐 +1 · 안 맞는 것: 물보라 1초 동안 그 통을 못 짚고, 세 번째마다 두 마리가 나간다(0 아래로는 안 내려감)', () => { const s = game(3); run(s, .7); let ev = drain(s); const up = ev.find(e => e.type === 'up' && e.side === 0), yes = up.fish.find(f => f.match), no = up.fish.find(f => !f.match);
  assert.equal(tap(s, 0, yes.slot).ok, true); assert.equal(s.side[0].count, 1); assert.equal(tap(s, 0, yes.slot).ok, null, '건진 자리를 또 짚음'); assert.equal(tap(s, 0, no.slot).ok, false); assert.equal(s.side[0].count, 1); assert.equal(s.side[1].count, 0, '남의 양동이');
  assert.equal(tap(s, 0, no.slot).why, 'wet'); run(s, 1.05); assert.notEqual(tap(s, 0, no.slot).why, 'wet');
  const g = game(5); let wrongs = 0, lostEv = []; for (let t = 0; t < 60 && !g.over && wrongs < 6; t += .05) { step(g, .05); for (const f of upFish(g, 1)) if (!f.match) { tap(g, 1, f.slot); wrongs++; } lostEv.push(...drain(g).filter(e => e.type === 'jolt')); }
  assert.equal(lostEv.length, 2, '덜컹 횟수'); assert.equal(g.side[1].count, 0); assert.ok(lostEv.every(e => e.lost === 0)); });
test('덜컹: 양동이에 다섯 마리가 있으면 셋째 헛짚음에 두 마리가 나간다', () => { const s = game(8); let n = 0; for (let t = 0; t < 40 && n < 5; t += .05) { step(s, .05); for (const f of upFish(s, 0)) if (f.match && !f.gold && n < 5) { tap(s, 0, f.slot); n++; } } const before = s.side[0].count; assert.ok(before >= 5);
  let w = 0, ev = []; drain(s); for (let t = 0; t < 30 && w < 3; t += .05) { step(s, .05); for (const f of upFish(s, 0)) if (!f.match && w < 3) { tap(s, 0, f.slot); w++; } ev.push(...drain(s)); } const j = ev.filter(e => e.type === 'jolt'); assert.equal(j.length, 1); assert.equal(j[0].lost, 2); assert.equal(s.side[0].count, before - 2); });
test('황금 물고기: 20초 · 40초에 양쪽 같은 자리, 먼저 짚은 편에 세 마리, 다른 편의 것은 사라진다', () => { const s = game(2); const golds = []; for (let t = 0; t < 60 && !s.over; t += .05) { step(s, .05); for (const e of drain(s)) { if (e.type === 'gold') { golds.push(+s.t.toFixed(1)); if (golds.length === 1) { const f = s.wave.fish[1].find(x => x.gold), c = s.side[1].count; assert.equal(s.wave.fish[0].find(x => x.gold).slot, f.slot); assert.equal(tap(s, 1, f.slot).why, 'gold'); assert.equal(s.side[1].count, c + 3); assert.equal(tap(s, 0, f.slot).ok, null, '뒤늦게 짚은 편'); assert.equal(s.side[0].count, 0); } } } }
  assert.equal(golds.length, 2); assert.ok(golds[0] >= 20 && golds[0] < 23 && golds[1] >= 40 && golds[1] < 43, golds.join(',')); });
test('끝: 60초에 많은 편이 이긴다 · 같으면 황금 한 마리를 먼저 건진 편', () => { const s = game(4); for (let t = 0; t < 70 && !s.over; t += .05) { step(s, .05); for (const f of upFish(s, 0)) if (f.match) tap(s, 0, f.slot); } assert.equal(s.winner, 0); assert.equal(s.how, 'count'); assert.ok(s.t >= 59.6 && s.t <= 62, '끝난 때 ' + s.t);
  const d = game(6); run(d, 70); assert.equal(d.over, false, '둘 다 0 이면 안 끝남'); assert.equal(d.final, true); const f = d.wave.fish[1].find(x => x.gold); assert.ok(f && f.match); tap(d, 1, f.slot); assert.equal(d.winner, 1); assert.equal(d.how, 'final'); assert.equal(d.side[1].count, 1); });
test('팻말이 바뀌는 조건(더해서 10): 8초마다 · 무리와 무리 사이에만', () => { let seen = 0; for (let seed = 1; seed <= 12; seed++) { const s = create({ conds: [allConds('1-2', rng(seed))[2], allConds('1-2', rng(seed + 50))[2]], rnd: rng(seed), rnds: [rng(seed + 1), rng(seed + 2)] });
    for (let t = 0; t < 60 && !s.over; t += .05) { const had = !!s.wave; step(s, .05); for (const e of drain(s)) if (e.type === 'sign') { seen++; assert.ok(!had || s.wave.until - s.t > s.wave.stay - .06, '물고기가 떠 있는 동안 팻말이 바뀜'); } if (s.wave) for (let k = 0; k < 2; k++) for (const f of s.wave.fish[k]) if (f.state === 'up') assert.equal(s.conds[k].test(f.n), f.match, '팻말이 바뀐 뒤 떠 있는 수가 어긋남'); } }
  assert.ok(seen >= 12 * 2 * 5, '바뀐 횟수 ' + seen); });
// ── 치우침
const sim = (N, hands, terms = ['1-2', '1-2']) => { let left = 0, sumA = 0, sumB = 0, fin = 0, wr = 0; for (let i = 1; i <= N; i++) { const s = game(i, terms, i % 5), r = simulate(s, [createHand(LEVELS[hands[0]], rng(i * 13 + 1)), createHand(LEVELS[hands[1]], rng(i * 13 + 2))]); if (r.winner === 0) left++; sumA += r.count[0]; sumB += r.count[1]; if (r.how === 'final') fin++; wr += r.wrongs[0]; } return { left: left / N * 100, a: sumA / N, b: sumB / N, fin: fin / N * 100, wr: wr / N }; };
let line = '';
test('같은 손 둘 2000판: 왼편 승 45~55%', () => { const r = sim(2000, ['test', 'test']); line += `같은 손 둘 2000판: 왼편 승 ${r.left.toFixed(1)}% · 한 판에 건진 수 ${r.a.toFixed(1)} : ${r.b.toFixed(1)} · 같아서 황금으로 가린 판 ${r.fin.toFixed(1)}% · 헛짚음 ${r.wr.toFixed(1)}\n`; assert.ok(r.left >= 45 && r.left <= 55, r.left.toFixed(1)); assert.ok(r.a >= 12 && r.a <= 45, '건진 수 ' + r.a); });
test('느린 손(1.5배)은 덜 이기지만 가끔은 이긴다(5~35%)', () => { const a = sim(1500, ['slow', 'test']), b = sim(1500, ['test', 'slow']); line += `왼쪽이 느린 손: 느린 쪽 승 ${a.left.toFixed(1)}%  /  오른쪽이 느린 손: 느린 쪽 승 ${(100 - b.left).toFixed(1)}%\n`; assert.ok(a.left >= 5 && a.left <= 35, a.left.toFixed(1)); assert.ok(100 - b.left >= 5 && 100 - b.left <= 35); });
test('혼자 연습: 보통 손인 사람이 쉬움 상대를 대체로 이긴다 · 쉬움 손끼리는 반반', () => { const r = sim(1000, ['normal', 'easy']), e = sim(1000, ['easy', 'easy']); line += `혼자 연습(사람 = 보통 손 · 상대 = 쉬움): 사람 승 ${r.left.toFixed(1)}% · 쉬움끼리 왼편 ${e.left.toFixed(1)}%\n`; assert.ok(r.left >= 80, r.left.toFixed(1)); assert.ok(e.left >= 43 && e.left <= 57); });
test('찍는 손(뜬 것을 아무거나 빨리 짚음)은 가려 짚는 손을 못 이긴다', () => { let left = 0; const N = 800; for (let i = 1; i <= N; i++) { const s = game(i, ['1-2', '1-2'], i % 5), r = simulate(s, [createHand({ every: .7, miss: .55, jitter: .4 }, rng(i * 3 + 1)), createHand(LEVELS.test, rng(i * 3 + 2))]); if (r.winner === 0) left++; } line += `찍는 손(0.7초마다 · 반은 틀림) 대 가려 짚는 손: 찍는 손 승 ${(left / N * 100).toFixed(1)}%\n`; assert.ok(left / N <= .25, (left / N * 100).toFixed(1)); });
test('학기가 달라도(1-1 대 2-2) 치우치지 않는다', () => { const r = sim(1500, ['test', 'test'], ['1-1', '2-2']); line += `학기가 다른 둘(1-1 대 2-2): 왼편 승 ${r.left.toFixed(1)}%\n`; assert.ok(r.left >= 45 && r.left <= 55, r.left.toFixed(1)); });
console.log(line + `${fail ? '실패' : '통과'} ${pass}/${pass + fail}`); process.exit(fail ? 1 : 0);
