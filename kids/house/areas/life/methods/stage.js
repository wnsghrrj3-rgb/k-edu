// 어느 단계의 화면인가. 자료 · 그림 · 말 빠르기가 모두 주소의 ?stage= 를 보므로(areas/api.js), 화면은 다른 부품을 부르기 전에 이것부터 부른다
//   setStage(n)     n 단계로 연다(n 이 없으면 아이의 단계). 아직 안 열린 단계면 열린 것 가운데 가장 가까운 아래 단계로. 아이에게 적힌 단계는 바꾸지 않는다
//   leaveStage(n)   다른 화면으로 가기 앞서: 우리가 붙인 꼬리는 떼고, 어른이 붙여 온 꼬리(?stage=2)는 그대로 둔다. n 을 주면 그 단계로 바꾼다(졸업한 뒤)
import { area, HERE, manifest } from '../../api.js';
const read = () => new URLSearchParams(location.search), write = (q) => history.replaceState(null, '', location.pathname + (String(q) ? '?' + q : '')), given = read().get('stage');
export const open = async (n) => { const m = await manifest(HERE); return !!(m && m.stages[n] && m.stages[n].ready); };
export async function setStage(n) {
  if (!n) { n = area.stage(HERE); if (!given) { const m = await manifest(HERE), R = Object.keys((m || {}).stages || {}).map(Number).filter((k) => m.stages[k].ready); n = Math.max(...R.filter((k) => k <= n), 0) || Math.min(...R, 9); if (n === 9) n = 1; } }
  const q = read(); q.set('stage', n); write(q); return n;
}
export function leaveStage(n) { const q = read(); if (given) q.set('stage', n || given); else q.delete('stage'); write(q); }
