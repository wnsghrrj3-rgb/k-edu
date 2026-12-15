// 영어 묶음 1(동물)의 마당: 동물 단추 하나를 만들고, 말하게 하고(낱말 → 제 소리), 걷게 한다. 부품 en_meet · en_find 가 함께 쓴다.
// 낱말의 답은 늘 그 낱말의 그림이다(귀로만 하는 판 · 색 단추 · 귀 그림은 없다).
import { animalSvg } from '../../art/animals.js';

export const SOUND = { dog: 'woof', cat: 'meow', duck: 'quack', rabbit: 'sniff' };      // 제 소리는 효과음(멍멍 · 야옹 · 꽥꽥 · 토끼는 코를 씰룩)
// 자리(무대 %): x 는 가운데, y 는 발 밑
export const SPOTS = { 1: [[50, 84]], 2: [[33, 84], [67, 84]], 3: [[22, 80], [50, 88], [78, 80]], 4: [[15, 78], [38, 89], [62, 78], [85, 89]] };
export const SEAT = (i) => [21 + i * 11.5, 98];      // 단짝 옆에 앉는 자리(왼쪽 아래부터 오른쪽으로)

export function makeAnimal(word) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'kl-animal en-animal'; b.dataset.word = word; b.setAttribute('aria-label', '동물');
  b.innerHTML = animalSvg(word); return b;
}
export const put = (b, [x, y]) => { b.style.left = x + '%'; b.style.top = y + '%'; };
export function pose(ctx, b, name, ms) { b.classList.remove(name); void b.offsetWidth; b.classList.add(name); if (ms) ctx.sleep(ms).then(() => b.classList.remove(name)); }
// 낱말을 말하고(소리 파일) — 낱말이 끝난 뒤에 제 소리와 몸짓. 돌려주는 값: 다 끝날 때까지의 시간(ms)
export function speak(ctx, b, { hop = true, own = true } = {}) {
  const w = b.dataset.word; if (hop) pose(ctx, b, 'hop', 640);
  const ms = ctx.say({ en: w }) || 600;
  if (!own) { pose(ctx, b, 'speak', ms + 200); return ms + 200; }
  ctx.sleep(ms + 140).then(() => { if (!b.isConnected) return; pose(ctx, b, 'speak', 720); ctx.fx(SOUND[w]); });
  return ms + 140 + 720;
}

// 돌아다니기: 저마다 제 자리(가로로 나눈 칸) 안에서 이리저리 걷다가 잠깐 서고 다시 걷는다 — 서로 가리지 않는다(들린 동물이 다른 동물 뒤에 숨지 않게). 칸의 차례는 문제마다 섞인다
export function roamer(ctx, list, { yMin = 74, yMax = 92, wide = 18, speed = 7 } = {}) {
  let dead = false; const frozen = new Set(), n = Math.max(1, list.length), zone = 100 / n, r = Math.max(2, (zone - wide) / 2 - 1);
  const order = list.map((_, i) => i).sort(() => Math.random() - 0.5);
  list.forEach((b, i) => { b._cx = (order[i] + 0.5) * zone; b._x = b._cx; b._y = yMin + ((i * 7) % (yMax - yMin)); put(b, [b._x, b._y]); b.style.zIndex = String(Math.round(b._y)); });
  async function walk(b, first) {
    if (first) await ctx.sleep(500 + Math.random() * 900);
    while (!dead && b.isConnected && !frozen.has(b)) {
      const side = b._x <= b._cx ? 1 : -1, to = b._cx + side * (0.4 + Math.random() * 0.6) * r, ty = yMin + Math.random() * (yMax - yMin);
      const d = Math.hypot(to - b._x, (ty - b._y) * 0.56), ms = Math.max(500, (d / speed) * 1000);
      b.classList.toggle('flip', to < b._x); b.classList.add('walk'); b.style.transition = `left ${ms}ms linear, top ${ms}ms linear`; b._x = to; b._y = ty; put(b, [to, ty]); b.style.zIndex = String(Math.round(ty));
      await ctx.sleep(ms); b.classList.remove('walk'); b.style.transition = '';
      if (dead || frozen.has(b)) break;
      await ctx.sleep(1300 + Math.random() * 900);      // 잠깐 서서 둘러본다(누르기 쉬운 때)
    }
  }
  list.forEach((b) => walk(b, true));
  return {
    freeze(b) {      // 그 자리에 선다(가던 길을 멈춘다)
      if (frozen.has(b)) return; frozen.add(b); const f = b.parentNode && b.parentNode.getBoundingClientRect(), r = b.getBoundingClientRect();
      if (f && f.width) { b._x = ((r.left + r.width / 2 - f.left) / f.width) * 100; b._y = ((r.bottom - f.top) / f.height) * 100; b.style.transition = ''; put(b, [b._x, b._y]); } b.classList.remove('walk');
    },
    freezeAll() { list.forEach((b) => this.freeze(b)); },
    stop() { dead = true; list.forEach((b) => b.classList.remove('walk')); },
  };
}
