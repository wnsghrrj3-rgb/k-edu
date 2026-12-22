# 케이검수단 — 걷기

준호가 모든 화면을 직접 눌러 볼 수 없어서 만든 검수단. 세 걸음으로 본다.

| 걸음 | 무엇으로 | 잡는 것 | 준호 손 |
|---|---|---|---|
| 1 손 | `node audit/inspector.js` (파일 읽기) · `node audit/walk/walk.mjs` (눌러 보기) | 깨진 링크 · 구문 오류 · 열리나 · 눌리나 · 빈 화면 · 작은 글씨 · 나가는 길 · 무거움 | 없음 |
| 2 아이 | `kedu-child` 셋 — 답지 없이 직접 풂 (`audit/panel/sheet.mjs` · `grade.mjs`) | 정답 오류 · 풀 수 없는 문제 · 읽다 걸리는 곳 | 없음 |
| 3 회의 | `kedu-panel` 여섯 자리 — 따로 판단 (`audit/panel/역할.md` · `기준.md`) | 작동 판정 · 나아갈 방향 | 판정 한 장 읽고 「고쳐」만 |

클로드 코드에서 `/inspect <대상>` 한 줄이면 세 걸음을 다 돈다. 이 문서는 그 가운데 **걷기** 설명이다.

켜는 데 SQL·비밀 키·관리 화면이 필요 없다. 결과는 `audit/walk/out/`(커밋 안 함)에 남는다.

```
node audit/walk/walk.mjs --changed     # 방금 바뀐 화면만 (만들고 나서 늘 이것)
node audit/walk/walk.mjs kmotion       # 폴더 하나
node audit/walk/walk.mjs               # config.json 의 roots 전부
node audit/walk/walk.mjs --offline kmotion   # 바깥을 막고 — 학교망에서도 시작되나
node audit/walk/walk.mjs --merge /kworld/1920/   # 한 화면만 다시 걷고 지난 기록에 합침
node audit/walk/walk.mjs 시간 탐험대    # 묶음 이름 — config.json 의 groups (띄어 써도 붙여 써도 됨)
node audit/walk/walk.mjs "/kworld/1920/?ch=b21"   # 긴 판의 장을 골라 열기
node audit/walk/report.mjs             # out/report/index.html · out/report.md
```

**긴 판(장이 여럿)** — `groups` 에 「주소?ch=… | 보일 이름」으로 장마다 한 줄을 적고, 그 폴더의 `inspect.json` 이 「시작을 눌러 그 장이 열렸는가」를 본다(시간 탐험대 큰 판 넷이 본보기). 묶음 안에 다른 묶음 이름을 적어도 된다. 끝까지 가는지는 걷기가 아니라 그 판의 자동 판 대본이 본다.

## 새 프로그램에 붙이기

1. `config.json` 의 `roots` 에 폴더 이름 한 줄.
2. (권함) 화면 폴더에 `inspect.json` 대본 — 검수원이 짐작 대신 그 차례대로 한 판 돈다.
   ```json
   { "name": "자석 핀볼", "steps": [ {"click": "시작"}, {"wait": 1500}, {"key": "Space"}, {"expect": "남은 시간"} ] }
   ```
   `click` 은 글자나 선택자(`#id`·`.class`), `expect` 는 화면에 보여야 할 글, `eval` 은 참이어야 할 식, `shot` 은 그 자리에서 한 장 더 찍기(`{"shot": "여는글"}`).
   `expect`·`eval` 이 어긋나면 그 화면은 막힘이 된다 — 「끝까지 가지는가」를 이걸로 못박는다.

## 못 보는 것 (속이지 않기)

- 카메라로 몸·손을 알아보는지 — 가짜 카메라라 사람이 없다. 케이모션은 「열리고 시작되는가」까지만 본다.
- 실제 크롬북의 속도 · 소리 · 손맛.
- 바깥 주소(폰트·인식 모델)는 실제로 부른다. `--offline` 을 붙이면 막고 본다 — 학교망이 바깥을 막았을 때를 흉내 낸다.
- 로그인·학급 입장 뒤의 화면(교사 대시보드 등)은 아직 안 본다.

판정 문구·문턱값(작은 글씨 14px, 무거움 15MB 등)은 `config.json`.
