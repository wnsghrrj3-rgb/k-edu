// 버스 타고 가기의 표: 할 일 카드 · 단계마다 낱말과 문장 · 물어보기와 대답. 띄우고 읽어 주는 일은 special/js/guide.js 가 한다.
// 같은 단계라도 때에 따라 말이 다른 곳은 열쇠를 나눈다: wait7(주황 7번이 와 있을 때) · hold(자리가 없는 날) · bell_on(벨을 누른 뒤).
import { SAY, NUDGE, sayOf } from './flow.js?v=2';
import { BASE, lookOf } from './setup.js?v=1';

export const GOAL = { w: '버스', s: '버스를 타고 가요', img: 'img/goal.jpg', wide: true };
// st: 맞춘 값(버스 번호 · 색 · 정류장 이름). 처음 값이면 예전 문장 그대로다
const stepsOf = (st = BASE) => { const L = lookOf(st), ours = L.ours.name, next = `${st.via[1]} 다음에 내려요`; return {
  wait: { w: '기다려요', s: '노란 선 뒤에서 기다려요', ask: { q: '버스 언제 와요?', a: '조금 있으면 와요', who: 'guard', always: true } },
  wait7: { w: '번호', s: '번호를 봐요', img: 'num', ask: { q: '이 버스 맞아요?', a: `아니에요. 우리는 ${ours}이에요`, who: 'guard', point: 'card3', always: true } },
  num: { w: `${st.num}번`, s: '우리 버스가 왔어요', ask: { q: '이 버스 맞아요?', a: `맞아요. ${ours}이에요`, who: 'guard', point: 'card3', always: true } },
  board: { w: '타요', s: '멈추면 타요' },
  card: { w: '카드', s: '카드를 대요. 삑', ask: { q: '안녕하세요', a: '어서 와요', who: 'driver', point: 'driver', always: true, tell: true } },
  seat: { w: '자리', s: '자리에 앉아요' },
  hold: { w: '잡아요', s: '기둥을 꼭 잡아요', img: 'hold' },
  ride: { w: '가요', s: '앉아서 가요', ask: { q: '언제 내려요?', a: next, who: 'guard', point: 'strip', always: true } },
  ride_hold: { w: '가요', s: '기둥을 잡고 가요', img: 'hold', ask: { q: '언제 내려요?', a: next, who: 'guard', point: 'strip', always: true } },
  bell: { w: '벨', s: '벨을 한 번 눌러요', ask: { q: '언제 내려요?', a: '다음에 내려요', who: 'guard', point: 'strip', always: true } },
  bell_on: { w: '기다려요', s: '벨을 눌렀어요. 기다려요', img: 'bell' },
  off: { w: '내려요', s: '멈추면 내려요', ask: { q: '감사합니다', a: '잘 가요', who: 'driver', point: 'driver', always: true, tell: true } },
}; };
const STEPS = stepsOf(BASE);
export const LOUD = { q: '시끄러워요', a: SAY.muff[1] };
export const NOT_THIS = SAY.not_this[1];
export const guideOf = (st = BASE) => ({ goal: { ...GOAL }, steps: Object.fromEntries(Object.entries(stepsOf(st)).map(([k, v]) => [k, { ...v, img: `img/step_${v.img || k}.jpg` }])) });
export { sayOf };
// 말소리 파일로 만들 문장 모두(special/voice/tools/collect_lines.mjs 가 읽는다). role: guide 안내 · child 아이 · adult 대답하는 어른
export function voiceLines() {
  const out = [[GOAL.s, 'guide']];
  for (const e of Object.values(STEPS)) { out.push([e.s, 'guide']); if (e.ask) out.push([e.ask.q, 'child'], [e.ask.a, 'adult']); }
  for (const [who, text] of Object.values(SAY)) out.push([text, who === 'kid' ? 'child' : 'adult']);
  for (const t of Object.values(NUDGE)) out.push([t, 'guide']);
  out.push([LOUD.q, 'child']);
  const seen = new Set(); return out.filter(([t, r]) => { const k = r + '|' + t; if (seen.has(k)) return false; seen.add(k); return true; });
}
