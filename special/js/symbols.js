// 기본 그림 목록. 이름 = img/symbols/<이름>.svg
// pick: 만들기 화면의 그림 목록에 나오는지 (끝·바뀌었어요 그림은 아이 화면 전용)
window.SYMBOLS = [
  { name: 'tap',        text: '물을 틀어요',        pick: true },
  { name: 'wet',        text: '손에 물을 묻혀요',    pick: true },
  { name: 'soap',       text: '비누를 묻혀요',      pick: true },
  { name: 'rub',        text: '손을 문질러요',      pick: true },
  { name: 'rinse',      text: '물로 헹궈요',        pick: true },
  { name: 'towel',      text: '수건으로 닦아요',    pick: true },
  { name: 'shoes',      text: '실내화로 갈아 신어요', pick: true },
  { name: 'bag',        text: '가방을 정리해요',    pick: true },
  { name: 'sit',        text: '자리에 앉아요',      pick: true },
  { name: 'book',       text: '아침 활동을 해요',    pick: true },
  { name: 'rest',       text: '쉬는 시간이에요',    pick: true },
  { name: 'toothbrush', text: '이를 닦아요',        pick: true },
  { name: 'line',       text: '줄을 서요',          pick: true },
  // 상황 이야기용 (2차)
  { name: 'hospital',   text: '오늘은 병원에 가요',   pick: true, added: 2 },
  { name: 'wait',       text: '내 차례를 기다려요',   pick: true, added: 2 },
  { name: 'doctor',     text: '의사 선생님이 나를 살펴봐요', pick: true, added: 2 },
  { name: 'raisehand',  text: '손을 들 수 있어요',    pick: true, added: 2 },
  { name: 'home',       text: '집에 가요',          pick: true, added: 2 },
  { name: 'calendar',   text: '오늘 할 일이 있어요',  pick: true, added: 2 },
  { name: 'changed',    text: '바뀌었어요',         pick: false },
  { name: 'done',       text: '끝',                pick: false },
  // ---- 3차: 기분(얼굴은 기분 그림만) ----
  { name: 'mood-good',    text: '좋아요',       pick: true, added: 3 },
  { name: 'mood-okay',    text: '괜찮아요',     pick: true, added: 3 },
  { name: 'mood-upset',   text: '속상해요',     pick: true, added: 3 },
  { name: 'mood-angry',   text: '화나요',       pick: true, added: 3 },
  { name: 'mood-scared',  text: '무서워요',     pick: true, added: 3 },
  { name: 'mood-tired',   text: '피곤해요',     pick: true, added: 3 },
  { name: 'mood-unknown', text: '모르겠어요',   pick: true, added: 3 },
  { name: 'want-rest',    text: '쉬고 싶어요',  pick: true, added: 3 },
  { name: 'want-help',    text: '도와주세요',   pick: true, added: 3 },
  { name: 'want-alone',   text: '혼자 있고 싶어요', pick: true, added: 3 },
  { name: 'want-talk',    text: '이야기하고 싶어요', pick: true, added: 3 },
  { name: 'body-noisy',   text: '시끄러워요',   pick: true, added: 3 },
  { name: 'body-bright',  text: '눈이 부셔요',  pick: true, added: 3 },
  { name: 'body-hurt',    text: '아파요',       pick: true, added: 3 },
  { name: 'body-hungry',  text: '배고파요',     pick: true, added: 3 },
  { name: 'body-toilet',  text: '화장실 가고 싶어요', pick: true, added: 3 },
  { name: 'body-hot',     text: '더워요',       pick: true, added: 3 },
  // ---- 3차: 진정 방법 ----
  { name: 'calm-water',      text: '물 마시기',          pick: true, added: 3 },
  { name: 'calm-quiet',      text: '조용한 곳에 가기',    pick: true, added: 3 },
  { name: 'calm-breathe',    text: '천천히 숨 쉬기',      pick: true, added: 3 },
  { name: 'calm-headphones', text: '헤드폰 쓰기',        pick: true, added: 3 },
  { name: 'calm-object',     text: '좋아하는 물건 만지기', pick: true, added: 3 },
  { name: 'calm-walk',       text: '걷기',              pick: true, added: 3 },
  { name: 'calm-screen',     text: '쉬는 화면 보기',      pick: true, added: 3 },
  // ---- 3차: 선택판 ----
  { name: 'pick-book',  text: '책 보기',     pick: true, added: 3 },
  { name: 'pick-draw',  text: '그림 그리기', pick: true, added: 3 },
  { name: 'blocks',     text: '블록 놀이',   pick: true, added: 3 },
  { name: 'pick-rest',  text: '쉬기',       pick: true, added: 3 },
  { name: 'pick-none',  text: '다 싫어요',   pick: false, added: 3 },
  // ---- 3차: 사회 상황 연습 ----
  { name: 'friends',     text: '친구들',       pick: true, added: 3 },
  { name: 'talk-friend', text: '친구에게 말해요', pick: true, added: 3 },
  { name: 'watch',       text: '지켜봐요',     pick: true, added: 3 },
  { name: 'teacher',     text: '선생님',       pick: true, added: 3 },
  { name: 'wait-turn',   text: '차례를 기다려요', pick: true, added: 3 },
  { name: 'toy-car',     text: '장난감 자동차', pick: true, added: 3 },
  // ---- 3차: 생각 ----
  { name: 'shape-blue-circle',   text: '파란 동그라미', pick: true, added: 3 },
  { name: 'shape-yellow-circle', text: '노란 동그라미', pick: true, added: 3 },
  { name: 'shape-blue-square',   text: '파란 네모',    pick: true, added: 3 },
  { name: 'shape-yellow-square', text: '노란 네모',    pick: true, added: 3 },
  { name: 'basket',              text: '바구니',      pick: true, added: 3 }
];

window.symbolURL = function (name) {
  return 'img/symbols/' + name + '.svg';
};

window.symbolInfo = function (name) {
  return window.SYMBOLS.find(function (s) { return s.name === name; }) || null;
};
