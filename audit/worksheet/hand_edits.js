#!/usr/bin/env node
'use strict';
/* 글자 바꾸기(apply_fixes)로 못 하는 숫자 고침 — 그림 수치. 여러 번 돌려도 같음.
 * node audit/worksheet/hand_edits.js [--dry] */
const fs = require('fs'), path = require('path'), L = require('./lib');
const DRY = process.argv.includes('--dry');
const EDITS = [
  /* 2학년 2학기 수학 4단원 생활 계획표: 문제·답·해설은 모두 독서 오후 7~10시, 잠 오후 10시~밤 12시인데 그림은 독서 8~10시, 잠 11~12시(빈칸 두 곳) */
  { files: /^tb_g2_2_math_u4_/, re: /("독서",\s*)20(,\s*22)/g, to: '$119$2', why: '생활 계획표 그림 독서 시작 20시 → 19시(문제·해설은 오후 7시)' },
  { files: /^tb_g2_2_math_u4_/, re: /("잠",\s*)23(,\s*24)/g, to: '$122$2', why: '생활 계획표 그림 잠 시작 23시 → 22시(문제·해설은 오후 10시, 잠 10시간)' },
  /* 1학년 1학기 수학 1단원 정리 A 7번: 그림 6개를 6개로 바르게 셌는데 「하나를 빠뜨렸다」가 정답 — 다른 세트처럼 그림을 7개로 */
  { files: /^g1_math_u1_review_a\.json$/, re: /("item": "🚌",\s*"n": )6/g, to: '$17', why: '1학년 1학기 수학 1단원 정리 A 7번 그림 6개 → 7개(하나를 빠뜨리고 센 문제)' },
];
let n = 0;
for (const f of fs.readdirSync(L.DATA).filter(f => f.endsWith('.json'))) {
  const es = EDITS.filter(e => e.files.test(f)); if (!es.length) continue;
  const p = path.join(L.DATA, f); let raw = fs.readFileSync(p, 'utf8'); const before = raw;
  for (const e of es) raw = raw.replace(e.re, (...a) => { n++; return e.to.replace(/\$(\d)/g, (_, i) => a[+i]); });
  if (raw !== before) { JSON.parse(raw); if (!DRY) fs.writeFileSync(p, raw); console.log('고침', f); }
}
console.log('바꾼 곳', n, DRY ? '(시험)' : '');
