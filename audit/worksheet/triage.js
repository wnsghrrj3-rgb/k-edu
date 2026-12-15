#!/usr/bin/env node
/* 도우미 결과(out/sem/job_NN.jsonl)를 한 줄씩 펼쳐 보이기 — 고칠 글이 실제 어디 있는지 찾아 붙임
 * node audit/worksheet/triage.js 03 [04 …] */
const fs = require('fs'), path = require('path'), L = require('./lib');
const rows = [];
const SKIP = process.argv.includes('--skip'); const N = require('./numjosa');
for (const j of process.argv.slice(2).filter(a => a !== '--skip')) {
  const f = path.join(__dirname, 'out', 'sem', 'job_' + String(j).padStart(2, '0') + '.jsonl');
  if (!fs.existsSync(f)) { console.log('없음', f); continue; }
  fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(Boolean).forEach((ln, i) => { try { const o = JSON.parse(ln); o.job = j; o.n = i; rows.push(o); } catch (e) { console.log('JSON 아님', j, ln.slice(0, 80)); } });
}
const fixId = id => { id = id.replace(/^#/, ''); const m = id.match(/^([^#]+)#(\d+)(?:~alt(\d+))?/); if (!m) return null; let set = m[1]; if (!fs.existsSync(path.join(L.DATA, set + '.json')) && fs.existsSync(path.join(L.DATA, 'tb_' + set + '.json'))) set = 'tb_' + set; return { set, seq: +m[2], alt: m[3] ? +m[3] : 0 }; };
for (const r of rows) {
  if (SKIP && r.fix && r.fix.from && (N.check(String(r.fix.from)).length || /(예린|도윤|하람|하린|나윤|민준|서준)는|합는|관는|물는|밤는|공책는|간식는|수을|열매은/.test(r.fix.from))) continue;
  const k = fixId(r.id || ''); let where = '';
  if (k && fs.existsSync(path.join(L.DATA, k.set + '.json'))) {
    const d = JSON.parse(fs.readFileSync(path.join(L.DATA, k.set + '.json'), 'utf8')); const q = d.questions.find(x => x.seq === k.seq);
    if (q && r.fix && r.fix.from) {
      const v = k.alt ? Object.assign({}, q, (q.variant_rule.alt || [])[k.alt - 1]) : q;
      const froms = String(r.fix.from).split(' / ');
      where = froms.map(fr => { const hit = L.texts(v).filter(([p, t]) => t.indexOf(fr) >= 0).map(x => x[0]); return hit.length ? hit.join(',') : '✗없음'; }).join(' | ');
    } else if (!q) where = '✗문항없음';
    r.key = k;
  } else where = '✗세트없음';
  console.log(`[${r.job}.${r.n}] ${r.sure === 'high' ? 'H' : 'm'} ${r.type} ${r.key ? r.key.set + '#' + r.key.seq + (r.key.alt ? '~' + r.key.alt : '') : r.id} @${where}\n   ${r.msg}${r.fix ? `\n   ${JSON.stringify(r.fix.from || '')} → ${JSON.stringify(r.fix.to || '')}` : ''}`);
}
