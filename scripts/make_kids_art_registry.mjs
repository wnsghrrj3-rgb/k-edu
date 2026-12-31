// 케이키즈 그림 자리표 목록을 다시 만든다: node scripts/make_kids_art_registry.mjs
// 임시 그림(kids/house/art/temp/)에 있는 이름을 모두 적는다. 이미 끼워 둔 진짜 그림(file)은 그대로 둔다.
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'kids/house/art'), out = path.join(root, 'registry.json');
const imp = (f) => import(pathToFileURL(path.join(root, 'temp', f)).href);
const { CARDS } = await imp('cards.js'), { BG } = await imp('bg.js'), { TOYS, PROPS, GIFTS } = await imp('toys.js'), { WORDART } = await imp('words.js'), { TALES } = await imp('tales.js'), { ROOMS, HOUSE, WHAT } = await imp('house.js');
const old = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')).items : {}, items = {};
for (const [g, set] of [['bg', { ...BG, house: HOUSE }], ['room', ROOMS], ['toy', TOYS], ['prop', PROPS], ['card', CARDS], ['gift', GIFTS], ['word', WORDART], ['tale', TALES]]) for (const k of Object.keys(set)) { const n = g + '.' + k; items[n] = { temp: 'code:' + n, file: (old[n] && old[n].file) || '', ...(WHAT[n] || (old[n] && old[n].what) ? { what: WHAT[n] || old[n].what } : {}) }; }
fs.writeFileSync(out, '{\n "_": "그림 자리표. temp = 코드로 그린 임시 그림(art/temp/), file = 진짜 그림(이 폴더에서의 자리, 없으면 비움). node scripts/make_kids_art_registry.mjs",\n "items": {\n' + Object.entries(items).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n }\n}\n');
const n = {}; Object.keys(items).forEach((k) => { const g = k.split('.')[0]; n[g] = (n[g] || 0) + 1; }); console.log('자리표', Object.keys(items).length, n, '진짜 그림', Object.values(items).filter((x) => x.file).length);
