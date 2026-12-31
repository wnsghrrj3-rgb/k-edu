/* 되묻기가 뜬 순간, 화면(종이)에 답이 그대로 읽히나 — 브라우저에서 그때 실제로 보이는 글로만 잰다(가려진 글 · 말풍선은 세지 않음).
   node t_seen.js <차시 …>         걸린 곳을 한 줄씩. 알림이다: 화면에서 찾아 읽는 것이 배울 일이면 둔다
   node t_seen.js --selftest        일부러 답을 화면에 둔 판은 잡고, 다른 보기도 함께 보이는 판은 안 잡는지 */
'use strict';
const L = require('./_lib'), M = require('./_mock'), B = require('./build'), C = require('./t_clip');
const T = (x) => String(x && x.t || x || ''), norm = (t) => T(t).replace(/[\s「」『』"'.,!?·~]/g, '');
const leaks = (ask, seen) => { const d = /^(\d+\.\d+)\D{0,5}$/.exec(T(ask.answer)); /* 소수는 숫자 그대로 견준다(점을 떼면 2185와 21.85가 같아진다) */ const has = (n) => new RegExp('(^|[^\\d.])' + n.replace('.', '\\.') + '(?![\\d]|\\.\\d)').test(seen); if (d) return has(d[1]) && !ask.choices.some(c => T(c) !== T(ask.answer) && /^\d+\.\d+/.test(T(c)) && has(/^\d+\.\d+/.exec(T(c))[0])); const a = norm(ask.answer), v = norm(seen); return a.length > 3 && !/^\d+$/.test(a) && v.includes(a) && !ask.choices.some(c => norm(c) !== a && v.includes(norm(c))); };
async function seen(K, w, br) {
  const sv = await L.serve(M.over(K, B.slim(w))), cx = await br.newContext({ viewport: { width: 1180, height: 820 } });
  try {
    const p = await cx.newPage(); await p.goto(sv.base + L.urlOf(K)); await p.waitForFunction('window.KT2L&&KT2L.walk', null, { timeout: 30000 }); await p.addStyleTag({ content: C.STILL }); await p.addScriptTag({ content: L.DRIVE() });
    return await p.evaluate(() => {
      const R = [], A = KT2L, W = A.walk, off = (e) => { for (let z = e; z && z.id !== 'kt2-paper'; z = z.parentElement) if (+getComputedStyle(z).opacity < .1) return true; return false; };
      const see = () => { const o = [], tw = document.createTreeWalker(document.querySelector('#kt2-paper'), NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { const e = n.parentElement; if (!e || e.closest('.wk-hide,.wk-hidep,.wk-mask,.wk')) continue; const c = getComputedStyle(e), q = e.getClientRects(); if (c.display === 'none' || c.visibility === 'hidden' || !q.length || !q[0].width || off(e)) continue; o.push(n.data); } return o.join(' '); };
      A.slides.forEach((s, i) => { const sl = W.slides && W.slides[s.id]; if (!sl || !sl.beats || !sl.beats.some(x => x.ask)) return; A.go(i, 1);
        try { sl.beats.forEach((x, j) => { __SETTLE(); if (x.ask) { A.next(); __SETTLE(); R.push([s.id, j, see()]); [].slice.call(document.querySelectorAll('#wk-ctl .wk-ch')).find(y => y.textContent === String(x.ask.answer)).click(); __SETTLE(); } if (j < sl.beats.length - 1) A.next(); }); } catch (e) { R.push([s.id, -1, e.message]); } });
      return R; });
  } finally { await cx.close(); sv.close(); }
}
const scan = async (K, w, br) => (await seen(K, w, br)).map(([id, j, t]) => { if (j < 0) return id + ' 못 봄: ' + t; const b = w.slides[id].beats[j]; return leaks(b.ask, t) ? id + ' 걸음 ' + (j + 1) + ' 「' + T(b.say) + '」 → 화면에 「' + T(b.ask.answer) + '」' : ''; }).filter(Boolean);
module.exports = { scan, leaks };
if (require.main === module) (async () => {
  const A = process.argv.slice(2), br = await L.browser(); let bad = 0;
  if (A[0] === '--selftest') {
    const K = L.parseKey('g4s2_social:u1_l08'), w = JSON.parse(JSON.stringify(L.readWalk(K))), id = Object.keys(w.slides).find(k => (w.slides[k].beats || []).some(b => b.ask)), n = w.slides[id].beats.findIndex(b => b.ask), b = w.slides[id].beats[n], all = await seen(K, w, br), on = all.find(x => x[0] === id && x[1] === n)[2], ws = on.split(/\s+/).filter(x => /^[가-힣]{4,}$/.test(x)), c = [];
    b.ask.choices = [ws[0], '화면에 없는 말']; b.ask.answer = ws[0]; c.push((await scan(K, w, br)).some(x => x.startsWith(id + ' 걸음 ' + (n + 1) + ' ')));
    b.ask.choices = ['화면에 없는 말', '이것도 없는 말']; b.ask.answer = '이것도 없는 말'; c.push(!(await scan(K, w, br)).some(x => x.startsWith(id + ' 걸음 ' + (n + 1) + ' ')));
    c.push(!leaks({ choices: ['가나다라', '마바사아'], answer: '가나다라' }, '가나다라 마바사아'), leaks({ choices: ['21.85', '20.1'], answer: '21.85' }, '= 21.85'), !leaks({ choices: ['21.85', '20.1'], answer: '21.85' }, '437 × 5 = 2185'));
    bad = c.filter(x => !x).length; c.forEach((x, i) => x || console.log('  ✗ ' + (i + 1) + '번째 · ' + ws.slice(0, 5).join('/') + ' · ' + id + ' ' + n)); console.log('자기 시험: ' + c.length + '가지 중 ' + (c.length - bad) + '가지');
  } else await L.pool(A, 2, async a => { const K = L.parseKey(a), r = await scan(K, L.readWalk(K), br); console.log((r.length ? '· ' : '✓ ') + a + ' 답이 보이는 되묻기 ' + r.length); r.forEach(x => console.log('   ' + x)); });
  await br.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('멈춤: ' + e.message); process.exit(1); });
