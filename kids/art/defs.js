// 케이에듀 어린이 · 그림의 바탕: 색 묶음과 색 번짐(그라디언트).
// 모든 그림은 왼쪽 위에서 빛을 받는다 — 번짐의 밝은 점(cx · cy)이 늘 왼쪽 위에 있다.
// 화면에 바로 끼우는 그림은 installDefs() 로 한 번 깔린 번짐을 쓰고, 진행기에 주는 그림(주소)은 url() 이 번짐을 제 안에 품는다.

export const INK = '#3B3355';      // 먹 — 검정 대신 쓴다(검정은 쓰지 않는다)
export const C = { ink: INK, soft: '#6E678A', coral: '#FF7E6E', sun: '#FFC94D', grape: '#8E7CF0', mint: '#6FD8BE', sky: '#BFE6FF', pink: '#FF9DBD', page: '#F1F0FF', lilac: '#E9E6F7' };

// 단짝 세 종의 색(제 색 · 짙은 색 · 밝은 색 · 배)
export const KIND = {
  tori: { name: '토리', m: '#FFB35C', d: '#EE8A33', l: '#FFE0B0', belly: '#FFF4DE', g: 'k-tori' },
  mong: { name: '몽글', m: '#8EC8FF', d: '#5B9FEA', l: '#D6EEFF', belly: '#F5FBFF', g: 'k-mong' },
  ssak: { name: '새싹', m: '#A8DE7A', d: '#6DBA55', l: '#E2F7C8', belly: '#F8FFEA', g: 'k-ssak' },
};
export const KINDS = ['tori', 'mong', 'ssak'];
// 과목의 색(꽃 · 섬)
export const SUBJECT = { korean: 'coral', math: 'sun', english: 'grape' };

const rad = (id, a, b, c, cx = 0.34, cy = 0.26, r = 0.9) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
const lin = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;

const GRADS = [
  rad('k-tori', '#FFE6BC', '#FFB35C', '#EB8530'),
  rad('k-mong', '#E2F3FF', '#8EC8FF', '#5596E4'),
  rad('k-ssak', '#EEFBD9', '#A8DE7A', '#63AE4D'),
  rad('k-egg', '#FFFFFF', '#FFF6E2', '#EED7AE', 0.36, 0.26, 0.85),
  rad('k-red', '#FFB0A3', '#F7685A', '#D6423A', 0.32, 0.28, 0.85),
  rad('k-coral', '#FFC2B8', '#FF7E6E', '#E8584A', 0.32, 0.26, 0.9),
  rad('k-gold', '#FFF3B0', '#FFCB4F', '#EFA02B', 0.35, 0.28, 0.85),
  rad('k-grape', '#D2C8FF', '#8E7CF0', '#6650D2', 0.35, 0.28, 0.9),
  rad('k-mint', '#CDF7EB', '#6FD8BE', '#39B096', 0.35, 0.28, 0.9),
  rad('k-pink', '#FFD9E6', '#FF9DBD', '#EB6A95', 0.35, 0.28, 0.9),
  rad('k-skyball', '#F2FAFF', '#BFE6FF', '#86C6EE', 0.35, 0.28, 0.9),
  rad('k-white', '#FFFFFF', '#FBF9FF', '#DCD6F0', 0.34, 0.26, 0.95),
  rad('k-cream', '#FFFFFF', '#FFFBF1', '#EFE3C8', 0.3, 0.2, 1.05),
  rad('k-stone', '#F4F1FA', '#CFC8E2', '#A69DC2', 0.34, 0.24, 0.95),
  rad('k-leaf', '#D5F5B8', '#7DCB6E', '#4C9F52', 0.34, 0.26, 0.9),
  rad('k-wood', '#FCE0B4', '#E7AE6E', '#C27F45', 0.32, 0.22, 0.95),
  rad('k-brown', '#E6B98F', '#B07A4F', '#86542F', 0.34, 0.26, 0.9),
  rad('k-shell', '#FFFFFF', '#FFE2DA', '#F4AFA2', 0.34, 0.22, 0.95),
  rad('k-duck', '#FFFBE0', '#FFE27A', '#F5BC3A', 0.34, 0.26, 0.9),
  rad('k-glow', '#FFFFFF', '#FFF6C9', '#FFE38A', 0.5, 0.5, 0.6),
  lin('k-shade', [[0.5, INK, 0], [1, INK, 0.17]]),
  lin('k-shadeside', [[0.45, INK, 0], [1, INK, 0.16]], 1, 0),
  lin('k-sky', [[0, '#9ED6FF'], [0.62, '#CFEBFF'], [1, '#EEF8FF']]),
  lin('k-sea', [[0, '#9BE2F6'], [1, '#55B0E8']]),
  lin('k-water', [[0, '#BDEFF5'], [0.35, '#8ED8EC'], [1, '#62BDE2']]),
  lin('k-grass', [[0, '#C4EFAE'], [1, '#86D18C']]),
  lin('k-grass2', [[0, '#9EDE95'], [1, '#6CC07E']]),
  lin('k-hill', [[0, '#CDEFC9'], [1, '#A9DDB2']]),
  lin('k-sand', [[0, '#FFF0CC'], [1, '#F2D9A2']]),
  lin('k-plank', [[0, '#F6CF98'], [0.6, '#E8B274'], [1, '#CF8F52']]),
  lin('k-plank2', [[0, '#EFC38A'], [0.6, '#DDA162'], [1, '#C38146']]),
  lin('k-rail', [[0, '#FBDDAE'], [0.45, '#E6AA68'], [1, '#B9773F']]),
  lin('k-rainbow', [[0, '#FF9DBD'], [0.2, '#FF7E6E'], [0.4, '#FFC94D'], [0.6, '#6FD8BE'], [0.8, '#8EC8FF'], [1, '#8E7CF0']], 1, 0),
  lin('k-coralbar', [[0, '#FF9A8B'], [1, '#FF6F61']]),
  lin('k-sunbar', [[0, '#FFE98A'], [0.55, '#FFCB4F'], [1, '#F0A52C']]),
];
export const DEFS = `<defs>${GRADS.join('')}<filter id="k-soft" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="8" stdDeviation="0" flood-color="${INK}" flood-opacity=".12"/></filter><filter id="k-blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter></defs>`;

// 화면에 한 번 깐다(화면에 바로 끼우는 그림이 같이 쓴다)
export function installDefs(doc = document) {
  if (doc.getElementById('k-defs')) return;
  const box = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
  box.setAttribute('id', 'k-defs'); box.setAttribute('width', '0'); box.setAttribute('height', '0'); box.setAttribute('aria-hidden', 'true');
  box.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  box.innerHTML = DEFS; doc.body.prepend(box);
}

// 그림 글 → 온전한 SVG 글. withDefs 면 번짐을 제 안에 품는다(주소로 쓸 때)
export function svg(inner, w, h, { defs = false, cls = '', label = '', style = '', overflow = false } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"${cls ? ` class="${cls}"` : ''}${overflow ? ' overflow="visible"' : ''}${label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"'}>${defs ? DEFS : ''}${style ? `<style>${style}</style>` : ''}${inner}</svg>`;
}
// 그림 주소(진행기 · <img> · CSS 바탕에 쓴다)
export const url = (svgText) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText);

// 자주 쓰는 조각
export const shadow = (cx, cy, rx, ry = rx * 0.16, o = 0.12) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${INK}" opacity="${o}"/>`;
export const shine = (cx, cy, rx, ry, rot = -28, o = 0.45) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="#fff" opacity="${o}"/>`;
// 같은 모양에 아래 그늘을 한 겹 더 입힌다
export const shaded = (d, fill, extra = '') => `<path d="${d}" fill="${fill}"${extra}/><path d="${d}" fill="url(#k-shade)"${extra}/>`;
