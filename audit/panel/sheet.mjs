#!/usr/bin/env node
/* 케이검수단 · 문제지 — 학습지 세트에서 정답·풀이·오개념 표시를 떼어 「아이가 받는 그대로」의 문제지를 만든다.
   푸는 쪽(kedu-child)이 답지를 못 보게 하려는 장치다. 보기 차례도 섞는다(자료에서는 정답이 앞에 오는 일이 많다).
     node audit/panel/sheet.mjs g5_1_math_u2_L03_challenge [세트…]     세트 이름(접두만 줘도 됨)
     node audit/panel/sheet.mjs --pick=6 g5_1_math                     접두에 맞는 세트 가운데 6개를 고르게 뽑음
   결과  audit/out/panel/<세트>.문제지.json  →  아이가 푼 답은 <세트>.답.json  →  node audit/panel/grade.mjs <세트> */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DATA = path.join(ROOT, 'kedu/worksheet/data'), OUT = path.join(ROOT, 'audit/out/panel');
const args = process.argv.slice(2); const pickN = +((args.find((a) => a.startsWith('--pick=')) || '').split('=')[1] || 0);
const names = args.filter((a) => !a.startsWith('--'));
const all = fs.readdirSync(DATA).filter((f) => f.endsWith('.json') && !f.startsWith('_')).map((f) => f.slice(0, -5));
let sets = [...new Set(names.flatMap((n) => all.filter((s) => s === n || s.startsWith(n))))].sort();
if (pickN && sets.length > pickN) { const step = sets.length / pickN; sets = Array.from({ length: pickN }, (_, i) => sets[Math.floor(i * step + step / 2)]); }
if (!sets.length) { console.log('맞는 세트가 없음'); process.exit(1); }
const rnd = (seed) => () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;      // 세트마다 같은 차례로 섞임
const shuffle = (arr, r) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
fs.mkdirSync(OUT, { recursive: true });
for (const s of sets) {
  const d = JSON.parse(fs.readFileSync(path.join(DATA, s + '.json'), 'utf8')); const r = rnd([...s].reduce((a, c) => a + c.charCodeAt(0), 7));
  const qs = (d.questions || []).map((q) => {
    const o = { seq: q.seq, kind: q.kind, stem: q.stem };
    if (q.asset) o.asset = q.asset;                                   // 그림·지문 — 아이도 보는 것
    if (q.options) o.options = shuffle(q.options.map((x) => x.t), r);
    if (q.options_note) o.options_note = q.options_note;
    if (q.reason_options) o.reason_options = shuffle(q.reason_options.map((x) => x.t), r);
    if (q.pairs) { o.left = q.pairs.map((p) => p.l); o.right = shuffle(q.pairs.map((p) => p.r), r); }
    return o;
  });
  fs.writeFileSync(path.join(OUT, s + '.문제지.json'), JSON.stringify({ set: s, title: d.title, grade: d.grade, semester: d.semester, subject: d.subject, unitName: d.unitName, questions: qs }, null, 1));
  console.log('문제지 ' + s + ' — ' + qs.length + '문항');
}
