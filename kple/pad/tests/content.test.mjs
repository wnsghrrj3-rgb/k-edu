/* 문제 모양 시험 — 네 학기 모두 { q, ans, opts[3] } 가 맞는가 · 한 판에 같은 식이 두 번 안 나오는가 · 답이 정말 맞는가.   node kple/pad/tests/content.test.mjs */
import { makeDeck, TERMS, shapeError, solved, termsOf } from '../core/content.js'; import { rng } from '../core/auto.js';
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('✗ ' + m); } };
const calc = q => { const m = /^(\d+) ([+−]) (\d+)$/.exec(q), b = /^(\d+) \+ □ = (\d+)$/.exec(q), x = /^(\d+) × (\d+)$/.exec(q); if (m) return m[2] === '+' ? +m[1] + +m[3] : +m[1] - +m[3]; if (b) return +b[2] - +b[1]; if (x) return +x[1] * +x[2]; return null; };
for (const t of TERMS) { const d = makeDeck(t.id, rng(7)); const seen = new Set(); let known = 0;
  for (let i = 0; i < 40; i++) { const x = d.next(), e = shapeError(x); ok(!e, `${t.label} ${JSON.stringify(x)} — ${e}`); if (i < 18) { ok(!seen.has(x.q), `${t.label} 같은 식이 두 번: ${x.q}`); seen.add(x.q); } const c = calc(x.q); if (c != null) { known++; ok(c === x.ans, `${t.label} 답이 틀림: ${x.q} → ${x.ans}`); } }
  ok(known >= 30, `${t.label} 식 꼴을 못 읽음(${known}/40) — 맛보기 팩의 식 모양이 바뀌었나`); console.log(`${t.label}: 40문제 · 읽은 식 ${known}`); }
ok(solved('7 + 5', 12) === '7 + 5 = 12' && solved('3 + □ = 10', 7) === '3 + 7 = 10', '식과 답 한 줄'); ok(termsOf('?l=1-1&r=2-2').join() === '1-1,2-2' && termsOf('?l=zz').join() === '1-2,1-2', '주소의 학기');
console.log(bad ? `실패 ${bad}/${n}` : `통과 ${n}/${n}`); process.exit(bad ? 1 : 0);
