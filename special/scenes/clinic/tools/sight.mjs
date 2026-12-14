// 잘 보이는 화면 검사: 누를 곳(문 · 접수 선생님 · 의자 · 진찰실 문 · 둥근 의자 · 나오는 문 · 약 종이)의 자리 · 크기 · 가림을 잰다.
//   PLAYWRIGHT=<감쌈 경로> [GPU=1] node special/scenes/clinic/tools/sight.mjs
// 통과: 가운데에서 화면 너비의 15% 안 · 화면 높이의 12% 이상 · 카메라에서 쏜 선이 다른 것에 먼저 닿지 않음. 크기 셋에서.
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../..');
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.css': 'text/css' };
const AIMS = [['door', '들어가는 문'], ['clerk', '접수 선생님'], ['chair', '기다리는 의자'], ['exam', '진찰실 문'], ['stool', '둥근 의자'], ['exam', '나오는 문'], ['slip', '약 종이']];
let bad = 0;
for (const size of ['1920x1080', '1366x768', '1024x768']) {
  const [w, h] = size.split('x').map(Number);
  const browser = await pw.chromium.launch({ headless: true, args: process.env.GPU ? ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.route('http://sp.test/**', async (route) => { let p = decodeURIComponent(new URL(route.request().url()).pathname); if (p.endsWith('/')) p += 'index.html';
    try { await route.fulfill({ body: await readFile(path.join(root, p)), contentType: TYPES[path.extname(p)] || 'application/octet-stream' }); } catch { await route.fulfill({ status: 404, body: 'nope' }); } });
  page.on('pageerror', (e) => console.log('  [오류]', e.message.slice(0, 300)));
  await page.goto('http://sp.test/special/scenes/clinic/?shot&gate=5&mode=child&q=low&waitlen=4&band=3&today=steth');
  await page.waitForFunction(() => document.title === 'ready', null, { timeout: 120000 });
  for (const [aim, name] of AIMS) {
    const r = await page.evaluate(async (aim) => { const S = window.__s, f = S.flow, F = f.state; let g = 0;
      if (f.target() === aim) { f.tap([], true); S.run(0.3, 1 / 30, false); }      // 같은 이름이 두 번 나올 때(진찰실 문) 앞의 것을 지나간다
      while (g++ < 4000 && f.target() !== aim && !F.done) { S.run(0.1, 1 / 30, false); if (f.target() && f.target() !== aim) f.tap([], true); if (g % 200 === 0) await S.rest(); }
      S.run(2.5, 1 / 30, false); S.run(0.05); return f.target() === aim ? { ok: 1, step: F.id, ...S.scene.sight(aim) } : { ok: 0, step: F.id, off: 9, h: 0, blocked: ['?'] }; }, aim);
    const ok = r.ok && r.off <= 0.15 && r.h >= 0.12 && r.blocked.length === 0; if (!ok) bad++;
    console.log(`${ok ? '통과' : '실패'} ${size} ${name}(${r.step}): 가운데에서 ${(r.off * 100).toFixed(1)}% · 높이 ${(r.h * 100).toFixed(1)}% · 가림 ${r.blocked.length ? r.blocked.join('+') : '없음'}`);
  }
  await browser.close();
}
console.log(bad ? `실패 ${bad}` : '모두 통과');
process.exit(bad ? 1 : 0);
