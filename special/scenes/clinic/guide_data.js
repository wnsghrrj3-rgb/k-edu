// 병원에서 진찰 받기의 표: 할 일 카드 · 단계마다 낱말과 문장 · 물어보기와 대답. 띄우고 읽어 주는 일은 special/js/guide.js 가 한다.
// 도구 단계는 둘로 나뉜다: 만나 보는 동안(steth)과 몸에 대는 동안(steth_on). 물어보는 말이 다르다(「이거 뭐예요?」 · 「아파요?」).
import { SAY, NUDGE } from './flow.js';

export const GOAL = { w: '병원', s: '병원에 진찰 받으러 왔어요', img: 'img/goal.jpg', wide: true };
const STEPS = {
  checkin: { w: '접수', s: '이름을 말해요' },
  wait: { w: '기다려요', s: '내 차례를 기다려요', ask: { q: '얼마나 기다려요?', a: '앞에 한 명 있어요', who: 'desk', point: 'board', always: true } },
  wait2: { w: '기다려요', s: '내 차례를 기다려요', ask: { q: '얼마나 기다려요?', a: '다음 차례예요', who: 'desk', point: 'board', always: true } },
  enter: { w: '내 차례', s: '내 이름을 불렀어요' },
  sit: { w: '의자', s: '의자에 앉아요' },
  steth: { w: '청진기', s: '청진기를 만나 봐요', ask: { q: '이거 뭐예요?', a: '청진기예요. 숨소리를 들어요', who: 'doc', always: true } },
  steth_on: { w: '청진기', s: '숨을 크게 쉬어요', ask: { q: '아파요?', a: '안 아파요. 조금 차가워요', who: 'doc', always: true } },
  light: { w: '불빛', s: '불빛을 만나 봐요', ask: { q: '이거 뭐예요?', a: '불빛이에요. 목을 봐요', who: 'doc', always: true } },
  light_on: { w: '아—', s: '「아」 하고 입을 벌려요', ask: { q: '아파요?', a: '안 아파요. 금방 끝나요', who: 'doc', always: true } },
  thermo: { w: '체온계', s: '체온계를 만나 봐요', ask: { q: '이거 뭐예요?', a: '체온계예요. 열이 있나 봐요', who: 'doc', always: true } },
  thermo_on: { w: '체온계', s: '「삑」 할 때까지 기다려요', ask: { q: '아파요?', a: '안 아파요. 금방 끝나요', who: 'doc', always: true } },
  bye: { w: '다 했어요', s: '「감사합니다」 해요' },
  bye_desk: { w: '다 했어요', s: '약 종이를 받아요', ask: { q: '안녕히 계세요', a: '잘 가요', who: 'desk', always: true, tell: true } },
};
export const CHOOSE = { throat: { w: '목', s: '목이 불편해요' }, ear: { w: '귀', s: '귀가 불편해요' }, tummy: { w: '배', s: '배가 불편해요' } };
export const guideOf = () => ({ goal: { ...GOAL }, steps: Object.fromEntries(Object.entries(STEPS).map(([k, v]) => [k, { ...v, img: `img/step_${k.replace(/_on$|2$|_desk$/, '')}.jpg` }])) });
// 말소리 파일로 만들 문장 모두(special/voice/tools/collect_lines.mjs 가 읽는다). role: guide 안내 · child 아이 · adult 대답하는 어른
export function voiceLines() {
  const out = [[GOAL.s, 'guide']];
  for (const e of Object.values(STEPS)) { out.push([e.s, 'guide']); if (e.ask) out.push([e.ask.q, 'child'], [e.ask.a, 'adult']); }
  for (const [who, text] of Object.values(SAY)) out.push([text, who === 'kid' ? 'child' : 'adult']);
  for (const t of Object.values(NUDGE)) out.push([t, 'guide']);
  for (const c of Object.values(CHOOSE)) out.push([c.s, 'child']);
  out.push(['이제 해도 돼요', 'child'], ['잠깐만요', 'child']);
  const seen = new Set(); return out.filter(([t, r]) => { const k = r + '|' + t; if (seen.has(k)) return false; seen.add(k); return true; });
}
