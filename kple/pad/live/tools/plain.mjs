/* 반 전체 한 판 — 방 없이 연 놀이 넷이 무엇을 더 싣는가(진짜 브라우저). 더 실리는 것은 kple-live.js 하나뿐이어야 하고, 층이 화면에 아무것도 붙이지 않아야 한다.
 *   node kple/pad/live/tools/plain.mjs
 * 들어오는 곳(태블릿)의 단추 크기 · 간격도 여기서 잰다(짧은 변의 16% · 4% 이상). */
import { open, sleep } from '../../tools/lib.mjs'; import { roomCtx, watch } from './local.mjs';
const B = await open(); let bad = 0;
for (const key of ['magnet', 'tangram', 'balloon', 'numslot']) { const ctx = await roomCtx(B.browser, { width: 1280, height: 800, fakeRoom: false }), { pg, log } = await watch(ctx);
  await pg.goto(`${B.base}/kmotion/${key}/`, { waitUntil: 'load' }); await sleep(1500);
  const mine = log.requests.filter(u => /\/kple\/|supabase|kedu_config/.test(u)).map(u => u.replace(B.base, '')), dom = await pg.evaluate(() => ({ kl: document.querySelectorAll('[id^="kl-"]').length, on: window.KpleLive && window.KpleLive.on, pad: document.documentElement.style.paddingTop, sup: !!window.supabase, kple: !!window.Kple }));
  const ok = mine.length === 1 && mine[0] === '/kple/pad/live/kple-live.js' && dom.kl === 0 && dom.on === false && !dom.pad && !dom.sup && !dom.kple; if (!ok) bad++;
  console.log(`${ok ? '됨  ' : '안 됨'} · ${key}: 더 실린 것 ${mine.join(', ') || '없음'} · 층이 붙인 것 ${dom.kl}개 · Supabase ${dom.sup ? '실림' : '안 실림'} · 케이플 코어 ${dom.kple ? '실림' : '안 실림'} · 요청 모두 ${log.requests.length}`); await ctx.close(); }
for (const [w, h, n] of [[1280, 800, 7], [800, 1280, 7], [1024, 768, 8], [2560, 1600, 7]]) { const ctx = await roomCtx(B.browser, { width: w, height: h, fakeRoom: true }), { pg, log } = await watch(ctx);
  await pg.goto(`${B.base}/kple/pad/live/?code=ABCD&game=tangram&n=${n}`, { waitUntil: 'load' }); await sleep(500);
  const meas = () => pg.evaluate(() => { const bs = [...document.querySelectorAll('.pick')].filter(b => b.offsetParent).map(b => b.getBoundingClientRect()), short = Math.min(innerWidth, innerHeight); let size = 1e9, gap = 1e9, off = 0;
    for (const a of bs) { size = Math.min(size, a.width, a.height); if (a.left < 0 || a.top < 0 || a.right > innerWidth || a.bottom > innerHeight) off++; for (const b of bs) if (a !== b) { const dx = Math.max(0, Math.max(a.left, b.left) - Math.min(a.right, b.right)), dy = Math.max(0, Math.max(a.top, b.top) - Math.min(a.bottom, b.bottom)); gap = Math.min(gap, Math.hypot(dx, dy)); } }
    return { n: bs.length, size: size / short * 100, gap: gap / short * 100, off, scroll: document.documentElement.scrollHeight > innerHeight + 1 }; });
  const g = await meas(); await pg.click('.pick[data-grp="2"]'); await sleep(300); const m = await meas();
  const ok = g.size >= 16 && g.gap >= 4 && !g.off && m.size >= 16 && m.gap >= 4 && !m.off && !log.errors.filter(e => !/favicon/.test(e)).length; if (!ok) bad++;
  console.log(`${ok ? '됨  ' : '안 됨'} · 들어오는 곳 ${w}×${h} 모둠 ${n}: 모둠 단추 ${g.n}개 가장 작은 변 ${g.size.toFixed(1)}% · 사이 ${g.gap.toFixed(1)}% · 화면 밖 ${g.off} / 번호 단추 ${m.n}개 ${m.size.toFixed(1)}% · 사이 ${m.gap.toFixed(1)}% · 화면 밖 ${m.off}`);
  if (w === 1280) { await pg.screenshot({ path: '/home/user/handoff/kple/pad/shots/live/4_태블릿_번호.png' }); } await ctx.close(); }
await B.close(); process.exit(bad ? 1 : 0);
