// 박자(2단계) · 빠르기와 크기(3단계). 판의 kind 가 beat · tempo · dyn · loud 인 것들. 두드리기(15) · 소리 듣고 고르기(13) · 조림이 가르치기(20)가 여기로 넘어온다
//   보는 것은 차례(쿵인가 짝인가 · 큰 북인가 작은 북인가)와 치는 사이(빠르기)뿐이다. 박에 딱 맞았는지, 얼마나 세게 눌렀는지는 재지 않는다
//   못 채우면 「같이 해 보자」 하고 빛나는 판을 조림이와 한 번 더, 세 번째에는 그냥 넘어간다
import { F, J, V, lay, put, card, plate, glow, leave, hopEl, DOG, art, wordOf, Tone, paw, mine, todo, toPage, LETS, AUTO } from './core.js';
import { sing } from '../sound/song.js';
const BEAT = 60 / 88, WORD = { k: 'w.kung', j: 'w.jjak', loud: 'loud', soft: 'soft' }, isR = (x) => x === 'r', X = 796;
// 소리를 내는 동안 말하는 중으로 걸어 둔다(누르면 말처럼 끊기고, 여섯 초 시계가 선다). 끊겼으면 over() 가 참
function hold(sec, t) { const x = V.ctx(), p = x ? V.playBuf(x.createBuffer(1, Math.ceil(x.sampleRate * sec), x.sampleRate)) : J.wait(sec, t); let done = false; p.then(() => { done = true; }, () => { done = true; }); return () => done; }
// 한 마디. each(무엇, 몇째) 를 박마다 부른다. 끊기면 false
export async function bar(seq, t, each, beat = BEAT) { const over = hold(beat * seq.length, t); for (const [i, x] of seq.entries()) { if (over()) return false; each(x, i); await J.wait(beat, t); } return true; }
const hitAnim = (e) => { e.classList.remove('hitt'); void e.offsetWidth; e.classList.add('hitt'); }, lit = (e) => { e.classList.remove('beat'); void e.offsetWidth; e.classList.add('beat'); };
// 악기 위에 잠깐 뜨는 글자(쿵 · 짝)
const flyWord = (e, k) => { const p = plate(e._x, e._y - 224, WORD[k], { cls: 'floatw', max: 60 }); if (p) setTimeout(() => p.remove(), 520 / J.speed); };
// 악기 둘이 나란히. 왼쪽이 쿵(큰 북), 오른쪽이 짝(작은 북). 저마다 화면 너비의 25% 보다 크다
function pair(insts, o = {}) {
  const ks = Object.keys(insts), B = ks.map((k, i) => { const e = card(art(insts[k]), [566, 1012][i], o.y || 400, { w: o.w || 372, cls: 'ainst', big: true, tag: o.tag, text: k.length > 1 ? wordOf(k) : '' }); e._k = k; e._i = insts[k]; e.dataset.inst = insts[k]; return e; });
  return { B, of: (k) => B.find((e) => e._k === k), strike(e, word) { Tone.inst(e._i); hitAnim(e); if (word) flyWord(e, e._k); } };
}
// 조림이 발로 한 마디를 친다. 쉼에서는 두 발을 든다
async function jorimBar(t, seq, D, { word = true, glowing } = {}) {
  const p = paw(D.B[0]._x + 40, D.B[0]._y - 20); p.el.style.opacity = 0;
  try { return await bar(seq, t, (x) => { if (isR(x)) { p.el.style.opacity = 0; J.setSprite('wave', .08); return; } const e = D.of(x); p.el.style.opacity = 1; J.setSprite('sit0', .08); J.dog.s = .1; p.hit(e._x + 40, e._y - 20); D.strike(e, word); if (glowing) lit(e); }); } finally { p.remove(); J.setSprite('sit0', .1); }
}
const listenHits = (B, fn) => { const H = B.map((e) => { const h = (ev) => { ev.stopPropagation(); ev.preventDefault(); fn(e); }; e.addEventListener('pointerdown', h); return [e, h]; }); return () => H.forEach(([e, h]) => e.removeEventListener('pointerdown', h)); };
const same = (hits, want) => want.reduce((n, x, i) => n + (hits[i] === x ? 1 : 0), 0);
const middle = (e) => toPage([e._x, e._y]), other = (B, e) => B.find((x) => x !== e) || e;

// 따라 치기: 아이의 빠르기로. 칠 것이 차례로 빛나고(glowing), 쉼에서는 아무것도 빛나지 않고 조림이가 발을 든다
async function echoTurn(c, seq, D, glowing, helper) {
  const { t } = c, want = seq.filter((x) => !isR(x)), hits = []; let i = 0, rest = false, idle = 0, done = null; const fin = new Promise((r) => { done = r; });
  const step = async () => { while (i < seq.length && isR(seq[i])) { rest = true; J.setSprite('wave', .08); await J.wait(BEAT, t); i++; } rest = false; J.setSprite('sit0', .1); if (i >= seq.length) return done(); const e = D.of(seq[i]); if (glowing) { D.B.forEach((x) => glow(x, x === e)); if (helper) F.nudge(e._x, e._y); } };
  const strike = (e) => { if (i >= seq.length) return; D.strike(e, true); F.stopNudge(); if (rest) return; hits.push(e._k); i++; rest = true; step().catch(() => {}); };
  const off = mine(D.B), un = listenHits(D.B, strike), offI = F.idler(t, 6, () => { if (++idle > 1) return done(); c.again(); if (i < seq.length && !isR(seq[i])) hopEl(D.of(seq[i])); });
  todo({ kind: 'beat', pts: () => [middle(D.of(isR(seq[i]) || !seq[i] ? want[0] : seq[i]))], due: () => (!rest && i < seq.length && !isR(seq[i]) ? 'e' + i : ''), rest: () => (rest && i < seq.length && isR(seq[i]) ? 'r' + i : ''), wrong: () => middle(other(D.B, D.of(isR(seq[i]) || !seq[i] ? want[0] : seq[i]))) });
  const dead = setInterval(() => { if (t !== J.seq) done(); }, 200);
  try { await step(); if (AUTO()) for (const x of want) { while (rest) await J.wait(.05, t); strike(D.of(x)); await J.wait(.05, t); } await fin; F.chk(t); } finally { clearInterval(dead); off(); un(); offI(); todo(null); F.stopNudge(); D.B.forEach((x) => glow(x, false)); }
  await J.wait(.25, t); return same(hits, want);
}
// 노래에 맞춰: 줄마다 한 마디를 되풀이한다. 그 줄에서 친 차례를 보고, 박을 따라 친 아이가 한 번 더 친 것 때문에 밀리지 않게 박 가까이에서 친 것도 함께 보아 나은 쪽을 센다
async function alongTurn(c, r, D, { glowing, helper, demo, line }) {
  const { t } = c, L = []; let cur = null; const p = helper || demo ? paw(D.B[0]._x + 40, D.B[0]._y - 20) : null, off = demo ? () => {} : mine(D.B);
  const pos = () => (cur ? (performance.now() - cur.at) * J.speed / 1000 / cur.beat : -1), strike = (e) => { D.strike(e, false); if (cur) cur.hits.push([e._k, pos()]); };
  const un = demo ? () => {} : listenHits(D.B, strike), now = () => { const q = pos(), b = Math.floor(q + .02), s = cur && cur.seq[b]; return cur && s ? { s, b, q: q - b } : null; };
  if (!demo) todo({ kind: 'beat', pts: () => { const n = now(); return [middle(D.of(n && !isR(n.s) ? n.s : D.B[0]._k))]; }, due: () => { const n = now(); return n && !isR(n.s) && n.q < .5 ? cur.n + ':' + n.b : ''; }, rest: () => { const n = now(); return n && isR(n.s) && n.q > .4 && n.q < .7 ? 'r' + cur.n + ':' + n.b : ''; }, wrong: () => { const n = now(); return middle(other(D.B, D.of(n && !isR(n.s) ? n.s : D.B[0]._k))); } });
  try {
    await sing(r.song, t, { lines: r.lines, x: X, on: {
      tune: (n, l, sec) => { cur = { n, at: performance.now(), beat: sec / 4, hits: [], seq: line(L.length) }; L.push(cur); },
      beat: (b) => { const x = cur.seq[b]; if (isR(x)) { J.setSprite('wave', .08); if (p) p.el.style.opacity = 0; return; } const e = D.of(x); J.setSprite('sit0', .08); if (glowing) { lit(e); D.B.forEach((o) => glow(o, o === e)); } if (p) { p.el.style.opacity = 1; p.hit(e._x + 40, e._y - 20); if (demo) D.strike(e, false); else { hitAnim(e); Tone.inst(e._i); } J.dog.s = .1; } if (AUTO() && !demo) strike(e); },
      end: () => { cur = null; D.B.forEach((e) => glow(e, false)); } } });
  } finally { cur = null; off(); un(); if (p) p.remove(); todo(null); D.B.forEach((e) => glow(e, false)); J.setSprite('sit0', .1); }
  return L;
}
const beatScore = (L) => L.reduce((n, l) => { const want = l.seq.filter((x) => !isR(x)), H = l.hits.filter(([, q]) => { const b = Math.floor(q); return !(isR(l.seq[b]) && q - b > .35 && q - b < .75); }); const near = l.seq.reduce((m, x, b) => { if (isR(x)) return m; const N = H.filter(([, q]) => Math.abs(q - b) < .45); return m + (N.length && N.every(([k]) => k === x) ? 1 : 0); }, 0); return n + Math.max(same(H.map(([k]) => k), want), near); }, 0);

// 한 판의 흐름: 처음 → 못 채우면 한 번 더(빛나는 판, 조림이와) → 그다음은 넘어간다
async function twice(c, first, again, why = LETS) { let ok = await first(); c.ok = ok; if (!ok && !c.demo && !c.once) { c.misses++; F.miss('drum'); await c.talk(why); if (why !== LETS) await c.talk(LETS); ok = await again(); if (!ok) c.misses++; } await c.right(true); }

// ── 15 kind: beat · dyn
export async function rhythm(c, r) {
  const { t } = c, dyn = r.kind === 'dyn', seq = dyn ? r.seq : [...r.pattern], insts = r.insts, glowing = /glow/.test(r.mode); await J.place(...DOG.left, t); const D = pair(insts); await c.tellAll(); if (AUTO()) F.snap();
  if (/^echo/.test(r.mode)) {
    const total = seq.filter((x) => !isR(x)).length, need = Math.min(r.need, total);
    const go = async (g, helper) => { await jorimBar(t, seq, D, { glowing: g }); await J.wait(.35, t); if (c.demo) { await c.talk('이제 네 차례'); await jorimBar(t, seq, D, { glowing: true }); return true; } await c.talk('이제 네 차례'); c.line = r.say; return await echoTurn(c, seq, D, g, helper) >= need; };
    await twice(c, () => go(glowing, c.mode === 'together'), () => go(true, true));
  } else {
    const line = dyn ? (i) => Array(4).fill(seq[i % seq.length]) : () => seq, per = seq.filter((x) => !isR(x)).length, n = r.lines.length, need = dyn ? r.need : Math.min(r.need, Math.ceil(per * n * .75));
    const go = async (o) => { const L = await alongTurn(c, r, D, { ...o, line, demo: c.demo }); if (c.demo) return true; if (!dyn) return beatScore(L) >= need; return L.filter((l) => { const a = l.hits.filter(([k]) => k === l.seq[0]).length; return a > 0 && l.hits.length - a <= a; }).length >= need; };
    await twice(c, () => go({ glowing, helper: c.mode === 'together' }), () => go({ glowing: true, helper: true }));
  }
  leave(D.B);
}
// ── 15 kind: tempo. 줄마다 친 것이 need 의 반을 넘고, 치는 사이의 가운데 값이 한 박의 0.6~1.5배면 된 것. 줄이 다 되어야 한다
export async function tempo(c, r) {
  const { t } = c, I = (await J.place(...DOG.left, t), card(art(r.inst), 740, 398, { w: 470, cls: 'ainst', big: true })); I.dataset.inst = r.inst; await c.tellAll(); if (AUTO()) F.snap();
  const once = async (glowing, helper) => {
    const L = []; let cur = null; const p = helper || c.demo ? paw(830, 388) : null, off = c.demo ? null : mine(I), strike = () => { Tone.inst(r.inst); hitAnim(I); if (cur && !c.demo) cur.hits.push((performance.now() - cur.at) * J.speed / 1000); }, un = c.demo ? null : listenHits([I], strike);
    if (!c.demo) todo({ kind: 'tempo', pts: () => [toPage([740, 398])], beat: () => (cur ? cur.beat / J.speed : 0), line: () => (cur ? L.length : 0), t0: () => (cur ? cur.at : 0) });
    try { await sing(r.song, t, { lines: r.lines, scales: r.scales, x: X, on: { tune: (n, l, sec, k) => { cur = { at: performance.now(), beat: sec / 4, hits: [], k }; L.push(cur); if (AUTO() && !c.demo) for (let i = 0; i < 4; i++) cur.hits.push(i * cur.beat); }, beat: () => { if (glowing) lit(I); J.dog.s = .07; if (p) { p.hit(); J.dog.s = .12; if (c.demo) strike(); else { hitAnim(I); Tone.inst(r.inst); } } if (AUTO() && !c.demo) { Tone.inst(r.inst); hitAnim(I); } }, end: () => { cur = null; } } }); } finally { cur = null; if (off) off(); if (un) un(); if (p) p.remove(); todo(null); }
    return c.demo || L.every((l) => { const g = l.hits.slice(1).map((x, i) => x - l.hits[i]).sort((a, b) => a - b), m = g.length ? g[Math.floor((g.length - 1) / 2)] : 0; return l.hits.length > r.need / 2 && m >= l.beat * .6 && m <= l.beat * 1.5; });
  };
  const S = r.scales || [], why = r.mode === 'change' && S.length > 1 ? (S[1] > S[0] ? '노래가 빨라졌어' : '노래가 느려졌어') : LETS; await twice(c, () => once(r.mode === 'glow', c.mode === 'together'), () => once(true, true), why); leave(I);
}
// ── 13 의 소리: 한 마디 · 노래 도막 · 북 네 번
export const heard = (r, t) => (r.kind === 'beat' ? bar([...r.pattern], t, (x) => { if (!isR(x)) { Tone.inst(r.insts[x]); J.dog.s = .06; } }) : r.kind === 'tempo' ? sing(r.song, t, { lines: r.lines, scale: r.scale }) : bar([0, 1, 2, 3], t, () => { Tone.inst(r.inst); J.dog.s = r.level === 'loud' ? .12 : .04; }));
const READ = { k: 'w.kung', j: 'w.jjak', r: 'w.rest' }, readOf = (p) => [...p].map((x) => wordOf(READ[x])).join(' ');
export const patCard = (p, P) => { const e = card('art.pat.' + p, P.x, P.y, { w: 400, h: 190, text: readOf(p), cls: 'patc' }); e.setAttribute('aria-label', readOf(p)); return e; };
// ── 20 kind: beat · tempo · dyn. 조림이가 치는 것을 보고 끄덕 · 도리도리
export async function judge(c, r) {
  const { t } = c; await J.place(...DOG.left, t); let D = null, I = null, act, end;
  if (r.kind === 'beat') {
    D = pair(r.insts, { y: 276, w: 262, tag: 'div' }); end = r.right ? '응, 맞게 쳤어' : '아니, 다르게 쳤어';
    act = async () => { await bar([...r.pattern], t, (x) => { if (!isR(x)) { D.strike(D.of(x), false); lit(D.of(x)); } }); await J.wait(.4, t); await c.talk('조림이 차례'); await jorimBar(t, [...r.jorim], D, { word: false }); await J.wait(.4, t); };
  } else {
    I = card(art(r.inst), X, 286, { w: 290, tag: 'div', cls: 'ainst' }); I.dataset.inst = r.inst; const strike = (p) => { p.hit(); Tone.inst(r.inst); hitAnim(I); J.dog.s = .1; };
    if (r.kind === 'dyn') { end = r.right ? '응, 작게 쳤어' : '아니, 크게 쳤어'; act = async () => { const p = paw(X + 50, 276); try { await bar([0, 1, 2, 3], t, () => strike(p)); } finally { p.remove(); } await J.wait(.4, t); }; }
    else { end = r.jorim === 'same' ? '응, 노래에 맞게 쳤어' : r.jorim === 'fast' ? '아니, 너무 빨랐어' : '아니, 너무 느렸어'; act = async () => { const p = paw(X + 50, 276); let half = 0; try { await sing(r.song, t, { lines: r.lines || [1, 2], x: X, on: { tune: (n, l, sec) => { half = sec / 8; }, beat: (b) => { if (r.jorim === 'slow' && b % 2) return; strike(p); if (r.jorim === 'fast') J.wait(half, t).then(() => strike(p)).catch(() => {}); } } }); } finally { p.remove(); } await J.wait(.5, t); }; }
  }
  await c.enter(); await act();
  const P = lay([352, 1240, 452, 642], 2, { w: 188, gap: 170 }), B = ['yes', 'no'].map((k, i) => { const e = put(art(k), P[i], { cls: 'inn', word: false }); e._k = k; e.setAttribute('aria-label', k === 'yes' ? '끄덕' : '도리도리'); return e; }), R = B.find((e) => e._k === r.ans); await c.ask();
  for (;;) { const e = await c.pick(B, R); if (e === R) break; await c.wrong(); if (c.once) break; await act(); c.again(); }
  glow(R, true); await c.talk(end, .4); await c.right(); leave(B, I || D.B);
}
