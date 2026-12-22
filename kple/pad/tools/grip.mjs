/* 꼬리표를 어디를 잡든 천천히 끌어 낼 수 있는가(검수에서 잡힌 것: 한가운데를 잡으면 화면 끝까지 내려도 안 나갔다).   node kple/pad/tools/grip.mjs <놀이>
 * 화면 크기마다 맞는 꼬리표의 위 · 가운데 · 아래를 잡고 화면 맨 아래까지 「천천히」(쓸어내림이 아니게) 끌었다 놓는다 → 낸 수가 늘어야 한다. 톡 누르기에는 내는 법 그림(.hint)이 떠야 한다. */
import { open, page, sleep, words, gameUrl, fingers, sitDown } from './lib.mjs';
const name = words[0] || 'tug', B = await open(); let bad = 0; const out = [];
for (const [w, h] of [[1280, 800], [1024, 768], [1180, 820], [2000, 1200], [667, 375]]) { const { ctx, pg, log } = await page(B.browser, { width: w, height: h, touch: true }); await pg.goto(B.base + gameUrl(name, 'nodemo&seed=2&lite&solo=easy&hands=,slow')); const F = await fingers(pg);
  if (!await sitDown(pg, F, [0])) { console.log(`✗ ${w}×${h} 한 판이 시작되지 않음`); bad++; await ctx.close(); continue; } await sleep(500); const got = [];
  for (const at of [.2, .5, .8]) { let p = null; for (let i = 0; i < 40 && !p; i++) { p = await pg.evaluate(a => { const e = window.__padGame.right(0); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * a]; }, at); if (!p) await sleep(150); }
    if (!p) { got.push('식 없음'); bad++; continue; } const n0 = await pg.evaluate(() => window.__padGame.G.s.side[0].pulls); await F.down(1, p[0], p[1]); await sleep(120); await F.glide({ 1: [p[0], h - 2] }, 14, 45); await sleep(120); await F.up(1); await sleep(700);
    const n1 = await pg.evaluate(() => window.__padGame.G.s.side[0].pulls); got.push(n1 > n0 ? '됨' : '안 됨'); if (n1 <= n0) bad++; }
  // 톡 누르기 → 내는 법 그림
  let p = null; for (let i = 0; i < 40 && !p; i++) { p = await pg.evaluate(() => { const e = window.__padGame.right(0); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); if (!p) await sleep(150); }
  let tip = false; if (p) { await F.down(1, p[0], p[1]); await sleep(80); await F.up(1); await sleep(250); tip = await pg.evaluate(() => !!document.querySelector('.pad-pull.hint')); if (w === 1280) await pg.screenshot({ path: '/tmp/claude-0/s/075364991653/scratchpad/hint.png' }); } if (!tip) bad++;
  out.push(`${w}×${h}: 위 ${got[0]} · 가운데 ${got[1]} · 아래 ${got[2]} · 톡 누르면 그림 ${tip ? '뜸' : '안 뜸'} · 콘솔 오류 ${log.errors.length}`); if (log.errors.length) bad++; await ctx.close(); }
for (const l of out) console.log((/안 됨|안 뜸|식 없음/.test(l) ? '✗ ' : '○ ') + l); console.log(`${bad ? '실패' : '통과'} — 크기 ${out.length} · 어디를 잡아도 천천히 끌어 냄`); await B.close(); process.exit(bad ? 1 : 0);
