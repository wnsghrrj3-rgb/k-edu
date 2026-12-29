/* 잘림 검사 — 차시의 모든 상태에서, 화면 크기마다 수업 화면·말풍선·제목이 잘리지 않는지(검사 함수는 _audit.js, 글자 그대로)
   node t_clip.js [차시] [--sizes 50|22|6|390x844,…] [--tier mid] [--engine chrome|webkit] [--paths] [--slow ms] [--stage2 <js>,<css>] */
'use strict';
const fs = require('fs'), L = require('./_lib');
const S22 = '320x568,360x640,375x667,390x560,390x700,390x844,412x915,430x932,568x320,667x375,740x360,844x390,915x412,600x400,500x500,768x1024,820x1180,1024x768,1180x820,1280x720,1366x768,1920x1080';
const S6 = '390x844,844x390,820x1180,1180x820,1366x768,1920x1080';
const S50 = '320x568,360x640,360x740,375x667,384x832,390x560,390x700,390x844,393x852,412x915,414x896,428x926,430x932,568x320,667x375,740x360,800x360,844x390,852x393,896x414,915x412,932x430,600x960,768x1024,800x1280,810x1080,820x1180,834x1194,1024x1366,960x600,1024x768,1080x810,1180x820,1194x834,1280x800,1366x1024,1280x720,1280x1024,1366x768,1440x900,1536x864,1600x900,1920x1080,2560x1440,500x500,600x400,640x720,683x768,960x1080,480x800';
const sizesOf = (x) => ({ 22: S22, 6: S6, 50: S50 }[x] || x || S6).split(',').map(s => s.split('x').map(Number));
const STILL = '*,*::before,*::after{animation-duration:0s !important;animation-delay:0s !important;transition-duration:0s !important;transition-delay:0s !important}';
const told = new Set(), once = (o, t) => { if (o && told.has(t)) return; told.add(t); console.log(t); };
const report = (tag, r, q) => { const ks = Object.keys(r.clip); console.log(tag + ' | 상태 ' + r.n + '개 | 잘림 ' + ks.length + '종 | 어긋남 ' + r.bad.length + ' | 오류 ' + r.errs.length + ' | 배율 ' + Math.min(...r.ks) + '~' + Math.max(...r.ks));
  ks.slice(0, 12).forEach(k => once(q, '   ✗ ' + k.slice(0, 120) + ' — ' + r.clip[k].length + '곳: ' + r.clip[k].slice(0, 3).join(' · '))); r.bad.slice(0, 12).forEach(b => once(q, '   ✗ ' + b.join(' | ').slice(0, 220))); r.errs.slice(0, 3).forEach(e => console.log('   ! ' + e.slice(0, 200))); return ks.length + r.bad.length + r.errs.length; };

async function chrome(K, sizes, o) {
  const sv = process.env.KEDU_BASE ? { base: process.env.KEDU_BASE, close() { } } : await L.serve(o.over), b = await L.browser(); let tot = 0; const js = L.DRIVE();
  const out = await L.pool(sizes, o.jobs || 4, async ([w, h]) => {
    const cx = await b.newContext({ viewport: { width: w, height: h } }); await L.fonts(cx); const p = await cx.newPage(), errs = [], net = []; let on = false;
    p.on('pageerror', e => errs.push(String(e))); p.on('request', q => { if (on && !q.url().startsWith(sv.base) && !/^(data|blob):/.test(q.url())) net.push(q.url()); });
    let r; try { await p.goto(sv.base + L.urlOf(K, o.extra), { waitUntil: 'load' }); await p.waitForFunction('window.KT2L&&KT2L.walk', null, { timeout: 15000 }); await p.evaluate('document.fonts.ready.then(()=>1)'); await p.addStyleTag({ content: STILL }); await p.addScriptTag({ content: js }); on = true;
      r = await p.evaluate(x => window.__drive(x), { clip: o.clip !== false, walk: !!o.walk, paths: !!o.paths, slow: o.slow || 0 }); } catch (e) { r = { n: 0, bad: [['시험이 멈춤', String(e.message).slice(0, 200)]], clip: {}, ks: [0] }; }
    r.errs = errs; r.net = net.filter(u => !/jsdelivr.*(font|pretendard|SUIT)/i.test(u)); if (o.after) await o.after(p, w, h, r); await cx.close(); return r; });
  out.forEach((r, i) => { { const n = Object.keys(r.clip).length + r.bad.length + r.errs.length; tot += o.quiet && !n ? 0 : report((o.quiet ? K.key + ' ' : '') + sizes[i].join('x'), r, o.quiet); } if (r.net.length && o.net) { console.log('   ✗ 쓰는 동안 바깥 호출 ' + r.net.slice(0, 3)); tot += r.net.length; } }); await b.close(); sv.close(); return { tot, out };
}
module.exports = { chrome, sizesOf, STILL, report };
if (require.main === module) (async () => {
  const A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf('--' + n); return i < 0 ? d : A[i + 1] && !A[i + 1].startsWith('--') ? A[i + 1] : true; };
  const K = L.parseKey(A[0] && !A[0].startsWith('--') ? A[0] : L.GOLDEN), over = {}; const s2 = opt('stage2'); if (s2) { const [j, c] = s2.split(','); over['/kedu/teacher/stage2/stage2-walk.js'] = fs.readFileSync(j); if (c) over['/kedu/teacher/stage2/stage2-walk.css'] = fs.readFileSync(c); }
  const o = { over, walk: !!opt('walk'), paths: !!opt('paths'), slow: +opt('slow', 0), extra: opt('tier') ? '&wktier=' + opt('tier') : '' }; const sizes = sizesOf(opt('sizes', '6'));
  const { tot } = opt('engine') === 'webkit' ? await require('./_webkit').run(K, sizes, o) : await chrome(K, sizes, o); console.log('합계 ' + tot); process.exit(tot ? 1 : 0);
})();
