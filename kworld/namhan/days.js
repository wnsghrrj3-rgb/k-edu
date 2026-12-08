/* 남한산성 — 마흔이레 · 큰 날 · 자리 · 값(2026-12-08, 설계 「큰판셋 v1」 ④ C-2 · C-4 · C-5 · C-10 차례 1)
   지금 열린 것: 임금 판의 큰 날 앞 · 1 · 3 · 5(차례 1) · 9 · 15 · 19 · 25 · 29(차례 2) · 35 · 38 · 42 · 45 · 47(차례 3). 나머지 큰 날과 병사 · 백성 자리는 첫 화면에 회색으로 보이고 까닭을 한 줄 붙인다(설계 ① 2). */
export const BIG = [
  { d: 0, name: '한양을 떠나는 밤', open: true }, { d: 1, name: '성문이 닫히다', open: true }, { d: 3, name: '성을 돌아보다', open: true }, { d: 5, name: '성벽의 밤', open: true },
  { d: 9, name: '격문', open: true }, { d: 15, name: '구원군', open: true }, { d: 19, name: '눈 속의 장터', open: true }, { d: 25, name: '두 목소리', open: true },
  { d: 29, name: '답장', open: true }, { d: 35, name: '말을 잡다', open: true }, { d: 38, name: '떠나는 사람들', open: true }, { d: 42, name: '섬이 무너졌다', open: true },
  { d: 45, name: '마지막 회의', open: true }, { d: 47, name: '성문을 나서다', open: true }];
export const ROLES = [
  { k: 'king', name: '임금', who: '인조 — 날마다 보고를 듣고, 성을 돌아보고, 고른다', can: '명령 · 회의 · 성 어디든 가기', cant: '성벽 위의 밤을 몸으로 알 수 없다', open: true, first: true },
  { k: 'soldier', name: '병사', who: '막동이, 열일곱 살 · 동쪽 성벽', can: '보초 · 화톳불 · 성벽 고치기', cant: '명령을 고를 수 없다 — 임금이 고른 대로 겪는다', open: false, why: '임금 판을 끝내면 열린다' },
  { k: 'folk', name: '백성', who: '분이, 열두 살 · 피란 온 집', can: '물 긷기 · 주먹밥 · 짚신 · 동생 돌보기', cant: '싸움터에도 회의에도 못 간다', open: false, why: '병사 판을 끝내면 열린다' }];
/* 지금 할 수 있는 날(차례대로) */
export const CHS = [
  { id: 'd00', day: 0, title: '한양을 떠나는 밤', when: '떠나는 밤 · 겨울 바람', place: '한양 남쪽 갈림길' },
  { id: 'd01', day: 1, title: '성문이 닫히다', when: '첫날 밤 · 눈보라', place: '남문 아래 산길' },
  { id: 'd03', day: 3, title: '성을 돌아보다', when: '사흘째 · 흐린 낮', place: '남한산성 안' },
  { id: 'd05', day: 5, title: '성벽의 밤', when: '닷새째 · 눈 오는 밤', place: '동쪽 성벽 · 네 쪽 화톳불' },
  { id: 'd09', day: 9, title: '격문', when: '아흐레째 · 그믐 밤', place: '행궁 · 서쪽 암문' },
  { id: 'd15', day: 15, title: '구원군', when: '보름째 · 맑은 새벽', place: '남쪽 성벽 · 장대' },
  { id: 'd19', day: 19, title: '눈 속의 장터', when: '열아흐레째 · 눈 그친 낮', place: '장터 · 곳간 앞' },
  { id: 'd25', day: 25, title: '두 목소리', when: '스무닷새째 · 깊은 밤', place: '행궁 안 방' },
  { id: 'd29', day: 29, title: '답장', when: '스무아흐레째 · 흐린 낮', place: '북문 · 행궁' },
  { id: 'd35', day: 35, title: '말을 잡다', when: '서른닷새째 · 시린 새벽', place: '마구간 · 북문 밖 비탈' },
  { id: 'd38', day: 38, title: '떠나는 사람들', when: '서른여드레째 · 달 없는 밤', place: '성벽 네 쪽' },
  { id: 'd42', day: 42, title: '섬이 무너졌다', when: '마흔이틀째 · 포성의 낮', place: '동쪽 성벽 · 행궁' },
  { id: 'd45', day: 45, title: '마지막 회의', when: '마흔닷새째 · 촛불 밤', place: '행궁 안 방' },
  { id: 'd47', day: 47, title: '성문을 나서다', when: '마흔이레째 · 눈 그친 아침', place: '서문 · 산길' }];
/* 날 이름(0일째는 「떠나는 밤」) */
export const dayName = (d) => (d ? `${d}일째` : '떠나는 밤');
/* 늘 보이는 값 일곱(설계 C-4) — 쌀은 「앞으로 며칠」, 군사들은 성벽 네 쪽, 포위는 다섯 칸, 두 목소리는 저울(-100 화친 … +100 싸우자) */
export const VALS = [
  { k: 'day', icon: '📅', name: '날' }, { k: 'rice', icon: '🍚', name: '쌀' }, { k: 'wood', icon: '🔥', name: '땔감' }, { k: 'mor', icon: '🛡', name: '군사들' },
  { k: 'siege', icon: '⛺', name: '포위' }, { k: 'voice', icon: '⚖', name: '두 목소리' }, { k: 'folk', icon: '👥', name: '백성' }];
export const SIEGE = ['먼지', '깃발', '진영', '사다리', '대포'];
/* 첫날 밤 시작 값(수레를 고르기 전) — 쌀은 수레를 끌고 들어오면 늘어난다 */
export const V0 = { day: 0, rice: 40, wood: 22, mor: { n: 62, e: 62, s: 62, w: 62 }, siege: 0, voice: 0, folk: 56 };
/* 날 골라서 할 때 처음 값(앞날을 보통으로 한 셈) */
export const PRESET = {
  d00: {},
  d01: {},
  d03: { day: 3, rice: 47, wood: 52, mor: { n: 60, e: 58, s: 64, w: 60 }, siege: 1, voice: 0, folk: 58 },
  d05: { day: 5, rice: 45, wood: 46, mor: { n: 58, e: 56, s: 62, w: 58 }, siege: 2, voice: 0, folk: 58 },
  d09: { day: 9, rice: 41, wood: 14, mor: { n: 66, e: 70, s: 64, w: 60 }, siege: 2, voice: 2, folk: 62 },
  d15: { day: 15, rice: 35, wood: 10, mor: { n: 64, e: 66, s: 62, w: 58 }, siege: 2, voice: 4, folk: 60 },
  d19: { day: 19, rice: 31, wood: 8, mor: { n: 56, e: 58, s: 54, w: 52 }, siege: 3, voice: 0, folk: 56 },
  d25: { day: 25, rice: 25, wood: 6, mor: { n: 52, e: 54, s: 50, w: 48 }, siege: 3, voice: -2, folk: 54 },
  d29: { day: 29, rice: 21, wood: 4, mor: { n: 50, e: 52, s: 48, w: 46 }, siege: 3, voice: -6, folk: 52 },
  d35: { day: 35, rice: 15, wood: 2, mor: { n: 48, e: 50, s: 46, w: 44 }, siege: 3, voice: -8, folk: 50 },
  d38: { day: 38, rice: 14, wood: 0, mor: { n: 46, e: 48, s: 44, w: 42 }, siege: 4, voice: -8, folk: 48 },
  d42: { day: 42, rice: 10, wood: 0, mor: { n: 44, e: 46, s: 42, w: 40 }, siege: 4, voice: -10, folk: 46 },
  d45: { day: 45, rice: 6, wood: 0, mor: { n: 40, e: 38, s: 40, w: 38 }, siege: 5, voice: -14, folk: 44 },
  d47: { day: 47, rice: 4, wood: 0, mor: { n: 40, e: 38, s: 40, w: 38 }, siege: 5, voice: -18, folk: 44 } };
const T5 = { carts: ['rice', 'wood'], cotton: 1, quilt: 'half', seen: { granary: 1, jangdae: 1 }, famHelped: 1, d5: 'robe', fireLeft: 3, fireOut: [] };
const T29 = { ...T5, d9: 'mak', gyeok: 'ok', d15: 'wait', d19: 'open', d25: 'letter', d29: 'delay', d29ans: 'promise' };
export const PRESET_T = { d00: {}, d01: {}, d03: { carts: ['rice', 'wood'], cotton: 1 }, d05: { carts: ['rice', 'wood'], cotton: 1, quilt: 'half', seen: { granary: 1, jangdae: 1 } },
  d09: { ...T5 }, d15: { ...T5, d9: 'mak', gyeok: 'ok' }, d19: { ...T5, d9: 'mak', gyeok: 'ok', d15: 'wait' }, d25: { ...T5, d9: 'mak', gyeok: 'ok', d15: 'wait', d19: 'open' }, d29: { ...T5, d9: 'mak', gyeok: 'ok', d15: 'wait', d19: 'open', d25: 'letter' },
  d35: { ...T29 }, d38: { ...T29, d35: 'horse' }, d42: { ...T29, d35: 'horse', d38: { caught: 1, let: 1, talk: 1 } }, d45: { ...T29, d35: 'horse', d38: { caught: 1, let: 1, talk: 1 }, d42: 'letter', bundle: 1 },
  d47: { ...T29, d35: 'horse', d38: { caught: 1, let: 1, talk: 1 }, d42: 'letter', bundle: 1, d45: 'go', keep45: ['people'] } };
export const SAVE_KEY = 'kworld_namhan_save_v1', KING_KEY = 'kworld_namhan_king_v1', GENTLE_KEY = 'kworld_namhan_gentle';
/* 배급(큰 날 사이 「며칠이 흘렀다」 한 장에서 고른다 — 설계 C-5) */
export const RATION = [
  { k: 'full', ic: '🍚', t: '넉넉히', s: '하루 세 끼를 다 준다', per: 1.25, mor: 3, folk: 3, gain: '군사들 · 백성 기운', loss: '쌀이 빨리 준다' },
  { k: 'mid', ic: '🥣', t: '보통', s: '아침 · 저녁 두 끼', per: 1, mor: 0, folk: 0, gain: '그대로', loss: '' },
  { k: 'low', ic: '🫗', t: '줄여서', s: '죽 한 그릇씩', per: 0.75, mor: -4, folk: -4, gain: '쌀이 오래 간다', loss: '군사들 · 백성 기운' }];
