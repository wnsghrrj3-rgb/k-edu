// 오늘의 낱말(83번 5 · 6절, 86번 4절) — 가 다시 만나기 → 나 새 낱말 카드 → 다 찾기와 깊어지는 낱말. 걸음마다 「건너뛰기」가 있다.
import * as Echo from '../voice/echo.js?v=75';
import * as F from '../play/frame.js?v=75';
import * as S from '../store.js?v=75';
import * as K from '../course/course.js?v=75';
import * as Q from '../course/spiral.js?v=75';
import * as G from '../course/wordgames.js?v=75';
import { card, face, pop, rowX, makeCtx, leave } from '../play/methods/kit.js?v=75';
import { METHODS } from '../play/methods/index.js?v=75';
import { UI } from '../voice/ui.js?v=75';
const { J, V, Place, mk, sfx, guide } = F;
const LOG = (window.__house.words = { plays: [], cards: [] });
const say = (s) => { guide(V.plain(s)); return F.say(s); };
// 걸음 하나를 건너뛸 수 있게 돌린다. 돌려주는 것 { skipped, t }
async function skippable(t, go) {
  let skipped = false, on; const P = new Promise((r) => { on = r; }), b = mk('button', 'skipb top', 1104, 62, '건너뛰기'); b.addEventListener('pointerdown', (e) => { e.stopPropagation(); skipped = true; on(); }); F.stage.append(b);
  try { await Promise.race([go(), P]); } finally { b.remove(); } if (skipped) { F.chk(t); const t2 = J.renew(); F.stopNudge(); V.stop(); F.clearUI(); return { skipped, t: t2 }; } return { skipped, t };
}
// ── 카드 한 장. W = { ko, en, f, books? } · eng = 영어를 열었나 · quick = 이미 아는 아이는 짧게. onEn = 영어 단추를 눌렀다
export async function wordCard(t, W, { eng = true, quick = false, onEn = () => {}, next = true, cover = '' } = {}) {
  await J.place(190, 640, t); const L = G.syllables(W.ko), gaps = [...W.ko].map((c, i, a) => (c === ' ' ? a.slice(0, i).filter((x) => x !== ' ').length : -1)).filter((x) => x > 0);
  const pic = card(W.f, 690, 286, { w: 276, cls: 'cardbig wcard' + (cover ? ' hascov' : '') }); if (cover) pic.insertAdjacentHTML('beforeend', `<i class="tcov">${cover}</i>`); pic.setAttribute('aria-label', W.ko); sfx('pop'); await J.wait(.45, t); guide('<b>' + W.ko + '</b>'); await F.talk(W.ko, .7, t);
  const w = Math.min(124, 560 / L.length), band = mk('button', 'wband', 690, 534, L.map((c, i) => `<i class="s${i % 2}${gaps.includes(i) ? ' gap' : ''}">${c}</i>`).join('')); band.style.setProperty('--s', F.pc(w)); band.setAttribute('aria-label', W.ko + ' 듣기'); band._x = 690; band._y = 534; const bits = [...band.children];
  if (quick || L.length === 1) { bits.forEach((b) => b.classList.add('in')); await F.talk(W.ko, .5, t); } else { for (let i = 0; i < L.length; i++) { bits[i].classList.add('in', 'up'); await F.talk('letter:' + L[i], .42, t); } await F.talk(W.ko, .6, t); }
  let isEn = false; const eb = eng ? mk('button', 'enbtn', 1130, 480, 'ABC') : null; if (eb) { eb._x = 1130; eb._y = 480; eb.setAttribute('aria-label', '영어로 듣기'); }
  const nx = next ? mk('button', 'nextw', 1130, 630, F.ICON.play) : null; if (nx) { nx.setAttribute('aria-label', '다음'); nx._x = 1130; nx._y = 630; }
  const mb = await Echo.button(1130, 330); F.chk(t); const speak = async () => { F.stopNudge(); if (isEn) { guide(`<b class="en">${W.en}</b>`); await F.say('en:' + W.en); } else { guide('<b>' + W.ko + '</b>'); await F.say(W.ko); } };
  const flip = () => { isEn = !isEn; band.classList.toggle('en', isEn); band.innerHTML = isEn ? `<b>${W.en}</b>` : L.map((c, i) => `<i class="in s${i % 2}${gaps.includes(i) ? ' gap' : ''}">${c}</i>`).join(''); eb.classList.toggle('on', isEn); eb.textContent = isEn ? '한글' : 'ABC'; if (isEn) onEn(); };
  F.glow(pic, true); F.glow(band, true); let taps = 0, hinted = false; const all = [pic, band, eb, mb, nx].filter(Boolean); guide(UI.wordTap); F.say(UI.wordTap);
  // 그림이나 글자를 한 번 이상 누른 뒤에 영어 단추가 통통, 그다음은 언제든 다음으로
  for (;;) {
    if (nx) nx.classList.toggle('ready', taps > 0); F.expect(taps ? nx || pic : pic); const e = await F.tapIdle(all.filter((x) => x.isConnected && (x !== nx || taps)), t, 6, (one) => { speak(); if (one && !taps) F.nudge(pic._x, pic._y); });
    if (e === nx) break; if (e === mb) { guide(isEn ? `<b class="en">${W.en}</b>` : '<b>' + W.ko + '</b>'); const c = await Echo.hear(mb, t); if (c) { taps++; Echo.back(isEn ? 'en1:' + W.en : W.ko, c).catch(() => {}); } continue; } if (e === eb) flip(); else { taps++; F.glow(pic, false); F.glow(band, false); pic.classList.add('alive'); setTimeout(() => pic.classList.remove('alive'), 900); }
    speak().catch(() => {}); if (eb && taps && !hinted && !isEn) { hinted = true; V.idle().then(() => { if (t === J.seq && eb.isConnected) pop(eb); }); } if (!nx && taps) { await V.idle(); F.chk(t); break; }
  }
  // 조림이가 카드를 물어 한쪽에 놓는다
  V.stop(); [band, eb, mb, nx].forEach((e) => e && e.remove()); guide(''); J.setSprite('laugh', .1); pic.style.width = pic.style.height = F.pc(120); pic.style.setProperty('--w', F.pc(120)); F.mv(pic, 250, 560); await J.wait(.5, t); sfx('pop'); await J.wait(.25, t); pic.remove(); J.setSprite('sit0', .16);
}
// ── 판 하나(또는 따라 쓰기처럼 여럿). 돌려주는 것: 한 번에 또는 한 번 틀리고 골랐나
async function playRounds(t, id, way, R) {
  const st = S.get(), ways = (st.w.ways = st.w.ways || []); let miss = 0; for (const r of R) { F.round('w-' + id, 1); const c = makeCtx(t, r, ways.includes(way + r.m) ? 'alone' : 'together', false); if (!ways.includes(way + r.m)) ways.push(way + r.m); c.i = 0; c.n = 1; c.game = { id: 'w-' + id }; await METHODS[r.m].run(c, r); miss = Math.max(miss, c.misses); await V.idle(); guide(''); await J.wait(.35, t); } LOG.plays.push({ id, way, miss }); return miss < 2;
}
const settle = (id, ok, o) => { const s = S.get(); Q.settleWord(s.w, id, s.n, ok, o); S.save(); };
// 가. 다시 만나기
export async function wordsAgain(t, d) {
  const P = d.words; F.clearUI(); Place.sleepToys(); return skippable(t, async () => { say(UI.wordAgain); await V.idle(); F.chk(t); const used = []; let i = P.did.again || 0; const L = P.again; F.dots(L.length, i); for (; i < L.length; i++) { const id = L[i], c = S.wctx(), W = c.D.W[id], l = Math.min(2, c.w.m[id].l), way = G.pickWay(c, W, l, used); used.push(way); settle(id, await playRounds(t, id, way, G.roundsFor(c, W, l, way)), { way }); P.did.again = i + 1; S.save(); F.dots(L.length, i + 1); } });
}
// 나. 새 낱말 카드
export async function wordsNew(t, d) {
  const P = d.words, w = S.get().w; if (P.kind === 'fast') return { skipped: false, t }; F.clearUI(); Place.sleepToys(); say(P.fresh.length > 1 ? UI.wordNew : UI.wordNew1); await V.idle(); F.chk(t);
  for (const id of P.fresh) { if (P.did.fresh.includes(id)) continue; const c = S.wctx(), W = c.D.W[id], seen = (W.books || []).find((b) => ((S.get().tales || {})[b] || {}).ko); F.clearUI(); let en = false; const r = await skippable(t, () => wordCard(t, W, { eng: c.eng, quick: S.quick(), onEn: () => { en = true; }, cover: seen && S.taleCover ? S.taleCover(seen) : '' })); t = r.t; P.did.fresh.push(id); LOG.cards.push({ id, skipped: r.skipped, en }); if (r.skipped) Q.skipNew(w, id); else S.meetWord(id, en); S.save(); }
  return { skipped: false, t };
}
// 다. 찾기 세 판(오늘 낱말) + 깊어지는 낱말 · 모으기 놀이
export async function wordsFind(t, d) {
  const P = d.words; F.clearUI(); Place.sleepToys(); const w = S.get().w, fast = P.kind === 'fast', fresh = P.fresh.filter((id) => fast || Q.met(w, id)), board = P.kind === 'board', ids = P.deep.map((x) => x[0]);
  const T = [...fresh.map((id) => ({ id, L: 1, k: fast ? 'fast' : 'fresh' })), ...P.deep.map(([id, L]) => ({ id, L, k: 'deep' })), ...(P.gather ? G.gatherRounds(S.wctx(), K.T, P.gather, P.deep.length > 2).map(({ id, r }) => ({ id, r, k: 'gather' })) : [])]; if (!T.length) return { skipped: false, t };
  const r = await skippable(t, async () => {
    const used = []; let last = ''; F.dots(T.length, P.did.find || 0);
    for (let i = P.did.find || 0; i < T.length; i++) {
      const x = T[i], c = S.wctx(), W = c.D.W[x.id], kind = x.k === 'fast' ? 'fresh' : x.k; if (kind !== last) { last = kind; const s = kind === 'gather' ? UI.wordGather : kind === 'deep' ? (board ? UI.wordBoard : UI.wordDeep) : UI.wordFind; say(s); await V.idle(); F.chk(t); } let ok;
      if (x.k === 'gather') { ok = await playRounds(t, x.id, 'G', [x.r]); settle(x.id, ok, { way: 'G' }); }
      else if (x.k === 'fast') { ok = await playRounds(t, x.id, 'L', G.roundsFor(c, W, 1, 'L')); if (ok) S.meetWord(x.id, false, 2); else Q.skipNew(w, x.id); }
      else { const way = board && x.k === 'deep' ? 'V' : G.pickWay(c, W, x.L, used), R = way === 'V' ? G.boardRound(c, ids, x.id) : G.roundsFor(c, W, x.L, way); used.push(way); ok = await playRounds(t, x.id, way, R); settle(x.id, ok, { way, layer: x.k === 'deep' && (way === 'V' || G.waysOf(c, W, x.L).includes(way)) ? x.L : 0 }); }
      P.did.find = i + 1; S.save(); F.dots(T.length, i + 1);
    }
  }); t = r.t; if (!r.skipped) { const g = [...new Set(P.fresh.filter((id) => Q.met(w, id)))]; if (g.length) await intoBook(t, g); } return { ...r, t };
}
// 조림이가 오늘 낱말을 낱말 책에 꽂는다. 낱말마다 스티커 하나
async function intoBook(t, ids) {
  F.clearUI(); await J.place(220, 650, t); const W = S.wctx().D.W, b = mk('div', 'wbook pop', 720, 520, '<i></i><b>낱말 책</b>'), X = rowX(ids.length, 200, 720), C = ids.map((id, i) => mk('div', 'stickerbig small pop', X[i], 230, `<span class="stk">${face(W[id].f)}</span>`)); say(UI.wordBook); await J.wait(.8, t);
  for (const e of C) { e.classList.add('flyoff'); F.mv(e, 720, 500); sfx('paper'); await J.wait(.4, t); e.remove(); F.wobble(b); J.sparks(720, 400); } await J.show('laugh', .12, 0, t); await V.idle(); await J.wait(.6, t); J.setSprite('sit0', .16); leave(b);
}
