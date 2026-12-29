// 옛이야기 짧은 판 — 장면 다섯, 한 장면에 그림 한 장과 말 하나. 큰 화살표로 넘기고, 누를 것이 있는 장면은 그것을 눌러야 화살표가 나온다. 끝에 그림 둘로 묻는다. 글 띠는 없다.
// 그림은 art/registry.json 의 ko.book.s.<권>.<장면>. 진짜 그림(file)이 없으면 temp: 책방의 임시 그림(tale.*)이거나, 여기 PAGE 에 적은 대로 낱말 그림을 놓은 것(page:<권>.<장면>)
import { F, J, kit, say, rest, pic, kcard, hot, away, tap, again, sfx, glow, KEY, ART, T, style } from '../ko.js';
import { round } from './two.js';
const lion = 'card.lion', mouse = 'word.mouse', hen = 'word.hen', gin = 'ko:ginger', hop = 'ko:hopper', ant = 'word.ant';
// [배경, [그림, x, y, 너비, 꾸밈]…] 무대 1280×720 기준
const PAGE = {
  '5.1': ['park', ['card.tree', 330, 330, 470], ['act:sleep:' + lion, 660, 500, 330]], '5.2': ['park', [lion, 600, 480, 400], ['act:run:' + mouse, 850, 560, 150, 'run']], '5.3': ['park', ['act:cry:' + lion, 640, 460, 360], ['ko:net', 640, 450, 520]],
  '5.4': ['park', [lion, 560, 460, 360], ['ko:net.0', 560, 450, 520, 'net'], [mouse, 900, 550, 190, 'gnaw']], '5.5': ['park', ['act:laugh:' + lion, 500, 470, 370], ['act:laugh:' + mouse, 830, 540, 210], ['card.heart', 700, 230, 130]],
  '6.1': ['yard', [hen, 520, 480, 330, 'gnaw'], ['toy.yard.dirt.small', 800, 610, 170], ['ko:seeds', 800, 550, 130]], '6.2': ['park', ['card.tree', 640, 320, 480], ['act:sleep:card.duck', 420, 540, 240], ['act:sleep:card.cat', 860, 540, 250]], '6.3': ['kitchen', [hen, 430, 500, 310], ['toy.bakery.oven.closed', 840, 430, 380, 'oven']],
  '6.4': ['kitchen', ['card.bread', 300, 400, 210], ['card.duck', 660, 550, 240, 'come'], ['card.cat', 950, 540, 260, 'come']], '6.5': ['kitchen', ['card.duck', 330, 410, 240], [hen, 640, 370, 260], ['card.cat', 950, 410, 250], ['word.table', 640, 600, 470], ['card.bread', 640, 470, 180]],
  '7.1': ['kitchen', ['toy.bakery.oven.open', 960, 420, 350], ['act:jump:' + gin, 640, 440, 260, 'jump'], ['word.grandma', 300, 480, 320]], '7.2': ['yard', ['act:run:' + gin, 420, 500, 290, 'gin']], '7.3': ['park', ['word.cow', 380, 500, 360, 'chase'], ['act:run:' + gin, 850, 530, 220, 'chase']],
  '7.4': ['walk', ['word.horse', 370, 490, 370, 'chase'], ['act:run:' + gin, 860, 530, 220, 'chase']], '7.5': ['park', ['word.horse', 260, 440, 260], ['word.cow', 510, 480, 270], [gin, 760, 540, 200], ['word.grandma', 1010, 470, 270]],
  '8.1': ['park', [ant, 480, 500, 300, 'chase'], ['ko:seeds', 700, 560, 170]], '8.2': ['park', ['ko:leaf', 660, 600, 480], [hop, 650, 440, 340, 'song']], '8.3': ['park snow', ['card.snow', 330, 240, 150, 'fall'], ['card.snow', 660, 180, 190, 'fall'], ['card.snow', 960, 280, 140, 'fall'], ['card.snow', 500, 430, 110, 'fall'], ['card.snow', 840, 470, 120, 'fall']],
  '8.4': ['park snow', ['act:cry:' + hop, 640, 490, 330, 'shiver'], ['card.snow', 340, 220, 130, 'fall'], ['card.snow', 940, 260, 150, 'fall']], '8.5': ['park snow', ['ko:nest', 700, 440, 560], ['act:sing:' + hop, 700, 540, 220], [ant, 360, 540, 260]],
};
// 책방 그림 위에서 누르는 곳 [x, y, 너비, 높이]
const HOT = { '1.3': [525, 400, 190, 200], '2.4': [950, 400, 340, 360], '3.2': [860, 380, 250, 360], '4.2': [430, 440, 270, 320] };
style(`.kscene{z-index:1;transform:none!important;transition:none!important}.kscene .o{position:absolute;transform:translate(-50%,-50%);width:var(--w)}.kscene .o .art,.kscene .o .art svg{width:100%!important;display:block}.kscene .o .fact,.kscene .o .fin{display:block;position:relative;width:100%}.kscene.snow{filter:saturate(.75)}.kscene.snow:after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(226,240,250,.35) 45%,rgba(255,255,255,.86) 72%)}.kscene.snow .o{z-index:2}
.o.run,.o.chase{animation:krun 1.1s ease-in-out infinite alternate}@keyframes krun{from{margin-left:-2.4cqw}to{margin-left:2.4cqw}}.o.gnaw,.o.shiver{animation:kgn .34s ease-in-out infinite alternate}@keyframes kgn{to{rotate:-4deg}}.o.jump{animation:kju .8s ease-out infinite alternate}@keyframes kju{to{margin-top:-4cqw}}.o.come{animation:kco 1.6s ease-out backwards}@keyframes kco{from{margin-left:34cqw}}.o.fall{animation:kfa 2.6s linear infinite alternate}@keyframes kfa{from{margin-top:-5cqw}to{margin-top:7cqw}}.kscene .shk{animation:kwig .5s}
.karrow{z-index:900}@media (prefers-reduced-motion:reduce){.kscene .o{animation:none!important}}`);
export function page(key) {
  const r = ART['ko.book.s.' + key] || {}, d = document.createElement('div'); d.className = 'ui kscene'; const p = PAGE[key];
  if (r.file || !p) { d.innerHTML = `<div class="full">${pic('ko.book.s.' + key, 1280)}</div>`; return d; }
  const [bg, ...L] = p, [b, sn] = bg.split(' '); if (sn) d.classList.add('snow'); d.innerHTML = `<div class="full">${pic('bg.' + b, 1280)}</div>` + L.map(([f, x, y, w, c]) => `<i class="o ${c || ''}" style="--w:${F.pc(w)};left:${F.pc(x)};top:${y / 7.2}%">${pic(f, w)}</i>`).join(''); return d;
}
const dx = async (o, to, sec, t) => J.tween(sec, (p) => { o.style.left = F.pc(o._x + (to - o._x) * p); }, t);
// 누를 것이 있는 장면이 하는 일. 자료의 말: 깃발 「땅!」 · 순무 세 번 · 문 똑똑 · 늑대 후 · 그물 세 번 · 오븐 · 생강빵 아이 · 베짱이 노래
const DO = {
  '1.3': { n: 1, on: async () => { sfx('drum'); } }, '2.4': { n: 3, on: async (t, i, d) => { sfx(i < 2 ? 'boing' : 'spring'); again(d.firstChild, 'shk'); } }, '3.2': { n: 1, on: async (t) => { sfx('knock'); await J.wait(.8, t); sfx('spring'); } },
  '4.2': { n: 1, on: async (t, i, d) => { sfx('wind'); for (let k = 0; k < 6; k++) { J.fx('puff', 640, 400 + k * 14, null, { '--dx': '16cqw' }); await J.wait(.1, t); } again(d.firstChild, 'shk'); } },
  '5.4': { n: 3, at: [560, 450, 420, 400], on: async (t, i, d) => { sfx('click'); const o = d.querySelector('.net'); o.innerHTML = pic('ko:net.' + (i + 1), 520); again(o, 'shk'); } },
  '6.3': { n: 1, at: [840, 430, 380, 380], on: async (t, i, d) => { sfx('bell'); d.querySelector('.oven').innerHTML = pic('toy.bakery.oven.open', 380); const b = kcard('card.bread', 840, 470, { tag: 'div', w: 90, cls: 'bare' }); await J.tween(.9, (p) => { kit.move(b, 840 - 200 * p, 470 + 60 * p); b.style.scale = 1 + 1.3 * p; }, t); } },
  '7.2': { n: 1, at: [420, 500, 300, 320], on: async (t, i, d) => { sfx('spring'); const o = d.querySelector('.gin'); o._x = 420; await dx(o, 1500, 1.1, t); } },
  '8.2': { n: 1, at: [650, 440, 340, 340], on: async (t, i, d) => { d.querySelector('.song').innerHTML = pic('act:sing:' + hop, 340); for (const k of ['bell', 'tweet', 'bell']) { sfx(k); J.sparks(650, 300); await J.wait(.45, t); } } },
};
export async function book(t, cell, dots, c) {
  const { no, scenes, ask } = cell.items; away(); let old = null;
  for (const [i, s] of scenes.entries()) {
    const key = no + '.' + (i + 1), d = page(key); d.style.opacity = 0; F.ui.append(d); if (i) sfx("paper"); await J.tween(.45, (p) => { d.style.opacity = p; }, t); if (old) old.remove(); old = d;
    F.turn('jo'); await say(s.say); F.chk(t);
    if (s.press) { const D = DO[key], a = D.at || HOT[key], h = hot(...a); h.dataset.press = s.press; glow(h, true); for (let n = 0; n < D.n; n++) { F.nudge(a[0], a[1]); await tap([h], t, () => { say(s.say); F.nudge(a[0], a[1]); }, h); J.sparks(a[0], a[1] - 60); await D.on(t, n, d); } h.remove(); F.chk(t); await rest(t); }
    const go = kcard('ko:arrow', 1170, 610, { w: 140, cls: 'karrow round call', label: '다음 장' }); kit.pop(go); await tap([go], t, () => { say(s.say); F.nudge(1170, 610); }, go); F.ui.querySelectorAll('.kc').forEach((e) => e.remove()); if (dots) dots(i + 1, scenes.length + 1);
  }
  old.remove(); const nm = (x) => KEY[x], f = (x) => T.ASK[x]; c.tries += await round(t, { m: 'listen', mode: 'alone', a: { f: f(ask.right), name: nm(ask.right) }, b: { f: f(ask.other), name: nm(ask.other) }, q: ask.say, full: true, big: 340 }, c); if (dots) dots(scenes.length + 1, scenes.length + 1);
}
export const PAGES = PAGE;
