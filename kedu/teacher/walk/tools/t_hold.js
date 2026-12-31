/* 읽을 틈 — 두 번째로 틀렸을 때의 말이 다 써진 뒤 곧바로 지워지지 않는지 「진짜 시간」으로 잰다(다른 시험은 기다림을 건너뛰어 이것을 못 본다).
   node t_hold.js [켜진 차시 …]   다 써진 뒤 남아 있는 시간이 600ms 보다 짧으면 흠 */
'use strict';
const L = require('./_lib');
(async () => {
  const ks = process.argv.slice(2).filter(a => /^g\d/.test(a)); if (!ks.length) ks.push('g3s2_korean:u2_l07');
  const sv = await L.serve(), b = await L.browser(); let bad = 0;
  try {
    for (const k of ks) {
      const p = await (await b.newContext({ viewport: { width: 1180, height: 820 } })).newPage(); await p.goto(sv.base + L.urlOf(L.parseKey(k))); await p.waitForFunction('window.KT2L&&KT2L.walk', null, { timeout: 15000 });
      const r = await p.evaluate(async () => {
        const nap = ms => new Promise(f => setTimeout(f, ms)), S = KT2L, idle = async () => { while (S.box.busy) { S.box.skip(); await nap(5); } };
        const i = S.slides.findIndex(s => s.learn && s.learn.kind === 'pick' && !s.lv && S.wkProb(s) && S.walk.problems[S.wkProb(s)].ladder.length); if (i < 0) return { 없음: 1 };
        S.go(i, 1); await nap(50); await idle(); const s = S.cur(), w = s.learn.options.findIndex(o => !o.correct), hit = () => document.querySelector('#kt2-paper .lopt[data-i="' + w + '"]').click();
        hit(); await nap(50); await idle(); hit(); await nap(20); const t = S.box.cur.t; let full = 0; const t0 = performance.now();
        while (performance.now() - t0 < 15000) { if (S.box.cur.t !== t) return { 말: t, 남은시간: full ? Math.round(performance.now() - full) : 0 }; if (!full && S.box.pos >= t.length) full = performance.now(); await nap(5); }
        return { 말: t, 남은시간: 99999 };
      });
      const no = !r.없음 && r.남은시간 < 600; if (no) bad++; console.log((no ? '✗ ' : '✓ ') + k + ' ' + JSON.stringify(r)); await p.close();
    }
  } finally { await b.close(); sv.close(); } process.exit(bad ? 1 : 0);
})().catch(e => { console.log('멈춤: ' + e.message); process.exit(1); });
