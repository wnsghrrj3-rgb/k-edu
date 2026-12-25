// 살 것마다 설 자리와 보는 화면을 스스로 찾아 assets/items.json 을 만든다(설계 3.2). 손으로 적지 않는다: 가게가 바뀌면 이것을 다시 돌린다.
//   node special/scenes/store/tools/make_items.mjs [shots=<찍을 폴더>] [only=milk_choco,tissue] [status=<_STATUS_shop.md 경로>] [write=0]
// 물건마다 하는 일
//   1 가게에 놓인 그 물건의 낱개(assets/store.json) 가운데 높이 0.6~1.4m 의 맨 앞줄 것만 남긴다. 없으면 0.45~1.6m 로 넓힌다
//   2 그 칸 앞 통로, 진열 면에서 0.5m 바깥에 서는 자리를 잡는다(냉장고는 열리는 문짝을 비켜 손잡이 쪽에). 문 · 줄 끝에서 물건을 뚫지 않고 오갈 수 있어야 한다
//   3 찾기 화면 · 집기 화면의 카메라를 잡고 「잘 보이는 화면」 검사를 돌린다: 가운데에서 15% 안 · 화면 높이의 12% 이상 · 가리는 것 없음. 크기 셋(1920×1080 · 1366×768 · 1024×768)에서
//   4 다 통과한 물건만 { idx, cold, pos, stand, face, views, place … } 로 적는다. 떨어진 물건은 살 것에서 내리고 까닭을 _STATUS_shop.md 의 「살 것에서 내린 물건 · 까닭」에 적는다(진열은 그대로다)
//   5 자리 이름은 다섯 안에서: 냉장고 · 과자 칸 · 음료 칸 · 라면 칸 · 먹을 것 칸(그 칸 위 머리 간판)
// 검사는 장면을 그대로 띄워 그 안에서 잰다(scene.js 의 sight · nav · probe). 그리는 값이 아니라 자리를 재므로 느린 컴퓨터에서도 같은 답이 나온다.
import { createRequire } from 'node:module';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../..');
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const A = Object.fromEntries(process.argv.slice(2).filter((a) => a.includes('=')).map((a) => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const OUT = path.join(here, '../assets/items.json'), STATUS = A.status || path.resolve(root, '../handoff/special/_STATUS_shop.md');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.css': 'text/css' };
const SIZES = [[1024, 768], [1366, 768], [1920, 1080]];

const browser = await pw.chromium.launch({ headless: true, args: process.env.GPU ? ['--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
await page.route('http://sp.test/**', async (route) => { let p = decodeURIComponent(new URL(route.request().url()).pathname); if (p.endsWith('/')) p += 'index.html';
  if (p.endsWith('/assets/items.json')) return route.fulfill({ body: '{}', contentType: 'application/json' });      // 표 없이 띄운다(지금 있는 표에 기대지 않는다)
  try { await route.fulfill({ body: await readFile(path.join(root, p)), contentType: TYPES[path.extname(p)] || 'application/octet-stream' }); } catch { await route.fulfill({ status: 404, body: 'nope' }); } });
page.on('pageerror', (e) => console.log('  [오류]', e.message.slice(0, 400)));
page.on('console', (m) => { if (m.type() === 'log' && m.text().startsWith('#')) console.log('  ' + m.text()); });
await page.goto('http://sp.test/special/scenes/store/?shot&mode=child&q=low&mute');
await page.waitForFunction(() => document.title === 'ready', null, { timeout: 240000 });

// ── 화면 안에서 도는 찾기
const res = await page.evaluate(async ({ SIZES, only }) => {
  const { ITEMS } = await import('./items.js?v=1');
  const S = window.__s.scene, P = S.probe, nav = S.nav, D = P.data, SP = S.spots, r3 = (v) => Math.round(v * 1000) / 1000, R = (a) => a.map(r3);
  const size = ([w, h]) => S.setSize(w, h, 1);
  const pass = (r) => r.off <= 0.15 && r.h >= 0.12 && r.blocked.length === 0;
  // 가게에 놓인 낱개 모두
  const ALL = []; for (const cold of [false, true]) for (const [name, a] of Object.entries(cold ? D.inst_cold : D.inst)) for (let i = 0; i < a.length; i += 4) {
    const s = Math.sin(a[i + 3]), c = -Math.cos(a[i + 3]), n = Math.abs(s) > Math.abs(c) ? [Math.sign(s), 0] : [0, Math.sign(c)];
    ALL.push({ name, cold, idx: i / 4, x: a[i], y: a[i + 1], z: a[i + 2], n, sz: D.size[name] }); }
  const DOOR = P.door, CU = SP.customer, LINE1 = [1.85, 2.55], LINE2 = [1.85, 3.65], CPAY = [2.2, 2.86], DOORIN = [0.6, 1.15];
  const HEAD = [[-4.3, '과자 칸'], [-2.35, '과자 칸'], [-0.65, '라면 칸'], [9, '음료 칸']];      // 진열대의 머리 간판(x 가 이 값보다 작으면 그 칸): 벽 진열대와 첫 줄은 「과자」, 둘째 줄 「라면」, 셋째 줄 「음료」
  const PREF = { milk: ['냉장고'], drink: ['음료 칸', '냉장고'], bag: ['과자 칸'], box: ['과자 칸'], cup: ['라면 칸'], meal: ['먹을 것 칸', '냉장고'], etc: [] };
  // 길: 걸을 수 있고, 걸음마다 몸 둘레(0.17m)에 가게의 것이 없다
  const walk = (a, b) => { const f = nav.nearest(a[0], a[1], 0.5), t = nav.nearest(b[0], b[1], 0.5); if (!f || !t) return false; const p = nav.path(f, t); if (!p) return false;
    let q = f; for (const w of p) { const L = Math.hypot(w[0] - q[0], w[1] - q[1]), n = Math.max(1, Math.ceil(L / 0.03)); for (let i = 0; i <= n; i++) if (nav.near(q[0] + (w[0] - q[0]) * i / n, q[1] + (w[1] - q[1]) * i / n, 0.17)) return false; q = w; } return true; };
  const segDist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2)); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t); };

  function tryItem(def) {
    const [sw, sd, sh] = def.size, flat = sh < 0.06 && sd > sh * 2; let why = '';
    const mine = ALL.filter((o) => o.name === def.proto);
    let band = [0.6, 1.4], cands = mine.filter((o) => o.z >= 0.6 && o.z + sh <= 1.6 && o.z <= 1.4);
    if (!cands.length) { band = [0.45, 1.6]; cands = mine.filter((o) => o.z >= 0.45 && o.z <= 1.6); }
    if (!cands.length) return { why: `손이 닿는 높이(0.45~1.6m)에 놓인 것이 없다(놓인 높이 ${[...new Set(mine.map((o) => o.z.toFixed(2)))].sort().join(' · ')}m)` };
    // 맨 앞줄만: 같은 칸에서 통로 쪽으로 더 나와 있는 것이 앞을 막고 있으면 뺀다
    cands = cands.filter((c) => !ALL.some((o) => o !== c && o.cold === c.cold && Math.abs(o.z - c.z) < 0.03 && (o.x - c.x) * c.n[0] + (o.y - c.y) * c.n[1] > 0.02 && Math.abs((o.x - c.x) * c.n[1] - (o.y - c.y) * c.n[0]) < (sw + o.sz[0]) / 2 * 0.9 && Math.hypot(o.x - c.x, o.y - c.y) < 0.5));
    for (const c of cands) {
      c.T = [-c.n[1], c.n[0]]; c.F = [c.x + c.n[0] * (0.03 + sd / 2), c.y + c.n[1] * (0.03 + sd / 2)];      // 진열 면의 한 점
      if (c.cold) { c.door = Math.max(0, Math.min(7, Math.floor((c.x - DOOR.x0) / DOOR.w))); c.place = def.g === 'meal' && (c.door === 5 || c.door === 6) ? '먹을 것 칸' : '냉장고';      // 「김밥 · 도시락」 간판 아래의 두 문
        const even = c.door % 2 === 0, d0 = DOOR.x0 + c.door * DOOR.w; c.free = even ? d0 + DOOR.w - 0.03 : d0 + 0.03; c.side = even ? 1 : -1; c.hinge = even ? d0 + 0.05 : d0 + DOOR.w - 0.05; c.dcx = d0 + DOOR.w / 2; }
      else { c.door = null; c.place = HEAD.find((h) => c.F[0] < h[0])[1]; }
      const pr = PREF[def.g].indexOf(c.place);
      c.score = (pr === 0 ? 10 : pr === 1 ? 5 : 0) - Math.abs(c.z + sh / 2 - 0.95) * 4 - (c.cold ? Math.abs(Math.abs(c.x - c.free) - 0.3) * 2 : 0) + (c.z >= 0.6 && c.z <= 1.4 ? 2 : 0);      // 냉장고: 손잡이 쪽에 선 아이에게서 한 뼘 반 안쪽의 것(카메라가 아이 옆으로 볼 틈)
      c.key = c.cold ? `d${c.door}|${c.z}` : `${c.n}|${Math.round(c.F[0] * 2)}|${Math.floor(c.y / 0.9)}|${c.z}`;      // 같은 문 · 같은 칸의 것은 하나만 살펴본다
    }
    cands.sort((a, b) => b.score - a.score);
    { const seen = new Set(); cands = cands.filter((c) => !seen.has(c.key) && seen.add(c.key)); }
    // 자리 여럿을 살펴보고 가장 잘 보이는 것을 고른다(점수 = 그 물건다운 칸 · 손 닿는 높이 − 화면의 아쉬움)
    let tried = 0, pickBest = null;
    for (const c of cands.slice(0, 8)) {
      tried++;
      const cz = c.z + sh / 2, box4 = { c: [c.x, c.y, cz], s: c.n[0] ? [sd, sw, sh] : [sw, sd, sh] };
      // ── 서는 자리
      const stands = [];
      if (c.cold) { const p = nav.nearest(c.free + c.side * 0.14, DOOR.y - 0.5, 0.3); if (p) stands.push({ p, e: c.side }); }
      else for (const e of [1, -1]) { const want = [c.F[0] + c.n[0] * 0.5 + c.T[0] * 0.3 * e, c.F[1] + c.n[1] * 0.5 + c.T[1] * 0.3 * e], p = nav.nearest(want[0], want[1], 0.2); if (p) stands.push({ p, e }); }
      let got = null, gotCost = 1e9;
      for (const st of stands) {
        const [sx, sy] = st.p;
        if (Math.hypot(sx - CU[0], sy - CU[1]) < 0.8) { why = '서는 자리가 손님이 서 있는 곳과 겹친다'; continue; }
        if ([LINE1, LINE2, CPAY].some((q) => Math.hypot(sx - q[0], sy - q[1]) < 0.55)) { why = '서는 자리가 줄 · 계산대 앞과 겹친다'; continue; }
        if (!walk(SP.kid_in, st.p) || !walk(st.p, LINE2) || !walk(st.p, DOORIN)) { why = '문 · 줄 끝에서 그 자리까지 물건을 뚫지 않고 오가는 길이 없다'; continue; }
        const face = Math.atan2(c.x - sx, -(c.y - sy));
        P.kidAt(sx, sy, face); if (c.cold) P.fridge(c.door, 1);
        // ── 집기 화면: 물건을 가운데에 놓고, 통로 안의 빈 자리에서 본다. 아이는 물건 옆에 서 있어 가리지 않는다
        const opts = [];
        for (const deg of [0, -15, 15, -30, 30, -45, 45, -60, 60]) for (const d of [1.2, 1.35, 1.0, 0.85, 1.6, 0.7, 1.9, 2.2]) for (const dz of [0.42, 0.28, 0.15, 0.55]) {
          const a = deg * Math.PI / 180, u = [c.n[0] * Math.cos(a) - c.n[1] * Math.sin(a), c.n[0] * Math.sin(a) + c.n[1] * Math.cos(a)], pos = [c.x + u[0] * d, c.y + u[1] * d, Math.min(1.46, cz + dz)];
          if (!nav.clear(pos[0], pos[1]) || nav.near(pos[0], pos[1], 0.14)) continue;
          if (segDist(st.p, pos, [c.x, c.y]) < 0.3) continue;                                                // 아이의 몸이 물건 앞에 오지 않게
          if (flat && pos[2] - cz < 0.35) continue;                                                           // 납작하게 누운 것(도시락)은 위에서 내려다봐야 포장이 보인다
          const sideT = (pos[0] - c.x) * c.T[0] + (pos[1] - c.y) * c.T[1];
          opts.push({ pos, cost: Math.abs(d - 1.2) + Math.abs(deg) / 60 * 0.4 + Math.abs(dz - 0.42) * 0.5 + (sideT * st.e > 0.05 ? 0.3 : 0) });
        }
        opts.sort((a, b) => a.cost - b.cost);
        // 아이가 화면에 어떻게 걸리는가(값싼 셈이라 먼저 본다): 머리가 다 보이고 너무 크지 않거나(좋다), 머리가 아예 화면 밖이거나. 머리가 가장자리에 걸치거나 화면을 덮는 것은 버린다.
        // 몸은 화면의 바깥 3분의 1 띠 안에만 걸칠 수 있다(가운데의 물건 둘레를 덮지 않게)
        const kidLook = () => {
          const pr = (x, y, z) => { const q = S.B(x, y, z).project(S.camera); return q.z < 1 ? [q.x / 2 + 0.5, 0.5 - q.y / 2] : null; };
          for (let k = 0; k < 8; k++) for (const z of [0.45, 0.8, 1.1]) { const q = pr(sx + Math.cos(k * Math.PI / 4) * 0.2, sy + Math.sin(k * Math.PI / 4) * 0.2, z); if (q && q[0] > 0 && q[0] < 1 && q[1] > 0 && q[1] < 1 && q[0] > 0.3 && q[0] < 0.7) return 'bad'; }
          const hc = pr(sx, sy, 1.22), ht = pr(sx, sy, 1.38); if (!hc || !ht) return 'out';
          const r = Math.abs(hc[1] - ht[1]) * 1.1, ra = r * S.camera.aspect ** -1, x0 = hc[0] - ra, x1 = hc[0] + ra, y0 = hc[1] - r, y1 = hc[1] + r;
          if (x1 < 0 || x0 > 1 || y1 < 0 || y0 > 1) return 'out';
          return x0 > 0.02 && x1 < 0.98 && y0 > 0.1 && y1 < 0.98 && r * 2 <= 0.3 && (x1 < 0.36 || x0 > 0.64) ? 'in' : 'bad';
        };
        const hOf = () => { let lo = 1e9, hi = -1e9; for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) { const q = S.B(box4.c[0] + i * box4.s[0] / 2, box4.c[1] + j * box4.s[1] / 2, box4.c[2] + k * box4.s[2] / 2).project(S.camera); lo = Math.min(lo, q.y); hi = Math.max(hi, q.y); } return (hi - lo) / 2; };
        let best = null, seen = 0;
        for (const o of opts) {
          const v = { pos: o.pos, look: [c.x, c.y, cz], zoom: 1 };
          size(SIZES[0]); P.look(v); const h0 = hOf(); if (h0 <= 0) continue;
          v.zoom = Math.max(1, Math.min(3.6, Math.ceil(0.135 / h0 * 20) / 20));
          let ok = true, kidIn = true; for (const sz of SIZES) { size(sz); P.look(v); const k = kidLook(); if (k === 'bad') { ok = false; break; } if (k !== 'in') kidIn = false; }
          if (!ok) continue;
          for (const sz of SIZES) { size(sz); P.look(v); if (!pass(S.sight(box4))) { ok = false; break; } }
          if (!ok) continue;
          const cost = o.cost + Math.max(0, v.zoom - 1.6) * 0.8 + (kidIn ? 0 : 0.7);
          if (!best || cost < best.cost) best = { v, cost }; if (++seen >= 4) break;
        }
        if (c.cold) P.fridge(c.door, 0);
        if (!best) { why = '집기 화면: 통로 안 어느 자리에서도 물건이 가리지 않고 화면 높이의 12% 로 보이지 않는다'; continue; }
        // ── 찾기 화면: 높이 올라 가게 안을 내려다본다. 그 칸이 화면 가운데 세로줄에 오게, 문 쪽에서
        const aim = c.cold ? { c: [c.dcx, DOOR.y + 0.01, 1.15], s: [DOOR.w, 0.1, 1.9] } : { c: [c.F[0] + c.n[0] * 0.03, c.F[1] + c.n[1] * 0.03, 0.9], s: c.n[0] ? [0.1, 0.9, 1.5] : [0.9, 0.1, 1.5] };
        const ac = aim.c, hw = c.n[0] ? [0, 0.4] : [0.4, 0];
        const open = [[ac[0], ac[1], aim.c[2]], [ac[0] - hw[0], ac[1] - hw[1], 0.3], [ac[0] + hw[0], ac[1] + hw[1], 0.3], [ac[0] - hw[0], ac[1] - hw[1], aim.s[2]], [ac[0] + hw[0], ac[1] + hw[1], aim.s[2]], [sx, sy, 0.9], [SP.kid_in[0], SP.kid_in[1], 0.9], [2.8, 2.9, 1.0], [0.6, 4.5, 0.2], [-3.5, 3, 0.2], [3, 6, 0.2]].map(R);
        P.kidAt(SP.kid_in[0], SP.kid_in[1], Math.PI);
        // 화면이 덜 돌아가게(가게가 똑바로 보이게) 문 쪽에서 안쪽을 본다. 카메라는 가게 안쪽 위에 둔다(문 밖 위에 두면 간판과 차양이 화면 아래를 덮는다). 옆을 보는 진열 면은 그 면이 보이는 쪽으로 조금 비켜 선다
        let find = null, fc = 1e9; const fo = [];
        for (const k of c.n[0] ? [1.2, 1.6, 2.0, 0.9, 2.4] : [0, 0.5, -0.5, 1, -1]) for (const y of [1.2, 0.6, 1.8, 0, -0.8]) for (const z of [8, 7.4, 6.8, 6.2]) for (const t of [0.45, 0.3, 0.12]) {
          const x = c.n[0] ? ac[0] + c.n[0] * k : ac[0] + k; if (x < -4.3 || x > 3.6 || ac[1] - y < 2.4) continue;
          const yaw = Math.abs(Math.atan2(ac[0] - x, ac[1] - y)); if (yaw > 0.5) continue;
          fo.push({ cost: yaw * 3 + (y < -0.5 ? 1.2 : y < 0.5 ? 0.2 : y > 1.5 ? 0.15 : 0) + (8 - z) * 0.2 + (0.45 - t) * 1.2 + (c.n[0] ? Math.abs(k - 1.6) * 0.15 : 0), v: { pos: [x, y, z], look: [ac[0] + (x - ac[0]) * t, ac[1] + (y - ac[1]) * t, 0.9], roof: true, open } });
        }
        fo.sort((a, b) => a.cost - b.cost);
        for (const o of fo) { let ok = true; for (const sz of SIZES) { size(sz); P.look(o.v); if (!pass(S.sight(aim))) { ok = false; break; } } if (ok) { find = o.v; fc = o.cost; break; } }
        if (!find) { why = '찾기 화면: 그 칸이 가리지 않고 화면 높이의 12% 로 보이는 자리가 없다'; continue; }
        // ── 집은 뒤의 화면(같은 자리에서 물러나 아이와 그 칸을 같이) · 눈높이 화면(수준 층 3: 아이 옆 통로에서 어깨 너머로)
        const after = { pos: best.v.pos, look: [c.x + (sx - c.x) * 0.3, c.y + (sy - c.y) * 0.3, cz], zoom: 1 };
        const e = Math.sign((sx - c.x) * c.T[0] + (sy - c.y) * c.T[1]) || 1; let eye = null;
        for (const far of [1.25, 1.0, 0.75]) { const pos = [sx + c.T[0] * e * far + c.n[0] * 0.1, sy + c.T[1] * e * far + c.n[1] * 0.1, 1.32]; if (nav.clear(pos[0], pos[1]) && !nav.near(pos[0], pos[1], 0.14)) { eye = { pos, look: [sx - c.T[0] * e * 0.35 - c.n[0] * 0.48, sy - c.T[1] * e * 0.35 - c.n[1] * 0.48, 0.8] }; break; } }
        if (!eye) eye = { pos: best.v.pos, look: best.v.look };
        got = { idx: c.idx, cold: c.cold, pos: R([c.x, c.y, c.z]), n: c.n, door: c.door, stand: R(st.p), face: r3(face), place: c.place,
          at: R(c.cold ? [c.dcx, DOOR.y + 0.01, 1.15] : [c.F[0], c.F[1], 0.9]),
          box: R(c.cold ? [c.dcx, DOOR.y + 0.09, 1.15, DOOR.w, 0.5, 1.9] : c.n[0] ? [c.F[0] - c.n[0] * 0.2, c.F[1], 0.9, 0.5, 0.9, 1.5] : [c.F[0], c.F[1] - c.n[1] * 0.2, 0.9, 0.9, 0.5, 1.5]),
          aim: { c: R(aim.c), s: R(aim.s) },
          views: { find: { pos: R(find.pos), look: R(find.look), roof: true, open }, pick: { pos: R(best.v.pos), look: R(best.v.look), zoom: best.v.zoom }, after: { pos: R(after.pos), look: R(after.look), zoom: 1 }, eye: { pos: R(eye.pos), look: R(eye.look) } },
          band };
        const total = c.score - (best.cost + fc * 0.5) * 2.5; if (total > gotCost || gotCost === 1e9) { gotCost = total; }
        if (!pickBest || total > pickBest.total) pickBest = { total, spot: got };
      }
    }
    if (pickBest) return { spot: pickBest.spot, tried };
    return { why: why || '맨 앞줄에 놓인 것이 없다', tried };
  }
  const out = {}, dropped = [], t0 = performance.now();
  for (const def of ITEMS) { if (only && !only.includes(def.id)) continue; const r = tryItem(def); if (r.spot) { out[def.id] = r.spot; console.log(`# 통과 ${def.w}(${def.id}) · ${r.spot.place} · 높이 ${r.spot.pos[2]}m · 살펴본 자리 ${r.tried}`); } else { dropped.push({ id: def.id, w: def.w, why: r.why }); console.log(`# 내림 ${def.w}(${def.id}) — ${r.why}`); } }
  size([1366, 768]);
  return { out, dropped, sec: Math.round((performance.now() - t0) / 1000) };
}, { SIZES, only: A.only ? A.only.split(',') : null });

console.log(`통과 ${Object.keys(res.out).length} · 내림 ${res.dropped.length} · ${res.sec}초`);
// ── 찍어 보기(눈으로 한 번 더 본다): 물건마다 찾기 화면과 집기 화면
if (A.shots) { await mkdir(A.shots, { recursive: true });
  for (const [id, sp] of Object.entries(res.out)) for (const k of ['find', 'pick']) {
    await page.evaluate(([sp, k]) => { const S = window.__s.scene, P = S.probe; for (let i = 0; i < 8; i++) P.fridge(i, 0);
      if (k === 'pick') { P.kidAt(sp.stand[0], sp.stand[1], sp.face); if (sp.door != null) P.fridge(sp.door, 1); } else P.kidAt(S.spots.kid_in[0], S.spots.kid_in[1], Math.PI);
      P.look(sp.views[k]); S.render(); }, [sp, k]);
    await page.screenshot({ path: path.join(A.shots, `${id}_${k}.jpg`), type: 'jpeg', quality: 80 });
  } }
await browser.close();

if (A.write !== '0' && !A.only) {
  await writeFile(OUT, JSON.stringify(res.out, null, 1).replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)(?:,\s+(-?[\d.]+))?(?:,\s+(-?[\d.]+))?(?:,\s+(-?[\d.]+))?(?:,\s+(-?[\d.]+))?\s+\]/g, (m, ...v) => '[' + v.slice(0, 6).filter((x) => x != null).join(', ') + ']') + '\n');
  console.log('적음', path.relative(root, OUT));
  // 떨어진 물건과 까닭을 상태 파일에 적는다
  if (existsSync(STATUS)) { const t = await readFile(STATUS, 'utf8'), head = '## 살 것에서 내린 물건 · 까닭', i = t.indexOf(head);
    if (i >= 0) { const j = t.indexOf('\n## ', i + head.length), tail = j >= 0 ? t.slice(j) : '\n', line = t.slice(i, t.indexOf('\n', i));
      const body = `\n\n살 수 있는 물건 ${Object.keys(res.out).length}가지 · 내린 물건 ${res.dropped.length}가지 (\`make_items.mjs\` 가 적은 것. 진열은 그대로 두고 살 것에서만 내린다)\n\n` + (res.dropped.length ? res.dropped.map((d) => `- ${d.w}(\`${d.id}\`): ${d.why}`).join('\n') : '- 없음') + '\n';
      await writeFile(STATUS, t.slice(0, i) + line + body + tail); console.log('적음', STATUS); } }
}
process.exit(Object.keys(res.out).length > 25 || A.only ? 0 : 1);
