// 걷는 길. 접수대 · 의자 줄 · 책 선반 · 칸막이벽 · 진찰실의 의자와 수레를 뚫고 지나가지 않게 돌아간다(텃밭 route.js 와 같은 방식).
//   const route = makeRouter(SP);  route([x0, y0], [x1, y1]) → [[x, y], …, [x1, y1]]   (scene.walk 에 그대로 준다)
// 물건마다 네모를 잡고 몸 너비만큼 넓힌 뒤, 넓힌 네모의 모서리를 디딤 자리로 삼아 가장 짧은 길을 찾는다.
// 서 있는 자리나 가려는 자리가 넓힌 네모 안이면(의자 바로 앞, 접수대 앞) 그 네모는 진짜 크기로만 막는다.

const BODY = 0.2, EDGE = 0.03;
// 모델의 자리에서 코드가 옮겨 놓은 것(화면 구도를 맞추려고). [dx, dy]
export const MOVED = { cart: [-0.2, -2.1], guard_chair: [0.15, -0.2, 0.9], doc_chair: [0.1, 0] };

// 물건의 진짜 네모 [{ name, r: [x0, x1, y0, y1] }]. 모델이 적어 준 것(SP.solid)에 앞벽(문구멍 빼고)을 더한다
export function obstacles(SP, moved = {}) {
  const out = (SP.solid || []).filter((o) => o.name !== 'doc_chair').map((o) => { const m = moved[o.name]; return { name: o.name, r: m ? [o.r[0] + m[0], o.r[1] + m[0], o.r[2] + m[1], o.r[3] + m[1]] : o.r.slice() }; });
  const d = SP.door_entry, [X0, X1] = SP.room;
  out.push({ name: 'front_l', r: [X0 - 1, d.hinge[0], -0.12, 0.12] }, { name: 'front_r', r: [d.hinge[0] + d.w, X1 + 1, -0.12, 0.12] });
  return out;
}
// 서는 자리 모두(차례가 쓰는 것과 검사가 쓰는 것이 같다)
export function spotsOf(SP, moved = {}) {
  const d = SP.door_entry, dc = d.hinge[0] + d.w / 2, [dx0, dx1, dy0] = SP.desk, dm = (dx0 + dx1) / 2, ch = SP.chairs, ex = SP.door_exam, em = (ex.y0 + ex.y1) / 2, st = SP.stool, mv = (n) => moved[n] || [0, 0];
  const gc = [SP.guard_chair[0] + mv('guard_chair')[0], SP.guard_chair[1] + mv('guard_chair')[1]], gy = mv('guard_chair')[2] || 0;
  return {
    out_k: [dc - 0.18, -1.0], out_g: [dc + 0.3, -1.35], in_k: [dc + 0.05, 1.15], in_g: [dc - 0.55, 0.9],
    desk_k: [dm + 0.2, dy0 - 0.4], desk_g: [dm + 0.8, dy0 - 0.5],
    seat_k: [ch[3][0], ch[3][1] - 0.5], seat_g: [ch[4][0], ch[4][1] - 0.5], seat_p: [ch[1][0], ch[1][1] - 0.5],
    call_k: [ex.x - 0.6, em], call_g: [ex.x - 1.0, em + 0.55], in_exam: [ex.x + 0.6, em], in_exam_g: [ex.x + 0.5, em + 0.6],
    stool_k: [st[0], st[1] - 0.46], chair_g: [gc[0] + Math.sin(gy) * 0.5, gc[1] - Math.cos(gy) * 0.5], stool_p: [st[0] - 0.1, st[1] - 0.46],
    exit_p: [dc - 0.1, 0.9], away: [dc + 0.2, -1.6],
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

export function makeRouter(SP, moved = {}, skip = () => false) {
  const all = obstacles(SP, moved);
  return function route(from, to) {
    const obs = all.filter((o) => !skip(o.name)), big = obs.map((o) => grow(o.r, BODY));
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
      for (let v = 0; v < n; v++) { if (done[v] || blocked(nodes[u], nodes[v])) continue; const d = dist[u] + Math.hypot(nodes[u][0] - nodes[v][0], nodes[u][1] - nodes[v][1]); if (d < dist[v]) { dist[v] = d; prev[v] = u; } }
    }
    if (dist[1] === Infinity) return [[to[0], to[1]]];   // 길을 못 찾으면 곧장 간다(멈춰 서는 것보다 낫다). 검사가 이것을 잡는다
    const out = []; for (let v = 1; v > 0; v = prev[v]) out.unshift([nodes[v][0], nodes[v][1]]); return out;
  };
}
