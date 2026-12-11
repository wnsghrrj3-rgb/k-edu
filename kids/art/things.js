// 낱말 · 재료 그림. thing(이름) — 120×120 한 칸에 물건 하나(바닥 그림자 y≈110, 빛은 왼쪽 위)
// 글자 카드: letterCard(글자, 빛깔) — 90×120. 획 끝이 둥근 굵은 획(따라 쓸 모양 그대로)
import { INK, svg, url, shadow, shine } from './defs.js';

const sh = shadow(60, 110, 34, 5.5);
const eye = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r + 2.6}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.4}" r="${r * 0.36}" fill="#fff"/>`;

export const THINGS = {
  fish: sh + `<path d="M84 60L111 37C107 53 107 67 111 83Z" fill="#3FB89C"/><path d="M90 52L106 42C104 52 104 58 106 64Z" fill="#9BEAD6" opacity=".7"/>`
    + `<path d="M13 60C29 29 72 27 93 60C72 93 29 91 13 60Z" fill="url(#k-mint)"/><path d="M13 60C29 29 72 27 93 60C72 93 29 91 13 60Z" fill="url(#k-shade)"/>`
    + `<path d="M50 33C57 20 70 20 77 34Z" fill="#3FB89C"/><path d="M48 84C54 94 64 94 68 86Z" fill="#3FB89C"/>`
    + `<path d="M58 44C66 54 66 66 58 76M71 46C77 54 77 66 71 74" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>`
    + eye(34, 54, 5) + `<path d="M21 68Q27 72 33 68" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><ellipse cx="42" cy="66" rx="6" ry="3.6" fill="#FF8FA3" opacity=".5"/>` + shine(46, 41, 14, 5, -18, 0.45),
  duck: shadow(60, 108, 40, 6, 0.1) + `<ellipse cx="60" cy="104" rx="46" ry="7" fill="#BFE6FF" opacity=".8"/><path d="M22 104Q30 100 38 104M82 104Q90 100 98 104" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".8"/>`
    + `<path d="M16 66C14 58 18 52 24 56C30 60 36 66 44 66C64 62 96 60 104 78C108 92 92 104 62 104C34 104 18 92 16 66Z" fill="url(#k-duck)"/><path d="M16 66C14 58 18 52 24 56C30 60 36 66 44 66C64 62 96 60 104 78C108 92 92 104 62 104C34 104 18 92 16 66Z" fill="url(#k-shade)"/>`
    + `<path d="M44 76C58 70 76 72 84 80C78 92 58 94 46 88C40 84 40 78 44 76Z" fill="#F5BC3A"/><path d="M50 78C60 75 72 76 78 81" fill="none" stroke="#FFF3B8" stroke-width="3.5" stroke-linecap="round" opacity=".8"/>`
    + `<circle cx="80" cy="44" r="22" fill="url(#k-duck)"/><circle cx="80" cy="44" r="22" fill="url(#k-shade)"/>`
    + `<path d="M98 46C108 42 116 46 114 52C110 58 102 58 96 54Z" fill="url(#k-coral)"/><path d="M98 52C104 54 110 54 113 52" fill="none" stroke="#D9584B" stroke-width="2" stroke-linecap="round"/>`
    + eye(86, 40, 4.2) + `<ellipse cx="76" cy="52" rx="5" ry="3" fill="#FF8FA3" opacity=".6"/><path d="M76 22C78 16 84 14 86 18" fill="none" stroke="#F5BC3A" stroke-width="4" stroke-linecap="round"/>` + shine(70, 32, 8, 4, -30, 0.6) + shine(36, 70, 10, 4, -12, 0.45),
  shell: sh + `<path d="M48 98L44 108H76L72 98Z" fill="#F4AFA2"/><path d="M48 98L44 108H76L72 98Z" fill="url(#k-shade)"/>`
    + `<path d="M60 102C44 102 22 92 14 70C8 52 14 36 26 30C30 22 40 18 46 22C52 16 68 16 74 22C80 18 90 22 94 30C106 36 112 52 106 70C98 92 76 102 60 102Z" fill="url(#k-shell)"/>`
    + `<g fill="none" stroke-linecap="round"><path d="M60 100V24M60 100L38 26M60 100L82 26M60 100L20 40M60 100L100 40M60 100L14 60M60 100L106 60" stroke="#EE9A8C" stroke-width="3.5" opacity=".75"/><path d="M58 98L57 28M56 98L35 30M62 98L80 30" stroke="#fff" stroke-width="2.4" opacity=".7"/></g>`
    + `<path d="M60 102C44 102 22 92 14 70C8 52 14 36 26 30C30 22 40 18 46 22C52 16 68 16 74 22C80 18 90 22 94 30C106 36 112 52 106 70C98 92 76 102 60 102Z" fill="url(#k-shade)"/>` + shine(40, 42, 10, 5, -40, 0.65),
  acorn: sh + `<path d="M33 64C31 84 42 100 56 106C58 107 62 107 64 106C78 100 89 84 87 64Z" fill="url(#k-wood)"/><path d="M33 64C31 84 42 100 56 106C58 107 62 107 64 106C78 100 89 84 87 64Z" fill="url(#k-shade)"/>`
    + `<path d="M60 106L60 111" stroke="#B07A4F" stroke-width="4" stroke-linecap="round"/>` + shine(46, 80, 6, 12, 14, 0.55)
    + `<path d="M26 64C26 44 42 34 60 34C78 34 94 44 94 64C94 70 90 72 84 72H36C30 72 26 70 26 64Z" fill="url(#k-brown)"/><path d="M26 64C26 44 42 34 60 34C78 34 94 44 94 64C94 70 90 72 84 72H36C30 72 26 70 26 64Z" fill="url(#k-shade)"/>`
    + `<g fill="#86542F" opacity=".45">${[[40, 50], [52, 46], [64, 45], [76, 48], [34, 60], [46, 58], [58, 57], [70, 57], [82, 59], [40, 67], [52, 66], [64, 66], [76, 66], [87, 66]].map(([x, y]) => `<path d="M${x - 5} ${y}Q${x} ${y + 5} ${x + 5} ${y}" stroke="#86542F" stroke-width="2.4" fill="none" stroke-linecap="round"/>`).join('')}</g>`
    + `<path d="M60 34C60 26 62 20 68 16" fill="none" stroke="#86542F" stroke-width="6" stroke-linecap="round"/>` + shine(44, 46, 9, 4, -24, 0.4),
  pinecone: sh + `<path d="M60 22C60 16 62 12 66 10" fill="none" stroke="#86542F" stroke-width="5" stroke-linecap="round"/>`
    + `<path d="M60 108C40 100 28 78 30 56C32 36 46 22 60 22C74 22 88 36 90 56C92 78 80 100 60 108Z" fill="url(#k-brown)"/>`
    + (() => { let s = ''; const rows = [[32, 2, 10], [44, 3, 13], [57, 4, 13], [70, 4, 12], [82, 3, 11], [93, 2, 9]]; rows.forEach(([y, n, r], ri) => { const w = n * r * 1.6; for (let i = 0; i < n; i++) { const x = 60 - w / 2 + r * 0.8 + i * r * 1.6 + (ri % 2 ? 2 : -2); s += `<path d="M${x - r} ${y - 2}Q${x} ${y + r * 1.1} ${x + r} ${y - 2}Q${x} ${y + r * 0.35} ${x - r} ${y - 2}Z" fill="#C8915E"/><path d="M${x - r * 0.6} ${y + r * 0.2}Q${x} ${y + r * 0.85} ${x + r * 0.6} ${y + r * 0.2}" fill="none" stroke="#F2CFA0" stroke-width="2" stroke-linecap="round" opacity=".8"/>`; } }); return s; })()
    + `<path d="M60 108C40 100 28 78 30 56C32 36 46 22 60 22C74 22 88 36 90 56C92 78 80 100 60 108Z" fill="url(#k-shade)"/>` + shine(44, 46, 6, 12, 18, 0.35),
  apple: sh + `<path d="M60 40C40 24 14 38 16 68C18 96 40 110 60 102C80 110 102 96 104 68C106 38 80 24 60 40Z" fill="url(#k-red)"/><path d="M60 40C40 24 14 38 16 68C18 96 40 110 60 102C80 110 102 96 104 68C106 38 80 24 60 40Z" fill="url(#k-shade)"/><path d="M60 40C60 30 63 22 70 16" fill="none" stroke="#8A5A3C" stroke-width="6" stroke-linecap="round"/><path d="M66 28C78 14 94 18 98 26C88 38 74 36 66 28Z" fill="url(#k-leaf)"/><ellipse cx="38" cy="58" rx="8" ry="15" transform="rotate(22 38 58)" fill="#fff" opacity=".5"/>`,
  banana: sh + `<path d="M18 42C24 86 66 108 104 86C108 82 106 74 100 74C72 84 46 70 36 38C32 28 16 32 18 42Z" fill="url(#k-sunbar)"/><path d="M18 42C24 86 66 108 104 86C108 82 106 74 100 74C72 84 46 70 36 38C32 28 16 32 18 42Z" fill="url(#k-shade)"/><path d="M26 44C34 74 60 92 92 84" fill="none" stroke="#FFF3B0" stroke-width="6" stroke-linecap="round" opacity=".8"/>` + shine(30, 50, 4, 9, -30, 0.7) + `<path d="M18 42C16 34 24 28 32 32L36 38Z" fill="#8A5A3C"/><circle cx="103" cy="80" r="5" fill="#8A5A3C"/>`,
  butterfly: sh + `<path d="M58 58C40 18 6 22 10 52C12 66 36 70 58 62Z" fill="url(#k-grape)"/><path d="M58 66C34 66 18 82 28 96C40 108 56 88 58 70Z" fill="url(#k-pink)"/><circle cx="30" cy="46" r="7" fill="#fff" opacity=".8"/><circle cx="38" cy="86" r="5" fill="#fff" opacity=".8"/><path d="M62 58C80 18 114 22 110 52C108 66 84 70 62 62Z" fill="url(#k-grape)"/><path d="M62 66C86 66 102 82 92 96C80 108 64 88 62 70Z" fill="url(#k-pink)"/><circle cx="90" cy="46" r="7" fill="#fff" opacity=".8"/><circle cx="82" cy="86" r="5" fill="#fff" opacity=".8"/><path d="M58 58C40 18 6 22 10 52C12 66 36 70 58 62ZM58 66C34 66 18 82 28 96C40 108 56 88 58 70ZM62 58C80 18 114 22 110 52C108 66 84 70 62 62ZM62 66C86 66 102 82 92 96C80 108 64 88 62 70Z" fill="url(#k-shade)"/><rect x="54" y="44" width="12" height="50" rx="6" fill="url(#k-brown)"/><circle cx="60" cy="42" r="9" fill="url(#k-brown)"/><path d="M56 36C52 26 46 22 42 22M64 36C68 26 74 22 78 22" fill="none" stroke="#86542F" stroke-width="3.5" stroke-linecap="round"/><circle cx="57" cy="41" r="1.8" fill="#fff"/><circle cx="63" cy="41" r="1.8" fill="#fff"/>`,
  flower: sh + `<path d="M60 108V64" stroke="#52B56B" stroke-width="7" stroke-linecap="round"/><path d="M60 92C44 78 30 84 28 92C40 102 52 100 60 92Z" fill="url(#k-leaf)"/><g fill="url(#k-pink)"><circle cx="60" cy="24" r="17"/><circle cx="84" cy="42" r="17"/><circle cx="75" cy="70" r="17"/><circle cx="45" cy="70" r="17"/><circle cx="36" cy="42" r="17"/></g><circle cx="60" cy="46" r="40" fill="url(#k-shade)" opacity=".6"/><circle cx="60" cy="50" r="16" fill="url(#k-gold)"/><circle cx="55" cy="46" r="2.2" fill="${INK}"/><circle cx="65" cy="46" r="2.2" fill="${INK}"/><path d="M55 53Q60 58 65 53" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>` + shine(44, 20, 6, 3, -30, 0.6),
  car: sh + `<path d="M12 78C12 64 18 60 28 58L40 36C44 30 50 28 58 28H76C86 28 92 32 96 40L102 58C110 60 112 66 112 78V88C112 92 110 94 106 94H18C14 94 12 92 12 88Z" fill="url(#k-red)"/><path d="M12 78C12 64 18 60 28 58L40 36C44 30 50 28 58 28H76C86 28 92 32 96 40L102 58C110 60 112 66 112 78V88C112 92 110 94 106 94H18C14 94 12 92 12 88Z" fill="url(#k-shade)"/><path d="M44 40C46 36 50 34 56 34H62V56H36Z" fill="#D6F0FF"/><path d="M68 34H76C82 34 86 36 88 42L92 56H68Z" fill="#D6F0FF"/><rect x="16" y="68" width="14" height="9" rx="4.5" fill="#FFE98A"/><circle cx="36" cy="94" r="14" fill="${INK}"/><circle cx="36" cy="94" r="6" fill="#DAD6EC"/><circle cx="88" cy="94" r="14" fill="${INK}"/><circle cx="88" cy="94" r="6" fill="#DAD6EC"/><path d="M22 62H50" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".45"/>` + shine(54, 38, 4, 2, 0, 0.8),
  umbrella: sh + `<path d="M60 20V92C60 104 76 104 76 92" fill="none" stroke="#8A5A3C" stroke-width="6" stroke-linecap="round"/><path d="M10 64C12 34 34 16 60 16C86 16 108 34 110 64C102 54 92 54 85 64C78 54 68 54 60 64C52 54 42 54 35 64C28 54 18 54 10 64Z" fill="url(#k-grape)"/><path d="M60 16C48 28 38 44 35 64C42 54 52 54 60 64Z" fill="#FFCB4F"/><path d="M60 16C72 28 82 44 85 64C78 54 68 54 60 64Z" fill="#FF9DBD"/><path d="M10 64C12 34 34 16 60 16C86 16 108 34 110 64C102 54 92 54 85 64C78 54 68 54 60 64C52 54 42 54 35 64C28 54 18 54 10 64Z" fill="url(#k-shade)"/><ellipse cx="34" cy="36" rx="12" ry="5" transform="rotate(-38 34 36)" fill="#fff" opacity=".45"/>`,
  star: sh + `<path d="M60 12C64 12 66 14 68 18L77 38L99 41C108 42 110 50 104 56L88 71L92 93C93 101 86 106 79 102L60 92L41 102C34 106 27 101 28 93L32 71L16 56C10 50 12 42 21 41L43 38L52 18C54 14 56 12 60 12Z" fill="url(#k-gold)"/><path d="M60 12C64 12 66 14 68 18L77 38L99 41C108 42 110 50 104 56L88 71L92 93C93 101 86 106 79 102L60 92L41 102C34 106 27 101 28 93L32 71L16 56C10 50 12 42 21 41L43 38L52 18C54 14 56 12 60 12Z" fill="url(#k-shade)"/><circle cx="50" cy="56" r="4" fill="${INK}"/><circle cx="70" cy="56" r="4" fill="${INK}"/><path d="M52 66Q60 74 68 66" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="42" cy="66" rx="6" ry="4" fill="#FF8FA3" opacity=".6"/><ellipse cx="78" cy="66" rx="6" ry="4" fill="#FF8FA3" opacity=".6"/><ellipse cx="46" cy="34" rx="5" ry="10" transform="rotate(28 46 34)" fill="#fff" opacity=".5"/>`,
};
export const NAMES_KO = { fish: '물고기', duck: '오리', shell: '조개', acorn: '도토리', pinecone: '솔방울', apple: '사과', banana: '바나나', butterfly: '나비', flower: '꽃', car: '차', umbrella: '우산', star: '별' };

export const thing = (name) => THINGS[name] || THINGS.star;
export const thingSvg = (name, o = {}) => svg(thing(name), 120, 120, o);
const cache = {};
export const thingUrl = (name) => cache[name] || (cache[name] = url(svg(thing(name), 120, 120, { defs: true })));

// ── 글자: 획을 둥근 끝의 굵은 선으로. 획 위에 흰 반짝임, 아래에 그늘 한 겹
export const VOWEL = {
  'ㅏ': [[36, 22, 36, 98], [36, 60, 64, 60]],
  'ㅓ': [[54, 22, 54, 98], [26, 60, 54, 60]],
  'ㅗ': [[45, 44, 45, 74], [16, 78, 74, 78]],
  'ㅜ': [[16, 44, 74, 44], [45, 44, 45, 80]],
  'ㅡ': [[14, 60, 76, 60]],
  'ㅣ': [[45, 20, 45, 100]],
};
export const VOWEL_SAY = { 'ㅏ': '아', 'ㅓ': '어', 'ㅗ': '오', 'ㅜ': '우', 'ㅡ': '으', 'ㅣ': '이' };
const TONE = { coral: ['#FF8F80', '#E8584A', '#FFC9C0'], mint: ['#7FDDC6', '#2FA88C', '#C9F5EA'], grape: ['#A190F5', '#6650D2', '#DCD4FF'] };
export function letterGlyph(ch, tone = 'coral', w = 15) {
  const s = VOWEL[ch]; if (!s) return ''; const [m, d, l] = TONE[tone] || TONE.coral;
  const P = s.map(([a, b, c, e]) => `M${a} ${b}L${c} ${e}`).join('');
  return `<path d="${P}" transform="translate(0 2.5)" fill="none" stroke="${d}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>`
    + `<path d="${P}" fill="none" stroke="${m}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="${s.map(([a, b, c, e]) => (a === c ? `M${a - w * 0.18} ${b + 2}L${c - w * 0.18} ${e - w * 0.5}` : `M${a + 2} ${b - w * 0.2}L${c - w * 0.4} ${e - w * 0.2}`)).join('')}" fill="none" stroke="${l}" stroke-width="${w * 0.26}" stroke-linecap="round" opacity=".9"/>`;
}
// 카드 한 장(90×120): 크림색 종이, 아래 그늘, 바닥 그림자
export function letterCard(ch, tone = 'coral') {
  return `<ellipse cx="45" cy="116" rx="36" ry="4" fill="${INK}" opacity=".12"/><rect x="4" y="4" width="82" height="108" rx="16" fill="url(#k-cream)"/><rect x="4" y="4" width="82" height="108" rx="16" fill="url(#k-shade)" opacity=".6"/>`
    + `<rect x="9" y="9" width="72" height="98" rx="12" fill="none" stroke="#fff" stroke-width="2.5" opacity=".8"/><g transform="translate(0 -1)">${letterGlyph(ch, tone)}</g>` + shine(20, 16, 8, 3, -18, 0.8);
}
const lcache = {};
export const letterGlyphUrl = (ch, tone = 'coral') => lcache[ch + tone] || (lcache[ch + tone] = url(svg(letterGlyph(ch, tone), 90, 120, { defs: true })));
export const letterCardSvg = (ch, tone = 'coral', o = {}) => svg(letterCard(ch, tone), 90, 120, o);

// ── 도감 카드 한 장(90×120). 차시 자료의 cards 칸: letter(글자) · number(수 — 숫자를 아직 안 배웠으면 점) · word(낱말 — 그림)
const DOTS = { 1: [[45, 58]], 2: [[30, 42], [60, 74]], 3: [[28, 38], [45, 58], [62, 78]], 4: [[30, 42], [60, 42], [30, 74], [60, 74]], 5: [[28, 38], [62, 38], [45, 58], [28, 78], [62, 78]] };
const paper = () => `<ellipse cx="45" cy="116" rx="36" ry="4" fill="${INK}" opacity=".12"/><rect x="4" y="4" width="82" height="108" rx="16" fill="url(#k-cream)"/><rect x="4" y="4" width="82" height="108" rx="16" fill="url(#k-shade)" opacity=".6"/><rect x="9" y="9" width="72" height="98" rx="12" fill="none" stroke="#fff" stroke-width="2.5" opacity=".8"/>`;
export function cardArt(c) {
  if (!c) return '';
  if (c.kind === 'letter') return letterCard(c.text, c.tone || 'coral');
  if (c.kind === 'number') {
    const dots = (DOTS[c.n] || []).map(([x, y]) => `<circle cx="${x}" cy="${y + 2}" r="10" fill="#C98A1E" opacity=".45"/><circle cx="${x}" cy="${y}" r="10" fill="url(#k-gold)"/>${shine(x - 3, y - 4, 3.5, 2, -30, 0.8)}`).join('');
    return paper() + dots + shine(20, 16, 8, 3, -18, 0.8);
  }
  if (c.kind === 'word') return paper() + `<g transform="translate(7 22) scale(.633)">${thing(c.art)}</g>` + shine(20, 16, 8, 3, -18, 0.8);
  return paper();
}
const ccache = {};
export const cardSvg = (c, o = {}) => svg(cardArt(c), 90, 120, o);
export const cardUrl = (c) => ccache[c.id] || (ccache[c.id] = url(svg(cardArt(c), 90, 120, { defs: true })));
