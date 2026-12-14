// 걷는 길 검사: 미용실에서 서는 자리 모두를 (사람마다) 서로 오가며, 어느 걸음도 물건의 진짜 자리를 지나지 않는지 본다.
//   node special/scenes/haircut/tools/check_route.mjs
import { readFileSync } from 'node:fs';
import { makeNav, spotsOf, WHO, inSolid } from '../route.js';
const SP = JSON.parse(readFileSync(new URL('../assets/salon.json', import.meta.url))).spots;
const nav = makeNav(SP), spots = spotsOf(SP);
const hitSeg = (a, b) => { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.01)); for (let t = 0; t <= n; t++) { const x = a[0] + (b[0] - a[0]) * t / n, y = a[1] + (b[1] - a[1]) * t / n; for (let k = 0; k < SP.solid.length; k++) if (inSolid(SP.solid[k], x, y, 0.05)) return k; } return -1; };
const NAME = ['왼쪽 미용 의자', '주인공의 미용 의자', '거울 벽 선반', '화분(안쪽)', '기다리는 긴 의자', '둥근 탁자', '화분(창가)', '병 선반', '들어오는 벽(창)', '들어오는 벽(문 옆)'];
let bad = 0, pairs = 0, detours = 0, worst = 0, old = 0;
for (const [who, names] of Object.entries(WHO)) {
  for (const n of names) if (!nav.free(...spots[n])) { bad++; console.log('서는 자리가 막힌 곳:', who, n, spots[n]); }
  for (const an of names) for (const bn of names) {
    if (an === bn) continue; pairs++;
    const a = spots[an], b = spots[bn], path = nav.path(a, b);
    if (!path) { bad++; console.log('길 없음:', who, an, '→', bn); continue; }
    if (path.length > 1) detours++;
    if (hitSeg(a, b) >= 0) old++;
    let p = a, len = 0;
    for (const q of path) { len += Math.hypot(q[0] - p[0], q[1] - p[1]); const k = hitSeg(p, q); if (k >= 0) { bad++; console.log('뚫고 지나감:', who, an, '→', bn, NAME[k], JSON.stringify(path)); } p = q; }
    const last = path[path.length - 1]; if (Math.hypot(last[0] - b[0], last[1] - b[1]) > 1e-6) { bad++; console.log('끝 자리가 다름:', who, an, bn); }
    worst = Math.max(worst, len / Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
}
console.log(`사람 ${Object.keys(WHO).length} · 오간 쌍 ${pairs} · 돌아간 쌍 ${detours} · 뚫고 지나간 걸음 ${bad} · 가장 많이 돌아간 비율 ${worst.toFixed(2)} · 곧장 갔다면 뚫고 지나갔을 쌍 ${old}`);
const r = (a, b) => JSON.stringify((nav.path(spots[a], spots[b]) || []).map((p) => p.map((v) => +v.toFixed(2))));
console.log('아이: 인사 자리 → 기다리는 의자', r('greet', 'sofa_kid'));
console.log('아이: 기다리는 의자 → 미용 의자 옆', r('sofa_kid', 'chair_side'));
console.log('미용사: 의자 뒤 → 도구 선반', r('work', 'tools'));
console.log('앞 손님: 미용 의자 옆 → 문 밖', r('chair_side', 'door_out'));
process.exit(bad ? 1 : 0);
