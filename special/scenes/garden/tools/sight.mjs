// 잘 보이는 화면 검사(장면 자세히 설계 5.1 · 7.1): 파기 · 씨 넣기 · 덮기 · 잡초 · 따기와 도구 걸이에서 겨냥할 것의 자리 · 크기 · 가림을 잰다.
//   PLAYWRIGHT=<감쌈 경로> [GPU=1] node special/scenes/garden/tools/sight.mjs [view=clear|eye] [look=2]
// 통과: 가운데에서 화면 너비의 15% 안 · 화면 높이의 12% 이상 · 카메라에서 쏜 선이 다른 것에 먼저 닿지 않음. 크기 셋에서.
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../..');
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const args = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=')));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.css': 'text/css' };
// [날, 낱 일의 이름, 부르는 이름]
const AIMS = [[1, 'gloves', '도구 걸이'], [1, 'dig', '파기'], [1, 'seed', '씨 넣기'], [1, 'cover', '덮기'], [3, 'weed', '잡초'], [6, 'pick', '따기']];
let bad = 0;
for (const size of ['1920x1080', '1366x768', '1024x768']) {
  const [w, h] = size.split('x').map(Number);
  for (const day of [1, 3, 6]) {
    const browser = await pw.chromium.launch({ headless: true, args: process.env.GPU ? ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.route('http://sp.test/**', async (route) => { let p = decodeURIComponent(new URL(route.request().url()).pathname); if (p.endsWith('/')) p += 'index.html';
      try { await route.fulfill({ body: await readFile(path.join(root, p)), contentType: TYPES[path.extname(p)] || 'application/octet-stream' }); } catch { await route.fulfill({ status: 404, body: 'nope' }); } });
    page.on('pageerror', (e) => console.log('  [오류]', e.message.slice(0, 300)));
    await page.goto(`http://sp.test/special/scenes/garden/?shot&mode=child&q=low&day=${day}&view=${args.view || 'clear'}${args.look ? '&look=' + args.look : ''}`);
    await page.waitForFunction(() => document.title === 'ready', null, { timeout: 120000 });
    for (const [d, say, name] of AIMS.filter((a) => a[0] === day)) {
      const r = await page.evaluate((say) => { const S = window.__s, f = S.flow, F = f.state; let g = 0;
        const there = () => !F.busy && f.nextSub() && f.nextSub().say === say;
        while (g++ < 6000 && !there() && !F.done) { S.run(0.1); if (!there() && !F.busy) f.tap([], true); }
        S.run(5); const a = f.aim(); return a ? { say: f.nextSub().say, ...S.scene.sight(a) } : { say: 'none', off: 9, h: 0, blocked: ['?'], kid: [0, 0] }; }, say);
      const ok = r.say === say && r.off <= 0.15 && r.h >= 0.12 && r.blocked.length === 0; if (!ok) bad++;
      console.log(`${ok ? '통과' : '실패'} ${size} ${d}일째 ${name}: 가운데에서 ${(r.off * 100).toFixed(1)}% · 높이 ${(r.h * 100).toFixed(1)}% · 가림 ${r.blocked.length ? r.blocked.join('+') : '없음'} · 아이 자리 ${r.kid.join(',')}`);
    }
    await browser.close();
  }
}
console.log(bad ? `실패 ${bad}` : '모두 통과');
process.exit(bad ? 1 : 0);
