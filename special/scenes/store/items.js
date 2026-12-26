// 살 것의 표. 가게에 놓인 서른두 가지 가운데 서른한 가지를 살 것으로 연다(「라떼 커피」는 놓여 있기만 한다).
// 이름은 포장에 적힌 이름(assets/labels.json)과 같다. 값은 지어낸 값이다(백 원 단위).
//   id = 가게 모델의 물건 이름(proto) · w 이름 · g 갈래 · price 값 · hand 손에 들었을 때의 크기(작은 것은 조금 크게) · size 진짜 크기 [너비, 깊이, 높이](m)
// 어디에 놓였고 어디에 서서 어떻게 보는지는 여기에 적지 않는다: tools/make_items.mjs 가 찾아 assets/items.json 에 적는다.
export const GROUPS = [
  { g: 'milk', w: '우유' }, { g: 'drink', w: '마실 것' }, { g: 'bag', w: '봉지 과자' }, { g: 'box', w: '상자 과자' },
  { g: 'cup', w: '라면' }, { g: 'meal', w: '먹을 것' }, { g: 'etc', w: '그 밖' }, { g: 'own', w: '내가 넣은 것' },
];
const T = (id, w, g, price, hand, size, more = {}) => ({ id, w, g, price, proto: id, hand, size, ...more });
export const ITEMS = [
  T('milk_white', '우유', 'milk', 1200, 1.3, [0.056, 0.042, 0.108]),
  T('milk_choco', '초코 우유', 'milk', 1300, 1.3, [0.056, 0.042, 0.108]),
  T('milk_straw', '딸기 우유', 'milk', 1300, 1.3, [0.056, 0.042, 0.108]),
  T('milk_banana', '바나나 우유', 'milk', 1500, 1.3, [0.056, 0.042, 0.108]),
  T('milk_1l', '큰 우유', 'milk', 2800, 1.0, [0.072, 0.072, 0.236], { solo: true }),      // 고르기 묶음에는 넣지 않는다
  T('pet_water', '맑은 물', 'drink', 1000, 1.15, [0.064, 0.062, 0.205]),
  T('pet_tea', '보리차', 'drink', 1500, 1.15, [0.064, 0.062, 0.205]),
  T('pet_juice', '사과 주스', 'drink', 1800, 1.15, [0.066, 0.064, 0.2]),
  T('pet_sport', '이온 음료', 'drink', 1800, 1.15, [0.068, 0.066, 0.21]),
  T('can_cider', '톡톡 사이다', 'drink', 1400, 1.3, [0.066, 0.066, 0.122]),
  T('can_orange', '오렌지 톡', 'drink', 1400, 1.3, [0.066, 0.066, 0.122]),
  T('yogurt', '요구르트', 'drink', 800, 1.4, [0.058, 0.058, 0.076]),
  T('bag_shrimp', '새우 과자', 'bag', 1500, 1.0, [0.17, 0.048, 0.235]),
  T('bag_potato', '감자칩', 'bag', 1700, 1.0, [0.18, 0.056, 0.25]),
  T('bag_corn', '옥수수 과자', 'bag', 1500, 1.0, [0.165, 0.048, 0.225]),
  T('bag_honey', '꿀 과자', 'bag', 1700, 1.0, [0.17, 0.048, 0.23]),
  T('bag_onion', '양파 링', 'bag', 1500, 1.0, [0.165, 0.048, 0.225]),
  T('box_cookie', '초코 쿠키', 'box', 2000, 1.1, [0.15, 0.045, 0.19]),
  T('box_cracker', '크래커', 'box', 1800, 1.1, [0.125, 0.055, 0.17]),
  T('box_pie', '폭신 파이', 'box', 2500, 1.0, [0.24, 0.075, 0.15]),
  T('bar_choco', '초코 바', 'box', 1200, 1.2, [0.15, 0.016, 0.05]),
  T('pouch_jelly', '곰 젤리', 'box', 1000, 1.2, [0.11, 0.03, 0.155]),
  T('cup_red', '매운 라면', 'cup', 1300, 1.2, [0.118, 0.116, 0.112]),
  T('cup_mild', '순한 라면', 'cup', 1300, 1.2, [0.118, 0.116, 0.112]),
  T('cup_udon', '튀김 우동', 'cup', 1600, 1.1, [0.164, 0.161, 0.085]),
  T('tri_tuna', '참치 마요', 'meal', 1100, 1.3, [0.095, 0.04, 0.086]),
  T('tri_kimchi', '김치 볶음', 'meal', 1100, 1.3, [0.095, 0.04, 0.086]),
  T('tri_bulgogi', '불고기', 'meal', 1200, 1.3, [0.095, 0.04, 0.086]),
  T('dosirak', '든든 도시락', 'meal', 4500, 1.0, [0.2, 0.15, 0.042]),
  T('sandwich', '샌드위치', 'meal', 2800, 1.2, [0.13, 0.075, 0.085]),
  T('tissue', '부드러운 휴지', 'etc', 1000, 1.0, [0.22, 0.11, 0.125]),
];
const BY = Object.fromEntries(ITEMS.map((x) => [x.id, x]));
// 갈래 묶음(골라 사기 설계 5.2): 「우유 가운데 하나」처럼 갈래째 넣으면 가게 안에서 아이가 고른다. 주소에는 g:milk 처럼 적는다.
// 가게에서 나란히 보이는 것만 고를 수 있다: 어느 것이 한 화면에 드는지는 tools/make_items.mjs groups=1 이 찾아 assets/groups.json 에 적는다(큰 우유는 넣지 않는다)
export const PICKS = [
  { k: 'milk', w: '우유', ids: ['milk_white', 'milk_choco', 'milk_straw', 'milk_banana'], off: true },      // off: 가게 안에서 갈래째 고르지 않는다(냉장고 유리 너머로 둘만 나란히 보이고 빛이 바래 보인다). 우유는 시작의 고르기 판에서 고른다
  { k: 'drink', w: '마실 것', ids: ['pet_water', 'pet_tea', 'pet_juice', 'pet_sport'] },
  { k: 'soda', w: '탄산 음료', ids: ['can_cider', 'can_orange'] },
  { k: 'bag', w: '봉지 과자', ids: ['bag_shrimp', 'bag_potato', 'bag_corn', 'bag_honey', 'bag_onion'] },
  { k: 'box', w: '상자 과자', ids: ['box_cookie', 'box_cracker', 'box_pie'] },
  { k: 'cup', w: '라면', ids: ['cup_red', 'cup_mild', 'cup_udon'] },
  { k: 'tri', w: '삼각김밥', ids: ['tri_tuna', 'tri_kimchi', 'tri_bulgogi'] },
];
export const pickOf = (key) => PICKS.find((x) => 'g:' + x.k === key) || null;
// 옛 열쇠(주소 ?item=milk|water|snack · 예전 기록)는 새 이름으로 넘긴다
export const LEGACY = { milk: 'milk_white', water: 'pet_water', snack: 'box_cookie' };
export const itemId = (key) => { const k = LEGACY[key] || key; return BY[k] ? k : ''; };
export const itemOf = (key) => BY[LEGACY[key] || key] || null;
// 물어보기의 대답에 나오는 자리 이름은 이 여섯뿐이다. 대답은 「저기 ○○에 있어요」 하나의 틀이다
// 이름은 아이 눈에 보이는 것을 따른다(tools/make_items.mjs 의 placeOf): 진열대 위의 이름표가 그 물건의 갈래나 그 칸에 같이 놓인 물건들과 맞으면 이름표대로, 아니면 같이 놓인 물건들의 갈래대로
export const PLACES = ['냉장고', '과자 칸', '음료 칸', '라면 칸', '먹을 것 칸', '벽 선반'];      // 「벽 선반」: 이름표가 없는 벽 진열대(그 칸의 갈래와 물건의 갈래가 다를 때 본 그대로 부른다)
// ── 내가 넣은 것(골라 사기 설계 10.1): 어른이 직접 넣은 물건(세 가지까지). 사진은 그 기기 안에만 있고(special/js/ownitems.js), 여기에는 그 창이 열린 동안의 줄만 든다
//    모양 여덟: 가게 안에서 그 모양의 물건에 사진을 포장 앞면으로 입힌다(ownmesh.js). 크기는 「오늘의 물건」 칸(assets/own.json)에 셋이 나란히 설 수 있게 잡았다
export const OWN_G = 'own', OWN_W = '내가 넣은 것';
export const OWN_SHAPES = [
  { k: 'pack', w: '팩', size: [0.095, 0.07, 0.17], hand: 1.1 }, { k: 'bottle', w: '병', size: [0.08, 0.08, 0.21], hand: 1.05 }, { k: 'can', w: '캔', size: [0.08, 0.08, 0.13], hand: 1.2 }, { k: 'bag', w: '봉지', size: [0.16, 0.05, 0.21], hand: 1.0 },
  { k: 'box', w: '상자', size: [0.15, 0.05, 0.19], hand: 1.05 }, { k: 'cup', w: '컵', size: [0.12, 0.12, 0.115], hand: 1.15 }, { k: 'tri', w: '삼각', size: [0.13, 0.045, 0.115], hand: 1.2 }, { k: 'etc', w: '그 밖', size: [0.14, 0.08, 0.14], hand: 1.1 },
];
export const isOwn = (id) => !!(BY[id] && BY[id].own);
export function addOwn(o) { const sh = OWN_SHAPES.find((x) => x.k === o.shape) || OWN_SHAPES[OWN_SHAPES.length - 1], d = { id: o.id, w: o.w, g: OWN_G, price: o.price, proto: o.id, hand: sh.hand, size: sh.size.slice(), own: true, shape: sh.k };
  const at = ITEMS.findIndex((x) => x.id === d.id); if (at >= 0) ITEMS[at] = d; else ITEMS.push(d); BY[d.id] = d; return d; }
export function dropOwn(id) { if (!isOwn(id)) return; ITEMS.splice(ITEMS.findIndex((x) => x.id === id), 1); delete BY[id]; }
export const won = (n) => `${Number(n).toLocaleString('ko-KR')}원`;
