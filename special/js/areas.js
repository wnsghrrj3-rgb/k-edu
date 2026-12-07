// 처음 화면의 영역 타일 여덟. 단계마다 만든 것만 ready: true.
//   kinds: 그 영역에 들어가는 묶음 종류(누르면 묶음 목록)
//   items: 영역 안의 하위 타일(누르면 그 화면)
//   href : 누르면 바로 그 화면
//   hideUntilReady: 만들기 전에는 타일 자체를 숨김(몸)
window.AREAS = [
  { id: 'day', title: '하루', sub: '일과표 · 단계 안내 · 상황 이야기', icon: 'calendar',
    kinds: ['schedule', 'steps', 'story'], ready: true },
  { id: 'mind', title: '마음', sub: '기분 고르기 · 나만의 진정 방법', icon: 'mood-good',
    items: [
      { title: '기분 고르기', sub: '지금 기분과 하고 싶은 것', icon: 'mood-good', href: 'feelings.html', ready: true },
      { title: '나만의 진정 방법', sub: '아이가 고른 방법 카드', icon: 'calm-breathe', href: 'calm.html', ready: true }
    ] },
  { id: 'choose', title: '고르기', sub: '선택판', icon: 'blocks', kinds: ['choice'], ready: true,
    note: '선택 하나를 돕는 도구입니다. 의사소통 전체에는 나의AAC 같은 전용 앱을 함께 쓰세요.' },
  { id: 'rest', title: '쉬기', sub: '감각 휴식', icon: 'calm-screen', href: 'rest.html', ready: true },
  { id: 'together', title: '함께', sub: '사회 상황 연습', icon: 'friends', kinds: ['social'], ready: true,
    note: '갈래가 있는 짧은 이야기입니다. 어느 선택도 해도 괜찮은 일입니다. 기본 이야기 문장은 특수교사 검토 전 초안입니다.' },
  { id: 'think', title: '생각', sub: '같은 그림 찾기 · 나누기', icon: 'shape-blue-circle',
    items: [
      { title: '같은 그림 찾기', sub: '견본과 같은 카드 누르기', icon: 'shape-yellow-square', href: 'match.html', ready: true },
      { title: '나누기', sub: '색과 모양으로 바구니에', icon: 'basket', href: 'sort.html', ready: true }
    ] },
  { id: 'body', title: '몸', sub: '몸 움직임', icon: 'raisehand', href: 'move.html', ready: false, hideUntilReady: true },
  { id: 'setup', title: '만들기와 설정', sub: '새로 만들기 · 프로필 · 가져오기', icon: 'changed', ready: true,
    items: [
      { title: '새로 만들기', sub: '사진이나 기본 그림으로 묶음 만들기', icon: 'book', href: 'make.html', ready: true },
      { title: '프로필', sub: '아이별 별명과 설정', icon: 'raisehand', href: 'profiles.html', ready: true },
      { title: '가져오기', sub: '내보낸 묶음 파일 넣기', icon: 'changed', action: 'import', ready: true }
    ] }
];

// 영역이 준비됐는지: 하위 타일이 있으면 그중 하나라도 준비됐을 때
window.areaReady = function (a) {
  if (a.items) return a.items.some(function (i) { return i.ready; });
  return !!a.ready;
};
// 그림이 아직 없으면 대신 쓸 그림
window.areaIcon = function (name) {
  return (window.symbolInfo && window.symbolInfo(name)) ? symbolURL(name) : symbolURL('calendar');
};
