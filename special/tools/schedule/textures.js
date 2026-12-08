// 판의 겉 무늬. 나무 · 천 · 벽 · 카드 뒷면 · 창으로 드는 빛의 모양을 그림 파일 없이 계산으로 만든다.
import * as THREE from 'three';

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
// 이어 붙는 부드러운 잡음. 가로 cx 칸, 세로 cy 칸
function noise(cx, cy, seed) {
  const r = rng(seed), g = new Float32Array(cx * cy); for (let i = 0; i < g.length; i++) g[i] = r();
  const sm = (t) => t * t * (3 - 2 * t);
  return (u, v) => {
    const fx = (u - Math.floor(u)) * cx, fy = (v - Math.floor(v)) * cy, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = sm(fx - x0), ty = sm(fy - y0);
    const x1 = (x0 + 1) % cx, y1 = (y0 + 1) % cy;
    const a = g[y0 * cx + x0], b = g[y0 * cx + x1], c = g[y1 * cx + x0], d = g[y1 * cx + x1];
    return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
  };
}
function pixels(w, h, fill) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = fill(x, y), i = (y * w + x) * 4; im.data[i] = p[0]; im.data[i + 1] = p[1]; im.data[i + 2] = p[2]; im.data[i + 3] = p.length > 3 ? p[3] : 255; }
  g.putImageData(im, 0, 0); return c;
}
function tex(canvas, srgb, repeat = true) {
  const t = new THREE.CanvasTexture(canvas); if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
// 높이 → 요철 그림(이어 붙는다)
function normalFrom(n, h, strength) {
  return pixels(n, n, (x, y) => {
    const l = h[y * n + ((x + n - 1) % n)], r = h[y * n + ((x + 1) % n)], u = h[((y + n - 1) % n) * n + x], d = h[((y + 1) % n) * n + x];
    const nx = (l - r) * strength, ny = (d - u) * strength, m = Math.hypot(nx, ny, 1);
    return [(nx / m * 0.5 + 0.5) * 255, (ny / m * 0.5 + 0.5) * 255, (1 / m * 0.5 + 0.5) * 255];
  });
}
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// 둥근 네모까지의 거리(안쪽은 음수)
const sdBox = (px, py, hw, hh, r) => { const qx = Math.abs(px) - hw + r, qy = Math.abs(py) - hh + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; };

// 천 한 조각의 높이(올이 번갈아 위로 올라온다). n 픽셀에 올이 n/period 가닥
function weave(n, period, seed) {
  const h = new Float32Array(n * n), per = noise(n / period, n / period, seed), slub = noise(6, 40, seed + 3), slub2 = noise(40, 6, seed + 5);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const cx = Math.floor(x / period), cy = Math.floor(y / period), fx = (x % period + 0.5) / period, fy = (y % period + 0.5) / period;
    const over = (cx + cy) % 2 === 0;
    const a = over ? Math.sin(Math.PI * fx) : Math.sin(Math.PI * fy);
    const thick = over ? slub(x / n, y / n) : slub2(x / n, y / n);
    h[y * n + x] = Math.pow(a, 0.7) * (0.72 + 0.28 * per((cx + 0.5) * period / n, (cy + 0.5) * period / n)) * (0.8 + 0.4 * thick) * (over ? 1 : 0.86);
  }
  return h;
}

export function makeTextures() {
  const T = {};
  { // 밝은 나무: 512 = 30cm, 결은 가로
    const N = 512, streak = noise(5, 72, 21), fine = noise(24, 256, 22), wave = noise(3, 5, 23), pore = noise(128, 512, 24);
    const light = [229, 203, 164], dark = [198, 163, 119], h = new Float32Array(N * N);
    const c = pixels(N, N, (x, y) => {
      const u = x / N, v = y / N, w = wave(u, v) * 0.045;
      const s = streak(u, v + w) * 0.62 + fine(u, v + w) * 0.3 + pore(u, v) * 0.08;
      h[y * N + x] = s;
      return mix(light, dark, sstep(0.25, 0.8, s));
    });
    T.wood = tex(c, true); T.woodN = tex(normalFrom(N, h, 1.6), false);
  }
  // 천: 256 = 8cm
  const cloth = (base, seed) => {
    const N = 256, h = weave(N, 8, seed), tone = noise(5, 5, seed + 9);
    const c = pixels(N, N, (x, y) => { const k = 0.8 + 0.2 * h[y * N + x] + (tone(x / N, y / N) - 0.5) * 0.05; return [base[0] * k, base[1] * k, base[2] * k]; });
    return { c, map: tex(c, true), normal: tex(normalFrom(N, h, 2.4), false) };
  };
  T.cloth = cloth([52, 131, 138], 31);              // 판의 천: 차분한 청록
  T.pocketCloth = cloth([214, 196, 160], 47);       // 주머니: 모래빛 삼베
  T.tagCloth = cloth([236, 228, 210], 53);          // 글자 표: 삼베빛
  T.coverCloth = cloth([74, 150, 156], 59);         // 덮개: 판의 천보다 한 톤 밝게
  T.markCloth = cloth([236, 190, 120], 67);         // 「바뀌어요」 표: 따뜻한 빛깔의 천

  { // 주머니 앞판: 천 위에 접어 박은 윗단과 박음질
    const W = 540, H = 400, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    g.fillStyle = g.createPattern(T.pocketCloth.c, 'repeat'); g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(90, 70, 40, 0.10)'; g.fillRect(0, 0, W, 44);                    // 윗단은 두 겹이라 조금 짙다
    g.strokeStyle = 'rgba(90, 70, 40, 0.30)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 45); g.lineTo(W, 45); g.stroke();
    g.strokeStyle = 'rgba(41, 112, 119, 0.9)'; g.lineWidth = 3.2; g.lineCap = 'round'; g.setLineDash([11, 8]);
    g.beginPath(); g.moveTo(16, 34); g.lineTo(W - 16, 34); g.stroke();
    g.beginPath(); g.moveTo(15, 58); g.lineTo(15, H - 28); g.quadraticCurveTo(15, H - 15, 28, H - 15); g.lineTo(W - 28, H - 15); g.quadraticCurveTo(W - 15, H - 15, W - 15, H - 28); g.lineTo(W - 15, 58); g.stroke();
    T.pocket = tex(c, true, false);
  }
  { // 벽: 고르게 바른 면의 잔 요철
    const N = 256, a = noise(8, 8, 61), b = noise(32, 32, 62), d = noise(96, 96, 63), h = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) h[y * N + x] = a(x / N, y / N) * 0.5 + b(x / N, y / N) * 0.3 + d(x / N, y / N) * 0.2;
    T.wallN = tex(normalFrom(N, h, 1.3), false);
  }
  { // 카드 뒷면: 종이. 가운데에 판에 붙는 동그란 조각, 가장자리에 가는 줄
    const W = 640, H = 480, fib = noise(160, 120, 71), tone = noise(6, 5, 72);
    const c = pixels(W, H, (x, y) => { const k = 0.965 + fib(x / W, y / H) * 0.05 + (tone(x / W, y / H) - 0.5) * 0.03; return [244 * k, 238 * k, 224 * k]; });
    const g = c.getContext('2d');
    g.strokeStyle = 'rgba(47, 127, 134, 0.6)'; g.lineWidth = 9; g.beginPath(); g.roundRect(30, 30, W - 60, H - 60, 20); g.stroke();
    g.fillStyle = '#d9d4c8'; g.beginPath(); g.arc(W / 2, H / 2, 46, 0, Math.PI * 2); g.fill();
    const r = rng(77); g.fillStyle = 'rgba(120, 114, 100, 0.35)'; for (let i = 0; i < 420; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 43; g.fillRect(W / 2 + Math.cos(a) * d, H / 2 + Math.sin(a) * d, 2, 2); }
    T.back = tex(c, true, false);
  }
  { // 카드 가장자리의 은은한 빛(둥근 네모 둘레가 부드럽게 번진다). 카드보다 조금 큰 판에 그린다
    const W = 256, H = 204, AX = 1.3, AY = 0.75 + 0.3;   // 이 그림이 덮는 넓이(카드 너비를 1 로)
    const c = pixels(W, H, (x, y) => {
      const d = sdBox(((x + 0.5) / W - 0.5) * AX, ((y + 0.5) / H - 0.5) * AY, 0.5, 0.375, 0.05);
      const a = d > 0 ? Math.exp(-Math.pow(d / 0.045, 1.5)) : Math.exp(-Math.pow(-d / 0.012, 2));
      return [255, 255, 255, 255 * Math.min(1, a)];
    });
    T.halo = tex(c, true, false); T.haloSize = [AX, AY];
  }
  { // 창으로 드는 빛: 창살 넷으로 나뉜 밝은 칸. 칸 밖은 어두운 것이 아니라 덜 밝다
    const N = 512;
    const c = pixels(N, N, (x, y) => {
      const u = (x + 0.5) / N - 0.5, v = (y + 0.5) / N - 0.5;
      let k = 0;
      for (const [px, py] of [[-0.11, -0.155], [0.11, -0.155], [-0.11, 0.155], [0.11, 0.155]]) k = Math.max(k, 1 - sstep(-0.01, 0.014, sdBox(u - px, v - py, 0.098, 0.143, 0.008)));
      const col = mix([100, 105, 116], [255, 253, 250], k);
      return col;
    });
    T.window = tex(c, true, false);
  }
  return T;
}

const FONT = '"Pretendard", "Noto Sans KR", "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';

// 카드 앞면: 흰 테두리 안에 그림. 낱말을 보이는 설정이면 아래에 낱말 한 줄
export function drawFace(canvas, img, word) {
  const W = 640, H = 480, B = 17; canvas.width = W; canvas.height = H; const g = canvas.getContext('2d');
  g.fillStyle = '#fdfcf8'; g.fillRect(0, 0, W, H);
  const band = word ? 86 : 0, bw = W - B * 2, bh = H - B * 2 - band;
  g.save(); g.beginPath(); g.roundRect(B, B, bw, bh, 16); g.clip();
  if (img) { const k = Math.max(bw / img.width, bh / img.height), w = img.width * k, h = img.height * k; g.drawImage(img, B + (bw - w) / 2, B + (bh - h) / 2, w, h); } else { g.fillStyle = '#e9e4d8'; g.fillRect(B, B, bw, bh); }
  g.restore();
  if (word) { g.fillStyle = '#2a3336'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 58px ${FONT}`; g.fillText(word, W / 2, H - B * 0.5 - band / 2 - 4, W - 60); }
  return canvas;
}

// 「지금」 「다음」 글자 표: 삼베빛 천 조각에 글자
export function drawTag(T, word, W = 300) {
  const H = 120, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = g.createPattern(T.tagCloth.c, 'repeat'); g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(47, 127, 134, 0.55)'; g.lineWidth = 3; g.setLineDash([9, 7]); g.lineCap = 'round'; g.beginPath(); g.roundRect(10, 10, W - 20, H - 20, 14); g.stroke();
  g.fillStyle = '#23555b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 62px ${FONT}`; g.fillText(word, W / 2, H / 2 + 4);
  return tex(c, true, false);
}
