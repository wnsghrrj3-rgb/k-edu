// 지하철의 맞춘 값과 주소(설계 3.5). 「주소가 곧 맞춘 값이다」: 맞추기 한 장(set/)과 장면(main.js) · 가는 길 카드(card/)가 이 파일 하나로 주소를 읽고 쓴다.
//   노선 색 ?color=green|blue|orange|purple|red|yellow · 번호 ?line=1~9
//   타는 역 ?start=…(손으로 적은 ?from=… 도 읽는다) · 내릴 역 ?to=…(여덟 글자까지) · 지나는 역 ?via=…,…(없음 ~ 셋. ?via=none 이면 없음)
//   방향 판의 끝 역 둘 ?ends=…,…(앞의 것이 우리가 가는 쪽) · 역의 그림 ?pics=…(타는 역, 지나는 역들, 내릴 역, 우리 쪽 끝 역, 반대쪽 끝 역 차례. 여덟 가지 가운데)
//   오늘 하는 것 ?do=all|in|ride|out · 자리 ?seat=none · 뜻밖의 일 ?odd=crowd|card · 수준 ?level=2|3 ?ease=one · 계단 ?step=1|2|3
// 처음 값(초록 2 · 해님역 → 시장역 → 공원역 → 도서관역 · 끝 역 도서관역/바다역)은 주소에 적지 않는다.
// 화면도 장면도 모르는 파일이다(말소리 문장을 모으는 도구도 읽는다).
export const COLORS = [
  { k: 'green', w: '초록', bg: '#2f9e57', dark: '#1f7a40', ink: '#ffffff', soft: '#9fd6b3', paint: 0x3fae5a },
  { k: 'blue', w: '파랑', bg: '#2f6fd0', dark: '#1e4f9e', ink: '#ffffff', soft: '#a3c1ee', paint: 0x3f82e2 },
  { k: 'orange', w: '주황', bg: '#f08a2a', dark: '#c96a12', ink: '#ffffff', soft: '#f8c898', paint: 0xf08a2a },
  { k: 'purple', w: '보라', bg: '#8a5fc9', dark: '#6842a3', ink: '#ffffff', soft: '#c9b3ea', paint: 0x9468d6 },
  { k: 'red', w: '빨강', bg: '#d9463c', dark: '#a82f27', ink: '#ffffff', soft: '#efa9a3', paint: 0xe04a3e },
  { k: 'yellow', w: '노랑', bg: '#f0b400', dark: '#b88900', ink: '#33290a', soft: '#f6dc8a', paint: 0xf6bc12 },
];
// 역의 그림 여덟 가지(장면과 같은 화풍으로 찍은 그림: img/place_<k>.jpg)
export const PLACES = [
  { k: 'home', w: '집' }, { k: 'school', w: '학교' }, { k: 'market', w: '시장' }, { k: 'park', w: '공원' },
  { k: 'library', w: '도서관' }, { k: 'hospital', w: '병원' }, { k: 'play', w: '놀이터' }, { k: 'sea', w: '바다' },
];
const PK = PLACES.map((p) => p.k);
// 이름에 이 낱말이 들어 있으면 그 그림을 처음 값으로 쓴다(어른이 그림을 따로 고르면 그것이 이긴다)
const GUESS = [['도서관', 'library'], ['시장', 'market'], ['마트', 'market'], ['공원', 'park'], ['숲', 'park'], ['학교', 'school'], ['병원', 'hospital'], ['놀이터', 'play'], ['바다', 'sea'], ['해변', 'sea'], ['집', 'home'], ['해님', 'home']];
export const guessPic = (name, i = 0) => { for (const [w, k] of GUESS) if (String(name).includes(w)) return k; return PK[(i * 3 + String(name).length) % PK.length]; };

export const BASE = { color: 'green', line: 2, from: '해님역', to: '도서관역', via: ['시장역', '공원역'], ends: ['도서관역', '바다역'] };
export const NAME_MAX = 8, VIA_MAX = 3;
export const GUIDE_BASE = { card: 'on', text: 'word', voice: '1', ask: 'stuck' };
const GUIDE_OK = { card: ['on', 'first', 'off'], text: ['0', 'word', 'sentence'], voice: ['0', '1'], ask: ['always', 'stuck', 'off'] };
const DO = ['all', 'in', 'ride', 'out'], ODD = ['crowd', 'card'];
// 타는 역은 주소에 ?start= 로 적는다. ?from= 은 이 프로그램이 「어디서 왔는지」(맞추기 한 장 · 일과표 · 선생님 · 가정 · 둘러보기)에 이미 쓰고 있어서다.
// 손으로 적은 ?from=봉화산역 도 읽는다(온 곳을 뜻하는 아래 낱말이 아니면 역 이름으로 본다)
const WHENCE = ['set', 'schedule', 'teacher', 'family', 'tour', 'today', 'list', 'home'];

export const cleanName = (s, max = NAME_MAX) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>,]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
const lineOf = (v) => { const n = Math.round(+v); return Number.isFinite(n) && n >= 1 && n <= 9 ? n : null; };
export const colorOf = (k) => COLORS.find((c) => c.k === k) || COLORS[0];
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

// 주소 → 맞춘 값. mem: 창이 기억한 것(보이는 것 넷)
export function readSetup(q, mem = {}) {
  const color = COLORS.some((c) => c.k === q.get('color')) ? q.get('color') : BASE.color, line = lineOf(q.get('line')) ?? BASE.line;
  const fromQ = q.get('start') || (WHENCE.includes(q.get('from')) ? '' : q.get('from')), from = cleanName(fromQ) || BASE.from, to = cleanName(q.get('to')) || BASE.to;
  let via = BASE.via.slice(); if (q.has('via')) via = q.get('via') === 'none' ? [] : q.get('via').split(',').map((s) => cleanName(s)).filter(Boolean).slice(0, VIA_MAX);
  const eq = (q.get('ends') || '').split(','), ends = [cleanName(eq[0]) || (q.has('to') ? to : BASE.ends[0]), cleanName(eq[1]) || BASE.ends[1]];
  const names = [from, ...via, to, ends[0], ends[1]], pq = (q.get('pics') || '').split(',');
  const pics = names.map((n, i) => (PK.includes(pq[i]) ? pq[i] : guessPic(n, i)));
  const today = DO.includes(q.get('do')) ? q.get('do') : 'all', seat = q.get('seat') === 'none' ? 'none' : '', odd = ODD.includes(q.get('odd')) ? q.get('odd') : '';
  const lv = Math.max(1, Math.min(3, +q.get('level') || (q.get('ease') === 'find' ? 2 : 1))), other = lv === 3 ? 1 : 0, press = q.get('ease') === 'one' || (lv === 1 && q.get('ease') !== 'find') ? 'one' : 'find';
  const guide = {}; for (const k of Object.keys(GUIDE_OK)) { const v = q.get(k) ?? (mem && mem[k] != null ? String(mem[k]) : null); guide[k] = GUIDE_OK[k].includes(v) ? v : GUIDE_BASE[k]; }
  return { color, line, from, to, via, ends, pics, today, seat, odd, other, press, level: lv, guide };
}
export const isBase = (s) => s.color === BASE.color && s.line === BASE.line && s.from === BASE.from && s.to === BASE.to && same(s.via, BASE.via) && same(s.ends, BASE.ends);
// 맞춘 값 → 주소의 값들. 처음 값과 같은 것은 적지 않는다(주소가 짧게)
export function setupParams(s) {
  const p = new URLSearchParams(), from = cleanName(s.from) || BASE.from, to = cleanName(s.to) || BASE.to, via = (s.via || []).map((v) => cleanName(v)).filter(Boolean).slice(0, VIA_MAX);
  if (s.color !== BASE.color && COLORS.some((c) => c.k === s.color)) p.set('color', s.color);
  if ((lineOf(s.line) ?? BASE.line) !== BASE.line) p.set('line', String(lineOf(s.line)));
  if (from !== BASE.from) p.set('start', from); if (to !== BASE.to) p.set('to', to);
  if (!same(via, BASE.via)) p.set('via', via.length ? via.join(',') : 'none');
  const ends = [cleanName(s.ends && s.ends[0]) || to, cleanName(s.ends && s.ends[1]) || BASE.ends[1]];
  if (ends[0] !== (to !== BASE.to ? to : BASE.ends[0]) || ends[1] !== BASE.ends[1]) p.set('ends', ends.join(','));
  { const names = [from, ...via, to, ends[0], ends[1]], pics = names.map((n, i) => (s.pics && PK.includes(s.pics[i]) ? s.pics[i] : guessPic(n, i))); if (!names.every((n, i) => pics[i] === guessPic(n, i))) p.set('pics', pics.join(',')); }
  if (DO.includes(s.today) && s.today !== 'all') p.set('do', s.today);
  if (s.seat === 'none') p.set('seat', 'none'); if (ODD.includes(s.odd)) p.set('odd', s.odd);
  if (s.level === 3 || s.other) p.set('level', '3'); else if (s.level === 2 || s.press === 'find') p.set('level', '2');
  if (s.ease === 'one') p.set('ease', 'one');
  const g = s.guide || {}; for (const k of Object.keys(GUIDE_OK)) if (GUIDE_OK[k].includes(g[k]) && g[k] !== GUIDE_BASE[k]) p.set(k, g[k]);
  return p;
}
// 장면과 그림이 쓰는 모습: 노선(색 · 번호) · 역들(이름과 그림) · 가는 쪽 끝 역 · 반대쪽 끝 역
export function lookOf(s) {
  const c = colorOf(s.color), n = 1 + s.via.length + 1;
  const stops = [s.from, ...s.via, s.to].map((name, i) => ({ name, pic: s.pics[i] }));
  return { color: c, line: s.line, stops, from: stops[0], to: stops[n - 1], hops: n - 1, ours: { name: s.ends[0], pic: s.pics[n] }, other: { name: s.ends[1], pic: s.pics[n + 1] } };
}
export const BASE_SETUP = readSetup(new URLSearchParams(''));
export const BASE_LOOK = lookOf(BASE_SETUP);
// 말에 넣는 이름: 「도서관역」 그대로. 받침에 따라 붙는 말
const jong = (w) => { const c = String(w).charCodeAt(String(w).length - 1); return c >= 0xac00 && c <= 0xd7a3 ? (c - 0xac00) % 28 !== 0 : false; };
export const josa = (w, a, b) => w + (jong(w) ? a : b);      // josa('도서관역', '이에요', '예요')
