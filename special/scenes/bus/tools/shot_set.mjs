// 맞추기 한 장(set/)의 버스 그림 넷을 찍는다: 정류장에 선 우리 버스를 옆에서 똑바로 본 그림, 색마다 한 장(img/set/bus_<색>.jpg).
// 옆 번호 판이 그림의 어디에 있는지도 같이 적는다(img/set/plate.json). 맞추기 한 장은 그 자리에 지금 번호의 판을 겹쳐 그린다(번호 아흔아홉 가지를 미리 찍지 않는다).
//   node special/go/tools/serve.mjs 8790   (다른 창에서)
//   [PLAYWRIGHT=<감쌈 경로>] node special/scenes/bus/tools/shot_set.mjs [base=http://localhost:8790] [gl=gpu]
import { createRequire } from 'node:module';
import { writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), out = path.resolve(here, '../img/set');
const A = Object.fromEntries(process.argv.slice(2).filter((a) => a.includes('=')).map((a) => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const base = (A.base || 'http://localhost:8790').replace(/\/$/, '');
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
await mkdir(out, { recursive: true });
const browser = await pw.chromium.launch({ headless: true, args: A.gl === 'gpu' ? ['--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let plate = null;
for (const color of ['green', 'blue', 'red', 'yellow']) {
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  await page.goto(`${base}/special/scenes/bus/?shot&still=stop&q=high&color=${color}`);
  await page.waitForFunction(() => document.title === 'ready', null, { timeout: 400000 });
  const r = await page.evaluate(() => { const S = window.__s, sc = S.scene, BD = sc.BD, c = BD.plates.side.c, XA = S.flow.XA, k = sc.camera, y = -10.25 + c[1], cx = XA + c[0] - 0.35;
    for (const a of Object.values(sc.actors)) if (a !== sc.driver) sc.setShown(a, false);
    for (const p of Object.values(sc.poles)) p.visible = false;
    sc.bus3.door.f = sc.bus3.door.fw = 0; sc.tickBus(sc.bus3, 0);      // 문을 닫고 찍는다(열린 문짝이 옆 번호 판을 가린다)
    // 옆 번호 판은 색만 칠해 둔다(번호는 맞추기 한 장이 그 자리에 겹쳐 그린다)
    { const m = sc.bus3.plates.plate_side, cv = m.material.map.image, g = cv.getContext('2d'), W = cv.width, H = cv.height, p = Math.round(Math.min(W, H) * 0.08), col = g.getImageData(W >> 1, p + 6, 1, 1).data; g.fillStyle = '#14181b'; g.fillRect(0, 0, W, H); g.fillStyle = `rgb(${col[0]},${col[1]},${col[2]})`; g.beginPath(); g.roundRect(p, p, W - 2 * p, H - 2 * p, Math.min(W, H) * 0.14); g.fill(); m.material.map.needsUpdate = true; }
    k.fov = 64; k.updateProjectionMatrix(); k.position.copy(sc.B(cx, y - 3.1, 1.55)); k.lookAt(sc.B(cx, y, 1.55)); k.updateMatrixWorld(); sc.render();
    const P = (dx, dz) => sc.screenOf(sc.B(XA + c[0] + dx, y, c[2] + dz)), a = P(-BD.plates.side.w / 2, BD.plates.side.h / 2), b = P(BD.plates.side.w / 2, -BD.plates.side.h / 2);
    return { x: a[0], y: a[1], w: b[0] - a[0], h: b[1] - a[1], url: document.getElementById('view').toDataURL('image/jpeg', 0.88) }; });
  await writeFile(path.join(out, `bus_${color}.jpg`), Buffer.from(r.url.split(',')[1], 'base64'));
  plate = { x: +r.x.toFixed(4), y: +r.y.toFixed(4), w: +r.w.toFixed(4), h: +r.h.toFixed(4) };
  console.log('찍음', color, JSON.stringify(plate)); await page.close();
}
await writeFile(path.join(out, 'plate.json'), JSON.stringify(plate) + '\n');
await browser.close();
