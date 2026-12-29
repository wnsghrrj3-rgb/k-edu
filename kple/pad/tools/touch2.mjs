/* 손가락 둘~넷을 동시에 넣어 「두 손이 섞이지 않는가」를 본다(크롬 원격 조종의 터치 넣기).   node kple/pad/tools/touch2.mjs <놀이> [--base=주소]
 * ① 한 구역에서 시작한 손가락을 남의 구역의 만질 것 위까지 끌고 가 당겨 본다 → 남의 구역에서 아무 일도 없어야 한다
 * ② 구역마다 손가락 하나씩 동시에 당긴다 → 저마다 자기 구역에서만 일이 일어나야 한다.   빈 판은 자리 넷(?seat=round)도 본다. */
import { open, page, sleep, words, gameUrl, fingers, until, sitDown } from './lib.mjs';
const name = words[0] || 'blank', B = await open(); let bad = 0, tries = 0, most = 0; const note = [];
async function run(q, label){ const { ctx, pg, log } = await page(B.browser, { width: 1280, height: 800, touch: true }); await pg.goto(B.base + gameUrl(name, q)); const F = await fingers(pg);
  if (!await sitDown(pg, F)) { bad++; note.push(`${label}: 한 판이 시작되지 않음`); await ctx.close(); return; } await sleep(300);
  const Z = await pg.evaluate(() => window.__padGame.zones), at = z => until(pg, z => { const e = window.__padGame.right(z); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, 6000, z),   /* 만질 것이 잠깐씩만 나오는 놀이(물고기)는 나올 때까지 기다린다 */ snap = z => pg.evaluate(z => window.__padGame.snapshot(z), z), pull = await pg.evaluate(() => window.__padGame.pullBy());
  for (let a = 0; a < Z; a++) for (let b = 0; b < Z; b++) { if (a === b) continue; const pa = await at(a), pb = await at(b); if (!pa || !pb) continue; tries++; const before = await snap(b);
    await F.down(1, pa[0], pa[1]); await sleep(40); await F.glide({ 1: [pb[0], pb[1]] }, 8); await F.glide({ 1: [pb[0], pb[1] + pull * 1.3] }, 5); await sleep(40); await F.up(1); await sleep(450);
    const after = await snap(b); if (before !== after) { bad++; note.push(`${label}: 구역 ${a} 의 손가락이 구역 ${b} 를 움직임 (${before} → ${after})`); } await sleep(900); }
  // 동시에
  let pts = []; for (let n = 0; n < 8; n++) { pts = await pg.evaluate(Z => { const o = []; for (let z = 0; z < Z; z++) { const e = window.__padGame.right(z); if (!e) return null; const r = e.getBoundingClientRect(); o.push([r.left + r.width / 2, r.top + r.height / 2]); } return o; }, Z); if (pts) break; await sleep(250); } if (!pts) { bad++; note.push(`${label}: 구역마다 만질 것이 동시에 나오지 않음`); await ctx.close(); return; } const before = []; for (let z = 0; z < Z; z++) before.push(await snap(z));
  for (let z = 0; z < Z; z++) if (pts[z]) await F.down(10 + z, pts[z][0], pts[z][1]); await sleep(60); const to = {}; for (let z = 0; z < Z; z++) if (pts[z]) to[10 + z] = [pts[z][0], pts[z][1] + pull * 1.3]; await F.glide(to, 6); await sleep(50); for (let z = 0; z < Z; z++) if (pts[z]) await F.up(10 + z); await sleep(500); most = Math.max(most, Z);
  for (let z = 0; z < Z; z++) { const after = await snap(z); if (after === before[z]) { bad++; note.push(`${label}: 동시에 당겼는데 구역 ${z} 에서 아무 일도 없음`); } }
  if (log.errors.length) { bad++; note.push(`${label}: 콘솔 오류 ${log.errors.length} — ${log.errors[0]}`); } await ctx.close(); }
await run('nodemo&seed=1&len=60&lite', '나란히'); if (name === 'blank') { await run('nodemo&seed=1&len=60&lite&seat=round', '둘러앉기'); await run('nodemo&seed=1&len=60&lite&seat=face', '마주 보기'); }
// 확대 · 당겨서 새로고침이 안 일어나는가(두 손가락 벌리기 · 맨 위에서 아래로 길게 쓸기)
let zoom = '안 봄'; { const { ctx, pg } = await page(B.browser, { width: 1280, height: 800, touch: true }); await pg.goto(B.base + gameUrl(name, 'nodemo&lite')); await until(pg, () => window.__pad && window.__pad.S.phase === 'seat'); await pg.evaluate(() => { window.__mark = 1; }); const cdp = await ctx.newCDPSession(pg);
  await cdp.send('Input.synthesizePinchGesture', { x: 640, y: 300, scaleFactor: 2.5, relativeSpeed: 800, gestureSourceType: 'touch' }).catch(() => {}); await cdp.send('Input.synthesizeScrollGesture', { x: 640, y: 120, yDistance: 500, speed: 1200, gestureSourceType: 'touch' }).catch(() => {}); await sleep(600);
  const z = await pg.evaluate(() => ({ scale: window.visualViewport ? visualViewport.scale : 1, mark: window.__mark === 1, top: scrollY })); zoom = `확대 배율 ${z.scale.toFixed(2)} · 새로고침 ${z.mark ? '안 됨' : '됨'}`; if (z.scale > 1.01 || !z.mark || z.top) { bad++; note.push('확대되거나 새로고침됨 — ' + zoom); } await ctx.close(); }
await B.close(); for (const n of note) console.log('✗ ' + n); console.log(`${bad ? '실패' : '통과'} — 넘어가 본 것 ${tries} · 남의 것을 움직인 것 ${note.filter(n => n.includes('움직임')).length} · 동시에 넣은 손가락 ${most} · ${zoom}`); process.exit(bad ? 1 : 0);
