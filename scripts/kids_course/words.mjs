// 낱말 방의 자료(83번 · 86번) — 나선 288낱말마다 그림 · 셋째 겹(둘을 붙인 말) · 넷째 겹(문장)을 붙인다. 책에서만 만나는 낱말과 글자 낱말도 여기.
// 나선 표(course/spiral.json)는 핸드오프에서 온 것이라 고치지 않는다. 고칠 것은 이 파일이다.
import { WORDS, j } from '../../kids/house/course/words.js';
export function build(S) {
  const F = {
    'food.1.7': 'word.steamed_rice', 'food.3.4': 'toy.market.watermelon', 'home.3.1': 'prop.plate', 'home.3.2': 'prop.blanket', 'home.4.1': 'prop.towel.long', 'home.4.3': 'toy.kitchen.fridge.closed', 'home.5.1': 'prop.box', 'people.2.1': 'word.sister', 'people.2.2': 'word.brother',
    'action.1.1': 'jo:br2', 'action.1.2': 'act:drink:jo:sit0', 'action.1.3': 'jo:sleep', 'action.1.4': 'jo:sit0', 'action.1.5': 'jo:walk1', 'action.1.6': 'jo:run2', 'action.1.7': 'jo:jump', 'action.1.8': 'jo:laugh', 'action.2.1': 'with:jo:wink~card.sun', 'action.2.2': 'jo:side0', 'action.2.3': 'with:jo:side1~word.open_door', 'action.2.4': 'with:jo:bow~card.door', 'action.2.5': 'act:wash:jo:laugh', 'action.2.6': 'act:cry:jo:sit3', 'action.3.1': 'act:give:jo:wave', 'action.3.2': 'act:look:jo:side1', 'action.3.3': 'act:hear:jo:sit0', 'action.3.4': 'with:jo:sniff~word.rope', 'action.3.5': 'with:jo:walk0~prop.box', 'action.4.1': 'act:toss:jo:wave', 'action.4.2': 'with:jo:br0~card.ball', 'action.4.3': 'with:jo:sit1~card.bubble', 'action.5.1': 'with:jo:bow~card.crayon', 'action.5.2': 'act:sing:jo:laugh',
    'play.2.6': 'gift.flag', 'play.5.1': 'gift.pinwheel', 'color.2.5': 'shape.star.yellow',
  };
  const T1 = {}; for (const w of Object.values(WORDS)) T1[w.ko + '|' + w.en.toLowerCase()] = w.k; const TK = { '이|teeth': 'teeth' };
  const W = {}, by = {}; for (const w of S.words) { const k = T1[w.ko + '|' + w.en] || TK[w.ko + '|' + w.en]; const o = { id: w.id, ko: w.ko, en: w.en, th: w.theme, r: w.round, wk: w.week, f: F[w.id] || (k ? 'card.' + k : 'word.' + w.en.replace(/[ -]/g, '_')), ...(k ? { k } : {}) }; W[w.id] = o; by[w.ko + (w.ko === '눈' || w.ko === '배' ? '|' + w.en : '')] = o; }
  const id = (ko) => { if (!by[ko]) throw new Error('나선에 없는 낱말 ' + ko); return by[ko].id; };
  // 영어의 셀 수 없는 말 · 여럿인 말 · 관사
  const NOCOUNT = new Set('bread,milk,water,rice,soup,juice,cheese,corn,kimchi,jam,soap,hair,paper,colored paper,paint,grass,soil,sand,lightning,rain,snow,wind,playground'.split(',')), MANY = new Set('grapes,noodles,pants,teeth,scissors,stripes,polka dots'.split(','));
  const a = (en) => (NOCOUNT.has(en) || MANY.has(en) ? en : (/^[aeiou]/.test(en) ? 'an ' : 'a ') + en), pl = (en) => (/potato$/.test(en) ? en + 'es' : en === 'strawberry' ? 'strawberries' : /(s|x|ch|sh)$/.test(en) ? en + 'es' : en === 'leaf' ? 'leaves' : en === 'cookie' ? 'cookies' : en + 's'), up = (s) => s[0].toUpperCase() + s.slice(1);
  const big = id('커요'), small = id('작아요'), P = (s, e, f, need = [], o = {}) => ({ s, e, f, ...(need.length ? { need } : {}), ...o });
  const size = (w) => [P(`큰 ${w.ko}`, `big ${w.en}`, 'x1.25:' + w.f, [big]), P(`작은 ${w.ko}`, `small ${w.en}`, 'x0.5:' + w.f, [small])], num = (w) => [P(`${w.ko} 셋`, `three ${pl(w.en)}`, 'grp:3:' + w.f, [], { n: 3 }), P(`${w.ko} 둘`, `two ${pl(w.en)}`, 'grp:2:' + w.f, [], { n: 2 })];
  const adj = (w, A) => A.map(([ko, en, need, badge]) => P(`${ko} ${w.ko}`, `${en} ${w.en}`, badge.startsWith('act:') ? badge + ':' + w.f : `with:${w.f}~${badge}`, [id(need)]));
  const HOT = ['뜨거운', 'hot', '뜨거워요', 'word.hot'], COLD = ['차가운', 'cold', '차가워요', 'word.cold'], FAST = ['빠른', 'fast', '빨라요', 'act:fast'], SLOW = ['느린', 'slow', '느려요', 'act:slow'], GLAD = ['기쁜', 'happy', '기뻐요', 'word.happy'], SAD = ['슬픈', 'sad', '슬퍼요', 'word.sad'], HIGH = ['높은', 'high', '높아요', 'word.high'], LOW = ['낮은', 'low', '낮아요', 'word.low'];
  const COLS = { 빨강: ['빨간', 'red', '빨개요'], 노랑: ['노란', 'yellow', '노래요'], 파랑: ['파란', 'blue', '파래요'], 초록: ['초록', 'green', '초록색이에요'], 주황: ['주황', 'orange', '주황색이에요'], 분홍: ['분홍', 'pink', '분홍색이에요'], 하양: ['하얀', 'white', '하얘요'], 검정: ['까만', 'black', '까매요'], 보라: ['보라', 'purple', '보라색이에요'], 갈색: ['갈색', 'brown', '갈색이에요'], 회색: ['회색', 'gray', '회색이에요'], 하늘색: ['하늘색', 'sky', '하늘색이에요'], 금색: ['금색', 'gold', '금색이에요'], 은색: ['은색', 'silver', '은색이에요'] };
  const CN = { sky: 'sky blue' }, SH = { 동그라미: ['circle', 'circle'], 세모: ['triangle', 'triangle'], 네모: ['square', 'square'], 하트: ['heart', 'heart'], '별 모양': ['star', 'star', '별'], 마름모: ['diamond', 'diamond'] };
  const WHO = { 빵집: ['제빵사', 'baker'], 병원: ['의사', 'doctor'], 학교: ['선생님', 'teacher'], 우체국: ['우체부', 'mail carrier'], 소방서: ['소방관', 'firefighter'], 식당: ['요리사', 'cook'], 농장: ['농부', 'farmer'] };
  const OP = [['커요', '작아요'], ['뜨거워요', '차가워요'], ['많아요', '적어요'], ['기뻐요', '슬퍼요'], ['길어요', '짧아요'], ['빨라요', '느려요'], ['높아요', '낮아요'], ['무거워요', '가벼워요'], ['깨끗해요', '더러워요'], ['조용해요', '시끄러워요'], ['딱딱해요', '푹신해요']];
  const ACTK = { 먹어요: 'eat', 마셔요: 'drink', 자요: 'sleep', 걸어요: 'walk', 달려요: 'run', 뛰어요: 'jump', 웃어요: 'laugh', 울어요: 'cry', 노래해요: 'sing' }, WHOA = { 먹어요: '토끼', 마셔요: '고양이', 자요: '곰', 걸어요: '오리', 달려요: '사자', 뛰어요: '토끼', 웃어요: '아기', 울어요: '아기', 노래해요: '새' }, ES = { eat: 'eats', drink: 'drinks', sleep: 'sleeps', walk: 'walks', run: 'runs', jump: 'jumps', laugh: 'laughs', cry: 'cries', sing: 'sings' };
  const third = (en) => ({ 'wake up': 'wakes up', close: 'closes', open: 'opens', wash: 'washes', catch: 'catches', push: 'pushes' }[en] || (/(s|x|ch|sh)$/.test(en) ? en + 'es' : en + 's'));
  // 느낌말의 주인(넷째 겹)
  const SUBJ = { 커요: '코끼리', 작아요: '생쥐', 뜨거워요: '해', 차가워요: '눈|snow', 많아요: '별', 적어요: '바나나', 기뻐요: '아이', 슬퍼요: '아기', 길어요: '기차', 짧아요: '크레파스', 빨라요: '비행기', 느려요: '거북이', 높아요: '산', 낮아요: '언덕', 무거워요: '코끼리', 가벼워요: '풍선', 깨끗해요: '손', 더러워요: '발', 달콤해요: '딸기', 조용해요: '토끼', 시끄러워요: '트럭', 무서워요: '생쥐', 딱딱해요: '돌', 푹신해요: '침대' };
  const COLSUB = { 빨강: '사과', 노랑: '바나나', 파랑: '바다', 초록: '개구리', 주황: '당근', 분홍: '돼지', 하양: '우유', 검정: '바퀴', 보라: '포도', 갈색: '감자', 회색: '생쥐', 하늘색: '하늘', 금색: '별', 은색: '숟가락' };
  const DRINK = new Set(['우유', '물', '주스']), NORIDE = new Set(['바퀴', '길', '신호등']), STILL = new Set(['물고기', '나비', '개미', '새', '거북이']), NUMS = new Set(['별', '나무', '꽃', '돌', '잎', '씨앗', '구름']);
  const HUMAN = new Set(['손', '팔', '손가락', '무릎', '어깨', '머리카락', '눈썹', '팔꿈치', '이', '볼', '엉덩이']);
  for (const w of Object.values(W)) {
    const { ko, en, th } = w; let p3, p4;
    if (['우유', '물', '주스', '밥', '수프', '국수', '김치', '잼'].includes(ko)) p3 = adj(w, [COLD, HOT]); else if (th === 'food') p3 = NOCOUNT.has(en) || MANY.has(en) ? size(w) : num(w); else if (th === 'people') p3 = adj(w, [GLAD, SAD]);
    else if (th === 'body') p3 = [P(`내 ${ko}`, `my ${en}`, `with:${w.f}~word.me`), ko === '꼬리' ? P('고양이 꼬리', "the cat's tail", `with:${w.f}~card.cat`, [id('고양이')]) : HUMAN.has(ko) ? P(`엄마 ${ko}`, `mom's ${en}`, `with:${w.f}~word.mom`, [id('엄마')]) : P(`조림이 ${ko}`, `the dog's ${en}`, `with:${w.f}~jo:sit0`)].map((x, i) => (ko === '꼬리' && !i ? P('조림이 꼬리', "the dog's tail", `with:${w.f}~jo:sit0`) : x));
    else if (th === 'action') { const k = ACTK[ko], o = k && by[WHOA[ko]]; const jo = P(`조림이가 ${ko}`, `The dog ${k ? ES[k] : third(en)}.`, w.f); p3 = k ? [P(`${j(o.ko, '가')} ${ko}`, `The ${o.en} ${ES[k]}.`, `act:${k}:${o.f}`, [o.id]), jo] : [jo]; }
    else if (th === 'ride') p3 = NORIDE.has(ko) ? size(w) : adj(w, [FAST, SLOW]);
    else if (th === 'feel') { const q = OP.find((x) => x.includes(ko)); if (q) w.op = id(q.find((x) => x !== ko)); const A = { 달콤해요: ['달콤한', '딸기'], 무서워요: ['무서운', '늑대'] }[ko]; p3 = A ? [P(`${A[0]} ${A[1]}`, `${en === 'scared' ? 'scary' : en} ${by[A[1]].en}`, `with:${by[A[1]].f}~${w.f}`, [id(A[1])])] : []; }
    else if (th === 'nature') p3 = NUMS.has(ko) ? num(w) : ['비', '눈', '바람', '강', '연못', '바다'].includes(ko) ? adj(w, [COLD]).concat(size(w).slice(0, 1).filter(() => !['비', '눈', '바람'].includes(ko))) : ['산', '언덕'].includes(ko) ? adj(w, [HIGH, LOW]) : ko === '해' ? adj(w, [HOT]).concat(size(w).slice(0, 1)) : size(w);
    else if (th === 'town') p3 = WHO[ko] ? [P(`${j(WHO[ko][0], '는')} 어디에서 일할까?`, `Where is the ${WHO[ko][1]}?`, w.f, [id(WHO[ko][0])], { nm: ko, em: en })] : size(w);
    else if (th === 'color') { const c = COLS[ko], h = SH[ko]; const one = (C, H) => P(`${COLS[C][0]} ${SH[H][2] || H}`, `${CN[COLS[C][1]] || COLS[C][1]} ${SH[H][1]}`, `shape.${SH[H][0]}.${COLS[C][1]}`, [id(C), id(H)].filter((x) => x !== w.id)); p3 = c ? [one(ko, '동그라미'), one(ko, '네모')] : h ? [one('빨강', ko), one('파랑', ko)] : size(w); }
    else p3 = size(w);
    const S4 = (s, e, f, need, o) => P(s, e, f, need, o), act = (v, k) => S4(`${j(ko, '가')} ${v}`, `The ${en} ${ES[k]}.`, `act:${k}:${w.f}`, [id(v)]);
    if (th === 'food') p4 = [DRINK.has(ko) ? S4(`${j(ko, '를')} 마셔요`, `I drink ${en}.`, `with:${w.f}~${W[id('마셔요')].f}`, [id('마셔요')]) : S4(`${j(ko, '를')} 먹어요`, `I eat ${a(en)}.`, `with:${w.f}~jo:br2`, [id('먹어요')])];
    else if (th === 'home') p4 = [S4(`${j(ko, '가')} 있어요`, MANY.has(en) ? `These are ${en}.` : `This is ${a(en)}.`, w.f)];
    else if (th === 'animal') p4 = STILL.has(ko) ? [act('자요', 'sleep'), act('먹어요', 'eat')] : [act('달려요', 'run'), act('자요', 'sleep'), act('뛰어요', 'jump')];
    else if (th === 'people') { const nm = ko === '나' ? '나는' : j(ko, '가'), E = (q) => (ko === '나' ? `I am ${q}.` : `${/^(mom|dad|grandma|grandpa)$/.test(en) ? up(en) : (/^(sister|brother|friend|neighbor|family|teacher)$/.test(en) ? 'My ' : 'The ') + en} is ${q}.`); p4 = [S4(`${nm} 웃어요`, E('happy'), `act:laugh:${w.f}`, [id('웃어요')]), S4(`${nm} 울어요`, E('sad'), `act:cry:${w.f}`, [id('울어요')])]; }
    else if (th === 'body') p4 = [S4(`${j(ko, '를')} 씻어요`, ko === '꼬리' ? 'Wash the tail.' : `Wash your ${/^(eye|ear|hand|leg|arm|finger|knee|shoulder|toe|cheek|eyebrow|elbow)$/.test(en) ? en + 's' : en === 'foot' ? 'feet' : en}.`, `act:wash:${w.f}`, [id('씻어요')])];
    else if (th === 'action') p4 = [S4(`조림이가 ${ko}`, `The dog can ${en}.`, w.f)];
    else if (th === 'play') p4 = [S4(`${j(ko, '로')} 놀아요`, `I play ${/^(swing|slide|seesaw)$/.test(en) ? 'on' : 'with'} ${a(en)}.`, w.f)];
    else if (th === 'ride') p4 = [NORIDE.has(ko) ? S4(`${j(ko, '가')} 보여요`, `I see the ${en}.`, w.f) : S4(`${j(ko, '를')} 타요`, `I ride ${a(en)}.`, w.f)];
    else if (th === 'feel') { const o = by[SUBJ[ko]]; p4 = [S4(`${j(o.ko, '는')} ${ko}`, ko === '많아요' ? 'There are many stars.' : ko === '적어요' ? 'There are few bananas.' : `The ${o.en} is ${en}.`, ko === '많아요' ? 'grp:9:' + o.f : ko === '적어요' ? 'grp:2:' + o.f : `with:${o.f}~${w.f}`, [o.id])]; }
    else if (th === 'nature') p4 = [ko === '바람' ? S4('바람이 불어요', 'The wind blows.', w.f, [id('불어요')]) : S4(`${j(ko, '가')} 보여요`, `I see the ${en}.`, w.f)];
    else if (th === 'town') p4 = [S4(`${ko}에 가요`, ko === '집' ? "Let's go home." : ko === '학교' ? "Let's go to school." : `Let's go to the ${en}.`, w.f)];
    else { const c = COLSUB[ko]; p4 = [c ? S4(`${j(by[c].ko, '는')} ${COLS[ko][2]}`, `It is ${CN[COLS[ko][1]] || COLS[ko][1]}.`, `with:${by[c].f}~${w.f}`, [by[c].id]) : S4(`이건 ${ko === '점' || ko === '선' ? ko + '이에요' : ko + (j(ko, '야').endsWith('이야') ? '이에요' : '예요')}`, /stripes|polka/.test(en) ? `It has ${en}.` : `It is ${a(en)}.`, w.f)]; }
    w.p3 = p3; w.p4 = p4;
  }
  // 책에서만 만나는 낱말(1~4권) · 글자 낱말. 작은 나선에 넣지 않는다
  const only = [['순무', 'turnip', [2]], ['짚', 'straw', [4]], ['나무 막대', 'stick', [4]], ['벽돌', 'brick', [4]]].map(([ko, en, books]) => ({ id: 'book.' + en, ko, en, f: 'word.' + en, books }));
  const LW = '어항 fishbowl,거미 spider,구두 dress_shoes,두부 tofu,누나 older_sister,노래 song,고기 meat,도토리 acorn,라면 ramen,리본 ribbon,모기 mosquito,지구 earth,야구 baseball,교실 classroom,유리 glass,휴지 tissue,차 tea,초 candle,치마 skirt,키 height,토마토 tomato,피자 pizza,파 green_onion,하마 hippo,호수 lake,게 crab,까치 magpie,땅 ground,뽀뽀 kiss,쌀 rice,쓰레기통 trash_can,찌개 stew,쪽지 note'.split(',').map((x) => { const [ko, k] = x.split(' '); return { id: 'letter.' + k, ko, en: k.replace(/_/g, ' '), f: 'word.' + k }; }).concat([{ id: 'letter.dog2', ko: '개', en: 'dog', f: 'card.dog' }, { id: 'letter.cat2', ko: '야옹', en: 'meow', f: 'card.cat' }, { id: 'letter.story', ko: '이야기', en: 'story', f: 'card.book' }, { id: 'letter.shrug', ko: '으쓱', en: 'shrug', f: 'jo:sit2' }, { id: 'letter.pair', ko: '짝', en: 'pair', f: 'card.sock' }, { id: 'letter.igloo', ko: '얼음집', en: 'igloo', f: 'word.igloo' }]);
  // 낱말이 나오는 책(카드 구석의 작은 표지)
  for (const t of S.tales) for (const ko of [...t.known, ...t.later]) { const w = typeof ko === 'string' ? W[ko] || by[ko] || by[ko.replace(/\(.*/, '')] : null; if (w) (w.books = w.books || []).push(t.book); }
  return { W, only, letter: LW };
}
