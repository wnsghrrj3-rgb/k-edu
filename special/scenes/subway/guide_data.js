// 지하철 타고 가기의 표: 할 일 카드 · 단계마다 낱말과 문장 · 물어보기와 대답. 띄우고 읽어 주는 일은 special/js/guide.js 가 한다.
// 같은 단계라도 때에 따라 말이 다른 곳은 열쇠를 나눈다: wait_other(다른 열차가 와 있을 때) · hold(자리가 없는 날) · ride_1~4(남은 역의 수) · off_door(문 앞에 선 뒤) · off_excuse(문 앞이 붐빌 때) · card_help(카드가 안 찍힐 때).
import { SAY, NUDGE, sayOf } from './flow.js?v=3';
import { BASE_SETUP, lookOf, josa } from './setup.js?v=3';

export const GOAL = { w: '지하철', s: '지하철을 타고 가요', wide: true };
const TIMES = ['', '한 번', '두 번', '세 번', '네 번'];
// st: 맞춘 값(노선 · 역 이름). 처음 값이면 늘 같은 문장이다(녹음된 말소리가 그대로 쓰인다)
const stepsOf = (st = BASE_SETUP) => { const L = lookOf(st), to = L.to.name, more = (k) => ({ q: josa(`여기가 ${to}`, '이에요?', '예요?'), a: `아직이에요. ${TIMES[k]} 더 가요`, who: 'guard', point: 'strip', always: true }); return {
  card: { w: '카드', s: '카드를 대요. 삑' },
  card_help: { w: '도와주세요', s: '「도와주세요」 해요', img: 'card' },
  dir: { w: '방향', s: `${to} 가는 쪽으로 가요`, ask: { q: `${to} 가려면 어느 쪽이에요?`, a: '이쪽으로 가요', who: 'staff', point: 'board', always: true } },
  wait: { w: '노란 선', s: '노란 선 뒤에서 기다려요', ask: { q: '열차 언제 와요?', a: '조금 있으면 와요', who: 'guard', always: true } },
  wait_other: { w: '가는 곳', s: '가는 곳을 봐요', img: 'wait', ask: { q: '이 열차 맞아요?', a: `아니에요. 우리는 ${L.ours.name} 가는 열차예요`, who: 'guard', point: 'card', always: true } },
  board: { w: '먼저 내려요', s: '내린 다음에 타요' },
  seat: { w: '자리', s: '자리에 앉아요' },
  hold: { w: '손잡이', s: '손잡이를 잡아요' },
  ride_1: { w: '아직이에요', s: '우리는 아직이에요', img: 'ride', ask: more(1) }, ride_2: { w: '아직이에요', s: '우리는 아직이에요', img: 'ride', ask: more(2) },
  ride_3: { w: '아직이에요', s: '우리는 아직이에요', img: 'ride', ask: more(3) }, ride_4: { w: '아직이에요', s: '우리는 아직이에요', img: 'ride', ask: more(4) },
  off: { w: '다음이에요', s: '문 앞에 서요', ask: { q: '언제 내려요?', a: '다음에 내려요', who: 'guard', point: 'strip', always: true } },
  off_door: { w: '내려요', s: '문이 열리면 내려요', img: 'off' },
  off_excuse: { w: '내릴게요', s: '「내릴게요」 해요', img: 'off' },
  exit: { w: '카드', s: '카드를 대고 나가요' },
}; };
const STEPS = stepsOf(BASE_SETUP);
export const LOUD = { q: '시끄러워요', a: SAY.muff[1] };
export const HELP = { q: SAY.help_me[1], a: '같이 해요' };
export const NOT_THIS = SAY.not_this[1], EXCUSE = SAY.excuse[1];
// 그림은 노선 색마다 찍어 둔 것(img/steps/<색>_<단계>.jpg)
export const stepImg = (color, id) => `img/steps/${color}_${id}.jpg`;
export const guideOf = (st = BASE_SETUP) => ({ goal: { ...GOAL, img: stepImg(st.color, 'goal') }, steps: Object.fromEntries(Object.entries(stepsOf(st)).map(([k, v]) => [k, { ...v, img: stepImg(st.color, v.img || k) }])) });
export { sayOf };
// 말소리 파일로 만들 문장 모두(special/voice/tools/collect_lines.mjs 가 읽는다). role: guide 안내 · child 아이 · adult 대답하는 어른
export function voiceLines() {
  const out = [[GOAL.s, 'guide']];
  for (const e of Object.values(STEPS)) { out.push([e.s, 'guide']); if (e.ask) out.push([e.ask.q, 'child'], [e.ask.a, 'adult']); }
  for (const [who, text] of Object.values(SAY)) out.push([text, who === 'kid' ? 'child' : 'adult']);
  for (const t of Object.values(NUDGE)) out.push([t, 'guide']);
  out.push([LOUD.q, 'child'], [HELP.a, 'adult']);
  const seen = new Set(); return out.filter(([t, r]) => { const k = r + '|' + t; if (seen.has(k)) return false; seen.add(k); return true; });
}
