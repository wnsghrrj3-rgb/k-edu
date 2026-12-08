// 벽 타일 · 바닥 타일의 겉 무늬. 그림 파일 없이 계산으로 만든다(모델의 UV 는 1m = 1).
import * as THREE from 'three';

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function tex(n, fill, srgb) {
  const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = fill(x, y), i = (y * n + x) * 4; im.data[i] = v[0]; im.data[i + 1] = v[1]; im.data[i + 2] = v[2]; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
// 타일 한 벌: cells × cells 칸, 줄눈 너비 gw, 가장자리가 살짝 둥근 높이
function tiles(n, cells, gw, edge, seed, o) {
  const r = rng(seed), tone = Array.from({ length: cells * cells }, () => r()), grain = new Float32Array(n * n).map(() => r());
  const cs = n / cells, H = new Float32Array(n * n), G = new Uint8Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const fx = x % cs, fy = y % cs, d = Math.min(fx, cs - fx, fy, cs - fy), k = y * n + x;
    G[k] = d < gw ? 1 : 0; const e = Math.min(1, Math.max(0, (d - gw) / edge)); H[k] = G[k] ? 0 : 0.35 + 0.65 * e * (2 - e);
  }
  const id = (x, y) => (Math.floor(y / cs) % cells) * cells + (Math.floor(x / cs) % cells);
  const map = tex(n, (x, y) => { const k = y * n + x; if (G[k]) return o.grout.map((c) => c + (grain[k] - 0.5) * 10);
    const t = (tone[id(x, y)] - 0.5) * o.vary + (grain[k] - 0.5) * o.speck; return o.color.map((c) => Math.max(0, Math.min(255, c + t))); }, true);
  const normal = tex(n, (x, y) => { const h = (a, b) => H[((b + n) % n) * n + ((a + n) % n)] + (o.bump ? (grain[((b + n) % n) * n + ((a + n) % n)] - 0.5) * o.bump : 0);
    const nx = (h(x - 1, y) - h(x + 1, y)) * o.depth, ny = (h(x, y + 1) - h(x, y - 1)) * o.depth, m = Math.hypot(nx, ny, 1);
    return [(nx / m * 0.5 + 0.5) * 255, (ny / m * 0.5 + 0.5) * 255, (1 / m * 0.5 + 0.5) * 255]; }, false);
  const rough = tex(n, (x, y) => { const k = y * n + x, v = (G[k] ? 0.9 : o.rough + (grain[k] - 0.5) * o.roughVar) * 255; return [0, v, 0]; }, false);
  return { map, normal, rough };
}
export function makeTiles() {
  return {
    wall: tiles(512, 4, 2.5, 5, 7, { color: [236, 233, 225], grout: [186, 183, 174], vary: 7, speck: 2, depth: 1.6, rough: 0.16, roughVar: 0.04 }),      // 512 = 0.6m, 15cm 타일
    floor: tiles(512, 4, 3, 3, 23, { color: [150, 146, 138], grout: [108, 105, 99], vary: 16, speck: 18, depth: 1.2, bump: 0.5, rough: 0.62, roughVar: 0.2 }), // 512 = 0.8m, 20cm 타일
  };
}
