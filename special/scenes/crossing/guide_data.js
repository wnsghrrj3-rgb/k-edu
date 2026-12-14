// 횡단보도 건너기의 표: 할 일 카드 · 단계마다 낱말과 문장 · 물어보기와 대답. 띄우고 읽어 주는 일은 special/js/guide.js 가 한다.
// 대답하는 사람은 아이 옆에 선 어른이다.
export const STEP_ID = [null, 'stop', 'signal', 'wait', 'green', 'left', 'right', 'cross', 'arrive'];
export const STEP_NAME = [null, '멈추기', '신호등 보기', '기다리기', '초록 불 보기', '왼쪽 보기', '오른쪽 보기', '건너기', '다 건넘'];
const LINE = [null,
  ['멈춤', '노란 줄 앞에 서요'], ['신호등', '신호등을 봐요'], ['빨간 불', '빨간 불이에요. 기다려요'], ['초록 불', '초록 불이 켜졌어요'],
  ['왼쪽', '왼쪽을 봐요'], ['오른쪽', '오른쪽을 봐요'], ['건너요', '손을 들고 건너요'], ['도착', '다 건넜어요']];
// 도움이 「발자국과 짧은 말」로 오를 때 하는 말. 3 은 기다리는 동안 눌렀을 때의 말
export const HINT = [null, '노란 줄 앞에 서요', '신호등을 봐요', '기다려요', '초록 불이 켜졌어요', '왼쪽을 봐요', '오른쪽을 봐요', '손을 들고 건너요', '인도로 올라가요'];
// 물어보기. 3 · 4: 지금 건너도 되는지(대답은 불빛에 따라 다르다) / 5 · 6: 차가 오는지(카메라가 그쪽을 보여 준다)
export const ASK = {
  go: { q: '지금 건너도 돼요?', red: '아직이에요. 초록 불을 기다려요', green: '차가 섰는지 먼저 봐요' },
  cars: { q: '차가 와요?', a: '차가 다 섰어요' },
  scared: { q: '무서워요', a: '손을 잡아 줄게요' },
};
// 수준 층 3 · 살펴보고 정하기: 초록 불이 깜빡일 때
export const CHOOSE = { w: '깜빡여요', s: '초록 불이 깜빡여요. 다음 초록 불을 기다려요', cross: '건너기', wait: '기다리기' };
export const GOAL = { w: '길 건너기', s: '초록 불에 길을 건너요', img: 'img/goal.jpg', wide: true };

export function guideOf() {
  const steps = {};
  for (let n = 1; n <= 8; n++) steps[n] = { w: LINE[n][0], s: LINE[n][1], img: `img/step_${n}.jpg` };
  steps[3].ask = { q: ASK.go.q, a: ASK.go.red, who: 'adult', kind: 'go' }; steps[4].ask = { q: ASK.go.q, a: ASK.go.green, who: 'adult', kind: 'go' };
  steps[5].ask = { q: ASK.cars.q, a: ASK.cars.a, who: 'adult', kind: 'cars' }; steps[6].ask = { q: ASK.cars.q, a: ASK.cars.a, who: 'adult', kind: 'cars' };
  steps.choose = { w: CHOOSE.w, s: CHOOSE.s, img: 'img/step_3.jpg' };
  return { goal: { ...GOAL }, steps };
}
// 말소리 파일로 만들 문장 모두(special/voice/tools/collect_lines.mjs 가 읽는다). role: guide 안내 · child 아이 · adult 대답하는 어른
export function voiceLines() {
  const out = [[GOAL.s, 'guide']];
  for (let n = 1; n <= 8; n++) out.push([LINE[n][1], 'guide'], [HINT[n], 'guide']);
  out.push([CHOOSE.s, 'guide']);
  out.push([ASK.go.q, 'child'], [ASK.go.red, 'adult'], [ASK.go.green, 'adult'], [ASK.cars.q, 'child'], [ASK.cars.a, 'adult'], [ASK.scared.q, 'child'], [ASK.scared.a, 'adult']);
  return out;
}
