// 손가락으로 하는 방법들: 따라 그리기(6) · 색 칠하기 · 마음대로 그리기 · 콕콕 찍기. 틀림이 없다(말한 색으로 칠하는 판만 색을 고른다)
import { F, J, mk, lay, put, plate, glow, sfx, leave, hopEl, DOG, art, Tone, COLORS, mine, todo, toStage, toPage, tapped, finger, hang, framed, AUTO, nameOf, kit, soft } from './core.js';
import { PAINT, LINE, DOT, paintSvg } from '../art/pics.js';
import '../art/pics2.js';
import { MARK } from '../art/more.js';
import { keep } from './gallery.js';
const ALL_DONE = '다 칠했다!', DREW = '다 그렸다!', NICE = '멋진 그림이야', dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const sheet = (x, y, w, h, html, cls = '') => { const e = mk('div', 'asheet ' + cls, x, y, html); e.style.width = F.pc(w); e.style.height = F.pc(h); Object.assign(e, { _x: x, _y: y, _w: w, _h: h }); return e; };
// 판 위에서 손가락이 하는 일을 듣는다. 좌표는 그림판의 것(vw×vh). 끝나면 떼어 낸다
export function listenTo(e, vw, vh, o) {
  let on = false, last = null; const xy = (ev) => { const [x, y] = toStage(ev); return [(x - e._x + e._w / 2) / e._w * vw, (y - e._y + e._h / 2) / e._h * vh]; };
  const dn = (ev) => { ev.preventDefault(); ev.stopPropagation(); on = true; last = xy(ev); if (o.down) o.down(last); }, mv = (ev) => { if (!on) return; for (const q of ev.getCoalescedEvents && ev.getCoalescedEvents().length ? ev.getCoalescedEvents() : [ev]) { const p = xy(q); if (o.move) o.move(p, last); last = p; } }, up = () => { if (!on) return; on = false; if (o.up) o.up(last); };
  e.addEventListener('pointerdown', dn); addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  return () => { e.removeEventListener('pointerdown', dn); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
}
// 아이가 다 할 때까지: 끝났다는 신호(fin)를 기다리며 여섯 초마다 다시 들려준다. busy() 가 참이면(긋는 중) 시계를 세지 않는다
export function until(c, els, start, onIdle, busy) {
  const { t } = c; return new Promise((res, rej) => {
    const off = mine(els); let stop = null, over = false; const end = (v) => { if (over) return; over = true; clearInterval(id); offI(); if (stop) stop(); off(); todo(null); if (v instanceof Error) rej(v); else res(v); };
    const id = setInterval(() => { if (t !== J.seq) end(new J.Stop()); }, 200), offI = F.idler(t, 6, (one) => { if (busy && busy()) return; c.again(); if (onIdle) onIdle(one); }); stop = start(end);
  });
}
export const pageOf = (e, vw, vh) => ([x, y]) => toPage([e._x - e._w / 2 + x / vw * e._w, e._y - e._h / 2 + y / vh * e._h]);
export const stageOf = (e, vw, vh) => ([x, y]) => [e._x - e._w / 2 + x / vw * e._w, e._y - e._h / 2 + y / vh * e._h];
const $ = (e, q) => e.querySelector(q), poly = (p) => p.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('');
let uid = 0; const line1 = (d, k, w, dash, cap) => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${w}" stroke-linecap="${cap || 'round'}" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;

// ── 6 따라 그리기. 넓은 길을 손가락으로 긋는다. 어느 쪽에서 시작해도, 손을 떼었다 이어도 된다. 지나간 자리가 그림이 된다
const VW = 888, VH = 570, STEP = 12;
export const trace = {
  async run(c, r) {
    const { t } = c, S = LINE[r.pic](r.n, r), mid = r.width === 'mid', NEAR = mid ? 84 : 104, id = 'ak' + ++uid; await J.place(...DOG.left, t);
    const e = sheet(796, 423, VW, VH, `<svg viewBox="0 0 ${VW} ${VH}"><defs>${S.paths.map((p, i) => `<mask id="${id}${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="${VW}" height="${VH}"><path class="mk" d="" fill="none" stroke="#fff" stroke-width="${Math.max(...p.ink.map((k) => k[1])) + 14}" stroke-linecap="round" stroke-linejoin="round"/></mask>`).join('')}</defs>${S.bg}<path class="aroad" d="" stroke-width="${mid ? 116 : 150}"/><path class="aguide" d=""/>${S.paths.map((p, i) => `<g mask="url(#${id}${i})">${p.ink.map(([k, w, d, cap]) => line1(p.d, k, w, d, cap)).join('')}</g>`).join('')}<g class="dn" style="opacity:0;transition:opacity .5s">${S.done || ''}</g><g class="acor"></g><circle class="adot" r="26" cx="-99" cy="-99"/></svg>`);
    const road = $(e, '.aroad'), guide = $(e, '.aguide'), dot = $(e, '.adot'), probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const P = S.paths.map((p, i) => { probe.setAttribute('d', p.d); const len = probe.getTotalLength(), n = Math.max(4, Math.round(len / STEP)); return { ...p, len, pts: Array.from({ length: n + 1 }, (_, k) => { const q = probe.getPointAtLength(len * k / n); return [q.x, q.y]; }), mk: $(e, `#${id}${i} path`), has: new Set() }; });
    const ink = (p) => { let d = '', run = []; p.pts.forEach((q, i) => { if (p.has.has(i)) run.push(q); else { if (run.length) d += poly(run.length > 1 ? run : [run[0], [run[0][0] + .1, run[0][1]]]); run = []; } }); if (run.length) d += poly(run.length > 1 ? run : [run[0], [run[0][0] + .1, run[0][1]]]); p.mk.setAttribute('d', d); };
    const fill = (p) => { p.pts.forEach((_, i) => p.has.add(i)); ink(p); }, at = stageOf(e, VW, VH);
    const focus = (p) => { road.setAttribute('d', p ? p.d : ''); guide.setAttribute('d', p ? p.d : ''); $(e, '.acor').innerHTML = p && p.corners && p.corners.length > 1 ? p.corners.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="24" fill="#ffd42e" stroke="#c98f0a" stroke-width="6"/>`).join('') : ''; const q = p ? p.pts[0] : [-99, -99]; dot.setAttribute('cx', q[0]); dot.setAttribute('cy', q[1]); };
    const walk = async (p, draw) => { const f = finger(...at(p.pts[0])); f.el.classList.add('demo'); try { await J.wait(.25, t); await J.tween(Math.max(1.1, p.len / 420), (k) => { const i = Math.round(k * (p.pts.length - 1)); f.to(...at(p.pts[i])); if (draw) { for (let j = 0; j <= i; j++) p.has.add(j); ink(p); Tone.rub(); } }, t); } finally { f.remove(); } };
    focus(P[0]); await c.ask();
    for (const [i, p] of P.entries()) {
      focus(p); if (c.demo) { await walk(p, true); fill(p); Tone.tick(); await J.wait(.2, t); continue; }
      if (c.mode === 'together' && !i) walk(p, false).catch(() => {});
      await until(c, e, (end) => {
        let j = -1, on = false; const put1 = (q) => { let b = -1, bd = NEAR; p.pts.forEach((z, k) => { const d = dist(z, q) + (j >= 0 && Math.abs(k - j) > 14 && !(p.closed && Math.abs(k - j) > p.pts.length - 15) ? 40 : 0); if (d < bd) { bd = d; b = k; } }); if (b < 0) { j = -1; return; }
          const n = p.pts.length, gap = Math.abs(b - j); if (j >= 0 && gap <= 16) for (let k = Math.min(b, j); k <= Math.max(b, j); k++) p.has.add(k); else if (j >= 0 && p.closed && n - gap <= 16) { for (let k = Math.max(b, j); k < n; k++) p.has.add(k); for (let k = 0; k <= Math.min(b, j); k++) p.has.add(k); } p.has.add(b); j = b; };
        const go = (a, b) => { const n = Math.max(1, Math.ceil(dist(a, b) / 14)); for (let k = 1; k <= n; k++) put1([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); ink(p); Tone.rub(); if (p.has.size >= p.pts.length * .88) { fill(p); Tone.tick(); end(); } };
        todo({ kind: 'trace', drag: true, pts: () => p.pts.filter((_, k) => k % 2 === 0 || k === p.pts.length - 1).map(pageOf(e, VW, VH)) }); if (AUTO()) { fill(p); setTimeout(end, 30); }
        const off = listenTo(e, VW, VH, { down: (q) => { on = true; tapped(); F.stopNudge(); e.querySelectorAll('.demo').forEach((x) => x.remove()); j = -1; go(q, q); }, move: (q, l) => go(l, q), up: () => { on = false; j = -1; } }); p.busy = () => on; return off;
      }, (one) => { if (one) walk(p, false).catch(() => {}); }, () => p.busy && p.busy());
    }
    focus(null); $(e, '.dn').style.opacity = 1; if (!c.demo) hang(`<svg viewBox="0 0 ${VW} ${VH}">${S.bg}${S.paths.map((p) => p.ink.map(([k, w, d, cap]) => line1(p.d, k, w, d, cap)).join('')).join('')}${S.done || ''}</svg>`); const cars = [...e.querySelectorAll('.mover')]; for (const m of cars) { $(e, 'svg').append(m); m.style.transition = 'transform 1.3s ease-in-out'; } if (cars.length) { sfx('pop'); await J.wait(.1, t); cars.forEach((m) => { m.style.transform = 'translate(650px, 0)'; }); await J.wait(1.2, t); }      // 그은 길로 차와 기차가 달려간다
    e.classList.add('hopa'); const nm = plate(796, 676, r.pic); await c.talk(DREW, .6); await c.right(); leave(e, nm);
  } };

// ── 색 칠하기. rub: 문지르면 지나간 자리부터 찬다(일곱 할이면 나머지가 스르르) · tap: 칸을 누르면 찬다 · reveal: 문지르면 숨은 조림이가 드러난다
const BRUSH = 23;      // 그림판 300×200 에서 붓의 반지름
export const paint = {
  async run(c, r) {
    const { t } = c, pic = PAINT[r.pic], tap = r.fill === 'tap', id = 'ap' + ++uid; await J.place(...DOG.left, t);
    const all = pic.r.join(''), cp = lay([352, 1240, 548, 700], r.palette.length, { w: 146, gap: 90 }), fills = pic.r.map(() => null);
    const layer = (cls, extra) => `<g class="${cls}" ${extra}>${pic.hidden ? `<path d="${all}" fill="${COLORS[r.palette[0]]}"/>${pic.hidden()}` : `<path d="${all}" fill="${COLORS[r.palette[0]]}"/>`}</g>`;
    const base = paintSvg(r.pic), over = tap ? '' : base.replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/fill="#fff" stroke/g, 'fill="none" stroke');
    const e = sheet(796, 333, 585, 390, tap ? base : base.replace('</svg>', `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="200"><path class="mk" d="" fill="none" stroke="#fff" stroke-width="${BRUSH * 2}" stroke-linecap="round" stroke-linejoin="round"/></mask></defs>${layer('rb', `mask="url(#${id})"`)}${layer('fl', 'style="opacity:0;transition:opacity .7s"')}${over}</svg>`), 'apaint');
    const C = r.palette.map((k, i) => { const b = put(art(k), cp[i], { cls: 'crb' }); b._k = k; b.setAttribute('aria-label', nameOf(k)); return b; }), cells = [...e.querySelectorAll('.cell')].slice(0, pic.r.length), at = stageOf(e, 300, 200), svg = $(e, 'svg');
    let sel = C.length === 1 ? C[0] : null; const choose = (b) => { sel = b; C.forEach((x) => x.classList.toggle('sel', x === b)); }; if (sel) choose(sel);
    // 칸마다 안에 드는 점들(넓이를 재고, 가까운 칸을 찾는다)
    const grid = pic.r.map((d, i) => { const el = tap ? cells[i] : $(e, '.rb path'), G = [], q = svg.createSVGPoint(); for (let y = 6; y < 200; y += 8) for (let x = 6; x < 300; x += 8) { q.x = x; q.y = y; if (el.isPointInFill(q)) G.push([x, y]); } return G; });
    const mid = (i) => { const G = grid[i], cx = G.reduce((a, p) => a + p[0], 0) / G.length, cy = G.reduce((a, p) => a + p[1], 0) / G.length; return G.reduce((b, p) => (dist(p, [cx, cy]) < dist(b, [cx, cy]) ? p : b)); };
    const full = () => { e.style.setProperty('--x', 1); const f = $(e, '.fl'); if (f) f.style.opacity = 1; fills.fill(r.palette[0]); };
    const pour = (i) => { fills[i] = sel._k; cells[i].style.transition = 'fill .35s'; cells[i].setAttribute('fill', COLORS[sel._k]); Tone.rub(); const [x, y] = at(mid(i)); J.sparks(x, y - 20); };
    // 문지르기
    const marks = [], got = new Set(), G0 = grid[0], rubTo = (a, b) => { if (a === b) marks.push([a, [a[0] + .1, a[1]]]); else marks[marks.length - 1].push(b); $(e, '.mk').setAttribute('d', marks.map(poly).join('')); const n = Math.max(1, Math.ceil(dist(a, b) / 8)); for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n; G0.forEach((p, i) => { if (!got.has(i) && dist(p, [x, y]) <= BRUSH) got.add(i); }); } Tone.rub(); return got.size / G0.length; };
    const zig = () => { const xs = G0.map((p) => p[0]), ys = G0.map((p) => p[1]), x0 = Math.min(...xs) + 6, x1 = Math.max(...xs) - 6, y0 = Math.min(...ys) + 8, y1 = Math.max(...ys) - 6, n = Math.max(2, Math.ceil((y1 - y0) / 30)), Q = []; for (let i = 0; i <= n; i++) { const y = y0 + (y1 - y0) * i / n, a = i % 2 ? x1 : x0, b = i % 2 ? x0 : x1; for (let k = 0; k <= 10; k++) Q.push([a + (b - a) * k / 10, y]); } return Q; };
    const lead = async () => { const Q = zig().slice(0, 11), f = finger(...at(Q[0])); try { await J.tween(1.1, (k) => f.to(...at(Q[Math.round(k * (Q.length - 1))])), t); } finally { f.remove(); } };
    // 「집은 빨강으로 칠하자」: 그 칸을 말한 색으로 칠하면 된 것. 나머지 칸은 아무 색이나. 그 칸에 다른 색을 칠하면 한 번 더 말해 주고, 두 번째에는 크레파스와 칸이 빛난다
    const cellRound = async () => {
      const T = pic.cells.indexOf(r.cell), R = C.find((b) => b._k === r.ans), O = C.find((b) => b !== R) || R, right = () => fills[T] === r.ans, show = () => { glow(R, true); F.nudge(...at(mid(T))); cells[T].classList.add('want'); };
      if (c.demo) { choose(await c.pick(C, R)); await F.showTap(...at(mid(T)), t); pour(T); await J.wait(.5, t); choose(await c.pick(C, O)); for (const [i] of pic.r.entries()) if (i !== T) { await F.showTap(...at(mid(i)), t); pour(i); await J.wait(.3, t); } return; }
      if (c.mode === 'together') show();
      await until(c, [e, ...C], (end) => {
        let shut = false; const hs = C.map((b) => { const h = (ev) => { ev.stopPropagation(); if (shut) return; F.stopNudge(); b.classList.add('press'); setTimeout(() => b.classList.remove('press'), 170); choose(b); Tone.tick(); soft(t, nameOf(b._k)); if (c.misses || c.mode === 'together') { glow(R, b !== R && !right()); if (b === R) F.nudge(...at(mid(T))); } }; b.addEventListener('pointerdown', h); return [b, h]; });
        const near = (q) => { let b = -1, bd = 34; grid.forEach((G, i) => { const m = Math.min(...G.map((p) => dist(p, q))); if (m < bd) { bd = m; b = i; } }); return b; };
        todo({ kind: 'tapfill', crayon: () => { const w = right() ? null : R; return w && sel !== w ? toPage([w._x, w._y]) : null; }, pts: () => (right() ? pic.r.map((_, i) => i).filter((i) => !fills[i]) : [T]).map((i) => pageOf(e, 300, 200)(mid(i))), wrong: () => toPage([O._x, O._y]) }); if (AUTO()) { choose(R); pic.r.forEach((_, i) => pour(i)); setTimeout(end, 30); }
        const off = listenTo(e, 300, 200, { down: async (q) => {
          if (shut) return; tapped(); F.stopNudge(); if (!sel) { C.forEach(hopEl); return; } const i = near(q); if (i < 0 || (i === T && right())) return; pour(i);
          if (i === T && !right()) { shut = true; await J.wait(.4, t).catch(() => {}); await c.wrong('').catch(() => {}); if (t !== J.seq) return; fills[T] = null; cells[T].setAttribute('fill', '#fff'); show(); F.turn('me'); c.again(); shut = false; return; }
          if (i === T) { cells[T].classList.remove('want'); glow(R, false); } if (right() && fills.every(Boolean)) { shut = true; setTimeout(end, 380 / J.speed); } } }); return () => { off(); hs.forEach(([b, h]) => b.removeEventListener('pointerdown', h)); };
      }, (one) => { if (right()) { const i = fills.findIndex((x) => !x); if (i >= 0) F.nudge(...at(mid(i))); } else if (one) show(); });
      F.stopNudge(); glow(R, false); cells[T].classList.remove('want');
    };
    await c.ask();
    if (!tap) {
      if (c.demo) { const Q = zig(), f = finger(...at(Q[0]), kit.Art.html(art(r.palette[0]))); try { rubTo(Q[0], Q[0]); let i = 0; await J.tween(3.4, (k) => { for (const to = Math.round(k * (Q.length - 1)); i < to; i++) rubTo(Q[i], Q[i + 1]); f.to(...at(Q[i])); }, t); } finally { f.remove(); } }
      else { if (c.mode === 'together') lead().catch(() => {});
        await until(c, [e], (end) => { let f = null; const chk = (v) => { if (v >= .7) end(); }; todo({ kind: 'rub', drag: true, pts: () => zig().map(pageOf(e, 300, 200)) }); if (AUTO()) setTimeout(end, 30);
          const off = listenTo(e, 300, 200, { down: (q) => { tapped(); F.stopNudge(); f = finger(...at(q), kit.Art.html(art(r.palette[0]))); e._on = 1; chk(rubTo(q, q)); }, move: (q, l) => { f.to(...at(q)); chk(rubTo(l, q)); }, up: () => { e._on = 0; if (f) f.remove(); f = null; } }); return () => { off(); if (f) f.remove(); }; }, (one) => { if (one) lead().catch(() => {}); }, () => e._on); }
      full(); await J.wait(.75, t);
    } else {
      if (r.cell) { await cellRound(); } else if (r.ans && C.length > 1) {      // 말한 색 고르기
        const R = C.find((b) => b._k === r.ans); for (;;) { const b = await c.pick(C, R); if (b === R) break; c.misses++; F.miss(); F.turn('jo'); await J.hmm(t); c.ok = false; c.again(); } choose(R); Tone.tick();
      } else if (c.demo && C.length > 1) choose(await c.pick(C, C[0]));
      if (r.cell) { /* 위에서 다 했다 */ } else if (c.demo) for (const [i] of pic.r.entries()) { if (i && C.length > 1 && !r.ans) choose(await c.pick(C, C[i % C.length])); await F.showTap(...at(mid(i)), t); pour(i); await J.wait(.35, t); }
      else {
        if (!sel && c.mode === 'together') F.nudge(C[0]._x, C[0]._y);
        await until(c, r.ans || C.length === 1 ? [e] : [e, ...C], (end) => {
          const hs = C.map((b) => { const h = (ev) => { ev.stopPropagation(); if (r.ans) return; F.stopNudge(); b.classList.add('press'); setTimeout(() => b.classList.remove('press'), 170); choose(b); Tone.tick(); soft(t, nameOf(b._k)); }; b.addEventListener('pointerdown', h); return [b, h]; });
          const hitAt = (q) => { let b = -1, bd = 34; grid.forEach((G, i) => { if (fills[i] && C.length === 1) return; const m = Math.min(...G.map((p) => dist(p, q))) + (fills[i] ? 12 : 0); if (m < bd) { bd = m; b = i; } }); return b; };
          todo({ kind: 'tapfill', crayon: () => (sel ? null : toPage([C[0]._x, C[0]._y])), pts: () => pic.r.map((_, i) => i).filter((i) => !fills[i]).map((i) => pageOf(e, 300, 200)(mid(i))) }); if (AUTO()) { choose(sel || C[0]); pic.r.forEach((_, i) => pour(i)); setTimeout(end, 30); }
          const off = listenTo(e, 300, 200, { down: (q) => { tapped(); F.stopNudge(); if (!sel) { C.forEach(hopEl); return; } const i = hitAt(q); if (i < 0) return; pour(i); if (fills.every(Boolean)) setTimeout(end, 380 / J.speed); } }); return () => { off(); hs.forEach(([b, h]) => b.removeEventListener('pointerdown', h)); };
        }, (one) => { if (!one) return; if (!sel) C.forEach(hopEl); else { const i = fills.findIndex((x) => !x); if (i >= 0) F.nudge(...at(mid(i))); } });
      }
    }
    if (!c.demo) hang(paintSvg(r.pic, fills.map((k) => COLORS[k]))); e.classList.add('hopa'); const nm = plate(796, 520, r.pic); await c.talk(ALL_DONE, .7); await c.right(); leave(C, e, nm);
  } };

// ── 마음대로 그리기. 굵고 둥근 선이 남는다. 지우개는 없다. 「다 했어」(액자)를 누르면 액자에 들어가 벽에 걸린다. 빈 채로도 넘어간다
const PW = 708, PH = 570, PEN = 28;
export const free = {
  async run(c, r) {
    const { t } = c, k = 1.5; await J.place(...DOG.left, t); const e = sheet(706, 423, PW, PH, `<canvas width="${PW * k}" height="${PH * k}"></canvas>`), cv = $(e, 'canvas'), g = cv.getContext('2d'); g.scale(k, k); g.lineCap = g.lineJoin = 'round'; g.lineWidth = PEN; g.fillStyle = '#fffdf6'; g.fillRect(0, 0, PW, PH); let drawn = 0;
    const T = r.stamps || [], cp = lay([1076, 1240, 138, 708], 3 + T.length, { w: T.length ? 130 : 152, per: 1, gy: T.length ? 14 : 38 }), S = T.map((k, i) => { const b = put(art('stp.' + k), cp[2 + i], { cls: 'crb' }); b._stamp = k; b._k = k; return b; }), stampAt = (q, k, col) => { const im = new Image(), z = 132; im.onload = () => g.drawImage(im, q[0] - z / 2, q[1] - z / 2, z, z); im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${z * 2}" height="${z * 2}" viewBox="0 0 120 120">${MARK(k, col)}</svg>`); drawn += 80; Tone.stampSnd(); }, C = r.palette.map((x, i) => { const b = put(art(x), cp[i], { cls: 'crb' }); b._k = x; b.setAttribute('aria-label', nameOf(x)); return b; }), D = put(art('frame'), cp[2 + T.length]); D.setAttribute('aria-label', '다 했어');
    let sel = C[0], ink = C[0]; const choose = (b) => { sel = b; if (!b._stamp) ink = b; [...C, ...S].forEach((x) => x.classList.toggle('sel', x === b)); }; choose(C[0]); const at = stageOf(e, PW, PH), line = (a, b) => { g.strokeStyle = COLORS[sel._k]; g.beginPath(); g.moveTo(...a); g.lineTo(b[0] + .01, b[1]); g.stroke(); drawn += dist(a, b) + 1; };
    // 조림이 꼬리로 긋기. ghost 면 아이의 종이에는 남기지 않는다
    const tail = async (Q, sec, ghost) => { const f = finger(...at(Q[0]), kit.Art.html(art('tail'))); let i = 0; try { await J.tween(sec, (p) => { for (const to = Math.round(p * (Q.length - 1)); i < to; i++) if (!ghost) { line(Q[i], Q[i + 1]); Tone.rub(); } f.to(...at(Q[i])); }, t); } finally { f.remove(); } };
    const stroke = Array.from({ length: 30 }, (_, i) => [120 + i * 9, 330 - Math.sin(i / 29 * 3.14) * 90]), ringQ = Array.from({ length: 41 }, (_, i) => [500 + 96 * Math.sin(i / 40 * 6.29), 260 - 96 * Math.cos(i / 40 * 6.29)]);
    await c.ask();
    if (c.demo) { await tail(stroke, 1.4); if (C[1]) choose(await c.pick(C, C[1])); await tail(ringQ, 1.8); if (S[0]) { choose(await c.pick(S, S[0])); for (const q of [[180, 440], [520, 430]]) { await F.showTap(...at(q), t); stampAt(q, sel._stamp, COLORS[ink._k]); await J.wait(.3, t); } } await J.wait(.3, t); await c.pick([D], D); }
    else await until(c, [e, ...C, ...S, D], (end) => {
      const B = [...C, ...S, D].map((b) => { const h = (ev) => { ev.stopPropagation(); b.classList.add('press'); setTimeout(() => b.classList.remove('press'), 170); if (b === D) return end(); choose(b); Tone.tick(); soft(t, nameOf(b._k)); }; b.addEventListener('pointerdown', h); return [b, h]; });
      todo({ kind: 'free', drag: true, pts: () => ringQ.map(([x, y]) => [x - 140, y + 20]).map(pageOf(e, PW, PH)), done: () => toPage([D._x, D._y]) }); if (AUTO()) { sel = C[0]; for (let i = 0; i < ringQ.length - 1; i++) line(ringQ[i], ringQ[i + 1]); setTimeout(end, 30); }
      const off = listenTo(e, PW, PH, { down: (q) => { tapped(); F.stopNudge(); if (sel._stamp) return stampAt(q, sel._stamp, COLORS[ink._k]); e._on = 1; line(q, q); Tone.rub(); }, move: (q, l) => { if (sel._stamp) return; line(l, q); Tone.rub(); }, up: () => { e._on = 0; } }); return () => { off(); B.forEach(([b, h]) => b.removeEventListener('pointerdown', h)); };
    }, (one) => { if (drawn) hopEl(D); else if (one) tail(stroke, 1.4, true).catch(() => {}); }, () => e._on);
    // 액자에 들어가 벽으로 날아간다
    const has = drawn > 40, url = cv.toDataURL('image/webp', .9), html = `<img src="${url}" alt="">`; if (has && !c.demo) { keep(cv); hang(html); }
    const fr = mk('div', 'aflyf', e._x, e._y, framed(html)); fr.style.width = F.pc(PW); leave(C, S, D); e.remove(); sfx('spark'); await J.wait(.3, t); fr.style.width = F.pc(380); F.mv(fr, 796, 300); await J.wait(.9, t); hopEl(fr); await c.talk(NICE, .7); await c.right(true); leave(fr);
  } };

// ── 콕콕 찍기. 아무 데나 n 번. 점은 바탕에 맞는 것으로 바뀐다
export const dot = {
  async run(c, r) {
    const { t } = c, D = DOT[r.pic]; await J.place(...DOG.left, t); const e = sheet(796, 423, VW, VH, `<svg viewBox="0 0 ${VW} ${VH}">${D.bg}</svg>`), M = [], at = stageOf(e, VW, VH);
    const mark = ([x, y]) => { const m = document.createElement('div'); m.className = 'amark'; m.innerHTML = `<svg viewBox="-92 -92 184 184">${D.mark(M.length)}</svg>`; m.style.left = Math.max(60, Math.min(VW - 60, x)) / VW * 100 + '%'; m.style.top = Math.max(60, Math.min(VH - 60, y)) / VH * 100 + '%'; e.append(m); M.push(m); Tone.tick(); J.dog.s = .06; };
    await c.ask();
    if (c.demo) for (let i = 0; i < r.n; i++) { await F.showTap(...at(D.spot[i % D.spot.length]), t); mark(D.spot[i % D.spot.length]); await J.wait(.2, t); }
    else { const hint = () => F.nudge(...at(D.spot[M.length % D.spot.length])); if (c.mode === 'together') hint();
      await until(c, e, (end) => { todo({ kind: 'dot', pts: () => D.spot.slice(0, r.n).slice(M.length).map(pageOf(e, VW, VH)) }); if (AUTO()) { for (let i = 0; i < r.n; i++) mark(D.spot[i % D.spot.length]); setTimeout(end, 30); }
        return listenTo(e, VW, VH, { down: (q) => { if (M.length >= r.n) return; tapped(); F.stopNudge(); mark(q); if (M.length >= r.n) setTimeout(end, 350 / J.speed); else if (c.mode === 'together') hint(); } }); }, (one) => { if (one) hint(); }); }
    if (!c.demo) hang(`<svg viewBox="0 0 ${VW} ${VH}">${D.bg}${M.map((m, i) => `<g transform="translate(${parseFloat(m.style.left) / 100 * VW} ${parseFloat(m.style.top) / 100 * VH})">${D.mark(i)}</g>`).join('')}</svg>`); M.forEach((m, i) => setTimeout(() => m.classList.add('twa'), i * 90)); const nm = plate(796, 676, r.pic); await J.wait(.5, t); await c.right(); leave(e, nm);
  } };
