// 잘 보이는 화면 검사(틀 2 · 차례 설계 v2): 누를 것마다 자리 · 크기 · 가림을 재고, 자르는 동안 거울 속에 아이와 미용사가 가리지 않고 보이는지 잰다.
//   PLAYWRIGHT=<감쌈 경로> [GPU=1] node special/scenes/haircut/tools/sight.mjs
// 통과: 가운데에서 화면 너비의 15% 안 · 화면 높이의 12% 이상 · 카메라에서 쏜 선이 다른 것에 먼저 닿지 않음. 거울 속 얼굴은 거울 안에 있고 가리는 것이 없음. 크기 셋에서.
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../..');
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.css': 'text/css' };
// [단계, 낱 일, 부르는 이름]
const AIMS = [['greet', 0, '문'], ['greet', 1, '미용사(인사)'], ['wait', 0, '기다리는 의자'], ['sit', 0, '미용 의자'], ['cape', 0, '가운'], ['spray', 0, '분무기'], ['cut', 0, '가위'], ['clip', 0, '이발기'], ['bye', 0, '가운(털기)'], ['bye', 1, '거울 속의 나'], ['bye', 2, '미용사(인사)']];
let bad = 0;
for (const size of ['1920x1080', '1366x768', '1024x768']) {
  const [w, h] = size.split('x').map(Number);
  const browser = await pw.chromium.launch({ headless: true, args: process.env.GPU ? ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.route('http://sp.test/**', async (route) => { let p = decodeURIComponent(new URL(route.request().url()).pathname); if (p.endsWith('/')) p += 'index.html';
    try { await route.fulfill({ body: await readFile(path.join(root, p)), contentType: TYPES[path.extname(p)] || 'application/octet-stream' }); } catch { await route.fulfill({ status: 404, body: 'nope' }); } });
  page.on('pageerror', (e) => console.log('  [오류]', e.message.slice(0, 300)));
  await page.goto('http://sp.test/special/scenes/haircut/?shot&mode=child&q=low&do=both&turn=1&band=8');
  await page.waitForFunction(() => document.title === 'ready', null, { timeout: 120000 });
  for (const [id, sub, name] of AIMS) {
    const r = await page.evaluate(([id, sub]) => { const S = window.__s, f = S.flow; const ok = S.to(id, sub); S.run(4); const a = f.aim(); return ok && a ? { ok: true, aim: a, ...S.scene.sight(a) } : { ok: false, off: 9, h: 0, blocked: ['?'] }; }, [id, sub]);
    const ok = r.ok && r.off <= 0.15 && r.h >= 0.12 && r.blocked.length === 0; if (!ok) bad++;
    console.log(`${ok ? '통과' : '실패'} ${size} ${name}: 가운데에서 ${(r.off * 100).toFixed(1)}% · 높이 ${(r.h * 100).toFixed(1)}% · 가림 ${r.blocked.length ? r.blocked.join('+') : '없음'}`);
    if (id === 'cut' || id === 'clip') {      // 자르는 동안: 거울 속의 아이와 미용사
      const m = await page.evaluate(() => { const S = window.__s; S.flow.tap([], true); let g = 0; while (g++ < 300 && !S.flow.state.band) S.run(0.1); S.run(3); return { band: !!S.flow.state.band, kid: S.scene.mirrorSight(S.scene.kid), sty: S.scene.mirrorSight(S.scene.sty) }; });
      for (const [k, who] of [['kid', '아이'], ['sty', '미용사']]) { const v = m[k], good = m.band && v.inMirror && v.blocked.length === 0 && v.h >= 0.04; if (!good) bad++;
        console.log(`${good ? '통과' : '실패'} ${size} ${name}로 자르는 동안 거울 속의 ${who}: 거울 안 ${v.inMirror ? '예' : '아니오'} · 얼굴 높이 ${(v.h * 100).toFixed(1)}% · 가림 ${v.blocked.length ? v.blocked.join('+') : '없음'}`); }
    }
  }
  await browser.close();
}
console.log(bad ? `실패 ${bad}` : '모두 통과');
process.exit(bad ? 1 : 0);
