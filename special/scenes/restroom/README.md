# 학교 화장실 쓰기 (특수교육 영역 · 장면)

- 주소: `/special/scenes/restroom/`
- 설계 · 진행 상태: 핸드오프 저장소 `special/특수교육_장면_화장실_설계_v1.md` · `special/_STATUS_restroom.md`
- 지금은 관문 1: 세면대와 거울 한 장. 가운데 수도꼭지를 누르면 물이 나오고, 다시 누르면 멈춘다.

| 파일 | 하는 일 |
|---|---|
| `index.html` · `main.js` | 화면 한 장. 장면을 띄우고 누르기를 잇는다 |
| `scene.js` | Three.js 장면: 재질, 빛(창의 낮 빛 · 천장 조명), 거울(방을 한 번 더 그려 입힌다), 물, 덧칠, 카메라, 연출 설정 반영 |
| `textures.js` | 벽 타일 · 바닥 타일 무늬를 그 자리에서 만든다 |
| `assets/restroom.glb` · `restroom.json` | 방 모델과 사람 · 카메라 · 거울 자리 |
| `tools/make_restroom.py` · `tools/shot.mjs` | 모델 다시 만들기(블렌더 bpy) · 화면 캡처 |

가져다 쓰는 것(고치지 않는다): `../store/assets/people.glb`(주인공) · `../store/textures.js`(나무 · 천장 무늬) · `../../js/sense.js`(연출 설정).

```
python3 special/scenes/restroom/tools/make_restroom.py -- special/scenes/restroom/assets     # 또는 blender -b --python …
node special/scenes/restroom/tools/shot.mjs <찍을 폴더> 'sink=sense=high@5:tap' 'low=@7'
```

확인: `?sense=high` 가장 높은 연출 · 붙이지 않으면 가장 낮은 연출 · `?q=low|mid|high` 그림 품질.
