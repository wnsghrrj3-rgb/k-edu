// 장면 바탕. scene(이름) — 1600×900. 단계마다 하나(수 1단계 냇가 · 한글 1단계 모음 다리) + 차시 밖의 바탕(풀밭 · 마당 · 정원)
// 진행기의 무대 자리에 맞춘다: 바구니는 가로 48~80% · 바닥 y≈280(바위 위), 세는 물건은 아래 반(y 470~830), 글자 카드가 남는 선반(난간 위)은 y≈244 · 가로 19~66%.
import { INK, svg, url, shadow, shine } from './defs.js';

const cloud = (x, y, s = 1, cls = 'k-cloud', o = 0.95) => `<g class="${cls}" opacity="${o}"><g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="62" cy="58" rx="66" ry="10" fill="#9ED6FF" opacity=".25"/><circle cx="20" cy="36" r="26" fill="#fff"/><circle cx="56" cy="22" r="34" fill="#fff"/><circle cx="94" cy="38" r="24" fill="#fff"/><rect x="10" y="34" width="100" height="26" rx="13" fill="#fff"/><circle cx="46" cy="14" r="10" fill="#fff"/></g></g>`;
const sun = (x, y) => `<circle cx="${x}" cy="${y}" r="148" fill="#FFF6C9" opacity=".45"/><circle cx="${x}" cy="${y}" r="104" fill="#FFF3B8" opacity=".55"/><circle cx="${x}" cy="${y}" r="66" fill="url(#k-gold)"/>${shine(x - 22, y - 22, 16, 9, -35, 0.55)}`;
const tree = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 2, 46, 8, 0.1)}<path d="M-8 2C-6 -18 -8 -34 -6 -48H6C8 -34 6 -18 8 2Z" fill="url(#k-brown)"/><circle cx="-28" cy="-62" r="34" fill="url(#k-leaf)"/><circle cx="26" cy="-66" r="32" fill="url(#k-leaf)"/><circle cx="0" cy="-96" r="40" fill="url(#k-leaf)"/><circle cx="-2" cy="-62" r="30" fill="#7DCB6E"/><circle cx="0" cy="-80" r="64" fill="url(#k-shade)" opacity=".5"/>${shine(-18, -112, 14, 8, -30, 0.4)}</g>`;
const bush = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 2, 44, 6, 0.1)}<circle cx="-24" cy="-16" r="22" fill="url(#k-leaf)"/><circle cx="22" cy="-14" r="20" fill="url(#k-leaf)"/><circle cx="0" cy="-26" r="26" fill="url(#k-leaf)"/><rect x="-44" y="-18" width="86" height="20" rx="10" fill="#6CB862"/>${shine(-10, -40, 9, 5, -30, 0.4)}</g>`;
const bloom = (x, y, col = '#FF9DBD') => `<g transform="translate(${x} ${y})"><path d="M0 0V-16" stroke="#5DAE5E" stroke-width="3" stroke-linecap="round"/><circle cx="-5" cy="-19" r="5" fill="${col}"/><circle cx="5" cy="-19" r="5" fill="${col}"/><circle cx="0" cy="-25" r="5" fill="${col}"/><circle cx="0" cy="-14" r="5" fill="${col}"/><circle cx="0" cy="-19" r="3.4" fill="#FFE27A"/></g>`;
const pebble = (x, y, rx, ry, o = 1) => `<g opacity="${o}"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#k-stone)"/><ellipse cx="${x - rx * 0.3}" cy="${y - ry * 0.4}" rx="${rx * 0.35}" ry="${ry * 0.25}" fill="#fff" opacity=".55"/></g>`;
const reeds = (x, y, flip = 1) => `<g transform="translate(${x} ${y}) scale(${flip} 1)">${[[0, -190, -14], [26, -230, 6], [52, -170, 18], [-22, -150, -26], [70, -120, 30]].map(([dx, h, r]) => `<path d="M${dx} 0C${dx + r * 0.4} ${h * 0.5} ${dx + r} ${h * 0.8} ${dx + r * 1.4} ${h}C${dx + r * 0.6 + 8} ${h * 0.8} ${dx + 12} ${h * 0.5} ${dx + 14} 0Z" fill="url(#k-leaf)"/>`).join('')}<rect x="20" y="-250" width="12" height="56" rx="6" fill="url(#k-brown)" transform="rotate(4 26 -220)"/><path d="M-40 0H110V20H-40Z" fill="#7DCB6E"/></g>`;

// ── 냇가(수 1단계): 맞은편 풀밭의 넓은 바위 위에 바구니가 놓이고, 앞쪽은 맑은 여울
function brook() {
  const W = [[180, 560, 70], [520, 610, 90], [980, 590, 80], [1300, 640, 70], [760, 700, 110], [300, 720, 80], [1180, 760, 100]];
  return `<rect width="1600" height="900" fill="url(#k-sky)"/>${sun(210, 160)}
  ${cloud(420, 60, 1.1)}${cloud(980, 110, 0.8, 'k-cloud c2', 0.85)}${cloud(1300, 40, 0.9)}
  <path d="M0 300C200 228 420 246 620 286C820 326 1040 236 1280 262C1420 278 1520 292 1600 284V480H0Z" fill="url(#k-hill)"/>
  <path d="M0 330C240 290 420 300 640 322C900 348 1120 300 1600 320V480H0Z" fill="#BCE6B6" opacity=".7"/>
  ${tree(120, 380, 1.15)}${tree(300, 360, 0.9)}${tree(1470, 372, 1.2)}${tree(1330, 356, 0.85)}
  <path d="M0 356C260 330 520 352 800 342C1100 330 1350 352 1600 340V520H0Z" fill="url(#k-grass)"/>
  ${bush(560, 380, 1.1)}${bush(1290, 404, 0.9)}${bloom(470, 400)}${bloom(500, 412, '#FFC94D')}${bloom(700, 396, '#B9A6F5')}${bloom(1300, 420)}${bloom(1380, 416, '#FFC94D')}
  <g>${shadow(1025, 384, 236, 16, 0.14)}<path d="M806 306C800 284 832 270 900 268H1150C1214 268 1246 284 1242 306C1254 336 1244 374 1200 386H850C806 374 794 336 806 306Z" fill="url(#k-stone)"/><path d="M806 306C800 284 832 270 900 268H1150C1214 268 1246 284 1242 306C1254 336 1244 374 1200 386H850C806 374 794 336 806 306Z" fill="url(#k-shade)"/>
  <path d="M830 290C880 278 1170 276 1222 290C1170 298 880 300 830 290Z" fill="#fff" opacity=".45"/><path d="M820 350C860 372 960 380 1010 376C960 386 860 384 820 350Z" fill="#9FD48C" opacity=".8"/><circle cx="836" cy="352" r="10" fill="#9FD48C"/>${shine(870, 300, 26, 7, -6, 0.5)}</g>
  <path d="M0 448C200 432 420 456 640 444C860 432 1100 456 1340 442C1460 436 1540 444 1600 440V480H0Z" fill="url(#k-sand)"/>
  <path d="M0 470C200 452 420 476 640 462C860 448 1100 474 1340 458C1460 450 1540 462 1600 456V900H0Z" fill="url(#k-water)"/>
  ${W.map(([x, y, r]) => pebble(x, y + 120, r * 0.5, r * 0.22, 0.55)).join('')}${pebble(80, 820, 46, 18, 0.7)}${pebble(1520, 830, 50, 20, 0.7)}${pebble(1420, 870, 30, 12, 0.6)}
  <g fill="none" stroke="#fff" stroke-linecap="round" stroke-width="6">${W.map(([x, y, r], i) => `<path class="k-flow${i % 2 ? ' f2' : ''}" d="M${x - r} ${y}Q${x - r / 2} ${y - 9} ${x} ${y}T${x + r} ${y}" opacity=".6"/>`).join('')}</g>
  <path d="M0 470C200 452 420 476 640 462C860 448 1100 474 1340 458C1460 450 1540 462 1600 456V494C1540 500 1460 488 1340 496C1100 512 860 486 640 500C420 514 200 490 0 508Z" fill="#fff" opacity=".35"/>
  <path d="M0 900V826C110 806 250 834 380 900Z" fill="url(#k-sand)"/><path d="M1600 900V820C1490 800 1350 830 1220 900Z" fill="url(#k-sand)"/>
  ${reeds(40, 900)}${reeds(1560, 900, -1)}`;
}

// ── 모음 다리(한글 1단계): 다리 위에 서서 맞은편 난간을 본다. 난간 윗면(y≈244)이 글자 카드가 남는 선반이다
function bridge() {
  const posts = [70, 345, 620, 895, 1170, 1445].map((x) => `<g><rect x="${x}" y="250" width="44" height="178" rx="12" fill="url(#k-rail)"/><rect x="${x}" y="250" width="44" height="178" rx="12" fill="url(#k-shadeside)"/><rect x="${x + 7}" y="262" width="8" height="150" rx="4" fill="#fff" opacity=".3"/></g>`).join('');
  const planks = [[410, 452], [452, 502], [502, 562], [562, 634], [634, 718], [718, 812], [812, 912]];
  return `<rect width="1600" height="900" fill="url(#k-sky)"/>${sun(200, 160)}
  ${cloud(520, 70, 1)}${cloud(1080, 120, 0.75, 'k-cloud c2', 0.85)}${cloud(1340, 40, 0.9)}
  <path d="M0 250C180 170 380 196 560 240C740 284 960 180 1200 206C1380 226 1500 240 1600 232V430H0Z" fill="url(#k-hill)"/>
  <path d="M0 300C220 262 460 278 700 296C960 316 1220 268 1600 288V430H0Z" fill="#B2E0AC"/>
  <path d="M0 360C300 340 520 352 800 346C1100 340 1300 356 1600 348V430H0Z" fill="url(#k-sea)"/>
  <g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"><path class="k-flow" d="M140 382q20-10 40 0t40 0"/><path class="k-flow f2" d="M760 372q20-10 40 0t40 0"/><path class="k-flow" d="M1280 390q20-10 40 0t40 0"/></g>
  ${tree(230, 330, 0.7)}${tree(1360, 320, 0.75)}${tree(1480, 334, 0.6)}
  ${posts}
  <rect x="-20" y="326" width="1640" height="18" rx="9" fill="url(#k-rail)"/><rect x="-20" y="326" width="1640" height="18" rx="9" fill="url(#k-shade)"/>
  <g>${shadow(800, 276, 820, 8, 0.12)}<rect x="-20" y="238" width="1640" height="32" rx="14" fill="url(#k-rail)"/><path d="M-10 246H1610" stroke="#FFF1D6" stroke-width="5" stroke-linecap="round" opacity=".8"/></g>
  ${planks.map(([a, b], i) => `<rect x="-20" y="${a}" width="1640" height="${b - a - 4}" rx="${(b - a) * 0.2}" fill="url(#k-plank${i % 2 ? '2' : ''})"/><path d="M${120 + i * 70} ${a + (b - a) * 0.35}H${520 + i * 50}M${900 - i * 40} ${a + (b - a) * 0.6}H${1300 - i * 30}" stroke="#FFF1D6" stroke-width="${3 + i}" stroke-linecap="round" opacity=".45"/>${[0.08, 0.92].map((f) => `<circle cx="${1600 * f}" cy="${(a + b) / 2}" r="${3 + i * 0.8}" fill="#C27F45" opacity=".7"/>`).join('')}`).join('')}
  <rect x="-20" y="406" width="1640" height="14" fill="${INK}" opacity=".08"/>
  ${pot(150, 430, '#FF9DBD')}${pot(1450, 430, '#FFC94D')}`;
}
const pot = (x, y, col) => `<g transform="translate(${x} ${y})">${shadow(0, 6, 46, 7, 0.14)}${bloom(-18, -56, col)}${bloom(4, -66, '#B9A6F5')}${bloom(22, -54, col)}<path d="M-34 -50C-20 -70 20 -70 34 -50Z" fill="url(#k-leaf)"/><path d="M-36 -52H36L28 4H-28Z" fill="url(#k-coral)"/><path d="M-36 -52H36L28 4H-28Z" fill="url(#k-shade)"/><rect x="-40" y="-58" width="80" height="14" rx="7" fill="#FF9A8B"/>${shine(-20, -30, 5, 14, 8, 0.4)}</g>`;

// ── 놀이터 판(1000×560, K09 숨은 글자 찾기): 미끄럼틀 · 그네 · 모래밭 · 나무. 글자 모양 놀이 기구는 그 위에 따로 얹힌다(자리는 아래 반 여섯 곳)
export function playground() {
  return `<rect width="1000" height="560" rx="36" fill="url(#k-sky)"/>${cloud(120, 40, 0.7)}${cloud(640, 60, 0.6, 'k-cloud c2', 0.85)}
  <path d="M0 230C160 196 320 206 500 224C680 242 840 200 1000 214V560H0Z" fill="url(#k-hill)"/>
  <path d="M0 270C200 250 400 258 600 268C780 276 900 256 1000 262V560H0Z" fill="url(#k-grass)"/>
  ${tree(70, 268, 0.9)}${tree(930, 262, 0.95)}${bush(250, 270, 0.7)}${bush(760, 268, 0.6)}
  <ellipse cx="500" cy="452" rx="420" ry="88" fill="url(#k-sand)"/><ellipse cx="500" cy="452" rx="420" ry="88" fill="url(#k-shade)" opacity=".35"/>
  <g transform="translate(140 300)">${shadow(60, 6, 80, 8, 0.12)}<path d="M0 0L10 -110H30L20 0Z" fill="url(#k-wood)"/><path d="M14 -100H40M12 -76H38M10 -52H36M8 -28H34" stroke="#B07A4F" stroke-width="6" stroke-linecap="round"/>
    <path d="M30 -112C70 -112 90 -60 150 -10L160 2H138C96 -40 74 -90 30 -92Z" fill="url(#k-coral)"/><path d="M30 -112C70 -112 90 -60 150 -10L160 2H138C96 -40 74 -90 30 -92Z" fill="url(#k-shade)"/>${shine(64, -96, 22, 5, 30, 0.5)}</g>
  <g transform="translate(800 300)">${shadow(0, 6, 90, 8, 0.12)}<path d="M-80 0L-60 -130M80 0L60 -130M-70 -128H70" fill="none" stroke="url(#k-grape)" stroke-width="10" stroke-linecap="round"/>
    <path d="M-30 -126V-40M10 -126V-40" stroke="#9A8CD8" stroke-width="3"/><rect x="-40" y="-44" width="60" height="12" rx="6" fill="url(#k-gold)"/>${shine(-56, -110, 4, 14, 10, 0.45)}</g>
  ${bloom(330, 290, '#FF9DBD')}${bloom(360, 300, '#FFD25E')}${bloom(640, 296, '#A890F5')}${pebble(220, 520, 22, 9, 0.8)}${pebble(800, 528, 26, 10, 0.8)}
  <rect x="6" y="6" width="988" height="548" rx="32" fill="none" stroke="#fff" stroke-width="10" opacity=".8"/>`;
}
export const playgroundUrl = () => cache.pg || (cache.pg = url(svg(playground(), 1000, 560, { defs: true })));
// 숨은 글자 모양의 자리(판 안의 % · 가운데 x · 바닥 y)
export const HIDE_SPOTS = [[17, 62], [38, 58], [60, 58], [82, 62], [28, 92], [72, 92]];
// ── 놀이 마을 언덕길(영어 1구간): 뒤에 알록달록한 작은 집들, 앞은 굽이진 언덕길. 수레와 풍선이 길 위에서 움직인다(아래 반)
const house = (x, y, s, wall, roof) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 4, 70, 8, 0.1)}<rect x="-56" y="-86" width="112" height="90" rx="10" fill="${wall}"/><rect x="-56" y="-86" width="112" height="90" rx="10" fill="url(#k-shade)"/>`
  + `<path d="M-70 -80L0 -140L70 -80Z" fill="${roof}"/><path d="M-70 -80L0 -140L70 -80Z" fill="url(#k-shade)"/><rect x="-14" y="-40" width="28" height="44" rx="12" fill="#B07A4F"/><rect x="-44" y="-66" width="22" height="20" rx="5" fill="#E6F6FF"/><rect x="22" y="-66" width="22" height="20" rx="5" fill="#E6F6FF"/>${shine(-36, -76, 12, 3, -10, 0.5)}</g>`;
function hill() {
  return `<rect width="1600" height="900" fill="url(#k-sky)"/>${sun(1380, 150)}${cloud(260, 70, 1)}${cloud(760, 110, 0.8, 'k-cloud c2', 0.85)}${cloud(1080, 40, 0.9)}
  <path d="M0 330C220 250 420 270 640 300C880 334 1100 250 1360 270C1480 280 1560 296 1600 300V900H0Z" fill="url(#k-hill)"/>
  ${house(180, 340, 0.9, 'url(#k-pink)', 'url(#k-coral)')}${house(420, 318, 0.75, 'url(#k-skyball)', 'url(#k-grape)')}${house(1180, 312, 0.8, 'url(#k-gold)', 'url(#k-red)')}${house(1420, 336, 0.95, 'url(#k-mint)', 'url(#k-coral)')}
  ${tree(640, 332, 0.9)}${tree(930, 318, 0.75)}${bush(300, 360, 0.7)}${bush(1300, 356, 0.6)}
  <path d="M0 420C300 380 560 400 820 420C1100 442 1340 400 1600 410V900H0Z" fill="url(#k-grass)"/>
  <path d="M-40 900C120 760 300 640 560 600C860 556 1140 600 1340 520C1460 474 1560 470 1640 470V560C1560 560 1480 570 1380 610C1160 700 880 660 600 700C360 734 220 800 160 900Z" fill="url(#k-sand)"/>
  <path d="M-40 900C120 760 300 640 560 600C860 556 1140 600 1340 520C1460 474 1560 470 1640 470V560C1560 560 1480 570 1380 610C1160 700 880 660 600 700C360 734 220 800 160 900Z" fill="url(#k-shade)" opacity=".35"/>
  <path d="M60 860C220 730 380 660 580 650C860 630 1140 640 1380 566C1480 536 1560 520 1620 516" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="40 34" stroke-linecap="round" opacity=".6"/>
  ${bloom(240, 470, '#FF9DBD')}${bloom(1000, 480, '#FFD25E')}${bloom(1460, 640, '#A890F5')}${bloom(760, 820, '#FF9DBD')}${pebble(1180, 800, 30, 12, 0.9)}${pebble(420, 560, 22, 9, 0.8)}`;
}
// 놀이 마을 마당(영어 묶음 1 · 동물): 작은 집 · 흰 울타리 · 넓은 풀밭. 동물이 설 앞마당을 비워 둔다
const picket = (x, y, h = 120) => `<path d="M${x - 15} ${y}V${y - h + 14}Q${x} ${y - h - 8} ${x + 15} ${y - h + 14}V${y}Z" fill="url(#k-cream)"/><path d="M${x - 15} ${y}V${y - h + 14}Q${x} ${y - h - 8} ${x + 15} ${y - h + 14}V${y}Z" fill="url(#k-shadeside)" opacity=".8"/>`;
const tuft = (x, y, s = 1) => `<path d="M${x - 14 * s} ${y}Q${x - 12 * s} ${y - 20 * s} ${x - 6 * s} ${y - 26 * s}Q${x - 4 * s} ${y - 12 * s} ${x} ${y - 32 * s}Q${x + 4 * s} ${y - 12 * s} ${x + 8 * s} ${y - 24 * s}Q${x + 12 * s} ${y - 12 * s} ${x + 14 * s} ${y}Z" fill="#6CC07E" opacity=".75"/>`;
function village() {
  const posts = []; for (let x = 30; x < 1600; x += 108) posts.push(picket(x, 512));
  return `<rect width="1600" height="900" fill="url(#k-sky)"/>${sun(1390, 136)}${cloud(230, 56, 1)}${cloud(800, 96, 0.8, 'k-cloud c2', 0.85)}${cloud(1120, 30, 0.7)}
  <path d="M0 372C240 300 460 318 700 342C940 366 1180 300 1600 332V600H0Z" fill="url(#k-hill)"/>
  ${tree(1150, 404, 1.25)}${tree(1490, 410, 1)}${bush(980, 420, 0.9)}${bush(640, 424, 0.7)}
  ${house(300, 470, 1.85, 'url(#k-pink)', 'url(#k-coral)')}
  <path d="M0 452C300 424 620 436 900 448C1180 460 1400 440 1600 446V900H0Z" fill="url(#k-grass)"/>
  <rect x="-10" y="420" width="1620" height="18" rx="9" fill="url(#k-cream)"/><rect x="-10" y="466" width="1620" height="18" rx="9" fill="url(#k-cream)"/><rect x="-10" y="474" width="1620" height="10" rx="5" fill="${'#3B3355'}" opacity=".08"/>
  ${posts.join('')}
  <path d="M0 540C320 514 700 530 1000 538C1260 544 1440 530 1600 534V900H0Z" fill="url(#k-grass2)"/>
  <path d="M0 540C320 514 700 530 1000 538C1260 544 1440 530 1600 534V900H0Z" fill="url(#k-shade)" opacity=".3"/>
  <ellipse cx="800" cy="742" rx="640" ry="120" fill="#fff" opacity=".1"/>
  ${pebble(304, 548, 34, 12, 0.9)}${pebble(350, 590, 30, 11, 0.85)}${pebble(300, 632, 28, 10, 0.8)}
  ${tuft(120, 600)}${tuft(1500, 610, 1.1)}${tuft(1020, 566, 0.8)}${tuft(560, 572, 0.7)}${tuft(1330, 840, 1.2)}${tuft(700, 868, 1)}
  ${bloom(180, 566, '#FF9DBD')}${bloom(1240, 572, '#FFD25E')}${bloom(1460, 700, '#A890F5')}${bloom(860, 560, '#FF9DBD')}${bloom(480, 850, '#FFD25E')}${bloom(1100, 860, '#FF9DBD')}`;
}
export const SCENES = { brook, bridge, hill, village };
export const scene = (name) => (SCENES[name] || brook)();
export const sceneSvg = (name, o = {}) => svg(scene(name), 1600, 900, o);
const cache = {};
export const sceneUrl = (name) => cache[name] || (cache[name] = url(svg(scene(name), 1600, 900, { defs: true, style: '.k-cloud{animation:d 70s linear infinite}.c2{animation-duration:96s;animation-delay:-40s}@keyframes d{from{transform:translateX(-14%)}to{transform:translateX(110%)}}.k-flow{animation:f 6s ease-in-out infinite}.f2{animation-delay:-3s}@keyframes f{0%,100%{transform:translateX(0);opacity:.5}50%{transform:translateX(26px);opacity:.85}}@media (prefers-reduced-motion:reduce){*{animation:none!important}}' })));
// 장면의 하늘 · 땅 색(무대가 16:9 보다 길쭉하거나 납작할 때 남는 자리를 채운다)
export const EDGE = { brook: ['#9ED6FF', '#62BDE2'], bridge: ['#9ED6FF', '#CF8F52'], hill: ['#9ED6FF', '#7CCB7E'], village: ['#9ED6FF', '#6CC07E'] };
export { cloud, sun, tree, bush, bloom, pebble };
