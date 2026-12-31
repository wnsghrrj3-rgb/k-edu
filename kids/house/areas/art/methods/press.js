// 색 섞기(a4) · 도장 찍기(a5)
import { F, J, mk, lay, put, plate, leave, hopEl, DOG, art, Tone, COLORS, todo, toPage, soft, nameOf, wordOf, finger, hang, AUTO, sfx } from './core.js';
import { sheet, listenTo, until, pageOf, stageOf } from './draw.js';
import { MARK } from '../art/more.js'; import { PRESS, wheels } from '../art/pics2.js';
const $ = (e, q) => e.querySelector(q), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// ── 섞은 색. 이름이 있는 것은 다섯. 나머지는 옅은 색(이름 없이 보여 주기만)
const NEW = { 'red+yellow': 'orange', 'blue+yellow': 'green', 'blue+red': 'purple', 'red+white': 'pink', 'blue+white': 'skyblue' }, SAY = { orange: '빨강과 노랑은 주황', green: '노랑과 파랑은 초록', purple: '빨강과 파랑은 보라', pink: '빨강과 하양은 분홍', skyblue: '파랑과 하양은 하늘색' };
export const mixed = (a, b) => NEW[[a, b].sort().join('+')] || '';
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), lerp = (a, b, k) => '#' + rgb(a).map((x, i) => Math.round(x + (rgb(b)[i] - x) * k).toString(16).padStart(2, '0')).join('');
const CX = 796, CY = 316, DR = 172, TURN = 1050;      // 접시의 가운데와 반지름. 이만큼(두 바퀴쯤) 문지르면 다 섞인다
const arm = (a) => 'M' + Array.from({ length: 19 }, (_, i) => { const k = i / 18, q = a + k * 3.6, r = 8 + k * 118; return `${(200 + r * Math.cos(q)).toFixed(1)} ${(200 + r * Math.sin(q)).toFixed(1)}`; }).join('L');
export const mix = {
  async run(c, r) {
    const { t } = c, keys = r.opts || [r.add], good = r.ans || r.add; await J.place(...DOG.left, t);
    const e = mk('div', 'adish', CX, CY, `<svg viewBox="0 0 400 400"><circle cx="200" cy="200" r="196" fill="#fff" stroke="#b9c4d0" stroke-width="7"/><circle cx="200" cy="200" r="150" fill="#f3f6fa" stroke="#dfe6ee" stroke-width="5"/><g class="paint"></g></svg>`), g = $(e, '.paint'); e.style.width = e.style.height = F.pc(DR * 2 + 20); Object.assign(e, { _x: CX, _y: CY, _w: DR * 2 + 20, _h: DR * 2 + 20 });
    const P = lay([352, 1240, 540, 700], keys.length, { w: 154, gap: 110 }), C = keys.map((k, i) => { const b = put(art('tube.' + k), P[i]); b._k = k; b.setAttribute('aria-label', nameOf(k)); return b; }), R = C.find((b) => b._k === good), at = stageOf(e, 400, 400);
    let k = 0, turn = 0, add = null; const blob = (x, y, q, f) => `<path d="M${x - q} ${y} q${q * .05} ${-q * 1.1} ${q} ${-q} q${q * 1.1} ${q * .1} ${q} ${q * 1.05} q${-q * .2} ${q * .95} ${-q * 1.05} ${q * .9} q${-q} ${-q * .1} ${-q * .95} ${-q * .95}z" fill="${f}"/>`;
    const outOf = () => (mixed(r.base, add) ? COLORS[mixed(r.base, add)] : lerp(COLORS[r.base], COLORS[add], .5));
    const draw = () => { const a = COLORS[r.base], b = add && COLORS[add], o = add && outOf(); g.innerHTML = !add ? blob(190, 200, 92, a) : k <= 0 ? blob(168, 206, 92, a) + blob(262, 176, 62, b) : `<circle cx="200" cy="200" r="${(104 + 30 * Math.min(1, k * 2)).toFixed(0)}" fill="${lerp(a, o, k)}"/><g transform="rotate(${turn.toFixed(0)} 200 200)" opacity="${(1 - k * k).toFixed(2)}">${[0, 2.09, 4.19].map((q) => `<path d="${arm(q)}" fill="none" stroke="${lerp(b, o, k)}" stroke-width="${(38 - 14 * k).toFixed(0)}" stroke-linecap="round"/>`).join('')}</g>`; }; draw();
    const pour = async (b) => { b.classList.add('press'); Tone.pourSnd(); hopEl(b); add = b._k; k = 0; draw(); await J.wait(.45, t); b.classList.remove('press'); }, stir = (d) => { k = Math.min(1, k + d / TURN); turn += d * .55; draw(); Tone.rub(); return k >= 1; };
    const ring = (i) => { const a = i / 24 * 6.283 - 1.57; return [200 + 88 * Math.cos(a), 200 + 88 * Math.sin(a)]; };
    const lead = async (own) => { const f = finger(...at(ring(0))); try { let was = 0; await J.tween(own ? 2.6 : 1.5, (p) => { const i = p * (own ? 54 : 26); f.to(...at(ring(i))); if (own) stir((i - was) * TURN / 52); was = i; }, t); } finally { f.remove(); } };
    // 아이가 문지른다. 둥글게가 아니어도 문지른 만큼 섞인다
    const rub = () => until(c, [e], (end) => { let over = false; const go = (d) => { if (!over && stir(d)) { over = true; end(); } }; todo({ kind: 'mix', drag: true, pts: () => Array.from({ length: 74 }, (_, i) => pageOf(e, 400, 400)(ring(i))) }); if (AUTO()) setTimeout(() => go(TURN), 30);
      return listenTo(e, 400, 400, { down: () => { F.stopNudge(); e._on = 1; }, move: (q, l) => go(Math.min(80, dist(q, l) * .92)), up: () => { e._on = 0; } }); }, (one) => { if (one) lead(false).catch(() => {}); }, () => e._on);
    await c.ask(); let nm = null;
    for (;;) {
      const b = await c.pick(C, R); await pour(b); C.forEach((x) => x.classList.toggle('dim', x !== b)); if (c.demo) await lead(true); else { if (c.mode === 'together' || !c.misses) lead(false).catch(() => {}); await rub(); }
      const out = mixed(r.base, add); sfx('spark'); if (nm) nm.remove(); nm = out ? plate(CX, 512, out, { max: 44 }) : null;
      if (b === R) { await c.talk(SAY[out], .8); break; }
      if (out && wordOf(out)) await c.talk(wordOf(out), .8); else await J.wait(.9, t);
      await c.wrong(); if (nm) nm.remove(); nm = null; if (c.once) break; add = null; k = 0; draw(); C.forEach((x) => x.classList.remove('dim')); c.again();
    }
    await c.right(); leave(C, e, nm);
  } };

// ── 도장 찍기. free 아무 데나 · spots 흐린 자리에 · ask 말한 도장을 골라 · row 띠의 다음 칸
const DONE = '다 찍었다!', PW = 708, PH = 570; let uid = 0;
// 번진 가장자리와 고르지 않은 잉크
const rough = (id) => `<filter id="${id}" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".28" numOctaves="1" seed="3" result="m"/><feColorMatrix in="m" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -3 2.5" result="h"/><feComposite in="d" in2="h" operator="in"/></filter>`;
const put1 = (k, f, [x, y, w, a = 0], id, cls = '') => `<g transform="translate(${x} ${y}) rotate(${a})"><g class="${cls}"><g transform="scale(${w / 120}) translate(-60 -60)"${id ? ` filter="url(#${id})"` : ''}>${MARK(k, f)}</g></g></g>`;
export const press = {
  async run(c, r) {
    const { t } = c, row = r.kind === 'row', S0 = PRESS[r.pic], ink = COLORS[r.ink], id = 'ar' + ++uid, vw = row ? 888 : PW, vh = row ? 250 : PH; await J.place(...DOG.left, t);
    const e = row ? sheet(796, 300, vw, vh, '') : sheet(706, 423, vw, vh, ''); e.innerHTML = `<svg viewBox="0 0 ${vw} ${vh}"><defs>${rough(id)}</defs>${S0.bg}<g class="gh"></g><g class="mk"></g><g class="ov"></g></svg>`; const at = stageOf(e, vw, vh), M = [];
    const cp = row ? lay([352, 1240, 490, 660], r.stamps.length, { w: 160, gap: 120 }) : lay([1076, 1240, 138, 708], 3, { w: 152, per: 1, gy: 38 }), C = r.stamps.map((k, i) => { const b = put(art('stp.' + k), cp[i], { cls: 'crb' }); b._k = k; b.setAttribute('aria-label', nameOf(k)); return b; });
    // 색 스펀지(누르는 것이 아니다)
    const pad = mk('div', 'apad', row ? 1180 : cp[2].x, row ? 575 : r.stamps.length > 1 ? cp[2].y : cp[1].y, `<svg viewBox="0 0 120 80"><rect x="3" y="12" width="114" height="64" rx="12" fill="#5b6b86"/><rect x="12" y="6" width="96" height="58" rx="10" fill="${ink}" stroke="#4a3a2a" stroke-width="4"/><path d="M26 24h1M46 40h1M70 22h1M92 42h1M34 50h1M80 34h1" stroke="rgba(255,255,255,.6)" stroke-width="7" stroke-linecap="round"/></svg>`); pad.style.width = F.pc(120);
    let sel = C.length === 1 ? C[0] : null; const choose = (b) => { sel = b; C.forEach((x) => x.classList.toggle('sel', x === b)); }; if (sel) choose(sel);
    const drawM = () => { $(e, '.mk').innerHTML = M.map((m, i) => put1(m.k, ink, m.p, id, 'mk1' + (i === M.length - 1 ? ' new' : ''))).join(''); }, stamp = (k, p) => { M.push({ k, p }); drawM(); Tone.stampSnd(); J.dog.s = -.1; const [x, y] = at(p); for (let i = 0; i < 3; i++) J.fx('puff', x + (i - 1) * 30, y + 20, null, { '--dx': (i - 1) * 2 + 'cqw' }); };
    const spots = r.kind === 'spots' ? S0.spots.slice(0, r.n) : null, left = () => (spots ? spots.filter((s) => !M.some((m) => m.p === s)) : []), ghosts = () => { if (spots) $(e, '.gh').innerHTML = (S0.under || '') + left().map((s, i) => put1(r.stamps[0], '#cbbfa8', s, '', 'gst' + (i ? '' : ' first'))).join(''); }; ghosts();
    // 화면을 눌러 n 번 찍는다
    const auto = (i) => (spots ? left()[0] || spots[0] : [...PRESS['s.paper'].spots[i % 5].slice(0, 2), 150]), place = (q) => { if (!spots) { stamp(sel._k, [Math.max(74, Math.min(vw - 74, q[0])), Math.max(74, Math.min(vh - 74, q[1])), 146, (M.length * 37) % 24 - 12]); return true; } const L = left().sort((a, b) => dist(a, q) - dist(b, q)); if (!L.length || dist(L[0], q) > 135) { hintAt(); return false; } stamp(sel._k, L[0]); ghosts(); return true; };
    const hintAt = () => { const q = spots ? left()[0] : auto(M.length); if (q) F.nudge(...at(q)); }, n = spots ? spots.length : r.n;
    const pressing = async (locked) => {
      if (c.demo) { for (let i = 0; i < n; i++) { if (!locked && C.length > 1) choose(await c.pick(C, C[i % C.length])); const q = auto(i); await F.showTap(...at(q), t); place(q); await J.wait(.35, t); } return; }
      if (c.mode === 'together') { if (sel) hintAt(); else F.nudge(C[0]._x, C[0]._y); }
      await until(c, locked || C.length === 1 ? [e] : [e, ...C], (end) => {
        const H = locked || C.length === 1 ? [] : C.map((b) => { const h = (ev) => { ev.stopPropagation(); F.stopNudge(); choose(b); Tone.tick(); soft(t, wordOf(b._k)); if (c.mode === 'together') hintAt(); }; b.addEventListener('pointerdown', h); return [b, h]; });
        todo({ kind: 'press', crayon: () => (sel ? null : toPage([C[0]._x, C[0]._y])), pts: () => { const q = M.length >= n ? null : auto(M.length); return q ? [pageOf(e, vw, vh)(q)] : []; } }); if (AUTO()) { if (!sel) choose(C[0]); for (let i = 0; i < n; i++) place(auto(i)); setTimeout(end, 30); }
        const off = listenTo(e, vw, vh, { down: (q) => { if (M.length >= n) return; F.stopNudge(); if (!sel) { C.forEach(hopEl); return; } if (!place(q)) return; if (M.length >= n) setTimeout(end, 420 / J.speed); else if (c.mode === 'together') hintAt(); } }); return () => { off(); H.forEach(([b, h]) => b.removeEventListener('pointerdown', h)); };
      }, (one) => { if (!sel) C.forEach(hopEl); else if (one) hintAt(); }); F.stopNudge();
    };
    await c.ask();
    if (row) {
      const all = r.shown.length + r.steps.length, gap = Math.min(124, 840 / all), X = (i) => 444 + (i - (all - 1) / 2) * gap, W = Math.min(108, gap - 14), slot = (i, on) => `<rect x="${X(i) - W / 2 - 5}" y="${125 - W / 2 - 5}" width="${W + 10}" height="${W + 10}" rx="14" fill="${on ? '#fff3c4' : '#f6efe0'}" stroke="${on ? '#ffc62e' : '#d9cdb6'}" stroke-width="${on ? 8 : 5}" stroke-dasharray="${on ? '' : '10 9'}"/>`;
      r.shown.forEach((k, i) => M.push({ k, p: [X(i), 125, W] })); drawM(); const mark = (j) => { $(e, '.gh').innerHTML = r.steps.map((_, i) => (i < j ? '' : slot(r.shown.length + i, i === j))).join(''); };
      for (const [j, s] of r.steps.entries()) { mark(j); const R = C.find((b) => b._k === s.ans); for (;;) { const b = await c.pick(C.filter((x) => s.opts.includes(x._k)), R); if (b === R) break; await c.wrong(''); if (c.once) break; c.again(); } choose(R); stamp(s.ans, [X(r.shown.length + j), 125, W]); mark(j + 1); await J.wait(.6, t); choose(null); }
    } else if (r.kind === 'ask') {
      const R = C.find((b) => b._k === r.ans); for (;;) { const b = await c.pick(C, R); if (b === R) break; await c.wrong(''); if (c.once) break; c.again(); } choose(R); Tone.tick(); C.forEach((x) => { if (x !== R) x.classList.add('dim'); }); await pressing(true);
    } else await pressing(false);
    // 다 찍으면 그림이 살아난다
    const over = S0.over === 'wheels' ? wheels(n) : S0.over || ''; $(e, '.ov').innerHTML = over; $(e, '.gh').innerHTML = S0.under || ''; e.classList.add('live-' + (S0.live || 'pop1')); if (!c.demo) hang(`<svg viewBox="0 0 ${vw} ${vh}">${S0.bg}${S0.under || ''}${M.map((m) => put1(m.k, ink, m.p, '')).join('')}${over}</svg>`);
    const nm = ['s.paper', 's.band'].includes(r.pic) ? null : plate(706, 676, r.pic); await c.talk(DONE, .9); await c.right(); leave(C, pad, e, nm);
  } };
const css = document.createElement('style'); css.textContent = `.ui.adish{touch-action:none;cursor:pointer;filter:drop-shadow(0 .6cqw 0 rgba(120,90,40,.2))}.adish svg{display:block;width:100%;pointer-events:none}.ui.apad{pointer-events:none}.apad svg{display:block;width:100%}
.mk1{transform-box:fill-box;transform-origin:center}.mk1.new{animation:apress .22s}@keyframes apress{0%{transform:scale(1.5);opacity:.3}60%{transform:scale(.92)}}.gst{opacity:.5}.gst.first{animation:agst .8s ease-in-out infinite alternate}@keyframes agst{to{opacity:.85}}
.live-wig .mk1{animation:lwig .5s ease-in-out infinite alternate}.live-wig .mk>g:nth-child(even) .mk1{animation-delay:.25s}@keyframes lwig{to{transform:translateY(-16px)}}.live-float .mk1{animation:lfl .9s ease-in-out infinite alternate}@keyframes lfl{to{transform:translateY(-22px) rotate(4deg)}}.live-spin .mk1{animation:lsp .6s ease-in-out infinite alternate}@keyframes lsp{to{transform:rotate(14deg) scale(1.08)}}.live-pop1 .mk1,.live-hop1 .mk1{animation:lpop .5s ease-in-out infinite alternate}@keyframes lpop{to{transform:scale(1.1)}}.live-step .mk1{animation:lstep .5s ease-in-out infinite alternate}.live-step .mk>g:nth-child(even) .mk1{animation-delay:.5s}@keyframes lstep{to{opacity:.45;transform:scale(1.12)}}
.live-go .mk,.live-go .ov{animation:lgo .28s ease-in-out infinite alternate}@keyframes lgo{to{transform:translateY(-6px)}}`; document.head.append(css);
