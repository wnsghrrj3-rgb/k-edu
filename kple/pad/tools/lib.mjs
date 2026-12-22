/* 모둠 놀이판 도구가 같이 쓰는 것 — 로컬 서버(걷기와 같은 방식: 폴더는 / 로 끝나야 열림) · 크롬 띄우기 · 그림 견주기.
 * 올라간 주소에서 보려면 --base=https://www.keduclass.com  (없으면 이 폴더를 로컬 서버로 연다) */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
export const HANDOFF = path.resolve(ROOT, '../handoff');
export const args = process.argv.slice(2);
export const flag = n => args.includes('--' + n);
export const opt = (n, d) => { const a = args.find(x => x.startsWith('--' + n + '=')); return a ? a.slice(n.length + 3) : d; };
export const words = args.filter(a => !a.startsWith('--'));
const MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', wasm: 'application/wasm', glb: 'model/gltf-binary', task: 'application/octet-stream', mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', woff2: 'font/woff2' };
export function serve(){ return new Promise(res => { const srv = http.createServer((q, r) => { let p; try { p = decodeURIComponent(q.url.split('?')[0]); } catch (e) { r.writeHead(400); return r.end(); }
  let f = path.join(ROOT, p); if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); } let st = null; try { st = fs.statSync(f); } catch (e) {}
  if (st && st.isDirectory()) { if (!p.endsWith('/')) { r.writeHead(308, { Location: p + '/' }); return r.end(); } f = path.join(f, 'index.html'); st = null; try { st = fs.statSync(f); } catch (e) {} }
  if (!st || !st.isFile()) { r.writeHead(404, { 'Content-Type': 'text/plain' }); return r.end('404'); }
  r.writeHead(200, { 'Content-Type': MIME[path.extname(f).slice(1).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store', 'Content-Length': st.size }); fs.createReadStream(f).pipe(r); });
  srv.listen(0, '127.0.0.1', () => res(srv)); }); }
/** { base, browser, close } — base 는 --base 가 있으면 그것, 없으면 로컬 서버 */
export async function open({ fakeCam = true } = {}){ let pw; try { pw = require('playwright-core'); } catch (e) { pw = require(process.env.KEDU_PW || 'playwright'); }
  const exe = process.env.KEDU_CHROME || ['/opt/pw-browsers/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'].find(p => { try { return fs.statSync(p).isFile(); } catch (e) { return false; } });
  const linux = process.platform === 'linux';
  const argv = [...(fakeCam ? ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] : []), '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--disable-background-networking', '--no-first-run', ...(linux ? ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] : [])];
  let browser = null; for (const how of [exe && { executablePath: exe }, {}, { channel: 'chrome' }, { channel: 'msedge' }].filter(Boolean)) { try { browser = await pw.chromium.launch({ ...how, headless: true, args: argv }); break; } catch (e) {} }
  if (!browser) { console.error('크롬을 못 찾음 — KEDU_CHROME 에 자리를 적어 주세요'); process.exit(2); }
  let srv = null, base = opt('base', ''); if (!base) { srv = await serve(); base = 'http://127.0.0.1:' + srv.address().port; }
  return { base: base.replace(/\/$/, ''), local: !!srv, browser, close: async () => { await browser.close().catch(() => {}); if (srv) srv.close(); } }; }
/** 쪽 하나를 열고 콘솔 오류 · 요청 수를 센다 */
export async function page(browser, { width = 1280, height = 800, touch = false, dsf = 1 } = {}){ const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dsf, locale: 'ko-KR', hasTouch: touch, permissions: ['camera'] }); const pg = await ctx.newPage();
  const log = { errors: [], requests: 0, failed: [] };
  pg.on('console', m => { if (m.type() === 'error') log.errors.push(m.text().slice(0, 200)); }); pg.on('pageerror', e => log.errors.push('쪽 오류: ' + String(e.message).slice(0, 200)));
  pg.on('request', () => log.requests++); pg.on('requestfailed', q => log.failed.push(q.url().slice(0, 120))); pg.on('response', r => { if (r.status() >= 400) log.failed.push(r.status() + ' ' + r.url().slice(0, 120)); });
  return { ctx, pg, log }; }
/** 두 PNG 가 얼마나 다른가(0~1) — 쪽 안의 캔버스로 견준다. 크기가 다르면 1 */
export async function diffPng(pg, a, b){ return pg.evaluate(async ([A, B]) => { const im = s => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = 'data:image/png;base64,' + s; }); const [x, y] = await Promise.all([im(A), im(B)]); if (x.width !== y.width || x.height !== y.height) return 1;
  const px = i => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; }; const p = px(x), q = px(y); let n = 0; for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 48) n++; return n / (p.length / 4); }, [a.toString('base64'), b.toString('base64')]); }
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const shotDir = name => { const d = path.join(HANDOFF, 'kple/pad/shots', name); fs.mkdirSync(d, { recursive: true }); return d; };
/* ── 놀이를 여는 주소 · 손가락 넣기(크롬 원격 조종의 터치) · 기다리기 */
export const gameUrl = (name, q = '') => `/kple/pad/${name === 'blank' ? '_blank' : name}/${q ? '?' + q : ''}`;
export async function fingers(pg){ const cdp = await pg.context().newCDPSession(pg); const live = new Map();
  const send = type => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...live.entries()].map(([id, p]) => ({ x: Math.round(p.x), y: Math.round(p.y), id, radiusX: 8, radiusY: 8, force: 1 })) });
  return { async down(id, x, y){ live.set(id, { x, y }); await send(live.size === 1 ? 'touchStart' : 'touchStart'); }, async move(id, x, y){ live.set(id, { x, y }); await send('touchMove'); }, async up(id){ live.delete(id); await send(live.size ? 'touchEnd' : 'touchEnd'); },
    /** 여러 손가락을 한꺼번에: steps 번에 나눠 옮긴다. to = { id: [x, y] } */ async glide(to, steps = 6, ms = 16){ const from = new Map([...live.entries()].map(([id, p]) => [id, { ...p }])); for (let i = 1; i <= steps; i++) { for (const id in to) { const a = from.get(+id), b = to[id]; live.set(+id, { x: a.x + (b[0] - a.x) * i / steps, y: a.y + (b[1] - a.y) * i / steps }); } await send('touchMove'); await sleep(ms); } } }; }
export async function until(pg, fn, ms = 20000, arg){ const t0 = Date.now(); for (;;) { const v = await pg.evaluate(fn, arg).catch(() => null); if (v) return v; if (Date.now() - t0 > ms) return null; await sleep(60); } }
/** 자리 잡기를 손가락 둘로 통과한다(손 대는 자리를 누르고 있기) → 한 판이 시작될 때까지 */
export async function sitDown(pg, F, sides = [0, 1]){ await until(pg, () => window.__pad && window.__pad.S.phase === 'seat' && document.querySelector('.pad-palm')); const pts = await pg.evaluate(() => [...document.querySelectorAll('.pad-seat .pad-palm')].map(e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }));
  for (const s of sides) await F.down(90 + s, pts[s][0], pts[s][1]); await until(pg, () => window.__pad.S.full[0] && window.__pad.S.full[1] || window.__pad.S.phase !== 'seat', 8000); for (const s of sides) await F.up(90 + s); return until(pg, () => window.__pad.S.phase === 'play', 15000); }
export const centerOf = (pg, sel) => pg.evaluate(s => { const e = typeof s === 'string' ? document.querySelector(s) : null; if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
