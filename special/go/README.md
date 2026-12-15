# 길잡이 (`/special/go/`)

말로 알리기 어려운 아이와 곁의 어른이 폰 하나로 쓰는 작은 도구 묶음. 정본 설계는 handoff `special/특별한수업_길잡이_설계_v1.md`, 진행은 `special/_STATUS_go.md`.

- 화면: 말해요(카드 스무 장 · 단계 셋 · 아파요 몸 그림 · 병원에 보여 주기) · 지금-다음 · 미리 봐요 · 더(기다려요 · 안전 · 찾아요 · 숨 쉬어요 · 차림 · 처음 안내 · 이럴 땐 이렇게)
- 표: `js/data.js` 하나(카드 · 한 줄 · 곳 · 찾을 것 · 말)
- 말소리: `node special/go/tools/lines.mjs` → `python voice/tools/make_voice.py --root special/go/voice`
- 그림: 준호가 `cards/raw/` 에 넣으면 → 클로드 코드가 보고 `cards/raw/map.json` 을 적고 → `node special/go/tools/cards_in.mjs` → 확인 화면 `cards/check.html`
- 미리 봐요 그림: `bash special/go/tools/look_img.sh`(장면 폴더의 찍은 그림을 줄임)
- 인터넷 없이: 파일을 바꾸면 커밋 전에 `node special/go/tools/precache.mjs`(sw.js 의 목록 · 판)
- 확인: `node special/go/tools/serve.mjs` 를 켜 두고 `PLAYWRIGHT=… node special/go/tools/g1.mjs`(~g6, `size=phone|small|tablet|land`, `base=https://www.keduclass.com` 이면 올라간 주소)
- 저장: 처음 값은 「남기지 않아요」(이 창의 sessionStorage), 「남겨요」면 localStorage. 서버로 가는 것은 없고, 누른 횟수는 어디에도 적지 않는다
