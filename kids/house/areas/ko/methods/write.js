// 낱자와 글자 쓰기 — 획 차례는 글자 방의 자료(strokes.js)를 읽는다. 발자국이 먼저 지나가고, 아이가 획을 하나씩 따라간다.
//   glyphPts(글자, 가운데 x, y, 크기)   획마다의 점들      feet(t, 획들)   조림이 발자국이 획 차례대로      drawLetters(…)   1단계: 넓은 길, 틀림이 없다
//   write(…)   2단계부터: 길이 좁아지고(화면의 8%), 벗어나면 그 획만 다시. 보고 쓰기(copy) · 듣고 쓰기(listen)는 길이 없다
import { F, J, V, N, kit, say, rest, pic, kcard, lcard, tcard, glyph, wtag, glow, sfx, leave, strokesOf, soundOf, isVowel, childName, shuffle, style, again, KEY, LINES, callName } from '../ko.js';
import { PANE, S, ink, at, pane } from './draw.js';
const [X0, X1, Y0, Y1] = PANE, CX = (X0 + X1) / 2, CY = (Y0 + Y1) / 2, NS = 'http://www.w3.org/2000/svg';
style(`.kstart{width:4.6cqw;height:4.6cqw;border-radius:50%;background:#ffc62e;border:.45cqw solid #fff;box-shadow:0 .3cqw 0 rgba(0,0,0,.18);pointer-events:none;z-index:785;display:grid;place-items:center}.kstart svg{width:70%}.kline{position:absolute;left:0;right:0;border-top:.22cqw dashed #cfe0ee;pointer-events:none}.kline.k1,.kline.k4{border-top:.26cqw solid #a9c8e2}.kbook{background:#fffef9;border-radius:2cqw;box-shadow:0 0 0 .5cqw #f0dcb4,0 .8cqw 0 rgba(120,90,40,.12);pointer-events:none;z-index:9!important;overflow:hidden}.kover{pointer-events:none;z-index:790}.kover svg{width:100%;overflow:visible}`);
const sample = (d, step = 3) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); const L = p.getTotalLength(), n = Math.max(2, Math.round(L / step)); return Array.from({ length: n + 1 }, (_, i) => { const q = p.getPointAtLength(L * i / n); return [q.x, q.y]; }); };
const LINE = { 가로선: ['M6 50 H94'], 세로선: ['M50 6 V94'], 동그라미: ['M50 12 C28 12 12 28 12 50 C12 72 28 88 50 88 C72 88 88 72 88 50 C88 28 72 12 50 12'] };
export const pathsOf = (g) => LINE[g] || strokesOf(g);
export const glyphPts = (g, cx, cy, size) => pathsOf(g).map((d) => sample(d).map(([x, y]) => [cx + (x - 50) * size / 100, cy + (y - 50) * size / 100]));
// 글자 여럿을 한 줄로: 칸 크기와 획들
export function wordPts(w, cx = CX, cy = CY, max = 430, room = X1 - X0 - 60) { const L = LINE[w] ? [w] : [...w], n = L.length, size = Math.min(max, room / (n + (n - 1) * .1)), gap = size * 1.1; return { size, P: L.flatMap((c, i) => glyphPts(c, cx + (i - (n - 1) / 2) * gap, cy, size)) }; }
export async function feet(t, P, sec = 1) {
  for (const L of P) { const n = Math.max(2, Math.round(L.length / 9)); for (let k = 0; k <= n; k++) { const i = Math.min(L.length - 1, Math.round(k / n * (L.length - 1))), [x, y] = L[i], q = L[Math.min(L.length - 1, i + 3)], p = L[Math.max(0, i - 3)], e = F.mk('div', 'footp', x, y, pic('paw')); e.style.setProperty('--a', Math.atan2(q[1] - p[1], q[0] - p[0]) * 57.3 + 90 + 'deg'); setTimeout(() => e.remove(), 1500 / J.speed); if (k % 2) sfx('tick'); await J.wait(.11 * sec, t); } await J.wait(.2 * sec, t); }
}
// 획을 하나씩 따라간다. o: road 길 너비 · st 길 빛깔 · col 자국 · strict 벗어나면 그 획만 다시 · show 발자국을 먼저 · tell 가만히 있을 때
export async function strokes(t, P, o) {
  const k = ink(), did = [], paint = (cur) => { k.clear(); k.lines(P, o.st[0], o.road); P.forEach((L, i) => { if (!did.includes(i)) { if (o.strict) { k.g.setLineDash([2, 18]); k.line(L, o.st[1], 7); k.g.setLineDash([]); } else k.line(L, o.st[1], 6); } }); did.forEach((i) => k.line(P[i], o.col, o.pen)); if (cur) cur(); };
  paint(); await J.wait(.3, t); F.turn('jo'); if (o.show !== false) { await feet(t, P); await J.wait(.3, t); } const NUM = ['', '1', '2', '3', '4', '5', '6', '7', '8', '9']; let slips = 0;
  for (const [i, L] of P.entries()) {
    const dot = F.mk('i', 'kstart', ...L[0], glyph(NUM[(i % 9) + 1], '#3b2f25', 14)); F.turn('me');
    let far = 0, on = false, last = null, mine = []; const end = L.length - 1, tol = Math.max(46, o.road * (o.strict ? .8 : 1)) + Math.min(30, slips * 10);
    const off = F.idler(t, 6, () => { if (on) return; o.tell && o.tell(); feet(t, [L.slice(far)]).catch(() => {}); });
    await new Promise((ok, no) => {
      let over = 0; const stop = () => { clearInterval(watch); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); }, fin = () => { if (over++) return; stop(); ok(); };
      const near = ([x, y], a, b) => { let bi = -1, bd = 1e9; for (let q = Math.max(0, a); q <= Math.min(end, b); q++) { const d = Math.hypot(L[q][0] - x, L[q][1] - y); if (d < bd) { bd = d; bi = q; } } return [bi, bd]; };
      const redo = () => { on = false; far = 0; slips++; sfx('boing'); mine = []; paint(); J.hmm(t).catch(() => {}); kit.pop(dot); setTimeout(() => { if (t === J.seq && !on && !over) feet(t, [L]).catch(() => {}); }, 500 / J.speed); };
      const go = (p) => { const win = Math.max(8, Math.ceil(end * (o.strict ? .16 : .3))), [q, d] = near(p, far - 6, far + win); if (d <= tol) { if (q > far) far = q; } else if (o.strict && far > 1) return redo(); if (far >= end - Math.max(1, end * .04)) fin(); };
      window.__path = L; const dn = (ev) => { ev.preventDefault(); V.tapped(); document.querySelectorAll('.footp').forEach((e) => e.remove()); const p = at(ev), [, d] = near(p, far - 8, far + 8); if (d > tol * 1.3) { kit.pop(dot); if (o.strict) return; } on = true; last = p; mine.push([p]); k.line([p], o.col, o.pen); sfx('tick'); if (d <= tol * 1.3) { if (!far) far = 1; if (end < 4) fin(); } }, mv = (ev) => { if (!on) return; const p = at(ev); k.line([last, p], o.col, o.pen); last = p; go(p); }, up = () => { on = false; };
      k.c.addEventListener('pointerdown', dn); addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); const watch = setInterval(() => { if (t !== J.seq) { stop(); no(new J.Stop()); } }, 200);
      if (window.__auto) { F.snap(); setTimeout(() => { far = 1; L.forEach((p) => over || go(p)); fin(); }, 60 / J.speed); }
    }).finally(off);
    dot.remove(); did.push(i); paint(); sfx('pop'); J.sparks(...L.at(-1)); await J.wait(.12, t);
  }
  return { k, paint };
}
const finish = (k, P, col, pen) => { k.clear(); P.forEach((L) => k.line(L, col, pen)); };
// 1단계 「쉬운 낱자 긋기」: 낱자 둘을 바탕 둘에. 길은 화면 너비의 12%, 벗어나도 틀림이 아니다
export async function drawLetters(t, I, dots) {
  await J.place(...kit.DOG.left, t); const n = I.letters.length;
  for (const [i, ch] of I.letters.entries()) {
    const s = S[I.surfaces[i % I.surfaces.length]], p = pane(I.surfaces[i % I.surfaces.length]), P = glyphPts(ch, CX, CY, 440); await J.wait(.4, t); await say(soundOf(ch)); F.chk(t);
    const { k } = await strokes(t, P, { road: 1280 * .12, st: s.road || ['rgba(255,255,255,.34)', 'rgba(255,255,255,.5)'], col: s.ink[i % s.ink.length], pen: 44, tell: () => say(soundOf(ch)) });
    F.turn('jo', 'bright'); finish(k, P, s.ink[i % s.ink.length], 50); sfx('spark'); const m = lcard(ch, X1 - 100, Y0 + 104, { w: 170, tag: 'div', z: 790 }); kit.pop(m); await say(soundOf(ch)); F.chk(t); await rest(t); await Promise.all([say(soundOf(ch)), J.good(t)]); dots(i + 1, n); leave(k.c, p, m); await J.wait(.5, t);
  }
}

// ── 2 · 3단계 쓰기 칸. 한 글자 획의 길은 화면의 8%, 글자 하나면 그 크기에 맞춰 좁게(획끼리 겹치지 않게)
const roadOf = (target, size) => (LINE[target] || /^[ㄱ-ㅣ]$/.test(target) ? 1280 * .08 : Math.max(34, size * .145)), soundKey = (g) => (LINE[g] ? '' : /^[ㄱ-ㅣ]$/.test(g) ? soundOf(g) : KEY[g] || '');
const sheet = () => pane('종이');
async function endOne(t, g, extra) { sfx('spark'); const k = soundKey(g); let m = null; if (k) { m = /^[ㄱ-ㅣ]$/.test(g) || g.length === 1 ? lcard(g, X1 - 96, Y0 + 100, { w: 160, tag: 'div', z: 790 }) : tcard(g, X1 - 40 - g.length * 34, Y0 + 66, { h: 92, tag: 'div', z: 790 }); kit.pop(m); await say(k); F.chk(t); await rest(t); } await Promise.all([k ? say(k) : null, J.good(t)]); leave(extra, m || []); await J.wait(.45, t); }
export async function traceOne(t, g, o = {}) {
  const p = sheet(), k0 = soundKey(g), w = wordPts(g, CX, CY, LINE[g] ? 470 : 440), road = roadOf(g, w.size); await J.wait(.3, t); if (k0) await say(k0); F.chk(t);
  const { k } = await strokes(t, w.P, { road, st: S.종이.road, col: '#3b2f25', pen: Math.max(18, road * .42), strict: true, show: o.show, tell: () => k0 && say(k0) }); F.turn('jo', 'bright'); finish(k, w.P, '#3b2f25', Math.max(20, road * .46)); await endOne(t, g, [k.c, p]);
}
// 보고 쓰기 · 듣고 쓰기: 점선도 길도 없다. 획의 수만큼 긋고 손을 떼면 다 쓴 것이다. 모양은 재지 않는다. 획을 이어 썼으면 발바닥 단추로 끝낸다
export async function freeOne(t, g, listen) {
  const p = sheet(), k0 = soundKey(g), multi = g.length > 1, bx = listen ? CX : multi ? CX : CX + 170, by = multi && !listen ? CY + 110 : CY + 20, w = wordPts(g, bx, by, listen ? 360 : multi ? 280 : 330, listen ? 800 : multi ? 800 : 460), H = w.size, top = by - H / 2 - 18, bot = by + H / 2 + 18, X = []; const bd = F.mk('div', 'kbook', bx, by, [0, 1, 2, 3].map((i) => `<i class="kline k${i + 1}" style="top:${8 + i * 28}%"></i>`).join('')); bd.style.width = F.pc(multi || listen ? 840 : 470); bd.style.height = (H + 76) / 7.2 + '%'; X.push(bd);
  let model = null; if (!listen) { model = multi ? tcard(g, CX, Y0 + 84, { h: 130, tag: 'div', z: 790 }) : lcard(g, X0 + 170, CY, { w: 280, tag: 'div', z: 790 }); kit.pop(model); X.push(model); } await J.wait(.3, t); if (k0) { await say(k0); F.chk(t); await rest(t); if (listen) { await say(k0); F.chk(t); } } F.turn('me');
  const k = ink(), need = w.P.length, L = w.P.reduce((a, P) => a + P.length, 0) * 3 * H / 100; let n = 0, len = 0, down = null, btn = null; const okn = () => n >= need && len > L * .4;
  const off = F.idler(t, 6, () => { if (k0) say(k0); F.nudge(...w.P[Math.min(n, need - 1)][0]); });
  await new Promise((ok, no) => {
    const end = () => { clearInterval(watch); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); }, fin = () => { end(); ok(); };
    const dn = (ev) => { ev.preventDefault(); V.tapped(); F.stopNudge(); down = at(ev); k.line([down], '#3b2f25', 22); sfx('tick'); }, mv = (ev) => { if (!down) return; const q = at(ev); len += Math.hypot(q[0] - down[0], q[1] - down[1]); k.line([down, q], '#3b2f25', 22); down = q; }, up = () => { if (!down) return; down = null; n++; if (okn()) setTimeout(() => !down && fin(), 500 / J.speed); else if (!btn && n >= Math.ceil(need / 2)) { btn = kcard('ko:done', 1176, 640, { w: 96, cls: 'round call', label: '다 썼어요', z: 900 }); kit.pop(btn); btn.addEventListener('pointerdown', fin); X.push(btn); } };
    k.c.addEventListener('pointerdown', dn); addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); const watch = setInterval(() => { if (t !== J.seq) { end(); no(new J.Stop()); } }, 200); window.__path = w.P[0];
    if (window.__auto) { F.snap(); setTimeout(() => { w.P.forEach((P) => k.line(P, '#3b2f25', 22)); setTimeout(fin, 200 / J.speed); }, 120 / J.speed); }
  }).finally(off);
  F.turn('jo', 'bright'); if (listen) { await J.wait(.3, t); const c = ink(); X.push(c.c); c.lines(w.P, 'rgba(255,154,61,.55)', 26); await J.wait(1, t); }      // 다 쓰면 본보기가 겹쳐 보인다
  await endOne(t, g, [k.c, p, ...X]);
}
const SAFE = (n) => { try { return /^[가-힣]{1,5}$/.test(n) && [...n].every((g) => strokesOf(g).length) ? n : ''; } catch (e) { return ''; } };
export async function writeCell(t, cell, dots) {
  const I = cell.items, C24 = [...'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ']; await J.place(...kit.DOG.left, t);
  if (I.mode === 'name') { const nm = SAFE(childName()) || '조림이', L = [...nm], n = L.length + 1; dots(0, n); const tag = tcard(nm, 178, 250, { h: Math.min(96, 300 / nm.length), tag: 'div', z: 790 }); kit.pop(tag); await callName(t, tag); F.chk(t); await rest(t);      // 이름은 한 글자씩 크게. 쓰는 글자가 이름표에서 빛난다
    for (const [i, g] of L.entries()) { tag.querySelectorAll('i').forEach((x, k) => x.classList.toggle('on', k === i)); const p = sheet(), w = wordPts(g, CX, CY, 440), road = roadOf(g, w.size); const { k } = await strokes(t, w.P, { road, st: S.종이.road, col: '#3b2f25', pen: road * .42, strict: true, tell: () => {} }); finish(k, w.P, '#3b2f25', road * .46); sfx('spark'); await J.good(t); dots(i + 1, n); leave(k.c, p); await J.wait(.4, t); }
    tag.querySelectorAll('i').forEach((x) => x.classList.remove('on')); const p = sheet(), w = wordPts(nm, CX, CY, 300), k = ink(); k.lines(w.P, '#3b2f25', Math.max(12, w.size * .07)); J.sparks(CX, CY - 150); await callName(t, tag); F.chk(t); dots(n, n); await J.good(t); leave(k.c, p, tag); }
  else { const T = I.mode === 'pick' ? shuffle(C24).slice(0, 4) : I.targets; dots(0, T.length); for (const [i, g] of T.entries()) { F.round(cell.id, i + 1); if (I.mode === 'copy' || I.mode === 'listen') await freeOne(t, g, I.mode === 'listen'); else await traceOne(t, g); dots(i + 1, T.length); } }
  await say('write.end'); F.chk(t); await rest(t);
}
