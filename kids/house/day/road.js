// 방 길 — 방을 누르면 아래에서 올라오는 판(설계 96번 2-3). 디딤돌 여섯: 씨앗 → 열매. 돌마다 배우는 것 한 줄, 내 단계에 조림이 발자국, 아직 안 만든 단계는 「준비 중」.
// 1단계 아이에게는 한 줄 글을 숨기고 돌 · 발자국 · 「들어가기」의 그림만 보인다. 방 이름 딱지는 보인다
import { AREA_COLORS } from '../areas/api.js?v=75';
import { MAP } from '../areas/registry.js?v=75';
import { open } from './sheet.js?v=75';
import { ICON } from '../play/frame.js?v=75';
import * as S from '../store.js?v=75';
export const PAW = '<svg viewBox="0 0 24 24" class="pawm" aria-hidden="true"><ellipse cx="12" cy="16" rx="5.600" ry="4.700" fill="currentColor"/><circle cx="5.200" cy="10.600" r="2.500" fill="currentColor"/><circle cx="9.600" cy="6.600" r="2.600" fill="currentColor"/><circle cx="14.400" cy="6.600" r="2.600" fill="currentColor"/><circle cx="18.800" cy="10.600" r="2.500" fill="currentColor"/></svg>';
// 단계의 그림 여섯(씨앗 · 새싹 · 잎새 · 줄기 · 꽃 · 열매)
const g = (s) => `<svg viewBox="0 0 48 48" aria-hidden="true">${s}</svg>`, soil = '<path d="M8 40q16-7 32 0z" fill="#a9673a"/>', stem = (y) => `<path d="M24 39V${y}" stroke="#4f9e52" stroke-width="3.600" stroke-linecap="round"/>`, leaf = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="4.600" fill="#6fc76b" transform="rotate(${r} ${x} ${y})"/>`;
export const STEP = [g(soil + '<ellipse cx="24" cy="31" rx="7" ry="9" fill="#c98a4a"/><path d="M22 26q-3 5 0 9" stroke="#f0c896" stroke-width="2" fill="none" stroke-linecap="round"/>'), g(soil + stem(26) + leaf(17, 24, 25) + leaf(31, 24, -25)), g(soil + stem(16) + leaf(16, 29, 20) + leaf(32, 25, -20) + leaf(17, 17, 25) + leaf(31, 14, -30)), g(soil + stem(8) + leaf(15, 33, 15) + leaf(33, 29, -15) + leaf(15, 22, 20) + leaf(33, 18, -20) + leaf(18, 11, 30)), g(soil + stem(20) + leaf(15, 32, 15) + leaf(33, 28, -15) + [0, 1, 2, 3, 4].map((i) => `<circle cx="${24 + Math.cos(i * 1.257 - 1.57) * 7}" cy="${15 + Math.sin(i * 1.257 - 1.57) * 7}" r="5" fill="#ff94bd"/>`).join('') + '<circle cx="24" cy="15" r="4.600" fill="#ffd34d"/>'), g(soil + '<rect x="21" y="24" width="6" height="15" rx="2" fill="#b98558"/><circle cx="24" cy="17" r="14" fill="#6fc76b"/><circle cx="17" cy="15" r="4" fill="#ef4a3e"/><circle cx="28" cy="11" r="4" fill="#ef4a3e"/><circle cx="29" cy="22" r="4" fill="#ef4a3e"/>')];
export async function road(t, r) {
  const C = MAP.content[r.id], bare = r.n === 1, full = (n) => !!S.areaGrad(r.id)[n] || (r.m.stages[n] && r.m.stages[n].cells > 0 && S.areaCount(r.id, n) >= r.m.stages[n].cells), has = (n) => !!(r.m.stages[n] && r.m.stages[n].ready);
  const st = MAP.stages.map((s, i) => { const n = s.n, me = n === r.n, on = has(n); return `<li class="${me ? 'me' : full(n) ? 'past' : ''}${on ? '' : ' notyet'}"><span class="stone">${STEP[i]}${me ? PAW : ''}</span><b>${s.name}</b>${bare ? '' : `<span class="ln">${C[i].first}</span>`}${on ? '' : `<em>${bare ? '' : '준비 중'}</em>`}</li>`; }).join('');
  const s = open(t, 'road' + (bare ? ' bare' : ''), `<h3><span class="tagb">${r.name}</span></h3><ol>${st}</ol><button type="button" class="enter" data-a="in" aria-label="들어가기">${ICON.play}${bare ? '' : '<span>들어가기</span>'}</button>`); s.el.style.setProperty('--ac', AREA_COLORS[r.id]);
  return (await s.wait()) === 'in';
}
