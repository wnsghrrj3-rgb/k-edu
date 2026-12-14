// 텃밭 가꾸기의 할 일 카드 · 낱말 · 문장 · 물어보기(장면 자세히 설계 7.1). 그림은 따로 두지 않고 그 단계의 작은 그림을 쓴다.
// 물어보기의 대답은 화면 밖 선생님의 목소리와 화면 가장자리의 말풍선으로 온다. 가리킨 곳(point)은 한 번 밝아진다.

// 그날의 할 일 카드. thumb = 카드에 쓸 단계 그림
const GOAL = {
  1: { w: '씨 심기', s: '씨를 심어요', thumb: 'seed' },
  2: { w: '물 주기', s: '싹을 보고 물을 줘요', thumb: 'water' },
  3: { w: '잡초', s: '잡초를 뽑아요', thumb: 'weed' },
  4: { w: '흙 보기', s: '흙을 만져 봐요', thumb: 'nowater' },
  5: { w: '무당벌레', s: '만지지 않고 봐요', thumb: 'bug' },
  6: { w: '방울토마토', s: '빨간 것을 따요', thumb: 'pick' },
};
// 지금 할 일 줄. 열쇠는 낱 일의 이름(flow.js 의 say)
const LINE = {
  gloves: ['장갑', '장갑을 껴요'], trowel: ['모종삽', '모종삽을 들어요'], dig: ['모종삽', '흙을 파요'], packet: ['씨', '씨 봉지를 들어요'], seed: ['씨', '씨를 넣어요'], cover: ['흙', '흙을 덮어요'],
  can: ['물뿌리개', '물뿌리개를 들어요'], water: ['물뿌리개', '물을 줘요'], hang: ['제자리', '도구를 걸어요'], wash: ['손 씻기', '손을 씻어요'],
  look: ['화단', '화단을 살펴봐요'], weed: ['잡초', '잡초를 뽑아요'], nowater: ['흙', '흙을 만져 봐요'], bug: ['무당벌레', '만지지 않고 봐요'], pick: ['방울토마토', '빨간 것을 따요'], rinsef: ['방울토마토', '열매를 씻어요'],
};
const ASK = {
  can: { q: '물뿌리개 어디 있어요?', a: '도구 걸이에 걸려 있어요', point: 'can' },
  nowater: { q: '물 줘도 돼요?', a: '흙을 먼저 만져 볼까요?', point: 'bed' },
  pick: { q: '어느 것을 따요?', a: '빨간 것만 따요', point: 'fruit' },
};
// 손 씻기의 다섯 가지(물 · 비누 · 문지르기 · 헹구기 · 수건)는 한 줄로 묶는다: 말이 되풀이되지 않게
const WASH = ['tap', 'soap', 'hands', 'rinse', 'towel'];
export const keyOf = (say) => (WASH.includes(say) ? 'wash' : say);
// 그날이 어떤 날인지는 그날의 단계로 안다(잡초 날 · 벌레 날을 빼면 살피는 날과 같다)
export const goalDay = (steps) => (steps.includes('pick') ? 6 : steps.includes('bug') ? 5 : steps.includes('nowater') ? 4 : steps.includes('weed') ? 3 : steps.includes('dig') ? 1 : 2);

export function guideOf(steps) {
  const day = goalDay(steps), g = GOAL[day], out = { day, goal: { w: g.w, s: g.s, thumb: g.thumb }, steps: {} };
  for (const k in LINE) out.steps[k] = { w: LINE[k][0], s: LINE[k][1], ...(ASK[k] ? { ask: { ...ASK[k], who: 'teacher' } } : {}) };
  // 끝: 「다 했어요」는 늘 보인다. 도구를 건 날에는 건 것을, 걸 것이 없던 날에는 살펴본 것을 말해 준다
  out.steps.end = { w: '', s: '', ask: { q: '다 했어요', a: steps.includes('home') ? '잘 걸어 두었네요' : '잘 살펴봤네요', who: 'teacher', always: true, tell: true } };
  return out;
}
// 말소리 파일로 만들 문장 모두(special/voice/tools/collect_lines.mjs 가 읽는다). role: guide 안내 · child 아이 · adult 대답하는 어른(화면 밖 선생님)
export function voiceLines() {
  const out = []; for (const d in GOAL) out.push([GOAL[d].s, 'guide']); for (const k in LINE) out.push([LINE[k][1], 'guide']);
  for (const k in ASK) out.push([ASK[k].q, 'child'], [ASK[k].a, 'adult']);
  out.push(['다 했어요', 'child'], ['잘 걸어 두었네요', 'adult'], ['잘 살펴봤네요', 'adult']);
  return out;
}
// 말소리 문장 목록(STATUS 에 적을 것)
export function lines() {
  const L = []; for (const d in GOAL) L.push(`${d}일째 카드: ${GOAL[d].w} · ${GOAL[d].s}`);
  for (const k in LINE) L.push(`${k}: ${LINE[k][0]} · ${LINE[k][1]}`);
  for (const k in ASK) L.push(`물어보기(${k}): ${ASK[k].q} → ${ASK[k].a}`); L.push('물어보기(끝): 다 했어요 → 잘 걸어 두었네요 / 잘 살펴봤네요');
  return L;
}
