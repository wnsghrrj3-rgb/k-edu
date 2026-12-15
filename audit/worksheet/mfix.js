#!/usr/bin/env node
/* 사람이 직접 확인한 고침 넣기 — node audit/worksheet/mfix.js '세트#번호[~alt]' 'path' 'from' 'to' '까닭'
 * path 를 비우면('') 그 문항(또는 alt) 글 가운데 from 이 든 칸을 모두 찾는다 */
const fs = require('fs'), path = require('path'), L = require('./lib'), add = require('./fixes_add');
const [id, p0, from, to, why] = process.argv.slice(2);
const m = id.match(/^([^#]+)#(\d+)(?:~(?:alt)?(\d+))?$/); let set = m[1];
if (!fs.existsSync(path.join(L.DATA, set + '.json')) && fs.existsSync(path.join(L.DATA, 'tb_' + set + '.json'))) set = 'tb_' + set;
const seq = +m[2], alt = m[3] ? +m[3] : 0;
const q = JSON.parse(fs.readFileSync(path.join(L.DATA, set + '.json'), 'utf8')).questions.find(x => x.seq === seq);
const own = alt ? q.variant_rule.alt[alt - 1] : q, v = alt ? Object.assign({}, q, own) : q;
const hits = p0 ? [[p0]] : L.texts(v).filter(([pp, t]) => t.indexOf(from) >= 0);
if (!hits.length) { console.log('✗ 못 찾음', id, from); process.exit(1); }
const rows = hits.map(([pp]) => { const top = pp.split(/[.[]/)[0]; const a = alt && own[top] !== undefined ? alt : 0; return { set, seq, alt: a || undefined, path: pp, from, to, why, src: '사람 확인' }; });
add(rows); fs.appendFileSync(path.join(__dirname, 'out', 'decisions.jsonl'), JSON.stringify({ key: 'm', id, verdict: 'fix', msg: why }) + '\n');
console.log('넣음', rows.length, rows.map(r => r.path).join(','));
