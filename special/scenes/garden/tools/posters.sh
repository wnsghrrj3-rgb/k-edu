# 먼저 까는 그림 일곱 장(빈 화단 + 자라는 모습 0~5)을 찍는다.  쓰임: posters.sh <out_dir> [VIEW] [look]   look 이 2 면 poster2_*.jpg(?look=2 의 그림)
export PLAYWRIGHT=${PLAYWRIGHT:-playwright}
LK=$([ "$3" = 2 ] && echo 2); LQ=$([ "$3" = 2 ] && echo "&look=2")
J=(); for n in -1 0 1 2 3 4 5; do nm=$([ $n -lt 0 ] && echo poster${LK}_e || echo poster${LK}_s$n)
J+=("$nm=day=2&mode=child${LQ}@document.getElementById('view').style.transition='none';const f=S.flow,G=f.GS;f.startDay(2,'done');Object.assign(G,{stage:$n,tomorrow:false,soil:['flat','flat','flat'],wet:[0,0,0],wetAll:0,picked:[]});if(G.stage===0){G.wet=[1,1,1];G.tomorrow=true;}f.apply();S.scene.kid.holder.visible=false;S.scene.camTo('bed',true);document.body.className='live';document.getElementById('end').style.display='none';S.run(0.6);return G.stage"); done
GPU=1 VIEW=${2:-1600x900} node special/scenes/garden/tools/shot.mjs "$1" "${J[@]}"
