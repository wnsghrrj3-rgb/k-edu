// 영어 1단계(씨앗)의 자료를 핸드오프에서 옮긴다. 손으로 고치지 않는다: 글을 고칠 때는 핸드오프 kedu/kids/areas/en/tools/make_s1.py 를 고쳐 다시 만들고 이것을 다시 돌린다.
//   node scripts/kids_areas/en/make.mjs [--handoff=../handoff]        핸드오프 사본이 뒤처져 있으면 그 저장소의 origin/main 에서 읽는다
// 나오는 것: kids/house/areas/en/ 의 manifest.json · s1/{cells,words,chants,grad}.json · voice/lines.json
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';

// 자료의 방법 번호(80번 4절) → play/methods/ 의 이름(m04_fetch.js 의 fetch)
const METHOD = { 4: 'fetch', 5: 'hide', 7: 'command', 8: 'sort', 11: 'bakery', 12: 'stepping', 13: 'listen', 16: 'compare', 18: 'chant', 19: 'picture', 20: 'teach' };
// 그림 자리표의 짝: 자료의 card.<낱말> 이 공통 art/registry.json 에 없을 때. 낱말 방(course/words.json)이 쓰는 그림과 같고, 동작과 마음은 조림이 그림
const ART = {
  'card.mom': 'word.mom', 'card.dad': 'word.dad', 'card.baby': 'word.baby', 'card.cow': 'word.cow', 'card.rice': 'word.steamed_rice',
  'card.sit': 'jo:sit0', 'card.jump': 'jo:jump', 'card.run': 'act:run:jo:run2', 'card.stop': 'with:jo:side0~word.stop', 'card.eat': 'jo:br2', 'card.drink': 'act:drink:jo:sit0', 'card.walk': 'act:walk:jo:walk1', 'card.sleep': 'jo:sleep',
  'card.big': 'x1.1:card.bear', 'card.small': 'x0.5:card.bear', 'card.happy': 'jo:laugh', 'card.sad': 'jo:sit3',
};
// 글자 이름은 하나씩 끊어 읽게 한다(박자 자리에 놓는 것은 align.py)
const letters = (s) => '<speak>' + s.split(' ').map((x) => (x === 'and' ? 'and' : x + '.')).join('<break time="700ms"/>') + '</speak>';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), OUT = path.join(ROOT, 'kids/house/areas/en'), REL = 'kedu/kids/areas/en/s1_자료.json';
const HAND = path.resolve(ROOT, (process.argv.find((a) => a.startsWith('--handoff=')) || '--handoff=../handoff').slice(10));
const read = () => { const f = path.join(HAND, REL); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : execFileSync('git', ['-C', HAND, 'show', 'origin/main:' + REL], { encoding: 'utf8', maxBuffer: 1 << 26 }); };
const D = JSON.parse(read()), json = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')), REG = json('kids/house/art/registry.json').items;
const color = /AREA_COLORS = \{[^}]*en: '(#[0-9a-f]{6})'/.exec(fs.readFileSync(path.join(ROOT, 'kids/house/areas/api.js'), 'utf8'))[1];
const name = (m) => { if (!METHOD[m]) throw new Error('모르는 방법 번호: ' + m); return METHOD[m]; };
const face = (w) => { const f = REG[w.art] ? w.art : ART[w.art]; if (!f) throw new Error('그림이 없다: ' + w.art); for (const x of f.match(/(card|word)\.\w+/g) || []) if (!REG[x]) throw new Error('자리표에 없다: ' + x); return f; };
const rows = (L) => '[\n' + L.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n', put = (f, s) => { fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true }); fs.writeFileSync(path.join(OUT, f), s); };

const words = D.words.map((w) => ({ en: w.en, ko: w.ko, kind: w.kind, unit: w.unit, art: w.art, f: face(w) })), WORD = Object.fromEntries(words.map((w) => [w.en, w]));
// 옆 칸 둘(076 · 082)은 챈트 판이 있는데 어느 챈트인지가 자료에 없다: 묶음의 챈트를 쓴다
for (const c of D.cells) if (!c.items.chant && (c.items.rounds || []).some((r) => name(r.method) === 'chant')) c.items.chant = c.unit;
// flower 가 답으로 한 번만 나온다(설계는 두 번 넘게): 065 넷째 판의 답(rain, 다른 데서 네 번)과 다른 것을 맞바꾼다. 자료가 고쳐지면 저절로 하지 않는다
{ const r = D.cells.find((c) => c.id === 'en-1-065').items.rounds[3]; if (r.target === 'rain' && r.other === 'flower') Object.assign(r, { target: 'flower', other: 'rain', say: 'q.flower' }); }
const cells = D.cells.map((c) => { const { method_names, material, ...x } = c; return { ...x, methods: c.methods.map(name), items: { ...c.items, rounds: c.items.rounds.map((r) => ({ ...r, method: name(r.method) })) } }; });
// 챈트 한 줄에서 빛날 그림: 그 줄에 나오는 이 묶음의 낱말. 묶음의 낱말이 없으면 아는 낱말(「Dog, dog, woof」), 그것도 없으면 앞 줄의 것(「yum yum yum!」)
const chants = D.chants.map((c) => { let last = []; const unit = words.filter((w) => w.unit === c.id).map((w) => w.en), glow = c.text.map((s) => { const L = [...new Set(s.toLowerCase().match(/[a-z]+/g))], own = L.filter((x) => unit.includes(x)), any = L.filter((x) => WORD[x]); return (last = own.length ? own : any.length ? any : last); }); return { ...c, glow }; });
const songs = D.cells.filter((c) => c.items.song).map((c) => ({ id: c.items.song, lines: c.items.lines, text: c.items.text }));

// 챈트 가운데 빠르게 읽힌 줄(낱말 하나에 0.56초가 안 되던 것)은 쉼표 자리를 띄워 만든다. 두 문장인 줄은 사이를 0.8초. 줄은 그대로 한 파일이고 글도 자료 그대로다
const FAST = 'hello.2 move1.1 move1.3 food1.1 food1.2 food1.3 food1.4 animal1.2 animal1.3 animal1.4 color.1 color.2 color.3 color.4 toy.3 move2.2 move2.3 ride.1 ride.3 animal2.1 animal2.2 animal2.4 thing.1 thing.2 thing.4 sky.2 sky.4 feel.1 feel.3 feel.4'.split(' '), PAUSE = (ms) => `<break time="${ms}ms"/>`;
const beat = (id, s) => (/[.] /.test(s) && id.startsWith('ch.') ? { ssml: '<speak>' + s.replace('. ', '.' + PAUSE(600)) + '</speak>' } : /, ./.test(s) && FAST.includes(id.slice(3)) ? { ssml: '<speak>' + s.replace(/, /g, ', ' + PAUSE(350)) + '</speak>' } : {});

// 말 줄이 쓰이는 칸
const where = {}, use = (k, id) => { if (!D.lines[k]) throw new Error('말 줄에 없다: ' + k + ' (' + id + ')'); (where[k] = where[k] || new Set()).add(id); };
for (const c of D.cells) { use(c.head_line, c.id); for (const r of c.items.rounds) { use(r.say, c.id); for (const w of [r.target, r.other, r.did]) if (WORD[w]) use('w.' + w, c.id); } if (c.items.after) use(c.items.after, c.id); for (const l of c.items.lines || []) use(l, c.id); if (c.items.chant) for (const l of D.chants.find((x) => x.id === c.items.chant).lines) use(l, c.id); }
const lines = Object.entries(D.lines).map(([id, l]) => ({ id, text: l.text, role: l.lang === 'en' ? 'en' : 'guide', ...(id.startsWith('abc.') ? { ssml: letters(l.text) } : beat(id, l.text)), where: [...(where[id] || ['en'])] }));
lines.push({ id: 'door', text: '영어', role: 'guide', where: ['door'] });      // 문에 들어올 때의 한마디(지시문 관문 2). 자료의 346 줄에는 없다

// ready 는 검사(check.mjs)를 다 지난 뒤 --ready 로 참으로 바꾼다. 다시 돌려도 바꾼 값을 지킨다
let ready = process.argv.includes('--ready'); try { ready = ready || JSON.parse(fs.readFileSync(path.join(OUT, 'manifest.json'), 'utf8')).stages['1'].ready === true; } catch (e) { /* 처음 */ }
const man = { id: 'en', name: '영어', say: '영어', color, icon: 'art/door.svg', stages: { 1: { ready, cells: cells.length, path: 's1/cells.json' } }, version: 1 };

put('manifest.json', JSON.stringify(man, null, 1) + '\n'); put('s1/cells.json', rows(cells)); put('s1/words.json', rows(words)); put('s1/chants.json', JSON.stringify({ chants, songs }, null, 1) + '\n'); put('s1/grad.json', JSON.stringify({ grad: D.grad, probe: { ...D.probe, questions: D.probe.questions.map((q) => ({ ...q, method: name(q.method) })) } }, null, 1) + '\n'); put('voice/lines.json', rows(lines));
console.log(`칸 ${cells.length}(옆 ${cells.filter((c) => c.side).length}) · 낱말 ${words.length} · 챈트 ${chants.length} · 노래 ${songs.length} · 말 줄 ${lines.length} · ready ${ready}`);
