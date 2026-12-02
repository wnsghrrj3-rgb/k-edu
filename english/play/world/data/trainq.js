/* 이 파일은 핸드오프 자료 kedu/english/world/trainq_v2.js 를 그대로 옮긴 것이다(맨 끝 내보내기 줄만 ES 모듈 꼴). 손으로 고치지 않는다 —
 * 자료를 고치고 tools/sync_trainq_data.py 로 다시 옮긴다. 기차 배달부(역의 틀 engine/lesson.js · zones/trainq/)는 낱말 · 부탁 문장 · 걸음 · 도움 · 도장의 몫을 여기서만 읽는다. */
/* 영어 원더랜드 · 기차 배달부 v2 「노선」 자료 (2026-12-02)
 * 준호 12-02(시험판 zones/trainq/ 를 보고) 「이것도 뭐가 없는데 아주 촘촘하게 설계해 줘. 학습이 될 수 있도록」
 * 설계 = kedu/영어_플레이_원더랜드_기차배달부_설계_v2.md · 검사 = node scripts/check_en_world_trainq.js (위반 0) */

// 문장에 딸려 들리는 말(따로 가르치지 않는다)
const glue = ['a', 'the', 'please', 'to', 'and', 'it', 'is', 'i', 'am', 'at', 'my', 'you'];

// ───────── 한 역(차시)의 여섯 걸음 — 모든 역이 같은 차례 ─────────
const phases = [
  { id: 'meet',     name: '만나기',     n: 'all', pic: 'always', what: '새 낱말의 물건 · 손님이 승강장에 놓여 있다. 고고가 하나씩 짚어 말하고, 아이가 하나씩 눌러 본다(누르면 그 낱말 + 그 물건만의 반응). 넷을 다 눌러야 기차가 들어온다. 틀릴 일이 없다', counts: false },
  { id: 'guided',   name: '보고 듣기',   n: 3, pic: 'always', what: '부탁 셋. 말풍선에 그림이 계속 보인다 — 소리와 그림을 잇는다', counts: false },
  { id: 'listen',   name: '듣기',       n: 4, pic: 'none',   what: '부탁 넷. 그림 없이 귀로만. 새 낱말 넷이 한 번씩 나온다', counts: true },
  { id: 'contrast', name: '가려듣기',   n: 3, pic: 'none',   what: '부탁 셋. 헷갈리는 짝(contrast)이 나란히 놓인다 — 하나만 다른 둘 가운데 듣고 고른다', counts: true },
  { id: 'mix',      name: '섞기',       n: 3, pic: 'none',   what: '부탁 셋. 앞 역에서 배운 낱말(review)이 새 낱말과 섞여 나온다', counts: true },
  { id: 'echo',     name: '따라 말하기', n: 2, pic: 'always', what: '손님이 내리며 손을 흔든다. 마이크가 켜져 있으면 낱말을 따라 말해 본다(소리가 나기만 하면 손님이 기뻐한다 — 발음을 재지 않는다). 마이크가 없으면 이 걸음은 없다', counts: false, optional: true },
];
// 못 알아들었을 때 — 한 부탁 안에서 도움이 차례로 짙어진다. 벌 · 잃는 것은 없다
const hints = [
  { after: 'wrong1', give: '천천히 다시 말한다(빠르기 0.75)', mark: 'assisted' },
  { after: 'wrong2', give: '말풍선에 그림이 나온다', mark: 'assisted' },
  { after: 'wrong3', give: '고고가 맞는 것을 가리키고 빛 고리가 뜬다', mark: 'shown' },
  { after: 'replay', give: '아이가 다시 듣기를 누르면 같은 빠르기로 한 번 더 — 한 번까지는 「혼자」로 친다', mark: 'independent' },
];
const rules = {
  requeue: '못 알아들은 낱말은 그 역 안에서 다른 부탁 둘 뒤에 다시 나온다(다른 손님이 같은 낱말로)',
  stamp: { gold: 0.8, note: '듣기 · 가려듣기 · 섞기의 부탁 열 가운데 혼자 알아들은 몫이 0.8 이상이면 금 도장, 아니면 은 도장. 은 도장 역은 다음에 올 때 손님과 자리를 바꿔 다시 권한다(막지는 않는다)' },
  open: '역은 차례로 열린다 — 앞 역에 도장(금이든 은이든)이 찍히면 다음 역. 노선은 앞 노선의 급행을 마치면 열린다. 첫 노선의 첫 역만 처음부터',
  express: '노선의 끝 역은 급행: 새 낱말 없이 그 노선의 낱말 열여섯을 그림 없이 부탁 여덟로 돈다. 다 데려다주면 그 노선만의 끝 장면',
  // 코드(engine/lesson.js)가 읽는 수 — 위 글의 수를 숫자로 적은 것(12-02 묶음 Q2-0 에서 더함)
  T: { requeueAfter: 2, requeueMax: 2, requeueLesson: 4, replayFree: 1, slowRate: 0.75, expressN: 8, guidedPicSec: 0, echoWaitSec: 4 },   // 다른 부탁 몇 뒤에 다시 · 한 낱말이 다시 나오는 최대 횟수 · 한 역에서 다시 나오는 부탁의 최대 수 · 「혼자」로 치는 다시 듣기 횟수 · 천천히의 빠르기 · 급행의 부탁 수 · (0 = 그림이 계속) · 따라 말하기를 기다리는 초
  shuffle: '물건 · 내릴 곳 · 손님의 자리는 부탁마다 섞인다(자리를 외워서 고를 수 없게)',
  text: '낱말 글자는 만나기 · 장부 · 낱말 수첩에서 그림 아래에 보인다(눈에 익히기). 글자만 보고 고르는 일은 없다',
  spaced: [1, 3, 7, 14, 30],
  spacedHow: '혼자 알아들은 낱말은 1 · 3 · 7 · 14 · 30일 뒤에 「다시 만나기 열차」에 실린다(노선도 한쪽의 작은 열차 — 부탁 다섯, 그림 없이). 그날 못 알아들으면 같은 칸에 머문다',
  record: '부탁 하나 = 기록 하나: 낱말(들) · 걸음 · 혼자/도움받아/보여 줌 · 틀린 횟수 · 무엇과 헷갈렸나. 동의한 기기에만. 동의 전에는 그 화면 동안만',
};

// ───────── 놀이 다섯 가지(노선마다 손이 하는 일이 다르다) ─────────
const mechs = {
  drop:   { name: '내려 주기', hand: '기차를 몰아 맞는 곳 앞에 세운다', tension: '맞는 곳이 다가온다 — 지나치면 한 바퀴 돌아 다시', wrong: '손님이 고개를 젓고 다시 말한다' },
  pick:   { name: '태우기',   hand: '승강장에 줄 선 손님 가운데 전화가 부탁한 손님을 눌러 태운다', tension: '엉뚱한 손님을 태우면 그 손님이 「나 아닌데?」 하고 머쓱하게 내린다', wrong: '역 전화가 다시 울린다' },
  load:   { name: '짐 싣기',   hand: '역의 상자에서 부탁받은 것을 부탁받은 수만큼 눌러 화물칸에 싣고 출발 종을 친다', tension: '모자라거나 넘치면 도착역 손님이 세어 보고 고개를 갸웃한다(다시 싣는다)', wrong: '화물칸이 덜컹 하고 짐을 도로 내놓는다' },
  switch: { name: '길 고르기', hand: '갈림길이 다가올 때 들은 쪽을 눌러 선로를 바꾼다(B3 · B4 는 짐 · 손님의 자리를 고른다)', tension: '갈림길 앞에서 정해야 한다 — 틀린 길은 빙 돌아 다시 그 갈림길로', wrong: '고고가 지도를 거꾸로 들고 머리를 긁는다' },
  serve:  { name: '챙겨 주기', hand: '손님이 말한 것을 수레 · 식당칸에서 골라 건넨다(O1 은 날씨에 맞는 기차 채비)', tension: '엉뚱한 것을 주면 우스운 일(비 오는데 해 가리개 → 손님이 쫄딱 젖고 몸을 턴다)', wrong: '손님이 받은 것을 들고 갸웃한다' },
  combo:  { name: '두 가지 부탁', hand: '앞의 놀이 둘을 이어서 한다(싣고 → 데려다주기)', tension: '앞의 것을 기억해야 한다', wrong: '틀린 쪽만 다시 묻는다' },
};

// ───────── 노선과 역 ─────────
// new: 새 낱말 넷 · frame: 그 역의 말 틀 · lines: 실제로 들리는 부탁(이 낱말들로만 만든다) · contrast: 가려듣기의 짝 · review: 섞기에 나오는 앞 역 낱말
const lines = [
  { id: 'R', name: '마을 노선', color: '#E8574E', mech: 'drop', end: '마을의 집마다 불이 켜지고 손님들이 창에서 손을 흔든다. 기차에 「마을」 깃발', lessons: [
    { id: 'R1', title: '출발! 멈춰!', new: ['go', 'stop', 'house', 'farm'], frame: 'House, please!',
      meet: '레버를 당기면 "Go!" 기차가 한 칸 가고, 다시 당기면 "Stop!" 끼익. 집을 누르면 문이 열리고 "House", 농장을 누르면 소가 울고 "Farm"',
      lines: ['Go!', 'Stop!', 'House, please!', 'Farm, please!', 'Stop at the house!', 'Go to the farm!'], contrast: [['house', 'farm'], ['go', 'stop']], review: [], twist: '신호등: 고고가 "Stop!" 하면 서고 "Go!" 하면 간다 — 레버만으로도 듣기가 된다' },
    { id: 'R2', title: '무슨 색 집일까?', new: ['red', 'blue', 'yellow', 'green'], frame: 'Red house, please!',
      meet: '물감 통 넷이 승강장에 있다. 누르면 그 색이 흰 집에 끼얹어지고 색 이름',
      lines: ['Red house, please!', 'Blue house, please!', 'Yellow house, please!', 'Green house, please!', 'The green farm, please!', 'Stop at the red house!'], contrast: [['red', 'yellow'], ['blue', 'green']], review: ['house', 'farm', 'stop'], twist: '가려듣기에서는 집 넷이 한 줄로 붙어 지나간다 — 한 칸 차이로 세워야 한다' },
    { id: 'R3', title: '큰 나무 작은 나무', new: ['big', 'small', 'tree', 'pond'], frame: 'The big tree, please!',
      meet: '나무를 누르면 쑥 커지며 "Big tree", 다시 누르면 줄어들며 "Small tree". 연못도 같다',
      lines: ['The big tree, please!', 'The small tree, please!', 'The big pond, please!', 'The small pond, please!', 'The small house, please!', 'The big red house, please!'], contrast: [['big', 'small'], ['tree', 'pond']], review: ['red', 'blue', 'house'], twist: '같은 것이 큰 것 · 작은 것 둘씩 나란히 — 이름만 알아서는 못 고른다' },
    { id: 'R4', title: '어디로 갈까요?', new: ['school', 'shop', 'park', 'bridge'], frame: 'Go to the park, please.',
      meet: '마을 지도 위의 네 곳을 누르면 그곳이 솟아오르고 이름(학교 종 · 가게 문 방울 · 공원 그네 · 다리 아래 물소리)',
      lines: ['Go to the school, please.', 'Go to the shop, please.', 'Go to the park, please.', 'Stop at the bridge, please.', 'Go to the big park, please.', 'Go to the green shop, please.'], contrast: [['school', 'shop'], ['park', 'pond']], review: ['big', 'small', 'green', 'farm', 'tree', 'pond'], twist: '처음으로 문장 — "Go to the …, please." 틀 안에서 장소만 바뀐다' },
  ] },
  { id: 'Y', name: '손님 노선', color: '#FFD24A', mech: 'pick', end: '손님들이 다 탄 기차가 동물 합창을 하며 달린다. 기차에 「손님」 깃발', lessons: [
    { id: 'Y1', title: '누구를 태울까?', new: ['dog', 'cat', 'duck', 'rabbit'], frame: 'The cat, please!',
      meet: '승강장의 네 손님을 누르면 제 소리를 내며 한 바퀴 돌고 이름',
      lines: ['The cat, please!', 'The dog, please!', 'The duck, please!', 'The rabbit, please!', 'The big dog, please!', 'The small cat, please!'], contrast: [['dog', 'duck'], ['cat', 'rabbit']], review: ['big', 'small', 'stop'], twist: '부탁은 다음 역의 전화로 온다 — 얼굴이 안 보이고 목소리만 들린다' },
    { id: 'Y2', title: '농장 친구들', new: ['cow', 'pig', 'sheep', 'chicken'], frame: 'It is a cow.',
      meet: '화물칸 상자 넷이 들썩인다. 누르면 뚜껑이 열리고 동물이 고개를 내밀며 "It is a cow."',
      lines: ['The cow, please!', 'The pig, please!', 'The sheep, please!', 'The chicken, please!', 'It is a cow.', 'It is a small pig.'], contrast: [['sheep', 'chicken'], ['cow', 'cat']], review: ['cat', 'dog', 'farm', 'small'], twist: '가려듣기는 그림자 역: 불 꺼진 승강장에 그림자만 — "It is a sheep." 을 듣고 그림자를 고른다' },
    { id: 'Y3', title: '기분이 어때요?', new: ['happy', 'sad', 'sleepy', 'hungry'], frame: 'I am hungry.',
      meet: '손님 넷이 저마다 다른 얼굴이다. 누르면 그 기분을 몸으로 보이며(폴짝 · 훌쩍 · 하품 · 꼬르륵) 말한다',
      lines: ['The happy dog, please!', 'The sad rabbit, please!', 'The sleepy cat, please!', 'The hungry pig, please!', 'I am hungry.', 'I am sleepy.'], contrast: [['happy', 'hungry'], ['sad', 'sleepy']], review: ['rabbit', 'pig', 'shop', 'house', 'cow', 'sheep'], twist: '섞기에서는 탄 손님이 "I am hungry." 라고만 한다 → 가게에 내려 준다("I am sleepy." → 집). 말을 듣고 한 걸음 더 생각한다' },
    { id: 'Y4', title: '안녕! 잘 가!', new: ['hello', 'bye', 'thank', 'sorry'], frame: 'Hello!',
      meet: '문 둘(타는 문 · 내리는 문), 선물 바구니, 떨어진 모자. 누르면 손님이 그 말을 하며 타고 · 내리고 · 선물을 주고 · 모자를 줍는다',
      lines: ['Hello!', 'Bye!', 'Thank you!', 'Sorry!', 'Hello! The park, please!', 'Bye, duck!'], contrast: [['hello', 'bye'], ['thank', 'sorry']], review: ['park', 'duck', 'happy', 'sad', 'sleepy'], twist: '"Hello!" 면 타는 문, "Bye!" 면 내리는 문을 연다. "Thank you!" 면 선물을 받고 "Sorry!" 면 떨어뜨린 것을 주워 준다' },
  ] },
  { id: 'G', name: '짐 노선', color: '#6CC070', mech: 'load', end: '도착역에서 잔치가 열리고 실어 온 것들이 상에 차려진다. 기차에 「짐」 깃발', lessons: [
    { id: 'G1', title: '몇 개 실을까?', new: ['one', 'two', 'three', 'apple'], frame: 'Two apples, please!',
      meet: '사과 상자를 누를 때마다 사과가 하나씩 튀어나오며 고고가 센다 — "One, two, three". 숫자 팻말(점 그림)을 누르면 그 수',
      lines: ['One apple, please!', 'Two apples, please!', 'Three apples, please!', 'Two red apples, please!', 'Three big apples, please!', 'Go!'], contrast: [['two', 'three'], ['one', 'two']], review: ['red', 'big', 'go', 'hello', 'thank'], twist: '실을 때마다 화물칸이 같이 센다. 다 싣고 종을 치면 출발 — 수가 맞아야 도착역 손님이 받는다' },
    { id: 'G2', title: '더 많이!', new: ['four', 'five', 'six', 'banana'], frame: 'Five bananas, please!',
      meet: '바나나 송이를 누르면 하나씩 떨어지며 넷 · 다섯 · 여섯까지 센다',
      lines: ['Four bananas, please!', 'Five bananas, please!', 'Six apples, please!', 'Four apples, please!', 'Five yellow bananas, please!', 'Three bananas, please!'], contrast: [['four', 'five'], ['five', 'six']], review: ['apple', 'three', 'yellow', 'one', 'two', 'bye', 'sorry'], twist: '사과와 바나나 상자가 둘 다 있다 — 무엇을, 몇 개를 둘 다 들어야 한다' },
    { id: 'G3', title: '이것도 저것도', new: ['box', 'ball', 'book', 'bag'], frame: 'A ball and a book, please!',
      meet: '선반의 넷을 누르면 통통 튀고(ball) · 펼쳐지고(book) · 열리고(bag · box) 이름',
      lines: ['A ball, please!', 'A book, please!', 'A bag, please!', 'A big box, please!', 'A ball and a book, please!', 'Two blue balls, please!'], contrast: [['ball', 'bag'], ['box', 'book']], review: ['two', 'blue', 'big'], twist: '넷이 모두 b 로 시작한다 — 첫소리만으로는 못 고른다. 끝까지 들어야 한다' },
    { id: 'G4', title: '모두 몇 개?', new: ['how', 'many', 'egg', 'cake'], frame: 'How many eggs?',
      meet: '달걀 바구니와 케이크 진열대. 누르면 하나씩 나오고, 역장이 "How many eggs?" 하면 고고가 세어 보인다',
      lines: ['How many eggs?', 'How many cakes?', 'How many apples?', 'Four eggs, please!', 'Two cakes and one egg, please!', 'How many balls?'], contrast: [['egg', 'bag'], ['cake', 'book']], review: ['four', 'five', 'six', 'ball'], twist: '이번에는 거꾸로: 실려 온 짐을 보고 역장이 "How many eggs?" 하고 묻는다 → 숫자 팻말을 누른다' },
  ] },
  { id: 'B', name: '길 노선', color: '#4E9BE8', mech: 'switch', end: '지도의 길이 다 이어져 반짝이고 기차가 산꼭대기 전망대에 닿는다. 기차에 「길」 깃발', lessons: [
    { id: 'B1', title: '왼쪽! 오른쪽!', new: ['left', 'right', 'turn', 'straight'], frame: 'Turn left!',
      meet: '갈림길 푯말 셋을 누르면 선로가 철컥 움직이고 고고가 팔로 가리키며 말한다',
      lines: ['Turn left!', 'Turn right!', 'Go straight!', 'Turn left and stop!', 'Turn right at the bridge!', 'Go straight to the farm!'], contrast: [['left', 'right'], ['turn', 'straight']], review: ['stop', 'go', 'bridge', 'farm'], twist: '갈림길이 다가오는 동안 정해야 한다. 가려듣기는 갈림길 둘이 잇달아 — "Turn left!" 다음에 바로 "Turn right!"' },
    { id: 'B2', title: '터널로 언덕으로', new: ['tunnel', 'hill', 'river', 'station'], frame: 'Go to the tunnel, please.',
      meet: '지도의 네 곳을 누르면 솟아오르며 이름(터널 메아리 · 언덕 바람 · 강물 · 역 종소리)',
      lines: ['Go to the tunnel, please.', 'Go to the hill, please.', 'Go to the river, please.', 'Stop at the station, please.', 'Turn left at the river.', 'Go to the school, please.'], contrast: [['hill', 'house'], ['station', 'school']], review: ['house', 'school', 'stop', 'left', 'right'], twist: '길 끝이 안 보인다 — 푯말 그림을 보고 어느 쪽이 터널인지 찾은 뒤 그쪽으로 꺾는다(장소 + 방향)' },
    { id: 'B3', title: '안에 위에 밑에', new: ['in', 'on', 'under', 'put'], frame: 'Put the ball in the box.',
      meet: '공을 상자 안 · 위 · 밑에 놓아 본다. 놓는 자리마다 그 말',
      lines: ['In the box, please!', 'On the box, please!', 'Under the box, please!', 'Put the ball in the box.', 'Put the book on the box.', 'Put the bag under the box.'], contrast: [['in', 'on'], ['on', 'under']], review: ['box', 'ball', 'book', 'bag', 'how', 'many'], twist: '기차가 덜컹거리면 잘못 놓은 짐이 굴러떨어진다 — 손님이 말한 자리에 둔 것만 남는다' },
    { id: 'B4', title: '어디 있지?', new: ['where', 'seat', 'roof', 'train'], frame: 'Where is the cat?',
      meet: '의자 · 지붕 · 기차를 누르면 숨어 있던 손님이 까꿍 하고 나오며 그 자리 이름',
      lines: ['Where is the cat?', 'Under the seat!', 'On the roof!', 'In the train!', 'Where is the duck?', 'It is on the roof.'], contrast: [['roof', 'seat'], ['train', 'tunnel']], review: ['cat', 'duck', 'in', 'on', 'under', 'box'], twist: '손님이 숨었다. 고고가 "Where is the cat?" 하고 묻고 다른 손님이 "Under the seat!" 하고 귀띔한다 → 그 자리를 눌러 찾는다' },
  ] },
  { id: 'O', name: '날씨와 식당칸 노선', color: '#F5953B', mech: 'serve', end: '식당칸에서 모두가 좋아하는 것을 받아 들고 창밖 무지개를 본다. 기차에 「식당」 깃발', lessons: [
    { id: 'O1', title: '오늘 날씨는?', new: ['sunny', 'rainy', 'windy', 'snowy'], frame: 'It is rainy.',
      meet: '하늘 단추 넷을 누르면 날씨가 바뀌고 라디오가 말한다. 기차 채비(해 가리개 · 우산 지붕 · 깃발 내리기 · 눈 치우개)가 따라 바뀐다',
      lines: ['It is sunny.', 'It is rainy.', 'It is windy.', 'It is snowy.', 'It is rainy at the river.', 'It is sunny at the park.'], contrast: [['sunny', 'snowy'], ['rainy', 'windy']], review: ['river', 'park', 'tunnel', 'hill'], twist: '라디오가 먼저 말하고 날씨는 조금 뒤에 온다 — 듣고 미리 채비해야 손님이 안 젖는다' },
    { id: 'O2', title: '잃어버린 물건', new: ['hat', 'coat', 'shoes', 'umbrella'], frame: 'My hat, please!',
      meet: '분실물 수레의 넷을 누르면 고고가 써 보고 · 입어 보고 · 신어 보고 · 펴 보며 이름',
      lines: ['My hat, please!', 'My coat, please!', 'My shoes, please!', 'My umbrella, please!', 'My red hat, please!', 'Put my coat on the seat.'], contrast: [['hat', 'coat'], ['shoes', 'umbrella']], review: ['red', 'blue', 'big', 'small', 'rainy', 'snowy', 'put', 'seat', 'roof', 'train'], twist: '같은 물건이 색 · 크기만 다른 둘씩 — "My red hat" 과 "My blue hat" 을 가려 준다' },
    { id: 'O3', title: '식당칸 주문', new: ['bread', 'milk', 'juice', 'want'], frame: 'I want milk.',
      meet: '식당칸 선반의 넷을 누르면 접시에 담기고 이름. 고고가 한 입 맛본다',
      lines: ['I want milk.', 'I want bread.', 'I want juice.', 'I want cake, please.', 'I want milk and bread.', 'I am hungry. Bread, please!'], contrast: [['milk', 'juice'], ['bread', 'banana']], review: ['cake', 'egg', 'banana', 'hungry', 'apple'], twist: '주문이 둘로 는다("milk and bread") — 둘을 다 기억해 쟁반에 올린다' },
    { id: 'O4', title: '좋아해요 싫어해요', new: ['like', "don't", 'cheese', 'water'], frame: 'I like cheese.',
      meet: '손님에게 이것저것 주어 본다. 좋아하면 "I like cheese." 하고 냠냠, 아니면 "I don\'t like cheese." 하고 고개를 젓는다',
      lines: ['I like cheese.', "I don't like cheese.", 'I like apples.', "I don't like milk.", 'Water, please!', 'I like chicken.'], contrast: [['like', "don't"], ['cheese', 'chicken']], review: ['apple', 'banana', 'milk', 'bread', 'chicken'], twist: '접시 둘 가운데 하나를 준다 — "I don\'t like milk." 를 "milk" 만 듣고 우유를 주면 손님이 웩 한다. don\'t 를 들어야 한다' },
  ] },
  { id: 'P', name: '원더랜드 특급', color: '#9B6AD4', mech: 'combo', maxTokens: 8, end: '모든 역의 손님과 깃발 다섯을 단 기차가 원더랜드를 한 바퀴 돌고 불꽃이 오른다', lessons: [
    { id: 'P1', title: '싣고, 데려다주고', new: [], frame: 'Two apples to the farm.', meet: '새 낱말 없음 — 고고가 짐 싣기와 내려 주기를 이어서 한 번 해 보인다',
      lines: ['Two apples to the farm.', 'The cat to the school.', 'A ball to the big park.', 'The sad rabbit to the shop.', 'Four eggs to the red house.', 'My hat to the station, please.'], contrast: [['farm', 'park'], ['two', 'three']], review: ['apple', 'cat', 'ball', 'rabbit', 'egg', 'hat', 'farm', 'school', 'park', 'shop', 'station'], twist: '무엇을(누구를) + 어디로 — 둘을 한 문장에서 듣는다' },
    { id: 'P2', title: '길 찾아 배달', new: [], frame: 'Turn left and stop at the school.', meet: '새 낱말 없음 — 지도를 펼쳐 갈림길과 내릴 곳을 한 번 훑는다',
      lines: ['Turn left and stop at the school.', 'Turn right and go to the hill.', 'Go straight and stop at the bridge.', 'It is rainy. My umbrella, please!', 'I am hungry. Go to the shop.', 'Where is the dog? Under the seat!'], contrast: [['left', 'right'], ['hill', 'house']], review: ['turn', 'left', 'right', 'straight', 'school', 'hill', 'bridge', 'rainy', 'umbrella', 'hungry', 'shop', 'where', 'under', 'seat'], twist: '두 문장을 이어 듣는다 — 앞 문장이 까닭, 뒤 문장이 할 일' },
    { id: 'P3', title: '원더랜드 축제 특급', new: [], frame: '(전부)', meet: '새 낱말 없음 — 낱말 수첩이 한 장씩 넘어가며 지금까지의 낱말이 지나간다',
      lines: ['Three cakes to the park.', 'The happy cow, please!', 'Put the book in the bag.', 'I like juice. Juice, please!', 'How many bananas?', 'Bye! Thank you!'], contrast: [['three', 'tree'], ['cake', 'cat']], review: 'all', twist: '다섯 노선의 손님이 한 기차에 탄다 — 부탁 열둘, 놀이 다섯 가지가 섞여 나온다' },
  ] },
];

// 묶음(만드는 차례)
const bundles = [
  { id: 'Q2-0', title: '역의 틀', does: '여섯 걸음을 도는 역 진행기 · 도움 사다리 · 다시 나오기 · 도장 · 노선도(집 화면) · 낱말 수첩 · 기록', done: '가짜 자료 한 역이 만나기부터 장부까지 돈다 · 틀림 1 · 2 · 3번에 도움이 차례로 나온다 · 못 알아들은 낱말이 둘 뒤에 다시 나온다' },
  { id: 'Q2-1', title: '마을 노선(R1~R4 + 급행)', does: '내려 주기 — 시험판 zones/trainq/ 를 이 틀로 옮긴다', done: '역마다 여섯 걸음 · 가려듣기의 짝이 나란히 놓인다 · 급행의 끝 장면', stop: '✋ 준호가 R1~R4 를 해 본 뒤 다음 노선' },
  { id: 'Q2-2', title: '손님 노선', does: '태우기 + Y1~Y4 + 급행', done: 'Q2-1 과 같다' },
  { id: 'Q2-3', title: '짐 노선', does: '짐 싣기 + G1~G4 + 급행', done: 'Q2-1 과 같다' },
  { id: 'Q2-4', title: '길 노선', does: '길 고르기 + B1~B4 + 급행', done: 'Q2-1 과 같다' },
  { id: 'Q2-5', title: '날씨와 식당칸 노선', does: '챙겨 주기 + O1~O4 + 급행', done: 'Q2-1 과 같다' },
  { id: 'Q2-6', title: '특급 · 다시 만나기 열차 · 교사 화면', does: 'P1~P3 · 간격 복습 · 낱말별 표', done: '날짜를 가짜로 넘겨 다시 만나기 열차가 실린다' },
];

export const TRAINQ = { version: 2, glue, phases, hints, rules, mechs, lines, bundles };
export default TRAINQ;
