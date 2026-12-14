// 진짜 누르기로 처음부터 끝까지(확인용 길을 쓰지 않는다: 마우스로 화면을 누른다).
//   PLAYWRIGHT=<감쌈 경로> node special/scenes/haircut/tools/play.mjs <out_dir> [base=https://www.keduclass.com] [q=do=both] [size=1366x768] [find=1] [pause=1] [name=run]
//   base 를 주지 않으면 이 폴더의 파일을 바로 띄운다. find=1 이면 곳을 찾아 누른다(눌러야 할 곳의 화면 자리를 누른다).
import { createRequire } from 'node:module';
import { readFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../..');
const out = process.argv[2]; await mkdir(out, { recursive: true });
const A = Object.fromEntries(process.argv.slice(3).map((a) => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.css': 'text/css', '.mp3': 'audio/mpeg' };
const [W, H] = (A.size || '1366x768').split('x').map(Number), name = A.name || 'run', find = A.find === '1';
const browser = await pw.chromium.launch({ headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', '--mute-audio'] });
const page = await browser.newPage({ viewport: { width: W, height: H } });
const errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
page.on('response', (r) => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url().slice(-60)); });
if (!A.base) await page.route('http://sp.test/**', async (route) => { let p = decodeURIComponent(new URL(route.request().url()).pathname); if (p.endsWith('/')) p += 'index.html';
  try { await route.fulfill({ body: await readFile(path.join(root, p)), contentType: TYPES[path.extname(p)] || 'application/octet-stream' }); } catch { await route.fulfill({ status: 404, body: 'nope' }); } });
const url = `${A.base || 'http://sp.test'}/special/scenes/haircut/${A.q ? '?' + A.q : ''}`;
const t0 = Date.now(), sec = () => ((Date.now() - t0) / 1000).toFixed(1);
await page.goto(url, { waitUntil: 'commit' });
await page.waitForFunction(() => { const p = document.getElementById('poster'); return p && p.complete && p.naturalWidth > 0; }, null, { timeout: 30000 }); const tPoster = sec();
await page.waitForFunction(() => document.body.classList.contains('live') && window.__hc, null, { timeout: 120000 }); const tLive = sec();
const st = () => page.evaluate(() => window.__hc());
const shot = (n) => page.screenshot({ path: path.join(out, `${name}_${n}.jpg`), type: 'jpeg', quality: 82 });
const log = [`주소 ${url} · ${W}x${H} · 먼저 깐 그림 ${tPoster}초 · 장면 ${tLive}초`];
await shot('00_intro');
if ((await st()).intro) { await page.click(`#intro [data-m="${A.mode || 'child'}"]`); await page.waitForTimeout(1200); }
let last = '', taps = 0, dead = 0, paused = 0, n = 1, meetMin = {}, bandShot = '';
const key = (s) => `${s.id}.${s.sub}`;
while (Date.now() - t0 < (+A.max || 420) * 1000) {
  const s = await st();
  if (s.done && s.end) break;
  if (key(s) !== last && !s.busy) { last = key(s); await page.waitForTimeout(700); await shot(String(n++).padStart(2, '0') + '_' + s.id + s.sub); log.push(`${sec()}초 ${s.id} ${s.sub}: 누를 곳 ${s.aim}`); }
  if (s.choosing) { await page.click(`#choose button:nth-child(${A.choose === 'no' ? 2 : 1})`); log.push(`${sec()}초 고르기: ${A.choose === 'no' ? '여기까지' : '기계로'}`); await page.waitForTimeout(600); continue; }
  if (s.band != null) {
    if (bandShot !== s.id && s.band > 0.3) { bandShot = s.id; await shot(String(n++).padStart(2, '0') + '_' + s.id + '_band'); }
    if (A.pause !== '0' && paused < 1 && s.band > 0.35) {      // 「잠깐만요」: 멈추고, 다시 누르면 이어진다
      await page.click('#pause'); await page.waitForTimeout(1500); const a = await st(); await page.waitForTimeout(2500); const b = await st(); await shot(String(n++).padStart(2, '0') + '_pause');
      await page.click('#pause'); await page.waitForTimeout(2500); const c = await st(); paused++;
      log.push(`${sec()}초 「잠깐만요」: 멈춤 ${a.paused} · 멈춘 동안 띠 ${a.band}→${b.band} · 도구와 머리 사이 ${s.toolAt}→${b.toolAt} · 다시 누른 뒤 멈춤 ${c.paused} · 띠 ${c.band} · 센 횟수 ${c.pauses}`);
      if (!(a.paused && a.band === b.band && !c.paused && c.band > b.band)) errs.push('잠깐만요가 멈추고 이어지지 않음');
    }
    await page.waitForTimeout(500); continue;
  }
  if (s.busy || s.waiting) { await page.waitForTimeout(350); continue; }
  if (s.meet === 'ready' && !(s.id in meetMin)) {      // 누르기 전에는 도구가 머리로 가지 않는다: 3초 동안 지켜본다
    let mn = 9; for (let i = 0; i < 6; i++) { await page.waitForTimeout(500); const v = await st(); if (v.toolAt != null) mn = Math.min(mn, v.toolAt); } meetMin[s.id] = mn;
    log.push(`${sec()}초 ${s.id}: 누르기 전 3초 동안 도구와 머리 사이 가장 가까울 때 ${mn}m`); if (mn < 0.3) errs.push(`${s.id}: 누르기 전에 도구가 머리로 감`);
  }
  const before = JSON.stringify([s.id, s.sub, s.busy, s.roam, s.kid]);
  const at = find && s.aimAt ? s.aimAt : [Math.round(W * 0.5), Math.round(H * 0.56)];
  await page.mouse.click(Math.max(5, Math.min(W - 5, at[0])), Math.max(5, Math.min(H - 5, at[1]))); taps++;
  await page.waitForTimeout(600); const s2 = await st();
  if (JSON.stringify([s2.id, s2.sub, s2.busy, s2.roam, s2.kid]) === before) { dead++; if (dead > 12) { errs.push(`눌러도 나아가지 않음: ${key(s)}`); break; } } else dead = 0;
}
await page.waitForTimeout(1500); const e = await st(); await shot(String(n++).padStart(2, '0') + '_end');
const runs = await page.evaluate(() => { try { for (const k of Object.keys(sessionStorage)) { const v = JSON.parse(sessionStorage.getItem(k)); if (v && v.runs) return v.runs.filter((r) => r.scene === 'haircut').map((r) => ({ steps: r.steps.map((x) => x.id + ':' + x.help + (x.pauses ? '(잠깐 ' + x.pauses + ')' : '')).join(' '), machine: r.machine, pauses: r.pauses, level: r.level })); } } catch (_) {} return null; });
log.push(`${sec()}초 끝: 다 함 ${e.done} · 끝 화면 ${e.end} · 누른 횟수 ${taps} · 헛누름 ${dead} · 단계 수 ${e.steps} · 「잠깐만요」 ${e.pauses}`, '기록: ' + JSON.stringify(runs), errs.length ? '문제: ' + [...new Set(errs)].join(' / ') : '문제 없음');
console.log(log.join('\n'));
await browser.close(); process.exit(e.done && e.end && !errs.length ? 0 : 1);
