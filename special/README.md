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
| `js/app.js` | 틀 · 감각 설정 · 소리 · 기록을 잇고 활동 네 개를 끼운다 (활동은 아직 임시 자리) |
| `js/sense.js` | 감각 설정과 아이 프로필. **설정값은 여기 한 곳에만 있다** |
| `js/sound.js` | 효과음(기기에서 만듦)과 말 안내(브라우저 음성 합성). 소리 설정이 허락할 때만 |
| `js/record.js` | 기록 한 줄씩을 기기 안에 남긴다. 형식은 파일 맨 위 주석 |
| `js/sensebar.js` | 시연용 「한 번에 바꾸기」 막대 (선생님 설정에서 켜거나 주소에 `?bar`) |
| `js/teacher-sense.js` · `css/teacher.css` | 선생님이 아이별 감각 설정을 바꾸는 화면 |

## 틀에 활동을 끼우는 법

`js/frame.js` 맨 위 주석에 적었다. 활동은 `{ id, icon, label, done, mount(view, ctx) }` 모양이고,
틀은 `screen · pause · resume · rest · finish` 신호를 내보낸다.

- 쉬는 화면의 안쪽: `frame.setRestView(build)`
- 감정 온도계 · 의사소통판의 안쪽: `frame.setTool('thermo' | 'board', build)`. 끼우기 전에는 자리만 보이고 눌리지 않는다.
- 주소에 `?debug` 를 붙이면 콘솔에서 `__frame` 으로 틀을 만질 수 있다.

## 감각 설정을 읽는 법

- 꾸밈: `<html>` 에 `data-sound · data-motion · data-color · data-speed · data-express · data-praise` 가 붙는다. `css/frame.css` 가 이 값으로 색과 전환 시간을 바꾼다.
- 코드: `sense.derived()` 가 전환 시간, 카메라 시간(`camMs`, 0 이면 정지 화면 넘김), 3D 채도 · 밝기, 말 속도, 기다리는 시간(`waitMs`), 소리 허용(`fx · voice · ambient`)을 돌려준다. `sense.on(fn)` 으로 바뀔 때마다 받는다.
- 글자: `sense.text({ w: '낱말', s: '문장' })`. 「그림만」일 때는 CSS 가 글자를 감춘다.
- 기기에 저장되는 것: `kedu-sp:profiles:v1`(프로필) · `kedu-sp:log:v1:<아이 id>`(기록) · `kedu-sp:bar`(시연 막대). 밖으로 보내지 않는다.
