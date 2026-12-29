// 살림(저장) — 열쇠 kedu.kids.house.v1. 부모가 동의하기 전에는 이 창이 열려 있는 동안만(sessionStorage) 두고, 동의하면 기기(localStorage)에 둔다.
// 주소에 ?day=N 이 있으면 진짜 저장은 읽지도 쓰지도 않고, 앞날을 다 마친 아이를 만들어 N일째로 연다(확인용).
import { planDay, cardsFor, settle, fresh, OPEN } from './course/plan.js?v=70';
import * as K from './course/course.js?v=70';
export const KEY = 'kedu.kids.house.v1';
export const DAY = +((/[?&]day=(\d+)/.exec(location.search) || [])[1] || 0), TESTKEY = KEY + '.day';
const box = (n) => { try { return window[n]; } catch (e) { return null; } }, read = (s, k) => { try { const v = JSON.parse((s && s.getItem(k)) || 'null'); return v && v.v === 1 ? v : null; } catch (e) { return null; } };
const LS = () => box('localStorage'), SS = () => box('sessionStorage');
const blank = () => ({ v: 1, consent: false, setup: false, name: '', skip: false, ...fresh(), today: null, stickers: [], breads: 0, gifts: [], books: [], charms: [], methods: [], opened: [], log: [], done: {}, write: false, vol: .95, lines: [], notes: [], replays: [] });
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
const steps = (n) => (n === 1 ? ['story', 'g0', 'g1', 'g2', 'c0', 'c1', 'bread'] : ['g0', 'g1', 'g2', 'c0', 'c1', 'story', 'bread']);
// 카드를 다 만난 뒤에는 만난 차례대로 다시 본다
const twoCards = (s) => { const l = cardsFor(s, K.C, K.T, K.GROUPS), m = s.cards.length; for (let i = 0; l.length < 2 && m; i++) { const k = s.cards[(s.n * 2 + i) % m]; if (!l.includes(k)) l.push(k); } return l; };
const plan = (s) => ({ n: s.n, date: ymd(), plan: planDay(s, K.C, K.T), cards: twoCards(s), ok: [], done: false });
// 오늘: 어제 것을 다 했으면 다음 날로, 덜 했으면 그 뒤부터 잇는다
export function today() { const s = get(); if (s.today && s.today.done && !s.testDay && s.today.date !== ymd()) { s.last = s.today; s.n++; s.today = null; } if (!s.today) { s.today = plan(s); save(); } return s.today; }
export const nextStep = (d) => steps(d.n).find((x) => !d.ok.includes(x) && !(x[0] === 'c' && !d.cards[+x[1]])) || null;
export const doneGames = (d) => d.ok.filter((x) => x[0] === 'g').length;
export function stepDone(k) { const s = get(); if (!s.today.ok.includes(k)) s.today.ok.push(k); if (k === 'bread') s.today.done = true; save(); }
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
// 확인용: 앞날을 모두 마친 아이
function simulate(N) {
  const s = blank(); s.testDay = N; s.setup = true; for (let d = 1; d <= N; d++) { s.n = d; s.today = plan(s); if (d === N) break; s.last = s.today; [0, 1, 2].forEach((i) => gameDone(i, false, s)); s.cards.push(...s.today.cards.filter((k) => !s.cards.includes(k))); storyDone(d, s); s.breads++; Object.keys(OPEN).forEach((k) => { if (OPEN[k] <= d && !s.opened.includes(k)) s.opened.push(k); });
    while (giftDue(s)) { const k = ORDER.find((p) => isPlaceOpen(p, d) && freeSlots(p, s).length); s.gifts.push({ id: nextGift(s)[0], place: k, slot: freeSlots(k, s)[0] }); } }
  st = s; save(); return s;
}
