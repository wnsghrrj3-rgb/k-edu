// 임시 그림을 그리는 작은 연장. 물건 그림은 120×120, 배경은 1280×720 칸 안에 그린다.
const n = (v) => Math.round(v * 10) / 10;
const st = (s, w) => (s ? ` stroke="${s}" stroke-width="${w || 3}" stroke-linecap="round" stroke-linejoin="round"` : '');
export const C = (x, y, r, f, s, w) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f || 'none'}"${st(s, w)}/>`;
export const E = (x, y, a, b, f, s, w) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f || 'none'}"${st(s, w)}/>`;
export const R = (x, y, w, h, r, f, s, sw) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r || 0}" fill="${f || 'none'}"${st(s, sw)}/>`;
export const P = (d, f, s, w) => `<path d="${d}" fill="${f || 'none'}"${st(s, w)}/>`;
export const L = (d, s, w) => P(d, 'none', s, w);
export const G = (t, ...k) => `<g transform="${t}">${k.join('')}</g>`;
export const O = (o, ...k) => `<g opacity="${o}">${k.join('')}</g>`;
export const rep = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join('');
// 눈 둘(까만 점에 흰 빛) · 볼 · 웃는 입
export const eyes = (x, y, d, r = 3.6) => [x - d, x + d].map((a) => C(a, y, r, '#3b2f25') + C(a + r * .3, y - r * .35, r * .34, '#fff')).join('');
export const smile = (x, y, w = 7, c = '#3b2f25') => L(`M${x - w} ${y} q${w} ${w} ${w * 2} 0`, c, 2.6);
export const cheeks = (x, y, d) => C(x - d, y, 4.4, '#ffb3a0') + C(x + d, y, 4.4, '#ffb3a0');
