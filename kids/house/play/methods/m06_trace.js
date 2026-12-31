// 6 따라 그리기 — 조림이 발자국이 획 차례대로 먼저 찍히고, 금색 점에서 시작해 손가락으로 따라 긋는다. 점을 이어 누르기만 해도 된다.
// 판: { g: 글자, ground: 'board'|'dirt'|'mirror', way: 'wide'|'narrow'|'dots', snd: 다 그렸을 때 들리는 말 }
//   글자 방: own(그은 모양 그대로 남기기) · count(획마다 「하나」 「둘」) · lines 'four'(네 줄 공책) | 'box'(네모 칸) · ground 'sand' | 'note'
// 벗어남은 틀림이 아니다(기록하지 않는다): 그 획만 흐려지고 시작점이 깜빡 → 두 번 벗어나면 발자국이 한 번 더 걷고 길이 넓어진다.
import { J, F, mk, guide, leave, sfx, Place, at, DOG, UI } from './kit.js?v=75';
import { strokesOf, isAbc, INK as KEEP } from './strokes.js?v=75';
const GROUND = { room: 'board', yard: 'dirt', bath: 'mirror' }, NS = 'http://www.w3.org/2000/svg';
const INK = { board: ['#fff', '#ffe27a'], dirt: ['#d9b184', '#5b3517'], mirror: ['#5fa9c9', '#2f86b8'], sand: ['#c9a063', '#8a5a24'], note: ['#b9c4d2', '#3f6fc0'] }, CNT = ['하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟'];
const V2 = (t) => Promise.all([F.V.idle(), J.wait(.15, t)]);
export async function run(c, r) {
  const { t } = c, G = r.ground || GROUND[Place.cur] || 'board', D = strokesOf(r.g), way = r.way || 'wide', [soft, ink] = INK[G]; await J.place(...DOG.left, t);
  const panel = mk('div', 'trace g-' + G + ' w-' + way, ...at('side'), ''), svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', r.lines === 'four' ? '-28 -6 156 150' : '-14 -10 128 120'); panel.append(svg); if (r.lines) panel.classList.add('own');
  const add = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); svg.append(e); return e; };
  if (r.lines === 'four') { add('path', { d: 'M-22 8H122M-22 92H122', class: 'gline' }); add('path', { d: 'M-22 50H122M-22 134H122', class: 'gline d' }); } else if (r.lines === 'box') { add('path', { d: 'M-6 -4H106V104H-6z', class: 'gline' }); add('path', { d: 'M50 -4V104M-6 50H106', class: 'gline d' }); }
  const road = D.map((d) => add('path', { d, class: 'road', stroke: soft })), S = D.map((d, i) => { const p = add('path', { d, class: 'ink', stroke: ink }), L = p.getTotalLength(); p.style.strokeDasharray = L + ' ' + (L + 9); p.style.strokeDashoffset = L; const pts = []; const n = Math.max(3, Math.round(L / 2.5)); for (let k = 0; k <= n; k++) { const q = p.getPointAtLength(L * k / n); pts.push([q.x, q.y]); } return { p, L, pts, i, at: 0 }; });
  const dot = add('circle', { r: 5.6, class: 'gold' }), arrow = add('g', { class: 'arr' });
  const set = (s, k) => { s.at = k; s.p.style.strokeDashoffset = s.L * (1 - k / (s.pts.length - 1)); };
  const mark = (s) => { const [x, y] = s.pts[s.at], q = s.pts[Math.min(s.pts.length - 1, s.at + 5)], a = Math.atan2(q[1] - y, q[0] - x) * 57.3; dot.setAttribute('cx', x); dot.setAttribute('cy', y); arrow.innerHTML = `<path d="M9 0 h9 m-5 -4 l5 4 l-5 4" transform="translate(${x} ${y}) rotate(${a})" class="arrp"/><text x="${x}" y="${y + 2.8}" class="arrn">${s.i + 1}</text>`; };
  const scr = ([x, y]) => { const m = svg.getScreenCTM(), b = F.stage.getBoundingClientRect(); return [(x * m.a + m.e - b.left) / b.width * 1280, (y * m.d + m.f - b.top) / b.height * 720]; };
  const feet = async (list) => { for (const s of list) for (let k = 0; k < s.pts.length; k += 5) { const [x, y] = scr(s.pts[k]), q = s.pts[Math.min(s.pts.length - 1, k + 3)], a = Math.atan2(q[1] - s.pts[k][1], q[0] - s.pts[k][0]) * 57.3 + 90; const e = mk('div', 'footp', x, y, F.Art.html('paw')); e.style.setProperty('--a', a + 'deg'); setTimeout(() => e.remove(), 1500 / J.speed); await J.wait(.075, t); } };
  dot.style.opacity = arrow.style.opacity = 0; await c.ask(r.say || UI.traceStart, null); F.snap(); if (c.mode !== 'alone' || way !== 'dots') { if (r.count) { await V2(t); for (const s of S) { c.say(CNT[s.i]); await feet([s]); await V2(t); } } else await feet(S); } dot.style.opacity = arrow.style.opacity = 1;
  let offs = 0, wide = way === 'wide' || c.mode === 'together' ? 14 : 11;
  for (const s of S) {
    set(s, 0); mark(s); if (r.own) s.p.style.opacity = 0;
    if (c.demo) { await J.wait(.25, t); await J.tween(Math.max(1.05, s.L / 60), (p) => { set(s, Math.round(p * (s.pts.length - 1))); mark(s); }, t); sfx('pop'); continue; }
    for (;;) { const ok = await trace(s); if (ok) break; offs++; s.p.classList.add('fade'); guide(UI.traceOff); c.say(UI.traceOff); await J.wait(.45, t); set(s, 0); s.p.classList.remove('fade'); if (s.mine) { s.mine.remove(); s.mine = null; } mark(s); if (offs % 2 === 0) { wide += 6; panel.classList.add('widen'); await feet([s]); } c.back(); }
    sfx('pop'); if (r.count && s.i < CNT.length) c.say(CNT[s.i]);
  }
  if (!c.demo && KEEP.save) KEEP.save(String(r.g), S.map((s) => s.my || s.pts));
  dot.remove(); arrow.remove(); road.forEach((x) => x.classList.add('done')); panel.classList.add('hopg'); if (r.count) await V2(t); if (r.snd) await Promise.all([c.talk(r.snd), J.wait(.8, t)]); await c.right(); leave(panel); delete window.__trace;
  function trace(s) {
    return new Promise((res, rej) => {
      let on = false; const end = s.pts.length - 1; const inv = (ev) => { const m = svg.getScreenCTM(); return [(ev.clientX - m.e) / m.a, (ev.clientY - m.f) / m.d]; };
      const fin = (v) => { clearInterval(id); offI(); F.turn('jo', true); hs.forEach(([e, k, h]) => e.removeEventListener(k, h)); v === null ? rej(new J.Stop()) : res(v); };
      const step = (x, y, first) => { let b = -1, bd = 1e9; for (let k = Math.max(0, s.at - 3); k <= Math.min(end, s.at + 9); k++) { const q = Math.hypot(s.pts[k][0] - x, s.pts[k][1] - y); if (q < bd - .01) { bd = q; b = k; } } if (bd > wide * (first ? 1.5 : 1)) return first ? 0 : -1; if (b > s.at) { set(s, b); mark(s); } if (s.at >= end - 1) { set(s, end); return 2; } return 1; };
      s.my = []; const pen = (x, y) => { const q = s.my.at(-1); if (q && Math.hypot(q[0] - x, q[1] - y) < 2.2) return; s.my.push([x, y]); if (!r.own) return; if (!s.mine) s.mine = add('polyline', { class: 'ink mine', stroke: ink, fill: 'none' }); s.mine.setAttribute('points', s.my.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ') + (s.my.length < 2 ? ' ' + (x + .1) + ',' + y : '')); };
      const down = (ev) => { ev.preventDefault(); ev.stopPropagation(); F.V.stop(); if (t !== J.seq) return fin(null); const at0 = inv(ev), v = step(...at0, true); if (v > 0) pen(...at0); if (v === 2 || (v === 1 && s.L < 8)) return fin(true); on = v === 1; if (!on) dot.classList.add('call'); };
      const mv2 = (ev) => { if (!on) return; if (t !== J.seq) return fin(null); const at1 = inv(ev), v = step(...at1); if (v > 0) pen(...at1); if (v === 2) fin(true); else if (v < 0) { on = false; fin(false); } };
      const up = () => { on = false; }; const hs = [[panel, 'pointerdown', down], [window, 'pointermove', mv2], [window, 'pointerup', up]]; hs.forEach(([e, k, h]) => e.addEventListener(k, h));
      const id = setInterval(() => { if (t !== J.seq) fin(null); }, 300), offI = F.idler(t, 6, () => { if (on) return; c.again(); if (way === 'dots' && r.own) feet([s]).catch(() => {}); dot.classList.remove('call'); void svg.offsetWidth; dot.classList.add('call'); }); F.turn('me'); if (window.__auto) { F.snap(); F.autoWant([panel]); set(s, end); s.pts.forEach((p) => pen(...p)); return fin(true); }
      window.__trace = { stroke: s.i, get left() { const m = svg.getScreenCTM(); return s.pts.slice(s.at).map(([x, y]) => [x * m.a + m.e, y * m.d + m.f]); } };
    });
  }
}
export const lines = (r) => [r.say || UI.traceStart, r.snd, UI.traceOff];
