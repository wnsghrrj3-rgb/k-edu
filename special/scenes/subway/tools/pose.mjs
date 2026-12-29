// 그림 확인: 세 곳(과 몇 곳 더)에 아이와 어른이 서 있는 그림을 크게 찍는다.
//   node special/scenes/subway/tools/pose.mjs [base=http://localhost:8791] [out=<폴더>] [at=hall,board,plat,train,car,out] [view=1600x900] [q=…주소에 더 붙일 것]
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
const A = Object.fromEntries(process.argv.slice(2).filter((a) => a.includes('=')).map((a) => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const base = (A.base || 'http://localhost:8791').replace(/\/$/, ''), out = path.resolve(A.out || '.'), [W, H] = (A.view || '1600x900').split('x').map(Number);
await mkdir(out, { recursive: true });
const b = await pw.chromium.launch({ headless: true, args: ['--use-gl=angle', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
let bad = 0;
for (const at of (A.at || 'hall,board,plat,train,car,out').split(',')) {
  const page = await b.newPage({ viewport: { width: W, height: H } });
  page.on('pageerror', (e) => { bad++; console.log('오류', at, e.message); }); page.on('console', (m) => { if (m.type() === 'error') { bad++; console.log('콘솔', at, m.text().slice(0, 200)); } });
  await page.goto(`${base}/special/scenes/subway/tools/pose.html?at=${at}${A.q ? '&' + A.q : ''}`, { waitUntil: 'domcontentloaded' });
  try { await page.waitForFunction(() => window.__ready, null, { timeout: 90000 }); } catch (e) { bad++; console.log('안 뜸', at); }
  await page.waitForTimeout(600); await page.screenshot({ path: path.join(out, at + '.jpg'), type: 'jpeg', quality: 90 }); await page.close(); console.log('찍음', at);
}
await b.close(); console.log(bad ? `오류 ${bad}` : '오류 0'); process.exit(bad ? 1 : 0);
