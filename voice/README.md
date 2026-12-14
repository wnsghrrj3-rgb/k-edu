# 말소리 파일을 만드는 공용 도구 (`voice/`)

특별한 수업(`special/voice/`)과 어린이(`kids/voice/`)가 같이 쓴다. 영역마다 `lines.json`(말할 문장) · `voices.json`(역할마다 목소리) · `audio/` · `manifest.json` 을 따로 갖고, 도구는 자리를 받는다.

```
python voice/tools/make_voice.py --voices                      # 쓸 수 있는 구글 Chirp 3 HD 목소리 → tools/google_voices.json
node special/voice/tools/collect_lines.mjs                     # 문장 모으기(영역마다 제 스크립트)
node kids/voice/tools/collect_lines.mjs
python voice/tools/make_voice.py --root special/voice          # 바뀐 문장만 소리 파일로
python voice/tools/make_voice.py --root kids/voice
python voice/tools/make_voice.py --root kids/voice --samples   # 고르는 화면의 후보(목소리 모두 × 빠르기 셋)
python voice/tools/make_voice.py --root kids/voice --letters   # 글자 소리 확인판의 후보(낱자 × 적는 법 셋)
```

- 엔진은 `voices.json` 의 역할마다 `engine`: `google`(구글 클라우드 음성 Chirp 3 HD, `rate` = 빠르기 숫자) | `edge`(예전 edge-tts).
- 키: 환경 변수 `GOOGLE_TTS_KEY` 가 있으면 헤더 `X-Goog-Api-Key` 로 붙이고, 없으면 붙이지 않고 부른다(프록시가 붙여 주는 환경). **키를 파일 · 커밋 · 로그 · 화면 어디에도 쓰지 않는다.** 주소(`?key=`)에도 붙이지 않는다.
- 401 · 403 이면 그 자리에서 멈추고 이미 있는 파일은 지우지 않는다. 429(1분 한도)는 쉬었다 다시 한다.
- 한 음절 소리(「아」「그」)는 구글 음성이 가끔 빈 소리를 돌려준다 — 도구가 알아채고 다시 부른다.
- 쓴 글자 수는 돌릴 때마다 `tools/usage.log` 에 한 줄(날짜 · 글자 수 · 자리).
- 들어 보고 고르는 화면: `/special/voice/` · `/kids/voice/` · `/kids/voice/letters/` (`pick.js` · `pick.css` 를 같이 쓴다).
