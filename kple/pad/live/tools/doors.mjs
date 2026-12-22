/* 반 전체 한 판 — 문 그림 찍기. 놀이 넷을 실제로 열어 한창 하는 화면을 찍어 live/doors/<열쇠>.jpg 로 둔다(문의 그림은 그 놀이를 찍은 사진).
 *   node kple/pad/live/tools/doors.mjs        카메라가 있어야 하는 놀이는 ?mouse=1(마우스 = 손)로 연다. */
import fs from 'node:fs'; import path from 'node:path'; import { open, sleep, ROOT } from '../../tools/lib.mjs'; import { roomCtx, watch } from './local.mjs';
const B = await open(), out = path.join(ROOT, 'kple/pad/live/doors'); fs.mkdirSync(out, { recursive: true });
const GAMES = [['magnet', '/kmotion/magnet/?mouse=1', '#btnStart'], ['tangram', '/kmotion/tangram/', '#bStart'], ['balloon', '/kmotion/balloon/?mouse=1', '#btnStart'], ['numslot', '/kmotion/numslot/', '#bStart']];
for (const [key, url, start] of GAMES) { const ctx = await roomCtx(B.browser, { width: 1280, height: 800, fakeRoom: false }), { pg, log } = await watch(ctx);
  await pg.goto(B.base + url, { waitUntil: 'load' }); await sleep(800); await pg.click(start); await sleep(1500);
  const box = await pg.locator('#stage').boundingBox();
  for (let i = 0; i < 26; i++) { await pg.mouse.move(box.x + box.width * (.25 + .5 * Math.abs(Math.sin(i * .7))), box.y + box.height * (.3 + .4 * Math.abs(Math.cos(i * .45))), { steps: 5 }); await sleep(110); }
  await pg.screenshot({ path: path.join(out, key + '.jpg'), type: 'jpeg', quality: 82, clip: { x: box.x, y: box.y, width: box.width, height: box.height } });
  console.log(key, '찍음 · 콘솔 오류', log.errors.length); await ctx.close(); }
await B.close();
