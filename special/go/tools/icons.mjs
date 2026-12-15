// icon.svg 로 홈 화면 아이콘(192 · 512 PNG)을 만든다.  PLAYWRIGHT=… node special/go/tools/icons.mjs
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const GO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const svg = await readFile(path.join(GO, 'icon.svg'), 'utf8');
const b = await pw.chromium.launch();
for (const n of [192, 512]) {
  const p = await b.newPage({ viewport: { width: n, height: n } });
  // 가장자리를 둥글게 깎지 않은 꽉 찬 네모(폰이 제 모양으로 깎는다)
  await p.setContent(`<html><body style="margin:0;background:#2F7F86">${svg.replace('<svg ', `<svg width="${n}" height="${n}" `).replace('rx="112"', 'rx="0"')}</body></html>`);
  await p.screenshot({ path: path.join(GO, `icon-${n}.png`), omitBackground: false });
}
await b.close(); console.log('icon-192.png · icon-512.png');
