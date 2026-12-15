// 확인 도구가 같이 쓰는 것. 화면 없는 크롬(시스템 크롬, 소리는 끈다).
//   PLAYWRIGHT=$(cygpath -m ~/.pw/shim.cjs) node special/go/tools/g1.mjs [base=http://localhost:8790] [out=special/shots_go]
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const here = path.dirname(fileURLToPath(import.meta.url));
export const A = Object.fromEntries(process.argv.slice(2).filter((a) => a.includes('=')).map((a) => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
export const base = (A.base || 'http://localhost:8790').replace(/\/$/, '');
export const URL0 = base + '/special/go/';
export const out = path.resolve(A.out || path.join(here, '../../shots_go'));
await mkdir(out, { recursive: true });
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
export const SIZES = { phone: [390, 844], small: [360, 740], tablet: [820, 1180], land: [844, 390] };
export const bad = [];
export const say = (ok, t) => { console.log((ok ? '통과 ' : '실패 ') + t); if (!ok) bad.push(t); return ok; };
let browser;
export async function open(size = 'phone', { ctx: copts = {}, url = URL0 } = {}) {
  browser ||= await pw.chromium.launch({ headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
  const [w, h] = SIZES[size] || size;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: w < 900, isMobile: false, locale: 'ko-KR', ...copts });
  const page = watch(await ctx.newPage());
  if (url) { await page.goto(url, { waitUntil: 'load' }); await page.waitForFunction(() => window.__go?.ready, null, { timeout: 30000 }); }
  return { ctx, page };
}
export function watch(page) {
  page.errs = [];
  page.on('pageerror', (e) => page.errs.push('오류 ' + e.message.slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) page.errs.push('콘솔 ' + m.text().slice(0, 200)); });
  page.on('requestfailed', (r) => { if (!/favicon/.test(r.url()) && !page.offline) page.errs.push('못 받음 ' + r.url().replace(base, '')); });
  page.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) page.errs.push(r.status() + ' ' + r.url().replace(base, '')); });
  return page;
}
export const st = (page) => page.evaluate(() => window.__go.state());
export const shot = (page, n) => page.screenshot({ path: path.join(out, n + '.jpg'), type: 'jpeg', quality: 80 });
export async function done() { await browser?.close(); console.log(bad.length ? `\n실패 ${bad.length}:\n- ` + bad.join('\n- ') : '\n모두 통과'); process.exit(bad.length ? 1 : 0); }
// 누르는 자리의 크기: 화면에 보이는 단추 · 카드 가운데 64px 보다 작은 것
export const small = (page, sel = 'button, a, input, textarea') => page.evaluate((sel) => [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); if (!r.width || !r.height || e.closest('[hidden]')) return false; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none') return false; return Math.min(r.width, r.height) < 63.5 && !e.closest('.wordlink'); }).map((e) => `${e.tagName.toLowerCase()} 「${(e.getAttribute('aria-label') || e.textContent).trim().slice(0, 14)}」 ${Math.round(e.getBoundingClientRect().width)}×${Math.round(e.getBoundingClientRect().height)}`), sel);
// 누르는 것이 모두 아래 2/3 에 있는지(위 1/3 에 걸친 것)
export const upper = (page, sel) => page.evaluate((sel) => { const H = innerHeight; return [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return r.height && r.top < H / 3 - 1; }).map((e) => (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 14)); }, sel);
