// 무늬 두 장을 그 자리에서 만든다(바깥 그림을 부르지 않는다). 둘 다 이어 붙여도 이음매가 없다.
//   ripple  rg = 잔물결의 기울기(x, z), b = 높이
//   noise   r = 뭉게 무늬(구름), g = 그물 무늬(거품), b = 또 다른 뭉게 무늬, a = 알갱이(모래알)
import * as THREE from 'three';

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// 주기가 있는 그래디언트 무늬 한 겹. 값은 대략 -1..1
function perlin(N, period, r) {
  const g = new Float32Array(period * period * 2);
  for (let i = 0; i < period * period; i++) { const a = r() * Math.PI * 2; g[2 * i] = Math.cos(a); g[2 * i + 1] = Math.sin(a); }
  const out = new Float32Array(N * N), f = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const dot = (ix, iy, dx, dy) => { const k = ((iy % period) * period + (ix % period)) * 2; return g[k] * dx + g[k + 1] * dy; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const fx = (x / N) * period, fy = (y / N) * period, ix = Math.floor(fx), iy = Math.floor(fy), dx = fx - ix, dy = fy - iy, u = f(dx), v = f(dy);
    const a = dot(ix, iy, dx, dy), b = dot(ix + 1, iy, dx - 1, dy), c = dot(ix, iy + 1, dx, dy - 1), d = dot(ix + 1, iy + 1, dx - 1, dy - 1);
    out[y * N + x] = (a + (b - a) * u + (c + (d - c) * u - (a + (b - a) * u)) * v) * 1.5;
  }
  return out;
}
function fbm(N, periods, r) {
  const out = new Float32Array(N * N); let amp = 1, sum = 0;
  for (const p of periods) { const l = perlin(N, p, r); for (let i = 0; i < out.length; i++) out[i] += l[i] * amp; sum += amp; amp *= 0.52; }
  for (let i = 0; i < out.length; i++) out[i] = Math.min(1, Math.max(0, 0.5 + (out[i] / sum) * 0.95));
  return out;
}
// 그물 무늬: 칸 경계에서 1, 칸 안에서 0
function lace(N, C, r) {
  const pts = new Float32Array(C * C * 2);
  for (let i = 0; i < C * C; i++) { pts[2 * i] = r(); pts[2 * i + 1] = r(); }
  const out = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const fx = (x / N) * C, fy = (y / N) * C, cx = Math.floor(fx), cy = Math.floor(fy); let f1 = 9, f2 = 9;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const gx = cx + i, gy = cy + j, k = ((((gy % C) + C) % C) * C + (((gx % C) + C) % C)) * 2;
      const dx = gx + pts[k] - fx, dy = gy + pts[k + 1] - fy, d = Math.sqrt(dx * dx + dy * dy);
      if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d;
    }
    const e = f2 - f1; out[y * N + x] = 1 - Math.min(1, e / 0.22);
  }
  return out;
}

function tex(data, N, aniso) {
  const t = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = aniso; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true;
  return t;
}

export function makeTextures(aniso = 8) {
  const N = 256, r = rng(20261208);
  // ── 잔물결: 정수 물결수의 물결을 여럿 더한다(이어 붙여도 맞는다)
  const M = 56, W = [];
  for (let i = 0; i < M; i++) {
    let kx = 0, kz = 0, k = 0;
    while (k < 2 || k > 15) { kx = Math.round((r() * 2 - 1) * 9); kz = Math.round((r() * 2 - 1) * 14); k = Math.hypot(kx, kz); }
    W.push({ kx, kz, a: Math.pow(k, -1.55) * (0.35 + 0.65 * (kz * kz) / (k * k)), ph: r() * Math.PI * 2 });
  }
  const H = new Float32Array(N * N), SX = new Float32Array(N * N), SZ = new Float32Array(N * N);
  const TAU = Math.PI * 2;
  for (const w of W) {
    const cx = new Float32Array(N), sx = new Float32Array(N), cz = new Float32Array(N), sz = new Float32Array(N);
    for (let i = 0; i < N; i++) { const ax = TAU * w.kx * i / N + w.ph, az = TAU * w.kz * i / N; cx[i] = Math.cos(ax); sx[i] = Math.sin(ax); cz[i] = Math.cos(az); sz[i] = Math.sin(az); }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const c = cx[x] * cz[y] - sx[x] * sz[y], s = sx[x] * cz[y] + cx[x] * sz[y], i = y * N + x;
      H[i] += w.a * c; SX[i] -= w.a * w.kx * s; SZ[i] -= w.a * w.kz * s;
    }
  }
  let rms = 0, hm = 0; for (let i = 0; i < N * N; i++) { rms += SX[i] * SX[i] + SZ[i] * SZ[i]; hm = Math.max(hm, Math.abs(H[i])); }
  rms = Math.sqrt(rms / (N * N * 2));
  const rip = new Uint8Array(N * N * 4), enc = (v) => Math.max(0, Math.min(255, Math.round((0.5 + 0.5 * v) * 255)));
  for (let i = 0; i < N * N; i++) { rip[4 * i] = enc(SX[i] / (3 * rms)); rip[4 * i + 1] = enc(SZ[i] / (3 * rms)); rip[4 * i + 2] = enc(H[i] / hm); rip[4 * i + 3] = 255; }

  // ── 뭉게 · 그물 · 알갱이
  const a = fbm(N, [3, 6, 12, 24, 48], r), b = fbm(N, [5, 10, 20, 40, 80], r), l1 = lace(N, 9, r), l2 = lace(N, 21, r);
  const nz = new Uint8Array(N * N * 4);
  for (let i = 0; i < N * N; i++) {
    nz[4 * i] = Math.round(a[i] * 255); nz[4 * i + 1] = Math.round(Math.min(1, Math.pow(l1[i], 2.2) * 0.75 + Math.pow(l2[i], 2.6) * 0.5) * 255);
    nz[4 * i + 2] = Math.round(b[i] * 255); nz[4 * i + 3] = Math.round(r() * 255);
  }
  return { ripple: tex(rip, N, aniso), noise: tex(nz, N, aniso) };
}
