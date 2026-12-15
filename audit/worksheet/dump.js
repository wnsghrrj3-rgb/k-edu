#!/usr/bin/env node
'use strict';
/* 사람(또는 검토 도우미)이 읽는 문항 묶음 — 단원 하나 = 파일 하나
 * node audit/worksheet/dump.js [접두] → audit/worksheet/out/dump/<단원>.txt
 * 문항 id = 세트이름#번호(~altN) */
const fs = require('fs'), path = require('path');
const L = require('./lib');
const ONLY = process.argv[2] || '';
const OUT = path.join(__dirname, 'out', 'dump');
fs.mkdirSync(OUT, { recursive: true });
const C = '①②③④⑤⑥⑦⑧';
const T = x => typeof x === 'object' ? JSON.stringify(x) : String(x);
function assetText(a) {
  if (!a || typeof a !== 'object') return '';
  const bits = [];
  if (a.title) bits.push(a.title);
  if (Array.isArray(a.lines)) bits.push(a.lines.join(' / '));
  if (a.text) bits.push(a.text);
  if (Array.isArray(a.turns)) bits.push(a.turns.map(t => (t.who ? t.who + ': ' : '') + t.text).join(' / '));
  if (!bits.length) { const s = JSON.stringify(a); bits.push('[' + a.type + '] ' + (s.length > 260 ? s.slice(0, 260) + '…' : s)); }
  const s = bits.join(' | ');
  return s.length > 700 ? s.slice(0, 700) + '…' : s;
}
function one(id, q) {
  const o = [`#${id} (${q.kind})`, `Q: ${String(q.stem).replace(/\n/g, ' ⏎ ')}`];
  const at = assetText(q.asset); if (at) o.push(`그림/글: ${at}`);
  if (q.options) o.push('보기: ' + q.options.map((x, i) => `${C[i]} ${T(x.t)}${x.correct ? ' ✓' : ''}`).join('  '));
  if (q.answer !== undefined && q.kind !== 'mc') o.push('답: ' + T(q.answer));
  if (q.reason_options) o.push('까닭: ' + q.reason_options.map((x, i) => `${C[i]} ${T(x.t)}${x.correct ? ' ✓' : ''}`).join('  '));
  if (q.pairs) o.push('짝: ' + q.pairs.map(p => `${T(p.l)} — ${T(p.r)}`).join(' ; '));
  if (q.answer_guide) o.push('채점: ' + (typeof q.answer_guide === 'string' ? q.answer_guide : T(q.answer_guide.answer) + ' [' + (q.answer_guide.scoring_points || []).join(' · ') + ']'));
  o.push('해설: ' + (q.explanation || []).join(' / '));
  return o.join('\n');
}
const groups = {};
for (const d of L.loadSets({ only: ONLY })) {
  const u = L.unitOf(d.set); if (!u) continue;
  (groups[u.key] = groups[u.key] || []).push(d);
}
const sizes = [];
for (const [k, sets] of Object.entries(groups)) {
  const parts = [`### ${L.unitLabel(sets[0].set)} — ${sets[0].unitName || ''}`];
  for (const d of sets) {
    parts.push(`\n## ${d.set} · ${L.setLabel(d)} · ${d.title || ''}`);
    for (const q of d.questions) {
      parts.push(one(`${d.set}#${q.seq}`, q));
      ((q.variant_rule && q.variant_rule.alt) || []).forEach((pc, i) => parts.push(one(`${d.set}#${q.seq}~alt${i + 1}`, Object.assign({}, q, pc))));
    }
  }
  const s = parts.join('\n');
  fs.writeFileSync(path.join(OUT, k + '.txt'), s);
  sizes.push([k, s.length]);
}
console.log(sizes.length + ' 단원 · 글자 ' + sizes.reduce((a, b) => a + b[1], 0));
fs.writeFileSync(path.join(OUT, '_sizes.json'), JSON.stringify(sizes));
