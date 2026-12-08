# 미용실에서 머리 자르기 (특수교육 영역 · 장면)

- 주소: `/special/scenes/haircut/`
- 설계 · 진행 상태: 핸드오프 저장소 `special/특수교육_장면_미용실_설계_v1.md` · `special/_STATUS_haircut.md`
- 지금은 관문 1: 미용 의자 뒤에서 본 거울 한 장. 거울 속에 가운을 두른 주인공과 뒤에 선 미용사. 누를 것은 아직 없다.

| 파일 | 하는 일 |
|---|---|
| `index.html` · `main.js` | 화면 한 장. 장면을 띄운다 |
| `scene.js` | Three.js 장면: 재질, 빛(큰 창의 낮 빛 · 따뜻한 등), 거울(가게를 한 번 더 그려 입힌다), 사람 자세(앉기 · 빗 든 손), 덧칠, 카메라, 연출 설정 반영 |
| `assets/salon.glb` · `salon.json` | 가게 모델(의자 · 거울 벽 · 도구 · 가운 · 기다리는 자리 · 거리)과 사람 · 카메라 · 거울 자리 |
| `tools/make_salon.py` · `tools/shot.mjs` | 모델 다시 만들기(블렌더 bpy) · 화면 캡처 |

가져다 쓰는 것(고치지 않는다): `../store/assets/people.glb`(주인공 kid · 미용사로 선 clerk) · `../store/assets/signs.png`(길 건너 편의점 간판) · `../store/textures.js`(나무 · 천장 · 보도 무늬) · `../../js/sense.js`(연출 설정).

```
python3 special/scenes/haircut/tools/make_salon.py -- special/scenes/haircut/assets     # 또는 blender -b --python …
node special/scenes/haircut/tools/shot.mjs <찍을 폴더> 'high=sense=high@4' 'low=@4'
```

확인: `?sense=high` 가장 높은 연출 · 붙이지 않으면 가장 낮은 연출 · `?q=low|mid|high` 그림 품질.
