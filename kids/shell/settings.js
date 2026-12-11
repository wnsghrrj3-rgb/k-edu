// 어른이 정한 것(부모 기록의 설정)을 화면에 입힌다: 소리 끄기 · 움직임 줄이기
import { setFxMuted } from './kit.js';
import { setMuted } from './voice_pick.js';
export function applySettings(state) {
  const st = (state && state.settings) || {}; setMuted(st.sound === false); setFxMuted(st.sound === false);
  document.documentElement.classList.toggle('k-calm', !!st.calm);
}
