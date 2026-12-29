# 모둠 놀이판 재료 (`kple/pad/assets/`)

수학 놀이터의 바다 세계를 그대로 쓴다(새 화풍 없음). 모형은 `math/play/bridge/assets/` 에서 **쓰는 것만 복사**했다(2026-12-22 · 파일 그대로 · 수학 놀이터 쪽은 고치지 않음).

- **Pirate Kit** — Quaternius (https://quaternius.com/packs/piratekit.html), 라이선스 **CC0 1.0**.
- **Animated Cute Fish Pack** — Quaternius, **CC0 1.0** (선착장 `Env2_*` · 배 `Prop_Rowboat` 가 이 꾸러미).

| 모형 | 어디에 쓰나 | 들어 있는 움직임 |
| --- | --- | --- |
| `Characters_Anne` | 셈 줄다리기 왼편 셋(빨간 빛을 옅게). 도끼(`Weapon_DoubleAxe`)는 숨김 | Death · Duck · HitReact · Idle · Jump · Jump_Idle · Jump_Land · No · Punch · Run · Sword · Walk · Wave · Yes |
| `Characters_Anne` · `Characters_Henry`(통통 물고기) | 팻말 옆에 서서 자기 편이 건지면 좋아하는 아이 둘(가벼운 판에서는 안 세움). Idle · Yes · Jump · HitReact · Wave | 위와 같음 |
| `Characters_Henry` | 셈 줄다리기 오른편 셋(파란 빛을 옅게). 류트(`Weapon_Lute`)는 숨김 | 위와 같음 |
| `Environment_Dock` | 선착장(여러 개를 이어 놓음) | 없음 |
| `Environment_Dock_Pole` | 가운데를 알리는 물 위 말뚝 · 현황판의 결승 말뚝 | 없음 |
| `Env2_Dock_Wide` · `Env2_Dock_Long` | 넓은 선착장(묶음 2에서 쓸 것) | 없음 |
| `Prop_Rowboat` | 현황판의 모둠 배 일곱 척 | 없음 |
| `Prop_Barrel` | 통통 물고기의 통 열둘 | 없음 |
| `Fish_Clownfish` · `Fish_Goldfish` · `Fish_Koi` · `Fish_YellowTang` | 통통 물고기의 물고기(노란 것은 황금 물고기 — 빛을 더함). Quaternius CC0, `math/play/count/assets/` 에서 복사 | `Swimming_Normal`(빠르게 = 파닥임) |
| `Prop_Bucket_Fishes` | 통통 물고기의 양동이 둘. Quaternius CC0, `math/play/bridge/assets/` 에서 복사 | 없음 |

- 쓰는 움직임은 설계가 허락한 것만: Idle · Walk · Run · Jump · Wave · Yes · No · HitReact · Duck. 줄 당기는 몸짓은 없어서 「몸 기울이기 + 걷기를 거꾸로」로 만든다.
- 코드로 그리는 것: 바다 · 하늘 · 줄(늘어나야 해서)과 줄에 묶인 깃발 천 · 물방울 · 2D 띠(나무 판 · 밧줄 · 꼬리표 · 별).

## 소리 (`snd/`)

- 지금은 **소리 파일이 없다** — `snd/list.json` 이 빈 목록이라 전부 합성음(`core/sound.js`)으로 운다.
- CC0 효과음(Kenney 의 소리 묶음)을 받으려 했으나 kenney.nl 의 내려받기가 사람 손(기부 안내 창)을 거치게 되어 있어 자동으로 받지 못했다(2026-12-22). 장부 「준호 손 대기」에 올림.
- 넣는 법: `snd/` 에 `tick · pull · miss · slip · bolt · splash · cheer · count · go · drum` 이름의 `.ogg`(또는 `.mp3` · `.wav`)를 넣고 `list.json` 에 파일 이름을 적는다(`["pull.ogg", "splash.ogg"]`). 적힌 이름만 파일로 울고 나머지는 합성음 그대로. 받은 곳과 라이선스를 이 글에 적는다.
