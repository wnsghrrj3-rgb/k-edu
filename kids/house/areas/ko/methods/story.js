// 조림이 이야기 — 장면 셋. 금색으로 빛나는 것을 누르면 말이 들리고 다음으로. 여섯 초 가만히 있으면 앞의 말을 다시. 글도 틀림도 없다.
// 장면마다 무엇이 어디에 놓이고 누르면 무엇이 일어나는지는 아래 SC 에 말 줄 번호로 적혀 있다. 말과 누를 것의 이름은 자료(cells.json)의 것이다
//   [누를 것, 누른 뒤 하는 일, 들어올 때 할 일]     누를 것: P(그림, x, y, 너비) · H(x, y, 너비, 높이) 배경의 한 곳 · D() 조림이 · D(u, v, 너비) 조림이의 한 곳
import { F, J, V, Place, kit, say, rest, kcard, hot, hold, away, act, weather, tap, again, sfx, glow, leave, wtag, litIn, KEY, tcard, N } from '../ko.js';
import { run, target } from './script.js'; import { S2 } from './scenes2.js'; import { S3 } from './scenes3.js'; import { band, bandOut } from './read.js';
const P = (f, x, y, w, o) => ({ f, x, y, w, ...o }), H = (x, y, w, h) => ({ hot: [x, y, w, h] }), D = (u = .5, v = .5, w = 330) => ({ dog: [u, v, w] });
const to = (e, x, y, sec, t, o = {}) => { const a = e._x, b = e._y, k = parseFloat(e.style.scale) || 1; if (o.k || o.spin) e.style.transformOrigin = '0 0'; return J.tween(sec, (p) => { kit.move(e, a + (x - a) * p, b + (y - b) * p - (o.arc || 0) * Math.sin(p * Math.PI)); if (o.k) e.style.scale = k + (o.k - k) * p; if (o.spin) e.style.rotate = o.spin * p + 'deg'; }, t); };
const face = (e, f, w = 200) => { e.innerHTML = kcardHtml(f, w); }, kcardHtml = (f, w) => { const c = kcard(f, -900, -900, { tag: 'div', w, cls: 'bare' }), h = c.innerHTML; c.remove(); return h; };
const wag = async (t) => { await J.show('laugh', .12, 0, t); for (let i = 0; i < 6; i++) { J.dog.lean = i % 2 ? .05 : -.05; await J.wait(.14, t); } J.dog.lean = 0; J.setSprite('sit0', .16); }, happy = async (t) => { await J.hopUp(t); await J.show('laugh', .12, 0, t); J.sparks(...J.point(.9, .1)); await J.wait(.8, t); J.setSprite('sit0', .16); }, bark = async (t) => { sfx('bark'); await J.hopUp(t); };
const drops = async (t, x, y, w, n = 12) => { for (let i = 0; i < n; i++) { J.fx('drop', x + (Math.random() - .5) * w, y); await J.wait(.08, t); } }, come = async (t, x, y = 640) => { J.dog.x = 1450; J.dog.y = y; J.dog.flip = -1; await J.go(x, y, 'run', t); await J.sitDown(t); J.dog.flip = -1; }, stroke = async (t, u, v) => { const [x, y] = J.point(u, v), h = kcard('prop.hand', x, y - 50, { tag: 'div', w: 130, cls: 'bare', z: 890 }); J.setSprite('wink', .14); for (let i = 0; i < 4; i++) await to(h, x + (i % 2 ? -34 : 34), y - 50, .28, t); h.remove(); J.setSprite('sit0', .16); }, pant = async (t) => { J.setSprite('sit2', .1); await J.wait(.8, t); J.setSprite('sit0', .16); };
const rain = (n = 14) => { for (let i = 0; i < n; i++) setTimeout(() => J.fx('drop', 500 + Math.random() * 290, 60 + Math.random() * 120), i * 70); };
// S.o[이름] = 놓아 둔 것. e = 지금 누른 것
const SC = {
  'sy.1.1': [H(640, 250, 232, 384), async (t) => { sfx('doorbell'); await J.wait(.5, t); J.dog.x = 640; J.dog.y = 470; J.dog.flip = 1; J.setSprite('walk0'); await J.go(600, 630, 'walk', t); await J.sitDown(t); }, away],
  'sy.1.2': [D(), async (t) => { await J.show('wave', .16, 0, t); await J.wait(.9, t); await bark(t); }],
  'sy.1.3': [P('card.bread', 960, 590, 190), async (t, e) => { await J.go(790, 640, 'run', t); e.remove(); await act(t, '먹어'); await happy(t); }],
  'sy.2.1': [H(640, 330, 600, 220), async (t) => { sfx('boing'); }, away],
  'sy.2.2': [P('toy.living.cushion.full', 560, 330, 190), async (t, e) => { sfx('boing'); await to(e, 420, 250, .5, t, { arc: 60, spin: -24 }); await J.wait(.5, t); await to(e, 560, 330, .4, t, { spin: 0 }); }],
  'sy.2.3': [D(), async (t, e, S) => { await J.hopUp(t); if (S.h) S.h.remove(); kcard('card.sock', 560, 610, { tag: 'div', w: 130, cls: 'bare' }); await happy(t); }, async (t, S) => { S.h = hold('card.sock', 120, .84, .56); await come(t, 800); }],
  'sy.3.1': [H(236, 360, 440, 190), async (t) => { sfx('water'); await drops(t, 236, 250, 260); }, (t) => J.place(780, 640, t)],
  'sy.3.2': [P('toy.bath.duck.side', 250, 262, 170), async (t, e) => { sfx('quack'); again(e, 'kwig'); face(e, 'toy.bath.duck.quack', 170); await to(e, 330, 262, .8, t, { arc: 20 }); sfx('quack'); again(e, 'kwig'); }],
  'sy.3.3': [D(), async (t) => { await bark(t); await bark(t); await happy(t); }],
  'sy.4.1': [P('toy.door.bell', 470, 232, 140), async (t, e, S) => { sfx('doorbell'); again(e, 'kwig'); await J.wait(.6, t); S.g = kcard('word.grandma', 640, 330, { tag: 'div', w: 230, cls: 'bare' }); pop0(S.g); await to(S.g, 900, 470, 1.1, t, { k: 1.45 }); }, (t) => J.place(420, 640, t)],
  'sy.4.2': [D(), wag],
  'sy.4.3': [(S) => S.g, async (t) => { await J.go(700, 640, 'run', t); J.dog.flip = 1; await J.bubi(t); }],
  'sy.5.1': [D(.45, .93, 190), async (t) => { J.puffs(6); J.setSprite('sit1', .16); await J.wait(.7, t); J.setSprite('sit0', .16); }, async (t, S) => { await J.place(640, 640, t); S.m = [.3, .5, .66].map((u) => { const [x, y] = J.point(u, .97); return kcard('toy.yard.dirt.small', x, y - 4, { tag: 'div', w: 64, cls: 'bare', z: 880 }); }); }],
  'sy.5.2': [P('toy.bath.shower', 520, 230, 200), async (t, e, S) => { sfx('water'); await J.go(560, 640, 'walk', t); await J.sitDown(t); (S.m || []).forEach((x) => x.remove()); sfx('splash'); await drops(t, 560, 330, 200, 18); }],
  'sy.5.3': [P('prop.towel.short', 980, 500, 210), async (t, e) => { await to(e, 560, 540, .7, t, { arc: 60 }); for (let i = 0; i < 6; i++) { J.dog.lean = i % 2 ? .07 : -.07; await J.wait(.14, t); } J.dog.lean = 0; await to(e, 560, 620, .3, t); await happy(t); }],
  'sy.6.1': [D(), async (t) => { await J.sitDown(t); await J.wait(.6, t); }, async (t) => { await J.place(640, 640, t); J.setSprite('walk0', .1); }],
  'sy.6.2': [P('card.ball', 880, 590, 150), async (t, e) => { sfx('spring'); const go = to(e, 940, 220, .9, t, { arc: 40, spin: 300 }); await J.go(880, 640, 'run', t); await J.hopUp(t, 90); await go; await to(e, 1080, 600, .5, t); await J.sitDown(t); }],
  'sy.6.3': [D(.6, .22, 210), async (t) => { await stroke(t, .6, .1); await happy(t); }],
  'sy.7.1': [P('card.ball', 330, 600, 160), async (t, e, S) => { S.b = e; await to(e, 720, 540, 1.6, t, { spin: 620 }); }, (t) => J.place(1080, 640, t)],
  'sy.7.2': [H(640, 330, 600, 220), async (t, e, S) => { sfx('boing'); await to(S.b, 700, 408, .5, t, { k: .4 }); S.b.style.opacity = 0; J.setSprite('sit2', .1); }],
  'sy.7.3': [D(), async (t) => { const [x] = [J.dog.x]; await J.go(760, 560, 'run', t); await J.show('sniff', .1, 0, t); await J.wait(.5, t); hold('card.ball', 120, .92, .5); sfx('pop'); await J.go(x - 260, 650, 'run', t); await J.sitDown(t); await J.wait(.8, t); }],
  'sy.8.1': [P('card.bus', 300, 500, 320), async (t, e) => { sfx('bus'); await to(e, 1500, 500, 2.2, t); e.remove(); }, (t) => J.place(860, 660, t)],
  'sy.8.2': [D(), async (t) => { await bark(t); await J.show('wave', .14, 0, t); await J.wait(.8, t); J.setSprite('sit0', .16); }],
  'sy.8.3': [P('card.bike', 280, 540, 250), async (t, e) => { sfx('bell'); await to(e, 1500, 540, 2, t); e.remove(); await wag(t); }],
  'sy.9.1': [P('card.bread', 540, 300, 300), async (t, e, S) => { S.b = e; again(e, 'kwig'); sfx('pop'); }, (t) => J.place(1060, 650, t)],
  'sy.9.2': [P('card.bread', 810, 340, 130), async (t, e) => { again(e, 'kwig'); sfx('pop'); }],
  'sy.9.3': [D(), async (t, e, S) => { await J.go(720, 640, 'run', t); J.dog.flip = -1; await J.hopUp(t, 100); S.b.remove(); J.dog.flip = 1; await act(t, '먹어'); await happy(t); }],
  'sy.10.1': [H(640, 128, 330, 210), async (t) => { sfx('water'); rain(24); }, (t) => J.place(420, 650, t)],
  'sy.10.2': [P('card.umbrella', 900, 420, 230), async (t, e, S) => { S.u = e; sfx('spring'); await to(e, 900, 380, .5, t, { k: 1.4 }); }],
  'sy.10.3': [D(), async (t, e, S) => { await J.go(900, 668, 'run', t); await J.sitDown(t); await to(S.u, 900, 340, .4, t); await happy(t); }],
  'sy.11.1': [P('prop.leash.long', 760, 590, 200), async (t, e) => { e.remove(); const h = hold('prop.leash.long', 130, .72, .6); await J.go(760, 640, 'walk', t); h.remove(); await J.sitDown(t); }, (t) => J.place(360, 650, t)],
  'sy.11.2': [P('card.bakery', 1085, 330, 340), async (t) => { J.setSprite('sniff', .14); for (let i = 0; i < 3; i++) { J.sparks(1060, 260); await J.wait(.4, t); } await J.sitDown(t); }],
  'sy.11.3': [P('toy.bakery.bell', 790, 230, 150), async (t, e) => { sfx('bell'); again(e, 'kwig'); await happy(t); }],
  'sy.12.1': [P('ko:ball.red', 640, 590, 150), async (t, e, S) => { S.r = e; sfx('spring'); await to(e, 900, 560, .9, t, { arc: 260, spin: 400 }); }, (t) => J.place(330, 650, t)],
  'sy.12.2': [P('ko:ball.blue', 640, 590, 150), async (t, e, S) => { S.b = e; sfx('spring'); await to(e, 1100, 590, .9, t, { arc: 260, spin: 400 }); }],
  'sy.12.3': [D(), async (t, e, S) => { await J.go(780, 650, 'run', t); S.r.remove(); hold('ko:ball.red', 90, .86, .5); sfx('pop'); await J.go(970, 650, 'run', t); S.b.remove(); hold('ko:ball.blue', 90, 1, .58); sfx('pop'); await J.go(640, 650, 'run', t); await J.sitDown(t); await J.wait(1, t); }],
  'sy.13.1': [P('prop.curtain', 920, 420, 430), async (t, e, S) => { S.c = e; again(e, 'kwig'); await J.wait(.5, t); }, away],
  'sy.13.2': [P('card.tail', 1130, 590, 170), async (t, e) => { for (let i = 0; i < 3; i++) { again(e, 'kwig'); await J.wait(.45, t); } e.remove(); }],
  'sy.13.3': [D(), happy, async (t, S) => { J.dog.x = 900; J.dog.y = 660; J.dog.flip = -1; J.setSprite('sit3', .01); await to(S.c, 1150, 330, .6, t, { k: .7 }); }],
  'sy.14.1': [P('card.carrot', 640, 330, 220), async (t, e) => { sfx('click'); again(e, 'kwig'); await J.wait(.5, t); sfx('click'); await to(e, 640, 350, .3, t, { k: .72 }); }, (t, S) => { S.p = kcard('prop.plate', 640, 400, { tag: 'div', w: 290, cls: 'bare', z: 1 }); return J.place(1020, 650, t); }],
  'sy.14.2': [D(), async (t, e, S) => { await J.go(840, 640, 'walk', t); J.dog.flip = -1; await J.sitDown(t); for (let i = 0; i < 3; i++) { sfx('click'); J.setSprite(i % 2 ? 'sit2' : 'laugh', .1); await J.wait(.34, t); } [...F.ui.querySelectorAll('.kc')].filter((x) => x._f === 'card.carrot').forEach((x) => x.remove()); J.setSprite('sit0', .1); J.dog.flip = 1; }],
  'sy.14.3': [(S) => { S.p.remove(); return P('prop.plate', 640, 380, 290); }, async (t, e) => { for (let i = 0; i < 3; i++) { J.sparks(560 + i * 80, 350); await J.wait(.25, t); } await happy(t); }],
  'sy.15.1': [P('toy.door.umbrella.closed', 400, 420, 220), async (t, e) => { sfx('spring'); face(e, 'toy.door.umbrella.open', 220); await to(e, 400, 380, .4, t, { k: 1.4 }); }, (t) => J.place(960, 650, t)],
  'sy.15.2': [P('card.bag', 640, 580, 200), async (t, e) => { again(e, 'kjump'); sfx('pop'); await J.wait(.5, t); }],
  'sy.15.3': [D(), async (t) => { await J.go(760, 610, 'walk', t); await J.sitDown(t); await wag(t); }],
  'sy.16.1': [P('card.butterfly', 330, 260, 180), async (t, e, S) => { S.b = e; await to(e, 640, 330, 1, t, { arc: 80 }); await to(e, 900, 260, 1, t, { arc: -60 }); }, (t) => J.place(420, 650, t)],
  'sy.16.2': [D(), async (t) => { await J.go(700, 640, 'run', t); await J.hopUp(t, 100); await J.hopUp(t, 100); }],
  'sy.16.3': [P('card.flower', 1060, 520, 220), async (t, e, S) => { S.b.style.zIndex = 880; await to(S.b, 1060, 440, 1.1, t, { arc: 60, k: .7 }); J.sparks(1060, 400); await wag(t); }],
  'sy.17.1': [P('card.book', 700, 590, 200), async (t, e) => { sfx('paper'); again(e, 'kwig'); await to(e, 700, 570, .3, t, { k: 1.2 }); }, (t) => { kcard('word.brother', 480, 480, { tag: 'div', w: 330, cls: 'bare' }); return J.place(1120, 650, t); }],
  'sy.17.2': [D(), async (t) => { await J.go(930, 650, 'walk', t); J.dog.flip = -1; await J.sitDown(t); }],
  'sy.17.3': [P('prop.blanket', 1130, 560, 200), async (t, e) => { const s = kcard('word.sister', 1140, 400, { tag: 'div', w: 300, cls: 'bare', z: 5 }); pop0(s); J.dog.flip = 1; await J.lieDown(t); await J.show('sleep', .3, 0, t); await to(e, 930, 620, .8, t, { k: 1.25 }); await J.wait(1.2, t); }],
  'sy.18.1': [D(.12, .72, 190), async (t) => { await wag(t); }],
  'sy.18.2': [D(.34, .5, 210), async (t) => { await stroke(t, .34, .5); }],
  'sy.18.3': [D(), async (t) => { await J.bubi(t); }],
  'sy.19.1': [D(), async (t) => { for (let i = 0; i < 4; i++) { sfx('tak'); J.dog.lean = i % 2 ? .05 : -.02; await J.wait(.22, t); } J.dog.lean = 0; }, async (t) => { await J.place(500, 560, t); await J.show('side1', .14, 0, t); }],
  'sy.19.2': [H(640, 250, 232, 384), async (t, e, S) => { sfx('spring'); S.d = kcard('word.open_door', 640, 250, { tag: 'div', w: 400, cls: 'bare', z: 1 }); await J.sitDown(t); }],
  'sy.19.3': [H(640, 250, 340, 384), async (t) => { await J.go(640, 480, 'run', t); F.ui.replaceChildren(); Place.show('yard'); J.dog.x = -200; J.dog.y = 620; await J.go(1000, 620, 'run', t); await J.go(620, 640, 'run', t); await J.sitDown(t); await happy(t); }],
  'sy.20.1': [P('ko:jar', 420, 570, 220), async (t, e, S) => { S.b = [[620, 330, 120], [820, 250, 150], [980, 380, 100]].map(([x, y, w]) => { const b = kcard('card.bubble', 420, 480, { tag: 'div', w, cls: 'bare' }); to(b, x, y, 1.4, t).catch(() => {}); return b; }); sfx('bubble'); await J.wait(1.4, t); }, (t) => J.place(900, 660, t)],
  'sy.20.2': [P('card.bubble', 640, 420, 170), async (t, e, S) => { sfx('bubble'); S.e = e; await Promise.all([to(e, 640, 200, 1.4, t), ...S.b.map((b) => to(b, b._x + 30, b._y - 90, 1.4, t))]); }],
  'sy.20.3': [D(.82, .36, 170), async (t, e, S) => { const [x, y] = J.point(.84, .34); await to(S.e, x + 20, y, .7, t, { k: .5 }); S.e.remove(); sfx('pop'); J.sparks(x, y); await happy(t); }],
  'sy.21.1': [P('card.fire_truck', 320, 480, 340), async (t, e) => { sfx('bell'); await to(e, 1560, 480, 2.2, t); e.remove(); }, (t) => J.place(700, 670, t)],
  'sy.21.2': [D(), async (t) => { await J.go(860, 670, 'walk', t); await J.sitDown(t); }],
  'sy.21.3': [P('ko:fireman', 420, 480, 330), async (t, e) => { again(e, 'kwig'); J.dog.flip = -1; await J.show('wave', .14, 0, t); await J.wait(1.1, t); J.setSprite('sit0', .16); }],
  'sy.22.1': [P('ko:long.sock', 470, 230, 210), async (t, e, S) => { S.l = e; sfx('wind'); for (let i = 0; i < 3; i++) { again(e, 'kwig'); await J.wait(.45, t); } }, (t) => J.place(900, 650, t)],
  'sy.22.2': [P('ko:short.sock', 760, 210, 180), async (t, e) => { sfx('wind'); for (let i = 0; i < 2; i++) { again(e, 'kwig'); await J.wait(.45, t); } }],
  'sy.22.3': [D(), async (t, e, S) => { J.dog.flip = -1; await J.go(640, 640, 'run', t); await J.hopUp(t, 110); S.l.remove(); hold('ko:long.sock', 150, .9, .66); sfx('pop'); await J.sitDown(t); await J.wait(1.2, t); }],
  'sy.23.1': [P('toy.yard.can.stand', 380, 470, 190), async (t, e) => { face(e, 'toy.yard.can.tilt', 190); sfx('water'); await to(e, 470, 370, .5, t); await drops(t, 580, 420, 60); }, (t) => { kcard('ko:sprout', 590, 560, { tag: 'div', w: 190, cls: 'bare' }); return J.place(980, 650, t); }],
  'sy.23.2': [P('card.rainbow', 760, 250, 320), async (t, e) => { again(e, 'kwig'); J.sparks(760, 160); await to(e, 760, 230, .4, t, { k: 1.2 }); }],
  'sy.23.3': [D(), async (t) => { J.dog.flip = -1; await J.show('sit2', .12, 0, t); await J.wait(1.2, t); await happy(t); }],
  'sy.24.1': [P('card.bag', 560, 580, 220), async (t, e) => { const b = kcard('card.book', 340, 420, { tag: 'div', w: 130, cls: 'bare', z: 880 }); await to(b, 560, 540, .8, t, { arc: 120, k: .5 }); b.remove(); sfx('pop'); again(e, 'kjump'); }, (t) => J.place(790, 660, t)],
  'sy.24.2': [P('word.library', 1085, 330, 340), async (t) => { J.setSprite('sit1', .16); await J.wait(1, t); J.setSprite('sit0', .16); }],
  'sy.24.3': [D(), async (t) => { await wag(t); }],
  'sy.25.1': [P('card.snow', 640, 250, 230), async (t, e) => { sfx('wind'); await to(e, 640, 330, 1, t, { spin: 60 }); }, (t) => J.place(1040, 640, t)],
  'sy.25.2': [P('ko:tracks', 560, 530, 330), async (t) => { for (let i = 0; i < 4; i++) { sfx('tak'); J.sparks(440 + i * 80, 500); await J.wait(.25, t); } }],
  'sy.25.3': [D(), async (t) => { await J.go(760, 620, 'run', t); await J.lieDown(t); for (let i = 0; i < 4; i++) { J.dog.flip *= -1; J.puffs(3); await J.wait(.28, t); } J.dog.flip = 1; await J.sitDown(t); await happy(t); }],
  'sy.26.1': [P('ko:pot', 640, 540, 240), async (t, e, S) => { S.p = e; again(e, 'kwig'); }, (t) => J.place(1000, 650, t)],
  'sy.26.2': [(S) => { S.p.remove(); return P('ko:sprout', 640, 540, 240); }, async (t, e) => { sfx('spring'); again(e, 'kjump'); J.sparks(640, 420); }],
  'sy.26.3': [D(), async (t) => { await J.go(850, 650, 'walk', t); await J.sitDown(t); await happy(t); }],
};
// 2 · 3단계의 짧은 말을 1단계와 같은 꼴로: 장면마다 앞의 것을 치우고 시작한다
const line = (M) => Object.fromEntries(Object.entries(M).flatMap(([no, L]) => L.map(([p, after, before], i) => [`sy.${no}.${i + 1}`, [target(p), (t, e, S) => { S.e = e; return run(after, t, S); }, async (t, S) => { S.o = {}; S.h = null; F.ui.querySelectorAll('.kc,.kwt,.ktx').forEach((e) => e.remove()); await run(before, t, S); }]])));
export const SCENES = { 1: SC, 2: line(S2), 3: line(S3) };
// 그 이야기에서 처음으로 누르는 그림(문의 디딤돌에 쓴다)
export const pressOf = (c) => { const M = SCENES[c.stage] || {}; for (const s of c.items.scenes) { const w = (M[s.say] || [])[0]; if (w && w.f) return w.f; } return ''; }; const pop0 = (e) => kit.pop(e);
export async function story(t, cell, dots) {
  const L = cell.items.scenes, S = { w: weather(cell.items.when), o: {} }, M = SCENES[N]; Place.show(cell.place, { weather: weather(cell.items.when) }); Place.sleepToys(); F.stage.classList.add('telling'); let last = KEY[cell.head];
  for (const [i, s] of L.entries()) {
    const [w0, after, before] = M[s.say]; if (!i && !before) await J.place(640, 640, t); if (before) await before(t, S); F.turn('jo');
    const w = typeof w0 === 'function' ? w0(S) : w0; let e = w, gone = null; if (w.f) e = kcard(w.f, w.x, w.y, { w: w.w, cls: 'bare' }); else if (w.hot) e = gone = hot(...w.hot); else if (w.dog) { const [x, y] = J.point(w.dog[0], w.dog[1]); e = gone = hot(x, y, w.dog[2], w.dog[2], true); }
    e.style.pointerEvents = 'auto'; e.dataset.press = s.press; if (w.f) kit.pop(e); await J.wait(.35, t); glow(e, true); e.classList.add('call'); F.nudge(e._x, e._y);
    await tap([e], t, () => { say(last); F.nudge(e._x, e._y); }, e); glow(e, false); e.classList.remove('call'); if (S.tag) S.tag.remove(); if (s.word) { const h = e.offsetHeight * 640 / F.stage.clientWidth, up = e._y - h - 40, w = e.offsetWidth * 640 / F.stage.clientWidth + 40 + s.word.length * 30, R = e._x + w < 1180; S.tag = up >= 104 ? wtag(s.word, e._x, up) : wtag(s.word, e._x + (R ? w : -w), Math.max(112, e._y - h * .4));      // 위에, 자리가 없으면 옆에. 그림과 조림이를 가리지 않게
      litIn(S.tag, s.say, s.word); } if (gone) gone.remove(); else e.style.pointerEvents = 'none'; F.turn('jo', 'bright'); J.sparks(e._x, e._y - 50); sfx('spark');
    last = s.say; const bd = N === 3 ? textBand(s.text) : null; await Promise.all([bd ? bandOut(bd, s.say) : say(s.say), after ? after(t, e, S) : null]); F.chk(t); await V.idle(); if (bd) { await J.wait(.5, t); bd.forEach((x) => x.remove()); } if (dots) dots(i + 1, L.length); await rest(t);
  }
  await J.wait(.6, t); leave([...F.ui.children].filter((e) => e.classList.contains('kc') || e.classList.contains('kwt'))); await J.wait(.5, t);
}
// 3단계의 글 띠: 말하는 문장이 위에 뜨고, 말하는 낱말이 빛난다
// 3단계의 글 띠: 말하는 문장이 맨 아래에 뜨고, 말하는 낱말이 빛난다. 글이 길면 문장에서 끊어 두 줄로
export function textBand(text, max = 1220, cx = 640) {
  const n = text.length, P = text.match(/[^.!?]+[.!?]+」?\s*/g) || [text]; let L = [text]; if (n > max / 45 && P.length > 1) { let a = '', k = 0; while (k < P.length - 1 && (!a || (a + P[k]).length <= n * .62)) a += P[k++]; L = [a.trim(), P.slice(k).join('').trim()]; }
  if (n > max / 45 && Math.max(...L.map((x) => x.length)) > n * .62) { const c = [...text.matchAll(/ /g)].map((m) => m.index).sort((x, y) => Math.abs(x - n / 2) - Math.abs(y - n / 2))[0]; L = [text.slice(0, c), text.slice(c + 1)]; }      // 문장에서 끊어 한 줄이 너무 길면 가운데 낱말에서
  const E = L.flatMap((x, i) => band(x, L.length > 1 ? 622 + i * 62 : 672, L.length > 1 ? 56 : 78, max, cx)); E.forEach((e) => { e.style.zIndex = 895; }); return E;
}
