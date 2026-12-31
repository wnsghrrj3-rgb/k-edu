// 옛이야기 책방(85번 · 86번 6절) — 책장 · 한 권(우리말 / 영어) · 같이 읽기 · 내가 들려주기 · 어른용 대본 보기
// 한 화면에서 세 가지 보기가 다 된다: 가만히 있으면 들려주고 넘어간다 · 글 띠를 누르면 그 문장만 다시 읽고 그때부터 기다린다 · 그림을 누르면 이름
import { taleRec } from '../voice/echo.js?v=75';
import * as F from '../play/frame.js?v=75';
import * as S from '../store.js?v=75';
import * as K from '../course/course.js?v=75';
import { card, face, pop, makeCtx, leave, shuffle } from '../play/methods/kit.js?v=75';
import { METHODS } from '../play/methods/index.js?v=75';
import { put, word } from '../words/board.js?v=75';
import { UI } from '../voice/ui.js?v=75';
import { arrows, room } from '../collect/collect.js?v=75';
import { back } from '../bookroom/bookroom.js?v=75';
const { J, V, Place, Art, mk, sfx, guide, glow } = F, BASE = new URL('./', import.meta.url).href, H = { runs: [], taps: 0, names: 0 }; if (typeof window !== 'undefined') window.__house.tales = H;
const say = (s) => { guide(V.plain(s)); return F.say(s); }, BOOK = {}, get = (f) => fetch(BASE + f + new URL(import.meta.url).search).then((r) => r.json());
export const load = async (b) => BOOK[b] || (BOOK[b] = await get(b + '.json'));
// 문장 사이 쉼: 준호가 목소리 고르는 화면에서 고른 것(voice/choice.json). 고르기 전에는 .45초
let REST = .45; fetch(new URL('../voice/choice.json', import.meta.url)).then((r) => r.json()).then((c) => { if (!c.now) REST = c.gap; }).catch(() => {});
const IDX = get('index.json'), quote = (s) => s.replace(/[「」]/g, '').replace(/^"([^"]*)"$/, '$1').replace(/"/g, ''), koSay = (s) => 'tale:' + quote(s), enSay = (s, fast) => (fast ? 'en1:' : 'ens:') + quote(s), esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const TEMP = (sc) => Art.isTemp(sc.art), sprite = (k) => `<img src="${J.img(k)}" alt="" draggable="false">`;
const ICO = { again: '<svg viewBox="0 0 24 24"><path d="M18.5 8.5A7.5 7.5 0 1 0 19.5 14M19 3.6v5.4h-5.4" fill="none" stroke="#ef6f5a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>', prev: '<svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8" fill="none" stroke="#ef6f5a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>', next: '<svg viewBox="0 0 24 24"><path d="M9 4l8 8-8 8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>' };
// 글 띠의 낱말: 책의 낱말과 그 주 낱말은 살짝 굵게, 꾹 누르면 그 낱말만 들린다
function marks(B, en) { const w = K.WD.S.weeks[Math.min(59, S.taleWeek() - 1)], ids = new Set(B.words), wk = new Set(w.new), L = [...K.WD.list, ...K.ONLY].filter((x) => ids.has(x.id) || wk.has(x.ko)); return L.map((x) => ({ x, k: en ? x.en : x.ko })).filter((q) => q.k.length > (en ? 2 : 1) || ids.has(q.x.id)).sort((a, b) => b.k.length - a.k.length); }
function dress(s, M, en) { let h = esc(s), i = 0; const keep = []; for (const { x, k } of M) { const re = new RegExp(en ? `\\b(${k})(s?)\\b` : `(${k})`, en ? 'i' : ''); if (re.test(h)) h = h.replace(re, (m) => { keep.push(`<b data-w="${x.id}">${m}</b>`); return `\u0001${i++}\u0002`; }); } return h.replace(/\u0001(\d+)\u0002/g, (_, n) => keep[n]); }
// ── 장면 한 장을 놓는다: 그림 + 글 띠 + 단추 셋 + 조림이
function stageScene(B, i, en, { gap } = {}) {
  F.clearUI(); const sc = B.scenes[i], M = marks(B, en), T = en ? sc.en : sc.ko; const bg = mk('div', 'tscene', 640, 360, Art.html(sc.art)); if (!TEMP(sc)) bg.classList.add('real');
  const strip = mk('div', 'tstrip' + (en ? ' en' : ''), 566, 648, ''), fill = (L, e2) => { strip.innerHTML = L.map((s, k) => `<span class="ts" data-i="${k}">${gap && gap.s === k ? dress(s, [], e2).replace(gap.w, `<u class="tgap">${'&nbsp;'.repeat(3 + gap.w.length * 2)}</u>`) : dress(s, M, e2)}</span>`).join(' '); strip.classList.toggle('en', e2); strip.classList.toggle('xl', L.join('').length > (e2 ? 58 : 62)); strip.classList.toggle('long', L.join('').length > (e2 ? 54 : 38)); }; fill(T, en);
  const dog = mk('div', 'tdog', 74, 640, sprite('sit0')), btn = (x, h, n, c = '') => { const e = mk('button', 'tbtn ' + c, x, 650, h); e.setAttribute('aria-label', n); e._x = x; e._y = 650; return e; }, prev = btn(1036, ICO.prev, '앞 장'), again = btn(1128, ICO.again, '다시 듣기'), next = btn(1220, ICO.next, '다음 장', 'go'); if (!i) prev.classList.add('off'); F.dots(B.scenes.length, i + 1); sfx('paper');
  return { sc, bg, strip, dog, prev, again, next, T, fill, hi: (k) => strip.querySelectorAll('.ts').forEach((e) => e.classList.toggle('on', +e.dataset.i === k)), fig: (k) => bg.querySelector(`.it[data-k="${k}"] .in`), face: (k, sec = 1.2) => { dog.innerHTML = sprite(k); clearTimeout(dog._t); dog._t = setTimeout(() => { if (dog.isConnected) dog.innerHTML = sprite('sit0'); }, sec * 1000 / J.speed); } };
}
// 아이의 누름이 벌이는 일. 임시 그림은 인물이 움직이고, 진짜 그림에는 테두리와 흙먼지만
function act(Q, tap, n) {
  const at = tap.at[Math.min(n - 1, tap.at.length - 1)], name = tap.on || (tap.list ? tap.list[n - 1] : tap.k), f = Q.fig(name), again = (e, c) => { e.classList.remove(c); void e.getBoundingClientRect(); e.classList.add(c); }; J.fx('puff', at[0] - 40, at[1] + at[3] / 2 - 10, null, { '--dx': '-3cqw' }); J.fx('puff', at[0] + 40, at[1] + at[3] / 2 - 10, null, { '--dx': '3cqw' }); Q.face(['laugh', 'wink'][n % 2]); if (!f) return;
  if (tap.fx === 'step') { f.style.transform = `translateX(${n * 78}px)`; again(f.parentNode, 'tstep'); } else if (tap.fx === 'shake' || (tap.fx === 'pull' && n < tap.n)) again(f, 'tshake'); else if (tap.fx === 'pull') { again(f, 'tout'); J.sparks(at[0], at[1] - 60); }
  else if (tap.fx === 'wave') again(f, 'twave'); else if (tap.fx === 'open') Q.bg.classList.add('topened'); else if (tap.fx === 'wake') Q.bg.classList.add('twoke'); else if (tap.fx === 'row') Q.bg.classList.add('trow' + n); else if (tap.fx === 'blow') { again(f, 'tblow'); again(Q.bg, 'tblowing'); } else if (tap.fx === 'taste') { again(f, 'tjoy1'); const g = Q.bg.querySelector('.it[data-k="girl"] .in'); if (g) again(g, 'tjoy1'); }
}
const cue = { step: 'tak', shake: 'boing', pull: 'boing', wave: 'bell', open: 'knock', wake: 'pop', row: 'thud', blow: 'wind', taste: 'pop' };
// ── 읽어 주기. 돌려주는 것: 끝까지 갔는가
export async function read(t, b, en, { from = 0, one = false } = {}) {
  const B = await load(b), st = { auto: true }, t0 = performance.now(), run = { b, en: !!en, taps: 0, auto: true }; H.runs.push(run); F.V.preload('tale.' + b); Place.sleepToys(); J.dog.x = -400;
  for (let i = from; i < B.scenes.length;) { const r = await scene(t, B, i, en, st, run); if (one) return; i = r === 'prev' ? Math.max(0, i - 1) : i + 1; } run.sec = Math.round((performance.now() - t0) / 1000 * J.speed); run.auto = st.auto;
}
async function scene(t, B, i, en, st, run) {
  const Q = stageScene(B, i, en), { sc } = Q, tap = sc.tap, G = { reading: null, req: null, names: 0, done: 0, hold: false, want: null, quiet: 0 }; H.now = { b: B.id, i: i + 1, en, G, st };
  const word1 = (s, fast) => (en ? enSay(s, fast) : koSay(s)), ask = (q) => { G.req = q; V.tapped(); V.stop(); };
  // 그림 누르기: 읽던 문장은 끝까지 읽고 이름을 들려준다
  const spots = put(sc.spots.map((x) => [{ ko: x.ko, en: x.en, id: x.id, f: 'txt:' }, ...x.box, 1]), { en: () => en, dots: 3, before: async () => { G.names++; H.names++; try { if (G.reading) await G.reading; } catch (e) { /* 그만둠 */ } }, after: () => { G.names = 0; G.quiet = performance.now(); }, onTap: (e) => { Q.face('sit1'); if (G.want && G.want.has(e._W.ko)) { hit(); return false; } return true; } });
  let own = null; if (tap && !tap.list && !sc.spots.some((x) => x.ko === tap.k)) { const [x, y, w, h] = tap.at[0]; own = mk('button', 'bspot inbg', x, y, ''); own.style.width = F.pc(w); own.style.height = F.pc(h); own.setAttribute('aria-label', tap.k); own.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (G.want) hit(); }); }
  const elOf = (k) => spots.els.find((e) => e._W.ko === k) || own; let got = null;
  function hit() { if (!got) return; const f = got; got = null; f(); }
  Q.next.addEventListener('pointerdown', () => ask('next')); Q.prev.addEventListener('pointerdown', () => { if (i) ask('prev'); }); Q.again.addEventListener('pointerdown', () => ask('again'));
  let press = 0; Q.strip.addEventListener('pointerdown', (e) => { const s = e.target.closest('.ts'); if (!s || G.hold) return; V.tapped(); const w = e.target.closest('[data-w]'); let long = false; press = setTimeout(() => { if (!w) return; long = true; st.auto = false; const W = word(w.dataset.w); ask({ word: en ? 'en1:' + W.en : W.ko }); w.classList.add('held'); setTimeout(() => w.classList.remove('held'), 900); }, 500); const up = () => { clearTimeout(press); removeEventListener('pointerup', up); if (!long) { st.auto = false; ask({ line: +s.dataset.i }); } }; addEventListener('pointerup', up); });
  if (en) { const ga = mk('button', 'tga', 936, 648, '가'); ga.setAttribute('aria-label', '누르는 동안 우리말'); const off = () => { removeEventListener('pointerup', off); removeEventListener('pointercancel', off); if (!G.hold) return; G.hold = false; Q.fill(sc.en, true); ask({ back: 1 }); }; ga.addEventListener('pointerdown', (e) => { e.stopPropagation(); G.hold = true; ask({ ko: 1 }); Q.fill(sc.ko, false); addEventListener('pointerup', off); addEventListener('pointercancel', off); }); }
  const line = async (k, fast) => { Q.hi(k); Q.face(/!/.test(Q.T[k]) ? 'laugh' : 'sit1', 1); G.reading = V.say(word1(Q.T[k], fast)); await G.reading; G.reading = null; F.chk(t); }, calm = async () => { while (G.names && !G.req) await J.wait(.08, t); };
  const gap = (a) => J.wait(/^(깡충|엉금|영차|쑤욱|후우|냠냠|쿨쿨|Hop|Step|Pull|Yum|Zzz|Whoosh|Run|Pop)/.test(quote(Q.T[a + 1] || '')) ? .3 : REST, t);
  // 읽기 → 아이의 누름 → 3초 뒤 저절로(글 띠를 누른 적이 있으면 기다린다)
  let phase = 'read';
  for (;;) {
    const q = G.req; G.req = null; if (q === 'next' || q === 'prev') { spots.stop(); V.stop(); return q; } if (q === 'again') phase = 'read';
    if (q && q.line != null) { await line(q.line, true); if (!G.req) Q.hi(-1); G.quiet = performance.now(); if (phase === 'read') phase = 'tap'; continue; } if (q && q.word) { await F.say(q.word); G.quiet = performance.now(); if (phase === 'read') phase = 'tap'; continue; }
    if (q && q.ko) { for (const s of sc.ko) { if (!G.hold) break; await V.say(koSay(s)); F.chk(t); if (G.req) break; } while (G.hold && !G.req) await J.wait(.06, t); if (phase === 'read') phase = 'tap'; G.quiet = performance.now(); continue; } if (q && q.back) { G.quiet = performance.now(); continue; }
    if (phase === 'read') { await J.wait(.35, t); for (let k = 0; k < Q.T.length && !G.req; k++) { await line(k); if (G.req) break; await J.wait(.05, t); await calm(); if (!G.req) await gap(k); } if (G.req) continue; Q.hi(-1); phase = 'tap'; G.quiet = performance.now(); continue; }
    if (phase === 'tap' && tap && G.done < tap.n) {
      const k = tap.list ? tap.list[G.done] : tap.k, e = elOf(k); G.want = new Set([k]); glow(e, true); e.classList.add('twant'); F.expect(e); F.turn('me'); let idle = performance.now(), pressed = false, kn = 0; got = () => { pressed = true; }; F.snap(); if (!run.told) { run.told = true; guide(UI.taleTap); V.say(UI.taleTap); }
      while (!pressed && !G.req) { await J.wait(.06, t); if (V.busy() || G.names) idle = performance.now(); if ((performance.now() - idle) * J.speed > (kn ? 15000 : 6000)) { if (!kn++) { const b = e.getBoundingClientRect(), S = F.stage.getBoundingClientRect(), z = 1280 / S.width; F.nudge((b.x + b.width / 2 - S.x) * z, (b.y + b.height / 2 - S.y) * z); } guide(UI.taleTap); await V.say(UI.taleTap); F.chk(t); idle = performance.now(); } }
      guide(''); F.stopNudge(); G.want = null; got = null; delete e.dataset.want; glow(e, false); e.classList.remove('twant'); F.turn(''); if (!pressed) continue;
      G.done++; run.taps++; H.taps++; sfx(cue[tap.fx] || 'pop'); act(Q, tap, G.done); if (tap.fx === 'step') { const f = Q.fig(tap.k), m = f && f.parentNode.getScreenCTM(); if (m) e.style.left = F.pc(tap.at[0][0] + G.done * 78 * Math.abs(m.a) * 1280 / F.stage.getBoundingClientRect().width); } await F.say(tap.says ? (en ? 'en1:' + tap.ens[G.done - 1] : tap.says[G.done - 1]) : en ? 'en1:' + tap.en : tap.say); F.chk(t); G.quiet = performance.now(); continue;
    }
    phase = 'rest'; Q.next.classList.toggle('call', !st.auto); if (!st.auto) F.expect(Q.next); await J.wait(.1, t); if (V.busy() || G.names || G.hold) G.quiet = performance.now(); if (st.auto && (performance.now() - G.quiet) * J.speed > 3000) { spots.stop(); return 'next'; }
  }
}
// ── 끝 물음 둘. 틀리면 그 장면을 다시 보고 같이 답을 본다. 점수 없음
async function asks(t, b, en) {
  const B = await load(b), L = B.ask[en ? 'en' : 'ko']; F.clearUI(); room('bookroom'); await J.place(180, 650, t); await say(UI.taleAsk); F.chk(t);
  for (const q of L) {
    const s = en ? 'ens:' + q.q : q.q, show = async () => { F.clearUI(); room('bookroom'); await J.place(180, 650, t); guide(`<b${en ? ' class="en"' : ''}>${q.q}</b>`); const A = shuffle([0, 1]).map((k, i) => { const e = card('tag:' + q.f[k] + '|' + q.a[k], 560 + i * 330, 350, { w: 280, h: 300, cls: 'made' }); e._k = k; e.setAttribute('aria-label', q.a[k]); return e; }); return A; };
    let A = await show(), miss = 0; F.V.say(s); for (;;) { const good = A.find((x) => !x._k); F.expect(good); if (miss) glow(good, true); F.snap(); const e = await F.tapIdle(A, t, 7, () => F.V.say(s)); await F.say((en ? 'en1:' : '') + q.a[e._k]); F.chk(t); if (!e._k) { glow(good, false); sfx('spark'); e.classList.add('made2'); await J.show('laugh', .12, 0, t); await J.wait(.5, t); J.setSprite('sit0', .16); break; } miss++; say(UI.taleSee); await V.idle(); F.chk(t); const Q = stageScene(B, q.back - 1, en); [Q.prev, Q.again, Q.next].forEach((x) => x.remove()); for (let k = 0; k < Q.T.length; k++) { Q.hi(k); await V.say(en ? enSay(Q.T[k]) : koSay(Q.T[k])); F.chk(t); await J.wait(.3, t); } A = await show(); F.V.say(s); }
  }
}
// ── 끝: 책장에 꽂히고 발 도장, 영어 단추, 부모 한 줄
const cover = (b, title) => `<span class="tcv">${Art.html(`tale.${b}.1`)}<b>${title}</b></span>`;
async function shelve(t, b, layer) {
  const B = await load(b), w = S.words(), fresh = layer === 1 && B.words.filter((id) => K.WD.W[id] && !w.m[id]).slice(0, 4), first = !S.tale(b).ko; S.taleDone(b, layer); F.clearUI(); room('bookroom'); await J.place(210, 650, t); const e = mk('div', 'tbook big pop', 700, 330, cover(b, B.title)); say(UI.taleShelf); await J.wait(.8, t); const p = mk('div', 'pawst big', 900, 340, Art.html('paw')); p.style.zIndex = 880; sfx('thud'); await J.show('laugh', .12, 0, t); await V.idle(); F.chk(t); await J.wait(.6, t); J.setSprite('sit0', .16);
  if (fresh && fresh.length && first) { const C = fresh.map((id, i) => card(K.WD.W[id].f, 560 + i * 130, 590, { w: 112, tag: 'div', cls: 'made' })); await F.talk((guide(UI.taleWords), UI.taleWords), .8, t); leave(C); } leave(e, p); await J.wait(.4, t);
  J.show('wave', .16, 0, t); guide(''); const L = mk('div', 'pline', 760, 340, `<h3>엄마 아빠께</h3><p><b>오늘 들은 이야기</b><span>${B.title}${layer === 2 ? ' (영어로)' : ''}</span></p><p><b>집에서</b><span>${B.parent}</span></p>`), ok = mk('button', 'okb', 760, 620, '다 봤어요'); F.expect(ok); await F.tapOf([ok], t); L.remove();
}
// ── 셋째 겹, 같이 읽기: 장면마다 빈칸 하나. 낱말 카드 둘 가운데 고르거나(흉내 내는 말은) 그림을 눌러 채운다
export async function together(t, b) {
  const B = await load(b); J.dog.x = -400; const t0 = performance.now(), run = { b, l: 3 }; H.runs.push(run);
  for (let i = 0; i < B.scenes.length; i++) {
    const g = B.scenes[i].gap, Q = stageScene(B, i, false, { gap: g }), T = Q.T; [Q.prev, Q.again].forEach((x) => x.remove()); Q.next.style.display = 'none'; const ui = g.pic ? UI.taleGapPic : UI.taleGap; for (let k = 0; k < g.s; k++) { Q.hi(k); await V.say(koSay(T[k])); F.chk(t); await J.wait(.3, t); } Q.hi(g.s); let A, good;
    if (g.pic) { const [x, y, w, h] = g.at; good = mk('button', 'bspot inbg twant glow', x, y, ''); good.style.width = F.pc(w); good.style.height = F.pc(h); good.setAttribute('aria-label', g.pic); A = [good]; } else { A = shuffle([g.w, g.no]).map((k, q) => { const W = word(k), e = card(`tag:${W.f}|${k}`, 530 + q * 220, 222, { w: 184, h: 180, cls: 'made' }); e._w = k; e.setAttribute('aria-label', k); return e; }); good = A.find((e) => e._w === g.w); }
    if (i < 2 || g.pic) say(ui); let miss = 0; F.turn('me'); for (;;) { F.expect(good); if (miss > 1) glow(good, true); F.snap(); const e = await F.tapIdle(A, t, 6, () => say(ui)); if (e === good) break; miss++; F.wobble(e); await F.say(e._w); F.chk(t); }
    F.turn(''); guide(''); sfx('spark'); Q.face('laugh'); const u = Q.strip.querySelector('.tgap'); u.innerHTML = g.w; u.classList.add('full'); if (g.pic) { const f = Q.fig(g.pic); if (f) { f.classList.remove('tjoy1'); void f.getBoundingClientRect(); f.classList.add('tjoy1'); } good.remove(); } else leave(A); for (let k = g.s; k < T.length; k++) { Q.hi(k); await V.say(koSay(T[k])); F.chk(t); await J.wait(.35, t); } await J.wait(.8, t);
  } run.sec = Math.round((performance.now() - t0) / 1000 * J.speed);
}
// ── 넷째 겹, 내가 들려주기: 네 장면을 차례대로 놓고, 놓은 차례로 들려준다. rec = 따라 말하기가 켜져 있을 때의 녹음 칸(관문 7)
export async function retell(t, b, rec = null) {
  const B = await load(b), R = B.retell, t0 = performance.now(), run = { b, l: 4 }; H.runs.push(run); room('bookroom'); F.round('t-' + b, 1); const r = { m: 9, cards: R.map((x) => `tale.${b}.${x.s}`), say: UI.taleOrder }, c = makeCtx(t, r, 'alone', false); c.i = 0; c.n = 1; c.game = { id: 't-' + b }; await METHODS[9].run(c, r); await V.idle(); F.chk(t);
  F.clearUI(); say(UI.taleListen); await J.show('sit1', .14, 0, t); await V.idle(); F.chk(t); const clips = []; J.dog.x = -400;
  for (const x of R) { const Q = stageScene(B, x.s - 1, false); [Q.prev, Q.again, Q.next].forEach((e) => e.remove()); Q.fill([Q.T[x.i]], false); Q.hi(0); await V.say(koSay(Q.T[x.i])); F.chk(t); if (rec) clips.push(await rec(t, Q, Q.T[x.i])); else await J.wait(1, t); }
  if (rec && clips.some(Boolean)) for (const [k, x] of R.entries()) { if (!clips[k]) continue; const Q = stageScene(B, x.s - 1, false); [Q.prev, Q.again, Q.next].forEach((e) => e.remove()); Q.fill([Q.T[x.i]], false); Q.hi(0); Q.face('laugh', 2); await clips[k].play(t); clips[k] = null; }
  run.sec = Math.round((performance.now() - t0) / 1000 * J.speed);
}
// 한 권을 겹에 맞게 처음부터 끝까지
export async function tellBook(t, b, layer) { F.clearUI(); if (layer <= 2) { await read(t, b, layer === 2); await asks(t, b, layer === 2); } else if (layer === 3) await together(t, b); else await retell(t, b, S.get().echo ? taleRec : null); await shelve(t, b, layer); window.__tale = { b, layer, ...H.runs.at(-1) }; }
// 다섯째 날 하루 끝에: 「책방에 가서 이야기 들을까?」
export async function offerTale(t, x) { const B = await load(x.book); F.clearUI(); await J.place(270, 650, t); mk('div', 'tbook mid pop', 780, 280, cover(x.book, B.title)); const y = mk('button', 'endbtn2 yes', 640, 560, UI.yes), n = mk('button', 'endbtn2', 930, 560, UI.later); say(UI.taleOffer); F.expect(n); const e = await F.tapIdle([y, n], t, 8, () => say(UI.taleOffer)); F.clearUI(); return e === y; }
// ── 책장
export async function tales(t, { b, lang, l, go }) {
  await IDX; const open = S.talesOpen(); if (b && (open.includes(+b) || S.DAY) && +b <= S.READY.tales) { back(() => { V.stop(); go('tales/'); }); await tellBook(t, +b, +l || (lang === 'en' ? 2 : 1)); return go('tales/'); }
  room('bookroom'); back(go); J.dog.x = -300; const I = await IDX, now = S.taleNow(); mk('div', 'tshelf', 640, 344, ''); mk('div', 'tshelf', 640, 640, ''); let p = 0; const last = Math.ceil(open.length / 6) - 1, [a, z] = arrows(400); say(UI.talePick);
  for (;;) {
    a.style.display = p ? '' : 'none'; z.style.display = p < last ? '' : 'none'; const C = open.slice(p * 6, p * 6 + 6).map((n, i) => { const e = mk('button', 'tbook pop' + (now && now.book === n ? ' hopn' : ''), 320 + (i % 3) * 320, i < 3 ? 236 : 532, cover(n, I.books[n - 1].title) + (S.tale(n).ko || S.tale(n).en ? `<i class="tpaw">${Art.html('paw')}</i>` : '')); e._n = n; e.dataset.b = n; e.setAttribute('aria-label', I.books[n - 1].title); return e; });
    const e = await F.tapIdle([...C, a, z], t, 12, () => say(UI.talePick)); C.forEach((x) => x !== e && x.remove()); if (e === a || e === z) { p += e === a ? -1 : 1; e.isConnected && C.forEach((x) => x.remove()); continue; } sfx('paper'); C.forEach((x) => x.remove());
    // 책이 펴지고: 우리말로 · 영어로(우리말로 끝까지 들은 책만). 그 주가 되면 같이 읽기 · 내가 들려주기도
    const n = e._n, T = S.tale(n), wk = S.taleWeek(), due = (q) => T.l[q] || K.WD.S.weeks.some((x) => x.week <= wk && x.books.some((y) => y.book === n && y.layer === q)), big = mk('div', 'tbook big pop', 640, 300, cover(n, I.books[n - 1].title)), O = [[1, '우리말로', ''], [2, '영어로', T.ko ? ' blue' : ' blue dim'], ...(due(3) && T.ko ? [[3, '같이 읽기', ' green']] : []), ...(due(4) && T.ko ? [[4, '내가 들려주기', ' green']] : [])], X = O.map(([q, s, c2], i) => { const y = mk('button', 'endbtn2 tw' + c2, 640 + (i - (O.length - 1) / 2) * 270, 590, s); y._q = q; return y; }), cl = mk('button', 'tclose', 1010, 140, ICO.prev); cl.setAttribute('aria-label', '책장으로');
    say(T.ko ? UI.taleHow : UI.taleKo); if (now && now.book === n && (now.layer === 1 || T.ko)) glow(X.find((x) => x._q === now.layer) || X[0], true); let go2 = 0; for (;;) { const y = await F.tapIdle([...X, cl], t, 10, () => say(T.ko ? UI.taleHow : UI.taleKo)); if (y === cl) break; if (y.classList.contains('dim')) { F.wobble(y); glow(X[0], true); say(UI.taleKo); continue; } go2 = y._q; break; } if (go2) return go('tales/', `b=${n}` + (go2 === 2 ? '&lang=en' : go2 > 2 ? '&l=' + go2 : '')); [big, cl, ...X].forEach((x) => x.remove()); say(UI.talePick); pop(big);
  }
}
// ── 어른용: 스무 권 목록과 만든 권의 그림 · 두 말의 글 · 누를 것
export async function labTales(t) {
  F.clearUI(); Place.show('living', { weather: 'sunny' }); Place.sleepToys(); J.dog.x = -300; guide(''); const I = await IDX, D = {}; for (const b of I.made) D[b] = await load(b); const P = mk('div', 'psheet', 640, 392, `<div class="pin"><h2>옛이야기 모두 보기</h2><p>만드는 사람이 보는 화면이에요. 문장을 누르면 그 문장이 들려요. 그림은 코드로 그린 임시 그림이에요.</p>${I.books.map((x) => { const B = D[x.id]; return `<section class="ltale"><h3>${x.id}권 ${x.title} <span>${x.week}주부터${B ? '' : ' · 대본 없음'}</span></h3>${B ? `<div class="lsc">${B.scenes.map((s, i) => `<div><div class="limg">${Art.html(s.art)}</div><p>${s.ko.map((q, k) => `<button type="button" class="ltx" data-b="${x.id}" data-s="${i}" data-k="${k}">${esc(q)}</button>`).join(' ')}</p><p class="en">${s.en.map((q, k) => `<button type="button" class="ltx" data-b="${x.id}" data-s="${i}" data-k="${k}" data-en="1">${esc(q)}</button>`).join(' ')}</p><p class="lsp">누르면 이름: ${s.spots.map((q) => q.ko).join(' · ')}${s.tap ? ` / 아이의 누름: ${s.tap.k || s.tap.list.join(' → ')}${s.tap.n > 1 && !s.tap.list ? ' ' + s.tap.n + '번' : ''}` : ''}</p></div>`).join('')}</div><p>물음: ${[...B.ask.ko, ...B.ask.en].map((q) => `${q.q} (${q.a.join(' / ')})`).join(' · ')}</p><p>부모 한 줄: ${B.parent}</p>` : ''}</section>`; }).join('')}</div>`);
  P.addEventListener('click', (e) => { const q = e.target.closest('.ltx'); if (!q) return; const d = q.dataset, s = D[d.b].scenes[d.s]; V.tapped(); V.stop(); F.say(d.en ? enSay(s.en[d.k]) : koSay(s.ko[d.k])); }); for (;;) await J.wait(30, t);
}
export const taleSay = koSay;
// 한 권에서 나오는 말 모두(목소리 목록이 쓴다)
export const lines = (B) => [...B.scenes.flatMap((s) => [...s.ko.map(koSay), ...s.en.flatMap((x) => [enSay(x), enSay(x, true)]), ...s.spots.flatMap((q) => [q.ko, 'en1:' + q.en]), ...(s.tap ? [...(s.tap.says || [s.tap.say]), ...(s.tap.ens || [s.tap.en]).map((x) => 'en1:' + x)] : []), ...(s.gap && s.gap.no ? [s.gap.w, s.gap.no] : [])]), ...B.ask.ko.flatMap((q) => [q.q, ...q.a]), ...B.ask.en.flatMap((q) => ['ens:' + q.q, ...q.a.map((x) => 'en1:' + x)])];
