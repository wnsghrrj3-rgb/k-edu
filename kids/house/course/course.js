// 길 자료 읽기와 놀이 꾸리기. 자료는 num · han · eng · things.json (scripts/make_kids_course.mjs 가 만든다).
import { WORDS, GROUPS } from './words.js?v=75';
import { thingGame } from './things.js?v=75';
import { index } from './spiral.js?v=75';
const BASE = new URL('./', import.meta.url).href, get = (f) => fetch(BASE + f + '.json?v=75', { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); });
export let C = null, T = null, STAGES = {}, WD = null, ONLY = [], LETW = [], LET = [], HEADS = {}; const BY = {};
export const NAME = { N: '수', H: '한글', E: '영어', T: '사물' };
let loading = null;
export function load() { return loading || (loading = Promise.all(['num', 'han', 'eng', 'things', 'spiral', 'words', 'letters', 'heads'].map(get)).then(([n, h, e, t, sp, wd, lt, hd]) => { HEADS = hd; LET = lt.letters; WD = index(sp, wd.words); ONLY = wd.only; LETW = wd.letter; C = { N: n.cells, H: h.cells, E: e.cells }; T = { ...t, groups: GROUPS }; STAGES = { ...n.stages, ...h.stages, ...e.stages }; for (const c of [...C.N, ...C.H, ...C.E, ...t.games]) BY[c.id] = c; return true; })); }
export const cell = (id) => BY[id];
export const stagesOf = (s) => [...new Set(C[s].map((c) => c.stage))];
// 아이 이름이 들어가는 칸: 이름을 넣지 않았으면 여자아이 「하나」의 이름표로 한다
export function withName(rounds, name) {
  let s = JSON.stringify(rounds); if (!s.includes('{이름')) return rounds; const nm = (name || '하나').replace(/[^가-힣]/g, '').slice(0, 5) || '하나'; if (!name) s = s.replace(/네 이름/g, '하나 이름');
  return JSON.parse(s.replace(/\{이름(\d)\}/g, (_, i) => nm[+i % nm.length]).replace(/\{이름\}/g, nm));
}
// 자리 하나({ id, m, second, place }) → 놀이(방법 부품이 읽는 모양)
export function gameOf(slot, st = {}) {
  const c = BY[slot.id]; const base = { id: c.id, title: c.name, place: slot.place || c.places[0], m: slot.second ? c.m2 : c.m };
  return { ...base, rounds: slot.id[0] === 'T' ? thingGame(c, T, st.cards || [], st.n || 4, slot.second) : withName(slot.second ? c.rounds2 : c.rounds, st.name) };
}
// 칸의 얼굴(스티커 · 놀이 상자 · 가방에서 꺼내는 그림)
const SELF = { 'T-sniff': 'card.nose', 'T-where': 'prop.box', 'T-kinds': 'prop.basket', 'T-sound': 'card.ear', 'T-book': 'card.book' };
const HF = { 'H1-1': 'prop.drum', 'H1-2': 'txt:말', 'H1-3': 'card.duck', 'H1-4': 'txt:리', 'H1-5': 'card.apple', 'H2-1': 'jo:sit0', 'H2-2': 'txt:이름', 'H2-3': 'txt:글', 'H2-4': 'txt:빵', 'H5-6': 'txt:오', 'H5-9': 'txt:이', 'H6-4': 'txt:니', 'H6-23': 'txt:두', 'H7-6': 'txt:우', 'H8-1': 'txt:이름', 'E15-2': 'en:A', 'E15-3': 'en:b', 'E15-4': 'en:G', 'E15-5': 'en:B', 'E15-6': 'en:a', 'E15-7': 'en:D', 'E15-8': 'en:s', 'E15-9': 'en:M', 'E14-3': 'en:Go!', 'E14-4': 'card.sun', 'E14-5': 'jo:br3', 'E6-3': 'jo:side2' };
const NF = { 'N1-5': 'prop.laundrybasket', 'N2-2': 'prop.bowl.big', 'N2-3': 'prop.plate', 'N3-2': 'prop.drum', 'N3-3': 'prop.paperbag', 'N3-4': 'prop.stone.pond', 'N4-4': 'card.spoon', 'N4-8': 'prop.drum', 'N5-3': 'prop.step', 'N5-1': 'prop.bread.croissant', 'N5-5': 'prop.stone.flat', 'N6-3': 'prop.eggbox', 'N6-8': 'prop.step', 'N6-10': 'prop.breadtag', 'N8-3': 'toy.market.scale', 'N8-5': 'prop.marketbag', 'N9-1': 'prop.sock.red', 'N9-3': 'prop.drum', 'N9-5': 'toy.market.tent.a', 'N10-4': 'prop.paperbag', 'N10-5': 'prop.blanket', 'N11-3': 'prop.stone.pond', 'N11-4': 'prop.paperbag', 'N11-5': 'card.house' };
// 놀이 자료에서 처음 나오는 그림
const firstPic = (c) => (JSON.stringify(c.rounds).match(/"(?:x[\d.]+:|tag:|grp:\d+:)?((?:card|prop|shape|word|sock|gift)\.[a-z_.]+)/g) || []).map((x) => x.slice(1).replace(/^(x[\d.]+:|tag:|grp:\d+:)/, '')).find((x) => !/^prop\.(basket|box|plate)$/.test(x));
export function faceOf(id) {
  const c = BY[id]; if (SELF[id]) return SELF[id]; if (HF[id]) return HF[id]; if (id[0] === 'T') return 'card.star';
  if (id[0] === 'H') { const f = JSON.stringify([c.rounds, c.rounds2]).match(/txt:([가-힣ㄱ-ㅣ]{1,4})/), n = c.name.match(/^([ㄱ-ㅣ])/); return n ? 'txt:' + n[1] : f ? 'txt:' + f[1] : 'txt:글'; }
  if (id[0] === 'E') { if (c.words && c.words.length) return 'card.' + c.words[0]; const pic = /가르치기|노래|박자|정리|고르기|짝/.test(c.name) && c.stage !== 'E15' && firstPic(c); if (pic) return pic; const m = c.name.match(/[A-Za-z][A-Za-z ]*[!.?]?/); return m && c.stage !== 'E15' ? 'en:' + m[0].trim().split(' ')[0] : { E1: 'jo:jump', E2: 'card.milk', E3: 'jo:wave', E4: 'shape.circle.red', E5: 'en:One', E6: 'card.house', E7: 'word.jo_in', E8: 'jo:laugh', E9: 'card.cat', E10: 'card.nose', E11: 'card.sun', E12: 'en:Ten', E13: 'card.bus', E14: 'jo:run2', E15: 'en:Aa' }[c.stage]; }
  if (NF[id]) return NF[id]; const d = c.name.match(/\d+/); if (d) return 'num:' + d[0]; const p = firstPic(c); if (p && c.stage !== 'N10' && c.stage !== 'N11') return p; const k = { N3: 3, N4: 5, N6: 10, N10: 4, N11: 1 }[c.stage]; return 'dots:' + k;
}
export { WORDS, GROUPS };
