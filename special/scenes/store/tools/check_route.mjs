// 걷는 길 검사(편의점): 서는 자리 모두를 서로 오가며, 어느 걸음도 가게의 것(진열대 · 냉장고 · 계산대 · 벽)을 뚫지 않는지 본다. 텃밭의 check_route.mjs 와 같은 일을 한다.
//   node special/scenes/store/tools/check_route.mjs
// 서는 자리: 들어온 자리 · 문 안쪽 · 줄 둘 · 계산대 앞 · 바구니 더미 앞 + 살 수 있는 물건마다의 서는 자리(assets/items.json). 갈래 묶음의 서는 자리(assets/groups.json)도 본다.
// 바구니 더미(장면이 놓는다)는 걷는 길의 모눈에서 막힌 자리여야 한다.
// 길은 장면이 실제로 걷는 길(scene.js 의 nav.path)을 그대로 받아, 길 찾기와 다른 자로 잰다:
//   · 걸음(3cm)마다 아이 몸 둘레(반지름 0.17m) 안에 가게 모델의 세모꼴이 있는가(nav.near: 넓히지 않은 진짜 모눈)
//   · 서 있는 사람(손님 · 점원)의 자리에서 0.4m 안으로 지나가는가(손님이 물건을 고르며 서 있는 동안의 길)
//   · 서는 자리 자체가 가게의 것 안에 있는가
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../..');
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.css': 'text/css' };
const browser = await pw.chromium.launch({ headless: true, args: process.env.GPU ? ['--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
await page.route('http://sp.test/**', async (route) => { let p = decodeURIComponent(new URL(route.request().url()).pathname); if (p.endsWith('/')) p += 'index.html';
  try { await route.fulfill({ body: await readFile(path.join(root, p)), contentType: TYPES[path.extname(p)] || 'application/octet-stream' }); } catch { await route.fulfill({ status: 404, body: 'nope' }); } });
page.on('pageerror', (e) => console.log('  [오류]', e.message.slice(0, 300)));
await page.goto('http://sp.test/special/scenes/store/?shot&mode=child&q=low&mute');
await page.waitForFunction(() => document.title === 'ready', null, { timeout: 240000 });
const GROUPS = JSON.parse(await readFile(path.join(root, 'special/scenes/store/assets/groups.json'), 'utf8').catch(() => '{}'));      // 갈래째 고를 때 서는 자리(가게 안에서 고르기)
const OWN = JSON.parse(await readFile(path.join(root, 'special/scenes/store/assets/own.json'), 'utf8').catch(() => 'null'));      // 「오늘의 물건」 칸(내가 넣은 것 셋까지가 나란히 서는 칸)의 서는 자리: 가운데와 양옆
const r = await page.evaluate(([GROUPS, OWN]) => {
  const S = window.__s.scene, nav = S.nav, SP = S.spots, BODY = 0.17;
  const spots = { 들어온_자리: [SP.kid_in[0], SP.kid_in[1]], 문_안쪽: [0.6, 1.15], 줄_끝: [1.85, 3.65], 줄_앞: [1.85, 2.55], 계산대_앞: [2.2, 2.86], 긴_줄_끝: [1.85, 4.75], 카드_단말기_앞: [2.2, 2.05] };      // 긴 줄 끝(뜻밖의 일) · 카드 단말기 앞(카드를 대는 자리)
  for (const [id, sp] of Object.entries(S.itemSpots)) spots[id] = sp.stand;
  for (const [k, g] of Object.entries(GROUPS)) spots['갈래_' + k] = g.stand;
  if (OWN) for (const [n, d] of [['가운데', 0], ['왼쪽', -0.2], ['오른쪽', 0.2]]) spots['오늘의_물건_' + n] = [OWN.stand[0] - OWN.n[1] * d, OWN.stand[1] + OWN.n[0] * d];
  if (S.basket) spots['바구니_앞'] = S.basket.stand;      // 바구니 더미 앞(장보기 목록이 둘 · 셋일 때 먼저 가는 곳)
  const people = { 손님: [SP.customer[0], SP.customer[1]], 점원: [SP.clerk[0], SP.clerk[1]] };
  const out = { pairs: 0, bad: [], inside: [], nopath: [], near: [], worst: 0, spots: Object.keys(spots).length, stack: S.basket ? (nav.near(S.basket.at[0], S.basket.at[1], 0.08) && !nav.free(S.basket.at[0], S.basket.at[1]) ? '막힘' : '뚫림') : '없음' };      // 바구니 더미 자리는 걷는 길에서 막혀 있어야 한다(더미를 뚫고 걷지 않게)
  for (const [n, p] of Object.entries(spots)) if (nav.near(p[0], p[1], BODY) || !nav.free(p[0], p[1])) out.inside.push(n);
  const names = Object.keys(spots);
  for (const an of names) for (const bn of names) {
    if (an === bn) continue; out.pairs++;
    const a = spots[an], b = spots[bn], f = nav.nearest(a[0], a[1], 0.3), t = nav.nearest(b[0], b[1], 0.3), pth = f && t && nav.path(f, t);
    if (!pth) { out.nopath.push(an + '→' + bn); continue; }
    let q = f, len = 0, hit = false, close = '';
    for (const w of pth) { const L = Math.hypot(w[0] - q[0], w[1] - q[1]), n = Math.max(1, Math.ceil(L / 0.03)); len += L;
      for (let i = 0; i <= n; i++) { const x = q[0] + (w[0] - q[0]) * i / n, y = q[1] + (w[1] - q[1]) * i / n; if (nav.near(x, y, BODY)) hit = true;
        for (const [pn, pp] of Object.entries(people)) if (Math.hypot(x - pp[0], y - pp[1]) < 0.4) close = pn; }
      q = w; }
    if (hit) out.bad.push(an + '→' + bn); if (close) out.near.push(`${an}→${bn}(${close})`);
    out.worst = Math.max(out.worst, len / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1));
  }
  return out;
}, [GROUPS, OWN]);
await browser.close();
console.log(`서는 자리 ${r.spots} · 오간 쌍 ${r.pairs} · 뚫고 지나간 쌍 ${r.bad.length} · 길이 없는 쌍 ${r.nopath.length} · 가게의 것 안에 선 자리 ${r.inside.length} · 서 있는 사람을 스친 쌍 ${r.near.length} · 가장 많이 돌아간 비율 ${r.worst.toFixed(2)} · 바구니 더미 자리 ${r.stack}`);
for (const [k, v] of [['뚫고 지나감', r.bad], ['길이 없음', r.nopath], ['가게의 것 안에 섬', r.inside], ['사람을 스침', r.near]]) if (v.length) console.log(`  ${k}: ${v.slice(0, 12).join(' · ')}${v.length > 12 ? ` … 모두 ${v.length}` : ''}`);
process.exit(r.bad.length || r.nopath.length || r.inside.length || r.near.length || r.stack !== '막힘' ? 1 : 0);
