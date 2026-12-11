// 둘째 묶음 부품 검사(화면 없이): node scripts/smoke_kids_actions.mjs
// 부품마다 삼천 판: ① 범위 ② 고르게 ③ 답이 고를 것 안에 있음 ④ 답의 자리가 치우치지 않음 + 판정 함수 · 고비 판 · 차시 자료 검사(60번 문서 7절의 일곱)
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const R = await import(pathToFileURL(path.join(root, 'kids/engine/rules.js')).href);
const load = (n) => JSON.parse(fs.readFileSync(path.join(root, 'kids/data', n + '.json'), 'utf8')).lessons;
const SETS = { math: load('math'), korean: load('korean'), english: load('english') };
const THINGS = (await import(pathToFileURL(path.join(root, 'kids/art/things.js')).href)).THINGS;
let fails = 0; const bad = (m) => { fails++; if (fails < 16) console.log('✗', m); }; const N = 3000; const count = {};
const FIRST = ['M01', 'M02', 'M03', 'K01', 'K02'];
const actionsOf = (l) => [].concat(l.action || []);
const posCount = {};
for (const [subj, lessons] of Object.entries(SETS)) for (const lesson of lessons) {
  if (FIRST.includes(lesson.id)) continue;
  for (let seed = 1; seed <= N; seed++) for (const mode of ['kids', 'special']) {
    const b = R.build(lesson, lessons, mode, seed, seed % 3);
    const plan = lesson.mix ? R.BOSS_PLAN[mode] : R.PLAN[mode];
    for (const ph of b.phases) {
      const want = plan[ph.name] || 0; if (ph.name !== 'review' && ph.problems.length !== want) bad(`${lesson.id} ${mode} ${ph.name}: 문제 수 ${ph.problems.length} ≠ ${want}`);
      for (const p of ph.problems) {
        count[p.action] = (count[p.action] || 0) + 1;
        const src = lessons.find((l) => l.id === (p.from || p.lesson)) || lesson;
        if (src.range && p.n != null) { const [lo, hi] = src.range; if (!(p.n >= lo && p.n <= hi)) bad(`${lesson.id} ${mode}: 범위 밖 ${p.action} ${p.n}`); }
        if (['tap_count', 'drag_count', 'put_n', 'pick_numeral'].includes(p.action) && !p.material) bad(`${lesson.id} ${mode}: 재료가 없다`);
        if (p.layout === 'scatter') { if (!p.spots || p.spots.length !== p.n) bad(`${lesson.id}: 흩어진 자리 수`); const ok = p.spots.every(([x, y], i) => x > 0 && x < 1 && y > 0 && y < 1 && p.spots.every(([x2, y2], j) => j === i || Math.hypot(x - x2, y - y2) > 0.12)); if (!ok) bad(`${lesson.id}: 흩어진 자리가 겹치거나 밖이다 ${JSON.stringify(p.spots)}`); }
        if (p.choices) {
          const key = p.action === 'pick_numeral' ? p.n : p.target;
          if (!p.choices.map(String).includes(String(key))) bad(`${lesson.id} ${mode}: 답이 고를 것 안에 없다 ${JSON.stringify(p)}`);
          if (new Set(p.choices.map(String)).size !== p.choices.length) bad(`${lesson.id}: 고를 것이 겹친다 ${p.choices}`);
          if (p.action === 'pick_numeral') { const others = p.choices.filter((v) => v !== p.n); if (!others.some((v) => Math.abs(v - p.n) === 1)) bad(`${lesson.id}: 1 차이 나는 수가 없다 ${p.choices}/${p.n}`); if (p.choices.some((v) => v < 1)) bad(`${lesson.id}: 0 이 나온다(M19 전)`); }
          if (ph.name === 'alone' && mode === 'kids') { const k = `${lesson.id}:${p.action}:${p.choices.length}`; posCount[k] = posCount[k] || Array(p.choices.length).fill(0); posCount[k][p.choices.map(String).indexOf(String(key))]++; }
        }
        if (p.action === 'put_n' && !(p.pool >= p.n + 2 && p.pool <= Math.max(9, p.n + 2))) bad(`${lesson.id}: 담을 것의 수 ${p.pool}/${p.n}`);
      }
      // 고르게: 혼자 하기의 수가 한쪽으로 몰리지 않는다(눌러 · 담으며 · 고르기 · 담기)
      if (ph.name === 'alone' && !lesson.mix && lesson.range) { const ns = ph.problems.map((p) => p.n); if (ns.some((v, i) => i && v === ns[i - 1])) bad(`${lesson.id} ${mode}: 연달아 같은 수 ${ns}`); if (!ns.includes(lesson.range[1])) bad(`${lesson.id}: 가장 큰 수가 없다 ${ns}`); }
    }
    if (lesson.mix && mode === 'kids') { const froms = b.phases.flatMap((ph) => ph.problems.map((p) => p.from)); const c = {}; froms.forEach((f) => (c[f] = (c[f] || 0) + 1)); const v = Object.values(c); if (Object.keys(c).length !== lesson.mix.length || Math.max(...v) - Math.min(...v) > 1) bad(`${lesson.id}: 고비 판이 고르지 않다 ${JSON.stringify(c)}`); }
  }
  // 같은 씨앗이면 같은 문제
  const a = JSON.stringify(R.build(lesson, lessons, 'kids', 42)), c = JSON.stringify(R.build(lesson, lessons, 'kids', 42)); if (a !== c) bad(`${lesson.id}: 같은 씨앗에 다른 문제`);
}
// 답의 자리가 치우치지 않는다: 자리마다 몫이 고르게(어느 자리도 평균의 ±20% 밖으로 나가지 않는다)
for (const [k, arr] of Object.entries(posCount)) { const tot = arr.reduce((a, b) => a + b, 0), mean = tot / arr.length; if (arr.some((v) => Math.abs(v - mean) > mean * 0.2)) bad(`답의 자리가 치우친다 ${k} ${arr}`); }
// 판정 함수
if (!R.dragCount(3, 3).done || R.dragCount(3, 2).done) bad('담으며 세기 판정');
if (!R.pickNumeral({ n: 3 }, 3).ok || R.pickNumeral({ n: 3 }, 4).ok) bad('숫자 고르기 판정');
{ const a = R.putN(4, 4), b = R.putN(4, 3), c = R.putN(4, 6); if (!a.ok || b.ok || !b.short || c.ok || !c.over) bad('수만큼 담기 판정'); }
if (R.listenPick) { if (!R.listenPick({ target: 'ㅏ' }, 'ㅏ').ok || R.listenPick({ target: 'ㅏ' }, 'ㅓ').ok) bad('듣고 고르기 판정'); }
if (R.findHidden) { const pr = { targets: ['a1', 'a2'] }; if (!R.findHidden(pr, 'a1', []).ok || R.findHidden(pr, 'x', []).ok || R.findHidden(pr, 'a1', ['a1']).again !== true) bad('숨은 것 찾기 판정'); }
// 판정이 없는 차시 · 고비 판의 통과(여덟 중 일곱)
if (R.judge('kids', [{ help: 2, slips: 1 }], { judged: false }).passed !== true) bad('판정이 없는 차시는 끝까지 하면 통과');
{ const eight = (h) => h.map((help) => ({ help, slips: 0 })); if (R.judge('kids', eight([0, 0, 0, 0, 0, 0, 0, 1])).passed !== true || R.judge('kids', eight([0, 0, 0, 0, 0, 0, 1, 1])).passed !== false) bad('고비 판: 여덟 중 일곱'); }
// ── 차시 자료 검사(60번 문서 7절)
const art = new Set(Object.keys(THINGS));
for (const [subj, lessons] of Object.entries(SETS)) {
  if (!lessons.length) continue;
  for (const mode of ['kids', 'special']) R.checkNew(lessons, mode).forEach((m) => bad(`① ${subj} ${mode} · ${m}`));
  lessons.forEach((l, i) => {
    if (l.review_from && l.review_from.length && !l.mix) { const ids = lessons.map((x) => x.id), want = [ids[i - 1], ids[i - 3]].filter(Boolean); if (l.review_from.some((r) => !want.includes(r)) || l.review_from[0] !== ids[i - 1]) bad(`④ ${l.id}: review_from ${l.review_from} ≠ 바로 앞 · 세 차시 앞 ${want}`); }
    if (l.mix) { const stageIds = lessons.filter((x) => x.stage === l.stage).map((x) => x.id); if (l.mix.some((m) => !stageIds.includes(m))) bad(`④ ${l.id}: mix 가 단계 밖`); }
    for (const [k, v] of Object.entries(l.voice || {})) if (typeof v === 'string' && v.replace(/\s/g, '').length > 16) console.log(`  ⑤ 알림 ${l.id} voice.${k} 열여섯 자 넘음: ${v}`);
    for (const a of [l.material, l.side_material, l.icon && !String(l.icon).startsWith('letter:') ? l.icon : null, ...(l.cards || []).map((c) => c.art)].filter(Boolean)) if (!art.has(a)) bad(`⑥ ${l.id}: 그림 없음 ${a}`);
    if (!l.can_do || !l.home_try) bad(`⑦ ${l.id}: can_do · home_try 없음`);
  });
}
// 국어 ②: 그 차시까지 배운 조각 밖의 글자가 낱말에 있으면 막는다(whole: true 는 건너뜀)
{ const seen = new Set(); for (const l of SETS.korean) { (l.letters || []).forEach((c) => seen.add(c)); for (const w of (l.words || [])) { if (w.whole) continue; const jamo = [...w.text].flatMap((ch) => { const c = ch.charCodeAt(0) - 0xac00; if (c < 0 || c > 11171) return [ch]; const V = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'], L = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ']; const l0 = L[Math.floor(c / 588)], v0 = V[Math.floor((c % 588) / 28)]; return [l0 === 'ㅇ' ? null : l0, v0].filter(Boolean).concat(c % 28 ? ['받침'] : []); }); const out = jamo.filter((j) => !seen.has(j)); if (out.length && !w.first) bad(`② ${l.id}: 낱말 「${w.text}」에 배우지 않은 조각 ${out}`); } } }
// 영어 ③: 차시의 낱말이 그 차시까지의 묶음 낱말 안에 있다
{ const seen = new Set(); for (const l of SETS.english) { (l.words_new || []).forEach((w) => seen.add(w)); for (const w of (l.words || [])) if (!seen.has(w)) bad(`③ ${l.id}: 묶음 밖 낱말 ${w}`); } }
console.log('부품별 문제 수(삼천 판 × 두 차림):', JSON.stringify(count));
console.log(`둘째 묶음 부품 검사 · 차시 ${Object.values(SETS).flat().filter((l) => !FIRST.includes(l.id)).length} × 씨앗 ${N} × 차림 둘 · 실패 ${fails}`); process.exit(fails ? 1 : 0);
