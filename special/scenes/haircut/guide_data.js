// 미용실에서 머리 자르기의 할 일 카드 · 낱말 · 문장 · 물어보기(차례 설계 v2 의 2장 · 4장).
// 물어보기의 대답은 미용사가 한다(말풍선은 미용사 머리 위). 가리킨 곳(point)은 한 번 밝아진다.

export const GOAL = { w: '머리 자르기', s: '머리를 자르러 왔어요', img: 'img/goal.jpg', wide: true };
// 지금 할 일 줄: 단계 → [낱말, 문장]
export const LINE = {
  greet: ['인사', '「안녕하세요」 해요'], wait: ['기다려요', '내 차례를 기다려요'], sit: ['의자', '큰 의자에 앉아요'], cape: ['가운', '가운을 둘러요'],
  spray: ['분무기', '물을 칙칙 뿌려요'], cut: ['가위', '가위로 싹둑싹둑 잘라요'], clip: ['이발기', '기계가 윙 소리를 내요'], bye: ['다 됐어요', '「감사합니다」 해요'],
};
const WHAT = {
  spray: '분무기예요. 물을 뿌려요. 아프지 않아요', cut: '가위예요. 머리카락을 잘라요. 아프지 않아요', clip: '이발기예요. 머리카락을 다듬어요. 아프지 않아요',
};
// 물어보기: 열쇠는 단계(가만히 있는 동안은 _band 가 붙는다)
export const ASK = {
  greet: { q: '어디 앉아요?', a: '여기서 조금 기다려요', point: 'sofa' },
  wait: { q: '얼마나 기다려요?', a: '앞에 한 분이 끝나면 돼요', point: 'chair', img: 'img/wait.jpg', always: true },
  sit: { q: '어디 앉아요?', a: '이 큰 의자에 앉아요', point: 'chair' },
  spray: { q: '이거 뭐예요?', a: WHAT.spray, point: 'tool' }, cut: { q: '이거 뭐예요?', a: WHAT.cut, point: 'tool' }, clip: { q: '이거 뭐예요?', a: WHAT.clip, point: 'tool' },
  cut_band: { q: '얼마나 남았어요?', a: '조금만 더 하면 끝나요', point: 'band', always: true }, clip_band: { q: '얼마나 남았어요?', a: '조금만 더 하면 끝나요', point: 'band', always: true },
};
// 장면 속에서 미용사 · 아이가 하는 말(말소리 파일로 뽑을 것)
export const SAID = [
  ['안녕하세요', 'child'], ['어서 와요', 'adult'], ['다 됐어요', 'adult'], ['이제 와요', 'adult'], ['의자가 올라가요', 'adult'], ['가운이에요', 'adult'],
  ['분무기예요', 'adult'], ['가위예요', 'adult'], ['이발기예요', 'adult'], ['이제 해도 돼요', 'child'], ['귀 옆으로 가요', 'adult'], ['네, 기다릴게요', 'adult'], ['다시 할게요', 'adult'],
  ['머리카락을 털어요', 'adult'], ['감사합니다', 'child'], ['또 와요', 'adult'], ['잠깐만요', 'child'], ['다시 해 주세요', 'child'],
];
const SHORT = ['문을 열어요', '인사해요', '의자에 앉아요', '큰 의자에 앉아요', '가운을 둘러요', '머리카락을 털어요', '거울을 봐요'];

export function guideOf() {
  const out = { goal: { ...GOAL }, steps: {} };
  for (const k in LINE) out.steps[k] = { w: LINE[k][0], s: LINE[k][1], img: `img/step_${k}.jpg`, ...(ASK[k] ? { ask: { ...ASK[k], who: 'adult' } } : {}) };
  for (const k of ['cut', 'clip']) out.steps[k + '_band'] = { ...out.steps[k], ask: { ...ASK[k + '_band'], who: 'adult' } };
  out.steps.end = { w: '', s: '' };
  return out;
}
// 말소리 파일로 만들 문장 모두(special/voice/tools/collect_lines.mjs 가 읽는다). role: guide 안내 · child 아이 · adult 대답하는 어른(미용사)
export function voiceLines() {
  const out = [[GOAL.s, 'guide']]; for (const k in LINE) out.push([LINE[k][1], 'guide']);
  for (const k in ASK) out.push([ASK[k].q, 'child'], [ASK[k].a, 'adult']);
  for (const t of SHORT) out.push([t, 'guide']); out.push(['이제 해도 돼요', 'guide']);
  return [...out, ...SAID];
}
