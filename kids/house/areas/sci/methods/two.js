// 자연과 과학 2단계(새싹)의 놀이 방법. 1단계의 방법(index.js)을 그대로 쓰고, 이 단계에 새로 온 모양(show · to · pair · food · home · cat · try · shop …)만 여기 있다.
// 배우는 것은 맞은 뒤의 한 장면이다(scenes): 먹이를 먹는다 · 집에 들어가 얼굴을 내민다 · 옷을 입고 그 계절로 나간다 · 얼굴의 그곳이 커지며 반짝인다. 장면은 c.well 이 고른다
import { F, J, Place, kit, V, mk, glow, wobble, sfx, lay, move, leave, shuffle, at, Z, DOG, RULE, MORE, pic, pcard, pput, grow, jump, voiceOf, nameOf, soundOf, setSky, tokSound, cutTell, wordOf, tag, putWord } from '../sci.js';
import { METHODS as M1, FIG, ACT, figure, yesno, by, tw, hop, orGo } from './index.js';
import { wear } from '../art/draw2.js';
const SIDE = Z.side, CX = 796, FOOD = {}, HOME = {}, SAY = {}; ((MORE && MORE.foods) || []).forEach((x) => { FOOD[x.animal] = x.food; SAY[x.animal + '/' + x.food] = x.say; }); ((MORE && MORE.homes) || []).forEach((x) => { HOME[x.animal] = x.home; SAY[x.animal + '/' + x.home] = x.say; });
const CLOTH = ['tshirt', 'shorts', 'sandals', 'strawhat', 'swimsuit', 'beanie', 'scarf', 'mittens', 'coat', 'furboots'], SEASON = { 봄: 'spring', 여름: 'summer', 가을: 'fall', 겨울: 'winter' };
export const seasonOf = (s) => SEASON[(/봄|여름|가을|겨울/.exec(s || '') || [])[0]] || '', sky = (s) => setSky(s === 'summer' ? 'sun' : s);
const box = (html, x, y, w, h = w, cls = '') => { const e = mk('div', 'thing sbox ' + cls, x, y, html); e.style.width = F.pc(w); e.style.height = F.pc(h); return e; }, fade = (e) => { e.classList.add('inn'); return e; };

// ── 먹는 장면. 입의 자리는 그림(120 네모) 안의 점
const MOUTH = { dog: [82, 56], cat: [80, 56], rabbit: [80, 68], cow: [80, 62], hen: [101, 44], monkey: [60, 50], squirrel: [54, 54], bear: [80, 56], frog: [60, 73], giraffe: [97, 25] };
const crumbs = (x, y) => { for (let i = 0; i < 5; i++) J.fx('crumb', x + (Math.random() - .5) * 40, y, null, { '--dx': ((Math.random() - .5) * 8) + 'cqw', '--dy': (2 + Math.random() * 4) + 'cqw' }); };
export async function eat(c, a, f, say, o = {}) {
  const { t } = c, x = o.x || CX - 60, y = o.y || 380, w = o.w || 320, fw = w * .5, fx = Math.min(1240 - fw / 2, x + w * .82), fy = y + w * .08, A = box(pic(a), x, y, w), B = box(pic(f), fx, fy, fw), G = [tag(wordOf(a), x, y + w / 2 + 34), tag(wordOf(f), fx, y + w / 2 + 34)]; if (!o.quick) { fade(A); fade(B); } A.style.zIndex = 800; B.style.zIndex = 812;
  const [u, v] = MOUTH[a], mx = x + (u / 120 - .5) * w, my = y + (v / 120 - .5) * w, said = (async () => { await J.wait(.35, t); await c.after(say); })(); said.catch(() => {}); await J.wait(.55, t);
  if (a === 'frog') {      // 혀가 날름하고 끝
    const d = Math.hypot(fx - mx, fy - my), T = mk('div', 'thing tongue', mx, my, '<i></i>'); T.style.width = F.pc(d); T.style.setProperty('--r', Math.atan2(fy - my, fx - mx) + 'rad'); await J.wait(.24, t); sfx('pop'); T.classList.add('back'); B.classList.add('quickm'); move(B, mx, my); B.style.transform = 'translate(-50%,-50%) scale(.2)'; await J.wait(.2, t); B.style.opacity = 0; T.remove(); A.classList.add('munch');
  } else { move(B, mx + fw * .3, my + fw * .16); await J.wait(.4, t); A.classList.add('munch'); for (const k of [.72, .46, 0]) { sfx('tak'); crumbs(mx, my + 10); B.style.transform = `translate(-50%,-50%) scale(${k})`; if (!k) B.style.opacity = 0; await J.wait(.42, t); } }
  await said; F.chk(t); A.classList.remove('munch'); jump(A); J.sparks(mx, my - w * .3); await J.wait(.45, t); leave(A, B, G);
}

// ── 집에 들어가 얼굴을 내민다. DOORS 집 그림의 문(가운데와 반지름) · HEADS 동물 얼굴의 자리와 크기
const DOORS = { kennel: [60, 94, 21], cave: [60, 79, 26], barn: [60, 82, 25], burrow: [60, 86, 20], treehole: [60, 67, 18] }, HEADS = { dog: [80, 47, .56], bear: [80, 46, .52], cow: [80, 46, .66], rabbit: [80, 44, .72], squirrel: [54, 42, .54] };
export async function homeIn(c, a, h, say, o = {}) {
  const { t } = c, x = o.x || CX, y = o.y || 380, w = o.w || 400, H = box(pic(h), x, y, w), aw = w * .5, G = [tag(wordOf(h), x + w * .06, y + w / 2 + (o.w ? 24 : 30)), tag(wordOf(a), x - w * .62, y + w / 2 + (o.w ? 24 : 30))]; H.style.zIndex = 800; if (!o.quick) fade(H); let P = null, said = null;
  if (!o.peek) { const A = box(pic(a), x - w * .62, y + w * .22, aw); A.style.zIndex = 815; if (!o.quick) fade(A); await J.wait(.5, t); said = c.after(say); said.catch(() => {}); A.classList.add('hopin'); sfx('boing'); move(A, x, y + w * (h === 'nest' || h === 'pond' ? -.02 : .24)); A.style.transform = 'translate(-50%,-50%) scale(.5)'; await J.wait(.42, t); A.style.opacity = 0; await J.wait(.3, t); }
  const d = DOORS[h]; if (d) { const [u, v, s] = HEADS[a], r = d[2] / 60 * w, W = r / s; P = box(`<span class="peekp" style="width:${F.pc(W)};left:${F.pc(r / 2 - u / 120 * W)};top:${F.pc(r / 2 - v / 120 * W)}">${pic(a)}</span>`, x + (d[0] / 120 - .5) * w, y + (d[1] / 120 - .5) * w, r, r, 'peekw'); P.style.zIndex = 820; }
  else if (h === 'nest') { P = box(pic(a), x, y - w * .16, w * .46); P.style.zIndex = 795; } else { P = box(pic(a), x - w * .04, y + w * .02, w * .36); P.style.zIndex = 820; if (h === 'pond') { sfx('splash'); P.classList.add('swim'); } }
  P.classList.add('peekin'); sfx('pop'); await (said || c.after(say)); F.chk(t); await J.wait(.55, t); leave(H, P, G);
}

// ── 옷을 입고 그 계절로 나간다 · 계절의 것이 그 계절 그림 앞에 놓인다
export async function season(c, k, s, say) {
  const { t } = c, cl = CLOTH.includes(k), B = fade(box(pic('scene.' + s), CX + 110, 372, 470)), w = 400, A = fade(box(cl ? wear([]) : pic(k), 548, cl ? 420 : 390, cl ? w : 220, cl ? w : 220)), G = [tag(wordOf(k), 548, 660), tag(wordOf('scene.' + s), CX + 110, 640)]; B.style.zIndex = 795; A.style.zIndex = 815; sky(s); await J.wait(.55, t);
  if (cl) { A.innerHTML = wear([k]); sfx('pop'); kit.pop(A); J.sparks(548, 260); await J.wait(.5, t); } const said = c.after(say); said.catch(() => {}); A.classList.add('hopin'); move(A, CX + (cl ? 60 : 90), cl ? 440 : 450); await J.wait(.5, t); jump(A); await said; F.chk(t); await J.wait(.45, t); leave(A, B, G);
}
// 네 계절 그림 자체: 크게 다가온다
const wide = async (c, k, say) => { const { t } = c, B = fade(box(pic(k), CX, 380, 480)), G = tag(wordOf(k), CX, 652); sky(k.slice(6)); await J.wait(.4, t); jump(B); await c.after(say); F.chk(t); await J.wait(.4, t); leave(B, G); };

// ── 얼굴의 그곳(손은 온몸의 두 손)이 커지며 반짝. 그것이 그곳으로 다가간다
export async function sense(c, part, k, say) {
  const { t } = c, hand = part === 'body.hand', w = 480, x = CX + 100, y = 400, E = fade(box(pic(hand ? 'kid' : 'kid.face'), x, y, w)), f = FIG[hand ? 'kid' : 'kid.face'].at[part], u = f[2] != null && part !== 'body.eye' ? f[2] : f[0], px = x + (u - .5) * w, py = y + (f[1] - .5) * w, B = fade(box(pic(k), 478, 380, 210)), G = [tag(wordOf(k), 478, 520), tag(wordOf(part), 478, 620)]; E.style.zIndex = 795; B.style.zIndex = 812; await J.wait(.5, t);
  const said = c.after(say); said.catch(() => {}); E.querySelectorAll(`[data-p="${part}"]`).forEach((e) => e.classList.add('gbig')); if (part !== 'body.eye' && part !== 'body.ear') { B.style.transform = 'translate(-50%,-50%) scale(.72)'; move(B, px - (hand ? 74 : 118), py + (hand ? 20 : 34)); } else jump(B); sfx('spark'); for (let i = 0; i < 3; i++) { J.sparks(px, py - 20); await J.wait(.45, t); } await said; F.chk(t); await J.wait(.45, t); leave(E, B, G);
}

// ── 맛 · 만짐 · 냄새를 먼저 해 본다: 아이가 한 입(방긋 · 호호), 손이 만져 본다(폭신 · 앗 따가), 조림이가 킁킁(꼬리 살랑 · 코 찡긋)
const FEEL = { sweet: ['face.yum', 'ui.yum'], spicy: ['face.hot', 'ui.hot'], soft: ['', 'ui.soft'], prickly: ['', 'ui.prick'], good: ['', 'ui.good'], stinky: ['', 'ui.stinky'] }, feelOf = (s) => (/달아/.test(s) ? 'sweet' : /매워/.test(s) ? 'spicy' : /부드러/.test(s) ? 'soft' : /따가/.test(s) ? 'prickly' : /고약/.test(s) ? 'stinky' : 'good');
export async function tryOut(c, item, kind, where) {
  const { t } = c, x = item._x, y = item._y, [f, line] = FEEL[kind];
  if (where === 'taste') { const E = box(pic('kid.face'), x + (x > 900 ? -190 : 190), y, 220); E.style.zIndex = 880; kit.pop(E); await J.wait(.35, t); item.style.zIndex = 885; item.classList.add('bareit'); move(item, x + (x > 900 ? -190 : 190), y + 56); item.style.transform = 'translate(-50%,-50%) scale(.5)'; await J.wait(.4, t); sfx('tak'); E.innerHTML = pic(f); E.classList.add(kind === 'spicy' ? 'shiver' : 'munch'); await c.tell(line); F.chk(t); await J.wait(.2, t); E.remove(); item.classList.remove('bareit'); item.style.transform = ''; move(item, x, y); await J.wait(.2, t); }
  else if (where === 'touch') { const E = box(pic('body.hand'), x + 90, y + 90, 150); E.style.zIndex = 885; await J.wait(.25, t); move(E, x + 40, y + 34); await J.wait(.35, t); if (kind === 'soft') { E.classList.add('pat'); item.classList.add('squish'); sfx('pop'); } else { sfx('tick'); move(E, x + 130, y + 120); J.sparks(x + 40, y); } await c.tell(line); F.chk(t); item.classList.remove('squish'); await J.wait(.2, t); E.remove(); }
  else { const W = box('<svg viewBox="0 0 120 60" overflow="visible">' + [0, 1, 2].map((i) => `<path class="wf" style="animation-delay:${i * .2}s" d="M${110 - i * 6} ${14 + i * 16} q-14 -9 -28 0 t-28 0 t-28 0" fill="none" stroke="${kind === 'good' ? '#ff9ab8' : '#9aa63c'}" stroke-width="5" stroke-linecap="round"/>`).join('') + '</svg>', x - 150, y + 20, 170, 86); W.style.zIndex = 884; J.setSprite('sit2', .12); for (let i = 0; i < 3; i++) { J.dog.s = -.05; await J.wait(.18, t); J.dog.s = .03; await J.wait(.12, t); } if (kind === 'good') J.setSprite('laugh', .1); else { J.setSprite('sit1', .1); J.dog.lean = -.07; } await c.tell(line); F.chk(t); J.dog.lean = 0; J.setSprite('sit0', .15); W.remove(); }
}

// ── 맞은 뒤: 판의 짝(show · hold · to · a · customer)과 고른 것을 보고 장면을 고른다
function sceneOf(c, r, p, k, say) {
  for (const [a, b] of [[p, k], [k, p]]) if (a && b) { if (FOOD[a] === b) return () => eat(c, a, b, say); if (HOME[a] === b) return () => homeIn(c, a, b, say, { peek: r.m === 'hide' }); }
  const part = [k, p].find((x) => x && x.startsWith('body.')); if (part && p) return () => sense(c, part, part === k ? p : k, say); if (!say) return null;
  if (!p && /(눈|귀|코|입|손)으?로 /.test(say) && r.m !== 'hide') { const s = { 눈: 'eye', 귀: 'ear', 코: 'nose', 입: 'mouth', 손: 'hand' }[/(눈|귀|코|입|손)으?로 /.exec(say)[1]]; return () => sense(c, 'body.' + s, k, say); }
  const se = seasonOf(say), th = [p, k].find((x) => x && !x.startsWith('scene.')); if (se) return th ? () => season(c, th, se, say) : () => wide(c, k, say); return null;
}
export const setup = (c, r) => {
  const well0 = c.well; c.well = async (e, k = e._k, o = {}) => {
    const { t } = c, p = r.show || r.hold || r.to || r.a || r.customer || '', say = o.after === undefined ? r.after : o.after, go = sceneOf(c, r, p, k, say); if (r.try) await tryOut(c, e, feelOf(say), r.try); if (!go) return well0(e, k, o);
    glow(e, true); jump(e); await J.wait(.3, t); if (r.play && soundOf(k)) { await c.tell(soundOf(k)); F.chk(t); } glow(e, false); leave(e, [c.extra].flat(9)); c.extra = []; await go(); await J.wait(.2, t);
  };
};

// 13 고르기: show 가 있으면 그 그림이 위에 크게, 아래 둘 가운데 고른다
export async function listen(c, r) {
  if (!r.show) return M1.listen(c, r); const L = await c.dog(), S = pcard(r.show, ...at('play'), { w: 286, tag: 'div', cls: 'made' }), C = lay('hold', c.opts.length, { w: 236, gap: c.opts.length > 2 ? 50 : 120 }).map((p, i) => pput(c.opts[i], p)), right = by(C, r.ans); c.extra = [S];
  await c.ask(); await c.choose(C, right); leave(C.filter((e) => e !== right)); await c.well(right); await c.good(); leave(S, right, L);
}
// 2 짝 맞추기: 위의 것을 끌어다 맞는 쪽에 붙인다. 아래를 바로 눌러도 된다
export async function pair(c, r) {
  const { t } = c, L = await c.dog(), H = pcard(r.hold, ...at('play'), { w: 270, cls: 'made' }), C = lay('hold', c.opts.length, { w: 240, gap: c.opts.length > 2 ? 46 : 120 }).map((p, i) => pput(c.opts[i], p)), right = by(C, r.ans); await c.ask(); let sel = false;
  for (;;) {
    let to; if (c.demo) { await J.wait(.35, t); await F.showTap(H._x, H._y, t); kit.lift(H, true); await F.showTap(right._x, right._y, t); to = right; } else {
      const lit = c.help; if (lit) glow(right, true); if (c.mode === 'together') F.nudge(right._x, right._y); F.expect(right); let g; try { g = await F.grab([H, ...C], [H], C, t, (one) => { c.again(); if (one) kit.hopEl(right); }); } finally { F.stopNudge(); glow(right, false); } cutTell(); if (!g.to && g.item === H) { sel = !sel; kit.lift(H, sel); sfx('pop'); continue; } to = g.to || g.item;
    }
    kit.lift(H, false); sel = false; if (to === right) break; wobble(to); move(H, ...at('play')); await c.slip(voiceOf(to._k), right);
  }
  right.classList.remove('sb'); leave(C.filter((e) => e !== right)); sfx('pop'); H.style.zIndex = 870; move(H, right._x, right._y - 40); H.style.transform = 'translate(-50%,-50%) scale(.62)'; await J.wait(.45, t); c.extra = [H]; await c.well(right); await c.good(); leave(H, right, L);
}
// 4 물어 오기: 먹이는 기다리는 동물에게 물어다 주고, 집은 나란히 걸어 데려다준다
export async function fetch(c, r) {
  if (!r.to) return M1.fetch(c, r); const { t } = c, home = HOME[r.to] === r.ans, L = await c.dog(), W = home ? pcard(r.to, 420, 590, { w: 200, tag: 'div', cls: 'thing' }) : pcard(r.to, 1100, 530, { w: 260, tag: 'div', cls: 'thing' }), C = lay(home ? [560, 1240, 170, 470] : [400, 940, 340, 640], 2, { w: home ? 280 : 240, gap: home ? 80 : 60 }).map((p, i) => pput(c.opts[i], p, { cls: home ? '' : 'thing' })), right = by(C, r.ans); await J.want(['run0', 'run1', 'run2', 'run3', 'walk0', 'walk1', 'walk2', 'walk3'], t);
  await c.ask(); await c.choose(C, right); leave(C.filter((e) => e !== right), L); let on = true;
  if (home) { const d = W._x - J.dog.x, f = () => { if (!on || !W.isConnected) return; W._x = J.dog.x + d; W.style.left = F.pc(W._x); W.style.translate = `0 ${-Math.abs(Math.sin(performance.now() / 130)) * .8}cqw`; requestAnimationFrame(f); }; W.style.transition = 'none'; f(); try { await J.go(right._x - 250, DOG.left[1], 'walk', t); } finally { on = false; } W.style.translate = ''; await J.sitDown(t); }
  else { await J.go(Math.max(178, right._x - 210), DOG.left[1], 'run', t); J.dog.flip = 1; right.style.transition = 'none'; right.classList.add('bite'); const f = () => { if (!on || !right.isConnected) return; const [x, y] = J.point(1.02, .48); right.style.left = F.pc(x); right.style.top = y / 7.2 + '%'; requestAnimationFrame(f); }; f(); try { await J.go(790, DOG.left[1], 'walk', t); } finally { on = false; } right.classList.remove('bite'); right.style.transition = ''; right._x = 940; right._y = 560; move(right, 940, 560); await J.sitDown(t); }
  await J.wait(.2, t); c.extra = [W]; leave(W); if (home) { glow(right, true); await J.wait(.2, t); } leave(right); await J.go(DOG.left[0], DOG.left[1], 'run', t); J.dog.flip = 1; await J.sitDown(t); await c.well(right); await c.good(true); leave(right, W);
}
// 5 숨바꼭질: 먹이 판은 배고픈 동물이 옆에서 기다린다. 집 판은 집 둘(누르면 그 안에서 얼굴이 나온다)
export async function hide(c, r) {
  if (r.to && HOME[r.to] === r.ans) { const L = await c.dog(), C = lay(SIDE, 2, { w: 340, gap: 70 }).map((p, i) => pput(c.opts[i], p)), right = by(C, r.ans); await c.ask(); await c.choose(C, right); leave(C.filter((e) => e !== right)); await c.well(right); await c.good(); leave(right, L); return; }
  if (r.to) { const W = pcard(r.to, CX, 250, { w: 230, tag: 'div', cls: 'made' }); c.extra = [W]; c.zone = [SIDE[0], SIDE[1], 400, 706]; } await M1.hide(c, r);
}
// 19 그림책 장면. pair: 누른 동물의 장면이 그 자리에서 벌어진다. say: 누른 것의 한 문장
export async function picture(c, r) {
  const { t } = c, L = await c.dog(), n = r.spots.length, C = lay(SIDE, n, n < 4 ? { w: 270, gap: 26 } : { w: 262, per: 2, gap: 90, gy: 34 }).map((p, i) => pput(r.spots[i], p)), pairs = r.tap === 'pair', left = new Set(C), blank = (on) => C.forEach((e) => { e.style.opacity = on ? 0 : ''; });
  c.q = [c.cell.head]; await c.enter(); if (c.i) c.again(); tw(C, true);
  while (left.size) {
    const e = await c.pick(C, [...left], { quiet: left.size < n, pause: .15 }); e.classList.remove('stw'); left.delete(e); jump(e); await J.wait(.25, t); const k = e._k, s = r.tapsay[k];
    if (pairs) { blank(true); L.forEach((x) => { x.style.visibility = 'hidden'; }); const q = r.tapshow[k]; await (FOOD[k] === q ? eat : homeIn)(c, k, q, s); F.chk(t); L.forEach((x) => { x.style.visibility = ''; }); blank(false); } else { glow(e, true); if (c.cell.strand === '계절') sky(seasonOf(s)); await c.after(s); F.chk(t); glow(e, false); } await J.wait(.2, t);
  }
  let sum = c.misses; if (pairs) leave(C);
  for (const a of r.asks) {
    c.misses = 0; c.q = [a.say]; let S = null, O, right;
    if (a.show) { S = pcard(a.show, ...at('play'), { w: 286, tag: 'div', cls: 'made' }); const o = shuffle(a.opts); O = lay('hold', 2, { w: 236, gap: 120 }).map((p, i) => pput(o[i], p)); right = by(O, a.ans); c.inn = 0; } else { O = C.filter((e) => a.opts.includes(e._k)); right = by(C, a.ans); C.forEach((e) => e.classList.toggle('off2', !O.includes(e))); tw(O, true); await J.wait(.3, t); }
    await c.ask(); await c.choose(O, right); tw(O, false); glow(right, true); jump(right); const s = r.tapsay[a.show || a.ans]; if (s && !a.show) { await c.after(s); } else await c.tell(nameOf(a.ans)); F.chk(t); if (S) { leave(O.filter((e) => e !== right)); await J.wait(.2, t); await c.after(s); F.chk(t); } glow(right, false); await J.wait(.2, t); if (S) leave(S, O); sum += c.misses;
  }
  c.misses = sum; C.forEach((e) => e.classList.remove('off2')); await c.good(); leave(C, L);
}

// 20 조림이 가르치기: 준 먹이 · 데려다준 집 · 넣은 상자가 맞는지
export const BOX = { summer: 'scene.summer', winter: 'scene.winter', sweet: 'face.yum', spicy: 'face.hot', soft: 'ic.soft', prickly: 'ic.prickly', good: 'ic.good', stinky: 'ic.stinky' };
export const bins = (B, z, o) => B.map((k, i) => { const p = lay(z, 2, o)[i], e = pput(k, p, { cls: 'bin thing', noword: 1, html: kit.face('prop.box') }), l = mk('div', 'binl sq', p.x, p.y + (p.h > 215 ? 6 : -4), pic(BOX[k.slice(4)] || k)); tag(wordOf(k), p.x, p.y + p.h * .37, { own: e, size: wordOf(k).length > 5 ? 34 : 40 }); e.style.setProperty('--w', F.pc(p.h)); l.style.zIndex = 812; l.style.width = F.pc(p.h * .46); e._l = l; return e; });
export async function teach(c, r) {
  const { t } = c, cat = r.kind === 'cat', L = await c.dog(), all = []; let A = null, G = null, B = [];
  if (cat) { const ks = r.opts ? [...r.opts].sort() : [r.put, r.put === 'box.summer' ? 'box.winter' : 'box.summer'].sort(); B = bins(ks, [SIDE[0], SIDE[1], 236, 456], { w: 250, h: 220, gap: 170 }); const b = by(B, r.put); G = pcard(r.thing, 380, 420, { w: 170, tag: 'div', cls: 'thing' }); G._to = [b._x, b._y - 118]; }
  else { A = pcard(r.a, CX + 150, 294, { w: 280, tag: 'div', cls: 'thing' }); G = pcard(r.gave, 400, 420, { w: 210, tag: 'div', cls: 'thing' }); G._to = [CX - 110, 310]; } all.push(A, G, B, B.map((b) => [b._l, b._tag])); G.style.zIndex = 830;
  c.q = [r.say]; await c.enter(); J.setSprite('laugh', .1); await J.wait(.25, t); sfx('paper'); move(G, ...G._to); if (cat) G.style.transform = 'translate(-50%,-50%) scale(.86)'; await J.wait(.5, t); J.setSprite('sit0', .14);
  const YN = yesno(lay('hold', 2, { w: 210, gap: 130 })), right = YN[r.right ? 0 : 1]; YN.forEach(kit.pop); await c.ask(); const e = await c.choose(YN, right, { sayOf: () => '' }); glow(e, true); sfx('pop'); await J.wait(.5, t); leave(YN); let k = cat ? r.thing : r.gave;
  if (!r.right) {
    k = cat ? r.thing : r.ans; J.setSprite('sit1', .14); await J.wait(.4, t); J.setSprite('sit0', .14); const m = c.misses; c.misses = 0; let O; if (cat) { O = B; move(G, CX, 570); } else { leave(G); const o = shuffle(r.opts); O = lay('hold', 2, { w: 230, gap: 120 }).map((p, i) => pput(o[i], p)); all.push(O); }
    c.inn = 0; await c.ask(['ui.which']); const g = await c.choose(O, by(O, r.ans)); sfx('pop'); if (cat) { move(G, g._x, g._y - 118); await J.wait(.4, t); } else { leave(O.filter((x) => x !== g)); move(g, ...G._to); G = g; await J.wait(.4, t); } c.misses += m;
  }
  if (cat) { glow(G, true); await J.wait(.3, t); } c.extra = all.flat(3).filter((x) => x && x !== G); await c.well(G, k); await c.good(true); leave(all.flat(3), L);
}

// 12 징검다리: 건너편에 배고픈(집을 찾는) 동물이 기다린다. 맞는 돌의 그림이 동물에게 가고, 조림이가 그 돌을 밟는다
export async function stepping(c, r) {
  const { t } = c, L = await c.dog(), n = r.steps.length, X = [500, 740], all = []; let D = L.slice(1), W = null;
  const cols = r.steps.map((s, i) => { const o = shuffle(s.opts), C = [262, 520].map((y, k) => pcard(o[k], X[i], y, { w: 214, h: 200, cls: 'stonep stone' })); C.forEach((e) => { e.style.visibility = i ? 'hidden' : ''; }); all.push(...C); return C; });
  for (const [i, s] of r.steps.entries()) {
    const C = cols[i], right = by(C, s.ans); C.forEach((e) => { e.style.visibility = ''; if (i) kit.pop(e); }); W = pcard(s.show, 1090, 300, { w: 270, tag: 'div', cls: 'made' }); all.push(W); c.q = [r.says[i]]; c.inn = 0; const m = c.misses; c.misses = 0; await c.ask(); await c.choose(C, right); c.misses += m; leave(C.filter((e) => e !== right), D); D = []; jump(right); await J.wait(.25, t);
    const w = right.querySelector('.wpic'); if (w) w.style.visibility = 'hidden'; right.querySelectorAll('.aword').forEach((x) => x.remove()); leave(W); right.style.zIndex = 420; move(right, right._x, 618); await (r.kind === 'food' ? eat(c, s.show, s.ans, SAY[s.show + '/' + s.ans], { x: 960, y: 290, w: 250, quick: 1 }) : homeIn(c, s.show, s.ans, SAY[s.show + '/' + s.ans], { x: 1060, y: 280, w: 280, quick: 1 })); F.chk(t); await hop(right._x, 624, t); tokSound(); leave(right); await J.wait(.2, t);
  }
  await hop(n > 1 ? 1000 : 860, 640, t); await c.good(true); leave(all, L);
}

// 11 가게 놀이: 손님 동물이 오고, 진열대에서 골라 봉투에 담고 종을 누른다
const COUNTER = '<svg viewBox="0 0 900 250" preserveAspectRatio="none"><rect x="6" y="34" width="888" height="216" rx="18" fill="#e9b877" stroke="#b9803c" stroke-width="5"/><rect x="0" y="16" width="900" height="38" rx="16" fill="#f6d5a0" stroke="#b9803c" stroke-width="5"/><path d="M150 60 V246 M300 60 V246 M450 60 V246 M600 60 V246 M750 60 V246" stroke="#d39d58" stroke-width="5"/></svg>', SHELF = '<svg viewBox="0 0 520 40" preserveAspectRatio="none"><rect x="3" y="3" width="514" height="28" rx="12" fill="#c98d4e" stroke="#8f5f2c" stroke-width="5"/></svg>';
export async function shop(c, r) {
  const { t } = c, L = await c.dog(), S = [box(COUNTER, CX, 610, 888, 220), box(SHELF, 590, 372, 500, 34)]; S.forEach((e) => { e.style.zIndex = 770; }); const W = pcard(r.customer, 1330, 320, { w: 290, tag: 'div', cls: 'thing' }), C = [470, 710].map((x, i) => pcard(c.opts[i], x, 252, { w: 216, cls: 'thing' })), right = by(C, r.ans), bag = kit.card('prop.paperbag', 590, 556, { w: 210, tag: 'div', cls: 'thing' }), bell = kit.card('toy.bakery.deskbell', 870, 590, { w: 150, cls: 'thing' }); W.style.zIndex = 765; bag.style.zIndex = 820; bell.dataset.f = 'deskbell';
  await c.enter(); sfx('doorbell'); move(W, 1096, 320); await J.wait(.5, t); jump(W); await c.ask(); await c.choose(C, right); leave(C.filter((e) => e !== right)); right.style.zIndex = 815; move(right, 590, 470); right.style.transform = 'translate(-50%,-50%) scale(.6)'; sfx('paper'); right.querySelectorAll('.aword').forEach((x) => x.remove()); await J.wait(.5, t);
  const m = c.misses; c.misses = 0; await c.ask(['ui.bell']); await c.pick([bell], bell); c.misses = m; cutTell(); sfx('bell'); wobble(bell); await J.wait(.35, t); right.style.opacity = 0; move(bag, 900, 420); await J.wait(.5, t); leave(bag, right, W, bell, S); await J.wait(.3, t); await eat(c, r.customer, r.ans, r.after); await c.good(true); leave(L);
}

// 18 따라 부르기: 마디마다 동물과 먹이가 나란히 빛난다
export async function chant(c, r) {
  if (!r.pairs) return M1.chant(c, r); const { t } = c, L = await c.dog(), C = lay(SIDE, 4, { w: 400, h: 262, per: 2, gap: 34, gy: 26 }).map((p, i) => { const b = r.beats[i], e = pcard(b, p.x, p.y, { w: p.w, h: p.h, word: r.says[i], html: `<span class="two"><i>${pic(b)}</i><i>${pic(r.pairs[b])}</i></span>` }); e._k = 'beat.' + b; return e; });
  await J.want(['laugh', 'wink'], t); c.q = [r.say]; await c.enter(); await c.tell(r.say); F.chk(t); await J.wait(.3, t); for (let i = 0; i < 4; i++) { tokSound(); J.dog.s = -.05; await J.wait(.36, t); }
  for (const [i, e] of C.entries()) { glow(e, true); tokSound(); if (c.demo) await F.showTap(e._x, e._y, t); else { if (c.mode === 'together') F.nudge(e._x, e._y); await orGo(C, e, 3.2, t); F.stopNudge(); } jump(e); J.dog.s = i % 2 ? .1 : -.1; J.setSprite(i % 2 ? 'sit0' : 'laugh', .08); await c.tell(r.says[i]); F.chk(t); glow(e, false); await J.wait(.22, t); }
  await c.good(c.i === c.n - 1); leave(C, L);
}

// 7 시키기: 조림이의 다섯 몸짓. you 면 「너도 해 봐!」 하고 세 박자를 기다린다
const ring = (u, v) => { const [x, y] = J.point(u, v); return mk('div', 'spotr', x, y); }, near = (k, u, v, w = 110) => { const [x, y] = J.point(u, v), e = box(pic(k), x, y, w); e.style.zIndex = 892; kit.pop(e); return e; };
Object.assign(ACT, {
  look: async (t) => { await J.front(t); const e = near('rainbow', 1.5, .2, 170), s = ring(.5, .2); try { for (let i = 0; i < 3; i++) { J.dog.lean = i % 2 ? .04 : -.02; J.sparks(e._x, e._y - 60); await J.wait(.55, t); } } finally { J.dog.lean = 0; e.remove(); s.remove(); } },
  listen: async (t) => { await J.front(t); const e = near('bell', 1.5, .3, 150), s = ring(.86, .36); try { for (let i = 0; i < 3; i++) { sfx('bell'); wobble(e); J.dog.lean = .06; await J.wait(.6, t); J.dog.lean = .02; } } finally { J.dog.lean = 0; e.remove(); s.remove(); } },
  sniff: async (t) => { await J.front(t); const e = near('flower', 1.3, .42, 150); try { for (let i = 0; i < 5; i++) { const [x, y] = J.point(.7, .28); J.fx('sniffl', x, y); J.dog.s = i % 2 ? .04 : -.05; await J.wait(.36, t); } await J.show('laugh', .12, 0, t); await J.wait(.5, t); J.setSprite('sit0', .14); } finally { e.remove(); } },
  taste: async (t) => { await J.front(t); await J.show('laugh', .12, 0, t); const e = near('cake', 1.2, .4, 140); try { await J.wait(.35, t); const [x, y] = J.point(.62, .38); move(e, x + 20, y + 20); await J.wait(.35, t); for (const k of [.7, .4, 0]) { sfx('tak'); crumbs(x, y + 20); e.style.transform = `translate(-50%,-50%) scale(${k})`; J.dog.s = -.05; await J.wait(.36, t); } J.setSprite('sit0', .14); } finally { e.remove(); } },
  touch: async (t) => { await J.front(t); const e = near('teddy', 1.35, .7, 180); try { await J.show('wave', .14, 0, t); for (let i = 0; i < 3; i++) { e.classList.remove('squish'); void e.offsetWidth; e.classList.add('squish'); sfx('pop'); await J.wait(.5, t); } J.setSprite('sit0', .16); } finally { e.remove(); } },
});
export async function command(c, r) {
  const { t } = c, L = await c.dog({ at: DOG.mid }), o = c.sh || (c.sh = shuffle(r.cmds)), C = lay([352, 1240, 138, 346], 2, { w: 208, gap: 170 }).map((p, i) => pput(o[i], p)), right = by(C, r.ans), act = ACT[r.ans.slice(4)]; await J.want(['jump', 'wave', 'laugh', 'side0', 'side3'], t);
  await c.ask(); await c.choose(C, right); leave(C.filter((e) => e !== right)); glow(right, true); sfx('pop'); const said = c.tell(r.say); await act(t); await said; F.chk(t);
  if (r.you) { await c.tell('ui.you'); F.chk(t); for (let i = 0; i < 3; i++) { tokSound(); jump(right); J.dog.s = -.06; await J.wait(.8, t); } } glow(right, false); await c.good(true); leave(right, L);
}

// 8 정리하기: 상자 둘. 해 볼 것(try)이 있으면 넣기 전에 해 본다. 넣을 때마다 그 한 문장. 옷을 다 나누면 두 아이가 입고 나온다
export async function sort(c, r) {
  const { t } = c, L = await c.dog(), B = bins(r.boxes, 'hold', { w: 290, h: 238, gap: 130 }), TP = lay([Z.play[0], Z.play[1], 150, 430], r.things.length, { w: 208, gap: 16 }); let T0 = r.things.map((k, i) => pput(k, TP[i])); T0.forEach((e, i) => { e._h = TP[i]; }); const all = [...T0]; await c.ask();
  while (T0.length) {
    const { item, to } = await c.carryTo(T0, B, (e) => by(B, r.into[e._k])), want = r.into[item._k], good = want === to._k; item.style.zIndex = 860;
    if (r.try) { move(item, item._h.x, item._h.y); await J.wait(.2, t); await tryOut(c, item, want.slice(4), r.try); F.chk(t); }
    if (good) { sfx('pop'); item.style.zIndex = 805; move(item, to._x, to._y - 60); item.style.transform = 'translate(-50%,-50%) scale(.4)'; const s = seasonOf(r.afters[item._k]); if (s) sky(s); await J.wait(.35, t); wobble(to); J.sparks(to._x, to._y - 110); T0 = T0.filter((e) => e !== item); B.forEach((b) => b.classList.remove('sb')); const said = c.after(r.afters[item._k]); await J.wait(.5, t); item.style.opacity = 0; await said; F.chk(t); await J.wait(.2, t); }
    else { if (!r.try) { move(item, to._x, to._y - 100); await J.wait(.25, t); move(item, item._h.x, item._h.y); } await c.slip(nameOf(item._k), by(B, want)); }
  }
  if (CLOTH.includes(r.things[0])) { leave(B.map((b) => [b._l, b._tag]).flat(), B); const K = ['summer', 'winter'].flatMap((s, i) => { const x = [580, 1010][i], b = fade(box(pic('scene.' + s), x, 400, 400)), k = fade(box(wear(r.things.filter((q) => r.into[q] === 'box.' + s)), x + 30, 420, 360)); b.style.zIndex = 795; return [b, k, tag(wordOf('box.' + s), x, 650)]; }); sfx('spark'); await J.wait(1.2, t); await c.good(true); leave(K, all, L); return; }
  await c.good(true); leave(B.flatMap((b) => [b._l, b._tag]), B, all, L);
}

const CSS = `.bareit{background:none!important;box-shadow:none!important}.bareit .aword{opacity:0}.sbox{pointer-events:none}.sbox .art,.sbox>svg,.sbox>img,.sbox>.art>svg{width:100%!important;height:100%;display:block;overflow:visible}.sbox .wpic{display:none}.munch{animation:munch .42s ease-in-out infinite;transform-origin:50% 90%}@keyframes munch{50%{scale:1.03 .96;translate:0 .35cqw}}.quickm{transition:left .18s linear,top .18s linear,transform .18s!important}
.tongue{transform:translateY(-50%) rotate(var(--r))!important;transform-origin:0 50%;height:1.15cqw;z-index:811;pointer-events:none}.tongue i{display:block;width:100%;height:100%;border-radius:9px;background:#ff7d92;box-shadow:inset 0 -.25cqw 0 #e2566f;transform-origin:0 50%;animation:tng .2s ease-out both}.tongue.back i{animation:tng .16s ease-in reverse both}@keyframes tng{from{transform:scaleX(0)}}
.peekw{overflow:hidden;border-radius:50%}.peekp{position:absolute;display:block}.peekp .art,.peekp svg,.peekp img{width:100%!important;display:block}.peekin{animation:peekin .5s cubic-bezier(.3,1.5,.5,1)}.peekw.peekin{animation:none}.peekw.peekin .peekp{animation:peekin .5s cubic-bezier(.3,1.5,.5,1)}@keyframes peekin{from{translate:0 7cqw}}.hopin{transition:left .5s ease-in-out,top .5s cubic-bezier(.3,-.6,.7,1),transform .5s,opacity .2s!important}.swim>*{animation:swim 1.2s ease-in-out infinite}@keyframes swim{50%{translate:1cqw -.5cqw}}
.gbig{animation:gbig .9s ease-in-out infinite!important;transform-box:fill-box;transform-origin:center}@keyframes gbig{45%{scale:1.34;filter:drop-shadow(0 0 6px #ffd23c)}}.shiver{animation:shiver .16s linear infinite}@keyframes shiver{50%{translate:.35cqw 0}}.pat{animation:pat .5s ease-in-out infinite}@keyframes pat{50%{translate:0 1.2cqw}}.squish{animation:squish .5s ease-in-out infinite;transform-origin:50% 100%}@keyframes squish{50%{scale:1.06 .9}}.wf{animation:wf .8s ease-in-out infinite alternate}@keyframes wf{from{opacity:.2;transform:translateX(8px)}}
.two{display:flex;align-items:center;justify-content:center;gap:1cqw}.two i{display:block;width:12.6cqw}.two i+i{width:10cqw}.two .art,.two svg,.two img{width:100%!important;height:auto;display:block}.binl.sq{width:8.6cqw}.binl.sq .art,.binl.sq svg{width:100%!important;display:block}`;
{ const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); }
export const METHODS = { ...M1, setup, listen, picture, hide, pair, fetch, teach, stepping, chant, command, sort, bakery: shop };
