// make_places.py 가 찍은 png 여덟 장을 jpg(256 × 256)로 바꿔 img/ 에 넣고, 한눈에 보는 한 장(sheet.jpg)도 만든다.
//   node special/scenes/subway/tools/places.mjs <png 폴더> [<jpg 를 넣을 폴더 = ../img>]
import { createRequire } from 'node:module';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), src = path.resolve(process.argv[2] || '.'), out = path.resolve(process.argv[3] || path.join(here, '../img'));
const BG = { home: '#f6dcc0', school: '#f5e3a8', market: '#f6cdb8', park: '#cfe8c0', library: '#cddcf2', hospital: '#f6d3da', play: '#f8e0b4', sea: '#c4e6f0' };
const K = ['home', 'school', 'market', 'park', 'library', 'hospital', 'play', 'sea'];
await mkdir(out, { recursive: true });
const b = await pw.chromium.launch({ headless: true }), page = await b.newPage();
const urls = []; for (const k of K) urls.push('data:image/png;base64,' + (await readFile(path.join(src, `place_${k}.png`))).toString('base64'));
const res = await page.evaluate(async ([urls, bg]) => {
  const ims = await Promise.all(urls.map((u) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = u; })));
  const one = ims.map((im) => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = bg[ims.indexOf(im)]; g.fillRect(0, 0, 256, 256); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, 256, 256); return c.toDataURL('image/jpeg', 0.9); });
  const s = document.createElement('canvas'); s.width = 4 * 384; s.height = 2 * 384; const g = s.getContext('2d'); ims.forEach((im, i) => { g.fillStyle = bg[i]; g.fillRect((i % 4) * 384, Math.floor(i / 4) * 384, 384, 384); g.drawImage(im, (i % 4) * 384, Math.floor(i / 4) * 384); });
  return { one, sheet: s.toDataURL('image/jpeg', 0.88) };
}, [urls, K.map((k) => BG[k])]);
for (let i = 0; i < K.length; i++) await writeFile(path.join(out, `place_${K[i]}.jpg`), Buffer.from(res.one[i].split(',')[1], 'base64'));
await writeFile(path.join(src, 'sheet.jpg'), Buffer.from(res.sheet.split(',')[1], 'base64'));
await b.close(); console.log('그림', K.length, '장 →', out);
