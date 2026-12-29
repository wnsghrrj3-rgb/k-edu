/* 화면이 통째로 작아지는 장 찾기 — 옆으로 안 줄어드는 것 하나 때문에 글자가 작아지고 누를 때마다 느려지는 장을 고른다.
   node shrink_scan.js [차시 …| --sample N] [--sizes 390x844,1180x820]  (대본 없는 차시는 시험 대본을 물린다) */
'use strict';
const L = require('./_lib'), C = require('./t_clip'), M = require('./_mock'), B = require('./build'), fs = require('fs'), path = require('path');
const A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf('--' + n); return i < 0 ? d : A[i + 1]; }, sizes = opt('sizes', '390x844,1180x820').split(',');
let keys = A.filter((a, i) => /^g\d.*:/.test(a));
if (opt('sample')) { const n = +opt('sample'), all = []; fs.readdirSync(path.join(L.WALK, '../data')).filter(f => /^g\d.*_u\d+\.js$/.test(f)).forEach(f => { const g = {}; g.window = g; try { require('vm').runInNewContext(fs.readFileSync(path.join(L.WALK, '../data', f), 'utf8'), g); Object.keys(g.LESSONS || {}).forEach(l => all.push(f.replace(/_u\d+\.js$/, '') + ':' + l)); } catch (e) { } }); for (let i = 0; i < n; i++) keys.push(all[Math.floor((i + 0.5) * all.length / n)]); }
(async () => {
  const b = await L.browser(); let bad = 0;
  await L.pool(keys, 3, async (k) => { let sv; try {
    const K = L.parseKey(k), f = path.join(L.WALK, 'src', k.split(':')[0], k.split(':')[1] + '.json'), w = fs.existsSync(f) ? B.slim(L.readWalk(K)) : M.mock(K); sv = await L.serve(M.over(K, w));
    for (const z of sizes) { const [W, H] = z.split('x').map(Number), cx = await b.newContext({ viewport: { width: W, height: H } }); await L.fonts(cx); const p = await cx.newPage(); await p.goto(sv.base + L.urlOf(K), { waitUntil: 'load' }); await p.waitForFunction('window.KT2L&&KT2L.walk', null, { timeout: 15000 }); await p.addStyleTag({ content: C.STILL });
      const r = await p.evaluate(() => { const L = KT2L, out = []; L.slides.forEach((s, i) => { L.idx = i; L._wkKey = null; const t = performance.now(); L.paint(0, true); const ms = Math.round(performance.now() - t), b = document.querySelector('#kt2-paper .kt2-body'), zm = parseFloat(b && b.style.zoom) || 1, F = L._wkFit, gw = F ? F.w / F.W : 1, gh = F ? F.h / F.H : 1; const sc = zm / Math.max(gw, gh); if (sc < 0.8 || ms > 500) out.push(s.id + '[' + s.block + '] 배율 ' + sc.toFixed(2) + ' 넓이 ' + gw.toFixed(2) + ' 높이 ' + gh.toFixed(2) + ' ' + ms + 'ms'); }); return out; });
      r.forEach(x => { bad++; console.log(k + ' ' + z + ' ' + x); }); await cx.close(); }
  } catch (e) { console.log(k + ' ! ' + String(e.message).split('\n')[0].slice(0, 120)); } finally { if (sv) sv.close(); } });
  await b.close(); console.log('차시 ' + keys.length + ' · 작아지거나 느린 장 ' + bad); process.exit(0);
})();
