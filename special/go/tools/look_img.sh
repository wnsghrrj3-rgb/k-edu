#!/usr/bin/env bash
# 미리 봐요 · 집에서 미리 해 보기의 그림을 지금 있는 장면의 찍은 그림에서 줄여 온다(가볍게: 가로 720, jpg).
#   bash special/go/tools/look_img.sh
set -e
cd "$(dirname "$0")/../.."      # special/
FF=$(python3 -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())" 2>/dev/null || ~/bin/python3 -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())")
OUT=go/img/look; mkdir -p $OUT
while read id src; do
  [ -z "$id" ] && continue
  "$FF" -y -loglevel error -i "$src" -vf "scale='min(720,iw)':-2" -q:v 5 "$OUT/$id.jpg"
done <<'L'
clinic_1 scenes/clinic/img/step_checkin.jpg
clinic_2 scenes/clinic/img/step_wait.jpg
clinic_3 scenes/clinic/img/step_sit.jpg
clinic_4 scenes/clinic/img/step_steth.jpg
clinic_5 scenes/clinic/img/step_light.jpg
clinic_6 scenes/clinic/img/step_bye.jpg
clinic_h1 scenes/clinic/img/tool_steth.jpg
clinic_h2 scenes/clinic/img/step_light.jpg
clinic_h3 scenes/clinic/img/tool_thermo.jpg
haircut_1 scenes/haircut/img/step_greet.jpg
haircut_2 scenes/haircut/img/step_wait.jpg
haircut_3 scenes/haircut/img/step_cape.jpg
haircut_4 scenes/haircut/img/step_spray.jpg
haircut_5 scenes/haircut/img/step_cut.jpg
haircut_6 scenes/haircut/img/step_bye.jpg
haircut_h1 scenes/haircut/img/step_cape.jpg
haircut_h2 scenes/haircut/img/step_spray.jpg
haircut_h3 scenes/haircut/img/step_clip.jpg
store_1 img/steps/s2.jpg
store_2 img/steps/s4.jpg
store_3 img/steps/s5.jpg
store_4 img/steps/s7.jpg
store_5 img/steps/s8.jpg
store_6 img/steps/s9.jpg
store_h1 img/steps/s4.jpg
store_h2 img/steps/s5.jpg
store_h3 img/steps/s8.jpg
bus_1 scenes/bus/img/step_wait.jpg
bus_2 scenes/bus/img/step_board.jpg
bus_3 scenes/bus/img/step_card.jpg
bus_4 scenes/bus/img/step_seat.jpg
bus_5 scenes/bus/img/step_bell.jpg
bus_6 scenes/bus/img/end.jpg
bus_h1 scenes/bus/img/step_num.jpg
bus_h2 scenes/bus/img/step_card.jpg
bus_h3 scenes/bus/img/step_bell.jpg
crossing_1 scenes/crossing/img/step_1.jpg
crossing_2 scenes/crossing/img/step_3.jpg
crossing_3 scenes/crossing/img/step_4.jpg
crossing_4 scenes/crossing/img/step_5.jpg
crossing_5 scenes/crossing/img/step_7.jpg
crossing_6 scenes/crossing/img/step_8.jpg
crossing_h1 scenes/crossing/img/step_1.jpg
crossing_h2 scenes/crossing/img/step_2.jpg
crossing_h3 scenes/crossing/img/step_7.jpg
L
ls $OUT | wc -l; du -sh $OUT
