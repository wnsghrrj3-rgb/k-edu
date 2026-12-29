// 노래와 그리기 1단계의 자료 옮기기 — 핸드오프의 areas/art/s1_자료.json → kids/house/areas/art/ 의 명함 · 칸 · 노래 · 주 · 졸업선 · 말 줄 · 그림 자리표. 손으로 옮겨 적지 않는다.
//   node scripts/kids_areas/art/make.mjs --handoff ../handoff-art
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), OUT = path.join(ROOT, 'kids/house/areas/art');
const i = process.argv.indexOf('--handoff'); if (i < 0) { console.error('--handoff <핸드오프 저장소의 자리>'); process.exit(2); }
const D = JSON.parse(fs.readFileSync(path.join(process.argv[i + 1], 'kedu/kids/areas/art/s1_자료.json'), 'utf8'));
const color = /AREA_COLORS = \{[^}]*art: '(#[0-9a-f]{6})'/.exec(fs.readFileSync(path.join(ROOT, 'kids/house/areas/api.js'), 'utf8'))[1];
const put = (f, s) => { fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true }); fs.writeFileSync(path.join(OUT, f), s); };
const old = (f) => { try { return JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')); } catch (e) { return null; } };
const rows = (L) => '[\n' + L.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n';

// 놀이 방법 이름: m18 → play/methods/m18_chant.js 의 chant. a1 · a2 · a3 은 이 영역의 것
const OWN = { a1: 'paint', a2: 'free', a3: 'dot' }, FILES = fs.readdirSync(path.join(ROOT, 'kids/house/play/methods')), lost = new Set();
const nameOf = (m) => { if (OWN[m]) return OWN[m]; const f = FILES.find((x) => x.startsWith(m + '_')); if (!f) { lost.add(m); return m; } return f.slice(4, -3); };
const named = (r) => ({ ...r, m: nameOf(r.m) }), quiz = (q) => ({ ...q, questions: q.questions.map(named) });
const cells = D.cells.map((c) => ({ ...c, methods: c.methods.map(nameOf), items: { ...c.items, rounds: c.items.rounds.map(named) } }));

// 말 줄. 번호는 글에서 나온다(줄이 늘어도 다른 줄의 소리 파일은 그대로). 노랫말 줄은 song.<노래>.<줄> 그대로
const DOOR = '하고 싶은 것을 눌러 봐', where = new Map(), use = (s, id) => { if (!where.has(s)) where.set(s, new Set()); if (id) where.get(s).add(id); }, singers = new Map(), sing = (k, id) => { if (!singers.has(k)) singers.set(k, new Set()); singers.get(k).add(id); };
D.lines.forEach((s) => use(s)); use(DOOR, 'door');
['잘했어', '같이 해 보자', '노래가 멈췄어', '다시 시작!', '다 칠했다!', '다 그렸다!', '멋진 그림이야'].forEach((s) => use(s, 'common'));
const NAME = Object.fromEntries(D.art.map((a) => [a.key.slice(4), a.name])), COLOR = Object.keys(D.colors);
for (const [id, L, head] of [...D.cells.map((c) => [c.id, c.items.rounds, c.head]), ['art-1-grad', D.grad.questions], ['art-1-peek', D.peek.questions]]) {
  if (head) use(head, id);
  for (const r of L) {
    use(r.say, id); if (r.ask_say) use(r.ask_say, id); if (r.m === 'm20') use(r.right ? '응, 잘 멈췄어' : '아니, 더 쳤어', id);
    for (const k of [...(r.opts || []), ...(r.palette || [])]) if (COLOR.includes(k)) use(NAME[k], id);
    if (r.song) (r.lines || [1, 2]).forEach((n) => sing(`song.${r.song}.${n}`, id)); if (/^song\./.test(r.sound || '')) sing(r.sound, id); (r.spots || []).forEach((s) => sing(s + '.1', id));
  }
}
const known = new Set([...D.lines, DOOR]), bad = [...where.keys()].filter((s) => !known.has(s)); if (bad.length) throw new Error('자료의 말 줄에 없는 말: ' + bad.join(' | '));
const lines = [
  ...[...where].map(([text, w]) => ({ id: text === DOOR ? 'door.pick' : 't' + createHash('sha1').update(text).digest('hex').slice(0, 8), text, role: 'guide', where: w.size ? [...w] : ['art'] })),
  ...Object.entries(D.song_lines).map(([id, text]) => ({ id, text, role: 'guide', where: ['song.' + id.split('.')[1], ...(singers.get(id) || [])] })),
];
if (new Set(lines.map((x) => x.id)).size !== lines.length) throw new Error('말 줄 번호가 겹친다');

// 그림 자리표. use = 공통 자리표의 같은 사물, 없으면 art/ 의 코드 그림. file 에 진짜 그림을 적으면 그것이 앞선다(다시 돌려도 지킨다). kind 가 pic 인 것은 늘 코드 그림
const USE = { sun: 'card.sun', drum: 'prop.drum', apple: 'card.apple', banana: 'card.banana', milk: 'card.milk', car: 'card.car', train: 'card.train', bike: 'card.bike', plane: 'card.airplane', umbrella: 'card.umbrella', boots: 'prop.shoe.boot', rain: 'card.rain', dog: 'card.dog', s1: 'card.star', bell: 'gift.bell', curtain: 'prop.curtain', tail: 'card.tail' };
const HOUSE = JSON.parse(fs.readFileSync(path.join(ROOT, 'kids/house/art/registry.json'), 'utf8')).items, was = (old('art/registry.json') || {}).items || {};
for (const u of Object.values(USE)) if (!HOUSE[u]) throw new Error('공통 자리표에 없다: ' + u);
const items = Object.fromEntries(D.art.map((a) => { const u = USE[a.key.slice(4)]; return [a.key, { name: a.name, kind: a.kind, ...(u ? { use: u } : { code: true }), ...(a.kind === 'pic' ? {} : { file: (was[a.key] || {}).file || '' }) }]; }));

const ready = ((((old('manifest.json') || {}).stages || {})['1'] || {}).ready) === true;      // 검사가 다 지나간 뒤 손으로 참으로 바꾼다. 다시 돌려도 지킨다
put('manifest.json', JSON.stringify({ id: 'art', name: '노래와 그리기', say: '노래와 그리기', color, icon: 'art/door.svg', stages: { 1: { ready, cells: cells.length, path: 's1/cells.json' } }, version: 1 }, null, 1) + '\n');
put('s1/cells.json', rows(cells)); put('s1/songs.json', rows(D.songs)); put('s1/weeks.json', rows(D.weeks));
put('s1/grad.json', JSON.stringify({ grad: quiz(D.grad), peek: quiz(D.peek) }, null, 1) + '\n'); put('voice/lines.json', rows(lines));
put('art/registry.json', JSON.stringify({ _: 'scripts/kids_areas/art/make.mjs 가 만든다. file 에 그림을 적으면 그것을 쓴다', colors: D.colors, items }, null, 1) + '\n');
console.log(`칸 ${cells.length} · 노래 ${D.songs.length} · 주 ${D.weeks.length} · 졸업선 ${D.grad.questions.length} · 살펴보기 ${D.peek.questions.length} · 말 줄 ${lines.length}(노랫말 ${Object.keys(D.song_lines).length}) · 그림 ${D.art.length}(공통 ${Object.keys(USE).length}) · 못 찾은 방법 ${[...lost].join(', ') || '없음'} · ready ${ready}`);
