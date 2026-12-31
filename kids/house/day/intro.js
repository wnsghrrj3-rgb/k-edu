// 처음 온 날 — 소개(설계 96번 3절)와 나이 묻기(지도 6절 2번: 묻는 것은 나이 하나).
import * as F from '../play/frame.js?v=75';
import * as S from '../store.js?v=75';
import { UI } from '../voice/ui.js?v=75';
import { MAP, manifest, openStage } from '../areas/registry.js?v=75';
import { AREA_COLORS } from '../areas/api.js?v=75';
import { open } from './sheet.js?v=75';
import { STEP } from './road.js?v=75';
const { Art } = F;
const PICS = () => [['방 고르기', '방마다 배우는 게 달라요', `<span class="rooms6">${MAP.areas.map((a) => `<i style="--ac:${AREA_COLORS[a.id]}">${Art.html('room.' + a.id)}</i>`).join('')}</span>`], ['놀이 하기', '한 번에 2~3분짜리 놀이', `<span class="shoes">${Art.html('card.shoe')}<svg viewBox="0 0 60 76"><path d="M20 40 V11 a6.5 6.5 0 0 1 13 0 V32 l3 .4 a6 6 0 0 1 7 2 a6 6 0 0 1 7 3 a6 6 0 0 1 6 6 V54 q0 18 -18 18 H32 q-9 0 -14 -8 L6 48 q-3 -5 1 -8 q5 -3 9 1z" fill="#fff" stroke="#4a3a2a" stroke-width="3.4" stroke-linejoin="round"/></svg></span>`], ['모으기', '하나 하면 하나가 모여요', `<span class="gath">${Art.html('prop.basket')}${Art.html('card.bread')}<b>+1</b></span>`]];
// 돌려주는 것: 'start' | 'map'(차례 보기)
export async function intro(t) {
  const s = open(t, 'intro', `<img class="jo" src="${F.J.img('wave')}" alt=""><h2>여기는 조림이네 집이에요</h2><div class="three">${PICS().map(([h, w, p], i) => `<section data-i="${i + 1}"><span class="ipic">${p}</span><h4>${h}</h4><p>${w}</p></section>`).join('')}</div><p class="grown">만 3~5세 · 우리말 · 영어 · 수 · 자연 · 생활 · 노래와 그리기 여섯 영역을 여섯 단계로 배웁니다. 전체는 위의 『차례』에서 볼 수 있어요.</p><div class="btns"><button type="button" class="okb in" data-a="start">시작</button><button type="button" class="okb in soft" data-a="map">차례 보기</button></div>`, { shut: false });
  let on = true; (async () => { for (let i = 0; i < UI.intro.length && on; i++) { s.el.querySelectorAll('section').forEach((e) => e.classList.toggle('now', +e.dataset.i === i)); await F.say(UI.intro[i]); await F.J.wait(.35, t); } s.el.querySelectorAll('.now').forEach((e) => e.classList.remove('now')); })().catch(() => {});
  const v = await s.wait(); on = false; S.introSeen(); return v;
}
export const needAge = () => !S.DAY && (!S.get().setup || !S.get().age);
// 나이로 옛 길(오늘의 놀이에 영역이 하나도 없을 때)의 처음 자리도 정한다
const OLD = [null, ['N1', 'H1'], ['N1', 'H1'], ['N4', 'H1'], ['N4', 'H3'], ['N7', 'H7'], ['N7', 'H7']];
export async function askAge(t) {
  const set = S.get().setup, open_ = await Promise.all(MAP.areas.map((x) => manifest(x.id))), a = { y: 0, m: -1 }, s = open(t, 'age', `<h3>엄마 아빠께 — 아이가 지금 몇 살인가요?</h3><p class="sub">나이에 맞는 단계에서 여섯 방을 모두 시작해요. 언제든 부모 화면에서 바꿀 수 있어요.</p><div class="ages" data-q="y">${[3, 4, 5].map((y) => `<button type="button" data-v="${y}">만 ${y}세</button>`).join('')}</div><div class="months" data-q="m">${Array.from({ length: 12 }, (_, m) => `<button type="button" data-v="${m}">${m}개월</button>`).join('')}</div><p class="from" aria-live="polite">만 나이와, 생일이 지난 뒤의 달을 골라 주세요.</p>${set ? '<div class="btns"><button type="button" class="okb in" data-a="keep" disabled>시작</button></div>' : '<p class="sub">이 기기에 놀이 기록을 남길까요? 남기지 않으면 창을 닫을 때 지워져요.</p><div class="btns"><button type="button" class="okb in" data-a="1" disabled>남기고 시작</button><button type="button" class="okb in soft" data-a="0" disabled>남기지 않고 시작</button></div>'}`, { shut: false });
  s.el.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b) return; const q = b.parentElement; a[q.dataset.q] = +b.dataset.v; q.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); if (a.y && a.m >= 0) { const n = S.stageOfAge(a.y, a.m), g = MAP.stages[n - 1], low = Math.min(...open_.map((m) => openStage(m, n) || n)); s.el.querySelector('.from').innerHTML = `<span>${STEP[n - 1]}</span>「${g.name}」 단계 (${g.age})${low < n ? `. 아직 만들고 있어서 「${MAP.stages[low - 1].name}」부터 놀아요` : '에서 시작해요'}`; s.el.querySelectorAll('[data-a]').forEach((x) => { x.disabled = false; }); } });
  const v = await s.wait(); if (!set) { const [N, H] = OLD[S.stageOfAge(a.y, a.m)]; S.begin({ N, H, name: S.get().name, consent: v === '1' }); } S.setAge(a.y, a.m);
}
