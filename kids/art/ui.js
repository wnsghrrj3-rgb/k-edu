// 겉 그림: 손 · 바구니(앞 · 뒤) · 별 · 퍼즐 조각 · 꽃(다섯 모양 + 나비 꽃 + 무지개 꽃) · 섬 셋 · 단추 그림 · 꾸밈 셋 · 기기 돌리기
// 단추 그림은 모두 「흰 둥근 판 + 통통한 그림」이다(가는 선 아이콘이 아니다). 빛은 왼쪽 위.
import { INK, KIND, svg, url, shadow, shine } from './defs.js';
import { hat, scarf, bag } from './buddy.js';

// ── 손: 흰 장갑, 단짝 색 소매. 손가락 끝이 그림의 (0.23, 0.16) 자리 — 진행기의 handTip
export function hand(kind = 'tori') {
  const c = KIND[kind] || KIND.tori;
  const fist = 'M-34 74C-34 60 -24 52 -12 52H26C40 52 48 62 48 76V106C48 122 36 132 20 132H-12C-26 132 -36 122 -36 108Z';
  const g = `<g transform="translate(46 32) scale(.7) rotate(-24)">`
    + `<path d="M-36 146H50L54 210H-40Z" fill="${c.m}"/><path d="M-36 146H50L54 210H-40Z" fill="url(#k-shade)"/><path d="M-26 154H-12L-14 206H-30Z" fill="#fff" opacity=".28"/>`
    + `<rect x="-40" y="124" width="92" height="28" rx="14" fill="url(#k-white)"/><rect x="-40" y="124" width="92" height="28" rx="14" fill="url(#k-shade)"/>`
    + `<path d="${fist}" fill="url(#k-white)"/>`
    + `<rect x="12" y="54" width="40" height="24" rx="12" fill="url(#k-white)"/><rect x="14" y="78" width="40" height="24" rx="12" fill="url(#k-white)"/><rect x="12" y="102" width="38" height="24" rx="12" fill="url(#k-white)"/>`
    + `<path d="M18 78H48M18 102H48" stroke="#D6CFEA" stroke-width="3" stroke-linecap="round"/>`
    + `<path d="${fist}" fill="url(#k-shade)"/>`
    + `<rect x="-14" y="-2" width="28" height="84" rx="14" fill="url(#k-white)"/><rect x="-14" y="-2" width="28" height="84" rx="14" fill="url(#k-shadeside)"/>`
    + `<ellipse cx="-4" cy="98" rx="24" ry="12" transform="rotate(-18 -4 98)" fill="url(#k-white)"/><path d="M-26 104C-14 98 2 94 16 92" stroke="#D6CFEA" stroke-width="3" fill="none" stroke-linecap="round"/>`
    + `<ellipse cx="-5" cy="16" rx="4.5" ry="13" fill="#fff"/><ellipse cx="-18" cy="70" rx="8" ry="5" fill="#fff" opacity=".85"/></g>`;
  return `<g opacity=".16" transform="translate(5 9)"><g transform="translate(46 32) scale(.7) rotate(-24)"><rect x="-14" y="-2" width="28" height="84" rx="14" fill="${INK}"/><path d="${fist}" fill="${INK}"/><rect x="12" y="54" width="42" height="72" rx="12" fill="${INK}"/></g></g>` + g;
}
export const HAND_TIP = [0.23, 0.16];

// ── 바구니(640×640, 몸통 y 225~475). 단짝 색 띠로 엮었다. back = 통째, front = 앞벽만(담긴 것의 아랫부분을 가린다)
function weave(c, front) {
  const body = 'M98 244C102 334 124 420 150 470C204 488 436 488 490 470C516 420 538 334 542 244C470 282 170 282 98 244Z';
  let bands = ''; for (let i = 0; i < 7; i++) { const y = 286 + i * 28, inset = 6 + i * 6.4; bands += `<path d="M${102 + inset} ${y}Q320 ${y + 22} ${538 - inset} ${y}" fill="none" stroke="${i % 2 ? c.l : c.m}" stroke-width="22" stroke-linecap="round"/><path d="M${112 + inset} ${y - 6}Q320 ${y + 14} ${528 - inset} ${y - 6}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/>`; }
  let ribs = ''; for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9, xt = 102 + t * 436, xb = 152 + t * 336; ribs += `<path d="M${xt} ${280 + Math.abs(t - 0.5) * -40 + 18}L${xb} ${472}" stroke="${c.d}" stroke-width="9" stroke-linecap="round" opacity=".8"/>`; }
  const rimFront = `<path d="M96 240C96 262 200 284 320 284C440 284 544 262 544 240C544 254 440 302 320 302C200 302 96 254 96 240Z" fill="${c.d}"/><path d="M96 240C96 262 200 284 320 284C440 284 544 262 544 240" fill="none" stroke="${c.l}" stroke-width="10" stroke-linecap="round"/>`;
  const clip = `<clipPath id="kbk-${front ? 'f' : 'b'}"><path d="${body}"/></clipPath>`;
  const wall = `${clip}<path d="${body}" fill="url(#${c.g})"/><g clip-path="url(#kbk-${front ? 'f' : 'b'})">${bands}${ribs}<path d="${body}" fill="url(#k-shade)"/><path d="${body}" fill="url(#k-shadeside)" opacity=".7"/></g>${rimFront}${shine(180, 330, 30, 12, -12, 0.35)}`;
  if (front) return wall;
  return `${shadow(320, 478, 238, 20, 0.16)}<ellipse cx="320" cy="240" rx="224" ry="40" fill="${c.d}"/><ellipse cx="320" cy="242" rx="204" ry="30" fill="${c.d}"/><ellipse cx="320" cy="246" rx="204" ry="28" fill="${INK}" opacity=".38"/><path d="M118 238C150 220 490 220 522 238" fill="none" stroke="${c.l}" stroke-width="9" stroke-linecap="round" opacity=".9"/>` + wall;
}
export const basket = (kind = 'tori') => weave(KIND[kind] || KIND.tori, false);
export const basketFront = (kind = 'tori') => weave(KIND[kind] || KIND.tori, true);

// ── 별(받는 별) · 퍼즐 조각 · 새싹 자리
export const STAR_D = 'M60 10C64 10 66 12 68 16L78 37L101 40C110 41 112 50 106 56L89 72L93 95C94 103 87 108 80 104L60 93L40 104C33 108 26 103 27 95L31 72L14 56C8 50 10 41 19 40L42 37L52 16C54 12 56 10 60 10Z';
export const star = () => `${shadow(60, 112, 30, 4)}<path d="${STAR_D}" fill="url(#k-gold)"/><path d="${STAR_D}" fill="url(#k-shade)"/><path d="M60 26L66 40" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>${shine(44, 36, 6, 12, 30, 0.6)}`;
export const PIECE_D = 'M14 30H40C38 22 40 12 52 12C64 12 66 22 64 30H90V56C98 54 108 56 108 68C108 80 98 82 90 80V106H64C66 98 64 88 52 88C40 88 38 98 40 106H14Z';
export const piece = (fill = 'url(#k-grape)') => `${shadow(56, 112, 36, 4)}<path d="${PIECE_D}" fill="${fill}"/><path d="${PIECE_D}" fill="url(#k-shade)"/>${shine(34, 44, 9, 5, -30, 0.55)}`;
export const sprout = () => `${shadow(60, 108, 30, 5)}<ellipse cx="60" cy="100" rx="28" ry="9" fill="url(#k-brown)"/><path d="M60 98V66" stroke="#5DAE5E" stroke-width="7" stroke-linecap="round"/><path d="M60 72C44 50 22 56 18 68C34 82 52 82 60 72Z" fill="url(#k-leaf)"/><path d="M60 64C74 42 98 46 102 58C88 74 70 74 60 64Z" fill="#B6E89A"/><ellipse cx="60" cy="100" rx="28" ry="9" fill="url(#k-shade)"/><path d="M60 72C44 50 22 56 18 68C34 82 52 82 60 72Z" fill="url(#k-shade)"/>${shine(32, 62, 7, 3, -20, 0.6)}`;

// ── 꽃: 다섯 모양 · 과목 색. special = 'butterfly' | 'rainbow'. 120×120(바닥 y 110)
const FILL = { coral: 'url(#k-coral)', sun: 'url(#k-gold)', grape: 'url(#k-grape)', pink: 'url(#k-pink)', mint: 'url(#k-mint)' };
export function flower(shape = 0, col = 'coral', special = null) {
  const F = FILL[col] || FILL.coral, stem = `<path d="M60 110V62" stroke="#52B56B" stroke-width="7" stroke-linecap="round"/><path d="M60 94C44 80 30 86 28 94C40 104 52 102 60 94Z" fill="url(#k-leaf)"/><path d="M60 86C74 74 88 78 92 86C80 96 68 94 60 86Z" fill="#9EDB8C"/>`;
  let head;
  if (special === 'rainbow') {
    const cols = ['url(#k-pink)', 'url(#k-coral)', 'url(#k-gold)', 'url(#k-mint)', 'url(#k-skyball)', 'url(#k-grape)'];
    head = cols.map((f, i) => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; return `<ellipse cx="${60 + Math.cos(a) * 21}" cy="${46 + Math.sin(a) * 21}" rx="15" ry="20" transform="rotate(${(a * 180) / Math.PI + 90} ${60 + Math.cos(a) * 21} ${46 + Math.sin(a) * 21})" fill="${f}"/>`; }).join('') + `<circle cx="60" cy="46" r="14" fill="url(#k-gold)"/><circle cx="56" cy="42" r="4" fill="#fff" opacity=".8"/>`;
  } else if (shape === 1) {        // 튤립
    head = `<path d="M38 34C36 56 44 72 60 72C76 72 84 56 82 34L72 44L60 28L48 44Z" fill="${F}"/><path d="M38 34C36 56 44 72 60 72C76 72 84 56 82 34L72 44L60 28L48 44Z" fill="url(#k-shade)"/>${shine(46, 50, 4, 10, 10, 0.5)}`;
  } else if (shape === 2) {        // 데이지
    head = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 360; return `<ellipse cx="60" cy="26" rx="7" ry="17" transform="rotate(${a} 60 46)" fill="${F}"/>`; }).join('') + `<circle cx="60" cy="46" r="12" fill="url(#k-gold)"/><circle cx="56" cy="42" r="3.5" fill="#fff" opacity=".8"/>`;
  } else if (shape === 3) {        // 초롱꽃
    head = `<path d="M60 26C44 26 38 40 38 54C38 62 34 68 30 72H90C86 68 82 62 82 54C82 40 76 26 60 26Z" fill="${F}"/><path d="M30 72C36 66 44 74 50 68C56 74 64 74 70 68C76 74 84 66 90 72C84 78 36 78 30 72Z" fill="${F}"/><path d="M60 26C44 26 38 40 38 54C38 62 34 68 30 72H90C86 68 82 62 82 54C82 40 76 26 60 26Z" fill="url(#k-shade)"/><circle cx="60" cy="78" r="5" fill="url(#k-gold)"/>${shine(48, 40, 5, 10, 14, 0.5)}`;
  } else if (shape === 4) {        // 별꽃
    head = `<path d="M60 18L69 36L89 38L74 52L78 72L60 62L42 72L46 52L31 38L51 36Z" fill="${F}" stroke="${F}" stroke-width="8" stroke-linejoin="round"/><path d="M60 18L69 36L89 38L74 52L78 72L60 62L42 72L46 52L31 38L51 36Z" fill="url(#k-shade)"/><circle cx="60" cy="47" r="9" fill="url(#k-gold)"/>`;
  } else {                         // 둥근 꽃
    head = `<g fill="${F}"><circle cx="60" cy="24" r="15"/><circle cx="81" cy="40" r="15"/><circle cx="73" cy="64" r="15"/><circle cx="47" cy="64" r="15"/><circle cx="39" cy="40" r="15"/></g><circle cx="60" cy="46" r="14" fill="url(#k-gold)"/><circle cx="56" cy="42" r="4" fill="#fff" opacity=".8"/>`;
  }
  const fly = special === 'butterfly' ? `<g class="k-fly" transform="translate(64 6) scale(.4)"><path d="M58 58C40 18 6 22 10 52C12 66 36 70 58 62Z" fill="url(#k-pink)"/><path d="M58 66C34 66 18 82 28 96C40 108 56 88 58 70Z" fill="url(#k-gold)"/><path d="M62 58C80 18 114 22 110 52C108 66 84 70 62 62Z" fill="url(#k-pink)"/><path d="M62 66C86 66 102 82 92 96C80 108 64 88 62 70Z" fill="url(#k-gold)"/><rect x="54" y="44" width="12" height="50" rx="6" fill="url(#k-brown)"/><circle cx="60" cy="42" r="9" fill="url(#k-brown)"/></g>` : '';
  return `${shadow(60, 110, 26, 4)}${stem}${head}<circle cx="60" cy="46" r="34" fill="url(#k-shade)" opacity=".55"/>${shine(46, 30, 6, 3, -30, 0.5)}${fly}`;
}

// ── 섬 셋(360×300). 과목을 알리는 큰 바위: 한글 「가」 · 수 「3」 · 영어 「A」 — 그림으로 그린 글자(글꼴이 아니다)
const GLYPH = {
  korean: ['M-34 -30H-6C-6 -6 -14 14 -32 30', 'M14 -38V38M14 0H34'],
  math: ['M-22 -30C-6 -42 24 -38 22 -16C20 -4 8 -2 -2 -1C12 0 26 6 24 20C22 40 -10 42 -24 30'],
  english: ['M-28 36L0 -36L28 36', 'M-15 12H15'],
};
const ISLE = { korean: { col: 'coral', grad: 'url(#k-coral)', d: '#E8584A', l: '#FFC9C0' }, math: { col: 'sun', grad: 'url(#k-gold)', d: '#E39A22', l: '#FFF0B0' }, english: { col: 'grape', grad: 'url(#k-grape)', d: '#6650D2', l: '#DCD4FF' } };
export function glyph(subject, w = 15) {
  const g = GLYPH[subject], t = ISLE[subject];
  return g.map((d) => `<path d="${d}" transform="translate(0 3)" fill="none" stroke="${t.d}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/><path d="${d}" fill="none" stroke="${t.grad}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" transform="translate(-2 -2.5)" fill="none" stroke="${t.l}" stroke-width="${w * 0.24}" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`).join('');
}
export function island(subject = 'math') {
  const t = ISLE[subject];
  const plants = { korean: `${palm(84, 196, 0.8)}`, math: `${round(282, 200, 0.75)}`, english: `${palm(286, 198, 0.75)}` }[subject];
  return `<ellipse cx="180" cy="236" rx="168" ry="46" fill="#9BE2F6" opacity=".7"/><path d="M30 236q14-9 28 0t28 0M276 248q14-9 28 0t28 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/>`
    + `<path d="M28 218C24 180 90 160 180 160C270 160 336 180 332 218C328 252 260 268 180 268C100 268 32 252 28 218Z" fill="url(#k-sand)"/><path d="M28 218C24 180 90 160 180 160C270 160 336 180 332 218C328 252 260 268 180 268C100 268 32 252 28 218Z" fill="url(#k-shade)"/>`
    + `<path d="M50 206C48 176 104 160 180 160C256 160 312 176 310 206C306 230 250 242 180 242C110 242 54 230 50 206Z" fill="url(#k-grass)"/><path d="M50 206C48 176 104 160 180 160C256 160 312 176 310 206C306 230 250 242 180 242C110 242 54 230 50 206Z" fill="url(#k-shade)" opacity=".6"/>`
    + plants
    + `<g>${shadow(180, 214, 82, 12, 0.16)}<path d="M104 206C94 150 110 70 180 64C250 70 266 150 256 206C232 222 128 222 104 206Z" fill="url(#k-stone)"/><path d="M104 206C94 150 110 70 180 64C250 70 266 150 256 206C232 222 128 222 104 206Z" fill="url(#k-shade)"/>${shine(140, 96, 16, 8, -40, 0.55)}`
    + `<g transform="translate(180 142) scale(1.05)">${glyph(subject, 17)}</g></g>`
    + `${bloomIsle(70, 222, t.grad)}${bloomIsle(292, 226, 'url(#k-pink)')}`;
}
const palm = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 2, 30, 5, 0.1)}<path d="M-4 0C-2 -40 4 -80 12 -110L22 -108C14 -78 8 -40 8 0Z" fill="url(#k-brown)"/><path d="M16 -110C-10 -132 -46 -124 -56 -100C-30 -112 -6 -108 16 -110Z" fill="url(#k-leaf)"/><path d="M16 -110C40 -136 74 -128 84 -104C58 -114 36 -110 16 -110Z" fill="url(#k-leaf)"/><path d="M16 -110C4 -144 -24 -150 -36 -140C-12 -134 4 -124 16 -110Z" fill="#9EDB8C"/><path d="M16 -110C34 -146 62 -150 72 -138C50 -134 30 -124 16 -110Z" fill="#9EDB8C"/></g>`;
const round = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 2, 34, 6, 0.1)}<path d="M-6 0V-40H6V0Z" fill="url(#k-brown)"/><circle cx="0" cy="-66" r="36" fill="url(#k-leaf)"/><circle cx="-22" cy="-50" r="22" fill="#7DCB6E"/><circle cx="0" cy="-66" r="36" fill="url(#k-shade)" opacity=".5"/>${shine(-12, -84, 10, 6, -30, 0.45)}</g>`;
const bloomIsle = (x, y, f) => `<g transform="translate(${x} ${y})"><path d="M0 0V-14" stroke="#5DAE5E" stroke-width="3" stroke-linecap="round"/><g fill="${f}"><circle cx="-5" cy="-17" r="5"/><circle cx="5" cy="-17" r="5"/><circle cx="0" cy="-23" r="5"/><circle cx="0" cy="-12" r="5"/></g><circle cx="0" cy="-17" r="3.2" fill="#FFE27A"/></g>`;

// ── 단추 그림(100×100, 흰 둥근 판 위에 통통한 그림)
const disc = (inner, fill = 'url(#k-white)') => `<circle cx="50" cy="56" r="42" fill="${INK}" opacity=".12"/><circle cx="50" cy="50" r="42" fill="${fill}"/><circle cx="50" cy="50" r="42" fill="url(#k-shade)" opacity=".7"/>${inner}${shine(34, 30, 12, 6, -35, 0.55)}`;
export const BUTTON = {
  back: () => disc(`<path d="M30 50L52 30C55 27 60 29 60 33V42H68C72 42 74 45 74 49V51C74 55 72 58 68 58H60V67C60 71 55 73 52 70Z" fill="url(#k-coral)"/><path d="M30 50L52 30C55 27 60 29 60 33V42H68C72 42 74 45 74 49V51C74 55 72 58 68 58H60V67C60 71 55 73 52 70Z" fill="url(#k-shade)"/>`),
  replay: () => disc(`<path d="M28 42H38L54 28C57 26 60 28 60 31V69C60 72 57 74 54 72L38 58H28C25 58 24 56 24 53V47C24 44 25 42 28 42Z" fill="#fff"/><path d="M66 38C72 44 72 56 66 62" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M74 30C84 40 84 60 74 70" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>`, 'url(#k-grape)'),
  home: () => disc(`<path d="M28 52L50 30L72 52V72C72 75 70 77 67 77H33C30 77 28 75 28 72Z" fill="url(#k-cream)"/><path d="M22 52L50 24L78 52C80 54 78 58 75 58C73 58 72 57 71 56L50 35L29 56C28 57 27 58 25 58C22 58 20 54 22 52Z" fill="url(#k-coral)"/><rect x="43" y="56" width="14" height="21" rx="7" fill="url(#k-gold)"/><path d="M28 52L50 30L72 52V72C72 75 70 77 67 77H33C30 77 28 75 28 72Z" fill="url(#k-shade)"/>`),
  again: () => disc(`<path d="M50 24C66 24 78 36 78 52C78 68 66 80 50 80C38 80 28 73 24 62L35 58C38 65 43 69 50 69C59 69 67 61 67 52C67 43 59 35 50 35C46 35 42 37 39 39L46 46H24V24L31 31C36 27 43 24 50 24Z" fill="url(#k-mint)"/><path d="M50 24C66 24 78 36 78 52C78 68 66 80 50 80C38 80 28 73 24 62L35 58C38 65 43 69 50 69C59 69 67 61 67 52C67 43 59 35 50 35C46 35 42 37 39 39L46 46H24V24L31 31C36 27 43 24 50 24Z" fill="url(#k-shade)"/>`),
  ok: () => disc(`<path d="M28 52L43 66L74 34" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`, 'url(#k-mint)'),
  pencil: () => disc(`<g transform="rotate(45 50 50)"><rect x="40" y="20" width="20" height="46" rx="5" fill="url(#k-gold)"/><rect x="40" y="20" width="20" height="10" rx="5" fill="url(#k-pink)"/><path d="M40 66H60L50 84Z" fill="url(#k-wood)"/><path d="M46 77H54L50 84Z" fill="${INK}" opacity=".7"/><rect x="44" y="30" width="4" height="34" rx="2" fill="#fff" opacity=".5"/></g>`),
  lock: () => disc(`<path d="M36 44V36C36 28 42 22 50 22C58 22 64 28 64 36V44" fill="none" stroke="#A69DC2" stroke-width="8" stroke-linecap="round"/><rect x="30" y="42" width="40" height="34" rx="10" fill="url(#k-grape)"/><rect x="30" y="42" width="40" height="34" rx="10" fill="url(#k-shade)"/><circle cx="50" cy="57" r="5" fill="#fff" opacity=".9"/><rect x="48" y="58" width="4" height="9" rx="2" fill="#fff" opacity=".9"/>`),
  next: () => disc(`<path d="M70 50L48 30C45 27 40 29 40 33V42H32C28 42 26 45 26 49V51C26 55 28 58 32 58H40V67C40 71 45 73 48 70Z" fill="url(#k-coral)"/><path d="M70 50L48 30C45 27 40 29 40 33V42H32C28 42 26 45 26 49V51C26 55 28 58 32 58H40V67C40 71 45 73 48 70Z" fill="url(#k-shade)"/>`),
  speak: () => disc(`<path d="M30 42H38L52 30C55 28 58 30 58 33V67C58 70 55 72 52 70L38 58H30C27 58 26 56 26 53V47C26 44 27 42 30 42Z" fill="url(#k-grape)"/><path d="M64 40C69 45 69 55 64 60" fill="none" stroke="#8E7CF0" stroke-width="6" stroke-linecap="round"/>`),
};
export const button = (name) => (BUTTON[name] || BUTTON.ok)();

// 도감 책 · 기기를 옆으로 돌리기
export const book = () => `${shadow(60, 110, 40, 5)}<path d="M16 28C16 20 22 16 30 16H96C100 16 104 20 104 24V96C104 100 100 104 96 104H30C22 104 16 98 16 92Z" fill="url(#k-coral)"/><path d="M16 28C16 20 22 16 30 16H96C100 16 104 20 104 24V96C104 100 100 104 96 104H30C22 104 16 98 16 92Z" fill="url(#k-shade)"/><path d="M24 92C24 88 27 86 31 86H104V104H31C27 104 24 100 24 96Z" fill="url(#k-cream)"/><path d="M30 92H98M30 98H98" stroke="#E9DDC4" stroke-width="2"/><rect x="26" y="16" width="10" height="70" fill="#E8584A" opacity=".5"/><path transform="translate(66 50) scale(.42) translate(-60 -60)" d="${STAR_D}" fill="url(#k-gold)"/>${shine(44, 30, 14, 5, -16, 0.5)}`;
export const rotate = () => `<g transform="translate(60 60)">${shadow(0, 50, 40, 5)}<g transform="rotate(-90)"><rect x="-26" y="-40" width="52" height="80" rx="10" fill="url(#k-grape)"/><rect x="-26" y="-40" width="52" height="80" rx="10" fill="url(#k-shade)"/><rect x="-20" y="-32" width="40" height="62" rx="5" fill="url(#k-skyball)"/><ellipse cx="-10" cy="-20" rx="5" ry="10" fill="#fff" opacity=".6"/><circle cx="0" cy="35" r="2.5" fill="#fff"/></g><path d="M-44 -30C-30 -50 0 -54 20 -44" fill="none" stroke="url(#k-coral)" stroke-width="9" stroke-linecap="round"/><path d="M14 -56L30 -42L10 -32Z" fill="#FF7E6E"/></g>`;
// 꾸밈 셋(따로 그린 한 칸 120×120) — 꾸밈 고르기의 풍선 안에 뜬다
export const WEAR = {
  hat: () => `${shadow(60, 108, 34, 5)}${hat(60, 96, 1.2)}`,
  scarf: () => `${shadow(60, 108, 34, 5)}<path d="M22 44C22 30 40 24 60 24C80 24 98 30 98 44C98 60 80 66 60 66C40 66 22 60 22 44ZM36 44C36 50 46 54 60 54C74 54 84 50 84 44C84 38 74 34 60 34C46 34 36 38 36 44Z" fill="url(#k-mint)" fill-rule="evenodd"/><path d="M22 44C22 30 40 24 60 24C80 24 98 30 98 44C98 60 80 66 60 66C40 66 22 60 22 44Z" fill="url(#k-shade)"/>`
    + `<path d="M62 60L80 58L86 100Q76 108 66 102Z" fill="url(#k-mint)"/><path d="M62 60L80 58L86 100Q76 108 66 102Z" fill="url(#k-shade)"/><path d="M50 60L64 62L56 98Q46 102 40 96Z" fill="#5CCBB0"/><path d="M66 74L82 73M68 88L84 87" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/><path d="M32 38C40 30 56 28 70 29" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".55"/>${shine(70, 70, 4, 8, 10, 0.6)}`,
  bag: () => `${shadow(60, 108, 34, 5)}<path d="M42 40C42 22 78 22 78 40" fill="none" stroke="#E79A2E" stroke-width="8" stroke-linecap="round"/><rect x="24" y="36" width="72" height="68" rx="20" fill="url(#k-gold)"/><rect x="24" y="36" width="72" height="68" rx="20" fill="url(#k-shade)"/>`
    + `<path d="M24 58Q60 74 96 58V54Q96 36 76 36H44Q24 36 24 54Z" fill="#F2A52E"/><rect x="38" y="72" width="44" height="24" rx="10" fill="#FFD46A"/><circle cx="60" cy="64" r="6" fill="url(#k-coral)"/>${shine(40, 48, 9, 4, -20, 0.6)}`,
};

// 꾸밈의 자리와 고를 차례(40번 11절: 자리마다 일곱까지 늘린다 — 지금은 자리마다 하나)
export const WEAR_SLOT = { hat: 'head', scarf: 'neck', bag: 'back' };
export const WEAR_ORDER = { head: ['hat'], neck: ['scarf'], back: ['bag'] };
export const wearOffer = (owned = []) => ['head', 'neck', 'back'].map((s) => WEAR_ORDER[s].find((it) => !owned.includes(it))).filter(Boolean);
// 꾸밈 풍선(120×170): 맑은 풍선 속에 꾸밈 하나가 떠 있다
const WB = ['url(#k-skyball)', 'url(#k-pink)', 'url(#k-mint)'];
export function wearBalloon(item, i = 0) {
  const f = WB[i % WB.length];
  return `${shadow(60, 166, 16, 2.5, 0.12)}<path d="M60 120C58 136 66 150 60 166" fill="none" stroke="#A69DC2" stroke-width="2.5"/><path d="M54 114L66 114L62 106H58Z" fill="${f}"/>`
    + `<ellipse cx="60" cy="60" rx="52" ry="56" fill="${f}" opacity=".55"/><ellipse cx="60" cy="60" rx="52" ry="56" fill="url(#k-shade)" opacity=".35"/>`
    + `<g transform="translate(18 16) scale(0.7)">${(WEAR[item] || WEAR.hat)()}</g><ellipse cx="60" cy="60" rx="52" ry="56" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>${shine(36, 30, 10, 18, 24, 0.7)}`;
}
// 다리 널빤지(120×60, K10 모음 다리): 건너면 밝아지고 그 글자가 새겨진다
export function plank(lit = false) {
  return `${shadow(60, 56, 54, 4, 0.14)}<rect x="6" y="10" width="108" height="42" rx="10" fill="url(#k-plank)"/><rect x="6" y="10" width="108" height="42" rx="10" fill="url(#k-shade)"/>`
    + `<path d="M14 24H70M40 40H104" stroke="#C98A4E" stroke-width="2.5" stroke-linecap="round" opacity=".55"/><circle cx="16" cy="31" r="3" fill="#8E5B33"/><circle cx="104" cy="31" r="3" fill="#8E5B33"/>`
    + (lit ? `<rect x="6" y="10" width="108" height="42" rx="10" fill="#FFE9A8" opacity=".55"/><rect x="6" y="10" width="108" height="42" rx="10" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/>` : '') + shine(34, 18, 18, 3, -4, 0.55);
}
// 그림 주소(진행기에 준다)
const cache = {};
export const uiUrl = (key, inner, w, h) => cache[key] || (cache[key] = url(svg(inner, w, h, { defs: true })));
export const handUrl = (kind) => uiUrl('hand-' + kind, hand(kind), 200, 200);
export const basketUrl = (kind) => uiUrl('basket-' + kind, basket(kind), 640, 640);
export const basketFrontUrl = (kind) => uiUrl('basketf-' + kind, basketFront(kind), 640, 640);
