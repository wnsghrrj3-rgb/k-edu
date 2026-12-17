# 바깥에서 가져온 것 (2026-12-17 확인)

| 쓰는 곳 | 가져온 것 | 조건 | 공개 저장소 · 공개 사이트 |
|---|---|---|---|
| clerk2.glb 몸 · 얼굴 · 손가락 · 뼈대 · 뼈 무게 | MakeHuman / MPFB 몸 본, 변형 값, default 뼈대 (github.com/makehumancommunity/mpfb2 `LICENSE.ASSETS.md`) | CC0 | 됨 |
| clerk2.glb 눈 | MakeHuman `data/eyes/low-poly` + `brown_eye.png` (github.com/makehumancommunity/makehuman) | CC0 | 됨 |
| clerk2.glb 살빛 그림(임시) | MPFB `data/textures` 의 가림 그림(입술 · 손톱 · 눈꺼풀)으로 칠한 것 | CC0 | 됨 |
| clerk2.glb 움직임 14개 | `tools/make_clerk2.py` 에서 뼈를 돌려 직접 만든 것 | 우리 것 | 됨 |

MPFB 프로그램 코드(GPL)는 만들 때만 쓰고 저장소에 넣지 않는다. 나온 모델은 CC0 자산에서만 나온다.

## 쓰지 않기로 한 것
- **Mixamo 움직임**: 작품 안에 쓰는 것은 되지만 원본 캐릭터 · 움직임 파일을 나눠 주는 것은 안 된다(Adobe Mixamo FAQ). 공개 저장소와 공개 사이트에 GLB 로 올리면 누구나 그대로 내려받게 되므로 쓰지 않는다. Adobe 로그인도 필요하다.
- **Renderpeople 무료 샘플**: 무료 모델에도 유료와 같은 약관이 적용되고, 3D 데이터를 남이 쉽게 내려받거나 뽑아낼 수 있게 두는 것을 금한다(약관 4.3(b)). 학습 환경처럼 남이 쓰는 프로그램에 넣으려면 서면 동의가 필요하다(4.2(c)). 쓰지 않는다.

## 아직 임시인 것 (clerk2.glb 의 extras.temp)
피부 그림 · 머리카락 · 옷. MakeHuman 「system assets」 묶음(CC0)을 MPFB 에 깔고 `make_clerk2.py` 를 다시 돌리면 묶음의 것으로 바뀐다. 이 갈래는 아직 돌려 보지 못했다.
