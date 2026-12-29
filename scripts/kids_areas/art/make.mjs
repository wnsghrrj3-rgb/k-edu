// 노래와 그리기의 자료 옮기기 — 핸드오프의 areas/art/s<단계>_자료.json → kids/house/areas/art/ 의 명함 · 칸 · 노래 · 주 · 졸업선 · 낱말 글자 · 말 줄 · 그림 자리표. 손으로 옮겨 적지 않는다.
//   node scripts/kids_areas/art/make.mjs --handoff ../handoff-art --stage 2      단계를 주지 않으면 1
//   node scripts/kids_areas/art/make.mjs --voice --stage 2                       그 단계의 말 줄만 골라 voice/tools/make_voice.py 를 돌린다(열쇠는 환경 변수 GOOGLE_TTS_KEY 로만. 파이썬이 따로 있으면 KEDU_PYTHON). 바뀐 줄만 만든다
// voice/lines.json 은 세 단계가 한 벌이다. 줄마다 stages 에 쓰는 단계가 적힌다. 같은 글은 한 줄이고 소리 파일만 단계마다 따로(voice/s<단계>/)
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), OUT = path.join(ROOT, 'kids/house/areas/art');
const arg = (k) => { const i = process.argv.indexOf('--' + k); return i < 0 ? null : process.argv[i + 1]; }, N = +(arg('stage') || 1), RATE = [0, .8, .85, .9][N]; if (!RATE) { console.error('--stage 1 · 2 · 3'); process.exit(2); }
const put = (f, s) => { fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true }); fs.writeFileSync(path.join(OUT, f), s); };
const old = (f) => { try { return JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')); } catch (e) { return null; } };
const rows = (L) => '[\n' + L.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n';

if (process.argv.includes('--voice')) {      // 도구는 lines.json 을 통째로 읽는다: 그 단계의 줄만 담은 임시 자리에서 돌리고, 소리와 목록만 가져온다
  const V = path.join(OUT, 'voice'), tmp = path.join(V, `.tmp_s${N}`), sub = `s${N}`; fs.mkdirSync(tmp, { recursive: true }); 
  // 같은 글이 두 줄이면(노래 이름과 노랫말 첫 줄) 한 줄로 묶는다: 도구가 돌 때마다 하나를 지우고 다시 만드는 것을 막는다. 이미 만든 파일의 번호를 그대로 쓴다
  const had = (old(`voice/${sub}/manifest.json`) || {}).files || {}, one = new Map(); for (const { stages, ...l } of old('voice/lines.json').filter((x) => x.stages.includes(N))) { const k = l.role + '|' + l.text, o = one.get(k), id = had[k] ? path.basename(had[k], '.mp3') : (o || l).id; one.set(k, { ...(o || l), id, where: [...new Set([...(o ? o.where : []), ...l.where])] }); }
  fs.writeFileSync(path.join(tmp, 'lines.json'), rows([...one.values()]));
  if (fs.existsSync(path.join(V, sub))) fs.cpSync(path.join(V, sub), path.join(tmp, sub), { recursive: true });
  const r = spawnSync(process.env.KEDU_PYTHON || 'python', ['voice/tools/make_voice.py', '--root', path.relative(ROOT, tmp).replaceAll('\\', '/'), '--rate', String(RATE), '--out-sub', sub], { cwd: ROOT, stdio: 'inherit' });
  if (r.status === 0) fs.cpSync(path.join(tmp, sub), path.join(V, sub), { recursive: true }); fs.rmSync(tmp, { recursive: true, force: true }); process.exit(r.status == null ? 1 : r.status);
}
if (!arg('handoff')) { console.error('--handoff <핸드오프 저장소의 자리>'); process.exit(2); }
const D = JSON.parse(fs.readFileSync(path.join(arg('handoff'), `kedu/kids/areas/art/s${N}_자료.json`), 'utf8'));
const color = /AREA_COLORS = \{[^}]*art: '(#[0-9a-f]{6})'/.exec(fs.readFileSync(path.join(ROOT, 'kids/house/areas/api.js'), 'utf8'))[1];

// 놀이 방법 이름: m18 → play/methods/m18_chant.js 의 chant. a1~a6 은 이 영역의 것
const OWN = { a1: 'paint', a2: 'free', a3: 'dot', a4: 'mix', a5: 'press', a6: 'build' }, FILES = fs.readdirSync(path.join(ROOT, 'kids/house/play/methods')), lost = new Set();
const nameOf = (m) => { if (OWN[m]) return OWN[m]; const f = FILES.find((x) => x.startsWith(m + '_')); if (!f) { lost.add(m); return m; } return f.slice(4, -3); };
const named = (r) => ({ ...r, m: nameOf(r.m) }), quiz = (q) => ({ ...q, questions: q.questions.map(named) });
const cells = D.cells.map((c) => ({ ...c, methods: c.methods.map(nameOf), items: { ...c.items, rounds: c.items.rounds.map(named) } }));

// 말 줄. 번호는 글에서 나온다(줄이 늘어도 다른 줄의 소리 파일은 그대로). 노랫말 줄은 song.<노래>.<줄> 그대로
const DOOR = '하고 싶은 것을 눌러 봐', where = new Map(), use = (s, id) => { if (!where.has(s)) where.set(s, new Set()); if (id) where.get(s).add(id); }, singers = new Map(), sing = (k, id) => { if (!singers.has(k)) singers.set(k, new Set()); singers.get(k).add(id); };
D.lines.forEach((s) => use(s)); use(DOOR, 'door');
['잘했어', '같이 해 보자', '노래가 멈췄어', '다시 시작!', '다 칠했다!', '다 그렸다!', '다 찍었다!', '다 만들었다!', '멋진 그림이야', '이제 네 차례', '쿵', '짝', '노래가 빨라졌어', '노래가 느려졌어'].filter((s) => D.lines.includes(s)).forEach((s) => use(s, 'common'));
const NAME = Object.fromEntries(D.art.map((a) => [a.key.slice(4), a.name])), COLOR = Object.keys(D.colors), TELL = N === 1 ? (r) => (r.right ? '응, 잘 멈췄어' : '아니, 더 쳤어') : null;
for (const [id, L, head] of [...D.cells.map((c) => [c.id, c.items.rounds, c.head]), [`art-${N}-grad`, D.grad.questions], [`art-${N}-peek`, D.peek.questions]]) {
  if (head) use(head, id);
  for (const r of L) {
    use(r.say, id); if (r.ask_say) use(r.ask_say, id); if (r.m === 'm20' && TELL) use(TELL(r), id);
    for (const k of [...(r.opts || []), ...(r.palette || []), r.out]) if (COLOR.includes(k) && k !== 'white') use(NAME[k], id);
    if (r.song) (r.lines || [1, 2]).forEach((n) => sing(`song.${r.song}.${n}`, id)); if (/^song\./.test(r.sound || '')) sing(r.sound, id); (r.spots || []).forEach((s) => sing(s + '.1', id));
  }
}
// 놀이 방법이 끝에 하는 말. 자료의 말 줄에 없는 단계도 있어 쓰는 방법에 따라 더한다
const PLUS = { a1: '다 칠했다!', m06: '다 그렸다!', a5: '다 찍었다!', a6: '다 만들었다!', a2: '멋진 그림이야' }, added = []; for (const [id, L] of [...D.cells.map((c) => [c.id, c.items.rounds]), [`art-${N}-grad`, D.grad.questions], [`art-${N}-peek`, D.peek.questions]]) for (const r of L) { const s = PLUS[r.m]; if (!s) continue; if (!D.lines.includes(s) && !added.includes(s)) added.push(s); use(s, id); }
if (added.length) console.log('자료의 말 줄에 없어 더한 말: ' + added.join(' | '));
const known = new Set([...D.lines, ...added, DOOR]), bad = [...where.keys()].filter((s) => !known.has(s)); if (bad.length) throw new Error('자료의 말 줄에 없는 말: ' + bad.join(' | '));
// 낱말 글자를 누르면 그 낱말이 들린다. 말 줄에도 집의 목소리에도 없는 낱말은 2단계부터 한 줄씩 더한다(1단계는 고침 지시문이 새 말 줄을 넷으로 정했다)
const songText = new Set(Object.values(D.song_lines)), HV = JSON.parse(fs.readFileSync(path.join(ROOT, 'kids/house/voice/manifest.json'), 'utf8')).files, words = D.words;
const mute = [...new Set(Object.values(words))].filter((w) => !where.has(w) && !songText.has(w) && !HV['guide|' + w]); if (N > 1) mute.forEach((w) => use(w, 'word'));
const fresh = [
  ...[...where].map(([text, w]) => ({ id: text === DOOR ? 'door.pick' : 't' + createHash('sha1').update(text).digest('hex').slice(0, 8), text, role: 'guide', where: w.size ? [...w] : ['art'] })),
  ...Object.entries(D.song_lines).map(([id, text]) => ({ id, text, role: 'guide', where: ['song.' + id.split('.')[1], ...(singers.get(id) || [])] })),
];
// 다른 단계의 줄은 그대로 두고 이 단계의 몫만 갈아 끼운다
const mineCell = new RegExp(`^art-${N}-`), all = new Map((old('voice/lines.json') || []).map((l) => [l.id, { ...l, stages: (l.stages || [1]).filter((s) => s !== N), where: l.where.filter((w) => !mineCell.test(w)) }]));
for (const l of fresh) { const o = all.get(l.id); if (o && o.text !== l.text) throw new Error('말 줄 번호가 겹친다: ' + l.id); all.set(l.id, { ...l, where: [...new Set([...(o ? o.where : []), ...l.where])], stages: [...(o ? o.stages : []), N].sort() }); }
const lines = [...all.values()].filter((l) => l.stages.length);

// 그림 자리표. use = 공통 자리표의 같은 사물, 없으면 art/ 의 코드 그림. file 에 진짜 그림을 적으면 그것이 앞선다(다시 돌려도 지킨다). kind 가 pic 인 것은 늘 코드 그림
const USE = { sun: 'card.sun', drum: 'prop.drum', apple: 'card.apple', banana: 'card.banana', milk: 'card.milk', car: 'card.car', train: 'card.train', bike: 'card.bike', plane: 'card.airplane', umbrella: 'card.umbrella', boots: 'prop.shoe.boot', rain: 'card.rain', dog: 'card.dog', s1: 'card.star', bell: 'gift.bell', curtain: 'prop.curtain', tail: 'card.tail', ...(N > 1 ? USE23() : {}) };
function USE23() { return { clock: 'card.clock', frog: 'card.frog', moon: 'card.moon', bird: 'card.bird', home: 'card.house', house: 'card.house', bubble: 'card.bubble', rabbit: 'card.rabbit', elephant: 'card.elephant', door: 'card.door', snowman: 'gift.snowman' }; }
const HOUSE = JSON.parse(fs.readFileSync(path.join(ROOT, 'kids/house/art/registry.json'), 'utf8')).items, reg = old('art/registry.json') || {}, was = reg.items || {};
for (const u of Object.values(USE)) if (!HOUSE[u]) throw new Error('공통 자리표에 없다: ' + u);
const items = { ...was }; for (const a of D.art) { if (N > 1 && was[a.key]) continue; const u = USE[a.key.slice(4)]; items[a.key] = { name: a.name, kind: a.kind, ...(u ? { use: u } : { code: true }), ...(a.kind === 'pic' ? {} : { file: (was[a.key] || {}).file || '' }) }; }

const man = old('manifest.json') || {}, st = man.stages || {}, ready = (st[N] || {}).ready === true;      // 검사가 다 지나간 뒤 손으로 참으로 바꾼다. 다시 돌려도 지킨다
put('manifest.json', JSON.stringify({ id: 'art', name: '노래와 그리기', say: '노래와 그리기', color, icon: 'art/door.svg', stages: { ...st, [N]: { ready, cells: cells.length, path: `s${N}/cells.json` } }, version: 1 }, null, 1) + '\n');
put(`s${N}/cells.json`, rows(cells)); put(`s${N}/songs.json`, rows(D.songs)); put(`s${N}/weeks.json`, rows(D.weeks)); put(`s${N}/words.json`, JSON.stringify(words, null, 1) + '\n');
put(`s${N}/grad.json`, JSON.stringify({ grad: quiz(D.grad), peek: quiz(D.peek) }, null, 1) + '\n'); put('voice/lines.json', rows(lines));
put('art/registry.json', JSON.stringify({ _: 'scripts/kids_areas/art/make.mjs 가 만든다. file 에 그림을 적으면 그것을 쓴다', colors: { ...reg.colors, ...D.colors }, items }, null, 1) + '\n');
console.log(`${N}단계 칸 ${cells.length} · 노래 ${D.songs.length} · 주 ${D.weeks.length} · 졸업선 ${D.grad.questions.length} · 살펴보기 ${D.peek.questions.length} · 말 줄 ${fresh.length}(노랫말 ${Object.keys(D.song_lines).length} · 낱말만 ${N > 1 ? mute.length : 0}) / 모두 ${lines.length} · 낱말 글자 ${Object.keys(words).length}(소리 없는 것 ${N > 1 ? 0 : mute.length}) · 그림 ${D.art.length} · 못 찾은 방법 ${[...lost].join(', ') || '없음'} · ready ${ready}`);
