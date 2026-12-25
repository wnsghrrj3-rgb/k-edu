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
| `scenes/store/tools/` | 다시 만드는 도구. `make_labels.mjs`(포장 · 간판) · `make_store.py`(블렌더, 가게) · `make_people.py`(블렌더, 사람) · `make_items.mjs`(살 것의 자리) · `check_route.mjs`(걷는 길 검사) · `sight.mjs`(잘 보이는 화면 검사) · `shot.mjs`(화면 캡처) |
| `scenes/store/items.js` | 살 것의 표(서른한 가지): 이름 · 갈래 · 지어낸 값 · 진열 모델의 이름 · 크기. 옛 주소의 `milk` · `water` · `snack` 은 `milk_white` · `pet_water` · `box_cookie` 로 읽는다 |
| `scenes/store/assets/items.json` | 물건마다의 자리(진열된 것 가운데 하나 · 아이가 서는 자리 · 자리 이름 · 찾을 때와 집을 때의 화면). `tools/make_items.mjs` 가 만든다. 여기에 없는 물건은 살 것에 나오지 않는다 |
| `scenes/store/guide_data.js` | 길잡이의 글. `guideOf(살 것 목록)` 이 여덟 단계의 문장을 짓는다(목록이 하나면 예전과 같은 문장). 물어보기의 대답은 「저기 ○○에 있어요」 하나, 자리 이름은 다섯(냉장고 · 과자 칸 · 음료 칸 · 라면 칸 · 먹을 것 칸) |
| `js/josa.js` | 낱말 뒤에 붙는 말(을/를 · 이/가 · 은/는 · 와/과 · 로/으로)과 이름 잇기 |
| `js/sense.js` | 아이마다의 연출 설정(v1 에서 남김). 기본은 가장 낮은 자극 |
| `js/record.js` · `js/sound.js` | 기록 · 소리(v1 에서 남김. 아직 이 화면에 잇지 않았다) |
| `old/` | 12-07 예전 샘플 |

## 다시 만들기

```
node special/scenes/store/tools/make_labels.mjs
blender -b --python special/scenes/store/tools/make_store.py -- special/scenes/store/assets
blender -b --python special/scenes/store/tools/make_people.py -- special/scenes/store/assets
```

살 것의 자리를 다시 잡을 때(가게 모델이나 물건의 표를 고친 뒤):

```
node special/scenes/store/tools/make_items.mjs [only=<물건,물건>] [shots=<찍을 폴더>]   # assets/items.json 과 handoff 의 _STATUS_shop.md 「살 것에서 내린 물건 · 까닭」을 적는다(스물다섯 넘게 통과해야 0)
node special/scenes/store/tools/check_route.mjs                                     # 서는 자리끼리 오가는 길이 진열대나 서 있는 손님을 뚫지 않는지
node special/scenes/store/tools/sight.mjs item=all                                  # 물건마다, 장면을 처음부터 돌려 찾기 · 집기 화면에서 물건이 잘 보이는지(세 크기)
```

`make_items.mjs` 는 물건마다 손이 닿는 높이(0.6~1.4m, 없으면 0.45~1.6m)에 나란히 놓인 같은 물건의 한 줄에서 한가운데 것을 고르고, 통로 쪽으로 0.5m 나온 곳에서 한 뼘 반 옆으로 비켜 설 자리를 잡는다. 화면은 재서 정한다(세 크기 1920×1080 · 1366×768 · 1024×768 모두에서):

- 집기 화면: 진열 면을 똑바로 마주 본다(통로가 좁으면 맞은편 진열대 위에서 조금 내려다본다). 물건이 한가운데(가로 10% · 세로 14% 안)에, 낱개 하나가 화면 높이의 18% 넘게(22%에 맞춘다), 화면 한가운데로 쏜 선이 그 물건에 맨 먼저 닿고, 가림이 없다. 아이의 몸은 가운데 띠(24~76%) 밖에, 냉장고의 문설주와 열린 문짝은 가운데 60% 밖에 있다
- 찾기 화면: 가게를 돌리지 않고 위에서 내려다본다. 들어온 자리와 그 칸과 서는 자리가 한 화면에 들고, 가게 밖이 화면의 36%를 넘지 않고, 문 앞 깔개(글씨가 밖을 본다)는 넣지 않는다. 가는 곳은 바닥 고리가 크게 밝힌다
- 눈높이 화면(`?level=3`): 아이 어깨 너머. 여기서도 집는 물건은 가운데 15% 안 · 12% 넘게 · 가림 없이 보인다(그런 자리가 없으면 집기 화면을 쓴다)

떨어진 물건은 살 것에서 내리고 까닭을 적는다. 냉장고의 문은 장면이 뜰 때 여덟 짝으로 나눠 어느 문이든 열린다(가게 모델은 다시 굽지 않는다).

## 확인

- `scenes/store/?item=<물건>` 살 것을 정해 연다(`milk_choco` · `cup_mild` · `tissue` …, 옛 이름 `milk` · `water` · `snack` 도 된다). 뒤 관문의 `?list=` 는 지금은 첫 물건만 읽는다.

- `scenes/store/?sense=high` 가장 높은 연출 · 붙이지 않으면 가장 낮은 연출. 낮은 쪽은 색의 진하기와 움직임만 줄인다.
- `scenes/store/?q=low|mid|high` 그림 품질을 고정한다. 붙이지 않으면 기기에 맞춰 스스로 낮춘다.
- 기기에 저장되는 것: `kedu-sp:profiles:v1` · `kedu-sp:log:v1:<아이 id>`. 밖으로 보내지 않는다.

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
