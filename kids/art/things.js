// 낱말 · 재료 그림. thing(이름) — 120×120 한 칸에 물건 하나(바닥 그림자 y≈110, 빛은 왼쪽 위)
// 글자 카드: letterCard(글자, 빛깔) — 90×120. 획 끝이 둥근 굵은 획(따라 쓸 모양 그대로)
import { INK, svg, url, shadow, shine } from './defs.js';
import { animalThing } from './animals.js';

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
  // ── 영어 낱말 그림(E003 · 도감): go = 달리는 수레(초록 불 · 바람 줄) · stop = 선 수레(빨간 불 · 막대) · up = 위 화살 풍선 · down = 아래 화살 풍선
  go: sh + `<path d="M6 54H24M2 70H22M8 86H26" stroke="#9FD8F2" stroke-width="5" stroke-linecap="round"/><path d="M28 50H112L104 88C102 94 98 96 92 96H46C40 96 36 94 34 88Z" fill="url(#k-red)"/><path d="M28 50H112L104 88C102 94 98 96 92 96H46C40 96 36 94 34 88Z" fill="url(#k-shade)"/>`
    + `<circle cx="70" cy="34" r="12" fill="url(#k-mint)"/><circle cx="70" cy="34" r="16" fill="none" stroke="#7FDDC6" stroke-width="3" opacity=".7"/><circle cx="48" cy="100" r="11" fill="#5B4A6B"/><circle cx="92" cy="100" r="11" fill="#5B4A6B"/><circle cx="48" cy="100" r="5" fill="url(#k-gold)"/><circle cx="92" cy="100" r="5" fill="url(#k-gold)"/>` + shine(46, 60, 14, 3, -6, 0.6) + shine(66, 30, 4, 3, -30, 0.8),
  stop: sh + `<path d="M22 50H106L98 88C96 94 92 96 86 96H40C34 96 30 94 28 88Z" fill="url(#k-red)"/><path d="M22 50H106L98 88C96 94 92 96 86 96H40C34 96 30 94 28 88Z" fill="url(#k-shade)"/>`
    + `<circle cx="64" cy="34" r="12" fill="url(#k-coral)"/><circle cx="64" cy="34" r="16" fill="none" stroke="#FF8F80" stroke-width="3" opacity=".7"/><rect x="108" y="40" width="8" height="66" rx="4" fill="url(#k-white)"/><rect x="104" y="40" width="16" height="10" rx="5" fill="url(#k-coral)"/>`
    + `<circle cx="42" cy="100" r="11" fill="#5B4A6B"/><circle cx="86" cy="100" r="11" fill="#5B4A6B"/><circle cx="42" cy="100" r="5" fill="url(#k-gold)"/><circle cx="86" cy="100" r="5" fill="url(#k-gold)"/>` + shine(40, 60, 14, 3, -6, 0.6) + shine(60, 30, 4, 3, -30, 0.8),
  up: sh + `<path d="M60 84L56 104" stroke="#A69DC2" stroke-width="3"/><ellipse cx="60" cy="56" rx="30" ry="34" fill="url(#k-pink)"/><ellipse cx="60" cy="56" rx="30" ry="34" fill="url(#k-shade)"/><path d="M60 88L66 82H54Z" fill="url(#k-pink)"/>`
    + `<path d="M98 16L114 36H104V58H92V36H82Z" fill="url(#k-grape)"/>` + shine(48, 40, 7, 12, 22, 0.6),
  down: sh + `<path d="M60 84L56 104" stroke="#A69DC2" stroke-width="3"/><ellipse cx="60" cy="56" rx="30" ry="34" fill="url(#k-skyball)"/><ellipse cx="60" cy="56" rx="30" ry="34" fill="url(#k-shade)"/><path d="M60 88L66 82H54Z" fill="url(#k-skyball)"/>`
    + `<path d="M98 100L114 80H104V58H92V80H82Z" fill="url(#k-grape)"/>` + shine(48, 40, 7, 12, 22, 0.6),
  // ── K08 그림 낱말(첫소리): 아기 · 어항 · 오이 · 우유 · 이
  baby: sh + `<path d="M24 108C24 84 40 74 60 74C80 74 96 84 96 108Z" fill="url(#k-skyball)"/><path d="M24 108C24 84 40 74 60 74C80 74 96 84 96 108Z" fill="url(#k-shade)"/>`
    + `<path d="M44 80Q60 92 76 80" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`
    + `<circle cx="60" cy="50" r="32" fill="#FFE2CC"/><circle cx="60" cy="50" r="32" fill="url(#k-shade)" opacity=".6"/>`
    + `<circle cx="28" cy="52" r="7" fill="#FFD3B8"/><circle cx="92" cy="52" r="7" fill="#FFD3B8"/>`
    + `<path d="M50 20C52 12 62 12 64 18C66 12 74 14 72 22" fill="none" stroke="#B07A4F" stroke-width="4" stroke-linecap="round"/>`
    + `<path d="M44 50Q48 46 52 50M68 50Q72 46 76 50" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`
    + `<ellipse cx="42" cy="60" rx="6" ry="3.6" fill="#FF8FA3" opacity=".6"/><ellipse cx="78" cy="60" rx="6" ry="3.6" fill="#FF8FA3" opacity=".6"/>`
    + `<circle cx="60" cy="66" r="7" fill="url(#k-coral)"/><circle cx="60" cy="66" r="3.4" fill="#fff" opacity=".8"/>` + shine(46, 34, 10, 5, -30, 0.55),
  fishbowl: sh + `<path d="M30 30H90" stroke="#9FD8F2" stroke-width="6" stroke-linecap="round"/>`
    + `<path d="M34 30C14 44 12 82 30 98C40 106 80 106 90 98C108 82 106 44 86 30Z" fill="#E6F6FF" opacity=".9"/>`
    + `<path d="M22 58C34 54 46 62 60 58C74 54 86 62 98 58C100 70 98 86 90 98C80 106 40 106 30 98C22 86 20 70 22 58Z" fill="url(#k-water)"/><path d="M22 58C34 54 46 62 60 58C74 54 86 62 98 58C100 70 98 86 90 98C80 106 40 106 30 98C22 86 20 70 22 58Z" fill="url(#k-shade)"/>`
    + `<path d="M50 78C58 64 78 64 86 78C78 92 58 92 50 78Z" fill="url(#k-coral)"/><path d="M52 78L40 68C42 76 42 80 40 88Z" fill="#F2836F"/>` + eye(76, 75, 3.4)
    + `<circle cx="44" cy="52" r="3" fill="#fff" opacity=".8"/><circle cx="50" cy="44" r="2.2" fill="#fff" opacity=".8"/>`
    + `<path d="M34 30C14 44 12 82 30 98C40 106 80 106 90 98C108 82 106 44 86 30" fill="none" stroke="#9FD8F2" stroke-width="4"/>` + shine(28, 64, 6, 16, 10, 0.7),
  cucumber: sh + `<path d="M22 86C14 76 18 66 30 62C50 54 74 38 88 26C96 20 106 26 102 36C94 54 70 80 46 92C36 96 28 94 22 86Z" fill="url(#k-leaf)"/>`
    + `<path d="M22 86C14 76 18 66 30 62C50 54 74 38 88 26C96 20 106 26 102 36C94 54 70 80 46 92C36 96 28 94 22 86Z" fill="url(#k-shade)"/>`
    + `<g fill="#2F8F4E" opacity=".55"><circle cx="40" cy="70" r="2.6"/><circle cx="54" cy="64" r="2.6"/><circle cx="66" cy="54" r="2.6"/><circle cx="78" cy="46" r="2.6"/><circle cx="48" cy="80" r="2.6"/><circle cx="62" cy="72" r="2.6"/><circle cx="76" cy="60" r="2.6"/><circle cx="88" cy="40" r="2.6"/></g>`
    + `<path d="M96 26C100 18 106 16 110 18" fill="none" stroke="#86542F" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="80" r="5" fill="#FFE27A"/>` + shine(52, 60, 20, 4, -32, 0.5),
  milk: sh + `<path d="M36 40L44 22H76L84 40Z" fill="#DDEFFF"/><path d="M44 22L52 12H68L76 22Z" fill="url(#k-skyball)"/>`
    + `<rect x="36" y="40" width="48" height="66" rx="6" fill="url(#k-white)"/><rect x="36" y="40" width="48" height="66" rx="6" fill="url(#k-shade)"/>`
    + `<rect x="36" y="60" width="48" height="28" fill="url(#k-skyball)"/><path d="M48 74C52 66 60 66 62 72C64 66 72 66 72 74C72 80 62 84 60 84C58 84 48 80 48 74Z" fill="#fff"/>`
    + `<path d="M84 40L92 30V96L84 106Z" fill="#C9E2F5"/>` + shine(44, 50, 4, 8, 0, 0.8),
  tooth: sh + `<path d="M28 34C28 18 44 14 60 22C76 14 92 18 92 34C92 54 86 66 84 84C82 100 74 106 70 96C66 86 64 76 60 76C56 76 54 86 50 96C46 106 38 100 36 84C34 66 28 54 28 34Z" fill="url(#k-white)"/>`
    + `<path d="M28 34C28 18 44 14 60 22C76 14 92 18 92 34C92 54 86 66 84 84C82 100 74 106 70 96C66 86 64 76 60 76C56 76 54 86 50 96C46 106 38 100 36 84C34 66 28 54 28 34Z" fill="url(#k-shade)"/>`
    + `<path d="M28 34C28 18 44 14 60 22C76 14 92 18 92 34C92 54 86 66 84 84C82 100 74 106 70 96C66 86 64 76 60 76C56 76 54 86 50 96C46 106 38 100 36 84C34 66 28 54 28 34Z" fill="none" stroke="#C9D6E6" stroke-width="3"/>`
    + eye(48, 46, 4) + eye(72, 46, 4) + `<path d="M52 58Q60 64 68 58" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><ellipse cx="40" cy="56" rx="5" ry="3" fill="#FF8FA3" opacity=".6"/><ellipse cx="80" cy="56" rx="5" ry="3" fill="#FF8FA3" opacity=".6"/>` + shine(40, 28, 9, 5, -30, 0.8),
};
Object.assign(THINGS, { dog: animalThing('dog'), cat: animalThing('cat'), duck2: animalThing('duck'), rabbit: animalThing('rabbit') });      // 영어 섬의 동물(마당에 선 모습) — 섬 지도의 자리 · 도감의 낱말 카드
export const NAMES_KO = { dog: 'dog', cat: 'cat', duck2: 'duck', rabbit: 'rabbit', go: 'go', stop: 'stop', up: 'up', down: 'down', baby: '아기', fishbowl: '어항', cucumber: '오이', milk: '우유', tooth: '이', fish: '물고기', duck: '오리', shell: '조개', acorn: '도토리', pinecone: '솔방울', apple: '사과', banana: '바나나', butterfly: '나비', flower: '꽃', car: '차', umbrella: '우산', star: '별' };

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
const TONE = { coral: ['#FF8F80', '#E8584A', '#FFC9C0'], mint: ['#7FDDC6', '#2FA88C', '#C9F5EA'], grape: ['#A190F5', '#6650D2', '#DCD4FF'], sun: ['#FFC23D', '#D98E1E', '#FFF0B8'] };
export function letterGlyph(ch, tone = 'coral', w = 15) {
  const s = VOWEL[ch]; if (!s) return ''; const [m, d, l] = TONE[tone] || TONE.coral;
  const P = s.map(([a, b, c, e]) => `M${a} ${b}L${c} ${e}`).join('');
  return `<path d="${P}" transform="translate(0 2.5)" fill="none" stroke="${d}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>`
    + `<path d="${P}" fill="none" stroke="${m}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="${s.map(([a, b, c, e]) => (a === c ? `M${a - w * 0.18} ${b + 2}L${c - w * 0.18} ${e - w * 0.5}` : `M${a + 2} ${b - w * 0.2}L${c - w * 0.4} ${e - w * 0.2}`)).join('')}" fill="none" stroke="${l}" stroke-width="${w * 0.26}" stroke-linecap="round" opacity=".9"/>`;
}
// 숨은 글자 모양(120×120, K09): 글자의 획이 놀이 기구의 봉. 빛깔은 문제마다 섞여 답을 알려 주지 않는다
export function hidden(ch, tone = 'coral') {
  const s = VOWEL[ch]; if (!s) return ''; const [m, d, l] = TONE[tone] || TONE.coral, w = 13;
  const P = s.map(([a, b, c, e]) => `M${a + 15} ${b}L${c + 15} ${e}`).join('');
  const ends = s.flatMap(([a, b, c, e]) => [[a + 15, b], [c + 15, e]]);
  return shadow(60, 108, 40, 5, 0.14) + `<ellipse cx="60" cy="106" rx="38" ry="7" fill="url(#k-sand)"/><ellipse cx="60" cy="106" rx="38" ry="7" fill="url(#k-shade)"/>` + `<path d="${P}" transform="translate(0 3)" fill="none" stroke="${INK}" stroke-width="${w + 5}" stroke-linecap="round" opacity=".18"/>`
    + `<path d="${P}" fill="none" stroke="${d}" stroke-width="${w + 4}" stroke-linecap="round"/><path d="${P}" fill="none" stroke="${m}" stroke-width="${w}" stroke-linecap="round"/>`
    + `<path d="${P}" transform="translate(-2.5 -2.5)" fill="none" stroke="${l}" stroke-width="${w * 0.28}" stroke-linecap="round" opacity=".9"/>`
    + ends.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff" opacity=".85"/><circle cx="${x}" cy="${y}" r="2.4" fill="${d}"/>`).join('');
}
const hcache = {};
export const hiddenUrl = (ch, tone = 'coral') => hcache[ch + tone] || (hcache[ch + tone] = url(svg(hidden(ch, tone), 120, 120, { defs: true })));
export const HIDE_TONES = ['coral', 'mint', 'grape', 'sun'];
// ── 영어 묶음 1(E001~E005): 누를 것이 붙는 몸통. 단추 · 손잡이는 따로 그려 위에 얹는다(누르는 자리)
// 수레 240×160: 위에 단추 둘이 놓일 판(가운데 위) · 바퀴 둘(돌아간다: .k-wheel)
export function cart() {
  const wheel = (x) => `<g class="k-wheel" style="transform-origin:${x}px 128px"><circle cx="${x}" cy="128" r="24" fill="#5B4A6B"/><circle cx="${x}" cy="128" r="14" fill="url(#k-gold)"/><path d="M${x} 108V148M${x - 20} 128H${x + 20}" stroke="#C98A1E" stroke-width="4"/><circle cx="${x}" cy="128" r="5" fill="#fff" opacity=".8"/></g>`;
  return shadow(120, 154, 100, 7, 0.14) + `<path d="M24 60H216L204 120C202 128 196 132 188 132H52C44 132 38 128 36 120Z" fill="url(#k-red)"/><path d="M24 60H216L204 120C202 128 196 132 188 132H52C44 132 38 128 36 120Z" fill="url(#k-shade)"/>`
    + `<rect x="16" y="48" width="208" height="18" rx="9" fill="url(#k-wood)"/><path d="M60 84H180M64 104H176" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35"/><rect x="82" y="22" width="76" height="30" rx="12" fill="url(#k-cream)"/><rect x="82" y="22" width="76" height="30" rx="12" fill="url(#k-shade)" opacity=".5"/>`
    + wheel(66) + wheel(174) + shine(54, 72, 26, 5, -6, 0.55);
}
// 배 240×160(옆 판): 수레 대신. 물결 위에 뜬다
export function boat() {
  return shadow(120, 154, 104, 6, 0.12) + `<path d="M6 140Q40 128 74 140T142 140T210 140T240 140" fill="none" stroke="#9FD8F2" stroke-width="6" stroke-linecap="round"/>`
    + `<path d="M14 70H226L196 128C192 134 186 138 178 138H62C54 138 48 134 44 128Z" fill="url(#k-skyball)"/><path d="M14 70H226L196 128C192 134 186 138 178 138H62C54 138 48 134 44 128Z" fill="url(#k-shade)"/>`
    + `<rect x="8" y="58" width="224" height="18" rx="9" fill="url(#k-white)"/><circle cx="70" cy="100" r="9" fill="#E6F6FF"/><circle cx="120" cy="100" r="9" fill="#E6F6FF"/><circle cx="170" cy="100" r="9" fill="#E6F6FF"/><rect x="82" y="30" width="76" height="30" rx="12" fill="url(#k-cream)"/>` + shine(52, 82, 26, 5, -4, 0.55);
}
// 풍선 160×220: 위아래에 손잡이가 붙는다. 바구니가 매달려 있다
export function bigBalloon() {
  return shadow(80, 216, 30, 4, 0.12) + `<path d="M66 142L60 178M94 142L100 178" stroke="#A69DC2" stroke-width="3"/><path d="M50 178H110L104 206C102 212 98 214 92 214H68C62 214 58 212 56 206Z" fill="url(#k-wood)"/><path d="M50 178H110L104 206C102 212 98 214 92 214H68C62 214 58 212 56 206Z" fill="url(#k-shade)"/>`
    + `<path d="M80 146C40 146 18 112 18 78C18 40 46 14 80 14C114 14 142 40 142 78C142 112 120 146 80 146Z" fill="url(#k-pink)"/><path d="M80 146C40 146 18 112 18 78C18 40 46 14 80 14C114 14 142 40 142 78C142 112 120 146 80 146Z" fill="url(#k-shade)"/>`
    + `<path d="M80 14C62 40 62 120 80 146M80 14C98 40 98 120 80 146" fill="none" stroke="#fff" stroke-width="3" opacity=".5"/>` + shine(52, 50, 12, 22, 22, 0.6);
}
// 연 160×220(옆 판): 풍선 대신
export function kite() {
  return shadow(80, 216, 26, 4, 0.1) + `<path d="M80 150C70 170 92 186 80 214" fill="none" stroke="#A69DC2" stroke-width="3"/><path d="M76 176L66 170L68 182ZM84 196L94 190L92 202Z" fill="url(#k-coral)"/>`
    + `<path d="M80 14L140 80L80 150L20 80Z" fill="url(#k-gold)"/><path d="M80 14L140 80L80 150L20 80Z" fill="url(#k-shade)"/><path d="M80 14V150M20 80H140" stroke="#fff" stroke-width="4" opacity=".6"/><path d="M80 14L140 80H80Z" fill="url(#k-coral)" opacity=".75"/><path d="M80 80V150L20 80Z" fill="url(#k-coral)" opacity=".55"/>` + shine(62, 52, 8, 16, 40, 0.6);
}
// 누를 것: 둥근 단추(초록 · 빨강) 100×100 · 화살 손잡이(위 · 아래) 100×100. 글자 없이 빛깔과 모양만
export function pushBtn(col = 'go') {
  const g = col === 'go' ? 'url(#k-mint)' : 'url(#k-red)';
  return shadow(50, 92, 34, 5, 0.14) + `<circle cx="50" cy="56" r="36" fill="#5B4A6B" opacity=".25"/><circle cx="50" cy="50" r="36" fill="${g}"/><circle cx="50" cy="50" r="36" fill="url(#k-shade)"/><circle cx="50" cy="50" r="26" fill="none" stroke="#fff" stroke-width="3" opacity=".55"/>` + shine(38, 36, 10, 6, -30, 0.75);
}
export function arrowBtn(dir = 'up') {
  const P = dir === 'up' ? 'M50 14L86 54H64V84H36V54H14Z' : 'M50 86L86 46H64V16H36V46H14Z';
  return shadow(50, 94, 30, 4, 0.14) + `<path d="${P}" transform="translate(0 4)" fill="#5B4A6B" opacity=".25"/><path d="${P}" fill="url(#k-grape)"/><path d="${P}" fill="url(#k-shade)"/><path d="${P}" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round" opacity=".6"/>` + shine(dir === 'up' ? 44 : 44, dir === 'up' ? 40 : 30, 8, 4, -30, 0.7);
}
// 가려듣기 단추(E005): 그림 없이 빛깔만 다른 동그라미
export function plainBtn(tone = 'coral') {
  const g = { coral: 'url(#k-coral)', mint: 'url(#k-mint)', grape: 'url(#k-grape)', sun: 'url(#k-gold)' }[tone] || 'url(#k-coral)';
  return shadow(60, 112, 40, 6, 0.14) + `<circle cx="60" cy="64" r="46" fill="#5B4A6B" opacity=".2"/><circle cx="60" cy="58" r="46" fill="${g}"/><circle cx="60" cy="58" r="46" fill="url(#k-shade)"/>` + shine(44, 40, 14, 8, -30, 0.7);
}
// 귀 공(E005): 누르면 문제의 낱말을 다시 들려주는 자리
export function earBall() {
  return shadow(60, 112, 36, 5, 0.12) + `<circle cx="60" cy="58" r="44" fill="url(#k-cream)"/><circle cx="60" cy="58" r="44" fill="url(#k-shade)"/>`
    + `<path d="M48 76C40 70 38 60 40 50C42 36 52 28 64 30C76 32 84 42 82 54C80 64 72 66 70 74C68 82 60 86 54 84" fill="none" stroke="url(#k-coral)" stroke-width="8" stroke-linecap="round"/><path d="M56 56C56 48 62 44 68 48" fill="none" stroke="#E8584A" stroke-width="5" stroke-linecap="round"/>` + shine(44, 36, 10, 6, -30, 0.7);
}
const ecache = {};
export const enUrl = (name, a) => { const k = name + (a || ''); if (ecache[k]) return ecache[k]; const F = { cart: [cart, 240, 160], boat: [boat, 240, 160], balloon: [bigBalloon, 160, 220], kite: [kite, 160, 220], push: [pushBtn, 100, 100], arrow: [arrowBtn, 100, 100], plain: [plainBtn, 120, 120], ear: [earBall, 120, 120] }[name]; return (ecache[k] = url(svg(F[0](a), F[1], F[2], { defs: true }))); };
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
    if (c.numeral) return paper() + `<g transform="translate(13.5 -2) scale(.7)">${dots}</g><g transform="translate(24 60) scale(.47)">${digitGlyph(c.n, 'coral', 15)}</g>` + shine(20, 16, 8, 3, -18, 0.8);      // M06 뒤: 점 카드에 숫자가 붙는다
    return paper() + dots + shine(20, 16, 8, 3, -18, 0.8);
  }
  if (c.kind === 'numeral') return numeralCard(c.n);
  if (c.kind === 'word') return paper() + `<g transform="translate(7 22) scale(.633)">${thing(c.art)}</g>` + shine(20, 16, 8, 3, -18, 0.8);
  return paper();
}
const ccache = {};
export const cardSvg = (c, o = {}) => svg(cardArt(c), 90, 120, o);
export const cardUrl = (c) => ccache[c.id] || (ccache[c.id] = url(svg(cardArt(c), 90, 120, { defs: true })));

// ── 숫자: 글자와 같은 손맛(둥근 끝의 굵은 선 · 아래 그늘 · 위 반짝임). 90×120 칸 안, 높이 24~96
export const DIGIT = {
  0: 'M45 24C26 24 24 50 24 60C24 74 28 96 45 96C62 96 66 74 66 60C66 46 62 24 45 24Z',
  1: 'M33 37L48 24V96',
  2: 'M25 40C25 24 66 18 66 42C66 58 42 74 24 96H68',
  3: 'M26 32C40 18 66 24 64 42C62 54 52 58 43 58C58 58 68 66 66 80C64 98 36 100 24 88',
  4: 'M56 96V24L22 74H70',
  5: 'M64 26H33L29 56C41 49 66 50 66 74C66 96 36 100 24 88',
  6: 'M60 28C40 22 26 44 26 70C26 90 40 98 50 96C62 94 68 84 66 72C64 58 50 54 40 58C32 62 27 68 26 72',
  7: 'M24 26H66L40 96',
  8: 'M45 58C30 56 26 46 28 38C30 26 60 24 62 38C64 48 58 56 45 58C28 60 24 72 26 82C28 96 62 98 64 82C66 70 60 60 45 58Z',
  9: 'M64 46C62 32 50 26 40 28C28 30 24 42 26 50C28 62 44 66 56 58C62 54 64 50 64 46C64 70 56 92 30 94',
};
export function digitGlyph(n, tone = 'coral', w = 14) {
  const ds = String(n).split(''), [m, d, l] = TONE[tone] || TONE.coral, k = ds.length > 1 ? 0.62 : 1;
  return ds.map((ch, i) => { const P = DIGIT[ch] || ''; const dx = ds.length > 1 ? (i ? 45 : -2) * k + (i ? 4 : 0) : 0;
    return `<g transform="translate(${dx} ${ds.length > 1 ? 23 : 0}) scale(${k})"><path d="${P}" transform="translate(0 2.5)" fill="none" stroke="${d}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>`
      + `<path d="${P}" fill="none" stroke="${m}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
      + `<path d="${P}" transform="translate(-1.6 -2)" fill="none" stroke="${l}" stroke-width="${w * 0.24}" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/></g>`; }).join('');
}
// 숫자 카드 한 장(90×120): 고르기 카드 · 도감의 숫자
export function numeralCard(n, tone = 'coral') {
  return `<ellipse cx="45" cy="116" rx="36" ry="4" fill="${INK}" opacity=".12"/><rect x="4" y="4" width="82" height="108" rx="16" fill="url(#k-cream)"/><rect x="4" y="4" width="82" height="108" rx="16" fill="url(#k-shade)" opacity=".6"/>`
    + `<rect x="9" y="9" width="72" height="98" rx="12" fill="none" stroke="#fff" stroke-width="2.5" opacity=".8"/><g transform="translate(0 -1)">${digitGlyph(n, tone)}</g>` + shine(20, 16, 8, 3, -18, 0.8);
}
const dcache = {};
export const digitUrl = (n, tone = 'coral') => dcache[n + tone] || (dcache[n + tone] = url(svg(digitGlyph(n, tone), 90, 120, { defs: true })));
// ── 문제용 바구니(240×200): 단짝의 갈색 바구니와 다르게 하늘색 등나무 · 손잡이. 위가 열려 물건이 들어가는 자리(입 y 70)
export function bin() {
  const rim = 'M22 74C22 60 218 60 218 74C218 88 22 88 22 74Z', body = 'M26 78L42 168C44 180 196 180 198 168L214 78C190 92 50 92 26 78Z';
  return `${shadow(120, 186, 96, 10, 0.14)}<path d="M52 72C52 14 188 14 188 72" fill="none" stroke="#7FB8D9" stroke-width="12" stroke-linecap="round"/><path d="M52 72C52 14 188 14 188 72" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5" transform="translate(-2 -3)"/>`
    + `<path d="${body}" fill="url(#k-skyball)"/><path d="${body}" fill="url(#k-shade)" opacity=".7"/>`
    + `${[0, 1, 2, 3].map((i) => `<path d="M${36 + i * 2} ${98 + i * 20}C90 ${110 + i * 20} 150 ${110 + i * 20} ${204 - i * 2} ${98 + i * 20}" fill="none" stroke="#fff" stroke-width="3" opacity=".45"/>`).join('')}`
    + `${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${50 + i * 28} 90L${58 + i * 24} 170" stroke="#5E9CC2" stroke-width="2.5" opacity=".35"/>`).join('')}`
    + `<path d="${rim}" fill="#9CCDEB"/><path d="${rim}" fill="url(#k-shade)" opacity=".4"/><path d="M34 74C34 66 206 66 206 74C206 80 34 80 34 74Z" fill="#5E9CC2" opacity=".55"/>${shine(70, 66, 30, 4, -4, 0.7)}`;
}
export const binUrl = () => dcache.bin || (dcache.bin = url(svg(bin(), 240, 200, { defs: true })));
// ── 종(120×120): 금빛 종 · 나무 받침. 누르면 「딩」
export function bell() {
  return `${shadow(60, 110, 40, 6, 0.14)}<rect x="24" y="96" width="72" height="12" rx="6" fill="url(#k-brown)"/><path d="M60 14V24" stroke="#C98A1E" stroke-width="6" stroke-linecap="round"/>`
    + `<path d="M60 22C38 22 32 44 30 64C29 74 24 80 20 86H100C96 80 91 74 90 64C88 44 82 22 60 22Z" fill="url(#k-gold)"/><path d="M60 22C38 22 32 44 30 64C29 74 24 80 20 86H100C96 80 91 74 90 64C88 44 82 22 60 22Z" fill="url(#k-shade)" opacity=".55"/>`
    + `<rect x="18" y="82" width="84" height="10" rx="5" fill="#F4B740"/><circle cx="60" cy="94" r="7" fill="#C98A1E"/>${shine(46, 42, 6, 14, 12, 0.7)}`;
}
export const bellUrl = () => dcache.bell || (dcache.bell = url(svg(bell(), 120, 120, { defs: true })));

// ── 소풍 돗자리(400×160, 비스듬히 본 체크무늬): 고비 판 「소풍 바구니」의 냇가
export function picnic() {
  const P = 'M60 20H340L392 140H8Z', cells = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2 === 0) { const y0 = 20 + r * 30, y1 = y0 + 30, l0 = 60 - (52 * (y0 - 20)) / 120, r0 = 340 + (52 * (y0 - 20)) / 120, l1 = 60 - (52 * (y1 - 20)) / 120, r1 = 340 + (52 * (y1 - 20)) / 120;
    const x = (L, R, k) => L + ((R - L) * k) / 8; cells.push(`M${x(l0, r0, c).toFixed(1)} ${y0}H${x(l0, r0, c + 1).toFixed(1)}L${x(l1, r1, c + 1).toFixed(1)} ${y1}H${x(l1, r1, c).toFixed(1)}Z`); }
  return `${shadow(200, 146, 196, 12, 0.12)}<path d="${P}" fill="#FFF4E4"/><path d="${cells.join('')}" fill="url(#k-coral)" opacity=".75"/><path d="${P}" fill="url(#k-shade)" opacity=".5"/>`
    + `<path d="${P}" fill="none" stroke="#fff" stroke-width="4" opacity=".7"/>${shine(110, 36, 40, 6, -4, 0.55)}`;
}
export const picnicUrl = () => dcache.picnic || (dcache.picnic = url(svg(picnic(), 400, 160, { defs: true })));

// ── 입 모양(160×120): 만나는 걸음에서 글자 소리와 함께 움직인다. 아 = 크게 벌림 · 어 = 덜 벌림 · 오 = 동그랗게 · 우 = 작게 내밂 · 으 = 옆으로 · 이 = 웃듯 이가 보임
export const MOUTH = { 'ㅏ': [30, 34, 0], 'ㅓ': [32, 22, 0], 'ㅗ': [20, 22, 1], 'ㅜ': [14, 15, 2], 'ㅡ': [44, 7, 0], 'ㅣ': [42, 13, 3] };
export function mouth(ch = 'ㅏ') {
  const [rx, ry, kind] = MOUTH[ch] || MOUTH['ㅏ'], lip = kind === 2 ? 11 : kind === 1 ? 9 : 7, cx = 80, cy = 62;
  const teeth = kind === 3 ? `<rect x="${cx - rx + 8}" y="${cy - ry + 1}" width="${(rx - 8) * 2}" height="${ry * 0.9}" rx="4" fill="#fff"/>` : ry > 15 ? `<rect x="${cx - rx * 0.6}" y="${cy - ry + 2}" width="${rx * 1.2}" height="${ry * 0.28}" rx="3" fill="#fff"/>` : '';
  const tongue = ry > 12 ? `<ellipse cx="${cx}" cy="${cy + ry * 0.55}" rx="${rx * 0.62}" ry="${ry * 0.38}" fill="#FF8FA3"/>` : '';
  return `${shadow(80, 112, 58, 5, 0.1)}<ellipse cx="80" cy="60" rx="74" ry="52" fill="url(#k-cream)"/><ellipse cx="80" cy="60" rx="74" ry="52" fill="url(#k-shade)" opacity=".45"/>`
    + `<ellipse cx="${cx}" cy="${cy}" rx="${rx + lip}" ry="${ry + lip}" fill="url(#k-coral)"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#8E3B52"/>${tongue}${teeth}`
    + shine(cx - rx * 0.4, cy - ry - lip * 0.55, Math.max(6, rx * 0.4), 2.5, -6, 0.75) + shine(42, 30, 16, 6, -24, 0.5);
}
export const mouthUrl = (ch) => dcache['m' + ch] || (dcache['m' + ch] = url(svg(mouth(ch), 160, 120, { defs: true })));
// ── 「말했어」 입 단추(120×120): 산호색 동그라미에 벌린 입과 소리 물결
export function speakBtn() {
  return `${shadow(60, 112, 40, 5, 0.14)}<circle cx="60" cy="58" r="50" fill="url(#k-coral)"/><circle cx="60" cy="58" r="50" fill="url(#k-shade)" opacity=".5"/>`
    + `<ellipse cx="54" cy="64" rx="22" ry="16" fill="#fff"/><ellipse cx="54" cy="68" rx="15" ry="9" fill="#8E3B52"/><ellipse cx="54" cy="73" rx="9" ry="4" fill="#FF8FA3"/>`
    + `<path d="M84 46C90 52 90 70 84 76M93 38C103 48 103 74 93 84" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>${shine(40, 30, 14, 6, -30, 0.6)}`;
}
export const speakUrl = () => dcache.speak || (dcache.speak = url(svg(speakBtn(), 120, 120, { defs: true })));
