// 2 · 3단계 이야기의 짧은 말 — 장면 하나를 줄 셋으로 적는다: [누를 것, 누른 뒤, 들어올 때]
//   누를 것  「그림 x y 너비」 · 「dog」 · 「dog u v 너비」 조림이의 한 곳 · 「hot x y 너비 높이」 배경의 한 곳
//   하는 일  「;」 로 잇는다. 앞에 & 가 붙으면 기다리지 않는다. 이름 앞의 @ 는 누른 것
//     add 이름 그림 x y 너비 [뒤]   놓기      look 이름 그림   바꾸기      mv 이름 x y [초] [크기] [활] [돌기]   옮기기      rm 이름   wig 이름   jump 이름
//     place 곳 · at x [y] 그 자리에서 시작 · go x [y] · run x [y] · come x · away · sit hop happy wag bark lie sleep sniff wave shake laugh eat drink stroke sing · hold 그림 [너비 u v] · let 문 것 놓기
//     s 소리 · w 초 · spark x y · drops x y 너비 수 · fall 그림 수 · rain · puff · peek x y 조림이가 그 자리에(걸어가지 않고)
// 그림의 앞머리: c/ card. · w/ word. · t/ toy. · p/ prop. · g/ gift. · 한글은 ko:
import { F, J, Place, kit, kcard, hold, away, act, sfx, again } from '../ko.js';
const PRE = { c: 'card.', w: 'word.', t: 'toy.', p: 'prop.', g: 'gift.' };
export const full = (f) => (f === '이층' ? 'ko:이층 버스' : /^([가-힣]|net|tracks)/.test(f) ? 'ko:' + f : f.replace(/^([cwtpg])\//, (_, k) => PRE[k]));
const inner = (f, w) => { const c = kcard(f, -900, -900, { tag: 'div', w, cls: 'bare' }), h = c.innerHTML; c.remove(); return h; };
const mv = (e, x, y, sec, t, k1, arc = 0, spin = 0) => { const a = e._x, b = e._y, k = e._k || 1; e.style.transformOrigin = '0 0'; if (k1) e._k = k1; return J.tween(sec, (p) => { const q = p * p * (3 - 2 * p); kit.move(e, a + (x - a) * q, b + (y - b) * q - arc * Math.sin(p * Math.PI)); if (k1) e.style.scale = k + (k1 - k) * q; if (spin) e.style.rotate = spin * q + 'deg'; }, t); };
const quiet = () => J.setSprite('sit0', .16);
const DOES = {
  sit: (t) => J.sitDown(t), hop: (t) => J.hopUp(t), bark: async (t) => { sfx('bark'); await J.hopUp(t); }, lie: (t) => J.lieDown(t), sleep: async (t) => { await J.show('sleep', .3, 0, t); await J.wait(1, t); }, sniff: async (t) => { await J.show('sniff', .14, 0, t); await J.wait(.9, t); quiet(); },
  happy: async (t) => { await J.hopUp(t); await J.show('laugh', .12, 0, t); J.sparks(...J.point(.9, .1)); await J.wait(.8, t); quiet(); }, wag: async (t) => { await J.show('laugh', .12, 0, t); for (let i = 0; i < 6; i++) { J.dog.lean = i % 2 ? .05 : -.05; await J.wait(.14, t); } J.dog.lean = 0; quiet(); },
  shake: async (t) => { for (let i = 0; i < 8; i++) { J.dog.lean = i % 2 ? .08 : -.08; if (i % 2) J.fx('drop', ...J.point(Math.random(), .3)); await J.wait(.11, t); } J.dog.lean = 0; }, wave: async (t) => { await J.show('wave', .14, 0, t); await J.wait(1, t); quiet(); }, laugh: async (t) => { await J.show('laugh', .12, 0, t); await J.wait(.9, t); quiet(); },
  eat: (t) => act(t, '먹어'), drink: (t) => act(t, '마셔'), sing: async (t) => { for (let i = 0; i < 3; i++) { await J.show(i % 2 ? 'laugh' : 'wink', .12, 0, t); J.sparks(...J.point(.8, .1)); sfx('spark'); await J.wait(.45, t); } quiet(); }, puff: async (t) => { J.puffs(6); await J.wait(.3, t); }, away: async () => away(),
  stroke: async (t) => { const [x, y] = J.point(.55, .1), h = kcard('prop.hand', x, y - 50, { tag: 'div', w: 130, cls: 'bare', z: 890 }); J.setSprite('wink', .14); for (let i = 0; i < 4; i++) await mv(h, x + (i % 2 ? -34 : 34), y - 50, .28, t); h.remove(); quiet(); },
  rain: async (t) => { for (let i = 0; i < 20; i++) { J.fx('drop', 100 + Math.random() * 1080, 120 + Math.random() * 300); await J.wait(.06, t); } },
};
export async function run(text, t, S) {
  for (let line of (text || '').split(';').map((x) => x.trim()).filter(Boolean)) {
    const bg = line[0] === '&'; if (bg) line = line.slice(1).trim(); const [op, ...a] = line.split(/\s+/), n = a.map(Number), E = (k) => (k === '@' ? S.e : S.o[k]) || (() => { throw new Error('이야기에 없는 이름: ' + k + ' · ' + line); })(); let p = null;
    if (DOES[op]) p = DOES[op](t);
    else if (op === 's') sfx(a[0]); else if (op === 'w') p = J.wait(n[0], t);
    else if (op === 'add') { const e = kcard(full(a[1]), n[2], n[3], { tag: 'div', w: n[4], cls: 'bare', ...(a[5] ? { z: 3 } : {}) }); S.o[a[0]] = e; kit.pop(e); p = J.wait(.16, t); }
    else if (op === 'look') { const e = E(a[0]); e.innerHTML = inner(full(a[1]), parseFloat(e.style.getPropertyValue('--w')) * 12.8 || 200); }
    else if (op === 'mv') p = mv(E(a[0]), n[1], n[2], n[3] || .7, t, n[4] || 0, n[5] || 0, n[6] || 0);
    else if (op === 'rm') E(a[0]).remove(); else if (op === 'z') E(a[0]).style.zIndex = n[1]; else if (op === 'wig' || op === 'jump') { again(E(a[0]), op === 'wig' ? 'kwig' : 'kjump'); p = J.wait(.45, t); }
    else if (op === 'place') { Place.show(a[0], { weather: S.w }); Place.sleepToys(); } else if (op === 'at') p = J.place(n[0], n[1] || 650, t); else if (op === 'peek') { J.calm(); J.dog.x = n[0]; J.dog.y = n[1]; J.dog.flip = 1; quiet(); }
    else if (op === 'go' || op === 'run') p = (async () => { await J.go(n[0], n[1] || J.dog.y, op === 'go' ? 'walk' : 'run', t); await J.sitDown(t); })();
    else if (op === 'come') { J.dog.x = 1450; J.dog.y = 650; p = (async () => { await J.go(n[0], 650, 'run', t); await J.sitDown(t); })(); }
    else if (op === 'hold') S.h = hold(full(a[0]), n[1] || 120, n[2] || .9, n[3] || .5); else if (op === 'let') { if (S.h) S.h.remove(); S.h = null; }
    else if (op === 'spark') J.sparks(n[0], n[1]); else if (op === 'drops') p = (async () => { for (let i = 0; i < n[3]; i++) { J.fx('drop', n[0] + (Math.random() - .5) * n[2], n[1]); await J.wait(.08, t); } })();
    else if (op === 'fall') { for (let i = 0; i < n[1]; i++) { const x = 220 + (i * 211) % 800, e = kcard(full(a[0]), x, 130, { tag: 'div', w: 74, cls: 'bare', z: 880 }); mv(e, x + 60 * (i % 2 ? 1 : -1), 600 + (i % 3) * 30, 1.5 + (i % 3) * .3, t, 0, 0, 200).catch(() => {}); } p = J.wait(1.8, t); }
    else throw new Error('이야기의 말을 모름: ' + line);
    if (p) { if (bg) p.catch(() => {}); else await p; F.chk(t); }
  }
}
export function target(text) { const a = text.split(/\s+/), n = a.map(Number); if (a[0] === 'dog') return { dog: [n[1] || .5, n[2] || .5, n[3] || 330] }; if (a[0] === 'hot') return { hot: n.slice(1, 5) }; return { f: full(a[0]), x: n[1], y: n[2], w: n[3] }; }
