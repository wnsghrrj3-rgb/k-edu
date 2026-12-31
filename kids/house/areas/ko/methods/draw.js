// 따라 그리기 — 바탕(흙바닥 · 칠판 · 김 서린 거울)에 손가락으로 긋는다. 길은 화면 너비의 12%. 벗어나도, 거꾸로 가도, 손을 떼었다 이어도 틀림이 아니다
//   draw(t, 모양 d1~d6, 바탕 이름, 다시 들려주기)    ring(t, 요소, 다시 들려주기) 요소 둘레에 동그라미(이름 딱지)
import { F, J, V, kit, pic, kcard, sfx, leave, style } from '../ko.js';
export const PANE = [345, 1240, 118, 700], WIDE = 1280 * .12; export const S = { 종이: { cls: 'paper', ink: ['#3b2f25'], road: ['rgba(255,190,110,.36)', 'rgba(255,150,60,.75)'] }, 흙바닥: { cls: 'dirt', ink: ['#7a4f28'] }, 칠판: { cls: 'board', ink: ['#fff6d8', '#ffd2e2', '#c9ecff'] }, '김 서린 거울': { cls: 'mirror', road: ['rgba(70,140,175,.26)', 'rgba(70,140,175,.4)'], ink: ['#5fb4dc'] } };
style(`.kpane{border-radius:2cqw;pointer-events:none;z-index:10!important}.kpane.board{background:#3c7a5c;box-shadow:0 0 0 .9cqw #b9824a,inset 0 0 5cqw rgba(0,0,0,.18)}.kpane.paper{background:#fffdf6;box-shadow:0 0 0 .5cqw #f0dcb4,0 .8cqw 0 rgba(120,90,40,.12)}.kpane.dirt{background:radial-gradient(circle at 20% 30%,#d2a06a 0 .5cqw,transparent .6cqw),radial-gradient(circle at 70% 75%,#c08c56 0 .7cqw,transparent .8cqw),radial-gradient(circle at 85% 20%,#d6a873 0 .4cqw,transparent .5cqw),#c9965f;box-shadow:0 0 0 .7cqw #a8763f}.kpane.mirror{background:linear-gradient(135deg,#dff1f8 0 30%,#eef8fb 30% 42%,#dcedf4 42%);box-shadow:0 0 0 1cqw #fff,0 0 0 1.5cqw #9fc9c0}.kink{left:0!important;top:0!important;width:100%;height:100%;transform:none!important;touch-action:none;transition:none!important;z-index:780!important}`);
const seg = (a, b, n = 26) => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]), arc = (x, y, r, n = 44) => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + i / n * Math.PI * 2; return [x + r * Math.cos(a), y + r * Math.sin(a)]; }), wave = (n, a, y = 409) => Array.from({ length: 71 }, (_, i) => [440 + 710 * i / 70, y - a * Math.sin(i / 70 * Math.PI * 2 * n)]);
// 모양 → 바탕마다 그을 것들 { p 점들, end 끝에 놓인 그림, on 둘레를 도는 그림 [그림, 너비], ring 닫힌 길 }
const PATH = {
  d2: [{ p: seg([590, 300], [990, 300]), end: 'paw' }, { p: seg([590, 520], [990, 520]), end: 'paw' }, { p: seg([600, 230], [600, 580]), end: 'paw' }, { p: seg([980, 230], [980, 580]), end: 'paw' }],
  d3: [{ p: Array.from({ length: 51 }, (_, i) => [440 + 690 * i / 50, 440 - 90 * Math.sin(i / 50 * Math.PI)]), end: 'card.bread' }],
  d4: [{ p: arc(792, 409, 200), on: ['card.ball', 270], ring: 1 }, { p: arc(792, 409, 200), on: ['prop.plate', 290], ring: 1 }, { p: arc(792, 409, 200), on: ['card.sun', 290], ring: 1 }],
  d5: [{ p: arc(560, 330, 105, 30), on: ['card.bubble', 110], ring: 1 }, { p: seg([800, 300], [800, 600]), top: ['ko:balloon.red', 150] }, { p: arc(1030, 330, 105, 30), on: ['card.bubble', 110], ring: 1 }, { p: seg([680, 300], [680, 600]), top: ['ko:balloon.blue', 150] }, { p: arc(900, 420, 115, 30), on: ['card.bubble', 120], ring: 1 }],
  d6: [{ p: wave(2, 95), end: 'prop.stone.pond', from: 'prop.stone.pond' }],
};
const part = (d, i) => ({ d4: [[0, 1], [2]], d5: [[0, 1, 2], [3, 4]] }[d] || [])[i] || PATH[d].map((_, k) => k); export const at = (ev) => { const b = F.stage.getBoundingClientRect(); return [(ev.clientX - b.left) / b.width * 1280, (ev.clientY - b.top) / b.height * 720]; };

export function ink() {
  const c = F.mk('canvas', 'kink', 0, 0); c.width = 1280; c.height = 720; const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round'; const line = (P, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (P.length === 1) g.lineTo(P[0][0] + .1, P[0][1]); g.stroke(); };
  c.dataset.tap = '1'; const lines = (Ps, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); Ps.forEach((P) => P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))); g.stroke(); }; return { c, g, line, lines, clear: () => g.clearRect(0, 0, 1280, 720) };
}
const hand = () => { F.stopNudge(); F.nudge(-200, -200); const r = F.ui.querySelector('.ring'), h = r.cloneNode(true); h.style.animation = 'none'; h.style.opacity = 1; r.remove(); h.classList.add('khand'); F.ui.append(h); return h; };
async function walk(P, sec, t, fn) { const h = hand(); try { await J.tween(sec, (p) => { const k = Math.min(P.length - 1, Math.round(p * (P.length - 1))); F.mv(h, P[k][0], P[k][1]); if (fn) fn(k); }, t); } finally { h.remove(); } }

// 길 하나를 긋는다. 손이 길에서 멀어도 자국은 남고, 길 가까이로 오면 이어진다
async function trace(t, one, col, demo, tell, st = ['rgba(255,255,255,.34)', 'rgba(255,255,255,.5)']) {
  let P = one.p; const k = ink(), road = () => { k.clear(); k.line(P, st[0], WIDE); k.line(P, st[1], 6); }; road(); const X = []; if (one.end) X.push(kcard(one.end, ...P.at(-1), { tag: 'div', cls: 'bare', w: 120, z: 770 })); if (one.from) X.push(kcard(one.from, ...P[0], { tag: 'div', cls: 'bare', w: 120, z: 770 })); if (one.top) X.push(kcard(one.top[0], P[0][0], P[0][1] - 80, { tag: 'div', cls: 'bare', w: one.top[1], z: 770 })); if (one.on) X.push(kcard(one.on[0], 0, 0, { tag: 'div', cls: 'bare', w: one.on[1], z: 770 })), kit.move(X.at(-1), P.reduce((a, p) => a + p[0], 0) / P.length, P.reduce((a, p) => a + p[1], 0) / P.length);
  const dot = F.mk('i', 'kdot', ...P[0], ''); X.push(dot); await J.wait(.3, t);
  if (demo) { F.turn('jo'); await walk(P, 2.4, t, (i) => { road(); k.line(P.slice(0, i + 1), col, 40); }); await J.wait(.6, t); road(); } F.turn('me');
  let far = 0, down = null; const off = F.idler(t, 6, () => { tell(); walk(P.slice(far), 2.2, t).catch(() => {}); });
  await new Promise((ok, no) => {
    const go = ([x, y]) => { if (!far && !one.ring && Math.hypot(x - P.at(-1)[0], y - P.at(-1)[1]) < 90 && Math.hypot(x - P[0][0], y - P[0][1]) > 200) P = P.slice().reverse(); const top = Math.min(P.length - 1, far + Math.ceil(P.length * .22)); for (let i = top; i > far; i--) if (Math.hypot(x - P[i][0], y - P[i][1]) < WIDE * .62) { far = i; break; } if (!far && Math.hypot(x - P[0][0], y - P[0][1]) < WIDE * .8) far = 1; if (far >= P.length * (one.ring ? .93 : .97) - 1) fin(); };
    window.__path = P; const mv = (ev) => { if (!down) return; const p = at(ev); k.line([down, p], col, 40); down = p; go(p); }, dn = (ev) => { ev.preventDefault(); V.tapped(); document.querySelectorAll('.khand').forEach((e) => e.remove()); down = at(ev); k.line([down], col, 40); go(down); sfx('tick'); }, up = () => { down = null; };
    k.c.addEventListener('pointerdown', dn); addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); const watch = setInterval(() => { if (t !== J.seq) { end(); no(new J.Stop()); } }, 200), end = () => { clearInterval(watch); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); }; let done = 0; const fin = () => { if (done++) return; end(); ok(); };
    if (window.__auto) { F.snap(); setTimeout(() => P.forEach((p) => go(p)), 120 / J.speed); }
  }).finally(off);
  F.turn('jo', 'bright'); road(); k.line(P, col, 44); sfx('spark'); J.sparks(...P.at(-1)); X.forEach((e) => e !== dot && kit.hopEl(e)); await J.good(t); leave(X, k.c); await J.wait(.45, t);
}
// 마음껏 칠하기: 길이 없다. 손가락이 닿은 곳마다 색이 남고, 바탕의 절반이 차면 끝난다
async function free(t, st, demo, tell) {
  const k = ink(), [x0, x1, y0, y1] = PANE, NX = 12, NY = 8, hit = new Set(), C = ['#ff8f7a', '#ffd34d', '#7fd277', '#7cc6ee', '#c9a5f0'], r = 46; let n = 0, last = null; k.g.beginPath(); k.g.roundRect(x0, y0, x1 - x0, y1 - y0, 26); k.g.clip();
  const put = ([x, y]) => { k.line(last ? [last, [x, y]] : [[x, y]], C[n % C.length], r * 2); last = [x, y]; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const cx = Math.floor((x + a * r * .7 - x0) / (x1 - x0) * NX), cy = Math.floor((y + b * r * .7 - y0) / (y1 - y0) * NY); if (cx >= 0 && cy >= 0 && cx < NX && cy < NY) hit.add(cx + ',' + cy); } }, Q = [[480, 300], [700, 240], [900, 360], [700, 460]], path = Q.slice(1).flatMap((q, i) => seg(Q[i], q, 14));
  if (demo) { F.turn('jo'); await walk(path, 2.2, t, (i) => put(path[i])); last = null; n++; await J.wait(.4, t); } F.turn('me'); const off = F.idler(t, 6, () => { tell(); walk(path, 2, t).catch(() => {}); });
  await new Promise((ok, no) => {
    let down = false; window.__path = Array.from({ length: 6 }, (_, r) => seg([x0 + 40, y0 + 50 + r * 96], [x1 - 40, y0 + 50 + r * 96], 12)).flatMap((l, r) => (r % 2 ? l.reverse() : l)); const chk = () => hit.size >= NX * NY / 2 && (end(), ok()), dn = (ev) => { ev.preventDefault(); V.tapped(); document.querySelectorAll('.khand').forEach((e) => e.remove()); down = true; last = null; sfx('pop'); put(at(ev)); chk(); }, mv = (ev) => { if (down) { put(at(ev)); chk(); } }, up = () => { if (down) n++; down = false; last = null; };
    k.c.addEventListener('pointerdown', dn); addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); const watch = setInterval(() => { if (t !== J.seq) { end(); no(new J.Stop()); } }, 200), end = () => { clearInterval(watch); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
    if (window.__auto) { F.snap(); for (let y = y0 + 40; y < y1; y += 70) for (let x = x0 + 30; x < x1; x += 60) put([x, y]); setTimeout(chk, 120); }
  }).finally(off);
  F.turn('jo', 'bright'); sfx('spark'); for (let i = 0; i < 3; i++) J.sparks(500 + i * 280, 300 + (i % 2) * 160); await J.good(t); leave(k.c); await J.wait(.45, t);
}
export const pane = (name) => { const p = F.mk('div', 'kpane ' + S[name].cls, (PANE[0] + PANE[1]) / 2, (PANE[2] + PANE[3]) / 2, ''); p.style.width = F.pc(PANE[1] - PANE[0]); p.style.height = (PANE[3] - PANE[2]) / 7.2 + '%'; return p; };
export async function draw(t, shape, surfaces, tell, step) {
  await J.place(...kit.DOG.left, t);
  for (const [i, name] of surfaces.entries()) {
    const s = S[name], p = pane(name); await J.wait(.4, t);
    if (shape === 'd1') await free(t, s, !i, tell); else for (const [n, x] of part(shape, i).entries()) await trace(t, PATH[shape][x], s.ink[n % s.ink.length], !i && !n, tell, s.road);
    if (step) step(i + 1); leave(p); await J.wait(.45, t);
  }
}
export const ring = (t, e, tell) => trace(t, { p: arc(e._x, e._y, 185), ring: 1 }, '#ff9a3d', false, tell, ['rgba(255,190,110,.4)', 'rgba(255,150,60,.5)']);
