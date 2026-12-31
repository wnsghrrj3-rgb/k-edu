// 모양으로 그리기(a6). 자리가 slots 차례로 하나씩 빛나고, 맞는 조각을 누르면(끌어도 된다) 그 자리로 날아가 크기와 방향이 맞춰진다. slots 가 비었으면 마음대로 놓는다(여덟 개까지)
//   자리의 모양 · 크기 · 방향 · 색은 art/build.json 에 있다
import { F, J, mk, lay, put, plate, glow, leave, hopEl, DOG, art, Tone, COLORS, todo, toPage, tapped, nameOf, hang, framed, AUTO, sfx, soft, wordOf } from './core.js';
import { sheet, listenTo, until, pageOf, stageOf } from './draw.js';
import { BUILD, piece } from '../art/pics2.js'; import { keep } from './gallery.js';
const VW = 600, VH = 400, $ = (e, q) => e.querySelector(q), DONE = '다 만들었다!', NICE = '멋진 그림이야', GHOST = ['#f3ecdd', '#cbbfa8'];
export const build = { async run(c, r) { return r.slots.length ? model(c, r) : freely(c, r); } };
async function model(c, r) {
  const { t } = c, B = BUILD[r.pic], S = B.slots; await J.place(...DOG.left, t);
  const e = sheet(796, 326, VW, VH, `<svg viewBox="0 0 ${VW} ${VH}"><g class="bbg"></g><g class="bs"></g><g class="bov"></g></svg>`), at = stageOf(e, VW, VH), P = lay([352, 1240, 546, 700], r.tray.length, { w: 150, gap: 70 }), C = r.tray.map((k, i) => { const b = put(art(k), P[i]); b._k = k; b.setAttribute('aria-label', nameOf(k)); return b; }); e.classList.add('abuild'); let n = 0;
  // 아직 안 놓인 자리는 흐리게, 지금 놓을 자리는 빛나게. 바탕의 선은 흐리게 깔려 무엇인지 어림하게 한다
  const draw = () => { $(e, '.bbg').innerHTML = `<g opacity="${n >= S.length ? 1 : .28}">${B.bg}</g>`; $(e, '.bs').innerHTML = S.map((s, i) => (i < n ? piece(s.s, s.x, s.y, s.w, s.h, s.r, n >= S.length ? s.f : '#fff8e6') : piece(s.s, s.x, s.y, s.w, s.h, s.r, i === n ? '#fff3c4' : GHOST[0], i === n ? '#ffb400' : GHOST[1], i === n ? 9 : 5, `class="${i === n ? 'bnow' : 'bgh'}" stroke-dasharray="${i === n ? 'none' : '14 10'}"`))).join(''); $(e, '.bov').innerHTML = n >= S.length ? `<g class="ovin">${B.over}</g>` : ''; }; draw();
  const fly = async (b, s, back) => { const f = mk('div', 'apiece', b._x, b._y, `<svg viewBox="-54 -54 108 108" preserveAspectRatio="none">${piece(b._k, 0, 0, 100, 100, 0, '#fff8e6')}</svg>`), [x, y] = at([s.x, s.y]); f.style.width = f.style.height = F.pc(104); await J.wait(.03, t); F.mv(f, x, y); if (!back) { f.style.width = F.pc(s.w); f.style.height = F.pc(s.h); f.style.rotate = s.r + 'deg'; } await J.wait(.42, t); if (back) { sfx('pop'); f.classList.add('bump'); await J.wait(.2, t); F.mv(f, b._x, b._y); await J.wait(.4, t); } f.remove(); };
  await c.ask();
  while (n < S.length) {
    const s = S[n], R = C.find((b) => b._k === s.s), miss0 = c.misses, [x, y] = at([s.x, s.y]), near = mk('div', 'aslot', x, y); near.style.width = F.pc(Math.max(120, s.w)); near.style.height = F.pc(Math.max(120, s.h)); Object.assign(near, { _x: x, _y: y, _s: 1 });
    for (;;) { const b = await pickDrag(c, C, R, near, c.misses > miss0); if (b === R) { Tone.tick(); await fly(b, s, false); break; } await fly(b, s, true); await c.wrong(''); if (c.once) break; c.again(); }
    near.remove(); n++; draw(); Tone.tick(); J.sparks(x, y); await J.wait(.3, t);
  }
  e.classList.add('live-' + (B.live || 'hop1')); if (!c.demo) hang(whole(r.pic)); leave(C); const nm = plate(796, 566, r.pic, { max: 54 }); sfx('spark'); await c.talk(DONE, .5); const w = wordOf(r.pic); if (w) await c.talk(w, .5); await c.right(); leave(e, nm);
}
// 다 만든 그림 한 장(벽에 걸 것 · 서른둘을 찍어 볼 때)
export const whole = (k) => { const B = BUILD[k]; return `<svg viewBox="0 0 ${VW} ${VH}">${B.bg}${B.slots.map((s) => piece(s.s, s.x, s.y, s.w, s.h, s.r, s.f)).join('')}${B.over}</svg>`; };
// 조각 하나 고르기: 누르거나, 끌어서 자리 가까이에 놓거나(끌어 놓은 것도 누른 것과 같다)
async function pickDrag(c, C, R, near, help) {
  const { t } = c; if (c.demo) return c.pick(C, R); if (help) glow(R, true); if (c.mode === 'together') F.nudge(R._x, R._y);
  try { F.expect([R]); const g = await F.grab(C, C, [near], t, (one) => { c.again(); if (one) hopEl(R); }); tapped(); soft(t, wordOf(g.item._k)); return g.item; } finally { F.stopNudge(); glow(R, false); }
}
// 마음대로: 조각을 누르고 종이를 누르면 놓인다. 놓인 것을 누르면 커지고, 한 번 더 누르면 돈다
const PW = 708, PH = 570, TINTS = ['orange', 'skyblue', 'pink', 'yellow', 'green', 'purple', 'red', 'blue'];
async function freely(c, r) {
  const { t } = c; await J.place(...DOG.left, t); const e = sheet(706, 423, PW, PH, `<svg viewBox="0 0 ${PW} ${PH}"><rect width="${PW}" height="${PH}" fill="#fffdf6"/><g class="bs"></g></svg>`), at = stageOf(e, PW, PH), cp = lay([1076, 1240, 138, 708], r.tray.length + 1, { w: 130, per: 1, gy: 14 }), C = r.tray.map((k, i) => { const b = put(art(k), cp[i], { cls: 'crb' }); b._k = k; b.setAttribute('aria-label', nameOf(k)); return b; }), D = put(art('frame'), cp[r.tray.length]); D.setAttribute('aria-label', '다 했어');
  const L = []; let sel = null; const choose = (b) => { sel = b; C.forEach((x) => x.classList.toggle('sel', x === b)); }, html = () => L.map((p) => piece(p.k, p.x, p.y, p.w, p.w, p.r, COLORS[p.f])).join(''), draw = () => { $(e, '.bs').innerHTML = html(); };
  const tap = (q) => { const i = L.findLastIndex((p) => Math.abs(p.x - q[0]) < p.w * .5 && Math.abs(p.y - q[1]) < p.w * .5); if (i >= 0) { const p = L[i]; p.n++; if (p.n % 2) p.w = Math.min(250, p.w * 1.35); else p.r += p.k === 'square' ? 45 : 90; Tone.tick(); return draw(); } if (!sel) { C.forEach(hopEl); return; } if (L.length >= 8) { hopEl(D); return; } L.push({ k: sel._k, x: q[0], y: q[1], w: 120, r: 0, n: 0, f: TINTS[L.length] }); Tone.tick(); J.dog.s = .06; draw(); };
  const plan = [['square', 354, 390], ['triangle', 354, 250], ['circle', 560, 130], ['circle', 150, 420]]; await c.ask();
  if (c.demo) { for (const [k, x, y] of plan) { choose(await c.pick(C, C.find((b) => b._k === k))); await F.showTap(...at([x, y]), t); tap([x, y]); await J.wait(.25, t); } await F.showTap(...at([354, 390]), t); tap([354, 390]); await J.wait(.4, t); await c.pick([D], D); }
  else await until(c, [e, ...C, D], (end) => {
    const H = [...C, D].map((b) => { const h = (ev) => { ev.stopPropagation(); b.classList.add('press'); setTimeout(() => b.classList.remove('press'), 170); if (b === D) return end(); choose(b); Tone.tick(); soft(t, wordOf(b._k)); }; b.addEventListener('pointerdown', h); return [b, h]; });
    let i = 0; todo({ kind: 'freeb', crayon: () => { const b = C.find((x) => x._k === (plan[i] || plan[0])[0]); return i < plan.length && sel !== b ? toPage([b._x, b._y]) : null; }, pts: () => (i < plan.length ? [pageOf(e, PW, PH)(plan[i].slice(1))] : [toPage([D._x, D._y])]) }); if (AUTO()) { for (const [k, x, y] of plan) { choose(C.find((b) => b._k === k)); tap([x, y]); } setTimeout(end, 30); }
    const off = listenTo(e, PW, PH, { down: (q) => { tapped(); F.stopNudge(); const m = L.length; tap(q); if (L.length > m) i++; } }); return () => { off(); H.forEach(([b, h]) => b.removeEventListener('pointerdown', h)); };
  }, (one) => { if (L.length > 2) hopEl(D); else if (one) C.forEach(hopEl); });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${PW}" height="${PH}" viewBox="0 0 ${PW} ${PH}"><rect width="${PW}" height="${PH}" fill="#fffdf6"/>${html()}</svg>`; if (L.length && !c.demo) { hang(svg); const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH; cv.getContext('2d').drawImage(im, 0, 0); keep(cv); }; im.src = 'data:image/svg+xml,' + encodeURIComponent(svg); }
  const fr = mk('div', 'aflyf', e._x, e._y, framed(svg)); fr.style.width = F.pc(PW); leave(C, D); e.remove(); sfx('spark'); await J.wait(.3, t); fr.style.width = F.pc(380); F.mv(fr, 796, 300); await J.wait(.9, t); hopEl(fr); await c.talk(NICE, .7); await c.right(true); leave(fr);
}
const css = document.createElement('style'); css.textContent = `.abuild{cursor:default!important}.bnow{animation:bnow .7s ease-in-out infinite alternate}@keyframes bnow{to{opacity:.55}}.ovin{animation:ovin .5s both}@keyframes ovin{0%{opacity:0}}
.ui.apiece{pointer-events:none;z-index:930;transition:left .38s cubic-bezier(.4,1.3,.6,1),top .38s cubic-bezier(.4,1.3,.6,1),width .38s,height .38s,rotate .38s}.apiece svg{display:block;width:100%;height:100%}.apiece.bump svg{animation:hopa .1s 2 alternate}.ui.aslot{pointer-events:none;background:none}
.abuild.live-hop1 svg{transform-origin:50% 100%;animation:bhop .42s ease-in-out infinite alternate}@keyframes bhop{0%{transform:scale(1.02,.91)}to{transform:translateY(-3%) scale(.95,.95)}}.abuild.live-wig svg,.abuild.live-float svg{animation:bfl .6s ease-in-out infinite alternate}@keyframes bfl{0%{transform:rotate(-3deg)}to{transform:rotate(3deg) translateY(-3%)}}.abuild.live-swim svg{animation:bsw .8s ease-in-out infinite alternate}@keyframes bsw{0%{transform:translateX(-4%) rotate(-3deg)}to{transform:translateX(4%) rotate(3deg)}}.abuild.live-spin svg{animation:bsp .8s ease-in-out infinite alternate}@keyframes bsp{0%{transform:rotate(-7deg)}to{transform:rotate(7deg) scale(1.04)}}.abuild.live-go svg{animation:bgo 1.2s ease-in-out infinite alternate}@keyframes bgo{0%{transform:translateX(-5%)}25%{transform:translate(-2%,-1%)}75%{transform:translate(2%,0)}to{transform:translate(5%,-1%)}}
.puff{animation:puff 1.1s ease-out infinite}@keyframes puff{0%{transform:translateY(0) scale(.6);opacity:1}100%{transform:translateY(-34px) scale(2);opacity:0}}`; document.head.append(css);
