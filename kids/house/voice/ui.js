// 화면 공통의 말. 말은 모두 여기나 길 자료 · 이야기 자료에 있다 — scripts/make_kids_voice_lines.mjs 가 모아 lines.json 을 만든다.
const last = (w) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c < 11172 ? c % 28 : 0; };
const iya = (w) => w + (last(w) ? '이야' : '야'), ina = (w) => w + (last(w) ? '이' : '가');
const wa = (w) => w + (last(w) ? '하고' : '하고');
export const UI = {
  townPick: '어디로 가 볼까?', townTouch: '무엇이든 눌러 봐!',
  demo: '먼저 조림이가 보여 줄게.', together: '이번엔 같이 해 보자.', myTurn: '이제 네 차례야.', again: '다시 들어 봐.',
  tapDog: '다 놓았으면 조림이를 눌러.', tapThing: '먼저 하나씩 눌러서 놓아 줘.', countTogether: '같이 세어 볼까?',
  over: (n) => `너무 많아. ${n}만 줘!`, under: (n) => `모자라. ${n}만 줘!`, seqNo: '처음부터 다시 볼까? 되풀이되는 차례를 봐.',
  pairNo: '둘이 달라. 같은 짝을 찾아 줘.',
  shareMove: '옮길 접시를 눌러 봐.', shareLeft: '아직 남았어. 접시를 눌러 나누어 줘.', shareNo: '한쪽이 더 많아. 똑같이 나누어 줘.', shareBoth: '빈 접시가 있어. 두 접시에 다 놓아 줘.', shareOk: (n) => `${n}씩! 똑같이 나누었어.`, split: (a) => a.map((x, i) => (i < a.length - 1 ? wa(x) : iya(x))).join(' ') + '.',
  thatIs: (w) => (/^[A-Za-z ,.!?']+$/.test(w) ? `그건 <b>${w}</b>` : `그건 <b>${w}</b>`),
  noOne: '어, 여기는 없네.', foundAll: (n) => `다 찾았다! 모두 ${iya(n)}.`, allOf: (n) => `모두 ${iya(n)}.`, seeHid: (a, n) => `모두 ${n}인데 ${ina(a)} 보여.`, hidIs: (a, b, n) => `${wa(a)} ${b}, 모두 ${iya(n)}.`,
  traceStart: '금색 점부터 따라 그려 봐.', traceOff: '괜찮아. 금색 점에서 다시 해 보자.',
  binNo: '여기가 아니야. 상자 딱지를 봐.', orderTap: '다 놓았으면 조림이를 눌러.', orderNo: '어, 이상한데? 차례를 다시 보자.', orderFull: '빈칸을 다 채워 줘.',
  fixNo: '그건 맞아. 처음부터 같이 볼까?', fixPick: '그럼 뭐가 맞을까?', bagTap: '다 담았으면 종을 눌러.', bagEmpty: '봉투가 비었어. 먼저 담아 줘.', bagNo: '어, 다르네. 다시 들어 봐.', thanks: 'baker:고맙습니다!', thanksEn: 'baker:Thank you!',
  stepNo: '앗, 첨벙! 다시 들어 봐.', stepEnd: '다 건넜다!', drumTry: '북을 두드려 봐.', drumNo: '같이 쳐 보자.', drumCount: (n) => `${n} 번!`,
  cmpNo: '나란히 놓고 볼까?', stampMore: '아직 더 있어.', stampNo: '어디가 다른지 봐.', chantHear: '먼저 들어 봐.', chantTap: '빛나면 눌러 봐.', chantFill: '이번엔 빈 곳을 채워 봐.',
  picLook: '반짝이는 것을 눌러 봐.', yes: '맞아', no: '아니야', teachAsk: '조림이가 맞게 했어?', teachPick: '그럼 뭐가 맞을까?', teachAha: '조림이가 알았대!', teachSame: '맞아, 조림이가 잘했어!', teachCheckOk: '다시 보자. 이건 맞아.', teachCheckNo: '다시 보자. 이건 달라.',
};
// 하루의 말(현관 · 가방 · 카드 · 바구니 · 책꽂이 …)
Object.assign(UI, {
  home: '안녕! 오늘의 놀이 하자.', homeMore: '이어서 하자!', homeDone: '오늘 놀이는 다 했어. 놀이 상자에서 또 놀자!', bagOut: '오늘은 이걸 하자!', bagLeft: '남은 놀이를 이어서 하자!',
  placeNew: (p) => `${ina(p)} 열렸어! 눌러 봐.`, sticker: '스티커를 받았어!', cardIn: '오늘의 카드야. 눌러 봐.', cardClap: (w) => `${w}. 한 글자씩 눌러 봐.`, cardEn: '영어로는 뭐라고 할까? 눌러 봐.', cardNum: '하나씩 눌러서 세어 보자.', cardGet: '카드를 눌러서 스티커 책에 붙이자.', cardWrite: '글자를 따라 그려 봐.',
  breadIn: '빵 하나를 바구니에 담았어.', giftOpen: '빵이 일곱 개 모였어! 상자를 눌러 봐.', giftIs: (w) => `${iya(w)}!`, giftWhere: '어디에 놓을까?', giftSpot: '놓을 자리를 눌러 봐.', giftDone: '좋아! 여기 두자.',
  charm: '한 단계를 다 했어! 목줄에 장식을 달아 줘.', charmOn: '정말 멋지다!', bookNew: '그림책이 생겼어! 책꽂이에 꽂아 줘.', dayEnd: '오늘 놀이 끝! 내일 또 만나.', storyIn: '이제 이야기 들을 시간이야.',
  boxPick: '다시 하고 싶은 놀이를 골라 봐.', boxEmpty: '오늘의 놀이를 하고 나면 여기에 놀이가 모여.', shelf: '보고 싶은 그림책을 골라 봐.', shelfEmpty: '이야기가 끝나면 여기에 그림책이 꽂혀.', stickers: '스티커를 눌러 봐.', stickersEmpty: '놀이를 하고 나면 여기에 스티커가 모여.', basket: '빵을 눌러 봐.', basketEmpty: '하루 놀이가 끝나면 빵이 담겨.', bookroom: '보고 싶은 걸 골라 봐.', againEnd: '재미있었어! 또 할까?',
});
// 오늘의 낱말
Object.assign(UI, {
  wordTap: '그림이나 글자를 눌러 봐.', wordAgain: '지난번 낱말을 다시 만나 볼까?', wordNew: '오늘의 새 낱말이야!', wordNew1: '새 낱말 하나를 만나 보자!', wordFind: '오늘 낱말을 찾아볼까?', wordDeep: '아는 낱말로 더 놀아 보자!', wordBoard: '이번 주 낱말이 다 모였어. 찾아볼까?', wordGather: '이번 주 낱말로 놀자!', wordBook: '낱말 책에 꽂았어!',
  wordsEmpty: '오늘의 낱말을 만나면 여기에 꽂혀.', wordsBook: '낱말을 눌러서 들어 봐.', boardPick: '어디를 눌러 볼까?', boardTap: '아무 데나 눌러 봐. 이름을 말해 줄게!',
});
// 글자 방
Object.assign(UI, {
  letterPick: '어떤 글자를 써 볼까?', letterTap: '글자를 눌러 봐.', letterFind: '이 글자가 든 낱말에 도장을 찍어 줘!', letterBook: '글자 공책에 붙였어!', letterNone: '글자를 쓰면 여기에 남아.', letterShow: '우리가 쓴 글자야!', letterOffer: '글자 공책에 써 볼까?', yes: '그래', later: '다음에', quiet: '이 동그라미는 조용해. 아, 아기', traceDots: '점을 따라 혼자 써 볼까?', writeWord: '낱말 속 글자를 따라 써 볼까?', fillFirst: (end) => (end ? '빠진 끝 글자는 뭘까?' : '빠진 첫 글자는 뭘까?'), bigSmall: (A, a) => `큰 ${A}, 작은 ${a}`,
});
// 따라 말하기
Object.assign(UI, { echoTap: '마이크를 누르고 말해 봐.' });
// 옛이야기 책방
Object.assign(UI, {
  talePick: '어떤 이야기를 들을까?', taleHow: '우리말로 들을까, 영어로 들을까?', taleKo: '우리말로 들을까?', taleGap: '빠진 말을 찾아 줘!', taleGapPic: '그림을 눌러 봐!', taleOrder: '이야기를 차례대로 놓아 줘!', taleListen: '이제 네 이야기를 들을게!', taleShelf: '책장에 꽂아 둘게!', taleAsk: '이야기 잘 들었어? 하나 물어볼게.', taleSee: '다시 한번 볼까?', taleWords: '새 낱말은 낱말 책에 꽂아 둘게!', taleOffer: '책방에 가서 이야기 들을까?', taleTap: '반짝이는 그림을 눌러 봐!',
});
// 집 지도(첫 화면) · 방 길 · 소개 · 오늘의 놀이 차례(열째 묶음). rooms 는 지도의 영역 차례(우리말 · 영어 · 수 · 자연 · 생활 · 노래와 그리기)대로
Object.assign(UI, {
  rooms: ['우리말', '영어', '수', '자연', '생활', '노래와 그리기'],
  mapHello: '어느 방에서 놀까?', mapMore: '다음 놀이가 기다려!', mapDone: '오늘 놀이를 다 했어! 방에서 더 놀아도 돼.', mapPoint: '여기를 누르면 오늘 할 것이 나와.', roomShut: '여기는 아직 준비하고 있어.',
  intro: ['여기는 조림이네 집이에요.', '방마다 배우는 게 달라요.', '한 번에 이삼 분짜리 놀이를 해요.', '하나 하면 하나가 모여요.'],
  todayThree: '오늘은 이걸 할 거야. 반짝이는 것부터 눌러 봐!', todayNext: '다음은 이거야. 눌러 봐!', todayAll: '다 했어! 또 하고 싶은 걸 눌러 봐.',
});
