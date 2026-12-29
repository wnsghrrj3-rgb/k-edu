// 7 시키기 — 그림 단추 둘(3단계는 셋). 말을 듣고 누르면 조림이가 그 동작을 한다. 틀린 것을 눌러도 그 동작을 해 보인다. 공통 것은 단추의 말과 동작이 정해져 있어 따로 둔다.
// 판: toRound 가 준 것(W · opts · names · ans)     act(t, 낱말) 은 조림이 가르치기도 쓴다
import { F, J, kit, METHODS, sfx, ear, textOf } from '../en.js';
const { ACTS } = METHODS[7], BODY = { eye: [.47, .2], nose: [.61, .26], mouth: [.62, .4], hand: [.52, .92], foot: [.34, .93] }, MID = kit.DOG.mid;
// 잠깐 나왔다 들어가는 것(물건 하나). 놀이가 멈춰도 남지 않는다
const box = (f, x, y, w, z = 730) => kit.card(f, x, y, { w, tag: 'div', cls: 'thing eact', z }), using = async (L, fn) => { try { await fn(...L); } finally { L.forEach((e) => e.remove()); } };
const put = (e, x, y) => { e.style.left = F.pc(x); e.style.top = (y / 7.2) + '%'; }, fly = (t, e, [x0, y0], [x1, y1], s, h = 0) => J.tween(s, (p) => put(e, x0 + (x1 - x0) * p, y0 + (y1 - y0) * p - h * 4 * p * (1 - p)), t);
const drink = async (t) => { await J.front(t); await using([box('card.water', ...J.point(.94, .52), 92)], async () => { await J.show('wink', .14, 0, t); for (let i = 0; i < 3; i++) { sfx('bubble'); J.dog.s = -.06; await J.wait(.45, t); } }); J.setSprite('sit0', .16); };
const walk = async (t) => { const x = J.dog.x; await J.go(x + (x < 760 ? 230 : -230), J.dog.y, 'walk', t); J.setSprite('side0', .14); await J.wait(.2, t); };
// 「Touch your nose!」: 앞발이 그곳에 톡 닿는다
const touch = (w) => async (t) => { await J.front(t); const [x, y] = J.point(...BODY[w]), [x0, y0] = J.point(.9, .75), e = F.mk('div', 'epaw', x0, y0, kit.face('paw')); try { await J.wait(.15, t); F.mv(e, x, y); await J.wait(.45, t); sfx('pop'); J.dog.s = -.07; J.sparks(x, y - 14); await J.wait(1, t); } finally { e.remove(); } };
const side = async (t, n = 'side0') => { J.dog.flip = 1; await J.standUp(t); if (n !== 'side0') J.setSprite(n, .14); };
const door = (from, to) => async (t) => { const [x, y] = [J.dog.x + 210, J.dog.y - 120]; await side(t); await using([box(from, x, y, 230)], async (e) => { await J.wait(.35, t); await J.go(J.dog.x + 60, J.dog.y, 'walk', t); J.setSprite('side1', .1); e.innerHTML = kit.face(to); sfx(to === 'card.door' ? 'thud' : 'pop'); await J.wait(.9, t); }); };
const drops = (n, k = 'drop') => async (t) => { for (let i = 0; i < n; i++) { const [x, y] = J.point(i % 2 ? .64 : .4, .3); J.fx(k, x, y); J.dog.s = -.03; await J.wait(.28, t); } };
const NOTE = '<svg viewBox="0 0 40 50"><path d="M16 40V10l18-6v28" fill="none" stroke="#a07be0" stroke-width="5"/><ellipse cx="10" cy="41" rx="8" ry="6" fill="#a07be0"/><ellipse cx="28" cy="34" rx="8" ry="6" fill="#a07be0"/></svg>';
const WATER = '<svg viewBox="0 0 700 150" width="100%"><path d="M0 34q35-28 70 0t70 0 70 0 70 0 70 0 70 0 70 0 70 0 70 0 70 0V150H0z" fill="#6fc3ef" opacity=".86"/><path d="M0 62q35-22 70 0t70 0 70 0 70 0 70 0 70 0 70 0 70 0 70 0 70 0" fill="none" stroke="#d8f1fd" stroke-width="6" stroke-linecap="round"/></svg>';
const lift = (t, s, up, fn) => J.tween(s, (p) => { J.dog.hop = up(p); if (fn) fn(p); }, t).finally(() => { J.dog.hop = 0; });
const GO = {
  hello: ACTS.hi.go, 'bye-bye': ACTS.bye.go, drink, walk,
  stand: async (t) => { await J.sitDown(t); await J.wait(.3, t); await side(t); J.dog.s = .06; await J.wait(.8, t); },
  open: door('card.door', 'word.open_door'), close: door('word.open_door', 'card.door'), wash: (t) => ACTS.ear.go(t),
  laugh: async (t) => { await J.front(t); J.setSprite('laugh', .12); for (let i = 0; i < 5; i++) { J.dog.s = i % 2 ? .05 : -.07; await J.wait(.26, t); } },
  cry: async (t) => { await J.front(t); J.setSprite('sit3', .12); await drops(5)(t); },
  hop: async (t) => { await J.sitDown(t); for (let i = 0; i < 3; i++) { sfx('pop'); await J.hopUp(t, 74); } },
  swim: async (t) => { await side(t, 'walk1'); const x0 = J.dog.x, e = F.mk('div', 'ewater', x0, J.dog.y - 22, WATER); Object.assign(e.style, { width: F.pc(700), zIndex: 735, pointerEvents: 'none' }); try { sfx('water'); await J.tween(2, (p) => { J.dog.x = x0 + Math.sin(p * 6.28) * 90; J.dog.hop = 10 + Math.sin(p * 18) * 9; J.dog.flip = Math.cos(p * 6.28) >= 0 ? 1 : -1; if (Math.random() < .12) J.fx('drop', J.dog.x + 90, J.dog.y - 90); }, t); } finally { e.remove(); J.dog.hop = 0; J.dog.x = x0; J.dog.flip = 1; } },
  fly: async (t) => { await J.front(t); await using([box('en.wings', J.dog.x, J.dog.y - 150, 330, 500)], async (e) => { sfx('pop'); J.setSprite('laugh', .12); const x0 = J.dog.x; await lift(t, 2, (p) => Math.sin(p * Math.PI) * 120, (p) => { J.dog.x = x0 + Math.sin(p * 6.28) * 60; put(e, J.dog.x, J.dog.y - 150 - J.dog.hop); e.style.scale = `1 ${.86 + .2 * Math.sin(p * 40)}`; }); J.dog.x = x0; }); },
  sing: async (t) => { await J.front(t); J.setSprite('laugh', .12); for (let i = 0; i < 5; i++) { const [x, y] = J.point(i % 2 ? .95 : .05, .15), e = F.mk('div', 'enote', x, y, NOTE); Object.assign(e.style, { width: F.pc(44), pointerEvents: 'none', transition: 'all .8s' }); requestAnimationFrame(() => { put(e, x + (i % 2 ? 40 : -40), y - 60); e.style.opacity = 0; }); setTimeout(() => e.remove(), 900 / J.speed); sfx('tweet'); J.dog.s = i % 2 ? .05 : -.05; await J.wait(.36, t); } },
  throw: async (t) => { await J.front(t); const a = J.point(.95, .55); await using([box('card.ball', ...a, 74)], async (e) => { J.setSprite('wave', .1); await J.wait(.3, t); sfx('pop'); await fly(t, e, a, [a[0] + 330, a[1] + 60], .8, 150); await J.wait(.2, t); }); },
  catch: async (t) => { await J.want(['br0'], t); await J.front(t); const b = J.point(.6, .42), a = [b[0] + 340, b[1] + 40]; await using([box('card.ball', ...a, 74, 740)], async (e) => { await J.wait(.2, t); await fly(t, e, a, b, .8, 170); sfx('pop'); J.setSprite('br0', .08); J.dog.s = -.08; await J.wait(.8, t); }); },
  kick: async (t) => { await side(t); const a = [J.dog.x + 128, J.dog.y - 34]; await using([box('card.ball', ...a, 80)], async (e) => { await J.wait(.25, t); J.setSprite('walk1', .08); J.dog.s = -.07; sfx('thud'); await fly(t, e, a, [a[0] + 330, a[1]], .8, 70); await J.wait(.2, t); }); },
  push: async (t) => { await side(t); const x0 = J.dog.x - 90, y = J.dog.y; await J.go(x0, y, 'walk', t); J.dog.flip = 1; const e = box('prop.box', x0 + 190, y - 62, 160); await using([e], async () => { await J.wait(.2, t); const go = J.go(x0 + 190, y, 'walk', t); const id = setInterval(() => put(e, J.dog.x + 190, y - 62), 16); try { await go; } finally { clearInterval(id); } sfx('thud'); await J.wait(.4, t); }); },
  pull: async (t) => { await side(t); const x0 = J.dog.x + 60, y = J.dog.y; const e = box('prop.box', x0 - 220, y - 62, 160), k = F.mk('div', 'erope', x0 - 110, y - 80, '<svg viewBox="0 0 120 20" width="100%"><path d="M4 10q28 8 56 0t56 0" fill="none" stroke="#b9772f" stroke-width="7" stroke-linecap="round"/></svg>'); Object.assign(k.style, { width: F.pc(110), zIndex: 732, pointerEvents: 'none' }); await using([e, k], async () => { await J.go(x0, y, 'walk', t); const go = J.go(x0 + 170, y, 'walk', t); const id = setInterval(() => { put(e, J.dog.x - 220, y - 62); put(k, J.dog.x - 110, y - 80); }, 16); try { await go; } finally { clearInterval(id); } await J.wait(.4, t); }); },
  draw: async (t) => { await J.front(t); const [x, y] = J.point(1.25, .45), e = F.mk('div', 'epaper', x, y, '<svg viewBox="0 0 120 100" width="100%"><rect x="4" y="4" width="112" height="92" rx="6" fill="#fff" stroke="#d8cbb8" stroke-width="4"/><path d="M24 66q12-44 30-20t26-12 20 26" fill="none" stroke="#ef6f5a" stroke-width="7" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/></svg>'); Object.assign(e.style, { width: F.pc(170), zIndex: 730, pointerEvents: 'none' }); const p = e.querySelectorAll('path')[0]; await using([e, box('card.crayon', x - 50, y + 10, 66, 740)], async (q, k) => { await J.tween(1.5, (u) => { p.setAttribute('stroke-dashoffset', 1 - u); put(k, x - 46 + u * 100, y + 6 + Math.sin(u * 14) * 18); }, t); await J.wait(.5, t); }); },
  read: async (t) => { await J.front(t); await using([box('card.book', ...J.point(.5, .86), 150, 740)], async () => { for (const s of ['sit1', 'sit0', 'sit1', 'laugh']) { J.setSprite(s, .16); await J.wait(.45, t); } }); },
  climb: async (t) => { await side(t); await using([box('en.ladder', J.dog.x + 70, J.dog.y - 190, 300, 600)], async () => { await J.wait(.2, t); await lift(t, 1.7, (p) => Math.min(1, p * 1.4) * 150 + Math.abs(Math.sin(p * 16)) * 8); }); },
};
export async function act(t, w) { try { await (BODY[w] ? touch(w) : GO[w] || ACTS[w].go)(t); } finally { J.dog.hop = 0; } }
export const acts = (w) => !!(BODY[w] || GO[w] || ACTS[w]);
export async function run(c, r) {
  const { t } = c, n = r.opts.length, P = kit.lay('top', n, { w: 192, gap: n > 2 ? 64 : 90 }); await J.place(...MID, t);
  const B = r.opts.map((f, i) => { const e = kit.put(f, P[i], { cls: 'act' }); e._i = i; e.setAttribute('aria-label', textOf(r.W[i])); return e; }), right = B[r.ans], E = ear(); await c.ask(); kit.pop(E);
  for (;;) {
    const e = await c.pick([...B, E], right); if (e === E) { c.again(); kit.pop(E); continue; } F.glow(e, true); const ok = e === right;
    const said = ok ? c.praise() : c.talk(r.names[e._i]); E.style.visibility = 'hidden'; await act(t, r.W[e._i]); await said; F.chk(t); F.glow(e, false); await J.place(...MID, t); E.style.visibility = '';
    if (ok) break; c.told = true; await c.wrong(); c.again();
  }
  await c.right(); kit.leave(B, E);
}
