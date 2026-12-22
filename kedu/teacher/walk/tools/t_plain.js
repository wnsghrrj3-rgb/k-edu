/* 대본이 없는 차시가 고치기 전과 똑같은가 — 걸음 층을 뺀 learn.html 과 지금 learn.html 로 같은 차시를 끝까지 넘기며 장마다 글(HTML)·자리·배율을 맞대 본다.
   node t_plain.js [차시 …] (기본: 대본 없는 차시 다섯) */
'use strict';
const fs = require('fs'), L = require('./_lib'), B = require('./build');
(async () => {
  const pick = process.argv.slice(2), keys = pick.length ? pick : ['g2s2_math:u6_l03', 'g1s2_korean:u7_l03', 'g3_science:u1_l01', 'g5s2_social:u1_l01', 'g6s2_math:u1_l01'];
  const now = fs.readFileSync(L.TEACHER + '/stage2/learn.html', 'utf8'), old = now.split('\n').filter(l => !/stage2-walk\.(js|css)/.test(l)).join('\n'); if (old === now) throw new Error('learn.html 에 걸음 층이 안 실려 있음');
  const live = process.env.KEDU_BASE, A = live ? null : await L.serve({ '/kedu/teacher/stage2/learn.html': old }), N = live ? { base: live, close() { } } : await L.serve(), b = await L.browser(); let bad = 0; const ix = B.readIndex();
  const see = async (base, K, extra) => { const cx = await b.newContext({ viewport: { width: 1180, height: 820 } }); await L.fonts(cx); await cx.addInitScript('{let n=7;Math.random=()=>(n=(n*16807)%2147483647)/2147483647}'); const p = await cx.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e))); await p.goto(base + L.urlOf(K).replace('&walk=1', extra || '')); await p.waitForFunction('window.KT2L', null, { timeout: 15000 }); await p.evaluate('document.fonts.ready.then(()=>1)'); await p.waitForTimeout(900);
    const r = await p.evaluate(async () => { const out = []; for (let i = 0; i < KT2L.slides.length; i++) { {let n=7;Math.random=()=>(n=(n*16807)%2147483647)/2147483647} KT2L.go(i, 0); KT2L.fitBody(); const e = document.getElementById('kt2-paper'), q = e.querySelector('.kt2-body'); out.push([KT2L.cur().id, e.innerHTML, q ? [q.scrollWidth, q.scrollHeight, q.style.zoom].join() : '', KT2L.scale.toFixed(4)].join('¦')); } return { out, walk: !!KT2L.walk, box: !!document.getElementById('wk'), cls: document.body.className, bg: getComputedStyle(document.body).backgroundColor }; }); await cx.close(); return Object.assign(r, { errs }); };
  await L.pool(keys, 2, async k => { const K = L.parseKey(k); if (((ix.on[K.unit] || [])).includes(K.l)) return console.log(k + ' — 대본이 켜져 있어 건너뜀');
    const [x, y] = live ? await Promise.all([see(N.base, K), see(N.base, K)]) : await Promise.all([see(A.base, K), see(N.base, K)]); const d = y.out.filter((v, i) => v !== x.out[i]).map(v => v.split('¦')[0]); const ok = !y.walk && !y.box && !d.length && x.out.length === y.out.length && x.cls === y.cls && x.bg === y.bg && !y.errs.length; if (!ok) bad++;
    console.log((ok ? '✓ ' : '✗ ') + k + ' | 장 ' + y.out.length + ' | 달라진 장 ' + d.length + (d.length ? ' ' + d.join(' ') : '') + ' | 걸음 층 ' + (y.walk || y.box ? '켜짐!' : '없음') + ' | 화면 오류 ' + y.errs.length); });
  await b.close(); if (A) A.close(); N.close(); process.exit(bad ? 1 : 0);
})();
