/* 「하던 데부터」 시험 — 활동 장에서 앞 장을 보고 돌아오면 하던 말부터 이어지나, 다 들은 뒤에는 끝말이 남나, 설명 장은 그대로 처음부터인가.
   node t_back.js <차시 …> */
'use strict';
const L = require('./_lib'), M = require('./_mock'), B = require('./build');
(async () => { let bad = 0; const b = await L.browser();
  for (const key of process.argv.slice(2)) { const K = L.parseKey(key), w = B.slim(L.readWalk(K)), sv = await L.serve(M.over(K, w)), no = t => { bad++; console.log('   ✗ ' + key + ' ' + t); };
    const cx = await b.newContext({ viewport: { width: 1180, height: 820 } }); await L.fonts(cx); const p = await cx.newPage();
    try { await p.goto(sv.base + L.urlOf(K), { waitUntil: 'load' }); await p.waitForFunction(() => window.KT2L && window.KT2L.walk, null, { timeout: 20000 });
      const calm = () => p.waitForFunction(() => { const x = window.KT2L.box; if (x.busy) x.skip(); return !x.busy; }, null, { timeout: 20000, polling: 40 });
      const say = () => p.evaluate(() => document.querySelector('#wk-say').textContent.replace(/\s+/g, ' '));
      const go = id => p.evaluate(id => { const l = window.KT2L; l.idx = l.slides.findIndex(s => s.id === id); l.paint(0, true); }, id);
      const pick = act => p.evaluate(act => { const l = window.KT2L; const s = l.slides.find(s => (s.block === 'offline_activity') === act && l.walk.slides[s.id] && (l.walk.slides[s.id].beats || []).length > 4 && !l.walk.slides[s.id].beats.slice(0, 4).some(x => x.ask)); return s && s.id; }, act);
      const act = await pick(true); if (!act) { console.log(key + ' 활동 장 없음'); continue; }
      const n = w.slides[act].beats.length, step = async k => { for (let i = 0; i < k; i++) { await p.evaluate(() => window.KT2L.next()); await calm(); } }, away = async id => { await go('s01'); await calm(); await go(id); await calm(); };
      await go(act); await calm(); const first = await say(); await step(3); const mid = await say(); if (mid === first) no('걸음이 나아가지 않음');
      await away(act); if (await say() !== mid) no(act + ' 돌아오니 하던 말이 아님: ' + await say());
      await step(n - 4); const last = await say(); await away(act); if (await say() !== last) no(act + ' 다 들은 뒤 끝말이 아님');
      const ex = await pick(false); if (ex) { await go(ex); await calm(); const f = await say(); await step(2); await away(ex); if (await say() !== f) no(ex + ' 설명 장이 처음부터가 아님'); }
      console.log(key + ' 끝');
    } catch (e) { no('멈춤: ' + e.message.split('\n')[0]); } finally { await cx.close(); sv.close(); } }
  await b.close(); console.log(bad ? '✗ ' + bad : '✓ 하던 데부터 — 모두 통과'); process.exit(bad ? 1 : 0); })();
