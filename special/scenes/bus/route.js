// 걷는 길. 모두 버스 좌표로 적는다(X 앞 · Y 왼쪽 · 길바닥이 0). 인도도 버스 좌표다: 멈춘 버스 옆의 인도는 y < −1.52.
// 자리 · 기사 칸 · 카드 대는 곳 · 기둥 · 버스 옆벽(문구멍 빼고) · 정류장 기둥을 뚫고 지나가지 않게 돌아간다(병원 · 텃밭 route.js 와 같은 방식).
//   const route = makeRouter(BD, 'a');  route([x0, y0], [x1, y1]) → [[x, y], …, [x1, y1]]
// 서는 자리는 spotsOf 하나에 모아 둔다: 차례(flow.js)와 검사(tools/check_route.mjs)가 같은 것을 쓴다.

const BODY = 0.17, EDGE = 0.03;
export const LANE_Y = -10.25, CURB_Y = -11.72, LINE_Y = -12.4;      // 버스 가운데(오른쪽 옆구리가 인도 턱 끝 −11.5 에 닿는다) · 인도가 시작되는 곳 · 노란 선의 가운데
export const STOP_A = -11.0, STOP_D = 12.0;                         // 타는 정류장: 멈춘 버스의 앞문 가운데(세계 x) · 내리는 정류장: 뒷문 가운데
const LY = (worldY) => worldY - LANE_Y;        // 세계 y → 버스 y
export const POLE_A = -2.2, POLE_D = -2.4, POLE_Y = -12.02;                  // 정류장 기둥: 문 가운데에서 잰 자리(버스의 두 문 사이, 문 앞을 막지 않는다)
export const LINE_L = LY(LINE_Y);              // 노란 선(버스 좌표로 −2.2)

// 물건의 진짜 네모 [{ name, r: [x0, x1, y0, y1] }]. where: 'a' 타는 정류장(앞문 앞에 기둥) · 'd' 내리는 정류장(뒷문 앞에 기둥)
export function obstacles(BD, where = 'a') {
  const out = (BD.solid || []).map((r, i) => ({ name: 's' + i, r: r.slice(0, 4) }));
  const hw = BD.half_w, hl = BD.len / 2, f = BD.doors.front, d = BD.doors.rear, T = 0.1;
  // 오른쪽 옆벽: 문구멍 둘을 뺀 세 토막. 왼쪽 벽 · 앞 · 뒤
  out.push({ name: 'wall_r0', r: [-hl, d.x0, -hw, -hw + T] }, { name: 'wall_r1', r: [d.x1, f.x0, -hw, -hw + T] }, { name: 'wall_r2', r: [f.x1, hl, -hw, -hw + T] });
  out.push({ name: 'wall_l', r: [-hl, hl, hw - T, hw] }, { name: 'wall_f', r: [hl - T, hl, -hw, hw] }, { name: 'wall_b', r: [-hl, -hl + T, -hw, hw] });
  const px = where === 'a' ? (f.x0 + f.x1) / 2 + POLE_A : (d.x0 + d.x1) / 2 + POLE_D, py = LY(POLE_Y);
  out.push({ name: 'stop_pole', r: [px - 0.1, px + 0.1, py - 0.1, py + 0.1] });
  return out;
}
// 서는 자리 모두. seat: 아이와 보호자가 앉는 줄
export function spotsOf(BD) {
  const f = BD.doors.front, d = BD.doors.rear, fx = (f.x0 + f.x1) / 2, dx = (d.x0 + d.x1) / 2, hw = BD.half_w, K = BD.seats.kid, G = BD.seats.guardian, P = BD.pole_hold, C = BD.card;
  return {
    // 타는 정류장(버스가 멈췄을 때의 버스 좌표)
    wait_k: [fx - 0.35, LY(-13.1)], wait_g: [fx - 0.83, LY(-13.1)], wait_p: [fx - 1.8, LY(-13.2)],
    back_k: [fx - 0.35, LY(-13.6)], back_g: [fx - 0.83, LY(-13.6)], back_p: [fx - 1.8, LY(-13.7)],
    come_k: [fx + 2.4, LY(-14.1)], come_g: [fx + 1.9, LY(-14.2)],
    f_out: [fx, -hw - 0.5], f_step: [fx, -hw + 0.22], f_in: [fx - 0.12, -0.6],
    card_k: [C[0] + 0.28, C[1] - 0.34], card_g: [fx + 0.1, -0.62], card_p: [C[0] + 0.28, C[1] - 0.34],
    row_k: [K[0] + 0.22, 0.04], row_g: [G[0] + 0.3, -0.05], pal_row: [1.32, -0.05],
    pole_k: [P[0], P[1] + 0.36], pole_g: [P[0] + 0.62, 0.02],
    // 내리는 정류장
    r_aisle: [dx, 0.0], r_in: [dx, -0.62], r_step: [dx, -hw + 0.22], r_out: [dx, -hw - 0.5],
    off_k: [dx - 0.15, LY(-13.45)], off_g: [dx - 0.65, LY(-13.45)], away: [dx - 3.2, LY(-13.2)],
  };
}

const grow = (r, m) => [r[0] - m, r[1] + m, r[2] - m, r[3] + m];
const inside = (p, r) => p[0] > r[0] && p[0] < r[1] && p[1] > r[2] && p[1] < r[3];
// 선분 a-b 가 네모 r 의 안을 지나는가 (가장자리를 스치는 것은 지나는 것으로 보지 않는다)
export function crosses(a, b, r) {
  let t0 = 0, t1 = 1; const d = [b[0] - a[0], b[1] - a[1]];
  for (let k = 0; k < 2; k++) {
    const lo = r[k * 2], hi = r[k * 2 + 1];
    if (Math.abs(d[k]) < 1e-9) { if (a[k] <= lo || a[k] >= hi) return false; continue; }
    let u0 = (lo - a[k]) / d[k], u1 = (hi - a[k]) / d[k]; if (u0 > u1) [u0, u1] = [u1, u0];
    t0 = Math.max(t0, u0); t1 = Math.min(t1, u1); if (t0 >= t1 - 1e-9) return false;
  }
  return true;
}

export function makeRouter(BD, where = 'a') {
  const obs = obstacles(BD, where), big = obs.map((o) => grow(o.r, BODY));
  return function route(from, to) {
    const soft = big.map((g) => inside(from, g) || inside(to, g));
    const blocked = (a, b) => obs.some((o, i) => crosses(a, b, soft[i] ? o.r : big[i]));
    if (!blocked(from, to)) return [[to[0], to[1]]];
    const nodes = [from, to];
    big.forEach((g, i) => { const e = grow(g, EDGE);
      for (const p of [[e[0], e[2]], [e[1], e[2]], [e[0], e[3]], [e[1], e[3]]]) { if (big.some((h, j) => j !== i && inside(p, h))) continue; if (obs.some((o) => inside(p, o.r))) continue; nodes.push(p); } });
    const n = nodes.length, dist = new Array(n).fill(Infinity), prev = new Array(n).fill(-1), done = new Array(n).fill(false); dist[0] = 0;
    for (;;) {
      let u = -1; for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i;
      if (u < 0 || dist[u] === Infinity || u === 1) break; done[u] = true;
      for (let v = 0; v < n; v++) { if (done[v] || blocked(nodes[u], nodes[v])) continue; const dd = dist[u] + Math.hypot(nodes[u][0] - nodes[v][0], nodes[u][1] - nodes[v][1]); if (dd < dist[v]) { dist[v] = dd; prev[v] = u; } }
    }
    if (dist[1] === Infinity) return [[to[0], to[1]]];   // 길을 못 찾으면 곧장 간다. 검사가 이것을 잡는다
    const out = []; for (let v = 1; v > 0; v = prev[v]) out.unshift([nodes[v][0], nodes[v][1]]); return out;
  };
}
