# 놓기 본보기 「다리 놓아 건너기」 3D 재료 (R01, 2026-12-08)
- **Pirate Kit** — Quaternius (https://quaternius.com/packs/piratekit.html), 라이선스 **CC0 1.0**(출처 표시 의무 없음).
- `../bridge/assets/` 의 .glb 를 그대로 복사(모양 · 색 그대로 · 새로 그린 도형 없음).
- `Characters_Anne` — 주인공(걷기 `Walk` · 달리기 `Run` · 폴짝 `Jump` · 서 있기 `Idle` · 손 흔들기 `Wave` · 끄덕 `Yes`). 들고 있는 무기 조각은 숨긴다.
- `Characters_Henry` — 건너편 친구(손 흔들기 `Wave` · 폴짝 `Jump`). 틈마다 옷 빛깔만 옅게 바꾼다.
- `Environment_Cliff1` — 양쪽 벼랑(바위). 크기만 줄여 늘어놓는다.
- `Environment_Dock` — 판자 조각만 떼어 쓴다: 놓는 판자(모형 빛깔 그대로) · 벼랑 위 길(어두운 빛깔) · 빈 칸 자리(같은 판자를 흐리게).
- 코드로 그리는 것: 물 튐(작은 물방울 · 물결 고리)뿐. 수 · 구슬 · 말 한 줄 · 아래 띠는 화면 위 표시(DOM).
- 풍덩 · 몸 털기 · 손뼉 동작은 꾸러미에 없어, 있는 동작(`Jump` · `Idle` · `Wave`)에 위치 · 기울기를 코드로 더했다.
