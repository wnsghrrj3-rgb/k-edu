// 영어 섬의 동물 넷(개 · 고양이 · 오리 · 토끼) — 놀이 마을 마당에서 걷고 · 뛰고 · 제 소리를 낸다.
// 그림 칸 240×220, 바닥 y=208. 모두 오른쪽을 보고 선다(왼쪽으로 걸을 때는 화면에서 뒤집는다).
// 움직이는 조각의 이름: a-tail(꼬리) · a-leg a-l1 / a-l2(번갈아 딛는 다리) · a-head(머리) · a-ear(귀) · a-wing(날개) · a-nose(코) · a-m0(다문 입) · a-m1(벌린 입 — 소리 낼 때만 보인다)
// 몸짓은 진행기의 lesson.css 가 겉 단추의 class(walk · hop · speak · sit)로 바꾼다. 그림만 따로 쓸 때(섬 지도 · 도감)는 가만히 선 모습이다.
import { INK, shadow, shine } from './defs.js';

const eye = (x, y, r = 7) => `<g class="a-eye"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${(r * 1.15).toFixed(1)}" fill="${INK}"/><circle cx="${(x - r * 0.3).toFixed(1)}" cy="${(y - r * 0.42).toFixed(1)}" r="${(r * 0.38).toFixed(1)}" fill="#fff"/></g>`;
const cheek = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="6" fill="#FF8FA3" opacity=".55"/>`;
const ell = (cx, cy, rx, ry, fill, extra = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"${extra}/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#k-shade)"${extra}/>`;
const leg = (cls, x, y, w, h, fill, paw = '#FFF4DE') => `<g class="a-leg ${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="${fill}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="url(#k-shade)"/><ellipse cx="${x + w / 2}" cy="${y + h - 5}" rx="${w / 2}" ry="6" fill="${paw}" opacity=".9"/></g>`;
const smile = (x, y) => `<path class="a-m0" d="M${x - 12} ${y}Q${x - 6} ${y + 8} ${x} ${y}Q${x + 6} ${y + 8} ${x + 12} ${y}" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`;
const open = (x, y, w = 13, h = 20) => `<g class="a-m1" display="none"><path d="M${x - w} ${y}Q${x} ${y + h} ${x + w} ${y}Z" fill="#E8584A"/><ellipse cx="${x}" cy="${y + h * 0.5}" rx="${w * 0.5}" ry="${h * 0.26}" fill="#FF9DBD"/></g>`;

function dog() {
  return shadow(118, 208, 74, 9, 0.12)
    + `<g class="a-tail"><path d="M64 158C40 152 28 128 36 102C50 108 62 124 74 142Z" fill="url(#k-brown)"/><path d="M40 108C46 116 52 124 60 132" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".3"/></g>`
    + leg('a-l2', 74, 158, 24, 48, 'url(#k-brown)') + leg('a-l1', 136, 158, 24, 48, 'url(#k-brown)')
    + ell(112, 150, 60, 42, 'url(#k-wood)') + `<ellipse cx="112" cy="170" rx="40" ry="19" fill="#FFF4DE" opacity=".85"/><ellipse cx="82" cy="132" rx="20" ry="13" fill="url(#k-brown)" opacity=".75"/>`
    + leg('a-l1', 90, 162, 26, 46, 'url(#k-wood)') + leg('a-l2', 150, 162, 26, 46, 'url(#k-wood)')
    + `<g class="a-head"><ellipse cx="122" cy="88" rx="16" ry="31" transform="rotate(22 122 88)" fill="url(#k-brown)"/>`
    + ell(162, 92, 52, 50, 'url(#k-wood)')
    + `<path d="M132 132C146 142 172 144 190 136" fill="none" stroke="#F7685A" stroke-width="9" stroke-linecap="round"/><circle cx="160" cy="144" r="7" fill="url(#k-gold)"/>`
    + `<g class="a-ear"><ellipse cx="206" cy="84" rx="16" ry="33" transform="rotate(-16 206 84)" fill="url(#k-brown)"/><ellipse cx="206" cy="84" rx="16" ry="33" transform="rotate(-16 206 84)" fill="url(#k-shade)" opacity=".6"/></g>`
    + `<ellipse cx="186" cy="84" rx="17" ry="19" fill="url(#k-brown)" opacity=".5"/><ellipse cx="170" cy="112" rx="27" ry="20" fill="#FFF4DE"/>`
    + open(170, 114) + smile(170, 116)
    + `<g class="a-nose"><ellipse cx="170" cy="103" rx="9" ry="6.5" fill="${INK}"/><ellipse cx="167" cy="101" rx="3" ry="1.8" fill="#fff" opacity=".8"/></g>`
    + eye(146, 88) + eye(187, 86) + cheek(132, 106) + cheek(203, 104) + shine(140, 62, 15, 8) + `</g>`;
}

function cat() {
  const stripe = '#8F86B4';
  return shadow(116, 208, 70, 9, 0.12)
    + `<g class="a-tail"><path d="M68 170C36 168 20 138 28 106C32 90 50 86 54 100C46 126 58 144 80 152Z" fill="url(#k-stone)"/><path d="M31 114Q41 109 51 114M32 132Q43 128 54 134" fill="none" stroke="${stripe}" stroke-width="5" stroke-linecap="round" opacity=".6"/></g>`
    + leg('a-l2', 76, 160, 22, 46, 'url(#k-stone)', '#fff') + leg('a-l1', 134, 160, 22, 46, 'url(#k-stone)', '#fff')
    + ell(110, 152, 56, 40, 'url(#k-stone)') + `<ellipse cx="112" cy="172" rx="36" ry="17" fill="#fff" opacity=".85"/><path d="M84 116Q88 126 86 136M102 112Q106 123 104 134M120 113Q124 123 122 133" fill="none" stroke="${stripe}" stroke-width="5" stroke-linecap="round" opacity=".55"/>`
    + leg('a-l1', 90, 164, 24, 44, 'url(#k-stone)', '#fff') + leg('a-l2', 146, 164, 24, 44, 'url(#k-stone)', '#fff')
    + `<g class="a-head"><g class="a-ear"><path d="M140 62L112 22L108 76Z" fill="url(#k-stone)"/><path d="M134 62L118 38L116 68Z" fill="#FF9DBD"/></g>`
    + `<g class="a-ear"><path d="M186 60L214 20L218 76Z" fill="url(#k-stone)"/><path d="M192 60L208 36L210 68Z" fill="#FF9DBD"/></g>`
    + ell(162, 96, 52, 48, 'url(#k-stone)')
    + `<path d="M150 54Q152 64 150 72M162 51V70M174 54Q172 64 174 72" fill="none" stroke="${stripe}" stroke-width="4.5" stroke-linecap="round" opacity=".55"/>`
    + `<ellipse cx="152" cy="114" rx="14" ry="11" fill="#fff" opacity=".95"/><ellipse cx="174" cy="114" rx="14" ry="11" fill="#fff" opacity=".95"/>`
    + `<path d="M136 110H112M136 117L114 124M190 110H214M190 117L212 124" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" opacity=".4"/>`
    + open(163, 114, 10, 17) + smile(163, 115)
    + `<path class="a-nose" d="M157 104H169L163 111Z" fill="#FF7E9A"/>`
    + eye(142, 94) + eye(184, 94) + cheek(128, 110) + cheek(198, 110) + shine(140, 68, 14, 7) + `</g>`;
}

function duck() {
  const foot = (cls, x) => `<g class="a-leg ${cls}"><path d="M${x} 178V199" stroke="#F0A52C" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M${x - 16} 202C${x - 8} 192 ${x + 12} 192 ${x + 20} 202C${x + 10} 209 ${x - 8} 209 ${x - 16} 202Z" fill="url(#k-gold)"/></g>`;
  return shadow(118, 208, 60, 8, 0.12)
    + foot('a-l1', 100) + foot('a-l2', 136)
    + `<g class="a-tail"><path d="M72 152C52 148 40 132 42 112C58 118 72 130 84 142Z" fill="url(#k-duck)"/><path d="M72 152C52 148 40 132 42 112C58 118 72 130 84 142Z" fill="url(#k-shade)" opacity=".6"/></g>`
    + ell(116, 150, 56, 40, 'url(#k-duck)') + `<ellipse cx="124" cy="170" rx="34" ry="15" fill="#FFFBE0" opacity=".7"/>`
    + `<g class="a-wing"><path d="M82 142C96 126 126 128 140 144C130 168 98 172 82 142Z" fill="#F5BC3A" opacity=".8"/><path d="M94 144C104 136 120 137 128 146" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/></g>`
    + `<g class="a-head"><path d="M152 50C150 40 158 34 164 40C168 34 178 38 174 48Z" fill="#F5BC3A"/>`
    + ell(162, 92, 46, 45, 'url(#k-duck)')
    + `<g class="a-m0"><path d="M192 94C208 90 224 96 228 104C218 114 200 116 190 110Z" fill="#FF9A3D"/><path d="M192 94C208 90 224 96 228 104C218 114 200 116 190 110Z" fill="url(#k-shade)" opacity=".7"/><path d="M196 104H222" stroke="#E07A1F" stroke-width="2.4" stroke-linecap="round"/></g>`
    + `<g class="a-m1" display="none"><path d="M192 90C208 80 224 82 230 90C220 98 202 100 190 100Z" fill="#FF9A3D"/><path d="M190 106C202 106 218 110 226 118C214 126 198 122 188 114Z" fill="#F08A2A"/><path d="M192 100C204 100 214 104 220 110C208 112 198 110 190 106Z" fill="#E8584A"/></g>`
    + eye(172, 84) + cheek(176, 106) + shine(142, 66, 13, 7) + `</g>`;
}

function rabbit() {
  const ear = (cx, rot) => `<g class="a-ear"><ellipse cx="${cx}" cy="40" rx="14" ry="42" transform="rotate(${rot} ${cx} 40)" fill="url(#k-white)"/><ellipse cx="${cx}" cy="40" rx="14" ry="42" transform="rotate(${rot} ${cx} 40)" fill="url(#k-shade)" opacity=".5"/><ellipse cx="${cx + 1}" cy="44" rx="6.5" ry="29" transform="rotate(${rot} ${cx + 1} 44)" fill="#FFC2D4"/></g>`;
  return shadow(114, 208, 68, 9, 0.12)
    + `<g class="a-tail"><circle cx="58" cy="164" r="17" fill="url(#k-white)"/><circle cx="53" cy="158" r="5" fill="#fff" opacity=".9"/></g>`
    + leg('a-l2', 132, 164, 20, 42, 'url(#k-white)', '#fff')
    + ell(108, 154, 54, 42, 'url(#k-white)') + `<ellipse cx="112" cy="172" rx="32" ry="16" fill="#fff" opacity=".9"/>`
    + `<g class="a-leg a-l2"><ellipse cx="92" cy="198" rx="30" ry="11" fill="url(#k-white)"/><ellipse cx="92" cy="198" rx="30" ry="11" fill="url(#k-shade)" opacity=".7"/></g>`
    + leg('a-l1', 146, 166, 22, 42, 'url(#k-white)', '#fff')
    + `<g class="a-head">` + ear(140, -9) + ear(182, 11)
    + ell(162, 106, 48, 44, 'url(#k-white)')
    + `<ellipse cx="163" cy="122" rx="17" ry="12" fill="#fff"/>`
    + open(163, 122, 8, 14) + smile(163, 122)
    + `<ellipse class="a-nose" cx="163" cy="114" rx="6" ry="4.6" fill="#FF7E9A"/>`
    + eye(143, 102) + eye(184, 102) + cheek(128, 118) + cheek(198, 118) + shine(142, 80, 13, 7) + `</g>`;
}

export const ANIMALS = { dog, cat, duck, rabbit };
export const ANIMAL_NAMES = Object.keys(ANIMALS);
// 그림 글(안쪽). 온전한 SVG 는 animalSvg
export const animal = (name) => (ANIMALS[name] || dog)();
// 화면에 바로 끼우는 SVG(번짐은 화면에 깔린 것을 쓴다 — installDefs). 조각이 칸 밖으로 뛰어도 잘리지 않게 overflow 를 연다
export const animalSvg = (name) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 220" overflow="visible" aria-hidden="true">${animal(name)}</svg>`;
// 작은 그림 칸(120×120)에 맞춘 것 — 섬 지도의 자리 · 도감의 낱말 카드
export const animalThing = (name) => `<g transform="translate(4 12) scale(.47)">${animal(name)}</g>`;
