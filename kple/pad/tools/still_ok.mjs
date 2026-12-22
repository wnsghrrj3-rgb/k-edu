/* 되던 것 검사 — 이 묶음이 손대는 옛 화면(케이모션 넷)과 케이플 두 화면이 전과 같은가.
 *   node kple/pad/tools/still_ok.mjs --write     지금 값을 기준으로 적는다(걸음 0)
 *   node kple/pad/tools/still_ok.mjs             기준과 견준다(걸음 4 앞뒤) — 다르면 끝 코드 1
 * 보는 것: 방 없이 열었을 때의 첫 화면 사진 · 콘솔 오류 수 · 네트워크 요청 수. 기준은 handoff kple/pad/shots/still_ok/ */
import fs from 'node:fs'; import path from 'node:path'; import { open, page, diffPng, flag, shotDir, sleep } from './lib.mjs';
const PAGES = [['자석 핀볼', '/kmotion/magnet/'], ['모양 칠교', '/kmotion/tangram/'], ['풍선', '/kmotion/balloon/'], ['셈 자리 넣기', '/kmotion/numslot/'], ['케이플 칠판', '/kple/host.html'], ['케이플 참가', '/kple/play.html']];
const dir = shotDir('still_ok'), file = path.join(dir, 'base.json'), W = flag('write'); const B = await open(); const out = {}; let bad = 0;
const old = !W && fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null; if (!W && !old) { console.error('기준이 없음 — 먼저 --write'); process.exit(2); }
for (const [name, url] of PAGES) { const { ctx, pg, log } = await page(B.browser, { width: 1280, height: 800 }); let opened = true;
  try { await pg.goto(B.base + url, { waitUntil: 'load', timeout: 30000 }); } catch (e) { opened = false; } await sleep(3500);
  const shot = await pg.screenshot({ animations: 'disabled' }); const key = url.replace(/[^a-z]/g, '_'); const r = { opened, errors: log.errors.length, requests: log.requests, title: await pg.title().catch(() => '') };
  if (W) { fs.writeFileSync(path.join(dir, key + '.png'), shot); out[url] = r; console.log(`${name}: 열림 ${opened} · 콘솔 오류 ${r.errors} · 요청 ${r.requests}`); }
  else { const o = old[url] || {}, d = await diffPng(pg, fs.readFileSync(path.join(dir, key + '.png')), shot); fs.writeFileSync(path.join(dir, key + '.now.png'), shot);
    const same = o.opened === r.opened && r.errors <= o.errors && r.requests <= o.requests && d < .02; if (!same) bad++;
    console.log(`${same ? '같음' : '달라짐'} ${name}: 콘솔 오류 ${o.errors}→${r.errors} · 요청 ${o.requests}→${r.requests} · 화면 다름 ${(d * 100).toFixed(2)}%`); out[url] = { ...r, diff: d, same }; }
  await ctx.close(); }
if (W) fs.writeFileSync(file, JSON.stringify(out, null, 1)); await B.close(); console.log(W ? '기준을 적음 → ' + file : bad ? `달라진 것 ${bad}` : '전부 같음'); process.exit(bad ? 1 : 0);
