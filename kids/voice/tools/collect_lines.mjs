// 어린이 차림에서 아이에게 들리는 말을 자료에서 뽑아 kids/voice/lines.json 을 만든다. 손으로 옮겨 적지 않는다: 자료가 바뀌면 다시 돌린다.
//   node kids/voice/tools/collect_lines.mjs
// 역할: guide 안내(단짝과 차시의 한국어 말 · 세는 말 · 그림 낱말) · letter 글자(한글 낱자 소리) · en 영어(낱말과 말)
// 모으는 곳(where = 미리 받아 둘 묶음. 차시는 차시 번호, 겉은 shell)
//   kids/data/*.json   차시의 말(voice · 옆 판의 말 · 고비 판의 이야기) · 세는 말 · 글자 소리 · 그림 낱말 · 영어 낱말 · 도감 카드
//   kids/engine         조작 부품이 스스로 하는 말(「모두 셋!」「더 담아 볼까?」)
//   kids/shell/lines.js 단짝의 말 · 짧은 설명(띠 · 소개 · 자막은 글이라 뺀다). {이름} 은 소리 이름 여덟으로 채운다
// 글자 소리를 적는 법은 letters.json(확인판 /kids/voice/letters/ 에서 준호가 고른 값: 낱자 → 1 그대로 · 2 마침표 · 3 늘임)
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), KV = path.resolve(HERE, '..'), KIDS = path.resolve(KV, '..');
const mod = (p) => import(pathToFileURL(path.join(KIDS, p)).href);
const V = await mod('engine/voice.js'), SH = await mod('shell/lines.js');
const all = new Map();      // role|text → { text, role, where:Set }
const add = (text, role, where) => { text = String(text ?? '').trim(); if (!text) return; const k = role + '|' + text; if (!all.has(k)) all.set(k, { text, role, where: new Set() }); all.get(k).where.add(where); };

// ── 글자 소리를 적는 법
export const ways = (t) => {      // 1 그대로 · 2 마침표 · 3 늘임(모음을 한 번 더: 「그」→「그으」 · 「은」→「으은」)
  const c = t.charCodeAt(t.length - 1) - 0xac00; if (t.length !== 1 || c < 0 || c > 11171) return [t, t + '.', t];
  const cho = Math.floor(c / 588), jung = Math.floor((c % 588) / 28), jong = c % 28, syl = (a, b, d) => String.fromCharCode(0xac00 + a * 588 + b * 28 + d);
  return [t, t + '.', syl(cho, jung, 0) + syl(11, jung, jong)];
};
const LET = JSON.parse(await readFile(path.join(KV, 'letters.json'), 'utf8').catch(() => '{}'));

const subjects = {};
for (const n of ['math', 'korean', 'english']) subjects[n] = JSON.parse(await readFile(path.join(KIDS, 'data', n + '.json'), 'utf8')).lessons;
const en = (w, where) => add(w, 'en', where);
for (const [subj, lessons] of Object.entries(subjects)) for (const L of lessons) {
  const w = L.id, [lo, hi] = L.range || [1, 9], nums = (line) => { if (!String(line).includes('{n}')) return add(line, 'guide', w); for (let i = lo; i <= hi; i++) add(V.fill(line, { n: i }), 'guide', w); };
  for (const v of Object.values(V.lines(L, 'kids'))) if (typeof v === 'string') nums(v);
  for (const v of Object.values(L.boss_tell || {})) nums(v);
  if (subj === 'math') { for (let i = 1; i <= hi; i++) { add(V.COUNT[i], 'guide', w); add(V.COUNT[i] + '!', 'guide', w); } for (const d of ['모두 {n}!', '모두 {n}']) nums(d); add('더 담아 볼까?', 'guide', w); add('너무 많아. 꺼내 볼까?', 'guide', w); }
  for (const s of Object.values(L.sounds || {})) add(s, 'letter', w);
  for (const x of L.words || []) { if (typeof x === 'string') en(x, w); else add(x.text, 'guide', w); }      // 영어는 낱말 글자 그대로, 한글은 그림 낱말(「아기」)
  for (const x of [...(L.targets || []), ...(L.pool || []), ...((L.pairs || []).flat()), ...(L.says_en || [])]) if (subj === 'english') en(x, w);
  for (const c of L.cards || []) { if (c.kind === 'letter') add(c.say || c.text, 'letter', 'book'); else if (c.kind === 'number') add(V.COUNT[c.n], 'guide', 'book'); else if (c.kind === 'word') { if (c.en || subj === 'english') en(c.en || c.text, 'book'); else add(c.text, 'guide', 'book'); } }
}
// ── 단짝의 말 · 짧은 설명
for (const [k, v] of Object.entries(SH.LINES)) for (const t of [].concat(v)) {
  if (t.includes('{이름}')) for (const nm of SH.NAMES) add(t.replace('{이름}{야}', nm + SH.josa(nm)).replace('{이름}', nm), 'guide', 'shell');
  else add(t, 'guide', 'shell');
}
for (const t of Object.values(SH.EN)) en(t, 'shell');
// ── 단계 증서를 읽어 주는 말(그 단계의 고비 차시에서)
{ const ST = JSON.parse(await readFile(path.join(KIDS, 'data/stages.json'), 'utf8')).stages; const have = new Set(Object.values(subjects).flat().map((l) => l.id));
  for (const s of ST) { const last = [...(s.lessons || [])].reverse().find((x) => have.has(x)); if (last && s.can_do && have.has(s.lessons[s.lessons.length - 1])) add(s.can_do, 'guide', last); } }
// ── 부모 기록의 「목소리 들어 보기」
for (const t of SH.LISTEN.ko) add(t, 'letter', 'shell'); for (const t of SH.LISTEN.en) en(t, 'shell');

const id = (t) => createHash('sha1').update(t).digest('hex').slice(0, 10);
const out = [...all.values()].map((x) => {
  const o = { id: id(x.text), text: x.text, role: x.role, where: [...x.where].sort() };
  if (x.role === 'letter') { const k = LET[x.text] || 1; if (k > 1) o.speak = ways(x.text)[k - 1]; }
  return o;
});
await writeFile(path.join(KV, 'lines.json'), JSON.stringify(out, null, 1) + '\n');
// 글자 소리 확인판의 표: 한글 낱자 소리 모두 × 적는 법 셋
const ROWS = [['모음', 'ㅏ아 ㅑ야 ㅓ어 ㅕ여 ㅗ오 ㅛ요 ㅜ우 ㅠ유 ㅡ으 ㅣ이 ㅐ애 ㅔ에'], ['자음', 'ㄱ그 ㄴ느 ㄷ드 ㄹ르 ㅁ므 ㅂ브 ㅅ스 ㅈ즈 ㅊ츠 ㅋ크 ㅌ트 ㅍ프 ㅎ흐'], ['받침', 'ㄱ윽 ㄴ은 ㄷ읃 ㄹ을 ㅁ음 ㅂ읍 ㅇ응']];
const plan = ROWS.flatMap(([kind, s]) => s.split(' ').map((x) => { const t = x.slice(1), w = ways(t); return { key: x[0], text: t, kind, ways: [{ how: '그대로' }, { how: '마침표', speak: w[1] }, { how: '늘임', speak: w[2] }] }; }));
await writeFile(path.join(KV, 'letters_plan.json'), JSON.stringify(plan, null, 1) + '\n');
const by = {}; for (const x of out) by[x.role] = (by[x.role] || 0) + 1;
console.log(`문장 ${out.length}개`, JSON.stringify(by), '· 글자', out.reduce((n, x) => n + (x.speak || x.text).length, 0));
