// 길잡이의 말소리 목록을 표(js/data.js)에서 모은다 → voice/lines.json. 문장을 손으로 옮겨 적지 않는다.
//   node special/go/tools/lines.mjs
//   그 뒤 소리 파일: python voice/tools/make_voice.py --root special/go/voice   (공용 도구, 바뀐 문장만)
// where = 그 문장을 미리 받아 둘 화면. role: child 아이 목소리 · guide 안내
import { writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const GO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const D = await import(pathToFileURL(path.join(GO, 'js/data.js')).href);
const all = new Map();
const add = (text, role, where) => { const k = role + '|' + text; if (!all.has(k)) all.set(k, { text, role, where: new Set() }); all.get(k).where.add(where); };
for (const c of D.CARDS) add(D.sayOf(c), 'child', 'talk');
for (const b of D.BODY) add(b.say, 'child', 'talk');
for (const c of D.NEXTS) { add(c.w + '.', 'guide', 'next'); add(D.nextSay(c), 'guide', 'next'); add(`지금은 ${c.w}.`, 'guide', 'next'); }
add('다 했어요.', 'guide', 'next');
for (const s of D.SAFE) { add(s.say, 'guide', 'safe'); add(s.say, 'guide', 'next'); }
for (const p of D.PLACES) for (const [, line] of p.pages) add(line, 'guide', 'look');
for (const f of D.FIND) for (const w of f.items) add(D.findSay(w), 'guide', 'find');
add(D.FIND_THIS, 'guide', 'find'); add(D.FIND_DONE, 'guide', 'find');
const id = (t) => createHash('sha1').update(t).digest('hex').slice(0, 10);
const out = [...all.values()].map((x) => ({ id: id(x.text), text: x.text, role: x.role, where: [...x.where].sort() }));
await writeFile(path.join(GO, 'voice/lines.json'), JSON.stringify(out, null, 1) + '\n');
const by = {}; for (const x of out) for (const w of x.where) by[w] = (by[w] || 0) + 1;
console.log(`문장 ${out.length}개 · ${out.reduce((n, x) => n + x.text.length, 0)}자`, JSON.stringify(by));
