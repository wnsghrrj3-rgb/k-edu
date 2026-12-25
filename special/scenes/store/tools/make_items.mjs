// 살 것마다 설 자리와 보는 화면을 스스로 찾아 assets/items.json 을 만든다(설계 3.2). 손으로 적지 않는다: 가게가 바뀌면 이것을 다시 돌린다.
//   node special/scenes/store/tools/make_items.mjs [shots=<찍을 폴더>] [only=milk_choco,tissue [merge=1]] [reshoot=1] [redo=after] [status=<_STATUS_shop.md 경로>] [write=0]
//   redo=after: 지금의 표에서 「집은 뒤의 화면」만 다시 찾아 적는다
// 물건마다 하는 일
//   1 가게에 놓인 그 물건의 낱개(assets/store.json) 가운데 높이 0.6~1.4m 의 맨 앞줄 것만 남긴다. 없으면 0.45~1.6m 로 넓힌다
//   2 그 칸 앞 통로, 진열 면에서 0.5m 바깥에 서는 자리를 잡는다(냉장고는 열리는 문짝을 비켜 손잡이 쪽에). 문 · 줄 끝에서 물건을 뚫지 않고 오갈 수 있어야 한다
//   3 찾기 화면 · 집기 화면의 카메라를 잡고 「잘 보이는 화면」 검사를 돌린다: 가운데에서 15% 안 · 화면 높이의 12% 이상 · 가리는 것 없음. 크기 셋(1920×1080 · 1366×768 · 1024×768)에서
//   4 다 통과한 물건만 { idx, cold, pos, stand, face, views, place … } 로 적는다. 떨어진 물건은 살 것에서 내리고 까닭을 _STATUS_shop.md 의 「살 것에서 내린 물건 · 까닭」에 적는다(진열은 그대로다)
//   5 자리 이름: 냉장고 · 과자 칸 · 음료 칸 · 라면 칸 · 먹을 것 칸(그 칸 위 머리 간판), 이름표 없는 벽 진열대에서 갈래가 안 맞으면 「벽 선반」
// 검사는 장면을 그대로 띄워 그 안에서 잰다(scene.js 의 sight · nav · probe). 그리는 값이 아니라 자리를 재므로 느린 컴퓨터에서도 같은 답이 나온다.
import { createRequire } from 'node:module';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../..');
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const A = Object.fromEntries(process.argv.slice(2).filter((a) => a.includes('=')).map((a) => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const OUT = A.out || path.join(here, '../assets/items.json'), STATUS = A.status || path.resolve(root, '../handoff/special/_STATUS_shop.md');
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
// reshoot=1: 다시 찾지 않고 지금의 표로 찍기만 한다
const res = A.reshoot === '1' ? { out: JSON.parse(await readFile(OUT, 'utf8')), dropped: [], sec: 0 } : await page.evaluate(async ({ SIZES, only, redo }) => {
  const { ITEMS } = await import('./items.js?v=1');
  const S = window.__s.scene, P = S.probe, nav = S.nav, D = P.data, SP = S.spots, r3 = (v) => Math.round(v * 1000) / 1000, R = (a) => a.map(r3);
  let BAND = [0.1, 0.87];
  const size = (sz) => { S.setSize(sz[0], sz[1], 1); BAND = bandOf(sz); };
  // 화면 위의 순서 띠와 아래의 이름표가 덮는 높이(화면 높이의 몫). index.html · js/guide.js 의 크기 식과 같다. 띄운 크기(1366×768)에서 진짜 자리와 맞는지 아래에서 한 번 견준다
  const bandOf = ([w, h]) => [(8 + Math.min(76, Math.max(44, h * 0.08))) / h + 0.012, 1 - (16 + h * 0.02 + Math.max(h * 0.08, 40, Math.max(h * 0.066, 30) * 1.15)) / h - 0.012];
  { const a = document.querySelector('#strip'), b = document.querySelector('#g-now'), ra = a && a.getBoundingClientRect(), rb = b && b.getBoundingClientRect(), f = bandOf([innerWidth, innerHeight]);
    console.log(`# 띠: 식 ${f.map((v) => v.toFixed(3))} · 화면 ${ra && ra.height ? (ra.bottom / innerHeight).toFixed(3) : '-'} ${rb && rb.height ? (rb.top / innerHeight).toFixed(3) : '-'}`); }
  // 가게에 놓인 낱개 모두
  const ALL = []; for (const cold of [false, true]) for (const [name, a] of Object.entries(cold ? D.inst_cold : D.inst)) for (let i = 0; i < a.length; i += 4) {
    const s = Math.sin(a[i + 3]), c = -Math.cos(a[i + 3]), n = Math.abs(s) > Math.abs(c) ? [Math.sign(s), 0] : [0, Math.sign(c)];
    ALL.push({ name, cold, idx: i / 4, x: a[i], y: a[i + 1], z: a[i + 2], n, sz: D.size[name] }); }
  const DOOR = P.door, CU = SP.customer, LINE1 = [1.85, 2.55], LINE2 = [1.85, 3.65], CPAY = [2.2, 2.86], DOORIN = [0.6, 1.15];
  const PREF = { milk: ['냉장고'], drink: ['음료 칸', '냉장고'], bag: ['과자 칸'], box: ['과자 칸'], cup: ['라면 칸'], meal: ['먹을 것 칸', '냉장고'], etc: ['벽 선반'] };
  // 길: 걸을 수 있고, 걸음마다 몸 둘레(0.17m)에 가게의 것이 없다
  const walk = (a, b) => { const f = nav.nearest(a[0], a[1], 0.5), t = nav.nearest(b[0], b[1], 0.5); if (!f || !t) return false; const p = nav.path(f, t); if (!p) return false;
    let q = f; for (const w of p) { const L = Math.hypot(w[0] - q[0], w[1] - q[1]), n = Math.max(1, Math.ceil(L / 0.03)); for (let i = 0; i <= n; i++) if (nav.near(q[0] + (w[0] - q[0]) * i / n, q[1] + (w[1] - q[1]) * i / n, 0.17)) return false; q = w; } return true; };
  const segDist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2)); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t); };

  // 자리 이름(다섯 안에서): 아이 눈에 보이는 것을 따른다. 그 진열대 위의 이름표와, 그 칸에 같이 놓인 물건들의 갈래를 같이 본다
  const GNAME = { bag: '과자 칸', box: '과자 칸', cup: '라면 칸', drink: '음료 칸', milk: '음료 칸', meal: '먹을 것 칸' }, GOF = Object.fromEntries(ITEMS.map((x) => [x.proto, x.g]));
  const headOf = (c) => (c.F[0] < -4.3 ? null : c.F[0] < -2.35 ? '과자 칸' : c.F[0] < -0.65 ? '라면 칸' : c.F[0] < 1.1 ? '음료 칸' : null);      // 벽 진열대에는 이름표가 없다
  function placeOf(c, def) {
    if (c.cold) return def.g === 'meal' && c.door >= 4 ? '먹을 것 칸' : '냉장고';      // 「김밥 · 도시락」 이름표는 냉장고의 오른쪽 절반 위에 있다
    const cnt = {}; for (const o of ALL) { if (o.cold || o.name === c.name || o.n[0] !== c.n[0] || o.n[1] !== c.n[1]) continue; const dn = (o.x - c.x) * c.n[0] + (o.y - c.y) * c.n[1], dt = (o.x - c.x) * c.T[0] + (o.y - c.y) * c.T[1];
      if (Math.abs(dn) < 0.3 && Math.abs(dt) < 0.6 && GNAME[GOF[o.name]]) cnt[GNAME[GOF[o.name]]] = (cnt[GNAME[GOF[o.name]]] || 0) + 1; }
    const N = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || null, H = headOf(c), O = GNAME[def.g] || null;
    c.agree = (H && (H === O || H === N)) || (!H && O && O === N) ? 1 : 0;
    if (!H && c.F[0] < -4.3) return O && O === N ? O : '벽 선반';      // 이름표가 없는 벽 진열대: 둘레가 같은 갈래일 때만 그 갈래 이름, 아니면 본 그대로 「벽 선반」
    return H && (H === O || H === N) ? H : O && O === N ? O : N || H || O || '과자 칸';
  }
  const pr2 = (x, y, z) => { const q = S.B(x, y, z).project(S.camera); return q.z < 1 ? [q.x / 2 + 0.5, 0.5 - q.y / 2] : null; };
  const inRoom = (x, y) => x > SP.room[0] + 0.3 && x < SP.room[1] - 0.3 && y > SP.room[2] + 0.3 && y < SP.room[3] - 0.3;
  const MAT = [0.6, 0.52];      // 문 앞 깔개(글씨가 문 밖을 본다): 가게 안에서 내려다보는 화면에는 넣지 않는다

  // ── 집은 뒤의 화면: 물건이 손에 오면 아이가 화면 쪽으로 돌아서고, 화면은 아이를 앞에서(통로 건너 낮게, 좁으면 맞은편 진열대 위에서) 또는 통로를 따라 옆에서 본다.
  //    아이의 머리 · 무릎 · 든 물건이 다 화면 안에(위아래 띠 밖에), 가림 없이. 든 물건의 자리는 어림한다(서는 자리에서 화면 쪽으로 0.22m, 높이 0.6~1.0m 의 상자)
  function afterOf(c, sx, sy, kside) {
    if (c.cold) P.fridge(c.door, 1);
    const headAt = () => { const hc = pr2(sx, sy, 1.22), ht = pr2(sx, sy, 1.42); if (!hc || !ht) return null; const r = Math.max(Math.abs(hc[1] - ht[1]), 0.02) * 1.15; return { x: hc[0], y: hc[1], r, ra: r / S.camera.aspect }; };
    const headIn = (h) => h && h.x - h.ra > 0.03 && h.x + h.ra < 0.97 && h.y - h.r > BAND[0] && h.y + h.r < BAND[1];
    const handIn = (hand, u) => { for (const dx of [-0.16, 0.16]) for (const z of [0.6, 1.02]) { const q = pr2(hand[0] - u[1] * dx, hand[1] + u[0] * dx, z); if (!q || q[0] < 0.06 || q[0] > 0.94 || q[1] < BAND[0] || q[1] > BAND[1]) return false; } return true; };
    // 냉장고: 열린 문짝(유리)을 사이에 두고 보지 않는다 — 카메라에서 아이 · 든 물건으로 가는 선이 문짝을 지나지 않아야 한다
    const cross = (a, b, p, q) => { const d = (b[0] - a[0]) * (q[1] - p[1]) - (b[1] - a[1]) * (q[0] - p[0]); if (Math.abs(d) < 1e-9) return false; const t = ((p[0] - a[0]) * (q[1] - p[1]) - (p[1] - a[1]) * (q[0] - p[0])) / d, u = ((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / d; return t > 0 && t < 1 && u > -0.12 && u < 1.12; };
    const dA = c.cold ? [c.hinge, DOOR.y + 0.05] : null, dB = c.cold ? [c.hinge + (c.hinge < c.dcx ? 1 : -1) * 0.07, DOOR.y - 1.0] : null;
    let after = null; const ao = [];
    for (const d of [1.3, 1.6, 1.0, 2.0, 2.4]) for (const lat of [0, 0.3, -0.3, 0.6, -0.6]) for (const z of [1.3, 1.5, 2.1, 2.3]) ao.push({ pos: [sx + c.n[0] * d + c.T[0] * lat, sy + c.n[1] * d + c.T[1] * lat, z], cost: Math.abs(d - 1.5) * 0.6 + Math.abs(lat) * 0.5 + (z > 2 ? 0.5 + (z - 2.1) : z > 1.4 ? 0.1 : 0) });
    for (const e of [-kside, kside]) for (const dist of [1.5, 1.2, 1.8, 0.9, 2.1]) for (const outN of [0.5, 0.8, 0.3, 1.1]) for (const z of [1.3, 1.5]) ao.push({ pos: [c.x + c.T[0] * e * dist + c.n[0] * outN, c.y + c.T[1] * e * dist + c.n[1] * outN, z], cost: 0.7 + Math.abs(dist - 1.5) + Math.abs(outN - 0.5) * 0.8 + (z > 1.4 ? 0.1 : 0) + (e === kside ? 0.4 : 0) });
    ao.sort((a, b) => a.cost - b.cost);
    for (const o of ao) { const pos = o.pos, z = pos[2];
      if (z > 2 ? !inRoom(pos[0], pos[1]) : !nav.clear(pos[0], pos[1]) || nav.near(pos[0], pos[1], 0.14)) continue;
      if (Math.hypot(pos[0] - sx, pos[1] - sy) < 0.75) continue;
      const L = Math.hypot(pos[0] - sx, pos[1] - sy), u = [(pos[0] - sx) / L, (pos[1] - sy) / L], hand = [sx + u[0] * 0.22, sy + u[1] * 0.22, 0.82];      // 아이는 화면 쪽으로 돌아선다: 든 물건은 아이와 화면 사이에 온다
      if (dA && (cross(pos, [sx, sy], dA, dB) || cross(pos, hand, dA, dB))) continue;
      P.kidAt(sx, sy, Math.atan2(u[0], -u[1]));
      { let clear = true; for (const dx of [-0.2, 0, 0.2]) { const ox = -u[1] * dx, oy = u[0] * dx; for (const [q, zs] of [[[sx, sy], [0.4, 0.9, 1.3]], [hand, [0.55, 0.82, 1.05]]]) for (const z of zs) if (!P.sees(pos, [q[0] + ox, q[1] + oy, z])) clear = false; } if (!clear) continue; }      // 아이와 든 물건의 둘레(옆으로 0.2m)까지 가림 없이: 진열대 모서리를 스치는 자리는 버린다
      const v = { pos, look: [(sx + hand[0]) / 2, (sy + hand[1]) / 2, 0.95], zoom: 1 }; size(SIZES[0]); P.look(v); const a = pr2(sx, sy, 0.1), b = pr2(sx, sy, 1.42); if (!a || !b) continue;
      v.zoom = Math.round(Math.max(1, Math.min(2.4, 0.6 / Math.max(0.05, Math.abs(a[1] - b[1])))) * 20) / 20;
      let ok = true; for (const sz of SIZES) { size(sz); P.look(v); const h = headAt(), m = pr2(sx, sy, 0.9); if (!headIn(h) || h.r * 2 > 0.3 || !handIn(hand, u) || !m || m[0] < 0.3 || m[0] > 0.7) { ok = false; break; } }
      if (ok) { after = { pos: R(pos), look: R(v.look), zoom: v.zoom }; break; }
    }
    if (c.cold) P.fridge(c.door, 0);
    return after;
  }

  function tryItem(def) {
    const [sw, sd, sh] = def.size, flat = sh < 0.06 && sd > sh * 2; let why = '';
    const mine = ALL.filter((o) => o.name === def.proto);
    let band = [0.6, 1.4], cands = mine.filter((o) => o.z >= 0.6 && o.z + sh <= 1.6 && o.z <= 1.4);
    if (!cands.length) { band = [0.45, 1.6]; cands = mine.filter((o) => o.z >= 0.45 && o.z <= 1.6); }
    cands = cands.filter((o) => o.cold || o.x < 1.2);      // 진열대와 냉장고의 것만(계산대 옆에 놓인 것은 살 것의 자리로 쓰지 않는다: 줄 서는 곳이고, 자리 이름 다섯에도 없다)
    if (!cands.length && mine.some((o) => o.z >= 0.45 && o.z <= 1.6)) return { why: '손이 닿는 높이의 것이 계산대 옆에만 놓여 있다' };
    if (!cands.length) return { why: `손이 닿는 높이(0.45~1.6m)에 놓인 것이 없다(놓인 높이 ${[...new Set(mine.map((o) => o.z.toFixed(2)))].sort().join(' · ')}m)` };
    // 맨 앞줄만: 같은 칸에서 통로 쪽으로 더 나와 있는 것이 앞을 막고 있으면 뺀다
    cands = cands.filter((c) => !ALL.some((o) => o !== c && o.cold === c.cold && Math.abs(o.z - c.z) < 0.03 && (o.x - c.x) * c.n[0] + (o.y - c.y) * c.n[1] > 0.02 && Math.abs((o.x - c.x) * c.n[1] - (o.y - c.y) * c.n[0]) < (sw + o.sz[0]) / 2 * 0.9 && Math.hypot(o.x - c.x, o.y - c.y) < 0.5));
    // 같은 물건이 빈틈 없이 나란히 놓인 한 줄(덩이)마다 한가운데 것 하나만 남긴다: 화면 가운데에 그 덩이가 온다(한 개 빠진 자리에서 덩이를 끊는다 — 둘로 갈라져 보이지 않게)
    { const lat = (o, c) => (o.x - c.x) * -c.n[1] + (o.y - c.y) * c.n[0], left = new Set(cands), runs = [];
      for (const c of cands) { if (!left.has(c)) continue; const row = cands.filter((o) => left.has(o) && o.cold === c.cold && o.n[0] === c.n[0] && o.n[1] === c.n[1] && Math.abs(o.z - c.z) < 0.03 && Math.abs((o.x - c.x) * c.n[0] + (o.y - c.y) * c.n[1]) < 0.2).sort((a, b) => lat(a, c) - lat(b, c));
        let run = [c]; const at = row.indexOf(c); for (let i = at + 1; i < row.length && lat(row[i], run[run.length - 1]) < (sw + 0.012) * 1.6; i++) run.push(row[i]); for (let i = at - 1; i >= 0 && lat(run[0], row[i]) < (sw + 0.012) * 1.6; i--) run.unshift(row[i]);
        for (const o of run) left.delete(o); const m = run[(run.length - 1) >> 1]; m.run = run.length; m.runW = lat(run[run.length - 1], run[0]) + sw; m.runC = (lat(run[0], m) + lat(run[run.length - 1], m)) / 2; runs.push(m); }
      cands = runs; }
    for (const c of cands) {
      c.T = [-c.n[1], c.n[0]]; c.F = [c.x + c.n[0] * (0.03 + sd / 2), c.y + c.n[1] * (0.03 + sd / 2)];      // 진열 면의 한 점
      if (c.cold) { c.door = Math.max(0, Math.min(7, Math.floor((c.x - DOOR.x0) / DOOR.w)));
        const even = c.door % 2 === 0, d0 = DOOR.x0 + c.door * DOOR.w; c.d0 = d0; c.free = even ? d0 + DOOR.w - 0.03 : d0 + 0.03; c.side = even ? 1 : -1; c.hinge = even ? d0 + 0.05 : d0 + DOOR.w - 0.05; c.dcx = d0 + DOOR.w / 2; }
      else c.door = null;
      c.place = placeOf(c, def);
      const pr = PREF[def.g].indexOf(c.place);
      c.score = (pr === 0 ? 10 : pr === 1 ? 5 : 0) + (c.agree ? 3 : 0) - Math.abs(c.z + sh / 2 - 0.95) * 4 - (c.cold ? Math.abs(c.x - (c.dcx + c.side * 0.08)) * 3 : 0) + (c.z >= 0.6 && c.z <= 1.4 ? 2 : 0) + Math.min(c.run, 4) * 0.3;      // 냉장고: 문 한가운데에서 손잡이 쪽으로 조금 간 것(두 문설주가 화면 가장자리로 가고, 손잡이 쪽에 선 아이의 손이 닿는다)
      c.key = c.cold ? `d${c.door}|${c.z}` : `${c.n}|${Math.round(c.F[0] * 2)}|${Math.floor(c.y / 0.9)}|${c.z}`;      // 같은 문 · 같은 칸의 것은 하나만 살펴본다
    }
    cands.sort((a, b) => b.score - a.score);
    { const seen = new Set(); cands = cands.filter((c) => !seen.has(c.key) && seen.add(c.key)); }
    // 자리 여럿을 살펴보고 가장 잘 보이는 것을 고른다(점수 = 그 물건다운 칸 · 손 닿는 높이 − 화면의 아쉬움)
    let tried = 0, pickBest = null;
    for (const c of cands.slice(0, 8)) {
      tried++;
      const cz = c.z + sh / 2, box4 = { c: [c.x, c.y, cz], s: c.n[0] ? [sd, sw, sh] : [sw, sd, sh] };
      // ── 서는 자리: 진열 면에서 0.5m 나온 통로, 물건에서 옆으로 한 뼘 반 비켜서(몸이 물건 앞을 막지 않게)
      const stands = [];
      if (c.cold) { const lim = c.free + c.side * 0.12, want = c.x + c.side * 0.45, p = nav.nearest(c.side > 0 ? Math.min(lim, want) : Math.max(lim, want), DOOR.y - 0.42, 0.3); /* 손잡이 쪽, 물건에서 한 뼘 반 옆(문짝은 반대쪽으로 열린다) */ if (p) stands.push({ p, e: c.side }); }
      else for (const e of [1, -1]) for (const off of [0.42, 0.34]) { const want = [c.F[0] + c.n[0] * 0.5 + c.T[0] * off * e, c.F[1] + c.n[1] * 0.5 + c.T[1] * off * e], p = nav.nearest(want[0], want[1], 0.15); if (p) { stands.push({ p, e }); break; } }
      for (const st of stands) {
        const [sx, sy] = st.p;
        if (Math.hypot(sx - c.x, sy - c.y) > 0.82) { why = '서는 자리에서 손이 닿지 않는다'; if (only) console.log(`# · ${def.id} 손 ${Math.hypot(sx - c.x, sy - c.y).toFixed(2)} 서는 곳 ${R(st.p)} 물건 ${R([c.x, c.y])}`); continue; }
        if (Math.hypot(sx - CU[0], sy - CU[1]) < 0.8) { why = '서는 자리가 손님이 서 있는 곳과 겹친다'; continue; }
        if ([LINE1, LINE2, CPAY].some((q) => Math.hypot(sx - q[0], sy - q[1]) < 0.55)) { why = '서는 자리가 줄 · 계산대 앞과 겹친다'; continue; }
        if (!walk(SP.kid_in, st.p) || !walk(st.p, LINE2) || !walk(st.p, DOORIN)) { why = '문 · 줄 끝에서 그 자리까지 물건을 뚫지 않고 오가는 길이 없다'; continue; }
        const face = Math.atan2(c.x - sx, -(c.y - sy));
        P.kidAt(sx, sy, face); if (c.cold) P.fridge(c.door, 1);
        const kside = Math.sign((sx - c.x) * c.T[0] + (sy - c.y) * c.T[1]) || 1;
        // ── 집기 화면: 진열 면을 똑바로 마주 본다. 물건의 덩이가 화면 한가운데에 크게, 옆의 것들은 가장자리로.
        //   카메라 자리는 통로 안(아이 키 높이)이나, 통로가 좁으면 맞은편 진열대 위(2.05m 위)에서 조금 내려다본다. 아이가 선 쪽의 반대로만 조금 비킨다
        const opts = [];
        for (const lat of [0, 0.15, 0.3]) for (const d of [1.2, 1.45, 0.95, 1.7, 0.8, 2.0]) for (const hz of [cz + 0.3, cz + 0.15, cz + 0.45, 2.08, 2.25]) {
          const high = hz > 2, pos = [c.x + c.n[0] * d - c.T[0] * lat * kside, c.y + c.n[1] * d - c.T[1] * lat * kside, high ? hz : Math.min(1.55, hz)];
          if (high ? !inRoom(pos[0], pos[1]) || d < 1.15 : !nav.clear(pos[0], pos[1]) || nav.near(pos[0], pos[1], 0.14)) continue;
          if (flat && pos[2] - cz < 0.5) continue;                                                           // 납작하게 누운 것(도시락)은 위에서 내려다봐야 포장이 보인다
          const pitch = Math.atan2(pos[2] - cz, d);
          opts.push({ pos, cost: lat * 2 + Math.abs(d - 1.3) * 0.4 + (flat ? Math.abs(pitch - 0.9) : Math.max(0, pitch - 0.2) * 1.6) });
        }
        opts.sort((a, b) => a.cost - b.cost);
        // 아이: 머리가 다 보이고 크지 않거나, 아예 화면 밖이거나. 가장자리에 걸친 머리 · 화면 가운데 띠(24~76%)에 든 몸은 버린다(팔만 들어온다)
        const kidLook = () => {
          for (let k = 0; k < 8; k++) for (const z of [0.45, 0.8, 1.1, 1.3]) { const q = pr2(sx + Math.cos(k * Math.PI / 4) * 0.19, sy + Math.sin(k * Math.PI / 4) * 0.19, z); if (q && q[1] > 0 && q[1] < 1 && q[0] > 0.24 && q[0] < 0.76) return 'bad'; }
          const hc = pr2(sx, sy, 1.22), ht = pr2(sx, sy, 1.4); if (!hc || !ht) return 'out';
          const r = Math.max(Math.abs(hc[1] - ht[1]), 0.02) * 1.1, ra = r / S.camera.aspect, x0 = hc[0] - ra, x1 = hc[0] + ra, y0 = hc[1] - r, y1 = hc[1] + r;
          if (x1 < -0.01 || x0 > 1.01 || y1 < -0.01 || y0 > 1.01) return 'out';
          return x0 > 0.02 && x1 < 0.98 && y0 > 0.1 && y1 < 0.98 && r * 2 <= 0.3 ? 'in' : 'bad';
        };
        // 냉장고: 두 문설주와 열린 문짝이 화면 가운데 72% 안에 들어오지 않는다
        const posts = () => { if (!c.cold) return true; const dir = c.hinge < c.dcx ? 1 : -1;
          for (const z of [0.4, 0.8, 1.2, 1.6, 2.0]) { for (const x of [c.d0, c.d0 + DOOR.w]) { const q = pr2(x, DOOR.y, z); if (q && q[1] > 0 && q[1] < 1 && q[0] > 0.14 && q[0] < 0.86) return false; }
            for (const t of [0.15, 0.3, 0.6, 0.9, 1.0]) { const q = pr2(c.hinge + dir * 0.07 * t, DOOR.y - 0.9975 * t, z); if (q && q[1] > 0 && q[1] < 1 && q[0] > 0.14 && q[0] < 0.86) return false; } }
          return true; };
        // 낱개의 크기: 높이, 납작한 것(초코 바 · 도시락)은 너비의 반을 높이로 친다(높이만 맞추면 지나치게 당겨진다)
        const dimOf = () => { let lo = 1e9, hi = -1e9, l = 1e9, r = -1e9; for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) { const q = S.B(box4.c[0] + i * box4.s[0] / 2, box4.c[1] + j * box4.s[1] / 2, box4.c[2] + k * box4.s[2] / 2).project(S.camera); lo = Math.min(lo, q.y); hi = Math.max(hi, q.y); l = Math.min(l, q.x); r = Math.max(r, q.x); } return Math.max((hi - lo) / 2, (r - l) / 2 * S.camera.aspect * 0.5); };
        // 그 물건과 그 아래 값표가 위의 순서 띠 · 아래의 이름표에 덮이지 않는다
        const clearOfBands = () => { let lo = 1, hi = 0; for (const i of [-1, 1]) for (const j of [-1, 1]) for (const z of [c.z - 0.045, c.z + sh]) { const q = pr2(box4.c[0] + i * box4.s[0] / 2, box4.c[1] + j * box4.s[1] / 2, z); if (!q) return false; lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); } return lo >= BAND[0] && hi <= BAND[1]; };
        const hOf = () => { let lo = 1e9, hi = -1e9; for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) { const q = S.B(box4.c[0] + i * box4.s[0] / 2, box4.c[1] + j * box4.s[1] / 2, box4.c[2] + k * box4.s[2] / 2).project(S.camera); lo = Math.min(lo, q.y); hi = Math.max(hi, q.y); } return (hi - lo) / 2; };
        // 덩이(나란히 놓인 같은 물건)의 화면 너비와 가운데
        const runOn = () => { const a = pr2(c.x + c.T[0] * (c.runC - c.runW / 2), c.y + c.T[1] * (c.runC - c.runW / 2), cz), b = pr2(c.x + c.T[0] * (c.runC + c.runW / 2), c.y + c.T[1] * (c.runC + c.runW / 2), cz); return a && b ? { w: Math.abs(a[0] - b[0]), mid: (a[0] + b[0]) / 2 } : { w: 9, mid: 9 }; };
        let best = null, seen = 0; const dbg = {}; const D1 = (k) => { dbg[k] = (dbg[k] || 0) + 1; };
        for (const o of opts) {
          const lookAt = [c.x, c.y, cz];      // 덩이의 한가운데 낱개를 본다
          let got1 = null;
          for (const want of (c.cold || sh < 0.13 ? [0.3, 0.35, 0.26, 0.4, 0.22] : [0.22, 0.26, 0.3, 0.35, 0.19])) {      // 낱개 하나의 크기가 화면 높이의 22%(모자라면 더 당겨 26 · 30%, 덩이가 넘치면 19%). 작은 것 · 냉장고의 것은 30%부터(하나가 읽히게, 문설주가 화면 밖으로 가게)
            const v = { pos: o.pos, look: lookAt, zoom: 1 };
            size(SIZES[0]); P.look(v); const h0 = dimOf(); if (h0 <= 0) break;
            v.zoom = Math.round(Math.max(1, Math.min(7, want / h0)) * 20) / 20;
            let ok = true, kidIn = true, wmax = 0;
            for (const sz of SIZES) { size(sz); P.look(v); const k = kidLook(); if (k === 'bad') { D1('아이'); ok = false; break; } if (!posts()) { D1('문설주'); ok = false; break; } if (!clearOfBands()) { D1('띠'); ok = false; break; } if (k !== 'in') kidIn = false; const ro = runOn(); wmax = Math.max(wmax, ro.w); if (Math.abs(ro.mid - 0.5) > Math.max(0.12, ro.w / c.run * 0.6)) { /* 덩이의 가운데가 화면 가운데에서 12%(작은 물건은 낱개 반 개 남짓) 안 */ D1('덩이'); ok = false; break; } }
            if (!ok) continue;
            for (const sz of SIZES) { size(sz); P.look(v); const r = S.sight(box4); if (!(r.off <= 0.1 && r.offY <= 0.14 && Math.max(r.h, r.w * S.camera.aspect * 0.5) >= 0.18 && r.blocked.length === 0 && r.mid)) { D1(r.blocked.length ? '가림 ' + r.blocked[0] : !r.mid ? '가운데' : r.h < 0.18 ? '높이' : '자리'); ok = false; break; } }
            if (!ok) continue;
            // 화면 가운데 72%(위아래 띠 사이)에 진열 면보다 훨씬 앞에 선 것(벽 진열대의 옆판 · 기둥 · 맞은편 진열대 머리)이 들어와 있지 않다: 화면의 점마다 진열 면까지 막힘 없이 닿는지 쏘아 본다
            { size(SIZES[1]); P.look(v); const o3 = S.camera.position, cam = [o3.x, -o3.z, o3.y];
              for (let i = 0; i < 7 && ok; i++) for (let j = 0; j < 5 && ok; j++) { const q = new o3.constructor((0.14 + 0.72 * i / 6) * 2 - 1, 1 - (BAND[0] + (BAND[1] - BAND[0]) * j / 4) * 2, 0.5).unproject(S.camera).sub(o3), d = [q.x, -q.z, q.y];
                const den = d[0] * c.n[0] + d[1] * c.n[1]; if (den > -1e-6) continue; const t = ((c.F[0] - cam[0]) * c.n[0] + (c.F[1] - cam[1]) * c.n[1]) / den, pt = [cam[0] + d[0] * t, cam[1] + d[1] * t, cam[2] + d[2] * t];
                if (pt[2] < 0.05 || pt[2] > 2.6) continue; if (!P.sees(cam, pt)) { D1('앞가림'); ok = false; } } }
            if (!ok) continue;
            got1 = { v, cost: o.cost + (want === 0.19 ? 0.3 : 0) + (kidIn ? 0 : 0.15) }; break;
          }
          if (!got1) continue;
          if (!best || got1.cost < best.cost) best = got1; if (++seen >= 3) break;
        }
        if (c.cold) P.fridge(c.door, 0);
        if (!best && only) console.log(`# · ${def.id} 문 ${c.door} 높이 ${c.z} 서는 곳 ${R(st.p)} 자리 ${opts.length}: ${JSON.stringify(dbg)}`);
        if (!best) { why = '집기 화면: 진열 면을 마주 보는 어느 자리에서도 물건이 한가운데에 화면 높이의 18% 넘게, 가림 없이(냉장고는 문설주가 가운데 72% 밖에, 진열 면 앞에 선 것이 화면 가운데에 없이) 보이지 않는다'; continue; }
        // ── 찾기 화면: 가게 안을 위에서 똑바로(돌리지 않고) 내려다본다. 아이가 들어온 자리와 그 칸이 한 화면에, 가게 밖이 화면을 채우지 않게
        const aim = c.cold ? { c: [c.dcx, DOOR.y + 0.01, 1.15], s: [DOOR.w, 0.1, 1.9] } : { c: [c.F[0] + c.n[0] * 0.03, c.F[1] + c.n[1] * 0.03, 0.9], s: c.n[0] ? [0.1, 0.9, 1.5] : [0.9, 0.1, 1.5] };
        const ac = aim.c, hw = c.n[0] ? [0, 0.4] : [0.4, 0];
        const open = [[ac[0], ac[1], aim.c[2]], [ac[0] - hw[0], ac[1] - hw[1], 0.3], [ac[0] + hw[0], ac[1] + hw[1], 0.3], [ac[0] - hw[0], ac[1] - hw[1], aim.s[2]], [ac[0] + hw[0], ac[1] + hw[1], aim.s[2]], [sx, sy, 0.9], [SP.kid_in[0], SP.kid_in[1], 0.9], [2.8, 2.9, 1.0], [0.6, 4.5, 0.2], [-3.5, 3, 0.2], [3, 6, 0.2]].map(R);
        P.kidAt(SP.kid_in[0], SP.kid_in[1], Math.PI);
        // 화면에서 가게 밖이 차지하는 몫: 화면의 점들을 바닥으로 내려 가게 안인지 센다
        const outShare = () => { let n = 0, out = 0; const o3 = S.camera.position, cx0 = o3.x, cy0 = -o3.z, cz0 = o3.y, X0 = -5.05, X1 = 4.25, Y0 = -0.1, Y1 = 9.05;
          for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { const q = new o3.constructor((i + 0.5) / 9 * 2 - 1, 1 - (j + 0.5) / 7 * 2, 0.5).unproject(S.camera).sub(o3), dx = q.x, dy = -q.z, dz = q.y; n++;
            // 이 점으로 쏜 선이 가게 테두리(벽의 자리)를 넘는 곳의 높이: 벽 높이(2.9m) 아래면 벽 안쪽 면이나 바닥을 본다(가게 안), 위면 벽을 넘어 밖을 본다
            let t = 1e9; if (dx > 1e-9) t = Math.min(t, (X1 - cx0) / dx); if (dx < -1e-9) t = Math.min(t, (X0 - cx0) / dx); if (dy > 1e-9) t = Math.min(t, (Y1 - cy0) / dy); if (dy < -1e-9) t = Math.min(t, (Y0 - cy0) / dy);
            if (cx0 < X0 || cx0 > X1 || cy0 < Y0 || cy0 > Y1 || cz0 + dz * t > 2.9) out++; } return out / n; };
        let find = null, fc = 1e9; const fo = [], fd = {};
        for (const s of [1.0, 1.15, 0.85, 1.3, 0.72, 1.45]) for (let lx = -3.5; lx <= 2.51; lx += 0.5) for (let ly = 3.5; ly <= 6.51; ly += 0.5) for (const steep of [0, 1]) {
          const back = steep ? 2.6 * s : 4.5 * s, up = steep ? 8.2 * s : 7.1 * s; if (ly - back < 0.0) continue;      // 카메라는 가게 안쪽 위(문 밖 위에서는 간판과 차양이 화면 아래를 덮는다)
          if (c.n[0] && (lx - ac[0]) * c.n[0] < 0.3) continue;                                                // 옆을 보는 진열 면은 그 면이 보이는 쪽에서
          fo.push({ s, steep, v: { pos: [lx, ly - back, 0.9 + up], look: [lx, ly, 0.9], roof: true, open } });
        }
        for (const o of fo) {
          let ok = true, cost = 0;
          for (const sz of SIZES) { size(sz); P.look(o.v); const a = pr2(ac[0], ac[1], 0.9), k = pr2(SP.kid_in[0], SP.kid_in[1], 0.7), st2 = pr2(sx, sy, 0.02), m = pr2(MAT[0], MAT[1], 0);
            if (!a || !k || !st2 || a[0] < 0.1 || a[0] > 0.9 || a[1] < 0.1 || a[1] > 0.8 || k[0] < 0.08 || k[0] > 0.92 || k[1] < 0.2 || k[1] > 0.84 || st2[0] < 0.06 || st2[0] > 0.94 || st2[1] < 0.12 || st2[1] > 0.86) { ok = false; break; }
            if (m && m[0] > -0.05 && m[0] < 1.05 && m[1] > 0 && m[1] < 0.97) { ok = false; break; }
            // 가는 곳 고리(반지름 0.57m)가 위아래 띠에 걸리지 않고, 들어온 아이 · 아이 머리 위의 「나」와 겹치지 않는다
            { const rr = [[0.57, 0], [-0.57, 0], [0, 0.57], [0, -0.57]].map(([dx, dy]) => pr2(sx + dx, sy + dy, 0.02)), kk = [pr2(SP.kid_in[0] - 0.25, SP.kid_in[1], 0), pr2(SP.kid_in[0] + 0.25, SP.kid_in[1], 0), pr2(SP.kid_in[0], SP.kid_in[1], 1.45), pr2(SP.kid_in[0], SP.kid_in[1], 1.95)];
              if (rr.some((q) => !q) || kk.some((q) => !q)) { ok = false; break; }
              const rx0 = Math.min(...rr.map((q) => q[0])), rx1 = Math.max(...rr.map((q) => q[0])), ry0 = Math.min(...rr.map((q) => q[1])), ry1 = Math.max(...rr.map((q) => q[1])), kx0 = Math.min(...kk.map((q) => q[0])) - 0.03, kx1 = Math.max(...kk.map((q) => q[0])) + 0.03, ky0 = Math.min(...kk.map((q) => q[1])) - 0.04, ky1 = Math.max(...kk.map((q) => q[1]));
              if (ry0 < BAND[0] || ry1 > BAND[1] || rx0 < 0.02 || rx1 > 0.98 || ky0 < BAND[0] || ky1 > BAND[1]) { fd.band = (fd.band || 0) + 1; ok = false; break; }
              if (rx0 < kx1 && rx1 > kx0 && ry0 < ky1 && ry1 > ky0) { fd.onkid = (fd.onkid || 0) + 1; ok = false; break; } }
            const os = outShare(); if (os > 0.36) { fd.os = (fd.os || 0) + 1; ok = false; break; } cost = Math.max(cost, os * 5 + Math.abs(a[0] - 0.5) * 2 + Math.abs(k[0] - 0.5) * 0.6); }
          if (ok) o.cost = cost + (o.steep ? 0.25 : 0) + Math.abs(o.s - 1) * 0.3; else o.cost = 1e9;
        }
        fo.sort((a, b) => a.cost - b.cost);
        for (const o of fo) { if (o.cost >= 1e9) break; let ok = true; for (const sz of SIZES) { size(sz); P.look(o.v); const r = S.sight(aim); if (!(r.h >= 0.12 && r.blocked.length === 0)) { const k = r.blocked[0] || 'h' + r.h.toFixed(2); fd[k] = (fd[k] || 0) + 1; ok = false; break; } } if (ok) { find = o.v; fc = o.cost; break; } }
        if (!find && only) console.log(`# · ${def.id} 찾기 ${fo.length} 가운데 ${fo.filter((o) => o.cost < 1e9).length} 이 틀에 듦 ${JSON.stringify(fd)}`);
        if (!find) { why = '찾기 화면: 가게를 돌리지 않고 내려다봐서 들어온 자리와 그 칸이 같이, 가림 없이 보이는 자리가 없다'; continue; }
        // ── 집은 뒤의 화면(afterOf)
        const after = afterOf(c, sx, sy, kside);
        const hand = [sx + c.n[0] * 0.22, sy + c.n[1] * 0.22, 0.82];
        const headAt = () => { const hc = pr2(sx, sy, 1.22), ht = pr2(sx, sy, 1.42); if (!hc || !ht) return null; const r = Math.max(Math.abs(hc[1] - ht[1]), 0.02) * 1.15; return { x: hc[0], y: hc[1], r, ra: r / S.camera.aspect }; };
        const headIn = (h) => h && h.x - h.ra > 0.03 && h.x + h.ra < 0.97 && h.y - h.r > BAND[0] && h.y + h.r < BAND[1];
        const headOut = (h) => !h || h.x + h.ra < -0.01 || h.x - h.ra > 1.01 || h.y + h.r < -0.01 || h.y - h.r > 1.01;
        if (!after) { why = '집은 뒤의 화면: 든 아이의 머리와 든 물건이 다 들어오고 가림이 없는 자리가 없다'; if (only) console.log(`# · ${def.id} 집은 뒤 화면 없음`); continue; }
        // ── 눈높이 화면(수준 층 3: 아이 어깨 너머). 여기서도 물건은 「잘 보이는 화면」을 지나고, 아이 머리는 다 보이고 크지 않거나(물건 · 든 손을 덮지 않고) 아예 화면 밖이다
        let eye = null; P.kidAt(sx, sy, face); if (c.cold) P.fridge(c.door, 1);
        const headOk = () => { const h = headAt(); if (headOut(h)) return true; if (!headIn(h) || h.r * 2 > 0.3) return false;
          for (const t of [[c.x, c.y, cz], hand]) { const q = pr2(...t); if (q && Math.hypot((q[0] - h.x) * S.camera.aspect, q[1] - h.y) < h.r + 0.07) return false; } return true; };
        for (const far of [0.95, 1.25, 0.7, 1.55]) { for (const outN of [0.15, 0.35, 0.0, 0.55]) { for (const z of [1.38, 1.52]) {
          const pos = [sx + c.T[0] * kside * far + c.n[0] * outN, sy + c.T[1] * kside * far + c.n[1] * outN, z]; if (!nav.clear(pos[0], pos[1]) || nav.near(pos[0], pos[1], 0.14)) continue;
          const v = { pos, look: [c.x, c.y, cz], zoom: 1 }; size(SIZES[0]); P.look(v); const h0 = hOf(); if (h0 <= 0) continue; v.zoom = Math.round(Math.max(1, Math.min(2.6, 0.14 / h0)) * 20) / 20;
          let ok = true; for (const sz of SIZES) { size(sz); P.look(v); const r = S.sight(box4); if (!(r.off <= 0.15 && r.h >= 0.12 && r.blocked.length === 0) || !headOk()) { ok = false; break; } }
          if (ok) { eye = { pos, look: v.look, zoom: v.zoom }; break; } } if (eye) break; } if (eye) break; }
        if (c.cold) P.fridge(c.door, 0);
        const eyeOwn = !!eye; if (!eye) eye = { pos: best.v.pos, look: best.v.look, zoom: best.v.zoom };      // 어깨 너머로 안 보이면 집기 화면을 그대로 쓴다
        const got = { idx: c.idx, cold: c.cold, pos: R([c.x, c.y, c.z]), n: c.n, door: c.door, stand: R(st.p), face: r3(face), place: c.place,
          at: R(c.cold ? [c.dcx, DOOR.y + 0.01, 1.15] : [c.F[0], c.F[1], 0.9]),
          box: R(c.cold ? [c.dcx, DOOR.y + 0.09, 1.15, DOOR.w, 0.5, 1.9] : c.n[0] ? [c.F[0] - c.n[0] * 0.2, c.F[1], 0.9, 0.5, 0.9, 1.5] : [c.F[0], c.F[1] - c.n[1] * 0.2, 0.9, 0.9, 0.5, 1.5]),
          aim: { c: R(aim.c), s: R(aim.s) },
          views: { find: { pos: R(find.pos), look: R(find.look), roof: true, open }, pick: { pos: R(best.v.pos), look: R(best.v.look), zoom: best.v.zoom }, after, eye: { pos: R(eye.pos), look: R(eye.look), zoom: eye.zoom } },
          band, run: c.run, eyeOwn };
        const total = c.score - (best.cost + fc * 0.5) * 2.5;
        if (!pickBest || total > pickBest.total) pickBest = { total, spot: got };
      }
    }
    if (pickBest) return { spot: pickBest.spot, tried };
    return { why: why || '맨 앞줄에 놓인 것이 없다', tried };
  }
  if (redo) { const out = redo, bad = []; for (const [id, sp] of Object.entries(out)) { if (only && !only.includes(id)) continue; const n = sp.n, T = [-n[1], n[0]], c = { x: sp.pos[0], y: sp.pos[1], n, T, cold: sp.cold, door: sp.door };      // 집은 뒤의 화면만 다시 찾는다(다른 것은 표 그대로)
      if (sp.cold) { const even = sp.door % 2 === 0, d0 = DOOR.x0 + sp.door * DOOR.w; c.hinge = even ? d0 + 0.05 : d0 + DOOR.w - 0.05; c.dcx = d0 + DOOR.w / 2; }
      const kside = Math.sign((sp.stand[0] - c.x) * T[0] + (sp.stand[1] - c.y) * T[1]) || 1, a = afterOf(c, sp.stand[0], sp.stand[1], kside);
      if (a) { sp.views.after = a; console.log(`# 집은 뒤 ${id} ${JSON.stringify(a)}`); } else { bad.push(id); console.log(`# 집은 뒤 화면 없음 ${id}`); } }
    size([1366, 768]); return { out, dropped: [], sec: 0, bad }; }
  const out = {}, dropped = [], t0 = performance.now();
  for (const def of ITEMS) { if (only && !only.includes(def.id)) continue; const r = tryItem(def); if (r.spot) { out[def.id] = r.spot; console.log(`# 통과 ${def.w}(${def.id}) · ${r.spot.place} · 높이 ${r.spot.pos[2]}m · 살펴본 자리 ${r.tried}`); } else { dropped.push({ id: def.id, w: def.w, why: r.why }); console.log(`# 내림 ${def.w}(${def.id}) — ${r.why}`); } }
  if (only && only.length === 1 && out[only[0]] && out[only[0]].cold) { const sp = out[only[0]]; P.fridge(sp.door, 1); size([1366, 768]); P.look(sp.views.pick); S.scene.updateMatrixWorld(true);      // 한 가지만 볼 때: 열린 문짝들이 화면 어디에 오는지 적어 본다
    S.scene.traverse((o) => { if (!/^fdoor_\d$/.test(o.name) || !o.isGroup) return; const b = new (S.B(0, 0, 0).constructor)(); let x0 = 9, x1 = -9; o.traverse((m) => { if (!m.isMesh) return; m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox; for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) { b.set(x, y, z).applyMatrix4(m.matrixWorld).project(S.camera); if (b.z < 1) { x0 = Math.min(x0, b.x / 2 + 0.5); x1 = Math.max(x1, b.x / 2 + 0.5); } } }); console.log(`# ${o.name} 돌림 ${o.rotation.y.toFixed(2)} 화면 가로 ${x0.toFixed(2)}~${x1.toFixed(2)}`); });
    console.log('# 문 ' + sp.door + ' 집기 화면 ' + JSON.stringify(sp.views.pick) + ' 서는 곳 ' + sp.stand + ' 물건 ' + sp.pos); P.fridge(sp.door, 0); }
  size([1366, 768]);
  return { out, dropped, sec: Math.round((performance.now() - t0) / 1000) };
}, { SIZES, only: A.only ? A.only.split(',') : null, redo: A.redo === 'after' ? JSON.parse(await readFile(OUT, 'utf8')) : null });

console.log(`통과 ${Object.keys(res.out).length} · 내림 ${res.dropped.length} · ${res.sec}초`);
// ── 찍어 보기(눈으로 한 번 더 본다): 물건마다 찾기 화면과 집기 화면
const NAMES = Object.fromEntries((await import('../items.js')).ITEMS.map((x) => [x.id, x.w]));
if (A.shots) { await mkdir(A.shots, { recursive: true });
  for (const [id, sp] of Object.entries(res.out)) { if (A.reshoot === '1' && A.only && !A.only.split(',').includes(id)) continue; for (const k of ['find', 'pick', 'after']) {
    await page.evaluate(([sp, k, w, id]) => { const S = window.__s.scene, P = S.probe; for (let i = 0; i < 8; i++) P.fridge(i, 0);
      if (k !== 'find') { P.kidAt(sp.stand[0], sp.stand[1], k === 'after' ? Math.atan2(sp.views.after.pos[0] - sp.stand[0], -(sp.views.after.pos[1] - sp.stand[1])) : sp.face); if (sp.door != null) P.fridge(sp.door, 1); } else P.kidAt(S.spots.kid_in[0], S.spots.kid_in[1], Math.PI);
      P.ring(sp, id, k === 'find'); const b = document.querySelector('#g-now b'); if (b) b.textContent = k === 'find' ? sp.place : w; const im = document.querySelector('#g-now img'); if (im) im.style.display = 'none';      // 이름표: 찾기에는 자리 이름, 집기에는 물건 이름(장면과 같다)
      for (const q of ['#intro', '#g-mini']) { const e = document.querySelector(q); if (e) e.style.display = 'none'; }
      P.look(sp.views[k]); S.render(); }, [sp, k, NAMES[id], id]);
    await page.screenshot({ path: path.join(A.shots, `${id}_${k}.jpg`), type: 'jpeg', quality: 80 });
  } } }
await browser.close();

// only= 로 몇 가지만 다시 잡았을 때 merge=1 이면 지금의 표에 그것만 바꿔 넣는다(내린 까닭도 같이)
const FMT = (o) => JSON.stringify(o, null, 1).replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)(?:,\s+(-?[\d.]+))?(?:,\s+(-?[\d.]+))?(?:,\s+(-?[\d.]+))?(?:,\s+(-?[\d.]+))?\s+\]/g, (m, ...v) => '[' + v.slice(0, 6).filter((x) => x != null).join(', ') + ']') + '\n';
if (A.redo === 'after') { if (A.write !== '0') { await writeFile(OUT, FMT(res.out)); console.log('적음(집은 뒤 화면만)', path.relative(root, OUT), res.bad.length ? '· 못 찾은 것 ' + res.bad.join(',') : ''); } process.exit(res.bad.length ? 1 : 0); }
if (A.write !== '0' && A.reshoot !== '1' && (!A.only || A.merge === '1')) {
  const ORDER = (await import('../items.js')).ITEMS, head = '## 살 것에서 내린 물건 · 까닭', st = existsSync(STATUS) ? await readFile(STATUS, 'utf8') : '';
  let out = res.out, dropped = res.dropped;
  if (A.only) { const old = JSON.parse(await readFile(OUT, 'utf8')), why = {}; const i = st.indexOf(head), j = i >= 0 ? st.indexOf('\n## ', i + head.length) : -1;
    for (const m of (i >= 0 ? st.slice(i, j >= 0 ? j : undefined) : '').matchAll(/^- .+?\(`([a-z0-9_]+)`\): (.+)$/gm)) why[m[1]] = m[2];
    for (const id of A.only.split(',')) { if (res.out[id]) { old[id] = res.out[id]; delete why[id]; } else { delete old[id]; const d = res.dropped.find((x) => x.id === id); if (d) why[id] = d.why; } }
    out = Object.fromEntries(ORDER.filter((x) => old[x.id]).map((x) => [x.id, old[x.id]])); dropped = ORDER.filter((x) => !old[x.id]).map((x) => ({ id: x.id, w: x.w, why: why[x.id] || '다시 재지 않았다' })); }
  await writeFile(OUT, JSON.stringify(out, null, 1).replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)(?:,\s+(-?[\d.]+))?(?:,\s+(-?[\d.]+))?(?:,\s+(-?[\d.]+))?(?:,\s+(-?[\d.]+))?\s+\]/g, (m, ...v) => '[' + v.slice(0, 6).filter((x) => x != null).join(', ') + ']') + '\n');
  console.log('적음', path.relative(root, OUT), `· 살 수 있는 물건 ${Object.keys(out).length}`);
  // 떨어진 물건과 까닭을 상태 파일에 적는다
  if (st) { const i = st.indexOf(head);
    if (i >= 0) { const j = st.indexOf('\n## ', i + head.length), tail = j >= 0 ? st.slice(j) : '\n', line = st.slice(i, st.indexOf('\n', i));
      const body = `\n\n살 수 있는 물건 ${Object.keys(out).length}가지 · 내린 물건 ${dropped.length}가지 (\`make_items.mjs\` 가 적은 것. 진열은 그대로 두고 살 것에서만 내린다)\n\n` + (dropped.length ? dropped.map((d) => `- ${d.w}(\`${d.id}\`): ${d.why}`).join('\n') : '- 없음') + '\n';
      await writeFile(STATUS, st.slice(0, i) + line + body + tail); console.log('적음', STATUS); } }
}
process.exit(Object.keys(res.out).length > 25 || A.only ? 0 : 1);
