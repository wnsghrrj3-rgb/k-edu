// 포장 · 간판 그림을 찍어 assets 에 저장한다(헤드리스 크롬의 캔버스로 그린다).
//   PLAYWRIGHT=<playwright 감쌈 경로> node special/store/tools/make_labels.mjs
import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), out = path.resolve(here, '../assets');
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const browser = await pw.chromium.launch({ headless: true, ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}) });
const page = await browser.newPage();
await page.goto(pathToFileURL(path.join(here, 'labels.html')).href);
await page.waitForFunction(() => document.title === 'ready');
await page.evaluate(() => document.fonts.ready);
const grab = (id, type, q) => page.evaluate(([id, type, q]) => document.getElementById(id).toDataURL(type, q).split(',')[1], [id, type, q]);
await writeFile(path.join(out, 'labels.jpg'), Buffer.from(await grab('labels', 'image/jpeg', 0.9), 'base64'));
await writeFile(path.join(out, 'signs.png'), Buffer.from(await grab('signs', 'image/png'), 'base64'));
await writeFile(path.join(out, 'labels.json'), JSON.stringify(await page.evaluate(() => window.__meta)));
await browser.close();
console.log('labels.jpg · signs.png · labels.json');
