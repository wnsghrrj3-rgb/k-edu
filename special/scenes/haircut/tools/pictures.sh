#!/bin/bash
# 순서 띠 · 할 일 카드 · 먼저 까는 그림을 장면에서 찍어 img/ 에 적는다.   PLAYWRIGHT=… bash special/scenes/haircut/tools/pictures.sh
cd "$(dirname "$0")/../../../.." && T=$(mktemp -d) && GPU=1 VIEW=1600x900 node special/scenes/haircut/tools/seq.mjs "$(cygpath -m "$T" 2>/dev/null || echo "$T")" "mode=child&do=both&turn=1&band=4&sense=high" \
 'poster.jpg@return S.scene.snapshot("front",1600,900)' \
 'step_greet.jpg@return S.scene.snapshot([0.3,-3.9,1.45,1.5,-0.6,1.0,0.8])' \
 'wait.jpg@S.to("greet",1);return S.scene.snapshot([1.9,3.0,1.5,0.6,4.5,1.05,0.8])' \
 'step_wait.jpg@S.to("wait",0);S.flow.tap([],true);S.run(5);return S.scene.snapshot([0.7,2.5,1.25,-1.15,0.62,0.78,0.72])' \
 'step_sit.jpg@S.to("sit",0);return S.scene.snapshot([2.2,3.3,1.45,0.9,4.6,0.75,0.8])' \
 'step_cape.jpg@S.to("cape",0);return S.scene.snapshot([1.5,3.5,1.5,0.6,4.6,1.05,0.8])' \
 'step_spray.jpg@S.to("spray",0);return S.scene.snapshot([1.25,4.78,1.4,0.58,4.93,1.25,0.52])' \
 'goal.jpg@S.flow.tap([],true);S.run(5);return S.scene.snapshot("mirror",640,360)' \
 'step_cut.jpg@S.to("cut",0);return S.scene.snapshot([1.25,4.78,1.4,0.58,4.93,1.25,0.52])' \
 'step_clip.jpg@S.to("clip",0);return S.scene.snapshot([1.25,4.78,1.4,0.58,4.93,1.25,0.52])' \
 'step_bye.jpg@S.to("bye",2);return S.scene.snapshot("thanks")' 2>&1 | grep -v 없는; cp "$T"/*.jpg special/scenes/haircut/img/      # 장면이 읽는 폴더에 바로 적으면 그림이 비어 나와서, 다른 곳에 찍어 옮긴다
