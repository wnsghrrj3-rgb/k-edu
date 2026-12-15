'use strict';
/* 케이학습지 전수 점검 — 공용 읽기 도구 (2026-12-15)
 * 화면에 보이는 세트 = kind 가 lesson_basic · lesson_challenge · unit_review (응용 lesson_apply · unit_apply 은 숨김) */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const DATA = path.join(ROOT, 'kedu', 'worksheet', 'data');
const APPLY = new Set(['lesson_apply', 'unit_apply']);
const SUBJ = { kor: '국어', math: '수학', soc: '사회', sci: '과학', eng: '영어' };
function unitOf(name) { const m = name.match(/^(?:tb_)?g(\d)(?:_(\d))?_([a-z]+)_u(\d+)/); return m ? { g: +m[1], s: m[2] ? +m[2] : 1, subj: m[3], u: +m[4], key: `g${m[1]}_${m[2] || 1}_${m[3]}_u${m[4]}` } : null; }
function unitLabel(name) { const u = unitOf(name); return u ? `${u.g}학년 ${u.s}학기 ${SUBJ[u.subj] || u.subj} ${u.u}단원` : name; }
function setLabel(d) {   /* 사람이 읽는 세트 이름 — 코드 없이 */
  const u = unitOf(d.set); const k = { lesson_basic: '차시 학습지 ①', lesson_challenge: '차시 학습지 ②', unit_review: '단원 평가', lesson_apply: '응용 학습지', unit_apply: '단원 응용' }[d.kind] || d.kind;
  const lm = d.set.match(/_L(\d+)_/), rm = d.set.match(/_review_([a-z])$/);
  return `${unitLabel(d.set)} ${lm ? (+lm[1]) + '차시 ' : ''}${k}${rm ? ' ' + rm[1].toUpperCase() + '형' : ''}`;
}
function loadSets(opt) {
  opt = opt || {};
  const out = [];
  for (const f of fs.readdirSync(DATA).sort()) {
    if (f[0] === '_' || !f.endsWith('.json')) continue;
    const d = JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8'));
    d.__file = f;
    if (!opt.all && APPLY.has(d.kind)) continue;
    if (opt.only && f.indexOf(opt.only) !== 0 && f.indexOf('tb_' + opt.only) !== 0) continue;
    out.push(d);
  }
  return out;
}
/* 한 문항(원본 + alt 조각)을 「판」 여럿으로 펼친다 — alt 는 원본 칸을 덮어쓴 것 */
function views(q) {
  const v = [{ tag: '', q }];
  const alts = (q.variant_rule && q.variant_rule.alt) || [];
  alts.forEach((pc, i) => v.push({ tag: `alt${i + 1}`, q: Object.assign({}, q, pc, { variant_rule: undefined }) }));
  return v;
}
/* 문항 안 모든 글(경로, 글) */
function texts(q) {
  const out = [];
  const walk = (x, p) => {
    if (x == null) return;
    if (typeof x === 'string') { out.push([p, x]); return; }
    if (Array.isArray(x)) { x.forEach((y, i) => walk(y, p + '[' + i + ']')); return; }
    if (typeof x === 'object') for (const k of Object.keys(x)) { if (k === 'variant_rule' || k === 'mis' || k === 'mis_target' || k === 'concept' || k === 'kind' || k === 'type') continue; walk(x[k], p ? p + '.' + k : k); }
  };
  walk(q, '');
  return out;
}
module.exports = { ROOT, DATA, APPLY, SUBJ, unitOf, unitLabel, setLabel, loadSets, views, texts };
