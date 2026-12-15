// 걷는 길 검사: 인도 · 계단 · 통로 · 자리. 서는 자리를 서로 오가며 어느 걸음도 물건(자리 · 벽 · 칸막이 · 기둥)의 진짜 네모를 지나지 않는지,
// 버스 밖의 걸음이 문 앞 말고는 인도 턱을 넘지 않는지(찻길에 닿는 걸음 0), 기다리는 자리가 모두 노란 선 뒤인지 본다.
//   node special/scenes/bus/tools/check_route.mjs
import { readFileSync } from 'node:fs';
import { makeRouter, obstacles, spotsOf, crosses, CURB_Y, LANE_Y, LINE_Y } from '../route.js';
const BD = JSON.parse(readFileSync(new URL('../assets/bus.json', import.meta.url)));
const S = spotsOf(BD), hw = BD.half_w, curb = CURB_Y - LANE_Y, line = LINE_Y - LANE_Y, f = BD.doors.front, d = BD.doors.rear;
const groups = { a: ['wait_k', 'wait_g', 'wait_p', 'back_k', 'back_g', 'back_p', 'come_k', 'come_g', 'f_out', 'f_step', 'f_in', 'card_k', 'card_g', 'card_p', 'row_k', 'row_g', 'pal_row', 'pole_k', 'pole_g', 'r_aisle', 'r_in'],
  d: ['row_k', 'row_g', 'pole_k', 'pole_g', 'r_aisle', 'r_in', 'r_step', 'r_out', 'off_k', 'off_g', 'away'] };
let bad = 0, pairs = 0, detours = 0, road = 0, worst = 0;
for (const where of ['a', 'd']) { const obs = obstacles(BD, where), route = makeRouter(BD, where);
  for (const an of groups[where]) for (const bn of groups[where]) { if (an === bn) continue; const a = S[an], b = S[bn]; if (!a || !b) { bad++; console.log('없는 자리:', an, bn); continue; } pairs++;
    const path = route(a, b); if (path.length > 1) detours++; let p = a, len = 0;
    for (const q of path) { len += Math.hypot(q[0] - p[0], q[1] - p[1]);
      for (const o of obs) if (crosses(p, q, o.r)) { bad++; console.log('뚫고 지나감:', where, an, '→', bn, o.name); }
      // 찻길: 버스 밖(옆벽 바깥)에서 인도 턱보다 찻길 쪽인 점. 문 앞 너비 안에서만 허락한다
      for (let k = 0; k <= 20; k++) { const x = p[0] + (q[0] - p[0]) * k / 20, y = p[1] + (q[1] - p[1]) * k / 20; if (y < -hw && y > curb + 0.02 && ![f, d].some((D) => x >= D.x0 - 0.05 && x <= D.x1 + 0.05)) { road++; console.log('찻길 쪽 걸음:', where, an, '→', bn, x.toFixed(2), y.toFixed(2)); break; } }
      p = q; }
    worst = Math.max(worst, len / Math.max(0.01, Math.hypot(b[0] - a[0], b[1] - a[1]))); }
  for (const n of groups[where]) for (const o of obs) { const p = S[n]; if (p[0] > o.r[0] && p[0] < o.r[1] && p[1] > o.r[2] && p[1] < o.r[3]) { bad++; console.log('서는 자리가 물건 안:', n, o.name); } } }
const behind = ['wait_k', 'wait_g', 'wait_p', 'back_k', 'back_g', 'back_p', 'come_k', 'come_g', 'off_k', 'off_g', 'away'].filter((n) => S[n][1] > line - 0.3);
if (behind.length) { bad++; console.log('노란 선에서 0.3m 안쪽에 서는 자리:', behind.join(' ')); }
console.log(`서는 자리 ${Object.keys(S).length} · 오간 쌍 ${pairs} · 돌아간 쌍 ${detours} · 뚫고 지나간 걸음 ${bad} · 찻길에 닿는 걸음 ${road} · 가장 많이 돌아간 비율 ${worst.toFixed(2)} · 노란 선(버스 좌표 ${line.toFixed(2)}) 뒤 가장 가까운 기다리는 자리 ${(line - Math.max(S.wait_k[1], S.wait_g[1], S.wait_p[1], S.off_k[1], S.off_g[1])).toFixed(2)}m`);
process.exit(bad || road ? 1 : 0);
