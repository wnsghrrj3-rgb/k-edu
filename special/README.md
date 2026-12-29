# 특별한 수업 (`/special/`)

- 주소: `/special/` → `/special/scenes/store/` 로 넘어간다.
- 설계서(정본) · 만드는 차례 · 진행 상태: 핸드오프 저장소 `special/` 의 샘플 설계 v2 · 지시문 v2 · 첫 화면 만드는 법 · `_STATUS.md`
- 원칙: 3D 장면이 곧 화면이다. 그림이 통과하기 전에는 기능을 얹지 않는다.

## 파일

| 파일 | 하는 일 |
|---|---|
| `scenes/store/index.html` · `main.js` | 화면 한 장. 장면을 띄우고, 문을 누르면 들어간다. 위의 순서 띠와 왼쪽 아래 쉬기는 장면을 작게 찍은 그림이다 |
| `scenes/store/scene.js` | Three.js 장면: 재질, 빛 세 갈래, 그림자, 후처리(먼 곳 흐림 · 닿는 곳 어둠 · 빛 번짐 · 톤), 문 · 아이 · 카메라 흐름, 연출 설정 반영 |
| `scenes/store/textures.js` | 바닥 · 벽 · 천장 무늬를 그 자리에서 만든다 |
| `scenes/store/assets/store.glb` · `store.json` | 가게 모델과 상품 놓인 자리(같은 상품은 한 번에 그린다) |
| `scenes/store/assets/people.glb` | 아이 · 점원 · 손님. 뼈대와 숨쉬기 · 걷기 |
| `scenes/store/assets/basket.glb` | 장보기 바구니(`tools/make_basket.py`, 블렌더). 가게 파일과 따로다: 장면이 문 안쪽 창가에 더미로 놓고(걷는 길에서 막힌 자리), 목록이 둘 · 셋이면 아이가 하나를 든다 |
| `scenes/store/assets/labels.jpg` · `signs.png` | 지어낸 상품 포장과 간판 · 안내 그림. 실제 상표는 없다 |
| `scenes/store/tools/` | 다시 만드는 도구. `make_labels.mjs`(포장 · 간판) · `make_store.py`(블렌더, 가게) · `make_people.py`(블렌더, 사람) · `make_items.mjs`(살 것의 자리) · `check_route.mjs`(걷는 길 검사) · `sight.mjs`(잘 보이는 화면 검사) · `shot_items.mjs`(물건 · 묶음 그림) · `shot.mjs`(화면 캡처) |
| `scenes/store/items.js` | 살 것의 표(서른한 가지): 이름 · 갈래 · 지어낸 값 · 진열 모델의 이름 · 크기. 옛 주소의 `milk` · `water` · `snack` 은 `milk_white` · `pet_water` · `box_cookie` 로 읽는다 |
| `scenes/store/assets/items.json` | 물건마다의 자리(진열된 것 가운데 하나 · 아이가 서는 자리 · 자리 이름 · 찾을 때와 집을 때의 화면). `tools/make_items.mjs` 가 만든다. 여기에 없는 물건은 살 것에 나오지 않는다 |
| `scenes/store/assets/groups.json` | 갈래 묶음(가게 안에서 아이가 고르기): 갈래마다 한 화면에 나란히 보이는 물건들 · 서는 자리 · 그 화면. `tools/make_items.mjs groups=1` 이 만든다(물건마다 화면 높이의 12% 이상 · 서로 가리지 않음을 세 크기에서 잰다). 여기에 없는 갈래는 「○○ 가운데 하나」로 나오지 않는다 |
| `scenes/store/guide_data.js` | 길잡이의 글. `guideOf(살 것 목록)` 이 여덟 단계의 문장을 짓는다(목록이 하나면 예전과 같은 문장). 물어보기의 대답은 「저기 ○○에 있어요」 하나, 자리 이름은 다섯(냉장고 · 과자 칸 · 음료 칸 · 라면 칸 · 먹을 것 칸) |
| `scenes/store/setup.js` | 맞춘 값과 주소: `readSetup` · `setupParams` · `startUrl`(살 것 `?list=` · 가게 이름 `?shop=` · 손님 `?guests=0\|1\|2` · 누르기 · 보이는 것), 묶음 넷(`BUNDLES`), 이 기기에 간직하기(`kedu-sp:sets:v1`). 뒤 관문의 것은 `CAN` 에 이름이 들어올 때까지 화면에 나오지 않는다 |
| `js/ownitems.js` · `scenes/store/ownmesh.js` · `scenes/store/assets/own.json` | 물건 직접 넣기(골라 사기 관문 7): 기기 안 저장소(`kedu-sp-items`)에 넣기 · 꺼내기 · 지우기 / 고른 모양(팩 · 병 · 캔 · 봉지 · 상자 · 컵 · 삼각 · 그 밖)에 사진을 앞면으로 붙인 물건 / 「오늘의 물건」 칸의 자리(`tools/make_items.mjs own=1` 이 문 가까운 눈높이 칸을 미리 정해 적는다. `store.glb` 는 다시 굽지 않는다) |
| `scenes/store/list/` · `scenes/store/real/` · `scenes/store/listdata.js` | 그림 목록(종이 한 장: A4 가로를 반으로 접는 크기 / 폰에서는 누르면 옅어지는 목록) · 진짜 가게로 한 장(가기 전 · 그곳에서 · 다녀와서). 둘 다 주소의 맞춘 값(`?list=` …)을 그대로 읽는다 |
| `scenes/store/pay.js` · `money.js` | 돈 내기. `pay.js` 는 셈만 한다(천 원의 장수 · 거스름돈 · 동전. 화면도 장면도 모른다 — 맞추기 한 장 · 장면 · `tools/check_pay.mjs` 가 같이 쓴다). `money.js` 는 장면에 놓이는 물건: 연습용 돈(푸른 천 원, 귀퉁이에 「연습용」. 진짜 돈의 그림이 아니다) · 동전(오백 원 · 백 원) · 영수증 · 돈 접시 · 봉투. 가게 파일은 다시 굽지 않는다 |
| `scenes/store/set/` | 맞추기 한 장 「살 것 정하기」. 장면을 띄우지 않는 가벼운 화면: 오늘 살 것 · 묶음 넷 · 물건 그림 격자 · 가게 이름 · 손님 · 더 맞추기(누르기 · 보이는 것) · 이대로 시작 · 주소 복사 · 큐알 · 이 기기에 간직하기 |
| `scenes/store/img/items/` · `img/groups/` · `img/sets/` | 물건 그림(4:5) · 갈래 그림(4:3, 그 갈래의 것들을 나란히) · 묶음 그림(4:3). 물건 · 갈래 그림과 묶음 「심부름 셋」은 장면의 「찍어 두는 자리」(`scene.shootSet`: 가게의 그 모델을 같은 빛 아래 빈 판 위에 놓고)에서 찍는다. 납작한 기호 그림이 아니다 |
| `js/choose.js` | 고르기(아이가 고르기): 고르기 판(`createChooser`: 큰 그림 둘 · 셋 · 넷, 자리를 섞는다) · 차례로 밝혀 주기와 도움 사다리(`createCycle`: 8초 → 한 바퀴 읽어 주기 → 8초 → 차례로 밝혀 주기 세 바퀴 → 어른 손잡이 밝히기. 대신 골라 주지 않는다). 가게 안 갈래 고르기도 같은 차례를 쓴다 |
| `js/setup.js` | 맞추기 한 장의 공용 틀(골라 사기 관문 8). 장면이 「맞출 수 있는 것」 표(줄마다 고르기 · 그림 고르기 · 숫자 · 이름 칸)를 내놓으면 `createSetup` 이 화면 한 장을 그린다: 맨 위 「오늘의 것」 카드 · 줄들 · 접어 둔 판 · 이대로 시작 · 주소 복사 · 아이 태블릿에서 열기(큐알) · 이 기기에 간직하기. 들고 가는 값(`carry`) · 간직하기(`keptStore`) · 주소 복사(`copyText`)는 편의점의 맞추기도 같이 쓴다(편의점의 물건 그림 격자는 그 장면의 것 그대로) |
| `scenes/bus/setup.js` · `scenes/bus/set/` | 버스의 맞춘 값과 주소(`?num=1~99` · `?color=green\|blue\|red\|yellow` · `?to=<내릴 곳>` · `?via=<지나는 곳,지나는 곳>`, 이름은 여덟 글자까지) · 맞추기 한 장 「버스 정하기」. 처음 값(초록 3번 · 빵집 · 놀이터 · 도서관)은 주소에 적지 않아 옛 주소가 그대로다. 번호 판 · 번호 카드 · 정류장 표지 · 버스 안 띠는 `draw.js` 가 그 값으로 그리고, 버스 몸의 색은 띄울 때 칠한다(모델을 다시 굽지 않는다) |
| `scenes/bus/img/set/` | 「버스 정하기」의 버스 그림 넷(색마다 한 장, 옆 번호 판은 비워 찍고 화면이 그 자리(`plate.json`)에 지금 번호를 겹쳐 그린다). `scenes/bus/tools/shot_set.mjs` 가 찍는다 |
| `scenes/subway/` | 지하철 타고 가기(지하철 묶음 설계 3장). 공간 셋(개찰구 홀 · 승강장 · 열차 안), 여덟 단계(카드 찍기 · 방향 보기 · 기다리기 · 내린 뒤에 타기 · 자리 잡기 · 타고 가기 · 내릴 역에서 내리기 · 나가며 카드 찍기). `setup.js` 가 주소를 읽고 쓴다(`?color=green\|blue\|orange\|purple\|red\|yellow` · `?line=1~9` · `?start=`(타는 역. 손으로 적은 `?from=` 도 읽는다) · `?to=` · `?via=…,…\|none` · `?ends=…,…` · `?do=all\|in\|ride\|out` · `?seat=none` · `?odd=crowd\|card` · `?level=2\|3` · `?step=1\|2\|3`). `set/` 맞추기 한 장(묶음 넷) · `card/` 가는 길 카드(A4) · `real/` 진짜 지하철로. 모델은 `tools/make_station.py` · `make_train.py` · `make_places.py`(블렌더)가 `assets/` 와 `img/place_*.jpg` 를 짓고, 순서 띠 그림은 `tools/posters.js`(노선 색마다 `img/steps/<색>_*.jpg`)가 장면에서 찍는다 |
| `js/qr.js` | 큐알을 그 자리에서 그린다(주소를 밖으로 보내지 않는다) |
| `js/stairs.js` | 계단 셋(지하철 묶음 설계 2.1): 쉬움 / 보통 / 스스로. 주소 `?step=1\|2\|3` 이 그 계단의 값(누르기 · 보이는 것 · 도움이 나오는 때 `?wait=` · 「다음」 단추 `?next=` · 고르기 · 뜻밖의 일)을 **주소에 없는 열쇠에만** 채운다(낱낱의 값이 주소에 있으면 그것이 이긴다. `?step` 이 없는 옛 주소는 예전 그대로). 장면은 계단마다의 값 표만 내놓는다(`STAIRS_STORE` · `STAIRS_BUS` · `STAIRS_COMMON`). 맞추기 한 장 맨 위의 한 줄(`stairRow`) · 소개 판의 한 줄(`stairIntro`: 텃밭 · 병원 · 미용실 · 횡단보도) · 끝 화면 어른 손잡이 판의 상자(`stairBox`: 지금 계단 · 한 계단 위로 / 아래로 · 오늘 한 것 한 장). **올려 볼까요**: 이 창에서 같은 장면 · 같은 계단을 두 판 이어서 모든 단계를 도움 0~1 로 마치면 그 상자에 「다음에는 한 계단 위로 해 볼까요」가 뜬다(도움 3 이 두 판 이어지면 「한 계단 아래로 해 볼까요」). 스스로 올리지 않고, 아이 화면에는 아무것도 없다. 판의 기록에 `stair` 가 같이 남는다(창이 열린 동안만) |
| `js/learns.js` · `today/` | 오늘 한 것 한 장(`/special/today/`, 지하철 묶음 설계 2.2): 이 창에서 한 판들(시연 기억의 `runs`, 열두 판까지)을 종이 한 장(A4 세로)으로. 날짜 · 이름을 손으로 쓸 빈 줄 · 판마다 장면 그림 · 맞춘 것 한 줄 · 계단 · 단계마다 도움의 이름(혼자 / 살짝 알려 줌 / 길을 알려 줌 / 먼저 보여 줌) · 스스로 고른 것 · 물어본 것 · 쉰 것 · 배우는 것(장면마다 쉬운 말 세 줄, `js/learns.js`) · 다음에 해 볼 것. 숫자 점수 · 그래프 · 등수 · 걸린 시간이 없다. 단추 둘 「인쇄」 「글로 복사」. **적어 두지 않는다. 창을 닫으면 없다. 밖으로 보내지 않는다**(기기에 새로 적는 것이 없다). 여는 곳: 끝 화면의 어른 손잡이 판 · 선생님 화면 맨 위 |
| `js/josa.js` | 낱말 뒤에 붙는 말(을/를 · 이/가 · 은/는 · 와/과 · 로/으로)과 이름 잇기 |
| `js/sense.js` | 아이마다의 연출 설정(v1 에서 남김). 기본은 가장 낮은 자극 |
| `js/record.js` · `js/sound.js` | 기록 · 소리(v1 에서 남김. 아직 이 화면에 잇지 않았다) |
| `old/` | 12-07 예전 샘플 |

## 다시 만들기

```
node special/scenes/store/tools/make_labels.mjs
blender -b --python special/scenes/store/tools/make_store.py -- special/scenes/store/assets
blender -b --python special/scenes/store/tools/make_people.py -- special/scenes/store/assets
blender -b --python special/scenes/store/tools/make_basket.py -- special/scenes/store/assets/basket.glb
```

살 것의 자리를 다시 잡을 때(가게 모델이나 물건의 표를 고친 뒤):

```
node special/scenes/store/tools/make_items.mjs [only=<물건,물건>] [shots=<찍을 폴더>]   # assets/items.json 과 handoff 의 _STATUS_shop.md 「살 것에서 내린 물건 · 까닭」을 적는다(스물다섯 넘게 통과해야 0)
node special/scenes/store/tools/check_pay.mjs                                       # 돈 내기의 셈: 물건 하나 · 둘 · 셋의 모든 짝과 100~9,900원의 모든 합에서 장수 · 거스름돈 · 동전(「틀린 셈 0」)
node special/scenes/store/tools/check_route.mjs                                     # 서는 자리끼리 오가는 길이 진열대나 서 있는 손님을 뚫지 않는지
node special/scenes/store/tools/sight.mjs item=all                                  # 물건마다, 장면을 처음부터 돌려 찾기 · 집기 화면에서 물건이 잘 보이는지(세 크기)
```

`make_items.mjs` 는 물건마다 손이 닿는 높이(0.6~1.4m, 없으면 0.45~1.6m)에 나란히 놓인 같은 물건의 한 줄에서 한가운데 것을 고르고, 통로 쪽으로 0.5m 나온 곳에서 한 뼘 반 옆으로 비켜 설 자리를 잡는다. 화면은 재서 정한다(세 크기 1920×1080 · 1366×768 · 1024×768 모두에서):

- 집기 화면: 진열 면을 똑바로 마주 본다(통로가 좁으면 맞은편 진열대 위에서 조금 내려다본다). 물건이 한가운데(가로 10% · 세로 14% 안)에, 낱개 하나가 화면 높이의 18% 넘게(22%에 맞춘다. 작은 것 · 냉장고의 것은 30%, 납작한 것은 너비의 반을 높이로 친다), 화면 한가운데로 쏜 선이 그 물건에 맨 먼저 닿고, 가림이 없다. 그 물건과 아래 값표는 위의 순서 띠 · 아래의 이름표에 덮이지 않는다. 아이의 몸은 가운데 띠(24~76%) 밖에, 냉장고의 문설주와 열린 문짝은 가운데 72% 밖에 있고, 진열 면보다 앞에 선 것(벽 진열대의 옆판 따위)이 화면 가운데에 들어오지 않는다
- 살 것 하나: 나란히 놓인 같은 물건 가운데 그 한 개만 따로 꺼내 2cm 앞으로 · 조금 크게(옆의 것 · 위 선반에 닿지 않는 만큼, 많아야 1.15배) · 조금 밝게 놓는다. 집으면 그것이 그대로 손으로 간다(크기가 바뀌지 않는다)
- 값표: 가게 모델의 선반 띠에 찍혀 있던 숫자(물건과 상관없이 900 · 1000 · 1100…)는 띠 그림에서 지우고, 맨 앞줄 낱개마다 그 물건의 값이 적힌 값표를 장면이 뜰 때 붙인다. 살 것 하나의 값표만 노랗다(가게 모델은 다시 굽지 않는다. 냉장고 선반에는 처음부터 값표 띠가 없다)
- 찾기 화면: 가게를 돌리지 않고 위에서 내려다본다. 들어온 자리와 그 칸과 서는 자리가 한 화면에 들고, 가게 밖이 화면의 36%를 넘지 않고, 문 앞 깔개(글씨가 밖을 본다)는 넣지 않는다. 가는 곳은 주황 바닥 고리(어두운 테두리)가 밝히고, 고리는 위아래 띠에 걸리지 않고 들어온 아이와 겹치지 않는다. 아이 머리 위에 「나」가 뜬다. 찾고 집는 동안에는 줄 · 계산대의 고리를 끈다
- 집은 뒤의 화면: 물건이 선반을 떠나면 아이가 통로 쪽으로 돌아서고, 화면은 아이를 앞에서(통로가 좁으면 맞은편 진열대 위에서, 안 되면 통로를 따라 옆에서) 본다. 아이의 머리(화면 높이의 30% 아래)와 든 물건이 다 화면 안에, 위아래 띠 밖에, 가림 없이(냉장고의 열린 문짝 너머로 보지 않는다). 걸음 이름이 「줄 서기」로 바뀔 때 화면도 같이 넘어간다
- 눈높이 화면(`?level=3`): 아이 어깨 너머. 여기서도 집는 물건은 가운데 15% 안 · 12% 넘게 · 가림 없이 보이고, 아이 머리는 다 보이고 크지 않거나(물건 · 든 손을 덮지 않고) 아예 화면 밖이다(그런 자리가 없으면 집기 화면을 쓴다). 냉장고의 물건은 집기 전까지 닫힌 유리문 너머로 보인다(처음의 우유 화면과 같다)

떨어진 물건은 살 것에서 내리고 까닭을 적는다. 냉장고의 문은 장면이 뜰 때 여덟 짝으로 나눠 어느 문이든 열린다(가게 모델은 다시 굽지 않는다).

## 확인

- `scenes/store/?item=<물건>` 살 것을 정해 연다(`milk_choco` · `cup_mild` · `tissue` …, 옛 이름 `milk` · `water` · `snack` 도 된다).
- `scenes/store/?list=<물건,물건,물건>` 장보기 목록(셋까지. 낱개와 갈래째 `g:drink` 를 섞을 수 있다). 둘부터는 바구니를 들고 차례로 담아, 계산대에 바구니째 올린다(점원이 하나씩 찍을 때마다 「삑」과 함께 계산대 화면에 그림이 쌓인다). `&pick=child` 면 낱개 칸마다 시작에서 고르기 판이 차례로 뜬다(앞에서 고른 것은 다음 판에서 빠진다). `&level=3` 이면 목록의 다른 것 앞에 서거나 그것을 눌러 차례를 바꿀 수 있다. 기록에는 여덟 단계는 그대로이고 물건마다의 도움이 `items` 로 더해진다.
- `scenes/store/?pay=card|cash|cash2|ask|ask2` 내는 것: 카드(처음 값) · 돈 그냥 내기(든 돈을 한 번에) · 돈 넉넉히 내기(천 원을 한 장씩, 합과 같거나 넘으면 점원이 받는다. 합 9,000원까지) · 아이가 고름(카드 그림 · 돈 그림. `ask2` 는 돈이면 넉넉히 내기). `?price=1` 값 보이기(선반 값표 · 할 일 카드 · 계산대 화면의 합. 넉넉히 내기는 같이 켜진다. 끄면 화면에 숫자가 없다) · `?bag=1` 봉투 묻기(목록이 둘 · 셋일 때. 「봉투에 담기」 / 「그냥 들고 가기」)
- `scenes/store/set/` 살 것 정하기(맞추기 한 장). 「이대로 시작」은 `scenes/store/?list=…&shop=…&guests=…&mode=child` 로 간다. 주소가 곧 맞춘 값이다.
- 아이가 고르기: `?pick=child`(시작의 고르기 판) · `?of=2|3|4`(몇 가운데) · `?cand=<물건,물건>`(어른이 넣은 후보. 비우면 서로 다른 갈래에서 스스로) · `?list=g:<갈래>`(갈래째: 가게 안에서 고른다. `g:drink` `g:soda` `g:bag` `g:box` `g:cup`). 쉬운 누르기(`?ease=one`)에서는 그림이 차례로 밝아지고(2.5초, 빠르기 느림이면 3.5초) 밝을 때 어디든 누르면 그것이 골라진다. 고른 것은 기록 한 줄의 `chose` 에 남는다(창이 열린 동안만)
- 갈래 묶음 · 갈래 그림을 다시 만들 때: `node special/scenes/store/tools/make_items.mjs groups=1`(10분쯤) → `node special/scenes/store/tools/shot_items.mjs only=groups`
- `scenes/store/?shop=<가게 이름>` 간판과 계산대 화면의 이름을 바꾼다(열 글자까지) · `?guests=0|1|2` 손님 없음 · 한 사람 · 두 사람(둘째 손님은 창가 자리에 서 있고 줄은 서지 않는다. 없음이면 기다리지 않고 한 칸 나아간다)
- 물건 · 묶음 그림을 다시 찍을 때: `node special/scenes/store/tools/shot_items.mjs [only=items|sets|groups] [ids=<물건,물건>]`(서버를 띄운 뒤)
- 줄 화면 · 인사 화면: 5단계 「줄」에서는 가게를 위에서 열어 아이와 줄 끝의 주황 고리가 한 화면에 들고, 8단계 「인사」에서는 문 · 아이 · 점원이 한 화면에 든다(누를 곳이 화면에 보이게)

- `scenes/store/?sense=high` 가장 높은 연출 · 붙이지 않으면 가장 낮은 연출. 낮은 쪽은 색의 진하기와 움직임만 줄인다.
- `scenes/store/?odd=sold|line` 뜻밖의 일(한 판에 하나만. 처음 값은 없음): `sold` 목록의 낱개 가운데 첫 물건이 다 팔려 있다(아이가 점원에게 묻고, 같은 갈래의 다른 것 둘 가운데 고른다. 대신할 것이 없는 갈래면 점원이 「다음에 와요」 하고 그 칸은 사지 않는다) · `line` 앞에 손님 둘(기다리는 동안 계산대 화면의 물건 그림이 하나씩 줄어든다). 맞추기 한 장의 「뜻밖의 일」에서 켠다.
- 편의점의 끝 화면 「오늘 산 것」과 뒤쪽 선반(이 창에서 지금까지 산 것이 종류마다 하나씩): 창이 열려 있는 동안만 기억한다(`sessionStorage`). **기기에 적지 않고 밖으로 보내지 않는다.** 창을 닫으면 비워진다. 숫자 · 별 · 등수가 없다. 판마다 손님의 옷 색과 서 있는 자리가 조금 달라진다(첫 판은 늘 같다).
- `scenes/store/?q=low|mid|high` 그림 품질을 고정한다. 붙이지 않으면 기기에 맞춰 스스로 낮춘다.
- 기기에 저장되는 것: `kedu-sp:profiles:v1` · `kedu-sp:log:v1:<아이 id>`. 밖으로 보내지 않는다.
- 기기에 저장되는 것(편의점 맞추기): `kedu-sp:sets:v1` — 「살 것 정하기」에서 어른이 「이 기기에 간직하기」를 누를 때만, 붙인 이름과 맞춘 값(주소의 값)을 여덟 벌까지 적는다. 아이의 이름 · 기록은 담지 않고, 밖으로 보내지 않는다. 누르지 않으면 적지 않는다.
- `scenes/bus/set/` 버스 정하기(맞추기 한 장). 「이대로 시작」은 `scenes/bus/?num=12&color=blue&to=시장 앞&mode=child` 처럼 간다. 주소가 곧 맞춘 값이다. 우리 버스에는 늘 나무 그림, 다른 버스에는 해 그림이 붙는다(다른 버스는 주황 7번. 우리가 빨강 · 노랑이면 초록, 우리가 7번이면 5번). 이름을 바꾸면 버스 안 띠에 이름이 글로 적히고, 안내 말은 「이번 정류장은 ○○입니다」로 기기 목소리가 읽는다(처음 이름 그대로인 자리만 녹음된 「○○ 앞입니다」. 적어 넣은 이름은 적은 그대로). 같은 띠가 통로 위 안내판에도 한 장 걸려 있다(내릴 곳 이름이 화면에서 바로 읽히게). 번호나 색을 바꾼 판은 할 일 그림 셋(버스 · 번호 · 타요)을 띄울 때 그 자리에서 찍는다.
- 계단 셋 검사: `node special/tools/stairs_check.mjs [base=…] [only=…] [shots=…]`(맞추기 한 장의 한 줄 · 옛 주소 그대로 · 편의점과 버스를 계단마다 두 판씩 진짜 누르기로 끝까지 · 두 판 뒤 한 줄이 어른 판에만) · 오늘 한 것 검사: `node special/tools/today_check.mjs [base=…] [shots=…]`(편의점 두 판 · 버스 한 판 뒤 A4 한 쪽 · 복사한 글의 낱말 · 기기에 새로 적히는 것 0)
- 버스 맞춘 값 검사: `node special/scenes/bus/tools/check_setup.mjs`(주소 ↔ 값, 처음 값의 말이 예전 그대로인지) · 버스 그림 다시 찍기: `node special/scenes/bus/tools/shot_set.mjs`(서버를 띄운 뒤)
- 기기에 저장되는 것(버스 맞추기): `kedu-sp:sets:v1:bus` — 「버스 정하기」에서 어른이 「이 기기에 간직하기」를 누를 때만, 붙인 이름과 맞춘 값(주소의 값)을 여덟 벌까지 적는다. 아이의 이름 · 기록은 담지 않고, 밖으로 보내지 않는다. 누르지 않으면 적지 않는다.
- `scenes/subway/set/` 지하철 정하기(맞추기 한 장). 「이대로 시작」은 `scenes/subway/?color=orange&line=4&start=봉화산역&to=도곡역&mode=child` 처럼 간다. 틀림이 없다: 다른 방향 판을 누르면 그 판의 띠가 밝아져 카드와 나란히 보일 뿐이고, 열차를 놓치면 다음 열차가 온다.
- 지하철 검사: `node special/scenes/subway/tools/shot.mjs <out> "이름=쿼리@file:auto.js|window.__how='find'"`(끝까지 가 보며 걷는 길 · 잘 보이는 화면(카드 대는 곳 · 방향 판 · 문 위 띠가 화면 높이 12% 이상) · 지키는 것을 잰다) · 올라간 주소에서 진짜 누르기: `node special/scenes/subway/tools/live.mjs <out> <이름> [쿼리]` · 그림 다시 찍기: `shot.mjs special/scenes/subway/img/steps "_a=q=high&mode=child&color=<색>@file:posters.js"`
- 기기에 저장되는 것(지하철 맞추기): `kedu-sp:sets:v1:subway` — 「지하철 정하기」에서 어른이 「이 기기에 간직하기」를 누를 때만, 붙인 이름과 맞춘 값(주소의 값)을 여덟 벌까지. 아이의 이름 · 기록은 담지 않는다. 밖으로 보내지 않는다.
- 기기에 저장되는 것(편의점 「내가 넣은 것」): IndexedDB `kedu-sp-items` — 「살 것 정하기」에서 어른이 사진으로 넣은 물건 세 가지까지(이름 · 값 · 모양 · 긴 쪽 512픽셀로 줄인 사진). **이 사진은 이 기기에만 있다. 어떤 서버로도 보내지 않는다**(넣기 → 장면에서 사기 → 지우기 동안의 요청을 모두 적어 같은 곳 GET 뿐임을 `tools/still_ok.mjs` 「편의점 내가 넣은 것」이 본다). 주소에는 `my…` 열쇠만 담기므로 다른 기기에서 그 주소를 열면 그 칸은 빠지고 나머지(없으면 우유)로 열린다. 그 자리에서 「지우기」로 지운다. 그림 목록(`scenes/store/list/`) · 진짜 가게로(`scenes/store/real/`)는 아무것도 적지 않는다(누른 표시는 그 화면에서만).

## 말소리 파일 (`voice/`)

말은 미리 만든 소리 파일로 튼다. 파일이 없는 문장은 기기의 읽기 목소리로 읽는다(`js/sound.js`). 부르는 쪽(`say` · `talk`)은 그대로다.

| 파일 | 하는 일 |
|---|---|
| `voice/lines.json` | 말할 문장 모두 `{ id, text, role, where }`. role = guide(안내) · child(아이) · adult(대답하는 어른). 손으로 고치지 않는다 |
| `voice/tools/collect_lines.mjs` | 장면 · 학습 · 몸과 조절의 표에서 문장을 모아 `lines.json` 을 만든다 |
| `voice/voices.json` | 역할마다 쓰는 목소리 · 엔진(`google` · `edge`) · 빠르기 |
| `/voice/tools/make_voice.py`(저장소 맨 위, 어린이와 함께 쓴다) | `lines.json` + `voices.json` → `audio/<role>/<id>.mp3` + `manifest.json`(바뀐 문장만 다시 만든다). `--samples` 는 고르는 화면의 후보 소리 |
| `voice/index.html` | 들어 보고 고르는 화면(만드는 사람용. 다른 화면에서 이리로 오는 길은 없다) |
| `voice/audio_edge/` | 예전(edge-tts) 소리. 고르는 화면에서 견줄 때만 쓴다 |

```
node special/voice/tools/collect_lines.mjs
python voice/tools/make_voice.py --root special/voice            # pip install imageio-ffmpeg truststore
python voice/tools/make_voice.py --root special/voice --samples
```

- **구글 클라우드 음성(Chirp 3 HD)으로 만든다.** 키는 환경 변수 `GOOGLE_TTS_KEY`(헤더로 붙인다) 또는 프록시가 붙여 준다. 키를 파일 · 커밋 · 로그 어디에도 쓰지 않는다. 쓴 글자 수는 `/voice/tools/usage.log`.
- 한 음절 소리(「아」)는 구글 음성이 가끔 빈 소리를 돌려준다 — 도구가 알아채고 다시 부른다.
- 빠진 문장 찾기: 아무 화면 주소에 `?voicecheck` 를 붙이면 기기 목소리로 읽은 문장이 왼쪽 아래에 모인다.

## 홈 (`/special/`)

`index.html` 하나. 3D 첫 장면은 뺐다(2026-12-09). 이름 + 한 줄 + 「하루 따라 해 보기」, 그 아래 문 카드 다섯이 한 줄. 문 그림: `img/door_scenes4.jpg`(네 장면 2×2, `piece_*.jpg` 넷을 모음) · `piece_schedule.jpg` · `door_move.jpg` · `door_teacher.jpg` · `door_family.jpg`(그림 카드의 「공부」「집에 가기」를 `CARD_SIZE=1200x900` 으로 크게 찍음).
