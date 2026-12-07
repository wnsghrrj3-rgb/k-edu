# 영어 놀이터 「원더랜드」 (english/play/world/)

통합 설계서(KEDU ENGLISH PLAYGROUND) 기준의 새 세계. 옛 영어 놀이터(`english/play/` 의 2D 무대 · 52걸음)와 시험판(`english/play/lab/` · `monster/`)은 그대로 두고 그 옆에 짓는다.
설계 · 차례 · 준호가 정한 것 = handoff `kedu/영어_플레이_원더랜드_대조와_공통시스템_v1.md`, 진행판 = handoff `kedu/english-play-work/_WORLD_STATUS.md`.

## 구조
- `engine/` 공통 엔진(ES 모듈 — 전역 이름 없음)
  - `stage.js` 무대(그리기 · 빛 · 카메라 · 흔들림 · 화면 자리 · 돌리기) · `actor.js` 캐릭터(클립 섞기 · 걸음 맞추기 · 표정 · 눈길 · 덧자세 · 크기 용수철)
  - `brain.js` 캐릭터가 하고 싶은 일(끊을 수 있는 일의 차례) · `things.js` 만질 수 있는 물건(크기 · 까딱임 · 중력 · 집기)
  - `voice.js` 영어 한마디(낱말이 뜨고 소리 · 줄 세우기 · 되풀이 막기 · 다시 듣기 · 녹음 자리) · `sound.js` 효과음과 캐릭터 목소리(합성) · `fx.js` 반짝이
  - `ask.js` 부탁(캐릭터가 조른다 — 말 + 생각 방울 → 도움이 차례로 짙어짐 → 잊기 / 들어주면 기뻐함. 혼자 · 도움받아를 적는다) · `station.js` 자리(한 화면에서 방이 변신 — 빛 · 구도 · 가구 · 물건 자리, 도구 그림 단추)
  - `first.js` 첫 손길(해 보이기 때 맞추기 · 빛 고리 · 손 시늉)
  - `track.js` 흘러가는 길(땅 조각을 되풀이해 잇고, 다가오는 것을 길 위의 거리로 지닌다 — 기차 · 달리기) · `ask.js` 의 `createCue` 세상이 먼저 일을 내는 부탁(오리가 보이면 "Stop!" — 말 → 가리킴 → 몸짓 → 제 손으로. 생각 방울 없음)
  - `act.js` 활동 껍데기(새 구역 넷의 활동 하나 = 한 페이지: 무대 · 고고 · 첫 손길 · cue · 손가락 · 자동 확인을 묶는다. 놀이는 `createAct('T1', …)` 로 받아 `C.start(play)`) · `critter.js` 작은 동물(오리 · 토끼 — 뼈대 없는 둥근 몸)
  - `learn.js` 배움의 흔적(기기 안에만 · 하루 한 번) · `auto.js` 자동 확인(`?auto=명령,…` → 제목에 상태)
- `zones/<구역>/` 구역 페이지(수치는 그 파일 맨 위 `T`) — `lab/` 마법 연구소(커졌다 작아졌다) · `float/` 연구소(둥둥 Up · Down) · `potion/` 연구소(무지개 물약 — 색 섞기) · `icefire/` 연구소(얼음과 불 Hot · Cold) — 연구소의 넷은 오른쪽 아래 둥근 단추(`.devs`)로 오간다 · `restaurant/` 몬스터 식당(배고픈 몬스터) · `burger/` 몬스터 식당(세상에서 가장 큰 햄버거) · `intro/` 첫 접속(문 뒤에 누가 있을까? — 끝에 마을이 보이고 집을 누르면 그 놀이로. `?village` = 바로 마을)
- `data/lab.js` 연구소 자료(낱말 · 부탁 · 발견 거리 · 자리의 빛과 구도 · 수치) — 핸드오프 `kedu/english/world/lab_v1.js` 를 `tools/sync_lab_data.py` 로 옮긴 것(손으로 고치지 않는다 · `--check` 로 견준다). 설계 = 핸드오프 `kedu/영어_플레이_원더랜드_연구소_설계_v1.md`
- `data/zones.js` 새 구역 넷 자료(활동 여덟 · 낱말 · 부탁 · 발견 거리 · 수치 · cue 의 때) — 핸드오프 `kedu/english/world/zones_v1.js` 를 `tools/sync_zones_data.py` 로 옮긴 것(손으로 고치지 않는다 · `--check`). 설계 = 핸드오프 `kedu/영어_플레이_원더랜드_네구역_설계_v1.md` · 검사 = 핸드오프 `scripts/check_en_world_zones.js`
- 새 구역 넷(묶음 7): `zones/train/` 모험 기차 · `zones/detective/` 꼬마 탐정 마을 · `zones/music/` 음악 광장 · `zones/field/` 농장 운동장 — 활동 하나가 한 페이지(`engine/act.js`). 맛보기 넷(묶음 7-1): `train` T1 「출발! 멈춰!」(Go · Stop — 레버를 누르면 가고 서고, 철길에 오리 가족) · `detective` D1 「어디 숨었지?」(In · On · Under — 다락방에서 태엽 쥐 찾기) · `music` M1 「빠르게 느리게」(Fast · Slow — 큰 북을 치는 빠르기가 광장의 빠르기) · `field` B1 「폴짝! 달려!」(Jump · Run · Walk — 울타리 길). 모형 `assets/<구역>.glb`(`tools/make_<구역>.py`) · 오리 · 토끼 `assets/duck.glb · rabbit.glb`(`tools/make_critters.py` · 보기 `tools/critters.html`) · 첫 화면 넷 나란히 `tools/zones_sheet.html` → `shots/zones_sheet.png`. 공통 확인: `?auto=enter,step:4` · `…,tapRing,step:3` · `press:이름` · `tap:가로:세로` · `cue:번호` · `?nofirst`. 마을의 새 집 넷은 `assets/village2.glb`(`tools/make_village2.py`). `tools/track.html` = 흘러가는 길 · cue 를 상자만으로 돌려 보는 확인용(놀이 아님)
- `zones/lab/` 는 껍데기(`lab.js`) + 자리 파일(`stations/size.js` …). 네 자리: `size` 커졌다 작아졌다 · `float` 둥둥 띄우기(방울) · `potion` 무지개 물약(큰 유리 수조 — 병을 누르면 한 모금 · 물건은 퐁당) · `frost` 얼음과 불(왼쪽 절반 빙판 = Cold · 오른쪽 절반 햇살 = Hot — 누르면 반대편으로 미끄러진다). ②③④의 파일과 모형(`assets/lab_<id>.glb`)은 그 자리에 처음 갈 때 받는다. 물든 색 · 온도의 겉은 `engine/skin_color.js · skin_temp.js` 가 어느 자리에서나 입힌다
- **첫 손길**(설계 v1.1 · `engine/first.js`): 자리에 들어가면 이미 일이 벌어지고 있고 → 고고가 그 자리의 일을 한 번 해 보이고(낱말도) → 누를 것 하나에 빛 고리가 뛰고 → 그래도 손이 없으면 반투명 손이 누르는 시늉. 첫 손길은 누르기 한 번으로 끝까지 간다(끌기 · 젓기 · 들고 머물기는 둘째 층). 확인: `?auto=enter:자리,step:4` · `…,tapRing,step:3` · `press:물건` · 주소 꼬리 `?nofirst` = 첫 손길 끔(고치기 전과 견줄 때)
- 물약의 색 섞기는 놀이용 모형이다(빨강 + 노랑 = 주황 …). 실제 물감은 재료에 따라 다르게 섞인다 — 아이 화면에는 적지 않는다(교사용 참고)
- `tools/cast.html` 몬스터 넷을 나란히 세워 보는 확인용
- `assets/` 모형(GLB) · `tools/` 모형을 빚는 블렌더 스크립트 · `world.css` 공통 화면 요소

## 규칙
- 정답 · 점수 · 시간제한 · 객관식 · 흰 카드 · 설명 글 없음. 첫 화면 10초 안에 만질 수 있게. 누르면 0.15초 안에 반응, 연출 중에도 입력을 막지 않는다.
- 캐릭터와 물건은 블렌더로 직접 빚는다(받아 온 모형을 쓰면 `CREDITS.md` 에). 임시 자원(기기 음성 · 합성 소리)은 코드에 적는다.
- 기록은 기기 안에만(옛 놀이터와 같은 자리 · `/kedu_scope.js` — 동의 전에는 이 화면 동안만). 서버로 보내지 않는다.
- 구역마다 자동 확인 명령을 둔다. 올리기 전: 자동 확인(오류 0) + 머리 없는 브라우저 화면.

## 다섯 구역 V3 (2026-12-07 · 묶음 V3Z-0 · V3Z-1)
설계 = 핸드오프 `kedu/영어_플레이_원더랜드_다섯구역_V3_설계_v1.md`. 한 판 = 낱말 둘 · 누르기 열 번 · 화면이 바뀌지 않는다 · 누를 것은 둘 · 우리말 안내 없음.
- 판 진행기 `engine/v3.js` 의 `createPlay2`(+ `engine/play2.css`): 고고의 손가락이 해 보이기 → 눌러 보기 2 → 부탁 6(앞 둘은 맞는 것만 반짝) → 끝 잔치 → 도장. 기차(`createV3` · `zones/trainq`)는 그대로다.
- 판은 `zones/five/` 에 모은다. **무대와 물건은 판마다 코드 도형으로 새로 짓는다**(`zones/five/kit.js`) — 예전 화면과 그 모형(lab.glb · food.glb …)을 쓰지 않고, 고고 · 몬스터 · 동물 모형과 엔진만 가져온다.
  - `l1-1` Big · Small(연구소 앞마당 버섯 집) · `f1-1` Cake · Milk(숲속 푸드트럭 창구) · `d1-1` In · On(빨래 마당 바구니) · `m1-1` Fast · Slow(회전목마) · `b1-1` Jump · Run(냇가 징검다리 길)
- 확인: `?auto=right`(다 맞게) · `?auto=wrong`(혼자 하는 부탁마다 한 번 틀리게) → 제목 `DONE {taps, wrongs, heard, errors}` · `&until=ask:3` · `&until=try:0:act&hold=1.2` → 제목 `SHOT …`. 화면 `shots/v3z/`.
- 들어가면 가운데 ▶ 단추를 한 번 누른다(브라우저가 손길 전에는 소리를 내지 않는다). 소리는 기기 음성(임시).
