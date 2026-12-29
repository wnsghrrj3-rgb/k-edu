// 모든 조건의 팻말이 여러 화면에서 넘치지 않는지: 큰 글자가 팻말 안 · 팻말이 반쪽 안 · 팻말 아래가 통 격자 위
import { open, page, sleep, gameUrl, until } from './lib.mjs';
const B = await open(); let bad = 0;
for (const [w, h] of [[1024, 768], [1366, 1024], [1180, 820], [1280, 800], [667, 375], [1920, 1080]]) { const { ctx, pg } = await page(B.browser, { width: w, height: h }); await pg.goto(B.base + gameUrl('fish', 'auto=2&seed=4&nodemo&speed=1&lite&hands=slow,slow')); await until(pg, () => window.__pad && window.__pad.S.phase === 'play', 30000);
  const r = await pg.evaluate(async () => { const m = await import('/kple/pad/fish/packs.js'), a = await import('/kple/pad/core/auto.js'), g = window.__padGame, out = []; let n = 0; g.G.playing = false;
    for (const t of m.TERM_IDS) for (let seed = 1; seed <= 6; seed++) for (const c of m.allConds(t, a.rng(seed))) for (let turn = 0; turn < (c.turn ? 4 : 1); turn++) { if (turn) c.turn(a.rng(seed * 9 + turn)); for (let k = 0; k < 2; k++) { g.setCond(k, c); n++; const el = document.querySelectorAll('.fish-sign')[k], b = el.getBoundingClientRect(), hb = el.parentElement.getBoundingClientRect(), top = g.V[k][0].rect.y, why = [];
        for (const x of el.children) { const q = x.getBoundingClientRect(); if (q.left < b.left - 1 || q.right > b.right + 1) why.push('글자가 팻말 밖'); } if (b.left < hb.left - 1 || b.right > hb.right + 1) why.push('팻말이 반쪽 밖'); if (b.bottom > top + 1) why.push(`팻말 아래 ${b.bottom | 0} > 격자 ${top | 0}`); const st = document.querySelectorAll('.fish-half .pad-stars')[k].getBoundingClientRect(); if (!(b.right < st.left + 1 || b.left > st.right - 1)) why.push('별과 겹침'); if (why.length) out.push(m.signText(c.sign()) + ' — ' + [...new Set(why)].join(' · ')); } }
    return { n, out: [...new Set(out)] }; });
  console.log(`${w}×${h}: 팻말 ${r.n} · 넘침 ${r.out.length}`, r.out.slice(0, 6).join(' | ')); bad += r.out.length; await ctx.close(); }
console.log(bad ? '실패' : '통과'); await B.close(); process.exit(bad ? 1 : 0);
