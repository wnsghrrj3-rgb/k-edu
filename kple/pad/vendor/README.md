# 모둠 놀이판이 들고 다니는 바깥 라이브러리 (`kple/pad/vendor/`)

학교망에서는 바깥 주소가 막힐 수 있어서, 인터넷 주소에서 불러오지 않고 파일을 이 자리에 둔다.

| 파일 | 무엇 | 어디서 | 라이선스 |
| --- | --- | --- | --- |
| `qrcode.js` | QR 그림 만들기(반 전체 한 판의 칠판이 들어오는 주소를 QR 로 띄운다) | npm `qrcode-generator` 2.0.4 의 `dist/qrcode.js` 를 그대로 복사(2026-12-22) · https://github.com/kazuhikoarase/qrcode-generator | **MIT** — Copyright (c) 2009 Kazuhiko Arase (파일 맨 위에 적혀 있다) |

- 「QR Code」는 DENSO WAVE INCORPORATED 의 등록 상표다(라이브러리 머리글 그대로).
- 파일은 고치지 않는다. 새 판으로 바꿀 때는 `npm pack qrcode-generator` 로 받아 `dist/qrcode.js` 를 덮어쓴다.
