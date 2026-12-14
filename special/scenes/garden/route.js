// 걷는 길. 화단 · 의자 · 바구니 · 도구 걸이 · 수돗가 · 화분을 뚫고 지나가지 않게 돌아간다.
//   const route = makeRouter(X);  route([x0, y0], [x1, y1]) → [[x, y], …, [x1, y1]]  (scene.walk 에 그대로 준다)
// 방식: 물건마다 네모를 잡고 몸 너비만큼 넓힌 뒤, 넓힌 네모의 모서리를 디딤 자리로 삼아 가장 짧은 길을 찾는다.
// 서 있는 자리나 가려는 자리가 넓힌 네모 안이면(화단 바로 앞, 바구니 옆) 그 네모는 진짜 크기로만 막는다.

const BODY = 0.2;    // 아이 몸의 반 너비(넉넉하게)
const EDGE = 0.03;   // 모서리에서 조금 더 바깥을 디딘다

// 물건의 진짜 네모 [x0, x1, y0, y1]
export function obstacles(X) {
  const [bx0, bx1, by0, by1] = X.bed;
  const [qx, qy] = X.stool, [kx, ky] = X.basket, [rx, ry] = X.rack, [sx, sy] = X.sink;
  return [
    { name: 'bed', r: [bx0 - 0.06, bx1 + 0.06, by0 - 0.06, by1 + 2.0] },   // 나무 틀과 그 뒤(팻말 · 울타리 쪽). 화단 뒤로는 돌아가지 않고 앞의 흙길로 다닌다
    { name: 'stool', r: [qx - 0.2, qx + 0.2, qy - 0.14, qy + 0.14] },
    { name: 'basket', r: [kx - 0.14, kx + 0.14, ky - 0.14, ky + 0.14] },
    { name: 'rack', r: [rx - 0.86, rx + 0.86, ry - 0.2, ry + 0.3] },                                       // 걸이와 물뿌리개 선반
    { name: 'pots_l', r: [rx - 1.42, rx - 0.9, ry - 0.26, ry + 0.16] },
    { name: 'pot_r', r: [rx + 0.9, rx + 1.1, ry - 0.1, ry + 0.1] },
    { name: 'sink', r: [sx - 0.6, sx + 0.6, sy - 0.26, sy + 0.33] },
  ];
}

const grow = (r, m) => [r[0] - m, r[1] + m, r[2] - m, r[3] + m];
const inside = (p, r) => p[0] > r[0] && p[0] < r[1] && p[1] > r[2] && p[1] < r[3];

// 선분 a-b 가 네모 r 의 안을 지나는가 (가장자리를 스치는 것은 지나는 것으로 보지 않는다)
function crosses(a, b, r) {
  let t0 = 0, t1 = 1;
  const d = [b[0] - a[0], b[1] - a[1]];
  for (let k = 0; k < 2; k++) {
    const lo = r[k * 2], hi = r[k * 2 + 1];
    if (Math.abs(d[k]) < 1e-9) { if (a[k] <= lo || a[k] >= hi) return false; continue; }
    let u0 = (lo - a[k]) / d[k], u1 = (hi - a[k]) / d[k];
    if (u0 > u1) [u0, u1] = [u1, u0];
    t0 = Math.max(t0, u0); t1 = Math.min(t1, u1);
    if (t0 >= t1 - 1e-9) return false;
  }
  return true;
}

export function makeRouter(X, skip = () => false) {
  const all = obstacles(X);
  // 길을 찾을 때마다 지금 막는 물건만 본다(skip(name) 이 참이면 뺀다: 손에 든 바구니 같은 것)
  return function route(from, to) {
    const obs = all.filter((o) => !skip(o.name));
    const big = obs.map((o) => grow(o.r, BODY));
    // 끝 자리가 넓힌 네모 안이면 그 네모는 진짜 크기로만 막는다
    const soft = big.map((g) => inside(from, g) || inside(to, g));
    const blocked = (a, b) => obs.some((o, i) => crosses(a, b, soft[i] ? o.r : big[i]));
    if (!blocked(from, to)) return [[to[0], to[1]]];
    // 디딤 자리: 넓힌 네모의 모서리(다른 네모 안에 든 것은 뺀다)
    const nodes = [from, to];
    big.forEach((g, i) => {
      const e = grow(g, EDGE);
      for (const p of [[e[0], e[2]], [e[1], e[2]], [e[0], e[3]], [e[1], e[3]]]) {
        if (big.some((h, j) => j !== i && inside(p, h))) continue;
        if (obs.some((o) => inside(p, o.r))) continue;
        nodes.push(p);
      }
    });
    // 가장 짧은 길(디딤 자리가 스물 남짓이라 그냥 다 본다)
    const n = nodes.length, dist = new Array(n).fill(Infinity), prev = new Array(n).fill(-1), done = new Array(n).fill(false);
    dist[0] = 0;
    for (;;) {
      let u = -1;
      for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i;
      if (u < 0 || dist[u] === Infinity || u === 1) break;
      done[u] = true;
      for (let v = 0; v < n; v++) {
        if (done[v] || blocked(nodes[u], nodes[v])) continue;
        const d = dist[u] + Math.hypot(nodes[u][0] - nodes[v][0], nodes[u][1] - nodes[v][1]);
        if (d < dist[v]) { dist[v] = d; prev[v] = u; }
      }
    }
    if (dist[1] === Infinity) return [[to[0], to[1]]];   // 길을 못 찾으면 예전처럼 곧장 간다(멈춰 서는 것보다 낫다)
    const out = [];
    for (let v = 1; v > 0; v = prev[v]) out.unshift([nodes[v][0], nodes[v][1]]);
    return out;
  };
}
