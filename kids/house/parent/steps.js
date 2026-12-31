// 부모 화면의 「단계」 — 영역마다 지금 단계를 보이고 한 단계씩 올리고 내린다. 쓰기만 한 단계 쉽게 · 하루 두 번. 단계를 바꾸는 함수는 「차례」 표의 「여기서 시작하게 하기」와 같다(S.setAreaStage)
import * as S from '../store.js?v=75';
import { AREA_COLORS, registry } from '../areas/api.js?v=75';
import { MAP, openStage } from '../areas/registry.js?v=75';
let REG = []; export const loadSteps = async () => { REG = await registry(); };
export function stepsBlock() {
  const st = S.get(), L = REG.map(({ id, name, manifest: m }) => { const n = S.areaStage(id), s = MAP.stages[n - 1], o = openStage(m, n);
    return `<div class="ast" data-area="${id}" style="--ac:${AREA_COLORS[id]}"><b>${name}</b><span>${n}단계 ${s.name}<small>${s.age.replace(/\(.*\)/, '')}</small></span><span class="ud"><button type="button" data-st="-1"${n > 1 ? '' : ' disabled'} aria-label="${name} 한 단계 쉽게">쉽게</button><button type="button" data-st="1"${n < 6 ? '' : ' disabled'} aria-label="${name} 한 단계 어렵게">어렵게</button></span>${!m ? '<em>아직 준비 중이에요.</em>' : o && o !== n ? `<em>이 단계는 만드는 중이라 지금은 ${o}단계 놀이가 나와요.</em>` : ''}</div>`; }).join('');
  return `<section class="stp"><h3>단계</h3><p class="sub">여섯 방이 저마다의 단계로 나아가요. 바꾸면 다음 놀이부터 그 단계로 해요.${st.age ? ` 처음 적은 나이는 만 ${st.age.y}세 ${st.age.m}개월이에요.` : ''}</p>${L}<label><input type="checkbox" data-writelow${st.writeLow ? ' checked' : ''}> 쓰기만 한 단계 쉽게. 오늘의 놀이에서 쓰는 놀이가 나올 차례이면 한 단계 아래의 쓰기 놀이를, 없으면 쓰지 않는 놀이를 먼저 골라요</label><label><input type="checkbox" data-twice${st.twice ? ' checked' : ''}> 하루 두 번. 오늘의 놀이 셋을 마치면 셋을 한 번 더 할 수 있어요</label></section>`;
}
// 누른 것이 단계 단추이면 바꾸고 알림 글을 돌려준다
export function stepTap(q) { const id = q.closest('[data-area]').dataset.area, n = Math.max(1, Math.min(6, S.areaStage(id) + +q.dataset.st)); S.setAreaStage(id, n); const a = MAP.areas.find((x) => x.id === id); return `「${a.name}」의 단계를 ${n}단계 「${MAP.stages[n - 1].name}」로 바꾸었어요. 다음 놀이부터 그 단계로 해요.`; }
