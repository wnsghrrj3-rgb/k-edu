/* 독립군의 1920년 · 막 · 자리 · 값(2026-12-07, 설계 「큰판셋 v1」 ③ B-2 · B-3 · B-4)
   지금 열린 것: 2막 「봉오동」 세 장 + 자리 「척후」. 나머지는 첫 화면에 회색으로 보이고 까닭을 한 줄 붙인다(설계 ① 2). */
export const ACTS = [
  { n: 1, season: '봄', name: '강을 건넌 사람들', chs: 3, what: '간도 마을에 자리 잡고, 배우고, 무기를 나른다', open: false, why: '다음 차례에 만든다' },
  { n: 2, season: '여름', name: '봉오동', chs: 3, what: '적을 골짜기로 꾀어 들여 이긴다', open: true },
  { n: 3, season: '가을', name: '숲으로', chs: 2, what: '큰 군대가 온다. 마을을 떠나 숲으로', open: false, why: '다음 차례에 만든다' },
  { n: 4, season: '가을', name: '청산리 엿새', chs: 7, what: '백운평 · 완루구 · 천수평 · 어랑촌 · 고동하', open: false, why: '지금은 따로 해 볼 수 있다 — 2·3막과 잇는 것은 뒤 차례', link: '/kworld/cheongsan/' },
  { n: 5, season: '겨울', name: '그 뒤', chs: 2, what: '마을에 알리고 지킨다. 북쪽으로 떠난다', open: false, why: '다음 차례에 만든다' }];
export const ROLES = [
  { k: 'scout', name: '척후', who: '무관 학교를 나온 젊은 군인', can: '살피기 · 엎드리기 · 신호', cant: '마을 안 사정은 모른다', open: true, first: true },
  { k: 'villager', name: '마을 사람', who: '간도에서 자란 열다섯 살', can: '밥과 짚신 · 숨기기 · 길 안내 · 소문 듣기', cant: '싸움터에 못 들어간다', open: false, why: '뒤 차례에 만든다' },
  { k: 'runner', name: '연락원', who: '포수의 아이', can: '부대와 마을 사이를 뛴다 · 지름길 · 검문 넘기기', cant: '한곳에 머물지 못한다', open: false, why: '뒤 차례에 만든다' }];
/* 장: 지금 만든 것만(차례대로). id 는 막·장 */
export const CHS = [
  { id: 'b21', act: 2, n: 1, title: '꾀어내기', when: '1920년 여름 · 한낮', place: '두만강 가 나루' },
  { id: 'b22', act: 2, n: 2, title: '골짜기 준비', when: '그날 밤 · 새벽까지', place: '봉오동 상촌' },
  { id: 'b23', act: 2, n: 3, title: '봉오동 전투', when: '이튿날 · 한낮', place: '봉오동 상촌 골짜기' }];
/* 띠(늘 보이는 값): 2막에서는 포위망(청산리의 값)을 쓰지 않는다 */
export const BANDS = [
  { k: 'troop', icon: '👥', name: '부대', bad: 'down', col: '#7ad07a' }, { k: 'ammo', icon: '🎯', name: '탄약', bad: 'down', col: '#e8c050' }, { k: 'hunger', icon: '🍚', name: '배고픔', bad: 'up', col: '#e8904a' },
  { k: 'village', icon: '🏘', name: '마을', bad: 'down', col: '#8ec8f0', tip: '우리를 돕는 마을의 믿음 — 밥 · 소식 · 숨을 곳' }, { k: 'trace', icon: '👣', name: '흔적', bad: 'up', col: '#c89870', tip: '우리가 다녀간 표시 — 5막에서 값을 치른다' }];
/* 2막을 처음 할 때 값(1막을 보통으로 한 셈) */
export const BAND0 = { troop: 92, ammo: 56, hunger: 30, village: 55, trace: 12 };
/* 장 골라서 할 때 처음 값 */
export const PRESET = { b21: {}, b22: { troop: 88, ammo: 48, hunger: 44, village: 55, trace: 16 }, b23: { troop: 88, ammo: 48, hunger: 40, village: 64, trace: 14 } };
export const PRESET_T = { b21: {}, b22: { lure: 2, anger: 60 }, b23: { lure: 2, anger: 60, grade: 'B', bigAt: 'west', stopAt: 'north', villUp: 1, upN: 10, upAll: 12 } };
export const SAVE_KEY = 'kworld_1920_save_v1';
