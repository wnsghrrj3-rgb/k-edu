#!/bin/sh
# 먼저 까는 그림(img/poster.jpg) · 할 일 카드 그림(img/goal.jpg) · 단계 그림 여덟 장(img/step_1~8.jpg)을 다시 찍는다. k-edu 맨 위에서:
#   PLAYWRIGHT=<감쌈 경로> sh special/scenes/crossing/tools/posters.sh
# 먼저 까는 그림은 3D 의 첫 화면과 같은 자리 · 같은 연출(처음 값)로 찍는다
T=special/scenes/crossing/tools/shot.mjs; O=special/scenes/crossing/img; TMP=${TMPDIR:-/tmp}/cx_posters; mkdir -p "$TMP"
U='const U=(n)=>{for(let i=0;i<800;i++){S.run(0.25);const c=window.__cx();if(c.done||(c.step>=n&&!c.busy))return;if(!c.busy&&c.step<n)S.tapAt(innerWidth/2,innerHeight/2);}};const T=()=>S.tapAt(innerWidth/2,innerHeight/2);'
GPU=1 BARE=1 VIEW=1600x900 node $T "$TMP" "poster=mode=child&q=high@S.run(0.05)" && cp "$TMP/poster.jpg" $O/poster.jpg
GPU=1 BARE=1 VIEW=960x720 node $T "$TMP" "goal=mode=child&q=high&sense=mid@$U U(4); S.run(1)" && cp "$TMP/goal.jpg" $O/goal.jpg
GPU=1 BARE=1 VIEW=480x360 node $T "$TMP" \
  "step_1=mode=child&q=high&sense=mid@S.run(0.05)" \
  "step_2=mode=child&q=high&sense=mid@$U U(2); T(); S.run(2.6)" \
  "step_3=mode=child&q=high&sense=mid@$U U(3); S.run(4)" \
  "step_4=mode=child&q=high&sense=mid@$U U(4); T(); S.run(2.2)" \
  "step_5=mode=child&q=high&sense=mid@$U U(5); T(); S.run(3.4)" \
  "step_6=mode=child&q=high&sense=mid@$U U(6); T(); S.run(3.4)" \
  "step_7=mode=child&q=high&sense=mid@$U U(7); T(); S.run(4.5)" \
  "step_8=mode=child&q=high&sense=mid@$U U(9); S.run(5)"
for n in 1 2 3 4 5 6 7 8; do cp "$TMP/step_$n.jpg" $O/step_$n.jpg; done
