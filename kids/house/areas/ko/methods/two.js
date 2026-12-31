// 몇 가운데 고르기 — 이 영역의 방법들(그림책 장면 · 듣고 고르기 · 물어 오기 · 숨바꼭질 · 견주기 · 짝 맞추기 · 정리하기 · 도장 찍기 · 시키기 · 조림이 가르치기 · 징검다리)은 모두 이 한 판의 모양만 다르다. 보기는 1 · 2단계 둘, 3단계 셋.
// 공통 방법을 그대로 못 쓰는 까닭: 틀렸을 때 「이건 ○○」 하고 다시 묻는 차례와, 말 줄(단계의 빠르기)이 다르다. 카드 · 구역 · 누르기는 공통 도구(kit)의 것이다.
//   판 하나 { m 방법, a 맞는 것, b · d 다른 것, q 물음의 열쇠들(또는 하는 일), mode demo|together|alone, four 넷(그림책 장면), full 끝까지 듣고 고르기, stay 앞 판의 것을 그대로 둔다, big 그림 너비, top 위에 보여 줄 것(글자 딱지), help 도움 귀를 눌렀을 때 }
//   것 하나 { f 그림(또는 html · ch 낱자 카드 · txt 글자 카드), word 그림 아래의 글자, name 이름의 열쇠(또는 하는 일), text 글(조림이가 할 일을 고를 때) }
import { F, J, V, N, kit, say, rest, pic, kcard, lcard, tcard, label, wtag, follow, tap, again, act, ear, sfx, glow, wobble, shuffle, leave, move, pop } from '../ko.js';
const { mk, chk } = F, LEFT = kit.DOG.left, COVER = ['prop.box', 'toy.living.cushion.full', 'prop.laundrybasket', 'prop.blanket'];
export const put = (x, X, Y, o = {}) => { const e = x.ch ? lcard(x.ch, X, Y, { ...o, w: Math.min(o.w, o.h || o.w) * .94, cls: (o.cls || '').replace('bare', '') }) : x.txt ? tcard(x.txt, X, Y, { ...o, w: Math.min(o.w, 300), h: Math.min(o.w, 300) * .62 }) : kcard(x.f || 'name', X, Y, { ...o, html: x.html, word: o.bare || x.late ? '' : x.word }); e._it = x; if (x.late) e._late = () => { if (!e._lab) { e._lab = 1; label(e, x.word); } }; return e; };
const all = (r) => [r.a, r.b, r.d].filter(Boolean), sides = (r) => (r.l ? [r.l, r.r] : shuffle(all(r)));      // l · r 를 정해 주면 그 자리에(반대말의 한 짝은 두 번 묻는 동안 자리를 바꾸지 않는다)
const speak = (x, t) => (typeof x === 'function' ? x(t) : say(x)), UNDER = [352, 1240, 348, 708];
// 보기들을 구역에 놓는다. 글자가 붙는 그림은 조금 길쭉하게
const on = (z, r, o) => { const L = sides(r), n = L.length, w = Math.min(o.w, n > 2 ? 276 : 999), tall = L.some((x) => x.word), P = kit.lay(r.top && z !== 'low' ? UNDER : z, n, { ...o, w, h: o.h || (tall ? w * 1.16 : w), gap: n > 2 ? 26 : o.gap }); return L.map((x, i) => put(x, P[i].x, P[i].y, { w: tall && !o.h ? Math.min(P[i].w, P[i].h / 1.05) : P[i].w, h: P[i].h, cls: o.cls })); };
const home = (t) => (Math.abs(J.dog.x - LEFT[0]) > 30 || Math.abs(J.dog.y - LEFT[1]) > 30 ? J.place(...LEFT, t) : null), fly = async (e, x, y, k, t) => { const [a, b] = [e._x, e._y]; e.style.zIndex = 870; e.style.transformOrigin = '0 0'; await J.tween(.55, (p) => { const q = p * p * (3 - 2 * p); move(e, a + (x - a) * q, b + (y - b) * q - 90 * Math.sin(p * Math.PI)); e.style.scale = 1 + (k - 1) * q; }, t); };
const win = (e) => { J.sparks(e._x, e._y - 60); e.classList.add('up'); again(e, 'kwig'); }, wide = (e) => parseFloat(e.style.width) * 12.8;

// 방법마다: 놓기 → { L 보기들, extra 같이 치울 것, right 맞혔을 때, before 묻기 앞, after 물은 뒤, tap 누르기를 스스로 받을 때 }
const M = {
  async listen(t, r) { await home(t); const L = on('side', r, { w: r.big || 330, gap: 56 }), X = []; if (!r.top) { const sp = ear(...kit.at('cue')); sp.addEventListener('pointerdown', () => speak(r.q, t)); X.push(sp); } return { L, extra: X, right: async (e) => win(e) }; },
  async fetch(t, r) {
    await home(t); const L = on('side', r, { w: Math.min(290, r.big || 260), gap: 80, v: .82, cls: 'bare' });
    return { L, right: async (e) => { J.sparks(e._x, e._y - 60); await J.go(e._x - 190, 650, 'run', t); J.dog.flip = 1; await J.show('sniff', .1, 0, t); await J.wait(.25, t); sfx('pop'); L.forEach((x) => { if (x !== e) x.style.opacity = 0; }); e.classList.add('carried'); J.setSprite('walk0', .1); follow(e, .97, .5); await J.go(420, 652, 'walk', t); J.dog.flip = 1; await J.sitDown(t); e._fol = 0; move(e, 700, 530); pop(e); } };
  },
  async hide(t, r) {
    await home(t); const X = sides(r), P = kit.lay(r.top ? UNDER : 'side', X.length, { w: X.length > 2 ? 270 : 300, h: 340, gap: X.length > 2 ? 26 : 70, v: .6 }), C = shuffle(COVER).slice(0, X.length), L = X.map((x, i) => { const p = P[i], e = kcard('x', p.x, p.y, { w: p.w, h: p.h, cls: 'bare', html: `<span class="hid"><i class="pk" style="--w:${F.pc(p.w * .7)}">${x.html || pic(x.f, p.w * .7)}</i><i class="cv" style="--w:${F.pc(p.w)}">${pic(C[i], p.w)}</i></span>` }); e._it = x; e.dataset.f = x.f || 'name'; e._late = () => { if (x.word && !e._lab) { e._lab = 1; label(e.querySelector('.pk'), x.word); } }; return e; });
    return { L, right: async (e) => { sfx('boing'); e._late(); e.querySelector('.hid').classList.add('op'); await J.wait(.35, t); J.sparks(e._x, e._y - 90); }, peek: (e) => { e._late(); e.querySelector('.hid').classList.add('op'); }, shut: (e) => e.querySelector('.hid').classList.remove('op') };
  },
  async compare(t, r, c) {
    if (sides(r).length > 2) return M.listen(t, r); if (!r.stay) await J.place(...kit.DOG.mid, t); const X = sides(r), L = c.set || ['left', 'right'].map((z, i) => put(X[i], ...kit.at(z), { w: 350, h: X[i].word ? 382 : 350 }));
    return { L, right: async (e) => { win(e); const k = e._x < 640; await J.go(k ? 580 : 700, 668, 'walk', t); J.dog.flip = k ? -1 : 1; await J.sitDown(t); } };
  },
  // 짝 맞추기: 그 그림의 그림자(또는 r.top 의 글자 딱지)에 맞는 것이 날아가 붙는다
  async pair(t, r) {
    await home(t); if (r.top) { const L = on('side', r, { w: 270, gap: 60 }); return { L, right: async (e) => { J.sparks(e._x, e._y - 60); const T = r._top, k = 150 / (e.offsetHeight * 1280 / F.stage.clientWidth); await fly(e, Math.min(1130, T._x + wide(T) / 2 + 100), T._y, k, t); sfx('click'); J.sparks(T._x, T._y - 40); } }; }
    const [x, y] = kit.at('cue'), s = kcard('shade', x, y, { tag: 'div', w: 176, html: `<span class="kshade">${r.a.html || pic(r.a.f, 176)}</span>` }), L = on('side', r, { w: r.big || 310, gap: 60 });
    return { L, extra: [s], right: async (e) => { J.sparks(e._x, e._y - 60); await fly(e, x, y, 176 / wide(e), t); s.style.opacity = 0; sfx('click'); } };
  },
  // 낱자의 짝: 위의 낱자 카드에, 그 낱자로 시작하는 낱말 그림을 끌어다 붙인다(눌러도 된다)
  async match(t, r) {
    await home(t); const k = lcard(r.ch, 796, 226, { w: 190, tag: 'div' }), L = on([352, 1240, 346, 708], r, { w: 280, gap: 110 });
    return { L, extra: [k], tap: (idle) => F.grab(L, L, [k], t, idle), right: async (e) => { J.sparks(796, 180); sfx('click'); await fly(e, 796 + 210, 236, .74, t); glow(k, true); glow(e, true); again(k, 'kwig'); } };
  },
  async sort(t, r) {
    await home(t); const b = kcard('prop.basket', 796, 616, { tag: 'div', w: 210, cls: 'bare', z: 850 }), L = on([352, 1240, 132, 474], r, { w: 280, gap: 90 });
    return { L, extra: [b], right: async (e) => { J.sparks(e._x, e._y - 60); await fly(e, 796, 560, .42, t); sfx('thud'); again(b, 'kwig'); } };
  },
  async stamp(t, r) { await home(t); const L = on('side', r, { w: r.big || (r.top ? 260 : 330), gap: 56 }), X = []; return { L, extra: X, right: async (e) => { sfx('thud'); const w = wide(e) * .3, s = mk('div', 'kstamp', e._x + w, e._y - w, pic('paw')); X.push(s); J.sparks(e._x + w, e._y - w - 50); again(e, 'kwig'); await J.wait(.3, t); } }; },
  async command(t, r) { await home(t); const L = on('side', r, { w: Math.min(330, r.big || 300), gap: 56 }); return { L, right: async (e, first) => { glow(e, true); if (first) await first; await act(t, e._it.text || ''); } }; },
  async teach(t, r) {
    await home(t); const L = on([352, 1240, 116, 470], r, { w: 212, gap: 130, v: 0 });
    return { L, after: async (bad) => { await J.go(bad._x - 60, 695, 'walk', t); J.dog.flip = 1; J.setSprite('sit1', .18); wobble(bad); sfx('tick'); await J.wait(.7, t); }, right: async (e) => { win(e); await J.go(e._x - 60, 695, 'walk', t); J.dog.flip = 1; await J.sitDown(t); } };
  },
  // 징검다리: 물 위의 돌마다 하나씩. 맞는 돌을 누르면 조림이가 그 돌로 폴짝 건너간다
  async stepping(t, r) {
    await home(t); const w = mk('div', 'kwater', 796, 628, ''), L = on([352, 1240, r.top ? 300 : 132, 520], r, { w: r.top ? 210 : 270, gap: 90 }), S = L.map((e) => kcard('prop.stone.pond', e._x, 622, { tag: 'div', w: 230, h: 150, cls: 'bare', z: 2 }));
    return { L, extra: [w, ...S], right: async (e) => { win(e); const X = L.map((o) => o._x).sort((a, b) => a - b), x = e._x; for (const s of X.filter((k) => k < x)) { await J.go(s, 690, 'run', t); } sfx('spring'); J.dog.flip = 1; await J.go(x, 690, 'run', t); await J.hopUp(t); await J.sitDown(t); } };
  },
  // 그림책 장면: 그곳의 배경에 넷(다섯)이 놓여 있고, 물을 때는 그 판의 보기만 밝고 눌린다
  async picture(t, r, c) {
    await home(t); if (!c.four) c.four = await scene4(t, r.four, c); const L = shuffle(all(r)).map((x) => { const e = c.four.find((o) => o._it.f === x.f && o._it.word === x.word); e._it = x; return e; }); c.four.forEach((e) => e.classList.toggle('off', !L.includes(e))); L.forEach(kit.pop);
    return { L, keep: true, right: async (e) => win(e) };
  },
};
async function scene4(t, four, c) {
  const n = four.length, P = n > 4 ? [...kit.lay([352, 1240, 132, 416], 3, { w: 250, h: 276, gap: 40 }), ...kit.lay([352, 1240, 426, 712], 2, { w: 250, h: 276, gap: 40 })] : kit.lay('side', 4, { w: 252, h: 276, per: 2, gap: 130, gy: 14 }), E = four.map((x, i) => put(x, P[i].x, P[i].y, { w: P[i].w, h: P[i].h, cls: 'sheet' }));
  await J.wait(.5, t); const left = new Set(E); let idle = 0;      // 먼저 하나씩 눌러 본다. 누르면 이름을 말한다. 다 눌러 보면(또는 오래 가만히 있으면) 묻기로 넘어간다
  for (let i = 0; left.size && i < 8; i++) {
    const w = [...left][0]; if (!i) F.nudge(w._x, w._y); const e = await tap(E, t, () => { if (++idle > 1) w.dispatchEvent(new Event('pointerdown')); else F.nudge(w._x, w._y); }, w); if (idle > 1) break;
    left.delete(e); win(e); await say(e._it.name); chk(t); e.classList.remove('up'); await J.wait(.25, t);
  }
  return E;
}

// 한 판. 돌려주는 것: 틀린 수
export async function round(t, r, c) {
  F.turn('jo'); if (r.m !== 'picture' && c.four) { leave(c.four); c.four = null; await J.wait(.5, t); } if (!r.stay && c.set) { leave(c.set); c.set = null; await J.wait(.45, t); }
  let tops = []; if (r.top) { tops = await r.top(t, r); r._top = tops[0]; if (r.help) { const sp = ear(...kit.at('cue')); sp.addEventListener('pointerdown', () => { V.tapped(); r.help(t, tops[0]); }); tops.push(sp); } }
  const s = await M[r.m](t, r, c), { L } = s, good = L.find((e) => e._it === r.a), bads = L.filter((e) => e !== good); if (!s.keep && !r.stay) L.forEach((e) => { e.classList.add('inn'); setTimeout(() => e.classList.remove('inn'), 520 / J.speed); });
  L.forEach((e) => { e.dataset.id = e._it.id || ''; }); await J.wait(.5, t); let miss = 0, praise = null; const ask = () => (r.q ? speak(r.q, t) : Promise.resolve());
  const hint = () => { glow(good, true); F.nudge(good._x, good._y); }, idle = () => { if (r.help && !r.q) r.help(t, tops[0]); else ask(); if (miss > 1 || r.mode === 'together') F.nudge(good._x, good._y); };
  if (r.mode === 'demo') { if (r.q) await ask(); else if (r.help) await r.help(t, tops[0]); chk(t); if (s.after) await s.after(bads[0]); await J.wait(.35, t); await F.showTap(good._x, good._y, t); }
  else for (;;) {
    if (r.mode === 'together' && !miss) { await say('fb.together'); chk(t); await rest(t); } const q = ask(); if (r.full && !miss) await q; if (s.after && !miss) { await q; chk(t); await s.after(bads[0]); }
    if (r.mode === 'together' || miss > 1) hint(); F.expect(good); const e = s.tap ? (await s.tap(idle)).item : await tap(L, t, idle, good); glow(good, false); if (e === good) break;
    miss++; if (c.onMiss) c.onMiss(r); wobble(e); if (e._late) e._late(); if (s.peek) s.peek(e); await Promise.all([J.hmm(t), e._it.name ? (typeof e._it.name === 'function' ? say('fb.this').then(() => e._it.name(t)) : say('fb.this', e._it.name)) : say('fb.again.1')]); chk(t); if (s.shut) s.shut(e); await rest(t);
  }
  V.stop(); if (r.mode === 'demo') F.turn('jo', 'bright'); sfx('spark'); if (good._late && !s.peek) good._late(); bads.forEach((e) => e.classList.add('off')); const mim = r.mode === 'alone' && !r.quiet && r.a.mim, nm = r.told ? Promise.resolve(r.told(t, good, tops[0])) : r.a.name ? Promise.resolve(speak(r.a.name, t)).then(() => mim && t === J.seq && rest(t).then(() => { again(good, 'kwig'); const h = good.offsetHeight * 640 / F.stage.clientWidth, g = wtag(r.a.mt, good._x, Math.max(116, good._y - h - 34), 50); (s.extra = s.extra || []).push(g); return say(mim); })) : J.wait(.2, t); await Promise.all([s.right(good, nm), nm]); chk(t);
  if (r.mode !== 'demo' && !miss && !mim && !r.quiet && (c.n = (c.n || 0) + 1) % 2 === 0) praise = rest(t).then(() => say('fb.good.' + (c.p = ((c.p || 0) % 3) + 1)));
  if (!r.still) await Promise.all([r.m === 'command' ? null : J.good(t), praise]); if (r.after) await r.after(good, bads); await J.wait(.35, t); L.forEach((e) => e.classList.remove('off', 'up', 'glow'));
  leave(s.extra || [], tops); if (r.next) c.set = L; else if (!s.keep) { leave(L); c.set = null; await J.wait(.5, t); } return miss;
}
