// 낱말 나선 — 작은 나선(상자 넷) 검사: node --no-warnings scripts/check_kids_words.mjs. 날짜를 넘기며 서른 날(83번 7절), 보름 상자까지 보려고 예순 날
import { live, badRound, D } from './kids_course/child.mjs';
const bad = [], no = (s) => bad.push(s), seen = {}, WANT = { 2: 1, 3: 3, 4: 7, 5: 15 }; let rounds = 0;
live(60, { han: (n) => (n < 15 ? 1 : 3), onDay({ P, plays, w, n, before }) {
  if (n === 1 && P.again.length) no('첫날에 다시 만나기가 있다'); if (P.again.length > 2) no(n + '일째 다시 만나기 ' + P.again.length);
  const F = plays.filter((x) => x.kind === 'fresh').map((x) => x.way); if (new Set(F).size !== F.length) no(`${n}일째 새 낱말 판의 방식이 겹친다 ${F}`); const A = plays.filter((x) => x.kind === 'again').map((x) => x.way); if (new Set(A).size !== A.length) no(`${n}일째 다시 만나기의 방식이 겹친다 ${A}`);
  for (const p of plays) { rounds += p.R.length; p.R.forEach((r) => badRound(r).forEach((e) => no(`${n}일째 ${D.W[p.id].ko} ${p.way}: ${e}`))); if (p.kind === 'again' && before[p.id] && before[p.id].way === p.way) no(`${n}일째 ${D.W[p.id].ko} 지난번과 같은 방식 ${p.way}`); }
  for (const id in w.m) { const a = before[id], b = w.m[id]; if (!a) seen[id] = [n]; else if (b.b > a.b) { if (n < a.due) no(`${D.W[id].ko} 때가 되기 전에 상자가 올랐다`); (seen[id] = seen[id] || []).push(n); } }
} });
// 다시 만난 틈: 꼭 정한 날보다 먼저 오지 않고, 많은 낱말이 정한 날에 온다(하루 둘이라 밀리면 오래 기다린 것부터)
const gap = {}; for (const id in seen) seen[id].slice(1).forEach((n, i) => { const g = n - seen[id][i], w = WANT[i + 2]; if (g < w) no(`${D.W[id].ko} ${i + 1}번째 다시 만남이 ${g}일 만에`); (gap[w] = gap[w] || []).push(g); });
for (const w of [1, 3, 7, 15]) { const l = (gap[w] || []).sort((a, b) => a - b); if (!l.length) no(w + '일 뒤에 다시 나온 낱말이 없다'); else console.log(`${w}일 뒤 차례: ${l.length}번 · 꼭 그날 ${l.filter((x) => x === w).length} · 가운데 값 ${l[l.length >> 1]}일 · 가장 늦은 것 ${l.at(-1)}일`); }
console.log('첫 낱말 「' + D.W['food.1.1'].ko + '」이 나온 날', seen['food.1.1'].join(' → '), '· 예순 날의 판', rounds); if (bad.length) { console.log('막힘', bad.length); console.log([...new Set(bad)].slice(0, 40).join('\n')); process.exit(1); } console.log('통과');
