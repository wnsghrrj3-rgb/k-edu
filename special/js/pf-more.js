// 프로필 화면의 영역별 설정: 고르기 · 쉬기 · 생각 · 몸 (단계마다 여기에 붙는다)
(function () {
  var el = UI.el;
  var row = PFMIND.radioRow;
  var box = document.getElementById('areaSections');

  function section(id, title) {
    var s = el('section', 'mk-section pf-card');
    s.id = id;
    box.appendChild(s);
    return s;
  }

  // ---- 고르기: 선택판 ----
  var choose = section('pfChoose');
  PF.sections.push({ draw: function (s) {
    choose.innerHTML = '';
    choose.appendChild(el('h2', '', '고르기 · 선택판'));
    choose.appendChild(row('한 화면의 선택 카드 수', 'choiceCount', [[2, '2장'], [3, '3장'], [4, '4장']], s.choiceCount,
      '카드가 더 있으면 아이 화면에 \'다른 것 보기\'가 나옵니다. \'다 싫어요\' 카드는 이 수에 세지 않습니다.'));
    choose.appendChild(el('p', 'hint', '선택 하나를 돕는 도구입니다. 의사소통 전체에는 나의AAC 같은 전용 앱을 함께 쓰세요.'));
  } });

  window.PFMORE = { section: section };
})();

// ---- 쉬기: 감각 휴식 (3차 4단계) ----
(function () {
  var el = UI.el;
  var rest = PFMORE.section('pfRest');
  PF.sections.push({ draw: function (s) {
    rest.innerHTML = '';
    rest.appendChild(el('h2', '', '쉬기 · 감각 휴식'));
    rest.appendChild(PFMIND.radioRow('쉬는 화면 움직임', 'restMotion', [[true, '켬'], [false, '끔']], s.restMotion,
      '끄면 정지 그림과 아주 느린 색 변화만 보입니다. 기기의 \'동작 줄이기\'가 켜져 있으면 이 설정과 상관없이 정지 그림입니다.'));
    rest.appendChild(el('p', 'set-note', '장면 · 빠르기 · 밝기는 쉬는 화면의 \'바꾸기\'에서 고르면 이 프로필에 기억됩니다. 소리는 늘 꺼진 채로 시작합니다.'));
  } });
})();

// ---- 생각: 같은 그림 찾기 (3차 6단계) ----
(function () {
  var el = UI.el;
  var think = PFMORE.section('pfThink');
  PF.sections.push({ draw: function (s) {
    think.innerHTML = '';
    think.appendChild(el('h2', '', '생각 · 같은 그림 찾기'));
    think.appendChild(PFMIND.radioRow('한 화면의 선택 카드 수', 'matchCount', [[2, '2장'], [3, '3장'], [4, '4장']], s.matchCount,
      '한 번에 다섯 문제. 다른 카드를 누르면 아무 일도 없고, 두 번 누르면 같은 카드 테두리가 조금 굵어집니다. 맞힌 수와 틀린 수는 세지 않습니다.'));
  } });
})();
