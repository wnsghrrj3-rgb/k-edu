/* 독립군의 1920년 · 막 · 자리 · 값(2026-12-07, 설계 「큰판셋 v1」 ③ B-2 · B-3 · B-4)
   지금 열린 것: 1막 「강을 건넌 사람들」 세 장(12-08 B 차례 2) + 2막 「봉오동」 세 장 + 3막 「숲으로」 두 장(12-08 B 차례 3, 4막 청산리로 값을 넘김) + 5막 「그 뒤」 두 장과 한 해 끝 화면(12-08 B 차례 4) + 자리 셋(척후 · 12-08 B 차례 5 마을 사람 · 연락원 — 막마다 그 자리의 장 하나). 나머지는 첫 화면에 회색으로 보이고 까닭을 한 줄 붙인다(설계 ① 2). */
export const ACTS = [
  { n: 1, season: '봄', name: '강을 건넌 사람들', chs: 3, what: '간도 마을에 자리 잡고, 배우고, 무기를 나른다', open: true },
  { n: 2, season: '여름', name: '봉오동', chs: 3, what: '적을 골짜기로 꾀어 들여 이긴다', open: true },
  { n: 3, season: '가을', name: '숲으로', chs: 2, what: '큰 군대가 온다. 마을을 떠나 숲으로', open: true },
  { n: 4, season: '가을', name: '청산리 엿새', chs: 7, what: '백운평 · 완루구 · 천수평 · 어랑촌 · 고동하', open: false, why: '3막을 마치면 그 값으로 이어진다(청산리 판) — 따로도 해 볼 수 있다', link: '../cheongsan/?from=1920' },
  { n: 5, season: '겨울', name: '그 뒤', chs: 2, what: '마을에 알리고 지킨다. 북쪽으로 떠난다', open: true }];
export const ROLES = [
  { k: 'scout', name: '척후', who: '무관 학교를 나온 젊은 군인', can: '살피기 · 엎드리기 · 신호', cant: '마을 안 사정은 모른다', open: true, first: true },
  { k: 'villager', name: '마을 사람', who: '간도에서 자란 열다섯 살', can: '밥과 짚신 · 숨기기 · 길 안내 · 소문 듣기', cant: '싸움터에 못 들어간다', open: true },
  { k: 'runner', name: '연락원', who: '포수의 아이', can: '부대와 마을 사이를 뛴다 · 지름길 · 검문 넘기기', cant: '한곳에 머물지 못한다', open: true }];
/* 장: 지금 만든 것만(차례대로). id 는 막·장 */
export const CHS = [
  { id: 'b11', act: 1, n: 1, title: '강을 건너는 밤', when: '1920년 봄 · 얼음이 풀리는 밤', place: '두만강 · 조선 쪽 강가' },
  { id: 'b12', act: 1, n: 2, title: '간도 마을', when: '며칠 뒤 · 봄날 한낮', place: '봉오동 상촌' },
  { id: 'b13', act: 1, n: 3, title: '훈련과 짐', when: '한 달 뒤 · 낮부터 밤까지', place: '상촌 학교 마당 · 북쪽 고개' },
  { id: 'b21', act: 2, n: 1, title: '꾀어내기', when: '1920년 여름 · 한낮', place: '두만강 가 나루' },
  { id: 'b22', act: 2, n: 2, title: '골짜기 준비', when: '그날 밤 · 새벽까지', place: '봉오동 상촌' },
  { id: 'b23', act: 2, n: 3, title: '봉오동 전투', when: '이튿날 · 한낮', place: '봉오동 상촌 골짜기' },
  { id: 'b31', act: 3, n: 1, title: '떠나는 마을', when: '1920년 가을 · 서리 내린 아침', place: '봉오동 상촌' },
  { id: 'b32', act: 3, n: 2, title: '긴 행군', when: '며칠 뒤 · 늦가을', place: '북쪽 숲길 · 숲속 회의' },
  { id: 'b51', act: 5, n: 1, title: '마을로 달려가다', when: '1920년 겨울 · 첫눈 내린 새벽', place: '봉오동 골짜기 마을들' },
  { id: 'b52', act: 5, n: 2, title: '북쪽으로', when: '며칠 뒤 · 눈보라', place: '북쪽 고개 · 눈 덮인 숲' },
  /* 자리 둘(12-08 B 차례 5): 막마다 그 자리의 장 하나 — 4막도 이 판 안에서(청산리 판은 척후만) */
  { id: 'v1', act: 1, n: 1, role: 'villager', title: '쌀 한 됫박', when: '1920년 봄 · 한낮', place: '봉오동 상촌' },
  { id: 'v2', act: 2, n: 1, role: 'villager', title: '산으로', when: '1920년 여름 · 봉오동 전투 전날 밤', place: '봉오동 상촌 · 피난 골' },
  { id: 'v3', act: 3, n: 1, role: 'villager', title: '남는 쪽', when: '1920년 가을 · 서리 내린 아침', place: '봉오동 상촌' },
  { id: 'v4', act: 4, n: 1, role: 'villager', title: '주먹밥', when: '1920년 가을 · 어랑촌의 한낮', place: '어랑촌 · 능선 아래' },
  { id: 'v5', act: 5, n: 1, role: 'villager', title: '남는 사람', when: '1920년 겨울 · 첫눈 내린 새벽', place: '봉오동 상촌 · 산 위' },
  { id: 'r1', act: 1, n: 1, role: 'runner', title: '지름길', when: '1920년 봄 · 밤', place: '상촌 · 북쪽 고개' },
  { id: 'r2', act: 2, n: 1, role: 'runner', title: '봉우리 사이', when: '1920년 여름 · 봉오동 전투 날', place: '봉오동 세 봉우리' },
  { id: 'r3', act: 3, n: 1, role: 'runner', title: '다른 부대를 찾아', when: '1920년 가을 · 긴 행군', place: '북쪽 숲길' },
  { id: 'r4', act: 4, n: 1, role: 'runner', title: '홍범도 부대로', when: '1920년 가을 · 어랑촌의 한낮', place: '어랑촌 · 능선과 능선 사이' },
  { id: 'r5', act: 5, n: 1, role: 'runner', title: '마지막 소식', when: '1920년 겨울 · 첫눈 내린 새벽', place: '골짜기 마을들 · 북쪽 고개' }];
/* 띠(늘 보이는 값): 2막에서는 포위망(청산리의 값)을 쓰지 않는다 */
export const BANDS = [
  { k: 'troop', icon: '👥', name: '부대', bad: 'down', col: '#7ad07a' }, { k: 'ammo', icon: '🎯', name: '탄약', bad: 'down', col: '#e8c050' }, { k: 'hunger', icon: '🍚', name: '배고픔', bad: 'up', col: '#e8904a' },
  { k: 'village', icon: '🏘', name: '마을', bad: 'down', col: '#8ec8f0', tip: '우리를 돕는 마을의 믿음 — 밥 · 소식 · 숨을 곳' }, { k: 'trace', icon: '👣', name: '흔적', bad: 'up', col: '#c89870', tip: '우리가 다녀간 표시 — 5막에서 값을 치른다' }];
/* 1막을 처음 할 때 값: 부대는 아직 다 모이지 않았고(사람이 모이면 오른다) 탄약은 거의 없다(3장에서 짐을 나르면 오른다) */
export const BAND1 = { troop: 72, ammo: 18, hunger: 42, village: 40, trace: 0 };
/* 2막을 처음 할 때 값(1막을 보통으로 한 셈) */
export const BAND0 = { troop: 92, ammo: 56, hunger: 30, village: 55, trace: 12 };
/* 3막을 처음 할 때 값(2막을 보통으로 한 셈 — 여름이 가고 가을, 배는 다시 채움) */
export const BAND3 = { troop: 90, ammo: 50, hunger: 32, village: 58, trace: 22 };
/* 5막을 처음 할 때 값(4막 청산리를 보통으로 넘긴 셈 — 지치고 배고프다, 흔적이 쌓였다) */
export const BAND5 = { troop: 62, ammo: 30, hunger: 58, village: 56, trace: 38 };
/* 장 골라서 할 때 처음 값 */
export const PRESET = { b11: BAND1, b12: { troop: 76, ammo: 18, hunger: 50, village: 40, trace: 4 }, b13: { troop: 78, ammo: 20, hunger: 44, village: 50, trace: 8 }, b21: {}, b22: { troop: 88, ammo: 48, hunger: 44, village: 55, trace: 16 }, b23: { troop: 88, ammo: 48, hunger: 40, village: 64, trace: 14 }, b31: BAND3, b32: { troop: 88, ammo: 50, hunger: 38, village: 52, trace: 16 }, b51: BAND5, b52: { troop: 60, ammo: 28, hunger: 62, village: 62, trace: 34 } };
export const PRESET_T = { b11: {}, b12: { cross: 'B', seok: 1 }, b13: { cross: 'B', seok: 1, rice: 6, peddler: 'no', tail: 'seen' }, b21: {}, b22: { lure: 2, anger: 60 }, b23: { lure: 2, anger: 60, grade: 'B', bigAt: 'west', stopAt: 'north', villUp: 1, upN: 10, upAll: 12 }, b31: { win: 0.8, upN: 11, upAll: 12 }, b32: { win: 0.8, carry: ['rice', 'coat'], erased: 3, eraseAll: 4, hid: 'school' }, b51: { seok: 1, bong: 1, win: 0.8, council: 'fight', a4: { star: 2, lose: 0, tags: {} } }, b52: { seok: 1, bong: 1, win: 0.8, a4: { star: 2, lose: 0, tags: {} }, saved: 2, savedNames: ['상촌', '중촌'], order: ['sang', 'jung', 'ha'] } };
export const SAVE_KEY = 'kworld_1920_save_v2', SAVE_V1 = 'kworld_1920_save_v1', V1_ORDER = ['b21', 'b22', 'b23'];
