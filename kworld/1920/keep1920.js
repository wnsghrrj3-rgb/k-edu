/* 독립군의 1920년 · 끝나도 남는다(2026-12-08 채우기 2, 설계 ①-7)
   ① 도감에 남길 것(E) — fact: true 는 README 「사실」에 지도서 쪽수와 함께 적힌 것뿐(홍범도 · 김좌진 · 독립군 · 만주 · 봉오동 · 청산리 · 신흥 무관 학교 · 『독립신문』). 나머지 사람 · 물건 · 곳은 모두 꾸민 것.
   ② 언제 남기나 — 말을 들었을 때(WHO: 명령 칸에 뜬 이름) · 그 자리에 들어섰을 때(placeIds) · 그 일을 내 손으로 해냈을 때(TASK: 장|할 일) · 장이 끝났을 때 꼬리표로(afterIds).
   ③ 한 해 끝 화면의 「가 보지 않은 길」 · 「너라면?」 · 「다음에 열린 것」 · 족보 한 줄의 표시 — 모두 꼬리표(S.tags)에서 셈한다. 놀이 값은 건드리지 않는다. */
export const BOARD = '1920';
export const E = {
  /* 교과서(지도서 사회 5-2 266 · 272 · 287쪽)에 나오는 것 */
  hong: { name: '홍범도', kind: 'person', fact: true, line: '여러 독립군 부대를 이끌고 봉오동에서 일본군을 물리쳤다' },
  kimjj: { name: '김좌진', kind: 'person', fact: true, line: '홍범도와 함께 청산리에서 독립군 연합 부대를 이끌었다' },
  army: { name: '독립군', kind: 'person', fact: true, line: '만주와 연해주에서 무기를 들고 일본군에 맞서 싸운 군대' },
  manju: { name: '만주(간도)', kind: 'place', fact: true, line: '독립운동가들이 건너가 학교를 세우고 독립군을 기른 땅' },
  bongo: { name: '봉오동', kind: 'place', fact: true, line: '홍범도와 여러 독립군 부대가 일본군을 물리친 곳' },
  cheongsan: { name: '청산리', kind: 'place', fact: true, line: '김좌진 · 홍범도의 독립군 연합 부대가 크게 이긴 곳' },
  sinheung: { name: '신흥 무관 학교', kind: 'place', fact: true, line: '이회영이 만주에 세워 독립군을 기른 학교' },
  news: { name: '『독립신문』', kind: 'thing', fact: true, line: '감자로 버티며 눈 숲을 지난 독립군 이야기를 실었다(1921)' },
  /* 꾸민 사람 */
  mun: { name: '문 서방', kind: 'person', fact: false, line: '얼음 풀리는 강을 건널 길을 알려 준 길잡이' },
  suni: { name: '순이', kind: 'person', fact: false, line: '강 건너에서 등불을 들고 마중 나온 아이' },
  seok: { name: '석이', kind: 'person', fact: false, line: '함께 강을 건넌 동무' },
  yun: { name: '윤 교관', kind: 'person', fact: false, line: '줄 맞춰 걷기 · 지도 · 신호를 가르친 교관' },
  kang: { name: '강 포수', kind: 'person', fact: false, line: '산길을 잘 아는 포수. 늘 소식을 들고 달려온다' },
  gu: { name: '구장 할아버지', kind: 'person', fact: false, line: '상촌 마을 일을 이끄는 어른' },
  park: { name: '박 선생', kind: 'person', fact: false, line: '마을 학교에서 아이들에게 우리말을 가르친다' },
  bong: { name: '봉이', kind: 'person', fact: false, line: '무엇이든 궁금한 상촌 아이' },
  bok: { name: '복순 어멈', kind: 'person', fact: false, line: '쌀독이 비어 가도 밥을 내어 준 이웃' },
  kimno: { name: '김 노인', kind: 'person', fact: false, line: '걸음이 느려 곁에서 함께 걸어 드린 할아버지' },
  ped: { name: '낯선 봇짐장수', kind: 'person', fact: false, line: '친절하게 마을 일을 캐묻던 낯선 사람' },
  boknam: { name: '복남이', kind: 'person', fact: false, line: '마을 사람 자리의 어린 동생' },
  ojo: { name: '오 조장', kind: 'person', fact: false, line: '동쪽 봉우리를 맡은 조장' },
  sot: { name: '솥단지', kind: 'person', fact: false, line: '부대의 밥을 짓는 취사병' },
  mak: { name: '막둥이', kind: 'person', fact: false, line: '부대의 막내 신병' },
  dok: { name: '덕보', kind: 'person', fact: false, line: '꾀는 조에서 함께 뛴 병사' },
  sck: { name: '김좌진 부대 척후', kind: 'person', fact: false, line: '신호 나무에서 붉은 천으로 서로 알아본 척후' },
  /* 꾸민 물건 */
  ice: { name: '얼음장', kind: 'thing', fact: false, line: '강 위를 흐르다 붙었다 떨어지는 얼음 조각' },
  rice: { name: '쌀 한 됫박', kind: 'thing', fact: false, line: '집집이 조금씩 모아 부대에 보낸 쌀' },
  flag: { name: '붉은 신호 천', kind: 'thing', fact: false, line: '때가 되었음을 알리는 붉은 천' },
  jang: { name: '장승', kind: 'thing', fact: false, line: '골짜기 어귀의 나무 기둥. 신호 올릴 때를 잰다' },
  jige: { name: '지게', kind: 'thing', fact: false, line: '짐을 등에 지는 나무틀' },
  book: { name: '우리말 책', kind: 'thing', fact: false, line: '박 선생이 아이들을 가르치던 책' },
  ledger: { name: '쌀 낸 집 명단', kind: 'thing', fact: false, line: '봄에 쌀을 낸 집 이름을 적은 종이' },
  map: { name: '종이 지도', kind: 'thing', fact: false, line: '길과 봉우리를 읽고 갈 길을 고르는 지도' },
  bell: { name: '마을 종', kind: 'thing', fact: false, line: '위험을 온 마을에 알리는 종' },
  shoes: { name: '짚신', kind: 'thing', fact: false, line: '짚으로 삼은 신. 먼 길 가는 사람에게 건넨다' },
  coat: { name: '겨울옷 묶음', kind: 'thing', fact: false, line: '추운 숲의 밤을 견디게 해 주는 솜옷' },
  ball: { name: '주먹밥', kind: 'thing', fact: false, line: '광주리에 담아 능선 아래까지 나른 밥' },
  potato: { name: '감자', kind: 'thing', fact: false, line: '고개 아래 모닥불에서 다 같이 나눠 먹었다' },
  note: { name: '쪽지', kind: 'thing', fact: false, line: '부대와 마을 사이를 오간 짧은 글' },
  /* 꾸민 곳 */
  icepath: { name: '강을 건너는 얼음길', kind: 'place', fact: false, line: '초소 불빛을 피해 밤에 얼음을 밟고 건넌 길' },
  sang: { name: '상촌', kind: 'place', fact: false, line: '골짜기 안쪽 마을(마을 이름은 꾸민 것)' },
  school: { name: '상촌 학교 마당', kind: 'place', fact: false, line: '아이들이 우리말을 배우는 마을 학교' },
  ferry: { name: '강가 나루', kind: 'place', fact: false, line: '적을 꾀어내러 내려간 강가' },
  peaks: { name: '세 봉우리', kind: 'place', fact: false, line: '골짜기를 둘러싼 서봉 · 북봉 · 동봉' },
  pass: { name: '북쪽 고개', kind: 'place', fact: false, line: '짐꾼과 부대가 넘던 북쪽 산길' },
  glade: { name: '숲속 빈터', kind: 'place', fact: false, line: '두 부대가 모여 싸울지 피할지 의논한 자리' },
  refuge: { name: '피난 골', kind: 'place', fact: false, line: '마을 사람들이 숨어 밤을 새운 산속 골짜기' } };
/* 말을 들었을 때: 명령 칸(cmd)에 뜬 이름에 이 낱말이 들어 있으면 */
export const WHO = [['홍범도', ['hong', 'army']], ['윤 교관', ['yun', 'army']], ['오 조장', ['ojo', 'army']], ['강 포수', ['kang']], ['문 서방', ['mun']], ['순이', ['suni']], ['구장', ['gu']], ['박 선생', ['park']], ['복남이', ['boknam']], ['독립신문', ['news']]];
export function whoIds(who) { const o = []; for (const [w, ids] of WHO) if (String(who).includes(w)) o.push(...ids); return o; }
/* 그 자리에 들어섰을 때: 장을 열 때 */
const PLACE = { b11: ['icepath'], b13: ['school'], b21: ['ferry'], b23: ['peaks'], r1: ['pass'], r2: ['peaks'], v4: ['cheongsan'], r4: ['cheongsan'] };
export function placeIds(id, place) { const o = (PLACE[id] || []).slice(); if (id !== 'b11') o.push('manju'); if (/봉오동/.test(place || '')) o.push('bongo'); if (/상촌/.test(place || '')) o.push('sang'); return o; }
/* 그 일을 내 손으로 해냈을 때: 「장|할 일」 — main.js 가 「그 일의 자리(길잡이가 가리키던 곳) 22 m 안에 있었을 때만」 남긴다(남이 대신 한 일은 안 남음) */
export const TASK = {
  'b11|mun': ['mun'], 'b11|ice': ['ice'], 'b11|suni': ['suni', 'manju'],
  'b12|gu': ['gu'], 'b12|ped': ['ped'], 'b12|rice': ['rice'], 'b12|yard': ['park', 'school'], 'b12|bong': ['bong'],
  'b13|map': ['map'], 'b13|signal': ['flag'], 'b13|carry': ['pass'],
  'b21|ask': ['kang'],
  'b22|gu': ['gu'], 'b22|kim': ['kimno'], 'b22|survey': ['peaks'], 'b22|meet': ['hong', 'army'],
  'b23|hush': ['jang'], 'b23|sig': ['flag'],
  'b31|hong': ['hong', 'army'], 'b31|carry': ['jige'], 'b31|gu': ['gu', 'book', 'ledger'], 'b31|bye': ['bong', 'shoes'],
  'b32|map': ['map'], 'b32|tree': ['flag', 'sck'], 'b32|outB': ['glade'], 'b32|meet': ['kimjj', 'hong', 'army'],
  'b51|kang': ['kang'], 'b52|potato': ['potato'], 'b52|top': ['pass'],
  'v1|les': ['park', 'school'], 'v1|rice': ['rice'], 'v1|ped': ['ped'], 'v1|river': ['shoes'], 'v1|kim': ['kimno'],
  'v2|kim': ['kimno'], 'v2|lamp': ['refuge'], 'v2|hush': ['boknam'], 'v2|rice': ['ball', 'sot'],
  'v3|ask': ['book', 'ledger'], 'v4|roll': ['ball'],
  'r1|note': ['note', 'kang'], 'r1|give': ['park'], 'r1|bong': ['bong'],
  'r2|note': ['note', 'hong', 'army'], 'r2|n1': ['yun'], 'r2|e1': ['ojo'], 'r2|rock': ['jang'],
  'r3|tree': ['flag', 'sck'], 'r3|tell': ['hong', 'army'],
  'r4|tell': ['sot', 'ball'], 'r4|note': ['note', 'kang'],
  'r5|news': ['kang'], 'r5|look': ['pass'] };
/* 장이 끝났을 때: 꼬리표로 — 내가 고르고 내 손으로 한 것만 */
const FW = { seok: 'seok', bong: 'bong', gujang: 'gu', sun: 'suni', kang: 'kang', sot: 'sot', mak: 'mak', dok: 'dok' };
export function afterIds(id, T) {
  const o = [], me = (by) => by && Object.values(by).includes('me');
  if ((id === 'b11' || id === 'r1') && T.seok) o.push('seok');
  if (id === 'b22' && T.food && T.food !== 'none') o.push('bok');
  if (id === 'b31' && (T.carry || []).includes('coat')) o.push('coat');
  if (id === 'b51' && T.b51 && me(T.b51.by)) o.push('bell');
  if (id === 'v3' && T.v3) for (const k of T.v3.given || []) if (E[k]) o.push(k);
  if (id === 'v5' && T.v5 && me(T.v5.by)) o.push('bell');
  if (id === 'r5' && T.r5 && me(T.r5.by)) o.push('bell');
  if ((id === 'b52' || id === 'v5' || id === 'r5') && FW[T.farewell]) o.push(FW[T.farewell]);
  return o; }
/* 4막(청산리 판)을 마친 값이 돌아왔을 때 — 청산리 판은 건드리지 않고 이쪽에서 남긴다 */
export function act4Ids(A4) { const t = (A4 && A4.pass && A4.pass.tags) || {}, o = ['cheongsan', 'kimjj', 'army']; if (t.hongCame) o.push('hong'); return o; }

/* ───── 한 해 끝 화면: 꼬리표에서 셈하는 세 칸 ───── */
const RN = { scout: '척후', villager: '마을 사람', runner: '연락원' };
const VN = { sang: '상촌', jung: '중촌', ha: '하촌' };
const RWHAT = { scout: '살피고 엎드리고 신호를 올리며 싸움터 한가운데에서 한 해를 겪는다', villager: '싸움은 멀리서 소리로만 듣고, 쌀 · 주먹밥 · 숨기기로 같은 한 해를 겪는다', runner: '쪽지를 품고 부대와 마을 사이를 뛰며 같은 한 해를 겪는다' };
const josa = (w, a, b) => { const c = (w || '').charCodeAt((w || '').length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
/* 「가 보지 않은 길」 — 고르지 않은 쪽과 그랬다면 열렸을 것(고르기 카드에 적혀 있던 얻는 것 · 잃는 것 그대로). 2~4줄 */
export function notTaken(role, X, done) {
  const L = [], add = (a, b) => { if (L.length < 3) L.push([a, b]); };
  if (role === 'scout') {
    if (X.carry) { const no = ['coat', 'rice', 'ammo'].filter((k) => !X.carry.includes(k)), k = no[0];
      if (k === 'coat') add('3막 · 겨울옷을 졌다면', '청산리의 추운 밤마다 부대가 줄지 않았을 것이다.'); else if (k === 'rice') add('3막 · 쌀을 졌다면', '숲에서 덜 굶었을 것이다(배고픔 −12).'); else if (k === 'ammo') add('3막 · 탄약을 졌다면', '싸울 때 쓸 탄약이 15 더 있었을 것이다.'); }
    if (X.council === 'fight') add('3막 · 회의에서 「피한다」를 골랐다면', '하룻밤 쉬고(배고픔 −6 · 부대 +2) 떠나지만, 청산리에서 적이 더 가까이 와 있었을 것이다.');
    else if (X.council === 'avoid') add('3막 · 회의에서 「싸운다」를 골랐다면', '밤새 자리를 잡느라 배가 더 고프지만, 청산리를 포위망이 덜 조여진 채 시작했을 것이다.');
    const b = X.b51; if (b && b.pick && b.rank) { const top = b.rank[0];
      if (b.pick !== top) add(`5막 · ${VN[top]}부터 달려갔다면`, '수색대가 가장 먼저 닿는 마을에, 내가 먼저 닿았을 것이다.');
      else { const o = b.rank[b.rank.length - 1]; add(`5막 · ${VN[o]}부터 달려갔다면`, `가장 위험했던 ${josa(VN[top], '이', '가')} 뒤로 밀려, 그 마을에 늦었을지 모른다.`); } }
    if (L.length < 2 && X.peddler) { if (X.peddler === 'talk') add('1막 · 봇짐장수에게 모른다고 했다면', '말이 새어 나가지 않아 흔적이 남지 않았을 것이다.'); else add('1막 · 봇짐장수에게 부대 이야기를 했다면', '떡은 얻어먹지만 말이 새어 나가 흔적이 8 남았을 것이다.'); }
    if (L.length < 2 && X.food && X.food !== 'none') { if (X.food === 'eat') add('2막 · 복순 어멈의 밥을 마음만 받았다면', '배는 그대로 고프지만 마당에 먹은 자리가 남지 않았을 것이다.'); else add('2막 · 복순 어멈의 밥을 고맙게 받았다면', '배는 든든하지만(배고픔 −18) 마당에 먹은 자리가 남았을 것이다(흔적 +6).'); }
  } else if (role === 'villager') {
    const v3 = X.v3, v4 = X.v4, v5 = X.v5;
    if (v3 && v3.give && v3.give.length) { const no = ['coat', 'rice', 'shoes'].filter((k) => !v3.give.includes(k)), k = no[0];
      if (k === 'coat') add('3막 · 솜옷도 내줬다면', '부대는 숲의 추운 밤을 견디지만, 우리 겨울이 더 빠듯했을 것이다.'); else if (k === 'rice') add('3막 · 쌀도 내줬다면', '부대는 숲에서 덜 굶지만, 복남이의 겨울 끼니가 줄었을 것이다.'); else if (k === 'shoes') add('3막 · 짚신도 내줬다면', '부대는 덜 지치지만(부대 +3), 마을 사람들이 닳은 신으로 겨울을 났을 것이다.');
      else add('3막 · 셋 가운데 하나를 남겼다면', '부대에 간 것은 줄지만, 우리 집 겨울이 덜 빠듯했을 것이다.'); }
    if (v3 && v3.books) { if (v3.books === 'stove') add('3막 · 우리말 책을 숨겼다면', '봄에 다시 꺼내 아이들 공부가 이어졌을 것이다(마을 +4).'); else add('3막 · 우리말 책을 태웠다면', '찾아낼 것은 없어지지만, 아이들이 책을 잃었을 것이다(마을 −2).'); }
    if (v4 && v4.route) { if (v4.route === 'A') add('4막 · 소 길로 올랐다면', '광주리는 덜 흔들리지만, 훤히 난 길에 흔적이 남았을 것이다(흔적 +3).'); else add('4막 · 비탈 지름길로 올랐다면', '빨리 닿고 숲에 가리지만, 가파른 데서 뛰면 주먹밥이 굴러떨어졌을 것이다.'); }
    if (L.length < 3 && v5 && v5.first) { if (v5.first === 'sang') add('5막 · 중촌부터 달려갔다면', '중촌 젊은이가 하촌까지 이어 달리고, 상촌은 어머니가 먼저 문을 두드렸을 것이다.'); else add('5막 · 상촌부터 돌았다면', '우리 마을은 내 손으로 깨우지만, 중촌 종이 늦으면 하촌까지 이어 달리지 못했을 것이다.'); }
  } else {
    const r3 = X.r3, r4 = X.r4, r5 = X.r5;
    if (r3 && r3.carry && r3.carry !== 'none') { if (r3.carry === 'note') add('3막 · 모일 곳을 외워 갔다면', '검문이 뒤져도 아무것도 없지만, 홍범도 앞에서 셋을 맞게 말해야 했을 것이다.'); else add('3막 · 쪽지를 품고 갔다면', '틀릴 일은 없지만, 검문이 짐을 뒤지면 쪽지가 보였을 것이다.'); }
    if (r4 && r4.route && r4.route !== 'none') { if (r4.route === 'ridge') add('4막 · 큰길로 뛰었다면', '내내 뛸 수 있고 적 눈에서 멀지만, 멀고 길목에 검문이 있었을 것이다.'); else add('4막 · 능선 지름길로 뛰었다면', '가깝고 검문이 없지만, 민둥 등성이에서 건너편 망원경에 보였을 것이다.'); }
    if (r5 && r5.first) { if (r5.first === 'ha') add('5막 · 중촌부터 달려갔다면', '덜 뛰지만, 강에서 가장 가까운 하촌까지는 빠듯했을 것이다.'); else add('5막 · 하촌부터 달려갔다면', '강에서 가장 가까운 마을에 먼저 닿지만, 중촌을 지나쳤다가 다시 올라와야 했을 것이다.'); }
    if (L.length < 3 && r3 && r3.way1 && r3.way1 !== 'none') { if (r3.way1 === 'hide') add('3막 · 검문에서 「약초 캐는 아이」라고 둘러댔다면', '숨지 않고 지나가지만, 바구니가 비었으면 오래 붙잡혔을 것이다.'); else add('3막 · 검문을 숨어서 넘었다면', '군인과 말을 섞지 않고, 얼굴도 기억되지 않았을 것이다.'); }
  }
  const other = ['scout', 'villager', 'runner'].filter((r) => r !== role), fresh = other.filter((r) => !(done && done[r]));
  for (const r of (fresh.length ? fresh : other).slice(0, L.length >= 3 ? 1 : 2)) L.push([`${josa(RN[r], '으로', '로')} 했다면`, RWHAT[r] + '.']);
  return L.slice(0, 4); }
/* 「너라면?」 — 내가 한 가장 큰 선택에 붙인 물음 하나 */
export function askYou(role, X, saved) {
  const base = '너라면 배고픈 부대를 위해 마을에 밥을 얻으러 들어갔겠는가? 그 밥이 마을에 남긴 흔적까지 생각하면?';
  if (role === 'scout') {
    if (X.b51 && X.b51.pick && saved < 3) return `세 마을을 다 돌 틈이 없던 새벽, 나는 ${VN[X.b51.pick]}부터 달려갔다. 너라면 어느 마을부터 갔겠는가 — 흔적이 많은 마을? 가까운 마을? 까닭도 말해 보자.`;
    if (X.food && X.food !== 'none') return `봉오동 전날 밤, 나는 복순 어멈의 밥을 ${X.food === 'eat' ? '고맙게 받았다 — 부대는 배를 채웠지만 마당에 흔적이 남았다' : X.food === 'pack' ? '주먹밥으로만 싸 갔다 — 흔적은 적었지만 배는 덜 찼다' : '마음만 받았다 — 마을 몫은 남겼지만 부대는 배고픈 채였다'}. ${base}`;
    if (X.council) return `숲속 회의에서 나는 「${X.council === 'avoid' ? '피한다' : '싸운다'}」 쪽이었다. 너라면 지친 부대를 쉬게 했겠는가, 좋은 자리를 먼저 잡았겠는가?`;
    if (X.b51 && X.b51.pick) return `첫눈 내린 새벽, 나는 ${VN[X.b51.pick]}부터 달려갔다. 너라면 어느 마을부터 갔겠는가? 까닭도 말해 보자.`;
    return base; }
  if (role === 'villager') { const v3 = X.v3, v5 = X.v5, GN = { rice: '쌀', shoes: '짚신', coat: '솜옷' };
    if (v3 && v3.give && v3.give.length) return `떠나는 부대에 나는 ${josa(v3.give.map((k) => GN[k] || k).join(' · '), '을', '를')} 내주었다. 너라면 우리 집 겨울 몫에서 무엇을 내주고, 무엇을 남겼겠는가?`;
    if (v5 && v5.first) return `수색대가 온다는 새벽, 나는 ${VN[v5.first]}부터 달려갔다. 너라면 우리 마을부터 깨웠겠는가, 아래 마을부터 달려갔겠는가?`;
    return '싸움터에 들어가지 못하는 자리에서, 너라면 부대를 위해 무엇을 했겠는가?'; }
  const r3 = X.r3, r4 = X.r4;
  if (r3 && r3.carry && r3.carry !== 'none') return `다른 부대와 모일 곳을 나는 ${r3.carry === 'mind' ? '외워서' : '쪽지로 품고'} 돌아왔다. 너라면 검문을 넘을 때 쪽지를 품었겠는가, 외웠겠는가?`;
  if (r4 && r4.route && r4.route !== 'none') return `어랑촌의 한낮, 나는 ${r4.routeName || '그 길'}로 뛰었다. 너라면 가깝지만 눈에 띄는 길과 멀지만 숨겨진 길 가운데 어느 쪽으로 뛰었겠는가?`;
  return '한곳에 머물지 못하고 소식을 들고 뛰는 자리 — 너라면 가장 먼저 누구에게 알렸겠는가?'; }
/* 「다음에 열린 것」 — 이 판의 자리 셋은 처음부터 열려 있다(잠긴 것이 없다). 그래서 「무엇을 걸었고 무엇이 남았나」를 사실대로 적는다 */
export function openedNow(role, done, tryLine, n) {
  const all = ['scout', 'villager', 'runner'], left = all.filter((r) => !(done && done[r]));
  const row = all.map((r) => { const d = done && done[r]; return `<span class="${d ? 'ok' : ''}">${d ? '✔' : '☐'} ${RN[r]}${d ? ` — 한 해를 마침${d.star ? ' ' + '★'.repeat(d.star) : ''}` : ' — 아직 걷지 않았다'}</span>`; }).join('');
  const next = left.length ? `다음에는 「${RN[left[0]]}」 자리로 — ${RWHAT[left[0]]}.` : `자리 셋을 다 걸었다 — <b>다 열렸다.</b>${tryLine ? ` 이번엔 다른 길로: ${tryLine}` : ' 이번엔 다른 길을 골라 다시 걸어 보자.'}`;
  return `<p>이 판의 자리 셋은 처음부터 모두 열려 있다. 지금까지 걸은 자리:</p><div class="seats">${row}</div><p>${next}</p>${role === 'scout' ? '<p>4막 「청산리 엿새」는 청산리 판에서 따로도 해 볼 수 있다.</p>' : ''}<p>이 한 해는 📜 족보에 한 줄로, 만난 사람 · 물건 · 곳 ${n}가지는 📖 도감에 남았다.</p>`; }
/* 족보 한 줄의 표시(넷~여섯): 자리 · 남은 사람 · 지켜 낸 마을 · 흔적 · 내가 고른 길 · 마지막 인사 */
export function trailMarks(role, X, B, saved, unitOk) {
  const M = [{ t: `${RN[role]}의 자리`, ok: true }, { t: `👥 부대에 남은 사람 ${Math.round(B.troop)}`, ok: !!unitOk }, { t: `🏘 지켜 낸 마을 ${saved}/3`, ok: saved >= 3 }, { t: `👣 흔적 ${Math.round(B.trace)}`, ok: B.trace <= 30 }];
  if (role === 'scout') { if (X.b51 && X.b51.pick) M.push({ t: `${VN[X.b51.pick]}부터 달려갔다`, ok: X.b51.pick === (X.b51.rank || [])[0] }); else if (X.council) M.push({ t: `회의 — ${X.council === 'avoid' ? '피하기로' : '싸우기로'}`, ok: true }); }
  else if (role === 'villager') { const GN = { rice: '쌀', shoes: '짚신', coat: '솜옷' }; if (X.v3 && X.v3.give && X.v3.give.length) M.push({ t: `내준 것 — ${X.v3.give.map((k) => GN[k] || k).join(' · ')}`, ok: true }); }
  else if (X.r4 && X.r4.route && X.r4.route !== 'none') M.push({ t: `${X.r4.routeName || '길'}로 뛰었다`, ok: !!X.r4.ok });
  if (X.farewellName) M.push({ t: `${josa(X.farewellName, '과', '와')} 인사`, ok: true });
  return M.slice(0, 6); }
