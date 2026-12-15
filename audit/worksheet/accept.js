#!/usr/bin/env node
/* 도우미가 낸 고침 가운데 사람이 맞다고 본 것만 고침 목록에 넣기
 * node audit/worksheet/accept.js 03.0 03.5 …   (「job.줄」)
 * 기록: out/decisions.jsonl 에 {key, verdict:'fix'} */
const fs = require('fs'), path = require('path'), L = require('./lib'), add = require('./fixes_add');
const pick = process.argv.slice(2); const rows = [], dec = [];
const fixId = id => { id = id.replace(/^#/, ''); const m = id.match(/^([^#]+)#(\d+)(?:~alt(\d+))?/); let set = m[1]; if (!fs.existsSync(path.join(L.DATA, set + '.json')) && fs.existsSync(path.join(L.DATA, 'tb_' + set + '.json'))) set = 'tb_' + set; return { set, seq: +m[2], alt: m[3] ? +m[3] : 0 }; };
for (const p of pick) {
  const [j, n] = p.split('.'); const f = path.join(__dirname, 'out', 'sem', 'job_' + j.padStart(2, '0') + '.jsonl');
  const r = JSON.parse(fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(Boolean)[+n]);
  const k = fixId(r.id); const d = JSON.parse(fs.readFileSync(path.join(L.DATA, k.set + '.json'), 'utf8')); const q = d.questions.find(x => x.seq === k.seq);
  const own = k.alt ? q.variant_rule.alt[k.alt - 1] : q; const v = k.alt ? Object.assign({}, q, own) : q;
  const froms = String(r.fix.from).split(' / '), tos = String(r.fix.to).split(' / ');
  froms.forEach((fr, i) => {
    const hits = L.texts(v).filter(([pp, t]) => t.indexOf(fr) >= 0);
    if (!hits.length) { console.log('✗ 못 찾음', p, fr); return; }
    for (const [pp] of hits) {
      const top = pp.split(/[.[]/)[0]; const useAlt = k.alt && own[top] !== undefined ? k.alt : 0;
      rows.push({ set: k.set, seq: k.seq, alt: useAlt || undefined, path: pp, from: fr, to: tos[i] !== undefined ? tos[i] : tos[0], why: r.msg, src: '읽기 검토 ' + p });
    }
  });
  dec.push(JSON.stringify({ key: p, id: r.id, verdict: 'fix', type: r.type, msg: r.msg }));
}
add(rows); fs.appendFileSync(path.join(__dirname, 'out', 'decisions.jsonl'), dec.join('\n') + (dec.length ? '\n' : ''));
console.log('넣음', rows.length);
