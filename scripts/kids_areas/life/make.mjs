// 생활과 마음 1단계(씨앗)의 자료를 핸드오프에서 옮긴다. 손으로 고치지 않는다: 고칠 때는 핸드오프 kedu/kids/areas/life/tools/make_s1.py 의 표를 고쳐 다시 만들고 이것을 다시 돌린다.
//   node scripts/kids_areas/life/make.mjs [--handoff ../handoff]
// 나오는 것: kids/house/areas/life/ 의 manifest.json · s1/{cells,grad,life}.json · voice/lines.json · art/registry.json
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), OUT = path.join(ROOT, 'kids/house/areas/life'), arg = process.argv.slice(2), at = arg.indexOf('--handoff');
const HAND = path.resolve(ROOT, at >= 0 ? arg[at + 1] : (arg.find((a) => a.startsWith('--handoff=')) || '--handoff=../handoff').slice(10));
const D = JSON.parse(fs.readFileSync(path.join(HAND, 'kedu/kids/areas/life/s1_자료.json'), 'utf8'));
for (const c of D.cells) for (const r of c.items.rounds) if (r.ans === 'x.bubbletowel') r.after = '헹구기';      // 자료의 「비누로 뽀득뽀득」은 거품투성이 수건을 고친 말로 맞지 않는다: 거품은 물로 헹군다
const rows = (L) => '[\n' + L.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n', put = (f, s) => { fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true }); fs.writeFileSync(path.join(OUT, f), s); }, old = (f) => { try { return JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')); } catch (e) { return null; } };

// 방법 번호 → play/methods/ 에서 같은 번호로 시작하는 파일의 이름
const FILES = fs.readdirSync(path.join(ROOT, 'kids/house/play/methods')), NAME = {}, lost = [];
for (const m of Object.keys(D.methods)) { const f = FILES.find((x) => x.startsWith(m + '_')); if (f) NAME[m] = f.slice(4, -3); else lost.push(m); }
if (lost.length) console.log('못 찾은 놀이 방법 번호: ' + lost.join(' '));
const name = (m) => NAME[m] || m, rename = (r) => ({ ...r, m: name(r.m) });
const cells = D.cells.map((c) => ({ ...c, methods: c.methods.map(name), items: { rounds: c.items.rounds.map(rename) } }));
const G = (g) => ({ ...g, questions: g.questions.map(rename) });

// 말 줄. 목소리가 정해진 줄(line_who)은 그 목소리마다 하나, 나머지는 이야기꾼. where = 쓰이는 칸
const where = {}, use = (s, id) => { if (s) (where[s] = where[s] || new Set()).add(id); }, NAMES = Object.fromEntries(D.art.map((a) => [a.key.slice(5), a.name])), OWN = { jorim: '조림이 거야', hana: '하나 거야', duri: '두리 거야' };
const spotLine = (k) => OWN[D.owners[k]] || (D.greet.find((g) => g.scene === k) || {}).line || NAMES[k];      // 그림책 장면의 점을 누르면 들리는 말: 주인이 있으면 「누구 거야」, 때 그림이면 그때의 인사, 아니면 물건 이름
const extra = [];
const scan = (r, id) => { for (const k of ['say', 'hear', 'after']) use(r[k], id); (r.asks || []).forEach((a) => use(a.say, id)); (r.spots && Array.isArray(r.spots) ? r.spots : []).forEach((k) => { const s = spotLine(k); use(s, id); if (!D.lines.includes(s) && !extra.includes(s)) extra.push(s); }); if (r.ask) use(r.ask + ' 찾아 봐', id); if (r.shown && r.pointed) use(r.shown.length ? '다음은 뭘 할까?' : '맨 먼저 뭘 할까?', id); };
for (const c of D.cells) { use(c.head, c.id); c.items.rounds.forEach((r) => scan(r, c.id)); if (c.items.rounds.some((r) => ['m09', 'm12'].includes(r.m))) ['물 묻히기', '비누칠', '헹구기', '수건으로 닦기'].forEach((x) => use(x, c.id)); if (c.strand === '인사') c.items.rounds.forEach((r) => use(r.hear, c.id)); }
D.grad.questions.forEach((r) => scan(r, 'life-1-grad')); D.peek.questions.forEach((r) => scan(r, 'life-1-peek')); ['잘했어', '같이 해 보자', '한 번 더 해 볼까', '내일 또 하자'].forEach((s) => use(s, 'common'));
const lines = [...D.lines, ...extra].flatMap((text, i) => { const id = 'l' + String(i + 1).padStart(3, '0'), w = [...(where[text] || ['life'])], who = D.line_who[text]; return who ? who.map((role) => ({ id: id + '.' + role, text, role, where: w })) : [{ id, text, role: 'guide', where: w }]; });

// 그림 자리표: 공통에 같은 사물이 있으면 그 이름(temp), 없으면 이 영역이 코드로 그린다('code', art/art.js). 진짜 그림이 오면 file 에 적는다(다시 돌려도 지킨다)
const COMMON = { soap: 'word.soap', towel: 'toy.bath.towel', ball: 'card.ball', block: 'card.block', bowl: 'prop.dogbowl', bigshoe: 'prop.shoe.dress' }, HOUSE = JSON.parse(fs.readFileSync(path.join(ROOT, 'kids/house/art/registry.json'), 'utf8')).items, was = (old('art/registry.json') || {}).items || {};
for (const k of Object.values(COMMON)) if (!HOUSE[k]) throw new Error('공통 그림에 없다: ' + k);
const items = Object.fromEntries(D.art.map((a) => [a.key, { name: a.name, temp: COMMON[a.key.slice(5)] || 'code', file: (was[a.key] || {}).file || '', ask: a.ask }]));

const color = /AREA_COLORS = \{[^}]*life: '(#[0-9a-f]{6})'/.exec(fs.readFileSync(path.join(ROOT, 'kids/house/areas/api.js'), 'utf8'))[1], m0 = old('manifest.json'), ready = !!(m0 && m0.stages['1'].ready);      // ready 는 검사를 다 지난 뒤 손으로 참으로. 다시 돌려도 지킨다
put('manifest.json', JSON.stringify({ id: 'life', name: '생활과 마음', say: '생활', color, icon: 'art/door.svg', stages: { 1: { ready, cells: cells.length, path: 's1/cells.json' } }, version: 1 }, null, 1) + '\n');
put('s1/cells.json', rows(cells)); put('s1/grad.json', JSON.stringify({ grad: G(D.grad), peek: G(D.peek) }, null, 1) + '\n'); put('s1/life.json', JSON.stringify({ wash: D.wash, greet: D.greet, owners: D.owners, events: D.events, people: D.people, spots: Object.fromEntries([...new Set(D.cells.flatMap((c) => c.items.rounds.flatMap((r) => (Array.isArray(r.spots) ? r.spots : []))))].map((k) => [k, spotLine(k)])) }, null, 1) + '\n');
put('voice/lines.json', rows(lines)); put('art/registry.json', JSON.stringify({ _: 'make.mjs 가 쓴다. 진짜 그림이 오면 file 에 이 폴더 안의 이름을 적는다', items }, null, 1) + '\n');
console.log(`칸 ${cells.length} · 말 줄 ${lines.length}(자료 ${D.lines.length} · 더한 이름 ${extra.join(', ') || '없음'}) · 그림 ${D.art.length} · 방법 ${Object.values(NAME).join(' ')} · ready ${ready}`);
