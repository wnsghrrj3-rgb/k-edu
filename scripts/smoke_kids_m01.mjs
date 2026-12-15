// 케이에듀 어린이 엔진 검사(화면 없이): node scripts/smoke_kids_m01.mjs
//  ① 문제 내는 규칙 3000회(범위 · 고르게 · 연달아 같은 수 없음 · 가장 큰 수가 빠지지 않음 · 글자의 자리가 바뀜)
//  ② 두 차림(kids · special)이 같은 규칙 · 같은 판정을 쓰는가  ③ 차시 자료: 「새로 나오는 것은 하나」
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const R = await import(pathToFileURL(path.join(root, 'kids/engine/rules.js')).href);
const load = (n) => JSON.parse(fs.readFileSync(path.join(root, 'kids/data', n + '.json'), 'utf8')).lessons;
const FIRST = ['M01', 'M02', 'M03', 'K01', 'K02'];      // 첫 묶음의 다섯 차시(눌러 세기 · 듣고 누르기). 둘째 묶음의 부품은 smoke_kids_actions.mjs 가 본다
const SETS = { math: load('math').filter((l) => FIRST.includes(l.id)), korean: load('korean').filter((l) => FIRST.includes(l.id)) }; let fails = 0, runs = 0; const bad = (m) => { fails++; if (fails < 12) console.log('✗', m); };
const N = 3000;
for (const [subj, lessons] of Object.entries(SETS)) for (const lesson of lessons) for (let seed = 1; seed <= N; seed++) {
  runs++;
  for (const mode of ['kids', 'special']) {
    const plan = R.PLAN[mode], b = R.build(lesson, lessons, mode, seed, seed % 3);
    if (b.phases.map((x) => x.name).join() !== R.ORDER[mode].filter((n) => b.phases.some((x) => x.name === n)).join()) bad(`${lesson.id} ${mode}: 걸음의 차례가 다르다 ${b.phases.map((x) => x.name)}`);      // 어린이: 보기 → 같이 → 혼자 → 되살리기 · 특별한 수업: 되살리기가 먼저
    for (const ph of b.phases) {
      const real = ph.problems.filter((p) => !p.watch);      // 짧은 보기(watch)는 문제 수에 들지 않는다
      if (ph.problems.some((p, i) => p.watch && (mode !== 'kids' || !ph.problems[i + 1] || ph.problems[i + 1].action !== p.action))) bad(`${lesson.id} ${mode} ${ph.name}: 짧은 보기가 제자리에 없다`);
      const want = ph.name === 'review' ? plan.review : plan[ph.name]; if (real.length !== want) bad(`${lesson.id} ${mode} ${ph.name}: 문제 수 ${ph.problems.length} ≠ ${want}`);
      for (const p of real) {
        const src = lessons.find((l) => l.id === p.lesson);
        if (p.mode === 'meet') { if (mode !== 'kids' || ph.problems.indexOf(p) !== 0 || !['demo', 'together'].includes(ph.name) || p.letters.join() !== src.letters.join() || p.taps !== 3) bad(`${lesson.id} ${mode}: 만나는 걸음이 이상하다 ${JSON.stringify(p)}`); continue; }      // 둘째 묶음: 보기 · 같이 하기 첫 문제는 글자를 만나는 걸음(50번 K-1)
        if (p.action === 'tap_count') { const [lo, hi] = src.range; if (!(Number.isInteger(p.n) && p.n >= lo && p.n <= hi)) bad(`${lesson.id} ${mode} ${ph.name}: 범위 밖 ${p.n}`); if (!p.material) bad(`${lesson.id}: 재료 없음`); }
        else { if (!src.letters.includes(p.target) || p.choices.length !== (p.varied && p.choices.length === 3 ? 3 : 2) || (p.varied && mode !== 'kids') || !p.choices.includes(p.target) || p.sound !== src.sounds[p.target]) bad(`${lesson.id} ${mode}: 글자 문제가 이상하다 ${JSON.stringify(p)}`); }
      }
      if (ph.name === 'alone' || ph.name === 'together') {
        const ps = ph.problems.filter((p) => p.mode !== 'meet');
        if (lesson.action === 'tap_count') {
          const ns = ps.map((p) => p.n), [lo, hi] = lesson.range, size = hi - lo + 1;
          if (ph.name === 'alone') {
            if (ns.some((v, i) => i && v === ns[i - 1])) bad(`${lesson.id} ${mode}: 연달아 같은 수 ${ns}`);
            const cnt = {}; ns.forEach((v) => (cnt[v] = (cnt[v] || 0) + 1)); const used = Object.values(cnt);
            if (Math.max(...used) - (ns.length >= size ? Math.min(...used, ...(Object.keys(cnt).length < size ? [0] : [])) : 0) > 1) bad(`${lesson.id} ${mode}: 고르지 않다 ${ns}`);
            if (!ns.includes(hi)) bad(`${lesson.id} ${mode}: 가장 큰 수가 없다 ${ns}`);
            if (mode === 'kids' && size === 3 && ns.length >= 5 && ns.filter((v) => v === hi).length < 2) bad(`${lesson.id}: 가장 큰 수가 두 번보다 적다 ${ns}`);
          } else { if (ns.some((v, i) => i && v < ns[i - 1]) || ns[ns.length - 1] !== hi) bad(`${lesson.id} ${mode}: 같이 하기가 올라가지 않는다 ${ns}`); }
        } else {
          const ts = ps.map((p) => p.target); if (new Set(ts).size < 2 && ts.length >= 2) bad(`${lesson.id} ${mode} ${ph.name}: 한 글자만 나온다 ${ts}`);
          if (ts.some((v, i) => i >= 2 && v === ts[i - 1] && v === ts[i - 2])) bad(`${lesson.id} ${mode}: 같은 글자가 세 번 잇달아 ${ts}`);
          if (ps.some((p, i) => i && p.choices[0] === ps[i - 1].choices[0])) bad(`${lesson.id} ${mode}: 글자의 자리가 바뀌지 않는다`);
        }
      }
    }
  }
  // 같은 씨앗이면 같은 문제(차림과 상관없이 규칙은 하나): 걸음마다 같은 수를 달라고 하면 두 번 불러도 같다
  const a = R.problems(lesson, 'alone', 5, R.rng(seed)), c = R.problems(lesson, 'alone', 5, R.rng(seed)); if (JSON.stringify(a) !== JSON.stringify(c)) bad(`${lesson.id}: 같은 씨앗에 다른 문제`);
  // 조작의 판정은 차림을 받지 않는다
  if (lesson.action === 'tap_count') { const n = a[0].n; let counted = []; for (let i = 0; i < n; i++) { const r = R.tapCount(n, counted, i); if (!r.ok || r.count !== i + 1) bad('눌러 세기 판정'); counted = r.counted; if (!R.tapCount(n, counted, i).again) bad('센 것을 또 누름'); } if (!R.tapCount(n, counted, 0).done) bad('다 셈'); }
  else { if (!R.listenTap(a[0], a[0].target).ok || R.listenTap(a[0], a[0].choices.find((x) => x !== a[0].target)).ok) bad('듣고 누르기 판정'); }
}
// 통과 판정: kids 는 셋 가운데 깨끗한 둘 이상(고비 판 여섯 가운데 다섯 이상), special 은 통과 · 탈락이 없다
const five = (h) => h.map((help) => ({ help, slips: 0 }));
if (R.PLAN.kids.demo !== 1 || R.PLAN.kids.together !== 2 || R.PLAN.kids.alone !== 3 || R.PLAN.kids.review !== 1 || R.BOSS_PLAN.kids.together !== 1 || R.BOSS_PLAN.kids.alone !== 6) bad('어린이 차림 문제 수(보기 1 · 같이 2 · 혼자 3 · 되살리기 1 / 고비 같이 1 · 혼자 6)');
if (R.PLAN.special.review !== 1 || R.PLAN.special.demo !== 1 || R.PLAN.special.together !== 2 || R.PLAN.special.alone !== 3) bad('특별한 수업 문제 수는 그대로여야 한다');
if (R.judge('kids', five([0, 0, 1])).passed !== true || R.judge('kids', five([0, 0, 0])).passed !== true || R.judge('kids', five([0, 1, 1])).passed !== false || R.judge('kids', five([0, 0, 0, 0, 0, 1])).passed !== true || R.judge('kids', five([0, 0, 0, 0, 1, 1])).passed !== false || R.judge('special', five([0, 1, 3])).passed !== null || R.judge('special', five([0, 1, 3])).alone !== 1) bad('통과 판정');
for (const [subj, lessons] of Object.entries(SETS)) for (const mode of ['kids', 'special']) { const e = R.checkNew(lessons, mode); e.forEach((m) => bad(`${subj} ${mode} · ${m}`)); console.log(`새로 나오는 것(${subj} · ${mode}):`, R.newThings(lessons, mode).map((x) => `${x.id} ${x.declared}`).join(' → '), e.length ? '✗' : '✓'); }
// 일부러 어긴 자료는 막아야 한다
{ const broken = JSON.parse(JSON.stringify(SETS.math)); broken[1].material = 'shell'; if (!R.checkNew(broken, 'kids').length) bad('둘이 새로 나오는 자료를 막지 못한다'); }
console.log(`규칙 검사 ${runs}회(차시 ${Object.values(SETS).flat().length} × 씨앗 ${N}, 차림 둘) · 실패 ${fails}`); process.exit(fails ? 1 : 0);
