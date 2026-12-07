# 자폐 아동 교육 프로그램 샘플 (`special/`)

「급식실에서 밥 받기」 한 장면을 처음부터 끝까지 다루는 수업 보조 도구 샘플이다. 현장 검증 예정.

- 설계서(정본)와 진행 상태: 핸드오프 저장소 `special/자폐교육_샘플_설계_v1.md` · `special/_STATUS.md`
- 빌드 없이 이 폴더만으로 열린다. 외부 서비스 호출이 없다.
- 예전 샘플(2026-12-07, 단계 안내 · 일과표 등)은 `old/` 로 옮겼다. 주소는 `/special/old/`.

## 파일

| 파일 | 하는 일 |
| --- | --- |
| `index.html` | 한 장짜리 화면. 틀을 띄운다 |
| `css/frame.css` | 배치와 꾸밈. 색과 움직임 시간은 맨 위 변수만 읽는다 |
| `js/frame.js` | 공통 틀: 순서 띠, 쉬기 · 의사소통판 · 감정 온도계 자리, 활동 흐름, 「끝」 화면 |
| `js/icons.js` | 직접 그린 단순한 그림 |
| `js/app.js` | 활동 네 개를 틀에 끼운다 (지금은 임시 자리) |

## 틀에 활동을 끼우는 법

`js/frame.js` 맨 위 주석에 적었다. 활동은 `{ id, icon, label, done, mount(view, ctx) }` 모양이고,
틀은 `screen · pause · resume · rest · finish` 신호를 내보낸다.

- 쉬는 화면의 안쪽: `frame.setRestView(build)`
- 감정 온도계 · 의사소통판의 안쪽: `frame.setTool('thermo' | 'board', build)`. 끼우기 전에는 자리만 보이고 눌리지 않는다.
- 주소에 `?debug` 를 붙이면 콘솔에서 `__frame` 으로 틀을 만질 수 있다.
