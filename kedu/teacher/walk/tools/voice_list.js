/* 목소리 준비 — 소리를 만들지는 않는다. 통과한 대본의 문장을 모아 「만들 목록」을 내고, 파일이 놓이면 화면이 쓸 목록을 만든다.
   node voice_list.js <단원> [내보낼.json]   그 단원(ready)의 문장마다 { file: 해시.mp3, show: 화면 글, read: 읽는 글, at: 처음 나온 곳 }
   node voice_list.js --scan                  walk/voice/<단원>/*.mp3 를 보고 list.js 와 index.js 를 다시 쓴다(파일이 없는 단원은 빠진다) */
'use strict';
const fs = require('fs'), path = require('path'), L = require('./_lib'), R = require('./_read'), B = require('./build');
const src = fs.readFileSync(path.join(L.WALK, '../stage2/stage2-walk.js'), 'utf8'), vhash = eval('(' + /const vhash = (\(t\) => \{[\s\S]*?\});\n/.exec(src)[1] + ')'); // 화면과 같은 해시를 쓰도록 엔진에서 그대로 가져온다
const solParts = eval('(' + /const solParts = (\(t\) => \{[^\n]*\});\n/.exec(src)[1] + ')');
const texts = (o, at, out, key) => { if (typeof o === 'string') { if (['say', 'q', 'pre', 'intro', 'solution', 'done', 'lead', 'right', 'help'].includes(key)) (key === 'solution' ? solParts(o) : [o]).forEach(t => { t = t.trim(); if (t && !out.has(t)) out.set(t, at); }); } else if (Array.isArray(o)) o.forEach(x => texts(x, at, out, key)); else if (o && typeof o === 'object') Object.keys(o).forEach(k => { if (!['advice', 'notes', 'srcIssue', 'when', 'choices', 'answer', 'check'].includes(k)) texts(o[k], at, out, k); }); };
if (process.argv[2] === '--scan') {
  const d = path.join(L.WALK, 'voice'); (fs.existsSync(d) ? fs.readdirSync(d) : []).forEach(u => { const fs0 = fs.readdirSync(path.join(d, u)).filter(f => /^[0-9a-f]{16}\.mp3$/.test(f)), f = path.join(d, u, 'list.js'); if (!fs0.length) { if (fs.existsSync(f)) fs.unlinkSync(f); return; } fs.writeFileSync(f, '/* 목소리 파일 목록 — voice_list.js --scan 이 만든다 */\nwindow.KT2_WALK_VO = { unit: ' + JSON.stringify(u) + ', has: ' + JSON.stringify(Object.fromEntries(fs0.map(x => [x.slice(0, 16), 1]))) + ' };\n'); console.log(u + ': 소리 ' + fs0.length); });
  B.writeIndex(B.readIndex());
} else {
  const unit = process.argv[2], m = /^(.+)_u(\d+)$/.exec(unit), dir = path.join(L.WALK, 'src', m[1]), out = new Map();
  fs.readdirSync(dir).filter(f => f.startsWith('u' + m[2] + '_')).sort().forEach(f => { const w = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); if (!w.ready) return; const l = f.replace('.json', ''); Object.keys(w.slides || {}).forEach(k => texts(w.slides[k], l + ' ' + k, out)); Object.keys(w.problems || {}).forEach(k => texts(w.problems[k], l + ' ' + k, out)); });
  const rows = [...out].map(([t, at]) => ({ file: vhash(t) + '.mp3', show: t, read: R.say(t).t, at })), dup = rows.length - new Set(rows.map(r => r.file)).size;
  if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify({ unit, n: rows.length, chars: rows.reduce((a, r) => a + r.read.length, 0), rows }, null, 1) + '\n'); console.log(unit + ': 문장 ' + rows.length + ' · 읽는 글자 ' + rows.reduce((a, r) => a + r.read.length, 0) + ' · 겹친 해시 ' + dup);
}
