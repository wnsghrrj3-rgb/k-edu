// 생활과 마음의 자료를 핸드오프에서 옮긴다. 손으로 고치지 않는다: 고칠 때는 핸드오프 kedu/kids/areas/life/tools/make_s<단계>.py 의 표를 고쳐 다시 만들고 이것을 다시 돌린다.
//   node scripts/kids_areas/life/make.mjs [단계 1] [--handoff ../handoff]
// 나오는 것: kids/house/areas/life/ 의 manifest.json · s<단계>/{cells,grad,life}.json · voice/lines.json · art/registry.json. 다른 단계의 몫은 그대로 둔다
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), OUT = path.join(ROOT, 'kids/house/areas/life'), arg = process.argv.slice(2), at = arg.indexOf('--handoff'), N = +(arg.find((a) => /^[1-6]$/.test(a)) || 1);
const HAND = path.resolve(ROOT, at >= 0 ? arg[at + 1] : (arg.find((a) => a.startsWith('--handoff=')) || '--handoff=../handoff').slice(10));
const D = JSON.parse(fs.readFileSync(path.join(HAND, `kedu/kids/areas/life/s${N}_자료.json`), 'utf8'));
for (const c of D.cells) for (const r of c.items.rounds) if (r.ans === 'x.bubbletowel') r.after = '헹구기';      // 자료의 「비누로 뽀득뽀득」은 거품투성이 수건을 고친 말로 맞지 않는다: 거품은 물로 헹군다
const rows = (L) => '[\n' + L.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n', put = (f, s) => { fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true }); fs.writeFileSync(path.join(OUT, f), s); }, old = (f) => { try { return JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')); } catch (e) { return null; } };

// 방법 번호 → play/methods/ 에서 같은 번호로 시작하는 파일의 이름
const FILES = fs.readdirSync(path.join(ROOT, 'kids/house/play/methods')), NAME = {}, lost = [];
for (const m of Object.keys(D.methods)) { const f = FILES.find((x) => x.startsWith(m + '_')); if (f) NAME[m] = f.slice(4, -3); else lost.push(m); }
if (lost.length) console.log('못 찾은 놀이 방법 번호: ' + lost.join(' '));
const name = (m) => NAME[m] || m, rename = (r) => ({ ...r, m: name(r.m) });
const cells = D.cells.map((c) => ({ ...c, methods: c.methods.map(name), items: { rounds: c.items.rounds.map(rename) } }));
const G = (g) => ({ ...g, questions: g.questions.map(rename) });

// 말 줄. 목소리가 정해진 줄(line_who)은 그 목소리마다 하나, 나머지는 이야기꾼. where = 쓰이는 칸. 열쇠는 단계마다 따로(1단계 l001 · 2단계 s2.l001)이고, 글이 그대로면 열쇠도 그대로라 소리를 다시 만들지 않는다
const where = {}, use = (s, id) => { if (s) (where[s] = where[s] || new Set()).add(id); }, NAMES = Object.fromEntries(D.art.map((a) => [a.key.slice(5), a.name])), OWN = { jorim: '조림이 거야', hana: '하나 거야', duri: '두리 거야' };
const spotLine = (k) => OWN[(D.owners || {})[k]] || ((D.greet || []).find((g) => g.scene === k) || {}).line || NAMES[k];      // 그림책 장면의 점을 누르면 들리는 말: 주인이 있으면 「누구 거야」, 때 그림이면 그때의 인사, 아니면 물건 이름
const FEEL = { happy: '기뻐요', sad: '슬퍼요', ...D.feelings }, mood = (k) => FEEL[(/^(?:\w+\.)?(\w+)$/.exec(k || '') || [])[1]];      // 얼굴을 맞힌 뒤에 들리는 마음의 이름
const extra = [], more = (s, id) => { use(s, id); if (!D.lines.includes(s) && !extra.includes(s)) extra.push(s); };
const STEP = { 1: { 'w.wet': '물 묻히기', 'w.soap': '비누칠', 'w.rinse': '헹구기', 'w.dry': '수건으로 닦기' }, 3: { 'r.look': '양쪽 살피기', 'l.green': '초록불엔 건너요', 'r.handup': '손 들고 건너요' } }[N] || {}, step = (k) => STEP[k] || NAMES[k];      // 차례를 맞게 놓았을 때 들리는 말
const scan = (r, id) => {
  for (const k of ['say', 'hear', 'after']) use(r[k], id); (r.asks || []).forEach((a) => use(a.say, id)); (r.spots && Array.isArray(r.spots) ? r.spots : []).forEach((k) => more(spotLine(k), id));
  if (r.ask) use(r.ask + ' 찾아 봐', id); if (r.shown && r.pointed) use(D.lines.find((l) => l.startsWith(r.shown.length ? '다음은 뭘' : '맨 먼저 뭘')), id);
  for (const k of [r.ans, ...(r.steps || []).map((s) => s.ans), r.sample]) if (typeof k === 'string') { if (mood(k)) use(mood(k), id); if (['m09', 'm12'].includes(r.m) && r.kind !== 'turn') more(step(k), id); }
};
for (const c of D.cells) { use(c.head, c.id); c.items.rounds.forEach((r) => scan(r, c.id)); if (c.strand === '인사') c.items.rounds.forEach((r) => use(r.hear, c.id)); }
D.grad.questions.forEach((r) => scan(r, `life-${N}-grad`)); D.peek.questions.forEach((r) => scan(r, `life-${N}-peek`)); ['잘했어', '같이 해 보자', '한 번 더 해 볼까', '내일 또 하자'].forEach((s) => use(s, 'common'));
const PRE = N === 1 ? 'l' : `s${N}.l`, before = old('voice/lines.json') || [], mine = (l) => (l.stage || 1) === N, base = (l) => l.id.slice(PRE.length).split('.')[0], had = {}; for (const l of before.filter(mine)) had[l.text] = base(l); let top = Math.max(0, ...Object.values(had).map(Number));
const num = (s) => had[s] || (had[s] = String(++top).padStart(3, '0'));
const lines = [...D.lines, ...extra].flatMap((text) => { const id = PRE + num(text), w = [...(where[text] || ['life'])], who = D.line_who[text]; return who ? who.map((role) => ({ id: id + '.' + role, text, role, stage: N, where: w })) : [{ id, text, role: 'guide', stage: N, where: w }]; });
const all = [...before.filter((l) => !mine(l)), ...lines].sort((a, b) => (a.stage || 1) - (b.stage || 1));

// 그림 자리표: 공통에 같은 사물이 있으면 그 이름(temp), 없으면 이 영역이 코드로 그린다('code', art/art.js). word = 그림 아래에 늘 보이는 낱말 글자(null 이면 없음). 진짜 그림이 오면 file 에 적는다(다시 돌려도 지킨다)
const COMMON = { soap: 'word.soap', towel: 'toy.bath.towel', ball: 'card.ball', block: 'card.block', bowl: 'prop.dogbowl', bigshoe: 'prop.shoe.dress', slide: 'card.slide', swing: 'card.swing', car: 'card.car', 'car@3': 'card.car', bus: 'card.bus', doll: 'card.doll', book: 'card.book', tissue: 'word.tissue', boot: 'prop.shoe.boot', 'h.bin': 'word.trash_can', 'h.laundry': 'prop.laundrybasket', 'h.toybox': 'toy.living.toybox.open' }, HOUSE = JSON.parse(fs.readFileSync(path.join(ROOT, 'kids/house/art/registry.json'), 'utf8')).items;
for (const k of Object.values(COMMON)) if (!HOUSE[k]) throw new Error('공통 그림에 없다: ' + k);
// 이름은 같은데 단계마다 다른 그림(1단계의 who.* 는 이름표 바구니, 2단계부터는 얼굴 딱지 …)은 이름 뒤에 @단계 를 붙여 따로 둔다. art.js 가 그 단계 것을 먼저 찾는다
const ALT = { 2: { 'd.hat': '@2', 'who.hana': '@2', 'who.duri': '@2', 'who.jorim': '@2' }, 3: { car: '@3', 'who.duri': '@2', 'who.hana': '@2', 'who.jorim': '@2' } }[N] || {}, reg = old('art/registry.json') || { items: {} }, was = reg.items, items = { ...was };
for (const a of D.art) { const k = a.key + (ALT[a.key.slice(5)] || ''), o = was[k] || {}, first = Math.min(N, o.stage || N); items[k] = first < N ? o : { name: a.name, temp: COMMON[k.slice(5)] || 'code', file: o.file || '', word: a.word, stage: N, ask: a.ask }; }
const alt = { ...reg.alt, ...(Object.keys(ALT).length ? { [N]: Object.fromEntries(Object.entries(ALT).filter(([k]) => D.art.some((a) => a.key === 'life.' + k)).map(([k, v]) => ['life.' + k, 'life.' + k + v])) } : {}) };

const color = /AREA_COLORS = \{[^}]*life: '(#[0-9a-f]{6})'/.exec(fs.readFileSync(path.join(ROOT, 'kids/house/areas/api.js'), 'utf8'))[1], m0 = old('manifest.json'), stages = { ...(m0 && m0.stages) }, ready = !!(stages[N] && stages[N].ready);      // ready 는 검사를 다 지난 뒤 손으로 참으로. 다시 돌려도 지킨다
stages[N] = { ready, cells: cells.length, path: `s${N}/cells.json` };
put('manifest.json', JSON.stringify({ id: 'life', name: '생활과 마음', say: '생활', color, icon: 'art/door.svg', stages, version: 1 }, null, 1) + '\n');
const pickD = Object.fromEntries(['wash', 'greet', 'owners', 'events', 'people', 'dress', 'home', 'wear', 'feelings', 'brush', 'cross', 'sayof'].filter((k) => D[k]).map((k) => [k, D[k]]));
put(`s${N}/cells.json`, rows(cells)); put(`s${N}/grad.json`, JSON.stringify({ grad: G(D.grad), peek: G(D.peek) }, null, 1) + '\n'); put(`s${N}/life.json`, JSON.stringify({ ...pickD, step: Object.fromEntries((D.wash || D.dress || [...D.brush, ...D.cross]).map((k) => [k, step(k)])), spots: Object.fromEntries([...new Set(D.cells.flatMap((c) => c.items.rounds.flatMap((r) => (Array.isArray(r.spots) ? r.spots : []))))].map((k) => [k, spotLine(k)])) }, null, 1) + '\n');
put('voice/lines.json', rows(all)); put('art/registry.json', JSON.stringify({ _: 'make.mjs 가 쓴다. 진짜 그림이 오면 file 에 이 폴더 안의 이름을 적는다. word = 그림 아래의 낱말 글자. alt = 그 단계에서 대신 쓰는 이름', alt, items }, null, 1) + '\n');
console.log(`${N}단계: 칸 ${cells.length} · 말 줄 ${lines.length}(자료 ${D.lines.length} · 더한 이름 ${extra.join(', ') || '없음'}) · 그림 ${D.art.length} · 방법 ${Object.values(NAME).join(' ')} · ready ${ready}`);
