// 살림(저장) — 열쇠 kedu.kids.house.v1. 부모가 동의하기 전에는 이 창이 열려 있는 동안만(sessionStorage) 두고, 동의하면 기기(localStorage)에 둔다.
// 주소에 ?day=N 이 있으면 진짜 저장은 읽지도 쓰지도 않고, 앞날을 다 마친 아이를 만들어 N일째로 연다(확인용).
import { planDay, settle, fresh, OPEN } from './course/plan.js?v=75';
import * as K from './course/course.js?v=75';
import * as Q from './course/spiral.js?v=75';
import { Art } from './art/art.js?v=75';
import { canGather } from './course/wordgames.js?v=75';
export const KEY = 'kedu.kids.house.v1';
export const DAY = +((/[?&]day=(\d+)/.exec(location.search) || [])[1] || 0), TESTKEY = KEY + '.day';
const box = (n) => { try { return window[n]; } catch (e) { return null; } }, read = (s, k) => { try { const v = JSON.parse((s && s.getItem(k)) || 'null'); return v && v.v === 1 ? v : null; } catch (e) { return null; } };
const LS = () => box('localStorage'), SS = () => box('sessionStorage');
const blank = () => ({ v: 1, consent: false, setup: false, name: '', skip: false, ...fresh(), today: null, stickers: [], breads: 0, gifts: [], books: [], charms: [], methods: [], opened: [], log: [], done: {}, write: false, echo: false, vol: .95, lines: [], notes: [], replays: [] });
let st = null;
export const ORDER = ['door', 'kitchen', 'living', 'room', 'bath', 'yard', 'walk', 'bakery', 'park', 'market', 'bookroom'];
export const GIFTS = [['cushion', '방석'], ['ball', '공'], ['bowl', '밥그릇'], ['pot', '화분'], ['frame', '액자'], ['balloon', '풍선'], ['rug', '무지개 러그'], ['lamp', '별 스탠드'], ['duck', '오리 인형'], ['pinwheel', '바람개비'], ['kite', '연'], ['bell', '종'], ['can', '물뿌리개'], ['umbrella', '우산'], ['snowman', '눈사람 인형'], ['vase', '꽃병'], ['drum', '북'], ['lantern', '등불'], ['flag', '깃발'], ['crown', '왕관 방석']];
export const isPlaceOpen = (k, n) => !OPEN[k] || n >= OPEN[k];
export function get() { if (!st) st = DAY ? ((x) => (x && x.testDay === DAY ? x : simulate(DAY)))(read(SS(), TESTKEY)) : read(LS(), KEY) || read(SS(), KEY) || blank(); return st; }
export function save() { if (!st) return; const s = JSON.stringify(st); try { if (DAY) SS().setItem(TESTKEY, s); else if (st.consent) { LS().setItem(KEY, s); SS().removeItem(KEY); } else SS().setItem(KEY, s); } catch (e) { /* 저장이 막힌 기기: 이 창에서만 */ } }
export function consent(on) { const s = get(); s.consent = !!on; if (!on && !DAY) { try { LS().removeItem(KEY); } catch (e) { /* 막힘 */ } } save(); }
export function reset() { try { if (DAY) SS().removeItem(TESTKEY); else { LS().removeItem(KEY); SS().removeItem(KEY); } } catch (e) { /* 막힘 */ } st = DAY ? simulate(DAY) : blank(); save(); }
// 「낱말을 조금 알아요」: 영어의 만나기 칸(처음 보고 듣는 방법 7 · 19)은 건너뛴다
const hop = (s) => { if (!s.skip) return; while (K.C.E[s.pos.E] && [7, 19].includes(K.C.E[s.pos.E].m)) s.pos = { ...s.pos, E: s.pos.E + 1 }; };
export const startOf = (s, stage) => Math.max(0, K.C[s].findIndex((c) => c.stage === stage));
export function begin({ N, H, skip, name, consent }) { const s = get(); s.pos = { N: startOf('N', N), H: startOf('H', H), E: 0 }; s.skip = !!skip; hop(s); s.name = name || ''; s.setup = true; s.today = null; if (consent) s.consent = true; save(); }
const ymd = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const steps = (n) => (n === 1 ? ['story', 'g0', 'g1', 'g2', 'w0', 'w1', 'w2', 'bread'] : ['g0', 'g1', 'g2', 'w0', 'w1', 'w2', 'story', 'bread']);
// ── 오늘의 낱말(86번). 살림은 st.w. 예전에 받은 사물 스티커는 「만난 낱말」(상자 2)로 옮긴다
export const stageNo = (sub, s = get()) => { const L = K.C[sub]; return +L[Math.min(s.pos[sub], L.length - 1)].stage.slice(1); };
export function words(s = get()) { if (!s.w) { s.w = Q.freshW(); for (const k of s.cards || []) { const W = K.WD.list.find((x) => x.k === k); if (W) Q.meet(s.w, W.id, s.n, { b: 2 }); } } return s.w; }
export const wctx = (s = get()) => ({ w: words(s), D: K.WD, n: s.n, han: stageNo('H', s), eng: s.pos.E > 0, num: Math.max(3, Math.min(10, [0, 3, 3, 5, 5, 10][stageNo('N', s)] || 10)), today: s.today && s.today.words ? s.today.words.fresh : [] });
export function meetWord(id, en, b, s = get()) { Q.meet(words(s), id, s.n, b ? { b } : {}); if (en) s.w.m[id].en = 1; const k = K.WD.W[id].k; if (k && !s.cards.includes(k)) s.cards.push(k); }
// 어제 새 낱말을 모두 한 번에 맞힌 아이는 카드가 짧아진다
export const quick = (s = get()) => { const p = s.last && s.last.words && s.last.words.fresh; return !!(p && p.length && p.every((id) => s.w.m[id] && !s.w.m[id].x && s.w.m[id].b > 1)); };
const planW = (s, rest) => { const c = { ...wctx(s), today: [] }, P = Q.planWords(c.w, s.n, K.WD, { num: c.num, rest, can: (g, ids) => canGather(c, K.T, g, ids) }); P.did = { again: 0, fresh: [], find: 0 }; return P; };
const plan = (s, rest) => { const w = planW(s, rest); return { n: s.n, date: ymd(), plan: planDay(s, K.C, K.T), words: w, cards: w.fresh.map((id) => K.WD.W[id].k).filter(Boolean), ok: [], done: false }; };
const daysSince = (a) => { const [y, m, d] = a.split('-').map(Number), n = new Date(); return Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(y, m - 1, d)) / 864e5); };
// 오늘: 어제 것을 다 했으면 다음 날로, 덜 했으면 그 뒤부터 잇는다
export function today() { const s = get(); if (s.today && s.today.done && !s.testDay && s.today.date !== ymd()) { s.last = s.today; s.n++; s.today = null; } if (!s.today) { s.today = plan(s, s.last && s.last.date && daysSince(s.last.date) > 10); save(); } else if (!s.today.words && !s.today.done) { s.today.words = planW(s); save(); } return s.today; }
export const nextStep = (d) => steps(d.n).find((x) => !d.ok.includes(x) && !(x[0] === 'w' && !hasStep(d.words, x))) || null;
const hasStep = (P, x) => !!P && (x === 'w0' ? P.again.length > 0 : x === 'w1' ? P.fresh.length > 0 && P.kind !== 'fast' : P.fresh.length + P.deep.length > 0 || !!P.gather);
// 「더 보기」의 옛 놀이: 놀이 셋 다음에 이야기 한 장면. 낱말은 따로 있고 빵은 오늘의 놀이에서만 받는다
export const nextSide = (d) => ['g0', 'g1', 'g2', 'story'].find((x) => !d.ok.includes(x)) || null;
export const doneGames = (d) => d.ok.filter((x) => x[0] === 'g').length;
export function stepDone(k) { const s = get(); if (!s.today.ok.includes(k)) s.today.ok.push(k); if (k === 'bread' && !s.today.done) { s.today.done = true; closeWords(s.today); } save(); }
// 오늘 낱말을 마감한다(하루에 한 번). 옛 길의 빵에서, 또는 「더 보기」의 오늘의 낱말을 끝까지 했을 때
export function closeWords(d) { if (d.shut) return; d.shut = true; Q.closeDay(words(), d.words, K.WD); save(); }
// 놀이 하나 끝. 돌려주는 것 { sticker: 새 스티커인가, stage: 방금 끝낸 단계 }
export function gameDone(i, again, s = get()) {
  const x = s.today.plan[i]; const before = s.pos[x.s]; settle(s, x, again); x.done = true; if (!s.methods.includes(x.m)) s.methods.push(x.m); const isNew = !s.stickers.includes(x.id); if (isNew) s.stickers.push(x.id); let stage = null;
  if (x.s !== 'T' && s.pos[x.s] !== before && K.C[x.s][before]) { const a = K.C[x.s][before].stage; if (x.s === 'E') hop(s); const b = K.C[x.s][s.pos[x.s]]; if ((!b || b.stage !== a) && !s.charms.includes(a)) { stage = a; s.charms.push(a); } }
  return { sticker: isNew, stage };
}
export const giftDue = (s = get()) => Math.min(GIFTS.length, Math.floor(s.breads / 7)) > s.gifts.length;
export const nextGift = (s = get()) => GIFTS[s.gifts.length];
export const giftMap = (s = get()) => { const m = {}; s.gifts.forEach((g) => (m[g.place] = m[g.place] || []).push({ id: g.id, slot: g.slot })); return m; };
export const freeSlots = (k, s = get()) => [0, 1].filter((i) => !s.gifts.some((g) => g.place === k && g.slot === i));
export const newPlaces = (s = get()) => Object.keys(OPEN).filter((k) => OPEN[k] <= s.n && !s.opened.includes(k));
// 이야기: 하루 한 장면, 한 편 다섯 장면. 대본이 있는 네 편(스무 장면)이 끝나면 지난 장면을 차례로 다시 본다
export const storyNo = (n) => (n - 1) % 20 + 1, isNewStory = (n) => n <= 20;
export function storyDone(n, s = get()) { if (isNewStory(n) && n % 5 === 0 && !s.books.includes(n / 5)) { s.books.push(n / 5); return n / 5; } return 0; }
// 더 쉽게 · 더 어렵게: 한 단계씩. 오늘 놀이를 아직 안 했으면 오늘부터
export function level(sub, dir) { const s = get(), L = K.stagesOf(sub), c = K.C[sub][Math.min(s.pos[sub], K.C[sub].length - 1)], i = Math.max(0, Math.min(L.length - 1, L.indexOf(c.stage) + dir)); s.pos = { ...s.pos, [sub]: startOf(sub, L[i]) }; if (sub === 'E') hop(s); s.again = { ...s.again, [sub]: false }; if (s.today && !s.today.done && !doneGames(s.today)) { const ok = s.today.ok; s.today = plan(s); s.today.ok = ok; } save(); return L[i]; }
// ── 영역의 기억(약속 93번 6절): st.areas.<id> = { stage, done: { 칸 번호: 날 }, grad: { 단계: 날 } }. 영역 화면은 areas/api.js 로만 만진다. 처음 적을 때 생기고, 앞에 있던 기억은 그대로 둔다
// 아이 나이: st.age = { y, m, on: 물은 날 }. 첫 단계는 물은 날의 나이로 정한다(만 3세 앞 반 1 ~ 만 5세 뒤 반 6). 아직 안 물었으면 3단계
export const NOAGE = 3, stageOfAge = (y, m = 0) => Math.max(1, Math.min(6, Math.floor((y * 12 + m - 36) / 6) + 1));
export function setAge(y, m = 0) { const s = get(), first = !s.age; s.age = { y, m, on: ymd() }; if (first) for (const [id, a] of Object.entries(s.areas || {})) if (!Object.keys(a.grad).length && !(s.areaPick || {})[id]) a.stage = stageOfAge(y, m); save(); }      // 묻기 전에 3단계로 놀던 영역도 그 나이의 단계로
export const areaStage = (id, s = get()) => (s.areas && s.areas[id] && s.areas[id].stage) || (s.age ? stageOfAge(s.age.y, s.age.m) : NOAGE);
export const areaDone = (id, s = get()) => (s.areas && s.areas[id] && s.areas[id].done) || {};
export const areaGrad = (id, s = get()) => (s.areas && s.areas[id] && s.areas[id].grad) || {};
const areaOf = (id, s) => { const A = (s.areas = s.areas || {}); return (A[id] = A[id] || { stage: areaStage(id, s), done: {}, grad: {} }); };
export function setAreaStage(id, n) { const s = get(); areaOf(id, s).stage = Math.max(1, Math.min(6, n)); s.areaPick = { ...s.areaPick, [id]: 1 }; save(); }      // 어른이 고른 단계는 나중에 나이를 적어도 바뀌지 않는다(areaPick)
// 칸을 마침. 몇 번 틀렸나 · 건너뛰었나는 약속의 자리에 들지 않으므로 st.areaLog 에 따로(마지막 이백)
export function areaCellDone(id, cell, { tries = 0, skipped = false } = {}) { const s = get(); areaOf(id, s).done[cell] = ymd(); s.lastArea = id; s.areaLog = [...(s.areaLog || []), { cell, tries, skipped: !!skipped, on: ymd() }].slice(-200); save(); }
// 집 지도: 마지막으로 논 방(st.lastArea, 칸을 마칠 때 적힌다) · 소개를 봤나(st.seenIntro). 동의 전의 기억은 창을 닫으면 사라지므로, 남기지 않는 기기에서는 올 때마다 다시 보인다
export const introDue = (s = get()) => !s.testDay && !s.seenIntro;
export function introSeen() { get().seenIntro = true; save(); }
// 오늘의 놀이 셋(영역의 칸): d.areas = [{ area, cell, head, adult, seen }]. 마쳤나는 영역의 기억(areaDone)이 안다. 집 지도가 아래 띠와 「막 마친 놀이」를 이것으로 본다
export const slotDone = (x, s = get()) => !!areaDone(x.area, s)[x.cell];
// 「하루 두 번」(st.twice, 부모 화면): 셋을 마친 날 셋을 한 번 더 뽑는다. d.past = 앞 번에 한 수, d.round = 몇 번째
export const moreToday = (d) => !!(d.done && d.areas && get().twice && (d.round || 1) < 2);
export function nextRound(d) { d.past = d.areas.length; d.before = d.areas; d.areas = null; d.round = 2; d.done = false; save(); }
export const dayWait = (d) => !!(d.areas && !d.done && d.areas.every((x) => slotDone(x)));      // 셋을 다 했고 빵이 남았다
export const slotsOf = (d) => [...(d.before || []), ...(d.areas || [])];
export const dayMarks = (d) => (d.areas || d.past ? { n: (d.past || 0) + (d.areas || []).filter((x) => slotDone(x)).length, of: (d.past || 0) + (d.areas || [0, 0, 0]).length + (moreToday(d) ? 3 : 0), done: d.done && !moreToday(d) } : { n: d.done ? 3 : doneGames(d), of: 3, done: d.done });
export const freshDone = (d) => (d.areas || []).find((x) => slotDone(x) && !x.seen) || null;
export const seenLast = (d) => { const L = (d.areas || []).filter((x) => x.seen).sort((a, b) => a.seen - b.seen); return L.length ? L.at(-1).area : ''; };
export function markSeen(d, x) { x.seen = Date.now(); save(); }
// 이 단계에서 마친 칸 수(번호가 세 자리인 칸만. 살펴보기와 졸업선은 세지 않는다)
export const areaCount = (id, n, s = get()) => Object.keys(areaDone(id, s)).filter((k) => new RegExp(`^${id}-${n}-\\d{3}$`).test(k)).length;
// 쓰기만 한 단계 쉽게(부모 화면): 쓰는 칸은 한 단계 아래의 것으로. 오늘의 놀이가 칸을 고를 때 본다(day/turn.js)
export const writeStage = (id, s = get()) => Math.max(1, areaStage(id, s) - (s.writeLow ? 1 : 0));
export function areaGraduate(id, from) { const s = get(), a = areaOf(id, s); a.grad[from] = ymd(); a.stage = Math.max(a.stage, Math.min(6, from + 1)); save(); return a.stage; }
// 글자(86번 5절): st.let = 글자마다 마친 겹과 그 주 · st.ink = 아이가 그은 모양(a 처음, b 요즘). 점은 정수로 줄여 적는다
export function saveInk(g, L) { if (!/^[ㄱ-ㅣA-Za-z]$/.test(g)) return; const s = get(), I = (s.ink = s.ink || {}), v = L.map((p) => p.filter((q, i) => i === 0 || i === p.length - 1 || i % (p.length > 60 ? 2 : 1) === 0).map(([x, y]) => Math.round(x) + ' ' + Math.round(y)).join(' ')); I[g] = I[g] ? { a: I[g].a || I[g].b, b: v } : { b: v }; save(); }
// 길에서 만난 낱자(그 칸의 스티커를 받은 것)
export const pathLetters = (s = get()) => [...new Set(s.stickers.filter((id) => /^H[569]-/.test(id)).flatMap((id) => (K.cell(id).name.match(/[ㄱ-ㅣ]/g) || [])))];
// 다 만든 방(책방의 것들과 부모 화면이 같이 본다). tales 는 만든 책의 수
export const READY = { words: true, letters: true, tales: 4 };
// 옛이야기(86번 6절): st.tales[권] = { ko, en: 끝까지 들은 횟수, l: { 겹: 1 } }. 새 책은 세 주에 한 권
export const tale = (b, s = get()) => ((s.tales = s.tales || {})[b] = s.tales[b] || { ko: 0, en: 0, l: {} });
export const taleWeek = (s = get()) => Math.max(1, words(s).wk);
export const talesOpen = (s = get()) => K.WD.S.tales.filter((x) => x.book <= READY.tales && x.week <= taleWeek(s)).map((x) => x.book);
// 이번 주에 권하는 책 { book, layer }. 뒤쪽 권의 대본이 아직 없으면 그 주의 다른 책, 그것도 없으면 가장 오래 안 들은 책
export function taleNow(s = get()) { const w = taleWeek(s), X = K.WD.S.weeks[w - 1], L = (X ? X.books : []).filter((x) => x.book <= READY.tales), open = talesOpen(s), todo = L.find((x) => !tale(x.book, s).l[x.layer]) || L[0]; if (todo) return { book: todo.book, layer: todo.layer > 1 && !tale(todo.book, s).ko ? 1 : todo.layer }; const b = open.slice().sort((a, c) => (tale(a, s).ko + tale(a, s).en) - (tale(c, s).ko + tale(c, s).en))[0]; return b ? { book: b, layer: 1 } : null; }
export function taleDone(b, layer, s = get()) { const x = tale(b, s); if (layer === 2) x.en++; else x.ko++; x.l[layer] = 1; save(); }
// 낱말 카드 구석의 작은 표지: 「그 책에서 본 거북이」
export const taleCover = (b) => (b <= READY.tales ? Art.html(`tale.${b}.1`) : '');
// 낱말의 더 쉽게 · 더 어렵게(부모 화면). 오늘 낱말을 아직 안 했으면 오늘부터
export function tuneWords(dir) { const s = get(); Q.tune(words(s), dir); if (s.today && !s.today.done && !s.today.ok.some((x) => x[0] === 'w') && !s.today.words.did.again && !s.today.words.did.fresh.length && !s.today.words.did.find) s.today.words = planW(s); save(); return s.w.fast ? 'fast' : s.w.easy ? 'easy' : ''; }
function simWords(s) { const P = s.today.words, w = s.w; P.fresh.forEach((id) => meetWord(id, true, 0, s)); [...P.again.map((id) => [id, 0]), ...P.fresh.map((id) => [id, 0]), ...P.deep, ...(P.gather ? P.gather.ids.map((id) => [id, 0]) : [])].forEach(([id, L]) => Q.settleWord(w, id, s.n, true, { layer: L, way: 'L' })); Q.closeDay(w, P, K.WD); }
// 확인용: 앞날을 모두 마친 아이
function simulate(N) {
  const s = blank(); s.testDay = N; s.setup = true; for (let d = 1; d <= N; d++) { s.n = d; s.today = plan(s); if (d === N) break; s.last = s.today; [0, 1, 2].forEach((i) => gameDone(i, false, s)); simWords(s); storyDone(d, s); s.breads++; Object.keys(OPEN).forEach((k) => { if (OPEN[k] <= d && !s.opened.includes(k)) s.opened.push(k); });
    while (giftDue(s)) { const k = ORDER.find((p) => isPlaceOpen(p, d) && freeSlots(p, s).length); s.gifts.push({ id: nextGift(s)[0], place: k, slot: freeSlots(k, s)[0] }); } }
  st = s; save(); return s;
}
