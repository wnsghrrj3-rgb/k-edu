// 놀이 방법 견본판(어른용) — 스무 방법을 본보기 다섯 판으로. /kids/house/lab/?m=1 ~ ?m=20 · 그림 자리표는 lab/art/
import * as F from '../play/frame.js?v=74';
import { play, NAMES, METHODS } from '../play/methods/index.js?v=74';
import { sample, SAMPLES } from './samples.js?v=74';
import { PLACES } from '../place/place.js?v=74';
export async function lab(t, { m, weather, go }) {
  if (SAMPLES[m]) { const g = sample(m); F.clearUI(); F.Place.show(g.place, { weather }); document.title = m + ' ' + NAMES[m] + ' — 케이키즈'; const res = await play(g, t); window.__lab = res; await F.J.wait(.4, t); return go('lab/'); }
  F.clearUI(); F.Place.show('room', { weather }); F.Place.sleepToys(); F.J.dog.x = -300; F.guide('놀이 방법 견본판 (어른용)');
  const L = document.createElement('div'); L.className = 'lablist'; L.innerHTML = Object.keys(METHODS).map((k) => `<button data-m="${k}"><b>${k}</b>${NAMES[k]}<small>${PLACES[SAMPLES[k][0]].name}</small></button>`).join('') + '<a href="art/">그림 자리표 모두 보기</a>'; F.ui.append(L);
  L.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) go('lab/', 'm=' + b.dataset.m); });
}
