// 우리말 1단계(씨앗)의 자료를 핸드오프에서 옮긴다. 손으로 고치지 않는다: 글을 고칠 때는 핸드오프 kedu/kids/areas/ko/tools/make_s1.py 를 고쳐 다시 만들고 이것을 다시 돌린다.
//   node scripts/kids_areas/ko/make.mjs [--handoff=../handoff]
// 나오는 것: kids/house/areas/ko/ 의 manifest.json · s1/{cells,words,weeks,grad}.json · voice/lines.json
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';

// 자료의 방법 번호 → play/methods/ 의 이름(80번 4절의 스물). story · book 은 이 영역의 방법(areas/ko/methods/)
const METHOD = { m02: 'pair', m04: 'fetch', m05: 'hide', m06: 'trace', m07: 'command', m08: 'sort', m13: 'listen', m15: 'drum', m16: 'compare', m17: 'stamp', m18: 'chant', m19: 'picture', m20: 'teach', story: 'story', book: 'book' };

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), OUT = path.join(ROOT, 'kids/house/areas/ko');
const HAND = path.resolve(ROOT, (process.argv.find((a) => a.startsWith('--handoff=')) || '--handoff=../handoff').slice(10));
const D = JSON.parse(fs.readFileSync(path.join(HAND, 'kedu/kids/areas/ko/s1_자료.json'), 'utf8'));
const HOUSE = JSON.parse(fs.readFileSync(path.join(ROOT, 'kids/house/course/words.json'), 'utf8')).words, FACE = Object.fromEntries(HOUSE.map((w) => [w.id, w.f]));
const color = /AREA_COLORS = \{ ko: '(#[0-9a-f]{6})'/.exec(fs.readFileSync(path.join(ROOT, 'kids/house/areas/api.js'), 'utf8'))[1];
const name = (m) => { if (!METHOD[m]) throw new Error('모르는 방법 번호: ' + m); return METHOD[m]; };
const rows = (L) => '[\n' + L.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n', put = (f, s) => { fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true }); fs.writeFileSync(path.join(OUT, f), s); };

const cells = D.cells.map((c) => ({ ...c, methods: c.methods.map(name), first_time: (c.first_time || []).map(name) }));
const words = D.words.map((w) => { if (!FACE[w.id]) throw new Error('낱말 방에 그림이 없다: ' + w.id); return { id: w.id, ko: w.ko, theme: w.theme, kind: w.kind, week: w.week, f: FACE[w.id], say: w.say, ask: w.ask }; });

// 말 줄이 쓰이는 칸
const where = {}, use = (k, id) => { if (k) (where[k] = where[k] || new Set()).add(id); };
for (const c of cells) {
  use('head.' + c.id, c.id); const I = c.items; for (const w of I.words || []) { use('w.' + w, c.id); use('q.' + w, c.id); }
  for (const p of I.pairs || []) { use(p.say, c.id); if (D.lines[p.say + '.o']) use(p.say + '.o', c.id); if (p.a) for (const w of [p.a, p.b]) { use('w.' + w, c.id); use('q.' + w, c.id); } }
  for (const s of I.scenes || []) use(s.say, c.id); if (I.ask) use(I.ask.say, c.id); if (I.kind === 'myname') { use('name.fallback', c.id); use('name.call', c.id); } if (I.kind === 'draw') use('draw.end', c.id);
}
// 문장 사이 쉼(0.8초)은 소리를 만든 뒤 scripts/kids_areas/ko/pause.py 가 맞춘다
const lines = Object.entries(D.lines).map(([id, text]) => ({ id, text, role: 'guide', where: [...(where[id] || ['ko'])] }));

// ready 는 검사(check.mjs)를 다 지난 뒤 손으로 참으로 바꾼다. 다시 돌려도 바꾼 값을 지킨다
let ready = false; try { ready = JSON.parse(fs.readFileSync(path.join(OUT, 'manifest.json'), 'utf8')).stages['1'].ready === true; } catch (e) { /* 처음 */ }
const man = { id: 'ko', name: '우리말', say: '우리말', color, icon: 'art/door.svg', stages: { 1: { ready, cells: cells.length, path: 's1/cells.json' } }, version: 1 };

put('manifest.json', JSON.stringify(man, null, 1) + '\n'); put('s1/cells.json', rows(cells)); put('s1/words.json', rows(words)); put('s1/weeks.json', rows(D.weeks)); put('s1/grad.json', JSON.stringify(D.grad, null, 1) + '\n'); put('voice/lines.json', rows(lines));
console.log(`칸 ${cells.length} · 낱말 ${words.length} · 주 ${D.weeks.length} · 말 줄 ${lines.length} · ready ${ready}`);
