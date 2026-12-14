// 걷는 길. 아이 · 미용사 · 보호자 · 앞 손님이 의자 · 긴 의자 · 탁자 · 화분 · 선반 · 벽을 뚫고 지나가지 않게 돌아간다.
//   const nav = makeNav(spots);  nav.path([x0, y0], [x1, y1]) → [[x, y], …, [x1, y1]]  (없으면 null)
// 방식: 바닥을 10cm 칸으로 나누고, 물건을 몸 너비만큼 넓혀 막은 뒤 가장 짧은 길을 찾는다. 곧게 갈 수 있는 데는 곧게 편다.
// 좌표는 블렌더(X 오른쪽 · Y 안쪽). 문 밖의 보도(Y < 0)까지 한 판이다. 들어오는 벽은 문 자리만 비어 있다.

export const BODY = 0.2;                 // 몸의 반 너비(넉넉하게)
const C = 0.1;

// 물건의 진짜 자리: 네모 [x0, x1, y0, y1] 또는 동그라미 [x, y, r]
export const solids = (SP) => SP.solid;
export const inSolid = (o, x, y, grow = 0) => (o.length === 3 ? Math.hypot(x - o[0], y - o[1]) < o[2] + grow : x > o[0] - grow && x < o[1] + grow && y > o[2] - grow && y < o[3] + grow);

export function makeNav(SP) {
  const [RX0, RX1, , RY1] = SP.room, X0 = RX0, X1 = RX1, Y0 = -2.2, Y1 = RY1;
  const NX = Math.round((X1 - X0) / C), NY = Math.round((Y1 - Y0) / C), blk = new Uint8Array(NX * NY);
  const I = (x) => Math.floor((x - X0) / C), J = (y) => Math.floor((y - Y0) / C), ok = (i, j) => i >= 0 && j >= 0 && i < NX && j < NY, PX = (i) => X0 + (i + 0.5) * C, PY = (j) => Y0 + (j + 0.5) * C;
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const x = PX(i), y = PY(j);
    let b = y < Y0 + 0.2 || (y > -0.15 && (x < X0 + 0.3 || x > X1 - 0.3));      // 방 안에서는 옆 벽에서 한 뼘 떨어져 걷는다
    for (const o of SP.solid) b ||= inSolid(o, x, y, BODY);
    blk[j * NX + i] = b ? 1 : 0;
  }
  const free = (x, y) => { const i = I(x), j = J(y); return ok(i, j) && !blk[j * NX + i]; };
  function nearest(x, y, maxR = 3) {
    if (free(x, y)) return [x, y];
    let best = null, bd = maxR * maxR;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) if (!blk[j * NX + i]) { const d = (PX(i) - x) ** 2 + (PY(j) - y) ** 2; if (d < bd) { bd = d; best = [PX(i), PY(j)]; } }
    return best;
  }
  const los = (x0, y0, x1, y1) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.04)); for (let t = 0; t <= n; t++) if (!free(x0 + (x1 - x0) * t / n, y0 + (y1 - y0) * t / n)) return false; return true; };
  function path(from, to) {
    const si = I(from[0]), sj = J(from[1]), ti = I(to[0]), tj = J(to[1]);
    if (!ok(si, sj) || !ok(ti, tj) || blk[sj * NX + si] || blk[tj * NX + ti]) return null;
    if (los(from[0], from[1], to[0], to[1])) return [[to[0], to[1]]];
    const N = NX * NY, g = new Float32Array(N).fill(1e9), came = new Int32Array(N).fill(-1), done = new Uint8Array(N), open = [sj * NX + si];
    g[sj * NX + si] = 0; const hh = (k) => Math.hypot((k % NX) - ti, ((k / NX) | 0) - tj);
    while (open.length) {
      let bi = 0; for (let t = 1; t < open.length; t++) if (g[open[t]] + hh(open[t]) < g[open[bi]] + hh(open[bi])) bi = t;
      const k = open.splice(bi, 1)[0]; if (done[k]) continue; done[k] = 1; const i = k % NX, j = (k / NX) | 0; if (i === ti && j === tj) break;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue; const u = i + di, v = j + dj; if (!ok(u, v) || blk[v * NX + u]) continue;
        if (di && dj && (blk[j * NX + u] || blk[v * NX + i])) continue;
        const n = v * NX + u, ng = g[k] + (di && dj ? 1.414 : 1); if (ng < g[n]) { g[n] = ng; came[n] = k; open.push(n); }
      }
    }
    if (came[tj * NX + ti] < 0) return null;
    const pts = [[to[0], to[1]]]; for (let k = came[tj * NX + ti]; k >= 0 && came[k] >= 0; k = came[k]) pts.push([PX(k % NX), PY((k / NX) | 0)]); pts.push([from[0], from[1]]); pts.reverse();
    const out = [pts[0]]; let at = 0;
    while (at < pts.length - 1) { let nx = pts.length - 1; while (nx > at + 1 && !los(pts[at][0], pts[at][1], pts[nx][0], pts[nx][1])) nx--; out.push(pts[nx]); at = nx; }
    return out.slice(1);
  }
  return { free, nearest, path, los };
}

// 서는 자리 모두(검사와 장면이 같이 쓴다). 이름: 누구의 자리인지는 WHO 에
export function spotsOf(SP) {
  const D = SP.door, S = SP.sofa, T = SP.tool_stand;
  return {
    out_kid: [D.out[0], D.out[1]], out_guard: [D.out[0] + 0.7, D.out[1] - 0.25], out_far: [-2.3, -1.5],
    door_out: [D.in[0], -0.55], door_in: [D.in[0], D.in[1]], greet: [SP.greet[0], SP.greet[1]],
    sofa_kid: [S.kid, S.front], sofa_guard: [S.guard, S.front],
    chair_side: [SP.chair_side[0], SP.chair_side[1]],
    work: [SP.stylist[0], SP.stylist[1]], tools: [T[0], T[1]], show: [0.28, 4.92], hello: [0.8, 3.45], cape: [0.3, 4.0],
  };
}
export const WHO = {
  kid: ['out_kid', 'door_out', 'door_in', 'greet', 'sofa_kid', 'chair_side'],
  guard: ['out_guard', 'door_out', 'door_in', 'sofa_guard'],
  stylist: ['work', 'tools', 'show', 'hello', 'cape'],
  customer: ['chair_side', 'greet', 'door_in', 'door_out', 'out_far'],
};
