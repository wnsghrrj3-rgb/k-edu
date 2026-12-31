// 아이 화면에서 나올 수 있는 모든 말을 모아 kids/house/voice/lines.json 을 만든다. node scripts/make_kids_voice_lines.mjs [--check]
// 화면의 말 · 놀이 말(칸마다 두 방법) · 사물 놀이 · 카드 · 이야기 · 곳 이름. 이미 있던 말은 번호(id)와 파일을 그대로 쓴다.
// 소리 파일은 그다음: python voice/tools/make_voice.py --root kids/house/voice (열쇠는 환경 변수로만)
import fs from 'node:fs'; import { createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url';
globalThis.location = { search: '', pathname: '/', href: 'http://x/' }; const F0 = globalThis.fetch; void F0;
globalThis.fetch = async (u) => { const p = fileURLToPath(String(u).split('?')[0]); return { ok: fs.existsSync(p), json: async () => JSON.parse(fs.readFileSync(p, 'utf8')) }; };
const H = '../kids/house/', imp = (f) => import(H + f + '?v=75');
const { UI } = await imp('voice/ui.js'), K = await imp('course/course.js'), M = await imp('play/methods/index.js'), TH = await imp('course/things.js'), { WORDS, KNUM } = await imp('course/words.js'), ST = await imp('story/data.js'), { PLACES } = await imp('place/place.js'), S = await imp('store.js'), P = await imp('day/parts.js'), { OLD } = await imp('play/old.js'), V = await import(H + 'voice/voice.js?v=75');
await K.load(); const out = new Map(), DIR = fileURLToPath(new URL(H + 'voice/', import.meta.url)), old = JSON.parse(fs.readFileSync(DIR + 'lines.json', 'utf8')), OLDID = Object.fromEntries(old.map((x) => [x.role + '|' + x.text, x.id])), BYID = Object.fromEntries(old.map((x) => [x.id, x]));
const add = (spec, where) => { if (!spec) return; const parts = typeof spec === 'string' && BYID[spec] ? [BYID[spec]] : V.parts(spec).map((p) => (BYID[p.text] && p.role === 'guide' ? BYID[p.text] : p)); for (const p of parts) { if (p.role === 'sfx' || !p.text) continue; const k = p.role + '|' + p.text; if (!out.has(k)) out.set(k, { id: OLDID[k] || p.role[0] + (p.role === 'en_slow' ? 's' : '') + '_' + createHash('sha1').update(k).digest('hex').slice(0, 9), text: p.text, role: p.role, where: new Set() }); out.get(k).where.add(where); } };
// 화면 공통
const skip = new Set(['shareOk', 'split', 'thatIs', 'over', 'under', 'foundAll', 'allOf', 'seeHid', 'hidIs', 'drumCount', 'placeNew', 'cardClap', 'giftIs', 'fillFirst', 'bigSmall']);
for (const [k, v] of Object.entries(UI)) if (!skip.has(k)) add(v, 'common'); ['common.finish', 'common.more'].forEach((x) => add(x, 'common')); KNUM.forEach((x) => add(x, 'common')); for (let i = 1; i <= 10; i++) add(UI.drumCount(KNUM[i]), 'common'); for (let i = 1; i <= 10; i++) add(UI.foundAll(KNUM[i]), 'common');
Object.values(PLACES).forEach((p) => { add(p.name, 'town'); add(UI.placeNew(p.name), 'town'); }); S.GIFTS.forEach(([, n]) => { add(UI.giftIs(n), 'day'); add(n, 'day'); });
const BYCELL = new Set(['N', 'H', 'E'].flatMap((s) => K.C[s].map((c) => c.id)).concat(K.T.games.map((g) => g.id)));
// 놀이: 칸마다 두 방법, 이름이 있을 때와 없을 때
for (const s of ['N', 'H', 'E']) for (const c of K.C[s]) { add(P.nameSay(c.id), 'names'); for (const second of [false, true]) for (const name of ['지우', '']) M.linesOf(K.gameOf({ id: c.id, second }, { name })).forEach((x) => add(x, c.id)); }
Object.values(OLD).forEach((g) => M.linesOf(g).forEach((x) => add(x, g.id)));
for (const k of Object.keys(WORDS)) { add(TH.riddle(K.T, k), 'T-sniff'); add(TH.where(k), 'T-where'); add(WORDS[k].ko, 'T'); } add(TH.kindsSay, 'T-kinds'); [...TH.KIND_NAMES, '끼리끼리 짝지어 줘!'].forEach((x) => add(x, 'T-kinds')); [...TH.SOUND_NAMES, '무슨 소리일까?'].forEach((x) => add(x, 'T-sound')); add('반짝이는 것을 눌러 봐.', 'T-book');
for (const g of K.T.games) { add(P.nameSay(g.id), 'names'); for (const second of [false, true]) for (const n of [4, 9, 14, 19, 24]) M.linesOf(K.gameOf({ id: g.id, second }, { n, cards: Object.keys(WORDS).slice(0, 40) })).forEach((x) => add(x, g.id)); }
// 오늘의 카드
for (const [k, w] of Object.entries(WORDS)) { const g = 'card.' + k, x = K.T.words[k]; add(w.ko, g); add(UI.cardClap(w.ko), g); add('en:' + w.en, g); if (x.n) { add(`${w.ko} ${KNUM[x.n]}`, g); if (x.enN) add('en1:' + x.enN, g); } }
// 낱말 방(83 · 86번): 낱말마다 우리말 · 마디 · 영어 두 가지, 셋째 · 넷째 겹의 말, 그리고 모든 방식의 판
const WG = await imp('course/wordgames.js'), LT = await imp('letters/letters.js'), TL = await imp('tales/tales.js'), { live } = await import('./kids_course/child.mjs'), ALLW = [...K.WD.list, ...K.ONLY, ...K.LETW];
for (const w of ALLW) { const g = 'w.' + w.id; add(w.ko, g); [...w.ko.replace(/\s/g, '')].forEach((c) => add('letter:' + c, g)); add('en:' + w.en, g); for (const p of [...(w.p3 || []), ...(w.p4 || [])]) { add(p.s, g); add('en:' + p.e, g); } }
{ const m = {}; K.WD.list.forEach((w) => (m[w.id] = { b: 3, l: 4, en: 1, n: 1 })); for (const w of K.WD.list) for (let L = 1; L < 6; L++) for (const n of [70, 71, 72, 73, 74]) for (const han of [1, 11]) { const c = { w: { m, wk: 60, d: 0, late: [] }, D: K.WD, n, han, eng: true, num: 10, today: [] }; for (const way of WG.waysOf(c, w, L)) WG.roundsFor(c, w, L, way).forEach((r) => M.linesOf({ rounds: [r], m: r.m }).forEach((x) => add(x, 'w.' + w.id))); } }
for (const k of [{ han: (n) => Math.min(11, 1 + Math.floor(n / 12)) }, { han: () => 1 }, { han: () => 9, eng: () => false }]) live(366, { ...k, onDay({ P, plays }) { plays.forEach((p) => p.R.forEach((r) => M.linesOf({ rounds: [r], m: r.m }).forEach((x) => add(x, 'w.' + p.id)))); if (P.gather) (P.gather.R || P.gather.rounds || []).forEach((r) => M.linesOf({ rounds: [r], m: r.m }).forEach((x) => add(x, 'words'))); } });
// 옛 놀이의 머리말
for (const [k, h] of Object.entries(K.HEADS)) add(h.head, BYCELL.has(k) ? k : 'common');
// 글자 방 · 옛이야기
for (const l of K.LET) LT.lines(l).forEach((x) => add(x, 'letters')); ['하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟'].forEach((x) => add(x, 'letters')); [false, true].forEach((x) => add(UI.fillFirst(x), 'letters'));
for (const b of [1, 2, 3, 4]) TL.lines(JSON.parse(fs.readFileSync(fileURLToPath(new URL(H + 'tales/' + b + '.json', import.meta.url)), 'utf8'))).forEach((x) => add(x, 'tale.' + b));
// 이야기
ST.SCENES.forEach((s) => s.say.forEach((l) => add(l, 'story')));
const L = [...out.values()].map((x) => ({ ...x, where: [...x.where] })), seen = new Set(); for (const x of L) { if (seen.has(x.role + x.id)) throw new Error('번호가 겹침 ' + x.id); seen.add(x.role + x.id); if (/undefined|null|NaN|\{이름|\[object/.test(x.text)) throw new Error('이상한 말: ' + x.text); }
const lost = old.filter((x) => !out.has(x.role + '|' + x.text)); L.push(...lost.map((x) => ({ ...x })));
const n = {}; let ch = 0; L.forEach((x) => { n[x.role] = (n[x.role] || 0) + 1; ch += x.text.length; }); console.log('말', L.length, n, '글자', ch, '· 이미 파일이 있던 말', L.filter((x) => OLDID[x.role + '|' + x.text]).length, '· 지금은 안 쓰는 옛 말', lost.length);
if (!process.argv.includes('--check')) fs.writeFileSync(DIR + 'lines.json', '[\n' + L.map((x) => JSON.stringify({ id: x.id, text: x.text, role: x.role, where: x.where })).join(',\n') + '\n]\n');
