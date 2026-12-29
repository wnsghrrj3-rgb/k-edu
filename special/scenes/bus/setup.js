// 버스의 맞춘 값과 주소(골라 사기 설계 11장). 「주소가 곧 맞춘 값이다」: 맞추기 한 장(set/)과 장면(main.js)이 이 파일 하나로 주소를 읽고 쓴다.
//   버스 번호 ?num=1~99 · 색 ?color=green|blue|red|yellow · 내릴 곳 이름 ?to=… · 지나는 곳 둘 ?via=…,…
//   오늘 하는 것 ?do=on|off|all · 자리 ?seat=none · 누르기와 다른 버스 ?level=2|3 ?ease=one · 보이는 것 ?card= ?text= ?voice= ?ask=
// 처음 값(초록 3번 · 빵집 · 놀이터 · 도서관)은 주소에 적지 않는다. 아무것도 안 붙은 옛 주소는 예전 그대로 열린다.
// 화면도 장면도 모르는 파일이다(말소리 문장을 모으는 도구도 읽는다).
export const COLORS = [
  { k: 'green', w: '초록', bg: '#2f9e57', dark: '#1f7a40', ink: '#ffffff', soft: '#7fc79a', paint: null },      // 가게 파일의 버스가 초록이다. 다시 칠하지 않는다
  { k: 'blue', w: '파랑', bg: '#2f6fd0', dark: '#1e4f9e', ink: '#ffffff', soft: '#8db2ea', paint: 0x3f82e2 },
  { k: 'red', w: '빨강', bg: '#d9463c', dark: '#a82f27', ink: '#ffffff', soft: '#eb9a94', paint: 0xe04a3e },
  { k: 'yellow', w: '노랑', bg: '#f0b400', dark: '#b88900', ink: '#33290a', soft: '#f3d473', paint: 0xf6bc12 },
];
const ORANGE = { k: 'orange', w: '주황', bg: '#f08a2a', dark: '#c96a12', ink: '#ffffff', soft: '#f6bd88', paint: 0xf08a2a };
export const BASE = { num: 3, color: 'green', to: '도서관', via: ['빵집', '놀이터'] };
export const NAME_MAX = 8, NUM_MAX = 99;
export const GUIDE_BASE = { card: 'on', text: 'word', voice: '1', ask: 'stuck' };
const GUIDE_OK = { card: ['on', 'first', 'off'], text: ['0', 'word', 'sentence'], voice: ['0', '1'], ask: ['always', 'stuck', 'off'] };
const DO = ['on', 'off', 'all'];
// 그림이 있는 곳 이름(정류장 띠 · 기둥의 판에 그 그림이 그대로 나온다). 다른 이름은 글씨로 적힌다
const PIC = { '빵집': 'bakery', '놀이터': 'play', '도서관': 'library' };

export const cleanName = (s, max = NAME_MAX) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>,]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
const numOf = (v) => { const n = Math.round(+v); return Number.isFinite(n) && n >= 1 && n <= NUM_MAX ? n : null; };
export const colorOf = (k) => COLORS.find((c) => c.k === k) || COLORS[0];

// 주소 → 맞춘 값. mem: 창이 기억한 것(보이는 것 넷과 오늘 하는 것)
export function readSetup(q, mem = {}) {
  const num = numOf(q.get('num')) ?? BASE.num, color = COLORS.some((c) => c.k === q.get('color')) ? q.get('color') : BASE.color;
  const to = cleanName(q.get('to')) || BASE.to, vq = (q.get('via') || '').split(','), via = [0, 1].map((i) => cleanName(vq[i]) || BASE.via[i]);
  const today = DO.includes(q.get('do')) ? q.get('do') : DO.includes(mem && mem.busdo) ? mem.busdo : 'all', seat = q.get('seat') === 'none' ? 'none' : '';
  const lv = Math.max(1, Math.min(3, +q.get('level') || (q.get('ease') === 'find' ? 2 : 1))), other = lv === 3 ? 1 : 0, press = q.get('ease') === 'one' || (lv === 1 && q.get('ease') !== 'find') ? 'one' : 'find';
  const guide = {}; for (const k of Object.keys(GUIDE_OK)) { const v = q.get(k) ?? (mem && mem[k] != null ? String(mem[k]) : null); guide[k] = GUIDE_OK[k].includes(v) ? v : GUIDE_BASE[k]; }
  return { num, color, to, via, today, seat, other, press, guide };
}
// 버스만 처음 값인가(번호 · 색 · 이름). 그러면 그림과 말이 예전 그대로다
export const isBase = (s) => s.num === BASE.num && s.color === BASE.color && s.to === BASE.to && s.via[0] === BASE.via[0] && s.via[1] === BASE.via[1];
// 맞춘 값 → 주소의 값들. 처음 값과 같은 것은 적지 않는다(주소가 짧게)
export function setupParams(s) {
  const p = new URLSearchParams(), n = numOf(s.num) ?? BASE.num, via = [0, 1].map((i) => cleanName(s.via && s.via[i]) || BASE.via[i]), to = cleanName(s.to) || BASE.to;
  if (n !== BASE.num) p.set('num', String(n));
  if (s.color !== BASE.color && COLORS.some((c) => c.k === s.color)) p.set('color', s.color);
  if (to !== BASE.to) p.set('to', to);
  if (via[0] !== BASE.via[0] || via[1] !== BASE.via[1]) p.set('via', via.join(','));
  if (DO.includes(s.today) && s.today !== 'all') p.set('do', s.today);
  if (s.seat === 'none') p.set('seat', 'none');
  if (s.other) { p.set('level', '3'); if (s.press === 'one') p.set('ease', 'one'); } else if (s.press === 'find') p.set('level', '2');
  for (const k of Object.keys(GUIDE_OK)) if (s.guide && GUIDE_OK[k].includes(s.guide[k]) && s.guide[k] !== GUIDE_BASE[k]) p.set(k, s.guide[k]);
  return p;
}
// 장면이 그리는 데 쓰는 것: 우리 버스 · 다른 버스(수준 층 3에서 먼저 오는 것) · 정류장 넷.
//   우리 버스의 그림은 늘 나무, 다른 버스는 늘 해다(색 · 숫자 · 그림 셋으로 짝을 맞춘다).
//   다른 버스는 주황 7번. 우리 버스가 빨강 · 노랑이면 주황과 헷갈리므로 초록으로, 우리 번호가 7이면 5번으로 온다
export function lookOf(s) {
  const c = colorOf(s.color), oc = s.color === 'red' || s.color === 'yellow' ? COLORS[0] : ORANGE, on = s.num === 7 ? 5 : 7;
  const stop = (name, slot) => ({ k: PIC[name] || '', name, slot });
  return {
    ours: { num: s.num, ...c, icon: 'tree', name: `${c.w} ${s.num}번` },
    other: { num: on, ...oc, icon: 'sun', name: `${oc.w} ${on}번` },
    stops: [{ k: 'start', name: '타는 곳', slot: 'start' }, stop(s.via[0], 'via1'), stop(s.via[1], 'via2'), stop(s.to, 'to')],
    named: s.to !== BASE.to || s.via[0] !== BASE.via[0] || s.via[1] !== BASE.via[1],      // 이름을 바꿨으면 정류장 띠에 이름을 적는다
    base: isBase(s),
  };
}
export const BASE_LOOK = lookOf(BASE);
// 버스의 안내 말: 처음의 세 곳은 녹음된 문장 그대로(「○○ 앞입니다」), 직접 넣은 이름은 「이번 정류장은 ○○입니다」(기기 목소리)
//   base: 그 자리의 처음 이름. 처음 이름 그대로인 자리만 녹음된 문장이고, 어른이 적어 넣은 이름은(처음 이름과 같은 낱말을 다른 자리에 적었어도) 적은 그대로 읽는다 — 「앞」을 덧붙이지 않는다
export const annOf = (name, base = name) => (PIC[name] && name === base ? `이번 정류장은 ${name} 앞입니다` : `이번 정류장은 ${name}입니다`);
// 한 줄 미리 보기
export const sayOf = (s) => { const L = lookOf(s); return `${L.ours.name}을 타고 ${s.via[0]}, ${s.via[1]}${endsWithJong(s.via[1]) ? '을' : '를'} 지나 ${s.to}에서 내려요`; };
function endsWithJong(w) { const ch = String(w).trim().slice(-1).charCodeAt(0); return ch >= 0xac00 && ch <= 0xd7a3 ? (ch - 0xac00) % 28 !== 0 : false; }
// 온 곳(일과표 · 선생님 · 가정)과 확인할 때 붙이는 값은 맞춰도 그대로 들고 간다
export const KEEP = ['from', 'with', 'sense', 'q', 'mute'];
