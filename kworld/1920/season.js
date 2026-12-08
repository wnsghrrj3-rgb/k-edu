/* 독립군의 1920년 · 철 바꾸기(2026-12-08, 1막 이른 봄) — map.js 는 그대로 두고(캐시된 옛 map.js 와 섞여도 깨지지 않게) 따로 둔다. */
import * as THREE from 'three';
import { clamp } from '../scene/kit.js';
import { fbm, floorAt, riverD, WATER_Y } from './map.js';
/* ───── 철 바꾸기(1막 이른 봄): 땅 꼭짓점 색을 여름 빛에서 마른 풀 · 갈아엎은 흙 · 높은 데 남은 눈으로 ─────
   k = 0 여름(처음 그대로) · 1 이른 봄 · 2 가을(3막) · 3 겨울(5막, 눈). 처음 부를 때 여름 색을 한 벌 떠 둔다. 땅 한 장이 모든 조각에 같은 색 묶음을 쓰므로 한 번 바꾸면 다 바뀐다. */
let _base = null, _seasonK = 0;
const AU = { gold: new THREE.Color(0xb89a52), rust: new THREE.Color(0x9a6a3a), frost: new THREE.Color(0xd8dcd6) };
const SP = { dry: new THREE.Color(0xa49a6a), dry2: new THREE.Color(0x8c8a58), snow: new THREE.Color(0xeef0ee), soil: new THREE.Color(0x8a6a48) };
export function seasonTint(mesh, GRID, k = 0) {
  if (!GRID || !mesh) return; if (Math.abs(k - _seasonK) < 0.01 && _base) return; const col = mesh.geometry.attributes.color;
  if (!_base) _base = new Float32Array(col.array);
  const { x0, z0, cs, nx, nz, h } = GRID, c = new THREE.Color(), t = new THREE.Color();
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const q = j * nx + i, o = q * 3, x = x0 + i * cs, z = z0 + j * cs, y = h[q];
    c.setRGB(_base[o], _base[o + 1], _base[o + 2]); if (k >= 3) { const n = fbm(x / 9 + 1, z / 9 + 4), sl = clamp((y - h[Math.max(0, q - 1)]) * 0, 0, 1);
      c.lerp(SP.snow, 0.72 + 0.2 * n - sl);   /* 겨울: 눈이 덮였다(얼룩지게) */
      if (y < WATER_Y + 1.2 && Math.abs(riverD(x, z)) < 24) c.lerp(AU.frost, 0.4); }
    else if (k >= 2) { const lum = c.r * 0.3 + c.g * 0.59 + c.b * 0.11, n = fbm(x / 13 + 5, z / 13 + 2), up = y - floorAt(x, z);
      t.copy(n > 0.52 ? AU.rust : AU.gold).multiplyScalar(lum / 0.5); c.lerp(t, 0.5 + 0.25 * n);   /* 가을: 누렇게 익은 풀 · 붉은 덤불 */
      if (up > 34) c.lerp(AU.frost, clamp((up - 34) / 20, 0, 1) * 0.5); }   /* 높은 데 서리 */
    else if (k > 0) { const lum = c.r * 0.3 + c.g * 0.59 + c.b * 0.11, n = fbm(x / 11 + 3, z / 11 + 8), up = y - floorAt(x, z);
      t.copy(n > 0.5 ? SP.dry : SP.dry2).multiplyScalar(lum / 0.5); c.lerp(t, k * (0.55 + 0.25 * n));   /* 마른 풀빛(밝기는 그대로) */
      if (up > 24 && n > 0.46 - (up - 24) * 0.006) c.lerp(SP.snow, k * clamp((up - 24) / 14, 0, 1) * 0.8);   /* 높은 데 북쪽 비탈에 남은 눈 */
      if (y < WATER_Y + 1.2 && Math.abs(riverD(x, z)) < 24) c.lerp(SP.snow, k * 0.35); }   /* 강가에 언 눈 */
    col.array[o] = c.r; col.array[o + 1] = c.g; col.array[o + 2] = c.b; }
  col.needsUpdate = true; _seasonK = k;
}
