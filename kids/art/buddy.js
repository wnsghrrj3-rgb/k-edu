// 단짝 셋 — buddy(종, 자람, { face, wear, crack, all })
//   종 tori(물방울꼴 · 뾰족한 큰 귀 · 말린 꼬리) · mong(찐빵꼴 · 늘어진 귀 · 구름 뭉치 · 솜 꼬리) · ssak(길쭉한 콩꼴 · 작은 둥근 귀 · 새싹 두 잎)
//   자람 egg · baby · grown      표정 base · joy · curious · surprise · cheer
//   wear { head: 'hat', neck: 'scarf', back: 'bag' } (자란 모습만)
//   all: true 면 표정 다섯을 모두 넣고 겉 class(f-joy …)로 바꾼다 — 화면에서 살아 움직이는 단짝용
// 세 종 모두 눈 · 볼 · 입의 크기와 사이가 같다(한 식구). 몸의 윤곽만 다르다. 그림 칸 200×220, 바닥 y=210.
import { INK, KIND, shadow, shine } from './defs.js';

const mirror = (s) => s + `<g transform="translate(200 0) scale(-1 1)">${s}</g>`;

// 종마다 다른 것: 몸 · 귀 · 꼬리 · 머리 위 · 발 · 배 · 팔 · 얼굴의 높이 · 꾸밈 자리
const SHAPE = {
  tori: {
    body: 'M100 46C114 54 131 80 147 106C165 134 178 162 169 185C160 205 132 210 100 210C68 210 40 205 31 185C22 162 35 134 53 106C69 80 86 54 100 46Z',
    face: 0, shine: [70, 98, 16, 9],
    ears: (c) => mirror(`<g class="b-ear"><path d="M60 102C48 74 36 48 34 22C56 28 80 42 94 62Z" fill="${c.d}"/><path d="M64 90C59 76 54 62 52 50C62 55 72 62 80 70Z" fill="${c.l}"/><path d="M60 102C48 74 36 48 34 22C56 28 80 42 94 62Z" fill="url(#k-shade)" opacity=".5"/></g>`),
    tail: (c) => `<g class="q-tail"><path d="M144 198C198 204 212 122 174 100C150 86 130 112 150 126C166 137 168 164 144 176Z" fill="${c.d}"/><path d="M164 106C190 110 200 140 194 162C186 150 176 132 158 124C148 118 152 106 164 106Z" fill="${c.l}"/><path d="M160 188C188 180 196 140 180 120" fill="none" stroke="${c.l}" stroke-width="8" stroke-linecap="round" opacity=".55"/></g>`,
    top: () => '',
    feet: [[76, 207, 21], [124, 207, 21]], belly: [100, 177, 38, 26],
    arms: { l: [38, 162, 18], r: [162, 162, -18], up: [168, 118, 28] },
    hat: [100, 80, 0.86], neck: [161, 64], strap: [[44, 140], [146, 180]], pouch: [152, 182],
  },
  mong: {
    body: 'M100 90C147 88 183 111 187 150C191 187 158 208 100 208C42 208 9 187 13 150C17 111 53 88 100 90Z',
    face: 12, shine: [62, 116, 18, 9],
    ears: (c) => mirror(`<g class="q-ear"><ellipse cx="29" cy="150" rx="17" ry="46" transform="rotate(13 29 150)" fill="${c.d}"/><ellipse cx="31" cy="156" rx="8" ry="30" transform="rotate(13 31 156)" fill="${c.l}" opacity=".7"/><ellipse cx="29" cy="150" rx="17" ry="46" transform="rotate(13 29 150)" fill="url(#k-shade)" opacity=".6"/></g>`),
    earsFront: true,
    tail: () => `<circle cx="184" cy="186" r="15" fill="url(#k-white)"/><circle cx="180" cy="181" r="5" fill="#fff" opacity=".8"/>`,
    top: () => `<g><circle cx="80" cy="92" r="15" fill="url(#k-white)"/><circle cx="121" cy="91" r="14" fill="url(#k-white)"/><circle cx="100" cy="80" r="19" fill="url(#k-white)"/><circle cx="109" cy="96" r="11" fill="url(#k-white)"/><circle cx="92" cy="73" r="5" fill="#fff"/></g>`,
    feet: [[70, 206, 22], [130, 206, 22]], belly: [100, 182, 50, 21],
    arms: { l: [54, 186, 62], r: [146, 186, -62], up: [168, 136, 30] },
    hat: [100, 82, 0.96], neck: [174, 86], strap: [[24, 144], [158, 186]], pouch: [162, 186],
  },
  ssak: {
    body: 'M100 34C140 34 155 66 154 106C153 140 161 166 152 188C143 206 122 210 100 210C78 210 57 206 48 188C39 166 47 140 46 106C45 66 60 34 100 34Z',
    face: -4, shine: [74, 68, 15, 8],
    ears: (c) => mirror(`<g class="b-ear"><circle cx="56" cy="60" r="15" fill="${c.d}"/><circle cx="58" cy="62" r="7.5" fill="${c.l}"/></g>`),
    tail: () => '',
    top: (c) => `<g class="q-sprout"><path d="M100 40V16" stroke="${c.d}" stroke-width="6" stroke-linecap="round"/><path d="M100 20C84 -2 60 4 56 18C74 32 92 30 100 20Z" fill="url(#k-leaf)"/><path d="M100 20C116 0 140 4 144 16C128 32 108 30 100 20Z" fill="#B6E89A"/><path d="M100 20C116 0 140 4 144 16C128 32 108 30 100 20Z" fill="url(#k-shade)" opacity=".4"/><path d="M66 14C74 10 84 12 90 18" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/></g>`,
    topAfterHat: true,
    feet: [[79, 207, 18], [121, 207, 18]], belly: [100, 172, 34, 30],
    arms: { l: [44, 152, 14], r: [156, 152, -14], up: [164, 104, 26] },
    hat: [100, 52, 0.84], neck: [158, 56], strap: [[48, 130], [146, 172]], pouch: [150, 176],
  },
};

// ── 얼굴(크기와 사이는 세 종이 같다)
function eyes(dy, { big = false, look = [0, 0], star = false } = {}) {
  const rx = big ? 12.5 : 11, ry = big ? 16.5 : 14;
  return [72, 128].map((x) => `<g class="b-eye"><ellipse cx="${x}" cy="${124 + dy}" rx="${rx}" ry="${ry}" fill="${INK}"/>${star
    ? `<path transform="translate(${x - 3 + look[0]} ${119 + dy + look[1]}) scale(.62)" d="M0-9L2.6-2.6L9 0L2.6 2.6L0 9L-2.6 2.6L-9 0L-2.6-2.6Z" fill="#fff"/>`
    : `<circle cx="${x - 3 + look[0]}" cy="${119 + dy + look[1]}" r="${big ? 5.2 : 4.6}" fill="#fff"/>`}<circle cx="${x + 4 + look[0] * 0.5}" cy="${129 + dy + look[1] * 0.5}" r="2" fill="#fff"/></g>`).join('');
}
const cheeks = (dy, k) => { const x = k === 'ssak' ? [57, 143] : [54, 146], r = k === 'ssak' ? 11 : 13; return x.map((cx) => `<ellipse cx="${cx}" cy="${144 + dy}" rx="${r}" ry="${r * 0.68}" fill="#FF8FA3" opacity=".55"/>`).join(''); };
const FACES = {
  base: (dy) => eyes(dy) + `<path d="M91 ${141 + dy}Q100 ${151 + dy} 109 ${141 + dy}" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`,
  joy: (dy) => `<path d="M60 ${127 + dy}Q72 ${111 + dy} 84 ${127 + dy}M116 ${127 + dy}Q128 ${111 + dy} 140 ${127 + dy}" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>`
    + `<path d="M87 ${139 + dy}Q100 ${163 + dy} 113 ${139 + dy}Z" fill="#E8574B" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M93 ${149 + dy}Q100 ${157 + dy} 107 ${149 + dy}Q100 ${146 + dy} 93 ${149 + dy}Z" fill="#FF9AA6"/>`,
  curious: (dy) => eyes(dy, { look: [3, -3] }) + `<path d="M116 ${103 + dy}Q128 ${96 + dy} 140 ${102 + dy}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`
    + `<ellipse cx="106" cy="${146 + dy}" rx="5.5" ry="6.5" fill="${INK}"/><ellipse cx="106" cy="${148 + dy}" rx="3" ry="3" fill="#E8574B"/>`,
  surprise: (dy) => eyes(dy, { big: true }) + `<path d="M60 ${101 + dy}Q72 ${94 + dy} 84 ${101 + dy}M116 ${101 + dy}Q128 ${94 + dy} 140 ${101 + dy}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`
    + `<ellipse cx="100" cy="${148 + dy}" rx="8.5" ry="10.5" fill="${INK}"/><ellipse cx="100" cy="${152 + dy}" rx="5" ry="4.5" fill="#E8574B"/>`,
  cheer: (dy) => eyes(dy, { star: true }) + `<path d="M62 ${104 + dy}L82 ${109 + dy}M138 ${104 + dy}L118 ${109 + dy}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`
    + `<path d="M84 ${138 + dy}Q100 ${166 + dy} 116 ${138 + dy}Z" fill="#E8574B" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M92 ${150 + dy}Q100 ${159 + dy} 108 ${150 + dy}Q100 ${147 + dy} 92 ${150 + dy}Z" fill="#FF9AA6"/>`,
};
export const FACE_NAMES = ['base', 'joy', 'curious', 'surprise', 'cheer'];
function face(k, dy, f, all) {
  const list = all ? FACE_NAMES : [FACE_NAMES.includes(f) ? f : 'base'];
  return cheeks(dy, k) + list.map((n) => `<g class="fc fc-${n}">${FACES[n](dy)}</g>`).join('');
}

// ── 꾸밈(그림은 하나, 자리만 종마다 다르다)
export function hat(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-36 2C-37 -30 -20 -46 0 -46C20 -46 37 -30 36 2Z" fill="url(#k-coral)"/><path d="M-36 2C-37 -30 -20 -46 0 -46C20 -46 37 -30 36 2Z" fill="url(#k-shade)"/>`
    + `<path d="M-14 -40V-4M0 -44V-4M14 -40V-4" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".22"/>`
    + `<rect x="-39" y="-10" width="78" height="16" rx="8" fill="url(#k-sunbar)"/><path d="M-32 -6H24" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/>`
    + `<circle cx="0" cy="-50" r="11" fill="url(#k-gold)"/><circle cx="-4" cy="-54" r="3.5" fill="#fff" opacity=".8"/>${shine(-18, -28, 8, 4, -40, 0.5)}</g>`;
}
export function scarf(y, hw) {
  const a = 100 - hw, b = 100 + hw;
  return `<g><path d="M${a} ${y - 9}Q100 ${y + 5} ${b} ${y - 9}L${b + 1} ${y + 8}Q100 ${y + 23} ${a - 1} ${y + 8}Z" fill="url(#k-mint)"/>`
    + `<path d="M${b - 30} ${y + 4}L${b - 10} ${y + 2}L${b - 6} ${y + 38}Q${b - 14} ${y + 44} ${b - 24} ${y + 40}Z" fill="url(#k-mint)"/><path d="M${b - 30} ${y + 4}L${b - 10} ${y + 2}L${b - 6} ${y + 38}Q${b - 14} ${y + 44} ${b - 24} ${y + 40}Z" fill="url(#k-shade)"/>`
    + `<path d="M${b - 27} ${y + 16}L${b - 9} ${y + 15}M${b - 25} ${y + 27}L${b - 8} ${y + 26}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>`
    + `<path d="M${a + 8} ${y - 3}Q100 ${y + 9} ${b - 8} ${y - 3}" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".5"/></g>`;
}
export function bag([x1, y1], [x2, y2], [px, py]) {
  return `<g><path d="M${x1} ${y1}L${x2} ${y2}" stroke="#E79A2E" stroke-width="9" stroke-linecap="round"/><path d="M${x1} ${y1 - 2}L${x2} ${y2 - 2}" stroke="#FFE58F" stroke-width="3" stroke-linecap="round" opacity=".8"/>`
    + `<rect x="${px - 21}" y="${py - 17}" width="42" height="36" rx="12" fill="url(#k-gold)"/><rect x="${px - 21}" y="${py - 17}" width="42" height="36" rx="12" fill="url(#k-shade)"/>`
    + `<path d="M${px - 21} ${py - 6}Q${px} ${py + 6} ${px + 21} ${py - 6}V${py - 9}Q${px + 21} ${py - 17} ${px + 9} ${py - 17}H${px - 9}Q${px - 21} ${py - 17} ${px - 21} ${py - 9}Z" fill="#F2A52E"/>`
    + `<circle cx="${px}" cy="${py + 1}" r="4.5" fill="url(#k-coral)"/>${shine(px - 11, py - 11, 6, 3, -20, 0.6)}</g>`;
}

// ── 알
function egg(k, { crack = false } = {}) {
  const c = KIND[k], E = 'M100 30C148 30 170 108 170 142C170 188 140 208 100 208C60 208 30 188 30 142C30 108 52 30 100 30Z';
  const spots = {
    tori: `<circle cx="58" cy="122" r="17" fill="${c.m}"/><circle cx="140" cy="96" r="13" fill="${c.m}"/><circle cx="120" cy="168" r="22" fill="${c.m}"/><circle cx="54" cy="184" r="13" fill="${c.l}"/><circle cx="96" cy="62" r="10" fill="${c.l}"/><circle cx="160" cy="160" r="11" fill="${c.l}"/>`,
    mong: `<g fill="${c.m}"><circle cx="54" cy="118" r="12"/><circle cx="68" cy="110" r="14"/><circle cx="80" cy="120" r="10"/><circle cx="128" cy="170" r="13"/><circle cx="144" cy="162" r="15"/><circle cx="156" cy="174" r="10"/></g><g fill="${c.l}"><circle cx="126" cy="86" r="9"/><circle cx="138" cy="80" r="10"/><circle cx="62" cy="182" r="9"/><circle cx="74" cy="178" r="10"/></g>`,
    ssak: `<g fill="${c.m}"><ellipse cx="64" cy="118" rx="9" ry="20" transform="rotate(-30 64 118)"/><ellipse cx="134" cy="150" rx="10" ry="22" transform="rotate(35 134 150)"/><ellipse cx="90" cy="178" rx="8" ry="17" transform="rotate(70 90 178)"/></g><g fill="${c.l}"><ellipse cx="128" cy="92" rx="7" ry="15" transform="rotate(25 128 92)"/><ellipse cx="54" cy="170" rx="6" ry="13" transform="rotate(-50 54 170)"/></g>`,
  }[k];
  const tip = k === 'ssak' ? `<path d="M100 34V20" stroke="${c.d}" stroke-width="5" stroke-linecap="round"/><path d="M100 22C90 8 76 12 74 20C84 28 94 28 100 22Z" fill="url(#k-leaf)"/><path d="M100 22C110 9 124 12 126 19C118 28 106 28 100 22Z" fill="#B6E89A"/>` : '';
  const crk = crack ? `<path d="M64 104L80 116L72 128L92 138L86 150" fill="none" stroke="#D8BE8E" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M64 104L80 116L72 128L92 138L86 150" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".7" transform="translate(-1.5 -1.5)"/>` : '';
  return `${shadow(100, 210, 56, 8)}<g class="b-all"><g class="b-egg">${tip}<clipPath id="kec-${k}"><path d="${E}"/></clipPath><path d="${E}" fill="url(#k-egg)"/><g clip-path="url(#kec-${k})">${spots}<path d="${E}" fill="url(#k-shade)"/></g>${crk}${shine(72, 84, 12, 22, 24, 0.75)}</g></g>`;
}

// ── 단짝 한 마리
export function buddy(k = 'tori', stage = 'grown', o = {}) {
  if (!SHAPE[k]) k = 'tori';
  if (stage === 'egg') return egg(k, o);
  const c = KIND[k], S = SHAPE[k], baby = stage === 'baby', dy = S.face, f = o.face || 'base', w = baby ? {} : (o.wear || {});
  const feet = S.feet.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="9" fill="${c.d}"/><ellipse cx="${x - 4}" cy="${y - 3}" rx="${r * 0.45}" ry="3" fill="#fff" opacity=".25"/>`).join('');
  const arm = ([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="18" transform="rotate(${r} ${x} ${y})" fill="${c.d}"/><ellipse cx="${x - 2}" cy="${y - 7}" rx="4" ry="6" transform="rotate(${r} ${x} ${y})" fill="#fff" opacity=".25"/>`;
  const arms = baby ? '' : o.all ? `<g class="arm-l">${arm(S.arms.l)}</g><g class="arm-r">${arm(S.arms.r)}</g><g class="arm-up">${arm(S.arms.up)}</g>`
    : arm(S.arms.l) + arm(f === 'cheer' ? S.arms.up : S.arms.r);
  const top = S.top(c), wearHat = w.head ? hat(...S.hat) : '';
  const body = `<path d="${S.body}" fill="url(#${c.g})"/><path d="${S.body}" fill="url(#k-shade)"/><ellipse cx="${S.belly[0]}" cy="${S.belly[1]}" rx="${S.belly[2]}" ry="${S.belly[3]}" fill="${c.belly}"/><ellipse cx="${S.belly[0]}" cy="${S.belly[1] + S.belly[3] * 0.45}" rx="${S.belly[2] * 0.8}" ry="${S.belly[3] * 0.4}" fill="${INK}" opacity=".05"/>`;
  const faceG = `<g class="b-face"${baby ? ` transform="translate(100 ${128 + dy}) scale(1.1) translate(-100 ${-128 - dy})"` : ''}>${face(k, dy, f, o.all)}</g>`;
  const core = (baby ? '' : S.tail(c)) + (S.earsFront ? '' : S.ears(c)) + feet + body + (S.topAfterHat ? '' : top) + (S.earsFront ? S.ears(c) : '')
    + arms + faceG + shine(...S.shine, -28, 0.42)
    + (w.back ? bag(...S.strap, S.pouch) : '') + (w.neck ? scarf(...S.neck) : '') + wearHat + (S.topAfterHat ? top : '');
  const shell = baby ? `<path d="M30 168L48 150L66 170L84 150L102 170L120 150L138 170L156 150L171 166C172 198 142 213 100 213C58 213 29 198 30 168Z" fill="url(#k-egg)"/><path d="M30 168L48 150L66 170L84 150L102 170L120 150L138 170L156 150L171 166C172 198 142 213 100 213C58 213 29 198 30 168Z" fill="url(#k-shade)"/><circle cx="64" cy="192" r="9" fill="${c.m}"/><circle cx="130" cy="196" r="7" fill="${c.l}"/>${shine(52, 178, 10, 4, -14, 0.7)}` : '';
  return `${shadow(100, 210, baby ? 54 : 66, 8)}<g class="b-all"><g class="b-breathe">${baby ? `<g transform="translate(100 206) scale(.8) translate(-100 -206)">${core}</g>` : core}</g>${shell}</g>`;
}

// 온전한 SVG(화면에 바로 끼운다). cls 에 bd · 종 · 자람 · 표정이 붙는다
export function buddySvg(k, stage = 'grown', o = {}) {
  const f = o.face || 'base';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 220" overflow="visible" class="bd bd-${k} bd-${stage} f-${f}${o.cls ? ' ' + o.cls : ''}" aria-hidden="true">${buddy(k, stage, o)}</svg>`;
}
// 살아 있는 단짝의 표정 · 뛰기 · 갸웃
export function setFace(svgEl, f) { if (!svgEl) return; for (const n of FACE_NAMES) svgEl.classList.toggle('f-' + n, n === f); }
export function hop(svgEl) { if (!svgEl) return; svgEl.classList.remove('hop'); void svgEl.getBoundingClientRect(); svgEl.classList.add('hop'); clearTimeout(svgEl._hopT); svgEl._hopT = setTimeout(() => svgEl.classList.remove('hop'), 760); }
export function tilt(svgEl) { if (!svgEl) return; svgEl.classList.remove('tilt'); void svgEl.getBoundingClientRect(); svgEl.classList.add('tilt'); clearTimeout(svgEl._tiltT); svgEl._tiltT = setTimeout(() => svgEl.classList.remove('tilt'), 1100); }
export function nod(svgEl) { if (!svgEl) return; svgEl.classList.remove('nod'); void svgEl.getBoundingClientRect(); svgEl.classList.add('nod'); clearTimeout(svgEl._nodT); svgEl._nodT = setTimeout(() => svgEl.classList.remove('nod'), 900); }
