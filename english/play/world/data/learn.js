/* 이 파일은 핸드오프 자료 kedu/english/world/learn_v1.js 를 그대로 옮긴 것이다(맨 끝 내보내기 줄만 ES 모듈 꼴). 손으로 고치지 않는다 —
 * 자료를 고치고 tools/sync_learn_data.py 로 다시 옮긴다. 사다리 · 판(2판 · 3판) · 수레의 낱말 · 부탁 · 문장 · 수치는 여기서만 읽는다. */
/* 영어 놀이터 「원더랜드」 · 배움 자료 v1 (2026-11-30)
 * 준호 11-30(맛보기 넷을 보고) 「좋아. 나중에 내용 좀 더 넣으면 좋을 것 같아. 학습적인 부분을 반영하면 될 것 같아. 이 이후 내용들 좀 더 많이 설계하자. 좀 더 내용을 넣어서」
 * 설계 = kedu/영어_플레이_원더랜드_학습설계_v1.md · 검사 = scripts/check_en_world_learn.js (위반 0)
 * 놀이(장소 · 손 · 첫 손길 · 발견 거리)는 lab_v1.js · zones_v1.js 의 것 그대로. 이 파일은 그 위에 얹는 「배움」만 정한다. */

// ───────── 낱말 하나가 자라는 다섯 칸 ─────────
const ladder = [
  { n: 1, name: '듣는다', seed: '씨앗', when: '내가 한 일로 그 낱말이 세 번 나왔다', proof: 'attempted ×3' },
  { n: 2, name: '알아듣는다', seed: '새싹', when: '고고의 부탁을 몸짓 도움 전에 두 번 들어줬다(서로 다른 날이면 더 좋다 — 같은 날이면 세 번)', proof: 'listen · independent ×2' },
  { n: 3, name: '골라 듣는다', seed: '꽃봉오리', when: '비슷한 둘 가운데 듣고 고르는 부탁을 두 번 들어줬다("Big apple!" — 큰 사과와 작은 사과가 다 있을 때)', proof: 'listen · independent · pick ×2' },
  { n: 4, name: '다른 곳에서 알아듣는다', seed: '꽃', when: '배운 곳이 아닌 활동에서 그 낱말의 부탁을 들어줬다', proof: 'listen · independent · ask-cross ×1' },
  { n: 5, name: '문장 속에서 알아듣는다', seed: '열매', when: '그 낱말이 든 문장 부탁을 두 번 들어줬다', proof: 'listen · independent · sentence ×2' },
];
// 사다리 · 판 · 수레의 수치(코드 engine/ladder.js 가 이것만 읽는다 — 위 ladder 의 proof · review.days 와 같은 뜻을 숫자로 적은 것. 11-30 묶음 8-0 에서 더함)
const T = {
  HEARD: 3,             // 1칸: 내가 한 일로 그 낱말이 이만큼 나왔다
  HEARD_WITHIN: 4,      // 「내가 한 일로」 = 손을 댄 지 이만큼(초) 안에 나온 낱말(고고가 해 보이며 낸 것은 세지 않는다)
  LISTEN: 2,            // 2칸: 부탁을 몸짓 도움 전에 들어준 날 수
  LISTEN_SAME_DAY: 3,   //      같은 날에만 했으면 이만큼
  PICK: 2,              // 3칸: 골라 듣기 부탁을 혼자 들어준 횟수
  CROSS: 1,             // 4칸: 배운 곳이 아닌 활동에서 들어준 횟수
  SENTENCE: 2,          // 5칸: 그 낱말이 든 문장 부탁을 들어준 횟수
  ROUND_OPEN: 2,        // 그 판의 낱말이 모두 이 칸이 되면 다음 판이 열린다(새싹)
  ROUND_MAX: 2,         // 지금 지어진 판(8-2 에서 3)
  NO_ASK_DAYS: 2,       // 1판에 부탁이 없는 활동(식당 둘)은 낱말이 모두 씨앗이고 이만큼의 날에 왔으면 2판이 열린다
  CART: 3,              // 수레가 내는 부탁 수
  CART_PICK: 1,         // 그 가운데 골라 듣기로 내는 수
  CART_HINT: 4,         // 수레 부탁: 이만큼(초) 뒤 고고가 그것을 본다 — 여기부터 「도움받아」
  CART_SELF: 9,         // 이만큼 뒤 고고가 제 손으로 하고 웃는다
  CART_GAP: 1.6,        // 부탁 사이(초)
};
const ladderRules = ['칸은 올라가기만 한다 — 못 들어줘도, 오래 안 와도 내려가지 않는다', '아이 화면에는 수 · 퍼센트 · 등급을 보이지 않는다. 정원에 그 낱말의 식물이 한 칸씩 자랄 뿐이다', '말하기(따라 말하기)는 칸에 넣지 않는다 — 마이크가 없어도 열매까지 간다. 말하면 식물에 나비가 앉는다(덤)', '자유 놀이의 누름은 1칸까지만 올린다. 2칸부터는 부탁을 들어줘야 한다'];

// ───────── 활동마다 세 판 ─────────
// 1판 = 지금 만든 것(낱말). 2판 = 같은 놀이에 새 것이 「도착」해 낱말이 는다. 3판 = 고고의 부탁 셋이 이어져 작은 이야기가 된다(문장).
const roundRules = {
  open2: '1판의 핵심 낱말이 모두 새싹(2칸)이 되면 그 자리에 새 것이 도착한다. 메뉴 · 잠금 그림 없음 — 다음에 들어가면 달라져 있다',
  open3: '2판의 새 낱말이 모두 새싹이 되면 고고가 문장으로 부탁하기 시작한다',
  back: '판은 덮어쓰지 않는다 — 1판의 것은 그대로 있고 2판의 것이 더해진다. 아이는 고르지 않는다',
  sentence: '문장 부탁은 세 낱말 → 네 낱말 → 다섯 낱말 차례로. 새 문장은 처음 두 번은 고고가 몸짓과 같이 말한다(그때는 「도움받아」)',
  story: '3판은 부탁 셋이 이어진 작은 이야기다. 셋을 다 들어주면 그 자리만의 마무리 장면이 나온다. 중간에 그만둬도 아무 일 없다',
};

// 문장에 쓰는 이음말(따로 가르치지 않고 문장째 들린다)
const glue = ['a', 'the', 'it', 'is', 'i', 'am', 'me', 'my', 'your', 'you', 'to', 'and', 'with', 'over', 'not', 'please', 'make', 'want', 'where', 'be', 'good', 'come'];

// 이미 있는 낱말(연구소 · 식당 · 새 구역 넷) — 문장과 「다시 만나기」에 쓸 수 있다
const known = ['big', 'small', 'up', 'down', 'red', 'blue', 'yellow', 'pink', 'mix', 'hot', 'cold', 'apple', 'cup', 'chair', 'ball', 'gogo', 'water', 'ice', 'purple', 'orange', 'green',
  'yummy', 'sour', 'cake', 'lemon', 'pepper', 'bread', 'milk', 'egg', 'cheese', 'tomato', 'lettuce', 'meat',
  'go', 'stop', 'left', 'right', 'in', 'on', 'under', 'look', 'find', 'fast', 'slow', 'loud', 'quiet', 'jump', 'run', 'walk', 'clap', 'dance',
  'train', 'duck', 'dog', 'cat', 'rabbit', 'toy', 'box', 'bed', 'table', 'drum', 'bell', 'horn'];

const acts = {
  size: { title: '커졌다 작아졌다', zone: '연구소', r1: ['big', 'small'],
    r2: { arrives: '지팡이에 깃털이 하나 더 달린다 — 옆으로 끌면 길어지고 짧아진다(국수처럼 늘어나는 고고)', words: [{ w: 'long', when: '옆 길이가 1.35 를 넘는 순간' }, { w: 'short', when: '옆 길이가 0.7 아래로 내려가는 순간' }], asks: ['Long chair!', 'Short Gogo!'] },
    r3: { story: '창밖 높은 가지의 열매', says: ['Make it big.', 'Make it long.', 'Big Gogo, please.'], end: '크고 길어진 고고가 창밖으로 팔을 뻗어 열매를 따서 나눠 먹는다' }, recycle: ['up'] },
  float: { title: '둥둥 띄우기', zone: '연구소', r1: ['up', 'down'],
    r2: { arrives: '지붕 위 하늘이 더 높이 열리고 구름 선반이 생긴다 — 높이 올리면 구름에 걸린다', words: [{ w: 'high', when: '방울이 구름 선반 높이를 넘는 순간' }, { w: 'low', when: '방울이 실험대 바로 위로 내려앉는 순간' }], asks: ['High ball!', 'Low apple!'] },
    r3: { story: '구름 위 소풍', says: ['Go up!', 'Up high, please.', 'Come down, Gogo.'], end: '구름 선반에 넷을 다 올리면 고고가 올라가 소풍을 차리고, 내려오라 하면 다 같이 방울 타고 내려온다' }, recycle: ['big'] },
  potion: { title: '무지개 물약', zone: '연구소', r1: ['red', 'blue', 'yellow', 'pink', 'mix'],
    r2: { arrives: '빈 병 셋이 걸이에 더 걸린다 — 섞어 만든 색을 담아 둘 수 있다', words: [{ w: 'purple', when: '보라를 빈 병에 담는 순간 · 보라로 물들 때' }, { w: 'orange', when: '주황을 담는 순간 · 주황으로 물들 때' }, { w: 'green', when: '초록을 담는 순간 · 초록으로 물들 때' }], asks: ['Green apple!', 'Purple Gogo!', 'Orange ball!'] },
    r3: { story: '무지개 병 일곱', says: ['Mix red and blue.', 'Make it green.', 'A purple apple, please.'], end: '병 일곱이 색 차례로 줄을 서고 창에 큰 무지개가 걸린다' }, recycle: ['cup'] },
  frost: { title: '얼음과 불', zone: '연구소', r1: ['hot', 'cold'],
    r2: { arrives: '뒷마당에 눈이 더 쌓이고 대접이 셋이 된다 — 물 · 얼음 · 눈을 따로 만들어 둘 수 있다', words: [{ w: 'ice', when: '물이 얼음이 된 순간(이름에서 핵심으로)' }, { w: 'water', when: '얼음 · 눈이 다 녹은 순간' }, { w: 'snow', when: '눈구름 아래 눈 더미가 생긴 순간' }], asks: ['Ice, please!', 'Water, please!', 'Snow, please!'] },
    r3: { story: '고고의 따뜻한 한 잔', says: ['It is cold!', 'Make it hot.', 'Hot water, please.'], end: '덜덜 떨던 고고가 김 나는 컵을 들고 눈사람과 건배한다' }, recycle: ['cup', 'big'] },
  restaurant: { title: '배고픈 몬스터', zone: '식당', r1: ['yummy', 'sour', 'hot'],
    r2: { arrives: '아이스크림 통과 꿀단지가 조리대에 올라온다', words: [{ w: 'sweet', when: '꿀 · 케이크를 먹고 몬스터 볼이 발그레해질 때' }, { w: 'cold', when: '아이스크림을 먹고 파래져 떨 때(연구소의 Cold 를 다시 만난다)' }, { w: 'full', when: '다섯 번째를 먹고 끄윽 할 때' }], asks: ['Sweet, please!', 'Cold, please!'] },
    r3: { story: '몬스터 셋의 주문', says: ['I want cake.', 'Milk, please.', 'More, please.'], end: '셋이 다 먹고 "I am full." 하며 접시를 탑처럼 쌓는다' }, recycle: ['cold', 'big'] },
  burger: { title: '세상에서 가장 큰 햄버거', zone: '식당', r1: ['big', 'more'],
    r2: { arrives: '몬스터가 손가락으로 수를 보이며 주문한다 — 손가락 수만큼 얹는다', words: [{ w: 'one', when: '한 장을 얹었을 때 몬스터가 손가락 하나를 접으며' }, { w: 'two', when: '두 장째' }, { w: 'three', when: '세 장째' }, { w: 'tall', when: '쌓은 높이가 몬스터 눈높이를 넘는 순간' }], asks: ['One, please!', 'Two, please!', 'Three, please!', 'Tall, please!'] },
    r3: { story: '키 큰 햄버거 대회', says: ['More cheese, please.', 'One more, please.', 'A big burger, please.'], end: '"It is tall!" — 천장에 닿은 햄버거를 셋이 사다리 타고 올라가 먹는다' }, recycle: ['up', 'small'] },
  T1: { title: '출발! 멈춰!', zone: '기차', r1: ['go', 'stop'],
    r2: { arrives: '레버에 눈금이 둘 생기고 건널목에 신호등이 선다', words: [{ w: 'ready', when: '손님이 다 타고 문이 닫히는 순간 고고가' }, { w: 'wait', when: '신호등이 빨간 동안 서 있을 때' }], asks: ['Wait!', 'Ready!'] },
    r3: { story: '종착역 축제까지', says: ['Stop the train!', 'Go fast.', 'Go slow, please.'], end: '손님을 다 태우고 종착역에 닿으면 풍선과 악단이 맞이한다' }, recycle: ['fast', 'slow', 'duck'] },
  T2: { title: '왼쪽? 오른쪽?', zone: '기차', r1: ['left', 'right'],
    r2: { arrives: '갈림길마다 그림 푯말이 서고 가 본 곳이 지도에 그려진다', words: [{ w: 'turn', when: '선로를 바꾸려고 누르는 순간 고고가' }, { w: 'bridge', when: '다리에 닿았을 때 · 푯말을 만질 때' }, { w: 'tunnel', when: '터널에 닿았을 때 · 푯말을 만질 때' }], asks: ['Bridge, please!', 'Tunnel, please!', 'Turn!'] },
    r3: { story: '지도를 다 채우기', says: ['Turn left.', 'Turn right.', 'Go to the bridge.'], end: '여섯 곳을 다 가면 지도가 반짝이고 한가운데 숨은 일곱째 길이 열린다' }, recycle: ['apple', 'stop'] },
  D1: { title: '어디 숨었지?', zone: '탐정', r1: ['in', 'on', 'under'],
    r2: { arrives: '옷장과 큰 화분이 방에 들어온다 — 쥐가 뒤에도 숨는다', words: [{ w: 'behind', when: '화분 · 커튼 뒤에서 찾는 순간' }, { w: 'open', when: '상자 · 옷장 · 서랍이 열리는 순간' }, { w: 'close', when: '다시 닫히는 순간' }], asks: ['Behind the box!', 'Open the box!', 'Close the box!'] },
    r3: { story: '쥐를 재우기', says: ['Where is the toy?', 'It is under the bed.', 'Open the box, please.'], end: '태엽이 다 풀린 쥐가 상자 안에서 잠들고 고고가 손수건 이불을 덮어 준다' }, recycle: ['small', 'ball'] },
  D2: { title: '누구 발자국일까?', zone: '탐정', r1: ['look', 'find'],
    r2: { arrives: '발자국이 크고 작은 두 가지로 섞여 찍힌다. 토끼와 부엉이도 숨는다', words: [{ w: 'follow', when: '빛이 발자국 줄을 세 자국 넘게 따라가는 순간' }, { w: 'here', when: '찾은 동물이 손을 드는 순간' }], asks: ['Follow!', 'Here!'] },
    r3: { story: '눈밭의 숨바꼭질', says: ['Where is the cat?', 'Find the big dog.', 'Follow me, please.'], end: '"Here it is!" — 다 찾으면 동물들이 고고 뒤로 줄을 서서 눈사람 둘레를 돈다' }, recycle: ['big', 'small', 'rabbit'] },
  M1: { title: '빠르게 느리게', zone: '음악', r1: ['fast', 'slow'],
    r2: { arrives: '악기가 넷으로 늘고 악단 몬스터가 무대에 오른다 — 누른 악기만 소리를 낸다', words: [{ w: 'play', when: '쉬던 악기가 소리를 내기 시작하는 순간' }, { w: 'again', when: '가락이 끝나고 고고가 손가락 하나를 들 때' }], asks: ['Play!', 'Again!'] },
    r3: { story: '광장 무도회', says: ['Play fast.', 'Play the drum.', 'Again, please.'], end: '등불이 다 켜지고 마을 몬스터들이 모여 큰 원을 그리며 춘다' }, recycle: ['stop', 'bell', 'loud'] },
  M2: { title: '쉿! 거인이 자요', zone: '음악', r1: ['loud', 'quiet'],
    r2: { arrives: '하늘이 밤에서 새벽으로 천천히 밝아 온다 — 해가 뜨면 깨워야 한다', words: [{ w: 'sleep', when: '거인이 깊이 잠들어 떠오르는 순간' }, { w: 'wake', when: '거인이 눈을 뜨는 순간' }], asks: ['Sleep!', 'Wake!'] },
    r3: { story: '거인의 하루', says: ['Be quiet, please.', 'Wake up, please.', 'Good morning!'], end: '거인이 기지개를 켜고 해에게 "Good morning!" 하자 온 언덕의 새들이 날아오른다' }, recycle: ['up', 'big', 'bell'] },
  B1: { title: '폴짝! 달려!', zone: '운동장', r1: ['jump', 'run', 'walk'],
    r2: { arrives: '길에 징검돌 · 그루터기 의자 · 낮은 굴이 생긴다', words: [{ w: 'hop', when: '징검돌을 한 발로 건널 때' }, { w: 'sit', when: '그루터기에 앉는 순간' }, { w: 'stand', when: '일어서는 순간' }], asks: ['Hop!', 'Sit!', 'Stand!'] },
    r3: { story: '결승선까지', says: ['Run fast!', 'Jump over it!', 'Walk slow, please.'], end: '결승선 리본을 끊고 토끼와 나란히 그루터기에 앉아 물을 마신다' }, recycle: ['fast', 'slow', 'stop', 'under'] },
  B2: { title: '따라 해 봐!', zone: '운동장', r1: ['clap', 'dance'],
    r2: { arrives: '헛간 마루에 북 달린 발판과 리본이 놓인다', words: [{ w: 'stomp', when: '발판을 쿵 밟는 순간' }, { w: 'spin', when: '한 바퀴 도는 순간' }, { w: 'wave', when: '리본 · 손을 흔드는 순간' }], asks: ['Stomp!', 'Spin!', 'Wave!'] },
    r3: { story: '헛간 대합창', says: ['Clap your hands.', 'Stomp your feet.', 'Dance with me.'], end: '거울 공 아래 모두가 한 줄로 서서 손뼉 · 발 구르기 · 돌기를 차례로 하고 인사한다' }, recycle: ['fast', 'loud', 'quiet'] },
};
// 2판 · 3판에서 새로 쓰는 낱말(핵심 · 이름)
const added = { core: ['long', 'short', 'high', 'low', 'snow', 'sweet', 'full', 'one', 'two', 'three', 'tall', 'ready', 'wait', 'turn', 'behind', 'open', 'close', 'follow', 'here', 'play', 'again', 'sleep', 'wake', 'hop', 'sit', 'stand', 'stomp', 'spin', 'wave', 'more'],
  name: ['bridge', 'tunnel', 'burger', 'hands', 'feet', 'night', 'morning'] };

// ───────── 다시 만나기(간격 복습) ─────────
const review = {
  name: '고고의 부탁 수레',
  where: '마을 한가운데 — 들어오면 고고가 작은 수레를 끌고 와 손짓한다. 누르지 않고 집으로 가도 된다',
  what: '오늘 다시 만날 낱말 셋의 부탁. 수레에서 그 물건이 나온다(사과 · 북 · 상자 …). 한 부탁에 20초 안쪽',
  pick: ['다시 만날 날이 된 낱말 가운데 오래된 것부터', '종류가 겹치지 않게(색 하나 · 움직임 하나 · 자리 하나)', '셋 가운데 하나는 새싹(2칸)인 것 — 골라 듣기로 낸다'],
  days: [1, 3, 7, 14, 30],   // 부탁을 혼자 들어줄 때마다 다음 만남이 한 칸 뒤로. 도움받았으면 그 칸에 머문다
  noFail: '못 들어줘도 고고가 제 손으로 하고 웃는다. 다음 날 다시 수레에 실린다',
  store: '다시 만날 날은 기기 안에만 적는다(동의한 뒤). 동의 전에는 수레가 그날 한 것 가운데서만 고른다',
  reward: '셋을 들어주면 수레에서 씨앗 주머니가 나와 정원의 식물 하나에 물을 준다(그 식물이 반짝인다). 모으는 것 · 수는 없다',
};

// ───────── 한 번 앉으면 ─────────
const sitting = { flow: ['마을(고고가 맞는다)', '부탁 수레 — 1분(건너뛰어도 된다)', '반짝이는 집 하나(오늘 가 볼 곳 — 요즘 가장 덜 간 종류의 놀이)', '그 집에서 놀기 — 아이가 고른 다른 집이어도 된다', '나갈 때 정원을 지나간다(오늘 자란 식물이 흔들린다)'], length: '10~15분을 그리되 시계 · 끝 화면은 없다', never: ['길을 막는 잠금', '하루 몇 번 같은 횟수 제한', '연속 출석 표시'] };

// ───────── 문장과 초등 3학년 영어 ─────────
// 3판의 문장을 3학년 교과서에 흔히 나오는 표현 꼴에 맞춘다. 정확한 대조는 준호의 지도서로 한다(✋)
const school = [
  { form: '지시하기', ex: ['Stop the train!', 'Open the box, please.', 'Clap your hands.', 'Be quiet, please.'], acts: ['T1', 'D1', 'B2', 'M2', 'B1'] },
  { form: '무엇인지 · 어떤지 말하기(It is ~)', ex: ['It is cold!', 'It is under the bed.'], acts: ['frost', 'D1', 'burger'] },
  { form: '바라는 것 말하기(I want ~ · ~, please)', ex: ['I want cake.', 'Milk, please.', 'More cheese, please.'], acts: ['restaurant', 'burger', 'potion'] },
  { form: '어디 있는지 묻고 답하기(Where is ~?)', ex: ['Where is the toy?', 'Where is the cat?'], acts: ['D1', 'D2'] },
  { form: '인사하기', ex: ['Good morning!'], acts: ['M2'] },
  { form: '만들게 하기(Make it ~)', ex: ['Make it big.', 'Make it green.', 'Make it hot.'], acts: ['size', 'potion', 'frost'] },
];

// ───────── 내용 지도: 주제마다 지금 있는 것과 새로 지을 것 ─────────
const map = [
  { topic: '크기 · 모양', have: ['size', 'burger'], next: [] },
  { topic: '색', have: ['potion'], next: ['N4'] },
  { topic: '온도 · 맛', have: ['frost', 'restaurant'], next: ['N8'] },
  { topic: '움직임', have: ['B1', 'B2', 'float'], next: [] },
  { topic: '자리(어디)', have: ['D1', 'T2'], next: ['N12'] },
  { topic: '빠르기 · 소리', have: ['M1', 'M2', 'T1'], next: [] },
  { topic: '음식', have: ['restaurant', 'burger'], next: ['N8', 'N9'] },
  { topic: '동물', have: ['D2', 'B1'], next: ['N6', 'N7'] },
  { topic: '수', have: ['burger'], next: ['N5', 'N9'] },
  { topic: '인사', have: ['M2'], next: ['N1'] },
  { topic: '몸', have: ['B2'], next: ['N2'] },
  { topic: '옷', have: [], next: ['N3'] },
  { topic: '과일', have: [], next: ['N4', 'N5'] },
  { topic: '기분', have: [], next: ['N9', 'N11'] },
  { topic: '날씨', have: [], next: ['N10', 'N3'] },
];
// 새로 지을 활동 열둘(이름 · 놀이의 종류 · 낱말 · 한 줄). 상세 설계는 다음 차례 — 지금 있는 것과 종류가 겹치지 않게 골랐다
const planned = {
  N1: { zone: '나의 집', title: '똑똑! 누구세요?', kind: '맞이하기', words: ['Hello', 'Bye', 'Come in', 'Thank you'], line: '손님이 문을 두드린다. 문을 열어 맞고, 선물을 받고, 배웅한다 — 손님마다 인사가 다르다' },
  N2: { zone: '나의 집', title: '얼굴이 어디 갔지?', kind: '붙이기', words: ['Eyes', 'Nose', 'Mouth', 'Ears'], line: '자고 일어난 고고의 얼굴이 떨어져 굴러다닌다. 주워 붙인다 — 엉뚱한 데 붙이면 그대로 웃긴 얼굴' },
  N3: { zone: '나의 집', title: '뭐 입고 나갈까?', kind: '입히기', words: ['Hat', 'Shoes', 'Coat', 'Socks'], line: '창밖 날씨를 보고 고고를 입힌다. 눈 오는데 반바지면 덜덜(Cold), 해 쨍쨍인데 외투면 땀(Hot)' },
  N4: { zone: '과일 숲', title: '흔들어 봐!', kind: '흔들어 받기', words: ['Banana', 'Orange', 'Grapes', 'Shake', 'Catch'], line: '나무를 흔들면 과일이 떨어진다. 바구니로 받는다 — 고고가 색으로 조른다("Yellow, please!")' },
  N5: { zone: '과일 숲', title: '몇 개 줄까?', kind: '세어 담기', words: ['One', 'Two', 'Three', 'Four', 'Five', 'How many'], line: '다람쥐 가족이 손가락으로 수를 보인다. 그만큼 바구니에 담아 준다 — 하나 담을 때마다 같이 센다' },
  N6: { zone: '동물 농장', title: '누구 소리지?', kind: '귀로 찾기', words: ['Cow', 'Pig', 'Sheep', 'Chicken', 'Listen'], line: '헛간 문 넷 뒤에서 소리가 난다. 듣고 문을 연다 — 화면이 아니라 귀가 단서다' },
  N7: { zone: '동물 농장', title: '밥 줘! 물 줘!', kind: '돌보기', words: ['Eat', 'Drink', 'Hungry', 'Thirsty', 'Wash'], line: '동물마다 배고프거나 목마르거나 더럽다. 몸짓을 보고 알아채서 먹이고 마시게 하고 씻긴다' },
  N8: { zone: '식당', title: '윙윙 주스 가게', kind: '갈아 만들기', words: ['Juice', 'Banana', 'Sweet', 'Sour', 'Drink'], line: '과일을 넣고 돌리면 주스가 된다. 수조처럼 색이 옮겨 가고, 마신 몬스터가 맛으로 답한다' },
  N9: { zone: '식당', title: '생일 축하해!', kind: '차리고 불기', words: ['Happy', 'Birthday', 'Candle', 'Blow', 'Sad'], line: '초를 나이만큼 꽂고 같이 센 뒤 분다. 초가 모자라면 주인공이 시무룩(Sad), 맞으면 활짝(Happy)' },
  N10: { zone: '하늘섬', title: '날씨를 바꿔라', kind: '하늘 문지르기', words: ['Sunny', 'Rainy', 'Windy', 'Snowy'], line: '하늘을 문지르면 날씨가 바뀐다. 아래 마을의 빨래 · 꽃 · 연 · 눈사람이 저마다 다른 날씨를 기다린다' },
  N11: { zone: '음악 광장', title: '기분 가면 무도회', kind: '표정 따라 하기', words: ['Happy', 'Sad', 'Angry', 'Sleepy'], line: '가면을 쓰면 음악과 춤이 그 기분이 된다. 카메라를 켜면 내 표정을 고고가 따라 한다' },
  N12: { zone: '모험 기차', title: '열쇠는 어디에?', kind: '맞춰 열기', words: ['Key', 'Open', 'Close', 'Lock', 'Door'], line: '기차 칸마다 문이 잠겼다. 모양 맞는 열쇠를 찾아 연다 — 칸마다 다른 손님이 다른 일을 하고 있다' },
};

const bundles = [
  { id: '8-0', title: '배움의 뼈대', does: '사다리 다섯 칸(learn.js) · 골라 듣기 부탁 · 정원(낱말마다 식물 한 포기 — 마을에서 나갈 때 지나가는 길) · 부탁 수레', done: '가짜 기록으로 낱말 하나가 씨앗에서 열매까지 자라는 것이 자동 확인으로 돈다 · 동의 전에는 기기에 아무것도 남지 않는다' },
  { id: '8-1', title: '2판 — 있는 열넷에 새 것이 도착', does: 'acts.*.r2 (새 낱말 37)', done: '활동마다: 1판 낱말을 새싹으로 만든 가짜 기록에서 들어가면 새 것이 와 있다 · 새 낱말이 제때에만 난다 · 새 부탁이 돈다 · 1판의 자동 확인이 전과 같다' },
  { id: '8-2', title: '3판 — 고고의 부탁 셋(문장)', does: 'acts.*.r3 (문장 42 · 마무리 장면 14)', done: '활동마다 부탁 셋이 이어지고 마무리 장면이 나온다 · 중간에 그만둬도 아무 일 없다' },
  { id: '9', title: '새 활동 열둘', does: 'planned N1~N12 — 상세 설계는 채팅에서 먼저(넷씩)', done: '설계가 올라온 뒤에 연다' },
];

export const LEARN = { version: 1, T, ladder, ladderRules, roundRules, glue, known, acts, added, review, sitting, school, map, planned, bundles };
export default LEARN;
