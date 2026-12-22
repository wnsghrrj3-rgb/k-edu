// 길잡이의 표. 화면의 글 · 말소리 · 그림 자리는 모두 여기서 온다(설계 v1 · handoff special/특별한수업_길잡이_설계_v1.md).
// 말소리 파일의 목록은 tools/lines.mjs 가 이 파일을 읽어 voice/lines.json 으로 만든다. 글을 바꾸면 그것을 다시 돌린다.

// ── 말해요: 카드 스무 장(판에서의 차례 그대로) · 묶음(색 띠)
export const GROUPS = {
  want: { name: '바람', color: '#2F6FD0' },
  body: { name: '몸', color: '#2E9457' },
  around: { name: '둘레', color: '#E0A915' },
  heart: { name: '마음', color: '#DB6A97' },
};
// care = 돌보는 사람 한 줄(설계 4.4). breathe = 한 줄 끝의 「숨 쉬어요 열기」
export const CARDS = [
  { key: 'help', w: '도와주세요', g: 'want', care: '무엇을 도울지 물어보고, 바로 도와주세요' },
  { key: 'stop', w: '그만', g: 'want', care: '하던 것을 멈춰 주세요. 멈춘 뒤에 까닭을 살펴요' },
  { key: 'rest', w: '쉬고 싶어요', g: 'want', care: '조용한 곳에서 잠깐 쉬게 해 주세요', breathe: true },
  { key: 'give', w: '주세요', g: 'want', care: '무엇인지 가리켜 보게 해 주세요' },
  { key: 'more', w: '더', g: 'want', care: '조금 더 주거나, 「한 번 더 하고 끝」을 알려 주세요' },
  { key: 'home', w: '집에 가요', g: 'want', care: '얼마나 남았는지 「지금-다음」으로 보여 주세요', next: true },
  { key: 'hurt', w: '아파요', g: 'body', care: '어디가 아픈지 몸 그림에서 같이 짚어 보세요' },
  { key: 'toilet', w: '화장실', g: 'body', care: '바로 화장실로 가요' },
  { key: 'hungry', w: '배고파요', g: 'body', care: '먹을 것 · 마실 것을 주거나, 언제 먹는지 보여 주세요' },
  { key: 'thirsty', w: '목말라요', g: 'body', care: '먹을 것 · 마실 것을 주거나, 언제 먹는지 보여 주세요' },
  { key: 'sleepy', w: '졸려요', g: 'body', care: '쉴 수 있는지 살펴 주세요' },
  { key: 'loud', w: '시끄러워요', g: 'around', care: '조용한 곳으로 옮기거나 귀를 덮어 주세요' },
  { key: 'bright', w: '너무 밝아요', g: 'around', care: '그늘이나 어두운 쪽으로 옮겨 주세요' },
  { key: 'hot', w: '더워요', g: 'around', care: '옷을 벗기거나 입혀 주세요' },
  { key: 'cold', w: '추워요', g: 'around', care: '옷을 벗기거나 입혀 주세요' },
  { key: 'good', w: '좋아요', g: 'heart', care: '「좋구나」 하고 같이 말해 주세요' },
  { key: 'bad', w: '싫어요', g: 'heart', care: '「싫구나」 하고 받아 주세요. 바꿀 수 있으면 바꿔 주세요' },
  { key: 'scared', w: '무서워요', g: 'heart', care: '곁에 있어 주세요. 무엇이 무서운지 가리켜 보게 해요' },
  { key: 'angry', w: '화나요', g: 'heart', care: '「화났구나」 하고 받아 주세요. 가라앉을 때까지 기다려요', breathe: true },
  { key: 'sad', w: '속상해요', g: 'heart', care: '「속상하구나」 하고 받아 주세요. 가라앉을 때까지 기다려요', breathe: true },
];
export const CARD = Object.fromEntries(CARDS.map((c) => [c.key, c]));
// 말소리: 낱말 끝에 마침표(「아파요.」). 「그만」「더」처럼 짧은 말도 같은 꼴
export const sayOf = (c) => c.w + '.';

// 단계 셋(설계 4.2). 처음 값
export const STAGE0 = 2;
export const TWO0 = ['good', 'bad'];
export const SIX0 = ['help', 'stop', 'toilet', 'hurt', 'good', 'bad'];
export const STAGES = [
  null,
  { n: 1, name: '두 장', who: '그림을 눌러 말하는 것이 처음인 아이' },
  { n: 2, name: '여섯 장', who: '몇 장을 가려 쓰는 아이' },
  { n: 3, name: '스무 장', who: '여러 장에서 찾을 수 있는 아이' },
];

// ── 아파요: 몸 일곱 곳(설계 4.3). say = 아이 목소리 · mark = 병원에 보여 주기의 글
export const BODY = [
  { key: 'head', w: '머리', say: '머리가 아파요.', mark: '머리를' },
  { key: 'ear', w: '귀', say: '귀가 아파요.', mark: '귀를' },
  { key: 'mouth', w: '입과 이', say: '이가 아파요.', mark: '입과 이를' },
  { key: 'neck', w: '목', say: '목이 아파요.', mark: '목을' },
  { key: 'tummy', w: '배', say: '배가 아파요.', mark: '배를' },
  { key: 'arm', w: '팔', say: '팔이 아파요.', mark: '팔을' },
  { key: 'leg', w: '다리', say: '다리가 아파요.', mark: '다리를' },
];

// ── 지금-다음 · 기다려요: 하는 것 · 가는 곳 카드(설계 5장). img = 지금 있는 카드 그림(special/cards/img). 없는 것은 글자 카드
export const NEXTS = [
  { key: 'n_home', w: '집' },
  { key: 'n_car', w: '차' },
  { key: 'n_bus', w: '버스', img: '../cards/img/bus.jpg' },
  { key: 'n_clinic', w: '병원', img: '../cards/img/clinic.jpg' },
  { key: 'n_haircut', w: '미용실', img: '../cards/img/haircut.jpg' },
  { key: 'n_store', w: '가게', img: '../cards/img/store.jpg' },
  { key: 'n_food', w: '식당' },
  { key: 'n_play', w: '놀이터' },
  { key: 'n_school', w: '학교', img: '../cards/img/arrive.jpg' },
  { key: 'n_meal', w: '밥', img: '../cards/img/lunch.jpg' },
  { key: 'n_snack', w: '간식' },
  { key: 'n_wash', w: '씻기', img: '../cards/img/wash.jpg' },
  { key: 'n_dress', w: '옷 입기' },
  { key: 'n_brush', w: '양치', img: '../cards/img/brush.jpg' },
  { key: 'n_sleep', w: '잠' },
  { key: 'n_fav', w: '좋아하는 것' },
];
export const NEXT = Object.fromEntries(NEXTS.map((c) => [c.key, c]));
export const nextSay = (c) => `다음은 ${c.w}.`;
export const WAIT_MIN = [1, 3, 5, 10];

// ── 미리 봐요: 곳 넷(설계 7장). 그림은 지금 있는 장면에서 찍은 것을 줄여 img/look/ 에 둔 것(tools/look_img.sh)
export const END_LINE = '다 했어요. 집에 가요.';
export const PLACES = [
  { key: 'clinic', w: '병원', scene: '../scenes/clinic/',
    pages: [['clinic_1', '접수대에서 이름을 말해요.'], ['clinic_2', '앞의 친구가 끝날 때까지 기다려요.'], ['clinic_3', '의자에 앉아요.'], ['clinic_4', '선생님이 청진기로 숨소리를 들어요.'], ['clinic_5', '「아」 하고 입을 벌려요.'], ['clinic_6', END_LINE]],
    home: [['clinic_h1', '청진기', '손바닥을 가슴에 살짝 대 보아요. 「조금 차가워요」 하고 말해 줘요.'], ['clinic_h2', '입 벌리기', '거울 앞에서 「아」 하고 입을 크게 벌려 보아요.'], ['clinic_h3', '체온계', '귀에 체온계를 대는 흉내를 내 보아요. 「삑」 하면 끝이에요.']] },
  { key: 'haircut', w: '미용실', scene: '../scenes/haircut/',
    pages: [['haircut_1', '「안녕하세요」 하고 들어가요.'], ['haircut_2', '소파에서 차례를 기다려요.'], ['haircut_3', '큰 의자에 앉아 가운을 둘러요.'], ['haircut_4', '물을 칙칙 뿌려요.'], ['haircut_5', '가위로 싹둑싹둑 잘라요.'], ['haircut_6', END_LINE]],
    home: [['haircut_h1', '가운 두르기', '큰 수건을 어깨에 둘러 보아요.'], ['haircut_h2', '물 뿌리기', '분무기로 머리에 물을 칙칙 뿌려 보아요.'], ['haircut_h3', '윙 소리', '전동 칫솔처럼 윙 소리 나는 것을 귀 옆에서 들어 보아요.']] },
  { key: 'store', w: '가게', scene: '../scenes/store/',
    pages: [['store_1', '문을 열고 들어가요.'], ['store_2', '우유를 찾아서 하나 집어요.'], ['store_3', '줄 끝에 서서 기다려요.'], ['store_4', '계산대에 올려놓아요.'], ['store_5', '카드를 내고 인사해요.'], ['store_6', END_LINE]],
    home: [['store_h1', '물건 하나 집기', '장바구니에 물건 하나를 골라 담아 보아요.'], ['store_h2', '줄 서기', '식구들과 줄 서기 놀이를 해 보아요. 앞사람 뒤에 서요.'], ['store_h3', '카드 내기', '카드를 건네고 「감사합니다」 해 보아요.']] },
  { key: 'bus', w: '버스', scene: '../scenes/bus/',
    pages: [['bus_1', '노란 선 뒤에서 손을 잡고 기다려요.'], ['bus_2', '버스가 멈추면 타요.'], ['bus_3', '카드를 대요. 삑.'], ['bus_4', '자리에 앉아서 가요.'], ['bus_5', '벨을 한 번 누르고, 멈추면 내려요.'], ['bus_6', END_LINE]],
    home: [['bus_h1', '번호 견주기', '종이에 번호를 크게 적어 같은 번호 찾기 놀이를 해 보아요.'], ['bus_h2', '카드 대기', '카드를 책에 대고 「삑」 해 보아요.'], ['bus_h3', '벨 한 번', '초인종을 한 번만 누르고 기다려 보아요.']] },
  { key: 'crossing', w: '길 건너기', scene: '../scenes/crossing/',
    pages: [['crossing_1', '노란 줄 앞에 멈춰요.'], ['crossing_2', '빨간 불이에요. 기다려요.'], ['crossing_3', '초록 불이 켜졌어요.'], ['crossing_4', '왼쪽, 오른쪽을 봐요.'], ['crossing_5', '손을 들고 건너요.'], ['crossing_6', END_LINE]],
    home: [['crossing_h1', '멈춰 서기', '집 앞에서 「멈춰」 하면 딱 서 보아요.'], ['crossing_h2', '신호등 보기', '빨간 종이 · 초록 종이로 신호등 놀이를 해 보아요.'], ['crossing_h3', '손 잡고 걷기', '손을 꼭 잡고 걸어 보아요.']] },
];
export const LOOK_SEC = 5;      // 저절로 넘길 때 한 장에 5초
export const MY_MAX = 6;        // 우리 동네 사진은 여섯 장까지

// ── 안전(설계 8장)
export const SAFE = [
  { key: 's_stop', w: '멈춰', say: '멈춰.' },
  { key: 's_wait', w: '기다려', say: '기다려.' },
  { key: 's_hand', w: '손 잡아요', say: '손 잡아요.' },
];
export const CONTACT_MSG0 = '말로 하기 어려워요. 천천히 말해 주세요.';

// ── 찾아요(설계 9장)
export const FIND = [
  { key: 'road', w: '길', items: ['신호등', '횡단보도', '버스', '나무', '강아지'] },
  { key: 'store', w: '가게', items: ['우유', '사과', '빵', '계산대'] },
  { key: 'clinic', w: '병원', items: ['의자', '시계', '문', '화분'] },
  { key: 'bus', w: '버스', items: ['정류장', '창문', '손잡이', '내리는 벨', '카드 대는 곳'] },
];
export const findSay = (w) => `${w} 찾아요.`;
export const FIND_THIS = '이거 찾아요.';
export const FIND_DONE = '다 찾았어요.';

// ── 처음 쓸 때 세 장(설계 10장) · 이럴 땐 이렇게
export const FIRST = [
  '아이 대신 말해 주는 그림이에요. 눌러 보세요.',
  '말하면서 같이 눌러 주세요. 그래야 배워요.',
  '아이가 누르면 바로 들어주세요. 통해야 또 눌러요.',
];
export const TIPS = [
  ['처음엔 안 눌러요', '어른이 먼저 눌러 보여 주세요. 「배고파?」 하고 물으며 「배고파요」를 같이 눌러요.'],
  ['한 장만 계속 눌러요', '그것도 말이에요. 누를 때마다 들어주세요.'],
  ['던지거나 밀어내요', '「그만」을 같이 눌러 주세요. 그 몸짓이 하고 싶던 말이에요.'],
  ['카드를 쓰면 말을 안 하게 될까 걱정돼요', '그렇지 않다는 것이 여러 연구에서 확인됐어요.'],
];

// 화면의 그림 열쇠 모두(그림 지시문의 스물여섯 장 가운데 기준 그림을 뺀 스물다섯). cards/have.json 에 있는 열쇠만 그림으로 보인다
export const ART_KEYS = [...CARDS.map((c) => c.key), 'body', ...SAFE.map((s) => s.key), 'ask_adult'];
