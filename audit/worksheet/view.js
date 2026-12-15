#!/usr/bin/env node
/* 문항 보기: node audit/worksheet/view.js 세트#번호[~altN] ... */
const fs = require('fs'), path = require('path'), L = require('./lib');
for (const id of process.argv.slice(2)) {
  const m = id.replace(/^#/, '').match(/^([^#]+)#(\d+)(?:~alt(\d+))?$/); if (!m) { console.log('?', id); continue; }
  const d = JSON.parse(fs.readFileSync(path.join(L.DATA, m[1] + '.json'), 'utf8')); const q = d.questions.find(x => x.seq === +m[2]);
  const v = m[3] ? Object.assign({}, q, q.variant_rule.alt[m[3] - 1]) : q; const o = Object.assign({}, v); delete o.variant_rule;
  console.log('■ ' + id + (m[3] ? '' : (q.variant_rule && q.variant_rule.alt ? ` (alt ${q.variant_rule.alt.length})` : '')) + '\n' + JSON.stringify(o));
}
