// 「더 보기」 — 첫 화면에서 옮겨 온 곁가지(책방 · 스티커 책 · 동네 지도 · 꾸미기 · 부모 화면). 부모 화면은 꾹 눌러야 열린다
import * as F from '../play/frame.js?v=75';
import * as S from '../store.js?v=75';
import * as K from '../course/course.js?v=75';
import { UI } from '../voice/ui.js?v=75';
import { AREA_COLORS } from '../areas/api.js?v=75';
import { MAP as MAPS } from '../areas/registry.js?v=75';
import { MAP } from '../town/town.js?v=75';
import { open } from './sheet.js?v=75';
const { Art } = F;
export const LOCK = '<svg viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#8a7560" stroke-width="2.4"/><rect x="4.5" y="10.5" width="15" height="11" rx="2.6" fill="#c9b08c"/><circle cx="12" cy="15.4" r="1.7" fill="#fff"/></svg>';
const STK = '<svg viewBox="0 0 24 24"><rect x="3.5" y="3" width="17" height="18" rx="2.6" fill="#7cb7ea"/><rect x="3.5" y="3" width="4" height="18" rx="1.6" fill="#4c8fce"/><path d="M14 7.2l1.4 2.9 3.2.4-2.3 2.2.6 3.2-2.9-1.6-2.8 1.6.5-3.2-2.3-2.2 3.2-.4z" fill="#ffd84d"/></svg>';
const SHELF = '<svg viewBox="0 0 24 24"><path d="M2.5 20.5h19" stroke="#a9673a" stroke-width="2.6" stroke-linecap="round"/><rect x="4" y="5" width="4.4" height="14" rx="1" fill="#ef6f5a"/><rect x="9" y="7.5" width="4" height="11.5" rx="1" fill="#f5b83d"/><path d="M14.2 7.6l3.7-1 3.2 11.6-3.7 1z" fill="#5fb86a"/></svg>';
const SIDE = [['bookroom/', SHELF, '책방'], ['stickers/', STK, '스티커 책'], ['town/', MAP, '동네 지도'], ['basket/', () => Art.html('prop.basket'), '꾸미기']];
// 옛 놀이 넷: 영역 딱지 · 이름 · 할 일 한 줄. 옛 길은 다음에 할 칸의 것을 보인다. 아직 시작하기 전(나이를 묻기 전)이면 오늘의 낱말과 옛 길은 두지 않는다
const olds = () => { const st = S.get(), d = st.setup ? S.today() : null, k0 = d ? S.nextSide(d) : null, it = !k0 ? null : k0 === 'story' ? ['story', '조림이 이야기'] : [d.plan[+k0[1]].id, K.cell(d.plan[+k0[1]].id).name], L = [...(d ? [['day/?way=words', 'words', '오늘의 낱말']] : []), ['letters/', 'letters', '글자 방'], ['tales/', 'tales', '옛이야기'], ...(it ? [['day/?way=old', ...it]] : [])];
  return L.map(([p, k, n]) => { const h = K.HEADS[k]; return `<button type="button" class="mold" data-a="${p}" style="--ac:${AREA_COLORS[h.area]}"><b>${UI.rooms[MAPS.areas.findIndex((a) => a.id === h.area)]}</b><em>${n}</em><span>${h.head}</span></button>`; }).join(''); };
export async function more(t) {
  const s = open(t, 'more', `<h3>더 보기</h3><div class="mrow">${SIDE.map(([p, ic, n]) => `<button type="button" class="mside${p === 'basket/' && S.giftDue() ? ' hey' : ''}" data-a="${p}"><span class="ic">${typeof ic === 'string' ? ic : ic()}</span><em>${n}</em></button>`).join('')}<button type="button" class="mside plock"><span class="ic">${LOCK}</span><em>부모 화면<small>꾹 누르기</small></em></button></div><h3 class="h2">집에 있던 놀이</h3><div class="mrow old">${olds()}</div>`);
  // 부모 화면으로 가는 꾹 누르기(1.3초)는 예전과 같다
  const lock = s.el.querySelector('.plock'); let h = 0; const off = () => { clearTimeout(h); lock.classList.remove('hold'); }, hold = new Promise((r) => { lock.addEventListener('pointerdown', () => { lock.classList.add('hold'); h = setTimeout(() => { s.close(); r('parent/'); }, 1300); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach((k) => lock.addEventListener(k, off)); });
  const v = await Promise.race([s.wait(), hold]); F.chk(t); return v;
}
