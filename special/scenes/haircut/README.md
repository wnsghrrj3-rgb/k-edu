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

## 걸어 다니기와 설명 (관문 1에 보탬)

- 처음에는 아이가 가게 안에 서 있고, 화면이 어깨 뒤에서 따라간다.
- **바닥을 한 번 누르면** 그곳으로 걸어간다(가구는 돌아서 감). 갈 수 없는 곳을 누르면 가장 가까운 자리까지 간다.
- **밝은 고리 넷** = 미용 의자 · 도구 선반 · 기다리는 의자 · 문. 고리나 물건을 누르면 그 앞으로 가서 그쪽을 본다.
- **미용 의자**를 누르면 가서 앉고, 가운이 놓이고, 화면이 의자 뒤 거울 보는 자리(화면 「다」)로 옮겨 간다.
- 앉아 있을 때 **아무 곳이나 누르면** 일어난다. **아이를 누르면** 뒤로 돈다.
- 손짓은 「한 번 누르기」 하나뿐. 끌기·길게 누르기 없음.
- 첫 화면에 설명 판(무엇인가 · 움직이는 법 다섯 줄)이 뜬다. 「설명과 함께 보기」는 화면 아래에 「지금 / 이렇게 해 보세요」 두 줄이 상황마다 바뀐다. 「아이처럼 해 보기」는 글 없이 장면만. 왼쪽 위 단추로 설명을 다시 연다.
- 주소 덧붙임: `?mode=explain` · `?mode=child`(설명 판 건너뜀) · `?seat`(앉은 채로 시작).
- 길 찾기 자리(`start`·`solid`·`places`)는 `tools/make_salon.py` 가 `assets/salon.json` 에 적는다.
