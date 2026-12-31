/* 아이 에이전트가 화면을 한 걸음씩 직접 해 보는 길. 답은 돌려주지 않는다.
   node step.js <차시> --kid 막힘 처음                 맨 처음부터(앞에 한 일을 비움)
   node step.js <차시> --kid 막힘 <행동> [<행동> …]    이어서
   행동: 다음 · 이전 · "보기 <보기 글>"(말풍선 아래 작은 보기) · "고르기 2" · "모두 1,3" · "수 15"(칸이 여럿이면 "수 3,12") · "분수 3/4" ·
         "잇기 1-4,2-1" · "담기 1-2,2-1"(카드-통) · "차례 3,1,2" · 도와줘 · 앞의말(지나간 도움말 다시 듣기) · 다했어요(「다 했어요, 정답 볼래요」) · 가만히 · 정답보기 · "수준 도전" · 펼치기 · 캡처
   한 일은 ../out/<차시>.step.<아이>.json 에 쌓이고, 부를 때마다 처음부터 빠르게 되감아 이어 간다. */
'use strict';
const fs = require('fs'), path = require('path'), L = require('./_lib'), M = require('./_mock'), B = require('./build'), C = require('./t_clip');
(async () => {
  const A = process.argv.slice(2), K = L.parseKey(A[0]), ki = A.indexOf('--kid'), kid = ki > 0 ? A[ki + 1] : '아이', acts = A.filter((a, i) => i > 0 && (ki < 0 || (i !== ki && i !== ki + 1))), f = L.outPath(K, '.step.' + kid + '.json');
  let log = []; if (acts[0] === '처음') acts.shift(); else if (fs.existsSync(f)) log = JSON.parse(fs.readFileSync(f, 'utf8'));
  const sv = await L.serve(M.over(K, B.slim(L.readWalk(K)))), b = await L.browser(), out = [];
  try {
    const p = await (await b.newContext({ viewport: { width: 1180, height: 820 } })).newPage(); await p.goto(sv.base + L.urlOf(K)); await p.waitForFunction('window.KT2L&&KT2L.walk', null, { timeout: 15000 });
    await p.addStyleTag({ content: C.STILL }); await p.addScriptTag({ content: L.DRIVE() }); await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, '_kid.js'), 'utf8') }); await p.evaluate('__SETTLE()');
    const go = (a) => p.evaluate(x => { try { return __do(x); } catch (e) { return { 안됨: e.message }; } }, a); for (const a of log) await go(a);
    for (const a of acts) { const r = await go(a); if (!r.안됨) log.push(a); const o = Object.assign({ 행동: a }, r); if (a === '캡처') { o.캡처 = L.outPath(K, '.' + kid + '.png'); await p.screenshot({ path: o.캡처 }); } out.push(o); }
    out.push(await p.evaluate('__see()')); fs.writeFileSync(f, JSON.stringify(log)); console.log(out.map(x => JSON.stringify(x, null, 1)).join('\n'));
  } finally { await b.close(); sv.close(); }
})().catch(e => { console.log('멈춤: ' + e.message); process.exit(1); });
