// 둘 가운데 고르기 — 이 단계의 방법 열(그림책 장면 · 듣고 고르기 · 물어 오기 · 숨바꼭질 · 견주기 · 짝 맞추기 · 정리하기 · 도장 찍기 · 시키기 · 조림이 가르치기)은 모두 이 한 판의 모양만 다르다.
// 공통 방법을 그대로 못 쓰는 까닭: 틀렸을 때 「이건 ○○」 하고 다시 묻는 차례와, 말 줄(0.80 빠르기)이 다르다. 카드 · 구역 · 누르기는 공통 도구(kit)의 것이다.
//   판 하나 { m 방법, a 맞는 것, b 다른 것, q 물음의 열쇠들(또는 하는 일), mode demo|together|alone, four 넷(그림책 장면), full 끝까지 듣고 고르기, stay 앞 판의 것을 그대로 둔다, big 그림 너비 }
//   것 하나 { f 그림(또는 html), name 이름의 열쇠(또는 하는 일), text 글(소리 내지 않는다. 조림이가 할 일을 고를 때만) }
import { F, J, V, kit, say, rest, pic, kcard, follow, tap, again, act, ear, sfx, glow, wobble, shuffle, leave, move, pop } from '../ko.js';
const { mk, chk } = F, LEFT = kit.DOG.left, COVER = ['prop.box', 'toy.living.cushion.full', 'prop.laundrybasket', 'prop.blanket'];
const sides = (r) => (r.l ? [r.l, r.r] : shuffle([r.a, r.b]));      // l · r 를 정해 주면 그 자리에(반대말의 한 짝은 두 번 묻는 동안 자리를 바꾸지 않는다)
const speak = (x, t) => (typeof x === 'function' ? x(t) : say(x)), on = (z, r, o) => { const P = kit.lay(z, 2, o), L = sides(r); return L.map((x, i) => { const e = kcard(x.f || 'name', P[i].x, P[i].y, { w: P[i].w, h: P[i].h, html: x.html, cls: o.cls }); e._it = x; return e; }); };
const home = (t) => (Math.abs(J.dog.x - LEFT[0]) > 30 || Math.abs(J.dog.y - LEFT[1]) > 30 ? J.place(...LEFT, t) : null), fly = async (e, x, y, k, t) => { const [a, b] = [e._x, e._y]; e.style.zIndex = 870; e.style.transformOrigin = '0 0'; await J.tween(.55, (p) => { const q = p * p * (3 - 2 * p); move(e, a + (x - a) * q, b + (y - b) * q - 90 * Math.sin(p * Math.PI)); e.style.scale = 1 + (k - 1) * q; }, t); };
const win = (e) => { J.sparks(e._x, e._y - 60); e.classList.add('up'); again(e, 'kwig'); };

// 방법마다: 놓기 → { L 두 것, extra 같이 치울 것, right 맞혔을 때, before 묻기 앞, after 물은 뒤 }
const M = {
  async listen(t, r) { await home(t); const L = on('side', r, { w: r.big || 330, gap: 56 }), sp = ear(...kit.at('cue')); sp.addEventListener('pointerdown', () => speak(r.q, t)); return { L, extra: [sp], right: async (e) => win(e) }; },
  async fetch(t, r) {
    await home(t); const L = on('side', r, { w: Math.min(290, r.big || 250), gap: 90, v: .82, cls: 'bare' });
    return { L, right: async (e) => { J.sparks(e._x, e._y - 60); await J.go(e._x - 190, 650, 'run', t); J.dog.flip = 1; await J.show('sniff', .1, 0, t); await J.wait(.25, t); sfx('pop'); L.forEach((x) => { if (x !== e) x.style.opacity = 0; }); e.classList.add('carried'); J.setSprite('walk0', .1); follow(e, .97, .5); await J.go(420, 652, 'walk', t); J.dog.flip = 1; await J.sitDown(t); e._fol = 0; move(e, 680, 540); pop(e); } };
  },
  async hide(t, r) {
    await home(t); const P = kit.lay('side', 2, { w: 300, h: 330, gap: 70, v: .6 }), C = shuffle(COVER).slice(0, 2), L = sides(r).map((x, i) => { const p = P[i], e = kcard('x', p.x, p.y, { w: p.w, h: p.h, cls: 'bare', html: `<span class="hid"><i class="pk" style="--w:${F.pc(p.w * .7)}">${x.html || pic(x.f, p.w * .7)}</i><i class="cv" style="--w:${F.pc(p.w)}">${pic(C[i], p.w)}</i></span>` }); e._it = x; e.dataset.f = x.f || 'name'; return e; });
    return { L, right: async (e) => { sfx('boing'); e.querySelector('.hid').classList.add('op'); await J.wait(.35, t); J.sparks(e._x, e._y - 90); } };
  },
  async compare(t, r, c) {
    if (!r.stay) await J.place(...kit.DOG.mid, t); const X = sides(r), L = c.set || ['left', 'right'].map((z, i) => { const x = X[i], [px, py] = kit.at(z), e = kcard(x.f, px, py, { w: 350 }); e._it = x; return e; });
    return { L, right: async (e) => { win(e); const k = e._x < 640; await J.go(k ? 580 : 700, 668, 'walk', t); J.dog.flip = k ? -1 : 1; await J.sitDown(t); } };
  },
  async pair(t, r) {
    await home(t); const [x, y] = kit.at('cue'), s = kcard('shade', x, y, { tag: 'div', w: 176, html: `<span class="kshade">${r.a.html || pic(r.a.f, 176)}</span>` }), L = on('side', r, { w: r.big || 310, gap: 60 });
    return { L, extra: [s], right: async (e) => { J.sparks(e._x, e._y - 60); await fly(e, x, y, 176 / parseFloat(e.style.width) / 12.8, t); s.style.opacity = 0; sfx('click'); } };
  },
  async sort(t, r) {
    await home(t); const b = kcard('prop.basket', 796, 600, { tag: 'div', w: 230, cls: 'bare', z: 850 }), L = on('play', r, { w: 270, gap: 90 });
    return { L, extra: [b], right: async (e) => { J.sparks(e._x, e._y - 60); await fly(e, 796, 560, .42, t); sfx('thud'); again(b, 'kwig'); } };
  },
  async stamp(t, r) { await home(t); const L = on('side', r, { w: r.big || 330, gap: 56 }), X = []; return { L, extra: X, right: async (e) => { sfx('thud'); const s = mk('div', 'kstamp', e._x + 95, e._y + 95, pic('paw')); X.push(s); J.sparks(e._x + 95, e._y + 40); again(e, 'kwig'); await J.wait(.3, t); } }; },
  async command(t, r) { await home(t); const L = on('side', r, { w: Math.min(330, r.big || 300), gap: 56 }); return { L, right: async (e, first) => { glow(e, true); if (first) await first; await act(t, e._it.text || ''); } }; },
  async teach(t, r) {
    await home(t); const L = on('play', r, { w: 226, gap: 140, v: 0 });
    return { L, after: async (bad) => { await J.go(bad._x - 60, 695, 'walk', t); J.dog.flip = 1; J.setSprite('sit1', .18); wobble(bad); sfx('tick'); await J.wait(.7, t); }, right: async (e) => { win(e); await J.go(e._x - 60, 695, 'walk', t); J.dog.flip = 1; await J.sitDown(t); } };
  },
  // 그림책 장면: 그곳의 배경에 넷이 놓여 있고, 물을 때는 둘만 밝고 눌린다
  async picture(t, r, c) {
    await home(t); if (!c.four) c.four = await scene4(t, r.four, c); const L = shuffle([r.a, r.b]).map((x) => { const e = c.four.find((o) => o._it.f === x.f); e._it = x; return e; }); c.four.forEach((e) => e.classList.toggle('off', !L.includes(e))); L.forEach(kit.pop);
    return { L, keep: true, right: async (e) => win(e) };
  },
};
async function scene4(t, four, c) {
  const P = kit.lay('side', 4, { w: 236, per: 2, gap: 150, gy: 36 }), E = four.map((x, i) => { const e = kcard(x.f, P[i].x + (i < 2 ? -30 : 30), P[i].y, { w: P[i].w, cls: 'round' }); e._it = x; return e; });
  await J.wait(.5, t); const left = new Set(E); let idle = 0;      // 먼저 넷을 눌러 본다. 누르면 이름을 말한다. 다 눌러 보면(또는 오래 가만히 있으면) 묻기로 넘어간다
  for (let i = 0; left.size && i < 8; i++) {
    const w = [...left][0]; if (!i) F.nudge(w._x, w._y); const e = await tap(E, t, () => { if (++idle > 1) w.dispatchEvent(new Event('pointerdown')); else F.nudge(w._x, w._y); }, w); if (idle > 1) break;
    left.delete(e); win(e); await say(e._it.name); chk(t); e.classList.remove('up'); await J.wait(.25, t);
  }
  return E;
}

// 한 판. 돌려주는 것: 틀린 수
export async function round(t, r, c) {
  F.turn('jo'); if (r.m !== 'picture' && c.four) { leave(c.four); c.four = null; await J.wait(.5, t); } if (!r.stay && c.set) { leave(c.set); c.set = null; await J.wait(.45, t); }
  const s = await M[r.m](t, r, c), { L } = s, good = L.find((e) => e._it === r.a), bad = L.find((e) => e !== good); if (!s.keep && !r.stay) L.forEach((e) => { e.classList.add('inn'); setTimeout(() => e.classList.remove('inn'), 520 / J.speed); });
  L.forEach((e) => { e.dataset.id = e._it.id || ''; }); await J.wait(.5, t); let miss = 0, praise = null;
  const hint = () => { glow(good, true); F.nudge(good._x, good._y); };
  if (r.mode === 'demo') { await speak(r.q, t); chk(t); if (s.after) await s.after(bad); await J.wait(.35, t); await F.showTap(good._x, good._y, t); }
  else for (;;) {
    if (r.mode === 'together' && !miss) { await say('fb.together'); chk(t); await rest(t); } const q = speak(r.q, t); if (r.full && !miss) await q; if (s.after && !miss) { await q; chk(t); await s.after(bad); }
    if (r.mode === 'together' || miss > 1) hint(); const e = await tap(L, t, () => { speak(r.q, t); if (miss > 1 || r.mode === 'together') F.nudge(good._x, good._y); }, good); glow(good, false); if (e === good) break;
    miss++; if (c.onMiss) c.onMiss(r); wobble(e); await Promise.all([J.hmm(t), e._it.name ? (typeof e._it.name === 'function' ? say('fb.this').then(() => e._it.name(t)) : say('fb.this', e._it.name)) : say('fb.again.1')]); chk(t); await rest(t);
  }
  V.stop(); if (r.mode === 'demo') F.turn('jo', 'bright'); sfx('spark'); L.forEach((e) => e !== good && e.classList.add('off')); const mim = r.mode === 'alone' && !r.quiet && r.a.mim, nm = r.a.name ? Promise.resolve(speak(r.a.name, t)).then(() => mim && t === J.seq && rest(t).then(() => { again(good, 'kwig'); return say(mim); })) : J.wait(.2, t); await Promise.all([s.right(good, nm), nm]); chk(t);
  if (r.mode !== 'demo' && !miss && !mim && !r.quiet && (c.n = (c.n || 0) + 1) % 2 === 0) praise = rest(t).then(() => say('fb.good.' + (c.p = ((c.p || 0) % 3) + 1)));
  if (!r.still) await Promise.all([r.m === 'command' ? null : J.good(t), praise]); if (r.after) await r.after(good); await J.wait(.35, t); L.forEach((e) => e.classList.remove('off', 'up', 'glow'));
  if (s.extra) leave(s.extra); if (r.next) c.set = L; else if (!s.keep) { leave(L); c.set = null; await J.wait(.5, t); } return miss;
}

