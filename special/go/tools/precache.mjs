// sw.js 의 FILES · V 를 채운다: 길잡이를 인터넷 없이 여는 데 드는 파일 모두. 파일을 더하거나 고친 뒤 커밋 전에 돌린다.
//   node special/go/tools/precache.mjs
import { readdir, readFile, writeFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const GO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const walk = async (d) => (await Promise.all((await readdir(d, { withFileTypes: true })).map((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])))).flat();
const rel = (f) => path.relative(GO, f).split(path.sep).join('/');
const pick = [];
for (const f of await walk(GO)) {
  const r = rel(f);
  if (/^(tools|cards\/raw|voice\/tools)\//.test(r) || /^(sw\.js|package\.json)$/.test(r) || /\.md$/.test(r) || r === 'voice/lines.json' || r === 'voice/voices.json' || r === 'cards/check.html' || /^cards\/made\/_/.test(r)) continue;
  pick.push(r === 'index.html' ? './' : r);
}
// 지금-다음이 빌려 쓰는 카드 그림(special/cards/img)
const D = await import(pathToFileURL(path.join(GO, 'js/data.js')).href);
for (const c of D.NEXTS) if (c.img) pick.push(c.img);
pick.sort();
const h = createHash('sha1');
for (const r of pick) h.update(r).update(await readFile(path.resolve(GO, r === './' ? 'index.html' : r)));
const V = h.digest('hex').slice(0, 10);
let sw = await readFile(path.join(GO, 'sw.js'), 'utf8');
sw = sw.replace(/\/\/ <precache>[\s\S]*?\/\/ <\/precache>/, `// <precache>\nconst V = '${V}';\nconst FILES = ${JSON.stringify(pick, null, 0).replace(/","/g, '",\n  "').replace('["', '[\n  "').replace('"]', '",\n]')};\n// </precache>`);
await writeFile(path.join(GO, 'sw.js'), sw);
let size = 0; for (const r of pick) size += (await stat(path.resolve(GO, r === './' ? 'index.html' : r))).size;
console.log(`파일 ${pick.length}개 · ${(size / 1024 / 1024).toFixed(2)} MB · 판 ${V}`);
