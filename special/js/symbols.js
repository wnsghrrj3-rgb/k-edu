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
  { name: 'done',       text: '끝',                pick: false }
];

window.symbolURL = function (name) {
  return 'img/symbols/' + name + '.svg';
};

window.symbolInfo = function (name) {
  return window.SYMBOLS.find(function (s) { return s.name === name; }) || null;
};
