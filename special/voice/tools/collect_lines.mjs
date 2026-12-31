// 말소리가 나는 곳의 표에서 문장을 모아 special/voice/lines.json 을 만든다. 문장을 손으로 옮겨 적지 않는다: 표가 바뀌면 이것을 다시 돌린다.
//   node special/voice/tools/collect_lines.mjs
// 모으는 곳(where = 그 문장을 미리 받아 둘 화면)
//   scenes/store   편의점의 표(guide_data.js voiceLines: 살 수 있는 물건마다의 문장 · 물어보기와 대답 · 길을 알려 줄 때의 말). 물건의 자리 이름은 assets/items.json 에서 읽는다
//   scenes/garden  텃밭의 표(guide_data.js voiceLines) + 도움 2단계의 말(flow.js 의 SAY)
//   scenes/clinic  병원의 표(guide_data.js voiceLines: 할 일 · 물어보기 · 사람들의 말 · 길 알려 주는 말)
//   scenes/crossing 횡단보도의 표(guide_data.js voiceLines: 단계의 문장 · 도움 2단계의 말 · 물어보기와 대답)
//   scenes/haircut 미용실의 표(guide_data.js voiceLines: 할 일 · 물어보기 · 미용사와 아이의 말 · 짧은 말)
//   scenes/subway  지하철의 표(guide_data.js voiceLines: 할 일 · 물어보기와 대답 · 안내 말 · 짧은 말. 처음 값의 역 이름으로)
//   learn/play     학습 차시(kids/data 의 special_name 이 있는 차시): 차시의 말(voice + special_voice) · 세는 말 · 글자 소리
//   move/listen    듣고 움직여요의 몸짓 말(WORD)
//   move/copy      따라 하기 놀이의 말 판(WORDS 의 s)
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), ROOT = path.resolve(SP, '..');
const load = (p) => import(pathToFileURL(path.join(SP, p)).href);
const src = (p) => readFile(path.join(SP, p), 'utf8');
const all = new Map();      // role|text → { text, role, where:Set }
const add = (text, role, where) => { text = String(text || '').trim(); if (!text) return; const k = role + '|' + text; if (!all.has(k)) all.set(k, { text, role, where: new Set() }); all.get(k).where.add(where); };
// 작은따옴표 · 뒤따옴표 글을 그대로 꺼낸다(${…} 는 vars 로 채운다)
const str = (s, vars = {}) => s.replace(/\$\{([\w.]+)\}/g, (_, k) => k.split('.').reduce((o, x) => (o == null ? o : o[x]), vars) ?? '');

// ── 편의점
{ const G = await load('scenes/store/guide_data.js'), spots = JSON.parse(await src('scenes/store/assets/items.json'));      // 살 수 있는 물건(자리가 잡힌 것)마다: 할 일 · 단계의 문장 · 물어보기와 대답 · 길을 알려 줄 때의 짧은 말
  const groups = JSON.parse(await src('scenes/store/assets/groups.json').catch(() => '{}'));      // 갈래 묶음(가게 안에서 고르기)
  for (const [t, r] of G.voiceLines(spots, groups)) add(t, r, 'scenes/store'); }
// ── 텃밭
{ const G = await load('scenes/garden/guide_data.js'); for (const [t, r] of G.voiceLines()) add(t, r, 'scenes/garden');
  const flow = await src('scenes/garden/flow.js'), say = flow.match(/const SAY = \{([\s\S]*?)\};/)[1];
  for (const m of say.matchAll(/\w+: '([^']+)'/g)) add(m[1], 'guide', 'scenes/garden'); }
// ── 병원
{ const G = await load('scenes/clinic/guide_data.js'); for (const [t, r] of G.voiceLines()) add(t, r, 'scenes/clinic'); }
// ── 횡단보도
{ const G = await load('scenes/crossing/guide_data.js'); for (const [t, r] of G.voiceLines()) add(t, r, 'scenes/crossing'); }
// ── 미용실
{ const G = await load('scenes/haircut/guide_data.js'); for (const [t, r] of G.voiceLines()) add(t, r, 'scenes/haircut'); }
// ── 버스
{ const G = await load('scenes/bus/guide_data.js'); for (const [t, r] of G.voiceLines()) add(t, r, 'scenes/bus'); }
// ── 지하철
{ const G = await load('scenes/subway/guide_data.js'); for (const [t, r] of G.voiceLines()) add(t, r, 'scenes/subway'); }
// ── 학습
{ const V = await import(pathToFileURL(path.join(ROOT, 'kids/engine/voice.js')).href);
  for (const n of ['math', 'korean']) {
    const d = JSON.parse(await readFile(path.join(ROOT, 'kids/data', n + '.json'), 'utf8'));
    for (const L of d.lessons.filter((l) => l.special_name)) {
      const lines = V.lines(L, 'special'), [lo, hi] = L.range || [1, 9];
      for (const v of Object.values(lines)) { if (typeof v !== 'string') continue; if (v.includes('{n}')) for (let i = lo; i <= hi; i++) add(V.fill(v, { n: i }), 'guide', 'learn/play'); else add(v, 'guide', 'learn/play'); }
      if (L.range) for (let i = 1; i <= hi; i++) { add(V.COUNT[i], 'guide', 'learn/play'); add(V.COUNT[i] + '!', 'guide', 'learn/play'); }
      for (const v of Object.values(L.sounds || {})) add(v, 'guide', 'learn/play');
      for (const w of L.words || []) add(w.text, 'guide', 'learn/play');      // 그림 낱말(「아기」)은 낱말을 읽는다
      if (L.boss_tell) for (let i = lo; i <= hi; i++) add(V.fill(L.boss_tell, { n: i }), 'guide', 'learn/play');
    }
  } }
// ── 몸과 조절
{ const m = (await src('move/listen/main.js')).match(/const WORD = \{([^}]*)\}/)[1]; for (const x of m.matchAll(/\w+: '([^']+)'/g)) add(x[1], 'guide', 'move/listen'); }
{ const m = (await src('move/copy/main.js')).match(/const WORDS = \[([\s\S]*?)\n\];/)[1]; for (const x of m.matchAll(/\bs: '([^']+)'/g)) add(x[1], 'child', 'move/copy'); }

// ── 몸과 조절의 네 놀이(멈춰요 · 가리켜요 · 천천히 · 따라 해요): 화면의 lines: [[글, 역할]] 표와 함께 쓰는 틀의 두 줄
for (const g of ['stop', 'point', 'slow', 'copy']) { let t = ''; try { t = await src(`move/${g}/index.html`); } catch { continue; } const m = t.match(/lines: \[(\[[\s\S]*?\])\],/); if (!m) continue;
  for (const x of m[1].matchAll(/\['([^']+)', '(guide|adult|child)'\]/g)) add(x[1], x[2], 'move/' + g); for (const x of ['다 했어요.', '손으로 할까요?']) add(x, 'guide', 'move/' + g); }

const id = (t) => createHash('sha1').update(t).digest('hex').slice(0, 10);
const out = [...all.values()].map((x) => ({ id: id(x.text), text: x.text, role: x.role, where: [...x.where].sort() }));
await writeFile(path.join(SP, 'voice/lines.json'), JSON.stringify(out, null, 1) + '\n');
const by = {}; for (const x of out) for (const w of x.where) by[w] = (by[w] || 0) + 1;
console.log(`문장 ${out.length}개`, JSON.stringify(by));
