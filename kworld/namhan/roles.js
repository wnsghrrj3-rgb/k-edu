/* 남한산성 — 병사 판 · 백성 판의 날과 값(2026-12-08, 설계 「큰판셋 v1」 ④ C-6 · C-7 · C-10 차례 4 · 5)
   병사 판(막동이)과 백성 판(분이)은 임금이 고른 것(명령)을 따라 겪는다. 임금의 꼬리표는 S.tags.K 에 둔다(내 임금 판 · 또는 「역사대로」).
   임금이 고른 것만 따른다 — 그 밖의 일은 막동이 · 분이가 겪는 대로(임금 판에서 막동이가 돌아오지 못했어도 병사 판의 막동이는 내가 움직인다). */

/* 병사 판의 날(동쪽 성벽과 군막) */
export const SCHS = [
  { id: 's03', day: 3, title: '솜옷', when: '사흘째 · 흐린 낮', place: '동쪽 성벽 · 군막' },
  { id: 's05', day: 5, title: '내 쪽 화톳불', when: '닷새째 · 눈 오는 밤', place: '동쪽 성벽' },
  { id: 's09', day: 9, title: '격문의 밤', when: '아흐레째 · 그믐 밤', place: '서쪽 암문 · 성 밖 골짜기' },
  { id: 's35', day: 35, title: '북문 밖', when: '서른닷새째 · 시린 새벽', place: '북문 · 비탈' },
  { id: 's38', day: 38, title: '나는 넘을까', when: '서른여드레째 · 달 없는 밤', place: '동쪽 성벽' },
  { id: 's47', day: 47, title: '성문 앞', when: '마흔이레째 · 눈 그친 아침', place: '서문 앞 길' }];
/* 백성 판의 날(민가 골목 · 우물 · 장터 · 곳간 앞) */
export const FCHS = [
  { id: 'f03', day: 3, title: '임금님을 보다', when: '사흘째 · 흐린 낮', place: '우물 · 민가 골목' },
  { id: 'f05', day: 5, title: '우리 집', when: '닷새째 · 눈 오는 밤', place: '민가 골목' },
  { id: 'f19', day: 19, title: '곳간 앞 줄', when: '열아흐레째 · 눈 그친 낮', place: '곳간 앞 · 장터' },
  { id: 'f35', day: 35, title: '반 그릇', when: '서른닷새째 · 시린 아침', place: '곳간 앞 · 골목' },
  { id: 'f42', day: 42, title: '골목의 포탄', when: '마흔이틀째 · 포성의 낮', place: '민가 골목 · 행궁 뒤' },
  { id: 'f47', day: 47, title: '문이 열리는 아침', when: '마흔이레째 · 눈 그친 아침', place: '서문 앞 길' }];

/* 동무 셋(병사 판) · 식구(백성 판) — 꾸민 사람 */
export const FRIENDS = [
  { k: 'kang', name: '강 포수', who: '늙은 포수 · 말보다 손이 먼저', cast: 'gen' },
  { k: 'dol', name: '돌쇠', who: '겁 많은 또래 · 집 생각뿐', cast: 'sol' },
  { k: 'seok', name: '석이 형', who: '말수 적은 형 · 늘 맨 끝에 먹는다', cast: 'sol' }];
export const FAMILY = [
  { k: 'mom', name: '어머니', cast: 'bmom' }, { k: 'bro', name: '동생 순돌이', cast: 'bbro' }, { k: 'halmi', name: '옆집 할머니', cast: 'halmi' }];

/* 판마다 위 띠에 보이는 값 — 병사: 추위 · 졸음 · 배 · 동무 셋 / 백성: 추위 · 배 · 식구 · 손(일한 것) */
export const SV0 = { cold: 30, sleep: 10, belly: 60, bond: { kang: 50, dol: 50, seok: 50 } };
export const FV0 = { cold: 30, belly: 60, fam: { mom: 70, bro: 70, halmi: 60 }, hands: 0 };

/* 「역사대로」 — 임금 판을 하지 않았거나 고르지 않았을 때 쓰는 임금의 꼬리표(놀이에서 역사와 비슷하게 짠 길 · 꾸민 것) */
export const KING_HIST = { carts: ['rice', 'wood'], cotton: 1, quilt: 'sol', famHelped: 1, d5: 'house', fireLeft: 3, fireOut: ['e'], d9: 'two', gyeok: 'ok', makOut: 1, d15: 'out', d19: 'guard', d25: 'letter', d29: 'refuse', d29ans: 'honest', d35: 'raid', mak: 'hurt', raidBack: 0.6, d38: { caught: 1, let: 2, talk: 1 }, makFriend: 'stay', d42: 'letter', bundle: 1, wallDown: ['e'], d45: 'go', keep45: ['people', 'prince'], rations: ['mid', 'mid', 'low', 'mid', 'low', 'low', 'low', 'mid', 'low', 'low', 'low', 'low'], hist: 1 };
/* 날마다 성 안 값(병사 · 백성 판 배경 — 곁의 사람 말 · 곳간 · 깃발이 이 값을 본다) */
export const WORLD = {
  3: { rice: 47, wood: 52, mor: { n: 60, e: 58, s: 64, w: 60 }, siege: 1, voice: 0, folk: 58 }, 5: { rice: 45, wood: 46, mor: { n: 58, e: 56, s: 62, w: 58 }, siege: 2, voice: 0, folk: 58 },
  9: { rice: 41, wood: 14, mor: { n: 66, e: 70, s: 64, w: 60 }, siege: 2, voice: 2, folk: 62 }, 19: { rice: 31, wood: 8, mor: { n: 56, e: 58, s: 54, w: 52 }, siege: 3, voice: 0, folk: 56 },
  35: { rice: 15, wood: 2, mor: { n: 48, e: 50, s: 46, w: 44 }, siege: 3, voice: -8, folk: 50 }, 38: { rice: 14, wood: 0, mor: { n: 46, e: 48, s: 44, w: 42 }, siege: 4, voice: -8, folk: 48 },
  42: { rice: 10, wood: 0, mor: { n: 44, e: 46, s: 42, w: 40 }, siege: 4, voice: -10, folk: 46 }, 47: { rice: 4, wood: 0, mor: { n: 40, e: 38, s: 40, w: 38 }, siege: 5, voice: -18, folk: 44 } };
export const SOLDIER_KEY = 'kworld_namhan_soldier_v1', FOLK_KEY = 'kworld_namhan_folk_v1';
