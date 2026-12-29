// 지하철의 그림들: 방향 판 · 역 이름 판 · 문 위의 역 띠 · 열차의 가는 곳 판 · 손에 든 가는 곳 카드 · 나가는 곳 판 · 노선 그림.
// 노선은 색과 숫자로만 보인다(상표 · 로고 없음). 역마다 그림이 하나 있다(img/place_<k>.jpg: 장면과 같은 화풍으로 찍은 그림). 글을 못 읽어도 색 · 숫자 · 그림으로 짝을 맞춘다.
// 모두 look(setup.js 의 lookOf) 하나로 그린다. P: 그림들({ home: <img>, … }). 그림이 아직 없으면 색 동그라미에 이름 첫 글자를 적는다.
import { BASE_LOOK, PLACES } from './setup.js?v=1';

const FONT = "system-ui, 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif";
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); };
const label = (g, text, x, y, h, w, col, weight = 800, align = 'center') => { let f = h; g.textAlign = align; g.textBaseline = 'middle'; for (let i = 0; i < 14; i++) { g.font = `${weight} ${Math.round(f)}px ${FONT}`; if (g.measureText(text).width <= w) break; f *= 0.92; } g.fillStyle = col; g.fillText(text, x, y + f * 0.04); return f; };

// 역의 그림들을 읽는다. base: 이 장면 폴더까지의 길('./' 처럼 끝에 / 가 있다)
export function loadPics(base = './') {
  return Promise.all(PLACES.map((p) => new Promise((res) => { const im = new Image(); im.onload = () => res([p.k, im]); im.onerror = () => res([p.k, null]); im.src = base + 'img/place_' + p.k + '.jpg'; }))).then((a) => Object.fromEntries(a.filter((x) => x[1])));
}
const SOFT = { home: '#f3c9a0', school: '#f1d58a', market: '#f0b59a', park: '#b9dba6', library: '#b9cdea', hospital: '#f0c1c9', play: '#f6d39a', sea: '#a9d8e6' };
// 역의 그림 한 장(둥근 네모). st: { name, pic }
export function pic(g, P, st, x, y, s, r = s * 0.18, ring = null) {
  g.save(); rr(g, x, y, s, s, r); g.clip();
  const im = P && P[st.pic];
  if (im) g.drawImage(im, 0, 0, im.width, im.height, x, y, s, s);
  else { g.fillStyle = SOFT[st.pic] || '#e3ddcf'; g.fillRect(x, y, s, s); label(g, String(st.name).slice(0, 1), x + s / 2, y + s / 2, s * 0.56, s * 0.8, '#4a4338', 900); }
  g.restore();
  if (ring) { g.lineWidth = Math.max(2, s * 0.07); g.strokeStyle = ring; rr(g, x, y, s, s, r); g.stroke(); }
}
// 노선 동그라미: 색 바탕에 숫자
export function lineDot(g, look, cx, cy, r) {
  g.fillStyle = look.color.bg; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.lineWidth = r * 0.12; g.strokeStyle = '#ffffff'; g.beginPath(); g.arc(cx, cy, r * 0.86, 0, 7); g.stroke();
  g.fillStyle = look.color.ink; g.font = `900 ${Math.round(r * 1.25)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(look.line), cx, cy + r * 0.07);
}
const arrow = (g, cx, cy, s, dir, col) => {      // 굵은 화살표. dir: 'left' | 'right' | 'up'
  g.save(); g.translate(cx, cy); g.rotate(dir === 'left' ? Math.PI : dir === 'up' ? -Math.PI / 2 : 0); g.fillStyle = col;
  g.beginPath(); g.moveTo(s * 0.55, 0); g.lineTo(-s * 0.05, -s * 0.52); g.lineTo(-s * 0.05, -s * 0.2); g.lineTo(-s * 0.55, -s * 0.2); g.lineTo(-s * 0.55, s * 0.2); g.lineTo(-s * 0.05, s * 0.2); g.lineTo(-s * 0.05, s * 0.52); g.closePath(); g.fill(); g.restore();
};

// 이 방향으로 가면 서는 역들. 우리 쪽: 타는 역 → … → 내릴 역(끝 역이 더 멀면 끝 역까지). 반대쪽: 타는 역 → (이름 없는 역 둘) → 반대쪽 끝 역
export function stopsOf(look, which = 'ours') {
  if (which === 'ours') { const a = look.stops.slice(); if (look.ours.name !== look.to.name) a.push({ ...look.ours, end: true }); return a; }
  return [look.from, { name: '', pic: '' }, { name: '', pic: '' }, { ...look.other, end: true }];
}
// 역 띠: 노선 색 줄 위에 역들. pos: 열차가 있는 곳(역의 차례, 소수면 역 사이) · null 이면 열차 없음. hi: 밝힐 역의 차례(내릴 역) · glow 0~1
function band(g, P, look, list, x0, x1, cy, h, o = {}) {
  const n = list.length, step = (x1 - x0) / Math.max(1, n - 1), ps = h * 0.62, toName = look.to.name;
  g.lineCap = 'round'; g.strokeStyle = o.dim ? '#c9c5ba' : look.color.bg; g.lineWidth = h * 0.12; g.beginPath(); g.moveTo(x0, cy + h * 0.22); g.lineTo(x1, cy + h * 0.22); g.stroke();
  list.forEach((st, i) => {
    const x = x0 + step * i, mine = st.name && st.name === toName && !o.other, here = o.here === i;
    if (mine && o.glow > 0.01) { g.save(); g.globalAlpha = 0.25 + 0.6 * o.glow; g.fillStyle = '#ffd54a'; rr(g, x - ps * 0.74, cy - h * 0.5, ps * 1.48, h * 1.0, h * 0.12); g.fill(); g.restore(); }
    g.fillStyle = '#ffffff'; g.strokeStyle = o.dim ? '#c9c5ba' : look.color.dark; g.lineWidth = h * 0.05; g.beginPath(); g.arc(x, cy + h * 0.22, h * (here ? 0.13 : 0.1), 0, 7); g.fill(); g.stroke();
    if (here) { g.fillStyle = look.color.dark; g.beginPath(); g.arc(x, cy + h * 0.22, h * 0.06, 0, 7); g.fill(); }
    if (!st.name) return;
    pic(g, P, st, x - ps / 2, cy - h * 0.5, ps, ps * 0.18, mine ? '#f0a400' : null);
    label(g, st.name, x, cy + h * 0.42, h * 0.17, step * 0.94, mine ? '#1d1a14' : '#3a3f45', mine ? 900 : 700);
  });
  if (o.pos != null) { const x = x0 + step * Math.max(0, Math.min(n - 1, o.pos)), w = h * 0.3, hh = h * 0.17, y = cy + h * 0.22 - hh / 2;      // 작은 열차
    g.fillStyle = '#ffffff'; rr(g, x - w / 2 - 3, y - 3, w + 6, hh + 6, hh * 0.45); g.fill(); g.fillStyle = look.color.dark; rr(g, x - w / 2, y, w, hh, hh * 0.4); g.fill();
    g.fillStyle = '#dff1f6'; for (const k of [-0.28, 0.04]) { rr(g, x + k * w, y + hh * 0.2, w * 0.24, hh * 0.4, 2); g.fill(); } }
}

// 방향 판(내려가는 곳 위). which: 'ours' 우리가 가는 쪽 · 'other' 반대쪽. side: 'L' | 'R'(화살표가 가리키는 쪽). glow: 띠를 밝힌다(누른 판)
export function boardDraw(c, look = BASE_LOOK, which = 'ours', side = 'L', P = null, glow = 0) {
  const g = c.getContext('2d'), W = c.width, H = c.height, end = which === 'ours' ? look.ours : look.other;
  g.clearRect(0, 0, W, H); g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, W, H);
  g.fillStyle = look.color.bg; g.fillRect(0, 0, W, H * 0.34);
  const hy = H * 0.17; lineDot(g, look, H * 0.2, hy, H * 0.125);
  if (side === 'L') arrow(g, H * 0.5, hy, H * 0.2, 'left', look.color.ink); else arrow(g, W - H * 0.2, hy, H * 0.2, 'right', look.color.ink);
  pic(g, P, end, side === 'L' ? H * 0.72 : H * 0.42, hy - H * 0.125, H * 0.25, H * 0.045, '#ffffff');
  label(g, end.name + ' 가는 쪽', (side === 'L' ? H * 1.05 : H * 0.75) + (W - H * 1.5) / 2, hy, H * 0.2, W - H * 1.6, look.color.ink, 900);
  if (glow > 0.01) { g.save(); g.globalAlpha = 0.5 * glow; g.fillStyle = '#fff3c4'; g.fillRect(0, H * 0.34, W, H * 0.66); g.restore(); }
  band(g, P, look, stopsOf(look, which), W * 0.09, W * 0.91, H * 0.66, H * 0.56, { here: 0, other: which !== 'ours', glow: which === 'ours' ? Math.max(glow, 0) : 0 });
}
// 역 이름 판. i: 역의 차례(look.stops)
export function nameDraw(c, look = BASE_LOOK, i = 0, P = null) {
  const g = c.getContext('2d'), W = c.width, H = c.height, st = look.stops[Math.max(0, Math.min(look.stops.length - 1, i))];
  g.clearRect(0, 0, W, H); g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, W, H); g.fillStyle = look.color.bg; g.fillRect(0, H * 0.84, W, H * 0.16);
  const tall = H > W * 0.8;
  if (tall) { pic(g, P, st, W * 0.2, H * 0.06, W * 0.6, W * 0.1); label(g, st.name, W / 2, H * 0.7, H * 0.17, W * 0.9, '#1d1a14', 900); lineDot(g, look, W * 0.14, H * 0.12, W * 0.1); }
  else { lineDot(g, look, H * 0.42, H * 0.42, H * 0.26); pic(g, P, st, H * 0.82, H * 0.1, H * 0.64, H * 0.11); label(g, st.name, H * 1.6 + (W - H * 1.7) / 2, H * 0.42, H * 0.42, W - H * 1.75, '#1d1a14', 900); }
}
// 문 위의 역 띠(열차 안 · 승강장의 안전문 위). pos: 열차가 있는 곳 · glow: 내릴 역 칸의 밝기
export function stripDraw(c, look = BASE_LOOK, pos = 0, glow = 0, P = null) {
  const g = c.getContext('2d'), W = c.width, H = c.height;
  g.clearRect(0, 0, W, H); g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, W, H); g.fillStyle = look.color.bg; g.fillRect(0, 0, H * 0.9, H);
  lineDot(g, look, H * 0.45, H * 0.5, H * 0.3);
  const list = stopsOf(look, 'ours'); band(g, P, look, list, H * 0.9 + W * 0.09, W * 0.93, H * 0.5, H * 0.9, { pos, glow, here: Math.round(pos) === pos ? pos : -1 });
}
// 열차의 가는 곳 판(앞 · 옆). which: 'ours' | 'other'
export function plateDraw(c, look = BASE_LOOK, which = 'ours', P = null) {
  const g = c.getContext('2d'), W = c.width, H = c.height, end = which === 'ours' ? look.ours : look.other;
  g.clearRect(0, 0, W, H); g.fillStyle = '#14181b'; g.fillRect(0, 0, W, H); const p = H * 0.08; g.fillStyle = look.color.bg; rr(g, p, p, W - 2 * p, H - 2 * p, H * 0.2); g.fill();
  lineDot(g, look, H * 0.55, H * 0.5, H * 0.32); pic(g, P, end, H * 1.0, H * 0.16, H * 0.68, H * 0.12, '#ffffff');
  label(g, end.name, H * 1.85 + (W - H * 2.0) / 2, H * 0.5, H * 0.5, W - H * 2.1, look.color.ink, 900);
}
// 손에 든 가는 곳 카드: 내릴 역의 그림과 이름, 노선 색과 번호
export function cardDraw(c, look = BASE_LOOK, P = null) {
  const g = c.getContext('2d'), W = c.width, H = c.height;
  g.clearRect(0, 0, W, H); g.fillStyle = '#ffffff'; rr(g, 0, 0, W, H, W * 0.09); g.fill();
  g.fillStyle = look.color.bg; rr(g, W * 0.05, W * 0.05, W * 0.9, H * 0.2, W * 0.06); g.fill();
  lineDot(g, look, W * 0.2, W * 0.05 + H * 0.1, H * 0.075); label(g, look.ours.name + ' 가는 쪽', W * 0.62, W * 0.05 + H * 0.1, H * 0.085, W * 0.6, look.color.ink, 800);
  const s = Math.min(W * 0.78, H * 0.5); pic(g, P, look.to, (W - s) / 2, H * 0.27, s, s * 0.12, '#f0a400');
  label(g, look.to.name, W / 2, H * 0.87, H * 0.13, W * 0.88, '#1d1a14', 900);
}
// 나가는 곳 판
export function exitDraw(c, look = BASE_LOOK) {
  const g = c.getContext('2d'), W = c.width, H = c.height; g.clearRect(0, 0, W, H); g.fillStyle = '#f6c12a'; g.fillRect(0, 0, W, H);
  arrow(g, H * 0.6, H * 0.5, H * 0.56, 'up', '#2a2410'); label(g, '나가는 곳', H * 1.1 + (W - H * 1.3) / 2, H * 0.5, H * 0.52, W - H * 1.4, '#2a2410', 900);
}
// 노선 그림(벽의 큰 판): 우리 쪽과 반대쪽을 한 줄로
export function mapDraw(c, look = BASE_LOOK, P = null) {
  const g = c.getContext('2d'), W = c.width, H = c.height; g.clearRect(0, 0, W, H); g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, W, H);
  g.fillStyle = look.color.bg; g.fillRect(0, 0, W, H * 0.2); lineDot(g, look, H * 0.13, H * 0.1, H * 0.075); label(g, '가는 길', W / 2, H * 0.1, H * 0.11, W * 0.6, look.color.ink, 900);
  const list = [{ ...look.other, end: true }, { name: '', pic: '' }, ...stopsOf(look, 'ours')]; band(g, P, look, list, W * 0.08, W * 0.92, H * 0.6, H * 0.62, { here: 2 });
}
