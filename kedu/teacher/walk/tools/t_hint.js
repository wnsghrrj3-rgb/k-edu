/* 「앞의 말」 시험 — 틀린 뒤 물음이 도움말을 덮어도 단추로 다시 들을 수 있나, 단추가 화면 안에 있나.
   node t_hint.js <차시 …>   여섯 크기에서 첫 되묻기와 첫 문제를 일부러 틀려 본다 */
'use strict';
const L = require('./_lib'), M = require('./_mock'), B = require('./build');
const SIZES = [[320, 568], [390, 844], [568, 320], [844, 390], [820, 1180], [1180, 820]];
(async () => { let bad = 0; const b = await L.browser();
  for (const key of process.argv.slice(2)) { const K = L.parseKey(key), w = B.slim(L.readWalk(K)), sv = await L.serve(M.over(K, w));
    await L.pool(SIZES, 2, async ([W, H]) => { const cx = await b.newContext({ viewport: { width: W, height: H } }); await L.fonts(cx); const p = await cx.newPage(), no = (t) => { bad++; console.log('   ✗ ' + key + ' ' + W + 'x' + H + ' ' + t); };
      try { await p.goto(sv.base + L.urlOf(K), { waitUntil: 'load' }); await p.waitForFunction(() => window.KT2L && window.KT2L.walk, null, { timeout: 20000 });
        const calm = () => p.waitForFunction(() => { const x = window.KT2L.box; if (x.busy) x.skip(); return !x.busy; }, null, { timeout: 20000, polling: 40 });
        const check = async (say, at) => { await p.waitForTimeout(450); const r = await p.evaluate(() => { const h = document.querySelector('[data-wk="hint"]'); if (!h) return null; const all = [...document.querySelectorAll('#wk-ctl button'), document.querySelector('#wk-say')], o = all.filter(e => { const r = e.getBoundingClientRect(); return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }).map(e => e.textContent.slice(0, 12)); return { o, q: document.querySelector('#wk-say').textContent, n: document.querySelectorAll('#wk-ctl .wk-ch').length }; });
          if (!r) return no(at + ' 단추가 없음'); if (r.o.length) no(at + ' 화면 밖: ' + r.o.join(' / '));
          await p.click('[data-wk="hint"]'); await p.waitForTimeout(60); const t = await p.evaluate(() => { const x = window.KT2L.box; return [x.cur && x.cur.t].concat(x.q.map(q => q.t)); }); if (!t.includes(say)) no(at + ' 다시 나온 말에 도움말이 없음: ' + t.join(' | '));
          await calm(); await p.waitForTimeout(80); const a = await p.evaluate(() => ({ q: document.querySelector('#wk-say').textContent, n: document.querySelectorAll('#wk-ctl .wk-ch').length })); if (a.q !== r.q || a.n !== r.n) no(at + ' 다시 들은 뒤 물음이나 보기가 달라짐'); };
        const go = (id) => p.evaluate(id => { const l = window.KT2L; l.idx = l.slides.findIndex(s => s.id === id); l.paint(0, true); }, id);
        const sl = Object.keys(w.slides).find(i => (w.slides[i].beats || []).some(x => x.ask)), bt = w.slides[sl].beats, bi = bt.findIndex(x => x.ask); await go(sl); await calm();
        for (let i = 0; i < bi; i++) { await p.evaluate(() => window.KT2L.next()); await calm(); } await p.waitForTimeout(80);
        const wi = bt[bi].ask.choices.findIndex(c => String(c) !== String(bt[bi].ask.answer)); await p.click('#wk-ctl .wk-ch[data-i="' + wi + '"]'); await calm(); await check(bt[bi].ask.help.say, sl + ' 되묻기');
        const pk = Object.keys(w.problems).find(k => k.indexOf('|') < 0 && w.problems[k].kind !== 'self' && w.problems[k].ladder[0].type === 'ask'), r = w.problems[pk].ladder[0]; await go(pk); await calm(); await p.waitForTimeout(80); await p.click('[data-wk="help"]'); await calm(); await p.waitForTimeout(80);
        const wj = await p.evaluate(a => window.KT2L.wkS(window.KT2L._wkKey).sub.choices.findIndex(c => String(c) !== String(a)), String(r.answer)); await p.click('#wk-ctl .wk-ch[data-i="' + wj + '"]'); await calm(); const h = await p.evaluate(() => window.KT2L.wkS(window.KT2L._wkKey).sub.help.say); await check(h, pk + ' 사다리');
      } catch (e) { no('멈춤: ' + e.message.split('\n')[0]); } await cx.close(); }); sv.close(); console.log(key + ' 끝'); }
  await b.close(); console.log(bad ? '✗ ' + bad : '✓ 앞의 말 — 모두 통과'); process.exit(bad ? 1 : 0); })();
