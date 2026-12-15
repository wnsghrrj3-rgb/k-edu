// 버스의 그림들: 번호 판(색 · 숫자 · 그림이 같이) · 손에 든 번호 카드 · 정류장 띠 · 정류장 기둥의 판. 글자 없이 그림으로 그린다.
// 번호는 색 · 숫자 · 그림 셋이 같이 있다: 초록 바탕에 3 과 나무(우리 버스) / 주황 바탕에 7 과 해(다른 버스). 숫자를 못 읽어도 색과 그림으로 짝을 맞춘다.
export const BUS = {
  3: { bg: '#2f9e57', dark: '#1f7a40', icon: 'tree', name: '초록 3번' },
  7: { bg: '#f08a2a', dark: '#c96a12', icon: 'sun', name: '주황 7번' },
};
// 정류장 넷: 타는 곳 → 빵집 → 놀이터 → 도서관(내릴 곳)
export const STOPS = [{ k: 'start', name: '타는 곳' }, { k: 'bakery', name: '빵집' }, { k: 'play', name: '놀이터' }, { k: 'library', name: '도서관' }];

const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
// 작은 그림들. (cx, cy) 가운데, s = 크기(반지름쯤)
const ICON = {
  tree(g, cx, cy, s) { g.fillStyle = '#8a5a34'; rr(g, cx - s * 0.13, cy + s * 0.2, s * 0.26, s * 0.75, s * 0.08); g.fill(); g.fillStyle = '#ffffff'; for (const [dx, dy, r] of [[0, -0.28, 0.5], [-0.38, 0.02, 0.36], [0.38, 0.02, 0.36]]) { g.beginPath(); g.arc(cx + dx * s, cy + dy * s, r * s, 0, 7); g.fill(); } g.fillStyle = '#bfe8c9'; g.beginPath(); g.arc(cx - s * 0.12, cy - s * 0.3, s * 0.16, 0, 7); g.fill(); },
  sun(g, cx, cy, s) { g.strokeStyle = '#fff6c9'; g.lineWidth = s * 0.14; g.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(cx + Math.cos(a) * s * 0.62, cy + Math.sin(a) * s * 0.62); g.lineTo(cx + Math.cos(a) * s * 0.92, cy + Math.sin(a) * s * 0.92); g.stroke(); } g.fillStyle = '#fff6c9'; g.beginPath(); g.arc(cx, cy, s * 0.46, 0, 7); g.fill(); },
  start(g, cx, cy, s) { g.fillStyle = '#6f8fb0'; rr(g, cx - s * 0.08, cy - s * 0.1, s * 0.16, s * 1.0, s * 0.05); g.fill(); g.fillStyle = '#2f9e57'; rr(g, cx - s * 0.6, cy - s * 0.9, s * 1.2, s * 0.9, s * 0.2); g.fill(); g.fillStyle = '#fff'; rr(g, cx - s * 0.38, cy - s * 0.68, s * 0.76, s * 0.3, s * 0.07); g.fill(); g.beginPath(); g.arc(cx - s * 0.25, cy - s * 0.2, s * 0.1, 0, 7); g.arc(cx + s * 0.25, cy - s * 0.2, s * 0.1, 0, 7); g.fill(); },
  bakery(g, cx, cy, s) { g.fillStyle = '#d99a4e'; g.beginPath(); g.ellipse(cx, cy + s * 0.05, s * 0.82, s * 0.56, 0, 0, 7); g.fill(); g.fillStyle = '#f0c27a'; g.beginPath(); g.ellipse(cx, cy - s * 0.08, s * 0.7, s * 0.4, 0, 0, 7); g.fill(); g.strokeStyle = '#b97a34'; g.lineWidth = s * 0.1; g.lineCap = 'round'; for (const dx of [-0.34, 0, 0.34]) { g.beginPath(); g.moveTo(cx + (dx - 0.08) * s, cy - s * 0.3); g.lineTo(cx + (dx + 0.08) * s, cy + s * 0.1); g.stroke(); } },
  play(g, cx, cy, s) { g.strokeStyle = '#5b7fb8'; g.lineWidth = s * 0.13; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(cx - s * 0.55, cy + s * 0.75); g.lineTo(cx - s * 0.55, cy - s * 0.6); g.lineTo(cx - s * 0.1, cy - s * 0.6); g.lineTo(cx - s * 0.1, cy + s * 0.75); g.stroke(); for (const dy of [-0.2, 0.2]) { g.beginPath(); g.moveTo(cx - s * 0.55, cy + dy * s); g.lineTo(cx - s * 0.1, cy + dy * s); g.stroke(); }
    g.strokeStyle = '#ef7d6a'; g.lineWidth = s * 0.2; g.beginPath(); g.moveTo(cx - s * 0.1, cy - s * 0.5); g.quadraticCurveTo(cx + s * 0.35, cy - s * 0.4, cx + s * 0.5, cy + s * 0.5); g.lineTo(cx + s * 0.85, cy + s * 0.62); g.stroke(); },
  library(g, cx, cy, s) { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(cx, cy - s * 0.42); g.quadraticCurveTo(cx - s * 0.45, cy - s * 0.68, cx - s * 0.9, cy - s * 0.48); g.lineTo(cx - s * 0.9, cy + s * 0.5); g.quadraticCurveTo(cx - s * 0.45, cy + s * 0.3, cx, cy + s * 0.56); g.quadraticCurveTo(cx + s * 0.45, cy + s * 0.3, cx + s * 0.9, cy + s * 0.5); g.lineTo(cx + s * 0.9, cy - s * 0.48); g.quadraticCurveTo(cx + s * 0.45, cy - s * 0.68, cx, cy - s * 0.42); g.fill();
    g.strokeStyle = '#2f9e57'; g.lineWidth = s * 0.08; g.beginPath(); g.moveTo(cx, cy - s * 0.4); g.lineTo(cx, cy + s * 0.54); g.stroke(); g.strokeStyle = '#9fb2bd'; g.lineWidth = s * 0.06; for (const sg of [-1, 1]) for (const dy of [-0.18, 0.06]) { g.beginPath(); g.moveTo(cx + sg * s * 0.2, cy + dy * s - s * 0.04); g.lineTo(cx + sg * s * 0.7, cy + dy * s - s * 0.1); g.stroke(); } },
  bus(g, cx, cy, s, col = '#2f9e57') { g.fillStyle = col; rr(g, cx - s, cy - s * 0.62, s * 2, s * 1.1, s * 0.26); g.fill(); g.fillStyle = '#eaf6fb'; for (const dx of [-0.74, -0.22, 0.3]) { rr(g, cx + dx * s, cy - s * 0.44, s * 0.42, s * 0.42, s * 0.08); g.fill(); } g.fillStyle = '#2b3338'; for (const dx of [-0.52, 0.52]) { g.beginPath(); g.arc(cx + dx * s, cy + s * 0.5, s * 0.22, 0, 7); g.fill(); } g.fillStyle = '#fff'; for (const dx of [-0.52, 0.52]) { g.beginPath(); g.arc(cx + dx * s, cy + s * 0.5, s * 0.09, 0, 7); g.fill(); } },
};
export const icon = (g, k, cx, cy, s, a) => { if (ICON[k]) { g.save(); ICON[k](g, cx, cy, s, a); g.restore(); } };
const digit = (g, n, cx, cy, h, col = '#fff') => { g.fillStyle = col; g.font = `900 ${Math.round(h)}px system-ui, 'Malgun Gothic', sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), cx, cy + h * 0.04); };

// 번호 판. shape: 'wide'(앞 · 뒤) · 'tall'(옆) · 'card'(손에 든 카드)
export function plateDraw(c, num, shape = 'wide') {
  const g = c.getContext('2d'), W = c.width, H = c.height, b = BUS[num] || BUS[3];
  g.clearRect(0, 0, W, H); g.fillStyle = shape === 'card' ? '#fff' : '#14181b'; rr(g, 0, 0, W, H, shape === 'card' ? H * 0.12 : 0); g.fill();
  const p = Math.round(Math.min(W, H) * (shape === 'card' ? 0.07 : 0.08)); g.fillStyle = b.bg; rr(g, p, p, W - 2 * p, H - 2 * p, Math.min(W, H) * 0.14); g.fill();
  if (shape === 'tall' || shape === 'card') { digit(g, num, W * 0.5, H * 0.36, H * 0.52); icon(g, b.icon, W * 0.5, H * 0.74, H * 0.17); }
  else { digit(g, num, W * 0.36, H * 0.5, H * 0.74); icon(g, b.icon, W * 0.64, H * 0.5, H * 0.3); }
}
// 정류장 기둥의 판: 초록 버스 그림과 그 정류장의 그림
export function signDraw(c, kind) {
  const g = c.getContext('2d'), W = c.width, H = c.height; g.fillStyle = '#f7f4ec'; g.fillRect(0, 0, W, H); g.fillStyle = '#3d7fc0'; rr(g, W * 0.06, H * 0.06, W * 0.88, H * 0.88, W * 0.12); g.fill();
  g.fillStyle = '#fff'; rr(g, W * 0.12, H * 0.12, W * 0.76, H * 0.76, W * 0.08); g.fill();
  icon(g, 'bus', W * 0.5, H * 0.36, W * 0.24); g.fillStyle = BUS[3].bg; g.beginPath(); g.arc(W * 0.3, H * 0.7, W * 0.12, 0, 7); g.fill(); digit(g, 3, W * 0.3, H * 0.7, W * 0.17);
  g.fillStyle = kind === 'library' ? BUS[3].bg : '#dfe7ea'; g.beginPath(); g.arc(W * 0.66, H * 0.7, W * 0.13, 0, 7); g.fill(); icon(g, kind, W * 0.66, H * 0.7, W * 0.085);
}
// 정류장 띠: ● ─ ● ─ ● ─ ◎. 작은 버스 그림이 띠 위를 간다. pos = 0(타는 곳)~3(도서관). 숫자와 시간이 없다. glow = 밝히기(0~1)
export function stripDraw(c, pos, glow = 0) {
  const g = c.getContext('2d'), W = c.width, H = c.height, y = H * 0.56, x0 = W * 0.11, x1 = W * 0.89, r = H * 0.3, xs = STOPS.map((_, i) => x0 + (x1 - x0) * i / (STOPS.length - 1));
  g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, W, H);
  if (glow > 0.01) { g.fillStyle = `rgba(255, 221, 120, ${0.55 * glow})`; g.fillRect(0, 0, W, H); }
  g.lineCap = 'round'; g.strokeStyle = '#cfd6da'; g.lineWidth = H * 0.1; g.beginPath(); g.moveTo(xs[0], y); g.lineTo(xs[3], y); g.stroke();
  const bx = x0 + (x1 - x0) * Math.max(0, Math.min(3, pos)) / 3; g.strokeStyle = '#7fc79a'; g.beginPath(); g.moveTo(xs[0], y); g.lineTo(bx, y); g.stroke();
  STOPS.forEach((s, i) => { const last = i === 3, x = xs[i];
    g.fillStyle = last ? BUS[3].bg : pos >= i - 0.02 ? '#7fc79a' : '#cfd6da'; g.beginPath(); g.arc(x, y, r * (last ? 1.16 : 1), 0, 7); g.fill();
    g.fillStyle = last ? BUS[3].dark : '#ffffff'; g.beginPath(); g.arc(x, y, r * (last ? 0.9 : 0.82), 0, 7); g.fill();
    icon(g, s.k, x, y, r * 0.56); });
  // 작은 버스: 점 위쪽에 떠서 간다
  g.fillStyle = 'rgba(31,42,48,0.16)'; g.beginPath(); g.ellipse(bx, y - r * 0.92, r * 0.5, r * 0.1, 0, 0, 7); g.fill(); icon(g, 'bus', bx, y - r * 1.28, r * 0.46);
}
