// 한 번 띄워 놓고 차례로 돌리며 찍기
//   node special/scenes/haircut/tools/seq.mjs <out_dir> <쿼리> 이름@코드 이름@코드 …      코드는 window.__s 를 S 로 받는다. 돌려준 값은 찍은 이름 옆에 적힌다
//   VIEW=1600x900 · GPU=1 · SCALE=0.5(찍는 그림을 줄임)
import { createRequire } from 'node:module';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../..');
const out = process.argv[2], query = process.argv[3], jobs = process.argv.slice(4); await mkdir(out, { recursive: true });
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.css': 'text/css', '.mp3': 'audio/mpeg' };
const browser = await pw.chromium.launch({ headless: true, args: process.env.GPU ? ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const [VW, VH] = (process.env.VIEW || '1600x900').split('x').map(Number);
const page = await browser.newPage({ viewport: { width: VW, height: VH } });
await page.route('http://sp.test/**', async (route) => {
  let p = decodeURIComponent(new URL(route.request().url()).pathname); if (p.endsWith('/')) p += 'index.html';
  try { await route.fulfill({ body: await readFile(path.join(root, p)), contentType: TYPES[path.extname(p)] || 'application/octet-stream' }); } catch { await route.fulfill({ status: 404, body: 'nope' }); }
});
const miss = new Set();
page.on('response', (r) => { if (r.status() >= 400) miss.add(r.url().replace('http://sp.test', '')); });
page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) console.log('  [콘솔]', m.text().slice(0, 500)); });
page.on('pageerror', (e) => console.log('  [오류]', (e.stack || e.message).slice(0, 900)));
await page.goto(`http://sp.test/special/scenes/haircut/?shot&${query}`);
await page.waitForFunction(() => document.title === 'ready', null, { timeout: +process.env.WAIT || 90000 });
let bad = 0;
for (const job of jobs) {
  const at = job.indexOf('@'), name = job.slice(0, at), code = job.slice(at + 1);
  let r; try { r = await page.evaluate((code) => { const S = window.__s; let v = new Function("S", code)(S); if (v instanceof HTMLCanvasElement) v = v.toDataURL("image/jpeg", 0.86); S.scene.render(); return JSON.stringify(v === undefined ? null : v); }, code); } catch (e) { r = '오류 ' + e.message.slice(0, 400); bad++; }
  if (name.endsWith('.jpg')) { const d = JSON.parse(r); await writeFile(path.join(out, name), Buffer.from(d.split(',')[1], 'base64')); console.log('적음', name); continue; }      // 코드가 dataURL 을 돌려주면 그림 파일로 적는다
  if (name && name !== '-') await page.screenshot({ path: path.join(out, name + '.jpg'), type: 'jpeg', quality: 86, scale: 'css', timeout: +process.env.SHOTWAIT || 30000 });
  console.log(name, r);
}
if (miss.size) console.log('없는 것:', [...miss].join(' '));
await browser.close(); process.exit(bad ? 1 : 0);
