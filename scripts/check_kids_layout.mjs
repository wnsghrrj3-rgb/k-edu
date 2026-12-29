// 겹침 검사 — 아이 화면에서 누를 것들의 네모가 서로 · 안내 줄 · 집 · 소리 단추 · 조림이 · 담는 것과 겹치지 않는지, 무대 밖으로 나가지 않는지.
//   node scripts/check_kids_layout.mjs            모든 칸의 모든 판(두 방법 모두) + 견본판 스무 방법 + 넷째 묶음 놀이 셋
//   node scripts/check_kids_layout.mjs N1-1,E1-1/b,m7,old:count   골라서(칸, 칸/b = 둘째 방법, m번호 = 견본판, old: = 넷째 묶음)
//   node scripts/check_kids_layout.mjs scr       놀이가 아닌 화면(책방 · 동네 지도 …)만. scr:주소 로 하나만
//   node scripts/check_kids_layout.mjs words     오늘의 낱말(어떤 날들). w:12 로 하루만
//   --novoice 아직 만들지 않은 말은 적지 않는다   --jobs=3 (브라우저 수)   화면은 1366×768 · 1024×768 · 1920×1080 세 크기의 무대로 잰다. 걸림이 있으면 1 로 끝난다.
// 놀이는 스스로 맞게 누르며(window.__auto) 끝까지 가고, 누를 것이 놓일 때마다(window.__snap) 그 자리에서 잰다.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
let pw; for (const b of [import.meta.url, '/opt/node22/lib/node_modules/']) { try { pw = createRequire(b)('playwright'); break; } catch (e) { /* 다음 */ } } if (!pw) { console.error('playwright 가 없다'); process.exit(2); }
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, s) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT)) { s.writeHead(403); return s.end(); } if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream', 'cache-control': 'max-age=600' }); fs.createReadStream(f).pipe(s); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const U = `http://127.0.0.1:${srv.address().port}/kids/house/`;
const arg = process.argv.slice(2), jobs = +((arg.find((a) => a.startsWith('--jobs=')) || '').slice(7) || 3), pick = arg.find((a) => !a.startsWith('--'));
const cells = ['num', 'han', 'eng'].flatMap((f) => JSON.parse(fs.readFileSync(`${ROOT}/kids/house/course/${f}.json`)).cells.flatMap((c) => [c.id, ...(c.rounds2 ? [c.id + '/b'] : [])]));
// 놀이가 아닌 화면: 주소와, 그 화면이 다 놓인 뒤 이어서 누를 것(있으면). 저절로 누르지 않고(window.__auto 끔) 자리만 잰다
const SCR = ['bookroom/?day=6', 'town/?day=30', 'books/?day=21', 'stickers/?day=21', 'box/?day=21', 'words/?day=90', 'letters/?day=60', 'letters/book/?day=90', 'tales/?day=90', 'words/board/?day=9', ...['door', 'kitchen', 'living', 'room', 'bath', 'yard', 'walk', 'bakery', 'park', 'market'].map((p) => 'words/board/?p=' + p)].map((x) => 'scr:' + x);
const WORDS = [1, 2, 3, 4, 5, 9, 13, 48, 62, 65, 90, 121, 124, 130, 152, 170, 185, 199, 214, 230, 247, 263, 281, 296, 305].map((x) => 'w:' + x);
const list = pick === 'scr' ? SCR : pick === 'words' ? WORDS : pick ? pick.split(',') : [...SCR, ...WORDS, ...Array.from({ length: 20 }, (_, i) => 'm' + (i + 1)), 'old:count', 'old:hangul-build', 'old:eng-act', ...cells];
const url = (x) => (x.startsWith('scr:') ? x.slice(4) + (x.includes('?') ? '&' : '?') : x.startsWith('w:') ? `day/?day=${x.slice(2)}&from=words&` : /^m\d+$/.test(x) ? `lab/?m=${x.slice(1)}&` : x.startsWith('old:') ? `play/${x.slice(4)}/?` : `play/?c=${x.split('/')[0]}&${x.endsWith('/b') ? 'b=1&' : ''}`) + 'speed=8&nogl';
function inject() {
  // 빨리 감는 시계: 기다림(타이머 · 그림 한 장)을 한 줄로 세워 진짜 시간보다 빨리 넘긴다. 자리를 재는 데는 그림을 그릴 필요가 없다
  { const real = window.setTimeout.bind(window); let now = 0, id = 1; const Q = new Map(), raf = []; performance.now = () => now; window.setTimeout = (f, ms = 0, ...a) => { Q.set(++id, { at: now + Math.max(0, +ms || 0), f: () => f(...a) }); return id; }; window.setInterval = (f, ms = 0, ...a) => { Q.set(++id, { at: now + ms, f: () => f(...a), ev: Math.max(10, ms) }); return id; }; window.clearTimeout = window.clearInterval = (i) => { Q.delete(i); }; window.requestAnimationFrame = (f) => { raf.push(f); return raf.length; }; CanvasRenderingContext2D.prototype.drawImage = () => {};
    const pump = () => { now += 30; for (const [i, q] of [...Q].sort((a, b) => a[1].at - b[1].at)) if (q.at <= now && Q.has(i)) { if (q.ev) q.at = now + q.ev; else Q.delete(i); q.f(); } raf.splice(0).forEach((f) => f(now)); real(pump, 0); }; real(pump, 0); }
  window.__auto = true; window.__bad = []; window.__snaps = 0; window.__dogs = 0; const SIZES = [1366, 1024, 1920];
  const css = document.createElement('style'); css.textContent = '.still *, .still *::before, .still *::after{transition:none!important;animation:none!important}'; const T = 3;      // 1280 자리에서 3 까지는 닿은 것으로 본다
  const NOT = /\b(hole|paper|mat|tenf|shelf|rope|beam2|badge|binl|pawst|twk|ring|clab|foam|charm|carry|doghit|footp|eq|cmpt|table2|beats|thing|peek|stk|townland|sheetbg|shelfb|charm)\b/;
  window.__snap = () => { if (window.__ended) return;
    const S = document.querySelector('#stage'); if (!css.isConnected) document.head.append(css); window.__snaps++; S.classList.add('still'); const w0 = S.style.width, demo = S.dataset.turn !== 'me', H = window.__house;
    for (const W of SIZES) {
      S.style.width = W + 'px'; const b = S.getBoundingClientRect(), k = 1280 / b.width, box = (e) => { const r = e.getBoundingClientRect(); return [(r.left - b.left) * k, (r.top - b.top) * k, (r.right - b.left) * k, (r.bottom - b.top) * k]; };
      const vis = (e) => { for (let x = e; x && x !== S; x = x.parentElement) { const c = getComputedStyle(x); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return false; } return e.getBoundingClientRect().width > 0; };
      const all = [...document.querySelectorAll('#ui > *')].filter((e) => vis(e) && !e.classList.contains('bye') && !e.classList.contains('stuck')), tap = all.filter((e) => (demo ? e.tagName === 'BUTTON' && !/\b(dim|on|off)\b/.test(e.className) : e.dataset.tap)), name = (e) => (e.id || (typeof e.className === 'string' ? e.className : '').replace(/\b(ui|glow|inn|still|myturn|hopel|pop)\b/g, '').trim()) + (e.dataset && e.dataset.f ? '<' + e.dataset.f + '>' : '');
      const bad = (what, x, y) => { const h = H.round, m = `${W} ${h.game}·${h.round}판 ${what}: ${x}${y ? ' ↔ ' + y : ''}`; if (!window.__bad.includes(m)) window.__bad.push(m); }, hit = (p, q) => Math.min(p[2], q[2]) - Math.max(p[0], q[0]) > T && Math.min(p[3], q[3]) - Math.max(p[1], q[1]) > T;
      const fixed = ['#guide', '#home', '#voice', '#dots'].map((q) => document.querySelector(q)).filter((e) => e && vis(e) && e.childNodes.length).map((e) => [e, box(e)]);
      const B = all.map((e) => [e, box(e)]), TB = B.filter(([e]) => tap.includes(e));
      const free = (e) => /\b(doghit|bodyhit|sp|corner)\b/.test(e.className);
      for (const [e, r] of B) { if (/\b(ring|corner|footp|sp|foam|full|townland)\b/.test(e.className)) continue; if (r[0] < -T || r[1] < -T || r[2] > 1280 + T || r[3] > 720 + T) bad('무대 밖', name(e) + ' ' + r.map(Math.round)); for (const [f, q] of fixed) if (hit(r, q)) bad('안내 띠와 겹침', name(e) + ' ' + r.map(Math.round), name(f) + ' ' + q.map(Math.round)); }
      for (let i = 0; i < TB.length; i++) { const [e, r] = TB[i]; if (e.classList.contains('sp')) continue; if ((r[2] - r[0]) < 1280 * .09 - 1 && !/\b(corner|arrow|tab)\b/.test(e.className)) bad('너무 작음', name(e) + ' ' + Math.round(r[2] - r[0])); for (let j = i + 1; j < TB.length; j++) if (!TB[j][0].classList.contains('sp') && hit(r, TB[j][1])) bad('누를 것끼리 겹침', name(e) + ' ' + r.map(Math.round), name(TB[j][0]) + ' ' + TB[j][1].map(Math.round)); for (const [f, q] of B) if (!tap.includes(f) && f !== e && !NOT.test(f.className) && !f.classList.contains('sp') && hit(r, q)) bad('다른 것과 겹침', name(e) + ' ' + r.map(Math.round), name(f) + ' ' + q.map(Math.round)); }
      const d = H.dogBox, dw = (d[2] - d[0]) * .06; if (d[2] > 0) { window.__dogs++; const D = [d[0] + dw, d[1] + 12, d[2] - dw, d[3]]; for (const [e, r] of TB) if (!free(e) && hit(r, D)) bad('조림이와 겹침', name(e) + ' ' + r.map(Math.round), d[4] + ' ' + D.map(Math.round)); }
    }
    S.style.width = w0; S.classList.remove('still'); if (document.querySelector('.endbtn')) window.__ended = true;
  };
}
let bad = 0, snaps = 0, done = 0; const Q = [...list], t0 = Date.now(), all = new Set();
async function work() {
  const b = await pw.chromium.launch({ args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--disable-background-timer-throttling'] }), c = await b.newContext({ viewport: { width: 1024, height: 576 } }); await c.route(/fonts\.(googleapis|gstatic)\.com|googletagmanager|google-analytics/, (r) => r.abort()); await c.addInitScript(inject); await c.addInitScript(() => { if (/[?&]scr\b/.test(location.search)) window.__auto = false; }); const p = await c.newPage(); let errs = []; p.on('pageerror', (e) => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  while (Q.length) {
    const x = Q.shift(); errs = []; let end = false; const scr = x.startsWith('scr:'); await p.goto(U + url(x) + (scr ? '&scr' : '')); await p.waitForSelector('.startcover, #ui > *', { state: 'attached' }); { const k = await p.$('.startcover'); if (k) await k.click(); }
    if (scr) { await p.waitForTimeout(1500); await p.evaluate(() => window.__snap()); end = true; } else try { await p.waitForFunction(() => window.__cell || window.__lab || window.__ended || window.__words, null, { timeout: 60000, polling: 100 }); end = true; } catch (e) { /* 막힘 */ }
    const r = await p.evaluate(() => ({ bad: window.__bad, n: window.__snaps, g: document.querySelector('#guide').textContent, r: window.__house.round, lab: !!window.__lab, cut: window.__house.voice.cut, un: window.__house.voice.unlisted })); snaps += r.n; done++;
    const L = [...new Set(r.bad.map((m) => m.replace(/^\d+ /, '')))]; const more = [...(end ? [] : ['끝까지 못 감 ' + JSON.stringify(r.r) + ' ' + r.g]), ...errs.map((e) => '오류 ' + e), ...(/^m|^old/.test(x) || arg.includes('--novoice') ? [] : r.un).map((u) => '목록에 없는 말 ' + u), ...r.cut.map((u) => '말이 끝나기 전에 바뀜 ' + u.join(' | '))];
    if (L.length || more.length) { bad++; console.log('✗ ' + x + '\n   ' + [...L.slice(0, 6), ...more.slice(0, 5)].join('\n   ') + (L.length > 6 ? `\n   … 모두 ${L.length}` : '')); }
  } await b.close();
}
await Promise.all(Array.from({ length: jobs }, work)); srv.close(); void all;
console.log(`겹침 검사: ${done}놀이 · 잰 때 ${snaps} × 세 크기 · 걸림 ${bad} · ${Math.round((Date.now() - t0) / 1000)}초`); process.exit(bad ? 1 : 0);
