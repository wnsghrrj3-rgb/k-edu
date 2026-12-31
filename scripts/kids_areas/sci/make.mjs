// 자연과 과학의 자료를 핸드오프에서 옮긴다. 손으로 고치지 않는다: 고칠 때는 핸드오프 kedu/kids/areas/sci/tools/make_s<단계>.py 의 표를 고쳐 다시 만들고 이것을 다시 돌린다.
//   node scripts/kids_areas/sci/make.mjs [단계 …] [--handoff ../handoff]      단계를 적지 않으면 자료가 있는 단계를 모두
// 나오는 것: kids/house/areas/sci/ 의 manifest.json · s<단계>/{cells,grad,words,more}.json · voice/lines.json(줄마다 쓰는 단계 stages) · art/registry.json
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), OUT = path.join(ROOT, 'kids/house/areas/sci');
const i = process.argv.findIndex((a) => /^--handoff/.test(a)), HAND = path.resolve(ROOT, i < 0 ? '../handoff' : process.argv[i].includes('=') ? process.argv[i].split('=')[1] : process.argv[i + 1]);
const src = (n) => path.join(HAND, `kedu/kids/areas/sci/s${n}_자료.json`), asked = process.argv.slice(2).filter((a) => /^[1-6]$/.test(a)).map(Number), MAKE = (asked.length ? asked : [1, 2, 3, 4, 5, 6]).filter((n) => fs.existsSync(src(n))), API = fs.readFileSync(path.join(ROOT, 'kids/house/areas/api.js'), 'utf8');
const was = (f, no) => { try { return JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')); } catch (e) { return no; } };      // 없으면 처음

// 방법 번호 → 이름: api.js 의 METHOD_NAMES 와 같은 차례. 없는 번호는 멈추지 않고 그대로 두고 끝에 알린다
const NAMES = [.../METHOD_NAMES = \[([^\]]+)\]/.exec(API)[1].matchAll(/'([a-z]*)'/g)].map((m) => m[1]), lost = new Set();
const name = (m) => NAMES[+m.slice(1)] || (lost.add(m), m), named = (r) => ({ ...r, m: name(r.m) }), quiz = (q) => ({ ...q, questions: q.questions.map(named) });

// 자료에 없지만 화면이 쓰는 말: [열쇠, 글, 쓰는 단계]
const EXTRA = [['ui.more', '한 번 더 해 볼까?', [1, 2, 3]], ['ui.which', '그럼 뭐가 맞을까?', [1, 2, 3]], ['ui.where', '어디로 갈까?', [1, 2, 3]], ['ui.you', '너도 해 봐!', [2]], ['ui.bell', '종을 눌러 줘', [2]], ['ui.yum', '냠냠, 맛있어!', [2]], ['ui.hot', '호호, 매워!', [2]], ['ui.soft', '폭신폭신', [2]], ['ui.prick', '앗, 따가!', [2]], ['ui.good', '킁킁, 좋아!', [2]], ['ui.stinky', '킁킁, 으악!', [2]], ['ui.done', '다 놓았으면 조림이를 눌러 줘', [3]], ['ui.fine', '그건 맞아', [3]], ['ui.sinks', '어? 가라앉네!', [3]], ['ui.floats', '어? 물에 뜨네!', [3]], ['ui.saysheavy', '이쪽이 무거워!', [3]], ['ui.saysfloat', '이건 떠!', [3]], ['ui.sayssink', '이건 가라앉아!', [3]], ['ui.puton', '하나씩 올려 보자', [3]]];
// 번호는 글에 붙는다: 있던 글은 있던 번호를 그대로 쓴다(번호가 밀리면 소리 파일을 모두 다시 만들게 된다). 이번에 만들지 않는 단계의 줄은 그대로 둔다
const had = was('voice/lines.json', []), wasId = new Map(had.map((l) => [l.text, l.id])), usedId = new Set(had.map((l) => l.id)), lines = [], extra = []; let num = 0;
const fresh = () => { let k; do k = 'l' + String(++num).padStart(3, '0'); while (usedId.has(k)); usedId.add(k); return k; }, bare = (s) => s.replace(/[!?.,\s]+$/, '');
const add = (n, id, text, where) => { let l = lines.find((x) => x.text === text); if (!l) lines.push(l = { id: wasId.get(text) || id || fresh(), text, role: 'guide', where: [], stages: [] }); if (!l.stages.includes(n)) l.stages.push(n); for (const w of where || []) if (!l.where.includes(w)) l.where.push(w); };
for (const l of had) for (const n of l.stages || [1]) if (!MAKE.includes(n)) add(n, l.id, l.text, l.where.filter((w) => w === 'sci' || w.startsWith(`sci-${n}-`)));

// 그림: 공통에 같은 것이 있으면 그것을 가리킨다(use). 조림이는 있는 사진에서(jo). 나머지는 art/draw*.js 가 그린다(draw). file 이 있으면 그것이 앞선다
const USE = { rain: 'card.rain', cloud: 'card.cloud', umbrella: 'card.umbrella', sun: 'card.sun', 'body.eye': 'card.eye', 'body.nose': 'card.nose', 'body.mouth': 'card.mouth', 'body.ear': 'card.ear', 'body.hand': 'card.hand', 'body.foot': 'card.foot', 'body.head': 'card.head', 'body.belly': 'card.tummy', 'body.leg': 'card.leg', 'body.arm': 'card.arm',
  carrot: 'card.carrot', grass: 'word.grass', banana: 'card.banana', acorn: 'word.acorn', kennel: 'prop.doghouse', pond: 'word.pond', tshirt: 'prop.shirt', strawhat: 'card.hat', snowman: 'gift.snowman', sled: 'word.sled', snowflake: 'card.snow', rainbow: 'card.rainbow', picbook: 'card.book', butterfly: 'card.butterfly', bell: 'gift.bell', drum: 'prop.drum', flower: 'card.flower', bread: 'card.bread', sock: 'card.sock', car: 'card.car', clock: 'card.clock', soap: 'word.soap', trash: 'word.trash_can',
  moon: 'card.moon', kite: 'card.kite', leaf: 'word.leaf', rubberduck: 'gift.duck', ball: 'card.ball', apple: 'card.apple', spoon: 'card.spoon', key: 'word.key', berry: 'card.strawberry', paper: 'word.paper', balloon: 'card.balloon', 'o.acorn': '' };
const JO = { 'jorim.body': ['side0'], 'body.tail': ['side0', .17, .26, 250], 'j.nose': ['sit0', .6, .285, 130], 'j.ear': ['sit0', .17, .33, 190], 'j.foot': ['sit0', .62, .9, 190], 'j.eye': ['sit0', .5, .2, 120], 'cmd.nose': ['sit0'], 'cmd.ear': ['sit0'], 'cmd.head': ['sit0'], 'cmd.belly': ['sit0'], 'cmd.hand': ['wave'], 'cmd.foot': ['side0'], 'cmd.hop': ['jump'], 'cmd.crawl': ['side3'],
  'cmd.look': ['sit0'], 'cmd.listen': ['sit0'], 'cmd.sniff': ['sit0'], 'cmd.taste': ['laugh'], 'cmd.touch': ['sit0'] };
const old = was('art/registry.json', { items: {} }).items, items = MAKE.includes(1) ? {} : { ...old };

const rows = (L) => '[\n' + L.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n', put = (f, s) => { fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true }); fs.writeFileSync(path.join(OUT, f), s); };
const stages = was('manifest.json', { stages: {} }).stages;      // ready 는 검사를 다 지난 뒤 손으로 바꾼다
for (const n of MAKE) {
  const D = JSON.parse(fs.readFileSync(src(n), 'utf8')), cells = D.cells.map(({ methods_all, ...c }) => ({ ...c, methods: c.methods.map(name), items: { ...c.items, rounds: c.items.rounds.map(named) } })), where = {}, use = (text, id) => { if (text) (where[text] = where[text] || new Set()).add(id); };
  for (const c of cells) { use(c.head, c.id); for (const r of c.items.rounds) { use(r.say, c.id); use(r.after, c.id); (r.asks || []).forEach((a) => use(a.say, c.id)); for (const k of ['afters', 'tapsay', 'says']) Object.values(r[k] || {}).forEach((s) => use(s, c.id)); (r.steps || []).forEach((s) => use(s.say, c.id)); } }
  const say = (id, text) => add(n, id, text, where[text] || ['sci']);
  for (const k of ['sounds', 'names', 'feats']) (D[k] || []).forEach((x) => say(x.key, x.text)); D.lines.forEach((x) => say('', x)); EXTRA.filter((x) => x[2].includes(n)).forEach((x) => say(x[0], x[1]));
  // 글자를 누르면 그 낱말이 들린다. 말 줄에 없는 낱말(꼬리 · 뿔 …)만 더한다
  const here = () => lines.filter((l) => l.stages.includes(n)).map((l) => bare(l.text)), words = new Set(Object.values(D.words)); for (const w of words) if (!here().includes(w)) { extra.push(w); say('', (lines.find((l) => bare(l.text) === w) || { text: w }).text); }
  for (const a of D.art) { const k = a.key.slice(4); items[a.key] = { name: a.name, sheet: a.sheet, ...(USE[k] ? { use: USE[k] } : JO[k] ? { jo: JO[k] } : { draw: k }), file: (old[a.key] || {}).file || '' }; }
  for (const k of D.art_made || []) items[k] = { name: '까만 그림', shade: 'sci.' + k.slice(11) };
  stages[n] = { ready: (stages[n] || {}).ready === true, cells: cells.length, path: `s${n}/cells.json` };
  put(`s${n}/cells.json`, rows(cells)); put(`s${n}/grad.json`, JSON.stringify({ grad: quiz(D.grad), peek: quiz(D.peek) }, null, 1) + '\n'); put(`s${n}/words.json`, JSON.stringify(D.words, null, 1) + '\n'); if (D.animals) put(`s${n}/animals.json`, rows(D.animals));
  if (D.foods || D.sequences) put(`s${n}/more.json`, JSON.stringify({ foods: D.foods, homes: D.homes, sequences: D.sequences }, null, 1) + '\n');
  console.log(`${n}단계: 칸 ${cells.length} · 물음 ${D.grad.questions.length}+${D.peek.questions.length} · 말 줄 ${lines.filter((l) => l.stages.includes(n)).length} · 새 그림 ${D.art.length} · 낱말 ${Object.keys(D.words).length} · ready ${stages[n].ready}`);
}
put('manifest.json', JSON.stringify({ id: 'sci', name: '자연과 과학', say: '자연', color: /sci: '(#[0-9a-f]{6})'/.exec(API)[1], icon: 'art/door.svg', stages, version: 1 }, null, 1) + '\n'); put('voice/lines.json', rows(lines));
put('art/registry.json', JSON.stringify({ _: 'scripts/kids_areas/sci/make.mjs 가 만든다. file 만 손으로 적는다(다시 돌려도 남는다)', items }, null, 1) + '\n');
console.log(`못 찾은 방법 ${[...lost].join(' ') || '없음'} · 말 줄에 없어 더한 낱말 ${extra.join(' ') || '없음'} · 그림 ${Object.keys(items).length}`);
