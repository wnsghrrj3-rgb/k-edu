// 화면 찍기(화면 없는 크롬, 서버 없이 파일을 바로 띄움)
//   node special/scenes/garden/tools/shot.mjs <out_dir> 이름=쿼리@코드 …     코드는 window.__s 를 S 로 받아 도는 자바스크립트
//   VIEW=1600x900 · CAM=x,y,z,lx,ly,lz(블렌더 좌표) · FOV= · GPU=1(이 컴퓨터의 그래픽 카드로)
import { createRequire } from 'node:module';
import { readFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../..');
const out = process.argv[2]; await mkdir(out, { recursive: true });
const jobs = process.argv.slice(3);
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.css': 'text/css' };
const browser = await pw.chromium.launch({ headless: true, args: process.env.GPU ? ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const [VW, VH] = (process.env.VIEW || '1600x900').split('x').map(Number);
for (const job of jobs) {
  const name = job.slice(0, job.indexOf('=')), rest = job.slice(job.indexOf('=') + 1), at = rest.indexOf('@'), query = at < 0 ? rest : rest.slice(0, at), code = at < 0 ? '' : rest.slice(at + 1);
  const page = await browser.newPage({ viewport: { width: VW, height: VH } });
  await page.route('http://sp.test/**', async (route) => {
    let p = decodeURIComponent(new URL(route.request().url()).pathname); if (p.endsWith('/')) p += 'index.html';
    try { await route.fulfill({ body: await readFile(path.join(root, p)), contentType: TYPES[path.extname(p)] || 'application/octet-stream' }); } catch { await route.fulfill({ status: 404, body: 'nope' }); }
  });
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning' || m.text().startsWith('#')) console.log('  [콘솔]', m.text().slice(0, 700)); });
  page.on('pageerror', (e) => console.log('  [오류]', e.message.slice(0, 900)));
  const t0 = Date.now();
  await page.goto(`http://sp.test/special/scenes/garden/?shot&${query}`);
  await page.waitForFunction(() => document.title === 'ready', null, { timeout: 300000 });
  const info = await page.evaluate(([code, cam, fov]) => { const S = window.__s; let r = code ? new Function('S', code)(S) : null;
    if (cam) { const c = cam.split(',').map(Number), k = S.scene.camera; if (fov) { k.fov = +fov; k.updateProjectionMatrix(); } k.position.set(c[0], c[2], -c[1]); k.lookAt(c[3], c[5], -c[4]); S.scene.render(); }
    return JSON.stringify({ r, tris: S.scene.renderer.info.render.triangles, calls: S.scene.renderer.info.render.calls }); }, [code, process.env.CAM || '', process.env.FOV || '']);
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(out, name + '.jpg'), type: 'jpeg', quality: 90, timeout: 300000 });
  console.log('찍음', name, ((Date.now() - t0) / 1000).toFixed(0) + '초', info);
  await page.close();
}
await browser.close();
