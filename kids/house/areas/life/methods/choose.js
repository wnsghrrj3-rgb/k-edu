// 고르는 놀이 — 13 소리 듣고 고르기 · 2 짝 맞추기 · 4 물어 오기 · 5 숨바꼭질 · 7 시키기 · 10 고쳐 주기 · 17 도장 찍기 · 19 그림책 장면
// 공통 방법(play/methods/)은 이 영역의 그림 이름과 말 줄을 받지 못해 얇게 감쌌다. 누르기 · 끌기 · 도움 두 단계 · 자리 나누기는 공통 kit 의 것 그대로다.
import { F, J, N, Z, DOG, D, LINES, mk, glow, wobble, sfx, leave, lay, at, pop, move, lc, lput, setPic, nameIt, mood, isSad, isFace, talk, say, speaker, setSpeaker, act, foam, comfort, pic, hush, block, risky, wordOf, SOUND } from './ctx.js';
const SIDE = [Z.side[0], Z.side[1], 170, 630];
// 고를 카드의 자리: 보기가 둘이면 크게, 셋이면 셋이 한 줄에
export const wide = (n) => lay(SIDE, n, n > 2 ? { w: 268, h: 300, gap: 40 } : { w: 310, h: 330, gap: 80 }), low = (n) => lay('hold', n, n > 2 ? { w: 214, h: 240, gap: 64 } : { w: 214, h: 240, gap: 130 });
const pickOne = async (c, C, right, gag) => { for (;;) { const e = await c.pick(C, right); if (e === right) return e; wobble(e); const g = gag || (risky(e._f) && (() => block(e, c.t))); await c.wrong(g && (() => g(e))); if (!c.grad) e.classList.add('dim'); if (g && !gag) glow(right, true); } };
// 말풍선 단추: 한 번 누르면 그 말이 들리고, 한 번 더 누르면 고른다. 잇달아 두 번 톡톡 누른 것은 한 번으로 본다(듣기 전에 골라 버리지 않게)
const isSay = (k) => /^say\./.test(k), sayPut = (r, who) => lay('hold', r.opts.length, { w: 268, h: 176, gap: 34 }).map((p, i) => { const e = lput(r.opts[i], p, { cls: 'lsayb' }); e._who = who; return e; });
async function pickSay(c, C, right) {
  let arm = null, when = 0; for (;;) {
    const e = await c.pick(C, right); if (e !== arm) { C.forEach((x) => x.classList.toggle('larm', x === e)); arm = e; when = performance.now(); sfx('pop'); setSpeaker(null); if (c.demo) await talk(c.t, [wordOf(e._f), e._who]); else say([wordOf(e._f), e._who]); continue; }
    if (!c.demo && !window.__auto && performance.now() - when < 450 / J.speed) continue;      // 들려주던 말은 그대로 이어진다(톡톡 누를 때마다 처음부터 다시 말하지 않게)
    if (e === right) { e.classList.remove('larm'); return e; } arm = null; e.classList.remove('larm'); wobble(e); await c.wrong(); if (!c.grad) e.classList.add('dim');
  }
}
// 얼굴을 맞히면 그제야 얼굴 아래에 마음의 이름이 뜨고 들린다
const feel = (r) => r.after || D.feelings[mood(r.ans)] || (LINES.some((l) => l.text === wordOf(r.ans)) ? wordOf(r.ans) : '');

export async function listen(c, r) {
  if (r.line) return queue(c, r); const { t } = c; await J.place(...DOG.left, t); const S = speaker(r), other = r.who === 'hana' ? 'duri' : 'hana', says = isSay(r.opts[0]), C = says ? sayPut(r, other) : wide(r.opts.length).map((p, i) => lput(r.opts[i], p, { me: r.who })), right = C[r.opts.indexOf(r.ans)]; await c.ask();
  if (says) {      // 「미안해」를 듣고 대답하기: 들은 아이가 그 말을 한다
    await pickSay(c, C, right); glow(right, true); leave(C.filter((e) => e !== right)); move(right, 940, 560); const e = lc(other + '.happy', 940, 300, { w: 240, tag: 'div' }); pop(e); setSpeaker(e); await c.after([r.after, other]); await c.good(); return leave(S, C, e);
  }
  await pickOne(c, C, right); glow(right, true); leave(C.filter((e) => e !== right), S); const sad = isSad(r.ans); if (isFace(r.ans)) nameIt(right); else if (!sad) right.classList.add('alive');
  await Promise.all([c.good(sad, right), c.after(feel(r))]); if (r.hear && r.who && !SOUND.test(r.hear)) { const e = speaker(r); await c.after([r.hear, r.who]); leave(e); } leave(C);
}
// 놀이 기구 앞의 줄: 미끄럼틀에 가까운 쪽이 맨 앞. 맨 앞과 맨 뒤의 아이를 누를 수 있고, 맞히면 그 아이가 미끄럼을 탄다
async function queue(c, r) {
  const { t } = c; await J.place(...DOG.left, t); const S = lc('slide', 1090, 380, { w: 290, tag: 'div', nw: 1, bare: 1 }), E = r.line.map((k, i) => lc(k, 852 - i * 182, 470 - i * 6, { w: 164, h: 300, ar: .73, bare: 1, tag: r.opts.includes(k) ? 'button' : 'div', html: pic('b.kid', k.slice(4)) })), C = E.filter((e) => r.opts.includes(e._f)), right = E[0]; await c.ask();
  await pickOne(c, C, right); glow(right, true); sfx('pop'); right.style.zIndex = 880; move(right, 1150, 300); right.classList.add('lsmall'); await J.wait(.6, t); sfx('boing'); right.classList.add('lslide'); move(right, 1000, 500); E.slice(1).forEach((e) => move(e, e._x + 182, e._y)); await J.wait(.8, t); J.sparks(1000, 420); await Promise.all([c.good(), c.after(r.after)]); leave(S, E);
}
const INTO = /^(b|who)\.|^h\.(toybox|shelf|rack|laundry|sink|bin|hanger)$/;
export async function pair(c, r) {
  const { t } = c; await J.place(...DOG.left, t); const [hx, hy] = at('play'), says = isSay(r.ans), to = says && /^who\./.test(r.hold), k = says && !to, H = lc(r.hold, hx, hy - 6, { w: says ? 280 : 250, h: says ? 280 : 290, tag: 'div', me: 'hana', bare: r.opts[0].startsWith('who.') }), C = says ? sayPut(r, 'hana') : low(r.opts.length).map((p, i) => lput(r.opts[i], p)), right = C[r.opts.indexOf(r.ans)], body = r.ans.startsWith('a.'), road = /^l\./.test(r.hold); await c.ask();
  if (says) {
    await pickSay(c, C, right); glow(right, true); leave(C.filter((e) => e !== right)); const e = to ? lc('hana.happy', hx - 230, hy, { w: 210, tag: 'div' }) : H; if (to) { move(H, hx + 150, H._y); pop(e); } setSpeaker(e); sfx('pop'); await c.after([r.after, 'hana']); void k; await c.good(); return leave(H, C, e);
  }
  await pickOne(c, C, right, body && (road ? (e) => block(e, t) : (e) => act(e._f, t))); glow(right, true); leave(C.filter((e) => e !== right)); sfx('pop');
  if (INTO.test(r.ans)) { H.classList.add('lfly'); move(H, right._x, right._y - (r.ans.startsWith('who.') ? -48 : 14)); H.style.transform = 'translate(-50%,-50%) scale(.42)'; H.style.zIndex = 880; await J.wait(.5, t); wobble(right); J.sparks(right._x, right._y - 120); await c.good(); await c.after(r.after); }
  else if (body) { await act(r.ans, t); await Promise.all([c.good(), c.after(r.after)]); }
  else if (isSad(r.ans)) { move(right, 1130, 330); nameIt(right); if (isFace(r.hold)) nameIt(H); await c.after(feel(r)); H.style.transform = 'translate(-50%,-50%) scale(.86)'; await comfort(H, t); }
  else { move(H, hx - 145, hy); move(right, hx + 130, hy); if (isFace(r.ans)) nameIt(right); if (isFace(r.hold)) nameIt(H); J.sparks(hx, hy - 120); await Promise.all([c.good(), c.after(feel(r))]); }
  leave(H, C);
}
export function bite(e) { let on = true; e.classList.add('bite'); const f = () => { if (!on || !e.isConnected) return; const [x, y] = J.point(1.04, .5); e.style.left = F.pc(x); e.style.top = (y / 7.2) + '%'; requestAnimationFrame(f); }; f(); return () => { on = false; e.classList.remove('bite'); }; }
const WHOLINE = { jorim: '조림이 거야', hana: '하나 거야', duri: '두리 거야' };
export async function fetch(c, r) {
  const { t } = c, n = r.opts.length; await J.want(['run0', 'run1', 'run2', 'run3'], t); await J.place(...DOG.left, t); const own = D.owners[r.ans], home = D.home[r.ans], [sx] = at('cue'), S = speaker(r) || (home ? lc(home, sx, 236, { w: 190, h: 206, tag: 'div' }) : own && own !== 'jorim' ? lc(own + '.happy', sx, 226, { w: 156, tag: 'div' }) : null), C = lay([Z.side[0] + 90, Z.side[1], 400, 690], n, n > 2 ? { w: 214, h: 250, gap: 50 } : { w: 226, h: 260, gap: 130 }).map((p, i) => lput(r.opts[i], p)), right = C[r.opts.indexOf(r.ans)]; await c.ask();
  for (;;) {
    const e = await c.pick(C, right); sfx('pop'); await J.go(e._x - 170, DOG.left[1], 'run', t); J.dog.flip = 1;
    if (e !== right) { J.setSprite('sit1', .16); await J.sitDown(t); wobble(e); await c.wrong(); e.classList.add('dim'); await J.go(...DOG.left, 'walk', t); J.dog.flip = 1; await J.sitDown(t); continue; }
    leave(C.filter((x) => x !== e)); const drop = bite(e); await J.go(...DOG.left, 'walk', t); drop(); J.dog.flip = 1; if (home) { e.classList.add('lfly'); move(e, sx, 228); e.style.transform = 'translate(-50%,-50%) scale(.44)'; e.style.zIndex = 880; wobble(S); J.sparks(sx, 150); } else { e._w = 180; e._h = 206; e.style.width = F.pc(180); e.style.height = F.pc(206); setPic(e, e._f); if (S) move(e, 380, 236); else move(e, 440, 570); } sfx('pop'); await J.sitDown(t); break;
  }
  glow(right, !home); if (S && !home) { S.classList.add('talk'); setTimeout(() => S.classList.remove('talk'), 1400 / J.speed); } await c.after(r.after || (home ? wordOf(home) : WHOLINE[own])); await c.good(false, null, true); leave(C, S);
}
const COVER = ['prop.laundrybasket', 'prop.box', 'toy.living.toybox.closed'];
export async function hide(c, r) {
  const { t } = c, n = r.opts.length; await J.place(...DOG.left, t); const C = lay([Z.side[0], Z.side[1], 160, 690], n, { w: n > 2 ? 268 : 280, h: 400, gap: n > 2 ? 36 : 100 }).map((p, i) => lput(r.opts[i], p, { bare: 1, html: `<span class="pk"><i class="fcx">${pic(r.opts[i])}</i><i class="cv">${F.Art.html(COVER[i])}</i></span>` })), right = C[r.opts.indexOf(r.ans)]; await c.ask(); const open = (e, on) => e.querySelector('.pk').classList.toggle('op', on);
  for (;;) { const e = await c.pick(C, right); sfx('paper'); open(e, true); await J.wait(.6, t); if (e === right) break; await c.wrong(); open(e, false); e.classList.add('dim'); }
  leave(C.filter((e) => e !== right)); right.querySelector('.pk').classList.add('fin'); setPic(right, r.ans); right._w = 268; right._h = 268; right.style.height = right.style.width = F.pc(268); nameIt(right); J.sparks(right._x, right._y - 140); await Promise.all([c.good(isSad(r.ans), right), c.after(feel(r))]); leave(C);
}
// 시키기. 무엇을 보고 고르나(신호등 · 차례인 사람 · 마음)가 말에 들어 있으면 왼쪽에 그림으로도 보인다
const CUE = [[/^빨간불/, 'l.red'], [/^초록불/, 'l.green'], [/^하나 차례/, 'who.hana'], [/^두리 차례/, 'who.duri'], [/^조림이 차례/, 'who.jorim'], [/^화나면/, 'angry'], [/^무서우면/, 'scared']];
export async function command(c, r) {
  const { t } = c, n = r.cmds.length, q = N > 1 && (CUE.find(([x]) => x.test(r.say)) || [])[1]; await J.place(...DOG.mid, t); const S = q ? lc(q, 210, 500, { w: 220, h: 260, tag: 'div' }) : null, C = lay([Z.top[0], Z.top[1], 134, 334], n, { w: 182, h: 200, gap: n > 2 ? 110 : 150 }).map((p, i) => lput(r.cmds[i], p)), right = C[r.cmds.indexOf(r.ans)]; await c.ask();
  for (;;) { const e = await c.pick(C, right), road = /^l\./.test(q || ''); glow(e, true); if (e !== right && road) { glow(e, false); await c.wrong(() => block(e, t, true)); if (!c.grad) e.classList.add('dim'); glow(right, true); continue; } await act(e._f, t); glow(e, false); if (e === right) break; await c.wrong(); }      // 다른 것을 눌러도 조림이가 그 몸짓을 해 보이고 다시 말한다. 길에서만은 막아선다
  glow(right, true); await Promise.all([c.good(), c.after(r.after)]); leave(C, S);
}
// 고쳐 주기: 이상한(위험한) 그림을 누르면 바른 그림으로 바뀐다. 끼어든 아이는 스스로 맨 뒤로 걸어간다
export const FIX = { 'x.bubbletowel': 'w.rinse', 'x.nosoap': 'w.soap', 'x.mudbread': 'ok.cleanbread', 'x.sockshoe': 'ok.shoes', 'x.shoeswap': 'ok.shoes', 'x.pantshead': 'ok.dressed', 'q.cut': 'q.line', 'q.push': 'q.line', 'r.alone': 'r.hand', 'x.candybed': 'ok.sleep', 'r.chase': 'r.askadult', 'x.bigpaste': 't.paste', 'r.carplay': 'r.park' };
export async function mend(e, t, to = FIX[e._f]) {
  if (e._f === 'q.cut') { e.classList.add('fixd'); sfx('tak'); await J.wait(1.3, t); } else if (/^(x\.(bub|nos|mud|big))/.test(e._f)) { foam(e._x, e._y, 9, 120); sfx('bubble'); await J.wait(.6, t); } else { sfx('paper'); await J.wait(.5, t); }
  setPic(e, to);
}
export async function fix(c, r) {
  const { t } = c; await J.place(...DOG.left, t); const C = wide(r.opts.length).map((p, i) => lput(r.opts[i], p)), right = C[r.opts.indexOf(r.ans)]; await c.ask(); await pickOne(c, C, right);
  wobble(right); leave(C.filter((e) => e !== right)); await mend(right, t, /비누/.test(r.after || '') ? 'w.soap' : FIX[r.ans]); glow(right, true); await Promise.all([c.good(), c.after(r.after)]); leave(C);
}
export async function stamp(c, r) {
  const { t } = c, n = r.paper.length; await J.place(...DOG.left, t); const ref = lc(r.sample, at('cue')[0], 230, { w: 164, h: 186, tag: 'div' }), P = lay('side', n, { w: n > 3 ? 190 : 236, h: n > 3 ? 230 : 270, gap: n > 3 ? 24 : 44 }), paper = mk('div', 'lpaper', ...at('side')); paper.style.width = F.pc(880); paper.style.height = F.pc(340); const C = P.map((p, i) => lput(r.paper[i], p)), st = [], need = [...r.ans]; let left = C.filter((e) => { const k = need.indexOf(e._f); if (k < 0) return false; need.splice(k, 1); return true; }); const all = left; await c.ask();
  while (left.length) { const e = await c.pick(C.filter((x) => !x._st), left); if (!left.includes(e)) { wobble(e); glow(ref, true); await c.wrong(); glow(ref, false); e.classList.add('dim'); continue; } left = left.filter((x) => x !== e); e._st = 1; sfx('thud'); J.dog.s = -.1; st.push(mk('div', 'lpaw', e._x + 74, e._y - 78, F.Art.html('paw'))); await J.wait(.5, t); }
  if (isFace(r.ans[0])) all.forEach((e) => nameIt(e)); await Promise.all([c.good(), c.after(D.feelings[mood(r.sample)])]); leave(ref, C, st, paper);
}
export async function picture(c, r) {
  const { t } = c; await J.place(...DOG.left, t); const C = lay([Z.side[0], Z.side[1], 142, 704], r.spots.length, { w: 240, h: 266, per: 2, gap: 120, gy: 26 }).map((p, i) => lput(r.spots[i], p)), by = (k) => C.find((e) => e._f === k); await c.enter(); const twk = C.map((e) => { const s = mk('div', 'twk', e._x + 96, e._y - 92); s.style.zIndex = 840; return s; });
  c.lines = c.demo ? [] : ['같이 해 보자']; if (!c.demo) c.again(); let left = [...C]; const GREET = (s) => D.greet.some((g) => g.line === s);
  while (left.length) { const e = await c.pick(C, left, { quiet: left.length < C.length }), s = D.spots[e._f]; twk[C.indexOf(e)].style.opacity = 0; left = left.filter((x) => x !== e); e.classList.add('alive'); setSpeaker(GREET(s) ? e : null); await talk(t, GREET(s) ? [s, 'hana'] : s); setSpeaker(null); e.classList.remove('alive'); }
  leave(twk);
  for (const q of r.asks) { const O = q.opts.map(by), right = by(q.ans); C.forEach((e) => e.classList.toggle('dim', !O.includes(e))); O.forEach(pop); c.lines = [q.say]; if (c.demo) await talk(t, q.say); else c.again(); for (;;) { const e = await c.pick(O, right); if (e === right) break; wobble(e); await c.wrong(); } glow(right, true); J.sparks(right._x, right._y - 100); sfx('spark'); await J.wait(.8, t); glow(right, false); }
  C.forEach((e) => e.classList.remove('dim')); await c.good(); leave(C);
}
void hush;
