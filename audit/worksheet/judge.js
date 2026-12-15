#!/usr/bin/env node
/* 판단 거리로 올리기 / 버리기 — node audit/worksheet/judge.js judge|reject "메모" 03.4 03.7 … */
const fs = require('fs'), path = require('path');
const [verdict, note, ...pick] = process.argv.slice(2); const out = [];
for (const p of pick) { const [j, n] = p.split('.'); const r = JSON.parse(fs.readFileSync(path.join(__dirname, 'out', 'sem', 'job_' + j.padStart(2, '0') + '.jsonl'), 'utf8').split(/\r?\n/).filter(Boolean)[+n]); out.push(JSON.stringify({ key: p, id: r.id, verdict, type: r.type, msg: r.msg, note })); }
fs.appendFileSync(path.join(__dirname, 'out', 'decisions.jsonl'), out.join('\n') + '\n'); console.log(verdict, out.length);
