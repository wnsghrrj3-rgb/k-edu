// 화면 찍기(헤드리스 크롬, 서버 없이 파일을 바로 띄움 · ?shot)
//   PLAYWRIGHT=<모듈 경로> node special/move/copy/tools/shot.mjs <out_dir> [이름=쿼리@초[:실행할 글] …]
//   예: one=sense=high@2   up=demo=open@3   run="@4:S.place.play('lead')"
//   환경 변수: VIEW=1600x900 · CAM=x,y,z,lx,ly,lz
import { createRequire } from 'node:module';
import { readFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../..');
const out = process.argv[2]; await mkdir(out, { recursive: true });
const jobs = process.argv.slice(3); if (!jobs.length) jobs.push('one=@2');
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.css': 'text/css', '.wasm': 'application/wasm' };
const browser = await pw.chromium.launch({ headless: true, executablePath: process.env.CHROME || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const [VW, VH] = (process.env.VIEW || '1600x900').split('x').map(Number);
for (const job of jobs) {
  const eq = job.indexOf('='), name = job.slice(0, eq), spec = job.slice(eq + 1), at = spec.indexOf('@');
  const query = at < 0 ? spec : spec.slice(0, at), tail = at < 0 ? '0' : spec.slice(at + 1), c = tail.indexOf(':'), sec = c < 0 ? tail : tail.slice(0, c), code = c < 0 ? '' : tail.slice(c + 1);
  const page = await browser.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1 });
  await page.route('**/*', async (route) => {
    const p = decodeURIComponent(new URL(route.request().url()).pathname).replace(/\/$/, '/index.html');
    try { await route.fulfill({ body: await readFile(path.join(root, p)), contentType: TYPES[path.extname(p)] || 'application/octet-stream' }); } catch { await route.fulfill({ status: 404, body: 'nope' }); }
  });
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('  [콘솔]', m.text().slice(0, 600)); });
  page.on('pageerror', (e) => console.log('  [오류]', e.message.slice(0, 900)));
  const t0 = Date.now();
  await page.goto(`http://sp.test/special/move/copy/?shot&${query}`);
  await page.waitForFunction(() => document.title === 'ready', null, { timeout: 240000 });
  const info = await page.evaluate(async ([sec, code, cam]) => { const S = window.__s; let r = '';
    // 「글」은 ; 로 나눈 토막을 차례로 돌린다. 토막 앞의 숫자> 는 그 전에 흘릴 시간(초)
    for (const part of (code ? code.split(';;') : [])) { const m = part.match(/^([\d.]+)>(.*)$/s); if (m) S.run(+m[1]); const v = await (new Function('S', 'return (' + (m ? m[2] : part) + ')'))(S); if (v !== undefined) r += ' ' + JSON.stringify(v); }
    S.run(+sec || 0.05);
    if (cam) { const c = cam.split(',').map(Number), k = S.place.camera; k.position.set(c[0], c[1], c[2]); k.lookAt(c[3], c[4], c[5]); k.updateMatrixWorld(); S.stage.render(); }
    return r + ' ' + S.place.info(); }, [sec, code, process.env.CAM || '']);
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(out, name + '.jpg'), type: 'jpeg', quality: 88, timeout: 240000 });
  console.log('찍음', name, ((Date.now() - t0) / 1000).toFixed(0) + '초', info);
  await page.close();
}
await browser.close();
