// 읽기 칸(2 · 3단계) — 글자 조립 · 받침 끼우기 · 낱말 읽기 · 통낱말 · 마디 북 · 문장 읽기 · 문장 만들기
//   syllCell · batchimCell · beatCell · orderCell   스스로 끝까지 노는 칸      readRounds · sightRounds · sentRounds   고르기 판들(two.js 의 round 가 놀린다)
//   readOut(딱지, 열쇠)  말이 나는 동안 글자가 하나씩 빛난다     slowOut(t, 딱지)  한 글자씩 천천히(조림이 귀)     band(글, y) 문장 띠
import { F, J, V, N, kit, say, rest, pic, kcard, lcard, tcard, syllOn, hot, FACES, KEY, LINES, T, lenOf, glow, sfx, tap, again, leave, shuffle, split, soundOf, move, pop, style, method, wobble } from '../ko.js';
import { round } from './two.js';
style(`.kframe{border-radius:3cqw;background:#fffdf6;box-shadow:inset 0 0 0 .55cqw #ffd9a8,0 .7cqw 0 rgba(120,90,40,.16);pointer-events:none;z-index:2}.kslot{border-radius:50%;border:.4cqw dashed #e0b98a;background:rgba(255,240,214,.6);pointer-events:none;z-index:3}.kslot.sq{border-radius:1.8cqw}.kslot.now{border-color:#ff9a3d;animation:khot .85s ease-in-out infinite alternate}.kghost{opacity:.16;pointer-events:none;z-index:3}.kghost svg{width:100%;overflow:visible}.ktx.said i{color:#ef6f5a}.ktx .mini{height:86%;aspect-ratio:1;display:grid;place-items:center;margin-right:.1em}.ktx .mini .art{width:100%!important}`);
const X = 796, MODE = ['demo', 'together', 'alone', 'alone', 'alone', 'alone', 'alone', 'alone'];
const mkb = (cls, x, y, w, h = w, html = '') => { const e = F.mk('div', cls, x, y, html); e.style.width = F.pc(w); e.style.height = h / 7.2 + '%'; e._x = x; e._y = y; return e; };
const fly = async (e, x, y, k, t) => { const [a, b] = [e._x, e._y]; e.style.zIndex = 870; e.style.transformOrigin = '0 0'; await J.tween(.45, (p) => { const q = p * p * (3 - 2 * p); move(e, a + (x - a) * q, b + (y - b) * q); e.style.scale = 1 + (k - 1) * q; }, t); };
export async function readOut(card, key) { const n = card.querySelectorAll('i').length || 1, ms = lenOf(key) * 1000 / J.speed * .86 / n, T0 = []; for (let i = 0; i < n; i++) T0.push(setTimeout(() => syllOn(card, i), i * ms)); try { await say(key); } finally { T0.forEach(clearTimeout); syllOn(card, -1); } }
export async function slowOut(t, card, text) { for (const [i, ch] of [...text].entries()) { syllOn(card, i); await say(KEY[ch]); F.chk(t); await J.wait(.22, t); } syllOn(card, -1); }
// 문장 띠: 낱말마다 딱지 하나. 말이 나는 동안 낱말이 차례로 빛난다
export function band(text, y = 206, h0 = 100, max = 850, cx = X) { const L = text.split(' '), gp = max > 900 ? 6 : 18, k = L.reduce((a, w) => a + w.length * .72 + .4, 0), h = Math.min(h0, (max - (L.length - 1) * gp) / k), W = L.map((w) => w.length * h * .72 + h * .4), all = W.reduce((a, b) => a + b, 0) + (L.length - 1) * gp; let x = cx - all / 2; return L.map((w, i) => { const e = tcard(w, x + W[i] / 2, y, { w: W[i], h, tag: 'div', z: 790 }); x += W[i] + gp; pop(e); return e; }); }
export async function bandOut(L, key) { const n = L.reduce((a, e) => a + e.textContent.length, 0), ms = lenOf(key) * 1000 / J.speed * .9 / n, S = []; let k = 0; L.forEach((e) => { S.push(setTimeout(() => { L.forEach((o) => o.classList.toggle('said', o === e)); }, k * ms)); k += e.textContent.length; }); try { await say(key); } finally { S.forEach(clearTimeout); L.forEach((o) => o.classList.remove('said')); } }

// 조각 고르기: 맞는 조각이 나올 때까지. 틀리면 그 조각의 소리를 들려주고 제자리로
async function choose(t, P, good, spots, sayIt, demo) {
  let miss = 0; for (;;) {
    if (demo) { await F.showTap(good._x, good._y, t); return miss; } if (miss > 1) { glow(good, true); F.nudge(good._x, good._y); } F.expect(good); const e = (await F.grab(P, P, spots, t, () => { sayIt(); if (miss) F.nudge(good._x, good._y); })).item; glow(good, false); if (e === good || e.dataset.ch === good.dataset.ch) return miss;
    miss++; wobble(e); await Promise.all([J.hmm(t), say('fb.this', e._say)]); F.chk(t); await rest(t); }
}
const showWord = async (t, word, x = 1108, y = 300) => { const f = FACES[word]; if (!f) return null; const e = kcard(f, x, y, { w: 236, h: 280, word, tag: 'div' }); pop(e); if (KEY[word]) await say(KEY[word]); F.chk(t); return e; };

export async function syllCell(t, cell, c, dots) {
  const S = cell.items.sylls, quiet = 'ㅐㅔ'.includes(cell.items.vowel || split(S[0].text).v), n = S.length + 2, CH = [...new Set(S.map((s) => split(s.text).c))], first = (cell.first_time || []).length; dots(0, n); await J.place(...kit.DOG.left, t);
  for (const [i, s] of S.entries()) {
    F.round(cell.id, i + 1); F.turn('jo'); const { c: C0, v: V0 } = split(s.text), down = 'ㅗㅛㅜㅠㅡ'.includes(V0), cx = 700, cy = 306, fr = mkb('kframe', cx, cy, 330), gh = mkb('kghost', cx, cy, 250, 250, lcard(s.text, -900, -900, { w: 250 }).querySelector('svg').outerHTML), s1 = mkb('kslot', down ? cx : cx - 74, down ? cy - 72 : cy, 136), s2 = mkb('kslot', down ? cx : cx + 78, down ? cy + 76 : cy, 136);
    F.ui.querySelectorAll('.klt').forEach((e) => e._x < 0 && e.remove()); const o = shuffle((CH.length > 1 ? CH : [...'ㄱㄴㅁㅅ']).filter((x) => x !== C0))[0], P = shuffle([C0, o, V0]).map((ch, k) => { const e = lcard(ch, X - 220 + k * 220, 592, { w: 170 }); e._say = soundOf(ch); pop(e); return e; }), at = (ch) => P.find((e) => e.dataset.ch === ch), A = at(C0), B = at(V0), tell = () => say(KEY[s.text] || s.say); await J.wait(.35, t);
    await tell(); F.chk(t); await rest(t); const demo = !i && first;
    for (const [e, sl, sd] of [[A, s1, soundOf(C0)], [B, s2, soundOf(V0)]]) { sl.classList.add('now'); c.tries += await choose(t, P.filter((x) => !x._in), e, [s1, s2], tell, demo); sl.classList.remove('now'); e._in = 1; e.style.pointerEvents = 'none'; sfx('click'); await fly(e, sl._x, sl._y, .8, t); await say(sd); F.chk(t); await J.wait(.2, t); }
    at(o).classList.add('off'); await J.wait(.2, t); F.turn('jo', 'bright'); await J.tween(.4, (p) => { move(A, s1._x + (cx - s1._x) * p * .35, s1._y + (cy - s1._y) * p * .35); move(B, s2._x + (cx - s2._x) * p * .35, s2._y + (cy - s2._y) * p * .35); }, t); [A, B, s1, s2, gh, fr].forEach((e) => e.remove()); const w = lcard(s.text, cx, cy, { w: 330, tag: 'div' }); again(w, 'kbeat'); J.sparks(cx, cy - 170); sfx('spark'); await say(KEY[s.text] || s.say); F.chk(t); await rest(t);
    const k = s.word ? await showWord(t, s.word) : null; await J.good(t); dots(i + 1, n); leave(w, P, k ? [k] : []); await J.wait(.5, t);
  }
  // 글자 소리를 듣고 글자 카드에서 고르기. ㅐ 와 ㅔ 는 소리로 가리지 않는다: 낱말 그림을 보고 그 첫 글자를 찾는다
  const L = shuffle(S.filter((s) => !quiet || s.word)), it = (s) => ({ ch: s.text, name: KEY[s.text] || s.say, id: s.text }), R = [0, 1].map((i) => { const a = L[i % L.length], O = shuffle(S.filter((s) => s !== a && s.text !== a.text)); return { m: quiet ? 'listen' : method(cell.methods[1]), mode: 'alone', a: it(a), b: it(O[0]), d: N > 2 ? it(O[1]) : null, q: quiet ? KEY[a.word] : KEY[a.text] || a.say, big: N > 2 ? 250 : 300, ids: [a.text, O[0].text], top: quiet ? () => { const e = kcard(FACES[a.word], X, 232, { w: 206, h: 210, word: a.word, tag: 'div' }); pop(e); return [e]; } : null }; });
  window.__ko.R.push(...R); for (const [i, r] of R.entries()) { F.round(cell.id, S.length + i + 1); c.tries += await round(t, r, c); dots(S.length + i + 1, n); }
}

export async function batchimCell(t, cell, c, dots) {
  const I = cell.items, n = I.makes.length + 2, near = { ㄴ: 'ㄹ', ㄹ: 'ㄴ', ㅁ: 'ㅂ', ㅂ: 'ㅁ', ㄱ: '', ㅇ: '', ㅅ: '' }; dots(0, n); await J.place(...kit.DOG.left, t);
  for (const [i, m] of I.makes.entries()) {
    F.round(cell.id, i + 1); F.turn('jo'); const cx = 700, cy = 306, fr = mkb('kframe', cx, cy, 330, 350), B = lcard(m.base, cx, cy - 58, { w: 208, tag: 'div', z: 4 }), sl = mkb('kslot sq', cx, cy + 106, 200, 104), O = shuffle([...'ㄴㄹㅁㅇㄱㅂㅅ'].filter((x) => x !== I.b && !near[I.b].includes(x))).slice(0, 2), P = shuffle([I.b, ...O]).map((ch, k) => { const e = lcard(ch, X - 220 + k * 220, 604, { w: 156 }); e._say = LINES.some((l) => l.id === 'bn.' + ch) ? 'bn.' + ch : 'ln.' + ch; e.querySelector('.aword').dataset.word = (LINES.find((l) => l.id === e._say) || { text: ch }).text; pop(e); return e; }), good = P.find((e) => e.dataset.ch === I.b); pop(B);
    await J.wait(.3, t); await say('gl.' + m.base); F.chk(t); await rest(t); const tell = () => say('gl.' + m.text); await tell(); F.chk(t); await rest(t); sl.classList.add('now'); c.tries += await choose(t, P, good, [sl], tell, !i); sl.classList.remove('now'); good.style.pointerEvents = 'none'; sfx('click'); P.forEach((e) => e !== good && e.classList.add('off'));
    again(B, 'kbeat'); await say('gl.' + m.base); F.chk(t); await fly(good, sl._x, sl._y, .66, t); await say('bn.' + I.b); F.chk(t); await J.wait(.2, t); F.turn('jo', 'bright'); [fr, B, sl, good].forEach((e) => e.remove()); const w = lcard(m.text, cx, cy, { w: 340, tag: 'div' }); again(w, 'kbeat'); J.sparks(cx, cy - 180); sfx('spark'); await say('gl.' + m.text); F.chk(t); await rest(t);
    const k = FACES[m.text] ? kcard(FACES[m.text], 1108, 300, { w: 236, h: 280, word: m.text, tag: 'div' }) : null; if (k) { pop(k); await say('gl.' + m.text); F.chk(t); } await J.good(t); dots(i + 1, n); leave(w, P, k ? [k] : []); await J.wait(.5, t);
  }
  const it = (m) => ({ ch: m.text, name: 'gl.' + m.text, id: m.text }), L = shuffle(I.makes), R = [0, 1].map((i) => { const O = shuffle(I.makes.filter((m) => m !== L[i])); return { m: 'listen', mode: 'alone', a: it(L[i]), b: it(O[0]), d: it(O[1]), q: 'gl.' + L[i].text, big: 250, ids: [L[i].text, O[0].text] }; });
  window.__ko.R.push(...R); for (const [i, r] of R.entries()) { F.round(cell.id, I.makes.length + i + 1); c.tries += await round(t, r, c); dots(I.makes.length + i + 1, n); }
}

// 글자 딱지를 읽고 그림을 찾는다. 그림에는 글자가 없다가, 누르면 그때 이름이 붙는다
const pict = (w) => ({ f: FACES[w.text], name: w.say || KEY[w.text], word: w.text, late: true, id: w.text });
export const readQ = (w, O, o = {}) => ({ m: 'listen', mode: 'alone', a: pict(w), b: pict(O[0]), d: N > 2 && O[1] ? pict(O[1]) : null, big: N > 2 ? 262 : 290, ids: [w.text, O[0].text], top: () => { const e = tcard(w.text, X, 218, { h: 156, tag: 'div' }); pop(e); return [e]; }, help: o.quiet ? null : (t, e) => slowOut(t, e, w.text), told: (t, e, top) => readOut(top, w.say || KEY[w.text]), ...o });
export function readRounds(t, cell) { const L = cell.items.words, [m1, m2] = cell.methods, n = L.length, Q = [...L.map((w) => [w, m1]), ...shuffle(L).slice(0, 2).map((w) => [w, m2])]; return Q.map(([w, m], i) => readQ(w, shuffle(L.filter((x) => x !== w)), { m, mode: (cell.first_time || []).length || cell.week < 9 ? MODE[i] : i ? 'alone' : 'together' })); }
// 통낱말: 글자 딱지와 그림의 짝. 처음 두 판은 딱지에 작은 그림이 같이 있다. 읽는 법은 풀지 않는다
export function sightRounds(t, cell) {
  const L = cell.items.words, key = (w) => w.say || KEY[w.text], A = L.map((w, i) => { const O = shuffle(L.filter((x) => x !== w)); return { m: 'pair', mode: MODE[i], a: pict(w), b: pict(O[0]), big: 270, ids: [w.text, O[0].text], top: () => { const e = tcard(w.text, X, 218, { h: 150, w: w.text.length * 108 + 60 + (i < 2 ? 130 : 0), tag: 'div' }); if (i < 2) e.insertAdjacentHTML('afterbegin', `<span class="mini">${pic(FACES[w.text], 120)}</span>`); pop(e); return [e]; }, help: (t2, e) => readOut(e, key(w)), told: (t2, e, top) => readOut(top, key(w)) }; });
  return [...A, ...shuffle(L).slice(0, 2).map((w) => { const O = shuffle(L.filter((x) => x !== w)), it = (x) => ({ txt: x.text, name: key(x), id: x.text }); return { m: 'listen', mode: 'alone', a: it(w), b: it(O[0]), q: key(w), big: 300, ids: [w.text, O[0].text] }; })];
}
// 마디 북: 낱말을 한 마디씩 듣고, 그 수만큼 북을 친다. 칠 때마다 북 위에 글자가 하나씩 뜬다
export async function beatCell(t, cell, c, dots) {
  const L = cell.items.items, n = L.length + 2; dots(0, n); await J.place(...kit.DOG.left, t);
  for (const [i, w] of L.entries()) {
    F.round(cell.id, i + 1); F.turn('jo'); const C = [...w.text], k = kcard(FACES[w.text], 470, 260, { w: 240, h: 250, tag: 'div' }), d = kcard('prop.drum', X + 40, 560, { w: 290, cls: 'bare' }), g = Math.min(150, 600 / C.length), P = C.map((_, j) => mkb('kslot sq', 640 + (600 - C.length * g) / 2 + g * (j + .5), 260, g - 14)), key = KEY[w.text], beat = (vol) => { again(d, 'kbeat'); sfx('drum'); }; pop(k); pop(d); await J.wait(.4, t);
    const tell = async () => { for (const [j, ch] of C.entries()) { P[j] && P[j].classList.add('now'); again(k, 'kbeat'); await say(KEY[ch]); F.chk(t); P[j] && P[j].classList.remove('now'); await J.wait(.2, t); } }; const E = []; const whole = async () => { const e = tcard(w.text, 940, 260, { h: g * .96, w: C.length * g, tag: 'div' }); E.push(e); await readOut(e, key); };
    await tell(); await rest(t); const one = async (j) => { beat(); const e = tcard(C[j], P[j]._x, P[j]._y, { w: g - 14, h: g - 14, tag: 'div' }); pop(e); E.push(e); await say(KEY[C[j]]); F.chk(t); };
    for (let j = 0; j < C.length; j++) { P[j].classList.add('now'); if (!i) await F.showTap(d._x, d._y, t); else { if (!j && i === 1) F.nudge(d._x, d._y); await tap([d], t, () => { F.nudge(d._x, d._y); say(KEY[C[j]]); }, d); } P[j].classList.remove('now'); J.sparks(d._x, d._y - 120); await one(j); }
    F.turn('jo', 'bright'); await J.wait(.2, t); E.forEach((e) => e.remove()); P.forEach((e) => e.remove()); await whole(); F.chk(t); await J.good(t); dots(i + 1, n); leave(E, k, d); await J.wait(.5, t);
  }
  const S = L.slice().sort((a, b) => b.text.length - a.text.length), it = (w) => ({ f: FACES[w.text], name: KEY[w.text], word: w.text, id: w.text }), R = [0, 1].map((i) => { const a = S[i], b = S.at(-1 - i).text.length < a.text.length ? S.at(-1 - i) : S.at(-1); return { m: 'listen', mode: 'alone', a: it(a), b: it(b), big: 330, q: 'beat.q', ids: [a.text, b.text] }; });
  window.__ko.R.push(...R); for (const [i, r] of R.entries()) { F.round(cell.id, L.length + i + 1); c.tries += await round(t, r, c); dots(L.length + i + 1, n); }
}
// 문장 읽기: 띠를 읽고 장면을 고른다. 장면 속 그림에는 글자를 붙이지 않는다(글자끼리 맞추게 되므로)
const sce = (s) => ({ f: 'sce:' + s.text, name: s.say, text: s.text, id: s.text });
export const sentQ = (s, O, o = {}) => ({ m: 'listen', mode: 'alone', a: sce(s), b: sce(O[0]), d: O[1] ? sce(O[1]) : null, big: 276, ids: [s.text, O[0].text], top: (t, r) => [...(r._band = band(s.text))], help: o.quiet ? null : (t) => bandOut(o.r._band, s.say), ...o });
const withBand = (r) => { r.told = (t) => bandOut(r._band, r.a.name); if (r.help !== null) r.help = (t) => bandOut(r._band, r.a.name); return r; };
export const sentRound = (s, L, o = {}) => withBand(sentQ(s, shuffle(L.filter((x) => x.text !== s.text)), o.quiet ? { ...o, help: null } : { ...o, help: 1 }));
export function sentRounds(t, cell) { const L = cell.items.sents, [m1, m2] = cell.methods, Q = [...L.map((s) => [s, m1]), ...shuffle(L).slice(0, 2).map((s) => [s, m2])]; return Q.map(([s, m], i) => sentRound(s, L, { m, mode: cell.week < 14 ? MODE[i] : i ? 'alone' : 'together' })); }
// 문장 만들기: 말을 듣고 낱말 딱지를 차례로 놓은 뒤, 조림이를 누르면 읽어 준다. 차례가 바뀌었으면 놓인 대로 읽어 보고(웃긴 문장) 처음 어긋난 딱지가 빛난다
export async function orderCell(t, cell, c, dots) {
  const L = cell.items.sents, n = L.length + 2; dots(0, n); await J.place(...kit.DOG.left, t);
  for (const [i, s] of L.entries()) {
    F.round(cell.id, i + 1); F.turn('jo'); const Wd = s.text.split(' '), pics = kcard('sce:' + s.text, X, 236, { w: 250, tag: 'div' }), W0 = band(s.text, 450, 104), S = W0.map((e) => mkb('kslot sq', e._x, e._y, e.offsetWidth * 1280 / F.stage.clientWidth, 104)); pop(pics); W0.forEach((e) => { e.remove(); }); const ord = shuffle(Wd.map((w, k) => k)); if (ord.every((k, j) => k === j)) ord.reverse(); const E = band(ord.map((k) => Wd[k]).join(' '), 624, 104).map((e, j) => { const b = tcard(Wd[ord[j]], e._x, e._y, { w: e.offsetWidth * 1280 / F.stage.clientWidth, h: 104 }); e.remove(); b._k = ord[j]; b._home = [b._x, b._y]; return b; });
    const tell = () => say(s.say); await J.wait(.3, t); await tell(); F.chk(t); await rest(t); let miss = 0;
    for (;;) {
      const put = []; for (let j = 0; j < Wd.length; j++) {
        const left = E.filter((e) => !put.includes(e)), good = left.find((e) => e._k === j) || left[0]; S[j].classList.add('now'); let e; if (!i && !miss) { await F.showTap(good._x, good._y, t); e = good; } else { if (miss) glow(good, true); if (miss || (i === 1 && !j)) F.nudge(good._x, good._y); F.expect(good); const can = miss > 1 ? [good] : left;      // 두 번 어긋나면 다음 낱말 하나만 눌린다(막히지 않게)
          e = (await F.grab(can, can, S, t, () => { tell(); F.nudge(good._x, good._y); })).item; glow(good, false); }
        S[j].classList.remove('now'); put.push(e); sfx('click'); const x = S[j]._x; await fly(e, x, 450, 1, t); F.chk(t);
      }
      const ok = put.every((e, j) => e._k === j), jo = hot(178, 560, 270, 280, true); glow(jo, true); jo.classList.add('call'); F.nudge(178, 560); if (!i && !miss) await F.showTap(178, 560, t); else await tap([jo], t, () => F.nudge(178, 560), jo); jo.remove(); J.setSprite('laugh', .12);
      if (ok) { F.turn('jo', 'bright'); await bandOut(put, s.say); F.chk(t); J.sparks(X, 380); sfx('spark'); again(pics, 'kwig'); await J.good(t); break; }
      miss++; c.tries++; for (const e of put) { e.classList.add('said'); await say(KEY[Wd[e._k]]); F.chk(t); e.classList.remove('said'); await J.wait(.15, t); } await J.hmm(t); const w = put.find((e, j) => e._k !== j); glow(w, true); await J.wait(.8, t); glow(w, false); await Promise.all(put.map((e) => fly(e, ...e._home, 1, t))); await tell(); F.chk(t); await rest(t);
    }
    dots(i + 1, n); leave(E, S, pics); await J.wait(.5, t);
  }
  const R = shuffle(L).slice(0, 2).map((s) => { const O = shuffle(L.filter((x) => x !== s)); return { m: 'listen', mode: 'alone', a: sce(s), b: sce(O[0]), d: sce(O[1]), big: 276, q: s.say, full: true, ids: [s.text, O[0].text] }; });
  window.__ko.R.push(...R); for (const [i, r] of R.entries()) { F.round(cell.id, L.length + i + 1); c.tries += await round(t, r, c); dots(L.length + i + 1, n); }
}
