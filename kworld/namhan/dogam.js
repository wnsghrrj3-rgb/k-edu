/* 남한산성 — 도감에 남는 것(2026-12-08, 설계 「큰판셋 v1」 ①-7 「끝나도 남는다」)
   판에서 처음 말을 나눈 사람 · 처음 쓰거나 본 물건 · 처음 들어선 곳을 /kworld/dogam.html 「큰 판에서 만난 것」에 남긴다(core/bigdogam.js meet).
   fact: true 는 README 「사실」 줄(사회 5-2 지도서 197–199쪽)에 있는 것만 — 인조 · 김상헌 · 최명길 · 남한산성 · 행궁 · 성을 둘러싼 청군 · 구원군.
   나머지는 모두 꾸민 것(fact: false). 삼전도 · 강화도는 지도서에서 찾지 못해 「교과서 밖 이야기」로 둔다(README ✋). 한 줄은 마흔 자 안쪽. */
export const BOARD = 'namhan';
export const DG = {
  /* 사람 */
  injo: { name: '인조', kind: 'person', fact: true, line: '청군을 피해 남한산성으로 들어간 조선의 임금' },
  kim: { name: '김상헌', kind: 'person', fact: true, line: '「끝까지 싸우자」고 한 신하' },
  choi: { name: '최명길', kind: 'person', fact: true, line: '「항복하고 전쟁을 끝내자」고 한 신하' },
  mak: { name: '막동이', kind: 'person', fact: false, line: '열일곱 살, 동쪽 성벽을 지키는 군사' },
  buni: { name: '분이', kind: 'person', fact: false, line: '열두 살, 성 안으로 피란 온 아이' },
  bmom: { name: '분이 어머니', kind: 'person', fact: false, line: '주먹밥을 뭉쳐 성벽으로 나르는 어머니' },
  sundol: { name: '순돌이', kind: 'person', fact: false, line: '분이의 여섯 살 동생. 자꾸 줄을 떠난다' },
  halmi: { name: '옆집 할머니', kind: 'person', fact: false, line: '걸음이 느린 이웃. 짚신을 삼는다' },
  kang: { name: '강 포수', kind: 'person', fact: false, line: '늙은 포수. 말보다 손이 먼저 나간다' },
  dolsoe: { name: '돌쇠', kind: 'person', fact: false, line: '막동이 또래 군사. 집 생각뿐이다' },
  seok: { name: '석이 형', kind: 'person', fact: false, line: '말수 적은 형. 늘 맨 끝에 먹는다' },
  doli: { name: '돌이', kind: 'person', fact: false, line: '곳간 앞에서 쌀을 쥔 아이. 동생이 아프다' },
  /* 곳 */
  fort: { name: '남한산성', kind: 'place', fact: true, line: '병자호란 때 인조가 피해 들어간 산성' },
  palace: { name: '행궁', kind: 'place', fact: true, line: '1637년 1월, 지친 군사들이 몰려온 곳' },
  granary: { name: '곳간', kind: 'place', fact: false, line: '쌀가마니가 날마다 줄어드는 곳' },
  jangdae: { name: '장대', kind: 'place', fact: false, line: '성 안팎이 다 보이는 높은 곳' },
  alley: { name: '민가 골목', kind: 'place', fact: false, line: '피란 온 사람들이 모여 사는 골목' },
  ewall: { name: '동쪽 성벽', kind: 'place', fact: false, line: '막동이가 밤마다 보초를 서는 자리' },
  dan: { name: '강가의 높은 단', kind: 'place', fact: false, line: '성문을 나선 임금이 간 곳 — 교과서 밖 이야기' },
  /* 물건 · 본 것 */
  camp: { name: '청군 진영', kind: 'thing', fact: true, line: '청나라 군대가 남한산성을 둘러쌌다' },
  relief: { name: '구원군', kind: 'thing', fact: true, line: '도우러 왔지만 청군에 막혀 돕지 못했다' },
  carts: { name: '수레 셋', kind: 'thing', fact: false, line: '쌀 · 땔감과 솜옷 · 화약 가운데 둘만 끈다' },
  quilt: { name: '솜옷', kind: 'thing', fact: false, line: '모자라서 누구에게 먼저 줄지 골라야 했다' },
  fire: { name: '화톳불', kind: 'thing', fact: false, line: '성벽의 밤을 버티게 하는 불. 땔감이 든다' },
  gyeok: { name: '격문', kind: 'thing', fact: false, line: '「도우러 오라」고 성 밖으로 보내는 글' },
  letter: { name: '찢어진 편지', kind: 'thing', fact: false, line: '김상헌이 찢었다고 전해 오는 화친 편지' },
  ladder: { name: '줄사다리', kind: 'thing', fact: false, line: '밤에 성벽을 넘으려는 사람들이 건 사다리' },
  cannon: { name: '대포', kind: 'thing', fact: false, line: '성 밖 비탈에서 성벽을 부순 큰 포' },
  bundle: { name: '왕자의 옷 보따리', kind: 'thing', fact: false, line: '서문에 온 보따리 — 교과서 밖 이야기' },
  jumeok: { name: '주먹밥', kind: 'thing', fact: false, line: '백성들이 뭉쳐 성벽의 군사에게 나른 밥' } };
/* 말풍선 · 명령 줄의 이름 → 도감 칸(이름 없는 「군사」 · 「대신」 · 「백성」은 남기지 않는다) */
export const WHO = { '김상헌': 'kim', '최명길': 'choi', '임금': 'injo', '막동이': 'mak', '분이': 'buni', '분이 어머니': 'bmom', '어머니': 'bmom', '분이 동생': 'sundol', '순돌이': 'sundol', '옆집 할머니': 'halmi', '할머니': 'halmi', '강 포수': 'kang', '돌쇠': 'dolsoe', '석이 형': 'seok', '돌이': 'doli' };
/* 자리마다 「나」 */
export const SELF = { king: 'injo', soldier: 'mak', folk: 'buni' };
