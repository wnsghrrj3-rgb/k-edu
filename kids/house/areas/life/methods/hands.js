// 손 씻기의 놀이 — 9 차례 놓기 · 12 징검다리 · 6 문질러 씻기 · 15 뽀득뽀득 두드리기 · 18 박자 말 따라 하기 · 8 정리하기
import { F, J, Z, DOG, D, mk, glow, wobble, sfx, chk, leave, lay, at, pop, move, lc, lput, talk, say, act, foam, squeak, bare, spot, soapy, pic, lenOf, tapOr, hush, Place } from './ctx.js';
const STEP = { 'w.wet': '물 묻히기', 'w.soap': '비누칠', 'w.rinse': '헹구기', 'w.dry': '수건으로 닦기' };
// 차례를 건너뛰면 혼나는 대신 우스운 일이 벌어진다: 거품 손에 수건 → 수건이 거품투성이 · 비누 전에 수건 → 수건이 조림이 머리에 털썩 · 비누 → 미끄덩 날아감 · 물 → 조림이가 물벼락
async function gag(e, shown, t) {
  const { dog } = J; if (e._f === 'w.dry' && !shown.includes('w.soap')) { const s = lc('towel', e._x, e._y, { w: 170, tag: 'div', bare: 1, z: 900 }); void s.offsetWidth; sfx('paper'); const [hx, hy] = J.point(.58, .16); move(s, hx, hy); await J.wait(.6, t); dog.s = -.14; sfx('boing'); for (let i = 0; i < 5; i++) { dog.lean = i % 2 ? .08 : -.08; await J.wait(.16, t); } dog.lean = 0; move(s, hx + 120, hy + 330); s.style.opacity = 0; await J.wait(.35, t); s.remove(); }
  else if (e._f === 'w.dry') { e.innerHTML = pic('x.bubbletowel'); for (let i = 0; i < 4; i++) { foam(e._x, e._y, 6, 100); sfx('bubble'); foam(...J.point(.6, .3), 3, 60); await J.wait(.28, t); } }
  else if (e._f === 'w.soap') { const s = lc('soap', e._x, e._y, { w: 120, tag: 'div', bare: 1, z: 900 }); void s.offsetWidth; sfx('boing'); s.classList.add('lslip'); move(s, dog.x + 40, dog.y - 250); await J.wait(.9 / 1, t); dog.s = -.16; sfx('splash'); foam(...J.point(.6, .1), 7, 80); s.remove(); await J.wait(.3, t); }
  else { sfx('water'); for (let i = 0; i < 5; i++) { for (let k = 0; k < 3; k++) J.fx('drop', ...J.point(Math.random(), Math.random() * .5)); dog.lean = i % 2 ? .09 : -.09; await J.wait(.16, t); } dog.lean = 0; }
  await J.want(['laugh'], t); J.setSprite('laugh', .12); await J.tween(.9, () => { dog.hop = Math.abs(Math.sin(J.T * 11)) * 7; }, t); dog.hop = 0; J.setSprite('sit0', .16);
}
export async function order(c, r) {
  const { t } = c, n = r.shown.length + 1; await J.place(...DOG.left, t); const P = lay('play', n, { w: 200, gap: 22 }), up = r.shown.map((k, i) => lput(k, P[i], { tag: 'div' })), h = P[n - 1], hole = mk('div', 'lhole', h.x, h.y); hole.style.width = hole.style.height = F.pc(h.w); const HP = lay('hold', 2, { w: 214, gap: 130 }), C = HP.map((p, i) => lput(r.opts[i], p)), right = C[r.opts.indexOf(r.ans)]; await c.ask();
  for (;;) { const e = await c.pick(C, right), i = C.indexOf(e); sfx('pop'); e.style.zIndex = 880; move(e, h.x, h.y); await J.wait(.5, t); if (e === right) break; await c.wrong(() => gag(e, r.shown, t)); e.innerHTML = pic(e._f); e.style.zIndex = ''; move(e, HP[i].x, HP[i].y); }
  leave(C.filter((e) => e !== right)); glow(right, true); J.sparks(h.x, h.y - 100); await c.after(STEP[r.ans]); await c.good(); leave(up, hole, C);
}
async function hop(x, y, t) { const { dog } = J, x0 = dog.x, y0 = dog.y; await J.want(['jump'], t); dog.flip = 1; J.setSprite('jump', .06, .12); await J.tween(.5, (p) => { dog.x = x0 + (x - x0) * p; dog.y = y0 + (y - y0) * p; dog.hop = 280 * p * (1 - p); }, t); dog.hop = 0; J.setSprite('sit0', .08, -.14); await J.wait(.16, t); }
// 조림이는 왼쪽에 있고, 한 칸 건널 때마다 돌들이 왼쪽으로 흘러온다. 맨 끝이 세면대(물)
export async function stepping(c, r) {
  const { t } = c, L = r.steps.length, X = 480, GAP = 236, Y = [396, 596], HOME = [DOG.left[0], 640]; await J.place(...HOME, t); const top = lay([Z.side[0], Z.side[1], 134, 262], r.shown.length + L, { w: 124, gap: 22 }), up = top.map((p, i) => { const e = r.shown[i] ? lput(r.shown[i], p, { tag: 'div' }) : mk('div', 'lhole', p.x, p.y); if (!r.shown[i]) e.style.width = e.style.height = F.pc(p.w); return e; });
  const next = Array.from({ length: L - 1 }, (_, i) => { const e = mk('div', 'lnext', X + (i + 1) * GAP, 596); e.style.width = F.pc(150); e.style.height = F.pc(104); e._x = X + (i + 1) * GAP; e._y = 596; if (e._x > 1160) e.style.opacity = 0; return e; }), sink = lc('tap', X + L * GAP, 540, { w: 170, tag: 'div', bare: 1 }); if (sink._x > 1160) sink.style.opacity = 0;
  const stones = (i) => r.steps[i].opts.map((k, j) => lc(k, X, Y[j], { w: 186, h: 162, cls: 'lstone' })); let S = stones(0), under = null; await c.ask();
  for (let i = 0; i < L; i++) {
    const q = r.steps[i], right = S[q.opts.indexOf(q.ans)];
    for (;;) { const e = await c.pick(S, right); if (e === right) break; e.classList.add('tip'); sfx('splash'); await c.wrong(() => gag(e, [...r.shown, ...r.steps.slice(0, i).map((s) => s.ans)], t)); e.innerHTML = pic(e._f); e.classList.remove('tip'); e.classList.add('dim'); }
    leave(S.filter((e) => e !== right)); right.style.zIndex = 420; move(right, X, 610); await hop(X, 622, t); sfx('tak'); const u = r.shown.length + i, card = lput(q.ans, top[u], { tag: 'div' }); pop(card); up[u].remove(); up[u] = card; J.sparks(top[u].x, top[u].y - 50); const said = c.after(STEP[q.ans]);
    if (under) under.remove(); under = mk('div', 'lnext lstand', X, 648); under.style.width = F.pc(196); under.style.height = F.pc(62); right.remove(); void under.offsetWidth; under.classList.add('go'); const dx = X - HOME[0], x0 = J.dog.x; move(under, HOME[0], 660); const nx = next.shift(); [...next, sink].forEach((e) => { move(e, e._x - GAP, e._y); e.style.opacity = e._x > 1160 ? 0 : 1; }); if (nx) nx.remove();
    await J.tween(.45, (p) => { J.dog.x = x0 - dx * p; }, t); await said; if (i < L - 1) { S = stones(i + 1); S.forEach(pop); if (!c.demo) say(r.say); }
  }
  move(sink, 700, 520); sink.style.opacity = 1; leave(under); await J.go(520, 652, 'run', t); await J.sitDown(t); sfx('water'); foam(700, 560, 8, 90); await c.good(false, null, true); leave(up, sink, next);
}
// 문지르기: 얼룩 위에서 손가락을 움직이면 거품이 일고 지워진다. 톡톡 눌러도 된다. 틀림이 없다
const AT = [[42, 66], [72, 62], [58, 93], [34, 30], [80, 26]];
export async function trace(c, r) {
  const { t } = c; await J.place(...DOG.left, t); const k = 540 / 120, ox = 796 - 270, oy = 152, H = mk('div', 'lhand', 796, oy + 270, bare()); H.style.width = F.pc(540); const S = AT.slice(0, r.spots).map(([x, y], i) => { const e = mk('button', 'lspot', ox + x * k, oy + y * k, spot(r.hand.slice(5), i)); e.style.width = e.style.height = F.pc(120); e._x = ox + x * k; e._y = oy + y * k; e._p = 0; e.setAttribute('aria-label', '얼룩'); return e; }); await c.ask(); let left = [...S];
  const rub = (e, d, x = e._x, y = e._y) => { if (e._p >= 1) return; e._p += d; e.firstChild.style.opacity = Math.max(0, 1 - e._p * .85); if (Math.random() < .5 || d > .2) foam(x, y, 2, 34); if (!e._s || performance.now() - e._s > 380) { e._s = performance.now(); squeak(); } if (e._p >= 1) { left = left.filter((x2) => x2 !== e); J.sparks(e._x, e._y - 30); sfx('spark'); e.style.visibility = 'hidden'; mark(); } };
  const mark = () => { S.forEach((e) => { delete e.dataset.want; delete e.dataset.tap; glow(e, false); if (!c.demo && left.includes(e)) { e.dataset.tap = '1'; if (c.help) glow(e, true); } }); if (!c.demo) F.expect(left[0]); };
  if (c.demo) { for (const e of [...S]) { await F.showTap(e._x, e._y, t); while (e._p < 1) { rub(e, .3); await J.wait(.16, t); } } }
  else {
    const xy = (ev) => { const b = F.stage.getBoundingClientRect(); return [(ev.clientX - b.left) / b.width * 1280, (ev.clientY - b.top) / b.height * 720]; }; let last = null; const down = (ev) => { last = xy(ev); if (ev.target.closest) { const e = ev.target.closest('.lspot'); if (e) { hush(); rub(e, .34); } } }, mv2 = (ev) => { if (!ev.buttons && ev.pointerType !== 'touch') { last = null; return; } const p = xy(ev); if (last) { const d = Math.hypot(p[0] - last[0], p[1] - last[1]); for (const e of left) if (Math.hypot(p[0] - e._x, p[1] - e._y) < 74) { rub(e, d / 420, ...p); break; } } last = p; }, up = () => { last = null; };
    F.stage.addEventListener('pointerdown', down); F.stage.addEventListener('pointermove', mv2); addEventListener('pointerup', up); mark(); if (c.mode === 'together') F.nudge(S[0]._x, S[0]._y); F.turn('me'); const off = F.idler(t, 6, () => { c.again(); if (left[0]) F.nudge(left[0]._x, left[0]._y); });
    try { while (left.length) { if (window.__auto) { F.snap(); rub(left[0], .5); await J.wait(.2, t); } else await J.frame(t); } } finally { off(); F.stopNudge(); F.stage.removeEventListener('pointerdown', down); F.stage.removeEventListener('pointermove', mv2); removeEventListener('pointerup', up); }
  }
  chk(t); F.turn('jo', 'bright'); H.innerHTML = pic('hand.clean'); H.firstChild.style.cssText = 'display:block;width:100%'; for (let i = 0; i < 3; i++) J.sparks(650 + i * 150, 210 + (i % 2) * 90); await Promise.all([c.good(), c.after(r.after)]); leave(H, S);
}
export async function drum(c, r) {
  const { t } = c; await J.place(...DOG.left, t); const B = lc('soapy', 796, 460, { w: 400, bare: 1, html: soapy() }), bar = mk('div', 'lbub', ...at('play', .5, .16), '<i></i>'.repeat(r.n)); await c.ask();
  for (let i = 0; i < r.n; i++) { await c.pick([B], B, { pause: .1, quiet: i > 0 && c.mode === 'together' }); squeak(); foam(796, 440, 9, 150); bar.children[i].className = 'on'; J.dog.s = -.09; B.classList.remove('hitd'); void B.offsetWidth; B.classList.add('hitd'); await J.wait(.28, t); }
  await c.good(false, null, true); leave(B, bar);
}
export async function chant(c, r) {
  const { t } = c; await J.want(['laugh', 'wave', 'bow'], t); await J.place(...DOG.left, t); const C = lay([Z.side[0], Z.side[1], 250, 620], r.beats.length, { w: 206, gap: 18 }).map((p, i) => lput(r.beats[i], p, { cls: 'chantb' })), n = C.length, len = lenOf(r.say), POSE = { 'a.wave': 'wave', 'a.bow': 'bow' }; await c.enter();
  const beat = (i) => { glow(C[i], true); sfx(i % 2 ? 'tak' : 'drum'); J.dog.s = -.07; J.setSprite(POSE[r.beats[i]] || (i % 2 ? 'sit0' : 'laugh'), .1); };
  const sing = async () => { const said = say(r.say); for (let i = 0; i < n; i++) { beat(i); await J.wait(len / n, t); glow(C[i], false); } await said; chk(t); J.setSprite('sit0', .14); }; await sing();
  if (!c.demo) { for (let i = 0; i < n; i++) { glow(C[i], true); const e = await tapOr(C, C[i], 5, t); hush(); glow(C[i], false); beat(i); if (e) J.sparks(e._x, e._y - 90); await J.wait(.45, t); glow(C[i], false); } J.setSprite('sit0', .14); await sing(); }
  await c.good(false, null, true); leave(C);
}
export async function sort(c, r) {
  const { t } = c; await J.place(...DOG.left, t); const face = !r.boxes[0].startsWith('who.'), B = lay('hold', 2, { w: 246, gap: 150 }).map((p, i) => lput(r.boxes[i], p, { bare: 1, ...(face ? { html: `<span class="bx">${F.Art.html('prop.box')}<i>${pic(r.boxes[i])}</i></span>` } : {}) })), P = lay('play', r.things.length, { w: 184, gap: 34 }); let I = r.things.map((k, i) => lput(k, P[i], { bare: 1 })); const all = [...I]; await c.ask(); const box = (e) => B[r.boxes.indexOf(r.ans[e._f])];
  while (I.length) { const { item, to } = await c.carryTo(I, B, box), ok = to === box(item); item.style.zIndex = 890; move(item, to._x, to._y - 60); await J.wait(.35, t); if (!ok) { const p = P[all.indexOf(item)]; wobble(to); move(item, p.x, p.y); item.style.zIndex = ''; await c.wrong(); continue; } sfx('pop'); item.style.transform = 'translate(-50%,-50%) scale(.3)'; item.style.opacity = 0; wobble(to); J.sparks(to._x, to._y - 110); I = I.filter((e) => e !== item); await J.wait(.4, t); }
  await c.good(false, null, true); leave(B, all);
}
void D; void Place;
