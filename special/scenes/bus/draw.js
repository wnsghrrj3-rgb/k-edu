// 버스의 그림들: 번호 판(색 · 숫자 · 그림이 같이) · 손에 든 번호 카드 · 정류장 띠 · 정류장 기둥의 판. 글자 없이 그림으로 그린다.
// 번호는 색 · 숫자 · 그림 셋이 같이 있다: 초록 바탕에 3 과 나무(우리 버스) / 주황 바탕에 7 과 해(다른 버스). 숫자를 못 읽어도 색과 그림으로 짝을 맞춘다.
// 우리 버스의 번호 · 색 · 정류장 이름은 맞출 수 있다(setup.js 의 lookOf). 아무것도 맞추지 않았으면 초록 3번 · 빵집 · 놀이터 · 도서관이고, 그때의 그림은 예전과 한 점도 다르지 않다.
import { BASE_LOOK } from './setup.js?v=1';
export const BUS = { 3: BASE_LOOK.ours, 7: BASE_LOOK.other };
// 정류장 넷: 타는 곳 → 빵집 → 놀이터 → 도서관(내릴 곳)
export const STOPS = BASE_LOOK.stops;
const busOf = (b) => (b && typeof b === 'object' ? b : BUS[b] || BUS[3]);

const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
// 작은 그림들. (cx, cy) 가운데, s = 크기(반지름쯤)
const ICON = {
  tree(g, cx, cy, s, ink = '#ffffff') { g.fillStyle = ink === '#ffffff' ? '#8a5a34' : '#6b4320'; rr(g, cx - s * 0.13, cy + s * 0.2, s * 0.26, s * 0.75, s * 0.08); g.fill(); g.fillStyle = ink; for (const [dx, dy, r] of [[0, -0.28, 0.5], [-0.38, 0.02, 0.36], [0.38, 0.02, 0.36]]) { g.beginPath(); g.arc(cx + dx * s, cy + dy * s, r * s, 0, 7); g.fill(); } g.fillStyle = ink === '#ffffff' ? '#bfe8c9' : 'rgba(255,255,255,0.35)'; g.beginPath(); g.arc(cx - s * 0.12, cy - s * 0.3, s * 0.16, 0, 7); g.fill(); },
  sun(g, cx, cy, s, ink = '#ffffff') { const col = ink === '#ffffff' ? '#fff6c9' : ink; g.strokeStyle = col; g.lineWidth = s * 0.14; g.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(cx + Math.cos(a) * s * 0.62, cy + Math.sin(a) * s * 0.62); g.lineTo(cx + Math.cos(a) * s * 0.92, cy + Math.sin(a) * s * 0.92); g.stroke(); } g.fillStyle = col; g.beginPath(); g.arc(cx, cy, s * 0.46, 0, 7); g.fill(); },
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

// 두 자리 번호는 판 안에 들게 글자를 줄인다
const numH = (n, h) => (String(n).length > 1 ? h * 0.8 : h);
// 번호 판. shape: 'wide'(앞 · 뒤) · 'tall'(옆) · 'card'(손에 든 카드). bus: 번호(3 · 7) 또는 lookOf 의 버스
export function plateDraw(c, bus, shape = 'wide') {
  const g = c.getContext('2d'), W = c.width, H = c.height, b = busOf(bus), num = b.num;
  g.clearRect(0, 0, W, H); g.fillStyle = shape === 'card' ? '#fff' : '#14181b'; rr(g, 0, 0, W, H, shape === 'card' ? H * 0.12 : 0); g.fill();
  const p = Math.round(Math.min(W, H) * (shape === 'card' ? 0.07 : 0.08)); g.fillStyle = b.bg; rr(g, p, p, W - 2 * p, H - 2 * p, Math.min(W, H) * 0.14); g.fill();
  if (shape === 'tall' && String(num).length > 1) { icon(g, b.icon, W * 0.22, H * 0.5, H * 0.27, b.ink); digit(g, num, W * 0.7, H * 0.5, H * 0.5, b.ink); }      // 옆 판의 두 자리 번호: 열린 문짝의 기둥이 판의 왼쪽 가운데를 지나므로, 번호를 기둥 오른쪽에 모아 둘 다 보이게 한다
  else if (shape === 'tall' || shape === 'card') { digit(g, num, W * 0.5, H * 0.36, numH(num, H * 0.52), b.ink); icon(g, b.icon, W * 0.5, H * 0.74, H * 0.17, b.ink); }
  else { digit(g, num, W * 0.36, H * 0.5, numH(num, H * 0.74), b.ink); icon(g, b.icon, W * (String(num).length > 1 ? 0.69 : 0.64), H * 0.5, H * 0.3, b.ink); }
}
// 이름 한 줄: 너비 w 안에 들게 글자를 줄여 적는다
const label = (g, text, cx, cy, h, w, col, weight = 800) => { let f = h; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i < 12; i++) { g.font = `${weight} ${Math.round(f)}px system-ui, 'Malgun Gothic', sans-serif`; if (g.measureText(text).width <= w) break; f *= 0.92; } g.fillStyle = col; g.fillText(text, cx, cy + f * 0.04); };
// 정류장 기둥의 판: 우리 버스 그림과 번호, 그 정류장의 그림(이름을 직접 넣은 곳은 글씨)
export function signDraw(c, kind, look = BASE_LOOK) {
  const g = c.getContext('2d'), W = c.width, H = c.height, b = look.ours, st = look.stops.find((s) => s.slot === kind) || look.stops[0], last = st.slot === 'to';
  g.fillStyle = '#f7f4ec'; g.fillRect(0, 0, W, H); g.fillStyle = '#3d7fc0'; rr(g, W * 0.06, H * 0.06, W * 0.88, H * 0.88, W * 0.12); g.fill();
  g.fillStyle = '#fff'; rr(g, W * 0.12, H * 0.12, W * 0.76, H * 0.76, W * 0.08); g.fill();
  if (st.k) {
    icon(g, 'bus', W * 0.5, H * 0.36, W * 0.24, b.bg); g.fillStyle = b.bg; g.beginPath(); g.arc(W * 0.3, H * 0.7, W * 0.12, 0, 7); g.fill(); digit(g, b.num, W * 0.3, H * 0.7, numH(b.num, W * 0.17), b.ink);
    g.fillStyle = last ? b.bg : '#dfe7ea'; g.beginPath(); g.arc(W * 0.66, H * 0.7, W * 0.13, 0, 7); g.fill(); icon(g, st.k, W * 0.66, H * 0.7, W * 0.085);
  } else {      // 이름을 넣은 곳: 위에 버스와 번호, 아래 띠에 이름
    icon(g, 'bus', W * 0.36, H * 0.36, W * 0.2, b.bg); g.fillStyle = b.bg; g.beginPath(); g.arc(W * 0.7, H * 0.36, W * 0.13, 0, 7); g.fill(); digit(g, b.num, W * 0.7, H * 0.36, numH(b.num, W * 0.18), b.ink);
    g.fillStyle = last ? b.bg : '#dfe7ea'; rr(g, W * 0.16, H * 0.58, W * 0.68, H * 0.24, W * 0.06); g.fill(); label(g, st.name, W * 0.5, H * 0.7, H * 0.17, W * 0.62, last ? b.ink : '#1f2a30', 900);
  }
}
// 정류장 띠: ● ─ ● ─ ● ─ ◎. 작은 버스 그림이 띠 위를 간다. pos = 0(타는 곳)~3(내릴 곳). 숫자와 시간이 없다. glow = 밝히기(0~1)
//   이름을 직접 넣었으면(look.named) 점 아래에 이름을 적는다. 내릴 곳의 이름은 버스 색 띠 위에 적힌다
export function stripDraw(c, pos, glow = 0, look = BASE_LOOK) {
  const g = c.getContext('2d'), W = c.width, H = c.height, b = look.ours, ST = look.stops, named = !!look.named;
  const y = H * (named ? 0.47 : 0.56), x0 = W * 0.11, x1 = W * 0.89, r = H * (named ? 0.2 : 0.3), xs = ST.map((_, i) => x0 + (x1 - x0) * i / (ST.length - 1));
  g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, W, H);
  if (glow > 0.01) { g.fillStyle = `rgba(255, 221, 120, ${0.55 * glow})`; g.fillRect(0, 0, W, H); }
  g.lineCap = 'round'; g.strokeStyle = '#cfd6da'; g.lineWidth = H * (named ? 0.075 : 0.1); g.beginPath(); g.moveTo(xs[0], y); g.lineTo(xs[3], y); g.stroke();
  const bx = x0 + (x1 - x0) * Math.max(0, Math.min(3, pos)) / 3; g.strokeStyle = b.soft; g.beginPath(); g.moveTo(xs[0], y); g.lineTo(bx, y); g.stroke();
  ST.forEach((s, i) => { const last = i === 3, x = xs[i];
    g.fillStyle = last ? b.bg : pos >= i - 0.02 ? b.soft : '#cfd6da'; g.beginPath(); g.arc(x, y, r * (last ? 1.16 : 1), 0, 7); g.fill();
    g.fillStyle = last ? b.dark : '#ffffff'; g.beginPath(); g.arc(x, y, r * (last ? 0.9 : 0.82), 0, 7); g.fill();
    if (s.k) icon(g, s.k, x, y, r * 0.56); else { g.fillStyle = last ? b.ink : pos >= i - 0.02 ? b.soft : '#cfd6da'; g.beginPath(); g.arc(x, y, r * 0.32, 0, 7); g.fill(); }
    if (named) { const w = (x1 - x0) / 3 - H * 0.12, ty = H * 0.86;
      if (last) { g.font = `900 ${Math.round(H * 0.24)}px system-ui, 'Malgun Gothic', sans-serif`; const tw = Math.min(w, g.measureText(s.name).width) + H * 0.22, cx = Math.min(x, W - tw / 2 - 4); g.fillStyle = b.bg; rr(g, cx - tw / 2, ty - H * 0.145, tw, H * 0.29, H * 0.14); g.fill(); label(g, s.name, cx, ty, H * 0.24, w, b.ink, 900); }
      else label(g, s.name, Math.max(x, 0), ty, H * 0.22, w, '#1f2a30', 800); } });
  // 작은 버스: 점 위쪽에 떠서 간다
  const by = named ? y - r * 1.72 : y - r * 1.28, bs = named ? r * 0.62 : r * 0.46;
  g.fillStyle = 'rgba(31,42,48,0.16)'; g.beginPath(); g.ellipse(bx, named ? y - r * 1.08 : y - r * 0.92, r * 0.5, r * 0.1, 0, 0, 7); g.fill(); icon(g, 'bus', bx, by, bs, b.bg);
}
