#!/usr/bin/env node
'use strict';
/* 고침 한 줄을 단원별 목록(audit/worksheet/fixes/<단원>.json)에 보탠다 — 같은 자리·같은 from 이면 건너뜀
 * 쓰는 법(모듈): require('./fixes_add')([{set, seq, alt, path, from, to, why, src}]) */
const fs = require('fs'), path = require('path');
const L = require('./lib');
module.exports = function addFixes(rows) {
  const by = {};
  for (const r of rows) { const u = L.unitOf(r.set); (by[u.key] = by[u.key] || []).push(r); }
  for (const [k, rs] of Object.entries(by)) {
    const p = path.join(__dirname, 'fixes', k + '.json');
    const cur = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : [];
    for (const r of rs) if (!cur.some(c => c.set === r.set && c.seq === r.seq && (c.alt || 0) === (r.alt || 0) && c.path === r.path && c.from === r.from)) cur.push(r);
    fs.writeFileSync(p, JSON.stringify(cur, null, 1));
  }
  return Object.keys(by);
};
