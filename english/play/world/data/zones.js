/* 이 파일은 핸드오프 자료 kedu/english/world/zones_v1.js 를 그대로 옮긴 것이다(맨 끝 내보내기 줄만 ES 모듈 꼴). 손으로 고치지 않는다 —
 * 자료를 고치고 tools/sync_zones_data.py 로 다시 옮긴다. 새 구역 넷의 놀이 코드는 낱말 · 부탁 · 수치를 여기서만 읽는다. */
/* 영어 놀이터 「원더랜드」 · 새 구역 넷 자료 v1 (2026-11-30)
 * 준호 11-30 「이제 좀 다른 내용들로 · 골고루 전부 하자. 다 배워야 하는 거잖아」 → 연구소(물건을 만져서 바꾸기)와 종류가 다른 놀이 넷: 몰기 · 찾기 · 연주하기 · 몸으로.
 * 설계 = kedu/영어_플레이_원더랜드_네구역_설계_v1.md · 검사 = scripts/check_en_world_zones.js (위반 0 이어야 한다)
 * 첫 손길 규칙 F1~F6 · 부탁 · 기록은 연구소 자료(lab_v1.js)의 것을 그대로 쓴다. 수치는 처음 값이다. */

// 연구소가 이미 쓴 것(겹치면 안 된다)
const taken = {
  verbs: ['대고 위아래로 끌기', '씌우기', '밀기', '톡 터뜨리기', '한 모금씩 붓기', '휘저어 섞기', '퐁당 담그기', '밀어 미끄러뜨리기', '들고 머물기', '기울여 쏟기'],
  places: ['연구소 실험대', '연구소 지붕 위', '지하 물약 방', '눈 내리는 뒷마당'],
};

// role: core = 부탁 · 외침까지 가는 낱말 · name = 만지면 나오는 이름 · hear = 들리기만
const words = {
  go: { text: 'Go', role: 'core', at: 'T1' }, stop: { text: 'Stop', role: 'core', at: 'T1' },
  left: { text: 'Left', role: 'core', at: 'T2' }, right: { text: 'Right', role: 'core', at: 'T2' },
  in: { text: 'In', role: 'core', at: 'D1' }, on: { text: 'On', role: 'core', at: 'D1' }, under: { text: 'Under', role: 'core', at: 'D1' },
  look: { text: 'Look', role: 'core', at: 'D2' }, find: { text: 'Find', role: 'core', at: 'D2' },
  fast: { text: 'Fast', role: 'core', at: 'M1' }, slow: { text: 'Slow', role: 'core', at: 'M1' },
  loud: { text: 'Loud', role: 'core', at: 'M2' }, quiet: { text: 'Quiet', role: 'core', at: 'M2' },
  jump: { text: 'Jump', role: 'core', at: 'B1' }, run: { text: 'Run', role: 'core', at: 'B1' }, walk: { text: 'Walk', role: 'core', at: 'B1' },
  clap: { text: 'Clap', role: 'core', at: 'B2' }, dance: { text: 'Dance', role: 'core', at: 'B2' },
  train: { text: 'Train', role: 'name' }, duck: { text: 'Duck', role: 'name' }, dog: { text: 'Dog', role: 'name' }, cat: { text: 'Cat', role: 'name' }, rabbit: { text: 'Rabbit', role: 'name' },
  toy: { text: 'Toy', role: 'name' }, box: { text: 'Box', role: 'name' }, bed: { text: 'Bed', role: 'name' }, table: { text: 'Table', role: 'name' }, drum: { text: 'Drum', role: 'name' }, bell: { text: 'Bell', role: 'name' }, horn: { text: 'Horn', role: 'name' },
  gogo: { text: 'Gogo', role: 'name' }, apple: { text: 'Apple', role: 'name' }, ball: { text: 'Ball', role: 'name' },
  choo: { text: 'Choo choo', role: 'hear' }, shh: { text: 'Shh', role: 'hear' }, peekaboo: { text: 'Peekaboo', role: 'hear' }, hooray: { text: 'Hooray', role: 'hear' }, hello: { text: 'Hello', role: 'hear' }, the: { text: 'the', role: 'hear' },
};

// 흘러가는 놀이(기차 · 달리기)의 부탁은 세상이 먼저 일을 낸다 — 도움의 때가 연구소(0·4·8·12·16·22초)보다 짧다
const cueHints = [
  { at: 0, give: 'say', note: '일이 다가오는 것이 보일 때 고고가 외친다("Stop!")' },
  { at: 2, give: 'point', note: '고고가 그쪽을 가리킨다' },
  { at: 4, give: 'show', note: '고고가 몸으로 흉내 낸다 — 여기부터 「도움받아」' },
  { at: 6, give: 'self', note: '고고가 허둥지둥 제 손으로 한다(늦어서 우스운 일이 벌어진다). 틀렸다는 표시는 없다' },
];

const zones = {
  train: { title: '모험 기차', kind: '몰기', why: '세상이 흘러간다 — 가만히 있을 수 없다. 낱말을 듣고 바로 해야 일이 달라진다', acts: ['T1', 'T2'] },
  detective: { title: '꼬마 탐정 마을', kind: '찾기', why: '보이지 않는 것을 뒤져서 찾는다 — 단서(꼬리 · 발자국)를 보고 짐작한다', acts: ['D1', 'D2'] },
  music: { title: '음악 광장', kind: '연주하기', why: '손이 낸 박자와 소리가 세상의 빠르기와 크기가 된다', acts: ['M1', 'M2'] },
  field: { title: '농장 운동장', kind: '몸으로', why: '아이가 움직이면 고고와 동물들이 같이 움직인다 — 카메라가 있으면 몸으로, 없으면 손으로', acts: ['B1', 'B2'] },
};

const acts = {
  // ───────── 모험 기차 ─────────
  T1: {
    zone: 'train', title: '출발! 멈춰!', cell: 'L1-8-1', place: '기차역과 들판 철길', time: '맑은 아침', look: '#bfe3f2', view: '옆에서 — 기차가 화면 가운데, 들판이 뒤로 흘러간다',
    verbs: ['레버를 당겨 몰기'], easy: '레버(또는 기차 아무 데나)를 누르면 가고, 다시 누르면 선다',
    first: { already: '기차가 역에서 칙칙 김을 뿜고, 기관사 모자를 쓴 고고가 창밖으로 손을 흔든다. 오리 손님이 타고 있다', show: '고고가 레버를 당긴다 → 기차가 달린다 → "Go!" · 조금 가다 다시 당긴다 → 끼익 → "Stop!"', hand: '고고가 레버에서 손을 떼고 아이를 본다. 레버가 까딱인다', ring: '레버', tap: '레버를 누르면 달린다 → "Go!" · 다시 누르면 선다 → "Stop!"', next: '레버를 끌어 빠르기를 고르고, 끈을 당겨 기적을 울린다' },
    tension: '철길에 오리 가족 · 소 · 굴러온 호박이 나타난다. 제때 서면 손님이 되어 타고, 못 서면 기차가 스스로 끼익 서며 깃털이 날리고 고고 모자가 벗겨진다(나쁜 일은 없다)',
    says: [{ w: 'go', when: '멈춰 있던 기차가 움직이기 시작하는 순간' }, { w: 'stop', when: '달리던 기차가 서는 순간' }, { w: 'choo', when: '기적을 울릴 때' }, { w: 'duck', when: '오리를 만질 때' }, { w: 'train', when: '기차를 만질 때' }],
    asks: [{ say: 'Stop!', cue: '철길에 무언가 나타났다', want: 'speed=0', words: ['stop'] }, { say: 'Go!', cue: '철길이 비었고 손님이 다 탔다', want: 'speed>0', words: ['go'] }],
    finds: [
      { id: 'duckRide', who: 'gogo', do: '오리 가족 앞에서 선다', see: '오리들이 줄지어 건너다 막내가 기차에 올라타고 고고가 모자를 벗어 인사한다', auto: 'go,until:ducks,stop,step:5' },
      { id: 'lateStop', who: 'gogo', do: '오리 앞에서 서지 않는다', see: '기차가 스스로 끼익 서고 깃털이 날리고 고고 모자가 벗겨져 오리가 쓴다', auto: 'go,until:ducks,step:5' },
      { id: 'station', who: 'thing', do: '역 앞에 맞춰 선다', see: '문이 열리고 몬스터 손님이 짐을 들고 탄다(칸이 하나 늘어난다)', auto: 'go,until:station,stop,step:4' },
      { id: 'whistle', who: 'thing', do: '기적 끈을 누른다', see: '뿌우 — 전깃줄의 새들이 한꺼번에 날아오른다', auto: 'go,whistle,step:2' },
      { id: 'tunnel', who: 'gogo', do: '터널에 들어간다', see: '깜깜해지고 눈들만 반짝인다. 나오면 고고 얼굴이 검댕투성이', auto: 'go,until:tunnel,step:5' },
      { id: 'longStop', who: 'gogo', do: '오래 서 있는다', see: '고고가 내려 들꽃을 꺾어 기차에 꽂고, 나비가 따라 탄다', auto: 'stop,step:12' },
    ],
    gogo: ['달리면 모자를 잡고 바람에 더듬이가 뒤로 눕는다', '서면 몸이 앞으로 쏠렸다 돌아온다', '앞에 무언가 보이면 창밖으로 몸을 내밀고 가리킨다', '손님이 타면 모자를 벗어 인사한다', '터널에서 나와 검댕을 턴다', '가만두면 석탄을 한 삽 넣고 땀을 닦는다'],
    T: { SPEED: 2.4, ACCEL: 1.2, BRAKE: 2.8, SEE_AHEAD: 9, CUE_GAP: 18, SELF_STOP: 1.2 },
    models: ['작은 증기 기차와 칸 셋', '역', '들판 조각(되풀이해 잇는 땅)', '터널', '건널목', '오리 가족', '기관사 모자'], clips: ['pullLever', 'leanOut', 'tipHat'], sounds: ['칙칙폭폭(빠르기 따라)', '끼익', '기적', '꽥꽥', '종'], motion: null,
  },
  T2: {
    zone: 'train', title: '왼쪽? 오른쪽?', cell: 'L1-8-2', place: '갈림길 많은 숲과 강', time: '한낮', look: '#cfe9b8', view: '위에서 비스듬히 — 기차가 화면 아래에서 위로 가고 갈림길이 다가온다',
    verbs: ['갈 길 고르기'], easy: '화면의 왼쪽 반을 누르면 왼쪽 길, 오른쪽 반을 누르면 오른쪽 길',
    first: { already: '기차가 숲속 철길을 천천히 가고 있다. 앞에 길이 둘로 갈라지고, 왼쪽 멀리 폭포가, 오른쪽 멀리 풍선 들판이 보인다', show: '고고가 왼팔을 쭉 뻗는다 → 선로가 철컥 → "Left!" → 기차가 왼쪽으로 꺾여 폭포 아래를 지난다', hand: '다음 갈림길이 다가오고 고고가 양쪽을 번갈아 본다', ring: '오른쪽 길', tap: '왼쪽을 누르면 선로가 왼쪽으로 → "Left!" · 오른쪽을 누르면 → "Right!"', next: '길마다 다른 곳에 닿는다 — 가 보지 않은 길을 찾아간다' },
    tension: '갈림길이 다가오는 동안 정해야 한다. 안 정하면 놓인 대로 간다. 틀린 길은 없다 — 길마다 다른 일이 기다린다',
    says: [{ w: 'left', when: '선로가 왼쪽으로 바뀌는 순간' }, { w: 'right', when: '선로가 오른쪽으로 바뀌는 순간' }, { w: 'train', when: '기차를 만질 때' }, { w: 'apple', when: '사과밭 역에서 사과를 만질 때' }],
    asks: [{ say: 'Left!', cue: '갈림길이 보인다', want: 'switch=left', words: ['left'] }, { say: 'Right!', cue: '갈림길이 보인다', want: 'switch=right', words: ['right'] }],
    finds: [
      { id: 'waterfall', who: 'gogo', do: '폭포 길로 간다', see: '폭포 아래를 지나며 흠뻑 젖고 무지개가 뜬다. 고고가 몸을 턴다', auto: 'left,until:arrive,step:4' },
      { id: 'balloons', who: 'thing', do: '풍선 들판 길로 간다', see: '풍선들이 기차에 걸려 맨 뒤 칸이 둥실 떠오른다', auto: 'right,until:arrive,step:4' },
      { id: 'loop', who: 'gogo', do: '같은 쪽으로만 세 번 간다', see: '한 바퀴 돌아 제자리로 오고 고고 눈이 뱅글뱅글', auto: 'left,until:fork,left,until:fork,left,until:arrive,step:3' },
      { id: 'orchard', who: 'gogo', do: '왼쪽 → 오른쪽으로 간다', see: '사과밭 역 — 사과가 지붕에 통통 떨어지고 고고가 하나 받아먹는다', auto: 'left,until:fork,right,until:arrive,step:4' },
      { id: 'bridge', who: 'thing', do: '오른쪽 → 왼쪽으로 간다', see: '흔들다리 — 덜컹덜컹 판자가 실로폰 소리를 내고 물고기가 뛰어오른다', auto: 'right,until:fork,left,until:arrive,step:4' },
      { id: 'lastMoment', who: 'gogo', do: '갈림길 바로 앞에서 바꾼다', see: '기차가 휘청 꺾이고 손님들이 한쪽으로 쏠렸다 웃는다', auto: 'until:forkNear,right,step:3' },
    ],
    gogo: ['갈림길이 보이면 양쪽을 번갈아 본다', '꺾일 때 몸이 바깥으로 쏠린다', '처음 가는 길이면 눈이 커진다', '닿은 곳마다 다른 반응(젖음 · 올려다봄 · 받아먹음)', '같은 길을 또 가면 하품한다'],
    T: { SPEED: 1.8, FORK_SEE: 8, FORK_EVERY: 14, SWITCH: 0.25, ENDS: 6 },
    models: ['위에서 본 철길 조각(곧은 길 · 갈림길)', '폭포', '풍선 들판', '사과밭 역', '흔들다리', '선로 바꾸는 손잡이'], clips: ['pointLeft', 'pointRight'], sounds: ['철컥', '폭포', '풍선 뽁', '다리 실로폰'], motion: { camera: '팔을 왼쪽 · 오른쪽으로 뻗기', makes: ['left', 'right'] },
  },

  // ───────── 꼬마 탐정 마을 ─────────
  D1: {
    zone: 'detective', title: '어디 숨었지?', cell: 'L1-6-2 · L1-6-3', place: '고고의 다락방', time: '비 오는 오후(창에 빗줄기, 방 안은 노란 등불)', look: '#e9d2a6', view: '방 안 정면 — 침대 · 상자 · 탁자가 나란히',
    verbs: ['열고 들추기'], easy: '가구를 누르면 스스로 열리거나 들린다',
    first: { already: '태엽 장난감 쥐가 방을 뱅뱅 돌다가 상자 속으로 쏙 들어간다. 상자가 들썩거린다', show: '고고가 상자 뚜껑을 연다 → 쥐가 튀어나온다 → "In!" → 쥐가 달아나 침대 밑으로 들어가고 꼬리만 삐져나온다', hand: '고고가 침대 쪽을 가리키며 까치발을 든다', ring: '침대(꼬리가 보이는 곳)', tap: '상자를 누르면 뚜껑이 열린다 → "In!" · 침대를 누르면 이불이 들린다 → "Under!" · 탁자를 누르면 탁자 위가 환해진다 → "On!" — 쥐가 거기 있으면 튀어나와 다른 곳으로 달아난다', next: '꼬리 · 들썩임 · 발소리를 보고 어디 숨었는지 짐작한다. 서랍과 커튼도 열어 본다' },
    tension: '쥐가 계속 달아난다. 숨은 곳에서 꼬리가 삐져나오거나 상자가 들썩인다 — 볼까 말까, 찾을까 놓칠까',
    says: [{ w: 'in', when: '상자 · 서랍 안에서 무언가 나오는 순간' }, { w: 'on', when: '탁자 · 침대 위에서 찾는 순간' }, { w: 'under', when: '침대 · 탁자 밑에서 찾는 순간' }, { w: 'toy', when: '쥐를 만질 때' }, { w: 'box', when: '빈 상자를 만질 때' }, { w: 'bed', when: '빈 침대를 만질 때' }, { w: 'table', when: '빈 탁자를 만질 때' }, { w: 'peekaboo', when: '고고가 숨었다 나올 때' }],
    asks: [{ say: 'Under the bed!', thing: 'bed', want: 'open=bed.under', words: ['under', 'bed'] }, { say: 'In the box!', thing: 'box', want: 'open=box.in', words: ['in', 'box'] }, { say: 'On the table!', thing: 'table', want: 'open=table.on', words: ['on', 'table'] }, { say: 'On the bed!', thing: 'bed', want: 'open=bed.on', words: ['on', 'bed'] }, { say: 'Under the table!', thing: 'table', want: 'open=table.under', words: ['under', 'table'] }],
    finds: [
      { id: 'boxLegs', who: 'thing', do: '쥐가 든 상자를 오래 안 연다', see: '상자에 다리가 돋아 걸어 다닌다', auto: 'hide:box,step:9' },
      { id: 'sockSpring', who: 'gogo', do: '빈 서랍을 연다', see: '양말이 용수철처럼 튀어나와 고고 얼굴에 붙는다', auto: 'open:drawer,step:3' },
      { id: 'dustSneeze', who: 'gogo', do: '빈 침대 밑을 들춘다', see: '먼지 뭉치가 굴러 나오고 고고가 재채기한다', auto: 'hide:box,open:bed.under,step:3' },
      { id: 'gogoHides', who: 'gogo', do: '쥐를 세 번 찾는다', see: '이번엔 고고가 숨는다 — 더듬이만 삐져나온다. 찾으면 "Peekaboo!"', auto: 'find,find,find,step:4,findGogo,step:3' },
      { id: 'onTop', who: 'thing', do: '쥐가 탁자 위에 있을 때 탁자를 누른다', see: '쥐가 찻잔 속에 숨어 있다 — 찻잔이 덜그럭 걸어간다', auto: 'hide:table.on,open:table.on,step:3' },
      { id: 'curtain', who: 'gogo', do: '커튼을 연다', see: '번개가 번쩍 — 고고가 깜짝 놀라 이불 속으로 들어간다(Under)', auto: 'open:curtain,step:4' },
    ],
    gogo: ['쥐가 숨는 것을 눈으로 좇는다', '아이가 엉뚱한 데를 열면 고개를 젓지 않고 같이 들여다본다', '찾으면 두 팔을 번쩍', '쥐가 달아나면 따라가다 미끄러진다', '세 번 찾으면 제가 숨는다', '가만두면 침대 밑을 들여다보다 머리를 부딪친다'],
    T: { HIDE_SPOTS: 5, RUN: 1.1, CLUE_AFTER: 2, WIGGLE_EVERY: 3 },
    models: ['다락방(침대 · 상자 · 탁자 · 서랍장 · 커튼 달린 창)', '태엽 쥐', '찻잔', '양말'], clips: ['liftBlanket', 'openLid', 'tiptoe', 'peekOut'], sounds: ['태엽 째깍', '뚜껑 삐걱', '이불 펄럭', '빗소리', '번개'], motion: null,
  },
  D2: {
    zone: 'detective', title: '누구 발자국일까?', cell: 'L1-6-4 · L1-4-1', place: '눈 쌓인 밤 마당', time: '밤(손전등 빛만 환하다)', look: '#2c3a66', view: '위에서 비스듬히 — 넓은 눈밭, 손전등의 둥근 빛',
    verbs: ['빛을 비추기'], easy: '눈밭 아무 데나 누르면 손전등 빛이 그리로 간다',
    first: { already: '깜깜한 눈밭. 고고가 손전등을 들고 있고, 빛 속에 발자국 한 줄이 덤불 쪽으로 이어진다. 덤불에서 눈 두 개가 반짝인다', show: '고고가 빛으로 발자국을 따라간다 → "Look!" → 덤불을 비춘다 → 오리가 꽥 하고 튀어나온다 → "Find!" "Duck!"', hand: '새 발자국이 눈 위에 톡톡 찍히며 다른 쪽으로 이어진다. 고고가 손전등을 아이 쪽으로 내민다', ring: '새 발자국의 첫 자국', tap: '누른 곳으로 빛이 간다. 빛이 발자국 · 반짝이는 눈에 닿으면 → "Look!" · 숨은 동물에 닿으면 튀어나온다 → "Find!" + 그 이름', next: '빛을 끌어 발자국을 끝까지 따라가고, 발자국 모양으로 누구인지 미리 짐작한다' },
    tension: '어둠 속에서 눈이 반짝이고 덤불이 바스락거린다. 빛을 비추기 전에는 무엇인지 모른다',
    says: [{ w: 'look', when: '빛이 단서(발자국 · 반짝이는 눈 · 흔들리는 덤불)에 처음 닿는 순간' }, { w: 'find', when: '숨은 동물이 튀어나오는 순간' }, { w: 'duck', when: '오리를 찾았을 때 · 만질 때' }, { w: 'cat', when: '고양이를 찾았을 때 · 만질 때' }, { w: 'dog', when: '강아지를 찾았을 때 · 만질 때' }],
    asks: [{ say: 'Find the cat!', thing: 'cat', want: 'found=cat', words: ['find', 'cat'] }, { say: 'Find the dog!', thing: 'dog', want: 'found=dog', words: ['find', 'dog'] }, { say: 'Find the duck!', thing: 'duck', want: 'found=duck', words: ['find', 'duck'] }, { say: 'Look!', cue: '새 발자국이 찍혔다', want: 'light=clue', words: ['look'] }],
    finds: [
      { id: 'catPounce', who: 'thing', do: '고양이를 찾은 뒤 빛을 움직인다', see: '고양이가 빛 동그라미를 잡으려고 덮친다. 빛을 따라 뱅뱅 돈다', auto: 'light:cat,step:2,sweep,step:4' },
      { id: 'pondDuck', who: 'gogo', do: '물갈퀴 발자국을 따라 연못까지 간다', see: '얼음 구멍에서 오리가 퐁 솟고 고고가 뒤로 벌렁 넘어진다', auto: 'follow:duck,step:4' },
      { id: 'dogDig', who: 'thing', do: '강아지를 찾는다', see: '눈을 파헤쳐 뼈다귀를 꺼내고 눈을 고고에게 뒤집어씌운다', auto: 'follow:dog,step:5' },
      { id: 'owl', who: 'thing', do: '나무 위를 비춘다', see: '부엉이가 눈을 끔벅하고 고개를 한 바퀴 돌린다', auto: 'light:tree,step:3' },
      { id: 'snowmanHat', who: 'gogo', do: '눈사람을 비춘다', see: '눈사람이 고고의 모자를 쓰고 있다 — 고고가 제 머리를 더듬는다', auto: 'light:snowman,step:3' },
      { id: 'fireflies', who: 'gogo', do: '빛을 한곳에 오래 둔다', see: '반딧불이 모여들어 빛이 커지고, 고고가 잡으려 폴짝거린다', auto: 'light:empty,step:8' },
    ],
    gogo: ['빛이 가는 쪽으로 손전등을 든 팔이 따라간다', '덤불이 바스락거리면 움찔한다', '찾으면 깜짝 놀랐다 웃는다', '동물마다 다른 반응(넘어짐 · 눈 뒤집어씀 · 쓰다듬음)', '가만두면 제 그림자를 보고 놀란다'],
    T: { LIGHT_R: 1.3, FOLLOW: 9, PRINT_GAP: 0.55, FOUND_PAD: 0.8, ANIMALS: 3 },
    models: ['눈밭 마당(덤불 · 나무 · 연못 · 개집 · 눈사람)', '손전등', '오리 · 고양이 · 강아지(둥근 몸 — 고고와 같은 솜씨로)', '부엉이', '발자국 세 가지'], clips: ['holdLight', 'flinch', 'fallBack'], sounds: ['눈 밟는 뽀드득', '바스락', '꽥 · 야옹 · 멍', '부엉', '밤바람'], motion: null,
  },

  // ───────── 음악 광장 ─────────
  M1: {
    zone: 'music', title: '빠르게 느리게', cell: 'L1-7-2', place: '회전목마가 있는 광장', time: '해 질 녘(등불이 켜지기 시작)', look: '#f4b98a', view: '광장 정면 — 가운데 큰 북, 뒤에 회전목마',
    verbs: ['박자를 두드리기'], easy: '큰 북을 누르기만 하면 된다 — 누르는 빠르기가 음악의 빠르기',
    first: { already: '회전목마가 천천히 돌고 오르골 소리가 난다. 몬스터 셋이 박자에 맞춰 까딱거린다', show: '고고가 북을 빠르게 두드린다 → 음악과 회전목마와 춤이 다 빨라진다 → "Fast!" · 그러다 천천히 두드린다 → 다 느려진다 → "Slow!"', hand: '고고가 북채를 북 위에 올려놓고 물러선다. 북이 숨 쉬듯 부푼다', ring: '큰 북', tap: '북을 빠르게 누르면 모든 것이 빨라진다 → "Fast!" · 천천히 누르면 느려진다 → "Slow!"', next: '작은 북 · 심벌즈 · 종도 두드려 내 박자를 만든다' },
    tension: '손을 멈추면 음악이 늘어지다 멈추고 모두가 그 자세로 얼어붙는다. 아주 빠르면 회전목마가 뜰 듯 말 듯',
    says: [{ w: 'fast', when: '두드리는 빠르기가 분당 150 을 넘는 순간' }, { w: 'slow', when: '분당 70 아래로 내려가는 순간' }, { w: 'drum', when: '북을 처음 누를 때(이름)' }, { w: 'bell', when: '종을 누를 때' }, { w: 'hooray', when: '회전목마가 날아오를 때' }],
    asks: [{ say: 'Fast!', thing: 'drum', want: 'tempo>=150', words: ['fast'] }, { say: 'Slow!', thing: 'drum', want: 'tempo<=70', words: ['slow'] }, { say: 'Fast drum!', thing: 'drum', want: 'tempo>=150', words: ['fast', 'drum'] }, { say: 'Slow drum!', thing: 'drum', want: 'tempo<=70', words: ['slow', 'drum'] }],
    finds: [
      { id: 'liftOff', who: 'thing', do: '아주 빠르게 오래 두드린다', see: '회전목마의 동물들이 줄을 끊고 하늘로 날아올라 광장을 한 바퀴 돈다', auto: 'beat:200:6,step:4' },
      { id: 'tangle', who: 'gogo', do: '빠르게 두드린다', see: '고고가 따라 추다 다리가 꼬여 넘어진다', auto: 'beat:170:4,step:3' },
      { id: 'slowmo', who: 'gogo', do: '아주 천천히 두드린다', see: '모두가 느린 화면처럼 움직이고 달팽이가 무대를 가로지르며 고고가 하품한다', auto: 'beat:40:8,step:3' },
      { id: 'freeze', who: 'gogo', do: '두드리다 멈춘다', see: '음악이 늘어지다 멈추고 모두 그 자세로 얼어붙는다. 고고만 눈을 굴려 아이를 본다', auto: 'beat:120:3,step:5' },
      { id: 'jolt', who: 'thing', do: '빠르게 치다 갑자기 느리게 친다', see: '회전목마가 덜컹 — 탄 몬스터들이 앞으로 쏠렸다 웃는다', auto: 'beat:180:3,beat:50:3,step:2' },
      { id: 'lamps', who: 'thing', do: '종을 박자에 맞춰 누른다', see: '광장의 등불이 하나씩 켜지고 다 켜지면 밤하늘에 별이 뜬다', auto: 'bell:8,step:3' },
    ],
    gogo: ['박자에 맞춰 몸을 흔든다(빠르기를 따라간다)', '빨라지면 눈이 커지고 발이 바빠진다', '느려지면 눈꺼풀이 내려온다', '멈추면 얼어붙은 채 눈만 굴린다', '다리가 꼬여 넘어져도 누워서 발로 박자를 탄다', '가만두면 혼자 북을 톡톡 쳐 본다'],
    T: { FAST_AT: 150, SLOW_AT: 70, REARM: 15, WINDOW: 4, FADE: 2.5, LIFT_AT: 190, LIFT_HOLD: 5 },
    models: ['광장과 무대', '회전목마(동물 넷)', '큰 북 · 작은 북 · 심벌즈 · 종', '등불 줄'], clips: ['drumHit', 'groove', 'tangleFall', 'yawn'], sounds: ['오르골 가락(빠르기를 바꿀 수 있게 음표로)', '북', '심벌즈', '종', '회전목마 삐걱'], motion: { camera: '손뼉이나 팔 흔드는 빠르기', makes: ['fast', 'slow'] },
  },
  M2: {
    zone: 'music', title: '쉿! 거인이 자요', cell: 'L1-7-3', place: '잠든 거인의 언덕', time: '별이 뜬 한밤', look: '#3d3470', view: '언덕 정면 — 화면 가득 누워 자는 거인, 그 배 위와 둘레에 악기',
    verbs: ['큰 소리 · 작은 소리 내기'], easy: '큰 나팔을 누르면 큰 소리, 작은 종을 누르면 작은 소리',
    first: { already: '산만 한 거인이 코를 골며 잔다. 숨 쉴 때마다 배가 오르내리고 그 위의 고고가 같이 오르내린다. 코에서 방울이 부푼다', show: '고고가 작은 종을 친다 → 딩 → "Quiet!" → 거인이 미소 짓는다 · 고고가 큰 나팔을 분다 → 빠앙 → "Loud!" → 거인이 움찔, 눈 한쪽이 반쯤 떠지고 땅이 흔들린다 → 고고가 얼어붙는다 → 거인이 다시 잠든다', hand: '고고가 살금살금 물러나 나팔과 종을 번갈아 본다', ring: '작은 종', tap: '큰 나팔을 누르면 → "Loud!" 거인이 움찔한다 · 작은 종을 누르면 → "Quiet!" 거인이 더 깊이 잠든다', next: '큰 소리를 이어 내면 거인이 깬다. 작은 소리로 자장가를 이어 가면 거인이 둥실 뜬다. 마이크를 켜면 내 목소리로도' },
    tension: '큰 소리를 낼 때마다 거인의 눈꺼풀이 조금씩 열린다. 깰까 말까 — 깨도 나쁜 일은 없다(하품 바람에 다 날아갔다가 거인이 같이 논다)',
    says: [{ w: 'loud', when: '큰 소리가 나는 순간(나팔 · 큰 북 · 큰 목소리)' }, { w: 'quiet', when: '작은 소리가 나는 순간(종 · 속삭임)' }, { w: 'shh', when: '거인이 움찔할 때 고고가' }, { w: 'horn', when: '나팔을 처음 누를 때(이름)' }, { w: 'bell', when: '종을 처음 누를 때(이름)' }, { w: 'hello', when: '거인이 깨어 인사할 때' }],
    asks: [{ say: 'Quiet!', thing: 'bell', want: 'sound=quiet', words: ['quiet'], need: 'giant.stir>=2' }, { say: 'Loud!', thing: 'horn', want: 'sound=loud', words: ['loud'], need: 'giant.awake' }, { say: 'Quiet bell!', thing: 'bell', want: 'sound=quiet', words: ['quiet', 'bell'] }, { say: 'Loud horn!', thing: 'horn', want: 'sound=loud', words: ['loud', 'horn'] }],
    finds: [
      { id: 'wakeUp', who: 'gogo', do: '큰 소리를 세 번 잇달아 낸다', see: '거인이 깨어 하품한다 — 하품 바람에 고고와 악기가 다 날아갔다가, 거인이 손바닥으로 받아 "Hello!"', auto: 'loud,loud,loud,step:7' },
      { id: 'floatSleep', who: 'thing', do: '작은 소리를 여섯 번 잇는다', see: '거인이 깊이 잠들어 둥실 떠오르고 코 방울이 풍선만 해진다', auto: 'quiet,quiet,quiet,quiet,quiet,quiet,step:4' },
      { id: 'bubblePop', who: 'gogo', do: '코 방울이 클 때 큰 소리를 낸다', see: '방울이 팡 터지고 고고가 뒤로 굴러 거인 배꼽에 빠진다', auto: 'quiet,quiet,quiet,loud,step:4' },
      { id: 'giantBand', who: 'gogo', do: '거인이 깬 뒤 큰 소리를 낸다', see: '거인이 손가락으로 산을 북처럼 두드리고 고고가 그 위에서 춤춘다', auto: 'loud,loud,loud,step:7,loud,step:4' },
      { id: 'toeTap', who: 'thing', do: '큰 소리와 작은 소리를 번갈아 낸다', see: '자는 거인의 발가락이 박자를 탄다', auto: 'loud,quiet,loud,quiet,step:3' },
      { id: 'birds', who: 'thing', do: '거인 머리의 새 둥지 쪽을 누른다', see: '새들이 깨어 작은 소리로 지저귀고 거인이 잠결에 따라 흥얼거린다', auto: 'tap:nest,step:4' },
    ],
    gogo: ['거인의 배를 타고 오르내린다', '큰 소리가 나면 제 입을 막고 얼어붙는다("Shh!")', '거인이 움찔하면 까치발로 물러난다', '작은 소리에는 같이 스르르 졸린다', '거인이 깨면 날아갔다 손바닥에 내려앉아 인사한다', '가만두면 거인 코 방울을 건드려 본다'],
    T: { STIR_STEP: 1, WAKE_AT: 3, CALM_STEP: 1, DEEP_AT: 6, STIR_BACK: 8, SHAKE: 0.08, MIC: { loud: 0.5, quiet: 0.12 } },
    models: ['누워 자는 거인(고고 뼈대를 키워 다른 몸으로 — 얼굴 · 배 · 손 · 발)', '언덕과 별 하늘', '큰 나팔 · 작은 종 · 큰 북 · 풀피리', '새 둥지'], clips: ['coverMouth', 'tiptoeBack', 'blownAway', 'drowse'], sounds: ['코 고는 소리(숨에 맞춰)', '나팔', '종', '땅 울림', '하품 바람', '새소리'], motion: { camera: null, mic: '목소리 크기(알아듣기 아님 — 크기만)', makes: ['loud', 'quiet'] },
  },

  // ───────── 농장 운동장 ─────────
  B1: {
    zone: 'field', title: '폴짝! 달려!', cell: 'L1-4-4', place: '농장 울타리 길', time: '바람 부는 오전', look: '#a9d98f', view: '옆에서 — 고고가 왼쪽에서 오른쪽으로 가고 길이 흘러간다. 토끼가 옆에서 같이 간다',
    verbs: ['뛰고 달리게 하기'], easy: '고고를 누르면 뛴다 · 길 앞쪽을 누르면 거기까지 달린다 · 가만두면 걷는다',
    first: { already: '고고가 울타리 길을 걷고 있다 → "Walk!" 토끼가 옆에서 깡충깡충 따라온다. 앞에 낮은 울타리가 다가온다', show: '토끼가 울타리를 폴짝 넘는다 → 고고가 따라 넘는다 → "Jump!" · 토끼가 앞서 달려 나간다 → 고고가 달린다 → "Run!"', hand: '고고가 다시 걸으며 아이를 본다. 다음 울타리가 다가온다', ring: '고고', tap: '고고를 누르면 뛴다 → "Jump!" · 길 앞쪽을 누르면 달린다 → "Run!" · 손을 떼고 있으면 걷는다 → "Walk!"', next: '카메라를 켜면 내가 뛰고 팔을 흔드는 대로 고고가 움직인다' },
    tension: '울타리 · 웅덩이 · 굴러오는 건초가 다가온다. 안 뛰면 걸려서 데굴 구르거나 첨벙 빠진다(웃긴 일 — 바로 일어나 간다). 토끼가 자꾸 앞서간다',
    says: [{ w: 'jump', when: '고고의 발이 땅에서 떨어지는 순간' }, { w: 'run', when: '걷다가 달리기 시작하는 순간' }, { w: 'walk', when: '달리다 걷기 시작하는 순간 · 들어갔을 때 한 번' }, { w: 'rabbit', when: '토끼를 만질 때' }],
    asks: [{ say: 'Jump!', cue: '울타리가 다가온다', want: 'air=1', words: ['jump'] }, { say: 'Run!', cue: '토끼가 앞서 달린다', want: 'gait=run', words: ['run'] }, { say: 'Walk!', cue: '오리 가족이 앞에서 뒤뚱뒤뚱 간다', want: 'gait=walk', words: ['walk'] }],
    finds: [
      { id: 'tumble', who: 'gogo', do: '울타리에서 안 뛴다', see: '걸려서 앞으로 데굴데굴 세 바퀴 구르고 건초 더미에 꽂힌다. 더듬이만 나온다', auto: 'until:fence,step:5' },
      { id: 'puddle', who: 'gogo', do: '웅덩이에서 안 뛴다', see: '첨벙 — 진흙투성이가 되어 몸을 털고, 토끼가 깔깔 웃다 저도 빠진다', auto: 'until:puddle,step:5' },
      { id: 'bigJump', who: 'gogo', do: '달리다가 뛴다', see: '훨씬 멀리 높이 뛰어 헛간 지붕의 풍향계를 건드린다', auto: 'run,step:2,jump,step:3' },
      { id: 'race', who: 'thing', do: '토끼를 따라잡는다', see: '토끼가 깜짝 놀라 귀를 접고 더 빨리 달리다 제 발에 걸려 구른다', auto: 'run,step:8' },
      { id: 'duckLine', who: 'gogo', do: '오리 가족 뒤에서 걷는다', see: '고고가 오리 걸음을 흉내 내며 맨 뒤에 붙고, 오리들이 돌아보며 꽥 한다', auto: 'until:ducks,walk,step:6' },
      { id: 'hayRoll', who: 'thing', do: '굴러오는 건초를 뛰어넘는다', see: '건초가 뒤의 토끼를 싣고 굴러가고 토끼가 그 위에서 통통 뛴다', auto: 'until:hay,jump,step:4' },
    ],
    gogo: ['걸을 때 팔을 흔들고 두리번거린다', '달리면 몸이 앞으로 기울고 더듬이가 뒤로 눕는다', '뛸 때 무릎을 굽혔다 편다(내려앉으며 납작해졌다 펴진다)', '걸려 넘어지면 바로 일어나 머쓱하게 웃는다', '토끼가 앞서면 볼을 부풀린다', '가만두면 길가 꽃 냄새를 맡는다'],
    T: { WALK: 1.0, RUN: 2.6, JUMP_V: 5.2, RUN_JUMP: 1.5, SEE_AHEAD: 7, OBSTACLE_EVERY: 9, CAM: { jump: '어깨가 화면 높이의 6% 넘게 솟았다 내려옴', run: '팔 흔들기 초당 3번 넘게', walk: '그보다 느리게' } },
    models: ['울타리 길 조각(되풀이해 잇는 땅 · 헛간 · 풍차)', '낮은 울타리 · 웅덩이 · 건초 덩이', '토끼(둥근 몸 · 긴 귀)', '오리 가족(기차의 것)'], clips: ['run', 'jumpOver', 'tumbleRoll', 'waddle', 'puff'], sounds: ['발소리(빠르기 따라)', '폴짝', '첨벙', '데굴', '바람'], motion: { camera: '제자리 뛰기 · 팔 빨리 흔들기 · 천천히 흔들기', makes: ['jump', 'run', 'walk'] },
  },
  B2: {
    zone: 'field', title: '따라 해 봐!', cell: 'L1-7-1', place: '헛간 무도회', time: '등불 켠 저녁', look: '#c98a5a', view: '헛간 안 정면 — 고고가 가운데, 동물들이 반원으로 둘러서서 아이를 본다',
    verbs: ['손뼉 치고 춤추게 하기'], easy: '고고의 손을 누르면 손뼉 · 고고의 발밑 마루를 누르면 춤',
    first: { already: '헛간에 등불이 걸려 있고 몬스터 악단이 가락을 튼다. 고고와 동물들(소 · 닭 · 돼지)이 박자에 맞춰 까딱거리며 아이 쪽을 보고 기다린다', show: '고고가 손뼉을 친다 → "Clap!" → 동물들이 따라 친다(소는 발굽으로 쿵, 닭은 날개로 파닥) · 고고가 빙글 돈다 → "Dance!" → 모두 따라 춘다', hand: '고고가 두 손을 아이 쪽으로 내밀고 흔든다', ring: '고고의 손', tap: '고고의 손을 누르면 손뼉 → "Clap!" 모두 따라 친다 · 마루를 누르면 춤 → "Dance!" 모두 따라 춘다', next: '카메라를 켜면 내가 손뼉 치고 몸을 흔드는 대로 모두가 따라 한다 — 내가 대장이다' },
    tension: '아이가 멈추면 모두 멈추고 아이를 빤히 본다. 동물마다 따라 하는 솜씨가 달라서 누가 넘어질지 모른다',
    says: [{ w: 'clap', when: '손뼉이 마주치는 순간' }, { w: 'dance', when: '춤이 시작되는 순간' }, { w: 'hooray', when: '거울 공이 내려올 때' }],
    asks: [{ say: 'Clap!', thing: 'gogo', want: 'did=clap', words: ['clap'] }, { say: 'Dance!', thing: 'gogo', want: 'did=dance', words: ['dance'] }, { say: 'Clap, Gogo!', thing: 'gogo', want: 'did=clap', words: ['clap', 'gogo'] }, { say: 'Dance, Gogo!', thing: 'gogo', want: 'did=dance', words: ['dance', 'gogo'] }],
    finds: [
      { id: 'mirrorBall', who: 'thing', do: '오래 춤춘다', see: '지붕에서 거울 공이 내려오고 빛 점이 헛간을 돈다', auto: 'dance:6,step:3' },
      { id: 'hayPop', who: 'thing', do: '손뼉을 빠르게 세 번 친다', see: '건초 더미가 폭죽처럼 팡 터져 지푸라기가 눈처럼 내린다', auto: 'clap,clap,clap,step:3' },
      { id: 'cowFall', who: 'thing', do: '춤을 춘다', see: '소가 빙글 돌다 엉덩방아를 찧고 헛간이 쿵 울린다', auto: 'dance:3,step:3' },
      { id: 'eggClap', who: 'thing', do: '손뼉을 친다', see: '닭이 깜짝 놀라 알을 낳고 제가 더 놀란다', auto: 'clap,step:3' },
      { id: 'stare', who: 'gogo', do: '하다가 멈춘다', see: '모두 그 자세로 멈춰 아이를 빤히 본다. 고고가 한쪽 눈썹을 올린다', auto: 'dance:2,step:6' },
      { id: 'pigWake', who: 'gogo', do: '자는 돼지 가까이에서 손뼉을 친다', see: '돼지가 벌떡 일어나 잠결에 제일 신나게 춘다. 고고가 따라 하다 꼬인다', auto: 'clap,clap,step:5' },
    ],
    gogo: ['아이 쪽을 보고 기다린다(손을 내밀고)', '손뼉을 치면 더듬이가 통통 튄다', '춤은 세 가지를 돌려 가며 춘다(빙글 · 좌우 · 폴짝)', '동물이 넘어지면 달려가 일으켜 준다', '멈추면 눈썹을 올리고 기다린다', '가만두면 혼자 스텝을 연습하다 들킨 듯 멈춘다'],
    T: { CLAP_GAP: 0.25, FAST_CLAPS: 3, DANCE_HOLD: 6, FOLLOW_LAG: [0.15, 0.3, 0.5], CAM: { clap: '두 손목이 어깨너비의 30% 안으로 모였다 벌어짐', dance: '어깨 가운데가 좌우로 화면 너비의 5% 넘게 두 번 오감' } },
    models: ['헛간 안(등불 줄 · 건초 더미 · 거울 공)', '소 · 닭 · 돼지(둥근 몸)', '몬스터 악단(식당의 셋)'], clips: ['clap', 'spin', 'sway', 'hopDance', 'helpUp'], sounds: ['헛간 춤곡', '손뼉', '발굽 쿵', '파닥', '꼬끼오'], motion: { camera: '손뼉 · 몸 좌우로 흔들기', makes: ['clap', 'dance'] },
  },
};

// 만드는 차례: 구역마다 하나씩 먼저(네 가지 맛을 골고루 보고 준호가 판정) → 나머지 넷
const bundles = [
  { id: '7-0', title: '공통 — 흘러가는 길 · 부탁의 짧은 도움', does: 'engine/track.js(되풀이해 잇는 땅 · 다가오는 것) · ask.js 에 cue(세상이 먼저 일을 내는 부탁 · cueHints) · 마을에 새 집 넷', done: '연구소 · 식당 · 첫 접속의 자동 확인이 전과 같다' },
  { id: '7-1', title: '맛보기 넷', does: 'T1 출발! 멈춰! · D1 어디 숨었지? · M1 빠르게 느리게 · B1 폴짝! 달려!', done: '활동마다: enter,step:4 에서 해 보이기 + 낱말 · tapRing 한 번으로 핵심 낱말 · 누르기만으로 핵심 낱말 전부 · 발견 거리 여섯 전부', stop: '✋ 준호가 넷을 만져 보고 판정한 뒤 7-2 로' },
  { id: '7-2', title: '나머지 넷', does: 'T2 왼쪽? 오른쪽? · D2 누구 발자국일까? · M2 쉿! 거인이 자요 · B2 따라 해 봐!', done: '7-1 과 같은 끝 조건' },
  { id: '7-3', title: '몸으로 · 목소리로', does: '카메라(B1 · B2 · T2 · M1)와 마이크(M2) — 켜지 않아도 전부 된다', done: '가짜 카메라 입력으로 낱말이 나온다 · 카메라 없이도 발견 거리 전부' },
];

export const ZONES = { version: 1, taken, words, cueHints, zones, acts, bundles };
export default ZONES;
