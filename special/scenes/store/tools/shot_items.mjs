// 물건 그림과 묶음 그림을 한 번에 찍는다(골라 사기 설계 4.2 · 4.3). 납작한 기호 그림이 아니라 가게에서 그 물건을 찍은 그림이다.
//   node special/scenes/store/tools/shot_items.mjs [base=http://localhost:8790] [only=items|sets|groups] [ids=<물건,물건>]
//   img/items/<id>.jpg  4:5(320×400). 살 수 있는 물건(assets/items.json)마다, 그 모델을 빈 판 위에 놓고 크게 찍는다(scene.shootSet). 정면이 아니라 비스듬히(앞 · 옆 · 위가 같이 보이게): 납작한 그림이 아니라 물건으로 읽힌다
//   img/groups/<k>.jpg  4:3(480×360). 그 갈래의 것들을 나란히
//   img/sets/<k>.jpg    4:3(480×360). 묶음마다 그 묶음으로 찍은 장면 한 장: 첫 물건을 집어 든 아이(「집은 뒤 화면」을 작은 그림에서도 든 것이 보이게 당겨 찍는다)
// 장면의 확인용 손잡이(?shot)로 연다. 먼저 서버를 띄운다: node special/go/tools/serve.mjs 8790
import { createRequire } from 'node:module';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), store = path.resolve(here, '..');
const A = Object.fromEntries(process.argv.slice(2).filter((a) => a.includes('=')).map((a) => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const base = (A.base || 'http://localhost:8790').replace(/\/$/, ''), only = A.only || '';
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const GL = A.gl === 'gpu' ? ['--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const spots = JSON.parse(await readFile(path.join(store, 'assets/items.json'), 'utf8'));
const { BUNDLES, CAN } = await import(pathToFileURL(path.join(store, 'setup.js')).href);
const save = async (file, url) => { await mkdir(path.dirname(file), { recursive: true }); await writeFile(file, Buffer.from(url.split(',')[1], 'base64')); };
const browser = await pw.chromium.launch({ headless: true, args: [...GL, '--mute-audio'] });
const open = async (w, h, more) => { const page = await (await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })).newPage(); page.on('pageerror', (e) => console.log('오류', e.message));
  await page.goto(`${base}/special/scenes/store/?shot&mode=child&mute&q=high&sense=high${more}`, { waitUntil: 'domcontentloaded' }); await page.waitForFunction(() => document.title === 'ready', null, { timeout: 300000 }); return page; };

// 물건 그림 · 갈래 그림은 「찍어 두는 자리」에서 찍는다(scene.shootSet): 가게의 그 모델을 같은 빛 아래 빈 판 위에 놓고 크게. 선반 · 옆 물건 · 간판이 끼어들지 않아 작은 그림에서도 무엇인지 보인다
if (!only || only === 'items') {
  const page = await open(640, 800, '');
  for (const id of Object.keys(spots).filter((id) => !A.ids || A.ids.split(',').includes(id))) { const url = await page.evaluate((id) => window.__s.scene.shootSet([id], { w: 320, h: 400, spin: -0.55, el: 0.36 }), id); await save(path.join(store, 'img/items', id + '.jpg'), url); console.log('물건', id); }
  await page.close();
}
// 갈래 그림(img/groups/<k>.jpg, 4:3): 그 갈래의 것들을 나란히 놓고 찍는다. 「○○ 가운데 하나」의 그림
if (!only || only === 'groups') {
  const groups = JSON.parse(await readFile(path.join(store, 'assets/groups.json'), 'utf8').catch(() => '{}')), page = await open(640, 480, '');
  for (const k of Object.keys(groups)) { const url = await page.evaluate((ids) => window.__s.scene.shootSet(ids, { w: 480, h: 360, spin: -0.5, el: 0.36 }), groups[k].ids); await save(path.join(store, 'img/groups', k + '.jpg'), url); console.log('갈래', k); }
  await page.close();
}
if (!only || only === 'sets') {
  for (const b of BUNDLES) { const id = b.set.list.find((x) => spots[x]);
    if (b.set.cand && b.needs.every((n) => CAN.has(n))) {      // 고를 것들이 있는 묶음: 그것들을 나란히(돈으로 내는 묶음은 그 앞에 연습용 돈 석 장)
      const page = await open(640, 480, ''), url = await page.evaluate(([ids, cash]) => window.__s.scene.flow.bundlePic(ids, cash), [b.set.cand.filter((x) => spots[x]), !!b.set.pay && b.set.pay !== 'card']);
      await save(path.join(store, 'img/sets', b.k + '.jpg'), url); console.log('묶음', b.k, '고를 것들'); await page.close(); continue; }
    if (b.set.list.length > 1 && b.needs.every((n) => CAN.has(n))) { const page = await open(640, 480, ''), url = await page.evaluate((ids) => window.__s.scene.shootSet(ids, { basket: true, w: 480, h: 360 }), b.set.list.filter((x) => spots[x]));      // 목록 묶음: 바구니에 그 셋이 담긴 그림
      await save(path.join(store, 'img/sets', b.k + '.jpg'), url); console.log('묶음', b.k, '바구니'); await page.close(); continue; } if (b.set.list[0].startsWith('g:')) { console.log('묶음', b.k, '— 갈래 그림(img/groups)을 쓴다'); continue; } if (!id || !b.needs.every((n) => CAN.has(n))) { console.log('묶음', b.k, '— 그 관문에서 찍는다'); continue; }
    const page = await open(960, 720, '&item=' + id);
    const url = await page.evaluate((cold) => { const S = window.__s, sc = S.scene, F = sc.flow.state; let t = 0;
      while (F.step < 4 && t < 120) { if (!F.busy && !sc.kid.path) sc.flow.act(); S.run(2.5); t += 2.5; }      // 그 칸 앞에 설 때까지
      S.run(1); sc.flow.act(); S.run(cold ? 4.4 : 2.9);                                                          // 집어서 들고 돌아선 때(「줄」로 넘어가기 전: 머리 위 이름표가 뜨기 전)
      const v = sc.flow.views.after, fov = 50 / (v.zoom || 1) * 0.6; return sc.snapshot([...v.pos, ...v.look], 480, 360, fov); }, spots[id].door != null);
    await save(path.join(store, 'img/sets', b.k + '.jpg'), url); console.log('묶음', b.k, id); await page.close(); }
}
await browser.close();
