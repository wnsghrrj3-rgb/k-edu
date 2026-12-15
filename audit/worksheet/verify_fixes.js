#!/usr/bin/env node
/* 고침 목록이 실제 문항에 들어갔는지 확인 — 각 줄의 to 가 지금 그 칸에 있고, from 은 (to 안에 든 경우가 아니면) 남아 있지 않아야 함 */
const fs = require('fs'), path = require('path'), L = require('./lib');
let ok = 0, bad = 0;
const get = (o, p) => p.replace(/\[(\d+)\]/g, '.$1').split('.').reduce((a, k) => a == null ? a : a[k], o);
for (const f of fs.readdirSync(path.join(__dirname, 'fixes')).sort()) for (const r of JSON.parse(fs.readFileSync(path.join(__dirname, 'fixes', f), 'utf8'))) {
  const d = JSON.parse(fs.readFileSync(path.join(L.DATA, r.set + '.json'), 'utf8')); const q = d.questions.find(x => x.seq === r.seq);
  let t = r.alt ? (q.variant_rule.alt[r.alt - 1]) : q;
  if (r.path === 'correct') { const arr = t.options || q.options; if (arr.findIndex(o => o.correct) + 1 === r.to) ok++; else { bad++; console.log('✗', r.set, r.seq, r.alt || '', 'correct'); } continue; }
  const v = get(t, r.path);
  if (typeof v === 'string' && (r.to === '' || v.includes(r.to)) && (r.to.includes(r.from) || !v.includes(r.from))) ok++;
  else { bad++; console.log('✗', r.set + '#' + r.seq + (r.alt ? '~' + r.alt : ''), r.path, JSON.stringify(r.from), '→', JSON.stringify(r.to), '| 지금', JSON.stringify(v).slice(0, 80)); }
}
console.log('고침 줄', ok + bad, '· 들어감', ok, '· 안 들어감', bad);
process.exit(bad ? 1 : 0);
