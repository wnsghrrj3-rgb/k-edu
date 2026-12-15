// 어린이 차림의 성취 규칙 검사(화면 없음). node scripts/smoke_kids_reward.mjs
// 40_어린이차림_상세설계 16절의 일곱: 별은 줄지 않는다 · 꽃은 하루 하나 · 하루를 걸러도 꽃의 수는 그대로 · 옆 판도 못 한 차시는 세 번째에 다음이 열린다
//   · 조각의 수는 판의 칸 수를 넘지 않는다 · 같은 result 를 두 번 넣어도 조각과 카드가 두 번 들어가지 않는다 · 무작위 삼천 판에서 아이가 갇히지 않는다
import { readFileSync } from 'node:fs';
import { blank, settle, stars, open, flower, growth, puzzleBoard, todaySubject, dayKey, addDays } from '../kids/shell/reward.js';

const J = (p) => JSON.parse(readFileSync(new URL('../kids/data/' + p, import.meta.url), 'utf8'));
const math = J('math.json').lessons, korean = J('korean.json').lessons, stages = J('stages.json').stages;
const fake = (stage) => stage.lessons.map((id) => [...math, ...korean].find((l) => l.id === id) || { id, subject: stage.subject, stage: stage.n, cards: [] });
let fails = 0; const errs = [];
const ok = (cond, msg) => { if (!cond) { fails++; if (errs.length < 20) errs.push(msg); } };

// result 를 만든다(혼자 하기 셋): kind = 'clean' 깨끗한 셋 · 'pass' 둘 · 'fail' 하나 이하
function result(kind) {
  const steps = Array.from({ length: 3 }, (_, i) => ({ n: i + 1, help: 0, ms: 3000, slips: 0 }));
  const bad = kind === 'clean' ? 0 : kind === 'pass' ? 1 : 2 + (kind === 'fail3' ? 1 : 0);
  for (let i = 0; i < bad; i++) steps[i].help = 2;
  return { steps, passed: bad <= 1, judged: true };
}
const stageOf = (id) => stages.find((s) => s.lessons.includes(id));
function play(st, lesson, mainKind, sideKind, today) {
  const stage = stageOf(lesson.id), o = { stage, cells: puzzleBoard(stage.lessons.length, stage.hero).cells };
  let r = settle(st, lesson, result(mainKind), today, o);
  if (r.next === 'side') r = settle(r.state, lesson, result(sideKind), today, { ...o, side: true });
  return r;
}

// 1. 별
ok(stars(result('clean')) === 3 && stars(result('pass')) === 2 && stars(result('pass'), true) === 1 && stars(result('fail')) === 0 && stars({ judged: false, passed: false, steps: [] }) === 2, '별의 수가 표와 다르다');

// 2. 퍼즐 판: 차시 수 → 칸(설계 11절의 표)
for (const [n, c, r] of [[10, 5, 2], [12, 4, 3], [15, 5, 3], [16, 4, 4]]) { const b = puzzleBoard(n); ok(b.cols === c && b.rows === r, `퍼즐 판 ${n} → ${b.cols}×${b.rows}`); }
{ const b = puzzleBoard(10, [3, 1]); ok(b.order[b.order.length - 1] === 1 * 5 + 3, '주인공 조각이 마지막이 아니다'); ok(new Set(b.order).size === 10, '조각 차례가 겹친다'); }

// 3. dayKey: 새벽 4시에 바뀐다
ok(dayKey(new Date(2026, 11, 12, 3, 59)) === '2026-12-11' && dayKey(new Date(2026, 11, 12, 4, 0)) === '2026-12-12', 'dayKey 가 새벽 4시에 바뀌지 않는다');
ok(addDays('2026-12-31', 1) === '2027-01-01' && addDays('2027-03-01', -1) === '2027-02-28', 'addDays');

// 4. 옆 판도 못 한 차시: 세 번째에 다음이 열린다(그 전에는 열리지 않는다)
{
  let st = blank(); const ids = stages[0].lessons, M01 = math[0], days = ['2026-12-11', '2026-12-12', '2026-12-13'];
  for (let k = 0; k < 3; k++) {
    st = play(st, M01, 'fail', 'fail', days[k]).state; const o = open(st, ids);
    if (k < 2) ok(!o.open.includes('M02') && o.today === 'M01', `옆 판도 못 한 ${k + 1}번째에 M02 가 열렸다`);
    else ok(o.open.includes('M02') && st.lessons.M01.sprout && st.lessons.M01.forced, '세 번째에도 M02 가 열리지 않았다');
  }
  ok(st.stages['math-1'].pieces === 1, '못 한 차시를 세 번 해도 조각은 하나여야 한다');
  ok(growth(st) === 'baby', '첫 차시를 끝까지 마치면(통과와 상관없이) 아기');
}
// 5. 같은 result 를 두 번 넣어도 조각 · 카드는 한 번
{
  let st = blank(); const M01 = math[0], r1 = result('pass');
  const a = settle(st, M01, r1, '2026-12-11', { stage: stages[0] }).state, b = settle(a, M01, r1, '2026-12-11', { stage: stages[0] }).state;
  ok(b.stages['math-1'].pieces === 1, '같은 result 두 번에 조각이 둘');
  ok(b.cards.length === new Set(b.cards).size && b.cards.length === 3, '같은 result 두 번에 카드가 겹친다');
  ok(b.garden.length === 1, '같은 날 두 번에 꽃이 둘');
  const c = settle(b, M01, result('clean'), '2026-12-12', { stage: stages[0] });
  ok(c.state.lessons.M01.stars === 3 && !c.show.some((x) => x.t === 'piece' || x.t === 'cards'), '다시 해서 더 잘하면 별만 는다');
  const d = settle(c.state, M01, result('pass'), '2026-12-13', { stage: stages[0] });
  ok(d.state.lessons.M01.stars === 3, '별이 줄었다');
}
// 6. 꽃: 하루 하나 · 걸러도 그대로 · 이어 온 날
{
  let st = blank(); const L = math[0]; let day = '2026-12-01';
  for (let k = 0; k < 14; k++) { st = settle(st, L, result('pass'), day, { stage: stages[0] }).state; st = settle(st, korean[0], result('pass'), day, { stage: stages[1] }).state; day = addDays(day, 1); }
  ok(st.garden.length === 14 && st.streak.days === 14, `꽃 열넷 · 이어 온 날 열넷이어야 한다(${st.garden.length} · ${st.streak.days})`);
  ok(st.garden[2].kind === 'butterfly' && st.garden[6].kind === 'rainbow' && st.garden[9].kind === 'butterfly' && st.garden[13].kind === 'rainbow', '나비 꽃 · 무지개 꽃의 날');
  const n = st.garden.length; day = addDays(day, 3);
  st = settle(st, L, result('pass'), day, { stage: stages[0] }).state;
  ok(st.garden.length === n + 1 && st.streak.days === 1, '사흘 거른 뒤: 꽃은 그대로에 하나 더 · 이어 온 날은 1');
  ok(flower(st, day).bloom === false, '같은 날 두 번째 꽃');
}
// 7. 오늘 할 섬
{
  let st = blank(); ok(todaySubject(st, '2026-12-11') === 'math', '처음 온 날은 수 섬');
  st = play(st, math[0], 'pass', 'pass', '2026-12-11').state; ok(todaySubject(st, '2026-12-11') === 'korean', '수 섬을 한 날은 한글 섬');
  st = play(st, korean[0], 'pass', 'pass', '2026-12-11').state; ok(todaySubject(st, '2026-12-11') === null, '둘 다 한 날은 없음');
  ok(todaySubject(st, '2026-12-12') === 'math', '다음 날은 오래 안 한 섬부터');
}

// 8. 무작위 삼천 판: 별은 줄지 않고 · 조각 ≤ 칸 · 열린 차시 ≥ 1 · 꽃은 하루 하나 · 갇히지 않는다
let seed = 7; const rand = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const kinds = ['clean', 'pass', 'fail', 'fail3'];
for (let run = 0; run < 3000; run++) {
  let st = blank(), day = '2026-12-01'; const always = run % 10 === 0 ? 'fail' : null;      // 열에 하나는 늘 못 하는 아이
  for (let t = 0; t < 60; t++) {
    const stage = stages[rand() < 0.5 ? 0 : 1], lessons = fake(stage), ids = stage.lessons, o = open(st, ids);
    if (!o.open.length) { ok(false, `run ${run}: 열린 차시가 없다`); break; }
    const id = o.today || o.open[Math.floor(rand() * o.open.length)], lesson = lessons.find((l) => l.id === id);
    const before = JSON.parse(JSON.stringify(st)), r = play(st, lesson, always || kinds[Math.floor(rand() * 4)], always || kinds[Math.floor(rand() * 4)], day); st = r.state;
    for (const [k, L] of Object.entries(before.lessons)) ok(st.lessons[k].stars >= L.stars, `run ${run}: ${k} 의 별이 줄었다`);
    for (const [sid, S] of Object.entries(st.stages)) ok(S.pieces <= puzzleBoard(stages.find((s) => s.id === sid).lessons.length).cells, `run ${run}: 조각이 칸을 넘었다`);
    ok(new Set(st.garden.map((g) => g.day)).size === st.garden.length, `run ${run}: 하루에 꽃이 둘`);
    ok(st.cards.length === new Set(st.cards).size, `run ${run}: 카드가 겹친다`);
    if (rand() < 0.4) day = addDays(day, 1 + Math.floor(rand() * 3));
  }
  // 늘 못 하는 아이도 마지막 차시까지 간다(차시마다 세 번이면 열린다)
  if (always) { let s2 = blank(), d = '2026-12-01'; const ids = stages[0].lessons, ls = fake(stages[0]);
    for (let t = 0; t < 30; t++) { const o = open(s2, ids); s2 = play(s2, ls.find((l) => l.id === o.today || l.id === o.open[o.open.length - 1]), 'fail', 'fail', d).state; d = addDays(d, 1); }
    ok(open(s2, ids).open.includes('M10'), `run ${run}: 늘 못 하는 아이가 서른 번에 M10 까지 못 갔다`); }
}

// 8. 고비 판(둘째 묶음 관문 3): 옆 판 없음 · 못 하면 「내일 또 하자」 · 조각 없음 · 세 번째에 통과로 침 · 통과하면 조각이 다 차고 살아남 · 증서 · 첫 고비에 자람 · 둘째 고비부터 꾸밈
{
  const M10 = math.find((l) => l.id === 'M10');
  if (M10) {
    const stage = stageOf('M10'), o = { stage, cells: puzzleBoard(stage.lessons.length, stage.hero).cells };
    const boss8 = (clean) => ({ steps: Array.from({ length: 8 }, (_, i) => ({ n: i + 1, help: i < 8 - clean ? 2 : 0, ms: 3000, slips: 0 })), passed: clean >= 7, judged: true });
    let st = blank(); st.buddy = { kind: 'tori' }; for (const id of stage.lessons.filter((x) => x !== 'M10')) st = settle(st, math.find((l) => l.id === id) || { id, subject: 'math', stage: 1, cards: [] }, result('clean'), '2026-12-01', o).state;
    ok(growth(st) === 'baby', '고비 앞: 아기여야');
    const p0 = st.stages[stage.id].pieces;
    let r = settle(st, M10, boss8(5), '2026-12-02', o);
    ok(r.next === 'end' && r.show.some((x) => x.t === 'tomorrow') && !r.show.some((x) => x.t === 'side' || x.t === 'piece'), '고비 못 함: 옆 판 없이 「내일 또 하자」, 조각 없음');
    ok(r.state.stages[stage.id].pieces === p0 && !r.state.stages[stage.id].cleared, '고비 못 함: 조각 · 넘음이 그대로여야');
    r = settle(r.state, M10, boss8(4), '2026-12-03', o); ok(r.show.some((x) => x.t === 'tomorrow'), '고비 두 번째 못 함');
    r = settle(r.state, M10, boss8(3), '2026-12-04', o);
    ok(r.show.some((x) => x.t === 'alive') && r.show.some((x) => x.t === 'cert') && r.state.stages[stage.id].cleared === '2026-12-04' && r.state.stages[stage.id].pieces === o.cells, '세 번째에는 통과로 쳐서 그림이 살아나고 증서');
    ok(growth(r.state) === 'grown' && r.show.some((x) => x.t === 'grow'), '첫 고비: 자란 모습');
    const again = settle(r.state, M10, boss8(8), '2026-12-05', o); ok(!again.show.some((x) => x.t === 'cert' || x.t === 'alive' || x.t === 'wear'), '넘은 고비를 다시 해도 증서 · 꾸밈이 또 나오지 않는다');
    let s2 = blank(); s2.buddy = { kind: 'tori' }; for (const id of stage.lessons.filter((x) => x !== 'M10')) s2 = settle(s2, math.find((l) => l.id === id) || { id, subject: 'math', stage: 1, cards: [] }, result('clean'), '2026-12-01', o).state;
    const rp = settle(s2, M10, boss8(8), '2026-12-02', o); ok(rp.show.map((x) => x.t).join(',').startsWith('stars,alive,cert') && rp.show.find((x) => x.t === 'stars').n === 3, '깨끗한 고비: 별 → 살아남 → 증서 차례');
    // 둘째 고비(다른 과목의 고비라고 치고): 이미 자랐으면 꾸밈 고르기
    const fakeBoss = { id: 'K10', subject: 'korean', stage: 1, mix: ['K01'], cards: [] }, kst = stages.find((x) => x.id === 'korean-1');
    const rw = settle(rp.state, fakeBoss, boss8(8), '2026-12-03', { stage: kst, cells: puzzleBoard(kst.lessons.length, kst.hero).cells }); ok(rw.show.some((x) => x.t === 'wear') && !rw.show.some((x) => x.t === 'grow'), '둘째 고비: 꾸밈 고르기');
  }
}

console.log(fails ? `실패 ${fails}\n` + errs.join('\n') : '성취 규칙 검사 · 무작위 3000판 · 실패 0');
process.exit(fails ? 1 : 0);
