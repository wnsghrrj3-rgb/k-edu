/* 차시 json 들 → 단원 묶음 js + 목록(index.js).  node build.js g1s2_math_u4 [켬|대기|끔] [--only u4_l03,…]
   src/<과목 묶음>/<차시>.json 가운데 "ready":true 인 것(차시 줄을 다 통과한 것)만 묶는다. 생성물은 손으로 고치지 않는다. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), L = require('./_lib');
const IDX = path.join(L.WALK, 'index.js');
function readIndex() { const g = {}; g.window = g; if (fs.existsSync(IDX)) vm.runInNewContext(fs.readFileSync(IDX, 'utf8'), g); return { on: g.KT2_WALK_INDEX || {}, ready: g.KT2_WALK_READY || {} }; }
const voiceLine = () => { const d = path.join(L.WALK, 'voice'), us = fs.existsSync(d) ? fs.readdirSync(d).filter(u => fs.existsSync(path.join(d, u, 'list.js'))).sort() : []; return us.length ? 'window.KT2_WALK_VOICE = ' + JSON.stringify(Object.fromEntries(us.map(u => [u, 1]))) + ';\n' : ''; }; // 목소리 파일이 있는 단원
function writeIndex(ix) {
  const sort = (o) => Object.fromEntries(Object.keys(o).filter(k => o[k].length).sort().map(k => [k, o[k]])), lines = (o) => '{\n' + Object.keys(sort(o)).map(k => ' ' + JSON.stringify(k) + ': ' + JSON.stringify(o[k])).join(',\n') + '\n}';
  fs.writeFileSync(IDX, '/* 걸음 대본이 있는 차시 목록 — build.js 가 만든다(손으로 고치지 않는다).\n   KT2_WALK_INDEX(켬): 학생 화면에서 걸음 층이 켜진다 · KT2_WALK_READY(대기): 주소에 walk=1 을 붙였을 때만 켜진다(미리 보기) */\nwindow.KT2_WALK_INDEX = ' + lines(ix.on) + ';\nwindow.KT2_WALK_READY = ' + lines(ix.ready) + ';\n' + voiceLine());
}
const bundle = (walks) => '/* 걸음 대본 묶음 — walk/tools/build.js 가 src/ 의 차시 json 으로 만든 것. 손으로 고치지 않는다. */\n(function(g){g.KT2_WALK=g.KT2_WALK||{};\n' + walks.map(w => 'g.KT2_WALK[' + JSON.stringify(w.lesson) + ']=' + JSON.stringify(w) + ';').join('\n') + '\n})(typeof window!=="undefined"?window:globalThis);\n';
function slim(w) { const o = JSON.parse(JSON.stringify(w)); delete o.ready; delete o.notes; Object.values(o.problems || {}).forEach(p => { if (p.srcIssue) p.srcIssue = 1; }); return o; } // 일하는 사람만 볼 글은 아이 화면에 싣지 않는다
function build(unit, where, only) {
  const m = unit.match(/^(.+)_u(\d+)$/), dir = path.join(L.WALK, 'src', m[1]); const fs0 = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.startsWith('u' + m[2] + '_l') && f.endsWith('.json')).sort() : [];
  const ws = fs0.map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))).filter(w => w.ready && (!only || only.indexOf(w.lesson.split(':')[1]) >= 0)); const out = path.join(L.WALK, unit + '.js'), keys = ws.map(w => w.lesson.split(':')[1]);
  if (ws.length) fs.writeFileSync(out, bundle(ws.map(slim))); const ix = readIndex(), was = ix.on[unit] ? '켬' : ix.ready[unit] ? '대기' : '켬'; delete ix.on[unit]; delete ix.ready[unit]; const w = where || was; if (w === '켬') ix.on[unit] = keys; else if (w === '대기') ix.ready[unit] = keys; writeIndex(ix);
  console.log(unit + ': 묶은 차시 ' + keys.length + ' / 대본 ' + fs0.length + ' → ' + w + ' · ' + keys.join(' ')); return keys;
}
module.exports = { build, bundle, slim, readIndex, writeIndex };
if (require.main === module) { const A = process.argv.slice(2), i = A.indexOf('--only'); build(A[0], ['켬', '대기', '끔'].find(x => A.includes(x)), i > 0 ? A[i + 1].split(',') : null); }
