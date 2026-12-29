// 장소 부품 — 조림이네 동네 열한 곳(책방은 일곱째 묶음). 배경 · 눌러 보는 것 셋 · 날씨와 때 · 이동 · 놀이 끝 장면 · 놓아 둔 물건.
//   Place.show(곳, { weather })   그 자리에서 바꾼다          Place.travel(곳, t)   조림이가 걸어가고 화면이 옆으로 밀린다(3초)
//   Place.sleepToys() · wakeToys()  놀이 중에는 눌러 보는 것을 재운다      Place.finale(t)  그곳의 끝 장면
//   Place.free = true             동네 지도에서 놀 때: 세 번 누르면 조림이가 몸으로 반응한다(놀이 앞뒤에는 「멍!」만)
import { Jorim as J } from '../jorim/jorim.js?v=71';
import { Art } from '../art/art.js?v=71';
import { sfx } from '../voice/sfx.js?v=71';

export const PLACES = {
  door: { name: '현관', win: [806, 104, 104, 132], slots: [[1190, 392], [400, 392]] }, kitchen: { name: '부엌', win: [552, 40, 176, 128], slots: [[330, 206], [830, 206]] }, living: { name: '거실', win: [480, 30, 320, 196], slots: [[985, 400], [290, 392]] },
  room: { name: '아이 방', win: [110, 66, 190, 150], slots: [[1190, 276], [900, 402]] }, bath: { name: '욕실', win: [956, 60, 130, 96], slots: [[880, 392], [1160, 390]] }, yard: { name: '마당', out: true, slots: [[500, 404], [900, 410]] },
  walk: { name: '산책길', out: true, slots: [[420, 420], [800, 420]] }, bakery: { name: '빵집', win: [72, 108, 182, 328], slots: [[1010, 228], [330, 396]] }, park: { name: '공원', out: true, slots: [[560, 408], [850, 408]] }, market: { name: '시장', out: true, slots: [[230, 400], [1050, 400]] },
  bookroom: { name: '책방', win: [1104, 130, 152, 132], slots: [[1206, 400], [1088, 446]] },
};
export const ORDER = Object.keys(PLACES);
// 이야기 한 편마다 날씨 · 때 하나
export const WEATHERS = { sunny: '맑은 아침', sunset: '노을', rain: '비', snow: '눈', night: '밤', wind: '바람' };

let stage = null, host = null, tint = null, cur = null, weather = 'sunny', gifts = {}, asleep = true;
const pc = (n) => (n / 12.8) + 'cqw', py = (n) => (n / 7.2) + '%', TS = () => 1000 / J.speed;
const later = (s, f) => setTimeout(f, s * TS());
const inFx = (cls, x, y, o = {}) => { const e = document.createElement('div'); e.className = 'pfx ' + cls; e.style.left = pc(x); e.style.top = py(y); if (o.html) e.innerHTML = o.html; for (const k in o.v || {}) e.style.setProperty(k, o.v[k]); (cur ? cur.el : host).append(e); setTimeout(() => e.remove(), (o.s || 1.4) * 1000); return e; };
const rnd = (a, b) => a + Math.random() * (b - a);

// ── 눌러 보는 것 셋. at = [가운데 x, 가운데 y, 너비], a = 평소 그림, b = 눌렀을 때 그림(잠깐)
const swap = (T, name, s) => { T.img(name); clearTimeout(T.back); T.back = later(s, () => T.img(T.d.a)); };
const TOYS = {
  door: [
    { k: 'bell', at: [478, 232, 78], a: 'toy.door.bell', hit: 118, on(T) { sfx('doorbell'); T.cls('push', .4); J.fx('word', ...bark(), '멍!'); }, three: (t) => goSit(700, 560, t) },
    { k: 'umbrella', at: [255, 352, 132], a: 'toy.door.umbrella.closed', on(T) { sfx('spring'); swap(T, 'toy.door.umbrella.open', 2); T.cls('grow', .5); }, three: (t) => J.show('sit2', .06, .2, t) },
    { k: 'shoes', at: [1050, 352, 190], a: 'toy.door.shoes.closed', on(T) { sfx('drawer'); swap(T, 'toy.door.shoes.open', 2.4); ['sneaker', 'boot', 'slipper'].forEach((s, i) => inFx('tumble', 1020 + i * 40, 400, { html: Art.html('prop.shoe.' + s), v: { '--dx': (-9 - i * 6) + 'cqw' }, s: 2 })); }, three: (t) => fetchTo('prop.shoe.sneaker', 1000, t) }],
  kitchen: [
    { k: 'fridge', at: [132, 304, 236], a: 'toy.kitchen.fridge.closed', on(T) { sfx('thud'); swap(T, 'toy.kitchen.fridge.open', 2.4); }, three: (t) => goShow(330, 560, 'br3', t) },
    { k: 'kettle', at: [972, 200, 116], a: 'toy.kitchen.kettle', on(T) { sfx('kettle'); T.cls('shake', 1.2); for (let i = 0; i < 4; i++) setTimeout(() => inFx('steamy', 1030 + i * 6, 160), i * 200); }, three: (t) => J.show('sit1', .18, 0, t) },
    { k: 'drawer', at: [1152, 356, 190], a: 'toy.kitchen.drawer.closed', on(T) { sfx('drawer'); swap(T, 'toy.kitchen.drawer.open', 2); T.cls('shake', .5); }, three: (t) => J.show('sit2', .06, .2, t) }],
  living: [
    { k: 'cushion', at: [560, 322, 128], a: 'toy.living.cushion.full', on(T) { sfx('boing'); swap(T, 'toy.living.cushion.flat', .5); T.cls('bounce', .8); }, three: async (t) => { await J.go(560, 480, 'run', t); await J.hopUp(t, 150); } },
    { k: 'toybox', at: [1100, 372, 172], a: 'toy.living.toybox.closed', on(T) { sfx('knock'); swap(T, 'toy.living.toybox.open', 2.4); inFx('rise', 1100, 300, { html: Art.html('card.ball'), s: 1.5 }); }, three: (t) => fetchTo('card.ball', 1040, t) },
    { k: 'lamp', at: [168, 330, 216], a: 'toy.living.lamp.off', on(T) { sfx('click'); T.lit = !T.lit; T.d.a = T.lit ? 'toy.living.lamp.on' : 'toy.living.lamp.off'; T.img(T.d.a); T.d.a = T.lit ? 'toy.living.lamp.on' : 'toy.living.lamp.off'; }, three: (t) => goShow(330, 580, 'wink', t) }],
  room: [
    { k: 'board', at: [640, 186, 200], a: '', box: [430, 226], on(T) { sfx('tick'); inFx('doodle', 520 + (T.n * 97) % 260, 180, { html: Art.html('toy.room.board.doodle'), s: 3.2 }); }, three: (t) => goSit(640, 560, t) },
    { k: 'blanket', at: [196, 366, 262], a: 'toy.room.blanket.flat', on(T) { sfx('paper'); swap(T, 'toy.room.blanket.bump', 1.4); T.cls('shake', .8); const p = inFx('peek', 210, 316, { html: `<img src="${J.img('wink')}" alt="">`, s: 1.6 }); p.style.zIndex = 0; }, three: (t) => goShow(400, 560, 'laugh', t) },
    { k: 'globe', at: [1012, 262, 118], a: 'toy.room.globe', on(T) { sfx('wind'); T.cls('spin3', 1.6); }, three: async (t) => { for (let i = 0; i < 4; i++) { J.dog.flip *= -1; await J.wait(.2, t); } } }],
  bath: [
    { k: 'shower', at: [66, 186, 160], a: 'toy.bath.shower', on() { sfx('water'); for (let i = 0; i < 16; i++) setTimeout(() => inFx('drip', 28 + rnd(0, 66), 206, { s: .8 }), i * 60); }, three: (t) => goShow(330, 580, 'sit2', t) },
    { k: 'duck', at: [204, 256, 118], a: 'toy.bath.duck.side', on(T) { sfx('quack'); swap(T, 'toy.bath.duck.quack', .9); T.cls('float', 1.6); }, three: (t) => goShow(420, 560, 'sit1', t) },
    { k: 'bubble', at: [352, 236, 150], a: 'toy.bath.bubble', on(T) { sfx('bubble'); T.cls('burst', 1); for (let i = 0; i < 8; i++) inFx('bub', 352 + rnd(-60, 60), 236 + rnd(-40, 40), { v: { '--dx': rnd(-6, 6) + 'cqw' }, s: 1.2 }); }, three: async (t) => { await J.front(t); J.fx('bubhat', ...J.point(.5, .02)); await J.hopUp(t, 70); } }],
  yard: [
    { k: 'laundry', at: [592, 190, 216], a: 'toy.yard.laundry', on(T) { sfx('wind'); T.cls('flap', 1.6); }, three: async (t) => { await J.go(560, 480, 'run', t); await J.hopUp(t, 160); } },
    { k: 'can', at: [376, 398, 120], a: 'toy.yard.can.stand', on(T) { sfx('water'); swap(T, 'toy.yard.can.tilt', 1.6); for (let i = 0; i < 10; i++) setTimeout(() => inFx('drip', 436 + rnd(0, 22), 398, { s: .8 }), i * 70); inFx('minirain', 470, 372, { html: Art.html('gift.rug'), s: 2 }); }, three: (t) => J.show('laugh', .12, 0, t) },
    { k: 'dirt', at: [772, 466, 136], a: 'toy.yard.dirt.small', on(T) { sfx('thud'); swap(T, 'toy.yard.dirt.big', 1.8); for (let i = 0; i < 6; i++) inFx('clod', 772, 450, { v: { '--dx': rnd(-8, 8) + 'cqw' }, s: .8 }); inFx('rise', 772, 430, { html: Art.html(['card.ball', 'prop.sock.red', 'card.star'][T.n % 3]), s: 1.5 }); }, three: async (t) => { await J.go(900, 560, 'walk', t); await J.show('sniff', .14, 0, t); for (let i = 0; i < 4; i++) { J.dog.s = -.06; J.puffs(2); await J.wait(.25, t); } await J.sitDown(t); } }],
  walk: [
    { k: 'post', at: [1008, 372, 156], a: 'toy.walk.post', on(T) { sfx('paper'); inFx('post', 1008, 250, { html: Art.html('prop.letter'), s: 1.1 }); T.cls('push', .5); }, three: (t) => goSit(840, 560, t) },
    { k: 'light', at: [640, 246, 214], a: 'toy.walk.light.off', on(T) { sfx('click'); T.lit = !T.lit; T.d.a = T.lit ? 'toy.walk.light.on' : 'toy.walk.light.off'; T.img(T.d.a); }, three: (t) => goShow(640, 560, 'wink', t) },
    { k: 'cat', at: [300, 262, 132], a: 'toy.walk.cat.sit', on(T) { sfx('meow'); swap(T, 'toy.walk.cat.hide', 1.8); }, three: async (t) => { await J.go(440, 540, 'walk', t); await J.show('side0', .1, 0, t); J.dog.flip = -1; await J.wait(.5, t); J.fx('word q', ...J.point(.85, .02), '?'); await J.wait(.8, t); await J.sitDown(t); } }],
  bakery: [
    { k: 'bell', at: [254, 74, 96], a: 'toy.bakery.bell', hit: 118, on(T) { sfx('bell'); T.cls('dingle', .9); }, three: (t) => goSit(330, 560, t) },
    { k: 'oven', at: [1168, 192, 160], a: 'toy.bakery.oven.closed', on(T) { sfx('thud'); swap(T, 'toy.bakery.oven.open', 2.2); for (let i = 0; i < 4; i++) setTimeout(() => inFx('steamy', 1150 + i * 14, 150), i * 180); inFx('rise', 1168, 190, { html: Art.html('card.bread'), s: 1.6 }); }, three: (t) => goShow(980, 560, 'br0', t) },
    { k: 'bread', at: [624, 166, 128], a: 'toy.bakery.bread', on(T) { sfx('pop'); T.cls('bounce', .8); for (let i = 0; i < 4; i++) setTimeout(() => inFx('steamy', 596 + i * 20, 116), i * 180); }, three: (t) => goShow(624, 560, 'br3', t) }],
  park: [
    { k: 'frog', at: [214, 444, 122], a: 'toy.park.frog.sit', on(T) { sfx('ribbit'); swap(T, 'toy.park.frog.jump', .9); T.cls('leap', .9); later(.8, () => { inFx('ripple', 214, 474); sfx('splash'); }); }, three: async (t) => { await J.go(400, 540, 'run', t); await J.hopUp(t, 120); } },
    { k: 'swing', at: [1042, 318, 200], a: 'toy.park.swing', on(T) { sfx('wind'); T.cls('swingy', 2.2); }, three: async (t) => { await J.go(960, 540, 'run', t); await J.sitDown(t); await J.show('laugh', .12, 0, t); } },
    { k: 'dandelion', at: [470, 428, 118], a: 'toy.park.dandelion', on(T) { sfx('wind'); T.cls('blow', .9); for (let i = 0; i < 12; i++) inFx('seed', 470 + rnd(-24, 24), 402 + rnd(-20, 20), { v: { '--dx': rnd(5, 34) + 'cqw', '--dy': rnd(-20, -4) + 'cqw' }, s: 2 }); }, three: async (t) => { await J.front(t); await J.show('sit2', .06, .2, t); await J.wait(.5, t); J.setSprite('laugh', .1); await J.wait(.7, t); J.setSprite('sit0', .16); } }],
  market: [
    { k: 'scale', at: [470, 236, 142], a: 'toy.market.scale', on(T) { sfx('click'); T.cls(T.n % 2 ? 'tipL' : 'tipR', 1.6); }, three: (t) => J.show('sit1', .18, 0, t) },
    { k: 'watermelon', at: [800, 240, 122], a: 'toy.market.watermelon', on(T) { sfx('drum'); T.cls('bounce', .6); J.fx('word x', 800, 210, '통통'); }, three: async (t) => { await J.go(800, 540, 'walk', t); await J.show('sniff', .14, 0, t); await J.wait(.8, t); await J.sitDown(t); } },
    { k: 'tent', at: [640, 104, 300], a: '', box: [560, 120], on(T) { sfx('paper'); const c = [['#3f86e0', '#fff'], ['#ffc93c', '#fff'], ['#4fb556', '#fff'], null][(T.n - 1) % 4]; T.el.querySelectorAll('.tentc').forEach((x) => x.remove()); if (c) T.el.insertAdjacentHTML('beforeend', tentSvg(...c)); }, three: (t) => J.show('laugh', .12, 0, t) }],
  // 책방: 스탠드는 불빛 색이 돌아가고, 방석을 누르면 조림이가 뒹굴고, 창밖은 낮과 밤이 바뀐다
  bookroom: [
    { k: 'lamp', at: [112, 318, 178], a: 'toy.bookroom.lamp.warm', on(T) { sfx('click'); T.c = ((T.c || 0) + 1) % 4; T.d.a = 'toy.bookroom.lamp.' + ['warm', 'rose', 'mint', 'off'][T.c]; T.img(T.d.a); }, three: (t) => goShow(330, 590, 'wink', t) },
    { k: 'cushion', at: [640, 618, 430], a: 'toy.bookroom.cushion', box: [430, 124], on(T) { sfx('boing'); T.cls('bounce', .8); if (Place.rolling || J.dog.x < 0 || J.dog.cyc) return; const t = J.seq; Place.rolling = true; roll(640, 612, t).then(() => J.lieDown(t)).catch(() => {}).finally(() => { Place.rolling = false; }); } },
    { k: 'window', at: [1180, 196, 150], a: '', box: [176, 156], on() { sfx('tick'); Place.setWeather(weather === 'night' ? 'sunny' : 'night'); } }],
};
const tentSvg = (a, b) => { let s = ''; for (let i = 0; i < 10; i++) s += `<path d="M${300 + i * 68} 156 L${350 + i * 58} 38 h58 L${368 + i * 68} 156 v18 a34 22 0 0 1 -68 0z" fill="${i % 2 ? b : a}"/>`; return `<svg class="tentc" viewBox="290 30 700 170">${s}</svg>`; };
const bark = () => { const [x, y] = J.point(.7, 0); return [Math.max(80, Math.min(1200, x)), y]; };
const goSit = async (x, y, t) => { await J.go(x, y, 'walk', t); await J.sitDown(t); };
const goShow = async (x, y, n, t) => { await goSit(x, y, t); await J.show(n, .14, .08, t); await J.wait(1.3, t); J.setSprite('sit0', .18); };

// 조림이 입에 물린 것처럼 따라다니는 그림
export function carry(name, size = 84, u = .92, v = .42) {
  const e = document.createElement('div'); e.className = 'carry'; e.style.width = pc(size); e.innerHTML = Art.html(name); stage.append(e); let on = true;
  const f = () => { if (!on || !e.isConnected) return; const [x, y] = J.point(J.FRONT(J.dog.sprite) ? .58 : u, J.FRONT(J.dog.sprite) ? .5 : v); e.style.left = pc(x); e.style.top = py(y); e.style.zIndex = Math.round(J.dog.y) + 1; requestAnimationFrame(f); }; f();
  return { el: e, drop(x, y) { on = false; e.classList.add('put'); if (x != null) { e.style.left = pc(x); e.style.top = py(y); } return e; }, remove() { on = false; e.remove(); } };
}
async function fetchTo(name, x, t) { const x0 = J.dog.x < 100 ? 640 : J.dog.x; await J.go(x, 540, 'run', t); const c = carry(name); try { await J.go(x0, 600, 'walk', t); c.drop(J.dog.x + 90 * J.dog.flip, 640); await J.sitDown(t); await J.wait(.8, t); } finally { c.remove(); } }

// ── 한 곳 짓기
function pane(k) {
  const el = document.createElement('div'); el.className = 'ppane p-' + k; el.dataset.place = k;
  el.innerHTML = `<div class="pbg">${Art.html('bg.' + k)}</div>` + sky(k, weather) + '<div class="ptoys"></div>';
  const box = el.querySelector('.ptoys'), P = { k, el, toys: [] };
  for (const d0 of TOYS[k]) {
    const d = { ...d0 }, b = document.createElement('button'); b.className = 'ptoy'; b.dataset.toy = k + '.' + d.k; b.setAttribute('aria-label', '눌러 보기');
    const [x, y, w] = d.at, bw = d.box ? d.box[0] : Math.max(w, d.hit || 0), bh = d.box ? d.box[1] : bw; b.style.cssText = `left:${pc(x)};top:${py(y)};width:${pc(bw)};height:${pc(bh)}`;
    const im = document.createElement('div'); im.className = 'pi'; im.style.width = pc(w); if (d.a && d.box) im.style.cssText += `;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)`; if (d.a) im.innerHTML = Art.html(d.a); else im.style.display = 'none'; b.append(im); box.append(b);
    const T = { d, el: b, n: 0, img(n) { im.innerHTML = Art.html(n); }, cls(c, s) { b.classList.remove(c); void b.offsetWidth; b.classList.add(c); clearTimeout(T['c' + c]); T['c' + c] = setTimeout(() => b.classList.remove(c), s * 1000); } };
    b.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (asleep) return; T.n++; Place.log.push(k + '.' + d.k); d.on(T); if (T.n === 3) { if (Place.free && d.three) { Place.log.push(k + '.' + d.k + '!3'); J.run(async (t) => { await d.three(t); }); } else J.fx('word x', ...bark(), '멍멍!'); } });
    P.toys.push(T);
  }
  (gifts[k] || []).forEach(({ id, slot }) => { const s = PLACES[k].slots[slot]; if (!s) return; const b = document.createElement('button'); b.className = 'ptoy pgift'; b.dataset.gift = id; b.setAttribute('aria-label', '놓은 물건'); b.style.cssText = `left:${pc(s[0])};top:${py(s[1])};width:${pc(118)};height:${pc(118)}`; b.innerHTML = `<div class="pi" style="width:${pc(96)}">${Art.html('gift.' + id)}</div>`; let n = 0;
    b.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (asleep) return; n++; Place.log.push('gift.' + id); sfx({ drum: 'drum', bell: 'bell', duck: 'quack', ball: 'boing', can: 'water', balloon: 'boing' }[id] || 'spark'); const c = { pinwheel: 'spin3', kite: 'flap', balloon: 'float', flag: 'flap', bell: 'dingle' }[id] || 'bounce'; b.classList.remove(c); void b.offsetWidth; b.classList.add(c); J.sparks(s[0], s[1] - 50); setTimeout(() => b.classList.remove(c), 1600); }); box.append(b); });
  return P;
}
// 비 · 눈 · 바람은 코드가 그리고, 노을 · 밤은 색을 덮는다. 집 안은 창 안에만 내리고 방의 빛이 달라진다
const drops = (w, n, W, H) => { let s = ''; for (let i = 0; i < n; i++) { const x = (i * 137.5) % W, d = -((i * 0.37) % 1.6), k = .8 + (i % 5) * .14; s += w === 'rain' ? `<path class="wr" style="animation-delay:${d.toFixed(2)}s;animation-duration:${(.7 / k).toFixed(2)}s" d="M${x} -40 l-7 30" stroke="#e4f4ff" stroke-width="3" stroke-linecap="round" opacity=".75"/>` : w === 'snow' ? `<circle class="ws" style="animation-delay:${(d * 4).toFixed(2)}s;animation-duration:${(6 / k).toFixed(2)}s" cx="${x}" cy="-12" r="${3 + (i % 4) * 1.6}" fill="#fff"/>` : `<path class="ww" style="animation-delay:${(d * 2.4).toFixed(2)}s;animation-duration:${(3 / k).toFixed(2)}s" d="M-200 ${(i * 83) % H} q60 -16 110 0 q40 12 60 -8" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>` + (i % 2 ? `<path class="ww" style="animation-delay:${(d * 2.1).toFixed(2)}s;animation-duration:${(3.6 / k).toFixed(2)}s" d="M-60 ${(i * 61 + 40) % H} q14 -16 30 0 q-16 14 -30 0z" fill="#8bd48a"/>` : ''); } return s; };
const stars = (W, H, n) => { let s = ''; for (let i = 0; i < n; i++) s += `<circle class="wst" style="animation-delay:${-(i % 7) * .5}s" cx="${(i * 211) % W}" cy="${(i * 97) % H}" r="${2 + i % 3}" fill="#fff6c9"/>`; return s; };
const HUE = { rain: '#8ba4bd', snow: '#dfeaf4', night: '#3b4a9c', sunset: '#ffb27a', wind: '', sunny: '' };
function sky(k, w) {
  if (w === 'sunny') return ''; const P = PLACES[k]; let s = '';
  if (P.out) s = (w === 'night' ? `<g>${stars(1280, 230, 34)}<path d="M1060 60 a44 44 0 1 0 40 62 a36 36 0 0 1 -40 -62z" fill="#ffe9a0"/></g>` : w === 'snow' ? '<path d="M0 446 Q320 424 640 440 T1280 436 V470 Q960 452 640 466 T0 470z" fill="#fff" opacity=".9"/><ellipse cx="640" cy="640" rx="700" ry="120" fill="#fff" opacity=".55"/>' : '') + (w === 'sunset' ? '<defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8f5a" stop-opacity=".92"/><stop offset=".6" stop-color="#ffc98a" stop-opacity=".75"/><stop offset="1" stop-color="#ffe0ac" stop-opacity="0"/></linearGradient></defs><rect width="1280" height="340" fill="url(#dusk)"/><circle cx="1020" cy="150" r="46" fill="#fff3b8"/>' : '') + drops(w, w === 'rain' ? 46 : w === 'snow' ? 40 : w === 'wind' ? 9 : 0, 1280, 720);
  if (!P.out && P.win) { const [x, y, W, H] = P.win; s = `<svg x="${x}" y="${y}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="pwin"><rect width="${W}" height="${H}" fill="${{ rain: '#7f9ab5', snow: '#cfe0ee', night: '#1f2b5c', sunset: '#ff9d6b', wind: '#bfe8ff' }[w]}" opacity="${w === 'wind' ? .35 : .82}"/>${w === 'night' ? stars(W, H, 12) : ''}${w === 'sunset' ? `<circle cx="${W * .7}" cy="${H * .7}" r="${H * .2}" fill="#fff0b0"/>` : ''}${w === 'rain' || w === 'snow' ? drops(w, 14, W, H) : w === 'wind' ? drops(w, 5, W, H) : ''}<path d="M${W / 2} 0 v${H} M0 ${H / 2} h${W}" stroke="${k === 'bakery' ? 'none' : '#fff'}" stroke-width="8"/></svg>`; }
  return s ? `<svg class="psky" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>` : '';
}
function setTint() { const c = HUE[weather], o = { rain: .4, snow: .25, night: .62, sunset: .5 }[weather] || 0; tint.style.background = !c ? 'none' : weather === 'sunset' ? 'linear-gradient(#ff8f6b,#ffd9a0)' : c; tint.style.opacity = o; stage.dataset.weather = weather; }

export const Place = {
  log: [], free: false, rolling: false, get cur() { return cur && cur.k; }, get weather() { return weather; }, get toys() { return cur ? cur.toys : []; },
  mount(st) { stage = st; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('place.css?v=71', import.meta.url).href; document.head.append(l); host = st.querySelector('#place'); tint = document.createElement('div'); tint.className = 'ptint'; st.append(tint); },
  setGifts(g) { gifts = g || {}; },
  show(k, o = {}) { if (o.weather) weather = o.weather; host.replaceChildren(); cur = pane(k); host.append(cur.el); stage.dataset.place = k; setTint(); this.apply(); return cur; },
  setWeather(w) { weather = w; if (cur) this.show(cur.k); },
  apply() { host.classList.toggle('asleep', asleep); },
  sleepToys() { asleep = true; if (host) this.apply(); }, wakeToys() { asleep = false; if (host) this.apply(); }, get asleep() { return asleep; },
  // 조림이가 걸어가고 화면이 옆으로 밀린다. 지나가는 동안 눌러 보는 것은 깨어 있다
  async travel(k, t) {
    if (!cur) { this.show(k); return; } if (cur.k === k) return;
    const was = asleep; this.wakeToys(); const old = cur, next = pane(k); next.el.style.left = '100%'; host.append(next.el);
    await J.want(['walk0', 'walk1', 'walk2', 'walk3'], t); const dur = 3; host.style.transition = 'none'; host.style.transform = 'none'; void host.offsetWidth;
    if (J.dog.x < 100 || J.dog.x > 560) await J.go(360, 630, J.dog.x > 900 || J.dog.x < 0 ? 'run' : 'walk', t);
    host.style.transition = `transform ${dur / J.speed}s cubic-bezier(.35,.05,.4,1)`; host.style.transform = 'translateX(-100%)'; cur = next; stage.dataset.place = k;
    try { await Promise.all([J.go(880, 630, 'walk', t), J.wait(dur, t)]); } finally { old.el.remove(); next.el.style.left = '0'; host.style.transition = 'none'; host.style.transform = 'none'; if (was) this.sleepToys(); }
  },
  async finale(t, k = cur && cur.k) { await FINALE[k](t); J.calm(); },
};
// ── 놀이 끝 장면(곳마다 다르다)
const FINALE = {
  async door(t) { await J.place(640, 610, t); J.dog.rate = 1.6; for (let i = 0; i < 5; i++) { J.dog.flip *= -1; J.dog.s = -.05; J.puffs(1); await J.wait(.22, t); } J.dog.flip = 1; await J.show('laugh', .12, 0, t); J.sparks(...J.point(.9, .1)); await J.wait(1, t); await J.show('wave', .16, 0, t); await J.wait(.9, t); J.setSprite('sit0', .18); },
  async kitchen(t) { await J.want(['br3', 'laugh'], t); await J.place(640, 530, t); await J.hopUp(t, 90); J.setSprite('br3', .16); for (let i = 0; i < 4; i++) { J.fx('crumb', ...J.point(.72, .5), null, { '--dx': rnd(-3, 6) + 'cqw', '--dy': rnd(2, 6) + 'cqw' }); await J.wait(.32, t); } J.setSprite('laugh', .14); await J.wait(.9, t); J.setSprite('sit0', .18); },
  async living(t) { await roll(640, 580, t); },
  async bookroom(t) { await roll(640, 612, t); },
  async room(t) { await J.place(860, 600, t); const b = inFx('bookfly', 860, 520, { html: Art.html('card.book'), s: 2.4 }); void b; sfx('paper'); J.setSprite('sit2', .08); await J.wait(1, t); await J.show('wink', .12, .08, t); J.sparks(1180, 120); await J.wait(1.1, t); J.setSprite('sit0', .18); },
  async bath(t) { await J.place(640, 600, t); const c = carry('toy.bath.towel', 190); c.el.style.opacity = '.96'; sfx('water'); try { for (let i = 0; i < 8; i++) { J.dog.lean = (i % 2 ? .09 : -.09); J.fx('drop', ...J.point(rnd(.1, .9), rnd(.1, .6))); await J.wait(.13, t); } J.dog.lean = 0; await J.wait(.3, t); } finally { c.remove(); } await J.show('laugh', .12, 0, t); for (let i = 0; i < 3; i++) { J.sparks(...J.point(rnd(.1, .9), rnd(0, .4))); await J.wait(.35, t); } J.setSprite('sit0', .18); },
  async yard(t) { await roll(700, 600, t); const [x, y] = J.point(.56, .24); const f = inFx('flutter', x, y, { html: Art.html('card.butterfly'), s: 2.6 }); f.style.zIndex = 5; await J.wait(1.1, t); await J.show('sit1', .18, 0, t); await J.wait(1, t); J.setSprite('sit0', .18); },
  async walk(t) { await J.place(520, 610, t); await J.go(1060, 560, 'run', t); const c = carry('prop.leash.long', 100); try { await J.go(640, 620, 'walk', t); c.drop(740, 640); await J.sitDown(t); await J.show('wink', .12, .08, t); await J.wait(1, t); J.setSprite('sit0', .18); } finally { c.remove(); } },
  async bakery(t) { await J.want(['br0', 'br2', 'br3'], t); await J.place(520, 610, t); const b = inFx('gone', 720, 600, { html: Art.html('card.bread'), s: 9 }); b.style.zIndex = 9; sfx('bell'); J.setSprite('sit2', .06, .15); await J.wait(.5, t); await J.go(600, 612, 'walk', t); J.setSprite('br0', .16); await J.wait(.6, t); b.remove(); J.setSprite('br2', .14); await J.wait(.5, t); J.setSprite('br3', .16); for (let i = 0; i < 3; i++) { J.fx('crumb', ...J.point(.72, .5), null, { '--dx': rnd(-3, 6) + 'cqw', '--dy': rnd(2, 6) + 'cqw' }); await J.wait(.3, t); } await J.sitDown(t); },
  async park(t) { await J.place(480, 600, t); sfx('boing'); await J.go(1080, 540, 'run', t); const c = carry('card.ball', 74); try { await J.go(620, 620, 'run', t); c.drop(720, 650); await J.hopUp(t, 150); await J.wait(.4, t); } finally { c.remove(); } },
  async market(t) { await J.place(460, 600, t); await J.go(1010, 540, 'walk', t); const c = carry('prop.marketbag', 110, .93, .62); try { await J.go(640, 620, 'walk', t); c.drop(748, 632); await J.sitDown(t); await J.show('laugh', .12, 0, t); J.sparks(...J.point(.9, .1)); await J.wait(1.1, t); J.setSprite('sit0', .18); } finally { c.remove(); } },
};
async function roll(x, y, t) { await J.want(['bubi0', 'bubi1', 'bubi2'], t); await J.place(x, y, t); await J.lieDown(t); await J.step('bubi0', .3, t); J.puffs(2); J.dog.rock = true; let k = 0; for (const i of [1, 0, 2, 0, 1]) { J.setSprite('bubi' + i, .13); if (k++ % 2 === 0) J.fx('heart', ...J.point(.5, 0), '♥'); await J.tween(.26, () => { J.dog.lean = Math.sin(J.T * 15) * .05; }, t); } J.dog.rock = false; await J.step('side3', .3, t); await J.sitDown(t); }
if (typeof window !== 'undefined') window.__place = Place;
