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
const posCount = {}, tgt = {}, spotCount = {};
for (const [subj, lessons] of Object.entries(SETS)) for (const lesson of lessons) {
  if (FIRST.includes(lesson.id)) continue;
  for (let seed = 1; seed <= N; seed++) for (const mode of ['kids', 'special']) {
    const b = R.build(lesson, lessons, mode, seed, seed % 3);
    const plan = lesson.mix ? R.BOSS_PLAN[mode] : R.PLAN[mode];
    for (const ph of b.phases) {
      if (ph.problems.some((p, i) => p.watch && (mode !== 'kids' || !ph.problems[i + 1] || ph.problems[i + 1].action !== p.action))) bad(`${lesson.id} ${mode} ${ph.name}: 짧은 보기가 제자리에 없다`);      // 짧은 보기(watch): 어린이 차림만 · 같은 조작의 문제 바로 앞
      const want = (mode === 'kids' && lesson.plan && lesson.plan[ph.name] != null ? lesson.plan[ph.name] : plan[ph.name]) || 0; if (ph.name !== 'review' && ph.problems.filter((p) => !p.watch).length !== want) bad(`${lesson.id} ${mode} ${ph.name}: 문제 수 ${ph.problems.length} ≠ ${want}`);
      for (const p of ph.problems) {
        count[p.action] = (count[p.action] || 0) + 1;
        const src = lessons.find((l) => l.id === (p.from || p.lesson)) || lesson;
        if (src.range && p.n != null) { const [lo, hi] = src.range; if (!(p.n >= lo && p.n <= hi)) bad(`${lesson.id} ${mode}: 범위 밖 ${p.action} ${p.n}`); }
        if (['tap_count', 'drag_count', 'put_n', 'pick_numeral'].includes(p.action) && !p.material) bad(`${lesson.id} ${mode}: 재료가 없다`);
        if (p.layout === 'scatter') { if (!p.spots || p.spots.length !== (p.action === 'put_n' ? p.pool : p.n)) bad(`${lesson.id}: 흩어진 자리 수`); const ok = p.spots.every(([x, y], i) => x > 0 && x < 1 && y > 0 && y < 1 && p.spots.every(([x2, y2], j) => j === i || Math.hypot(x - x2, y - y2) > 0.12)); if (!ok) bad(`${lesson.id}: 흩어진 자리가 겹치거나 밖이다 ${JSON.stringify(p.spots)}`); }
        if (p.choices) {
          const key = p.action === 'pick_numeral' ? p.n : p.target;
          if (!p.choices.map(String).includes(String(key))) bad(`${lesson.id} ${mode}: 답이 고를 것 안에 없다 ${JSON.stringify(p)}`);
          if (new Set(p.choices.map(String)).size !== p.choices.length) bad(`${lesson.id}: 고를 것이 겹친다 ${p.choices}`);
          if (p.action === 'pick_numeral') { const others = p.choices.filter((v) => v !== p.n); if (!others.some((v) => Math.abs(v - p.n) === 1)) bad(`${lesson.id}: 1 차이 나는 수가 없다 ${p.choices}/${p.n}`); if (p.choices.some((v) => v < 1)) bad(`${lesson.id}: 0 이 나온다(M19 전)`); }
          if (ph.name === 'alone' && mode === 'kids') { const k = `${lesson.id}:${p.action}:${p.choices.length}`; posCount[k] = posCount[k] || Array(p.choices.length).fill(0); posCount[k][p.choices.map(String).indexOf(String(key))]++; }
        }
        if (p.action === 'listen_pick' || p.action === 'en_pick') {      // 듣고 고르기(영어 그림 고르기도): 답 글자는 그 차시의 것 · 고를 것은 여섯 안 · 수(혼자 하기 넷째부터 셋, K06 은 늘 셋) · 헷갈리는 짝이 곁에
          const L = src.targets || src.letters, pool = src.pool || L;
          if (!L.includes(p.target)) bad(`${lesson.id}: 답 글자가 차시 밖 ${p.target}`);
          if (p.choices.some((c) => !pool.includes(c))) bad(`${lesson.id}: 고를 것이 여섯 밖 ${p.choices}`);
          const k = ph.problems.indexOf(p), want = src.choices_all || (ph.name === 'alone' && k >= (mode === 'kids' ? 2 : 3) ? 3 : 2);      // 어린이 차림: 혼자 하기 셋째 문제부터 셋 if (!lesson.mix && p.choices.length !== want) bad(`${lesson.id} ${ph.name} ${k}: 고를 것 ${p.choices.length} ≠ ${want}`);
          const near = (R.CONFUSE[p.target] || []).filter((x) => pool.includes(x)); if (near.length && !p.choices.some((c) => near.includes(c))) bad(`${lesson.id}: 헷갈리는 짝이 없다 ${p.choices}/${p.target}`);
          if (!p.sounds || !p.sounds[p.target] || p.choices.some((c) => !p.sounds[c])) bad(`${lesson.id}: 카드의 제 소리가 없다`);
          if (ph.name === 'alone' && !lesson.mix) { const tk = lesson.id + ':' + mode; tgt[tk] = tgt[tk] || {}; tgt[tk][p.target] = (tgt[tk][p.target] || 0) + 1; }
        }
        if (p.action === 'listen_pick' && src.words && (p.show !== 'picture' || !p.word || !p.art || src.words.find((w) => w.first === p.target).text !== p.word)) bad(`${lesson.id}: 그림 낱말이 답과 맞지 않다 ${JSON.stringify(p)}`);
        if (p.action === 'find_hidden') {      // 숨은 것 찾기: 넷 · 겹치지 않는 자리 넷(여섯 가운데) · 헷갈리는 짝 · 빛깔 넷
          if (p.choices.length !== 4 || !p.spots || new Set(p.spots).size !== 4 || p.spots.some((x) => x < 0 || x > 5) || new Set(p.tones).size !== 4) bad(`${lesson.id}: 숨은 모양 자리 ${JSON.stringify(p)}`);
          const near = (R.CONFUSE[p.target] || []); if (!p.choices.some((c) => near.includes(c))) bad(`${lesson.id}: 숨은 것에 헷갈리는 짝이 없다`);
          if (ph.name === 'alone' && mode === 'kids' && !lesson.mix) { const sp = p.spots[p.choices.indexOf(p.target)]; spotCount[sp] = (spotCount[sp] || 0) + 1; }
        }
        if ((p.action === 'en_tap' || p.action === 'en_do') && p.mode !== 'meet') {      // 영어 듣고 누르기 · 듣고 하기: 들린 낱말은 그 차시의 것 · 누를 것은 그 차시의 낱말 모두 · 소리는 영어
          if (!src.targets.includes(p.target) || JSON.stringify(p.words) !== JSON.stringify(src.targets) || !p.sound || p.sound.en !== p.target) bad(`${lesson.id}: 영어 누르기 낱말 ${JSON.stringify(p)}`);
          if (p.action === 'en_do' && (p.art || p.word || p.show || p.choices)) bad(`${lesson.id}: 귀로만 판에 그림 · 글자가 있다 ${JSON.stringify(p)}`);
          if (ph.name === 'alone' && !lesson.mix) { const tk = lesson.id + ':' + mode; tgt[tk] = tgt[tk] || {}; tgt[tk][p.target] = (tgt[tk][p.target] || 0) + 1; }
        }
        if (p.action === 'en_contrast') {      // 영어 가려듣기: 짝 하나(go·stop / up·down) · 단추 둘의 빛깔이 다르다 · 그림 없음
          if (p.choices.length !== 2 || !src.pairs.some((q) => q.includes(p.choices[0]) && q.includes(p.choices[1])) || !p.tones || p.tones.length !== 2 || p.tones[0] === p.tones[1] || p.art || p.word) bad(`${lesson.id}: 가려듣기 단추 ${JSON.stringify(p)}`);
          if (ph.name === 'alone' && !lesson.mix) { const tk = lesson.id + ':' + mode; tgt[tk] = tgt[tk] || {}; tgt[tk][p.target] = (tgt[tk][p.target] || 0) + 1; }
        }
        if (p.action === 'en_pick' && (p.show !== 'picture' || !p.en || p.art !== p.target || !THINGS[p.target] || p.choices.some((c) => !THINGS[c]))) bad(`${lesson.id}: 영어 그림 카드 ${JSON.stringify(p)}`);
        if (p.action === 'say_after' && (!p.target || !p.sound)) bad(`${lesson.id}: 따라 말하기 글자 · 소리`);
        if (p.mode === 'meet' && (mode !== 'kids' || !p.letters || p.letters.some((c) => !p.sounds[c]) || p.taps !== 3)) bad(`${lesson.id}: 만나는 걸음`);
        if (p.action === 'put_n' && !(p.pool >= p.n + 2 && p.pool <= Math.max(9, p.n + 2))) bad(`${lesson.id}: 담을 것의 수 ${p.pool}/${p.n}`);
      }
      if (ph.name === 'alone' && !lesson.mix && ph.problems.every((p) => ['listen_pick', 'en_pick', 'en_tap', 'en_do', 'en_contrast'].includes(p.action))) { const c = {}; ph.problems.forEach((p) => (c[p.target] = (c[p.target] || 0) + 1)); const L = lesson.targets || lesson.letters, v = L.map((x) => c[x] || 0); if (Math.max(...v) - Math.min(...v) > 1) bad(`${lesson.id} ${mode}: 한 판 안에서 답 글자가 몰린다 ${JSON.stringify(c)}`); }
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
// 답 글자가 고르게(차시 안의 글자마다 평균의 ±20%)
for (const [k, o] of Object.entries(tgt)) { const v = Object.values(o), m = v.reduce((a, b) => a + b, 0) / v.length; if (v.some((x) => Math.abs(x - m) > m * 0.2)) bad(`답 글자가 치우친다 ${k} ${JSON.stringify(o)}`); }
// 만나는 걸음: K01~K03 의 보기 · 같이 하기 첫 문제(어린이 차림만)
for (const id of ['K01', 'K02', 'K03', 'E021', 'E022']) {      // 영어의 듣고 누르기(수레 · 풍선)는 E021 · E022 로 옮겨 두었다. 새 E001 · E002 는 en_meet(문제마다 만나기)
 const l = [...SETS.korean, ...SETS.english].find((x) => x.id === id); if (!l) continue; for (const mode of ['kids', 'special']) { const b = R.build(l, l.subject === 'english' ? SETS.english : SETS.korean, mode, 7); for (const ph of b.phases) { const m = ph.problems[0] && ph.problems[0].mode === 'meet'; if ((ph.name === 'demo' || ph.name === 'together') && ph.problems.length && m !== (mode === 'kids')) bad(`${id} ${mode} ${ph.name}: 만나는 걸음 자리`); if ((ph.name === 'alone' || ph.name === 'review') && ph.problems.some((p) => p.mode === 'meet')) bad(`${id}: 혼자 하기에 만나는 걸음`); } } }
if (R.meetDone) { if (!R.meetDone({ letters: ['ㅏ', 'ㅓ'], taps: 3 }, { 'ㅏ': 3, 'ㅓ': 3 }) || R.meetDone({ letters: ['ㅏ', 'ㅓ'], taps: 3 }, { 'ㅏ': 5, 'ㅓ': 2 })) bad('만나는 걸음 판정'); }
// 따라 말하기는 판정에서 빠진다(늘 깨끗): 따라 말하기에서 도움을 받아도 통과는 듣고 고르기로
{ const al = [{ action: 'say_after', help: 3, slips: 2 }, { action: 'say_after', help: 3, slips: 2 }, { action: 'say_after', help: 3, slips: 2 }, { action: 'listen_pick', help: 0, slips: 0 }, { action: 'listen_pick', help: 0, slips: 0 }]; const j = R.judge('kids', al); if (!j.passed || j.of !== 2) bad('따라 말하기 판정 빠짐 ' + JSON.stringify(j)); }
{ const v = Object.values(spotCount), m = v.reduce((a, b) => a + b, 0) / (v.length || 1); if (v.length && (v.length !== 6 || v.some((x) => Math.abs(x - m) > m * 0.2))) bad('숨은 글자의 판 위 자리가 치우친다 ' + JSON.stringify(spotCount)); }
// 판정 함수
if (!R.dragCount(3, 3).done || R.dragCount(3, 2).done) bad('담으며 세기 판정');
if (!R.pickNumeral({ n: 3 }, 3).ok || R.pickNumeral({ n: 3 }, 4).ok) bad('숫자 고르기 판정');
{ const a = R.putN(4, 4), b = R.putN(4, 3), c = R.putN(4, 6); if (!a.ok || b.ok || !b.short || c.ok || !c.over) bad('수만큼 담기 판정'); }
if (R.listenPick) { if (!R.listenPick({ target: 'ㅏ' }, 'ㅏ').ok || R.listenPick({ target: 'ㅏ' }, 'ㅓ').ok) bad('듣고 고르기 판정'); }
if (!R.enDo({ target: 'go' }, 'go').ok || R.enDo({ target: 'go' }, 'stop').ok) bad('영어 듣고 하기 판정');
if (!R.enContrast({ target: 'up' }, 'up').ok || R.enContrast({ target: 'up' }, 'down').ok) bad('영어 가려듣기 판정');
if (R.findHidden) { const pr = { targets: ['a1', 'a2'] }; if (!R.findHidden(pr, 'a1', []).ok || R.findHidden(pr, 'x', []).ok || R.findHidden(pr, 'a1', ['a1']).again !== true) bad('숨은 것 찾기 판정'); }
// 판정이 없는 차시 · 고비 판의 통과(여덟 중 일곱)
if (R.judge('kids', [{ help: 2, slips: 1 }], { judged: false }).passed !== true) bad('판정이 없는 차시는 끝까지 하면 통과');
{ const eight = (h) => h.map((help) => ({ help, slips: 0 })); if (R.judge('kids', eight([0, 0, 0, 0, 0, 0, 0, 1])).passed !== true || R.judge('kids', eight([0, 0, 0, 0, 0, 0, 1, 1])).passed !== false) bad('고비 판: 여덟 중 일곱'); }
// ── 차시 자료 검사(60번 문서 7절)
const art = new Set([...Object.keys(THINGS), 'cart', 'boat', 'balloon', 'kite']);      // 영어 묶음 1의 놀이 기구(things.js 의 enUrl)
for (const [subj, lessons] of Object.entries(SETS)) {
  if (!lessons.length) continue;
  for (const mode of ['kids', 'special']) R.checkNew(lessons, mode).forEach((m) => bad(`① ${subj} ${mode} · ${m}`));
  lessons.forEach((l, i) => {
    // ④ 되살리기: 바로 앞 · 세 차시 앞(세 차시 앞이 없으면 첫 차시 — 60번 5절 E003 = E002 · E001)
    if (l.review_from && l.review_from.length && !l.mix && !l.merged) { const ids = lessons.filter((x) => !x.merged && !!x.parked === !!l.parked).map((x) => x.id), j = ids.indexOf(l.id), want = [ids[j - 1], ids[j - 3] || ids[0]].filter(Boolean); if (l.review_from.some((r) => !want.includes(r)) || l.review_from[0] !== ids[j - 1]) bad(`④ ${l.id}: review_from ${l.review_from} ≠ 바로 앞 · 세 차시 앞 ${want}`); }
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
{ const e1 = SETS.english.filter((l) => l.judged === false && !l.parked).map((l) => l.id); if (e1.join() !== 'E001,E002') bad('판정 없는 영어 차시 ' + e1); }
console.log('부품별 문제 수(삼천 판 × 두 차림):', JSON.stringify(count));
console.log(`둘째 묶음 부품 검사 · 차시 ${Object.values(SETS).flat().filter((l) => !FIRST.includes(l.id)).length} × 씨앗 ${N} × 차림 둘 · 실패 ${fails}`); process.exit(fails ? 1 : 0);
