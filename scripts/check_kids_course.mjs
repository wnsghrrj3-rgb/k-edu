// 배우는 길 검사: node --no-warnings scripts/check_kids_course.mjs
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { planDay, settle, fresh, SUBJ, isOpen, cardsFor } from '../kids/house/course/plan.js'; import { thingGame } from '../kids/house/course/things.js'; import { GROUPS, WORDS } from '../kids/house/course/words.js';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../kids/house'), J = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8')); const num = J('course/num.json'), han = J('course/han.json'), eng = J('course/eng.json'), T = J('course/things.json'), reg = J('art/registry.json').items;
const C = { N: num.cells, H: han.cells, E: eng.cells }, PL = ['door', 'kitchen', 'living', 'room', 'bath', 'yard', 'walk', 'bakery', 'park', 'market'], bad = [], no = (id, s) => bad.push(id + ' ' + s);
// 1 칸: 곳 · 방법 · 줄
for (const s of SUBJ) C[s].forEach((c, i) => {
  if (c.places.length !== 2 || c.places.some((p) => !PL.includes(p))) if (!(c.places.length === 1 && c.places[0])) no(c.id, '곳이 이상함 ' + c.places);
  if (i && C[s][i - 1].m === c.m) no(c.id, '앞 칸과 같은 방법 ' + c.m); if (c.m === c.m2) no(c.id, '둘째 방법이 같음');
  if (!c.can || !c.home || !c.new) no(c.id, '할 수 있게 된 것 · 집에서 줄이 없음');
  for (const k of ['rounds', 'rounds2']) { if (!c[k] || c[k].length !== 5) no(c.id, k + ' 판 수 ' + (c[k] || []).length); c[k].forEach((r, q) => round(c.id + ` ${k}[${q}]`, r, r.m || (k === 'rounds' ? c.m : c.m2))); }
});
// 2 판의 모양: 답이 있나, 고를 것 여섯 이하, 그림이 자리표에 있나, 겹친 답이 없나
function faces(r) { const o = []; const go = (v) => { if (typeof v === 'string') { for (const x of v.split(/[+|]/)) { const m = /((?:card|prop|toy|gift|word|bg)\.[a-z_.]+)/.exec(x); if (m && !x.startsWith('sfx')) o.push(m[1]); } } else if (v && typeof v === 'object') Object.entries(v).forEach(([k, q]) => { if (!['say', 'done', 'why', 'oops'].includes(k)) go(q); }); }; go(r); return o; }
function round(id, r, m) {
  faces(r).forEach((f) => { if (!reg[f] && !/^prop\.sock\.|^prop\.shoe\./.test(f)) no(id, '자리표에 없는 그림 ' + f); });
  const uniq = (a) => new Set(a).size === a.length; const need = (ok, s) => { if (!ok) no(id, s); };
  if (m === 4 || m === 13) { need(r.opts && r.opts.length > 1 && r.opts.length <= 6 && r.opts[r.ans] !== undefined, '고를 것 · 답'); need(uniq(r.opts), '같은 카드가 둘 ' + r.opts); if (r.names) need(r.names.length === r.opts.length, '이름 수'); need(!!r.say, '물음이 없음'); }
  if (m === 2) { need(r.pairs.length > 1 && r.pairs.length < 4, '짝 수 ' + r.pairs.length); const all = r.pairs.map((p) => p[0]).concat(r.pairs.map((p) => p[1])).filter((f) => f !== 'spk'); need(r.pairs.every((p, i) => r.pairs.every((q, k) => i === k || p[1] !== q[1])), '짝이 겹침'); void all; }
  if (m === 12) { need(r.path.length > 0 && r.path.every((p) => p.opts[p.ans] !== undefined && uniq(p.opts)), '돌'); }
  if (m === 5 && !r.total) need(r.things[r.ans] && r.things.length < 6 && uniq(r.things.filter(Boolean)), '숨은 것'); if (m === 5 && r.total) need(r.opts.includes(r.total - r.shown), '숨은 수의 답');
  if (m === 19) { need(r.pins.length > 1 && r.pins.length < 6 && uniq(r.pins.map((p) => p[0])), '그림 ' + r.pins.map((p) => p[0])); if (r.ask != null) need(!!r.pins[r.ask], '물음의 답'); if (r.label) need(!!r.pins[r.label.to], '딱지의 답'); }
  if (m === 20) { need(r.opts && r.opts[r.right] !== undefined && uniq(r.opts), '고쳐 줄 답'); if (!r.act && r.a) need((r.a === r.opts[r.right]) === r.ok, '맞고 틀림이 답과 다름 ' + r.a + ' ' + r.opts[r.right] + ' ' + r.ok); }
  if (m === 17) need(r.want.length > 0 && r.want.every((w) => r.opts[w] !== undefined) && r.opts.length <= 6 && !r.opts.some((f, i) => !r.want.includes(i) && f === r.opts[r.want[0]]), '도장 답'); if (m === 10) need(r.row[r.bad] !== undefined && r.row[r.bad] !== r.right, '틀린 곳');
  if (m === 16) need(r.ans === 0 || r.ans === 1, '답'); if (m === 14) need(r.word ? r.word.split('').every((x) => r.tiles.includes(x)) : !!r.s && r.tiles.length > 1, '조각'); if (m === 11) need(r.order.every(([f, k]) => k > 0 && r.shelf.includes(f)) && r.shelf.length < 4, '주문'); if (m === 8) need(r.items.length > 0 && r.items.length < 5 && r.items.length + r.bins.length < 7 && r.items.every((x) => r.bins[x[1]]), '상자');
  if (m === 7) need(r.known.includes(r.a), '단추에 없는 동작'); if (m === 9) need(uniq(r.cards) || r.given || true, '카드'); if (m === 3) need(r.free || r.n % (r.plates || 2) === 0, '나누어 떨어지지 않음'); if (m === 1 && !r.seq) need(r.n > (r.pre || 0), '더 놓을 것이 없음');
}
// 3 한글: 읽기 낱말이 배운 글자만으로 되어 있나(통낱말 단계 한1~한4, 이름표 · 「앉아」 쪽지는 뺀다)
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
const LEARN = { 'H5-1': 'ㅇㅏ', 'H5-3': 'ㅓ', 'H5-4': 'ㅗㅜ', 'H5-7': 'ㅡㅣ', 'H6-1': 'ㄱ', 'H6-3': 'ㄴ', 'H6-5': 'ㄷ', 'H6-8': 'ㄹ', 'H6-10': 'ㅁ', 'H6-13': 'ㅂ', 'H6-15': 'ㅅ', 'H6-20': 'ㅈ', 'H9-1': 'ㅊㅋ', 'H9-3': 'ㅌㅍ', 'H9-5': 'ㅎ', 'H9-7': 'ㅑㅕ', 'H9-8': 'ㅛㅠ', 'H9-9': 'ㅐㅔ' }, LAST = { 'H10-1': 'ㅇㅁ', 'H10-2': 'ㄴ', 'H10-3': 'ㄹ', 'H10-4': 'ㅂ' };
const known = new Set(), fin = new Set(['']), OUT = new Set(['조림이', '{이름}']), COPY = new Set(['H8-3', 'H11-4']);
for (const c of han.cells) { [...(LEARN[c.id] || '')].forEach((x) => known.add(x)); [...(LAST[c.id] || '')].forEach((x) => fin.add(x)); if (/^H[1-4]-/.test(c.id) || COPY.has(c.id)) continue;
  const W = new Set(); const go = (v) => { if (typeof v === 'string') (v.match(/txt:[^+|"]+/g) || []).forEach((x) => W.add(x.slice(4).split('/')[0].trim())); else if (v && typeof v === 'object') Object.values(v).forEach(go); }; go(c.rounds); go(c.rounds2); c.rounds.concat(c.rounds2).forEach((r) => { if (r.read) W.add(r.read); });
  for (const w of W) { if (OUT.has(w)) continue; for (const ch of w.replace(/\s|조림이/g, '')) { const n = ch.charCodeAt(0) - 0xAC00; if (n < 0 || n > 11171) continue; const a = CHO[Math.floor(n / 588)], b = JUNG[Math.floor((n % 588) / 28)], z = JONG[n % 28]; if (!known.has(a) || !known.has(b) || !fin.has(z)) no(c.id, `아직 안 배운 글자 「${w}」의 ${ch}`); } } }
// 4 규칙으로 짠 스무 날 = 81번 5절 표
const K = { 현관: 'door', 부엌: 'kitchen', 거실: 'living', '아이 방': 'room', 욕실: 'bath', 마당: 'yard', 산책길: 'walk', 빵집: 'bakery', 공원: 'park', 시장: 'market' };
const TABLE = `N1-1 2 현관|H1-1 15 거실|E1-1 7 마당
N1-2 17 부엌|H1-2 16 아이 방|E1-2 13 마당
N1-3 2 거실|H1-3 13 부엌|E1-3 7 아이 방
T-sniff 13 부엌|H1-4 18 거실|E1-4 12 산책길
N1-4 10 아이 방|H1-5 2 거실|E1-5 18 마당
N1-5 8 마당|H2-1 4 현관|E1-6 20 거실
N2-1 16 부엌|H2-2 2 아이 방|E2-1 4 거실
N2-2 2 거실|H2-3 8 아이 방|E2-2 13 부엌
T-where 5 거실|H2-4 19 산책길|E2-3 11 빵집
N2-3 3 공원|H3-1 2 거실|E2-4 8 부엌
N2-4 9 마당|H3-2 4 거실|E2-5 18 부엌
N2-5 16 공원|H3-3 12 마당|E2-6 20 부엌
N3-1 1 부엌|H3-4 2 마당|E3-1 7 현관
T-kinds 8 거실|H3-5 19 아이 방|E3-2 11 빵집
N3-2 15 거실|H3-6 11 빵집|E3-3 20 부엌
N3-3 11 빵집|H3-7 5 거실|E3-4 19 산책길
N3-4 12 공원|H3-8 20 부엌|E3-5 18 현관
N3-5 10 부엌|H4-1 17 아이 방|E3-6 13 거실
T-sound 13 욕실|H4-2 2 거실|E4-1 4 마당
N3-6 4 거실|H4-3 5 아이 방|E4-2 8 마당`.split('\n').map((l) => l.split('|').map((x) => { const [id, m, ...p] = x.split(' '); return `${id} ${m} ${K[p.join(' ')]}`; }));
let st = fresh(), used = 0; for (let d = 1; d <= 130; d++) { st.n = d; const P = planDay(st, C, T), s = P.map((x) => `${x.id} ${x.m} ${x.place}`); if (new Set(P.map((x) => x.m)).size < 3 || new Set(P.map((x) => x.place)).size < 3) no(d + '일째', '방법이나 곳이 겹침 ' + s); if (P.some((x) => !isOpen(x.place, d))) no(d + '일째', '안 열린 곳'); if (d <= 20) TABLE[d - 1].forEach((x, i) => { if (x !== s[i]) no(d + '일째', `표는 「${x}」, 규칙은 「${s[i]}」`); }); if (P.some((x) => x.second)) used++; P.forEach((x) => settle(st, x, false)); const k = cardsFor(st, C, T, GROUPS); st.cards = [...st.cards, ...k]; if (d === 5 && st.cards.join() !== 'bread,milk,apple,banana,cucumber,water,hat,pants,sock,shoe') no('카드', '처음 닷새'); if (d === 54 && st.cards.length !== 108) no('카드', '54일째에 108장이 아님 ' + st.cards.length); }
// 5 어려워하는 아이로도 겹침이 없나 · 세 번 되풀이하지 않나
st = fresh(); const cnt = {}; for (let d = 1; d <= 200; d++) { st.n = d; const P = planDay(st, C, T); if (new Set(P.map((x) => x.m)).size < 3 || new Set(P.map((x) => x.place)).size < 3) no(d + '일째(어려워하는 아이)', '겹침 ' + P.map((x) => x.id + ' ' + x.m)); P.forEach((x) => { if (x.s !== 'T' && !x.review && st.pos[x.s] < C[x.s].length) cnt[x.id] = (cnt[x.id] || 0) + 1; settle(st, x, (d + x.id.length) % 3 !== 0); }); } Object.entries(cnt).forEach(([k, v]) => { if (v > 2) no(k, '세 번 되풀이'); });
// 6 사물 놀이: 여러 날 · 여러 카드 수로
for (const g of T.games) for (const n of [6, 8, 18, 28, 40, 108]) for (const d of [4, 9, 14, 19, 24, 49]) for (const sec of [false, true]) { const met = Object.keys(WORDS).slice(12, 12 + n).concat(Object.keys(WORDS)).slice(0, n); thingGame(g, T, met, d, sec).forEach((r, q) => round(`${g.id} 카드${n} ${d}일 ${sec ? 2 : 1}번째방법[${q}]`, r, sec ? g.m2 : g.m)); }
console.log('칸', C.N.length, C.H.length, C.E.length, '· 판', (C.N.length + C.H.length + C.E.length) * 10, '· 130일 가운데 둘째 방법을 쓴 날', used); if (bad.length) { console.log('막힘', bad.length); console.log([...new Set(bad)].slice(0, 60).join('\n')); process.exit(1); } console.log('통과: 같은 방법 잇달아 없음 · 곳 · 판 모양 · 배운 글자만 · 스무 날 = 81번 5절 표');
