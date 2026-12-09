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
| `scenes/store/assets/labels.jpg` · `signs.png` | 지어낸 상품 포장과 간판 · 안내 그림. 실제 상표는 없다 |
| `scenes/store/tools/` | 다시 만드는 도구. `make_labels.mjs`(포장 · 간판) · `make_store.py`(블렌더, 가게) · `make_people.py`(블렌더, 사람) · `shot.mjs`(화면 캡처) |
| `js/sense.js` | 아이마다의 연출 설정(v1 에서 남김). 기본은 가장 낮은 자극 |
| `js/record.js` · `js/sound.js` | 기록 · 소리(v1 에서 남김. 아직 이 화면에 잇지 않았다) |
| `old/` | 12-07 예전 샘플 |

## 다시 만들기

```
node special/scenes/store/tools/make_labels.mjs
blender -b --python special/scenes/store/tools/make_store.py -- special/scenes/store/assets
blender -b --python special/scenes/store/tools/make_people.py -- special/scenes/store/assets
```

## 확인

- `scenes/store/?sense=high` 가장 높은 연출 · 붙이지 않으면 가장 낮은 연출. 낮은 쪽은 색의 진하기와 움직임만 줄인다.
- `scenes/store/?q=low|mid|high` 그림 품질을 고정한다. 붙이지 않으면 기기에 맞춰 스스로 낮춘다.
- 기기에 저장되는 것: `kedu-sp:profiles:v1` · `kedu-sp:log:v1:<아이 id>`. 밖으로 보내지 않는다.

## 홈 (`/special/`)

`index.html` 하나. 3D 첫 장면은 뺐다(2026-12-09). 이름 + 한 줄 + 「하루 따라 해 보기」, 그 아래 문 카드 다섯이 한 줄. 문 그림: `img/door_scenes4.jpg`(네 장면 2×2, `piece_*.jpg` 넷을 모음) · `piece_schedule.jpg` · `door_move.jpg` · `door_teacher.jpg` · `door_family.jpg`(그림 카드의 「공부」「집에 가기」를 `CARD_SIZE=1200x900` 으로 크게 찍음).
