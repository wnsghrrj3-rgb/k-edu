// 화면 찍기(헤드리스 크롬, 서버 없이 파일을 바로 띄움 · ?shot)
//   node special/scenes/haircut/tools/shot.mjs <out_dir> [이름=쿼리@초[:tap] …]   예: start=sense=high@1  seat=sense=high&seat@4  go=mode=explain@9:chair(가 볼 곳 이름: chair · tools · sofa · door) · :intro 는 설명 판
//   환경 변수: VIEW=1600x900 · CAM=x,y,z,lx,ly,lz(블렌더 좌표로 카메라를 옮겨 찍는다) · PLAYWRIGHT=<모듈 경로>
import { createRequire } from 'node:module';
import { readFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../..');
const out = process.argv[2]; await mkdir(out, { recursive: true });
const jobs = process.argv.slice(3); if (!jobs.length) jobs.push('mirror=@4');
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.css': 'text/css' };
const browser = await pw.chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const [VW, VH] = (process.env.VIEW || '1600x900').split('x').map(Number);
for (const job of jobs) {
  const [name, rest = ''] = job.split('='), eq = job.indexOf('='), spec = eq < 0 ? '' : job.slice(eq + 1);
  const [query, tail = '0'] = spec.split('@'), [sec, act] = tail.split(':'); void rest;
  const page = await browser.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1 });
  await page.route('**/*', async (route) => {
    const p = decodeURIComponent(new URL(route.request().url()).pathname).replace(/\/$/, '/index.html');
    try { await route.fulfill({ body: await readFile(path.join(root, p)), contentType: TYPES[path.extname(p)] || 'application/octet-stream' }); } catch { await route.fulfill({ status: 404, body: 'nope' }); }
  });
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('  [콘솔]', m.text().slice(0, 600)); });
  page.on('pageerror', (e) => console.log('  [오류]', e.message.slice(0, 900)));
  const t0 = Date.now();
  await page.goto(`http://sp.test/special/scenes/haircut/?shot&${query}`);
  await page.waitForFunction(() => document.title === 'ready', null, { timeout: 240000 });
  await page.evaluate(([sec, act, cam]) => { const S = window.__s; if (act === 'intro') { document.getElementById('intro').hidden = false; document.getElementById('intro').classList.remove('off'); } else if (act) S.scene.go(act); S.run(+sec || 0.05);
    if (cam) { const c = cam.split(',').map(Number); S.scene.camera.position.set(c[0], c[2], -c[1]); S.scene.camera.lookAt(c[3], c[5], -c[4]); S.scene.camera.updateMatrixWorld(); S.scene.render(); } }, [sec, act, process.env.CAM || '']);
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(out, name + '.jpg'), type: 'jpeg', quality: 88, timeout: 240000 });
  console.log('찍음', name, ((Date.now() - t0) / 1000).toFixed(0) + '초', await page.evaluate(() => JSON.stringify({ q: window.__s.scene.quality, tris: window.__s.scene.renderer.info.render.triangles, calls: window.__s.scene.renderer.info.render.calls })));
  await page.close();
}
await browser.close();
