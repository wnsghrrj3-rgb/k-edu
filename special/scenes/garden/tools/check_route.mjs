// 걷는 길 검사: 텃밭에서 서는 자리 모두를 서로 오가며, 어느 걸음도 물건의 진짜 네모를 지나지 않는지 본다.
//   node special/scenes/garden/tools/check_route.mjs
import { readFileSync } from 'node:fs';
import { makeRouter, obstacles } from '../route.js';
const X = JSON.parse(readFileSync(new URL('../assets/garden.json', import.meta.url)));
const spots = {
  walk_in: [-2.3, -0.55], home: [X.stand_home[0], X.stand_home[1]], rack_idle: [X.rack[0] - 0.72, 0.62],
  hook_trowel: [X.hooks.trowel[0] + 0.02, 0.86], hook_can: [X.hooks.can[0] - 0.02, 0.86], hook_gloves: [X.hooks.gloves[0] + 0.02, 0.86],
  bed0: [X.plants[0][0] - 0.3, -0.05], bed1: [X.plants[1][0] - 0.3, -0.05], bed2: [X.plants[2][0] - 0.3, -0.05],
  packet: [X.stool[0] - 0.36, X.stool[1] - 0.42], look: [-0.62, -0.06], weed0: [X.weeds[0][0] - 0.28, -0.05], weed1: [X.weeds[1][0] - 0.28, -0.05],
  basket: [X.basket[0] - 0.3, X.basket[1] - 0.12], back: [-1.0, -0.06], sink: [X.stand_sink[0], X.stand_sink[1]],
};
const obs = obstacles(X);
const hit = (a, b, r) => { let t0 = 0, t1 = 1; const d = [b[0] - a[0], b[1] - a[1]]; for (let k = 0; k < 2; k++) { const lo = r[k * 2], hi = r[k * 2 + 1]; if (Math.abs(d[k]) < 1e-9) { if (a[k] <= lo || a[k] >= hi) return false; continue; } let u0 = (lo - a[k]) / d[k], u1 = (hi - a[k]) / d[k]; if (u0 > u1) [u0, u1] = [u1, u0]; t0 = Math.max(t0, u0); t1 = Math.min(t1, u1); if (t0 >= t1 - 1e-9) return false; } return true; };
let bad = 0, pairs = 0, detours = 0, worst = 0;
for (const carry of [false, true]) {
  const route = makeRouter(X, (n) => carry && n === 'basket');
  for (const [an, a] of Object.entries(spots)) for (const [bn, b] of Object.entries(spots)) {
    if (an === bn) continue; pairs++;
    const path = route(a, b); if (path.length > 1) detours++;
    let p = a, len = 0;
    for (const q of path) {
      len += Math.hypot(q[0] - p[0], q[1] - p[1]);
      for (const o of obs) { if (carry && o.name === 'basket') continue; if (hit(p, q, o.r)) { bad++; console.log('뚫고 지나감:', an, '→', bn, o.name, JSON.stringify(path)); } }
      p = q;
    }
    const last = path[path.length - 1]; if (Math.hypot(last[0] - b[0], last[1] - b[1]) > 1e-6) { bad++; console.log('끝 자리가 다름:', an, bn); }
    worst = Math.max(worst, len / Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
}
// 예전(곧장 가기)에는 몇 쌍이 뚫고 지나갔는지도 센다
let old = 0; for (const a of Object.values(spots)) for (const b of Object.values(spots)) { if (a === b) continue; if (obs.some((o) => hit(a, b, o.r))) old++; }
const r0 = makeRouter(X);
console.log(`오간 쌍 ${pairs} · 돌아간 쌍 ${detours} · 뚫고 지나간 걸음 ${bad} · 가장 많이 돌아간 비율 ${worst.toFixed(2)} · 예전에는 뚫고 지나간 쌍 ${old}`);
console.log('걸이 → 수돗가:', JSON.stringify(r0(spots.rack_idle, spots.sink).map((p) => p.map((v) => +v.toFixed(2)))));
console.log('수돗가 → 화단 가운데:', JSON.stringify(r0(spots.sink, spots.bed1).map((p) => p.map((v) => +v.toFixed(2)))));
process.exit(bad ? 1 : 0);
