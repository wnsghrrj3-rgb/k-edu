/* 답 칸에 단위까지 쓴 맞은 답을 틀렸다고 하지 않는지.  node t_unit.js */
'use strict';
const L = require('./_lib'), M = require('./_mock'), B = require('./build'), C = require('./t_clip');
// [차시, 장, 넣을 답, 「수는 맞게 구했어요」가 나와야 하나]
const T = [['g4s2_math:u5_l08', 's09', '100만', 1], ['g4s2_math:u5_l08', 's09', '100만 명', 1], ['g4s2_math:u5_l08', 's09', '90만', 0], ['g4s2_math:u5_l08', 's09', '90', 0], ['g4s2_math:u5_l08', 's09', '만', 0],
  // 넓이 단위 · 쉼표를 소수점처럼 찍은 답
  ['g6s2_math:u5_l09', 's10', '2826 cm²', 1], ['g6s2_math:u5_l09', 's10', '2826cm2', 1], ['g6s2_math:u5_l09', 's10', '2826㎠', 1], ['g6s2_math:u5_l09', 's10', '282 cm²', 0], ['g6s2_math:u5_l09', 's10', '2,826', 3], ['g6s2_math:u5_l09', 's10', '28,26', 2],
  ['g6s2_math:u5_l04', 's11', '62,8', 2], ['g6s2_math:u5_l04', 's11', '6,28', 2], ['g6s2_math:u5_l04', 's11', '628', 3], ['g6s2_math:u5_l04', 's11', '1,000', 0]];
(async () => {
  let bad = 0; const b = await L.browser();
  for (const [k, sid, v, want] of T) {
    const K = L.parseKey(k), sv = await L.serve(M.over(K, B.slim(L.readWalk(K))));
    try {
      const p = await (await b.newContext({ viewport: { width: 1180, height: 820 } })).newPage(); await p.goto(sv.base + L.urlOf(K)); await p.waitForFunction('window.KT2L&&KT2L.walk', null, { timeout: 15000 });
      await p.addStyleTag({ content: C.STILL }); await p.addScriptTag({ content: L.DRIVE() }); await p.evaluate('__SETTLE()');
      const r = await p.evaluate(([sid, v]) => { const n = KT2L.lesson ? KT2L.lesson.slides : KT2L.slides; let g = 0; while (KT2L.cur().id !== sid && g++ < 400) { KT2L.next(); __SETTLE(); const c = document.querySelector('#wk-ctl .wk-ch:not(.off)'); if (c && KT2L.cur().id !== sid) { [...document.querySelectorAll('#wk-ctl .wk-ch:not(.off)')].forEach(x => { if (x.isConnected) { x.click(); __SETTLE(); } }); } if (KT2L.cur().learn && KT2L.cur().id !== sid) KT2L.go ? KT2L.go(KT2L.idx + 1) : 0; }
        const log = [], p0 = KT2L.box.play; KT2L.box.play = function (ls, cb, m) { (ls || []).filter(Boolean).forEach(l => log.push(typeof l === 'string' ? l : l.t)); return p0.call(this, ls, cb, m); };
        const e = document.querySelector('#kt2-paper .lw-in'); if (!e) return { at: KT2L.cur().id, log: ['답 칸 없음'] }; e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('#kt2-paper [data-lact="check"]').click(); __SETTLE();
        return { at: KT2L.cur().id, tries: KT2L.ls(sid).tries, log }; }, [sid, v]);
      const got = r.log.some(x => /^수는 맞게 구했어요/.test(x)), com = r.log.some(x => /^쉼표가 소수점인지/.test(x)), ok = r.at === sid && got === (want === 1) && com === (want === 2) && (want === 1 || want === 2 ? !r.tries : want === 3 || r.tries === 1); // 1 수는 맞음 · 2 쉼표 자리 · 3 그냥 맞음 · 0 틀림
      if (!ok) bad++; console.log((ok ? '✓ ' : '✗ ') + k + ' ' + sid + ' 「' + v + '」 센 횟수 ' + r.tries + ' · ' + r.log.slice(0, 2).join(' / '));
    } finally { sv.close(); }
  }
  await b.close(); console.log('흠 ' + bad); process.exit(bad ? 1 : 0);
})();
