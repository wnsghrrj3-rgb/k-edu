#!/usr/bin/env node
/* 나눠 담기 · 짝 잇기에서 두 칸을 함께 틀렸을 때 — 인물의 말(오답 반응)이 가리키는 칸과 바로 열리는 단이 짚는 칸이 다르면 알린다. 말과 도움이 서로 다른 카드 이야기를 하는 흠이다.
   쓰는 법: node miss2.js g3_science:u3_l06 …  |  node miss2.js --all (켠 차시 모두) */
const fs = require('fs'), path = require('path'), L = require('./_lib'), { ENG } = require('./gate_walk');
const learn = (s, k) => s.lv ? s.lv.levels[String(k).split('|')[1]] : s.learn;
const EC = (() => { const t = fs.readFileSync(path.join(L.TEACHER, 'stage2/stage2-walk.js'), 'utf8'), a = t.indexOf('  LP.wkRung = function'), b = t.indexOf('  // 사다리 한 단 — 단추를'); return Function('const LP={};' + t.slice(a, b) + ';return LP.wkRung;')(); })(); // 단 고르는 함수를 엔진에서 그대로 꺼낸다
function cases(Q) { // 두 칸만 틀린 답 모두
  const key = Q.key, n = key.length, out = [], vals = [...new Set(key)];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    if (Q.kind === 'match') { if (key[i] !== key[j]) { const a = key.slice(); a[i] = key[j]; a[j] = key[i]; out.push([[i, j], a]); } continue; }
    for (const x of vals) for (const y of vals) if (x !== key[i] && y !== key[j]) { const a = key.slice(); a[i] = x; a[j] = y; out.push([[i, j], a]); } }
  return out;
}
function check(p, Q) {
  const out = new Map();
  for (const [bad, ans] of cases(Q)) { const st = { rung: 0 };
    for (let k = 0; k < 2; k++) { const r = (p.wrong || []).find(r => ENG.ruleHit(r.when, Q, ans, st.rung)); st.last = ENG.diff(Q, ans).bad; if (r && r.when.from > st.rung) st.rung = Math.min(r.when.from, p.ladder.length); st.rule = r; }
    const w = st.rule && st.rule.when, said = w && (w.item !== undefined ? w.item : w.pair); if (said === undefined || !w) continue;
    const r = EC(p, st), m = r && /^(?:card|left):(\d+)$/.exec((r.point || {}).at || ''); if (m && +m[1] !== said) out.set(said + '>' + m[1], (bad[0] + 1) + '·' + (bad[1] + 1) + '번을 함께 틀림 → 말은 ' + (said + 1) + '번, 열리는 단은 ' + (+m[1] + 1) + '번 「' + r.label + '」'); }
  return [...out.values()];
}
function scan(w) {
  const pj = L.expand(L.parseKey(w.lesson)), S = Object.fromEntries(pj.slides.map(s => [s.id, s])), out = [];
  for (const k in w.problems) { const p = w.problems[k]; if (p.kind !== 'sort' && p.kind !== 'match') continue; const Q = learn(S[k.split('|')[0]], k); if (!Q || !Q.key) { out.push(k + ' 정답 열쇠를 못 찾음'); continue; } check(p, Q).forEach(x => out.push(k + ' ' + x)); }
  return out;
}
module.exports = { scan, check };
if (require.main === module) {
  let A = process.argv.slice(2), list = []; const src = path.join(L.WALK, 'src');
  if (A[0] === '--self') { // 자기 시험 — 맞는 판은 0, 차례를 뒤집은 판은 잡혀야 한다
    const Q = { kind: 'sort', key: [0, 0, 1] }, ask = (i) => ({ type: 'ask', label: 'c' + i, point: { at: 'card:' + i } }), lad = [ask(0), ask(1), ask(2)], R = (i) => ({ when: { item: i }, say: '' });
    const good = check({ kind: 'sort', ladder: lad, wrong: [R(0), R(1), R(2)] }, Q).length, bad = check({ kind: 'sort', ladder: lad, wrong: [R(2), R(1), R(0)] }, Q).length; console.log('맞는 판 ' + good + ' · 망가뜨린 판 ' + bad); process.exit(good === 0 && bad > 0 ? 0 : 1); }
  if (A[0] === '--all') { for (const d of fs.readdirSync(src)) for (const f of fs.readdirSync(path.join(src, d))) { if (!f.endsWith('.json')) continue; const w = JSON.parse(fs.readFileSync(path.join(src, d, f), 'utf8')); if (w.ready) list.push(w); } } else list = A.map(a => JSON.parse(fs.readFileSync(L.srcPath(L.parseKey(a)), 'utf8')));
  let n = 0, c = 0; for (const w of list) { const o = scan(w); if (o.length) { c++; n += o.length; console.log(w.lesson); o.forEach(x => console.log('  ' + x)); } else if (A[0] !== '--all') console.log('✓ ' + w.lesson + ' 말과 단이 같은 칸'); }
  console.log('차시 ' + list.length + ' 가운데 ' + c + ' · 어긋난 자리 ' + n); process.exit(A[0] !== '--all' && n ? 1 : 0);
}
