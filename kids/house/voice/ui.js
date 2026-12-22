// 화면 공통의 말. 말은 모두 여기나 길 자료 · 이야기 자료에 있다 — scripts/make_kids_voice_lines.mjs 가 모아 lines.json 을 만든다.
const last = (w) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c < 11172 ? c % 28 : 0; };
const iya = (w) => w + (last(w) ? '이야' : '야'), ina = (w) => w + (last(w) ? '이' : '가');
const wa = (w) => w + (last(w) ? '하고' : '하고');
export const UI = {
  townPick: '어디로 가 볼까?', townTouch: '무엇이든 눌러 봐!',
  demo: '먼저 조림이가 보여 줄게.', together: '이번엔 같이 해 보자.', again: '다시 들어 봐.',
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
