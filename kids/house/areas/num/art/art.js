// 수와 모양의 그림. 'num.<이름>' 을 registry.json 에서 찾는다: file(진짜 그림) → use(공통 자리표의 같은 사물) → 아래의 코드 그림
//   늘 코드로: 'num.dots.3'(점 카드, 주사위 모양) · 'num.hand.3'(엄지부터 편 손) · 'num.yes' · 'num.no'(끄덕 · 도리도리)
// 틀의 방법도 이 이름을 그릴 수 있게 Art.html 앞에 끼운다(이 화면에서만. 틀의 파일은 그대로)
import { J, kit } from '../../api.js';
const BASE = new URL('./', import.meta.url).href;
const C = (x, y, r, f, s, w = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${w}"` : ''}/>`, P = (d, f, s, w = 4) => `<path d="${d}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : ''}/>`, R = (x, y, w, h, r, f, s, k = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${k}"` : ''}/>`, E = (x, y, a, b, f, s, w = 4) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${w}"` : ''}/>`;
const stone = (f, d, k = 1) => `<g transform="translate(60 64) scale(${k})">${E(0, 8, 52, 38, d)}${E(0, 0, 52, 38, f)}${E(-18, -14, 15, 7, 'rgba(255,255,255,.55)')}</g>`, dog = (n, o = '') => `<image href="${J.img(n)}" x="8" y="8" width="104" height="104"/>${o}`;
const DOT = { 1: [[60, 60]], 2: [[36, 60], [84, 60]], 3: [[60, 34], [34, 82], [86, 82]], 4: [[34, 34], [86, 34], [34, 86], [86, 86]], 5: [[32, 32], [88, 32], [60, 60], [32, 88], [88, 88]] };
const FINGER = [[34, 74, -58, 34], [42, 50, -16, 44], [59, 45, -3, 48], [76, 49, 10, 44], [90, 60, 26, 36]];      // 엄지 · 검지 · 가운데 · 약손 · 새끼: 뿌리 x, y, 기울기, 길이
const hand = (n) => { const S = '#ffd3b0', D = '#d99a6c'; return FINGER.map(([x, y, a, l], i) => `<g transform="translate(${x} ${y}) rotate(${a})">${i < n ? R(-8.5, -l, 17, l + 14, 8.5, S, D, 3.4) : R(-8.5, -9, 17, 22, 8.5, '#f3bb93', D, 3.4)}</g>`).join('') + P('M30 66 q0 -16 18 -16 h28 q20 0 20 20 v14 q0 30 -30 30 h-6 q-30 0 -30 -30z', S, D, 3.4) + FINGER.map(([x, y], i) => (i && i >= n ? E(x - (i - 2.5) * 1.5, y + 13, 8, 6, '#f3bb93', D, 2.6) : '')).join('') + (n < 1 ? '' : P('M46 92 q14 8 28 0', 'none', '#e8ab80', 3)); };
const CODE = {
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
  const k = name.slice(4), m = /^(dots|hand)\.([1-5])$/.exec(k), g = REG[name] || {};
  if (m) return svg(m[1] === 'dots' ? R(3, 3, 114, 114, 16, '#fff', '#e6d3b3', 3) + DOT[m[2]].map(([x, y]) => C(x, y, 15, '#ef6f5a')).join('') : hand(+m[2]));
  if (g.file) return `<img class="art" src="${BASE + g.file}" alt="" draggable="false">`; if (g.use) return g.use.startsWith('jo:') ? svg(dog(g.use.slice(3))) : house(g.use); if (!CODE[k]) throw new Error('그림이 없다: ' + name); return svg(CODE[k]());
}
export const ready = fetch(BASE + 'registry.json', { cache: 'no-cache' }).then((r) => r.json()).then((j) => { REG = j.items; const house = kit.Art.html; kit.Art.html = (name, cls) => (name.startsWith('num.') ? numHtml(name, house) : house(name, cls)); });
export const nameOf = (k) => (REG['num.' + k] || {}).name;
