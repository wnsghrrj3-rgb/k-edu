// 잘 보이는 화면 검사(설계 5.3): 겨냥하는 단계마다 겨냥할 것의 자리 · 크기 · 가림을 잰다. 눈으로만 보지 않는다.
//   PLAYWRIGHT=<감쌈 경로> [GPU=1] node special/scenes/store/tools/sight.mjs [view=clear|eye] [item=<물건>|all] [sizes=1920x1080,1366x768,1024x768]
//   item 은 물건 이름(milk_choco …)이나 옛 열쇠(milk · water · snack). all 이면 살 수 있는 물건(assets/items.json) 모두를 차례로 본다
// 장면을 처음부터 그대로 돌려(쪽지 → 문 → 걷기 → 서기) 그 단계의 화면에서 잰다. tools/make_items.mjs 가 자리를 잡을 때 쓴 것과 같은 자(scene.sight)다
// 통과: 가운데에서 화면 너비의 15% 안(off ≤ 0.15) · 화면 높이의 12% 이상(h ≥ 0.12) · 카메라에서 가운데와 네 모서리로 쏜 선이 다른 것에 먼저 닿지 않음(blocked 없음). 크기 셋에서.
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../..');
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const args = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=')));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.css': 'text/css' };
const STEPS = [[3, '', '찾기'], [4, '', '집기'], [7, '', '올려놓기'], [8, 'card', '계산']];
const items = args.item === 'all' ? Object.keys(JSON.parse(await readFile(path.join(here, '../assets/items.json'), 'utf8'))) : [args.item || 'milk'];
let bad = 0;
for (const size of (args.sizes || '1920x1080,1366x768,1024x768').split(',')) {
  const browser = await pw.chromium.launch({ headless: true, args: process.env.GPU ? ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const [w, h] = size.split('x').map(Number);
  for (const item of items) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.route('http://sp.test/**', async (route) => { let p = decodeURIComponent(new URL(route.request().url()).pathname); if (p.endsWith('/')) p += 'index.html';
      try { await route.fulfill({ body: await readFile(path.join(root, p)), contentType: TYPES[path.extname(p)] || 'application/octet-stream' }); } catch { await route.fulfill({ status: 404, body: 'nope' }); } });
    page.on('pageerror', (e) => console.log('  [오류]', e.message.slice(0, 300)));
    await page.goto(`http://sp.test/special/scenes/store/?shot&mode=child&q=low&view=${args.view || 'clear'}&item=${item}`);
    await page.waitForFunction(() => document.title === 'ready', null, { timeout: 90000 });
    for (const [n, sub, name] of STEPS) {
      const r = await page.evaluate(([n, sub]) => { const S = window.__s, F = S.scene.flow.state; let g = 0;
        const there = () => F.step > n || (F.step === n && (!sub || F.sub === sub));
        while (g++ < 8000 && !there()) { S.run(0.1); if (!there() && !F.busy && !S.scene.kid.path) S.easeTap(); }
        g = 0; while (g++ < 600 && (F.busy || S.scene.kid.path)) S.run(0.1); S.run(6);
        return { step: F.step, sub: F.sub, item: S.scene.flow.cur.id, ...S.scene.sight(S.scene.flow.aims[n]()) }; }, [n, sub]);
      const ok = r.step === n && r.off <= 0.15 && r.h >= 0.12 && r.blocked.length === 0; if (!ok) bad++;
      console.log(`${ok ? '통과' : '실패'} ${size} ${r.item} ${n} ${name}: 가운데에서 ${(r.off * 100).toFixed(1)}% · 높이 ${(r.h * 100).toFixed(1)}% · 가림 ${r.blocked.length ? r.blocked.join('+') : '없음'} · 아이 자리 ${r.kid.join(',')}${r.step !== n ? ' (단계 ' + r.step + ')' : ''}`);
    }
    await page.close();
  }
  await browser.close();
}
console.log(bad ? `실패 ${bad}` : '모두 통과');
process.exit(bad ? 1 : 0);
