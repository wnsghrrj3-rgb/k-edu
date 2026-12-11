// 차시 밖의 바탕과 그림: 내 마당(바다 위 섬 셋) · 풀밭(알 고르기 · 꽃밭) · 섬 지도의 구간(위에서 본 섬 조각과 굽은 길) · 이름 풍선 · 차시 자리
// 모두 1600×900(무대 16:9). 그림자 · 그늘 · 빛이 있다(검정 · 이모지 없음).
import { INK, svg, url, shadow, shine } from './defs.js';
import { cloud, sun, tree, bush, bloom, pebble } from './scenes.js';

// ── 내 마당: 위는 하늘, 가운데 바다(섬이 떠 있는 자리 y 250~640), 아래 풀밭 언덕(단짝 · 책이 서는 자리)
export function yard() {
  return `<rect width="1600" height="900" fill="url(#k-sky)"/>${sun(1440, 160)}
  ${cloud(160, 70, 0.9)}${cloud(640, 40, 1.1, 'k-cloud c2', 0.85)}${cloud(1080, 90, 0.8)}
  <path d="M0 250C300 238 600 246 800 242C1000 238 1300 246 1600 240V720H0Z" fill="url(#k-sea)"/>
  <path d="M0 250C300 238 600 246 800 242C1000 238 1300 246 1600 240V262C1300 268 1000 258 800 264C600 270 300 260 0 272Z" fill="#fff" opacity=".4"/>
  <g fill="none" stroke="#fff" stroke-linecap="round" stroke-width="5" opacity=".55">${[[120, 330], [460, 300], [900, 320], [1250, 296], [1500, 360], [300, 560], [760, 600], [1180, 580], [1450, 620], [80, 470]].map(([x, y], i) => `<path class="k-flow${i % 2 ? ' f2' : ''}" d="M${x - 40} ${y}q20-9 40 0t40 0"/>`).join('')}</g>
  <path d="M0 700C220 650 420 690 640 676C900 660 1080 700 1300 672C1440 656 1540 668 1600 664V900H0Z" fill="url(#k-sand)"/>
  <path d="M0 728C220 684 420 718 640 706C900 692 1080 726 1300 702C1440 688 1540 698 1600 694V900H0Z" fill="url(#k-grass)"/>
  <path d="M0 800C300 770 600 800 900 786C1200 772 1400 796 1600 784V900H0Z" fill="url(#k-grass2)" opacity=".8"/>
  ${bush(70, 772, 0.9)}${bush(1530, 768, 0.8)}${bloom(380, 760)}${bloom(410, 772, '#FFC94D')}${bloom(1180, 758, '#B9A6F5')}${bloom(1220, 770)}${bloom(820, 840, '#FFC94D')}${bloom(980, 852)}`;
}
// ── 풀밭: 알 고르기 · 꽃밭. 앞쪽이 넓은 풀밭(y 420~900)
export function meadow() {
  return `<rect width="1600" height="900" fill="url(#k-sky)"/>${sun(220, 160)}${cloud(520, 60, 1)}${cloud(1100, 100, 0.85, 'k-cloud c2', 0.85)}
  <path d="M0 360C240 300 480 320 720 350C960 380 1200 300 1600 330V520H0Z" fill="url(#k-hill)"/>
  ${tree(140, 420, 1.1)}${tree(1460, 410, 1.15)}${tree(1300, 400, 0.8)}
  <path d="M0 420C300 392 600 412 900 404C1200 396 1400 414 1600 406V900H0Z" fill="url(#k-grass)"/>
  <path d="M0 640C300 610 600 640 900 626C1200 612 1400 636 1600 624V900H0Z" fill="url(#k-grass2)" opacity=".7"/>
  ${bush(330, 450, 1)}${bush(1180, 448, 0.9)}${bloom(260, 470)}${bloom(560, 480, '#FFC94D')}${bloom(1040, 470, '#B9A6F5')}${bloom(1380, 486)}${bloom(120, 860, '#FFC94D')}${bloom(1500, 850)}`;
}
// ── 섬 지도의 구간: 바다 위 섬 조각을 위에서 본다. 길은 왼쪽 아래에서 오른쪽 위로 굽이친다
//   자리 열 개 + 끝의 큰 놀이 자리. 자리의 무대 % 좌표를 돌려준다(화면이 그 위에 단추를 놓는다)
export const SLOTS = [[12, 80], [24, 74], [33, 62], [26, 49], [37, 38], [50, 44], [60, 57], [71, 62], [79, 50], [74, 36], [86, 22]];      // 마지막이 큰 놀이
const P = (i) => [SLOTS[i][0] * 16, SLOTS[i][1] * 9];
function road(upTo = SLOTS.length - 1) {
  let d = `M${P(0)[0] - 120} ${P(0)[1] + 60}L${P(0)[0]} ${P(0)[1]}`;
  for (let i = 1; i <= upTo; i++) { const [x0, y0] = P(i - 1), [x1, y1] = P(i), mx = (x0 + x1) / 2, my = (y0 + y1) / 2; d += `Q${x0 + (mx - x0) * 0.9} ${y0 + (my - y0) * 0.3} ${mx} ${my}T${x1} ${y1}`; }
  return d;
}
const SCENE_DECOR = {
  brook: `<path d="M360 0C420 160 300 300 420 430C520 540 470 700 560 900" fill="none" stroke="url(#k-water)" stroke-width="70" stroke-linecap="round" opacity=".9"/><path d="M360 0C420 160 300 300 420 430C520 540 470 700 560 900" fill="none" stroke="#fff" stroke-width="10" stroke-dasharray="40 60" opacity=".45"/>${pebble(430, 400, 26, 12)}${pebble(480, 640, 22, 10)}`,
  bridge: `<path d="M1180 900C1140 760 1240 640 1180 520C1120 400 1220 300 1160 160" fill="none" stroke="url(#k-water)" stroke-width="80" stroke-linecap="round" opacity=".9"/><rect x="1100" y="470" width="160" height="56" rx="12" fill="url(#k-plank)"/><path d="M1100 480H1260M1100 516H1260" stroke="#B9844C" stroke-width="4" opacity=".6"/>`,
};
// upTo: 길을 어느 자리까지 그릴지(만든 차시까지만. 그 끝에 「공사 중」 팻말이 따로 선다)
export function islandMap(sceneName = 'brook', upTo = SLOTS.length - 1) {
  const r = road(upTo);
  return `<rect width="1600" height="900" fill="url(#k-sea)"/>
  <g fill="none" stroke="#fff" stroke-linecap="round" stroke-width="5" opacity=".5">${[[90, 90], [1500, 120], [80, 400], [1540, 520], [140, 860], [1460, 860], [800, 40]].map(([x, y], i) => `<path class="k-flow${i % 2 ? ' f2' : ''}" d="M${x - 40} ${y}q20-9 40 0t40 0"/>`).join('')}</g>
  <path d="M110 760C40 640 90 460 200 360C320 250 420 110 640 90C860 70 1040 60 1240 100C1420 136 1540 220 1530 380C1520 520 1450 640 1340 740C1200 860 900 870 640 860C400 852 180 860 110 760Z" fill="url(#k-sand)"/>
  <path d="M150 740C90 630 130 470 230 380C340 280 440 150 650 128C860 108 1030 100 1230 138C1400 170 1500 240 1492 380C1484 510 1420 620 1320 710C1190 822 900 830 650 822C420 814 210 826 150 740Z" fill="url(#k-grass)"/>
  <path d="M150 740C90 630 130 470 230 380C340 280 440 150 650 128C860 108 1030 100 1230 138C1400 170 1500 240 1492 380C1484 510 1420 620 1320 710C1190 822 900 830 650 822C420 814 210 826 150 740Z" fill="url(#k-shade)" opacity=".35"/>
  ${SCENE_DECOR[sceneName] || ''}
  ${tree(250, 470, 0.8)}${tree(1420, 420, 0.9)}${tree(980, 230, 0.7)}${tree(420, 220, 0.7)}${bush(700, 780, 0.8)}${bush(1300, 720, 0.7)}${bush(560, 330, 0.7)}
  ${bloom(330, 600)}${bloom(860, 520, '#FFC94D')}${bloom(1100, 760, '#B9A6F5')}${bloom(640, 640)}${bloom(1240, 300, '#FFC94D')}
  <path d="${r}" fill="none" stroke="#C99B62" stroke-width="64" stroke-linecap="round" stroke-linejoin="round" opacity=".55" transform="translate(0 6)"/>
  <path d="${r}" fill="none" stroke="url(#k-sand)" stroke-width="58" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="${r}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 28" opacity=".7"/>`;
}

// ── 차시 자리(120×120): done 금빛 · today 산호 · locked 연보라 · sprout 새싹 자리 · boss 포도색 큰 자리(퍼즐 조각)
const disc = (fill, r = 44) => `<ellipse cx="60" cy="${60 + r * 0.52}" rx="${r}" ry="${r * 0.32}" fill="${INK}" opacity=".14"/><ellipse cx="60" cy="${66}" rx="${r}" ry="${r * 0.62}" fill="${fill}"/><ellipse cx="60" cy="${66}" rx="${r}" ry="${r * 0.62}" fill="url(#k-shade)" opacity=".6"/><ellipse cx="60" cy="${60}" rx="${r}" ry="${r * 0.62}" fill="${fill}"/>${shine(44, 50, r * 0.3, r * 0.12, -12, 0.6)}`;
export const slot = (kind) => ({
  done: disc('url(#k-gold)'), today: disc('url(#k-coral)'), locked: disc('url(#k-stone)') + `<ellipse cx="60" cy="60" rx="44" ry="27" fill="#fff" opacity=".35"/>`, sprout: disc('url(#k-mint)'),
  boss: disc('url(#k-grape)', 52), bosslocked: disc('url(#k-stone)', 52),
}[kind] || disc('#E3DEF7'));

// ── 이름 풍선(소리 이름 여덟). 글자 대신 풍선마다 색과 작은 그림이 다르다
const NAME_ART = {
  토리: `<g transform="translate(60 52) scale(.5)"><ellipse cx="0" cy="12" rx="30" ry="34" fill="url(#k-brown)"/><path d="M-34 -6C-34 -30 34 -30 34 -6C20 2 -20 2 -34 -6Z" fill="#8A5A32"/><path d="M0 -24V-38" stroke="#8A5A32" stroke-width="6" stroke-linecap="round"/></g>`,
  몽글: `<g fill="#fff" opacity=".9"><circle cx="50" cy="56" r="13"/><circle cx="70" cy="48" r="9"/><circle cx="68" cy="66" r="6"/></g>`,
  새싹: `<path d="M60 74V54" stroke="#3E9E52" stroke-width="5" stroke-linecap="round"/><path d="M60 58C48 42 36 46 34 54C44 62 54 62 60 58Z" fill="#7DD36F"/><path d="M60 54C72 38 86 42 88 50C78 60 66 60 60 54Z" fill="#B6E89A"/>`,
  콩이: `<ellipse cx="60" cy="56" rx="17" ry="13" fill="#7DCB6E"/><ellipse cx="54" cy="52" rx="5" ry="3" fill="#fff" opacity=".6"/>`,
  별이: `<path d="M60 36L66 50L81 51L69 60L73 75L60 66L47 75L51 60L39 51L54 50Z" fill="#FFE27A"/>`,
  구름: `<g fill="#fff"><circle cx="48" cy="60" r="11"/><circle cx="62" cy="52" r="14"/><circle cx="75" cy="61" r="10"/><rect x="46" y="58" width="32" height="12" rx="6"/></g>`,
  보리: `<path d="M60 78V40" stroke="#C99B2E" stroke-width="4" stroke-linecap="round"/>${[44, 52, 60].map((y) => `<ellipse cx="53" cy="${y}" rx="4" ry="7" transform="rotate(-30 53 ${y})" fill="#F4C95D"/><ellipse cx="67" cy="${y}" rx="4" ry="7" transform="rotate(30 67 ${y})" fill="#F4C95D"/>`).join('')}`,
  달이: `<path d="M70 38C56 40 48 52 50 64C52 76 64 82 76 78C64 76 58 66 60 56C62 46 66 42 70 38Z" fill="#FFE27A"/>`,
};
const BALLOON_COL = { 토리: 'url(#k-coral)', 몽글: 'url(#k-skyball)', 새싹: 'url(#k-mint)', 콩이: 'url(#k-gold)', 별이: 'url(#k-grape)', 구름: 'url(#k-pink)', 보리: 'url(#k-red)', 달이: 'url(#k-tori)' };
export function balloon(name) {
  const f = BALLOON_COL[name] || 'url(#k-coral)';
  return `${shadow(60, 157, 16, 2.5, 0.12)}<path d="M60 112C58 128 66 140 60 156" fill="none" stroke="#A69DC2" stroke-width="2.5"/><path d="M54 106L66 106L62 98H58Z" fill="${f}"/>`
    + `<ellipse cx="60" cy="58" rx="42" ry="50" fill="${f}"/><ellipse cx="60" cy="58" rx="42" ry="50" fill="url(#k-shade)" opacity=".55"/>${shine(42, 32, 10, 16, 24, 0.6)}${NAME_ART[name] || ''}`;
}
export const balloonSvg = (name, o = {}) => svg(balloon(name), 120, 160, o);
export const placeUrl = (name) => url(svg(name === 'yard' ? yard() : name === 'meadow' ? meadow() : islandMap(...((n) => [n[0], n[1] == null ? undefined : +n[1]])(name.split('@'))), 1600, 900, { defs: true, style: '.k-cloud{animation:d 70s linear infinite}.c2{animation-duration:96s;animation-delay:-40s}@keyframes d{from{transform:translateX(-120px)}to{transform:translateX(160px)}}.k-flow{animation:f 3.6s ease-in-out infinite}.f2{animation-delay:-1.8s}@keyframes f{50%{transform:translateX(18px)}}' }));

// ── 「공사 중」 팻말(120×150): 나무 말뚝에 걸린 판, 판에는 삽을 든 단짝(작은 콩꼴)과 줄무늬. 길이 끝나는 자리에 하나만 선다(누르는 곳이 아니다)
export function workSign() {
  return `${shadow(60, 142, 34, 6, 0.16)}<path d="M54 140V70H66V140Z" fill="url(#k-brown)"/><path d="M58 140V70" stroke="#fff" stroke-width="2" opacity=".25"/>`
    + `<rect x="14" y="24" width="92" height="64" rx="12" fill="url(#k-plank)"/><rect x="14" y="24" width="92" height="64" rx="12" fill="url(#k-shade)" opacity=".35"/>`
    + `<rect x="22" y="74" width="76" height="8" rx="4" fill="#FFC94D"/>${[0, 1, 2, 3].map((i) => `<path d="M${30 + i * 18} 74L${24 + i * 18} 82H${30 + i * 18}L${36 + i * 18} 74Z" fill="#FF8A6B" opacity=".85"/>`).join('')}`
    + `<g transform="translate(48 52)"><ellipse cx="0" cy="4" rx="13" ry="15" fill="url(#k-mint)"/><circle cx="-4" cy="0" r="2.2" fill="#3B3355"/><circle cx="4" cy="0" r="2.2" fill="#3B3355"/><path d="M-4 7Q0 10 4 7" stroke="#3B3355" stroke-width="1.8" fill="none" stroke-linecap="round"/>`
    + `<path d="M-12 -9Q0 -20 12 -9Z" fill="#FFC94D"/><rect x="-13" y="-10" width="26" height="4" rx="2" fill="#F4A93A"/></g>`
    + `<g transform="translate(74 50) rotate(18)"><rect x="-2" y="-18" width="4" height="26" rx="2" fill="#B9844C"/><path d="M-8 6H8L6 20Q0 25 -6 20Z" fill="url(#k-stone)"/></g>${shine(30, 32, 10, 4, -8, 0.5)}`;
}
