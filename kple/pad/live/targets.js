/* 반 전체 한 판 — 현황판에 올라가는 놀이 목록. 이 한 곳에만 적는다. 줄 하나 = 놀이 하나.
 *   key   주소에 싣는 짧은 열쇠(화면에는 안 나온다)      name  문에 적히는 이름
 *   url   놀이 주소(그 놀이의 index.html 에 kple-live.js 한 줄 + 놀이 js 에 세 줄이 들어 있어야 한다)
 *   goal  결승 점수(60초 한 판) — 모둠 평균이 이만큼이면 배가 결승 말뚝에 닿는다. 「한 판에 잘하는 아이가 내는 점수」. 90초 판이면 칠판이 1.5배로 늘린다(fixed 가 있는 놀이는 그대로).
 *         처음 값은 어림이다: 2026-12-22 에 시험용 손(live/tools/play3.mjs — 마우스 · 터치로 화면을 누르고 끄는 기계 손)으로 60초 세 판씩 돌린 점수에서,
 *         기계 손은 망설이지 않으니 그 절반쯤(카메라 놀이는 손 인식이 마우스보다 굼떠서 절반 남짓)으로 잡았다. 반 아이들이 해 본 뒤 준호가 이 숫자만 고치면 된다.
 *           자석 핀볼     세 판 17 · 21 · 14(구멍에 넣은 수)   → 10
 *           모양 칠교     세 판 795 · 792 · 796(조각 하나 1.4초)   → 400
 *           풍선          세 판 11 · 11 · 11(맞힌 문제 수)   → 6
 *           셈 자리 넣기  세 판 538 · 539 · 579(문제 하나 3초쯤)   → 300
 *   fixed 놀이가 스스로 정한 한 판 길이(초). 자석 핀볼은 언제나 60초라 방이 90초여도 60초에 끝나고 「칠판을 봐요」가 뜬다.
 *   cam   카메라가 있어야 하는가(true 면 문에 카메라 그림이 붙는다 — 태블릿을 세워 둬야 한다)
 *   door  문 그림(그 놀이를 찍은 사진 · live/doors/)
 *   before  시작하기 바로 전에 눌러 둘 놀이 단추(선택자). {len} 은 한 판 길이(초)로 바뀐다 — 놀이의 길이를 방의 길이에 맞출 때만 쓴다. */
window.PAD_LIVE_TARGETS = [
  { key: 'magnet',  name: '자석 핀볼',    url: '/kmotion/magnet/',  goal: 10,  cam: true,  door: '/kple/pad/live/doors/magnet.jpg', fixed: 60 },
  { key: 'tangram', name: '모양 칠교',    url: '/kmotion/tangram/', goal: 400, cam: false, door: '/kple/pad/live/doors/tangram.jpg' },
  { key: 'balloon', name: '풍선',         url: '/kmotion/balloon/', goal: 6,   cam: true,  door: '/kple/pad/live/doors/balloon.jpg', before: ['#optN [data-n="{len}"]'] },
  { key: 'numslot', name: '셈 자리 넣기', url: '/kmotion/numslot/', goal: 300, cam: false, door: '/kple/pad/live/doors/numslot.jpg' }
];
