/* 웹킷(사파리와 같은 엔진)으로 같은 걷기를 돌린다. WebKitWebDriver 가 있을 때만(우분투 webkit2gtk-driver · 화면은 Xvfb). 없으면 playwright 의 webkit. */
'use strict';
const { spawn } = require('child_process'), fs = require('fs'), L = require('./_lib');
async function run(K, sizes, o) {
  const { report, STILL } = require('./t_clip'), sv = process.env.KEDU_BASE ? { base: process.env.KEDU_BASE, close() { } } : await L.serve(o.over), js = L.DRIVE(), kids = []; let tot = 0; const out = [];
  if (!fs.existsSync('/usr/bin/WebKitWebDriver')) throw new Error('WebKitWebDriver 없음');
  const one = async (w0, list) => {
    const disp = ':' + (60 + w0 + (process.pid % 30) * 5), port = 4500 + w0 + (process.pid % 300) * 5; const x = spawn('Xvfb', [disp, '-screen', '0', '2600x2000x24'], { stdio: 'ignore' }); kids.push(x); await new Promise(r => setTimeout(r, 700));
    const d = spawn('/usr/bin/WebKitWebDriver', ['--port=' + port, '--host=127.0.0.1'], { stdio: 'ignore', env: Object.assign({}, process.env, { DISPLAY: disp, WEBKIT_DISABLE_COMPOSITING_MODE: '1', WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS: '1', LIBGL_ALWAYS_SOFTWARE: '1' }) }); kids.push(d); await new Promise(r => setTimeout(r, 700));
    const call = async (m, p, b) => { const r = await fetch('http://127.0.0.1:' + port + p, { method: m, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(JSON.stringify(j.value).slice(0, 300)); return j.value; };
    const s = await call('POST', '/session', { capabilities: { alwaysMatch: { 'webkitgtk:browserOptions': { binary: fs.readdirSync('/usr/lib/x86_64-linux-gnu').filter(f => /^webkit2gtk/.test(f)).map(f => '/usr/lib/x86_64-linux-gnu/' + f + '/MiniBrowser')[0], args: ['--automation'] } } } }); const S = '/session/' + s.sessionId; await call('POST', S + '/timeouts', { script: 300000, pageLoad: 60000 });
    const ex = (f, ...args) => call('POST', S + '/execute/async', { script: 'const done=arguments[arguments.length-1];(async()=>{' + f + '})().then(done,e=>done({err:String(e&&e.message||e)}))', args });
    for (const [w, h, i] of list) {
      let r; try { // 창 크기: 웹킷 창에는 틀이 있어 안쪽 크기가 맞을 때까지 고친다. 창이 더 안 줄어드는 작은 크기는 같은 크기의 액자(iframe) 안에서 본다
        await call('POST', S + '/url', { url: sv.base + '/kedu/teacher/walk/tools/_frame.html' });
        r = await ex('const [u,w,h,css,js,opt]=arguments;const f=document.getElementById("f");f.style.width=w+"px";f.style.height=h+"px";f.src=u;const errs=[];await new Promise(r=>f.onload=r);const W=f.contentWindow;W.addEventListener("error",e=>errs.push(String(e.message)));for(let i=0;i<100&&!(W.KT2L&&W.KT2L.walk);i++)await new Promise(r=>setTimeout(r,100));if(!(W.KT2L&&W.KT2L.walk))throw new Error("걸음 층이 안 켜짐");await W.document.fonts.ready;const st=W.document.createElement("style");st.textContent=css;W.document.head.appendChild(st);W.eval(js);W.dispatchEvent(new W.Event("resize"));const R=await W.__drive(opt);R.errs=errs;R.size=[W.innerWidth,W.innerHeight];R.ua=W.navigator.userAgent;return R;', L.urlOf(K, o.extra), w, h, STILL, js, { clip: true, walk: !!o.walk, paths: !!o.paths }); if (r.err) throw new Error(r.err); if (r.size[0] !== w || r.size[1] !== h) r.bad.push(['크기가 다름', r.size.join('x')]);
      } catch (e) { r = { n: 0, bad: [['시험이 멈춤', String(e.message).slice(0, 200)]], clip: {}, ks: [0], errs: [] }; } out[i] = r;
    }
    await call('DELETE', S).catch(() => { });
  };
  const J = Math.min(o.jobs || 4, sizes.length), lists = Array.from({ length: J }, () => []); sizes.forEach(([w, h], i) => lists[i % J].push([w, h, i]));
  try { await Promise.all(lists.map((l, i) => one(i, l))); } finally { kids.reverse().forEach(k => k.kill()); sv.close(); }
  out.forEach((r, i) => { tot += report('웹킷 ' + sizes[i].join('x'), r); }); if (out[0] && out[0].ua) console.log('  엔진: ' + out[0].ua); return { tot, out };
}
module.exports = { run };
