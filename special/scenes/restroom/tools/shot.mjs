// 화면 찍기(헤드리스 크롬, 서버 없이 파일을 바로 띄움 · ?shot)
//   node special/scenes/restroom/tools/shot.mjs <out_dir> [이름=쿼리@초 …]   예: da=sense=high@1  low=@1
//   VIEW=1366x768  CAM=x,y,z,lx,ly,lz(블렌더 좌표) 로 크기와 카메라를 바꿔 볼 수 있다
import { createRequire } from 'node:module';
import { readFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../..');
const out = process.argv[2]; await mkdir(out, { recursive: true });
const jobs = process.argv.slice(3); if (!jobs.length) jobs.push('da=@1');
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.css': 'text/css' };
const browser = await pw.chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const [VW, VH] = (process.env.VIEW || '1600x900').split('x').map(Number);
for (const job of jobs) {
  const [name, rest] = [job.slice(0, job.indexOf('=')), job.slice(job.indexOf('=') + 1)];
  const [query, sec = '1'] = rest.split('@');
  const page = await browser.newPage({ viewport: { width: VW, height: VH } });
  await page.route('http://sp.test/**', async (route) => {
    let p = decodeURIComponent(new URL(route.request().url()).pathname); if (p.endsWith('/')) p += 'index.html';
    try { await route.fulfill({ body: await readFile(path.join(root, p)), contentType: TYPES[path.extname(p)] || 'application/octet-stream' }); } catch { await route.fulfill({ status: 404, body: 'nope' }); }
  });
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('  [콘솔]', m.text().slice(0, 600)); });
  page.on('pageerror', (e) => console.log('  [오류]', e.message.slice(0, 900)));
  const t0 = Date.now();
  await page.goto(`http://sp.test/special/scenes/restroom/?shot&${query}`);
  await page.waitForFunction(() => document.title === 'ready', null, { timeout: 240000 });
  await page.evaluate(([sec, cam, refl, ev]) => { const S = window.__s;
    if (cam) { const c = cam.split(',').map(Number); S.scene.cam.pos.set(c[0], c[2], -c[1]); S.scene.cam.look.set(c[3], c[5], -c[4]); }
    if (refl) S.scene.reflU.uReflK.value = +refl;
    if (ev) { const [pre, post] = ev.split('@@'); if (pre) new Function('S', pre)(S.scene); if (post) { S.run(0.1); new Function('S', 'run', post)(S.scene, S.run); } }
    S.run(+sec || 0.05); }, [sec, process.env.CAM || '', process.env.REFL || '', process.env.EVAL || '']);
  await page.waitForTimeout(1600);   // 처음의 가림막이 다 걷힌 뒤에 찍는다
  await page.screenshot({ path: path.join(out, name + '.jpg'), type: 'jpeg', quality: 90, timeout: 240000 });
  console.log('찍음', name, ((Date.now() - t0) / 1000).toFixed(0) + '초', await page.evaluate(() => JSON.stringify({ q: window.__s.scene.quality, tris: window.__s.scene.renderer.info.render.triangles, calls: window.__s.scene.renderer.info.render.calls })));
  await page.close();
}
await browser.close();
