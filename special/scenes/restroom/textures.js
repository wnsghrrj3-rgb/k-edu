// 화장실의 겉 무늬: 벽 타일 · 바닥 타일 · 젖빛 유리 너머의 낮. 그림 파일 없이 계산으로 만든다(모델의 UV 는 1m 가 한 칸).
import * as THREE from 'three';

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function noiseField(n, cells, seed) {
  const r = rng(seed), g = new Float32Array(cells * cells); for (let i = 0; i < g.length; i++) g[i] = r();
  const out = new Float32Array(n * n), sm = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const fx = x / n * cells, fy = y / n * cells, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = sm(fx - x0), ty = sm(fy - y0);
    const a = g[(y0 % cells) * cells + (x0 % cells)], b = g[(y0 % cells) * cells + ((x0 + 1) % cells)], c = g[((y0 + 1) % cells) * cells + (x0 % cells)], d = g[((y0 + 1) % cells) * cells + ((x0 + 1) % cells)];
    out[y * n + x] = a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
  }
  return out;
}
const fbm = (n, seed, oct = [[4, 1], [8, 0.5], [16, 0.25], [32, 0.125]]) => { const o = new Float32Array(n * n); let tot = 0; oct.forEach(([c, w], i) => { const f = noiseField(n, c, seed + i * 17); for (let k = 0; k < o.length; k++) o[k] += f[k] * w; tot += w; }); for (let k = 0; k < o.length; k++) o[k] /= tot; return o; };
function canvasTex(n, fill, srgb) {
  const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const [r, gg, b] = fill(x, y); const i = (y * n + x) * 4; im.data[i] = r; im.data[i + 1] = gg; im.data[i + 2] = b; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
function normalFrom(n, h, strength) {
  return canvasTex(n, (x, y) => {
    const l = h[y * n + ((x + n - 1) % n)], r = h[y * n + ((x + 1) % n)], u = h[((y + n - 1) % n) * n + x], d = h[((y + 1) % n) * n + x];
    let nx = (l - r) * strength, ny = (u - d) * strength, nz = 1; const k = 1 / Math.hypot(nx, ny, nz);
    return [(nx * k * 0.5 + 0.5) * 255, (-ny * k * 0.5 + 0.5) * 255, (nz * k * 0.5 + 0.5) * 255];
  }, false);
}
const hex = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// 타일 한 벌: 가로세로 2×2 장이 한 그림. 줄눈은 조금 들어가 있고 거칠다. 타일 낯은 아주 조금 볼록하다
function tiles(N, seed, { A, B, G, gw, rough, groutRough, bump, speck = 0 }) {
  const f = fbm(N, seed), fine = noiseField(N, 128, seed + 3), sp = noiseField(N, 256, seed + 7), half = N / 2;
  const hgt = new Float32Array(N * N), grout = new Uint8Array(N * N), tone = [0.0, 0.012, -0.008, 0.005];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = Math.min(x % half, half - (x % half)), dy = Math.min(y % half, half - (y % half)), d = Math.min(dx, dy);
    grout[y * N + x] = d < gw ? 1 : 0; hgt[y * N + x] = Math.min(1, d / (gw * 2.6)) + f[y * N + x] * 0.03;
  }
  return {
    map: canvasTex(N, (x, y) => { const i = y * N + x; if (grout[i]) return G; const t = 1 + tone[(x < half ? 0 : 1) + (y < half ? 0 : 2)]; const c = mixc(A, B, f[i] * 0.7 + fine[i] * 0.1); const s = speck && sp[i] > 0.86 ? 1 - speck : 1; return [c[0] * t * s, c[1] * t * s, c[2] * t * s]; }, true),
    normal: normalFrom(N, hgt, bump),
    rough: canvasTex(N, (x, y) => { const i = y * N + x; const r = grout[i] ? groutRough : rough + f[i] * 0.1 + fine[i] * 0.04; return [0, r * 255, 0]; }, false),
  };
}

export function makeTextures() {
  const N = 512, T = {};
  T.wall = tiles(N, 21, { A: hex(0xffffff), B: hex(0xf4f4f1), G: hex(0xd9d9d4), gw: 2.2, rough: 0.1, groutRough: 0.8, bump: 2.0 });          // 512 = 0.6m, 30cm 타일
  T.floor = tiles(N, 47, { A: hex(0xe9e6df), B: hex(0xdcd8cf), G: hex(0xb4b0a6), gw: 2.0, rough: 0.14, groutRough: 0.85, bump: 2.2, speck: 0.05 }); // 512 = 0.8m, 40cm 타일
  { const f = fbm(N, 91, [[8, 1], [24, 0.6], [64, 0.35]]); T.plaster = normalFrom(N, f, 2.5); }
  { // 젖빛 유리 너머: 위는 하늘빛, 아래는 흐릿한 나무 빛. 밖이 또렷이 보이지 않는다
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
    const sky = g.createLinearGradient(0, 0, 0, 256); sky.addColorStop(0, '#dcecfb'); sky.addColorStop(0.5, '#f6fbff'); sky.addColorStop(1, '#eef6e6'); g.fillStyle = sky; g.fillRect(0, 0, 512, 256);
    const r = rng(5); g.filter = 'blur(22px)';
    for (let i = 0; i < 16; i++) { g.fillStyle = ['rgba(150,196,128,0.55)', 'rgba(120,176,110,0.5)', 'rgba(182,214,150,0.5)'][i % 3]; g.beginPath(); g.ellipse(r() * 512, 200 + r() * 70, 50 + r() * 60, 30 + r() * 40, 0, 0, 7); g.fill(); }
    g.filter = 'blur(30px)'; g.fillStyle = 'rgba(255,250,236,0.75)'; g.beginPath(); g.ellipse(330, 70, 120, 70, 0, 0, 7); g.fill();
    T.frost = new THREE.CanvasTexture(c); T.frost.colorSpace = THREE.SRGBColorSpace;
  }
  return T;
}
