/* 걸음 층 도구가 함께 쓰는 것 — 저장소 뿌리 · 로컬 서버 · 펼친 장 · 브라우저.
   환경 변수: KEDU_BASE(실제 주소로 돌릴 때 https://keduclass.com) · KEDU_CHROME(크롬 자리) */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), vm = require('vm');
const ROOT = path.resolve(__dirname, '../../../..'), TEACHER = path.join(ROOT, 'kedu/teacher'), WALK = path.join(TEACHER, 'walk');
const HANDOFF = process.env.KEDU_HANDOFF || path.resolve(ROOT, '../handoff');
const GOLDEN = 'g1s2_math:u4_l03';

// 차시 이름: 'g1s2_math:u4_l03' · 'g1s2_math/u4_l03' · 대본 파일 길(walk/src/g1s2_math/u4_l03.json)
function parseKey(x) {
  const m = String(x || GOLDEN).replace(/\\/g, '/').match(/(g(\d)(?:s(\d))?_([a-z]+))[:/](u(\d+)_l[\w]+)/); if (!m) throw new Error('차시 이름을 알 수 없음: ' + x);
  return { slug: m[1], g: +m[2], t: +(m[3] || 1), s: m[4], l: m[5], u: +m[6], key: m[1] + ':' + m[5], unit: m[1] + '_u' + m[6], band: +m[2] <= 2 ? 'g12' : +m[2] <= 4 ? 'g34' : 'g56', tier: +m[2] <= 2 ? 'low' : +m[2] <= 4 ? 'mid' : 'high' };
}
const urlOf = (K, extra) => '/kedu/teacher/stage2/learn.html?g=' + K.g + '&t=' + K.t + '&s=' + K.s + '&u=' + K.u + '&l=' + K.l + '&walk=1' + (extra || '');

// 차시 자료 → 학생 화면에 뜨는 펼친 장(자료 파일은 읽기만)
const cache = {};
function unitLessons(unit) {
  if (cache[unit]) return cache[unit]; const L = {}, ctx = { window: { LESSONS: L }, LESSONS: L, document: { getElementById: () => null } }; ctx.window.window = ctx.window; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(TEACHER, 'data', unit + '.js'), 'utf8'), ctx); return (cache[unit] = JSON.parse(JSON.stringify(ctx.window.LESSONS || {})));
}
function expand(K) {
  const les = unitLessons(K.unit)[K.l]; if (!les) throw new Error('차시 자료가 없음: ' + K.key);
  const p = require(path.join(TEACHER, 'stage2/stage2-project.js')).project(les);
  p.slides = p.slides.filter(s => !(s.act && !s.act.src)); return p; // 활동 장은 화면에서 카탈로그가 끼워 넣는다 — 대본은 다루지 않는다
}
const srcPath = (K) => path.join(WALK, 'src', K.slug, K.l + '.json');
const readWalk = (K) => JSON.parse(fs.readFileSync(srcPath(K), 'utf8'));
const outPath = (K, ext) => { const d = path.join(WALK, 'out'); fs.mkdirSync(d, { recursive: true }); return path.join(d, K.slug + '_' + K.l + ext); };

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
// 로컬 서버 — over: { '/길': 글 } 은 디스크 대신 그 글을 준다(시험 대본·고치기 전 엔진을 물려 볼 때. 저장소 파일은 안 건드린다)
function serve(over) {
  return new Promise(ok => {
    const sv = http.createServer((q, r) => {
      const p = decodeURIComponent(q.url.split('?')[0]); if (p.startsWith('/__cdn/')) { const f = cdn(p); if (!f) { r.writeHead(200, { 'content-type': /\.css$/.test(p) ? 'text/css' : 'text/javascript' }); return r.end(''); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'max-age=9999' }); return r.end(fs.readFileSync(f)); }
      if (over && over[p] !== undefined) { r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'text/plain' }); return r.end(swap(p, Buffer.from(over[p]))); }
      const f = path.join(ROOT, p); if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
      fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(swap(f, b)); });
    }).listen(0, '127.0.0.1', () => ok({ base: 'http://127.0.0.1:' + sv.address().port, close: () => sv.close() }));
  });
}
function pw() { for (const n of [process.env.KEDU_PW, 'playwright-core', 'playwright'].filter(Boolean)) { try { return require(n); } catch (e) { } } throw new Error('playwright-core 가 없음 — k-edu 에서 npm install 한 번'); }
async function browser() {
  const P = pw().chromium, a = ['--no-sandbox', '--mute-audio']; if (process.env.KEDU_CHROME) return P.launch({ executablePath: process.env.KEDU_CHROME, args: a });
  try { return await P.launch({ args: a }); } catch (e) { return P.launch({ channel: 'chrome', args: a }); }
}
// 바깥 글꼴을 못 받는 곳(클라우드): 받아 둔 묶음(npm pretendard · suit)을 로컬 서버가 대신 준다 — .local.json 의 fonts 또는 KEDU_FONTS. 바닥 파일은 안 고치고 보내는 글에서 주소만 바꾼다.
const LOCAL = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, '.local.json'), 'utf8')); } catch (e) { return {}; } })(), FDIR = process.env.KEDU_FONTS || LOCAL.fonts || '';
const CDN = 'https://cdn.jsdelivr.net/', swap = (f, b) => FDIR && /\.(css|html)$/.test(f) && b.includes(CDN) ? Buffer.from(String(b).split(CDN).join('/__cdn/')) : b;
function cdn(p) { let m, f = null; if ((m = p.match(/pretendard@[^/]+\/(.+)$/))) f = path.join(FDIR, 'pretendard-1.3.9/package', m[1]); else if ((m = p.match(/SUIT@[^/]+\/(.+)$/))) f = path.join(FDIR, 'sun-typeface-suit-2.0.5/package', m[1]); if (f && !fs.existsSync(f)) f = f.replace('.min.css', '.css'); return f && fs.existsSync(f) ? f : null; }
async function fonts() { }
// 여러 일을 정해진 수만큼 나란히
async function pool(items, n, f) { const out = []; let i = 0; await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length) { const k = i++; out[k] = await f(items[k], k); } })); return out; }
const DRIVE = () => fs.readFileSync(path.join(__dirname, '_audit.js'), 'utf8') + '\n' + fs.readFileSync(path.join(__dirname, '_drive.js'), 'utf8');

module.exports = { ROOT, TEACHER, WALK, HANDOFF, GOLDEN, parseKey, urlOf, unitLessons, expand, srcPath, readWalk, outPath, serve, browser, fonts, pool, DRIVE };
