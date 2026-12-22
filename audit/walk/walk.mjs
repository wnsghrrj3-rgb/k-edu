#!/usr/bin/env node
/* ============================================================================
   케이검수단 · 걷기(walk) — 화면을 진짜 브라우저로 열어 한 판 눌러 보고 적는다.
   ----------------------------------------------------------------------------
   케이점검(audit/inspector.js)은 파일을 읽어서 아는 것만 잡는다(링크·구문·뼈대).
   걷기는 그 다음 층 — 「열리는가 · 눌리는가 · 움직이는가 · 나갈 수 있는가」를
   크롬북 크기 화면에서 실제로 해 보고, 캡처와 함께 적는다. 고치지는 않는다.

   쓰는 법
     node audit/walk/walk.mjs                  config.json 의 roots 전부
     node audit/walk/walk.mjs kmotion wonder   고른 폴더만
     node audit/walk/walk.mjs /kmotion/magnet/ 화면 하나
     node audit/walk/walk.mjs 과학             config.json 의 groups 에 적힌 묶음(여러 곳을 이름 하나로)
     node audit/walk/walk.mjs "/kworld/1920/?ch=b21"   긴 판의 장을 골라 열기(주소 뒤 ?… 그대로) — 묶음에는 「주소 | 이름」으로 적는다
     node audit/walk/walk.mjs --changed        마지막 커밋에서 바뀐 화면만
     (--offline 바깥 주소를 막고 봄 = 학교망이 구글·폰트 서버를 막았을 때 흉내 · --jobs=2 동시에 여는 수 · --merge 몇 화면만 다시 걷고 지난 기록에 합침 · --rejudge 걷지 않고 지난 기록만 다시 판정 · --list 볼 화면 목록만)
   결과  audit/walk/out/walk.json · out/shots/*.jpg  →  node audit/walk/report.mjs

   대본  화면 폴더에 inspect.json 을 두면 그 대본대로 한 판 돈다(없으면 짐작으로 누름).
         { "name":"자석 핀볼", "steps":[ {"click":"시작"}, {"wait":1500},
           {"key":"Space"}, {"expect":"점수"} ] }
   준비  playwright-core(package.json 에 있음) + 크롬. 크롬 자리는 KEDU_CHROME 로 바꿀 수 있다.
   ============================================================================ */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const OUT = path.join(HERE, 'out');
const SHOTS = path.join(OUT, 'shots');
const CFG = JSON.parse(fs.readFileSync(path.join(HERE, 'config.json'), 'utf8'));
const require = createRequire(import.meta.url);

const args = process.argv.slice(2);
const flag = (n) => args.includes('--' + n);
const opt = (n, d) => { const a = args.find((x) => x.startsWith('--' + n + '=')); return a ? a.split('=')[1] : d; };
const ONLINE = !flag('offline');
const JOBS = Math.max(1, +opt('jobs', CFG.jobs || 2));
const VW = CFG.viewport.width, VH = CFG.viewport.height;

/* ── 1. 정적 서버 (vercel trailingSlash 흉내) ─────────────────────────────── */
const MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
  webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml', ico: 'image/x-icon', wasm: 'application/wasm', glb: 'model/gltf-binary',
  gltf: 'model/gltf+json', bin: 'application/octet-stream', task: 'application/octet-stream', mp3: 'audio/mpeg', wav: 'audio/wav',
  ogg: 'audio/ogg', m4a: 'audio/mp4', mp4: 'video/mp4', webm: 'video/webm', woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf',
  txt: 'text/plain; charset=utf-8', md: 'text/plain; charset=utf-8', ktx2: 'image/ktx2', hdr: 'application/octet-stream' };
function serve() {
  return new Promise((res) => {
    const srv = http.createServer((q, r) => {
      let p;
      try { p = decodeURIComponent(q.url.split('?')[0]); } catch (e) { r.writeHead(400); return r.end(); }
      let f = path.join(ROOT, p);
      if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
      let st = null; try { st = fs.statSync(f); } catch (e) {}
      if (st && st.isDirectory()) {
        if (!p.endsWith('/')) { r.writeHead(308, { Location: p + '/' }); return r.end(); }
        f = path.join(f, 'index.html'); st = null; try { st = fs.statSync(f); } catch (e) {}
      }
      if (!st || !st.isFile()) { r.writeHead(404, { 'Content-Type': 'text/plain' }); return r.end('404'); }
      const ext = path.extname(f).slice(1).toLowerCase();
      const head = { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes' };
      const rng = /bytes=(\d*)-(\d*)/.exec(q.headers.range || '');
      if (rng) {
        const s = rng[1] ? +rng[1] : 0, e = rng[2] ? Math.min(+rng[2], st.size - 1) : st.size - 1;
        r.writeHead(206, { ...head, 'Content-Range': `bytes ${s}-${e}/${st.size}`, 'Content-Length': e - s + 1 });
        return fs.createReadStream(f, { start: s, end: e }).pipe(r);
      }
      r.writeHead(200, { ...head, 'Content-Length': st.size });
      fs.createReadStream(f).pipe(r);
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}

/* ── 2. 볼 화면 고르기 ────────────────────────────────────────────────────── */
const SKIP = new RegExp(CFG.skip.join('|'));
function htmlUnder(dir, out = []) {
  let ents = []; try { ents = fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }); } catch (e) { return out; }
  for (const e of ents) {
    const rel = dir + '/' + e.name;
    if (SKIP.test('/' + rel + (e.isDirectory() ? '/' : ''))) continue;
    if (e.isDirectory()) htmlUnder(rel, out);
    else if (e.name.endsWith('.html')) out.push('/' + rel);
  }
  return out;
}
const toUrl = (p) => p.replace(/\/index\.html(?=$|\?)/, '/');
const LABELS = {};                             // 묶음에서 「주소 | 이름」으로 적은 이름 (긴 판의 장마다)
function pick() {
  const named = args.filter((a) => !a.startsWith('--'));
  let list = [];
  if (flag('changed')) {
    let files = [];
    try { files = execSync('git diff --name-only HEAD~1 HEAD', { cwd: ROOT }).toString().split('\n').filter(Boolean); } catch (e) {}
    const set = new Set();
    for (const f of files) {
      if (!CFG.roots.some((r) => f.startsWith(r + '/'))) continue;
      if (f.endsWith('.html')) { set.add('/' + f); continue; }
      let d = path.dirname(f);
      while (d && d !== '.') { if (fs.existsSync(path.join(ROOT, d, 'index.html'))) { set.add('/' + d + '/index.html'); break; } d = path.dirname(d); }
    }
    list = [...set].filter((p) => !SKIP.test(p));
  } else if (named.length) {
    const G = CFG.groups || {}, key = (t) => String(t).replace(/\s+/g, ''), GK = {};
    for (const k of Object.keys(G)) if (Array.isArray(G[k])) GK[key(k)] = G[k];                // 「시간 탐험대」「시간탐험대」 둘 다
    const open = (n, d = 0) => (GK[key(n)] && d < 4 ? GK[key(n)].flatMap((x) => open(x, d + 1)) : [n]);   // 묶음 안의 묶음 이름도 푼다(시간 탐험대 = 큰 판 넷)
    const flatNames = GK[key(named.join(''))] ? open(named.join('')) : named.flatMap((n) => open(n));      // 묶음 이름(「과학」)은 풀어서
    for (const raw of flatNames) {
      const bar = raw.indexOf('|'), label = bar >= 0 ? raw.slice(bar + 1).trim() : '', full = (bar >= 0 ? raw.slice(0, bar) : raw).trim();
      const qi = full.indexOf('?'), q = qi >= 0 ? full.slice(qi) : '', n = qi >= 0 ? full.slice(0, qi) : full;   // /kworld/1920/?ch=b21 — 긴 판의 장을 골라 열기
      const add = (u) => { list.push(u + q); if (label) LABELS[toUrl(u + q)] = label; };
      if (n.includes('*')) {                                                                   // /labs/scilab*.html
        const c = n.replace(/^\/+/, ''), dir = path.dirname(c), re = new RegExp('^' + path.basename(c).replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$');
        let ents = []; try { ents = fs.readdirSync(path.join(ROOT, dir)); } catch (e) {}
        for (const f of ents) if (re.test(f)) list.push('/' + dir + '/' + f);
        continue;
      }
      const c = n.replace(/^\/+|\/+$/g, '');
      if (n.endsWith('.html')) add('/' + c);
      else if (n.startsWith('/') && fs.existsSync(path.join(ROOT, c, 'index.html'))) add('/' + c + '/index.html');
      else list.push(...htmlUnder(c));
    }
  } else for (const r of CFG.roots) list.push(...htmlUnder(r));
  return [...new Set(list)].sort().map(toUrl);
}

/* ── 3. 작은 PNG 읽기 — 화면이 비었나 · 바뀌었나 · 움직이나 ────────────────── */
function png(buf) {
  let p = 8, w = 0, h = 0, bpp = 3; const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); bpp = d[9] === 6 ? 4 : d[9] === 2 ? 3 : d[9] === 4 ? 2 : 1; }
    else if (type === 'IDAT') idat.push(d);
    p += 12 + len;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, out = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], s = y * (stride + 1) + 1, o = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? out[o + x - bpp] : 0, b = y ? out[o - stride + x] : 0, c = x >= bpp && y ? out[o - stride + x - bpp] : 0;
      let v = raw[s + x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      out[o + x] = v & 255;
    }
  }
  return { w, h, bpp, d: out };
}
function changed(A, B) {                       // 두 화면에서 달라진 점의 비율 0~1
  if (!A || !B || A.w !== B.w || A.h !== B.h) return 1;
  let n = 0; const t = A.w * A.h;
  for (let i = 0; i < t; i++) { const a = i * A.bpp, b = i * B.bpp;
    if (Math.abs(A.d[a] - B.d[b]) + Math.abs(A.d[a + 1] - B.d[b + 1]) + Math.abs(A.d[a + 2] - B.d[b + 2]) > 40) n++; }
  return n / t;
}
function flat(A) {                             // 한 가지 색이 차지하는 비율 (0.99↑ = 사실상 빈 화면)
  const m = new Map(); const t = A.w * A.h; let best = 0;
  for (let i = 0; i < t; i++) { const a = i * A.bpp; const k = (A.d[a] >> 4) << 8 | (A.d[a + 1] >> 4) << 4 | (A.d[a + 2] >> 4);
    const v = (m.get(k) || 0) + 1; m.set(k, v); if (v > best) best = v; }
  return best / t;
}

/* ── 4. 화면 안에서 재는 것 (브라우저 쪽) ─────────────────────────────────── */
function probe(cfg) {
  const vis = (el) => { const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    return r.width > 2 && r.height > 2 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth
      && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; };
  const shown = (el) => { for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
    const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return false; } return vis(el); };
  const cut = (t, n) => Array.from(t).slice(0, n).join('');
  const label = (el) => ((el.innerText || el.value || el.getAttribute('aria-label') || el.title || '') + '').replace(/\s+/g, ' ').trim();
  const out = { title: document.title, small: [], smallN: 0, tinyTextN: 0, tinyN: 0, overflow: 0, exit: null, canvases: 0, webgl: 0, links: 0 };
  out.overflow = Math.max(0, document.documentElement.scrollWidth - innerWidth);
  out.text = cut(((document.body && document.body.innerText) || '').replace(/\s+/g, ' ').trim(), 400);
  // 작은 글씨 — 글자가 직접 든 요소만
  const tw = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  for (let n; (n = tw.nextNode());) {
    const t = n.nodeValue.replace(/\s+/g, ' ').trim(); const el = n.parentElement;
    if (t.length < 2 || !el || seen.has(el) || /^(SCRIPT|STYLE|NOSCRIPT|OPTION)$/.test(el.tagName)) continue;
    seen.add(el); if (!shown(el)) continue;
    const fs = parseFloat(getComputedStyle(el).fontSize);
    if (fs < cfg.minFont) { out.smallN++; if (fs < cfg.tinyFont) out.tinyTextN++;
      if (fs < cfg.tinyFont ? out.small.filter((x) => parseInt(x) < cfg.tinyFont).length < 3 : out.small.length < 3) out.small.push(Math.round(fs) + 'px 「' + cut(t, 18) + '」'); }
  }
  // 누를 것들
  const cand = [...document.querySelectorAll('button,a[href],[role=button],[onclick],input[type=button],input[type=submit],summary,[data-go],[data-act],.btn,.card,.tile')]
    .filter((el) => shown(el) && !el.disabled);
  const have = new Set(cand);
  for (const el of document.querySelectorAll('div,li,span,article,section,td,label,img,svg')) {
    if (have.has(el) || getComputedStyle(el).cursor !== 'pointer') continue;
    if (el.parentElement && getComputedStyle(el.parentElement).cursor === 'pointer') continue;   // 가장 바깥 것만
    if (shown(el) && label(el)) { cand.push(el); have.add(el); }
  }
  out.links = document.querySelectorAll('a[href]').length;
  for (const el of cand) { const r = el.getBoundingClientRect(); if (Math.min(r.width, r.height) < cfg.minTap && label(el)) out.tinyN++; }
  const EXIT = new RegExp(cfg.exitWords, 'i');
  const ex = cand.find((el) => EXIT.test(label(el)) || EXIT.test(el.className + ' ' + el.id) || (el.tagName === 'A' && /^(\.\.\/|\/)$|\/index\.html$/.test(el.getAttribute('href') || '')));
  out.exit = ex ? cut(label(ex) || ex.getAttribute('href') || ex.id || '있음', 20)
    : [...document.scripts].some((s) => /kedu_back|kedu_boxbar/.test(s.src)) ? '공통 돌아가기 줄' : null;
  const cv = [...document.querySelectorAll('canvas')].filter(vis);
  out.canvases = cv.length;
  out.video = [...document.querySelectorAll('video')].length;
  // 시작 단추 짐작
  const NO = new RegExp(cfg.avoidWords, 'i'); const done = new Set(cfg.__done || []);
  let best = null, bs = 0;
  cand.forEach((el, i) => {
    const t = label(el); if (!t || t.length > 40 || NO.test(t) || done.has(t)) return;
    let s = 0; for (const [re, sc] of cfg.startWords) if (new RegExp(re, 'i').test(t)) { s = Math.max(s, sc); }
    if (!s) return;
    const r = el.getBoundingClientRect(); s += Math.min(20, (r.width * r.height) / 4000);
    if (s > bs) { bs = s; best = { t, i, x: r.left + r.width / 2, y: r.top + r.height / 2, href: el.tagName === 'A' ? el.getAttribute('href') : null }; }
  });
  if (!best) {                                   // 「시작」이라는 말이 없을 때 — 가장 크고 가운데 가까운 단추
    cand.forEach((el, i) => {
      const t = cut(label(el), 40); if (!t || NO.test(t) || EXIT.test(t) || done.has(t)) return;
      const r = el.getBoundingClientRect(); if (r.width > innerWidth * 0.9 && r.height > innerHeight * 0.8) return; const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const s = Math.min(60, (r.width * r.height) / 1500) + 30 * (1 - Math.hypot(cx - innerWidth / 2, cy - innerHeight * 0.6) / Math.hypot(innerWidth / 2, innerHeight * 0.6)) + (el.tagName === 'BUTTON' ? 8 : 0);
      if (s > bs) { bs = s; best = { t, i, x: cx, y: cy, guess: true, href: el.tagName === 'A' ? el.getAttribute('href') : null }; }
    });
  }
  out.start = best;
  out.buttons = cand.map(label).filter(Boolean).slice(0, 14).map((t) => cut(t, 40));
  return out;
}

/* ── 5. 화면 하나 걷기 ───────────────────────────────────────────────────── */
const OUTSIDE = (u) => { try { const h = new URL(u).hostname; return h !== '127.0.0.1' && h !== 'localhost' ? h : null; } catch (e) { return null; } };
const NOISE = /ERR_BLOCKED_BY_CLIENT|ERR_FAILED|Failed to load resource|net::ERR_|favicon|GPU stall|WebGL: INVALID|Automatic fallback to software|GroupMarkerNotSet|DevTools|Permissions policy|preloaded using link preload/;
const slug = (u) => u.replace(/^\/|\/$/g, '').replace(/[^0-9A-Za-z가-힣_.-]+/g, '_') || 'home';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function walkOne(ctx, base, url) {
  const R = { url, offline: !ONLINE || undefined, name: '', kind: 'page', loadMs: 0, kb: 0, reqs: 0, errors: [], missing: [], logs: [], outside: [], steps: [], notes: [], shots: [] };
  const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page);
  const outside = new Set();
  await page.route('**/*', (route) => { const h = OUTSIDE(route.request().url());
    if (h && !ONLINE) { outside.add(h + (['script', 'fetch', 'xhr', 'websocket'].includes(route.request().resourceType()) ? ' (코드·자료)' : '')); return route.abort('blockedbyclient'); }
    return route.continue(); });
  page.on('pageerror', (e) => { const m = (e.message || String(e)).split('\n')[0].slice(0, 200); if (!R.errors.includes(m)) R.errors.push(m); });
  page.on('console', (m) => { if (m.type() !== 'error') return; const t = m.text().slice(0, 200); if (NOISE.test(t)) return; if (R.logs.length < 6 && !R.logs.includes(t)) R.logs.push(t); });
  page.on('response', (rs) => { const u = rs.url(); if (OUTSIDE(u)) return; R.reqs++; R.kb += (+rs.headers()['content-length'] || 0) / 1024;
    if (rs.status() >= 400) { const p = decodeURIComponent(new URL(u).pathname); if (!/favicon/.test(p) && !R.missing.includes(p)) R.missing.push(p); } });
  page.on('dialog', (d) => { R.notes.push('알림창: ' + d.message().slice(0, 60)); d.dismiss().catch(() => {}); });
  const small = async () => { try { const r = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: VW, height: VH, scale: 0.2 } }); return png(Buffer.from(r.data, 'base64')); } catch (e) { return null; } };
  const shot = async (tag) => { try { const r = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 62, clip: { x: 0, y: 0, width: VW, height: VH, scale: 0.5 } });
    const f = slug(url) + '.' + tag + '.jpg'; fs.writeFileSync(path.join(SHOTS, f), Buffer.from(r.data, 'base64')); R.shots.push(f); } catch (e) {} };
  const cfg = { minFont: CFG.minFont, tinyFont: CFG.tinyFont, minTap: CFG.minTap, exitWords: CFG.exitWords, avoidWords: CFG.avoidWords, startWords: CFG.startWords, __done: [] };
  const look = async () => { try { return await page.evaluate(probe, cfg); } catch (e) { return null; } };

  const t0 = Date.now();
  try {
    const rs = await page.goto(base + url, { waitUntil: 'load', timeout: CFG.loadTimeout });
    if (rs && rs.status() >= 400) R.errors.push('화면이 안 열림 (' + rs.status() + ')');
  } catch (e) { R.errors.push('열다가 멈춤: ' + String(e.message || e).split('\n')[0].slice(0, 120)); }
  R.loadMs = Date.now() - t0;
  await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
  await sleep(1200);
  if (OUTSIDE(page.url()) === null && !decodeURIComponent(new URL(page.url()).pathname).startsWith(url.replace(/[^/]*$/, ''))) R.redirect = decodeURIComponent(new URL(page.url()).pathname);

  let P = await look(); const A = await small(); await shot('1');
  if (P) { R.name = LABELS[url] || P.title; R.first = { text: P.text, buttons: P.buttons, smallN: P.smallN, tinyTextN: P.tinyTextN, small: P.small, tinyN: P.tinyN, overflow: P.overflow, exit: P.exit, canvases: P.canvases, video: P.video }; }
  R.blank = A ? +flat(A).toFixed(3) : null;
  if (P && P.links >= 6 && !P.canvases) R.kind = 'hub';

  // 한 판 — 대본이 있으면 대본대로, 없으면 시작 단추를 짐작해 최대 세 번
  const dir = path.join(ROOT, url.replace(/[^/]*$/, ''));
  let script = null; try { script = JSON.parse(fs.readFileSync(path.join(dir, 'inspect.json'), 'utf8')); } catch (e) {}
  let prev = A;
  if (script && Array.isArray(script.steps)) {
    R.script = true; if (script.name && !LABELS[url]) R.name = script.name;
    for (const s of script.steps) {
      try {
        if (s.click) { const loc = /^[#.\[]/.test(s.click) ? page.locator(s.click).first() : page.getByText(s.click, { exact: false }).first(); await loc.waitFor({ state: 'visible', timeout: 6000 });
          await loc.evaluate((el) => el.scrollIntoView({ block: 'center', inline: 'center' })).catch(() => {});      // 3D 화면은 그림이 느려 「가만히 있을 때까지 기다리기」가 안 끝난다 — 자리를 재서 바로 누른다
          const bb = await loc.boundingBox(); if (!bb) throw new Error('안 보임');
          await page.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); R.steps.push({ did: '누름 「' + s.click + '」', ok: true }); }
        else if (s.key) { await page.keyboard.press(s.key); R.steps.push({ did: '키 ' + s.key, ok: true }); }
        else if (s.wait) await sleep(Math.min(+s.wait, 15000));
        else if (s.shot) { await shot(String(s.shot).replace(/[^0-9A-Za-z가-힣_-]+/g, '') || 'm'); R.steps.push({ did: '찍음 「' + s.shot + '」', ok: true }); }   // 대본 중간에 한 장 더
        else if (s.expect) { const ok = await page.getByText(s.expect, { exact: false }).first().isVisible().catch(() => false); R.steps.push({ did: '보여야 함 「' + s.expect + '」', ok }); if (!ok) R.errors.push('대본대로 안 됨 — 「' + s.expect + '」이(가) 안 보임'); }
        else if (s.eval) { const v = await page.evaluate(s.eval).catch((e) => 'ERR ' + e.message); R.steps.push({ did: '확인 ' + String(s.eval).slice(0, 40), ok: !!v && !String(v).startsWith('ERR') }); if (!v || String(v).startsWith('ERR')) R.errors.push('대본대로 안 됨 — ' + String(s.eval).slice(0, 60)); }
      } catch (e) { R.steps.push({ did: JSON.stringify(s).slice(0, 50), ok: false }); R.errors.push('대본대로 안 됨 — ' + JSON.stringify(s).slice(0, 60)); break; }
    }
    await sleep(800);
  } else if (R.kind !== 'hub') {
    for (let k = 0; k < 3 && P && P.start; k++) {
      const s = P.start; cfg.__done.push(s.t);
      const before = page.url();
      try { await page.mouse.click(s.x, s.y); } catch (e) { break; }
      await sleep(2200);
      const B = await small(); const ch = +changed(prev, B).toFixed(3);
      const moved = page.url() !== before;
      R.steps.push({ did: '누름 「' + Array.from(s.t).slice(0, 24).join('') + '」', change: ch, ok: ch > 0.004 || moved, guess: s.guess || undefined, moved: moved ? decodeURIComponent(new URL(page.url()).pathname) : undefined });
      prev = B; if (moved) break;
      P = await look();
    }
    if (P && P.canvases && page.url().endsWith(url)) {     // 아무 입력이나 넣어 보기 — 죽는지 본다
      try { await page.mouse.move(VW * 0.3, VH * 0.5); await page.mouse.move(VW * 0.7, VH * 0.55, { steps: 6 }); await page.mouse.click(VW / 2, VH / 2);
        for (const key of ['Space', 'ArrowRight', 'ArrowLeft', 'ArrowUp', 'Enter']) { await page.keyboard.press(key); await sleep(120); } } catch (e) {}
    }
    await sleep(1500);
  }
  const C1 = await small(); await shot('2'); await sleep(900); const C2 = await small();
  R.alive = +changed(C1, C2).toFixed(3);                   // 0.9초 사이 바뀐 비율 — 0 이면 멈춘 그림
  R.blankEnd = C1 ? +flat(C1).toFixed(3) : null;
  const E = await look();
  if (E) R.end = { text: E.text, buttons: E.buttons, exit: E.exit, canvases: E.canvases, smallN: E.smallN, tinyTextN: E.tinyTextN, small: E.small };
  R.outside = [...outside]; R.kb = Math.round(R.kb);
  await page.close().catch(() => {});
  return judge(R);
}

/* ── 6. 판정 — 막힘 / 걸림 / 통과 ─────────────────────────────────────────── */
function judge(R) {
  const stop = [], snag = [], cant = [], info = [];
  const outsideCode = (R.outside || []).some((h) => /코드·자료/.test(h));
  for (const e of R.errors || []) { const soft = outsideCode && !/대본|안 열림|멈춤/.test(e); (soft ? snag : stop).push((soft ? '오류(바깥 자료를 막고 본 탓일 수 있음): ' : '오류: ') + e); }
  // 없는 파일 — 코드·모양 파일이면 막힘, 그림·모형·소리면 걸림(화면은 돌아가도 그것이 빠져 보인다)
  const hard = (R.missing || []).filter((m) => /\.(m?js|css|html?|wasm)$/i.test(m)), softm = (R.missing || []).filter((m) => !hard.includes(m));
  for (const m of hard.slice(0, 5)) stop.push('없는 코드 파일을 부름: ' + m);
  if (softm.length) snag.push('없는 그림·모형·소리 파일을 부름 — 화면에서 빠져 보임: ' + softm.slice(0, 3).join(', ') + (softm.length > 3 ? ' 외 ' + (softm.length - 3) + '개' : ''));
  if (R.blank != null && R.blank > 0.992 && (!R.first || R.first.text.length < 4)) stop.push('첫 화면이 비어 있음');
  if (R.kind !== 'hub' && !R.script && !R.redirect) {
    if (!(R.steps || []).length && R.first && !R.first.canvases) snag.push('누를 단추가 하나도 안 보임');
    const dead = (R.steps || []).filter((s) => !s.ok), live = (R.steps || []).filter((s) => s.ok);
    if (dead.length && !live.length) snag.push('눌러도 화면이 그대로: ' + dead.map((s) => s.did.replace('누름 ', '')).join(', '));
    if ((R.steps || []).length && R.blankEnd != null && R.blankEnd > 0.992) stop.push('눌러 본 뒤 화면이 비어 있음');
    if ((R.steps || []).length && R.steps.every((s) => s.guess)) info.push('「시작」이라는 말이 없어 가장 큰 단추를 눌러 봄');
  }
  const f = R.first || {}, e = R.end || {};
  if (f.overflow > 8) snag.push('화면이 옆으로 넘침 (' + f.overflow + 'px)');
  // 작은 글씨 — 12px 아래가 여럿이면 걸림, 14px 아래는 알림만 (옛 기록은 보기 글에서 어림)
  const est = (x) => x.tinyTextN != null ? x.tinyTextN : (x.small || []).filter((t) => parseInt(t) < CFG.tinyFont).length + ((x.smallN || 0) >= 20 ? CFG.tinyTextLimit : 0);
  const big = est(e) > est(f) ? e : f, tn = est(big);
  if (tn >= CFG.tinyTextLimit) snag.push('아주 작은 글씨(' + CFG.tinyFont + 'px 아래)가 여러 곳 — ' + (big.small || []).filter((t) => parseInt(t) < CFG.tinyFont).slice(0, 3).join(' · '));
  else if (Math.max(f.smallN || 0, e.smallN || 0) >= CFG.smallTextLimit) info.push('작은 글씨(' + CFG.minFont + 'px 아래) ' + Math.max(f.smallN || 0, e.smallN || 0) + '곳');
  if (!f.exit && !e.exit && !R.redirect) snag.push('나가는 길이 안 보임');
  if ((R.logs || []).length) snag.push('콘솔 오류 ' + R.logs.length + '건: ' + R.logs[0].slice(0, 90));
  if (R.kb > CFG.heavyKb) snag.push('무거움 ' + (R.kb / 1024).toFixed(1) + 'MB — 크롬북에서 여는 데 오래 걸릴 수 있음');
  for (const n of R.notes || []) snag.push(n);
  if (R.redirect) info.push('열자마자 ' + R.redirect + ' 로 넘어감');
  if ((R.outside || []).length) cant.push('바깥 주소 ' + R.outside.map((h) => h.replace(' (코드·자료)', '')).filter((h, i, a) => a.indexOf(h) === i).join(', ') + ' 은(는) 부르지 않고 봄');
  const txt = (f.text || '') + (e.text || '');
  if (/모델을 불러오지 못|모델 서버/.test(txt + (R.logs || []).join(' '))) (R.offline ? cant : snag).push(R.offline ? '바깥을 막으면 인식 모델을 못 받아 시작이 안 됨 — 학교망이 막는 곳에서는 이 화면이 멈춘다' : '인식 모델을 불러오지 못함');
  else if (f.video || /카메라|camera/i.test(txt)) cant.push('카메라로 몸·손을 알아보는지는 못 봄 (가짜 카메라)');
  R.stop = stop; R.snag = snag; R.cant = cant; R.info = info.join(' · ') || undefined;
  R.verdict = stop.length ? 'stop' : snag.length ? 'snag' : 'pass';
  return R;
}

/* ── 7. 돌리기 ───────────────────────────────────────────────────────────── */
async function main() {
  if (flag('rejudge')) {
    const W = JSON.parse(fs.readFileSync(path.join(OUT, 'walk.json'), 'utf8'));
    for (const r of W.results) { const m = (r.snag || []).concat(r.notes || []).map((t) => /열자마자 다른 곳으로 감 → (.+)/.exec(t)).find(Boolean); if (m) { r.redirect = m[1]; r.notes = (r.notes || []).filter((t) => !/열자마자/.test(t)); } judge(r); }
    W.sum = { stop: W.results.filter((r) => r.verdict === 'stop').length, snag: W.results.filter((r) => r.verdict === 'snag').length, pass: W.results.filter((r) => r.verdict === 'pass').length };
    fs.writeFileSync(path.join(OUT, 'walk.json'), JSON.stringify(W, null, 1));
    console.log(`다시 판정 — ${W.results.length}화면 · 막힘 ${W.sum.stop} · 걸림 ${W.sum.snag} · 통과 ${W.sum.pass}`); return;
  }
  const urls = pick();
  if (!urls.length) { console.log('볼 화면이 없음'); return; }
  if (flag('list')) { console.log(urls.join('\n') + '\n— ' + urls.length + '화면 (걷지 않고 목록만)'); return; }
  fs.mkdirSync(SHOTS, { recursive: true });
  let pw; try { pw = require('playwright-core'); } catch (e) { pw = require(process.env.KEDU_PW || 'playwright'); }
  const exe = process.env.KEDU_CHROME || ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'].find((p) => fs.existsSync(p));
  const srv = await serve(); const base = 'http://127.0.0.1:' + srv.address().port;
  const linux = process.platform === 'linux';
  const argv = ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required', '--mute-audio',
    '--disable-background-networking', '--disable-sync', '--disable-component-update', '--no-first-run', '--disable-default-apps', '--disable-features=Translate,OptimizationHints,MediaRouter',
    ...(linux ? ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] : [])];   // 리눅스(화면 없는 곳)만 소프트웨어 그래픽
  let browser = null;
  for (const how of [exe && { executablePath: exe }, { channel: 'chrome' }, { channel: 'msedge' }].filter(Boolean)) {
    try { browser = await pw.chromium.launch({ ...how, headless: true, args: argv }); break; } catch (e) {}
  }
  if (!browser) { console.error('크롬(또는 엣지)을 못 찾음 — KEDU_CHROME 에 chrome.exe 자리를 적어 주세요'); srv.close(); process.exit(2); }
  const results = []; let i = 0; const t0 = Date.now();
  async function worker() {
    while (i < urls.length) {
      const url = urls[i++];
      const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1, locale: 'ko-KR', permissions: ['camera', 'microphone'], hasTouch: false });
      let R; const guard = setTimeout(() => ctx.close().catch(() => {}), CFG.pageBudget);
      try { R = await walkOne(ctx, base, url); } catch (e) { R = judge({ url, name: '', kind: 'page', errors: ['검수 중 멈춤: ' + String(e.message || e).split('\n')[0].slice(0, 120)], missing: [], logs: [], outside: [], steps: [], notes: [], shots: [], kb: 0 }); }
      clearTimeout(guard); await ctx.close().catch(() => {});
      results.push(R);
      console.log(({ stop: '🔴', snag: '🟡', pass: '🟢' })[R.verdict] + ' ' + url + (R.stop[0] ? '  — ' + R.stop[0] : R.snag[0] ? '  — ' + R.snag[0] : ''));
    }
  }
  await Promise.all(Array.from({ length: Math.min(JOBS, urls.length) }, worker));
  await browser.close(); srv.close();
  if (flag('merge')) { try { const old = JSON.parse(fs.readFileSync(path.join(OUT, 'walk.json'), 'utf8')).results; const got = new Set(results.map((r) => r.url)); for (const r of old) if (!got.has(r.url)) results.push(r); } catch (e) {} }
  results.sort((a, b) => a.url.localeCompare(b.url));
  let commit = ''; try { commit = execSync('git rev-parse --short HEAD', { cwd: ROOT }).toString().trim(); } catch (e) {}
  const sum = { stop: results.filter((r) => r.verdict === 'stop').length, snag: results.filter((r) => r.verdict === 'snag').length, pass: results.filter((r) => r.verdict === 'pass').length };
  fs.writeFileSync(path.join(OUT, 'walk.json'), JSON.stringify({ at: new Date().toISOString(), commit, online: ONLINE, viewport: CFG.viewport, sum, results }, null, 1));
  console.log(`\n걷기 끝 — ${results.length}화면 · 막힘 ${sum.stop} · 걸림 ${sum.snag} · 통과 ${sum.pass} (${Math.round((Date.now() - t0) / 1000)}초)`);
}
main().catch((e) => { console.error(e); process.exit(1); });
