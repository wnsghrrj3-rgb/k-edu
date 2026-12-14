// 걷는 길 검사: 병원에서 서는 자리 모두를 서로 오가며, 어느 걸음도 물건의 진짜 네모를 지나지 않는지 본다.
//   node special/scenes/clinic/tools/check_route.mjs
import { readFileSync } from 'node:fs';
import { makeRouter, obstacles, spotsOf, crosses, MOVED } from '../route.js';
const X = JSON.parse(readFileSync(new URL('../assets/clinic.json', import.meta.url))).spots;
const spots = spotsOf(X, MOVED), obs = obstacles(X, MOVED), route = makeRouter(X, MOVED);
let bad = 0, pairs = 0, detours = 0, worst = 0, old = 0;
for (const [an, a] of Object.entries(spots)) for (const [bn, b] of Object.entries(spots)) {
  if (an === bn) continue; pairs++;
  if (obs.some((o) => crosses(a, b, o.r))) old++;
  const path = route(a, b); if (path.length > 1) detours++;
  let p = a, len = 0;
  for (const q of path) { len += Math.hypot(q[0] - p[0], q[1] - p[1]); for (const o of obs) if (crosses(p, q, o.r)) { bad++; console.log('뚫고 지나감:', an, '→', bn, o.name, JSON.stringify(path.map((v) => v.map((n) => +n.toFixed(2))))); } p = q; }
  const last = path[path.length - 1]; if (Math.hypot(last[0] - b[0], last[1] - b[1]) > 1e-6) { bad++; console.log('끝 자리가 다름:', an, bn); }
  worst = Math.max(worst, len / Math.hypot(b[0] - a[0], b[1] - a[1]));
}
for (const [n, p] of Object.entries(spots)) for (const o of obs) if (p[0] > o.r[0] && p[0] < o.r[1] && p[1] > o.r[2] && p[1] < o.r[3]) { bad++; console.log('서는 자리가 물건 안:', n, o.name); }
console.log(`서는 자리 ${Object.keys(spots).length} · 오간 쌍 ${pairs} · 돌아간 쌍 ${detours} · 뚫고 지나간 걸음 ${bad} · 가장 많이 돌아간 비율 ${worst.toFixed(2)} · 곧장 가면 뚫는 쌍 ${old}`);
console.log('문 안 → 접수대:', JSON.stringify(route(spots.in_k, spots.desk_k).map((p) => p.map((v) => +v.toFixed(2)))));
console.log('의자 앞 → 둥근 의자:', JSON.stringify(route(spots.seat_k, spots.stool_k).map((p) => p.map((v) => +v.toFixed(2)))));
process.exit(bad ? 1 : 0);
