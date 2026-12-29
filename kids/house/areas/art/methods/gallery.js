// 아이가 그린 그림을 이 기기에 남긴다(가장 새 것 열두 장, 작은 그림으로 줄여서). 남기는 곳은 집의 살림(store.js)의 artPics 한 자리:
// 부모가 동의하기 전에는 store.js 의 규칙대로 창이 열려 있는 동안만 남는다. area 부품에 그림을 남기는 길이 생기면 이 파일만 바꾼다
import { F } from '../../api.js';
const MAX = 12, W = 300, H = 242;
export function keep(cv) { const s = document.createElement('canvas'); s.width = W; s.height = H; s.getContext('2d').drawImage(cv, 0, 0, W, H); const st = F.load(), url = s.toDataURL('image/webp', .72); st.artPics = [url, ...(st.artPics || [])].slice(0, MAX); F.save(); }
export const pictures = () => [...(F.load().artPics || [])].filter((x) => /^data:image\//.test(x));
