// 바닥 타일 · 보도 · 아스팔트 · 나무 같은 겉 무늬. 그림 파일 없이 계산으로 만든다(1m 가 한 칸이 되도록 모델의 UV 를 펼쳐 두었다).
import * as THREE from 'three';

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
// 부드러운 잡음(이어 붙는다)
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
// 높이 → 요철 그림
function normalFrom(n, h, strength) {
  return canvasTex(n, (x, y) => {
    const l = h[y * n + ((x + n - 1) % n)], r = h[y * n + ((x + 1) % n)], u = h[((y + n - 1) % n) * n + x], d = h[((y + 1) % n) * n + x];
    let nx = (l - r) * strength, ny = (d - u) * strength, nz = 1; const m = Math.hypot(nx, ny, nz);
    return [(nx / m * 0.5 + 0.5) * 255, (ny / m * 0.5 + 0.5) * 255, (nz / m * 0.5 + 0.5) * 255];
  }, false);
}
const hex = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export function makeTextures() {
  const N = 512, T = {};
  { // 바닥 타일: 512 = 1.2m, 60cm 타일 넷
    const f = fbm(N, 11), fine = noiseField(N, 128, 5), tone = [0, 0.012, -0.01, 0.006], hgt = new Float32Array(N * N), grout = new Uint8Array(N * N);
    const half = N / 2, gw = 2.2;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = Math.min(x % half, half - (x % half)), dy = Math.min(y % half, half - (y % half)), d = Math.min(dx, dy); grout[y * N + x] = d < gw ? 1 : 0; hgt[y * N + x] = Math.min(1, d / 5) + f[y * N + x] * 0.04; }
    const A = hex(0xe8e5de), Bc = hex(0xd9d5cc), G = hex(0xb9b5ab);
    T.tile = {
      map: canvasTex(N, (x, y) => { const i = y * N + x; if (grout[i]) return G; const t = tone[(x < half ? 0 : 1) + (y < half ? 0 : 2)]; const c = mixc(A, Bc, f[i] * 0.6 + fine[i] * 0.12); return [c[0] * (1 + t), c[1] * (1 + t), c[2] * (1 + t)]; }, true),
      normal: normalFrom(N, hgt, 2.2),
      rough: canvasTex(N, (x, y) => { const i = y * N + x; const r = grout[i] ? 0.85 : 0.16 + f[i] * 0.14 + fine[i] * 0.05; return [0, r * 255, 0]; }, false),
    };
  }
  { // 보도 블록: 512 = 1.6m, 20×10cm 벽돌 모양
    const f = fbm(N, 23), fine = noiseField(N, 160, 9), hgt = new Float32Array(N * N), r = rng(77);
    const bw = N / 8, bh = N / 16, tones = new Float32Array(16 * 9); for (let i = 0; i < tones.length; i++) tones[i] = r();
    const cols = [hex(0xb7b2a8), hex(0xa9a59c), hex(0xc2bcb0), hex(0xb0a79a)], G = hex(0x8d8a83), g = new Uint8Array(N * N), id = new Uint16Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const row = Math.floor(y / bh), xo = (x + (row % 2) * bw / 2) % N, col = Math.floor(xo / bw); const dx = Math.min(xo % bw, bw - (xo % bw)), dy = Math.min(y % bh, bh - (y % bh)), d = Math.min(dx, dy); g[y * N + x] = d < 1.6 ? 1 : 0; id[y * N + x] = row * 9 + col; hgt[y * N + x] = Math.min(1, d / 4) + fine[y * N + x] * 0.25; }
    T.paver = { map: canvasTex(N, (x, y) => { const i = y * N + x; if (g[i]) return G; const c = cols[Math.floor(tones[id[i]] * 4) % 4], k = 0.9 + f[i] * 0.16 + fine[i] * 0.08; return [c[0] * k, c[1] * k, c[2] * k]; }, true), normal: normalFrom(N, hgt, 2.4) };
  }
  { const f = fbm(N, 31), fine = noiseField(N, 200, 3), sp = noiseField(N, 256, 41), h = new Float32Array(N * N); for (let i = 0; i < h.length; i++) h[i] = fine[i] * 0.6 + sp[i] * 0.4;
    T.asphalt = { map: canvasTex(N, (x, y) => { const i = y * N + x, k = 48 + f[i] * 22 + (sp[i] > 0.8 ? 26 : 0) + fine[i] * 10; return [k, k + 1, k + 3]; }, true), normal: normalFrom(N, h, 1.6) }; }
  { const f = fbm(N, 53), streak = new Float32Array(N * N), r = rng(5); const rows = new Float32Array(N); for (let y = 0; y < N; y++) rows[y] = r();
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) streak[y * N + x] = 0.5 + 0.5 * Math.sin((y + f[y * N + x] * 26) * 0.55 + Math.sin(x * 0.012) * 3);
    const A = hex(0xc49a6a), Bc = hex(0x9f7449);
    T.wood = { map: canvasTex(N, (x, y) => { const i = y * N + x; const c = mixc(A, Bc, streak[i] * 0.16 + f[i] * 0.3 + (rows[y] - 0.5) * 0.22); return c; }, true), normal: normalFrom(N, streak, 0.12) }; }
  { const f = fbm(N, 61), h = new Float32Array(N * N), A = hex(0xdcd8cf), Bc = hex(0xcfcbc1), g = new Uint8Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = Math.min(x, N - x), dy = Math.min(y % (N / 2), N / 2 - (y % (N / 2))), d = Math.min(dx, dy); g[y * N + x] = d < 1.5 ? 1 : 0; h[y * N + x] = Math.min(1, d / 3); }
    T.panel = { map: canvasTex(N, (x, y) => { const i = y * N + x; return g[i] ? hex(0xaaa69c) : mixc(A, Bc, f[i]); }, true), normal: normalFrom(N, h, 1.6) }; }
  { const fine = noiseField(N, 256, 71), f = fbm(N, 73); T.ceil = { map: canvasTex(N, (x, y) => { const i = y * N + x, k = 236 + f[i] * 10 - (fine[i] > 0.82 ? 22 : 0); return [k, k, k - 3]; }, true) }; }
  { const f = fbm(N, 91, [[8, 1], [24, 0.6], [64, 0.35]]); T.plaster = normalFrom(N, f, 3); T.plaster.repeat.set(0.5, 0.5); }
  return T;
}
