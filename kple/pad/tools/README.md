# 모둠 놀이판 도구 (`kple/pad/tools/`)

전부 `node kple/pad/tools/<도구>.mjs <놀이>` 꼴이다(k-edu 폴더에서). `<놀이>` 는 `kple/pad/` 아래 폴더 이름(`tug`), 시험용 빈 판은 `blank`.
주소를 안 주면 이 폴더를 로컬 서버로 열어 보고, `--base=https://www.keduclass.com` 을 붙이면 올라간 주소에서 본다. 찍은 그림은 handoff `kple/pad/shots/<놀이>/`.

| 도구 | 한 줄 |
| --- | --- |
| `play.mjs <놀이> [--n=200] [--speed=40] [--hands=test,slow]` | 스스로 두는 손 둘로 진짜 화면에서 N 판(시간만 빨리). 콘솔 오류 · 멈춤 · 한 판 길이 · 왼쪽 승 몫. |
| `touch2.mjs <놀이>` | 손가락 둘~넷을 동시에 넣어 남의 구역 것을 움직이는지, 확대 · 당겨서 새로고침이 되는지 본다. |
| `feel.mjs <놀이>` | 손맛 규격의 재는 값: 닿음 → 첫 변화(50ms 안) · 멈칫 길이(50~70ms) · 소리를 끈 뒤 오류. |
| `shots.mjs <놀이> [--mid=24]` | 시작 · 한창 · 끝 세 장과 다리 놓기 사진을 나란히 붙인 한 장. |
| `sizes.mjs <놀이> [--q=n=2]` | 화면 크기 여덟에서 잘림과 크기 규칙(식 9% · 만질 것 16% · 사이 4%). |
| `cam.mjs <놀이> [--rounds=3]` | 카메라판을 가짜 몸 둘(`?mouse=1`)로 끝까지. 진짜 카메라는 준호 손. |
| `still_ok.mjs [--write]` | 손댄 옛 화면(케이모션 넷 · 케이플 둘)이 전과 같은가. `--write` 는 지금 값을 기준으로 적는다. |
| `live_real.mjs` · `flow.mjs` | 반 전체 한 판(걸음 4): 진짜 방 왕복 · 가짜 태블릿 28대의 초당 메시지. |
| `fish_signs.mjs` | 통통 물고기의 모든 팻말(네 학기 · 바뀌는 수까지)이 화면 크기 여섯에서 넘치지 않는지. |
| `lib.mjs` | 위 도구가 같이 쓰는 것(로컬 서버 · 크롬 · 손가락 넣기 · 그림 견주기). |

화면 없이 도는 시험은 `kple/pad/tests/`: `content.test.mjs`(문제 모양 네 학기) · `round.test.mjs`(판의 흐름) · `tug.test.mjs`(셈 줄다리기 규칙) · `fish.test.mjs`(통통 물고기 규칙 · 조건) · `live.test.mjs`(현황판 층).

놀이가 도구에게 내주는 것(놀이마다 같은 이름): `window.__pad`(판의 흐름) · `window.__padGame = { zones, snapshot(구역), right(구역), pullBy(), time(), … }` · `window.__padFeel`(손맛 기록) · `window.__padStage`(초당 장면 수).
만질 것에는 `data-pad="touch" data-zone="0"`, 식에는 `data-pad="eq"` 를 붙인다 — `sizes.mjs` 가 그것으로 잰다.
