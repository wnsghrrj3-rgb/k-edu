// 사물 108 — 수수께끼 힌트(셋을 이은 한 줄) · 세는 수 · 영어 여럿. 묶음은 course/words.js.
const T = `cup|손잡이가 있고, 속이 비었고, 물을 따라 마셔|3|cups
spoon|길고, 끝이 동그랗고, 밥을 떠먹어|2|spoons
chair|다리가 넷이고, 등받이가 있고, 앉아서 쉬어|4|chairs
bed|넓고, 푹신하고, 누워서 자|2|beds
door|네모나고, 손잡이가 있고, 열고 들어가|2|doors
clock|동그랗고, 바늘이 있고, 똑딱똑딱해|2|clocks
sock|두 짝이고, 말랑하고, 발에 신어|4|socks
shoe|두 짝이고, 바닥이 있고, 나갈 때 신어|2|shoes
hat|챙이 있고, 햇볕을 가리고, 머리에 써|3|hats
pants|길쭉하고, 구멍이 둘이고, 다리를 넣어 입어|2|
bag|끈이 있고, 물건을 담고, 어깨에 메|3|bags
umbrella|활짝 펴지고, 손잡이가 있고, 비 오는 날 써|3|umbrellas
bread|노릇노릇하고, 폭신하고, 조림이가 가장 좋아해|5|
milk|하얗고, 시원하고, 컵에 따라 마셔|2|
apple|빨갛고, 동그랗고, 아삭아삭해|3|apples
banana|노랗고, 길고, 껍질을 벗겨 먹어|4|bananas
water|맑고, 시원하고, 목마를 때 마셔|2|
egg|하얗고, 동글동글하고, 톡 깨뜨려|5|eggs
cheese|노랗고, 구멍이 있고, 빵에 얹어 먹어|3|
grapes|보라색이고, 알이 많고, 하나씩 떼어 먹어|2|
cucumber|초록색이고, 길고, 아삭아삭해|2|cucumbers
carrot|주황색이고, 길쭉하고, 토끼가 좋아해|4|carrots
strawberry|빨갛고, 작고, 점점이 씨가 있어|5|strawberries
sweet_potato|자줏빛이고, 땅속에서 자라고, 따뜻하게 구워 먹어|3|sweet potatoes
dog|꼬리를 흔들고, 냄새를 잘 맡고, 멍멍 짖어|2|dogs
cat|수염이 있고, 살금살금 걷고, 야옹 울어|3|cats
duck|부리가 넓적하고, 헤엄을 치고, 꽥꽥 울어|4|ducks
rabbit|귀가 길고, 꼬리가 짧고, 깡충깡충 뛰어|3|rabbits
bird|부리가 있고, 날개가 있고, 짹짹 노래해|5|birds
fish|비늘이 있고, 물속에 살고, 지느러미로 헤엄쳐|4|fish
bear|몸집이 크고, 털이 많고, 꿀을 좋아해|2|bears
lion|갈기가 있고, 이빨이 크고, 어흥 하고 울어|2|lions
elephant|몸집이 아주 크고, 귀가 넓고, 코가 길어|1|
butterfly|날개가 알록달록하고, 가볍고, 꽃을 찾아 날아|4|butterflies
frog|초록색이고, 폴짝 뛰고, 개굴개굴 울어|5|frogs
pig|통통하고, 분홍색이고, 꿀꿀 울어|3|pigs
car|바퀴가 넷이고, 부릉부릉하고, 식구가 타고 가|3|cars
bus|크고, 자리가 많고, 여럿이 같이 타|2|buses
train|아주 길고, 칸이 이어지고, 철길로 달려|1|
airplane|날개가 있고, 아주 크고, 하늘을 날아가|2|airplanes
boat|물에 뜨고, 돛이 있고, 바다를 건너가|2|boats
bike|바퀴가 둘이고, 발로 밟고, 따르릉해|2|bikes
truck|크고, 짐칸이 있고, 무거운 짐을 실어|3|trucks
fire_truck|빨갛고, 사다리가 있고, 불을 끄러 달려가|1|
taxi|지붕에 표시등이 있고, 손을 들면 서고, 가고 싶은 곳에 데려다줘|2|taxis
helicopter|날개가 빙글빙글 돌고, 하늘을 날고, 두두두두 소리가 나|1|
ambulance|하얗고, 삐뽀삐뽀하고, 아픈 사람을 태워|1|
rocket|뾰족하고, 불을 뿜고, 우주로 날아가|1|
eye|둘이고, 깜빡깜빡하고, 이것으로 봐|2|eyes
nose|얼굴 가운데 있고, 구멍이 둘이고, 냄새를 맡아|1|
mouth|얼굴 아래쪽에 있고, 크게 벌리고, 맛있게 먹어|1|
ear|둘이고, 얼굴 옆에 있고, 소리를 들어|2|ears
hand|둘이고, 손가락이 있고, 박수를 쳐|2|hands
foot|둘이고, 발가락이 있고, 걸을 때 써|2|feet
head|몸 가장 위에 있고, 머리카락이 있고, 모자를 써|1|
tummy|몸 가운데 있고, 볼록하고, 먹으면 불러|1|
leg|둘이고, 길고, 뛸 때 써|2|legs
arm|둘이고, 어깨에 이어지고, 꼭 안아 줘|2|arms
teeth|하얗고, 입안에 있고, 음식을 씹어|5|teeth
tail|엉덩이에 있고, 조림이도 있고, 기쁘면 살랑살랑해|1|
sun|동그랗고, 눈부시고, 낮에 떠|1|
moon|노랗고, 모양이 바뀌고, 밤에 떠|1|
star|아주 많고, 반짝반짝하고, 밤하늘에 있어|5|stars
rain|하늘에서 내리고, 주룩주룩하고, 우산을 써야 해|0|
snow|하얗고, 차갑고, 겨울에 펑펑 내려|0|
cloud|하얗고, 폭신해 보이고, 하늘에 둥둥 떠|3|clouds
tree|키가 크고, 잎이 많고, 땅에 서 있어|3|trees
flower|예쁘고, 향기가 나고, 나비가 찾아와|5|flowers
wind|보이지 않고, 시원하고, 나뭇잎을 흔들어|0|
rainbow|일곱 색이고, 둥글고, 비가 그치면 나와|1|
mountain|아주 높고, 나무가 많고, 올라가면 야호 해|2|mountains
sea|아주 넓고, 파랗고, 파도가 쳐|0|
house|지붕이 있고, 문이 있고, 식구가 같이 살아|3|houses
bakery|고소한 냄새가 나고, 아저씨가 있고, 빵을 팔아|1|
park|나무가 많고, 그네가 있고, 뛰어놀아|1|
market|가게가 많고, 사람이 많고, 과일도 생선도 팔아|1|
hospital|의사 선생님이 있고, 침대가 많고, 아플 때 가|1|
school|교실이 있고, 운동장이 있고, 친구와 공부해|1|
baker|하얀 모자를 쓰고, 반죽을 하고, 빵을 구워|1|
doctor|하얀 옷을 입고, 청진기가 있고, 아픈 곳을 봐줘|2|doctors
teacher|학교에 있고, 이야기를 들려주고, 모르는 것을 가르쳐 줘|2|teachers
firefighter|튼튼한 옷을 입고, 사다리를 오르고, 불을 꺼|3|firefighters
police_officer|모자를 쓰고, 길을 알려 주고, 우리를 지켜 줘|2|police officers
mail_carrier|가방을 메고, 집집마다 다니고, 편지를 가져다줘|1|
ball|동그랗고, 통통 튀고, 뻥 차며 놀아|4|balls
doll|말랑하고, 옷을 입었고, 꼭 안고 자|2|dolls
block|네모나고, 색이 여럿이고, 높이 쌓아|5|blocks
balloon|둥글고, 가볍고, 바람을 불어 넣어|3|balloons
swing|줄이 둘이고, 공원에 있고, 앞뒤로 흔들흔들해|2|swings
slide|계단이 있고, 비스듬하고, 쭉 미끄러져 내려와|1|
kite|꼬리가 있고, 실이 달렸고, 바람을 타고 날아|2|kites
drum|동그랗고, 채가 있고, 둥둥 두드려|2|drums
crayon|길쭉하고, 색이 여럿이고, 그림을 그려|5|crayons
book|네모나고, 종이가 많고, 이야기가 들어 있어|3|books
robot|단단하고, 네모난 몸이고, 삐리삐리 움직여|2|robots
bubble|동글동글하고, 비눗물로 만들고, 톡 터져|5|bubbles
red|사과의 색이고, 딸기의 색이고, 소방차의 색이야|0|
yellow|바나나의 색이고, 병아리의 색이고, 달의 색이야|0|
blue|맑은 하늘의 색이고, 바다의 색이야. 시원해 보여|0|
green|오이의 색이고, 나뭇잎의 색이고, 개구리의 색이야|0|
orange|당근의 색이고, 귤의 색이야. 따뜻해 보여|0|
pink|돼지의 색이고, 벚꽃의 색이고, 연한 색이야|0|
white|우유의 색이고, 눈의 색이고, 구름의 색이야|0|
black|밤하늘의 색이고, 까마귀의 색이고, 가장 어두워|0|
circle|뾰족한 데가 없고, 둥글고, 데굴데굴 굴러가|3|circles
triangle|뾰족한 데가 셋이고, 곧은 줄이 셋이고, 지붕을 닮았어|3|triangles
square|뾰족한 데가 넷이고, 곧은 줄이 넷이고, 창문을 닮았어|4|squares
heart|위가 둥글고, 아래가 뾰족하고, 사랑한다고 할 때 그려|2|hearts`;
const U = { 1: 'One', 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five' };
export const THINGS = {
  _: '사물 카드 자료. order = 카드가 나오는 차례, words[열쇠] = { hint 수수께끼, n 세는 수, enN 영어로 센 말 }. scripts/kids_course/things.mjs 로 만든다.',
  groupOrder: [2, 1, 3, 8, 5, 6, 4, 7, 9],
  words: Object.fromEntries(T.split('\n').map((l) => { const [k, hint, n, pl] = l.split('|'); return [k, { hint: hint.replace(/해$|어$|써$|봐$|메$|펴$|쳐$|줘$|가$|와$|이야$/, (m) => m) + '.', n: +n, ...(pl ? { enN: `${U[n]} ${pl}` } : {}) }]; })),
  games: [
    { id: 'T-sniff', name: '킁킁 수수께끼', m: 13, m2: 4, places: ['kitchen', 'living'], can: '힌트를 듣고 무엇인지 알아맞혀요', home: '저녁 식탁에서 「노랗고 길고 껍질을 벗겨. 뭘까?」 하고 내 보세요.' },
    { id: 'T-where', name: '어디에 있을까', m: 5, m2: 19, places: ['living', 'room'], can: '숨은 물건을 이름을 듣고 찾아요', home: '「양말은 어디 있지?」 하고 집 안 물건을 찾아보게 해 주세요.' },
    { id: 'T-kinds', name: '종류 나누기', m: 8, m2: 2, places: ['living', 'room'], can: '먹는 것과 입는 것, 쓰는 것을 나누어요', home: '장 본 것을 먹을 것과 쓸 것으로 나누어 보게 해 주세요.' },
    { id: 'T-sound', name: '누구 소리일까', m: 13, m2: 4, places: ['bath', 'kitchen'], can: '소리를 듣고 무엇인지 알아요', home: '눈을 감고 부엌 소리를 맞혀 보세요.' },
    { id: 'T-walk', name: '산책 그림책', m: 19, m2: 5, places: ['walk', 'park'], can: '그림 속 물건의 이름을 듣고 찾아요', home: '산책하며 「나무는 어디 있지?」 하고 찾아보세요.' },
  ],
};
