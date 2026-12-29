// 그림 글자가 그림틀 밖으로 잘리는 곳 찾기 — node figclip.js <단원|차시…> (또는 all = src 에 있는 모든 차시). 바닥 그림을 고치지 않고 세기만 한다.
// 그림 자료(fig · panel …)를 그려 SVG 글자의 테두리가 viewBox 를 2% 넘게 벗어난 것을 적는다.
const fs = require('fs'), path = require('path'), L = require('./_lib');
(async () => {
  const lim = Number((process.argv.find(a => /^--min=/.test(a)) || '--min=0.02').slice(6)), A = process.argv.slice(2).filter(a => a[0] !== '-');
  let Ks = A[0] === 'all' ? fs.readdirSync(path.join(L.WALK, 'src')).flatMap(s => fs.readdirSync(path.join(L.WALK, 'src', s)).filter(f => /^u\d+_l\d+\.json$/.test(f)).map(f => s + ':' + f.slice(0, -5))) : A.flatMap(a => /_l\w+$/.test(a) ? [a] : Object.keys(L.unitLessons(a.replace(':', '_'))).map(l => a.split(/[:_]u/)[0] + ':' + l));
  Ks = Ks.map(k => typeof k === 'string' ? L.parseKey(k) : k);
  const sv = await L.serve(), b = await L.browser(), cx = await b.newContext({ viewport: { width: 1180, height: 820 } }); let tot = 0, seen = 0;
  await L.pool(Ks, 3, async (K) => {
    const p = await cx.newPage();
    try {
      await p.goto(sv.base + L.urlOf(K), { waitUntil: 'load' }); await p.waitForFunction(() => window.KT2L && window.KT2L.slides && window.KT2_FIG, null, { timeout: 20000 });
      const r = await p.evaluate((lim) => {
        const out = []; let n = 0; const H = document.createElement('div'); H.style.cssText = 'position:absolute;left:0;top:0;width:920px;visibility:hidden'; document.body.appendChild(H); const was = new Set();
        const see = (o, id) => { if (!o || typeof o !== 'object' || was.has(o)) return; was.add(o); if (Array.isArray(o)) return o.forEach(x => see(x, id)); const id2 = o.id && o.type ? o.id : id;
          if (typeof o.k === 'string') { let h = ''; try { h = window.KT2_FIG.render(o); } catch (e) { } if (h && /<svg/.test(h)) { n++; H.innerHTML = h;
            H.querySelectorAll('svg').forEach(g => { const v = g.viewBox.baseVal; if (!v || !v.width) return; const R = g.getBoundingClientRect(), z = v.width / R.width; g.querySelectorAll('text').forEach(t => { const q = t.getBoundingClientRect(); if (!q.width) return; const c = Math.max(R.left - q.left, q.right - R.right) * z / v.width; if (c > lim) out.push({ id: id2, k: o.k, c: Math.round(c * 100), t: t.textContent.slice(0, 60) }); }); }); } }
          Object.keys(o).forEach(k => see(o[k], id2)); };
        window.KT2L.slides.forEach(s => see(s, s.id)); return { out, n };
      }, lim);
      seen += r.n; if (r.out.length) { tot += r.out.length; r.out.forEach(x => console.log(K.slug + ':' + K.l + '\t' + x.id + '\t' + x.k + '\t' + x.c + '%\t' + x.t)); }
    } catch (e) { console.log(K.slug + ':' + K.l + '\t못 봄 ' + e.message.split('\n')[0]); }
    await p.close();
  });
  console.log('차시 ' + Ks.length + ' · 그림 ' + seen + ' · 잘린 글자 ' + tot); await b.close(); sv.close(); process.exit(0);
})();
