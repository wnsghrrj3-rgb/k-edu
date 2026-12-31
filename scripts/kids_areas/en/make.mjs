// 영어 1~3단계의 자료를 핸드오프에서 옮긴다. 손으로 고치지 않는다: 글을 고칠 때는 핸드오프 kedu/kids/areas/en/tools/ 의 make_s1.py · make_s23.py 를 고쳐 다시 만들고 이것을 다시 돌린다.
//   node scripts/kids_areas/en/make.mjs [1 2 3] [--ready] [--handoff=../handoff-en]      단계를 안 적으면 명함에 있는 단계 모두. 핸드오프 사본에 없으면 그 저장소의 origin/main 에서 읽는다
// 나오는 것: kids/house/areas/en/ 의 manifest.json · s<N>/{cells,words,chants,grad,books}.json · voice/lines.json(1단계) · voice/lines.s<N>.json(2단계부터)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), OUT = path.join(ROOT, 'kids/house/areas/en'), arg = process.argv.slice(2);
// 자료의 방법 번호(80번 4절) → play/methods/ 의 이름(m04_fetch.js 의 fetch). 21 따라 말하기 · 22 그림책 읽기는 영어 폴더의 것
const METHOD = { 1: 'put', 2: 'pair', 4: 'fetch', 5: 'hide', 6: 'trace', 7: 'command', 8: 'sort', 11: 'bakery', 12: 'stepping', 13: 'listen', 16: 'compare', 18: 'chant', 19: 'picture', 20: 'teach', 21: 'repeat', 22: 'book' };
// 그림 자리표의 짝: 자료의 card.<낱말> 이 공통 art/registry.json 에 없을 때. 여기에 없으면 word.<낱말>, 그것도 없으면 이 영역의 임시 그림(art/draw.js). 동작과 마음은 조림이 그림
const ART = {
  'card.sit': 'jo:sit0', 'card.jump': 'jo:jump', 'card.run': 'act:run:jo:run2', 'card.stop': 'with:jo:side0~word.stop', 'card.eat': 'jo:br2', 'card.drink': 'act:drink:jo:sit0', 'card.walk': 'act:walk:jo:walk1', 'card.sleep': 'jo:sleep', 'card.rice': 'word.steamed_rice',
  'card.big': 'x1.1:card.bear', 'card.small': 'x0.5:card.bear', 'card.happy': 'jo:laugh', 'card.sad': 'jo:sit3',
  'card.stand': 'jo:side0', 'card.open': 'with:jo:side1~word.open_door', 'card.close': 'with:jo:side1~card.door', 'card.wash': 'act:wash:jo:laugh', 'card.laugh': 'act:laugh:jo:laugh', 'card.cry': 'act:cry:jo:sit3', 'card.under': 'word.jo_under', 'card.in': 'word.jo_in', 'card.on': 'word.jo_on',
  'card.quilt': 'prop.blanket', 'card.box': 'prop.box', 'card.shirt': 'prop.shirt', 'card.puppy': 'card.dog', 'card.watermelon': 'toy.market.watermelon', 'card.kid': 'word.child', 'card.lamp': 'gift.lamp', 'card.plate': 'prop.plate', 'card.blanket': 'prop.blanket', 'card.fridge': 'toy.kitchen.fridge.closed', 'card.flag': 'gift.flag', 'card.towel': 'prop.towel.long',
  'card.bell': 'gift.bell', 'card.basket': 'prop.basket', 'card.curtain': 'prop.curtain', 'card.vase': 'gift.vase', 'card.slippers': 'prop.shoe.slipper', 'card.boots': 'prop.shoe.boot', 'card.dress': 'prop.dress',
  'card.sing': 'act:sing:jo:laugh', 'card.hop': 'act:jump:jo:jump', 'card.throw': 'act:toss:jo:wave', 'card.catch': 'with:jo:br0~card.ball', 'card.push': 'with:jo:walk0~prop.box', 'card.pull': 'with:jo:sniff~word.rope', 'card.draw': 'with:jo:bow~card.crayon', 'card.read': 'with:jo:sit1~card.book',
};
const OWN_FIRST = new Set('back pear lamp'.split(' ').map((x) => 'card.' + x));      // 자리표에 이름이 같은 다른 그림이 있는 것
const HAND = path.resolve(ROOT, (arg.find((a) => a.startsWith('--handoff=')) || '--handoff=../handoff-en').slice(10)), READY = arg.includes('--ready');
const read = (rel) => { const f = path.join(HAND, rel); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : execFileSync('git', ['-C', HAND, 'show', 'origin/main:' + rel], { encoding: 'utf8', maxBuffer: 1 << 26 }); };
const json = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')), REG = json('kids/house/art/registry.json').items, MINE = new Set([...fs.readFileSync(path.join(OUT, 'art/draw.js'), 'utf8').matchAll(/^ {2}(\w+):/gm)].map((m) => m[1]));
const color = /AREA_COLORS = \{[^}]*en: '(#[0-9a-f]{6})'/.exec(fs.readFileSync(path.join(ROOT, 'kids/house/areas/api.js'), 'utf8'))[1];
const name = (m) => { if (!METHOD[m]) throw new Error('모르는 방법 번호: ' + m); return METHOD[m]; }, key = (w) => w.replace(/[ -]/g, '_');
const face = (w) => { const k = w.art.slice(5), f = ART[w.art] || (MINE.has(k) && OWN_FIRST.has(w.art) ? 'en.' + k : REG[w.art] ? w.art : REG['word.' + k] ? 'word.' + k : MINE.has(k) ? 'en.' + k : ''); if (!f) throw new Error('그림이 없다: ' + w.art); for (const x of f.match(/(card|word|prop|gift|toy)\.[\w.]+/g) || []) if (!REG[x]) throw new Error('자리표에 없다: ' + x); return f; };
const rows = (L) => '[\n' + L.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n', put = (f, s) => { fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true }); fs.writeFileSync(path.join(OUT, f), s); };

// ── 소리에만 넣는 것(글은 자료 그대로)
const PAUSE = (ms) => `<break time="${ms}ms"/>`, NAME = (x) => `<say-as interpret-as="characters">${x}</say-as>`, SP = (s) => ({ ssml: '<speak>' + s + '</speak>' });
// 노래의 글자 이름은 하나씩 끊어 읽게 한다(박자 자리에 놓는 것은 align.py)
const letters = (s) => SP(s.split(' ').map((x) => (x === 'and' ? 'and' : x + '.')).join(PAUSE(700)));
// 챈트 가운데 빠르게 읽힌 줄(낱말 하나에 0.56초가 안 되던 것)은 쉼표 자리를 띄워 만든다. 두 문장인 줄은 사이를 0.8초. 2단계부터는 쉼표가 있는 줄을 모두 띄운다
const FAST = 'hello.2 move1.1 move1.3 food1.1 food1.2 food1.3 food1.4 animal1.2 animal1.3 animal1.4 color.1 color.2 color.3 color.4 toy.3 move2.2 move2.3 ride.1 ride.3 animal2.1 animal2.2 animal2.4 thing.1 thing.2 thing.4 sky.2 sky.4 feel.1 feel.3 feel.4'.split(' ');
function sound(n, id, s) {
  if (id.startsWith('abc.')) return letters(s);
  if (id.startsWith('ch.')) { if (/[.!] /.test(s) && (n > 1 || /[.] /.test(s))) return SP(s.replace(/([.!]) /g, '$1' + PAUSE(600))); if (/, ./.test(s) && (n > 1 || FAST.includes(id.slice(3)))) return SP(s.replace(/, /g, ', ' + PAUSE(350))); return {}; }
  if (/^(ln|lq|ls|lf|l3)\./.test(id)) { const L = id.split('.')[1]; if (/^l3/.test(id)) return SP(s.replace(/, /g, ', ' + PAUSE(300))); return SP(s.replace(new RegExp('\\b' + L + '\\b'), NAME(L))); }      // 「A」 를 관사로 읽지 않게
  return {};
}

function make(n) {
  const D = JSON.parse(read(`kedu/kids/areas/en/s${n}_자료.json`)), S = `s${n}/`;
  const words = D.words.map((w) => ({ en: w.en, ko: w.ko, kind: w.kind, unit: w.unit, art: w.art, f: face(w), text: w.text })), WORD = Object.fromEntries(words.map((w) => [w.en, w])), NEW = words.map((w) => w.en);
  // 2단계부터: 앞 단계에서 배운 낱말(known_used)과 두 낱말 말(red apple)도 그림이 있어야 한다
  const base = n > 1 ? Object.fromEntries([1, 2].filter((k) => k < n).flatMap((k) => JSON.parse(read(`kedu/kids/areas/en/s${k}_자료.json`)).words).map((w) => [w.en, w])) : {};
  const know = (w) => { if (WORD[w] || /^(hello|bye-bye)$/.test(w)) return; const b = base[w]; if (!b) throw new Error('모르는 낱말 ' + w); WORD[w] = { en: b.en, ko: b.ko, kind: b.kind, unit: '', art: b.art, f: face(b), text: b.text, old: true }; words.push(WORD[w]); };
  const phrase = (p) => { if (WORD[p]) return; const f = PHRASE(p, (w) => { know(w); return WORD[w].f; }); WORD[p] = { en: p, kind: 'ph', unit: '', f, text: D.lines['tw.' + key(p)].text.replace(/\.$/, '').toLowerCase(), old: true }; words.push(WORD[p]); };
  for (const c of D.cells) for (const r of c.items.rounds) { for (const w of [r.target, ...(r.others || [r.other]), r.did, r.word]) if (w && !/^[A-Z]$/.test(w)) (/ /.test(w) && D.lines['tw.' + key(w)] ? phrase : know)(w); }
  for (const q of (D.probe || {}).questions || []) for (const w of [q.target, ...(q.others || [q.other]), q.word]) if (w && !/^[A-Z]$/.test(w)) know(w);
  const round = (r) => { const { other, ...x } = r; return { ...x, method: name(r.method), others: r.others || [other] }; };
  const cells = D.cells.map((c) => { const { method_names, material, ...x } = c; return { ...x, methods: c.methods.map(name), items: { ...c.items, rounds: c.items.rounds.map(round) } }; });
  // 챈트 한 줄에서 빛날 그림: 그 줄에 나오는 이 묶음의 낱말. 묶음의 낱말이 없으면 아는 낱말, 그것도 없으면 앞 줄의 것(「yum yum yum!」)
  const chants = D.chants.map((c) => { let last = []; const unit = words.filter((w) => w.unit === c.id).map((w) => w.en), glow = c.text.map((s) => { const low = s.toLowerCase().replace(/[^a-z' -]/g, ' '), has = (w) => new RegExp(`\\b${w}s?\\b`).test(low), all = words.filter((w) => w.kind !== 'ph' && has(w.en)).map((w) => w.en), one = all.filter((w) => !all.some((x) => x !== w && x.includes(w) && has(x))), own = one.filter((x) => unit.includes(x)); return (last = own.length ? own : one.length ? one : last); }); if (!glow[0].length) glow[0] = glow.find((g) => g.length) || [unit[0]]; for (let i = 1; i < 4; i++) if (!glow[i].length) glow[i] = glow[i - 1]; return { ...c, glow }; });
  const songs = D.cells.filter((c) => c.items.song).map((c) => ({ id: c.items.song, lines: c.items.lines, text: c.items.text }));
  // 말 줄이 쓰이는 칸
  const where = {}, use = (k, id) => { if (!D.lines[k]) throw new Error('말 줄에 없다: ' + k + ' (' + id + ')'); (where[k] = where[k] || new Set()).add(id); };
  for (const c of D.cells) { use(c.head_line, c.id); for (const r of c.items.rounds) { for (const k of [r.say, r.then, r.first, ...(r.count_with || [])]) if (k) use(k, c.id); for (const w of [r.target, ...(r.others || [r.other]), r.did]) if (WORD[w] && D.lines['w.' + key(w)]) use('w.' + key(w), c.id); } for (const l of [c.items.after, ...(c.items.lines || []), ...(c.items.intro || [])]) if (l) use(l, c.id); if (c.items.chant) for (const l of D.chants.find((x) => x.id === c.items.chant).lines) use(l, c.id); }
  const lines = Object.entries(D.lines).map(([id, l]) => ({ id, text: l.text, role: l.lang === 'en' ? 'en' : 'guide', ...sound(n, id, l.text), where: [...(where[id] || ['en'])] })), has = new Set(lines.map((l) => l.id));
  // 자료의 말 줄에 없어서 더한 것: 문에 들어올 때의 한마디 · 졸업선과 살펴보기의 머리말 · 앞 단계의 낱말 이름
  const more = (id, text, role = 'guide', w = 'en') => { if (!has.has(id)) { lines.push({ id, text, role, ...sound(n, id, text), where: [w] }); has.add(id); } };
  more('door', '영어', 'guide', 'door'); more('h.grad', (D.grad && D.grad.head) || '조림이랑 다 같이 해 보자'); more('h.probe', (D.probe && D.probe.head) || '어디까지 아는지 볼까?');
  for (const w of words) if (w.kind !== 'ph' && !/^(hello|bye-bye)$/.test(w.en)) more('w.' + key(w.en), w.text[0].toUpperCase() + w.text.slice(1) + '.', 'en');
  const grad = n === 1 ? D.grad : { ...D.grad, head: '조림이랑 다 같이 해 보자', new: NEW }, probe = { ...D.probe, head: D.probe.head || '어디까지 아는지 볼까?', questions: D.probe.questions.map((q) => ({ ...round({ method: q.kind === 'pair-case' ? 2 : 13, ...q }) })) };
  put(S + 'cells.json', rows(cells)); put(S + 'words.json', rows(words)); put(S + 'chants.json', JSON.stringify({ chants, songs }, null, 1) + '\n'); put(S + 'grad.json', JSON.stringify({ grad, probe }, null, 1) + '\n'); if (D.books && n > 2) put(S + 'books.json', rows(D.books)); put(n === 1 ? 'voice/lines.json' : `voice/lines.s${n}.json`, rows(lines));
  console.log(`${n}단계: 칸 ${cells.length}(옆 ${cells.filter((c) => c.side).length}) · 낱말 ${NEW.length}(그 밖 ${words.length - NEW.length}) · 챈트 ${chants.length} · 노래 ${songs.length} · 말 줄 ${lines.length}`); return cells.length;
}
// 두 낱말 말의 그림: 색은 그 색을 입은 것, 크기는 크기만 다른 것, 수는 그만큼, 나머지는 마음과 빠르기의 표시를 얹는다
function PHRASE(p, f) {
  const [a, b] = p.split(' '), N = { two: 2, three: 3, four: 4, five: 5 }[a], k = `${a}_${b}`; if (N) return `grp:${N}:${f(b)}`; if (a === 'big') return 'x1.1:' + f(b); if (a === 'small') return 'x0.5:' + f(b); if (a === 'hot' || a === 'cold') return `with:${f(b)}~word.${a}`; if (a === 'fast' || a === 'slow') return `act:${a}:${f(b)}`; if (MINE.has(k)) return 'en.' + k; throw new Error('두 낱말 말의 그림이 없다: ' + p);
}

// ready 는 검사(check.mjs)를 다 지난 뒤 --ready 로 참으로 바꾼다. 다시 돌려도 바꾼 값을 지킨다
let man; try { man = JSON.parse(fs.readFileSync(path.join(OUT, 'manifest.json'), 'utf8')); } catch (e) { man = { stages: {} }; }
const want = arg.filter((a) => /^[1-6]$/.test(a)).map(Number), L = want.length ? want : Object.keys(man.stages).map(Number), stages = { ...man.stages };
for (const n of L) stages[n] = { ready: READY || (man.stages[n] || {}).ready === true, cells: make(n), path: `s${n}/cells.json` };
put('manifest.json', JSON.stringify({ id: 'en', name: '영어', say: '영어', color, icon: 'art/door.svg', stages, version: Math.max(...Object.keys(stages)) }, null, 1) + '\n'); console.log('ready ' + Object.entries(stages).map(([k, s]) => k + ':' + s.ready).join(' '));
