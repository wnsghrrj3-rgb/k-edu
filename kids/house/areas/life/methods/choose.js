// 고르는 놀이 — 13 소리 듣고 고르기 · 2 짝 맞추기 · 4 물어 오기 · 5 숨바꼭질 · 7 시키기 · 10 고쳐 주기 · 17 도장 찍기 · 19 그림책 장면 · 20 조림이 가르치기
// 공통 방법(play/methods/)은 이 영역의 그림 이름과 말 줄을 받지 못해 얇게 감쌌다. 누르기 · 끌기 · 도움 두 단계 · 자리 나누기는 공통 kit 의 것 그대로다.
import { F, J, V, Z, DOG, D, mk, glow, wobble, sfx, leave, lay, at, pop, move, lc, lput, setPic, isSad, talk, speaker, setSpeaker, act, foam, comfort, pic, hush, SOUND } from './ctx.js';
const PAIR = [Z.side[0], Z.side[1], 170, 630];
const pickOne = async (c, C, right, gag) => { for (;;) { const e = await c.pick(C, right); if (e === right) return e; wobble(e); await c.wrong(gag && (() => gag(e))); if (!c.grad) e.classList.add('dim'); } };

export async function listen(c, r) {
  const { t } = c; await J.place(...DOG.left, t); const S = speaker(r), C = lay(PAIR, 2, { w: 310, gap: 80 }).map((p, i) => lput(r.opts[i], p)), right = C[r.opts.indexOf(r.ans)]; await c.ask();
  await pickOne(c, C, right); glow(right, true); leave(C.filter((e) => e !== right), S); const face = isSad(r.ans); if (!face) right.classList.add('alive');
  await Promise.all([c.good(face, right), c.after(r.after)]); if (r.hear && r.who && !SOUND.test(r.hear)) { const e = lc(r.who + '.happy', at('cue')[0], 226, { w: 156, tag: 'div' }); setSpeaker(e); await c.after([r.hear, r.who]); leave(e); } leave(C);
}
export async function pair(c, r) {
  const { t } = c; await J.place(...DOG.left, t); const [hx, hy] = at('play'), H = lc(r.hold, hx, hy - 6, { w: 260, tag: 'div', bare: r.opts[0].startsWith('who.') }), C = lay('hold', 2, { w: 214, gap: 130 }).map((p, i) => lput(r.opts[i], p)), right = C[r.opts.indexOf(r.ans)], body = r.ans.startsWith('a.'), whose = r.ans.startsWith('who.'); await c.ask();
  await pickOne(c, C, right, body && ((e) => act(e._f, t))); glow(right, true); leave(C.filter((e) => e !== right)); sfx('pop');
  if (whose) { move(H, right._x, right._y + 48); H.style.transform = 'translate(-50%,-50%) scale(.42)'; H.style.zIndex = 880; await J.wait(.5, t); wobble(right); J.sparks(right._x, right._y - 120); await c.good(); await c.after(r.after); }
  else if (body) { await act(r.ans, t); await c.good(); }
  else if (isSad(r.ans)) { move(right, 1130, 330); await c.after(r.after); H.style.transform = 'translate(-50%,-50%) scale(.86)'; await comfort(H, t); }
  else { move(H, hx - 145, hy); move(right, hx + 130, hy); J.sparks(hx, hy - 120); await Promise.all([c.good(), c.after(r.after)]); }
  leave(H, C);
}
function bite(e) { let on = true; e.classList.add('bite'); const f = () => { if (!on || !e.isConnected) return; const [x, y] = J.point(1.04, .5); e.style.left = F.pc(x); e.style.top = (y / 7.2) + '%'; requestAnimationFrame(f); }; f(); return () => { on = false; e.classList.remove('bite'); }; }
const WHOLINE = { jorim: '조림이 거야', hana: '하나 거야', duri: '두리 거야' };
export async function fetch(c, r) {
  const { t } = c; await J.want(['run0', 'run1', 'run2', 'run3'], t); await J.place(...DOG.left, t); const own = D.owners[r.ans], S = speaker(r) || (own !== 'jorim' ? lc(own + '.happy', at('cue')[0], 226, { w: 156, tag: 'div' }) : null), C = lay([Z.side[0] + 90, Z.side[1], 400, 690], 2, { w: 226, gap: 130 }).map((p, i) => lput(r.opts[i], p)), right = C[r.opts.indexOf(r.ans)]; await c.ask();
  for (;;) {
    const e = await c.pick(C, right); sfx('pop'); await J.go(e._x - 170, DOG.left[1], 'run', t); J.dog.flip = 1;
    if (e !== right) { J.setSprite('sit1', .16); await J.sitDown(t); wobble(e); await c.wrong(); e.classList.add('dim'); await J.go(...DOG.left, 'walk', t); J.dog.flip = 1; await J.sitDown(t); continue; }
    leave(C.filter((x) => x !== e)); const drop = bite(e); await J.go(...DOG.left, 'walk', t); drop(); J.dog.flip = 1; e.style.width = e.style.height = F.pc(180); e.style.setProperty('--w', F.pc(180)); if (S) move(e, 380, 236); else move(e, 440, 590); sfx('pop'); await J.sitDown(t); break;
  }
  glow(right, true); if (S) { S.classList.add('talk'); setTimeout(() => S.classList.remove('talk'), 1400 / J.speed); } await c.after(r.after || WHOLINE[own]); await c.good(false, null, true); leave(C, S);
}
const COVER = ['prop.laundrybasket', 'prop.box'];
export async function hide(c, r) {
  const { t } = c; await J.place(...DOG.left, t); const C = lay([Z.side[0], Z.side[1], 160, 690], 2, { w: 280, h: 400, gap: 100 }).map((p, i) => lput(r.opts[i], p, { bare: 1, html: `<span class="pk"><i class="fcx">${pic(r.opts[i])}</i><i class="cv">${F.Art.html(COVER[i])}</i></span>` })), right = C[r.opts.indexOf(r.ans)]; await c.ask(); const open = (e, on) => e.firstChild.classList.toggle('op', on);
  for (;;) { const e = await c.pick(C, right); sfx('paper'); open(e, true); await J.wait(.6, t); if (e === right) break; await c.wrong(); open(e, false); e.classList.add('dim'); }
  leave(C.filter((e) => e !== right)); right.firstChild.classList.add('fin'); J.sparks(right._x, right._y - 140); await c.good(isSad(r.ans), right); leave(C);
}
export async function command(c, r) {
  const { t } = c; await J.place(...DOG.mid, t); const C = lay('top', 2, { w: 192, gap: 150 }).map((p, i) => lput(r.cmds[i], p)), right = C[r.cmds.indexOf(r.ans)]; await c.ask();
  for (;;) { const e = await c.pick(C, right); glow(e, true); await act(e._f, t); glow(e, false); if (e === right) break; await c.wrong(); }      // 다른 것을 눌러도 조림이가 그 몸짓을 해 보이고 다시 말한다
  await c.good(isSad(r.ans) ? 1 : 0, null); leave(C);
}
const FIX = { 'x.bubbletowel': 'w.rinse', 'x.nosoap': 'w.soap', 'x.mudbread': 'ok.cleanbread' };
export async function fix(c, r) {
  const { t } = c; await J.place(...DOG.left, t); const C = lay(PAIR, 2, { w: 310, gap: 80 }).map((p, i) => lput(r.opts[i], p)), right = C[r.opts.indexOf(r.ans)]; await c.ask(); await pickOne(c, C, right);
  wobble(right); foam(right._x, right._y, 9, 120); sfx('bubble'); await J.wait(.6, t); setPic(right, /비누/.test(r.after || '') ? 'w.soap' : FIX[r.ans]); glow(right, true); leave(C.filter((e) => e !== right)); await Promise.all([c.good(), c.after(r.after)]); leave(C);
}
export async function stamp(c, r) {
  const { t } = c; await J.place(...DOG.left, t); const ref = lc(r.sample, at('cue')[0], 226, { w: 164, tag: 'div' }), P = lay('side', r.paper.length, { w: 236, gap: 44 }), paper = mk('div', 'lpaper', ...at('side')); paper.style.width = F.pc(880); paper.style.height = F.pc(330); const C = P.map((p, i) => lput(r.paper[i], p)), st = [], need = [...r.ans]; let left = C.filter((e) => { const k = need.indexOf(e._f); if (k < 0) return false; need.splice(k, 1); return true; }); const all = left; await c.ask();
  while (left.length) { const e = await c.pick(C.filter((x) => !x._st), left); if (!left.includes(e)) { wobble(e); glow(ref, true); await c.wrong(); glow(ref, false); e.classList.add('dim'); continue; } left = left.filter((x) => x !== e); e._st = 1; sfx('thud'); J.dog.s = -.1; st.push(mk('div', 'lpaw', e._x + 66, e._y + 74, F.Art.html('paw'))); await J.wait(.5, t); }
  void all; await c.good(); leave(ref, C, st, paper);
}
export async function picture(c, r) {
  const { t } = c; await J.place(...DOG.left, t); const C = lay([Z.side[0], Z.side[1], 146, 700], r.spots.length, { w: 236, per: 2, gap: 120, gy: 34 }).map((p, i) => lput(r.spots[i], p)), by = (k) => C.find((e) => e._f === k); await c.enter(); const twk = C.map((e) => { const s = mk('div', 'twk', e._x + 96, e._y - 92); s.style.zIndex = 840; return s; });
  c.lines = c.demo ? [] : ['같이 해 보자']; if (!c.demo) c.again(); let left = [...C]; const WHO = (s) => (/^(안녕|잘 먹|다녀)/.test(s) ? [s, 'hana'] : s);
  while (left.length) { const e = await c.pick(C, left, { quiet: left.length < C.length }); twk[C.indexOf(e)].style.opacity = 0; left = left.filter((x) => x !== e); e.classList.add('alive'); await talk(t, WHO(D.spots[e._f])); e.classList.remove('alive'); }
  leave(twk);
  for (const q of r.asks) { const O = q.opts.map(by), right = by(q.ans); C.forEach((e) => e.classList.toggle('dim', !O.includes(e))); O.forEach(pop); c.lines = [q.say]; if (c.demo) await talk(t, q.say); else c.again(); for (;;) { const e = await c.pick(O, right); if (e === right) break; wobble(e); await c.wrong(); } glow(right, true); J.sparks(right._x, right._y - 100); sfx('spark'); await J.wait(.8, t); glow(right, false); }
  C.forEach((e) => e.classList.remove('dim')); await c.good(); leave(C);
}
// 끄덕 · 도리도리
const ARROW = { yes: 'M12 3v18M6 8l6-5 6 5M6 16l6 5 6-5', no: 'M3 12h18M8 6l-5 6 5 6M16 6l5 6-5 6' }, yn = (k, p) => { const e = lput('', p, { html: `<span class="nod"><img src="${J.img(k === 'yes' ? 'laugh' : 'sit1')}" alt="" draggable="false"><svg viewBox="0 0 24 24"><path d="${ARROW[k]}" fill="none" stroke="${k === 'yes' ? '#3f9e49' : '#e8603f'}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`, cls: 'l' + k }); e.classList.remove('lc'); e.dataset.f = k; e.setAttribute('aria-label', k === 'yes' ? '끄덕끄덕' : '도리도리'); return e; };
const other = (k) => k.replace(/(happy|sad)$/, (m) => (m === 'happy' ? 'sad' : 'happy'));
export async function teach(c, r) {
  const { t } = c, G = [], add = (e) => { G.push(e); return e; }; await J.place(...DOG.left, t); const [px, py] = at('play'), paw = (e) => add(mk('div', 'lpaw', e._x + 74, e._y + 74, F.Art.html('paw'))), greet = r.scene && D.greet.some((g) => g.scene === r.scene); let show, fixIt;
  if (r.scene) {
    const who = add(lc(r.actor + '.happy', px - 230, py + 10, { w: 200, tag: 'div' })), S = add(lc(r.scene, px + 90, py, { w: 290, tag: 'div' })); if (greet) setSpeaker(who); show = async () => { if (greet) await talk(t, [r.hear, r.who]); else { who.classList.add('talk'); await J.wait(1.1, t); who.classList.remove('talk'); } };
    fixIt = async () => { if (greet) return talk(t, [r.after, r.who || r.actor]); if (!r.right) { foam(S._x, S._y, 9, 110); sfx('water'); await talk(t, r.after); setPic(S, 'ok.cleanbread'); await J.wait(.7, t); } else await talk(t, r.after); };
  } else if (r.thing) {
    const B = add(lc(r.to, px + 90, py + 20, { w: 236, tag: 'div' })), X = add(lc(r.thing, 440, 566, { w: 132, tag: 'div', bare: 1 })); show = async () => { if (X._gave) { wobble(X); return J.wait(.5, t); } X._gave = 1; await J.want(['walk0', 'walk1', 'walk2', 'walk3'], t); await J.wait(.3, t); const drop = bite(X); await J.go(B._x - 190, 560, 'walk', t); drop(); move(X, B._x, B._y + 56); X.style.zIndex = 880; sfx('pop'); await J.wait(.4, t); await J.go(...DOG.left, 'walk', t); J.dog.flip = 1; await J.sitDown(t); };
    fixIt = async () => { if (!r.right) { move(B, px - 200, B._y); move(X, px - 200, B._y + 56); const O = add(lc('who.' + D.owners[r.thing], px + 210, py + 20, { w: 236, tag: 'div' })); pop(O); await J.wait(.6, t); move(X, O._x, O._y + 56); sfx('pop'); await J.wait(.4, t); J.sparks(O._x, O._y - 130); } await talk(t, r.after); };
  } else if (r.ask) {
    const K = r.pointed.endsWith('happy') ? [r.pointed, other(r.pointed)] : [other(r.pointed), r.pointed], C = lay('play', 2, { w: 256, gap: 110 }).map((p, i) => add(lput(K[i], p, { tag: 'div' }))), P = C[K.indexOf(r.pointed)]; let mark = null; show = async () => { await talk(t, r.ask + ' 찾아 봐'); if (mark) mark.remove(); await J.wait(.3, t); mark = paw(P); sfx('thud'); J.dog.s = -.1; await J.wait(.6, t); };
    fixIt = async () => { if (!r.right) { mark.remove(); const Q = C.find((e) => e !== P); P.classList.add('dim'); paw(Q); glow(Q, true); sfx('thud'); } else glow(P, true); await talk(t, r.after); };
  } else {
    const n = r.shown.length + 1, P = lay('play', n, { w: 190, gap: 26 }); r.shown.forEach((k, i) => add(lput(k, P[i], { tag: 'div' }))); const hole = add(mk('div', 'lhole', P[n - 1].x, P[n - 1].y)); hole.style.width = hole.style.height = F.pc(P[n - 1].w); let X = null, mark = null; show = async () => { await talk(t, r.shown.length ? '다음은 뭘 할까?' : '맨 먼저 뭘 할까?'); if (!X) { X = add(lc(r.pointed, 440, 566, { w: P[n - 1].w, tag: 'div' })); pop(X); await J.wait(.4, t); move(X, P[n - 1].x, P[n - 1].y); await J.wait(.5, t); mark = paw(X); sfx('thud'); } else { wobble(X); await J.wait(.5, t); } };
    fixIt = async () => { if (!r.right) { mark.remove(); foam(X._x, X._y, 7, 80); await J.wait(.3, t); setPic(X, D.wash[r.shown.length]); } glow(X, true); await talk(t, r.after); };
  }
  await c.enter(); await show(); const Y = lay('hold', 2, { w: 196, gap: 150 }), yes = yn('yes', Y[0]), no = yn('no', Y[1]), right = r.right ? yes : no; [yes, no].forEach(pop); c.lines = [r.say]; await c.ask();
  for (;;) { const e = await c.pick([yes, no], right); glow(e, true); if (e === yes) { for (let i = 0; i < 2; i++) { J.dog.s = -.12; await J.wait(.25, t); } } else for (let i = 0; i < 4; i++) { J.dog.lean = i % 2 ? .07 : -.07; await J.wait(.13, t); } J.dog.lean = 0; glow(e, false); if (e === right) break; await c.wrong(async () => { await J.hmm(t); await show(); }); }
  leave(yes, no); await fixIt(); await c.good(false, null, true); leave(G);
}
void V; void hush;
