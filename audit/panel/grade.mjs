#!/usr/bin/env node
/* 케이검수단 · 채점 — 아이(kedu-child)가 답지 없이 푼 답을 세트의 정답과 맞대어 본다.
   어긋난 문항 = 「아이가 틀렸거나, 답지가 틀렸거나, 문제가 두 가지로 읽히는 것」. 어느 쪽인지는 교육자 회의가 가린다.
     node audit/panel/grade.mjs --child=보통 <세트…>   audit/out/panel/<세트>.답.보통.json 을 읽어 <세트>.채점.보통.json 을 쓴다
     (--child 를 빼면 <세트>.답.json → <세트>.채점.json)
   답 모양  { "answers": [ { "seq":1, "answer":"보기 글자 그대로 | 쓴 답 | O/X", "reason":"(ox) 고른 까닭 보기",
              "pairs":{"왼쪽":"오른쪽"}, "why":"아이가 그렇게 푼 까닭 한 줄", "read":"읽다가 걸린 낱말·문장(없으면 생략)", "sure":"확실|긴가민가|모름" } ] }
   빠른 아이는 문항에 "doubt":"답이 둘 같다 / 조건이 빠졌다" 를 적을 수 있다 — 채점표에 그대로 실린다. */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DATA = path.join(ROOT, 'kedu/worksheet/data'), OUT = path.join(ROOT, 'audit/out/panel');
const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, '').replace(/[−–—]/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/[.。]$/, '').toLowerCase();
const bare = (s) => norm(s).replace(/(개|명|마리|원|cm|m|kg|g|l|ml|도|°|살|장|권|번|칸|쪽|시간|분|초|배|묶음|자루|송이|대|켤레|조각)$/i, '');
const CH = ((process.argv.find((a) => a.startsWith('--child=')) || '').split('=')[1] || ''); const tag = CH ? '.' + CH : '';
for (const s of process.argv.slice(2).filter((a) => !a.startsWith('--'))) {
  const d = JSON.parse(fs.readFileSync(path.join(DATA, s + '.json'), 'utf8'));
  let A; try { A = JSON.parse(fs.readFileSync(path.join(OUT, s + '.답' + tag + '.json'), 'utf8')).answers; } catch (e) { console.log(s + ' — 답 파일이 없음'); continue; }
  const by = new Map(A.map((a) => [a.seq, a])); const rows = []; let ok = 0, off = 0, skip = 0;
  for (const q of d.questions) {
    const a = by.get(q.seq) || {}; const row = { seq: q.seq, kind: q.kind, difficulty: q.difficulty, stem: q.stem, child: a.answer, why: a.why, read: a.read, sure: a.sure, doubt: a.doubt };
    let key = null, same = null;
    if (q.options) { key = (q.options.find((x) => x.correct) || {}).t; const many = q.options.filter((x) => x.correct).length; if (many !== 1) row.note = '정답 표시가 ' + many + '개'; same = norm(a.answer) === norm(key); }
    else if (q.kind === 'ox') { key = q.answer; same = norm(a.answer) === norm(key); if (same && q.reason_options) { const rk = (q.reason_options.find((x) => x.correct) || {}).t; row.reasonKey = rk; row.childReason = a.reason; if (a.reason && norm(a.reason) !== norm(rk)) { same = false; row.note = '○× 는 같고 까닭이 다름'; } } }
    else if (q.pairs) { key = Object.fromEntries(q.pairs.map((p) => [p.l, p.r])); same = !!a.pairs && q.pairs.every((p) => norm(a.pairs[p.l]) === norm(p.r)); row.child = a.pairs; }
    else if (q.answer) { key = q.answer; const list = Array.isArray(q.answer) ? q.answer : [q.answer]; same = list.some((k) => norm(k) === norm(a.answer) || bare(k) === bare(a.answer)); }
    else { key = (q.answer_guide || {}).scoring_points || null; same = null; row.guide = (q.answer_guide || {}).answer; }   // 서술형 — 사람이(회의가) 본다
    row.key = key; row.same = same; row.explanation = q.explanation;
    if (same === null) skip++; else if (same) ok++; else off++;
    rows.push(row);
  }
  fs.writeFileSync(path.join(OUT, s + '.채점' + tag + '.json'), JSON.stringify({ set: s, child: CH || undefined, title: d.title, ok, off, essay: skip, rows }, null, 1));
  console.log(`${s}${CH ? ' (' + CH + ')' : ''} — 같음 ${ok} · 어긋남 ${off} · 서술형 ${skip}` + (off ? '  ← ' + rows.filter((r) => r.same === false).map((r) => r.seq + '번').join(', ') : ''));
}
