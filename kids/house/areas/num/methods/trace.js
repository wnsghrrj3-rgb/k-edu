// 숫자 쓰기와 선 긋기(m06). 틀의 따라 그리기(play/methods/m06_trace.js)와 같은 판정이고, 길만 이 영역의 숫자 획(s3/strokes.json)이다
//   path: wide 넓은 길 → narrow 좁은 길 → dots 점선만 → free 시작점과 흐린 숫자만   ground: board · dirt · mirror
// 틀림이 없다. 벗어나면 그 획만 흐려지고 시작점이 깜빡, 두 번 벗어나면 발자국이 한 번 더 걷고 길이 넓어진다. 거꾸로 긋거나 획 차례를 바꾸면 이어지지 않는다
import { F, J, kit, RN, UI, at, mk, leave, sfx, DOG, fly, noteCard } from './ctx.js';
const NS = 'http://www.w3.org/2000/svg', INK = { board: ['#fff', '#ffe27a'], dirt: ['#e2bd92', '#4f2c12'], mirror: ['#5fa9c9', '#2f86b8'] }, DATA = await fetch(new URL('../s3/strokes.json', import.meta.url)).then((r) => r.json());
export const strokesOf = (r) => (r.line ? DATA.lines[r.line] : DATA.items[r.digit].d);
// 판 하나를 그린다. 돌려주는 것: 획마다 점의 줄, 그은 만큼 칠하기, 시작점
export function sheet(r, x, y, o = {}) {
  const [soft, ink] = INK[r.ground || 'board'], panel = mk('div', `trace ntrace g-${r.ground || 'board'} w-${r.path || 'wide'}`, x, y, ''), svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '-14 -10 128 120'); panel.append(svg); const add = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); svg.append(e); return e; }, D = strokesOf(r); panel._x = x; panel._y = y;
  const road = D.map((d) => add('path', { d, class: 'road', stroke: soft })), S = D.map((d, i) => { const p = add('path', { d, class: 'ink', stroke: ink }), L = p.getTotalLength(); p.style.strokeDasharray = L + ' ' + (L + 9); p.style.strokeDashoffset = L; const pts = [], n = Math.max(3, Math.round(L / 2.5)); for (let k = 0; k <= n; k++) { const q = p.getPointAtLength(L * k / n); pts.push([q.x, q.y]); } return { p, L, pts, i, at: 0 }; });
  const dot = add('circle', { r: 5.6, class: 'gold' }), arrow = add('g', { class: 'arr' }), set = (s, k) => { s.at = k; s.p.style.strokeDashoffset = s.L * (1 - k / (s.pts.length - 1)); }, mark = (s) => { const [a, b] = s.pts[s.at], q = s.pts[Math.min(s.pts.length - 1, s.at + 5)], g = Math.atan2(q[1] - b, q[0] - a) * 57.3; dot.setAttribute('cx', a); dot.setAttribute('cy', b); arrow.innerHTML = `<path d="M9 0 h9 m-5 -4 l5 4 l-5 4" transform="translate(${a} ${b}) rotate(${g})" class="arrp"/>` + (o.nums ? `<text x="${a}" y="${b + 2.8}" class="arrn">${s.i + 1}</text>` : ''); };
  return { panel, svg, road, S, dot, arrow, set, mark, add };
}
// 획 하나를 손가락으로 긋는다. 참 = 끝까지, 거짓 = 벗어났다
export function drag(K, s, wide, o = {}) {
  const { panel, svg, dot, set, mark } = K, end = s.pts.length - 1; let on = false, last = null, done = false, pid = null;      // pid: 쓰는 손가락 하나만 본다(손바닥이 닿아도 벗어난 것이 아니다)
  return new Promise((res, rej) => {
    const inv = (ev) => { const m = svg.getScreenCTM(); return [(ev.clientX - m.e) / m.a, (ev.clientY - m.f) / m.d]; }, live = () => !o.t || o.t === J.seq;
    const fin = (v) => { if (done) return; done = true; clearInterval(id); if (offI) offI(); delete panel.dataset.want; delete panel.dataset.tap; hs.forEach(([e, k, h]) => e.removeEventListener(k, h)); if (v === null) rej(new J.Stop()); else res(v); };
    const step = (x, y, first) => { let b = -1, bd = 1e9; for (let k = Math.max(0, s.at - 3); k <= Math.min(end, s.at + 9); k++) { const q = Math.hypot(s.pts[k][0] - x, s.pts[k][1] - y); if (q < bd - .01) { bd = q; b = k; } } if (bd > wide * (first ? 1.5 : 1)) return first ? 0 : -1; if (b > s.at) { set(s, b); mark(s); } if (s.at >= end - 1) { set(s, end); return 2; } return 1; };
    // 손가락이 빨라 점과 점 사이가 멀어도 그 사이를 잘게 이어 본다
    const go = (q) => { const a = last || q, d = Math.hypot(q[0] - a[0], q[1] - a[1]), n = Math.max(1, Math.ceil(d / 3)); let v = 1; for (let i = 1; i <= n; i++) { v = step(a[0] + (q[0] - a[0]) * i / n, a[1] + (q[1] - a[1]) * i / n); if (v !== 1) break; } last = q; return v; };
    const down = (ev) => { ev.preventDefault(); ev.stopPropagation(); if (on && ev.pointerId !== pid) return; pid = ev.pointerId; F.V.stop(); if (!live()) return fin(null); const q = inv(ev), v = step(...q, true); if (v === 2) return fin(true); on = v === 1; last = q; if (!on) { dot.classList.remove('call'); void svg.getBoundingClientRect(); dot.classList.add('call'); } };
    const mv = (ev) => { if (!on || ev.pointerId !== pid) return; if (!live()) return fin(null); const v = go(inv(ev)); if (v === 2) fin(true); else if (v < 0) { on = false; fin(false); } }, up = (ev) => { if (ev.pointerId === pid) on = false; };
    const hs = [[panel, 'pointerdown', down], [window, 'pointermove', mv], [window, 'pointerup', up], [window, 'pointercancel', up]]; hs.forEach(([e, k, h]) => e.addEventListener(k, h));
    const id = setInterval(() => { if (!live()) fin(null); }, 300), offI = o.idle ? F.idler(o.t, 6, () => { if (on) return; o.idle(); dot.classList.remove('call'); void svg.getBoundingClientRect(); dot.classList.add('call'); }) : null; panel.dataset.tap = panel.dataset.want = '1';
    window.__trace = { stroke: s.i, get left() { const m = svg.getScreenCTM(); return s.pts.slice(s.at).map(([x, y]) => [x * m.a + m.e, y * m.d + m.f]); }, get at() { return s.at / end; } };
    if (o.t && window.__auto) { F.snap(); F.autoWant([panel]); set(s, end); fin(true); }
  });
}
export async function trace(c, r) {
  const { t } = c, way = r.path || 'wide'; await J.place(...DOG.left, t); const K = sheet(r, at('side')[0], 426), { panel, svg, S, dot, arrow, set, mark, road } = K;
  const scr = ([x, y]) => { const m = svg.getScreenCTM(), b = F.stage.getBoundingClientRect(); return [(x * m.a + m.e - b.left) / b.width * 1280, (y * m.d + m.f - b.top) / b.height * 720]; };
  const feet = async (list) => { for (const s of list) { for (let k = 0; k < s.pts.length; k += 5) { const [x, y] = scr(s.pts[k]), q = s.pts[Math.min(s.pts.length - 1, k + 3)], a = Math.atan2(q[1] - s.pts[k][1], q[0] - s.pts[k][0]) * 57.3 + 90, e = mk('div', 'footp', x, y, F.Art.html('paw')); e.style.setProperty('--a', a + 'deg'); setTimeout(() => e.remove(), 1500 / J.speed); await J.wait(.075, t); } await J.wait(.2, t); } };
  dot.style.opacity = arrow.style.opacity = 0; await c.ask(); if (c.mode !== 'alone' || way === 'wide' || way === 'narrow') await feet(S); dot.style.opacity = arrow.style.opacity = 1; let offs = 0, wide = way === 'wide' || c.mode === 'together' ? 14 : 11;
  for (const s of S) {
    set(s, 0); mark(s); if (c.demo) { await J.wait(.25, t); await J.tween(Math.max(1.05, s.L / 60), (p) => { set(s, Math.round(p * (s.pts.length - 1))); mark(s); }, t); sfx('pop'); continue; } F.turn('me');
    for (;;) { const ok = await drag(K, s, wide, { t, idle: () => c.again() }); if (ok) break; offs++; s.p.classList.add('fade'); c.say(UI.traceOff); await J.wait(.45, t); set(s, 0); s.p.classList.remove('fade'); mark(s); dot.classList.remove('call'); void svg.getBoundingClientRect(); dot.classList.add('call'); if (offs % 2 === 0) { wide = Math.min(20, wide + 6); panel.classList.add('widen'); await feet([s]); } }
    F.turn('jo', true); sfx('pop');
  }
  c.misses = offs >= 2 ? 1 : 0;      // 틀림으로 적지 않는다. 졸업선에서만 「도움을 두 번 받았다」로 본다
  dot.remove(); arrow.remove(); road.forEach((x) => x.classList.add('done')); svg.classList.add('nhop'); let n = null; if (r.after) { if (r.digit != null) { fly(RN[r.digit], panel._x, 176); n = noteCard(r.digit); } await c.talk(r.after, .8); } else await J.wait(.6, t); await c.right(); leave(panel, n); delete window.__trace;
}
void kit;
