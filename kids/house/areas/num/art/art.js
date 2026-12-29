// 수와 모양의 그림. 'num.<이름>' 을 registry.json 에서 찾는다: file(진짜 그림) → use(공통 자리표의 같은 사물) → 아래의 코드 그림
//   늘 코드로: 'num.dots.3'(점 카드. 다섯까지는 주사위 모양, 열까지는 다섯씩 두 줄, 스물까지는 그것 둘) · 'num.hand.3'(엄지부터 편 손, 여섯부터는 두 손) · 'num.hand2.3'(두 손 가운데 셋) · 'num.digit.3'(숫자와 그만큼의 점) · 'num.yes' · 'num.no'(끄덕 · 도리도리)
//   'num.triangle@40'(40도 돌린 것) · 'num.len.pencil.3'(길이가 셋인 연필)
// 틀의 방법도 이 이름을 그릴 수 있게 Art.html 앞에 끼운다(이 화면에서만. 틀의 파일은 그대로)
import { J, kit } from '../../api.js';
const BASE = new URL('./', import.meta.url).href;
const C = (x, y, r, f, s, w = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${w}"` : ''}/>`, P = (d, f, s, w = 4) => `<path d="${d}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : ''}/>`, R = (x, y, w, h, r, f, s, k = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${k}"` : ''}/>`, E = (x, y, a, b, f, s, w = 4) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${w}"` : ''}/>`;
const stone = (f, d, k = 1) => `<g transform="translate(60 64) scale(${k})">${E(0, 8, 52, 38, d)}${E(0, 0, 52, 38, f)}${E(-18, -14, 15, 7, 'rgba(255,255,255,.55)')}</g>`, dog = (n, o = '') => `<image href="${J.img(n)}" x="8" y="8" width="104" height="104"/>${o}`;
const DOT = { 1: [[60, 60]], 2: [[36, 60], [84, 60]], 3: [[60, 34], [34, 82], [86, 82]], 4: [[34, 34], [86, 34], [34, 86], [86, 86]], 5: [[32, 32], [88, 32], [60, 60], [32, 88], [88, 88]] };
const FINGER = [[34, 74, -58, 34], [42, 50, -16, 44], [59, 45, -3, 48], [76, 49, 10, 44], [90, 60, 26, 36]];      // 엄지 · 검지 · 가운데 · 약손 · 새끼: 뿌리 x, y, 기울기, 길이
const hand = (n) => { const S = '#ffd3b0', D = '#d99a6c'; return FINGER.map(([x, y, a, l], i) => `<g transform="translate(${x} ${y}) rotate(${a})">${i < n ? R(-8.5, -l, 17, l + 14, 8.5, S, D, 3.4) : R(-8.5, -9, 17, 22, 8.5, '#f3bb93', D, 3.4)}</g>`).join('') + P('M30 66 q0 -16 18 -16 h28 q20 0 20 20 v14 q0 30 -30 30 h-6 q-30 0 -30 -30z', S, D, 3.4) + FINGER.map(([x, y], i) => (i && i >= n ? E(x - (i - 2.5) * 1.5, y + 13, 8, 6, '#f3bb93', D, 2.6) : '')).join('') + (n < 1 ? '' : P('M46 92 q14 8 28 0', 'none', '#e8ab80', 3)); };
const two = (l, r) => `<g transform="translate(58 26) scale(-.56 .56)">${hand(l)}</g><g transform="translate(62 26) scale(.56)">${hand(r)}</g>`;
// 열 칸 판의 점: 윗줄 다섯이 먼저 찬다. y 는 첫 줄
const tens = (n, y, r, gap) => Array.from({ length: 10 }, (_, i) => { const x = 60 + (i % 5 - 2) * 21.5, q = y + (i > 4 ? gap : 0); return i < n ? C(x, q, r, '#ef6f5a') : C(x, q, r - 1.5, 'none', '#ecdcc4', 2); }).join('');
const dotCard = (n) => R(3, 3, 114, 114, 16, '#fff', '#e6d3b3', 3) + (n < 6 ? (DOT[n] || []).map(([x, y]) => C(x, y, 15, '#ef6f5a')).join('') : n < 11 ? tens(n, 47, 9.6, 26) : tens(10, 20, 8, 20) + P('M12 60 h96', 'none', '#ecdcc4', 2) + tens(n - 10, 80, 8, 20));
// 숫자: 쓰기의 길과 같은 획(s3/strokes.json). k 는 크기, w 는 획의 굵기
let STROKE = {}; export const digitPath = (n, col = '#3f6fc0', w = 15) => ((STROKE[n] || {}).d || []).map((d) => P(d, 'none', col, w)).join('');
const digitCard = (n) => { const x = (i, k) => 60 + (i - (k - 1) / 2) * 17, a = Math.min(n, 5), b = n - a, D = [...Array(a)].map((_, i) => C(x(i, b ? 5 : a), b ? 94 : 102, b ? 6 : 7, '#ef6f5a')).join('') + [...Array(b)].map((_, i) => C(x(i, 5), 110, 6, '#ef6f5a')).join(''); return `<g class="ndigit" data-digit="${n}"><g transform="translate(${n > 9 ? 20 : 21} 0) scale(${n > 9 ? .8 : .78})">${digitPath(n)}</g>${n ? D : R(18, 92, 84, 22, 9, '#fff', '#ecdcc4', 3)}</g>`; };
// 길이가 다른 것. w × h 칸을 꽉 채운다
export const lenArt = (k, w, h) => {
  const m = h / 2;
  h = k === 'pencil' ? Math.min(h, w * .9) : h; if (k === 'pencil') return R(0, m - h * .2, h * .3, h * .4, h * .1, '#f7a8c4', '#d06f93', 3) + R(h * .26, m - h * .2, w - h * .82, h * .4, 0, '#ffd34d', '#c99516', 3) + P(`M${h * .26} ${m} H${w - h * .56}`, 'none', '#eab72c', 3) + P(`M${w - h * .56} ${m - h * .2} L${w - 2} ${m} L${w - h * .56} ${m + h * .2}z`, '#f3d3a2', '#c99516', 3) + P(`M${w - h * .2} ${m - h * .075} L${w - 2} ${m} L${w - h * .2} ${m + h * .075}z`, '#4a3a2a');
  if (k === 'ribbon') return P(`M2 ${m - h * .2} H${w - 2} L${w - h * .24} ${m} L${w - 2} ${m + h * .2} H2 L${h * .22} ${m}z`, '#ff8fb0', '#d1507f', 3) + P(`M${h * .34} ${m - h * .08} H${w - h * .36} M${h * .34} ${m + h * .08} H${w - h * .36}`, 'none', '#ffc6d7', 4);
  if (k === 'scarf') { const n = Math.max(2, Math.round((w - h * .3) / (h * .42))), q = (w - h * .3) / n; return [...Array(n)].map((_, i) => R(h * .15 + i * q, m - h * .24, q + 1, h * .48, 0, i % 2 ? '#fff3df' : '#5aa7e6')).join('') + R(h * .15, m - h * .24, w - h * .3, h * .48, 5, 'none', '#3f7fbd', 3) + [-.18, -.06, .06, .18].map((y) => P(`M${h * .15} ${m + h * y} H2 M${w - h * .15} ${m + h * y} H${w - 2}`, 'none', '#3f7fbd', 4)).join(''); }
  if (k === 'rope') { const a = h * .42, n = Math.max(1, Math.round((w - 2 * a) / (h * .5))), q = (w - 2 * a) / n; return P(`M${a} ${m}` + [...Array(n)].map((_, i) => ` q${q / 2} ${(i % 2 ? 1 : -1) * h * .3} ${q} 0`).join(''), 'none', '#e0904a', h * .09) + R(2, m - h * .1, a, h * .2, h * .08, '#ef6f5a', '#c4503d', 3) + R(w - a - 2, m - h * .1, a, h * .2, h * .08, '#ef6f5a', '#c4503d', 3); }
  if (k === 'train') { const n = Math.max(1, Math.round(w / (h * 1.1))), q = w / n, c = ['#ef6f5a', '#ffd34d', '#5fb856', '#5aa7e6', '#a07be0']; return [...Array(n)].map((_, i) => { const x = i * q, e = i === n - 1; return R(x + 3, m - h * .22, q - 9, h * .44, 8, c[i % 5], 'rgba(0,0,0,.28)', 3) + (e ? R(x + q * .2, m - h * .4, q * .3, h * .22, 4, c[i % 5], 'rgba(0,0,0,.28)', 3) + R(x + q * .66, m - h * .38, q * .12, h * .18, 2, '#4b5058') : R(x + q * .24, m - h * .1, q * .42, h * .16, 4, '#eaf6ff')) + C(x + q * .27, m + h * .27, h * .1, '#4b5058') + C(x + q * .68, m + h * .27, h * .1, '#4b5058') + (i ? P(`M${x - 6} ${m + h * .1} h9`, 'none', '#4b5058', 5) : ''); }).join(''); }
  // 서 있는 친구: 머리는 그대로이고 몸과 다리가 길다
  const r = w * .27, c = w / 2, b = h - r * 2 - 6; return P(`M${c - w * .13} ${h - b * .5} V${h - 10} M${c + w * .13} ${h - b * .5} V${h - 10}`, 'none', '#5b7fb8', w * .15) + P(`M${c - w * .18} ${h - 6} h${-w * .06} M${c + w * .18} ${h - 6} h${w * .06}`, 'none', '#4a3a2a', 11) + P(`M${c - w * .22} ${r * 2 + b * .12} L${c - w * .4} ${r * 2 + b * .4} M${c + w * .22} ${r * 2 + b * .12} L${c + w * .4} ${r * 2 + b * .4}`, 'none', '#ffd3b0', w * .1) + R(c - w * .24, r * 2 - 2, w * .48, b * .58, w * .12, '#ffb84d', '#d98d1c', 3) + C(c, r + 3, r, '#ffd3b0', '#d99a6c', 3) + P(`M${c - r} ${r} Q${c - r * .8} ${3 - r * .1} ${c} 4 Q${c + r * .8} ${3 - r * .1} ${c + r} ${r} Q${c} ${r * .5} ${c - r} ${r}z`, '#6d4325') + C(c - r * .36, r * 1.15, 4, '#4a3a2a') + C(c + r * .36, r * 1.15, 4, '#4a3a2a') + P(`M${c - r * .3} ${r * 1.5} q${r * .3} ${r * .22} ${r * .6} 0`, 'none', '#c4503d', 3);
};
// 공통 그림이 있어도 이 영역의 것을 쓰는 것: 공통 달걀은 거의 흰색이라 흰 칸과 접시 위에서 세기 어렵다
const OURS = new Set(['egg']);
const CODE = {
  egg: () => P('M60 10 C84 10 101 48 101 72 A41 40 0 0 1 19 72 C19 48 36 10 60 10z', '#f6c892', '#b97a3e', 5) + E(44, 48, 8, 14, 'rgba(255,255,255,.6)'),
  star: () => P('M60 8 L75 44 L113 47 L84 72 L93 110 L60 89 L27 110 L36 72 L7 47 L45 44z', '#ffd34d', '#dba51c'),
  scarf: () => P('M24 26 Q60 50 96 26 L104 44 Q60 74 16 44z', '#5aa7e6', '#3f7fbd') + P('M62 52 L88 44 L96 100 L70 104z', '#5aa7e6', '#3f7fbd') + P('M68 70 l22 -4 M70 86 l23 -4', 'none', '#fff3df', 7) + P('M72 104 l1 9 M80 103 l1 9 M89 101 l2 9', 'none', '#3f7fbd', 4),
  stone: () => E(60, 76, 50, 34, '#8d939c') + E(60, 68, 50, 34, '#b3b9c2', '#8d939c', 3) + E(42, 54, 14, 7, 'rgba(255,255,255,.5)') + P('M70 74 l12 8 M34 80 l8 4', 'none', '#8d939c', 3),
  feather: () => P('M22 104 Q16 40 92 12 Q112 62 40 92z', '#e8f2fb', '#8fb4d6') + P('M14 112 Q44 66 84 24 M44 72 l-14 -8 M56 58 l-14 -10 M54 74 l18 2 M68 58 l18 2', 'none', '#8fb4d6'),
  pencil: () => `<g transform="rotate(-38 60 60) translate(0 38)">${lenArt('pencil', 120, 46)}</g>`, ribbon: () => P('M58 56 Q22 20 14 44 Q12 74 58 60 M62 56 Q98 20 106 44 Q108 74 62 60', '#ff8fb0', '#d1507f') + P('M56 60 L38 106 L52 98 L60 66 L68 98 L82 106 L64 60', '#ff8fb0', '#d1507f') + C(60, 58, 9, '#ffb3c9', '#d1507f'),
  rope: () => P('M22 40 Q14 112 60 104 Q106 112 98 40', 'none', '#e0904a', 7) + R(14, 12, 16, 34, 7, '#ef6f5a', '#c4503d') + R(90, 12, 16, 34, 7, '#ef6f5a', '#c4503d'),
  'st.1': () => P('M16 84 Q60 66 104 84 V108 H16z', '#a5774c', '#7a5230', 3) + E(60, 70, 17, 22, '#d9a05b', '#a86b30') + P('M56 56 q-6 12 0 24', 'none', '#f3cf9b', 4),
  'st.2': () => P('M16 88 Q60 72 104 88 V108 H16z', '#a5774c', '#7a5230', 3) + P('M60 84 V48', 'none', '#4f9a45', 7) + P('M60 52 Q30 54 22 26 Q54 22 60 52z M60 52 Q90 54 98 26 Q66 22 60 52z', '#7fd06f', '#4f9a45', 3),
  'st.3': () => P('M16 94 Q60 80 104 94 V110 H16z', '#a5774c', '#7a5230', 3) + P('M60 90 V22', 'none', '#4f9a45', 7) + P('M60 84 Q32 84 24 62 Q54 58 60 84z M60 74 Q88 74 96 52 Q66 48 60 74z M60 56 Q34 56 28 34 Q56 30 60 56z M60 46 Q84 46 90 24 Q62 20 60 46z M60 28 Q46 18 60 4 Q74 18 60 28z', '#7fd06f', '#4f9a45', 3),
  rocket: () => P('M38 86 L20 108 L42 100z M82 86 L100 108 L78 100z', '#5aa7e6', '#3f7fbd', 3) + P('M60 4 Q92 34 84 96 H36 Q28 34 60 4z', '#fff', '#b9c4d2', 3) + P('M60 4 Q76 18 82 38 H38 Q44 18 60 4z', '#ef6f5a', '#c4503d', 3) + C(60, 56, 12, '#9fd8f5', '#3f7fbd', 4) + P('M46 98 Q60 128 74 98z', '#ffb84d', '#e58a1f', 3),
  flag: () => P('M34 10 V112', 'none', '#9b6735', 8) + P('M38 14 H102 L86 36 L102 58 H38z', '#ef6f5a', '#c4503d'),
  drawer: () => R(12, 8, 96, 104, 8, '#c98f55', '#9b6735') + [0, 1, 2, 3, 4].map((i) => R(20, 14 + i * 19, 80, 16, 3, '#e6b780', '#9b6735', 2) + C(60, 22 + i * 19, 3, '#9b6735')).join(''),
  cover: () => P('M12 104 Q12 26 60 22 Q108 26 108 104z', '#d99a58', '#a86b30') + P('M16 82 Q60 92 104 82 M22 58 Q60 68 98 58 M38 34 Q34 70 34 104 M60 24 V104 M82 34 Q86 70 86 104', 'none', '#b97c3e', 3) + R(6, 98, 108, 14, 7, '#c4853f', '#a86b30', 3) + C(60, 18, 8, '#c4853f', '#a86b30', 3),      // 엎어 놓은 바구니
  'c.toy': () => CODE.block(), 'c.ride': () => CODE['o.wheel'](),
  'c.animal': () => E(60, 80, 30, 25, '#a5774c') + E(26, 54, 11, 15, '#a5774c') + E(48, 32, 12, 16, '#a5774c') + E(74, 32, 12, 16, '#a5774c') + E(95, 54, 11, 15, '#a5774c'),
  'c.fruit': () => C(60, 70, 40, '#ef6f5a', '#c4503d') + P('M60 32 q-2 -12 6 -20', 'none', '#7a5a30', 5) + P('M64 26 q18 -18 32 -2 q-16 14 -32 2z', '#5fb856', '#3b8f3f', 3) + E(44, 56, 8, 11, 'rgba(255,255,255,.4)'),
  treat: () => P('M34 48 a13 13 0 1 0 -14 14 a13 13 0 1 0 14 14 h52 a13 13 0 1 0 14 -14 a13 13 0 1 0 -14 -14z', '#e9b872', '#b67a35') + P('M44 58 h32', 'none', '#f6d6a2', 5),
  block: () => P('M18 40 L60 22 L102 40 L60 58z', '#ffd98a', '#c98a2e') + P('M18 40 L60 58 V104 L18 84z', '#f5b83d', '#c98a2e') + P('M102 40 L60 58 V104 L102 84z', '#e39f2a', '#c98a2e'),
  button: () => C(60, 60, 44, '#a07be0', '#7a55bd') + C(60, 60, 32, '#b697ec') + C(48, 60, 6.5, '#5b3d99') + C(72, 60, 6.5, '#5b3d99'),
  cookie: () => C(60, 60, 45, '#e2a75c', '#b0752f') + [[42, 44], [74, 38], [62, 62], [40, 76], [82, 72]].map(([x, y]) => C(x, y, 6.5, '#6d4325')).join(''),
  bag: () => P('M-8 22 l11 -10 l12 10 l11 -10 l12 10 l11 -10 l11 10 l11 -10 l12 10 l11 -10 l12 10 l11 -10 l11 10 V112 H-8z', '#e8bf85', '#c8995a', 3) + R(-8, 100, 136, 12, 0, '#d3a366'),      // 빵집 봉투. 빵 무늬가 있으면 세는 것과 헷갈린다
  plate: () => C(60, 60, 50, '#fff', '#4e9fd0', 6) + C(60, 60, 33, '#eaf5fc', '#a9d3ee', 3),
  leaf: () => P('M20 98 Q12 34 98 20 Q104 96 38 92z', '#63bf5c', '#3b8f3f') + P('M16 104 Q48 70 80 42 M46 74 v-22 M60 62 h22', 'none', '#3b8f3f'),
  glove: () => P('M40 78 V44 q0 -28 28 -28 q28 0 28 28 v34z', '#ef6f5a', '#c4503d') + P('M42 74 q-24 -4 -24 -24 q2 -14 14 -10 q8 4 12 18z', '#ef6f5a', '#c4503d') + R(36, 78, 64, 24, 8, '#fff3df', '#d9bf95'),
  towel: () => R(16, 20, 88, 82, 10, '#8fd6f8', '#4e9fd0') + P('M18 48 h84 M18 74 h84', 'none', '#fff', 7) + P('M90 24 v74', 'none', '#6bbde6', 4),
  tangerine: () => E(60, 66, 46, 40, '#ff9f38', '#dc7613') + P('M60 30 q-2 -10 6 -14', 'none', '#7a5a30', 5) + P('M64 26 q18 -16 30 0 q-16 12 -30 0z', '#5fb856', '#3b8f3f', 3) + E(42, 54, 9, 6, 'rgba(255,255,255,.5)'),
  'o.wheel': () => C(60, 60, 50, '#4b5058', '#2f3338') + C(60, 60, 31, '#d8dde3', '#9aa3ad') + [0, 60, 120].map((a) => `<path d="M60 32 V88" stroke="#9aa3ad" stroke-width="6" transform="rotate(${a} 60 60)"/>`).join('') + C(60, 60, 9, '#4b5058'),
  't.gimbap': () => P('M60 12 Q66 12 70 19 L108 90 Q112 102 98 102 H22 Q8 102 12 90 L50 19 Q54 12 60 12z', '#fffdf6', '#cfc4b4') + R(42, 66, 36, 36, 3, '#2f4a3a'),
  't.cone': () => P('M60 12 L98 104 H22z', '#ff7fae', '#d1507f') + C(46, 74, 7, '#fff') + C(70, 62, 7, '#ffe066') + C(72, 90, 7, '#7cc9f2') + C(60, 13, 9, '#ffe066', '#dba51c', 3),
  't.roof': () => P('M60 14 L114 82 H6z', '#e0604c', '#b34331') + P('M36 58 h48 M24 72 h72', 'none', '#f08c7b', 5) + R(24, 84, 72, 22, 2, '#fff3df', '#cfb48a'),
  's.window': () => R(14, 14, 92, 92, 5, '#bfe6fb', '#a56f3c', 9) + P('M60 16 V104 M16 60 H104', 'none', '#a56f3c', 7),
  's.cushion': () => P('M18 18 Q60 28 102 18 Q92 60 102 102 Q60 92 18 102 Q28 60 18 18z', '#f7a8c4', '#d06f93') + C(60, 60, 6, '#d06f93'),
  red: () => stone('#ef4a3e', '#b93327'), blue: () => stone('#3f86e0', '#275fab'), yellow: () => stone('#ffd42e', '#d39d0c'), big: () => stone('#b3a894', '#8b806c', 1.08), small: () => stone('#b3a894', '#8b806c', .5),
  jjak: () => `<g transform="translate(6 14) rotate(14 50 60) scale(.72)">${hand(5)}</g><g transform="translate(114 14) scale(-1 1) rotate(14 50 60) scale(.72)">${hand(5)}</g>` + P('M60 8 v14 M42 10 l6 12 M78 10 l-6 12', 'none', '#ffb02e', 5),
  yes: () => dog('laugh') + P('M108 36 v44 M100 46 l8 -11 l8 11 M100 70 l8 11 l8 -11', 'none', '#4fb556', 6), no: () => dog('sit1') + P('M34 112 h52 M44 104 l-11 8 l11 8 M76 104 l11 8 l-11 8', 'none', '#ef6f5a', 6),
};
let REG = {}; const svg = (s) => `<span class="art"><svg viewBox="0 0 120 120" overflow="visible" aria-hidden="true">${s}</svg></span>`;
export function numHtml(name, house) {
  const at = name.indexOf('@'); if (at > 0) return `<span class="nrot" style="rotate:${+name.slice(at + 1)}deg">${numHtml(name.slice(0, at), house)}</span>`;
  const k = name.slice(4), m = /^(dots|hand2?|digit)\.(\d+)$/.exec(k), l = /^len\.(\w+)\.(\d)$/.exec(k), g = REG[name] || {};
  if (m) { const n = +m[2]; return svg(m[1] === 'dots' ? dotCard(n) : m[1] === 'digit' ? digitCard(n) : n > 5 || m[1] === 'hand2' ? two(Math.min(n, 5), Math.max(0, n - 5)) : hand(n)); }
  if (l) return svg(`<g transform="translate(${60 - l[2] * 11.5} 40)">${lenArt(l[1], l[2] * 23, 42)}</g>`);
  if (g.file) return `<img class="art" src="${BASE + g.file}" alt="" draggable="false">`; if (g.use && !OURS.has(k)) return g.use.startsWith('jo:') ? svg(dog(g.use.slice(3))) : house(g.use); if (!CODE[k]) throw new Error('그림이 없다: ' + name); return svg(CODE[k]());
}
export const ready = Promise.all(['registry.json', '../s3/strokes.json'].map((f) => fetch(BASE + f, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : { items: {} })).catch(() => ({ items: {} })))).then(([j, st]) => { STROKE = st.items; REG = j.items; const house = kit.Art.html; kit.Art.html = (name, cls) => (name.startsWith('num.') ? numHtml(name, house) : house(name, cls)); });
export const nameOf = (k) => (REG['num.' + k] || {}).name;
