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
// 작은 물음의 정답이 첫째 보기에 몰리지 않게 — 한 차시의 글 보기에서 첫째가 정답인 몫이 35~65% 를 벗어나면 자리를 고르게 바꾼다(같은 대본이면 언제나 같은 자리). 수 · 차례가 있는 보기는 그대로 둔다
const ORDERED = /^\s*[「(]?\s*\d|첫째|둘째|셋째|한 |두 |세 |네 |하나|둘|셋/;
function mixFirst(o) {
  const A = []; (function go(x) { if (!x || typeof x !== 'object') return; if (Array.isArray(x.choices) && x.answer !== undefined && x.choices.length > 1 && !x.choices.some(c => typeof c === 'number' || ORDERED.test(String(c)))) A.push(x); Object.keys(x).forEach(k => go(x[k])); })({ s: o.slides, p: o.problems });
  const at = (x) => x.choices.findIndex(c => String(c) === String(x.answer)), first = A.filter(x => at(x) === 0).length; if (A.length < 4 || (first >= A.length * 0.35 && first <= A.length * 0.65)) return;
  let bal = 0; A.forEach((x, i) => { let h = 7; for (const c of (o.lesson || '') + i + x.choices.join('|')) h = (h * 31 + c.codePointAt(0)) >>> 0; h ^= h >>> 15; const front = bal >= 2 ? false : bal <= -2 ? true : (h & 1) === 0; bal += front ? 1 : -1; const j = at(x), n = x.choices.length, k = front ? 0 : 1 + ((h >>> 3) % (n - 1)); if (j < 0 || j === k) return; const [v] = x.choices.splice(j, 1); x.choices.splice(k, 0, v); });
}
// 두 번째 걸음 — 앞 · 가운데 · 끝 가운데 한 자리에 정답이 60% 넘게 몰린 차시만, 절반 아래로 내려갈 때까지 정답을 가장 적은 자리로 옮긴다. 글 보기부터, 모자라면 숫자로 시작하는 보기도(「3 | 5 | 4」). 「첫째 · 둘」처럼 차례를 세는 말은 건드리지 않는다
const COUNTING = /첫째|둘째|셋째|한 |두 |세 |네 |하나|둘|셋/, DIGIT = /^\s*[「(]?\s*\d/;
const asks = (o) => { const A = []; (function go(x) { if (!x || typeof x !== 'object') return; if (Array.isArray(x.choices) && x.answer !== undefined && x.choices.length > 1) A.push(x); Object.keys(x).forEach(k => go(x[k])); })({ s: o.slides, p: o.problems }); return A; };
const spot = (x) => x.choices.findIndex(c => String(c) === String(x.answer));
function spread(o) { const n = [0, 0, 0]; asks(o).forEach(x => { const j = spot(x); if (j >= 0) n[Math.min(j, 2)]++; }); return n; } // 정답이 앞 · 가운데 · 끝에 몇 번씩
function mix(o) {
  mixFirst(o); const n = spread(o), all = n[0] + n[1] + n[2], top = n.indexOf(Math.max(...n)); if (all < 6 || n[top] <= all * 0.6) return;
  const hash = (x, i) => { let h = 7; for (const c of (o.lesson || '') + i + x.choices.join('|')) h = (h * 31 + c.codePointAt(0)) >>> 0; return h ^ h >>> 15; }, dig = (x) => x.choices.every(c => DIGIT.test(String(c)));
  asks(o).map((x, i) => ({ x, h: hash(x, i) >>> 0, d: dig(x) ? 1 : 0 })).filter(e => Math.min(spot(e.x), 2) === top && e.x.choices.length > 2 && (e.d || !e.x.choices.some(c => COUNTING.test(String(c)) || DIGIT.test(String(c))))).sort((a, b) => a.d - b.d || a.h - b.h).forEach(({ x }) => {
    if (n[top] <= all * 0.5) return; const to = [0, 1, 2].filter(k => k !== top).sort((a, b) => n[a] - n[b])[0], [v] = x.choices.splice(spot(x), 1); x.choices.splice(to === 2 ? x.choices.length : to, 0, v); n[top]--; n[to]++; });
}
function slim(w) { const o = JSON.parse(JSON.stringify(w)); delete o.ready; delete o.notes; Object.values(o.problems || {}).forEach(p => { if (p.srcIssue) p.srcIssue = 1; }); mix(o); return o; } // 일하는 사람만 볼 글은 아이 화면에 싣지 않는다
function build(unit, where, only) {
  const m = unit.match(/^(.+)_u(\d+)$/), dir = path.join(L.WALK, 'src', m[1]); const fs0 = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.startsWith('u' + m[2] + '_l') && f.endsWith('.json')).sort() : [];
  const ws = fs0.map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))).filter(w => w.ready && (!only || only.indexOf(w.lesson.split(':')[1]) >= 0)); const out = path.join(L.WALK, unit + '.js'), keys = ws.map(w => w.lesson.split(':')[1]);
  if (ws.length) fs.writeFileSync(out, bundle(ws.map(slim))); const ix = readIndex(), was = ix.on[unit] ? '켬' : ix.ready[unit] ? '대기' : '켬'; delete ix.on[unit]; delete ix.ready[unit]; const w = where || was; if (w === '켬') ix.on[unit] = keys; else if (w === '대기') ix.ready[unit] = keys; writeIndex(ix);
  console.log(unit + ': 묶은 차시 ' + keys.length + ' / 대본 ' + fs0.length + ' → ' + w + ' · ' + keys.join(' ')); return keys;
}
module.exports = { build, bundle, slim, mix, spread, readIndex, writeIndex };
if (require.main === module) { const A = process.argv.slice(2), i = A.indexOf('--only'); build(A[0], ['켬', '대기', '끔'].find(x => A.includes(x)), i > 0 ? A[i + 1].split(',') : null); }
