/* 역의 틀(engine/lesson.js) 확인 — 화면 없이 node 로 돈다:  node tools/lesson_check.mjs
 * 가짜 구역(고를 것 = 문장 그 자체)으로 역마다 세 길을 돈다: 다 맞게 · 한 번씩 틀리게 · 세 번 틀리게.
 * 보는 것: 여섯 걸음의 차례 · 걸음마다의 부탁 수(자료 phases) · 듣기에 새 낱말 넷이 한 번씩 · 가려듣기의 짝 · 도움의 차례(slow → picture → point) ·
 *   못 알아들은 낱말이 다른 부탁 둘 뒤에 다시 · 금/은 도장 · 쓰인 문장이 전부 자료의 것. 어긋나면 FAIL 줄을 내고 1 로 끝난다. */
import { TRAINQ as D } from '../data/trainq.js';
import { createLesson, createLessonStore, planLesson, findLesson, wordsOf, isOpen, lessonIds } from '../engine/lesson.js';

let bad = 0; const fail = m => { bad++; console.log('FAIL', m); };
const seeded = s => () => (s = (s * 9301 + 49297) % 233280) / 233280;
const ALL = new Set(D.lines.flatMap(l => l.lessons.flatMap(L => L.lines)));
function run(id, mode, mic) {
  const store = createLessonStore({ volatile: true }), ev = [];
  const zone = { answerOf: s => s, meet: ws => { ev.push('meet'); for (const w of ws) L.met(w); }, meetDone: () => { ev.push('meetDone'); L.next(); }, phase: p => ev.push('phase:' + p),
    ask: r => { L.shown([r.line]); asks.push(r); }, hint: (r, h) => ev.push('hint:' + h), right: () => {}, wrong: () => {}, echo: w => { ev.push('echo:' + w); echoQ.push(w); }, finish: r => ev.push('finish:' + r.stamp) };
  const asks = [], echoQ = [], L = createLesson({ data: D, id, zone, rnd: seeded(7), mic, store });
  L.start(); let guard = 0;
  while (L.state !== 'done' && guard++ < 400) {
    if (L.state === 'echo') { L.echoed(true); continue; }
    if (L.state !== 'ask') { fail(`${id} ${mode}: 멈춤 ${L.state}`); break; }
    const c = L.cur, n = mode === 'right' || c.again ? 0 : mode === 'wrong1' ? 1 : 3;
    for (let i = 0; i < n; i++) if (L.answer('엉뚱') !== 'wrong') fail(`${id}: 틀림이 안 받아졌다`);
    if (L.answer(c.answer) !== 'right') fail(`${id}: 맞음이 안 받아졌다`); L.next();
  }
  return { L, ev, asks, store, sum: L.summary() };
}
for (const line of D.lines.slice(0, 1)) for (const id of lessonIds(line)) {
  const F = findLesson(D, id), known = new Set([...F.before.flatMap(b => b.new), ...F.L.new]);
  for (const mode of ['right', 'wrong1', 'wrong3']) {
    const { L, ev, sum, store } = run(id, mode, true), log = L._S.log.filter(r => r.phase !== 'echo');
    const want = F.express ? 'express,book' : 'meet,guided,listen,contrast,mix,echo,book'; if (sum.phases.join() !== want) fail(`${id} ${mode}: 걸음 ${sum.phases.join()}`);
    for (const r of log) if (!ALL.has(r.line)) fail(`${id}: 자료 밖 문장 ${r.line}`);
    const first = log.filter(r => !r.again && !(r.counts === false && r.phase !== 'guided' && r.filler));
    if (!F.express) {
      for (const p of D.phases.filter(p => typeof p.n === 'number' && p.id !== 'echo')) { const n = L.plan.filter(r => r.phase === p.id).length; if (n !== p.n) fail(`${id}: ${p.id} 부탁 ${n}(자료 ${p.n})`); }
      const heard = L.plan.filter(r => r.phase === 'listen').map(r => r.focus).sort().join(); if (heard !== [...F.L.new].sort().join()) fail(`${id}: 듣기의 낱말 ${heard}`);
      for (const r of L.plan.filter(r => r.phase === 'contrast')) { if (!r.versus) fail(`${id}: 가려듣기에 짝이 없다 ${r.line}`); if (!F.L.contrast.some(p => p.includes(r.focus) && p.includes(r.versus))) fail(`${id}: 자료에 없는 짝 ${r.focus}/${r.versus}`); if (wordsOf(D, r.line, known).includes(r.versus)) fail(`${id}: 가려듣기 문장에 짝이 둘 다 ${r.line}`); }
      if (L.plan.filter(r => r.counts).length !== 10) fail(`${id}: 셈에 드는 부탁이 열이 아니다`);
      if (ev.filter(e => e.startsWith('echo:')).length !== 2) fail(`${id}: 따라 말하기 둘이 아니다`);
    } else if (L.plan.length !== D.rules.T.expressN) fail(`${id}: 급행 부탁 ${L.plan.length}`);
    const counted = log.filter(r => r.counts);
    if (mode === 'right') { if (sum.result.stamp !== 'gold' || sum.result.share !== 1) fail(`${id}: 다 맞았는데 ${sum.result.stamp}`); if (log.some(r => r.again)) fail(`${id}: 다 맞았는데 다시 나옴`); if (ev.some(e => e.startsWith('hint'))) fail(`${id}: 다 맞았는데 도움`); }
    if (mode === 'wrong1') { if (sum.result.stamp !== 'silver') fail(`${id}: 한 번씩 틀렸는데 ${sum.result.stamp}`); if (counted.some(r => r.outcome !== 'assisted' || r.hints.join() !== 'slow')) fail(`${id}: 한 번 틀림의 도움 · 결과`); }
    if (mode === 'wrong3') { if (counted.some(r => r.outcome !== 'shown' || r.hints.join() !== 'slow,picture,point')) fail(`${id}: 세 번 틀림의 도움 차례 ${counted[0].hints.join()}`); }
    if (mode !== 'right') {                                                    // 다시 나오기: 틀린 부탁의 낱말이 다른 부탁 둘 뒤에
      const again = L._S.log.filter(r => r.again);
      for (const r of again) if (r.gap !== D.rules.T.requeueAfter) fail(`${id} ${mode}: ${r.focus} 가 다른 부탁 ${r.gap} 뒤에 다시 나왔다`);
      if (!again.length) fail(`${id} ${mode}: 다시 나온 부탁이 없다`); if (again.length > D.rules.T.requeueLesson) fail(`${id}: 다시 나온 부탁이 너무 많다`);
    }
    if (store.stamp(id) !== sum.result.stamp) fail(`${id}: 도장이 적히지 않았다`);
    for (const w of F.L.new) if (!store.word(w)) fail(`${id}: 낱말 기록이 없다 ${w}`);
    if (mode === 'right') console.log(id, mode, sum.phases.join('>'), '|', L.plan.map(r => r.phase[0] + ':' + r.line + (r.versus ? ` (${r.focus}↔${r.versus})` : '')).join(' / '));
    else console.log(id, mode, sum.result.stamp, sum.result.share, 'log', sum.n, 'again', L._S.log.filter(r => r.again).length);
  }
  { const { sum } = run(id, 'right', false); if (!F.express && sum.phases.includes('echo')) fail(`${id}: 마이크가 없는데 따라 말하기`); }
}
{ const st = createLessonStore({ volatile: true }); if (!isOpen(D, 'R1', st) || isOpen(D, 'R2', st)) fail('열림: 처음엔 R1 만'); st.setStamp('R1', 'silver'); if (!isOpen(D, 'R2', st)) fail('열림: R1 도장 뒤 R2'); st.setStamp('R1', 'gold'); st.setStamp('R1', 'silver'); if (st.stamp('R1') !== 'gold') fail('금이 은으로 내려갔다'); }
console.log(bad ? `어긋남 ${bad}` : '어긋남 0'); process.exit(bad ? 1 : 0);
