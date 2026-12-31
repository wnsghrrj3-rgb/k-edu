// 우리말의 자료를 핸드오프에서 옮긴다. 손으로 고치지 않는다: 글을 고칠 때는 핸드오프 kedu/kids/areas/ko/tools/data_s*.py 를 고쳐 다시 만들고 이것을 다시 돌린다.
//   node scripts/kids_areas/ko/make.mjs 1 [2 3] [--handoff=../handoff]
// 나오는 것: kids/house/areas/ko/ 의 manifest.json · s<단계>/{cells,words,weeks,grad,letters,faces,lines}.json · voice/lines.json(단계마다의 말 줄을 모은 것) · art/registry.json(빈 자리만 더한다)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';

// 자료의 방법 번호 → play/methods/ 의 이름(80번 4절의 스물). letter · story · book 은 이 영역의 방법(areas/ko/methods/)
const METHOD = { m02: 'pair', m04: 'fetch', m05: 'hide', m06: 'trace', m07: 'command', m08: 'sort', m09: 'order', m12: 'stepping', m13: 'listen', m14: 'build', m15: 'drum', m16: 'compare', m17: 'stamp', m18: 'chant', m19: 'picture', m20: 'teach', letter: 'letter', story: 'story', book: 'book' };
const STAGES = process.argv.slice(2).filter((a) => /^[1-6]$/.test(a)).map(Number); if (!STAGES.length) STAGES.push(1);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), OUT = path.join(ROOT, 'kids/house/areas/ko');
const HAND = path.resolve(ROOT, (process.argv.find((a) => a.startsWith('--handoff=')) || '--handoff=../handoff').slice(10));
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8')), rows = (L) => '[\n' + L.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n', put = (f, s) => { fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true }); fs.writeFileSync(path.join(OUT, f), s); };
const HOUSE = read(path.join(ROOT, 'kids/house/course/words.json')), FACE = Object.fromEntries(HOUSE.words.map((w) => [w.id, w.f])), BYKO = {}; for (const g of ['letter', 'only', 'words']) for (const w of HOUSE[g]) BYKO[w.ko] = w.f;
const NAMES = read(path.join(OUT, 'art/names.json')), color = /AREA_COLORS = \{ ko: '(#[0-9a-f]{6})'/.exec(fs.readFileSync(path.join(ROOT, 'kids/house/areas/api.js'), 'utf8'))[1];
const name = (m) => { if (!METHOD[m]) throw new Error('모르는 방법 번호: ' + m); return METHOD[m]; };
const regP = path.join(OUT, 'art/registry.json'), REG = read(regP), slot = (k, temp) => { REG.items[k] = { file: (REG.items[k] || {}).file || null, temp }; return k; }, { K2 } = await import(new URL('../../../kids/house/areas/ko/art/temp2.js', import.meta.url)); let NM = NAMES; const drawn = (ko) => NM[ko] || BYKO[ko] || (K2[ko] ? 'ko:' + ko : null);
let man; try { man = read(path.join(OUT, 'manifest.json')); } catch (e) { man = {}; }
man = { id: 'ko', name: '우리말', say: '우리말', color, icon: 'art/door.svg', stages: man.stages || {}, version: 1 };

for (const N of STAGES) {
  NM = { ...NAMES, ...NAMES['@' + N] };      // 소리가 같은 말(눈 · 밤)은 단계마다 뜻이 다르다
  const D = read(path.join(HAND, `kedu/kids/areas/ko/s${N}_자료.json`)), miss = new Set(), lines0 = { ...D.lines };
  // 낱말의 그림: 낱말 방의 것 → 없으면 자리표 card.<번호> 를 두고 임시 그림(art/names.json · 낱말 방의 같은 말)
  const wordFace = (w) => { if (FACE[w.id]) return FACE[w.id]; const t = drawn(w.ko); if (!t) { miss.add(w.ko); return 'card.' + w.id; } return slot('card.' + w.id, t); };
  const words = D.words.map((w) => ({ id: w.id, ko: w.ko, theme: w.theme, kind: w.kind, week: w.week, f: wordFace(w), say: w.say, ask: w.ask })), BYID = Object.fromEntries(words.map((w) => [w.id, w.f])), THIS = Object.fromEntries(words.map((w) => [w.ko, w.f]));
  // 낱말의 번호 없이 글로만 나오는 것(닻 낱말 · 읽을 낱말 · 박자의 낱말 · 받침 글자)의 그림: 글 → 그림
  const faces = {}, faceOf = (t, id) => { const f = (id && (FACE[id] || BYID[id])) || (id && /^ko\d/.test(id) && NM[t]) || NM[t] || THIS[t] || drawn(t); if (!f) miss.add(t); faces[t] = f || 'ko:?'; };
  const cells = D.cells.map((c) => ({ ...c, methods: c.methods.map(name), first_time: (c.first_time || []).map(name) }));
  // 옛이야기 1~4권의 가운데 판: 책방의 대본을 그대로 읽는다. 글은 여기로 옮겨 이 영역의 빠르기로 소리를 만든다. 아이가 누를 말 = 그 장면의 「누를 것」 첫째
  for (const c of cells) if (c.items.ref) {
    const T = read(path.join(ROOT, `kids/house/tales/${c.items.no}.json`)), q = T.ask.ko[0], id = `bk.${c.items.no}`; c.items.scenes = T.scenes.map((s, i) => { const say = `${id}.${i + 1}`; lines0[say] = s.ko.join(' ').replace(/「|」/g, ''); return { picture: '', say, text: s.ko.join(' '), press: null, word: s.spots[0].ko, spot: s.spots[0].box, tale: s.art }; });
    lines0[id + '.q'] = q.q; c.items.ask = { say: id + '.q', text: q.q, right: q.a[0], others: q.a.slice(1), faces: q.f }; for (const s of c.items.scenes) lines0['tw.' + s.word] = s.word; for (const a of q.a) lines0['ta.' + a] = a; c.items.parent = T.parent;
  }
  // 자료에 없는 말 줄을 채운다(내가 더한 것): 한 글자씩 천천히 읽어 줄 글자 · 조립한 글자로 시작하는 낱말 · 써 볼 글자 · 문장의 낱말 하나하나 · 「더 긴 말」 물음
  if (N > 1) { const have = new Set(Object.values(lines0)), need = (p, x) => { if (!have.has(x)) { have.add(x); lines0[p + x] = x; } };
    for (const c of cells) { const I = c.items; if (I.kind === 'readword') for (const w of I.words) [...w.text].forEach((x) => need('gl.', x)); if (I.kind === 'beat') { for (const w of I.items) { need('rw.', w.text); [...w.text].forEach((x) => need('gl.', x)); } lines0['beat.q'] = '어느 말이 더 길지?'; } for (const s of I.sylls || []) if (s.word) need('sw.', s.word); if (N === 3 && I.kind === 'book') for (const x of I.scenes) need('tw.', x.word); if (I.kind === 'write') for (const x of I.targets) if (/^[가-힣]+$/.test(x) && x !== '이름') need(x.length > 1 ? 'rw.' : 'gl.', x); if (I.kind === 'makesent') for (const s of I.sents) s.text.split(' ').forEach((x) => need('ms.', x)); if (I.kind === 'write' && I.mode === 'name') lines0['name.fallback'] = '조림이'; }
  }
  const where = {}, use = (k, id) => { if (k) (where[k] = where[k] || new Set()).add(id); };
  for (const c of cells) {
    use('head.' + c.id, c.id); const I = c.items; for (const w of I.words || []) if (typeof w === 'string') { use('w.' + w, c.id); use('q.' + w, c.id); }
    for (const p of I.pairs || []) { use(p.say, c.id); if (lines0[p.say + '.o']) use(p.say + '.o', c.id); if (p.a) for (const w of [p.a, p.b]) { use('w.' + w, c.id); use('q.' + w, c.id); } if (p.anchor) { use(p.anchor, c.id); use('ls.' + p.ch, c.id); faceOf(p.text); } }
    for (const s of I.scenes || []) use(s.say, c.id); if (I.ask) use(I.ask.say, c.id); if (I.kind === 'myname') { use('name.fallback', c.id); use('name.call', c.id); } if (I.kind === 'draw') use('draw.end', c.id);
    if (I.kind === 'letter') { use(I.sound, c.id); use(I.name, c.id); for (const a of I.anchors) { use(a.say, c.id); faceOf(a.text, a.word); } }
    for (const ch of I.letters || []) use('ls.' + ch, c.id); if (I.kind === 'leadfind') for (const w of I.words) { use('w.' + w.word, c.id); faceOf(w.text, w.word); }
    if (['readword', 'sight'].includes(I.kind)) for (const w of I.words) { use(w.say, c.id); faceOf(w.text, w.word); } if (I.kind === 'beat') for (const w of I.items) faceOf(w.text, w.word);
    for (const s of I.sylls || []) { use(s.say, c.id); if (s.word) faceOf(s.word); } for (const s of I.makes || []) { use('gl.' + s.text, c.id); use('gl.' + s.base, c.id); faceOf(s.text); } for (const s of I.sents || []) use(s.say, c.id);
  }
  if (N === 1) for (const t of D.anchors_without_card || []) slot('ko.anchor.' + t, faces[t]), faces[t] = 'ko.anchor.' + t;
  // 낱자: 소리 · 이름 · 닻 낱말 셋(letter 칸에서)
  const letters = [...new Set([...Object.keys(D.lines)].filter((k) => k.startsWith('ls.')).map((k) => k.slice(3)))].map((ch) => { const c = cells.find((x) => x.items.kind === 'letter' && x.items.ch === ch), sy = cells.flatMap((x) => x.items.sylls || []); return { ch, sound: 'ls.' + ch, name: 'ln.' + ch, week: c ? c.week : 0, anchors: c ? c.items.anchors.map((a) => ({ text: a.text, say: a.say })) : [] }; });
  if (miss.size && process.argv.includes('--soft')) console.log(`${N}단계 그림이 없는 말: ${[...miss].join(' ')}`);
  if (miss.size && !process.argv.includes('--soft')) throw new Error(`${N}단계 그림이 없는 말 ${miss.size}: ${[...miss].join(' ')}`);      // --soft: 그림을 그리기 전에 말 줄만 먼저 뽑을 때
  const lines = Object.entries(lines0).map(([id, text]) => ({ id, text, role: 'guide', where: [...(where[id] || ['ko'])] }));
  // ready 는 검사(check.mjs)를 다 지난 뒤 손으로 참으로 바꾼다. 다시 돌려도 바꾼 값을 지킨다
  man.stages[N] = { ready: ((man.stages || {})[N] || {}).ready === true, cells: cells.length, path: `s${N}/cells.json` };
  put(`s${N}/cells.json`, rows(cells)); put(`s${N}/words.json`, rows(words)); put(`s${N}/weeks.json`, rows(D.weeks)); put(`s${N}/grad.json`, JSON.stringify(D.grad, null, 1) + '\n'); put(`s${N}/letters.json`, rows(letters)); put(`s${N}/faces.json`, JSON.stringify(faces, null, 1) + '\n'); put(`s${N}/lines.json`, rows(lines));
  console.log(`${N}단계: 칸 ${cells.length} · 낱말 ${words.length} · 주 ${D.weeks.length} · 말 줄 ${lines.length} · 낱자 ${letters.length} · ready ${man.stages[N].ready}`);
}
put('manifest.json', JSON.stringify(man, null, 1) + '\n');
put('voice/lines.json', rows(Object.keys(man.stages).flatMap((n) => read(path.join(OUT, `s${n}/lines.json`)).map((l) => ({ ...l, stage: +n })))));
for (const k of (await import(new URL('../../../kids/house/areas/ko/art/temp.js', import.meta.url))).names()) if (!REG.items['ko:' + k]) slot('ko:' + k, 'code');      // 코드로 그린 임시 그림도 저마다 제 자리를 갖는다
fs.writeFileSync(regP, '{\n ' + JSON.stringify('note') + ': ' + JSON.stringify(REG.note) + ',\n "items": {\n' + Object.entries(REG.items).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n }\n}\n');
