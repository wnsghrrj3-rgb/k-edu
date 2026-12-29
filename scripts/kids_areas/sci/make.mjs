// 자연과 과학 1단계(씨앗)의 자료를 핸드오프에서 옮긴다. 손으로 고치지 않는다: 고칠 때는 핸드오프 kedu/kids/areas/sci/tools/make_s1.py 의 표를 고쳐 다시 만들고 이것을 다시 돌린다.
//   node scripts/kids_areas/sci/make.mjs [--handoff ../handoff]
// 나오는 것: kids/house/areas/sci/ 의 manifest.json · s1/{cells,grad,words,animals}.json · voice/lines.json · art/registry.json
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), OUT = path.join(ROOT, 'kids/house/areas/sci');
const i = process.argv.findIndex((a) => /^--handoff/.test(a)), HAND = path.resolve(ROOT, i < 0 ? '../handoff' : process.argv[i].includes('=') ? process.argv[i].split('=')[1] : process.argv[i + 1]);
const D = JSON.parse(fs.readFileSync(path.join(HAND, 'kedu/kids/areas/sci/s1_자료.json'), 'utf8')), API = fs.readFileSync(path.join(ROOT, 'kids/house/areas/api.js'), 'utf8');

// 방법 번호 → 이름: api.js 의 METHOD_NAMES 와 같은 차례. 없는 번호는 멈추지 않고 그대로 두고 끝에 알린다
const NAMES = [.../METHOD_NAMES = \[([^\]]+)\]/.exec(API)[1].matchAll(/'([a-z]*)'/g)].map((m) => m[1]), lost = new Set();
const name = (m) => NAMES[+m.slice(1)] || (lost.add(m), m), named = (r) => ({ ...r, m: name(r.m) });
const cells = D.cells.map(({ methods_all, ...c }) => ({ ...c, methods: c.methods.map(name), items: { ...c.items, rounds: c.items.rounds.map(named) } }));
const quiz = (q) => ({ ...q, questions: q.questions.map(named) });

// 자료에 없지만 화면이 쓰는 말(지시문 4절 4 · 조림이 가르치기의 되묻기)
const EXTRA = [['ui.more', '한 번 더 해 볼까?'], ['ui.which', '그럼 뭐가 맞을까?'], ['ui.where', '어디로 갈까?']];
const where = {}, use = (text, id) => { if (text) (where[text] = where[text] || new Set()).add(id); };
for (const c of cells) { use(c.head, c.id); for (const r of c.items.rounds) { use(r.say, c.id); use(r.after, c.id); (r.asks || []).forEach((a) => use(a.say, c.id)); } }
// 번호는 글에 붙는다: 있던 글은 있던 번호를 그대로 쓴다(번호가 밀리면 소리 파일을 모두 다시 만들게 된다)
let had = []; try { had = JSON.parse(fs.readFileSync(path.join(OUT, 'voice/lines.json'), 'utf8')); } catch (e) { /* 처음 */ }
const wasId = new Map(had.map((l) => [l.text, l.id])), usedId = new Set(had.map((l) => l.id)); let num = 0; const fresh = () => { let k; do k = 'l' + String(++num).padStart(3, '0'); while (usedId.has(k)); usedId.add(k); return k; };
const taken = new Set(), lines = [], extra = [], add = (id, text) => { if (taken.has(text)) return; taken.add(text); lines.push({ id: wasId.get(text) || id || fresh(), text, role: 'guide', where: [...(where[text] || ['sci'])] }); };
D.sounds.forEach((x) => add(x.key, x.text)); D.names.forEach((x) => add(x.key, x.text)); D.feats.forEach((x) => add(x.key, x.text)); D.lines.forEach((x) => add('', x)); EXTRA.forEach((x) => add(...x));
// 글자를 누르면 그 낱말이 들린다. 말 줄에 없는 낱말(꼬리 · 뿔 …)만 더한다
for (const w of new Set(Object.values(D.words))) if (!lines.some((l) => l.text.replace(/[!?.]+$/, '') === w)) { extra.push(w); add('', w); }

// 그림: 공통에 같은 것이 있으면 그것을 가리킨다(use). 조림이는 있는 사진에서(jo). 나머지는 art/draw.js 가 그린다(draw). file 이 있으면 그것이 앞선다
const USE = { rain: 'card.rain', cloud: 'card.cloud', umbrella: 'card.umbrella', sun: 'card.sun', 'body.eye': 'card.eye', 'body.nose': 'card.nose', 'body.mouth': 'card.mouth', 'body.ear': 'card.ear', 'body.hand': 'card.hand', 'body.foot': 'card.foot', 'body.head': 'card.head', 'body.belly': 'card.tummy', 'body.leg': 'card.leg', 'body.arm': 'card.arm' };
const JO = { 'jorim.body': ['side0'], 'body.tail': ['side0', .17, .26, 250], 'j.nose': ['sit0', .6, .285, 130], 'j.ear': ['sit0', .17, .33, 190], 'j.foot': ['sit0', .62, .9, 190], 'j.eye': ['sit0', .5, .2, 120], 'cmd.nose': ['sit0'], 'cmd.ear': ['sit0'], 'cmd.head': ['sit0'], 'cmd.belly': ['sit0'], 'cmd.hand': ['wave'], 'cmd.foot': ['side0'], 'cmd.hop': ['jump'], 'cmd.crawl': ['side3'] };
let old = {}; try { old = JSON.parse(fs.readFileSync(path.join(OUT, 'art/registry.json'), 'utf8')).items; } catch (e) { /* 처음 */ }
const items = {}; for (const a of D.art) { const k = a.key.slice(4); items[a.key] = { name: a.name, sheet: a.sheet, ...(USE[k] ? { use: USE[k] } : JO[k] ? { jo: JO[k] } : { draw: k }), file: (old[a.key] || {}).file || '' }; }
for (const k of D.art_made) items[k] = { name: '까만 그림', shade: 'sci.' + k.slice(11) };

const rows = (L) => '[\n' + L.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n', put = (f, s) => { fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true }); fs.writeFileSync(path.join(OUT, f), s); };
let ready = false; try { ready = JSON.parse(fs.readFileSync(path.join(OUT, 'manifest.json'), 'utf8')).stages['1'].ready === true; } catch (e) { /* 처음. ready 는 검사를 다 지난 뒤 손으로 바꾼다 */ }
put('manifest.json', JSON.stringify({ id: 'sci', name: '자연과 과학', say: '자연', color: /sci: '(#[0-9a-f]{6})'/.exec(API)[1], icon: 'art/door.svg', stages: { 1: { ready, cells: cells.length, path: 's1/cells.json' } }, version: 1 }, null, 1) + '\n');
put('s1/cells.json', rows(cells)); put('s1/grad.json', JSON.stringify({ grad: quiz(D.grad), peek: quiz(D.peek) }, null, 1) + '\n'); put('s1/words.json', JSON.stringify(D.words, null, 1) + '\n'); put('s1/animals.json', rows(D.animals)); put('voice/lines.json', rows(lines));
put('art/registry.json', JSON.stringify({ _: 'scripts/kids_areas/sci/make.mjs 가 만든다. file 만 손으로 적는다(다시 돌려도 남는다)', items }, null, 1) + '\n');
console.log(`칸 ${cells.length} · 물음 ${D.grad.questions.length}+${D.peek.questions.length} · 말 줄 ${lines.length} · 그림 ${D.art.length}+${D.art_made.length} · 못 찾은 방법 ${[...lost].join(' ') || '없음'} · 낱말 ${Object.keys(D.words).length}(새 소리 ${extra.join(' ') || '없음'}) · ready ${ready}`);
