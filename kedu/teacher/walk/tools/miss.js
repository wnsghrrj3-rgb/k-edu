#!/usr/bin/env node
/* 빠뜨린 칸 · 잘못 고른 칸에 맞는 단이 열리나 — 모두 고르기에서 한 칸만 어긋나게 두 번 냈을 때 엔진이 여는 단을 셈해, 이미 맞게 한 칸을 짚는 단이면 알린다.
   쓰는 법: node miss.js g4_korean:u5_l09 …   |   node miss.js --all (켠 차시 모두) */
const fs = require('fs'), path = require('path'), L = require('./_lib'), { ENG } = require('./gate_walk');
const learn = (s, k) => s.lv ? s.lv.levels[String(k).split('|')[1]] : s.learn; // gate_walk.js 와 같다
const EC = (() => { const t = fs.readFileSync(path.join(L.TEACHER, 'stage2/stage2-walk.js'), 'utf8'), a = t.indexOf('  LP.wkRung = function'), b = t.indexOf('  // 사다리 한 단 — 단추를'); return Function('const LP={};' + t.slice(a, b) + ';return LP.wkRung;')(); })(); // 단 고르는 함수를 엔진에서 그대로 꺼낸다
function scan(w) {
  const pj = L.expand(L.parseKey(w.lesson)), S = Object.fromEntries(pj.slides.map(s => [s.id, s])), out = [];
  for (const k in w.problems) { const p = w.problems[k]; if (p.kind !== 'multi') continue; const Q = learn(S[k.split('|')[0]], k); if (!Q || !Q.options) { out.push(k + ' 보기를 못 찾음'); continue; }
    const ok = Q.options.map((o, i) => o.correct ? i : -1).filter(i => i >= 0), no = Q.options.map((o, i) => i).filter(i => !ok.includes(i));
    const cases = (ok.length > 1 ? ok.map(i => ['빠뜨린 ' + (i + 1) + '번', ok.filter(x => x !== i), i]) : []).concat(no.map(i => ['잘못 고른 ' + (i + 1) + '번', ok.concat(i).sort((a, b) => a - b), i]));
    for (const [nm, ans, bad] of cases) { const st = { rung: 0 }; for (let n = 0; n < 2; n++) { const r = (p.wrong || []).find(r => ENG.ruleHit(r.when, Q, ans, st.rung)), D = ENG.diff(Q, ans); st.last = D.miss.concat(D.extra); if (r && r.when.from > st.rung) st.rung = Math.min(r.when.from, p.ladder.length); }
      const r = EC(p, st), m = r && r.point && /^opt:(\d+)$/.exec(r.point.at || ''); if (!r) out.push(k + ' ' + nm + ' → 열 단이 없음'); else if (m && +m[1] !== bad) out.push(k + ' ' + nm + ' → ' + (+m[1] + 1) + '번을 짚는 단 「' + r.label + '」'); }
  } return out;
}
module.exports = { scan };
if (require.main === module) {
  let A = process.argv.slice(2), list = []; const src = path.join(L.WALK, 'src');
  if (A[0] === '--all') for (const d of fs.readdirSync(src)) for (const f of fs.readdirSync(path.join(src, d))) { if (!f.endsWith('.json')) continue; const w = JSON.parse(fs.readFileSync(path.join(src, d, f), 'utf8')); if (w.ready) list.push(w); } else list = A.map(a => JSON.parse(fs.readFileSync(L.srcPath(L.parseKey(a)), 'utf8')));
  let n = 0, c = 0; for (const w of list) { const o = scan(w); if (o.length) { c++; n += o.length; console.log(w.lesson); o.forEach(x => console.log('  ' + x)); } else if (A[0] !== '--all') console.log('✓ ' + w.lesson + ' 맞는 단이 열림'); } console.log('차시 ' + list.length + ' 가운데 ' + c + ' · 어긋난 자리 ' + n); process.exit(A[0] !== '--all' && n ? 1 : 0);
}
