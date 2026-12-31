// 자연과 과학 1단계의 놀이 방법 열둘. 이름은 공통(play/methods/)과 같고, 판 자료의 모양(소리 play · 큰 그림 figure · 한 곳만 보이기 who …)이 달라 kit 위에 얇게 새로 감쌌다.
// 저마다 (c, r) → 판 하나를 끝까지. c 는 sci.js 의 makeRound
import { F, J, Place, kit, V, mk, glow, wobble, sfx, lay, move, leave, shuffle, at, Z, DOG, RULE, N, pic, pcard, pput, grow, jump, voiceOf, nameOf, soundOf, setSky, wxOf, tokSound, paper, cutTell, wordOf, tag, line, putWord } from '../sci.js';
const by = (L, k) => L.find((e) => e._k === k), SIDE = Z.side, tw = (L, on) => L.forEach((e) => e.classList.toggle('stw', on));

// 13 소리 듣고 고르기: 그림 둘
export async function listen(c, r) {
  const L = await c.dog(), three = c.opts.length > 2, C = lay(SIDE, c.opts.length, { w: three ? 270 : 330, gap: three ? 34 : 70 }).map((p, i) => ({ p, k: c.opts[i] })).map(({ p, k }) => pput(k, p)), right = by(C, r.ans);
  await c.ask(); await c.choose(C, right); leave(C.filter((e) => e !== right)); await c.well(right); await c.good(); leave(right, L);
}

// 19 그림책 장면: 넷을 다 눌러 보고, 물음 둘. figure 가 있으면 큰 그림 하나 위의 네 곳(자리는 그림 안의 비율, 넷째 값은 반대쪽의 같은 곳)
const B = (x, y, m) => [(x + 8) / 216, y / 216, m == null ? null : (m + 8) / 216], T = (x, y, m) => [x / 200, y / 200, m == null ? null : m / 200];
const FACE = { 'body.eye': [...T(100, 77), .43], 'body.nose': T(100, 120), 'body.mouth': T(100, 163), 'body.ear': T(177, 110, 23) };
const FIG = {
  kid: { w: 570, at: { 'body.head': B(94, 22), 'body.ear': B(138, 44, 62), 'body.arm': B(143, 90, 57), 'body.hand': B(187, 88, 13), 'body.belly': B(93, 105), 'body.leg': B(117, 149, 83), 'body.foot': B(122, 193, 78) } },
  'kid.face': { w: 560, at: FACE }, 'cat.face': { w: 560, at: { ...FACE, 'body.eye': [...T(100, 82), .52], 'body.nose': T(100, 124), 'body.mouth': T(100, 166), 'body.ear': T(158, 32, 42) } },
  'jorim.body': { w: 740, jo: 1, at: { 'body.tail': [.15, .26], 'body.ear': [.63, .33], 'body.nose': [.93, .3], 'body.foot': [.72, .8, .28] }, lab: { 'body.tail': [404, 262], 'body.ear': [892, 176], 'body.nose': [1180, 392], 'body.foot': [1150, 645] } },
};
const HOT = 117;
function figure(k, spots, z = SIDE) {
  const f = FIG[k], [x, y] = at(z), e = pcard(k, x, y, { w: f.w, h: f.jo ? 560 : f.w, tag: 'div', noword: 1, cls: 'thing fig' + (k === 'kid.face' ? ' mirror' : '') }); e.style.setProperty('--w', F.pc(f.w));
  const H = spots.map((s) => { const [u, v, m, w] = f.at[s], hx = x + (u - .5) * f.w, hy = y + (v - .5) * f.w, b = mk('button', 'hot fc', hx, hy); b.style.width = F.pc(w ? w * f.w : HOT); b.style.height = F.pc(HOT); if (w) b.style.setProperty('--hr', '6cqw'); if (m != null) { const i = document.createElement('i'); i.style.left = F.pc((m - u) * f.w); i.style.right = 'auto'; i.style.width = '100%'; i.style.pointerEvents = 'auto'; b.append(i); } b._x = hx; b._y = hy; b._k = b._f = b.dataset.f = s; b.setAttribute('aria-label', '여기'); return b; });
  // 이름 딱지: 그림의 양옆, 누르는 자리에서 선으로 잇는다. 한쪽에 몰리면 반대쪽 귀 · 손을 가리킨다
  const LB = {}, col = { l: [], r: [] }; if (!f.lab) for (const h of [...H].sort((a, b) => a._y - b._y)) { const [u, , m] = f.at[h._k], to = m != null || Math.abs(u - .5) < .1 ? (col.l.length < col.r.length ? 'l' : 'r') : u < .5 ? 'l' : 'r', L = col[to], q = m != null && (to === 'l') !== (u < .5) ? m : u, ly = Math.max(h._y, L.length ? L.at(-1) + 72 : 170); L.push(ly); LB[h._k] = [to === 'l' ? 432 : 1164, ly, x + (q - .5) * f.w]; }
  const made = {}, lab = (s) => { if (made[s] || !wordOf(s)) return; const h = H.find((b) => b._k === s), [lx, ly, tx] = f.lab ? [...f.lab[s], h._x] : LB[s], d = Math.hypot(tx - lx, h._y - ly) || 1, r = 40; made[s] = [line(lx, ly, tx - (tx - lx) / d * r, h._y - (h._y - ly) / d * r), tag(wordOf(s), lx, ly)]; };
  return { e, H, lab, labs: () => Object.values(made).flat(), grow: (s) => grow(e, s) };
}
export async function picture(c, r) {
  const { t } = c, fig = r.figure ? await (async () => figure(r.figure, r.spots))() : null, L = await c.dog({ away: r.figure === 'jorim.body' });
  const C = fig ? fig.H : lay(SIDE, 4, { w: 262, per: 2, gap: 90, gy: 34 }).map((p, i) => pput(r.spots[i], p)), W = (e) => e.querySelector('.aword'), voice = (k) => (r.tap === 'sound' ? voiceOf(k) : nameOf(k));
  if (!fig) C.forEach((e) => { const s = W(e); if (s) { s.classList.add('wait'); if (r.tap === 'sound') { s.style.bottom = '15%'; s.style.fontSize = F.pc(44); e.querySelector('.wpic').style.height = '64%'; } } });      // 이름은 눌러서 소리가 날 때 뜬다. 자리는 처음부터 비워 둔다
  const show = async (e, extra) => { if (fig) { glow(e, true); fig.lab(e._k); fig.grow(e._k); } else { jump(e); const s = W(e); if (s) s.classList.remove('wait'); if (r.tap === 'sound' && wordOf(soundOf(e._k))) { const b = document.createElement('span'); b.className = 'sndw'; b.textContent = b.dataset.word = wordOf(soundOf(e._k)); e.append(b); setTimeout(() => b.remove(), 1900 / J.speed); } } if (extra) await c.tell(extra); F.chk(t); await J.wait(.25, t); glow(e, false); };
  c.q = [c.cell.head]; await c.enter(); if (c.i) c.again(); const left = new Set(C); tw(C, true);
  while (left.size) { const e = await c.pick(C, [...left], { quiet: left.size < 4, pause: .15 }); e.classList.remove('stw'); left.delete(e); await show(e, voice(e._k)); }
  for (const a of r.asks) {
    const O = C.filter((e) => a.opts.includes(e._k)), right = by(C, a.ans); C.forEach((e) => e.classList.toggle('off2', !O.includes(e))); tw(O, true); await J.wait(.3, t); c.misses0 = (c.misses0 || 0) + c.misses; c.misses = 0; c.q = [a.say, a.play]; await c.ask();
    await c.choose(O, right, { sayOf: (e) => voice(e._k) }); tw(O, false); if (c.sky && wxOf(a.ans)) setSky(wxOf(a.ans)); await show(right, voice(a.ans)); if (a.after) { await J.wait(RULE.gap * .6, t); if (fig) fig.grow(a.ans); else grow(right); await c.after(a.after); F.chk(t); }
  }
  c.misses += c.misses0; C.forEach((e) => e.classList.remove('off2')); await c.good(); leave(C, L, ...(fig ? [fig.e, ...fig.labs()] : []));
}

// 5 숨바꼭질. who: 가구 뒤로 한 곳만 보이고 누구인지 고른다 / 아니면 둘이 저마다 숨고, 말한 것이 숨은 가구를 누른다
const HIGH = { dog: .82, cat: .66, duck: .55, pig: .72, cow: .62, hen: .7, sheep: .7, elephant: .86, lion: .7, frog: .65, rabbit: .82, bird: .7, fish: .8, giraffe: .85, turtle: .74 };
const coverOf = (p) => ({ living: 'cover.living', yard: 'cover.yard', park: 'cover.park', room: 'cover.room', bath: 'cover.bath', door: 'cover.door' }[p] || 'cover.living'), TOP = { living: .22, yard: .24, park: .24, room: .18, bath: .3, door: .17 };
// 가구 하나와 그 위로 보이는 것: 가구의 윗선에서 rate 만큼 올라온다
function behind(k, x, y, w, pw, rate, btn) { const p = Place.cur in TOP ? Place.cur : 'living', top = y - w / 2 + w * TOP[p], b = pcard(k, x, top - pw * (rate - .5), { w: pw, noword: 1, tag: 'div', cls: 'thing peekb' }), cv = pcard(coverOf(p), x, y, { w, tag: btn ? 'button' : 'div', cls: 'thing covr' }); return { b, cv }; }
export async function hide(c, r) {
  const { t } = c, L = await c.dog();
  if (r.kind === 'who') {
    const [x, y] = at('play', .5, .69), { b, cv } = behind(r.show, x, y, 270, 172, HIGH[r.ans]), G = wordOf(r.show) ? tag(wordOf(r.show), x, y + 66) : null, C = lay('hold', 2, { w: 236, gap: 120 }).map((p, i) => pput(c.opts[i], p)), right = by(C, r.ans);
    await c.ask(); await c.choose(C, right); leave(C.filter((e) => e !== right)); glow(right, true); sfx('paper'); cv.style.opacity = .3; cv.style.transform = 'translate(-50%,-50%) translateY(3cqw) scale(.9)'; b.remove(); if (G) G.remove();
    const w = pcard(r.ans, x, y - 20, { w: 290, tag: 'div', cls: 'thing' }); w.style.zIndex = 850; kit.pop(w); await J.wait(.35, t); leave(right); await c.well(w, r.ans); await c.good(); leave(w, cv, L); return;
  }
  const three = c.opts.length > 2, P = lay(c.zone || [SIDE[0], SIDE[1], 260, 690], c.opts.length, { w: three ? 264 : 310, gap: three ? 44 : 110 }), S = c.opts.map((k, i) => { const it = N > 1 || !soundOf(k), s = behind(it ? k : 'part.' + k, P[i].x, P[i].y, P[i].w, P[i].w * (it ? .65 : .55), it ? .5 : HIGH[k], true); s.cv._k = k; s.cv.dataset.f = 'cover:' + k; if (wordOf(k)) tag(wordOf(k), P[i].x, P[i].y + P[i].w * .3, { own: s.cv }); return s; }), C = S.map((s) => s.cv), right = by(C, r.ans);
  await c.ask(); await c.choose(C, right); const s = S[C.indexOf(right)]; sfx('paper'); right.style.opacity = .3; right.style.transform = 'translate(-50%,-50%) translateY(3cqw) scale(.9)'; s.b.remove(); if (right._tag) right._tag.remove(); const w = pcard(r.ans, right._x, right._y - 30, { w: 270, tag: 'div', cls: 'thing' }); w.style.zIndex = 850; kit.pop(w); await J.wait(.35, t); c.extra = [c.extra, C, C.map((q) => q._tag), S.map((q) => q.b)]; await c.well(w, r.ans); await c.good(); leave(w, C, C.map((q) => q._tag), S.map((q) => q.b), L);
}

// 2 짝 맞추기: 가운데 하나(한 곳 · 까만 그림 · 앉은 모습), 아래 후보 둘. 맞으면 겹쳐지며 온몸이 된다
export async function pair(c, r) {
  const { t } = c, L = await c.dog(), [x, y] = at('play'), H = pcard(r.hold, x, y, { w: 286, tag: 'div', cls: 'made' }), C = lay('hold', 2, { w: 240, gap: 120 }).map((p, i) => pput(c.opts[i], p)), right = by(C, r.ans);
  await c.ask(); await c.choose(C, right); leave(C.filter((e) => e !== right)); sfx('pop'); right.style.zIndex = 870; move(right, x, y); right.style.transform = 'translate(-50%,-50%) scale(1.19)'; await J.wait(.5, t); const w = pcard(r.ans, x, y, { w: 286, tag: 'div', cls: 'made' }); w.style.zIndex = 875; H.remove(); right.remove();
  await c.well(w, r.ans); await c.good(); leave(w, L);
}

// 4 물어 오기: 동물이면 나란히 데리고 오고, 우산과 장화는 물고 온다
export async function fetch(c, r) {
  const { t } = c, L = await c.dog(), three = c.opts.length > 2, C = lay([470, 1240, 360, 690], c.opts.length, { w: three ? 226 : 270, gap: three ? 44 : 130 }).map((p, i) => pput(c.opts[i], p, { cls: 'thing' })), right = by(C, r.ans), pet = !!soundOf(r.ans); await J.want(['run0', 'run1', 'run2', 'run3', 'walk0', 'walk1', 'walk2', 'walk3'], t);
  await c.ask(); await c.choose(C, right); leave(C.filter((e) => e !== right), L); await J.go(right._x - 270, DOG.left[1], 'run', t); J.dog.flip = 1; if (pet) { jump(right); await c.tell(soundOf(r.ans)); F.chk(t); }
  let on = true; right.style.transition = 'none'; if (!pet) right.classList.add('bite'); const gap = right._x - J.dog.x, follow = () => { if (!on || !right.isConnected) return; if (pet) { right._x = J.dog.x + Math.min(gap, 290); right.style.left = F.pc(right._x); right.style.translate = `0 ${-Math.abs(Math.sin(performance.now() / 130)) * .7}cqw`; } else { const [x, y] = J.point(1.02, .48); right.style.left = F.pc(x); right.style.top = y / 7.2 + '%'; } requestAnimationFrame(follow); }; follow();
  try { await J.go(...(pet ? [250, 652] : DOG.left), 'walk', t); } finally { on = false; } right.style.translate = ''; right.style.transition = ''; right.classList.remove('bite'); if (!pet) move(right, 480, 560); J.dog.flip = 1; await J.sitDown(t); await J.wait(.2, t); await c.well(right, r.ans); await c.good(true); leave(right);
}

// 20 조림이 가르치기: 끄덕 · 도리도리. 소리가 틀렸으면 바른 소리를 소리 단추 둘에서 고른다
const HEAD = (s, cls, d, col) => `<img src="${J.img(s)}" alt="" draggable="false"><svg viewBox="0 0 120 120" aria-hidden="true"><path d="${d}" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const yesno = (P) => [pcard('yes', P[0].x, P[0].y, { w: P[0].w, h: P[0].h, cls: 'yn yes', html: HEAD('laugh', 'yes', 'M108 40 V84 M101 48 l7 -9 l7 9 M101 76 l7 9 l7 -9', '#4fb556') }), pcard('no', P[1].x, P[1].y, { w: P[1].w, h: P[1].h, cls: 'yn no', html: HEAD('sit1', 'no', 'M36 110 H84 M44 103 l-9 7 l9 7 M76 103 l9 7 l-9 7', '#ef8a5a') })];
const waves = (x, y) => { const e = mk('div', 'wv', x, y, '<svg viewBox="0 0 60 60" overflow="visible">' + [0, 1, 2].map((i) => `<path style="animation-delay:${i * .15}s" d="M${10 + i * 14} ${22 - i * 7} q${9 + i * 3} ${9 + i * 7} 0 ${18 + i * 14}" fill="none" stroke="#ef6f5a" stroke-width="5" stroke-linecap="round"/>`).join('') + '</svg>'); return e; };
const POINT = { nose: [.6, .29], ear: [.19, .4], foot: [.62, .84], belly: [.54, .74], tail: [.12, .84] };
export async function teach(c, r) {
  const { t } = c, part = r.kind === 'part', L = await c.dog(part ? { at: [560, 668], nohit: true } : {}), O = [], claim = r.kind === 'sound' ? r.jorim : part ? nameOf(r.claim) : r.claim === 'rain' ? '비가 와' : '해가 떴어'; let Q = null;
  if (part) { await J.front(t); const [x, y] = J.point(...POINT[r.point.slice(5)]); O.push(mk('div', 'spotr', x, y)); O[0]._tx = x > 560 ? x + 130 : x - 130; O[0]._ty = y - 20; const p = mk('div', 'pawp tap', x + 34, Math.min(y + 40, 628), `<svg viewBox="-20 -20 40 60"><g transform="rotate(-38)">${paper()}</g></svg>`); O.push(p); } else { const [x, y] = at('play'); Q = pcard(r.kind === 'sky' ? r.sky : r.animal, x, y, { w: 292, tag: 'div', cls: 'made' }); }
  const YN = yesno(part ? lay([770, 1240, 250, 600], 2, { w: 210, gap: 34 }) : lay('hold', 2, { w: 220, gap: 130 })), right = YN[r.right ? 0 : 1], say = async (q) => { const [x, y] = J.point(.92, .22), w = waves(x + (part ? 20 : 40), y); w.style.position = 'absolute'; J.setSprite('laugh', .1); const n = J.seq; setTimeout(() => { w.remove(); if (n === J.seq && J.dog.sprite === 'laugh') J.setSprite('sit0', .14); }, 1500 / J.speed); return q; };
  c.q = [claim, r.say]; await c.enter(); say(); await c.ask(); const e = await c.choose(YN, right, { sayOf: () => claim }); glow(e, true); sfx('pop'); await J.wait(.6, t); glow(e, false); leave(YN);
  if (r.kind === 'sound' && !r.right) {
    await J.wait(.4, t); const S = shuffle(r.opts), C = lay('hold', 2, { w: 214, gap: 130 }).map((p, i) => { const b = pput(S[i], p, { html: kit.face('spk') }); b.style.background = ['#fff2cc', '#dcefff'][i]; return b; }), good = by(C, 'snd.' + r.animal); c.inn = 0; c.misses1 = c.misses; c.misses = 0; await c.ask(['ui.which']);
    if (c.demo) { for (const b of C) { glow(b, true); await c.tell(b._k); F.chk(t); glow(b, false); await J.wait(.2, t); } } else c.q = ['ui.which', ...C.map((b) => b._k)];
    await c.choose(C, good, { sayOf: (b) => b._k }); glow(good, true); await c.tell(good._k); F.chk(t); c.misses += c.misses1; leave(C);
  }
  if (Q) await c.well(Q, r.kind === 'sky' ? r.sky : r.animal, { say: r.kind === 'sky' || !r.right ? '' : soundOf(r.animal) }); else { O[0].classList.add('sb'); if (wordOf(r.point)) O.push(tag(wordOf(r.point), O[0]._tx, O[0]._ty)); await c.after(r.after); F.chk(t); }
  leave(O); await c.good(true); leave(Q, L);
}

// 12 징검다리: 자리마다 우는 소리, 돌 둘
const hop = async (x, y, t) => { const x0 = J.dog.x, y0 = J.dog.y; await J.want(['jump'], t); J.dog.flip = 1; J.setSprite('jump', .06, .12); await J.tween(.5, (p) => { J.dog.x = x0 + (x - x0) * p; J.dog.y = y0 + (y - y0) * p; J.dog.hop = 280 * p * (1 - p); }, t); J.dog.hop = 0; J.setSprite('sit0', .08, -.14); await J.wait(.16, t); };
export async function stepping(c, r) {
  const { t } = c, L = await c.dog(), n = r.steps.length, X = n > 1 ? [560, 940] : [720], all = []; let D = L.slice(1);
  const cols = r.steps.map((s, i) => { const o = shuffle(s.opts), C = [270, 530].map((y, k) => pcard(o[k], X[i], y, { w: 212, h: 196, cls: 'stonep stone' })); if (i) C.forEach((e) => e.classList.add('off2', 'later')); all.push(...C); return C; });
  for (const [i, s] of r.steps.entries()) {
    const C = cols[i], right = by(C, s.ans); C.forEach((e) => e.classList.remove('off2', 'later')); c.q = [i ? '' : r.say, s.play]; const m = c.misses; c.misses = 0; await c.ask(); c.q = [s.play]; await c.choose(C, right); c.misses += m; leave(C.filter((e) => e !== right), D); D = [];
    jump(right); await c.tell(soundOf(s.ans)); F.chk(t); right.style.zIndex = 420; right.classList.add('on'); move(right, right._x, 618); await J.wait(.3, t); await hop(right._x, 624, t); tokSound(); leave(right); await J.wait(.2, t);
  }
  await hop(n > 1 ? 1130 : 1060, 640, t); await c.good(true); leave(all, L);
}

// 18 따라 부르기: 네 마디. 빛날 때 누르면 운다. 틀림이 없고, 늦어도 간다
const orGo = (C, want, sec, t) => new Promise((res, rej) => { const h = (ev) => { ev.stopPropagation(); fin(ev.currentTarget); }, fin = (v) => { clearTimeout(to); clearInterval(id); C.forEach((e) => { e.removeEventListener('pointerdown', h); delete e.dataset.tap; delete e.dataset.want; }); F.turn('jo', true); if (t !== J.seq) rej(new J.Stop()); else { if (v) { V.stop(); cutTell(); } res(v); } }; C.forEach((e) => { e.dataset.tap = '1'; e.addEventListener('pointerdown', h); }); F.expect(want); const to = setTimeout(() => fin(null), sec * 1000 / J.speed), id = setInterval(() => { if (t !== J.seq) fin(null); }, 200); F.turn('me'); if (window.__auto) { F.snap(); fin(F.autoWant(C)); } });
export async function chant(c, r) {
  const { t } = c, k0 = r.beats[0], body = k0.startsWith('body.'), fig = body ? figure(r.beats.includes('body.hand') ? 'kid' : 'kid.face', [...new Set(r.beats)]) : null, L = await c.dog(), C = fig ? fig.H : lay(SIDE, 4, { w: 262, per: 2, gap: 90, gy: 34 }).map((p, i) => { const e = pput(r.beats[i].slice(4), p, { word: wordOf(r.beats[i]) }); e._k = r.beats[i]; return e; });
  if (fig) r.beats.forEach(fig.lab);
  await J.want(['laugh', 'wink'], t); c.q = [r.say]; await c.enter(); await c.tell(r.say); F.chk(t); await J.wait(.3, t); for (let i = 0; i < 4; i++) { tokSound(); J.dog.s = -.05; await J.wait(.36, t); }
  for (const [i, b] of r.beats.entries()) {
    const e = by(C, b), v = body ? nameOf(b) : b; glow(e, true); tokSound(); if (c.demo) await F.showTap(e._x, e._y, t); else { if (c.mode === 'together') F.nudge(e._x, e._y); await orGo(C, e, 3.2, t); F.stopNudge(); }
    if (fig) fig.grow(b); else jump(e); J.dog.s = i % 2 ? .1 : -.1; J.setSprite(i % 2 ? 'sit0' : 'laugh', .08); await c.tell(v); F.chk(t); glow(e, false); await J.wait(.22, t);
  }
  await c.good(c.i === c.n - 1); leave(C, L, ...(fig ? [fig.e, ...fig.labs()] : []));
}

// 7 시키기: 그림 단추 둘. 맞는 것을 누르면 조림이가 그 몸짓을 한다
const touch = (u, v, n = 3) => async (t) => { await J.front(t); const [x, y] = J.point(u, v), p = mk('div', 'pawp tap', x + 30, y + 44, `<svg viewBox="-20 -20 40 60"><g transform="rotate(-38)">${paper()}</g></svg>`); try { for (let i = 0; i < n; i++) { J.dog.s = -.04; tokSound(); await J.wait(.5, t); } } finally { p.remove(); } };
const ACT = {
  nose: touch(.6, .29), ear: touch(.86, .4), head: touch(.5, .06), belly: touch(.54, .76, 4), hand: async (t) => { await J.front(t); await J.show('wave', .14, 0, t); await J.wait(1.7, t); J.setSprite('sit0', .16); },
  foot: async (t) => { await J.standUp(t); for (let i = 0; i < 4; i++) { J.dog.hop = 14; J.dog.s = .06; await J.wait(.16, t); J.dog.hop = 0; J.dog.s = -.1; sfx('thud'); J.puffs(2); await J.wait(.28, t); } await J.sitDown(t); },
  hop: async (t) => { const x = J.dog.x; for (const d of [150, 300, 150, 0]) { J.dog.flip = x + d >= J.dog.x ? 1 : -1; const a = J.dog.x; J.setSprite('jump', .06, .12); sfx('boing'); await J.tween(.45, (p) => { J.dog.x = a + (x + d - a) * p; J.dog.hop = 300 * p * (1 - p); }, t); J.dog.hop = 0; J.dog.s = -.12; await J.wait(.12, t); } J.dog.flip = 1; await J.sitDown(t); },
  crawl: async (t) => { const x = J.dog.x; await J.lieDown(t); for (let i = 0; i < 5; i++) { const a = J.dog.x; await J.tween(.42, (p) => { J.dog.x = a + 46 * Math.sin(p * 1.57); J.dog.lean = Math.sin(p * 3.14) * .03; }, t); J.dog.s = -.05; await J.wait(.14, t); } await J.sitDown(t); if (J.dog.x > x + 260) await J.wait(.1, t); },
};
export async function command(c, r) {
  const { t } = c, L = await c.dog({ at: DOG.mid }), C = lay([352, 1240, 138, 346], 2, { w: 208, gap: 170 }).map((p, i) => pput(shuffle2(c, r.cmds)[i], p)), right = by(C, r.ans); await J.want(['jump', 'wave', 'side0', 'side3'], t);
  await c.ask(); await c.choose(C, right); leave(C.filter((e) => e !== right)); glow(right, true); sfx('pop'); const said = c.tell(r.say); await ACT[r.ans.slice(4)](t); await said; F.chk(t); glow(right, false); await c.good(true); leave(right, L);
}
const shuffle2 = (c, L) => c.sh || (c.sh = shuffle(L));

// 17 도장 찍기: 보기와 같은 동물을 모두
export async function stamp(c, r) {
  const { t } = c, L = await c.dog({ noear: true }), ref = pcard(r.sample, ...at('cue'), { w: 174, tag: 'div', cls: 'made' }), ks = shuffle(r.paper), P = lay(SIDE, 3, { w: 262, gap: 30 }), pp = mk('div', 'paper', ...at('side')); Object.assign(pp.style, { zIndex: 780, width: F.pc(888), height: F.pc(330) }); const C = P.map((p, i) => pput(ks[i], p)), same = (e) => e._k.replace('.sit', '') === r.sample, st = []; let left = C.filter(same);
  await c.ask();
  while (left.length) { const e = await c.pick(C.filter((x) => !x._ok), left, { quiet: c.mode === 'together' && left.length < 2 }); if (!same(e)) { wobble(e); glow(ref, true); await c.slip(voiceOf(e._k), left); glow(ref, false); continue; } C.forEach((x) => x.classList.remove('sb')); e._ok = 1; left = left.filter((x) => x !== e); sfx('thud'); const s = mk('div', 'pawst', e._x + 84, e._y - 84, F.Art.html('paw')); s.style.zIndex = 830; st.push(s); J.dog.s = -.1; jump(e); await c.tell(voiceOf(e._k)); F.chk(t); await J.wait(.2, t); }
  await c.good(); leave(ref, C, st, pp, L);
}

// 8 정리하기: 해 상자와 비 상자
export async function sort(c, r) {
  const { t } = c, L = await c.dog(), bx = r.boxes.map((k, i) => { const p = lay('hold', 2, { w: 280, h: 236, gap: 130 })[i], e = pput(k, p, { cls: 'bin thing', noword: 1, html: kit.face('prop.box') }), l = mk('div', 'binl', p.x, p.y + 8, pic(k)); if (wordOf('box.' + k)) tag(wordOf('box.' + k), p.x, p.y + 88, { own: e, size: 42 }); e.style.setProperty('--w', F.pc(236)); l.style.zIndex = 812; e._l = l; return e; });
  const TP = lay('play', r.things.length, { w: 206, gap: 16 }); let T0 = r.things.map((k, i) => pput(k, TP[i])); T0.forEach((e, i) => { e._h = TP[i]; }); const all = [...T0]; await c.ask();
  while (T0.length) {
    const { item, to } = await c.carryTo(T0, bx, (e) => by(bx, r.into[e._k])), good = r.into[item._k] === to._k;
    if (good) { sfx('pop'); item.style.zIndex = 805; move(item, to._x, to._y - 50); item.style.transform = 'translate(-50%,-50%) scale(.35)'; await J.wait(.35, t); item.style.opacity = 0; wobble(to); J.sparks(to._x, to._y - 100); T0 = T0.filter((e) => e !== item); bx.forEach((b) => b.classList.remove('sb')); await c.tell(nameOf(to._k)); F.chk(t); setSky(to._k); await J.wait(.2, t); if (T0.length) setSky(''); }
    else { move(item, to._x, to._y - 90); await J.wait(.25, t); move(item, item._h.x, item._h.y); await c.slip(nameOf(item._k), by(bx, r.into[item._k])); }
  }
  await c.good(true); leave(bx.flatMap((b) => [b._l, b._tag]), bx, all, L);
}

// 15 박자 두드리기: 창밖에 비. 칠 때마다 빗방울 하나. 수를 말하지 않는다
export async function drum(c, r) {
  const { t } = c, L = await c.dog(), n = r.pattern.length, D = kit.card('prop.drum', ...at([SIDE[0], SIDE[1], 330, 708]), { w: 330, cls: 'thing drum' }), P = lay([SIDE[0], SIDE[1], 146, 260], n, { w: 96, gap: 40 }), M = P.map((p) => mk('div', 'dropn thing', p.x, p.y, pic('tok'))); if (wordOf('tok')) tag(wordOf('tok'), D._x, D._y + 128, { own: D });
  await c.ask(); for (let i = 0; i < n; i++) { await c.pick([D], D, { pause: .1, quiet: i > 0 && c.mode === 'together' }); tokSound(); J.dog.s = -.08; D.classList.remove('hitd'); void D.offsetWidth; D.classList.add('hitd'); M[i].classList.add('on'); const f = mk('div', 'fall thing', P[i].x, P[i].y + 20, pic('tok')); void f.offsetWidth; F.mv(f, P[i].x, 430); await J.wait(.42, t); f.remove(); }
  await c.tell('snd.rain'); F.chk(t); await c.good(); leave(D, D._tag, M, L);
}
export { FIG, ACT, figure, yesno, by, tw, hop, orGo, behind, waves };
export const METHODS = { listen, picture, hide, pair, fetch, teach, stepping, chant, command, stamp, sort, drum };
