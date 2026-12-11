// 단계의 퍼즐 그림. puzzle(단계, 종) — 1200×800 그림. 그림 속 단짝은 아이가 고른 종이다.
// 「살아남」: 겉에 k-alive 가 붙으면 물이 흐르고 물고기가 뛰고 단짝이 손을 흔든다(art.css 의 움직임).
// board(단계, 종, { cols, rows, have, order, alive }) — 맞물리는 조각 금. 아직 없는 자리는 연보라 바탕에 조각 금만 보인다(물음표 없음).
import { INK, svg, shadow, shine } from './defs.js';
import { buddy } from './buddy.js';
import { thing, letterGlyph, cart, boat, kite, bigBalloon } from './things.js';
import { basket, basketFront } from './ui.js';

const put = (inner, x, y, w, h, vb, cls = '') => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}" overflow="visible"${cls ? ` class="${cls}"` : ''}>${inner}</svg>`;
const tree = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 2, 50, 9, 0.1)}<path d="M-9 2C-7 -18 -9 -36 -7 -52H7C9 -36 7 -18 9 2Z" fill="url(#k-brown)"/><circle cx="-30" cy="-66" r="36" fill="url(#k-leaf)"/><circle cx="28" cy="-70" r="34" fill="url(#k-leaf)"/><circle cx="0" cy="-102" r="42" fill="url(#k-leaf)"/><circle cx="0" cy="-84" r="68" fill="url(#k-shade)" opacity=".45"/>${shine(-18, -118, 15, 8, -30, 0.4)}</g>`;
const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="20" cy="36" r="26" fill="#fff"/><circle cx="56" cy="22" r="34" fill="#fff"/><circle cx="94" cy="38" r="24" fill="#fff"/><rect x="10" y="34" width="100" height="26" rx="13" fill="#fff"/></g>`;
const bird = (x, y) => `<g class="pz-bird" transform="translate(${x} ${y})"><path d="M0 0C10 -12 22 -12 30 0C38 -12 50 -12 60 0C50 -6 40 -4 30 4C20 -4 10 -6 0 0Z" fill="url(#k-grape)"/></g>`;

function math1(k) {
  const fishJump = `<g class="pz-jump">${put(thing('fish'), 300, 470, 120, 120, '0 0 120 120')}</g>`;
  return `<rect width="1200" height="800" fill="url(#k-sky)"/><circle cx="160" cy="120" r="120" fill="#FFF3B8" opacity=".5"/><circle cx="160" cy="120" r="56" fill="url(#k-gold)"/>
  <g class="k-cloud">${cloud(520, 60, 1)}</g>${cloud(900, 120, 0.7)}
  <path d="M0 290C220 220 460 250 700 280C920 306 1060 250 1200 262V480H0Z" fill="url(#k-hill)"/>
  ${tree(1080, 360, 1.1)}${tree(110, 350, 0.95)}
  <path d="M0 330C300 300 600 320 900 312C1040 308 1120 316 1200 312V480H0Z" fill="url(#k-grass)"/>
  <path d="M0 420C300 400 600 430 900 410C1040 402 1120 414 1200 408V800H0Z" fill="url(#k-water)"/>
  <g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><path class="k-flow" d="M80 520q30-12 60 0t60 0"/><path class="k-flow f2" d="M520 560q30-12 60 0t60 0"/><path class="k-flow" d="M940 520q30-12 60 0t60 0"/><path class="k-flow f2" d="M200 650q30-12 60 0t60 0"/></g>
  <path d="M560 800C580 700 700 640 860 636C1020 632 1150 680 1200 700V800Z" fill="url(#k-sand)"/><path d="M560 800C580 700 700 640 860 636C1020 632 1150 680 1200 700V710C1150 690 1020 646 860 650C700 654 594 712 576 800Z" fill="#fff" opacity=".4"/>
  ${put(thing('shell'), 640, 690, 90, 90, '0 0 120 120')}${put(thing('shell'), 1080, 690, 80, 80, '0 0 120 120')}${put(thing('acorn'), 1000, 330, 80, 80, '0 0 120 120')}${put(thing('acorn'), 1050, 350, 70, 70, '0 0 120 120')}
  ${put(thing('duck'), 120, 560, 130, 130, '0 0 120 120', 'pz-bob')}${fishJump}
  ${put(basket(k), 830, 470, 260, 260, '0 0 640 640')}
  <g>${put(thing('fish'), 885, 520, 90, 90, '0 0 120 120')}${put(thing('shell'), 950, 528, 76, 76, '0 0 120 120')}${put(thing('acorn'), 920, 506, 70, 70, '0 0 120 120')}</g>
  ${put(basketFront(k), 830, 470, 260, 260, '0 0 640 640')}
  <g class="pz-buddy">${put(buddy(k, 'grown', { face: 'joy' }), 640, 430, 220, 242, '0 0 200 220', 'bd bd-' + k)}</g>`;
}
function korean1(k) {
  const L = ['ㅏ', 'ㅓ', 'ㅗ', 'ㅜ', 'ㅡ', 'ㅣ'];
  const planks = L.map((ch, i) => { const x = 170 + i * 150; return `<g><rect x="${x}" y="482" width="134" height="70" rx="14" fill="url(#k-plank${i % 2 ? '2' : ''})"/><rect x="${x}" y="482" width="134" height="70" rx="14" fill="url(#k-shade)"/><path d="M${x + 12} 492H${x + 120}" stroke="#FFF1D6" stroke-width="4" stroke-linecap="round" opacity=".7"/>${put(letterGlyph(ch, ['coral', 'mint', 'grape'][i % 3], 15), x + 30, 466, 74, 98, '0 0 90 120')}</g>`; }).join('');
  return `<rect width="1200" height="800" fill="url(#k-sky)"/><circle cx="150" cy="110" r="110" fill="#FFF3B8" opacity=".5"/><circle cx="150" cy="110" r="52" fill="url(#k-gold)"/>
  <g class="k-cloud">${cloud(560, 70, 0.9)}</g>${cloud(920, 40, 0.7)}${bird(780, 150)}${bird(860, 190)}
  <path d="M0 300C200 230 420 256 640 290C860 322 1020 250 1200 270V520H0Z" fill="url(#k-hill)"/>
  <path d="M0 380C0 360 120 340 170 360V800H0Z" fill="url(#k-grass)"/><path d="M1200 380C1200 360 1080 340 1050 360V800H1200Z" fill="url(#k-grass)"/>
  <path d="M150 800C170 600 160 470 170 420H1050C1060 470 1050 600 1070 800Z" fill="url(#k-sea)"/>
  <g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"><path class="k-flow" d="M300 650q30-12 60 0t60 0"/><path class="k-flow f2" d="M640 700q30-12 60 0t60 0"/><path class="k-flow" d="M820 620q30-12 60 0t60 0"/></g>
  ${tree(70, 420, 0.9)}${tree(1130, 430, 0.95)}
  <rect x="150" y="552" width="920" height="22" rx="11" fill="#B9773F" opacity=".7"/>${[200, 450, 760, 1020].map((x) => `<rect x="${x}" y="560" width="26" height="160" rx="10" fill="url(#k-rail)"/>`).join('')}
  ${planks}
  <rect x="150" y="410" width="920" height="16" rx="8" fill="url(#k-rail)"/>${[160, 470, 780, 1050].map((x) => `<rect x="${x}" y="410" width="18" height="80" rx="8" fill="url(#k-rail)"/>`).join('')}
  <g class="pz-walk">${put(buddy(k, 'grown', { face: 'joy' }), 500, 290, 200, 220, '0 0 200 220', 'bd bd-' + k)}</g>`;
}
function english1(k) {      // 놀이 마을 언덕길: 수레가 달리고 풍선이 뜨고 연이 날고 냇물에 배. 단짝은 풍선 바구니에(가운데 칸)
  const house = (x, y, wall, roof) => `<g transform="translate(${x} ${y})">${shadow(0, 4, 64, 8, 0.1)}<rect x="-50" y="-80" width="100" height="84" rx="10" fill="url(#k-${wall})"/><rect x="-50" y="-80" width="100" height="84" rx="10" fill="url(#k-shade)"/><path d="M-64 -74L0 -128L64 -74Z" fill="url(#k-${roof})"/><rect x="-13" y="-38" width="26" height="42" rx="11" fill="#B07A4F"/><rect x="-40" y="-62" width="20" height="18" rx="5" fill="#E6F6FF"/><rect x="20" y="-62" width="20" height="18" rx="5" fill="#E6F6FF"/></g>`;
  return `<rect width="1200" height="800" fill="url(#k-sky)"/><circle cx="1060" cy="110" r="110" fill="#FFF3B8" opacity=".5"/><circle cx="1060" cy="110" r="52" fill="url(#k-gold)"/>
  <g class="k-cloud">${cloud(120, 60, 0.9)}</g>${cloud(760, 40, 0.7)}${bird(860, 200)}${bird(930, 230)}
  <path d="M0 330C200 270 420 290 640 312C860 336 1020 280 1200 290V800H0Z" fill="url(#k-hill)"/>
  ${house(110, 350, 'pink', 'coral')}${house(300, 336, 'skyball', 'grape')}${house(900, 330, 'gold', 'red')}${house(1090, 352, 'mint', 'coral')}
  <path d="M0 400C300 370 600 390 900 384C1040 380 1120 388 1200 386V800H0Z" fill="url(#k-grass)"/>
  <path d="M0 800C120 680 300 600 560 580C860 556 1080 560 1200 500V590C1080 640 860 650 600 680C360 706 220 750 170 800Z" fill="url(#k-sand)"/>
  <path d="M60 770C220 660 380 620 580 616C860 610 1060 600 1200 546" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="36 30" stroke-linecap="round" opacity=".6"/>
  <path d="M0 470C80 460 160 470 230 480V560C150 550 70 548 0 552Z" fill="url(#k-water)"/><path class="k-flow" d="M40 510q24-10 48 0t48 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
  ${put(boat(), 10, 420, 200, 133, '0 0 240 160', 'pz-bob')}
  ${put(cart(), 700, 520, 300, 200, '0 0 240 160', 'pz-drive')}
  <g class="pz-kite">${put(kite(), 1000, 150, 140, 192, '0 0 160 220')}</g><path d="M1070 338C1060 420 1040 480 1000 560" fill="none" stroke="#A69DC2" stroke-width="2"/>
  <g class="pz-float">${put(bigBalloon(), 410, 6, 220, 302, '0 0 160 220')}${put(buddy(k, 'grown', { face: 'joy' }), 450, 136, 140, 154, '0 0 200 220', 'bd bd-' + k)}<path d="${'M470 254H570L562 296C560 304 554 308 546 308H494C486 308 480 304 478 296Z'}" fill="url(#k-wood)"/><path d="M470 254H570L562 296C560 304 554 308 546 308H494C486 308 480 304 478 296Z" fill="url(#k-shade)"/></g>
  ${tree(620, 410, 0.85)}${tree(1140, 470, 0.8)}`;
}
const PICS = { 'math-1': math1, 'korean-1': korean1, 'english-1': english1 };
export const HERO = { 'math-1': [3, 1], 'korean-1': [2, 0], 'english-1': [2, 1] };
export const puzzle = (stageId, k = 'tori') => (PICS[stageId] || math1)(k);

// ── 맞물리는 조각
function edge(x1, y1, x2, y2, sign, q) {
  if (!sign) return `L${x2} ${y2}`;
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = uy * sign, ny = -ux * sign, m = L / 2;
  const P = (t, k) => `${(x1 + ux * t + nx * k).toFixed(1)} ${(y1 + uy * t + ny * k).toFixed(1)}`;
  return `L${P(m - q * 0.55, 0)}C${P(m - q * 0.4, q * 0.45)} ${P(m - q * 1.05, q * 0.55)} ${P(m - q * 0.95, q * 1.15)}C${P(m - q * 0.85, q * 1.85)} ${P(m + q * 0.85, q * 1.85)} ${P(m + q * 0.95, q * 1.15)}C${P(m + q * 1.05, q * 0.55)} ${P(m + q * 0.4, q * 0.45)} ${P(m + q * 0.55, 0)}L${x2} ${y2}`;
}
export function pieces(cols, rows, W = 1200, H = 800) {
  const w = W / cols, h = H / rows, q = Math.min(w, h) * 0.17;
  const Hs = (r, c) => ((r * 7 + c * 3) % 2 ? 1 : -1), Vs = (r, c) => ((r * 5 + c * 11 + 1) % 2 ? 1 : -1);
  const out = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = c * w, y = r * h;
    const top = r > 0 ? -Hs(r - 1, c) : 0, right = c < cols - 1 ? Vs(r, c) : 0, bottom = r < rows - 1 ? Hs(r, c) : 0, left = c > 0 ? -Vs(r, c - 1) : 0;
    const d = `M${x} ${y}${edge(x, y, x + w, y, top, q)}${edge(x + w, y, x + w, y + h, right, q)}${edge(x + w, y + h, x, y + h, bottom, q)}${edge(x, y + h, x, y, left, q)}Z`;
    out.push({ i: r * cols + c, c, r, d });
  }
  return out;
}
export function board(stageId, k = 'tori', { cols = 5, rows = 2, have = 0, order = null, alive = false } = {}) {
  const P = pieces(cols, rows), ord = order || P.map((p) => p.i), got = new Set(ord.slice(0, have));
  const full = got.size >= P.length;
  const covers = P.filter((p) => !got.has(p.i)).map((p) => `<path d="${p.d}" fill="#E7E3FA"/><path d="${p.d}" fill="url(#k-shade)" opacity=".35"/>`).join('');
  const seams = P.map((p) => `<path d="${p.d}" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round" opacity="${got.has(p.i) ? 0.55 : 0.95}"/>`).join('');
  return `<g class="pz${alive || full ? ' k-alive' : ''}"><clipPath id="kpz-${stageId}"><rect width="1200" height="800" rx="36"/></clipPath><g clip-path="url(#kpz-${stageId})">${puzzle(stageId, k)}${covers}<g class="pz-seams">${seams}</g></g></g>`;
}
export const boardSvg = (stageId, k, o = {}) => svg(board(stageId, k, o), 1200, 800, { cls: 'pzsvg' });
