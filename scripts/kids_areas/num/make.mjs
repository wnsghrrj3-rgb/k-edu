// 수와 모양의 자료 옮기기 — 핸드오프의 areas/num/s<단계>_자료.json → kids/house/areas/num/ 의 명함 · 칸 · 졸업선 · 낱말 글자 · 말 줄 · 그림 자리표. 손으로 옮겨 적지 않는다.
//   node scripts/kids_areas/num/make.mjs --handoff ../handoff [--stage 2]      단계를 주지 않으면 1. 다른 단계의 것은 건드리지 않는다(말 줄과 그림 자리표는 더한다)
import { STROKES, LINES } from './strokes.mjs'; import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), OUT = path.join(ROOT, 'kids/house/areas/num'), i = process.argv.indexOf('--handoff'); if (i < 0) { console.error('--handoff <핸드오프 저장소의 자리>'); process.exit(2); }
const si = process.argv.indexOf('--stage'), ST = si < 0 ? 1 : +process.argv[si + 1], S = 's' + ST; if (![1, 2, 3].includes(ST)) { console.error('--stage 1 · 2 · 3'); process.exit(2); }
const D = JSON.parse(fs.readFileSync(path.join(process.argv[i + 1], `kedu/kids/areas/num/${S}_자료.json`), 'utf8'));
const { UI } = await import(pathToFileURL(path.join(ROOT, 'kids/house/voice/ui.js'))), color = /AREA_COLORS = \{[^}]*num: '(#[0-9a-f]{6})'/.exec(fs.readFileSync(path.join(ROOT, 'kids/house/areas/api.js'), 'utf8'))[1];
const put = (f, s) => { fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true }); fs.writeFileSync(path.join(OUT, f), s); }, old = (f) => { try { return JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')); } catch (e) { return null; } }, rows = (L) => '[\n' + L.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n';

// 놀이 방법 이름: m02 → play/methods/m02_pair.js 의 pair
const FILES = fs.readdirSync(path.join(ROOT, 'kids/house/play/methods')), lost = new Set(), nameOf = (m) => { const f = FILES.find((x) => x.startsWith(m + '_')); if (!f) { lost.add(m); return m; } return f.slice(4, -3); };
const named = (r) => ({ ...r, m: nameOf(r.m) }), cells = D.cells.map((c) => ({ ...c, methods: c.methods.map(nameOf), items: { ...c.items, rounds: c.items.rounds.map(named) } })), quiz = (q) => ({ ...q, questions: q.questions.map(named) });

// 말 줄. 자료의 줄 + 수 낱말 + 사물 이름 + 소리 · 몸짓 낱말 + 틀의 방법이 하는 말. 번호는 글에서 나온다(줄이 늘어도 다른 줄의 소리 파일은 그대로)
const NUM = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열하나', '열둘', '열셋', '열넷', '열다섯', '열여섯', '열일곱', '열여덟', '열아홉', '스물'].slice(0, D.stage.max_n + 1), READ = ['영', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구', '십'], NTH = ['', '첫째', '둘째', '셋째', '넷째', '다섯째'];
const NAME = Object.fromEntries(D.art.map((a) => [a.key.slice(4), a.name])), UIS = ['demo', 'together', 'tapDog', 'bagTap', 'noOne', 'binNo', 'stampNo', 'chantHear', 'chantTap', 'chantFill', ...(ST > 2 ? ['orderTap', 'orderNo', 'orderFull', 'traceOff'] : [])];
const EXTRA = { ...Object.fromEntries(UIS.map((k) => ['ui.' + k, UI[k]])), 'door.pick': '하고 싶은 것을 눌러 봐', ...(ST === 2 ? {} : { 'ask.circle': '동그란 걸 찾아 봐', 'ask.triangle': '세모난 걸 찾아 봐', 'ask.square': '네모난 걸 찾아 봐' }) };
const where = new Map(), use = (s, id) => { if (!where.has(s)) where.set(s, new Set()); if (id) where.get(s).add(id); }, grad = `num-${ST}-grad`;
D.lines.forEach((s) => use(s)); NUM.slice(1).forEach((s) => use(s, 'count')); Object.values(EXTRA).forEach((s) => use(s, 'common')); use('같이 해 보자', 'common'); use('멍', 'common');
const things = (r) => ['thing', 'hold', 'sample', 'opts', 'paper', 'things', 'boxes', 'shown', 'spots', 'cmds', 'beats', 'pattern', 'row', 'cards'].flatMap((k) => r[k] ?? []).filter((x) => typeof x === 'string' && NAME[x]);
for (const [id, L, more] of [...D.cells.map((c) => [c.id, c.items.rounds, [c.head]]), [grad, D.grad.questions, []], [`num-${ST}-peek`, D.peek.questions, []]]) {
  more.forEach((s) => use(s, id));
  for (const r of L) {
    use(r.say, id); if (r.after) use(r.after, id); things(r).forEach((x) => use(NAME[x], id)); if (['more', 'less', 'same', 'pattern'].includes(r.claim) || (ST === 1 && r.claim)) ['이쪽이 더 많아', '이쪽이 더 적어', '둘이 똑같아', '여기가 틀렸어'].forEach((s) => use(s, id)); if (r.n && !r.kind) use(`모두 ${NUM[r.n]}!`, id);
    if (r.card === 'digit' && r.opts) r.opts.forEach((k) => use(k ? `${READ[k]}, ${NUM[k]}!` : '영, 하나도 없어!', id)); if (r.kind === 'ordinal') NTH.slice(1).forEach((s) => use(s, id)); if (r.face === 'digit') r.seq?.forEach((k) => use(READ[k], id)); if (r.kind === 'split') for (let a = 1; a < r.total; a++) use(`${NUM[a]}하고 ${NUM[r.total - a]}!`, id);
  }
}
const key = Object.fromEntries([...NUM.slice(1).map((s, k) => [s, 'n' + (k + 1)]), ...NUM.slice(1).map((s, k) => [`모두 ${s}!`, 'all' + (k + 1)]), ...Object.entries(EXTRA).map(([k, s]) => [s, k])]), idOf = (s) => key[s] || 't' + createHash('sha1').update(s).digest('hex').slice(0, 8);
// 다른 단계의 줄은 그대로 두고 이 단계의 것만 바꿔 넣는다. stages = 그 줄을 쓰는 단계들(소리는 단계마다 따로 만든다: voice.py)
const L0 = new Map((old('voice/lines.json') || []).map((x) => [x.text, { ...x, stages: (x.stages || [1]).filter((n) => n !== ST), where: x.where.filter((w) => !w.startsWith(`num-${ST}-`)) }]));
for (const [text, w] of where) { const x = L0.get(text) || { id: idOf(text), text, role: 'guide', where: [], stages: [] }; x.where = [...new Set([...x.where.filter((v) => v !== 'num'), ...w])]; x.stages = [...x.stages, ST].sort(); L0.set(text, x); }
const lines = [...L0.values()].filter((x) => x.stages.length).map((x) => ({ ...x, where: x.where.length ? x.where : ['num'] })); if (new Set(lines.map((x) => x.id)).size !== lines.length) throw new Error('말 줄 번호가 겹친다');

// 그림 자리표. use = 공통 자리표의 같은 사물(jo: 는 조림이 그림), 없으면 art/art.js 가 코드로 그린다. file 에 진짜 그림을 적으면 그것이 앞선다(다시 돌려도 지킨다)
const USE = { bread: 'card.bread', ball: 'card.ball', duck: 'card.duck', sock: 'prop.sock.red', 'sock.dot': 'prop.sock.dot', shoe: 'card.shoe', boot: 'prop.shoe.boot', cup: 'card.cup', spoon: 'card.spoon', berry: 'card.strawberry', apple: 'card.apple', pin: 'prop.pin', flower: 'card.flower', doll: 'card.doll', car: 'card.car', carrot: 'card.carrot', egg: 'card.egg', hat: 'card.hat', book: 'card.book', star: 'card.star', circle: 'card.circle', triangle: 'card.triangle', square: 'card.square', 'o.clock': 'card.clock', 't.hanger': 'prop.hanger', 's.box': 'prop.box', 's.toast': 'prop.bread.loaf', meow: 'card.cat', kung: 'prop.drum', woof: 'jo:laugh', sit: 'jo:sit0', jump: 'jo:jump',
  dog: 'card.dog', cat: 'card.cat', rabbit: 'card.rabbit', bird: 'card.bird', fish: 'card.fish', bus: 'card.bus', bike: 'card.bike', train: 'card.train', banana: 'card.banana', grape: 'card.grapes', shirt: 'prop.shirt', pants: 'card.pants', melon: 'toy.market.watermelon', balloon: 'card.balloon', basket: 'prop.basket', 'c.food': 'card.spoon', 'c.wear': 'prop.hanger' };
const HOUSE = JSON.parse(fs.readFileSync(path.join(ROOT, 'kids/house/art/registry.json'), 'utf8')).items, was = (old('art/registry.json') || {}).items || {}; for (const u of Object.values(USE)) if (!u.startsWith('jo:') && !HOUSE[u]) throw new Error('공통 자리표에 없다: ' + u);
const items = { ...was, ...Object.fromEntries(D.art.map((a) => { const u = USE[a.key.slice(4)]; return [a.key, { name: a.name, ...(u ? { use: u } : { code: true }), file: (was[a.key] || {}).file || '' }]; })) }; if (ST > 1) for (const k of Object.keys(was)) if (was[k].name) items[k].name = was[k].name;

const stages = (old('manifest.json') || {}).stages || {}, ready = (stages[ST] || {}).ready === true; stages[ST] = { ready, cells: cells.length, path: S + '/cells.json' };      // ready 는 검사가 다 지나간 뒤 손으로 참으로 바꾼다. 다시 돌려도 지킨다
put('manifest.json', JSON.stringify({ id: 'num', name: '수와 모양', say: '수', color, icon: 'art/door.svg', stages, version: 1 }, null, 1) + '\n');
put(S + '/cells.json', rows(cells)); put(S + '/grad.json', JSON.stringify({ grad: quiz(D.grad), peek: quiz(D.peek) }, null, 1) + '\n'); put(S + '/words.json', JSON.stringify(D.words, null, 1) + '\n'); put('voice/lines.json', rows(lines)); put('art/registry.json', JSON.stringify({ _: 'scripts/kids_areas/num/make.mjs 가 만든다. file 에 그림을 적으면 그것을 쓴다', items }, null, 1) + '\n');
// 숫자의 획. 카드의 숫자도 쓰기의 길도 이것으로 그린다(보는 모양과 쓰는 모양이 같다). 차례의 글(how)은 3단계 자료의 strokes
{ const how = D.strokes || JSON.parse(fs.readFileSync(path.join(process.argv[i + 1], 'kedu/kids/areas/num/s3_자료.json'), 'utf8')).strokes; put('s3/strokes.json', JSON.stringify({ _: '100×100 칸 안의 길. 배열의 차례가 획 차례다. 모양은 scripts/kids_areas/num/strokes.mjs, 차례의 글은 핸드오프 s3_자료.json', items: Object.fromEntries(Object.entries(STROKES).map(([k, d]) => [k, { how: how[k] || '', d }])), lines: LINES }, null, 1) + '\n'); }
console.log(`${ST}단계: 칸 ${cells.length} · 졸업선 ${D.grad.questions.length} · 살펴보기 ${D.peek.questions.length} · 낱말 ${Object.keys(D.words).length} · 말 줄 ${where.size}(모든 단계 ${lines.length}) · 그림 ${D.art.length}(공통 ${Object.keys(USE).length}) · 못 찾은 방법 ${[...lost].join(', ') || '없음'} · ready ${ready}`);
