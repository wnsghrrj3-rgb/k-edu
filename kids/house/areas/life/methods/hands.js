// 손과 몸으로 하는 놀이 — 9 차례 놓기 · 12 징검다리(차례 · 번갈아) · 6 문질러 씻기 · 지퍼 · 단추 · 15 두드리기 · 18 박자 말 따라 하기 · 8 정리하기
import { F, J, N, Z, DOG, D, mk, glow, wobble, sfx, chk, leave, lay, at, pop, move, lc, lput, redraw, mood, talk, say, act, foam, squeak, bare, spot, soapy, pic, jacket, shirt, knob, lenOf, tapOr, hush, block, beatOnly, ORDER } from './ctx.js';
const step = (k) => D.step[k] || '', laugh = async (t) => { const { dog } = J; await J.want(['laugh'], t); J.setSprite('laugh', .12); await J.tween(.9, () => { dog.hop = Math.abs(Math.sin(J.T * 11)) * 7; }, t); dog.hop = 0; J.setSprite('sit0', .16); };
const splash = async (t, n = 5) => { const { dog } = J; sfx('water'); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) J.fx('drop', ...J.point(Math.random(), Math.random() * .5)); dog.lean = i % 2 ? .09 : -.09; await J.wait(.16, t); } dog.lean = 0; };
// 그 물건이 조림이 머리에 털썩 얹혔다가 미끄러져 떨어진다
async function onHead(k, e, t, w = 170) { const { dog } = J, s = lc(k, e._x, e._y, { w, tag: 'div', bare: 1, nw: 1, z: 900 }); void s.offsetWidth; sfx('paper'); const [hx, hy] = J.point(.58, .16); move(s, hx, hy); await J.wait(.6, t); dog.s = -.14; sfx('boing'); for (let i = 0; i < 6; i++) { dog.lean = i % 2 ? .08 : -.08; await J.wait(.16, t); } dog.lean = 0; move(s, hx + 120, hy + 330); s.style.opacity = 0; await J.wait(.35, t); s.remove(); }
// 차례를 건너뛰면 혼나는 대신 우스운 일이 벌어진다. 건너는 차례에서만은 조림이가 막아선다
//   손: 거품 손에 수건 → 수건이 거품투성이 · 비누 전에 수건 → 머리에 털썩 · 비누 → 미끄덩 날아감 · 물 → 물벼락
//   옷: 신발부터 → 신발 위에 양말을 신은 뚱뚱한 발로 뒤뚱 · 나머지 → 조림이가 머리에 써 본다      이: 치약 없이 닦기 → 뽀득 소리만 · 헹구기 먼저 → 볼이 불룩, 푸 · 치약을 또 → 치약이 산더미 · 칫솔 씻기 먼저 → 물벼락
async function gag(e, shown, t) {
  const { dog } = J, k = e._f; if (/^(a\.|r\.|l\.)/.test(k)) return block(e, t);
  if (k === 'w.dry' && !shown.includes('w.soap')) await onHead('towel', e, t);
  else if (k === 'w.dry') { redraw(e, 'x.bubbletowel'); for (let i = 0; i < 4; i++) { foam(e._x, e._y, 6, 100); sfx('bubble'); foam(...J.point(.6, .3), 3, 60); await J.wait(.28, t); } }
  else if (k === 'w.soap') { const s = lc('soap', e._x, e._y, { w: 120, tag: 'div', bare: 1, nw: 1, z: 900 }); void s.offsetWidth; sfx('boing'); s.classList.add('lslip'); move(s, dog.x + 40, dog.y - 250); await J.wait(.9, t); dog.s = -.16; sfx('splash'); foam(...J.point(.6, .1), 7, 80); s.remove(); await J.wait(.3, t); }
  else if (k === 'd.shoes') { redraw(e, 'x.sockshoe'); sfx('boing'); for (let i = 0; i < 6; i++) { wobble(e); dog.lean = i % 2 ? .12 : -.12; dog.s = -.06; sfx('thud'); await J.wait(.26, t); } dog.lean = 0; }
  else if (/^d\./.test(k)) await onHead(k, e, t, k === 'd.socks' ? 130 : 180);
  else if (k === 't.brush') { for (let i = 0; i < 4; i++) { squeak(); wobble(e); await J.wait(.3, t); } await J.hmm(t); }
  else if (k === 't.rinse') { sfx('water'); for (let i = 0; i < 4; i++) { dog.s = .1; await J.wait(.2, t); } await splash(t, 3); }
  else if (k === 't.paste') { redraw(e, 'x.bigpaste'); sfx('bubble'); foam(e._x, e._y, 10, 110); await J.wait(.9, t); }
  else await splash(t);
  await laugh(t);
}
const hold = (n, o = {}) => lay('hold', n, n > 2 ? { w: 206, h: 240, gap: 66, ...o } : { w: 206, h: 240, gap: 130, ...o }), box = (e, p) => { e.style.width = F.pc(p.w); e.style.height = F.pc(p.h); return e; };
export async function order(c, r) {
  const { t } = c, n = r.shown.length + 1; await J.place(...DOG.left, t); const P = lay('play', n, { w: 200, h: 240, gap: 22 }), up = r.shown.map((k, i) => lput(k, P[i], { tag: 'div' })), h = P[n - 1], hole = box(mk('div', 'lhole', h.x, h.y), h), HP = hold(r.opts.length), C = HP.map((p, i) => lput(r.opts[i], p)), right = C[r.opts.indexOf(r.ans)]; await c.ask();
  for (;;) { const e = await c.pick(C, right), i = C.indexOf(e); sfx('pop'); e.style.zIndex = 880; move(e, h.x, h.y); await J.wait(.5, t); if (e === right) break; await c.wrong(() => gag(e, r.shown, t)); redraw(e, e._f); e.style.zIndex = ''; move(e, HP[i].x, HP[i].y); if (r.opts.length > 2 && !c.grad) e.classList.add('dim'); }
  leave(C.filter((e) => e !== right)); glow(right, true); J.sparks(h.x, h.y - 100); await c.after(step(r.ans)); await c.good(); leave(up, hole, C);
}
async function hop(x, y, t) { const { dog } = J, x0 = dog.x, y0 = dog.y; await J.want(['jump'], t); dog.flip = 1; J.setSprite('jump', .06, .12); await J.tween(.5, (p) => { dog.x = x0 + (x - x0) * p; dog.y = y0 + (y - y0) * p; dog.hop = 280 * p * (1 - p); }, t); dog.hop = 0; J.setSprite('sit0', .08, -.14); await J.wait(.16, t); }
// 번갈아 하기: 지금까지 공(빵집과 부엌에서는 빵)을 받은 차례가 위에 얼굴 딱지로 줄지어 있다. 다음에 받을 사람을 누르면 공이 그 사람에게 날아간다
async function turns(c, r) {
  const { t } = c, L = r.steps.length, two = [...new Set(r.shown)], P = lay([Z.side[0], Z.side[1], 142, 300], r.shown.length + L, { w: 124, h: 154, gap: 20 }); await J.place(...DOG.left, t);
  const up = P.map((p, i) => (r.shown[i] ? lput(r.shown[i], p, { tag: 'div' }) : box(mk('div', 'lhole', p.x, p.y), p))), B = lay([Z.side[0], Z.side[1], 330, 706], 2, { w: 250, h: 360, gap: 190 }).map((p, i) => lc(two[i], p.x, p.y, { w: 250, h: 360, ar: .73, bare: 1, html: pic('b.kid', two[i].slice(4)) })), who = (k) => B.find((e) => e._f === k), last = who(r.shown[r.shown.length - 1]), ball = lc(/bakery|kitchen/.test(c.place) ? 'bread' : 'ball', last._x, last._y + 40, { w: 92, tag: 'div', bare: 1, nw: 1, z: 890, cls: 'lball', ...(/bakery|kitchen/.test(c.place) ? { html: F.Art.html('card.bread') } : {}) }); await c.ask(); let from = last;
  const fly = async (e) => { sfx('boing'); move(ball, (from._x + e._x) / 2, 300); await J.wait(.28, t); move(ball, e._x, e._y + 40); await J.wait(.32, t); sfx('tak'); };
  for (let i = 0; i < L; i++) { const q = r.steps[i], right = who(q.ans); for (;;) { const e = await c.pick(B, right); if (e === right) break; await c.wrong(async () => { move(ball, e._x, e._y - 150); sfx('boing'); await J.wait(.35, t); move(ball, from._x, from._y + 40); wobble(e); await J.wait(.4, t); }); }      // 방금 받은 사람을 고르면 공이 통 튀어 돌아온다
    await fly(right); from = right; const u = r.shown.length + i, card = lput(q.ans, P[u], { tag: 'div' }); pop(card); up[u].remove(); up[u] = card; J.sparks(P[u].x, P[u].y - 50); await J.wait(.5, t); if (i < L - 1 && !c.demo) c.again(); }
  await c.good(false, null, true); leave(up, B, ball);
}
// 조림이는 왼쪽에 있고, 한 칸 건널 때마다 돌들이 왼쪽으로 흘러온다. 맨 끝이 세면대(물)
const GOAL = { d: 'ok.dressed', t: 'rcup', w: 'tap' };
export async function stepping(c, r) {
  if (r.kind === 'turn') return turns(c, r); const { t } = c, L = r.steps.length, three = r.steps[0].opts.length > 2, X = 480, GAP = 236, Y = [390, 594], HOME = [DOG.left[0], 640]; await J.place(...HOME, t); const top = lay([Z.side[0], Z.side[1], 134, 280], r.shown.length + L, { w: 122, h: 146, gap: 22 }), up = top.map((p, i) => (r.shown[i] ? lput(r.shown[i], p, { tag: 'div' }) : box(mk('div', 'lhole', p.x, p.y), p)));
  const next = Array.from({ length: three ? 0 : L - 1 }, (_, i) => { const e = mk('div', 'lnext', X + (i + 1) * GAP, 596); e.style.width = F.pc(150); e.style.height = F.pc(104); e._x = X + (i + 1) * GAP; e._y = 596; if (e._x > 1160) e.style.opacity = 0; return e; }), cross = ORDER(r.steps[0].ans) === D.cross, goal = cross ? 'r.side' : GOAL[r.steps[0].ans[0]], sink = lc(goal, three ? 1400 : X + L * GAP, 540, { w: cross || goal[0] === 'o' ? 210 : 170, tag: 'div', bare: 1, nw: 1 }); if (sink._x > 1160) sink.style.opacity = 0;
  const XS = [530, 800, 1070], stones = (i) => r.steps[i].opts.map((k, j) => (three ? lc(k, XS[j], 480, { w: 226, h: 214, cls: 'lstone' }) : lc(k, X, Y[j], { w: 196, h: 178, cls: 'lstone' }))); let S = stones(0), under = null; await c.ask();
  for (let i = 0; i < L; i++) {
    const q = r.steps[i], right = S[q.opts.indexOf(q.ans)];
    for (;;) { const e = await c.pick(S, right); if (e === right) break; e.classList.add('tip'); sfx('splash'); await c.wrong(() => gag(e, [...r.shown, ...r.steps.slice(0, i).map((s) => s.ans)], t)); redraw(e, e._f); e.classList.remove('tip'); e.classList.add('dim'); }
    leave(S.filter((e) => e !== right)); right.style.zIndex = 420; move(right, X, 610); await hop(X, 622, t); sfx('tak'); const u = r.shown.length + i, card = lput(q.ans, top[u], { tag: 'div' }); pop(card); up[u].remove(); up[u] = card; J.sparks(top[u].x, top[u].y - 50); const said = c.after(step(q.ans));
    if (under) under.remove(); under = mk('div', 'lnext lstand', X, 648); under.style.width = F.pc(196); under.style.height = F.pc(62); right.remove(); void under.offsetWidth; under.classList.add('go'); const dx = X - HOME[0], x0 = J.dog.x; move(under, HOME[0], 660); const nx = next.shift(); [...next, ...(three ? [] : [sink])].forEach((e) => { move(e, e._x - GAP, e._y); e.style.opacity = e._x > 1160 ? 0 : 1; }); if (nx) nx.remove();
    await J.tween(.45, (p) => { J.dog.x = x0 - dx * p; }, t); await said; if (i < L - 1) { S = stones(i + 1); S.forEach(pop); if (!c.demo) c.again(); }
  }
  move(sink, 720, 500); sink.style.opacity = 1; leave(under); await J.go(500, 652, cross ? 'walk' : 'run', t); await J.sitDown(t); if (goal === 'tap' || goal === 'rcup') { sfx('water'); foam(720, 540, 8, 90); } else { sfx('spark'); J.sparks(720, 400); } await c.good(false, null, true); leave(up, sink, next);
}
// 문지르기: 얼룩 위에서 손가락을 움직이면 거품이 일고 지워진다. 톡톡 눌러도 된다. 틀림이 없다
const AT = { hand: [[42, 66], [72, 62], [58, 93], [34, 30], [80, 26]], 'teeth.front': [[44, 45], [76, 45], [46, 72], [75, 72], [60, 44]], 'teeth.back': [[27, 52], [93, 52], [32, 79], [88, 79], [60, 90]], 'teeth.tongue': [[42, 70], [78, 70], [60, 98]] };
export async function trace(c, r) {
  if (r.path) return (r.path === 'zip' ? zip : button)(c, r); const { t } = c, teeth = r.hand.startsWith('teeth.'); await J.place(...DOG.left, t); const k = 540 / 120, ox = 796 - 270, oy = 152, H = mk('div', 'lhand', 796, oy + 270, teeth ? pic(r.hand) : bare()); H.style.width = F.pc(540); const B = teeth ? mk('div', 'lbrush', 1130, 612, knob('brush')) : null; if (B) H.firstChild.style.cssText = 'display:block;width:100%'; const S = AT[teeth ? r.hand : 'hand'].slice(0, r.spots).map(([x, y], i) => { const e = mk('button', 'lspot', ox + x * k, oy + y * k, spot(teeth ? 'tooth' : r.hand.slice(5), i)); e.style.width = e.style.height = F.pc(120); e._x = ox + x * k; e._y = oy + y * k; e._p = 0; e.setAttribute('aria-label', '얼룩'); return e; }); await c.ask(); let left = [...S];
  const rub = (e, d, x = e._x, y = e._y) => { if (B) move(B, Math.min(1180, x + 62), Math.min(612, y + 48)); if (e._p >= 1) return; e._p += d; e.firstChild.style.opacity = Math.max(0, 1 - e._p * .85); if (Math.random() < .5 || d > .2) foam(x, y, 2, 34); if (!e._s || performance.now() - e._s > 380) { e._s = performance.now(); squeak(); } if (e._p >= 1) { left = left.filter((x2) => x2 !== e); J.sparks(e._x, e._y - 30); sfx('spark'); e.style.visibility = 'hidden'; mark(); } };
  const mark = () => { S.forEach((e) => { delete e.dataset.want; delete e.dataset.tap; glow(e, false); if (!c.demo && left.includes(e)) { e.dataset.tap = '1'; if (c.help) glow(e, true); } }); if (!c.demo) F.expect(left[0]); };
  if (c.demo) { for (const e of [...S]) { await F.showTap(e._x, e._y, t); while (e._p < 1) { rub(e, .3); await J.wait(.16, t); } } }
  else {
    const xy = (ev) => { const b = F.stage.getBoundingClientRect(); return [(ev.clientX - b.left) / b.width * 1280, (ev.clientY - b.top) / b.height * 720]; }; let last = null; const down = (ev) => { last = xy(ev); if (ev.target.closest) { const e = ev.target.closest('.lspot'); if (e) { hush(); rub(e, .34); } } }, mv2 = (ev) => { if (!ev.buttons && ev.pointerType !== 'touch') { last = null; return; } const p = xy(ev); if (last) { const d = Math.hypot(p[0] - last[0], p[1] - last[1]); for (const e of left) if (Math.hypot(p[0] - e._x, p[1] - e._y) < 74) { rub(e, d / 420, ...p); break; } } last = p; }, up = () => { last = null; };
    F.stage.addEventListener('pointerdown', down); F.stage.addEventListener('pointermove', mv2); addEventListener('pointerup', up); mark(); if (c.mode === 'together') F.nudge(S[0]._x, S[0]._y); F.turn('me'); const off = F.idler(t, 6, () => { c.again(); if (left[0]) F.nudge(left[0]._x, left[0]._y); });
    try { while (left.length) { if (window.__auto) { F.snap(); rub(left[0], .5); await J.wait(.2, t); } else await J.frame(t); } } finally { off(); F.stopNudge(); F.stage.removeEventListener('pointerdown', down); F.stage.removeEventListener('pointermove', mv2); removeEventListener('pointerup', up); }
  }
  chk(t); F.turn('jo', 'bright'); if (B) leave(B); else H.innerHTML = pic('hand.clean'); H.firstChild.style.cssText = 'display:block;width:100%'; for (let i = 0; i < 3; i++) J.sparks(650 + i * 150, 210 + (i % 2) * 90); await Promise.all([c.good(), c.after(r.after)]); leave(H, S);
}
// 끌어 올리는 지퍼. 손잡이를 위로 끌거나 톡톡 누르면 올라간다. 아래로 내려가지 않고, 틀림이 없다
async function zip(c, r) {
  const { t } = c; await J.place(...DOG.left, t); const W = 540, X = 796, TOP = 424 - W / 2, py = (p) => TOP + (100 - 66 * p) / 120 * W, H = mk('div', 'lhand', X, 424, jacket(0)); H.style.width = F.pc(W); const K = mk('button', 'lknob', X, py(0), knob('zip')); K.style.width = K.style.height = F.pc(128); K._x = X; K._y = py(0); K.setAttribute('aria-label', '지퍼 손잡이'); let p = 0, snd = 0; await c.ask();
  const to = (v) => { v = Math.min(1, v); if (v <= p) return; p = v; H.innerHTML = jacket(p); move(K, X, py(p)); if (p - snd > .09 || p === 1) { snd = p; sfx('tak'); } };
  if (c.demo) { await F.showTap(K._x, K._y, t); while (p < 1) { to(p + .05); await J.wait(.07, t); } }
  else {
    K.dataset.tap = '1'; F.expect(K); if (c.help) glow(K, true); let on = false; const y = (ev) => { const b = F.stage.getBoundingClientRect(); return (ev.clientY - b.top) / b.height * 720; }, down = (ev) => { if (ev.target.closest && ev.target.closest('.lknob')) { hush(); on = true; to(p + .12); } }, mv2 = (ev) => { if (on) to((100 - (y(ev) - TOP) / W * 120) / 66); }, off = () => { on = false; }; F.stage.addEventListener('pointerdown', down); F.stage.addEventListener('pointermove', mv2); addEventListener('pointerup', off); F.turn('me'); if (c.mode === 'together') F.nudge(K._x, K._y); const idle = F.idler(t, 6, () => { c.again(); F.nudge(K._x, K._y); });
    try { while (p < 1) { if (window.__auto) { F.snap(); to(p + .34); await J.wait(.2, t); } else await J.frame(t); } } finally { idle(); F.stopNudge(); F.stage.removeEventListener('pointerdown', down); F.stage.removeEventListener('pointermove', mv2); removeEventListener('pointerup', off); }
  }
  chk(t); delete K.dataset.tap; delete K.dataset.want; glow(K, false); J.sparks(X, TOP + 120); await Promise.all([c.good(), c.after(r.after)]); leave(H, K);
}
// 단추 끼우기: 단추를 끌어다 구멍에 놓거나, 단추를 누른 뒤 구멍을 누른다. 어느 구멍이든 맞다
async function button(c, r) {
  const { t } = c; await J.place(...DOG.left, t); const W = 560, X = 640, Y0 = 426, H = mk('div', 'lhand', X, Y0, shirt()); H.style.width = F.pc(W); const hole = [39, 67, 95].map((y, i) => { const e = mk('button', 'lknob lbhole', X, Y0 + (y - 60) / 120 * W, knob('hole')); e.style.width = e.style.height = F.pc(118); e._x = X; e._y = Y0 + (y - 60) / 120 * W; e.setAttribute('aria-label', '단춧구멍 ' + (i + 1)); return e; }), B = [0, 1, 2].map((i) => { const e = mk('button', 'lknob', 1080, 250 + i * 160, knob('button', i)); e.style.width = e.style.height = F.pc(118); e._x = 1080; e._y = 250 + i * 160; e.setAttribute('aria-label', '단추'); return e; }); await c.ask(); let free = [...hole], left = [...B];
  while (left.length) { const { item, to } = await c.carryTo(left, free, () => free[0]); item.style.zIndex = 880; move(item, to._x, to._y); await J.wait(.3, t); sfx('pop'); wobble(item); J.sparks(to._x, to._y - 40); to.style.visibility = 'hidden'; free = free.filter((e) => e !== to); left = left.filter((e) => e !== item); }
  await Promise.all([c.good(), c.after(r.after)]); leave(H, hole, B);
}
export async function drum(c, r) {
  const { t } = c; await J.place(...DOG.left, t); const B = lc('soapy', 796, 460, { w: 400, bare: 1, nw: 1, html: r.skin === 'teeth' ? pic('teeth.front') : soapy() }), bar = mk('div', 'lbub', ...at('play', .5, .16), '<i></i>'.repeat(r.n)); await c.ask();
  for (let i = 0; i < r.n; i++) { await c.pick([B], B, { pause: .1, quiet: i > 0 && c.mode === 'together' }); squeak(); foam(796, 440, 9, 150); bar.children[i].className = 'on'; J.dog.s = -.09; B.classList.remove('hitd'); void B.offsetWidth; B.classList.add('hitd'); await J.wait(.28, t); }
  await c.good(false, null, true); leave(B, bar);
}
export async function chant(c, r) {
  const { t } = c; await J.want(['laugh', 'wave', 'bow'], t); await J.place(...DOG.left, t); const C = lay([Z.side[0], Z.side[1], 250, 620], r.beats.length, { w: 206, h: 240, gap: 18 }).map((p, i) => lput(r.beats[i], p, { cls: 'chantb' })), n = C.length, len = lenOf(r.say), POSE = { 'a.wave': 'wave', 'a.bow': 'bow' }; await c.enter();
  const ink = (i) => C.forEach((e, k) => { const w = e.querySelector('.aword'); if (w) w.classList.toggle('llit', k === i); }), beat = (i) => { glow(C[i], true); ink(i); sfx(i % 2 ? 'tak' : 'drum'); J.dog.s = -.07; J.setSprite(POSE[r.beats[i]] || (i % 2 ? 'sit0' : 'laugh'), .1); };
  const sing = async () => { beatOnly.on = true; const said = say(r.say); beatOnly.on = false; for (let i = 0; i < n; i++) { beat(i); await J.wait(len / n, t); glow(C[i], false); } ink(-1); await said; chk(t); J.setSprite('sit0', .14); }; await sing();
  if (!c.demo) { for (let i = 0; i < n; i++) { glow(C[i], true); const e = await tapOr(C, C[i], 5, t); hush(); glow(C[i], false); beat(i); if (e) J.sparks(e._x, e._y - 90); await J.wait(.45, t); glow(C[i], false); } J.setSprite('sit0', .14); await sing(); }
  await c.good(false, null, true); leave(C);
}
export async function sort(c, r) {
  const { t } = c, n = r.boxes.length; await J.place(...DOG.left, t); const face = !!mood(r.boxes[0]), says = r.boxes[0].startsWith('say.'), B = lay('hold', n, { w: n > 2 ? 226 : 246, h: 246, gap: n > 2 ? 60 : 150 }).map((p, i) => lput(r.boxes[i], says ? { ...p, h: 180 } : p, { bare: 1, ...(says ? { cls: 'lsayb' } : {}), ...(face ? { html: `<span class="bx">${F.Art.html('prop.box')}<i>${pic(r.boxes[i])}</i></span>` } : {}) })), P = lay('play', r.things.length, { w: 184, h: 214, gap: r.things.length > 4 ? 16 : 34 }); let I = r.things.map((k, i) => lput(k, P[i], { bare: 1 })); const all = [...I]; await c.ask(); const box = (e) => B[r.boxes.indexOf(r.ans[e._f])];
  while (I.length) { const { item, to } = await c.carryTo(I, B, box), ok = to === box(item); item.style.zIndex = 890; item.classList.add('lfly'); move(item, to._x, to._y - 60); await J.wait(.35, t); if (!ok) { const p = P[all.indexOf(item)]; wobble(to); move(item, p.x, p.y); item.style.zIndex = ''; item.classList.remove('lfly'); await c.wrong(); continue; } sfx('pop'); item.style.transform = 'translate(-50%,-50%) scale(.3)'; item.style.opacity = 0; wobble(to); J.sparks(to._x, to._y - 110); I = I.filter((e) => e !== item); if (says && !c.demo) say([to._f === 'say.sorry' ? '미안해' : '고마워', 'hana']); await J.wait(.4, t); }
  await c.good(false, null, true); leave(B, all);
}

